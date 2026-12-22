"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/conteudo";
import { apagarDoCloudinary } from "@/lib/cloudinary-apagar";
import { exigirAdmin } from "@/lib/sessao";
import {
  esquemaCategoria, esquemaConfig, esquemaFoto, esquemaTorneio, errosDoZod, slugify, type EstadoForm,
} from "@/lib/validacao";

const dados = (fd: FormData) => Object.fromEntries([...fd.keys()].map((k) => [k, fd.get(k)?.toString() ?? ""]));
const id = (v: FormDataEntryValue | null) => (typeof v === "string" && /^[a-z0-9]{10,40}$/i.test(v) ? v : null);

// ---------- Sessão ----------
export async function sair() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/admin/login");
}

// ---------- Torneios ----------
export async function salvarTorneio(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const r = esquemaTorneio.safeParse(dados(fd));
  if (!r.success) return errosDoZod(r.error);
  const torneioId = id(fd.get("id"));
  const conflito = await db.torneio.findFirst({ where: { slug: r.data.slug, NOT: torneioId ? { id: torneioId } : undefined } });
  if (conflito) return { erros: { slug: "Já existe um evento com esse endereço. Mude o nome ou o endereço." }, mensagem: "Corrija os campos marcados." };
  const valores = { ...r.data, data: new Date(`${r.data.data}T00:00:00Z`) };
  const t = torneioId
    ? await db.torneio.update({ where: { id: torneioId }, data: valores })
    : await db.torneio.create({ data: valores });
  updateTag(TAGS.torneios);
  redirect(`/admin/torneios/${t.id}?salvo=1`);
}

export async function alternarTorneio(fd: FormData) {
  await exigirAdmin();
  const torneioId = id(fd.get("id"));
  if (!torneioId) return;
  const t = await db.torneio.findUnique({ where: { id: torneioId } });
  if (!t) return;
  // Mesma trava do formulário: capa com menor sem autorização não publica.
  if (!t.publicado && t.capaUrl && t.capaMenor && !t.capaAutoriz) redirect(`/admin/torneios/${t.id}?bloqueado=1`);
  await db.torneio.update({ where: { id: t.id }, data: { publicado: !t.publicado } });
  updateTag(TAGS.torneios);
}

export async function excluirTorneio(fd: FormData) {
  await exigirAdmin();
  const torneioId = id(fd.get("id"));
  if (!torneioId) return;
  // Fotos ficam (torneioId vira nulo) para não perder trabalho por engano.
  await db.torneio.delete({ where: { id: torneioId } }).catch(() => null);
  updateTag(TAGS.torneios);
  updateTag(TAGS.fotos);
  redirect("/admin/torneios");
}

// ---------- Fotos ----------
export async function salvarFoto(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const r = esquemaFoto.safeParse(dados(fd));
  if (!r.success) return errosDoZod(r.error);
  const fotoId = id(fd.get("id"));
  if (fotoId) await db.foto.update({ where: { id: fotoId }, data: r.data });
  else await db.foto.create({ data: r.data });
  updateTag(TAGS.fotos);
  if (fd.get("depois") === "outra") {
    redirect(`/admin/fotos/nova?torneio=${r.data.torneioId ?? ""}&categoria=${r.data.categoriaId ?? ""}&salvo=1`);
  }
  redirect(`/admin/fotos?salvo=1${r.data.torneioId ? `&torneio=${r.data.torneioId}` : ""}`);
}

export type ResultadoLote = { ok: boolean; salvas: number; mensagem: string };

// Salva várias fotos já enviadas. Cada uma passa pela MESMA validação da foto avulsa (inclui a trava de menor).
export async function salvarLote(entrada: {
  fotos: { url: string; largura: number; altura: number; codigo?: string }[];
  alt: string; torneioId: string; categoriaId: string; menorIdentificavel: string; autorizacaoConfirmada: boolean; publicada: boolean;
}): Promise<ResultadoLote> {
  await exigirAdmin();
  if (!Array.isArray(entrada?.fotos) || entrada.fotos.length === 0) return { ok: false, salvas: 0, mensagem: "Nenhuma foto para salvar." };
  if (entrada.fotos.length > 40) return { ok: false, salvas: 0, mensagem: "Envie no máximo 40 fotos por vez." };

  let base = String(entrada.alt ?? "").trim();
  if (!base) {
    const t = id(entrada.torneioId) ? await db.torneio.findUnique({ where: { id: entrada.torneioId }, select: { nome: true } }) : null;
    base = t ? `Foto de ${t.nome}` : "Foto do portfólio";
  }
  const itens = [];
  for (const [i, f] of entrada.fotos.entries()) {
    const r = esquemaFoto.safeParse({
      url: f.url, largura: f.largura, altura: f.altura, codigo: String(f.codigo ?? "").slice(0, 60),
      alt: `${base.slice(0, 190)} ${i + 1}`.trim(),
      torneioId: entrada.torneioId, categoriaId: entrada.categoriaId,
      menorIdentificavel: entrada.menorIdentificavel,
      autorizacaoConfirmada: entrada.autorizacaoConfirmada ? "on" : "",
      publicada: entrada.publicada ? "on" : "", destaque: "", ordem: "0",
    });
    if (!r.success) return { ok: false, salvas: 0, mensagem: errosDoZod(r.error).erros ? Object.values(errosDoZod(r.error).erros!)[0] : "Dados inválidos." };
    itens.push(r.data);
  }
  await db.foto.createMany({ data: itens });
  updateTag(TAGS.fotos);
  return { ok: true, salvas: itens.length, mensagem: `${itens.length} foto(s) salva(s).` };
}

export async function alternarFoto(fd: FormData) {
  await exigirAdmin();
  const fotoId = id(fd.get("id"));
  if (!fotoId) return;
  const f = await db.foto.findUnique({ where: { id: fotoId } });
  if (!f) return;
  if (!f.publicada && f.menorIdentificavel && !f.autorizacaoConfirmada) redirect(`/admin/fotos/${f.id}?bloqueado=1`);
  await db.foto.update({ where: { id: f.id }, data: { publicada: !f.publicada } });
  updateTag(TAGS.fotos);
}

// Exclui uma ou várias fotos (checkboxes "id") do site e apaga os arquivos no Cloudinary.
export async function excluirFotos(filtro: { torneio: string; pagina: number }, fd: FormData) {
  await exigirAdmin();
  const ids = fd.getAll("id").map(id).filter((v) => v !== null).slice(0, 100);
  const fotos = await db.foto.findMany({ where: { id: { in: ids } }, select: { id: true, url: true } });
  await db.foto.deleteMany({ where: { id: { in: fotos.map((f) => f.id) } } });
  updateTag(TAGS.fotos);

  // Arquivo ainda usado em outra foto, capa de evento ou página inicial fica no Cloudinary.
  const urls = [...new Set(fotos.map((f) => f.url))];
  const [outras, capas, config] = await Promise.all([
    db.foto.findMany({ where: { url: { in: urls } }, select: { url: true } }),
    db.torneio.findMany({ where: { capaUrl: { in: urls } }, select: { capaUrl: true } }),
    db.configuracao.findFirst({ where: { heroUrl: { in: urls } }, select: { heroUrl: true } }),
  ]);
  const emUso = new Set([...outras.map((o) => o.url), ...capas.map((c) => c.capaUrl), config?.heroUrl]);
  const ok = await apagarDoCloudinary(urls.filter((u) => !emUso.has(u)));

  redirect(`/admin/fotos?${new URLSearchParams({
    ...(filtro.torneio && { torneio: String(filtro.torneio) }), pagina: String(filtro.pagina), excluidas: String(fotos.length), ...(!ok && { sobrou: "1" }),
  })}`);
}

// ---------- Categorias ----------
export async function salvarCategoria(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const r = esquemaCategoria.safeParse(dados(fd));
  if (!r.success) return errosDoZod(r.error);
  const catId = id(fd.get("id"));
  const slug = slugify(r.data.nome);
  const conflito = await db.categoria.findFirst({
    where: { OR: [{ slug }, { nome: { equals: r.data.nome, mode: "insensitive" } }], NOT: catId ? { id: catId } : undefined },
  });
  if (conflito) return { erros: { nome: "Já existe uma categoria com esse nome." }, mensagem: "Corrija os campos marcados." };
  if (catId) await db.categoria.update({ where: { id: catId }, data: { ...r.data, slug } });
  else await db.categoria.create({ data: { ...r.data, slug } });
  updateTag(TAGS.categorias);
  return { ok: true, mensagem: "Categoria salva." };
}

export async function excluirCategoria(fd: FormData) {
  await exigirAdmin();
  const catId = id(fd.get("id"));
  if (!catId) return;
  await db.categoria.delete({ where: { id: catId } }).catch(() => null); // fotos ficam sem categoria
  updateTag(TAGS.categorias);
  updateTag(TAGS.fotos);
}

// ---------- Configuração ----------
export async function salvarConfig(_: EstadoForm, fd: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const r = esquemaConfig.safeParse(dados(fd));
  if (!r.success) return errosDoZod(r.error);
  await db.configuracao.upsert({ where: { id: 1 }, update: r.data, create: { id: 1, ...r.data } });
  updateTag(TAGS.config);
  return { ok: true, mensagem: "Dados salvos. O site já foi atualizado." };
}
