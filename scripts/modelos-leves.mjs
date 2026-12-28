/*
 * Deixa os modelos 3D da página Produtos 3D leves. Rode depois de colocar um .glb novo em public/assets/3d:
 *   npm run modelos
 *
 * O site mostra os modelos numa cor só, então o arquivo do site guarda apenas a forma: sem materiais, sem texturas,
 * com as peças juntas e sem os triângulos que ninguém enxerga. O original do 3ds Max não é alterado.
 * Quem já passou por aqui é pulado.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { Matrix3, Matrix4, Quaternion, Vector3 } from 'three'

const FOLDER = 'public/assets/3d'
/** Desvio máximo da forma, em relação ao tamanho do modelo: 0,06% são 0,6 mm numa cadeira de 1 metro. */
const TOLERANCE = 0.0006
const GRID = 16383

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])

function parse(bytes) {
  const jsonLength = bytes.readUInt32LE(12)
  return { json: JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength)), bin: bytes.subarray(28 + jsonLength) }
}

let draco
/* Arquivos exportados com compressão Draco (Blender, por exemplo) precisam ser abertos antes. */
async function dracoModule() {
  if (!draco) {
    const folder = 'node_modules/three/examples/jsm/libs/draco/gltf'
    const code = readFileSync(join(folder, 'draco_decoder.js'), 'utf8')
    draco = await new Function('require', '__dirname', `${code};return DracoDecoderModule`)(createRequire(import.meta.url), folder)()
  }
  return draco
}

async function readDraco({ json, bin }, primitive) {
  const lib = await dracoModule()
  const { bufferView, attributes } = primitive.extensions.KHR_draco_mesh_compression
  const view = json.bufferViews[bufferView]
  const bytes = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)
  const buffer = new lib.DecoderBuffer()
  buffer.Init(new Int8Array(bytes), bytes.length)
  const decoder = new lib.Decoder()
  const mesh = new lib.Mesh()
  if (!decoder.DecodeBufferToMesh(buffer, mesh).ok()) throw new Error('Draco: malha ilegível')
  const read = (size, type, fill) => {
    const pointer = lib._malloc(size * 4)
    fill(pointer)
    const list = new type(lib.HEAPU8.buffer, pointer, size).slice()
    lib._free(pointer)
    return list
  }
  const vectors = (id) => read(mesh.num_points() * 3, Float32Array, (pointer) =>
    decoder.GetAttributeDataArrayForAllPoints(mesh, decoder.GetAttributeByUniqueId(mesh, id), lib.DT_FLOAT32, mesh.num_points() * 12, pointer))
  return {
    positions: vectors(attributes.POSITION),
    normals: vectors(attributes.NORMAL),
    indices: read(mesh.num_faces() * 3, Uint32Array, (pointer) => decoder.GetTrianglesUInt32Array(mesh, mesh.num_faces() * 12, pointer)),
  }
}

function readPlain({ json, bin }, primitive) {
  const read = (index) => {
    const accessor = json.accessors[index]
    const view = json.bufferViews[accessor.bufferView]
    const width = accessor.type === 'VEC3' ? 3 : 1
    const [size, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[accessor.componentType]
    const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
    const stride = view.byteStride ?? size * width
    const list = new (width === 3 ? Float32Array : Uint32Array)(accessor.count * width)
    for (let row = 0; row < accessor.count; row++)
      for (let column = 0; column < width; column++) list[row * width + column] = bin[get](start + row * stride + column * size)
    return list
  }
  const positions = read(primitive.attributes.POSITION)
  return {
    positions,
    normals: read(primitive.attributes.NORMAL),
    indices: primitive.indices === undefined ? Uint32Array.from({ length: positions.length / 3 }, (_, index) => index) : read(primitive.indices),
  }
}

/* Junta todas as peças, já no lugar em que aparecem na cena. */
async function merge(file) {
  const { json } = file
  const parts = []
  const visit = async (index, parent) => {
    const node = json.nodes[index]
    const local = node.matrix
      ? new Matrix4().fromArray(node.matrix)
      : new Matrix4().compose(new Vector3(...node.translation ?? [0, 0, 0]), new Quaternion(...node.rotation ?? [0, 0, 0, 1]), new Vector3(...node.scale ?? [1, 1, 1]))
    const world = new Matrix4().multiplyMatrices(parent, local)
    for (const primitive of json.meshes[node.mesh]?.primitives ?? []) {
      const part = primitive.extensions?.KHR_draco_mesh_compression ? await readDraco(file, primitive) : readPlain(file, primitive)
      const turn = new Matrix3().getNormalMatrix(world)
      const vector = new Vector3()
      for (let at = 0; at < part.positions.length; at += 3) {
        vector.fromArray(part.positions, at).applyMatrix4(world).toArray(part.positions, at)
        vector.fromArray(part.normals, at).applyMatrix3(turn).normalize().toArray(part.normals, at)
      }
      if (world.determinant() < 0) for (let at = 0; at < part.indices.length; at += 3) [part.indices[at], part.indices[at + 1]] = [part.indices[at + 1], part.indices[at]]
      parts.push(part)
    }
    for (const child of node.children ?? []) await visit(child, world)
  }
  for (const index of json.scenes[json.scene ?? 0].nodes) await visit(index, new Matrix4())

  const join = (key, type) => { const all = new type(parts.reduce((sum, part) => sum + part[key].length, 0)); let at = 0; for (const part of parts) { all.set(part[key], at); at += part[key].length } return all }
  let base = 0
  for (const part of parts) { for (let at = 0; at < part.indices.length; at++) part.indices[at] += base; base += part.positions.length / 3 }
  return { positions: join('positions', Float32Array), normals: join('normals', Float32Array), indices: join('indices', Uint32Array) }
}

/* Vértices iguais (separados só pela textura) viram um; triângulos sem área saem. */
function weld({ positions, normals, indices }) {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let at = 0; at < positions.length; at++) { min[at % 3] = Math.min(min[at % 3], positions[at]); max[at % 3] = Math.max(max[at % 3], positions[at]) }
  const step = Math.max(...max.map((value, axis) => value - min[axis])) / GRID
  const seen = new Map()
  const place = []
  const facing = []
  const target = new Uint32Array(positions.length / 3)
  for (let vertex = 0; vertex < target.length; vertex++) {
    const at = vertex * 3
    const cell = [0, 1, 2].map((axis) => Math.round((positions[at + axis] - min[axis]) / step))
    const key = `${cell}|${[0, 1, 2].map((axis) => Math.round(normals[at + axis] * 100))}`
    let index = seen.get(key)
    if (index === undefined) {
      index = place.length / 3
      seen.set(key, index)
      place.push(...cell)
      facing.push(normals[at], normals[at + 1], normals[at + 2])
    }
    target[vertex] = index
  }
  const same = (a, b) => place[a * 3] === place[b * 3] && place[a * 3 + 1] === place[b * 3 + 1] && place[a * 3 + 2] === place[b * 3 + 2]
  const kept = []
  for (let at = 0; at < indices.length; at += 3) {
    const [a, b, c] = [target[indices[at]], target[indices[at + 1]], target[indices[at + 2]]]
    if (!same(a, b) && !same(b, c) && !same(a, c)) kept.push(a, b, c)
  }
  return { positions: Float32Array.from(place), normals: Float32Array.from(facing), indices: Uint32Array.from(kept), min, step }
}

function pack({ positions, normals, indices, min, step }) {
  const [simple] = MeshoptSimplifier.simplifyWithAttributes(indices, positions, 3, normals, 3, [0.6, 0.6, 0.6], null, 0, TOLERANCE, ['Prune'])
  const [remap, count] = MeshoptEncoder.reorderMesh(simple, true, true)
  const place = new Uint16Array(count * 4)
  const facing = new Float32Array(count * 4)
  for (let from = 0; from < remap.length; from++) {
    const to = remap[from]
    if (to === 0xffffffff) continue
    place.set([positions[from * 3], positions[from * 3 + 1], positions[from * 3 + 2]], to * 4)
    facing.set([normals[from * 3], normals[from * 3 + 1], normals[from * 3 + 2], 0], to * 4)
  }
  const wide = count > 65535
  const order = wide ? simple : Uint16Array.from(simple)
  const max = [0, 1, 2].map((axis) => { let top = 0; for (let at = axis; at < place.length; at += 4) top = Math.max(top, place[at]); return top })
  const bytes = (list) => new Uint8Array(list.buffer, list.byteOffset, list.byteLength)
  const streams = [
    { data: MeshoptEncoder.encodeGltfBuffer(bytes(place), count, 8, 'ATTRIBUTES'), count, byteStride: 8, mode: 'ATTRIBUTES', target: 34962 },
    { data: MeshoptEncoder.encodeGltfBuffer(MeshoptEncoder.encodeFilterOct(facing, count, 4, 8), count, 4, 'ATTRIBUTES'), count, byteStride: 4, mode: 'ATTRIBUTES', filter: 'OCTAHEDRAL', target: 34962 },
    { data: MeshoptEncoder.encodeGltfBuffer(bytes(order), order.length, wide ? 4 : 2, 'TRIANGLES'), count: order.length, byteStride: wide ? 4 : 2, mode: 'TRIANGLES', target: 34963 },
  ]

  let packed = 0
  let open = 0
  const bufferViews = streams.map(({ data, count: rows, byteStride, mode, filter, target }) => {
    const view = {
      buffer: 1, byteOffset: open, byteLength: rows * byteStride, ...(target === 34962 && { byteStride }), target,
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: packed, byteLength: data.length, byteStride, count: rows, mode, ...(filter && { filter }) } },
    }
    packed += Math.ceil(data.length / 4) * 4
    open += Math.ceil(rows * byteStride / 4) * 4
    return view
  })
  const json = {
    asset: { version: '2.0', generator: 'ameno.studio modelos-leves' },
    extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, translation: min, scale: [step, step, step] }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2 }] }],
    accessors: [
      { bufferView: 0, componentType: 5123, count, type: 'VEC3', min: [0, 0, 0], max },
      { bufferView: 1, componentType: 5120, normalized: true, count, type: 'VEC3' },
      { bufferView: 2, componentType: wide ? 5125 : 5123, count: order.length, type: 'SCALAR' },
    ],
    bufferViews,
    buffers: [{ byteLength: packed }, { byteLength: open, extensions: { EXT_meshopt_compression: { fallback: true } } }],
  }

  const text = Buffer.from(JSON.stringify(json))
  const head = Buffer.alloc(Math.ceil(text.length / 4) * 4, 0x20)
  text.copy(head)
  const body = Buffer.alloc(packed)
  streams.forEach(({ data }, index) => body.set(data, bufferViews[index].extensions.EXT_meshopt_compression.byteOffset))
  const chunk = (type, data) => { const start = Buffer.alloc(8); start.writeUInt32LE(data.length, 0); start.write(type, 4, 'latin1'); return Buffer.concat([start, data]) }
  const content = Buffer.concat([chunk('JSON', head), chunk('BIN\0', body)])
  const start = Buffer.alloc(12)
  start.write('glTF', 0, 'latin1')
  start.writeUInt32LE(2, 4)
  start.writeUInt32LE(12 + content.length, 8)
  return { bytes: Buffer.concat([start, content]), triangles: simple.length / 3 }
}

const only = process.argv[2]
let before = 0
let after = 0
for (const slug of readdirSync(FOLDER).filter((name) => (!only || name === only) && statSync(join(FOLDER, name)).isDirectory())) {
  for (const name of readdirSync(join(FOLDER, slug)).filter((file) => file.endsWith('.glb'))) {
    const path = join(FOLDER, slug, name)
    const original = readFileSync(path)
    const file = parse(original)
    if (file.json.extensionsUsed?.includes('EXT_meshopt_compression')) { before += original.length; after += original.length; continue }
    const whole = await merge(file)
    const { bytes, triangles } = pack(weld(whole))
    writeFileSync(path, bytes)
    before += original.length
    after += bytes.length
    console.log(`${name}: ${Math.round(original.length / 1024)} KB -> ${Math.round(bytes.length / 1024)} KB, ${Math.round(whole.indices.length / 3)} -> ${triangles} triângulos`)
  }
}
console.log(`Total: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`)
