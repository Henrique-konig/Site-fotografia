// Pix "copia e cola" estático (BR Code / EMV) montado aqui, sem provedor de pagamento.
// O dinheiro cai direto na conta do fotógrafo; o site NÃO confirma pagamento (quem confirma é o fotógrafo).

export type TipoChavePix = "cpf" | "cnpj" | "email" | "celular" | "aleatoria";
export const TIPOS_CHAVE: { valor: TipoChavePix; rotulo: string }[] = [
  { valor: "aleatoria", rotulo: "Chave aleatória (recomendado)" },
  { valor: "email", rotulo: "E-mail" },
  { valor: "celular", rotulo: "Celular" },
  { valor: "cpf", rotulo: "CPF" },
  { valor: "cnpj", rotulo: "CNPJ" },
];

// Normaliza a chave como o Pix espera. Retorna null se for inválida para o tipo.
export function normalizarChave(tipo: string, bruto: string): string | null {
  const v = bruto.trim();
  const so = v.replace(/\D/g, "");
  switch (tipo) {
    case "cpf": return so.length === 11 ? so : null;
    case "cnpj": return so.length === 14 ? so : null;
    case "celular": return so.length === 10 || so.length === 11 ? `+55${so}` : null; // DDD + número
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 77 ? v.toLowerCase() : null;
    case "aleatoria": return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v.toLowerCase() : null;
    default: return null;
  }
}

const tlv = (id: string, valor: string) => `${id}${String(valor.length).padStart(2, "0")}${valor}`;

// CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), exigido no fim do código.
export function crc16(texto: string): string {
  let crc = 0xffff;
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// Nome e cidade do recebedor: ASCII, maiúsculas, tamanho limitado pela especificação.
export function textoPix(s: string, max: number): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function payloadPix(o: { chave: string; nome: string; cidade: string; valorCentavos: number; txid: string }): string {
  const valor = (o.valorCentavos / 100).toFixed(2);
  const txid = o.txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const sem = [
    tlv("00", "01"),
    tlv("01", "11"),
    tlv("26", tlv("00", "br.gov.bcb.pix") + tlv("01", o.chave)),
    tlv("52", "0000"),
    tlv("53", "986"),
    tlv("54", valor),
    tlv("58", "BR"),
    tlv("59", textoPix(o.nome, 25) || "FOTOGRAFO"),
    tlv("60", textoPix(o.cidade, 15) || "BRASIL"),
    tlv("62", tlv("05", txid)),
    "6304",
  ].join("");
  return sem + crc16(sem);
}

export const formatarReais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// "20", "20,5", "1.234,56" -> centavos. null se inválido.
export function reaisParaCentavos(texto: string): number | null {
  const t = texto.trim().replace(/^R\$\s*/i, "").replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(parseFloat(t) * 100);
}
