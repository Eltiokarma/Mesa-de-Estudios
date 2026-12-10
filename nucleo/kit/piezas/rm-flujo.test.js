// Pruebas de la pieza «rm-flujo» (Diagramas de flujo y operadores): limpia, pura, de alto fijo, con sus objetos marcados
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con
// números y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la
// pieza (Lee, el juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y
// «Ahora tú» en 60 semillas). Además: el texto de cada caja, rombo y píldora cabe dentro de su forma; los rieles de dos
// saltos del mismo lado no se pisan; los papeles de color (sin verde ni carmín) y nada violeta antes de responder.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const T = require('../trazo.js');
const P = require('./rm-flujo.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio: x = 4' }, { k: 'pro', t: 'x ← 2x' }, { k: 'sal', t: 'mostrar x' }, { k: 'fin', t: 'Fin' }] },
  { escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio: x = 4' }, { k: 'pro', t: 'x ← x + 3' }, { k: 'fin', t: 'Fin' }], objeto: { tipo: 'pizarra', dentro: 'x = 7', t: 'vasos por preparar' }, tabla: { cols: ['paso', { t: 'x', papel: 'dato' }], filas: [{ c: ['inicio', '4'] }, { c: ['1', { t: '7', papel: 'seguro' }] }] } },
  { escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio: x = 3' }, { k: 'dec', t: '¿x > 4?' }, { k: 'pro', t: 'x ← x − 4', sigue: false }, { k: 'pro', t: 'x ← 2x' }, { k: 'fin', t: 'Fin' }],
    saltos: [{ de: 1, a: 3, lado: 'der', rot: 'no' }, { de: 2, a: 4, lado: 'izq' }], objeto: { tipo: 'balanza', dentro: '3 kg', t: 'sin embalaje' }, apagados: [2] },
  { escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio: x = 0' }, { k: 'dec', t: '¿x < 20?' }, { k: 'pro', t: 'x ← x + 5', sigue: false }, { k: 'fin', t: 'Fin' }],
    saltos: [{ de: 2, a: 1, lado: 'izq' }, { de: 1, a: 3, lado: 'der', rot: 'no' }], objeto: { tipo: 'frasco', monedas: 4, t: 'S/ 20' }, tabla: { cols: ['vuelta', 'x'], reserva: 4, filas: [{ c: ['1', '5'] }] }, nota: 'una nota' },
  { escena: 'flujo', nodos: [{ k: 'ini', t: 'Inicio' }, { k: 'pro', t: 'x ← 1, C ← 0, S ← 0' }, { k: 'fin', t: 'Fin' }], tabla: { libreta: true, cols: ['x', 'C', 'S'], reserva: 6, filas: [{ c: ['1', '1', '1'] }] } },
  { escena: 'maquina', meta: 'Ficha: a ∗ b = 2a + b', maquinas: [{ a: { t: '1', papel: 'dato' }, b: { t: '3', papel: 'factor' }, sale: { t: '?' }, rot: '1 ∗ 3' }] },
  { escena: 'maquina', nota: ['Ficha: a ∗ b = 2a + b', 'Ficha: a # b = ab − b'], maquinas: [{ a: '3', b: '2', sale: '?', rot: 'primero' }, { a: '?', b: '4', sale: { t: '28', papel: 'seguro', desde: 1 }, rot: 'después', simbolo: '#' }] },
  { escena: 'tabla', elems: ['0', '1', '2', '3'], celdas: [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]].map(f => f.map(String)), perilla: { desde: 1, pos: 2, rot: 'queda en 2' }, marcas: [{ fila: 1 }, { col: 1 }, { celda: [1, 1] }] },
  { escena: 'tabla', elems: ['1', '2', '3', '4', '5'], celdas: [1, 2, 3, 4, 5].map(i => [1, 2, 3, 4, 5].map(j => String((i + j) % 5 + 1))), ocultas: [[0, 0]], marcas: [{ celda: [2, 2], papel: 'seguro', desde: 1 }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/diagramas-de-flujo.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib, antes) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {}, antes: !!antes }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo, true);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo, true);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    const fr = Teoria.figuraRegla(idea);
    add(`${idea.id} regla`, fr.pieza || p, fr);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, idea.ahoraTu.generar(s).dibujo, true);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, idea.resuelve.generar(s).dibujo, true);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);
const CORTES = [0, 1, 2, 3, 4];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 800, `${TEORIA.length} figuras`);
  for (const id of ['paso-a-paso', 'condicion', 'seguir-un-bucle', 'contador-y-acumulador', 'operadores', 'tabla-de-operacion']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
});

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo y sin verde ni carmín', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30, donde);
    assert.ok(!/NaN|undefined/.test(P.alt(datos)), donde);
    assert.ok(!/var\(--c-[dh]\)/.test(s), `${donde}: verde o carmín`);
  }
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    if (datos.objeto || datos.escena !== 'flujo' || (datos.tabla && datos.tabla.libreta)) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(R.altoDe(P.dibujar(f.datos, f.estado)));
  assert.equal(Object.keys(porIdea).length, 6);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

test('todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) assert.ok(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de 320 × ${alto}`);
  }
});

test('ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos que lo contienen)', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const bs = R.cajas(P.dibujar(datos, Object.assign({}, estado, { corte: c }))), txt = bs.filter(b => b.tag === 'text'), otros = bs.filter(b => b.tag !== 'text' && !b.caja);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(txt[i], txt[j]), `${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const x of otros) assert.ok(!R.pisa(txt[i], x), `${donde} (corte ${c}): «${txt[i].txt}» pisa un ${x.tag} [${x.x0.toFixed(1)}, ${x.y0.toFixed(1)}, ${x.x1.toFixed(1)}, ${x.y1.toFixed(1)}]`);
    }
  }
});

test('el texto de cada caja, rombo y píldora cabe dentro de su forma', () => {
  const util = { dec: P.ROMBO_UTIL, ini: P.PILDORA_UTIL, fin: P.PILDORA_UTIL, pro: P.CAJA_UTIL, sal: P.CAJA_UTIL - 20 };
  let vistos = 0;
  for (const { donde, datos } of TODAS) for (const nd of datos.nodos || []) {
    vistos++;
    assert.ok(T.ancho(nd.t, 14, 700) <= util[nd.k], `${donde}: «${nd.t}» mide ${T.ancho(nd.t, 14, 700).toFixed(0)} y su ${nd.k} deja ${util[nd.k].toFixed(0)}`);
  }
  assert.ok(vistos > 3000, `${vistos}`);
  // Las tarjetas de la máquina (50 de ancho) y las casillas de la tabla (34).
  for (const { donde, datos } of TODAS) {
    for (const m of datos.maquinas || []) for (const c of [m.a, m.b]) if (c) assert.ok(T.ancho(String(c.t === undefined ? c : c.t), 14, 700) <= 44, `${donde}: tarjeta «${c.t}»`);
    for (const f of datos.celdas || []) for (const c of f) assert.ok(T.ancho(String(c), 14, 700) <= 28, `${donde}: casilla «${c}»`);
    if (datos.tabla) { const n = datos.tabla.cols.length, w = (datos.tabla.libreta ? 100 : 110) / n; for (const f of [{ c: datos.tabla.cols }].concat(datos.tabla.filas || [])) for (const c of f.c) assert.ok(T.ancho(String(c && c.t !== undefined ? c.t : c), 14, 700) <= w, `${donde}: «${c && c.t !== undefined ? c.t : c}» no cabe en su columna de ${w.toFixed(0)}`); }
  }
});

test('los saltos: destino y origen existen, y dos saltos del mismo lado no comparten tramo de riel', () => {
  for (const { donde, datos } of TODAS) {
    const ss = datos.saltos || [], n = (datos.nodos || []).length;
    for (const s of ss) { assert.ok(s.de >= 0 && s.de < n && s.a >= 0 && s.a < n && s.a !== s.de, donde); assert.ok(['der', 'izq'].includes(s.lado), donde); }
    // El tramo vertical de un salto va de la mitad de su origen a un poco antes de su destino: en índices, (de, a − 0,5).
    const tramo = s => [Math.min(s.de, s.a - 0.5), Math.max(s.de, s.a - 0.5)];
    for (let i = 0; i < ss.length; i++) for (let j = i + 1; j < ss.length; j++) if (ss[i].lado === ss[j].lado) {
      const [a0, a1] = tramo(ss[i]), [b0, b1] = tramo(ss[j]);
      assert.ok(a1 <= b0 || b1 <= a0, `${donde}: dos flechas se pisan en el riel ${ss[i].lado}`);
    }
    // Un rombo tiene su salida «no» por un salto, y su flecha de abajo es la del «sí».
    (datos.nodos || []).forEach((nd, k) => { if (nd.k === 'dec') assert.equal(ss.filter(s => s.de === k && s.rot === 'no').length, 1, `${donde}: rombo ${k} sin su «no»`); });
  }
});

test('papeles de color fijos; lo que el alumno ve antes de responder no trae violeta', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 700, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('lo que dice el dato se ve: el «?» de lo pedido, la rama apagada y las tres escenas distintas', () => {
  assert.ok(P.dibujar(MUESTRAS[8], {}).includes('>?<'));
  assert.ok(P.dibujar(MUESTRAS[5], {}).includes('>?<'));
  assert.ok(/opacity="0.35"/.test(P.dibujar(MUESTRAS[2], {})));
  assert.ok(!P.dibujar(MUESTRAS[6], { corte: 0 }).includes('>28<') && P.dibujar(MUESTRAS[6], { corte: 1 }).includes('>28<'));
  const escenas = ['flujo', 'maquina', 'tabla'].map(e => P.dibujar({ escena: e }, {}));
  assert.equal(new Set(escenas).size, 3);
});
