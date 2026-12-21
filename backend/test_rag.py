
from rag_pipeline import ask_question

print("\n===== OFFLINE AI EXAM ASSISTANT =====")

question = input("\nAsk a question about your study material: ")

answer = ask_question(question)

print("\n===== AI GENERATED ANSWER =====")
print(answer)
