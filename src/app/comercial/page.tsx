import FrontPage, { frontMetadata } from '@/components/fronts/FrontPage'
import styles from '@/components/fronts/Fronts.module.css'
import BeforeAfter from '@/components/home/BeforeAfter'

export const metadata = frontMetadata('comercial')

export default function Page() {
  return (
    <FrontPage id="comercial">
      <section aria-labelledby="antes-title">
        <div className={styles.compare}>
          <div>
            <h2 id="antes-title">Do ponto vazio ao projeto</h2>
            <p>Arraste a linha para ver o antes e o projeto da lanchonete Delícias da Ana.</p>
          </div>
          <BeforeAfter />
        </div>
      </section>
    </FrontPage>
  )
}
