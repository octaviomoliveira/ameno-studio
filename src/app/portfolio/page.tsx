import PortfolioCatalogHub from '@/components/portfolio/PortfolioCatalogHub'

export const metadata = {
  title: 'Portfólio — ameno.studio',
  description: 'Projetos de casas, interiores e espaços comerciais, imagens 3D para empreendimentos e biblioteca de modelos interativos.',
}

export default function PortfolioPage() {
  return (
    <div className="portfolio-page">
      <header className="portfolio-header">
        <div className="portfolio-header-grid">
          <h1 className="portfolio-heading">
            Casas, interiores<br />e <em className="font-editorial">espaços comerciais.</em>
          </h1>
          <p className="portfolio-header-lead">
            Projetos assinados pelo estúdio, do primeiro estudo ao detalhamento para a obra. Nas outras abas, imagens para empreendimentos e 29 modelos 3D interativos.
          </p>
        </div>
      </header>
      <PortfolioCatalogHub />
    </div>
  )
}
