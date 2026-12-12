import {
  ArrowRight,
  Camera,
  Download,
  Film,
  Images,
  LayoutGrid,
  Music2,
  PenTool,
  Plus,
  Smartphone,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { Language, PhotoboothTemplate } from '../types'
import { PHOTOBOOTH_TEMPLATES } from '../data/templates'
import { PhotoStrip } from './PhotoStrip'
import { ScrollReveal } from './ScrollReveal'

interface HomeScreenProps {
  lang: Language
  albumCount: number
  onStartPhoto: () => void
  onSelectFeaturedTemplate: (template: PhotoboothTemplate) => void
  onOpenAlbum: () => void
  onOpenCustomBuilder: () => void
}

export function HomeScreen({
  lang,
  albumCount,
  onStartPhoto,
  onSelectFeaturedTemplate,
  onOpenAlbum,
  onOpenCustomBuilder,
}: HomeScreenProps) {
  const featuredLeft = PHOTOBOOTH_TEMPLATES[0] // About You — The 1975
  const featuredCenter = PHOTOBOOTH_TEMPLATES[2] // Glue Song — Beabadoobee
  const featuredRight = PHOTOBOOTH_TEMPLATES[1] // Yellow — Coldplay

  const spotlightTemplates = [
    PHOTOBOOTH_TEMPLATES[0], // About You — The 1975
    PHOTOBOOTH_TEMPLATES[3], // Golden Hour — JVKE
    PHOTOBOOTH_TEMPLATES[4], // Birds of a Feather — Billie
    PHOTOBOOTH_TEMPLATES[6], // RS Panasea — Pop Yellow
  ]

  const steps = [
    {
      num: '01',
      icon: LayoutGrid,
      title: lang === 'id' ? 'Pilih Template' : 'Pick a Template',
      desc:
        lang === 'id'
          ? '16+ koleksi frame Korea, 35mm, Y2K, hingga frame buatanmu sendiri.'
          : '16+ Korean 4-Cut, 35mm film, Y2K frames, or build your own.',
    },
    {
      num: '02',
      icon: Camera,
      title: lang === 'id' ? 'Sesi Kamera Live' : 'Live Camera Session',
      desc:
        lang === 'id'
          ? 'Auto-Capture hands-free, Pose Guide, filter warna & efek analog.'
          : 'Hands-free Auto-Capture, Pose Guide, live filters & analog FX.',
    },
    {
      num: '03',
      icon: Wand2,
      title: lang === 'id' ? 'Edit Stiker & Doodle' : 'Stickers & Doodle',
      desc:
        lang === 'id'
          ? 'Tempel stiker lucu, teks bebas, coretan pena & upload background.'
          : 'Add cute stickers, custom text, hand doodles & custom backgrounds.',
    },
    {
      num: '04',
      icon: Download,
      title: lang === 'id' ? 'Download HD & Cetak' : 'HD Export & Print',
      desc:
        lang === 'id'
          ? 'Simpan PNG 300 DPI, Boomerang, IG Story 9:16, atau cetak 4R.'
          : 'Save 300 DPI PNG, Boomerang, 9:16 IG Story, or 4R physical print.',
    },
  ]

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 sm:py-10 lg:py-14">
      {/* 1. Hero Split */}
      <section className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12">
        {/* Left Copy & CTAs */}
        <div className="lg:col-span-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e2bebc]/65 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#92001b] shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#221d1b] dark:text-[#ffb3b0]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff5a5f]" />
            <span>
              {lang === 'id'
                ? 'Studio Photobooth Pribadi • Gratis & Tanpa Login'
                : 'Personal Photobooth Studio • Free & Instant'}
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-[#1e1b19] sm:text-5xl lg:text-[54px] dark:text-[#f7efeb]">
            {lang === 'id' ? (
              <>
                Abadikan Momen Seru{' '}
                <span className="bg-gradient-to-r from-[#ff5a5f] to-[#b52330] bg-clip-text text-transparent">
                  Ala Photobox Studio
                </span>
              </>
            ) : (
              <>
                Capture Playful Moments{' '}
                <span className="bg-gradient-to-r from-[#ff5a5f] to-[#b52330] bg-clip-text text-transparent">
                  Like a Boutique Booth
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#5a403f] sm:text-base dark:text-[#b8a5a0]">
            {lang === 'id'
              ? 'Pilih dari 16+ frame estetik, foto bareng dengan kamera live & auto-timer, hias pakai stiker atau coretan tangan, lalu simpan langsung dalam kualitas HD atau format IG Story.'
              : 'Choose from 16+ curated frames, shoot hands-free with live camera & auto-timer, decorate with stickers or doodles, and export in HD PNG or 9:16 IG Story format.'}
          </p>

          {/* Main Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <button
              onClick={onStartPhoto}
              className="btn-studio-primary inline-flex w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 font-display text-sm font-extrabold sm:w-auto sm:px-7 sm:py-4 sm:text-base"
            >
              <Camera className="h-5 w-5" />
              <span>{lang === 'id' ? 'Mulai Foto Sekarang' : 'Start Photo Session'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <button
                onClick={onOpenCustomBuilder}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#e2bebc]/80 bg-white/85 px-4 py-3.5 font-display text-xs font-bold text-[#1e1b19] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#ff5a5f] hover:bg-white sm:flex-initial sm:px-5 sm:py-4 sm:text-sm dark:border-white/10 dark:bg-[#221d1b] dark:text-[#f7efeb] dark:hover:border-[#ff5a5f]"
              >
                <Plus className="h-4 w-4 text-[#b52330] dark:text-[#ff8a8e]" />
                <span>{lang === 'id' ? 'Buat Frame' : 'Custom Frame'}</span>
              </button>

              {albumCount > 0 && (
                <button
                  onClick={onOpenAlbum}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#e2bebc]/70 bg-[#faf2ee]/85 px-4 py-3.5 font-display text-xs font-bold text-[#5a403f] transition hover:border-[#ff5a5f] hover:text-[#1e1b19] sm:flex-initial sm:py-4 sm:text-sm dark:border-white/10 dark:bg-[#1e1a18] dark:text-[#cfc0bc]"
                >
                  <Images className="h-4 w-4 text-[#b52330] dark:text-[#ff8a8e]" />
                  <span>
                    {lang === 'id' ? 'Album' : 'Album'} ({albumCount})
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Studio Metrics Strip */}
          <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-[#e2bebc]/40 pt-5 dark:border-white/10">
            <div>
              <div className="font-display text-2xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                24+
              </div>
              <div className="text-[11px] font-medium text-[#6b5452] dark:text-[#a89590]">
                {lang === 'id' ? 'Frame Studio' : 'Studio Frames'}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                300 DPI
              </div>
              <div className="text-[11px] font-medium text-[#6b5452] dark:text-[#a89590]">
                {lang === 'id' ? 'Kualitas Cetak' : 'Print Quality'}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-[#b52330] dark:text-[#ff8a8e]">
                100%
              </div>
              <div className="text-[11px] font-medium text-[#6b5452] dark:text-[#a89590]">
                {lang === 'id' ? 'Gratis & Privat' : 'Free & Private'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Fanned Photobooth Strips Showcase */}
        <div className="relative flex min-h-[290px] items-center justify-center sm:min-h-[410px] lg:col-span-6">
          <div
            className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl sm:h-80 sm:w-80"
            style={{
              background:
                'radial-gradient(circle, rgba(255,90,95,0.22) 0%, rgba(254,166,25,0.14) 60%, transparent 100%)',
            }}
          />

          <div className="relative flex items-center justify-center">
            <button
              onClick={() => onSelectFeaturedTemplate(featuredLeft)}
              title={featuredLeft.name}
              className="group relative -mr-5 w-[84px] -rotate-12 transition-all duration-500 ease-out hover:z-30 hover:-translate-y-3 hover:scale-105 hover:-rotate-6 sm:-mr-8 sm:w-[126px]"
            >
              <PhotoStrip
                template={featuredLeft}
                poseCount={featuredLeft.defaultPoses}
                photos={Array(featuredLeft.defaultPoses).fill(null)}
                compact
              />
            </button>

            <button
              onClick={() => onSelectFeaturedTemplate(featuredCenter)}
              title={featuredCenter.name}
              className="group relative z-20 w-[108px] transition-all duration-500 ease-out hover:-translate-y-3 hover:scale-105 sm:w-[156px]"
            >
              <PhotoStrip
                template={featuredCenter}
                poseCount={featuredCenter.defaultPoses}
                photos={Array(featuredCenter.defaultPoses).fill(null)}
                compact
              />
            </button>

            <button
              onClick={() => onSelectFeaturedTemplate(featuredRight)}
              title={featuredRight.name}
              className="group relative -ml-5 w-[84px] rotate-12 transition-all duration-500 ease-out hover:z-30 hover:-translate-y-3 hover:scale-105 hover:rotate-6 sm:-ml-8 sm:w-[126px]"
            >
              <PhotoStrip
                template={featuredRight}
                poseCount={featuredRight.defaultPoses}
                photos={Array(featuredRight.defaultPoses).fill(null)}
                compact
              />
            </button>
          </div>

          <div className="studio-card pointer-events-none absolute -bottom-2 left-4 hidden items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-bold text-[#1e1b19] sm:flex dark:text-[#f7efeb]">
            <Sparkles className="h-4 w-4 text-[#fea619]" />
            <span>300 DPI • HD Print Ready</span>
          </div>
          <div className="studio-card pointer-events-none absolute right-4 top-2 hidden items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-bold text-[#1e1b19] sm:flex dark:text-[#f7efeb]">
            <span className="h-2 w-2 rounded-full bg-[#00a879]" />
            <span>{lang === 'id' ? 'Klik strip untuk langsung coba' : 'Click any strip to try'}</span>
          </div>
        </div>
      </section>

      {/* 2. Studio Feature Bento Grid */}
      <section className="mt-20">
        <ScrollReveal>
          <div className="mb-7 max-w-xl">
            <div className="text-xs font-bold tracking-widest text-[#b52330] uppercase dark:text-[#ff8a8e]">
              {lang === 'id' ? 'Fitur Unggulan Studio' : 'Studio Highlights'}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#1e1b19] sm:text-3xl dark:text-[#f7efeb]">
              {lang === 'id'
                ? 'Semua Sensasi Photobox Mall, Langsung di Layarmu'
                : 'Every Boutique Photo Booth Feature, Right in Your Browser'}
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Bento Card 1 (Large): Auto-Capture & Pose Guide */}
          <ScrollReveal delay={40} className="md:col-span-7">
            <div className="studio-card group flex h-full transform-gpu flex-col justify-between rounded-[24px] p-6 hover:-translate-y-2.5 hover:scale-[1.014] hover:border-[#ff5a5f]/45 hover:shadow-[0_28px_56px_-18px_rgba(181,35,48,0.18)] dark:hover:border-[#ff5a5f]/45 dark:hover:shadow-[0_28px_56px_-14px_rgba(0,0,0,0.75)]">
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffdad8] text-[#b52330] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-3 group-hover:scale-110 dark:bg-[#461c21] dark:text-[#ff8a8e]">
                  <Camera className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id'
                    ? 'Auto-Capture Hands-Free & Ide Pose Random'
                    : 'Hands-Free Auto-Capture & Pose Guide'}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#5a403f] dark:text-[#b8a5a0]">
                  {lang === 'id'
                    ? 'Cukup klik sekali, kamera hitung mundur otomatis pose demi pose lengkap dengan efek flash, suara shutter, dan panduan pose seru biar nggak pernah mati gaya.'
                    : 'Click once and shoot pose after pose automatically with countdown beeps, shutter flash, and playful on-screen pose ideas.'}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {['✌️ Peace Sign', '🫶 Finger Heart', '😄 Candid Laugh', '😎 Editorial Cool'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#e2bebc]/60 bg-[#faf2ee] px-3 py-1 text-xs font-bold text-[#5a403f] dark:border-white/10 dark:bg-[#241f1d] dark:text-[#cfc0bc]"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>
          </ScrollReveal>

          {/* Bento Card 2: Analog 35mm Optical FX */}
          <ScrollReveal delay={110} className="md:col-span-5">
            <div className="studio-card group flex h-full transform-gpu flex-col justify-between rounded-[24px] p-6 hover:-translate-y-2.5 hover:scale-[1.014] hover:border-[#fea619]/55 hover:shadow-[0_28px_56px_-18px_rgba(133,83,0,0.18)] dark:hover:border-[#fea619]/45 dark:hover:shadow-[0_28px_56px_-14px_rgba(0,0,0,0.75)]">
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffddb8] text-[#855300] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-3 group-hover:scale-110 dark:bg-[#473010] dark:text-[#ffd18c]">
                  <Film className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id' ? '6 Filter & Efek Analog 35mm' : '6 Filters & 35mm Analog FX'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5a403f] dark:text-[#b8a5a0]">
                  {lang === 'id'
                    ? 'Dari Seoul Soft Glow sampai Vintage 98 lengkap dengan 35mm Film Grain, Soft Vignette, dan Date Stamp oranye klasik.'
                    : 'From Seoul Soft Glow to Vintage 98 with authentic 35mm Film Grain, Soft Vignette, and classic amber Date Stamp.'}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-xl bg-[#191716] px-4 py-2.5 font-mono text-xs font-bold text-[#ff9f38]">
                <span>KODAK 35MM • GRAIN ON</span>
                <span>&apos;26 12 12</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Bento Card 3: Sticker, Doodle & Custom BG */}
          <ScrollReveal delay={160} className="md:col-span-5">
            <div className="studio-card group flex h-full transform-gpu flex-col justify-between rounded-[24px] p-6 hover:-translate-y-2.5 hover:scale-[1.014] hover:border-[#8b5cf6]/45 hover:shadow-[0_28px_56px_-18px_rgba(91,33,182,0.18)] dark:hover:border-[#a78bfa]/45 dark:hover:shadow-[0_28px_56px_-14px_rgba(0,0,0,0.75)]">
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5d8ff] text-[#5b21b6] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-3 group-hover:scale-110 dark:bg-[#332056] dark:text-[#d8c4ff]">
                  <PenTool className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id' ? 'Stiker, Teks Bebas & Doodle Pen' : 'Stickers, Custom Text & Doodle'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5a403f] dark:text-[#b8a5a0]">
                  {lang === 'id'
                    ? 'Geser & putar stiker lucu, tanda tangan langsung pakai Doodle Pen, tukar urutan pose, atau upload desain background Canva-mu sendiri!'
                    : 'Drag & rotate stickers, sign with Doodle Pen, swap poses, or upload your own custom Canva frame background.'}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-2 text-lg">
                <span>⭐</span>
                <span>🎀</span>
                <span>🦋</span>
                <span>✨</span>
                <span>🕶️</span>
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#f4ece8] px-2.5 py-1 text-[11px] font-bold text-[#5a403f] dark:bg-[#241f1d] dark:text-[#cfc0bc]">
                  <Music2 className="h-3 w-3 text-[#ff5a5f]" />
                  Booth Music
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Bento Card 4 (Large): Export IG Story 9:16, Boomerang & Print */}
          <ScrollReveal delay={220} className="md:col-span-7">
            <div className="studio-card group flex h-full transform-gpu flex-col justify-between rounded-[24px] p-6 hover:-translate-y-2.5 hover:scale-[1.014] hover:border-[#00a879]/45 hover:shadow-[0_28px_56px_-18px_rgba(0,108,76,0.18)] dark:hover:border-[#59ddaa]/45 dark:hover:shadow-[0_28px_56px_-14px_rgba(0,0,0,0.75)]">
              <div>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c9f7e4] text-[#005139] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-3 group-hover:scale-110 dark:bg-[#0f3f2f] dark:text-[#78fac4]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id'
                    ? 'Siap Upload IG Story (9:16), Boomerang & Cetak 4R'
                    : 'Ready for 9:16 IG Story, Boomerang & 4R Print'}
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#5a403f] dark:text-[#b8a5a0]">
                  {lang === 'id'
                    ? 'Download PNG HD 300 DPI, video Boomerang bergerak, atau langsung export format 1080×1920 untuk IG Story & TikTok—semua otomatis tersimpan di Album Saya.'
                    : 'Export 300 DPI HD PNG, animated Boomerang video, or 1080×1920 ready-to-post Story—auto-saved in My Album.'}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {['PNG HD 300 DPI', 'IG Story 1080×1920', 'Video Boomerang', 'Print 4R Glossy'].map(
                  (fmt) => (
                    <span
                      key={fmt}
                      className="rounded-full bg-[#c9f7e4]/65 px-3 py-1 text-xs font-bold text-[#005139] dark:bg-[#0f3f2f] dark:text-[#78fac4]"
                    >
                      ✓ {fmt}
                    </span>
                  ),
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Curated Template Spotlight */}
      <section className="mt-20">
        <ScrollReveal>
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-bold tracking-widest text-[#b52330] uppercase dark:text-[#ff8a8e]">
                {lang === 'id' ? 'Koleksi Terpopuler' : 'Popular Templates'}
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#1e1b19] sm:text-3xl dark:text-[#f7efeb]">
                {lang === 'id' ? 'Intip Beberapa Frame Favorit' : 'Preview Fan-Favorite Frames'}
              </h2>
            </div>
            <button
              onClick={onStartPhoto}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b52330] transition hover:underline dark:text-[#ff8a8e]"
            >
              <span>{lang === 'id' ? 'Lihat Semua 16 Template' : 'Explore All 16 Templates'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {spotlightTemplates.map((tpl, idx) => {
            const isSquare = tpl.layout === 'grid-2x2' || tpl.layout === 'strip-2'
            return (
              <ScrollReveal key={tpl.id} delay={idx * 80} className="flex">
                <div
                  onClick={() => onSelectFeaturedTemplate(tpl)}
                  className="studio-card group flex w-full cursor-pointer flex-col justify-between rounded-[20px] p-3 hover:-translate-y-1.5 hover:border-[#ff5a5f]/55 sm:rounded-[22px] sm:p-4"
                >
                  <div className="mb-3 flex h-[185px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-[#faf2ee] to-[#f3e9e4] p-2.5 sm:mb-3.5 sm:h-[250px] sm:rounded-2xl sm:p-4 dark:from-[#181413] dark:to-[#120f0e]">
                    <div
                      className={`transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105 ${
                        isSquare ? 'w-[116px] sm:w-[156px]' : 'w-[76px] sm:w-[100px]'
                      }`}
                    >
                      <PhotoStrip
                        template={tpl}
                        poseCount={tpl.defaultPoses}
                        photos={Array(tpl.defaultPoses).fill(null)}
                        compact
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#b52330] dark:text-[#ff8a8e]">
                      {tpl.categoryLabel[lang]} • {tpl.defaultPoses} Pose
                    </div>
                    <div className="mt-0.5 font-display text-sm font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                      {tpl.name}
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </section>

      {/* 4. 4-Step Flow Cards */}
      <section className="mt-20">
        <ScrollReveal>
          <div className="mb-6">
            <div className="text-xs font-bold tracking-widest text-[#b52330] uppercase dark:text-[#ff8a8e]">
              {lang === 'id' ? 'Alur Sesi Foto' : 'How It Works'}
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#1e1b19] sm:text-3xl dark:text-[#f7efeb]">
              {lang === 'id' ? '4 Langkah Mudah di KilatStudio' : '4 Simple Steps in KilatStudio'}
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, idx) => {
            const Icon = item.icon
            return (
              <ScrollReveal key={item.num} delay={idx * 85}>
                <div className="studio-card h-full rounded-[20px] p-5 hover:-translate-y-1">
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffdad8]/80 text-[#b52330] dark:bg-[#461c21] dark:text-[#ff8a8e]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#b5a29d]">{item.num}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6b5452] dark:text-[#a89590]">
                    {item.desc}
                  </p>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </section>

      {/* 5. Closing Studio CTA Banner */}
      <section className="mt-20">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1f1a19] via-[#2b1a1c] to-[#161312] p-8 text-white shadow-2xl sm:p-12">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl"
              style={{ background: 'rgba(255, 90, 95, 0.28)' }}
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#ffb3b0]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>KILATSTUDIO SELFIE BOOTH</span>
                </div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {lang === 'id'
                    ? 'Siap Bikin Strip Foto Estetikmu Hari Ini?'
                    : 'Ready to Shoot Your Aesthetic Photo Strip Today?'}
                </h2>
                <p className="mt-2 text-sm text-white/70">
                  {lang === 'id'
                    ? 'Tanpa install aplikasi, 100% jalan di browser lokalmu—foto tetap privat di perangkatmu.'
                    : 'No app install required, 100% in your browser—your photos stay private on your device.'}
                </p>
              </div>
              <button
                onClick={onStartPhoto}
                className="btn-studio-primary inline-flex shrink-0 items-center gap-2.5 rounded-2xl px-7 py-4 font-display text-sm font-extrabold"
              >
                <Camera className="h-5 w-5" />
                <span>{lang === 'id' ? 'Masuk ke Studio' : 'Enter the Booth'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  )
}
