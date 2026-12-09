import re
from typing import Any, Dict, List

from app.utils.skill_dictionary import (
    CERTIFICATION_PATTERNS,
    SOFT_SKILLS,
    TECHNICAL_SKILL_CATEGORIES,
)


def _contains_term(text_lower: str, term: str) -> bool:
    escaped = re.escape(term.lower())
    # Allow symbols like c++, c#, .net while preserving word boundaries where alphanumeric
    prefix = r"(?<![a-z0-9])" if term[0].isalnum() else ""
    suffix = r"(?![a-z0-9])" if term[-1].isalnum() else ""
    return bool(re.search(f"{prefix}{escaped}{suffix}", text_lower))


def run_skill_agent(parsed_data: Dict[str, Any]) -> Dict[str, Any]:
    """Skill Extraction Agent: extracts categorized technical skills, soft skills, education, titles, and certifications."""
    text = parsed_data.get("clean_text", "")
    text_lower = text.lower()
    sections = parsed_data.get("sections", {})

    technical_by_category: Dict[str, List[str]] = {}
    all_technical: List[str] = []

    for category, entries in TECHNICAL_SKILL_CATEGORIES.items():
        found_in_cat: List[str] = []
        for canonical, aliases in entries:
            if any(_contains_term(text_lower, alias) for alias in aliases):
                found_in_cat.append(canonical)
                if canonical not in all_technical:
                    all_technical.append(canonical)
        if found_in_cat:
            technical_by_category[category] = found_in_cat

    soft_skills: List[str] = []
    for canonical, aliases in SOFT_SKILLS:
        if any(_contains_term(text_lower, alias) for alias in aliases):
            soft_skills.append(canonical)

    certifications: List[str] = []
    cert_source = (sections.get("certifications", "") + "\n" + text).strip()
    for pat in CERTIFICATION_PATTERNS:
        if pat.lower() in cert_source.lower() and pat not in certifications:
            certifications.append(pat)

    degree_matches = re.findall(
        r"\b(B\.?Tech|M\.?Tech|B\.?S\.?|M\.?S\.?|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Ph\.?D|Bachelor(?:'s)?|Master(?:'s)?|Associate(?:'s)?)\b[^\n,;]*",
        sections.get("education", "") or text,
        flags=re.I,
    )
    education_entries = []
    for m in degree_matches:
        val = m if isinstance(m, str) else m[0]
        if val and val not in education_entries:
            education_entries.append(val)

    title_patterns = [
        "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer",
        "Data Analyst", "Data Scientist", "Machine Learning Engineer", "UI/UX Designer",
        "Business Analyst", "Product Manager", "Digital Marketing", "DevOps Engineer",
        "Business Intelligence Analyst", "Software Developer", "Intern",
    ]
    detected_titles = [t for t in title_patterns if t.lower() in text_lower]

    return {
        "agent": "Skill Extraction Agent",
        "technical_skills": all_technical,
        "technical_by_category": technical_by_category,
        "soft_skills": soft_skills,
        "certifications": certifications,
        "education": education_entries[:5],
        "job_titles": detected_titles[:6],
        "total_skills": len(all_technical) + len(soft_skills),
    }
