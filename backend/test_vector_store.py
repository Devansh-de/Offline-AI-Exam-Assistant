
from text_chunker import split_text
from embedding_engine import generate_embeddings
from vector_store import store_chunks, collection

sample_text = """
Artificial Intelligence is a branch of computer science.
Machine Learning allows computers to learn from data.
Deep Learning uses neural networks.
Python is a popular programming language.
"""

# Split text
chunks = split_text(sample_text, chunk_size=100, overlap=20)

# Generate embeddings
embeddings = generate_embeddings(chunks)

# Store in ChromaDB
count = store_chunks(
    chunks,
    embeddings,
    "sample_document"
)

print("\n===== VECTOR DATABASE TEST =====")
print("Chunks stored:", count)
print("Total records in database:", collection.count())
