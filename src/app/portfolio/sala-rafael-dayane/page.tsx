import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { WHATSAPP_URL } from '@/lib/contact'
import styles from './page.module.css'

const BASE = '/projects/autorais/rafael-dayane'
const TOUR_URL = 'https://ameno-dayane-sala-360.vercel.app'

export const metadata: Metadata = {
  title: 'Sala Integrada Rafael & Dayane — Interiores em Recife · ameno.studio',
  description:
    'Projeto de interiores para sala de estar e jantar integradas em Recife: painel em nogueira, espelho bronze, marcenaria verde sálvia e cervejeira embutida. Antes, projeto 3D, vídeo e tour 360°.',
  alternates: { canonical: '/portfolio/sala-rafael-dayane' },
  openGraph: {
    title: 'Sala Integrada Rafael & Dayane · ameno.studio',
    description: 'De um apartamento vazio a uma sala pensada sob medida para o dia a dia do casal.',
    images: [{ url: `${BASE}/mesa-portal.webp`, alt: 'Sala integrada com painel em nogueira — projeto 3D' }],
  },
}

const GALLERY = [
  { src: 'painel-nogueira', label: 'Painel em nogueira e rack verde sálvia' },
  { src: 'sofa', label: 'Sofá verde oliva e almofadas em couro caramelo' },
  { src: 'contraluz-cortina', label: 'Luz natural filtrada pela cortina' },
  { src: 'jantar', label: 'Jantar integrado, com lustre e espelho bronze' },
  { src: 'corredor', label: 'Circulação e spots direcionáveis' },
  { src: 'cervejeira', label: 'Cervejeira sob apoio em vidro verde de 15 mm' },
  { src: 'rack', label: 'Mesa de centro, tapete e marcenaria' },
  { src: 'detalhe-jantar', label: 'Centro de mesa e luz quente' },
  { src: 'detalhe-porta', label: 'Porta mimetizada no painel' },
]

export default function SalaRafaelDayanePage() {
  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/portfolio#arquitetura" className={styles.back}>← Portfólio</Link>
          <h1>Sala integrada <em className="font-editorial">Rafael & Dayane</em></h1>
        </div>
        <div className={styles.lead}>
          <p>De um apartamento vazio a uma sala pensada sob medida para o dia a dia do casal.</p>
          <dl>
            <div><dt>Local</dt><dd>Recife, PE</dd></div>
            <div><dt>Área</dt><dd>24,94 m²</dd></div>
            <div><dt>Ano</dt><dd>2026</dd></div>
            <div><dt>Escopo</dt><dd>Interiores, iluminação e 3D</dd></div>
          </dl>
        </div>
      </header>

      <section className={styles.compare} aria-label="Antes e projeto">
        <figure>
          <div className={styles.portrait}>
            <Image src={`${BASE}/antes-02.webp`} alt="Sala vazia antes da reforma, com piso cerâmico claro" fill sizes="50vw" preload />
          </div>
          <figcaption>Antes: o apartamento vazio</figcaption>
        </figure>
        <figure>
          <div className={styles.portrait}>
            <Image src={`${BASE}/mesa-portal.webp`} alt="Projeto 3D da sala com painel em nogueira, rack verde sálvia e jantar ao fundo" fill sizes="50vw" preload />
          </div>
          <figcaption>Projeto: imagem 3D</figcaption>
        </figure>
      </section>

      <section className={styles.text}>
        <h2>Estar e jantar no mesmo ambiente</h2>
        <div>
          <p>
            A nogueira cobre a parede da TV e segue até o jantar, onde encontra o espelho bronze. O verde aparece
            na marcenaria, no sofá e nas cadeiras; o couro caramelo aquece o conjunto.
          </p>
          <p>
            A iluminação combina sancas, perfil linear, spots direcionáveis e lustre, com acionamentos separados
            para ver TV, receber visitas ou jantar. No rack, a cervejeira fica embutida sob um apoio em vidro
            verde de 15 mm.
          </p>
        </div>
      </section>

      <section className={styles.gallery} aria-label="Imagens do projeto">
        {GALLERY.map(({ src, label }) => (
          <figure key={src}>
            <div className={styles.portrait}>
              <Image src={`${BASE}/${src}.webp`} alt={label} fill sizes="(max-width: 767px) 50vw, 33vw" />
            </div>
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </section>

      <section className={styles.media}>
        <video controls playsInline preload="none" poster={`${BASE}/painel-nogueira.webp`} aria-label="Vídeo de apresentação da sala, com legendas na imagem">
          <source src={`${BASE}/reels.mp4`} type="video/mp4" />
        </video>
        <div>
          <h2>Entre na sala</h2>
          <p>Veja o vídeo do projeto ou abra o tour 360° e olhe em volta, no celular ou no computador.</p>
          <a href={TOUR_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--secondary">
            Abrir tour 360° <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className={styles.cta}>
        <h2>Quer um projeto pensado para o seu espaço?</h2>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
          Solicitar projeto <span aria-hidden="true">↗</span>
        </a>
      </section>
    </article>
  )
}
