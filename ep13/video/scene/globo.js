// Puntata 13 — MAPPAMONDO (B13, 81,0–90,3) sul fondo scuro, come la chiusura della 12. Dalla puntata 12: MAPPAMONDO giocattolo (B12, 77,6–83,6): sfera azzurra con continenti verdi «a macchie» (non geografici),
// meridiano d'ottone e base. Un punto interrogativo salta sopra il globo da un punto all'altro senza fermarsi su nessun
// paese: la risposta non si vede.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade } from '/comune/base.js';

export function creaGlobo() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x0b1424, 0x24365a);
  lights(scene, 0.95);
  // sfera con i colori sui vertici: mare azzurro, terre verdi (rumore fatto di seni)
  const geo = new THREE.SphereGeometry(1, 96, 64), pos = geo.attributes.position, col = [];
  const mare = new THREE.Color(0x3a8ae0), terra = new THREE.Color(0x6cc070), costa = new THREE.Color(0xe8d890);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 3.7 + y * 1.9) * 0.8 + Math.sin(x * 6.3 - z * 5.1) * 0.35;
    const c = n > 0.55 ? terra : n > 0.45 ? costa : mare; col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const supporto = new THREE.Group(); supporto.position.set(0, 0.9, 0); scene.add(supporto);
  const asse = new THREE.Group(); asse.rotation.z = 0.41; supporto.add(asse);
  // v7 (nota dell'autore: «non ha alcuna somiglianza con la terra»): continenti veri, semplificati a mano (lon, lat),
  // disegnati su una texture equirettangolare 2048×1024: oceano blu, terre verdi, deserti color sabbia, ghiacci bianchi
  const TERRE = {
    nordAmerica: [[-168,66],[-162,70],[-156,71],[-140,70],[-128,70],[-115,68],[-95,72],[-85,70],[-80,63],[-94,59],[-82,52],[-78,55],[-65,60],[-60,54],[-56,51],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,26],[-82,26],[-84,30],[-90,29],[-97,27],[-98,22],[-95,18],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-80,7],[-85,10],[-87,13],[-92,15],[-96,16],[-105,20],[-106,23],[-110,23],[-112,29],[-115,31],[-117,32],[-118,34],[-121,35],[-124,40],[-124,47],[-123,49],[-130,54],[-135,58],[-140,60],[-147,61],[-152,59],[-158,57],[-165,55],[-160,59],[-164,61],[-165,64]],
    groenlandia: [[-73,78],[-60,82],[-40,83],[-22,82],[-18,76],[-22,70],[-30,68],[-40,65],[-43,60],[-48,61],[-53,66],[-55,70],[-60,75]],
    sudAmerica: [[-80,9],[-75,11],[-70,12],[-62,10],[-55,6],[-50,2],[-48,-1],[-40,-3],[-35,-6],[-35,-9],[-39,-14],[-40,-21],[-45,-23],[-48,-26],[-53,-34],[-58,-38],[-62,-39],[-65,-42],[-66,-47],[-69,-51],[-68,-55],[-72,-53],[-75,-48],[-74,-41],[-72,-30],[-71,-18],[-76,-14],[-80,-6],[-81,-3],[-80,1],[-78,4],[-77,8]],
    africa: [[-17,21],[-16,15],[-17,14],[-13,9],[-8,4],[-2,5],[5,6],[9,4],[10,2],[9,-1],[12,-6],[13,-12],[12,-17],[15,-27],[18,-32],[20,-35],[25,-34],[31,-29],[33,-25],[35,-22],[35,-17],[40,-15],[40,-10],[39,-5],[42,-1],[46,2],[51,11],[44,11],[43,13],[39,16],[37,21],[35,25],[33,28],[32,31],[25,32],[20,31],[15,32],[10,34],[10,37],[3,37],[-2,35],[-6,36],[-10,30],[-13,27]],
    madagascar: [[44,-13],[50,-15],[49,-20],[47,-25],[44,-23],[43,-17]],
    eurasia: [[-9,39],[-9,43],[-2,44],[-1,46],[-4,48],[2,51],[5,53],[8,54],[8,57],[10,58],[12,56],[13,54],[19,55],[21,57],[24,60],[22,61],[21,64],[25,66],[23,66],[18,63],[13,65],[15,69],[20,70],[28,71],[33,69],[40,67],[44,68],[54,69],[60,70],[68,73],[73,72],[80,73],[87,75],[100,77],[106,77],[113,74],[120,73],[130,71],[140,72],[150,71],[160,70],[170,70],[180,69],[180,65],[177,64],[170,60],[163,60],[162,57],[156,51],[156,57],[160,61],[155,59],[143,59],[137,54],[141,52],[140,48],[135,43],[130,42],[129,37],[127,35],[126,38],[125,40],[121,39],[122,37],[119,35],[121,32],[122,30],[120,26],[117,23],[111,21],[108,22],[106,18],[109,12],[105,9],[103,10],[100,13],[100,8],[104,2],[101,3],[98,8],[98,16],[94,17],[92,22],[90,22],[87,21],[80,16],[80,10],[77,8],[73,16],[73,21],[69,22],[66,25],[62,25],[57,26],[56,27],[50,30],[48,30],[50,26],[52,24],[56,26],[59,23],[56,18],[52,16],[45,13],[43,13],[40,20],[37,25],[34,28],[35,32],[36,36],[30,37],[27,37],[26,40],[24,38],[22,37],[21,39],[19,41],[16,40],[18,40],[16,38],[12,38],[15,41],[12,44],[13,45],[9,44],[6,43],[3,43],[3,42],[0,39],[-1,37],[-5,36],[-9,37]],
    granBretagna: [[-5,50],[1,51],[2,53],[-2,56],[-2,58],[-5,59],[-6,57],[-5,55],[-3,54],[-5,52]],
    irlanda: [[-10,52],[-6,52],[-6,55],[-8,55],[-10,54]],
    islanda: [[-24,65],[-14,66],[-14,64],[-22,63]],
    giappone: [[130,31],[132,34],[135,34],[140,35],[141,38],[142,42],[145,44],[141,45],[140,41],[139,38],[136,36],[133,35],[130,33]],
    sumatra: [[95,5],[98,4],[104,-2],[106,-6],[102,-4],[96,2]],
    borneo: [[109,1],[111,2],[117,7],[119,5],[118,1],[116,-4],[111,-3],[109,-1]],
    giava: [[105,-6],[114,-7],[114,-8],[106,-7]],
    nuovaGuinea: [[131,-1],[138,-2],[145,-5],[150,-10],[143,-9],[138,-8],[132,-4]],
    australia: [[114,-22],[114,-26],[115,-34],[118,-35],[124,-34],[131,-31],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-32],[153,-26],[150,-22],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[136,-12],[131,-11],[127,-14],[125,-15],[122,-18]],
    nuovaZelanda: [[172,-34],[175,-37],[178,-38],[175,-41],[171,-45],[167,-46],[170,-43],[173,-40]],
  };
  const ACQUE = [[[47,45],[50,46],[53,45],[54,40],[54,37],[50,37],[49,40],[47,43]], [[28,44],[30,46],[34,46],[38,47],[41,42],[36,41],[31,41],[28,42]], [[-95,59],[-87,64],[-80,63],[-77,60],[-79,55],[-82,52],[-88,56],[-93,57]], [[48,30],[50,26],[52,24],[56,26],[56,27],[50,30]]];
  const DESERTI = [[10, 23, 24, 9], [45, 22, 10, 7], [133, -25, 12, 7], [-112, 34, 6, 4], [62, 40, 10, 5], [103, 42, 12, 4], [-70, -24, 3, 8], [20, -24, 6, 5]];   // [lon, lat, ampiezza lon, ampiezza lat]
  const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 1024; const tg = tc.getContext('2d');
  const X = lon => (lon + 180) / 360 * 2048, Y = lat => (90 - lat) / 180 * 1024;
  { const gr = tg.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#2f6fb8'); gr.addColorStop(0.5, '#3a8ad8'); gr.addColorStop(1, '#2f6fb8'); tg.fillStyle = gr; tg.fillRect(0, 0, 2048, 1024); }
  const poly = (pts, fill) => { tg.beginPath(); pts.forEach(([lo, la], i) => i ? tg.lineTo(X(lo), Y(la)) : tg.moveTo(X(lo), Y(la))); tg.closePath(); tg.fillStyle = fill; tg.fill(); };
  // bassi fondali chiari intorno alle coste
  tg.save(); tg.filter = 'blur(10px)'; Object.values(TERRE).forEach(p => { tg.lineWidth = 14; tg.strokeStyle = 'rgba(120,190,240,0.8)'; tg.beginPath(); p.forEach(([lo, la], i) => i ? tg.lineTo(X(lo), Y(la)) : tg.moveTo(X(lo), Y(la))); tg.closePath(); tg.stroke(); }); tg.restore();
  Object.values(TERRE).forEach(p => poly(p, '#5f9e4c'));
  // deserti e foreste: macchie sfumate dentro le terre
  tg.save(); tg.globalCompositeOperation = 'source-atop';
  DESERTI.forEach(([lo, la, a, b]) => { const gr = tg.createRadialGradient(X(lo), Y(la), 0, X(lo), Y(la), a * 5.7); gr.addColorStop(0, 'rgba(214,190,128,0.95)'); gr.addColorStop(1, 'rgba(214,190,128,0)'); tg.save(); tg.translate(X(lo), Y(la)); tg.scale(1, b / a); tg.translate(-X(lo), -Y(la)); tg.fillStyle = gr; tg.fillRect(X(lo) - a * 6, Y(la) - a * 6, a * 12, a * 12); tg.restore(); });
  [[-60, -5, 14], [20, 0, 8], [105, 0, 10], [100, 60, 30], [-100, 55, 25]].forEach(([lo, la, a]) => { const gr = tg.createRadialGradient(X(lo), Y(la), 0, X(lo), Y(la), a * 5.7); gr.addColorStop(0, 'rgba(46,110,52,0.7)'); gr.addColorStop(1, 'rgba(46,110,52,0)'); tg.fillStyle = gr; tg.fillRect(X(lo) - a * 6, Y(la) - a * 6, a * 12, a * 12); });
  tg.restore();
  ACQUE.forEach(p => poly(p, '#3a8ad8'));
  poly(TERRE.groenlandia, '#eef3f6');
  // Antartide (bordo mosso) e ghiaccio artico
  tg.beginPath(); tg.moveTo(0, 1024); for (let lo = -180; lo <= 180; lo += 4) tg.lineTo(X(lo), Y(-70 + 3 * Math.sin(lo * 0.09) + 2 * Math.sin(lo * 0.23))); tg.lineTo(2048, 1024); tg.closePath(); tg.fillStyle = '#eef3f6'; tg.fill();
  { const gr = tg.createLinearGradient(0, 0, 0, Y(78)); gr.addColorStop(0, 'rgba(238,243,246,1)'); gr.addColorStop(1, 'rgba(238,243,246,0)'); tg.fillStyle = gr; tg.fillRect(0, 0, 2048, Y(78)); }
  const gtx = new THREE.CanvasTexture(tc); gtx.colorSpace = THREE.SRGBColorSpace; gtx.anisotropy = 8;
  const globo = mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: gtx, roughness: 0.55 }), asse);
  const ottone = std(0xd8a848, { metalness: 0.6, roughness: 0.3 });
  const mer = mesh(new THREE.TorusGeometry(1.1, 0.03, 10, 64, Math.PI * 1.25), ottone, asse); mer.rotation.z = -Math.PI * 0.62;
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), ottone, scene, V(0, -0.45, 0));
  mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.16, 32), std(0x7a5236, { roughness: 0.6 }), scene, V(0, -0.78, 0));
  // punto interrogativo (testo su un piano, sempre verso la camera)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.font = '700 220px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = '#0c1c4a'; g.lineJoin = 'round';
  g.strokeText('?', 128, 140); g.fillStyle = '#ffd23a'; g.fillText('?', 128, 140);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const qm = mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), scene);
  const qg = glow(0xffe890, scene, 0.9);
  // salti: da un punto della superficie all'altro (angoli sulla parte visibile)
  const PUNTI = [[-0.6, 0.5], [0.5, 0.75], [0.1, 0.2], [-0.4, -0.1], [0.65, 0.15], [-0.1, 0.85], [0.45, -0.2], [-0.65, 0.3], [0.2, 0.55], [-0.3, 0.6]];
  const sup = ([a, e]) => V(Math.sin(a) * Math.cos(e) * 1.0, 0.9 + Math.sin(e) * 1.0, Math.cos(a) * Math.cos(e) * 1.0);
  const CAM = track([[81.0, [0.0, 1.0, 9.8, 0, 0.75]], [90.3, [0.4, 1.0, 8.4, 0, 0.8]]]);

  function aggiorna(tn, t) {
    const cc = CAM(t); camera.position.set(cc[0] + Math.sin(tn * 0.3) * 0.03, cc[1], cc[2]); camera.lookAt(cc[3], cc[4], 0);
    globo.rotation.y = tn * 0.2;
    const T = 0.75, s = (t - 78.0) / T, k = Math.floor(s), u = s - k, a = PUNTI[((k % 10) + 10) % 10], b = PUNTI[((k + 1) % 10 + 10) % 10];
    const vis = smooth(ramp(t, 78.0, 78.4));
    const pa = sup(a), pb = sup(b), p = pa.clone().lerp(pb, smooth(u)); const n = p.clone().sub(V(0, 0.9, 0)).normalize();
    p.addScaledVector(n, 0.38 + 0.55 * Math.sin(Math.PI * u));
    qm.position.copy(p); qm.lookAt(camera.position); qm.scale.setScalar(Math.max(0.001, vis * (1 - 0.12 * Math.sin(Math.PI * u * 2))));
    qm.visible = false; qg.material.opacity = 0;   // v5: niente punto interrogativo (l'indovinello è stato tolto)
  }
  return { scene, camera, aggiorna };
}
