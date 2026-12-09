import React, { useState } from 'react'
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Compass,
  FileCheck2,
  HelpCircle,
  KeyRound,
  Layers,
  PlusCircle,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { CompanyMatchPanel } from '../components/CompanyMatchPanel'
import { ImprovementPanel } from '../components/ImprovementPanel'
import { JobRoleCard } from '../components/JobRoleCard'
import { ScoreRing } from '../components/ScoreRing'
import { SkillCloud } from '../components/SkillCloud'
import { useAppStore } from '../store/useAppStore'
import { CareerRoadmap3D } from '../three/CareerRoadmap3D'

export function Analysis() {
  const { currentAnalysis, setActivePage } = useAppStore()
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0)

  if (!currentAnalysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-card p-10">
          <Sparkles className="mx-auto h-10 w-10 text-cyan-400" />
          <h2 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
            No Active Resume Analysis Yet
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Upload your resume or try a live demo to explore the interactive 3D analysis report.
          </p>
          <button
            onClick={() => setActivePage('dashboard')}
            className="mt-6 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-glow"
          >
            Go to Analyzer
          </button>
        </div>
      </div>
    )
  }

  const {
    analysis_id,
    file_name,
    overall_score,
    ats_score,
    score_breakdown = [],
    parsed_summary = {},
    skills = {},
    keywords = {},
    quality = {},
    improvements = {},
    roles = {},
    interview = {},
    companies = {},
    agent_trace = [],
  } = currentAnalysis

  const recommendedRoles = roles.recommended_roles || []
  const roadmap = roles.skill_gap_roadmap || []
  const prepByRole = interview.prep_by_role || []
  const activeInterview = prepByRole[selectedRoleIdx] || prepByRole[0]

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Top Report Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400">
              {file_name || parsed_summary.file_name || 'Resume Report'}
            </span>
            {currentAnalysis.is_demo && (
              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400">
                Interactive Demo Mode
              </span>
            )}
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Resume Analysis <span className="gradient-text">Report</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Benchmark: {keywords.benchmark_source} · {parsed_summary.metadata?.word_count || 0} words ·{' '}
            {parsed_summary.metadata?.sections_count || 0} sections detected
          </p>
        </div>

        <button
          onClick={() => setActivePage('dashboard')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
        >
          <PlusCircle className="h-4 w-4 text-cyan-400" />
          Analyze Another Resume
        </button>
      </div>

      {/* 1. Overall Score & 5-category Breakdown */}
      <ScoreRing overallScore={overall_score} atsScore={ats_score} scoreBreakdown={score_breakdown} />

      {/* 2. Keywords + ATS Quality Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Matched, Missing & Weak Keywords */}
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                ATS Keyword Intelligence
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compared against {keywords.benchmark_source} (TF-IDF similarity: {keywords.tfidf_similarity}%)
              </p>
            </div>
            <KeyRound className="h-5 w-5 text-cyan-400" />
          </div>

          {/* Matched */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> Matched Keywords ({(keywords.matched_keywords || []).length})
            </p>
            <div className="flex flex-wrap gap-2">
              {(keywords.matched_keywords || []).length ? (
                keywords.matched_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-600 dark:text-emerald-300"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">No direct keyword matches found yet.</span>
              )}
            </div>
          </div>

          {/* Missing */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
              <XCircle className="h-4 w-4" /> Missing Keywords ({(keywords.missing_keywords || []).length})
            </p>
            <div className="flex flex-wrap gap-2">
              {(keywords.missing_keywords || []).length ? (
                keywords.missing_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-600 dark:text-rose-300"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-emerald-400">Great coverage! No major missing keywords detected.</span>
              )}
            </div>
          </div>

          {/* Weak */}
          {(keywords.weak_keywords || []).length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <AlertTriangle className="h-4 w-4" /> Under-Emphasized Keywords
              </p>
              <div className="flex flex-wrap gap-2">
                {keywords.weak_keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-600 dark:text-amber-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ATS Readability, Formatting & Experience Feedback */}
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Formatting, ATS & Experience Review
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ATS Readability: {Math.round(ats_score)}/100 · {quality.quantified_bullets_count || 0} quantified bullets ·{' '}
                {quality.strong_verb_count || 0} strong verbs
              </p>
            </div>
            <FileCheck2 className="h-5 w-5 text-violet-400" />
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Formatting & Structure Feedback
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {(quality.formatting_feedback || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Experience & Project Feedback
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {(quality.experience_feedback || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(quality.vague_bullets || []).length > 0 && (
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5">
                <p className="mb-1.5 text-xs font-semibold text-amber-400">
                  Flagged Vague Bullets ({quality.vague_bullets.length})
                </p>
                <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                  {quality.vague_bullets.slice(0, 3).map((vb, idx) => (
                    <li key={idx}>
                      “{vb.bullet}” <span className="text-amber-400">— {vb.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Detected Skills & 3D Skill Orbs */}
      <SkillCloud skills={skills} />

      {/* 4. Improvement Suggestions & Bullet Rewrites */}
      <ImprovementPanel
        improvements={improvements}
        targetRole={roles.primary_role}
        analysisId={analysis_id}
      />

      {/* 5. Recommended Job Roles + 3D Skill-Gap Roadmap */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Recommended Job Roles
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click a role to preview its tailored interview questions below
              </p>
            </div>
            <Layers className="h-5 w-5 text-cyan-400" />
          </div>

          <div className="space-y-3">
            {recommendedRoles.map((role, idx) => (
              <JobRoleCard
                key={role.role_name}
                role={role}
                isTop={idx === 0}
                selected={selectedRoleIdx === idx}
                onSelect={() => setSelectedRoleIdx(idx < prepByRole.length ? idx : 0)}
              />
            ))}
          </div>
        </div>

        {/* Skill-Gap Roadmap + 3D Career Path */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                3D Skill-Gap Roadmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Targeted progression for {roles.primary_role}
              </p>
            </div>
            <Compass className="h-5 w-5 text-emerald-400" />
          </div>

          <CareerRoadmap3D stages={roadmap} />

          <div className="space-y-3 pt-1">
            {roadmap.map((stage, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <p className="text-xs font-semibold text-cyan-400">{stage.phase}</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{stage.focus}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{stage.action}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(stage.skills || []).map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-400"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Companies You Can Apply To & Selection Chance */}
      <CompanyMatchPanel companiesData={companies} />

      {/* 7. Interview Prep Agent */}
      <div className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-cyan-400" />
              Interview Preparation Questions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generated by the Interview Prep Agent based on your matched roles and skill gaps
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {prepByRole.map((item, idx) => (
              <button
                key={item.role_name}
                onClick={() => setSelectedRoleIdx(idx)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedRoleIdx === idx
                    ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white'
                    : 'border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
                }`}
              >
                {item.role_name} ({Math.round(item.match_percentage)}%)
              </button>
            ))}
          </div>
        </div>

        {activeInterview && (
          <div className="grid gap-4 md:grid-cols-2">
            {activeInterview.questions.map((q, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <span className="inline-block rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                  {q.type}
                </span>
                <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  <strong className="text-emerald-400">Prep Tip:</strong> {q.tip}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7. Multi-Agent Execution Trace */}
      {agent_trace.length > 0 && (
        <div className="glass-card p-6">
          <div className="mb-3 flex items-center gap-2">
            <Bot className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Multi-Agent Execution Trace
            </h3>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {agent_trace.map((step) => (
              <div
                key={step.agent}
                className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs"
              >
                <p className="font-semibold text-emerald-400">{step.agent}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{step.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
