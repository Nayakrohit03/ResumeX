import React, { useState } from 'react'
import { Bot, CheckCircle2, FileText, Loader2, Play, Sparkles, Target } from 'lucide-react'
import { api } from '../api/client'
import { UploadCard } from '../components/UploadCard'
import { useAppStore } from '../store/useAppStore'
import { NeuralLoader3D } from '../three/NeuralLoader3D'

const AGENT_PIPELINE_LABELS = [
  'Resume Parser Agent',
  'Skill Extraction Agent',
  'Keyword Analyzer Agent',
  'Resume Quality Agent',
  'Improvement Agent',
  'Job Role Matcher Agent',
  'Interview Prep Agent',
]

const TARGET_ROLE_OPTIONS = [
  '',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Business Intelligence Analyst',
  'Data Scientist',
  'Machine Learning Engineer',
  'UI/UX Designer',
  'Business Analyst',
  'Product Manager',
  'Digital Marketing Executive',
]

export function Dashboard() {
  const {
    uploadedResume,
    setUploadedResume,
    jobDescription,
    setJobDescription,
    targetRole,
    setTargetRole,
    setCurrentAnalysis,
    setActivePage,
    isAnalyzing,
    analysisStage,
    setAnalyzingState,
  } = useAppStore()

  const [pastedResumeText, setPastedResumeText] = useState('')
  const [error, setError] = useState('')

  const runAnalysis = async () => {
    setError('')
    if (!uploadedResume && pastedResumeText.trim().length < 25) {
      setError('Please upload a resume (PDF, DOCX, TXT) or paste at least 25 characters of resume text.')
      return
    }

    setAnalyzingState(true, 0)
    const stageInterval = setInterval(() => {
      useAppStore.setState((s) => ({
        analysisStage: s.analysisStage < AGENT_PIPELINE_LABELS.length - 1 ? s.analysisStage + 1 : s.analysisStage,
      }))
    }, 260)

    try {
      const report = await api.analyzeResume({
        resume_id: uploadedResume?.resume_id || undefined,
        resume_text: uploadedResume ? undefined : pastedResumeText,
        file_name: uploadedResume?.file_name || 'pasted_resume.txt',
        job_description: jobDescription,
        target_role: targetRole || undefined,
      })
      clearInterval(stageInterval)
      setCurrentAnalysis(report)
      setAnalyzingState(false, 0)
      setActivePage('analysis')
    } catch (err) {
      clearInterval(stageInterval)
      setAnalyzingState(false, 0)
      setError(err.message || 'Analysis failed')
    }
  }

  const handleQuickDemo = async (persona) => {
    setError('')
    setAnalyzingState(true, 2)
    try {
      const report = await api.runDemo(persona)
      setCurrentAnalysis(report)
      setAnalyzingState(false, 0)
      setActivePage('analysis')
    } catch (err) {
      setAnalyzingState(false, 0)
      setError(err.message || 'Demo run failed')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Smart Resume <span className="gradient-text">Analyzer</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload your resume and optionally paste a target job description for tailored ATS matching.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleQuickDemo('data_analyst')}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-400 transition hover:bg-cyan-500/20"
          >
            <Play className="h-3.5 w-3.5" /> Demo: Data Analyst
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('fullstack')}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-400 transition hover:bg-violet-500/20"
          >
            <Play className="h-3.5 w-3.5" /> Demo: Full Stack
          </button>
        </div>
      </div>

      {isAnalyzing ? (
        <div className="glass-card flex flex-col items-center justify-center p-10 text-center">
          <NeuralLoader3D />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
            Multi-Agent Analysis In Progress
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Running specialized NLP agents across your resume and benchmark...
          </p>

          <div className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
            {AGENT_PIPELINE_LABELS.map((label, idx) => {
              const done = idx < analysisStage
              const active = idx === analysisStage
              return (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : active
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
                        : 'border-white/10 bg-white/5 text-slate-500'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-400" />
                  ) : (
                    <Bot className="h-4 w-4 shrink-0 opacity-50" />
                  )}
                  <span className="font-medium">{label}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Upload */}
          <UploadCard
            uploadedResume={uploadedResume}
            onUploaded={setUploadedResume}
            onTextPaste={(txt) => {
              setUploadedResume(null)
              setPastedResumeText(txt)
            }}
          />

          {/* Right: Target Role & Job Description */}
          <div className="glass-card flex flex-col justify-between p-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  2. Target Job Description <span className="text-xs font-normal text-slate-400">(Optional)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paste a job posting to detect exact keyword matches and skill gaps.
                </p>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <Target className="h-3.5 w-3.5 text-cyan-400" /> Preferred Target Role (Optional)
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-900/80 dark:text-white"
                >
                  <option value="">Auto-detect best matching role</option>
                  {TARGET_ROLE_OPTIONS.filter(Boolean).map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <FileText className="h-3.5 w-3.5 text-violet-400" /> Job Description
                </label>
                <textarea
                  rows={7}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job responsibilities, required skills, and tools (e.g., Python, SQL, Tableau, ETL, Stakeholder Reporting)..."
                  className="w-full rounded-xl border border-slate-200 bg-white/80 p-3.5 text-sm outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={runAnalysis}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Run 7-Agent AI Analysis</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
