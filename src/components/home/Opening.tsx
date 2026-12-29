import Link from 'next/link'
import { WHATSAPP_URL } from '@/lib/contact'
import Flight from './Flight'
import flight from './Flight.module.css'

/*
 * Primeira tela da home: o voo de drone pela cabine, pilotado pela rolagem, com o título por cima.
 * No computador a tela do voo é mais baixa que a janela e "O que eu faço?" já aparece embaixo.
 * `project` é a página do projeto que o drone sobrevoa: sai de projects.ts, não daqui.
 */
export default function Opening({ project }: { project: string }) {
  return (
    <Flight labelledBy="home-title" project={project} home>
      <h1 id="home-title">
        Arquitetura comercial, <em className="font-editorial">casas e interiores.</em>
      </h1>
      <p>Você vê o projeto pronto em 3D antes de começar a obra.</p>
      <div className={flight.actions}>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="ameno-button ameno-button--primary">
          Solicitar projeto <span aria-hidden="true">↗</span>
        </a>
        <Link href="/portfolio" className="ameno-button ameno-button--secondary">
          Ver projetos <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Flight>
  )
}
