// Hjernens rigtige relief. Højden læses af billedet selv: hele hjernen buer, og hver fold rejser sig.
// Folderne fanger lys, når hjernen drejer, og en tanke løber gennem furerne.
import * as THREE from "three";

const MAP = 384;
const step = (from: number, to: number, x: number) => {
  const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

/** R: den samlede runding. G: de enkelte folder eller bogstaver. `round` og `fine` er, hvor blødt de buer. */
export function reliefMap(image: HTMLImageElement, W = MAP, H = MAP, round = 39, fine = 4) {
  const sheet = document.createElement("canvas");
  sheet.width = W; sheet.height = H;
  const ctx = sheet.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, W, H);
  const { data } = ctx.getImageData(0, 0, W, H);
  const mask = new Float32Array(W * H), fold = new Float32Array(W * H);
  for (let i = 0; i < mask.length; i++) {
    const lum = (0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2]) / 255;
    mask[i] = data[i * 4 + 3] / 255;
    fold[i] = mask[i] * step(0.12, 0.42, lum);
  }
  const blur = (source: Float32Array, radius: number) => {
    let from = source;
    for (let pass = 0; pass < 4; pass++) {
      const to = new Float32Array(from.length), along = pass % 2 ? W : 1, across = pass % 2 ? 1 : W, lines = pass % 2 ? W : H, size = pass % 2 ? H : W;
      for (let line = 0; line < lines; line++) {
        let sum = 0;
        for (let k = 0; k <= radius; k++) sum += from[line * across + k * along];
        for (let k = 0; k < size; k++) {
          to[line * across + k * along] = sum / (radius * 2 + 1);
          if (k + radius + 1 < size) sum += from[line * across + (k + radius + 1) * along];
          if (k - radius >= 0) sum -= from[line * across + (k - radius) * along];
        }
      }
      from = to;
    }
    return from;
  };
  const dome = blur(mask, round), folds = blur(fold, fine), half = THREE.DataUtils.toHalfFloat;
  const out = new Uint16Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = ((H - 1 - y) * W + x) * 4;
    out[o] = half(Math.sqrt(Math.max(dome[i] * 1.9 - 0.75, 0)) * 0.894 * mask[i]);
    out[o + 1] = half(folds[i]);
    out[o + 2] = half(Math.sqrt(Math.max(dome[i] * 1.9 - 0.75, 0)) * 0.894); // rundingen uden skarp kant, til selve formen
    out[o + 3] = half(1);
  }
  const map = new THREE.DataTexture(out, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export const reliefVertex = /* glsl */ `
  uniform sampler2D uRelief; uniform float uSize, uRise; varying vec2 vUv, vPlane;
  void main() {
    vUv = uv; vPlane = position.xy;
    vec2 h = texture2D(uRelief, uv).bg;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vec3(position.xy, (h.r * .34 + h.g * .055 - .12) * uRise) * uSize, 1.);
  }`;

/** Lyset på hjernen. Den hele hjerne og de løse folder bruger det samme, så man ikke ser, hvornår de afløser hinanden. */
export const reliefLight = /* glsl */ `
  uniform sampler2D uRelief; uniform float uRise, uTime; uniform vec2 uLight;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  vec3 reliefLight(vec3 art, vec2 at, vec2 plane, float spin, float thought) {
    vec3 color = pow(art, vec3(2.2)), cream = vec3(1., .9, .74), rose = vec3(1., .078, .258);
    float lum = dot(color, vec3(.2126, .7152, .0722)), px = 1. / ${MAP}.;
    vec2 here = texture2D(uRelief, at).rg;
    vec2 l = texture2D(uRelief, at - vec2(px, 0.)).rg, r = texture2D(uRelief, at + vec2(px, 0.)).rg, d = texture2D(uRelief, at - vec2(0., px)).rg, u = texture2D(uRelief, at + vec2(0., px)).rg;
    vec2 slope = (vec2(l.r - r.r, d.r - u.r) * 13.5 + vec2(l.g - r.g, d.g - u.g) * 4.8) * uRise;
    slope = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * slope;
    vec3 normal = normalize(vec3(slope, 1.)), light = normalize(vec3(uLight, .85));
    vec3 lit = color * mix(1., mix(.62, 1.12, smoothstep(-.15, .95, dot(normal, light))), uRise);
    lit += cream * pow(max(dot(normal, normalize(light + vec3(0., 0., 1.))), 0.), 46.) * .5 * uRise * smoothstep(.35, .8, here.g);
    // Tanken løber i furerne og aldrig oven på folderne.
    float route = length(plane - vec2(.12, .02)) + .16 * noise(plane * 6.), front = fract(route * .95 - uTime * .13);
    float wave = smoothstep(.88, .98, front) * (1. - smoothstep(.98, 1., front));
    float furrow = (1. - smoothstep(.012, .04, lum)) * smoothstep(.1, .34, here.g + here.r * .4) * smoothstep(.1, .3, route) * smoothstep(-.2, -.08, plane.y) * smoothstep(.3, .55, here.r);
    lit += mix(rose, cream, wave * wave * .5) * furrow * wave * .75 * uRise * thought;
    return pow(lit, vec3(1. / 2.2));
  }`;

export const reliefFragment = /* glsl */ `
  uniform sampler2D uMap; uniform float uLeave, uMorph, uAlpha;
  varying vec2 vUv, vPlane;
  ${reliefLight}
  void main() {
    vec4 art = texture2D(uMap, vUv);
    if (art.a < .04) discard;
    gl_FragColor = vec4(reliefLight(art.rgb, vUv, vPlane, 0., 1.), art.a * uAlpha * (1. - max(smoothstep(.001, .012, uLeave), smoothstep(.01, .06, uMorph))));
  }`;

/** Logoet som et buet bånd i kredsløb. Tegnes to gange: den bageste halvdel bag hjernen, den forreste foran. */
export function orbitLogo(map: THREE.Texture, relief: THREE.Texture, shared: Record<string, THREE.IUniform>, ratio: number) {
  const ARC = 1.78, own = { uMap: { value: map }, uRelief: { value: relief }, uLight: { value: new THREE.Vector2(-0.5, 0.7) }, uTurn: { value: 0 }, uShow: { value: 0 }, uRadius: { value: 0.52 } };
  const plane = new THREE.PlaneGeometry(1, 1, 420, 76);
  const half = (front: boolean) => {
    const mesh = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      transparent: true, depthTest: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: { ...shared, ...own },
      vertexShader: /* glsl */ `
        uniform sampler2D uRelief; uniform float uSize, uTurn, uRadius; varying vec2 vUv; varying float vNear;
        void main() {
          vUv = uv; float a = uTurn + position.x * ${ARC}; vNear = cos(a);
          vec2 h = texture2D(uRelief, uv).rg; float rise = uRadius + h.r * .004 + h.g * .012; // bogstaverne står ud fra båndet
          vec3 p = vec3(sin(a) * rise, position.y * uRadius * ${(ARC / ratio).toFixed(4)} + sin(a * 2. + 1.) * .012, vNear * rise);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p * uSize, 1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap, uRelief; uniform float uShow, uTime; uniform vec2 uLight; varying vec2 vUv; varying float vNear;
        void main() {
          if (${front ? "vNear < 0." : "vNear >= 0."}) discard;
          vec4 art = texture2D(uMap, vUv);
          if (art.a < .04) discard;
          vec2 px = 1. / vec2(textureSize(uRelief, 0));
          vec2 here = texture2D(uRelief, vUv).rg, l = texture2D(uRelief, vUv - vec2(px.x, 0.)).rg, r = texture2D(uRelief, vUv + vec2(px.x, 0.)).rg, d = texture2D(uRelief, vUv - vec2(0., px.y)).rg, u = texture2D(uRelief, vUv + vec2(0., px.y)).rg;
          vec3 normal = normalize(vec3(vec2(l.r - r.r, d.r - u.r) * 3. + vec2(l.g - r.g, d.g - u.g) * 4.5, 1.)), light = normalize(vec3(uLight, .85));
          vec3 color = pow(art.rgb, vec3(2.2)), cream = vec3(1., .9, .74), rose = vec3(1., .078, .258);
          float lum = dot(color, vec3(.2126, .7152, .0722));
          vec3 lit = color * mix(.55, 1.1, smoothstep(-.1, .95, dot(normal, light)));
          lit += cream * pow(max(dot(normal, normalize(light + vec3(0., 0., 1.))), 0.), 40.) * .5 * smoothstep(.3, .75, here.g) * (1. - lum * .6);
          // Den samme tanke, som løber gennem hjernen, løber videre langs bogstavernes kant.
          float front = fract(vUv.x * .8 - uTime * .13), wave = smoothstep(.84, .98, front) * (1. - smoothstep(.98, 1., front));
          lit += mix(rose, cream, wave * wave * .5) * wave * .9 * (1. - smoothstep(.02, .3, lum)) * smoothstep(.08, .3, here.g);
          gl_FragColor = vec4(pow(lit, vec3(1. / 2.2)) * mix(.42, 1., smoothstep(-.5, .45, vNear)), art.a * uShow);
        }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = front ? 3 : -3;
    return mesh;
  };
  const ring = new THREE.Group();
  ring.add(half(false), half(true));
  return { ring, own };
}
