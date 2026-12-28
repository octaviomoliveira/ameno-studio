import { PROJECTS, projectHref } from './projects.ts'

// Endereços antigos (/portfolio#casas) já compartilhados continuam levando ao lugar certo.
const MOVED: Record<string, string> = {
  casas: '/arquitetura',
  interiores: '/interiores',
  comercial: '/comercial',
  archviz: '/empreendimentos',
  projetos: '/empreendimentos',
  'galeria-renders': '/empreendimentos',
  'modelagem-3d': '/produtos-3d',
  'assets-3d': '/produtos-3d',
  'catalogo-3d': '/produtos-3d#catalogo-3d',
}

/** Para onde um endereço antigo de Projetos leva hoje. */
export function newAddress(hash: string): string | undefined {
  const old = hash.replace('#', '').toLowerCase()
  // #project-nome é o ponto da lista para onde o botão de voltar traz a pessoa: fica onde está.
  if (old.startsWith('project-')) return undefined
  // Projetos que mudaram de nome guardam uma palavra em comum, a última do endereço novo.
  const project = PROJECTS.find(({ slug }) => slug === old)
    ?? PROJECTS.find(({ slug }) => old.split('-').includes(slug.split('-').at(-1) as string))
  return MOVED[old] ?? (project && projectHref(project))
}
