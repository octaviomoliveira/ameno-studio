'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { frontHref, type Front } from '@/lib/fronts'
import { Chapter, Shot } from './Chapter'
import styles from './Fronts.module.css'

gsap.registerPlugin(ScrollTrigger)

/* Segura o resto do impulso da rolagem, para a página nova começar parada no topo.
   Solta quando a pessoa para de rolar por um instante. */
function holdScroll(href: string) {
  const limit = performance.now() + 1800
  let quiet = performance.now()
  const hold = (event: Event) => {
    if (event.cancelable) event.preventDefault()
    event.stopImmediatePropagation()
    quiet = performance.now()
  }
  const stay = () => {
    if (window.location.pathname === href && window.scrollY > 0) window.scrollTo(0, 0)
  }
  const options = { passive: false, capture: true }
  window.addEventListener('wheel', hold, options)
  window.addEventListener('touchmove', hold, options)
  window.addEventListener('scroll', stay)
  const release = () => {
    const now = performance.now()
    if (now < limit && (window.location.pathname !== href || now - quiet < 300)) {
      setTimeout(release, 60)
      return
    }
    window.removeEventListener('wheel', hold, options)
    window.removeEventListener('touchmove', hold, options)
    window.removeEventListener('scroll', stay)
  }
  setTimeout(release, 450)
}

/* Depois do último projeto, a linha vermelha sobe, revela o próximo tópico e a rolagem entra nele.
   Sem movimento ou em tela muito baixa, é só um convite com link, e o rodapé continua abaixo. */
export default function NextChapter({ next }: { next: Front }) {
  const sectionRef = useRef<HTMLElement>(null)
  const router = useRouter()
  const href = frontHref(next.id)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const media = gsap.matchMedia()
    media.add('(min-height: 30.01rem) and (prefers-reduced-motion: no-preference)', () => {
      const page = document.documentElement
      page.dataset.handoff = 'on'
      router.prefetch(href)

      const part = gsap.utils.selector(section)
      // Quem volta pelo navegador cai no fim da página: só segue adiante se rolar de novo até aqui.
      let armed = false
      let left = false
      const timeline = gsap.timeline({
        defaults: { ease: 'sine.inOut', duration: 70 },
        onUpdate: () => {
          if (!armed || left || timeline.progress() < 1) return
          left = true
          holdScroll(href)
          router.push(href)
        },
        // Os 120 px de folga cobrem a barra de endereço do celular, que muda a altura da tela.
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom+=120', scrub: 0.5 },
      })
      const [, after] = part('[data-shot]')
      timeline
        .fromTo(part('[data-thread]'), { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 100 }, 0)
        .fromTo(after, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 12)
        .fromTo(part('[data-line]'), { yPercent: 100 }, { yPercent: 0, immediateRender: false }, 12)
        .set(part('[data-line]'), { autoAlpha: 1 }, 12)
        .set(part('[data-line]'), { autoAlpha: 0 }, 82)

      const arm = () => {
        if ((timeline.scrollTrigger?.progress ?? 1) < 0.9) armed = true
      }
      const moves = ['wheel', 'touchmove', 'keydown'] as const
      moves.forEach((move) => window.addEventListener(move, arm, { passive: true }))
      return () => {
        delete page.dataset.handoff
        moves.forEach((move) => window.removeEventListener(move, arm))
      }
    })
    return () => media.revert()
  }, [href, router])

  return (
    <section ref={sectionRef} className={styles.next} aria-label={`Próximo tópico: ${next.name}`}>
      <div className={`${styles.opening} ${styles.nextStage}`}>
        <Chapter front={next} heading="h2" href={href} arrow="→">
          <Shot shot={next.shots[0]} silent />
          <Shot shot={next.shots[1]} silent />
          <i className={styles.wipe} data-line />
        </Chapter>
        <p className={styles.hint}>Continue rolando <i aria-hidden="true"><i data-thread /></i></p>
      </div>
    </section>
  )
}
