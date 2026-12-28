// Ét lærred bag hele siden: hjernen, dens folder og det støv, der løber gennem alle kapitler.
// Én enhed er én CSS-pixel ved z = 0, så scenen kan ligge præcis oven på elementer i siden.
import * as THREE from "three";
import { formGlsl, formLines } from "./former";
import { LOGO_POSE, LOGO_SHARE, solidLogo } from "./logo3d";
import { orbitLogo, reliefFragment, reliefLight, reliefMap, reliefVertex } from "./relief";
import folds from "./folder.json";
import { arrive, beat, clamp, pinned, ramp } from "./tid";

const FOV = 40;
const DEEP = 0.508; // hjernens størrelse i forhold til kameraets afstand på stilbilledet (scripts/stillhjerne.mjs)
const WORD = 1.2; // så længe er ordet om at skifte (se playful-type.tsx), og så længe er hjernen om at skifte form
const STATES = 9; // 0 frit · 1 spørgsmål · 2 skitse · 3 rigtigt billede · 4 ring · 5, 6 og 7 frit · 8 logo
const JITTER = [16, 2.4, 0.9, 0, 5, 16, 16, 16, 0];
const ALPHA = [0.42, 1, 0.95, 1, 0.75, 0.42, 0.42, 0.42, 1];
const SHARE = [0.08, 1, 1, 1, 0.4, 0.08, 0.08, 0.08, 1]; // hvor stor en del af støvet der ses
const PALETTE = ["#edb2ba", "#d1808a", "#fff2df", "#e2a0ab", "#b783a6"].map((hex) => new THREE.Color(hex));

const openUp = /* glsl */ `
  vec3 openUp(vec2 c, vec3 rnd, float spread, float leave, float size) { float hold = mix(.25, 1., smoothstep(-.44, -.3, c.y)); spread *= hold; leave *= hold;
    vec2 out2 = c * (spread * (.55 + rnd.x * .75) + leave * (1.1 + rnd.x * 1.5));
    float z = spread * (rnd.y - .35) * .55 + leave * (.25 + rnd.y) * .7;
    return vec3(c + out2, z) * size;
  }`;

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Safari på iPhone overfører kun en del af et <img> til WebGL, så billedet tegnes først på et lærred. */
function texture(image: HTMLImageElement, renderer: THREE.WebGLRenderer) {
  const sheet = document.createElement("canvas");
  sheet.width = image.naturalWidth;
  sheet.height = image.naturalHeight;
  sheet.getContext("2d")?.drawImage(image, 0, 0);
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.NoColorSpace;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  return map;
}

type Pick = { x: number; y: number; r: number; g: number; b: number };

/** Punkter og farver fra et billede eller en tegning, jævnt fordelt over det synlige. */
function sample(width: number, height: number, count: number, paint: (ctx: CanvasRenderingContext2D) => void): Pick[] {
  const sheet = document.createElement("canvas");
  const scale = Math.min(1, 900 / Math.max(width, height));
  const w = (sheet.width = Math.max(1, Math.round(width * scale)));
  const h = (sheet.height = Math.max(1, Math.round(height * scale)));
  const ctx = sheet.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(scale, scale);
  paint(ctx);
  const data = ctx.getImageData(0, 0, w, h).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 120) filled++;
  const step = Math.sqrt(filled / count) || 1;
  const spots: Pick[] = [];
  for (let y = step / 2; y < h; y += step)
    for (let x = step / 2; x < w; x += step) {
      const i = (Math.floor(y) * w + Math.floor(x)) * 4;
      if (data[i + 3] > 120) spots.push({ x: x / scale - width / 2, y: height / 2 - y / scale, r: data[i], g: data[i + 1], b: data[i + 2] });
    }
  return spots;
}

export function mountFilm(host: HTMLElement, main: HTMLElement) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    return () => {};
  }
  const small = innerWidth < 760;
  const suffix = small ? "-lille" : "";
  const COUNT = small ? 6000 : 15000;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const find = (selector: string) => main.querySelector<HTMLElement>(selector);
  const at = { hero: find("[data-film=hero]"), process: find("[data-film=process]"), frame: find("[data-film=frame]"), vision: find("[data-film=vision]"), mind: find("[data-film=mind]"), logo: main.querySelector<HTMLImageElement>("[data-film=logo] img") };

  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  let dpr = Math.min(devicePixelRatio || 1, 2);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);
  const random = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  // ---------- Hjernen ----------
  const brain = new THREE.Group();
  brain.visible = false;
  const rig = new THREE.Group(); // hjernen og logoet om den, med fælles dybde
  rig.add(brain);
  scene.add(rig);
  const shared = { uSize: { value: 600 }, uSpread: { value: 0 }, uLeave: { value: 0 }, uTime: { value: 0 }, uAlpha: { value: 1 }, uDpr: { value: dpr }, uDepth: { value: 1000 }, uMorph: { value: 0 }, uForm: { value: new THREE.Vector3(1, 0, 0) }, uFrom: { value: new THREE.Vector3(1, 0, 0) }, uBlend: { value: 1 } };
  const whole = new THREE.ShaderMaterial({
    transparent: true, depthTest: true, depthWrite: true,
    uniforms: { ...shared, uMap: { value: null }, uRelief: { value: null }, uRise: { value: 1 }, uLight: { value: new THREE.Vector2(-0.5, 0.7) } },
    vertexShader: reliefVertex, fragmentShader: reliefFragment,
  });
  const base = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.992, small ? 130 : 220, small ? 130 : 220), whole);
  base.frustumCulled = false;
  brain.add(base);

  const plate = new THREE.InstancedBufferGeometry();
  // Et fint net pr. fold, så folderne buer præcis som den hele hjerne.
  const grid = new THREE.PlaneGeometry(1, 1, small ? 20 : 32, small ? 20 : 32).translate(0.5, 0.5, 0);
  plate.setAttribute("position", grid.getAttribute("position"));
  plate.setIndex(grid.getIndex());
  const centers = folds.map(([x0, y0, x1, y1]) => new THREE.Vector2((x0 + x1) / 2 - 0.5, 0.5 - (y0 + y1) / 2));
  const seeds = folds.map((_, i) => new THREE.Vector3(random(i + 100), random(i + 200), random(i + 300)));
  plate.setAttribute("aBox", new THREE.InstancedBufferAttribute(new Float32Array(folds.flatMap((f) => f.slice(0, 4))), 4));
  plate.setAttribute("aArt", new THREE.InstancedBufferAttribute(new Float32Array(folds.flatMap((f) => f.slice(4, 8))), 4));
  plate.setAttribute("aRnd", new THREE.InstancedBufferAttribute(new Float32Array(seeds.flatMap((s) => s.toArray())), 3));
  const forms = formLines(folds.length, shared);
  plate.setAttribute("aBranch", new THREE.InstancedBufferAttribute(forms.branches, 4));
  plate.setAttribute("aTurn", new THREE.InstancedBufferAttribute(new Float32Array(folds.map((_, i) => i)), 1));
  brain.add(forms.points);
  plate.instanceCount = folds.length;
  const pieces = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { ...shared, uMap: { value: null }, uRelief: whole.uniforms.uRelief, uRise: whole.uniforms.uRise, uLight: whole.uniforms.uLight },
    vertexShader: /* glsl */ `
      attribute vec4 aBox, aArt, aBranch; attribute vec3 aRnd; attribute float aTurn;
      uniform sampler2D uRelief; uniform float uSize, uSpread, uLeave, uTime, uRise;
      varying vec2 vUv, vHome; varying float vGlow, vSpin;
      ${openUp}
      ${formGlsl}
      void main() {
        vec2 c = vec2((aBox.x + aBox.z) * .5 - .5, .5 - (aBox.y + aBox.w) * .5) * vec2(1., .992);
        vec2 local = (position.xy - .5) * vec2(aBox.z - aBox.x, aBox.w - aBox.y) * vec2(1., .992);
        float open = uSpread + uLeave;
        float a = (aRnd.x - .5) * open * 1.1 + sin(uTime * .5 + aRnd.z * 6.3) * .05 * min(open * 3., 1.);
        float s = 1. + sin(uTime * 1.1 + aRnd.z * 6.3) * .006 * min((open + uMorph) * 3., 1.);
        local = mat2(cos(a), sin(a), -sin(a), cos(a)) * local * s;
        vec3 p = openUp(c, aRnd, uSpread, uLeave, uSize);
        p.xy += vec2(sin(uTime * .6 + aRnd.x * 20.), cos(uTime * .5 + aRnd.y * 20.)) * uSize * .012 * min(open * 3., 1.);
        float ry = (aRnd.y - .5) * open * 1.3;
        vec3 whole = p + vec3(local.x * cos(ry), local.y, local.x * sin(ry)) * uSize;
        // Hver fold flyver i sin egen bue til sin plads i ordets form.
        float late = dot(formWeight(aTurn), vec3(aRnd.x, aTurn / ${folds.length}., aBranch.y + .45));
        float m = smoothstep(late * .4, .6 + late * .4, uMorph), wide = aBox.z - aBox.x, tall = aBox.w - aBox.y, want;
        vec4 form = formAt(aTurn, ${folds.length}., aBranch, uTime, want);
        float grown = mix(1., want / max(wide, tall), smoothstep(0., .45, m)), spin = (form.w + (tall > wide ? 1.5708 : 0.)) * m;
        spin = mod(spin + 3.1416, 6.2832) - 3.1416;
        vec2 turned = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * local * grown;
        vec3 flight = mix(p, form.xyz * uSize, m); flight.z += sin(m * 3.1416) * uSize * (.12 + aRnd.y * .2);
        p = mix(whole, flight + vec3(turned, 0.) * uSize, step(.0001, m));
        vHome = vec2(mix(aBox.x, aBox.z, position.x), 1. - mix(aBox.w, aBox.y, position.y)); vSpin = spin + a;
        vec2 h = texture2D(uRelief, vHome).bg;
        p.z += mix(h.r * .34 + h.g * .055 - .12, h.g * .055 * grown, m) * uRise * uSize;
        vUv = vec2(mix(aArt.x, aArt.z, position.x), 1. - mix(aArt.w, aArt.y, position.y));
        vGlow = pow(max(0., sin(uTime * .7 + aRnd.z * 6.3)), 10.) * .5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uAlpha, uLeave, uMorph; varying vec2 vUv, vHome; varying float vGlow, vSpin;
      ${reliefLight}
      void main() {
        vec4 c = texture2D(uMap, vUv);
        if (c.a < .01) discard;
        float open = uLeave + uMorph;
        vec3 lit = reliefLight(c.rgb, vHome, (vHome - .5) * vec2(1., .992), vSpin, 1. - smoothstep(0., .25, open));
        gl_FragColor = vec4(lit + vec3(.2, .11, .12) * vGlow * min(open * 3., 1.), c.a * uAlpha * step(.0001, open) * (1. - smoothstep(.18, .46, uLeave)));
      }`,
  });
  const parts = new THREE.Mesh(plate, pieces);
  parts.frustumCulled = false;
  brain.add(parts);

  // Forbindelserne: tynde perlesnore mellem nabofolder med et glimt, der løber igennem.
  const links: [number, number][] = [];
  centers.forEach((a, i) => centers.map((b, j) => ({ j, d: a.distanceTo(b) })).filter((v) => v.j > i).sort((p, q) => p.d - q.d).slice(0, 2).forEach(({ j }) => links.push([i, j])));
  const BEADS = 64;
  const strand = { a: [] as number[], b: [] as number[], ra: [] as number[], rb: [] as number[], t: [] as number[] };
  links.forEach(([i, j], n) => { for (let k = 0; k < BEADS; k++) { strand.a.push(...centers[i].toArray()); strand.b.push(...centers[j].toArray()); strand.ra.push(...seeds[i].toArray()); strand.rb.push(...seeds[j].toArray()); strand.t.push(k / (BEADS - 1), random(n + 500), 0); } });
  const threads = new THREE.BufferGeometry();
  threads.setAttribute("position", new THREE.Float32BufferAttribute(strand.t, 3));
  ([["aA", strand.a, 2], ["aB", strand.b, 2], ["aRa", strand.ra, 3], ["aRb", strand.rb, 3]] as const).forEach(([name, list, size]) => threads.setAttribute(name, new THREE.Float32BufferAttribute(list, size)));
  const current = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: shared,
    vertexShader: /* glsl */ `
      attribute vec2 aA, aB; attribute vec3 aRa, aRb;
      uniform float uSize, uSpread, uLeave, uTime, uDpr, uDepth, uAlpha, uMorph; varying float vA;
      ${openUp}
      void main() {
        float t = position.x, seed = position.y;
        vec3 a = openUp(aA, aRa, uSpread, uLeave, uSize), b = openUp(aB, aRb, uSpread, uLeave, uSize);
        vec3 m = (a + b) * .5 + vec3(seed - .5, fract(seed * 7.) - .5, .1) * uSize * .22;
        vec3 p = mix(mix(a, m, t), mix(m, b, t), t);
        float head = fract(uTime * (.16 + seed * .12) + seed * 3.) * 1.5 - .15, d = head - t;
        float spark = d > 0. ? exp(-d * 9.) : exp(d * 60.);
        vA = (spark * .95 + .16 * min(uSpread * 3., 1.)) * uAlpha * (1. - smoothstep(.14, .42, uLeave)) * (1. - smoothstep(0., .2, uMorph));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = (1.4 + spark * 3.6) * uDpr * uDepth / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .9, .84), vA * smoothstep(.5, .12, r)); }`,
  });
  const signal = new THREE.Points(threads, current);
  signal.frustumCulled = false;
  brain.add(signal);

  // ---------- Støvet ----------
  const COLS = 125, ROWS = Math.ceil(COUNT / COLS);
  const spots = new Float32Array(COLS * ROWS * STATES * 4), tints = new Uint8Array(COLS * ROWS * STATES * 4);
  const spotMap = new THREE.DataTexture(spots, COLS, ROWS * STATES, THREE.RGBAFormat, THREE.FloatType);
  const tintMap = new THREE.DataTexture(tints, COLS, ROWS * STATES, THREE.RGBAFormat);
  const seedList = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) seedList.set([random(i + 0.5), random(i + 9000.5), random(i + 18000.5)], i * 3);
  const grains = new THREE.BufferGeometry();
  grains.setAttribute("position", new THREE.BufferAttribute(seedList, 3));
  const uniforms = {
    uSpots: { value: spotMap }, uTints: { value: tintMap }, uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 }, uTime: shared.uTime, uDpr: shared.uDpr, uDepth: shared.uDepth,
    uShiftA: { value: new THREE.Vector2() }, uShiftB: { value: new THREE.Vector2() }, uLookA: { value: new THREE.Vector4() }, uLookB: { value: new THREE.Vector4() }, uSwirl: { value: 130 },
  };
  const dust = new THREE.Points(grains, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms,
    vertexShader: /* glsl */ `
      precision highp sampler2D;
      uniform sampler2D uSpots, uTints; uniform int uFrom, uTo; uniform float uMix, uTime, uDpr, uDepth, uSwirl;
      uniform vec2 uShiftA, uShiftB; uniform vec4 uLookA, uLookB; // x: uro, y: styrke, z: andel, w: kornstørrelse
      out vec4 vTint;
      void main() {
        ivec2 cell = ivec2(gl_VertexID % ${COLS}, gl_VertexID / ${COLS});
        vec4 a = texelFetch(uSpots, cell + ivec2(0, uFrom * ${ROWS}), 0), b = texelFetch(uSpots, cell + ivec2(0, uTo * ${ROWS}), 0);
        vec3 s = position;
        float m = smoothstep(0., 1., clamp(uMix * 1.55 - s.x * .55, 0., 1.)), air = sin(m * 3.14159);
        vec3 p = mix(vec3(a.xy + uShiftA, a.z), vec3(b.xy + uShiftB, b.z), m);
        float turn = s.y * 6.283 + m * 3.6 + s.z * 2.;
        p += vec3(cos(turn), sin(turn) * .8, s.z * 1.6 - .5) * air * uSwirl * (.3 + s.z);
        vec4 look = mix(uLookA, uLookB, m);
        p += vec3(sin(uTime * (.25 + s.z * .3) + s.x * 40.), cos(uTime * (.22 + s.x * .3) + s.y * 40.), 0.) * look.x;
        vec4 tint = mix(texelFetch(uTints, cell + ivec2(0, uFrom * ${ROWS}), 0), texelFetch(uTints, cell + ivec2(0, uTo * ${ROWS}), 0), m);
        float seen = smoothstep(0., .04, look.z * 1.04 - s.y);
        vTint = vec4(tint.rgb, seen * mix(look.y, .85, air * .5));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_PointSize = mix(look.w, 1.8 + s.z * 1.6, air) * uDpr * uDepth / max(-mv.z, 40.);
        gl_Position = projectionMatrix * mv;
        if (seen <= 0.) gl_Position = vec4(9., 9., 9., 1.);
      }`,
    fragmentShader: `precision highp float; in vec4 vTint; out vec4 color; void main(){ float r = length(gl_PointCoord - .5); color = vec4(vTint.rgb, vTint.a * smoothstep(.5, .34, r)); }`,
  }));
  dust.frustumCulled = false;
  dust.renderOrder = -1;
  scene.add(dust);

  let w = 1, h = 1, depth = 1000, alive = true;
  const art: Record<string, HTMLImageElement> = {};
  const grain = new Array<number>(STATES).fill(2);

  function fill(state: number, spotsFor: (i: number) => [number, number, number], tint?: (i: number) => [number, number, number]) {
    const start = state * ROWS * COLS * 4;
    for (let i = 0; i < COUNT; i++) {
      const c = PALETTE[i % PALETTE.length];
      spots.set(spotsFor(i), start + i * 4);
      tints.set([...(tint?.(i) ?? [c.r * 255, c.g * 255, c.b * 255]), 255], start + i * 4);
    }
  }
  /** Fordeler støvet på udvalgte punkter. Er der flere korn end punkter, deles de om dem. */
  function onto(state: number, list: Pick[], colours: boolean) {
    if (!list.length) return;
    const order = list.map((_, i) => i).sort((a, b) => random(a + state) - random(b + state));
    const pick = (i: number) => list[order[i % order.length]];
    fill(state, (i) => [pick(i).x, pick(i).y, 0], colours ? (i) => [pick(i).r, pick(i).g, pick(i).b] : undefined);
  }
  const drawn = (state: number, width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void, colours: boolean) => {
    const list = sample(width, height, COUNT, paint);
    onto(state, list, colours);
  };
  function shapes() {
    const loose = () => (i: number): [number, number, number] => { const z = -700 + random(i + 3) * 900, k = (depth - z) / depth; return [(random(i + 1) - 0.5) * w * 1.15 * k, (random(i + 2) - 0.5) * h * 1.15 * k, z]; };
    [0, 5, 6, 7].forEach((s) => { fill(s, loose()); grain[s] = 2.4; });
    const box = at.frame?.getBoundingClientRect();
    if (box?.width) {
      const { width: bw, height: bh } = box;
      drawn(1, bw, bh, (c) => { c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 ${bh * 1.05}px "Journey Display", sans-serif`; c.fillText("?", bw / 2, bh * 0.54); }, false);
      drawn(2, bw, bh, (c) => sketch(c, bw, bh), false);
      const pin = Math.max(bw, bh);
      fill(4, (i) => { const a = random(i + 5) * 6.283, r = pin * (0.55 + (random(i + 6) ** 2) * 0.05); return [Math.cos(a) * r, Math.sin(a) * r * 0.34 + Math.cos(a) * r * 0.12, Math.sin(a) * -r * 0.5]; });
      grain[1] = grain[2] = small ? 2.2 : 2.6; grain[4] = 2.4;
      picture();
    }
    const logo = at.logo?.getBoundingClientRect();
    if (logo?.width && art.logo) {
      drawn(8, logo.width, logo.height, (c) => c.drawImage(art.logo, 0, 0, logo.width, logo.height), true);
      grain[8] = Math.sqrt((logo.width * logo.height * 0.5) / COUNT) * 1.3;
    }
    spotMap.needsUpdate = tintMap.needsUpdate = true;
  }
  /** Det rigtige skærmbillede, korn for korn. */
  function picture() {
    const box = at.frame?.getBoundingClientRect();
    if (!box?.width || !art.shot) return;
    drawn(3, box.width, box.height, (c) => c.drawImage(art.shot, 0, 0, box.width, box.height), true);
    grain[3] = Math.sqrt((box.width * box.height) / COUNT) * 1.45;
    spotMap.needsUpdate = tintMap.needsUpdate = true;
  }
  /** En side tegnet i hånden: let skæve streger, som i en skitsebog. */
  function sketch(c: CanvasRenderingContext2D, bw: number, bh: number) {
    c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = bw * 0.006;
    let n = 0;
    const line = (x0: number, y0: number, x1: number, y1: number) => { c.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24, o = Math.sin(t * 9 + n * 2.3) * bw * 0.0032; c.lineTo((x0 + (x1 - x0) * t) * bw + o, (y0 + (y1 - y0) * t) * bh + o * 0.8); } c.stroke(); n++; };
    const rect = (x0: number, y0: number, x1: number, y1: number) => { line(x0 - 0.006, y0, x1 + 0.008, y0 + 0.004); line(x1, y0 - 0.01, x1 - 0.003, y1 + 0.012); line(x1 + 0.006, y1, x0 - 0.008, y1 - 0.004); line(x0, y1 + 0.01, x0 + 0.002, y0 - 0.008); };
    rect(0.02, 0.03, 0.98, 0.97); line(0.02, 0.14, 0.98, 0.14); line(0.06, 0.085, 0.16, 0.085); [0.62, 0.72, 0.82].forEach((x) => line(x, 0.085, x + 0.06, 0.085));
    c.lineWidth = bw * 0.013; line(0.08, 0.3, 0.43, 0.295); line(0.08, 0.39, 0.36, 0.395); c.lineWidth = bw * 0.006;
    [0.5, 0.55, 0.6].forEach((y, i) => line(0.08, y, 0.42 - i * 0.04, y)); rect(0.08, 0.69, 0.25, 0.79); line(0.12, 0.74, 0.2, 0.74); line(0.2, 0.74, 0.185, 0.72); line(0.2, 0.74, 0.185, 0.76);
    rect(0.54, 0.24, 0.92, 0.82); line(0.54, 0.7, 0.67, 0.5); line(0.67, 0.5, 0.77, 0.66); line(0.77, 0.66, 0.83, 0.57); line(0.83, 0.57, 0.92, 0.7); c.beginPath(); c.ellipse(bw * 0.82, bh * 0.37, bw * 0.026, bw * 0.026, 0, 0, 6.3); c.stroke();
  }

  const resize = () => {
    w = host.clientWidth; h = host.clientHeight; depth = h / 2 / Math.tan((FOV * Math.PI) / 360);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.z = depth; camera.far = depth * 4; camera.updateProjectionMatrix();
    shared.uDpr.value = dpr; shared.uDepth.value = depth;
  };
  let reshape = 0;
  const watcher = new ResizeObserver(() => { resize(); clearTimeout(reshape); reshape = window.setTimeout(shapes, 120); });
  watcher.observe(host);
  resize();

  let shotId = "";
  async function shoot(id: string) {
    shotId = id;
    const image = await load(`/assets/sider/${id}-1.webp`).catch(() => null);
    if (!alive || !image || shotId !== id) return;
    art.shot = image; picture();
  }
  Promise.all([load(`/assets/hjerne/hel${suffix}.webp`), load(`/assets/hjerne/folder${suffix}.webp`), document.fonts?.load('600 80px "Journey Display"')]).then(([full, sheet]) => {
    if (!alive) return;
    whole.uniforms.uMap.value = texture(full, renderer); pieces.uniforms.uMap.value = texture(sheet, renderer); art.brain = full; whole.uniforms.uRelief.value = reliefMap(full);
    shapes();
  }).catch(() => {});
  // Hjernen og logoet om den vises først, når begge er klar. Så afløser de stilbilledet i ét og samme øjeblik.
  let begun = false, settled = !at.logo;
  let orbit: ReturnType<typeof orbitLogo> | null = null;
  let solid: ReturnType<typeof solidLogo> | null = null;
  if (at.logo) Promise.all([load("/assets/neurodevergents.webp"), load("/assets/neurodevergents-3d.webp")]).then(([image, still3d]) => {
    if (!alive) return;
    art.logo = still3d; shapes();
    const map = texture(image, renderer), relief = reliefMap(image, 1400, 254, 9, 3), ratio = image.naturalWidth / image.naturalHeight;
    solid = solidLogo(map, relief, ratio);
    solid.mesh.visible = false;
    scene.add(solid.mesh);
    settled = true;
    if (!at.hero) return;
    orbit = orbitLogo(map, relief, shared, ratio);
    orbit.ring.visible = false;
    rig.add(orbit.ring);
  }).catch(() => { settled = true; });

  // ---------- Berøring ----------
  let px = 0, py = 0, tx = 0, ty = 0, play = 0, morph = 0, word = -1;
  const move = (event: PointerEvent) => { if (event.pointerType !== "mouse") return; tx = event.clientX / w - 0.5; ty = event.clientY / h - 0.5; };
  addEventListener("pointermove", move, { passive: true });

  // ---------- Klippet ----------
  const middle = (box: DOMRect, target: THREE.Vector2) => target.set(box.left + box.width / 2 - w / 2, h / 2 - box.top - box.height / 2);
  const shift = Array.from({ length: STATES }, () => new THREE.Vector2());
  let assembled = false, turn = 0;
  let frame = 0, last = 0, slow = 0, seen = 0, heavy = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = last ? now - last : 0, delta = Math.min(gap / 1000, 0.1);
    last = now;
    // Under fem billeder i sekundet tolv gange i træk: maskinen kan ikke være med, så stilbilledet tager over.
    heavy = gap > 200 ? heavy + 1 : 0;
    if (heavy > 12) { main.dataset.udenFilm = ""; return stop(); }
    // Introen dækker det hele, så bag den tegnes scenen kun, til den er klar.
    if (begun && document.documentElement.classList.contains("launch-open")) return;
    // Kan maskinen ikke følge med, sænkes opløsningen et trin ad gangen.
    if (delta && ++seen > 40) { slow = slow * 0.95 + delta * 0.05; if (slow > 0.027 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; seen = 0; resize(); } }
    const calm = still.matches, rest = calm || main.dataset.motion === "paused";
    if (!rest) { shared.uTime.value += delta; px += (tx - px) * 0.05; py += (ty - py) * 0.05; }

    const hero = at.hero?.getBoundingClientRect(), mind = at.mind?.getBoundingClientRect(), vision = at.vision?.getBoundingClientRect();
    const process = at.process?.getBoundingClientRect(), stage = at.frame?.getBoundingClientRect(), logo = at.logo?.getBoundingClientRect();
    const id = at.process?.dataset.shot;
    if (id && id !== shotId) shoot(id);

    // Støvets plads på tidslinjen.
    let state = 0;
    if (process) {
      state = ramp(h - process.top, h * 0.15, h);
      if (process.top <= 0) { const b = beat(pinned(process, h)); state = 1 + b.step + b.morph; }
    }
    // Ved «Forbindelser» svæver støvet frit. Hjernen dér styres kun af ordet i overskriften, aldrig af scroll.
    const come = vision ? arrive(vision, h) : 1;
    if (come > 0) state = 7;
    // Mål selve billedet på hvert billede af filmen. Kornene skal ligge i ro på
    // billedets plan på begge sider af skiftet, også når man vender om.
    const closing = logo && logo.top < h * 1.05 && (!vision || vision.bottom < h * 0.4);
    const progress = closing ? ramp(h - logo.top, 0, Math.min(h * 0.42, logo.height + h * 0.16)) : 0;
    const ready = Boolean(art.logo && at.logo?.complete && at.logo.naturalWidth);
    assembled = ready && progress >= (assembled ? 0.94 : 0.995);
    if (closing && ready) state = 7 + clamp(progress / 0.94);
    // Med mindre bevægelse står støvet stille: kun spørgsmålet og skitsen vises, uden flugt imellem.
    if (calm) state = Math.round(state);
    const from = Math.min(Math.floor(state), STATES - 1), to = Math.min(from + 1, STATES - 1);
    if (stage) for (let i = 1; i <= 4; i++) middle(stage, shift[i]);
    if (logo) middle(logo, shift[8]);
    uniforms.uFrom.value = from; uniforms.uTo.value = to; uniforms.uMix.value = state - from;
    uniforms.uShiftA.value.copy(shift[from]); uniforms.uShiftB.value.copy(shift[to]);
    uniforms.uLookA.value.set(JITTER[from], ALPHA[from], SHARE[from], grain[from]); uniforms.uLookB.value.set(JITTER[to], ALPHA[to], SHARE[to], grain[to]);
    uniforms.uSwirl.value = calm ? 0 : Math.min(w, h) * 0.16;
    dust.visible = calm ? state === 1 || state === 2 : !assembled;

    // Hjernen: på forsiden åbner den sig, når man scroller videre. Senere samles den af støvet.
    // Tiden begynder først, når hjernen kan ses. Under introen venter den i sin første stilling.
    if (!rest && begun && !document.documentElement.classList.contains("launch-open")) play += delta;
    const front = hero && hero.bottom > -h * 0.6, box = front ? hero : mind;
    if (!box?.width) brain.visible = false;
    else {
      const size = Math.min(box.width, box.height), leave = front && !calm ? clamp((scrollY - h * 0.06) / (h * 0.95)) : 0;
      middle(box, brain.position as unknown as THREE.Vector2);
      brain.position.z = 0;
      const drift = calm ? 0 : ramp(play, 0.6, 4);
      brain.rotation.set(drift * (py * 0.16 + Math.sin(play * 0.45) * 0.07), drift * (px * 0.26 + Math.sin(play * 0.32) * 0.2), drift * Math.sin(play * 0.23) * 0.025);
      shared.uSize.value = size * (front ? (small ? 0.84 : 0.9) : 1) * (1 + drift * Math.sin(play * 0.27) * 0.015);
      whole.uniforms.uLight.value.set(-0.5 + px * 1.4 + drift * Math.sin(play * 0.4) * 0.35, 0.7 - py);
      // Ordet i overskriften bestemmer formen. Den skifter i samme øjeblik som ordet og bliver stående, til det næste kommer.
      const now = Number(at.vision?.querySelector<HTMLElement>("[data-index]")?.dataset.index ?? 0), middleY = box.top + box.height / 2, seen = !front && !calm && come > 0.6 && middleY > h * 0.15 && middleY < h * 0.95;
      const blend = shared.uBlend;
      if (now !== word) {
        shared.uFrom.value.copy(shared.uForm.value); shared.uForm.value.set(+(now === 0), +(now === 1), +(now === 2));
        blend.value = word < 0 || morph === 0 ? 1 : 0; word = now;
      }
      if (!rest) blend.value = clamp(blend.value + delta / WORD);
      if (!rest) morph = clamp(morph + (seen ? delta : -delta) / WORD);
      if (calm || front) morph = 0;
      shared.uMorph.value = morph;
      shared.uLeave.value = leave;
      shared.uAlpha.value = front ? 1 : come;
      brain.visible = Boolean(art.brain) && settled && leave < 1 && shared.uAlpha.value > 0.002 && box.bottom > -size && box.top < h + size;
    }
    // Hver skærm ser hjernen fra sin egen vinkel. De første sekunder bruger alle stilbilledets vinkel, så skiftet ikke kan ses.
    const same = front && brain.visible ? 1 - ramp(play, 0, 3.5) : 0;
    rig.scale.z = 1 + ((DEEP * depth) / shared.uSize.value - 1) * same;
    camera.position.x = brain.position.x * same; camera.position.y = brain.position.y * same;
    camera.projectionMatrix.elements[8] = (-2 * camera.position.x) / w; camera.projectionMatrix.elements[9] = (-2 * camera.position.y) / h;
    // Logoet kredser roligt om hjernen. Det dvæler foran, hvor det kan læses, og glider hurtigere bagom.
    if (orbit) {
      const { ring, own } = orbit, leave = shared.uLeave.value;
      ring.visible = Boolean(front) && brain.visible && leave < 0.4;
      if (ring.visible) {
        const t = ((calm ? 0 : play) / 17) * Math.PI * 2;
        own.uTurn.value = t - 0.74 * Math.sin(t);
        own.uRadius.value = 0.52 + leave * 0.5;
        own.uLight.value.copy(whole.uniforms.uLight.value);
        own.uShow.value = 1 - ramp(leave, 0.02, 0.32);
        ring.position.copy(brain.position);
        ring.position.y -= shared.uSize.value * 0.06;
        ring.rotation.set(0.2 + brain.rotation.x, brain.rotation.y * 0.4, -0.1 + (calm ? 0 : Math.sin(play * 0.19) * 0.05));
      }
    }
    // Logoet i bunden: støvet samler sig til billedet, og derfra drejer det rigtige 3D-logo roligt med musen.
    const live = Boolean(solid && logo?.width && ready && (assembled || calm) && logo.top < h && logo.bottom > 0);
    if (solid) {
      solid.mesh.visible = live;
      if (!live) turn = 0;
      else {
        if (!rest) turn += delta;
        const sway = calm ? 0 : ramp(turn, 0, 2.5);
        middle(logo!, solid.mesh.position as unknown as THREE.Vector2);
        solid.mesh.scale.setScalar(logo!.width * LOGO_SHARE);
        solid.mesh.rotation.set(LOGO_POSE.x + sway * (py * 0.3 + Math.sin(turn * 0.6) * 0.06), LOGO_POSE.y * Math.cos(sway * turn * 0.5) + sway * px * 0.32, 0);
        solid.own.uLight.value.set(-0.5 + sway * (px * 1.4 + Math.sin(turn * 0.4) * 0.35), 0.7 - sway * py);
        solid.own.uGlint.value = calm ? -1 : ((turn * 0.32) % 2.2) - 0.3;
      }
    }
    // Ét skift i samme frame. Rendererens clear fjerner også de sidste korn.
    renderer.render(scene, camera);
    if (!begun && art.brain && settled) { begun = true; main.dataset.film = "ready"; }
    const logoMode = !ready || calm || assembled ? (live ? "levende" : "samlet") : "stov";
    if (main.dataset.logo !== logoMode) main.dataset.logo = logoMode;
  };
  const run = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden) frame = requestAnimationFrame(tick); };
  document.addEventListener("visibilitychange", run);
  run();

  function stop() {
    if (!alive) return;
    alive = false; cancelAnimationFrame(frame); clearTimeout(reshape); watcher.disconnect();
    document.removeEventListener("visibilitychange", run); removeEventListener("pointermove", move);
    [whole.uniforms.uMap.value, whole.uniforms.uRelief.value, solid?.own.uMap.value, solid?.own.uRelief.value, pieces.uniforms.uMap.value, spotMap, tintMap].forEach((map) => map?.dispose());
    scene.traverse((item) => { const mesh = item as THREE.Mesh; mesh.geometry?.dispose(); (mesh.material as THREE.Material | undefined)?.dispose(); });
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); delete main.dataset.film; delete main.dataset.logo;
  }
  return stop;
}
