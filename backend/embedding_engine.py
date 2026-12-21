
from sentence_transformers import SentenceTransformer

# Load a small, free embedding model locally
model = SentenceTransformer("all-MiniLM-L6-v2")


def generate_embeddings(text_chunks):
    """
    Convert text chunks into numerical embeddings.
    """

    if not text_chunks:
        return []

    embeddings = model.encode(text_chunks)

    return embeddings.tolist()
