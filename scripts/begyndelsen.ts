// Tegner filmen til «Begyndelsen» i menuen: en idé rammer hjernen. Bruges kun af scripts/begyndelsen.mjs, aldrig på selve siden.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { reliefMap } from "../app/film/relief";

const W = 1440, H = 900, MAP = 768;
const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const ramp = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const out3 = (t: number) => 1 - (1 - clamp(t)) ** 3;
const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const CREAM = new THREE.Color(1, 0.9, 0.74), ROSE = new THREE.Color(1, 0.16, 0.36);

const vertex = /* glsl */ `
  uniform sampler2D uRelief; varying vec2 vUv; varying vec3 vPos;
  void main() { vUv = uv; vec2 h = texture2D(uRelief, uv).rg; vPos = vec3(position.xy, h.r * .34 + h.g * .055 - .12);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vPos, 1.); }`;
const fragment = /* glsl */ `
  uniform sampler2D uMap, uRelief; uniform vec2 uLight, uHit; uniform vec3 uSpark; uniform float uSparkOn, uWave, uFront, uBase, uAlpha, uTime, uGlow;
  varying vec2 vUv; varying vec3 vPos;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  void main() {
    vec4 art = texture2D(uMap, vUv); if (art.a < .04) discard;
    vec3 color = pow(art.rgb, vec3(2.2)), cream = vec3(1., .9, .74), rose = vec3(1., .078, .258);
    float lum = dot(color, vec3(.2126, .7152, .0722)), px = 1. / ${MAP}.;
    vec2 here = texture2D(uRelief, vUv).rg, l = texture2D(uRelief, vUv - vec2(px, 0.)).rg, r = texture2D(uRelief, vUv + vec2(px, 0.)).rg, d = texture2D(uRelief, vUv - vec2(0., px)).rg, u = texture2D(uRelief, vUv + vec2(0., px)).rg;
    vec3 normal = normalize(vec3(vec2(l.r - r.r, d.r - u.r) * 27. + vec2(l.g - r.g, d.g - u.g) * 9.6, 1.)), light = normalize(vec3(uLight, .85));
    float dist = length(vPos.xy - uHit) + .1 * (noise(vPos.xy * 7.) - .5) + .035 * (noise(vPos.xy * 26.) - .5);
    float awake = 1. - smoothstep(uWave - .16, uWave, dist);
    vec3 lit = color * mix(.62, 1.12, smoothstep(-.15, .95, dot(normal, light)));
    lit += cream * pow(max(dot(normal, normalize(light + vec3(0., 0., 1.))), 0.), 46.) * .4 * smoothstep(.35, .8, here.g);
    lit *= mix(vec3(.75, .6, 1.1) * uBase, vec3(1.), awake);
    float furrow = (1. - smoothstep(.012, .05, lum)) * smoothstep(.12, .36, here.g + here.r * .4) * smoothstep(.2, .5, here.r);
    float front = exp(-pow((dist - uWave) / .045, 2.)) * uFront, tail = exp(-max(uWave - dist, 0.) * 7.) * step(dist, uWave) * uFront;
    lit += mix(rose, cream, front) * (furrow * (front * 1.7 + tail * .9) + front * .55 * color);
    // Tanker, der bliver ved med at løbe i furerne, når hjernen er vågen.
    float run = fract(dist * 1.6 - uTime * .28), pulse = smoothstep(.8, .97, run) * (1. - smoothstep(.97, 1., run));
    lit += mix(rose, cream, pulse * .6) * furrow * pulse * awake * uGlow;
    vec3 to = uSpark - vPos; float near = dot(to, to);
    lit += color * cream * max(dot(normal, normalize(to)), 0.) * uSparkOn / (.012 + near * 9.);
    gl_FragColor = vec4(lit, art.a * uAlpha);
  }`;

const image = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });

function dots(count: number) {
  const g = new THREE.BufferGeometry();
  const at = (n: string, size: number) => { const a = new THREE.BufferAttribute(new Float32Array(count * size), size); g.setAttribute(n, a); return a; };
  const position = at("position", 3), tint = at("tint", 3), look = at("look", 2); // look: størrelse, styrke
  const points = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 tint; attribute vec2 look; varying vec3 vTint; void main() { vTint = tint * look.y; vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = look.x * ${H}. / -p.z; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec3 vTint; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(1. - d, 0.), 2.2); gl_FragColor = vec4(vTint * a, a); }` }));
  points.frustumCulled = false;
  return { points, count, set(i: number, p: THREE.Vector3, c: THREE.Color, size: number, power: number) { position.setXYZ(i, p.x, p.y, p.z); tint.setXYZ(i, c.r, c.g, c.b); look.setXY(i, size, power); }, done() { position.needsUpdate = tint.needsUpdate = look.needsUpdate = true; } };
}

async function start(mode: string) {
  const canvas = document.querySelector("canvas")!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setClearColor(new THREE.Color(0x170c19).convertSRGBToLinear());
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, W / H, 0.01, 20);
  const full = await image("/assets/hjerne/hel.webp");
  const map = new THREE.Texture(full); map.anisotropy = 16; map.needsUpdate = true; map.generateMipmaps = true;
  const relief = reliefMap(full, MAP, MAP, 78, 8);
  const u = { uMap: { value: map }, uRelief: { value: relief }, uLight: { value: new THREE.Vector2(-0.5, 0.7) }, uHit: { value: new THREE.Vector2(-0.05, 0.2) }, uSpark: { value: new THREE.Vector3(0, 0, 9) }, uSparkOn: { value: 0 }, uWave: { value: 2 }, uFront: { value: 0 }, uBase: { value: 0.035 }, uAlpha: { value: 1 }, uTime: { value: 0 }, uGlow: { value: 0 } };
  const brain = new THREE.Group(); scene.add(brain);
  brain.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 0.992, 700, 700), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true })));
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
  composer.setSize(W, H);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.6, 1.12);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

  // Pixel → højde, så gnister og støv kan ligge på selve overfladen.
  const N = 420, c2 = document.createElement("canvas"); c2.width = c2.height = N; const x2 = c2.getContext("2d")!; x2.drawImage(full, 0, 0, N, N); const px = x2.getImageData(0, 0, N, N).data;
  const heights = relief.image.data as unknown as Uint16Array;
  const high = (x: number, y: number) => { const i = (Math.round(clamp(y / 0.992 + 0.5) * (MAP - 1)) * MAP + Math.round(clamp(x + 0.5) * (MAP - 1))) * 4; return THREE.DataUtils.fromHalfFloat(heights[i]) * 0.34 + THREE.DataUtils.fromHalfFloat(heights[i + 1]) * 0.055 - 0.12; };
  const rnd = seeded(7), v = new THREE.Vector3(), v2 = new THREE.Vector3(), tone = new THREE.Color();
  const sway = (t: number, T: number, much = 1) => { const a = (t / T) * Math.PI * 2; brain.rotation.set(Math.sin(a + 1) * 0.05 * much, Math.sin(a) * 0.24 * much, 0); u.uLight.value.set(-0.5 + Math.sin(a) * 0.35, 0.7); };

  let draw: (t: number) => void; let T = 7, first = 0;
  if (mode === "gnist") {
    // Mørk hjerne. En gnist finder vej ind udefra, rammer, og idéen løber gennem hele hjernen.
    first = 4.3;
    const hit = new THREE.Vector3(-0.06, 0.2, high(-0.06, 0.2) + 0.012);
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(1.25, 0.62, 0.5), new THREE.Vector3(0.62, 0.12, 0.62), new THREE.Vector3(0.1, -0.24, 0.66), new THREE.Vector3(-0.42, 0.02, 0.52), new THREE.Vector3(-0.3, 0.36, 0.42), hit]);
    u.uHit.value.set(hit.x, hit.y);
    const trail = dots(260), burst = dots(420); brain.add(trail.points, burst.points);
    const rays = Array.from({ length: burst.count }, () => { const a = rnd() * 6.283, z = rnd(); return { d: new THREE.Vector3(Math.cos(a), Math.sin(a), 0.25 + z * 0.9).normalize(), s: 0.12 + rnd() ** 2 * 0.75, w: rnd(), hold: 0.6 + rnd() * 1.3 }; });
    draw = (t) => {
      const fly = clamp(t / 1.9), along = (k: number) => path.getPoint(clamp(k ** 1.35), v), on = ramp(t, 0, 0.25) * (1 - ramp(t, 1.9, 2.3)), since = t - 1.9;
      along(fly); u.uSpark.value.copy(v).z += 0.05; u.uSparkOn.value = on * 0.055 + (since > 0 ? Math.exp(-since * 4) * 0.05 : 0);
      for (let i = 0; i < trail.count; i++) { const k = i / trail.count, at = fly - k * 0.3; along(Math.max(at, 0)); const n = Math.sin(i * 12.9) * 0.012 * k; v.x += n; v.y += Math.cos(i * 7.7) * 0.012 * k; tone.copy(CREAM).lerp(ROSE, Math.min(k * 1.7, 1)); trail.set(i, v, tone, (i ? 0.02 : 0.085) * (1 - k * 0.75), at < 0 ? 0 : on * (i ? 0.6 : 2.2) * (1 - k) ** 1.6); }
      rays.forEach((r, i) => { const a = Math.max(since, 0), life = 1 - clamp(a / r.hold); v.copy(hit).addScaledVector(r.d, r.s * out3(a / r.hold)); v.y -= a * a * 0.03; tone.copy(CREAM).lerp(ROSE, r.w); burst.set(i, v, tone, 0.008 + r.w * 0.01, since > 0 ? life * life * 1.6 : 0); });
      trail.done(); burst.done();
      u.uWave.value = since < 0 ? -0.2 : 1.25 * ramp(since, -0.25, 1.9) ; u.uFront.value = since < 0 ? 0 : 1 - ramp(since, 1.5, 2.2);
      const sleep = ramp(t, 5.9, 6.95); u.uGlow.value = ramp(since, 1.2, 2.2) * (1 - sleep) * 1.4; u.uAlpha.value = 1;
      u.uBase.value = 0.035; if (sleep > 0) { u.uWave.value = 1.25; u.uWave.value = 1.25 - 1.45 * sleep; }
      u.uTime.value = t; sway(t, T); bloom.strength = 0.5 + (since > 0 ? Math.exp(-since * 3) * 0.7 : 0);
      camera.position.set(0, 0, 2.02 - ramp(t, 0, 1.9) * 0.16 + ramp(t, 2, 6.9) * 0.16); camera.lookAt(0, 0, 0.05);
    };
  } else if (mode === "stoev") {
    // Løse tanker svæver rundt, samler sig og bliver til en hjerne.
    first = 3.9;
    const cloud = dots(15000); brain.add(cloud.points); const grains: { x: number; y: number; z: number; c: THREE.Color; a: number; r: number; h: number; w: number }[] = [];
    while (grains.length < cloud.count) { const i = Math.floor(rnd() * N), j = Math.floor(rnd() * N), o = (j * N + i) * 4; if (px[o + 3] < 128) continue; const x = i / N - 0.5, y = (0.5 - j / N) * 0.992; grains.push({ x, y, z: high(x, y) + 0.004, c: new THREE.Color((px[o] / 255) ** 2.2, (px[o + 1] / 255) ** 2.2, (px[o + 2] / 255) ** 2.2).lerp(ROSE, 0.12), a: rnd() * 6.283, r: 0.35 + rnd() * 1.1, h: (rnd() - 0.5) * 1.3, w: rnd() }); }
    draw = (t) => {
      const solid = ramp(t, 2.7, 3.35) * (1 - ramp(t, 5.1, 5.7));
      grains.forEach((g, i) => { const k = t < 4.5 ? ramp(t, 0.3 + g.w * 1.1, 1.9 + g.w * 1.0) : 1 - ramp(t, 5.2 + g.w * 0.5, 6.4 + g.w * 0.6), turn = g.a + (1 - k) * (t < 4.5 ? 2.2 + t * 0.9 : (t - 5) * 0.9 + 0.4); v.set(Math.cos(turn) * g.r, g.h, Math.sin(turn) * g.r * 0.7); v2.set(g.x, g.y, g.z); v.lerp(v2, k);  tone.copy(g.c).lerp(CREAM, (1 - k) * 0.4); cloud.set(i, v, tone, 0.011 + g.w * 0.008 * (2 - k), 1.5 - solid * 1.47); });
      cloud.done(); u.uAlpha.value = solid; u.uWave.value = 2; const flash = Math.exp(-(((t - 3.1) / 0.3) ** 2));
      u.uHit.value.set(0.05, 0); u.uGlow.value = solid * 1.6; u.uTime.value = t; u.uSpark.value.set(0, 0.1, 0.6); u.uSparkOn.value = flash * 0.07; bloom.strength = 0.45 + flash * 0.8;
      sway(t, T); camera.position.set(0, 0, 2.2 - ramp(t, 0, 3.4) * 0.25 + ramp(t, 4.6, 7) * 0.25); camera.lookAt(0, 0, 0.05);
    };
  } else {
    // Tæt på: kameraet følger idéen gennem folderne, trækker sig ud, og forbindelserne skyder afsted.
    first = 5.2; T = 8;
    const path = new THREE.CatmullRomCurve3([[-0.36, 0.02], [-0.24, 0.16], [-0.08, 0.12], [0.02, 0.24], [0.14, 0.16]].map(([x, y]) => new THREE.Vector3(x, y, high(x, y) + 0.035)));
    const comet = dots(220), links = dots(14 * 90); brain.add(comet.points, links.points);
    const arcs = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 + rnd() * 0.25, from = new THREE.Vector3(Math.cos(a) * 0.26, Math.sin(a) * 0.24 + 0.06, 0.2), to = new THREE.Vector3(Math.cos(a) * (0.72 + rnd() * 0.3), Math.sin(a) * (0.46 + rnd() * 0.1), (rnd() - 0.3) * 0.5); return { curve: new THREE.QuadraticBezierCurve3(from, from.clone().add(to).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.08, 0.3)), to), at: rnd() * 0.8 }; });
    const eye = new THREE.Vector3(), look = new THREE.Vector3();
    u.uHit.value.set(0.14, 0.16);
    draw = (t) => {
      const fly = clamp(t / 3.3), p = path.getPoint(ramp(fly, 0, 1), new THREE.Vector3()), on = ramp(t, 0, 0.3) * (1 - ramp(t, 3.3, 3.7)), since = t - 3.3, sleep = ramp(t, 6.7, 8.1);
      u.uSpark.value.copy(p).z += 0.05; u.uSparkOn.value = on * 0.05 + (since > 0 ? Math.exp(-since * 4) * 0.045 : 0);
      for (let i = 0; i < comet.count; i++) { const k = i / comet.count; path.getPoint(ramp(Math.max(fly - k * 0.16, 0), 0, 1), v); tone.copy(CREAM).lerp(ROSE, Math.min(k * 1.6, 1)); comet.set(i, v, tone, (i ? 0.012 : 0.05) * (1 - k * 0.7), on * (i ? 0.45 : 1.8) * (1 - k) ** 1.7); }
      arcs.forEach((arc, n) => { const head = out3((since - 0.5 - arc.at) / 1.1); for (let i = 0; i < 90; i++) { const k = i / 89; arc.curve.getPoint(k * head, v); tone.copy(ROSE).lerp(CREAM, k); const node = i === 89; links.set(n * 90 + i, v, tone, node ? 0.075 : 0.016, head <= 0 ? 0 : (node ? 2.2 : 0.7 + 0.5 * Math.exp(-(((k - ((t * 0.9 + n * 0.37) % 1)) / 0.06) ** 2)) * 3) * (1 - sleep)); } });
      comet.done(); links.done();
      u.uWave.value = since < 0 ? -0.2 : 1.35 * ramp(since, -0.25, 1.7); u.uFront.value = since < 0 ? 0 : 1 - ramp(since, 1.3, 2); if (sleep > 0) u.uWave.value = 1.35 - 1.55 * sleep;
      u.uGlow.value = ramp(since, 1, 2) * (1 - sleep) * 1.4; u.uTime.value = t; bloom.strength = 0.45 + (since > 0 ? Math.exp(-since * 3) * 0.5 : 0);
      const back = ramp(t, 2.9, 4.7), close = 1 - ramp(t, 7.55, 8) ;
      sway(t, T, 0.8 * back); eye.set(p.x * 0.8 - 0.1, p.y - 0.22, p.z + 0.44).lerp(v2.set(0, 0, 2.12), back); look.copy(p).lerp(v2.set(0, 0, 0.05), back);
      camera.position.copy(eye); camera.lookAt(look); renderer.domElement.style.opacity = String(close); u.uAlpha.value = ramp(t, -0.12, 0.25);
      links.points.visible = close > 0; if (t > 7.5) u.uAlpha.value = close;
    };
  }
  Object.assign(window, { film: { T, frame(i: number, n: number) { draw((first + (i / n) * T) % T); composer.render(); return canvas.toDataURL("image/jpeg", 0.95); } } });
}
start(new URLSearchParams(location.search).get("mode") ?? "gnist").catch((e) => { document.title = `fejl: ${e.message}`; });
