from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text, JSON
from sqlalchemy.orm import relationship

from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=True)
    extracted_text = Column(Text, nullable=False)
    parsed_sections = Column(JSON, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="resumes")
    analyses = relationship("Analysis", back_populates="resume", cascade="all, delete-orphan")


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    job_description = Column(Text, nullable=True)
    target_role = Column(String(120), nullable=True)
    overall_score = Column(Float, nullable=False)
    ats_score = Column(Float, nullable=False)
    score_breakdown = Column(JSON, nullable=False)
    skills_found = Column(JSON, nullable=False)
    matched_keywords = Column(JSON, nullable=False)
    missing_keywords = Column(JSON, nullable=False)
    weak_keywords = Column(JSON, nullable=False)
    improvements = Column(JSON, nullable=False)
    recommended_roles = Column(JSON, nullable=False)
    report_payload = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    resume = relationship("Resume", back_populates="analyses")


class JobRole(Base):
    __tablename__ = "job_roles"

    id = Column(Integer, primary_key=True, index=True)
    role_name = Column(String(120), unique=True, nullable=False)
    category = Column(String(80), nullable=False)
    required_skills = Column(JSON, nullable=False)
    preferred_skills = Column(JSON, nullable=False)
    description = Column(Text, nullable=False)
