-- CreateTable
CREATE TABLE "Torneio" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "local" TEXT,
    "data" DATE NOT NULL,
    "capaUrl" TEXT,
    "capaLargura" INTEGER,
    "capaAltura" INTEGER,
    "capaMenor" BOOLEAN NOT NULL DEFAULT false,
    "capaAutoriz" BOOLEAN NOT NULL DEFAULT false,
    "linkVenda" TEXT,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Torneio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Foto" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "largura" INTEGER NOT NULL,
    "altura" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "publicada" BOOLEAN NOT NULL DEFAULT false,
    "menorIdentificavel" BOOLEAN NOT NULL,
    "autorizacaoConfirmada" BOOLEAN NOT NULL DEFAULT false,
    "categoriaId" TEXT,
    "torneioId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Foto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Configuracao" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nome" TEXT NOT NULL DEFAULT '[PENDENTE: nome]',
    "cidade" TEXT NOT NULL DEFAULT '[PENDENTE: cidade e região]',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "instagram" TEXT NOT NULL DEFAULT '',
    "emailRemocao" TEXT NOT NULL DEFAULT '',
    "linkLoja" TEXT NOT NULL DEFAULT '',
    "textoSobre" TEXT NOT NULL DEFAULT '[PENDENTE: texto sobre escrito pelo fotógrafo]',
    "heroUrl" TEXT,
    "heroLargura" INTEGER,
    "heroAltura" INTEGER,
    "heroAlt" TEXT NOT NULL DEFAULT '',
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuracao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Torneio_slug_key" ON "Torneio"("slug");

-- CreateIndex
CREATE INDEX "Torneio_publicado_data_idx" ON "Torneio"("publicado", "data" DESC);

-- CreateIndex
CREATE INDEX "Torneio_cidade_idx" ON "Torneio"("cidade");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nome_key" ON "Categoria"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_slug_key" ON "Categoria"("slug");

-- CreateIndex
CREATE INDEX "Categoria_ordem_idx" ON "Categoria"("ordem");

-- CreateIndex
CREATE INDEX "Foto_publicada_categoriaId_ordem_idx" ON "Foto"("publicada", "categoriaId", "ordem");

-- CreateIndex
CREATE INDEX "Foto_torneioId_ordem_idx" ON "Foto"("torneioId", "ordem");

-- CreateIndex
CREATE INDEX "Foto_publicada_destaque_idx" ON "Foto"("publicada", "destaque");

-- AddForeignKey
ALTER TABLE "Foto" ADD CONSTRAINT "Foto_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Foto" ADD CONSTRAINT "Foto_torneioId_fkey" FOREIGN KEY ("torneioId") REFERENCES "Torneio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Configuracao é registro único
ALTER TABLE "Configuracao" ADD CONSTRAINT "Configuracao_unica" CHECK ("id" = 1);
