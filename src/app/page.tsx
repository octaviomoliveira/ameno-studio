import Image from 'next/image'
import Link from 'next/link'
import Opening from '@/components/home/Opening'
import Process from '@/components/home/Process'
import ProjectIndex from '@/components/home/ProjectIndex'
import Story from '@/components/home/Story'
import styles from '@/components/home/Home.module.css'
import { FRONTS, frontHref } from '@/lib/fronts'
import { PROJECTS, projectsOf, type FrontId } from '@/lib/projects'
import { HOME, pageMetadata } from '@/lib/seo'
import { STEPS } from '@/lib/steps'

export const metadata = pageMetadata(HOME)

/* A lista da home sai sozinha de projects.ts: projeto novo aparece aqui sem mexer nesta página. */
const rows = PROJECTS.map(({ slug, title, work, year, fronts, cover, focus, covers }) => ({ slug, title, work, year, fronts, cover, focus, covers }))
const fronts = FRONTS.map(({ id, name, action }) => ({ id, name, action, href: frontHref(id), listed: projectsOf(id).length > 0 }))

/* As três capas mais novas de cada frente, ao lado do convite. Frente sem projeto na lista mostra as próprias cenas. */
const peeks = Object.fromEntries(FRONTS.map(({ id, shots }) => {
  const covers = projectsOf(id).slice(0, 3).map(({ cover, covers: other }) => other?.[id] ?? cover)
  return [id, covers.length ? covers : shots.map(({ src }) => src)]
})) as Record<FrontId, string[]>

/* O projeto que o drone sobrevoa na abertura: o que tem a cabine navegável como página. */
const flown = PROJECTS.find(({ page }) => page === '/cabine')

/*
 * A home: o voo de drone pilotado pela rolagem, "O que eu faço?" com as cinco frentes, como funciona,
 * os projetos e quem faz. O voo e "O que eu faço?" seguram a tela; o resto rola solto.
 */
export default function Home() {
  return (
    <>
      <Opening project={flown?.page ?? '/portfolio'} />

      <Story peeks={peeks} />

      <section className={styles.section} aria-labelledby="como-title">
        <div className={styles.head}>
          <h2 id="como-title" className={styles.heading}>Como funciona</h2>
          <p className="kicker">{STEPS.length} etapas</p>
        </div>
        <Process />
      </section>

      <ProjectIndex rows={rows} filters={fronts.filter(({ listed }) => listed)} links={fronts.filter(({ listed }) => !listed)} />

      <section className={styles.about} aria-labelledby="quem-title">
        <div className={styles.portrait}>
          <Image src="/about/octavio-oliveira.webp" alt="Retrato de Octávio Oliveira" fill sizes="(max-width: 767px) 100vw, 40vw" />
        </div>
        <div>
          <h2 id="quem-title">Octávio Oliveira <em className="font-editorial">arquiteto em Recife.</em></h2>
          <p>Eu projeto lojas, casas e interiores, e faço as imagens 3D de cada um deles.</p>
          <p>Você escolhe a planta, os materiais e a luz olhando o espaço pronto, antes de gastar com a obra.</p>
          <Link href="/sobre" className="ameno-button ameno-button--secondary">
            Mais sobre mim <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}
