/*
 * Todos os modelos 3D da página Produtos 3D ficam aqui, do mais novo para o mais antigo.
 * Um modelo novo entra no topo da lista e aparece sozinho na grade.
 * O jeito mais rápido é python scripts/add-asset.py, explicado no README.
 */
export type Model = {
  slug: string
  name: string
  description: string
  glbSrc: string
  fallbackImg: string
  renders: { src: string; alt: string }[]
}

/** Os cinco que giram no topo da página, pelo slug. */
export const FEATURED = ['cadeira-raia', 'cadeira-axis', 'poltrona-pelicano', 'cadeira-archi', 'lg-zvnq48gm2aa']

export const MODELS: Model[] = [
  {
    slug: 'cadeira-raia',
    name: 'Cadeira Raia',
    description: 'Cadeira giratória de escritório toda estofada, com braços de madeira e base de metal com rodízios.',
    glbSrc: '/assets/3d/cadeira-raia/cadeira-raia.glb',
    fallbackImg: '/assets/3d/cadeira-raia/cadeira-raia-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-raia/cadeira-raia-render-01.webp', alt: 'Cadeira Raia, vista frontal' },
      { src: '/assets/3d/cadeira-raia/cadeira-raia-render-02.webp', alt: 'Cadeira Raia, vista traseira' },
    ],
  },
  {
    slug: 'cadeira-axis',
    name: 'Cadeira Axis',
    description: 'Cadeira giratória em couro caramelo, com apoio de cabeça separado do encosto e base de cinco pontas com rodízios. Tem versão alta e baixa.',
    glbSrc: '/assets/3d/cadeira-axis/cadeira-axis.glb',
    fallbackImg: '/assets/3d/cadeira-axis/cadeira-axis-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-axis/cadeira-axis-render-01.webp', alt: 'Cadeira Axis, vista frontal' },
      { src: '/assets/3d/cadeira-axis/cadeira-axis-render-02.webp', alt: 'Cadeira Axis, vista traseira' },
    ],
  },
  {
    slug: 'poltrona-pelicano',
    name: 'Poltrona Pelicano',
    description: 'Espaldar em leque com fusos de madeira, braços esculpidos e assento em palhinha. Cada curva da madeira foi modelada no arquivo.',
    glbSrc: '/assets/3d/poltrona-pelicano/poltrona-pelicano.glb',
    fallbackImg: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-01.webp', alt: 'Poltrona Pelicano, vista em perspectiva' },
      { src: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-02.webp', alt: 'Poltrona Pelicano, vista frontal' },
      { src: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-03.webp', alt: 'Poltrona Pelicano vista de cima' },
      { src: '/assets/3d/poltrona-pelicano/poltrona-pelicano-render-04.webp', alt: 'Poltrona Pelicano vista de trás' },
    ],
  },
  {
    slug: 'cadeira-archi',
    name: 'Cadeira Archi',
    description: 'Cadeira giratória com encosto em tecido, assento em couro e braços e base de madeira, com rodízios.',
    glbSrc: '/assets/3d/cadeira-archi/cadeira-archi.glb',
    fallbackImg: '/assets/3d/cadeira-archi/cadeira-archi-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-archi/cadeira-archi-render-01.webp', alt: 'Cadeira Archi, vista frontal' },
      { src: '/assets/3d/cadeira-archi/cadeira-archi-render-02.webp', alt: 'Cadeira Archi, vista traseira' },
    ],
  },
  {
    slug: 'lg-zvnq48gm2aa',
    name: 'Ar-condicionado LG ZVNQ48GM2AA',
    description: 'Ar-condicionado piso-teto LG Inverter de 48.000 BTUs, modelado com as aletas, as grelhas e a curva do gabinete.',
    glbSrc: '/assets/3d/lg-zvnq48gm2aa/lg-zvnq48gm2aa.glb',
    fallbackImg: '/assets/3d/lg-zvnq48gm2aa/lg-zvnq48gm2aa-render-01.webp',
    renders: [
      { src: '/assets/3d/lg-zvnq48gm2aa/lg-zvnq48gm2aa-render-01.webp', alt: 'Ar-condicionado LG ZVNQ48GM2AA, vista em perspectiva' },
      { src: '/assets/3d/lg-zvnq48gm2aa/lg-zvnq48gm2aa-render-02.webp', alt: 'Ar-condicionado LG ZVNQ48GM2AA, detalhe das aletas e do gabinete' },
    ],
  },
  {
    slug: 'dlock-dlh-4800-pnb',
    name: 'Fechadura digital DLock DLH-4800-PNB',
    description: 'Fechadura de embutir em alumínio preto, com painel de toque, leitor de digital na maçaneta e cilindro mecânico atrás.',
    glbSrc: '/assets/3d/dlock-dlh-4800-pnb/dlock-dlh-4800-pnb.glb',
    fallbackImg: '/assets/3d/dlock-dlh-4800-pnb/dlock-dlh-4800-pnb-render-01.webp',
    renders: [
      { src: '/assets/3d/dlock-dlh-4800-pnb/dlock-dlh-4800-pnb-render-01.webp', alt: 'Fechadura digital DLock DLH-4800-PNB, vista frontal' },
      { src: '/assets/3d/dlock-dlh-4800-pnb/dlock-dlh-4800-pnb-render-02.webp', alt: 'Fechadura digital DLock DLH-4800-PNB, painel de toque e maçaneta' },
      { src: '/assets/3d/dlock-dlh-4800-pnb/dlock-dlh-4800-pnb-render-03.webp', alt: 'Fechadura digital DLock DLH-4800-PNB, detalhe da maçaneta com leitor de digital' },
    ],
  },
  {
    slug: 'dlock-dl-4800-2022',
    name: 'Fechadura digital DLock DL-4800 (2022)',
    description: 'Versão 2022 da fechadura, com painel de toque em acrílico preto, leitor de cartão e leitor de digital na maçaneta.',
    glbSrc: '/assets/3d/dlock-dl-4800-2022/dlock-dl-4800-2022.glb',
    fallbackImg: '/assets/3d/dlock-dl-4800-2022/dlock-dl-4800-2022-render-01.webp',
    renders: [
      { src: '/assets/3d/dlock-dl-4800-2022/dlock-dl-4800-2022-render-01.webp', alt: 'Fechadura digital DLock DL-4800 (2022), vista frontal' },
      { src: '/assets/3d/dlock-dl-4800-2022/dlock-dl-4800-2022-render-02.webp', alt: 'Fechadura digital DLock DL-4800 (2022), painel de toque, leitor de cartão e maçaneta' },
      { src: '/assets/3d/dlock-dl-4800-2022/dlock-dl-4800-2022-render-03.webp', alt: 'Fechadura digital DLock DL-4800 (2022), detalhe da maçaneta com leitor de digital' },
    ],
  },
  {
    slug: 'base-cama-box-euro',
    name: 'Base Cama Box Euro Casal',
    description: 'Base de cama box de casal, 138 × 188 × 37 cm, com pés de madeira torneada e cantoneiras com o logo em relevo. Quatro acabamentos: Corano e Linho, em bege e cinza.',
    glbSrc: '/assets/3d/base-cama-box-euro/base-cama-box-euro.glb',
    fallbackImg: '/assets/3d/base-cama-box-euro/base-cama-box-euro-render-01.webp',
    renders: [
      { src: '/assets/3d/base-cama-box-euro/base-cama-box-euro-render-01.webp', alt: 'Base Cama Box Euro Casal, acabamento Corano bege' },
      { src: '/assets/3d/base-cama-box-euro/base-cama-box-euro-render-02.webp', alt: 'Base Cama Box Euro Casal, acabamento Corano cinza' },
      { src: '/assets/3d/base-cama-box-euro/base-cama-box-euro-render-03.webp', alt: 'Base Cama Box Euro Casal, acabamento Linho cinza' },
      { src: '/assets/3d/base-cama-box-euro/base-cama-box-euro-render-04.webp', alt: 'Base Cama Box Euro Casal, acabamento Linho bege' },
    ],
  },
  {
    slug: 'base-cama-box-euro-solteiro',
    name: 'Base Cama Box Euro Solteiro',
    description: 'Base de cama box de solteiro, 88 × 188 × 37 cm, com pés de madeira e cantoneiras com o logo em relevo. Quatro acabamentos: Corano e Linho, em bege e cinza.',
    glbSrc: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro.glb',
    fallbackImg: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro-render-01.webp',
    renders: [
      { src: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro-render-01.webp', alt: 'Base Cama Box Euro Solteiro, acabamento Corano bege' },
      { src: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro-render-02.webp', alt: 'Base Cama Box Euro Solteiro, acabamento Corano cinza' },
      { src: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro-render-03.webp', alt: 'Base Cama Box Euro Solteiro, acabamento Linho cinza' },
      { src: '/assets/3d/base-cama-box-euro-solteiro/base-cama-box-euro-solteiro-render-04.webp', alt: 'Base Cama Box Euro Solteiro, acabamento Linho bege' },
    ],
  },
  {
    slug: 'cabeceira-leme',
    name: 'Cabeceira Leme Euro Colchões',
    description: 'Cabeceira estofada com abas laterais chanfradas e painel dividido por uma costura horizontal. Quatro acabamentos: Corano e Linho, em bege e cinza.',
    glbSrc: '/assets/3d/cabeceira-leme/cabeceira-leme.glb',
    fallbackImg: '/assets/3d/cabeceira-leme/cabeceira-leme-render-01.webp',
    renders: [
      { src: '/assets/3d/cabeceira-leme/cabeceira-leme-render-01.webp', alt: 'Cabeceira Leme, acabamento Corano bege' },
      { src: '/assets/3d/cabeceira-leme/cabeceira-leme-render-02.webp', alt: 'Cabeceira Leme, acabamento Corano cinza' },
      { src: '/assets/3d/cabeceira-leme/cabeceira-leme-render-03.webp', alt: 'Cabeceira Leme, acabamento Linho cinza' },
      { src: '/assets/3d/cabeceira-leme/cabeceira-leme-render-04.webp', alt: 'Cabeceira Leme, acabamento Linho bege' },
    ],
  },
  {
    slug: 'cabeceira-joa',
    name: 'Cabeceira Joá Euro Colchões',
    description: 'Cabeceira estofada com moldura em meia-esquadria e almofada central. Quatro acabamentos: Corano e Linho, em bege e cinza.',
    glbSrc: '/assets/3d/cabeceira-joa/cabeceira-joa.glb',
    fallbackImg: '/assets/3d/cabeceira-joa/cabeceira-joa-render-01.webp',
    renders: [
      { src: '/assets/3d/cabeceira-joa/cabeceira-joa-render-01.webp', alt: 'Cabeceira Joá, acabamento Corano bege' },
      { src: '/assets/3d/cabeceira-joa/cabeceira-joa-render-02.webp', alt: 'Cabeceira Joá, acabamento Corano cinza' },
      { src: '/assets/3d/cabeceira-joa/cabeceira-joa-render-03.webp', alt: 'Cabeceira Joá, acabamento Linho cinza' },
      { src: '/assets/3d/cabeceira-joa/cabeceira-joa-render-04.webp', alt: 'Cabeceira Joá, acabamento Linho bege' },
    ],
  },
  {
    slug: 'cadeira-office-volo',
    name: 'Cadeira Office Volo',
    description: 'Cadeira giratória com assento e encosto em couro cinza, estrutura de tubo metálico, braços de madeira e base com rodízios.',
    glbSrc: '/assets/3d/cadeira-office-volo/cadeira-office-volo.glb',
    fallbackImg: '/assets/3d/cadeira-office-volo/cadeira-office-volo-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-office-volo/cadeira-office-volo-render-01.webp', alt: 'Cadeira Office Volo, vista frontal' },
      { src: '/assets/3d/cadeira-office-volo/cadeira-office-volo-render-02.webp', alt: 'Cadeira Office Volo, vista de trás, com o apoio das costas' },
    ],
  },
  {
    slug: 'cadeira-lirio',
    name: 'Cadeira Lírio',
    description: 'Cadeira de jantar com encosto curvo e assento estofados em tecido claro, sobre uma estrutura fina de metal com as pernas levemente abertas.',
    glbSrc: '/assets/3d/cadeira-lirio/cadeira-lirio.glb',
    fallbackImg: '/assets/3d/cadeira-lirio/cadeira-lirio-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-lirio/cadeira-lirio-render-01.webp', alt: 'Cadeira Lírio, vista em perspectiva' },
    ],
  },
  {
    slug: 'cadeira-gralha',
    name: 'Cadeira Gralha',
    description: 'Cadeira de estrutura metálica fina, em A, com encosto curvo articulado nas laterais e assento estofado.',
    glbSrc: '/assets/3d/cadeira-gralha/cadeira-gralha.glb',
    fallbackImg: '/assets/3d/cadeira-gralha/cadeira-gralha-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-gralha/cadeira-gralha-render-01.webp', alt: 'Cadeira Gralha, vista em perspectiva' },
    ],
  },
  {
    slug: 'banqueta-soa',
    name: 'Banqueta Soa',
    description: 'Banqueta alta de tubo metálico, com encosto em couro pespontado, assento estofado e apoio para os pés em H.',
    glbSrc: '/assets/3d/banqueta-soa/banqueta-soa.glb',
    fallbackImg: '/assets/3d/banqueta-soa/banqueta-soa-render-01.webp',
    renders: [
      { src: '/assets/3d/banqueta-soa/banqueta-soa-render-01.webp', alt: 'Banqueta Soa, vista em perspectiva' },
    ],
  },
  {
    slug: 'banqueta-beet',
    name: 'Banqueta Beet',
    description: 'Banqueta giratória com regulagem de altura, concha estofada com abas laterais, apoio para os pés e base quadrada de cantos arredondados.',
    glbSrc: '/assets/3d/banqueta-beet/banqueta-beet.glb',
    fallbackImg: '/assets/3d/banqueta-beet/banqueta-beet-render-01.webp',
    renders: [
      { src: '/assets/3d/banqueta-beet/banqueta-beet-render-01.webp', alt: 'Banqueta Beet, vista em perspectiva' },
    ],
  },
  {
    slug: 'cadeira-amanda-presidente',
    name: 'Cadeira Amanda Presidente',
    description: 'Cadeira giratória em tecido e camurça, com encosto alto, apoio de cabeça, braços que continuam a concha e base de alumínio polido.',
    glbSrc: '/assets/3d/cadeira-amanda-presidente/cadeira-amanda-presidente.glb',
    fallbackImg: '/assets/3d/cadeira-amanda-presidente/cadeira-amanda-presidente-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-amanda-presidente/cadeira-amanda-presidente-render-01.webp', alt: 'Cadeira Amanda Presidente, vista em perspectiva' },
      { src: '/assets/3d/cadeira-amanda-presidente/cadeira-amanda-presidente-render-02.webp', alt: 'Cadeira Amanda Presidente, vista frontal' },
      { src: '/assets/3d/cadeira-amanda-presidente/cadeira-amanda-presidente-render-03.webp', alt: 'Cadeira Amanda Presidente, vista traseira' },
    ],
  },
  {
    slug: 'mesa-lateral-nova',
    name: 'Mesa Lateral Nova',
    description: 'Mesa lateral com tampo redondo de madeira escura, haste metálica fora do centro e base cilíndrica encapada em couro.',
    glbSrc: '/assets/3d/mesa-lateral-nova/mesa-lateral-nova.glb',
    fallbackImg: '/assets/3d/mesa-lateral-nova/mesa-lateral-nova-render-01.webp',
    renders: [
      { src: '/assets/3d/mesa-lateral-nova/mesa-lateral-nova-render-01.webp', alt: 'Mesa Lateral Nova, vista em perspectiva' },
    ],
  },
  {
    slug: 'puff-bonni',
    name: 'Puff Bonni',
    description: 'Puff redondo com assento estofado de bordas arredondadas e base recuada, em madeira ou em couro com costuras aparentes.',
    glbSrc: '/assets/3d/puff-bonni/puff-bonni.glb',
    fallbackImg: '/assets/3d/puff-bonni/puff-bonni-render-01.webp',
    renders: [
      { src: '/assets/3d/puff-bonni/puff-bonni-render-01.webp', alt: 'Puff Bonni, versões em bouclé com madeira e couro' },
    ],
  },
  {
    slug: 'poltrona-agatha',
    name: 'Poltrona Agatha',
    description: 'Poltrona giratória com concha curva de abas largas, apoio de cabeça, assento redondo em bouclé e base em disco de metal preto.',
    glbSrc: '/assets/3d/poltrona-agatha/poltrona-agatha.glb',
    fallbackImg: '/assets/3d/poltrona-agatha/poltrona-agatha-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-agatha/poltrona-agatha-render-01.webp', alt: 'Poltrona Agatha, vista em perspectiva' },
    ],
  },
  {
    slug: 'poltrona-abassata',
    name: 'Poltrona Abassata',
    description: 'Poltrona com estrutura de tubo de aço preto, cinta traseira com pespontos, braços dobrados sobre a estrutura e almofadas em bouclé.',
    glbSrc: '/assets/3d/poltrona-abassata/poltrona-abassata.glb',
    fallbackImg: '/assets/3d/poltrona-abassata/poltrona-abassata-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-abassata/poltrona-abassata-render-01.webp', alt: 'Poltrona Abassata, vista em perspectiva' },
    ],
  },
  {
    slug: 'vidro-martelado',
    name: 'Vidro Martelado',
    description: 'Tampos redondos de vidro martelado, com borda polida e relevo suave, para mesas laterais e de centro.',
    glbSrc: '/assets/3d/vidro-martelado/vidro-martelado.glb',
    fallbackImg: '/assets/3d/vidro-martelado/vidro-martelado-render-01.webp',
    renders: [
      { src: '/assets/3d/vidro-martelado/vidro-martelado-render-01.webp', alt: 'Vidro Martelado, tampos circulares' },
    ],
  },
  {
    slug: 'banqueta-bold',
    name: 'Banqueta Bold',
    description: 'Banqueta alta de tubo metálico pintado, com apoio para os pés em toda a volta, assento estofado e encosto curvo com botões atrás.',
    glbSrc: '/assets/3d/banqueta-bold/banqueta-bold.glb',
    fallbackImg: '/assets/3d/banqueta-bold/banqueta-bold-render-01.webp',
    renders: [
      { src: '/assets/3d/banqueta-bold/banqueta-bold-render-01.webp', alt: 'Banqueta Bold, vista frontal e posterior' },
    ],
  },
  {
    slug: 'cadeira-alva',
    name: 'Cadeira Alva',
    description: 'Cadeira giratória de tubo metálico, com braços em couro pespontado, encosto em T com apoio lombar e base de quatro hastes com rodízios.',
    glbSrc: '/assets/3d/cadeira-alva/cadeira-alva.glb',
    fallbackImg: '/assets/3d/cadeira-alva/cadeira-alva-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-alva/cadeira-alva-render-01.webp', alt: 'Cadeira Alva, vista em perspectiva' },
    ],
  },
  {
    slug: 'cadeira-soa',
    name: 'Cadeira Soa',
    description: 'Cadeira de jantar em tubo metálico fino, com encosto de couro pespontado no topo e assento em bouclé.',
    glbSrc: '/assets/3d/cadeira-soa/cadeira-soa.glb',
    fallbackImg: '/assets/3d/cadeira-soa/cadeira-soa-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-soa/cadeira-soa-render-01.webp', alt: 'Cadeira Soa, vista em perspectiva' },
    ],
  },
  {
    slug: 'cadeira-bold',
    name: 'Cadeira Bold',
    description: 'Cadeira de tubo metálico, com assento estofado e encosto curvo com botões atrás. Tem versão com e sem braços.',
    glbSrc: '/assets/3d/cadeira-bold/cadeira-bold.glb',
    fallbackImg: '/assets/3d/cadeira-bold/cadeira-bold-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-bold/cadeira-bold-render-01.webp', alt: 'Cadeira Bold, versões com e sem braços' },
    ],
  },
  {
    slug: 'carrinho-bacuri',
    name: 'Carrinho Bacuri',
    description: 'Carrinho bar de tubo metálico, com duas bandejas ripadas de madeira, rodas torneadas e um organizador de camurça com bolsos.',
    glbSrc: '/assets/3d/carrinho-bacuri/carrinho-bacuri.glb',
    fallbackImg: '/assets/3d/carrinho-bacuri/carrinho-bacuri-render-01.webp',
    renders: [
      { src: '/assets/3d/carrinho-bacuri/carrinho-bacuri-render-01.webp', alt: 'Carrinho Bacuri, vista em perspectiva' },
    ],
  },
  {
    slug: 'pendente-haste',
    name: 'Pendente Haste',
    description: 'Pendente com haste metálica fina, difusor canelado por dentro e cúpula em cone de couro pespontado, fechada por um botão.',
    glbSrc: '/assets/3d/pendente-haste/pendente-haste.glb',
    fallbackImg: '/assets/3d/pendente-haste/pendente-haste-render-01.webp',
    renders: [
      { src: '/assets/3d/pendente-haste/pendente-haste-render-01.webp', alt: 'Pendente Haste, composição' },
    ],
  },
  {
    slug: 'poltrona-alento',
    name: 'Poltrona Alento',
    description: 'Poltrona com concha de contorno oval, almofadas grandes de assento e encosto, braços que continuam a concha e pés metálicos finos.',
    glbSrc: '/assets/3d/poltrona-alento/poltrona-alento.glb',
    fallbackImg: '/assets/3d/poltrona-alento/poltrona-alento-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-alento/poltrona-alento-render-01.webp', alt: 'Poltrona Alento, vista frontal e posterior' },
    ],
  },
  {
    slug: 'poltrona-bold',
    name: 'Poltrona Bold',
    description: 'Poltrona de tubo metálico, com manta estofada sobre os braços, assento largo e encosto acolchoado.',
    glbSrc: '/assets/3d/poltrona-bold/poltrona-bold.glb',
    fallbackImg: '/assets/3d/poltrona-bold/poltrona-bold-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-bold/poltrona-bold-render-01.webp', alt: 'Poltrona Bold, vista frontal e posterior' },
    ],
  },
  {
    slug: 'poltrona-elevata',
    name: 'Poltrona Elevata',
    description: 'Poltrona de leitura com banqueta para os pés, tirantes de couro com fivelas atrás, braços chanfrados e apoio de cabeça.',
    glbSrc: '/assets/3d/poltrona-elevata/poltrona-elevata.glb',
    fallbackImg: '/assets/3d/poltrona-elevata/poltrona-elevata-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-elevata/poltrona-elevata-render-01.webp', alt: 'Poltrona Elevata, conjunto com banqueta' },
    ],
  },
  {
    slug: 'poltrona-orbe-alta',
    name: 'Poltrona Orbe Alta',
    description: 'Poltrona de encosto alto com apoio de cabeça e base de tubo metálico. Tem versão com e sem braços.',
    glbSrc: '/assets/3d/poltrona-orbe-alta/poltrona-orbe-alta.glb',
    fallbackImg: '/assets/3d/poltrona-orbe-alta/poltrona-orbe-alta-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-orbe-alta/poltrona-orbe-alta-render-01.webp', alt: 'Poltrona Orbe Alta, versão com braços' },
      { src: '/assets/3d/poltrona-orbe-alta/poltrona-orbe-alta-render-02.webp', alt: 'Poltrona Orbe Alta, versão sem braços' },
    ],
  },
  {
    slug: 'banco-mosaico',
    name: 'Banco Mosaico',
    description: 'Banco de tubo metálico com cinco assentos em trapézio, alternados, em couro com costura no meio.',
    glbSrc: '/assets/3d/banco-mosaico/banco-mosaico.glb',
    fallbackImg: '/assets/3d/banco-mosaico/banco-mosaico-render-01.webp',
    renders: [
      { src: '/assets/3d/banco-mosaico/banco-mosaico-render-01.webp', alt: 'Banco Mosaico, vista em perspectiva' },
      { src: '/assets/3d/banco-mosaico/banco-mosaico-render-02.webp', alt: 'Banco Mosaico, composição modular' },
    ],
  },
  {
    slug: 'poltrona-pinhao',
    name: 'Poltrona Pinhão',
    description: 'Poltrona em dois volumes: assento redondo sobre uma base fina de madeira e encosto curvo, de pontas alongadas, preso por um apoio central.',
    glbSrc: '/assets/3d/poltrona-pinhao/poltrona-pinhao.glb',
    fallbackImg: '/assets/3d/poltrona-pinhao/poltrona-pinhao-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-pinhao/poltrona-pinhao-render-01.webp', alt: 'Poltrona Pinhão' },
    ],
  },
  {
    slug: 'cadeira-clip',
    name: 'Cadeira Clip',
    description: 'Cadeira de jantar com estrutura em tubo metálico, assento estofado e encosto em duas curvas, preso no topo por uma alça que lembra um clipe.',
    glbSrc: '/assets/3d/cadeira-clip/cadeira-clip.glb',
    fallbackImg: '/assets/3d/cadeira-clip/cadeira-clip-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-clip/cadeira-clip-render-01.webp', alt: 'Cadeira Clip' },
    ],
  },
  {
    slug: 'cadeira-zenith',
    name: 'Cadeira Zenith',
    description: 'Cadeira executiva giratória toda estofada, com encosto alto, braços que continuam o assento, costuras aparentes e base de cinco pontas com rodízios.',
    glbSrc: '/assets/3d/cadeira-zenith/cadeira-zenith.glb',
    fallbackImg: '/assets/3d/cadeira-zenith/cadeira-zenith-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-zenith/cadeira-zenith-render-01.webp', alt: 'Cadeira Zenith' },
    ],
  },
  {
    slug: 'cadeira-ramo',
    name: 'Cadeira Ramo',
    description: 'Cadeira com pernas cilíndricas que sobem pela lateral e seguram o encosto curvo, com vivo pespontado.',
    glbSrc: '/assets/3d/cadeira-ramo/cadeira-ramo.glb',
    fallbackImg: '/assets/3d/cadeira-ramo/cadeira-ramo-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-ramo/cadeira-ramo-render-01.webp', alt: 'Cadeira Ramo' },
    ],
  },
  {
    slug: 'poltrona-ramo',
    name: 'Poltrona Ramo',
    description: 'Poltrona com pernas cilíndricas inclinadas que abraçam a concha estofada, vazada atrás, com vivo pespontado.',
    glbSrc: '/assets/3d/poltrona-ramo/poltrona-ramo.glb',
    fallbackImg: '/assets/3d/poltrona-ramo/poltrona-ramo-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-ramo/poltrona-ramo-render-01.webp', alt: 'Poltrona Ramo' },
    ],
  },
  {
    slug: 'cadeira-alta-flow',
    name: 'Cadeira Alta Flow',
    description: 'Cadeira presidente giratória com encosto alto e estofado em gomos, braços metálicos com apoio acolchoado e base de cinco pontas com rodízios.',
    glbSrc: '/assets/3d/cadeira-alta-flow/cadeira-alta-flow.glb',
    fallbackImg: '/assets/3d/cadeira-alta-flow/cadeira-alta-flow-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-alta-flow/cadeira-alta-flow-render-01.webp', alt: 'Cadeira Alta Flow' },
    ],
  },
  {
    slug: 'poltrona-traverse',
    name: 'Poltrona Traverse',
    description: 'Poltrona larga com braços cilíndricos em bouclé, encosto macio com caimento de manta e base recuada de madeira.',
    glbSrc: '/assets/3d/poltrona-traverse/poltrona-traverse.glb',
    fallbackImg: '/assets/3d/poltrona-traverse/poltrona-traverse-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-traverse/poltrona-traverse-render-01.webp', alt: 'Poltrona Traverse' },
    ],
  },
  {
    slug: 'sofa-bold',
    name: 'Sofá Bold',
    description: 'Sofá de dois lugares com tubo metálico aparente em volta dos braços e do encosto e almofadas grandes.',
    glbSrc: '/assets/3d/sofa-bold/sofa-bold.glb',
    fallbackImg: '/assets/3d/sofa-bold/sofa-bold-render-01.webp',
    renders: [
      { src: '/assets/3d/sofa-bold/sofa-bold-render-01.webp', alt: 'Sofá Bold' },
    ],
  },
  {
    slug: 'cadeira-kauai-alta',
    name: 'Cadeira Kauai Alta',
    description: 'Poltrona giratória de encosto alto, com concha estofada inteira, almofada solta no assento e base cromada de quatro hastes.',
    glbSrc: '/assets/3d/cadeira-kauai-alta/cadeira-kauai-alta.glb',
    fallbackImg: '/assets/3d/cadeira-kauai-alta/cadeira-kauai-alta-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-kauai-alta/cadeira-kauai-alta-render-01.webp', alt: 'Cadeira Kauai Alta' },
    ],
  },
  {
    slug: 'cadeira-kauai-baixa',
    name: 'Cadeira Kauai Baixa',
    description: 'Poltrona giratória de encosto baixo, com concha estofada inteira, almofada solta no assento e base cromada de quatro hastes.',
    glbSrc: '/assets/3d/cadeira-kauai-baixa/cadeira-kauai-baixa.glb',
    fallbackImg: '/assets/3d/cadeira-kauai-baixa/cadeira-kauai-baixa-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-kauai-baixa/cadeira-kauai-baixa-render-01.webp', alt: 'Cadeira Kauai Baixa' },
    ],
  },
  {
    slug: 'cadeira-paloma-alta-office',
    name: 'Cadeira Paloma Alta Office',
    description: 'Cadeira giratória de encosto alto, com concha em duas partes, braços com revestimento de outra cor por fora e base com rodízios.',
    glbSrc: '/assets/3d/cadeira-paloma-alta-office/cadeira-paloma-alta-office.glb',
    fallbackImg: '/assets/3d/cadeira-paloma-alta-office/cadeira-paloma-alta-office-render-01.webp',
    renders: [
      { src: '/assets/3d/cadeira-paloma-alta-office/cadeira-paloma-alta-office-render-01.webp', alt: 'Cadeira Paloma Alta Office' },
    ],
  },
  {
    slug: 'poltrona-orbe',
    name: 'Poltrona Orbe',
    description: 'Poltrona compacta com assento, encosto e braços em volumes arredondados, sobre quatro pés de madeira.',
    glbSrc: '/assets/3d/poltrona-orbe/poltrona-orbe.glb',
    fallbackImg: '/assets/3d/poltrona-orbe/poltrona-orbe-render-01.webp',
    renders: [
      { src: '/assets/3d/poltrona-orbe/poltrona-orbe-render-01.webp', alt: 'Poltrona Orbe' },
    ],
  },
  {
    slug: 'sofa-orbe',
    name: 'Sofá Orbe',
    description: 'Sofá de dois lugares com assento, encosto e braços em volumes arredondados, sobre quatro pés de madeira.',
    glbSrc: '/assets/3d/sofa-orbe/sofa-orbe.glb',
    fallbackImg: '/assets/3d/sofa-orbe/sofa-orbe-render-01.webp',
    renders: [
      { src: '/assets/3d/sofa-orbe/sofa-orbe-render-01.webp', alt: 'Sofá Orbe' },
    ],
  },
  {
    slug: 'divisoria-orbe',
    name: 'Divisória Orbe',
    description: 'Divisória móvel com um painel de cantos arredondados revestido em tecido e dois pés metálicos com rodízios.',
    glbSrc: '/assets/3d/divisoria-orbe/divisoria-orbe.glb',
    fallbackImg: '/assets/3d/divisoria-orbe/divisoria-orbe-render-01.webp',
    renders: [
      { src: '/assets/3d/divisoria-orbe/divisoria-orbe-render-01.webp', alt: 'Divisória Orbe' },
    ],
  },
]

export const MODEL_KINDS = [
  { id: 'todos', label: 'Todos' },
  { id: 'cadeiras', label: 'Cadeiras e banquetas', match: /^(cadeira|banqueta)-/ },
  { id: 'poltronas', label: 'Poltronas e sofás', match: /^(poltrona|sofa|puff|banco)-/ },
  { id: 'quarto', label: 'Camas e cabeceiras', match: /^(base-cama|cabeceira)-/ },
  { id: 'outros', label: 'Mesas, luz e equipamentos' },
] as const

export type ModelKind = (typeof MODEL_KINDS)[number]['id']

/** O tipo do modelo sai do começo do slug; o que não se encaixa vai para o último filtro. */
export const kindOf = ({ slug }: Pick<Model, 'slug'>): ModelKind =>
  MODEL_KINDS.find((kind) => 'match' in kind && kind.match.test(slug))?.id ?? 'outros'
