# Ameno Studio

Site do Ameno Studio, feito com Next.js.

## Desenvolvimento

Requisitos: Node.js 24 e npm.

1. Copie `.env.example` para `.env.local` e preencha as chaves.
2. Instale as dependências com `npm install`.
3. Inicie com `npm run dev`.
4. Abra `http://localhost:3000`.

Não registre `.env.local` ou chaves secretas no Git.

## Publicar um projeto novo

1. Coloque as fotos em `public/projects/autorais/nome-do-projeto`, em `.webp`. O nome da pasta aparece no endereço da imagem: não use o sobrenome do cliente.
2. Cadastre o projeto no topo da lista em `src/lib/projects.ts`.
3. Rode `npm run imagens`, que mede as fotos e monta a capa do link para o WhatsApp.
4. Rode `npm test`, que avisa se faltou alguma coisa.

O projeto aparece sozinho na lista da home, na página da frente dele, em Projetos e no mapa do site. Não é preciso mexer na home.

## Publicar um modelo 3D novo

1. Crie `public/assets/3d/nome-do-modelo` com o `.glb`, as imagens e um `meta.json` com `name` e `description`.
2. Rode `python scripts/add-asset.py`. Ele prepara as imagens, deixa o `.glb` leve e cadastra o modelo no topo de `src/lib/models.ts`.
3. Rode `npm test`.

O modelo aparece sozinho em Produtos 3D. Para deixar leve um `.glb` trocado à mão, rode `npm run modelos`.

## Cores

O site é papel claro (`#e8e8e0`) com tinta preta (`#0a0a0a`) e vermelho (`#e63b2e`). As cores ficam em `src/app/globals.css` e os estilos leem por nome: `--paper`, `--ink`, `--strong`, `--soft`, `--line`.

- Uma faixa escura dentro de uma página clara leva `data-theme="dark"`.
- Uma página escura do menu ao rodapé leva `data-page="dark"` (o voo e a planta).
- Vermelho no papel só em letra grande e em linha. Botão vermelho leva letra preta.

## Home

A home é escura e abre com o voo de drone pela cabine, pilotado pela rolagem (`Opening.tsx` usa o `Flight.tsx`). Depois vêm "O que eu faço?" (as cinco frentes numa tela presa, com a linha vermelha passando as cenas), Como funciona, a lista de projetos e o Sobre.

- No computador a tela do voo vai de lado a lado, mas é mais baixa que a janela: na sobra de baixo já aparece o começo de "O que eu faço?", que sobe quando o voo acaba. A medida é `--peek`, em `globals.css`.
- Piloto automático: se ninguém rola, o drone segue sozinho no ritmo do render; roda do mouse, dedo, tecla ou barra de rolagem devolvem o comando (`WAIT`, `RESUME` e `CRUISE` em `Flight.tsx`).
- O site inteiro é escuro por causa do `data-page="dark"` no `<main>` de `layout.tsx`. Tirar esse atributo volta tudo para o papel claro.
- O botão do fim do voo leva à página da cabine (`/cabine`).
- Durante o voo, um cartão no alto mostra a assinatura "Projeto ameno.studio" e recados curtos sobre o projeto (o que é, para quem foi, quem fez). Os textos e o momento de cada um ficam em `src/components/home/sights.ts` (`CREDIT` e `NOTES`).

- As frentes saem de `src/lib/fronts.ts`. O campo `door` é a foto de cada uma na capa do link.
- `public/home/voo-leve.mp4` e `voo-abertura.mp4` são cópias leves do voo que tocam sozinhas (`LoopFilm.tsx`). Hoje nenhuma página usa: ficaram guardadas da versão anterior da abertura. Filme novo: `python scripts/voo-leve.py PASTA_DOS_QUADROS_DA_ENTRADA`. A abertura no computador toca a cópia grande, `voo-abertura.mp4`: o mesmo comando com `--nome voo-abertura --largura 1600 --crf 28`. Com `--equipe PASTA_DOS_TÉCNICOS --volta PASTA_DA_VOLTA`, o filme segue a ordem do voo pilotado: voo, técnicos, drone voltando (é como os dois estão hoje; nos segundos finais a abertura acende o convite para pilotar).
- A lista de projetos mostra os seis primeiros de `src/lib/projects.ts`, com filtro por frente.

## Voo de drone e página da cabine

O voo abre a home. É um filme aberto quadro a quadro, em `public/home/voo`, e a rolagem leva o drone. Os técnicos fazem parte do mesmo filme, quando a Porsche estaciona.

A cabine tem uma página só, `/cabine` (`src/app/cabine/page.tsx`): em cima, a cabine navegável (`public/experiences/bom-jesus`, dentro de um quadro); rolando para baixo, a apresentação do projeto, que sai de `projects.ts`. O projeto aponta para ela com `page: '/cabine'`, então a lista de projetos e o fim do voo levam para lá. Os endereços antigos `/voo` e `/portfolio/bom-jesus-blindados` redirecionam em `next.config.ts`.

## Páginas avulsas

- `/cabine` abre `public/experiences/bom-jesus`, a cabine interativa. Filme novo da cabine: rode `node scripts/cabine-leve.mjs` para criar a cópia leve do celular.
- `/sala-360` abre `public/experiences/sala-360`, o tour da sala.
- `/whatsapp` é o link da bio do Instagram. Não mude nem remova.
- `/planta` entrega a planta humanizada da casa de 65 m² e o PDF no direct de quem comenta `PLANTA` no Instagram (fora do Google, do menu, do rodapé e do mapa do site). Não mude nem remova.

## Qualidade

- `npm run lint`: análise estática.
- `npm test`: testes da cabine, das portas da home, do voo, das cores, do padrão dos projetos e dos modelos 3D, das capas de link e dos endereços antigos.
- `npm run build`: build de produção.
- `npm run check`: executa as três verificações em sequência.
