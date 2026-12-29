// Tegner tilbuddets prisskilt i to halvdele og en saks i to blade, i samme metal som logobåndets figurer. Bruges kun af scripts/prisskilt-3d.mjs.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const canvas = document.querySelector("canvas")!, renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2); renderer.setSize(800, 800, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(16, 1, 0.1, 50); camera.position.set(0, 0, 12.4);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 1.05;
const light = (color: string, power: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
light("#fff2df", 2.6, -2, 3, 4); light("#ff5b93", 5, 4, 1, -1.5); light("#8c5cff", 4, -4, 0.5, -2);
const metal = new THREE.MeshPhysicalMaterial({ color: "#8d4c90", metalness: 1, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
const steel = new THREE.MeshPhysicalMaterial({ color: "#f3d3e0", metalness: 1, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
const pink = new THREE.MeshPhysicalMaterial({ color: "#ff9db4", metalness: 1, roughness: 0.18, emissive: "#d1447a", emissiveIntensity: 0.55 });
const V = (x: number, y: number) => new THREE.Vector2(x, y);
const solid = (shape: THREE.Shape, depth: number, material: THREE.Material, bevel = 0.03) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 48 }); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, material); };
const edge = (points: THREE.Vector2[], z: number, thick: number) => { const p = new THREE.CurvePath<THREE.Vector3>(); points.forEach((a, i) => { const b = points[(i + 1) % points.length]; p.add(new THREE.LineCurve3(new THREE.Vector3(a.x, a.y, z), new THREE.Vector3(b.x, b.y, z))); }); return new THREE.Mesh(new THREE.TubeGeometry(p as unknown as THREE.Curve<THREE.Vector3>, 500, thick, 10, true), pink); };

// Skiltet: skrå skuldre, hul i toppen og et snit på skrå. Punkterne afrundes, så kanten er blød.
const W = 0.78, TOP = 1.02, BOTTOM = -1.24, cut = (x: number) => -0.12 + x * 0.12;
const soften = (corners: [number, number, number][]) => { const s = new THREE.Shape(); corners.forEach(([x, y, r], i) => { const a = corners.at(i - 1)!, b = corners[(i + 1) % corners.length], to = (p: [number, number, number]) => { const d = Math.hypot(p[0] - x, p[1] - y); return V(x + ((p[0] - x) / d) * r, y + ((p[1] - y) / d) * r); }, from = to(a), last = to(b); if (i) s.lineTo(from.x, from.y); else s.moveTo(from.x, from.y); s.quadraticCurveTo(x, y, last.x, last.y); }); s.closePath(); return s; };
const halves = {
  top: soften([[-W, cut(-W), 0.03], [W, cut(W), 0.03], [W, TOP - 0.42, 0.12], [0.36, TOP, 0.12], [-0.36, TOP, 0.12], [-W, TOP - 0.42, 0.12]]),
  bottom: soften([[-W, BOTTOM, 0.14], [W, BOTTOM, 0.14], [W, cut(W), 0.03], [-W, cut(-W), 0.03]]),
};
/** Procenttegnet bygget op i lag og skåret over samme sted som skiltet. */
function percent(half: "top" | "bottom") {
  const group = new THREE.Group(), size = 1024, draw = (paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!; const y = (x: number) => size / 2 - (cut(x) + 0.22) * (size / 1.7); g.beginPath(); g.moveTo(0, half === "top" ? 0 : size); g.lineTo(size, half === "top" ? 0 : size); g.lineTo(size, y(0.85)); g.lineTo(0, y(-0.85)); g.closePath(); g.clip(); g.font = "700 850px Tal"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; paint(g); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16; return map; };
  const base = draw((g) => { g.strokeStyle = g.fillStyle = "#2a0d33"; g.lineWidth = 74; g.strokeText("%", 512, 820); g.fillText("%", 512, 820); }), word = draw((g) => { g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 16; g.strokeText("%", 512, 812); g.fillText("%", 512, 812); });
  const layer = (map: THREE.Texture, color: string, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map, color, alphaTest: 0.5, transparent: true, toneMapped: false })); m.position.set(0, -0.22, z); m.renderOrder = Math.round(z * 1000); group.add(m); };
  layer(base, "#ffffff", 0.108); for (let k = 0; k < 22; k++) layer(word, `#${new THREE.Color("#7a2350").lerp(new THREE.Color("#e2487f"), k / 21).getHexString()}`, 0.112 + k * 0.0045); layer(word, "#fff8f0", 0.213); return group;
}
function tag(half: "top" | "bottom") {
  const group = new THREE.Group(), shape = halves[half];
  if (half === "top") { const hole = new THREE.Path(); hole.absarc(0, 0.76, 0.115, 0, Math.PI * 2, true); shape.holes.push(hole); }
  group.add(solid(shape, 0.13, metal)); const line = shape.getPoints(24).filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 1e-4); if (line[0].distanceTo(line.at(-1)!) < 1e-4) line.pop();
  const inner = line.map((p) => { const c = half === "top" ? V(0, 0.45) : V(0, -0.72); return V(c.x + (p.x - c.x) * 0.93, c.y + (p.y - c.y) * 0.92); }); group.add(edge(inner, 0.095, 0.013), edge(line, 0.075, 0.016));
  group.add(percent(half));
  if (half === "top") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.032, 20, 80), pink); ring.position.set(0, 0.76, 0.09); group.add(ring);
    const cord = (side: number) => new THREE.CatmullRomCurve3([[0, 0.76, 0], [side * 0.05, 0.84, side * 0.16], [side * 0.1, 1.12, side * 0.09], [side * 0.05, 1.42, side * 0.02], [0, 1.56, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    [1, -1].forEach((side) => group.add(new THREE.Mesh(new THREE.TubeGeometry(cord(side), 80, 0.017, 12), steel)));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 48, 32), pink); knob.position.set(0, 1.57, 0.03); group.add(knob);
  }
  group.rotation.set(-0.05, -0.36, 0); return group;
}
// Saksen: spidsen peger mod venstre, og skruen sidder i midten af billedet. Øverste og nederste blad er spejlvendte.
function blade(side: 1 | -1) {
  const group = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.42, 0.0); s.quadraticCurveTo(-0.7, side * 0.2, 0.06, side * 0.17); s.quadraticCurveTo(0.34, side * 0.02, 0.5, -side * 0.12); s.lineTo(0.42, -side * 0.28); s.quadraticCurveTo(0.16, -side * 0.17, -0.06, -side * 0.06); s.closePath();
  const body = solid(s, 0.05, steel, 0.018); body.position.z = side * 0.045; group.add(body);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.075, 28, 100), pink); loop.scale.set(1.3, 0.86, 1); loop.rotation.z = -side * 0.42; loop.position.set(0.8, -side * 0.33, side * 0.045); group.add(loop);
  if (side === 1) { const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 48), pink); screw.rotation.x = Math.PI / 2; screw.position.z = 0.11; group.add(screw); }
  return group;
}
(window as unknown as { film: (name: string) => Promise<string> }).film = async (name) => {
  await document.fonts.load("700 850px Tal"); const figure = name === "top" || name === "bottom" ? tag(name) : blade(name === "over" ? 1 : -1);
  scene.add(figure); renderer.render(scene, camera); const image = canvas.toDataURL("image/png"); scene.remove(figure); return image;
};
