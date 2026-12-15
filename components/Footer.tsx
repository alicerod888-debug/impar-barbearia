import { Instagram, MessageCircle } from "lucide-react";
import { fullAddress, nav, site, waLink } from "@/lib/site";
import { formatHours } from "@/lib/format";
import type { BusinessHour } from "@/lib/types";
import { Logo } from "./Logo";

export function Footer({ hours }: { hours: BusinessHour[] }) {
  const lines = formatHours(hours);
  return (
    <footer className="border-t border-gold/25 bg-coal">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div><Logo /><p className="mt-5 max-w-xs text-sm text-bone/60">Excelência em cada detalhe. Experiência em cada atendimento.</p></div>
        <nav aria-label="Rodapé"><h2 className="wide text-xs tracking-[0.3em] text-gold">NAVEGAÇÃO</h2>
          <ul className="mt-5 space-y-2 text-sm">{nav.map((n) => <li key={n.href}><a href={n.href} className="text-bone/70 transition-colors hover:text-gold">{n.label}</a></li>)}</ul></nav>
        <div><h2 className="wide text-xs tracking-[0.3em] text-gold">CONTATO</h2>
          <address className="mt-5 space-y-3 text-sm not-italic text-bone/70">
            <p>{fullAddress}</p>
            <p><a className="hover:text-gold" href={`tel:+${site.whatsapp}`}>{site.phoneDisplay}</a></p>
            <div className="flex gap-3 pt-1">
              <a aria-label="WhatsApp" href={waLink()} target="_blank" rel="noopener noreferrer" className="border border-steel p-2.5 text-bone transition-colors hover:border-gold hover:text-gold"><MessageCircle size={18} /></a>
              {site.instagram && <a aria-label="Instagram" href={site.instagram} target="_blank" rel="noopener noreferrer" className="border border-steel p-2.5 text-bone transition-colors hover:border-gold hover:text-gold"><Instagram size={18} /></a>}
            </div>
          </address></div>
        <div><h2 className="wide text-xs tracking-[0.3em] text-gold">HORÁRIOS</h2>
          <ul className="mt-5 space-y-2 text-sm text-bone/70">{lines.length ? lines.map((l) => <li key={l}>{l}</li>) : <li>Consulte pelo WhatsApp</li>}</ul></div>
      </div>
      <div className="border-t border-steel py-6 text-center text-xs text-mute">© {new Date().getFullYear()} Ímpar Barbearia. Todos os direitos reservados.</div>
    </footer>
  );
}
