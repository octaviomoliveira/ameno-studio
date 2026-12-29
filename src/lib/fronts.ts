import type { FrontId } from './projects'

type Shot = { src: string; alt: string; /** Imagem recortada em fundo branco, mostrada inteira. */ whole?: boolean }

export type Front = {
  id: FrontId
  name: string
  /** A fala deste capítulo da história. */
  line: string
  text: string
  /** Como a frente aparece no Google. */
  title: string
  description: string
  /** Botão na abertura da página da frente e na porta dela, na home. */
  action: string
  /** Convite no fim da página da frente. */
  invite: string
  /** Resposta já marcada em "O que você precisa?" e assunto da mensagem no WhatsApp. */
  brief: string
  shots: [Shot, Shot]
  /** A foto da porta na home. `focus` é a parte que não pode ser cortada. */
  door?: Shot & { focus?: string; /** Produto em fundo branco: entra inteiro, sem corte. */ whole?: boolean }
}

const AUTORAIS = '/projects/autorais'
const PELICANO = '/assets/3d/poltrona-pelicano/poltrona-pelicano-render'

/** O filme curto do voo da cabine, que toca sozinho na home, e a capa dele. Gerar de novo: scripts/voo-leve.py. */
export const FLIGHT_LOOP = '/home/voo-leve.mp4'
export const FLIGHT_STILL = '/home/voo-leve.webp'
/** O mesmo filme em tamanho de tela cheia, para a abertura da home no computador. */
export const FLIGHT_WIDE = '/home/voo-abertura.mp4'
export const FLIGHT_WIDE_STILL = '/home/voo-abertura.webp'

/* As frentes do site, na ordem em que a história é contada: do terreno à cadeira. Cada uma tem a sua página. */
export const FRONTS: Front[] = [
  {
    id: 'arquitetura',
    name: 'Casas',
    line: 'Começa num terreno.',
    text: 'Projeto de casas e fachadas, da primeira planta aos desenhos para a obra.',
    title: 'Projetos de casas e fachadas em Recife',
    description: 'Projetos de casas e reformas de fachada, em Recife e online. Você vê a casa pronta em 3D antes de começar a obra.',
    action: 'Ver casas',
    invite: 'Quer uma casa assim?',
    brief: 'Casa',
    shots: [
      { src: `${AUTORAIS}/casa-gustavo/planta-humanizada.webp`, alt: 'Planta de uma casa térrea num terreno estreito', whole: true },
      { src: `${AUTORAIS}/casa-gustavo/fachada.webp`, alt: 'A mesma casa pronta, com garagem coberta e jardim' },
    ],
    door: { src: `${AUTORAIS}/casa-gustavo/fachada.webp`, alt: 'Casa térrea com garagem coberta e jardim na frente', focus: '50% 62%' },
  },
  {
    id: 'interiores',
    name: 'Interiores',
    line: 'Aí a porta se abre.',
    text: 'Salas, quartos e cozinhas com móveis sob medida, materiais e luz escolhidos em 3D.',
    title: 'Projetos de interiores em Recife',
    description: 'Projetos de interiores para salas, quartos e cozinhas, com marcenaria sob medida e iluminação, em Recife e online.',
    action: 'Ver interiores',
    invite: 'Quer um ambiente assim?',
    brief: 'Interiores',
    shots: [
      { src: `${AUTORAIS}/rafael-dayane/antes-01.webp`, alt: 'Sala de apartamento vazia, com piso claro' },
      { src: `${AUTORAIS}/rafael-dayane/contraluz-cortina.webp`, alt: 'A sala projetada, com sofá verde, tapete e painel em nogueira' },
    ],
    door: { src: `${AUTORAIS}/rafael-dayane/mesa-portal.webp`, alt: 'Sala com painel em nogueira, rack e mesa de jantar ao fundo' },
  },
  {
    id: 'comercial',
    name: 'Comercial',
    line: 'A porta vira loja.',
    text: 'Lanchonete, barbearia, cabine de PPF: lugares bonitos de ver e fáceis de trabalhar.',
    title: 'Arquitetura comercial em Recife',
    description: 'Projetos para lojas, restaurantes e espaços de serviço, em Recife e online: planta, fachada, móveis e iluminação.',
    action: 'Ver projetos',
    invite: 'Quer um espaço assim?',
    brief: 'Comercial',
    shots: [
      { src: `${AUTORAIS}/delicias-da-ana/antes-salao-interno.webp`, alt: 'Ponto comercial vazio e gasto, antes da reforma' },
      { src: `${AUTORAIS}/delicias-da-ana/atendimento-01.webp`, alt: 'O mesmo salão projetado como lanchonete' },
    ],
    // Nesta porta o voo da cabine toca sozinho; a foto é o primeiro quadro dele.
    door: { src: FLIGHT_STILL, alt: 'Cabine de PPF com teto iluminado, quadros de capacetes e uma Porsche verde', focus: '62% 50%' },
  },
  {
    id: 'empreendimentos',
    name: 'Empreendimentos',
    line: 'A loja vira prédio.',
    text: 'Imagens 3D para construtoras venderem o que ainda não foi construído.',
    title: 'Imagens 3D para empreendimentos',
    description: 'Imagens 3D de prédios, condomínios e áreas comuns para construtoras e incorporadoras divulgarem o lançamento.',
    action: 'Ver imagens',
    invite: 'Quer imagens assim?',
    brief: 'Imagens 3D',
    shots: [
      { src: '/projects/raizes-manha.webp', alt: 'Torres residenciais no fim da tarde' },
      { src: '/renders/raizes-fachada-noite.webp', alt: 'As mesmas torres à noite, com a portaria iluminada' },
    ],
    door: { src: '/renders/raizes-fachada-noite.webp', alt: 'Torres residenciais à noite, com a portaria iluminada', focus: '50% 70%' },
  },
  {
    id: 'produtos-3d',
    name: 'Produtos 3D',
    line: 'E tudo cabe numa cadeira.',
    text: 'Modelos 3D de móveis e objetos, para catálogos, lojas e projetos.',
    title: 'Modelos 3D de móveis e produtos',
    description: 'Modelagem 3D de cadeiras, poltronas, móveis e objetos para marcas, lojas e arquitetos. Gire os modelos no navegador.',
    action: 'Ver modelos',
    invite: 'Quer modelos assim?',
    brief: 'Modelo 3D',
    shots: [
      { src: `${PELICANO}-01.webp`, alt: 'Poltrona de madeira modelada em 3D, vista de lado', whole: true },
      { src: `${PELICANO}-02.webp`, alt: 'A mesma poltrona vista de frente', whole: true },
    ],
    door: { src: `${PELICANO}-01.webp`, alt: 'Poltrona de madeira modelada em 3D', whole: true },
  },
]

/** As três frentes que o site vende primeiro: são as portas grandes da home. */
export const DOORS = FRONTS.slice(0, 3)
/** As outras duas vêm logo abaixo, em duas portas deitadas. Todas as cinco estão no menu. */
export const ALSO = FRONTS.slice(3)

export const frontHref = (id: FrontId) => `/${id}`
export const frontById = (id: FrontId) => FRONTS.find((front) => front.id === id) as Front
