'use client'

import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const HomeIntro = dynamic(() => import('./HomeIntro'), { ssr: false })
const still = () => () => {}

/* A parede de grafite só abre em ameno.studio/?intro=1. Fora disso, nada dela é baixado. */
export default function SiteIntro() {
  const pathname = usePathname()
  const asked = useSyncExternalStore(still, () => new URLSearchParams(window.location.search).get('intro') === '1', () => false)
  return asked && pathname === '/' ? <HomeIntro /> : null
}
