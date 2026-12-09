from typing import Any, Dict

from app.agents.company_matcher_agent import run_company_matcher_agent
from app.agents.improvement_agent import run_improvement_agent
from app.agents.interview_agent import run_interview_agent
from app.agents.keyword_agent import run_keyword_agent
from app.agents.parser_agent import run_parser_agent
from app.agents.quality_agent import run_quality_agent
from app.agents.role_matcher_agent import run_role_matcher_agent
from app.agents.skill_agent import run_skill_agent


async def run_full_analysis_pipeline(
    raw_text: str,
    file_name: str = "resume.txt",
    job_description: str = "",
    target_role: str | None = None,
) -> Dict[str, Any]:
    """
    Execute the full ResumeX multi-agent pipeline:
    Parser -> Skill Extraction -> (Keyword Analyzer + Quality Agent) -> Improvement -> Role Matcher -> Interview Prep.
    """
    # 1. Resume Parser Agent
    parsed = run_parser_agent(raw_text, file_name=file_name)

    # 2. Skill Extraction Agent
    skills = run_skill_agent(parsed)

    # 3 & 4. Keyword Analyzer Agent & Resume Quality Agent
    keywords = run_keyword_agent(parsed, skills, job_description=job_description, target_role=target_role)
    quality = run_quality_agent(parsed, skills)

    # 5. Improvement Agent
    improvements = await run_improvement_agent(parsed, skills, keywords, quality, target_role=target_role)

    # 6. Job Role Matcher Agent
    roles = run_role_matcher_agent(parsed, skills, target_role=target_role)

    # 7. Interview Prep Agent
    interview = run_interview_agent(skills, roles)

    # Compute exact 5-category weighted overall score
    # Weights: Skills relevance 30%, Keyword match 25%, Experience & projects 20%, Formatting 15%, Achievements 10%
    tech_count = len(skills.get("technical_skills", []))
    soft_count = len(skills.get("soft_skills", []))
    skills_relevance_score = min(100.0, round(min(tech_count * 7.5, 75.0) + min(soft_count * 6.5, 25.0), 1))

    keyword_match_score = float(keywords.get("keyword_match_score", 0.0))
    experience_score = float(quality.get("experience_score", 0.0))
    formatting_score = float(quality.get("formatting_score", 0.0))
    achievements_score = float(quality.get("achievements_score", 0.0))

    overall_score = round(
        skills_relevance_score * 0.30
        + keyword_match_score * 0.25
        + experience_score * 0.20
        + formatting_score * 0.15
        + achievements_score * 0.10,
        1,
    )

    # 8. Company Match & Selection Chance Agent
    companies = run_company_matcher_agent(
        skills_data=skills,
        role_data=roles,
        overall_score=overall_score,
        ats_score=quality["ats_score"],
    )

    score_breakdown = [
        {"category": "Skills Relevance", "weight": 30, "score": skills_relevance_score, "weighted": round(skills_relevance_score * 0.30, 1)},
        {"category": "Keyword Match", "weight": 25, "score": keyword_match_score, "weighted": round(keyword_match_score * 0.25, 1)},
        {"category": "Experience & Projects", "weight": 20, "score": experience_score, "weighted": round(experience_score * 0.20, 1)},
        {"category": "Resume Formatting", "weight": 15, "score": formatting_score, "weighted": round(formatting_score * 0.15, 1)},
        {"category": "Achievements & Impact", "weight": 10, "score": achievements_score, "weighted": round(achievements_score * 0.10, 1)},
    ]

    agent_trace = [
        {"agent": "Resume Parser Agent", "status": "completed", "summary": f"Extracted {parsed['metadata']['word_count']} words across {parsed['metadata']['sections_count']} sections."},
        {"agent": "Skill Extraction Agent", "status": "completed", "summary": f"Identified {skills['total_skills']} skills ({len(skills['technical_skills'])} technical, {len(skills['soft_skills'])} soft)."},
        {"agent": "Keyword Analyzer Agent", "status": "completed", "summary": f"Matched {len(keywords['matched_keywords'])} keywords; flagged {len(keywords['missing_keywords'])} gaps vs {keywords['benchmark_source']}."},
        {"agent": "Resume Quality Agent", "status": "completed", "summary": f"ATS score {quality['ats_score']}/100; analyzed {quality['total_bullets_analyzed']} bullets."},
        {"agent": "Improvement Agent", "status": "completed", "summary": f"Generated {len(improvements['suggestions'])} tips and {len(improvements['rewritten_bullets'])} rewritten examples."},
        {"agent": "Job Role Matcher Agent", "status": "completed", "summary": f"Top match: {roles['primary_role']} ({roles['recommended_roles'][0]['match_percentage']}%)."},
        {"agent": "Interview Prep Agent", "status": "completed", "summary": f"Prepared tailored questions across top {len(interview['prep_by_role'])} roles."},
        {"agent": "Company Match & Selection Agent", "status": "completed", "summary": f"Matched {len(companies['companies'])} companies ({companies['high_chance_count']} with 70%+ selection chance)."},
    ]

    return {
        "overall_score": overall_score,
        "ats_score": quality["ats_score"],
        "score_breakdown": score_breakdown,
        "parsed_summary": {
            "file_name": file_name,
            "sections_detected": parsed["detected_headings"],
            "metadata": parsed["metadata"],
            "bullets_count": len(parsed["bullets"]),
        },
        "skills": skills,
        "keywords": keywords,
        "quality": quality,
        "improvements": improvements,
        "roles": roles,
        "interview": interview,
        "companies": companies,
        "agent_trace": agent_trace,
    }
