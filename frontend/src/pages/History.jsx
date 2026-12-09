import React, { useEffect, useState } from 'react'
import { ArrowUpRight, Clock, FileText, History as HistoryIcon, Loader2, Sparkles } from 'lucide-react'
import { api } from '../api/client'
import { useAppStore } from '../store/useAppStore'

export function History() {
  const { user, setCurrentAnalysis, setActivePage, openAuthModal } = useAppStore()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .getHistory()
      .then((res) => {
        if (active) setItems(res.items || [])
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load history')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleOpenReport = async (id) => {
    setOpeningId(id)
    try {
      const report = await api.getAnalysis(id)
      setCurrentAnalysis(report)
      setActivePage('analysis')
    } catch (err) {
      setError(err.message || 'Could not load report')
    } finally {
      setOpeningId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <HistoryIcon className="h-7 w-7 text-cyan-400" />
            <span>Analysis History</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {user
              ? `Showing saved resume analyses for ${user.email}`
              : 'Showing recent session analyses. Sign in to keep a private, persistent history.'}
          </p>
        </div>

        {!user && (
          <button
            onClick={() => openAuthModal('login')}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-glow"
          >
            Sign In to Sync History
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-400">{error}</div>
      )}

      {loading ? (
        <div className="glass-card flex items-center justify-center p-12 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-cyan-400" /> Loading history...
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-cyan-400" />
          <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
            No Analyses Recorded Yet
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Upload a resume or run a demo analysis to see your reports here.
          </p>
          <button
            onClick={() => setActivePage('dashboard')}
            className="mt-5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white"
          >
            Analyze a Resume
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => handleOpenReport(item.id)}
              className="glass-card-hover flex cursor-pointer flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.file_name}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Top Role: <strong className="text-cyan-400">{item.top_role || 'General'}</strong>
                    {item.top_role_match ? ` (${Math.round(item.top_role_match)}%)` : ''} · {item.skills_count} skills
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" /> {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {Math.round(item.overall_score)}
                    <span className="text-xs font-normal text-slate-400">/100</span>
                  </div>
                  <div className="text-[11px] text-emerald-400">ATS: {Math.round(item.ats_score)}</div>
                </div>

                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-cyan-400">
                  {openingId === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" />
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
