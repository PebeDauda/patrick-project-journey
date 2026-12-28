// Hjernens tre former, én pr. ord: folderne følger hinanden, vokser fra midten eller forgrener sig.
import * as THREE from "three";

/** Træet: 1, 2, 4, 8 og resten af folderne, gren for gren. xy er plads, z er drejning, w er størrelse. */
function tree(count: number) {
  const spots: THREE.Vector4[] = [], parent: number[] = [];
  const rows = [1, 2, 4, 8, count - 15], heights = [-0.43, -0.24, -0.03, 0.19, 0.4], widths = [0, 0.13, 0.27, 0.4, 0.47], sizes = [0.2, 0.17, 0.14, 0.115, 0.095];
  let first = 0, before = 0;
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * widths[row];
      const y = heights[row] - (row ? Math.pow(Math.abs(x) / 0.5, 2) * 0.13 * row * 0.5 : 0) + (row === 4 && i % 2 ? 0.075 : 0);
      const from = row ? before + Math.min(rows[row - 1] - 1, Math.floor((i / n) * rows[row - 1])) : -1;
      const lean = from < 0 ? 0 : Math.atan2(x - spots[from].x, y - spots[from].y);
      spots.push(new THREE.Vector4(x, y, -lean + Math.PI / 2, sizes[row])); parent.push(from);
    }
    before = first; first += n;
  });
  return { spots, parent };
}

export const formGlsl = /* glsl */ `
  uniform float uMorph, uBlend; uniform vec3 uForm, uFrom;
  // Hvor meget af hver form folden er i lige nu. Folderne slipper lidt forskudt, når ordet skifter.
  vec3 formWeight(float i) { float late = fract(i * .618) * .35; return mix(uFrom, uForm, smoothstep(late, .65 + late, uBlend)); }
  // Banen, som folderne følger hinanden i.
  vec3 track(float a) { return vec3(.45 * cos(a), .27 * sin(a * 2.), .16 * sin(a)); }
  // xyz: plads. w: drejning. Størrelsen kommer ud i size.
  vec4 formAt(float i, float total, vec4 branch, float time, out float size) {
    vec3 w = formWeight(i);
    float a = 6.2832 * (i / total) - time * .42;
    vec3 on = track(a), next = track(a - .05);
    vec4 follow = vec4(on, atan(next.y - on.y, next.x - on.x));
    float r = .06 + .4 * sqrt(i / total), turn = i * 2.39996 + time * .12;
    vec4 grow = vec4(cos(turn) * r, sin(turn) * r, .1 - r * .35, turn);
    float sway = sin(time * .9 + branch.y * 5.) * .012 * (branch.y + .45) * 2.;
    vec4 split = vec4(branch.x + sway, branch.y, sin(i * 2.1) * .05, branch.z);
    size = w.x * .125 + w.y * (.075 + r * .26) * (1. + .07 * sin(time * 2.2 - r * 14.)) + w.z * branch.w;
    // Drejningen blandes som retning, så folderne tager den korte vej rundt.
    float lean = atan(dot(w, vec3(sin(follow.w), sin(grow.w), sin(split.w))), dot(w, vec3(cos(follow.w), cos(grow.w), cos(split.w))));
    float between = 1. - max(w.x, max(w.y, w.z));
    return vec4(follow.xyz * w.x + grow.xyz * w.y + split.xyz * w.z + vec3(0., 0., between * .3), lean);
  }`;

/** Lysende streger under formerne, tegnet som perler med et løbende glimt. */
export function formLines(count: number, shared: Record<string, THREE.IUniform>) {
  const { spots, parent } = tree(count), at: number[] = [], kind: number[] = [];
  for (let k = 0; k < 520; k++) { const a = (k / 520) * Math.PI * 2; at.push(0.45 * Math.cos(a), 0.27 * Math.sin(a * 2), 0.16 * Math.sin(a) - 0.02); kind.push(0, 1 - k / 520); }
  for (let arm = 0; arm < 5; arm++) for (let k = 0; k < 90; k++) { const t = k / 90, r = 0.04 + t * 0.47, a = arm * 1.2566 + t * 2.6; at.push(Math.cos(a) * r, Math.sin(a) * r, 0.08 - r * 0.35); kind.push(1, t); }
  spots.forEach((spot, i) => {
    if (parent[i] < 0) return;
    const from = spots[parent[i]];
    for (let k = 0; k < 26; k++) { const t = k / 26, bend = t * t * (3 - 2 * t); at.push(from.x + (spot.x - from.x) * bend, from.y + (spot.y - from.y) * t, -0.03); kind.push(2, (from.y + (spot.y - from.y) * t + 0.45) * 1.05); }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  geometry.setAttribute("aKind", new THREE.Float32BufferAttribute(kind, 2));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: shared,
    vertexShader: /* glsl */ `
      attribute vec2 aKind; uniform float uSize, uTime, uDpr, uDepth, uAlpha, uMorph, uBlend; uniform vec3 uForm, uFrom; varying float vA;
      void main() {
        vec3 lit = uFrom * (1. - smoothstep(0., .35, uBlend)) + uForm * smoothstep(.65, 1., uBlend);
        float own = aKind.x < .5 ? lit.x : aKind.x < 1.5 ? lit.y : lit.z, d = fract(uTime * .38) * 1.4 - aKind.y;
        float spark = d > 0. ? exp(-d * 6.) : exp(d * 50.);
        vA = own * uAlpha * smoothstep(.35 + aKind.y * .3, .65 + aKind.y * .3, uMorph) * (.3 + spark * .7);
        vec4 mv = modelViewMatrix * vec4(position * uSize, 1.);
        gl_PointSize = (2. + spark * 4.) * uDpr * uDepth / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .72, .74), vA * smoothstep(.5, .12, r)); }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = -1;
  return { points, branches: new Float32Array(spots.flatMap((s) => s.toArray())) };
}
