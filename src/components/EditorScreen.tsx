import React from 'react'
import {
  ArrowLeftRight,
  CheckCircle2,
  Crop,
  Eraser,
  Film,
  Palette,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  DoodleStroke,
  EditorCustomization,
  FramePatternId,
  Language,
  PhotoboothTemplate,
  PhotoTransform,
  PlacedSticker,
  StickerDefinition,
} from '../types'
import {
  CAMERA_FILTERS,
  CUSTOM_FRAME_SWATCHES,
  STICKER_COLLECTION,
} from '../data/templates'
import { COPY } from '../data/i18n'
import { PhotoStrip } from './PhotoStrip'

interface EditorScreenProps {
  lang: Language
  template: PhotoboothTemplate
  poseCount: number
  photos: (string | null)[]
  customization: EditorCustomization
  onSwapPhotos: (idxA: number, idxB: number) => void
  onChangeCustomization: React.Dispatch<React.SetStateAction<EditorCustomization>>
  onResetCustomization: () => void
  onFinish: () => void
}

const DOODLE_COLORS = ['#b52330', '#1e1b19', '#ffffff', '#fea619', '#006c4c', '#7c3aed']
const TEXT_COLORS = ['#1e1b19', '#ffffff', '#b52330', '#ff5a5f', '#fea619', '#006c4c']

export function EditorScreen({
  lang,
  template,
  poseCount,
  photos,
  customization,
  onSwapPhotos,
  onChangeCustomization,
  onResetCustomization,
  onFinish,
}: EditorScreenProps) {
  const t = COPY[lang]
  const bgUploadRef = React.useRef<HTMLInputElement | null>(null)
  const [zoom, setZoom] = React.useState(100)
  const [selectedStickerId, setSelectedStickerId] = React.useState<string | null>(null)
  const [doodleMode, setDoodleMode] = React.useState(false)
  const [doodleColor, setDoodleColor] = React.useState('#b52330')

  // Pose swap state
  const [swapMode, setSwapMode] = React.useState(false)
  const [swapFirstSlot, setSwapFirstSlot] = React.useState<number | null>(null)

  // Selected photo slot for Zoom / Pan / Rotate editing
  const [selectedPhotoIdx, setSelectedPhotoIdx] = React.useState<number | null>(0)

  const defaultPhotoTransform: PhotoTransform = {
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
  }

  const activePhotoTransform: PhotoTransform =
    selectedPhotoIdx !== null
      ? customization.photoTransforms?.[selectedPhotoIdx] ?? defaultPhotoTransform
      : defaultPhotoTransform

  const updateSelectedPhotoTransform = (patch: Partial<PhotoTransform>) => {
    if (selectedPhotoIdx === null) return
    onChangeCustomization((prev) => {
      const current = prev.photoTransforms?.[selectedPhotoIdx] ?? defaultPhotoTransform
      return {
        ...prev,
        photoTransforms: {
          ...(prev.photoTransforms ?? {}),
          [selectedPhotoIdx]: { ...current, ...patch },
        },
      }
    })
  }

  const resetSelectedPhotoTransform = () => {
    if (selectedPhotoIdx === null) return
    updateSelectedPhotoTransform(defaultPhotoTransform)
  }

  // Custom Text Sticker creator
  const [customText, setCustomText] = React.useState('')
  const [customTextFont, setCustomTextFont] = React.useState<'display' | 'serif' | 'hand' | 'mono'>(
    'hand',
  )
  const [customTextColor, setCustomTextColor] = React.useState('#1e1b19')

  const selectedSticker =
    customization.stickers.find((s) => s.id === selectedStickerId) ?? null

  const patternOptions: {
    id: Exclude<FramePatternId, 'custom-image'>
    label: string
    previewClass: string
    previewStyle?: React.CSSProperties
  }[] = [
    {
      id: 'solid',
      label: lang === 'id' ? 'Asli' : 'Original',
      previewClass: template.patternClass ?? '',
      previewStyle: template.imageTemplateUrl
        ? {
            backgroundImage: `url(${template.imageTemplateUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
        : {
            backgroundColor: template.bgColor,
            backgroundImage: template.bgGradient,
          },
    },
    { id: 'gingham', label: t.editor.patterns.gingham, previewClass: 'pattern-gingham' },
    { id: 'holographic', label: t.editor.patterns.holographic, previewClass: 'pattern-holographic' },
    { id: 'marble', label: t.editor.patterns.marble, previewClass: 'pattern-marble' },
    {
      id: 'classic-black',
      label: t.editor.patterns['classic-black'],
      previewClass: '',
      previewStyle: { backgroundColor: '#191716' },
    },
  ]

  const handleAddSticker = (def: StickerDefinition) => {
    setDoodleMode(false)
    setSwapMode(false)
    setSwapFirstSlot(null)
    const offset = (customization.stickers.length % 5) * 6
    const newSticker: PlacedSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      stickerId: def.id,
      kind: 'emoji',
      emoji: def.emoji,
      label: def.label[lang],
      x: Math.min(82, 22 + offset * 2),
      y: Math.min(82, 16 + offset * 2),
      size: 48,
      rotation: 0,
    }
    onChangeCustomization((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newSticker],
    }))
    setSelectedStickerId(newSticker.id)
  }

  const handleAddTextSticker = () => {
    const trimmed = customText.trim()
    if (!trimmed) return
    setDoodleMode(false)
    setSwapMode(false)
    setSwapFirstSlot(null)
    const newSticker: PlacedSticker = {
      id: `txt-${Date.now()}`,
      stickerId: 'custom-text',
      kind: 'text',
      emoji: 'T',
      text: trimmed,
      textColor: customTextColor,
      textFont: customTextFont,
      label: trimmed,
      x: 50,
      y: 50,
      size: 46,
      rotation: -4,
    }
    onChangeCustomization((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newSticker],
    }))
    setSelectedStickerId(newSticker.id)
    setCustomText('')
  }

  const handleSlotClick = (slotIdx: number) => {
    if (swapMode) {
      if (swapFirstSlot === null) {
        setSwapFirstSlot(slotIdx)
      } else if (swapFirstSlot === slotIdx) {
        setSwapFirstSlot(null)
      } else {
        onSwapPhotos(swapFirstSlot, slotIdx)
        setSwapFirstSlot(null)
      }
      return
    }
    setSelectedStickerId(null)
    setSelectedPhotoIdx(slotIdx)
  }

  const handleMoveSticker = (id: string, x: number, y: number) => {
    onChangeCustomization((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => (s.id === id ? { ...s, x, y } : s)),
    }))
  }

  const handleUpdateSelectedSticker = (patch: Partial<PlacedSticker>) => {
    if (!selectedStickerId) return
    onChangeCustomization((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === selectedStickerId ? { ...s, ...patch } : s,
      ),
    }))
  }

  const handleDeleteSelectedSticker = () => {
    if (!selectedStickerId) return
    onChangeCustomization((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== selectedStickerId),
    }))
    setSelectedStickerId(null)
  }

  const handleAddDoodle = (stroke: DoodleStroke) => {
    onChangeCustomization((prev) => ({
      ...prev,
      doodles: [...prev.doodles, stroke],
    }))
  }

  const handleUploadBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCustomization((prev) => ({
          ...prev,
          pattern: 'custom-image',
          customBgDataUrl: reader.result as string,
        }))
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Canvas Preview (7 cols) */}
        <section className="studio-card flex flex-col justify-between rounded-[22px] p-5 sm:p-6 lg:col-span-7">
          {/* Top Canvas Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                {t.editor.canvasTitle} {poseCount}-Cut
              </h1>
              <p className="text-xs text-[#6b5452] dark:text-[#a89590]">
                {swapMode
                  ? lang === 'id'
                    ? swapFirstSlot === null
                      ? 'Mode Tukar Aktif: Klik foto pertama yang ingin ditukar'
                      : `Foto #${swapFirstSlot + 1} dipilih — sekarang klik foto tujuan!`
                    : swapFirstSlot === null
                      ? 'Swap Mode: Click the first photo to swap'
                      : `Photo #${swapFirstSlot + 1} selected — click target photo!`
                  : t.editor.canvasSub}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setSwapMode((s) => !s)
                  setSwapFirstSlot(null)
                  setDoodleMode(false)
                  setSelectedStickerId(null)
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  swapMode
                    ? 'bg-[#b52330] text-white shadow-sm'
                    : 'border border-[#e2bebc]/70 bg-[#faf2ee] text-[#5a403f] hover:border-[#ff5a5f] dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#cfc0bc]'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>{lang === 'id' ? 'Tukar Posisi Foto' : 'Swap Poses'}</span>
              </button>

              <div className="flex items-center gap-1 rounded-xl border border-[#e2bebc]/70 bg-[#faf2ee] px-2 py-1 dark:border-[#362d2a] dark:bg-[#241f1d]">
                <button
                  onClick={() => setZoom((z) => Math.max(70, z - 10))}
                  className="rounded-lg p-1 text-[#5a403f] hover:bg-white dark:text-[#cfc0bc] dark:hover:bg-[#332b28]"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[42px] text-center font-mono text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {zoom}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(130, z + 10))}
                  className="rounded-lg p-1 text-[#5a403f] hover:bg-white dark:text-[#cfc0bc] dark:hover:bg-[#332b28]"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Center Preview Stage */}
          <div className="flex min-h-[340px] items-center justify-center overflow-auto rounded-2xl bg-[#faf2ee] p-4 sm:min-h-[540px] sm:p-6 dark:bg-[#141110]">
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'center center',
              }}
              className={`transition-transform duration-150 ${
                template.layout === 'grid-2x2' || poseCount === 6
                  ? 'w-[250px] sm:w-[340px]'
                  : 'w-[210px] sm:w-[285px]'
              }`}
            >
              <PhotoStrip
                template={template}
                poseCount={poseCount}
                photos={photos}
                customization={customization}
                interactive={!swapMode}
                selectedStickerId={selectedStickerId}
                onSelectSticker={setSelectedStickerId}
                onMoveSticker={handleMoveSticker}
                doodleMode={doodleMode}
                doodleColor={doodleColor}
                onAddDoodleStroke={handleAddDoodle}
                selectedSlotIndex={swapMode ? swapFirstSlot : selectedPhotoIdx}
                onSlotClick={handleSlotClick}
              />
            </div>
          </div>

          {/* Bottom Resolution & Reset Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2bebc]/40 pt-4 text-xs dark:border-[#2e2623]">
            <div className="flex items-center gap-2 font-medium text-[#5a403f] dark:text-[#b8a5a0]">
              <span className="h-2 w-2 rounded-full bg-[#00a879]" />
              <span>{t.editor.resolution}</span>
            </div>
            <button
              onClick={() => {
                setSelectedStickerId(null)
                setDoodleMode(false)
                setSwapMode(false)
                setSwapFirstSlot(null)
                onResetCustomization()
              }}
              className="inline-flex items-center gap-1.5 font-bold text-[#b52330] transition hover:underline dark:text-[#ff8a8e]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.editor.reset}</span>
            </button>
          </div>
        </section>

        {/* Right: Studio Kustomisasi Panel (5 cols) */}
        <aside className="studio-card flex flex-col gap-5 rounded-[22px] p-5 sm:p-6 lg:col-span-5">
          {/* Header + Primary Finish CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2bebc]/45 pb-4 dark:border-[#2e2623]">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                {t.editor.studioTitle}
              </h2>
              <p className="text-xs text-[#6b5452] dark:text-[#a89590]">{t.editor.studioSub}</p>
            </div>
            <button
              onClick={onFinish}
              className="btn-studio-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-bold"
            >
              <span>{t.editor.finishBtn}</span>
              <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>

          {/* 0. Atur Ukuran, Posisi & Putar Foto di Dalam Bingkai */}
          <div className="rounded-2xl border border-[#ff5a5f]/35 bg-[#fff5f5]/75 p-4 dark:border-[#ff5a5f]/30 dark:bg-[#28191a]/80">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                <Crop className="h-4 w-4 text-[#b52330] dark:text-[#ff787c]" />
                <span>
                  {lang === 'id' ? 'Atur Ukuran, Posisi & Putar Foto' : 'Adjust Photo Zoom, Pan & Rotate'}
                </span>
              </div>
              {selectedPhotoIdx !== null && (
                <button
                  onClick={resetSelectedPhotoTransform}
                  className="text-[11px] font-bold text-[#b52330] hover:underline dark:text-[#ff8a8e]"
                >
                  {lang === 'id' ? 'Reset Foto' : 'Reset'}
                </button>
              )}
            </div>

            {/* Quick Slot Selector Pills */}
            <div className="mb-3 flex flex-wrap gap-1.5">
              {Array.from({ length: poseCount }, (_, idx) => {
                const active = selectedPhotoIdx === idx
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedPhotoIdx(idx)
                      setSelectedStickerId(null)
                      setDoodleMode(false)
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-[#b52330] text-white shadow-sm'
                        : 'bg-white text-[#5a403f] hover:bg-[#ffdad8]/60 dark:bg-[#1d1917] dark:text-[#cfc0bc]'
                    }`}
                  >
                    {lang === 'id' ? `Foto ${idx + 1}` : `Photo ${idx + 1}`}
                  </button>
                )
              })}
            </div>

            {selectedPhotoIdx !== null && (
              <div className="space-y-2.5">
                {/* Zoom */}
                <div>
                  <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                    <span>{lang === 'id' ? 'Ukuran / Zoom Foto' : 'Photo Zoom'}</span>
                    <span className="font-mono">{Math.round(activePhotoTransform.zoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={2.4}
                    step={0.05}
                    value={activePhotoTransform.zoom}
                    onChange={(e) =>
                      updateSelectedPhotoTransform({ zoom: Number(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>

                {/* Pan X & Pan Y */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                      <span>{lang === 'id' ? 'Geser Kiri/Kanan' : 'Pan X'}</span>
                      <span className="font-mono">{activePhotoTransform.offsetX}%</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={activePhotoTransform.offsetX}
                      onChange={(e) =>
                        updateSelectedPhotoTransform({ offsetX: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                      <span>{lang === 'id' ? 'Geser Atas/Bawah' : 'Pan Y'}</span>
                      <span className="font-mono">{activePhotoTransform.offsetY}%</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={activePhotoTransform.offsetY}
                      onChange={(e) =>
                        updateSelectedPhotoTransform({ offsetY: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Quick Rotate 90° + Fine Rotate */}
                <div className="flex items-center gap-2.5 pt-0.5">
                  <button
                    onClick={() => {
                      const nextRot = ((activePhotoTransform.rotation + 90 + 180) % 360) - 180
                      updateSelectedPhotoTransform({ rotation: nextRot })
                    }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1e1b19] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#332e2b] dark:bg-[#ff5a5f]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>{lang === 'id' ? 'Putar 90°' : 'Rotate 90°'}</span>
                  </button>
                  <div className="flex-1">
                    <div className="mb-0.5 flex justify-between text-[10px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                      <span>{lang === 'id' ? 'Putar Bebas' : 'Angle'}</span>
                      <span className="font-mono">{activePhotoTransform.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={activePhotoTransform.rotation}
                      onChange={(e) =>
                        updateSelectedPhotoTransform({ rotation: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 1. Frame Color & Pattern */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                <Palette className="h-4 w-4 text-[#b52330] dark:text-[#ff787c]" />
                <span>{t.editor.frameSection}</span>
              </div>
              <span className="text-[11px] font-semibold text-[#8e706f]">{t.editor.choices}</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {patternOptions.map((opt) => {
                const active =
                  customization.pattern === opt.id &&
                  (opt.id !== 'solid' || !customization.customColor)
                return (
                  <button
                    key={opt.id}
                    onClick={() =>
                      onChangeCustomization((prev) => ({
                        ...prev,
                        pattern: opt.id,
                        customColor: null,
                      }))
                    }
                    className={`flex flex-col items-center rounded-xl border p-1.5 transition ${
                      active
                        ? 'border-[#ff5a5f] bg-[#fff5f5] ring-1 ring-[#ff5a5f] dark:bg-[#331a1c]'
                        : 'border-[#e2bebc]/60 bg-[#faf2ee] hover:border-[#b52330]/40 dark:border-[#362d2a] dark:bg-[#241f1d]'
                    }`}
                  >
                    <div
                      style={opt.previewStyle}
                      className={`mb-1.5 h-9 w-full rounded-lg border border-black/10 ${opt.previewClass}`}
                    />
                    <span className="line-clamp-1 text-[10px] font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                      {opt.label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Custom Color Swatches */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5a403f] dark:text-[#c7b3ae]">
                {t.editor.customColor}
              </span>
              <div className="flex items-center gap-2">
                {CUSTOM_FRAME_SWATCHES.map((sw) => {
                  const isActive =
                    customization.pattern === 'solid' && customization.customColor === sw.color
                  return (
                    <button
                      key={sw.id}
                      title={sw.label}
                      onClick={() =>
                        onChangeCustomization((prev) => ({
                          ...prev,
                          pattern: 'solid',
                          customColor: sw.color,
                        }))
                      }
                      style={{ backgroundColor: sw.color }}
                      className={`h-6 w-6 rounded-full border border-black/15 transition-transform hover:scale-110 ${
                        isActive ? 'ring-2 ring-[#ff5a5f] ring-offset-2' : ''
                      }`}
                    />
                  )
                })}
              </div>
            </div>

            <input
              ref={bgUploadRef}
              type="file"
              accept="image/*"
              onChange={handleUploadBg}
              className="hidden"
            />
            <button
              onClick={() => bgUploadRef.current?.click()}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2 text-xs font-bold transition ${
                customization.pattern === 'custom-image' && customization.customBgDataUrl
                  ? 'border-[#00a879] bg-[#c9f7e4]/40 text-[#005139] dark:border-[#00a879] dark:bg-[#0f3f2f]/60 dark:text-[#78fac4]'
                  : 'border-[#e2bebc] bg-[#faf2ee]/70 text-[#5a403f] hover:border-[#ff5a5f] hover:bg-[#fff5f5] dark:border-[#3c322f] dark:bg-[#241f1d] dark:text-[#cfc0bc]'
              }`}
            >
              <Upload className="h-3.5 w-3.5 text-[#b52330] dark:text-[#ff8a8e]" />
              <span>
                {customization.pattern === 'custom-image' && customization.customBgDataUrl
                  ? lang === 'id'
                    ? 'Background Kustom Aktif ✓ (Klik untuk ganti)'
                    : 'Custom Background Active ✓ (Click to replace)'
                  : t.editor.uploadBg}
              </span>
            </button>
          </div>

          {/* 2. Filter & Analog Optical FX */}
          <div className="border-t border-[#e2bebc]/45 pt-4 dark:border-[#2e2623]">
            <div className="mb-2.5 flex items-center gap-2 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
              <Wand2 className="h-4 w-4 text-[#b52330] dark:text-[#ff787c]" />
              <span>{lang === 'id' ? '2. Filter Warna & Efek Analog' : '2. Color Filters & Analog FX'}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAMERA_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() =>
                    onChangeCustomization((prev) => ({ ...prev, filterOverride: f.id }))
                  }
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    customization.filterOverride === f.id
                      ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                      : 'bg-[#f4ece8] text-[#5a403f] hover:bg-[#e9e1dd] dark:bg-[#2a2320] dark:text-[#cfc0bc]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <Film className="h-3.5 w-3.5 text-[#855300] dark:text-[#ffc66e]" />
              {(
                [
                  { key: 'filmGrain', label: '35mm Grain' },
                  { key: 'dateStamp', label: "Date Stamp '26" },
                  { key: 'vignette', label: 'Soft Vignette' },
                ] as const
              ).map((fx) => {
                const on = customization.analogEffects[fx.key]
                return (
                  <button
                    key={fx.key}
                    onClick={() =>
                      onChangeCustomization((prev) => ({
                        ...prev,
                        analogEffects: { ...prev.analogEffects, [fx.key]: !on },
                      }))
                    }
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      on
                        ? 'bg-[#fea619] text-[#2a1700]'
                        : 'bg-[#f4ece8] text-[#5a403f] dark:bg-[#2a2320] dark:text-[#cfc0bc]'
                    }`}
                  >
                    {fx.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Stickers, Text Stickers & Doodle Pen */}
          <div className="border-t border-[#e2bebc]/45 pt-4 dark:border-[#2e2623]">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                <Sparkles className="h-4 w-4 text-[#b52330] dark:text-[#ff787c]" />
                <span>{lang === 'id' ? '3. Stiker, Teks Bebas & Doodle' : '3. Stickers, Text & Doodle'}</span>
              </div>
              <span className="text-[10px] text-[#8e706f]">{t.editor.stickerHint}</span>
            </div>

            {/* Custom Text Sticker Input */}
            <div className="mb-3 rounded-xl border border-[#e2bebc]/60 bg-[#faf2ee]/70 p-2.5 dark:border-[#362d2a] dark:bg-[#241f1d]">
              <div className="flex gap-1.5">
                <input
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTextSticker()}
                  placeholder={lang === 'id' ? 'Ketik teks stiker (mis: Bestie Trip!)' : 'Type custom text sticker...'}
                  className="min-w-0 flex-1 rounded-lg border border-[#e2bebc] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1e1b19] focus:border-[#ff5a5f] focus:outline-none dark:border-[#3a302d] dark:bg-[#1d1917] dark:text-[#f7efeb]"
                />
                <button
                  onClick={handleAddTextSticker}
                  disabled={!customText.trim()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#ff5a5f] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#e5484d] disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{lang === 'id' ? 'Tempel' : 'Add'}</span>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1">
                  {(
                    [
                      { id: 'hand', label: 'Hand' },
                      { id: 'display', label: 'Sans' },
                      { id: 'serif', label: 'Serif' },
                      { id: 'mono', label: 'Mono' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setCustomTextFont(f.id)}
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        customTextFont === f.id
                          ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                          : 'bg-white text-[#5a403f] dark:bg-[#1d1917] dark:text-[#cfc0bc]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {TEXT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCustomTextColor(c)}
                      style={{ backgroundColor: c }}
                      className={`h-4 w-4 rounded-full border border-black/20 ${
                        customTextColor === c ? 'ring-2 ring-[#ff5a5f] ring-offset-1' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Doodle Pen Toggle */}
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setDoodleMode((d) => !d)
                  setSwapMode(false)
                  setSelectedStickerId(null)
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  doodleMode
                    ? 'bg-[#b52330] text-white shadow-sm'
                    : 'border border-[#e2bebc] bg-[#faf2ee] text-[#1e1b19] hover:border-[#ff5a5f] dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#f7efeb]'
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>{doodleMode ? t.editor.doodleActive : t.editor.doodleBtn}</span>
              </button>

              {customization.doodles.length > 0 && (
                <button
                  onClick={() =>
                    onChangeCustomization((prev) => ({ ...prev, doodles: [] }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#e2bebc] px-2.5 py-1.5 text-[11px] font-semibold text-[#5a403f] hover:bg-[#faf2ee] dark:border-[#362d2a] dark:text-[#cfc0bc]"
                >
                  <Eraser className="h-3 w-3" />
                  <span>{t.editor.clearDoodle}</span>
                </button>
              )}
            </div>

            {doodleMode && (
              <div className="mb-2.5 flex items-center gap-2 rounded-xl bg-[#faf2ee] p-2 dark:bg-[#241f1d]">
                <span className="text-[11px] font-semibold text-[#5a403f] dark:text-[#c7b3ae]">
                  Warna Pena:
                </span>
                {DOODLE_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setDoodleColor(c)}
                    style={{ backgroundColor: c }}
                    className={`h-5 w-5 rounded-full border border-black/20 ${
                      doodleColor === c ? 'ring-2 ring-[#ff5a5f] ring-offset-1' : ''
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Emoji Sticker Chips */}
            <div className="flex flex-wrap gap-1.5">
              {STICKER_COLLECTION.map((stk) => (
                <button
                  key={stk.id}
                  onClick={() => handleAddSticker(stk)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2bebc]/65 bg-[#faf2ee] px-2.5 py-1 text-xs font-semibold text-[#1e1b19] transition hover:border-[#ff5a5f] hover:bg-[#fff5f5] active:scale-95 dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#f7efeb] dark:hover:border-[#ff5a5f]"
                >
                  <span className="text-sm leading-none">{stk.emoji}</span>
                  <span>{stk.label[lang]}</span>
                </button>
              ))}
            </div>

            {/* Selected Sticker Controls */}
            {selectedSticker && (
              <div className="mt-3.5 rounded-xl border border-[#ff5a5f]/50 bg-[#fff5f5] p-3.5 dark:border-[#ff5a5f]/40 dark:bg-[#2c1a1b]">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    <Sliders className="h-3.5 w-3.5 text-[#b52330]" />
                    <span>
                      {t.editor.selectedSticker}:{' '}
                      {selectedSticker.kind === 'text' ? `"${selectedSticker.text}"` : selectedSticker.emoji}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#ffdad8] px-2 py-0.5 text-[10px] font-bold text-[#92001b]">
                    {t.editor.active}
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                      <span>{t.editor.stickerSize}</span>
                      <span>{selectedSticker.size} px</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={110}
                      value={selectedSticker.size}
                      onChange={(e) =>
                        handleUpdateSelectedSticker({ size: Number(e.target.value) })
                      }
                      className="w-full accent-[#ff5a5f]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#5a403f] dark:text-[#d8c3be]">
                      <span>{t.editor.stickerRotate}</span>
                      <span>{selectedSticker.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedSticker.rotation}
                      onChange={(e) =>
                        handleUpdateSelectedSticker({ rotation: Number(e.target.value) })
                      }
                      className="w-full accent-[#ff5a5f]"
                    />
                  </div>
                  <button
                    onClick={handleDeleteSelectedSticker}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#b52330]/10 px-3 py-1.5 text-xs font-bold text-[#b52330] transition hover:bg-[#b52330]/20 dark:text-[#ff8a8e]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.editor.deleteSticker}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4. Custom Footer Caption & Date */}
          <div className="border-t border-[#e2bebc]/45 pt-4 dark:border-[#2e2623]">
            <div className="mb-2 flex items-center gap-2 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
              <Type className="h-4 w-4 text-[#b52330] dark:text-[#ff787c]" />
              <span>{lang === 'id' ? '4. Teks & Tanggal Bawah' : '4. Footer Text & Date'}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={customization.footerTitle}
                onChange={(e) =>
                  onChangeCustomization((prev) => ({ ...prev, footerTitle: e.target.value }))
                }
                placeholder={template.footerLeft}
                className="w-full rounded-lg border border-[#e2bebc] bg-white px-3 py-2 text-xs font-medium text-[#1e1b19] focus:border-[#ff5a5f] focus:outline-none dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
              />
              <input
                type="text"
                value={customization.footerDate}
                onChange={(e) =>
                  onChangeCustomization((prev) => ({ ...prev, footerDate: e.target.value }))
                }
                placeholder={template.footerRight}
                className="w-full rounded-lg border border-[#e2bebc] bg-white px-3 py-2 text-xs font-medium text-[#1e1b19] focus:border-[#ff5a5f] focus:outline-none dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
              />
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
