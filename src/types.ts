export type Language = 'id' | 'en'

export type AppStep = 'home' | 'gallery' | 'prep' | 'camera' | 'editor' | 'result'

export type TemplateCategory =
  | 'all'
  | 'canva'
  | 'korean-4cut'
  | 'retro-film'
  | 'y2k'
  | 'minimalis'
  | 'acara-spesial'
  | 'custom'

export type LayoutType = 'strip-4' | 'strip-3' | 'grid-2x2' | 'strip-2' | 'grid-2x3'

export type SlotShape = 'sharp' | 'rounded' | 'arch' | 'pill'

export type CameraFilterId =
  | 'natural'
  | 'soft-glow'
  | 'bw'
  | 'warm-film'
  | 'cool-seoul'
  | 'vintage-sepia'

export type LightingMode = 'softbox' | 'spotlight' | 'neon'

export type FramePatternId =
  | 'solid'
  | 'gingham'
  | 'holographic'
  | 'marble'
  | 'classic-black'
  | 'custom-image'

export type StoryBgStyle = 'warm-cream' | 'dark-cinema' | 'pastel-dream' | 'blur-photo'

export interface AnalogEffects {
  filmGrain: boolean
  dateStamp: boolean
  vignette: boolean
}

export interface ImageTemplateSlot {
  x: number // percentage 0..100
  y: number // percentage 0..100
  w: number // percentage 0..100
  h: number // percentage 0..100
  radius?: number // px at 600px base width
  rotate?: number // degrees
}

export interface PhotoboothTemplate {
  id: string
  number: number
  name: string
  category: Exclude<TemplateCategory, 'all'>
  categoryLabel: { id: string; en: string }
  description: { id: string; en: string }
  defaultPoses: 2 | 3 | 4 | 6
  layout: LayoutType
  bgColor: string
  bgGradient?: string
  patternClass?: string
  borderColor: string
  textColor: string
  accentColor: string
  slotBg: string
  slotRadius: number
  slotShape?: SlotShape
  headerText?: string
  headerSubtext?: string
  footerLeft: string
  footerRight: string
  isCustom?: boolean
  imageTemplateUrl?: string
  imageSlots?: ImageTemplateSlot[]
  specialStyle?:
    | 'kodak-sprocket'
    | 'polaroid-cream'
    | 'y2k-chrome'
    | 'wedding-gold'
    | 'birthday-confetti'
    | 'newspaper'
    | 'scrapbook'
    | 'denim-stitch'
    | 'cyber-neon'
    | 'kpop-pastel'
    | 'disco-night'
    | 'cloud-dream'
    | 'matcha'
    | 'noir'
    | 'editorial-black'
    | 'life4cuts'
}

export interface SessionConfig {
  poseCount: 2 | 3 | 4 | 6
  printPackage: '1-sheet' | '2-sheet' | '4-sheet'
  paymentMethod: 'qris' | 'ewallet' | 'voucher'
  timerSeconds: 3 | 5 | 10
  allowRetake: boolean
  saveBoomerang: boolean
  lightingMode: LightingMode
}

export interface PlacedSticker {
  id: string
  stickerId: string
  kind?: 'emoji' | 'text'
  emoji: string
  text?: string
  textColor?: string
  textFont?: 'display' | 'serif' | 'hand' | 'mono'
  label: string
  x: number // percentage 0..100
  y: number // percentage 0..100
  size: number // px (16..120)
  rotation: number // deg (-180..180)
}

export interface DoodleStroke {
  id: string
  color: string
  width: number
  points: { x: number; y: number }[] // normalized 0..100
}

export interface PhotoTransform {
  zoom: number // 0.7..2.4
  offsetX: number // -50..50 (%)
  offsetY: number // -50..50 (%)
  rotation: number // -180..180 (deg)
}

export interface EditorCustomization {
  pattern: FramePatternId
  customColor: string | null
  customBgDataUrl: string | null
  stickers: PlacedSticker[]
  doodles: DoodleStroke[]
  footerTitle: string
  footerDate: string
  filterOverride: CameraFilterId
  analogEffects: AnalogEffects
  photoTransforms?: Record<number, PhotoTransform>
}

export interface StickerDefinition {
  id: string
  label: { id: string; en: string }
  emoji: string
  color?: string
}

export interface SavedAlbumItem {
  id: string
  createdAt: string
  templateName: string
  poseCount: number
  dataUrl: string
}
