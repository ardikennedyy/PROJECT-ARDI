import React from 'react'
import {
  ArrowLeft,
  Camera,
  Check,
  Columns2,
  Copy,
  Download,
  Film,
  Home,
  Image as ImageIcon,
  Play,
  Printer,
  Smartphone,
  Square,
} from 'lucide-react'
import {
  EditorCustomization,
  Language,
  PhotoboothTemplate,
  StoryBgStyle,
} from '../types'
import { COPY } from '../data/i18n'
import { CAMERA_FILTERS } from '../data/templates'
import {
  exportBoomerangWebM,
  renderIgStoryCanvas,
  renderStripToCanvas,
} from '../utils/canvasExport'
import { PhotoStrip } from './PhotoStrip'

interface ResultScreenProps {
  lang: Language
  template: PhotoboothTemplate
  poseCount: number
  photos: (string | null)[]
  customization: EditorCustomization
  onAutoSaveToAlbum: (dataUrl: string) => void
  onBackToEditor: () => void
  onStartOver: () => void
  onBackToHome: () => void
}

export function ResultScreen({
  lang,
  template,
  poseCount,
  photos,
  customization,
  onAutoSaveToAlbum,
  onBackToEditor,
  onStartOver,
  onBackToHome,
}: ResultScreenProps) {
  const t = COPY[lang]
  const [printMode, setPrintMode] = React.useState<'2-strip' | '1-sheet'>('2-strip')
  const [storyStyle, setStoryStyle] = React.useState<StoryBgStyle>('warm-cream')
  const [isPlayingGif, setIsPlayingGif] = React.useState(false)
  const [gifFrameIdx, setGifFrameIdx] = React.useState(0)
  const [exportingPng, setExportingPng] = React.useState(false)
  const [exportingStory, setExportingStory] = React.useState(false)
  const [exportingGif, setExportingGif] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [renderedPngUrl, setRenderedPngUrl] = React.useState<string | null>(null)
  const [savedToAlbum, setSavedToAlbum] = React.useState(false)
  const savedOnceRef = React.useRef(false)

  const shareLink = React.useMemo(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      return window.location.origin.replace(/^https?:\/\//, '')
    }
    return 'kilatstudio.netlify.app'
  }, [])

  const validPhotos = React.useMemo(
    () => photos.filter((p): p is string => Boolean(p)),
    [photos],
  )

  const activeFilterCss =
    CAMERA_FILTERS.find((f) => f.id === customization.filterOverride)?.cssFilter ?? 'none'

  // Pre-render HD PNG for crisp printing, instant download & compact JPEG auto-save to My Album
  React.useEffect(() => {
    let mounted = true
    renderStripToCanvas(template, poseCount, photos, customization)
      .then((canvas) => {
        if (mounted) {
          const url = canvas.toDataURL('image/png')
          setRenderedPngUrl(url)
          if (!savedOnceRef.current && validPhotos.length > 0) {
            savedOnceRef.current = true
            // Scale down slightly & compress to JPEG (~150KB) so localStorage never overflows!
            const maxW = 720
            const scale = Math.min(1, maxW / canvas.width)
            const thumb = document.createElement('canvas')
            thumb.width = Math.round(canvas.width * scale)
            thumb.height = Math.round(canvas.height * scale)
            const tctx = thumb.getContext('2d')
            if (tctx) {
              tctx.fillStyle = '#ffffff'
              tctx.fillRect(0, 0, thumb.width, thumb.height)
              tctx.drawImage(canvas, 0, 0, thumb.width, thumb.height)
              const albumDataUrl = thumb.toDataURL('image/jpeg', 0.85)
              onAutoSaveToAlbum(albumDataUrl)
              setSavedToAlbum(true)
            }
          }
        }
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [template, poseCount, photos, customization, validPhotos.length, onAutoSaveToAlbum])

  // Boomerang preview loop
  React.useEffect(() => {
    if (!isPlayingGif || validPhotos.length === 0) return
    const sequence = [
      ...validPhotos.map((_, i) => i),
      ...validPhotos
        .slice(0, -1)
        .map((_, i) => i)
        .reverse(),
    ]
    let step = 0
    const timer = window.setInterval(() => {
      step = (step + 1) % Math.max(1, sequence.length)
      setGifFrameIdx(sequence[step] ?? 0)
    }, 340)
    return () => window.clearInterval(timer)
  }, [isPlayingGif, validPhotos])

  const handleDownloadPng = async () => {
    setExportingPng(true)
    try {
      const canvas = await renderStripToCanvas(template, poseCount, photos, customization)
      const url = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `KilatStudio-${template.id}-${Date.now()}.png`
      link.href = url
      link.click()
    } finally {
      setExportingPng(false)
    }
  }

  const handleDownloadStory = async () => {
    setExportingStory(true)
    try {
      const stripCanvas = await renderStripToCanvas(template, poseCount, photos, customization)
      const storyCanvas = await renderIgStoryCanvas(
        stripCanvas,
        validPhotos[0] ?? null,
        storyStyle,
        template.name,
      )
      const link = document.createElement('a')
      link.download = `KilatStudio-IGStory-9x16-${Date.now()}.png`
      link.href = storyCanvas.toDataURL('image/png')
      link.click()
    } finally {
      setExportingStory(false)
    }
  }

  const handleDownloadBoomerang = async () => {
    setExportingGif(true)
    try {
      const blob = await exportBoomerangWebM(photos, customization.filterOverride)
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.download = `KilatStudio-Boomerang-${Date.now()}.webm`
      link.href = url
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
    } finally {
      setExportingGif(false)
    }
  }

  const handleCopyLink = () => {
    const fullUrl =
      typeof window !== 'undefined' ? window.location.origin : `https://${shareLink}`
    navigator.clipboard?.writeText(fullUrl).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <main className="mx-auto max-w-[1260px] px-4 py-8 sm:px-6">
      {/* Header Row */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#78fac4]/70 px-3 py-1 text-xs font-bold text-[#003423] dark:bg-[#0f3f2f] dark:text-[#78fac4]">
              <span className="h-2 w-2 rounded-full bg-[#006c4c] dark:bg-[#78fac4]" />
              <span>{t.result.badge}</span>
            </div>
            {savedToAlbum && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ffdad8] px-3 py-1 text-xs font-bold text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]">
                <Check className="h-3.5 w-3.5" />
                <span>{lang === 'id' ? 'Tersimpan di Album Saya' : 'Saved to My Album'}</span>
              </div>
            )}
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1e1b19] dark:text-[#f7efeb]">
            {t.result.title}
          </h1>
        </div>
        <p className="max-w-md text-sm text-[#5a403f] dark:text-[#b8a5a0]">{t.result.subtitle}</p>
      </div>

      {/* Main 12-col Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Final Photo Strip & Boomerang Replay (7 cols) */}
        <section className="studio-card flex flex-col items-center justify-center rounded-[22px] p-6 sm:p-8 lg:col-span-7">
          {isPlayingGif && validPhotos.length > 0 ? (
            <div className="photo-print-shadow w-full max-w-[360px] overflow-hidden rounded-xl border-8 border-white bg-[#121110]">
              <img
                src={validPhotos[gifFrameIdx] ?? validPhotos[0]}
                alt="Boomerang Preview"
                style={{ filter: activeFilterCss }}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between bg-white px-3 py-2 font-mono text-[11px] font-bold text-[#1e1b19]">
                <span>KILATSTUDIO BOOMERANG</span>
                <span>
                  FRAME {gifFrameIdx + 1}/{validPhotos.length}
                </span>
              </div>
            </div>
          ) : renderedPngUrl ? (
            <div
              className={`${
                template.layout === 'grid-2x2' || poseCount === 6
                  ? 'w-[260px] sm:w-[340px]'
                  : 'w-[225px] sm:w-[280px]'
              } max-w-full`}
            >
              <img
                src={renderedPngUrl}
                alt={`Hasil ${template.name}`}
                className="photo-print-shadow w-full rounded-[4px] border border-black/10"
              />
            </div>
          ) : (
            <div
              className={`${
                template.layout === 'grid-2x2' || poseCount === 6 ? 'w-[340px]' : 'w-[280px]'
              } max-w-full`}
            >
              <PhotoStrip
                template={template}
                poseCount={poseCount}
                photos={photos}
                customization={customization}
              />
            </div>
          )}

          {/* Boomerang Toggle Pill */}
          <div className="mt-6 flex flex-col items-center gap-2">
            <button
              onClick={() => setIsPlayingGif((p) => !p)}
              disabled={validPhotos.length === 0}
              className="inline-flex items-center gap-2 rounded-full border border-[#e2bebc] bg-white px-5 py-2.5 text-xs font-bold text-[#1e1b19] shadow-sm transition hover:border-[#ff5a5f] hover:bg-[#fff5f5] disabled:opacity-45 dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
            >
              {isPlayingGif ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-[#ff5a5f] text-[#ff5a5f]" />
                  <span>{t.result.stopGif}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-[#ff5a5f] text-[#ff5a5f]" />
                  <span>{t.result.playGif}</span>
                </>
              )}
            </button>
            <span className="text-[11px] text-[#6b5452] dark:text-[#a89590]">
              {t.result.gifHint} ({validPhotos.length} frame • {(validPhotos.length * 0.34).toFixed(1)}s)
            </span>
          </div>
        </section>

        {/* Right: QR, Digital Download, Physical Print & Restart (5 cols) */}
        <aside className="space-y-5 lg:col-span-5">
          {/* QR Code Card */}
          <div className="studio-card rounded-[22px] p-5">
            <div className="flex items-start gap-4">
              {/* Crisp SVG QR graphic */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#e2bebc]/60 bg-white p-2 sm:h-24 sm:w-24">
                <svg viewBox="0 0 21 21" className="h-full w-full fill-[#1e1b19]">
                  <path d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zm7-14h2v2H9V2zm3 0h1v3h-1V2zM9 6h2v2H9V6zm3 1h1v2h-1V7zM1 9h3v2H1V9zm5 0h2v2H6V9zm4 0h3v1h-3V9zm4 0h2v3h-2V9zm4 0h3v2h-3V9zm-9 3h2v2H9v-2zm3 1h2v2h-2v-2zm4 0h2v2h-2v-2zm3 0h2v3h-2v-3zm-10 3h2v2H9v-2zm3 1h3v2h-3v-2zm4 0h2v3h-2v-3zm3 1h2v2h-2v-2z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-extrabold tracking-widest text-[#b52330] uppercase dark:text-[#ff8a8e]">
                  {t.result.instantAccess}
                </div>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.result.scanTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6b5452] dark:text-[#a89590]">
                  {t.result.scanDesc}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#e2bebc]/65 bg-[#faf2ee] px-3.5 py-2 dark:border-[#362d2a] dark:bg-[#241f1d]">
              <span className="truncate font-mono text-xs font-semibold text-[#5a403f] dark:text-[#cfc0bc]">
                {shareLink}
              </span>
              <button
                onClick={handleCopyLink}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#b52330] hover:underline dark:text-[#ff8a8e]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t.result.copied : t.result.copy}</span>
              </button>
            </div>
          </div>

          {/* Download Digital Files */}
          <div className="studio-card rounded-[22px] p-5">
            <h2 className="mb-3.5 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
              {t.result.downloadTitle}
            </h2>
            <div className="space-y-2.5">
              <button
                onClick={handleDownloadPng}
                disabled={exportingPng}
                className="btn-studio-primary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>{exportingPng ? t.result.exporting : t.result.downloadPng}</span>
              </button>

              {/* IG Story / TikTok 9:16 Export */}
              <div className="rounded-xl border border-[#e2bebc]/65 bg-[#faf2ee]/75 p-3 dark:border-[#362d2a] dark:bg-[#241f1d]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    <Smartphone className="h-3.5 w-3.5 text-[#b52330] dark:text-[#ff8a8e]" />
                    <span>{lang === 'id' ? 'Export IG Story / TikTok (9:16)' : 'Export IG Story / TikTok (9:16)'}</span>
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#8e706f]">1080×1920</span>
                </div>
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'warm-cream', label: 'Cream' },
                      { id: 'dark-cinema', label: 'Dark' },
                      { id: 'pastel-dream', label: 'Pastel' },
                      { id: 'blur-photo', label: 'Blur Foto' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      onClick={() => setStoryStyle(st.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        storyStyle === st.id
                          ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                          : 'bg-white text-[#5a403f] dark:bg-[#1d1917] dark:text-[#cfc0bc]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleDownloadStory}
                  disabled={exportingStory}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#92001b] px-4 py-2 font-display text-xs font-bold text-white transition hover:bg-[#780016] disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {exportingStory
                      ? t.result.exporting
                      : lang === 'id'
                        ? 'Download Siap Upload Story (9:16)'
                        : 'Download Ready-to-Post Story (9:16)'}
                  </span>
                </button>
              </div>

              <button
                onClick={handleDownloadBoomerang}
                disabled={exportingGif || validPhotos.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2bebc] bg-white px-5 py-2.5 font-display text-xs font-bold text-[#1e1b19] transition hover:bg-[#faf2ee] disabled:opacity-50 dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#f7efeb] dark:hover:bg-[#2d2624]"
              >
                <Film className="h-4 w-4 text-[#855300] dark:text-[#ffc66e]" />
                <span>{exportingGif ? t.result.exporting : t.result.downloadGif}</span>
              </button>
            </div>
          </div>

          {/* Physical Print Options */}
          <div className="studio-card rounded-[22px] p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                {t.result.printTitle}
              </h2>
              <span className="rounded-full bg-[#78fac4]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#003423] dark:bg-[#0f3f2f] dark:text-[#78fac4]">
                {t.result.glossyBadge}
              </span>
            </div>

            <div className="mb-3.5 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setPrintMode('2-strip')}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                  printMode === '2-strip'
                    ? 'border-[#ff5a5f] bg-[#fff5f5] ring-1 ring-[#ff5a5f] dark:bg-[#331a1c]'
                    : 'border-[#e2bebc]/65 bg-[#faf2ee]/60 dark:border-[#362d2a] dark:bg-[#241f1d]'
                }`}
              >
                <Columns2 className="mb-2 h-4 w-4 text-[#b52330] dark:text-[#ff8a8e]" />
                <div className="font-display text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.result.print2Strip}
                </div>
                <div className="text-[11px] text-[#6b5452] dark:text-[#a89590]">
                  {t.result.print2StripDesc}
                </div>
              </button>

              <button
                onClick={() => setPrintMode('1-sheet')}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                  printMode === '1-sheet'
                    ? 'border-[#ff5a5f] bg-[#fff5f5] ring-1 ring-[#ff5a5f] dark:bg-[#331a1c]'
                    : 'border-[#e2bebc]/65 bg-[#faf2ee]/60 dark:border-[#362d2a] dark:bg-[#241f1d]'
                }`}
              >
                <ImageIcon className="mb-2 h-4 w-4 text-[#5a403f] dark:text-[#c7b3ae]" />
                <div className="font-display text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.result.print1Sheet}
                </div>
                <div className="text-[11px] text-[#6b5452] dark:text-[#a89590]">
                  {t.result.print1SheetDesc}
                </div>
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e1b19] px-5 py-3 font-display text-sm font-bold text-white shadow-sm transition hover:bg-[#332e2b] dark:bg-[#f7efeb] dark:text-[#1e1b19] dark:hover:bg-white"
            >
              <Printer className="h-4 w-4" />
              <span>{t.result.printNow}</span>
            </button>
          </div>

          {/* Bottom Secondary Actions */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={onBackToEditor}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#e2bebc] bg-white px-4 py-2.5 text-xs font-bold text-[#1e1b19] transition hover:bg-[#faf2ee] dark:border-[#362d2a] dark:bg-[#1d1917] dark:text-[#f7efeb]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.result.backToEditor}</span>
              </button>
              <button
                onClick={onStartOver}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#e2bebc] bg-[#faf2ee] px-4 py-2.5 text-xs font-bold text-[#1e1b19] transition hover:bg-[#eee7e3] dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#f7efeb]"
              >
                <Camera className="h-4 w-4" />
                <span>{t.result.takeAgain}</span>
              </button>
            </div>
            <button
              onClick={onBackToHome}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2bebc]/80 bg-white/80 px-4 py-2.5 text-xs font-bold text-[#5a403f] transition hover:border-[#ff5a5f] hover:bg-white hover:text-[#1e1b19] dark:border-[#362d2a] dark:bg-[#1d1917] dark:text-[#cfc0bc] dark:hover:text-white"
            >
              <Home className="h-4 w-4 text-[#b52330] dark:text-[#ff8a8e]" />
              <span>{lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Dedicated Hidden Print Area for Crisp 4R Printing */}
      {renderedPngUrl && (
        <div id="kilat-print-area" className="hidden">
          <img
            src={renderedPngUrl}
            alt="KilatStudio Print Copy 1"
            style={{ maxHeight: '145mm', width: 'auto' }}
          />
          {printMode === '2-strip' && (
            <img
              src={renderedPngUrl}
              alt="KilatStudio Print Copy 2"
              style={{ maxHeight: '145mm', width: 'auto' }}
            />
          )}
        </div>
      )}
    </main>
  )
}
