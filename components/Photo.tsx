import Image from "next/image";
import { Camera } from "lucide-react";

/** Mostra a foto real quando `src` existe; caso contrário, um espaço reservado discreto. */
export function Photo({ src, alt, label, sizes = "(min-width:1024px) 40vw, 100vw", priority = false, bare = false, className = "" }:
  { src?: string; alt: string; label?: string; sizes?: string; priority?: boolean; bare?: boolean; className?: string }) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-graphite ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="stripes absolute inset-0 flex flex-col items-center justify-center gap-3 text-gold/60">
          {!bare && <Camera size={26} strokeWidth={1.25} aria-hidden />}
          {label && <span className="wide text-xs tracking-[0.3em] uppercase">{label}</span>}
        </div>
      )}
    </div>
  );
}
