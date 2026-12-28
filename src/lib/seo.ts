import type { Metadata } from 'next'

type Page = { title: string; description: string; path: string; /** Nome da capa do link, em public/og. */ cover: string }

export const HOME: Page = {
  title: 'Arquiteto em Recife: lojas, casas e interiores · ameno.studio',
  description: 'Projetos de arquitetura para lojas, casas e interiores, em Recife e online. Você vê tudo em 3D antes da obra.',
  path: '/',
  cover: 'home',
}

/** Como a página aparece no Google e quando alguém manda o link.
    O Next troca o bloco openGraph inteiro em cada página, então ele sai sempre completo daqui. */
export const pageMetadata = ({ title, description, path, cover }: Page): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title,
    description,
    url: path,
    siteName: 'ameno.studio',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: `/og/${cover}.jpg`, width: 1200, height: 630, alt: title }],
  },
})
