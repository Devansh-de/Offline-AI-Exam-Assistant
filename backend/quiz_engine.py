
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
    
    context = context[:8000]
    print("LIMITED QUIZ CONTEXT LENGTH:", len(context))

    valid_questions = []
    print("QUIZ CONTEXT LENGTH:", len(context))
    print("REQUESTED QUESTIONS:", number_of_questions)
    print("DIFFICULTY:", difficulty)
    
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
- Generate clear, exam-style MCQ questions.
- Questions must be short and written as actual questions.
- Never copy entire paragraphs as questions.
- Each question must test one specific concept.
- Each option must be short (preferably under 12 words).
- Options must be meaningful and conceptually different.
- Exactly ONE option must be correct.
- correct_answer must be copied EXACTLY from the correct option.
- Never use option numbers or letters in correct_answer.
- Never use "All of the above" or "None of the above".
- Never use True/False questions.
- Never use identical or nearly identical options.
- Include a short explanation based on the study material.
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
                timeout=300
            )

            response.raise_for_status()

            result = json.loads(response.json()["response"])

            print("\nRAW QUIZ OUTPUT:")
            print(json.dumps(result, indent=2))

        except Exception as error:
            print("QUIZ GENERATION ERROR:", error)
            continue

        for question in result.get("questions", []):

            if not isinstance(question, dict):
                continue

            question_text = str(question.get("question", "")).strip()

            if not question_text or len(question_text) < 10:
                continue
            
            if not question_text.endswith("?"):
                continue

            options = question.get("options", [])
            answer = str(question.get("correct_answer", "")).strip()

            if not isinstance(options, list) or len(options) != 4:
                continue

            options = [str(option).strip() for option in options]

            if any(not option for option in options):
                continue

            invalid_options = {"a", "b", "c", "d"}

            if any(option.lower() in invalid_options for option in options):
                continue
            
            if any(len(option.split()) < 2 for option in options):
                continue
            
            if len(set(option.lower() for option in options)) != 4:
                continue
            
            if any(len(option.split()) > 15 for option in options):
                continue

            # Normalize letter-based answers
            if answer.upper() in ["A", "B", "C", "D"]:
                index = ord(answer.upper()) - ord("A")
                answer = options[index]

            # Normalize numbered answers
            elif answer[:1] in ["1", "2", "3", "4"]:
                index = int(answer[0]) - 1

                if answer[1:2] == ".":
                    answer = options[index]

            # Validate exact answer matching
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

            question["question"] = question_text

            valid_questions.append(question)

            if len(valid_questions) >= number_of_questions:
                break

        print(
            f"Attempt {attempt + 1}: "
            f"{len(valid_questions)}/{number_of_questions} valid questions"
        )

    return {"questions": valid_questions[:number_of_questions]}
