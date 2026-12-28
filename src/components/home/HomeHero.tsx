'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HalftoneWordmark from '@/components/layout/HalftoneWordmark'
import { WHATSAPP_URL } from '@/lib/contact'
import { createCrewScene } from './crewScene'
import type { Format } from './filmFile'
import { createFilm, FIRST_STOP, LAST_FRAME } from './flightFilm'
import { sameSpot, WATCH } from './flightRoute'
import styles from './Flight.module.css'

gsap.registerPlugin(ScrollTrigger)

const UPRIGHT = '(max-aspect-ratio: 7/10)'

/* O que o drone está mostrando, em quadros do voo. */
const SIGHTS = [
  { label: 'Espelho bronze inclinado', from: 62, to: 88 },
  { label: 'Quadros de capacetes', from: 100, to: 126 },
  { label: 'Bancada em mármore', from: 134, to: 154 },
  { label: 'Painel multimídia', from: 160, to: 184 },
]

/*
 * Voo de drone pela cabine: chega sozinho até a primeira parada e depois segue a rolagem. Com a Porsche
 * estacionada, entra a cena dos técnicos (crewScene.ts).
 */
export default function HomeHero() {
  const flightRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const crewRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const flight = flightRef.current
    const canvas = canvasRef.current
    const crewCanvas = crewRef.current
    if (!flight || !canvas || !crewCanvas) return

    const media = gsap.matchMedia()
    // Sem voo, a abertura vira uma tela parada, com a cabine interativa logo abaixo.
    const stayStill = () => {
      media.revert()
      flight.dataset.still = 'true'
      ScrollTrigger.refresh()
    }
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) {
      stayStill()
      return
    }

    /** Onde a rolagem estava. Girar o celular monta tudo de novo, e sem isto a página voltaria ao topo. */
    let left: { at: number; format: Format } | null = null
    media.add({ moving: '(prefers-reduced-motion: no-preference)', upright: UPRIGHT, mouse: '(pointer: fine)' }, (context) => {
      const { moving, upright, mouse } = context.conditions as Record<string, boolean>
      if (!moving) return

      const format = upright ? 'm' : 'd'
      const film = createFilm(canvas, format)
      let touching = false
      const crew = createCrewScene(crewCanvas, format, {
        fly: () => fly(),
        resting: () => rushing || (!touching && !ScrollTrigger.isScrolling() && !document.documentElement.classList.contains('lenis-scrolling')),
        jump: (to) => jump(to),
      })
      /** A última rolagem, com o mouse ou o dedo, foi para baixo: só ela é segurada pela cena. */
      let rushing = false
      let finger = 0
      const onTouch = ({ touches }: TouchEvent) => {
        touching = touches.length > 0
        if (touching) finger = touches[0].clientY
      }
      const touchEvents = ['touchstart', 'touchend', 'touchcancel'] as const
      touchEvents.forEach((name) => window.addEventListener(name, onTouch, { passive: true }))
      const resize = new ResizeObserver(() => [film, crew].forEach((each) => each.resize(canvas.clientWidth, canvas.clientHeight)))
      resize.observe(canvas)

      // A chegada e a rolagem se somam: rolar no meio da chegada não dá tranco.
      const back = left ? sameSpot(left.at, left.format, format) : FIRST_STOP
      const pilot = { arrival: back > FIRST_STOP || window.scrollY > 40 ? FIRST_STOP : 0, scroll: 0 }
      const length = LAST_FRAME - FIRST_STOP + WATCH[format]
      const at = (frame: number) => frame - FIRST_STOP
      const part = gsap.utils.selector(flight)
      const landing = gsap.fromTo(part('[data-landing]'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 22, ease: 'sine.out', paused: true })
      const fly = () => {
        const now = crew.at(FIRST_STOP + pilot.scroll)
        film.show(pilot.arrival - FIRST_STOP + now.view)
        flight.toggleAttribute('data-crew', crew.showing())
        landing.time(gsap.utils.clamp(0, 22, now.landing))
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: flight, start: 'top top', end: 'bottom bottom', scrub: mouse ? 1.2 : 0.9 },
      })
      timeline
        .fromTo(pilot, { scroll: 0 }, { scroll: length, duration: length, onUpdate: fly }, 0)
        .fromTo(part('[data-opening]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 12 }, 2)
      SIGHTS.forEach(({ from, to }, index) => {
        const sight = part(`[data-sight="${index}"]`)
        timeline
          .fromTo(sight, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 6, ease: 'sine.out' }, at(from))
          .to(sight, { autoAlpha: 0, y: -14, duration: 6, ease: 'sine.in' }, at(to - 6))
      })

      const trigger = timeline.scrollTrigger!
      const jump = (to: number) => {
        window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * at(to)) / length, behavior: 'instant' })
        // Sem isto, a rolagem suave ainda levaria um segundo até lá.
        ScrollTrigger.update()
        trigger.getTween()?.progress(1)
      }
      // Com a cena na tela, rolar para baixo apressa a cena e a página espera.
      const place = () => FIRST_STOP + ((window.scrollY - trigger.start) / (trigger.end - trigger.start)) * length
      const roll = (event: Event, down: number, reach: number) => {
        if (!down) return
        rushing = down > 0
        const limit = rushing && crew.limit()
        if (!limit || place() < limit.from || place() > FIRST_STOP + length) return
        crew.hurry(down / reach)
        if (!event.cancelable) return
        event.preventDefault()
        event.stopImmediatePropagation()
      }
      const onWheel = (event: WheelEvent) => { if (!event.ctrlKey) roll(event, event.deltaY * (event.deltaMode ? 30 : 1), 300) }
      const onDrag = (event: TouchEvent) => {
        if (event.touches.length > 1) return
        const { clientY } = event.touches[0]
        roll(event, finger - clientY, 160)
        finger = clientY
      }
      // O embalo que já vinha passa do ponto: a página volta, sem ninguém ver.
      const onScroll = () => {
        const limit = rushing && crew.limit()
        if (!limit || place() <= Math.max(limit.from, limit.to) + 5 || place() > FIRST_STOP + length) return
        window.dispatchEvent(new Event('ameno:parar'))
        window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * at(limit.to)) / length, behavior: 'instant' })
      }
      // Teclado e links passam direto.
      const letGo = () => { rushing = false }
      const skip = flight.querySelector('[data-skip]')
      window.addEventListener('wheel', onWheel, { passive: false, capture: true })
      flight.addEventListener('touchmove', onDrag, { passive: false })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('keydown', letGo)
      window.addEventListener('click', letGo, true)
      skip?.addEventListener('click', crew.skip)

      const resume = () => {
        ScrollTrigger.removeEventListener('refresh', resume)
        jump(back)
      }
      if (back > FIRST_STOP) ScrollTrigger.addEventListener('refresh', resume)

      let flying = false
      let here = true
      const start = async () => {
        if (!(await film.canFly())) throw new Error('sem placa de vídeo ou sem vídeo quadro a quadro')
        // A chegada começa quando o que falta baixar já não alcança o drone.
        const enough = new Promise<void>((resolve, reject) => { film.load(0, resolve).then(resolve, reject) })
        await Promise.all([enough, film.loadDrifts(0).catch(() => {})])
        await film.warm()
        gsap.to(pilot, { arrival: FIRST_STOP, duration: 5, ease: 'sine.inOut', onUpdate: fly })
        flying = true
        await Promise.all([film.load(1), film.loadDrifts(1).catch(() => {})])
        await film.load(2)
        // O resto do filme só baixa para quem começa a rolar.
        if (window.scrollY < 8) await new Promise((resolve) => window.addEventListener('scroll', resolve, { once: true, passive: true }))
        await film.load(3)
        crew.load()
      }
      // Só vira tela parada antes de o drone sair: depois disso a página já está rolando.
      const begin = () => { start().catch(() => { if (here && !flying && window.scrollY < 40) stayStill() }) }
      if (document.readyState === 'complete') begin()
      else window.addEventListener('load', begin, { once: true })

      return () => {
        here = false
        const rolled = gsap.utils.clamp(0, 1, (window.scrollY - trigger.start) / (trigger.end - trigger.start))
        left = { at: FIRST_STOP + rolled * length, format }
        window.removeEventListener('load', begin)
        ScrollTrigger.removeEventListener('refresh', resume)
        touchEvents.forEach((name) => window.removeEventListener(name, onTouch))
        window.removeEventListener('wheel', onWheel, { capture: true })
        flight.removeEventListener('touchmove', onDrag)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('keydown', letGo)
        window.removeEventListener('click', letGo, true)
        skip?.removeEventListener('click', crew.skip)
        flight.removeAttribute('data-crew')
        resize.disconnect()
        gsap.killTweensOf(pilot)
        crew.destroy()
        film.destroy()
      }
    })
    return () => media.revert()
  }, [])

  return (
    <section ref={flightRef} className={styles.flight} aria-labelledby="home-title">
      <div className={styles.stage}>
        <picture>
          {/* Sem movimento não há voo: a primeira tela já é a cabine inteira. */}
          <source media={`(prefers-reduced-motion: reduce) and ${UPRIGHT}`} srcSet="/home/cabine-m.webp" />
          <source media="(prefers-reduced-motion: reduce)" srcSet="/home/cabine-d.webp" />
          <source media={UPRIGHT} srcSet="/home/voo/inicio-m.webp" />
          <img src="/home/voo/inicio-d.webp" alt="Cabine de PPF projetada pelo ameno.studio, com teto iluminado e quadros de capacetes" className={styles.still} fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} className={styles.film} aria-hidden="true" />
        <canvas ref={crewRef} className={styles.film} aria-hidden="true" />

        <div className={styles.opening} data-opening>
          <div className={styles.copy}>
            <div>
              <h1 id="home-title">
                Arquitetura comercial, <em className="font-editorial">casas e interiores.</em>
              </h1>
              <p>Você vê o projeto pronto em 3D antes de começar a obra.</p>
            </div>
            <div className={styles.actions} data-whatsapp-area>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
                Solicitar projeto <span aria-hidden="true">↗</span>
              </a>
              <Link href="/portfolio" className={styles.quiet}>Ver projetos</Link>
            </div>
          </div>
          <HalftoneWordmark opening className={styles.word} />
          <p className={styles.cue} aria-hidden="true">Role para voar</p>
        </div>

        <ul className={styles.sights} aria-label="O que aparece no voo">
          {SIGHTS.map(({ label }, index) => <li key={label} data-sight={index}>{label}</li>)}
        </ul>

        <button type="button" className={styles.skip} data-skip>Pular</button>

        <div className={styles.landing} data-landing>
          <h2>Agora quem pilota <em className="font-editorial">é você.</em></h2>
          <a href="/cabine" className="ameno-button ameno-button--primary">
            Clique aqui para acessar a cabine interativa <span aria-hidden="true">→</span>
          </a>
          <a href="#o-que-eu-faco" className={styles.onward}>ou role para ver o que eu faço <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  )
}
