// Puntata 13 — MAPPA D'EUROPA del 1986 (stile della mappa della puntata 11, toni scuri): terre in rilievo sul mare,
// coste semplificate a mano (lon, lat), senza confini. Proiezione: x = (lon − 15)·0,62, z = −(lat − 52).
//   B2 (5,6–9,2):   punto rosso su Chernobyl, linea tratteggiata verso nord-ovest fino a Forsmark (Svezia), scritta
//                   «Forsmark, Svezia» piccola (stesso carattere del titolo); km e calendario nel primo piano
//   B8 (49,6–54,6): la nube parte dall'Ucraina e si allarga con il vento: prima a nord (Scandinavia), poi verso sud e ovest;
//                   dove passano le nuvole di pioggia il terreno si macchia (Svezia, Europa centrale, Alpi, Grecia)
//   B9 (57,1–59,6): la camera scende sull'Italia, la nube scende dalle Alpi, l'Italia si accende di un verde più chiaro
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';

export const LINEA = [6.3, 7.9], ETICHETTA = [7.6, 9.4], NUBE = [49.8, 54.4], ITALIA_ON = [57.6, 58.6];
const P = (lon, lat, y = 0) => V((lon - 15) * 0.62, y, -(lat - 52));
const CHERNOBYL = [30.1, 51.39], FORSMARK = [18.17, 60.41];

// costa del continente, da Gibilterra verso nord e poi in senso antiorario intorno a tutta l'Europa, l'Africa del nord e
// il Mediterraneo (il Mediterraneo e il Mar Nero restano fuori, collegati all'oceano dallo stretto di Gibilterra)
const ITALIA11 = [[7.53, 43.79], [8.0, 43.88], [8.4, 44.2], [8.93, 44.41], [9.5, 44.2], [9.85, 44.07], [10.2, 43.9], [10.3, 43.55], [10.52, 42.94], [11.1, 42.55], [11.2, 42.42], [11.8, 42.1], [12.3, 41.7], [12.6, 41.45], [13.05, 41.25], [13.55, 41.2], [13.9, 41.05], [14.1, 40.85], [14.26, 40.83], [14.45, 40.75], [14.35, 40.6], [14.7, 40.65], [14.95, 40.4], [14.95, 40.22], [15.3, 40.03], [15.65, 40.05], [15.8, 39.7], [16.05, 39.3], [16.1, 38.95], [16.2, 38.75], [15.85, 38.65], [15.9, 38.45], [15.65, 38.2], [15.63, 38.0], [15.9, 37.93], [16.06, 37.93], [16.25, 38.2], [16.55, 38.45], [16.6, 38.8], [17.1, 38.92], [17.15, 39.15], [17.05, 39.45], [16.6, 39.65], [16.5, 39.8], [16.9, 40.4], [17.25, 40.45], [17.5, 40.3], [17.95, 40.15], [18.0, 39.95], [18.36, 39.8], [18.5, 40.1], [18.45, 40.25], [17.95, 40.65], [17.5, 40.85], [16.87, 41.13], [16.2, 41.4], [15.9, 41.6], [16.05, 41.75], [16.18, 41.88], [15.95, 41.95], [15.2, 41.93], [14.75, 42.1], [14.4, 42.4], [14.0, 42.75], [13.75, 43.2], [13.5, 43.62], [12.9, 43.9], [12.5, 44.2], [12.25, 44.6], [12.4, 44.95], [12.55, 45.15], [12.35, 45.4], [12.65, 45.55], [13.1, 45.75], [13.6, 45.75], [13.77, 45.6]];
const ITALIA_CONFINE = [[13.9, 45.65], [13.6, 45.95], [13.6, 46.2], [13.7, 46.52], [12.7, 46.65], [12.25, 47.05], [11.6, 47.0], [11.0, 46.77], [10.45, 46.85], [10.45, 46.55], [10.15, 46.25], [9.6, 46.3], [9.3, 46.5], [9.05, 45.85], [8.75, 46.0], [8.6, 46.2], [8.45, 46.45], [8.1, 46.25], [7.85, 45.92], [7.05, 45.9], [6.8, 45.7], [7.1, 45.25], [6.65, 45.05], [7.0, 44.85], [6.9, 44.4], [7.7, 44.15]];
const CONTINENTE = [
  [-5.6, 36.0], [-6.3, 36.5], [-7.4, 37.2], [-8.9, 37.0], [-8.8, 38.4], [-9.5, 38.8], [-9.0, 40.0], [-8.7, 41.5], [-8.9, 42.5], [-9.3, 43.0], [-8.2, 43.6], [-7.0, 43.6], [-5.5, 43.5], [-3.8, 43.5], [-1.8, 43.4],
  [-1.4, 44.5], [-1.2, 45.6], [-1.2, 46.2], [-2.1, 46.8], [-2.5, 47.3], [-3.5, 47.7], [-4.5, 47.9], [-4.7, 48.4], [-3.2, 48.8], [-2.0, 48.6], [-1.5, 48.7], [-1.9, 49.7], [-1.2, 49.4], [0.2, 49.5], [1.1, 50.0], [1.6, 50.4], [1.9, 51.0],
  [2.5, 51.1], [3.4, 51.4], [4.0, 51.9], [4.7, 52.8], [5.0, 53.3], [6.0, 53.45], [7.0, 53.5], [8.0, 53.6], [8.6, 53.9], [8.9, 54.3], [8.6, 55.0], [8.2, 55.5], [8.1, 56.3], [8.2, 56.9], [9.5, 57.1], [10.6, 57.7], [10.4, 57.2], [10.3, 56.6], [10.9, 56.4], [10.0, 55.7], [9.6, 55.1], [9.9, 54.8], [10.9, 54.4], [11.0, 54.0], [12.0, 54.2], [13.0, 54.5], [14.2, 53.9], [15.5, 54.2], [17.0, 54.7], [18.4, 54.8], [18.6, 54.4], [19.6, 54.4], [20.5, 54.9], [21.2, 55.2], [21.1, 56.0], [21.0, 56.8], [21.6, 57.5], [22.6, 57.8], [23.3, 57.1], [24.1, 57.1], [24.4, 57.9], [24.0, 58.3], [23.5, 58.6], [23.4, 59.2], [24.5, 59.5], [25.8, 59.6], [27.5, 59.4], [28.0, 59.5], [29.8, 59.9],
  [29.0, 60.2], [28.0, 60.5], [26.5, 60.4], [25.0, 60.2], [23.4, 59.95], [22.9, 60.0], [21.4, 60.6], [21.5, 61.5], [21.3, 62.2], [21.1, 62.8], [21.6, 63.2], [22.4, 63.8], [23.6, 64.4], [24.5, 64.9], [25.4, 65.1], [25.3, 65.5], [24.6, 65.8], [23.5, 65.8], [22.3, 65.9], [21.5, 65.4], [21.0, 64.8], [20.8, 64.2], [19.8, 63.7], [18.9, 63.2], [18.0, 62.6], [17.4, 61.7], [17.2, 61.0], [17.3, 60.6], [18.3, 60.4], [18.9, 59.9], [18.4, 59.4], [17.9, 58.9], [16.8, 58.7], [16.5, 57.9], [16.4, 57.0], [15.9, 56.2], [14.7, 56.2], [14.2, 55.4], [13.0, 55.4], [12.9, 55.8], [12.6, 56.2], [12.4, 56.6], [11.9, 57.4], [11.6, 58.1], [11.2, 59.1], [10.6, 59.4], [10.4, 59.0], [9.6, 59.0], [8.3, 58.1], [7.0, 58.0], [5.6, 58.6], [5.3, 59.3], [5.0, 60.2], [4.9, 61.0], [5.0, 62.0], [6.0, 62.5], [7.0, 62.9], [8.0, 63.3], [9.6, 63.8], [10.5, 64.5], [11.5, 65.0], [12.4, 66.0], [13.4, 67.0], [14.6, 67.8], [15.4, 68.4], [16.0, 68.9], [17.5, 69.4], [19.0, 69.9], [20.5, 70.1], [22.0, 70.3], [23.8, 70.6], [25.8, 71.1], [27.5, 70.9], [28.8, 70.9], [30.0, 70.0], [31.0, 69.8], [33.0, 69.3], [35.5, 69.1], [38.0, 68.4], [40.2, 67.7], [41.0, 66.8], [40.0, 66.2], [38.5, 66.0], [35.5, 66.3], [34.5, 65.6], [34.8, 64.5], [36.5, 64.0], [37.8, 64.4], [39.5, 64.6], [40.5, 64.6], [42.0, 66.2], [44.0, 66.2], [46, 67], [60, 70],
  [60, 20], [-20, 20], [-16.5, 24], [-13.2, 27.6], [-11.0, 28.4], [-9.8, 29.9], [-9.6, 31.5], [-8.5, 33.3], [-6.8, 34.0], [-5.9, 35.8],
  [-5.3, 35.9], [-4.0, 35.2], [-2.0, 35.1], [0.0, 35.9], [1.5, 36.5], [3.0, 36.8], [5.0, 36.8], [7.0, 37.0], [9.0, 37.3], [10.3, 37.0], [11.0, 36.8], [10.5, 36.0], [11.1, 35.2], [10.2, 34.3], [10.9, 33.7], [12.0, 32.9], [15.2, 32.3], [15.6, 31.5], [17.5, 31.0], [19.0, 30.3], [20.1, 31.0], [20.0, 32.2], [21.5, 32.9], [23.0, 32.6], [25.0, 31.6], [27.0, 31.4], [29.0, 30.9], [31.0, 31.5], [32.3, 31.3], [34.2, 31.3], [34.6, 32.0], [35.0, 33.0], [35.6, 34.5], [35.9, 35.5], [36.2, 36.6],
  [35.0, 36.7], [34.0, 36.3], [33.0, 36.1], [32.0, 36.6], [30.6, 36.8], [29.6, 36.2], [28.3, 36.7], [27.4, 37.0], [27.2, 37.9], [26.4, 38.3], [26.8, 38.8], [26.2, 39.4], [26.2, 39.9], [26.6, 40.15], [27.5, 40.35], [29.0, 40.4], [29.1, 41.0],
  [30.5, 41.1], [32.5, 41.8], [34.0, 42.0], [35.2, 41.7], [36.8, 41.3], [38.5, 40.9], [40.5, 41.0], [41.6, 41.5], [41.6, 42.5], [40.0, 43.4], [38.5, 44.4], [37.3, 44.8], [36.6, 45.2], [35.4, 45.0], [34.3, 44.5], [33.5, 44.5], [33.4, 45.2], [32.5, 45.4], [33.6, 45.9], [32.0, 46.1], [31.0, 46.6], [30.7, 46.5], [30.2, 45.8], [29.7, 45.3], [29.6, 44.8], [28.7, 44.3], [28.6, 43.4], [27.9, 43.0], [27.9, 42.2], [28.1, 41.6], [29.0, 41.2],
  [28.0, 41.0], [27.0, 40.95], [26.6, 40.45], [26.2, 40.25], [26.0, 40.6], [25.0, 40.9], [24.0, 40.8], [23.0, 40.5], [22.7, 40.6], [22.6, 40.0], [23.3, 39.2], [22.9, 38.9], [24.0, 38.2], [23.2, 38.0], [22.8, 37.5], [23.2, 36.5], [22.5, 36.4], [21.7, 36.8], [21.6, 37.7], [21.1, 38.4], [20.7, 38.9], [20.2, 39.6], [19.5, 40.3], [19.4, 41.0], [19.6, 41.8], [19.1, 42.1], [18.5, 42.45], [17.6, 43.0], [16.4, 43.5], [15.9, 43.7], [15.2, 44.3], [14.9, 45.0], [14.3, 45.3], [13.9, 44.8], [13.6, 45.1],
  ...ITALIA11.slice().reverse(),
  [7.0, 43.55], [6.6, 43.2], [5.95, 43.1], [5.35, 43.3], [4.6, 43.4], [3.7, 43.4], [3.2, 43.2], [3.05, 42.8], [3.15, 42.43], [3.2, 41.9], [2.2, 41.4], [1.0, 41.0], [0.9, 40.7], [0.0, 39.9], [-0.3, 39.4], [0.2, 38.8], [-0.5, 38.3], [-0.8, 37.6], [-1.6, 37.3], [-2.1, 36.7], [-3.3, 36.7], [-4.4, 36.7], [-5.0, 36.4],
];
const ISOLE = {
  gb: [[-5.7, 50.05], [-5.2, 49.96], [-4.15, 50.35], [-3.6, 50.25], [-3.0, 50.7], [-2.45, 50.55], [-1.9, 50.7], [-1.3, 50.75], [-0.8, 50.73], [-0.1, 50.8], [0.25, 50.73], [0.97, 50.92], [1.35, 51.12], [1.45, 51.38], [0.6, 51.5], [1.1, 51.8], [1.35, 51.95], [1.75, 52.48], [1.5, 52.95], [0.3, 52.95], [0.2, 53.4], [0.1, 53.6], [-0.08, 54.1], [-0.6, 54.48], [-1.15, 54.62], [-1.4, 55.0], [-2.0, 55.77], [-2.6, 56.05], [-2.6, 56.3], [-2.9, 56.45], [-2.05, 57.15], [-1.78, 57.5], [-2.0, 57.7], [-3.5, 57.7], [-4.2, 57.5], [-3.8, 57.8], [-3.1, 58.45], [-3.05, 58.65], [-5.0, 58.62], [-5.3, 58.2], [-5.7, 57.6], [-5.7, 57.3], [-5.8, 56.75], [-5.6, 56.4], [-5.7, 55.3], [-5.1, 55.7], [-4.65, 55.45], [-5.0, 54.85], [-4.4, 54.7], [-3.6, 54.95], [-3.55, 54.42], [-3.2, 54.1], [-2.9, 54.05], [-3.05, 53.8], [-3.05, 53.4], [-3.3, 53.35], [-4.3, 53.4], [-4.75, 52.8], [-4.1, 52.4], [-4.7, 52.1], [-5.3, 51.88], [-5.1, 51.7], [-4.0, 51.6], [-3.15, 51.45], [-2.7, 51.5], [-3.1, 51.2], [-4.2, 51.2], [-4.5, 51.0], [-4.95, 50.55], [-5.5, 50.2]],
  irlanda: [[-10.0, 51.6], [-8.5, 51.6], [-6.3, 52.2], [-6.0, 53.2], [-6.2, 54.0], [-5.5, 54.6], [-6.2, 55.2], [-7.4, 55.3], [-8.5, 54.6], [-8.6, 54.2], [-10.0, 54.2], [-9.8, 53.5], [-10.2, 52.8], [-9.5, 52.5]],
  islanda: [[-24, 65.5], [-22, 66.4], [-18, 66.2], [-15, 66.4], [-13.6, 65.3], [-14.5, 64.4], [-18, 63.4], [-21, 63.8], [-22.7, 64.0]],
  sicilia: [[15.65, 38.27], [15.3, 37.85], [15.1, 37.5], [15.25, 37.2], [15.3, 37.05], [15.1, 36.68], [14.5, 36.75], [14.25, 37.06], [13.6, 37.2], [12.95, 37.55], [12.45, 37.7], [12.5, 38.0], [12.85, 38.12], [13.1, 38.2], [13.36, 38.13], [13.75, 37.97], [14.3, 38.02], [14.75, 38.15], [15.24, 38.27]],
  sardegna: [[9.2, 41.25], [9.5, 41.05], [9.65, 40.85], [9.72, 40.38], [9.68, 39.95], [9.55, 39.4], [9.52, 39.12], [9.1, 39.2], [8.88, 38.88], [8.6, 38.95], [8.4, 39.1], [8.45, 39.5], [8.5, 39.9], [8.4, 40.3], [8.15, 40.6], [8.2, 40.95], [8.65, 40.9], [8.9, 41.1]],
  corsica: [[9.4, 43.0], [9.55, 42.6], [9.4, 41.95], [9.25, 41.4], [8.8, 41.55], [8.6, 41.9], [8.6, 42.25], [8.7, 42.6], [9.3, 42.7]],
  creta: [[23.5, 35.3], [24.3, 35.5], [25.5, 35.35], [26.3, 35.25], [25.5, 35.0], [24.5, 35.15], [23.6, 35.2]],
  cipro: [[32.3, 34.8], [33.0, 34.6], [34.0, 35.0], [34.6, 35.7], [33.3, 35.3], [32.3, 35.1]],
  gotland: [[18.1, 57.3], [18.7, 57.9], [19.0, 57.7], [18.4, 56.9]],
  selandia: [[11.0, 55.4], [12.1, 56.1], [12.6, 55.7], [12.1, 55.0], [11.2, 55.2]],
  fionia: [[9.8, 55.3], [10.6, 55.6], [10.8, 55.2], [10.2, 55.0]],
  maiorca: [[2.4, 39.6], [3.1, 39.95], [3.45, 39.7], [3.0, 39.3]],
};
// macchie di ricaduta [lon, lat, raggio in gradi, tempo] (dove ha piovuto): Bielorussia e Ucraina, Svezia (Gävle),
// Finlandia, Norvegia centrale, Polonia, Baviera e Austria, Svizzera e nord Italia, Grecia del nord
const MACCHIE = [[29.0, 52.4, 2.4, 50.0], [30.5, 50.5, 1.6, 50.1], [26.5, 53.4, 1.3, 50.3], [17.0, 60.8, 1.6, 50.9], [23.5, 61.5, 1.4, 51.0], [12.0, 63.2, 1.3, 51.3],
  [19.5, 51.5, 1.1, 51.8], [12.0, 48.2, 1.4, 52.4], [14.0, 47.4, 1.6, 52.6], [9.0, 46.6, 1.2, 53.2], [10.5, 45.8, 1.3, 53.6], [13.0, 46.2, 1.0, 53.5], [22.5, 40.8, 1.3, 53.8], [19.0, 47.2, 0.9, 52.8]];
// nuvole di pioggia [lon, lat, tempo]
const PIOGGE = [[17.2, 60.7, 50.6], [12.8, 47.8, 52.1], [10.2, 46.0, 53.2], [22.5, 40.9, 53.6]];

// confini del 1986 (semplificati a mano, solo i principali): disegnati come linee chiare sottili sulla texture delle terre
const CONFINI = [
  [[11.4, 58.9], [12.5, 60.5], [12.2, 61.0], [12.3, 62.3], [12.1, 63.6], [13.9, 64.5], [14.1, 65.1], [15.4, 66.3], [16.4, 67.5], [17.9, 68.4], [19.9, 68.4], [20.6, 69.1]],
  [[20.6, 69.1], [21.0, 69.0], [22.4, 68.5], [23.6, 67.9], [23.9, 66.8], [24.1, 65.8]],
  [[20.6, 69.1], [21.5, 69.3], [23.0, 68.7], [24.9, 68.6], [26.0, 69.7], [27.8, 70.0], [28.6, 69.9], [29.2, 69.5], [28.9, 69.0]],
  [[28.9, 69.0], [28.5, 68.1], [30.0, 67.7], [29.1, 66.9], [30.1, 65.7], [29.7, 64.8], [30.5, 64.2], [30.0, 63.6], [31.5, 62.9], [29.2, 61.3], [27.8, 60.5]],
  [[28.0, 59.5], [27.4, 58.9], [27.6, 57.9], [28.1, 57.5], [27.7, 56.7], [28.2, 56.2], [30.9, 55.6], [31.0, 54.0], [32.7, 53.3], [31.8, 52.1], [33.8, 52.4], [34.4, 51.2], [35.4, 50.6], [36.6, 50.2], [38.2, 50.0], [40.1, 49.6], [39.7, 48.0], [38.2, 47.1]],
  [[23.6, 51.5], [25.0, 51.9], [27.0, 51.6], [28.6, 51.4], [30.5, 51.3], [31.8, 52.1]],
  [[19.6, 54.4], [22.8, 54.4], [23.5, 54.0], [23.6, 53.1], [23.9, 52.7], [23.2, 52.3], [23.6, 51.5], [24.1, 50.8], [23.5, 50.3], [22.6, 49.6], [22.9, 49.0]],
  [[23.5, 54.0], [24.5, 53.9], [25.8, 54.2], [26.6, 55.6], [28.2, 56.2]], [[21.0, 56.1], [23.0, 56.3], [25.0, 56.2], [26.6, 55.6]], [[24.3, 57.9], [25.5, 57.9], [26.5, 57.6], [27.6, 57.9]],
  [[22.9, 49.0], [22.6, 48.1], [24.0, 47.95], [26.6, 48.3], [27.5, 48.5], [29.2, 47.9], [29.6, 46.4], [28.9, 46.0], [28.2, 45.5], [29.6, 45.3]],
  [[14.2, 53.9], [14.4, 53.3], [14.6, 52.6], [14.7, 52.1], [15.0, 51.0]], [[15.0, 51.0], [16.3, 50.7], [16.7, 50.2], [18.0, 50.0], [18.9, 49.5], [20.0, 49.2], [21.3, 49.4], [22.6, 49.1], [22.9, 49.0]],
  [[8.6, 54.9], [9.9, 54.8]], [[6.0, 53.45], [7.1, 52.2], [6.0, 51.0], [6.1, 50.1], [6.5, 49.5], [8.2, 49.0], [7.6, 47.6]],
  [[15.0, 51.0], [14.3, 51.0], [12.1, 50.3], [12.5, 49.6], [13.8, 48.8], [13.0, 48.3], [12.9, 47.5], [10.4, 47.5], [9.6, 47.5], [7.6, 47.6]],
  [[13.8, 48.8], [15.0, 49.0], [16.9, 48.6], [18.0, 49.0], [18.9, 49.5]], [[16.9, 48.6], [17.1, 48.0], [16.5, 47.5], [16.1, 46.9], [14.6, 46.4], [13.7, 46.5]], [[9.6, 47.5], [9.5, 47.1], [10.45, 46.85]],
  [[2.5, 51.1], [3.2, 50.7], [4.2, 49.95], [5.8, 49.5], [6.5, 49.5]], [[7.6, 47.6], [6.9, 47.4], [6.1, 46.4], [6.8, 45.7]], [[-1.8, 43.4], [-0.6, 42.8], [1.4, 42.6], [3.15, 42.43]],
  [[-8.9, 42.0], [-8.2, 42.1], [-6.4, 41.9], [-6.9, 41.0], [-7.0, 39.6], [-7.4, 39.4], [-7.0, 38.0], [-7.4, 37.2]],
  [[16.1, 46.9], [16.6, 46.5], [18.8, 45.9], [20.3, 46.15], [21.6, 46.9], [22.6, 48.1]], [[17.1, 48.0], [18.8, 47.8], [20.0, 48.3], [22.1, 48.4]],
  [[20.3, 46.15], [21.4, 45.0], [22.7, 44.6], [24.0, 43.7], [26.1, 43.9], [27.7, 44.0], [28.6, 43.7]], [[22.7, 44.6], [22.4, 43.0], [22.4, 41.4]],
  [[22.4, 41.4], [24.0, 41.5], [26.3, 41.7], [28.0, 42.0]], [[26.3, 41.7], [26.0, 40.6]], [[20.0, 39.7], [20.9, 40.9], [22.4, 41.1], [22.4, 41.4]], [[19.4, 42.1], [20.0, 42.6], [20.9, 42.2], [20.5, 41.0], [20.0, 39.7]],
  [[13.6, 45.5], [15.2, 45.5], [16.5, 46.5]], [[13.77, 45.6], [13.9, 45.65], [13.6, 45.95], [13.6, 46.2], [13.7, 46.52], [12.7, 46.65], [12.25, 47.05], [11.6, 47.0], [11.0, 46.77], [10.45, 46.85], [10.45, 46.55], [10.15, 46.25], [9.6, 46.3], [9.3, 46.5], [9.05, 45.85], [8.75, 46.0], [8.6, 46.2], [8.45, 46.45], [8.1, 46.25], [7.85, 45.92], [7.05, 45.9], [6.8, 45.7], [7.1, 45.25], [6.65, 45.05], [7.0, 44.85], [6.9, 44.4], [7.7, 44.15], [7.53, 43.79]],
];
const dentro = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; };

export function creaEuropa() {
  setSeed(1302);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 2, 500);   // v4: near più lontano, niente sfarfallio dei laghi scene.add(camera); addFade(camera);
  gradientBg(scene, 0x0b1424, 0x23385a);
  scene.add(new THREE.HemisphereLight(0xc8d6ea, 0x283038, 1.5));
  const sole = new THREE.DirectionalLight(0xfff0dc, 1.6); sole.position.set(-20, 40, 25); scene.add(sole);
  // mare scuro con le increspature
  const mareTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'); k.fillStyle = '#0f2440'; k.fillRect(0, 0, 512, 512);
    k.strokeStyle = 'rgba(255,255,255,0.06)'; k.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = rnd() * 512, y = rnd() * 512; k.beginPath(); k.arc(x, y, 14, 0.2 * Math.PI, 0.8 * Math.PI); k.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); return t; })();
  { const m = mesh(new THREE.PlaneGeometry(200, 200), std(0xffffff, { map: mareTex, roughness: 0.45, metalness: 0.1 }), scene, V(0, -0.06, 0)); m.rotation.x = -Math.PI / 2; }
  // terre: un'unica estrusione con una texture (verde scuro, montagne più chiare, macchie di ricaduta disegnate sopra)
  const X0 = -25, X1 = 61, Y0 = 19, Y1 = 73;   // area della texture in gradi
  const TW = 2048, TH = 1536, tc = document.createElement('canvas'); tc.width = TW; tc.height = TH; const tg = tc.getContext('2d');
  const TX = lon => (lon - X0) / (X1 - X0) * TW, TY = lat => (Y1 - lat) / (Y1 - Y0) * TH;
  const base = document.createElement('canvas'); base.width = TW; base.height = TH; const bgx = base.getContext('2d');
  { bgx.fillStyle = '#5a7258'; bgx.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 2600; i++) { const x = rnd() * TW, y = rnd() * TH, r = 6 + rnd() * 30; bgx.fillStyle = `rgba(${rnd() < 0.5 ? '20,40,28' : '90,110,80'},${0.05 + rnd() * 0.06})`; bgx.beginPath(); bgx.arc(x, y, r, 0, 6.29); bgx.fill(); }
    // rilievi: Alpi, Pirenei, Carpazi, Scandinavia, Balcani, Appennino, Caucaso (macchie più chiare e grigie)
    [[10, 46.3, 4.5, 1.0], [0.5, 42.7, 2.5, 0.5], [24.5, 47.0, 2.5, 1.2], [13.5, 64.5, 3.0, 4.0], [8.0, 61.5, 2.2, 1.6], [20.5, 42.5, 2.5, 1.5], [13.5, 42.5, 1.0, 1.5], [43.0, 42.8, 3.5, 0.6], [-4, 40.5, 3.5, 1.5], [33, 39, 5, 1.2]].forEach(([lo, la, a, b]) => {
      bgx.save(); bgx.translate(TX(lo), TY(la)); bgx.scale(1, b / a); const r = a / (X1 - X0) * TW, gr = bgx.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(150,150,130,0.55)'); gr.addColorStop(1, 'rgba(150,150,130,0)'); bgx.fillStyle = gr; bgx.fillRect(-r, -r, 2 * r, 2 * r); bgx.restore(); });
    // deserto a sud
    { const gr = bgx.createLinearGradient(0, TY(36), 0, TY(28)); gr.addColorStop(0, 'rgba(150,130,90,0)'); gr.addColorStop(1, 'rgba(150,130,90,0.7)'); bgx.fillStyle = gr; bgx.fillRect(0, TY(36), TW, TY(19) - TY(36)); }
    // confini e coste (linee chiare): la mappa si legge meglio
    bgx.lineJoin = bgx.lineCap = 'round';
    bgx.strokeStyle = 'rgba(235,240,220,0.55)'; bgx.lineWidth = 2.6; bgx.setLineDash([9, 6]);
    CONFINI.forEach(l => { bgx.beginPath(); l.forEach(([lo, la], i) => i ? bgx.lineTo(TX(lo), TY(la)) : bgx.moveTo(TX(lo), TY(la))); bgx.stroke(); });
    bgx.setLineDash([]); bgx.strokeStyle = 'rgba(225,235,215,0.75)'; bgx.lineWidth = 3.2;
    [CONTINENTE, ...Object.values(ISOLE)].forEach(l => { bgx.beginPath(); l.forEach(([lo, la], i) => i ? bgx.lineTo(TX(lo), TY(la)) : bgx.moveTo(TX(lo), TY(la))); bgx.closePath(); bgx.stroke(); }); }
  const terraTex = new THREE.CanvasTexture(tc); terraTex.colorSpace = THREE.SRGBColorSpace; terraTex.anisotropy = 8;
  const forma = poly => new THREE.Shape(poly.map(([lon, lat]) => new THREE.Vector2((lon - 15) * 0.62, lat - 52)));
  const DEPTH = 0.18;
  const estrudi = (polys, mat, depth = DEPTH, z0 = 0) => { const geo = new THREE.ExtrudeGeometry(polys.map(forma), { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 2 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, z0, 0);
    // coordinate della texture dalla posizione (vista dall'alto)
    const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const lon = p.getX(i) / 0.62 + 15, lat = 52 - p.getZ(i); uv.setXY(i, (lon - X0) / (X1 - X0), (lat - Y0) / (Y1 - Y0)); }
    return mesh(geo, mat, scene); };
  const latoM = std(0x9aa88a, { roughness: 0.9 });
  estrudi([CONTINENTE, ...Object.values(ISOLE)], [std(0xffffff, { map: terraTex, roughness: 0.85 }), latoM]);
  const TOP = DEPTH + 0.03;
  // Italia che si accende (B9): stessa forma, poco sopra, verde più chiaro e trasparente
  const itM = std(0x9ae08a, { transparent: true, opacity: 0, roughness: 0.7, emissive: 0x2a5a20, depthWrite: false });
  const itaPoly = [...ITALIA11, ...ITALIA_CONFINE];
  const ita = estrudi([itaPoly, ISOLE.sicilia, ISOLE.sardegna], itM, 0.02, TOP + 0.005); ita.renderOrder = 3;
  // laghi principali (Ladoga, Onega, Vänern, Vättern): piccoli dischi d'acqua sopra la terra
  const lagoM = std(0x16324f, { roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  [[31.5, 61.0, 1.6, 0.9], [35.4, 61.8, 1.0, 0.7], [13.3, 59.0, 0.9, 0.45], [14.5, 58.3, 0.25, 0.5], ]   // v12: tolti Balaton e Garda (nota: «cosa sono queste due macchioline scure?»).forEach(([lo, la, a, b]) => { const m = mesh(new THREE.CircleGeometry(1, 24), lagoM, scene, P(lo, la, TOP + 0.03)); m.rotation.x = -Math.PI / 2; m.scale.set(a * 0.62, b, 1); });

  // ---------------- punti: Chernobyl (rosso, pulsa) e Forsmark (giallo)
  const puntoCh = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 24), new THREE.MeshStandardMaterial({ color: 0xff3a2a, emissive: 0xff2a10, emissiveIntensity: 0.9 }), scene, P(...CHERNOBYL, TOP + 0.03));
  const alonCh = glow(0xff4a2a, scene, 2.2); alonCh.position.copy(P(...CHERNOBYL, TOP + 0.2));
  const anelli = [0, 1, 2].map(() => { const m = mesh(new THREE.RingGeometry(0.85, 1, 40), basic(0xff4a2a, { transparent: true, opacity: 0, depthWrite: false }), scene, P(...CHERNOBYL, TOP + 0.02)); m.rotation.x = -Math.PI / 2; return m; });
  const puntoFo = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24), new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffa000, emissiveIntensity: 0.8 }), scene, P(...FORSMARK, TOP + 0.03));
  const alonFo = glow(0xffd23a, scene, 1.6); alonFo.position.copy(P(...FORSMARK, TOP + 0.2));
  // linea tratteggiata ad arco da Chernobyl a Forsmark
  const a = P(...CHERNOBYL, TOP + 0.1), b = P(...FORSMARK, TOP + 0.1), m = a.clone().lerp(b, 0.5); m.y += 1.6;
  const curva = new THREE.QuadraticBezierCurve3(a, m, b), nD = 34;
  const trattini = Array.from({ length: nD }, (_, k) => { const d = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.36, 8), basic(0xffffff), scene); const u = (k + 0.5) / nD; d.position.copy(curva.getPointAt(u)); d.quaternion.setFromUnitVectors(V(0, 1, 0), curva.getTangentAt(u)); d.userData.u = u; d.visible = false; return d; });
  // scritta «Forsmark, Svezia» (stesso carattere del titolo, piccola)
  const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 256; const eg = ec.getContext('2d');
  eg.font = '700 120px Macchina'; eg.textAlign = 'center'; eg.textBaseline = 'middle'; eg.lineJoin = 'round'; eg.shadowColor = 'rgba(0,0,0,0.8)'; eg.shadowBlur = 20;
  eg.lineWidth = 8; eg.strokeStyle = 'rgba(12,28,74,0.85)'; eg.strokeText('Forsmark, Svezia', 512, 128); eg.shadowColor = 'transparent'; eg.fillStyle = '#ffd23a'; eg.fillText('Forsmark, Svezia', 512, 128);
  const etx = new THREE.CanvasTexture(ec); etx.colorSpace = THREE.SRGBColorSpace;
  const etichetta = new THREE.Sprite(new THREE.SpriteMaterial({ map: etx, transparent: true, depthTest: false, depthWrite: false })); etichetta.scale.set(8.4, 2.1, 1); etichetta.renderOrder = 10; scene.add(etichetta);
  etichetta.position.copy(P(FORSMARK[0] + 4.6, FORSMARK[1] - 1.7, TOP + 1.2));

  // ---------------- nube: texture ridisegnata a ogni fotogramma su un piano sopra le terre
  const NW = 2048, NH = 1536, nc = document.createElement('canvas'); nc.width = NW; nc.height = NH; const ng = nc.getContext('2d');
  const ntx = new THREE.CanvasTexture(nc); ntx.colorSpace = THREE.SRGBColorSpace;
  const nube = mesh(new THREE.PlaneGeometry((X1 - X0) * 0.62, Y1 - Y0), new THREE.MeshBasicMaterial({ map: ntx, transparent: true, depthWrite: false }), scene, P((X0 + X1) / 2, (Y0 + Y1) / 2, TOP + 0.9));
  nube.rotation.x = -Math.PI / 2; nube.renderOrder = 5;
  const NX = lon => (lon - X0) / (X1 - X0) * NW, NY = lat => (Y1 - lat) / (Y1 - Y0) * NH;
  const DW = NW / 2, DH = NH / 2, dc = document.createElement('canvas'); dc.width = DW; dc.height = DH; const dg = dc.getContext('2d', { willReadFrequently: true });
  const LUT_R = new Uint8ClampedArray(256), LUT_G = new Uint8ClampedArray(256), LUT_B = new Uint8ClampedArray(256), LUT_A = new Uint8ClampedArray(256);
  for (let a = 0; a < 256; a++) { const e = Math.min(1, Math.max(0, (a - 34) / 4)), dens = Math.min(1, Math.max(0, (a - 40) / 120));
    LUT_A[a] = Math.round(255 * e * (0.62 + 0.26 * dens)); LUT_R[a] = Math.round(96 - 40 * dens); LUT_G[a] = Math.round(80 - 36 * dens); LUT_B[a] = Math.round(70 - 32 * dens); }
  // sbuffi della nube: ognuno nasce a Chernobyl e va verso la sua destinazione (prima nord, poi sud-ovest, poi sud)
  const SBUFFI = [];
  const rotta = (t0, pts, n, sp) => { n *= 2; for (let i = 0; i < n; i++) SBUFFI.push({ t0: t0 + i * 0.03, pts, sp: sp * (0.8 + 0.4 * hash(SBUFFI.length * 1.3)), off: [(hash(SBUFFI.length * 2.1) - 0.5) * 3, (hash(SBUFFI.length * 3.7) - 0.5) * 2.2], r: 0.8 + hash(SBUFFI.length * 4.9) * 1.3 }); };
  rotta(49.8, [CHERNOBYL, [27, 54.5], [22, 58.5], [18, 61.5], [22, 63.5]], 14, 1.0);
  rotta(50.2, [CHERNOBYL, [26, 55.5], [24, 60.5], [27, 63], [13, 63.5]], 8, 0.9);
  rotta(51.0, [CHERNOBYL, [25, 51.5], [19, 51.5], [14, 50.5], [11, 49]], 12, 1.0);
  rotta(51.8, [CHERNOBYL, [23, 49.5], [17, 48], [12, 47.5], [8, 46.5]], 12, 1.0);
  rotta(52.6, [CHERNOBYL, [24, 47], [18, 46.5], [12, 46], [10, 44.5]], 10, 1.0);
  rotta(52.9, [CHERNOBYL, [27, 47], [25, 44], [22.5, 41], [22, 39]], 8, 1.0);
  rotta(53.3, [CHERNOBYL, [22, 50], [12, 49], [4, 47.5], [0, 45]], 8, 0.9);
  const lungo = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
  SBUFFI.forEach(s => { s.L = lungo(s.pts); });
  const lungoRotta = (s, d) => { const L = s.L; d = Math.min(d, L[L.length - 1]); for (let i = 1; i < L.length; i++) if (d <= L[i]) { const u = (d - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(s.pts[i - 1][0], s.pts[i][0], u), lerp(s.pts[i - 1][1], s.pts[i][1], u)]; } return s.pts[s.pts.length - 1]; };
  // ---------------- macchie di ricaduta: disegnate sulla texture delle terre quando arriva il loro tempo
  let macchieFatte = -1;
  const ridisegnaTerra = t => {
    const n = MACCHIE.filter(mm => t >= mm[3]).length + (t > 57.5 ? 100 : 0) + Math.floor(clamp01((t - 49.8) / 5) * 20) * 1000;
    if (n === macchieFatte) return; macchieFatte = n;
    tg.drawImage(base, 0, 0);
    MACCHIE.forEach(([lo, la, r, t0]) => { const k = smooth(ramp(t, t0, t0 + 1.0)); if (k <= 0) return;
      for (let j = 0; j < 7; j++) { const x = TX(lo + (hash(lo * 3 + j) - 0.5) * r * 1.2), y = TY(la + (hash(la * 5 + j) - 0.5) * r * 0.8), rr = r / (X1 - X0) * TW * (0.35 + hash(lo + la + j) * 0.45) * k;
        const gr = tg.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(214,170,70,0.62)'); gr.addColorStop(0.6, 'rgba(190,140,60,0.3)'); gr.addColorStop(1, 'rgba(190,140,60,0)'); tg.fillStyle = gr; tg.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); } });
    terraTex.needsUpdate = true; };
  ridisegnaTerra(0);
  // nuvole di pioggia con le gocce
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const NUVOLE = PIOGGE.map(([lo, la, t0], i) => {
    const g = new THREE.Group(); g.position.copy(P(lo, la, TOP + 2.0)); scene.add(g);
    const sp = Array.from({ length: 7 }, (_, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x9aa0a8, transparent: true, opacity: 0, depthWrite: false })); s.position.set((hash(i * 9 + k) - 0.5) * 1.6, (hash(i * 7 + k) - 0.5) * 0.3, (hash(i * 5 + k) - 0.5) * 1.0); s.scale.setScalar(1.0 + hash(i * 3 + k) * 0.8); g.add(s); return s; });
    const n = 60, pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb8c8e0, transparent: true, opacity: 0, depthWrite: false })); lines.frustumCulled = false; g.add(lines);
    const gocce = Array.from({ length: n }, (_, k) => ({ x: (hash(i * 31 + k) - 0.5) * 1.6, z: (hash(i * 17 + k) - 0.5) * 1.0, ph: hash(i * 13 + k) }));
    return { g, sp, lines, pos, gocce, t0 };
  });

  // camere: B2 sopra l'Europa dell'est e la Scandinavia; B8 tutta l'Europa; B9 giù sull'Italia
  const CAM = track([[5.6, [5.6, 78, 22, 5.6, 0, -3.6]], [9.2, [5.6, 72, 20, 5.6, 0, -3.6]],
    [49.6, [4.5, 62, 18, 4.5, 0, -2.0]], [54.6, [4.0, 64, 19, 4.0, 0, -2.2]],
    [57.1, [0.5, 40, 16, 0.5, 0, 3.0]], [58.7, [-1.6, 27, 18.5, -1.6, 0, 9.2]], [59.6, [-1.6, 26, 18.2, -1.6, 0, 9.4]]]);

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.21) * 0.06, c[1] + Math.sin(tn * 0.17) * 0.04, c[2]); camera.lookAt(c[3], c[4], c[5]);
    const b2 = t < 20;
    // Chernobyl pulsa; gli anelli si allargano
    alonCh.material.opacity = 0.75 + 0.2 * Math.sin(tn * 4); puntoCh.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(tn * 4);
    anelli.forEach((r, k) => { const u = ((tn * 0.6 + k / 3) % 1); r.scale.setScalar(0.3 + u * 1.6); r.material.opacity = 0.55 * (1 - u); });
    // B2: linea e Forsmark
    const ul = b2 ? smooth(ramp(t, ...LINEA)) : 0;
    trattini.forEach(d => { d.visible = d.userData.u < ul; });
    const fo = b2 ? smooth(ramp(t, LINEA[1] - 0.2, LINEA[1] + 0.3)) : 0;
    puntoFo.visible = fo > 0.01; puntoFo.scale.setScalar(Math.max(0.001, fo * (1 + 0.3 * Math.sin(Math.PI * fo)))); alonFo.material.opacity = 0.8 * fo * (0.8 + 0.2 * Math.sin(tn * 5));
    const ea = b2 ? smooth(ramp(t, ETICHETTA[0], ETICHETTA[0] + 0.4)) : 0; etichetta.material.opacity = ea; etichetta.visible = ea > 0.01;
    // nube
    ng.clearRect(0, 0, NW, NH); dg.clearRect(0, 0, DW, DH);
    if (t > NUBE[0] - 0.1) {
      SBUFFI.forEach(s => { const age = t - s.t0; if (age <= 0) return;
        const [lo, la] = lungoRotta(s, age * 7.5 * s.sp), x = NX(lo + s.off[0] * clamp01(age / 2)), y = NY(la + s.off[1] * clamp01(age / 2));
        const rr = (s.r + age * 0.55) / (X1 - X0) * NW * 1.6, al = 0.3 * Math.min(1, age * 3) * (1 - 0.5 * clamp01((age - 2) / 6));   // v9: la densità non cala più sull'Italia (le nubi si separavano e poi si riunivano)
        const gr = dg.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, rr / 2); gr.addColorStop(0, `rgba(0,0,0,${al})`); gr.addColorStop(0.55, `rgba(0,0,0,${al * 0.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        dg.fillStyle = gr; dg.fillRect((x - rr) / 2, (y - rr) / 2, rr, rr); });
      // soglia: dove la densità supera la soglia la nube è piena, con un bordo netto di 2–3 pixel; dentro più scura dove è più densa
      const im = dg.getImageData(0, 0, DW, DH), d = im.data;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; d[i] = LUT_R[a]; d[i + 1] = LUT_G[a]; d[i + 2] = LUT_B[a]; d[i + 3] = LUT_A[a]; }
      dg.putImageData(im, 0, 0); ng.imageSmoothingEnabled = true; ng.globalAlpha = 1 - 0.45 * smooth(ramp(t, 56.3, 57.6)); ng.drawImage(dc, 0, 0, NW, NH); ng.globalAlpha = 1;   // v4: più trasparente sull'Italia
    }
    ntx.needsUpdate = true;
    ridisegnaTerra(t);
    // nuvole di pioggia: compaiono, piove, se ne vanno
    NUVOLE.forEach(N => { const u = t - N.t0, on = u > 0 && u < 3.2 && t < 56; const a = on ? Math.min(1, u * 2) * (1 - clamp01((u - 2.4) / 0.8)) : 0;
      N.g.visible = a > 0.01; if (!N.g.visible) return; N.sp.forEach(s => { s.material.opacity = 0.85 * a; }); N.lines.material.opacity = 0.7 * a;
      N.gocce.forEach((d, k) => { const y = -((tn * 1.8 + d.ph) % 1) * 1.8; N.pos.set([d.x, y, d.z, d.x - 0.02, y - 0.25, d.z], k * 6); }); N.lines.geometry.attributes.position.needsUpdate = true; });
    // B9: Italia accesa
    const ia = t > 50 ? smooth(ramp(t, ...ITALIA_ON)) : 0; itM.opacity = 0.7 * ia; ita.visible = ia > 0.01; itM.emissiveIntensity = 0.6 + 0.2 * Math.sin(tn * 2.5);
  }
  return { scene, camera, aggiorna };
}
