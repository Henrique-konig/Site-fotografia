import Image from "next/image";
import Link from "next/link";
import { alternarFoto, excluirFotos } from "../../acoes";
import { BarraLote } from "@/components/admin/BarraLote";
import { BotaoExcluir } from "@/components/admin/form";
import { Paginacao } from "@/components/Paginacao";
import { db } from "@/lib/db";
import { numeroPagina, textoParam } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";

const POR_PAGINA = 30;

export default async function ListaFotos({ searchParams }: PageProps<"/admin/fotos">) {
  await exigirAdmin();
  const sp = await searchParams;
  const torneio = textoParam(sp.torneio, 40);
  const pagina = numeroPagina(sp.pagina);
  const where = torneio ? { torneioId: torneio } : {};
  const [total, fotos, torneios] = await Promise.all([
    db.foto.count({ where }),
    db.foto.findMany({
      where,
      orderBy: [{ criadoEm: "desc" }],
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
      include: { torneio: { select: { nome: true } }, categoria: { select: { nome: true } } },
    }),
    db.torneio.findMany({ orderBy: { data: "desc" }, select: { id: true, nome: true } }),
  ]);
  const excluir = excluirFotos.bind(null, { torneio, pagina });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl">Fotos</h1>
        <Link href={`/admin/fotos/nova${torneio ? `?torneio=${torneio}` : ""}`} className="btn btn-principal">+ Adicionar foto</Link>
      </div>
      {sp.salvo && <p role="status" className="mt-4 rounded-lg bg-violeta/15 p-3 font-semibold text-osso">Foto salva.</p>}
      {sp.excluidas && <p role="status" className="mt-4 rounded-lg bg-violeta/15 p-3 font-semibold text-osso">{Number(sp.excluidas) || 0} foto(s) excluída(s).</p>}
      {sp.sobrou && <p role="alert" className="mt-4 rounded-lg bg-destaque/15 p-3 font-semibold text-destaque-escuro">Saíram do site, mas não consegui apagar os arquivos no Cloudinary. Apague por lá, em Assets.</p>}
      <form className="mt-6 flex flex-wrap items-end gap-2" action="/admin/fotos">
        <label className="w-full font-semibold sm:w-auto" htmlFor="torneio">Filtrar por evento</label>
        <select id="torneio" name="torneio" defaultValue={torneio} className="min-h-11 min-w-0 flex-1 rounded-lg border-2 border-linha bg-grafite px-3 sm:flex-none">
          <option value="">Todos</option>
          {torneios.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
        </select>
        <button type="submit" className="btn btn-secundario">Filtrar</button>
      </form>
      {fotos.length === 0 && <p className="mt-8 text-cinza">Nenhuma foto aqui ainda.</p>}
      {fotos.length > 0 && <BarraLote key={fotos.map((f) => f.id).join()} acao={excluir} total={fotos.length} />}
      <ul className="mt-6 space-y-3">
        {fotos.map((f) => {
          const bloqueada = f.menorIdentificavel && !f.autorizacaoConfirmada;
          return (
            <li key={f.id} className="flex flex-col gap-3 rounded-lg border-2 border-linha bg-grafite p-3 sm:flex-row">
              <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
                <input type="checkbox" form="lote" name="id" value={f.id} aria-label={`Selecionar: ${f.alt}`} className="size-5 accent-violeta" />
              </label>
              <Image src={f.url} alt={f.alt} width={f.largura} height={f.altura} sizes="160px" className="h-28 w-40 rounded object-cover" />
              <div className="flex-1">
                <p className="font-semibold">{f.alt}</p>
                <p className="mt-1 text-sm text-cinza">
                  {f.torneio?.nome ?? "Sem evento"} · {f.categoria?.nome ?? "Sem categoria"}
                  {f.destaque && " · Destaque"}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {f.publicada && !bloqueada ? "Publicada" : "Não aparece no site"}
                  {bloqueada && <span className="text-destaque"> · menor sem autorização</span>}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link href={`/admin/fotos/${f.id}`} className="btn btn-secundario">Editar</Link>
                  <form action={alternarFoto}>
                    <input type="hidden" name="id" value={f.id} />
                    <button type="submit" className="btn btn-secundario">{f.publicada ? "Despublicar" : "Publicar"}</button>
                  </form>
                  <BotaoExcluir acao={excluir} id={f.id} pergunta="Excluir esta foto? O arquivo também é apagado do Cloudinary. Não dá para desfazer." />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-cinza">{total} fotos</p>
      <Paginacao
        pagina={pagina}
        paginas={Math.max(1, Math.ceil(total / POR_PAGINA))}
        href={(p) => `/admin/fotos?${new URLSearchParams({ ...(torneio && { torneio }), pagina: String(p) })}`}
      />
    </>
  );
}
