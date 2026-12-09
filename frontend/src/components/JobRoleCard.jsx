import React from 'react'
import { Briefcase, CheckCircle2, AlertCircle } from 'lucide-react'

export function JobRoleCard({ role, isTop = false, selected = false, onSelect }) {
  const match = Math.round(role.match_percentage || 0)
  const barColor =
    match >= 80 ? 'from-emerald-400 to-cyan-400' : match >= 65 ? 'from-cyan-400 to-blue-500' : 'from-violet-400 to-indigo-500'

  return (
    <div
      onClick={() => onSelect?.(role)}
      className={`glass-card-hover cursor-pointer p-5 ${
        selected ? 'ring-2 ring-cyan-400/70' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-cyan-400" />
            <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {role.role_name}
            </h4>
            {isTop && (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                Best Fit
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{role.description}</p>
        </div>

        <div className="text-right">
          <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">{match}%</span>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Match</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className={`h-full rounded-full bg-gradient-to-r ${barColor}`} style={{ width: `${match}%` }} />
      </div>

      {/* Matched vs Missing */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {(role.matched_skills || []).slice(0, 5).map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-600 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-3 w-3" /> {s}
          </span>
        ))}
        {(role.missing_required_skills || []).slice(0, 3).map((s) => (
          <span
            key={s}
            className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-600 dark:text-amber-300"
          >
            <AlertCircle className="h-3 w-3" /> Missing: {s}
          </span>
        ))}
      </div>
    </div>
  )
}
