"use client";

import { salvarFoto } from "@/app/admin/acoes";
import { Aviso, Caixa, Campo, CampoImagem, classeCampo, useFormAcao } from "@/components/admin/form";

type Opcao = { id: string; nome: string };
type F = {
  id: string; url: string; alt: string; codigo: string | null; largura: number; altura: number; ordem: number; destaque: boolean; publicada: boolean;
  menorIdentificavel: boolean; autorizacaoConfirmada: boolean; categoriaId: string | null; torneioId: string | null;
};

export function FormFoto({ f, categorias, torneios, torneioInicial, categoriaInicial }: {
  f?: F; categorias: Opcao[]; torneios: Opcao[]; torneioInicial?: string; categoriaInicial?: string;
}) {
  const { estado, onSubmit, pendente } = useFormAcao(salvarFoto);
  const e = estado.erros ?? {};
  const menor = f ? (f.menorIdentificavel ? "sim" : "nao") : undefined;
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {f && <input type="hidden" name="id" value={f.id} />}
      <Aviso estado={estado} />
      <Campo nome="torneioId" rotulo="Evento" ajuda="Escolha antes de enviar o arquivo: foto de evento já sobe com a marca d'água gravada. Sem evento, vai para o portfólio, sem marca.">
        <select id="torneioId" name="torneioId" defaultValue={f?.torneioId ?? torneioInicial ?? ""} className={classeCampo}>
          <option value="">Nenhum (vai para o portfólio)</option>
          {torneios.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
        </select>
      </Campo>
      <CampoImagem prefixo="url" rotulo="Foto *" erro={e.url ?? e.largura} url={f?.url} largura={f?.largura} altura={f?.altura} obrigatorio />
      <Campo
        nome="alt"
        rotulo="Descrição da foto *"
        erro={e.alt}
        ajuda="Para quem não enxerga a imagem e para o Google. Ex.: “atacante comemorando gol”."
        defaultValue={f?.alt}
        maxLength={200}
        required
      />
      <Campo nome="codigo" rotulo="Código da foto" erro={e.codigo} ajuda="Nome do arquivo original (ex.: IMG_1234). O cliente cita no pedido e você acha no Drive." defaultValue={f?.codigo ?? ""} maxLength={60} />
      <Campo nome="categoriaId" rotulo="Categoria">
          <select id="categoriaId" name="categoriaId" defaultValue={f?.categoriaId ?? categoriaInicial ?? ""} className={classeCampo}>
            <option value="">Sem categoria</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </Campo>
      <fieldset className="rounded-lg border-2 border-linha p-4" aria-describedby={e.menorIdentificavel ? "erro-menor" : undefined}>
        <legend className="px-1 font-semibold">Aparece criança ou adolescente identificável? *</legend>
        <div className="flex gap-6">
          <label className="flex min-h-11 items-center gap-2"><input type="radio" name="menorIdentificavel" value="sim" defaultChecked={menor === "sim"} className="size-5 accent-destaque" /> Sim</label>
          <label className="flex min-h-11 items-center gap-2"><input type="radio" name="menorIdentificavel" value="nao" defaultChecked={menor === "nao"} className="size-5 accent-destaque" /> Não</label>
        </div>
        {e.menorIdentificavel && <p id="erro-menor" className="text-sm font-semibold text-destaque">{e.menorIdentificavel}</p>}
        <Caixa nome="autorizacaoConfirmada" rotulo="Tenho a autorização do responsável" erro={e.autorizacaoConfirmada} defaultChecked={f?.autorizacaoConfirmada} />
      </fieldset>
      <div className="flex flex-wrap gap-x-8">
        <Caixa nome="publicada" rotulo="Publicada (aparece no site)" defaultChecked={f?.publicada ?? true} />
        <Caixa nome="destaque" rotulo="Destaque na página inicial (só fotos sem evento)" defaultChecked={f?.destaque} />
      </div>
      <Campo nome="ordem" rotulo="Ordem" ajuda="Menor aparece primeiro." type="number" min={0} inputMode="numeric" defaultValue={f?.ordem ?? 0} className={`${classeCampo} max-w-32`} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pendente} className="btn btn-principal disabled:opacity-60">{pendente ? "Salvando…" : "Salvar foto"}</button>
        {!f && (
          <button type="submit" name="depois" value="outra" disabled={pendente} className="btn btn-secundario disabled:opacity-60">
            Salvar e adicionar outra
          </button>
        )}
      </div>
    </form>
  );
}
