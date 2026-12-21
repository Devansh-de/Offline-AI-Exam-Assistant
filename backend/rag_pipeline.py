
from embedding_engine import generate_embeddings
from vector_store import search_chunks
from llm_engine import generate_answer


def ask_question(question):
    """
    Complete RAG pipeline:
    1. Convert question into embedding.
    2. Search relevant document chunks.
    3. Generate answer using local LLM.
    """

    # Step 1: Generate question embedding
    question_embedding = generate_embeddings([question])[0]

    # Step 2: Search ChromaDB
    relevant_chunks = search_chunks(
        question_embedding,
        n_results=3
    )

    if not relevant_chunks:
        return "No study material found. Please upload a document first."

    # Step 3: Combine retrieved chunks
    context = "\n\n".join(relevant_chunks)

    # Step 4: Generate AI answer
    answer = generate_answer(question, context)

    return answer
