// NeuroDevergents-logoet som ægte 3D: tykke bogstaver af mange lag og en forside med samme lys som logoet om hjernen.
import * as THREE from "three";

/** Logoets del af billedets bredde i neurodevergents-3d.webp. Resten er luft til tykkelsen. */
export const LOGO_SHARE = 0.94;
/** Stillingen på det færdige billede. Det levende logo begynder her, så skiftet ikke ses. */
export const LOGO_POSE = { x: -0.24, y: -0.16 };
const LAYERS = 40, DEPTH = 0.034;

export function solidLogo(map: THREE.Texture, relief: THREE.Texture, ratio: number) {
  const plate = new THREE.InstancedBufferGeometry();
  const plane = new THREE.PlaneGeometry(1, 1 / ratio, 1, 1);
  plate.setAttribute("position", plane.getAttribute("position"));
  plate.setAttribute("uv", plane.getAttribute("uv"));
  plate.setIndex(plane.getIndex());
  plate.setAttribute("aLayer", new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: LAYERS }, (_, i) => i / (LAYERS - 1))), 1));
  plate.instanceCount = LAYERS;
  const own = { uMap: { value: map }, uRelief: { value: relief }, uLight: { value: new THREE.Vector2(-0.5, 0.7) }, uGlint: { value: -1 }, uShow: { value: 1 } };
  const mesh = new THREE.Mesh(plate, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: own,
    vertexShader: /* glsl */ `
      attribute float aLayer; varying vec2 vUv; varying float vLayer;
      void main() { vUv = uv; vLayer = aLayer; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, (aLayer - 1.) * ${DEPTH}, 1.); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap, uRelief; uniform vec2 uLight; uniform float uGlint, uShow; varying vec2 vUv; varying float vLayer;
      void main() {
        vec4 art = texture2D(uMap, vUv);
        if (art.a < .02) discard;
        vec3 cream = vec3(1., .9, .74), lit;
        if (vLayer < .999) {
          // Siden af bogstaverne: mørk bagest, varm lige bag forsiden.
          lit = mix(vec3(.07, .012, .07), vec3(.62, .075, .22), vLayer * vLayer) * (.8 + .35 * uLight.y);
        } else {
          vec2 px = 1. / vec2(textureSize(uRelief, 0));
          vec2 here = texture2D(uRelief, vUv).rg, l = texture2D(uRelief, vUv - vec2(px.x, 0.)).rg, r = texture2D(uRelief, vUv + vec2(px.x, 0.)).rg, d = texture2D(uRelief, vUv - vec2(0., px.y)).rg, u = texture2D(uRelief, vUv + vec2(0., px.y)).rg;
          vec3 normal = normalize(vec3(vec2(l.r - r.r, d.r - u.r) * 3. + vec2(l.g - r.g, d.g - u.g) * 4.5, 1.)), light = normalize(vec3(uLight, .85));
          vec3 color = pow(art.rgb, vec3(2.2));
          float lum = dot(color, vec3(.2126, .7152, .0722));
          lit = color * mix(.5, 1.1, smoothstep(-.1, .95, dot(normal, light)));
          lit += cream * pow(max(dot(normal, normalize(light + vec3(0., 0., 1.))), 0.), 40.) * .5 * smoothstep(.3, .75, here.g) * (1. - lum * .6);
          float glint = exp(-pow((vUv.x + vUv.y * .06 - uGlint) * 22., 2.));
          lit += cream * glint * .45 * smoothstep(.2, .6, here.g);
        }
        gl_FragColor = vec4(pow(lit, vec3(1. / 2.2)), art.a * uShow);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return { mesh, own };
}
