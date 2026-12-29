const STORAGE_KEY = 'telemedicine.auth.session'
let session = null
const listeners = new Set()

const isValidSession = (value) => Boolean(
  value && typeof value === 'object' &&
  typeof value.token === 'string' && value.token.trim() &&
  value.user && typeof value.user === 'object' &&
  Number.isSafeInteger(value.user.id) && value.user.id > 0 &&
  Number.isSafeInteger(value.user.role_id) && value.user.role_id > 0 &&
  typeof value.user.email === 'string'
)

const readSession = () => {
  if (session) return session
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored)
    if (isValidSession(parsed)) session = parsed
    else window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    session = null
    try { window.sessionStorage.removeItem(STORAGE_KEY) } catch { /* Storage is unavailable. */ }
  }
  return session
}

const notify = () => listeners.forEach((listener) => listener())

export const authStore = {
  storageKey: STORAGE_KEY,
  getSession: readSession,
  getToken: () => readSession()?.token || null,
  subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener) },
  setSession: ({ token, user }) => {
    try {
      const nextSession = {
        sessionId: window.crypto.randomUUID(),
        token,
        user: { id: user.id, role_id: user.role_id, email: user.email, first_name: user.first_name, last_name: user.last_name },
      }
      if (!isValidSession(nextSession)) throw new Error('Invalid authentication session.')
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
      session = nextSession
      notify()
      return session
    } catch {
      session = null
      try { window.sessionStorage.removeItem(STORAGE_KEY) } catch { /* Best-effort cleanup if storage is unavailable. */ }
      notify()
      throw new Error('Unable to initialize a secure session. Enable browser session storage and try again.')
    }
  },
  clearSession: () => {
    session = null
    try { window.sessionStorage.removeItem(STORAGE_KEY) } catch { /* In-memory session is still cleared. */ }
    notify()
  },
}
