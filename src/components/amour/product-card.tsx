import { Link } from '@tanstack/react-router';
import { ArrowUpRight, MessageCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { orderLink, type Product } from '@/lib/amour';
import { ProductPrice } from '@/components/amour/product-price';
import { canOrderOnSite } from '@/lib/order-schema';
import rose from '@/assets/perfume-rose.jpg';
import gold from '@/assets/perfume-gold.jpg';
import red from '@/assets/perfume-red.jpg';
export function productImage(product: Product) { return product.image_url || ({ rose, gold, red }[product.image_key] ?? rose); }
export function ProductCard({ product }: { product: Product }) { return <article className="product-card"><Link to="/parfums/$slug" params={{ slug: product.slug }} className="product-photo"><img src={productImage(product)} alt={product.is_demo ? `Illustration de parfum — ${product.name}, démonstration` : product.name} width={1024} height={1024} loading="lazy" />{product.is_demo && <span className="demo-tag">VISUEL DE DÉMONSTRATION</span>}<span className="photo-arrow"><ArrowUpRight size={19}/></span></Link><div className="product-info"><span className="eyebrow">{product.is_demo ? 'APERÇU DE LA COLLECTION' : product.category ?? 'LA SÉLECTION AMOUR'}</span><div className="product-title-row"><h3>{product.name}</h3>{product.volume_ml && <span>{product.volume_ml} ml</span>}</div><ProductPrice product={product}/><div className="product-actions"><Link to="/parfums/$slug" params={{ slug: product.slug }}>Voir le parfum <ArrowUpRight size={14}/></Link><Button asChild variant="ghost" size="icon"><a href={orderLink(product, 1)} target="_blank" rel="noopener noreferrer" aria-label={product.is_demo ? `Se renseigner sur ${product.name} sur WhatsApp` : `Commander ${product.name} sur WhatsApp`} title="Contacter sur WhatsApp"><MessageCircle size={19}/></a></Button></div>{canOrderOnSite(product)&&<Button asChild variant="outline" className="site-order-button"><Link to="/commander/$slug" params={{slug:product.slug}} search={{quantity:1}}><ShoppingBag/>Commander sur le site</Link></Button>}</div></article>; }
