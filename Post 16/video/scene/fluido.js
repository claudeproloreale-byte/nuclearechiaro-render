// Puntata 16 — TRACCE FLUIDE per le camere: come track(), ma la velocità è continua anche nei punti intermedi
// (cubica monotona: niente fermate né rimbalzi). Parte e arriva da fermo.
export function fluido(K) {
  const n = K.length, T = K.map(k => k[0]), Y = K.map(k => Array.isArray(k[1]) ? k[1] : [k[1]]), D = Y[0].length, solo = !Array.isArray(K[0][1]);
  const M = Array.from({ length: n }, () => Array(D).fill(0));
  for (let d = 0; d < D; d++) for (let i = 1; i < n - 1; i++) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], a = (Y[i][d] - Y[i - 1][d]) / h0, b = (Y[i + 1][d] - Y[i][d]) / h1; if (a * b > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; M[i][d] = (w1 + w2) / (w1 / a + w2 / b); } }
  return t => { let i = 0; if (t <= T[0]) t = T[0]; if (t >= T[n - 1]) t = T[n - 1]; while (i < n - 2 && t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u, r = Y[i].map((y, d) => (2 * u3 - 3 * u2 + 1) * y + (u3 - 2 * u2 + u) * h * M[i][d] + (3 * u2 - 2 * u3) * Y[i + 1][d] + (u3 - u2) * h * M[i + 1][d]); return solo ? r[0] : r; };
}
