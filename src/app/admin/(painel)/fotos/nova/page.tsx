import { FormFoto } from "@/components/admin/FormFoto";
import { UploadLote } from "@/components/admin/UploadLote";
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
      {sp.salvo && <p role="status" className="mb-6 rounded-lg bg-violeta/15 p-3 font-semibold text-osso">Foto salva. Cole a próxima.</p>}
      <UploadLote categorias={categorias} torneios={torneios} torneioInicial={textoParam(sp.torneio, 40)} categoriaInicial={textoParam(sp.categoria, 40)} />
      <h2 className="mt-10 mb-6 text-xl">Ou adicione uma por vez</h2>
      <FormFoto categorias={categorias} torneios={torneios} torneioInicial={textoParam(sp.torneio, 40)} categoriaInicial={textoParam(sp.categoria, 40)} />
    </>
  );
}
