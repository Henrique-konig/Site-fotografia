// Datas @db.Date vêm como meia-noite UTC; formatar em UTC evita "voltar um dia".
const fmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
export const dataExtenso = (d: Date) => fmt.format(d);
export const dataISO = (d: Date) => d.toISOString().slice(0, 10);

export function numeroPagina(v: string | string[] | undefined) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n > 0 ? Math.min(n, 1000) : 1;
}
export function textoParam(v: string | string[] | undefined, max = 80) {
  return (Array.isArray(v) ? v[0] : v ?? "").slice(0, max);
}

const fmtDia = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", timeZone: "UTC" });
const fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });
export const diaDoMes = (d: Date) => fmtDia.format(d);
export const mesCurto = (d: Date) => fmtMes.format(d).replace(".", "");
