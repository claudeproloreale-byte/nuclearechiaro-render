// Puntata 15, v8 — movimenti di camera FLUIDI. Il vecchio track() si fermava a ogni chiave (velocità zero) e il tempo passava per
// una tabella parola per parola: la camera accelerava e frenava di continuo. Qui: curva cubica monotòna (PCHIP) con velocità
// continua attraverso le chiavi, poi media gaussiana nel tempo (toglie ogni spigolo di accelerazione).
export function curva(keys, sigma = 0.16) {
  const T = keys.map(k => k[0]), Y = keys.map(k => Array.isArray(k[1]) ? k[1] : [k[1]]), n = T.length, D = Y[0].length;
  const M = Y.map(() => new Float64Array(D));
  for (let d = 0; d < D; d++) { const s = []; for (let i = 0; i < n - 1; i++) s.push((Y[i + 1][d] - Y[i][d]) / (T[i + 1] - T[i]));
    for (let i = 1; i < n - 1; i++) { if (s[i - 1] * s[i] <= 0) continue; const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; M[i][d] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } }
  const at = (t, d) => { if (t <= T[0]) return Y[0][d]; if (t >= T[n - 1]) return Y[n - 1][d]; let i = 0; while (t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * Y[i][d] + (u3 - 2 * u2 + u) * h * M[i][d] + (-2 * u3 + 3 * u2) * Y[i + 1][d] + (u3 - u2) * h * M[i + 1][d]; };
  const K = []; let S = 0; for (let j = -6; j <= 6; j++) { const g = Math.exp(-0.5 * (j / 2.6) ** 2); K.push([j / 2.6 * sigma, g]); S += g; }
  return t => { const o = new Array(D).fill(0); for (const [dt, g] of K) for (let d = 0; d < D; d++) o[d] += g / S * at(t + dt, d); return D === 1 && !Array.isArray(keys[0][1]) ? o[0] : o; };
}
// respiro della camera: deriva lentissima, così nessuna inquadratura è mai del tutto ferma
export const respiro = (tn, a = 1) => [a * (0.6 * Math.sin(tn * 0.53) + 0.4 * Math.sin(tn * 0.31 + 1)), a * (0.6 * Math.sin(tn * 0.41 + 2) + 0.4 * Math.sin(tn * 0.67))];
