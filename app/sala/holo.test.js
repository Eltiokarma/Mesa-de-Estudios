// Pruebas del holograma: dónde cae la lente, el paso entre estados y las escenas de Álgebra (docs/holograma.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Holo = require('./holo.js');
const Escenas = require('./holo-escenas.js');
const RAIZ = path.join(__dirname, '..', '..');
const css = fs.readFileSync(path.join(__dirname, 'holo.css'), 'utf8');

const finitos = (x, donde) => { if (typeof x === 'number') assert.ok(Number.isFinite(x), donde); else if (Array.isArray(x)) x.forEach((y, i) => finitos(y, `${donde}[${i}]`)); else if (x && typeof x === 'object') for (const k in x) finitos(x[k], `${donde}.${k}`); };
const revisa = (es, donde) => {
  assert.ok(es.cuerpos.length > 3 && es.alto > 0 && es.ancho > 0, donde); finitos(es, donde);
  const ks = es.cuerpos.map(c => c.k); assert.equal(new Set(ks).size, ks.length, `${donde}: cada cuerpo tiene su clave, para poder pasar de un estado a otro`);
};

test('la lente queda centrada en celular y a la altura pedida, en pantallas chicas y grandes', () => {
  for (const [an, al] of [[320, 568], [360, 640], [360, 780], [412, 915], [768, 1024]]) for (const h of [0.27, 0.405, 0.5, 0.84]) {
    const c = Holo.camara('celular', an, al, h); assert.ok(Math.abs(c.lente[0] - an / 2) < 2, `${an}: ${c.lente[0]}`); assert.ok(Math.abs(c.lente[1] - al * h) < 0.5); assert.ok(c.img[0] >= an - 0.5);
  }
  for (const [an, al] of [[1024, 768], [1366, 768], [1920, 1080]]) { const c = Holo.camara('pc', an, al, 0.72); assert.ok(c.lente[0] > 200 && c.lente[0] < an * 0.38, `${an}: ${c.lente[0]}`); }
});

test('la figura se lee sobre el haz claro: cada color de variable pasa 4,5:1, y es el del tema claro', () => {
  const lin = c => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4), lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  for (const k of ['t', 'o', 'i', 'h', 'd', 'f']) assert.ok((lum(Holo.COLOR.luz) + 0.05) / (lum(Holo.COLOR[k]) + 0.05) >= 4.5, k);
  for (const k of ['o', 'i', 'h', 'd', 'f']) assert.ok(css.includes(`--c-${k}:#${Holo.COLOR[k].map(v => v.toString(16).padStart(2, '0')).join('')}`), k);
});

test('el paso entre dos estados empieza en uno y termina en el otro', () => {
  const a = [{ k: 'x', t: 'caja', p: [0, 0, 0, 1, 1, 1], c: 'f' }], b = [{ k: 'x', t: 'caja', p: [2, 0, 0, 1, 1, 1], c: 'f' }];
  assert.equal(Holo.entre(a, b, 0).find(c => c.k === 'x').p[0], 0); assert.equal(Holo.entre(a, b, 1).find(c => c.k === 'x').p[0], 2);
});

test('lo que cambia sin parar se sigue al instante; un cambio suelto sí se anima', () => {
  const u = {}; assert.deepEqual([0, 33, 66, 100].map(t => Holo.seguido(u, t)), [false, false, true, true]); assert.equal(Holo.seguido(u, 900), false);
});

const unidad = require('../../contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js');
const Kit = require('../../nucleo/kit/kit.js');
for (const r of unidad.requiere) require(path.join(RAIZ, r));

test('la balanza: todos los estados del juego dan una escena completa', () => {
  const i = unidad.ideas[0], j = i.juega; let n = 0;
  const casos = j.controles.reduce((l, c) => l.flatMap(v => { const s = []; for (let x = c.min; x <= c.max; x += c.paso || 1) s.push(Object.assign({}, v, { [c.id]: x })); return s; }), [{}]);
  for (const v of casos) { const dib = j.dibujo(v), P = Kit.piezas[dib.pieza || j.pieza || i.pieza]; if (!Escenas[P.id] || !Escenas[P.id].sirve(dib.datos)) continue; n++; revisa(Escenas[P.id].cuerpos(dib.datos, dib.estado || {}, P), JSON.stringify(v)); }
  assert.ok(n > 3, `solo ${n} casos con escena`);
});

test('la familia de parábolas no muestra el k de la respuesta antes de responder', () => {
  const F = Escenas.familia, d = { tipo: 'k-doble', b: -12, c: 0, k: 36, signo: 1 };
  if (!F.sirve(d)) return assert.fail('la escena ya no reconoce los datos de la plantilla');
  const L = F.limites(d); assert.ok(L.min < d.k && L.max > d.k);
  const antes = F.cuerpos(d, { k: 0 }), despues = F.cuerpos(d, { k: 36, abierta: true }); revisa(antes, 'antes'); revisa(despues, 'después');
  assert.ok(!/\b36\b/.test(JSON.stringify(antes.cuerpos.map(c => [c.txt, c.partes]))), 'la respuesta estaba a la vista');
});

test('cada curso tiene la foto de su mesa, para cuando el aula no está, y ninguna pesa más de 110 KB', () => {
  for (const f of fs.readdirSync(path.join(RAIZ, 'catalogo', 'cursos')).filter(f => f.endsWith('.json'))) for (const v of ['celular', 'pc']) {
    const a = path.join(__dirname, 'holo', `${f.replace('.json', '')}-${v}.webp`); assert.ok(fs.existsSync(a), a); assert.ok(fs.statSync(a).size < 110000, `${a}: ${fs.statSync(a).size}`);
  }
});

test('todo estilo del holograma se apaga con el modo plano: cuelga de data-holo o de su escenario', () => {
  const reglas = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]+\{/g, '').match(/[^{}]+(?=\{)/g).flatMap(s => s.split(/,(?![^(]*\))/)).map(s => s.trim()).filter(s => s && !/^(from|to|\d+%|@)/.test(s));
  for (const s of reglas) assert.match(s, /data-holo|#holo|\.h-|h-ideas/, s);
});

// ---------- objetos de verdad (27 dic 2026) ----------
const M = require('./holo-taller.js');
const MUESTRA = (() => {
  const O = M.cosas, p = [0, 0, 0];
  return { balanzaCocina: O.balanzaCocina('v', p, 2, '81 g', { encima: O.piedra('x', p, 0.5) }), probeta: O.probeta('v', p, 0.4, 2.5, 0.7, { dentro: O.lingote('x', p, 0.5) }), lingote: O.lingote('v', p, 1), medalla: O.medalla('v', p, 1), piedra: O.piedra('v', p, 1), ladrillo: O.ladrillo('v', p, [2, 1, 0.5]), dinamometro: O.dinamometro('v', p, 1.5, 0.5), jarra: O.jarra('v', p, 2, { espuma: true }), hornilla: O.hornilla('v', p, 1, { llama: true }), balon: O.balon('v', p, 2), cubito: O.cubito('v', p, 0.5, 20), polo: O.polo('v', p, 1.5, { mojado: true }), clavo: O.clavo('v', p, 2, { oxido: true }), hueso: O.hueso('v', p, 2), gotas: O.gotas('v', p, 0.5, 2),
    recipiente: O.recipiente('v', p, 2, [[0, 1], [0.5, 1], [1, 0.4]], [[0.3, 'agua'], [0.8, 'aceite']]), buzo: O.buzo('v', p, 2), auto: O.auto('v', p, 3), mano: O.mano('v', p, 1), balde: O.balde('v', p, 1, 1.6, 0.7), vaso: O.vaso('v', p, 2), monton: O.monton('v', p, 1.2, 0.9, 'azucar'), plato: O.plato('v', p, 1), botella: O.botella('v', p, 2.6, { rotulo: 'x' }), salero: O.salero('v', p, 2), bolsa: O.bolsa('v', p, 1.6, 1.8, 'azucar'), tizas: O.tizas('v', p, 2), pesa: O.pesa('v', p, 0.7, '90 g'), olla: O.olla('v', p, 1, { hierve: true }), termometro: O.termometro('v', p, 3, 0.6), cano: O.cano('v', p, 0.3), peine: O.peine('v', p, 2), huevo: O.huevo('v', p, 0.8), arbol: O.arbol('v', p, 2), casa: O.casa('v', p, 2, { g: 30 }), mercado: O.mercado('v', p, 2), colegio: O.colegio('v', p, 2), paradero: O.paradero('v', p, 2), plaza: O.plaza('v', p, 1), dron: O.dron('v', p, 1.5), combi: O.combi('v', p, 2), mototaxi: O.mototaxi('v', p, 2), manzana: O.manzana('v', p, 2, 1), bici: O.bici('v', p, 2), caramelo: O.caramelo('v', p, 0.8), cajaCarton: O.cajaCarton('v', -1, -1, 0, 1, 1, 1), cajon: O.cajon('v', p, 1), queso: O.queso('v', p, 1, { etiqueta: '12 may' }), cuy: O.cuy('v', p, 2), tornillo: O.tornillo('v', p, 0.3, 1, 20, { marca: 'h' }), libro: O.libro('v', p, 2), barro: O.camino('v', p, 2, 1, { barro: true }), empedrado: O.camino('v', p, 2, 1), balsa: O.balsa('v', p, 2), balanza: O.balanza('v', p, 1, 5).cuerpos,
    curva: [M.linea('v', O.curva([[0, 0, 0], [1, 0, 1], [2, 0, 0]]), undefined, { m: 'carbon', junto: 'v' })], cilindro: O.cilindro('v', p, 1, 3, 0.6, { asa: true, pico: true, rayas: 6, dentro: O.monton('x', p, 0.5, 0.3, 'sal') }), matraz: O.matraz('v', p, 1), erlenmeyer: O.erlenmeyer('v', p, 2, 0.4), bureta: O.bureta('v', p, 1, 3, 0.8, { gota: true }), suero: O.suero('v', p, 3, { rotulo: 'x' }), jeringa: O.jeringa('v', p, 0.6, 3, 0.7), manometro: O.manometro('v', p, 1, 0.4), rueda: O.rueda('v', p, 1), inflador: O.inflador('v', p, 2, 0.5, [2, 0, 1]), globo: O.globo('v', p, 1, { cuerda: 1, dentro: O.monton('x', p, 0.3, 0.2, 'sal') }), pelota: O.pelota('v', p, 1), mechero: O.mechero('v', p, 2), tubo: O.tubo('v', [0, 0, 0], [1, 0, 2], 0.2), frasco: O.frasco('v', p, 2, { rotulo: 'x' }), horno: O.horno('v', p, 3), altoHorno: O.altoHorno('v', p, 4), pila: O.pila('v', p, 1), foco: O.foco('v', p, 2, { prende: 1 }), limon: O.limon('v', p, 1), jabon: O.jabon('v', p, 2), phmetro: O.phmetro('v', p, 2, 'pH 3'), cronometro: O.cronometro('v', p, 1, 0.3), ensayo: O.ensayo('v', p, 0.4, 3), gradilla: O.gradilla('v', p, 4, 0.4, [{}, { lleno: 0 }]), pantalla: O.pantalla('v', p, 4, 3, [[0, 1], [1, 0]], { marca: [0.5, 0.5] }), encendedor: O.encendedor('v', p, 3), cerro: O.cerro('v', p, [[0, 1], [1, 3], [2, 0.5]], 0.5), cohete: O.cohete('v', p, 4, { a: 'x', b: 'y' }), tanque: O.tanque('v', p, 3), extintor: O.extintor('v', p, 3), cuchara: O.cuchara('v', p, [1, 0, 2], 0.2), hielo: O.hielo('v', p, [1, 1, 1]), vasoRoto: O.vasoRoto('v', p, 2) };
})();
test('cada objeto se arma con claves propias, medidas finitas y un material que existe', () => {
  assert.deepEqual(Object.keys(M.cosas).filter(k => !['pon', 'caja', 'torno', 'cara', 'hueco', 'palo', 'raya', 'camino', 'fuego'].includes(k) && !MUESTRA[k]), [], 'objetos sin muestra en esta prueba');
  for (const k in MUESTRA) { const ks = MUESTRA[k].map(c => c.k); finitos(MUESTRA[k], k); assert.equal(new Set(ks).size, ks.length, k); for (const b of MUESTRA[k]) { if (b.m) assert.ok(Holo.MATERIAL[b.m], `${k}.${b.k}: no hay material «${b.m}»`); assert.ok(k === 'balanza' || k === 'cajaCarton' || b.junto === 'v', `${k}.${b.k}: suelto`); } }
});
test('los objetos van en tonos apagados: ninguno se confunde con el color de una variable', () => {
  // Croma en Oklab: los colores de variable pasan de 0,12; los materiales se quedan bajo 0,1.
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const croma = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s); };
  for (const k in Holo.MATERIAL) assert.ok(croma(Holo.MATERIAL[k][0]) < 0.1, `${k}: croma ${croma(Holo.MATERIAL[k][0]).toFixed(3)}`);
});
test('las piezas de un objeto se pintan seguidas: nada se mete entre ellas', () => {
  const cam2 = Holo.camara('celular', 360, 780, 0.45), casa = M.cosas.casa('casa', [0, 0, 0], 2), otra = M.cosas.casa('otra', [0.4, 2.2, 0], 2), es = { cuerpos: [...casa, ...otra], caja: [2, 3, 2] }, r = Holo.encuadrar(cam2, es, { w: 336, techo: 88, pie: 4 }), visto = [];
  const ctx = new Proxy({ getTransform: () => ({ a: 1 }) }, { get: (o, k) => (k in o ? o[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: (o, k, x) => { o[k] = x; return true; } });
  const { orden } = Holo.pintar(ctx, cam2, es.cuerpos, { giro: 0.2, vuelca: 0.2, esc: r.esc, alza: r.alza, orden: true }); for (const k of orden) { const d = k.split('.')[0]; if (visto[visto.length - 1] !== d) visto.push(d); }
  assert.deepEqual(visto, ['otra', 'casa']);
});

test('cada átomo lleva el color de su elemento, el mismo de toda la química', () => {
  const E = require('../../nucleo/elementos.js');
  for (const k in Holo.ELEMENTO) assert.equal(`#${Holo.ELEMENTO[k].map(v => v.toString(16).padStart(2, '0')).join('')}`, E.color(k, 'claro'), k);
});
test('los objetos de una escena se guardan y se sacan por su nombre, sin mover lo demás', () => {
  const O = M.cosas, a = { ...M.actos([['la olla', O.olla('o', [0, 0, 0], 1)], ['el clavo', O.clavo('c', [3, 0, 0], 1)]]), caja: [4, 1, 2] }, n = a.cuerpos.length; a.cuerpos.push(M.l('pie', [0, 0, 0], 'x'));
  assert.equal(Holo.con(a, new Set()), a); const b = Holo.con(a, new Set(['la olla', 'el clavo'])); assert.deepEqual(b.cuerpos.map(c => c.k), ['pie']); assert.equal(b.caja, a.caja);
  const c = Holo.con(a, new Set(['el clavo'])); assert.ok(c.cuerpos.length > 1 && c.cuerpos.length < n && c.cuerpos.every(x => !x.k.startsWith('c.'))); assert.equal(a.cuerpos.length, n + 1);
});

// Un lienzo de mentira para medir letras: 7 px por letra alcanza para saber si dos cajas se pisan.
const lienzo = { font: '', measureText: t => ({ width: String(t).length * 7 }) };
const acomoda = cuerpos => { const cam = Holo.camara('celular', 360, 780, 0.45); return Holo.acomodar(lienzo, cam, cuerpos, { giro: 0, vuelca: 0, esc: 0.05, alza: Holo.LENTE.z, orden: true }, 360, 'Archivo', 0); };

test('un rótulo pisado por otro o por una línea se corre; el que va clavado o está libre se queda', () => {
  const letra = (k, p, o) => M.l(k, p, 'rótulo largo', { sola: true, ...o });
  assert.deepEqual(acomoda([letra('a', [0, 0, 1])]), {}, 'solo y libre: no se mueve');
  const dos = acomoda([letra('a', [0, 0, 1]), letra('b', [0.1, 0, 1])]);
  assert.equal(Object.keys(dos).length, 1, 'de dos encimados se mueve uno');
  const linea = M.linea('n', [[-3, 0, 1], [3, 0, 1]], 't', { g: 3 });
  assert.ok(acomoda([linea, letra('a', [0, 0, 1])]).a, 'la línea que lo cruza lo empuja');
  assert.deepEqual(acomoda([linea, letra('a', [0, 0, 1], { clavada: true })]), {}, 'clavado, no se mueve');
});

test('en el transformador, el doble de vueltas se ve como el doble de aros', () => {
  const E = require('../../contenido/escenas/fisica/induccion-electromagnetica.js'), aros = (np, ns) => { const s = E({ unidad: 'induccion-electromagnetica', idea: 'transformador', momento: 'juega', pieza: 'fis-induccion', valores: { np, ns }, datos: { modo: 'transformador', bobinas: { np, ns, ac: true, vp: '220 V alterna', vs: 'V' } }, estado: {} }, M); return ['p', 's'].map(k => s.cuerpos.filter(c => new RegExp(`^${k}\\d+$`).test(c.k)).length); };
  for (const [np, ns] of [[200, 400], [100, 800], [400, 100], [300, 300]]) { const [p, s] = aros(np, ns); assert.ok(p > 0 && s > 0); assert.equal(p * ns, s * np, `${np} y ${ns}`); }
});

test('Razonamiento verbal: la letra manda y el objeto no da la respuesta antes de tiempo', () => {
  const dir = path.join(__dirname, '../../contenido/teoria/razonamiento-verbal'), T = require('../../nucleo/teoria.js'); holo = require('./holo.js'), taller = require('./holo-taller.js'); global.Kit = global.Kit || require('../../nucleo/kit/kit.js');
  const [an, al] = [360, 780], cam = b => holo.camara('celular', an, al, 0.64 - b / al), hueco = { w: an - 32, techo: 100, pie: 4 }; let n = 0, chicas = 0;
  const pone = (u, idea, momento, d, q) => require(`../../contenido/escenas/razonamiento-verbal/${u}.js`)({ unidad: `razonamiento-verbal.${u}`, idea: idea.id, momento, datos: d.datos, estado: d.estado || {}, pieza: d.pieza || idea.pieza, mide: caja => holo.encuadrar(cam(momento === 'predice' ? 36 : 0), { caja, vuelca: 0.1 }, hueco).px, ...q }, taller);
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.includes('test'))) { const u = f.slice(0, -3); if (u === 'tema-e-idea-principal') continue; for (const idea of require(path.join(dir, f)).ideas) for (const m of ['juega', 'predice']) {
    const d = m === 'juega' ? idea.juega.dibujo(T.inicio(idea.juega)) : idea.predice.dibujo, es = pone(u, idea, m, d); n++; const px = holo.encuadrar(cam(m === 'predice' ? 36 : 0), es, hueco).px * es.lee; assert.ok(px > 12, `${u}/${idea.id}/${m}: ${px.toFixed(1)} px`); if (px < 13.4) chicas++; } }
  assert.ok(n > 120 && chicas < 8, `${chicas} de ${n} figuras con la letra chica`);
  const ref = require(path.join(dir, 'cohesion-y-coherencia.js')).ideas.find(i => i.id === 'referente'), act = (v, q) => { const vals = { ...T.inicio(ref.juega), ...v }; return pone('cohesion-y-coherencia', ref, 'juega', ref.juega.dibujo(vals), q).actos.map(a => a[0]).filter(a => /\d$/.test(a) && !a.startsWith('la oración')).join(', '); };
  assert.equal(act({}), 'horno+canasta 1, la caja 2, la caja 3, la caja 4'); assert.equal(act({ lo: 1 }), 'horno+canasta 1, pan 2, la caja 3, la caja 4');
  assert.equal(act({ lo: 2 }), 'horno+canasta 1, la caja 2, la caja 3, la caja 4', 'si se equivoca, sigue cerrada'); assert.equal(act({}, { logrado: true }), 'horno+canasta 1, pan 2, casa 3, abuela 4');
});

test('cada archivo del salón y del holograma se puede leer: un nombre repetido lo apagaría entero en el navegador', () => {
  const vm = require('node:vm');
  for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !f.endsWith('.test.js'))) { const s = fs.readFileSync(path.join(__dirname, f), 'utf8'); if (/^\s*(import|export)\b/m.test(s)) continue; assert.doesNotThrow(() => new vm.Script(s, { filename: f }), f); }
});
