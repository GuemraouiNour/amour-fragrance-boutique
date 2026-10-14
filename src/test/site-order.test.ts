import { describe, expect, it } from 'vitest';
import { canOrderOnSite, orderSchema } from '@/lib/order-schema';

const product = { published: true, is_demo: false, price_fcfa: 79000, stock: null };
const input = { requestId: 'd4d66286-0ff7-4f13-8531-1b0aeb067f4b', productId: '04596b1b-96d3-4a47-8b9e-c2969c0e3a55', quantity: 2, expectedPrice: 79000, name: 'Cliente test', phone: '+227 89 00 43 43', city: 'Niamey', address: 'Adresse de vérification', note: '', consent: true, website: '' };
describe('Commandes sur le site AMOUR', () => {
  it('allows a real perfume to be ordered on site without WhatsApp', () => expect(canOrderOnSite(product)).toBe(true));
  it('never allows demonstration editions to be ordered', () => expect(canOrderOnSite({ ...product, is_demo: true })).toBe(false));
  it('rejects unavailable and unpublished perfumes', () => { expect(canOrderOnSite({ ...product, stock: 0 })).toBe(false); expect(canOrderOnSite({ ...product, published: false })).toBe(false); });
  it('does not invent missing prices', () => expect(canOrderOnSite({ ...product, price_fcfa: null })).toBe(false));
  it('accepts phone coordinates without requiring a WhatsApp account', () => expect(orderSchema.parse(input).phone).toBe('+22789004343'));
  it('requires customer consent before storing personal coordinates', () => expect(orderSchema.safeParse({ ...input, consent: false }).success).toBe(false));
  it('rejects fractional or negative quantities', () => { expect(orderSchema.safeParse({ ...input, quantity: 1.5 }).success).toBe(false); expect(orderSchema.safeParse({ ...input, quantity: -2 }).success).toBe(false); });
});