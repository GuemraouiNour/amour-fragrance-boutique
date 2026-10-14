import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { orderSchema } from '@/lib/order-schema';

export const submitOrder = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data }) => {
    // Guest checkout accepts only validated order fields; no reads or arbitrary writes.
    if (getRequestHeader('sec-fetch-site') === 'cross-site') return { error: 'Cette demande ne peut pas être envoyée depuis un autre site.' };
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: result, error } = await supabaseAdmin.rpc('submit_site_order', {
      p_id: data.requestId, p_product_id: data.productId, p_quantity: data.quantity,
      p_expected_price: data.expectedPrice, p_name: data.name, p_phone: data.phone,
      p_city: data.city, p_address: data.address, p_note: data.note,
    });
    if (error || !result || typeof result !== 'object' || Array.isArray(result)) {
      return { error: 'La commande n’a pas pu être enregistrée. Réessayez ou contactez AMOUR.' };
    }
    const messages: Record<string, string> = {
      invalid: 'Vérifiez vos coordonnées et votre quantité.',
      rate_limit: 'Veuillez patienter une minute avant d’envoyer une nouvelle commande.',
      unavailable: 'Ce parfum ou cette quantité n’est plus disponible. Consultez le catalogue.',
      price_changed: 'Le prix de ce parfum a changé. Actualisez la page avant de commander.',
    };
    if (typeof result.error === 'string') return { error: messages[result.error] ?? messages.invalid };
    if (typeof result.reference !== 'string' || typeof result.total !== 'number') return { error: messages.invalid };
    return { reference: result.reference, total: result.total };
  });