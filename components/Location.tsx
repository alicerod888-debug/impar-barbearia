import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { fullAddress, mapsEmbed, mapsRoute, site, waLink } from "@/lib/site";
import { formatHours } from "@/lib/format";
import type { BusinessHour } from "@/lib/types";
import { GoldLine, Reveal } from "./Reveal";

export function Location({ hours }: { hours: BusinessHour[] }) {
  const lines = formatHours(hours);
  return (
    <section id="contato" className="section-y">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">LOCALIZAÇÃO E CONTATO</p></Reveal>
          <Reveal delay={0.08}><h2 className="display mt-5 text-[clamp(2rem,5vw,3.8rem)]">Estamos esperando por você.</h2></Reveal>
          <GoldLine className="my-8 w-24" />
          <Reveal delay={0.12}>
            <dl className="space-y-6">
              <div className="flex gap-4"><MapPin className="mt-1 shrink-0 text-gold" size={20} aria-hidden /><div><dt className="sr-only">Endereço</dt><dd className="text-bone/90">{site.address.street}<br />{site.address.district}, {site.address.city} – {site.address.state}</dd></div></div>
              <div className="flex gap-4"><Phone className="mt-1 shrink-0 text-gold" size={20} aria-hidden /><div><dt className="sr-only">Telefone</dt><dd><a href={`tel:+${site.whatsapp}`} className="hover:text-gold">{site.phoneDisplay}</a></dd></div></div>
              <div className="flex gap-4"><Clock className="mt-1 shrink-0 text-gold" size={20} aria-hidden />
                <div><dt className="sr-only">Horário de funcionamento</dt>
                  <dd>{lines.length ? <ul className="space-y-1 text-bone/90">{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <span className="text-bone/70">Consulte os horários pelo WhatsApp.</span>}</dd></div></div>
            </dl>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={mapsRoute} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Encontrar a Ímpar</a>
              <a href={waLink("Olá! Vim pelo site da Ímpar Barbearia.")} target="_blank" rel="noopener noreferrer" className="btn btn-line"><MessageCircle size={16} aria-hidden /> WhatsApp</a>
            </div>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7" delay={0.1}>
          <div className="relative h-[24rem] overflow-hidden border border-gold/30 lg:h-full lg:min-h-[30rem]">
            <iframe title={`Mapa: ${fullAddress}`} src={mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen
              className="absolute inset-0 h-full w-full [filter:grayscale(1)_invert(.92)_contrast(.9)]" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
