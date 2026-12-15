"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { images } from "@/lib/site";
import { Photo } from "./Photo";
import { GoldLine, Reveal } from "./Reveal";

export function Gallery() {
  const items = images.gallery;
  const [open, setOpen] = useState<number | null>(null);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? null : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    document.body.style.overflow = "hidden"; window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, step]);

  return (
    <section id="galeria" className="section-y">
      <div className="container-x">
        <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">GALERIA</p></Reveal>
        <Reveal delay={0.08}><h2 className="display mt-5 max-w-3xl text-[clamp(2rem,5vw,4rem)]">O trabalho fala por nós.</h2></Reveal>
        <GoldLine className="my-12" />

        <div className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4">
          {items.map((it, i) => (
            <motion.button key={i} type="button" aria-label={`Ampliar: ${it.alt}`} onClick={() => setOpen(i)}
              className={`group relative overflow-hidden text-left ${it.className}`}
              initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, delay: (i % 4) * 0.07 }}>
              <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-110">
                <Photo src={it.src} alt={it.alt} label={it.label} sizes="(min-width:768px) 25vw, 50vw" />
              </div>
              <span className="pointer-events-none absolute inset-0 border border-transparent transition-colors duration-500 group-hover:border-gold/70" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span className="wide text-xs tracking-[0.25em] text-gold uppercase">{it.label}</span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label="Foto ampliada" className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <button type="button" aria-label="Fechar" className="absolute right-4 top-4 p-3 text-bone hover:text-gold" onClick={() => setOpen(null)}><X /></button>
            <button type="button" aria-label="Foto anterior" className="absolute left-2 p-3 text-bone hover:text-gold sm:left-6" onClick={(e) => { e.stopPropagation(); step(-1); }}><ChevronLeft size={32} /></button>
            <button type="button" aria-label="Próxima foto" className="absolute right-2 p-3 text-bone hover:text-gold sm:right-6" onClick={(e) => { e.stopPropagation(); step(1); }}><ChevronRight size={32} /></button>
            <motion.div key={open} className="relative h-[78vh] w-full max-w-5xl" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
              <Photo src={items[open].src} alt={items[open].alt} label={items[open].label} sizes="100vw" />
              <p className="absolute inset-x-0 -bottom-9 text-center text-sm text-mute">{items[open].alt}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
