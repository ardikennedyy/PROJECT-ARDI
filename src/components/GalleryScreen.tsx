import React from 'react'
import { ArrowRight, LayoutGrid, Plus, Trash2 } from 'lucide-react'
import { Language, PhotoboothTemplate, TemplateCategory } from '../types'
import { PHOTOBOOTH_TEMPLATES } from '../data/templates'
import { COPY } from '../data/i18n'
import { PhotoStrip } from './PhotoStrip'
import { ScrollReveal } from './ScrollReveal'

interface GalleryScreenProps {
  lang: Language
  customTemplates: PhotoboothTemplate[]
  onSelectTemplate: (template: PhotoboothTemplate) => void
  onOpenCustomBuilder: () => void
  onDeleteCustomTemplate: (id: string) => void
}

const CATEGORY_BADGE_STYLES: Record<Exclude<TemplateCategory, 'all'>, string> = {
  canva: 'bg-gradient-to-r from-[#ffdad8] to-[#ffddb8] text-[#92001b] dark:from-[#4c1c21] dark:to-[#473010] dark:text-[#ffd18c]',
  'korean-4cut': 'bg-[#ffdad8] text-[#92001b] dark:bg-[#4c1c21] dark:text-[#ffb3b0]',
  'retro-film': 'bg-[#ffddb8] text-[#7a4a00] dark:bg-[#473010] dark:text-[#ffd18c]',
  y2k: 'bg-[#ffe6a3] text-[#7c4d00] dark:bg-[#4a370e] dark:text-[#ffe082]',
  minimalis: 'bg-[#e9e1dd] text-[#453a37] dark:bg-[#312a27] dark:text-[#d8cbc6]',
  'acara-spesial': 'bg-[#c9f7e4] text-[#005139] dark:bg-[#0f3f2f] dark:text-[#78fac4]',
  custom: 'bg-[#e5d8ff] text-[#4c1d95] dark:bg-[#332056] dark:text-[#d8c4ff]',
}

export function GalleryScreen({
  lang,
  customTemplates,
  onSelectTemplate,
  onOpenCustomBuilder,
  onDeleteCustomTemplate,
}: GalleryScreenProps) {
  const t = COPY[lang]
  const [selectedCategory, setSelectedCategory] = React.useState<TemplateCategory>('all')

  const categories: TemplateCategory[] = React.useMemo(
    () => [
      'all',
      'canva',
      'korean-4cut',
      'retro-film',
      'y2k',
      'minimalis',
      'acara-spesial',
      ...(customTemplates.length > 0 ? (['custom'] as const) : []),
    ],
    [customTemplates.length],
  )

  // Drag Navigation state for Category Filter Bar
  const filterBarRef = React.useRef<HTMLDivElement | null>(null)
  const tabRefs = React.useRef<Partial<Record<TemplateCategory, HTMLButtonElement | null>>>({})
  const [pillRect, setPillRect] = React.useState<{ left: number; width: number }>({
    left: 4,
    width: 72,
  })
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragHoverCat, setDragHoverCat] = React.useState<TemplateCategory | null>(null)
  const dragStartXRef = React.useRef(0)
  const dragMovedRef = React.useRef(false)

  const measureCat = React.useCallback((cat: TemplateCategory) => {
    const bar = filterBarRef.current
    const el = tabRefs.current[cat]
    if (!bar || !el) return null
    const bRect = bar.getBoundingClientRect()
    const eRect = el.getBoundingClientRect()
    return {
      left: eRect.left - bRect.left + bar.scrollLeft,
      width: eRect.width,
    }
  }, [])

  const syncPill = React.useCallback(() => {
    const m = measureCat(selectedCategory)
    if (m) setPillRect(m)
  }, [measureCat, selectedCategory])

  React.useLayoutEffect(() => {
    syncPill()
  }, [syncPill, lang, categories])

  React.useEffect(() => {
    const bar = filterBarRef.current
    if (!bar || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      if (!isDragging) syncPill()
    })
    ro.observe(bar)
    return () => ro.disconnect()
  }, [isDragging, syncPill])

  const findCatAtClientX = (clientX: number): TemplateCategory | null => {
    let closest: TemplateCategory | null = null
    let minDist = Infinity
    for (const cat of categories) {
      const el = tabRefs.current[cat]
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (clientX >= r.left && clientX <= r.right) return cat
      const dist = Math.abs(clientX - (r.left + r.width / 2))
      if (dist < minDist) {
        minDist = dist
        closest = cat
      }
    }
    return closest
  }

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartXRef.current = e.clientX
    dragMovedRef.current = false
    setIsDragging(true)
    setDragHoverCat(findCatAtClientX(e.clientX))
  }

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    if (Math.abs(e.clientX - dragStartXRef.current) > 4) {
      dragMovedRef.current = true
    }
    const bar = filterBarRef.current
    if (!bar) return
    const bRect = bar.getBoundingClientRect()
    const hovered = findCatAtClientX(e.clientX)
    setDragHoverCat(hovered)

    const hoveredMetrics = hovered ? measureCat(hovered) : null
    const targetW = hoveredMetrics?.width ?? pillRect.width
    const rawLeft = e.clientX - bRect.left + bar.scrollLeft - targetW / 2
    const clampedLeft = Math.max(4, Math.min(bar.scrollWidth - targetW - 4, rawLeft))
    setPillRect({ left: clampedLeft, width: targetW })
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    setIsDragging(false)
    const targetCat = findCatAtClientX(e.clientX) ?? dragHoverCat
    setDragHoverCat(null)
    if (targetCat) {
      setSelectedCategory(targetCat)
      const m = measureCat(targetCat)
      if (m) setPillRect(m)
    } else {
      syncPill()
    }
  }

  const visualActiveCat = isDragging && dragHoverCat ? dragHoverCat : selectedCategory

  const allTemplates = [...customTemplates, ...PHOTOBOOTH_TEMPLATES]
  const filtered =
    selectedCategory === 'all'
      ? allTemplates
      : allTemplates.filter((item) => item.category === selectedCategory)

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Hero Header Row */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e2bebc]/60 bg-white/80 px-3 py-1 text-xs font-semibold text-[#5a403f] shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-[#231e1c] dark:text-[#d8c3be]">
            <span className="h-2 w-2 rounded-full bg-[#ff5a5f]" />
            <span>{t.gallery.badge}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1e1b19] sm:text-4xl dark:text-[#f7efeb]">
            {t.gallery.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5a403f] sm:text-base dark:text-[#b8a5a0]">
            {t.gallery.subtitle}
          </p>
        </div>

        {/* Dedicated Action Button */}
        <button
          onClick={onOpenCustomBuilder}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#ff5a5f]/40 bg-white/90 px-4 py-2.5 font-display text-xs font-bold text-[#b52330] shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#ff5a5f] hover:bg-[#fff5f5] sm:self-end dark:border-[#ff5a5f]/40 dark:bg-[#241c1d] dark:text-[#ff9c9f] dark:hover:bg-[#331c1e]"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'id' ? 'Buat Frame Sendiri' : 'Create Custom Frame'}</span>
        </button>
      </div>

      {/* Interactive Category Filter Bar */}
      <div className="mb-8 flex flex-col gap-3 border-y border-[#e2bebc]/35 py-3.5 md:flex-row md:items-center md:justify-between dark:border-white/[0.07]">
        {/* Mobile & Small Tablet: Clean Wrapped Pill Chips (All Categories 100% Visible!) */}
        <div className="flex flex-wrap items-center gap-1.5 md:hidden">
          {categories.map((cat) => {
            const active = selectedCategory === cat
            return (
              <button
                key={`mob-${cat}`}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                  active
                    ? 'bg-[#1e1b19] text-[#fff8f5] shadow-sm dark:bg-gradient-to-r dark:from-[#b52330] dark:to-[#ff5a5f]'
                    : 'border border-[#e2bebc]/55 bg-white/85 text-[#5a403f] dark:border-white/10 dark:bg-[#221d1b] dark:text-[#cfc0bc]'
                }`}
              >
                {t.gallery.categories[cat]}
              </button>
            )
          })}
        </div>

        {/* Desktop: Single-Row Liquid Sliding + Drag Navigation Capsule */}
        <div
          ref={filterBarRef}
          onPointerDown={handleBarPointerDown}
          onPointerMove={handleBarPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          title={lang === 'id' ? 'Klik atau geser (drag) untuk pilih kategori' : 'Click or drag to switch category'}
          className={`no-scrollbar relative hidden max-w-full select-none items-center gap-1 overflow-x-auto rounded-full border border-[#e2bebc]/45 bg-[#f7efeb]/90 p-1 shadow-inner touch-none md:inline-flex dark:border-white/[0.07] dark:bg-[#191514]/90 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Sliding Liquid Active Pill */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${pillRect.left}px, 0, 0) scale(${isDragging ? 1.04 : 1})`,
              width: `${pillRect.width}px`,
              transition: isDragging
                ? 'width 150ms ease, transform 40ms linear'
                : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="pointer-events-none absolute bottom-1 left-0 top-1 z-0 rounded-full bg-[#1e1b19] shadow-[0_6px_16px_-4px_rgba(30,27,25,0.4)] dark:bg-gradient-to-r dark:from-[#b52330] dark:to-[#ff5a5f]"
          />

          {categories.map((cat) => {
            const active = visualActiveCat === cat
            return (
              <button
                key={cat}
                ref={(el) => {
                  tabRefs.current[cat] = el
                }}
                type="button"
                onClick={() => !dragMovedRef.current && setSelectedCategory(cat)}
                className={`relative z-10 shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors duration-200 ${
                  active
                    ? 'text-[#fff8f5]'
                    : 'text-[#5a403f] hover:text-[#1e1b19] dark:text-[#cfc0bc] dark:hover:text-white'
                }`}
              >
                {t.gallery.categories[cat]}
              </button>
            )
          })}
        </div>

        <span className="shrink-0 font-mono text-[11px] font-semibold text-[#8e706f] dark:text-[#9c8985]">
          {filtered.length} {lang === 'id' ? 'Template' : 'Templates'}
        </span>
      </div>

      {/* 16-Template Grid (2-column compact app layout on Mobile, 4-column on Desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {filtered.map((template, idx) => {
          const isSquareLayout =
            template.layout === 'grid-2x2' || template.layout === 'strip-2'
          return (
            <ScrollReveal key={template.id} delay={(idx % 4) * 70} className="flex">
              <div className="studio-card group flex w-full flex-col justify-between rounded-[18px] p-2.5 hover:-translate-y-1.5 hover:border-[#ff5a5f]/55 hover:shadow-[0_20px_44px_-16px_rgba(181,35,48,0.18)] sm:rounded-[22px] sm:p-4">
                <div>
                  {/* Preview Stage with Soft Studio Spotlight */}
                  <div className="relative mb-3 flex h-[196px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#faf2ee] to-[#f3e9e4] p-2.5 sm:mb-4 sm:h-[296px] sm:rounded-2xl sm:p-4 dark:from-[#181413] dark:to-[#120f0e]">
                    <div
                      className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.75), transparent 68%)',
                      }}
                    />
                    {template.isCustom && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteCustomTemplate(template.id)
                        }}
                        title={lang === 'id' ? 'Hapus Frame Kustom' : 'Delete Custom Frame'}
                        className="absolute right-2 top-2 z-20 rounded-full bg-white/90 p-1.5 text-[#b52330] shadow-sm transition hover:bg-[#ffdad8] dark:bg-[#241f1d]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <div
                      className={`relative z-10 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04] ${
                        isSquareLayout ? 'w-[116px] sm:w-[175px]' : 'w-[76px] sm:w-[114px]'
                      }`}
                    >
                      <PhotoStrip
                        template={template}
                        poseCount={template.defaultPoses}
                        photos={Array(template.defaultPoses).fill(null)}
                        compact
                      />
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 sm:mb-2 sm:gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold sm:px-2 sm:text-[11px] ${
                        CATEGORY_BADGE_STYLES[template.category]
                      }`}
                    >
                      {template.categoryLabel[lang]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6e5654] sm:text-[11px] dark:text-[#b5a29d]">
                      <LayoutGrid className="h-3 w-3 opacity-75 sm:h-3.5 sm:w-3.5" />
                      {template.defaultPoses}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h2 className="line-clamp-2 font-display text-xs font-bold leading-snug text-[#1e1b19] sm:text-base dark:text-[#f7efeb]">
                    {idx + 1}. {template.name}
                  </h2>
                  <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[#6b5452] sm:block dark:text-[#a89590]">
                    {template.description[lang]}
                  </p>
                </div>

                {/* Primary CTA */}
                <button
                  onClick={() => onSelectTemplate(template)}
                  className="btn-studio-primary mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold sm:mt-4 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
                >
                  <span className="truncate">{t.gallery.useTemplate}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 sm:h-4 sm:w-4" />
                </button>
              </div>
            </ScrollReveal>
          )
        })}
      </div>
    </main>
  )
}
