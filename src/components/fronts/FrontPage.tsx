import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { FRONTS, frontById, frontHref } from '@/lib/fronts'
import { projectsOf, type FrontId } from '@/lib/projects'
import { pageMetadata } from '@/lib/seo'
import BackButton from './BackButton'
import { Chapter, Shot } from './Chapter'
import Invite from './Invite'
import NextChapter from './NextChapter'
import ProjectGrid from './ProjectGrid'
import styles from './Fronts.module.css'

export function frontMetadata(id: FrontId): Metadata {
  const { title, description } = frontById(id)
  return pageMetadata({ title: `${title} · ameno.studio`, description, path: frontHref(id), cover: id })
}

/* Página de uma frente: a cena da história em tela cheia, os projetos ao rolar e, depois do último,
   o próximo tópico. A última frente termina no rodapé, com o convite para conversar. */
export default function FrontPage({ id, children }: { id: FrontId; children?: ReactNode }) {
  const front = frontById(id)
  const next = FRONTS[FRONTS.indexOf(front) + 1]
  const projects = projectsOf(id)

  return (
    <article className={styles.page}>
      <header className={styles.opening}>
        <Chapter front={front} heading="h1" href="#projetos" arrow="↓">
          <Shot shot={front.shots[1]} preload />
        </Chapter>
      </header>

      <div id="projetos" className={styles.projects}>
        {projects.length > 0 && (
          <section aria-labelledby="projetos-title">
            <h2 id="projetos-title">{id === 'empreendimentos' ? 'Imagens' : 'Projetos'}</h2>
            <ProjectGrid projects={projects} front={id} wide={id === 'empreendimentos'} />
          </section>
        )}
        {children}
      </div>

      {/* A última frente termina no rodapé, que já é o convite. */}
      {next && <Invite front={front} />}
      {next && <NextChapter next={next} />}
      <BackButton page={id} />
    </article>
  )
}
