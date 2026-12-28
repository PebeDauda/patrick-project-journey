// Tegner logobåndets 3D-figurer: ringen, dokumentmappen, hjernen og computeren. Bruges kun af scripts/baand-3d.mjs, aldrig på selve siden.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { reliefLight, reliefMap } from "../app/film/relief";

const W = 420, H = 310, [which, size] = location.hash.slice(1).split("@"), SCALE = Number(size ?? 2);
const load = async (src: string) => { const image = new Image(); image.src = src; await image.decode(); return image; };
const sheet = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext("2d", { willReadFrequently: true })!] as const; };
const texture = (c: HTMLCanvasElement) => { const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16; return map; };

/** Kun selve ordet, uden luften omkring. */
async function trimmed(src: string) {
  const image = await load(src), [all, ctx] = sheet(image.naturalWidth, image.naturalHeight); ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, all.width, all.height); let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < all.height; y++) for (let x = 0; x < all.width; x++) if (data[(y * all.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const [word, w] = sheet(x1 - x0 + 1, y1 - y0 + 1); w.drawImage(image, -x0, -y0); return word;
}
/** Giver et enkelt logo samme mørke kant og pink skygge som NEURO-logoet har i forvejen. */
function sticker(word: HTMLCanvasElement, w = 900, edge = 0.085) {
  const k = w / word.width, h = word.height * k, line = h * edge, pad = Math.ceil(line * 2.2), [out, ctx] = sheet(w + pad * 2, h + pad * 2);
  const tint = (color: string) => { const [c, t] = sheet(w, h); t.drawImage(word, 0, 0, w, h); t.globalCompositeOperation = "source-in"; t.fillStyle = color; t.fillRect(0, 0, w, h); return c; };
  const around = (c: HTMLCanvasElement, r: number, dy: number) => { for (let i = 0; i < 48; i++) ctx.drawImage(c, pad + Math.cos((i / 24) * Math.PI) * r, pad + dy + Math.sin((i / 24) * Math.PI) * r); };
  around(tint("#2a0d33"), line, line * 0.5); ctx.drawImage(tint("#e2487f"), pad, pad + line * 0.55); ctx.drawImage(word, pad, pad, w, h); return out;
}
/** Ordet bygget op i lag, så bogstaverne står ud. `radius` er buen, det ligger på. Lag set helt fra siden skjules, ellers bliver de til løse streger i kanten. */
function raised(word: HTMLCanvasElement, tall: number, radius: number, start = 0, depth = 0.055) {
  const map = texture(word), group = new THREE.Group(), arc = (tall * word.width) / word.height / radius;
  for (let k = 0; k < 14; k++) {
    const r = radius + 0.004 + (k / 13) * depth, front = k === 13;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, tall, 96, 1, true, start - arc / 2, arc), new THREE.ShaderMaterial({
      transparent: true, uniforms: { map: { value: map }, tint: { value: front ? new THREE.Color("#ffffff") : new THREE.Color("#7a2350").lerp(new THREE.Color("#e2487f"), k / 13) } },
      vertexShader: "varying vec2 vUv; varying float vFace; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vFace = dot(normalize(normalMatrix * normal), normalize(-p.xyz)); gl_Position = projectionMatrix * p; }",
      fragmentShader: "uniform sampler2D map; uniform vec3 tint; varying vec2 vUv; varying float vFace; void main(){ vec4 c = texture2D(map, vUv); if (c.a < .35 || vFace < .16) discard; gl_FragColor = vec4(c.rgb * tint, c.a); \n#include <colorspace_fragment>\n }",
    })); mesh.renderOrder = k + 1; group.add(mesh);
  }
  return group;
}

const canvas = document.querySelector("canvas")!, renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(SCALE); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(18.6, W / H, 0.1, 50); camera.position.set(0, 1.75, 5.1); camera.lookAt(0, -0.05, 0);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 1.05;
const light = (color: string, power: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
light("#fff2df", 2.6, -2, 3, 4); light("#ff5b93", 5, 4, 1, -1.5); light("#8c5cff", 4, -4, 0.5, -2);
const metal = new THREE.MeshPhysicalMaterial({ color: "#7f4580", metalness: 1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
const dark = new THREE.MeshPhysicalMaterial({ color: "#3a1c42", metalness: 1, roughness: 0.42, clearcoat: 0.6 });
const pink = new THREE.MeshPhysicalMaterial({ color: "#ff9db4", metalness: 1, roughness: 0.18, emissive: "#d1447a", emissiveIntensity: 0.55 });
const figure = new THREE.Group(); scene.add(figure); scene.rotation.z = -0.1;
const box = (parent: THREE.Object3D, w: number, h: number, d: number, r: number, material: THREE.Material, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, r), material); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
/** En pink kant langs et afrundet rektangel. */
const rim = (parent: THREE.Object3D, w: number, h: number, r: number, z: number, thick: number) => {
  const p = new THREE.CurvePath<THREE.Vector3>(), v = (x: number, y: number) => new THREE.Vector3(x, y, z), a = w / 2, b = h / 2;
  ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).forEach(([sx, sy], i) => { const first = i % 2 ? v(sx * (a - r), sy * b) : v(sx * a, sy * (b - r)), last = i % 2 ? v(sx * a, sy * (b - r)) : v(sx * (a - r), sy * b), [nx, ny] = ([[-1, 1], [-1, -1], [1, -1], [1, 1]] as const)[i];
    p.add(new THREE.QuadraticBezierCurve3(first, v(sx * a, sy * b), last)); p.add(new THREE.LineCurve3(last, i % 2 ? v(nx * a, ny * (b - r)) : v(nx * (a - r), ny * b))); });
  parent.add(new THREE.Mesh(new THREE.TubeGeometry(p as unknown as THREE.Curve<THREE.Vector3>, 260, thick, 10, true), pink));
};
let pose: (u: number) => void;
const TAU = Math.PI * 2, sway = (u: number, wide: number) => Math.sin(TAU * u) * wide;

if (which === "neuro-ring") {
  const half = 0.43, wall = 0.13, bevel = 0.055, profile: THREE.Vector2[] = [];
  ([[1 - bevel, half - bevel, 0], [1 - bevel, -half + bevel, -1], [1 - wall + bevel * 0.6, -half + bevel, -2], [1 - wall + bevel * 0.6, half - bevel, -3]] as const).forEach(([cx, cy, turn], corner) => {
    const r = corner < 2 ? bevel : bevel * 0.6, from = Math.PI / 2 + (turn * Math.PI) / 2; for (let k = 0; k <= 8; k++) { const a = from - (k / 8) * (Math.PI / 2); profile.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * bevel)); } });
  profile.push(profile[0].clone()); figure.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 160), metal));
  [half - 0.035, -half + 0.035].forEach((y) => { const edge = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.022, 16, 200), pink); edge.rotation.x = Math.PI / 2; edge.position.y = y; figure.add(edge); });
  const word = await trimmed("/neuro.png"); figure.add(raised(word, 0.66, 1), raised(word, 0.66, 1, Math.PI));
  pose = (u) => { figure.rotation.y = Math.PI * u - 0.4 * Math.sin(TAU * u); figure.position.y = Math.sin(TAU * u) * 0.015; };
} else if (which === "wobs") {
  // World of jobs: en dokumentmappe med logoet på begge sider.
  const w = 1.86, h = 1.08, d = 0.44; box(figure, w, h, d, 0.13, metal, 0, -0.12);
  [d / 2 - 0.012, -d / 2 + 0.012].forEach((z) => rim(figure, w - 0.13, h - 0.13, 0.12, z, 0.016));
  figure.scale.setScalar(0.94); rim(figure, w + 0.01, h + 0.01, 0.14, 0, 0.014);
  figure.children.filter((c) => (c as THREE.Mesh).geometry.type === "TubeGeometry").forEach((c) => { c.position.y = -0.12; });
  const grip = new THREE.CatmullRomCurve3([[-0.33, 0.4], [-0.33, 0.56], [-0.25, 0.65], [0, 0.665], [0.25, 0.65], [0.33, 0.56], [0.33, 0.4]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  figure.add(new THREE.Mesh(new THREE.TubeGeometry(grip, 80, 0.05, 16), dark)); [-0.33, 0.33].forEach((x) => box(figure, 0.15, 0.09, 0.17, 0.03, pink, x, 0.44));
  [-0.6, 0.6].forEach((x) => { box(figure, 0.17, 0.13, d + 0.05, 0.03, pink, x, 0.37); });
  const word = sticker(await trimmed("/wobs.png")); [0, Math.PI].forEach((a) => { const side = new THREE.Group(), text = raised(word, 0.5, 30, 0, 0.075); text.position.z = d / 2 - 30; side.add(text); side.rotation.y = a; side.position.y = -0.17; figure.add(side); });
  pose = (u) => { figure.rotation.y = Math.PI * u - 0.42 * Math.sin(TAU * u); figure.position.y = Math.sin(TAU * u) * 0.015; };
} else if (which === "wobs-executive") {
  // Hjernen i jakkesæt. Målene er logoets egne punkter (2400 x 1980), så alt sidder som i originalen.
  const U = 1 / 1090, at = (x: number, y: number, z: number) => [(x - 1200) * U, (1010 - y) * U, z] as const, light = new THREE.Vector2(-0.5, 0.7), turn = { value: 0 };
  const body = async (src: string, x: number, y: number, z: number, deep: number, gain: number, below: number, round: number, fine: number, plain = false) => {
    const image = await load(src), w = image.naturalWidth, h = image.naturalHeight, all = h + below, [c, ctx] = sheet(w, all); ctx.drawImage(image, 0, 0); if (below) ctx.drawImage(image, 0, h - 3, w, 2, 0, h - 1, w, below + 1);
    const map = new THREE.CanvasTexture(c); map.anisotropy = 16; map.colorSpace = THREE.NoColorSpace;
    const uniforms = { uMap: { value: map }, uRelief: { value: reliefMap(c as unknown as HTMLImageElement, 512, Math.round((512 * all) / w), round, fine) }, uRise: { value: 1 }, uTime: { value: 0 }, uLight: { value: light }, uDeep: { value: deep }, uGain: { value: gain }, uCut: { value: (below * 0.82) / all }, uPlain: { value: plain ? 1 : 0 }, uTurn: turn };
    [1, -1].forEach((side) => { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, all / w, 360, 300), new THREE.ShaderMaterial({ uniforms: { ...uniforms, uSide: { value: side } }, side: THREE.DoubleSide,
      vertexShader: "uniform sampler2D uRelief; uniform float uSide, uDeep; varying vec2 vUv, vPlane; void main(){ vUv = uv; vPlane = position.xy; vec2 h = texture2D(uRelief, uv).bg; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, max(h.r * uDeep + h.g * .05 - .06, 0.) * uSide, 1.); }",
      fragmentShader: `uniform sampler2D uMap; uniform float uGain, uCut, uSide, uPlain, uTurn; varying vec2 vUv, vPlane; ${reliefLight} void main(){
        if (texture2D(uMap, vUv).a < .5 || vUv.y < uCut) discard;
        // Yderst buer formen stejlt væk. Tegningen trækkes lidt ind, så folderne fortsætter rundt om kanten, og bagsiden af jakken er bare stof.
        float rim = 1. - smoothstep(.05, .62, texture2D(uRelief, vUv).b); vec2 at = uPlain > .5 ? vUv : vec2(.5, .54) + (vUv - vec2(.5, .54)) * (1. - .19 * (uSide > 0. ? rim : 1.) * clamp((.5 - vUv.x) * uTurn * 9., 0., 1.));
        vec4 art = texture2D(uMap, at); vec3 ink = uPlain > .5 && uSide < 0. ? vec3(.16, .085, .17) : mix(vec3(.2, .06, .18), art.rgb, art.a);
        gl_FragColor = vec4(pow(reliefLight(ink, at, vPlane, 0., 0.), vec3(uGain)), 1.); }` }));
      mesh.scale.setScalar(w * U); mesh.position.set(...at(x + w / 2, y + all / 2, z)); figure.add(mesh); });
  };
  await body("/executive/jakke.png", 390, 820, 0, 0.24, 0.76, 420, 34, 3, true); await body("/executive/hjerne.png", 660, 197, 0.06, 0.26, 1, 0, 39, 4);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 48), new THREE.MeshBasicMaterial({ color: "#2c1230" })); neck.position.set(...at(1215, 960, 0)); neck.scale.z = 0.7; figure.add(neck);
  const word = await trimmed("/executive/ord.png"), line = await trimmed("/executive/linje.png");
  const put = (art: HTMLCanvasElement, wide: number, y: number, z: number, depth: number, edge: number) => { const c = sticker(art, 1500, edge), grown = c.width / 1500, text = raised(c, (wide * U * grown * c.height) / c.width, 30, 0, depth); text.position.set(...at(1200, y, z - 30)); figure.add(text); };
  put(word, 1764, 1515, 0.2, 0.13, 0.05); put(line, 1435, 1815, 0.24, 0.04, 0.24);
  pose = (u) => { const a = sway(u, 0.46); turn.value = a; figure.rotation.set(-0.2 + Math.sin(TAU * 2 * u) * 0.025, a, 0); figure.position.y = Math.sin(TAU * u) * 0.015; light.x = -0.5 - Math.sin(a) * 0.8; };
  figure.scale.setScalar(0.94); scene.rotation.z = -0.03;
} else if (which === "neuro") {
  // Appens eget mærke: hjernen med ordet foran.
  const art = await load("/hjerne.webp"), [c, ctx] = sheet(1400, 1389); ctx.drawImage(art, 0, 0, 1400, 1389); const map = new THREE.CanvasTexture(c); map.anisotropy = 16; map.colorSpace = THREE.NoColorSpace;
  const uniforms = { uMap: { value: map }, uRelief: { value: reliefMap(art) }, uRise: { value: 1 }, uTime: { value: 0 }, uLight: { value: new THREE.Vector2(-0.5, 0.7) } };
  [1, -1].forEach((side) => { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.992, 300, 300), new THREE.ShaderMaterial({ uniforms: { ...uniforms, uSide: { value: side } }, side: THREE.DoubleSide,
    vertexShader: "uniform sampler2D uRelief; uniform float uSide; varying vec2 vUv, vPlane; void main(){ vUv = uv; vPlane = position.xy; vec2 h = texture2D(uRelief, uv).bg; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, max(h.r * .34 + h.g * .055 - .12, 0.) * uSide, 1.); }",
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv, vPlane; ${reliefLight} void main(){ vec4 art = texture2D(uMap, vUv); if (art.a < .5) discard; gl_FragColor = vec4(reliefLight(art.rgb, vUv, vPlane, 0., 0.), 1.); }` })); mesh.scale.setScalar(1.62); mesh.position.y = -0.02; figure.add(mesh); });
  const text = raised(await trimmed("/neuro.png"), 0.62, 1.5, 0, 0.09); text.position.set(0, -0.2, -1.03); text.rotation.z = 0.04; figure.add(text);
  pose = (u) => { const a = sway(u, 0.72); figure.rotation.set(-0.24 + Math.sin(TAU * 2 * u) * 0.03, a, 0); figure.position.y = Math.sin(TAU * u) * 0.015; uniforms.uLight.value.x = -0.5 - Math.sin(a) * 0.8; };
} else {
  // PatrickOS: en åben computer, hvor ordet står ud af skærmen.
  const w = 1.9, deep = 1.05, tall = 1.16; const base = box(figure, w, 0.09, deep, 0.04, new THREE.MeshPhysicalMaterial({ color: "#5a2d62", metalness: 1, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: 0.2 }), 0, -0.62, 0.42); rim(base, w - 0.02, deep - 0.02, 0.07, 0, 0.012); base.children[0].rotation.x = Math.PI / 2;
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.115, 0.03, 0.095, 3, 0.012), dark, 48), m = new THREE.Matrix4(); for (let i = 0; i < 48; i++) keys.setMatrixAt(i, m.makeTranslation(((i % 12) - 5.5) * 0.14, -0.57, 0.14 + Math.floor(i / 12) * 0.12)); figure.add(keys); box(figure, 0.56, 0.02, 0.26, 0.01, dark, 0, -0.572, 0.76);
  const lid = new THREE.Group(); lid.position.set(0, -0.58, -0.1); lid.rotation.x = -0.24; figure.add(lid); box(lid, w, tall, 0.07, 0.034, metal, 0, tall / 2);
  const [glow, g] = sheet(512, 320), shade = g.createRadialGradient(256, 170, 20, 256, 170, 330); shade.addColorStop(0, "#7d3565"); shade.addColorStop(0.55, "#43204f"); shade.addColorStop(1, "#1f0f28"); g.fillStyle = shade; g.fillRect(0, 0, 512, 320);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.13, tall - 0.13), new THREE.MeshBasicMaterial({ map: texture(glow), toneMapped: false })); screen.position.set(0, tall / 2, 0.037); lid.add(screen);
  const edge = new THREE.Group(); rim(edge, w - 0.04, tall - 0.04, 0.07, 0.03, 0.016); edge.position.y = tall / 2; lid.add(edge);
  const word = sticker(await trimmed("/patrickos.png")), text = raised(word, 0.6, 30, 0, 0.1); text.position.set(0, tall / 2 + 0.02, 0.04 - 30); lid.add(text);
  figure.scale.setScalar(0.83); pose = (u) => { figure.rotation.y = sway(u, 0.62); figure.position.y = 0.09 + Math.sin(TAU * u) * 0.015; };
}
const frame = (u: number) => { pose(u); renderer.render(scene, camera); return canvas.toDataURL("image/png"); };
(window as unknown as { film: typeof frame }).film = frame;
