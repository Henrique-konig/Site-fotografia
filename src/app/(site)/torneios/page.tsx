import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaTorneios } from "@/components/BuscaTorneios";
import { CabecalhoPagina } from "@/components/CabecalhoPagina";
import { CardTorneio } from "@/components/CardTorneio";
import { Paginacao } from "@/components/Paginacao";
import { listarTorneios } from "@/lib/conteudo";
import { numeroPagina, textoParam } from "@/lib/formato";

export const metadata: Metadata = {
  title: "Eventos e torneios",
  description: "Encontre seu evento ou torneio e veja as fotos.",
  alternates: { canonical: "/torneios" },
};

export default function Torneios({ searchParams }: PageProps<"/torneios">) {
  return (
    <>
      <CabecalhoPagina rotulo="Eventos" titulo={<>Todos os <em className="degrade font-serif font-normal">eventos</em></>}>
        Participou de um torneio ou evento? Busque pelo nome ou pela cidade e toque em “Ver e comprar fotos”.
      </CabecalhoPagina>
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        <Suspense fallback={<EsqueletoLista />}>
          <Resultados searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<"/torneios">["searchParams"] }) {
  const sp = await searchParams;
  const q = textoParam(sp.q);
  const pagina = numeroPagina(sp.pagina);
  const { torneios, paginas, total } = await listarTorneios(q, pagina);

  return (
    <>
      <div className="max-w-xl">
        <BuscaTorneios valor={q} />
      </div>
      {torneios.length ? (
        <>
          <p className="sr-only" aria-live="polite">{total} torneios encontrados</p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {torneios.map((t, i) => (
              <li key={t.id}><CardTorneio t={t} preload={i === 0} nivel={2} /></li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-white/20 p-8">
          <p className="titulo text-lg">{q ? `Nenhum torneio com “${q}”.` : "Nenhum torneio publicado ainda."}</p>
          {q && <p className="mt-2 text-bruma">Tente só o nome da cidade ou uma palavra do nome do torneio.</p>}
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
    <div aria-hidden="true">
      <div className="h-14 max-w-xl animate-pulse rounded-full bg-carvao" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-carvao" />
        ))}
      </div>
    </div>
  );
}
