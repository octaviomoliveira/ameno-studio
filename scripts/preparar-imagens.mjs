/*
 * Prepara as imagens do site. Rode depois de mexer em src/lib/projects.ts ou src/lib/fronts.ts:
 *   npm run imagens
 *
 * 1. Mede as fotos dos projetos, para a galeria reservar o espaço certo antes de carregar.
 * 2. Monta a capa que aparece quando alguém manda o link no WhatsApp, uma por página, em public/og.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { DOORS, FRONTS } from '../src/lib/fronts.ts'
import { PROJECTS } from '../src/lib/projects.ts'

const WIDTH = 1200
const HEIGHT = 630
const GAP = 6
const LIGHT = '#e8e8e0'

const files = [...new Set(PROJECTS.flatMap(({ cover, covers, images }) => [cover, ...Object.values(covers ?? {}), ...images.map(({ src }) => src)]))].sort()
const sizes = Object.fromEntries(await Promise.all(files.map(async (src) => {
  const { width, height } = await sharp(`public${src}`).metadata()
  return [src, [width, height]]
})))
writeFileSync('src/lib/image-sizes.json', `{\n${Object.entries(sizes).map(([src, size]) => `  ${JSON.stringify(src)}: ${JSON.stringify(size)}`).join(',\n')}\n}\n`)
console.log(`${files.length} imagens medidas`)

/* Foto deitada ocupa a capa toda. Foto em pé divide o espaço com as seguintes do projeto. */
function projectShots({ cover, images }) {
  const ratio = sizes[cover][0] / sizes[cover][1]
  const count = ratio >= 1.25 ? 1 : ratio >= 0.7 ? 2 : 3
  const others = images.filter(({ kind, src }) => !kind && src !== cover).map(({ src }) => src)
  return [cover, ...others].slice(0, count).map((src) => ({ src }))
}

const covers = {
  // A home abre em três portas: a capa mostra uma casa, um interior e o comercial.
  home: [...DOORS.slice(0, 2).map(({ door }) => ({ src: door.src })), { src: '/home/cabine-ppf.webp' }],
  projetos: ['casa-gustavo/fundos', 'rafael-dayane/contraluz-cortina', 'delicias-da-ana/atendimento-01'].map((file) => ({ src: `/projects/autorais/${file}.webp` })),
  sobre: [{ src: '/about/octavio-oliveira.webp' }, { src: '/projects/autorais/rafael-dayane/painel-nogueira.webp' }],
  cabine: [{ src: '/experiences/bom-jesus/media/r035/General_1920w.webp' }],
  'sala-360': [{ src: '/experiences/sala-360/abertura.webp' }],
  ...Object.fromEntries(FRONTS.map(({ id, shots }) => [id, shots])),
  ...Object.fromEntries(PROJECTS.map((project) => [project.slug, projectShots(project)])),
}

const logo = await sharp('public/brand/logo.svg', { density: 300 }).resize({ width: 168 }).png().toBuffer()
const whiteLogo = await sharp(logo).negate({ alpha: false }).toBuffer()
const { height: logoHeight } = await sharp(logo).metadata()
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="260"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".72"/></linearGradient></defs><rect width="${WIDTH}" height="260" fill="url(#g)"/></svg>`)

async function tile({ src, whole }, width) {
  const image = sharp(`public${src}`)
  if (whole) {
    // Desenho ou móvel em fundo branco entra inteiro, sobre o tom claro do site.
    const input = await image.flatten({ background: '#fff' }).resize(width - 90, HEIGHT - 90, { fit: 'inside' }).toBuffer()
    return sharp({ create: { width, height: HEIGHT, channels: 3, background: LIGHT } }).composite([{ input, blend: 'multiply' }]).png().toBuffer()
  }
  // O corte guarda mais do chão que do céu: é embaixo que ficam a entrada, os móveis e as pessoas.
  const { width: from, height: tall } = await image.metadata()
  const scale = Math.max(width / from, HEIGHT / tall)
  const size = { width: Math.round(from * scale), height: Math.round(tall * scale) }
  return image.resize(size).extract({ left: Math.floor((size.width - width) / 2), top: Math.floor((size.height - HEIGHT) * 0.68), width, height: HEIGHT }).png().toBuffer()
}

async function build([name, shots]) {
  const width = Math.floor((WIDTH - GAP * (shots.length - 1)) / shots.length)
  const parts = await Promise.all(shots.map((shot) => tile(shot, width)))
  const layers = parts.map((input, index) => ({ input, left: index * (width + GAP), top: 0 }))
  if (!shots[0].whole) layers.push({ input: shade, left: 0, top: HEIGHT - 260 })
  layers.push({ input: shots[0].whole ? logo : whiteLogo, left: 44, top: HEIGHT - 40 - logoHeight })
  const { size } = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#0a0a0a' } })
    .composite(layers).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/og/${name}.jpg`)
  return size
}

mkdirSync('public/og', { recursive: true })
const weights = await Promise.all(Object.entries(covers).map(build))
console.log(`${weights.length} capas de link, a maior com ${Math.round(Math.max(...weights) / 1024)} KB`)
