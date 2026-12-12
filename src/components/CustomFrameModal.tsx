import React from 'react'
import { Sparkles, X } from 'lucide-react'
import { Language, PhotoboothTemplate, SlotShape } from '../types'
import { PhotoStrip } from './PhotoStrip'

interface CustomFrameModalProps {
  open: boolean
  lang: Language
  nextNumber: number
  onClose: () => void
  onSave: (template: PhotoboothTemplate) => void
}

export function CustomFrameModal({
  open,
  lang,
  nextNumber,
  onClose,
  onSave,
}: CustomFrameModalProps) {
  const [name, setName] = React.useState('My Custom Booth')
  const [poses, setPoses] = React.useState<2 | 3 | 4 | 6>(4)
  const [useGradient, setUseGradient] = React.useState(true)
  const [color1, setColor1] = React.useState('#ffdce2')
  const [color2, setColor2] = React.useState('#cfe8ff')
  const [textColor, setTextColor] = React.useState('#3a2529')
  const [slotShape, setSlotShape] = React.useState<SlotShape>('rounded')
  const [headerText, setHeaderText] = React.useState('★ MY STUDIO')
  const [footerLeft, setFooterLeft] = React.useState('KILAT CUSTOM')
  const [footerRight, setFooterRight] = React.useState('2026')

  if (!open) return null

  const slotRadius =
    slotShape === 'sharp' ? 0 : slotShape === 'rounded' ? 10 : slotShape === 'arch' ? 14 : 24

  const previewTemplate: PhotoboothTemplate = {
    id: `custom-${Date.now()}`,
    number: nextNumber,
    name: name.trim() || 'Custom Frame',
    category: 'custom',
    categoryLabel: { id: 'Frame Saya', en: 'My Frame' },
    description: {
      id: 'Template photobooth buatan sendiri dengan warna & bentuk pilihanmu.',
      en: 'Your custom-designed photobooth template with bespoke colors & slot shape.',
    },
    defaultPoses: poses,
    layout: poses === 6 ? 'grid-2x3' : poses === 2 ? 'strip-2' : poses === 3 ? 'strip-3' : 'strip-4',
    bgColor: color1,
    bgGradient: useGradient ? `linear-gradient(165deg, ${color1} 0%, ${color2} 100%)` : undefined,
    borderColor: color2,
    textColor,
    accentColor: '#ff5a5f',
    slotBg: '#d8d2d0',
    slotRadius,
    slotShape,
    headerText: headerText.trim() || undefined,
    footerLeft: footerLeft.trim() || 'KILATSTUDIO',
    footerRight: footerRight.trim() || '2026',
    isCustom: true,
  }

  const handleSave = () => {
    onSave(previewTemplate)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
      <div className="animate-modal-enter max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#e2bebc]/50 bg-[#fdf7f4]/95 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-[#1a1615]/95">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between border-b border-[#e2bebc]/45 pb-4 dark:border-[#2e2623]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ffdad8] text-[#b52330] dark:bg-[#461c21] dark:text-[#ff8a8e]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1e1b19] dark:text-[#f7efeb]">
                {lang === 'id' ? 'Buat Template Frame Sendiri' : 'Custom Frame Builder'}
              </h2>
              <p className="text-xs text-[#6b5452] dark:text-[#a89590]">
                {lang === 'id'
                  ? 'Rancang warna, gradasi, bentuk lubang foto, dan teks sesukamu'
                  : 'Design colors, gradients, slot shapes, and custom captions'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-[#5a403f] hover:bg-[#eee7e3] dark:text-[#cfc0bc] dark:hover:bg-[#2a2320]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Live Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f4ece8] p-5 dark:bg-[#12100f] md:col-span-5">
            <div className="w-[170px]">
              <PhotoStrip
                template={previewTemplate}
                poseCount={poses}
                photos={Array(poses).fill(null)}
                compact
              />
            </div>
          </div>

          {/* Builder Controls */}
          <div className="space-y-4 md:col-span-7">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#5a403f] dark:text-[#cfc0bc]">
                {lang === 'id' ? 'Nama Template' : 'Template Name'}
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#e2bebc] bg-white px-3.5 py-2 text-sm font-semibold text-[#1e1b19] focus:border-[#ff5a5f] focus:outline-none dark:border-[#3a302d] dark:bg-[#241f1d] dark:text-[#f7efeb]"
              />
            </div>

            {/* Pose Count & Slot Shape */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5a403f] dark:text-[#cfc0bc]">
                  {lang === 'id' ? 'Jumlah Pose' : 'Pose Count'}
                </label>
                <div className="flex gap-1.5">
                  {([2, 3, 4, 6] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPoses(p)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                        poses === p
                          ? 'bg-[#1e1b19] text-white dark:bg-[#ff5a5f]'
                          : 'bg-[#f4ece8] text-[#5a403f] dark:bg-[#241f1d] dark:text-[#cfc0bc]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5a403f] dark:text-[#cfc0bc]">
                  {lang === 'id' ? 'Bentuk Lubang Foto' : 'Slot Shape'}
                </label>
                <div className="grid grid-cols-2 gap-1">
                  {(
                    [
                      { id: 'sharp', label: lang === 'id' ? 'Kotak' : 'Sharp' },
                      { id: 'rounded', label: 'Rounded' },
                      { id: 'arch', label: 'Arch' },
                      { id: 'pill', label: 'Soft Pill' },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSlotShape(s.id)}
                      className={`rounded-lg py-1 text-[11px] font-bold transition ${
                        slotShape === s.id
                          ? 'bg-[#b52330] text-white'
                          : 'bg-[#f4ece8] text-[#5a403f] dark:bg-[#241f1d] dark:text-[#cfc0bc]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="rounded-xl border border-[#e2bebc]/60 bg-white p-3.5 dark:border-[#362d2a] dark:bg-[#241f1d]">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-[#1e1b19] dark:text-[#f7efeb]">
                  {lang === 'id' ? 'Warna & Gradasi Frame' : 'Frame Colors & Gradient'}
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#5a403f] dark:text-[#cfc0bc]">
                  <input
                    type="checkbox"
                    checked={useGradient}
                    onChange={(e) => setUseGradient(e.target.checked)}
                    className="accent-[#ff5a5f]"
                  />
                  <span>{lang === 'id' ? 'Pakai Gradasi' : 'Use Gradient'}</span>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="color"
                    value={color1}
                    onChange={(e) => setColor1(e.target.value)}
                    className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span>{lang === 'id' ? 'Utama' : 'Primary'}</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="color"
                    disabled={!useGradient}
                    value={color2}
                    onChange={(e) => setColor2(e.target.value)}
                    className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent disabled:opacity-35"
                  />
                  <span>{lang === 'id' ? 'Gradasi' : 'Second'}</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span>{lang === 'id' ? 'Teks' : 'Text'}</span>
                </label>
              </div>
            </div>

            {/* Header & Footer Text */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#5a403f] dark:text-[#b8a5a0]">
                  Header
                </label>
                <input
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                  className="w-full rounded-lg border border-[#e2bebc] bg-white px-2.5 py-1.5 text-xs dark:border-[#3a302d] dark:bg-[#241f1d]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#5a403f] dark:text-[#b8a5a0]">
                  Footer Kiri
                </label>
                <input
                  value={footerLeft}
                  onChange={(e) => setFooterLeft(e.target.value)}
                  className="w-full rounded-lg border border-[#e2bebc] bg-white px-2.5 py-1.5 text-xs dark:border-[#3a302d] dark:bg-[#241f1d]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#5a403f] dark:text-[#b8a5a0]">
                  Footer Kanan
                </label>
                <input
                  value={footerRight}
                  onChange={(e) => setFooterRight(e.target.value)}
                  className="w-full rounded-lg border border-[#e2bebc] bg-white px-2.5 py-1.5 text-xs dark:border-[#3a302d] dark:bg-[#241f1d]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={onClose}
                className="rounded-xl border border-[#e2bebc] px-4 py-2.5 text-xs font-bold text-[#5a403f] hover:bg-[#f4ece8] dark:border-[#3a302d] dark:text-[#cfc0bc]"
              >
                {lang === 'id' ? 'Batal' : 'Cancel'}
              </button>
              <button
                onClick={handleSave}
                className="rounded-xl bg-[#ff5a5f] px-5 py-2.5 font-display text-xs font-bold text-white shadow-sm transition hover:bg-[#e5484d]"
              >
                {lang === 'id' ? 'Simpan ke Galeri' : 'Save to Gallery'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
