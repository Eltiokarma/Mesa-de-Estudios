// Pruebas propias de «Movimiento y comparación de figuras» (etapa 20, 23 dic 2026). Rehacen las cuentas por otro camino,
// sin el motor de la unidad: los giros con coseno y seno, los reflejos y la simetría central con la fórmula del punto
// medio, las ampliaciones con k desde el origen, y los recorridos y áreas con sus fórmulas de arco y sector. Con eso se
// comprueban, vértice por vértice, las figuras transformadas (juego, predicción, ejemplos, «Ahora tú» y «Así se
// resuelve»), los 90 ejemplos, las predicciones, las misiones y las opciones. Además: el motor del generador da lo mismo,
// colores por letra, letras de nivel 3 repartidas, el laboratorio intacto y sin adelantar ninguna Predice, y el
// validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./transformaciones-de-figuras.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Gen = require('../../../plantillas/rm-movimientos-ideas/generador.js');
const M = def._motor;
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.negrita ?? x.texto ?? '') : String(x ?? ''));
const correcta = ops => ops.find(o => o.correcta).texto;
const IDS = ['mover-sin-deformar', 'girar-alrededor', 'reflejar-en-eje', 'semejanza', 'rodamiento', 'area-barrida'];

// ---------- Cuentas aparte ----------
const red = v => Math.round(v * 1e6) / 1e6 + 0;
const rot = (p, g, C = [0, 0]) => { const a = g * Math.PI / 180, x = p[0] - C[0], y = p[1] - C[1]; return [red(C[0] + x * Math.cos(a) - y * Math.sin(a)), red(C[1] + x * Math.sin(a) + y * Math.cos(a))]; };
const refl = (p, e) => (e.x !== undefined ? [red(2 * e.x - p[0]), p[1]] : [p[0], red(2 * e.y - p[1])]);
const cen = (p, C) => [red(2 * C[0] - p[0]), red(2 * C[1] - p[1])];
const tr = (p, u) => [red(p[0] + u[0]), red(p[1] + u[1])];
const esc = (p, k, O = [0, 0]) => [red(O[0] + k * (p[0] - O[0])), red(O[1] + k * (p[1] - O[1]))];
const n = v => String(red(Math.round(v * 1000) / 1000)).replace('-', '−').replace('.', ',');
const par = p => `(${n(p[0])}; ${n(p[1])})`;   // con espacio sin corte, como la unidad
const conPi = (k, m, u) => `${m ? n(m) : ''}${m && k ? ' + ' : ''}${k ? `${k === 1 ? '' : n(k)}π` : ''} ${u}`;
const area = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const limpio = t => String(t).replace(/(\d)[\s\u00a0\u202f](?=\d{3}\b)/g, '$1');

// La respuesta de un caso, desde sus datos (c.cuenta), sin el motor de la unidad.
function aparte(id, c) {
  const k = c.tipo;
  if (id === 1) {
    if (k === 'imagen') return par(tr(c.A, c.paso));
    if (k === 'paso') return par([c.A2[0] - c.A[0], c.A2[1] - c.A[1]]);
    if (k === 'original') return par([c.A2[0] - c.paso[0], c.A2[1] - c.paso[1]]);
    if (k === 'otro') return par(tr(c.B, [c.A2[0] - c.A[0], c.A2[1] - c.A[1]]));
    if (k === 'dos') return par(tr(tr(c.A, c.paso), c.paso2));
    if (k === 'area') return `${n(area(c.tri.map(p => tr(p, c.paso))))} cm²`;
    if (k === 'suma') return n(c.tri.map(p => tr(p, c.paso)).reduce((s, p) => s + p[c.coord === 'x' ? 0 : 1], 0));
  }
  if (id === 2) {
    if (k === 'imagen' || k === 'grande') return par(rot(c.A, c.giro));
    if (k === 'centro') return par(rot(c.A, c.giro, c.C));
    if (k === 'suma') return n(c.tri.map(p => rot(p, c.giro)).reduce((s, p) => s + p[c.coord === 'x' ? 0 : 1], 0));
  }
  if (id === 3) {
    if (k === 'eje' || k === 'recta') return par(refl(c.A, c.eje));
    if (k === 'central') return par(cen(c.A, c.C));
    if (k === 'dos') return par(refl(refl(c.A, c.e1), c.e2));
  }
  if (id === 4) {
    if (k === 'area') return `${n(c.S * c.k * c.k)} cm²`;
    if (k === 'homotecia') return par(esc(c.tri[0], c.k));
    if (k === 'fichas') { let q = 1; while (c.m * (q + 1) * (q + 1) <= c.N) q++; return n(c.m * q * q); }
    if (k === 'perim') return `${n(c.P1 * Math.sqrt(c.S2 / c.S1))} cm`;
    if (k === 'maqueta') return `${n(c.a * c.b * c.n * c.n / 10000)} m²`;
  }
  if (id === 5) {
    if (k === 'recta') return conPi(2 * c.r * c.n, 0, 'cm');
    if (k === 'poligono') return conPi(2 * c.r, c.lados.reduce((s, l) => s + l, 0), 'cm');
    if (k === 'vueltas') return n((c.R + c.r) / c.r);
    if (k === 'escalon') return conPi(c.r / 2, (c.L1 - c.r) + (c.h - c.r) + c.L2, 'cm');
  }
  if (id === 6) {
    const [a, b, d] = c.t3 || [];
    if (k === 'arco') return conPi(c.t / 360 * 2 * c.r, 0, 'cm');
    if (k === 'esquina') return conPi(Math.hypot(a, b) / 2, 0, 'cm');
    if (k === 'region') return conPi(d * d / 4, a * b, 'cm²');
    if (k === 'volcar') return conPi((a + b + d) / 2, 0, 'cm');
  }
  throw new Error(`sin cuenta aparte: ${id} ${k}`);
}

// La transformación que pide un caso, para revisar sus figuras vértice por vértice. Devuelve [T] o, en dos pasos, [T1, T2].
function transformacion(id, c) {
  const k = c.tipo;
  if (id === 1) {
    if (k === 'imagen' || k === 'area' || k === 'suma' || k === 'original') return [p => tr(p, c.paso)];
    if (k === 'paso' || k === 'otro') return [p => tr(p, [c.A2[0] - c.A[0], c.A2[1] - c.A[1]])];
    if (k === 'dos') return [p => tr(p, c.paso), p => tr(tr(p, c.paso), c.paso2)];
  }
  if (id === 2) return [p => rot(p, c.giro, c.C || [0, 0])];
  if (id === 3) {
    if (k === 'central') return [p => cen(p, c.C)];
    if (k === 'dos') return [p => refl(p, c.e1), p => refl(refl(p, c.e1), c.e2)];
    return [p => refl(p, c.eje)];
  }
  if (id === 4 && k === 'homotecia') return [p => esc(p, c.k)];
  return null;
}

// Revisa una figura: cada figura naranja (la imagen) es la azul (la original) movida punto por punto, y cada punto «X′»
// (o «X″») es el punto «X» movido. Devuelve cuántos vértices revisó.
function revisar(datos, T, donde) {
  if (!datos || !T) return 0;
  let k = 0;
  const azules = (datos.figuras || []).filter(f => f.color === 'i'), naranjas = (datos.figuras || []).filter(f => f.color === 'o');
  if (azules.length === 1 && naranjas.length >= 1) naranjas.forEach((f, j) => {
    const Tj = (f.nombres || []).some(x => /″/.test(x || '')) ? T[T.length - 1] : (f.nombres || []).some(x => /′/.test(x || '')) ? T[0] : T[Math.min(j, T.length - 1)];
    if (f.puntos.length !== azules[0].puntos.length) return;
    azules[0].puntos.forEach((p, v) => { assert.deepEqual(f.puntos[v].map(red), Tj(p), `${donde}: vértice ${v} de la imagen ${j + 1}`); k++; });
  });
  const pts = datos.puntos || [];
  for (const q of pts) {
    const m = /^([A-Z])(′+)/.exec(q.t || '');
    if (!m) continue;
    const o = pts.find(x => x.t && (x.t === m[1] || x.t.startsWith(m[1] + '(')));
    if (!o) continue;
    assert.deepEqual([red(q.x), red(q.y)], T[Math.min(m[2].length, T.length) - 1]([o.x, o.y]), `${donde}: punto ${q.t}`);
    k++;
  }
  return k;
}

// «Ahora tú» y «Así se resuelve» se rehacen con los mismos casos al azar de la unidad, para tener su cuenta.
const AZAR = [M.casoAzar1, M.casoAzar2, M.casoAzar3, M.casoAzar4, M.casoAzar5, M.casoAzar6];
const TIPOS_A = [s => (s % 5 === 4 ? 'suma' : ['imagen', 'otro', 'original', 'paso'][s % 4]), s => ['imagen', 'grande', 'centro', 'suma'][s % 4],
  s => ['eje', 'recta', 'dos', 'central'][s % 4], s => ['area', 'perim', 'fichas', 'maqueta', 'homotecia'][s % 5], s => ['poligono', 'vueltas', 'escalon', 'recta'][s % 4],
  s => ['arco', 'esquina', 'region', 'volcar'][s % 4]];
const TIPOS_R = [s => ['imagen', 'otro', 'dos', 'suma'][s % 4], s => ['imagen', 'grande', 'centro', 'suma'][s % 4], s => ['eje', 'recta', 'dos', 'central'][s % 4],
  s => ['area', 'perim', 'fichas', 'homotecia'][s % 4], s => ['poligono', 'vueltas', 'escalon', 'recta'][s % 4], s => ['arco', 'esquina', 'region', 'volcar'][s % 4]];
function casoDe(k, s, quien) {
  const tipo = (quien === 'a' ? TIPOS_A : TIPOS_R)[k](s), base = quien === 'a' ? s : s + 900;
  for (let j = 0; j < 60; j++) { const c = AZAR[k](M.azar(base + 7919 * j), tipo, quien); if (!M.USADOS.has(c.enun)) return c; }
  throw new Error('sin caso');
}

test('las seis ideas, en orden, con 15 ejemplos cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) assert.equal(i.ejemplos.length, 15, i.id);
});

test('los 90 ejemplos: la respuesta es la de la cuenta aparte', () => {
  assert.equal(M.CUENTAS.length, 90);
  for (const c of M.CUENTAS) assert.equal(limpio(c.respuesta), limpio(aparte(c.idea, c)), `idea ${c.idea} «${c.titulo}»`);
  // Y cada ejemplo muestra esa misma respuesta.
  def.ideas.forEach((i, k) => i.ejemplos.forEach(e => {
    const c = M.CUENTAS.find(x => x.idea === k + 1 && x.titulo === e.titulo);
    assert.ok(c, `${i.id} «${e.titulo}»: sin cuenta`);
    assert.ok(plano(e.respuesta).endsWith(c.respuesta), `${i.id} «${e.titulo}»: ${plano(e.respuesta)}`);
  }));
});

test('los casos al azar (400 semillas por tipo): figuras posibles, sin NaN, y la cuenta aparte da la correcta', () => {
  let n0 = 0;
  AZAR.forEach((gen, k) => {
    const tipos = [...new Set([...Array(20).keys()].flatMap(s => [TIPOS_A[k](s), TIPOS_R[k](s)]))];
    for (const tipo of tipos) for (let s = 0; s < 400; s++) for (const quien of ['a', 'r']) {
      const c = gen(M.azar(s * 31 + 7), tipo, quien), donde = `idea ${k + 1} ${tipo} ${s}`;
      assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify([c.enun, c.resp, c.fig, c.figSol, c.sol])), donde);
      assert.equal(limpio(c.resp), limpio(aparte(k + 1, c.cuenta)), donde);
      const vistos = new Set([c.resp]);
      assert.ok(c.malas.filter(m => !vistos.has(m.t) && vistos.add(m.t)).length >= 3, `${donde}: menos de tres distractores distintos`);
      n0 += revisar(c.fig && c.fig.datos, transformacion(k + 1, c.cuenta), donde) + revisar(c.figSol && c.figSol.datos, transformacion(k + 1, c.cuenta), `${donde} solución`);
      // Lo que se dibuja cabe: ningún vértice fuera de su ventana.
      for (const f of [c.fig, c.figSol]) if (f && f.datos) {
        const [x0, x1, y0, y1] = f.datos.ventana;
        for (const fig of f.datos.figuras || []) for (const p of fig.puntos) assert.ok(p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1, `${donde}: vértice ${p} fuera de la ventana`);
        for (const p of f.datos.puntos || []) assert.ok(p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1, `${donde}: punto ${p.t} fuera`);
      }
    }
  });
  assert.ok(n0 > 5000, `${n0} vértices revisados`);
});

test('vértice por vértice: cada figura transformada sale de la original (juego, predicción, «Mira», ejemplos)', () => {
  let k = 0;
  // Juego 1: la escuadra y su copia con el paso (u; v); la silueta, con el paso de la misión.
  for (const v of Teoria.grilla(idea('mover-sin-deformar').juega.controles)) {
    const d = idea('mover-sin-deformar').juega.dibujo(v).datos, ori = d.figuras[1].puntos;
    assert.deepEqual(d.figuras[2].puntos, ori.map(p => tr(p, [v.u, v.v])), JSON.stringify(v));
    assert.deepEqual(d.figuras[0].puntos, ori.map(p => tr(p, M.META1)));
    k += 2 * ori.length;
  }
  // Juego 2: el banderín girado alrededor del chinche; la silueta, girada 90° en sentido horario.
  for (const v of Teoria.grilla(idea('girar-alrededor').juega.controles)) {
    // figuras: [0] la lámina (gira con el banderín), [1] el casillero, [2] el banderín de antes, [3] el girado.
    const d = idea('girar-alrededor').juega.dibujo(v).datos, ori = d.figuras[2].puntos, g = 90 * v.cuartos * (v.sentido === 'horario' ? -1 : 1);
    assert.deepEqual(d.chinche, [0, 0]);
    assert.deepEqual(d.figuras[3].puntos.map(p => p.map(red)), ori.map(p => rot(p, g)), JSON.stringify(v));
    assert.deepEqual(d.figuras[1].puntos.map(p => p.map(red)), ori.map(p => rot(p, M.META2)));
    assert.deepEqual(d.figuras[0].puntos.map(p => p.map(red)), [[-0.6, -0.6], [4.1, -0.6], [4.1, 3.9], [-0.6, 3.9]].map(p => rot(p, g)), `lámina ${JSON.stringify(v)}`);
    assert.equal(d.figuras[3].estrella, 2, 'la estrella del juego está dibujada');
    k += 2 * ori.length;
  }
  // Juego 3: la ficha reflejada en el espejo x = c; la silueta, en x = 5.
  for (const v of Teoria.grilla(idea('reflejar-en-eje').juega.controles)) {
    const d = idea('reflejar-en-eje').juega.dibujo(v).datos, ori = d.figuras[1].puntos;
    assert.deepEqual(d.espejo, { x: v.c });
    assert.deepEqual(d.figuras[2].puntos, ori.map(p => refl(p, { x: v.c })), JSON.stringify(v));
    assert.deepEqual(d.figuras[0].puntos, ori.map(p => refl(p, { x: M.META3 })));
    k += 2 * ori.length;
  }
  // Juego 4: la foto ampliada desde su esquina O con factor k.
  for (const v of Teoria.grilla(idea('semejanza').juega.controles)) {
    const d = idea('semejanza').juega.dibujo(v).datos, ori = d.figuras[1].puntos;
    assert.deepEqual(d.figuras[0].puntos, ori.map(p => esc(p, v.k)), JSON.stringify(v));
    k += ori.length;
  }
  // Juego 6: la caja tumbada t grados en sentido horario sobre su esquina de abajo a la derecha.
  for (const v of Teoria.grilla(idea('area-barrida').juega.controles)) {
    const d = idea('area-barrida').juega.dibujo(v).datos, ori = d.figuras[0].puntos, O = ori[1];
    const img = d.figuras.find(f => f.color === 'o');
    if (v.t === 0) continue;
    assert.deepEqual(img.puntos.map(p => p.map(red)), ori.map(p => rot(p, -v.t, O)), JSON.stringify(v));
    k += ori.length;
  }
  // Predicciones reveladas y «Mira».
  k += revisar(idea('mover-sin-deformar').predice.revelar.datos, [p => tr(p, [3, 4])], 'predice 1');
  k += revisar(idea('girar-alrededor').predice.revelar.datos, [p => rot(p, 90)], 'predice 2');
  k += revisar(idea('reflejar-en-eje').predice.revelar.datos, [p => refl(p, { x: 3 })], 'predice 3');
  k += revisar(idea('area-barrida').predice.revelar.datos, [p => rot(p, -90, [15, 0])], 'predice 6');
  const d6 = idea('area-barrida').predice.revelar.datos;
  assert.deepEqual(d6.figuras[1].puntos.map(p => p.map(red)), d6.figuras[0].puntos.map(p => rot(p, -90, [15, 0])));
  // Los ejemplos: la figura del enunciado no trae la imagen pedida; las de solución, sí y bien.
  def.ideas.forEach((i, j) => i.ejemplos.forEach(e => {
    const c = M.CUENTAS.find(x => x.idea === j + 1 && x.titulo === e.titulo);
    if (e.figura) k += revisar(e.figura.datos, transformacion(j + 1, c), `${i.id} «${e.titulo}»`);
  }));
  assert.ok(k > 400, `${k} vértices`);
});

test('las predicciones, resueltas aparte', () => {
  const P = id => correcta(idea(id).predice.opciones);
  assert.equal(P('mover-sin-deformar'), par(tr([1, 4], [4 - 1, 5 - 1])));
  assert.equal(P('mover-sin-deformar'), '(4; 8)');
  assert.equal(P('girar-alrededor'), par(rot([4, 1], 90)));
  assert.equal(P('girar-alrededor'), '(−1; 4)');
  assert.equal(P('reflejar-en-eje'), par(refl([5, 2], { x: 3 })));
  assert.equal(P('semejanza'), `${(12 / 3) * (8 / 2)} fotos`);
  assert.equal(P('rodamiento'), conPi(2 * 1, 4 * 6, 'cm'));
  assert.equal(P('area-barrida'), conPi(90 / 360 * 2 * Math.hypot(15, 20), 0, 'cm'));
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    assert.equal(new Set(i.predice.opciones.map(o => o.texto)).size, i.predice.opciones.length, i.id);
    for (const o of i.predice.opciones) if (!o.correcta) assert.ok(o.siFuera && o.error, `${i.id}: «${o.texto}» sin explicación`);
  }
  // La figura de la Predice no trae la respuesta: ni la imagen pedida ni un rótulo con ella.
  for (const i of def.ideas) {
    const d = i.predice.dibujo.datos, txt = [].concat((d.textos || []).map(t => t.t), (d.cotas || []).map(c => c.t), (d.puntos || []).map(p => p.t), d.pie || []).join(' · ');
    assert.ok(!txt.includes(P(i.id).replace(/ (cm|fotos)$/, '')), `${i.id}: la figura dice la respuesta («${txt}»)`);
    // La copia de la idea 4 va punteada: se ve su tamaño, no cuántas fotos caben.
    assert.ok(!(d.figuras || []).some(f => f.color === 'o' && !f.discontinua), `${i.id}: la imagen ya está dibujada`);
  }
});

test('las misiones: no están cumplidas al abrir, y las cumple lo que dice la cuenta aparte', () => {
  for (const i of def.ideas) assert.equal(i.juega.mision.logrado(Teoria.inicio(i.juega)), false, `${i.id}: cumplida al abrir`);
  const logra = id => Teoria.grilla(idea(id).juega.controles).filter(v => idea(id).juega.mision.logrado(Object.assign({}, Teoria.inicio(idea(id).juega), v)));
  assert.deepEqual(logra('mover-sin-deformar').map(v => [v.u, v.v]), [M.META1]);
  assert.deepEqual(logra('girar-alrededor').map(v => 90 * v.cuartos * (v.sentido === 'horario' ? -1 : 1) % 360).map(g => (g + 360) % 360), [270, 270]);
  assert.deepEqual(logra('reflejar-en-eje').map(v => v.c), [M.META3]);
  assert.deepEqual(logra('semejanza').map(v => 3 * v.k), [7.5]);
  assert.deepEqual(logra('area-barrida').map(v => v.t), [90]);
  // Rodar: el centro recorre menos que el borde solo por dentro de un rincón (el escalón visto desde abajo).
  for (const v of logra('rodamiento')) assert.equal(M.compara(v), 'menos que');
  assert.ok(logra('rodamiento').length >= 1);
});

test('«Ahora tú» (300 semillas) y «Así se resuelve» (150): una sola correcta, opciones distintas, y la cuenta aparte la confirma', () => {
  def.ideas.forEach((i, k) => {
    for (let s = 0; s < 300; s++) {
      const q = i.ahoraTu.generar(s), c = casoDe(k, s, 'a');
      assert.equal(q.pregunta, c.enun, `${i.id} ${s}: no se rehízo el mismo caso`);
      assert.equal(q.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
      assert.equal(new Set(q.opciones.map(o => o.texto)).size, q.opciones.length, `${i.id} ${s}: opciones repetidas`);
      assert.ok(q.opciones.length >= 4, `${i.id} ${s}: menos de cuatro opciones`);
      for (const o of q.opciones) if (!o.correcta) assert.ok(o.siFuera && o.error, `${i.id} ${s}: incorrecta sin explicar`);
      assert.equal(limpio(correcta(q.opciones)), limpio(aparte(k + 1, c.cuenta)), `${i.id} ${s}`);
      assert.ok(q.solucion && q.solucion.texto, `${i.id} ${s}: sin solución`);
      revisar(q.dibujo && q.dibujo.datos, transformacion(k + 1, c.cuenta), `${i.id} ahora tú ${s}`);
      if (q.dibujo) assert.ok(!(q.dibujo.datos.figuras || []).some(f => f.color === 'f'), `${i.id} ${s}: violeta antes de responder`);
    }
    for (let s = 0; s < 150; s++) {
      const r = i.resuelve.generar(s), c = casoDe(k, s, 'r');
      assert.equal(r.enunciado, c.enun, `${i.id} ${s}`);
      assert.equal(r.pasos.length, 5, `${i.id} ${s}`);
      assert.equal(limpio(plano(r.respuesta)), limpio(aparte(k + 1, c.cuenta)), `${i.id} resuelve ${s}`);
      revisar(r.pasos[3].dibujo && r.pasos[3].dibujo.datos, transformacion(k + 1, c.cuenta), `${i.id} resuelve ${s}`);
    }
  });
});

test('la correcta de los ejemplos de nivel 3 no se carga en una letra: ninguna pasa del 45 %', () => {
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3).map(e => e.respuesta[0].negrita);
    for (const L of 'ABCDE') assert.ok(n3.filter(x => x === L).length / n3.length <= 0.45, `${i.id}: ${L}`);
  }
});

test('el motor del generador da lo mismo que el de la unidad y que la cuenta aparte', () => {
  for (let s = 0; s < 400; s++) {
    const r = M.azar(s + 5), A = [r.ent(-6, 6), r.ent(-6, 6)], C = [r.ent(-3, 3), r.ent(-3, 3)], g = r.elegir([90, 180, 270, -90, -180, -270, 450, -630]);
    assert.deepEqual(Gen.calc.girar(A, g, C).map(red), rot(A, g, C), `${s}`);
    assert.deepEqual(M.M.girar([A], g, C)[0].map(red), rot(A, g, C), `${s}`);
    const c = r.ent(-3, 4);
    assert.equal(Gen.calc.resolver({ tipo: 'refl-recta', eje: 'x', c, A }), refl(A, { x: c }).join(';'));
    assert.deepEqual(M.M.reflejar([A], { x: c })[0], refl(A, { x: c }));
    assert.equal(Gen.calc.resolver({ tipo: 'refl-central', C, A }), cen(A, C).join(';'));
    const u = r.ent(-4, 4), v = r.ent(-4, 4);
    assert.equal(Gen.calc.resolver({ tipo: 'imagen-t', A, u, v }), tr(A, [u, v]).join(';'));
    assert.deepEqual(M.M.trasladar([A], u, v)[0], tr(A, [u, v]));
    const k = r.elegir([0.5, 1.5, 2, 3]);
    assert.deepEqual(M.M.ampliar([A], k)[0].map(red), esc(A, k));
  }
  assert.equal(Gen.calc.resolver({ tipo: 'fichas', m: 3, N: 13 }), '12');
  assert.equal(Gen.calc.resolver({ tipo: 'region', a: 3, b: 4 }), '6.25|12');
});

test('cada letra tiene su color en toda la unidad y lo pedido no va en violeta antes de responder', () => {
  const vistos = [];
  const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') vistos.push(x); else Object.values(x).forEach(recorrer); } };
  for (const i of def.ideas) recorrer([i.juega.leyenda, i.mira.pasos, i.regla, i.ejemplos, i.predice.pregunta]);
  const porLetra = {};
  for (const x of vistos) if (/^[a-zA-Zθ]$/.test(x.t)) (porLetra[x.t] = porLetra[x.t] || new Set()).add(x.v);
  for (const [t, cs] of Object.entries(porLetra)) assert.equal(cs.size, 1, `«${t}» en ${[...cs]}`);
  const verde = JSON.stringify(def.ideas.map(i => [i.lee, i.juega.dibujo(Teoria.inicio(i.juega)), i.predice.dibujo, i.mira, i.regla]));
  assert.ok(!/c-d|"color":"d"/.test(verde), 'sin verde');
  for (const i of def.ideas) assert.ok(!/"color":"f"/.test(JSON.stringify(i.predice.dibujo)), `${i.id}: violeta en la figura de Predice`);
});

test('los ejemplos de nivel 3: letras repartidas de A a E en cada idea, cada incorrecta nombrada y al menos dos pasos', () => {
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.equal(n3.length, 5, i.id);
    assert.deepEqual(n3.map(e => e.respuesta[0].negrita).sort(), ['A', 'B', 'C', 'D', 'E'], i.id);
    for (const e of n3) {
      const sol = plano(e.solucion.map(l => l.texto));
      for (const a of e.alternativas) if (a !== plano(e.respuesta.slice(2))) assert.ok(sol.includes(a), `${i.id} «${e.titulo}»: no nombra «${a}»`);
      assert.equal(new Set(e.alternativas).size, 5, `${i.id} «${e.titulo}»`);
      assert.ok(e.solucion.length >= 3, `${i.id} «${e.titulo}»: menos de dos pasos`);
    }
    for (const nv of [1, 2]) assert.equal(i.ejemplos.filter(e => e.nivel === nv).length, 5, `${i.id} nivel ${nv}`);
  }
});

test('el laboratorio: las cuatro mesas de antes, con sus ids, en el mismo orden y con sus ideas', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['fichas-sobre-la-mesa', 'dos-movimientos', 'moneda-y-disco', 'punto-fijo-movil']);
  assert.deepEqual(def.laboratorioIdeas, { 'fichas-sobre-la-mesa': ['mover-sin-deformar', 'girar-alrededor', 'reflejar-en-eje'], 'dos-movimientos': ['girar-alrededor', 'reflejar-en-eje'],
    'moneda-y-disco': ['rodamiento'], 'punto-fijo-movil': ['area-barrida'] });
  for (const ids of Object.values(def.laboratorioIdeas)) for (const id of ids) assert.ok(idea(id), id);
});

// Todos los estados de los controles de una mesa o de un juego.
const estados = m => (m.controles || []).reduce((acc, c) => acc.flatMap(v => (c.opciones ? c.opciones.map(o => o.valor)
  : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => Math.round((c.min + k * c.paso) * 1e6) / 1e6)).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]);
// Las respuestas de las seis Predice, como se escribirían en una lectura o un reto.
const RESPUESTAS = [/\(4;\s6\)/, /\(−1;\s4\)/, /\(1;\s2\)/, /\b16 fotos/, /24 \+ 2π/, /12,5π/];

test('regla 3: ninguna mesa del laboratorio escribe la respuesta de una Predice, ni un juego la de la suya', () => {
  const textos = (m, v) => {
    const out = [plano(m.lectura ? m.lectura(v) : '')];
    for (const inv of m.invitaciones || []) for (const k of ['texto', 'bien', 'pista']) out.push(typeof inv[k] === 'function' ? plano(inv[k](v)) : plano(inv[k]));
    const d = m.dibujo(v);
    if (d && d.datos) out.push(plano(d.datos.pie), JSON.stringify((d.datos.textos || []).map(t => t.t)));
    return out.join(' · ');
  };
  let k = 0;
  for (const m of def.laboratorio) for (const v of estados(m)) {
    const t = textos(m, Object.assign({}, Teoria.inicio(m), v));
    for (const re of RESPUESTAS) assert.ok(!re.test(t), `${m.id} ${JSON.stringify(v)}: «${t.match(re)}»`);
    k++;
  }
  for (const i of def.ideas) for (const v of estados(i.juega)) {
    const vv = Object.assign({}, Teoria.inicio(i.juega), v), t = [plano(i.juega.lectura(vv)), plano(i.juega.mision.texto), plano(i.juega.mision.bien), plano(i.juega.consigna)].join(' · ');
    const re = RESPUESTAS[IDS.indexOf(i.id)];
    assert.ok(!re.test(t), `${i.id} ${JSON.stringify(v)}: «${t.match(re)}»`);
    k++;
  }
  assert.ok(k > 500, `${k} estados`);
  // Las mesas no dibujan el caso de una Predice: la caja de 20 × 15 de la idea 6 no sale en la mesa de las varillas.
  assert.ok(!/20 cm|15 cm/.test(JSON.stringify(estados(def.laboratorio[3]).map(v => def.laboratorio[3].lectura(Object.assign({}, Teoria.inicio(def.laboratorio[3]), v))))));
});

test('el texto no trae NaN, undefined, «[object Object]», «1π» ni «− −»', () => {
  const txt = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.ahoraTu.generar(1), i.resuelve.generar(2)]));
  assert.ok(!/NaN|undefined|\[object Object\]/.test(txt));
  assert.ok(!/(^|[^\d,])1π/.test(txt), '1π');
  assert.ok(!/− −|−\s−/.test(txt), '− −');
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const cat = require('../../../catalogo/cursos/razonamiento-matematico.json');
  const u = (cat.unidades || []).find(x => `razonamiento-matematico.${x.id}` === def.unidad || x.id === def.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 200 }), []);
});

// ---------- Auditoría del 23 dic (cierre delegado): cada prueba falla con la versión del constructor ----------
test('auditoría: la Predice de la ampliación pide un k que el juego no alcanza, y ninguna lectura da la copia de la Predice', () => {
  const s = idea('semejanza'), kMax = s.juega.controles.find(c => c.id === 'k').max;
  const kP = +/k = (\d+)/.exec(s.predice.pregunta)[1];
  assert.ok(kP > kMax, `la Predice usa k = ${kP} y el juego llega a ${kMax}`);
  for (const v of Teoria.grilla(s.juega.controles)) assert.ok(!new RegExp(`${3 * kP} cm por ${2 * kP} cm`).test(plano(s.juega.lectura(v))));
});

const UN_PASO = { 1: ['imagen', 'original', 'paso'], 2: ['imagen'], 3: ['eje', 'recta', 'central'], 4: ['area', 'homotecia'], 5: ['recta'], 6: ['arco'] };
test('auditoría: cada ejemplo de nivel 3 pide al menos dos pasos (no repite un tipo de una sola cuenta)', () => {
  def.ideas.forEach((i, ix) => i.ejemplos.filter(e => e.nivel === 3).forEach(e => {
    const c = M.CUENTAS.find(x => x.idea === ix + 1 && x.titulo === e.titulo);
    assert.ok(!UN_PASO[ix + 1].includes(c.tipo), `idea ${ix + 1} «${e.titulo}»: ${c.tipo} es de un paso`);
  }));
});

// El tamaño de una opción con número; un par no tiene tamaño.
const tam = t => { const x = String(t).replace(/\u202f/g, '').replace(/−/g, '-').replace(/,/g, '.'); if (x.startsWith('(')) return null; const m = /^(-?[\d.]+)?(?: \+ )?(?:(-?[\d.]*)π)?/.exec(x); return (m[1] && !(x.includes('π') && !x.includes('+') && /^-?[\d.]+π/.test(x)) ? +m[1] : 0) + (x.includes('π') ? (/(-?[\d.]*)π/.exec(x)[1] === '' ? 1 : +/(-?[\d.]*)π/.exec(x)[1]) * Math.PI : 0); };
test('auditoría: por idea, la correcta no se adivina por su tamaño (ningún puesto pasa del 45 %)', () => {
  def.ideas.forEach((i, ix) => {
    const grupos = { 'Ahora tú': [], 'nivel 3': [] };
    for (let s = 0; s < 200; s++) { const g = i.ahoraTu.generar(s); grupos['Ahora tú'].push([g.opciones.map(o => plano(o.texto)), 0]); }
    for (const e of i.ejemplos.filter(x => x.alternativas)) grupos['nivel 3'].push([e.alternativas, 'ABCDE'.indexOf(e.respuesta[0].negrita)]);
    for (const [g, L] of Object.entries(grupos)) {
      const cuenta = {}; let n = 0;
      for (const [ops, c] of L) { const v = ops.map(tam); if (v.some(x => x === null)) continue; n++; const p = v.filter(x => x < v[c]).length; cuenta[p] = (cuenta[p] || 0) + 1; }
      if (n >= 5) for (const [p, k] of Object.entries(cuenta)) assert.ok(k / n <= 0.45, `idea ${ix + 1}, ${g}: la correcta tiene ${p} menores en ${k} de ${n}`);
    }
  });
});

test('auditoría: el escalón, el perímetro y la ampliación del área se dibujan a escala desde sus datos', () => {
  for (const [r, L1, h, L2] of [[2, 10, 6, 8], [1, 7, 5, 9], [3, 12, 8, 9]]) {
    const c = M.caso5('escalon', { r, L1, h, L2 }), d = c.fig.datos, [pie, alto, arriba] = d.cotas;
    const e = (pie.a[0] - pie.de[0]) / L1;
    assert.ok(Math.abs((alto.a[1] - alto.de[1]) / h - e) < 1e-9 && Math.abs((arriba.a[0] - arriba.de[0]) / L2 - e) < 1e-9 && Math.abs(d.ruedas[0].r / r - e) < 1e-9, `escalón ${L1}, ${h}, ${L2}`);
  }
  for (const k of [1.5, 2, 3, 4]) {
    const c = M.caso4('perim', { S1: 4, S2: 4 * k * k, P1: 10, que: 'mapas' }), [a, b] = c.fig.datos.figuras.map(f => f.puntos[1][0] - f.puntos[0][0]);
    assert.ok(Math.abs(b / a - k) < 1e-9, `perímetro con k = ${k}: la mayor mide ${b / a} veces la menor`);
  }
  for (const k of [0.5, 1.5, 2, 3, 4]) {
    const c = M.caso4('area', { S: 6, k, que: 'Un mapa' }), [a, b] = c.fig.datos.figuras.map(f => f.puntos[1][0] - f.puntos[0][0]);
    assert.ok(Math.abs(b / a - k) < 1e-9, `área con k = ${k}`);
    assert.ok(!c.fig.datos.figuras[0].foto, 'un mapa no lleva la montaña de la foto');
    assert.match(c.enun, k < 1 ? /Se reduce/ : /Se amplía/);
  }
});

test('auditoría: el enunciado del escalón dice desde dónde se mide cada tramo', () => {
  const c = M.caso5('escalon', { r: 2, L1: 10, h: 6, L2: 8 });
  assert.match(c.enun, /toca el piso a 10 cm del pie de un escalón/);
  assert.match(c.enun, /a 8 cm del borde/);
});

test('auditoría: un par no se parte en dos renglones y los miles van separados', () => {
  const txt = JSON.stringify(def.ideas.map(i => [i.predice, i.mira, i.regla, i.ejemplos, i.ahoraTu.generar(3), i.resuelve.generar(3)]));
  assert.ok(!/\(−?[\d,]+; −?[\d,]+\)/.test(txt), 'un par con espacio que se corta');
  const leidos = def.ideas.flatMap(i => [].concat(...i.ejemplos.map(e => [plano(e.enunciado), ...(e.alternativas || []), ...e.solucion.map(l => plano(l.texto) + ' ' + plano(l.ecuacion || ''))]),
    ...Array.from({ length: 60 }, (_, s) => i.ahoraTu.generar(s).opciones.map(o => plano(o.texto)))));
  assert.ok(leidos.length > 500 && !leidos.some(t => /(^|[^\d,])\d{5,}/.test(t)), 'un número de cinco cifras sin separar');
});

// ---------- Segunda auditoría (24 dic) ----------
test('segunda auditoría: las mesas usan los colores de la teoría (la moneda, verde azulado; lo que resulta, naranja; sin verde ni «A» para el área)', () => {
  const mesa = id => def.laboratorio.find(m => m.id === id);
  const disco = mesa('moneda-y-disco'), barre = mesa('punto-fijo-movil');
  for (const v of Teoria.grilla(disco.controles)) {
    const [fijo, camino, moneda] = disco.dibujo(v).datos.circulos;
    assert.equal(fijo.color, undefined); assert.equal(camino.color, 'o'); assert.equal(moneda.color, 'i');
  }
  for (const v of Teoria.grilla(barre.controles)) {
    assert.ok(barre.dibujo(v).datos.poligonos.every(p => p.color === 'o'));
    const partes = barre.lectura(v).filter(x => x && typeof x === 'object');
    assert.deepEqual(partes, [{ v: 'c-o', t: 'área' }]);
  }
  assert.ok(!/"c-d"|"color":"d"/.test(JSON.stringify([disco, barre].map(m => [m.controles, m.arrastres.map(a => a.color), Teoria.grilla(m.controles).map(v => [m.dibujo(v), m.lectura(v)])]))));
});

test('segunda auditoría: el paso de la Predice de la traslación queda fuera de lo que alcanza el juego (regla 3)', () => {
  const I = idea('mover-sin-deformar'), [cu, cv] = I.juega.controles;
  const m = /de \((\d+);\s(\d+)\) a \((\d+);\s(\d+)\)/.exec(I.predice.pregunta);
  const paso = [m[3] - m[1], m[4] - m[2]];
  assert.ok(paso[0] > cu.max || paso[0] < cu.min || paso[1] > cv.max || paso[1] < cv.min, `el juego alcanza el paso (${paso})`);
  // Ningún estado del juego dibuja la escuadra donde la deja la Predice.
  const fin = JSON.stringify(I.predice.revelar.datos.figuras.find(f => f.color === 'o').puntos);
  for (const v of Teoria.grilla(I.juega.controles)) assert.notEqual(JSON.stringify(I.juega.dibujo(v).datos.figuras.find(f => f.color === 'o').puntos), fin);
});

test('calidad 2 tras la segunda auditoría (24 dic)', () => {
  assert.equal(def.calidad, 2);
});

// 24 dic: con la solución plegada, el borde del plano no puede señalar la respuesta: no cae en la última marca de los dos ejes.
test('ejemplos: la respuesta no cae en la esquina de los números de los ejes', () => {
  for (const i of def.ideas) for (const [k, e] of (i.ejemplos || []).entries()) {
    const d = e.figura && e.figura.datos, t = JSON.stringify(e.respuesta).match(/\((−?[\d,]+);\s(−?[\d,]+)\)/);
    if (!d || !d.ejes || !t) continue;
    const [a, b] = t.slice(1).map(v => +v.replace('−', '-').replace(',', '.')), [x0, x1, y0, y1] = d.ventana;
    if (!a || !b) continue;   // el 0 no lleva número en los ejes
    if (JSON.stringify(d.puntos || []).includes(`"x":${a},"y":${b},`)) continue;
    assert.ok(!([x0 + 1, x1 - 1].includes(a) && [y0 + 1, y1 - 1].includes(b)), `${i.id} ${k + 1}: ${t[0]} en la esquina de ${d.ventana}`);
  }
});
