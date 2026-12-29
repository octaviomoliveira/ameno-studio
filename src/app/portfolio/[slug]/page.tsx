import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { measure } from '@/components/fronts/Gallery'
import ProjectChapters from '@/components/fronts/ProjectChapters'
import ProjectEnd from '@/components/fronts/ProjectEnd'
import styles from '@/components/fronts/Project.module.css'
import { frameWidth, sceneSizes } from '@/lib/cover-sizes'
import { frontById, frontHref } from '@/lib/fronts'
import { PROJECTS, projectHref } from '@/lib/projects'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
// Projeto com página própria não tem a padrão: o endereço antigo é redirecionado em next.config.ts.
export const generateStaticParams = () => PROJECTS.filter(({ page }) => !page).map(({ slug }) => ({ slug }))

const findProject = async (params: Props['params']) => {
  const { slug } = await params
  return PROJECTS.find((project) => project.slug === slug && !project.page) ?? notFound()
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

/* Página padrão de todos os projetos: capa, ficha, como era, planta, fotos, vídeo e o próximo.
   Cada parte só aparece se o projeto tiver o material. */
export default async function ProjectPage({ params }: Props) {
  const project = await findProject(params)
  const front = frontById(project.fronts[0])
  const cover = measure({ src: project.cover, label: project.title })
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
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(trail).replace(/</g, '\\u003c') }} />
      <header className={styles.header} data-wide={cover.ratio > 1.2}>
        <div className={styles.copy}>
          <h1>{project.title}</h1>
          <p className={`font-editorial ${styles.work}`}>{project.work}</p>
          <p>{project.text}</p>
          <dl>
            {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          {(project.visit || project.also) && (
            <div className={styles.actions}>
              {project.visit && (
                <a href={project.visit.href} className="ameno-button ameno-button--primary">
                  {project.visit.label} <span aria-hidden="true">→</span>
                </a>
              )}
              {project.also && (
                <Link href={project.also.href} className="ameno-button ameno-button--secondary">
                  {project.also.label} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          )}
        </div>
        <div className={styles.cover}>
          <Image src={project.cover} alt={`${project.title}: imagem principal do projeto`} fill sizes={cover.ratio > 1.2 ? `(max-width: 900px) ${frameWidth(project.cover, 100, 4 / 3)}, 100vw` : sceneSizes(project.cover)} preload />
        </div>
      </header>

      <ProjectChapters project={project} />

      <ProjectEnd slug={project.slug} />
    </article>
  )
}
