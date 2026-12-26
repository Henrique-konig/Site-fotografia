"use client";

import { useEffect, useRef } from "react";

type EventoInstalar = Event & { prompt: () => Promise<unknown> };

// Android/Chrome/Edge: abre a instalação do navegador. iPhone e outros não permitem isso: mostra o passo a passo.
// Some quando o app já está aberto como app.
export function BotaoInstalar({ className }: { className: string }) {
  const convite = useRef<EventoInstalar | null>(null);
  const ajuda = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      convite.current = e as EventoInstalar;
    };
    window.addEventListener("beforeinstallprompt", guardar);
    return () => window.removeEventListener("beforeinstallprompt", guardar);
  }, []);

  function instalar() {
    if (!convite.current) return ajuda.current?.showModal();
    void convite.current.prompt();
    convite.current = null; // cada convite só vale uma vez
  }

  return (
    <>
      <button type="button" onClick={instalar} className={`${className} [@media(display-mode:standalone)]:hidden`}>
        Instalar app
      </button>
      <dialog
        ref={ajuda}
        aria-labelledby="instalar-titulo"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(92vw,26rem)] rounded-3xl border border-white/10 bg-carvao p-6 text-base text-osso backdrop:bg-noite/80"
      >
        <h2 id="instalar-titulo" className="text-xl">Instalar o app</h2>
        <ul className="mt-4 space-y-3 text-bruma">
          <li><strong className="text-osso">iPhone ou iPad:</strong> no Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.</li>
          <li><strong className="text-osso">Android:</strong> no Chrome, abra o menu ⋮ e toque em “Instalar app” ou “Adicionar à tela inicial”.</li>
          <li><strong className="text-osso">Computador:</strong> no Chrome ou Edge, clique no ícone de instalar na barra de endereço.</li>
        </ul>
        <form method="dialog" className="mt-6">
          <button className="btn btn-principal w-full">Entendi</button>
        </form>
      </dialog>
    </>
  );
}
