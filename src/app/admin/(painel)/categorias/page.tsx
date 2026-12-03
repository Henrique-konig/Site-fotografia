import { excluirCategoria } from "../../acoes";
import { BotaoExcluir } from "@/components/admin/form";
import { FormCategoria } from "@/components/admin/FormCategoria";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/sessao";

export default async function Categorias() {
  await exigirAdmin();
  const categorias = await db.categoria.findMany({ orderBy: [{ ordem: "asc" }, { nome: "asc" }], include: { _count: { select: { fotos: true } } } });
  return (
    <>
      <h1 className="text-2xl">Categorias</h1>
      <p className="mt-2 text-cinza">Aparecem como serviços na página inicial, como filtros no portfólio e como tipos no orçamento.</p>
      <div className="mt-6 rounded-lg border-2 border-tinta bg-grafite p-4"><FormCategoria /></div>
      <ul className="mt-6 space-y-3">
        {categorias.map((c) => (
          <li key={c.id} className="rounded-lg border-2 border-linha bg-grafite p-4">
            <FormCategoria c={c} />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-sm text-cinza">{c._count.fotos} fotos</p>
              <BotaoExcluir acao={excluirCategoria} id={c.id} pergunta={`Excluir a categoria “${c.nome}”? As fotos continuam, sem categoria.`} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
