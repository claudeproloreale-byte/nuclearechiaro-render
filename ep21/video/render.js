// Rendering di fotogrammi e segmenti: lo chiamano crea.py e il workflow «Rendering». Usa la libreria comune del repository.
const fs = require('fs');
process.env.ROOT = process.env.ROOT || __dirname;
// Chrome di sistema se c'è (macchine di GitHub), altrimenti quello installato con «npx playwright install chromium»
if (!process.env.CHROME && !fs.existsSync('/usr/bin/google-chrome')) { try { process.env.CHROME = require('playwright').chromium.executablePath(); } catch { /* lo segnala comune/render.js */ } }
// un segmento carica solo le scene che gli servono, anche quando la pagina arriva dal workflow senza «da» e «a»
const [modo, f0, f1] = process.argv.slice(2), pagina = process.env.PAGE || '';
if (modo === 'seg' && pagina && !/[?&]da=/.test(pagina)) process.env.PAGE = pagina + (pagina.includes('?') ? '&' : '?') + `da=${(+f0 / 30).toFixed(3)}&a=${((+f1 - 1) / 30).toFixed(3)}`;
require('../../comune/render.js');
