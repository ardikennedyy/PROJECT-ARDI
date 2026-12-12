import React from 'react'
import { Camera } from 'lucide-react'
import {
  AnalogEffects,
  CameraFilterId,
  DoodleStroke,
  EditorCustomization,
  PhotoboothTemplate,
  PlacedSticker,
} from '../types'
import { CAMERA_FILTERS } from '../data/templates'
import { TemplateDecorations } from './TemplateDecorations'

interface PhotoStripProps {
  template: PhotoboothTemplate
  poseCount: number
  photos: (string | null)[]
  activeCaptureIndex?: number
  customization?: EditorCustomization
  filterId?: CameraFilterId
  analogEffects?: AnalogEffects
  compact?: boolean
  interactive?: boolean
  selectedStickerId?: string | null
  onSelectSticker?: (id: string | null) => void
  onMoveSticker?: (id: string, x: number, y: number) => void
  doodleMode?: boolean
  doodleColor?: string
  onAddDoodleStroke?: (stroke: DoodleStroke) => void
  stripRef?: React.RefObject<HTMLDivElement | null>
  emptyLabel?: string
  capturingLabel?: string
  selectedSlotIndex?: number | null
  onSlotClick?: (index: number) => void
}

export function PhotoStrip({
  template,
  poseCount,
  photos,
  activeCaptureIndex,
  customization,
  filterId,
  analogEffects,
  compact = false,
  interactive = false,
  selectedStickerId,
  onSelectSticker,
  onMoveSticker,
  doodleMode = false,
  doodleColor = '#b52330',
  onAddDoodleStroke,
  stripRef,
  emptyLabel = 'Foto',
  capturingLabel = 'Sedang Diambil...',
  selectedSlotIndex,
  onSlotClick,
}: PhotoStripProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [activeStroke, setActiveStroke] = React.useState<DoodleStroke | null>(null)

  const setMergedRef = (el: HTMLDivElement | null) => {
    containerRef.current = el
    if (stripRef) {
      ;(stripRef as React.MutableRefObject<HTMLDivElement | null>).current = el
    }
  }

  const effectiveFilterId = customization?.filterOverride ?? filterId ?? 'natural'
  const effectiveAnalog: AnalogEffects = customization?.analogEffects ??
    analogEffects ?? { filmGrain: false, dateStamp: false, vignette: false }
  const cssFilter =
    CAMERA_FILTERS.find((f) => f.id === effectiveFilterId)?.cssFilter ?? 'none'

  const now = new Date()
  const stampText = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`

  const isGrid =
    (template.layout === 'grid-2x2' && poseCount === 4) ||
    poseCount === 6 ||
    (template.layout === 'strip-2' && poseCount === 2 && template.specialStyle === 'wedding-gold') ||
    (template.layout === 'strip-2' && poseCount === 2 && template.specialStyle === 'newspaper')

  const effectivePattern = customization?.pattern ?? 'solid'
  const effectiveBgColor =
    effectivePattern === 'classic-black'
      ? '#191716'
      : customization?.customColor ?? template.bgColor

  const effectiveTextColor =
    effectivePattern === 'classic-black'
      ? '#f5f0eb'
      : customization?.customColor === '#1b1918'
        ? '#f5f0eb'
        : effectivePattern === 'gingham' || effectivePattern === 'holographic' || effectivePattern === 'marble'
          ? '#3a2b2a'
          : template.textColor

  const patternClass =
    effectivePattern === 'gingham'
      ? 'pattern-gingham'
      : effectivePattern === 'holographic'
        ? 'pattern-holographic'
        : effectivePattern === 'marble'
          ? 'pattern-marble'
          : effectivePattern === 'solid' && !customization?.customColor
            ? template.patternClass ?? ''
            : ''

  const bgStyle: React.CSSProperties = {
    backgroundColor: effectiveBgColor,
    borderColor: effectivePattern === 'classic-black' ? '#332e2b' : template.borderColor,
    color: effectiveTextColor,
  }

  if (effectivePattern === 'custom-image' && customization?.customBgDataUrl) {
    bgStyle.backgroundImage = `url(${customization.customBgDataUrl})`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
  } else if (effectivePattern === 'solid' && !customization?.customColor && template.bgGradient) {
    bgStyle.backgroundImage = template.bgGradient
  }

  const getRelativePos = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return { x: 50, y: 50 }
    const x = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100))
    const y = Math.max(2, Math.min(98, ((clientY - rect.top) / rect.height) * 100))
    return { x, y }
  }

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    if (doodleMode) {
      e.currentTarget.setPointerCapture(e.pointerId)
      const pt = getRelativePos(e.clientX, e.clientY)
      setActiveStroke({
        id: `stroke-${Date.now()}`,
        color: doodleColor,
        width: 3,
        points: [pt],
      })
      return
    }
    if (e.target === e.currentTarget && onSelectSticker) {
      onSelectSticker(null)
    }
  }

  const handlePointerMoveCanvas = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    if (doodleMode && activeStroke) {
      const pt = getRelativePos(e.clientX, e.clientY)
      setActiveStroke((prev) =>
        prev ? { ...prev, points: [...prev.points, pt] } : null,
      )
      return
    }
    if (draggingId && onMoveSticker) {
      const pt = getRelativePos(e.clientX, e.clientY)
      onMoveSticker(draggingId, pt.x, pt.y)
    }
  }

  const handlePointerUpCanvas = () => {
    if (doodleMode && activeStroke) {
      if (activeStroke.points.length > 1 && onAddDoodleStroke) {
        onAddDoodleStroke(activeStroke)
      }
      setActiveStroke(null)
    }
    if (draggingId) {
      setDraggingId(null)
    }
  }

  const getPhotoTransformStyle = (idx: number): React.CSSProperties => {
    const tr = customization?.photoTransforms?.[idx]
    if (!tr) return { filter: cssFilter }
    return {
      filter: cssFilter,
      transform: `translate(${tr.offsetX}%, ${tr.offsetY}%) scale(${tr.zoom}) rotate(${tr.rotation}deg)`,
      transformOrigin: 'center center',
    }
  }

  const slots = Array.from({ length: poseCount }, (_, idx) => photos[idx] ?? null)
  const footerLeft = customization?.footerTitle || template.footerLeft
  const footerRight = customization?.footerDate || template.footerRight

  const isKodak =
    template.specialStyle === 'kodak-sprocket' &&
    effectivePattern === 'solid' &&
    !customization?.customColor
  const isWedding = template.specialStyle === 'wedding-gold'
  const isNewspaper = template.specialStyle === 'newspaper'
  const isDenim =
    template.specialStyle === 'denim-stitch' &&
    effectivePattern === 'solid' &&
    !customization?.customColor
  const isY2k =
    template.specialStyle === 'y2k-chrome' &&
    effectivePattern === 'solid' &&
    !customization?.customColor
  const isOverriddenPattern =
    effectivePattern !== 'solid' || Boolean(customization?.customColor)
  const useImageTemplate =
    Boolean(template.imageTemplateUrl && template.imageSlots && template.imageSlots.length > 0) &&
    !isOverriddenPattern

  const allStrokes = [...(customization?.doodles ?? []), ...(activeStroke ? [activeStroke] : [])]

  return (
    <div
      ref={setMergedRef}
      onPointerDown={handlePointerDownCanvas}
      onPointerMove={handlePointerMoveCanvas}
      onPointerUp={handlePointerUpCanvas}
      onPointerLeave={handlePointerUpCanvas}
      style={useImageTemplate ? { backgroundColor: template.bgColor } : bgStyle}
      className={`photo-print-shadow relative select-none overflow-hidden border transition-all ${
        useImageTemplate ? 'aspect-[1/3] border-black/10' : patternClass
      } ${compact ? 'w-full rounded-[3px]' : 'w-full rounded-[4px]'} ${
        doodleMode ? 'cursor-crosshair touch-none' : ''
      }`}
    >
      {useImageTemplate && template.imageTemplateUrl && template.imageSlots ? (
        <>
          {/* Base Canva Template PNG */}
          <img
            src={template.imageTemplateUrl}
            alt={template.name}
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-fill"
          />

          {/* Pixel-Measured Photo Slots */}
          {template.imageSlots.map((slot, idx) => {
            const photo = photos[idx] ?? null
            const isCapturing = activeCaptureIndex === idx && !photo
            const isSlotSelected = selectedSlotIndex === idx
            const scaledRadius = slot.radius ? (compact ? slot.radius * 0.25 : slot.radius * 0.48) : 0
            return (
              <div
                key={idx}
                onClick={(e) => {
                  if (onSlotClick && !doodleMode) {
                    e.stopPropagation()
                    onSlotClick(idx)
                  }
                }}
                style={{
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  width: `${slot.w}%`,
                  height: `${slot.h}%`,
                  borderRadius: `${scaledRadius}px`,
                  transform: slot.rotate ? `rotate(${slot.rotate}deg)` : undefined,
                }}
                className={`absolute z-10 overflow-hidden ${
                  onSlotClick && !doodleMode ? 'cursor-pointer' : ''
                } ${isCapturing || isSlotSelected ? 'ring-2 ring-[#ff5a5f] ring-offset-1' : ''}`}
              >
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={`Pose ${idx + 1}`}
                      draggable={false}
                      style={getPhotoTransformStyle(idx)}
                      className="h-full w-full object-cover transition-transform duration-100"
                    />
                    {effectiveAnalog.vignette && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, transparent 52%, rgba(0,0,0,0.48) 100%)',
                        }}
                      />
                    )}
                    {effectiveAnalog.filmGrain && (
                      <div
                        className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                        style={{
                          backgroundImage:
                            'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.28) 0, rgba(0,0,0,0.28) 2px)',
                          backgroundSize: '5px 5px',
                        }}
                      />
                    )}
                    {effectiveAnalog.dateStamp && (
                      <div
                        className={`pointer-events-none absolute bottom-1.5 right-2 font-mono font-bold tracking-widest text-[#ff9f38] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                          compact ? 'text-[6px]' : 'text-[10px]'
                        }`}
                      >
                        {stampText}
                      </div>
                    )}
                  </>
                ) : !compact ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
                    {isCapturing ? (
                      <>
                        <Camera className="h-5 w-5 text-[#ff5a5f]" />
                        <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-[#b52330]">
                          {capturingLabel}
                        </span>
                      </>
                    ) : (
                      <span className="rounded-full bg-black/15 px-2.5 py-0.5 text-[11px] font-semibold text-black/60 backdrop-blur-[2px]">
                        {emptyLabel} {idx + 1}
                      </span>
                    )}
                  </div>
                ) : null}

                {!compact && activeCaptureIndex !== undefined && (
                  <div
                    className={`absolute left-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      isCapturing
                        ? 'bg-[#ff5a5f] text-white'
                        : photo
                          ? 'bg-[#1e1b19]/80 text-white'
                          : 'bg-black/35 text-white'
                    }`}
                  >
                    {idx + 1}
                  </div>
                )}
              </div>
            )
          })}
        </>
      ) : (
        <>
          {/* Bespoke Artwork for Built-in CSS/SVG Templates */}
          <TemplateDecorations
            template={template}
            compact={compact}
            isOverriddenPattern={isOverriddenPattern}
          />

      {/* Inner Content Wrapper */}
      <div
        className={`relative z-10 flex flex-col ${
          isKodak
            ? compact
              ? 'px-5 py-3'
              : 'px-7 py-4'
            : compact
              ? 'p-2.5'
              : 'p-4'
        }`}
      >
        {/* Optional Template Header */}
        {template.headerText && (
          <div
            className={`mb-2 text-center ${
              isNewspaper
                ? 'border-b-2 border-current pb-1.5'
                : isWedding
                  ? 'pb-1'
                  : 'flex items-center justify-between px-0.5'
            }`}
          >
            {isNewspaper ? (
              <div>
                <div
                  className={`font-serif font-bold tracking-wider ${
                    compact ? 'text-[10px]' : 'text-lg'
                  }`}
                >
                  {template.headerText}
                </div>
                {template.headerSubtext && (
                  <div
                    className={`font-mono uppercase opacity-75 ${
                      compact ? 'text-[6px]' : 'text-[10px]'
                    }`}
                  >
                    {template.headerSubtext}
                  </div>
                )}
              </div>
            ) : isWedding ? (
              <div
                className={`font-serif tracking-[0.2em] uppercase ${
                  compact ? 'text-[8px]' : 'text-sm'
                }`}
              >
                {template.headerText}
              </div>
            ) : (
              <>
                <span
                  className={`font-mono font-bold tracking-wider ${
                    compact ? 'text-[8px]' : 'text-xs'
                  }`}
                >
                  {template.headerText}
                </span>
                {template.headerSubtext && (
                  <span
                    className={`font-mono font-semibold opacity-80 ${
                      compact ? 'text-[8px]' : 'text-xs'
                    }`}
                  >
                    {template.headerSubtext}
                  </span>
                )}
              </>
            )}
          </div>
        )}

        {/* Photo Slots Grid */}
        <div
          className={`grid ${
            isGrid ? 'grid-cols-2' : 'grid-cols-1'
          } ${compact ? 'gap-1.5' : 'gap-2.5'}`}
        >
          {slots.map((photo, idx) => {
            const isCapturing = activeCaptureIndex === idx && !photo
            const isSlotSelected = selectedSlotIndex === idx
            const slotBorderRadius =
              template.slotShape === 'arch'
                ? '9999px 9999px 6px 6px'
                : template.slotShape === 'pill'
                  ? '24px'
                  : `${template.slotRadius}px`
            return (
              <div
                key={idx}
                onClick={(e) => {
                  if (onSlotClick && !doodleMode) {
                    e.stopPropagation()
                    onSlotClick(idx)
                  }
                }}
                style={{
                  backgroundColor: photo ? '#1c1917' : template.slotBg,
                  borderRadius: slotBorderRadius,
                }}
                className={`relative overflow-hidden ${
                  isGrid ? 'aspect-[4/4.2]' : poseCount === 2 ? 'aspect-[4/3.5]' : 'aspect-[4/3.1]'
                } ${onSlotClick && !doodleMode ? 'cursor-pointer' : ''} ${
                  isCapturing || isSlotSelected
                    ? 'ring-2 ring-[#ff5a5f] ring-offset-1'
                    : ''
                }`}
              >
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={`Pose ${idx + 1}`}
                      draggable={false}
                      style={getPhotoTransformStyle(idx)}
                      className="h-full w-full object-cover transition-transform duration-100"
                    />
                    {effectiveAnalog.vignette && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle, transparent 52%, rgba(0,0,0,0.48) 100%)',
                        }}
                      />
                    )}
                    {effectiveAnalog.filmGrain && (
                      <div
                        className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                        style={{
                          backgroundImage:
                            'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.28) 0, rgba(0,0,0,0.28) 2px)',
                          backgroundSize: '5px 5px',
                        }}
                      />
                    )}
                    {effectiveAnalog.dateStamp && (
                      <div
                        className={`pointer-events-none absolute bottom-1.5 right-2 font-mono font-bold tracking-widest text-[#ff9f38] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                          compact ? 'text-[6px]' : 'text-[10px]'
                        }`}
                      >
                        {stampText}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
                    {isCapturing ? (
                      <>
                        <Camera className={`${compact ? 'h-3 w-3' : 'h-5 w-5'} text-[#ff5a5f]`} />
                        <span
                          className={`font-semibold text-[#b52330] ${
                            compact ? 'text-[7px]' : 'text-xs'
                          }`}
                        >
                          {capturingLabel}
                        </span>
                      </>
                    ) : (
                      <span
                        className={`font-medium opacity-55 ${
                          compact ? 'text-[8px]' : 'text-xs'
                        }`}
                      >
                        {compact ? 'img' : `${emptyLabel} ${idx + 1}`}
                      </span>
                    )}
                  </div>
                )}

                {/* Subtle shot index pill on live preview */}
                {!compact && activeCaptureIndex !== undefined && (
                  <div
                    className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      isCapturing
                        ? 'bg-[#ff5a5f] text-white'
                        : photo
                          ? 'bg-[#1e1b19]/80 text-white'
                          : 'bg-black/25 text-white'
                    }`}
                  >
                    {idx + 1}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Footer Caption / Branding */}
        <div
          className={`flex items-center justify-between ${
            compact ? 'mt-2 pt-0.5' : 'mt-3.5 pt-1'
          } ${
            template.specialStyle === 'polaroid-cream' || template.specialStyle === 'scrapbook'
              ? compact
                ? 'pb-1.5 pt-2'
                : 'pb-3 pt-4'
              : ''
          } ${
            isDenim
              ? 'rounded-[3px] border border-[#e8b96a]/70 bg-[#6e4627]/90 px-2 py-1 text-[#f7e3c0] shadow-inner'
              : isY2k
                ? 'rounded-full border border-[#5c4db8]/50 bg-white/75 px-2.5 py-0.5 backdrop-blur-sm'
                : ''
          }`}
        >
          <span
            className={`truncate ${
              template.specialStyle === 'polaroid-cream' || template.specialStyle === 'scrapbook'
                ? `font-hand ${compact ? 'text-[10px]' : 'text-xl'} font-bold`
                : isWedding || isNewspaper
                  ? `font-serif font-semibold ${compact ? 'text-[8px]' : 'text-sm'}`
                  : `font-mono font-bold tracking-wider uppercase ${
                      compact ? 'text-[7px]' : 'text-xs'
                    }`
            }`}
          >
            {footerLeft}
          </span>
          <span
            className={`shrink-0 font-mono opacity-75 ${
              compact ? 'text-[7px]' : 'text-[11px]'
            }`}
          >
            {footerRight}
          </span>
        </div>
      </div>
        </>
      )}

      {/* Doodle SVG Overlay */}
      {allStrokes.length > 0 && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          {allStrokes.map((stroke) => {
            const d = stroke.points
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
              .join(' ')
            return (
              <path
                key={stroke.id}
                d={d}
                fill="none"
                stroke={stroke.color}
                strokeWidth={stroke.width * 0.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          })}
        </svg>
      )}

      {/* Stickers & Text Stickers Overlay */}
      {(customization?.stickers ?? []).map((sticker: PlacedSticker) => {
        const isSelected = interactive && selectedStickerId === sticker.id
        const isText = sticker.kind === 'text'
        const fontClass =
          sticker.textFont === 'serif'
            ? 'font-serif italic'
            : sticker.textFont === 'hand'
              ? 'font-hand'
              : sticker.textFont === 'mono'
                ? 'font-mono uppercase'
                : 'font-display'
        return (
          <div
            key={sticker.id}
            onPointerDown={(e) => {
              if (!interactive || doodleMode) return
              e.stopPropagation()
              onSelectSticker?.(sticker.id)
              setDraggingId(sticker.id)
            }}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              fontSize: `${compact ? sticker.size * 0.45 : isText ? Math.max(14, sticker.size * 0.52) : sticker.size}px`,
              color: isText ? sticker.textColor ?? '#1e1b19' : undefined,
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
            }}
            className={`absolute z-30 whitespace-nowrap leading-none transition-shadow ${
              isText ? `${fontClass} font-bold drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)]` : ''
            } ${
              interactive && !doodleMode ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
            } ${
              isSelected
                ? 'rounded-lg px-1.5 py-0.5 ring-2 ring-[#ff5a5f] ring-offset-2 ring-offset-transparent'
                : ''
            }`}
          >
            {isText ? sticker.text : sticker.emoji}
          </div>
        )
      })}
    </div>
  )
}
