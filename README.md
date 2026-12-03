# Site de fotografia esportiva

Site para fotógrafo de torneios de futebol e ensaios sob encomenda. O visitante pede orçamento pelo WhatsApp ou acha o torneio e vai para a loja onde as fotos são vendidas. O fotógrafo atualiza tudo sozinho em `/admin`.

**Tecnologia:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL no Neon com Prisma 7 · fotos no Cloudinary · login com Better Auth · deploy na Vercel.

---

## 1. O que você precisa

- Node.js 22 ou mais novo
- Conta grátis no [Neon](https://neon.tech) (banco de dados)
- Conta grátis no [Cloudinary](https://cloudinary.com) (fotos)
- Conta grátis na [Vercel](https://vercel.com) (publicação), ligada ao GitHub

## 2. Banco de dados (Neon)

1. No Neon, crie um projeto (região mais próxima: `AWS São Paulo` se houver, senão `US East`).
2. Em **Connect**, copie duas URLs:
   - **Com pool** (o host tem `-pooler`): vai em `DATABASE_URL`. O site usa esta.
   - **Direta** (desligue "Connection pooling"; host sem `-pooler`): vai em `DIRECT_URL`. Só as migrations usam esta.
3. Ambas terminam com `?sslmode=require`.

## 3. Fotos (Cloudinary)

1. No painel do Cloudinary, copie o **Cloud name** (aparece no topo do Dashboard). Ele vai em `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
2. Suba as fotos pelo próprio Cloudinary (Media Library → Upload).
3. Para usar uma foto no site: abra a foto no Cloudinary, copie a **URL** (começa com `https://res.cloudinary.com/SEU-CLOUD-NAME/image/upload/...`) e cole no painel do site. O painel mostra a prévia e mede o tamanho sozinho.
4. O site só aceita URLs da sua conta. O próprio Cloudinary entrega cada foto no tamanho e formato certos para cada tela (`f_auto`, `q_auto`, `w_`).

## 4. Rodar no seu computador

```bash
npm install
cp .env.example .env      # preencha os valores (veja abaixo)
npm run db:deploy         # cria as tabelas no banco
npm run db:seed           # opcional: dados FICTÍCIOS para testar
npm run admin:criar -- seu-email@exemplo.com   # cria o administrador (pede a senha)
npm run dev               # abre em http://localhost:3000
```

Variáveis do `.env` (o `.env` nunca vai para o Git; o modelo está em `.env.example`):

| Variável | O que é |
| --- | --- |
| `DATABASE_URL` | URL do Neon **com pool** |
| `DIRECT_URL` | URL do Neon **direta** (migrations) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud name do Cloudinary |
| `BETTER_AUTH_SECRET` | Segredo aleatório. Gere com `openssl rand -base64 32` |
| `NEXT_PUBLIC_SITE_URL` | Endereço do site, sem barra no final. Local: `http://localhost:3000`. Produção: `https://seudominio.com.br` |

> O seed cria torneios com "(FICTÍCIO)" no nome. Não rode o seed no banco de produção, ou apague esses torneios pelo painel depois.

## 5. Administrador

- Só existe **um** administrador. Não há cadastro pelo site.
- Criar ou trocar a senha: `npm run admin:criar -- email@exemplo.com` (rode com o `.env` apontando para o banco certo). Trocar a senha derruba as sessões abertas.
- Senha com no mínimo 10 caracteres, guardada com hash (scrypt).
- Depois de 5 senhas erradas, o mesmo endereço de IP fica bloqueado por 15 minutos.
- Entre em `/admin`.

### Como cadastrar um torneio com fotos

1. `/admin` → **Novo torneio**: nome, data, cidade, local, link da loja onde as fotos são vendidas, capa (URL do Cloudinary). Marque **Publicado**.
   Sem link da loja, a página mostra "Fotos em breve".
2. Na página do torneio no painel → **Adicionar foto a este torneio**. Cole a URL, escreva uma descrição curta e responda se aparece criança ou adolescente identificável.
3. Use **Salvar e adicionar outra** para seguir colando fotos do mesmo torneio.
4. O site atualiza na hora, sem novo deploy.

### Fotos de menores de idade

Se a foto (ou a capa) mostra criança ou adolescente identificável, ela **só é publicada** com a caixa "Tenho a autorização do responsável" marcada. O servidor recusa salvar ou publicar sem isso, e as páginas públicas também filtram. O painel mostra quantas fotos estão aguardando autorização.

### Dados do site

Em **Dados do site**: nome, cidade e região, WhatsApp (com DDI e DDD), Instagram, e-mail para pedidos de remoção, texto "Sobre" e foto principal. Enquanto não forem preenchidos, aparecem como `[PENDENTE]`.

As **categorias** viram os serviços da página inicial, os filtros do portfólio e os tipos no formulário de orçamento.

## 6. Publicar na Vercel

1. Na Vercel: **Add New → Project** → importe este repositório do GitHub.
2. Em **Environment Variables**, cadastre as cinco variáveis da tabela acima, com `NEXT_PUBLIC_SITE_URL` igual ao endereço final (ex.: `https://seudominio.com.br`).
3. **Antes do primeiro deploy**, crie as tabelas no banco de produção, no seu computador, com o `.env` apontando para o Neon de produção:
   ```bash
   npm run db:deploy
   npm run admin:criar -- seu-email@exemplo.com
   ```
4. Clique em **Deploy**. O build lê o banco (as páginas são geradas com os dados), então o banco precisa estar acessível.
5. Domínio: **Settings → Domains** → adicione o domínio e siga as instruções de DNS. Depois atualize `NEXT_PUBLIC_SITE_URL` e faça **Redeploy**.

### Quando houver migration nova

As migrations **não** rodam no build de propósito: um deploy de teste (preview) não deve mexer no banco de produção. Quando um PR trouxer arquivo novo em `prisma/migrations/`, rode `npm run db:deploy` contra o banco de produção **antes** de publicar.

Nunca rode `prisma migrate reset` nem `prisma db push` no banco de produção: eles podem apagar dados.

### Login em deploys de preview

O login só funciona no endereço definido em `NEXT_PUBLIC_SITE_URL` (proteção contra requisições de outros sites). Em URLs de preview da Vercel o painel não entra; use o domínio de produção.

## 7. Scripts

| Comando | Faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Build e servidor de produção |
| `npm run lint` | Verifica o código |
| `npm run db:migrate` | Cria migration nova a partir do `schema.prisma` (só em desenvolvimento) |
| `npm run db:deploy` | Aplica migrations pendentes |
| `npm run db:seed` | Dados fictícios |
| `npm run admin:criar -- email` | Cria o admin ou troca a senha |

## 8. Estrutura

```
prisma/            schema, migrations, seed
scripts/           criar-admin.ts
src/app/(site)/    páginas públicas
src/app/admin/     login, painel e ações do servidor
src/components/    componentes (galeria/lightbox, busca, formulários)
src/lib/           banco, autenticação, consultas com cache, validação
src/proxy.ts       redireciona /admin sem cookie (a checagem real fica em cada página e ação)
```
