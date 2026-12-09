from typing import Any, Dict, List

from app.utils.skill_dictionary import JOB_ROLES_CATALOG


def run_role_matcher_agent(
    parsed_data: Dict[str, Any],
    skills_data: Dict[str, Any],
    target_role: str | None = None,
) -> Dict[str, Any]:
    """Job Role Matcher Agent: ranks career roles based on extracted skills, experience, and education + builds skill-gap roadmap."""
    resume_skills = set(skills_data.get("technical_skills", []) + skills_data.get("soft_skills", []))
    text_lower = parsed_data.get("clean_text", "").lower()

    ranked_roles: List[Dict[str, Any]] = []

    for role in JOB_ROLES_CATALOG:
        req = role["required_skills"]
        pref = role["preferred_skills"]

        matched_req = [s for s in req if s in resume_skills]
        matched_pref = [s for s in pref if s in resume_skills]
        missing_req = [s for s in req if s not in resume_skills]
        missing_pref = [s for s in pref if s not in resume_skills]

        req_ratio = len(matched_req) / max(len(req), 1)
        pref_ratio = len(matched_pref) / max(len(pref), 1)
        kw_hits = sum(1 for k in role.get("keywords", []) if k.lower() in text_lower)
        kw_ratio = kw_hits / max(len(role.get("keywords", [])), 1)

        title_bonus = 8.0 if role["role_name"].lower() in text_lower else 0.0
        target_bonus = 4.0 if target_role and role["role_name"].lower() == target_role.lower() else 0.0

        raw_score = (req_ratio * 58.0) + (pref_ratio * 24.0) + (kw_ratio * 14.0) + title_bonus + target_bonus
        match_percentage = min(98.0, max(18.0, round(raw_score, 1)))

        ranked_roles.append({
            "role_name": role["role_name"],
            "category": role["category"],
            "match_percentage": match_percentage,
            "description": role["description"],
            "matched_skills": matched_req + matched_pref,
            "missing_required_skills": missing_req,
            "missing_preferred_skills": missing_pref[:5],
            "roadmap": role["roadmap"],
        })

    ranked_roles.sort(key=lambda x: x["match_percentage"], reverse=True)
    top_roles = ranked_roles[:5]

    primary_role = top_roles[0] if top_roles else None
    skill_gap_roadmap: List[Dict[str, Any]] = []
    if primary_role:
        gaps = primary_role["missing_required_skills"] + primary_role["missing_preferred_skills"]
        skill_gap_roadmap = [
            {
                "phase": "Phase 1 · Immediate Foundation (Weeks 1–2)",
                "focus": f"Close core skill gaps for {primary_role['role_name']}",
                "skills": gaps[:3] if gaps else ["Quantified Project Metrics", "Portfolio Case Study"],
                "action": primary_role["roadmap"][0],
            },
            {
                "phase": "Phase 2 · Applied Portfolio Build (Weeks 3–4)",
                "focus": "Demonstrate skills in production-grade projects",
                "skills": gaps[3:6] if len(gaps) > 3 else primary_role["matched_skills"][:3],
                "action": primary_role["roadmap"][1] if len(primary_role["roadmap"]) > 1 else "Deploy a measurable end-to-end project.",
            },
            {
                "phase": "Phase 3 · Resume & Interview Polish (Week 5+)",
                "focus": "Optimize bullet impact & role-specific storytelling",
                "skills": ["System / Case Framing", "Quantified Impact", "ATS Alignment"],
                "action": primary_role["roadmap"][2] if len(primary_role["roadmap"]) > 2 else "Quantify outcomes across your top 3 projects.",
            },
        ]

    return {
        "agent": "Job Role Matcher Agent",
        "recommended_roles": top_roles,
        "all_roles": ranked_roles,
        "primary_role": primary_role["role_name"] if primary_role else "Full Stack Developer",
        "skill_gap_roadmap": skill_gap_roadmap,
    }
