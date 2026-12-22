import type { AssinaturaUpload } from "@/app/admin/upload";
import { GRAVADA } from "@/lib/marca-dagua";

export type Enviada = { url: string; largura: number; altura: number };

// Reduz no navegador: lado maior ≤ 2400 px, JPEG. Cabe no limite do plano grátis, tira EXIF/GPS e evita subir o original.
export async function reduzir(arquivo: File): Promise<Blob> {
  const MAX = 2400;
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu preparar a foto.");
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return await new Promise<Blob>((ok, erro) => canvas.toBlob((b) => (b ? ok(b) : erro(new Error("Não consegui reduzir a foto."))), "image/jpeg", 0.9));
}

// Envia UM arquivo (já com assinatura válida) direto ao Cloudinary.
export async function enviarArquivo(arquivo: File, ass: Extract<AssinaturaUpload, { ok: true }>): Promise<Enviada> {
  if (!arquivo.type.startsWith("image/")) throw new Error("não é uma imagem (use JPG, PNG ou WebP)");
  const reduzida = await reduzir(arquivo);
  const fd = new FormData();
  fd.set("file", reduzida);
  fd.set("api_key", ass.apiKey);
  fd.set("timestamp", String(ass.timestamp));
  fd.set("folder", ass.folder);
  fd.set("allowed_formats", ass.allowedFormats);
  if (ass.transformation) fd.set("transformation", ass.transformation);
  fd.set("signature", ass.assinatura);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${ass.cloud}/image/upload`, { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.secure_url) throw new Error(j?.error?.message ?? "falha no envio");
  return { url: j.secure_url + (ass.transformation ? GRAVADA : ""), largura: j.width, altura: j.height };
}
