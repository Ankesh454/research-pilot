# ResearchPILOT — AI-Powered Research Assistant

ResearchPILOT is a full-stack, AI-powered research assistant that enables users to upload research papers, explore document content, and ask context-aware questions using Retrieval-Augmented Generation (RAG).

## Production deployment configuration

The browser uses Vercel's same-origin `/api` rewrite to Express. Express calls
the private AI service with `X-Internal-API-Key`; do not add AI credentials to
Vercel. This avoids relying on third-party cookie support.

Set this variable in Vercel for the frontend project:

```env
VITE_API_URL=/api
```

Set these variables in the Render backend service, preserving the existing
database, JWT, Cloudinary, and shared internal key values:

```env
NODE_ENV=production
CLIENT_URL=https://frontend-two-pink-64.vercel.app
AI_SERVICE_URL=https://research-pilot-3.onrender.com
AI_SERVICE_TIMEOUT=180000
AI_SERVICE_API_KEY=<same secret configured on AI service>
MONGODB_URI=<existing MongoDB Atlas URI>
DB_NAME=<existing database name>
JWT_ACCESS_SECRET=<existing 128-character hex secret>
JWT_ACCESS_EXPIRY=15m
JWT_ISSUER=researchai
JWT_AUDIENCE=researchai-client
REFRESH_TOKEN_EXPIRY_DAYS=7
AUTH_DIAGNOSTICS=false
CLOUDINARY_CLOUD_NAME=<existing value>
CLOUDINARY_API_KEY=<existing value>
CLOUDINARY_API_SECRET=<existing value>
CHAT_HISTORY_LIMIT=8
CHAT_HISTORY_MAX_CHARS=6000
```

Set these variables in the Render AI service. Keep `AI_SERVICE_API_KEY`
identical to the backend value and retain the existing Qdrant/OpenRouter secrets:

```env
APP_NAME=ResearchAI
APP_VERSION=1.0.0
AI_SERVICE_API_KEY=<same secret configured on backend>
QDRANT_URL=<existing Qdrant Cloud URL>
QDRANT_API_KEY=<existing Qdrant Cloud key>
QDRANT_COLLECTION=research_documents
QDRANT_TIMEOUT_SECONDS=30
QDRANT_EMBEDDING_MODEL=sentence-transformers/all-minilm-l6-v2
EMBEDDING_MODEL=sentence-transformers/all-minilm-l6-v2
EMBEDDING_DIMENSION=384
OPENROUTER_API_KEY=<existing OpenRouter key>
LLM_MODEL=openrouter/free
LLM_MAX_TOKENS=3584
QUERY_REWRITE_MAX_TOKENS=640
LLM_TIMEOUT_SECONDS=45
LLM_OVERALL_DEADLINE_SECONDS=75
CHAT_HISTORY_LIMIT=8
CHAT_HISTORY_MAX_CHARS=6000
CHUNK_SIZE=500
CHUNK_OVERLAP=50
TOP_K=8
HYBRID_TOP_K=20
RETRIEVAL_MODE=hybrid
RRF_K=60
SCORE_THRESHOLD=0.25
```

Preserve the AI service start command:

```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1
```

Local development keeps Vite at `http://localhost:5173`, Express at
`http://localhost:5001`, and FastAPI at `http://127.0.0.1:8000`. Service `.env`
files stay untracked; `.env.example` files are safe templates.

The application combines semantic search, vector embeddings, large language models, secure authentication, and cloud-based document management into a unified research workspace.

## Features

### AI-Powered Research Assistant

- Chat with uploaded research papers and PDF documents.
- Context-aware question answering using RAG.
- Semantic document search using vector embeddings.
- Document-grounded answer generation.
- Multilingual response support through prompt instructions.
- Research paper summarization and concept explanation.
- Source-aware answer generation.

### Document Management

- PDF upload and text extraction.
- Automatic document chunking and embedding generation.
- Cloudinary integration for PDF storage.
- MongoDB Atlas for document metadata.
- Persistent cloud vector storage using Qdrant Cloud.
- Document selection and deletion.

### Authentication and Security

- User registration and login.
- JWT-based authentication.
- HTTP-only cookie-based authentication.
- Protected API routes.
- User-specific document management.
- API key-based authentication between backend services.
- Environment-based secret management.

### Research Workspace

- Modern and interactive React interface.
- Document upload directly from the research workspace.
- Conversation history.
- Research question suggestions.
- Document selection.
- Sources panel.
- Loading states and error notifications.
- Light and dark mode controls.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, JSX |
| Backend | Node.js, Express.js |
| AI Service | Python, FastAPI |
| Database | MongoDB Atlas |
| Vector Database | Qdrant Cloud |
| Embedding Model | all-MiniLM-L6-v2 |
| Embedding Framework | Sentence Transformers |
| Deep Learning | PyTorch |
| LLM Provider | OpenRouter |
| File Storage | Cloudinary |
| Authentication | JWT, HTTP-only Cookies |
| API Communication | REST APIs |
| Version Control | Git, GitHub |

## System Architecture

ResearchPILOT follows a modular architecture that separates the frontend, application backend, and AI processing service.

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> B[Node.js / Express Backend]

    B --> A[Authentication and Authorization]
    B --> M[(MongoDB Atlas)]
    B --> C[Cloudinary]
    B --> P[Python / FastAPI AI Service]

    P --> D[PDF Processing]
    D --> T[Text Chunking]
    T --> E[Embedding Model]
    E --> V[(Qdrant Cloud)]

    P --> R[Semantic Retriever]
    R --> V
    R --> CT[Context Preparation]
    CT --> L[OpenRouter LLM]
    L --> P
    P --> B
    B --> F
```

### Frontend

The React frontend provides an interactive research workspace where users can upload documents, manage research conversations, select research papers, and submit questions.

### Backend

The Express backend handles authentication, authorization, document management, MongoDB operations, Cloudinary integration, and communication with the AI service.

### AI Service

The FastAPI service is responsible for PDF processing, text chunking, embedding generation, vector storage, semantic retrieval, prompt construction, and LLM-based answer generation.

## How the RAG Pipeline Works

Retrieval-Augmented Generation combines information retrieval with large language model generation to produce answers based on relevant document content.

### 1. Document Ingestion

When a user uploads a PDF:

1. The backend receives and validates the document.
2. The PDF is stored in Cloudinary.
3. Document metadata is stored in MongoDB Atlas.
4. The document is processed by the FastAPI AI service.
5. Text is extracted from the PDF.
6. Extracted text is divided into smaller chunks.
7. Each chunk is converted into a vector embedding.
8. Embeddings and associated metadata are stored in Qdrant Cloud.

```mermaid
flowchart TD
    A[PDF Upload] --> B[Text Extraction]
    B --> C[Text Chunking]
    C --> D[Embedding Generation]
    D --> E[384-Dimensional Vectors]
    E --> F[(Qdrant Cloud)]
```

### 2. Query Processing

When a user submits a question:

1. The frontend sends the question to the Express backend.
2. The backend authenticates the request.
3. The question is forwarded to the FastAPI service.
4. The embedding model converts the question into a vector.
5. Qdrant Cloud retrieves semantically relevant document chunks.
6. Retrieved chunks are combined into context.
7. The context, system prompt, and user question are sent to the LLM.
8. The generated answer is returned to the research workspace.

```mermaid
flowchart TD
    A[User Question] --> B[Query Embedding]
    B --> C[Semantic Similarity Search]
    D[(Qdrant Cloud)] --> C
    C --> E[Relevant Document Chunks]
    E --> F[Context Preparation]
    G[System Prompt] --> H[LLM Generation]
    A --> H
    F --> H
    H --> I[Context-Aware Answer]
```

## Embedding Model

ResearchPILOT uses the `all-MiniLM-L6-v2` sentence transformer model to convert text into dense numerical vectors.

| Parameter | Value |
|---|---|
| Model | all-MiniLM-L6-v2 |
| Embedding Dimensions | 384 |
| Chunk Size | 500 |
| Chunk Overlap | 50 |
| Default Top-K | 8 |
| Default Score Threshold | 0.25 |
| Vector Store | Qdrant Cloud |
| Collection | research_documents |

Retrieval parameters are configurable through environment variables. Runtime settings may override the defaults.

## Large Language Model Integration

ResearchPILOT integrates with OpenRouter to access large language models through a unified API.

The model is configurable without modifying the core RAG pipeline.

```env
LLM_MODEL=openrouter/free
```

The answer-generation pipeline is designed to:

- Generate answers using retrieved document context.
- Provide structured and detailed explanations.
- Match the language of the user's question.
- Include source references where supported.
- Acknowledge insufficient document context.
- Reduce unsupported claims through prompt-based grounding.

Free-model availability, response quality, and generation latency depend on the upstream provider.

## Project Structure

The project is organized into three primary services. The following is a simplified architectural representation.

```text
ResearchPILOT/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── Authentication
│   ├── Controllers
│   ├── Routes
│   ├── Models
│   ├── Middleware
│   └── Services
│
├── ai-service/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── rag/
│   │       ├── embedding_manager.py
│   │       ├── retriever.py
│   │       ├── pipeline.py
│   │       ├── prompts.py
│   │       └── llm.py
│   │
│   ├── Data/
│   │   ├── pdfs/
│   │   └── vector_store/
│   │
│   ├── requirements.txt
│   └── .env
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following tools and services are available:

- Node.js and npm
- Python
- Git
- MongoDB Atlas account
- Cloudinary account
- OpenRouter API key

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd ResearchPILOT
```

### 2. Set Up the AI Service

```bash
cd ai-service

python3 -m venv venv

source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file inside the AI service directory.

```env
APP_NAME=ResearchPILOT
APP_VERSION=1.0.0

OPENROUTER_API_KEY=your_openrouter_api_key
LLM_MODEL=openrouter/free

EMBEDDING_MODEL=all-MiniLM-L6-v2

CHUNK_SIZE=500
CHUNK_OVERLAP=50
TOP_K=8
SCORE_THRESHOLD=0.25

COLLECTION_NAME=research_documents

AI_SERVICE_API_KEY=your_internal_service_secret
```

Start the FastAPI service:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Set Up the Backend

Open a separate terminal.

```bash
cd backend

npm install
```

Configure the backend environment variables for:

- MongoDB connection URI
- JWT signing secret
- Cloudinary credentials
- AI service URL
- Internal AI service API key
- Frontend origin
- Backend port

Use the exact environment variable names defined in the backend configuration.

The AI service URL should point to:

```text
http://127.0.0.1:8000
```

The internal service API key must match the key configured in the FastAPI service.

Start the backend:

```bash
npm run dev
```

### 4. Set Up the Frontend

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

### Local Development Services

| Service | URL |
|---|---|
| React Frontend | http://localhost:5173 |
| Express Backend | http://localhost:5001 |
| FastAPI AI Service | http://127.0.0.1:8000 |
| FastAPI Documentation | http://127.0.0.1:8000/docs |

All three services must be running simultaneously for the complete application to function.

## Usage

1. Register or log in to ResearchPILOT.
2. Open the research workspace.
3. Upload a research paper in PDF format.
4. Wait for document processing and indexing.
5. Select the document you want to explore.
6. Submit a research-related question.
7. Review the generated answer and available sources.

### Example Questions

- Summarize this research paper.
- Explain the key findings.
- Extract the research methodology.
- Identify the limitations of this research.
- Explain the proposed architecture.
- Compare findings across selected documents.
- Explain the mathematical concepts used in this paper.

## Security

ResearchPILOT incorporates security controls across the application and AI service.

- JWT-based user authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- Internal service authentication using an API key.
- User-specific document access.
- Environment-based credential management.
- PDF file-size restrictions.
- Separation of application logic and AI processing.

The maximum configured PDF file size is 20 MB.

API keys, database credentials, JWT secrets, private documents, and local vector data should never be committed to version control.

## Current Development Status

ResearchPILOT is currently under active development.

| Feature | Status |
|---|---|
| React research workspace | Implemented |
| User authentication | Implemented |
| MongoDB Atlas integration | Implemented |
| Cloudinary integration | Implemented |
| PDF upload and extraction | Tested |
| Document chunking | Tested |
| Embedding generation | Tested |
| Persistent vector storage | Tested |
| Semantic retrieval | Tested |
| Document deletion | Tested |
| OpenRouter API integration | Implemented |
| Independent LLM API testing | Verified |
| End-to-end chat reliability | In progress |
| Retrieval quality evaluation | Planned |
| Security and isolation testing | Pending comprehensive verification |

## Future Improvements

### Advanced RAG

- Hybrid search using dense and sparse retrieval.
- BM25 keyword-based retrieval.
- Cross-encoder reranking.
- Query rewriting and expansion.
- Context compression.
- Improved chunking strategies.
- Multi-query retrieval.
- RAG evaluation using relevance, faithfulness, and answer correctness metrics.

### AI and User Experience

- Streaming LLM responses.
- Improved conversation memory.
- Guest access.
- Advanced source citations.
- Research paper comparison.
- Improved mathematical equation rendering.
- Better model fallback and timeout handling.

### Production and Deployment

- Docker-based containerization.
- Automated testing.
- CI/CD pipelines.
- Application monitoring.
- Rate limiting and security hardening.
- Production deployment.

## Learning Objectives

ResearchPILOT demonstrates the practical integration of:

- Full-stack web development.
- Natural language processing.
- Large language models.
- Retrieval-Augmented Generation.
- Sentence transformers and vector embeddings.
- Semantic similarity search.
- Vector databases.
- REST API development.
- Authentication and authorization.
- Cloud-based document storage.
- Modular service architecture.

## Author

**Ankesh Kumar**

Developed as a full-stack AI engineering project focused on research assistance, document intelligence, and Retrieval-Augmented Generation.

---

ResearchPILOT — Making research more accessible through AI-powered document intelligence.
