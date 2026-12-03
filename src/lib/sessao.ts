import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Checagem real de autorização. Chamar no início de TODA página e ação do painel.
export async function exigirAdmin() {
  const sessao = await auth.api.getSession({ headers: await headers() });
  if (!sessao) redirect("/admin/login");
  return sessao;
}
