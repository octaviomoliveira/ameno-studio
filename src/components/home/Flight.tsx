'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createCoast, FEEL } from './coast'
import type { Format } from './filmFile'
import { BLURS, createFilm, CREW, FIRST_STOP, LAST_FRAME } from './flightFilm'
import { CREDIT, NOTES, SIGHTS } from './sights'
import styles from './Flight.module.css'

gsap.registerPlugin(ScrollTrigger)

const UPRIGHT = '(max-aspect-ratio: 7/10)'

/* O convite final começa a aparecer quando falta isto para a última câmera. */
const INVITE = 30

/* No computador, a tela do voo da home é mais baixa e o começo de "O que eu faço?" aparece embaixo (Flight.module.css). */
const LOW = '(min-width: 901px) and (min-height: 34rem)'

/* Piloto automático: depois da chegada, sem ninguém rolar por WAIT segundos, o drone segue sozinho a CRUISE pontos do voo por segundo (o render anda a 12). */
const WAIT = 2.5
/* Depois que a pessoa mexeu, ele espera mais para voltar. */
const RESUME = 6
const CRUISE = 13

type Props = {
  /** O título e o texto por cima da primeira tela do voo. */
  children: ReactNode
  /** O id do título, para quem lê a página por voz. */
  labelledBy: string
  /** Para onde vai o botão do fim do voo: a página do projeto, com a cabine navegável. */
  project: string
  /** Abertura da home: tela mais baixa no computador, sem a folga do botão de voltar. */
  home?: boolean
}

/*
 * Voo de drone pela cabine: chega sozinho até a primeira parada e depois segue a rolagem até a última câmera.
 * Os técnicos aplicando o PPF fazem parte do mesmo filme, quando a Porsche estaciona. Abre a home. Se ninguém rola, o piloto automático leva o drone; qualquer toque devolve o comando.
 */
export default function Flight({ children, labelledBy, project, home = false }: Props) {
  const flightRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const flight = flightRef.current
    const canvas = canvasRef.current
    const stage = canvas?.parentElement
    if (!flight || !canvas || !stage) return

    const media = gsap.matchMedia()
    // Sem voo, a página vira uma tela parada, com a cabine interativa logo abaixo.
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
    media.add({ moving: '(prefers-reduced-motion: no-preference)', upright: UPRIGHT, mouse: '(pointer: fine)', low: LOW }, (context) => {
      const { moving, upright, mouse, low } = context.conditions as Record<string, boolean>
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

      // Os recados do projeto: a assinatura fica o voo inteiro, o texto troca conforme o drone avança.
      timeline
        .fromTo(part('[data-brief]'), { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 6, ease: 'sine.out' }, at(NOTES[0].from))
        .to(part('[data-brief]'), { autoAlpha: 0, duration: 6, ease: 'sine.in' }, at(NOTES[NOTES.length - 1].to - 6))
      NOTES.forEach(({ from, to }, index) => {
        const note = part(`[data-note="${index}"]`)
        timeline
          .fromTo(note, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 5, ease: 'sine.out' }, at(from))
          .to(note, { autoAlpha: 0, y: -8, duration: 5, ease: 'sine.in' }, at(to - 5))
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
        // Com a tela mais baixa, o voo acaba quando o pé da seção encosta no pé da tela do voo, não no da janela.
        trigger: flight, start: 'top top', end: () => (home && low ? `bottom ${(parseFloat(getComputedStyle(stage).top) || 0) + stage.offsetHeight}px` : 'bottom bottom'),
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
      let flying = false
      let here = true
      /** A chegada terminou: o drone está na primeira parada. */
      let landed = false
      // Piloto automático: rola a página no ritmo do render. Roda, dedo, tecla ou barra de rolagem devolvem o comando.
      let idle = 0
      let auto = false
      let done = false
      let taken = false
      let last = window.scrollY
      let page = last
      const rest = () => {
        idle = 0
        if (!auto) return
        auto = false
        flight.removeAttribute('data-auto')
      }
      const take = () => {
        taken = true
        rest()
      }
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
      inputs.forEach((name) => window.addEventListener(name, take, { passive: true }))
      const cruise = (_: number, delta: number) => {
        const y = window.scrollY
        // A página andou sem o piloto: alguém pegou a barra de rolagem.
        if (Math.abs(y - last) > 2) take()
        last = y
        // Quem chegou ao fim do voo já viu tudo: o piloto não volta.
        if (y >= trigger.end - 2) done = true
        if (!landed || done || fingers > 0 || y < trigger.start) return rest()
        idle += Math.min(delta, 100) / 1000
        if (!auto && idle > (taken ? RESUME : WAIT)) {
          auto = true
          page = y
          flight.setAttribute('data-auto', '')
        }
        if (!auto) return
        page = Math.min(trigger.end, page + (CRUISE * Math.min(delta, 100) / 1000 * (trigger.end - trigger.start)) / length)
        window.scrollTo({ top: page, behavior: 'instant' })
        last = window.scrollY
      }
      gsap.ticker.add(cruise)

      const pass = () => jump(CREW.to)
      const skip = flight.querySelector('[data-skip]')
      skip?.addEventListener('click', pass)

      const resume = () => {
        ScrollTrigger.removeEventListener('refresh', resume)
        jump(back)
      }
      if (back > FIRST_STOP) ScrollTrigger.addEventListener('refresh', resume)

      const start = async () => {
        if (!(await film.canFly())) throw new Error('sem placa de vídeo ou sem vídeo quadro a quadro')
        // A chegada começa quando o que falta baixar já não alcança o drone.
        const enough = new Promise<void>((resolve, reject) => { film.load(0, resolve).then(resolve, reject) })
        await Promise.all([enough, film.loadDrifts(0).catch(() => {})])
        await film.warm()
        gsap.to(pilot, { arrival: FIRST_STOP, duration: 5, ease: 'sine.inOut', onUpdate: fly, onComplete: () => { landed = true } })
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
        gsap.ticker.remove(cruise)
        inputs.forEach((name) => window.removeEventListener(name, take))
        flight.removeAttribute('data-auto')
        touchEvents.forEach((name) => window.removeEventListener(name, onTouch))
        flight.removeAttribute('data-crew')
        resize.disconnect()
        gsap.killTweensOf(pilot)
        film.destroy()
      }
    })
    return () => media.revert()
  }, [home])

  return (
    <section ref={flightRef} className={styles.flight} aria-labelledby={labelledBy} data-nav="over" data-home={home || undefined}>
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
          <div className={styles.copy}>{children}</div>
          <p className={styles.cue} aria-hidden="true">Role para voar</p>
        </div>

        <ul className={styles.sights} aria-label="O que aparece no voo">
          {SIGHTS.map(({ label }, index) => <li key={label} data-sight={index}>{label}</li>)}
        </ul>

        <div className={styles.brief} data-brief>
          <p className="kicker">{CREDIT}</p>
          <ul>
            {NOTES.map(({ text }, index) => <li key={text} data-note={index}>{text}</li>)}
          </ul>
        </div>

        <button type="button" className={styles.skip} data-skip>Pular</button>
        <p className={styles.auto} aria-hidden="true"><i />Piloto automático · role para assumir</p>

        <div className={styles.landing} data-landing>
          <h2>Agora entre <em className="font-editorial">na cabine.</em></h2>
          <div className={styles.actions}>
            <a href={project} className="ameno-button ameno-button--primary">
              Entrar na cabine e ver o projeto <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
