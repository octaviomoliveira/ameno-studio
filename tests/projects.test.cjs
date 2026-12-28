/* eslint-disable @typescript-eslint/no-require-imports */
// Confere o padrão dos projetos: um projeto novo mal cadastrado não chega ao ar.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const zlib = require('node:zlib')
const { PROJECTS } = require('../src/lib/projects.ts')
const { FRONTS } = require('../src/lib/fronts.ts')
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

test('a cena dos técnicos está inteira e a rolagem passa por ela sem tranco', () => {
  const { INVITE, LEAVING, PARKED, placeAt, RUNWAY, sameSpot, WATCH } = require('../src/components/home/flightRoute.ts')
  const { marca, video } = require('../src/components/home/equipe.json')
  const { total, pausa } = require('../src/components/home/voo.json')
  const css = fs.readFileSync('src/components/home/Flight.module.css', 'utf8')
  const heights = [...css.matchAll(/height: calc\(100svh \+ (\d+)svh\)/g)].map(([, height]) => Number(height))
  const last = total - 1
  assert.ok(RUNWAY >= INVITE, 'o drone não chega sozinho com o convite já na tela')

  for (const [format, height, density] of [['d', heights[0], 1.27], ['m', heights[1], 1]]) {
    const { peso, total: frames, recuo } = video[format]
    const seen = new Set()
    for (const [frame, kind] of unpack(`equipe/${marca}-${format}.bin`, peso)) {
      assert.equal(kind === 0, frame % 96 === 0, `${format} ${frame}`)
      seen.add(frame)
    }
    assert.equal(seen.size, frames)
    assert.equal(Math.max(...seen), frames - 1)
    // O drone recua por baixo da cena no ritmo do render: dois quadros dela para cada um do voo.
    assert.ok(LEAVING + (frames - recuo) / 2 < last - RUNWAY, format)

    // A altura da seção acompanha a rolagem a mais da cena: o voo continua pedindo o mesmo tanto de dedo.
    const watch = WATCH[format]
    const length = last - pausa + watch
    assert.ok(Math.abs(height / length - density) < 0.01, `${format}: ${height / length} de altura por quadro`)

    for (const [held, ahead] of [[false, false], [true, false], [true, true]]) {
      const route = { last, watch, held, ahead }
      let before = placeAt(pausa, route)
      assert.equal(before, pausa)
      for (let at = pausa; at <= last + watch; at += 0.25) {
        const now = placeAt(at, route)
        assert.ok(now >= before && now - before < 0.4, `${format} ${at}: de ${before} para ${now}`)
        before = now
      }
      // Sozinho na frente, o drone chega antes e espera a rolagem.
      assert.equal(before, ahead ? last + RUNWAY : last)
      if (ahead) assert.equal(placeAt(last + watch - RUNWAY, route), last)
    }

    // Girar o celular mostra o mesmo lugar do voo.
    const other = format === 'd' ? 'm' : 'd'
    const seenIn = (at, side) => placeAt(at, { last, watch: WATCH[side], held: true, ahead: false })
    for (const at of [pausa, 180, PARKED, LEAVING + watch, last + watch]) assert.equal(seenIn(sameSpot(at, format, other), other), seenIn(at, format))
    assert.ok(sameSpot(PARKED + watch / 2, format, other) < LEAVING)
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
    assert.ok(fs.readFileSync('next.config.ts', 'utf8').includes(`source: '/${route}', destination: '/experiences/${folder}/index.html'`), route)
  }
  for (const { slug, visit } of PROJECTS) if (visit) assert.match(visit.href, /^\/(cabine|sala-360)$/, slug)
})

test('endereços antigos levam ao lugar certo e o ponto da lista não sai do lugar', () => {
  assert.equal(newAddress('#casas'), '/arquitetura')
  assert.equal(newAddress('#central-parque'), '/portfolio/vista-parque')
  assert.equal(newAddress('#clinica-dra-michelle'), '/portfolio/casa-michelle')
  assert.equal(newAddress(''), undefined)
  PROJECTS.forEach(({ slug }) => {
    assert.equal(newAddress(`#${slug}`), `/portfolio/${slug}`)
    assert.equal(newAddress(`#project-${slug}`), undefined)
  })
})
