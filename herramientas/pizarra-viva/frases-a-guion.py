# Una grabación en tandas (varias frases por pedido) se corta en frases y se acomoda a una lección que ya tenía su guion con subtítulos (docs/pizarra-viva.md, «Dónde va la voz»). No graba ni manda el audio a ningún lado.
#   python3 herramientas/pizarra-viva/frases-a-guion.py <carpeta> <carpeta del reconocedor> <salida de las voces> agua angulos letreros
# La carpeta trae grupos.json ([{ ids, … }]), frases.json ({ 'agua.a0': { id, l, cara, sub, fichas, voz, pausa } }) y crudo/g<n>.mp3.
# El subtítulo manda y no se toca: `fichas` dice cómo se lee en voz alta cada pedazo suyo («H₂O» → «hache dos o»), y a ese pedazo se le da el tiempo de todo lo que se dijo.
import importlib.util, os, sys, json, re, difflib, base64
import numpy as np, soundfile as sf
esp = importlib.util.spec_from_file_location('vg', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voz-a-guion.py')); M = importlib.util.module_from_spec(esp); esp.loader.exec_module(M)
ENT, ASR, SAL, *LEC = sys.argv[1:]; SR = M.SR; norm = M.norm
U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez'.split(); D = {20: 'veinte', 30: 'treinta', 50: 'cincuenta', 60: 'sesenta', 80: 'ochenta', 90: 'noventa'}
def numero(n): return [U[n]] if n <= 10 else [D[n]] if n in D else (['ciento'] if n < 200 else ['trescientos']) + numero(n % 100) if 100 < n < 400 and n % 100 else [str(n)]
LETRA = {'h': 'hache', 'o': 'o', 'n': 'ene'}
def abre(w):
    if re.fullmatch(r'\d+', w): return numero(int(w))
    if re.search(r'\d', w) and re.fullmatch(r'[hon\d]+', w): return [x for c in re.findall(r'[hon]|\d+', w) for x in ([LETRA[c]] if c in LETRA else numero(int(c)))]
    if re.fullmatch(r'\d+[ºo°]', w): return numero(int(w[:-1]))
    return [w]
crudo = M.oir; M.oir = lambda x: [(y, t) for w, t in crudo(x) for y in abre(w)]
def silencio(en, a, b, um):
    s = np.concatenate([[0], (en[a:b] < um).astype(int), [0]]); r = np.flatnonzero(np.diff(s)).reshape(-1, 2)
    if not len(r): k = int(np.argmin(en[a:b])); return a + k, a + k
    i, j = r[np.argmax(r[:, 1] - r[:, 0])]; return a + i, a + j
def rms(x): e = np.sqrt(np.convolve(x ** 2, np.ones(1200) / 1200, 'same')); a = e[e > .12 * np.percentile(e, 95)]; return np.sqrt(np.mean(a ** 2))
def partir(x, textos):
    """Un pedazo de audio por texto: se escucha todo, se ubica cada palabra y se corta en el silencio más largo entre una frase y la siguiente."""
    en = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); um = max(.003, .03 * np.percentile(np.abs(x), 99.5)); A = []; i = 0
    while i < len(x):
        j = min(len(x), i + 25 * SR)
        if j < len(x): z = en[i + 14 * SR:j]; n = int(.3 * SR); j = i + 14 * SR + int(np.argmin(np.convolve(z, np.ones(n) / n, 'same')))
        A += [(w, t + i / SR) for w, t in M.oir(x[i:j])]; i = j
    W = []; cor = []
    for t in textos: cor.append(len(W)); W += [w for w in map(norm, t.split()) if w]
    T = {}
    for a, b, c in difflib.SequenceMatcher(None, W, [w for w, _ in A], autojunk=False).get_matching_blocks():
        for q in range(c): T[a + q] = A[b + q][1]
    k = sorted(T); ts = np.interp(range(len(W) + 1), k + [len(W)], [T[q] for q in k] + [len(x) / SR]); lim = [(0, 0)] + [silencio(en, int(ts[q - 1] * SR), int((ts[q] + .3) * SR), um) for q in cor[1:]] + [(len(x), len(x))]; o = []
    for h in range(len(textos)):
        a = max(0, lim[h][1] - int(.05 * SR)); b = min(len(x), lim[h + 1][0] + int(.1 * SR)); ok = np.where(en[a:b] > um)[0]; y = x[a:b][max(0, ok[0] - int(.05 * SR)):ok[-1] + int(.12 * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); o.append((y, (lim[h + 1][0] - lim[h + 1][1]) / -SR))
    return o
if __name__ == '__main__':
    G = json.load(open(ENT + '/grupos.json')); F = json.load(open(ENT + '/frases.json')); Y = {}; os.makedirs(ENT + '/tramos', exist_ok=True); os.makedirs(SAL, exist_ok=True)
    for n, g in enumerate(G):      # una toma posterior de la misma frase reemplaza a la anterior; lo ya cortado no se vuelve a escuchar
        if g['l'] not in LEC: continue
        ta = [f'{ENT}/tramos/g{n}-{h}-{i}.wav' for h, i in enumerate(g['ids'])]
        if not all(map(os.path.exists, ta)):
            for t, i, (y, hueco) in zip(ta, g['ids'], partir(M.leer(f'{ENT}/crudo/g{n}.mp3'), [F[i]['voz'] for i in g['ids']])):
                if 0 < hueco < .12: print('corte justo', i, round(hueco, 2))
                sf.write(t, np.clip(2 * y * min(.085 / rms(y), 10 ** (9 / 20)), -.84, .84), SR)
        for t, i in zip(ta, g['ids']): Y[i] = sf.read(t, dtype='float32')[0]
    for l in LEC:
        S = []; V = {}; nd = np_ = 0
        for k, f in F.items():
            if f['l'] != l: continue
            pal, boca, dif = M.frase(Y[k], f['voz']); nd += len(dif); np_ += len(pal); q = 0; P = []
            if dif: print('  ', k, dif)
            for w, dicho in zip(f['sub'].split(), f['fichas']):
                c = len([x for x in dicho.split() if norm(x)]); P.append([re.sub(r'[¿?¡!.,:;«»]', '', w), pal[q][1], pal[q + c - 1][2]]); q += c
            assert q == len(pal), k
            o = {'id': f['id'], 'cara': f['cara'], 'sub': f['sub'], 'dur': round(len(Y[k]) / SR, 2), 'palabras': P, 'boca': boca}
            if f['pausa']: o['aire'] = f['pausa']
            S.append(o); V[f['id']] = M.mp3(Y[k])
        cab = '// Lo arma herramientas/pizarra-viva/frases-a-guion.py con la grabación: no se edita a mano. La voz no vive aquí (docs/pizarra-viva.md, «Dónde va la voz»).'
        open(f'{M.AQUI}guion-{l}.js', 'w').write(cab + M.cabeza(l) + ',\n'.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in S) + '\n]);\n'); open(f'{SAL}/{l}.js', 'w').write('window.VOZ3=Object.assign(window.VOZ3||{},' + json.dumps(V, separators=(',', ':')) + ');\n')
        print(l, len(S), 'frases', round(sum(o['dur'] for o in S)), 's;', np_, 'palabras, diferencias', nd, os.path.getsize(f'{SAL}/{l}.js') // 1024, 'KB')
