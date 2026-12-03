import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Instância única: evita abrir um pool novo a cada hot reload em desenvolvimento.
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

function criarCliente() {
  // DATABASE_URL = conexão COM pool do Neon (host "-pooler").
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const db = globalParaPrisma.prisma ?? criarCliente();

if (process.env.NODE_ENV !== "production") globalParaPrisma.prisma = db;
