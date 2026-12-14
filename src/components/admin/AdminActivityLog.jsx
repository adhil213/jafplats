import { useEffect, useMemo, useState } from 'react'
import { CalendarRange, History, RefreshCw, Trash2 } from 'lucide-react'
import { deleteAdminActivity, getAdminActivity } from '../../api/admin'

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

function labelAction(item) {
  const action = item.action || ''
  const type = (item.entityType || '').replace(/-/g, ' ')
  return `${action} ${type}`.trim()
}

export default function AdminActivityLog({ onClose }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selected, setSelected] = useState(() => new Set())

  async function load(filters = {}) {
    setLoading(true)
    setError('')
    try {
      const data = await getAdminActivity(filters)
      setItems(Array.isArray(data?.items) ? data.items : [])
      setSelected(new Set())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial load only
  }, [])

  const selectedIds = useMemo(() => [...selected], [selected])
  const allSelected = items.length > 0 && selected.size === items.length

  function toggleOne(id) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setSelected((current) => {
      if (items.length > 0 && current.size === items.length) return new Set()
      return new Set(items.map((item) => item.id))
    })
  }

  async function handleDeleteSelected() {
    if (selectedIds.length === 0) return
    if (!window.confirm(`Delete ${selectedIds.length} selected log(s)?`)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await deleteAdminActivity({ ids: selectedIds })
      setNotice(`Deleted ${result?.deletedCount ?? selectedIds.length} log(s).`)
      await load({ from, to })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteRange() {
    if (!from && !to) {
      setError('Choose a start date, end date, or both.')
      return
    }
    const label = from && to ? `${from} to ${to}` : from ? `from ${from}` : `up to ${to}`
    if (!window.confirm(`Delete logs ${label}? This cannot be undone.`)) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await deleteAdminActivity({ from: from || undefined, to: to || undefined })
      setNotice(`Deleted ${result?.deletedCount ?? 0} log(s).`)
      await load({ from, to })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <History className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-gray-900">Activity logs</h2>
            <p className="mt-1 text-sm text-gray-600">
              Who changed what, and when. Only visible to super admins.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="self-end rounded-full border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:text-red-700 sm:self-start"
          >
            Close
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

      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="block">
          <span className="text-xs font-semibold text-gray-600">From</span>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-gray-600">To</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </label>
        <button
          type="button"
          onClick={() => load({ from, to })}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-700 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Loading...' : 'Apply / Refresh'}
        </button>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={busy || selectedIds.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete selected ({selectedIds.length})
          </button>
          <button
            type="button"
            onClick={handleDeleteRange}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
          >
            <CalendarRange className="h-3.5 w-3.5" />
            Delete by date range
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-100">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="w-10 px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all logs"
                  className="h-4 w-4 accent-red-600"
                />
              </th>
              <th className="px-3 py-3">Time</th>
              <th className="px-3 py-3">Who</th>
              <th className="px-3 py-3">Action</th>
              <th className="px-3 py-3">Item</th>
              <th className="px-3 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                  No activity logs found.
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="align-top hover:bg-gray-50/70">
                <td className="px-3 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(item.id)}
                    onChange={() => toggleOne(item.id)}
                    aria-label={`Select log ${item.id}`}
                    className="h-4 w-4 accent-red-600"
                  />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-600">
                  {formatTime(item.createdAt)}
                </td>
                <td className="px-3 py-3 text-xs text-gray-800">
                  <span className="font-semibold">{item.actorUsername || 'System'}</span>
                  {item.actorRole && <span className="ml-1 text-gray-500">({item.actorRole})</span>}
                </td>
                <td className="px-3 py-3 text-xs font-semibold capitalize text-gray-800">
                  {labelAction(item)}
                </td>
                <td className="px-3 py-3 text-xs text-gray-700">
                  <div className="font-medium text-gray-800">{item.entityLabel || '-'}</div>
                  {item.entityId && <div className="mt-0.5 break-all text-[11px] text-gray-400">{item.entityId}</div>}
                </td>
                <td className="px-3 py-3 text-xs text-gray-600">{item.details || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-gray-500">Showing up to the latest 200 logs for the selected dates.</p>
    </section>
  )
}

