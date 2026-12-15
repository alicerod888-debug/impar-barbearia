"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nav } from "@/lib/site";
import { Logo } from "./Logo";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#inicio");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" });
    nav.forEach((n) => { const el = document.querySelector(n.href); if (el) io.observe(el); });
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? "border-b border-gold/20 bg-ink/90 backdrop-blur-md" : "bg-transparent"}`}>
      <div className="container-x flex h-[4.5rem] items-center justify-between">
        <a href="#inicio" aria-label="Ímpar Barbearia — início" onClick={() => setOpen(false)}><Logo /></a>

        <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} aria-current={active === n.href ? "true" : undefined}
              className={`group relative py-2 text-sm font-medium transition-colors ${active === n.href ? "text-gold" : "text-bone/80 hover:text-bone"}`}>
              {n.label}
              <span className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${active === n.href ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a href="#agendamento" className="btn btn-gold hidden !px-5 !py-2.5 sm:inline-flex lg:!min-h-0">Agendar</a>
          <button type="button" className="relative z-50 flex h-11 w-11 flex-col items-center justify-center gap-[6px] lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen((v) => !v)}>
            <motion.span className="block h-px w-6 bg-bone" animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }} />
            <motion.span className="block h-px w-6 bg-gold" animate={open ? { opacity: 0 } : { opacity: 1 }} />
            <motion.span className="block h-px w-6 bg-bone" animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav id="menu-mobile" aria-label="Menu mobile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 -z-10 flex flex-col justify-center bg-ink px-8 pt-16 lg:hidden">
            <ul className="space-y-1">
              {nav.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
                  <a href={n.href} onClick={() => setOpen(false)} className="display block border-b border-steel py-3 text-3xl text-bone active:text-gold">{n.label}</a>
                </motion.li>
              ))}
            </ul>
            <a href="#agendamento" onClick={() => setOpen(false)} className="btn btn-gold mt-8">Agendar horário</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
