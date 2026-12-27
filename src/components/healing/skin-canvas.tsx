'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import { FRAGMENT, VERTEX } from './skin-shader';

/** Where the drawing sits in its box, in CSS pixels. */
export type SkinView = {
  /** Where the cut meets the surface. */
  x: number;
  y: number;
  /** One unit of tissue depth. The cut is 0.66 of it. */
  unit: number;
  /** Half the width of the open cut, in units. */
  reach: number;
  /** Where the tissue stops, so the loupe knows not to leave it. */
  bottom: number;
};

type SkinCanvasProps = {
  /** How far healing has got, 0 to 4. Read every frame, so mutate it freely. */
  progress: RefObject<{ stage: number }>;
  view: RefObject<SkinView>;
  /** Called once if this browser cannot draw it. */
  onUnavailable: () => void;
  className?: string;
};

const UNIFORMS = [
  'uRes', 'uUnit', 'uPen', 'uOrigin', 'uStage', 'uReach', 'uLoupe',
  'uInk', 'uInkSoft', 'uEosin', 'uDeep', 'uRose', 'uSoft', 'uMount',
] as const;

const STAIN: [(typeof UNIFORMS)[number], string][] = [
  ['uInk', '#25122f'],
  ['uInkSoft', '#46324f'],
  ['uEosin', '#e0507a'],
  ['uDeep', '#b02a58'],
  ['uRose', '#efb3c0'],
  ['uSoft', '#f9e4e8'],
  ['uMount', '#fcf9fb'],
];

const MAX_DPR = 2;
const MAX_PIXELS = 3_200_000;
const LOUPE = 96;

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * The shader is long enough to take a second or two to compile on Windows. Where
 * the browser can do that off the main thread, let it, and ask later.
 */
const parallelCompile = (gl: WebGL2RenderingContext) =>
  gl.getExtension('KHR_parallel_shader_compile');

/**
 * Draws the tissue. Nothing in the picture moves by itself, so a frame is only
 * drawn when the stage, the box or the loupe has changed: standing still costs
 * nothing.
 */
export function SkinCanvas({
  progress,
  view,
  onUnavailable,
  className,
}: SkinCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const unavailable = useRef(onUnavailable);
  useEffect(() => {
    unavailable.current = onUnavailable;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) {
      unavailable.current();
      return;
    }

    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let state: 'compiling' | 'ready' | 'lost' | 'failed' = 'compiling';
    let visible = false;
    let signature = '';
    let dpr = 1;
    // Lowered if this machine cannot keep up, and never raised again.
    let quality = 1;
    let late = 0;
    let drew = false;
    let lastTick = 0;
    // What a frame takes here when nothing is being drawn.
    let resting = 17;
    let parallel: ReturnType<typeof parallelCompile> = null;

    const compile = () => {
      state = 'compiling';
      // Asked for each time, because losing the context switches it off.
      parallel = parallelCompile(gl);
      program = gl.createProgram();
      if (!program) return;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
      ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
    };

    const link = () => {
      if (!program || gl.isContextLost()) return;
      if (
        parallel &&
        !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
      ) {
        return;
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        if (process.env.NODE_ENV !== 'production') {
          console.error('SkinCanvas:', gl.getProgramInfoLog(program));
        }
        state = 'failed';
        unavailable.current();
        return;
      }

      gl.useProgram(program);
      uniforms = Object.fromEntries(
        UNIFORMS.map((name) => [name, gl.getUniformLocation(program!, name)]),
      );
      for (const [name, hex] of STAIN) gl.uniform3fv(uniforms[name], rgb(hex));

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const position = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      state = 'ready';
      signature = '';
      // The first draw is the slow one. Spend it now, not mid-scroll.
      draw();
      canvas.dataset.ready = '';
    };

    const resize = () => {
      const area = Math.max(1, canvas.clientWidth * canvas.clientHeight);
      dpr =
        Math.min(
          window.devicePixelRatio || 1,
          MAX_DPR,
          Math.sqrt(MAX_PIXELS / area),
        ) * quality;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      signature = '';
    };

    const loupe = { x: 0, y: 0, r: 0 };

    const draw = () => {
      const { stage } = progress.current;
      const { x, y, unit, reach } = view.current;
      if (!unit) return false;

      const next = [stage, x, y, unit, reach, canvas.width, canvas.height, loupe.x, loupe.y, loupe.r]
        .map((value) => value.toFixed(3))
        .join();
      if (next === signature) return false;
      signature = next;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uUnit, unit * dpr);
      gl.uniform1f(uniforms.uPen, dpr);
      gl.uniform2f(uniforms.uOrigin, x * dpr, y * dpr);
      gl.uniform1f(uniforms.uStage, stage);
      gl.uniform1f(uniforms.uReach, reach);
      gl.uniform3f(uniforms.uLoupe, loupe.x * dpr, loupe.y * dpr, loupe.r * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    };

    const tick = () => {
      if (state === 'compiling') link();
      if (state !== 'ready' || !visible) {
        drew = false;
        return;
      }

      // Drawing is too much for this machine if frames come later while it draws
      // than while it rests. Only a frame that follows a drawn one says anything,
      // and a gap over 100ms is a pause rather than a slow frame.
      const now = performance.now();
      const gap = now - lastTick;
      lastTick = now;
      if (gap < 100) {
        if (!drew) resting += (gap - resting) * 0.1;
        else late = gap > Math.max(27, resting * 1.5) ? late + 1 : Math.max(0, late - 1);
      }
      if (late > 12 && quality > 0.5) {
        late = 0;
        quality = Math.max(0.5, quality * 0.8);
        resize();
      }

      drew = draw();
    };

    // Everything above the fold comes first.
    const idle: (run: () => void) => () => void =
      'requestIdleCallback' in window
        ? (run) => {
            const id = window.requestIdleCallback(run, { timeout: 2000 });
            return () => window.cancelIdleCallback(id);
          }
        : (run) => {
            const id = setTimeout(run, 600);
            return () => clearTimeout(id);
          };
    const cancelIdle = idle(() => {
      compile();
      resize();
      gsap.ticker.add(tick);
    });

    const resizer = new ResizeObserver(() => {
      resize();
      if (state === 'ready') draw();
    });
    resizer.observe(canvas);

    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: '15% 0px' },
    );
    watcher.observe(canvas);

    // ---- Loupe ----
    let release: (() => void) | undefined;

    if (window.matchMedia('(pointer: fine)').matches) {
      const x = gsap.quickTo(loupe, 'x', { duration: 0.35, ease: 'power3' });
      const y = gsap.quickTo(loupe, 'y', { duration: 0.35, ease: 'power3' });
      const r = gsap.quickTo(loupe, 'r', { duration: 0.5, ease: 'power3' });
      let over = false;

      const move = (event: PointerEvent) => {
        if (!visible) return;
        const box = canvas.getBoundingClientRect();
        const px = event.clientX - box.left;
        const py = event.clientY - box.top;
        const { y: surface, bottom } = view.current;
        const inside =
          event.pointerType !== 'touch' &&
          py > surface - 10 &&
          py < bottom &&
          px > 0 &&
          px < box.width;

        if (inside && !over) {
          // Open where the pointer is, rather than flying in from the last spot.
          x(px, px);
          y(py, py);
          r(LOUPE);
        } else if (inside) {
          x(px);
          y(py);
        } else if (over) {
          r(0);
        }
        over = inside;
      };
      const leave = () => {
        if (over) r(0);
        over = false;
      };

      window.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      release = () => {
        window.removeEventListener('pointermove', move);
        document.documentElement.removeEventListener('pointerleave', leave);
        gsap.killTweensOf(loupe);
      };
    }

    // Phones reclaim contexts from background tabs; without this the tissue
    // comes back as an empty box. If it is not given back, show the stills.
    let waiting: ReturnType<typeof setTimeout> | undefined;
    const onLost = (event: Event) => {
      event.preventDefault();
      state = 'lost';
      waiting = setTimeout(() => unavailable.current(), 6000);
    };
    const onRestored = () => {
      clearTimeout(waiting);
      compile();
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    return () => {
      cancelIdle();
      clearTimeout(waiting);
      gsap.ticker.remove(tick);
      resizer.disconnect();
      watcher.disconnect();
      release?.();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [progress, view]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-100',
        className,
      )}
    />
  );
}
