'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { sceneSizes } from '@/lib/cover-sizes'
import { FRONTS, frontHref } from '@/lib/fronts'
import type { FrontId } from '@/lib/projects'
import styles from './Story.module.css'

gsap.registerPlugin(ScrollTrigger)

const SHOTS = FRONTS.flatMap((front, chapter) => front.shots.map((shot) => ({ ...shot, chapter })))

/* Ritmo: tempo parado em cada cena e tempo da linha subindo. O percurso total fica no CSS. */
const REST = 50
const WIPE = 100
const TOTAL = REST + (SHOTS.length - 1) * (WIPE + REST)

/*
 * "O que eu faço?": as cinco frentes numa tela só, presa abaixo do menu enquanto a rolagem passa as cenas.
 * A linha vermelha sobe e revela a próxima. O menu continua na tela o tempo todo.
 */
export default function Story({ peeks }: { peeks: Record<FrontId, string[]> }) {
  const storyRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const story = storyRef.current
    if (!story) return

    const media = gsap.matchMedia()
    media.add({ stage: '(min-height: 30.01rem)', moving: '(prefers-reduced-motion: no-preference)', mouse: '(pointer: fine)' }, (context) => {
      const { stage, moving, mouse } = context.conditions as Record<string, boolean>
      if (!stage) return

      const part = gsap.utils.selector(story)
      const shots = part('[data-shot]')
      const line = part('[data-line]')
      // A tela prende logo abaixo do menu, que fica sempre à vista.
      const nav = () => document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      // Na home, a seção espia embaixo do voo, presa ao pé da janela: o lugar dela na página é o fim do que vem antes.
      const top = () => (story.previousElementSibling ?? story).getBoundingClientRect()[story.previousElementSibling ? 'bottom' : 'top'] + window.scrollY
      const timeline = gsap.timeline({
        defaults: { ease: moving ? 'sine.inOut' : 'steps(1)', duration: WIPE },
        onUpdate: () => {
          const shot = Math.max(0, Math.floor((timeline.time() - REST - WIPE * 0.45) / (WIPE + REST)) + 1)
          setActive(SHOTS[Math.min(shot, SHOTS.length - 1)].chapter)
        },
        scrollTrigger: { trigger: story, start: () => top() - nav(), end: () => top() + story.offsetHeight - window.innerHeight, invalidateOnRefresh: true, scrub: moving ? (mouse ? 1.1 : 0.6) : true },
      })
      timeline.fromTo(part('[data-thread]'), { scaleY: 0 }, { scaleY: 1, duration: TOTAL, ease: 'none' }, 0)
      shots.slice(1).forEach((shot, index) => {
        const at = REST + index * (WIPE + REST)
        timeline
          .fromTo(shot, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, at)
          .fromTo(line, { yPercent: 100 }, { yPercent: 0, immediateRender: false }, at)
          .set(line, { autoAlpha: 1 }, at)
          .set(line, { autoAlpha: 0 }, at + WIPE)
        if (moving) timeline.fromTo(shot.querySelector('img'), { scale: 1.12 }, { scale: 1, ease: 'sine.out', duration: WIPE + REST * 0.6 }, at)
      })
    })
    return () => media.revert()
  }, [])

  return (
    <section ref={storyRef} id="o-que-eu-faco" className={styles.story} aria-labelledby="historia-title">
      <div className={styles.stage} data-theme="dark">
        <div className={styles.copy}>
          <h2 id="historia-title">O que eu faço?</h2>
          <div className={styles.chapters}>
            <span className={styles.thread} data-thread aria-hidden="true" />
            <ol>
              {FRONTS.map((front, index) => (
                <li key={front.id} data-active={index === active}>
                  <h3><Link href={frontHref(front.id)}>{front.name}</Link></h3>
                  <div className={styles.fold}>
                    <div>
                      <p className={`font-editorial ${styles.line}`}>{front.line}</p>
                      <p>{front.text}</p>
                      <div className={styles.invite}>
                        <Link href={frontHref(front.id)} className={styles.enter}>{front.action} <span aria-hidden="true">→</span></Link>
                        <span className={styles.peek} aria-hidden="true">
                          {peeks[front.id].map((src) => <Image key={src} src={src} alt="" width={112} height={84} sizes="112px" />)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <Link href={frontHref(FRONTS[active].id)} className={styles.media} tabIndex={-1} aria-hidden="true">
          {SHOTS.map((shot) => (
            <span key={shot.src} className={styles.shot} data-shot data-whole={shot.whole}>
              <Image src={shot.src} alt="" fill sizes={shot.whole ? '(max-width: 900px) 100vw, 56vw' : sceneSizes(shot.src)} />
            </span>
          ))}
          <i className={styles.wipe} data-line />
        </Link>
      </div>
    </section>
  )
}
