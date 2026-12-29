'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { usePageBrief } from '@/components/shared/PageBriefs'
import { projectWhatsappUrl } from '@/lib/contact'
import { ALSO, DOORS, frontHref } from '@/lib/fronts'

const toItem = ({ id, name }: (typeof DOORS)[number]) => ({ href: frontHref(id), label: name })
const PAGES = [{ href: '/portfolio', label: 'Projetos' }, { href: '/sobre', label: 'Sobre' }]
/* Na barra, as três frentes principais. No menu do celular há espaço para todas. */
const MENU_ITEMS = [...DOORS.map(toItem), ...ALSO.map(toItem), ...PAGES]
const BAR_ITEMS = MENU_ITEMS

const MOBILE_MENU_QUERY = '(max-width: 767px), (hover: none) and (pointer: coarse) and (max-width: 1024px)'
const FOCUSABLE_ELEMENTS = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)

/* O menu não some ao rolar: quem chega sempre vê onde está, para onde pode ir e como chamar no WhatsApp. */
export default function Navbar() {
  const [openPathname, setOpenPathname] = useState<string | null>(null)
  const navigationRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const whatsapp = projectWhatsappUrl(usePageBrief())
  const menuOpen = openPathname === pathname

  // Layouts persist between routes; a menu belongs only to the route that opened it.
  if (openPathname !== null && openPathname !== pathname) {
    setOpenPathname(null)
  }

  useEffect(() => {
    if (!menuOpen) return

    const navigation = navigationRef.current
    const toggle = toggleRef.current
    if (!navigation) return

    const mobileQuery = window.matchMedia(MOBILE_MENU_QUERY)
    const previousOverflow = document.body.style.overflow
    const background = Array.from(navigation.parentElement?.children ?? [])
      .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== navigation)
      .map((element) => ({ element, wasInert: element.inert }))
    const focusableElements = () => Array.from(navigation.querySelectorAll<HTMLElement>(FOCUSABLE_ELEMENTS))
      .filter((element) => element.getClientRects().length > 0)
    const focusMenu = () => menuRef.current?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true })
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpenPathname(null)
        return
      }

      if (event.key !== 'Tab') return
      const elements = focusableElements()
      const first = elements[0]
      const last = elements.at(-1)

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !navigation.contains(event.target)) focusMenu()
    }
    const onBreakpointChange = () => {
      if (!mobileQuery.matches) setOpenPathname(null)
    }

    background.forEach(({ element }) => { element.inert = true })
    document.body.style.overflow = 'hidden'
    focusMenu()
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    mobileQuery.addEventListener('change', onBreakpointChange)

    return () => {
      document.body.style.overflow = previousOverflow
      background.forEach(({ element, wasInert }) => { element.inert = wasInert })
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      mobileQuery.removeEventListener('change', onBreakpointChange)
      if (toggle?.getClientRects().length) toggle.focus({ preventScroll: true })
    }
  }, [menuOpen])

  return (
    <div
      ref={navigationRef}
      className="site-header"
      role={menuOpen ? 'dialog' : undefined}
      aria-modal={menuOpen ? true : undefined}
      aria-label={menuOpen ? 'Menu de navegação' : undefined}
      data-lenis-prevent={menuOpen ? '' : undefined}
    >
      <nav aria-label="Navegação principal" className="site-navbar">
        <Link href="/" className="site-logo" aria-label="ameno.studio, página inicial" onClick={() => setOpenPathname(null)}>
          <Image src="/brand/logo.svg" alt="ameno" width={112} height={36} loading="eager" />
        </Link>

        <div className="site-nav-links">
          {BAR_ITEMS.map(({ href, label }) => {
            const active = isCurrent(pathname, href)
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`nav-link${active ? ' is-active' : ''}`}>
                {label}
              </Link>
            )
          })}
        </div>

        <div className="site-nav-side">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="nav-cta" aria-label="Chamar no WhatsApp (abre em nova aba)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20l1.3-4A8.2 8.2 0 1 1 8.3 19z" />
              <path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1-1.6-2-1.1-.9.8a5 5 0 0 1-2-2l.8-.9-1.1-2z" />
            </svg>
            <span>WhatsApp</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="site-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setOpenPathname((open) => open === pathname ? null : pathname)}
          >
            <span>{menuOpen ? 'Fechar' : 'Menu'}</span>
            <i aria-hidden="true" />
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div ref={menuRef} id="site-mobile-menu" className="site-mobile-menu">
          <div className="site-mobile-menu-links">
            {MENU_ITEMS.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? 'page' : undefined} onClick={() => setOpenPathname(null)}>
                <strong>{label}</strong>
                <em aria-hidden="true">→</em>
              </Link>
            ))}
          </div>
          <div className="site-mobile-menu-footer">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
              Solicitar projeto <span aria-hidden="true">↗</span>
            </a>
            <a className="site-mobile-menu-contact" href="mailto:contato@ameno.studio">
              contato@ameno.studio
            </a>
          </div>
        </div>
      ) : null}
    </div>
  )
}
