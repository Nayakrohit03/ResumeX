import React from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ScoreRing3D } from '../three/ScoreRing3D'

export function ScoreRing({ overallScore = 0, atsScore = 0, scoreBreakdown = [] }) {
  const verdict =
    overallScore >= 82
      ? { label: 'Strong Match', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' }
      : overallScore >= 65
        ? { label: 'Competitive', color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' }
        : { label: 'Needs Polish', color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' }

  const barColors = ['#38bdf8', '#8b5cf6', '#22d3ee', '#34d399', '#60a5fa']

  return (
    <div className="glass-card p-6">
      <div className="flex flex-col items-center gap-6 lg:flex-row">
        {/* 3D Score Ring */}
        <div className="flex flex-col items-center">
          <ScoreRing3D score={overallScore} />
          <span className={`mt-2 rounded-full border px-3 py-1 text-xs font-semibold ${verdict.color}`}>
            {verdict.label}
          </span>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            ATS Readability: <strong className="text-slate-900 dark:text-white">{Math.round(atsScore)} / 100</strong>
          </p>
        </div>

        {/* Weighted 5-category Breakdown */}
        <div className="w-full flex-1">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Weighted Resume Score Breakdown
            </h3>
            <span className="text-xs text-slate-400">5 Evaluation Dimensions</span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBreakdown} layout="vertical" margin={{ top: 0, right: 18, left: 10, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={140}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(56,189,248,0.35)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, _name, props) => [`${value}/100 (Weight ${props.payload.weight}%)`, 'Score']}
                />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={16}>
                  {scoreBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={barColors[idx % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
