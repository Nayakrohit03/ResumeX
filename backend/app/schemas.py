from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ResumeUploadResponse(BaseModel):
    resume_id: int
    file_name: str
    extracted_text: str
    word_count: int
    char_count: int
    sections: Dict[str, Any]
    metadata: Dict[str, Any]


class AnalyzeRequest(BaseModel):
    resume_id: Optional[int] = None
    resume_text: Optional[str] = None
    file_name: Optional[str] = "pasted_resume.txt"
    job_description: Optional[str] = ""
    target_role: Optional[str] = None


class ImproveRequest(BaseModel):
    resume_text: Optional[str] = None
    analysis_id: Optional[int] = None
    bullet_points: Optional[List[str]] = None
    target_role: Optional[str] = None
    job_description: Optional[str] = ""


class DemoRequest(BaseModel):
    persona: Optional[str] = "data_analyst"


class AnalysisHistoryItem(BaseModel):
    id: int
    resume_id: int
    file_name: str
    target_role: Optional[str]
    overall_score: float
    ats_score: float
    top_role: Optional[str]
    top_role_match: Optional[float]
    skills_count: int
    created_at: datetime
