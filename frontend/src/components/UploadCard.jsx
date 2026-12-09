import React, { useRef, useState } from 'react'
import { CheckCircle2, FileText, Loader2, Sparkles, UploadCloud } from 'lucide-react'
import { api } from '../api/client'
import { Upload3DIcon } from '../three/Upload3DIcon'

export function UploadCard({ uploadedResume, onUploaded, onTextPaste }) {
  const fileInputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')
  const [pasteMode, setPasteMode] = useState(false)
  const [pastedText, setPastedText] = useState('')

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setUploading(true)
    setProgress(25)
    setStatusMsg('Uploading resume...')

    const timer = setInterval(() => {
      setProgress((p) => (p < 85 ? p + 15 : p))
    }, 220)

    try {
      setStatusMsg('Extracting text & detecting resume sections...')
      const res = await api.uploadResume(file)
      clearInterval(timer)
      setProgress(100)
      setStatusMsg(`Parsed ${res.word_count} words from ${res.file_name}`)
      onUploaded(res)
    } catch (err) {
      clearInterval(timer)
      setProgress(0)
      setStatusMsg('')
      setError(err.message || 'Failed to upload resume')
    } finally {
      setUploading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="glass-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            1. Upload Resume
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supports PDF, DOCX, or TXT up to 10 MB
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPasteMode((v) => !v)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-cyan-400 dark:border-white/10 dark:text-slate-300"
        >
          {pasteMode ? 'Switch to File Upload' : 'Paste Text Instead'}
        </button>
      </div>

      {!pasteMode ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
            dragging
              ? 'border-cyan-400 bg-cyan-500/10'
              : 'border-slate-300/80 hover:border-cyan-400/70 hover:bg-cyan-500/5 dark:border-white/15'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />

          <Upload3DIcon />

          <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-100">
            Drag & drop your resume here, or <span className="text-cyan-400">browse files</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Processed by our Resume Parser Agent (pdfplumber & python-docx)
          </p>

          {uploading && (
            <div className="mx-auto mt-4 max-w-xs space-y-2">
              <div className="flex items-center justify-center gap-2 text-xs text-cyan-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{statusMsg}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            rows={7}
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value)
              onTextPaste?.(e.target.value)
            }}
            placeholder="Paste your resume text here (Summary, Skills, Experience, Projects, Education)..."
            className="w-full rounded-xl border border-slate-200 bg-white/80 p-3.5 text-sm outline-none focus:border-cyan-400 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
          />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{pastedText.trim() ? `${pastedText.trim().split(/\s+/).length} words` : 'Minimum 25 characters'}</span>
            <span className="flex items-center gap-1 text-cyan-400">
              <Sparkles className="h-3.5 w-3.5" /> Ready for analysis
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
          {error}
        </div>
      )}

      {uploadedResume && !pasteMode && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-cyan-400" />
                {uploadedResume.file_name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                {uploadedResume.word_count} words · {Object.keys(uploadedResume.sections || {}).length} sections detected
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
            Parsed
          </span>
        </div>
      )}
    </div>
  )
}
