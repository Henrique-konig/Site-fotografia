import Link from "next/link";
import { LinhasDeCampo } from "@/components/LinhasDeCampo";

export default function NaoEncontrado() {
  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden">
      <LinhasDeCampo className="absolute inset-0 -z-10 size-full text-white/[0.06]" />
      <div className="absolute -top-32 -right-32 -z-10 size-[460px] rounded-full bg-violeta/15 blur-3xl" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-4 py-24 md:px-8">
        <p className="font-serif text-[clamp(5rem,22vw,14rem)] leading-none text-violeta italic">404</p>
        <h1 className="mt-2 text-2xl">Essa página saiu de campo.</h1>
        <p className="mt-4 max-w-md text-lg text-bruma">O endereço pode ter mudado. Tente achar o torneio pela lista.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/torneios" className="btn btn-principal btn-grande">Ver torneios</Link>
          <Link href="/" className="btn btn-secundario btn-grande">Início</Link>
        </div>
      </div>
    </main>
  );
}
