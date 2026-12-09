import { create } from 'zustand'

const savedToken = typeof window !== 'undefined' ? localStorage.getItem('resumex_token') : null
const savedUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('resumex_user') || 'null') : null
const savedTheme = typeof window !== 'undefined' ? (localStorage.getItem('resumex_theme') || 'dark') : 'dark'

export const useAppStore = create((set) => ({
  // Navigation & Theme
  activePage: 'home', // 'home' | 'dashboard' | 'analysis' | 'history'
  theme: savedTheme,
  authModalOpen: false,
  authMode: 'login',

  // Auth
  token: savedToken,
  user: savedUser,

  // Active Resume & Analysis
  uploadedResume: null,
  jobDescription: '',
  targetRole: '',
  currentAnalysis: null,
  historyItems: [],
  isAnalyzing: false,
  analysisStage: 0,

  setActivePage: (activePage) => set({ activePage }),

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark'
      if (typeof window !== 'undefined') {
        localStorage.setItem('resumex_theme', next)
        document.documentElement.classList.toggle('dark', next === 'dark')
        document.documentElement.classList.toggle('light', next === 'light')
      }
      return { theme: next }
    }),

  openAuthModal: (mode = 'login') => set({ authModalOpen: true, authMode: mode }),
  closeAuthModal: () => set({ authModalOpen: false }),

  setAuth: (token, user) => {
    if (typeof window !== 'undefined') {
      if (token) localStorage.setItem('resumex_token', token)
      else localStorage.removeItem('resumex_token')
      if (user) localStorage.setItem('resumex_user', JSON.stringify(user))
      else localStorage.removeItem('resumex_user')
    }
    set({ token, user, authModalOpen: false })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('resumex_token')
      localStorage.removeItem('resumex_user')
    }
    set({ token: null, user: null })
  },

  setUploadedResume: (uploadedResume) => set({ uploadedResume }),
  setJobDescription: (jobDescription) => set({ jobDescription }),
  setTargetRole: (targetRole) => set({ targetRole }),
  setCurrentAnalysis: (currentAnalysis) => set({ currentAnalysis }),
  setHistoryItems: (historyItems) => set({ historyItems }),
  setAnalyzingState: (isAnalyzing, analysisStage = 0) => set({ isAnalyzing, analysisStage }),
}))
