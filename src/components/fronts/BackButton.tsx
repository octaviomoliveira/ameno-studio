'use client'

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { FRONTS, frontById, frontHref } from '@/lib/fronts'
import type { FrontId } from '@/lib/projects'
import { readListing, rememberListing, type Listing } from './listing'

type Props =
  | { /** Página com lista de projetos. */ page: Exclude<Listing, 'inicio'>; project?: never; home?: never }
  | { project: { slug: string; fronts: FrontId[] }; page?: never; home?: never }
  | { /** Página avulsa: o ponto da home para onde ela volta, como "#voo". */ home: string; page?: never; project?: never }

const never = () => () => {}

/* Botão de voltar, sempre na tela. Da lista, volta ao início; do projeto, volta à lista de onde a
   pessoa veio, na altura daquele projeto. */
export default function BackButton({ page, project, home }: Props) {
  const listing = useSyncExternalStore(never, readListing, () => null)
  const [folded, setFolded] = useState(false)

  useEffect(() => {
    if (page) rememberListing(page)
  }, [page])

  // Descendo a página o botão encolhe; subindo, o texto volta.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const now = window.scrollY
      if (now <= 80) setFolded(false)
      else if (Math.abs(now - last) > 8) setFolded(now > last)
      else return
      last = now
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  let href = `/${home ?? ''}`
  let place = 'ao início'
  if (project && listing === 'inicio') href = '/#projetos'
  else if (project) {
    const front = frontById(FRONTS.find(({ id }) => id === listing && project.fronts.includes(id))?.id ?? project.fronts[0])
    href = `${listing === 'projetos' ? '/portfolio' : frontHref(front.id)}#project-${project.slug}`
    place = `para ${listing === 'projetos' ? 'Projetos' : front.name}`
  }

  return (
    <Link href={href} className="back-float" data-folded={folded}>
      <i aria-hidden="true">←</i>
      <span className="float-label"><span>Voltar {place}</span></span>
    </Link>
  )
}
