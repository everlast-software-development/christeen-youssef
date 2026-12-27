'use client';

import React, { useMemo, type CSSProperties, type ElementType } from 'react';

export interface TextRevealProps {
  text: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  staggerDelay?: number;
  duration?: number;
  easing?: string;
  direction?: 'up' | 'down';
}

/**
 * Taller than 1em. The labels are sentence case, and a 1em box cuts the tail off
 * every g, p and y.
 */
const LINE = 1.4;

/**
 * Per-character cascade reveal.
 *
 * Each glyph carries a copy of itself one line below via text-shadow, inside a
 * one-line clipping box — so translating up by a line swaps the character for
 * its duplicate with no extra DOM text.
 *
 * Driven by a `--cascade` custom property rather than internal hover state, so
 * a parent can trigger it with `group-hover:[--cascade:1]`. That matters here:
 * every button using this has non-text areas (an arrow badge, a hamburger) and
 * hovering those should still play the effect.
 *
 * Held still in forced colours, where there is no text-shadow and the letters
 * would leave with nothing coming in behind them.
 */
export const TextReveal = React.memo(function TextReveal({
  text,
  as: Component = 'span',
  className = '',
  style,
  staggerDelay = 14,
  duration = 340,
  easing = 'cubic-bezier(0.22, 1, 0.36, 1)',
  direction = 'up',
}: TextRevealProps) {
  const chars = useMemo(() => {
    // Segmenter keeps grapheme clusters (accents, emoji) intact.
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (s) => s.segment);
    }
    return [...text];
  }, [text]);

  const sign = direction === 'up' ? 1 : -1;

  return (
    <Component
      className={`relative inline-flex overflow-hidden ${className}`.trim()}
      style={{ height: `${LINE}em`, lineHeight: LINE, ...style }}
    >
      <span className="sr-only">{text}</span>

      {chars.map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block forced-colors:transform-none!"
          style={{
            textShadow: `0 ${sign * LINE}em currentColor`,
            transition: `transform ${duration}ms ${easing} ${i * staggerDelay}ms`,
            transform: `translateY(calc(var(--cascade, 0) * ${-sign * LINE}em))`,
          }}
        >
          {char === ' ' ? ' ' : char}
        </span>
      ))}
    </Component>
  );
});

TextReveal.displayName = 'TextReveal';
