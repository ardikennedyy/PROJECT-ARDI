import {
  BadgeCheck,
  Code2,
  Gamepad2,
  GraduationCap,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { Language } from '../types'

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
      <div className="animate-modal-enter relative w-full max-w-md overflow-hidden rounded-[28px] border border-[#e2bebc]/55 bg-[#fdf7f4]/96 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#191514]/96">
        {/* Top Studio Gradient Banner */}
        <div className="relative h-28 bg-gradient-to-br from-[#ff6368] via-[#d93842] to-[#7d1120]">
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 25%, rgba(255,255,255,0.55), transparent 50%), radial-gradient(circle at 85% 75%, rgba(254,166,25,0.45), transparent 55%)',
            }}
          />
          <div className="absolute left-5 top-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-white/95 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#fea619]" />
            <span>{lang === 'id' ? 'PROFIL PEMBUAT' : 'CREATOR PROFILE'}</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-md transition hover:bg-black/45"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Avatar & Main Identity */}
        <div className="px-6 pb-6">
          <div className="-mt-14 mb-4 flex items-end justify-between">
            <div className="relative">
              <div className="h-28 w-28 overflow-hidden rounded-[22px] border-4 border-[#fdf7f4] bg-[#1e1b19] shadow-xl dark:border-[#191514]">
                <img
                  src="/creator-ardi.jpg"
                  alt="Mochamad Ardiansyah (Ardi)"
                  className="h-full w-full object-cover object-[50%_46%] scale-125"
                />
              </div>
              <span
                title="Verified Creator"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#fdf7f4] bg-[#00a879] text-white shadow-sm dark:border-[#191514]"
              >
                <BadgeCheck className="h-4 w-4" />
              </span>
            </div>

            <span className="mb-1 rounded-full bg-[#ffdad8] px-3 py-1 font-mono text-[11px] font-bold text-[#92001b] dark:bg-[#461c21] dark:text-[#ffb3b0]">
              @ardikennedyy
            </span>
          </div>

          {/* Name & Bio Quote */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-[#1e1b19] dark:text-[#f7efeb]">
                Mochamad Ardiansyah
              </h2>
              <span className="rounded-lg bg-[#1e1b19] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-[#ff5a5f]">
                Ardi
              </span>
            </div>

            <div className="mt-3 rounded-2xl border border-[#e2bebc]/55 bg-white/85 px-4 py-3 text-xs font-semibold leading-relaxed text-[#5a403f] shadow-sm dark:border-white/10 dark:bg-white/[0.05] dark:text-[#dfd0cc]">
              &ldquo;Aku Pembuat Website <span className="font-bold text-[#b52330] dark:text-[#ff8a8e]">KilatStudio Selfie Booth</span>&rdquo;
            </div>
          </div>

          {/* Structured Info List */}
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center gap-3 rounded-2xl border border-[#e2bebc]/45 bg-white/80 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ffdad8]/80 text-[#b52330] dark:bg-[#461c21] dark:text-[#ff8a8e]">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-wider text-[#8e706f] uppercase">
                  {lang === 'id' ? 'Nama & Panggilan' : 'Full Name & Nickname'}
                </div>
                <div className="truncate text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  Mochamad Ardiansyah (Ardi)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#e2bebc]/45 bg-white/80 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ffddb8]/85 text-[#855300] dark:bg-[#473010] dark:text-[#ffd18c]">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold tracking-wider text-[#8e706f] uppercase">
                  {lang === 'id' ? 'Universitas' : 'University'}
                </div>
                <div className="truncate text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  Universitas Esa Unggul
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#e2bebc]/45 bg-white/80 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.04]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c9f7e4]/85 text-[#005139] dark:bg-[#0f3f2f] dark:text-[#78fac4]">
                <Gamepad2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-bold tracking-wider text-[#8e706f] uppercase">
                  {lang === 'id' ? 'Hobi' : 'Hobbies'}
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5">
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
            </div>
          </div>

          {/* Footer Action */}
          <div className="mt-5 flex items-center gap-2.5">
            <a
              href="https://github.com/ardikennedyy/PROJECT-ARDI"
              target="_blank"
              rel="noreferrer"
              className="btn-studio-primary flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-bold"
            >
              <span>GitHub Project</span>
            </a>
            <button
              onClick={onClose}
              className="rounded-xl border border-[#e2bebc] bg-white px-4 py-2.5 text-xs font-bold text-[#5a403f] transition hover:bg-[#faf2ee] dark:border-white/10 dark:bg-[#241f1d] dark:text-[#cfc0bc]"
            >
              {lang === 'id' ? 'Tutup' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
