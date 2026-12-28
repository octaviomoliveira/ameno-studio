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

O projeto aparece sozinho na página da frente dele, em Projetos e no mapa do site. A história da home não muda.

## Publicar um modelo 3D novo

1. Crie `public/assets/3d/nome-do-modelo` com o `.glb`, as imagens e um `meta.json` com `name` e `description`.
2. Rode `python scripts/add-asset.py`. Ele prepara as imagens, deixa o `.glb` leve e cadastra o modelo no topo de `src/lib/models.ts`.
3. Rode `npm test`.

O modelo aparece sozinho em Produtos 3D. Para deixar leve um `.glb` trocado à mão, rode `npm run modelos`.

## Abertura da home

O voo de drone e a cena dos técnicos são filmes abertos quadro a quadro, em `public/home/voo` e `public/home/equipe`. A rolagem leva o drone; com a Porsche estacionada, a cena entra e toca sozinha.

- Voo novo: `python scripts/empacotar-voo.py`, com a pasta dos quadros do render.
- Cena nova: `python scripts/empacotar-equipe.py`, com a pasta dos quadros da montagem.
- O ponto em que a cena entra e quanto de rolagem ela ocupa ficam em `src/components/home/flightRoute.ts`.

Cada versão ganha outro nome de arquivo. Depois de trocar, apague os `.bin` antigos e rode `npm test`.

## Páginas avulsas

- `/cabine` abre `public/experiences/bom-jesus`, a cabine interativa. Filme novo da cabine: rode `node scripts/cabine-leve.mjs` para criar a cópia leve do celular.
- `/sala-360` abre `public/experiences/sala-360`, o tour da sala.
- `/whatsapp` é o link da bio do Instagram. Não mude nem remova.
- `/planta` entrega a planta humanizada da casa de 65 m² e o PDF no direct de quem comenta `PLANTA` no Instagram (fora do Google, do menu, do rodapé e do mapa do site). Não mude nem remova.

## Qualidade

- `npm run lint`: análise estática.
- `npm test`: testes da cabine, da abertura da home, do padrão dos projetos e dos modelos 3D, das capas de link e dos endereços antigos.
- `npm run build`: build de produção.
- `npm run check`: executa as três verificações em sequência.
