import type { BusinessHour } from "./types";
const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const hm = (t: string) => t.slice(0, 5);
export const isPlaceholderPrice = (p: string) => /^R\$\s*0+[,.]0+$/.test(p.trim());

/** Agrupa dias consecutivos com o mesmo horário: "Seg–Sex 09:00–19:00" */
export function formatHours(hours: BusinessHour[]): string[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  const sig = (h?: BusinessHour) => (!h || !h.is_open ? "Fechado" : `${hm(h.open_time)}–${hm(h.close_time)}`);
  const out: string[] = [];
  let i = 0;
  while (i < order.length) {
    let j = i;
    while (j + 1 < order.length && sig(byDay.get(order[j + 1])) === sig(byDay.get(order[i]))) j++;
    const label = i === j ? DAYS[order[i]] : `${DAYS[order[i]]}–${DAYS[order[j]]}`;
    out.push(`${label}: ${sig(byDay.get(order[i]))}`);
    i = j + 1;
  }
  return out;
}
export const maskPhone = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length > 10 ? 7 : 6)}-${d.slice(d.length > 10 ? 7 : 6)}`;
};
export const fmtDateLong = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", timeZone: "America/Bahia" }).format(new Date(iso));
export const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Bahia" }).format(new Date(iso));
