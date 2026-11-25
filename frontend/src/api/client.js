import axios from 'axios'
import { tokens } from './tokens'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

// Single axios instance for the whole app.
const api = axios.create({ baseURL, timeout: 15000 }) // give up after 15 seconds

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const access = tokens.getAccess()
  if (access) config.headers.Authorization = `Bearer ${access}`
  return config
})

// Called when the session can't be refreshed (set by AuthContext).
let onSessionExpired = () => {}
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn
}

// Only one refresh request at a time; concurrent 401s wait for the same promise.
let refreshPromise = null

export async function refreshAccessToken() {
  const refresh = tokens.getRefresh()
  if (!refresh) throw new Error('No refresh token')
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${baseURL}/auth/refresh/`, { refresh })
      .then(({ data }) => {
        tokens.setAccess(data.access)
        if (data.refresh) tokens.setRefresh(data.refresh) // rotation is enabled on the backend
        return data.access
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// On 401, try to refresh once and replay the original request.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const isAuthCall = original?.url?.startsWith('/auth/login') || original?.url?.startsWith('/auth/refresh')
    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        const access = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${access}`
        return api(original)
      } catch {
        tokens.clear()
        onSessionExpired()
      }
    }
    return Promise.reject(error)
  },
)

/** Turn an API error into a readable message (+ field errors for forms). */
export function parseApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ECONNABORTED') return { message: 'The server is taking too long to respond. Please try again.', fields: {} }
  if (!error?.response) return { message: 'Cannot reach the server. Check your internet connection.', fields: {} }

  const { status, data } = error.response
  // non-JSON responses (e.g. an HTML error page from a proxy)
  if (!data || typeof data !== 'object') {
    if (status >= 500) return { message: 'The server had a problem. Please try again in a moment.', fields: {} }
    return { message: fallback, fields: {} }
  }

  const fields = {}
  let message = data.detail || null
  for (const [key, value] of Object.entries(data)) {
    if (key === 'detail') continue
    const text = Array.isArray(value) ? value.join(' ') : String(value)
    if (key === 'non_field_errors') message = message || text
    else fields[key] = text
  }
  if (!message && Object.keys(fields).length === 0) {
    message = status === 403 ? "You don't have permission to do that." : status === 404 ? 'Not found.' : fallback
  }
  return { message, fields }
}

export default api
