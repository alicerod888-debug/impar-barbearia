"use client";
import { motion } from "framer-motion";
const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, y = 28, className }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.8, ease, delay }}>
      {children}
    </motion.div>
  );
}
/** Linha dourada que se desenha ao entrar na tela */
export function GoldLine({ className = "" }: { className?: string }) {
  return (
    <motion.span aria-hidden className={`block h-px origin-left bg-gold ${className}`} initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease }} />
  );
}
