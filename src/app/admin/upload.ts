"use server";

import { createHash } from "node:crypto";
import { getConfiguracao } from "@/lib/conteudo";
import { marcaNoEnvio } from "@/lib/marca-dagua";
import { exigirAdmin } from "@/lib/sessao";

const PASTA = "site-fotografia";
const FORMATOS = "jpg,jpeg,png,webp,avif";

export type AssinaturaUpload =
  | { ok: true; cloud: string; apiKey: string; timestamp: number; folder: string; allowedFormats: string; assinatura: string; transformation: string | null }
  | { ok: false; erro: string };

// Assina o upload direto navegador → Cloudinary. Só admin logado consegue; o segredo nunca sai do servidor.
// Foto de evento (à venda) já é gravada com a marca d'água; por estar na assinatura, o navegador não consegue tirar.
export async function assinarUpload(deEvento = false): Promise<AssinaturaUpload> {
  await exigirAdmin();
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const segredo = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !segredo) {
    return { ok: false, erro: "Envio de arquivo ainda não configurado (faltam CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET). Cole o link da foto por enquanto." };
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const transformation = deEvento ? marcaNoEnvio((await getConfiguracao()).nome) : null;
  // Parâmetros assinados, em ordem alfabética, + segredo (formato exigido pelo Cloudinary).
  const paraAssinar = `allowed_formats=${FORMATOS}&folder=${PASTA}&timestamp=${timestamp}${transformation ? `&transformation=${transformation}` : ""}`;
  const assinatura = createHash("sha1").update(paraAssinar + segredo).digest("hex");
  return { ok: true, cloud, apiKey, timestamp, folder: PASTA, allowedFormats: FORMATOS, assinatura, transformation };
}
