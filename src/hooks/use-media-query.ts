'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether a media query matches. `false` on the server and through hydration,
 * so write call sites with the small-screen case as the default.
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
