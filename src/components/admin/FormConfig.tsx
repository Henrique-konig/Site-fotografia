"use client";

import { salvarConfig } from "@/app/admin/acoes";
import { Aviso, Campo, CampoImagem, classeCampo, useFormAcao } from "@/components/admin/form";

type C = {
  nome: string; cidade: string; whatsapp: string; instagram: string; emailRemocao: string; linkLoja: string; textoSobre: string;
  heroUrl: string | null; heroLargura: number | null; heroAltura: number | null; heroAlt: string;
};

export function FormConfig({ c }: { c: C }) {
  const { estado, onSubmit, pendente } = useFormAcao(salvarConfig);
  const e = estado.erros ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <Aviso estado={estado} />
      <Campo nome="nome" rotulo="Nome ou marca *" erro={e.nome} defaultValue={c.nome} maxLength={80} />
      <Campo nome="cidade" rotulo="Cidade e região atendida *" erro={e.cidade} defaultValue={c.cidade} maxLength={120} />
      <Campo nome="whatsapp" rotulo="WhatsApp" erro={e.whatsapp} ajuda="Com DDI e DDD. Ex.: 55 11 91234-5678" type="tel" inputMode="tel" defaultValue={c.whatsapp} />
      <Campo nome="instagram" rotulo="Instagram" erro={e.instagram} ajuda="Só o usuário, sem @." defaultValue={c.instagram} />
      <Campo nome="emailRemocao" rotulo="E-mail para pedidos de remoção de foto" erro={e.emailRemocao} type="email" defaultValue={c.emailRemocao} />
      <Campo nome="linkLoja" rotulo="Link geral da loja de fotos" erro={e.linkLoja} type="url" defaultValue={c.linkLoja} placeholder="https://…" />
      <Campo nome="textoSobre" rotulo="Texto “Sobre” *" erro={e.textoSobre}>
        <textarea id="textoSobre" name="textoSobre" rows={8} defaultValue={c.textoSobre} maxLength={5000} className={`${classeCampo} py-3`} aria-invalid={!!e.textoSobre} />
      </Campo>
      <CampoImagem prefixo="hero" rotulo="Foto principal da página inicial" erro={e.heroUrl} url={c.heroUrl} largura={c.heroLargura} altura={c.heroAltura} />
      <Campo nome="heroAlt" rotulo="Descrição da foto principal" erro={e.heroAlt} defaultValue={c.heroAlt} maxLength={200} />
      <button type="submit" disabled={pendente} className="btn btn-principal w-full sm:w-auto disabled:opacity-60">{pendente ? "Salvando…" : "Salvar dados"}</button>
    </form>
  );
}
