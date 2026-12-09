from typing import Any, Dict, List

ROLE_QUESTION_BANK: Dict[str, List[Dict[str, str]]] = {
    "Frontend Developer": [
        {
            "type": "Technical",
            "question": "How do you diagnose and eliminate unnecessary re-renders or layout shifts in a complex React application?",
            "tip": "Discuss React DevTools Profiler, memoization trade-offs, state colocation, and Core Web Vitals (CLS/LCP).",
        },
        {
            "type": "Architecture",
            "question": "How would you design an accessible, themeable component library with keyboard navigation and responsive grids?",
            "tip": "Cover ARIA roles, focus traps, semantic HTML, and CSS tokens / Tailwind variants.",
        },
        {
            "type": "Behavioral",
            "question": "Tell me about a time you collaborated with a designer or backend engineer to ship a tricky interactive feature.",
            "tip": "Use STAR format and quantify load-time, conversion, or usability gains.",
        },
    ],
    "Backend Developer": [
        {
            "type": "Technical",
            "question": "How do you identify and optimize slow SQL queries and prevent N+1 query bottlenecks in an API?",
            "tip": "Mention EXPLAIN ANALYZE, composite indexes, eager loading, pagination, and Redis caching.",
        },
        {
            "type": "System Design",
            "question": "Walk through how you design secure JWT authentication, rate limiting, and graceful error handling for file-upload APIs.",
            "tip": "Explain token expiration, password hashing (bcrypt), MIME/size validation, and idempotency.",
        },
        {
            "type": "Behavioral",
            "question": "Describe a production bug or performance bottleneck you resolved under pressure.",
            "tip": "Highlight root-cause investigation, monitoring/logging, and measurable latency/uptime improvement.",
        },
    ],
    "Full Stack Developer": [
        {
            "type": "Architecture",
            "question": "How do you structure API contracts, validation, and state synchronization between a React frontend and Python/Node backend?",
            "tip": "Discuss Pydantic/OpenAPI schemas, optimistic UI updates, error boundaries, and auth token flows.",
        },
        {
            "type": "Technical",
            "question": "What trade-offs do you evaluate when choosing SQL vs. NoSQL, or SSR vs. SPA rendering?",
            "tip": "Tie your answer to relational integrity, SEO requirements, caching, and team velocity.",
        },
        {
            "type": "Behavioral",
            "question": "Walk through an end-to-end project you built from schema design to deployment.",
            "tip": "Emphasize ownership, testing, CI/CD, and real user/performance metrics.",
        },
    ],
    "Data Analyst": [
        {
            "type": "Technical",
            "question": "How would you write a SQL query using window functions and CTEs to track month-over-month user retention cohorts?",
            "tip": "Walk through DATE_TRUNC, ROW_NUMBER/LAG, and handling missing/null activity periods cleanly.",
        },
        {
            "type": "Case Study",
            "question": "A key conversion KPI dropped 12% week-over-week on your executive dashboard. How do you investigate it?",
            "tip": "Segment by channel, device, funnel step, and data pipeline freshness before jumping to conclusions.",
        },
        {
            "type": "Stakeholder",
            "question": "How do you translate complex statistical findings into a clear dashboard story for non-technical executives?",
            "tip": "Focus on business impact, clear visual hierarchy, and actionable next steps.",
        },
    ],
    "Business Intelligence Analyst": [
        {
            "type": "Technical",
            "question": "Compare star-schema vs. snowflake-schema modeling in Power BI / Tableau and when you choose each.",
            "tip": "Explain query performance, DAX simplicity, fact/dimension tables, and cardinality.",
        },
        {
            "type": "Case Study",
            "question": "How do you ensure single-source-of-truth metric definitions across Finance, Sales, and Product dashboards?",
            "tip": "Discuss governed semantic layers, automated ETL checks, and documented KPI dictionaries.",
        },
        {
            "type": "Behavioral",
            "question": "Tell me about a dashboard you built that directly influenced a business decision.",
            "tip": "Quantify time saved, cost reduction, or revenue decision unlocked.",
        },
    ],
    "Data Scientist": [
        {
            "type": "Technical",
            "question": "How do you handle severe class imbalance and data leakage when training a predictive classification model?",
            "tip": "Explain stratified splits, pipeline-scoped preprocessing, precision-recall AUC, and threshold tuning.",
        },
        {
            "type": "Experimentation",
            "question": "Design an A/B test for a new recommendation feature—how do you determine sample size and guard against novelty bias?",
            "tip": "Cover power analysis, MDE, randomization unit, and guardrail metrics.",
        },
        {
            "type": "Behavioral",
            "question": "Describe a project where a simpler model outperformed a complex one in production.",
            "tip": "Highlight interpretability, latency, maintainability, and business ROI.",
        },
    ],
    "Machine Learning Engineer": [
        {
            "type": "Technical",
            "question": "How do you optimize inference latency and memory footprint when serving Transformer or PyTorch models via FastAPI?",
            "tip": "Discuss batching, quantization, ONNX/TensorRT, async workers, and GPU/CPU profiling.",
        },
        {
            "type": "System Design",
            "question": "How would you architect a Retrieval-Augmented Generation (RAG) pipeline with evaluation and hallucination guardrails?",
            "tip": "Cover chunking strategy, hybrid search, citation grounding, and offline/online eval metrics.",
        },
        {
            "type": "Behavioral",
            "question": "Tell me about a time model drift or pipeline failure occurred in production and how you fixed it.",
            "tip": "Focus on automated monitoring, rollback safety, and CI/CD for ML.",
        },
    ],
    "UI/UX Designer": [
        {
            "type": "Portfolio",
            "question": "Walk me through a design case study where user research contradicted your initial wireframe assumptions.",
            "tip": "Explain the research method, key insight, iteration, and measurable UX improvement.",
        },
        {
            "type": "Technical",
            "question": "How do you structure design tokens and responsive components in Figma so engineers can implement them faithfully?",
            "tip": "Mention auto-layout, spacing/color tokens, state variants, and accessibility contrast checks.",
        },
        {
            "type": "Behavioral",
            "question": "How do you advocate for user needs when facing tight engineering deadlines?",
            "tip": "Show pragmatic prioritization of high-impact UX fixes vs. future iterations.",
        },
    ],
    "Business Analyst": [
        {
            "type": "Technical",
            "question": "How do you elicit, validate, and prioritize conflicting requirements from multiple business stakeholders?",
            "tip": "Discuss workshops, MoSCoW prioritization, acceptance criteria, and sign-off workflows.",
        },
        {
            "type": "Case Study",
            "question": "Describe how you mapped an 'as-is' vs. 'to-be' process and quantified the operational improvement.",
            "tip": "Highlight bottleneck metrics, cycle-time reduction, and stakeholder adoption.",
        },
        {
            "type": "Behavioral",
            "question": "How do you use SQL or Excel data to resolve a disagreement on product scope?",
            "tip": "Demonstrate objective, data-backed decision facilitation.",
        },
    ],
    "Product Manager": [
        {
            "type": "Product Sense",
            "question": "How would you diagnose declining day-7 retention and decide which feature or fix to prioritize next?",
            "tip": "Walk through cohort segmentation, user interviews, RICE/ICE scoring, and North Star alignment.",
        },
        {
            "type": "Execution",
            "question": "Tell me about a product launch where scope had to change mid-sprint—how did you align engineering and leadership?",
            "tip": "Highlight clear trade-offs, communication, and measurable launch outcomes.",
        },
        {
            "type": "Analytical",
            "question": "Which metrics would you choose to measure the success of an AI resume-analysis product?",
            "tip": "Cover activation, report completion, repeat usage, and downstream user satisfaction.",
        },
    ],
    "Digital Marketing Executive": [
        {
            "type": "Technical",
            "question": "How do you structure GA4 attribution and A/B tests to lower customer acquisition cost (CAC) while scaling conversions?",
            "tip": "Discuss funnel drop-off analysis, landing page experiments, and audience segmentation.",
        },
        {
            "type": "Strategy",
            "question": "How do you balance SEO content investments with paid SEM campaigns for short- and long-term pipeline growth?",
            "tip": "Connect keyword intent, ROAS targets, and content compounding ROI.",
        },
        {
            "type": "Behavioral",
            "question": "Share a campaign that underperformed initially and how you iterated to turn around its performance.",
            "tip": "Quantify CTR, conversion rate, or ROAS improvements.",
        },
    ],
}


def run_interview_agent(
    skills_data: Dict[str, Any],
    role_data: Dict[str, Any],
) -> Dict[str, Any]:
    """Interview Prep Agent: generates tailored interview questions and preparation tips per recommended role."""
    recommended_roles = role_data.get("recommended_roles", [])[:3]
    detected_skills = skills_data.get("technical_skills", [])

    prep_by_role: List[Dict[str, Any]] = []
    for role in recommended_roles:
        role_name = role["role_name"]
        base_questions = list(ROLE_QUESTION_BANK.get(role_name, ROLE_QUESTION_BANK["Full Stack Developer"]))

        missing_req = role.get("missing_required_skills", [])
        if missing_req:
            gap_skill = missing_req[0]
            base_questions.append({
                "type": "Skill-Gap Focus",
                "question": f"Your resume doesn't yet highlight {gap_skill}. How would you apply {gap_skill} in a {role_name} workflow?",
                "tip": f"Review fundamentals of {gap_skill} and prepare a concrete mini-project or transferable example from {', '.join(detected_skills[:2]) or 'your current stack'}.",
            })
        elif detected_skills:
            top_skill = detected_skills[0]
            base_questions.append({
                "type": "Resume Deep-Dive",
                "question": f"Walk through the most challenging technical decision you made using {top_skill} on your resume.",
                "tip": "Be ready to explain architecture trade-offs, edge cases, and measurable results.",
            })

        prep_by_role.append({
            "role_name": role_name,
            "match_percentage": role["match_percentage"],
            "questions": base_questions,
        })

    general_tips = [
        "Prepare 3 STAR (Situation, Task, Action, Result) stories backed by concrete metrics from your resume.",
        "Be ready to explain every project, library, and metric listed on your resume in 2-minute depth.",
        "Practice speaking aloud about trade-offs—why you chose a specific tool, query, or architecture.",
    ]

    return {
        "agent": "Interview Prep Agent",
        "prep_by_role": prep_by_role,
        "general_tips": general_tips,
    }
