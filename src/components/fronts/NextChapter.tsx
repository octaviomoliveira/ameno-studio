import { frontHref, type Front } from '@/lib/fronts'
import { Chapter, Shot } from './Chapter'
import styles from './Fronts.module.css'

/* Depois do último projeto, o próximo tópico aparece como convite, com a mesma composição da abertura dele.
   A pessoa só muda de página se clicar: a rolagem não leva ninguém embora. */
export default function NextChapter({ next }: { next: Front }) {
  return (
    <section className={styles.next} aria-label={`A seguir: ${next.name}`}>
      <div className={styles.opening}>
        <Chapter front={next} heading="h2" href={frontHref(next.id)} arrow="→" kicker="A seguir" contact={false}>
          <Shot shot={next.shots[1]} silent />
        </Chapter>
      </div>
    </section>
  )
}
