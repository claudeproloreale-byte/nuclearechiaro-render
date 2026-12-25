// OKLO, versione lunga — attrezzi delle scene realistiche: texture fotografiche, modelli, cielo, rumore. Materiali: Poly Haven (CC0), vedi scarica_materiali.py
import { THREE, W, H, V, clamp01, hash } from '/comune/base.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
const TL = new THREE.TextureLoader(), GL = new GLTFLoader(), PH = '/dati/ph/';
export const cam = (sc, fov = 30, far = 400) => { const c = new THREE.PerspectiveCamera(fov, W / H, 0.05, far); sc.add(c); return c; };
export async function foto(k, rep = [1, 1], o = {}) {   // materiale fotografico: colore, rilievo, rugosità
  const [map, normalMap, roughnessMap] = await Promise.all(['diff', 'nor', 'rough'].map(n => TL.loadAsync(`${PH}${k}/${n}.jpg`)));
  map.colorSpace = THREE.SRGBColorSpace; for (const t of [map, normalMap, roughnessMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; }
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, ...o });
}
export const immagine = async (f, srgb = true) => { const t = await TL.loadAsync(PH + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// modello centrato in x e z, appoggiato a y = 0
export async function modello(k) {
  const g = (await GL.loadAsync(`${PH}${k}/${k}.gltf`)).scene, b = new THREE.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0));
  const o = new THREE.Group(); g.position.set(-c.x, -b.min.y, -c.z); o.add(g); g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); o.userData.dim = s; return o;
}
export const metti = (o, sc, x, y, z, k = 1, ry = 0) => { const c = o.clone(); c.position.set(x, y, z); c.scale.setScalar(k); c.rotation.y = ry; sc.add(c); return c; };
export async function cielo(k, renderer) { const t = await new HDRLoader().loadAsync(`${PH}${k}.hdr`); t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); return { sfondo: t, env }; }
export function sole(sc, col, I, pos, raggio = 10, su = V(0, 0, 0)) { const l = new THREE.DirectionalLight(col, I); l.position.copy(pos); l.target.position.copy(su); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -raggio, right: raggio, top: raggio, bottom: -raggio, near: 0.5, far: 80 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; sc.add(l, l.target); return l; }
// rumore liscio e sue ottave
export const rum = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => hash(p * 1.37 + q * 57.31); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
export const fbm = (x, y, n = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < n; i++) { s += a * rum(x * f + i * 17.3, y * f + i * 9.1); a *= 0.5; f *= 2.03; } return s; };
// texture di dati: f(u, v) → [r, g, b, a] in 0..1, con v che cresce verso l'alto
export function dati(w, h, f) { const A = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = f((i + 0.5) / w, (j + 0.5) / h); for (let k = 0; k < 4; k++) A[(j * w + i) * 4 + k] = 255 * clamp01(p[k]); }
  const t = new THREE.DataTexture(A, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
// sbuffo di vapore: macchia sfrangiata
export const sbuffo = seme => dati(128, 128, (u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2, n = fbm(u * 5 + seme, v * 5, 4); return [1, 1, 1, clamp01((1 - d) * 1.6 * (n * 1.9 - 0.45))]; });
