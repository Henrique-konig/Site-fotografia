import type { Metadata } from "next";
import Image from "next/image";
import { FormLogin } from "./FormLogin";

export const metadata: Metadata = { title: "Entrar no painel", robots: { index: false } };

export default function Login() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
      <Image src="/logo.webp" alt="" width={72} height={72} unoptimized className="mb-4 size-18 rounded-full" />
      <h1 className="text-2xl">Painel</h1>
      <p className="mt-2 mb-8 text-cinza">Entre com o e-mail e a senha do administrador.</p>
      <FormLogin />
    </main>
  );
}
