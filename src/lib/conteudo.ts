import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

// Tags usadas para revalidar as páginas públicas quando o painel muda algo.
export const TAGS = { config: "config", torneios: "torneios", fotos: "fotos", categorias: "categorias" } as const;

const CONFIG_PADRAO = {
  nome: "[PENDENTE: nome]",
  cidade: "[PENDENTE: cidade e região]",
  whatsapp: "",
  instagram: "",
  emailRemocao: "",
  linkLoja: "",
  textoSobre: "[PENDENTE: texto sobre escrito pelo fotógrafo]",
  heroUrl: null as string | null,
  heroLargura: null as number | null,
  heroAltura: null as number | null,
  heroAlt: "",
};

export async function getConfiguracao() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.config);
  const c = await db.configuracao.findUnique({ where: { id: 1 } });
  return { ...CONFIG_PADRAO, ...c };
}
