// Pruebas propias de «Rutas y visualización espacial» (etapa 20, 23 dic 2026). Rehacen cada cuenta por fuerza bruta, sin
// el motor de la unidad: cada ruta del plano y de la caja se recorre paso a paso (con diagonales, esquinas cerradas y
// cuadras cortadas), cada lectura del cartel camino a camino, las 262 144 pilas de 3 × 3 con torres de 0 a 3 para el
// máximo y el mínimo, las cajas tapadas una a una, y un cubo que rueda por el cartón para las caras opuestas. Con eso se
// comprueban los 90 ejemplos, las predicciones, las misiones, «Ahora tú» y «Así se resuelve». Además: una sola correcta,
// letras de nivel 3 repartidas, el laboratorio intacto (las tres mesas 3D primeras, con su id) y el validador con
// calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./rutas-y-visualizacion-espacial.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Gen = require('../../../plantillas/rm-rutas-ideas/generador.js');
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.negrita ?? x.texto ?? '') : String(x ?? ''));
const M = def._motor;

// ---------- Fuerza bruta ----------
const K = p => p.join();
// Rutas de (0, …) a fin, paso a paso; diagonales: saltos 'p|q' permitidos; cerradas y cortes prohibidos.
function rutas(fin, o = {}) {
  const no = new Set(o.cerradas || []), corte = new Set((o.cortes || []).flatMap(c => { const [p, q] = c.split('|'); return [`${p}|${q}`, `${q}|${p}`]; }));
  const diag = (o.diagonales || []).map(c => c.split('|'));
  const lista = [];
  const ir = (p, cam) => {
    if (no.has(K(p))) return;
    if (p.every((x, i) => x === fin[i])) { lista.push(cam); return; }
    for (let e = 0; e < p.length; e++) if (p[e] < fin[e]) { const q = p.slice(); q[e]++; if (!corte.has(`${K(p)}|${K(q)}`)) ir(q, cam.concat([K(q)])); }
    for (const [a, b] of diag) if (a === K(p)) ir(b.split(',').map(Number), cam.concat([b]));
  };
  ir(fin.map(() => 0), [fin.map(() => 0).join()]);
  return lista;
}
const pasaEnOrden = (cam, pts) => { let k = 0; for (const q of cam) if (k < pts.length && q === pts[k]) k++; return k === pts.length; };
// Caminos de un mapa de pueblos con caminos paralelos: cada camino de A a B, tramo por tramo.
function pueblos([forma, t]) {
  const aristas = forma === 'dos' ? [['A', 'P', t[0]], ['P', 'B', t[1]]] : forma === 'tres' ? [['A', 'P', t[0]], ['P', 'Q', t[1]], ['Q', 'B', t[2]]]
    : [['A', 'P', t[0]], ['P', 'B', t[1]], ['A', 'Q', t[2]], ['Q', 'B', t[3]]].concat(t[4] ? [['A', 'B', t[4]]] : []);
  const ir = v => (v === 'B' ? 1 : aristas.filter(a => a[0] === v).reduce((s, [, w, k]) => { let n = 0; for (let c = 0; c < k; c++) n += ir(w); return s + n; }, 0));
  return ir('A');
}
// Lecturas del cartel: de la letra de arriba a la última fila, bajando a una letra a medio paso.
function lecturas(anchos, fin) {
  const x = (r, c) => 2 * c - (anchos[r] - 1);
  let n = 0;
  const ir = (r, c) => { if (r === anchos.length - 1) { if (fin === undefined || fin === null || c === fin) n++; return; } for (let d = 0; d < anchos[r + 1]; d++) if (Math.abs(x(r + 1, d) - x(r, c)) === 1) ir(r + 1, d); };
  for (let c = 0; c < anchos[0]; c++) ir(0, c);
  return n;
}
// Pilas: todas las de 3 × 3 con torres de 0 a 3, agrupadas por sus dos vistas (frente de izquierda a derecha; lado desde
// la derecha, de adelante hacia atrás; la fila 0 de la planta es la de atrás).
let PILAS = null;
const vistas = Mt => [[0, 1, 2].map(c => Math.max(Mt[0][c], Mt[1][c], Mt[2][c])), [2, 1, 0].map(r => Math.max(...Mt[r]))];
function pilas(fr, la) {
  if (!PILAS) {
    PILAS = new Map();
    for (let k = 0; k < 4 ** 9; k++) {
      const t = Array.from({ length: 9 }, (_, i) => Math.floor(k / 4 ** i) % 4), [f, l] = vistas([t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)]), c = `${f}|${l}`;
      if (!PILAS.has(c)) PILAS.set(c, []);
      PILAS.get(c).push(t.reduce((s, x) => s + x, 0));
    }
  }
  return PILAS.get(`${fr}|${la}`) || [];
}
const tapadas = Mt => { let n = 0; for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) for (let z = 0; z < Mt[i][c]; z++) if ([i + 1, i + 2].some(g => g < 3 && Mt[g][c] > z)) n++; return n; };
// El cubo que rueda: en cada cuadro del cartón queda abajo una cara; las letras van en orden de lectura.
function rodar(cs0) {
  const cs = cs0.slice().sort((p, q) => q[1] - p[1] || p[0] - q[0]), cara = new Map(), ori = new Map(), dentro = new Set(cs.map(K));
  cara.set(K(cs[0]), 'D'); ori.set(K(cs[0]), { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', W: 'W' });
  const cola = [cs[0]];
  while (cola.length) {
    const p = cola.shift(), o = ori.get(K(p));
    for (const [d, dx, dy] of [['E', 1, 0], ['W', -1, 0], ['N', 0, 1], ['S', 0, -1]]) {
      const q = [p[0] + dx, p[1] + dy];
      if (!dentro.has(K(q)) || cara.has(K(q))) continue;
      const n = Object.assign({}, o), op = { E: 'W', W: 'E', N: 'S', S: 'N' }[d];
      n.D = o[d]; n[d] = o.U; n.U = o[op]; n[op] = o.D;
      cara.set(K(q), n.D); ori.set(K(q), n); cola.push(q);
    }
  }
  const caras = cs.map(q => cara.get(K(q))), L = 'ABCDEF'.slice(0, cs.length).split(''), OP = { D: 'U', U: 'D', N: 'S', S: 'N', E: 'W', W: 'E' };
  const op = Object.fromEntries(L.map((l, i) => [l, L[caras.indexOf(OP[caras[i]])]]));
  return { cierra: new Set(caras).size === 6, op };
}
function bruta(c) {
  if (c.idea === 1) return rutas([c.m, c.n], c).length;
  if (c.idea === 2) {
    if (c.red) return pueblos(c.red);
    const cams = rutas([c.m, c.n]);
    return c.evita ? cams.filter(cam => !c.pts.some(p => cam.includes(p))).length : cams.filter(cam => pasaEnOrden(cam, c.pts)).length;
  }
  if (c.idea === 3) return rutas([c.a, c.b, c.c], { cerradas: c.cerrados, cortes: c.cortes }).length;
  if (c.idea === 4) return lecturas(c.anchos, c.fin) * (c.doble ? 2 : 1);
  if (c.idea === 5) {
    if (c.pide === 'maximo' || c.pide === 'minimo') { const s = pilas(c.fr, c.la); return c.pide === 'maximo' ? Math.max(...s) : Math.min(...s); }
    const [f, l] = vistas(c.M);
    return { frente: f.join(', '), lado: l.join(', '), total: c.M.flat().reduce((s, x) => s + x, 0), ocultos: tapadas(c.M) }[c.pide];
  }
  if (c.pide === 'cierra') { const ok = c.nets.map(n => rodar(n).cierra); return ok.filter(Boolean).length === 1 ? `El ${ok.indexOf(true) + 1}` : 'varios'; }
  if (c.pide === 'cierraUno') return rodar(c.cs).cierra ? 'Sí' : 'No';
  if (c.pide === 'trio') { const R = rodar(c.cs), ls = c.respuesta.match(/[A-F]/g); return R.cierra && ls.every(a => ls.every(b => R.op[a] !== b)) ? c.respuesta : 'trío con opuestas'; }
  return rodar(c.cs).op[c.x];
}

test('los 90 ejemplos: la respuesta es la de la cuenta aparte, y es la alternativa correcta', () => {
  assert.equal(M.CUENTAS.length, 90);
  for (const c of M.CUENTAS) assert.equal(String(bruta(c)), String(c.respuesta), `${c.titulo}: ${bruta(c)} y no ${c.respuesta}`);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const e of i.ejemplos) {
      const c = M.CUENTAS.find(x => x.titulo === e.titulo);
      assert.ok(c, e.titulo);
      assert.ok(plano(e.respuesta).includes(String(c.respuesta)), `${e.titulo}: la respuesta no dice ${c.respuesta}`);
    }
  }
});

test('las predicciones, resueltas aparte', () => {
  const ok = id => idea(id).predice.opciones.find(o => o.correcta).texto;
  assert.equal(rutas([3, 3], { cerradas: ['1,1'] }).length, 8);
  assert.equal(ok('rutas-en-el-plano'), '8');
  assert.equal(rutas([4, 2]).filter(c => c.includes('2,1')).length, 9);
  assert.equal(ok('paso-obligado'), '9');
  assert.equal(rutas([2, 1, 2]).length, 30);
  assert.equal(ok('rutas-en-el-espacio'), '30');
  assert.equal(lecturas([1, 2, 3, 2, 1]), 6);
  assert.equal(ok('lectura-de-palabras'), '6');
  assert.equal(Math.max(...pilas([1, 3, 2], [2, 2, 3])), 16);
  assert.equal(ok('vistas'), '16');
  assert.equal(rodar([[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]]).cierra, false);
  assert.match(ok('desarrollos'), /^No: dos cuadros caen en la misma cara$/);
  for (const i of def.ideas) assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
});

test('las misiones: no están cumplidas al abrir y alguna posición del juego las cumple', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(base), `${i.id}: cumplida al abrir`);
    assert.ok(Teoria.grilla(j.controles).some(v => j.mision.logrado(Object.assign({}, base, v))), `${i.id}: no se puede cumplir`);
  }
});

test('«Ahora tú» y «Así se resuelve» (300 semillas): una sola correcta y opciones distintas, sin texto roto', () => {
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const a = i.ahoraTu.generar(s);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    const r = i.resuelve.generar(s);
    const txt = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, r.pasos.map(p => p.texto)]);
    assert.ok(!/NaN|undefined|\[object Object\]/.test(txt), `${i.id} ${s}`);
  }
});

test('el motor de la práctica (rm-rutas-ideas) da lo mismo que el de la unidad', () => {
  for (let m = 1; m <= 5; m++) for (let n = 1; n <= 4; n++) assert.equal(Gen.calc.tabla(m, n)[`${m},${n}`], M.cuenta(m, n)[`${m},${n}`], `${m} × ${n}`);
  for (let a = 1; a <= 3; a++) for (let b = 1; b <= 2; b++) for (let c = 1; c <= 3; c++) assert.equal(Gen.calc.tabla3(a, b, c)[`${a},${b},${c}`], M.cuenta3(a, b, c)[`${a},${b},${c}`]);
  for (const Q of Gen.calc.HEXA) assert.equal(Gen.calc.plegar(Q).cierra, M.net(Q).cierra);
  const h = [1, 2, 3], vs = h.flatMap(a => h.flatMap(b => h.map(c => [a, b, c])));
  for (const fr of vs) for (const la of vs) if (Math.max(...fr) === Math.max(...la)) {
    const s = pilas(fr, la);
    assert.equal(M.maximoVistas(fr, la), Math.max(...s), `${fr} ${la}`);
    assert.equal(M.minimoVistas(fr, la), Math.min(...s), `${fr} ${la}`);
  }
});

test('los ejemplos de nivel 3: letras repartidas de A a E en cada idea', () => {
  for (const i of def.ideas) {
    const letras = i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta).trim()[0]);
    assert.ok(new Set(letras).size >= 3, `${i.id}: ${letras}`);
  }
});

test('el laboratorio: las tres mesas 3D primeras, con su id y su pieza, y las otras dos detrás', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['taller-de-cubos', 'pila-que-gira', 'caja-que-gira', 'dos-cierres', 'arma-la-pila']);
  assert.deepEqual(def.laboratorio.map(m => m.pieza), ['rm-taller-3d', 'rm-cubitos-3d', 'rm-cubitos-3d', 'rm-tablero', 'rm-tablero']);
  for (const id of Object.values(def.laboratorioIdeas).flat()) assert.ok(idea(id), id);
});

test('validador con calidad 2 simulada, 400 semillas: sin hallazgos', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 400 });
  assert.deepEqual(p, []);
});

// ---------- Auditoría del cierre (23 dic 2026, rutinas/auditoria/razonamiento-matematico.rutas-y-visualizacion-espacial.md) ----------
// Las celdas de un cartón dibujado plano, con su letra, para el cubo que rueda.
const celdasDe = caras => caras.map(c => ({ q: [Math.round(Math.min(...c.p.map(p => p[0]))), Math.round(Math.min(...c.p.map(p => p[1])))], t: c.t }));

test('auditoría: «Así se resuelve» siempre dice su respuesta, y en «opuesta» es la letra que da el cubo que rueda', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const r = i.resuelve.generar(s), resp = plano(r.respuesta).trim();
    assert.ok(resp.length > 0, `${i.id} ${s}: respuesta vacía`);
    const m = i.id === 'desarrollos' && plano(r.enunciado).match(/opuesta a la ([A-F])/);
    if (m) {
      const cel = celdasDe(r.dibujo.datos.caras), R = rodar(cel.map(c => c.q));
      const orden = cel.slice().sort((p, q) => q.q[1] - p.q[1] || p.q[0] - q.q[0]).map(c => c.t);
      assert.deepEqual(orden, 'ABCDEF'.split(''), `${s}: letras en orden de lectura`);
      assert.equal(resp, R.op[m[1]], `${s}`);
    }
  }
});

// El dibujo en perspectiva de la pieza (filas de atrás corridas 0,5 a la derecha y 0,4 arriba, pintadas del fondo al
// frente): cuántos puntos de una rejilla fina le quedan a cada caja.
function puntosVisibles(M) {
  const R = 40, W = 180, H = 220, buf = new Int32Array(W * H).fill(-1), P = (x, dd, z) => [(x + 0.5 * dd) * R, (z + 0.4 * dd) * R];
  const pinta = (pol, id) => {
    const xs = pol.map(p => p[0]), ys = pol.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x < Math.ceil(Math.max(...xs)); x++) {
      let d = false;
      for (let a = 0, b = pol.length - 1; a < pol.length; b = a++) { const [xa, ya] = pol[a], [xb, yb] = pol[b]; if ((ya > y + 0.5) !== (yb > y + 0.5) && x + 0.5 < (xb - xa) * (y + 0.5 - ya) / (yb - ya) + xa) d = !d; }
      if (d) buf[y * W + x] = id;
    }
  };
  for (let dd = 2; dd >= 0; dd--) for (let z = 0; z < 3; z++) for (let c = 0; c < 3; c++) {
    const f = 2 - dd; if (M[f][c] <= z) continue;
    const id = (f * 3 + c) * 10 + z;
    pinta([P(c + 1, dd, z), P(c + 1, dd + 1, z), P(c + 1, dd + 1, z + 1), P(c + 1, dd, z + 1)], id);
    pinta([P(c, dd, z + 1), P(c + 1, dd, z + 1), P(c + 1, dd + 1, z + 1), P(c, dd + 1, z + 1)], id);
    pinta([P(c, dd, z), P(c + 1, dd, z), P(c + 1, dd, z + 1), P(c, dd, z + 1)], id);
  }
  const n = {}; for (const v of buf) if (v >= 0) n[v] = (n[v] || 0) + 1;
  return n;
}
test('auditoría: en la pila dibujada en perspectiva se ve la torre que decide cada número de la vista pedida', () => {
  const v = idea('vistas');
  for (const g of [s => v.ahoraTu.generar(s), s => v.resuelve.generar(s)]) for (let s = 0; s < 300; s++) {
    const x = g(s), M = x.dibujo.datos.alturas;
    if (!M) continue;
    const n = puntosVisibles(M), ve = (f, c) => (n[(f * 3 + c) * 10 + M[f][c] - 1] || 0) >= 100;   // 6 % de una cara
    if (/de frente/.test(plano(x.pregunta || x.enunciado))) for (let c = 0; c < 3; c++) { const h = Math.max(M[0][c], M[1][c], M[2][c]); assert.ok([0, 1, 2].some(f => M[f][c] === h && ve(f, c)), `${s}: columna ${c} tapada`); }
    else for (let f = 0; f < 3; f++) { const h = Math.max(...M[f]); assert.ok([0, 1, 2].some(c => M[f][c] === h && ve(f, c)), `${s}: fila ${f} tapada`); }
  }
});

test('auditoría: ningún distractor de «Ahora tú» a menos del 2 % de la correcta', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), c = Number(plano(a.opciones.find(o => o.correcta).texto));
    if (!Number.isFinite(c)) continue;
    for (const o of a.opciones) if (!o.correcta) assert.ok(Math.abs(Number(plano(o.texto)) - c) > 0.02 * c, `${i.id} ${s}: ${plano(o.texto)} junto a ${c}`);
  }
});

test('auditoría: la Predice de las vistas no es la pila de las mesas, y ninguna mesa revela una Predice ni usa factoriales', () => {
  const p = idea('vistas').predice;
  assert.notDeepEqual(p.dibujo.datos.frente, [2, 3, 1], 'las vistas de «La pila que gira» y «Arma la pila»');
  const caja = def.laboratorio.find(m => m.id === 'caja-que-gira');
  for (const [a, b, c] of [[2, 2, 1], [2, 1, 2], [1, 2, 2]]) assert.ok(!caja.invitaciones.some(x => x.logrado({ a, b, c, k: 1 }, [])), 'el reto pide la caja de la Predice de la idea 3');
  const textos = JSON.stringify(def.laboratorio.map(m => (m.invitaciones || []).map(x => [x.texto, x.bien, x.pista])));
  assert.ok(!/\d!/.test(textos) && !/permutaci/.test(textos), 'factorial o permutación en un reto');
});

test('auditoría: la regla de los desarrollos usa las letras y colores de su dibujo, y con ella se halla toda opuesta', () => {
  const r = idea('desarrollos').regla, caras = r.dibujo.datos.caras;
  const tono = t => caras.find(c => c.t === t).tono;
  for (const n of r.ecuacion.filter(x => typeof x === 'object')) assert.equal(tono(n.t), n.v === 'c-o' ? 'o' : 'i', n.t);
  assert.ok(!r.ecuacion.some(x => typeof x === 'string' && x.includes('·')), 'el punto se lee como multiplicación');
  // En línea con uno en medio, o en las puntas de una zeta: al menos dos parejas de opuestas en cada cartón que cierra.
  const hay = (cs, p) => cs.some(q => q[0] === p[0] && q[1] === p[1]);
  for (const N of M.HEXA.filter(x => x.cierra)) {
    let k = 0;
    for (let a = 0; a < 6; a++) {
      const b = N.opuesta[a]; if (b < a) continue;
      const [p, q] = [N.cs[a], N.cs[b]], dx = q[0] - p[0], dy = q[1] - p[1];
      const linea = (Math.abs(dx) === 2 && !dy && hay(N.cs, [p[0] + dx / 2, p[1]])) || (Math.abs(dy) === 2 && !dx && hay(N.cs, [p[0], p[1] + dy / 2]));
      const zeta = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(u => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(v => u[0] * v[0] + u[1] * v[1] === 0 &&
        hay(N.cs, [p[0] + u[0], p[1] + u[1]]) && hay(N.cs, [p[0] + u[0] + v[0], p[1] + u[1] + v[1]]) && p[0] + 2 * u[0] + v[0] === q[0] && p[1] + 2 * u[1] + v[1] === q[1]));
      if (linea || zeta) k++;
    }
    assert.ok(k >= 2, claveNet(N));
  }
  assert.match(r.texto, /zeta/);
});
const claveNet = N => N.cs.map(q => q.join()).join(' ');

test('auditoría: textos que eran falsos o empujaban a un distractor', () => {
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  // Con lado 3, 2, 1 (de adelante al fondo), las torres de 3 solo caben en la fila de adelante.
  assert.match(plano(ej('vistas', 'El mínimo con torres de tres').solucion), /fila de adelante/);
  assert.doesNotMatch(plano(ej('vistas', 'El mínimo con torres de tres').solucion), /fila del fondo/);
  assert.doesNotMatch(plano(idea('desarrollos').predice.datos), /seis cuadros/);
  // Ninguna palabra del rombo es un palíndromo: «leer desde abajo» no es un error posible ahí.
  for (let s = 1; s < 300; s += 3) assert.doesNotMatch(plano(idea('lectura-de-palabras').ahoraTu.generar(s).opciones.map(o => o.siFuera)), /desde abajo/);
  assert.doesNotMatch(plano(ej('lectura-de-palabras', 'PLANTAS en rombo').solucion), /desde abajo/);
  // El palíndromo cuenta las dos direcciones: los Datos lo dicen, y no dicen «se lee bajando».
  assert.doesNotMatch(plano(ej('lectura-de-palabras', 'Un palíndromo en rombo').datos), /bajando/);
  // Ninguna cuenta del tipo «20 = 20».
  for (const i of def.ideas) for (let s = 0; s < 200; s++) for (const t of [plano(i.ahoraTu.generar(s).solucion.ecuacion || ''), ...i.resuelve.generar(s).pasos.map(p => plano(p.ecuacion || ''))]) {
    const m = t.match(/^\s*(\d+) = (\d+)\s*$/); assert.ok(!m, `${i.id} ${s}: ${t}`);
  }
  for (const i of def.ideas) for (const e of i.ejemplos) for (const l of e.solucion) { const m = plano(l.ecuacion || '').match(/^\s*(\d+) = (\d+)\s*$/); assert.ok(!m, e.titulo); }
});

// ---------- Lectura en frío, ronda 1 (23 dic 2026, rutinas/frio/razonamiento-matematico.rutas-y-visualizacion-espacial.md) ----------
test('ronda 1: el porqué de cada opuesta sale de la regla y es verdad en el cartón dibujado', () => {
  for (const N of M.HEXA.filter(x => x.cierra)) {
    // Lo que la regla ve de una mirada (en línea o en zeta) siempre es una pareja de opuestas.
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) if (a !== b && M.parejaVista(N, a, b)) assert.equal(N.opuesta[a], b, `${N.cs.join(' ')}: ${a} ${b}`);
    for (let x = 0; x < 6; x++) {
      const t = M.porQueOpuesta(N, x);
      assert.ok(t, `${N.cs.join(' ')}: sin porqué para ${x}`);
      if (/en línea, con la/.test(t) && t.startsWith(`La ${N.letras[x]}`)) assert.ok(M.parejaVista(N, x, N.opuesta[x]));
    }
  }
  // «Tres y tres»: B y E no están en línea; son las puntas de una zeta.
  const e = idea('desarrollos').ejemplos.find(x => x.titulo === 'Tres y tres');
  assert.match(plano(e.solucion[0].texto), /zeta/);
  assert.doesNotMatch(plano(e.solucion[0].texto), /en línea/);
  // «Así se resuelve» y «Ahora tú» de la cara opuesta usan el mismo porqué.
  for (let s = 0; s < 120; s += 3) assert.doesNotMatch(plano(idea('desarrollos').ahoraTu.generar(s).solucion.texto), /Pego la/);
});

test('ronda 1: las leyendas no señalan una esquina, un vértice o una letra que no está marcada', () => {
  for (const i of def.ideas) for (const l of i.juega.leyenda || []) assert.doesNotMatch(plano(l.t), /\b(esa|ese) (esquina|vértice|letra)\b/, i.id);
  assert.ok(!idea('lectura-de-palabras').juega.leyenda.some(l => plano(l.s) === '4'), 'un «4» que no está en pantalla');
});

test('ronda 1: el cartón del juego en «Plano» se dibuja de frente; la caja trae su rosa de direcciones y las aristas de atrás punteadas', () => {
  const j = idea('desarrollos').juega;
  for (const des of [1, 2, 3]) assert.equal(j.dibujo({ des, dob: 0, cara: 'A' }).datos.plano, true);
  const P = require('../../../nucleo/kit/piezas/rm-rutas.js');
  const svg = P.dibujar(idea('rutas-en-el-espacio').regla.dibujo.datos, {});
  assert.match(svg, /data-objeto="direcciones"/);
  assert.match(svg, /stroke-dasharray/);
  for (const t of ['derecha', 'fondo', 'arriba']) assert.match(svg, new RegExp(`>${t}<`));
});

test('ronda 1: textos que el lector no pudo seguir', () => {
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  assert.match(plano(ej('rutas-en-el-plano', 'Una cuadra cortada al medio').solucion[0].texto), /4 desde la esquina de su izquierda y 2 desde la de abajo/);
  assert.match(plano(idea('rutas-en-el-plano').regla.texto), /cuadra cortada/);
  assert.match(plano(ej('desarrollos', 'Cuál cierra').solucion), /En el 1, .*El 3/);
  assert.match(plano(ej('paso-obligado', 'Dos esquinas obligadas').datos), /Q/);
  assert.doesNotMatch(plano(idea('vistas').regla.texto), /puede estar o no/);
  assert.doesNotMatch(plano(idea('lectura-de-palabras').regla.texto), /cada letra de la primera fila/);
});

// ---------- Segunda auditoría (24 dic 2026) ----------
test('auditoría 2: la regla de la idea 1 no manda escribir 1 en todo el borde (un cierre en el borde lo corta)', () => {
  const t = idea('rutas-en-el-plano').regla.texto;
  assert.doesNotMatch(t, /en las esquinas de los dos bordes/);
  assert.match(t, /mientras nada la corte/);
  // El ejemplo «Dos esquinas en obras» tiene un cierre en el borde de abajo: después de él, el borde vale 0.
  const T = M.cuenta(3, 3, { cerradas: ['1,0', '2,2'] });
  assert.equal(rutas([2, 0], { cerradas: ['1,0'] }).length, 0);
  assert.equal(rutas([3, 3], { cerradas: ['1,0', '2,2'] }).length, 4);
  assert.ok(T);
});

test('auditoría 2: el rombo de «Ahora tú» y de «Así se resuelve» no da siempre 20', () => {
  const i = idea('lectura-de-palabras'), vistos = new Set(), resueltos = new Set();
  for (let s = 1; s < 240; s += 3) {
    const a = i.ahoraTu.generar(s), filas = new Set(a.dibujo.datos.nodos.map(v => v.y)).size, ok = +a.opciones.find(o => o.correcta).texto;
    assert.equal(ok, lecturas(M.rombo(filas)), `semilla ${s}`);
    assert.doesNotMatch(a.pregunta, /RADAR/);
    vistos.add(ok);
    resueltos.add(plano(i.resuelve.generar(s).respuesta));
  }
  assert.deepEqual([...vistos].sort((a, b) => a - b), [6, 20, 70]);
  assert.ok(resueltos.size >= 3);
});

const datosAlt = (m, v) => { const d = m.dibujo(v).datos; return d.alt || 'de adelante al fondo: 1, 2, 3'; };
test('auditoría 2: las mesas dicen la vista de lado en el orden de la teoría (de adelante al fondo)', () => {
  for (const id of ['arma-la-pila', 'pila-que-gira']) {
    const m = def.laboratorio.find(x => x.id === id), v = {};
    for (const c of m.controles) v[c.id] = c.inicio !== undefined ? c.inicio : c.opciones[0].valor;
    // La pila del inicio: fondo 2, 3, 1; lado 3, 2, 1 de atrás hacia adelante, o sea 1, 2, 3 desde adelante.
    assert.match(datosAlt(m, v), /de adelante al fondo: 1, 2, 3/, id);
    assert.match(m.lectura(v).join(' ').replace(/\u00a0/g, ' '), /frente 2 3 1 · lado desde adelante 1 2 3$/, id);
  }
  const Mt = [[0, 3, 1], [2, 0, 0], [1, 0, 2]], v = {};
  Mt.forEach((f, r) => f.forEach((h, c) => { v[`h${r}${c}`] = h; }));
  assert.match(def.laboratorio.find(x => x.id === 'arma-la-pila').lectura(v).join(' ').replace(/\u00a0/g, ' '), new RegExp(`lado desde adelante ${vistas(Mt)[1].join(' ')}$`));
  assert.equal(M.vistaLado(Mt).join(' '), vistas(Mt)[1].join(' '));
});

test('auditoría 2: el trío sin alternativas no dice que hay uno solo; con alternativas, solo una vale', () => {
  const e = idea('desarrollos').ejemplos.find(x => x.titulo === 'Tres caras a la vista'), txt = plano(e.solucion.map(s => [s.texto, s.ecuacion]));
  assert.doesNotMatch(txt, /Solo un trío/);
  assert.match(txt, /Hay 8 tríos/);
  // Los 8: una letra de cada pareja de opuestas de la cruz.
  const R = rodar([[1, 2], [0, 1], [1, 1], [2, 1], [3, 1], [1, 0]]), L = 'ABCDEF'.split('');
  let n = 0;
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) if (![[a, b], [a, c], [b, c]].some(([p, q]) => R.op[L[p]] === L[q])) n++;
  assert.equal(n, 8);
  const f = idea('desarrollos').ejemplos.find(x => x.titulo === 'Tres letras juntas'), R2 = rodar([[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0]]);
  assert.equal(f.alternativas.filter(al => { const ls = al.match(/[A-F]/g); return ls.every(p => ls.every(q => R2.op[p] !== q)); }).length, 1);
});

test('auditoría 2: la fuente de la historia es la que se leyó (Rouse Ball, en archive.org) y ningún reto de la pila dicta la regla', () => {
  assert.match(def.historia.fuente.url, /^https:\/\/archive\.org\//);
  for (const m of def.laboratorio) for (const r of m.invitaciones || []) assert.doesNotMatch(plano([r.bien, r.pista]), /menor de sus dos límites/, m.id);
});

test('calidad 2 tras la segunda auditoría (24 dic)', () => {
  assert.equal(def.calidad, 2);
});
