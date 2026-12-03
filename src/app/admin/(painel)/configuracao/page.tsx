import { FormConfig } from "@/components/admin/FormConfig";
import { db } from "@/lib/db";
import { exigirAdmin } from "@/lib/sessao";

export default async function Configuracao() {
  await exigirAdmin();
  const c = await db.configuracao.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  return (
    <>
      <h1 className="mb-6 text-2xl">Dados do site</h1>
      <FormConfig c={c} />
    </>
  );
}
