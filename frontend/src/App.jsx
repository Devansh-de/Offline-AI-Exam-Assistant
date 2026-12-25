import API_BASE_URL from "./api";
import { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Brain,
  BookOpen,
  Sparkles,
  Settings,
  Search,
  Bell,
  Upload,
  ArrowUpRight,
  Clock,
  Files,
  Plus,
  ChevronRight,
  ChevronDown,
  Trash2,
  File,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function DocumentSelector({
  documents,
  selectedDocuments,
  setSelectedDocuments
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDocument = (documentId) => {
  setSelectedDocuments((prev) =>
    prev.includes(documentId)
      ? prev.filter((item) => item !== documentId)
      : [...prev, documentId]
  );
};

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">

      {/* HEADER */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            📚 Study Materials
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Choose documents for AI analysis.
          </p>
        </div>

        <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full">
          {selectedDocuments.length === 0
            ? "No document selected"
            : `${selectedDocuments.length} selected`}
        </span>
      </div>

      {/* SELECTED DOCUMENT CHIPS */}
      <div className="flex flex-wrap gap-2">

        {selectedDocuments.map((documentId) => {
  const selectedDoc = documents.find(
    (doc) => doc.document_id === documentId
  );

  return (
    <span
      key={documentId}
      className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-full text-xs font-semibold max-w-full"
    >
      <FileText size={14} className="shrink-0" />

      <span className="truncate max-w-[160px]">
        {selectedDoc?.name || "Document"}
      </span>

      <button
        type="button"
        onClick={() => toggleDocument(documentId)}
        className="hover:bg-blue-200 rounded-full p-0.5"
        aria-label={`Remove ${selectedDoc?.name || "document"}`}
      >
        <X size={14} />
      </button>
    </span>
  );
})}

        {/* ADD DOCUMENT BUTTON */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center gap-2 border border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-full text-xs font-semibold transition"
        >
          <Plus size={14} />
          Add documents
          <ChevronDown
            size={14}
            className={`transition ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

      </div>

      {/* DOCUMENT DROPDOWN */}
      {isOpen && (
        <div className="mt-4 border border-slate-200 rounded-xl p-3 bg-slate-50">

          <div className="flex justify-between items-center mb-3">
            <p className="text-xs font-bold text-slate-600">
              Available documents
            </p>

            <button
              type="button"
              onClick={() => setSelectedDocuments([])}
              className="text-xs text-blue-600 font-semibold hover:underline"
            >
              Clear all
            </button>
          </div>

          {documents.length === 0 ? (
            <p className="text-sm text-slate-500">
              No documents uploaded yet.
            </p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-2">

              {documents.map((doc) => (
                <label
                  key={doc.document_id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white cursor-pointer transition"
                >
                  <input
                    type="checkbox"
                    checked={selectedDocuments.includes(doc.document_id)}
                    onChange={() => toggleDocument(doc.document_id)}
                    className="accent-blue-600 w-4 h-4"
                  />

                  <FileText
                    size={17}
                    className="text-blue-500 shrink-0"
                  />

                  <span className="text-sm text-slate-700 break-all">
                    {doc.name}
                  </span>
                </label>
              ))}

            </div>
          )}

          <p className="text-xs text-slate-400 mt-3">
            Select at least one document to enable AI generation.
          </p>

        </div>
      )}

    </div>
  );
}

function App() {
const [activeTab, setActiveTab] = useState("Dashboard");
const [theme, setTheme] = useState("light");
const [questionsAsked, setQuestionsAsked] = useState(0);
const [importantTopics, setImportantTopics] = useState([]);
const [topicsLoading, setTopicsLoading] = useState(false);
useEffect(() => {
  const alreadyStarted = sessionStorage.getItem("studySessionStarted");

  if (!alreadyStarted) {
    const updated =
      Number(localStorage.getItem("studySessions") || 0) + 1;

    localStorage.setItem("studySessions", updated);
    sessionStorage.setItem("studySessionStarted", "true");

    setStudySessions(updated);
  } else {
    setStudySessions(
      Number(localStorage.getItem("studySessions") || 0)
    );
  }
}, []);
useEffect(() => {
  const loadDocuments = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/documents`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error("Could not load documents");
      }

      const savedDocuments = result.documents.map(doc => ({
        id: doc.document_id,
        document_id: doc.document_id,
        name: doc.name,
        filename: doc.filename,
        type: doc.filename.toLowerCase().endsWith(".pdf")
          ? "PDF"
          : "PowerPoint",
        size: doc.size,
        characters: doc.characters,
        chunks: doc.chunks,
        uploaded_at: doc.uploaded_at
      }));

      setDocuments(savedDocuments);

    } catch (error) {
      console.error("Document loading error:", error);
    }
  };

  loadDocuments();
}, []);

  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [selectedQuizDocuments, setSelectedQuizDocuments] = useState([]);
  const [selectedTopicDocuments, setSelectedTopicDocuments] = useState([]);
  const [selectedSummaryDocuments, setSelectedSummaryDocuments] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [quiz, setQuiz] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [difficulty, setDifficulty] = useState("Easy");
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [documentSearch, setDocumentSearch] = useState("");
  const [documentFilter, setDocumentFilter] = useState("All");
  const [documentSort, setDocumentSort] = useState("newest");
  const fileInputRef = useRef(null);
  const [quizzesGenerated, setQuizzesGenerated] = useState(0);
  const [studySessions, setStudySessions] = useState(0);
  const [toast, setToast] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const showToast = (message, type = "success") => {
  setToast({
    message,
    type,
    id: Date.now()
  });
};

useEffect(() => {
  if (!toast) return;

  const timer = setTimeout(() => {
    setToast(null);
  }, 3500);

  return () => clearTimeout(timer);
}, [toast]);
  

const handleAsk = async (prompt = question) => {
    if (selectedDocuments.length === 0) {
    showToast("Please select at least one document first.", "warning");
    return;
  }
  if (!prompt.trim()) {
    showToast("Please enter a question.", "warning");
    return;
  }

  setQuestion(prompt);
  setIsAsking(true);
  setAnswer("");

  try {
    const response = await fetch(`${API_BASE_URL}/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question: prompt,
        document_ids: selectedDocuments
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Something went wrong");
    }

    setAnswer(result.answer);

    setChatHistory(current => [
      ...current,
      {
        question: prompt,
        answer: result.answer
      }
  ]);
    setQuestionsAsked(current => current + 1);

  } catch (error) {
    setAnswer("Error: " + error.message);
  } finally {
    setIsAsking(false);
  }
};


const handleGetImportantTopics = async () => {
  setTopicsLoading(true);
  setImportantTopics([]);

  try {
    const response = await fetch(
      `${API_BASE_URL}/important-topics`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          document_ids:
            selectedTopicDocuments.length > 0
    ? selectedTopicDocuments
    : null
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Failed to detect topics");
    }

    setImportantTopics(result.topics || []);

  } catch (error) {
    alert(error.message);
  } finally {
    setTopicsLoading(false);
  }
};

const handleGenerateQuiz = async () => {
  setQuizLoading(true);
  setQuiz([]);
  setSelectedAnswers({});
  setQuizSubmitted(false);

  try {
    const response = await fetch(
  `${API_BASE_URL}/generate-quiz`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      number_of_questions: 5,
      difficulty: difficulty,
      document_ids:
        selectedQuizDocuments.length > 0
        ? selectedQuizDocuments
        : null
    })
  }
);

    const result = await response.json();

    console.log("QUIZ API RESPONSE:", result);

    if (!response.ok) {
      throw new Error(result.detail || "Quiz generation failed");
    }

    setQuiz(result.questions || []);
    if (result.questions && result.questions.length > 0) {
  setQuizzesGenerated(current => current + 1);
}

  } catch (error) {
    alert(error.message);
  }

  setQuizLoading(false);
};


const handleGenerateSummary = async () => {
  setSummaryLoading(true);
  setSummary("");

  try {
    const response = await fetch(
      `${API_BASE_URL}/generate-summary`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          document_ids:
            selectedSummaryDocuments.length > 0
              ? selectedSummaryDocuments
              : null
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Summary generation failed");
    }

    setSummary(result.summary);

  } catch (error) {
    setSummary("Error: " + error.message);
  }

  setSummaryLoading(false);
};

  

const handleFiles = async (event) => {
  const selectedFiles = Array.from(event.target.files || []);

  const validFiles = selectedFiles.filter(file =>
    /\.(pdf|pptx)$/i.test(file.name)
  );

  if (validFiles.length !== selectedFiles.length) {
    showToast("Only PDF and PPTX files are supported.", "warning");
  }

  for (const file of validFiles) {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Upload failed");
      }

      setDocuments(current => [
        ...current,
       {
  id: result.document_id,
  document_id: result.document_id,
  name: result.filename,
  filename: result.filename,
  size: file.size,
  type: file.name.toLowerCase().endsWith(".pdf")
    ? "PDF"
    : "PowerPoint",
  characters: result.characters,
  chunks: result.chunks,
  uploaded_at: result.uploaded_at
}
      ]);

      showToast(`${file.name} uploaded successfully!`, "success");

    } catch (error) {
      showToast(`Error uploading ${file.name}: ${error.message}`, "error");
    }
  }

  event.target.value = "";
};


const removeDocument = async (id) => {
  setIsDeleting(true);

  try {
    const response = await fetch(
       `${API_BASE_URL}/documents/${encodeURIComponent(id)}`,
      {
        method: "DELETE"
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Failed to delete document");
    }

    setDocuments(current =>
  current.filter(doc => doc.document_id !== id)
);

    setDocumentToDelete(null);
    showToast("Document deleted successfully!", "success");

  } catch (error) {
    showToast(error.message, "error");
  } finally {
    setIsDeleting(false);
  }
};


  const formatSize = (bytes) => {
    return bytes < 1024 * 1024
      ? (bytes / 1024).toFixed(1) + " KB"
      : (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Documents", icon: FileText },
    { name: "AI Chat", icon: MessageSquare },
    { name: "Quiz Generator", icon: Brain },
    { name: "Important Topics", icon: BookOpen },
    { name: "Summarizer", icon: Sparkles },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div
  className={`min-h-screen flex ${
    theme === "dark"
      ? "dark-mode bg-slate-950 text-white"
      : "bg-slate-50 text-slate-900"
  }`}
>
  {/* CUSTOM TOAST NOTIFICATION */}
{toast && (
  <div
    key={toast.id}
    className={`fixed top-5 right-5 z-[100] w-[calc(100%-2.5rem)] sm:w-96
    rounded-2xl shadow-2xl border p-4 flex items-center gap-3
    animate-[slideIn_0.3s_ease-out]
    ${
      toast.type === "success"
        ? "bg-white border-green-200"
        : toast.type === "error"
        ? "bg-white border-red-200"
        : "bg-white border-amber-200"
    }`}
  >
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl
      ${
        toast.type === "success"
          ? "bg-green-100 text-green-600"
          : toast.type === "error"
          ? "bg-red-100 text-red-600"
          : "bg-amber-100 text-amber-600"
      }`}
    >
      {toast.type === "success" ? "✓" : toast.type === "error" ? "!" : "⚠"}
    </div>

    <div className="flex-1 min-w-0">
      <p className="font-bold text-slate-800 text-sm">
        {toast.type === "success"
          ? "Success"
          : toast.type === "error"
          ? "Something went wrong"
          : "Notice"}
      </p>
      <p className="text-sm text-slate-500 mt-1 break-words">
        {toast.message}
      </p>
    </div>

    <button
      onClick={() => setToast(null)}
      className="text-slate-400 hover:text-slate-700 text-xl px-1"
      aria-label="Close notification"
    >
      ×
    </button>
  </div>
)}
{/* DELETE CONFIRMATION MODAL */}
{documentToDelete && (
  <div className="fixed inset-0 z-[200] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">

    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6">

      <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-5">
        <Trash2 size={27} />
      </div>

      <h2 className="text-xl font-extrabold text-slate-900">
        Delete Document?
      </h2>

      <p className="text-sm text-slate-500 mt-3 leading-relaxed">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-slate-800">
          {documentToDelete.name}
        </span>
        ? This action cannot be undone.
      </p>

      <div className="flex gap-3 mt-7">

        <button
          onClick={() => setDocumentToDelete(null)}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition"
        >
          Cancel
        </button>

        
<button
  disabled={isDeleting}
  onClick={() => {
    const id = documentToDelete.document_id;
    removeDocument(id);
  }}
  className="flex-1 px-4 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
>
  {isDeleting ? "Deleting..." : "Yes, Delete"}
</button>


      </div>
    </div>
  </div>
)}

{/* SIDEBAR */}
<aside className="w-64 bg-[#111827] text-white p-6 hidden md:flex flex-col border-r border-slate-800">

  {/* BRAND */}
  <div className="flex items-center gap-3 mb-12">
    <div className="bg-gradient-to-br from-blue-500 to-violet-600 p-3 rounded-2xl shadow-lg shadow-blue-500/20">
      <Brain size={25} className="text-white" />
    </div>

    <div>
      <h1 className="text-xl font-extrabold tracking-wide">
        StudyAI
      </h1>
      <p className="text-xs text-slate-400 mt-1">
        Offline Learning Assistant
      </p>
    </div>
  </div>

  {/* NAVIGATION */}
  <div className="mb-4">
    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[2px]">
      Workspace
    </p>
  </div>

  <nav className="space-y-2">
    {menuItems.map((item) => {
      const Icon = item.icon;

      return (
        <button
          key={item.name}
          onClick={() => setActiveTab(item.name)}
          className={`group w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            activeTab === item.name
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-900/30"
              : "text-slate-400 hover:bg-slate-800 hover:text-white"
          }`}
        >
          <Icon
            size={19}
            className={`transition-transform duration-200 ${
              activeTab === item.name
                ? "text-white"
                : "text-slate-400 group-hover:text-blue-400 group-hover:scale-110"
            }`}
          />
          {item.name}
        </button>
      );
    })}
  </nav>

  {/* BOTTOM SECTION */}
  <div className="mt-auto">

    <div className="border-t border-slate-800 my-5"></div>

    {/* OFFLINE STATUS */}
    <div className="mt-6 bg-slate-800/70 border border-slate-700 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <div className="bg-green-500/10 p-2 rounded-lg">
          <Brain size={17} className="text-green-400" />
        </div>
        <p className="text-sm font-semibold">100% Offline AI</p>
      </div>

      <p className="text-xs text-slate-400 mt-3 leading-relaxed">
        Your documents stay private on your device.
      </p>

      <div className="flex items-center gap-2 mt-4">
        <span className="w-2 h-2 rounded-full bg-green-400"></span>
        <span className="text-xs text-green-400 font-medium">
          Local AI Ready
        </span>
      </div>
    </div>

  </div>
</aside>

{/* MOBILE BOTTOM NAVIGATION */}
<nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#111827] border-t border-slate-700 px-2 py-2">
  <div className="flex items-center justify-around overflow-x-auto">
    {menuItems.map((item) => {
      const Icon = item.icon;

      return (
        <button
          key={item.name}
          onClick={() => setActiveTab(item.name)}
          className={`flex flex-col items-center justify-center min-w-[60px] px-2 py-1 rounded-lg transition ${
            activeTab === item.name
              ? "text-blue-400"
              : "text-slate-400"
          }`}
        >
          <Icon size={20} />
          <span className="text-[10px] mt-1 whitespace-nowrap">
            {item.name === "Important Topics"
              ? "Topics"
              : item.name === "Quiz Generator"
              ? "Quiz"
              : item.name === "My Documents"
              ? "Files"
              : item.name === "Dashboard"
              ? "Home"
              : item.name === "AI Chat"
              ? "Chat"
              : "Summary"}
          </span>
        </button>
      );
    })}
  </div>
</nav>
      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8 xl:p-10 pb-24 md:pb-10">
        <div className="max-w-[1600px] mx-auto w-full">
        <input
          type="file"
          ref={fileInputRef}
          accept=".pdf,.pptx"
          multiple
          hidden
          onChange={handleFiles}
        />


{activeTab === "Dashboard" && (
  <>
    <header className="mb-8">
    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
  Dashboard
</h2>
      <p className="text-sm font-semibold text-blue-600">
        YOUR LEARNING SPACE
      </p>
    </header>

    <section className="bg-gradient-to-r from-blue-700 to-violet-700 text-white rounded-3xl p-5 sm:p-8 mb-8">
      <h1 className="text-3xl font-extrabold">
        Learn Smarter. Prepare Better.
      </h1>
      <p className="text-blue-100 mt-3">
        Your offline AI study partner is ready to help you.
      </p>

      <button
        onClick={() => fileInputRef.current.click()}
        className="mt-6 bg-white text-blue-700 px-4 sm:px-5 py-3 rounded-xl font-bold text-sm sm:text-base"
      >
        <Upload size={18} className="inline mr-2" />
        Upload Study Material
      </button>
    </section>

    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
      {[
        {
          title: "Documents Uploaded",
          value: documents.length,
          icon: Files
        },
        {
          title: "Questions Asked",
          value: questionsAsked,
          icon: MessageSquare
        },
        {
          title: "Quizzes Generated",
          value: quizzesGenerated,
          icon: Brain
        },
        {
          title: "Study Sessions",
          value: studySessions,
          icon: Clock
        }
      ].map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.title} className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl inline-block">
              <Icon size={23} />
            </div>

            <h3 className="text-3xl font-bold text-slate-900 mt-5">
              {stat.value}
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {stat.title}
            </p>
          </div>
        );
      })}
    </section>

    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-5">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: "Ask AI",
            description: "Get answers from your study notes.",
            icon: MessageSquare,
            tab: "AI Chat"
          },
          {
            title: "Generate Quiz",
            description: "Practice with AI-generated MCQs.",
            icon: Brain,
            tab: "Quiz Generator"
          },
          {
            title: "Summarize Notes",
            description: "Create quick revision notes.",
            icon: Sparkles,
            tab: "Summarizer"
          }
        ].map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              onClick={() => setActiveTab(action.tab)}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 text-left hover:shadow-lg hover:-translate-y-1 transition duration-200"
            >
              <Icon size={25} className="text-blue-600" />
              <h3 className="font-bold text-slate-900 mt-4">
                {action.title}
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                {action.description}
              </p>
              <ChevronRight size={20} className="text-blue-600 mt-4" />
            </button>
          );
        })}
      </div>
    </section>

    {/* RECENT ACTIVITY */}
    <section className="mb-8">
      <h2 className="text-xl font-bold text-slate-900 mb-5">
        Recent Activity
      </h2>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
        {[
          {
            title: "Documents Uploaded",
            description: "Study materials available in your library",
            value: documents.length,
            icon: Files
          },
          {
            title: "Questions Asked",
            description: "Questions answered by your offline AI",
            value: questionsAsked,
            icon: MessageSquare
          },
          {
            title: "Quizzes Generated",
            description: "Practice quizzes created from your notes",
            value: quizzesGenerated,
            icon: Brain
          }
        ].map((activity) => {
          const Icon = activity.icon;

          return (
            <div
              key={activity.title}
              className="flex items-center justify-between gap-4 p-4 sm:p-5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <Icon size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-800">
                    {activity.title}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {activity.description}
                  </p>
                </div>
              </div>

              <span className="text-lg font-bold text-blue-700">
                {activity.value}
              </span>
            </div>
          );
        })}
      </div>
    </section>
    {/* RECENT ACTIVITY */}
    <section>
      {/* Recent Activity content */}
    </section>

    {/* SYSTEM STATUS */}
    <section>
      {/* Paste System Status code here */}
    </section>

  </>
)}


{activeTab === "My Documents" && (
  <>
    {/* PAGE HEADER */}
    <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
      <div>
        <p className="text-sm font-semibold text-blue-600">
          YOUR LIBRARY
        </p>
        <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
          My Documents
        </h2>
        <p className="text-slate-500 mt-2">
          Manage all your uploaded study materials in one place.
        </p>
      </div>

      <button
        onClick={() => fileInputRef.current.click()}
        className="bg-gradient-to-r from-blue-600 to-violet-600 text-white px-5 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-105 transition"
      >
        <Upload size={18} />
        Add Document
      </button>
    </header>

    {/* DOCUMENT SUMMARY */}
    <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 flex items-center gap-4">
      <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
        <Files size={26} />
      </div>

      <div>
        <p className="text-sm text-slate-500 font-medium">
          Total Documents
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900">
          {documents.length}
        </h3>
      </div>
    </section>

    {/* UPLOAD AREA */}
    <section className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
      <div className="border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-8 md:p-10 text-center">

        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
          <Upload size={30} />
        </div>

        <h3 className="text-lg font-bold text-slate-900 mt-5">
          Upload Your Study Materials
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          Add your PDF or PowerPoint files to start learning with AI.
        </p>

        <button
          onClick={() => fileInputRef.current.click()}
          className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          Browse Files
        </button>

        <p className="text-xs text-slate-400 mt-4">
          Supported formats: PDF and PPTX
        </p>
      </div>
    </section>

    {/* DOCUMENT LIST */}
    <section>
      {/* DOCUMENT SEARCH AND FILTER */}
<div className="bg-white border border-slate-200 rounded-2xl p-4 mb-5">
  <div className="flex flex-col sm:flex-row gap-3">

    <div className="relative flex-1">
      <Search
        size={19}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        type="text"
        value={documentSearch}
        onChange={(e) => setDocumentSearch(e.target.value)}
        placeholder="Search documents by name..."
        className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <select
      value={documentFilter}
      onChange={(e) => setDocumentFilter(e.target.value)}
      className="border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="All">All Files</option>
      <option value="PDF">PDF Files</option>
      <option value="PPTX">PPTX Files</option>
    </select>
<select
  value={documentSort}
  onChange={(e) => setDocumentSort(e.target.value)}
  className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
>
  <option value="newest">Newest First</option>
  <option value="oldest">Oldest First</option>
  <option value="name">Name A–Z</option>
</select>
  </div>
</div>
      <div className="flex justify-between items-center mb-5">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Uploaded Files
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Your available learning resources.
          </p>
        </div>

        <span className="text-sm font-semibold bg-blue-100 text-blue-700 px-3 py-2 rounded-lg">
          {documents.length} Files
        </span>
      </div>

{documents.length === 0 ? (
  <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto">
      <File size={30} className="text-slate-400" />
    </div>

    <h3 className="font-bold text-slate-800 mt-4">
      No documents uploaded yet
    </h3>

    <p className="text-sm text-slate-500 mt-2">
      Your uploaded study materials will appear here.
    </p>

    <button
      onClick={() => fileInputRef.current.click()}
      className="mt-5 text-blue-600 font-semibold text-sm hover:underline"
    >
      Upload your first document
    </button>
  </div>
) : ( 
  (() => {
const filteredDocuments = documents
  .filter(doc =>
    doc.name.toLowerCase().includes(documentSearch.toLowerCase())
  )
  .filter(doc =>
    documentFilter === "All" ||
    doc.type.toUpperCase().includes(documentFilter)
  )
  .sort((a, b) => {
    if (documentSort === "name") {
      return a.name.localeCompare(b.name);
    }

    const dateA = new Date(a.uploaded_at || 0).getTime();
    const dateB = new Date(b.uploaded_at || 0).getTime();

    if (documentSort === "oldest") {
      return dateA - dateB;
    }

    return dateB - dateA;
  });



    return filteredDocuments.length === 0 ? (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
        <Search size={32} className="text-slate-400 mx-auto" />

        <h3 className="font-bold text-slate-800 mt-4">
          No matching documents found
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          Try another search term or change the file filter.
        </p>

        <button
          onClick={() => {
            setDocumentSearch("");
            setDocumentFilter("All");
          }}
          className="mt-5 text-blue-600 font-semibold text-sm hover:underline"
        >
          Clear Search and Filters
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredDocuments.map(doc => (
          <div
            key={doc.document_id}
            className="group bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-blue-200 transition duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-4 min-w-0">
                <div className="bg-blue-50 text-blue-600 p-4 rounded-xl shrink-0">
                  <File size={26} />
                </div>

                <div className="min-w-0">
                  <h4 className="font-bold text-slate-800 text-sm break-words">
                    {doc.name}
                  </h4>

                  <p className="text-xs text-slate-500 mt-2">
                    {doc.type} • {formatSize(doc.size)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setDocumentToDelete(doc)}
                className="shrink-0 text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition"
                title="Remove document"
              >
                <Trash2 size={19} />
              </button>
            </div>

            <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <FileText size={15} />
                <span>
                  {doc.characters.toLocaleString()} characters extracted
                </span>
              </div>

              <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                Uploaded
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  })()
)}
    </section>
  </>
)}

{activeTab === "AI Chat" && (
  <>
    {/* AI CHAT HEADER */}
    <header className="mb-8">
      <p className="text-sm font-semibold text-blue-600">
        YOUR AI LEARNING COMPANION
      </p>

      <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
        AI Study Assistant
      </h2>

      <p className="text-slate-500 mt-2">
        Ask questions and understand your study materials.
      </p>
    </header>

    {/* CHAT CONTAINER */}
    <section className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

      {/* CHAT TOP BAR */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-600 to-violet-600 p-3 rounded-xl text-white">
            <Brain size={23} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              StudyAI Assistant
            </h3>
            <p className="text-xs text-green-600 font-medium mt-1">
              ● Local AI Assistant
            </p>
          </div>
        </div>

        <span className="text-xs bg-blue-50 text-blue-700 px-3 py-2 rounded-lg font-semibold">
          Offline Mode
        </span>
      </div>

{/* DOCUMENT SELECTOR */}
<DocumentSelector
  documents={documents}
  selectedDocuments={selectedDocuments}
  setSelectedDocuments={setSelectedDocuments}
/>

      {/* CHAT BODY */}
      <div className="p-5 md:p-8 min-h-[350px] bg-slate-50/70">

        {!answer && !isAsking && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mx-auto">
              <MessageSquare size={35} />
            </div>

            <h3 className="text-xl font-bold text-slate-800 mt-5">
              What would you like to learn today?
            </h3>

            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              Ask anything about your uploaded PDFs and PowerPoint study materials.
            </p>

            
<div className="flex flex-wrap justify-center gap-2 mt-6">

  <button
    onClick={() => handleAsk("Explain an important concept from my uploaded study materials in simple words with an example.")}
    disabled={selectedDocuments.length === 0 || isAsking}
    className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
  >
    💡 Explain a concept
  </button>

  <button
    onClick={() => handleAsk("List and explain the important definitions from my uploaded study materials.")}
    disabled={selectedDocuments.length === 0 || isAsking}
    className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
  >
    📖 Important definitions
  </button>

  <button
    onClick={() => handleAsk("Help me prepare for my exam using my uploaded study materials. Explain the important topics.")}
    disabled={selectedDocuments.length === 0 || isAsking}
    className="text-xs bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
  >
    🎯 Exam preparation
  </button>

</div>

          </div>
        )}

        {/* USER QUESTION */}
        {question && (
          <div className="flex justify-end mb-6">
            <div className="max-w-[85%]">
              <p className="text-xs text-slate-400 text-right mb-2">
                You
              </p>

              <div className="bg-blue-600 text-white px-5 py-3 rounded-2xl rounded-br-sm shadow-sm">
                <p className="text-sm leading-6">
                  {question}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {isAsking && (
          <div className="flex justify-start mb-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <Brain size={19} className="text-blue-600" />
                <span className="text-sm text-slate-600">
                  StudyAI is thinking...
                </span>
              </div>

              <div className="flex gap-1 mt-3">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:150ms]"></span>
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]"></span>
              </div>
            </div>
          </div>
        )}

        {/* AI ANSWER */}

{chatHistory.map((chat, index) => (
  <div key={index} className="space-y-4 mb-8">

    {/* USER QUESTION */}
    <div className="flex justify-end">
      <div className="max-w-2xl bg-blue-600 text-white rounded-2xl rounded-tr-sm p-4 shadow-sm">
        <p className="text-sm font-medium">
          {chat.question}
        </p>
      </div>
    </div>

    {/* AI ANSWER */}
    <div className="flex justify-start">
      <div className="w-full max-w-3xl">

        <div className="flex items-center gap-2 mb-3">
          <div className="bg-violet-100 text-violet-600 p-2 rounded-lg">
            <Brain size={18} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-800">
              StudyAI
            </p>
            <p className="text-xs text-slate-400">
              AI Generated Answer
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-5 md:p-6 shadow-sm">
          <div className="text-sm leading-7 text-slate-700">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {chat.answer}
            </ReactMarkdown>
          </div>
        </div>

      </div>
    </div>

  </div>
))}


      </div>

      {/* QUESTION INPUT */}
      <div className="p-5 border-t border-slate-100 bg-white">
        <div className="flex flex-col sm:flex-row gap-3">

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isAsking) handleAsk();
            }}
            placeholder="Ask a question about your study materials..."
            disabled={selectedDocuments.length === 0 || isAsking}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-60"
          />

          <button
            onClick={handleAsk}
            disabled={selectedDocuments.length === 0 || isAsking || !question.trim()}
            className="bg-gradient-to-r from-blue-600 to-violet-600 text-white px-7 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageSquare size={18} />
            {isAsking ? "Thinking..." : "Ask AI"}
          </button>

        </div>

        <p className="text-xs text-slate-400 text-center mt-3">
          StudyAI uses your uploaded learning materials to answer questions.
        </p>
      </div>

    </section>
  </>
)}



{activeTab === "Quiz Generator" && (
  <>
    {/* QUIZ GENERATOR HEADER */}
    <header className="mb-8">
      <p className="text-sm font-semibold text-blue-600">
        TEST YOUR KNOWLEDGE
      </p>
      <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
        AI Quiz Generator
      </h2>
{/* DOCUMENT SELECTOR */}
<DocumentSelector
  documents={documents}
  selectedDocuments={selectedQuizDocuments}
  setSelectedDocuments={setSelectedQuizDocuments}
/>
<p className="text-slate-500 mt-2">
  Practice with intelligent quizzes created from your study materials.
</p>
</header>
    {/* QUIZ SETTINGS */}
    <section className="bg-gradient-to-r from-blue-700 to-violet-700 rounded-3xl p-7 md:p-9 text-white mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-white/20 p-3 rounded-xl">
          <span className="text-2xl">🧠</span>
        </div>
        <div>
          <h3 className="text-xl font-bold">Ready to test yourself?</h3>
          <p className="text-blue-100 text-sm">
            Create a quiz based on your uploaded documents.
          </p>
        </div>
      </div>

      <div className="bg-white/10 rounded-2xl p-5 mt-6">
        <label className="block text-sm font-semibold mb-3">
          Select Difficulty
        </label>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="bg-white text-slate-900 border-0 rounded-xl px-4 py-3 w-full sm:w-64 outline-none focus:ring-2 focus:ring-blue-300"
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <button
          onClick={handleGenerateQuiz}
          disabled={selectedQuizDocuments.length === 0 || quizLoading}
          className="mt-5 bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition disabled:opacity-50"
>
          {quizLoading ? "Generating Quiz..." : "✨ Generate 5 Questions"}
        </button>
      </div>
    </section>

    {/* QUIZ QUESTIONS */}
    {quiz.length > 0 && (
      <section className="space-y-6">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Your Practice Quiz
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Select one answer for every question.
            </p>
          </div>

          <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
            {quiz.length} Questions
          </span>
        </div>

        {/* PROGRESS */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex justify-between text-sm mb-3">
            <span className="font-semibold text-slate-700">
              Your Progress
            </span>
            <span className="text-blue-600 font-bold">
              {Object.keys(selectedAnswers).length} / {quiz.length} answered
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{
                width: `${(Object.keys(selectedAnswers).length / quiz.length) * 100}%`
              }}
            />
          </div>
        </div>

        {/* QUESTIONS */}
        {quiz.map((item, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
          >
            <div className="flex items-start gap-4 mb-5">
              <span className="bg-blue-100 text-blue-700 font-bold w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                {index + 1}
              </span>

              <div>
                <p className="text-xs font-semibold text-blue-600 mb-2">
                  QUESTION {index + 1}
                </p>
                <h3 className="font-bold text-slate-900 text-lg">
                  {item.question}
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {(item.options || []).map((option, optionIndex) => {
                const isSelected = selectedAnswers[index] === option;
                const isCorrect = item.correct_answer === option;

                let optionStyle =
                  "border-slate-200 hover:border-blue-300 hover:bg-blue-50";

                if (quizSubmitted && isCorrect) {
                  optionStyle = "border-green-400 bg-green-50";
                } else if (quizSubmitted && isSelected && !isCorrect) {
                  optionStyle = "border-red-300 bg-red-50";
                } else if (isSelected) {
                  optionStyle = "border-blue-500 bg-blue-50";
                }

                return (
                  <label
                    key={optionIndex}
                    className={`flex items-center gap-3 p-4 border rounded-xl transition ${optionStyle} ${
                      quizSubmitted
                        ? "cursor-default"
                        : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={option}
                      checked={isSelected}
                      disabled={quizSubmitted}
                      onChange={() =>
                        setSelectedAnswers(current => ({
                          ...current,
                          [index]: option
                        }))
                      }
                      className="accent-blue-600 w-4 h-4"
                    />

                    <span className="text-sm text-slate-700 flex-1">
                      {option}
                    </span>

                    {quizSubmitted && isCorrect && (
                      <span className="text-green-600 text-sm font-bold">
                        ✓ Correct
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {quizSubmitted && (
              <div className="mt-5 bg-slate-50 border border-slate-200 rounded-xl p-5">
                <p className="font-bold text-slate-800 text-sm">
                  Correct Answer: {item.correct_answer}
                </p>

                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.explanation}
                </p>
              </div>
            )}
          </div>
        ))}

        {/* SUBMIT BUTTON */}
        {!quizSubmitted && (
          <button
            onClick={() => setQuizSubmitted(true)}
            disabled={Object.keys(selectedAnswers).length !== quiz.length}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Quiz
          </button>
        )}

        {/* RESULT */}
        {quizSubmitted && (
          <div className="bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-200 rounded-2xl p-7 text-center">
            <div className="text-4xl mb-3">🏆</div>

            <h3 className="text-2xl font-extrabold text-slate-900">
              Quiz Completed!
            </h3>

            <p className="text-slate-500 mt-2">
              Here is how you performed.
            </p>

            <p className="text-4xl font-extrabold text-blue-700 mt-5">
              {
                quiz.filter(
                  (item, index) =>
                    selectedAnswers[index] === item.correct_answer
                ).length
              } / {quiz.length}
            </p>

            <p className="text-sm font-semibold text-slate-600 mt-2">
              Your Score
            </p>

            <button
              onClick={() => {
                setQuiz([]);
                setSelectedAnswers({});
                setQuizSubmitted(false);
              }}
              className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition"
            >
              ↻ Try Again
            </button>
          </div>
        )}

      </section>
    )}
  </>
)}



{activeTab === "Important Topics" && (
  <>
    {/* PAGE HEADER */}
    <header className="mb-8">
      <p className="text-sm font-semibold text-blue-600">
        SMART EXAM PREPARATION
      </p>

      <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
        Important Topics
      </h2>

      <p className="text-slate-500 mt-2">
        Discover the most important concepts from your uploaded study materials.
      </p>
    </header>

    {/* AI ANALYSIS BANNER */}
    <section className="bg-gradient-to-r from-blue-700 to-violet-700 rounded-3xl p-7 md:p-9 text-white mb-8">
      <div className="flex items-center gap-4">
        <div className="bg-white/20 p-4 rounded-2xl text-3xl">
          🎯
        </div>

        <div>
          <h3 className="text-2xl font-bold">
            AI Exam Topic Analyzer
          </h3>
          <p className="text-blue-100 text-sm mt-2">
            Let AI identify key topics that deserve your attention.
          </p>
        </div>
      </div>

      <div className="mt-7 bg-white/10 rounded-2xl p-5">
        <p className="text-sm text-blue-100 mb-4">
          Analyze your uploaded notes and discover important exam concepts.
        </p>

{/* DOCUMENT SELECTOR */}
<DocumentSelector
  documents={documents}
  selectedDocuments={selectedTopicDocuments}
  setSelectedDocuments={setSelectedTopicDocuments}
/>
        <button
          onClick={handleGetImportantTopics}
          disabled={selectedTopicDocuments.length === 0 || topicsLoading}
          className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition disabled:opacity-50"
        >
          {topicsLoading
            ? "⏳ Analyzing Your Materials..."
            : "✨ Find Important Topics"}
        </button>
      </div>
    </section>

    {/* TOPIC RESULTS */}
    {importantTopics.length > 0 && (
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Your Important Topics
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Review these concepts for your exam preparation.
            </p>
          </div>

          <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
            {importantTopics.length} Topics Found
          </span>
        </div>

        <div className="flex flex-col gap-5 w-full min-w-0">
          {importantTopics.map((item, index) => (
            <div
              key={index}
              className="w-full min-w-0 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md transition overflow-hidden"
            >
              {/* TOPIC HEADER */}
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 text-blue-700 w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0">
                    {index + 1}
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-blue-600 mb-1">
                      IMPORTANT CONCEPT
                    </p>

                    <h3 className="font-bold text-slate-900 text-base md:text-lg leading-6 break-words min-w-0">
                      {item.topic}
                    </h3>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-full shrink-0 ${
                    item.importance === "High"
                      ? "bg-red-100 text-red-700"
                      : item.importance === "Medium"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {item.importance}
                </span>
              </div>

              {/* WHY IMPORTANT */}
              <div className="mt-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  Why is it important?
                </p>

                <p className="text-sm text-slate-600 mt-2 leading-6">
                  {item.reason}
                </p>
              </div>

              {/* EXPLANATION */}
              <div className="mt-5 bg-slate-50 rounded-xl p-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Topic Explanation
                </p>

                <p className="text-sm text-slate-700 mt-2 leading-6">
                  {item.explanation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* EMPTY STATE */}
    {importantTopics.length === 0 && !topicsLoading && (
      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
        <div className="text-4xl mb-4">📚</div>

        <h3 className="text-lg font-bold text-slate-800">
          No Topics Generated Yet
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          Click Find Important Topics to analyze your uploaded study materials.
        </p>
      </div>
    )}
  </>
)}


{/* SUMMARY GENERATOR SECTION */}


{activeTab === "Summarizer" && (
  <>
    {/* PAGE HEADER */}
    <header className="mb-8">
      <p className="text-sm font-semibold text-blue-600">
        SMART REVISION
      </p>

      <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
        AI Summarizer
      </h2>

      <p className="text-slate-500 mt-2">
        Turn lengthy study materials into simple revision notes.
      </p>
    </header>

    {/* SUMMARY GENERATOR */}
    <section className="bg-gradient-to-r from-blue-700 to-violet-700 rounded-3xl p-7 md:p-9 text-white mb-8">
      <div className="flex items-center gap-4">
        <div className="bg-white/20 p-4 rounded-2xl text-3xl">
          ✨
        </div>

        <div className="min-w-0">
          <h3 className="text-2xl font-bold">
            Your AI Study Assistant
          </h3>

          <p className="text-blue-100 text-sm mt-2">
            Generate easy-to-understand summaries from your uploaded documents.
          </p>
        </div>
      </div>

      <div className="bg-white/10 rounded-2xl p-5 mt-7">
        <h4 className="font-bold text-lg">
          Ready to simplify your notes?
        </h4>

        <p className="text-sm text-blue-100 mt-2 leading-6">
          Your local AI will analyze your available study materials and prepare revision notes.
        </p>

{/* DOCUMENT SELECTOR */}
<DocumentSelector
  documents={documents}
  selectedDocuments={selectedSummaryDocuments}
  setSelectedDocuments={setSelectedSummaryDocuments}
/>
        <button
          onClick={handleGenerateSummary}
          disabled={selectedSummaryDocuments.length === 0 || summaryLoading}
          className="mt-5 bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition disabled:opacity-50"
        >
          {summaryLoading
            ? "⏳ Generating Summary..."
            : "✨ Generate Summary"}
        </button>
      </div>
    </section>

    {/* SUMMARY OUTPUT */}
    {summary && (
      <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden w-full min-w-0">

        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
              📖
            </div>

            <div className="min-w-0">
              <h3 className="font-bold text-slate-900">
                Your Study Summary
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                AI-generated revision notes
              </p>
            </div>
          </div>

          <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-2 rounded-full">
            Ready to Review
          </span>
        </div>

        <div className="p-5 md:p-8 w-full min-w-0 overflow-hidden">
          <div className="text-sm leading-7 text-slate-700 break-words whitespace-normal
            [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:mt-6 [&_h1]:mb-3
            [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-6 [&_h2]:mb-3
            [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:mt-5 [&_h3]:mb-2
            [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4
            [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
            [&_li]:mb-2 [&_strong]:font-bold [&_strong]:text-slate-900
            [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_code]:break-words
            [&_table]:block [&_table]:overflow-x-auto [&_table]:max-w-full
            [&_th]:bg-slate-100 [&_th]:p-3 [&_td]:p-3 [&_td]:border">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {summary}
            </ReactMarkdown>
          </div>
        </div>

      </section>
    )}
    

    {/* EMPTY STATE */}
    {!summary && !summaryLoading && (
      <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
        <div className="text-4xl mb-4">📝</div>

        <h3 className="text-lg font-bold text-slate-800">
          No Summary Generated Yet
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          Generate a summary to create quick and easy revision notes.
        </p>
      </div>
    )}
  </>
)}

{activeTab === "Settings" && (
  <>
    {/* PAGE HEADER */}
    <header className="mb-8">
      <p className="text-sm font-semibold text-blue-600">
        PREFERENCES
      </p>

      <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
        Settings
      </h2>

      <p className="text-slate-500 mt-2">
        Manage your StudyAI application information and preferences.
      </p>
    </header>

    {/* APPEARANCE SETTINGS */}
<section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">

  <div className="flex items-center gap-3 mb-5">
    <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">
      🎨
    </div>

    <div>
      <h3 className="font-bold text-lg text-slate-900">
        Appearance
      </h3>
      <p className="text-sm text-slate-500">
        Customize your StudyAI theme
      </p>
    </div>
  </div>

  <div className="flex items-center justify-between flex-wrap gap-4">
    <div>
      <p className="font-semibold text-slate-800">
        Theme Mode
      </p>
      <p className="text-sm text-slate-500">
        Choose your preferred appearance
      </p>
    </div>

    <select
      value={theme}
      onChange={(e) => setTheme(e.target.value)}
      className="border border-slate-300 rounded-xl px-4 py-3 text-sm bg-white text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="light">☀️ Light Mode</option>
      <option value="dark">🌙 Dark Mode</option>
    </select>
  </div>

</section>

    {/* GENERAL SETTINGS */}
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
          ⚙️
        </div>

        <div>
          <h3 className="font-bold text-lg text-slate-900">
            General Settings
          </h3>
          <p className="text-sm text-slate-500">
            Application information
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <p className="font-semibold text-slate-800">Application Name</p>
            <p className="text-sm text-slate-500">Your study workspace</p>
          </div>
          <span className="text-sm font-semibold text-blue-600">
            StudyAI
          </span>
        </div>

        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <p className="font-semibold text-slate-800">Version</p>
            <p className="text-sm text-slate-500">Current application version</p>
          </div>
          <span className="text-sm text-slate-600">1.0.0</span>
        </div>

        <div className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-slate-800">AI Provider</p>
            <p className="text-sm text-slate-500">Local AI model integration</p>
          </div>
          <span className="text-sm font-semibold text-green-600">
            Ollama
          </span>
        </div>
      </div>
    </section>

    {/* PRIVACY SETTINGS */}
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-green-100 text-green-600 p-3 rounded-xl">
          🔒
        </div>

        <div>
          <h3 className="font-bold text-lg text-slate-900">
            Privacy & Security
          </h3>
          <p className="text-sm text-slate-500">
            Information about your local AI setup
          </p>
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
        <p className="font-bold text-green-800">
          Your Local AI Workspace
        </p>
        <p className="text-sm text-green-700 mt-2 leading-6">
          StudyAI uses locally installed AI models through Ollama.
          Your documents are processed by your local application.
        </p>
      </div>
    </section>

    {/* ABOUT */}
    <section className="bg-gradient-to-r from-blue-700 to-violet-700 rounded-2xl p-6 text-white">
      <h3 className="text-xl font-bold">
        About StudyAI
      </h3>

      <p className="text-blue-100 text-sm mt-3 leading-6">
        StudyAI is an offline AI-powered learning assistant
        designed to help students upload documents, ask questions,
        generate quizzes, explore important topics and create summaries.
      </p>

      <p className="text-sm text-blue-200 mt-5">
        Learn Smarter. Prepare Better.
      </p>
    </section>
  </>
)}


        <footer className="text-center text-slate-400 text-xs mt-10">
          StudyAI • Offline AI Exam Preparation Assistant
        </footer>
        </div>
      </main>

    </div>
  );
}

export default App;

