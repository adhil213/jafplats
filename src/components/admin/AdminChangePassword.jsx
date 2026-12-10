import { useState } from 'react'
import { KeyRound, X } from 'lucide-react'
import { changeAdminPassword } from '../../api/admin'

const emptyForm = { currentPassword: '', newPassword: '', confirmPassword: '' }
const labelClass = 'text-xs font-semibold text-gray-600'
const controlClass =
  'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100'

export default function AdminChangePassword({ username, onClose }) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function change(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    setNotice('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match')
      return
    }

    setSaving(true)

    try {
      await changeAdminPassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      setForm(emptyForm)
      setNotice('Your password has been changed. Other sessions were signed out.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Change account password</h2>
            <p className="mt-1 text-sm text-gray-600">
              Update the password for <strong className="text-gray-800">{username}</strong>. Other
              signed-in sessions will be signed out.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
            aria-label="Close change password"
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

      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className={labelClass}>Current password</span>
          <input
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={change}
            autoComplete="current-password"
            required
            className={controlClass}
          />
        </label>
        <label className="block">
          <span className={labelClass}>New password</span>
          <input
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={change}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            className={controlClass}
          />
        </label>
        <label className="block">
          <span className={labelClass}>Confirm new password</span>
          <input
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={change}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            className={controlClass}
          />
        </label>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {saving ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>
    </section>
  )
}
