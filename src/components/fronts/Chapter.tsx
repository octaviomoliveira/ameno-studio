import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { projectWhatsappUrl } from '@/lib/contact'
import { sceneSizes } from '@/lib/cover-sizes'
import type { Front } from '@/lib/fronts'
import styles from './Fronts.module.css'

type Props = {
  front: Front
  heading: 'h1' | 'h2'
  href: string
  arrow: '↓' | '→'
  /** Etiqueta acima do nome, como "A seguir". */
  kicker?: string
  /** Mostra o botão de pedir projeto. */
  contact?: boolean
  children: ReactNode
}

/* Texto à esquerda, cena à direita. A abertura de uma frente e o convite para ela, no fim da frente
   anterior, usam esta mesma composição. */
export function Chapter({ front, heading: Heading, href, arrow, kicker, contact = true, children }: Props) {
  return (
    <>
      <div className={styles.copy}>
        {kicker && <p className={`kicker ${styles.kicker}`}>{kicker}</p>}
        <Heading>{front.name}</Heading>
        <p className={`font-editorial ${styles.line}`}>{front.line}</p>
        <p>{front.text}</p>
        <div className={styles.actions}>
          <Link href={href} className="ameno-button ameno-button--primary">
            {front.action} <span aria-hidden="true">{arrow}</span>
          </Link>
          {contact && (
            <a href={projectWhatsappUrl({ type: front.brief })} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--secondary" data-contact>
              Solicitar projeto <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <div className={styles.scene}>{children}</div>
    </>
  )
}

export function Shot({ shot, preload, silent }: { shot: Front['shots'][number]; preload?: boolean; silent?: boolean }) {
  return (
    <span className={styles.shot} data-shot data-whole={shot.whole}>
      <Image src={shot.src} alt={silent ? '' : shot.alt} fill sizes={shot.whole ? '(max-width: 900px) 100vw, 56vw' : sceneSizes(shot.src)} preload={preload} />
    </span>
  )
}
