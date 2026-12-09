import { useAppStore } from '../store/useAppStore'

const API_BASE = ''

async function request(path, options = {}) {
  const token = useAppStore.getState().token
  const headers = new Headers(options.headers || {})

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    const message = typeof data === 'object' && data?.detail ? data.detail : `Request failed (${response.status})`
    throw new Error(message)
  }

  return data
}

export const api = {
  health: () => request('/api/health'),

  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  uploadResume: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request('/api/resume/upload', {
      method: 'POST',
      body: formData,
    })
  },

  analyzeResume: (payload) =>
    request('/api/resume/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  runDemo: (persona = 'data_analyst') =>
    request('/api/resume/demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ persona }),
    }),

  getHistory: () => request('/api/resume/history'),

  getAnalysis: (id) => request(`/api/analysis/${id}`),

  getRoles: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/api/roles/recommend${qs ? `?${qs}` : ''}`)
  },

  improveBullets: (payload) =>
    request('/api/resume/improve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
}
