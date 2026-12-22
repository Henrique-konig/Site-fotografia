"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { salvarLote } from "@/app/admin/acoes";
import { assinarUpload } from "@/app/admin/upload";
import { Caixa, Campo, classeCampo } from "@/components/admin/form";
import { enviarArquivo, type Enviada } from "@/components/admin/upload-cliente";

type Opcao = { id: string; nome: string };
type Item = { nome: string; estado: "fila" | "enviando" | "ok" | "erro"; erro?: string };

const MAX_FOTOS = 40;
const SIMULTANEOS = 3;

export function UploadLote({ categorias, torneios, torneioInicial, categoriaInicial }: {
  categorias: Opcao[]; torneios: Opcao[]; torneioInicial?: string; categoriaInicial?: string;
}) {
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [itens, setItens] = useState<Item[]>([]);
  const [rodando, setRodando] = useState(false);
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string; torneio?: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const marcar = (i: number, p: Partial<Item>) => setItens((a) => a.map((x, j) => (j === i ? { ...x, ...p } : x)));

  async function iniciar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const menor = String(fd.get("lote_menor") ?? "");
    if (!arquivos.length) return setResultado({ ok: false, texto: "Escolha pelo menos uma foto." });
    if (menor !== "sim" && menor !== "nao") return setResultado({ ok: false, texto: "Responda se aparece criança ou adolescente identificável." });
    const publicada = fd.get("lote_publicada") === "on";
    const autorizada = fd.get("lote_autoriz") === "on";
    if (publicada && menor === "sim" && !autorizada) {
      return setResultado({ ok: false, texto: "Foto com menor identificável só pode ser publicada com autorização confirmada." });
    }

    setResultado(null);
    setRodando(true);
    setItens(arquivos.map((f) => ({ nome: f.name, estado: "fila" })));
    const ass = await assinarUpload(!!fd.get("lote_torneio"));
    if (!ass.ok) {
      setRodando(false);
      return setResultado({ ok: false, texto: ass.erro });
    }

    // Piscina de 3 envios simultâneos; erros não param os demais.
    const enviadas: (Enviada | undefined)[] = new Array(arquivos.length);
    let proximo = 0;
    const trabalhador = async () => {
      while (proximo < arquivos.length) {
        const i = proximo++;
        marcar(i, { estado: "enviando" });
        try {
          enviadas[i] = await enviarArquivo(arquivos[i], ass);
          marcar(i, { estado: "ok" });
        } catch (err) {
          marcar(i, { estado: "erro", erro: err instanceof Error ? err.message : "erro" });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(SIMULTANEOS, arquivos.length) }, trabalhador));

    const boas = enviadas.flatMap((x, i) => (x ? [{ ...x, codigo: arquivos[i].name.replace(/\.[^.]+$/, "") }] : []));
    const falhas = arquivos.length - boas.length;
    if (!boas.length) {
      setRodando(false);
      return setResultado({ ok: false, texto: "Nenhuma foto foi enviada. Veja o motivo em cada uma abaixo." });
    }
    const r = await salvarLote({
      fotos: boas,
      alt: String(fd.get("lote_alt") ?? ""),
      torneioId: String(fd.get("lote_torneio") ?? ""),
      categoriaId: String(fd.get("lote_categoria") ?? ""),
      menorIdentificavel: menor,
      autorizacaoConfirmada: autorizada,
      publicada,
    });
    setRodando(false);
    if (!r.ok) return setResultado({ ok: false, texto: `${r.mensagem} As ${boas.length} fotos já enviadas ficam no Cloudinary; tente salvar de novo.` });
    // Só tira da fila as que foram salvas; as que falharam no envio ficam para tentar de novo.
    setArquivos(arquivos.filter((_, i) => !enviadas[i]));
    setResultado({
      ok: true,
      torneio: String(fd.get("lote_torneio") ?? ""),
      texto: `${r.salvas} foto(s) salva(s) ${publicada ? "e publicada(s)" : "como RASCUNHO (não aparecem no site)"}.${falhas ? ` ${falhas} falharam: escolha-as de novo.` : ""}`,
    });
  }

  return (
    <form ref={formRef} onSubmit={iniciar} className="space-y-5 rounded-xl border-2 border-linha p-4 md:p-6" noValidate>
      <h2 className="text-xl">Enviar várias fotos de uma vez</h2>
      <div>
        <label htmlFor="lote-arquivos" className="font-semibold">Fotos (até {MAX_FOTOS})</label>
        <input
          id="lote-arquivos"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={rodando}
          onChange={(e) => {
            const lista = Array.from(e.target.files ?? []).slice(0, MAX_FOTOS);
            setArquivos(lista);
            setItens([]);
            setResultado(null);
          }}
          className="mt-2 block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-violeta file:px-5 file:font-bold file:text-noite"
        />
        <p className="mt-2 text-sm text-cinza">
          {arquivos.length ? `${arquivos.length} foto(s) escolhida(s).` : "Cada foto é reduzida (máx. 2400 px) e o GPS é removido antes de subir. Com evento escolhido, a marca d'água é gravada na foto."}
        </p>
      </div>

      <Campo nome="lote_alt" rotulo="Descrição padrão (opcional)" ajuda="Vai em todas, com número no fim. Vazio: usa o nome do evento. Ajuste uma a uma depois, em Fotos." maxLength={190} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo nome="lote_torneio" rotulo="Evento">
          <select id="lote_torneio" name="lote_torneio" defaultValue={torneioInicial ?? ""} className={classeCampo}>
            <option value="">Nenhum (vai para o portfólio)</option>
            {torneios.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </Campo>
        <Campo nome="lote_categoria" rotulo="Categoria">
          <select id="lote_categoria" name="lote_categoria" defaultValue={categoriaInicial ?? ""} className={classeCampo}>
            <option value="">Sem categoria</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </Campo>
      </div>

      <fieldset className="rounded-lg border-2 border-linha p-4">
        <legend className="px-1 font-semibold">Aparece criança ou adolescente identificável em ALGUMA delas? *</legend>
        <div className="flex gap-6">
          <label className="flex min-h-11 items-center gap-2"><input type="radio" name="lote_menor" value="sim" className="size-5 accent-destaque" /> Sim</label>
          <label className="flex min-h-11 items-center gap-2"><input type="radio" name="lote_menor" value="nao" className="size-5 accent-destaque" /> Não</label>
        </div>
        <p className="text-sm text-cinza">A resposta vale para todas. Na dúvida, responda Sim e confirme a autorização, ou deixe como rascunho e revise.</p>
        <Caixa nome="lote_autoriz" rotulo="Tenho a autorização do responsável" />
      </fieldset>

      <div>
        <Caixa nome="lote_publicada" rotulo="Publicar já no site" />
        <p className="text-sm text-cinza">Desmarcado (recomendado): as fotos entram como rascunho para você revisar antes de aparecerem.</p>
      </div>

      <button type="submit" disabled={rodando || !arquivos.length} className="btn btn-principal btn-grande w-full disabled:opacity-50 sm:w-auto">
        {rodando ? "Enviando…" : arquivos.length ? `Enviar ${arquivos.length} foto(s)` : "Escolha as fotos acima"}
      </button>

      <div aria-live="polite">
        {resultado && (
          <p role={resultado.ok ? "status" : "alert"} className={`rounded-lg p-3 font-semibold ${resultado.ok ? "bg-violeta/15 text-osso" : "bg-destaque/15 text-destaque-escuro"}`}>
            {resultado.texto}{" "}
            {resultado.ok && <Link href={`/admin/fotos${resultado.torneio ? `?torneio=${resultado.torneio}` : ""}`} className="underline">Ver e revisar em Fotos →</Link>}
          </p>
        )}
      </div>

      {itens.length > 0 && (
        <ul className="space-y-1 text-sm">
          {itens.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-grafite px-3 py-2">
              <span className="truncate">{it.nome}</span>
              <span className={it.estado === "erro" ? "shrink-0 font-semibold text-destaque" : "shrink-0 text-cinza"}>
                {it.estado === "fila" && "na fila"}{it.estado === "enviando" && "enviando…"}{it.estado === "ok" && "✓ enviada"}{it.estado === "erro" && `erro: ${it.erro}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
