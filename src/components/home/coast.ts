/*
 * O embalo do voo, como uma roleta: responde na hora e vai parando devagar. Se a rolagem acaba num trecho
 * borrado pelo movimento da câmera, o drone segue até a próxima imagem nítida, como a bolinha na casa.
 * Tudo em pontos do voo. A página em si não anda: só o drone.
 */

type Feel = {
  /** Parte que responde na hora, de 0 a 1. O resto é o embalo. */
  grip: number
  /** Tempo de cada parte, em segundos. */
  quick: number
  slow: number
  /** O embalo nunca fica mais longe que isto da rolagem. */
  leash: number
}

/* O celular já tem embalo próprio ao soltar o dedo: aqui o do site é menor. */
export const FEEL: Record<'mouse' | 'touch', Feel> = {
  mouse: { grip: 0.6, quick: 0.22, slow: 0.9, leash: 40 },
  touch: { grip: 0.7, quick: 0.16, slow: 0.6, leash: 24 },
}
/* Sem rolagem por este tempo, em segundos, a página parou. */
const STILL = 0.15
/* Até a imagem nítida o drone vai neste ritmo, em pontos por segundo: um pouco acima do render. */
const GLIDE = 16
/* Mais perto que isto, chegou. */
const CLOSE = 0.03

export type Range = readonly [from: number, to: number]

export function createCoast({ grip, quick, slow, leash }: Feel, blurs: readonly Range[]) {
  /** Onde a rolagem está. */
  let goal = 0
  /** Onde o drone quer parar: a rolagem ou, num trecho borrado, a saída dele. */
  let aim = 0
  let near = 0
  let far = 0
  let way = 1
  let still = 0
  let pocket: number | null = null

  return {
    /** A rolagem foi para `next`. */
    roll(next: number) {
      if (next === goal) return
      way = next > goal ? 1 : -1
      goal = next
      still = 0
      const blur = blurs.find(([from, to]) => goal > from && goal < to)
      // Quem continua no mesmo sentido não volta atrás: o drone espera a rolagem alcançar.
      if (pocket !== null && (!blur || pocket !== blur[way > 0 ? 1 : 0])) pocket = null
      if (pocket === null) aim = goal
    },
    /** Vai direto para `next`, sem embalo. */
    place(next: number) {
      goal = aim = near = far = next
      pocket = null
    },
    /** Passaram `seconds`. Devolve onde o drone está. `held`: há um dedo na tela, então nada anda sozinho. */
    step(seconds: number, held = false) {
      still = held ? 0 : still + seconds
      if (still > STILL && pocket === null) {
        const blur = blurs.find(([from, to]) => goal > from && goal < to)
        if (blur) pocket = blur[way > 0 ? 1 : 0]
      }
      if (pocket !== null) {
        const left = pocket - aim
        aim += Math.sign(left) * Math.min(Math.abs(left), held ? 0 : GLIDE * seconds)
      }
      near += (aim - near) * (1 - Math.exp(-seconds / quick))
      far += (aim - far) * (1 - Math.exp(-seconds / slow))
      far = Math.min(aim + leash, Math.max(aim - leash, far))
      if (Math.abs(aim - near) + Math.abs(aim - far) < CLOSE) near = far = aim
      return near * grip + far * (1 - grip)
    },
  }
}
