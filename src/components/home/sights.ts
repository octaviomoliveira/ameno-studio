/** O que o drone mostra de perto, com os quadros do voo em que cada legenda aparece. */
export const SIGHTS = [
  { label: 'Espelho bronze inclinado', from: 62, to: 88 },
  { label: 'Quadros de capacetes', from: 100, to: 126 },
  { label: 'Bancada em mármore', from: 134, to: 154 },
  { label: 'Painel multimídia', from: 160, to: 184 },
]

/** Assinatura que fica na tela durante o voo: quem vê sabe de quem é o projeto. */
export const CREDIT = 'Projeto ameno.studio'

/**
 * Recados curtos sobre o projeto, um por vez, no alto da tela: o que é, para quem foi e quem fez.
 * `from` e `to` são quadros do voo. Só entra aqui o que está na ficha do projeto (projects.ts) ou aparece no filme.
 */
export const NOTES = [
  { text: 'Cabine de PPF projetada para a Bom Jesus Blindados.', from: 64, to: 132 },
  { text: 'Um espaço para aplicar película de proteção na pintura dos carros.', from: 138, to: 206 },
  { text: 'O teto inteiro é luz, para mostrar cada detalhe da pintura.', from: 212, to: 276 },
  { text: 'Simulação: a equipe aplicando a película.', from: 290, to: 498 },
  { text: 'Nada aqui é foto. Projeto e imagens 3D de Octávio Oliveira.', from: 510, to: 560 },
]
