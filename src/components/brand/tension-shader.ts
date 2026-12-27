/**
 * Skin tension lines, as a contour plot.
 *
 * Every line on screen is a level set of one scalar field, which is the whole
 * trick: bend the field and every line bends with it, always parallel, never
 * crossing. The field starts as "height up the canvas" (so the lines run
 * horizontally) and three things are allowed to push on it:
 *
 *   figure   a person standing in the flow; lines part around them
 *   pointer  the same, smaller, and it follows the cursor
 *   wound    a lens-shaped gap that opens along the middle and closes again
 *
 * Healing is not a cross-fade. Fibres first fill the gap in disorder, the gap
 * closes, and the disorder then relaxes until the lines run straight, which is
 * the order collagen actually does it in.
 */
export const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uDensity;
uniform float uWeight;
uniform float uAlpha;
uniform vec3  uLine;
uniform vec3  uAccent;
uniform vec4  uFigure;   // centre xy, radii xy, in canvas heights
uniform float uPart;
uniform vec2  uPointer;
uniform float uPress;
uniform vec4  uWound;    // centre xy, half length, half height
uniform float uOpen;
uniform float uGlow;
uniform float uFibre;
uniform float uAlign;

out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// Contour line at every integer of v, held at a constant pixel weight.
float contour(float v, float weight) {
  float g = max(fwidth(v), 1e-5);
  float d = abs(fract(v - 0.5) - 0.5) / g;
  float line = 1.0 - smoothstep(weight - 0.6, weight + 0.6, d);
  // Lines packed tighter than ~3px would alias into a solid block; let go first.
  return line * (1.0 - smoothstep(0.22, 0.42, g));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime;

  float drift =
      0.050 * sin(p.x * 1.7 + t * 0.13)
    + 0.022 * sin(p.x * 4.1 - p.y * 2.3 + t * 0.10 + 1.3)
    + 0.075 * (noise(p * 1.25 + vec2(t * 0.025, 0.0)) - 0.5);

  float y = p.y + drift;

  // ---- Figure: potential flow round an ellipse ----
  vec2 e = (p - uFigure.xy) / uFigure.zw;
  float er2 = dot(e, e);
  float baseline = uFigure.y + drift;
  y -= uPart * (p.y - uFigure.y) / max(er2, 1.0);
  float body = mix(1.0, smoothstep(0.98, 1.16, er2), uPart);

  // ---- Pointer: the same push, softened so it never pinches ----
  vec2 d = p - uPointer;
  y -= uPress * d.y * 0.012 / (dot(d, d) + 0.016);

  // ---- Wound ----
  vec2 w = p - uWound.xy;
  float reach = 1.0 - pow(abs(w.x) / uWound.z, 2.0);
  float along = clamp(reach, 0.0, 1.0);
  float ragged = 1.0 + 0.16 * (noise(vec2(w.x * 7.0, 3.0)) - 0.5);
  float H = uOpen * uWound.w * along * ragged;
  float ay = abs(w.y);
  float outside = smoothstep(-0.002, 0.002, ay - H);
  // The push on the tissue carries on a little past the tips of the gap. Ending
  // both at the same point puts a visible corner in every line above it.
  float soft = 0.5 * (reach + sqrt(reach * reach + 0.05));
  float push = uOpen * uWound.w * soft * ragged;
  float side = w.y / sqrt(w.y * w.y + 0.00012);
  y -= side * push * exp(-max(ay - H, 0.0) / (uWound.w * 0.85 + 0.0001));

  // Disorder left in the tissue: strongest at the seam, gone once realigned.
  float scar = exp(-pow(w.y / (uWound.w * 0.62 + 0.0001), 2.0))
             * smoothstep(0.0, 0.35, along) * (1.0 - uAlign);
  float chaos = (noise(p * 9.0) - 0.5) * 0.17 + (noise(p * 21.0 + 7.0) - 0.5) * 0.055;
  y += scar * chaos;

  float v = y * uDensity;
  float id = floor(v + 0.5);

  // Langer drew these as broken strokes rather than ruled lines.
  float stroke = noise(vec2(p.x * 2.1 + id * 17.3, id * 3.7));
  float ink = mix(0.38, 1.0, smoothstep(0.28, 0.62, stroke));

  float line = contour(v, uWeight) * ink * body * outside;

  // ---- New fibres, laid down in the gap in no particular direction ----
  float fv = (p.y * 0.8 + p.x * 0.35 * sin(p.x * 9.0) + chaos * 2.6) * uDensity * 1.35;
  float fibres = contour(fv, uWeight * 0.85) * (1.0 - outside) * uFibre * step(1e-4, H);

  // ---- Inflammation: warmth that spreads out from the edges ----
  float edge = max(ay - H, 0.0) + max(abs(w.x) - uWound.z, 0.0) * 1.4;
  float warmth = exp(-edge / (0.05 + 0.13 * uGlow)) * uGlow;
  warmth *= 0.80 + 0.20 * sin(t * 1.4) * uGlow;
  float bed = (1.0 - outside) * step(1e-4, H);
  float fill = clamp(warmth * 0.62 + bed * 0.55 * min(uGlow + 0.55, 1.0), 0.0, 0.92)
             * smoothstep(0.0, 0.02, uOpen + uGlow);

  float hot = clamp(warmth * 0.9 + scar * 0.75, 0.0, 1.0);
  vec3 lineColor = mix(uLine, uAccent, hot * 0.85);

  float lineA = line * uAlpha;
  vec3 col = uAccent * fill * 0.72;
  float a = fill * 0.72;

  col = mix(col, lineColor, lineA);
  a = a + lineA * (1.0 - a);
  float fa = fibres * 0.95;
  col = mix(col, uLine, fa);
  a = a + fa * (1.0 - a);

  // Premultiplied. The line mix above already carries colour at full strength.
  outColor = vec4(min(col, vec3(a)), a);
}
`;
