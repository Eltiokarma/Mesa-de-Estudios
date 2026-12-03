// Prueba de «Razonamiento con figuras» (etapa 14, 3 dic 2026). Lo que el validador no mira: cada cuenta se rehace aparte,
// contando uno por uno (los lados del borde de cada figura de baldosas, la serie paso a paso, las reglas en cada tarjeta,
// los triángulos con las tres rectas que los forman, los rectángulos con sus cuatro bordes y los cubitos de un cubo con
// sus caras pintadas), y se compara con lo que la unidad escribe. Además: el validador con calidad 2 simulada (la unidad
// no lleva la marca), una sola opción correcta en Predice y en «Ahora tú», y los colores de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
require('../../../nucleo/kit/piezas/geo-cubitos-3d.js');
const def = require('./razonamiento-con-figuras.js');
const C = require('../../../catalogo/cursos/geometria.json');

const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));
const SEMILLAS = 300;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const nums = s => (sinDuros(plano(s)).match(/\d+(?: \d{3})*/g) || []).map(x => +x.replace(/ /g, ''));
const ultimo = s => { const l = nums(s); return l[l.length - 1]; };
const idea = id => def.ideas.find(i => i.id === id);
const par = k => k * (k - 1) / 2;

test('calidad 2 simulada: el validador no encuentra nada (200 semillas)', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
});

test('la unidad lleva la marca de calidad 2 (se pone al integrarla)', () => {
  assert.equal(def.calidad, 2);
});

test('seis ideas con los ids de la propuesta; rutas salió y conteo-de-cuadrilateros entró', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['perimetro', 'series-y-analogias', 'distribucion', 'conteo-de-triangulos', 'conteo-de-cuadrilateros', 'cubos-ocultos']);
});

// ---------- Idea 1: el borde, lado por lado ----------
// Cuenta los lados de la figura que no comparte con otra baldosa, mirando los cuatro lados de cada una.
const bordeContado = cs => { const h = new Set(cs.map(c => `${c[0]},${c[1]}`)); let k = 0; for (const [c, f] of cs) for (const [dc, df] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!h.has(`${c + dc},${f + df}`)) k++; return k; };
const uniones = cs => { const h = new Set(cs.map(c => `${c[0]},${c[1]}`)); let k = 0; for (const [c, f] of cs) { if (h.has(`${c + 1},${f}`)) k++; if (h.has(`${c},${f + 1}`)) k++; } return k; };

test('idea 1: cada figura de baldosas con su lado da el borde que dice la respuesta', () => {
  let vistos = 0;
  for (const e of idea('perimetro').ejemplos) {
    const d = e.figura && e.figura.datos;
    if (!d || d.escena !== 'baldosas' || !d.lado || /uniones/.test(plano(e.respuesta))) continue;
    const l = +String(d.lado).replace(/\D/g, '');
    assert.equal(ultimo(e.respuesta), bordeContado(d.celdas) * l, e.titulo);
    vistos++;
  }
  assert.ok(vistos >= 8, `${vistos}`);
  // La predicción: 2 por 3 de 15 cm.
  const pr = idea('perimetro').predice;
  assert.equal(bordeContado(pr.dibujo.datos.celdas) * 15, 150);
  assert.equal(pr.opciones.find(o => o.correcta).texto, '150 cm');
  // El juego: solo el bloque tiene 5 uniones; las demás formas de 5 baldosas, 4.
  const j = idea('perimetro').juega;
  for (const o of j.controles[0].opciones) {
    const cs = j.dibujo({ forma: o.valor }).datos.celdas;
    assert.equal(uniones(cs), o.valor === 'bloque' ? 5 : 4, o.valor);
    assert.equal(j.mision.logrado({ forma: o.valor }), o.valor === 'bloque');
  }
});

test('idea 1: los casos sin figura y los de nivel 3 rehechos aparte', () => {
  const ej = idea('perimetro').ejemplos, r = t => ultimo(ej.find(e => e.titulo === t).respuesta);
  assert.equal(r('Diez en fila'), (4 * 10 - 2 * 9) * 10);
  assert.equal(r('Fila contra rectángulo'), (bordeContado([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]) - bordeContado([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]])) * 10);
  assert.equal(r('Las uniones desde el borde'), (28 - 12) / 2);
  // El borde más largo con 9 baldosas: se prueban todas las figuras conexas de 9 celdas en una caja de 9 por 9 sería
  // mucho; basta ver que una fila da 20 lados y que ninguna figura conexa tiene menos de 8 uniones.
  assert.equal(r('El borde más largo'), bordeContado(Array.from({ length: 9 }, (_, i) => [i, 0])) * 10);
  const rect = (a, b) => { const l = []; for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) l.push([x, y]); return l; };
  assert.equal(r('Doce de dos maneras'), (bordeContado(rect(2, 6)) - bordeContado(rect(3, 4))) * 10);
  assert.equal(r('Contar las uniones'), uniones([[0, 0], [0, 1], [0, 2], [1, 2]]));
});

// ---------- Idea 2: la serie, paso a paso ----------
const DIRS = ['arriba', 'arriba a la derecha', 'la derecha', 'abajo a la derecha', 'abajo', 'abajo a la izquierda', 'la izquierda', 'arriba a la izquierda'];
const ESQS = ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la derecha', 'abajo a la izquierda'];
// Avanza de la 1.ª a la n.ª, una mayólica a la vez (sin restos ni fórmulas).
function caminar(n, paso, kr) { let fl = 0, ra = 1, pu = 0; for (let i = 1; i < n; i++) { fl = (fl + paso) % 8; ra = ra === kr ? 1 : ra + 1; pu = (pu + 1) % 4; } return { fl: DIRS[fl], ra, pu: ESQS[pu] }; }

test('idea 2: las mayólicas lejanas, caminando de una en una', () => {
  const ej = idea('series-y-analogias').ejemplos, rp = t => sinDuros(plano(ej.find(e => e.titulo === t).respuesta));
  assert.match(rp('La quinta flecha'), new RegExp(caminar(5, 2, 3).fl));
  assert.equal(caminar(10, 2, 3).ra, 1); assert.match(rp('Las rayas'), /^1 raya$/);
  assert.match(rp('Un octavo de vuelta'), new RegExp(caminar(4, 1, 3).fl));
  assert.match(rp('La sombra que gira'), new RegExp(caminar(6, 2, 3).pu));
  assert.match(rp('La mayólica 50'), new RegExp(`hacia ${caminar(50, 2, 3).fl}`));
  const w30 = caminar(30, 2, 3); assert.match(rp('Dos rasgos en la 30'), new RegExp(`${w30.fl}, con ${w30.ra} rayas`));
  const w = caminar(2027, 2, 3); assert.match(rp('La mayólica 2027'), new RegExp(`hacia ${w.fl}, con ${w.ra} rayas`));
  const c = caminar(100, 1, 3); assert.match(rp('La mayólica 100'), new RegExp(`${c.fl}, punto ${c.pu}`));
  // La primera igual a la 1.ª con flecha de octavos y rayas de 3, buscándola.
  let k = 2; for (; k < 500; k++) { const x = caminar(k, 1, 3); if (x.fl === 'arriba' && x.ra === 1) break; }
  assert.match(rp('Cuándo vuelve todo'), new RegExp(`${k}`));
  // Cuántas iguales a la 1.ª hasta la 60 (flecha de cuartos, rayas de 3), contando.
  let iguales = 0; for (let i = 1; i <= 60; i++) { const x = caminar(i, 2, 3); if (x.fl === 'arriba' && x.ra === 1) iguales++; }
  assert.match(rp('Iguales a la primera'), new RegExp(`${iguales} mayólicas`));
  let arriba = 0; for (let i = 1; i <= 40; i++) if (caminar(i, 2, 3).fl === 'arriba') arriba++;
  assert.match(rp('Cuántas apuntan arriba'), new RegExp(`${arriba} mayólicas`));
  // Predice: la 100.ª con flecha de cuartos y rayas de 3.
  const p = caminar(100, 2, 3), ok = idea('series-y-analogias').predice.opciones.find(o => o.correcta).texto;
  assert.equal(ok, `Flecha hacia ${p.fl}, con ${p.ra} raya`);
  // Misión del juego: la primera igual a la 1.ª es la 13.ª.
  let m = 2; for (; m < 100; m++) { const x = caminar(m, 2, 3); if (x.fl === 'arriba' && x.ra === 1) break; }
  assert.equal(idea('series-y-analogias').juega.mision.logrado({ n: m }), true);
});

// ---------- Idea 3: cada regla en cada tarjeta ----------
test('idea 3: en la predicción una sola regla candidata cumple en las tres tarjetas, y da 11', () => {
  const cartas = [[2, 4, 3, 5], [3, 5, 6, 9], [4, 2, 1, 7]], falta = [5, 3, 4];
  const reglas = { 'a · b − c': q => q[0] * q[1] - q[2], 'a + b − 1': q => q[0] + q[1] - 1, 'c + 2': q => q[2] + 2, 'a + b + c': q => q[0] + q[1] + q[2] };
  const buenas = Object.keys(reglas).filter(t => cartas.every(c => reglas[t](c) === c[3]));
  assert.deepEqual(buenas, ['a · b − c']);
  assert.equal(reglas[buenas[0]](falta), 11);
  const pr = idea('distribucion').predice;
  assert.equal(pr.opciones.find(o => o.correcta).texto, '11');
  // Cada distractor es lo que da su regla en la cuarta tarjeta.
  for (const o of pr.opciones.filter(x => !x.correcta)) {
    const t = Object.keys(reglas).find(k => o.siFuera.includes(k));
    assert.equal(String(reglas[t](falta)), o.texto, o.id);
  }
});

test('idea 3: en el juego solo a · b + c cumple en las tres tarjetas', () => {
  const j = idea('distribucion').juega;
  const cumplen = j.controles[0].opciones.filter(o => /3 de 3/.test(plano(j.lectura({ R: o.valor }))));
  assert.deepEqual(cumplen.map(o => o.valor), ['a · b + c']);
});

// ---------- Idea 4: triángulos con sus tres rectas ----------
// Las rectas de un abanico: r rayos (todos pasan por el vértice) y t transversales paralelas entre sí. Tres rectas forman
// un triángulo si se cortan de a dos en tres puntos distintos.
function triangulosAbanico(r, t) {
  const rectas = [...Array.from({ length: r }, (_, i) => ({ tipo: 'rayo', i })), ...Array.from({ length: t }, (_, k) => ({ tipo: 'trans', k }))];
  const corte = (a, b) => (a.tipo === 'rayo' && b.tipo === 'rayo' ? 'V' : a.tipo === 'trans' && b.tipo === 'trans' ? null : `${a.tipo === 'rayo' ? a.i : b.i}-${a.tipo === 'trans' ? a.k : b.k}`);
  let n = 0;
  for (let x = 0; x < rectas.length; x++) for (let y = x + 1; y < rectas.length; y++) for (let z = y + 1; z < rectas.length; z++) {
    const p = [corte(rectas[x], rectas[y]), corte(rectas[x], rectas[z]), corte(rectas[y], rectas[z])];
    if (p.every(Boolean) && new Set(p).size === 3) n++;
  }
  return n;
}

test('idea 4: los triángulos de cada abanico, contados con sus tres rectas', () => {
  let vistos = 0;
  for (const e of idea('conteo-de-triangulos').ejemplos) {
    const d = e.figura && e.figura.datos;
    if (!d || d.escena !== 'abanico') continue;
    assert.equal(ultimo(e.respuesta), triangulosAbanico(d.r, d.t), e.titulo);
    vistos++;
  }
  assert.ok(vistos >= 6, `${vistos}`);
  assert.equal(triangulosAbanico(6, 1), 15);
  assert.equal(idea('conteo-de-triangulos').predice.opciones.find(o => o.correcta).texto, '15');
  // Segmentos: pares de puntos, uno por uno.
  const pares = p => { let k = 0; for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) k++; return k; };
  const ej = idea('conteo-de-triangulos').ejemplos, r = t => ultimo(ej.find(e => e.titulo === t).respuesta);
  assert.equal(r('Cuatro paraderos'), pares(4));
  assert.equal(r('Seis puntos en una recta'), pares(6));
  assert.equal(r('Un campeonato'), pares(10));
  assert.equal(r('Saludos'), pares(8));
  assert.equal(r('Nueve puntos'), pares(9));
  assert.equal(r('Dos avenidas'), pares(4) + pares(5));
  assert.equal(r('Ida y vuelta'), 12 * 11);
  let p = 2; while (pares(p) < 28) p++; assert.equal(r('Los paraderos desde los tramos'), p);
  let q = 2; while (pares(q) < 6) q++; assert.equal(idea('conteo-de-triangulos').juega.mision.logrado({ p: q }), true);
  // Auditoría (3 dic): el juego no muestra el número de la Predice. Con 5 paraderos daba 10 tramos, lo mismo que el
  // tijeral de 5 maderos: se podía contestar copiando el número del juego sin ver que un triángulo es una pareja.
  const I4 = idea('conteo-de-triangulos'), ctl = I4.juega.controles[0];
  const respuesta = Number(I4.predice.opciones.find(o => o.correcta).texto);
  for (let k = ctl.min; k <= ctl.max; k++) assert.notEqual(pares(k), respuesta, `con ${k} paraderos el juego muestra ${pares(k)}`);
});

// ---------- Idea 5: rectángulos con sus cuatro bordes ----------
function rectangulos(f, c, estrella) {
  let n = 0;
  for (let x0 = 0; x0 <= c; x0++) for (let x1 = x0 + 1; x1 <= c; x1++) for (let y0 = 0; y0 <= f; y0++) for (let y1 = y0 + 1; y1 <= f; y1++) {
    if (!estrella || (estrella[0] >= x0 && estrella[0] < x1 && estrella[1] >= y0 && estrella[1] < y1)) n++;
  }
  return n;
}

test('idea 5: los rectángulos de cada ventana, eligiendo sus cuatro bordes uno por uno', () => {
  let vistos = 0;
  const ej = idea('conteo-de-cuadrilateros').ejemplos;
  for (const e of ej) {
    const d = e.figura && e.figura.datos;
    if (!d || d.escena !== 'ventana' || /no son cuadrados|más de un/.test(e.enunciado)) continue;
    assert.equal(ultimo(e.respuesta), rectangulos(d.f, d.c, d.estrella), e.titulo);
    vistos++;
  }
  assert.ok(vistos >= 6, `${vistos}`);
  const r = t => ultimo(ej.find(e => e.titulo === t).respuesta);
  assert.equal(r('Más de un vidrio'), rectangulos(3, 2) - 6);
  assert.equal(r('El tablero de ajedrez'), rectangulos(8, 8));
  assert.equal(r('Una tira de casillas'), rectangulos(1, 6));
  assert.equal(r('Dieciséis vidrios'), rectangulos(4, 4));
  assert.equal(r('Un tablero de quince casillas'), rectangulos(3, 5));
  let cc = 1; while (rectangulos(2, cc) < 45) cc++; assert.equal(r('Las columnas desde la cuenta'), cc);
  let ff = 1; while (rectangulos(ff, 3) < 60) ff++; assert.equal(r('Las filas desde la cuenta'), ff);
  // Los que no son cuadrados en 2 por 4: se miran los lados de cada uno.
  let noCuad = 0; for (let x0 = 0; x0 <= 4; x0++) for (let x1 = x0 + 1; x1 <= 4; x1++) for (let y0 = 0; y0 <= 2; y0++) for (let y1 = y0 + 1; y1 <= 2; y1++) if (x1 - x0 !== y1 - y0) noCuad++;
  assert.equal(r('Rectángulos que no son cuadrados'), noCuad);
  assert.equal(rectangulos(3, 4), 60);
  assert.equal(idea('conteo-de-cuadrilateros').predice.opciones.find(o => o.correcta).texto, '60');
  // La misión: la única ventana del juego con 30 rectángulos.
  const j = idea('conteo-de-cuadrilateros').juega, buenas = [];
  for (let f = 1; f <= 2; f++) for (let c = 1; c <= 4; c++) if (j.mision.logrado({ f, c })) buenas.push([f, c]);
  assert.deepEqual(buenas, [[2, 4]]);
  assert.equal(rectangulos(2, 4), 30);
});

// ---------- Idea 6: cubitos con sus caras pintadas ----------
function clases(n) {
  const k = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) k[[i, j, l].filter(x => x === 0 || x === n - 1).length]++;
  return k;
}

test('idea 6: las clases de cubitos, mirando cada cubito', () => {
  const ej = idea('cubos-ocultos').ejemplos, r = t => ultimo(ej.find(e => e.titulo === t).respuesta);
  assert.equal(r('El cubito del centro'), clases(3)[0]);
  assert.equal(r('En las aristas'), clases(3)[2]);
  assert.equal(r('Dos caras pintadas'), clases(5)[2]);
  assert.equal(r('Una cara pintada'), clases(5)[1]);
  assert.equal(r('Una cara en el de cuatro'), clases(4)[1]);
  assert.equal(r('El interior del de seis'), clases(6)[0]);
  assert.equal(r('Las aristas del de cuatro'), clases(4)[2]);
  assert.equal(r('Con algo de pintura'), 64 - clases(4)[0]);
  let n = 3; while (clases(n)[0] < 27) n++; assert.equal(r('Desde los de adentro'), n ** 3);
  let m = 3; while (clases(m)[1] < 96) m++; assert.equal(r('Desde una cara'), m ** 3);
  assert.equal(clases(4)[0], 8);
  assert.equal(idea('cubos-ocultos').predice.opciones.find(o => o.correcta).texto, '8');
  // Pilas: se cuentan los cubos de la figura, uno por uno.
  for (const t of ['Una pila escalonada', 'Cajas en un depósito']) assert.equal(r(t), ej.find(e => e.titulo === t).figura.datos.cubos.length, t);
  let pila6 = 0; for (let k = 0; k < 6; k++) pila6 += (6 - k) ** 2;
  assert.equal(r('Una pila de seis pisos'), pila6);
  const j = idea('cubos-ocultos').juega;
  const n30 = [1, 2, 3, 4, 5].filter(k => j.dibujo({ n: k }).datos.cubos.length === 30);
  assert.deepEqual(n30, [4]); assert.equal(j.mision.logrado({ n: 4 }), true);
  // El mundo: el cubo de 5 sin su interior.
  assert.equal(125 - clases(5)[0], 98);
});

// ---------- «Ahora tú»: una correcta, cuatro opciones, y la cuenta rehecha desde el enunciado ----------
test('«Ahora tú»: una sola correcta y cuatro opciones distintas en todas las semillas', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}`);
    assert.equal(new Set(a.opciones.map(o => o.texto)).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
  }
});

test('«Ahora tú»: la correcta rehecha desde el enunciado', () => {
  const ok = a => a.opciones.find(o => o.correcta).texto;
  for (let s = 0; s < SEMILLAS; s++) {
    let a = idea('perimetro').ahoraTu.generar(s), q = nums(a.pregunta);
    if (s % 5 === 0) assert.equal(nums(ok(a))[0], (2 * q[0] + 2) * q[1], `fila ${s}`);
    if (s % 5 === 1) { const [N, l, f, c] = q; assert.equal(nums(ok(a))[0], 2 * (f + c) * l, `rect ${s}`); assert.equal(N, f * c); }
    a = idea('conteo-de-triangulos').ahoraTu.generar(s); q = nums(a.pregunta);
    // Auditoría (3 dic): tres de cada cinco son de triángulos (abanico, triángulo partido y tijeral).
    if (s % 5 === 0 || s % 5 === 3) assert.equal(+ok(a), triangulosAbanico(q[0], q[1]), `abanico o tijeral ${s}`);
    if (s % 5 === 1) { const k = q[0], t = /paralela/.test(plano(a.pregunta)) ? 2 : 1; assert.equal(+ok(a), triangulosAbanico(k + 2, t), `triángulo partido ${s}`); }
    if (s % 5 === 2) assert.equal(+ok(a), par(q[0]), `pares ${s}`);
    if (s % 5 === 4) assert.equal(par(+ok(a)), q[0], `inverso ${s}`);
    a = idea('conteo-de-cuadrilateros').ahoraTu.generar(s); q = nums(a.pregunta);
    if (s % 5 === 0 || s % 5 === 1) assert.equal(+ok(a), rectangulos(q[0], q[1]), `ventana ${s}`);
    if (s % 5 === 3) { const d = a.dibujo.datos; assert.equal(+ok(a), rectangulos(d.f, d.c, d.estrella), `estrella ${s}`); }
    if (s % 5 === 4) assert.equal(+ok(a), rectangulos(q[0], q[1]) - q[0] * q[1], `varios ${s}`);
    a = idea('cubos-ocultos').ahoraTu.generar(s); q = nums(a.pregunta);
    if (s % 5 === 0) assert.equal(+ok(a), clases(q[0])[0], `sin pintura ${s}`);
    if (s % 5 === 1) assert.equal(+ok(a), clases(q[0])[2], `dos caras ${s}`);
    if (s % 5 === 2) assert.equal(+ok(a), clases(q[0])[1], `una cara ${s}`);
    if (s % 5 === 3) assert.equal(+ok(a), a.dibujo.datos.cubos.length, `pila ${s}`);
    if (s % 5 === 4) assert.equal(+ok(a), q[0] ** 3 - clases(q[0])[0], `algo de pintura ${s}`);
  }
});

test('«Así se resuelve»: la respuesta rehecha aparte en los tipos de conteo', () => {
  for (let s = 0; s < 60; s++) {
    let r = idea('conteo-de-triangulos').resuelve.generar(s), q = nums(r.enunciado), v = ultimo(r.respuesta);
    if (s % 3 === 0) { const t = /paralela/.test(plano(r.enunciado)) ? 2 : 1; assert.equal(v, triangulosAbanico(q[0] + 2, t)); }
    if (s % 3 === 1) assert.equal(v, triangulosAbanico(q[0], q[1]));
    if (s % 3 === 2) assert.equal(par(v), q[0]);
    r = idea('conteo-de-cuadrilateros').resuelve.generar(s); q = nums(r.enunciado); v = ultimo(r.respuesta);
    if (s % 3 === 0) assert.equal(v, rectangulos(q[0], q[1]));
    if (s % 3 === 2) { const d = r.dibujo.datos; assert.equal(v, rectangulos(d.f, d.c, d.estrella)); }
    r = idea('cubos-ocultos').resuelve.generar(s); v = ultimo(r.respuesta);
    if (s % 3 === 1) assert.equal(v, r.dibujo.datos.cubos.length);
    if (s % 3 === 2) assert.equal(clases(v)[0], nums(r.enunciado)[0]);
  }
});

test('Predice: una sola correcta en cada idea', () => {
  for (const i of def.ideas) assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
});

test('colores de la unidad: en la teoría solo naranja, turquesa y violeta (sin verde ni carmín)', () => {
  const malos = [];
  const mira = (x, donde) => { const s = JSON.stringify(x, (k, v) => (typeof v === 'function' ? undefined : v)); if (/c-[dh]\b/.test(s)) malos.push(donde); };
  for (const i of def.ideas) {
    mira([i.lee, i.predice, i.mira, i.regla, i.ejemplos, i.mundo], i.id);
    for (let s = 0; s < 20; s++) { mira(i.ahoraTu.generar(s), `${i.id} ahora tú ${s}`); mira(i.resuelve.generar(s), `${i.id} resuelve ${s}`); }
  }
  assert.deepEqual(malos, []);
});

// ---------- Auditoría (3 dic, cierre delegado): una sola respuesta defendible y distractores con su valor ----------
const textos = (I, n = 200) => {
  const l = I.ejemplos.map(e => ({ t: sinDuros(plano(e.enunciado)), d: (e.datos || []).map(x => sinDuros(plano(x))), alt: (e.alternativas || []).map(x => sinDuros(plano(x))), sol: (e.solucion || []).map(s => sinDuros(plano(s.texto))) }));
  for (let s = 0; s < n; s++) { const c = I.ahoraTu.generar(s); l.push({ t: sinDuros(plano(c.pregunta)), d: (c.datos || []).map(x => sinDuros(plano(x))), sol: [], ops: c.opciones }); }
  for (let s = 0; s < n; s++) { const c = I.resuelve.generar(s); l.push({ t: sinDuros(plano(c.enunciado)), d: (c.datos || []).map(x => sinDuros(plano(x))), sol: [] }); }
  return l;
};

test('auditoría: toda analogía dice que la flecha gira (un reflejo daría otra respuesta)', () => {
  let vistas = 0;
  for (const x of textos(idea('series-y-analogias'))) if (/es a B como C/.test(x.t)) { vistas++; assert.match(x.t, /gira/, x.t); }
  assert.ok(vistas >= 40, `${vistas}`);
});

test('auditoría: en una cuadrícula de casillas, los Datos dicen que un cuadrado también cuenta', () => {
  let vistas = 0;
  for (const x of textos(idea('conteo-de-cuadrilateros'))) if (/casillas/.test(x.t) && !/no son cuadrados/.test(x.t)) {
    vistas++; assert.ok(x.d.some(d => /cuadrado también cuenta/.test(d)), x.t);
  }
  assert.ok(vistas >= 30, `${vistas}`);
  assert.match(plano(idea('conteo-de-cuadrilateros').lee.tarjetas[0].texto), /cuadrado también cuenta/);
});

test('auditoría: con dos o más transversales, vigas o cintas, el texto dice que son paralelas', () => {
  let vistas = 0;
  for (const x of textos(idea('conteo-de-triangulos'))) {
    const m = x.t.match(/(\d+) (transversales|vigas|cintas)/);
    if (m && +m[1] >= 2) { vistas++; assert.match(x.t, /paralel/, x.t); }
  }
  assert.ok(vistas >= 40, `${vistas}`);
  assert.match(plano(idea('conteo-de-triangulos').regla.condicion), /paralelas/);
});

test('auditoría: los distractores de nivel 3 corregidos salen del error que dice su explicación', () => {
  const ej = (i, t) => idea(i).ejemplos.find(e => e.titulo === t);
  const alts = e => e.alternativas.map(Number);
  assert.ok(alts(ej('conteo-de-cuadrilateros', 'La estrella al centro')).includes(2 + 2 + 2 + 2));
  assert.ok(alts(ej('cubos-ocultos', 'Una pila de seis pisos')).includes(1 + 4 + 9 + 16 + 25));
  assert.ok(alts(ej('cubos-ocultos', 'Con algo de pintura')).includes(6 * 4 * 4));
});

test('auditoría: sin erratas en lo generado (guion por menos, «tienen sin pintura», «los casillas»)', () => {
  for (const I of def.ideas) for (const x of textos(I, 100)) {
    const todo = [x.t, ...x.d, ...x.sol, ...(x.ops || []).map(o => sinDuros(plano(o.siFuera || '')))].join(' ');
    assert.doesNotMatch(todo, /(^|[\s(:])-\d/, todo);
    assert.doesNotMatch(todo, /tienen sin pintura|los casillas|varios casillas/, todo);
  }
  for (const I of def.ideas) for (const e of I.ejemplos) for (const s of e.solucion || []) assert.doesNotMatch(sinDuros(plano(s.texto)), /(^|[\s(:])-\d/, s.texto);
});

test('auditoría: «Mira» de los cubitos presenta las clases antes de la regla, y suman el cubo', () => {
  const pasos = idea('cubos-ocultos').mira.pasos, ult = pasos[pasos.length - 1];
  assert.match(plano(ult.texto), /dos caras/);
  assert.match(plano(ult.texto), /con una/);
  assert.match(sinDuros(plano(ult.ecuacion)), /8 \+ 24 \+ 24 \+ 8 = 64/);
  // Cubito por cubito: 8 sin pintura, 24 con una, 24 con dos y 8 con tres, en el cubo de 4.
  const c = [0, 0, 0, 0], b = u => u === 0 || u === 3;
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) c[[x, y, z].filter(b).length]++;
  assert.deepEqual(c, [8, 24, 24, 8]);
});

test('lector en frío (3 dic): «Ahora tú» de cubitos no repite la Predice (cubo de 4 sin pintura)', () => {
  for (let s = 0; s < SEMILLAS; s += 5) {
    const a = idea('cubos-ocultos').ahoraTu.generar(s);
    assert.ok(!(nums(a.pregunta)[0] === 4 && /sin pintura/.test(plano(a.pregunta))), plano(a.pregunta));
  }
});

test('lector en frío (3 dic): la mayoría de «Ahora tú» y «Así se resuelve» de la idea 4 son de triángulos', () => {
  let tri = 0, tot = 0;
  for (let s = 0; s < 60; s++) for (const m of ['ahoraTu', 'resuelve']) {
    const c = idea('conteo-de-triangulos')[m].generar(s); tot++;
    if (/triángulos/.test(plano(c.pregunta || c.enunciado))) tri++;
  }
  assert.ok(tri / tot >= 0.6, `${tri} de ${tot}`);
});
