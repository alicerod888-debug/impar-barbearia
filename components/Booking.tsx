"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, CalendarCheck, Check, Loader2, MessageCircle } from "lucide-react";
import type { BookingResult, Catalog, Slot } from "@/lib/types";
import { fmtDateLong, fmtTime, isPlaceholderPrice, maskPhone } from "@/lib/format";
import { site, waLink } from "@/lib/site";
import { Calendar, todayBahia, ymd } from "./Calendar";
import { ICONS } from "./Services";
import { Reveal } from "./Reveal";

const STEPS = ["Serviço", "Profissional", "Data e hora", "Seus dados", "Revisão"] as const;
type Step = (typeof STEPS)[number];

export function Booking({ catalog }: { catalog: Catalog }) {
  const { services, professionals, configured } = catalog;
  const askPro = professionals.length > 1;
  const steps = useMemo<Step[]>(() => STEPS.filter((s) => askPro || s !== "Profissional"), [askPro]);

  const [i, setI] = useState(0);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [proId, setProId] = useState<string | null>(null); // null = sem preferência
  const today = todayBahia();
  const [ty, tm] = today.split("-").map(Number);
  const [cur, setCur] = useState({ y: ty, m: tm - 1 });
  const [available, setAvailable] = useState<Set<string>>(new Set());
  const [loadingDays, setLoadingDays] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<BookingResult | null>(null);

  const step = steps[i];
  const service = services.find((s) => s.id === serviceId);
  const pro = professionals.find((p) => p.id === proId);

  // Serviço escolhido pelos cards da seção "Serviços"
  useEffect(() => {
    const h = (e: Event) => { setServiceId((e as CustomEvent<string>).detail); setDone(null); setDate(null); setTime(null); setI(1); };
    window.addEventListener("impar:service", h); return () => window.removeEventListener("impar:service", h);
  }, []);

  // Dias com horário livre no mês exibido
  useEffect(() => {
    if (!configured || !serviceId || step !== "Data e hora") return;
    const monthStart = ymd(cur.y, cur.m, 1);
    const from = monthStart < today ? today : monthStart;
    const days = new Date(cur.y, cur.m + 1, 0).getDate() - Number(from.slice(8)) + 1;
    const ctl = new AbortController(); setLoadingDays(true);
    const qs = new URLSearchParams({ from, days: String(days), service: serviceId, ...(proId ? { professional: proId } : {}) });
    fetch(`/api/public/days?${qs}`, { signal: ctl.signal }).then((r) => r.json() as Promise<{ days?: string[] }>)
      .then((d) => setAvailable(new Set(d.days ?? [])))
      .catch(() => {}).finally(() => setLoadingDays(false));
    return () => ctl.abort();
  }, [configured, serviceId, proId, cur, step, today]);

  const loadSlots = useCallback((d: string) => {
    if (!serviceId) return;
    setLoadingSlots(true);
    const qs = new URLSearchParams({ date: d, service: serviceId, ...(proId ? { professional: proId } : {}) });
    fetch(`/api/public/slots?${qs}`).then((r) => r.json() as Promise<{ slots?: Slot[] }>).then((r) => setSlots(r.slots ?? []))
      .catch(() => setSlots([])).finally(() => setLoadingSlots(false));
  }, [serviceId, proId]);

  const pickDate = (d: string) => { setDate(d); setTime(null); setSlots([]); loadSlots(d); };
  const go = (n: number) => { setError(null); setI(Math.max(0, Math.min(steps.length - 1, n))); };
  const reset = () => { setDone(null); setI(0); setServiceId(null); setProId(null); setDate(null); setTime(null); setName(""); setPhone(""); setError(null); };

  const validate = () => {
    const e: typeof errors = {};
    if (name.trim().split(/\s+/).filter(Boolean).length < 2 || name.trim().length < 5) e.name = "Informe nome e sobrenome.";
    const d = phone.replace(/\D/g, "");
    if (d.length < 10 || d.length > 11) e.phone = "Informe o telefone com DDD.";
    setErrors(e); return !Object.keys(e).length;
  };

  const submit = async () => {
    if (!serviceId || !date || !time) return;
    setSubmitting(true); setError(null);
    const slot = slots.find((s) => s.slot_time === time);
    try {
      const r = await fetch("/api/public/book", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ service: serviceId, professional: proId ?? slot?.professional_id ?? null, name: name.trim(), phone, date, time, website: trap }) });
      const data = (await r.json()) as { booking?: BookingResult; message?: string };
      if (r.ok && data.booking) setDone(data.booking);
      else {
        setError(data.message ?? "Não foi possível concluir o agendamento.");
        if (r.status === 409 && date) { setTime(null); loadSlots(date); setI(steps.indexOf("Data e hora")); }
      }
    } catch { setError("Sem conexão. Verifique sua internet e tente novamente."); }
    finally { setSubmitting(false); }
  };

  const waText = done
    ? `Olá! Acabei de agendar pelo site da Ímpar Barbearia.\n\nCódigo: ${done.code}\nServiço: ${done.service_name}\nProfissional: ${done.professional_name}\nData: ${fmtDateLong(done.starts_at)}\nHorário: ${fmtTime(done.starts_at)}\nNome: ${name}`
    : "";

  return (
    <section id="agendamento" className="section-y relative overflow-hidden bg-coal">
      <div aria-hidden className="pole absolute left-0 top-0 h-full w-1.5 opacity-70" />
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">AGENDAMENTO ONLINE</p></Reveal>
          <Reveal delay={0.08}><h2 className="display mt-5 text-[clamp(2rem,4.5vw,3.5rem)]">Reserve seu horário.</h2></Reveal>
          <Reveal delay={0.14}><p className="prose-body mt-6">Escolha o serviço, o dia e o horário. A confirmação é imediata e o horário fica reservado só para você.</p></Reveal>
          {configured && !done && (
            <ol className="mt-10 hidden space-y-4 lg:block" aria-label="Etapas">
              {steps.map((s, k) => (
                <li key={s} aria-current={k === i ? "step" : undefined} className={`flex items-center gap-4 text-sm transition-colors ${k === i ? "text-bone" : k < i ? "text-gold" : "text-mute"}`}>
                  <span className={`flex h-7 w-7 items-center justify-center border text-xs ${k === i ? "border-gold bg-gold text-ink" : k < i ? "border-gold" : "border-steel"}`}>{k < i ? <Check size={14} /> : k + 1}</span>{s}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="border border-steel bg-ink p-5 sm:p-9" aria-live="polite">
            {!configured ? (
              <div className="py-6 text-center">
                <AlertCircle className="mx-auto text-gold" aria-hidden />
                <p className="display mt-4 text-2xl">Agendamento online em configuração</p>
                <p className="prose-body mx-auto mt-3">Enquanto isso, reserve seu horário diretamente pelo WhatsApp.</p>
                <a href={waLink("Olá! Gostaria de agendar um horário na Ímpar Barbearia.")} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-6"><MessageCircle size={16} aria-hidden /> Agendar pelo WhatsApp</a>
              </div>
            ) : done ? (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="py-4 text-center">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15 }} className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold text-gold"><CalendarCheck size={28} /></motion.span>
                <h3 className="display mt-6 text-3xl">Agendamento confirmado</h3>
                <p className="mt-2 text-mute">Código <strong className="wide text-gold">{done.code}</strong></p>
                <dl className="mx-auto mt-8 max-w-sm divide-y divide-steel border-y border-steel text-left text-sm">
                  {[["Serviço", done.service_name], ["Profissional", done.professional_name], ["Data", fmtDateLong(done.starts_at)], ["Horário", fmtTime(done.starts_at)], ["Nome", name]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right">{v}</dd></div>))}
                </dl>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <a href={waLink(waText)} target="_blank" rel="noopener noreferrer" className="btn btn-gold"><MessageCircle size={16} aria-hidden /> Enviar detalhes pelo WhatsApp</a>
                  <button type="button" onClick={reset} className="btn btn-line">Novo agendamento</button>
                </div>
                <p className="mt-6 text-xs text-mute">Para remarcar ou cancelar, fale com a gente: {site.phoneDisplay}</p>
              </motion.div>
            ) : (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <p className="wide text-sm text-gold">Etapa {i + 1} de {steps.length} · <span className="text-bone">{step}</span></p>
                  {i > 0 && <button type="button" onClick={() => go(i - 1)} className="flex items-center gap-1 text-sm text-mute hover:text-gold"><ArrowLeft size={15} /> Voltar</button>}
                </div>
                <div className="mb-8 h-px bg-steel"><motion.div className="h-px bg-gold" animate={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>

                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
                    {step === "Serviço" && (
                      <ul className="grid gap-3 sm:grid-cols-2">
                        {services.map((s) => { const Icon = ICONS[s.icon] ?? ICONS.scissors; return (
                          <li key={s.id}><button type="button" onClick={() => { setServiceId(s.id); setDate(null); setTime(null); go(i + 1); }}
                            className={`flex w-full items-center gap-4 border p-4 text-left transition-colors hover:border-gold ${serviceId === s.id ? "border-gold bg-gold/10" : "border-steel"}`}>
                            <Icon size={22} strokeWidth={1.4} className="shrink-0 text-gold" aria-hidden />
                            <span className="flex-1"><span className="block font-semibold">{s.name}</span><span className="text-xs text-mute">{s.duration_min} min</span></span>
                            <span className="wide text-sm text-gold">{s.price_text}</span></button></li>); })}
                      </ul>
                    )}

                    {step === "Profissional" && (
                      <ul className="grid gap-3 sm:grid-cols-2">
                        {[{ id: null as string | null, name: "Sem preferência" }, ...professionals].map((p) => (
                          <li key={p.id ?? "any"}><button type="button" onClick={() => { setProId(p.id); setDate(null); setTime(null); go(i + 1); }}
                            className={`w-full border p-4 text-left font-semibold transition-colors hover:border-gold ${proId === p.id ? "border-gold bg-gold/10" : "border-steel"}`}>{p.name}</button></li>))}
                      </ul>
                    )}

                    {step === "Data e hora" && (
                      <div className="grid gap-8 md:grid-cols-2">
                        <Calendar year={cur.y} month={cur.m} available={available} selected={date} loading={loadingDays}
                          canPrev={cur.y * 12 + cur.m > ty * 12 + tm - 1} canNext={cur.y * 12 + cur.m < ty * 12 + tm + 1}
                          onMonth={(d) => setCur((c) => { const n = c.y * 12 + c.m + d; return { y: Math.floor(n / 12), m: n % 12 }; })} onSelect={pickDate} />
                        <div>
                          <p className="wide mb-3 text-sm text-mute">{date ? "Horários disponíveis" : "Escolha um dia"}</p>
                          {loadingSlots ? <Loader2 className="animate-spin text-gold" aria-label="Carregando" /> :
                            date && slots.length === 0 ? <p className="text-sm text-bone/70">Sem horários neste dia. Escolha outra data.</p> : (
                              <ul className="grid grid-cols-3 gap-2">
                                {slots.map((s) => (
                                  <li key={s.slot_time}><button type="button" aria-pressed={time === s.slot_time} onClick={() => setTime(s.slot_time)}
                                    className={`w-full py-3 text-sm transition-colors ${time === s.slot_time ? "bg-gold font-bold text-ink" : "border border-steel hover:border-gold hover:text-gold"}`}>{s.slot_time}</button></li>))}
                              </ul>)}
                          {!loadingDays && available.size === 0 && <p className="mt-4 text-sm text-bone/70">Nenhum dia disponível neste mês.</p>}
                        </div>
                      </div>
                    )}

                    {step === "Seus dados" && (
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div><label htmlFor="b-name" className="mb-2 block text-sm text-mute">Nome completo</label>
                          <input id="b-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby="e-name" />
                          <p id="e-name" className="mt-1 min-h-5 text-xs text-red-400">{errors.name}</p></div>
                        <div><label htmlFor="b-phone" className="mb-2 block text-sm text-mute">Telefone / WhatsApp</label>
                          <input id="b-phone" className="field" inputMode="tel" autoComplete="tel" placeholder="(75) 90000-0000" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} aria-invalid={!!errors.phone} aria-describedby="e-phone" />
                          <p id="e-phone" className="mt-1 min-h-5 text-xs text-red-400">{errors.phone}</p></div>
                        <div aria-hidden className="absolute -left-[9999px]"><label>Site<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
                      </div>
                    )}

                    {step === "Revisão" && service && date && time && (
                      <dl className="divide-y divide-steel border-y border-steel text-sm">
                        {[["Serviço", `${service.name} · ${service.duration_min} min`], ["Valor", service.price_text + (isPlaceholderPrice(service.price_text) ? " (a confirmar)" : "")], ["Profissional", pro?.name ?? "Sem preferência"], ["Data", fmtDateLong(`${date}T12:00:00-03:00`)], ["Horário", time], ["Nome", name], ["Telefone", phone]].map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right">{v}</dd></div>))}
                      </dl>
                    )}
                  </motion.div>
                </AnimatePresence>

                {error && <p role="alert" className="mt-6 flex items-start gap-2 border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />{error}</p>}

                {(step === "Data e hora" || step === "Seus dados" || step === "Revisão") && (
                  <div className="mt-8 flex justify-end">
                    {step === "Revisão" ? (
                      <button type="button" disabled={submitting} onClick={submit} className="btn btn-gold w-full sm:w-auto">{submitting ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />} Confirmar agendamento</button>
                    ) : (
                      <button type="button" className="btn btn-gold w-full sm:w-auto" disabled={step === "Data e hora" && (!date || !time)}
                        onClick={() => { if (step === "Seus dados" && !validate()) return; go(i + 1); }}>Continuar</button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
