/* eslint-disable @typescript-eslint/no-require-imports */
// ameno.studio/planta vai no direct do Instagram: o link não pode quebrar nem aparecer no Google.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { PLANTA_BRIEF, projectWhatsappUrl } = require('../src/lib/contact.ts')

const read = (file) => fs.readFileSync(file, 'utf8')
const page = read('src/app/planta/page.tsx')

test('a planta tem as 8 imagens, o PDF e a capa do link', () => {
  for (let number = 1; number <= 8; number += 1) {
    assert.ok(page.includes(`./paginas/0${number}.jpg`), `imagem ${number} fora da página`)
    assert.ok(fs.existsSync(`src/app/planta/paginas/0${number}.jpg`), `imagem ${number}`)
  }
  for (const file of ['/planta/Casa_de_65m2_ameno_studio.pdf', '/og/planta.jpg']) {
    assert.ok(page.includes(file) && fs.existsSync(`public${file}`), file)
  }
})

test('a planta chama o WhatsApp por link direto, com a mesma mensagem no botão flutuante', () => {
  const url = new URL(projectWhatsappUrl(PLANTA_BRIEF))
  assert.equal(url.host, 'wa.me')
  assert.equal(
    url.searchParams.get('text'),
    'Olá Octávio! Vi o projeto Casa de 65 m² no site ameno.studio e quero conversar sobre o projeto de uma casa.',
  )
  assert.ok(page.includes('projectWhatsappUrl(PLANTA_BRIEF)'))
  assert.ok(!page.includes('"/whatsapp"'), 'o link curto não conta no pixel')
  assert.match(read('src/app/layout.tsx'), /'\/planta'[:,] PLANTA_BRIEF/)
})

test('a planta fica fora do Google, do menu, do rodapé, do portfólio e do sitemap', async () => {
  const { default: config } = require('../next.config.ts')
  const rule = (await config.headers()).find(({ source }) => source === '/planta/:path*')
  assert.deepEqual(rule?.headers, [{ key: 'X-Robots-Tag', value: 'noindex' }])
  assert.match(page, /robots: \{ index: false \}/)

  const linked = fs.readdirSync('src', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/'))
    .filter((file) => !['src/app/planta/page.tsx', 'src/app/layout.tsx', 'src/lib/contact.ts'].includes(file))
    .filter((file) => /\/planta(?![\w-])/.test(read(file)))
  assert.deepEqual(linked, [])
})
