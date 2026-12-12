import { PhotoboothTemplate } from '../types'

interface TemplateDecorationsProps {
  template: PhotoboothTemplate
  compact?: boolean
  isOverriddenPattern?: boolean
}

export function TemplateDecorations({
  template,
  compact = false,
  isOverriddenPattern = false,
}: TemplateDecorationsProps) {
  if (isOverriddenPattern) return null

  const style = template.specialStyle

  switch (style) {
    case 'life4cuts':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Subtle dotted pink border */}
          <div className="absolute inset-1.5 rounded-[2px] border border-dashed border-[#e58fa1]/60" />
          {/* Top cute heart & sparkle */}
          <svg
            viewBox="0 0 100 100"
            className={`absolute right-1.5 top-1.5 text-[#ff5a7a]/75 ${compact ? 'h-4 w-4' : 'h-7 w-7'}`}
            fill="currentColor"
          >
            <path d="M50 85C50 85 15 62 15 36C15 22 26 12 38 12C45 12 50 17 50 17C50 17 55 12 62 12C74 12 85 22 85 36C85 62 50 85 50 85Z" />
          </svg>
          {/* Mini Seoul barcode bottom-center */}
          <div
            className={`absolute bottom-1 left-1/2 flex -translate-x-1/2 items-end gap-[1.5px] opacity-45 ${
              compact ? 'h-1.5' : 'h-2.5'
            }`}
          >
            {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2].map((w, i) => (
              <span
                key={i}
                style={{ width: `${compact ? w * 0.7 : w}px` }}
                className="h-full bg-[#8d2b3f]"
              />
            ))}
          </div>
        </div>
      )

    case 'kodak-sprocket':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Left & Right Sprocket Holes */}
          <div className="absolute inset-y-2 left-1.5 flex flex-col justify-between">
            {Array.from({ length: compact ? 10 : 14 }).map((_, i) => (
              <div
                key={`l-${i}`}
                className={`${compact ? 'h-2 w-1.5' : 'h-3 w-2'} rounded-[1.5px] bg-[#fff8f5]/90`}
              />
            ))}
          </div>
          <div className="absolute inset-y-2 right-1.5 flex flex-col justify-between">
            {Array.from({ length: compact ? 10 : 14 }).map((_, i) => (
              <div
                key={`r-${i}`}
                className={`${compact ? 'h-2 w-1.5' : 'h-3 w-2'} rounded-[1.5px] bg-[#fff8f5]/90`}
              />
            ))}
          </div>
          {/* Authentic amber film frame numbers */}
          {!compact && (
            <>
              <div className="absolute left-4 top-16 -rotate-90 font-mono text-[8px] font-bold tracking-widest text-[#f4b942]/80">
                34A ▶
              </div>
              <div className="absolute left-4 top-1/2 -rotate-90 font-mono text-[8px] font-bold tracking-widest text-[#f4b942]/80">
                35A ▶
              </div>
              <div className="absolute right-4 top-1/3 rotate-90 font-mono text-[8px] font-bold tracking-widest text-[#f4b942]/80">
                PORTRA 400
              </div>
            </>
          )}
        </div>
      )

    case 'polaroid-cream':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Warm paper grain + subtle photo corner mounts */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(rgba(139,115,92,0.35) 1px, transparent 1px)',
              backgroundSize: '10px 10px',
            }}
          />
          <div className="absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-[#c8a97e]/80" />
          <div className="absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-[#c8a97e]/80" />
          <div className="absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#c8a97e]/80" />
          <div className="absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[#c8a97e]/80" />
        </div>
      )

    case 'y2k-chrome':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Metallic sheen + Chrome wireframe ovals + 4-point Y2K stars */}
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.85) 0%, rgba(165,155,215,0.22) 38%, rgba(255,255,255,0.75) 55%, rgba(130,180,255,0.25) 100%)',
            }}
          />
          <div className="absolute inset-1.5 rounded-[6px] border-2 border-[#7b7396]/75 shadow-[inset_0_0_8px_rgba(255,255,255,0.9)]" />
          {/* Orbit Rings SVG */}
          <svg
            viewBox="0 0 200 400"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full opacity-55"
            fill="none"
          >
            <ellipse
              cx="175"
              cy="35"
              rx="42"
              ry="14"
              transform="rotate(-22 175 35)"
              stroke="#5c4db8"
              strokeWidth="1.5"
            />
            <ellipse
              cx="25"
              cy="365"
              rx="46"
              ry="14"
              transform="rotate(-18 25 365)"
              stroke="#5c4db8"
              strokeWidth="1.5"
            />
          </svg>
          {/* Chrome 4-point sparkles */}
          <svg
            viewBox="0 0 32 32"
            className={`absolute left-1.5 top-7 text-[#5c4db8] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] ${
              compact ? 'h-4 w-4' : 'h-7 w-7'
            }`}
            fill="currentColor"
          >
            <path d="M16 0L19.5 12.5L32 16L19.5 19.5L16 32L12.5 19.5L0 16L12.5 12.5Z" />
          </svg>
          <svg
            viewBox="0 0 32 32"
            className={`absolute bottom-7 right-1.5 text-[#ff4fa3] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] ${
              compact ? 'h-4 w-4' : 'h-7 w-7'
            }`}
            fill="currentColor"
          >
            <path d="M16 0L19.5 12.5L32 16L19.5 19.5L16 32L12.5 19.5L0 16L12.5 12.5Z" />
          </svg>
          {/* Mini Y2K barcode */}
          <div
            className={`absolute bottom-1 left-1/2 flex -translate-x-1/2 items-end gap-[1.5px] opacity-65 ${
              compact ? 'h-1.5' : 'h-2.5'
            }`}
          >
            {[1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2].map((w, i) => (
              <span
                key={i}
                style={{ width: `${compact ? w * 0.7 : w}px` }}
                className="h-full bg-[#2b2733]"
              />
            ))}
          </div>
        </div>
      )

    case 'editorial-black':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <div className="absolute inset-2 border border-white/25" />
          {/* Editorial crop marks */}
          <span className="absolute left-1 top-0.5 font-mono text-[8px] text-white/40">+</span>
          <span className="absolute right-1 top-0.5 font-mono text-[8px] text-white/40">+</span>
          <span className="absolute bottom-0.5 left-1 font-mono text-[8px] text-white/40">+</span>
          <span className="absolute bottom-0.5 right-1 font-mono text-[8px] text-white/40">+</span>
        </div>
      )

    case 'wedding-gold':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Double metallic gold hairline frame */}
          <div className="absolute inset-1.5 border border-[#d9a441]/80" />
          <div className="absolute inset-2.5 border border-[#d9a441]/40" />
          {/* Botanical floral gold corners */}
          <svg
            viewBox="0 0 60 60"
            className={`absolute left-1.5 top-1.5 text-[#c8922d]/85 ${compact ? 'h-6 w-6' : 'h-11 w-11'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M6 52 C8 28, 22 12, 52 6" />
            <ellipse cx="18" cy="24" rx="7" ry="3.5" transform="rotate(-35 18 24)" fill="currentColor" opacity="0.35" />
            <ellipse cx="28" cy="14" rx="7" ry="3.5" transform="rotate(-15 28 14)" fill="currentColor" opacity="0.35" />
            <circle cx="10" cy="10" r="2.5" fill="currentColor" />
          </svg>
          <svg
            viewBox="0 0 60 60"
            className={`absolute bottom-1.5 right-1.5 rotate-180 text-[#c8922d]/85 ${compact ? 'h-6 w-6' : 'h-11 w-11'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M6 52 C8 28, 22 12, 52 6" />
            <ellipse cx="18" cy="24" rx="7" ry="3.5" transform="rotate(-35 18 24)" fill="currentColor" opacity="0.35" />
            <ellipse cx="28" cy="14" rx="7" ry="3.5" transform="rotate(-15 28 14)" fill="currentColor" opacity="0.35" />
            <circle cx="10" cy="10" r="2.5" fill="currentColor" />
          </svg>
        </div>
      )

    case 'birthday-confetti':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <svg viewBox="0 0 200 400" preserveAspectRatio="none" className="h-full w-full">
            {/* Scattered festive confetti pieces */}
            <circle cx="14" cy="24" r="4" fill="#ff5a5f" />
            <circle cx="186" cy="30" r="3.5" fill="#3b82f6" />
            <rect x="176" y="10" width="8" height="4" rx="1" transform="rotate(28 176 10)" fill="#10b981" />
            <rect x="18" y="8" width="7" height="4" rx="1" transform="rotate(-20 18 8)" fill="#a855f7" />
            <circle cx="10" cy="160" r="3" fill="#ec4899" />
            <rect x="188" y="190" width="7" height="3.5" rx="1" transform="rotate(42 188 190)" fill="#ff5a5f" />
            <circle cx="12" cy="310" r="3.5" fill="#10b981" />
            <circle cx="186" cy="340" r="4" fill="#a855f7" />
            <rect x="22" y="382" width="9" height="4" rx="1" transform="rotate(-15 22 382)" fill="#ff5a5f" />
            <rect x="165" y="384" width="8" height="4" rx="1" transform="rotate(24 165 384)" fill="#3b82f6" />
            <polygon points="100,382 103,389 110,389 104,393 106,400 100,396 94,400 96,393 90,389 97,389" fill="#f97316" />
          </svg>
        </div>
      )

    case 'cloud-dream':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Fluffy translucent clouds top & bottom */}
          <svg
            viewBox="0 0 120 40"
            className={`absolute -left-2 -top-1 text-white/80 ${compact ? 'w-14' : 'w-28'}`}
            fill="currentColor"
          >
            <circle cx="24" cy="24" r="14" />
            <circle cx="44" cy="18" r="16" />
            <circle cx="66" cy="24" r="13" />
            <rect x="20" y="22" width="50" height="14" />
          </svg>
          <svg
            viewBox="0 0 120 40"
            className={`absolute -bottom-1 -right-2 text-white/75 ${compact ? 'w-16' : 'w-32'}`}
            fill="currentColor"
          >
            <circle cx="34" cy="24" r="14" />
            <circle cx="56" cy="18" r="17" />
            <circle cx="80" cy="24" r="13" />
            <rect x="30" y="22" width="55" height="14" />
          </svg>
          {/* Twinkling stars */}
          <span className={`absolute right-3 top-2 text-[#ff7b9c] ${compact ? 'text-[8px]' : 'text-sm'}`}>
            ✦
          </span>
          <span className={`absolute bottom-8 left-2.5 text-[#7c9cf5] ${compact ? 'text-[8px]' : 'text-xs'}`}>
            ✧
          </span>
        </div>
      )

    case 'noir':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <div className="absolute inset-2 border border-[#1e1b19]/80" />
          <div className="absolute inset-[11px] border border-[#1e1b19]/20" />
        </div>
      )

    case 'newspaper':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Aged newsprint grain & double editorial border */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(#3a342c 0.75px, transparent 0.75px)',
              backgroundSize: '8px 8px',
            }}
          />
          <div className="absolute inset-1.5 border-2 border-[#26231f]/75" />
          <div className="absolute inset-[9px] border border-[#26231f]/35" />
        </div>
      )

    case 'matcha':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Soft cream inner cafe border + matcha leaf stamp */}
          <div className="absolute inset-1.5 rounded-[4px] border border-dashed border-[#14523b]/35" />
          <svg
            viewBox="0 0 40 40"
            className={`absolute right-2 top-2 text-[#14523b]/55 ${compact ? 'h-4 w-4' : 'h-7 w-7'}`}
            fill="currentColor"
          >
            <path d="M20 4C11 10 8 20 12 30C22 32 31 24 34 10C28 8 24 6 20 4Z" />
            <path d="M12 30L24 16" stroke="#c7f5df" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      )

    case 'disco-night':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Velvet spotlight + disco sparkles */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 80% 10%, rgba(255,90,140,0.35), transparent 45%), radial-gradient(circle at 15% 90%, rgba(254,166,25,0.28), transparent 45%)',
            }}
          />
          <div className="absolute inset-1.5 border border-[#ff7b9c]/45 shadow-[inset_0_0_12px_rgba(255,90,95,0.28)]" />
          <svg
            viewBox="0 0 32 32"
            className={`absolute left-2 top-8 text-[#ffd166] ${compact ? 'h-3.5 w-3.5' : 'h-6 w-6'}`}
            fill="currentColor"
          >
            <path d="M16 0L18.5 13.5L32 16L18.5 18.5L16 32L13.5 18.5L0 16L13.5 13.5Z" />
          </svg>
          <svg
            viewBox="0 0 32 32"
            className={`absolute bottom-8 right-2 text-[#ff7b9c] ${compact ? 'h-3.5 w-3.5' : 'h-6 w-6'}`}
            fill="currentColor"
          >
            <path d="M16 0L18.5 13.5L32 16L18.5 18.5L16 32L13.5 18.5L0 16L13.5 13.5Z" />
          </svg>
        </div>
      )

    case 'kpop-pastel':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Holographic K-pop idol photocard sparkles & cute corner bows */}
          <div className="absolute inset-1.5 rounded-[5px] border-2 border-dotted border-white/85" />
          <span
            className={`absolute left-2 top-7 text-[#ff5a8a] drop-shadow ${
              compact ? 'text-[9px]' : 'text-base'
            }`}
          >
            🎀
          </span>
          <span
            className={`absolute bottom-7 right-2 text-[#4ea8de] drop-shadow ${
              compact ? 'text-[9px]' : 'text-base'
            }`}
          >
            ✨
          </span>
          <span
            className={`absolute right-2 top-1/2 text-[#ff5a8a]/80 ${
              compact ? 'text-[8px]' : 'text-xs'
            }`}
          >
            ♥
          </span>
        </div>
      )

    case 'scrapbook':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Textured craft paper + realistic diagonal washi tape strips */}
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'radial-gradient(rgba(120,90,65,0.4) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          />
          {/* Top-left pink gingham washi tape */}
          <div
            className={`pattern-gingham absolute -left-3 top-2 -rotate-45 opacity-85 shadow-sm ${
              compact ? 'h-3 w-12' : 'h-5 w-20'
            }`}
          />
          {/* Bottom-right warm amber washi tape */}
          <div
            className={`absolute -right-3 bottom-6 -rotate-45 bg-[#f4c98e]/85 shadow-sm ${
              compact ? 'h-3 w-12' : 'h-5 w-20'
            }`}
          />
        </div>
      )

    case 'denim-stitch':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Double golden-amber contrast jeans stitching */}
          <div className="absolute inset-1.5 rounded-[2px] border border-dashed border-[#e8b96a]/85" />
          <div className="absolute inset-[9px] rounded-[2px] border border-dashed border-[#e8b96a]/35" />
          {/* 4 Brass Denim Rivets */}
          {[
            'left-2 top-2',
            'right-2 top-2',
            'left-2 bottom-2',
            'right-2 bottom-2',
          ].map((pos) => (
            <span
              key={pos}
              className={`absolute ${pos} ${
                compact ? 'h-1.5 w-1.5' : 'h-2.5 w-2.5'
              } rounded-full border border-[#8f5d24] bg-gradient-to-br from-[#f6d58e] to-[#b87b33] shadow-sm`}
            />
          ))}
        </div>
      )

    case 'cyber-neon':
      return (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {/* Neon glowing outer frame + CRT scanlines + HUD corner brackets */}
          <div className="absolute inset-0 border-2 border-[#00f5d4]/80 shadow-[inset_0_0_16px_rgba(0,245,212,0.35)]" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,245,212,0.35) 0px, rgba(0,245,212,0.35) 1px, transparent 1px, transparent 4px)',
            }}
          />
          {/* Corner HUD brackets */}
          <div className="absolute left-2 top-2 h-3.5 w-3.5 border-l-2 border-t-2 border-[#a855f7]" />
          <div className="absolute right-2 top-2 h-3.5 w-3.5 border-r-2 border-t-2 border-[#a855f7]" />
          <div className="absolute bottom-2 left-2 h-3.5 w-3.5 border-b-2 border-l-2 border-[#a855f7]" />
          <div className="absolute bottom-2 right-2 h-3.5 w-3.5 border-b-2 border-r-2 border-[#a855f7]" />
        </div>
      )

    default:
      return null
  }
}
