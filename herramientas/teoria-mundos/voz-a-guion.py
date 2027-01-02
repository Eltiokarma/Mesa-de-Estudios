# De la grabación de una lección en 3D saca su guion con tiempos. No graba ni manda el audio a ningún lado.
#   python3 herramientas/teoria-mundos/voz-a-guion.py <carpeta de la grabación> <carpeta del reconocedor> <lección>
# La carpeta trae frases.json ([{id, p, cara, sub, voz}]: lo que se lee y lo que se dice), pedidos.json ([{ids, texto, usa}]: una toma repetida va al final y «usa» dice cuáles de sus frases reemplazan) y, por pedido, crudo/gN.mp3
# con crudo/gN.json: los segundos de cada letra que devuelve el servicio de voz. Una frase puede traer `pausa`: los segundos callados que se le suman al final,
# dentro de su propio audio, para que se alcance a ver lo que mostró. Escribe:
#   guion-<lección>-voz.js    segundos de cada palabra, boca cada 40 ms y duración (va en el repositorio)
#   <carpeta>/voz-<lección>.js  la voz, frase por frase, en base64 (NO va: el repositorio es público)
# Los tiempos salen de las letras. El reconocedor (sherpa-onnx, parakeet-tdt-0.6b-v3) escucha aparte cada frase ya cortada, para comprobar que dice lo escrito.
import sys, os, json, re, difflib, subprocess, unicodedata, base64
import numpy as np, soundfile as sf, sherpa_onnx
ENT, ASR, LEC = sys.argv[1:4]; SR = 24000; AQUI = os.path.dirname(os.path.abspath(__file__)); PASO = int(.04 * SR)
R = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=ASR + '/encoder.int8.onnx', decoder=ASR + '/decoder.int8.onnx', joiner=ASR + '/joiner.int8.onnx', tokens=ASR + '/tokens.txt', model_type='nemo_transducer', num_threads=4)
norm = lambda w: re.sub(r'[^a-z0-9~]', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower().replace('ñ', 'n~')) if unicodedata.category(c) != 'Mn'))
NUM = {'5': 'cinco', '10': 'diez', '15': 'quince', '20': 'veinte', '1': 'una', '3': 'tres', '4': 'cuatro'}
# Algunos pedidos traen un zumbido grave, por debajo de cualquier voz: se corta en 80 Hz.
leer = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', 'highpass=f=80,highpass=f=80', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, dtype='f').copy()
def oir(x):
    s = R.create_stream(); s.accept_waveform(SR, np.concatenate([np.zeros(int(.2 * SR), 'f'), x, np.zeros(int(.3 * SR), 'f')])); R.decode_stream(s); return [NUM.get(norm(w), norm(w)) for w in s.result.text.split() if norm(w)]
def sonoridad(x):
    sf.write('/tmp/s.wav', x, SR); t = subprocess.run('ffmpeg -hide_banner -nostats -i /tmp/s.wav -af ebur128 -f null -'.split(), capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', t)[-1])
# La boca: 0 cerrada, 1 labios juntos, 2 a, 3 e i, 4 o, 5 u, 6 y 7 consonantes.
def forma(c, antes, despues):
    c = c.lower()
    if c in 'aá': return '2'
    if c in 'eéiíy': return '3'
    if c in 'oó': return '4'
    if c in 'uúü': return None if antes == 'q' or antes == 'g' and despues in 'eéií' else '5'
    if c in 'bpmvf': return '1'
    if c in 'lrnñtd': return '7'
    return '6' if c.isalpha() and c != 'h' else None
F = {f['id']: f for f in json.load(open(ENT + '/frases.json'))}; G = json.load(open(ENT + '/pedidos.json')); SALE = {}; VOZ = {}; total = iguales = 0
for n, g in enumerate(G):
    x = leer(f'{ENT}/crudo/g{n}.mp3'); C, A, B = [], [], []
    for p in json.load(open(f'{ENT}/crudo/g{n}.json')): C += p['characters']; A += p['character_start_times_seconds']; B += p['character_end_times_seconds']
    txt = ''.join(C); x = x * 10 ** ((-16.6 - sonoridad(x)) / 20); en = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); um = max(.003, .03 * np.percentile(np.abs(x), 99.5)); ini, k = [], 0
    for i in g['ids']: k = txt.index(F[i]['voz'], k); ini.append((k, k + len(F[i]['voz']))); k = ini[-1][1]
    # Entre dos frases se corta en medio del silencio más largo: las letras del servicio a veces adelantan o atrasan el párrafo que sigue.
    # Si ahí nunca baja del umbral (un pedido con ruido de fondo), vale como silencio lo que está cerca de su punto más bajo.
    def calla(d, h):
        r = np.flatnonzero(np.diff(np.concatenate([[0], (en[d:h] < max(um, 1.6 * en[d:h].min())).astype(int), [0]]))).reshape(-1, 2); p, q = max(r, key=lambda v: v[1] - v[0]); return d + (p + q) // 2
    corte = [0] + [calla(int((B[p[1] - 2] - .05) * SR), int((A[q[0]] + .35) * SR)) for p, q in zip(ini, ini[1:])] + [len(x)]
    for h, (i, (a, b)) in enumerate(zip(g['ids'], ini)):
        # Del primer al último sonido de la frase, con un aire corto a cada lado. La primera de un pedido no arrastra el respiro de la marca de tono.
        if i not in g.get('usa', g['ids']): continue
        f = F[i]; d0, d1 = corte[h], corte[h + 1]; z = np.flatnonzero(en[d0:d1] > um); s0 = max(d0, d0 + z[0] - int(.06 * SR)); s1 = min(d1, d0 + z[-1] + int(.14 * SR)); y = np.clip(x[s0:s1].copy(), -.84, .84); m = int(.012 * SR); y[:m] *= np.linspace(0, 1, m); y[-m:] *= np.linspace(1, 0, m); y = np.concatenate([y, np.zeros(int(f.get('pausa', 0) * SR), 'f')])
        de = s0 / SR; N = int(np.ceil(len(y) / PASO)); boca = ['0'] * N; rms = np.array([np.sqrt(np.mean(y[q * PASO:(q + 1) * PASO] ** 2) + 1e-12) for q in range(N)]); piso = max(.3 * um, .09 * np.percentile(rms, 95))
        for q in range(a, b):
            v = forma(txt[q], txt[q - 1].lower() if q else '', txt[q + 1].lower() if q + 1 < len(txt) else '')
            if v:
                for c in range(max(0, int((A[q] - de) / .04)), min(N, max(int((A[q] - de) / .04) + 1, int(np.ceil((B[q] - de) / .04 - .5))))): boca[c] = v
        boca = ''.join('0' if rms[c] < piso else boca[c] if boca[c] != '0' or c * .04 < A[a] - de else '6' for c in range(N)); pal = []
        # Una palabra escrita («15») es una palabra dicha («quince»): van de a una.
        D = [(m.start() + a, m.end() + a) for m in re.finditer(r'\S+', f['voz'])]; E = f['sub'].split(); assert len(D) == len(E), i
        for w, (p, q) in zip(E, D):
            l = [c for c in range(p, q) if txt[c].isalnum()]; pal.append([re.sub(r'[¿?¡!.,:;«»…]', '', w), round(max(0, A[l[0]] - de), 2), round(max(.04, B[l[-1]] - de), 2)])
        W = [norm(w) for w in f['voz'].split()]; O = oir(y); sm = difflib.SequenceMatcher(None, W, O, autojunk=False); total += len(W); iguales += sum(c for _, _, c in sm.get_matching_blocks())
        for t, p, q, r, s in sm.get_opcodes():
            if t != 'equal': print('!!', i, W[p:q], '→', O[r:s])
        SALE[i] = {'dur': round(len(y) / SR, 2), 'palabras': pal, 'boca': boca}; sf.write('/tmp/v.wav', y, SR); subprocess.run('ffmpeg -v error -y -i /tmp/v.wav -ac 1 -b:a 48k /tmp/v.mp3'.split(), check=True); VOZ[i] = base64.b64encode(open('/tmp/v.mp3', 'rb').read()).decode()
L = [f'{json.dumps(i)}: {json.dumps(SALE[i], ensure_ascii=False, separators=(",", ":"))}' for i in F]
open(f'{AQUI}/guion-{LEC}-voz.js', 'w').write("// Lo arma herramientas/teoria-mundos/voz-a-guion.py con la grabación: no se edita a mano. La voz no vive aquí (docs/pizarra-viva.md, «Dónde va la voz»).\n(function (root, api) { if (typeof module === 'object' && module.exports) module.exports = api; else (root.TIEMPOS_VOZ = root.TIEMPOS_VOZ || {})['" + LEC + "'] = api; })(typeof self !== 'undefined' ? self : this, {\n" + ',\n'.join(L) + '\n});\n')
open(f'{ENT}/voz-{LEC}.js', 'w').write('Object.assign(window.VOZ3=window.VOZ3||{},' + json.dumps({i: VOZ[i] for i in F}, separators=(',', ':')) + ');\n')
print(len(SALE), 'frases', round(sum(s['dur'] for s in SALE.values()), 1), 's; palabras', total, 'iguales', iguales)
