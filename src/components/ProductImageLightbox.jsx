import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { optimizedImage } from '../lib/images'

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.5

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function ProductImageLightbox({
  images,
  index,
  open,
  onClose,
  onIndexChange,
  productName,
}) {
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const stageRef = useRef(null)
  const imageRef = useRef(null)
  const panRef = useRef(null)
  const swipeRef = useRef(null)
  const count = images.length
  const currentImage = images[index]

  const clampOffset = useCallback((x, y, nextZoom) => {
    const stage = stageRef.current
    const image = imageRef.current
    if (!stage || !image || nextZoom <= 1) return { x: 0, y: 0 }

    const maxX = Math.max(0, (image.offsetWidth * nextZoom - stage.clientWidth) / 2)
    const maxY = Math.max(0, (image.offsetHeight * nextZoom - stage.clientHeight) / 2)
    return { x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) }
  }, [])

  const resetView = useCallback(() => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
    setDragging(false)
  }, [])

  const goTo = useCallback(
    (nextIndex) => {
      if (!count) return
      resetView()
      onIndexChange(((nextIndex % count) + count) % count)
    },
    [count, onIndexChange, resetView]
  )

  const adjustZoom = useCallback(
    (delta) => {
      const next = clamp(Number((zoom + delta).toFixed(2)), MIN_ZOOM, MAX_ZOOM)
      setZoom(next)
      setOffset((current) => clampOffset(current.x, current.y, next))
    },
    [clampOffset, zoom]
  )

  const toggleZoom = useCallback(() => {
    if (zoom > MIN_ZOOM) resetView()
    else {
      setZoom(2)
      setOffset({ x: 0, y: 0 })
    }
  }, [resetView, zoom])

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowLeft' && count > 1) {
        event.preventDefault()
        goTo(index - 1)
      } else if (event.key === 'ArrowRight' && count > 1) {
        event.preventDefault()
        goTo(index + 1)
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault()
        adjustZoom(ZOOM_STEP)
      } else if (event.key === '-') {
        event.preventDefault()
        adjustZoom(-ZOOM_STEP)
      } else if (event.key === '0') {
        event.preventDefault()
        resetView()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, index, count, onClose, goTo, adjustZoom, resetView])

  function startPointer(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return

    if (zoom > MIN_ZOOM) {
      panRef.current = {
        x: event.clientX,
        y: event.clientY,
        originX: offset.x,
        originY: offset.y,
      }
      setDragging(true)
      stageRef.current?.setPointerCapture?.(event.pointerId)
    } else {
      swipeRef.current = { x: event.clientX, y: event.clientY }
      if (event.pointerType !== 'mouse') {
        stageRef.current?.setPointerCapture?.(event.pointerId)
      }
    }
  }

  function movePointer(event) {
    const pan = panRef.current
    if (!pan) return

    setOffset(
      clampOffset(
        pan.originX + event.clientX - pan.x,
        pan.originY + event.clientY - pan.y
      )
    )
  }

  function releasePointer(event) {
    if (stageRef.current?.hasPointerCapture?.(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId)
    }
  }

  function endPointer(event) {
    if (panRef.current) {
      panRef.current = null
      setDragging(false)
      releasePointer(event)
      return
    }

    const swipe = swipeRef.current
    swipeRef.current = null
    releasePointer(event)

    if (!swipe || count < 2) return

    const dx = event.clientX - swipe.x
    const dy = event.clientY - swipe.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      goTo(index + (dx < 0 ? 1 : -1))
    }
  }

  function cancelPointer(event) {
    panRef.current = null
    swipeRef.current = null
    setDragging(false)
    releasePointer(event)
  }

  if (!open || !currentImage) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} image preview`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <p className="truncate text-sm font-semibold text-white/90">{productName}</p>
        <div className="flex shrink-0 items-center gap-3">
          {count > 1 && (
            <span className="text-xs tabular-nums text-white/60">
              {index + 1} / {count}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            aria-label="Close image preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden"
        onPointerDown={startPointer}
        onPointerMove={movePointer}
        onPointerUp={endPointer}
        onPointerCancel={cancelPointer}
      >
        {count > 1 && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => goTo(index - 1)}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          key={currentImage}
          ref={imageRef}
          src={optimizedImage(currentImage, { width: 1800 })}
          alt={`${productName} image ${index + 1}`}
          draggable={false}
          onDoubleClick={toggleZoom}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
          }}
          className={`max-h-full max-w-full select-none object-contain ${
            zoom > MIN_ZOOM
              ? dragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          } ${dragging ? 'transition-none' : 'transition-transform duration-200'}`}
        />

        {count > 1 && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => goTo(index + 1)}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="border-t border-white/10 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-3">
          {count > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto pb-1">
              {images.map((imageUrl, imageIndex) => (
                <button
                  key={imageUrl}
                  type="button"
                  onClick={() => goTo(imageIndex)}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-white/5 transition ${
                    imageIndex === index
                      ? 'border-red-500 ring-2 ring-red-500/30'
                      : 'border-white/10 hover:border-white/40'
                  }`}
                  aria-label={`View image ${imageIndex + 1}`}
                >
                  <img
                    src={optimizedImage(imageUrl, { width: 120 })}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-1"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => adjustZoom(-ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
              Zoom out
            </button>
            <span className="min-w-14 text-center text-xs tabular-nums text-white/70">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => adjustZoom(ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
              Zoom in
            </button>
            <button
              type="button"
              onClick={resetView}
              disabled={zoom === MIN_ZOOM && offset.x === 0 && offset.y === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <p className="hidden text-center text-[11px] text-white/40 sm:block">
            Drag to pan when zoomed. Use arrow keys to browse, +/- to zoom, Esc to close.
          </p>
        </div>
      </div>
    </div>,
    document.body
  )
}
