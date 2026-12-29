/* eslint-disable @typescript-eslint/no-require-imports */
// Confere o padrão dos projetos: um projeto novo mal cadastrado não chega ao ar.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const zlib = require('node:zlib')
const { PROJECTS } = require('../src/lib/projects.ts')
const { FRONTS, DOORS, ALSO, FLIGHT_LOOP, FLIGHT_STILL, FLIGHT_WIDE, FLIGHT_WIDE_STILL } = require('../src/lib/fronts.ts')
const { WHATSAPP_URL } = require('../src/lib/contact.ts')
const { newAddress } = require('../src/lib/old-addresses.ts')
const { FEATURED, MODELS } = require('../src/lib/models.ts')
const sizes = require('../src/lib/image-sizes.json')

const image = (src) => {
  assert.ok(fs.existsSync(`public${src}`), `imagem não encontrada: ${src}`)
  assert.ok(sizes[src]?.every((side) => side > 0), `falta medir: ${src} (rode npm run imagens)`)
}

/** Abre um pacote de quadros da home: tem o tamanho anunciado e todos os quadros da lista. */
const unpack = (file, size) => {
  const data = fs.readFileSync(`public/home/${file}`)
  assert.equal(data.length, size, file)
  const start = 4 + data.readUInt32LE(0)
  const index = JSON.parse(data.subarray(4, start).toString())
  assert.equal(index.reduce((sum, [, , length]) => sum + length, start), size, file)
  return index
}

test('todo projeto tem endereço único, frente conhecida, ficha e imagens', () => {
  const fronts = FRONTS.map(({ id }) => id)
  assert.equal(new Set(PROJECTS.map(({ slug }) => slug)).size, PROJECTS.length)
  for (const project of PROJECTS) {
    assert.match(project.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(project.fronts.length && project.fronts.every((id) => fronts.includes(id)), project.slug)
    assert.ok(project.title && project.work && project.text && project.year > 2000, project.slug)
    assert.ok(project.images.length && project.images.every(({ label }) => label), project.slug)
    image(project.cover)
    project.images.forEach(({ src }) => image(src))
    Object.values(project.covers ?? {}).forEach(image)
  }
})

test('todos os projetos usam a mesma página, sem versão feita à mão', () => {
  const pages = fs.readdirSync('src/app/portfolio', { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name)
  assert.deepEqual(pages, ['[slug]'])
  for (const { slug, video, notes } of PROJECTS) {
    if (video) {
      [video.src, video.poster].forEach((src) => assert.ok(fs.existsSync(`public${src}`), src))
      assert.ok(video.size.length === 2 && video.size.every((side) => side > 0), slug)
    }
    if (notes) assert.ok(notes.length && notes.every(Boolean), slug)
  }
})

test('todo modelo 3D tem imagens, descrição curta e arquivo leve', () => {
  const slugs = MODELS.map(({ slug }) => slug)
  assert.equal(new Set(slugs).size, slugs.length)
  FEATURED.forEach((slug) => assert.ok(slugs.includes(slug), slug))
  for (const { slug, name, description, glbSrc, fallbackImg, renders } of MODELS) {
    assert.ok(name && description.length <= 180, `${slug}: descrição com ${description.length} letras, o limite é 180`)
    assert.ok(renders.length && renders.every(({ alt }) => alt), slug);
    [fallbackImg, ...renders.map(({ src }) => src)].forEach((src) => assert.ok(fs.existsSync(`public${src}`), src))
    const glb = fs.readFileSync(`public${glbSrc}`)
    assert.ok(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)).includes('EXT_meshopt_compression'), `${slug}: rode npm run modelos`)
    assert.ok(glb.length < 600 * 1024, `${slug}: ${Math.round(glb.length / 1024)} KB`)
  }
})

test('as cenas da história e os pacotes do voo existem', () => {
  FRONTS.forEach(({ id, shots }) => {
    shots.forEach(({ src }) => assert.ok(fs.existsSync(`public${src}`), src))
    assert.ok(fs.existsSync(`src/app/${id}/page.tsx`), id)
  })
  const { marca, total, pausa, passo, grupo, trechos, video } = require('../src/components/home/voo.json')
  const last = (total - 1) * passo
  assert.ok(trechos[0][1] >= pausa * passo && trechos[1][1] === last, 'as malhas cobrem o voo inteiro')
  for (const format of ['d', 'm']) {
    const { pesos, malha: [columns, rows] } = video[format]
    // Cada ponto da malha tem ida e volta, na horizontal e na vertical, em todas as passagens.
    trechos.forEach(([from, to], part) => {
      const drifts = zlib.gunzipSync(fs.readFileSync(`public/home/voo/${marca}-${format}-malha${part}.bin`))
      assert.equal(drifts.length, (to - from) * 2 * 2 * (columns + 1) * (rows + 1))
    })
    // Todos os quadros estão lá, cada um depois do que abre o grupo dele.
    const seen = new Set()
    pesos.forEach((size, pack) => {
      for (const [frame, kind] of unpack(`voo/${marca}-${format}${pack}.bin`, size)) {
        assert.ok(kind === 0 ? frame % grupo === 0 : seen.has(frame - (frame % grupo)), `${format} ${frame}`)
        seen.add(frame)
      }
    })
    assert.equal(seen.size, last + 1)
  }
})

test('as frentes têm foto e projeto, e o filme da home é leve', () => {
  assert.deepEqual(DOORS.map(({ id }) => id), ['arquitetura', 'interiores', 'comercial'])
  assert.deepEqual([...DOORS, ...ALSO], FRONTS)
  FRONTS.forEach(({ id, door }) => {
    assert.ok(door?.alt && fs.existsSync(`public${door.src}`), `${id}: falta a foto da porta`)
  })
  // Produtos 3D mostra modelos, não projetos; as outras quatro têm projeto na lista.
  FRONTS.filter(({ id }) => id !== 'produtos-3d').forEach(({ id }) => {
    assert.ok(PROJECTS.some(({ fronts }) => fronts.includes(id)), `${id}: frente sem projeto`)
  })
  // O filme da porta toca sozinho na primeira tela: é uma cópia leve do voo, não o voo.
  assert.ok(fs.statSync(`public${FLIGHT_LOOP}`).size < 3_000_000, 'filme pesado: rode python scripts/voo-leve.py')
  assert.ok(fs.statSync(`public${FLIGHT_STILL}`).size < 150_000, 'capa do filme pesada')
  // A cópia de tela cheia da abertura: só o computador baixa, depois de a página carregar.
  assert.ok(fs.statSync(`public${FLIGHT_WIDE}`).size < 8_000_000, 'filme da abertura pesado')
  assert.ok(fs.statSync(`public${FLIGHT_WIDE_STILL}`).size < 200_000, 'capa da abertura pesada')
})

test('o voo abre a home, a cabine tem uma página só, e projeto novo não mexe na home', () => {
  const read = (file) => fs.readFileSync(file, 'utf8')
  const home = read('src/app/page.tsx')
  assert.ok(read('src/components/home/Opening.tsx').includes("from './Flight'"), 'o voo abre a home')
  assert.ok(home.includes('PROJECTS') && home.includes('<ProjectIndex'), 'a lista da home vem de projects.ts')

  const slugs = PROJECTS.map(({ slug }) => slug)
  // As peças que a home usa, mais o filme leve que duas delas tocam.
  const pieces = [...home.matchAll(/from '@\/components\/home\/(\w+)'/g), [, 'LoopFilm']].map(([, name]) => `src/components/home/${name}.tsx`)
  assert.ok(pieces.length >= 5)
  for (const file of ['src/app/page.tsx', ...pieces]) {
    const text = read(file)
    assert.ok(!/\bpin: true/.test(text), `${file}: a tela é presa pelo CSS, não pelo GSAP`)
    slugs.forEach((slug) => assert.ok(!text.includes(`/${slug}`), `${file} cita o projeto ${slug}`))
  }
  // A cabine: navegação em cima e projeto embaixo, numa página só. O fim do voo e os endereços antigos levam a ela.
  const cabin = read('src/app/cabine/page.tsx')
  assert.ok(cabin.includes('src="/experiences/bom-jesus/index.html"') && cabin.includes('id="projeto"') && cabin.includes('<ProjectChapters'))
  const own = PROJECTS.filter(({ page }) => page)
  assert.deepEqual(own.map(({ page }) => page), ['/cabine'])
  assert.ok(home.includes("page === '/cabine'") && !fs.existsSync('src/app/voo'))
  const config = read('next.config.ts')
  for (const old of ['/voo', `/portfolio/${own[0].slug}`]) assert.ok(config.includes(`{ source: '${old}', destination: '/cabine', permanent: false }`), old)
  assert.ok(read('public/experiences/bom-jesus/index.html').includes('id="leave" class="pill" href="/" target="_top"'), 'dentro do quadro, o voltar sai para o site')
  // Piloto automático: o drone anda sozinho se ninguém rola, e para no primeiro toque.
  const flight = read('src/components/home/Flight.tsx')
  assert.ok(flight.includes('data-auto') && flight.includes("'wheel', 'touchstart', 'keydown', 'pointerdown'"))
  for (const { slug, also } of PROJECTS) if (also) assert.ok(fs.existsSync(`src/app${also.href}/page.tsx`), slug)
})

test('o menu fica sempre na tela e toda página tem como voltar', () => {
  assert.match(fs.readFileSync('src/app/globals.css', 'utf8'), /\.site-header \{[^}]*position: sticky/)
  for (const file of ['src/components/fronts/FrontPage.tsx', 'src/components/fronts/ProjectEnd.tsx', 'src/app/portfolio/page.tsx', 'src/app/sobre/page.tsx', 'src/app/cabine/page.tsx']) {
    // A página da cabine termina como um projeto: o botão vem dentro do ProjectEnd.
    assert.ok(/<BackButton|<ProjectEnd/.test(fs.readFileSync(file, 'utf8')), `${file}: falta o botão de voltar`)
  }
  assert.ok(fs.readFileSync('src/app/portfolio/[slug]/page.tsx', 'utf8').includes('<ProjectEnd'))
})

test('o texto se lê no papel claro e no preto', () => {
  const css = fs.readFileSync('src/app/globals.css', 'utf8')
  const light = css.match(/:root \{([^}]+)\}/)[1]
  const dark = css.match(/\[data-theme='dark'\],\s*body:has\(\[data-page='dark'\]\) \{([^}]+)\}/)[1]
  const hex = (block, name) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))[1]
  const light01 = (value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  const luminance = (color) => [1, 3, 5].reduce((sum, at, i) => sum + [0.2126, 0.7152, 0.0722][i] * light01(parseInt(color.slice(at, at + 2), 16) / 255), 0)
  const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
  assert.deepEqual(['black', 'off-white', 'red'].map((name) => hex(light, name)), ['#0a0a0a', '#e8e8e0', '#e63b2e'], 'as cores da marca')
  for (const [name, block] of [['claro', light], ['escuro', dark]]) {
    assert.ok(contrast(hex(block, 'ink'), hex(block, 'paper')) >= 7, `texto no ${name}`)
    assert.ok(contrast(hex(block, 'soft'), hex(block, 'paper')) >= 4.5, `texto de apoio no ${name}`)
  }
  assert.ok(contrast(hex(light, 'black'), hex(light, 'red')) >= 4.5, 'o botão vermelho leva letra preta')
  // Vermelho no papel só em letra grande e em linha: passa de 3, não chega a 4,5.
  assert.ok(contrast(hex(light, 'red'), hex(light, 'paper')) >= 3)
})

test('os técnicos fazem parte do voo e a altura da página acompanha', () => {
  const { total, pausa, passo, cena: [from, to] } = require('../src/components/home/voo.json')
  assert.ok(from > pausa * passo && to < (total - 1) * passo - 60, 'a cena começa depois da chegada e o convite só vem depois dela')
  const css = fs.readFileSync('src/components/home/Flight.module.css', 'utf8')
  const heights = [...css.matchAll(/height: calc\(var\(--screen\) \+ (\d+)svh\)/g)].map(([, height]) => Number(height))
  assert.equal(heights.length, 2)
  // O voo pede sempre o mesmo tanto de dedo.
  heights.forEach((height, i) => assert.ok(Math.abs(height / (total - 1 - pausa) - [1.27, 1][i]) < 0.01, `${height}`))
})

test('os recados do voo dizem de quem é o projeto, um por vez, e saem antes do convite final', () => {
  const { CREDIT, NOTES } = require('../src/components/home/sights.ts')
  const { total, pausa } = require('../src/components/home/voo.json')
  assert.ok(CREDIT.includes('ameno.studio'))
  assert.ok(NOTES.length >= 3 && NOTES.every(({ text }) => text.length <= 70), 'recado é curto')
  NOTES.forEach(({ from, to }, i) => {
    assert.ok(from > pausa && to - from >= 20, `recado ${i} fica tempo de ler`)
    if (i) assert.ok(from >= NOTES[i - 1].to, `recado ${i} não cobre o anterior`)
  })
  // O convite do fim do voo começa 30 pontos antes da última câmera.
  assert.ok(NOTES[NOTES.length - 1].to <= total - 1 - 30)
})

test('o embalo do voo responde na hora, para devagar e nunca descansa num borrão', () => {
  const { createCoast, FEEL } = require('../src/components/home/coast.ts')
  const { cena, borroes } = require('../src/components/home/voo.json')
  borroes.forEach(([from, to]) => assert.ok(from > cena[0] && from < to && to < cena[1]))
  const run = (coast, seconds, held) => { let now; for (let t = 0; t < seconds; t += 1 / 60) now = coast.step(1 / 60, held); return now }
  for (const feel of Object.values(FEEL)) {
    const coast = createCoast(feel, [[100, 120]])
    coast.roll(50)
    assert.ok(run(coast, 0.25) > 20, 'demora a responder')
    const late = run(coast, 0.5)
    assert.ok(late > 40 && late < 49.9, `embalo: ${late}`)
    assert.equal(run(coast, 8), 50)

    // Parou no borrão: segue no mesmo sentido, sem voltar atrás quando a rolagem continua.
    coast.roll(110)
    assert.equal(run(coast, 8, true), 110, 'com o dedo na tela o drone não anda sozinho')
    assert.equal(run(coast, 8), 120)
    coast.roll(115)
    assert.equal(run(coast, 1), 120)
    coast.roll(125)
    assert.equal(run(coast, 8), 125)
    coast.roll(105)
    assert.equal(run(coast, 8), 100)
    coast.roll(60)
    assert.equal(run(coast, 8), 60)
  }
})

test('toda página tem capa de link no tamanho certo e leve', async () => {
  const sharp = require('sharp')
  const names = ['home', 'projetos', 'sobre', 'cabine', 'sala-360', ...FRONTS.map(({ id }) => id), ...PROJECTS.map(({ slug }) => slug)]
  await Promise.all(names.map(async (name) => {
    const file = `public/og/${name}.jpg`
    assert.ok(fs.existsSync(file), `falta a capa do link: ${name} (rode npm run imagens)`)
    const { width, height } = await sharp(file).metadata()
    assert.deepEqual([width, height], [1200, 630], name)
    assert.ok(fs.statSync(file).size < 300_000, `${name}: o WhatsApp não mostra capa pesada`)
  }))
})

test('a cabine e o tour voltam ao site, medem e chamam no mesmo WhatsApp', () => {
  const measure = fs.readFileSync('public/experiences/medicao.js', 'utf8')
  const tracking = fs.readFileSync('src/lib/tracking.ts', 'utf8')
  const codes = [...tracking.matchAll(/NEXT_PUBLIC_\w+\?\.trim\(\) \|\| '([^']+)'/g)].map(([, code]) => code)
  assert.equal(codes.length, 2)
  codes.forEach((code) => assert.ok(measure.includes(`'${code}'`), code))
  assert.ok(measure.includes("'ameno_cookie_consent'"))

  const phone = WHATSAPP_URL.split('?')[0]
  for (const [route, folder] of [['cabine', 'bom-jesus'], ['sala-360', 'sala-360']]) {
    const html = fs.readFileSync(`public/experiences/${folder}/index.html`, 'utf8')
    for (const piece of [`<base href="/experiences/${folder}/">`, `href="https://ameno.studio/${route}"`, `https://ameno.studio/og/${route}.jpg`, `${phone}?text=`, 'id="leave"', 'src="../medicao.js"']) {
      assert.ok(html.includes(piece), `${route}: ${piece}`)
    }
    // O tour tem endereço curto direto; a cabine é uma página do site que mostra a navegação num quadro.
    if (route !== 'cabine') assert.ok(fs.readFileSync('next.config.ts', 'utf8').includes(`source: '/${route}', destination: '/experiences/${folder}/index.html'`), route)
  }
  for (const { slug, visit } of PROJECTS) if (visit) assert.match(visit.href, /^\/(cabine|sala-360)$/, slug)
})

test('endereços antigos levam ao lugar certo e o ponto da lista não sai do lugar', () => {
  assert.equal(newAddress('#casas'), '/arquitetura')
  assert.equal(newAddress('#central-parque'), '/portfolio/vista-parque')
  assert.equal(newAddress('#clinica-dra-michelle'), '/portfolio/casa-michelle')
  assert.equal(newAddress(''), undefined)
  PROJECTS.forEach(({ slug, page }) => {
    // Projeto com página própria (a cabine) leva direto a ela.
    assert.equal(newAddress(`#${slug}`), page ?? `/portfolio/${slug}`)
    assert.equal(newAddress(`#project-${slug}`), undefined)
  })
})
