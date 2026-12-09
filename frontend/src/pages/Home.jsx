import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  FileSearch,
  Gauge,
  Loader2,
  MessageSquareCode,
  Play,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react'
import { api } from '../api/client'
import { useAppStore } from '../store/useAppStore'
import { ResumeModel } from '../three/ResumeModel'

const AGENTS = [
  { name: 'Resume Parser Agent', desc: 'Extracts clean text, contact info & section structure from PDF/DOCX/TXT.', icon: FileSearch },
  { name: 'Skill Extraction Agent', desc: 'Identifies categorized technical skills, soft skills, degrees & certs.', icon: Cpu },
  { name: 'Keyword Analyzer Agent', desc: 'TF-IDF & keyword comparison against your target job description.', icon: CheckCircle2 },
  { name: 'Resume Quality Agent', desc: 'Scores ATS readability, formatting, strong verbs & quantified metrics.', icon: Gauge },
  { name: 'Improvement Agent', desc: 'Flags vague bullets and generates ethical, high-impact rewrites.', icon: Wand2 },
  { name: 'Job Role Matcher Agent', desc: 'Ranks best-fit career roles and builds a phased skill-gap roadmap.', icon: Briefcase },
  { name: 'Interview Prep Agent', desc: 'Generates tailored role-specific & skill-gap interview questions.', icon: MessageSquareCode },
]

const SCORE_WEIGHTS = [
  { label: 'Skills Relevance', weight: '30%', color: 'from-cyan-400 to-blue-500' },
  { label: 'Keyword Match', weight: '25%', color: 'from-violet-400 to-purple-600' },
  { label: 'Experience & Projects', weight: '20%', color: 'from-blue-400 to-indigo-500' },
  { label: 'Resume Formatting', weight: '15%', color: 'from-emerald-400 to-teal-500' },
  { label: 'Achievements & Impact', weight: '10%', color: 'from-amber-400 to-orange-500' },
]

export function Home() {
  const { setActivePage, setCurrentAnalysis } = useAppStore()
  const [demoLoading, setDemoLoading] = useState(false)
  const [demoError, setDemoError] = useState('')

  const handleTryDemo = async (persona = 'data_analyst') => {
    setDemoError('')
    setDemoLoading(true)
    try {
      const report = await api.runDemo(persona)
      setCurrentAnalysis(report)
      setActivePage('analysis')
    } catch (err) {
      setDemoError(err.message || 'Could not load demo report')
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-500 dark:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>7-Agent AI Pipeline · Interactive 3D Analytics</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Analyze Your Resume <span className="gradient-text">With AI</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Extract technical & soft skills, uncover ATS keyword gaps against any job description, rewrite weak bullets
            with measurable impact, and discover the best job roles for your profile.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setActivePage('dashboard')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:scale-[1.02]"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Resume</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => handleTryDemo('data_analyst')}
              disabled={demoLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-6 py-3.5 text-sm font-semibold text-slate-800 backdrop-blur transition hover:border-cyan-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              {demoLoading ? <Loader2 className="h-4 w-4 animate-spin text-cyan-400" /> : <Play className="h-4 w-4 text-cyan-400" />}
              <span>{demoLoading ? 'Running 7 AI Agents...' : 'Try Demo'}</span>
            </button>
          </div>

          {demoError && (
            <p className="text-xs text-rose-400">{demoError}</p>
          )}

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> PDF, DOCX & TXT Parsing
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Honest ATS Keyword Guidance
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Role & Interview Prep
            </span>
          </div>
        </motion.div>

        {/* 3D Floating Resume Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="glass-card relative overflow-hidden p-4"
        >
          <div className="absolute right-4 top-4 z-10 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            Live 3D Scan Preview
          </div>
          <ResumeModel />
          <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-xs">
            <div>
              <p className="font-display text-lg font-bold text-cyan-400">7</p>
              <p className="text-slate-400">AI Agents</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-violet-400">11+</p>
              <p className="text-slate-400">Career Roles</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-emerald-400">12-Point</p>
              <p className="text-slate-400">Full Report</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Weighted Scoring Framework */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Transparent 5-Dimension Resume Scoring
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Every resume is evaluated across five weighted pillars for clear, actionable scoring.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SCORE_WEIGHTS.map((item) => (
            <div key={item.label} className="glass-card-hover p-5 text-center">
              <div
                className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} font-display text-sm font-bold text-white shadow-lg`}
              >
                {item.weight}
              </div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{item.label}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Agent Architecture */}
      <section className="space-y-6">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Bot className="h-4 w-4" />
              <span>Modular Multi-Agent System</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              Specialized AI Agents Working Together
            </h2>
          </div>
          <button
            onClick={() => handleTryDemo('fullstack')}
            disabled={demoLoading}
            className="text-xs font-semibold text-cyan-400 hover:underline"
          >
            Try Full Stack Demo →
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((agent, index) => {
            const Icon = agent.icon
            return (
              <div key={agent.name} className="glass-card-hover p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-slate-400">0{index + 1}</span>
                </div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">{agent.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{agent.desc}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
