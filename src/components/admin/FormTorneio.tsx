"use client";

import { salvarTorneio } from "@/app/admin/acoes";
import { Aviso, Caixa, Campo, CampoImagem, useFormAcao } from "@/components/admin/form";

type T = {
  id: string; nome: string; slug: string; cidade: string; local: string | null; data: string;
  capaUrl: string | null; capaLargura: number | null; capaAltura: number | null;
  capaMenor: boolean; capaAutoriz: boolean; linkVenda: string | null; vendaPix: boolean; publicado: boolean;
};

export function FormTorneio({ t }: { t?: T }) {
  const { estado, onSubmit, pendente } = useFormAcao(salvarTorneio);
  const e = estado.erros ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {t && <input type="hidden" name="id" value={t.id} />}
      <Aviso estado={estado} />
      <Campo nome="nome" rotulo="Nome do torneio *" erro={e.nome} defaultValue={t?.nome} required maxLength={120} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo nome="data" rotulo="Data *" erro={e.data} type="date" defaultValue={t?.data} required />
        <Campo nome="cidade" rotulo="Cidade *" erro={e.cidade} defaultValue={t?.cidade} required maxLength={80} />
      </div>
      <Campo nome="local" rotulo="Local (ginásio, campo…)" erro={e.local} defaultValue={t?.local ?? ""} maxLength={120} />
      <Campo
        nome="linkVenda"
        rotulo="Link onde as fotos são vendidas"
        erro={e.linkVenda}
        ajuda="Sem link, o site mostra “Fotos em breve”."
        type="url"
        defaultValue={t?.linkVenda ?? ""}
        placeholder="https://…"
      />
      <Caixa nome="vendaPix" rotulo="Vender fotos por Pix neste torneio (precisa configurar o Pix em Dados do site)" defaultChecked={t?.vendaPix} />
      <CampoImagem prefixo="capa" rotulo="Foto de capa" erro={e.capaUrl} url={t?.capaUrl} largura={t?.capaLargura} altura={t?.capaAltura} />
      <fieldset className="rounded-lg border-2 border-linha p-4">
        <legend className="px-1 font-semibold">Capa e menores de idade</legend>
        <Caixa nome="capaMenor" rotulo="A capa mostra criança ou adolescente identificável" defaultChecked={t?.capaMenor} />
        <Caixa nome="capaAutoriz" rotulo="Tenho a autorização do responsável" erro={e.capaAutoriz} defaultChecked={t?.capaAutoriz} />
      </fieldset>
      <Campo
        nome="slug"
        rotulo="Endereço da página"
        erro={e.slug}
        ajuda="Deixe vazio para criar a partir do nome. Aparece em /torneios/…"
        defaultValue={t?.slug}
        maxLength={80}
      />
      <Caixa nome="publicado" rotulo="Publicado (aparece no site)" defaultChecked={t?.publicado} />
      <button type="submit" disabled={pendente} className="btn btn-principal w-full sm:w-auto disabled:opacity-60">
        {pendente ? "Salvando…" : "Salvar torneio"}
      </button>
    </form>
  );
}
