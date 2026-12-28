'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { startTracking, stopTracking, trackAction, trackPage } from '@/lib/tracking'

/* A cabine e o tour leem esta mesma chave: public/experiences/medicao.js. */
const COOKIE_CONSENT_KEY = 'ameno_cookie_consent'
const COOKIE_CONSENT_EVENT = 'ameno:cookie-consent-change'
const COOKIE_ASK_EVENT = 'ameno:cookies'
const FIRST_MOVES = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const

/** 'unknown' só existe até o navegador dizer o que a pessoa já escolheu. */
type ConsentStatus = 'unknown' | 'pending' | 'accepted' | 'rejected'

/** Vale só para esta visita, quando o navegador não deixa guardar a escolha. */
let unsaved: 'accepted' | 'rejected' | undefined

function subscribeConsent(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(COOKIE_CONSENT_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(COOKIE_CONSENT_EVENT, callback)
  }
}

function getConsentSnapshot(): ConsentStatus {
  try {
    const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY)
    if (saved === 'accepted' || saved === 'rejected') return saved
  } catch {
    // localStorage indisponível
  }
  return unsaved ?? 'pending'
}

const getConsentServerSnapshot = (): ConsentStatus => 'unknown'

function saveConsent(choice: 'accepted' | 'rejected') {
  unsaved = choice
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice)
  } catch {
    // localStorage indisponível
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT))
}

/* Nada é medido antes do "Aceitar". A pergunta só aparece depois que a pessoa começa a usar a página. */
export default function SiteAnalytics() {
  const pathname = usePathname()
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getConsentServerSnapshot)
  const accepted = consent === 'accepted'
  const [open, setOpen] = useState(false)
  const trackedPath = useRef<string | null>(null)
  const bannerRef = useRef<HTMLElement>(null)
  const openerRef = useRef<Element | null>(null)

  useEffect(() => {
    if (accepted) startTracking()
    else if (consent !== 'unknown') stopTracking()
  }, [accepted, consent])

  // A primeira página já entra na abertura da fila; daqui em diante, uma visita a cada troca de página.
  useEffect(() => {
    if (!accepted) return
    if (trackedPath.current !== null && trackedPath.current !== pathname) trackPage()
    trackedPath.current = pathname
  }, [accepted, pathname])

  // Delegação global para eventos de conversão (Contact)
  useEffect(() => {
    if (!accepted) return
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('a[href^="mailto:"], a[href*="wa.me"], a[href*="whatsapp.com"]')) {
        trackAction('Contact', 'generate_lead', { event_category: 'contact' })
      }
    }

    document.addEventListener('click', onClick, { passive: true })
    return () => document.removeEventListener('click', onClick)
  }, [accepted])

  useEffect(() => {
    if (consent !== 'pending') return
    let timer: ReturnType<typeof setTimeout> | undefined
    const wait = () => { timer ??= setTimeout(() => setOpen(true), 1200) }
    FIRST_MOVES.forEach((move) => window.addEventListener(move, wait, { passive: true }))
    return () => {
      clearTimeout(timer)
      FIRST_MOVES.forEach((move) => window.removeEventListener(move, wait))
    }
  }, [consent])

  // O botão "Cookies" abre a pergunta de novo, para quem quer mudar de ideia.
  useEffect(() => {
    const ask = () => {
      openerRef.current = document.activeElement
      setOpen(true)
      requestAnimationFrame(() => bannerRef.current?.focus())
    }
    window.addEventListener(COOKIE_ASK_EVENT, ask)
    return () => window.removeEventListener(COOKIE_ASK_EVENT, ask)
  }, [])

  const choose = (choice: 'accepted' | 'rejected') => {
    saveConsent(choice)
    setOpen(false)
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus()
    openerRef.current = null
  }

  if (!open) return null

  return (
    <aside ref={bannerRef} className="cookie-consent-banner" role="region" aria-label="Aviso de cookies" tabIndex={-1}>
      <p>
        Podemos usar cookies do Google e da Meta para medir visitas e anúncios?{' '}
        <Link href="/privacidade#cookies">Saiba mais</Link>
      </p>
      <div>
        <button type="button" onClick={() => choose('rejected')}>Recusar</button>
        <button type="button" onClick={() => choose('accepted')}>Aceitar</button>
      </div>
    </aside>
  )
}

export function CookieButton({ children = 'Cookies' }: { children?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(COOKIE_ASK_EVENT))}>
      {children}
    </button>
  )
}
