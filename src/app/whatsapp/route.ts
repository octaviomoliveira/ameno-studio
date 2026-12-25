import { WHATSAPP_INSTAGRAM_URL } from '@/lib/contact'

// Link curto da bio do Instagram: ameno.studio/whatsapp
export function GET() {
  return new Response(null, {
    status: 307,
    headers: { Location: WHATSAPP_INSTAGRAM_URL, 'X-Robots-Tag': 'noindex' },
  })
}
