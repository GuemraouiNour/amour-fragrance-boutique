import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useHomeSlideshow } from '@/hooks/use-home-slideshow';

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });
describe('Accueil animé', () => {
  it('commence sur le couple puis avance exactement toutes les cinq secondes', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHomeSlideshow(3));
    expect(result.current.index).toBe(0);
    act(() => vi.advanceTimersByTime(4999));
    expect(result.current.index).toBe(0);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.index).toBe(1);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(2);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(0);
  });
  it('arrête le défilement après une sélection manuelle et permet de reprendre', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useHomeSlideshow(3));
    act(() => result.current.select(2));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.index).toBe(2);
    expect(result.current.playing).toBe(false);
    act(() => result.current.toggle());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(0);
  });
  it('ne démarre pas automatiquement quand les animations sont réduites', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches:true, media:'(prefers-reduced-motion: reduce)', onchange:null, addListener:vi.fn(), removeListener:vi.fn(), addEventListener:vi.fn(), removeEventListener:vi.fn(), dispatchEvent:vi.fn() });
    const { result } = renderHook(() => useHomeSlideshow(3));
    act(() => vi.advanceTimersByTime(15000));
    expect(result.current.index).toBe(0);
    expect(result.current.playing).toBe(false);
  });
});