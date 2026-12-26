import Link from 'next/link'
import HalftoneWordmark from '@/components/layout/HalftoneWordmark'
import { WHATSAPP_URL } from '@/lib/contact'

const CONTACT_EMAIL = 'contato@ameno.studio'
const COMPANY_CNPJ = process.env.NEXT_PUBLIC_COMPANY_CNPJ?.trim() || '54.457.188/0001-20'

export default function Footer() {
  return (
    <footer id="contato" className="site-footer">
      <div className="site-footer-contact">
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <span>Tem um projeto em mente?</span>
          <strong>Vamos conversar <em aria-hidden="true">→</em></strong>
        </a>
      </div>

      <div className="site-footer-bottom">
        <div className="site-footer-identity">
          <span>AMENO.STUDIO · OCTÁVIO OLIVEIRA</span>
          <small>
            © {new Date().getFullYear()} Octávio Oliveira · Recife, PE — Brasil
            {COMPANY_CNPJ ? ` · CNPJ ${COMPANY_CNPJ}` : ''}
          </small>
        </div>

        <a href={`mailto:${CONTACT_EMAIL}`} className="site-footer-email">
          {CONTACT_EMAIL}
        </a>

        <nav className="site-footer-legal" aria-label="Links institucionais e legais">
          <Link href="/plugins">Plugin para 3ds Max</Link>
          <Link href="/conta">Minha conta</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos</Link>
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
