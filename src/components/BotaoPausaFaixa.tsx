"use client";

import { useState } from "react";

// Só o botão é de cliente: ele liga/desliga data-pausada na faixa (CSS pausa a animação).
export function BotaoPausaFaixa() {
  const [pausada, setPausada] = useState(false);
  return (
    <button
      type="button"
      onClick={(e) => {
        const novo = !pausada;
        setPausada(novo);
        e.currentTarget.closest<HTMLElement>("[data-faixa]")?.setAttribute("data-pausada", String(novo));
      }}
      aria-pressed={pausada}
      aria-label="Pausar animação da faixa"
      className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-noite text-violeta shadow-lg transition-transform hover:scale-105 md:right-6"
    >
      <span aria-hidden="true" className="text-sm">{pausada ? "▶" : "❚❚"}</span>
    </button>
  );
}
