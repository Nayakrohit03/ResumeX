import React, { useState } from 'react'
import { ArrowRight, Lightbulb, Loader2, ShieldCheck, Wand2 } from 'lucide-react'
import { api } from '../api/client'

export function ImprovementPanel({ improvements = {}, targetRole = '', analysisId = null }) {
  const suggestions = improvements.suggestions || []
  const initialRewrites = improvements.rewritten_bullets || []
  const ethicalNote = improvements.ethical_note

  const [customBullet, setCustomBullet] = useState('')
  const [customRewrites, setCustomRewrites] = useState(initialRewrites)
  const [loadingRewrite, setLoadingRewrite] = useState(false)

  const handleRewriteCustom = async (e) => {
    e.preventDefault()
    if (!customBullet.trim()) return
    setLoadingRewrite(true)
    try {
      const res = await api.improveBullets({
        analysis_id: analysisId,
        bullet_points: [customBullet.trim()],
        target_role: targetRole || undefined,
      })
      if (res.rewritten_bullets?.length) {
        setCustomRewrites((prev) => [...res.rewritten_bullets, ...prev])
        setCustomBullet('')
      }
    } catch {
      // Keep existing rewrites silently if request fails
    } finally {
      setLoadingRewrite(false)
    }
  }

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            AI Improvement Suggestions & Bullet Rewrites
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Actionable recommendations from the Resume Quality & Improvement Agents
          </p>
        </div>
      </div>

      {/* Ethical note */}
      {ethicalNote && (
        <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3.5 text-xs text-cyan-800 dark:text-cyan-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <p>{ethicalNote}</p>
        </div>
      )}

      {/* Priority Suggestions */}
      <div className="grid gap-3 md:grid-cols-2">
        {suggestions.map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                {item.category}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  item.priority === 'High'
                    ? 'bg-rose-500/15 text-rose-400'
                    : 'bg-cyan-500/15 text-cyan-400'
                }`}
              >
                {item.priority}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.tip}</p>
          </div>
        ))}
      </div>

      {/* Interactive Custom Bullet Rewriter */}
      <form onSubmit={handleRewriteCustom} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={customBullet}
          onChange={(e) => setCustomBullet(e.target.value)}
          placeholder="Paste a weak bullet (e.g., 'Worked on dashboard for sales team') to rewrite..."
          className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
        />
        <button
          type="submit"
          disabled={loadingRewrite || !customBullet.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-glow transition hover:opacity-95 disabled:opacity-50"
        >
          {loadingRewrite ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          Rewrite Bullet
        </button>
      </form>

      {/* Rewritten Bullet Examples */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Before vs. AI-Improved Examples
        </h4>
        {customRewrites.map((rw, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-white/10 dark:bg-slate-900/50"
          >
            <div className="grid gap-3 md:grid-cols-[1fr,auto,1fr] md:items-center">
              <div className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">Original</span>
                {rw.original}
              </div>
              <ArrowRight className="mx-auto hidden h-4 w-4 text-cyan-400 md:block" />
              <div className="rounded-lg bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Improved Example
                </span>
                {rw.improved_example}
              </div>
            </div>
            {rw.why && <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{rw.why}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
