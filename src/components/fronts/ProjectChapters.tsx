import Image from 'next/image'
import type { ReactNode } from 'react'
import Gallery, { measure } from './Gallery'
import styles from './Project.module.css'
import { frontById } from '@/lib/fronts'
import type { Project, ProjectImage } from '@/lib/projects'

/* Divide as fotos em capítulos: um novo começa a cada foto que traz o título de uma parte. */
function toParts(images: ProjectImage[], cover: string, fallback: string) {
  const parts: { title: string; images: ProjectImage[] }[] = []
  images.forEach((image) => {
    if (image.part || !parts.length) parts.push({ title: image.part ?? fallback, images: [] })
    if (image.src !== cover) parts.at(-1)?.images.push(image)
  })
  return parts.filter((part) => part.images.length > 0)
}

/* Capítulo de fotos. Uma foto em pé, sozinha, fica à direita com o título ao lado, como o vídeo. */
function Photos({ heading, images, title, children }: { heading: string; images: ProjectImage[]; title: string; children?: ReactNode }) {
  const [first] = images.map(measure)
  const alone = images.length === 1 && first.ratio < 1.3

  return (
    <section className={alone ? `${styles.chapter} ${styles.film}` : styles.chapter}>
      <div>
        <h2>{heading}</h2>
        {children}
      </div>
      {alone ? (
        <figure className={styles.alone}>
          <Image src={first.src} alt={`${title}: ${first.label}`} width={first.width} height={first.height} sizes="(max-width: 767px) 90vw, 50vw" />
          <figcaption>{first.label}</figcaption>
        </figure>
      ) : <Gallery images={images} title={title} />}
    </section>
  )
}

/* Os capítulos de um projeto: como era, planta, fotos e vídeo. Cada parte só aparece se o projeto tiver o material.
   Servem à página padrão do projeto e à página do voo da cabine. */
export default function ProjectChapters({ project }: { project: Project }) {
  const front = frontById(project.fronts[0])
  const before = project.images.filter(({ kind }) => kind === 'antes')
  const plans = project.images.filter(({ kind }) => kind === 'planta')
  const parts = toParts(project.images.filter(({ kind }) => !kind), project.cover, front.id === 'empreendimentos' ? 'As imagens' : 'O projeto')

  return (
    <>
      {before.length > 0 && <Photos heading="Como era" images={before} title={project.title} />}
      {plans.length > 0 && (
        <section className={styles.chapter}>
          <h2>A planta</h2>
          {plans.map((plan) => {
            const { width, height } = measure(plan)
            return (
              <div key={plan.src} className={styles.plan}>
                <Image src={plan.src} alt={`${project.title}: ${plan.label}`} width={width} height={height} sizes="(max-width: 767px) 90vw, 60vw" style={{ width: `min(100%, ${(88 * width / height).toFixed(2)}svh)` }} />
              </div>
            )
          })}
        </section>
      )}
      {parts.map((part, index) => (
        <Photos key={part.title} heading={part.title} images={part.images} title={project.title}>
          {index === 0 && project.notes && (
            <div className={styles.notes}>{project.notes.map((note) => <p key={note}>{note}</p>)}</div>
          )}
        </Photos>
      ))}
      {project.video && (
        <section className={`${styles.chapter} ${styles.film}`}>
          <div>
            <h2>O vídeo</h2>
            {project.visit && (
              <a href={project.visit.href} className="ameno-button ameno-button--secondary">
                {project.visit.label} <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
          <video className={styles.video} style={{ aspectRatio: project.video.size.join(' / ') }} controls playsInline preload="none" poster={project.video.poster} aria-label={project.video.label}>
            <source src={project.video.src} type="video/mp4" />
          </video>
        </section>
      )}
    </>
  )
}
