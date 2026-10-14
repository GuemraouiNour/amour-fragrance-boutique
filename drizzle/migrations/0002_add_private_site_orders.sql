CREATE TABLE public.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference text NOT NULL UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(),
 product_id uuid NOT NULL REFERENCES public.products(id),
 product_name text NOT NULL,
 quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
 unit_price_fcfa integer NOT NULL CHECK (unit_price_fcfa > 0),
 total_fcfa integer NOT NULL CHECK (total_fcfa > 0),
 customer_name text NOT NULL,
 phone text NOT NULL,
 city text NOT NULL,
 address text NOT NULL,
 note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'pending_confirmation' CHECK (status IN ('pending_confirmation','confirmed','cancelled','fulfilled'))
);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE INDEX orders_created_at_idx ON public.orders(created_at DESC);
CREATE OR REPLACE FUNCTION public.submit_site_order(p_id uuid, p_product_id uuid, p_quantity integer, p_expected_price integer, p_name text, p_phone text, p_city text, p_address text, p_note text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE product public.products%ROWTYPE; existing public.orders%ROWTYPE; ref text;
BEGIN
 IF p_quantity IS NULL OR p_quantity < 1 OR p_quantity > 99 OR length(trim(p_name)) NOT BETWEEN 2 AND 100 OR p_phone !~ '^\+?[0-9]{8,15}$' OR length(trim(p_city)) NOT BETWEEN 2 AND 100 OR length(trim(p_address)) NOT BETWEEN 5 AND 500 OR length(p_note) > 1000 THEN
 RETURN jsonb_build_object('error','invalid'); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_phone, 0));
 SELECT * INTO existing FROM public.orders WHERE id = p_id;
 IF FOUND THEN
 IF existing.phone <> p_phone OR existing.product_id <> p_product_id THEN RETURN jsonb_build_object('error','invalid'); END IF;
 RETURN jsonb_build_object('reference',existing.reference,'total',existing.total_fcfa); END IF;
 IF EXISTS (SELECT 1 FROM public.orders WHERE phone=p_phone AND created_at > now()-interval '1 minute') THEN RETURN jsonb_build_object('error','rate_limit'); END IF;
 SELECT * INTO product FROM public.products WHERE id=p_product_id AND published=true AND is_demo=false FOR SHARE;
 IF NOT FOUND OR product.price_fcfa IS NULL OR product.price_fcfa <= 0 OR (product.stock IS NOT NULL AND product.stock < p_quantity) THEN RETURN jsonb_build_object('error','unavailable'); END IF;
 IF product.price_fcfa <> p_expected_price THEN RETURN jsonb_build_object('error','price_changed'); END IF;
 ref := 'AM-' || upper(replace(p_id::text,'-',''));
 INSERT INTO public.orders(id,reference,product_id,product_name,quantity,unit_price_fcfa,total_fcfa,customer_name,phone,city,address,note)
 VALUES(p_id,ref,product.id,product.name,p_quantity,product.price_fcfa,product.price_fcfa*p_quantity,trim(p_name),p_phone,trim(p_city),trim(p_address),trim(p_note));
 RETURN jsonb_build_object('reference',ref,'total',product.price_fcfa*p_quantity);
END; $$;
REVOKE ALL ON FUNCTION public.submit_site_order(uuid,uuid,integer,integer,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_site_order(uuid,uuid,integer,integer,text,text,text,text,text) TO service_role;