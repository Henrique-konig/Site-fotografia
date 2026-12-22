import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Cloudinary otimiza (f_auto,q_auto,w_); não gasta cota de otimização da Vercel.
    loader: "custom",
    loaderFile: "./src/lib/cloudinary-loader.ts",
  },
  async redirects() {
    // Endereços antigos (/torneios/…) levam aos novos (/eventos/…).
    return [
      { source: "/torneios", destination: "/eventos", permanent: true },
      { source: "/torneios/:slug", destination: "/eventos/:slug", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
