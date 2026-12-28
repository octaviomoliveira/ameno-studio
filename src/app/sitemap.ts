import type { MetadataRoute } from 'next'
import { FRONTS, frontHref } from '@/lib/fronts'
import { PROJECTS, projectHref } from '@/lib/projects'

const BASE_URL = 'https://ameno.studio'

/* Sem data de alteração: o Google desconfia do mapa inteiro quando ela muda sem a página mudar. */
const page = (path = '', images: string[] = []) => ({
  url: `${BASE_URL}${path}`,
  images: images.map((src) => `${BASE_URL}${src}`),
})

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    page(),
    page('/portfolio'),
    ...FRONTS.map(({ id, shots }) => page(frontHref(id), [shots[1].src])),
    ...PROJECTS.map((project) => page(projectHref(project), [...new Set([project.cover, ...project.images.map(({ src }) => src)])])),
    page('/cabine'),
    page('/sala-360'),
    page('/sobre', ['/about/octavio-oliveira.webp']),
    page('/privacidade'),
    page('/termos'),
  ]
}
