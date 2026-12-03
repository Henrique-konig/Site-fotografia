import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Instância única: evita abrir um pool novo a cada hot reload em desenvolvimento.
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

function criarCliente() {
  // DATABASE_URL = conexão COM pool do Neon (host "-pooler").
  const url = process.env.DATABASE_URL;
  if (!url) {
    // Sem isto o driver tenta 127.0.0.1:5432 e o erro de build engana.
    throw new Error("DATABASE_URL não está definida. Cadastre-a em Settings → Environment Variables da Vercel (ou no .env).");
  }
  const adapter = new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

export const db = globalParaPrisma.prisma ?? criarCliente();

if (process.env.NODE_ENV !== "production") globalParaPrisma.prisma = db;
