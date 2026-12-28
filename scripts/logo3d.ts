// Tegner det stille billede af 3D-logoet til introen og bunden af siderne. Bruges kun af scripts/logo3d.mjs.
import * as THREE from "three";
import { reliefMap } from "../app/film/relief";
import { LOGO_POSE, LOGO_SHARE, solidLogo } from "../app/film/logo3d";

const W = 3600, H = 800, image = new Image();
image.src = "/assets/neurodevergents.png";
await image.decode();
const canvas = document.querySelector("canvas")!, renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const map = new THREE.Texture(image); map.colorSpace = THREE.NoColorSpace; map.anisotropy = 16; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.needsUpdate = true;
// Samme linse som på siden, set fra et vindue på 900 px med et logo på 1180 px.
const depth = (450 / Math.tan((20 * Math.PI) / 180)) * (W / 1180), camera = new THREE.PerspectiveCamera((Math.atan(H / 2 / depth) * 360) / Math.PI, W / H, 10, depth * 4);
camera.position.z = depth;
const { mesh } = solidLogo(map, reliefMap(image, 1400, 254, 9, 3), image.naturalWidth / image.naturalHeight), scene = new THREE.Scene();
mesh.scale.setScalar(W * LOGO_SHARE); mesh.rotation.set(LOGO_POSE.x, LOGO_POSE.y, 0); scene.add(mesh);
renderer.render(scene, camera);
(window as unknown as { film: string }).film = canvas.toDataURL("image/png");
