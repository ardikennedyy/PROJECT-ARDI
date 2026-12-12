import { ArrowUpRight, Camera, Code2, Gamepad2, GraduationCap, Instagram, X } from 'lucide-react'
import { Language } from '../types'

function TikTokIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  )
}

interface CreatorProfileModalProps {
  open: boolean
  lang: Language
  onClose: () => void
}

export function CreatorProfileModal({ open, lang, onClose }: CreatorProfileModalProps) {
  if (!open) return null

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
    >
      <div className="animate-modal-enter relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#e2bebc]/55 bg-[#fdf7f4]/96 shadow-[0_28px_64px_-16px_rgba(30,27,25,0.38)] backdrop-blur-xl dark:border-white/10 dark:bg-[#191514]/96">
        {/* Subtle Studio Top Bar */}
        <div className="flex items-center justify-between border-b border-[#e2bebc]/40 px-5 py-3.5 sm:px-6 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#ff6368] to-[#b52330] text-white shadow-sm">
              <Camera className="h-3.5 w-3.5" />
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider text-[#5a403f] uppercase dark:text-[#cfc0bc]">
              <span>KILATSTUDIO</span>
              <span className="opacity-40">•</span>
              <span className="text-[#b52330] dark:text-[#ff8a8e]">
                {lang === 'id' ? 'CREATOR PASS NO. 001' : 'CREATOR PASS NO. 001'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5a403f] transition hover:bg-[#eee7e3] dark:text-[#cfc0bc] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Editorial 2-Column Studio Layout */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-12 sm:p-7">
          {/* Left: Tactile Physical Polaroid Print on Studio Mat */}
          <div className="relative flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-[#faf2ee] to-[#f1e5df] p-5 sm:col-span-5 dark:from-[#141110] dark:to-[#0f0d0c]">
            {/* Soft Studio Spotlight */}
            <div
              className="pointer-events-none absolute inset-0 rounded-2xl opacity-75"
              style={{
                background:
                  'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.85), transparent 72%)',
              }}
            />

            {/* Physical Polaroid Card */}
            <div className="photo-print-shadow group relative z-10 w-[196px] -rotate-2 rounded-[3px] border border-[#e6dcd4] bg-white p-2.5 pb-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0 hover:scale-[1.03] sm:w-full sm:max-w-[210px] dark:border-[#342c29] dark:bg-[#231e1c]">
              {/* Translucent Washi Tape at Top */}
              <div className="pattern-gingham pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rotate-2 rounded-[1px] opacity-85 shadow-sm" />

              {/* Photo Slot */}
              <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-[2px] bg-[#1e1b19]">
                <img
                  src="/creator-ardi.jpg"
                  alt="Mochamad Ardiansyah (Ardi)"
                  className="h-full w-full object-cover object-[50%_46%] scale-125 transition-transform duration-500 group-hover:scale-[1.28]"
                />
                <div className="pointer-events-none absolute bottom-1.5 right-2 font-mono text-[9px] font-bold tracking-widest text-[#ff9f38] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  &apos;26 12 12
                </div>
              </div>

              {/* Handwritten Polaroid Caption */}
              <div className="mt-2.5 flex items-baseline justify-between px-0.5">
                <span className="font-hand text-xl font-bold leading-none text-[#2c2522] dark:text-[#f7efeb]">
                  Ardi — Founder
                </span>
                <span className="font-mono text-[9px] font-semibold text-[#8e706f]">
                  #001
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Studio Spec Sheet */}
          <div className="flex flex-col justify-between sm:col-span-7">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#ffdad8]/85 px-3 py-1 text-[11px] font-bold text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a5f]" />
                <span>{lang === 'id' ? 'Pembuat KilatStudio' : 'KilatStudio Creator'}</span>
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#1e1b19] dark:text-[#f7efeb]">
                Mochamad Ardiansyah
              </h2>

              <p className="mt-1.5 font-serif text-base italic text-[#5a403f] dark:text-[#d5c3be]">
                &ldquo;Aku Pembuat Website KilatStudio Selfie Booth&rdquo;
              </p>

              {/* Hairline Editorial Spec Table (Matches Studio Prep Summary) */}
              <div className="mt-5 divide-y divide-[#e2bebc]/45 border-y border-[#e2bebc]/45 text-xs dark:divide-white/[0.08] dark:border-white/[0.08]">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[#8e706f] uppercase">
                    {lang === 'id' ? 'Panggilan' : 'Nickname'}
                  </span>
                  <span className="font-display font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    Ardi
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#8e706f] uppercase">
                    <GraduationCap className="h-3.5 w-3.5 text-[#855300] dark:text-[#ffc66e]" />
                    <span>{lang === 'id' ? 'Universitas' : 'University'}</span>
                  </span>
                  <span className="text-right font-display font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    Universitas Esa Unggul
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[#8e706f] uppercase">
                    {lang === 'id' ? 'Hobi' : 'Hobbies'}
                  </span>
                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#faf2ee] px-2.5 py-0.5 text-[11px] font-bold text-[#1e1b19] dark:bg-white/10 dark:text-[#f7efeb]">
                      <Code2 className="h-3 w-3 text-[#b52330] dark:text-[#ff8a8e]" />
                      Membuat Website
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#faf2ee] px-2.5 py-0.5 text-[11px] font-bold text-[#1e1b19] dark:bg-white/10 dark:text-[#f7efeb]">
                      <Gamepad2 className="h-3 w-3 text-[#006c4c] dark:text-[#78fac4]" />
                      Bermain Game
                    </span>
                  </div>
                </div>

                {/* Social Media Row */}
                <div className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[#8e706f] uppercase">
                    {lang === 'id' ? 'Sosial Media' : 'Socials'}
                  </span>
                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    <a
                      href="https://instagram.com/ardikennedy_"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#e2bebc]/70 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1e1b19] transition hover:-translate-y-0.5 hover:border-[#e1306c] hover:text-[#e1306c] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#f7efeb] dark:hover:border-[#ff7b9c] dark:hover:text-[#ff7b9c]"
                    >
                      <Instagram className="h-3.5 w-3.5 text-[#e1306c]" />
                      <span>@ardikennedy_</span>
                    </a>
                    <a
                      href="https://www.tiktok.com/@ardi.navarrette"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#e2bebc]/70 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1e1b19] transition hover:-translate-y-0.5 hover:border-[#1e1b19] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#f7efeb] dark:hover:border-white"
                    >
                      <TikTokIcon className="h-3.5 w-3.5" />
                      <span>@ardi.navarrette</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Studio Barcode + Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Decorative Photobooth Barcode */}
              <div className="hidden flex-col gap-1 sm:flex">
                <div className="flex h-5 items-end gap-[2px] opacity-45">
                  {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2].map((w, i) => (
                    <span
                      key={i}
                      style={{ width: `${w}px` }}
                      className="h-full bg-[#1e1b19] dark:bg-[#f7efeb]"
                    />
                  ))}
                </div>
                <span className="font-mono text-[9px] tracking-widest text-[#8e706f]">
                  @ARDIKENNEDYY
                </span>
              </div>

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <a
                  href="https://github.com/ardikennedyy"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-studio-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-display text-xs font-bold sm:flex-initial"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={onClose}
                  className="rounded-xl border border-[#e2bebc]/80 bg-white px-4 py-2.5 text-xs font-bold text-[#5a403f] transition hover:bg-[#faf2ee] dark:border-white/10 dark:bg-[#241f1d] dark:text-[#cfc0bc]"
                >
                  {lang === 'id' ? 'Tutup' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
