
import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2:3b"

QUIZ_SCHEMA = {
    "type": "object",
    "properties": {
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "question": {"type": "string"},
                    "options": {
                        "type": "array",
                        "items": {"type": "string"},
                        "minItems": 4,
                        "maxItems": 4
                    },
                    "correct_answer": {"type": "string"},
                    "explanation": {"type": "string"}
                },
                "required": [
                    "question",
                    "options",
                    "correct_answer",
                    "explanation"
                ],
                "additionalProperties": False
            }
        }
    },
    "required": ["questions"],
    "additionalProperties": False
}


def generate_quiz(context, number_of_questions=5, difficulty="Easy"):

    valid_questions = []
    max_attempts = 3

    for attempt in range(max_attempts):

        remaining = number_of_questions - len(valid_questions)

        if remaining <= 0:
            break

        prompt = f"""
You are an exam quiz generator.

Generate exactly {remaining} different MCQ questions.

Rules:
- Use ONLY the supplied study material.
- Each question must test one specific concept.
- Each question must have exactly four short, independent options.
- Never use process steps or headings as options.
- Include exactly one correct option.
- correct_answer must exactly match one option.
- Include a short explanation.
- Do not repeat questions.

Difficulty: {difficulty}

Return only JSON matching the required schema.

STUDY MATERIAL:
{context}
"""

        try:
            response = requests.post(
                OLLAMA_URL,
                json={
                    "model": MODEL_NAME,
                    "prompt": prompt,
                    "stream": False,
                    "format": QUIZ_SCHEMA
                },
                timeout=180
            )

            response.raise_for_status()

            result = json.loads(response.json()["response"])

        except Exception as error:
            print("QUIZ GENERATION ERROR:", error)
            continue

        for question in result.get("questions", []):

            if not isinstance(question, dict):
                continue

            options = question.get("options", [])
            answer = str(question.get("correct_answer", "")).strip()

            if not isinstance(options, list) or len(options) != 4:
                continue

            options = [str(option).strip() for option in options]

            if any(not option for option in options):
                continue

            if len(set(options)) != 4:
                continue

            if answer.isdigit():
                index = int(answer) - 1
                if 0 <= index < 4:
                    answer = options[index]

            elif answer.lower().startswith("option "):
                letter = answer[-1].upper()
                if letter in "ABCD":
                    answer = options[ord(letter) - ord("A")]

            if answer not in options:
                continue

            question["options"] = options
            question["correct_answer"] = answer

            # Avoid duplicate questions
            existing = [
                q["question"].strip().lower()
                for q in valid_questions
            ]

            if question["question"].strip().lower() in existing:
                continue

            valid_questions.append(question)

            if len(valid_questions) >= number_of_questions:
                break

        print(
            f"Attempt {attempt + 1}: "
            f"{len(valid_questions)}/{number_of_questions} valid questions"
        )

    return {"questions": valid_questions[:number_of_questions]}
