// Versões leves da cabine interativa, para celular e internet lenta.
// Lê a lista de percursos da própria cabine e só cria o que falta. Precisa do ffmpeg.
// Uso: node scripts/cabine-leve.mjs
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, renameSync, statSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import sharp from 'sharp'

const CABIN = 'public/experiences/bom-jesus'
const page = vm.createContext({})
for (const file of ['data.js', 'lights.js', 'navigation.js']) vm.runInContext(readFileSync(path.join(CABIN, file), 'utf8'), page)
const files = JSON.parse(vm.runInContext('JSON.stringify(Object.values(clips).flatMap(({ src, poster }) => [src, poster]).map((src) => [src, lighten(src)]))', page))
const missing = [...new Map(files)].filter(([, light]) => !existsSync(path.join(CABIN, light)))
if (missing.length) mkdirSync(path.join(CABIN, path.dirname(missing[0][1])), { recursive: true })

const encode = (from, to) => new Promise((resolve, reject) => {
  const draft = to.replace(/\.mp4$/, '.parcial.mp4')
  spawn('ffmpeg', ['-v', 'error', '-y', '-hwaccel', 'auto', '-i', from, '-an', '-vf', 'scale=1920:1080:flags=lanczos,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-maxrate', '8M', '-bufsize', '16M', '-profile:v', 'high', '-g', '120',
    '-movflags', '+faststart', '-threads', '6', draft], { stdio: 'inherit' })
    .on('error', reject)
    .on('exit', (code) => (code ? reject(new Error(`ffmpeg parou em ${from}`)) : resolve(renameSync(draft, to))))
})

let done = 0
const work = async () => {
  for (let next = missing.shift(); next; next = missing.shift()) {
    const [from, to] = next.map((file) => path.join(CABIN, file))
    if (to.endsWith('.mp4')) await encode(from, to)
    else await sharp(from).resize({ width: 1920 }).webp({ quality: 80 }).toFile(to)
    console.log(`${++done} ${path.basename(to)} ${(statSync(to).size / 1e6).toFixed(2)} MB`)
  }
}
await Promise.all([work(), work(), work()])
console.log('pronto')
