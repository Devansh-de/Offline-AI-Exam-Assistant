
from text_chunker import split_text

sample_text = """
Artificial Intelligence is a branch of computer science.
Machine Learning allows computers to learn from data.
Deep Learning uses neural networks to solve complex problems.
Natural Language Processing helps computers understand human language.
"""

chunks = split_text(sample_text, chunk_size=100, overlap=20)

print("\n===== TEXT CHUNKING TEST =====")

for i, chunk in enumerate(chunks, start=1):
    print(f"\nChunk {i}:")
    print(chunk)

print("\nTotal chunks:", len(chunks))
