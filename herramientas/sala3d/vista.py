#!/usr/bin/env python3
"""Arma la vista privada de la app en una carpeta (para una página privada, sin servidor): vista.py <salida> [carpeta de la voz …].
Un paquete JSON con lo que pide la primera pantalla, otro con lo que pide una lección, los glosarios por curso, uno por cada cuatro
temas (teoría, piezas, apertura, camino y práctica), las lecciones de pizarra y las imágenes sueltas. La voz grabada no está en el
repositorio: si se dan sus carpetas (voz1.js a voz4.js, de Tilo; <lección>.js, las demás), cada una va en su paquete y baja al abrir su lección."""
import json, os, re, shutil, sys, glob
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(RAIZ)
sal = sys.argv[1]; os.makedirs(sal, exist_ok=True)
for x in ('paquetes', 'app'): shutil.rmtree(os.path.join(sal, x), ignore_errors=True)
os.makedirs(f'{sal}/paquetes')
cat = json.load(open('app/datos/catalogo.json'))
pistas = lambda o: {x[1:] for x in re.findall(r'"(/(?:app|nucleo|contenido|plantillas)/[^"]+)"', json.dumps(o, ensure_ascii=False)) if not x.endswith('.html') and os.path.isfile(x[1:])}
base = {f for p in ('app/*.js', 'app/*.css', 'app/dibujos/*.js', 'app/sala/*.js', 'app/sala/*.css', 'app/datos/*.json', 'app/datos/glosario/*.json', 'app/mascotas/*.json', 'app/mascotas/*/*.json', 'app/mascotas/*/*.svg', 'nucleo/*.js', 'nucleo/*.css', 'nucleo/kit/*.js', 'nucleo/kit/*.css') for f in glob.glob(p)}
base = {f for f in base if not re.search(r'\.test\.js$|sw\.js$|config\.js$|-reglas\.js$|empacar\.js$|muestra|app/datos/pruebas\.json', f)}
# La primera pantalla solo necesita esto; lo demás de la base baja cuando se abre algo. Antes eran 6,8 MB de golpe.
html = open('app/index.html', encoding='utf8').read(); fuente = open('app/app.js', encoding='utf8').read()
inicio = {('app/' + x if x[0] != '/' else x[1:]) for x in re.findall(r'<script src="([^"]+)" defer', html)} | {x[1:] for x in re.findall(r"'(/[^']+\.js)'", re.search(r'\n  sala: \[(.*?)\]', fuente).group(1))}
base |= {'app/pizarra/indice.js'}
# El banco de pruebas lo pide la primera pantalla: su código va con ella.
inicio |= {'app/prueba.js', 'nucleo/pruebas.js', 'nucleo/azar.js'}
inicio = {f for f in base if f in inicio or f in ('app/datos/catalogo.json', 'app/estilos.css') or re.match(r'app/(dibujos/|mascotas/|sala/[a-z-]+\.css)', f)}
paq = {'base': inicio, 'leer': {f for f in base - inicio if '/glosario/' not in f}, 'pizarra': {f for f in glob.glob('app/pizarra/*') if re.search(r'\.(js|css|json)$', f) and not f.endswith('.test.js')} - inicio | {'app/pizarra/voz/voces.json'}, 'tres': {'app/vendor/three/three-mesa.min.js'}, 'pruebas': {'app/datos/pruebas.json'}, 'verbal': set(glob.glob('contenido/razonamiento-verbal/**/*.json', recursive=True))}
for f in base:
    if '/glosario/' in f: paq['glosario-' + os.path.basename(f)[:-5]] = {f}
de = {}
for c in cat['cursos']:
    for k, u in enumerate(c['unidades']):
        # De a cuatro temas por paquete: comparten piezas y la página queda con pocos archivos.
        n = f"{c['id']}-{k // 4 + 1}"; de[u['id']] = n; paq.setdefault(n, set())
        paq[n] |= (pistas(u) | {f for p in u['plantillas'] for f in pistas(cat['plantillas'].get(p, {}))}) - base - paq['verbal']
usados = set().union(*paq.values())
paq['piezas'] = {f for f in glob.glob('nucleo/kit/**/*.js', recursive=True) if not f.endswith('.test.js')} - usados
donde, nombres = {}, list(paq)
for i, n in enumerate(nombres):
    d = {f: open(f, encoding='utf8').read() for f in sorted(paq[n])}
    json.dump(d, open(f'{sal}/paquetes/{n}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for f in d: donde.setdefault(f, []).append(i)
# Las mallas del aula son binarias: van en base64 en su propio paquete, con sus fichas.
import base64
d = {f: 'base64,' + base64.b64encode(open(f, 'rb').read()).decode() if f.endswith('.bin') else open(f, encoding='utf8').read() for f in sorted(glob.glob('app/sala/aula/*.bin') + glob.glob('app/sala/aula/*.json'))}
for k in {re.split(r'[.]', os.path.basename(f))[0] for f in d}:
    y = {f: t for f, t in d.items() if os.path.basename(f).startswith(k + '.')}; nombres.append('aula-' + k); json.dump(y, open(f'{sal}/paquetes/aula-{k}.json', 'w'), separators=(',', ':'))
    for f in y: donde.setdefault(f, []).append(len(nombres) - 1)
# Los compañeros, uno por paquete: el salón pide las mallas de lejos y la lección, solo la suya.
for k in sorted({os.path.basename(f)[:-5] for f in glob.glob('app/personajes/*.json')}):
    y = {f: 'base64,' + base64.b64encode(open(f, 'rb').read()).decode() if f.endswith('.bin') else open(f, encoding='utf8').read() for f in [f'app/personajes/{k}.json'] + sorted(glob.glob(f'app/personajes/{k}-*.bin'))}
    nombres.append('personaje-' + k); json.dump(y, open(f'{sal}/paquetes/personaje-{k}.json', 'w'), separators=(',', ':'))
    for f in y: donde.setdefault(f, []).append(len(nombres) - 1)
# Las lecciones que pasan dentro de un mundo, cada una en lo suyo: bajan recién al abrirlas.
for f in sorted(glob.glob('app/mundos/*.js')):
    nombres.append('mundo-' + os.path.basename(f)[:-3]); json.dump({f: open(f, encoding='utf8').read()}, open(f'{sal}/paquetes/{nombres[-1]}.json', 'w'), ensure_ascii=False, separators=(',', ':')); donde[f] = [len(nombres) - 1]
# Las grabaciones, una lección por paquete, y la lista de cuáles tienen voz.
if len(sys.argv) > 2:
    TILO = {'rosa': 'voz1.js', 'doble': 'voz2.js', 'rampa': 'voz3.js', 'nico': 'voz4.js', 'energia': 'voz-energia.js', 'cebolla': 'voz-osmosis.js'}; VOZ = {}
    for k in sorted({os.path.basename(f)[8:-3] for f in glob.glob('app/pizarra/leccion-*.js') if not f.endswith('.test.js')} | {os.path.basename(f)[:-3] for f in glob.glob('app/mundos/*.js')}):
        de_ella = [c for v in ([TILO[k]] if k in TILO else [k + '.js', f'voz-{k}.js']) for c in (os.path.join(q, v) for q in sys.argv[2:]) if os.path.isfile(c)]; v = os.path.basename(de_ella[0]) if de_ella else ''; f = f'app/pizarra/voz/{v}'
        if de_ella: VOZ[k] = v; nombres.append('voz-' + k); json.dump({f: open(de_ella[0], encoding='utf8').read()}, open(f'{sal}/paquetes/voz-{k}.json', 'w'), separators=(',', ':')); donde[f] = [len(nombres) - 1]
    t = json.load(open(f'{sal}/paquetes/pizarra.json')); t['app/pizarra/voz/voces.json'] = json.dumps(VOZ); json.dump(t, open(f'{sal}/paquetes/pizarra.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('con voz:', ', '.join(VOZ))
for f in glob.glob('app/pizarra/*.webp') + glob.glob('app/sala/**/*.webp', recursive=True) + glob.glob('app/sala/fuentes/*.woff2') + ['app/iconos/icono.svg']:
    os.makedirs(os.path.dirname(f'{sal}/{f}'), exist_ok=True); shutil.copy(f, f'{sal}/{f}')
arr = ['/app/' + s if s[0] != '/' else s for s in re.findall(r'<script src="([^"]+)" defer', html) if s != 'config.js']
cuerpo = re.search(r'<body>(.*)</body>', html, re.S).group(1).replace('src="iconos/', 'src="app/iconos/').replace('<div id="app" aria-live="polite"></div>', '<div id="app" aria-live="polite"><p class="vista-carga">Abriendo la sala…</p></div>')
json.dump(donde and {'paquetes': nombres, 'donde': donde, 'arranque': arr, 'unidad': de}, open(f'{sal}/indice.json', 'w'), separators=(',', ':'))
open(f'{sal}/indice.js', 'w').write('window.VISTA_INDICE=' + open(f'{sal}/indice.json').read()); os.remove(f'{sal}/indice.json')
shutil.copy('herramientas/sala3d/vista.js', f'{sal}/vista.js')
css = open('app/estilos.css', encoding='utf8').read() + open('nucleo/mascota.css', encoding='utf8').read()
open(f'{sal}/index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="es" data-theme="dark"><head><meta charset="utf-8"><title>Mesa en 3D</title>
<meta name="claude:search" content="Prueba privada de una interfaz espacial para una app de estudio: un salón de clases en 3D por donde se camina, con un módulo por curso. Cada tema es un objeto de su módulo y la lección se abre como holograma sobre la mesa.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5eddf">
<style>{css}
html,body{{background:#f5eddf}}.vista-carga{{position:fixed;inset:0;display:grid;place-items:center;margin:0;color:#2a211a;font:18px/1.4 system-ui,sans-serif}}
#vista-aviso{{position:fixed;left:16px;right:16px;bottom:112px;z-index:99;margin:0 auto;max-width:420px;padding:12px 16px;border-radius:16px;background:#fffaf2;color:#2a211a;border:1px solid #a08a70;font:16px/1.4 system-ui,sans-serif}}#vista-aviso[hidden]{{display:none}}</style></head>
<body>{cuerpo}<script src="indice.js"></script><script src="vista.js"></script></body></html>''')
n = [os.path.join(a, f) for a, _, fs in os.walk(sal) for f in fs]
print(len(n), 'archivos', round(sum(map(os.path.getsize, n)) / 1e6, 1), 'MB; base', round(os.path.getsize(f'{sal}/paquetes/base.json') / 1e6, 2), 'MB; índice', round(os.path.getsize(f'{sal}/indice.js') / 1e3), 'KB; mayor', sorted((round(os.path.getsize(f) / 1e6, 2), os.path.basename(f)) for f in n)[-4:])
