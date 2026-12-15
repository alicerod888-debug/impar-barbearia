"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEK = ["D", "S", "T", "Q", "Q", "S", "S"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
/** Data de hoje em Itaberaba (America/Bahia), formato YYYY-MM-DD */
export const todayBahia = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(new Date());

type Props = { year: number; month: number; available: Set<string>; selected: string | null; loading: boolean;
  canPrev: boolean; canNext: boolean; onMonth: (d: -1 | 1) => void; onSelect: (d: string) => void };

export function Calendar({ year, month, available, selected, loading, canPrev, canNext, onMonth, onSelect }: Props) {
  const first = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  return (
    <div aria-busy={loading}>
      <div className="mb-4 flex items-center justify-between">
        <button type="button" aria-label="Mês anterior" disabled={!canPrev} onClick={() => onMonth(-1)} className="p-2 text-bone hover:text-gold disabled:opacity-25"><ChevronLeft /></button>
        <p className="wide capitalize" aria-live="polite">{MONTHS[month]} {year}</p>
        <button type="button" aria-label="Próximo mês" disabled={!canNext} onClick={() => onMonth(1)} className="p-2 text-bone hover:text-gold disabled:opacity-25"><ChevronRight /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-mute" aria-hidden>{WEEK.map((w, i) => <span key={i} className="py-2">{w}</span>)}</div>
      <div className={`grid grid-cols-7 gap-1 transition-opacity ${loading ? "opacity-40" : ""}`} role="grid" aria-label="Dias disponíveis">
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const key = ymd(year, month, d), ok = available.has(key), sel = selected === key;
          return (
            <button key={i} type="button" disabled={!ok} aria-pressed={sel} aria-label={`${d} de ${MONTHS[month]}${ok ? "" : ", indisponível"}`} onClick={() => onSelect(key)}
              className={`aspect-square text-sm transition-colors ${sel ? "bg-gold font-bold text-ink" : ok ? "border border-steel text-bone hover:border-gold hover:text-gold" : "text-bone/20 line-through decoration-transparent"}`}>
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
