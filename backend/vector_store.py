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

    return {
    "document_id": document_id,
    "chunks_stored": len(chunks)
}


def search_chunks(query_embedding, n_results=3, document_ids=None):
    """
    Search relevant chunks, optionally filtering by unique document IDs.
    """

    if collection.count() == 0:
        return []

    where_filter = None

    # Filter by selected document IDs
    if document_ids:
        where_filter = {
            "document_id": {
                "$in": document_ids
            }
        }

        matching_documents = collection.get(
            where=where_filter,
            include=["metadatas"]
        )

        matching_count = len(matching_documents.get("ids", []))

        if matching_count == 0:
            return []

        result_count = min(n_results, matching_count)

    else:
        result_count = min(n_results, collection.count())

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=result_count,
        where=where_filter
    )

    return results["documents"][0]


def get_all_document_chunks(document_names):
    """
    Retrieve all chunks grouped by unique document ID.
    """

    if not document_names:
        return {}

    results = collection.get(
        where={
            "document": {
                "$in": document_names
            }
        },
        include=["documents", "metadatas"]
    )

    documents = results.get("documents", [])
    metadatas = results.get("metadatas", [])

    grouped_chunks = {}

    for document, metadata in zip(documents, metadatas):

        document_name = metadata.get("document", "")
        document_id = metadata.get("document_id", "unknown")
        chunk_number = metadata.get("chunk", 0)

        group_key = f"{document_name}::{document_id}"

        if group_key not in grouped_chunks:
            grouped_chunks[group_key] = []

        grouped_chunks[group_key].append({
            "chunk_number": chunk_number,
            "text": document
        })

    for group_key in grouped_chunks:
        grouped_chunks[group_key].sort(
            key=lambda item: item["chunk_number"]
        )

    return grouped_chunks


def get_all_document_chunks_by_ids(document_ids):
    """
    Retrieve all chunks belonging to selected unique document IDs.
    """

    if not document_ids:
        return {}

    results = collection.get(
        where={
            "document_id": {
                "$in": document_ids
            }
        },
        include=["documents", "metadatas"]
    )

    documents = results.get("documents", [])
    metadatas = results.get("metadatas", [])

    grouped_chunks = {}

    for document, metadata in zip(documents, metadatas):

        document_name = metadata.get("document", "")
        document_id = metadata.get("document_id", "")
        chunk_number = metadata.get("chunk", 0)

        group_key = f"{document_name}::{document_id}"

        if group_key not in grouped_chunks:
            grouped_chunks[group_key] = []

        grouped_chunks[group_key].append({
            "chunk_number": chunk_number,
            "text": document
        })

    for group_key in grouped_chunks:
        grouped_chunks[group_key].sort(
            key=lambda item: item["chunk_number"]
        )

    return grouped_chunks
