import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { getConfiguracao } from "@/lib/conteudo";
import { SITE_URL } from "@/lib/url";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getConfiguracao();
  const descricao = `Fotos de torneios de futebol e ensaios sob encomenda em ${site.cidade}. Ache seu torneio ou peça um orçamento.`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${site.nome} — Fotografia esportiva`, template: `%s · ${site.nome}` },
    description: descricao,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: site.nome,
      description: descricao,
      images: site.heroUrl ? [{ url: site.heroUrl, width: site.heroLargura ?? undefined, height: site.heroAltura ?? undefined, alt: site.heroAlt }] : undefined,
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
