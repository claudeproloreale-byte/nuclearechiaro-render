#!/usr/bin/env python3
"""Ricrea il video «Voyager 1, la sonda nucleare» con la tua voce. Funziona da qualsiasi cartella.

  python crea.py               tutto: voce, suoni, sottotitoli e video 1080x1920 (in uscita/)
  python crea.py --bozza       lo stesso, ma a 540x960: più rapido, per controllare
  python crea.py voce          solo voce: pulizia, tempi delle parole, labiale
  python crea.py suoni         solo musica, effetti e mix
  python crea.py sottotitoli   solo sottotitoli
  python crea.py video         solo immagini e montaggio finale
  python crea.py prova 12.5    un fotogramma a 12,5 secondi (uscita/prova_12.5.jpg)
Opzioni: --processi N (rendering in parallelo, 4), --ricomincia (butta i segmenti già pronti)
Senza registrazioni usa i tempi provvisori già presenti e crea un video con sola musica ed effetti."""
import argparse, glob, hashlib, json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
EP, PAGINA = 'voyager2', 'lungo2.html?ep=voyager2&'
Q = os.path.dirname(os.path.abspath(__file__)); AU, VI, US, RE, COM = [os.path.join(Q, d) for d in ('audio', 'video', 'uscita', 'registrazioni', os.path.join('..', 'comune'))]
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('passo', nargs='?', default='tutto', choices=['tutto', 'voce', 'suoni', 'sottotitoli', 'video', 'prova']); a.add_argument('tempo', nargs='?', type=float)
a.add_argument('--bozza', action='store_true'); a.add_argument('--processi', type=int, default=4); a.add_argument('--ricomincia', action='store_true'); a = a.parse_args()
W, H = (540, 960) if a.bozza else (1080, 1920)
def esegui(c, cwd, **amb):
    r = subprocess.run(c, cwd=cwd, env={**os.environ, 'PYTHONIOENCODING': 'utf-8', **amb})
    if r.returncode: sys.exit(f'\nERRORE in: {" ".join(c[:4])}')
def registrate(): return [f for f in glob.glob(os.path.join(RE, 'b*.*')) if not f.endswith('.txt')]
def pagina(da, al): return f'{PAGINA}w={W}&h={H}&da={da:.3f}&a={al:.3f}'
def nodo(argomenti, da, al, **amb):
    r = subprocess.run(['node', 'render.js', *argomenti], cwd=VI, env={**os.environ, 'PAGE': pagina(da, al), 'VW': str(W), 'VH': str(H), **amb}, capture_output=True, text=True, encoding='utf-8', errors='replace')
    err = [l for l in r.stderr.splitlines() if 'PAGEERR' in l or 'Error' in l]
    if r.returncode or err: sys.exit('\nERRORE nel rendering:\n' + '\n'.join(err or r.stderr.splitlines()[-15:]))
    return r.stdout
for p in ('ffmpeg', 'node'):
    if not shutil.which(p): sys.exit(f'Manca «{p}»: vedi README.md, «Installare».')
if a.passo in ('video', 'prova', 'tutto') and not os.path.isdir(os.path.join(VI, 'node_modules', 'three')): sys.exit('Prima esegui «npm install» nella cartella video: vedi README.md, «Installare».')
os.makedirs(US, exist_ok=True)
if a.passo == 'voce' or (a.passo == 'tutto' and registrate()): print('— voce', flush=True); esegui([sys.executable, 'voce.py', EP], AU)
if a.passo in ('suoni', 'tutto'): print('— suoni', flush=True); esegui([sys.executable, 'mix.py', EP], AU)
if a.passo in ('sottotitoli', 'tutto'): print('— sottotitoli', flush=True); esegui([sys.executable, 'sottotitoli.py', EP], VI)
if a.passo == 'prova':
    if a.tempo is None: sys.exit('Scrivi il secondo: python crea.py prova 12.5')
    t = f'{a.tempo:g}'; nodo(['still', t], a.tempo, a.tempo, PREFIX=os.path.join(US, 'prova')); print(f'fatto: uscita/prova_{t}.jpg')
if a.passo in ('video', 'tutto'):
    print('— video', flush=True); T = open(os.path.join(VI, 'dati', f'voce_{EP}.js'), 'rb').read(); n = round(json.load(open(os.path.join(AU, f'tempi_{EP}.json'), encoding='utf-8'))['END'] * 30)
    # i segmenti pronti si riusano solo se tempi, codice e dimensioni sono gli stessi
    imp = hashlib.md5(T + b''.join(open(f, 'rb').read() for f in sorted(f for q in (os.path.join(VI, 'reale'), os.path.join(VI, 'scene'), COM) for f in glob.glob(os.path.join(q, '*.js')))) + f'{W}'.encode()).hexdigest()[:10]; D = os.path.join(VI, 'segmenti', imp)
    if a.ricomincia: shutil.rmtree(D, ignore_errors=True)
    os.makedirs(D, exist_ok=True); L = [(x, min(n, x + 120), os.path.join(D, f'{x:05d}.mp4')) for x in range(0, n, 120)]; fatti = [0]
    def seg(s):
        if not os.path.exists(s[2]): nodo(['seg', str(s[0]), str(s[1]), s[2]], s[0] / 30, (s[1] - 1) / 30)
        fatti[0] += 1; print(f'  {fatti[0]}/{len(L)} segmenti', flush=True)
    with ThreadPoolExecutor(a.processi) as ex: r = [ex.submit(seg, s) for s in L]
    for x in r: x.result()
    lista = os.path.join(D, 'lista.txt'); open(lista, 'w', encoding='utf-8').write(''.join(f"file '{os.path.basename(s[2])}'\n" for s in L)); muto = os.path.join(D, 'muto.mp4')
    esegui(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', muto], VI)
    cod = '-c:v libx264 -crf 19 -maxrate 6000k -bufsize 12000k -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest'.split(); nome = EP + ('_bozza' if a.bozza else '') + ('' if os.path.exists(os.path.join(AU, f'voce_{EP}.wav')) else '_senza_voce'); mix = os.path.join(AU, f'mix_{EP}.wav')
    versioni = [('', []), ('_sottotitoli', ['-vf', f'ass=subs/{EP}.ass:fontsdir=fonts'])]
    if ' ass ' not in subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout: versioni.pop(); print(f'Il tuo ffmpeg non ha «libass»: salto la versione con i sottotitoli impressi. Puoi importare video/subs/{EP}.srt nel programma di montaggio.')
    for coda, filtro in versioni: esegui(['ffmpeg', '-y', '-loglevel', 'error', '-i', muto, '-i', mix, '-map', '0:v', '-map', '1:a', *filtro, *cod, os.path.join(US, f'{nome}{coda}.mp4')], VI); print(f'fatto: uscita/{nome}{coda}.mp4')
