import gsap from 'gsap'
import { createCrew } from './crewFilm'
import type { Format } from './filmFile'
import { LAST_FRAME } from './flightFilm'
import { INVITE, LEAVING, PARKED, placeAt, RUNWAY, WATCH } from './flightRoute'

/* Passando deste quadro do voo, a cena começa a baixar mesmo que o voo ainda não tenha terminado. */
const FETCH = 180
/* Quadros do voo por segundo quando o drone voa sozinho: o ritmo do render. */
const PACE = 12
/* E quando a pessoa pula a cena. */
const QUICK = 32
/* O voo mostra a posição pedida com este atraso, em quadros. Pedir adiantado põe os dois filmes juntos. */
const LEAD = 1.08
/* Últimos quadros da cena, já iguais aos do voo: nela a cena some e o voo assume. */
const HANDOVER = 5

type Page = {
  /** O drone andou sem rolagem: mostrar de novo. */
  fly(): void
  /** Ninguém está rolando nem com o dedo na tela. */
  resting(): boolean
  /** Põe a rolagem em `at` na hora, sem animação. */
  jump(at: number): void
}

/*
 * Os técnicos aplicando o PPF, entre a chegada e a volta do drone. A Porsche estaciona e a cena entra
 * sozinha. A página espera por ela: rolar para baixo apressa a cena em vez de cortar, e só rolar para cima,
 * o teclado ou o botão de pular saem dela. No fim o drone recua, voa até a última câmera e a página vai
 * junto. Ninguém vê a página pular, porque a tela está parada no lugar (sticky).
 */
export function createCrewScene(canvas: HTMLCanvasElement, format: Format, page: Page) {
  const crew = createCrew(canvas, format)
  const watch = WATCH[format]
  const end = LEAVING + watch
  /** `lag`: distância entre o drone e o lugar que a rolagem pede, quando ele voa sozinho. */
  const solo = { lag: 0 }
  /** `away`: fora da tela; `on`: tocando; `back`: o drone recuando e voltando sozinho. */
  let scene: 'away' | 'on' | 'back' = 'away'
  let at = 0
  let held = false
  let ahead = false
  let ready = false
  let fading = false
  let handed = false
  let risen = false
  let pace = PACE
  let loading: Promise<void> | null = null

  const place = () => placeAt(at, { last: LAST_FRAME, watch, held, ahead })

  const load = () => {
    loading ??= crew.load().then(() => {
      ready = true
      page.fly()
    }).catch(() => {})
  }

  const enter = () => {
    scene = 'on'
    held = true
    ahead = false
    handed = false
    risen = false
    pace = PACE
    crew.play({
      frame: onFrame,
      fail() {
        ready = false
        leave()
      },
    })
  }

  /** A cena se dissolve no voo, que já está onde a rolagem pede. */
  const leave = () => {
    scene = 'away'
    fading = true
    gsap.to(canvas, {
      autoAlpha: 0, duration: 0.45, ease: 'none', overwrite: true,
      onComplete() {
        fading = false
        crew.stop()
        page.fly()
      },
    })
    // Atrás da rolagem só fica quem voltou para a Porsche parada, onde a imagem é a mesma: não precisa voar.
    if (solo.lag < 0) {
      gsap.killTweensOf(solo)
      solo.lag = 0
    } else if (solo.lag) {
      gsap.to(solo, { lag: 0, duration: 0.8, ease: 'sine.inOut', overwrite: true, onUpdate: page.fly })
    }
  }

  /** Leva a página para perto do fim do voo, que é onde esta volta termina. Espera quem estiver rolando. */
  const catchUp = () => {
    if (ahead || !page.resting()) return false
    const view = place() + solo.lag
    ahead = true
    page.jump(LAST_FRAME - RUNWAY + watch)
    solo.lag = view - place()
    return true
  }

  /** O drone segue sozinho até a última câmera. */
  const cruise = () => {
    const goal = ahead ? 0 : LAST_FRAME - place()
    gsap.to(solo, {
      lag: goal, duration: Math.abs(goal - solo.lag) / pace, ease: pace === QUICK ? 'sine.inOut' : 'none', overwrite: true,
      onUpdate() {
        if (catchUp()) cruise()
        page.fly()
      },
      onComplete: settle,
    })
  }
  const settle = () => {
    if (scene !== 'back') return
    catchUp()
    if (ahead) scene = 'away'
    else gsap.delayedCall(0.25, settle)
  }

  const onFrame = (frame: number) => {
    // O primeiro quadro mostrado nem sempre é o zero: se ele atrasa, a cena já abre no seguinte.
    if (!risen) gsap.to(canvas, { autoAlpha: 1, duration: 0.35, ease: 'none', overwrite: true })
    risen = true
    if (frame < crew.pullBack || handed) return
    // Por baixo da cena, o voo acompanha quadro a quadro.
    scene = 'back'
    catchUp()
    solo.lag = LEAVING + (frame - crew.pullBack) / 2 + LEAD - place()
    page.fly()
    if (frame < crew.last - HANDOVER) return
    handed = true
    gsap.to(canvas, { autoAlpha: 0, duration: HANDOVER / 24, ease: 'none', overwrite: true, onComplete: crew.stop })
    cruise()
  }

  const showing = () => scene === 'on' || (scene === 'back' && !handed)

  return {
    load,
    showing,
    /** Até onde a página pode descer agora, e para onde ela volta se passar. Sem limite, `null`. */
    limit() {
      if (scene === 'back' && ahead && !handed) return { from: LAST_FRAME - RUNWAY + watch, to: LAST_FRAME - RUNWAY + watch }
      const coming = scene === 'away' && ready && !fading && at <= PARKED
      return coming || showing() ? { from: PARKED + 10, to: PARKED + watch / 2 } : null
    },
    /** Quem rola apressa a cena e, se ainda rola na volta, o drone também. */
    hurry(amount: number) {
      crew.hurry(amount)
      if (scene === 'back') pace = QUICK
    },
    /** Sai da cena e voa direto para a última câmera. */
    skip() {
      if (!showing()) return
      const view = scene === 'back' ? place() + solo.lag : LEAVING
      scene = 'back'
      handed = true
      pace = QUICK
      solo.lag = view - place()
      catchUp()
      gsap.to(canvas, { autoAlpha: 0, duration: 0.45, ease: 'none', overwrite: true, onComplete: crew.stop })
      cruise()
      page.fly()
    },
    /** A rolagem chegou em `next`: devolve onde o drone deve estar e quanto do convite final já aparece, em quadros. */
    at(next: number) {
      at = next
      const inside = at > PARKED && at < end
      if (at > FETCH) load()
      if (scene === 'on' ? !inside : scene === 'back' && (ahead ? at <= end : !inside)) leave()
      if (scene === 'away') {
        if (at <= PARKED) held = false
        if (at <= end) ahead = false
        // Sem a cena a volta já teria começado: só entra se a imagem ainda for a da Porsche parada.
        if (inside && ready && !fading && place() < LEAVING + 3) enter()
      }
      const view = Math.min(LAST_FRAME, Math.max(scene === 'back' ? LEAVING : 0, place() + solo.lag))
      const scrolled = held ? at - watch : place()
      return { view, landing: Math.max(view, scrolled) - (LAST_FRAME - INVITE) }
    },
    resize: crew.resize,
    destroy() {
      gsap.killTweensOf([solo, canvas, settle])
      crew.destroy()
      canvas.style.visibility = ''
      canvas.style.opacity = ''
    },
  }
}
