"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { images } from "@/lib/site";
import { Photo } from "./Photo";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (d: number) => ({ initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease, delay: d } });

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section id="inicio" ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden grain">
      {/* Imagem com zoom lento */}
      <motion.div aria-hidden className="absolute inset-0 -z-20" style={{ y: yBg }}>
        <motion.div className="h-full w-full" initial={{ scale: 1 }} animate={{ scale: 1.14 }} transition={{ duration: 28, ease: "linear", repeat: Infinity, repeatType: "reverse" }}>
          <Photo src={images.hero.src} alt={images.hero.alt} sizes="100vw" priority bare className="!bg-ink" />
        </motion.div>
      </motion.div>
      {/* Camada escura + luz dourada discreta */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_75%_30%,rgba(198,161,91,.16),transparent_70%)]" />

      {/* A faixa ímpar: um único poste fora do eixo */}
      <motion.div aria-hidden className="pole absolute right-[8%] top-[4.5rem] hidden h-[58%] w-3 md:block lg:right-[14%]"
        initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: 0 }} transition={{ duration: 1.6, ease, delay: 0.2 }} />

      <motion.div className="container-x pb-16 pt-36 sm:pb-24" style={{ opacity: fade }}>
        <motion.p {...rise(0.3)} className="wide mb-6 text-xs tracking-[0.35em] text-gold">ÍMPAR BARBEARIA · ITABERABA, BA</motion.p>
        <h1 className="display max-w-5xl text-[clamp(2.4rem,7.2vw,6.2rem)]">
          <motion.span className="block" {...rise(0.45)}>Seu estilo não é comum.</motion.span>
          <motion.span className="mt-2 block text-bone/45" {...rise(0.65)}>Sua barbearia também não deveria ser.</motion.span>
        </h1>
        <motion.p {...rise(0.9)} className="mt-8 max-w-xl text-lg text-bone/75">Excelência em cada detalhe. Experiência em cada atendimento.</motion.p>
        <motion.div {...rise(1.05)} className="mt-10 flex flex-col gap-3 sm:flex-row">
          <motion.a href="#agendamento" className="btn btn-gold" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>Agendar horário</motion.a>
          <motion.a href="#sobre" className="btn btn-line" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>Conheça nossa barbearia</motion.a>
        </motion.div>
      </motion.div>
    </section>
  );
}
