import { useEffect, useState } from 'react'

/**
 * Animations de révélation au défilement (Intersection Observer, sans bibliothèque).
 *
 * Usage dans le JSX : data-reveal="up" | "left" | "right" | "scale" | "fade" | "mask" | "stagger" | "seed".
 * L'élément reçoit la classe `is-in` quand il entre dans l'écran ; le CSS (app.css) fait la transition.
 *
 * Sécurité : le contenu reste visible si JavaScript est absent, si le visiteur
 * préfère réduire les animations, ou si le script ne démarre pas (voir REVEAL_BOOT).
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    ;(window as Window & { __reveal?: boolean }).__reveal = true
    if (!root.classList.contains('reveal-on')) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    let raf = 0
    const scan = () => {
      raf = 0
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el))
    }
    scan()
    // Nouvelles pages et contenus chargés plus tard (changement de page, données).
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(scan) })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect(); if (raf) cancelAnimationFrame(raf) }
  }, [])
}

/**
 * Script exécuté avant l'affichage : active les animations seulement si le
 * navigateur les supporte et si le visiteur ne demande pas à les réduire.
 * Si React ne démarre pas dans les 4 s, tout le contenu est réaffiché.
 */
export const REVEAL_BOOT = `(function(){try{var r=document.documentElement;if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;r.classList.add('reveal-on');setTimeout(function(){if(!window.__reveal)r.classList.remove('reveal-on')},4000)}catch(e){}})()`

/** Vrai dès que la page a défilé de quelques pixels (menu qui change d'apparence). */
export function useScrolled(offset = 12) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let ticking = false
    const update = () => { ticking = false; setScrolled(window.scrollY > offset) }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])
  return scrolled
}
