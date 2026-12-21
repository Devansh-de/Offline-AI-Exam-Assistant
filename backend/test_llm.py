
from llm_engine import generate_answer

question = "What is Artificial Intelligence?"

context = """
Artificial Intelligence is a branch of computer science.
It enables computers to perform tasks that normally require
human intelligence, such as learning, reasoning and problem-solving.
"""

answer = generate_answer(question, context)

print("\n===== LOCAL AI ANSWER =====")
print(answer)
