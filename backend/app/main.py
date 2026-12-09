import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.models import JobRole
from app.routers import analysis, auth, resume
from app.utils.skill_dictionary import JOB_ROLES_CATALOG

load_dotenv()


def seed_job_roles():
    """Populate the job_roles table with curated career profiles if empty."""
    db = SessionLocal()
    try:
        existing_count = db.query(JobRole).count()
        if existing_count == 0:
            for item in JOB_ROLES_CATALOG:
                db.add(
                    JobRole(
                        role_name=item["role_name"],
                        category=item["category"],
                        required_skills=item["required_skills"],
                        preferred_skills=item["preferred_skills"],
                        description=item["description"],
                    )
                )
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_job_roles()
    yield


app = FastAPI(
    title="ResumeX – Smart Resume Analyzer API",
    description="AI-powered multi-agent resume parsing, skill extraction, ATS keyword matching, improvement coaching, and job role recommendation API.",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000")
allowed_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(analysis.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "ResumeX API", "agents": 7}
