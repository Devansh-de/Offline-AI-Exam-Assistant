import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"

def generate_summary(context):

    prompt = f"""
You are an expert MCA exam preparation assistant.

Create a detailed, beginner-friendly summary of the
provided study material.

Use this structure:

1. Chapter Overview
2. Important Concepts
3. Key Definitions
4. Important Points
5. Exam Preparation Tips
6. Quick Revision Notes

Rules:
- Use simple English.
- Explain concepts clearly.
- Use headings and bullet points.
- Highlight important technical terms.
- Include examples wherever useful.
- Do not invent information outside the study material.
- Make the summary useful for university examinations.

STUDY MATERIAL:
{context}

SUMMARY:
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False
        },
        timeout=300
    )

    response.raise_for_status()

    return response.json()["response"]