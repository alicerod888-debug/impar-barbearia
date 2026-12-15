"use client";
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clock, LogOut, Loader2, Scissors, ShieldOff, Users, UserSquare2, Ban } from "lucide-react";
import { Logo } from "../Logo";
import { fmtDateLong, fmtTime, maskPhone } from "@/lib/format";

/* eslint-disable @typescript-eslint/no-explicit-any */
async function api(path: string, method = "GET", body?: unknown): Promise<any> {
  const r = await fetch(`/api/admin/${path}`, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.message ?? d.error ?? "Erro"), { status: r.status });
  return d;
}
const TABS = [
  { id: "bookings", label: "Agenda", icon: CalendarDays }, { id: "clients", label: "Clientes", icon: Users },
  { id: "services", label: "Serviços e preços", icon: Scissors }, { id: "professionals", label: "Profissionais", icon: UserSquare2 },
  { id: "hours", label: "Horários", icon: Clock }, { id: "blocks", label: "Bloqueios", icon: Ban },
] as const;
type Tab = (typeof TABS)[number]["id"];
const bahia = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(d);
const WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const ICON_NAMES = ["scissors", "layers", "flame", "sparkles", "ruler", "crown", "star", "brush"];

export function AdminApp() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("bookings");

  useEffect(() => { api("me").then((d: { email: string }) => setEmail(d.email)).catch((e) => { setEmail(null); if (e.status === 503) setErr("Supabase ainda não configurado. Veja o README."); }); }, []);

  if (email === undefined) return <Center><Loader2 className="animate-spin text-gold" /></Center>;
  if (!email) return <Login onDone={setEmail} initialError={err} />;
  return (
    <div className="min-h-screen bg-ink">
      <header className="flex items-center justify-between border-b border-steel px-5 py-4">
        <Logo /><div className="flex items-center gap-4 text-sm text-mute"><span className="hidden sm:inline">{email}</span>
          <button type="button" className="flex items-center gap-2 hover:text-gold" onClick={async () => { await api("logout", "POST"); setEmail(null); }}><LogOut size={16} /> Sair</button></div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <nav aria-label="Seções do painel" className="mb-8 flex gap-1 overflow-x-auto border-b border-steel">
          {TABS.map((t) => (<button key={t.id} type="button" aria-current={tab === t.id} onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm ${tab === t.id ? "border-gold text-gold" : "border-transparent text-mute hover:text-bone"}`}><t.icon size={16} aria-hidden />{t.label}</button>))}
        </nav>
        {tab === "bookings" && <Bookings />}{tab === "clients" && <Clients />}{tab === "services" && <Services />}
        {tab === "professionals" && <Professionals />}{tab === "hours" && <Hours />}{tab === "blocks" && <Blocks />}
      </div>
    </div>
  );
}

const Center = ({ children }: { children: React.ReactNode }) => <div className="flex min-h-screen items-center justify-center bg-ink">{children}</div>;
const Msg = ({ m }: { m: { ok?: boolean; t: string } | null }) => m ? <p role="status" className={`text-sm ${m.ok ? "text-gold" : "text-red-400"}`}>{m.t}</p> : null;

function Login({ onDone, initialError }: { onDone: (e: string) => void; initialError: string | null }) {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState(initialError);
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setErr(null);
    try { await api("login", "POST", { email, password: pw }); const me = await api("me"); onDone(me.email); } catch (x: any) { setErr(x.message); } finally { setBusy(false); } };
  return (
    <Center><form onSubmit={submit} className="w-full max-w-sm space-y-5 border border-steel bg-coal p-8">
      <Logo className="mx-auto" /><h1 className="wide text-center text-sm tracking-widest text-mute">ÁREA ADMINISTRATIVA</h1>
      <div><label htmlFor="a-email" className="mb-2 block text-sm text-mute">E-mail</label><input id="a-email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label htmlFor="a-pw" className="mb-2 block text-sm text-mute">Senha</label><input id="a-pw" type="password" required autoComplete="current-password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <button className="btn btn-gold w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" size={16} /> : "Entrar"}</button>
    </form></Center>
  );
}

function useList<T = any>(path: string) {
  const [data, setData] = useState<T[] | null>(null); const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => api(path).then((d) => { setData(d); setError(null); }).catch((e) => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  return { data, error, reload: load };
}

function Bookings() {
  const [from, setFrom] = useState(bahia()); const [to, setTo] = useState(bahia(new Date(Date.now() + 14 * 864e5)));
  const { data, error, reload } = useList(`bookings?from=${from}T00:00:00-03:00&to=${to}T23:59:59-03:00`);
  const cancel = async (id: string) => { if (!confirm("Cancelar este agendamento? O horário volta a ficar disponível.")) return; await api("bookings", "PATCH", { id, status: "cancelled" }); reload(); };
  const groups = (data ?? []).reduce<Record<string, any[]>>((a, b) => { const d = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(new Date(b.starts_at)); (a[d] ??= []).push(b); return a; }, {});
  return (<div>
    <div className="mb-6 flex flex-wrap items-end gap-4"><div><label className="mb-1 block text-xs text-mute" htmlFor="f1">De</label><input id="f1" type="date" className="field" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
      <div><label className="mb-1 block text-xs text-mute" htmlFor="f2">Até</label><input id="f2" type="date" className="field" value={to} onChange={(e) => setTo(e.target.value)} /></div></div>
    {error && <p className="text-red-400">{error}</p>}{!data && !error && <Loader2 className="animate-spin text-gold" />}
    {data && !data.length && <p className="text-mute">Nenhum agendamento neste período.</p>}
    {Object.entries(groups).map(([day, items]) => (<section key={day} className="mb-8"><h2 className="wide mb-3 capitalize text-gold">{fmtDateLong(`${day}T12:00:00-03:00`)}</h2>
      <ul className="divide-y divide-steel border border-steel">{items.map((b) => (
        <li key={b.id} className={`flex flex-wrap items-center gap-x-6 gap-y-2 p-4 ${b.status === "cancelled" ? "opacity-45" : ""}`}>
          <span className="wide w-14 text-lg">{fmtTime(b.starts_at)}</span>
          <span className="min-w-40 flex-1"><strong>{b.customer_name}</strong><br /><a className="text-sm text-mute hover:text-gold" href={`https://wa.me/55${b.customer_phone.replace(/^55/, "")}`} target="_blank" rel="noopener noreferrer">{maskPhone(b.customer_phone)}</a></span>
          <span className="text-sm text-bone/80">{b.services?.name}<br /><span className="text-mute">{b.professionals?.name} · #{b.code}</span></span>
          {b.status === "cancelled" ? <span className="text-xs text-red-400">Cancelado</span> : <button type="button" onClick={() => cancel(b.id)} className="border border-steel px-3 py-2 text-xs hover:border-red-400 hover:text-red-400">Cancelar</button>}
        </li>))}</ul></section>))}
  </div>);
}

function Clients() {
  const { data, error } = useList("clients");
  return (<div>{error && <p className="text-red-400">{error}</p>}{!data && !error && <Loader2 className="animate-spin text-gold" />}
    {data && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-mute"><tr><th className="p-3">Cliente</th><th className="p-3">Telefone</th><th className="p-3">Agendamentos</th><th className="p-3">Cancelados</th></tr></thead>
      <tbody className="divide-y divide-steel">{data.map((c: any) => <tr key={c.phone}><td className="p-3">{c.name}</td><td className="p-3"><a className="hover:text-gold" href={`https://wa.me/55${c.phone.replace(/^55/, "")}`} target="_blank" rel="noopener noreferrer">{maskPhone(c.phone)}</a></td><td className="p-3">{c.total}</td><td className="p-3">{c.cancelled}</td></tr>)}</tbody></table>
      {!data.length && <p className="p-3 text-mute">Ainda não há clientes.</p>}</div>}</div>);
}

function Services() {
  const { data, error, reload } = useList("services"); const [msg, setMsg] = useState<any>(null);
  const [draft, setDraft] = useState<Record<string, any>>({});
  const set = (id: string, k: string, v: any) => setDraft((d) => ({ ...d, [id]: { ...(d[id] ?? {}), [k]: v } }));
  const save = async (s: any) => { try { await api("services", "PATCH", { ...s, ...(draft[s.id] ?? {}) }); setDraft((d) => { const n = { ...d }; delete n[s.id]; return n; }); setMsg({ ok: true, t: "Salvo." }); reload(); } catch (e: any) { setMsg({ t: e.message }); } };
  const add = async () => { try { await api("services", "POST", { name: "Novo serviço", description: "", price_text: "R$ 00,00", duration_min: 30, icon: "scissors", active: false, sort_order: (data?.length ?? 0) + 1 }); reload(); } catch (e: any) { setMsg({ t: e.message }); } };
  return (<div className="space-y-4"><div className="flex items-center justify-between"><p className="text-sm text-mute">Os preços são texto livre (ex.: R$ 35,00). Serviços inativos não aparecem no site.</p><button type="button" className="btn btn-gold !py-2" onClick={add}>Novo serviço</button></div>
    <Msg m={msg} />{error && <p className="text-red-400">{error}</p>}
    {data?.map((raw: any) => { const s = { ...raw, ...(draft[raw.id] ?? {}) }; return (
      <div key={s.id} className="grid gap-3 border border-steel bg-coal p-4 md:grid-cols-12">
        <input aria-label="Nome" className="field md:col-span-3" value={s.name} onChange={(e) => set(s.id, "name", e.target.value)} />
        <input aria-label="Descrição" className="field md:col-span-4" value={s.description} onChange={(e) => set(s.id, "description", e.target.value)} />
        <input aria-label="Preço" className="field md:col-span-2" value={s.price_text} onChange={(e) => set(s.id, "price_text", e.target.value)} />
        <input aria-label="Duração (min)" type="number" min={10} step={5} className="field md:col-span-1" value={s.duration_min} onChange={(e) => set(s.id, "duration_min", Number(e.target.value))} />
        <select aria-label="Ícone" className="field md:col-span-2" value={s.icon} onChange={(e) => set(s.id, "icon", e.target.value)}>{ICON_NAMES.map((i) => <option key={i}>{i}</option>)}</select>
        <label className="flex items-center gap-2 text-sm md:col-span-3"><input type="checkbox" checked={s.active} onChange={(e) => set(s.id, "active", e.target.checked)} /> Ativo no site</label>
        <label className="flex items-center gap-2 text-sm md:col-span-3">Ordem <input type="number" className="field !w-20 !py-2" value={s.sort_order} onChange={(e) => set(s.id, "sort_order", Number(e.target.value))} /></label>
        <div className="md:col-span-6 md:text-right"><button type="button" disabled={!draft[s.id]} className="btn btn-gold !py-2" onClick={() => save(raw)}>Salvar</button></div>
      </div>); })}</div>);
}

function Professionals() {
  const { data, error, reload } = useList("professionals"); const [name, setName] = useState(""); const [msg, setMsg] = useState<any>(null);
  const run = async (fn: () => Promise<any>) => { try { await fn(); setMsg({ ok: true, t: "Salvo." }); reload(); } catch (e: any) { setMsg({ t: e.message }); } };
  return (<div className="max-w-xl space-y-4">
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) run(async () => { await api("professionals", "POST", { name: name.trim(), sort_order: (data?.length ?? 0) + 1 }); setName(""); }); }}>
      <input aria-label="Nome do profissional" className="field" placeholder="Nome do profissional" value={name} onChange={(e) => setName(e.target.value)} /><button className="btn btn-gold">Adicionar</button></form>
    <Msg m={msg} />{error && <p className="text-red-400">{error}</p>}
    <ul className="divide-y divide-steel border border-steel">{data?.map((p: any) => (
      <li key={p.id} className="flex items-center gap-3 p-3"><input aria-label="Nome" className="field" defaultValue={p.name} onBlur={(e) => e.target.value.trim() && e.target.value !== p.name && run(() => api("professionals", "PATCH", { id: p.id, name: e.target.value.trim() }))} />
        <label className="flex shrink-0 items-center gap-2 text-sm"><input type="checkbox" checked={p.active} onChange={(e) => run(() => api("professionals", "PATCH", { id: p.id, active: e.target.checked }))} /> Ativo</label></li>))}</ul>
    <p className="text-xs text-mute">Com 2 ou mais profissionais ativos, o cliente passa a escolher o profissional no agendamento.</p></div>);
}

function Hours() {
  const { data, error } = useList("business_hours"); const settings = useList("settings");
  const [rows, setRows] = useState<any[] | null>(null); const [cfg, setCfg] = useState<Record<string, string>>({}); const [msg, setMsg] = useState<any>(null);
  useEffect(() => { if (data) setRows(Array.from({ length: 7 }, (_, d) => data.find((h: any) => h.weekday === d) ?? { weekday: d, is_open: false, open_time: "09:00", close_time: "19:00", break_start: null, break_end: null })); }, [data]);
  useEffect(() => { if (settings.data) setCfg(Object.fromEntries(settings.data.map((s: any) => [s.key, s.value]))); }, [settings.data]);
  const upd = (d: number, k: string, v: any) => setRows((r) => r!.map((x) => x.weekday === d ? { ...x, [k]: v } : x));
  const t = (v: string | null) => (v ?? "").slice(0, 5);
  const save = async () => { try { await api("business_hours", "PATCH", rows); await api("settings", "PATCH", cfg); setMsg({ ok: true, t: "Horários salvos." }); } catch (e: any) { setMsg({ t: e.message }); } };
  return (<div className="space-y-6">{error && <p className="text-red-400">{error}</p>}{!rows && <Loader2 className="animate-spin text-gold" />}
    {rows && <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-mute"><tr><th className="p-2">Dia</th><th className="p-2">Aberto</th><th className="p-2">Abre</th><th className="p-2">Fecha</th><th className="p-2">Pausa (início)</th><th className="p-2">Pausa (fim)</th></tr></thead>
      <tbody className="divide-y divide-steel">{rows.map((h) => (<tr key={h.weekday}><td className="p-2">{WEEK[h.weekday]}</td>
        <td className="p-2"><input aria-label={`${WEEK[h.weekday]} aberto`} type="checkbox" checked={h.is_open} onChange={(e) => upd(h.weekday, "is_open", e.target.checked)} /></td>
        {(["open_time", "close_time", "break_start", "break_end"] as const).map((k) => <td key={k} className="p-2"><input aria-label={`${WEEK[h.weekday]} ${k}`} type="time" className="field !py-2" value={t(h[k])} onChange={(e) => upd(h.weekday, k, e.target.value || null)} /></td>)}</tr>))}</tbody></table></div>}
    <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
      {[["slot_interval_min", "Intervalo entre horários (min)"], ["min_notice_min", "Antecedência mínima (min)"], ["max_days_ahead", "Agendar até (dias à frente)"]].map(([k, l]) => (
        <div key={k}><label className="mb-1 block text-xs text-mute" htmlFor={k}>{l}</label><input id={k} type="number" min={0} className="field" value={cfg[k] ?? ""} onChange={(e) => setCfg((c) => ({ ...c, [k]: e.target.value }))} /></div>))}</div>
    <div className="flex items-center gap-4"><button type="button" className="btn btn-gold" onClick={save}>Salvar horários</button><Msg m={msg} /></div></div>);
}

function Blocks() {
  const { data, error, reload } = useList("blocks"); const pros = useList("professionals");
  const [f, setF] = useState({ professional_id: "", start: "", end: "", reason: "" }); const [msg, setMsg] = useState<any>(null);
  const add = async (e: React.FormEvent) => { e.preventDefault(); if (!f.start || !f.end) return;
    try { await api("blocks", "POST", { professional_id: f.professional_id || null, starts_at: `${f.start}:00-03:00`, ends_at: `${f.end}:00-03:00`, reason: f.reason }); setF({ professional_id: "", start: "", end: "", reason: "" }); setMsg({ ok: true, t: "Bloqueio criado." }); reload(); } catch (x: any) { setMsg({ t: x.message }); } };
  const del = async (id: string) => { await api(`blocks?id=${id}`, "DELETE"); reload(); };
  return (<div className="space-y-6">
    <form onSubmit={add} className="grid gap-3 border border-steel bg-coal p-4 md:grid-cols-12">
      <div className="md:col-span-3"><label className="mb-1 block text-xs text-mute" htmlFor="bs">Início</label><input id="bs" type="datetime-local" required className="field" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></div>
      <div className="md:col-span-3"><label className="mb-1 block text-xs text-mute" htmlFor="be">Fim</label><input id="be" type="datetime-local" required className="field" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></div>
      <div className="md:col-span-2"><label className="mb-1 block text-xs text-mute" htmlFor="bp">Quem</label><select id="bp" className="field" value={f.professional_id} onChange={(e) => setF({ ...f, professional_id: e.target.value })}><option value="">Toda a barbearia</option>{pros.data?.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div className="md:col-span-3"><label className="mb-1 block text-xs text-mute" htmlFor="br">Motivo</label><input id="br" className="field" placeholder="Feriado, folga…" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></div>
      <div className="flex items-end md:col-span-1"><button className="btn btn-gold w-full !px-3">Bloquear</button></div></form>
    <Msg m={msg} />{error && <p className="text-red-400">{error}</p>}
    <ul className="divide-y divide-steel border border-steel">{data?.length === 0 && <li className="p-4 text-mute">Nenhum bloqueio cadastrado.</li>}
      {data?.map((b: any) => (<li key={b.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm"><span><span className="capitalize">{fmtDateLong(b.starts_at)}</span> {fmtTime(b.starts_at)} → {fmtDateLong(b.ends_at)} {fmtTime(b.ends_at)}<br /><span className="text-mute">{pros.data?.find((p: any) => p.id === b.professional_id)?.name ?? "Toda a barbearia"}{b.reason ? ` · ${b.reason}` : ""}</span></span>
        <button type="button" onClick={() => del(b.id)} className="border border-steel px-3 py-2 text-xs hover:border-red-400 hover:text-red-400">Remover</button></li>))}</ul>
    <p className="flex items-center gap-2 text-xs text-mute"><ShieldOff size={14} /> Horários bloqueados somem imediatamente da agenda pública. Agendamentos já feitos não são cancelados automaticamente.</p></div>);
}
