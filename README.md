# InsightDOC 📄🧠

A RAG-based AI document assistant built with the MERN stack. Upload PDFs, ask questions, and get intelligent AI-powered answers with source references.

## Tech Stack

- **Frontend**: React.js (Vite)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **AI/LLM**: Google Gemini API
- **RAG Pipeline**: LangChain JS
- **Authentication**: JWT (jsonwebtoken + bcryptjs)
- **File Upload**: Multer
- **PDF Processing**: pdf-parse

## Features

- 🔐 JWT-based secure authentication (Register/Login)
- 📄 PDF document upload and processing
- 🧠 Semantic text chunking using LangChain's RecursiveCharacterTextSplitter
- 🔢 Vector embedding generation using Gemini's text-embedding-004 model
- 🔍 Cosine similarity search for relevant context retrieval
- 💬 AI-powered question answering with source citations
- 📝 Persistent chat history per document
- 🎨 Premium dark-themed UI with glassmorphism design

## Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd InsightDOC
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create a `.env` file in `server/` with:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret
PORT=5000
```

Start the server:

```bash
npm run dev
```

### 3. Setup the frontend

```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Documents
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload a PDF document |
| GET | `/api/documents` | List all documents |
| GET | `/api/documents/:id` | Get document details |
| DELETE | `/api/documents/:id` | Delete a document |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/:documentId` | Ask a question about a document |
| GET | `/api/chat/:documentId` | Get chat history |

## Architecture

```
User uploads PDF → Multer handles file → pdf-parse extracts text
→ LangChain chunks text → Gemini generates embeddings → Stored in MongoDB

User asks question → Gemini embeds query → Cosine similarity search
→ Top-K relevant chunks → Gemini generates answer → Response with sources
```

## License

MIT
