import { useState } from 'react'
import { Building2, Check, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import {
  createAdminBranch,
  createAdminBrand,
  deleteAdminBranch,
  deleteAdminBrand,
  updateAdminBranch,
  updateAdminBrand,
} from '../../api/admin'

const emptyBranch = {
  id: '',
  name: '',
  whatsappNumber: '',
  locationText: '',
  locationUrl: '',
  active: true,
}
const emptyBrand = { id: '', name: '', active: true }

export default function AdminSettings({ branches, brands, onChanged, onClose }) {
  const [branchForm, setBranchForm] = useState(emptyBranch)
  const [brandForm, setBrandForm] = useState(emptyBrand)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')

  function changeBranch(event) {
    const { name, value, type, checked } = event.target
    setBranchForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function changeBrand(event) {
    const { name, value, type, checked } = event.target
    setBrandForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function submitBranch(event) {
    event.preventDefault()
    setSaving('branch')
    setError('')

    try {
      if (branchForm.id) {
        await updateAdminBranch(branchForm.id, branchForm)
      } else {
        await createAdminBranch(branchForm)
      }
      setBranchForm(emptyBranch)
      await onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  async function submitBrand(event) {
    event.preventDefault()
    setSaving('brand')
    setError('')

    try {
      if (brandForm.id) {
        await updateAdminBrand(brandForm.id, brandForm)
      } else {
        await createAdminBrand(brandForm)
      }
      setBrandForm(emptyBrand)
      await onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  async function removeBranch(branch) {
    if (!window.confirm(`Delete branch "${branch.name}"?`)) return

    setSaving(`branch-${branch.id}`)
    setError('')

    try {
      await deleteAdminBranch(branch.id)
      if (branchForm.id === branch.id) setBranchForm(emptyBranch)
      await onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  async function removeBrand(brand) {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return

    setSaving(`brand-${brand.id}`)
    setError('')

    try {
      await deleteAdminBrand(brand.id)
      if (brandForm.id === brand.id) setBrandForm(emptyBrand)
      await onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving('')
    }
  }

  return (
    <div className="mt-6">
      {error && (
        <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Building2 className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-gray-900">Branches</h2>
              <p className="text-xs text-gray-500">
                Add a branch, contact number, and Google Maps location.
              </p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="ml-auto shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
                aria-label="Close branches and brands"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <form onSubmit={submitBranch} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-gray-600">
              Name
              <input
                name="name"
                value={branchForm.name}
                onChange={changeBranch}
                placeholder="Kozhikode"
                required
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <label className="text-xs font-semibold text-gray-600">
              WhatsApp number
              <input
                name="whatsappNumber"
                value={branchForm.whatsappNumber}
                onChange={changeBranch}
                inputMode="tel"
                placeholder="9876543210"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <label className="text-xs font-semibold text-gray-600 sm:col-span-2">
              Location details
              <input
                name="locationText"
                value={branchForm.locationText}
                onChange={changeBranch}
                placeholder="Paste the place name or address from Google Maps"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <label className="text-xs font-semibold text-gray-600 sm:col-span-2">
              Google Maps link
              <input
                name="locationUrl"
                value={branchForm.locationUrl}
                onChange={changeBranch}
                type="url"
                inputMode="url"
                placeholder="https://maps.app.goo.gl/..."
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                name="active"
                type="checkbox"
                checked={branchForm.active}
                onChange={changeBranch}
                className="h-4 w-4 accent-red-600"
              />
              Active
            </label>

            <div className="flex gap-2 sm:justify-end">
              {branchForm.id && (
                <button
                  type="button"
                  onClick={() => setBranchForm(emptyBranch)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving === 'branch'}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {branchForm.id ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {saving === 'branch' ? 'Saving...' : branchForm.id ? 'Save branch' : 'Add branch'}
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-100">
            {branches.length === 0 ? (
              <p className="p-3 text-xs text-gray-500">No branches yet.</p>
            ) : (
              branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{branch.name}</p>
                    <p className="truncate text-xs text-gray-500">
                      {branch.whatsappNumber || 'No number'}
                      {branch.active ? '' : ' - inactive'}
                    </p>
                    <p className="truncate text-xs text-gray-400">
                      {branch.locationText || (branch.locationUrl ? 'Google Maps link added' : 'No location')}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setBranchForm({
                        id: branch.id,
                        name: branch.name,
                        whatsappNumber: branch.whatsappNumber || '',
                        locationText: branch.locationText || '',
                        locationUrl: branch.locationUrl || '',
                        active: branch.active,
                      })}
                      className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
                      aria-label={`Edit ${branch.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBranch(branch)}
                      disabled={saving === `branch-${branch.id}`}
                      className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      aria-label={`Delete ${branch.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
              <Tag className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-gray-900">Brands</h2>
              <p className="text-xs text-gray-500">Add a brand before creating products for it.</p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="ml-auto shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
                aria-label="Close branches and brands"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <form onSubmit={submitBrand} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-gray-600">
              Brand name
              <input
                name="name"
                value={brandForm.name}
                onChange={changeBrand}
                placeholder="Nothing"
                required
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </label>

            <label className="flex items-center gap-2 self-end text-sm text-gray-700">
              <input
                name="active"
                type="checkbox"
                checked={brandForm.active}
                onChange={changeBrand}
                className="h-4 w-4 accent-red-600"
              />
              Active
            </label>

            <div className="flex gap-2 sm:col-span-2 sm:justify-end">
              {brandForm.id && (
                <button
                  type="button"
                  onClick={() => setBrandForm(emptyBrand)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving === 'brand'}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {brandForm.id ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {saving === 'brand' ? 'Saving...' : brandForm.id ? 'Save brand' : 'Add brand'}
              </button>
            </div>
          </form>

          <div className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-100">
            {brands.length === 0 ? (
              <p className="p-3 text-xs text-gray-500">No brands yet.</p>
            ) : (
              brands.map((brand) => (
                <div key={brand.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{brand.name}</p>
                    <p className="truncate text-xs text-gray-500">
                      {brand.slug}
                      {brand.active ? '' : ' - inactive'}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setBrandForm({
                        id: brand.id,
                        name: brand.name,
                        active: brand.active,
                      })}
                      className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-700"
                      aria-label={`Edit ${brand.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBrand(brand)}
                      disabled={saving === `brand-${brand.id}`}
                      className="rounded-full p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      aria-label={`Delete ${brand.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
