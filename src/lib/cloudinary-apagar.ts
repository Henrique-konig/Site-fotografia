import "server-only";

// "…/image/upload/v123/pasta/foto.jpg" → "pasta/foto". Só arquivos da NOSSA conta; o resto devolve null.
export function publicId(url: string, cloud: string): string | null {
  const base = `https://res.cloudinary.com/${cloud}/image/upload/`;
  if (!url.startsWith(base)) return null;
  const m = /^(?:v\d+\/)?([^?#]+)\.\w+$/.exec(url.slice(base.length).split("#")[0]);
  try {
    return m && decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

// Apaga para sempre (até 100 por chamada) e limpa o CDN. Devolve false se algo pode ter sobrado.
export async function apagarDoCloudinary(urls: string[]): Promise<boolean> {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const chave = process.env.CLOUDINARY_API_KEY;
  const segredo = process.env.CLOUDINARY_API_SECRET;
  if (!cloud) return true; // sem conta configurada, nenhum arquivo é nosso
  const ids = urls.map((u) => publicId(u, cloud)).filter((v) => v !== null);
  if (ids.length === 0) return true;
  if (!chave || !segredo) return false;
  const corpo = new URLSearchParams([...ids.map((v) => ["public_ids[]", v]), ["invalidate", "true"]]);
  try {
    const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload?${corpo}`, {
      method: "DELETE",
      headers: { Authorization: `Basic ${btoa(`${chave}:${segredo}`)}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.error("Cloudinary não apagou:", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("Cloudinary não apagou:", e);
    return false;
  }
}
