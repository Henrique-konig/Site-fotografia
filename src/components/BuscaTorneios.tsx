"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

// Funciona sem JS (form GET). Com JS, atualiza a lista enquanto digita.
export function BuscaTorneios({ valor }: { valor: string }) {
  const router = useRouter();
  const [carregando, iniciar] = useTransition();
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);

  const buscar = (texto: string) => {
    const q = texto.trim();
    iniciar(() => router.replace(q ? `/torneios?q=${encodeURIComponent(q)}` : "/torneios", { scroll: false }));
  };

  return (
    <form
      action="/torneios"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(espera.current);
        buscar(new FormData(e.currentTarget).get("q")?.toString() ?? "");
      }}
    >
      <label htmlFor="busca" className="mb-3 block font-semibold">
        Buscar por nome do torneio ou cidade
      </label>
      <input
        id="busca"
        name="q"
        type="search"
        defaultValue={valor}
        maxLength={80}
        autoComplete="off"
        placeholder="Ex.: Copa, nome da cidade"
        onChange={(e) => {
          const texto = e.target.value;
          clearTimeout(espera.current);
          espera.current = setTimeout(() => buscar(texto), 250);
        }}
        className="min-h-14 w-full rounded-full border border-white/15 bg-carvao px-6 text-base text-osso placeholder:text-bruma/70 focus:border-violeta focus:outline-none"
      />
      <p className="mt-2 h-5 text-sm text-bruma" aria-live="polite">
        {carregando ? "Buscando…" : ""}
      </p>
    </form>
  );
}
