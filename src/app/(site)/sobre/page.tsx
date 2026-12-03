import type { Metadata } from "next";
import Link from "next/link";
import { getConfiguracao } from "@/lib/conteudo";

export const metadata: Metadata = { title: "Sobre", alternates: { canonical: "/sobre" } };

export default async function Sobre() {
  const site = await getConfiguracao();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <h1 className="text-3xl">Sobre</h1>
      <div className="mt-8 space-y-4 text-lg leading-relaxed whitespace-pre-line">{site.textoSobre}</div>
      <p className="mt-8 text-cinza">Atendo {site.cidade}.</p>
      <Link href="/orcamento" className="btn btn-principal mt-8">Pedir orçamento</Link>
    </div>
  );
}
