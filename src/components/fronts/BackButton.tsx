'use client'

import Link from 'next/link'
import { useEffect, useSyncExternalStore } from 'react'
import { FRONTS, frontById, frontHref, storyHref } from '@/lib/fronts'
import type { FrontId } from '@/lib/projects'

type Listing = FrontId | 'projetos'
type Props = { /** Página com lista de projetos. */ page: Listing; project?: never } | { page?: never; project: { slug: string; fronts: FrontId[] } }

const KEY = 'ameno-lista'
const never = () => () => {}
const readListing = () => {
  try { return sessionStorage.getItem(KEY) } catch { return null }
}

/* Botão de voltar, sempre na tela. Da lista, volta ao ponto da história; do projeto, volta à lista
   de onde a pessoa veio, na altura daquele projeto. */
export default function BackButton({ page, project }: Props) {
  const listing = useSyncExternalStore(never, readListing, () => null)

  useEffect(() => {
    try { if (page) sessionStorage.setItem(KEY, page) } catch { /* Sem armazenamento, volta à frente principal. */ }
  }, [page])

  let href = '/#o-que-eu-faco'
  let place = 'à história'
  if (page && page !== 'projetos') href = storyHref(page)
  if (project) {
    const front = frontById(FRONTS.find(({ id }) => id === listing && project.fronts.includes(id))?.id ?? project.fronts[0])
    href = `${listing === 'projetos' ? '/portfolio' : frontHref(front.id)}#project-${project.slug}`
    place = `para ${listing === 'projetos' ? 'Projetos' : front.name}`
  }

  return (
    <Link href={href} className="back-float">
      <i aria-hidden="true">←</i>
      <span className="float-label"><span>Voltar <span>{place}</span></span></span>
    </Link>
  )
}
