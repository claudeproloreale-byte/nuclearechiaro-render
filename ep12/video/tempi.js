// Puntata 12 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p12 versione 5 del 07/12/2026). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';

// battute (id della scaletta → [inizio, fine]), mezzo secondo di pausa fra una e l'altra.
// La B1 parte a 0,3 s: il primo fotogramma ha già la scritta «Chernobyl / 26 aprile 1986 · ore 1.20».
export const B = {
  b1: [0.3, 4.8], b3: [5.3, 11.8], b4: [12.3, 19.3], b13: [19.8, 27.3], b5: [27.8, 35.8], b6: [36.3, 42.8], b7: [43.3, 49.8],
  b8: [50.3, 57.8], b9: [58.3, 64.8], b14: [65.3, 69.8], b10: [70.3, 77.3], b12: [77.8, 84.8],   // v5: tolta la b11 (indovinello); b12 nuova, 7 s
};
export const ORDINE = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 85.3, END = 86.8;
// senza voce la WARP è l'identità; con la voce arriverà da audio/voice_ep12.py
// v8: l'autore ha allungato le battute B2, B6, B7, B8 (spiegazioni in più): le scene restano sui tempi di scaletta della v7
// e la WARP [t scaletta v7, t video] le stira. B2 8 s, B6 17 s, B7 11 s, B8 9 s: il video passa da 86,8 a 104,8 s.
//   B6: 1:23 in sala fino a 40,0 · pompe (rallentano) fino a 43,0 · indietro e verso il reattore fino a 46,5 · bolle e anello fino a 54,8
//   B7: pulsante fino a 58,0 · barre che scendono, punta di grafite dal 60,0 · B8: zoom nel canale 66,8–71,5, piastra a 72,6
// v9: l'autore ha spostato la frase sulla punta di grafite nella B8: B7 7,5 s, B8 15 s (video 107,3 s).
//   B6: dalle pompe al reattore un solo movimento 43,0–45,6 · B7: pulsante fino a 57,8, barre che scendono
//   B8: punta di grafite 63,3–68,5 · potenza che sale e zoom nel canale 69,0–74,9 · coperchio a 76,0
// v12: VOCE DELL'AUTORE (09/12/2026; dalla v14 p12-voce_B5_rifatta-enhanced-v2.mp3, con la B5 rifatta; pause 0,85 s fra le battute; audio/voice_ep12.py -> audio/warp12.json).
// La WARP della v11 (stima dalla scaletta) è stata composta con una mappa «video v11 -> video con la voce»: inizio e fine delle
// battute e le parole degli eventi (pompe, «Ora l'acqua», «pulsante», «Le barre», «coperchio», «esplosione», «Ad oggi», «Seguimi»).
export const WARP = [[0.0, 0.0], [0.3, 0.3], [3.1, 3.283], [4.8, 6.16], [5.3, 7.26], [11.8, 15.1], [12.3, 16.2], [19.3, 25.14], [19.8, 26.24], [27.3, 35.08], [27.8, 36.18], [35.8, 47.44], [36.3, 48.54], [37.9, 50.67], [39.6, 52.45], [41.4, 54.742], [41.825, 56.24], [41.95, 57.34], [42.8, 64.41], [43.1, 64.801], [43.3, 65.062], [44.38, 66.365], [46.0, 67.64], [47.5455, 71.43], [47.7, 72.53], [49.8, 77.418], [50.1, 77.7], [50.3, 78.14], [50.51, 78.8], [52.4, 81.519], [54.05, 84.438], [54.6, 85.546], [57.8, 88.326], [58.3, 88.93], [61.55, 91.47], [64.8, 95.13], [65.3, 96.23], [69.8, 101.92], [70.3, 103.02], [76.1, 108.15], [77.3, 109.66], [77.8, 112.66], [81.6, 115.73], [84.8, 117.21], [86.8, 119.51]];
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   notte (centrale di Chernobyl, B1) → sala controllo (orologio 1:20) → impianto in sezione (B2–B3) → atomi con lo xeno (B4)
//   → impianto (B5) → sala (1:23) → impianto (B6) → sala (pulsante, B7) → impianto (B7–B9) → notte, edificio squarciato
//   (B9–B10) → Pripyat (B11) → mappamondo (B12) → collina con la centrale italiana (B13)
export const SWITCH = [
  [3.9, 'sala', 0, 0.2], [5.1, 'turb', 1, 0.3], [8.6, 'imp', 1, 0.3], [19.6, 'atomi', 1, 0.3], [27.6, 'imp', 1, 0.3], [36.05, 'sala', 1, 0.3], [37.9, 'imp', 1, 0.3],
  [43.1, 'sala', 1, 0.3], [46.0, 'imp', 1, 0.3], [61.5, 'notte', 0, 0.2], [70.1, 'prip', 1, 0.3], [77.6, 'globo', 1, 0.3],
];
export const START_WORLD = 'notte';
