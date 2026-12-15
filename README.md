# Code Reviewer

An AI-powered multi-agent code review web app that scans GitHub repositories for bugs, security vulnerabilities, and performance bottlenecks—and generates one-click fix patches and Pull Requests.

**Live Demo:** https://code-reviewer-six-lovat.vercel.app

## Features

- **Multi-Agent Review**: Specialized agents (**Bug Hunter**, **Security Analyzer**, **Optimization Analyzer**) inspect code chunks indexed with ChromaDB.
- **One-Click Sample Demo**: Test the full pipeline instantly with the built-in **Load Sample Buggy Code** button.
- **Auto-Fix Patch & Diff Viewer**: Select findings to generate side-by-side code patches and preview diffs.
- **GitHub OAuth & PR Creation**: Sign in with GitHub to review repos and push AI-generated fix branches/PRs directly to your own repositories.

## Tech Stack

- **Backend**: FastAPI, Groq SDK (with automatic fallback across active Groq models), ChromaDB, GitPython
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Hosting**: Render (Backend) & Vercel (Frontend)

## Local Setup

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
# Set GROQ_API_KEY in backend/.env (see backend/.env.example)
cd app
uvicorn main:app --reload --port 8000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Or run both with Docker Compose (requires `GROQ_API_KEY` in your shell or `.env`):
```bash
docker-compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API Docs: `http://localhost:8000/docs` (or `http://localhost:7860/docs` in Docker)

## Environment Variables

**Backend (`Render` / `backend/.env`)**
- `GROQ_API_KEY` *(required)* — API key from [GroqCloud](https://console.groq.com/)
- `LLM_MODEL` *(optional)* — defaults to `openai/gpt-oss-20b`
- `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET` *(optional)* — enables GitHub OAuth sign-in & PR creation

**Frontend (`Vercel` / `frontend/.env`)**
- `VITE_API_URL` — Backend base URL (e.g. `https://your-service.onrender.com`)
- `VITE_GITHUB_CLIENT_ID` *(optional)* — GitHub OAuth Client ID (auto-fetched from backend if omitted)

## Deployment

- **Backend (Render)**: Deploy as a Python/Docker Web Service with `GROQ_API_KEY` (plus `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` for OAuth).
- **Frontend (Vercel)**: Import repo with Root Directory set to `frontend` and `VITE_API_URL` pointing to your Render URL.
