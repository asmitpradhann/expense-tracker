import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'
import { refreshAccessToken, setSessionExpiredHandler } from '../api/client'
import { tokens } from '../api/tokens'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while restoring a saved session

  // Restore session on page load: refresh token → new access token → load profile.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      if (!tokens.getRefresh()) return setLoading(false)
      try {
        await refreshAccessToken()
        const me = await authApi.me()
        if (!cancelled) setUser(me)
      } catch {
        tokens.clear()
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    restore()
    return () => {
      cancelled = true
    }
  }, [])

  // If a refresh fails mid-session, drop the user (ProtectedRoute redirects to /login).
  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null))
  }, [])

  const startSession = useCallback(async ({ access, refresh, user: maybeUser }) => {
    tokens.setAccess(access)
    tokens.setRefresh(refresh)
    setUser(maybeUser ?? (await authApi.me()))
  }, [])

  const login = useCallback(
    async (email, password) => startSession(await authApi.login(email, password)),
    [startSession],
  )

  const register = useCallback(async (payload) => startSession(await authApi.register(payload)), [startSession])

  const logout = useCallback(async () => {
    const refresh = tokens.getRefresh()
    try {
      if (refresh) await authApi.logout(refresh)
    } catch {
      // ignore — we clear the local session regardless
    }
    tokens.clear()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, setUser, loading, isAuthenticated: !!user, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
