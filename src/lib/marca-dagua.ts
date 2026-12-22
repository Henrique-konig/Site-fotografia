// Marca d'água automática (Cloudinary) para fotos de EVENTO.
// A URL é marcada com "#marca=<texto>" (o hash nunca vai ao Cloudinary); o loader lê isso
// e aplica o carimbo + limita a largura. Desligar sem novo código: NEXT_PUBLIC_MARCA_DAGUA=off.
import { SITE_URL } from "@/lib/url";

const MARCADOR = "/image/upload/";
const HASH = "#marca=";
const LARGURA_MAX = 1600; // amostra nunca é entregue maior que isso

export function marcar(url: string, texto: string): string {
  if (process.env.NEXT_PUBLIC_MARCA_DAGUA === "off") return url;
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(MARCADOR)) return url;
  return `${url}${HASH}${encodeURIComponent(texto)}`;
}

const base64Url = (t: string) => btoa(t).replace(/\+/g, "-").replace(/\//g, "_");

// Só letras, números e espaço: vírgula, barra, % e ? quebram a URL de camada do Cloudinary.
function textoSeguro(texto: string): string {
  const limpo = texto.replace(/[^\p{L}\p{N} ]/gu, "").trim().slice(0, 30);
  return encodeURIComponent(`© ${limpo || "Amostra"}`);
}

export function urlCloudinary(src: string, largura: number, qualidade?: number): string {
  const i = src.indexOf(HASH);
  const url = i < 0 ? src : src.slice(0, i);
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(MARCADOR)) return url;

  const marcada = i >= 0;
  const w = marcada ? Math.min(largura, LARGURA_MAX) : largura;
  let transformacao = `f_auto,q_${qualidade ?? "auto"},c_limit,w_${w}`;
  if (marcada) {
    // Azulejo com logo + riscos diagonais (public/marca.png), repetido pela foto inteira.
    // Trocou o marca.png? Aumente o ?v= (o Cloudinary guarda a versão antiga, e até erro 404).
    // O Cloudinary busca o arquivo pela internet; em localhost isso não funciona, então vai o nome em texto.
    transformacao += SITE_URL.startsWith("https://")
      ? `/l_fetch:${base64Url(`${SITE_URL}/marca.png?v=2`)},w_${Math.max(120, Math.round(w / 2.5))}/fl_layer_apply,fl_tiled,o_70`
      : `/l_text:Arial_${Math.max(14, Math.round(w / 22))}_bold:${textoSeguro(decodeURIComponent(src.slice(i + HASH.length)))},co_rgb:ffffff/a_-30/fl_layer_apply,fl_tiled,o_50`;
  }
  return url.replace(MARCADOR, `${MARCADOR}${transformacao}/`);
}
