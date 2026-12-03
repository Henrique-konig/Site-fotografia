import type { MetadataRoute } from "next";
import { getSlugsTorneios } from "@/lib/conteudo";
import { SITE_URL } from "@/lib/url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const torneios = await getSlugsTorneios();
  const fixas = ["", "/torneios", "/portfolio", "/orcamento", "/sobre", "/privacidade"].map((p) => ({ url: `${SITE_URL}${p}` }));
  return [
    ...fixas,
    ...torneios.map((t) => ({ url: `${SITE_URL}/torneios/${t.slug}`, lastModified: t.atualizadoEm })),
  ];
}
