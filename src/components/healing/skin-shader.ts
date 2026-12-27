/**
 * A section through skin, the way it looks under a microscope, healing.
 *
 * One number drives it. `uStage` runs from 0 to 4 and every structure reads its
 * own part of that range, so the drawing can be scrubbed to any moment, in
 * either direction, and is always a complete picture:
 *
 *   0  intact skin
 *   1  the cut, sealed by a clot
 *   2  inflammation: vessels widen, white cells gather at the edges
 *   3  rebuilding: collagen laid down in no order, new skin crossing the gap
 *   4  remodelling: the collagen relaid level, the surface closed and flat
 *
 * Two sets of coordinates. `p` is the picture. `m` is the tissue: the same
 * point, with the gap taken out. Everything that was there before the cut is
 * drawn in `m`, which is why the two sides carry their fibres apart when it
 * opens and bring the same ones back when it closes.
 *
 * Drawn in contour lines and flat stain rather than photographic texture: it
 * has to belong to the same hand as the lines in the hero.
 */
export const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform vec2  uRes;
uniform float uUnit;     // device pixels in one unit of depth
uniform float uPen;      // device pixels in one CSS pixel, so lines keep their weight
uniform vec2  uOrigin;   // where the cut meets the surface, device pixels from top left
uniform float uStage;
uniform float uReach;    // half width of the cut at the surface, in units
uniform vec3  uLoupe;    // centre in device pixels from top left, and radius
uniform vec3  uInk, uInkSoft, uEosin, uDeep, uRose, uSoft, uMount;

out vec4 outColor;

// ---------------------------------------------------------------- noise
// Whole numbers in, 0 to 1 out. Integer arithmetic, because the usual fract()
// hash rounds differently from one call to the next and broke the fibres along
// the noise lattice.
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p));
  uint h = q.x * 374761393u + q.y * 668265263u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return float((h ^ (h >> 16)) & 0xffffffu) / 16777215.0;
}
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.0)); }

float noise(vec2 p) {
  // Not fract(): on a pixel that lands exactly on the lattice the two can round
  // to different cells, which shows as a dashed line down the picture.
  vec2 i = floor(p), f = p - i;
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float px;      // one device pixel, in units
float zoom;    // line weight: the pen, and heavier under the loupe

float fill(float d) { return 1.0 - smoothstep(-px * 0.7, px * 0.7, d); }

// A line at every integer of v, w pixels wide.
float contour(float v, float w) {
  float g = max(fwidth(v), 1e-5);
  float d = abs(fract(v - 0.5) - 0.5) / g;
  return (1.0 - smoothstep(w * 0.5 - 0.55, w * 0.5 + 0.55, d)) * (1.0 - smoothstep(0.24, 0.45, g));
}

void lay(inout vec4 c, vec3 rgb, float a) {
  c.rgb = mix(c.rgb, rgb, a);
  c.a = a + c.a * (1.0 - a);
}

float seg(float a, float b) { return smoothstep(a, b, uStage); }

// ---------------------------------------------------------------- the cut
// How wide it stands open. It pulls apart at once, then is drawn shut slowly.
float openness() {
  return seg(0.06, 0.55) * (1.0 - 0.10 * seg(1.6, 2.2)) * (1.0 - 0.36 * seg(2.2, 3.0)) * (1.0 - 0.38 * seg(3.05, 3.9));
}
const float DEPTH = 0.66;

// Half width at a given depth: steep sides and a round foot.
float gapAt(float y, float open) {
  float k = clamp(y / DEPTH, 0.0, 1.0);
  float shape = sqrt(max(1.0 - k * k, 0.0)) * (0.74 + 0.26 * exp(-k * 9.0)) * (1.0 - 0.18 * k);
  float ragged = 1.0 + 0.16 * (noise(vec2(y * 11.0, 2.0)) - 0.5) + 0.06 * (noise(vec2(y * 31.0, 5.0)) - 0.5);
  return uReach * open * shape * ragged * step(y, DEPTH);
}

// ---------------------------------------------------------------- landmarks
float relief(float x) {
  return 0.016 * (noise(vec2(x * 3.1, 9.0)) - 0.5) + 0.010 * (noise(vec2(x * 11.0, 4.0)) - 0.5);
}
// Underside of the epidermis. The pegs are what anchor it, and what a scar lacks.
float underside(float x) {
  float peg = 0.5 + 0.5 * sin(x * 19.0 + 3.4 * noise(vec2(x * 2.3, 1.0)));
  return 0.082 + 0.062 * pow(peg, 1.7) * (0.65 + 0.7 * noise(vec2(x * 1.9, 6.0)));
}

const int VESSELS = 8;
vec3 vessel(int i) {
  if (i == 0) return vec3(-0.62, 0.50, 0.040);
  if (i == 1) return vec3( 0.70, 0.40, 0.034);
  if (i == 2) return vec3( 0.52, 0.72, 0.046);
  if (i == 3) return vec3(-1.18, 0.66, 0.044);
  if (i == 4) return vec3( 1.42, 0.60, 0.050);
  if (i == 5) return vec3(-1.86, 0.44, 0.036);
  if (i == 6) return vec3( 2.12, 0.42, 0.036);
  return vec3(-0.24, 0.93, 0.042);
}
// Clamped down while it bleeds, wide open through inflammation, then back. The
// further a vessel is from the cut, the less it answers.
float calibre() {
  return 1.0 - 0.42 * seg(0.2, 0.8) + 1.05 * seg(1.05, 1.8) - 0.63 * seg(2.5, 3.6);
}
float bore(vec3 v) {
  return v.z * mix(1.0, calibre(), 1.0 - 0.6 * smoothstep(0.6, 1.8, abs(v.x)));
}

// Cells mirrored from the two sides meet down the middle of the cut. Any that
// would be sliced by that line is left out: x is which side, y where the line is.
vec2 seam = vec2(1.0, -1e3);

// Little round cells, on a jittered grid. want is the chance of one being there,
// and lobes pulls each one apart into two, from 0 to 1.
float cells(vec2 q, float size, float want, float r, float lobes) {
  vec2 g = q / size, id = floor(g);
  float a = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 c = id + vec2(i, j);
    vec2 h = hash2(c + 13.0);
    float grown = smoothstep(0.0, 0.14, want - h.x * 0.98);
    if (grown < 0.3) continue;
    vec2 at = (c + 0.18 + 0.64 * vec2(h.y, hash(c + 5.0))) * size;
    vec2 d = q - at;
    float turn = h.y * 6.283;
    vec2 e = vec2(cos(turn), sin(turn)) * r * 0.62 * lobes * grown;
    float s = min(length(d - e), length(d + e)) - r * (1.0 - 0.28 * lobes) * grown;
    // Tested here rather than skipped above: a second way out of the loop makes
    // the whole drawing half as slow again.
    a = max(a, fill(s) * step(seam.y + r, at.x * seam.x));
  }
  return a;
}

// ---------------------------------------------------------------- fibres
// Collagen that was always there: long level bundles, each a broken stroke.
// Returns the line in x and a nucleus lying along it in y.
vec2 bundles(vec2 m) {
  float y = m.y;
  y += 0.070 * (noise(vec2(m.x * 1.3, m.y * 1.6)) - 0.5);
  y += 0.026 * sin(m.x * 7.0 + m.y * 9.0 + 4.0 * noise(vec2(m.x * 0.9, m.y * 2.0)));
  float clear = 1.0;
  for (int i = 0; i < VESSELS; i++) {
    vec3 v = vessel(i);
    float r = bore(v) + 0.014;
    vec2 d = m - v.xy;
    float dd = dot(d, d);
    y -= d.y * r * r / max(dd, r * r);
    clear *= smoothstep(r, r * 1.22, sqrt(dd));
  }
  float v = y * mix(40.0, 30.0, smoothstep(0.1, 0.5, m.y));
  float id = floor(v + 0.5);
  float stroke = noise(vec2(m.x * 2.6 + id * 17.3, id * 3.7));
  float heavy = smoothstep(0.30, 0.78, stroke);
  float line = contour(v, (0.7 + 2.3 * heavy) * zoom) * mix(0.35, 1.0, heavy) * clear;

  // A fibroblast now and then, squeezed flat between two fibres.
  float row = floor(v);
  float along = m.x * 7.0 + hash(vec2(row, 3.0)) * 9.0;
  float cell = floor(along);
  float there = step(hash(vec2(cell, row)), 0.20);
  vec2 n = vec2((fract(along) - 0.5) / 7.0, (fract(v) - 0.5) / 34.0);
  float nucleus = fill(length(n * vec2(0.34, 1.0)) - 0.0052) * there * clear;
  return vec2(line, nucleus);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  px = 1.0 / uUnit;
  zoom = uPen;

  float ring = length(frag - uLoupe.xy) - uLoupe.z;
  if (uLoupe.z > 1.0 && ring < 0.0) {
    frag = uLoupe.xy + (frag - uLoupe.xy) / 2.1;
    px /= 2.1;
    zoom = uPen * 1.55;
  }

  vec2 p = (frag - uOrigin) / uUnit;
  float open = openness();
  float side = p.x < 0.0 ? -1.0 : 1.0;
  float ax = abs(p.x);

  // Take the gap out. The pull is strongest at the lip and lets go with distance.
  float gap = gapAt(max(p.y, 0.0), open);
  float beyond = max(ax - gap, 0.0);
  float mouth = gapAt(0.0, open);
  // Right at the wall the tissue has moved by exactly the width of the gap.
  // Further off it has moved as one mass, and less with depth, so nothing
  // shears at the level where the cut stops.
  float mass = uReach * open * 0.62 * (1.0 - smoothstep(0.10, 1.35, p.y));
  float moved = mix(gap, mass, smoothstep(0.0, 0.55, beyond)) * exp(-beyond / 1.5);
  vec2 m = vec2(side * max(ax - moved, 0.0), p.y);

  // The lips stand up a little when the cut is fresh, swell when it is inflamed,
  // and roll over into the gap.
  float lip = exp(-beyond * 5.5) * open;
  float swell = seg(1.1, 1.9) * (1.0 - seg(2.6, 3.4));
  float roll = 0.050 * exp(-beyond * 26.0) * min(open * 3.0, 1.0) * (1.0 - 0.72 * seg(3.1, 3.9));
  float top = relief(m.x) - lip * (0.026 + 0.034 * swell) + roll;
  m.y = p.y - top * exp(-max(p.y, 0.0) * 5.0);

  float wall = ax - gap;                       // negative inside the cut

  vec4 c = vec4(uMount, 0.0);

  // ================================================================ old tissue
  float under = underside(m.x);
  float body = fill(-m.y);                     // below the surface
  // Once the gap is filled, the neighbours are drawn straight across underneath:
  // with the gap taken out they carry on level, which is what a scar is. Then the
  // filling is feathered into them, so its walls disappear.
  float mature = seg(3.05, 3.6);
  float bridge = seg(2.94, 3.0);
  float outside = mix(1.0, smoothstep(-px, px, wall), step(p.y, DEPTH) * smoothstep(0.0, px * 3.0, gap));
  float keep = mix(outside, 1.0, bridge);
  float sideX = side * (ax - moved);           // carries on into the gap from either side
  float depth = m.y;

  float inDermis = smoothstep(-px, px, depth - under);
  const vec3 STAIN = vec3(0.545, 0.365, 0.640);  // haematoxylin, let down
  float redness = swell * exp(-beyond * 1.5) * 0.9;

  // Ground stain. Paler just under the epidermis, where the weave is finer.
  vec3 ground = mix(uSoft, uRose, 0.35 + 0.45 * smoothstep(0.12, 0.75, depth) + 0.25 * (noise(m * vec2(2.0, 5.0)) - 0.5));
  ground = mix(ground, mix(uRose, uEosin, 0.45), redness * 0.62);
  lay(c, ground, body * keep * inDermis);

  vec2 weave = bundles(m);
  float papillary = smoothstep(0.0, 0.07, depth - under);
  vec3 thread = mix(uEosin, uDeep, 0.25 + 0.55 * redness);
  lay(c, thread, weave.x * body * keep * inDermis * papillary * 0.82);
  lay(c, uInkSoft, weave.y * body * outside * inDermis * papillary * 0.9);

  // Packed cells of every kind share one pass at the end. Each tissue only says
  // what its cells are like: calling cells() from each of them made the shader
  // take seconds to compile on Windows.
  vec2 at = vec2(0.0);
  vec4 kind = vec4(0.02, 0.9, 0.005, 0.0);   // spacing, chance, radius, how much shows
  vec3 stain = uInk;

  // Vessels: a wall, a clear lumen, and red cells in it. They never overlap, so
  // only the nearest is drawn.
  vec3 v = vessel(0);
  float number = 0.0, close = 1e3;
  for (int i = 0; i < VESSELS; i++) {
    vec3 other = vessel(i);
    float far = length(m - other.xy) - other.z;
    if (far < close) { close = far; v = other; number = float(i); }
  }
  if (close < 0.14) {
    float r = bore(v);
    vec2 d = m - v.xy;
    d.x *= 0.86 + 0.18 * hash(vec2(number, 2.0));
    float s = length(d) - r * (1.0 + 0.10 * (noise(d * 30.0 + number * 9.0) - 0.5));
    lay(c, mix(uRose, uEosin, 0.35), fill(s - 0.013) * keep);
    lay(c, uMount, fill(s) * keep);
    lay(c, uDeep, (1.0 - smoothstep(0.7 * zoom, 0.7 * zoom + 1.0, abs(s - 0.013) / px)) * keep * 0.9);
    // Lining cells, flattened round the wall.
    float a = atan(d.y, d.x) * 1.4323 + number;
    float bead = length(vec2((fract(a) - 0.5) * 0.7 * (r + 0.006), s - 0.0065)) - 0.0046;
    lay(c, uInkSoft, fill(bead) * keep);
    at = d + number;
    kind = vec4(0.0165, min(0.35 + 0.55 * r / v.z, 0.92), 0.0068, fill(s + 0.007) * keep);
    stain = uDeep;
  }

  // ---- Epidermis ----
  float inEpi = body * (1.0 - inDermis) * keep;
  float thick = clamp(depth / max(under, 0.01), 0.0, 1.0);
  vec3 epi = mix(mix(uRose, STAIN, 0.32), mix(uRose, STAIN, 0.92), smoothstep(0.10, 0.95, thick));
  lay(c, epi, inEpi);
  vec2 q = vec2(sideX, depth);
  float basal = 1.0 - smoothstep(0.012, 0.022, under - depth);
  float nuclei = inEpi * smoothstep(0.24, 0.40, thick);
  if (nuclei > 0.0) {
    at = q;
    seam = vec2(side, -mouth);
    kind = vec4(0.0175, 0.92, mix(0.0042, 0.0052, thick), nuclei * 0.86);
    stain = uInk;
  }
  // The bottom row stands shoulder to shoulder.
  float rowx = sideX * 78.0;
  float post = length(vec2((fract(rowx) - 0.5) / 78.0, (under - depth - 0.0095) * 0.62)) - 0.0043;
  lay(c, uInk, fill(post) * inEpi * basal);

  // Dead outer layer, in loose sheets.
  float horn = (1.0 - smoothstep(0.016, 0.024, depth)) * body * keep;
  lay(c, mix(uSoft, uEosin, 0.42), horn);
  float sheets = contour((depth + 0.006 * noise(vec2(m.x * 9.0, 2.0))) * 150.0, 0.9 * zoom);
  lay(c, uDeep, sheets * horn * 0.55);
  float loose = step(depth, 0.0) * smoothstep(-0.020, 0.0, depth) * smoothstep(0.02, 0.06, beyond + 1.0 - step(0.0005, open)) * outside;
  float fl = contour((depth + 0.012 * noise(vec2(m.x * 6.0, 7.0))) * 110.0, 0.9 * zoom) * smoothstep(0.45, 0.62, noise(vec2(m.x * 5.0, floor(depth * 110.0))));
  lay(c, uEosin, fl * loose * 0.75 * (1.0 - lip));

  // ================================================================ in the cut
  if (gap > 0.0005 && p.y < DEPTH + 0.02) {
    float feather = mix(px, 0.032, mature);
    float within = p.y < DEPTH ? 1.0 - smoothstep(-feather, px, wall) : 0.0;
    float across = ax / max(mouth, 1e-4);      // 0 in the middle, 1 at the lip
    float lipTop = relief(0.0) - 0.030 * open - 0.035 * swell * open;

    // ---- Blood, then clot ----
    float rise = seg(0.22, 0.85);
    // It wells up level, then domes a little and stops at the edge of the lip.
    float level = mix(DEPTH, -0.12, rise) + 0.006 * sin(p.x * 26.0);
    float dome = 0.034 * (1.0 - pow(across, 2.5)) + 0.010 * (noise(vec2(p.x * 14.0, 6.0)) - 0.5) * (1.0 - across);
    float blood = within * smoothstep(-px, px, p.y - level) * smoothstep(-px, px, depth + dome) * (1.0 - bridge);

    // ---- New tissue, filling from the foot and the walls ----
    float grow = seg(1.70, 2.40);
    float front = mix(DEPTH + 0.12, 0.085, grow) - 0.60 * across * across * grow * (1.0 - grow)
                + 0.035 * (noise(vec2(p.x * 9.0, uStage * 0.6)) - 0.5);
    float fresh = within * smoothstep(-0.012, 0.012, p.y - front)
                * mix(1.0, smoothstep(-px, px, depth - underside(0.0)), bridge);

    vec3 clot = mix(uDeep, uInk, 0.10 + 0.22 * noise(p * vec2(9.0, 11.0)));
    lay(c, clot, blood);
    // Red cells caught in it, and the fibrin net that holds them.
    float loosened = blood * (1.0 - fresh);
    if (blood > 0.0) {
      at = p + 3.0;
      kind = vec4(0.021, 0.80, 0.0078, loosened * 0.55);
      stain = mix(uDeep, uEosin, 0.55);
    }
    float net = 0.0;
    for (int k = 0; k < 4; k++) {
      float t = 0.5 + float(k) * 0.79;
      vec2 u = vec2(cos(t), sin(t));
      float v = dot(p, u) * 21.0 + 2.6 * noise(p * 5.0 + float(k) * 11.0) + 0.7 * noise(p * 15.0 + float(k));
      float held = smoothstep(0.34, 0.62, noise(vec2(dot(p, vec2(-u.y, u.x)) * 5.0 + floor(v + 0.5) * 7.1, float(k) * 3.0)));
      net = max(net, contour(v, 0.95 * zoom) * held);
    }
    lay(c, uSoft, net * blood * seg(0.6, 1.05) * 0.66 * (1.0 - fresh));

    // ---- Granulation: the provisional weave, then the level one ----
    float order = seg(3.0, 3.9);
    vec3 bed = mix(mix(uSoft, uRose, 0.55), mix(uSoft, uRose, 0.72), order);
    bed = mix(bed, uEosin, 0.16 * (1.0 - order));
    lay(c, bed, fresh);
    float chaos = (noise(p * 7.0 + 11.0) - 0.5) * 0.42 + (noise(p * 16.0 + 4.0) - 0.5) * 0.15;
    float fv = (p.y + 0.018 * sin(p.x * 9.0) + chaos * (1.0 - order)) * mix(34.0, 52.0, order);
    float fid = floor(fv + 0.5);
    float fs = mix(1.0, smoothstep(0.2, 0.7, noise(vec2(p.x * 3.0 + fid * 9.1, fid))), order);
    lay(c, mix(uEosin, uDeep, 0.35), contour(fv, mix(1.5, 1.25, order) * zoom) * fs * fresh * mix(0.78, 0.7, order));

    // New vessels climb towards the surface, then most of them go.
    float loops = seg(2.0, 2.8) * (1.0 - seg(3.2, 3.85));
    float vx = (p.x + 0.030 * sin(p.y * 13.0 + 2.0) + 0.02 * (noise(vec2(p.y * 7.0, 3.0)) - 0.5)) * 13.0;
    float vid = floor(vx);
    float reachUp = mix(DEPTH, 0.15 + 0.12 * hash(vec2(vid, 8.0)), loops);
    float tube = abs(fract(vx) - 0.5) / 13.0 - 0.0085;
    float cap = length(vec2((fract(vx) - 0.5) / 13.0, min(p.y - reachUp - 0.0085, 0.0))) - 0.0085;
    float cv = p.y > reachUp + 0.0085 ? tube : cap;
    float climb = fresh * step(0.01, loops) * step(hash(vec2(vid, 4.0)), 0.72);
    lay(c, uEosin, fill(cv - 0.0035) * climb);
    lay(c, uMount, fill(cv) * climb * 0.9);
    float bloodline = fill(cv + 0.002) * climb;
    if (bloodline > 0.0) {
      at = p + 7.0;
      kind = vec4(0.0145, 0.75, 0.0056, bloodline);
      stain = uDeep;
    }

    // Builders, thick on the ground while there is work and few after.
    float crew = fresh * (0.55 * (1.0 - order) + 0.07);
    vec2 fq = vec2(p.x + chaos * 0.2, p.y);
    vec2 fg = fq / vec2(0.052, 0.026), fi = floor(fg);
    float fh = hash(fi + 40.0);
    vec2 fd = (fract(fg) - 0.5 - 0.3 * (hash2(fi + 9.0) - 0.5)) * vec2(0.052, 0.026);
    float ft = (hash(fi + 2.0) - 0.5) * 2.4 * (1.0 - order);
    fd = mat2(cos(ft), -sin(ft), sin(ft), cos(ft)) * fd;
    lay(c, uInkSoft, fill(length(fd * vec2(0.36, 1.0)) - 0.0046) * step(fh, crew) * fresh);

    // ---- New skin, creeping in from both lips under the scab ----
    // It starts from the surface of the lip and dips under the scab, then
    // levels out with its neighbours. It never grows pegs: a scar has none.
    // It sets off within a day or two and is slow to start.
    float cross = pow(seg(1.35, 2.72), 1.7);
    float edge = mix(1.05, -0.10, cross);
    float lead = across - edge;
    float shed = seg(2.46, 2.56);
    float dip = (1.0 - pow(across, 4.0)) * mix(0.062, 0.020, seg(2.6, 2.95)) * (1.0 - 0.9 * seg(3.0, 3.7));
    float full = underside(0.0);
    float tongue = mix(0.034, full, smoothstep(0.0, 0.7, lead)) * smoothstep(0.0, 0.12, lead);
    tongue = mix(tongue, full, seg(2.7, 3.2));
    float te = depth - dip;
    float grown = within * step(0.0, lead) * step(0.001, cross) * (1.0 - mature);
    float newEpi = grown * smoothstep(-px, px, te) * smoothstep(-px, px, tongue - te);
    // Anything above the new skin is gone once the scab has been shed.
    float above = within * (1.0 - smoothstep(-px, px, te));
    c = mix(c, vec4(uMount, 0.0), above * shed);
    kind.w *= 1.0 - above * shed;
    float nthick = clamp(te / max(tongue, 0.01), 0.0, 1.0);
    lay(c, mix(mix(uRose, STAIN, 0.32), mix(uRose, STAIN, 0.92), smoothstep(0.10, 0.95, nthick)), newEpi);
    float nnuclei = newEpi * smoothstep(0.012, 0.022, te);
    if (newEpi > 0.0 && mature < 0.5) {
      at = vec2(sideX, te);
      seam = vec2(side, -mouth);
      kind = vec4(0.0175, 0.92, mix(0.0042, 0.0052, nthick), nnuclei * 0.86);
      stain = uInk;
    }
    float npost = length(vec2((fract(sideX * 78.0) - 0.5) / 78.0, (tongue - te - 0.0095) * 0.62)) - 0.0043;
    lay(c, uInk, fill(npost) * newEpi);
    float nhorn = newEpi * (1.0 - smoothstep(0.016, 0.024, te)) * seg(2.75, 3.1);
    lay(c, mix(uSoft, uEosin, 0.42), nhorn);

    // ---- Scab: the top of the clot, dried, and later lifted off ----
    float dry = seg(1.25, 1.9);
    float lift = seg(2.52, 2.94);
    vec2 sp = p - vec2(0.05 * lift, -0.20 * lift * lift);
    float span = max(mouth * 1.10 + 0.012, 1e-4);
    float sa = sp.x / span;
    float hump = sqrt(max(1.0 - sa * sa * sa * sa, 0.0));
    float rough = noise(vec2(sp.x * 17.0, 3.0)) - 0.5 + 0.5 * (noise(vec2(sp.x * 43.0, 5.0)) - 0.5);
    float crustTop = lipTop + 0.020 - 0.046 * hump - 0.018 * rough * hump;
    float crustLow = lipTop + 0.020 + 0.088 * hump * (1.0 - 0.35 * sa * sa) + 0.020 * (noise(vec2(sp.x * 13.0, 8.0)) - 0.5);
    float crust = smoothstep(-px, px, sp.y - crustTop) * smoothstep(-px, px, crustLow - sp.y) * step(abs(sa), 1.0);
    crust *= dry * (1.0 - smoothstep(0.55, 1.0, lift));
    lay(c, mix(uDeep, uInk, 0.62 + 0.25 * noise(sp * 20.0)), crust);
    float cracks = contour(noise(sp * vec2(9.0, 22.0)) * 5.0, 1.0 * zoom);
    lay(c, uEosin, cracks * crust * 0.38);
    kind.w *= 1.0 - crust;
  }

  if (kind.w > 0.0) lay(c, stain, cells(at, kind.x, kind.y, kind.z, 0.0) * kind.w);
  seam = vec2(1.0, -1e3);

  // ================================================================ white cells
  // They leave the widened vessels, gather in the edges, and are cleared again.
  float call = seg(1.02, 1.95) * (1.0 - 0.97 * seg(2.25, 3.05));
  if (call > 0.0) {
    float reach = wall < 0.0 ? 1.0 : exp(-beyond * mix(9.0, 3.1, seg(1.1, 1.95)));
    float deepEnough = smoothstep(0.10, 0.20, p.y) * (1.0 - smoothstep(0.74, 0.95, p.y));
    float inClot = wall < 0.0 ? 0.55 : 1.0;
    float want = call * reach * deepEnough * inClot * 0.80;
    for (int i = 0; i < 3; i++) {
      vec3 v = vessel(i);
      float off = length(m - v.xy) - bore(v);
      want = max(want, call * 0.75 * exp(-max(off, 0.0) * 17.0) * smoothstep(0.0, 0.01, off - 0.012));
    }
    // Drift towards the cut as the stage goes on.
    vec2 drift = vec2(side * (1.0 - seg(1.0, 2.0)) * 0.10, 0.0);
    // The first to come have a lobed nucleus. By the end of the week they have
    // mostly been replaced by rounder, larger ones.
    float early = 1.0 - seg(1.40, 1.90);
    if (want > 0.04) lay(c, uInk, cells(p - drift, 0.0235, want, mix(0.0066, 0.0062, early), mix(0.22, 1.0, early)));
  }

  // ---------------------------------------------------------------- loupe rim
  if (uLoupe.z > 1.0) {
    float outer = abs(ring);
    if (ring < 0.0) { c.rgb = mix(uMount, c.rgb, c.a); c.a = 1.0; }
    lay(c, uInk, 1.0 - smoothstep(0.9 * uPen, 0.9 * uPen + 1.0, outer));
  }

  outColor = vec4(c.rgb * c.a, c.a);
}
`;
