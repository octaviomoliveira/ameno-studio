import type { Metadata } from 'next'
import Image from 'next/image'
import { PLANTA_BRIEF, projectWhatsappUrl } from '@/lib/contact'
import page1 from './paginas/01.jpg'
import page2 from './paginas/02.jpg'
import page3 from './paginas/03.jpg'
import page4 from './paginas/04.jpg'
import page5 from './paginas/05.jpg'
import page6 from './paginas/06.jpg'
import page7 from './paginas/07.jpg'
import page8 from './paginas/08.jpg'
import styles from './page.module.css'

const TITLE = 'Planta humanizada da casa de 65 m² · ameno.studio'
const DESCRIPTION =
  'Casa com 2 quartos, sendo 1 suíte, em terreno de 8 × 25 m. Planta humanizada, imagens e a área de cada ambiente.'
const COVER = { url: '/og/planta.jpg', width: 1200, height: 630, alt: 'Planta humanizada da casa de 65 m² vista de cima' }

// O link vai no direct de quem comenta PLANTA no Instagram: a página fica fora do Google, do menu e do sitemap.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: false },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/planta',
    siteName: 'ameno.studio',
    locale: 'pt_BR',
    type: 'website',
    images: [COVER],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [COVER] },
}

const PAGES = [
  {
    src: page1,
    alt: 'Capa: Isso é Minha Casa Minha Vida? 65 m² de área interna, 2 quartos, sendo 1 suíte, terreno de 8 × 25 m.',
  },
  {
    src: page2,
    alt: 'Planta humanizada da casa com a área de cada ambiente: garagem 22,40 m², quarto 11,20, banheiro social 2,90, jardim interno 3,23, circulação 2,70, sala 12,63, banheiro da suíte 4,41, closet 3,33, jantar 4,81, área de serviço 2,48, suíte 11,83, cozinha 8,71, varanda 9,97 e quintal 18,86.',
  },
  {
    src: page3,
    alt: 'Três decisões do projeto: quase sem corredor, sala, jantar e cozinha juntos em 26 m² e um jardim entre os banheiros.',
  },
  { src: page4, alt: 'Sala, jantar e cozinha em um ambiente só, de 26 m².' },
  { src: page5, alt: 'Jardim interno de 3,23 m² entre o banheiro social e o banheiro da suíte.' },
  { src: page6, alt: 'Suíte com closet e mais um quarto.' },
  { src: page7, alt: 'Varanda gourmet de 9,97 m² e quintal gramado.' },
]

const image = { sizes: '(max-width: 640px) 100vw, 640px', quality: 90, placeholder: 'blur' } as const

export default function PlantaPage() {
  // Na mesma aba: dentro do Instagram, link que pede uma aba nova pode não abrir.
  const whatsapp = projectWhatsappUrl(PLANTA_BRIEF)

  return (
    <article className={styles.page}>
      <h1 className="sr-only">Planta humanizada da casa de 65 m²</h1>

      {PAGES.map(({ src, alt }, index) => (
        <Image
          key={src.src}
          {...image}
          src={src}
          alt={alt}
          preload={index === 0}
          fetchPriority={index === 0 ? 'high' : 'auto'}
        />
      ))}
      {/* A última imagem tem um botão desenhado: ela inteira abre a conversa. */}
      <a href={whatsapp} className={styles.contact} data-whatsapp-area>
        <Image {...image} src={page8} alt="Octávio Oliveira, arquiteto, CAU A184282-0. Chamar no WhatsApp." />
      </a>

      <div className={styles.actions} data-whatsapp-area>
        <a href={whatsapp} className="ameno-button ameno-button--primary">Chamar no WhatsApp</a>
        <a href="/planta/Casa_de_65m2_ameno_studio.pdf" download className="ameno-button ameno-button--secondary">
          Baixar em PDF
        </a>
      </div>
    </article>
  )
}
