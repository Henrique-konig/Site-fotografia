// Marca d'água automática (Cloudinary) para fotos de EVENTO.
// A URL é marcada com "#marca=<texto>" (o hash nunca vai ao Cloudinary); o loader lê isso
// e aplica o carimbo + limita a largura. Desligar sem novo código: NEXT_PUBLIC_MARCA_DAGUA=off.
const MARCADOR = "/image/upload/";
const HASH = "#marca=";
const LARGURA_MAX = 1600; // amostra nunca é entregue maior que isso

export function marcar(url: string, texto: string): string {
  if (process.env.NEXT_PUBLIC_MARCA_DAGUA === "off") return url;
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(MARCADOR)) return url;
  return `${url}${HASH}${encodeURIComponent(texto)}`;
}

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
    const texto = textoSeguro(decodeURIComponent(src.slice(i + HASH.length)));
    const tamanho = Math.max(14, Math.round(w / 12));
    const carimbo = `l_text:Arial_${tamanho}_bold:${texto},co_rgb:ffffff`;
    transformacao +=
      `/${carimbo}/fl_layer_apply,g_center,o_35` +
      `/${carimbo}/fl_layer_apply,g_north_west,x_${Math.round(w / 30)},y_${Math.round(w / 30)},o_30` +
      `/${carimbo}/fl_layer_apply,g_south_east,x_${Math.round(w / 30)},y_${Math.round(w / 30)},o_30`;
  }
  return url.replace(MARCADOR, `${MARCADOR}${transformacao}/`);
}
