'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, type ReactNode } from 'react'
import type { ProjectBrief } from '@/lib/contact'

const Briefs = createContext<Record<string, ProjectBrief>>({})

/* O que cada página mostra, para a conversa no WhatsApp já começar no assunto. A lista vem do layout,
   que lê os projetos no servidor: assim ela não pesa no navegador. */
export function PageBriefs({ briefs, children }: { briefs: Record<string, ProjectBrief>; children: ReactNode }) {
  return <Briefs value={briefs}>{children}</Briefs>
}

export const usePageBrief = (): ProjectBrief => useContext(Briefs)[usePathname()] ?? {}
