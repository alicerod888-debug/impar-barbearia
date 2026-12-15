"use client";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { images } from "@/lib/site";
import { Photo } from "./Photo";
import { GoldLine, Reveal } from "./Reveal";

const points = [
  "Ambiente organizado e climatizado",
  "Profissionais atenciosos",
  "Qualidade nos serviços",
  "Experiência agradável",
  "Clientes que confiam na barbearia há anos",
];

export function About() {
  return (
    <section id="sobre" className="section-y relative overflow-hidden">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        {/* Fotos assimétricas: 2 imagens, alturas e posições diferentes */}
        <div className="relative lg:col-span-5">
          <motion.div className="aspect-[4/5] w-[82%]" initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
            <Photo src={images.about[0].src} alt={images.about[0].alt} label="Ambiente" />
          </motion.div>
          <motion.div className="absolute -bottom-10 right-0 aspect-square w-[48%] border-[6px] border-ink" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }}>
            <Photo src={images.about[1].src} alt={images.about[1].alt} label="Detalhes" sizes="20vw" />
          </motion.div>
          <span aria-hidden className="absolute -left-3 top-10 hidden h-40 w-px bg-gold lg:block" />
        </div>

        <div className="lg:col-span-7 lg:pl-6">
          <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">SOBRE A ÍMPAR</p></Reveal>
          <Reveal delay={0.08}><h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)]">Mais que um corte. Uma experiência.</h2></Reveal>
          <GoldLine className="my-8 w-24" />
          <Reveal delay={0.12}>
            <p className="prose-body">
              A Ímpar é um espaço de cuidado pessoal pensado para quem valoriza qualidade e profissionalismo. Cada atendimento
              é feito com atenção aos detalhes, em um ambiente organizado e climatizado, para que você saia daqui com o estilo
              que é só seu.
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {points.map((p, i) => (
              <Reveal key={p} delay={0.1 + i * 0.07}>
                <li className="flex items-start gap-3 border-t border-steel pt-4">
                  <Check size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  <span className="text-bone/90">{p}</span>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
