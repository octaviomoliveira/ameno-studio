'use client'

import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import styles from './Home.module.css'

const BASE = '/projects/autorais/delicias-da-ana'
const SIZES = '(max-width: 900px) 100vw, 46vw'

export default function BeforeAfter() {
  const [position, setPosition] = useState(50)

  return (
    <div className={styles.compare} style={{ '--pos': `${position}%` } as CSSProperties}>
      <Image src={`${BASE}/atendimento-01.webp`} alt="Projeto 3D do salão com balcão ripado, bancadas laterais e trilhos de luz" fill sizes={SIZES} className={styles.photo} />
      <div className={styles.before}>
        <Image src={`${BASE}/antes-salao-interno.webp`} alt="O mesmo salão vazio e desgastado, antes da reforma" fill sizes={SIZES} className={styles.photo} />
      </div>
      <span className={`${styles.tag} ${styles.tagBefore}`} aria-hidden="true">Antes</span>
      <span className={`${styles.tag} ${styles.tagAfter}`} aria-hidden="true">Projeto 3D</span>
      <span className={styles.handle} aria-hidden="true"><span>↔</span></span>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className={styles.range}
        aria-label="Comparar o salão antes com o projeto"
        aria-valuetext={`${position}% da foto de antes visível`}
      />
    </div>
  )
}
