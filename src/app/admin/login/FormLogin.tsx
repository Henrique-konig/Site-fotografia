"use client";

import { createAuthClient } from "better-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { classeCampo } from "@/components/admin/form";

const cliente = createAuthClient();

export function FormLogin() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const fd = new FormData(e.currentTarget);
    // Passa pela rota /api/auth: é lá que o limite de tentativas age.
    const { error } = await cliente.signIn.email({ email: String(fd.get("email")), password: String(fd.get("senha")) });
    setEnviando(false);
    if (!error) return router.replace("/admin");
    setErro(
      error.status === 429
        ? "Muitas tentativas. Espere 15 minutos e tente de novo."
        : error.status === 401
          ? "E-mail ou senha incorretos. Confira e tente de novo."
          : error.status === 403
            ? `Este endereço não é o oficial do site. Entre por ${process.env.NEXT_PUBLIC_SITE_URL}/admin`
            : "Não consegui entrar agora (não é a sua senha). Confira a internet e tente de novo.",
    );
  }

  return (
    <form onSubmit={entrar} className="space-y-5">
      <div>
        <label htmlFor="email" className="font-semibold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={classeCampo} />
      </div>
      <div>
        <label htmlFor="senha" className="font-semibold">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required className={classeCampo} />
      </div>
      {erro && <p role="alert" className="font-semibold text-destaque">{erro}</p>}
      <button type="submit" disabled={enviando} className="btn btn-principal w-full disabled:opacity-60">
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
