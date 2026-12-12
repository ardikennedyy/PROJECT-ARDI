import React from 'react'
import {
  ArrowRight,
  Camera,
  Dices,
  Film,
  ImagePlus,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  VideoOff,
} from 'lucide-react'
import {
  AnalogEffects,
  CameraFilterId,
  Language,
  PhotoboothTemplate,
  SessionConfig,
} from '../types'
import { CAMERA_FILTERS, POSE_IDEAS } from '../data/templates'
import { COPY } from '../data/i18n'
import { playCountdownBeep, playShutterSound } from '../utils/sound'
import { generateDemoPoseDataUrl } from '../utils/canvasExport'
import { PhotoStrip } from './PhotoStrip'

interface LiveCameraScreenProps {
  lang: Language
  template: PhotoboothTemplate
  config: SessionConfig
  photos: (string | null)[]
  filterId: CameraFilterId
  analogEffects: AnalogEffects
  onChangeFilter: (filter: CameraFilterId) => void
  onChangeAnalog: (next: AnalogEffects) => void
  onChangeTimer: (sec: 3 | 5 | 10) => void
  onCapturePhoto: (index: number, dataUrl: string) => void
  onRetakeLast: () => void
  onProceedToEditor: () => void
}

export function LiveCameraScreen({
  lang,
  template,
  config,
  photos,
  filterId,
  analogEffects,
  onChangeFilter,
  onChangeAnalog,
  onChangeTimer,
  onCapturePhoto,
  onRetakeLast,
  onProceedToEditor,
}: LiveCameraScreenProps) {
  const t = COPY[lang]
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const autoRunningRef = React.useRef(false)
  const mountedRef = React.useRef(true)
  const countdownIntervalRef = React.useRef<number | null>(null)
  const uploadTargetSlotRef = React.useRef<number | null>(null)

  const [cameraReady, setCameraReady] = React.useState(false)
  const [cameraError, setCameraError] = React.useState(false)
  const [mirror, setMirror] = React.useState(true)
  const [beautyMode, setBeautyMode] = React.useState(false)
  const [countdown, setCountdown] = React.useState<number | null>(null)
  const [statusBanner, setStatusBanner] = React.useState<string | null>(null)
  const [isAutoCapturing, setIsAutoCapturing] = React.useState(false)
  const [isFlashing, setIsFlashing] = React.useState(false)
  const [retakesRemaining, setRetakesRemaining] = React.useState(config.allowRetake ? 1 : 0)

  // Pose Guide state
  const [showPoseGuide, setShowPoseGuide] = React.useState(true)
  const [poseIdeaIdx, setPoseIdeaIdx] = React.useState(0)

  const capturedCount = photos.filter(Boolean).length
  const nextSlotIndex = photos.findIndex((p) => p === null)
  const allCaptured = nextSlotIndex === -1

  const startCamera = React.useCallback(async () => {
    setCameraError(false)
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop())
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraReady(true)
    } catch {
      setCameraReady(false)
      setCameraError(true)
    }
  }, [])

  React.useEffect(() => {
    mountedRef.current = true
    startCamera()
    return () => {
      mountedRef.current = false
      autoRunningRef.current = false
      if (countdownIntervalRef.current !== null) {
        window.clearInterval(countdownIntervalRef.current)
        countdownIntervalRef.current = null
      }
      streamRef.current?.getTracks().forEach((tr) => tr.stop())
    }
  }, [startCamera])

  const activeFilterObj = CAMERA_FILTERS.find((f) => f.id === filterId) ?? CAMERA_FILTERS[0]
  const lightingCss =
    config.lightingMode === 'spotlight'
      ? ' contrast(1.08) brightness(1.06)'
      : config.lightingMode === 'neon'
        ? ' saturate(1.22) contrast(1.05)'
        : ''
  const beautyCss = beautyMode ? ' brightness(1.05) contrast(0.96) saturate(1.05)' : ''
  const liveVideoFilter =
    activeFilterObj.cssFilter === 'none'
      ? `${lightingCss}${beautyCss}`.trim() || 'none'
      : `${activeFilterObj.cssFilter}${lightingCss}${beautyCss}`

  const snapFrame = React.useCallback(
    (slotIdx: number) => {
      playShutterSound()
      setIsFlashing(true)
      setTimeout(() => setIsFlashing(false), 360)

      const video = videoRef.current
      if (video && cameraReady && video.videoWidth > 0) {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')!
        if (mirror) {
          ctx.translate(canvas.width, 0)
          ctx.scale(-1, 1)
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
        onCapturePhoto(slotIdx, dataUrl)
      } else {
        onCapturePhoto(slotIdx, generateDemoPoseDataUrl(slotIdx))
      }
      setPoseIdeaIdx((prev) => (prev + 1) % POSE_IDEAS.length)
    },
    [cameraReady, mirror, onCapturePhoto],
  )

  const runSingleCountdown = (targetIdx: number, isAutoMode = false): Promise<boolean> => {
    return new Promise((resolve) => {
      let remaining = config.timerSeconds
      setCountdown(remaining)
      playCountdownBeep(false)

      if (countdownIntervalRef.current !== null) {
        window.clearInterval(countdownIntervalRef.current)
      }

      const interval = window.setInterval(() => {
        if (!mountedRef.current || (isAutoMode && !autoRunningRef.current)) {
          window.clearInterval(interval)
          countdownIntervalRef.current = null
          if (mountedRef.current) setCountdown(null)
          resolve(false)
          return
        }
        remaining -= 1
        if (remaining > 0) {
          setCountdown(remaining)
          playCountdownBeep(remaining === 1)
        } else {
          window.clearInterval(interval)
          countdownIntervalRef.current = null
          setCountdown(null)
          snapFrame(targetIdx)
          resolve(true)
        }
      }, 1000)

      countdownIntervalRef.current = interval
    })
  }

  const handleStartCapture = async () => {
    if (allCaptured || countdown !== null || isAutoCapturing) return
    await runSingleCountdown(nextSlotIndex, false)
  }

  const handleToggleAutoCapture = async () => {
    if (isAutoCapturing) {
      autoRunningRef.current = false
      if (countdownIntervalRef.current !== null) {
        window.clearInterval(countdownIntervalRef.current)
        countdownIntervalRef.current = null
      }
      setIsAutoCapturing(false)
      setStatusBanner(null)
      setCountdown(null)
      return
    }
    if (allCaptured || countdown !== null) return

    autoRunningRef.current = true
    setIsAutoCapturing(true)

    const emptyIndices = photos
      .map((p, idx) => (p === null ? idx : -1))
      .filter((idx) => idx !== -1)

    for (let i = 0; i < emptyIndices.length; i++) {
      if (!autoRunningRef.current || !mountedRef.current) break
      const slotIdx = emptyIndices[i]
      setStatusBanner(null)
      const ok = await runSingleCountdown(slotIdx, true)
      if (!ok || !autoRunningRef.current || !mountedRef.current) break
      if (i < emptyIndices.length - 1) {
        setStatusBanner(lang === 'id' ? 'Ganti Pose Berikutnya! ✨' : 'Switch Pose! ✨')
        await new Promise((r) => setTimeout(r, 1500))
      }
    }

    autoRunningRef.current = false
    if (mountedRef.current) {
      setIsAutoCapturing(false)
      setStatusBanner(null)
    }
  }

  const handleRetake = () => {
    if (capturedCount === 0 || retakesRemaining <= 0 || countdown !== null || isAutoCapturing) return
    setRetakesRemaining((r) => Math.max(0, r - 1))
    onRetakeLast()
  }

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const targetIdx =
      uploadTargetSlotRef.current !== null ? uploadTargetSlotRef.current : nextSlotIndex
    uploadTargetSlotRef.current = null
    if (targetIdx === -1) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        playShutterSound()
        onCapturePhoto(targetIdx, reader.result)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSlotUploadClick = (slotIdx: number) => {
    if (countdown !== null || isAutoCapturing) return
    uploadTargetSlotRef.current = slotIdx
    fileInputRef.current?.click()
  }

  const handleFillDemoPose = () => {
    if (allCaptured || countdown !== null || isAutoCapturing) return
    snapFrame(nextSlotIndex)
  }

  const lightingBadge =
    config.lightingMode === 'softbox'
      ? 'Studio Softbox'
      : config.lightingMode === 'spotlight'
        ? 'High-Angle Spotlight'
        : 'Neon Glow'

  const now = new Date()
  const stampText = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`
  const currentPoseIdea = POSE_IDEAS[poseIdeaIdx]

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Viewfinder + Controls (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          {/* Viewfinder Frame */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e2bebc]/65 bg-[#1e1b19] shadow-lg dark:border-[#362d2a]">
            {/* Live Video */}
            <video
              ref={videoRef}
              playsInline
              muted
              style={{
                filter: liveVideoFilter,
                transform: mirror ? 'scaleX(-1)' : 'none',
              }}
              className={`h-full w-full object-cover transition-opacity duration-300 ${
                cameraReady ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Live Analog Overlays */}
            {analogEffects.vignette && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'radial-gradient(circle, transparent 52%, rgba(0,0,0,0.52) 100%)',
                }}
              />
            )}
            {analogEffects.filmGrain && (
              <div
                className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'repeating-radial-gradient(circle at 0 0, rgba(255,255,255,0.28) 0, rgba(0,0,0,0.28) 2px)',
                  backgroundSize: '5px 5px',
                }}
              />
            )}
            {analogEffects.dateStamp && (
              <div className="pointer-events-none absolute bottom-12 right-5 font-mono text-sm font-bold tracking-widest text-[#ff9f38] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                {stampText}
              </div>
            )}

            {/* Camera Unavailable / Fallback Overlay */}
            {!cameraReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#292422] to-[#171413] p-6 text-center text-[#f7efeb]">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <VideoOff className="h-7 w-7 text-[#ff8a8e]" />
                </div>
                <h2 className="font-display text-lg font-bold">{t.camera.cameraDeniedTitle}</h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#cfc0bc]">
                  {t.camera.cameraDeniedDesc}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick={startCamera}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/25"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.camera.retryCamera}
                  </button>
                  <button
                    onClick={() => {
                      uploadTargetSlotRef.current = null
                      fileInputRef.current?.click()
                    }}
                    disabled={allCaptured}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff5a5f] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e5484d] disabled:opacity-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {t.camera.uploadFallback}
                  </button>
                  <button
                    onClick={handleFillDemoPose}
                    disabled={allCaptured}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2 text-xs font-bold text-[#ffddb8] transition hover:bg-white/10 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {t.camera.useSample}
                  </button>
                </div>
                {cameraError && (
                  <p className="mt-3 font-mono text-[10px] text-white/45">
                    WebRTC camera permission denied or no webcam detected
                  </p>
                )}
              </div>
            )}

            {/* Rule of Thirds Grid Overlay */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/10" />
              ))}
            </div>

            {/* Top Left Pose Pill */}
            <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-[#1e1b19]/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md sm:left-4 sm:top-4 sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff5a5f]" />
              <span>
                Pose {Math.min(capturedCount + 1, config.poseCount)} {t.camera.poseOf}{' '}
                {config.poseCount}
              </span>
            </div>

            {/* Top Center Pose Guide Pill */}
            {showPoseGuide && !allCaptured && (
              <div className="absolute left-1/2 top-4 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#1e1b19]/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md sm:flex">
                <span>{currentPoseIdea.emoji}</span>
                <span className="max-w-[210px] truncate">{currentPoseIdea[lang]}</span>
                <button
                  onClick={() => setPoseIdeaIdx((p) => (p + 1) % POSE_IDEAS.length)}
                  title={lang === 'id' ? 'Acak Ide Pose' : 'Shuffle Pose Idea'}
                  className="rounded-full bg-white/15 p-1 hover:bg-white/25"
                >
                  <Dices className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Top Right LIVE STUDIO Badge */}
            <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-[#1e1b19]/75 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white backdrop-blur-md sm:right-4 sm:top-4 sm:px-3.5 sm:py-1.5 sm:text-[11px]">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white/60 text-[8px] sm:h-4 sm:w-4 sm:text-[9px]">
                A
              </span>
              <span>{t.camera.liveStudio}</span>
            </div>

            {/* Center Countdown Circle or Switch Pose Banner */}
            {countdown !== null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div
                  key={countdown}
                  className="animate-countdown-pop flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/25 bg-[#1e1b19]/75 text-white shadow-2xl backdrop-blur-md"
                >
                  <span className="font-display text-5xl font-extrabold leading-none">
                    {countdown}
                  </span>
                  <span className="mt-1 font-mono text-[10px] tracking-widest text-white/75">
                    3... 2... 1
                  </span>
                </div>
              </div>
            )}

            {statusBanner && countdown === null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="animate-countdown-pop rounded-2xl border border-white/25 bg-[#ff5a5f]/90 px-6 py-3 font-display text-xl font-extrabold text-white shadow-2xl backdrop-blur-md">
                  {statusBanner}
                </div>
              </div>
            )}

            {/* Bottom Camera Telemetry */}
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 hidden rounded-full bg-[#1e1b19]/70 px-3 py-1 font-mono text-[11px] font-medium text-white/90 backdrop-blur-md sm:bottom-4 sm:left-4 sm:block">
              ISO 200 • 1/125s • {lightingBadge}
            </div>
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-[#1e1b19]/70 px-2.5 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md sm:bottom-4 sm:right-4 sm:px-3 sm:text-[11px]">
              Filter: {activeFilterObj.label}
            </div>

            {/* Shutter Flash */}
            {isFlashing && (
              <div className="animate-shutter-flash pointer-events-none absolute inset-0 bg-white" />
            )}
          </div>

          {/* Mobile Pose Guide Strip */}
          {showPoseGuide && !allCaptured && (
            <div className="studio-card flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold sm:hidden">
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-base">{currentPoseIdea.emoji}</span>
                <span className="truncate text-[#1e1b19] dark:text-[#f7efeb]">
                  {currentPoseIdea[lang]}
                </span>
              </div>
              <button
                onClick={() => setPoseIdeaIdx((p) => (p + 1) % POSE_IDEAS.length)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4ece8] text-[#b52330] dark:bg-[#2a2320] dark:text-[#ff8a8e]"
              >
                <Dices className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Studio Control Bar */}
          <div className="studio-card rounded-[22px] p-4 sm:p-5">
            {/* Row 1: Color Filters + Timer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2bebc]/40 pb-4 dark:border-[#2e2623]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-bold text-[#5a403f] dark:text-[#c7b3ae]">
                  {t.camera.colorFilter}
                </span>
                {CAMERA_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onChangeFilter(f.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      filterId === f.id
                        ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                        : 'bg-[#f4ece8] text-[#5a403f] hover:bg-[#e9e1dd] dark:bg-[#2a2320] dark:text-[#cfc0bc]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#5a403f] dark:text-[#c7b3ae]">
                  {t.camera.timer}
                </span>
                <div className="flex rounded-full bg-[#f4ece8] p-1 dark:bg-[#2a2320]">
                  {([3, 5, 10] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => onChangeTimer(sec)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        config.timerSeconds === sec
                          ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                          : 'text-[#5a403f] dark:text-[#c7b3ae]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Toggles (Mirror, Beauty, Pose Guide, Analog FX) */}
            <div className="flex flex-wrap items-center gap-4 border-b border-[#e2bebc]/40 py-3.5 dark:border-[#2e2623]">
              <label className="flex cursor-pointer items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMirror((m) => !m)}
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    mirror ? 'bg-[#b52330]' : 'bg-[#d8ccc8] dark:bg-[#3f3532]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      mirror ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.camera.mirror}
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBeautyMode((b) => !b)}
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    beautyMode ? 'bg-[#b52330]' : 'bg-[#d8ccc8] dark:bg-[#3f3532]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      beautyMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.camera.beauty}
                </span>
              </label>

              <button
                onClick={() => setShowPoseGuide((s) => !s)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  showPoseGuide
                    ? 'bg-[#ffdad8] text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]'
                    : 'bg-[#f4ece8] text-[#5a403f] dark:bg-[#2a2320] dark:text-[#cfc0bc]'
                }`}
              >
                <Dices className="h-3.5 w-3.5" />
                <span>Pose Guide</span>
              </button>

              {/* Analog Optical FX Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Film className="h-3.5 w-3.5 text-[#855300] dark:text-[#ffc66e]" />
                {(
                  [
                    { key: 'filmGrain', label: '35mm Grain' },
                    { key: 'dateStamp', label: `Date ${stampText}` },
                    { key: 'vignette', label: 'Vignette' },
                  ] as const
                ).map((fx) => {
                  const on = analogEffects[fx.key]
                  return (
                    <button
                      key={fx.key}
                      onClick={() => onChangeAnalog({ ...analogEffects, [fx.key]: !on })}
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

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPhoto}
                className="hidden"
              />
            </div>

            {/* Row 3: Retake + Upload + Auto-Capture + Single Capture */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRetake}
                  disabled={
                    capturedCount === 0 ||
                    retakesRemaining <= 0 ||
                    countdown !== null ||
                    isAutoCapturing
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2bebc] bg-white px-3.5 py-2.5 text-xs font-bold text-[#1e1b19] transition hover:bg-[#faf2ee] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#362d2a] dark:bg-[#241f1d] dark:text-[#f7efeb]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.camera.retake}</span>
                </button>
                <span className="rounded-full bg-[#ffddb8] px-2.5 py-1 text-[11px] font-bold text-[#7a4a00] dark:bg-[#473010] dark:text-[#ffd18c]">
                  {retakesRemaining}x
                </span>
                <button
                  onClick={() => {
                    uploadTargetSlotRef.current = null
                    fileInputRef.current?.click()
                  }}
                  disabled={allCaptured || isAutoCapturing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2bebc] px-3 py-2.5 text-xs font-bold text-[#5a403f] transition hover:bg-[#faf2ee] disabled:opacity-40 dark:border-[#362d2a] dark:text-[#cfc0bc] dark:hover:bg-[#2a2320]"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>{t.camera.uploadFallback}</span>
                </button>
              </div>

              {allCaptured ? (
                <button
                  onClick={onProceedToEditor}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#006c4c] px-6 py-3 font-display text-sm font-bold text-white shadow-md transition hover:bg-[#00573d] active:scale-[0.98] sm:w-auto"
                >
                  <span>{t.camera.goToEditor}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                  <button
                    onClick={handleToggleAutoCapture}
                    disabled={countdown !== null && !isAutoCapturing}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-3 font-display text-xs font-bold shadow-sm transition active:scale-[0.98] sm:px-4 ${
                      isAutoCapturing
                        ? 'bg-[#1e1b19] text-white dark:bg-white dark:text-[#1e1b19]'
                        : 'border border-[#ff5a5f] bg-[#fff5f5] text-[#b52330] hover:bg-[#ffdad8]/60 dark:bg-[#331a1c] dark:text-[#ff9c9f]'
                    }`}
                  >
                    {isAutoCapturing ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>{lang === 'id' ? 'Stop Auto' : 'Stop Auto'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{lang === 'id' ? 'Auto-Foto' : 'Auto-Shoot'}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleStartCapture}
                    disabled={countdown !== null || isAutoCapturing}
                    className="btn-studio-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 font-display text-xs font-bold disabled:opacity-60 sm:px-5 sm:text-sm"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{countdown !== null ? t.camera.capturing : t.camera.capture}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Real-Time Strip Preview + Dual Slot Upload (4 cols) */}
        <aside className="studio-card flex flex-col justify-between rounded-[22px] p-5 lg:col-span-4">
          <div>
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.camera.previewTitle}
                </h2>
                <p className="text-xs text-[#6b5452] dark:text-[#a89590]">
                  {lang === 'id'
                    ? 'Klik slot mana saja untuk upload foto (Mode Kolase Bareng)'
                    : 'Click any slot to upload a photo (Dual Collage Mode)'}
                </p>
              </div>
              <span className="rounded-full bg-[#ffddb8] px-2.5 py-1 text-[11px] font-bold text-[#7a4a00] dark:bg-[#473010] dark:text-[#ffd18c]">
                {template.name.split(' ').slice(0, 2).join(' ')}
              </span>
            </div>

            <div className="mx-auto max-w-[215px] rounded-2xl border border-[#e2bebc]/45 bg-[#faf2ee] p-3 sm:max-w-[270px] sm:p-3.5 dark:border-[#342b28] dark:bg-[#151211]">
              <PhotoStrip
                template={template}
                poseCount={config.poseCount}
                photos={photos}
                activeCaptureIndex={allCaptured ? undefined : nextSlotIndex}
                filterId={filterId}
                analogEffects={analogEffects}
                emptyLabel={t.camera.photoLabel}
                capturingLabel={t.camera.takingNow}
                onSlotClick={handleSlotUploadClick}
              />
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-[#e2bebc]/40 pt-4 dark:border-[#2e2623]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#6b5452] dark:text-[#a89590]">
                {t.camera.sessionProgress}
              </span>
              <span className="font-display font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                {capturedCount} / {config.poseCount} {t.camera.photosDone}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#f4ece8] dark:bg-[#2a2320]">
              <div
                style={{ width: `${(capturedCount / config.poseCount) * 100}%` }}
                className="h-full rounded-full bg-[#ff5a5f] transition-all duration-300"
              />
            </div>
            {allCaptured && (
              <button
                onClick={onProceedToEditor}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff5a5f] px-4 py-2.5 font-display text-xs font-bold text-white shadow-sm transition hover:bg-[#e5484d]"
              >
                <span>{t.camera.goToEditor}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}
