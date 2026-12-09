from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.agents.company_matcher_agent import run_company_matcher_agent
from app.agents.parser_agent import run_parser_agent
from app.agents.role_matcher_agent import run_role_matcher_agent
from app.agents.skill_agent import run_skill_agent
from app.database import get_db
from app.models import Analysis, JobRole, Resume
from app.utils.skill_dictionary import JOB_ROLES_CATALOG

router = APIRouter(tags=["Analysis & Roles"])


@router.get("/api/analysis/{analysis_id}")
def get_analysis_by_id(analysis_id: int, db: Session = Depends(get_db)):
    row = (
        db.query(Analysis, Resume)
        .join(Resume, Analysis.resume_id == Resume.id)
        .filter(Analysis.id == analysis_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Analysis report not found.")
    analysis, resume = row
    payload = analysis.report_payload or {}
    return {
        "analysis_id": analysis.id,
        "resume_id": analysis.resume_id,
        "file_name": resume.file_name,
        "job_description": analysis.job_description or "",
        "extracted_text": resume.extracted_text,
        "created_at": analysis.created_at,
        **payload,
    }


@router.get("/api/roles/recommend")
def recommend_roles(
    analysis_id: Optional[int] = Query(default=None),
    skills: Optional[str] = Query(default=None, description="Comma-separated skills"),
    target_role: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    if analysis_id is not None:
        analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found.")
        return {
            "source": f"analysis:{analysis_id}",
            "recommended_roles": analysis.recommended_roles,
            "skill_gap_roadmap": (analysis.report_payload or {}).get("roles", {}).get("skill_gap_roadmap", []),
        }

    if skills:
        parsed = run_parser_agent(f"SKILLS\n{skills}")
        extracted_skills = run_skill_agent(parsed)
        matched = run_role_matcher_agent(parsed, extracted_skills, target_role=target_role)
        return {
            "source": "skills_query",
            "detected_skills": extracted_skills["technical_skills"],
            "recommended_roles": matched["recommended_roles"],
            "skill_gap_roadmap": matched["skill_gap_roadmap"],
        }

    catalog = db.query(JobRole).all()
    if catalog:
        return {
            "source": "catalog",
            "recommended_roles": [
                {
                    "role_name": r.role_name,
                    "category": r.category,
                    "required_skills": r.required_skills,
                    "preferred_skills": r.preferred_skills,
                    "description": r.description,
                }
                for r in catalog
            ],
        }

    return {"source": "catalog", "recommended_roles": JOB_ROLES_CATALOG}


@router.get("/api/companies/recommend")
def recommend_companies(
    analysis_id: Optional[int] = Query(default=None),
    skills: Optional[str] = Query(default=None, description="Comma-separated skills"),
    db: Session = Depends(get_db),
):
    if analysis_id is not None:
        analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found.")
        payload = analysis.report_payload or {}
        if payload.get("companies"):
            return payload["companies"]
        skills_data = analysis.skills_found or {"technical_skills": [], "soft_skills": []}
        role_data = {"recommended_roles": analysis.recommended_roles or []}
        return run_company_matcher_agent(skills_data, role_data, analysis.overall_score, analysis.ats_score)

    parsed = run_parser_agent(f"SKILLS\n{skills or ''}")
    extracted = run_skill_agent(parsed)
    role_data = run_role_matcher_agent(parsed, extracted)
    return run_company_matcher_agent(extracted, role_data, overall_score=70.0, ats_score=75.0)
