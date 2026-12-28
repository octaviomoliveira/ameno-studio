import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import Gallery, { measure } from '@/components/fronts/Gallery'
import ProjectEnd from '@/components/fronts/ProjectEnd'
import styles from '@/components/fronts/Project.module.css'
import { frameWidth, sceneSizes } from '@/lib/cover-sizes'
import { frontById, frontHref } from '@/lib/fronts'
import { PROJECTS, projectHref, type ProjectImage } from '@/lib/projects'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }))

const findProject = async (params: Props['params']) => {
  const { slug } = await params
  return PROJECTS.find((project) => project.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params)
  return pageMetadata({
    title: `${project.title}: ${project.work.charAt(0).toLowerCase()}${project.work.slice(1)} · ameno.studio`,
    description: project.place ? `${project.text} ${project.place}.` : project.text,
    path: projectHref(project),
    cover: project.slug,
  })
}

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

/* Página padrão de todos os projetos: capa, ficha, como era, planta, fotos, vídeo e o próximo.
   Cada parte só aparece se o projeto tiver o material. */
export default async function ProjectPage({ params }: Props) {
  const project = await findProject(params)
  const front = frontById(project.fronts[0])
  const cover = measure({ src: project.cover, label: project.title })
  const before = project.images.filter(({ kind }) => kind === 'antes')
  const plans = project.images.filter(({ kind }) => kind === 'planta')
  const parts = toParts(project.images.filter(({ kind }) => !kind), project.cover, front.id === 'empreendimentos' ? 'As imagens' : 'O projeto')
  const facts = [['Local', project.place], ['Área', project.area], ['Ano', String(project.year)]].filter(([, value]) => value)

  // Caminho que o Google mostra no resultado da busca: frente e projeto.
  const trail = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [[front.name, frontHref(front.id)], [project.title, projectHref(project)]].map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: `https://ameno.studio${path}`,
    })),
  }

  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(trail).replace(/</g, '\\u003c') }} />
      <header className={styles.header} data-wide={cover.ratio > 1.2}>
        <div className={styles.copy}>
          <h1>{project.title}</h1>
          <p className={`font-editorial ${styles.work}`}>{project.work}</p>
          <p>{project.text}</p>
          <dl>
            {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          {project.visit && (
            <a href={project.visit.href} className="ameno-button ameno-button--primary">
              {project.visit.label} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
        <div className={styles.cover}>
          <Image src={project.cover} alt={`${project.title}: imagem principal do projeto`} fill sizes={cover.ratio > 1.2 ? `(max-width: 900px) ${frameWidth(project.cover, 100, 4 / 3)}, 100vw` : sceneSizes(project.cover)} preload />
        </div>
      </header>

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

      <ProjectEnd slug={project.slug} />
    </article>
  )
}
