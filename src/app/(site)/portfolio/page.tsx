import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { Galeria } from "@/components/Galeria";
import { Paginacao } from "@/components/Paginacao";
import { getCategorias, listarFotos } from "@/lib/conteudo";
import { numeroPagina, textoParam } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Portfólio",
  description: "Portfólio de ensaios, eventos, retratos e esportes.",
  alternates: { canonical: "/portfolio" },
};

export default function Portfolio({ searchParams }: PageProps<"/portfolio">) {
  return (
    <>
      <CabecalhoPagina rotulo="Portfólio" titulo={<>Meu <em className="font-serif font-normal text-violeta">trabalho</em></>}>
        Ensaios, eventos, retratos e esportes. Toque numa foto para ampliar.
      </CabecalhoPagina>
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-carvao" aria-hidden="true" />}>
          <Conteudo searchParams={searchParams} />
        </Suspense>
        <div className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-violeta p-8 text-noite md:p-12">
          <p className="titulo text-2xl">Gostou? Vamos fotografar o seu.</p>
          <Link href="/orcamento" className="btn btn-grande bg-noite text-osso hover:bg-grafite">Pedir orçamento</Link>
        </div>
      </div>
    </>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/portfolio">["searchParams"] }) {
  const sp = await searchParams;
  const categoria = textoParam(sp.categoria, 60);
  const pagina = numeroPagina(sp.pagina);
  const [categorias, { fotos, paginas }] = await Promise.all([getCategorias(), listarFotos(categoria, pagina)]);

  const chip = (ativo: boolean) =>
    `flex min-h-11 items-center rounded-full border px-5 font-semibold transition-colors ${
      ativo ? "border-violeta bg-violeta text-noite" : "border-white/20 hover:border-violeta hover:text-violeta"
    }`;

  return (
    <>
      <nav aria-label="Filtrar por categoria">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link href="/portfolio" className={chip(!categoria)} aria-current={!categoria ? "page" : undefined} scroll={false}>
              Todas
            </Link>
          </li>
          {categorias.map((c) => (
            <li key={c.id}>
              <Link
                href={`/portfolio?categoria=${c.slug}`}
                className={chip(categoria === c.slug)}
                aria-current={categoria === c.slug ? "page" : undefined}
                scroll={false}
                prefetch
              >
                {c.nome}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8">
        {fotos.length ? (
          <Galeria key={`${categoria}-${pagina}`} fotos={fotos} />
        ) : (
          <div className="rounded-2xl border border-dashed border-white/20 p-8">
            <p className="titulo text-lg">Nenhuma foto nesta categoria ainda.</p>
            <Link href="/portfolio" className="mt-2 inline-flex min-h-11 items-center font-semibold text-violeta hover:underline">
              Ver todas as fotos
            </Link>
          </div>
        )}
      </div>
      <Paginacao
        pagina={pagina}
        paginas={paginas}
        href={(p) => `/portfolio?${new URLSearchParams({ ...(categoria && { categoria }), pagina: String(p) })}`}
      />
    </>
  );
}
