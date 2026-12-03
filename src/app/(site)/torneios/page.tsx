import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaTorneios } from "@/components/BuscaTorneios";
import { CardTorneio } from "@/components/CardTorneio";
import { Paginacao } from "@/components/Paginacao";
import { listarTorneios } from "@/lib/conteudo";
import { numeroPagina, textoParam } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Torneios",
  description: "Encontre seu torneio e veja as fotos.",
  alternates: { canonical: "/torneios" },
};

export default function Torneios({ searchParams }: PageProps<"/torneios">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
      <h1 className="text-3xl">Torneios</h1>
      <p className="mt-3 text-cinza">Ache o seu e toque em “Ver e comprar fotos”.</p>
      <Suspense fallback={<EsqueletoLista />}>
        <Resultados searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<"/torneios">["searchParams"] }) {
  const sp = await searchParams;
  const q = textoParam(sp.q);
  const pagina = numeroPagina(sp.pagina);
  const { torneios, paginas, total } = await listarTorneios(q, pagina);

  return (
    <>
      <div className="mt-8 max-w-xl">
        <BuscaTorneios valor={q} />
      </div>
      {torneios.length ? (
        <>
          <p className="sr-only" aria-live="polite">{total} torneios encontrados</p>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {torneios.map((t, i) => (
              <li key={t.id}><CardTorneio t={t} preload={i === 0} nivel={2} /></li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-6 rounded-lg border-2 border-dashed border-linha p-8">
          <p className="font-semibold">{q ? `Nenhum torneio com “${q}”.` : "Nenhum torneio publicado ainda."}</p>
          {q && <p className="mt-2 text-cinza">Tente só o nome da cidade ou uma palavra do nome do torneio.</p>}
        </div>
      )}
      <Paginacao
        pagina={pagina}
        paginas={paginas}
        href={(p) => `/torneios?${new URLSearchParams({ ...(q && { q }), pagina: String(p) })}`}
      />
    </>
  );
}

function EsqueletoLista() {
  return (
    <div className="mt-8" aria-hidden="true">
      <div className="h-12 max-w-xl animate-pulse rounded-lg bg-linha" />
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="aspect-[3/2] animate-pulse rounded-lg bg-linha" />
        ))}
      </div>
    </div>
  );
}
