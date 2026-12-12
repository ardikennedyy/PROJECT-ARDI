import React from 'react'

interface ScrollRevealProps {
  children: React.ReactNode
  delay?: number
  className?: string
  yOffset?: number
}

export function ScrollReveal({
  children,
  delay = 0,
  className = '',
  yOffset = 22,
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : `translate3d(0, ${yOffset}px, 0) scale(0.985)`,
        opacity: visible ? 1 : 0,
        transitionProperty: 'opacity, transform',
        transitionDuration: '720ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={className}
    >
      {children}
    </div>
  )
}
