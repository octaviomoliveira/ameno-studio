import Link from 'next/link'
import { isBuilt, projectWhatsappUrl } from '@/lib/contact'
import { FRONTS, frontById, frontHref } from '@/lib/fronts'
import { PROJECTS, projectHref, projectsOf, type Project } from '@/lib/projects'
import BackButton from './BackButton'
import styles from './Project.module.css'

/* Fim de toda página de projeto: o próximo da frente ou, depois do último, o próximo tópico da história. */
export default function ProjectEnd({ slug, contact = true }: { slug: string; contact?: boolean }) {
  const project = PROJECTS.find((item) => item.slug === slug) as Project
  const front = frontById(project.fronts[0])
  const siblings = projectsOf(front.id)
  const nextProject = siblings[siblings.indexOf(project) + 1]
  const nextFront = FRONTS[FRONTS.indexOf(front) + 1]

  return (
    <>
      <nav className={styles.end} aria-label="Continuar" data-whatsapp-area={contact || undefined}>
        {contact && (
          <a href={projectWhatsappUrl({ type: front.brief, seen: project.title })} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
            {isBuilt(front.brief) ? 'Quero um projeto assim' : 'Quero imagens assim'} <span aria-hidden="true">↗</span>
          </a>
        )}
        {(nextProject || nextFront) && (
          <Link href={nextProject ? projectHref(nextProject) : frontHref(nextFront.id)}>
            <span>{nextProject ? 'Próximo projeto' : 'Próximo tópico'}</span>
            <strong>{nextProject ? nextProject.title : nextFront.name} <i aria-hidden="true">→</i></strong>
          </Link>
        )}
      </nav>
      <BackButton project={{ slug: project.slug, fronts: project.fronts }} />
    </>
  )
}
