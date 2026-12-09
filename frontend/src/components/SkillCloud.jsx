import React, { useState } from 'react'
import { Award, Cpu, GraduationCap, Sparkles } from 'lucide-react'
import { SkillOrbs } from '../three/SkillOrbs'

export function SkillCloud({ skills = {} }) {
  const [selectedSkill, setSelectedSkill] = useState(null)
  const techByCategory = skills.technical_by_category || {}
  const technical = skills.technical_skills || []
  const soft = skills.soft_skills || []
  const certs = skills.certifications || []
  const education = skills.education || []

  return (
    <div className="glass-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Detected Skills & 3D Skill Orbs
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {technical.length} technical skills & {soft.length} soft skills extracted
          </p>
        </div>
        {selectedSkill && (
          <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 text-xs font-medium text-cyan-400">
            Selected: {selectedSkill}
          </span>
        )}
      </div>

      {/* Interactive 3D Skill Orbs */}
      <SkillOrbs skills={[...technical, ...soft]} onSelect={setSelectedSkill} />

      {/* Categorized Technical Skills */}
      <div className="mt-5 space-y-4">
        {Object.entries(techByCategory).map(([category, items]) => (
          <div key={category}>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              <span>{category}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-700 dark:text-cyan-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}

        {/* Soft Skills */}
        {soft.length > 0 && (
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span>Soft Skills</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {soft.map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-700 dark:text-violet-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Education & Certifications */}
        {(education.length > 0 || certs.length > 0) && (
          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            {education.length > 0 && (
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <GraduationCap className="h-4 w-4 text-cyan-400" />
                  <span>Education</span>
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {education.map((ed, idx) => (
                    <li key={idx}>• {ed}</li>
                  ))}
                </ul>
              </div>
            )}
            {certs.length > 0 && (
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Award className="h-4 w-4 text-emerald-400" />
                  <span>Certifications</span>
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {certs.map((c, idx) => (
                    <li key={idx}>• {c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
