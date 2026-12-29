// Puntata 22 v2 — ATTREZZI delle scene fotografiche: materiali e cieli Poly Haven (CC0), cielo con nuvole, luce, rumore.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash } from '/comune/base.js';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
export { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash };
const TL = new THREE.TextureLoader();
export const cam = (sc, fov = 34, near = 0.05, far = 3000) => { const c = new THREE.PerspectiveCamera(fov, W / H, near, far); sc.add(c); return c; };
// v3 «via di mezzo»: colori pieni e venature leggere (dati/dis), niente fotografie; normalMap e roughnessMap restano come segnaposto neutri
const NEU = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); NEU.needsUpdate = true; const RUG = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); RUG.needsUpdate = true;
export async function mat(k, rep = [1, 1], o = {}) { const map = await TL.loadAsync(`/dati/dis/${k}.jpg`); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...rep); map.anisotropy = 8; const { color, ...r } = o; return new THREE.MeshStandardMaterial({ map, normalMap: NEU.clone(), roughnessMap: RUG.clone(), roughness: 0.72, ...r }); }
let pm; export async function env(k, r) { const t = await new EXRLoader().loadAsync(`/dati/luce/${k}.exr`); t.mapping = THREE.EquirectangularReflectionMapping; pm = pm || new THREE.PMREMGenerator(r); return { t, env: pm.fromEquirectangular(t).texture }; }
export const M = (g, m, p, pos, ombra = true) => { const o = new THREE.Mesh(g, m); if (pos) o.position.copy(pos); o.castShadow = o.receiveShadow = ombra; p.add(o); return o; };
export const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
export const luc = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
export function sole(sc, col, I, pos, R = 10, su = V(0, 0, 0), far = 200) { const l = new THREE.DirectionalLight(col, I); l.position.copy(pos); l.target.position.copy(su); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.1, far }); l.shadow.bias = -0.0005; l.shadow.normalBias = R * 0.003; sc.add(l, l.target); return l; }
const UP = V(0, 1, 0);
// molte barre in un solo oggetto: [[a, b, raggio], ...]
export function barre(L, m, p, lati = 5) { const I = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, lati), m, L.length), o = new THREE.Object3D(); L.forEach(([a, b, r], i) => { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(r, l, r); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; p.add(I); return I; }
export const tela = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const alone = tela(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.45)'); r.addColorStop(0.5, 'rgba(255,255,255,0.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const bag = (c, p, s, pos) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: alone, color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); o.scale.setScalar(s); if (pos) o.position.copy(pos); p.add(o); return o; };
const NOISE = `float h1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
 float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
 float fbm(vec2 p){ float s = 0.0, a = 0.5; mat2 r = mat2(0.8, -0.6, 0.6, 0.8); for (int i = 0; i < 3; i++) { s += a * vn(p); p = r * p * 2.03 + 17.1; a *= 0.5; } return s; }`;
export const RUMORE = NOISE;
// cielo: sfumatura + sole + nuvole illuminate dal sole. u: zen, ori, solC, luceN, ombraN, cop (copertura), vel, sunD, stelle
export function cielo(sc, R = 1800) {
  const u = { zen: { value: new THREE.Color() }, ori: { value: new THREE.Color() }, solC: { value: new THREE.Color() }, luceN: { value: new THREE.Color() }, ombraN: { value: new THREE.Color() }, cop: { value: 0.5 }, off: { value: new THREE.Vector2() }, sunD: { value: V(0, 1, 0) }, stelle: { value: 0 }, sca: { value: 1.0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: NOISE + `varying vec3 d; uniform vec3 zen, ori, solC, luceN, ombraN, sunD; uniform float cop, stelle, sca; uniform vec2 off;
    void main(){ vec3 v = normalize(d); float y = max(v.y, 0.0), s = max(dot(v, normalize(sunD)), 0.0); vec3 c = mix(ori, zen, 1.0 - exp(-y * 3.6)); c += solC * (pow(s, 900.0) * 14.0 + pow(s, 60.0) * 0.45 + pow(s, 7.0) * 0.16);
      if (stelle > 0.0) { vec2 q = vec2(atan(v.x, v.z), asin(v.y)) * 190.0; float n = h1(floor(q)); vec2 f = fract(q) - 0.5; c += stelle * step(0.985, n) * smoothstep(0.16, 0.0, length(f)) * (0.4 + 1.6 * h1(floor(q) + 9.0)); }
      if (v.y > 0.004) { vec2 q = v.xz / (v.y + 0.22) * 1.0 * sca + off; vec2 w = vec2(fbm(q * 0.7 + 3.1), fbm(q * 0.7 + 8.7)); float n = fbm(q + 0.9 * w), a = smoothstep(1.0 - cop + 0.02, 1.0 - cop + 0.09, n); vec2 l = normalize(sunD.xz + 0.0001) * 0.16; float n2 = fbm(q + l + 0.9 * w), b = clamp(0.5 + (n - n2) * 4.2 + 0.25, 0.0, 1.0); b = 0.25 + 0.75 * smoothstep(0.30, 0.62, b);
        vec3 k = mix(ombraN, luceN, b) + solC * pow(s, 12.0) * 0.5 * (1.0 - a); float hz = smoothstep(0.0, 0.16, v.y); c = mix(c, mix(ori, k, 0.35 + 0.65 * hz), a * (0.25 + 0.75 * hz)); }
      gl_FragColor = vec4(c, 1.0); }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; sc.add(o); return { u, o };
}
export const colore = (dst, a, b, k) => dst.set(a).lerp(_c.set(b), k); const _c = new THREE.Color();
// lembi di vapore o fumo: macchia sfrangiata
const f1 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => hash(p * 1.37 + r * 57.31); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
export const fb = (x, y, n = 5) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * f1(x + i * 17.3, y + i * 9.1); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
export const sbuffo = k => tela(128, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.hypot(i / w - 0.5, j / h - 0.5) * 2, n = fb(i / 26 + k * 7, j / 26 + k * 3), a = clamp01((1 - r) * 1.7 * (n * 2 - 0.42)), q = (j * w + i) * 4, l = 200 + 55 * clamp01(n * 1.5 - 0.1 + 0.35 * (0.5 - j / h)); d.data[q] = d.data[q + 1] = d.data[q + 2] = l; d.data[q + 3] = 255 * a; } g.putImageData(d, 0, 0); });
