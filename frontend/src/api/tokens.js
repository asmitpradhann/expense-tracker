// Access token lives in memory only (short-lived, never written to storage).
// Refresh token is kept in localStorage so the session survives a page reload.
const REFRESH_KEY = 'refreshToken'

let accessToken = null

export const tokens = {
  getAccess: () => accessToken,
  setAccess: (token) => {
    accessToken = token
  },
  getRefresh: () => {
    try {
      return localStorage.getItem(REFRESH_KEY)
    } catch {
      return null
    }
  },
  setRefresh: (token) => {
    try {
      localStorage.setItem(REFRESH_KEY, token)
    } catch {
      // storage unavailable — session will just not survive a reload
    }
  },
  clear: () => {
    accessToken = null
    try {
      localStorage.removeItem(REFRESH_KEY)
    } catch {
      // ignore
    }
  },
}
