import os
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.agents.improvement_agent import run_improvement_agent
from app.agents.keyword_agent import run_keyword_agent
from app.agents.orchestrator import run_full_analysis_pipeline
from app.agents.parser_agent import run_parser_agent
from app.agents.quality_agent import run_quality_agent
from app.agents.skill_agent import run_skill_agent
from app.database import get_db
from app.demo_samples import DEMO_PROFILES
from app.models import Analysis, Resume, User
from app.schemas import AnalyzeRequest, DemoRequest, ImproveRequest, ResumeUploadResponse
from app.utils.auth_utils import get_optional_user
from app.utils.docx_extractor import extract_text_from_docx
from app.utils.pdf_extractor import extract_text_from_pdf

router = APIRouter(prefix="/api/resume", tags=["Resume"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def _persist_analysis(
    db: Session,
    resume: Resume,
    user_id: Optional[int],
    job_description: str,
    target_role: Optional[str],
    report: dict,
) -> Analysis:
    analysis = Analysis(
        resume_id=resume.id,
        user_id=user_id,
        job_description=job_description or "",
        target_role=target_role or report["roles"]["primary_role"],
        overall_score=report["overall_score"],
        ats_score=report["ats_score"],
        score_breakdown=report["score_breakdown"],
        skills_found=report["skills"],
        matched_keywords=report["keywords"]["matched_keywords"],
        missing_keywords=report["keywords"]["missing_keywords"],
        weak_keywords=report["keywords"]["weak_keywords"],
        improvements=report["improvements"],
        recommended_roles=report["roles"]["recommended_roles"],
        report_payload=report,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided.")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Please upload PDF, DOCX, or TXT.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 10 MB limit.")

    try:
        if ext == ".pdf":
            extracted_text = extract_text_from_pdf(content)
        elif ext == ".docx":
            extracted_text = extract_text_from_docx(content)
        else:
            extracted_text = content.decode("utf-8", errors="replace").strip()
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Could not extract text from {ext.upper()} file: {str(exc)}",
        ) from exc

    if len(extracted_text.strip()) < 20:
        raise HTTPException(
            status_code=422,
            detail="Could not find readable text in this file. Ensure it is not a scanned image-only PDF.",
        )

    safe_name = os.path.basename(file.filename)
    parsed = run_parser_agent(extracted_text, file_name=safe_name)

    resume = Resume(
        user_id=current_user.id if current_user else None,
        file_name=safe_name,
        file_url=f"local://uploads/{safe_name}",
        extracted_text=parsed["clean_text"],
        parsed_sections=parsed["sections"],
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return ResumeUploadResponse(
        resume_id=resume.id,
        file_name=resume.file_name,
        extracted_text=parsed["clean_text"],
        word_count=parsed["metadata"]["word_count"],
        char_count=parsed["metadata"]["char_count"],
        sections=parsed["sections"],
        metadata=parsed["metadata"],
    )


@router.post("/analyze")
async def analyze_resume(
    payload: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    resume: Optional[Resume] = None
    raw_text = (payload.resume_text or "").strip()
    file_name = payload.file_name or "pasted_resume.txt"

    if payload.resume_id:
        resume = db.query(Resume).filter(Resume.id == payload.resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found.")
        if not raw_text:
            raw_text = resume.extracted_text
        file_name = resume.file_name

    if len(raw_text) < 25:
        raise HTTPException(
            status_code=400,
            detail="Please upload a resume file or provide at least 25 characters of resume text.",
        )

    if not resume:
        parsed = run_parser_agent(raw_text, file_name=file_name)
        resume = Resume(
            user_id=current_user.id if current_user else None,
            file_name=file_name,
            file_url=None,
            extracted_text=parsed["clean_text"],
            parsed_sections=parsed["sections"],
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

    report = await run_full_analysis_pipeline(
        raw_text=raw_text,
        file_name=file_name,
        job_description=payload.job_description or "",
        target_role=payload.target_role,
    )

    analysis = _persist_analysis(
        db=db,
        resume=resume,
        user_id=current_user.id if current_user else resume.user_id,
        job_description=payload.job_description or "",
        target_role=payload.target_role,
        report=report,
    )

    return {
        "analysis_id": analysis.id,
        "resume_id": resume.id,
        "file_name": resume.file_name,
        "job_description": payload.job_description or "",
        "created_at": analysis.created_at,
        **report,
    }


@router.post("/demo")
async def run_demo_analysis(
    payload: DemoRequest = DemoRequest(),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    profile = DEMO_PROFILES.get(payload.persona or "data_analyst", DEMO_PROFILES["data_analyst"])
    parsed = run_parser_agent(profile["resume_text"], file_name=profile["file_name"])

    resume = Resume(
        user_id=current_user.id if current_user else None,
        file_name=profile["file_name"],
        file_url=None,
        extracted_text=parsed["clean_text"],
        parsed_sections=parsed["sections"],
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    report = await run_full_analysis_pipeline(
        raw_text=profile["resume_text"],
        file_name=profile["file_name"],
        job_description=profile["job_description"],
        target_role=profile["target_role"],
    )

    analysis = _persist_analysis(
        db=db,
        resume=resume,
        user_id=current_user.id if current_user else None,
        job_description=profile["job_description"],
        target_role=profile["target_role"],
        report=report,
    )

    return {
        "analysis_id": analysis.id,
        "resume_id": resume.id,
        "file_name": resume.file_name,
        "job_description": profile["job_description"],
        "extracted_text": profile["resume_text"],
        "is_demo": True,
        "created_at": analysis.created_at,
        **report,
    }


@router.get("/history")
def get_analysis_history(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    query = db.query(Analysis, Resume).join(Resume, Analysis.resume_id == Resume.id)
    if current_user:
        query = query.filter(Analysis.user_id == current_user.id)
    else:
        # Show recent public/guest analyses in local mode so History works immediately even pre-login
        query = query.filter(Analysis.user_id.is_(None))

    rows = query.order_by(Analysis.created_at.desc()).limit(25).all()
    items = []
    for analysis, resume in rows:
        roles = analysis.recommended_roles or []
        top_role = roles[0]["role_name"] if roles else analysis.target_role
        top_match = roles[0]["match_percentage"] if roles else None
        skills_found = analysis.skills_found or {}
        skills_count = len(skills_found.get("technical_skills", [])) + len(skills_found.get("soft_skills", []))
        items.append({
            "id": analysis.id,
            "resume_id": analysis.resume_id,
            "file_name": resume.file_name,
            "target_role": analysis.target_role,
            "overall_score": analysis.overall_score,
            "ats_score": analysis.ats_score,
            "top_role": top_role,
            "top_role_match": top_match,
            "skills_count": skills_count,
            "created_at": analysis.created_at,
        })
    return {"items": items, "authenticated": bool(current_user)}


@router.post("/improve")
async def improve_resume_bullets(
    payload: ImproveRequest,
    db: Session = Depends(get_db),
):
    resume_text = (payload.resume_text or "").strip()
    if not resume_text and payload.analysis_id:
        analysis = db.query(Analysis).filter(Analysis.id == payload.analysis_id).first()
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found.")
        resume = db.query(Resume).filter(Resume.id == analysis.resume_id).first()
        resume_text = resume.extracted_text if resume else ""

    if payload.bullet_points:
        bullet_block = "\n".join(f"• {b}" for b in payload.bullet_points if b.strip())
        resume_text = f"{resume_text}\n{bullet_block}".strip()

    if len(resume_text) < 10:
        raise HTTPException(status_code=400, detail="Provide resume text, analysis_id, or bullet_points to improve.")

    parsed = run_parser_agent(resume_text)
    if payload.bullet_points:
        parsed["bullets"] = [b.strip() for b in payload.bullet_points if b.strip()]
    skills = run_skill_agent(parsed)
    keywords = run_keyword_agent(parsed, skills, job_description=payload.job_description or "", target_role=payload.target_role)
    quality = run_quality_agent(parsed, skills)
    if payload.bullet_points:
        quality["vague_bullets"] = [{"bullet": b, "reason": "Selected for AI bullet enhancement"} for b in parsed["bullets"]]

    improvements = await run_improvement_agent(parsed, skills, keywords, quality, target_role=payload.target_role)
    return improvements
