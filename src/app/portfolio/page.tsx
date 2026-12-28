import Link from 'next/link'
import BackButton from '@/components/fronts/BackButton'
import OldAddresses from '@/components/portfolio/OldAddresses'
import ProjectGrid from '@/components/fronts/ProjectGrid'
import styles from '@/components/fronts/Fronts.module.css'
import { FRONTS, frontHref } from '@/lib/fronts'
import { PROJECTS } from '@/lib/projects'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Projetos de arquitetura e interiores · ameno.studio',
  description: 'Casas, interiores, projetos comerciais e imagens 3D para empreendimentos feitos pelo ameno.studio.',
  path: '/portfolio',
  cover: 'projetos',
})

export default function PortfolioPage() {
  return (
    <div className={styles.page}>
      <OldAddresses />
      <div className={styles.all}>
        <h1>Projetos</h1>
        <ul className={styles.filters} aria-label="Ver por frente">
          {FRONTS.map((front) => (
            <li key={front.id}><Link href={frontHref(front.id)}>{front.name}</Link></li>
          ))}
        </ul>
        <ProjectGrid projects={PROJECTS} />
      </div>
      <BackButton page="projetos" />
    </div>
  )
}
