# StudyAI – Offline AI Exam Assistant

An AI-powered study assistant that helps students prepare for exams using their own study materials. StudyAI uses Retrieval-Augmented Generation (RAG) to generate relevant answers from uploaded documents.

## 🚀 Features

- **Document Upload:** Upload PDF and PPTX study materials.
- **AI Chat:** Ask questions about uploaded documents.
- **RAG-Based Answers:** Retrieve relevant information from study materials.
- **AI Quiz Generator:** Generate multiple-choice questions with different difficulty levels.
- **Important Topics:** Identify important topics from uploaded documents.
- **AI Summarizer:** Generate summaries of study materials.
- **Chat History:** View previous questions and AI-generated answers during the session.
- **Document Management:** Search, filter, sort and delete uploaded documents.
- **Dark Mode:** Switch between light and dark themes.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Lucide React
- React Markdown

### Backend
- Python
- FastAPI
- ChromaDB
- Ollama
- Sentence Embeddings

### AI Models
- Llama 3.2 (3B) – Answer generation
- Nomic Embed Text – Text embeddings

## 🏗️ Project Architecture

```text
StudyAI
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── rag_engine.py
│   ├── embedding_engine.py
│   ├── vector_store.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## 💻 Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Offline-AI-Exam-Assistant
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Install Ollama Models

Install Ollama and download the required models:

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

### 4. Start Backend

```bash
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API Documentation: `http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 🔄 How It Works

1. Upload study materials in PDF or PPTX format.
2. The backend extracts text from the documents.
3. Text is divided into smaller chunks.
4. Embeddings are generated for the chunks.
5. ChromaDB stores the embeddings.
6. When a student asks a question, relevant chunks are retrieved.
7. Ollama generates an answer using the retrieved context.

## 🔒 Privacy

StudyAI is designed around local AI processing. In its local configuration, documents and AI processing remain on the user's machine.

## 📌 Project Status

Actively developed. Cloud deployment is planned.

## 👨‍💻 Author

**Devansh Bhatia**

MCA Student | Full Stack Developer | AI & Cybersecurity Enthusiast

## ⭐ Support

If you find this project interesting, consider giving the repository a star!
