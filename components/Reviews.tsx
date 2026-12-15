import { ExternalLink, Star } from "lucide-react";
import { reviews, site } from "@/lib/site";
import { GoldLine, Reveal } from "./Reveal";

export function Reviews() {
  return (
    <section id="avaliacoes" className="section-y bg-coal">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><p className="wide text-xs tracking-[0.3em] text-gold">AVALIAÇÕES</p></Reveal>
          <Reveal delay={0.08}><h2 className="display mt-5 text-[clamp(2rem,5vw,4rem)]">Quem conhece, recomenda.</h2></Reveal>
          <GoldLine className="my-8 w-24" />
          <Reveal delay={0.12}>
            <div className="flex items-end gap-5">
              <span className="display text-[6.5rem] leading-none text-gold sm:text-[8rem]">{site.rating.value}</span>
              <div className="pb-3">
                <div className="flex gap-1 text-gold" role="img" aria-label="4,9 de 5 estrelas">
                  {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={20} fill="currentColor" aria-hidden />)}
                </div>
                <p className="mt-2 text-bone/80">4,9/5 — {site.rating.count} avaliações no Google</p>
              </div>
            </div>
            <a href={site.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-8">Ver avaliações no Google <ExternalLink size={15} aria-hidden /></a>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          {reviews.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {reviews.map((r, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <li className="h-full border border-steel bg-ink p-7">
                    <div className="flex gap-0.5 text-gold" aria-label={`${r.stars ?? 5} estrelas`}>{Array.from({ length: r.stars ?? 5 }).map((_, k) => <Star key={k} size={14} fill="currentColor" aria-hidden />)}</div>
                    <blockquote className="mt-4 text-bone/85">“{r.text}”</blockquote>
                    <p className="wide mt-5 text-xs tracking-[0.2em] text-gold uppercase">{r.author}</p>
                  </li>
                </Reveal>
              ))}
            </ul>
          ) : (
            <Reveal delay={0.15}>
              <div className="flex h-full min-h-64 flex-col justify-center border border-steel p-8 sm:p-12">
                <p className="display text-2xl sm:text-3xl">Leia o que nossos clientes escreveram.</p>
                <p className="prose-body mt-4">Todas as avaliações são feitas por clientes reais no Google, diretamente na página da Ímpar Barbearia.</p>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
