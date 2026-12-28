/* Medição das páginas avulsas, a cabine e o tour. Só roda para quem aceitou os cookies no site.
   Códigos iguais aos de src/lib/tracking.ts: um teste confere. */
(() => {
  'use strict';
  const PIXEL = '2876378722756045';
  const GOOGLE = 'G-414SSY6B7V';
  let accepted = false;
  try { accepted = localStorage.getItem('ameno_cookie_consent') === 'accepted'; } catch { /* Sem armazenamento, não mede. */ }
  if (!accepted || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;

  const pixel = function () {
    if (pixel.callMethod) pixel.callMethod(...arguments);
    else pixel.queue.push(arguments);
  };
  Object.assign(pixel, { push: pixel, loaded: true, version: '2.0', queue: [] });
  window.fbq = window._fbq = pixel;
  const layer = window.dataLayer = window.dataLayer || [];
  const google = window.gtag = function () { layer.push(arguments); };
  pixel('init', PIXEL);
  pixel('track', 'PageView');
  google('js', new Date());
  google('config', GOOGLE);

  // Os arquivos são pesados: esperam a cena abrir.
  setTimeout(() => {
    for (const src of ['https://www.googletagmanager.com/gtag/js?id=' + GOOGLE, 'https://connect.facebook.net/en_US/fbevents.js']) {
      const script = document.createElement('script');
      script.async = true;
      script.src = src;
      document.head.append(script);
    }
  }, 4000);
  document.addEventListener('click', event => {
    if (!event.target.closest?.('a[href*="wa.me"]')) return;
    pixel('track', 'Contact');
    google('event', 'generate_lead', { event_category: 'contact' });
  });
})();
