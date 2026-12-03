import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { getConfiguracao } from "@/lib/conteudo";

export const metadata: Metadata = { title: "Sobre", alternates: { canonical: "/sobre" } };

export default async function Sobre() {
  const site = await getConfiguracao();
  return (
    <>
      <CabecalhoPagina rotulo="Sobre" titulo={<>Quem faz as <em className="font-serif font-normal text-violeta">fotos</em></>} />
      <div className="mx-auto max-w-3xl px-4 py-14 md:py-20">
        <div className="border-l-2 border-violeta pl-6 text-xl leading-relaxed whitespace-pre-line text-osso/90 md:text-2xl md:leading-relaxed">
          {site.textoSobre}
        </div>
        <p className="mt-10 text-bruma">Atendo {site.cidade}.</p>
        <Link href="/orcamento" className="btn btn-principal btn-grande mt-8">Pedir orçamento</Link>
      </div>
    </>
  );
}
