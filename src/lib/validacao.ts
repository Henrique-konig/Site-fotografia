import { z } from "zod";
import { normalizarChave, reaisParaCentavos } from "@/lib/pix";

// Aceita o link de qualquer hospedagem de imagem (Cloudinary, outro serviço ou seu servidor), só https.
// Marca d'água e otimização automáticas só funcionam com Cloudinary.
export const urlImagem = z
  .string()
  .trim()
  .url("Cole o link completo da foto (começa com https://).")
  .refine((u) => u.startsWith("https://"), { error: () => "O link precisa começar com https://." });

const texto = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, `Use no máximo ${max} caracteres.`);
const opcional = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`).transform((v) => v || null);
const booleano = z.preprocess((v) => v === "on" || v === "true" || v === "sim", z.boolean());
const dimensao = z.coerce.number().int().min(1).max(20000);
const linkExterno = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || /^https:\/\/[^\s]+$/.test(v), "O link precisa começar com https://")
  .transform((v) => v || null);

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

export const esquemaTorneio = z
  .object({
    nome: texto(3, 120, "Escreva o nome do torneio."),
    slug: z.string().trim().max(80).transform(slugify),
    cidade: texto(2, 80, "Escreva a cidade."),
    local: opcional(120),
    data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data do torneio."),
    capaUrl: z.union([z.literal(""), urlImagem]).transform((v) => v || null),
    capaLargura: z.union([z.literal(""), dimensao]).transform((v) => (v === "" ? null : v)),
    capaAltura: z.union([z.literal(""), dimensao]).transform((v) => (v === "" ? null : v)),
    capaMenor: booleano,
    capaAutoriz: booleano,
    linkVenda: linkExterno,
    vendaPix: booleano,
    publicado: booleano,
  })
  .transform((t) => ({ ...t, slug: t.slug || slugify(t.nome) }))
  .superRefine((t, ctx) => {
    if (t.capaUrl && (!t.capaLargura || !t.capaAltura))
      ctx.addIssue({ code: "custom", path: ["capaUrl"], message: "Espere a prévia carregar antes de salvar (precisamos do tamanho da foto)." });
    if (t.publicado && t.capaUrl && t.capaMenor && !t.capaAutoriz)
      ctx.addIssue({ code: "custom", path: ["capaAutoriz"], message: "A capa mostra menor identificável: confirme a autorização ou desmarque “Publicado”." });
  });

export const esquemaFoto = z
  .object({
    url: urlImagem,
    largura: dimensao,
    altura: dimensao,
    alt: texto(5, 200, "Descreva a foto em poucas palavras (ex.: “goleiro defendendo pênalti”)."),
    codigo: z.string().trim().max(60, "Use no máximo 60 caracteres.").transform((v) => v || null),
    categoriaId: z.string().trim().transform((v) => v || null),
    torneioId: z.string().trim().transform((v) => v || null),
    ordem: z.coerce.number().int().min(0).max(100000).catch(0),
    destaque: booleano,
    publicada: booleano,
    menorIdentificavel: z.enum(["sim", "nao"], "Responda se aparece menor identificável.").transform((v) => v === "sim"),
    autorizacaoConfirmada: booleano,
  })
  .superRefine((f, ctx) => {
    if (f.publicada && f.menorIdentificavel && !f.autorizacaoConfirmada)
      ctx.addIssue({ code: "custom", path: ["autorizacaoConfirmada"], message: "Foto com menor identificável só pode ser publicada com autorização confirmada." });
  });

export const esquemaCategoria = z.object({
  nome: texto(2, 40, "Escreva o nome da categoria."),
  ordem: z.coerce.number().int().min(0).max(1000).catch(0),
});

export const esquemaConfig = z.object({
  nome: texto(2, 80, "Escreva o nome ou a marca."),
  cidade: texto(2, 120, "Escreva a cidade e a região atendida."),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => !v || (v.length >= 12 && v.length <= 13), "Use DDI + DDD + número. Ex.: 55 11 91234-5678."),
  instagram: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, ""))
    .pipe(z.string().max(30).regex(/^[\w.]*$/, "Use só o nome de usuário, sem link.")),
  emailRemocao: z.union([z.literal(""), z.string().trim().email("E-mail inválido.")]),
  linkLoja: z.string().trim().max(500).refine((v) => !v || /^https:\/\/\S+$/.test(v), "O link precisa começar com https://"),
  textoSobre: texto(10, 5000, "Escreva o texto sobre você."),
  heroUrl: z.union([z.literal(""), urlImagem]).transform((v) => v || null),
  heroLargura: z.union([z.literal(""), dimensao]).transform((v) => (v === "" ? null : v)),
  heroAltura: z.union([z.literal(""), dimensao]).transform((v) => (v === "" ? null : v)),
  heroAlt: z.string().trim().max(200),
  pixTipo: z.enum(["", "cpf", "cnpj", "email", "celular", "aleatoria"], "Escolha o tipo da chave Pix."),
  pixChave: z.string().trim().max(77),
  pixNome: z.string().trim().max(25, "Use no máximo 25 caracteres (limite do Pix)."),
  pixCidade: z.string().trim().max(15, "Use no máximo 15 caracteres (limite do Pix)."),
  precoFoto: z.string().trim(),
}).transform((c, ctx) => {
  const { precoFoto, ...resto } = c;
  const quer = !!(c.pixChave || c.pixNome || c.pixCidade || precoFoto || c.pixTipo);
  if (!quer) return { ...resto, pixTipo: "", pixChave: "", precoFotoCentavos: 0 };
  const falta = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  const chave = c.pixTipo ? normalizarChave(c.pixTipo, c.pixChave) : null;
  if (!c.pixTipo) falta("pixTipo", "Escolha o tipo da chave Pix.");
  else if (!chave) falta("pixChave", "Chave inválida para o tipo escolhido.");
  if (!c.pixNome) falta("pixNome", "Escreva o nome que aparece no Pix (como no banco).");
  if (!c.pixCidade) falta("pixCidade", "Escreva a cidade da conta.");
  const centavos = reaisParaCentavos(precoFoto || "0");
  if (centavos === null) falta("precoFoto", "Preço inválido. Ex.: 20 ou 20,50");
  else if (centavos > 100000) falta("precoFoto", "Preço alto demais (máx. R$ 1.000 por foto).");
  return { ...resto, pixChave: chave ?? "", precoFotoCentavos: centavos ?? 0 };
});

export type EstadoForm = { ok?: boolean; mensagem?: string; erros?: Record<string, string> };

export function errosDoZod(e: z.ZodError): EstadoForm {
  const erros: Record<string, string> = {};
  for (const i of e.issues) erros[String(i.path[0] ?? "geral")] ??= i.message;
  return { erros, mensagem: "Corrija os campos marcados." };
}
