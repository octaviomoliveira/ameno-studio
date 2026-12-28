'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { usePageBrief } from '@/components/shared/PageBriefs'
import { isBuilt, projectMessage, projectWhatsappUrl, type ProjectBrief } from '@/lib/contact'
import styles from './ContactBrief.module.css'

const QUESTIONS: { name: 'type' | 'work'; legend: string; options: string[] }[] = [
  { name: 'type', legend: 'O que você precisa?', options: ['Casa', 'Interiores', 'Comercial', 'Imagens 3D', 'Modelo 3D'] },
  { name: 'work', legend: 'É obra nova ou reforma?', options: ['Obra nova', 'Reforma', 'Ainda não sei'] },
]

/* Três respostas rápidas que escrevem a mensagem do WhatsApp na frente da pessoa. Nenhuma é obrigatória.
   Na página de uma frente ou de um projeto, a primeira já vem marcada. */
export default function ContactBrief() {
  const pathname = usePathname()
  const [answers, setBrief] = useState<ProjectBrief>({})
  const page = usePageBrief()
  const brief: ProjectBrief = { ...page, ...answers }
  const withQuestions = pathname === '/' || pathname === '/sobre' || pathname.startsWith('/portfolio') || Boolean(page.type)

  return (
    <>
      <h2 className={styles.title}>Vamos conversar</h2>
      {withQuestions && (
        <div className={styles.questions}>
          {QUESTIONS.filter(({ name }) => name === 'type' || isBuilt(brief.type)).map((question) => (
            <fieldset key={question.name}>
              <legend>{question.legend}</legend>
              <div className={styles.options}>
                {question.options.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name={`contato-${question.name}`}
                      checked={brief[question.name] === option}
                      onChange={() => setBrief((current) => ({ ...current, [question.name]: option }))}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <label className={styles.city}>
            <span>Em que cidade?</span>
            <input
              type="text"
              value={brief.city ?? ''}
              maxLength={60}
              autoComplete="off"
              placeholder="Recife"
              onChange={(event) => setBrief((current) => ({ ...current, city: event.target.value }))}
            />
          </label>
        </div>
      )}
      <a href={projectWhatsappUrl(brief)} target="_blank" rel="noopener noreferrer" className={styles.send}>
        <span className="font-editorial">“{projectMessage(brief)}”</span>
        <strong>Enviar no WhatsApp <em aria-hidden="true">→</em></strong>
      </a>
    </>
  )
}
