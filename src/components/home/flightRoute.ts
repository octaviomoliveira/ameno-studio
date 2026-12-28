/* Onde o drone está em cada ponto da rolagem, com a cena dos técnicos no meio. Tudo em quadros do voo. */
import type { Format } from './filmFile'

/** A Porsche já estacionou e a imagem quase não muda mais: a cena pode entrar. */
export const PARKED = 266
/** O quadro parado que fica por baixo da cena. */
const STILL = 282
/** O drone começa a voltar. */
export const LEAVING = 297
/** Rolagem a mais com os técnicos na tela, para quem assiste rolando de leve. A altura da seção no CSS conta com ela. */
export const WATCH: Record<Format, number> = { d: 118, m: 200 }
/** O convite final começa a aparecer quando falta isto para a última câmera. */
export const INVITE = 30
/** Quando o drone chega sozinho à última câmera, ainda falta rolar isto: dá tempo de ver o convite. */
export const RUNWAY = INVITE + 2

type Route = {
  last: number
  watch: number
  /** A cena entrou: a rolagem a mais fica com ela. Sem cena, a volta do drone ocupa essa rolagem. */
  held: boolean
  /** O drone voou sozinho até o fim e está RUNWAY à frente da rolagem. Voltando, a vantagem se desfaz aos poucos. */
  ahead: boolean
}

export function placeAt(at: number, { last, watch, held, ahead }: Route) {
  if (at <= PARKED) return at
  if (!held) return PARKED + ((at - PARKED) * (last - PARKED)) / (last + watch - PARKED)
  const place = Math.max(Math.min(at, STILL), at - watch)
  if (!ahead) return place
  return place + RUNWAY * Math.min(1, Math.max(0, (place - LEAVING) / (last - RUNWAY - LEAVING)))
}

/** O mesmo ponto da rolagem quando o celular gira e o formato muda. No meio da cena, ela recomeça. */
export function sameSpot(at: number, from: Format, to: Format) {
  if (at <= PARKED) return at
  return at < LEAVING + WATCH[from] ? PARKED + 4 : at - WATCH[from] + WATCH[to]
}
