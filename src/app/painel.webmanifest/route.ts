import { manifestoBase } from "@/lib/manifesto";

// App instalado não tem barra de endereço: o painel vira um app próprio, que abre direto em /admin.
// Fica fora de /admin porque o navegador busca o manifesto sem cookie e o proxy mandaria para o login.
export function GET() {
  return Response.json(
    { ...manifestoBase, id: "/admin", name: "Painel MatheusFotos", short_name: "Painel", start_url: "/admin", scope: "/admin" },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
