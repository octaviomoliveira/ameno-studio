(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const film = $('film');
  const still = $('still');
  const view = $('view');
  const fadeMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
  const posterCache = new Map();
  const overviewSizes = still.getAttribute('srcset');
  // Celular, economia de dados e internet lenta já começam na versão leve.
  const net = globalThis.navigator?.connection;
  let light = window.matchMedia('(pointer: coarse), (max-width: 820px)').matches || Boolean(net?.saveData) || /[23]g/.test(net?.effectiveType);
  const pick = src => light ? lighten(src) : src;
  let mode = 'home', index = -1, busy = false;
  let suspended = false, retryAction = null, resumeAction = null, suspendAction = null;
  const keepOverviewPoster = generalPoster;
  let currentNode = 'G_P';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function bounded(promise, ms = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Image loading timed out')), ms);
      Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
    });
  }

  function controls() {
    const route = routes[mode] || [];
    $('stage').classList.toggle('moving', busy);
    $('stage').setAttribute('data-mode', mode);
    $('stage').setAttribute('aria-busy', String(busy));
    for (const [id, category] of [['home', 'home'], ['env', 'ambientes'], ['mat', 'materiais'], ['light', 'iluminacao']]) {
      $(id).setAttribute('aria-pressed', String(mode === category));
      $(id).disabled = busy;
    }
    $('travel').hidden = index < 0 || busy;
    $('back').disabled = index <= 0;
    $('next').disabled = index >= route.length - 1;
    $('counter').textContent = index < 0 ? '' : String(index + 1).padStart(2, '0') + ' / ' + route.length;
    $('enter').hidden = true;
    $('explore').hidden = busy || mode !== 'home' || window.self !== window.top;
    $('targets').hidden = busy || index >= 0 || !cameraNodes[mode];
    $('boxTargets').hidden = mode !== 'ambientes';
    $('materialTargets').hidden = mode !== 'materiais';
    $('allMaterials').hidden = busy || mode !== 'materiais' || index >= 0;
    $('returnOverview').hidden = busy || index < 0;
    $('backText').textContent = index > 0 ? clips[route[index - 1]].label : '';
    $('nextText').textContent = index >= 0 && index < route.length - 1 ? clips[route[index + 1]].label : '';
    $('back').setAttribute('aria-label', 'Anterior · ' + $('backText').textContent);
    $('next').setAttribute('aria-label', 'Próximo · ' + $('nextText').textContent);
    // Replaying an entry would make the parked car appear again before exiting.
    $('replay').hidden = busy || mode !== 'iluminacao' || index < 0;
    $('lightPicker').hidden = mode !== 'iluminacao' || busy;
    $('effect').disabled = busy;
    $('effect').value = String(Math.max(0, index));
    parent.postMessage({ type: 'ameno:view-state', overview: mode === 'home' && !busy }, location.origin);
  }

  // Celular em pé: a cena passa da largura da tela e acompanha o ponto principal de cada vista.
  let focus = overviewFocus, gliding = 0;
  function look(at, ms = 0) {
    focus = at;
    const room = view.scrollWidth - view.clientWidth;
    if (!(room > 0)) return;
    const from = view.scrollLeft, start = performance.now(), turn = ++gliding;
    const to = Math.min(room, Math.max(0, view.scrollWidth * at / 100 - view.clientWidth / 2));
    const step = now => {
      if (turn !== gliding) return;
      const t = fadeMs && ms ? Math.min(1, Math.max(0, now - start) / ms) : 1;
      view.scrollLeft = from + (to - from) * t * t * (3 - 2 * t);
      if (t < 1) requestAnimationFrame(step);
    };
    step(start);
  }

  // A vista geral tem vários tamanhos e o navegador escolhe. As outras têm um arquivo só.
  function dress(image, src) {
    image.sizes = still.sizes;
    image.srcset = src === generalPoster ? overviewSizes : '';
    image.src = src;
  }

  function preparePoster(src) {
    if (!posterCache.has(src)) {
      const image = new Image(); dress(image, src);
      const ready = bounded(image.decode()).then(() => image).catch(error => { posterCache.delete(src); image.src = ''; throw error; });
      posterCache.set(src, ready);
      if (posterCache.size > 2) posterCache.delete(posterCache.keys().next().value);
    }
    return posterCache.get(src);
  }

  async function showPoster(poster, label) {
    const src = pick(poster);
    await preparePoster(src);
    const previous = still.getAttribute('src');
    try {
      if (previous !== src) {
        still.style.opacity = '0'; await sleep(fadeMs);
        dress(still, src);
      }
      await bounded(still.decode());
      if (film.getAttribute('src')) releaseVideo();
    } catch (error) {
      if (previous && previous !== src) dress(still, previous);
      throw error;
    } finally {
      still.style.opacity = '1';
    }
    still.alt = label + ' — cabine Bom Jesus';
    $('title').textContent = label;
  }

  function releaseVideo() {
    film.pause();
    film.onplaying = film.onended = film.onerror = film.onwaiting = null;
    film.style.opacity = '0'; film.style.visibility = 'hidden';
    film.removeAttribute('src'); film.load();
    suspended = false; resumeAction = null; suspendAction = null;
    $('progress').style.width = '0%';
  }

  async function playClip(key) {
    const clip = clips[key];
    $('title').textContent = clip.label;
    $('status').textContent = 'Carregando percurso…'; $('retry').hidden = true;
    $('drag').classList.toggle('done', true);
    preparePoster(pick(clip.poster)).catch(() => {});
    return new Promise(resolve => {
      let finished = false, gone = false, timeout, slow;
      const rest = () => { clearTimeout(timeout); clearTimeout(slow); };
      const fail = message => {
        if (finished) return;
        finished = true; rest(); releaseVideo();
        $('status').textContent = message; resolve(false);
      };
      // Trocar o arquivo interrompe o play anterior de propósito: isso não é falha.
      const play = message => film.play().catch(error => { if (error?.name !== 'AbortError') fail(message); });
      const armTimeout = () => {
        rest();
        timeout = setTimeout(() => fail('A conexão está lenta. Toque para tentar novamente.'), 60000);
        // Quatro segundos sem imagem: o percurso segue do mesmo ponto na versão leve.
        if (!light) slow = setTimeout(() => {
          const at = film.currentTime;
          light = true; film.src = pick(clip.src); film.currentTime = at;
          play('Não foi possível iniciar o vídeo. Toque para tentar novamente.');
        }, 4000);
      };
      film.onplaying = () => {
        rest(); film.style.visibility = 'visible'; film.style.opacity = '1';
        if (!gone) { gone = true; look(clip.focus, film.duration * 1000); }
        suspended = false; $('retry').hidden = true; $('status').textContent = '';
      };
      film.onwaiting = () => { if (!suspended) { $('status').textContent = 'Carregando percurso…'; armTimeout(); } };
      film.onerror = () => fail('Não foi possível carregar o vídeo. Tente novamente.');
      film.onended = async () => {
        if (finished) return;
        finished = true; rest();
        // Keep the decoded final frame until the native 4K image is ready.
        try {
          const poster = pick(clip.poster);
          await preparePoster(poster);
          dress(still, poster); still.alt = clip.label + ' — cabine Bom Jesus';
          await bounded(still.decode());
          await new Promise(resolveFrame => requestAnimationFrame(() => requestAnimationFrame(resolveFrame)));
          film.style.opacity = '0'; await sleep(fadeMs); releaseVideo();
          $('status').textContent = '';
        } catch { film.pause(); $('status').textContent = 'O último quadro foi mantido. A imagem em alta não carregou.'; }
        resolve(true);
      };
      resumeAction = async () => {
        $('retry').hidden = true; armTimeout();
        await play('Toque para tentar reproduzir o percurso.');
      };
      suspendAction = rest;
      film.src = pick(clip.src); film.muted = true; armTimeout();
      play('Não foi possível iniciar o vídeo. Toque para tentar novamente.');
    });
  }

  function categoryHint() {
    $('category').textContent = mode === 'home' ? 'CABINE PPF' : mode === 'materiais' ? 'MATERIAIS' : mode === 'iluminacao' ? 'ILUMINAÇÃO' : 'AMBIENTES';
    $('hint').textContent = mode === 'iluminacao' ? 'Escolha um efeito ou siga pelas setas.' : index >= 0 ? 'Use as setas para explorar os detalhes.' : mode === 'materiais' ? 'Toque em um material para chegar mais perto.' : mode === 'ambientes' ? 'Escolha um box sobre o piso.' : 'Entre. Escolha um ponto. Explore.';
  }

  async function run(action, retry) {
    if (busy) return;
    const trigger = document.activeElement;
    busy = true; retryAction = retry; $('retry').hidden = true; controls();
    let success = false;
    try { success = await action(); }
    catch { releaseVideo(); $('status').textContent = 'Não foi possível abrir esta vista. Tente novamente.'; }
    finally {
      busy = false;
      if (!success) { $('retry').textContent = 'Tentar novamente'; $('retry').hidden = false; }
      controls(); categoryHint();
      // O botão some durante o percurso: devolve o foco a quem usa o teclado.
      if (!document.activeElement || document.activeElement === document.body) (trigger?.offsetParent ? trigger : $('next')).focus({ preventScroll: true });
    }
  }

  async function moveTo(target) {
    const path = cameraPath(currentNode, target);
    if (!path) throw new Error('Unavailable route');
    for (const edge of path) {
      if (!await playClip(edge.key)) return false;
      currentNode = edge.to;
    }
    return true;
  }

  function playAt(n) {
    const route = routes[mode];
    if (busy || !route || n < 0 || n >= route.length) return;
    return run(async () => {
      if (mode === 'iluminacao') {
        if (!await playClip(route[n])) return false;
      } else if (!await moveTo(cameraNodes[mode][n])) return false;
      index = n;
      return true;
    }, () => playAt(n));
  }

  async function switchMode(nextMode, force = false) {
    if (busy || (!force && nextMode === mode)) return;
    return run(async () => {
      if (!await moveTo('G_P')) return false;
      mode = nextMode; index = -1;
      await showPoster(keepOverviewPoster, 'Visão geral');
      if (mode === 'iluminacao') {
        if (!await playClip(routes.iluminacao[0])) return false;
        index = 0;
      }
      return true;
    }, () => switchMode(nextMode, true));
  }

  $('enter').onclick = () => playAt(0);
  $('explore').onclick = () => switchMode('ambientes');
  $('returnOverview').onclick = () => switchMode('home');
  $('next').onclick = () => playAt(index + 1);
  $('back').onclick = () => playAt(index - 1);
  $('home').onclick = () => switchMode('home'); $('env').onclick = () => switchMode('ambientes');
  $('mat').onclick = () => switchMode('materiais'); $('light').onclick = () => switchMode('iluminacao');
  $('replay').onclick = () => playAt(index);
  for (let n = 0; n < 3; n++) $('box' + n).onclick = () => playAt(n);
  for (const n of [0, 1, 5, 6, 9, 10]) $('material' + n).onclick = () => playAt(n);
  for (const [n, key] of routes.materiais.entries()) {
    const option = document.createElement('option'); option.value = String(n); option.textContent = clips[key].label;
    $('materialSelect').appendChild(option);
  }
  $('materialSelect').onchange = () => {
    const n = Number($('materialSelect').value);
    if ($('materialSelect').value !== '') playAt(n);
    $('materialSelect').value = '';
  };
  $('retry').onclick = () => { if (suspended && resumeAction) resumeAction(); else retryAction?.(); };
  film.ontimeupdate = () => { $('progress').style.width = (film.duration ? film.currentTime / film.duration * 100 : 0) + '%'; };
  for (const [i, key] of routes.iluminacao.entries()) {
    const option = document.createElement('option'); option.value = String(i); option.textContent = clips[key].label;
    $('effect').appendChild(option);
  }
  $('effect').onchange = () => playAt(Number($('effect').value));
  $('info').onclick = () => { const open = $('help').hidden; $('help').hidden = !open; $('info').setAttribute('aria-expanded', String(open)); };
  $('closeHelp').onclick = () => { $('help').hidden = true; $('info').setAttribute('aria-expanded', 'false'); $('info').focus(); };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { $('help').hidden = true; $('info').setAttribute('aria-expanded', 'false'); }
    if (busy || document.activeElement === view || !['ArrowLeft', 'ArrowRight'].includes(event.key) || /^(SELECT|INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) return;
    event.preventDefault();
    if (event.key === 'ArrowRight' && !$('next').disabled) $('next').onclick();
    if (event.key === 'ArrowLeft' && !$('back').disabled) $('back').onclick();
  });
  $('full').hidden = !document.fullscreenEnabled;
  $('full').onclick = async () => {
    try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); }
    catch { $('status').textContent = 'Este navegador não abriu a tela cheia.'; }
  };
  // Quem veio de uma página do site volta para o mesmo ponto dela.
  $('leave').onclick = event => {
    if (history.length > 1 && document.referrer.startsWith(location.origin + '/')) { event.preventDefault(); history.back(); }
  };
  function suspendPlayback() {
    if (busy && !film.paused && resumeAction) {
      film.pause(); suspended = true; suspendAction?.();
      $('status').textContent = 'Toque para continuar.';
      $('retry').textContent = 'Continuar'; $('retry').hidden = false;
    }
  }
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === 'ameno:experience-hidden') suspendPlayback();
    if (event.data?.type === 'ameno:explore') switchMode('ambientes');
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspendPlayback(); });
  const dragged = () => { gliding++; $('drag').classList.toggle('done', true); };
  view.onpointerdown = () => { gliding++; };
  view.ontouchmove = dragged;
  view.onpointermove = event => {
    if (event.pointerType === 'mouse' && event.buttons === 1) { view.scrollLeft -= event.movementX; dragged(); }
  };
  // Em pé, a cena corre para os lados e, com o foco nela, as setas do teclado também a movem.
  const upright = window.matchMedia('(max-aspect-ratio: 4/5)');
  const turn = () => { if (upright.matches) view.tabIndex = 0; else view.removeAttribute('tabindex'); };
  upright.onchange = () => { turn(); look(focus); };
  turn();
  look(38); look(overviewFocus, 2600);
  controls(); categoryHint();
})();
