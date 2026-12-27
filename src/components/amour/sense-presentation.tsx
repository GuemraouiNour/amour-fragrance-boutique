import { useEffect, useRef, useState } from 'react';
import bottle from '@/assets/sense/bottle.asset.json';
import cassis from '@/assets/sense/cassis.png.asset.json';
import mandarine from '@/assets/sense/mandarine.png.asset.json';
import jasmin from '@/assets/sense/jasmin.png.asset.json';
import iris from '@/assets/sense/iris.png.asset.json';
import cachemire from '@/assets/sense/cachemire.png.asset.json';
import musc from '@/assets/sense/musc.png.asset.json';
import fleur from '@/assets/sense/fleur-oranger.png.asset.json';

const ingredients = [
  { name: 'Cassis', category: 'Note de tête', image: cassis, position: 'cassis' },
  { name: 'Mandarine', category: 'Note de tête', image: mandarine, position: 'mandarine' },
  { name: 'Jasmin', category: 'Note de cœur', image: jasmin, position: 'jasmin' },
  { name: 'Iris', category: 'Note de cœur', image: iris, position: 'iris' },
  { name: 'Cachemire', category: 'Note de cœur', image: cachemire, position: 'cachemire' },
  { name: 'Musc', category: 'Note de fond', image: musc, position: 'musc' },
  { name: 'Fleur d’oranger', category: 'Note de fond', image: fleur, position: 'fleur' },
] as const;

export function SensePresentation({ embedded = false, motionPaused = false }: { embedded?: boolean; motionPaused?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const element = stage.current;
    if (!element || embedded || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = Math.max(-18, Math.min(18, -element.getBoundingClientRect().top * .035));
        element.style.setProperty('--sense-parallax', `${offset}px`);
      });
    };
    if (!paused) window.addEventListener('scroll', update, { passive: true });
    else element.style.setProperty('--sense-parallax', '0px');
    return () => { window.removeEventListener('scroll', update); cancelAnimationFrame(frame); };
  }, [paused, embedded]);

  return <section className={`sense-art ${embedded ? 'sense-embedded' : ''} ${paused || motionPaused ? 'sense-paused' : ''}`} aria-label="L’univers olfactif de Sense by Laverne">
    {!embedded && <div className="sense-art-heading"><span>LAVERNE</span><p>Une histoire à fleur de peau.</p></div>}
    <div className="sense-stage" ref={stage}>
      <span className="sense-backdrop-word" aria-hidden="true">Sense</span>
      <div className="sense-orbit" aria-hidden="true" />
      <div className="sense-bottle-wrap"><img className="sense-bottle" src={bottle.url} alt="Sense by Laverne — flacon rose et pompon" width={1254} height={1254} fetchPriority={embedded ? 'low' : 'high'} /></div>
      {ingredients.map((ingredient, index) => <div className={`sense-ingredient sense-${ingredient.position}`} key={ingredient.name} style={{ animationDelay: `${index * -.65}s` }} tabIndex={0}>
        <img src={ingredient.image.url} alt="" width={372} height={500} />
        <span className="sense-note-name">{ingredient.name}</span>
        <span className="sense-note-category">{ingredient.category}</span>
      </div>)}
    </div>
    {!embedded && <div className="sense-art-footer"><span>LES NOTES, EN APESANTEUR</span><button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Animer la composition' : 'Mettre l’animation en pause'}</button></div>}
  </section>;
}