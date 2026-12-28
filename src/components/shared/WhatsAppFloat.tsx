'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { projectWhatsappUrl } from '@/lib/contact'
import { usePageBrief } from './PageBriefs'

export default function WhatsAppFloat() {
  const pathname = usePathname()
  const brief = usePageBrief()
  const [hidden, setHidden] = useState(false)

  // Some enquanto outro botão de WhatsApp ou o rodapé já está na tela.
  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target)
        else visible.delete(target)
      })
      setHidden(visible.size > 0)
    })
    document.querySelectorAll('[data-whatsapp-area], .site-footer').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [pathname])

  return (
    <aside aria-label="Contato rápido">
      <a
        href={projectWhatsappUrl(brief)}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        data-hidden={hidden}
        aria-label="Solicitar projeto pelo WhatsApp (abre em nova aba)"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20l1.3-4A8.2 8.2 0 1 1 8.3 19z" />
          <path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1-1.6-2-1.1-.9.8a5 5 0 0 1-2-2l.8-.9-1.1-2z" />
        </svg>
        <span className="float-label"><span>WhatsApp</span></span>
      </a>
    </aside>
  )
}
