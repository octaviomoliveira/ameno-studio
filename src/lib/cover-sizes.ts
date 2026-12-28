import sizes from './image-sizes.json'

const ratioOf = (src: string) => {
  const [width, height] = (sizes as unknown as Record<string, [number, number]>)[src] ?? [4, 3]
  return width / height
}
const round = (value: number) => Number(value.toFixed(1))

/* Uma foto deitada que preenche um quadro em pé aparece mais larga que o quadro, porque os lados são
   cortados. Estas contas pedem a foto nesse tamanho real; com a largura do quadro, ela seria ampliada
   e perderia nitidez. */

/** Quadro que ocupa a altura da tela: metade direita no computador, topo da tela no celular. */
export const sceneSizes = (src: string) => {
  const ratio = ratioOf(src)
  return `(max-width: 900px) max(100vw, ${round(60 * ratio)}vh), max(56vw, ${round(100 * ratio)}vh)`
}

/** Quadro de proporção fixa: multiplica a largura pelo que sobra da foto para fora dele. */
export const frameWidth = (src: string, vw: number, frame: number) => `${Math.ceil(vw * Math.max(1, ratioOf(src) / frame))}vw`
