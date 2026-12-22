import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

// Tags usadas para revalidar as páginas públicas quando o painel muda algo.
export const TAGS = { config: "config", torneios: "torneios", fotos: "fotos", categorias: "categorias" } as const;

export const POR_PAGINA_TORNEIOS = 12;
export const POR_PAGINA_FOTOS = 24;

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
  pixTipo: "",
  pixChave: "",
  pixNome: "",
  pixCidade: "",
  precoFotoCentavos: 0,
};

// Foto só aparece publicada e, se tiver menor identificável, com autorização confirmada.
export const FOTO_VISIVEL: Prisma.FotoWhereInput = {
  publicada: true,
  OR: [{ menorIdentificavel: false }, { autorizacaoConfirmada: true }],
};

const CAMPOS_FOTO = { id: true, url: true, alt: true, codigo: true, largura: true, altura: true } as const;
export type FotoPublica = { id: string; url: string; alt: string; codigo: string | null; largura: number; altura: number };

const CAMPOS_TORNEIO = {
  id: true, slug: true, nome: true, cidade: true, local: true, data: true,
  capaUrl: true, capaLargura: true, capaAltura: true, capaMenor: true, capaAutoriz: true, linkVenda: true, vendaPix: true,
} as const;

type TorneioBruto = Prisma.TorneioGetPayload<{ select: typeof CAMPOS_TORNEIO }>;

// Remove a capa se ela tiver menor sem autorização.
function semCapaBloqueada({ capaMenor, capaAutoriz, ...t }: TorneioBruto) {
  const capaLiberada = !!t.capaUrl && (!capaMenor || capaAutoriz);
  return capaLiberada ? t : { ...t, capaUrl: null, capaLargura: null, capaAltura: null };
}
export type TorneioPublico = ReturnType<typeof semCapaBloqueada>;

export async function getConfiguracao() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.config);
  const c = await db.configuracao.findUnique({ where: { id: 1 } });
  return { ...CONFIG_PADRAO, ...c };
}

export async function getCategorias() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.categorias);
  return db.categoria.findMany({ orderBy: [{ ordem: "asc" }, { nome: "asc" }], select: { id: true, nome: true, slug: true } });
}

export async function getUltimosTorneios(qtd = 3) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.torneios);
  const lista = await db.torneio.findMany({
    where: { publicado: true },
    orderBy: { data: "desc" },
    take: qtd,
    select: CAMPOS_TORNEIO,
  });
  return lista.map(semCapaBloqueada);
}

export async function listarTorneios(busca: string, pagina: number) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.torneios);
  const termo = busca.trim();
  const where: Prisma.TorneioWhereInput = {
    publicado: true,
    ...(termo && {
      OR: [
        { nome: { contains: termo, mode: "insensitive" } },
        { cidade: { contains: termo, mode: "insensitive" } },
      ],
    }),
  };
  const [total, lista] = await Promise.all([
    db.torneio.count({ where }),
    db.torneio.findMany({
      where,
      orderBy: { data: "desc" },
      skip: (pagina - 1) * POR_PAGINA_TORNEIOS,
      take: POR_PAGINA_TORNEIOS,
      select: CAMPOS_TORNEIO,
    }),
  ]);
  return { total, paginas: Math.max(1, Math.ceil(total / POR_PAGINA_TORNEIOS)), torneios: lista.map(semCapaBloqueada) };
}

export async function getTorneio(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.torneios, TAGS.fotos);
  const t = await db.torneio.findFirst({
    where: { slug, publicado: true },
    select: {
      ...CAMPOS_TORNEIO,
      fotos: { where: FOTO_VISIVEL, orderBy: [{ ordem: "asc" }, { criadoEm: "asc" }], take: 1000, select: CAMPOS_FOTO },
    },
  });
  if (!t) return null;
  const { fotos, ...resto } = t;
  return { ...semCapaBloqueada(resto), fotos };
}

export async function getSlugsTorneios() {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.torneios);
  return db.torneio.findMany({ where: { publicado: true }, select: { slug: true, atualizadoEm: true } });
}

export async function getDestaques(qtd = 6) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.fotos);
  return db.foto.findMany({
    where: { ...FOTO_VISIVEL, torneioId: null, destaque: true },
    orderBy: [{ ordem: "asc" }, { criadoEm: "desc" }],
    take: qtd,
    select: CAMPOS_FOTO,
  });
}

export async function listarFotos(categoriaSlug: string, pagina: number) {
  "use cache";
  cacheLife("max");
  cacheTag(TAGS.fotos, TAGS.categorias);
  const where: Prisma.FotoWhereInput = {
    ...FOTO_VISIVEL,
    torneioId: null, // foto de evento é para venda: só aparece (marcada) na página do evento
    ...(categoriaSlug && { categoria: { slug: categoriaSlug } }),
  };
  const [total, fotos] = await Promise.all([
    db.foto.count({ where }),
    db.foto.findMany({
      where,
      orderBy: [{ destaque: "desc" }, { ordem: "asc" }, { criadoEm: "desc" }],
      skip: (pagina - 1) * POR_PAGINA_FOTOS,
      take: POR_PAGINA_FOTOS,
      select: CAMPOS_FOTO,
    }),
  ]);
  return { total, paginas: Math.max(1, Math.ceil(total / POR_PAGINA_FOTOS)), fotos };
}
