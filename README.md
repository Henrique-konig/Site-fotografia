# Site de fotografia esportiva

Site para fotógrafo de torneios de futebol e ensaios sob encomenda. O visitante pede orçamento pelo WhatsApp ou acha o torneio e vai para a loja onde as fotos são vendidas. O fotógrafo atualiza tudo sozinho em `/admin`.

**Tecnologia:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL no Neon com Prisma 7 · fotos no Cloudinary · login com Better Auth · deploy na Vercel.

---

## 1. O que você precisa

- Node.js 22.9 ou mais novo (confira com `node -v`)
- Conta grátis no [Neon](https://neon.tech) (banco de dados)
- Conta grátis no [Cloudinary](https://cloudinary.com) (fotos)
- Conta grátis na [Vercel](https://vercel.com) (publicação), ligada ao GitHub

## 2. Banco de dados (Neon)

Use um banco **novo**, só para este site. Não conecte um banco de outro projeto: as tabelas podem se misturar.

**Opção A, pela Vercel (mais simples):**

1. No projeto da Vercel: **Storage → Create Database → Neon (Serverless Postgres)**. Escolha a região mais perto (São Paulo, se houver) e dê o nome `site-fotografia`.
2. Na tela **Connect a Project**:
   - **Environments:** marque Production e Preview (Development é opcional).
   - **Create database branch for deployment:** deixe **desmarcado**. Um branch novo nasce sem tabelas e o build falha.
   - **Custom Prefix:** escreva `DATABASE`. Assim a variável criada é `DATABASE_URL`, o nome que o site usa. Com o prefixo padrão (`STORAGE`), o site não acha o banco.
   - **Sensitive:** pode deixar ligado. Os valores não aparecem mais no painel da Vercel; pegue-os no Neon (passo 3).
3. Para o seu computador: em **Storage**, clique no banco, aba **.env.local** (ou **Open in Neon → Connect**, se estiverem ocultos), e copie:
   - `DATABASE_URL` (host com `-pooler`): vai em `DATABASE_URL` no seu `.env`.
   - `DATABASE_URL_UNPOOLED` (host sem `-pooler`): vai em `DIRECT_URL` no seu `.env`.

**Opção B, direto no Neon:**

1. Em [neon.tech](https://neon.tech), crie um projeto.
2. Em **Connect**, copie duas URLs:
   - **Com pool** (host com `-pooler`): vai em `DATABASE_URL`. O site usa esta.
   - **Direta** (desligue "Connection pooling"; host sem `-pooler`): vai em `DIRECT_URL`. Só as migrations usam esta.
3. Ambas terminam com `?sslmode=require`.

## 3. Fotos (Cloudinary)

1. No painel do Cloudinary, copie o **Cloud name** (aparece no topo do Dashboard). Ele vai em `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`.
2. Suba as fotos pelo próprio Cloudinary (Media Library → Upload).
3. Para usar uma foto no site: abra a foto no Cloudinary, copie a **URL** (começa com `https://res.cloudinary.com/SEU-CLOUD-NAME/image/upload/...`) e cole no painel do site. O painel mostra a prévia e mede o tamanho sozinho.
4. **Enviar a foto direto pelo painel (opcional):** no Cloudinary vá em *Settings → API Keys*, copie a **API Key** e o **API Secret** e coloque em `CLOUDINARY_API_KEY` e `CLOUDINARY_API_SECRET` (no `.env` e na Vercel). O segredo nunca vai no Git nem em print. Sem essas duas variáveis o painel avisa e você usa o link normalmente. A foto é reduzida no navegador (máx. 2400 px, sem GPS) antes de subir. Em **Fotos → Adicionar foto** há também o envio de **várias fotos de uma vez** (até 40; entram como rascunho por padrão, para você revisar antes de publicar).
4. O site só aceita URLs da sua conta. O próprio Cloudinary entrega cada foto no tamanho e formato certos para cada tela (`f_auto`, `q_auto`, `w_`).

## 4. Rodar no seu computador

Rode **um comando por vez**, dentro da pasta do projeto.

**Windows (PowerShell):**

```powershell
git pull
npm install
Copy-Item .env.example .env
```

Gere o segredo de login e copie o resultado para `BETTER_AUTH_SECRET` no `.env`:

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))
```

**Mac ou Linux:**

```bash
git pull
npm install
cp .env.example .env
openssl rand -base64 32   # cole o resultado em BETTER_AUTH_SECRET
```

Abra o `.env` num editor e preencha as variáveis (tabela abaixo). Depois, em qualquer sistema:

```bash
npm run db:deploy         # cria as tabelas no banco
npm run admin:criar -- seu-email@exemplo.com   # cria o administrador (pede a senha)
npm run db:seed           # opcional: dados FICTÍCIOS para testar
npm run dev               # abre em http://localhost:3000
```

> Erro "'prisma' não é reconhecido": faltou o `npm install`.
> A senha do `admin:criar` aparece na tela enquanto você digita.

Variáveis do `.env` (o `.env` nunca vai para o Git; o modelo está em `.env.example`):

| Variável | O que é |
| --- | --- |
| `DATABASE_URL` | URL do Neon **com pool** |
| `DIRECT_URL` | URL do Neon **direta** (migrations) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud name do Cloudinary |
| `BETTER_AUTH_SECRET` | Segredo aleatório (comando acima) |
| `NEXT_PUBLIC_SITE_URL` | Endereço do site, sem barra no final. Local: `http://localhost:3000`. Produção: `https://seudominio.com.br` |

> O seed cria torneios com "(FICTÍCIO)" no nome. Não rode o seed no banco de produção, ou apague esses torneios pelo painel depois.

## 5. Administrador

- Só existe **um** administrador. Não há cadastro pelo site.
- Criar um administrador ou trocar a senha dele: `npm run admin:criar -- email@exemplo.com` (rode com o `.env` apontando para o banco certo). Pode haver mais de um: rode de novo com outro e-mail para cada pessoa. Trocar a senha derruba as sessões abertas dessa pessoa. Não existe cadastro pelo site: só quem roda o script cria contas.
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
2. Banco: siga a **Opção A** da seção 2 (cria `DATABASE_URL` no projeto). Se usou a Opção B, cadastre `DATABASE_URL` à mão.
3. Em **Settings → Environment Variables**, cadastre também:
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - `BETTER_AUTH_SECRET`
   - `NEXT_PUBLIC_SITE_URL` = endereço final, sem barra no fim (ex.: `https://seudominio.com.br`)

   `DIRECT_URL` não precisa ir para a Vercel: só os comandos do seu computador usam.
4. **Antes do primeiro deploy**, no seu computador, com o `.env` apontando para o banco de produção:
   ```bash
   npm run db:deploy
   npm run admin:criar -- seu-email@exemplo.com
   ```
5. Clique em **Deploy** (ou **Redeploy**). O build lê o banco: sem as tabelas criadas, o deploy falha.
6. Domínio: **Settings → Domains** → adicione o domínio e siga as instruções de DNS. Depois atualize `NEXT_PUBLIC_SITE_URL` e faça **Redeploy**.

### Instalar como app (PWA)

São dois apps: o **site** (botão "Instalar app" no rodapé) e o **painel** (botão em `/admin`, abre direto no painel). Atualizam sozinhos a cada deploy e precisam de internet. Trocou a logo? Refaça `public/logo-192.png`, `logo-512.png` e `logo-maskable-512.png` (esta com margem).

### Marca d'água nas fotos de evento

Foto enviada por arquivo **com evento escolhido** já é gravada com a marca (logo + riscos, `public/marca.png`): não existe versão limpa no Cloudinary, então guarde o original no Drive. Foto sem evento vai para o portfólio, sem marca. Foto de evento não aparece no portfólio. Desligar: `NEXT_PUBLIC_MARCA_DAGUA=off` + Redeploy.

### Excluir fotos

Em `/admin/fotos`, use **Excluir** numa foto ou marque várias e toque em **Excluir selecionadas**. O arquivo também é apagado do Cloudinary, sem volta (exceto se ainda for capa de evento, foto principal ou de outro site).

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
| `npm run admin:criar -- email` | Cria um admin ou troca a senha dele |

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

## Venda de fotos por Pix (manual)

Fluxo: o cliente abre o torneio, **seleciona as fotos** (com marca d'água), toca em **Comprar com Pix**, paga pelo QR Code ou "copia e cola" e manda o **comprovante no seu WhatsApp** (a mensagem já vai escrita com o pedido, o total e os códigos das fotos). Você **confere o Pix no app do seu banco** e envia as fotos originais por **link do Drive**.

Importante: o site **não confirma pagamento** e **não entrega arquivo**. Quem confirma e libera é você. Nunca libere só por causa de um print de comprovante: confira se o dinheiro entrou.

1. Em **Dados do site → Venda de fotos por Pix**: tipo e chave Pix (prefira chave aleatória, assim seu CPF não aparece no site), nome do recebedor (como no banco, máx. 25), cidade (máx. 15) e preço por foto. O WhatsApp também precisa estar preenchido.
2. Em cada torneio, marque **"Vender fotos por Pix neste torneio"**.
3. Em cada foto, o **Código** é o nome do arquivo original (ex.: `IMG_1234`). No envio em lote ele vem do nome do arquivo sozinho. É por esse código que você acha a foto no Drive.
4. Suba **todas** as fotos do torneio como amostra (a página mostra 60 por vez, com o botão "Mostrar mais fotos"; limite de 1000).

### Atualizando um site que já está no ar (ordem importa)

Esta versão adiciona colunas no banco. **Rode a migração ANTES de o deploy entrar**, senão o site quebra até você rodar:

```powershell
npm run db:deploy
```

(com o `.env` apontando para o banco de produção, como na primeira instalação). Só depois faça o merge/deploy.
