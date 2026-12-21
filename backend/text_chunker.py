
def split_text(text, chunk_size=500, overlap=100):
    """
    Split extracted document text into smaller chunks.
    Each chunk contains approximately 500 characters.
    """

    if not text or not text.strip():
        return []

    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        start += chunk_size - overlap

    return chunks
