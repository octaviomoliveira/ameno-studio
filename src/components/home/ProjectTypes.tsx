'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import styles from './Home.module.css'

const BASE = '/projects/autorais'

const TYPES = [
  { title: 'Automotivo', project: 'Cabine de PPF Bom Jesus', src: 'bom-jesus-blindados/ig05', href: '/portfolio#bom-jesus-blindados' },
  { title: 'Comercial', project: 'Barbearia Pais & Filhos', src: 'barbearia-pais-e-filhos/salao-02', href: '/portfolio#barbearia-pais-e-filhos' },
  { title: 'Casas', project: 'Residência Gustavo Lira', src: 'gustavo-lira/fundos', href: '/portfolio#gustavo-lira' },
  { title: 'Interiores', project: 'Sala Rafael & Dayane', src: 'rafael-dayane/jantar', href: '/portfolio/sala-rafael-dayane' },
]

/* Faixa de fotos adaptada do Interactive Selector (ProfitizeBuild). */
export default function ProjectTypes() {
  const [active, setActive] = useState(0)

  return (
    <div className={styles.selector}>
      {TYPES.map((type, index) => {
        const open = index === active
        return (
          <div key={type.title} className={styles.option} data-open={open}>
            <Image
              src={`${BASE}/${type.src}.webp`}
              alt={open ? `${type.title}: ${type.project}, imagem 3D do projeto` : ''}
              fill
              sizes="(max-width: 900px) 100vw, 60vw"
              className={styles.photo}
            />
            <span className={styles.shade} aria-hidden="true" />
            <button type="button" className={styles.opener} aria-expanded={open} onClick={() => setActive(index)}>
              <span>{type.title}</span>
            </button>
            <div className={styles.info} inert={!open}>
              <h3>{type.title}</h3>
              <Link href={type.href}>{type.project} <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}
