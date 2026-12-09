import re
from typing import Any, Dict, List

from app.utils.skill_dictionary import STRONG_ACTION_VERBS, WEAK_PHRASES


def run_quality_agent(parsed_data: Dict[str, Any], skills_data: Dict[str, Any]) -> Dict[str, Any]:
    """Resume Quality Agent: evaluates formatting, ATS readability, action verbs, vague bullets, and quantified impact."""
    text = parsed_data.get("clean_text", "")
    sections = parsed_data.get("sections", {})
    headings = parsed_data.get("detected_headings", [])
    bullets = parsed_data.get("bullets", [])
    meta = parsed_data.get("metadata", {})

    word_count = meta.get("word_count", 0)

    # 1. Section completeness & formatting score (0-100)
    expected_sections = ["summary", "experience", "skills", "education"]
    present_core = sum(1 for s in expected_sections if s in headings or s in sections)
    has_projects = "projects" in headings or "projects" in sections

    formatting_points = 0.0
    formatting_feedback: List[str] = []

    formatting_points += (present_core / len(expected_sections)) * 45.0
    if has_projects:
        formatting_points += 10.0

    if meta.get("has_email"):
        formatting_points += 10.0
    else:
        formatting_feedback.append("Add a professional email address in the header section.")

    if meta.get("has_phone") or meta.get("has_linkedin") or meta.get("has_github"):
        formatting_points += 10.0
    else:
        formatting_feedback.append("Include LinkedIn, GitHub, or portfolio links in your header.")

    if 220 <= word_count <= 950:
        formatting_points += 15.0
    elif word_count < 220:
        formatting_points += 7.0
        formatting_feedback.append(f"Resume is quite brief ({word_count} words). Aim for 350–750 words with concrete project/work details.")
    else:
        formatting_points += 9.0
        formatting_feedback.append(f"Resume is dense ({word_count} words). Trim older or redundant details to stay crisp (1–2 pages).")

    if len(bullets) >= 4:
        formatting_points += 10.0
    else:
        formatting_points += 4.0
        formatting_feedback.append("Use concise bullet points under Experience and Projects for quick recruiter and ATS scanning.")

    if "summary" not in headings:
        formatting_feedback.append("Add a 2–3 line Professional Summary tailored to your target role.")
    if "skills" not in headings:
        formatting_feedback.append("Include a dedicated Skills section grouped by category for clean ATS parsing.")

    formatting_score = min(100.0, round(formatting_points, 1))

    # 2. Vague bullets, strong action verbs, and quantified impact
    vague_bullets: List[Dict[str, str]] = []
    strong_verb_count = 0
    quantified_bullets_count = 0

    metric_pattern = re.compile(r"(\d+%|\$\d+|\d+\+|\b\d{2,}\b|\b\d+x\b|hours|days|ms|seconds|users|customers|records)", re.I)

    for bullet in bullets:
        lower = bullet.lower()
        words = lower.split()
        first_word = re.sub(r"[^a-z]", "", words[0]) if words else ""

        if first_word in STRONG_ACTION_VERBS:
            strong_verb_count += 1

        has_metric = bool(metric_pattern.search(bullet))
        if has_metric:
            quantified_bullets_count += 1

        matched_weak = next((p for p in WEAK_PHRASES if p in lower), None)
        if matched_weak or (not has_metric and len(words) < 9):
            reason = (
                f"Uses passive phrase '{matched_weak.strip()}'"
                if matched_weak
                else "Too brief and lacks measurable outcome or technical specifics"
            )
            vague_bullets.append({"bullet": bullet, "reason": reason})

    total_bullets = max(len(bullets), 1)
    verb_ratio = strong_verb_count / total_bullets
    metric_ratio = quantified_bullets_count / total_bullets

    achievements_score = min(
        100.0,
        round((min(metric_ratio * 1.4, 1.0) * 65.0) + (min(verb_ratio * 1.3, 1.0) * 35.0), 1),
    )
    if bullets and quantified_bullets_count == 0:
        achievements_score = max(achievements_score, 22.0)

    # 3. Experience & projects depth score
    exp_len = len(sections.get("experience", "").split())
    proj_len = len(sections.get("projects", "").split())
    exp_score = 25.0
    if exp_len >= 60:
        exp_score += 35.0
    elif exp_len >= 20:
        exp_score += 20.0
    if proj_len >= 40:
        exp_score += 25.0
    elif proj_len >= 15:
        exp_score += 15.0
    if len(bullets) >= 6:
        exp_score += 15.0
    elif len(bullets) >= 3:
        exp_score += 8.0
    experience_score = min(100.0, round(exp_score, 1))

    experience_feedback: List[str] = []
    if exp_len < 30 and proj_len < 30:
        experience_feedback.append("Expand Experience and Projects with problem, tech stack, and measurable impact.")
    if quantified_bullets_count < 3:
        experience_feedback.append("Add quantifiable metrics (%, latency, users served, revenue, or time saved) to at least 3 bullet points.")
    if strong_verb_count < max(2, len(bullets) // 2):
        experience_feedback.append("Start bullet points with high-impact action verbs like Engineered, Architected, Automated, or Optimized.")
    if not experience_feedback:
        experience_feedback.append("Strong action-oriented experience structure with clear technical ownership.")

    # 4. ATS readability score (checks clean text, standard headings, low noise, contact info)
    non_ascii_ratio = len(re.findall(r"[^\x00-\x7F]", text)) / max(len(text), 1)
    ats_penalty = 15.0 if non_ascii_ratio > 0.08 else 0.0
    ats_score = max(
        35.0,
        min(
            100.0,
            round(formatting_score * 0.65 + min(len(skills_data.get("technical_skills", [])) * 3.5, 35.0) - ats_penalty, 1),
        ),
    )

    if not formatting_feedback:
        formatting_feedback.append("Clean ATS-friendly structure with standard section headings and readable formatting.")

    return {
        "agent": "Resume Quality Agent",
        "formatting_score": formatting_score,
        "achievements_score": achievements_score,
        "experience_score": experience_score,
        "ats_score": ats_score,
        "strong_verb_count": strong_verb_count,
        "quantified_bullets_count": quantified_bullets_count,
        "total_bullets_analyzed": len(bullets),
        "vague_bullets": vague_bullets[:6],
        "formatting_feedback": formatting_feedback,
        "experience_feedback": experience_feedback,
    }
