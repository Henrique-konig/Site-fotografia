import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";

export const auth = betterAuth({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL,
  database: prismaAdapter(db, { provider: "postgresql" }),
  user: { modelName: "admin" },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // sem cadastro público; admin criado por script (npm run admin:criar)
    minPasswordLength: 10,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
  },
  rateLimit: {
    enabled: true,
    storage: "database", // memória não funciona entre instâncias serverless da Vercel
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 15 * 60, max: 5 }, // 5 tentativas a cada 15 min por IP
    },
  },
  plugins: [nextCookies()],
});
