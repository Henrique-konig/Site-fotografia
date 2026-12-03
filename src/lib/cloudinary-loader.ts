"use client";

// Insere transformações do Cloudinary logo após "/upload/".
// URLs que não são do Cloudinary (ex.: /public) passam sem mudança.
export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  const marcador = "/image/upload/";
  if (!src.startsWith("https://res.cloudinary.com/") || !src.includes(marcador)) {
    return src;
  }
  const params = `f_auto,q_${quality ?? "auto"},c_limit,w_${width}`;
  return src.replace(marcador, `${marcador}${params}/`);
}
