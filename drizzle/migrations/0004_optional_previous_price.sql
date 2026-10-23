CREATE OR REPLACE FUNCTION public.normalize_previous_price() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.previous_price_fcfa IS NOT NULL AND (NEW.previous_price_fcfa <= 0 OR NEW.price_fcfa IS NULL OR NEW.price_fcfa <= 0 OR NEW.previous_price_fcfa <= NEW.price_fcfa) THEN
    NEW.previous_price_fcfa := NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS products_normalize_previous_price ON public.products;
CREATE TRIGGER products_normalize_previous_price BEFORE INSERT OR UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.normalize_previous_price();