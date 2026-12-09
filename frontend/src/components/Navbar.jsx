import React from 'react'
import { BrainCircuit, History, Home, LayoutDashboard, LogIn, LogOut, Moon, Sparkles, Sun, User } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'

export function Navbar() {
  const {
    activePage,
    setActivePage,
    theme,
    toggleTheme,
    user,
    logout,
    openAuthModal,
    currentAnalysis,
  } = useAppStore()

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Analyzer', icon: LayoutDashboard },
    ...(currentAnalysis ? [{ id: 'analysis', label: 'Report', icon: Sparkles }] : []),
    { id: 'history', label: 'History', icon: History },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-[#060913]/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => setActivePage('home')}
          className="flex items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 text-white shadow-glow">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Resume<span className="gradient-text">X</span>
            </span>
            <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
              Smart Multi-Agent Analyzer
            </p>
          </div>
        </button>

        {/* Nav Links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activePage === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/15 to-violet-500/15 text-cyan-600 ring-1 ring-cyan-500/30 dark:text-cyan-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-cyan-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-300 sm:flex">
                <User className="h-3.5 w-3.5" />
                <span>{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-cyan-400 dark:border-white/10 dark:text-slate-200"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Login</span>
              </button>
              <button
                onClick={() => openAuthModal('register')}
                className="hidden rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-glow transition hover:opacity-95 sm:inline-flex"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
