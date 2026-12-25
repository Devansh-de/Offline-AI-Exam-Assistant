import time
from unittest import result
from embedding_engine import generate_embeddings
from vector_store import (
    search_chunks,
    get_all_document_chunks,
    get_all_document_chunks_by_ids
)
from llm_engine import generate_answer
import json

def is_full_document_request(question):
    """
    Detect requests to explain or summarize an entire document.
    """

    question = question.lower()

    full_document_phrases = [
        "entire pdf",
        "whole pdf",
        "full pdf",
        "entire document",
        "whole document",
        "complete document",
        "complete pdf",
        "explain this pdf",
        "explain the pdf",
        "explain this document",
        "explain the document",
        "summarize this pdf",
        "summarize the pdf",
        "summarize this document",
        "summarize the document"
    ]

    return any(
        phrase in question
        for phrase in full_document_phrases
    )

def discover_document_topics(document_name, chunks):
    """
    Identify topics and subtopics from document chunks.
    """

    batch_size = 15
    topic_outline = []

    total_batches = (len(chunks) + batch_size - 1) // batch_size

    for i in range(0, len(chunks), batch_size):

        batch = chunks[i:i + batch_size]

        context = "\n\n".join(
            f"Chunk {item['chunk_number']}:\n{item['text']}"
            for item in batch
        )

        allowed_chunk_numbers = [
    item["chunk_number"]
    for item in batch
]
        batch_number = (i // batch_size) + 1

        print(
            f"Discovering topics: {document_name} - "
            f"Batch {batch_number}/{total_batches}"
        )

        
        prompt = f"""
            You are an academic document analyzer.
            
            Analyze ONLY the supplied source chunks.
            
            Identify the important topics and their subtopics.
            
            ALLOWED CHUNK NUMBERS:
            {allowed_chunk_numbers}
            
            Return valid JSON only, using this structure:
            
            {{
                "topics": [
                    {{
                        "topic": "Topic name",
                        "subtopics": ["Subtopic 1", "Subtopic 2"],
                        "chunk_numbers": [1, 2, 3]
                    }}
                ]
            }}
            
            STRICT RULES:
            1. Identify topics explicitly discussed in the source.
            2. Use only information present in the supplied chunks.
            3. Every topic must be supported by at least one supplied chunk.
            4. Every subtopic must be supported by the source.
            5. Use ONLY the allowed chunk numbers listed above.
            6. Never invent or guess chunk numbers.
            7. Assign a chunk only when it actually discusses that topic.
            8. Each major topic must represent one distinct subject.
            9. Never place unrelated subjects under one topic.
            10. Knowledge Representation, Adversarial Search,
               Virtualization and First-Order Logic must remain
               separate whenever they appear as distinct subjects.
            11. Do not use one topic as a container for every subject
                found in the supplied chunks.
            12. A subtopic must genuinely belong to its parent topic.
            13. Preserve the original technical terminology.
            14. Do not explain or summarize topics.
            15. Do not include generic study advice.
            16. Return an empty topics list if no identifiable topic exists.
            """


        response = generate_answer(
            prompt,
            context,
            max_tokens=1000
        )

        try:
            start = response.find("{")
            end = response.rfind("}") + 1

            if start == -1 or end == 0:
                continue

            
            data = json.loads(response[start:end])

            allowed_numbers = set(allowed_chunk_numbers)

            for topic in data.get("topics", []):
            
                valid_numbers = [
                    number
                    for number in topic.get("chunk_numbers", [])
                    if isinstance(number, int)
                    and not isinstance(number, bool)
                    and number in allowed_numbers
                ]
            
                if not valid_numbers:
                    continue
                
                topic["chunk_numbers"] = sorted(set(valid_numbers))
            
                topic_outline.append(topic)
            
            
        except (json.JSONDecodeError, AttributeError):
            print(
                f"Warning: Could not parse topics from "
                f"{document_name}, batch {batch_number}"
            )

    return topic_outline


def merge_document_topics(topic_outline):
    """
    Merge duplicate topics.
    """

    merged_topics = {}

    for item in topic_outline:

        topic_name = item.get("topic", "").strip()

        if not topic_name:
            continue

        topic_key = topic_name.lower()

        if topic_key not in merged_topics:
            merged_topics[topic_key] = {
                "topic": topic_name,
                "subtopics": [],
                "chunk_numbers": []
            }

        current = merged_topics[topic_key]

        for subtopic in item.get("subtopics", []):
            if subtopic not in current["subtopics"]:
                current["subtopics"].append(subtopic)

        for chunk_number in item.get("chunk_numbers", []):
            if chunk_number not in current["chunk_numbers"]:
                current["chunk_numbers"].append(chunk_number)

    result = list(merged_topics.values())

    for topic in result:
        topic["chunk_numbers"].sort()

    return result

def consolidate_document_topics(topic_outline):
    """
    Globally consolidate related topics and remove duplicates.
    """

    if not topic_outline:
        return []

    prompt = f"""
You are organizing topics extracted from an MCA study PDF.

Your task is to merge duplicate and closely related topics.

TOPIC LIST:
{json.dumps(topic_outline, indent=2)}

STRICT RULES:

1. Merge topics that clearly describe the same concept.
2. Do not merge different concepts just because they belong to the same subject.
3. Keep parent topics and subtopics in a logical hierarchy.
4. Preserve all important original topic names as subtopics when appropriate.
5. Preserve all valid chunk numbers.
6. Do not invent topics or subtopics.
7. Do not remove important concepts.
8. Return ONLY valid JSON.

REQUIRED JSON FORMAT:

{{
    "topics": [
        {{
            "topic": "Main Topic",
            "subtopics": [
                "Subtopic 1",
                "Subtopic 2"
            ],
            "chunk_numbers": [1, 2, 3]
        }}
    ]
}}
"""

    response = generate_answer(
        question=prompt,
        context="Organize the supplied topic list. Do not use outside knowledge.",
        max_tokens=2000
    )

    try:
        start = response.find("{")
        end = response.rfind("}") + 1

        if start == -1 or end == 0:
            print("Topic consolidation failed. Keeping original topics.")
            return merge_document_topics(topic_outline)

        data = json.loads(response[start:end])

        consolidated = data.get("topics", [])

        if not consolidated:
            return merge_document_topics(topic_outline)

        return merge_document_topics(consolidated)

    except (json.JSONDecodeError, TypeError, AttributeError) as e:
        print(f"Topic consolidation error: {e}")
        return merge_document_topics(topic_outline)


def is_relevant_chunk(topic_name, subtopics, chunk_text):
    """
    Basic keyword-based check to avoid using clearly unrelated chunks.
    """

    import re

    keywords = [topic_name] + subtopics

    words = set()

    for keyword in keywords:
        words.update(
            word.lower()
            for word in re.findall(r"[a-zA-Z]{4,}", keyword)
        )

    if not words:
        return False

    text_words = set(
        word.lower()
        for word in re.findall(r"[a-zA-Z]{4,}", chunk_text)
    )

    matches = words.intersection(text_words)

    # Require at least one meaningful topic keyword.
    return len(matches) >= 1


def explain_topics(document_name, topics, chunks, question):
    """
    Generate explanations topic by topic.
    """

    explanations = []

    chunk_lookup = {
        item["chunk_number"]: item["text"]
        for item in chunks
    }

    for index, topic in enumerate(topics, start=1):

        topic_name = topic["topic"]

        source_text = []

        subtopics = topic.get("subtopics", [])

        for number in topic.get("chunk_numbers", []):
            if number in chunk_lookup:

                chunk_text = chunk_lookup[number]

                if is_relevant_chunk(
                    topic_name,
                    subtopics,
                    chunk_text
                ):
                    source_text.append(
                        f"Chunk {number}:\n{chunk_text}"
                    )

        if not source_text:
            continue

        context = "\n\n".join(source_text)

        print(
            f"Explaining topic: {document_name} - "
            f"{index}/{len(topics)} - {topic_name}"
        )

        prompt = f"""
Act as a careful MCA study tutor.

Explain this topic in simple, beginner-friendly English.

DOCUMENT: {document_name}
TOPIC: {topic_name}

SUBTOPICS:
{json.dumps(topic.get("subtopics", []), ensure_ascii=False)}

STUDENT REQUEST:
{question}


STRICT RULES:
1. Treat the supplied source text as the only factual source.
2. Do not use your general knowledge to add information.
3. Do not introduce external examples, company names or technologies.
4. Every definition and factual claim must be supported by the source.
5. If the source does not explain a subtopic, write:
   "The supplied material does not provide enough detail about this subtopic."
6. Explain technical terms in simple English without changing their meaning.
7. Preserve the classifications and terminology used in the PDF.
8. Use clear headings and bullet points.
9. Do not add conversational introductions or conclusions.
10. Finish with a complete sentence.

"""

        explanation = generate_answer(
            prompt,
            context,
            max_tokens=1200
        )

        explanations.append({
            "topic": topic_name,
            "explanation": explanation
        })

    return explanations


def explain_document_chunks(grouped_documents, question):
    """
    Discover topics and explain each unique document separately.
    """

    document_explanations = {}

    for group_key, chunks in grouped_documents.items():

        document_name, document_id = group_key.split("::", 1)

        print(
            f"\nAnalyzing document: {document_name} "
            f"(ID: {document_id})"
        )

        topic_outline = discover_document_topics(
            document_name,
            chunks
        )

        topics = consolidate_document_topics(topic_outline)

        print(
            f"Discovered {len(topics)} unique topics "
            f"in {document_name}"
        )

        explanations = explain_topics(
            document_name,
            topics,
            chunks,
            question
        )

        # Keep the ID in the internal key to prevent collisions.
        document_explanations[group_key] = explanations

    return document_explanations


def consolidate_explanations(document_name, explanations):

    group_size = 3
    group_summaries = []

    for i in range(0, len(explanations), group_size):

        group = explanations[i:i + group_size]

        combined_context = "\n\n".join(group)

        print(
            f"Consolidating {document_name}: "
            f"Group {(i // group_size) + 1}"
        )

        summary = generate_answer(
            """
You are an expert MCA study tutor.

Combine these section explanations into one organized study section.

Instructions:
1. Remove repeated topics.
2. Preserve unique topics and important details.
3. Keep definitions, classifications and examples.
4. Use simple English and clear headings.
5. Do not invent facts.
""",
            combined_context,
            max_tokens=400
        )

        group_summaries.append(summary)

    final_context = "\n\n".join(group_summaries)

    return generate_answer(
        """
Create a final organized study guide.

Remove repeated explanations.
Preserve the important topics, definitions,
classifications and examples.
Use simple English and clear headings.
Do not invent facts.
""",
        final_context,
        max_tokens=3000
    )


def ask_question(question, document_ids=None):
    """
    RAG pipeline with normal and full-document modes.
    """

    if not document_ids:
        return "Please select at least one document."

    # MODE 1: Full document explanation
    if is_full_document_request(question):

        all_chunks = get_all_document_chunks_by_ids(document_ids)

        if not all_chunks:
            return "No study material found in the selected documents."

        document_explanations = explain_document_chunks(
            all_chunks,
            question
        )

        final_answer = ""

        for group_key, explanations in document_explanations.items():

            document_name, document_id = group_key.split("::", 1)

            final_answer += f"\n\n# {document_name}\n"

            for item in explanations:
                final_answer += (
                    f"\n\n## {item['topic']}\n\n"
                    + item["explanation"]
                )

        return final_answer

    # MODE 2: Normal question answering

    start = time.time()

    question_embedding = generate_embeddings([question])[0]

    print(f"Embedding time: {time.time() - start:.2f} seconds")

    start = time.time()

    relevant_chunks = search_chunks(
        question_embedding,
        n_results=3,
        document_ids=document_ids
    )

    print(f"ChromaDB search time: {time.time() - start:.2f} seconds")

    if not relevant_chunks:
        return "No relevant study material found in the selected documents."

    context = "\n\n".join(relevant_chunks)

    start = time.time()

    answer = generate_answer(question, context)

    print(f"Total answer generation time: {time.time() - start:.2f} seconds")

    return answer
