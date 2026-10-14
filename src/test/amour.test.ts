import { describe, expect, it } from 'vitest';
import { SHOP, orderLink, priceLabel, previousPrice, type Product } from '@/lib/amour';
const p:Product={id:'1',slug:'verified',name:'Parfum vérifié',price_fcfa:25000,previous_price_fcfa:null,volume_ml:null,description:null,notes:null,category:null,image_key:'rose',image_url:null,stock:5,is_demo:false,published:true,sort_order:1};
describe('AMOUR commerce rules',()=>{
 it('sends orders to the exact Niger WhatsApp number',()=>expect(new URL(orderLink(p,2)).pathname).toBe('/22789004343'));
 it('includes verified product, displayed FCFA price and selected quantity',()=>{const text=new URL(orderLink(p,3)).searchParams.get('text');expect(text).toContain('Parfum vérifié');expect(text).toContain('25 000 FCFA');expect(text).toContain('Quantité : 3');});
 it('does not sell demo entries as real products',()=>{const text=new URL(orderLink({...p,is_demo:true,price_fcfa:null},2)).searchParams.get('text');expect(text).toContain('démonstration');expect(text).not.toContain('je souhaite commander');});
 it('never invents a missing price',()=>expect(priceLabel(null)).toBe('Prix à confirmer'));
 it('keeps the indicative delivery estimate at one week',()=>expect(SHOP.deliveryDays).toBe(7));
 it('uses the supplied official Instagram account',()=>expect(new URL(SHOP.instagram).pathname).toBe('/amour_niger/'));
 it('prevents quantities exceeding known inventory',()=>expect(new URL(orderLink(p,10)).searchParams.get('text')).toContain('Quantité : 5'));
});

 describe('Owner-supplied promotions',()=>{
 it('uses 145000 FCFA for Beauté du Diable orders, not the former 185000',()=>{
  const product={...p,name:'Beauté du Diable — Liquides Imaginaires',price_fcfa:145000,previous_price_fcfa:185000};
  expect(previousPrice(product)).toBe(185000);
  const text=new URL(orderLink(product,1)).searchParams.get('text');
  expect(text).toContain('145 000 FCFA'); expect(text).not.toContain('185 000');
 });
 it('uses 175000 FCFA for Sospiro Muse orders, not the former 225000',()=>{
  const product={...p,name:'Muse — Sospiro',price_fcfa:175000,previous_price_fcfa:225000};
  expect(previousPrice(product)).toBe(225000);
  const text=new URL(orderLink(product,2)).searchParams.get('text');
  expect(text).toContain('175 000 FCFA'); expect(text).not.toContain('225 000'); expect(text).toContain('Quantité : 2');
 });
 it('uses 79000 FCFA for Guerlain EDP orders, not the former 110000',()=>{
  const product={...p,name:'La Petite Robe Noire — Guerlain',price_fcfa:79000,previous_price_fcfa:110000,volume_ml:100};
  expect(previousPrice(product)).toBe(110000);
  const text=new URL(orderLink(product,1)).searchParams.get('text');
  expect(text).toContain('79 000 FCFA'); expect(text).not.toContain('110 000');
 });
 it('never presents a non-reduction as a promotion',()=>{
  expect(previousPrice({...p,previous_price_fcfa:20000})).toBeNull();
  expect(previousPrice({...p,previous_price_fcfa:25000})).toBeNull();
  expect(previousPrice({...p,price_fcfa:null,previous_price_fcfa:50000})).toBeNull();
 });
 });
