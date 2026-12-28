/*
 * Google Analytics e Pixel da Meta.
 * Os eventos entram numa fila assim que a página abre. Os arquivos, que são pesados, só baixam com a
 * página parada, para não travar a abertura no celular. Quem recusa não baixa nem envia nada.
 */
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || '2876378722756045'
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || 'G-414SSY6B7V'

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  push: Pixel
  loaded: boolean
  version: string
}

declare global {
  interface Window {
    fbq?: Pixel
    _fbq?: Pixel
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
    [key: string]: unknown
  }
}

let loaded = false
let waiting: ReturnType<typeof setInterval> | undefined

/* As filas oficiais dos dois serviços. Elas exigem o objeto `arguments`, não uma lista comum. */
function openQueues() {
  if (!window.fbq) {
    const pixel = function () {
      // eslint-disable-next-line prefer-rest-params
      if (pixel.callMethod) pixel.callMethod(...(arguments as unknown as unknown[]))
      // eslint-disable-next-line prefer-rest-params
      else pixel.queue.push(arguments)
    } as Pixel
    pixel.push = pixel
    pixel.loaded = true
    pixel.version = '2.0'
    pixel.queue = []
    window.fbq = pixel
    window._fbq ??= pixel
    pixel('init', META_PIXEL_ID)
    pixel('track', 'PageView')
  }
  if (!window.gtag) {
    const layer = (window.dataLayer ??= [])
    window.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: true })
  }
}

function stopWaiting() {
  clearInterval(waiting)
  waiting = undefined
}

function loadFiles() {
  stopWaiting()
  if (loaded) return
  loaded = true
  for (const src of [
    `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
    'https://connect.facebook.net/en_US/fbevents.js',
  ]) {
    const script = document.createElement('script')
    script.async = true
    script.src = src
    document.head.append(script)
  }
}

/* Parada = 1,5 s sem rolar e sem o voo da abertura ou a cena dos técnicos andarem. Depois de 30 s, baixa de qualquer jeito. */
function loadWhenStill() {
  const start = performance.now()
  let last = ''
  let still = 0
  waiting = setInterval(() => {
    const films = [...document.querySelectorAll<HTMLElement>('canvas[data-frame]')]
    const now = [Math.round(window.scrollY), ...films.map((film) => film.dataset.frame)].join('|')
    still = now === last ? still + 1 : 0
    last = now
    const elapsed = performance.now() - start
    if (document.readyState === 'complete' && ((elapsed > 3500 && still >= 3) || elapsed > 30000)) loadFiles()
  }, 500)
}

/* Visitas ao site aberto no próprio computador não contam. */
const isLocal = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname)

export function startTracking() {
  if (isLocal()) return
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false
  openQueues()
  if (!loaded && !waiting) loadWhenStill()
}

export function stopTracking() {
  stopWaiting()
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true
  window.fbq?.('consent', 'revoke')
  window.fbq = undefined
  window.gtag = undefined
  // Os serviços gravam no domínio principal: apaga no endereço atual e em cada nível acima dele.
  const labels = window.location.hostname.split('.')
  const domains = ['', ...labels.slice(0, -1).map((_, level) => `; domain=.${labels.slice(level).join('.')}`)]
  for (const name of ['_fbp', '_fbc', '_ga', `_ga_${GA_MEASUREMENT_ID.replace(/^G-/, '')}`]) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}; SameSite=Lax`
  }
}

/* Troca de página: só o Pixel precisa de aviso. O Analytics já percebe sozinho e contaria em dobro. */
export function trackPage() {
  window.fbq?.('track', 'PageView')
}

/* Contato e compra saem na hora, mesmo que a página ainda não tenha parado. */
export function trackAction(meta: string, google: string, details: Record<string, string>) {
  if (!window.fbq || !window.gtag) return
  window.fbq('track', meta)
  window.gtag('event', google, details)
  loadFiles()
}
