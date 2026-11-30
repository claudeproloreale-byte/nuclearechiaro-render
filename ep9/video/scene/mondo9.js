// Puntata 9 — COLLINA: la centrale della libreria comune (comune/centrale.js) con, sul prato, gli oggetti della puntata.
//   B1 (0–2,6): scena «paura» (cielo rosso scuro, centrale in ombra): un fusto giallo arrugginito e ammaccato che cola liquido verde
//               fosforescente, con altri due fusti dietro. Su «NON» (T_NON) i fusti si sgonfiano e spariscono, il cielo torna azzurro.
//   B2 (3,0–5,7): la camera sale sulla centrale, la cupola si apre, zoom sul nocciolo; lampo → barrette
//   B9/b17 (46,0–54,0): inquadratura vicina e quasi orizzontale: fusti gialli che si riempiono di guanti di nitrile, tute, filtri e
//                    rottami (alone verde debole); poi un fusto piccolo e grigio con l'alone forte (alto livello); su «meno del 5%»
//                    gli aloni gialli quasi si spengono
//   B10/b11 (54,5–62,5): la CASA dell'omino, collegata alla centrale dal cavo dell'alta tensione (traliccio, palo con il trasformatore).
//                    La facciata diventa trasparente: luci, TV e lavatrice accese. L'omino è sulla porta, accanto c'è la bilancia.
//                    Su «mattone» un mattone scende dal cielo e si ferma a mezz'aria; se ne stacca un pezzetto che brilla, si posa
//                    sulla bilancia e il display segna «5g» (scritta chiesta dall'autore)
//   B11/b13 (63,0–70,0): la camera torna sulla centrale; su «spente» si spengono le luci e il vapore, compare il cartello «CHIUSO»
//                    (scritta chiesta dall'autore)
//   B12/b14 (70,5–76,5): lampo, la centrale sparisce: resta il prato con 13 piscine olimpiche piene di fusti, in file che vanno
//                    verso il fondo; in lontananza un bagnante con i baffi e la cuffia, stupito
//   B13/b15 (76,0–): le piscine spariscono, lampo, torna la centrale accesa · B14: inquadratura larga, poi paesaggio pulito
import { THREE, V, clamp01, smooth, ramp, lerp, hash, track, backOut, std, basic, mesh, glow, setSeed, rnd } from '/comune/base.js';
import { creaCentrale, CAM_WIDE, CAM_CORE, CAM_PUSH } from '/comune/centrale.js';
import { creaFusto, creaColata, creaOmino, guanto, tuta, filtro, rottame, zoomUnico } from './oggetti.js';
import { traliccio, palo, creaCasa, CASA, creaBilancia, creaCartello } from './casa.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// v7: la B1 ora dice «Scommetto che le scorie nucleari te le immagini così!!» e la B2 comincia con «E invece no»:
//     i fusti si sgonfiano su «no» (inizio B2), poi lo zoom va al nocciolo (come nella v5, senza la curva della v6) e più vicino alle barre
export const T_NON = 3.85, CIELO = [4.0, 4.8], CUPOLA_T = [4.6, 5.4];
export const FUSTI_IN = [46.3, 47.6], CADONO = [[48.0, 48.35], [48.45, 48.8], [48.85, 49.2], [49.35, 49.7, 50.05]], ALONI = 50.2, GRIGIO = 50.4, SPENTI = [52.2, 52.9];
export const FACCIATA = [55.6, 57.4], ACCESO = [56.0, 56.3, 56.6], MATTONE = [59.0, 59.6], PEZZO = [60.6, 61.4], VIA_MATTONE = [62.2, 62.7];
// v4: niente lampi: la centrale sprofonda nel prato (SPARISCE) e poi risale accesa (RITORNA), mentre la camera si sposta piano
export const SPENTE = 64.6, CARTELLO = 64.9, SPARISCE = [70.4, 71.5], PISCINE = [71.6, 74.9], PISCINE_VIA = [76.0, 76.45], RITORNA = [76.5, 77.5];
const LAMPO_PISCINE = SPARISCE[0], LAMPO_ACCESA = RITORNA[1];

const CAM_B1 = [-0.7, 1.3, -21.0, -0.45, 0.95, -31];   // v9: fusti al centro e più in alto nell'inquadratura
const CAM_B17 = [0.0, 1.9, -22.4, 0.0, 1.05, -29.4];
const HX = 13.4, HZ = -30.6, CS = 1.25;   // v5: ancora più lontana dalla centrale                            // casa: posizione e scala
const CAM_CASA = [HX, 4.6, -11.2, HX - 0.05, 1.6, -30.6];   // v4: più indietro, la casa è più grande
const CAM_CHIUSO = [1.2, 3.2, -16.5, 1.2, 2.0, -40];
const CAM_PISCINE = [0.0, 5.2, -13.0, 0.0, 0.2, -34.5];
// prova delle inquadrature: ?cam=x,y,z,gx,gy,gz sostituisce la camera della collina
const camQ = new URLSearchParams(location.search).get('cam');
// B2: dai fusti si va dritti verso il nocciolo, senza allargare prima l'inquadratura (nota sulla v2)
// v5: dopo il nocciolo la camera entra ancora un po' (verso CAM_PUSH) prima del lampo
const CAM_DENTRO = CAM_CORE.map((v, i) => v + 0.85 * (CAM_PUSH[i] - v));   // v7: più vicino alle barre
const CAM_T = track([[0, CAM_B1], [7.05, [2.95, 2.62, -37.0, 2.95, 2.58, -39.75]],
  [46.0, CAM_B17], [54.2, CAM_B17], [55.4, CAM_CASA], [62.7, CAM_CASA], [64.2, CAM_CHIUSO], [70.3, CAM_CHIUSO], [71.7, CAM_PISCINE], [76.3, CAM_PISCINE], [77.7, CAM_WIDE], [86, CAM_WIDE]]);
// v6: dai fusti al nocciolo un solo zoom continuo (passa sopra la cupola aperta e continua a entrare fino al lampo)
// v8: la camera sale davanti alla cupola e inquadra il vessel con le barre rosse (4,2–5,4), poi uno zoom dritto e pulito
//     verso le barre (5,4–7,05); il lampo verso le barrette grigie è a 7,0
const CAM_BARRE = [2.95, 3.3, -29.5, 2.95, 2.45, -39.75], CAM_VICINO = [2.95, 2.62, -37.0, 2.95, 2.58, -39.75];
const SALE = track([[0, CAM_B1], [4.2, CAM_B1], [5.4, CAM_BARRE]]), ZOOM_B2 = zoomUnico(5.4, 7.05, [CAM_BARRE, CAM_VICINO]);
const CAM0 = t => t <= 5.4 ? SALE(t) : t < 7.5 ? ZOOM_B2(t) : CAM_T(t);
const CAM = camQ ? () => camQ.split(',').map(Number) : CAM0;
const CUPOLA = track([[0, 1], [CUPOLA_T[0], 1], [CUPOLA_T[1], 0.1], [7.2, 0.1], [7.3, 1]]);

export function creaMondo9() {
  const C = creaCentrale(), scene = C.scene, hillY = C.hillY;
  // normale della collina grande (sfera di centro 0, −58,5, −40): gli oggetti sul prato si inclinano con il terreno
  const suPrato = (o, x, z, dy = 0) => { const y = hillY(x, z); o.position.set(x, y + dy, z); const n = V(x, y + 58.5, z + 40).normalize(); o.quaternion.setFromUnitVectors(V(0, 1, 0), n); scene.add(o); return o; };
  // cielo e luci (per la scena «paura»)
  const bg = scene.children.find(o => o.renderOrder === -1000).material;
  const SKY = [bg.uniforms.top.value.clone(), bg.uniforms.bottom.value.clone()], FEAR = [new THREE.Color(0x2a0810), new THREE.Color(0x8a2a1e)];
  const luci = scene.children.filter(o => o.isLight).map(l => ({ l, i: l.intensity }));
  const puffs = []; scene.traverse(o => { if (o.isMesh && o.userData && o.userData.base !== undefined) puffs.push(o); });
  // la centrale (tutto quello che nel gruppo "world" viene dopo colline, alberi e nuvole: 3 + 12 + 5 figli) e le sue luci
  const world = scene.children.find(o => o.isGroup && o.children.length > 30);
  const pianta = world.children.slice(20), piantaY = pianta.map(o => o.position.y);
  const finestre = [], scintille = [];
  scene.traverse(o => { if (!o.isMesh || !o.material || !o.material.emissive) return; const h = o.material.emissive.getHex();
    if (h === 0xffd860) finestre.push({ m: o.material, c: o.material.color.clone() }); if (h === 0xffd040) scintille.push(o); });

  // ---------------- B1: fusto arrugginito che cola, con altri due fusti dietro
  const F1 = creaFusto({ ammaccato: 0.6, segni: 64, rovinato: true }); F1.g.scale.setScalar(1.05); suPrato(F1.g, -0.5, -29.0); F1.g.rotateY(-0.15);
  const colata = creaColata(F1, 1);
  const dietro = [[-1.25, -30.3, 0.35, 0.4], [0.35, -30.6, -0.5, 0.0]].map(([x, z, ry, amm], i) => { const f = creaFusto({ ammaccato: amm, segni: 64, rovinato: true }); f.g.scale.setScalar(1.0); suPrato(f.g, x, z); f.g.rotateY(ry); if (i === 1) f.g.rotateZ(0.06); return f; });
  const colata2 = creaColata(dietro[0], 2);
  const paura = [F1, ...dietro];

  // ---------------- B9 (b17): fusti gialli che si riempiono di rifiuti, fusto piccolo grigio dell'alto livello
  // v3: un solo fusto grande, i rifiuti ci cadono dentro uno dopo l'altro (nota sulla v2)
  const FXZ = [[-0.15, -28.9]], FS = 1.4;   // v6: un po' meno a sinistra (v5: in primo piano)
  const fusti = FXZ.map(([x, z], i) => { const f = creaFusto({ simbolo: true, aperto: true }); f.g.scale.setScalar(FS); suPrato(f.g, x, z); f.g.rotateY(0.25 * Math.sin(i * 2.3)); const h = glow(0x7dff4a, scene, 2.8); return { ...f, h, x, base: f.g.scale.x }; });
  const tipi = [k => guanto(k), k => guanto(k), k => tuta(k), filtro, () => rottame(0), () => rottame(1), () => rottame(2), filtro, k => tuta(k), k => guanto(k), () => rottame(1), () => rottame(0)];
  const quando = [CADONO[0][0], CADONO[0][1], CADONO[1][0], CADONO[2][0], CADONO[3][0], CADONO[3][1], CADONO[3][2], CADONO[2][1], CADONO[1][1], CADONO[0][0] + 0.15, CADONO[3][1] + 0.1, CADONO[3][2] + 0.1];
  const dove = tipi.map(() => 0);
  const ORDINE_CADUTA = quando.map((t, k) => [t, k]).sort((a, b) => a[0] - b[0]).map(([, k], r) => ({ k, r }));
  const rifiuti = tipi.map((fn, k) => { const o = fn(k + 1); o.scale.setScalar(k === 0 || k === 1 || k === 9 ? 0.75 : k === 2 || k === 8 ? 1.05 : 1.0); scene.add(o); return { o, f: fusti[dove[k]], t: quando[k], spin: V(hash(k) - 0.5, hash(k + 3) - 0.5, hash(k + 6) - 0.5).multiplyScalar(5), dx: (hash(k + 9) - 0.5) * 0.12, rot: V(hash(k + 11) * 0.8 - 0.4, hash(k + 12) * 6, hash(k + 13) * 0.8 - 0.4) }; });
  const grigio = new THREE.Group(); suPrato(grigio, 0.55, -30.5);   // v5: a destra e dietro
  { const st = std(0xb8c2d0, { metalness: 0.3, roughness: 0.4, emissive: 0x4adf2a, emissiveIntensity: 0.18 }), dk = std(0x7a8494, { metalness: 0.3, roughness: 0.45, emissive: 0x4adf2a, emissiveIntensity: 0.12 });   // v5: bagliore verde uniforme sul metallo
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 40), st, grigio, V(0, 0.21, 0));
    [0.06, 0.36].forEach(y => mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), dk, grigio, V(0, y, 0)).rotation.x = Math.PI / 2);
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 40), dk, grigio, V(0, 0.445, 0));
    for (let b = 0; b < 8; b++) { const a = b / 8 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), st, grigio, V(Math.cos(a) * 0.17, 0.48, Math.sin(a) * 0.17)); }
    [-1, 1].forEach(s => { const m = mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16, Math.PI), dk, grigio, V(s * 0.21, 0.3, 0)); m.rotation.y = Math.PI / 2; }); }
  const grigioH = glow(0x7dff4a, scene, 1.9);

  // ---------------- B10 (b11): casa, linea elettrica dalla centrale, omino sulla porta, bilancia, mattone
  // v3: casa a due piani, più grande e molto più a destra; il pavimento sta sopra il punto più alto del prato sotto la casa
  //     (lo zoccolo di pietra scende nel terreno), così non si interseca con la collina
  // v6: prato in piano davanti alla casa (nota sulla v5): una toppa di prato fitta che segue la collina ai bordi e diventa piatta
  //     intorno alla casa e davanti alla porta, alla quota del punto più alto sotto la casa
  const hy = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([a, b]) => hillY(HX + a * CASA.W * CS / 2, HZ + b * CASA.D * CS / 2)));
  const PX0 = HX - 4.6, PX1 = HX + 4.6, PZ0 = HZ - 2.2, PZ1 = HZ + 3.6, FALL = 3.2;
  const piano = (x, z) => { const dx = Math.max(PX0 - x, 0, x - PX1), dz = Math.max(PZ0 - z, 0, z - PZ1), d = Math.hypot(dx, dz); return 1 - smooth(Math.min(1, d / FALL)); };
  const suolo = (x, z) => { const h = hillY(x, z); return Math.max(h + 0.02, lerp(h, hy, piano(x, z))); };
  { const SX = PX1 - PX0 + 2 * FALL + 1, SZ = PZ1 - PZ0 + 2 * FALL + 1, geo = new THREE.PlaneGeometry(SX, SZ, 90, 70); geo.rotateX(-Math.PI / 2);
    const cx = (PX0 + PX1) / 2, cz = (PZ0 + PZ1) / 2, P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) + cx, z = P.getZ(i) + cz; P.setY(i, suolo(x, z)); P.setX(i, x); P.setZ(i, z); }
    geo.computeVertexNormals(); mesh(geo, std(0x6cc070, { roughness: 0.95 }), scene); }
  const casa = creaCasa(); casa.g.scale.setScalar(CS);
  casa.g.position.set(HX, hy - casa.Y0 * CS + 0.12, HZ); scene.add(casa.g);
  // vialetto di lastre dalla porta
  for (let k = 0; k < 5; k++) { const x = HX + casa.PORTA.x * CS + 0.05 * Math.sin(k), z = HZ + (CASA.D / 2 + 0.75) * CS + k * 0.42; const l = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), std(0xc8c0b4, { roughness: 0.9 }), scene); l.scale.set(1.2, 1, 0.8); l.position.set(x, suolo(x, z) + 0.01, z); }
  // linea: cupola → traliccio → palo con il trasformatore → casa
  const T1 = traliccio(1.25); T1.position.set(8.4, suolo(8.4, -33.6) - 0.05, -33.6); T1.rotation.y = 0.75; scene.add(T1);
  const PL = palo(); PL.position.set(HX - 2.35, suolo(HX - 2.35, HZ - 0.4) - 0.02, HZ - 0.4); PL.rotation.y = 0.6; scene.add(PL);
  scene.updateMatrixWorld(true);
  const gT = T1.userData.ganci.map(p => p.clone().applyMatrix4(T1.matrixWorld)), gP = PL.userData.ganci.map(p => p.clone().applyMatrix4(PL.matrixWorld));
  const gCasa = casa.isolatore.clone().add(V(-0.02, 0.07, 0)).applyMatrix4(casa.g.matrixWorld);
  const attacco = V(3.7 + 2.45 * Math.cos(0.35), hillY(3.7, -40) + 1.6, -40 - 2.45 * Math.sin(0.35));   // v6: dietro la cupola (lato a destra), così i cavi non entrano nel muro
  const cavoM = std(0x3b4558, { roughness: 0.6 });
  const catenaria = (a, b, sag = 0.35) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); } return new THREE.CatmullRomCurve3(pts); };
  const linee = [];
  [[0, 0], [1, 1]].forEach(([i, j]) => { const c = catenaria(attacco.clone().add(V(0, i * 0.25, 0)), gT[i]); linee.push(c); mesh(new THREE.TubeGeometry(c, 48, 0.018, 6), cavoM, scene); });
  [[2, 0], [3, 2]].forEach(([i, j]) => { const c = catenaria(gT[i], gP[j], 0.5); linee.push(c); mesh(new THREE.TubeGeometry(c, 64, 0.016, 6), cavoM, scene); });
  { const c = catenaria(gP[1], gCasa, 0.18); linee.push(c); mesh(new THREE.TubeGeometry(c, 32, 0.014, 6), cavoM, scene); }
  const sparkM = new THREE.MeshStandardMaterial({ color: 0xfff2a0, emissive: 0xffd040, emissiveIntensity: 2.4 });
  const flussi = Array.from({ length: 12 }, (_, i) => mesh(new THREE.SphereGeometry(0.05, 10, 8), sparkM, scene));
  // percorso unico dalla centrale alla casa (per le scintille): primo cavo, cavo basso traliccio→palo, palo→casa
  const percorso = [linee[0], linee[2], linee[4]];
  // omino sul gradino davanti alla porta (la porta si apre verso dentro: non lo copre)
  const om = creaOmino(); om.g.scale.setScalar(0.5); scene.add(om.g);
  const OMX = HX + casa.PORTA.x * CS, OMZ = HZ + (CASA.D / 2 + 0.15) * CS;   // sul primo scalino, davanti alla porta
  om.g.position.set(OMX, casa.g.position.y + (casa.Y0 - 0.04) * CS, OMZ); om.g.rotation.y = -0.1;
  // bilancia grande sul prato, in primo piano a sinistra
  const BS = 1.75, bil = creaBilancia(); bil.g.scale.setScalar(BS); const BX = HX - 1.35, BZ = -27.55;   // v7: più avanti (più in basso nell'inquadratura)
  // v5: dritta (non segue la pendenza); appoggiata al punto più basso sotto la base, così non fluttua (il lato a monte entra appena nel prato)
  bil.g.position.set(BX, suolo(BX, BZ), BZ); bil.g.rotation.y = 0.12; scene.add(bil.g);   // v6: dritta sul prato in piano
  scene.updateMatrixWorld(true);
  const piattoW = bil.fondo.clone().applyMatrix4(bil.g.matrixWorld);
  const brickM = std(0xc8553a, { roughness: 0.85, emissive: 0xffb070, emissiveIntensity: 0.18 });   // v7: appena luminoso
  const mattone = new THREE.Group(); scene.add(mattone);
  mesh(new RoundedBoxGeometry(0.46, 0.15, 0.22, 4, 0.02), brickM, mattone);
  mesh(new RoundedBoxGeometry(0.22, 0.02, 0.09, 2, 0.008), std(0x9a3a26, { roughness: 0.9 }), mattone, V(0, 0.07, 0));
  const pezzo = new THREE.Group(); scene.add(pezzo);
  const pezzoM = new THREE.MeshStandardMaterial({ color: 0xd06a48, emissive: 0x9dff4a, emissiveIntensity: 0.8, roughness: 0.6 });
  mesh(new RoundedBoxGeometry(0.08, 0.06, 0.07, 2, 0.012), pezzoM, pezzo);
  const pezzoGlow = glow(0xb8ff6a, pezzo, 0.55); pezzo.scale.setScalar(1.8);
  const MATT_Y = piattoW.y + 1.3; mattone.scale.setScalar(1.7);
  // v7: aura chiara e leggera intorno al mattone (tutta dietro, così non fa macchie sul mattone)
  const mattH = glow(0xffe890, mattone, 1.9); mattH.position.set(0, -0.08, -0.3);

  // ---------------- B11 (b13): cartello CHIUSO
  const cartello = creaCartello('CHIUSO'); suPrato(cartello, 0.45, -33.4); cartello.rotateY(0.18); const cartelloY = cartello.position.y;

  // ---------------- B12 (b14): 13 piscine olimpiche lunghe verso il fondo, piene di fusti; bagnante stupito in lontananza
  const deckM = std(0xf2f4f6, { roughness: 0.7 }), bordoM = std(0xdfe4ea, { roughness: 0.5 }), tileM = std(0x3f9fe6, { roughness: 0.35 }), lineM = std(0x16357a, { roughness: 0.5 });
  const waterM = new THREE.MeshStandardMaterial({ color: 0x4fc4ff, transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.1, emissive: 0x2a8fd8, emissiveIntensity: 0.25, depthWrite: false });
  const chromeM = std(0xdfe6f0, { metalness: 0.9, roughness: 0.15 }), blockM = std(0x2a55c8, { roughness: 0.4 }), blockTop = std(0xf4f6f8, { roughness: 0.5 });
  const miniDrumGeo = (() => { const p = []; [[0.001, 0], [0.085, 0], [0.093, 0.015], [0.093, 0.09], [0.1, 0.1], [0.093, 0.11], [0.093, 0.2], [0.1, 0.21], [0.093, 0.22], [0.093, 0.3], [0.085, 0.31], [0.001, 0.31]].forEach(([r, y]) => p.push(new THREE.Vector2(r, y))); return new THREE.LatheGeometry(p, 14); })();
  const miniDrumM = std(0xffc928, { roughness: 0.45, metalness: 0.2 });
  const floatGeo = new THREE.SphereGeometry(0.026, 10, 8), floatM = std(0xffffff, { roughness: 0.4 });
  const flagCols = [0xe8403a, 0xffffff, 0x2a55c8];
  const PLX = 1.15, PLZ = 2.5, DEP = 0.36;   // vasca (x stretta, z lunga), profondità
  const COLS = [-1.9, 0, 1.9], ROWS = [-25.6, -29.0, -32.4, -35.8, -39.2];
  const posPiscine = []; ROWS.forEach((z, r) => (r < 4 ? COLS : [0]).forEach(x => posPiscine.push([x, z])));
  const piscine = posPiscine.map(([x, z], i) => {
    const g = new THREE.Group(); suPrato(g, x, z, 0.04); g.userData.s = 1;
    // bordo largo di piastrelle chiare (deck) e cordolo arrotondato intorno alla vasca
    const DW = 0.22;
    [[0, PLZ / 2 + DW / 2 + 0.03, PLX + 2 * DW + 0.06, DW], [0, -PLZ / 2 - DW / 2 - 0.03, PLX + 2 * DW + 0.06, DW]].forEach(([dx, dz, w, d]) => mesh(new THREE.BoxGeometry(w, 0.06, d), deckM, g, V(dx, 0.03, dz)));
    [-1, 1].forEach(sd => mesh(new THREE.BoxGeometry(DW, 0.06, PLZ + 0.06), deckM, g, V(sd * (PLX / 2 + DW / 2 + 0.03), 0.03, 0)));
    [[PLX + 0.06, 0, PLZ / 2 + 0.015, 0], [PLX + 0.06, 0, -PLZ / 2 - 0.015, 0]].forEach(([w, , dz]) => { const c = mesh(new THREE.CapsuleGeometry(0.02, w, 4, 8), bordoM, g, V(0, 0.06, dz)); c.rotation.z = Math.PI / 2; });
    [-1, 1].forEach(sd => { const c = mesh(new THREE.CapsuleGeometry(0.02, PLZ, 4, 8), bordoM, g, V(sd * (PLX / 2 + 0.015), 0.06, 0)); c.rotation.x = Math.PI / 2; });
    // vasca: pareti e fondo di piastrelle azzurre, righe blu scure delle corsie sul fondo con la "T" in fondo
    mesh(new THREE.BoxGeometry(PLX, 0.02, PLZ), tileM, g, V(0, -DEP, 0));
    [-1, 1].forEach(sd => { mesh(new THREE.BoxGeometry(0.02, DEP, PLZ), tileM, g, V(sd * PLX / 2, -DEP / 2, 0)); mesh(new THREE.BoxGeometry(PLX, DEP, 0.02), tileM, g, V(0, -DEP / 2, sd * PLZ / 2)); });
    for (let l = 0; l < 4; l++) { const x = -PLX / 2 + (l + 0.5) * PLX / 4; mesh(new THREE.BoxGeometry(0.025, 0.004, PLZ * 0.84), lineM, g, V(x, -DEP + 0.012, 0)); [-1, 1].forEach(sd => mesh(new THREE.BoxGeometry(0.1, 0.004, 0.025), lineM, g, V(x, -DEP + 0.012, sd * PLZ * 0.42))); }
    // fusti in piedi sul fondo: il coperchio esce appena dall'acqua
    // fusti sul fondo, sotto il pelo dell'acqua (si vedono attraverso l'acqua), uno per corsia ogni tanto
    const fill = new THREE.InstancedMesh(miniDrumGeo, miniDrumM, 4 * 9); g.add(fill);
    { const m = new THREE.Matrix4(); let k = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 9; b++) { m.makeTranslation(-PLX / 2 + (a + 0.5) * PLX / 4 + 0.015 * Math.sin(b * 3 + a), -DEP + 0.01, -PLZ / 2 + 0.16 + b * (PLZ - 0.32) / 8); fill.setMatrixAt(k++, m); } }
    const w = mesh(new THREE.PlaneGeometry(PLX, PLZ, 8, 16), waterM, g, V(0, -0.02, 0)); w.rotation.x = -Math.PI / 2; w.renderOrder = 4;
    // corsie: tre funi di galleggianti a colori
    const fl = new THREE.InstancedMesh(floatGeo, floatM, 3 * 26); g.add(fl);
    { const m = new THREE.Matrix4(), c = new THREE.Color(); let k = 0; for (let l = 1; l < 4; l++) for (let b = 0; b < 26; b++) { m.makeTranslation(-PLX / 2 + l * PLX / 4, -0.005, -PLZ / 2 + (b + 0.5) * PLZ / 26); fl.setMatrixAt(k, m); fl.setColorAt(k++, c.setHex(b < 4 || b > 21 ? 0xe8403a : (b % 2 ? 0xffffff : 0x2a55c8))); } }
    // blocchi di partenza in fondo, scalette cromate davanti
    for (let b = 0; b < 4; b++) { const x = -PLX / 2 + (b + 0.5) * PLX / 4, bl = new THREE.Group(); bl.position.set(x, 0.06, -PLZ / 2 - 0.12); g.add(bl);
      mesh(new THREE.BoxGeometry(0.13, 0.1, 0.12), blockM, bl, V(0, 0.05, 0)); const tp = mesh(new THREE.BoxGeometry(0.15, 0.02, 0.15), blockTop, bl, V(0, 0.11, 0.01)); tp.rotation.x = 0.18; }
    [-1, 1].forEach(sd => { const x = sd * (PLX / 2 - 0.12), z = PLZ / 2 - 0.02;
      [-0.05, 0.05].forEach(dx => { const pts = [V(x + dx, -0.2, z - 0.02), V(x + dx, 0.06, z - 0.02), V(x + dx, 0.18, z + 0.06), V(x + dx, 0.1, z + 0.14)]; mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.008, 6), chromeM, g); }); });
    // bandierine del dorso: due pali con la fune e le bandierine triangolari
    [-1, 1].forEach(sd => { const z = sd * (PLZ / 2 - 0.4);
      [-1, 1].forEach(sx => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), chromeM, g, V(sx * (PLX / 2 + 0.14), 0.3, z)));
      for (let f = 0; f < 9; f++) { const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.lineTo(0.035, 0); s.lineTo(0, -0.07); s.closePath(); mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: flagCols[f % 3], side: THREE.DoubleSide, roughness: 0.7 }), g, V(-PLX / 2 - 0.1 + (f + 0.5) * (PLX + 0.2) / 9, 0.55, z)); }
      mesh(new THREE.CylinderGeometry(0.003, 0.003, PLX + 0.3, 4), std(0x2a2f3a), g, V(0, 0.56, z)).rotation.z = Math.PI / 2; });
    g.visible = false; return g;
  });
  const bagnante = creaOmino({ costume: true, cuffia: true, baffi: true, stupito: true }); bagnante.g.scale.setScalar(0.42);
  suPrato(bagnante.g, 0.95, -33.9, 0.02); bagnante.g.rotateY(-0.25);

  function aggiorna(tn, t) {
    // cielo e luci: rosso scuro nella B1, poi azzurro
    const p = 1 - smooth(ramp(t, ...CIELO));
    bg.uniforms.top.value.copy(SKY[0]).lerp(FEAR[0], p); bg.uniforms.bottom.value.copy(SKY[1]).lerp(FEAR[1], p);
    luci.forEach(({ l, i }) => { l.intensity = i * (1 - 0.55 * p); });
    // centrale spenta da «spente» al lampo delle piscine; sparita durante le piscine; accesa di nuovo dopo il lampo
    const spenta = t >= LAMPO_ACCESA ? 0 : smooth(ramp(t, SPENTE, SPENTE + 0.5));
    const giu = smooth(ramp(t, ...SPARISCE)) * (1 - smooth(ramp(t, ...RITORNA))), sparita = giu > 0.999;
    C.update(tn, CAM(t), CUPOLA(t), 1 - spenta);
    pianta.forEach((o, i) => { o.position.y = piantaY[i] - 16 * giu * giu; o.visible = !sparita; });
    puffs.forEach(q => { q.material.opacity *= (1 - spenta); q.visible = !sparita && spenta < 0.999; });
    finestre.forEach(({ m, c }) => { m.emissiveIntensity = 0.7 * (1 - spenta); m.color.copy(c).lerp(new THREE.Color(0x7a8494), spenta); });
    scintille.forEach(s => { s.visible = !sparita && spenta < 0.5; });
    // B1: i fusti colano; su «NON» si sgonfiano (si schiacciano e si allargano un attimo) e spariscono
    { const u = ramp(t, T_NON, T_NON + 0.35), sq = Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.3, k = 1 - smooth(ramp(t, T_NON + 0.15, T_NON + 0.42));
      paura.forEach((f, i) => { const s = (i ? 1.0 : 1.05) * k, d = i * 0.05; f.g.visible = s > 0.002 && t < T_NON + 0.6; f.g.scale.set(s * (1 + sq), s * Math.max(0.05, 1 - ramp(t, T_NON + d, T_NON + d + 0.35) * 0.8), s * (1 + sq)); });
      if (F1.g.visible) { colata.aggiorna(tn, k); colata2.aggiorna(tn + 0.7, k); } }
    // B9 (b17): fusti, rifiuti, aloni
    const vis17 = t > FUSTI_IN[0] - 0.1 && t < 56;
    fusti.forEach((f, i) => { const a = backOut(ramp(t, FUSTI_IN[0] + i * 0.18, FUSTI_IN[0] + i * 0.18 + 0.4)); f.g.visible = vis17 && a > 0.001; f.g.scale.setScalar(f.base * Math.max(0.001, a));
      const on = smooth(ramp(t, ALONI, ALONI + 0.5)) * (1 - 0.85 * smooth(ramp(t, ...SPENTI)));
      f.h.position.copy(f.g.position).add(V(0, 0.6, -0.3)); f.h.material.opacity = vis17 ? 0.45 * on * (0.85 + 0.15 * Math.sin(tn * 3 + i)) : 0; });
    rifiuti.forEach((r, k) => {
      // cade dall'alto girando ed entra nel fusto: i primi finiscono più in fondo, gli ultimi restano a filo del bordo
      const rango = ORDINE_CADUTA.find(o => o.k === k).r, fondo = 0.62 - 0.045 * rango;
      const f = r.f, top = f.g.position.clone().add(V(r.dx * 2.5, FS * 0.98, 0)), u = ramp(t, r.t - 0.6, r.t + 0.15);
      r.o.visible = vis17 && t > r.t - 0.6; if (!r.o.visible) return;
      const y = lerp(top.y + 2.4, top.y - fondo, u * u);
      r.o.position.set(top.x, y, top.z); r.o.rotation.set(r.rot.x + r.spin.x * (1 - u) * 0.6, r.rot.y + r.spin.y * (1 - u) * 0.6, r.rot.z + r.spin.z * (1 - u) * 0.6);
    });
    { const a = backOut(ramp(t, GRIGIO, GRIGIO + 0.4)); grigio.visible = vis17 && a > 0.001; grigio.scale.setScalar(Math.max(0.001, a));
      grigioH.position.copy(grigio.position).add(V(0, 0.25, -0.45)); /* alone tutto dietro: niente macchie sul fusto */ grigioH.material.opacity = grigio.visible ? 0.8 * smooth(ramp(t, GRIGIO + 0.2, GRIGIO + 0.6)) * (0.85 + 0.15 * Math.sin(tn * 5)) : 0; grigioH.scale.setScalar(1.5 * (1 + 0.08 * Math.sin(tn * 4))); }
    // B10 (b11): casa trasparente con le luci accese, elettricità lungo i cavi, mattone e pezzetto sulla bilancia
    casa.facciata(1 - 0.88 * smooth(ramp(t, ...FACCIATA)));   // v5: più lenta (FACCIATA più lunga)
    const on = smooth(ramp(t, ACCESO[0], ACCESO[0] + 0.3)) * (t < 70 ? 1 : 0);
    casa.accendi(on, tn);
    flussi.forEach((s, i) => { const c = percorso[Math.floor(i / 4)], q = ((tn * 0.35 + (i % 4) / 4) % 1); c.getPointAt(q, s.position); s.visible = on > 0.5 && t < 63 && t > 55.5; });
    om.g.visible = t > 54 && t < 70;
    // v7: la bilancia compare insieme al mattone
    { const a = backOut(ramp(t, MATTONE[0], MATTONE[0] + 0.45)); bil.g.visible = a > 0.001 && t < 70; bil.g.scale.setScalar(BS * Math.max(0.001, a)); }
    bil.display(t > PEZZO[1] ? '5g' : '0g', t > 58.6 ? 1 : 0);
    { const a = backOut(ramp(t, ...MATTONE), 1.4), via = smooth(ramp(t, ...VIA_MATTONE));
      mattone.visible = t > MATTONE[0] && t < VIA_MATTONE[1];
      mattH.material.opacity = 0.8 * (1 - via) * (0.9 + 0.1 * Math.sin(tn * 3));
      mattone.position.set(piattoW.x, lerp(MATT_Y + 4.5, MATT_Y, a) + 0.03 * Math.sin(tn * 2.2) * a + via * 4, piattoW.z); mattone.rotation.set(0.12, -0.35 + 0.05 * Math.sin(tn * 1.3), 0.04);
      // il pezzetto: si stacca da sotto il mattone, brilla, scende piano e si posa sul piatto
      const u = smooth(ramp(t, ...PEZZO));
      pezzo.visible = t > PEZZO[0] && t < 70;
      const from = mattone.position.clone().add(V(0.1, -0.2, 0.0));
      if (t < PEZZO[1] + 0.01) pezzo.position.copy(from.clone().lerp(piattoW.clone().add(V(0, 0.08, 0)), u)); else pezzo.position.copy(piattoW).add(V(0, 0.08, 0));
      pezzo.position.x += (1 - u) * u * 0.12 * Math.sin(u * 9);
      pezzo.rotation.set(0.2 * (1 - u), tn * 0.6 * (1 - u) - 0.35, 0);
      pezzoM.emissiveIntensity = 0.8 + 0.3 * Math.sin(tn * 6); pezzoGlow.material.opacity = 0.75 + 0.15 * Math.sin(tn * 5); }
    om.arms[0].rotation.z = -0.1; om.passo(0, 0);
    // B11 (b13): cartello
    { const a = backOut(ramp(t, CARTELLO, CARTELLO + 0.4)); cartello.visible = a > 0.001 && !sparita && t < RITORNA[0]; cartello.scale.setScalar(Math.max(0.001, a)); cartello.position.y = cartelloY - 16 * giu * giu; }   // sprofonda con la centrale
    // B12 (b14): piscine che compaiono una dopo l'altra, dal davanti verso il fondo; poi spariscono tutte insieme
    piscine.forEach((q, i) => { const t0 = PISCINE[0] + i * (PISCINE[1] - PISCINE[0]) / 13, a = backOut(ramp(t, t0, t0 + 0.35)) * (1 - smooth(ramp(t, ...PISCINE_VIA)));
      q.visible = a > 0.001 && t < LAMPO_ACCESA; q.scale.setScalar(Math.max(0.001, a)); });
    { const a = backOut(ramp(t, 73.2, 73.6)) * (1 - smooth(ramp(t, ...PISCINE_VIA))); bagnante.g.visible = a > 0.001 && t < LAMPO_ACCESA; bagnante.g.scale.setScalar(0.3 * Math.max(0.001, a));
      bagnante.head.rotation.z = 0.08 * Math.sin(tn * 3); bagnante.body.position.y = 0.04 * Math.abs(Math.sin(tn * 4)) * smooth(ramp(t, 73.6, 74)); }
  }
  return { scene, camera: C.camera, aggiorna };
}
