import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, Check, LoaderCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { catalogQuery } from '@/lib/catalog-query';
import { pageHead, priceLabel } from '@/lib/amour';
import { canOrderOnSite, orderSchema } from '@/lib/order-schema';
import { submitOrder } from '@/lib/orders.functions';
import { productImage } from '@/components/amour/product-card';

export const Route = createFileRoute('/commander/$slug')({
  validateSearch: (search: Record<string, unknown>) => ({ quantity: Math.min(99, Math.max(1, Math.floor(Number(search['quantity']) || 1))) }),
  loader: async ({ context, params }) => {
    const products = await context.queryClient.ensureQueryData(catalogQuery);
    const product = products.find(p => p.slug === params.slug);
    if (!product || !canOrderOnSite(product)) throw notFound();
    return product;
  },
  head: ({ loaderData }) => pageHead(loaderData ? `Commander ${loaderData.name}` : 'Commande indisponible', 'Envoyez votre commande AMOUR directement sur le site. Coordonnées privées, prix en FCFA et confirmation par AMOUR avant paiement.'),
  component: Checkout,
});

function Checkout() {
  const product = Route.useLoaderData();
  const search = Route.useSearch();
  const sendOrder = useServerFn(submitOrder);
  const [quantity, setQuantity] = useState(Math.min(search.quantity, product.stock ?? 99));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{ reference: string; total: number } | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const unitPrice = product.price_fcfa ?? 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const id = requestId ?? crypto.randomUUID();
    setRequestId(id);
    const parsed = orderSchema.safeParse({ requestId: id, productId: product.id, quantity, expectedPrice: unitPrice,
      name: form.get('name'), phone: form.get('phone'), city: form.get('city'), address: form.get('address'), note: form.get('note'), consent: form.get('consent') === 'on', website: form.get('website'),
    });
    if (!parsed.success) { setError('Vérifiez vos coordonnées, votre numéro de téléphone et votre accord pour traiter la commande.'); return; }
    setPending(true); setError('');
    try {
      const result = await sendOrder({ data: parsed.data });
      if (result.error) setError(result.error);
      else if (result.reference && typeof result.total === 'number') setReceipt({ reference: result.reference, total: result.total });
    } catch { setError('La commande n’a pas pu être envoyée. Vérifiez votre connexion et réessayez.'); }
    finally { setPending(false); }
  }

  if (receipt) return <main className="section"><section className="order-receipt" aria-live="polite"><Check size={36} className="text-primary"/><span className="eyebrow">MERCI POUR VOTRE CONFIANCE</span><h1>Votre demande est enregistrée.</h1><p>AMOUR vous recontactera au numéro indiqué pour confirmer la disponibilité, les frais de livraison et le paiement.</p><dl className="order-totals"><div><dt>Référence à conserver</dt><dd className="break-all">{receipt.reference}</dd></div><div><dt>{product.name} × {quantity}</dt><dd>{priceLabel(receipt.total)}</dd></div></dl><p className="form-note">Montant des parfums uniquement. Aucun paiement n’a été effectué ; la commande reste en attente de confirmation par AMOUR.</p><Button asChild variant="outline"><Link to="/produits"><ArrowLeft/>Retour aux parfums</Link></Button></section></main>;

  return <main className="section"><Link className="text-link mb-8" to="/parfums/$slug" params={{ slug: product.slug }}><ArrowLeft size={14}/>Retour au parfum</Link><div className="checkout-layout"><section><span className="eyebrow">VOTRE PROCHAINE HISTOIRE</span><h1 className="checkout-heading">Votre commande</h1><div className="checkout-product"><img src={productImage(product)} alt={product.name} width={160} height={160}/><div><h2>{product.name}</h2><p>{priceLabel(unitPrice)}{product.volume_ml ? ` · ${product.volume_ml} ml` : ''}</p></div></div><label className="grid gap-2 text-xs" htmlFor="order-quantity">Quantité<input className="checkout-quantity" id="order-quantity" type="number" min={1} max={product.stock ?? 99} value={quantity} onChange={e => setQuantity(Math.max(1, Math.min(product.stock ?? 99, Math.floor(Number(e.target.value) || 1))))}/></label><dl className="order-totals"><div><dt>Total des parfums</dt><dd>{priceLabel(unitPrice * quantity)}</dd></div><div><dt>Livraison</dt><dd>Frais à confirmer</dd></div></dl><p className="form-note">Expédition depuis l’Algérie vers le Niger, environ une semaine à titre indicatif. Disponibilité, destination, frais et paiement à confirmer avec AMOUR.</p></section><section><h2 className="checkout-subheading">Vos coordonnées</h2><form className="contact-form" onSubmit={handleSubmit}><fieldset disabled={pending} className="grid gap-4"><label htmlFor="order-name">Nom complet<input id="order-name" name="name" autoComplete="name" required minLength={2} maxLength={100}/></label><label htmlFor="order-phone">Téléphone<input id="order-phone" name="phone" type="tel" autoComplete="tel" placeholder="+227 …" required minLength={8} maxLength={25}/></label><label htmlFor="order-city">Ville au Niger<input id="order-city" name="city" autoComplete="address-level2" required minLength={2} maxLength={100}/></label><label htmlFor="order-address">Adresse / quartier et repères<textarea id="order-address" name="address" autoComplete="street-address" required minLength={5} maxLength={500} rows={2}/></label><label htmlFor="order-note">Précisions (facultatif)<textarea id="order-note" name="note" rows={2} maxLength={1000}/></label><div className="honeypot" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" defaultValue=""/></div><label className="checkout-consent"><input name="consent" type="checkbox" required/><span>J’accepte que mes coordonnées soient enregistrées pour traiter ma commande. <Link to="/conditions-generales" className="underline text-primary">Confidentialité et conditions</Link>.</span></label></fieldset>{error && <p role="alert" className="text-primary">{error}</p>}<Button className="editorial-button w-full" type="submit" disabled={pending}>{pending ? <LoaderCircle className="animate-spin"/> : <ShoppingBag/>}{pending ? 'Enregistrement…' : 'Envoyer ma commande'}</Button><p className="form-note">Sans compte WhatsApp et sans paiement en ligne. AMOUR confirme votre demande avant tout règlement.</p></form></section></div></main>;
}