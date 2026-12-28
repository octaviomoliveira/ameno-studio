/*
 * Desenha o voo na placa de vídeo. Os quadros abertos ficam guardados nela, prontos para aparecer.
 * Entre um quadro e o seguinte, a imagem vira uma malha e cada região anda no seu ritmo: a parede
 * colada na câmera corre pela tela enquanto o fundo quase não se mexe.
 */
const VERTEX = `
attribute vec2 place;
attribute float across, down;
uniform float amount, reach;
uniform vec2 cover;
varying vec2 spot;
void main() {
  vec2 drift = vec2(across * abs(across), down * abs(down)) * reach * amount;
  // A beira da imagem só anda para fora, senão apareceria o fundo.
  drift = mix(drift, min(drift, 0.0), step(place, vec2(0.0)));
  drift = mix(drift, max(drift, 0.0), step(vec2(1.0), place));
  spot = place;
  gl_Position = vec4((place + drift - 0.5) * cover, 0.0, 1.0);
}`
/* Ampliação nítida (Catmull-Rom): a tela costuma ter mais pontos que o quadro. */
const FRAGMENT = `
precision highp float;
varying vec2 spot;
uniform sampler2D frame;
uniform vec2 size;
void main() {
  vec2 at = spot * size - 0.5;
  vec2 f = fract(at);
  vec2 base = floor(at) + 0.5;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 p0 = (base - 1.0) / size;
  vec2 p12 = (base + w2 / w12) / size;
  vec2 p3 = (base + 2.0) / size;
  vec4 color = texture2D(frame, p12) * w12.x * w12.y
    + texture2D(frame, vec2(p12.x, p0.y)) * w12.x * w0.y
    + texture2D(frame, vec2(p0.x, p12.y)) * w0.x * w12.y
    + texture2D(frame, vec2(p3.x, p12.y)) * w3.x * w12.y
    + texture2D(frame, vec2(p12.x, p3.y)) * w12.x * w3.y;
  gl_FragColor = vec4(color.rgb / color.a, 1.0);
}`

/** Um pouco maior que a tela, para a beira do quadro não aparecer. */
const OVERSCAN = 1.012

/** Como as regiões andam num pedaço do voo: a partir do quadro `from`, `count` passagens. */
export type Drifts = { from: number; count: number; data: ArrayBuffer }

export function createStage(canvas: HTMLCanvasElement, [width, height]: number[], [columns, rows, reach]: number[]) {
  // Sem placa de vídeo o voo iria aos trancos e pesaria demais: melhor a cabine parada.
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true })
  const program = gl?.createProgram()
  if (!gl || !program || gl.isContextLost()) return null
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const places: number[] = []
  const cells: number[] = []
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      const i = places.length / 2
      places.push(x / columns, y / rows)
      if (x < columns && y < rows) cells.push(i, i + 1, i + columns + 1, i + 1, i + columns + 2, i + columns + 1)
    }
  }
  const points = places.length / 2
  const buffers: WebGLBuffer[] = []
  const fill = (target: number, data: AllowSharedBufferSource) => {
    const buffer = gl.createBuffer()
    buffers.push(buffer)
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return buffer
  }
  const [place, across, down] = ['place', 'across', 'down'].map((name) => gl.getAttribLocation(program, name))
  const [amount, scale, cover, size] = ['amount', 'reach', 'cover', 'size'].map((name) => gl.getUniformLocation(program, name))
  fill(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(cells))
  fill(gl.ARRAY_BUFFER, new Float32Array(places))
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)
  gl.uniform1f(scale, reach)
  gl.uniform2f(size, width, height)

  const textures: WebGLTexture[] = []
  const paths: { from: number; count: number; buffer: WebGLBuffer }[] = []

  return {
    /** Guarda um quadro na gaveta `slot`. */
    put(slot: number, frame: VideoFrame) {
      const fresh = !textures[slot]
      if (fresh) textures[slot] = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, textures[slot])
      if (fresh) {
        for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame)
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, frame)
      }
    },
    follow({ from, count, data }: Drifts) {
      paths.push({ from, count, buffer: fill(gl.ARRAY_BUFFER, data) })
    },
    /** Mostra o quadro `index`, da gaveta `slot`, levado `away` quadros para a frente ou para trás. */
    draw(slot: number, index: number, away: number) {
      const pair = away < 0 ? index - 1 : index
      const path = paths.find(({ from, count }) => pair >= from && pair < from + count)
      if (path) {
        // Para cada passagem, ida e volta; em cada uma, o andar de cada ponto na horizontal e depois na vertical.
        const start = ((pair - path.from) * 2 + Number(away < 0)) * points * 2
        gl.bindBuffer(gl.ARRAY_BUFFER, path.buffer)
        gl.enableVertexAttribArray(across)
        gl.enableVertexAttribArray(down)
        gl.vertexAttribPointer(across, 1, gl.BYTE, true, 0, start)
        gl.vertexAttribPointer(down, 1, gl.BYTE, true, 0, start + points)
      } else {
        gl.disableVertexAttribArray(across)
        gl.disableVertexAttribArray(down)
      }
      const wide = Math.max(canvas.width, (canvas.height / height) * width) * OVERSCAN
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(cover, (2 * wide) / canvas.width, (-2 * wide * height) / width / canvas.height)
      gl.uniform1f(amount, Math.abs(away))
      gl.bindTexture(gl.TEXTURE_2D, textures[slot])
      gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0)
    },
    /** Solta a memória, mas não o canvas: girar o celular monta outro voo no mesmo lugar. */
    destroy() {
      textures.forEach((texture) => gl.deleteTexture(texture))
      buffers.forEach((buffer) => gl.deleteBuffer(buffer))
      gl.deleteProgram(program)
    },
  }
}
