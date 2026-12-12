import { EditorCustomization, PhotoboothTemplate, PhotoTransform, StoryBgStyle } from '../types'
import { CAMERA_FILTERS } from '../data/templates'

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image()
  if (!src.startsWith('data:') && !src.startsWith('blob:')) {
    img.crossOrigin = 'anonymous'
  }
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = (err) => reject(err)
    img.src = src
  })
  if (typeof img.decode === 'function') {
    try {
      await img.decode()
    } catch {
      // already loaded via onload
    }
  }
  return img
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  transform?: PhotoTransform,
) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return
  const imgRatio = iw / ih
  const targetRatio = dw / dh
  let sx = 0
  let sy = 0
  let sw = iw
  let sh = ih

  if (imgRatio > targetRatio) {
    sw = ih * targetRatio
    sx = (iw - sw) / 2
  } else {
    sh = iw / targetRatio
    sy = (ih - sh) / 2
  }

  if (
    transform &&
    (transform.zoom !== 1 ||
      transform.offsetX !== 0 ||
      transform.offsetY !== 0 ||
      transform.rotation !== 0)
  ) {
    ctx.save()
    const cx = dx + dw / 2
    const cy = dy + dh / 2
    ctx.translate(cx + (transform.offsetX / 100) * dw, cy + (transform.offsetY / 100) * dh)
    ctx.scale(transform.zoom, transform.zoom)
    ctx.rotate((transform.rotation * Math.PI) / 180)
    ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh)
    ctx.restore()
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
  }
}

export async function renderStripToCanvas(
  template: PhotoboothTemplate,
  poseCount: number,
  photos: (string | null)[],
  customization: EditorCustomization,
): Promise<HTMLCanvasElement> {
  // === Fast & Pixel-Exact Path for Uploaded Canva Image Templates ===
  const isOverriddenPattern =
    customization.pattern !== 'solid' || Boolean(customization.customColor)

  if (template.imageTemplateUrl && template.imageSlots && template.imageSlots.length > 0 && !isOverriddenPattern) {
    const width = 900
    const height = 2700
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!

    ctx.fillStyle = template.bgColor
    ctx.fillRect(0, 0, width, height)

    try {
      const tplImg = await loadImage(template.imageTemplateUrl)
      ctx.drawImage(tplImg, 0, 0, width, height)
    } catch {
      // fallback bgColor
    }

    const canvasFilter =
      CAMERA_FILTERS.find((f) => f.id === customization.filterOverride)?.canvasFilter ?? 'none'
    const analog = customization.analogEffects ?? {
      filmGrain: false,
      dateStamp: false,
      vignette: false,
    }
    const now = new Date()
    const stampText = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`

    for (let idx = 0; idx < template.imageSlots.length; idx++) {
      const slot = template.imageSlots[idx]
      const photo = photos[idx]
      if (!photo) continue

      const x = (slot.x / 100) * width
      const y = (slot.y / 100) * height
      const slotW = (slot.w / 100) * width
      const slotH = (slot.h / 100) * height
      const radius = (slot.radius ?? 0) * (width / 600)

      ctx.save()
      if (slot.rotate) {
        ctx.translate(x + slotW / 2, y + slotH / 2)
        ctx.rotate((slot.rotate * Math.PI) / 180)
        ctx.translate(-(x + slotW / 2), -(y + slotH / 2))
      }

      drawRoundedRect(ctx, x, y, slotW, slotH, radius)
      ctx.clip()

      try {
        const img = await loadImage(photo)
        ctx.filter = canvasFilter
        drawCoverImage(ctx, img, x, y, slotW, slotH, customization.photoTransforms?.[idx])
        ctx.filter = 'none'

        if (analog.vignette) {
          const vGrad = ctx.createRadialGradient(
            x + slotW / 2,
            y + slotH / 2,
            slotW * 0.25,
            x + slotW / 2,
            y + slotH / 2,
            slotW * 0.72,
          )
          vGrad.addColorStop(0, 'rgba(0,0,0,0)')
          vGrad.addColorStop(1, 'rgba(0,0,0,0.48)')
          ctx.fillStyle = vGrad
          ctx.fillRect(x, y, slotW, slotH)
        }

        if (analog.filmGrain) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)'
          for (let g = 0; g < 1200; g++) {
            ctx.fillRect(x + Math.random() * slotW, y + Math.random() * slotH, 2, 2)
          }
        }

        if (analog.dateStamp) {
          ctx.font = '700 24px monospace'
          ctx.textAlign = 'right'
          ctx.textBaseline = 'bottom'
          ctx.fillStyle = 'rgba(0,0,0,0.65)'
          ctx.fillText(stampText, x + slotW - 14, y + slotH - 12)
          ctx.fillStyle = '#ff9f38'
          ctx.fillText(stampText, x + slotW - 16, y + slotH - 14)
        }
      } catch {
        // ignore broken photo
      }
      ctx.restore()
    }

    // Doodles on Canva template
    for (const stroke of customization.doodles) {
      if (stroke.points.length < 2) continue
      ctx.save()
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.width * 2.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      stroke.points.forEach((pt, i) => {
        const px = (pt.x / 100) * width
        const py = (pt.y / 100) * height
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.stroke()
      ctx.restore()
    }

    // Stickers & Text Stickers on Canva template
    for (const sticker of customization.stickers) {
      const sx = (sticker.x / 100) * width
      const sy = (sticker.y / 100) * height
      ctx.save()
      ctx.translate(sx, sy)
      ctx.rotate((sticker.rotation * Math.PI) / 180)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      if (sticker.kind === 'text' && sticker.text) {
        const fontSize = Math.round(sticker.size * 0.52 * (width / 340))
        const fontFamily =
          sticker.textFont === 'serif'
            ? 'italic 700 ' + fontSize + 'px Georgia, serif'
            : sticker.textFont === 'hand'
              ? '700 ' + fontSize + 'px "Caveat", cursive'
              : sticker.textFont === 'mono'
                ? '700 ' + fontSize + 'px monospace'
                : '800 ' + fontSize + 'px "Plus Jakarta Sans", sans-serif'
        ctx.font = fontFamily
        ctx.fillStyle = sticker.textColor ?? '#1e1b19'
        ctx.fillText(sticker.text, 0, 0)
      } else {
        const fontSize = Math.round(sticker.size * (width / 340))
        ctx.font = `${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`
        ctx.fillText(sticker.emoji, 0, 0)
      }
      ctx.restore()
    }

    return canvas
  }

  const isGrid =
    (template.layout === 'grid-2x2' && poseCount === 4) ||
    poseCount === 6 ||
    (template.layout === 'strip-2' && poseCount === 2 && template.specialStyle === 'wedding-gold') ||
    (template.layout === 'strip-2' && poseCount === 2 && template.specialStyle === 'newspaper')

  const cols = isGrid ? 2 : 1
  const rows = Math.ceil(poseCount / cols)

  const width = isGrid ? 1200 : 900
  const isKodak =
    template.specialStyle === 'kodak-sprocket' &&
    customization.pattern === 'solid' &&
    !customization.customColor

  const padX = isKodak ? 110 : 56
  const padTop = template.headerText ? 115 : 56
  const padBottom =
    template.specialStyle === 'polaroid-cream' || template.specialStyle === 'scrapbook'
      ? 150
      : 108
  const gap = 28

  const slotW = (width - padX * 2 - gap * (cols - 1)) / cols
  const slotH = isGrid ? Math.round(slotW * 1.05) : Math.round(slotW * 0.775)
  const height = padTop + rows * slotH + (rows - 1) * gap + padBottom

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // 1. Background Fill / Pattern
  const effectivePattern = customization.pattern
  const bgColor =
    effectivePattern === 'classic-black'
      ? '#191716'
      : customization.customColor ?? template.bgColor

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, width, height)

  if (effectivePattern === 'custom-image' && customization.customBgDataUrl) {
    try {
      const bgImg = await loadImage(customization.customBgDataUrl)
      drawCoverImage(ctx, bgImg, 0, 0, width, height)
    } catch {
      // fallback solid
    }
  } else if (effectivePattern === 'gingham') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(255, 182, 193, 0.55)'
    const tile = 54
    for (let x = 0; x < width; x += tile * 2) {
      ctx.fillRect(x, 0, tile, height)
    }
    for (let y = 0; y < height; y += tile * 2) {
      ctx.fillRect(0, y, width, tile)
    }
  } else if (effectivePattern === 'holographic') {
    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, '#ffd6e8')
    grad.addColorStop(0.28, '#fff0c2')
    grad.addColorStop(0.56, '#c7f9e5')
    grad.addColorStop(0.8, '#d5e5ff')
    grad.addColorStop(1, '#f3d4ff')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
  } else if (effectivePattern === 'marble') {
    ctx.fillStyle = '#f6f3f0'
    ctx.fillRect(0, 0, width, height)
    const rg1 = ctx.createRadialGradient(width * 0.2, height * 0.2, 40, width * 0.2, height * 0.2, width * 0.7)
    rg1.addColorStop(0, 'rgba(196,178,168,0.32)')
    rg1.addColorStop(1, 'rgba(196,178,168,0)')
    ctx.fillStyle = rg1
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = 'rgba(155,140,132,0.28)'
    ctx.lineWidth = 8
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo(0, height * (0.12 * i))
      ctx.bezierCurveTo(
        width * 0.3,
        height * (0.12 * i + 0.08),
        width * 0.7,
        height * (0.12 * i - 0.05),
        width,
        height * (0.12 * i + 0.14),
      )
      ctx.stroke()
    }
  } else if (effectivePattern === 'solid' && !customization.customColor && template.bgGradient) {
    const colors = template.bgGradient.match(/#[0-9a-fA-F]{3,8}/g)
    if (colors && colors.length >= 2) {
      const grad = ctx.createLinearGradient(0, 0, 0, height)
      colors.forEach((c, idx) => grad.addColorStop(idx / (colors.length - 1), c))
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    }
  } else if (effectivePattern === 'solid' && !customization.customColor && template.specialStyle === 'cyber-neon') {
    ctx.strokeStyle = 'rgba(0,245,212,0.18)'
    ctx.lineWidth = 2
    for (let x = 0; x < width; x += 36) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
    for (let y = 0; y < height; y += 36) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
    ctx.strokeStyle = '#00f5d4'
    ctx.lineWidth = 10
    ctx.strokeRect(5, 5, width - 10, height - 10)
  }

  // Kodak sprocket holes & bespoke template canvas decorations
  if (isKodak) {
    ctx.fillStyle = '#fff8f5'
    const holeCount = 16
    const step = (height - 80) / holeCount
    for (let i = 0; i < holeCount; i++) {
      const y = 40 + i * step
      drawRoundedRect(ctx, 26, y, 36, 48, 6)
      ctx.fill()
      drawRoundedRect(ctx, width - 62, y, 36, 48, 6)
      ctx.fill()
    }
  } else if (effectivePattern === 'solid' && !customization.customColor) {
    const st = template.specialStyle
    if (st === 'y2k-chrome') {
      ctx.strokeStyle = 'rgba(92,77,184,0.65)'
      ctx.lineWidth = 4
      drawRoundedRect(ctx, 18, 18, width - 36, height - 36, 16)
      ctx.stroke()
      // Y2K orbit rings
      ctx.save()
      ctx.translate(width - 90, 120)
      ctx.rotate(-0.38)
      ctx.beginPath()
      ctx.ellipse(0, 0, 110, 32, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
      // Y2K sparkles
      ctx.fillStyle = '#5c4db8'
      ctx.font = '700 54px sans-serif'
      ctx.fillText('✦', 28, 160)
      ctx.fillStyle = '#ff4fa3'
      ctx.fillText('✦', width - 78, height - 120)
    } else if (st === 'wedding-gold') {
      ctx.strokeStyle = '#d9a441'
      ctx.lineWidth = 4
      ctx.strokeRect(18, 18, width - 36, height - 36)
      ctx.lineWidth = 1.5
      ctx.strokeRect(30, 30, width - 60, height - 60)
    } else if (st === 'birthday-confetti') {
      const confColors = ['#ff5a5f', '#3b82f6', '#10b981', '#a855f7', '#f97316']
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = confColors[i % confColors.length]
        const cx = (i * 173) % (width - 40) + 20
        const cy = i < 13 ? 16 + (i % 3) * 16 : height - 24 - (i % 3) * 14
        ctx.beginPath()
        ctx.arc(cx, cy, 8, 0, Math.PI * 2)
        ctx.fill()
      }
    } else if (st === 'denim-stitch') {
      ctx.save()
      ctx.setLineDash([12, 8])
      ctx.strokeStyle = 'rgba(232,185,106,0.85)'
      ctx.lineWidth = 3
      ctx.strokeRect(20, 20, width - 40, height - 40)
      ctx.restore()
      // 4 brass rivets
      ctx.fillStyle = '#e8b96a'
      ;[
        [34, 34],
        [width - 34, 34],
        [34, height - 34],
        [width - 34, height - 34],
      ].forEach(([rx, ry]) => {
        ctx.beginPath()
        ctx.arc(rx, ry, 10, 0, Math.PI * 2)
        ctx.fill()
      })
    } else if (st === 'scrapbook') {
      // Diagonal washi tape top-left & bottom-right
      ctx.save()
      ctx.translate(65, 55)
      ctx.rotate(-Math.PI / 4)
      ctx.fillStyle = 'rgba(255, 198, 210, 0.85)'
      ctx.fillRect(-95, -24, 190, 48)
      ctx.restore()
      ctx.save()
      ctx.translate(width - 65, height - 130)
      ctx.rotate(-Math.PI / 4)
      ctx.fillStyle = 'rgba(244, 201, 142, 0.85)'
      ctx.fillRect(-95, -24, 190, 48)
      ctx.restore()
    } else if (st === 'newspaper') {
      ctx.strokeStyle = '#26231f'
      ctx.lineWidth = 5
      ctx.strokeRect(18, 18, width - 36, height - 36)
      ctx.lineWidth = 2
      ctx.strokeRect(30, 30, width - 60, height - 60)
    } else if (st === 'cyber-neon') {
      ctx.strokeStyle = '#a855f7'
      ctx.lineWidth = 6
      const b = 46
      // Top-left & bottom-right HUD brackets
      ctx.beginPath()
      ctx.moveTo(22, 22 + b)
      ctx.lineTo(22, 22)
      ctx.lineTo(22 + b, 22)
      ctx.moveTo(width - 22 - b, height - 22)
      ctx.lineTo(width - 22, height - 22)
      ctx.lineTo(width - 22, height - 22 - b)
      ctx.stroke()
    } else if (st === 'disco-night') {
      ctx.fillStyle = '#ffd166'
      ctx.font = '700 48px sans-serif'
      ctx.fillText('✦', 28, 130)
      ctx.fillStyle = '#ff7b9c'
      ctx.fillText('✦', width - 70, height - 120)
    } else if (st === 'cloud-dream') {
      ctx.fillStyle = 'rgba(255,255,255,0.72)'
      ;[
        [60, 40, 48],
        [120, 28, 56],
        [180, 44, 42],
        [width - 150, height - 30, 52],
        [width - 80, height - 42, 60],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      })
    } else if (st === 'kpop-pastel' || st === 'life4cuts') {
      ctx.save()
      ctx.setLineDash([6, 8])
      ctx.strokeStyle = st === 'kpop-pastel' ? 'rgba(255,255,255,0.88)' : 'rgba(229,143,161,0.65)'
      ctx.lineWidth = 4
      ctx.strokeRect(20, 20, width - 40, height - 40)
      ctx.restore()
    }
  }

  // Effective text color
  const textColor =
    effectivePattern === 'classic-black'
      ? '#f5f0eb'
      : customization.customColor === '#1b1918'
        ? '#f5f0eb'
        : effectivePattern === 'gingham' ||
            effectivePattern === 'holographic' ||
            effectivePattern === 'marble'
          ? '#3a2b2a'
          : template.textColor

  // 2. Optional Header
  if (template.headerText) {
    ctx.fillStyle = textColor
    ctx.textBaseline = 'middle'
    if (template.specialStyle === 'newspaper') {
      ctx.font = '700 44px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.fillText(template.headerText, width / 2, 48)
      if (template.headerSubtext) {
        ctx.font = '600 18px monospace'
        ctx.fillText(template.headerSubtext, width / 2, 82)
      }
      ctx.fillRect(padX, 98, width - padX * 2, 3)
    } else if (template.specialStyle === 'wedding-gold') {
      ctx.font = '600 32px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.fillText(template.headerText, width / 2, 62)
    } else {
      ctx.font = '700 28px monospace'
      ctx.textAlign = 'left'
      ctx.fillText(template.headerText, padX, 62)
      if (template.headerSubtext) {
        ctx.textAlign = 'right'
        ctx.fillText(template.headerSubtext, width - padX, 62)
      }
    }
  }

  // 3. Draw Photos
  const canvasFilter =
    CAMERA_FILTERS.find((f) => f.id === customization.filterOverride)?.canvasFilter ?? 'none'
  const analog = customization.analogEffects ?? { filmGrain: false, dateStamp: false, vignette: false }
  const now = new Date()
  const stampText = `'${String(now.getFullYear()).slice(-2)} ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`

  for (let idx = 0; idx < poseCount; idx++) {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const x = padX + col * (slotW + gap)
    const y = padTop + row * (slotH + gap)
    const radius =
      template.slotShape === 'pill'
        ? 56
        : template.slotShape === 'arch'
          ? 12
          : template.slotRadius * 2

    ctx.save()
    if (template.slotShape === 'arch') {
      const archR = slotW / 2
      ctx.beginPath()
      ctx.moveTo(x, y + slotH - 12)
      ctx.lineTo(x, y + archR)
      ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false)
      ctx.lineTo(x + slotW, y + slotH - 12)
      ctx.quadraticCurveTo(x + slotW, y + slotH, x + slotW - 12, y + slotH)
      ctx.lineTo(x + 12, y + slotH)
      ctx.quadraticCurveTo(x, y + slotH, x, y + slotH - 12)
      ctx.closePath()
    } else {
      drawRoundedRect(ctx, x, y, slotW, slotH, radius)
    }
    ctx.clip()

    const photo = photos[idx]
    if (photo) {
      try {
        const img = await loadImage(photo)
        ctx.filter = canvasFilter
        drawCoverImage(ctx, img, x, y, slotW, slotH, customization.photoTransforms?.[idx])
        ctx.filter = 'none'

        // Analog Vignette
        if (analog.vignette) {
          const vGrad = ctx.createRadialGradient(
            x + slotW / 2,
            y + slotH / 2,
            slotW * 0.25,
            x + slotW / 2,
            y + slotH / 2,
            slotW * 0.72,
          )
          vGrad.addColorStop(0, 'rgba(0,0,0,0)')
          vGrad.addColorStop(1, 'rgba(0,0,0,0.48)')
          ctx.fillStyle = vGrad
          ctx.fillRect(x, y, slotW, slotH)
        }

        // Analog 35mm Film Grain
        if (analog.filmGrain) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)'
          for (let g = 0; g < 1400; g++) {
            const gx = x + Math.random() * slotW
            const gy = y + Math.random() * slotH
            ctx.fillRect(gx, gy, 2, 2)
          }
        }

        // Analog Amber Date Stamp
        if (analog.dateStamp) {
          ctx.font = '700 26px monospace'
          ctx.textAlign = 'right'
          ctx.textBaseline = 'bottom'
          ctx.fillStyle = 'rgba(0,0,0,0.65)'
          ctx.fillText(stampText, x + slotW - 18, y + slotH - 14)
          ctx.fillStyle = '#ff9f38'
          ctx.fillText(stampText, x + slotW - 20, y + slotH - 16)
        }
      } catch {
        ctx.fillStyle = template.slotBg
        ctx.fillRect(x, y, slotW, slotH)
      }
    } else {
      ctx.fillStyle = template.slotBg
      ctx.fillRect(x, y, slotW, slotH)
    }
    ctx.restore()
  }

  // 4. Footer Text
  const footerY = height - padBottom / 2
  const footerLeft = customization.footerTitle || template.footerLeft
  const footerRight = customization.footerDate || template.footerRight
  ctx.fillStyle = textColor
  ctx.textBaseline = 'middle'

  if (template.specialStyle === 'polaroid-cream' || template.specialStyle === 'scrapbook') {
    ctx.font = '700 48px "Caveat", cursive'
  } else if (template.specialStyle === 'wedding-gold' || template.specialStyle === 'newspaper') {
    ctx.font = '700 32px Georgia, serif'
  } else {
    ctx.font = '700 26px monospace'
  }
  ctx.textAlign = 'left'
  ctx.fillText(footerLeft, padX, footerY)

  ctx.font = '600 22px monospace'
  ctx.textAlign = 'right'
  ctx.fillText(footerRight, width - padX, footerY)

  // 5. Doodle Strokes
  for (const stroke of customization.doodles) {
    if (stroke.points.length < 2) continue
    ctx.save()
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.width * 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    stroke.points.forEach((pt, i) => {
      const px = (pt.x / 100) * width
      const py = (pt.y / 100) * height
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.stroke()
    ctx.restore()
  }

  // 6. Stickers & Text Stickers
  for (const sticker of customization.stickers) {
    const sx = (sticker.x / 100) * width
    const sy = (sticker.y / 100) * height
    ctx.save()
    ctx.translate(sx, sy)
    ctx.rotate((sticker.rotation * Math.PI) / 180)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (sticker.kind === 'text' && sticker.text) {
      const fontSize = Math.round(sticker.size * 0.52 * (width / 340))
      const fontFamily =
        sticker.textFont === 'serif'
          ? 'italic 700 ' + fontSize + 'px Georgia, serif'
          : sticker.textFont === 'hand'
            ? '700 ' + fontSize + 'px "Caveat", cursive'
            : sticker.textFont === 'mono'
              ? '700 ' + fontSize + 'px monospace'
              : '800 ' + fontSize + 'px "Plus Jakarta Sans", sans-serif'
      ctx.font = fontFamily
      ctx.fillStyle = sticker.textColor ?? '#1e1b19'
      ctx.fillText(sticker.text, 0, 0)
    } else {
      const fontSize = Math.round(sticker.size * (width / 340))
      ctx.font = `${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`
      ctx.fillText(sticker.emoji, 0, 0)
    }
    ctx.restore()
  }

  return canvas
}

export async function renderIgStoryCanvas(
  stripCanvas: HTMLCanvasElement,
  firstPhoto: string | null,
  style: StoryBgStyle,
  templateName: string,
): Promise<HTMLCanvasElement> {
  const W = 1080
  const H = 1920
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. Background
  if (style === 'dark-cinema') {
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#1c1817')
    grad.addColorStop(0.5, '#12100f')
    grad.addColorStop(1, '#261a1b')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
  } else if (style === 'pastel-dream') {
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#ffd6e2')
    grad.addColorStop(0.5, '#fff4e6')
    grad.addColorStop(1, '#cdeeff')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
  } else if (style === 'blur-photo' && firstPhoto) {
    try {
      const img = await loadImage(firstPhoto)
      ctx.save()
      ctx.filter = 'blur(38px) brightness(0.75) saturate(1.2)'
      drawCoverImage(ctx, img, -60, -60, W + 120, H + 120)
      ctx.restore()
    } catch {
      ctx.fillStyle = '#1c1917'
      ctx.fillRect(0, 0, W, H)
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H)
    grad.addColorStop(0, '#fff8f5')
    grad.addColorStop(1, '#f3e5df')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
  }

  const isDark = style === 'dark-cinema' || style === 'blur-photo'
  const textColor = isDark ? '#f7efeb' : '#1e1b19'
  const mutedColor = isDark ? 'rgba(247,239,235,0.68)' : 'rgba(30,27,25,0.58)'

  // 2. Top Story Header
  ctx.fillStyle = mutedColor
  ctx.font = '600 24px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('KILATSTUDIO • SELFIE BOOTH', W / 2, 118)

  // 3. Centered Strip with Realistic Shadow
  const maxStripW = W * 0.72
  const maxStripH = H * 0.72
  const scale = Math.min(maxStripW / stripCanvas.width, maxStripH / stripCanvas.height)
  const drawW = stripCanvas.width * scale
  const drawH = stripCanvas.height * scale
  const dx = (W - drawW) / 2
  const dy = (H - drawH) / 2 + 12

  ctx.save()
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.65)' : 'rgba(30,27,25,0.22)'
  ctx.shadowBlur = 54
  ctx.shadowOffsetY = 24
  ctx.drawImage(stripCanvas, dx, dy, drawW, drawH)
  ctx.restore()

  // 4. Bottom Story Footer
  const today = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
  ctx.fillStyle = textColor
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(templateName, W / 2, H - 124)

  ctx.fillStyle = mutedColor
  ctx.font = '500 22px monospace'
  ctx.fillText(today.toUpperCase(), W / 2, H - 82)

  return canvas
}

export async function exportBoomerangWebM(
  photos: (string | null)[],
  filterId: string,
): Promise<Blob | null> {
  const valid = photos.filter((p): p is string => Boolean(p))
  if (valid.length === 0 || typeof MediaRecorder === 'undefined') return null

  const images = await Promise.all(valid.map(loadImage))
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 540
  const ctx = canvas.getContext('2d')!
  const canvasFilter =
    CAMERA_FILTERS.find((f) => f.id === filterId)?.canvasFilter ?? 'none'

  const stream = canvas.captureStream(24)
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'
  const recorder = new MediaRecorder(stream, { mimeType })
  const chunks: BlobPart[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  const sequence = [...images, ...images.slice(0, -1).reverse(), ...images]

  return new Promise((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: 'video/webm' }))
    }
    recorder.start()
    let idx = 0
    const drawNext = () => {
      const img = sequence[idx]
      ctx.fillStyle = '#121110'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.filter = canvasFilter
      drawCoverImage(ctx, img, 0, 0, canvas.width, canvas.height)
      ctx.filter = 'none'

      // Subtle KilatStudio stamp
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.font = '600 18px monospace'
      ctx.fillText('KILATSTUDIO • BOOMERANG', 24, canvas.height - 24)

      idx++
      if (idx < sequence.length) {
        setTimeout(drawNext, 340)
      } else {
        setTimeout(() => recorder.stop(), 340)
      }
    }
    drawNext()
  })
}

export function generateDemoPoseDataUrl(poseIndex: number): string {
  const palettes = [
    ['#ffdad8', '#ff8a8e', 'Pose 1 • Peace ✌️'],
    ['#ffddb8', '#fea619', 'Pose 2 • Smile 😊'],
    ['#c9f7e4', '#00a879', 'Pose 3 • Cool 😎'],
    ['#e5d8ff', '#8b5cf6', 'Pose 4 • Heart 🫶'],
    ['#cfe8ff', '#3b82f6', 'Pose 5 • Wink 😉'],
    ['#ffe6a3', '#d97706', 'Pose 6 • Party 🎉'],
  ]
  const [c1, c2, text] = palettes[poseIndex % palettes.length]
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 600
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 800, 600)
  grad.addColorStop(0, c1)
  grad.addColorStop(1, c2)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 800, 600)

  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.beginPath()
  ctx.arc(640, 140, 180, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(160, 480, 140, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#1e1b19'
  ctx.font = '700 44px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 400, 290)
  ctx.font = '600 20px monospace'
  ctx.fillStyle = 'rgba(30,27,25,0.72)'
  ctx.fillText('KILATSTUDIO DEMO POSE', 400, 355)
  return canvas.toDataURL('image/jpeg', 0.92)
}
