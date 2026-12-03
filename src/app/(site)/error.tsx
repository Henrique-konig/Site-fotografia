"use client";

import Link from "next/link";

export default function Erro({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-2xl">Algo deu errado ao carregar esta página.</h1>
      <p className="mt-4 text-lg text-bruma">Tente de novo em alguns segundos. Se continuar, fale comigo pelo WhatsApp.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="btn btn-principal">Tentar de novo</button>
        <Link href="/" className="btn btn-secundario">Início</Link>
      </div>
    </div>
  );
}
