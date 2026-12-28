// Tegner NEURO Ring som 3D-ring med NEURO-logoet rundt om. Bruges kun af scripts/neuro-ring.mjs, aldrig på selve siden.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const W = 420, H = 310, SCALE = 2;
const image = new Image(); image.src = "/logo.png"; await image.decode();
// Kun selve ordet, uden luften omkring.
const sheet = document.createElement("canvas"); sheet.width = image.naturalWidth; sheet.height = image.naturalHeight;
const ctx = sheet.getContext("2d")!; ctx.drawImage(image, 0, 0);
const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height); let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (let y = 0; y < sheet.height; y++) for (let x = 0; x < sheet.width; x++) if (data[(y * sheet.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const word = document.createElement("canvas"); word.width = x1 - x0; word.height = y1 - y0; word.getContext("2d")!.drawImage(image, -x0, -y0);
const map = new THREE.CanvasTexture(word); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16;

const canvas = document.querySelector("canvas")!, renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(SCALE); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(18.6, W / H, 0.1, 50); camera.position.set(0, 1.75, 5.1); camera.lookAt(0, -0.05, 0);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 1.05;
const light = (color: string, power: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
light("#fff2df", 2.6, -2, 3, 4); light("#ff5b93", 5, 4, 1, -1.5); light("#8c5cff", 4, -4, 0.5, -2);

const ring = new THREE.Group(); scene.add(ring);
const half = 0.43, wall = 0.13, bevel = 0.055, profile: THREE.Vector2[] = [];
([[1 - bevel, half - bevel, 0], [1 - bevel, -half + bevel, -1], [1 - wall + bevel * 0.6, -half + bevel, -2], [1 - wall + bevel * 0.6, half - bevel, -3]] as const).forEach(([cx, cy, turn], corner) => {
  const r = corner < 2 ? bevel : bevel * 0.6, from = Math.PI / 2 + (turn * Math.PI) / 2; for (let k = 0; k <= 8; k++) { const a = from - (k / 8) * (Math.PI / 2); profile.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * (corner < 2 ? bevel : bevel))); } });
profile.push(profile[0].clone());
ring.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 160), new THREE.MeshPhysicalMaterial({ color: "#7f4580", metalness: 1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide })));
[half - 0.035, -half + 0.035].forEach((y) => { const edge = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.022, 16, 200), new THREE.MeshPhysicalMaterial({ color: "#ff9db4", metalness: 1, roughness: 0.18, emissive: "#d1447a", emissiveIntensity: 0.55 })); edge.rotation.x = Math.PI / 2; edge.position.y = y; ring.add(edge); });
// Ordet ligger to gange på ringen, bygget op i lag, så bogstaverne står ud fra metallet.
const tall = 0.66, arc = (tall * word.width) / word.height;
for (let side = 0; side < 2; side++) for (let k = 0; k < 14; k++) {
  const r = 1.004 + k * 0.0042, front = k === 13, geometry = new THREE.CylinderGeometry(r, r, tall, 96, 1, true, side * Math.PI - arc / 2, arc);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.35, toneMapped: false, color: front ? "#ffffff" : new THREE.Color("#7a2350").lerp(new THREE.Color("#e2487f"), k / 13) })); mesh.renderOrder = k + 1; ring.add(mesh);
}
const frame = (u: number) => { ring.rotation.set(0, Math.PI * u - 0.4 * Math.sin(Math.PI * 2 * u), 0); ring.position.y = Math.sin(Math.PI * 2 * u) * 0.015; scene.rotation.z = -0.1; renderer.render(scene, camera); return canvas.toDataURL("image/png"); };
(window as unknown as { film: typeof frame }).film = frame;
