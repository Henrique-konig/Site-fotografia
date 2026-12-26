import type { MetadataRoute } from "next";
import { getConfiguracao } from "@/lib/conteudo";
import { manifestoBase } from "@/lib/manifesto";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { nome } = await getConfiguracao();
  return {
    ...manifestoBase,
    id: "/",
    name: nome,
    short_name: "MatheusFotos",
    description: "Portfólio, eventos e orçamento de fotografia.",
    start_url: "/",
    scope: "/",
  };
}
