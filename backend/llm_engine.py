
import requests


OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"


def generate_answer(question, context):
    """
    Generate an answer using the local Ollama model.
    """

    
    prompt = f"""
You are an AI study assistant for MCA students.

Answer the question using the provided study material.

Follow the answer length requested by the student:
- If the student asks "in short", give a concise answer using short bullet points.
- If the student asks "in detail", provide a detailed explanation with examples.
- If the student asks for a 5-mark or 8-mark answer, structure the answer accordingly.
- If no length is specified, give a balanced, beginner-friendly answer.

Use simple language.
Use headings and bullet points where useful.
If the answer is not present in the material,
clearly say that the material does not contain the answer.

STUDY MATERIAL:
{context}

QUESTION:
{question}

ANSWER:
"""


    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False
        },
        timeout=180
    )

    response.raise_for_status()

    return response.json()["response"]
