import React from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Images,
  Maximize2,
  Trash2,
  X,
} from 'lucide-react'
import { Language, SavedAlbumItem } from '../types'

interface AlbumModalProps {
  open: boolean
  lang: Language
  items: SavedAlbumItem[]
  onClose: () => void
  onDelete: (id: string) => void
}

export function AlbumModal({ open, lang, items, onClose, onDelete }: AlbumModalProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const dragStateRef = React.useRef({ startX: 0, startScrollLeft: 0, moved: false })
  const [lightboxItem, setLightboxItem] = React.useState<SavedAlbumItem | null>(null)

  if (!open) return null

  const handleDownload = (item: SavedAlbumItem) => {
    const link = document.createElement('a')
    link.download = `KilatStudio-${item.templateName.replace(/\s+/g, '-')}-${item.id}.png`
    link.href = item.dataUrl
    link.click()
  }

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: direction * 300, behavior: 'smooth' })
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Don't hijack button clicks
    if ((e.target as HTMLElement).closest('button')) return
    const el = trackRef.current
    if (!el) return
    setIsDragging(true)
    dragStateRef.current = {
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    }
    el.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    const el = trackRef.current
    if (!el) return
    const dx = e.clientX - dragStateRef.current.startX
    if (Math.abs(dx) > 5) {
      dragStateRef.current.moved = true
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - dx * 1.15
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  const handleWheelHorizontal = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault()
      el.scrollLeft += e.deltaY * 0.9
    }
  }

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
    >
      <div className="animate-modal-enter relative w-full max-w-4xl overflow-hidden rounded-[24px] border border-[#e2bebc]/50 bg-[#fdf7f4]/95 p-4 shadow-2xl backdrop-blur-xl sm:rounded-[28px] sm:p-6 dark:border-white/10 dark:bg-[#1a1615]/95">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e2bebc]/40 pb-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#ffdad8] to-[#ffc2c4] text-[#b52330] shadow-sm dark:from-[#461c21] dark:to-[#331317] dark:text-[#ff8a8e]">
              <Images className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id' ? 'Album Riwayat Photobooth Saya' : 'My Saved Photobooth Album'}
                </h2>
                {items.length > 0 && (
                  <span className="rounded-full bg-[#ffdad8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]">
                    {items.length} {lang === 'id' ? 'Strip' : 'Strips'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6b5452] dark:text-[#a89590]">
                {lang === 'id'
                  ? 'Tersimpan otomatis di browser lokalmu — geser ke samping atau klik foto untuk memperbesar'
                  : 'Auto-saved in your local browser — drag sideways or click any strip to zoom'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {items.length > 2 && (
              <div className="mr-1 flex items-center gap-1 rounded-full border border-[#e2bebc]/60 bg-white/80 p-1 dark:border-white/10 dark:bg-[#241f1d]">
                <button
                  onClick={() => scrollByCards(-1)}
                  title={lang === 'id' ? 'Geser Kiri' : 'Scroll Left'}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-[#f4ece8] hover:text-[#1e1b19] dark:text-[#cfc0bc] dark:hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => scrollByCards(1)}
                  title={lang === 'id' ? 'Geser Kanan' : 'Scroll Right'}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-[#f4ece8] hover:text-[#1e1b19] dark:text-[#cfc0bc] dark:hover:bg-white/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-[#eee7e3] dark:text-[#cfc0bc] dark:hover:bg-[#2a2320]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e2bebc] py-16 text-center dark:border-[#3a302d]">
            <Images className="mb-3 h-10 w-10 text-[#b8a29f]" />
            <div className="font-display text-sm font-bold text-[#1e1b19] dark:text-[#f7efeb]">
              {lang === 'id' ? 'Belum ada hasil photobooth tersimpan' : 'No saved photo strips yet'}
            </div>
            <p className="mt-1 max-w-sm text-xs text-[#6b5452] dark:text-[#a89590]">
              {lang === 'id'
                ? 'Selesaikan satu sesi foto sampai layar Hasil & Cetak, nanti otomatis masuk ke album ini!'
                : 'Finish a photo session to the Result screen and it will automatically appear here!'}
            </p>
          </div>
        ) : (
          <div>
            {/* Draggable Horizontal Carousel Track */}
            <div
              ref={trackRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheelHorizontal}
              className={`flex select-none gap-4 overflow-x-auto pb-3 pt-1 ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab snap-x snap-mandatory'
              }`}
            >
              {items.map((item) => (
                <div
                  key={item.id}
                  className="studio-card group flex w-[215px] shrink-0 snap-start flex-col justify-between rounded-[20px] p-3 hover:-translate-y-1 hover:border-[#ff5a5f]/50 sm:w-[258px] sm:rounded-[22px] sm:p-3.5"
                >
                  {/* Photo Stage */}
                  <div
                    onClick={() => !dragStateRef.current.moved && setLightboxItem(item)}
                    className="relative mb-3 flex h-[230px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#faf2ee] to-[#f1e6e0] p-2.5 sm:mb-3.5 sm:h-[286px] sm:p-3 dark:from-[#161312] dark:to-[#100e0d]"
                  >
                    <div
                      className="pointer-events-none absolute inset-0 opacity-70"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.8), transparent 70%)',
                      }}
                    />
                    <img
                      src={item.dataUrl}
                      alt={item.templateName}
                      draggable={false}
                      className="photo-print-shadow relative z-10 max-h-full w-auto rounded-[3px] object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute right-2.5 top-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  {/* Metadata & Actions */}
                  <div>
                    <div className="truncate font-display text-sm font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                      {item.templateName}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] font-medium text-[#7c6461] dark:text-[#a89590]">
                      {item.poseCount} Pose • {item.createdAt}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(item)}
                        className="btn-studio-primary flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download PNG</span>
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        title={lang === 'id' ? 'Hapus dari Album' : 'Delete from Album'}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2bebc]/80 bg-white/80 text-[#b52330] transition hover:border-[#ff5a5f] hover:bg-[#ffdad8]/50 dark:border-white/10 dark:bg-[#241f1d] dark:text-[#ff8a8e]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {items.length > 2 && (
              <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-semibold text-[#8e706f] dark:text-[#9c8985]">
                <span>
                  {lang === 'id'
                    ? '← Tahan & geser ke samping atau pakai panah atas untuk lihat semua foto →'
                    : '← Drag sideways or use top arrows to browse all saved strips →'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Zoomed Lightbox Overlay */}
        {lightboxItem && (
          <div
            onClick={() => setLightboxItem(null)}
            className="animate-modal-enter fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-6 backdrop-blur-md"
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxItem.dataUrl}
              alt={lightboxItem.templateName}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80vh] w-auto rounded-md shadow-2xl"
            />
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 flex items-center gap-3 rounded-full bg-white/12 px-5 py-2 text-xs font-bold text-white backdrop-blur-md"
            >
              <span>{lightboxItem.templateName}</span>
              <span className="opacity-60">•</span>
              <button
                onClick={() => handleDownload(lightboxItem)}
                className="inline-flex items-center gap-1.5 text-[#ffb3b0] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
