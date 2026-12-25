import { WHATSAPP_URL } from '@/lib/contact'

export default function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Solicitar projeto pelo WhatsApp (abre em nova aba)"
    >
      <i aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  )
}
