/**
 * A fingerprint, one ridge per item, grown outward from the core.
 *
 * Deterministic: the server and the client have to draw the same print, so the
 * irregularity comes from a seeded hash and never from Math.random.
 */
const POINTS = 96;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** `count` SVG path strings, core first, inside a `size` square. */
export function fingerprint(count: number, size = 600): string[] {
  const cx = size / 2;
  const cy = size * 0.48;
  const gap = (size * 0.425) / count;

  return Array.from({ length: count }, (_, i) => {
    const base = gap * (i + 0.8);
    const age = i / Math.max(1, count - 1);
    const core = age < 0.25;

    // Every ridge has one break. Near the core it can fall anywhere; further
    // out it stays in the lower half, off to one side or the other. Lining the
    // breaks up is what turns a fingerprint into a target.
    const side = (hash(i) - 0.5) * 2;
    const at = Math.PI / 2 + side * (core ? 2.2 : 1 - age * 0.45);
    const half = (core ? 0.14 : 0.14 + age * 0.3) / (1 + age);
    const from = at + half;
    const to = at + Math.PI * 2 - half;

    let d = '';
    for (let step = 0; step <= POINTS; step += 1) {
      const a = from + ((to - from) * step) / POINTS;
      const wobble =
        1 +
        0.035 * Math.sin(2 * a + 0.9 + i * 0.1) +
        0.018 * Math.sin(3 * a - i * 0.23) +
        0.006 * Math.sin(6 * a + i);
      const down = Math.max(0, Math.sin(a));
      const r = base * wobble;

      const x = cx + Math.cos(a) * r * (0.84 + 0.07 * down * age) + Math.sin(a) * base * 0.05;
      const y = cy + Math.sin(a) * r * (1.06 + 0.1 * down);
      d += `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }

    return d;
  });
}
