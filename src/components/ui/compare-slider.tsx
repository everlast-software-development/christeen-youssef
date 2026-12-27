'use client';

import Image, { type StaticImageData } from 'next/image';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { CLEAR_OF_HEADER } from '@/components/layout/clear-of-header';
import { usePageTransition } from '@/components/providers/page-transition';
import { PhotoTag } from '@/components/results/photo-tag';
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { cn } from '@/lib/utils';

type CompareSliderProps = {
  before: StaticImageData;
  after: StaticImageData;
  /** "Case 01". The caption, and the start of every accessible name. */
  label: string;
  /** What is in the picture, for the alt text: "Forehead, close up". */
  view?: string;
  /** Position in its row. Staggers neighbours that arrive together. */
  index?: number;
  /** Above the fold: fetched first, and hidden until its entrance. */
  priority?: boolean;
  sizes?: string;
  className?: string;
};

const MIDDLE = 50;
/** How far a finger travels before it is dragging rather than resting. */
const SLOP = 6;

const SHUT = 'ellipse(72% 0% at 50% 50%)';
const OPEN = 'ellipse(72% 72% at 50% 50%)';

const share = (at: number) =>
  `${Math.round(at)}% before, ${100 - Math.round(at)}% after`;

/**
 * Two pictures in one frame, and a seam between them that can be moved. Only for
 * photographs that share a pose: across any other two the seam joins nothing.
 * Those go in <PhotoPair>.
 *
 * The control is a real range input laid invisibly over the frame, so dragging,
 * clicking, arrow keys, Home and End, and the slider semantics all come from the
 * platform. Everything on screen follows one custom property, `--at`, written
 * straight to the frame: a drag should not re-render two images per pixel.
 */
export function CompareSlider({
  before,
  after,
  label,
  view,
  index = 0,
  priority = false,
  sizes = '(min-width: 1024px) 50vw, 100vw',
  className,
}: CompareSliderProps) {
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const position = useRef(MIDDLE);
  const settling = useRef<gsap.core.Tween | null>(null);
  const finger = useRef<{ x: number; y: number; dragging: boolean } | null>(null);

  const { phase } = usePageTransition();
  // Arriving through the curtain: let it open before anything moves.
  const [wait] = useState(() => (phase === 'idle' ? 0 : 0.45));

  const place = (at: number) => {
    const input = inputRef.current;
    if (!input) return;
    position.current = at;
    input.value = String(at);
    input.setAttribute('aria-valuetext', share(at));
    frameRef.current?.style.setProperty('--at', String(at));
  };

  /** The reader has it now, so the entrance stops wherever it had got to. */
  const take = (at: number) => {
    settling.current?.kill();
    place(at);
  };

  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      const frame = frameRef.current;
      if (!root || !frame || !contextSafe || prefersReducedMotion()) return;

      gsap.set(frame, { opacity: 1, clipPath: SHUT });
      place(100);

      // Opens on the before picture, then the seam comes in from the side. It
      // happens once, and is the only instruction most readers will need.
      const arrive = contextSafe(() => {
        const delay = wait + (index % 2) * 0.14;
        const seam = { at: 100 };

        gsap.to(frame, {
          clipPath: OPEN,
          duration: 1.35,
          delay,
          ease: 'power3.inOut',
          clearProps: 'clipPath',
        });
        settling.current = gsap.to(seam, {
          at: MIDDLE,
          duration: 1.7,
          delay: delay + 0.75,
          ease: 'power3.inOut',
          onUpdate: () => place(seam.at),
        });
      });

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            arrive();
          } else if (entry.boundingClientRect.bottom < 0) {
            // Already scrolled past. Nothing to perform.
            gsap.set(frame, { clearProps: 'clipPath' });
            place(MIDDLE);
          } else {
            return;
          }
          observer.disconnect();
        },
        { threshold: 0.2 },
      );
      observer.observe(root);

      return () => observer.disconnect();
    },
    { scope: rootRef },
  );

  // Fingers are followed here rather than by the range. Safari on iOS only moves
  // one when the touch starts on its thumb, which is a pixel wide, and Chrome
  // jumps to wherever a thumb lands, even one that is only scrolling past. A
  // vertical swipe belongs to the page: `touch-action` sends it there.
  const at = (clientX: number) => {
    const box = frameRef.current!.getBoundingClientRect();
    return gsap.utils.clamp(0, 100, ((clientX - box.left) / box.width) * 100);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    finger.current = { x: event.clientX, y: event.clientY, dragging: false };
  };

  const onPointerMove = (event: PointerEvent) => {
    const start = finger.current;
    if (!start || !event.isPrimary) return;

    if (!start.dragging) {
      const across = Math.abs(event.clientX - start.x);
      if (across < SLOP || across < Math.abs(event.clientY - start.y)) return;
      start.dragging = true;
    }
    take(at(event.clientX));
  };

  const onPointerUp = (event: PointerEvent) => {
    if (finger.current && !finger.current.dragging) take(at(event.clientX));
    finger.current = null;
  };

  const picture = {
    fill: true,
    sizes,
    placeholder: 'blur',
    preload: priority,
    draggable: false,
    className: 'object-cover',
  } as const;
  const subject = view ? `: ${view}` : '';

  return (
    <figure ref={rootRef} className={className}>
      <div
        ref={frameRef}
        data-frame
        data-intro={priority || undefined}
        style={{ '--at': MIDDLE } as CSSProperties}
        className={cn(
          // Square, because it trims the hairline the source files carry along
          // their top and bottom edges and almost nothing else.
          'group/compare relative isolate aspect-square overflow-hidden rounded-2xl bg-mount-deep select-none',
          'outline-offset-4 outline-eosin-deep in-data-[header-surface=dark]:outline-eosin-light has-[input:focus-visible]:outline-2',
          priority && 'motion-safe:opacity-0',
          // On paper there is no scrolling to it and no moving the seam.
          'print:opacity-100! print:[--at:50]! print:[clip-path:none]!',
        )}
      >
        <div className="absolute inset-0 z-10 [clip-path:inset(0_calc(100%-var(--at)*1%)_0_0)]">
          <Image {...picture} src={before} alt={`${label}, before treatment${subject}`} />
        </div>
        <Image {...picture} src={after} alt={`${label}, after treatment${subject}`} />

        {/* Each tag goes before the seam reaches it. */}
        <PhotoTag className="left-3 z-30 [opacity:calc((var(--at)-20)/12)] sm:left-4">
          Before
        </PhotoTag>
        <PhotoTag className="right-3 z-30 [opacity:calc((80-var(--at))/12)] sm:right-4">
          After
        </PhotoTag>

        {/* The seam, parting round a grip. Moved as a full-width layer so its
            position is a transform. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 [transform:translateX(calc(var(--at)*1%))]"
        >
          <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-mount outline outline-ink/20" />
          <svg
            viewBox="0 0 36 88"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute bottom-[9%] left-0 h-22 w-9 -translate-x-1/2"
          >
            <path
              d="M18 0C18.8 17 34 26 34 44S18.8 71 18 88C17.2 71 2 62 2 44S17.2 17 18 0Z"
              className="fill-mount stroke-ink/20"
              strokeWidth="1"
            />
            <path
              d="M13.5 39 8.5 44l5 5"
              className="stroke-ink transition-transform duration-500 ease-brand [stroke-width:1.75] group-hover/compare:-translate-x-0.5"
            />
            <path
              d="m22.5 39 5 5-5 5"
              className="stroke-ink transition-transform duration-500 ease-brand [stroke-width:1.75] group-hover/compare:translate-x-0.5"
            />
          </svg>
        </div>

        <input
          ref={inputRef}
          type="range"
          min={0}
          max={100}
          // Continuous under a pointer, and one per cent for an arrow key.
          step="any"
          defaultValue={MIDDLE}
          autoComplete="off"
          aria-label={`${label}: compare before and after`}
          aria-valuetext={share(MIDDLE)}
          onChange={(event) =>
            finger.current ? place(position.current) : take(Number(event.target.value))
          }
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (finger.current = null)}
          // A thumb of any real width would stop short of both edges.
          className={`${CLEAR_OF_HEADER} absolute inset-0 z-40 size-full cursor-ew-resize touch-pan-y touch-pinch-zoom appearance-none opacity-0 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none`}
        />
      </div>

      <figcaption className="mt-4 text-[1.0625rem]/[1.4] font-medium">
        {label}
      </figcaption>
    </figure>
  );
}
