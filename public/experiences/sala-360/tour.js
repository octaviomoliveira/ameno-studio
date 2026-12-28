/* Sala em 360°: a foto de abertura aparece na hora e a imagem completa entra por cima quando termina de baixar. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = document.body;
  const points = [...document.querySelectorAll('nav button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth <= 820;
  const START = -24;
  let viewer;
  let angle = 94;

  // Deitado vale o ângulo da vista. Em pé, a altura é que manda: 100° de cima a baixo, para não esticar as bordas.
  const fit = base => {
    const ratio = innerWidth / innerHeight;
    return ratio >= 1 ? base : Math.min(base, Math.atan(Math.tan(50 * Math.PI / 180) * ratio) * 360 / Math.PI);
  };

  function look(button, ms) {
    const [pitch, yaw, hfov] = button.dataset.look.split(',').map(Number);
    angle = hfov;
    points.forEach(point => point.setAttribute('aria-pressed', String(point === button)));
    viewer.lookAt(pitch, yaw, fit(hfov), calm ? 0 : ms);
  }
  const wander = () => {
    page.classList.add('used');
    points.forEach(point => point.setAttribute('aria-pressed', 'false'));
  };

  // Placas de vídeo antigas não abrem a imagem maior; no celular ela nem faria diferença.
  function source() {
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      if (!phone && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 6000) return 'sala-6k.webp';
    } catch { /* Sem essa resposta, vai a menor. */ }
    return 'sala-4k.webp';
  }

  async function download(src) {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const total = Number(response.headers.get('content-length'));
    const reader = response.body.getReader();
    const parts = [];
    let size = 0;
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      parts.push(part.value);
      size += part.value.length;
      $('progress').style.transform = `scaleX(${total ? Math.min(size / total, 1) : .5})`;
    }
    return URL.createObjectURL(new Blob(parts, { type: 'image/webp' }));
  }

  function fail() {
    page.classList.remove('open');
    $('status').textContent = 'A sala não abriu agora.';
    $('retry').hidden = false;
  }

  async function open() {
    $('retry').hidden = true;
    $('status').textContent = 'Abrindo a sala…';
    try {
      const panorama = await download(source());
      viewer?.destroy();
      viewer = pannellum.viewer('room', {
        type: 'equirectangular', panorama, autoLoad: true, showControls: false, keyboardZoom: true, friction: .14,
        pitch: -8, yaw: calm ? 0 : START, hfov: fit(angle), minHfov: 30, maxHfov: 110, backgroundColor: [.04, .04, .04],
      });
      viewer.on('error', fail);
      viewer.on('load', () => {
        $('status').textContent = '';
        page.classList.add('open');
        $('tilt').hidden = !viewer.isOrientationSupported();
        // Um giro curto mostra que dá para olhar em volta.
        if (!calm) setTimeout(() => { if (!page.classList.contains('used')) look(points[0], 2600); }, 350);
      });
    } catch { fail(); }
  }

  points.forEach(point => { point.onclick = () => { page.classList.add('used'); if (viewer) look(point, 900); }; });
  ['pointerdown', 'wheel', 'keydown'].forEach(move => $('room').addEventListener(move, wander, { passive: true }));
  addEventListener('resize', () => viewer?.setHfov(fit(angle), 0));

  const tilt = on => $('tilt').setAttribute('aria-pressed', String(on));
  $('tilt').onclick = async () => {
    if (viewer.isOrientationActive()) { viewer.stopOrientation(); tilt(false); return; }
    try {
      // No iPhone, o próprio sistema pergunta se pode usar o movimento.
      const allowed = await DeviceOrientationEvent.requestPermission?.() ?? 'granted';
      if (allowed !== 'granted') return;
      wander();
      viewer.startOrientation();
      tilt(true);
    } catch { $('tilt').hidden = true; }
  };

  $('full').hidden = !document.fullscreenEnabled;
  $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  // Quem veio de uma página do site volta para o mesmo ponto dela.
  $('leave').onclick = event => {
    if (history.length > 1 && document.referrer.startsWith(location.origin + '/')) { event.preventDefault(); history.back(); }
  };
  $('retry').onclick = open;
  open();
})();
