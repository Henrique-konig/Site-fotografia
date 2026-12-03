import { FormFoto } from "@/components/admin/FormFoto";
import { db } from "@/lib/db";
import { textoParam } from "@/lib/formato";
import { exigirAdmin } from "@/lib/sessao";

export default async function NovaFoto({ searchParams }: PageProps<"/admin/fotos/nova">) {
  await exigirAdmin();
  const sp = await searchParams;
  const [categorias, torneios] = await Promise.all([
    db.categoria.findMany({ orderBy: { ordem: "asc" }, select: { id: true, nome: true } }),
    db.torneio.findMany({ orderBy: { data: "desc" }, select: { id: true, nome: true } }),
  ]);
  return (
    <>
      <h1 className="mb-6 text-2xl">Adicionar foto</h1>
      {sp.salvo && <p role="status" className="mb-6 rounded-lg bg-green-100 p-3 font-semibold text-green-900">Foto salva. Cole a próxima.</p>}
      <FormFoto categorias={categorias} torneios={torneios} torneioInicial={textoParam(sp.torneio, 40)} categoriaInicial={textoParam(sp.categoria, 40)} />
    </>
  );
}
