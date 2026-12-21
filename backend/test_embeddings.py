
from embedding_engine import generate_embeddings

sample_chunks = [
    "Artificial Intelligence helps computers learn.",
    "Machine Learning is a part of Artificial Intelligence.",
    "Python is a programming language."
]

embeddings = generate_embeddings(sample_chunks)

print("\n===== EMBEDDING TEST =====")

print("Total embeddings:", len(embeddings))
print("Numbers in first embedding:", len(embeddings[0]))
print("\nFirst embedding:")
print(embeddings[0][:10])
