import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { adminApi, tokenStore, UNAUTHORIZED_EVENT, type AdminUser } from './adminApi'

type AuthState = {
  user: AdminUser | null
  checking: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [checking, setChecking] = useState(() => !!tokenStore.get())

  // Restore the session from a saved token.
  useEffect(() => {
    if (!tokenStore.get()) return
    adminApi
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false))
  }, [])

  // Any 401 from the API signs the user out.
  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await adminApi.login(email, password)
    tokenStore.set(res.token)
    setUser(res.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await adminApi.logout()
    } catch {
      /* token may already be gone */
    }
    tokenStore.clear()
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, checking, login, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return ctx
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, checking } = useAdminAuth()
  const location = useLocation()
  if (checking) return <div className="adm-loading">Checking session…</div>
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
