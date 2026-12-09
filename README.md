# ResumeX – Smart Resume Analyzer

AI-powered web application that parses PDF/DOCX/TXT resumes, extracts technical & soft skills, benchmarks keywords against target job descriptions, scores resume quality, suggests ethical improvements & bullet rewrites, recommends career roles, and prepares tailored interview questions.

## Architecture
- **Frontend (`frontend/`)**: React, Vite, Tailwind CSS, Framer Motion, React Three Fiber (`Three.js`), Recharts, Zustand, Lucide React.
- **Backend (`backend/`)**: Python, FastAPI, Uvicorn, SQLAlchemy (SQLite by default, PostgreSQL supported via `DATABASE_URL`), scikit-learn TF-IDF, `pdfplumber`, `python-docx`, JWT + bcrypt.

## Local Development

### Backend
```bash
cd backend
.\venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api/*` requests to `http://127.0.0.1:8000`.
