import { FormTorneio } from "@/components/admin/FormTorneio";
import { exigirAdmin } from "@/lib/sessao";

export default async function NovoTorneio() {
  await exigirAdmin();
  return (
    <>
      <h1 className="mb-6 text-2xl">Novo torneio</h1>
      <FormTorneio />
    </>
  );
}
