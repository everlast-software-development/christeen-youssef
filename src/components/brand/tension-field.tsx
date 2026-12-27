'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import { FRAGMENT, VERTEX } from '@/components/brand/tension-shader';

/**
 * Everything about the field that can move. A plain mutable object rather than
 * React state: GSAP writes to it on every frame of a scrub, and the renderer
 * reads it on every tick, so nothing here should ever cause a re-render.
 */
export type TensionState = {
  /** 0–1. How far the lines have parted around the figure. */
  part: number;
  /** 0–1. How wide the wound is. */
  open: number;
  /** 0–1. Inflammation: warmth around the wound's edge. */
  glow: number;
  /** 0–1. New fibres in the gap. */
  fibre: number;
  /** 0–1. 0 is disordered scar tissue, 1 is lines running true. */
  align: number;
  /** 0–1. Overall line strength. */
  alpha: number;
};

export const CALM: TensionState = {
  part: 0,
  open: 0,
  glow: 0,
  fibre: 0,
  align: 1,
  alpha: 1,
};

/** An ellipse, as fractions of the box: x and rx of its width, y and ry of its height. */
export type Figure = { x: number; y: number; rx: number; ry: number };

type TensionFieldProps = {
  className?: string;
  /** Hex. Pass the raw value of a brand token; WebGL cannot read CSS variables. */
  line?: string;
  accent?: string;
  /** Lines per canvas height. */
  density?: number;
  /** Stroke in CSS pixels. */
  weight?: number;
  figure?: Figure;
  /** The wound's extent, as fractions of the box, same convention as `figure`. */
  wound?: Figure;
  state?: RefObject<TensionState>;
  /** Lines lean away from the cursor. Fine pointers only. */
  interactive?: boolean;
};

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Above this the extra pixels are invisible in 1px lines and only cost heat. */
const MAX_DPR = 1.75;

/**
 * Seconds the lines go on drifting after the reader last did something. They ease
 * to a stop from there, all within five seconds of starting: movement nobody asked
 * for should not outlast that, and lines at rest cost nothing to draw.
 */
const DRIFT = 3;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Tension field shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

const UNIFORMS = [
  'uRes', 'uTime', 'uDensity', 'uWeight', 'uAlpha', 'uLine', 'uAccent',
  'uFigure', 'uPart', 'uPointer', 'uPress', 'uWound', 'uOpen', 'uGlow',
  'uFibre', 'uAlign',
] as const;

/**
 * The brand's signature: a live field of skin tension lines.
 *
 * Decorative throughout, so it is aria-hidden and every failure is silent —
 * without WebGL2 the canvas stays transparent and the section's own background
 * carries the layout. It draws only while on screen, in a visible tab, and when
 * something in the picture has changed. The lines drift for a few seconds, settle,
 * and stir again on a scroll or a pointer. Under reduced motion they hold still.
 */
export function TensionField({
  className,
  line = '#25122f',
  accent = '#e0507a',
  density = 30,
  weight = 0.9,
  figure = { x: 0.5, y: 0.5, rx: 0.2, ry: 0.3 },
  wound = { x: 0.5, y: 0.5, rx: 0.36, ry: 0.2 },
  state,
  interactive = false,
}: TensionFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Geometry and colour are read through a ref so a breakpoint change can hand
  // in a new figure without tearing the GL context down and rebuilding it.
  const props = { line, accent, density, weight, figure, wound };
  const propsRef = useRef(props);
  const renders = useRef(0);
  useEffect(() => {
    propsRef.current = props;
    renders.current += 1;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const reduced = prefersReducedMotion();
    const pointer = { x: 9, y: 9, press: 0 };

    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let uniforms: Partial<
      Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>
    > = {};
    let visible = false;
    let lost = false;
    let signature = '';
    // The drift has a clock of its own, so it can slow down and stop.
    let drift = 0;
    let pace = 0;
    let restAt = 0;
    const stir = () => {
      restAt = gsap.ticker.time + DRIFT;
    };

    const setup = () => {
      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      program = gl.createProgram();
      if (!vertex || !fragment || !program) return false;

      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      gl.useProgram(program);
      uniforms = Object.fromEntries(
        UNIFORMS.map((name) => [name, gl.getUniformLocation(program!, name)]),
      );

      // One oversized triangle covers the canvas with no seam down the diagonal.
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
      return true;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      signature = '';
    };

    const draw = (_time = 0, elapsed = 0) => {
      if (!program || lost || !visible) return;

      const live = state?.current ?? CALM;

      if (!reduced) {
        const seconds = Math.min(elapsed, 100) / 1000;
        const target = gsap.ticker.time < restAt ? 1 : 0;
        pace += (target - pace) * Math.min(1, seconds * 3);
        if (!target && pace < 0.01) pace = 0;
        drift += seconds * pace;
      }

      const next = [
        ...Object.values(live),
        canvas.width,
        canvas.height,
        renders.current,
        drift,
        pointer.x,
        pointer.y,
        pointer.press,
      ].join();
      if (next === signature) return;
      signature = next;

      const { width, height } = canvas;
      const dpr = height / Math.max(1, canvas.clientHeight);
      const aspect = width / height;
      const { figure: f, wound: w, density: n, weight: k } = propsRef.current;

      // CSS fractions (y down, x of width) to field units (y up, heights).
      const place = (box: Figure): [number, number, number, number] => [
        (box.x - 0.5) * aspect,
        0.5 - box.y,
        box.rx * aspect,
        box.ry,
      ];

      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uniforms.uRes!, width, height);
      gl.uniform1f(uniforms.uTime!, drift);
      gl.uniform1f(uniforms.uDensity!, n);
      gl.uniform1f(uniforms.uWeight!, k * dpr * 0.5);
      gl.uniform1f(uniforms.uAlpha!, live.alpha);
      gl.uniform3fv(uniforms.uLine!, rgb(propsRef.current.line));
      gl.uniform3fv(uniforms.uAccent!, rgb(propsRef.current.accent));
      gl.uniform4fv(uniforms.uFigure!, place(f));
      gl.uniform1f(uniforms.uPart!, live.part);
      gl.uniform2f(uniforms.uPointer!, pointer.x, pointer.y);
      gl.uniform1f(uniforms.uPress!, pointer.press);
      gl.uniform4fv(uniforms.uWound!, place(w));
      gl.uniform1f(uniforms.uOpen!, live.open);
      gl.uniform1f(uniforms.uGlow!, live.glow);
      gl.uniform1f(uniforms.uFibre!, live.fibre);
      gl.uniform1f(uniforms.uAlign!, live.align);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (!setup()) return;
    resize();

    const resizer = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizer.observe(canvas);

    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        signature = '';
        if (visible) stir();
      },
      { rootMargin: '10% 0px' },
    );
    watcher.observe(canvas);

    gsap.ticker.add(draw);
    if (!reduced) window.addEventListener('scroll', stir, { passive: true });

    // ---- Pointer ----
    let release: (() => void) | undefined;

    if (interactive && !reduced && window.matchMedia('(pointer: fine)').matches) {
      const x = gsap.quickTo(pointer, 'x', { duration: 0.7, ease: 'power3' });
      const y = gsap.quickTo(pointer, 'y', { duration: 0.7, ease: 'power3' });
      const press = gsap.quickTo(pointer, 'press', { duration: 0.9, ease: 'power2' });
      let inside = false;

      const move = (event: PointerEvent) => {
        if (!visible) return;
        const box = canvas.getBoundingClientRect();
        const within =
          event.clientX >= box.left && event.clientX <= box.right &&
          event.clientY >= box.top && event.clientY <= box.bottom;

        if (!within) {
          if (inside) press(0);
          inside = false;
          return;
        }

        stir();
        const px = (event.clientX - box.left - box.width / 2) / box.height;
        const py = 0.5 - (event.clientY - box.top) / box.height;

        // On entry, start from the cursor instead of flying in from wherever it
        // last left.
        if (!inside) {
          x(px, px);
          y(py, py);
          press(1);
          inside = true;
        } else {
          x(px);
          y(py);
        }
      };

      window.addEventListener('pointermove', move, { passive: true });
      release = () => {
        window.removeEventListener('pointermove', move);
        gsap.killTweensOf(pointer);
      };
    }

    // A phone reclaims GL contexts from background tabs; without this the field
    // comes back as a blank rectangle.
    const onLost = (event: Event) => {
      event.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = !setup();
      signature = '';
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener('scroll', stir);
      resizer.disconnect();
      watcher.disconnect();
      release?.();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [state, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 size-full', className)}
    />
  );
}
