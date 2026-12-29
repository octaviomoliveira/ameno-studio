'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FEATURED, kindOf, MODEL_KINDS, MODELS, type Model, type ModelKind } from '@/lib/models'
import ModelViewer from './ModelViewer'
import styles from './Models.module.css'

gsap.registerPlugin(ScrollTrigger)

const SPIN = FEATURED.flatMap((slug) => MODELS.find((model) => model.slug === slug) ?? [])
// A grade abre com os modelos que ainda não apareceram no topo da página.
const CATALOG = [...MODELS.filter(({ slug }) => !FEATURED.includes(slug)), ...SPIN]
const FIRST = 12

/* O lado do 3D espera com outra vista, para não repetir a imagem ao lado. */
const still = ({ renders, fallbackImg }: Model) => renders[1]?.src ?? fallbackImg

/* As imagens de um modelo, uma por vez, com o nome e a descrição por cima. */
function Renders({ model }: { model: Model }) {
  const [current, setCurrent] = useState(0)
  const { renders, name, description } = model
  const step = (by: number) => setCurrent((index) => (index + by + renders.length) % renders.length)

  return (
    <div className={styles.renders}>
      <div className={styles.frame}>
        {renders.map(({ src, alt }, index) => (
          <Image key={src} src={src} alt={alt} fill sizes="(max-width: 1024px) 100vw, 38vw" data-current={index === current} aria-hidden={index !== current} />
        ))}
        <div className={styles.about}>
          <h3>{name}</h3>
          <p>{description}</p>
        </div>
      </div>
      {renders.length > 1 && (
        <nav className={styles.bar} aria-label={`Imagens: ${name}`}>
          <button type="button" className={styles.step} onClick={() => step(-1)} aria-label="Imagem anterior">←</button>
          <span>{current + 1} de {renders.length}</span>
          <button type="button" className={styles.step} onClick={() => step(1)} aria-label="Próxima imagem">→</button>
        </nav>
      )}
    </div>
  )
}

/* Modelo aberto em tela cheia. O <dialog> prende o foco, fecha no Esc e trava o fundo. */
function ModelDialog({ model, position, onStep, onClose }: { model: Model; position: string; onStep: (by: number) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal()
    return () => {
      document.body.style.overflow = overflow
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      data-theme="dark"
      aria-label={model.name}
      data-lenis-prevent=""
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className={styles.panel}>
        <header className={styles.panelHead}>
          <strong>{model.name}</strong>
          <button type="button" className={styles.step} onClick={() => onStep(-1)} aria-label="Modelo anterior">←</button>
          <span>{position}</span>
          <button type="button" className={styles.step} onClick={() => onStep(1)} aria-label="Próximo modelo">→</button>
          <button type="button" className={styles.close} onClick={onClose}>Fechar</button>
        </header>
        <div className={styles.pair}>
          <div className={styles.viewer}><ModelViewer key={model.slug} src={model.glbSrc} still={still(model)} label={model.name} /></div>
          <Renders key={model.slug} model={model} />
        </div>
      </div>
    </dialog>
  )
}

/* Página Produtos 3D: cinco modelos que giram ao rolar e, abaixo, a grade com todos. */
export default function Models() {
  const stageRef = useRef<HTMLDivElement>(null)
  const clipRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [kind, setKind] = useState<ModelKind>('todos')
  const [all, setAll] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  const list = kind === 'todos' ? CATALOG : CATALOG.filter((model) => kindOf(model) === kind)
  const visible = all ? list : list.slice(0, FIRST)

  useEffect(() => {
    const stage = stageRef.current
    const strip = stripRef.current
    if (!stage || !strip) return
    const media = gsap.matchMedia()
    media.add('(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const travel = () => (SPIN.length - 1) * ((strip.children[0] as HTMLElement | undefined)?.offsetWidth ?? window.innerWidth)
      gsap.to(strip, {
        x: () => -travel(),
        ease: 'none',
        scrollTrigger: {
          trigger: stage,
          pin: true,
          scrub: 1,
          // O menu fica sempre na tela: a faixa prende logo abaixo dele.
          start: () => `top ${document.querySelector('.site-header')?.clientHeight ?? 0}px`,
          end: () => `+=${travel()}`,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => setCurrent(Math.round(progress * (SPIN.length - 1))),
        },
      })
    })
    // Onde a faixa anda com o dedo, ela também aceita as setas do teclado.
    media.add('(max-width: 1024px), (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)', () => {
      const clip = clipRef.current
      if (clip) clip.tabIndex = 0
      return () => clip?.removeAttribute('tabindex')
    })
    return () => media.revert()
  }, [])

  const slide = (by: number) => {
    const clip = clipRef.current
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    clip?.scrollBy({ left: by * clip.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
  }
  const onSlide = () => {
    const clip = clipRef.current
    if (clip?.clientWidth) setCurrent(Math.min(SPIN.length - 1, Math.round(clip.scrollLeft / clip.clientWidth)))
  }

  return (
    <div className={styles.models}>
      <section id="modelos-girando" ref={stageRef} className={styles.stage} data-theme="dark" aria-labelledby="girando-title">
        <header className={styles.head}>
          <div>
            <h2 id="girando-title">Gire e veja de perto</h2>
            <p>Feitos no 3ds Max, prontos para SketchUp e Enscape.</p>
          </div>
          <span className={styles.count}>{current + 1} de {SPIN.length}</span>
        </header>

        <nav className={styles.touch} aria-label="Modelos em destaque">
          <button type="button" className={styles.step} onClick={() => slide(-1)} disabled={current === 0} aria-label="Modelo anterior">←</button>
          <span>Modelo {current + 1} de {SPIN.length}</span>
          <button type="button" className={styles.step} onClick={() => slide(1)} disabled={current === SPIN.length - 1} aria-label="Próximo modelo">→</button>
        </nav>

        <div ref={clipRef} className={styles.clip} onScroll={onSlide}>
          <div ref={stripRef} className={styles.strip}>
            {SPIN.map((model, index) => (
              <article key={model.slug} className={`${styles.slide} ${styles.pair}`}>
                <div className={styles.viewer}>
                  <ModelViewer src={model.glbSrc} still={still(model)} label={model.name} active={index === current && open === null} />
                </div>
                <Renders model={model} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="catalogo-3d" className={styles.catalog} aria-labelledby="catalogo-title">
        <h2 id="catalogo-title">Todos os modelos</h2>
        <div className={styles.filters} role="group" aria-label="Filtrar modelos">
          {MODEL_KINDS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(id); setAll(false) }}>{label}</button>
          ))}
        </div>

        <ul className={styles.grid}>
          {visible.map((model, index) => (
            <li key={model.slug}>
              <button type="button" onClick={() => setOpen(index)} aria-label={`Abrir ${model.name} em 3D`}>
                <span className={styles.photo}>
                  <Image src={model.fallbackImg} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1199px) 33vw, 23vw" />
                </span>
                <strong>{model.name}</strong>
              </button>
            </li>
          ))}
        </ul>
        {visible.length < list.length && (
          <button type="button" className={`ameno-button ameno-button--secondary ${styles.more}`} onClick={() => setAll(true)}>
            Ver os {list.length} modelos <span aria-hidden="true">↓</span>
          </button>
        )}
      </section>

      {open !== null && list[open] && (
        <ModelDialog
          model={list[open]}
          position={`${open + 1} de ${list.length}`}
          onStep={(by) => setOpen((index) => ((index ?? 0) + by + list.length) % list.length)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  )
}
