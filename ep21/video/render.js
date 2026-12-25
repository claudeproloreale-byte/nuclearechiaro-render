// Rendering di fotogrammi e segmenti: lo chiamano crea.py e il workflow «Rendering». Usa la libreria comune del repository.
const fs = require('fs');
process.env.ROOT = process.env.ROOT || __dirname;
// Chrome di sistema se c'è (macchine di GitHub), altrimenti quello installato con «npx playwright install chromium»
if (!process.env.CHROME && !fs.existsSync('/usr/bin/google-chrome')) { try { process.env.CHROME = require('playwright').chromium.executablePath(); } catch { /* lo segnala comune/render.js */ } }
// un segmento carica solo le scene che gli servono, anche quando la pagina arriva dal workflow senza «da» e «a»
const [modo, f0, f1] = process.argv.slice(2), pagina = process.env.PAGE || '';
if (modo === 'seg' && pagina && !/[?&]da=/.test(pagina)) process.env.PAGE = pagina + (pagina.includes('?') ? '&' : '?') + `da=${(+f0 / 30).toFixed(3)}&a=${((+f1 - 1) / 30).toFixed(3)}`;
// scene pesanti: il fotogramma si legge dalla tela, non con lo screenshot (che dopo 30 secondi si arrende)
try { const { chromium } = require('playwright'), avvia = chromium.launch.bind(chromium);
  chromium.launch = async o => { const b = await avvia(o), nuova = b.newPage.bind(b);
    b.newPage = async q => { const p = await nuova(q); p.setDefaultTimeout(300000);
      p.screenshot = async ({ type }) => Buffer.from((await p.evaluate(t => [...document.querySelectorAll('canvas')].at(-1).toDataURL(t === 'png' ? 'image/png' : 'image/jpeg', 0.94), type)).split(',')[1], 'base64'); return p; }; return b; };
} catch { /* lo segnala comune/render.js */ }
// il video muto deve stare sotto i 100 MB (limite dei file su GitHub): stessa resa, compressione più accurata
const cp = require('child_process'), lancia = cp.spawn;
cp.spawn = (c, v, o) => lancia(c, c === 'ffmpeg' ? v.map((x, i) => v[i - 1] === '-crf' ? '21' : v[i - 1] === '-preset' ? 'medium' : x) : v, o);
require('../../comune/render.js');
