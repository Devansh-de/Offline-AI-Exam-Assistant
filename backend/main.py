from text_chunker import split_text
from embedding_engine import generate_embeddings
from vector_store import store_chunks
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from document_processor import process_document
from rag_pipeline import ask_question
from quiz_engine import generate_quiz
from topic_detector import detect_important_topics
from summary_engine import generate_summary
from vector_store import collection
from datetime import datetime
import os
import shutil
import uuid

app = FastAPI(
    title="Offline AI Exam Assistant",
    description="Local AI-powered study assistant",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "Offline AI Exam Assistant Backend is Running!"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    filename = file.filename or ""
    extension = os.path.splitext(filename)[1].lower()

    if extension not in [".pdf", ".pptx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and PPTX files are supported."
        )

    if extension == ".pdf" and file.content_type not in [
        "application/pdf",
        "application/octet-stream"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF content type."
        )

    unique_name = str(uuid.uuid4()) + extension
    file_path = os.path.join(UPLOAD_FOLDER, unique_name)

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        text = process_document(file_path, extension[1:])

        if not text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in document."
            )
        # Step 1: Split extracted text into chunks
        chunks = split_text(text)

        # Step 2: Generate embeddings
        embeddings = generate_embeddings(chunks)

        # Step 3: Store chunks and embeddings in ChromaDB
        file_size = os.path.getsize(file_path)
        uploaded_at = datetime.now().isoformat()

        stored_count = store_chunks(
    chunks,
    embeddings,
    filename,
    file_size,
    len(text),
    uploaded_at
)

        return {
            "filename": filename,
            "characters": len(text),
            "chunks_stored": stored_count,
            "uploaded_at": uploaded_at,
            "message": "Document uploaded and indexed successfully.",
        }

    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise

    except Exception as error:
        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=500,
            detail=f"Document processing failed: {str(error)}"
        )

    finally:
        await file.close()


from pydantic import BaseModel


class QuestionRequest(BaseModel):
    question: str

class QuizRequest(BaseModel):
    number_of_questions: int = 5
    difficulty: str = "Easy"

@app.post("/ask")
def ask_ai(request: QuestionRequest):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    try:
        answer = ask_question(question)

        return {
            "question": question,
            "answer": answer
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"AI processing failed: {str(error)}"
        )


@app.post("/generate-quiz")
def create_quiz(request: QuizRequest):

    if request.number_of_questions < 1 or request.number_of_questions > 10:
        raise HTTPException(
            status_code=400,
            detail="Choose between 1 and 10 questions."
        )

    if request.difficulty not in ["Easy", "Medium", "Hard"]:
        raise HTTPException(
            status_code=400,
            detail="Difficulty must be Easy, Medium, or Hard."
        )

    try:
        # Retrieve uploaded study material
        results = collection.get(
            include=["documents"]
        )

        documents = results.get("documents", [])

        if not documents:
            raise HTTPException(
                status_code=404,
                detail="Please upload study material first."
            )

        # Combine document chunks
        context = "\n\n".join(documents)

        # Generate MCQs using local AI
        quiz = generate_quiz(
            context,
            request.number_of_questions,
            request.difficulty
        )

        print("QUIZ FUNCTION RESULT:", quiz)
        print("RETURNING QUIZ RESPONSE")
        
        return quiz

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Quiz generation failed: {str(error)}"
        )

@app.get("/important-topics")
def get_important_topics():

    try:
        # Retrieve uploaded study material
        results = collection.get(
            include=["documents"]
        )

        documents = results.get("documents", [])

        if not documents:
            raise HTTPException(
                status_code=404,
                detail="Please upload study material first."
            )

        # Combine document chunks
        context = "\n\n".join(documents)

        # Detect important topics using local AI
        topics = detect_important_topics(context)

        return topics

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Topic detection failed: {str(error)}"
        )

@app.get("/generate-summary")
def get_summary():

    try:
        # Retrieve uploaded study material
        results = collection.get(
            include=["documents"]
        )

        documents = results.get("documents", [])

        if not documents:
            raise HTTPException(
                status_code=404,
                detail="Please upload study material first."
            )

        # Combine document chunks
        context = "\n\n".join(documents)

        # Generate summary using local AI
        summary = generate_summary(context)

        return {
            "summary": summary
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Summary generation failed: {str(error)}"
        )


@app.get("/documents")
def get_uploaded_documents():
    try:
        results = collection.get(include=["metadatas"])

        documents = {}

        for metadata in results.get("metadatas", []):
            filename = metadata.get("document")

            if filename:
                if filename not in documents:
                    documents[filename] = {
                        "filename": filename,
                        "chunks": 0,
                        "size": 0,
                        "characters": 0,
                        "uploaded_at": metadata.get("uploaded_at", "")
                    }

                documents[filename]["chunks"] += 1

                documents[filename]["size"] = max(
                    documents[filename]["size"],
                    metadata.get("file_size", 0)
                )

                documents[filename]["characters"] = max(
                    documents[filename]["characters"],
                    metadata.get("characters", 0)
                )

                # Keep the latest upload timestamp
                timestamp = metadata.get("uploaded_at", "")

                if timestamp > documents[filename]["uploaded_at"]:
                    documents[filename]["uploaded_at"] = timestamp

        return {
            "documents": list(documents.values())
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve documents: {str(error)}"
        )


@app.delete("/documents/{filename}")
def delete_document(filename: str):
    try:
        results = collection.get(
            where={"document": filename},
            include=["metadatas"]
        )

        ids = results.get("ids", [])

        if not ids:
            raise HTTPException(
                status_code=404,
                detail="Document not found."
            )

        collection.delete(ids=ids)

        return {
            "message": f"{filename} deleted successfully.",
            "deleted_chunks": len(ids)
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document deletion failed: {str(error)}"
        )