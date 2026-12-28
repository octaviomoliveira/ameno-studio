import Image from 'next/image'
import Link from 'next/link'
import { frameWidth } from '@/lib/cover-sizes'
import { projectHref, type FrontId, type Project } from '@/lib/projects'
import { measure } from './Gallery'
import styles from './Fronts.module.css'

/* Ritmo da lista: um destaque, depois duas duplas, e recomeça. Com qualquer quantidade
   de projetos, nenhum fica sozinho ao lado de um espaço vazio. */
function toRows(projects: Project[]) {
  const rows: Project[][] = []
  for (let at = 0; at < projects.length;) {
    const left = projects.length - at
    const size = left === 1 || (rows.length % 3 === 0 && left !== 2) ? 1 : 2
    rows.push(projects.slice(at, at + size))
    at += size
  }
  return rows
}

/* Grade de projetos. Cada foto leva à página do projeto. */
export default function ProjectGrid({ projects, front, wide = false }: { projects: Project[]; front?: FrontId; wide?: boolean }) {
  return (
    <ul className={styles.grid} data-wide={wide}>
      {toRows(projects).flatMap((row, index) => row.map((project) => {
        const other = front && project.covers?.[front]
        const cover = measure({ src: other || project.cover, label: project.title })
        const feature = row.length === 1
        const frame = wide || (feature && cover.ratio > 1.2) ? 4 / 3 : 4 / 5
        return (
          <li key={project.slug} id={`project-${project.slug}`} data-feature={feature} data-side={index % 2 ? 'right' : 'left'}>
            <Link href={projectHref(project)}>
              <span className={styles.photo} data-landscape={cover.ratio > 1.2}>
                <Image src={cover.src} alt="" fill sizes={`(max-width: 767px) ${frameWidth(cover.src, 100, frame)}, ${frameWidth(cover.src, feature ? 58 : 46, frame)}`} style={{ objectPosition: other ? undefined : project.focus }} preload={!front && index === 0} />
              </span>
              <span className={styles.caption}>
                <strong>{project.title} <i aria-hidden="true">→</i></strong>
                <span>{project.work}</span>
                {feature && <span className={styles.about}>{project.text}</span>}
              </span>
            </Link>
          </li>
        )
      }))}
    </ul>
  )
}
