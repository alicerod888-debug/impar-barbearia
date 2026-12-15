import { About } from "@/components/About";
import { Booking } from "@/components/Booking";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Location } from "@/components/Location";
import { Reviews } from "@/components/Reviews";
import { Services } from "@/components/Services";
import { fullAddress, site } from "@/lib/site";
import { getCatalog } from "@/lib/server/catalog";
import { getEnv } from "@/lib/server/db";

export const dynamic = "force-dynamic"; // preços e horários vêm do banco, sempre atualizados

export default async function Home() {
  const catalog = await getCatalog();
  const base = getEnv("SITE_URL") ?? "http://localhost:3001";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BarberShop", name: "Ímpar Barbearia", url: base, image: `${base}/og.png`,
    telephone: `+${site.whatsapp}`, priceRange: "$$",
    address: { "@type": "PostalAddress", streetAddress: `${site.address.street}, ${site.address.district}`, addressLocality: site.address.city, addressRegion: site.address.state, addressCountry: "BR" },
    description: `Barbearia masculina em Itaberaba, BA — ${fullAddress}.`,
    ...(site.instagram ? { sameAs: [site.instagram] } : {}),
    ...(catalog.configured && catalog.hours.length ? { openingHoursSpecification: catalog.hours.filter((h) => h.is_open).map((h) => ({
      "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.weekday],
      opens: h.open_time.slice(0, 5), closes: h.close_time.slice(0, 5) })) } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header />
      <main id="conteudo">
        <Hero />
        <About />
        <Services services={catalog.services} canBook={catalog.configured} />
        <Gallery />
        <Reviews />
        <Booking catalog={catalog} />
        <Location hours={catalog.hours} />
      </main>
      <Footer hours={catalog.hours} />
    </>
  );
}
