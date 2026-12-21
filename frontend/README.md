# ResearchAI Frontend

React + Vite + Tailwind CSS frontend for **ResearchAI**, an AI-powered research paper assistant using Retrieval-Augmented Generation (RAG).

## Prerequisites

- Node.js 18+ and npm
- Running Express backend on port `5001` (`http://localhost:5001`)
- Running FastAPI AI service on port `8000` (`http://127.0.0.1:8000`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables by copying `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default `.env.example`:

```env
VITE_API_URL=http://localhost:5001
```

3. Start the development server on port `5173`:

```bash
npm run dev
```

## Available Scripts

- `npm run dev` — Start Vite development server (`http://localhost:5173`)
- `npm run build` — Create production bundle in `dist/`
- `npm run preview` — Preview production build locally
