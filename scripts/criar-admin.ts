// Cria o administrador único ou troca a senha dele.
// Uso: npm run admin:criar -- email@exemplo.com
// A senha é pedida no terminal (ou lida de ADMIN_SENHA, útil em automação).
import { createInterface } from "node:readline/promises";
import { auth } from "../src/lib/auth";
import { db } from "../src/lib/db";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error("Informe um e-mail válido: npm run admin:criar -- email@exemplo.com");
  }
  let senha = process.env.ADMIN_SENHA;
  if (!senha) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    senha = await rl.question("Senha (mín. 10 caracteres): ");
    rl.close();
  }
  if (senha.length < 10) throw new Error("A senha precisa de pelo menos 10 caracteres.");

  const ctx = await auth.$context;
  const hash = await ctx.password.hash(senha);
  const outro = await db.admin.findFirst({ where: { NOT: { email } } });
  if (outro) throw new Error(`Já existe um administrador (${outro.email}). O painel tem um único admin.`);

  const existente = await db.admin.findUnique({ where: { email } });
  if (existente) {
    await db.account.updateMany({ where: { userId: existente.id, providerId: "credential" }, data: { password: hash } });
    await db.session.deleteMany({ where: { userId: existente.id } }); // derruba sessões antigas
    console.log("Senha do administrador atualizada.");
    return;
  }
  const admin = await ctx.internalAdapter.createUser({ email, name: "Administrador", emailVerified: true }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: admin.id, providerId: "credential", accountId: admin.id, password: hash });
  console.log("Administrador criado.");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
