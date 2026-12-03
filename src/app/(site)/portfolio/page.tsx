import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Galeria } from "@/components/Galeria";
import { Paginacao } from "@/components/Paginacao";
import { getCategorias, listarFotos } from "@/lib/conteudo";
import { numeroPagina, textoParam } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Portfólio",
  description: "Fotos de torneios, times, ensaios e eventos.",
  alternates: { canonical: "/portfolio" },
};

export default function Portfolio({ searchParams }: PageProps<"/portfolio">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
      <h1 className="text-3xl">Portfólio</h1>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-lg bg-linha" aria-hidden="true" />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
      <div className="mt-16 flex flex-wrap items-center gap-4 border-t border-linha pt-8">
        <p className="titulo text-xl">Gostou? Vamos fotografar o seu.</p>
        <Link href="/orcamento" className="btn btn-principal">Pedir orçamento</Link>
      </div>
    </div>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/portfolio">["searchParams"] }) {
  const sp = await searchParams;
  const categoria = textoParam(sp.categoria, 60);
  const pagina = numeroPagina(sp.pagina);
  const [categorias, { fotos, paginas }] = await Promise.all([getCategorias(), listarFotos(categoria, pagina)]);

  const chip = (ativo: boolean) =>
    `flex min-h-11 items-center rounded-full border-2 px-4 font-semibold transition-colors ${
      ativo ? "border-tinta bg-tinta text-papel" : "border-linha hover:border-tinta"
    }`;

  return (
    <>
      <nav aria-label="Filtrar por categoria" className="mt-8">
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
          <div className="rounded-lg border-2 border-dashed border-linha p-8">
            <p className="font-semibold">Nenhuma foto nesta categoria ainda.</p>
            <Link href="/portfolio" className="mt-2 inline-flex min-h-11 items-center font-semibold text-destaque hover:underline">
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
