import Link from 'next/link'
import { CookieButton } from '@/components/analytics/SiteAnalytics'
import ContactBrief from '@/components/layout/ContactBrief'
import HalftoneWordmark from '@/components/layout/HalftoneWordmark'

const CONTACT_EMAIL = 'contato@ameno.studio'
const COMPANY_CNPJ = process.env.NEXT_PUBLIC_COMPANY_CNPJ?.trim() || '54.457.188/0001-20'

export default function Footer() {
  return (
    <footer id="contato" className="site-footer">
      <div className="site-footer-contact">
        <ContactBrief />
      </div>

      <div className="site-footer-bottom">
        <div className="site-footer-identity">
          <span>ameno.studio · Octávio Oliveira</span>
          <small>
            © {new Date().getFullYear()} Octávio Oliveira · Recife, PE
          </small>
          {COMPANY_CNPJ && <small className="site-footer-cnpj">CNPJ {COMPANY_CNPJ}</small>}
        </div>

        <a href={`mailto:${CONTACT_EMAIL}`} className="site-footer-email">
          {CONTACT_EMAIL}
        </a>

        <nav className="site-footer-legal" aria-label="Links institucionais e legais">
          <Link href="/portfolio">Todos os projetos</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos</Link>
          <CookieButton />
        </nav>

        <div className="site-footer-social" role="group" aria-label="Redes sociais">
          <a href="https://www.instagram.com/arq.octaviooliveira/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.linkedin.com/in/octavio-m-oliveira/" target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>

      <HalftoneWordmark />
    </footer>
  )
}
