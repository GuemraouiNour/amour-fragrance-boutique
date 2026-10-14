import { previousPrice, priceLabel, type Product } from '@/lib/amour';

export function ProductPrice({ product, detail = false }: { product: Product; detail?: boolean }) {
  const former = previousPrice(product);
  return <div className={detail ? 'price product-pricing' : 'product-price product-pricing'}>
    <span>{former !== null && <span className="sr-only">Prix promotionnel : </span>}{priceLabel(product.price_fcfa)}</span>
    {former !== null && <><del className="former-price"><span className="sr-only">Ancien prix : </span>{priceLabel(former)}</del><span className="promotion-label">Offre spéciale</span></>}
  </div>;
}
