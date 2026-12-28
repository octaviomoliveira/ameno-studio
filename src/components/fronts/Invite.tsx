import { isBuilt, projectWhatsappUrl } from '@/lib/contact'
import type { Front } from '@/lib/fronts'
import { STEPS } from '@/lib/steps'
import styles from './Fronts.module.css'

/* Convite depois do último projeto da frente, antes do próximo tópico: quem gostou já conversa daqui. */
export default function Invite({ front }: { front: Front }) {
  return (
    <section className={styles.invite} aria-labelledby="convite-title">
      <div>
        <h2 id="convite-title">{front.invite}</h2>
        <p>Atendimento em Recife e online.</p>
        <a href={projectWhatsappUrl({ type: front.brief })} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary" data-whatsapp-area>
          Conversar no WhatsApp <span aria-hidden="true">↗</span>
        </a>
      </div>
      {isBuilt(front.brief) && (
        <ol>
          {STEPS.map(({ title, text }, index) => (
            <li key={title}>
              <span className="font-editorial" aria-hidden="true">{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
