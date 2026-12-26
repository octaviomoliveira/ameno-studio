import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import BeforeAfter from '@/components/home/BeforeAfter'
import HomeHero from '@/components/home/HomeHero'
import ProjectTypes from '@/components/home/ProjectTypes'
import styles from '@/components/home/Home.module.css'
import { WHATSAPP_URL } from '@/lib/contact'

export const metadata: Metadata = {
  title: 'ameno.studio — Arquitetura Comercial, Automotiva e Residencial em Recife',
  description: 'Projetos de arquitetura para lojas, estúdios automotivos, casas e interiores, em Recife e online. Você vê tudo em 3D antes da obra.',
}

const STEPS = [
  { title: 'Conversa', text: 'Você mostra o espaço e conta o que precisa.' },
  { title: 'Projeto em 3D', text: 'Você vê o ambiente e decide materiais e luz.' },
  { title: 'Desenhos para a obra', text: 'Medidas e detalhes para quem vai executar.' },
]

const SERVICES = [
  { title: 'Vídeos automotivos', image: '/home/video-automotivo.webp', href: WHATSAPP_URL, external: true },
  { title: 'Imagens para empreendimentos', image: '/projects/raizes-manha.webp', href: '/portfolio#archviz' },
  { title: 'Modelos 3D de móveis e objetos', image: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-01.webp', href: '/portfolio#modelagem-3d', contain: true },
]

export default function Home() {
  return (
    <>
      <HomeHero />

      <section className={styles.section} aria-labelledby="tipos-title">
        <h2 id="tipos-title" className={styles.heading}>O que projetamos</h2>
        <ProjectTypes />
      </section>

      <section className={`${styles.section} ${styles.split}`} aria-labelledby="antes-title">
        <div>
          <h2 id="antes-title" className={styles.heading}>
            Do ponto vazio <em className="font-editorial">ao projeto.</em>
          </h2>
          <p className={styles.text}>Arraste a linha para ver o antes e o projeto da lanchonete Delícias da Ana.</p>
          <Link href="/portfolio/delicias-da-ana" className="ameno-button ameno-button--secondary">
            Ver o projeto <span aria-hidden="true">→</span>
          </Link>
        </div>
        <BeforeAfter />
      </section>

      <section className={styles.section} aria-labelledby="como-title">
        <h2 id="como-title" className={styles.heading}>Como funciona</h2>
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="servicos-3d" className={styles.section} aria-labelledby="servicos-title">
        <h2 id="servicos-title" className={styles.subheading}>Também fazemos 3D e vídeo</h2>
        <div className={styles.services}>
          {SERVICES.map(({ title, image, href, external, contain }) => (
            <Link key={title} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <span className={styles.serviceMedia} data-contain={contain}>
                <Image src={image} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" className={styles.photo} />
              </span>
              <strong>{title} <span aria-hidden="true">{external ? '↗' : '→'}</span></strong>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
