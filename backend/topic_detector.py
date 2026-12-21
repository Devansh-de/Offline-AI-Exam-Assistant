import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"


def detect_important_topics(context):
    print("IMPORTANT TOPICS CONTEXT LENGTH:", len(context))

    schema = {
        "type": "object",
        "properties": {
            "topics": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "topic": {"type": "string"},
                        "importance": {
                            "type": "string",
                            "enum": ["High", "Medium", "Low"]
                        },
                        "reason": {"type": "string"},
                        "explanation": {"type": "string"}
                    },
                    "required": [
                        "topic",
                        "importance",
                        "reason",
                        "explanation"
                    ],
                    "additionalProperties": False
                }
            }
        },
        "required": ["topics"],
        "additionalProperties": False
    }

    prompt = f"""
You are an expert MCA examination preparation assistant.

Analyze the study material and generate 5 to 10 important
university examination topics.

For every topic provide:
1. Topic name
2. Importance: High, Medium, or Low
3. Why it is important
4. A simple beginner-friendly explanation

Use ONLY the supplied study material.
Do not return an empty topics array.
Avoid duplicate topics.

Return the result in the required JSON format.

STUDY MATERIAL:
{context}
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "format": schema
        },
        timeout=180
    )

    response.raise_for_status()

    result = json.loads(response.json()["response"])

    print("IMPORTANT TOPICS AI RESULT:", result)

    if not isinstance(result, dict) or not result.get("topics"):
        raise ValueError("AI did not generate any important topics.")

    return result
