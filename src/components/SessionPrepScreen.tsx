import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Film,
  Grid2x2,
  Grid3x3,
  LayoutGrid,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Type,
  Wand2,
} from 'lucide-react'
import {
  AnalogEffects,
  CameraFilterId,
  Language,
  LightingMode,
  PhotoboothTemplate,
  SessionConfig,
} from '../types'
import { COPY } from '../data/i18n'
import { ScrollReveal } from './ScrollReveal'

interface SessionPrepScreenProps {
  lang: Language
  template: PhotoboothTemplate
  config: SessionConfig
  filterId: CameraFilterId
  analogEffects: AnalogEffects
  sessionTitle: string
  sessionDate: string
  onChangeConfig: (next: SessionConfig) => void
  onSelectPreset: (filter: CameraFilterId, analog: AnalogEffects) => void
  onChangeSessionTitle: (val: string) => void
  onChangeSessionDate: (val: string) => void
  onStartSession: () => void
  onBack: () => void
}

const STUDIO_PRESETS: {
  id: string
  title: { id: string; en: string }
  desc: { id: string; en: string }
  badge?: { id: string; en: string }
  filter: CameraFilterId
  analog: AnalogEffects
  swatch: string
}[] = [
  {
    id: 'natural-studio',
    title: { id: 'Natural Studio', en: 'Natural Studio' },
    desc: {
      id: 'Warna kulit asli, bersih, dan cerah ala studio modern',
      en: 'True-to-life skin tones, crisp and clean studio look',
    },
    filter: 'natural',
    analog: { filmGrain: false, dateStamp: false, vignette: false },
    swatch: 'linear-gradient(135deg, #fff5f2, #ffd6d6)',
  },
  {
    id: 'seoul-glow',
    title: { id: 'Seoul Soft Glow', en: 'Seoul Soft Glow' },
    desc: {
      id: 'Cerah lembut & dreamy ala photobox Korea (Selfie Time)',
      en: 'Soft dreamy glow inspired by Korean photo booths',
    },
    badge: { id: 'Populer', en: 'Popular' },
    filter: 'soft-glow',
    analog: { filmGrain: false, dateStamp: false, vignette: false },
    swatch: 'linear-gradient(135deg, #ffe2ec, #dff5ff)',
  },
  {
    id: 'retro-35mm',
    title: { id: 'Retro 35mm Analog', en: 'Retro 35mm Analog' },
    desc: {
      id: 'Warm Film + 35mm Film Grain + Date Stamp oranye otomatis',
      en: 'Warm Film + 35mm Film Grain + classic amber Date Stamp',
    },
    badge: { id: 'Estetik', en: 'Aesthetic' },
    filter: 'warm-film',
    analog: { filmGrain: true, dateStamp: true, vignette: false },
    swatch: 'linear-gradient(135deg, #f3cfa0, #b87b44)',
  },
  {
    id: 'noir-editorial',
    title: { id: 'Noir Monochrome', en: 'Noir Monochrome' },
    desc: {
      id: 'Hitam-putih kontras tinggi + Soft Vignette ala majalah',
      en: 'High-contrast B&W + Soft Vignette editorial finish',
    },
    filter: 'bw',
    analog: { filmGrain: true, dateStamp: false, vignette: true },
    swatch: 'linear-gradient(135deg, #4b4846, #141312)',
  },
]

export function SessionPrepScreen({
  lang,
  template,
  config,
  filterId,
  analogEffects,
  sessionTitle,
  sessionDate,
  onChangeConfig,
  onSelectPreset,
  onChangeSessionTitle,
  onChangeSessionDate,
  onStartSession,
  onBack,
}: SessionPrepScreenProps) {
  const t = COPY[lang]

  const poseOptions: {
    count: 2 | 3 | 4 | 6
    sub: { id: string; en: string }
    icon: typeof LayoutGrid
  }[] = [
    { count: 2, sub: { id: 'Cepat & Simpel', en: 'Quick & Simple' }, icon: LayoutGrid },
    { count: 3, sub: { id: 'Gaya Trio', en: 'Trio Style' }, icon: LayoutGrid },
    { count: 4, sub: { id: 'Favorit Studio', en: 'Studio Favorite' }, icon: Grid2x2 },
    { count: 6, sub: { id: 'Ekstra Seru', en: 'Extra Fun' }, icon: Grid3x3 },
  ]

  const lightingOptions: { id: LightingMode; label: string }[] = [
    { id: 'softbox', label: 'Softbox Studio' },
    { id: 'spotlight', label: 'High-Angle Spotlight' },
    { id: 'neon', label: 'Neon Glow' },
  ]

  const activePreset =
    STUDIO_PRESETS.find(
      (p) =>
        p.filter === filterId &&
        p.analog.filmGrain === analogEffects.filmGrain &&
        p.analog.dateStamp === analogEffects.dateStamp,
    ) ?? STUDIO_PRESETS[0]

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      {/* Header Row */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-[#ffdad8] px-3 py-1 text-xs font-semibold text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]">
            <span className="h-2 w-2 rounded-full bg-[#ff5a5f]" />
            <span>{t.prep.badge}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1e1b19] dark:text-[#f7efeb]">
            {t.prep.title}
          </h1>
        </div>
        <p className="max-w-md text-sm text-[#5a403f] dark:text-[#b8a5a0]">
          {lang === 'id'
            ? 'Atur jumlah pose, gaya filter awal, judul strip, dan fitur kamera favoritmu sebelum hitungan mundur dimulai.'
            : 'Configure your pose count, starting filter preset, strip title, and camera features before shooting.'}
        </p>
      </div>

      {/* 12-Col Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Pose Count */}
          <section className="studio-card rounded-[22px] p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffdad8] text-[#b52330] dark:bg-[#461c21] dark:text-[#ff8a8e]">
                  <Grid2x2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    {t.prep.poseTitle}
                  </h2>
                  <p className="text-xs text-[#6b5452] dark:text-[#a89590]">{t.prep.poseDesc}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#f4ece8] px-2.5 py-1 text-[11px] font-semibold text-[#5a403f] dark:bg-[#2c2522] dark:text-[#cfc0bc]">
                {t.prep.required}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {poseOptions.map((opt) => {
                const isFixedCanva = Boolean(template.imageSlots && template.imageSlots.length > 0)
                const disabled = isFixedCanva && opt.count !== template.defaultPoses
                const active = config.poseCount === opt.count
                const Icon = opt.icon
                return (
                  <button
                    key={opt.count}
                    disabled={disabled}
                    onClick={() => !disabled && onChangeConfig({ ...config, poseCount: opt.count })}
                    className={`relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-[#ff5a5f] bg-[#fff5f5] ring-1 ring-[#ff5a5f] dark:bg-[#331a1c]'
                        : disabled
                          ? 'cursor-not-allowed border-[#e2bebc]/35 bg-[#faf2ee]/35 opacity-45 dark:border-white/5 dark:bg-[#1e1a18]'
                          : 'border-[#e2bebc]/60 bg-[#faf2ee]/60 hover:border-[#b52330]/50 dark:border-[#362d2a] dark:bg-[#241f1d]'
                    }`}
                  >
                    <div className="mb-3 flex w-full items-center justify-between">
                      <Icon
                        className={`h-5 w-5 ${
                          active
                            ? 'text-[#b52330] dark:text-[#ff787c]'
                            : 'text-[#6b5452] dark:text-[#b5a29d]'
                        }`}
                      />
                      {active ? (
                        <CheckCircle2 className="h-4 w-4 text-[#ff5a5f]" />
                      ) : (
                        <span className="h-4 w-4 rounded-full border border-[#c9b4b1] dark:border-[#4e423e]" />
                      )}
                    </div>
                    <div className="font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                      {opt.count} {t.gallery.poses}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-medium ${
                        active
                          ? 'text-[#b52330] dark:text-[#ff9c9f]'
                          : 'text-[#6b5452] dark:text-[#a89590]'
                      }`}
                    >
                      {opt.sub[lang]}
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 2. Starting Aesthetic Filter Preset (Replaces Payment/Print Packages) */}
          <ScrollReveal delay={80}>
            <section className="studio-card rounded-[22px] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffddb8] text-[#855300] dark:bg-[#422f10] dark:text-[#ffc66e]">
                <Wand2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id' ? 'Pilih Preset Gaya Warna Awal' : 'Choose Starting Aesthetic Preset'}
                </h2>
                <p className="text-xs text-[#6b5452] dark:text-[#a89590]">
                  {lang === 'id'
                    ? 'Langsung aktif di kamera (tetap bisa diganti lagi nanti di Editor)'
                    : 'Active immediately on camera (still customizable later in Editor)'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STUDIO_PRESETS.map((preset) => {
                const active = activePreset.id === preset.id
                return (
                  <button
                    key={preset.id}
                    onClick={() => onSelectPreset(preset.filter, preset.analog)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-[#ff5a5f] bg-[#fff5f5] ring-1 ring-[#ff5a5f] dark:bg-[#331a1c]'
                        : 'border-[#e2bebc]/60 bg-[#faf2ee]/50 hover:border-[#b52330]/40 dark:border-[#362d2a] dark:bg-[#241f1d]'
                    }`}
                  >
                    <div
                      style={{ background: preset.swatch }}
                      className="mt-0.5 h-9 w-9 shrink-0 rounded-lg border border-black/10 shadow-inner"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                          {preset.title[lang]}
                        </span>
                        {preset.badge && (
                          <span className="rounded-full bg-[#fea619] px-2 py-0.5 text-[10px] font-bold text-[#2a1700]">
                            {preset.badge[lang]}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#6b5452] dark:text-[#a89590]">
                        {preset.desc[lang]}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
            </section>
          </ScrollReveal>

          {/* 3. Modes & Extra Features */}
          <ScrollReveal delay={140}>
            <section className="studio-card rounded-[22px] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9f7e4] text-[#006c4c] dark:bg-[#123d2e] dark:text-[#78fac4]">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {t.prep.featuresTitle}
                </h2>
                <p className="text-xs text-[#6b5452] dark:text-[#a89590]">{t.prep.featuresDesc}</p>
              </div>
            </div>

            <div className="divide-y divide-[#e2bebc]/40 dark:divide-[#2e2623]">
              {/* Timer */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#5a403f] dark:text-[#c7b3ae]" />
                  <div>
                    <div className="text-sm font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                      {t.prep.timerTitle}
                    </div>
                    <div className="text-xs text-[#6b5452] dark:text-[#a89590]">
                      {t.prep.timerDesc}
                    </div>
                  </div>
                </div>
                <div className="flex rounded-full bg-[#f4ece8] p-1 dark:bg-[#2a2320]">
                  {([3, 5, 10] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => onChangeConfig({ ...config, timerSeconds: sec })}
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

              {/* Retake Toggle */}
              <div className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <RotateCcw className="h-4 w-4 text-[#5a403f] dark:text-[#c7b3ae]" />
                  <div>
                    <div className="text-sm font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                      {t.prep.retakeTitle}
                    </div>
                    <div className="text-xs text-[#6b5452] dark:text-[#a89590]">
                      {t.prep.retakeDesc}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onChangeConfig({ ...config, allowRetake: !config.allowRetake })}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    config.allowRetake ? 'bg-[#ff5a5f]' : 'bg-[#d8ccc8] dark:bg-[#3f3532]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      config.allowRetake ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Boomerang Toggle */}
              <div className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <Film className="h-4 w-4 text-[#5a403f] dark:text-[#c7b3ae]" />
                  <div>
                    <div className="text-sm font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                      {t.prep.boomerangTitle}
                    </div>
                    <div className="text-xs text-[#6b5452] dark:text-[#a89590]">
                      {t.prep.boomerangDesc}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() =>
                    onChangeConfig({ ...config, saveBoomerang: !config.saveBoomerang })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    config.saveBoomerang ? 'bg-[#ff5a5f]' : 'bg-[#d8ccc8] dark:bg-[#3f3532]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      config.saveBoomerang ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Lighting Mode */}
              <div className="flex flex-col gap-2.5 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Sun className="h-4 w-4 text-[#5a403f] dark:text-[#c7b3ae]" />
                  <div>
                    <div className="text-sm font-semibold text-[#1e1b19] dark:text-[#f7efeb]">
                      {t.prep.lightingTitle}
                    </div>
                    <div className="text-xs text-[#6b5452] dark:text-[#a89590]">
                      {t.prep.lightingDesc}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 rounded-full bg-[#f4ece8] p-1 dark:bg-[#2a2320]">
                  {lightingOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => onChangeConfig({ ...config, lightingMode: opt.id })}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        config.lightingMode === opt.id
                          ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                          : 'text-[#5a403f] dark:text-[#c7b3ae]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            </section>
          </ScrollReveal>
        </div>

        {/* Right Summary & Custom Title Sidebar (5 cols) */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="studio-card rounded-[22px] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                {t.prep.summaryTitle}
              </h2>
              <span className="rounded-full bg-[#c9f7e4] px-3 py-1 text-[11px] font-bold text-[#005139] dark:bg-[#0f3f2f] dark:text-[#78fac4]">
                {lang === 'id' ? 'Studio Pribadi • Gratis' : 'Personal Studio • Free'}
              </span>
            </div>

            {/* Selected Template Preview Pill */}
            <div className="mb-5 flex items-center gap-3.5 rounded-xl border border-[#e2bebc]/60 bg-[#faf2ee] p-3.5 dark:border-[#362d2a] dark:bg-[#241f1d]">
              <div
                style={{
                  backgroundColor: template.bgColor,
                  backgroundImage: template.bgGradient,
                  borderColor: template.borderColor,
                }}
                className="flex h-14 w-10 shrink-0 flex-col justify-between rounded-[3px] border p-1"
              >
                <div className="h-2.5 w-full rounded-[1px] bg-white/80" />
                <div className="h-2.5 w-full rounded-[1px] bg-white/80" />
                <div className="h-2.5 w-full rounded-[1px] bg-white/80" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#6b5452] dark:text-[#a89590]">
                  {t.prep.selectedTemplate}
                </div>
                <div className="font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {template.name}
                </div>
                <div className="text-xs font-semibold text-[#b52330] dark:text-[#ff8a8e]">
                  {template.categoryLabel[lang]}
                </div>
              </div>
            </div>

            {/* Spec Rows */}
            <div className="space-y-2.5 border-b border-[#e2bebc]/45 pb-4 text-sm dark:border-[#2e2623]">
              <div className="flex items-center justify-between">
                <span className="text-[#6b5452] dark:text-[#a89590]">{t.prep.poseCount}</span>
                <span className="font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {config.poseCount} {t.gallery.poses}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6b5452] dark:text-[#a89590]">
                  {lang === 'id' ? 'Gaya Filter Awal' : 'Starting Preset'}
                </span>
                <span className="font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {activePreset.title[lang]}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6b5452] dark:text-[#a89590]">{t.prep.cameraTimer}</span>
                <span className="font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {config.timerSeconds} {lang === 'id' ? 'Detik' : 'Seconds'}
                </span>
              </div>
            </div>

            {/* Custom Strip Title & Date (Replaces Kiosk Payment!) */}
            <div className="pt-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                <Type className="h-3.5 w-3.5 text-[#b52330] dark:text-[#ff8a8e]" />
                <span>
                  {lang === 'id'
                    ? 'Personalisasi Judul & Tanggal Strip'
                    : 'Customize Strip Title & Date'}
                </span>
              </div>
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => onChangeSessionTitle(e.target.value)}
                  placeholder={template.footerLeft}
                  className="w-full rounded-xl border border-[#e2bebc] bg-[#faf2ee]/60 px-3.5 py-2 text-xs font-semibold text-[#1e1b19] focus:border-[#ff5a5f] focus:bg-white focus:outline-none dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
                />
                <input
                  type="text"
                  value={sessionDate}
                  onChange={(e) => onChangeSessionDate(e.target.value)}
                  placeholder={template.footerRight}
                  className="w-full rounded-xl border border-[#e2bebc] bg-[#faf2ee]/60 px-3.5 py-2 text-xs font-semibold text-[#1e1b19] focus:border-[#ff5a5f] focus:bg-white focus:outline-none dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
                />
              </div>
            </div>
          </div>

          {/* Quick Guide Card */}
          <div className="rounded-2xl border border-[#e2bebc]/55 bg-[#faf2ee] p-5 dark:border-[#342b28] dark:bg-[#211c1a]">
            <h3 className="mb-3 font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
              {t.prep.guideTitle}
            </h3>
            <ol className="space-y-2.5 text-xs font-medium text-[#5a403f] dark:text-[#c7b3ae]">
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffdad8] text-[11px] font-bold text-[#92001b]">
                  1
                </span>
                <span>{t.prep.guide1}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffdad8] text-[11px] font-bold text-[#92001b]">
                  2
                </span>
                <span>{t.prep.guide2}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffdad8] text-[11px] font-bold text-[#92001b]">
                  3
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-[#ff5a5f]" />
                  {t.prep.guide3}
                </span>
              </li>
            </ol>
          </div>

          {/* Primary & Back Actions */}
          <div className="space-y-2.5">
            <button
              onClick={onStartSession}
              className="btn-studio-primary flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold"
            >
              <span>{t.prep.startBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onBack}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e2bebc] bg-white px-6 py-3 font-display text-sm font-bold text-[#1e1b19] transition hover:bg-[#faf2ee] dark:border-[#362d2a] dark:bg-[#1d1917] dark:text-[#f7efeb] dark:hover:bg-[#26201e]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t.prep.backBtn}</span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  )
}
