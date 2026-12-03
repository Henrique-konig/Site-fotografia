"use client";

import { salvarCategoria } from "@/app/admin/acoes";
import { Aviso, Campo, classeCampo, useFormAcao } from "@/components/admin/form";

export function FormCategoria({ c }: { c?: { id: string; nome: string; ordem: number } }) {
  const { estado, onSubmit, pendente } = useFormAcao(salvarCategoria);
  const e = estado.erros ?? {};
  const sufixo = c?.id ?? "nova";
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3" noValidate>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="min-w-48 flex-1">
        <Campo nome={`nome-${sufixo}`} rotulo={c ? "Nome" : "Nova categoria"} erro={e.nome}>
          <input id={`nome-${sufixo}`} name="nome" defaultValue={c?.nome} maxLength={40} className={classeCampo} aria-invalid={!!e.nome} />
        </Campo>
      </div>
      <div className="w-24">
        <Campo nome={`ordem-${sufixo}`} rotulo="Ordem">
          <input id={`ordem-${sufixo}`} name="ordem" type="number" min={0} defaultValue={c?.ordem ?? 0} className={classeCampo} />
        </Campo>
      </div>
      <button type="submit" disabled={pendente} className="btn btn-secundario disabled:opacity-60">{c ? "Salvar" : "Adicionar"}</button>
      <div className="w-full"><Aviso estado={estado} /></div>
    </form>
  );
}
