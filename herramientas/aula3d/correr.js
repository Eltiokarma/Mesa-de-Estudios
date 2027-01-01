/* Corre app/sala/aula.js de verdad y guarda lo que pinta, sin navegador: el mismo three.js, los mismos sombreadores y los mismos
 * archivos que baja el alumno, sobre WebGL 2 por software. Muestra también las fallas del código, que una foto de Blender esconde.
 *
 *   node correr.js <ancho> <alto> <salida> <vista> [<vista>…]       → <salida>0.png, <salida>1.png… y, por vista, triángulos y llamadas
 *   foto:fisica es el fondo del holograma tal como lo pide app/sala/holo-sala.js cuando no hay aula (fotos.sh)
 *   vista: mesa · alto · pizarra · patio · curso:fisica · rama:fisica:2 · holo:fisica · libre:x,z,giro   ·   con @letras, en ese salón: mesa@letras
 *   SALON=letras  entra primero a ese   ·   cruza:letras:900  va caminando desde donde esté y toma la foto a los 900 ms; sigue:300, 300 ms después; va:fisica:900, lo mismo hacia un curso (o va:patio)
 *   GENTE=1  con los ocho compañeros
 *   CAPA=<carpeta>  usa primero lo horneado que haya ahí, para mirar antes de copiarlo a app/   ·   ARRIBA, ABAJO: px que tapan la cabecera y la consola
 *
 * Pide jsdom, @napi-rs/canvas y gl (10.0.0-rc.3, que trae SwiftShader) en NODE_PATH. No van en el proyecto. No mide fluidez: pinta el procesador.
 */
'use strict';
const { JSDOM } = require('jsdom'), GLX = require('gl'), NC = require('@napi-rs/canvas'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', '..'), [, , W0, H0, SAL, ...VISTAS] = process.argv, W = +W0, H = +H0, CAPA = process.env.CAPA;
if (process.env.LETRAS) NC.GlobalFonts.loadFontsFromDir(process.env.LETRAS);
const dom = new JSDOM('<!doctype html><body><div id="caja"></div>', { runScripts: 'outside-only', url: 'http://sala/' }), w = dom.window, d = w.document;
if (process.env.QUIETO) d.documentElement.dataset.quieto = '1';
// Archivos: del proyecto, o de la carpeta CAPA si están ahí.
const leidos = {}, donde = u => { const p = new URL(u, 'http://sala/').pathname, c = CAPA && p.includes('/sala/aula/') && path.join(CAPA, path.basename(p)); return c && fs.existsSync(c) ? c : RAIZ + p; };
const leer = u => { const f = donde(u), b = fs.readFileSync(f); leidos[f] = b.length; return b; };
let reloj = 0, cola = []; const cuadro = ms => { reloj += ms; const q = cola; cola = []; q.forEach(f => f(reloj)); };
Object.assign(w, { DecompressionStream, Response, Blob, self: w, requestAnimationFrame: f => cola.push(f), cancelAnimationFrame: () => { cola = []; }, ResizeObserver: class { observe() {} disconnect() {} }, fetch: async u => (fs.existsSync(donde(u)) ? new Response(leer(u)) : { ok: false }) });
w.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: W, height: H, right: W, bottom: H });
w.Image = class extends NC.Image { set src(v) { super.src = leer(v); } get src() { return ''; } decode() { return Promise.resolve(); } };
// Lienzos: 2D con @napi-rs/canvas, WebGL 2 con gl. Lo que se sube como textura se pasa a puntos sueltos.
const puntos = o => { const c = o && (o.plano2d || (o instanceof NC.Image && Object.assign(NC.createCanvas(o.width, o.height), { de: o }))); if (!c) return o; const g = c.getContext('2d'); if (c.de) g.drawImage(c.de, 0, 0); const i = g.getImageData(0, 0, c.width, c.height); return { width: i.width, height: i.height, data: new Uint8Array(i.data.buffer) }; };
let gl = null; const crear = d.createElement.bind(d);
d.createElement = t => { const e = crear(t); if (t !== 'canvas') return e; let tres = null; e.setPointerCapture = () => {};
  e.getContext = (tipo, op) => { if (tipo === '2d') return (e.plano2d = e.plano2d || NC.createCanvas(e.width, e.height)).getContext('2d'); if (tres) return tres; tres = GLX.createCanvas(W, H).getContext(tipo, Object.assign({}, op, { failIfMajorPerformanceCaveat: false })); if (!gl) { gl = tres; for (const n of ['texImage2D', 'texSubImage2D']) { const f = tres[n].bind(tres); tres[n] = (...x) => f(...x.slice(0, -1), puntos(x[x.length - 1])); } } return tres; }; return e; };
d.createElementNS = (n, t) => (t === 'canvas' ? d.createElement(t) : w.Document.prototype.createElementNS.call(d, n, t));
const correr = f => w.eval(fs.readFileSync(path.join(RAIZ, 'app', f), 'utf8'));
correr('vendor/three/three-mesa.min.js'); w.eval('window.TRES = typeof THREE !== "undefined" ? THREE : window.THREE');
let pinta = null; const Real = w.TRES.WebGLRenderer; w.THREE = Object.assign(Object.create(null), w.TRES, { WebGLRenderer: function (o) { pinta = new Real(o); return pinta; } });
correr('pizarra/indice.js'); correr('sala/salones.js'); correr('sala/holo.js'); correr('sala/aula-modulo.js'); if (process.env.GENTE) { correr('../nucleo/personaje.js'); correr('../nucleo/paseo.js'); correr('sala/aula-personajes.js'); } correr('sala/aula.js');
const cat = JSON.parse(fs.readFileSync(path.join(RAIZ, 'app/datos/catalogo.json'), 'utf8')), cursos = cat.cursos.map(c => ({ id: c.id, nombre: c.nombre, unidades: c.unidades.map(u => ({ id: u.id, nombre: u.nombre, rama: c.ramas.findIndex(r => r.unidades.includes(u.id)) })) }));
// La pizarra la escribe la app: se corre su propia función, con un avance inventado.
const cascara = fs.readFileSync(path.join(RAIZ, 'app/sala/cascara.js'), 'utf8'), trozo = re => cascara.match(re)[0];
const tiza = new Function('plural', 'Z', 'root', 'Pizarras', [/const muestra = [^\n]*/, /const conLecciones = [^\n]*/, /const delSalon = [^\n]*/, /function tiza\([\s\S]*?\n\}/].map(trozo).join('\n').replace(/, pendiente = [^\n]*/, ';') + ';return tiza;')((n, a, b) => `${n} ${n === 1 ? a : b}`, w.Salones, w, w.Pizarras);
const pizarra = (g, w, h, s) => tiza({ cat: { cursos }, est: {}, unidadesDe: c => c.unidades, racha: () => 3, avance: c => c.id === 'quimica' ? 1 : (c.id.length % 5) / 8 }, g, w, h, s);
const leerVista = v0 => { const [v, salon] = v0.split('@'); let [t, a, b] = v.split(':'); if (salon) return Object.assign(leerVista(v), { salon }); if (t === 'foto') t = 'holo'; if (t === 'libre') { const [x, z, giro] = a.split(',').map(Number); return { tipo: t, x, z, giro }; } return Object.assign({ tipo: t }, a && { curso: a }, b !== undefined && { rama: +b }); };
(async () => {
  const aula = await w.Aula.abrir(d.getElementById('caja'), { cursos, pizarra, salon: process.env.SALON, tocar() {}, lugar() {}, modulo() {}, hayLeccion: () => true, lenta: m => console.log('pide el modo plano', m) }); await aula.cargando; if (process.env.GENTE) { await new Promise(r => setTimeout(r, 50)); await aula.gente.cargando; }
  const kb = () => Math.round(Object.values(leidos).reduce((a, b) => a + b, 0) / 1024), primera = kb(); await aula.pedirPatio(); const otro = kb(); for (const v of VISTAS) { const k = (v.split('@')[1] || /^cruza/.test(v) && v.split(':')[1]) || w.Salones.de(v.split(':')[1]); if (k) await (await aula.pedirSalon(k)).cargando; } aula.margen(+process.env.ARRIBA || 0, +process.env.ABAJO || 0);
  for (const [i, v] of VISTAS.entries()) {
    // La foto se encuadra con la lente donde la cámara de Holo la pone sola: así la app puede volver a correrla.
    if (v.startsWith('foto:')) { const c = W > H ? 'pc' : 'celular', K = w.Holo.CAMARAS[c]; aula.disco(w.Holo.camara(c, K.an, K.al).lente[1] / K.al); }
    if (v.startsWith('sigue:')) { for (let q = 0; q < +v.slice(6); q += 16) cuadro(16); } else if (/^(cruza|va):/.test(v)) { const [t, k, ms] = v.split(':'); aula.ir(t === 'va' ? (k === 'patio' ? { tipo: 'patio' } : { tipo: 'curso', curso: k }) : { tipo: 'mesa', salon: k }, { puerta: true }); for (let q = 0; q < +ms; q += 16) cuadro(16); } else aula.ir(leerVista(v), { golpe: true }); for (let k = 0; k < (/^(cruza|sigue|va):/.test(v) ? 0 : process.env.GENTE ? 40 : 6); k++) { cuadro(16); await new Promise(r => setTimeout(r, process.env.GENTE ? 20 : 120)); } aula.pedir(); cuadro(16);
    const b = new Uint8Array(W * H * 4), c = NC.createCanvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b);
    for (let y = 0; y < H; y++) im.data.set(b.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let k = 3; k < im.data.length; k += 4) im.data[k] = 255; g.putImageData(im, 0, 0); fs.writeFileSync(`${SAL}${i}.png`, c.toBuffer('image/png'));
    if (process.env.DETALLE) { const T = w.THREE, f = aula.gente && Object.values(aula.gente.gente).filter(G => G.nodo.visible).map(G => `${G.id}:${G.nivel}=${G.niveles[G.nivel].index.count / 3}`); console.log('   personajes', aula.gente && aula.gente.triangulos, (f || []).join(' ')); const l = []; aula.escena && aula.escena.traverse(o => { if (!o.isMesh || !o.geometry) return; let q = o, ve = true; while (q) { if (!q.visible) ve = false; q = q.parent; } if (!ve) return; const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.count || 1); l.push([Math.round(n), o.name || (o.parent && o.parent.name) || (o.parent && o.parent.parent && o.parent.parent.name) || '?', o.parent && o.parent.position.x.toFixed(1) + ',' + o.parent.position.z.toFixed(1)]); }); l.sort((a, b) => b[0] - a[0]); console.log('   ', l.slice(0, 22).map(x => x.join(' ')).join(' | ')); void T; }
    const e = gl.getError(); console.log(v.padEnd(24), pinta.info.render.triangles, 'triángulos,', pinta.info.render.calls, 'llamadas' + (e ? `, error ${e}` : ''));
  }
  console.log('bajan al entrar', primera, 'KB; el patio', otro - primera, 'KB; con todo lo visto', kb(), 'KB'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
