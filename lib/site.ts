import type { Service } from "./types";

// ============ DADOS DA MARCA (únicos fornecidos pelo cliente) ============
export const site = {
  name: "ÍMPAR BARBEARIA",
  city: "Itaberaba, BA",
  address: { street: "Avenida Flaviano Guimarães, 875A", district: "Centro", city: "Itaberaba", state: "BA" },
  phoneDisplay: "(75) 99122-0228",
  whatsapp: "5575991220228",
  rating: { value: "4,9", count: 89 },
  // Preencha quando tiver o link do Instagram (o ícone só aparece se houver valor):
  instagram: "",
  // Troque pelo link direto do perfil no Google (Google Maps > Compartilhar) quando tiver.
  googleReviewsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ímpar Barbearia Itaberaba BA"),
};
export const fullAddress = `${site.address.street}, ${site.address.district}, ${site.address.city} - ${site.address.state}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`;
export const mapsRoute = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;
export const waLink = (msg?: string) => `https://wa.me/${site.whatsapp}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;

// ============ FOTOS — SUBSTITUA PELAS FOTOS REAIS ============
// Coloque os arquivos em /public/images e informe o caminho em `src` (ex.: "/images/corte-1.webp").
// Enquanto `src` estiver vazio, o site mostra um espaço reservado — nunca uma foto genérica.
export const images = {
  hero: { src: "", alt: "Barbeiro da Ímpar realizando um corte" },
  about: [
    { src: "", alt: "Interior da Ímpar Barbearia" },
    { src: "", alt: "Detalhe do ambiente da Ímpar Barbearia" },
  ],
  gallery: [
    { src: "", alt: "Corte masculino", label: "Cortes", className: "md:col-span-2 md:row-span-2" },
    { src: "", alt: "Degradê (fade)", label: "Degradês", className: "" },
    { src: "", alt: "Barba bem trabalhada", label: "Barbas", className: "" },
    { src: "", alt: "Acabamento", label: "Acabamentos", className: "md:row-span-2" },
    { src: "", alt: "Ambiente da barbearia", label: "Ambiente", className: "md:col-span-2" },
    { src: "", alt: "Profissional trabalhando", label: "No trabalho", className: "" },
  ],
};

// ============ AVALIAÇÕES — SOMENTE REAIS ============
// Cole aqui depoimentos reais (com autorização/verificação). Vazio = nenhum card é exibido.
export type Review = { author: string; text: string; stars?: number };
export const reviews: Review[] = [];

// ============ SERVIÇOS PADRÃO ============
// Usados só como vitrine quando o Supabase ainda não está conectado.
// Com o banco conectado, preços e serviços vêm de lá e são editados no painel /admin.
export const fallbackServices: Service[] = [
  ["Corte masculino", "Estilo e precisão em cada detalhe.", 30, "scissors"],
  ["Corte degradê (fade)", "Transições limpas e acabamento milimétrico.", 40, "layers"],
  ["Barba", "Contorno, toalha quente e cuidado completo.", 30, "flame"],
  ["Corte + barba", "O pacote completo para sair alinhado.", 60, "sparkles"],
  ["Acabamento", "Pezinho, contornos e finalização.", 15, "ruler"],
].map(([name, description, duration_min, icon], i) => ({
  id: `fallback-${i}`, name: name as string, description: description as string,
  price_text: "R$ 00,00", duration_min: duration_min as number, icon: icon as string, active: true, sort_order: i,
}));

export const nav = [
  { href: "#inicio", label: "Início" },
  { href: "#sobre", label: "Sobre nós" },
  { href: "#servicos", label: "Serviços" },
  { href: "#galeria", label: "Galeria" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "#agendamento", label: "Agendamento" },
  { href: "#contato", label: "Contato" },
];
