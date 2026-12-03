"use client";

import { salvarConfig } from "@/app/admin/acoes";
import { Aviso, Campo, CampoImagem, classeCampo, useFormAcao } from "@/components/admin/form";
import { TIPOS_CHAVE } from "@/lib/pix";

type C = {
  nome: string; cidade: string; whatsapp: string; instagram: string; emailRemocao: string; linkLoja: string; textoSobre: string;
  heroUrl: string | null; heroLargura: number | null; heroAltura: number | null; heroAlt: string;
  pixTipo: string; pixChave: string; pixNome: string; pixCidade: string; precoFotoCentavos: number;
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
      <fieldset className="space-y-5 rounded-lg border-2 border-linha p-4">
        <legend className="px-1 font-semibold">Venda de fotos por Pix</legend>
        <p className="text-sm text-cinza">
          O cliente escolhe as fotos, paga o seu Pix e manda o comprovante no seu WhatsApp. O site NÃO confirma o pagamento: confira no app do seu banco antes de liberar o Drive. Deixe tudo vazio para desligar.
        </p>
        <Campo nome="pixTipo" rotulo="Tipo da chave Pix" erro={e.pixTipo}>
          <select id="pixTipo" name="pixTipo" defaultValue={c.pixTipo} className={classeCampo} aria-invalid={!!e.pixTipo}>
            <option value="">Não vender por Pix</option>
            {TIPOS_CHAVE.map((t) => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}
          </select>
        </Campo>
        <Campo nome="pixChave" rotulo="Chave Pix" erro={e.pixChave} ajuda="A chave fica visível para quem for comprar. Prefira a chave aleatória, assim seu CPF não aparece no site." defaultValue={c.pixChave} maxLength={77} autoComplete="off" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo nome="pixNome" rotulo="Nome do recebedor" erro={e.pixNome} ajuda="Como aparece no banco. Máx. 25." defaultValue={c.pixNome} maxLength={25} />
          <Campo nome="pixCidade" rotulo="Cidade da conta" erro={e.pixCidade} ajuda="Máx. 15." defaultValue={c.pixCidade} maxLength={15} />
        </div>
        <Campo nome="precoFoto" rotulo="Preço por foto (R$)" erro={e.precoFoto} ajuda="Ex.: 20 ou 20,50. Cada torneio escolhe se vende por Pix." inputMode="decimal" defaultValue={c.precoFotoCentavos ? (c.precoFotoCentavos / 100).toFixed(2).replace(".", ",") : ""} />
      </fieldset>
      <button type="submit" disabled={pendente} className="btn btn-principal w-full sm:w-auto disabled:opacity-60">{pendente ? "Salvando…" : "Salvar dados"}</button>
    </form>
  );
}
