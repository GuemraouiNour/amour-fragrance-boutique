export const SHOP = { name: 'AMOUR', locale: 'fr-NE', whatsapp: '22789004343', instagram: 'https://www.instagram.com/amour_niger/', deliveryDays: 7 } as const;
export type Product = { id: string; slug: string; name: string; price_fcfa: number | null; previous_price_fcfa: number | null; volume_ml: number | null; description: string | null; notes: string | null; category: string | null; image_key: string; image_url: string | null; stock: number | null; is_demo: boolean; published: boolean; sort_order: number };
export function priceLabel(price: number | null) { return price === null ? 'Prix à confirmer' : `${new Intl.NumberFormat('fr-FR').format(price)} FCFA`; }
export function previousPrice(product: Pick<Product, 'price_fcfa' | 'previous_price_fcfa'>) { return product.price_fcfa !== null && product.previous_price_fcfa !== null && product.previous_price_fcfa > product.price_fcfa ? product.previous_price_fcfa : null; }
export function whatsappLink(message: string) { return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(message.slice(0, 4000))}`; }
export function orderLink(product: Product, quantity: number) { const qty = Math.max(1, Math.min(product.stock ?? 99, Math.floor(quantity) || 1)); return whatsappLink(product.is_demo ? `Bonjour AMOUR, je souhaite découvrir votre catalogue réel. J’ai consulté le visuel de démonstration ${product.name}.` : `Bonjour AMOUR, je souhaite commander : ${product.name}\nPrix unitaire : ${priceLabel(product.price_fcfa)}\nQuantité : ${qty}\nPouvez-vous confirmer la disponibilité, les frais de livraison et les modalités de paiement ?`); }
export function pageHead(title: string, description: string) { return { meta: [{ title: `${title} | AMOUR Niger` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | AMOUR Niger` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }; }
export type NotePyramid = { label: string; value: string }[];
export function noteLines(notes: string | null): NotePyramid {
  if (!notes?.trim()) return [];
  const map: Record<string, string> = { tete: 'Tête', 'tête': 'Tête', coeur: 'Cœur', 'cœur': 'Cœur', fond: 'Fond' };
  const parts = notes.split(/\n|;|\|/).map(s => s.trim()).filter(Boolean);
  const out = parts.map(p => { const m = p.match(/^(?:notes?\s+de\s+)?(t[eê]te|c(?:oe|œ)ur|fond)\s*[:\-–]\s*(.+)$/i); return m ? { label: map[m[1]!.toLowerCase()] ?? m[1]!, value: m[2]!.trim() } : { label: '', value: p }; });
  return out;
}
