import { describe, expect, it } from 'vitest';
import { SHOP, orderLink, priceLabel, type Product } from '@/lib/amour';
const p:Product={id:'1',slug:'verified',name:'Parfum vérifié',price_fcfa:25000,volume_ml:null,description:null,notes:null,category:null,image_key:'rose',image_url:null,stock:5,is_demo:false,published:true,sort_order:1};
describe('AMOUR commerce rules',()=>{
 it('sends orders to the exact Niger WhatsApp number',()=>expect(new URL(orderLink(p,2)).pathname).toBe('/22789004343'));
 it('includes verified product, displayed FCFA price and selected quantity',()=>{const text=new URL(orderLink(p,3)).searchParams.get('text');expect(text).toContain('Parfum vérifié');expect(text).toContain('25 000 FCFA');expect(text).toContain('Quantité : 3');});
 it('does not sell demo entries as real products',()=>{const text=new URL(orderLink({...p,is_demo:true,price_fcfa:null},2)).searchParams.get('text');expect(text).toContain('démonstration');expect(text).not.toContain('je souhaite commander');});
 it('never invents a missing price',()=>expect(priceLabel(null)).toBe('Prix à confirmer'));
 it('keeps the indicative delivery estimate at one week',()=>expect(SHOP.deliveryDays).toBe(7));
 it('uses the supplied official Instagram account',()=>expect(new URL(SHOP.instagram).pathname).toBe('/amour_niger/'));
 it('prevents quantities exceeding known inventory',()=>expect(new URL(orderLink(p,10)).searchParams.get('text')).toContain('Quantité : 5'));
});
