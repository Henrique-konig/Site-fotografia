"use client";

import { useActionState, startTransition, useState } from "react";
import { assinarUpload } from "@/app/admin/upload";
import { enviarArquivo } from "@/components/admin/upload-cliente";
import type { EstadoForm } from "@/lib/validacao";

type Acao = (estado: EstadoForm, fd: FormData) => Promise<EstadoForm>;

// Envia sem o reset automático do React: o que foi digitado nunca some quando há erro.
export function useFormAcao(acao: Acao) {
  const [estado, despachar, pendente] = useActionState(acao, {});
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const botao = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (botao?.name) fd.set(botao.name, botao.value);
    startTransition(() => despachar(fd));
  };
  return { estado, onSubmit, pendente };
}

export const classeCampo =
  "mt-1 block min-h-12 w-full rounded-lg border-2 border-linha bg-grafite px-3 text-base focus:border-tinta focus:outline-none aria-invalid:border-destaque";

export function Campo({
  nome, rotulo, erro, ajuda, children, ...props
}: { nome: string; rotulo: string; erro?: string; ajuda?: string; children?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  const desc = [erro && `erro-${nome}`, ajuda && `ajuda-${nome}`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={nome} className="font-semibold">{rotulo}</label>
      {children ?? <input id={nome} name={nome} className={classeCampo} aria-invalid={!!erro} aria-describedby={desc} {...props} />}
      {ajuda && <p id={`ajuda-${nome}`} className="mt-1 text-sm text-cinza">{ajuda}</p>}
      {erro && <p id={`erro-${nome}`} className="mt-1 text-sm font-semibold text-destaque">{erro}</p>}
    </div>
  );
}

export function Caixa({ nome, rotulo, erro, ...props }: { nome: string; rotulo: string; erro?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" name={nome} className="size-5 accent-destaque" aria-invalid={!!erro} {...props} />
        <span>{rotulo}</span>
      </label>
      {erro && <p className="text-sm font-semibold text-destaque">{erro}</p>}
    </div>
  );
}

export function Aviso({ estado }: { estado: EstadoForm }) {
  if (!estado.mensagem) return null;
  return (
    <p role="status" className={`rounded-lg p-3 font-semibold ${estado.ok ? "bg-violeta/15 text-osso" : "bg-destaque/15 text-destaque-escuro"}`}>
      {estado.mensagem}
    </p>
  );
}

// Campo de URL da imagem com prévia; mede largura/altura reais da foto (evita salto de layout no site).
export function CampoImagem({
  prefixo, rotulo, erro, url = "", largura, altura, obrigatorio = false,
}: { prefixo: "url" | "capa" | "hero"; rotulo: string; erro?: string; url?: string | null; largura?: number | null; altura?: number | null; obrigatorio?: boolean }) {
  const nomes = prefixo === "url" ? { u: "url", l: "largura", a: "altura" } : { u: `${prefixo}Url`, l: `${prefixo}Largura`, a: `${prefixo}Altura` };
  const [valor, setValor] = useState(url ?? "");
  const [dim, setDim] = useState({ l: largura ?? "", a: altura ?? "" });
  const [falhou, setFalhou] = useState(false);
  const [envio, setEnvio] = useState<{ estado: "parado" | "enviando"; erro?: string }>({ estado: "parado" });

  async function enviar(arquivo: File, form: HTMLFormElement | null) {
    setEnvio({ estado: "enviando" });
    try {
      const ass = await assinarUpload(prefixo === "url" && !!form && !!new FormData(form).get("torneioId"));
      if (!ass.ok) return setEnvio({ estado: "parado", erro: ass.erro });
      const r = await enviarArquivo(arquivo, ass);
      setValor(r.url);
      setDim({ l: r.largura, a: r.altura });
      setFalhou(false);
      setEnvio({ estado: "parado" });
    } catch (e) {
      setEnvio({ estado: "parado", erro: `Não consegui enviar: ${e instanceof Error ? e.message : "erro desconhecido"}. Tente de novo ou cole o link.` });
    }
  }

  return (
    <div>
      <div className="mb-4 rounded-lg border-2 border-dashed border-linha p-4">
        <label htmlFor={`${nomes.u}-arquivo`} className="font-semibold">Enviar foto do computador ou celular</label>
        <input
          id={`${nomes.u}-arquivo`}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={envio.estado === "enviando"}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void enviar(f, e.target.form);
            e.target.value = "";
          }}
          className="mt-2 block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-violeta file:px-5 file:font-bold file:text-noite"
        />
        <p className="mt-2 text-sm text-cinza" aria-live="polite">
          {envio.estado === "enviando"
            ? "Enviando… (a foto é reduzida para no máximo 2400 px antes de subir)"
            : "A foto é reduzida (máx. 2400 px) e o GPS é removido antes de subir. Ou use o link abaixo."}
        </p>
        {envio.erro && <p role="alert" className="mt-1 text-sm font-semibold text-destaque">{envio.erro}</p>}
      </div>
      <Campo
        nome={nomes.u}
        rotulo={rotulo}
        erro={erro ?? (falhou ? "Não consegui abrir essa imagem. Confira o link." : undefined)}
        ajuda="Ou cole o link direto da foto (Cloudinary ou outro site). Só no Cloudinary a marca d'água automática funciona."
        type="url"
        inputMode="url"
        required={obrigatorio}
        value={valor}
        onChange={(e) => {
          setValor(e.target.value.trim());
          setDim({ l: "", a: "" });
          setFalhou(false);
        }}
        placeholder="https://…"
      />
      <input type="hidden" name={nomes.l} value={dim.l} />
      <input type="hidden" name={nomes.a} value={dim.a} />
      {valor && !falhou && (
        // eslint-disable-next-line @next/next/no-img-element -- prévia de URL arbitrária no painel
        <img
          src={valor}
          alt="Prévia"
          className="mt-3 max-h-64 w-auto rounded-lg border border-linha"
          onLoad={(e) => setDim({ l: e.currentTarget.naturalWidth, a: e.currentTarget.naturalHeight })}
          onError={() => setFalhou(true)}
        />
      )}
      {dim.l !== "" && <p className="mt-1 text-sm text-cinza">Tamanho: {dim.l} × {dim.a} px</p>}
    </div>
  );
}

export function BotaoExcluir({ acao, id, texto = "Excluir", pergunta }: { acao: (fd: FormData) => Promise<void>; id: string; texto?: string; pergunta: string }) {
  return (
    <form action={acao} onSubmit={(e) => { if (!confirm(pergunta)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn border-2 border-destaque text-destaque hover:bg-destaque hover:text-noite">{texto}</button>
    </form>
  );
}

