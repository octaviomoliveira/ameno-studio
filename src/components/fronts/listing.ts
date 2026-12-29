import type { FrontId } from '@/lib/projects'

/** De onde a pessoa abriu um projeto: a página de uma frente, Projetos ou a lista da home. */
export type Listing = FrontId | 'projetos' | 'inicio'

const KEY = 'ameno-lista'

/* Sem armazenamento no navegador, o botão de voltar leva à frente principal do projeto. */
export const rememberListing = (listing: Listing) => {
  try { sessionStorage.setItem(KEY, listing) } catch { /* segue sem guardar */ }
}

export const readListing = () => {
  try { return sessionStorage.getItem(KEY) } catch { return null }
}
