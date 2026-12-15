import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getAdminSession,
  loginAdmin as requestLogin,
  logoutAdmin as requestLogout,
  setAdminCsrfToken,
} from '../api/admin'
import { clearAdminCache } from './adminCache'
import { AdminAuthContext } from './adminAuthContext'

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const sessionGenerationRef = useRef(0)

  const clearSession = useCallback(() => {
    sessionGenerationRef.current += 1
    clearAdminCache()
    setAdminCsrfToken('')
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true
    const sessionGeneration = sessionGenerationRef.current

    getAdminSession()
      .then((session) => {
        if (!active || sessionGenerationRef.current !== sessionGeneration) return
        if (session?.user) {
          setUser(session.user)
        } else {
          clearSession()
        }
      })
      .catch(() => {
        if (active && sessionGenerationRef.current === sessionGeneration) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const handleUnauthorized = () => clearSession()
    window.addEventListener('admin:unauthorized', handleUnauthorized)

    return () => {
      active = false
      window.removeEventListener('admin:unauthorized', handleUnauthorized)
    }
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const session = await requestLogin(credentials)
    sessionGenerationRef.current += 1
    setUser(session.user)
    setLoading(false)
    return session.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await requestLogout()
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      isSuperAdmin: user?.role === 'super_admin',
    }),
    [user, loading, login, logout]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
