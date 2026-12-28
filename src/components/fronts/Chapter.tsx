import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { projectWhatsappUrl } from '@/lib/contact'
import { sceneSizes } from '@/lib/cover-sizes'
import type { Front } from '@/lib/fronts'
import styles from './Fronts.module.css'

type Props = { front: Front; heading: 'h1' | 'h2'; href: string; arrow: '↓' | '→'; children: ReactNode }

/* Texto à esquerda, cena à direita. O fim de uma frente e a abertura da próxima usam esta mesma
   composição, para a troca de página não aparecer. */
export function Chapter({ front, heading: Heading, href, arrow, children }: Props) {
  return (
    <>
      <div className={styles.copy}>
        <Heading>{front.name}</Heading>
        <p className={`font-editorial ${styles.line}`}>{front.line}</p>
        <p>{front.text}</p>
        <div className={styles.actions}>
          <Link href={href} className="ameno-button ameno-button--primary">
            {front.action} <span aria-hidden="true">{arrow}</span>
          </Link>
          <a href={projectWhatsappUrl({ type: front.brief })} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--secondary" data-whatsapp-area>
            Solicitar projeto <span aria-hidden="true">↗</span>
          </a>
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
