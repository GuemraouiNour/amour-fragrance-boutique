import { Link } from '@tanstack/react-router';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SensePresentation } from './sense-presentation';
import { ProductPrice } from './product-price';
import { useHomeSlideshow } from '@/hooks/use-home-slideshow';
import type { Product } from '@/lib/amour';
import hero from '@/assets/amour-couple.jpg.asset.json';
import cristobalPhoto from '@/assets/home/cristobal-home.asset.json';

const cristobalAccords = ['Ambré', 'Boisé', 'Épicé chaud', 'Aromatique', 'Vanillé', 'Épicé frais', 'Poudré', 'Tabac', 'Herbacé', 'Lavande'];

export function HomeShowcase({ products }: { products: Product[] }) {
  const sense = products.find(product => product.slug === 'sense-laverne' && !product.is_demo);
  const cristobal = products.find(product => product.name.toLowerCase().includes('cristobal'));
  const slides = ['Le couple AMOUR', ...(sense ? ['Sense by Laverne'] : []), 'Cristobal Pour Homme'];
  const { index, playing, select, toggle } = useHomeSlideshow(slides.length);
  const showSense = index === 1 && sense;
  const showCristobal = index === slides.length - 1;
  return <section className={`hero home-showcase ${showSense ? 'showcase-sense' : ''} ${showCristobal ? 'showcase-cristobal' : ''} ${playing ? '' : 'showcase-paused'}`} aria-label="À la une AMOUR" aria-roledescription="carrousel">
    <div key={index} className="showcase-slide">
      {showSense ? <>
        <div className="showcase-composition"><SensePresentation embedded motionPaused={!playing} /></div>
        <div className="hero-content showcase-copy"><span className="eyebrow">LA SÉLECTION AMOUR · LAVERNE</span><h1>AMOUR</h1><h2>Sense.<br/><em>À fleur de peau.</em></h2><p>Un parfum à découvrir, note après note.<br/>Cassis, mandarine, jasmin…<br/>Entrez dans son univers olfactif.</p><ProductPrice product={sense}/><Button asChild className="editorial-button"><Link to="/parfums/$slug" params={{slug:sense.slug}}>Découvrir Sense <ArrowRight size={15}/></Link></Button></div>
      </> : showCristobal ? <>
        <div className="cristobal-composition" aria-label="Les accords de Cristobal Pour Homme">
          <span className="cristobal-backdrop" aria-hidden="true">Cristobal</span>
          <img src={cristobalPhoto.url} alt="Cristobal Pour Homme de Balenciaga — votre photo du flacon vert" width={582} height={727} fetchPriority="low"/>
          {cristobalAccords.map((accord, position) => <span key={accord} className={`cristobal-accord accord-${position}`} style={{animationDelay:`${position * .1}s`}}>{accord}</span>)}
        </div>
        <div className="hero-content showcase-copy"><span className="eyebrow">LA SÉLECTION AMOUR · BALENCIAGA</span><h1>AMOUR</h1><h2>Cristobal.<br/><em>Pour Homme.</em></h2><p>Une composition d’accords ambrés et boisés,<br/>entre épices, vanille et lavande.</p>{cristobal && !cristobal.is_demo && <ProductPrice product={cristobal}/>}<Button asChild className="editorial-button">{cristobal ? <Link to="/parfums/$slug" params={{slug:cristobal.slug}}>Découvrir Cristobal <ArrowRight size={15}/></Link> : <Link to="/produits">Découvrir la collection <ArrowRight size={15}/></Link>}</Button><span className="showcase-caption">LES ACCORDS OLFACTIFS</span></div>
      </> : <>
        <img className="hero-image" src={hero.url} alt="Un couple tendrement enlacé, souriant — photographie noir et blanc" width={736} height={916} fetchPriority="high" />
        <div className="hero-content"><span className="eyebrow">UNE SIGNATURE. UNE ÉMOTION.</span><h1>AMOUR</h1><h2>Le parfum de<br/><em>votre histoire.</em></h2><p>Il y a des parfums que l’on porte.<br/>Et ceux qui font partie de nous.<br/>Trouvez celui qui vous ressemble.</p><Button asChild className="editorial-button"><Link to="/produits">Découvrir nos parfums <ArrowRight size={15}/></Link></Button></div>
      </>}
    </div>
    <span className="hero-bottom">{showSense ? 'LES NOTES, EN APESANTEUR.' : showCristobal ? 'UN UNIVERS AMBRÉ ET BOISÉ.' : 'L’ÉLÉGANCE SE RESSENT. L’AMOUR SE PORTE.'}</span>
    <div className="showcase-controls">
      <button type="button" onClick={() => select(index - 1)} aria-label="Diapositive précédente"><ChevronLeft size={17}/></button>
      <div className="showcase-dots">{slides.map((name, position) => <button key={name} type="button" aria-label={`Afficher ${name}`} aria-current={index === position ? 'true' : undefined} onClick={() => select(position)}><span className={index === position ? 'current' : ''}/></button>)}</div>
      <span className="showcase-counter">0{index + 1} / 0{slides.length}</span>
      <button type="button" onClick={() => select(index + 1)} aria-label="Diapositive suivante"><ChevronRight size={17}/></button>
      <button type="button" onClick={toggle} aria-label={playing ? 'Mettre le défilement en pause' : 'Reprendre le défilement'}>{playing ? <Pause size={15}/> : <Play size={15}/>}</button>
    </div>
  </section>;
}