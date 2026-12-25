import time
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"


def generate_answer(question, context, max_tokens=400):
    """
    Generate concise, exam-friendly answers using Ollama.
    """

    prompt = f"""
You are an AI study assistant for MCA students.

Answer the student's question using the provided study material.

STRICT ANSWER RULES:

1. Use simple, beginner-friendly English.
2. Avoid unnecessary explanations and repetition.
3. Use short paragraphs and bullet points.
4. Focus only on information relevant to the question.
5. Do not repeat the question in your answer.

ANSWER LENGTH:
- Short answer: 40-70 words.
- Normal answer: 120-180 words.
- 5-mark answer: 180-250 words.
- 8-mark answer: 300-400 words.
- Detailed answer: Provide sufficient detail without repetition.

If the answer is unavailable in the material,
clearly mention that.

STUDY MATERIAL:
{context}

QUESTION:
{question}

ANSWER:
"""
    start_time = time.time()
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "options": {
                "num_ctx": 4096,
                "num_predict": max_tokens,
                "temperature": 0.2
            }
        },
        timeout=300
    )

    response.raise_for_status()
    end_time = time.time()

    print(
        f"Ollama generation time: {end_time - start_time:.2f} seconds"
    )

    return response.json()["response"]
