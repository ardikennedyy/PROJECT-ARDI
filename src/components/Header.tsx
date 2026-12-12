import React from 'react'
import {
  Camera,
  Check,
  Download,
  Home,
  Images,
  Languages,
  LayoutGrid,
  Moon,
  Sun,
  Wand2,
} from 'lucide-react'
import { AppStep, Language } from '../types'
import { COPY } from '../data/i18n'

interface HeaderProps {
  currentStep: AppStep
  onStepClick: (step: AppStep) => void
  canNavigateTo: (step: AppStep) => boolean
  lang: Language
  onToggleLang: () => void
  darkMode: boolean
  onToggleDark: () => void
  albumCount: number
  onOpenAlbum: () => void
  onOpenCreator: () => void
}

type NavTabId = 'home' | 'gallery' | 'camera' | 'editor' | 'result'

const STEP_ORDER: Record<AppStep, number> = {
  home: 0,
  gallery: 1,
  prep: 2,
  camera: 2,
  editor: 3,
  result: 4,
}

const ALL_TAB_IDS: NavTabId[] = ['home', 'gallery', 'camera', 'editor', 'result']

/** Reusable hook for Liquid Sliding + Pointer/Touch Drag Navigation */
function useDragNav(
  activeTab: NavTabId,
  canNavigateTo: (step: AppStep) => boolean,
  onSelect: (step: AppStep) => void,
  lang: Language,
) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const tabRefs = React.useRef<Record<NavTabId, HTMLButtonElement | null>>({
    home: null,
    gallery: null,
    camera: null,
    editor: null,
    result: null,
  })

  const [pillRect, setPillRect] = React.useState<{ left: number; width: number }>({
    left: 6,
    width: 68,
  })
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragHoverTab, setDragHoverTab] = React.useState<NavTabId | null>(null)
  const dragMovedRef = React.useRef(false)
  const dragStartXRef = React.useRef(0)

  const measureTab = React.useCallback((tabId: NavTabId) => {
    const container = containerRef.current
    const tabEl = tabRefs.current[tabId]
    if (!container || !tabEl) return null
    const cRect = container.getBoundingClientRect()
    const tRect = tabEl.getBoundingClientRect()
    if (cRect.width === 0 || tRect.width === 0) return null
    return {
      left: tRect.left - cRect.left,
      width: tRect.width,
    }
  }, [])

  const syncPill = React.useCallback(() => {
    const m = measureTab(activeTab)
    if (m) setPillRect(m)
  }, [activeTab, measureTab])

  React.useLayoutEffect(() => {
    syncPill()
  }, [syncPill, lang])

  React.useEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      if (!isDragging) syncPill()
    })
    ro.observe(container)
    return () => ro.disconnect()
  }, [isDragging, syncPill])

  const findTabAtClientX = (clientX: number): NavTabId | null => {
    let closest: NavTabId | null = null
    let minDist = Infinity
    for (const id of ALL_TAB_IDS) {
      const el = tabRefs.current[id]
      if (!el) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      if (clientX >= r.left && clientX <= r.right) return id
      const dist = Math.abs(clientX - (r.left + r.width / 2))
      if (dist < minDist) {
        minDist = dist
        closest = id
      }
    }
    return closest
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStartXRef.current = e.clientX
    dragMovedRef.current = false
    setIsDragging(true)
    setDragHoverTab(findTabAtClientX(e.clientX))
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    if (Math.abs(e.clientX - dragStartXRef.current) > 4) {
      dragMovedRef.current = true
    }
    const container = containerRef.current
    if (!container) return
    const cRect = container.getBoundingClientRect()
    const hovered = findTabAtClientX(e.clientX)
    setDragHoverTab(hovered)

    const hoveredMetrics = hovered ? measureTab(hovered) : null
    const targetW = hoveredMetrics?.width ?? pillRect.width
    const rawLeft = e.clientX - cRect.left - targetW / 2
    const clampedLeft = Math.max(4, Math.min(cRect.width - targetW - 4, rawLeft))
    setPillRect({ left: clampedLeft, width: targetW })
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    setIsDragging(false)
    const targetTab = findTabAtClientX(e.clientX) ?? dragHoverTab
    setDragHoverTab(null)

    if (targetTab && canNavigateTo(targetTab)) {
      if (targetTab !== activeTab) {
        onSelect(targetTab)
      } else {
        syncPill()
      }
    } else {
      syncPill()
    }
  }

  const visualActiveTab =
    isDragging && dragHoverTab && canNavigateTo(dragHoverTab) ? dragHoverTab : activeTab

  return {
    containerRef,
    tabRefs,
    pillRect,
    isDragging,
    dragMovedRef,
    visualActiveTab,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  }
}

export function Header({
  currentStep,
  onStepClick,
  canNavigateTo,
  lang,
  onToggleLang,
  darkMode,
  onToggleDark,
  albumCount,
  onOpenAlbum,
  onOpenCreator,
}: HeaderProps) {
  const t = COPY[lang]

  const activeNavStep: NavTabId = currentStep === 'prep' ? 'camera' : currentStep
  const currentRank = STEP_ORDER[currentStep]

  const navItems: {
    id: 'gallery' | 'camera' | 'editor' | 'result'
    num: number
    label: string
  }[] = [
    { id: 'gallery', num: 1, label: t.steps.gallery },
    { id: 'camera', num: 2, label: t.steps.camera },
    { id: 'editor', num: 3, label: t.steps.editor },
    { id: 'result', num: 4, label: t.steps.result },
  ]

  const desktopNav = useDragNav(activeNavStep, canNavigateTo, onStepClick, lang)
  const mobileNav = useDragNav(activeNavStep, canNavigateTo, onStepClick, lang)

  const mobileTabs = [
    { id: 'home' as const, icon: Home, label: lang === 'id' ? 'Beranda' : 'Home', num: 0 },
    { id: 'gallery' as const, icon: LayoutGrid, label: lang === 'id' ? 'Template' : 'Frames', num: 1 },
    { id: 'camera' as const, icon: Camera, label: lang === 'id' ? 'Kamera' : 'Booth', num: 2 },
    { id: 'editor' as const, icon: Wand2, label: 'Editor', num: 3 },
    { id: 'result' as const, icon: Download, label: lang === 'id' ? 'Hasil' : 'Save', num: 4 },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 print:hidden">
        <div className="mx-auto max-w-[1320px] rounded-2xl border border-[#e2bebc]/50 bg-white/80 shadow-[0_10px_34px_-14px_rgba(72,36,34,0.14),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl transition-all duration-300 dark:border-white/[0.09] dark:bg-[#191514]/82 dark:shadow-[0_14px_38px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]">
          <div className="flex items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-5 sm:py-2.5">
            {/* Brand Logo */}
            <button
              onClick={() => onStepClick('home')}
              className="group flex min-w-0 items-center gap-2.5 text-left focus:outline-none sm:gap-3"
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff6368] via-[#e5434c] to-[#9e1424] text-white shadow-[0_6px_16px_-4px_rgba(229,67,76,0.55)] transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10">
                <Camera className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#fea619] dark:border-[#191514]" />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="truncate font-display text-[15px] font-extrabold tracking-tight text-[#1e1b19] sm:text-[17px] dark:text-[#f7efeb]">
                  KilatStudio
                </div>
                <div className="text-[9px] font-bold tracking-[0.14em] text-[#9e7c7a] sm:text-[10px] sm:tracking-[0.16em] dark:text-[#a8928e]">
                  {t.brandSub}
                </div>
              </div>
            </button>

            {/* Desktop Center Interactive Drag-Navigation Segmented Pill */}
            <div
              ref={desktopNav.containerRef}
              {...desktopNav.handlers}
              role="navigation"
              title={
                lang === 'id'
                  ? 'Klik atau geser (drag) untuk pindah halaman'
                  : 'Click or drag to navigate'
              }
              className={`relative hidden select-none items-center gap-1 rounded-full border border-[#e2bebc]/45 bg-[#f7efeb]/85 p-1 shadow-inner touch-none lg:flex dark:border-white/[0.07] dark:bg-[#120f0e]/85 ${
                desktopNav.isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Sliding / Draggable Liquid Active Pill */}
              <div
                aria-hidden="true"
                style={{
                  transform: `translate3d(${desktopNav.pillRect.left}px, 0, 0) scale(${
                    desktopNav.isDragging ? 1.04 : 1
                  })`,
                  width: `${desktopNav.pillRect.width}px`,
                  transition: desktopNav.isDragging
                    ? 'width 160ms ease, transform 45ms linear'
                    : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`pointer-events-none absolute bottom-1 left-0 top-1 z-0 rounded-full ${
                  desktopNav.visualActiveTab === 'home'
                    ? 'bg-[#1e1b19] shadow-[0_6px_16px_-4px_rgba(30,27,25,0.45)] dark:bg-[#ff5a5f]'
                    : 'bg-gradient-to-r from-[#b52330] to-[#ff5a5f] shadow-[0_6px_18px_-4px_rgba(181,35,48,0.55)]'
                }`}
              />

              {/* Home Pill */}
              <button
                ref={(el) => {
                  desktopNav.tabRefs.current.home = el
                }}
                type="button"
                onClick={() => !desktopNav.dragMovedRef.current && onStepClick('home')}
                className={`relative z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors duration-200 ${
                  desktopNav.visualActiveTab === 'home'
                    ? 'text-white'
                    : 'text-[#6b5452] hover:text-[#1e1b19] dark:text-[#b5a29d] dark:hover:text-white'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>{lang === 'id' ? 'Beranda' : 'Home'}</span>
              </button>

              <span className="relative z-10 mx-0.5 h-4 w-[1px] bg-[#e2bebc]/60 dark:bg-white/10" />

              {/* 4 Studio Steps */}
              {navItems.map((item) => {
                const isActive = desktopNav.visualActiveTab === item.id
                const isCompleted = currentRank > item.num && activeNavStep !== 'home'
                const allowed = canNavigateTo(item.id)
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      desktopNav.tabRefs.current[item.id] = el
                    }}
                    type="button"
                    disabled={!allowed}
                    onClick={() =>
                      !desktopNav.dragMovedRef.current && allowed && onStepClick(item.id)
                    }
                    className={`relative z-10 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 ${
                      isActive
                        ? 'text-white'
                        : allowed
                          ? 'text-[#5a403f] hover:text-[#1e1b19] dark:text-[#c7b3ae] dark:hover:text-white'
                          : 'cursor-not-allowed text-[#b29d9a] opacity-55 dark:text-[#5d504d]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold transition-colors ${
                        isActive
                          ? 'bg-white text-[#b52330]'
                          : isCompleted
                            ? 'bg-[#00a879] text-white'
                            : 'bg-[#e9dfda] text-[#5a403f] dark:bg-white/10 dark:text-[#c7b3ae]'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3 w-3 stroke-[3]" /> : item.num}
                    </span>
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Right Cohesive Utility Cluster */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenCreator}
                title={lang === 'id' ? 'Profil Pembuat' : 'Creator Profile'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e2bebc]/55 bg-[#faf2ee]/90 pl-1 pr-2.5 text-xs font-bold text-[#1e1b19] transition-all hover:-translate-y-0.5 hover:border-[#ff5a5f]/70 hover:bg-white hover:shadow-sm sm:pr-3.5 dark:border-white/10 dark:bg-[#241f1d] dark:text-[#f7efeb] dark:hover:border-[#ff5a5f]"
              >
                <img
                  src="/creator-ardi.jpg"
                  alt="Ardi"
                  className="h-7 w-7 rounded-full border border-[#ff5a5f]/40 object-cover object-[50%_46%]"
                />
                <span className="hidden md:inline">
                  {lang === 'id' ? 'Pembuat' : 'Creator'}
                </span>
              </button>

              <button
                onClick={onOpenAlbum}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e2bebc]/55 bg-[#faf2ee]/90 px-3 text-xs font-bold text-[#1e1b19] transition-all hover:-translate-y-0.5 hover:border-[#ff5a5f]/70 hover:bg-white hover:shadow-sm sm:px-3.5 dark:border-white/10 dark:bg-[#241f1d] dark:text-[#f7efeb] dark:hover:border-[#ff5a5f]"
              >
                <Images className="h-4 w-4 text-[#b52330] dark:text-[#ff8a8e]" />
                <span className="hidden sm:inline">
                  {lang === 'id' ? 'Album Saya' : 'My Album'}
                </span>
                {albumCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff5a5f] px-1 text-[10px] font-extrabold text-white">
                    {albumCount}
                  </span>
                )}
              </button>

              <div className="flex items-center rounded-full border border-[#e2bebc]/55 bg-[#faf2ee]/90 p-0.5 dark:border-white/10 dark:bg-[#241f1d]">
                <button
                  onClick={onToggleLang}
                  title={lang === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
                  className="flex h-8 items-center gap-1 rounded-full px-2 text-[11px] font-extrabold text-[#1e1b19] transition hover:bg-white sm:px-2.5 dark:text-[#f7efeb] dark:hover:bg-white/10"
                >
                  <Languages className="h-3.5 w-3.5 text-[#b52330] dark:text-[#ff8a8e]" />
                  <span>{lang.toUpperCase()}</span>
                </button>
                <span className="h-4 w-[1px] bg-[#e2bebc]/60 dark:bg-white/10" />
                <button
                  onClick={onToggleDark}
                  title={darkMode ? 'Light Studio Mode' : 'Dark Studio Mode'}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-white hover:text-[#1e1b19] dark:text-[#fea619] dark:hover:bg-white/10"
                >
                  {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Native Mobile & Tablet Floating Bottom Dock with Liquid Drag Navigation */}
      <nav className="fixed bottom-3 left-3 right-3 z-40 lg:hidden print:hidden">
        <div
          ref={mobileNav.containerRef}
          {...mobileNav.handlers}
          className={`relative mx-auto grid max-w-md select-none grid-cols-5 gap-1 rounded-[24px] border border-[#e2bebc]/60 bg-white/92 p-1.5 shadow-[0_14px_38px_-10px_rgba(30,27,25,0.26),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-xl touch-none dark:border-white/10 dark:bg-[#191514]/92 dark:shadow-[0_16px_42px_-10px_rgba(0,0,0,0.78)] ${
            mobileNav.isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Mobile Liquid Sliding & Draggable Active Pill */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${mobileNav.pillRect.left}px, 0, 0) scale(${
                mobileNav.isDragging ? 1.05 : 1
              })`,
              width: `${mobileNav.pillRect.width}px`,
              transition: mobileNav.isDragging
                ? 'width 140ms ease, transform 40ms linear'
                : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`pointer-events-none absolute bottom-1.5 left-0 top-1.5 z-0 rounded-[18px] ${
              mobileNav.visualActiveTab === 'home'
                ? 'bg-[#1e1b19] shadow-[0_6px_16px_-4px_rgba(30,27,25,0.45)] dark:bg-[#ff5a5f]'
                : 'bg-gradient-to-br from-[#b52330] to-[#ff5a5f] shadow-[0_6px_18px_-4px_rgba(181,35,48,0.55)]'
            }`}
          />

          {mobileTabs.map((item) => {
            const Icon = item.icon
            const isActive = mobileNav.visualActiveTab === item.id
            const isCompleted =
              item.num > 0 && currentRank > item.num && activeNavStep !== 'home'
            const allowed = canNavigateTo(item.id)
            return (
              <button
                key={item.id}
                ref={(el) => {
                  mobileNav.tabRefs.current[item.id] = el
                }}
                type="button"
                disabled={!allowed}
                onClick={() =>
                  !mobileNav.dragMovedRef.current && allowed && onStepClick(item.id)
                }
                className={`relative z-10 flex flex-col items-center justify-center gap-1 rounded-[18px] py-2 text-[10px] font-bold transition-colors duration-200 ${
                  isActive
                    ? 'text-white'
                    : allowed
                      ? 'text-[#5a403f] dark:text-[#c7b3ae]'
                      : 'cursor-not-allowed text-[#b5a3a0] opacity-45 dark:text-[#5d504d]'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isActive ? 'scale-110' : ''
                    }`}
                  />
                  {isCompleted && !isActive && (
                    <span className="absolute -right-1.5 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#00a879] text-white">
                      <Check className="h-2 w-2 stroke-[3]" />
                    </span>
                  )}
                </div>
                <span className="leading-none">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
