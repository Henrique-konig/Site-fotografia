import Image from "next/image";
import Link from "next/link";
import { CardTorneio } from "@/components/CardTorneio";
import { Galeria } from "@/components/Galeria";
import { FaixaCategorias } from "@/components/FaixaCategorias";
import { Visor } from "@/components/Visor";
import { getCategorias, getConfiguracao, getDestaques, getUltimosTorneios } from "@/lib/conteudo";
import { linkWhatsApp } from "@/lib/whatsapp";

const PASSOS = [
  { titulo: "Conte o que você precisa", texto: "Preencha o orçamento em menos de um minuto. A conversa continua no WhatsApp." },
  { titulo: "Combinamos os detalhes", texto: "Data, local, estilo das fotos e valores, tudo alinhado antes do dia." },
  { titulo: "Receba suas fotos", texto: "Fotos tratadas e entregues em galeria online, prontas para baixar e compartilhar." },
];

export default async function Inicio() {
  const [site, categorias, torneios, destaques] = await Promise.all([
    getConfiguracao(),
    getCategorias(),
    getUltimosTorneios(3),
    getDestaques(6),
  ]);
  const nomes = categorias.length ? categorias.map((c) => c.nome) : ["Ensaios", "Eventos", "Retratos", "Esportes"];

  return (
    <>
      {/* HERO */}
      <section className="grao relative isolate flex min-h-[88svh] items-end overflow-hidden">
        {site.heroUrl ? (
          <>
            <Image src={site.heroUrl} alt={site.heroAlt} fill preload sizes="100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-noite via-noite/45 to-noite/10" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-noite/70 to-transparent" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ameixa via-noite to-noite" />
            <div className="absolute -top-40 -right-40 -z-10 size-[620px] animate-deriva rounded-full bg-violeta/25 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-52 -left-32 -z-10 size-[520px] animate-deriva-2 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
            <Visor className="absolute inset-0 -z-10 size-full text-white/[0.09]" />
          </>
        )}
        <div className="mx-auto w-full max-w-7xl px-4 pt-32 pb-14 md:px-8 md:pb-20">
          <p className="rotulo entra mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-noite/50 px-4 py-2 backdrop-blur">
            <span className="size-2 rounded-full bg-violeta" aria-hidden="true" />
            Fotografia profissional
          </p>
          <h1 className="entra entra-2 max-w-5xl text-[clamp(2.6rem,10.5vw,8rem)] leading-[0.95] [font-stretch:112%]">
            Cada momento, <em className="degrade font-serif font-normal">registrado.</em>
          </h1>
          <p className="entra entra-3 mt-6 max-w-xl text-lg text-osso/85 md:text-xl">
            Ensaios, eventos, retratos e coberturas esportivas sob encomenda em {site.cidade}.
          </p>
          <div className="entra entra-3 mt-9 flex flex-wrap gap-3">
            <Link href="/orcamento" className="btn btn-principal btn-grande">Pedir orçamento</Link>
            <Link href="/portfolio" className="btn btn-grande border-2 border-osso/70 hover:bg-osso hover:text-noite">
              Ver portfólio
            </Link>
          </div>
        </div>
      </section>

      {/* FAIXA */}
      <FaixaCategorias nomes={nomes} />

      {/* SERVIÇOS */}
      {categorias.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28" data-revelar aria-labelledby="servicos">
          <p className="rotulo text-violeta">Serviços</p>
          <h2 id="servicos" className="mt-3 text-2xl">O que eu fotografo</h2>
          <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {categorias.map((c, i) => (
              <li key={c.id} className="min-w-0">
                <Link
                  href={`/portfolio?categoria=${c.slug}`}
                  className="group holofote flex min-h-44 flex-col justify-between rounded-2xl border border-white/10 bg-carvao p-5 transition-colors duration-300 hover:border-violeta hover:bg-violeta hover:text-noite md:min-h-56"
                >
                  <span className="font-serif text-3xl text-bruma italic transition-colors group-hover:text-noite/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="titulo flex items-end justify-between gap-2 text-base break-words md:text-xl">
                    {c.nome}
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* DESTAQUES */}
      {destaques.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 md:px-8 md:pb-28" data-revelar aria-labelledby="destaques">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="rotulo text-violeta">Portfólio</p>
              <h2 id="destaques" className="mt-3 text-2xl">Destaques</h2>
            </div>
            <Link href="/portfolio" className="flex min-h-11 shrink-0 items-center font-bold text-violeta hover:underline">
              Ver tudo →
            </Link>
          </div>
          <Galeria fotos={destaques} />
        </section>
      )}

      {/* COMO FUNCIONA */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28" data-revelar aria-labelledby="como">
        <p className="rotulo text-violeta">Como funciona</p>
        <h2 id="como" className="mt-3 max-w-3xl text-2xl">
          Da ideia à foto pronta, <em className="degrade font-serif font-normal">sem complicação</em>
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} data-revelar style={{ "--atraso": `${i * 120}ms` } as React.CSSProperties} className="border-t border-white/15 pt-6">
              <span className="font-serif text-6xl leading-none text-violeta italic">{i + 1}</span>
              <h3 className="mt-4 text-xl break-words hyphens-auto">{p.titulo}</h3>
              <p className="mt-2 text-bruma">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ÚLTIMOS TORNEIOS */}
      <section className="mx-auto max-w-7xl px-4 pb-20 md:px-8 md:pb-28" data-revelar aria-labelledby="ultimos">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="rotulo text-violeta">Eventos</p>
            <h2 id="ultimos" className="mt-3 text-2xl">Participou de um evento? Ache suas fotos</h2>
          </div>
          <Link href="/eventos" className="flex min-h-11 shrink-0 items-center font-bold text-violeta hover:underline">
            Ver todos →
          </Link>
        </div>
        {torneios.length ? (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {torneios.map((t) => (
              <li key={t.id}><CardTorneio t={t} /></li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-white/20 p-10 text-center">
            <p className="titulo text-xl">As fotos dos primeiros eventos chegam em breve</p>
            <p className="mt-2 text-bruma">Enquanto isso, peça um orçamento para o seu evento.</p>
          </div>
        )}
      </section>

      {/* CHAMADA FINAL */}
      <section data-revelar className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-violeta p-8 text-noite md:p-16">
          <Visor className="absolute -right-24 -bottom-16 -z-10 w-[640px] text-noite/15" />
          <h2 className="max-w-3xl text-[clamp(2rem,6vw,4.25rem)]">
            Tem uma história para <em className="font-serif font-normal">registrar?</em>
          </h2>
          <p className="mt-4 max-w-lg text-lg text-noite/80">Conte o básico e eu respondo pelo WhatsApp.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/orcamento" className="btn btn-grande bg-noite text-osso hover:bg-grafite">Pedir orçamento</Link>
            <a href={linkWhatsApp(site.whatsapp, "Olá! Vim pelo site.")} className="btn btn-grande border-2 border-noite hover:bg-noite hover:text-violeta" rel="noopener">
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
