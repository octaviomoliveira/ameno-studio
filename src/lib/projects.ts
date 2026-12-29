/*
 * Todos os projetos do site ficam aqui, do mais novo para o mais antigo.
 * Um projeto novo entra no topo da lista e aparece sozinho na página da frente dele,
 * em Projetos, na página própria (/portfolio/slug) e no mapa do site para o Google.
 *
 * Depois de mexer aqui: npm run imagens && npm test
 */
export type FrontId = 'arquitetura' | 'interiores' | 'comercial' | 'empreendimentos' | 'produtos-3d'

export type ProjectImage = {
  src: string
  label: string
  /** 'antes' e 'planta' viram capítulos próprios na página; sem eles, o capítulo não aparece. */
  kind?: 'antes' | 'planta'
  /** Título do capítulo desta foto e das seguintes, para dividir projetos com muitas fotos. */
  part?: string
}

export type Project = {
  slug: string
  title: string
  /** Frentes em que aparece; a primeira é a principal. */
  fronts: FrontId[]
  /** O que foi feito, em poucas palavras. */
  work: string
  place?: string
  area?: string
  year: number
  text: string
  /** Mais explicação, em parágrafos curtos, junto das fotos do projeto. */
  notes?: string[]
  cover: string
  /** Parte da capa que não pode ser cortada na lista, da esquerda para a direita e de cima para baixo. */
  focus?: string
  /** Capa diferente quando aparece em outra frente. */
  covers?: Partial<Record<FrontId, string>>
  images: ProjectImage[]
  /** Página própria, no lugar da página padrão de projeto: os links do site passam a apontar para ela. */
  page?: string
  /** Botão extra, como um passeio em 3D. */
  visit?: { label: string; href: string }
  /** Segundo botão, para outra página do site sobre o mesmo projeto, como o voo de drone. */
  also?: { label: string; href: string }
  /** Vídeo em pé, no fim da página. `size` é a largura e a altura dele. */
  video?: { src: string; poster: string; label: string; size: [number, number] }
}

const AUTORAIS = '/projects/autorais'

type Extra = Pick<ProjectImage, 'part'> | ProjectImage['kind']

const images = (folder: string, list: [file: string, label: string, extra?: Extra][]): ProjectImage[] =>
  list.map(([file, label, extra]) => ({ src: `${folder}/${file}.webp`, label, ...(typeof extra === 'string' ? { kind: extra } : extra) }))

export const PROJECTS: Project[] = [
  {
    slug: 'sala-rafael-dayane',
    title: 'Sala Rafael & Dayane',
    fronts: ['interiores'],
    work: 'Interiores e iluminação',
    place: 'Recife, PE',
    area: '24,94 m²',
    year: 2026,
    text: 'Estar e jantar no mesmo ambiente, com painel em nogueira, espelho bronze, marcenaria verde sálvia e cervejeira embutida no rack.',
    notes: [
      'A nogueira cobre a parede da TV e segue até o jantar, onde encontra o espelho bronze. O verde aparece na marcenaria, no sofá e nas cadeiras; o couro caramelo aquece o conjunto.',
      'A luz tem acionamentos separados para ver TV, receber visitas ou jantar. No rack, a cervejeira fica embutida sob um apoio em vidro verde de 15 mm.',
    ],
    cover: `${AUTORAIS}/rafael-dayane/mesa-portal.webp`,
    images: images(`${AUTORAIS}/rafael-dayane`, [
      ['antes-01', 'O apartamento vazio', 'antes'],
      ['antes-02', 'A parede que virou o painel da TV', 'antes'],
      ['antes-03', 'O canto do jantar', 'antes'],
      ['mesa-portal', 'Estar e jantar integrados'],
      ['painel-nogueira', 'Painel em nogueira e rack verde sálvia'],
      ['sofa', 'Sofá verde oliva e almofadas em couro caramelo'],
      ['contraluz-cortina', 'Luz natural filtrada pela cortina'],
      ['jantar', 'Jantar integrado, com lustre e espelho bronze'],
      ['corredor', 'Circulação e spots direcionáveis'],
      ['cervejeira', 'Cervejeira sob apoio em vidro verde de 15 mm'],
      ['rack', 'Mesa de centro, tapete e marcenaria'],
      ['detalhe-jantar', 'Centro de mesa e luz quente'],
      ['detalhe-porta', 'Porta escondida no painel'],
    ]),
    visit: { label: 'Entrar na sala em 360°', href: '/sala-360' },
    video: { src: `${AUTORAIS}/rafael-dayane/reels.mp4`, poster: `${AUTORAIS}/rafael-dayane/painel-nogueira.webp`, label: 'Vídeo de apresentação da sala, com legendas na imagem', size: [720, 1280] },
  },
  {
    slug: 'barbearia-pais-e-filhos',
    title: 'Barbearia Pais & Filhos',
    fronts: ['comercial'],
    work: 'Reforma, marcenaria e iluminação',
    year: 2025,
    text: 'Bancadas de corte com espelhos em arco, luminárias em anel, espaço para crianças com cadeira de Porsche e videogame, lavatório e uma copa para o café.',
    cover: `${AUTORAIS}/barbearia-pais-e-filhos/salao-01.webp`,
    images: images(`${AUTORAIS}/barbearia-pais-e-filhos`, [
      ['antes-local', 'O salão antes da reforma', 'antes'],
      ['salao-01', 'Salão e espera, vistos da entrada'],
      ['salao-02', 'Estações de corte e nicho ripado ao fundo'],
      ['bancadas', 'Bancadas e espelhos em arco'],
      ['salao-03', 'Letreiro iluminado e banco de espera'],
      ['estacao-kids', 'Espaço das crianças, com cadeira de Porsche'],
      ['lavatorio', 'Lavatório'],
      ['copa', 'Copa e café'],
      ['banheiro', 'Banheiro com espelho em arco'],
    ]),
    video: { src: `${AUTORAIS}/barbearia-pais-e-filhos/video.mp4`, poster: `${AUTORAIS}/barbearia-pais-e-filhos/video-capa.webp`, label: 'Vídeo da barbearia em 3D, com barbeiros atendendo pais e filhos', size: [1080, 1440] },
  },
  {
    slug: 'delicias-da-ana',
    title: 'Delícias da Ana',
    fronts: ['comercial'],
    work: 'Reforma, fachada e cozinha',
    year: 2025,
    text: 'Um ponto estreito, de 2,65 m de largura, virou lanchonete: salão, balcão com vitrine, cozinha em inox e fachada nova.',
    notes: [
      'O caminho é um só: o cliente entra pela frente, com mesas dos dois lados e corredor livre até o balcão. A cozinha vem logo atrás e abastece a vitrine sem cruzar com ninguém.',
      'No fundo, um depósito com armário até o teto separa a cozinha do banheiro.',
    ],
    cover: `${AUTORAIS}/delicias-da-ana/atendimento-01.webp`,
    covers: { comercial: `${AUTORAIS}/delicias-da-ana/atendimento-02.webp` },
    images: images(`${AUTORAIS}/delicias-da-ana`, [
      ['antes-fachada-medidas', 'A fachada antiga, com as medidas anotadas no local', 'antes'],
      ['antes-salao-interno', 'O salão', 'antes'],
      ['antes-fundos-levantamento', 'Os fundos', 'antes'],
      ['planta-humanizada', 'Planta com medidas', 'planta'],
      ['atendimento-01', 'Salão de atendimento', { part: 'O salão' }],
      ['atendimento-02', 'Balcão ripado e vitrine'],
      ['atendimento-03', 'O balcão visto por quem atende'],
      ['cozinha-01', 'Cozinha em inox', { part: 'A cozinha' }],
      ['cozinha-02', 'Fritura e bancada em L'],
      ['cozinha-03', 'Freezer e geladeira'],
      ['cozinha-04-eixo', 'A saída da cozinha para o balcão'],
      ['antecamara', 'Depósito com armário até o teto'],
      ['banheiro', 'Banheiro com bancada esculpida em pedra'],
      ['fachada-limpa', 'O prédio inteiro com a fachada nova', { part: 'A fachada' }],
      ['fachada-terreo-zoom', 'As lojas do térreo'],
    ]),
  },
  {
    slug: 'bom-jesus-blindados',
    title: 'Cabine de PPF Bom Jesus',
    fronts: ['comercial'],
    work: 'Projeto da cabine e iluminação',
    year: 2025,
    text: 'Cabine para aplicar película de proteção em carros. O teto inteiro é luz, para mostrar cada detalhe da pintura, com bancada em mármore e painel multimídia em cimento queimado.',
    cover: `${AUTORAIS}/bom-jesus-blindados/ig01.webp`,
    images: images(`${AUTORAIS}/bom-jesus-blindados`, [
      ['ig01', 'A cabine com o teto iluminado'],
      ['ig03', 'Bancada em mármore e quadros'],
      ['ig04', 'Painel multimídia em cimento queimado'],
      ['ig05', 'Divisória em vidro'],
      ['ig06', 'A cabine vista de cima'],
    ]),
    page: '/cabine',
  },
  {
    slug: 'casa-gustavo',
    title: 'Casa Gustavo',
    fronts: ['arquitetura', 'interiores'],
    work: 'Casa térrea, da planta aos interiores',
    place: 'São Paulo',
    year: 2025,
    text: 'Casa térrea organizada em volta de um jardim de inverno, que leva luz e vento para a sala, o jantar e a cozinha.',
    cover: `${AUTORAIS}/casa-gustavo/fachada.webp`,
    covers: { arquitetura: `${AUTORAIS}/casa-gustavo/fundos.webp`, interiores: `${AUTORAIS}/casa-gustavo/suite.webp` },
    images: images(`${AUTORAIS}/casa-gustavo`, [
      ['planta-humanizada', 'Planta da casa', 'planta'],
      ['fachada', 'Fachada'],
      ['sala', 'Sala com painel ripado'],
      ['cozinha', 'Jantar e cozinha'],
      ['jardim-inverno', 'Jardim de inverno'],
      ['suite', 'Suíte com luz indireta'],
      ['closet', 'Closet'],
      ['quarto', 'Quarto com duas camas'],
      ['banho-suite', 'Banheiro da suíte'],
      ['banho-social', 'Banheiro social'],
      ['fundos', 'Varanda dos fundos'],
    ]),
  },
  {
    slug: 'residencia-lirban-modelo-01',
    title: 'Residência Lirban Modelo 01',
    fronts: ['arquitetura'],
    work: 'Projeto da casa e estudos de fachada',
    place: 'São Paulo',
    year: 2025,
    text: 'Casa para um terreno de 8 × 20 m, com três opções de fachada e a sala aberta para a área gourmet dos fundos.',
    cover: `${AUTORAIS}/residencia-lirban/fachada-01.webp`,
    images: images(`${AUTORAIS}/residencia-lirban`, [
      ['fachada-01', 'Fachada, opção 1'],
      ['fachada-02', 'Fachada, opção 2'],
      ['fachada-03', 'Fachada, opção 3'],
      ['living-01', 'Estar e jantar'],
      ['living-02', 'Cozinha aberta para a sala'],
      ['suite', 'Suíte'],
      ['quarto', 'Quarto'],
      ['banheiro', 'Banheiro social'],
      ['fundos', 'Quintal e área gourmet'],
    ]),
  },
  {
    slug: 'fachada-rodrigo',
    title: 'Fachada Rodrigo',
    fronts: ['arquitetura'],
    work: 'Reforma da fachada e iluminação',
    year: 2025,
    text: 'Fachada nova para uma casa existente: marquise com jardim, porcelanato marmorizado, pedra natural e luz pensada para a noite.',
    cover: `${AUTORAIS}/fachada-rodrigo/fachada-noite.webp`,
    images: images(`${AUTORAIS}/fachada-rodrigo`, [
      ['fachada-dia', 'No fim da tarde'],
      ['fachada-noite', 'À noite'],
    ]),
  },
  {
    slug: 'vista-parque',
    title: 'Vista Parque',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D do lançamento',
    place: 'Salto, SP',
    year: 2025,
    text: 'O residencial inteiro em imagens: as torres na vista aérea do bairro, a portaria, os apartamentos e o lazer.',
    cover: '/projects/central-parque.webp',
    focus: '10% 50%',
    images: images('/renders', [
      ['central-parque-fotomontagem', 'As torres no bairro, vistas de cima'],
      ['central-parque-piscina', 'Piscina'],
      ['central-parque-living', 'Sala do apartamento'],
      ['central-parque-varanda-gourmet', 'Varanda gourmet'],
      ['central-parque-garden', 'Apartamento com jardim'],
      ['central-parque-varanda', 'Área de serviço'],
      ['quadra-esportes', 'Quadra de esportes'],
      ['bicicletario', 'Bicicletário'],
    ]),
  },
  {
    slug: 'casa-michelle',
    title: 'Casa Michelle',
    fronts: ['arquitetura', 'interiores'],
    work: 'Reforma da fachada e sala de estar',
    year: 2024,
    text: 'Reforma da frente da casa, com pórtico iluminado, cobogó amarelo e painel de madeira que esconde a porta. Por dentro, sala de estar com estante sob medida.',
    cover: `${AUTORAIS}/casa-michelle/fachada-noite.webp`,
    covers: { interiores: `${AUTORAIS}/casa-michelle/sala-01.webp` },
    images: images(`${AUTORAIS}/casa-michelle`, [
      ['fachada-01', 'Fachada de dia'],
      ['fachada-noite', 'Fachada à noite'],
      ['fachada-portico', 'Pórtico iluminado'],
      ['fachada-02', 'Garagem, painel de madeira e cobogó'],
      ['sala-01', 'Sala de estar'],
      ['sala-02', 'Estante sob medida'],
      ['sala-03', 'Sala vista da entrada'],
    ]),
  },
  {
    slug: 'comedoria-banheiros',
    title: 'Comedoria',
    fronts: ['comercial'],
    work: 'Lavabo, hall e adega',
    year: 2024,
    text: 'Três ambientes de um restaurante: lavabo com cuba em pedra preta, hall com letreiro iluminado e uma adega que aproveita o vão da escada.',
    cover: `${AUTORAIS}/comedoria-banheiros/vista-01.webp`,
    images: images(`${AUTORAIS}/comedoria-banheiros`, [
      ['vista-01', 'Lavabo em pedra preta'],
      ['vista-02', 'Hall com letreiro iluminado'],
      ['vista-03', 'Circulação dos banheiros'],
      ['vista-04', 'Adega embaixo da escada'],
    ]),
  },
  {
    slug: 'raizes',
    title: 'Raízes',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D do condomínio',
    place: 'Capão Bonito, SP',
    year: 2024,
    text: 'A portaria e as torres em duas luzes, no fim da tarde e à noite, e as áreas comuns por dentro e por fora.',
    cover: '/projects/raizes-manha.webp',
    covers: { empreendimentos: '/renders/raizes-beach-tennis.webp' },
    images: images('/renders', [
      ['raizes-fachada-noite', 'Portaria à noite'],
      ['raizes-salao-festas', 'Salão de festas'],
      ['raizes-brinquedoteca', 'Brinquedoteca'],
      ['raizes-gourmet', 'Espaço gourmet'],
      ['raizes-beach-tennis', 'Quadra de areia'],
      ['praca-externa', 'Praça'],
      ['raizes-horta', 'Horta e redário'],
    ]),
  },
  {
    slug: 'goya',
    title: 'Goya',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D das áreas comuns',
    place: 'São Paulo, SP',
    year: 2024,
    text: 'Imagens das áreas comuns decoradas: espaço gourmet, brinquedoteca, salão de festas, salão de jogos e área externa.',
    cover: '/projects/goya-gourmet.webp',
    images: images('/renders', [
      ['goya-brinquedoteca', 'Brinquedoteca'],
      ['goya-externa', 'Área externa'],
      ['salao-festas', 'Salão de festas'],
      ['salao-jogos', 'Salão de jogos'],
    ]),
  },
  {
    slug: 'residencial-sao-paulo',
    title: 'Residencial em São Paulo',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D do lazer',
    place: 'São Paulo, SP',
    year: 2024,
    text: 'Imagens do lazer do residencial: brinquedoteca, quiosque com churrasqueira e quadra de areia.',
    cover: '/renders/brinquedoteca.webp',
    images: images('/renders', [
      ['residencial-churrasqueira', 'Quiosque com churrasqueira'],
      ['residencial-quadra', 'Quadra de areia'],
    ]),
  },
  {
    slug: 'espaco-novo-mercato',
    title: 'Espaço Novo Mercato',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D da loja',
    place: 'São Paulo, SP',
    year: 2024,
    text: 'Imagens de um empório com adega, com a marcenaria iluminada por trás e os rótulos à mostra.',
    cover: '/renders/espaco-novo-adega.webp',
    images: images('/renders', [['espaco-novo-comercial', 'Salão do empório']]),
  },
  {
    slug: 'estudio-bola',
    title: 'Estúdio Bola',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D da loja',
    place: 'São Paulo, SP',
    year: 2023,
    text: 'Imagens de uma loja de móveis: fachada branca com janelas redondas, pátio com passarela, showroom com forro em colmeia e um lounge circular.',
    cover: '/projects/estudio-bola.webp',
    images: images('/renders', [
      ['estudio-bola-patio', 'Pátio e passarela'],
      ['estudio-bola-showroom', 'Showroom com forro em colmeia'],
      ['estudio-bola-lounge', 'Lounge circular'],
    ]),
  },
  {
    slug: 'moradas-do-bosque',
    title: 'Moradas do Bosque',
    fronts: ['empreendimentos'],
    work: 'Imagens 3D do condomínio',
    place: 'Campinas, SP',
    year: 2023,
    text: 'O lazer de um condomínio de apartamentos: piscina, playground e quadra de areia, com jardim em volta.',
    cover: '/projects/moradas-bosque.webp',
    images: images('/renders', [['moradas-beachtennis', 'Quadra de areia entre os prédios']]),
  },
]

export const projectHref = (project: Project) => project.page ?? `/portfolio/${project.slug}`

export const projectsOf = (front: FrontId) => PROJECTS.filter((project) => project.fronts.includes(front))
