# De una lección ya grabada saca lo que la pizarra necesita (docs/pizarra-viva.md, «Dónde va la voz»). No graba ni manda el audio a ningún lado.
#   python3 herramientas/pizarra-viva/voz-a-guion.py <carpeta de la muestra> <carpeta del reconocedor> <salida de las voces> [leccion…]
# Lee pagina/datos.json, pagina/audio/*.mp3 y obra/frases.json, y escribe:
#   app/pizarra/guion-<leccion>.js   subtítulo, cara, pausa, boca cada 40 ms y en qué segundo se dice cada palabra (sí va en el repositorio)
#   <salida>/<leccion>.js            la voz, frase por frase, en base64 (no va: el repositorio es público)
# El reconocedor es sherpa-onnx con parakeet-tdt-0.6b-v3: escucha, y lo que oye se acomoda sobre el texto escrito, que es el que manda.
import sys, os, json, re, difflib, subprocess, unicodedata, base64
import numpy as np, soundfile as sf, sherpa_onnx
from scipy.signal import resample_poly
ENT, ASR, SAL, *SOLO = sys.argv[1:]; SR = 24000; AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../app/pizarra/')
L = {'huevo': 'quimica.estequiometria', 'globos': 'quimica.geometria-molecular', 'farol': 'geometria.poliedros', 'reloj': 'razonamiento-matematico.cronometria-y-calendarios'}
R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=ASR + '/encoder.int8.onnx', decoder=ASR + '/decoder.int8.onnx', joiner=ASR + '/joiner.int8.onnx', tokens=ASR + '/tokens.txt', model_type='nemo_transducer', num_threads=4)
norm = lambda w: re.sub(r'[^a-z0-9~]', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower().replace('ñ', 'n~')) if unicodedata.category(c) != 'Mn'))
NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10 12 15 16 20 30 50 60 70 100 300 420'.split(), 'cero uno dos tres cuatro cinco seis siete ocho nueve diez doce quince dieciseis veinte treinta cincuenta sesenta setenta cien trescientos cuatrocientos'.split()))
leer = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, dtype='f').copy()
def oir(x):
    # Lo que viene después de un silencio largo se escucha aparte: si va todo junto, a veces se come las dos últimas palabras.
    en = np.convolve(np.abs(x), np.ones(480) / 480, 'same') < max(.004, .03 * np.percentile(np.abs(x), 99.5)); r = np.flatnonzero(np.diff(np.concatenate([[0], en.astype(int), [0]]))).reshape(-1, 2)
    for a, b in r:
        if b - a > .8 * SR and a > .3 * SR and b < len(x) - .3 * SR: c = (a + b) // 2; return oir(x[:c]) + [(w, t + c / SR) for w, t in oir(x[c:])]
    y = np.concatenate([np.zeros(int(.2 * SR), 'f'), x, np.zeros(int(.3 * SR), 'f')]); s = R.create_stream(); s.accept_waveform(16000, resample_poly(y, 2, 3).astype('f')); R.decode_stream(s); o = []
    for t, m in zip(s.result.tokens, s.result.timestamps):
        if t.startswith((' ', '▁')) or not o: o.append([t.strip(' ▁'), m - .2])
        else: o[-1][0] += t
    return [(NUM.get(norm(w), norm(w)), max(0, t)) for w, t in o if norm(w)]
# La boca: 0 cerrada, 1 labios juntos o dientes, 2 a, 3 e i, 4 o, 5 u, 6 y 7 consonantes; cuánto dura cada sonido, en proporción.
def sonidos(w):
    r = []; w = w.lower()
    for i, c in enumerate(w):
        if c in 'aá': r.append(('2', 1.5))
        elif c in 'eéiíy': r.append(('3', 1.25))
        elif c in 'oó': r.append(('4', 1.4))
        elif c in 'uúü': r += [] if i and w[i - 1] == 'q' or i and w[i - 1] == 'g' and w[i + 1:i + 2] in list('eéií') else [('5', 1.2)]
        elif c in 'bpmvf': r.append(('1', .8))
        elif c in 'lrnñtd': r.append(('7', .7))
        elif c != 'h' and c.isalpha(): r.append(('6', .7))
    return r
def frase(x, texto):
    en = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); um = max(.004, .03 * np.percentile(np.abs(x), 99.5)); ok = np.where(en > um)[0]; ini, fin = ok[0] / SR, ok[-1] / SR
    G = [w for w in texto.split() if norm(w)]; A = oir(x); sm = difflib.SequenceMatcher(None, [norm(w) for w in G], [w for w, _ in A], autojunk=False); T = [None] * len(G)
    for a, b, c in sm.get_matching_blocks():
        for q in range(c): T[a + q] = A[b + q][1]
    dif = [(' '.join(G[a:b]), ' '.join(w for w, _ in A[c:d])) for t, a, b, c, d in sm.get_opcodes() if t != 'equal']
    C = np.cumsum([0] + [len(w) + 1 for w in G]); kn = [(0, ini)] + [(C[q], t) for q, t in enumerate(T) if t is not None and q and t > ini] + [(C[-1], fin)]; ts = [float(np.interp(C[q], [a for a, _ in kn], [b for _, b in kn])) for q in range(len(G) + 1)]
    n = int(np.ceil(len(x) / SR / .04)); v = ['0'] * n; paso = int(.04 * SR); rms = np.array([np.sqrt(np.mean(x[i * paso:(i + 1) * paso] ** 2) + 1e-12) for i in range(n)]); piso = max(.3 * um, .09 * np.percentile(rms, 95)); pal = []
    for q, w in enumerate(G):
        # El reconocedor marca el sonido un poco tarde o temprano: la palabra empieza en el primer cuadro con voz después de un silencio, si lo hay cerca.
        a = ts[q]; h = int(a / .04)
        for d in range(0, 6):
            if rms[min(n - 1, h)] >= piso or h + d >= n or (h + d) * .04 > ts[q + 1] - .1: break
            if rms[h + d] >= piso: a = (h + d) * .04; break
        s = sonidos(re.sub(r'[^\wáéíóúüñ]', '', w)); tot = sum(c for _, c in s) or 1; b = min(ts[q + 1], a + .085 * len(s) + .1); b = max(b, a + .06); u = a
        for k, c in s:
            e = u + (b - a) * c / tot
            for h in range(int(u / .04), min(n, max(int(u / .04) + 1, int(e / .04)))): v[h] = k
            u = e
        pal.append([re.sub(r'[¿?¡!.,:;«»]', '', w), round(a, 2), round(b, 2)])
    for h in range(n):
        if rms[h] < piso: v[h] = '0'
    return pal, ''.join(v), dif
def mp3(x):
    b = f'/dev/shm/v{os.getpid()}'; sf.write(b + '.wav', x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', b + '.wav', '-ac', '1', '-b:a', '64k', b + '.mp3'], check=True); r = base64.b64encode(open(b + '.mp3', 'rb').read()).decode(); os.remove(b + '.wav'); os.remove(b + '.mp3'); return r      # el nombre lleva el proceso: dos lecciones a la vez no se pisan
def cabeza(l): return "\n(function (root, api) { if (typeof module === 'object' && module.exports) module.exports = api; else (root.GUION_PIZARRA = root.GUION_PIZARRA || {})['" + l + "'] = api; })(typeof self !== 'undefined' ? self : this, [\n"
if __name__ == '__main__':
    D = json.load(open(ENT + '/pagina/datos.json')); F = json.load(open(ENT + '/obra/frases.json')); os.makedirs(SAL, exist_ok=True)
    for l in SOLO or L:
        x = leer(f'{ENT}/pagina/audio/{l}.mp3'); FF = [f for f in F.values() if f['u'] == L[l]]; porT = {f['t']: f for f in D[l]['fr'] if not f.get('resp')}; G = []; V = {}; nd = 0
        for f in FF:
            t = ' '.join(p['voz'] for p in f['partes']); r = f['op'] is not None
            if r: y = leer(f'{ENT}/pagina/audio/{l}-{f["id"]}.mp3')
            else: q = porT[t]; y = x[max(0, int((q['i'] - .05) * SR)):int((q['f'] + .08) * SR)]
            pal, boca, dif = frase(y, t); nd += len(dif)
            if dif: print(l, f['id'], dif)
            g = {'id': f['id'], 'cara': f['cara'], 'sub': t, 'dur': round(len(y) / SR, 2), 'palabras': pal, 'boca': boca}; pa = f['partes'][-1]['pausa']
            if pa: g['aire'] = pa
            G.append(g); V[f['id']] = mp3(y)
        cab = f"// Lo arma herramientas/pizarra-viva/voz-a-guion.py con la grabación: no se edita a mano. La voz no vive aquí (docs/pizarra-viva.md, «Dónde va la voz»)."
        open(f'{AQUI}guion-{l}.js', 'w').write(cab + cabeza(l) + ',\n'.join(json.dumps(g, ensure_ascii=False, separators=(',', ':')) for g in G) + '\n]);\n')
        open(f'{SAL}/{l}.js', 'w').write('window.VOZ3=Object.assign(window.VOZ3||{},' + json.dumps(V, separators=(',', ':')) + ');\n')
        print(l, len(G), 'frases', round(sum(g['dur'] for g in G)), 's, diferencias', nd, os.path.getsize(f'{SAL}/{l}.js') // 1024, 'KB')
