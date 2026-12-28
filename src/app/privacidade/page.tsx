import Link from 'next/link'
import { CookieButton } from '@/components/analytics/SiteAnalytics'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Política de Privacidade · ameno.studio',
  description: 'Como o ameno.studio coleta, utiliza e protege os seus dados pessoais, de acordo com a LGPD (Lei nº 13.709/2018).',
  path: '/privacidade',
  cover: 'home',
})

const COMPANY_CNPJ = process.env.NEXT_PUBLIC_COMPANY_CNPJ?.trim() || '54.457.188/0001-20'

export default function PrivacidadePage() {
  return (
    <div className="legal-page">
      <div className="legal-container">
        <header className="legal-header">
          <h1 className="legal-title">Política de Privacidade</h1>
          <p className="legal-lead">
            Esta página explica, em português claro e sem juridiquês, quais dados o{' '}
            <strong>ameno.studio</strong> coleta, por que coletamos, com quem compartilhamos e como
            você pode pedir acesso, correção ou exclusão a qualquer momento.
          </p>
          <div className="legal-meta-bar">
            <span>Última atualização: dezembro de 2026</span>
            <span>Controlador: Octávio Oliveira, ameno.studio</span>
            <span>Contato: contato@ameno.studio</span>
          </div>
        </header>

        <div className="legal-content">
          <section className="legal-section">
            <h2>1. Quem é o responsável pelos seus dados</h2>
            <p>
              O responsável (controlador) pelo tratamento dos dados pessoais coletados neste site é:
            </p>
            <ul className="legal-list">
              <li>
                <strong>Responsável / Estúdio:</strong> Octávio Oliveira, ameno.studio
              </li>
              {COMPANY_CNPJ ? (
                <li>
                  <strong>CNPJ:</strong> {COMPANY_CNPJ}
                </li>
              ) : null}
              <li>
                <strong>Localização:</strong> Recife, PE, Brasil
              </li>
              <li>
                <strong>E-mail direto do encarregado (DPO):</strong>{' '}
                <a href="mailto:contato@ameno.studio">contato@ameno.studio</a>
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>2. Quais dados coletamos</h2>
            <p>
              Coletamos apenas o mínimo necessário para responder aos seus pedidos
              e melhorar o funcionamento do site:
            </p>
            <ul className="legal-list">
              <li>
                <strong>Contato direto (e-mail e redes):</strong> nome, e-mail, telefone (se você
                informar) e a mensagem enviada quando você entra em contato para orçamentos de
                arquitetura, interiores ou imagens 3D.
              </li>
              <li>
                <strong>Dados de navegação e anúncios, só se você aceitar os cookies:</strong>{' '}
                páginas visitadas, tipo de aparelho, origem do acesso e cliques em botões de
                contato (Google Analytics e Pixel da Meta).
              </li>
            </ul>
          </section>

          <section className="legal-section" id="cookies">
            <h2>3. Cookies</h2>
            <p>
              O site funciona sem cookies de medição. Os do Google Analytics e do Pixel da Meta só
              entram depois que você toca em &ldquo;Aceitar&rdquo;. Se recusar, nada é medido e os
              que já existirem são apagados.
            </p>
            <p>
              <CookieButton>Mudar minha escolha</CookieButton>
            </p>
          </section>

          <section className="legal-section">
            <h2>4. Para que usamos esses dados</h2>
            <ul className="legal-list">
              <li>
                <strong>Responder ao seu contato:</strong> enviar propostas comerciais, tirar
                dúvidas técnicas e acompanhar projetos de arquitetura e visualização 3D.
              </li>
              <li>
                <strong>Medir visitas e campanhas:</strong> entender quais páginas ajudam mais os
                visitantes e medir o resultado de anúncios no Instagram, Facebook e Google.
              </li>
              <li>
                <strong>Obrigações legais:</strong> cumprir obrigações fiscais e legais brasileiras.
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>5. Com quem compartilhamos os dados</h2>
            <p>
              Não vendemos nem alugamos seus dados. Compartilhamos apenas as informações estritamente
              necessárias com as ferramentas abaixo. Google e Meta só recebem dados se você aceitar
              os cookies:
            </p>
            <ul className="legal-list">
              <li>
                <strong>Google (Google Analytics 4):</strong> recebe dados estatísticos de visitação
                e cliques para sabermos como o site está sendo usado.
              </li>
              <li>
                <strong>Meta (Pixel da Meta, usado no Facebook e no Instagram):</strong> identifica visitas e
                ações de contato para medir e otimizar anúncios do estúdio.
              </li>
              <li>
                <strong>Vercel:</strong> infraestrutura de hospedagem que entrega as páginas do site
                com conexão segura (HTTPS).
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>6. Por quanto tempo guardamos seus dados</h2>
            <ul className="legal-list">
              <li>
                <strong>Registros de projetos contratados:</strong> pelo prazo exigido pela legislação
                fiscal e pelo Código de Defesa do Consumidor (em regra, 5 anos).
              </li>
              <li>
                <strong>Mensagens de contato e orçamento:</strong> pelo tempo necessário para
                atender sua solicitação e manter o histórico comercial, ou até você pedir a
                exclusão.
              </li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>7. Seus direitos pela LGPD (acesso, correção e exclusão)</h2>
            <p>
              Pela Lei Geral de Proteção de Dados (Art. 18 da LGPD), você pode a qualquer momento:
            </p>
            <ul className="legal-list">
              <li>Confirmar se temos algum dado seu e pedir uma cópia;</li>
              <li>Corrigir dados incompletos, inexatos ou desatualizados;</li>
              <li>
                Pedir a exclusão dos seus dados pessoais (respeitados os prazos
                legais de guarda de notas e transações financeiras);
              </li>
              <li>Revogar o consentimento ou tirar dúvidas sobre o uso das suas informações.</li>
            </ul>
            <p>
              Para fazer qualquer um desses pedidos, basta mandar um e-mail para{' '}
              <a href="mailto:contato@ameno.studio">contato@ameno.studio</a> com o assunto{' '}
              <strong>&ldquo;Privacidade / LGPD&rdquo;</strong>. Respondemos o mais rápido possível,
              dentro do prazo legal.
            </p>
          </section>
        </div>

        <footer className="legal-footer-nav">
          <Link href="/" className="ameno-button ameno-button--secondary">
            ← Voltar ao início
          </Link>
          <Link href="/termos" className="ameno-button ameno-button--secondary">
            Ver Termos de Uso →
          </Link>
        </footer>
      </div>
    </div>
  )
}
