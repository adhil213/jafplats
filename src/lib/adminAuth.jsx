import { useCallback, useEffect, useMemo, useState } from 'react'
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

  const clearSession = useCallback(() => {
    clearAdminCache()
    setAdminCsrfToken('')
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true

    getAdminSession()
      .then((session) => {
        if (!active) return
        if (session?.user) {
          setUser(session.user)
        } else {
          clearSession()
        }
      })
      .catch(() => {
        if (active) clearSession()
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
    setUser(session.user)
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
