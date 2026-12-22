import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Checagem real de autorização. Chamar no início de TODA página e ação do painel.
// cache(): layout e página chamam isto na mesma requisição; assim a sessão é buscada no banco uma vez só.
export const exigirAdmin = cache(async () => {
  const sessao = await auth.api.getSession({ headers: await headers() });
  if (!sessao) redirect("/admin/login");
  return sessao;
});
