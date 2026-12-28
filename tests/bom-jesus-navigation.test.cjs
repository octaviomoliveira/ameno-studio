/* eslint-disable @typescript-eslint/no-require-imports -- Node's CJS test runner loads browser script fixtures. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const experience = path.join(__dirname, '..', 'public', 'experiences', 'bom-jesus');
const root = 'media/r035/';
const video = key => root + key + '_4k60.mp4';
const poster = key => root + key + '_4k.jpg';
const general = root + 'General_4k.webp';

// Execute the shipped scripts against browser boundary doubles. Navigation is
// exercised only through actual DOM handlers, video events and host messages.
function browser({ phone = false } = {}) {
  const elements = new Map();
  const windowListeners = new Map();
  const documentListeners = new Map();
  const history = [];
  const messages = [];
  const timers = new Map();
  const imageBehavior = new Map();
  const stillBehavior = new Map();
  const stillDecodes = new Map();
  let timerId = 0;
  let now = 0;

  function decode(behavior, src) {
    let outcome = behavior.get(src);
    if (Array.isArray(outcome)) {
      const list = outcome;
      outcome = list.shift();
      if (!list.length) behavior.delete(src);
    }
    if (outcome === 'reject') return Promise.reject(new Error('Image decode failed'));
    if (outcome === 'hang') return new Promise(() => {});
    return Promise.resolve();
  }

  function element(id) {
    if (elements.has(id)) return elements.get(id);
    const attributes = new Map();
    const classes = new Set();
    const node = {
      id, style: {}, hidden: false, disabled: false, textContent: '', value: '',
      tagName: id === 'effect' ? 'SELECT' : 'BUTTON', children: [],
      setAttribute(name, value) { attributes.set(name, String(value)); },
      getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null; },
      removeAttribute(name) { attributes.delete(name); },
      appendChild(child) { this.children.push(child); },
      querySelector() { return element(id + '-label'); },
      focus() { document.activeElement = this; },
      classList: { toggle(name, force) { if (force) classes.add(name); else classes.delete(name); }, contains(name) { return classes.has(name); } },
      decode() {
        stillDecodes.set(this.src, (stillDecodes.get(this.src) || 0) + 1);
        return decode(stillBehavior, this.src);
      },
    };
    Object.defineProperty(node, 'src', {
      get() { return attributes.get('src') || ''; },
      set(value) { attributes.set('src', value); },
    });
    elements.set(id, node);
    return node;
  }

  const film = element('film');
  Object.assign(film, {
    paused: true, duration: 4, currentTime: 0,
    play() { this.paused = false; history.push(this.src); this.onplaying?.(); return Promise.resolve(); },
    pause() { this.paused = true; },
    load() {},
  });
  element('still').src = general;
  element('retry').hidden = true;
  const parent = { postMessage(message, origin) { messages.push({ ...message, origin }); } };
  const document = {
    hidden: false, activeElement: null, fullscreenElement: null,
    getElementById: element,
    createElement: () => ({ value: '', textContent: '' }),
    addEventListener(name, callback) {
      if (!documentListeners.has(name)) documentListeners.set(name, []);
      documentListeners.get(name).push(callback);
    },
  };
  const window = {
    // Computador com movimento reduzido; no celular, a cabine também pergunta pelo toque.
    matchMedia: query => ({ matches: phone || query.includes('reduced-motion') }),
    addEventListener(name, callback) {
      if (!windowListeners.has(name)) windowListeners.set(name, []);
      windowListeners.get(name).push(callback);
    },
  };
  const context = vm.createContext({
    document, window, parent, location: { origin: 'https://ameno.studio' },
    Image: class {
      src = '';
      decode() { return decode(imageBehavior, this.src); }
    },
    setTimeout(callback, delay) {
      const id = ++timerId;
      if (!delay) queueMicrotask(callback);
      else timers.set(id, { callback, at: now + delay });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(callback) { queueMicrotask(callback); return 1; },
    console,
  });
  for (const file of ['data.js', 'lights.js', 'navigation.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(experience, file), 'utf8'), context, { filename: file });
  }

  async function flush() { for (let i = 0; i < 40; i++) await Promise.resolve(); }
  return {
    element, film, history, messages, imageBehavior, stillBehavior, stillDecodes,
    async click(id, force = false) {
      const node = element(id);
      if (force || !node.disabled) node.onclick?.();
      await flush();
    },
    async end() {
      film.paused = true;
      film.currentTime = film.duration;
      film.onended?.();
      await flush();
    },
    async advance(ms) {
      now += ms;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) { timers.delete(id); timer.callback(); }
      }
      await flush();
    },
    async hostHidden(origin = 'https://ameno.studio') {
      for (const listener of windowListeners.get('message') || []) {
        listener({ origin, source: parent, data: { type: 'ameno:experience-hidden' } });
      }
      await flush();
    },
    async tabHidden() {
      document.hidden = true;
      for (const listener of documentListeners.get('visibilitychange') || []) listener();
      await flush();
    },
  };
}

async function enterMaterials(ui) {
  await ui.click('mat');
  await ui.click('enter');
  assert.equal(ui.film.src, video('HOME_P_Mirror'));
  await ui.end();
  assert.equal(ui.element('still').src, poster('HOME_P_Mirror'));
}

test('materials keep the Porsche outside across lateral views without replaying its exit', async () => {
  const ui = browser();
  await enterMaterials(ui);
  assert.equal(ui.element('replay').hidden, true);
  await ui.click('next');
  assert.equal(ui.film.src, video('ARROW_M01_P_Mirror_Glass'));
  assert.equal(ui.element('env').disabled, true);
  const active = ui.film.src;
  // Even a programmatic event bypassing a disabled button cannot switch modes.
  await ui.click('env', true);
  assert.equal(ui.film.src, active);
  await ui.end();
  await ui.click('next');
  await ui.end();
  const count = ui.history.length;
  await ui.click('back');
  assert.equal(ui.film.src, 'media/r036-topaz/video_M_Floor_to_Glass.mp4');
  await ui.end();
  assert.equal(ui.element('still').src, poster('ARROW_M01_P_Mirror_Glass'));
  assert.equal(ui.history.length, count + 1, 'Back uses a real directional take');
  assert.equal(ui.history.filter(src => src === video('HOME_P_Mirror')).length, 1);
  assert.equal(ui.history.filter(src => src === video('MATERIALS_RETURN_HOME')).length, 0);
});

for (const destination of ['home', 'env', 'light']) {
  test(`leaving materials for ${destination} returns the Porsche exactly once`, async () => {
    const ui = browser();
    await enterMaterials(ui);
    await ui.click('next');
    await ui.end();
    await ui.click(destination);
    assert.equal(ui.film.src, 'media/r036-topaz/video_DIRECT_Glass_O_TO_G_P.mp4');
    assert.equal(ui.messages.at(-1).overview, false, 'home overlay stays hidden during the return');
    await ui.end();
    if (destination === 'light') {
      assert.equal(ui.film.src, video('LIGHT_DEMO_welcome'));
      await ui.end();
    } else {
      assert.equal(ui.element('still').src, general);
    }
    assert.equal(ui.history.filter(src => src === 'media/r036-topaz/video_DIRECT_Glass_O_TO_G_P.mp4').length, 1);
    assert.equal(ui.element(destination).getAttribute('aria-pressed'), 'true');
    assert.equal(ui.element('env').disabled, false);
    assert.equal(ui.messages.at(-1).overview, destination === 'home');
    if (destination !== 'home') await ui.click('home');
    assert.equal(ui.history.filter(src => src === 'media/r036-topaz/video_DIRECT_Glass_O_TO_G_P.mp4').length, 1);
  });
}

test('a failed overview decode can retry the same home destination after the return', async () => {
  const ui = browser();
  await ui.click('env');
  await ui.click('enter');
  await ui.end();
  ui.stillBehavior.set(general, ['reject', 'reject']);
  await ui.click('home');
  await ui.end();
  assert.equal(ui.element('retry').hidden, false);
  assert.equal(ui.element('still').src, general);
  assert.equal(ui.element('still').style.opacity, '1');
  await ui.click('retry');
  assert.equal(ui.element('retry').hidden, true);
  assert.equal(ui.element('still').src, general);
  assert.equal(ui.element('still').style.opacity, '1');
  assert.ok(ui.stillDecodes.get(general) >= 2, 'Retry performs a new decode despite already being in home mode');
  assert.equal(ui.messages.at(-1).overview, true);
});

test('a failed endpoint image keeps the final video frame and restores navigation', async () => {
  const ui = browser();
  ui.imageBehavior.set(poster('HOME_P_Mirror'), 'reject');
  await ui.click('mat');
  await ui.click('enter');
  await ui.end();
  assert.equal(ui.film.src, video('HOME_P_Mirror'));
  assert.equal(ui.film.paused, true);
  assert.equal(ui.film.style.visibility, 'visible');
  assert.match(ui.element('status').textContent, /último quadro/);
  assert.equal(ui.element('env').disabled, false);
  assert.equal(ui.element('next').disabled, false);
  assert.equal(ui.element('counter').textContent, '01 / 15');
  ui.imageBehavior.delete(poster('HOME_P_Mirror'));
  await ui.click('home');
  assert.equal(ui.film.src, video('MATERIALS_RETURN_HOME'), 'car state follows the completed video even when its still fails');
});

test('a stalled 4K image times out without trapping the mobile navigation', async () => {
  const ui = browser();
  ui.imageBehavior.set(poster('HOME_P_Mirror'), 'hang');
  await ui.click('mat');
  await ui.click('enter');
  await ui.end();
  assert.equal(ui.element('env').disabled, true, 'handoff temporarily owns the controls');
  await ui.advance(20000);
  assert.equal(ui.element('env').disabled, false);
  assert.equal(ui.film.src, video('HOME_P_Mirror'));
  assert.equal(ui.film.style.visibility, 'visible');
  assert.match(ui.element('status').textContent, /último quadro/);
});

test('a same-origin host hide pauses playback and Continue resumes the same take', async () => {
  const ui = browser();
  await ui.click('env');
  await ui.click('enter');
  const active = ui.film.src;
  await ui.hostHidden('https://unrelated.example');
  assert.equal(ui.film.paused, false);
  await ui.hostHidden();
  assert.equal(ui.film.paused, true);
  assert.equal(ui.element('retry').hidden, false);
  assert.equal(ui.element('retry').textContent, 'Continuar');
  await ui.advance(60000);
  assert.equal(ui.film.src, active, 'suspended playback does not hit the network timeout');
  await ui.click('retry');
  assert.equal(ui.film.paused, false);
  assert.equal(ui.film.src, active);
  assert.equal(ui.element('retry').hidden, true);
  await ui.end();
  assert.equal(ui.element('still').src, poster('HOME_P_Box1'));
  assert.equal(ui.element('env').disabled, false);
});


test('all three box hotspots have a direct camera take from General', async () => {
  for (const [n, src] of [video('HOME_P_Box1'), 'media/r036-topaz/video_DIRECT_G_P_TO_Box2_P.mp4', 'media/r036-topaz/video_DIRECT_G_P_TO_Box3_P.mp4'].entries()) {
    const ui = browser(); await ui.click('explore'); await ui.click('box' + n);
    assert.equal(ui.film.src, src); await ui.end();
    assert.equal(ui.element('counter').textContent, '0' + (n + 1) + ' / 5');
  }
});

test('material hotspot takes the direct exit and a neighboring step never returns the car', async () => {
  const ui = browser(); await ui.click('mat'); await ui.click('material5');
  assert.equal(ui.film.src, 'media/r036-topaz/video_DIRECT_G_P_TO_Skirting_O.mp4');
  await ui.end(); await ui.click('next'); await ui.end(); await ui.click('back');
  assert.equal(ui.film.src, 'media/r036-topaz/video_M_Ceiling_to_Skirting.mp4');
  await ui.end(); await ui.click('home');
  assert.equal(ui.film.src, 'media/r036-topaz/video_DIRECT_Skirting_O_TO_G_P.mp4');
});


test('reselecting Materials never replays the Porsche return', async () => {
  const ui = browser(); await enterMaterials(ui); const count = ui.history.length;
  await ui.click('mat');
  assert.equal(ui.history.length, count);
  assert.equal(ui.element('counter').textContent, '01 / 15');
});

test('phones receive the light copy of every clip and still', async () => {
  const ui = browser({ phone: true });
  await ui.click('env');
  assert.equal(ui.element('still').src, general, 'the overview keeps its responsive sizes');
  await ui.click('box1');
  assert.equal(ui.film.src, 'media/leve/DIRECT_G_P_TO_Box2_P.mp4');
  await ui.end();
  assert.equal(ui.element('still').src, 'media/leve/ARROW_A01_P_Box1_Box2.webp');
  await ui.click('home');
  await ui.end();
  assert.equal(ui.element('still').src, general);
});

test('a 4K clip that takes four seconds to start continues in the light copy', async () => {
  const ui = browser();
  await ui.click('env');
  const play = ui.film.play;
  ui.film.play = function () { this.paused = false; ui.history.push(this.src); return Promise.resolve(); };
  await ui.click('box0');
  assert.equal(ui.film.src, video('HOME_P_Box1'));
  await ui.advance(3900);
  assert.equal(ui.film.src, video('HOME_P_Box1'));
  ui.film.play = play;
  await ui.advance(200);
  assert.equal(ui.film.src, 'media/leve/HOME_P_Box1.mp4');
  await ui.advance(60000);
  assert.equal(ui.element('retry').hidden, true, 'the network timeout ends with the first frame');
  await ui.end();
  assert.equal(ui.element('counter').textContent, '01 / 5');
  await ui.click('next');
  assert.equal(ui.film.src, 'media/leve/ARROW_A01_P_Box1_Box2.mp4', 'the visit stays light from there on');
});

test('every light copy exists and stays small enough for a phone', () => {
  const sandbox = vm.createContext({});
  for (const name of ['data.js', 'lights.js', 'navigation.js']) vm.runInContext(fs.readFileSync(path.join(experience, name), 'utf8'), sandbox);
  const files = JSON.parse(vm.runInContext('JSON.stringify([...new Set(Object.values(clips).flatMap(clip => [clip.src, clip.poster]).map(lighten))])', sandbox));
  assert.ok(files.length > 100);
  for (const file of files) {
    const megabytes = fs.statSync(path.join(experience, file)).size / 1e6;
    assert.ok(megabytes > 0.01 && megabytes < 6, `${file}: ${megabytes.toFixed(1)} MB`);
  }
});

// Every published complementary route must have its actual 4K60 delivery.
test('all 55 complementary takes are published with their Topaz media', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(experience, 'r036-topaz-manifest.json'), 'utf8'));
  assert.equal(manifest.length, 55);
  const sandbox = {};
  vm.createContext(sandbox);
  for (const name of ['data.js', 'navigation.js']) vm.runInContext(fs.readFileSync(path.join(experience, name), 'utf8'), sandbox);
  assert.equal(vm.runInContext('extraTakes.length', sandbox), 55);
  for (const take of manifest) {
    assert.equal(take.width, 3840); assert.equal(take.height, 2160);
    assert.equal(take.avg_frame_rate, '60/1');
    const src = vm.runInContext(`clips[${JSON.stringify(take.id)}].src`, sandbox);
    assert.equal(src, take.src);
    assert.equal(fs.statSync(path.join(experience, src)).size, take.bytes);
  }
  for (const node of ['Artwork_O', 'DarkFinish_O', 'Totem_O', 'Mineral_O', 'Cabinet_O']) {
    for (const [from, to] of [['G_P', node], [node, 'G_P']]) {
      const route = vm.runInContext(`cameraPath(${JSON.stringify(from)}, ${JSON.stringify(to)})`, sandbox);
      assert.equal(route.length, 1, `${from} -> ${to} should use the completed direct take`);
    }
  }
});
