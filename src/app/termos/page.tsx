import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Termos de Uso · ameno.studio',
  description: 'Condições de uso do site ameno.studio, contratação de projetos, propriedade das imagens e contato.',
  path: '/termos',
  cover: 'home',
})

const COMPANY_CNPJ = process.env.NEXT_PUBLIC_COMPANY_CNPJ?.trim() || '54.457.188/0001-20'

export default function TermosPage() {
  return (
    <div className="legal-page">
      <div className="legal-container">
        <header className="legal-header">
          <h1 className="legal-title">Termos de Uso</h1>
          <p className="legal-lead">
            Estes termos explicam de forma direta o que o <strong>ameno.studio</strong> oferece,
            como um projeto é contratado e de quem são as imagens mostradas aqui.
          </p>
          <div className="legal-meta-bar">
            <span>Última atualização: 2026</span>
            <span>Responsável: Octávio Oliveira, ameno.studio</span>
            <span>Recife, PE · contato@ameno.studio</span>
          </div>
        </header>

        <div className="legal-content">
          <section className="legal-section">
            <h2>1. Quem somos e o que o site oferece</h2>
            <p>
              O <strong>ameno.studio</strong> é o estúdio de arquitetura, visualização 3D (ArchViz) e
              modelagem 3D conduzido por{' '}
              <strong>Octávio Oliveira</strong>, sediado em <strong>Recife, PE, Brasil</strong>
              {COMPANY_CNPJ ? ` (CNPJ ${COMPANY_CNPJ})` : ''}.
            </p>
            <p>Por meio deste site disponibilizamos:</p>
            <ul className="legal-list">
              <li>
                <strong>Portfólio autoral e técnico:</strong> apresentação de projetos de
                arquitetura, imagens de visualização arquitetônica (ArchViz) e acervo interativo de
                modelagem 3D;
              </li>
              <li>
                <strong>Canais de contato direto:</strong> solicitação de propostas para projetos de
                arquitetura, visualização e modelagem sob demanda.
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>2. Serviços de Arquitetura, ArchViz e Modelagem 3D</h2>
            <p>
              Para projetos de arquitetura, imagens de lançamento imobiliário (ArchViz) ou modelagem
              3D sob encomenda, os prazos de entrega, etapas de revisão, valores e condições de
              pagamento são combinados individualmente em proposta comercial ou contrato específico
              aprovado por ambas as partes.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Propriedade intelectual</h2>
            <p>
              Todas as imagens, projetos arquitetônicos, vídeos interativos, modelos 3D (.GLB),
              textos, marcas e códigos-fonte exibidos no <strong>ameno.studio</strong> são de
              propriedade autoral de Octávio Oliveira / ameno.studio ou de seus respectivos clientes
              parceiros, sendo proibida a reprodução comercial sem autorização prévia por escrito.
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Contato e foro</h2>
            <p>
              Qualquer dúvida ou solicitação comercial é atendida pelo e-mail{' '}
              <a href="mailto:contato@ameno.studio">contato@ameno.studio</a>.
            </p>
            <p>
              Fica eleito o foro da Comarca de <strong>Recife, Estado de Pernambuco</strong>, para
              resolver eventuais dúvidas oriundas destes Termos, sem prejuízo do foro de domicílio
              do consumidor garantido pelo Código de Defesa do Consumidor.
            </p>
          </section>
        </div>

        <footer className="legal-footer-nav">
          <Link href="/" className="ameno-button ameno-button--secondary">
            ← Voltar ao início
          </Link>
          <Link href="/privacidade" className="ameno-button ameno-button--secondary">
            Ver Política de Privacidade →
          </Link>
        </footer>
      </div>
    </div>
  )
}
