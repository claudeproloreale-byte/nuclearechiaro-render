// Puntata 13 — SAGOME SEMPLICI per la folla lontana (corpo a capsula e testa), quando le persone sono alte pochi pixel.
//   semplici(n, scena) → { mettiPersona(i, x, y, z, scala, coloreCorpo?, coloreTesta?), fine() }
import { THREE, V, std } from '/comune/base.js';

export function semplici(n, scena) {
  const corpoG = new THREE.CapsuleGeometry(0.2, 0.9, 4, 8); corpoG.translate(0, 0.66, 0); corpoG.scale(1, 1, 0.75);
  const testaG = new THREE.SphereGeometry(0.11, 10, 8); testaG.translate(0, 1.42, 0);
  const corpi = new THREE.InstancedMesh(corpoG, std(0xffffff, { roughness: 0.85 }), n), teste = new THREE.InstancedMesh(testaG, std(0xffffff, { roughness: 0.7 }), n);
  scena.add(corpi); scena.add(teste);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  function mettiPersona(i, x, y, z, s, colCorpo, colTesta) {
    S.set(s, s, s); P.set(x, y, z); M.compose(P, Q, S); corpi.setMatrixAt(i, M); teste.setMatrixAt(i, M);
    if (colCorpo !== undefined) { corpi.setColorAt(i, C.set(colCorpo)); teste.setColorAt(i, C.set(colTesta)); }
  }
  const fine = () => { corpi.instanceMatrix.needsUpdate = teste.instanceMatrix.needsUpdate = true; if (corpi.instanceColor) corpi.instanceColor.needsUpdate = teste.instanceColor.needsUpdate = true; };
  return { mettiPersona, fine };
}
