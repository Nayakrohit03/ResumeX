import React, { useEffect } from 'react'
import { AuthModal } from './components/AuthModal'
import { Navbar } from './components/Navbar'
import { Analysis } from './pages/Analysis'
import { Dashboard } from './pages/Dashboard'
import { History } from './pages/History'
import { Home } from './pages/Home'
import { useAppStore } from './store/useAppStore'
import { ParticleBackground } from './three/ParticleBackground'

export default function App() {
  const { activePage, theme } = useAppStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  return (
    <div className="relative min-h-screen flex flex-col">
      <ParticleBackground isDark={theme === 'dark'} />
      <Navbar />
      <AuthModal />

      <main className="flex-1">
        {activePage === 'home' && <Home />}
        {activePage === 'dashboard' && <Dashboard />}
        {activePage === 'analysis' && <Analysis />}
        {activePage === 'history' && <History />}
      </main>

      <footer className="border-t border-slate-200/70 py-5 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
        ResumeX – Smart AI Resume Analyzer · Ethical optimization for genuine skills and measurable impact.
      </footer>
    </div>
  )
}
