'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { rememberListing } from '@/components/fronts/listing'
import styles from './ProjectIndex.module.css'

export type IndexRow = {
  slug: string
  title: string
  work: string
  year: number
  fronts: string[]
  cover: string
  /** Parte da capa que não pode ser cortada. */
  focus?: string
  /** Capa diferente quando a lista está filtrada por outra frente. */
  covers?: Record<string, string | undefined>
}
/** `action` é o convite para a página da frente, como "Ver casas". */
export type IndexFront = { id: string; name: string; action: string; href: string }

type Props = { rows: IndexRow[]; /** Frentes com projeto: viram filtro. */ filters: IndexFront[]; /** Frentes sem projeto na lista: viram link para a página delas. */ links: IndexFront[] }

const ALL = 'todos'
/** Quantas linhas a home mostra; o resto fica em Projetos e na página de cada frente. */
const LIMIT = 6
/* A foto que segue o cursor aparece girada, um pouco diferente em cada linha. */
const TILTS = [-5, 4, -3, 5, -4, 3]
const PEEK_WIDTH = 204
const PEEK_HEIGHT = 255
const PEEK_GAP = 30
/** Do meio da linha até a borda da foto, quando ela sai de baixo do cursor. */
const PEEK_CLEAR = 46

/*
 * Lista de projetos com filtro por frente, a partir do Índice da Margem (ProfitizeBuild).
 * Com mouse, a linha fica vermelha de borda a borda e a foto do projeto acompanha o cursor
 * numa faixa à direita, sem cobrir o nome nem o serviço. No celular, cada linha traz a miniatura.
 */
export default function ProjectIndex({ rows, filters, links }: Props) {
  const [filter, setFilter] = useState(ALL)
  const [active, setActive] = useState(-1)
  const listRef = useRef<HTMLDivElement>(null)
  const peekRef = useRef<HTMLSpanElement>(null)
  const motion = useRef({ x: 0, y: 0, toX: 0, toY: 0, frame: 0, placed: false })

  const front = filters.find(({ id }) => id === filter)
  const matching = front ? rows.filter(({ fronts }) => fronts.includes(front.id)) : rows
  const shown = matching.slice(0, LIMIT).map((row) => {
    const other = front && row.covers?.[front.id]
    return { ...row, cover: other || row.cover, focus: other ? undefined : row.focus }
  })

  // Quem abre um projeto daqui volta para cá.
  useEffect(() => rememberListing('inicio'), [])

  useEffect(() => {
    const state = motion.current
    return () => cancelAnimationFrame(state.frame)
  }, [])

  /* Leva a foto para a altura do cursor. Ela anda numa faixa à direita, antes da seta, e só balança
     um pouco para os lados. Se o cursor entra nessa faixa, a foto sobe ou desce para a linha continuar
     inteira à vista: vai para o lado em que sai menos da lista. */
  const moveTo = (pointX: number, pointY: number, jump = false) => {
    const list = listRef.current
    const peek = peekRef.current
    if (!list || !peek) return
    const state = motion.current
    const width = list.clientWidth
    const side = parseFloat(getComputedStyle(list.querySelector('a') ?? list).paddingRight) || 0
    const lane = width - side - 60 - PEEK_WIDTH
    const away = PEEK_CLEAR + PEEK_HEIGHT / 2
    const over = pointX + PEEK_GAP > lane
    const above = PEEK_CLEAR + PEEK_HEIGHT - pointY <= pointY + PEEK_CLEAR + PEEK_HEIGHT - list.clientHeight
    state.toX = lane + (pointX / width - 0.5) * 28
    state.toY = over ? pointY + (above ? -away : away) : pointY
    const still = jump || !state.placed || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      const ease = still ? 1 : 0.16
      state.x += (state.toX - state.x) * ease
      state.y += (state.toY - state.y) * ease
      peek.style.setProperty('--x', `${state.x.toFixed(1)}px`)
      peek.style.setProperty('--y', `${state.y.toFixed(1)}px`)
      state.frame = Math.abs(state.toX - state.x) + Math.abs(state.toY - state.y) > 0.4 ? requestAnimationFrame(draw) : 0
    }
    state.placed = true
    if (still) cancelAnimationFrame(state.frame)
    if (still || !state.frame) draw()
  }

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    moveTo(event.clientX - box.left, event.clientY - box.top)
  }
  // Pelo teclado não há cursor: a foto para na altura da linha em foco.
  const focus = (index: number, row: HTMLElement | null) => {
    setActive(index)
    if (row?.querySelector(':focus-visible')) moveTo(0, row.offsetTop + row.offsetHeight / 2, true)
  }
  const choose = (id: string) => {
    setFilter(id)
    setActive(-1)
    motion.current.placed = false
  }

  return (
    <section id="projetos" className={styles.index} aria-labelledby="projetos-title">
      <header className={styles.head}>
        <h2 id="projetos-title">Projetos</h2>
        <div className={styles.filters} role="group" aria-label="Filtrar projetos por frente">
          {[{ id: ALL, name: 'Todos' }, ...filters].map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => choose(id)}>{name}</button>
          ))}
          {links.map(({ id, name, href }) => (
            <Link key={id} href={href}>{name} <span aria-hidden="true">→</span></Link>
          ))}
        </div>
      </header>

      <div ref={listRef} className={styles.list} onPointerMove={follow} onPointerLeave={() => setActive(-1)}>
        <ul className={styles.rows}>
          {shown.map(({ slug, title, work, year, cover, focus: keep }, index) => (
            <li key={slug}>
              <Link
                href={`/portfolio/${slug}`}
                onPointerEnter={(event) => { if (event.pointerType === 'mouse') setActive(index) }}
                onFocus={(event) => focus(index, event.currentTarget.parentElement)}
                onBlur={() => setActive(-1)}
              >
                <strong>{title}</strong>
                <span className={styles.work}>{work}</span>
                <span className={`kicker ${styles.year}`}>{year}</span>
                <span className={styles.thumb}>
                  <Image src={cover} alt="" fill sizes="72px" style={{ objectPosition: keep }} />
                </span>
                <i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
        <span ref={peekRef} className={styles.peek} data-on={active >= 0} style={{ '--tilt': `${TILTS[Math.max(active, 0) % TILTS.length]}deg` } as CSSProperties} aria-hidden="true">
          {shown.map(({ slug, cover, focus: keep }, index) => (
            <Image key={`${slug}${cover}`} src={cover} alt="" fill sizes="460px" style={{ objectPosition: keep }} data-current={index === active} />
          ))}
        </span>
      </div>

      <footer className={styles.foot}>
        <Link href={front?.href ?? '/portfolio'} className="ameno-button ameno-button--secondary">
          {front?.action ?? 'Todos os projetos'} <span aria-hidden="true">→</span>
        </Link>
        <p aria-live="polite">{front ? `${matching.length} de ${rows.length} projetos` : `${rows.length} projetos`}</p>
      </footer>
    </section>
  )
}
