'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { FLIGHT_LOOP, FLIGHT_STILL, FLIGHT_WIDE, FLIGHT_WIDE_STILL } from '@/lib/fronts'
import styles from './LoopFilm.module.css'

/** Segundos finais do filme em que a abertura convida a pilotar. */
const ENDING = 7

type Props = { alt: string; sizes: string; /** A parte da imagem que não pode ser cortada. */ focus?: string; /** Está na primeira tela: a capa carrega na frente. */ first?: boolean; /** Tela cheia: no computador toca a cópia grande, sem etiqueta nem barra. */ wide?: boolean }

/*
 * O voo da cabine tocando sozinho, sem som, num quadro pequeno. A página não espera por ele: até o filme
 * chegar, vale a capa. Com economia de dados ou movimento reduzido, fica só a capa, sem a etiqueta.
 */
export default function LoopFilm({ alt, sizes, focus, first = false, wide = false }: Props) {
  const frameRef = useRef<HTMLSpanElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    const video = videoRef.current
    if (!frame || !video) return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let onScreen = false
    let loaded = document.readyState === 'complete'
    let tick = 0
    const draw = () => {
      if (barRef.current && video.duration) barRef.current.style.transform = `scaleX(${(video.currentTime / video.duration).toFixed(4)})`
      // Os últimos segundos são o drone voltando à vista larga: é a hora de convidar a pilotar.
      if (wide && video.duration) frame.dataset.ending = String(video.duration - video.currentTime < ENDING || video.currentTime < 0.6)
      tick = requestAnimationFrame(draw)
    }
    // Só baixa quando o quadro está na tela e a página já terminou de carregar.
    const sync = () => {
      if (onScreen && loaded) {
        video.muted = true
        if (!video.getAttribute('src')) video.src = wide && window.matchMedia('(min-width: 901px)').matches ? FLIGHT_WIDE : FLIGHT_LOOP
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }
    const onPlaying = () => {
      setPlaying(true)
      cancelAnimationFrame(tick)
      tick = requestAnimationFrame(draw)
    }
    const onPause = () => cancelAnimationFrame(tick)
    const onLoad = () => {
      loaded = true
      sync()
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    }, { threshold: 0.2 })

    video.addEventListener('playing', onPlaying)
    video.addEventListener('pause', onPause)
    if (!loaded) window.addEventListener('load', onLoad, { once: true })
    observer.observe(frame)
    return () => {
      observer.disconnect()
      window.removeEventListener('load', onLoad)
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('pause', onPause)
      cancelAnimationFrame(tick)
      video.pause()
    }
  }, [wide])

  return (
    <span ref={frameRef} className={styles.frame} data-playing={playing}>
      <Image src={wide ? FLIGHT_WIDE_STILL : FLIGHT_STILL} alt={alt} fill sizes={sizes} style={{ objectPosition: focus }} loading={first ? 'eager' : 'lazy'} />
      <video ref={videoRef} className={styles.film} style={{ objectPosition: focus }} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden="true" />
      {!wide && <span className={`kicker ${styles.chip}`} aria-hidden="true"><i />Voo pela cabine</span>}
      {!wide && <span className={styles.bar} aria-hidden="true"><i ref={barRef} /></span>}
    </span>
  )
}
