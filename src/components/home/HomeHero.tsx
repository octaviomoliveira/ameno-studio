'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { WHATSAPP_URL } from '@/lib/contact'
import styles from './Home.module.css'

export default function HomeHero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  // O vídeo só baixa depois que a página terminou de carregar.
  useEffect(() => {
    const video = videoRef.current
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (!video || connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const start = () => {
      const small = window.matchMedia('(max-width: 900px)').matches
      video.src = small ? '/home/cabine-ppf-mobile.mp4' : '/home/cabine-ppf.mp4'
      video.play().catch(() => {})
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => window.removeEventListener('load', start)
  }, [])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (!video.paused) {
      video.pause()
      return
    }
    if (!video.getAttribute('src')) video.src = '/home/cabine-ppf-mobile.mp4'
    video.play().catch(() => {})
  }

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroMedia}>
        <Image
          src="/home/cabine-ppf.webp"
          alt="Projeto 3D de cabine de PPF com teto iluminado e um Porsche verde no box"
          fill
          sizes="100vw"
          preload
          className={styles.photo}
        />
        <video
          ref={videoRef}
          className={styles.heroVideo}
          data-playing={playing}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <div className={styles.heroCredit}>
          <a href="/experiences/bom-jesus/index.html" target="_blank" rel="noopener noreferrer">
            Cabine de PPF em 3D <span aria-hidden="true">↗</span>
          </a>
          <button type="button" onClick={toggle}>{playing ? 'Pausar' : 'Ver vídeo'}</button>
        </div>
      </div>

      <div className={styles.heroCopy}>
        <h1 id="home-title">
          Arquitetura comercial, automotiva <em className="font-editorial">e residencial.</em>
        </h1>
        <p>Você vê o projeto pronto em 3D antes de começar a obra.</p>
        <div className={styles.actions}>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
            Solicitar projeto <span aria-hidden="true">↗</span>
          </a>
          <Link href="/portfolio" className="ameno-button ameno-button--secondary">
            Ver projetos <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
