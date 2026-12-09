import re
from typing import Any, Dict, List

SECTION_ALIASES = {
    "summary": ["summary", "professional summary", "profile", "objective", "about me", "career objective"],
    "experience": ["experience", "work experience", "professional experience", "employment", "employment history", "internships"],
    "projects": ["projects", "personal projects", "key projects", "academic projects", "selected projects"],
    "skills": ["skills", "technical skills", "core competencies", "technologies", "tech stack", "tools"],
    "education": ["education", "academic background", "qualifications", "degrees"],
    "certifications": ["certifications", "certificates", "licenses", "awards", "achievements", "honors"],
}


def _match_section_heading(line: str) -> str | None:
    cleaned = re.sub(r"[:\-|•*#]+", " ", line).strip().lower()
    if len(cleaned) > 45 or not cleaned:
        return None
    for canonical, aliases in SECTION_ALIASES.items():
        if cleaned in aliases:
            return canonical
        for alias in aliases:
            if cleaned.startswith(alias) and len(cleaned.split()) <= 4:
                return canonical
    return None


def _extract_bullets(text: str) -> List[str]:
    bullets: List[str] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if re.match(r"^[•\-*▪◦➢➤▸]\s+", line):
            cleaned = re.sub(r"^[•\-*▪◦➢➤▸]\s+", "", line).strip()
            if len(cleaned.split()) >= 3:
                bullets.append(cleaned)
        elif len(line.split()) >= 6 and _match_section_heading(line) is None:
            # Capture sentence-like lines in experience/projects even without bullet glyph
            if not re.search(r"@|linkedin\.com|github\.com|^\+?\d[\d\s\-()]{6,}$", line, re.I):
                bullets.append(line)
    return bullets


def run_parser_agent(raw_text: str, file_name: str = "resume.txt") -> Dict[str, Any]:
    """Resume Parser Agent: cleans text, segments resume sections, and extracts contact/structural metadata."""
    normalized = re.sub(r"\r\n?", "\n", raw_text or "").strip()
    normalized = re.sub(r"\n{3,}", "\n\n", normalized)

    lines = [ln.strip() for ln in normalized.splitlines() if ln.strip()]
    sections: Dict[str, List[str]] = {
        "header": [],
        "summary": [],
        "experience": [],
        "projects": [],
        "skills": [],
        "education": [],
        "certifications": [],
        "other": [],
    }

    current_section = "header"
    detected_headings: List[str] = []

    for line in lines:
        heading = _match_section_heading(line)
        if heading:
            current_section = heading
            if heading not in detected_headings:
                detected_headings.append(heading)
            continue
        sections[current_section].append(line)

    section_texts = {k: "\n".join(v).strip() for k, v in sections.items() if v}

    email_match = re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", normalized)
    phone_match = re.search(r"(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}", normalized)
    linkedin_match = re.search(r"(https?://)?(www\.)?linkedin\.com/in/[A-Za-z0-9\-_]+", normalized, re.I)
    github_match = re.search(r"(https?://)?(www\.)?github\.com/[A-Za-z0-9\-_]+", normalized, re.I)

    experience_and_project_text = "\n".join(
        [section_texts.get("experience", ""), section_texts.get("projects", "")]
    ).strip()
    bullets = _extract_bullets(experience_and_project_text or normalized)

    words = re.findall(r"\b\w+\b", normalized)

    return {
        "agent": "Resume Parser Agent",
        "file_name": file_name,
        "clean_text": normalized,
        "sections": section_texts,
        "detected_headings": detected_headings,
        "bullets": bullets[:30],
        "metadata": {
            "word_count": len(words),
            "line_count": len(lines),
            "char_count": len(normalized),
            "has_email": bool(email_match),
            "email": email_match.group(0) if email_match else None,
            "has_phone": bool(phone_match),
            "has_linkedin": bool(linkedin_match),
            "has_github": bool(github_match),
            "sections_count": len(detected_headings),
            "bullet_count": len(bullets),
        },
    }
