import { useEffect, useRef, useState } from 'react'
import { Loader2, Plus, Star, Trash2 } from 'lucide-react'
import {
  deleteAdminProductImage,
  deleteUploadedImage,
  updateAdminProduct,
  uploadImages,
} from '../../api/admin'
import { optimizedImage } from '../../lib/images'

const MAX_IMAGES = 5

function PendingPreview({ file }) {
  const [url] = useState(() => URL.createObjectURL(file))

  useEffect(() => () => URL.revokeObjectURL(url), [url])

  return (
    <img
      src={url}
      alt={file.name}
      className="h-full w-full object-contain p-1"
    />
  )
}

export default function ProductImageManager({
  productId,
  images = [],
  pendingFiles = [],
  onImagesChange,
  onPendingChange,
  onChanged,
  disabled = false,
}) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isExistingProduct = Boolean(productId)
  const totalImages = images.length + pendingFiles.length

  function openPicker() {
    if (busy || disabled) return
    setError('')
    inputRef.current?.click()
  }

  async function uploadToExistingProduct(files) {
    setBusy(true)
    setError('')

    let uploaded = []
    try {
      uploaded = await uploadImages(files)
      const nextImages = [...images, ...uploaded].slice(0, MAX_IMAGES)
      const result = await updateAdminProduct(productId, { images: nextImages })
      onImagesChange?.(result?.product?.images || nextImages)
      onChanged?.()
    } catch (err) {
      if (uploaded.length) {
        await Promise.allSettled(
          uploaded.map((image) => deleteUploadedImage(image.publicId))
        )
      }
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleFiles(event) {
    const picked = Array.from(event.target.files || [])
    event.target.value = ''
    if (picked.length === 0) return

    const slots = Math.max(0, MAX_IMAGES - totalImages)
    if (slots === 0) {
      setError(`You can add up to ${MAX_IMAGES} images.`)
      return
    }

    const files = picked.slice(0, slots)
    if (picked.length > slots) {
      setError(`Only ${slots} more image${slots === 1 ? '' : 's'} can be added.`)
    }

    if (isExistingProduct) {
      await uploadToExistingProduct(files)
      return
    }

    onPendingChange?.([...pendingFiles, ...files])
  }

  async function removeImage(index) {
    const image = images[index]
    if (!image || busy) return

    if (!isExistingProduct) {
      onImagesChange?.(images.filter((_, itemIndex) => itemIndex !== index))
      return
    }

    setBusy(true)
    setError('')

    try {
      const result = await deleteAdminProductImage(productId, image)
      onImagesChange?.(
        result?.images || images.filter((_, itemIndex) => itemIndex !== index)
      )
      onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function makePrimary(index) {
    if (index === 0 || busy) return

    const nextImages = [images[index], ...images.filter((_, itemIndex) => itemIndex !== index)]

    if (!isExistingProduct) {
      onImagesChange?.(nextImages)
      return
    }

    setBusy(true)
    setError('')

    try {
      const result = await updateAdminProduct(productId, { images: nextImages })
      onImagesChange?.(result?.product?.images || nextImages)
      onChanged?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function removePending(index) {
    if (busy) return
    onPendingChange?.(pendingFiles.filter((_, itemIndex) => itemIndex !== index))
  }

  return (
    <div className="text-xs font-semibold text-gray-600 sm:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p>Product images</p>
          <p className="mt-1 text-[11px] font-normal text-gray-500">
            The first image shows on product cards. Up to {MAX_IMAGES} images.
          </p>
        </div>

        <button
          type="button"
          onClick={openPicker}
          disabled={disabled || busy || totalImages >= MAX_IMAGES}
          className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 px-3 py-1.5 text-[11px] font-semibold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {busy ? 'Working...' : 'Upload images'}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {error && (
        <p className="mt-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] font-normal text-red-700">
          {error}
        </p>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {images.map((image, index) => (
          <div
            key={`${image.publicId || image.url}-${index}`}
            className="relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-white"
          >
            <img
              src={optimizedImage(image.url, { width: 160 })}
              alt={`Product image ${index + 1}`}
              loading="lazy"
              decoding="async"
              width="160"
              height="160"
              className="h-full w-full object-contain p-1"
            />

            {index === 0 && (
              <span className="absolute left-1 top-1 rounded-full bg-purple-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                Primary
              </span>
            )}

            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
              {index > 0 ? (
                <button
                  type="button"
                  onClick={() => makePrimary(index)}
                  disabled={busy}
                  className="rounded-full bg-white/90 p-1 text-gray-600 shadow-sm transition hover:text-purple-700 disabled:opacity-50"
                  aria-label="Make primary image"
                  title="Make primary image"
                >
                  <Star className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => removeImage(index)}
                disabled={busy}
                className="rounded-full bg-white/90 p-1 text-gray-600 shadow-sm transition hover:text-red-600 disabled:opacity-50"
                aria-label="Remove image"
                title="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {pendingFiles.map((file, index) => (
          <div
            key={`${file.name}-${file.lastModified}-${index}`}
            className="relative aspect-square overflow-hidden rounded-xl border border-dashed border-purple-200 bg-purple-50/40"
          >
            <PendingPreview file={file} />
            <span className="absolute left-1 top-1 rounded-full bg-purple-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
              New
            </span>
            <button
              type="button"
              onClick={() => removePending(index)}
              disabled={busy}
              className="absolute bottom-1 right-1 rounded-full bg-white/90 p-1 text-gray-600 shadow-sm transition hover:text-red-600 disabled:opacity-50"
              aria-label="Remove image"
              title="Remove image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {totalImages === 0 && (
          <div className="col-span-3 flex min-h-24 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 text-center text-[11px] font-normal text-gray-500 sm:col-span-5">
            No images yet. Upload photos of the phone here.
          </div>
        )}
      </div>
    </div>
  )
}
