import { useEffect, useState } from 'react'
import { KeyRound, RefreshCcw, Trash2, UserCheck, UserPlus, UserX, X } from 'lucide-react'
import {
  createStaffAccount,
  deleteStaffAccount,
  getStaffAccounts,
  resetStaffPassword,
  updateStaffAccount,
} from '../../api/admin'

const labelClass = 'text-xs font-semibold text-gray-600'
const controlClass =
  'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100'

function formatDate(value) {
  if (!value) return 'Never'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function AdminStaff({ onClose }) {
  const [items, setItems] = useState([])
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [credentials, setCredentials] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)

  useEffect(() => {
    let active = true

    getStaffAccounts()
      .then((data) => {
        if (active) setItems(data.items || [])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function create(event) {
    event.preventDefault()
    setSaving('create')
    setError('')
    setNotice('')
    setCredentials(null)

    try {
      const result = await createStaffAccount({ username: username.trim() })
      setItems((current) =>
        [...current, result.staff].sort((left, right) => left.username.localeCompare(right.username))
      )
      setUsername('')
      setCredentials({
        username: result.staff.username,
        password: result.temporaryPassword,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  async function toggleActive(staff) {
    setSaving(`active-${staff.id}`)
    setError('')
    setNotice('')

    try {
      const result = await updateStaffAccount(staff.id, { isActive: !staff.isActive })
      setItems((current) =>
        current.map((item) => (item.id === staff.id ? result.staff : item))
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  function startReset(staff) {
    setError('')
    setNotice('')
    setCredentials(null)
    setResetTarget({ id: staff.id, password: '', confirmPassword: '' })
  }

  function changeReset(event) {
    const { name, value } = event.target
    setResetTarget((current) => ({ ...current, [name]: value }))
    setError('')
  }

  async function submitReset(event, staff) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (resetTarget.password !== resetTarget.confirmPassword) {
      setError('New passwords do not match')
      return
    }

    setSaving(`reset-${staff.id}`)

    try {
      const result = await resetStaffPassword(staff.id, resetTarget.password)
      setItems((current) =>
        current.map((item) => (item.id === staff.id ? result.staff : item))
      )
      setResetTarget(null)
      setNotice(`Password updated for "${staff.username}". They will need to sign in again.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  async function remove(staff) {
    if (!window.confirm(`Delete the staff account "${staff.username}"?`)) return

    setSaving(`delete-${staff.id}`)
    setError('')
    setNotice('')

    try {
      await deleteStaffAccount(staff.id)
      setItems((current) => current.filter((item) => item.id !== staff.id))
      if (resetTarget?.id === staff.id) setResetTarget(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Staff accounts</h2>
          <p className="mt-1 text-sm text-gray-600">
            Create staff logins and control who can manage the phone inventory.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="self-end rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700 sm:self-start"
            aria-label="Close staff accounts"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {credentials?.password && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-amber-900">Temporary password ready</p>
              <p className="mt-1 text-xs text-amber-800">
                Give this password to <strong>{credentials.username}</strong> now. It will not be
                shown again.
              </p>
              <code className="mt-3 inline-block rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-sm font-bold tracking-wide text-gray-900">
                {credentials.password}
              </code>
            </div>
            <button
              type="button"
              onClick={() => setCredentials(null)}
              className="rounded-full p-1 text-amber-700 transition hover:bg-amber-100"
              aria-label="Dismiss temporary password"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={create} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="block flex-1">
          <span className={labelClass}>New staff username</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoCapitalize="none"
            spellCheck="false"
            minLength={3}
            maxLength={32}
            required
            placeholder="e.g. counter.calicut"
            className={controlClass}
          />
        </label>
        <button
          type="submit"
          disabled={saving === 'create'}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" />
          {saving === 'create' ? 'Creating...' : 'Create staff account'}
        </button>
      </form>

      <div className="mt-6 space-y-3">
        {loading && <p className="text-sm text-gray-500">Loading staff accounts...</p>}
        {!loading && items.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-500">
            No staff accounts yet.
          </p>
        )}

        {items.map((staff) => (
          <article
            key={staff.id}
            className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="break-all font-bold text-gray-900">{staff.username}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      staff.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {staff.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-500 ring-1 ring-gray-200">
                    Staff
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Created {formatDate(staff.createdAt)} · Last sign-in{' '}
                  {formatDate(staff.lastLoginAt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(staff)}
                  disabled={saving === `active-${staff.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-700 disabled:opacity-60"
                >
                  {staff.isActive ? (
                    <UserX className="h-3.5 w-3.5" />
                  ) : (
                    <UserCheck className="h-3.5 w-3.5" />
                  )}
                  {staff.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => startReset(staff)}
                  disabled={saving === `reset-${staff.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-700 disabled:opacity-60"
                >
                  <RefreshCcw className="h-3.5 w-3.5" />
                  Reset password
                </button>
                <button
                  type="button"
                  onClick={() => remove(staff)}
                  disabled={saving === `delete-${staff.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>

            {resetTarget?.id === staff.id && (
              <form
                onSubmit={(event) => submitReset(event, staff)}
                className="mt-4 grid gap-3 rounded-xl border border-red-100 bg-white p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
              >
                <label className="block">
                  <span className={labelClass}>New password</span>
                  <input
                    name="password"
                    type="password"
                    value={resetTarget.password}
                    onChange={changeReset}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    className={controlClass}
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Confirm password</span>
                  <input
                    name="confirmPassword"
                    type="password"
                    value={resetTarget.confirmPassword}
                    onChange={changeReset}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    className={controlClass}
                  />
                </label>
                <button
                  type="submit"
                  disabled={saving === `reset-${staff.id}`}
                  className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving === `reset-${staff.id}` ? 'Saving...' : 'Save password'}
                </button>
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-700"
                >
                  Cancel
                </button>
              </form>
            )}
          </article>
        ))}
      </div>

      <p className="mt-5 flex items-center gap-2 text-xs text-gray-500">
        <KeyRound className="h-3.5 w-3.5" />
        Staff can manage products but cannot manage staff or edit branches and brands.
      </p>
    </section>
  )
}
