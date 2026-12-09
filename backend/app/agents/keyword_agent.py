import re
from typing import Any, Dict, List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.utils.skill_dictionary import JOB_ROLES_CATALOG, SOFT_SKILLS, TECHNICAL_SKILL_CATEGORIES


def _extract_known_keywords(text: str) -> List[str]:
    text_lower = text.lower()
    found: List[str] = []
    for entries in TECHNICAL_SKILL_CATEGORIES.values():
        for canonical, aliases in entries:
            for alias in aliases:
                prefix = r"(?<![a-z0-9])" if alias[0].isalnum() else ""
                suffix = r"(?![a-z0-9])" if alias[-1].isalnum() else ""
                if re.search(f"{prefix}{re.escape(alias)}{suffix}", text_lower):
                    if canonical not in found:
                        found.append(canonical)
                    break
    for canonical, aliases in SOFT_SKILLS:
        for alias in aliases:
            if alias in text_lower and canonical not in found:
                found.append(canonical)
                break
    return found


def _extract_domain_ngrams(text: str, limit: int = 12) -> List[str]:
    if not text.strip():
        return []
    try:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2),
            max_features=40,
            token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9+#.\-]{1,}\b",
        )
        matrix = vectorizer.fit_transform([text])
        scores = zip(vectorizer.get_feature_names_out(), matrix.toarray()[0])
        ranked = sorted(scores, key=lambda x: x[1], reverse=True)
        stop_generic = {
            "experience", "years", "work", "team", "role", "looking", "candidate",
            "responsibilities", "requirements", "skills", "ability", "strong", "using",
            "knowledge", "including", "working", "required", "preferred", "job",
        }
        result = []
        for term, _ in ranked:
            if term.lower() not in stop_generic and len(term) > 2:
                result.append(term.title() if " " in term or len(term) > 4 else term.upper())
            if len(result) >= limit:
                break
        return result
    except Exception:
        return []


def run_keyword_agent(
    parsed_data: Dict[str, Any],
    skills_data: Dict[str, Any],
    job_description: str = "",
    target_role: str | None = None,
) -> Dict[str, Any]:
    """Keyword Analyzer Agent: compares resume against target JD (or inferred target role) using TF-IDF + skill matching."""
    resume_text = parsed_data.get("clean_text", "")
    resume_lower = resume_text.lower()
    resume_skills = set(skills_data.get("technical_skills", []) + skills_data.get("soft_skills", []))

    has_jd = bool(job_description and len(job_description.strip()) >= 20)

    if has_jd:
        jd_text = job_description.strip()
        jd_known = _extract_known_keywords(jd_text)
        jd_ngrams = _extract_domain_ngrams(jd_text, limit=10)
        benchmark_terms = list(dict.fromkeys(jd_known + [t for t in jd_ngrams if t.lower() not in {k.lower() for k in jd_known}]))
        benchmark_source = "Target Job Description"
    else:
        # Benchmark against user-specified target_role or closest matching catalog role
        chosen_role = None
        if target_role:
            for r in JOB_ROLES_CATALOG:
                if r["role_name"].lower() == target_role.lower():
                    chosen_role = r
                    break
        if not chosen_role:
            best_overlap = -1
            for r in JOB_ROLES_CATALOG:
                role_set = set(r["required_skills"] + r["preferred_skills"])
                overlap = len(resume_skills & role_set)
                if overlap > best_overlap:
                    best_overlap = overlap
                    chosen_role = r
        chosen_role = chosen_role or JOB_ROLES_CATALOG[0]
        benchmark_terms = list(
            dict.fromkeys(
                chosen_role["required_skills"]
                + chosen_role["preferred_skills"][:5]
                + [k.title() for k in chosen_role.get("keywords", [])[:4]]
            )
        )
        jd_text = " ".join(benchmark_terms) + " " + chosen_role["description"]
        benchmark_source = f"{chosen_role['role_name']} Benchmark"

    matched_keywords: List[str] = []
    missing_keywords: List[str] = []
    weak_keywords: List[str] = []

    for term in benchmark_terms:
        term_lower = term.lower()
        in_resume_skills = any(s.lower() == term_lower for s in resume_skills)
        occurrences = len(re.findall(re.escape(term_lower), resume_lower))

        if in_resume_skills or occurrences >= 1:
            matched_keywords.append(term)
            # Flag as weak if mentioned only once in passing and not reinforced in experience bullets
            if occurrences == 1 and len(resume_text) > 300:
                weak_keywords.append(term)
        else:
            missing_keywords.append(term)

    # Compute TF-IDF cosine similarity when both texts have content
    tfidf_similarity = 0.0
    if resume_text.strip() and jd_text.strip():
        try:
            vec = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
            tfidf = vec.fit_transform([resume_text, jd_text])
            tfidf_similarity = float(cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0])
        except Exception:
            tfidf_similarity = 0.0

    total = max(len(benchmark_terms), 1)
    coverage_ratio = len(matched_keywords) / total
    keyword_score = min(100.0, round((coverage_ratio * 0.72 + min(tfidf_similarity * 1.4, 1.0) * 0.28) * 100, 1))

    return {
        "agent": "Keyword Analyzer Agent",
        "has_job_description": has_jd,
        "benchmark_source": benchmark_source,
        "matched_keywords": matched_keywords[:18],
        "missing_keywords": missing_keywords[:14],
        "weak_keywords": weak_keywords[:8],
        "tfidf_similarity": round(tfidf_similarity * 100, 1),
        "keyword_match_score": keyword_score,
    }
