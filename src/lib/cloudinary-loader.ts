"use client";

import { urlCloudinary } from "@/lib/marca-dagua";

// Transformações do Cloudinary logo após "/upload/" (e marca d'água quando a URL vem marcada).
// URLs que não são do Cloudinary (ex.: /public) passam sem mudança.
export default function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return urlCloudinary(src, width, quality);
}
