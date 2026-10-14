import { z } from 'zod';
import type { Product } from '@/lib/amour';

export const orderSchema = z.object({
  requestId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
  expectedPrice: z.number().int().positive(),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().transform(value => value.replace(/[\s().-]/g, '')).pipe(z.string().regex(/^\+?[0-9]{8,15}$/)),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(500),
  note: z.string().trim().max(1000),
  consent: z.literal(true),
  website: z.string().max(0),
});
export type SiteOrderInput = z.input<typeof orderSchema>;
export function canOrderOnSite(product: Pick<Product, 'published' | 'is_demo' | 'price_fcfa' | 'stock'>) {
  return product.published && !product.is_demo && product.price_fcfa !== null && product.price_fcfa > 0 && product.stock !== 0;
}