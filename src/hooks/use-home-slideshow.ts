import { useEffect, useState } from 'react';

export function useHomeSlideshow(count: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPlaying(!preference.matches);
    const reduce = () => { if (preference.matches) setPlaying(false); };
    const visibility = () => setVisible(!document.hidden);
    preference.addEventListener('change', reduce);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      preference.removeEventListener('change', reduce);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    if (!playing || !visible || count < 2) return;
    const timer = window.setInterval(() => setIndex(value => (value + 1) % count), 5000);
    return () => window.clearInterval(timer);
  }, [playing, visible, count]);
  const select = (value: number) => { setIndex((value + count) % count); setPlaying(false); };
  return { index: index % Math.max(count, 1), playing, select, toggle: () => setPlaying(value => !value) };
}