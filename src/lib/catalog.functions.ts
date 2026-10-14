import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export const getCatalog = createServerFn({ method: 'GET' }).handler(async () => {
 const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client = createClient<Database>(process.env['SUPABASE_URL']!, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const headers = new Headers(init?.headers); if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization'); headers.set('apikey', key); return fetch(input, { ...init, headers }); } } });
 const { data, error } = await client.from('products').select('id,slug,name,price_fcfa,previous_price_fcfa,volume_ml,description,notes,category,image_key,image_url,stock,is_demo,published,sort_order').eq('published', true).order('sort_order');
 if (error) throw new Error('Le catalogue est temporairement indisponible. Contactez AMOUR sur WhatsApp.');
 return data;
});
