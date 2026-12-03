-- AlterTable
ALTER TABLE "Configuracao" ADD COLUMN     "pixChave" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "pixCidade" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "pixNome" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "pixTipo" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "precoFotoCentavos" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Foto" ADD COLUMN     "codigo" TEXT;

-- AlterTable
ALTER TABLE "Torneio" ADD COLUMN     "vendaPix" BOOLEAN NOT NULL DEFAULT false;
