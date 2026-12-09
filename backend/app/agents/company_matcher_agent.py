from typing import Any, Dict, List

COMPANY_CATALOG = [
    {
        "company_name": "Google",
        "tier": "Big Tech",
        "accent": "from-blue-500 to-cyan-400",
        "careers_url": "https://www.google.com/about/careers/applications/",
        "hiring_roles": ["Full Stack Developer", "Backend Developer", "Machine Learning Engineer", "Data Scientist", "Product Manager"],
        "core_skills": ["Python", "SQL", "JavaScript", "TypeScript", "Machine Learning", "Data Analysis", "Git"],
        "bonus_skills": ["React", "Go", "Docker", "Kubernetes", "Google Cloud (GCP)", "PyTorch", "TensorFlow", "Statistics"],
        "ats_bar": 78,
        "summary": "Values strong algorithmic foundations, scalable system impact, and quantified metrics.",
    },
    {
        "company_name": "Microsoft",
        "tier": "Big Tech",
        "accent": "from-cyan-500 to-blue-600",
        "careers_url": "https://careers.microsoft.com/",
        "hiring_roles": ["Full Stack Developer", "Backend Developer", "Data Scientist", "Product Manager", "Business Intelligence Analyst"],
        "core_skills": ["Python", "TypeScript", "React", "SQL", "Azure", "Git", "REST APIs"],
        "bonus_skills": ["C#", "Power BI", "Docker", "Kubernetes", "CI/CD", "Machine Learning", "Agile / Scrum"],
        "ats_bar": 75,
        "summary": "Looks for collaborative engineering, cloud readiness, and clear cross-team impact.",
    },
    {
        "company_name": "Amazon",
        "tier": "Big Tech",
        "accent": "from-amber-400 to-orange-500",
        "careers_url": "https://www.amazon.jobs/",
        "hiring_roles": ["Backend Developer", "Data Analyst", "Business Intelligence Analyst", "Data Scientist", "Full Stack Developer"],
        "core_skills": ["Python", "SQL", "AWS", "Java", "REST APIs", "Data Analysis"],
        "bonus_skills": ["Docker", "Microservices", "ETL", "Tableau", "Power BI", "Statistics", "Leadership"],
        "ats_bar": 74,
        "summary": "Prioritizes ownership, customer-obsessed metrics, and scalable data/cloud pipelines.",
    },
    {
        "company_name": "Atlassian",
        "tier": "Big Tech",
        "accent": "from-blue-600 to-indigo-500",
        "careers_url": "https://www.atlassian.com/company/careers",
        "hiring_roles": ["Frontend Developer", "Full Stack Developer", "Backend Developer", "Product Manager", "UI/UX Designer"],
        "core_skills": ["React", "TypeScript", "JavaScript", "REST APIs", "Git", "Agile / Scrum"],
        "bonus_skills": ["Next.js", "Java", "AWS", "Docker", "CI/CD", "Design Systems", "Product Management"],
        "ats_bar": 74,
        "summary": "Focuses on clean frontend/platform architecture, product craftsmanship, and teamwork.",
    },
    {
        "company_name": "Adobe",
        "tier": "Big Tech",
        "accent": "from-rose-500 to-red-500",
        "careers_url": "https://careers.adobe.com/",
        "hiring_roles": ["Frontend Developer", "UI/UX Designer", "Machine Learning Engineer", "Full Stack Developer"],
        "core_skills": ["JavaScript", "React", "Python", "Figma", "UI/UX Design", "CSS3"],
        "bonus_skills": ["TypeScript", "Three.js", "PyTorch", "NLP", "Design Systems", "Accessibility (a11y)"],
        "ats_bar": 73,
        "summary": "Strong fit for creative frontend engineers, AI/ML builders, and design-system thinkers.",
    },
    {
        "company_name": "Flipkart",
        "tier": "Product & E-Commerce",
        "accent": "from-yellow-400 to-blue-500",
        "careers_url": "https://www.flipkartcareers.com/",
        "hiring_roles": ["Data Analyst", "Business Analyst", "Backend Developer", "Full Stack Developer", "Product Manager"],
        "core_skills": ["SQL", "Python", "Data Analysis", "Excel", "REST APIs", "Java"],
        "bonus_skills": ["Power BI", "Tableau", "Pandas", "Spark", "Statistics", "Stakeholder Management"],
        "ats_bar": 68,
        "summary": "Actively hires data analysts, backend engineers, and product talent for scale commerce.",
    },
    {
        "company_name": "Razorpay",
        "tier": "Startups & Fintech",
        "accent": "from-blue-500 to-violet-600",
        "careers_url": "https://razorpay.com/jobs/",
        "hiring_roles": ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Data Analyst", "Product Manager"],
        "core_skills": ["React", "JavaScript", "Python", "SQL", "REST APIs", "PostgreSQL"],
        "bonus_skills": ["TypeScript", "Node.js", "FastAPI", "Docker", "Redis", "Authentication & Security"],
        "ats_bar": 68,
        "summary": "High-growth fintech valuing reliable APIs, security awareness, and crisp UX.",
    },
    {
        "company_name": "Swiggy",
        "tier": "Startups & Fintech",
        "accent": "from-orange-500 to-amber-400",
        "careers_url": "https://careers.swiggy.com/",
        "hiring_roles": ["Data Analyst", "Data Scientist", "Backend Developer", "Business Analyst", "Product Manager"],
        "core_skills": ["SQL", "Python", "Pandas", "Data Visualization", "Statistics", "Communication"],
        "bonus_skills": ["Tableau", "Power BI", "ETL", "Machine Learning", "A/B Testing", "Go"],
        "ats_bar": 67,
        "summary": "Seeks metric-driven analysts and engineers skilled in funnels, cohorts, and real-time ops.",
    },
    {
        "company_name": "Zomato",
        "tier": "Startups & Fintech",
        "accent": "from-rose-500 to-pink-500",
        "careers_url": "https://www.zomato.com/careers",
        "hiring_roles": ["Data Analyst", "Frontend Developer", "Full Stack Developer", "Digital Marketing Executive", "UI/UX Designer"],
        "core_skills": ["SQL", "Python", "React", "Data Analysis", "SEO / SEM", "Figma"],
        "bonus_skills": ["Power BI", "Excel", "TypeScript", "Tailwind CSS", "Content & Social Media", "CRM / HubSpot"],
        "ats_bar": 65,
        "summary": "Great fit for hands-on product builders, growth marketers, and analytics generalists.",
    },
    {
        "company_name": "Freshworks",
        "tier": "Startups & Fintech",
        "accent": "from-emerald-400 to-cyan-500",
        "careers_url": "https://www.freshworks.com/company/careers/",
        "hiring_roles": ["Frontend Developer", "Full Stack Developer", "Backend Developer", "UI/UX Designer", "Digital Marketing Executive"],
        "core_skills": ["JavaScript", "React", "HTML5", "CSS3", "Python", "REST APIs"],
        "bonus_skills": ["TypeScript", "Node.js", "PostgreSQL", "AWS", "Figma", "CRM / HubSpot"],
        "ats_bar": 64,
        "summary": "Global B2B SaaS leader hiring versatile full-stack, frontend, and GTM talent.",
    },
    {
        "company_name": "Zoho",
        "tier": "Startups & Fintech",
        "accent": "from-cyan-400 to-emerald-500",
        "careers_url": "https://www.zoho.com/careers/",
        "hiring_roles": ["Full Stack Developer", "Backend Developer", "Frontend Developer", "Data Analyst", "UI/UX Designer"],
        "core_skills": ["JavaScript", "Python", "Java", "SQL", "HTML5", "CSS3"],
        "bonus_skills": ["React", "REST APIs", "PostgreSQL", "Data Analysis", "Figma", "Git"],
        "ats_bar": 60,
        "summary": "Strong entry-to-mid friendly product company rewarding solid core fundamentals and projects.",
    },
    {
        "company_name": "Deloitte",
        "tier": "Consulting & IT",
        "accent": "from-emerald-500 to-teal-400",
        "careers_url": "https://www2.deloitte.com/global/en/careers/job-search.html",
        "hiring_roles": ["Business Analyst", "Data Analyst", "Business Intelligence Analyst", "Full Stack Developer"],
        "core_skills": ["SQL", "Excel", "Power BI", "Tableau", "Business Analysis", "Communication"],
        "bonus_skills": ["Python", "Stakeholder Management", "ETL", "AWS", "Agile / Scrum"],
        "ats_bar": 62,
        "summary": "Ideal for candidates combining SQL/BI dashboards with stakeholder communication.",
    },
    {
        "company_name": "Accenture",
        "tier": "Consulting & IT",
        "accent": "from-violet-500 to-fuchsia-500",
        "careers_url": "https://www.accenture.com/in-en/careers",
        "hiring_roles": ["Data Analyst", "Full Stack Developer", "Business Analyst", "Backend Developer", "Digital Marketing Executive"],
        "core_skills": ["Python", "SQL", "JavaScript", "Excel", "Communication", "Teamwork & Collaboration"],
        "bonus_skills": ["React", "Power BI", "AWS", "Azure", "Agile / Scrum", "Git"],
        "ats_bar": 58,
        "summary": "Broad hiring across cloud, analytics, and full-stack delivery with structured onboarding.",
    },
    {
        "company_name": "TCS",
        "tier": "Consulting & IT",
        "accent": "from-indigo-500 to-cyan-500",
        "careers_url": "https://www.tcs.com/careers",
        "hiring_roles": ["Backend Developer", "Full Stack Developer", "Data Analyst", "Business Analyst"],
        "core_skills": ["Python", "Java", "SQL", "HTML5", "CSS3", "Git"],
        "bonus_skills": ["React", "JavaScript", "Excel", "AWS", "Linux", "Problem-Solving"],
        "ats_bar": 55,
        "summary": "High-volume engineering & analytics hiring; accessible match for students and freshers.",
    },
]


def run_company_matcher_agent(
    skills_data: Dict[str, Any],
    role_data: Dict[str, Any],
    overall_score: float,
    ats_score: float,
) -> Dict[str, Any]:
    """Evaluate which companies fit the resume and estimate resume selection chance."""
    candidate_skills = set(skills_data.get("technical_skills", []) + skills_data.get("soft_skills", []))
    recommended_roles = role_data.get("recommended_roles", [])
    top_role_names = [r["role_name"] for r in recommended_roles]

    results: List[Dict[str, Any]] = []

    for comp in COMPANY_CATALOG:
        core = comp["core_skills"]
        bonus = comp["bonus_skills"]

        matched_core = [s for s in core if s in candidate_skills]
        matched_bonus = [s for s in bonus if s in candidate_skills]
        missing_core = [s for s in core if s not in candidate_skills]
        missing_bonus = [s for s in bonus if s not in candidate_skills]

        core_ratio = len(matched_core) / max(len(core), 1)
        bonus_ratio = len(matched_bonus) / max(len(bonus), 1)
        skill_fit = (core_ratio * 0.72 + bonus_ratio * 0.28) * 100.0

        # Role alignment bonus
        best_role = next((r for r in top_role_names if r in comp["hiring_roles"]), comp["hiring_roles"][0])
        role_bonus = 7.0 if best_role in top_role_names[:2] else (3.0 if best_role in top_role_names else 0.0)

        # Compare resume overall score against company's ATS/selection bar
        bar_diff = overall_score - comp["ats_bar"]
        resume_strength = max(25.0, min(100.0, 68.0 + bar_diff * 1.15))

        raw_chance = (skill_fit * 0.48) + (resume_strength * 0.32) + (ats_score * 0.13) + role_bonus
        selection_chance = round(max(24.0, min(95.0, raw_chance)), 1)

        if selection_chance >= 75:
            chance_label = "High Chance"
        elif selection_chance >= 60:
            chance_label = "Good Chance"
        else:
            chance_label = "Moderate / Upskill"

        priority_gaps = (missing_core + missing_bonus)[:3]
        if priority_gaps:
            action_tip = f"Add genuine project evidence for {', '.join(priority_gaps[:2])} to boost your {comp['company_name']} shortlist odds."
        else:
            action_tip = f"Strong stack alignment for {comp['company_name']}! Tailor your summary and quantified metrics before applying."

        results.append({
            "company_name": comp["company_name"],
            "tier": comp["tier"],
            "accent": comp["accent"],
            "careers_url": comp["careers_url"],
            "best_fit_role": best_role,
            "selection_chance": selection_chance,
            "chance_label": chance_label,
            "ats_bar": comp["ats_bar"],
            "matched_skills": matched_core + matched_bonus,
            "missing_skills": priority_gaps,
            "summary": comp["summary"],
            "action_tip": action_tip,
        })

    results.sort(key=lambda c: c["selection_chance"], reverse=True)
    high_chance_count = sum(1 for c in results if c["selection_chance"] >= 70)

    return {
        "agent": "Company Match & Selection Agent",
        "companies": results,
        "top_company": results[0]["company_name"] if results else None,
        "high_chance_count": high_chance_count,
    }
