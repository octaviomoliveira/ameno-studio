import type { Metadata, Viewport } from 'next'
import { Space_Grotesk, IBM_Plex_Mono, Instrument_Serif } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Cursor from '@/components/layout/Cursor'
import LenisProvider from '@/components/layout/LenisProvider'
import { PageBriefs } from '@/components/shared/PageBriefs'
import SiteIntro from '@/components/intro/SiteIntro'
import SiteAnalytics from '@/components/analytics/SiteAnalytics'
import { PLANTA_BRIEF } from '@/lib/contact'
import { FRONTS, frontById, frontHref } from '@/lib/fronts'
import { PROJECTS, projectHref } from '@/lib/projects'
import { HOME, pageMetadata } from '@/lib/seo'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
  preload: true,
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
  preload: true,
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
  preload: true,
})

export const metadata: Metadata = {
  title: HOME.title,
  description: HOME.description,
  metadataBase: new URL('https://ameno.studio'),
  openGraph: pageMetadata(HOME).openGraph,
  // Título, texto e imagem do cartão vêm do openGraph de cada página.
  twitter: { card: 'summary_large_image' },
  verification: {
    google: '3L2dpjFAo1732HJ8msVci27vBDk2noUtTMOOB0B22Lk',
  },
}

/* A barra do navegador no celular acompanha o papel do site. */
export const viewport: Viewport = { themeColor: '#e8e8e0' }

const PROFILES = ['https://www.instagram.com/arq.octaviooliveira/', 'https://www.linkedin.com/in/octavio-m-oliveira/']

/* Ficha do estúdio para o Google. Os serviços vêm das frentes do site. */
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': 'https://ameno.studio/#organization',
  name: 'ameno.studio',
  url: 'https://ameno.studio',
  logo: 'https://ameno.studio/brand/logo.png',
  image: 'https://ameno.studio/og/home.jpg',
  description: HOME.description,
  email: 'contato@ameno.studio',
  telephone: '+55 82 98886-7697',
  taxID: '54.457.188/0001-20',
  address: { '@type': 'PostalAddress', addressLocality: 'Recife', addressRegion: 'PE', addressCountry: 'BR' },
  areaServed: [{ '@type': 'City', name: 'Recife' }, { '@type': 'Country', name: 'Brasil' }],
  founder: { '@type': 'Person', name: 'Octávio Oliveira', jobTitle: 'Arquiteto e Urbanista', url: 'https://ameno.studio/sobre', sameAs: PROFILES },
  sameAs: PROFILES,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'O que o estúdio faz',
    itemListElement: FRONTS.map(({ id, name, text }) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name, description: text, url: `https://ameno.studio${frontHref(id)}` },
    })),
  },
}

// O assunto da conversa no WhatsApp em cada página: a frente ou o projeto que a pessoa está vendo.
const briefOf = (project: (typeof PROJECTS)[number]) => ({ type: frontById(project.fronts[0]).brief, seen: project.title })
const pageBriefs = Object.fromEntries([
  ...FRONTS.map(({ id, brief }) => [frontHref(id), { type: brief }]),
  ...PROJECTS.map((project) => [projectHref(project), briefOf(project)]),
  ['/planta', PLANTA_BRIEF],
])

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} ${instrumentSerif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <SiteAnalytics />
        <SiteIntro />
        <div id="site-shell">
          <a href="#main-content" className="skip-link">Pular para o conteúdo</a>
          <LenisProvider>
            <PageBriefs briefs={pageBriefs}>
              <Cursor />
              <Navbar />
              <main id="main-content" tabIndex={-1} data-page="dark">{children}</main>
              <Footer />
            </PageBriefs>
          </LenisProvider>
        </div>
      </body>
    </html>
  )
}
