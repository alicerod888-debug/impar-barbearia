"use client";
import { motion } from "framer-motion";
import { Clock, Crown, Flame, Layers, MessageCircle, Ruler, Scissors, Sparkles, Star, Brush, type LucideIcon } from "lucide-react";
import type { MouseEvent } from "react";
import type { Service } from "@/lib/types";
import { isPlaceholderPrice } from "@/lib/format";
import { waLink } from "@/lib/site";
import { GoldLine, Reveal } from "./Reveal";

export const ICONS: Record<string, LucideIcon> = { scissors: Scissors, layers: Layers, flame: Flame, sparkles: Sparkles, ruler: Ruler, crown: Crown, star: Star, brush: Brush };

/** Pede ao formulário de agendamento para já selecionar o serviço. */
export function pickService(id: string) {
  window.dispatchEvent(new CustomEvent("impar:service", { detail: id }));
  document.querySelector("#agendamento")?.scrollIntoView({ behavior: "smooth" });
}
const spot = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export function Services({ services, canBook }: { services: Service[]; canBook: boolean }) {
  return (
    <section id="servicos" className="section-y bg-coal">
      <div className="container-x">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">SERVIÇOS</p></Reveal>
            <Reveal delay={0.08}><h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)]">Precisão em cada serviço.</h2></Reveal>
          </div>
          <Reveal className="lg:col-span-5" delay={0.15}><p className="prose-body">Escolha o serviço e agende em poucos cliques. Valores e durações podem ser ajustados pela barbearia a qualquer momento.</p></Reveal>
        </div>
        <GoldLine className="my-12" />

        <div className="grid gap-px bg-steel sm:grid-cols-2 lg:grid-cols-3 [&>*]:bg-coal">
          {services.map((s, i) => {
            const Icon = ICONS[s.icon] ?? Scissors;
            return (
              <motion.article key={s.id} onMouseMove={spot}
                className="spot group flex flex-col p-8 transition-colors hover:!bg-graphite"
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7, delay: (i % 3) * 0.08 }}>
                <div className="flex items-start justify-between">
                  <Icon size={30} strokeWidth={1.25} className="text-gold transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" aria-hidden />
                  <span className="flex items-center gap-1.5 text-xs text-mute"><Clock size={13} aria-hidden />{s.duration_min} min</span>
                </div>
                <h3 className="display mt-8 text-2xl">{s.name}</h3>
                <p className="mt-3 flex-1 text-bone/70">{s.description}</p>
                <div className="mt-8 flex items-baseline justify-between border-t border-steel pt-5">
                  <span className="wide text-xl text-gold">{s.price_text}</span>
                  {isPlaceholderPrice(s.price_text) && <span className="text-[0.68rem] text-mute">valor provisório</span>}
                </div>
                {canBook ? (
                  <button type="button" onClick={() => pickService(s.id)} className="btn btn-line mt-5 group-hover:border-gold group-hover:text-gold">Agendar este serviço</button>
                ) : (
                  <a href="#agendamento" className="btn btn-line mt-5">Agendar este serviço</a>
                )}
              </motion.article>
            );
          })}
          {/* Sexto card: serviços personalizáveis */}
          <article className="spot flex flex-col justify-between p-8" onMouseMove={spot}>
            <div>
              <MessageCircle size={30} strokeWidth={1.25} className="text-gold" aria-hidden />
              <h3 className="display mt-8 text-2xl">Outros serviços</h3>
              <p className="mt-3 text-bone/70">Procurando algo específico? Fale com a gente e montamos o atendimento sob medida.</p>
            </div>
            <a href={waLink("Olá! Gostaria de saber mais sobre outros serviços da Ímpar Barbearia.")} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-8">Falar no WhatsApp</a>
          </article>
        </div>
      </div>
    </section>
  );
}
