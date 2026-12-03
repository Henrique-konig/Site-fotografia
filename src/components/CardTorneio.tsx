import Image from "next/image";
import Link from "next/link";
import { LinhasDeCampo } from "@/components/LinhasDeCampo";
import type { TorneioPublico } from "@/lib/conteudo";
import { dataExtenso, diaDoMes, mesCurto } from "@/lib/formato";

export function CardTorneio({ t, preload = false, nivel = 3 }: { t: TorneioPublico; preload?: boolean; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  return (
    <Link
      href={`/torneios/${t.slug}`}
      className="group holofote block overflow-hidden rounded-2xl border border-white/10 bg-carvao transition duration-300 hover:-translate-y-1 hover:border-violeta/60"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-grafite">
        {t.capaUrl ? (
          <Image
            src={t.capaUrl}
            alt=""
            fill
            preload={preload}
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-ameixa to-noite" />
            <LinhasDeCampo className="absolute inset-0 size-full text-white/15" />
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" aria-hidden="true" />
        <div className="absolute top-3 left-3 rounded-xl bg-violeta px-3 py-2 text-center leading-none text-noite" aria-hidden="true">
          <span className="titulo block text-xl">{diaDoMes(t.data)}</span>
          <span className="mt-0.5 block text-[0.7rem] font-bold tracking-wider uppercase">{mesCurto(t.data)}</span>
        </div>
      </div>
      <div className="p-5">
        <Titulo className="text-xl transition-colors group-hover:text-violeta">{t.nome}</Titulo>
        <p className="mt-2 text-sm text-bruma">
          {t.cidade} · {dataExtenso(t.data)}
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-violeta">
          {t.linkVenda ? "Fotos à venda" : "Fotos em breve"}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </p>
      </div>
    </Link>
  );
}
