CREATE TABLE public.products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text UNIQUE NOT NULL,
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
 price_fcfa integer CHECK (price_fcfa >= 0),
 volume_ml integer CHECK (volume_ml > 0),
 description text,
 notes text,
 category text CHECK (category IN ('homme','femme','unisexe')),
 image_key text NOT NULL DEFAULT 'rose',
 image_url text,
 stock integer CHECK (stock >= 0),
 is_demo boolean NOT NULL DEFAULT true,
 published boolean NOT NULL DEFAULT false,
 sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published catalog is public" ON public.products FOR SELECT TO anon, authenticated USING (published = true);
INSERT INTO public.products (slug,name,image_key,is_demo,published,sort_order) VALUES ('exemple-01','Édition N° 01','rose',true,true,1),('exemple-02','Édition N° 02','gold',true,true,2),('exemple-03','Édition N° 03','red',true,true,3);