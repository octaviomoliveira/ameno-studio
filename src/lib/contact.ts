const whatsappUrl = (message: string) =>
  `https://wa.me/5582988867697?text=${encodeURIComponent(message)}`

export const WHATSAPP_URL = whatsappUrl(
  'Olá Octávio! Vim pelo site ameno.studio e quero conversar sobre um projeto sob medida.',
)

export const WHATSAPP_INSTAGRAM_URL = whatsappUrl(
  'Olá Octávio! Vim pelo seu Instagram e quero conversar sobre um projeto sob medida.',
)
