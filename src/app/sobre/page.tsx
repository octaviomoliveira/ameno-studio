import Image from 'next/image'
import Link from 'next/link'
import BackButton from '@/components/fronts/BackButton'
import { FRONTS, frontHref } from '@/lib/fronts'
import { pageMetadata } from '@/lib/seo'
import styles from './page.module.css'

const ROOM = '/projects/autorais/rafael-dayane'

export const metadata = pageMetadata({
  title: 'Octávio Oliveira, arquiteto em Recife · ameno.studio',
  description: 'Octávio Oliveira, arquiteto em Recife. Projetos comerciais, casas e interiores, com imagens 3D antes da obra.',
  path: '/sobre',
  cover: 'sobre',
})

export default function SobrePage() {
  return (
    <div className={styles.page}>
      <header className={styles.opening}>
        <div className={styles.copy}>
          <h1>Octávio Oliveira <em className="font-editorial">arquiteto em Recife.</em></h1>
          <p>Eu projeto lojas, casas e interiores, e faço as imagens 3D de cada um deles.</p>
          <p>Você escolhe a planta, os materiais e a luz olhando o espaço pronto, antes de gastar com a obra.</p>
        </div>
        <div className={styles.portrait}>
          <Image src="/about/octavio-oliveira.webp" alt="Retrato de Octávio Oliveira" fill preload sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </header>

      <section className={styles.same} aria-labelledby="mesma-pessoa">
        <div>
          <h2 id="mesma-pessoa">Quem desenha o projeto é quem faz as imagens.</h2>
          <p>Quando você pede para mudar uma parede ou uma cor, eu mudo no projeto e na imagem. O que você aprova no 3D é o que vai para o desenho da obra.</p>
        </div>
        <figure>
          <div className={styles.photo}><Image src={`${ROOM}/antes-02.webp`} alt="Sala vazia, com parede branca e piso claro" fill sizes="(max-width: 900px) 50vw, 27vw" /></div>
          <figcaption>Como estava</figcaption>
        </figure>
        <figure>
          <div className={styles.photo}><Image src={`${ROOM}/painel-nogueira.webp`} alt="A mesma sala projetada, com painel em nogueira e rack verde" fill sizes="(max-width: 900px) 50vw, 27vw" /></div>
          <figcaption>Como fica, em 3D</figcaption>
        </figure>
      </section>

      <section className={styles.work} aria-labelledby="o-que-faco">
        <h2 id="o-que-faco">O que eu faço</h2>
        <ul>
          {FRONTS.map(({ id, name, text }) => (
            <li key={id}>
              <Link href={frontHref(id)}>
                <strong>{name}</strong>
                <span>{text}</span>
                <i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <BackButton home="" />
    </div>
  )
}
