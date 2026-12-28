'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { STEPS } from '@/lib/steps'
import { clamp01, useScrollFrame } from './useScrollFrame'
import styles from './Home.module.css'

const PHOTOS = [
  { src: '/home/processo-1-medicao.webp', alt: 'Foto do ponto comercial antigo com medidas anotadas em vermelho' },
  { src: '/home/processo-2-projeto.webp', alt: 'Imagem 3D da nova fachada no mesmo ponto comercial' },
  { src: '/home/processo-3-planta.webp', alt: 'Planta do mesmo ponto comercial com cotas e mobiliário' },
]

/* A linha enche da primeira à última etapa. Empilhadas no celular, cada uma segue a própria posição. */
const updateSteps = (list: HTMLOListElement) => {
  const steps = Array.from(list.children) as HTMLElement[]
  const tops = steps.map((step) => step.getBoundingClientRect().top)
  const sideBySide = Math.abs(tops[0] - tops[1]) < 2
  const height = window.innerHeight
  steps.forEach((step, index) => {
    const fill = sideBySide
      ? ((height * 0.8 - tops[0]) / (height * 0.55)) * steps.length - index
      : (height * 0.85 - tops[index]) / (height * 0.35)
    step.style.setProperty('--fill', clamp01(fill).toFixed(3))
  })
}

/* Régua de etapas com o mesmo projeto em três estados, a partir da composição do Método da Margem (ProfitizeBuild). */
export default function Process() {
  const listRef = useRef<HTMLOListElement>(null)
  useScrollFrame(listRef, updateSteps)

  return (
    <ol ref={listRef} className={styles.steps}>
      {STEPS.map((step, index) => (
        <li key={step.title}>
          <div className={styles.stepMedia}>
            <Image src={PHOTOS[index].src} alt={PHOTOS[index].alt} fill sizes="(max-width: 900px) 40vw, 30vw" className={styles.photo} />
          </div>
          <div className={styles.stepCopy}>
            <h3><span aria-hidden="true">{index + 1}</span> {step.title}</h3>
            <p>{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
