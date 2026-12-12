import React from 'react'

/**
 * Silky-smooth inertial wheel scrolling (Lenis-like feel, zero dependencies).
 * Respects prefers-reduced-motion, nested scrollable containers, and disabled state (e.g. open modals).
 */
export function useSmoothScroll(enabled = true) {
  React.useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let currentY = window.scrollY
    let targetY = window.scrollY
    let rafId: number | null = null
    let isAnimating = false

    const hasScrollableParent = (el: EventTarget | null): boolean => {
      let node = el as HTMLElement | null
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node)
        const overflowY = style.overflowY
        if (
          (overflowY === 'auto' || overflowY === 'scroll') &&
          node.scrollHeight > node.clientHeight + 2
        ) {
          return true
        }
        node = node.parentElement
      }
      return false
    }

    const animate = () => {
      const diff = targetY - currentY
      currentY += diff * 0.095

      if (Math.abs(diff) < 0.45) {
        currentY = targetY
        window.scrollTo(0, currentY)
        isAnimating = false
        rafId = null
        return
      }

      window.scrollTo(0, currentY)
      rafId = window.requestAnimationFrame(animate)
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || hasScrollableParent(e.target)) return
      e.preventDefault()

      if (!isAnimating) {
        currentY = window.scrollY
        targetY = window.scrollY
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      // Normalize deltaMode (lines vs pixels)
      const delta =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      targetY = Math.max(0, Math.min(maxScroll, targetY + delta * 0.95))

      if (!isAnimating) {
        isAnimating = true
        rafId = window.requestAnimationFrame(animate)
      }
    }

    const onNativeScroll = () => {
      if (!isAnimating) {
        currentY = window.scrollY
        targetY = window.scrollY
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onNativeScroll, { passive: true })

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onNativeScroll)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [enabled])
}
