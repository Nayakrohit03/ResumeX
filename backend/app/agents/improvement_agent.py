import os
import re
from typing import Any, Dict, List

import httpx


def _rewrite_bullet_rule_based(bullet: str, skills: List[str], target_role: str | None = None) -> Dict[str, str]:
    """Rewrite a weak/vague bullet into an action-oriented, measurable example without fabricating fake credentials."""
    clean = bullet.strip().rstrip(".")
    lower = clean.lower()

    # Replace weak openers
    replacements = [
        (r"^worked on\s+", "Engineered and delivered "),
        (r"^helped with\s+", "Collaborated with cross-functional peers to deliver "),
        (r"^assisted with\s+", "Contributed directly to "),
        (r"^responsible for\s+", "Owned end-to-end execution of "),
        (r"^duties included\s+", "Executed "),
        (r"^participated in\s+", "Contributed to "),
        (r"^involved in\s+", "Built and supported "),
        (r"^handled\s+", "Managed and streamlined "),
    ]
    rewritten_core = clean
    for pat, rep in replacements:
        if re.match(pat, lower):
            rewritten_core = re.sub(pat, rep, clean, count=1, flags=re.I)
            break

    if rewritten_core == clean:
        first_word = clean.split()[0].lower() if clean.split() else ""
        if first_word not in {"built", "developed", "engineered", "analyzed", "designed", "automated", "led", "optimized", "implemented"}:
            rewritten_core = f"Developed and optimized {clean[0].lower() + clean[1:]}" if len(clean) > 1 else clean

    tech_hint = ", ".join(skills[:2]) if skills else (target_role or "relevant tools")
    has_number = bool(re.search(r"\d+%|\$\d+|\b\d{2,}\b", clean))

    if not has_number:
        example = f"{rewritten_core} using {tech_hint}, improving [key metric, e.g., processing speed / accuracy] by [X%] across [Y users/records]."
    else:
        example = f"{rewritten_core} leveraging {tech_hint} to deliver measurable reliability and workflow efficiency."

    return {
        "original": bullet,
        "improved_example": example,
        "why": "Replaces passive phrasing with a strong action verb, explicit tools, and a quantifiable outcome placeholder (replace bracketed values with your real metrics).",
    }


async def _try_llm_rewrites(
    bullets: List[str],
    missing_keywords: List[str],
    target_role: str | None,
) -> List[Dict[str, str]] | None:
    """Optionally call OpenAI or Gemini API if configured; returns None if not configured or on error."""
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not bullets or (not openai_key and not gemini_key):
        return None

    prompt = (
        "You are an ethical career coach. Rewrite up to 3 weak resume bullet points to use strong action verbs "
        "and measurable impact placeholders where needed. Never invent fake skills or false claims. "
        f"Target role: {target_role or 'General Tech'}. Missing keywords to consider ONLY if authentic: {', '.join(missing_keywords[:5])}.\n"
        "Bullets:\n" + "\n".join(f"- {b}" for b in bullets[:3])
    )

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            if openai_key:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}"},
                    json={
                        "model": "gpt-4o-mini",
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.4,
                    },
                )
                if resp.status_code == 200:
                    content = resp.json()["choices"][0]["message"]["content"]
                    lines = [ln.lstrip("-• ").strip() for ln in content.splitlines() if ln.strip()]
                    return [
                        {
                            "original": b,
                            "improved_example": lines[i] if i < len(lines) else b,
                            "why": "AI-assisted rewrite preserving genuine experience with stronger action verbs and impact framing.",
                        }
                        for i, b in enumerate(bullets[:3])
                    ]
    except Exception:
        return None
    return None


async def run_improvement_agent(
    parsed_data: Dict[str, Any],
    skills_data: Dict[str, Any],
    keyword_data: Dict[str, Any],
    quality_data: Dict[str, Any],
    target_role: str | None = None,
) -> Dict[str, Any]:
    """Improvement Agent: provides ethical, actionable resume tips and rewritten bullet-point examples."""
    suggestions: List[Dict[str, str]] = []
    missing_kw = keyword_data.get("missing_keywords", [])
    weak_kw = keyword_data.get("weak_keywords", [])
    vague_bullets = quality_data.get("vague_bullets", [])
    tech_skills = skills_data.get("technical_skills", [])

    if quality_data.get("quantified_bullets_count", 0) < 3:
        suggestions.append({
            "category": "Achievements & Impact",
            "priority": "High",
            "tip": "Add measurable outcomes (percentages, time saved, dataset size, or user scale) to at least 3 experience or project bullets.",
        })

    if vague_bullets:
        suggestions.append({
            "category": "Action Verbs & Clarity",
            "priority": "High",
            "tip": f"Detected {len(vague_bullets)} vague bullet(s) (e.g., '{vague_bullets[0]['bullet'][:60]}...'). Replace passive openers with concrete verbs like Engineered, Analyzed, Automated, or Led.",
        })

    if missing_kw:
        sample_missing = ", ".join(missing_kw[:5])
        suggestions.append({
            "category": "Natural Keyword Alignment",
            "priority": "Medium",
            "tip": f"Consider weaving relevant skills you genuinely possess—such as {sample_missing}—naturally into project descriptions or your summary instead of keyword stuffing.",
        })

    if weak_kw:
        suggestions.append({
            "category": "Keyword Reinforcement",
            "priority": "Medium",
            "tip": f"Keywords like {', '.join(weak_kw[:4])} appear only once. Demonstrate how you applied them in an actual Experience or Project bullet.",
        })

    for fb in quality_data.get("formatting_feedback", [])[:2]:
        suggestions.append({
            "category": "Structure & ATS Formatting",
            "priority": "Medium",
            "tip": fb,
        })

    if not parsed_data.get("sections", {}).get("projects"):
        suggestions.append({
            "category": "Projects Showcase",
            "priority": "Medium",
            "tip": "Add a dedicated Projects section highlighting 2–3 relevant projects with tech stack, architecture, and measurable results.",
        })

    # Rewritten bullet examples
    candidate_bullets = [v["bullet"] for v in vague_bullets[:3]]
    if not candidate_bullets:
        candidate_bullets = parsed_data.get("bullets", [])[:3]
    if not candidate_bullets:
        candidate_bullets = [
            "Worked on data analysis project for the team",
            "Helped with building web pages and fixing bugs",
        ]

    rewritten_bullets = await _try_llm_rewrites(candidate_bullets, missing_kw, target_role)
    if not rewritten_bullets:
        rewritten_bullets = [
            _rewrite_bullet_rule_based(b, tech_skills, target_role) for b in candidate_bullets[:3]
        ]

    ethical_note = (
        "ResumeX recommends highlighting only genuine skills, projects, and verified metrics. "
        "Integrate relevant keywords naturally into real accomplishments rather than stuffing keywords."
    )

    return {
        "agent": "Improvement Agent",
        "suggestions": suggestions,
        "rewritten_bullets": rewritten_bullets,
        "ethical_note": ethical_note,
    }
