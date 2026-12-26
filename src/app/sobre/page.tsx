import Image from 'next/image'
import StudioMethod from '@/components/home/StudioMethod'
import { WHATSAPP_URL } from '@/lib/contact'
import styles from './page.module.css'

export const metadata = {
  title: 'Sobre — ameno.studio',
  description: 'Octávio Oliveira, arquiteto em Recife. Projetos comerciais, automotivos, casas e interiores, com visualização 3D antes da obra.',
}

export default function SobrePage() {
  return (
    <div className={styles.page}>
      <section className={styles.intro} aria-labelledby="about-title">
        <div className={`page-topline ${styles.topline}`}>
          <p>SOBRE / AMENO.STUDIO</p>
          <p>RECIFE, BRASIL</p>
        </div>
        <div className={styles.hero}>
          <div className={styles.heading}>
            <p className={styles.label}>Estúdio independente · Recife, Brasil</p>
            <h1 id="about-title" className={styles.title}>
              <span>Arquitetura e interiores</span>
              <span><em className="font-editorial">sob medida.</em></span>
            </h1>
          </div>
          <figure className={styles.portrait}>
            <div className={styles.portraitFrame}>
              <Image
                src="/about/octavio-oliveira.webp"
                alt="Retrato de Octávio Oliveira"
                fill
                sizes="(max-width: 760px) calc(100vw - 2.5rem), (max-width: 1440px) 36vw, 480px"
                loading="eager"
                className={styles.portraitImage}
              />
            </div>
            <figcaption>
              <span>Octávio Oliveira</span>
              <span>Recife / Brasil</span>
            </figcaption>
          </figure>
          <div className={styles.introduction}>
            <p>Eu sou Octávio Oliveira, arquiteto em Recife. No ameno.studio, projeto espaços comerciais, estúdios automotivos, casas e interiores.</p>
            <p>Você vê o projeto em 3D antes da obra e decide layout, materiais e iluminação com clareza. O estúdio também faz vídeos automotivos, imagens para empreendimentos e modelos 3D.</p>
          </div>
        </div>
      </section>
      <section className={styles.story} aria-labelledby="about-approach">
        <div className={styles.storyRail}>
          <p className={styles.label}>Arquitetura · Interiores · Visualização 3D</p>
          <div className={styles.disciplines} role="group" aria-label="Áreas de atuação">
            <span>Arquitetura</span><span>Interiores</span><span>Visualização 3D</span><span>BIM</span><span>Plugins</span>
          </div>
        </div>
        <div className={styles.storyContent}>
          <h2 id="about-approach" className={styles.statement}>Visualizar é uma forma de pensar.</h2>
          <p className={styles.statementCopy}>Para mim, visualizar não é apenas apresentar um projeto pronto. É uma forma de pensar: testar atmosferas, perceber relações, antecipar decisões e comunicar com precisão aquilo que ainda não existe.</p>
          <div className={styles.bodyCopy}>
            <p>A mesma inquietação que conduz os projetos também dá origem aos plugins. Quando uma tarefa consome tempo demais ou interrompe o raciocínio, procuro convertê-la em uma ferramenta simples, direta e útil para quem trabalha criando.</p>
            <p>A partir de Recife, colaboro com pessoas, escritórios e empresas que procuram unir intenção, técnica e uma imagem capaz de contar a história certa.</p>
          </div>
          <div className={styles.storyGallery} aria-label="Registros de projetos e processos do estúdio">
            <figure className={styles.storyFigure}>
              <div className={styles.storyFigureMedia}>
                <Image
                  src="/projects/autorais/rafael-dayane/abertura-mobile.webp"
                  alt="Sala integrada com painel de nogueira e marcenaria verde sálvia"
                  fill
                  sizes="(max-width: 760px) 100vw, 32vw"
                  className={styles.portraitImage}
                />
              </div>
              <figcaption>Sala integrada · Interiores residenciais</figcaption>
            </figure>
            <figure className={styles.storyFigure}>
              <div className={styles.storyFigureMedia}>
                <Image
                  src="/projects/autorais/delicias-da-ana/atendimento-01.webp"
                  alt="Salão de atendimento — Delícias da Ana"
                  fill
                  sizes="(max-width: 760px) 100vw, 32vw"
                  className={styles.portraitImage}
                />
              </div>
              <figcaption>Delícias da Ana · Reforma comercial</figcaption>
            </figure>
          </div>
          <div className={styles.contact}>
            <p className={styles.label}>Vamos conversar sobre o seu projeto</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Solicitar projeto no WhatsApp <span aria-hidden="true">↗</span></a>
            <a href="mailto:contato@ameno.studio">contato@ameno.studio <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
      <div className={styles.method}><StudioMethod /></div>
    </div>
  )
}
