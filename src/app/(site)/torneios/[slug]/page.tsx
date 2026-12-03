import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Galeria } from "@/components/Galeria";
import { JsonLd } from "@/components/JsonLd";
import { getSlugsTorneios, getTorneio } from "@/lib/conteudo";
import { dataExtenso, dataISO } from "@/lib/formato";

export async function generateStaticParams() {
  const slugs = await getSlugsTorneios();
  // Cache Components exige ao menos um parâmetro; com banco vazio, usa um que dá 404.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: "sem-torneios" }];
}

export async function generateMetadata({ params }: PageProps<"/torneios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTorneio(slug);
  if (!t) return { title: "Torneio não encontrado" };
  const descricao = `Fotos: ${t.nome} — ${t.cidade}, ${dataExtenso(t.data)}.`;
  return {
    title: t.nome,
    description: descricao,
    alternates: { canonical: `/torneios/${t.slug}` },
    openGraph: { title: t.nome, description: descricao, images: t.capaUrl ? [t.capaUrl] : undefined },
  };
}

export default function PaginaTorneio({ params }: PageProps<"/torneios/[slug]">) {
  // params dentro de Suspense: torneios novos (fora do build) renderizam sem bloquear a página.
  return (
    <Suspense fallback={<div className="h-[60svh] animate-pulse bg-tinta" aria-hidden="true" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: PageProps<"/torneios/[slug]">["params"] }) {
  const { slug } = await params;
  const t = await getTorneio(slug);
  if (!t) notFound();

  const evento = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: t.nome,
    startDate: dataISO(t.data),
    sport: "Futebol",
    location: { "@type": "Place", name: t.local ?? t.cidade, address: t.cidade },
    ...(t.capaUrl && { image: t.capaUrl }),
  };
  return (
    <article>
      <JsonLd dados={evento} />
      <header className="relative isolate overflow-hidden bg-tinta text-papel">
        {t.capaUrl && (
          <Image src={t.capaUrl} alt="" fill preload sizes="100vw" className="-z-10 object-cover opacity-60" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-tinta to-transparent" />
        <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 md:px-8 md:pt-40">
          <Link href="/torneios" className="flex min-h-11 w-fit items-center text-sm font-semibold text-papel/90 hover:underline">
            ← Todos os torneios
          </Link>
          <h1 className="mt-2 text-3xl">{t.nome}</h1>
          <p className="mt-3 text-lg text-papel/90">
            <time dateTime={dataISO(t.data)}>{dataExtenso(t.data)}</time> · {t.local ? `${t.local}, ` : ""}
            {t.cidade}
          </p>
          <div className="mt-8">
            {t.linkVenda ? (
              <a href={t.linkVenda} className="btn btn-principal text-lg" rel="noopener" target="_blank">
                Ver e comprar fotos ↗
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            ) : (
              <p className="inline-flex min-h-11 items-center rounded-full border-2 border-papel/60 px-5 font-semibold">
                Fotos em breve
              </p>
            )}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12 md:px-8" aria-labelledby="amostras">
        <h2 id="amostras" className="mb-8 text-2xl">Amostras</h2>
        {t.fotos.length ? (
          <Galeria fotos={t.fotos} />
        ) : (
          <p className="text-cinza">As amostras deste torneio ainda não foram publicadas.</p>
        )}
        {t.linkVenda && t.fotos.length > 0 && (
          <a href={t.linkVenda} className="btn btn-principal mt-10" rel="noopener" target="_blank">
            Ver todas e comprar ↗<span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
      </section>
    </article>
  );
}
