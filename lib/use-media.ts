'use client';

import { useEffect, useState } from 'react';

/**
 * Matches a media query, SSR-safe.
 *
 * Starts false on the server and on first client render so the markup matches, then corrects
 * in an effect — rendering the desktop branch during hydration and swapping is what causes the
 * flash of mismatched layout these components otherwise get.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** True on phones and tablets in portrait — where the builder needs its own layout. */
export const useIsNarrow = () => useMediaQuery('(max-width: 1023px)');

/**
 * True when the device has a precise pointer. Pointer-tilt is not just useless on touch, it
 * misfires: a tap registers as a move and leaves the card stuck at an angle.
 */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
