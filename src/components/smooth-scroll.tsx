'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export function SmoothScroll() {
  useEffect(() => {
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Let mobile/touch browsers use native GPU-composited touch scrolling
    // instead of running a continuous JS RAF loop on touchscreens.
    let lenis: Lenis | null = null
    let animationFrameId = 0

    if (!isTouchDevice && !prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
      })

      const raf = (time: number) => {
        if (!document.hidden && lenis) {
          lenis.raf(time)
        }
        animationFrameId = requestAnimationFrame(raf)
      }

      animationFrameId = requestAnimationFrame(raf)
    }

    // Smooth scroll support for hash links (#about, #work, #contact, #education-certificates, etc.)
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (anchor) {
        const href = anchor.getAttribute('href')
        if (href && href.startsWith('#') && href.length > 1) {
          const targetEl = document.querySelector(href)
          if (targetEl) {
            e.preventDefault()
            e.stopPropagation()
            if (lenis) {
              lenis.scrollTo(targetEl as HTMLElement, {
                offset: -40,
                duration: 1.5,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
              })
            } else {
              const top = targetEl.getBoundingClientRect().top + window.scrollY - 40
              window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
            }
          }
        }
      }
    }

    // Use capture phase (true) to intercept anchor clicks BEFORE native browser instant jumps occur
    document.addEventListener('click', handleAnchorClick, true)

    return () => {
      document.removeEventListener('click', handleAnchorClick, true)
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
      lenis?.destroy()
    }
  }, [])

  return null
}
