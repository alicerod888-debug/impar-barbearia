export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`} aria-label="Ímpar Barbearia">
      <span className="display text-[1.6rem] tracking-[0.06em] text-bone">ÍMPAR</span>
      <span className="wide mt-1 text-[0.56rem] tracking-[0.5em] text-gold">BARBEARIA</span>
    </span>
  );
}
