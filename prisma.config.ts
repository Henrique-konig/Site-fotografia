import { defineConfig } from "prisma/config";

// Carrega .env localmente (na Vercel as variáveis já vêm do ambiente).
try {
  process.loadEnvFile();
} catch {}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // CLI (migrations) usa a conexão DIRETA; a aplicação usa a com pool (src/lib/db.ts).
  datasource: {
    url: process.env.DIRECT_URL,
  },
});
