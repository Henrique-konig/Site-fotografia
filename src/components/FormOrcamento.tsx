"use client";

import { useState } from "react";
import { linkWhatsApp } from "@/lib/whatsapp";

type Campos = { nome: string; tipo: string; data: string; cidade: string; detalhes: string };
type Erros = Partial<Record<keyof Campos, string>>;

export function validarOrcamento(c: Campos, hoje: string): Erros {
  const e: Erros = {};
  if (c.nome.trim().length < 2) e.nome = "Escreva seu nome (pelo menos 2 letras).";
  if (!c.tipo) e.tipo = "Escolha o tipo de trabalho.";
  if (c.cidade.trim().length < 2) e.cidade = "Escreva a cidade do evento.";
  if (c.data && c.data < hoje) e.data = "Escolha uma data a partir de hoje, ou deixe em branco.";
  return e;
}

export function montarMensagem(c: Campos) {
  const data = c.data ? c.data.split("-").reverse().join("/") : "a combinar";
  return [
    "Olá! Quero um orçamento.",
    `Nome: ${c.nome.trim()}`,
    `Tipo: ${c.tipo}`,
    `Data: ${data}`,
    `Cidade: ${c.cidade.trim()}`,
    c.detalhes.trim() && `Detalhes: ${c.detalhes.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function FormOrcamento({ whatsapp, tipos }: { whatsapp: string; tipos: string[] }) {
  const [erros, setErros] = useState<Erros>({});

  function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const c = Object.fromEntries(["nome", "tipo", "data", "cidade", "detalhes"].map((k) => [k, String(f.get(k) ?? "")])) as Campos;
    const hoje = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD no fuso do visitante
    const e = validarOrcamento(c, hoje);
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) {
      ev.currentTarget.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    window.location.assign(linkWhatsApp(whatsapp, montarMensagem(c)));
  }

  const campo = "mt-2 block min-h-12 w-full rounded-xl border bg-grafite px-4 text-base text-osso [color-scheme:dark] placeholder:text-bruma/60 focus:border-violeta focus:outline-none";
  const borda = (k: keyof Campos) => (erros[k] ? "border-erro" : "border-white/15");
  const ajuda = (k: keyof Campos) =>
    erros[k] && (
      <p id={`erro-${k}`} className="mt-2 text-sm font-semibold text-erro">
        {erros[k]}
      </p>
    );
  const aria = (k: keyof Campos) => ({ "aria-invalid": !!erros[k], "aria-describedby": erros[k] ? `erro-${k}` : undefined });

  return (
    // noValidate: mensagens próprias, em português simples, sem apagar o que foi digitado
    <form onSubmit={enviar} noValidate className="space-y-6">
      <div>
        <label htmlFor="nome" className="font-semibold">Seu nome *</label>
        <input id="nome" name="nome" autoComplete="name" required maxLength={80} className={`${campo} ${borda("nome")}`} {...aria("nome")} />
        {ajuda("nome")}
      </div>
      <div>
        <label htmlFor="tipo" className="font-semibold">Tipo de trabalho *</label>
        <select id="tipo" name="tipo" required defaultValue="" className={`${campo} ${borda("tipo")}`} {...aria("tipo")}>
          <option value="" disabled>Escolha…</option>
          {tipos.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {ajuda("tipo")}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="data" className="font-semibold">Data <span className="font-normal text-bruma">(se já souber)</span></label>
          <input id="data" name="data" type="date" className={`${campo} ${borda("data")}`} {...aria("data")} />
          {ajuda("data")}
        </div>
        <div>
          <label htmlFor="cidade" className="font-semibold">Cidade *</label>
          <input id="cidade" name="cidade" autoComplete="address-level2" required maxLength={80} className={`${campo} ${borda("cidade")}`} {...aria("cidade")} />
          {ajuda("cidade")}
        </div>
      </div>
      <div>
        <label htmlFor="detalhes" className="font-semibold">Detalhes <span className="font-normal text-bruma">(opcional)</span></label>
        <textarea
          id="detalhes"
          name="detalhes"
          rows={4}
          maxLength={500}
          placeholder="Ex.: categoria do time, horário, quantas pessoas"
          className={`${campo} py-3 ${borda("detalhes")}`}
        />
      </div>
      <button type="submit" className="btn btn-principal btn-grande w-full sm:w-auto">
        Enviar pelo WhatsApp
      </button>
      <p className="text-sm text-bruma">Nada é salvo no site: o WhatsApp abre com a mensagem pronta para você enviar.</p>
    </form>
  );
}
