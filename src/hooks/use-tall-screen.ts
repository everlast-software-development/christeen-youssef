'use client';

import { useSyncExternalStore } from 'react';

// Measured once per width. A phone's address bar changes the height of the window
// as you scroll, and a layout that switched on that would jump under the thumb.
let width = 0;
let height = 0;

function measure() {
  const root = document.documentElement;
  const mouse = window.matchMedia('(pointer: fine)').matches;
  if (mouse || root.clientWidth !== width) {
    width = root.clientWidth;
    height = root.clientHeight;
  }
  return height;
}

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

/** Whether the screen is at least this tall. `true` on the server. */
export function useTallScreen(min: number) {
  return useSyncExternalStore(
    subscribe,
    () => measure() >= min,
    () => true,
  );
}
