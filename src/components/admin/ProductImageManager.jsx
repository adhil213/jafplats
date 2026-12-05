import { useEffect, useRef, useState } from 'react'
import { ImageOff, ImagePlus, Loader2, Plus, Star, Trash2 } from 'lucide-react'
import {
  deleteAdminProductImage,
  deleteUploadedImage,
  updateAdminProduct,
  uploadImages,
} from '../../api/admin'
import { optimizedImage } from '../../lib/images'

const MAX_IMAGES = 5

function PendingPreview({ file }) {
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    const reader = new FileReader()

    reader.onload = () => {
      if (active) setUrl(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.onerror = () => {
      if (active) setFailed(true)
    }
    reader.readAsDataURL(file)

    return () => {
      active = false
      if (reader.readyState === FileReader.LOADING) reader.abort()
    }
  }, [file])

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center">
        <ImageOff className="h-5 w-5 text-gray-400" />
        <span className="line-clamp-2 text-[10px] font-normal text-gray-500">
          {file.name}
        </span>
      </div>
    )
  }

  if (!url) {
    return <div className="h-full w-full animate-pulse rounded-lg bg-gray-100" />
  }

  return (
    <img
      src={url}
      alt={file.name}
      onError={() => setFailed(true)}
      className="h-full w-full object-contain p-2"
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

  function makePendingPrimary(index) {
    if (index === 0 || busy) return
    onPendingChange?.([
      pendingFiles[index],
      ...pendingFiles.filter((_, itemIndex) => itemIndex !== index),
    ])
  }

  return (
    <div className="text-xs font-semibold text-gray-600">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">Product photos</p>
          <p className="mt-1 text-[11px] font-normal text-gray-500">
            First photo is the cover image. JPG, PNG, or WebP, up to {MAX_IMAGES}{' '}
            photos.
          </p>
        </div>
        {busy && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-700">
            <Loader2 className="h-3 w-3 animate-spin" />
            Uploading
          </span>
        )}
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

      {totalImages === 0 ? (
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled || busy}
          className="mt-3 flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-red-200 bg-gradient-to-b from-red-50/70 to-white px-4 py-8 text-center transition hover:border-red-300 hover:from-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="rounded-full bg-red-100 p-3 text-red-600">
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
          </span>
          <span className="text-sm font-semibold text-gray-900">
            {busy ? 'Uploading photos...' : 'Add product photos'}
          </span>
          <span className="max-w-xs text-[11px] font-normal text-gray-500">
            Click to choose images. The first photo becomes the card cover.
          </span>
        </button>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <div
              key={`${image.publicId || image.url}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm"
            >
              <img
                src={optimizedImage(image.url, { width: 320 })}
                alt={`Product image ${index + 1}`}
                loading="lazy"
                decoding="async"
                width="320"
                height="320"
                className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
              />

              <span
                className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm ${
                  index === 0 ? 'bg-red-600' : 'bg-gray-900/70'
                }`}
              >
                {index === 0 ? 'Cover' : index + 1}
              </span>

              <button
                type="button"
                onClick={() => removeImage(index)}
                disabled={busy}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-gray-600 shadow-sm backdrop-blur transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                aria-label="Remove image"
                title="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              {index > 0 && (
                <button
                  type="button"
                  onClick={() => makePrimary(index)}
                  disabled={busy}
                  className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-gray-700 shadow-sm backdrop-blur transition hover:text-red-700 disabled:opacity-50"
                >
                  <Star className="h-3 w-3" />
                  Set cover
                </button>
              )}
            </div>
          ))}

          {pendingFiles.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-dashed border-red-200 bg-gray-50 shadow-sm"
            >
              <PendingPreview file={file} />
              <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                New
              </span>
              <button
                type="button"
                onClick={() => removePending(index)}
                disabled={busy}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-gray-600 shadow-sm backdrop-blur transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                aria-label="Remove image"
                title="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => makePendingPrimary(index)}
                  disabled={busy}
                  className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-gray-700 shadow-sm backdrop-blur transition hover:text-red-700 disabled:opacity-50"
                >
                  <Star className="h-3 w-3" />
                  Set cover
                </button>
              )}
            </div>
          ))}

          {totalImages < MAX_IMAGES && (
            <button
              type="button"
              onClick={openPicker}
              disabled={disabled || busy}
              className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/80 p-3 text-center transition hover:border-red-200 hover:bg-red-50/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="rounded-full bg-white p-2.5 text-gray-500 shadow-sm">
                <Plus className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-semibold text-gray-700">
                Add more
              </span>
              <span className="text-[10px] font-normal text-gray-500">
                {MAX_IMAGES - totalImages} slot
                {MAX_IMAGES - totalImages === 1 ? '' : 's'} left
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
