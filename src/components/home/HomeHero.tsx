'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import HalftoneWordmark from '@/components/layout/HalftoneWordmark'
import { WHATSAPP_URL } from '@/lib/contact'
import { createCoast, FEEL } from './coast'
import type { Format } from './filmFile'
import { BLURS, createFilm, CREW, FIRST_STOP, LAST_FRAME } from './flightFilm'
import styles from './Flight.module.css'

gsap.registerPlugin(ScrollTrigger)

const UPRIGHT = '(max-aspect-ratio: 7/10)'

/* O convite final começa a aparecer quando falta isto para a última câmera. */
const INVITE = 30

/* O que o drone está mostrando, em quadros do voo. */
const SIGHTS = [
  { label: 'Espelho bronze inclinado', from: 62, to: 88 },
  { label: 'Quadros de capacetes', from: 100, to: 126 },
  { label: 'Bancada em mármore', from: 134, to: 154 },
  { label: 'Painel multimídia', from: 160, to: 184 },
]

/*
 * Voo de drone pela cabine: chega sozinho até a primeira parada e depois segue a rolagem até a última câmera.
 * Os técnicos aplicando o PPF fazem parte do mesmo filme, quando a Porsche estaciona.
 */
export default function HomeHero() {
  const flightRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const flight = flightRef.current
    const canvas = canvasRef.current
    if (!flight || !canvas) return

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
    let left = FIRST_STOP
    media.add({ moving: '(prefers-reduced-motion: no-preference)', upright: UPRIGHT, mouse: '(pointer: fine)' }, (context) => {
      const { moving, upright, mouse } = context.conditions as Record<string, boolean>
      if (!moving) return

      const format: Format = upright ? 'm' : 'd'
      const film = createFilm(canvas, format)
      const resize = new ResizeObserver(() => film.resize(canvas.clientWidth, canvas.clientHeight))
      resize.observe(canvas)

      // A chegada e a rolagem se somam: rolar no meio da chegada não dá tranco.
      const back = left
      const pilot = { arrival: back > FIRST_STOP || window.scrollY > 40 ? FIRST_STOP : 0, scroll: 0 }
      const length = LAST_FRAME - FIRST_STOP
      const at = (frame: number) => frame - FIRST_STOP
      const part = gsap.utils.selector(flight)
      const landing = gsap.fromTo(part('[data-landing]'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 22, ease: 'sine.out', paused: true })
      const fly = () => {
        const now = FIRST_STOP + pilot.scroll
        film.show(pilot.arrival + pilot.scroll)
        flight.toggleAttribute('data-crew', now > CREW.from && now < CREW.to)
        landing.time(gsap.utils.clamp(0, 22, now - (LAST_FRAME - INVITE)))
      }

      const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      timeline
        .fromTo(pilot, { scroll: 0 }, { scroll: length, duration: length, onUpdate: fly }, 0)
        .fromTo(part('[data-opening]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 12 }, 2)
      SIGHTS.forEach(({ from, to }, index) => {
        const sight = part(`[data-sight="${index}"]`)
        timeline
          .fromTo(sight, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 6, ease: 'sine.out' }, at(from))
          .to(sight, { autoAlpha: 0, y: -14, duration: 6, ease: 'sine.in' }, at(to - 6))
      })

      // A rolagem dá o impulso; o embalo leva o drone e tudo o que anda com ele (coast.ts).
      const coast = createCoast(FEEL[mouse ? 'mouse' : 'touch'], BLURS.map(([from, to]) => [at(from), at(to)] as const))
      let placed = false
      let shown = 0
      const settle = (to: number) => {
        placed = true
        coast.place(to)
        timeline.time(shown = to)
      }
      const trigger = ScrollTrigger.create({
        trigger: flight, start: 'top top', end: 'bottom bottom',
        onUpdate: ({ progress }) => coast.roll(progress * length),
        // Página que já abre no meio: o drone começa onde a rolagem está.
        onRefresh: ({ progress }) => placed ? coast.roll(progress * length) : settle(progress * length),
      })
      let fingers = 0
      const onTouch = ({ touches }: TouchEvent) => { fingers = touches.length }
      const touchEvents = ['touchstart', 'touchend', 'touchcancel'] as const
      touchEvents.forEach((name) => window.addEventListener(name, onTouch, { passive: true }))
      const drift = (_: number, delta: number) => {
        const now = coast.step(Math.min(delta, 100) / 1000, fingers > 0)
        if (now !== shown) timeline.time(shown = now)
      }
      gsap.ticker.add(drift)

      const jump = (to: number) => {
        window.scrollTo({ top: trigger.start + ((trigger.end - trigger.start) * at(to)) / length, behavior: 'instant' })
        ScrollTrigger.update()
        settle(at(to))
      }
      const pass = () => jump(CREW.to)
      const skip = flight.querySelector('[data-skip]')
      skip?.addEventListener('click', pass)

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
      }
      // Só vira tela parada antes de o drone sair: depois disso a página já está rolando.
      const begin = () => { start().catch(() => { if (here && !flying && window.scrollY < 40) stayStill() }) }
      if (document.readyState === 'complete') begin()
      else window.addEventListener('load', begin, { once: true })

      return () => {
        here = false
        const rolled = gsap.utils.clamp(0, 1, (window.scrollY - trigger.start) / (trigger.end - trigger.start))
        left = FIRST_STOP + rolled * length
        window.removeEventListener('load', begin)
        ScrollTrigger.removeEventListener('refresh', resume)
        skip?.removeEventListener('click', pass)
        gsap.ticker.remove(drift)
        touchEvents.forEach((name) => window.removeEventListener(name, onTouch))
        flight.removeAttribute('data-crew')
        resize.disconnect()
        gsap.killTweensOf(pilot)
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
