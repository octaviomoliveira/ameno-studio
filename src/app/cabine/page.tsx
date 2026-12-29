import ProjectChapters from '@/components/fronts/ProjectChapters'
import ProjectEnd from '@/components/fronts/ProjectEnd'
import styles from '@/components/fronts/Project.module.css'
import { PROJECTS, type Project } from '@/lib/projects'
import { pageMetadata } from '@/lib/seo'
import cabin from './page.module.css'

/** O projeto desta página: o que aponta para cá em projects.ts. A ficha e as imagens saem de lá. */
const project = PROJECTS.find(({ page }) => page === '/cabine') as Project

export const metadata = pageMetadata({
  title: 'Cabine de PPF Bom Jesus: ande pela cabine em 3D · ameno.studio',
  description: 'Ande pela cabine de PPF da Bom Jesus: entre nos boxes, chegue perto dos materiais e acenda as luzes. Abaixo, o projeto inteiro. Projeto e imagens do ameno.studio.',
  path: '/cabine',
  cover: 'cabine',
})

/*
 * A página única da cabine: em cima, a cabine navegável (public/experiences/bom-jesus, dentro de um quadro);
 * rolando para baixo, a apresentação do projeto. É para cá que levam o fim do voo da home e os links do projeto.
 */
export default function CabinePage() {
  const facts = [['Local', project.place], ['Área', project.area], ['Ano', String(project.year)]].filter(([, value]) => value)

  return (
    <>
      <section className={cabin.walk} aria-label="Cabine navegável">
        <iframe src="/experiences/bom-jesus/index.html" title="Visita à cabine de PPF Bom Jesus" allow="fullscreen" />
        <a href="#projeto" className={cabin.down}>
          <span>Clique nos pontos para andar pela cabine</span>
          <strong>Role para ver o projeto <i aria-hidden="true">↓</i></strong>
        </a>
      </section>
      <article id="projeto">
        <header className={styles.header} data-wide="true">
          <div className={styles.copy}>
            <h1>{project.title}</h1>
            <p className={`font-editorial ${styles.work}`}>{project.work}</p>
            <p>{project.text}</p>
            <dl>
              {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        </header>
        <ProjectChapters project={project} />
        <ProjectEnd slug={project.slug} />
      </article>
    </>
  )
}
