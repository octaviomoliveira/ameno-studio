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
  /** Botão na abertura da página da frente. */
  action: string
  /** Convite na história da home. */
  enter: string
  /** Convite no fim da página da frente. */
  invite: string
  /** Resposta já marcada em "O que você precisa?" e assunto da mensagem no WhatsApp. */
  brief: string
  shots: [Shot, Shot]
  /** Miniaturas ao lado do convite, quando a frente não tem projetos em projects.ts. */
  peek?: string[]
}

const AUTORAIS = '/projects/autorais'
const PELICANO = '/assets/3d/poltrona-pelicano/poltrona-pelicano-render'

/* A história do site, na ordem em que é contada. Cada capítulo leva à página da frente. */
export const FRONTS: Front[] = [
  {
    id: 'arquitetura',
    name: 'Arquitetura',
    line: 'Começa num terreno.',
    text: 'Projeto de casas e fachadas, da primeira planta aos desenhos para a obra.',
    title: 'Projetos de casas e fachadas em Recife',
    description: 'Projetos de casas e reformas de fachada, em Recife e online. Você vê a casa pronta em 3D antes de começar a obra.',
    action: 'Ver casas',
    enter: 'Entrar nos projetos de arquitetura',
    invite: 'Quer uma casa assim?',
    brief: 'Casa',
    shots: [
      { src: `${AUTORAIS}/casa-gustavo/planta-humanizada.webp`, alt: 'Planta de uma casa térrea num terreno estreito', whole: true },
      { src: `${AUTORAIS}/casa-gustavo/fachada.webp`, alt: 'A mesma casa pronta, com garagem coberta e jardim' },
    ],
  },
  {
    id: 'interiores',
    name: 'Interiores',
    line: 'Aí a porta se abre.',
    text: 'Salas, quartos e cozinhas com móveis sob medida, materiais e luz escolhidos em 3D.',
    title: 'Projetos de interiores em Recife',
    description: 'Projetos de interiores para salas, quartos e cozinhas, com marcenaria sob medida e iluminação, em Recife e online.',
    action: 'Ver interiores',
    enter: 'Entrar nos projetos de interiores',
    invite: 'Quer um ambiente assim?',
    brief: 'Interiores',
    shots: [
      { src: `${AUTORAIS}/rafael-dayane/antes-01.webp`, alt: 'Sala de apartamento vazia, com piso claro' },
      { src: `${AUTORAIS}/rafael-dayane/contraluz-cortina.webp`, alt: 'A sala projetada, com sofá verde, tapete e painel em nogueira' },
    ],
  },
  {
    id: 'comercial',
    name: 'Comercial',
    line: 'A porta vira loja.',
    text: 'Lanchonete, barbearia, cabine de PPF: lugares bonitos de ver e fáceis de trabalhar.',
    title: 'Arquitetura comercial em Recife',
    description: 'Projetos para lojas, restaurantes e espaços de serviço, em Recife e online: planta, fachada, móveis e iluminação.',
    action: 'Ver projetos',
    enter: 'Entrar nos projetos comerciais',
    invite: 'Quer um espaço assim?',
    brief: 'Comercial',
    shots: [
      { src: `${AUTORAIS}/delicias-da-ana/antes-salao-interno.webp`, alt: 'Ponto comercial vazio e gasto, antes da reforma' },
      { src: `${AUTORAIS}/delicias-da-ana/atendimento-01.webp`, alt: 'O mesmo salão projetado como lanchonete' },
    ],
  },
  {
    id: 'empreendimentos',
    name: 'Empreendimentos',
    line: 'A loja vira prédio.',
    text: 'Imagens 3D para construtoras venderem o que ainda não foi construído.',
    title: 'Imagens 3D para empreendimentos',
    description: 'Imagens 3D de prédios, condomínios e áreas comuns para construtoras e incorporadoras divulgarem o lançamento.',
    action: 'Ver imagens',
    enter: 'Entrar nas imagens 3D',
    invite: 'Quer imagens assim?',
    brief: 'Imagens 3D',
    shots: [
      { src: '/projects/raizes-manha.webp', alt: 'Torres residenciais no fim da tarde' },
      { src: '/renders/raizes-fachada-noite.webp', alt: 'As mesmas torres à noite, com a portaria iluminada' },
    ],
  },
  {
    id: 'produtos-3d',
    name: 'Produtos 3D',
    line: 'E tudo cabe numa cadeira.',
    text: 'Modelos 3D de móveis e objetos, para catálogos, lojas e projetos.',
    title: 'Modelos 3D de móveis e produtos',
    description: 'Modelagem 3D de cadeiras, poltronas, móveis e objetos para marcas, lojas e arquitetos. Gire os modelos no navegador.',
    action: 'Ver modelos',
    enter: 'Entrar nos modelos 3D',
    invite: 'Quer modelos assim?',
    brief: 'Modelo 3D',
    peek: ['cadeira-raia', 'cadeira-axis', 'poltrona-pelicano'].map((slug) => `/assets/3d/${slug}/${slug}-render-01.webp`),
    shots: [
      { src: `${PELICANO}-01.webp`, alt: 'Poltrona de madeira modelada em 3D, vista de lado', whole: true },
      { src: `${PELICANO}-02.webp`, alt: 'A mesma poltrona vista de frente', whole: true },
    ],
  },
]

export const frontHref = (id: FrontId) => `/${id}`
/** O ponto da história em que a frente aparece. */
export const storyHref = (id: FrontId) => `/#historia-${id}`
export const frontById = (id: FrontId) => FRONTS.find((front) => front.id === id) as Front
