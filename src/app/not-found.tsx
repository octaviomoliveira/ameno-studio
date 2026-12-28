import type { Metadata } from 'next'
import Link from 'next/link'
import styles from './not-found.module.css'

export const metadata: Metadata = {
  title: 'Página não encontrada · ameno.studio',
}

export default function NotFound() {
  return (
    <section className={styles.page}>
      <h1>Essa parede <em className="font-editorial">não tem porta.</em></h1>
      <p>A página que você procurou não existe ou mudou de lugar.</p>
      <div className={styles.actions}>
        <Link href="/portfolio" className="ameno-button ameno-button--primary">Ver projetos <span aria-hidden="true">→</span></Link>
        <Link href="/" className="ameno-button ameno-button--secondary">Ir para o início</Link>
      </div>
    </section>
  )
}
