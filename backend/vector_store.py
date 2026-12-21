import chromadb
import uuid

# Create a persistent local database
client = chromadb.PersistentClient(path="./chroma_db")

# Create or load our document collection
collection = client.get_or_create_collection(
    name="study_materials"
)



def store_chunks(chunks, embeddings, document_name, file_size, characters, uploaded_at):
    """
    Store text chunks and embeddings in ChromaDB.
    """

    if not chunks:
        return 0

    document_id = str(uuid.uuid4())

    ids = [
        f"{document_id}_{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "document": document_name,
            "document_id": document_id,
            "chunk": i,
            "file_size": file_size,
            "characters": characters,
            "uploaded_at": uploaded_at
        }
        for i in range(len(chunks))
    ]

    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return len(chunks)

def search_chunks(query_embedding, n_results=3):
    """
    Search for the most relevant document chunks.
    """

    if collection.count() == 0:
        return []

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n_results, collection.count())
    )

    return results["documents"][0]

def remove_test_document():
    results = collection.get(
        where={"document": "sample_document"},
        include=["metadatas"]
    )

    ids = results.get("ids", [])

    if ids:
        collection.delete(ids=ids)
        return len(ids)

    return 0