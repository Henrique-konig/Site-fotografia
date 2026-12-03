import Link from "next/link";
import { Visor } from "@/components/Visor";

export default function NaoEncontrado() {
  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden">
      <Visor className="absolute inset-0 -z-10 size-full text-white/[0.06]" />
      <div className="absolute -top-32 -right-32 -z-10 size-[460px] rounded-full bg-violeta/15 blur-3xl" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-4 py-24 md:px-8">
        <p className="font-serif text-[clamp(5rem,22vw,14rem)] leading-none text-violeta italic">404</p>
        <h1 className="mt-2 text-2xl">Essa foto não está neste álbum.</h1>
        <p className="mt-4 max-w-md text-lg text-bruma">O endereço pode ter mudado. Veja o portfólio ou volte ao início.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/portfolio" className="btn btn-principal btn-grande">Ver portfólio</Link>
          <Link href="/" className="btn btn-secundario btn-grande">Início</Link>
        </div>
      </div>
    </main>
  );
}
