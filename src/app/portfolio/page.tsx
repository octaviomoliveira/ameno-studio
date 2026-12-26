import PortfolioCatalogHub from '@/components/portfolio/PortfolioCatalogHub'

export const metadata = {
  title: 'Projetos — ameno.studio',
  description: 'Projetos automotivos, comerciais, casas e interiores, imagens 3D para empreendimentos e biblioteca de modelos interativos.',
}

export default function PortfolioPage() {
  return (
    <div className="portfolio-page">
      <header className="portfolio-header">
        <div className="portfolio-header-grid">
          <h1 className="portfolio-heading">
            Projetos
          </h1>
        </div>
      </header>
      <PortfolioCatalogHub />
    </div>
  )
}
