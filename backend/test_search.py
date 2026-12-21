
from embedding_engine import generate_embeddings
from vector_store import search_chunks

# Question asked by the student
question = "What is Artificial Intelligence?"

# Convert question into an embedding
question_embedding = generate_embeddings([question])[0]

# Search relevant chunks
results = search_chunks(question_embedding, n_results=3)

print("\n===== AI DOCUMENT SEARCH =====")
print("Question:", question)

for i, result in enumerate(results, start=1):
    print(f"\nResult {i}:")
    print(result)
