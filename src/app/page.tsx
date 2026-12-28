import HomeHero from '@/components/home/HomeHero'
import Process from '@/components/home/Process'
import Story from '@/components/home/Story'
import styles from '@/components/home/Home.module.css'
import { FRONTS } from '@/lib/fronts'
import { projectsOf, type FrontId } from '@/lib/projects'
import { HOME, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata(HOME)

/* As três capas mais novas de cada frente, ao lado do convite da história. */
const peeks = Object.fromEntries(
  FRONTS.map(({ id, peek }) => [id, peek ?? projectsOf(id).slice(0, 3).map(({ cover, covers }) => covers?.[id] ?? cover)]),
) as Record<FrontId, string[]>

export default function Home() {
  return (
    <>
      <HomeHero />
      <Story peeks={peeks} />
      <section className={styles.section} aria-labelledby="como-title">
        <h2 id="como-title" className={styles.heading}>Como funciona</h2>
        <Process />
      </section>
    </>
  )
}
