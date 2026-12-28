const whatsappUrl = (message: string) =>
  `https://wa.me/5582988867697?text=${encodeURIComponent(message)}`

export const WHATSAPP_URL = whatsappUrl(
  'Olá Octávio! Vim pelo site ameno.studio e quero conversar sobre um projeto sob medida.',
)

export const WHATSAPP_INSTAGRAM_URL = whatsappUrl(
  'Olá Octávio! Vim pelo seu Instagram e quero conversar sobre um projeto sob medida.',
)

/** `seen` é o projeto que a pessoa estava vendo quando chamou. */
export type ProjectBrief = { type?: string; work?: string; city?: string; seen?: string }

const TYPE_TEXT: Record<string, string> = {
  Comercial: 'um projeto comercial',
  Casa: 'o projeto de uma casa',
  Interiores: 'um projeto de interiores',
  'Imagens 3D': 'imagens 3D de um empreendimento',
  'Modelo 3D': 'o modelo 3D de um produto',
}
const WORK_TEXT: Record<string, string> = {
  'Obra nova': 'É obra nova.',
  Reforma: 'É uma reforma.',
}

/** Imagens e modelos 3D não têm obra: a pergunta sobre reforma não se aplica. */
export const isBuilt = (type = '') => type !== 'Imagens 3D' && type !== 'Modelo 3D'

/** A mensagem com o que a pessoa viu e respondeu; o que ficou em branco não entra. */
export const projectMessage = ({ type = '', work = '', city = '', seen }: ProjectBrief) => [
  `Olá Octávio! ${seen ? `Vi o projeto ${seen} no` : 'Vim pelo'} site ameno.studio e quero conversar sobre ${TYPE_TEXT[type] ?? 'um projeto'}.`,
  isBuilt(type) && WORK_TEXT[work],
  city.trim() && `Fica em ${city.trim()}.`,
].filter(Boolean).join(' ')

export const projectWhatsappUrl = (brief: ProjectBrief) => whatsappUrl(projectMessage(brief))

export const PLANTA_BRIEF: ProjectBrief = { type: 'Casa', seen: 'Casa de 65 m²' }
