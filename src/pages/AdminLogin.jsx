import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../lib/adminAuthContext'
import { useSeo } from '../lib/useSeo'

const labelClass = 'text-xs font-semibold text-gray-600'
const controlClass =
  'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100'

export default function AdminLogin() {
  const { user, loading, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useSeo({
    title: 'Admin sign in | JAF Planet',
    description: 'Sign in to manage JAF Planet phone inventory.',
    canonicalPath: window.location.pathname,
  })

  const requestedPath = location.state?.from
  const destination =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/admin') &&
    requestedPath !== '/admin/login'
      ? requestedPath
      : '/admin'
  const mustChangePassword = destination.includes('change-password=1')

  if (!loading && user) {
    return <Navigate to={destination} replace />
  }

  function change(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      await login({
        username: form.username.trim(),
        password: form.password,
      })
      navigate(destination, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 pb-16 pt-8 sm:px-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <div className="rounded-3xl border border-red-100 bg-white p-6 shadow-xl shadow-red-100/60 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600 text-white">
          <LockKeyhole className="h-6 w-6" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-red-600">
          JAF Planet admin
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-gray-900">Sign in</h1>
        

        {error && (
          <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {!error && mustChangePassword && (
          <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your browser flagged the saved password. Sign in as Super Admin to change it, or ask an admin to reset your staff password.
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className={labelClass}>Username</span>
            <input
              name="username"
              value={form.username}
              onChange={change}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              required
              className={controlClass}
            />
          </label>

          <label className="block">
            <span className={labelClass}>Password</span>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={change}
                autoComplete="current-password"
                required
                className={`${controlClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-gray-400 transition hover:text-gray-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  )
}
