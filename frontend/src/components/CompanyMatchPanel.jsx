import React, { useMemo, useState } from 'react'
import { Building2, CheckCircle2, ExternalLink, Filter, Search, Sparkles, TrendingUp, AlertCircle } from 'lucide-react'

const TIERS = ['All', 'High Chance (70%+)', 'Big Tech', 'Startups & Fintech', 'Product & E-Commerce', 'Consulting & IT']

export function CompanyMatchPanel({ companiesData = {} }) {
  const companies = companiesData.companies || []
  const highChanceCount = companiesData.high_chance_count || 0
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredCompanies = useMemo(() => {
    return companies.filter((comp) => {
      const matchesSearch =
        !searchQuery.trim() ||
        comp.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.best_fit_role.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false
      if (activeFilter === 'All') return true
      if (activeFilter === 'High Chance (70%+)') return comp.selection_chance >= 70
      return comp.tier === activeFilter
    })
  }, [companies, activeFilter, searchQuery])

  if (!companies.length) return null

  return (
    <section className="glass-card p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{highChanceCount} High-Chance Companies Matched (70%+)</span>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-cyan-400" />
            <span>Companies You Can Apply To & Selection Chance</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Estimated resume shortlist probability based on your skills, ATS score, and each company’s hiring bar.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full lg:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company or role..."
            className="w-full rounded-xl border border-slate-200 bg-white/80 py-2 pl-9 pr-3 text-xs outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-900/70 dark:text-white"
          />
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <Filter className="mr-1 h-3.5 w-3.5 text-slate-400" />
        {TIERS.map((tier) => (
          <button
            key={tier}
            onClick={() => setActiveFilter(tier)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              activeFilter === tier
                ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white shadow-glow'
                : 'border border-slate-200 bg-white/60 text-slate-600 hover:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
            }`}
          >
            {tier}
          </button>
        ))}
      </div>

      {/* Company Cards Grid */}
      {filteredCompanies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
          No companies match this filter. Try switching to “All”.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCompanies.map((comp) => {
            const chance = Math.round(comp.selection_chance)
            const badgeStyle =
              chance >= 75
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                : chance >= 60
                  ? 'border-cyan-500/30 bg-cyan-500/15 text-cyan-400'
                  : 'border-amber-500/30 bg-amber-500/15 text-amber-400'

            const barGradient =
              chance >= 75
                ? 'from-emerald-400 to-cyan-400'
                : chance >= 60
                  ? 'from-cyan-400 to-blue-500'
                  : 'from-amber-400 to-orange-500'

            return (
              <div
                key={comp.company_name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/70 p-5 transition hover:border-cyan-400/50 hover:shadow-glow dark:border-white/10 dark:bg-slate-900/55"
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${comp.accent} font-display text-sm font-bold text-white shadow-md`}
                      >
                        {comp.company_name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {comp.company_name}
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">{comp.tier}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                        {chance}%
                      </div>
                      <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeStyle}`}>
                        {comp.chance_label}
                      </span>
                    </div>
                  </div>

                  {/* Selection Probability Bar */}
                  <div className="mt-3.5">
                    <div className="mb-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Target Role: <strong className="text-slate-800 dark:text-slate-200">{comp.best_fit_role}</strong></span>
                      <span>ATS Bar: {comp.ats_bar}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className={`h-full rounded-full bg-gradient-to-r ${barGradient}`} style={{ width: `${chance}%` }} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{comp.summary}</p>

                  {/* Matched & Missing Skills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(comp.matched_skills || []).slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-600 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {s}
                      </span>
                    ))}
                    {(comp.missing_skills || []).slice(0, 2).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-600 dark:text-amber-300"
                      >
                        <AlertCircle className="h-3 w-3" /> +{s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Tip + Apply Button */}
                <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-3 dark:border-white/10">
                  <p className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span>{comp.action_tip}</span>
                  </p>

                  <a
                    href={comp.careers_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/90 to-violet-600/90 px-4 py-2 text-xs font-semibold text-white transition hover:from-cyan-500 hover:to-violet-600"
                  >
                    <span>Apply on {comp.company_name} Careers</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
