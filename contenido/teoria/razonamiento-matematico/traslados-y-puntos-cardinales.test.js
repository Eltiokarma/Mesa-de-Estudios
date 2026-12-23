// Pruebas de la unidad «Traslados y puntos cardinales» (tanda B3). Las cuentas no se toman del motor de la unidad: el
// recorrido se camina cuadra por cuadra, el mínimo de cada torre se busca entre todas las posiciones posibles (3ⁿ) y los
// puntos pasan de uno en uno hasta que se cumple lo pedido.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const U = require('./traslados-y-puntos-cardinales.js');
const Teoria = require('../../../nucleo/teoria.js');
const RAIZ = path.join(__dirname, '..', '..', '..');
for (const r of U.requiere) require(path.join(RAIZ, r));
const [I1, I2, I3] = U.ideas;
const M = U._motor;
const plano = x => (typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.raiz ? `√(${plano(x.raiz)})` : x.sup ? `${plano(x.sup[0])}^${plano(x.sup[1])}` : plano(x.t ?? x.negrita ?? x.texto ?? Object.values(x))) : '');

// ---------- Cuentas aparte ----------
const PASO = { norte: [0, 1], sur: [0, -1], este: [1, 0], oeste: [-1, 0] }, LETRA = { N: 'norte', S: 'sur', E: 'este', O: 'oeste' };
function caminar(tramos) {   // [['norte', 3], …] → cuadra por cuadra
  let x = 0, y = 0, L = 0;
  for (const [r, k] of tramos) for (let i = 0; i < k; i++) { x += PASO[r][0]; y += PASO[r][1]; L++; }
  return { x, y, L, d2: x * x + y * y };
}
const raizTxt = k => { for (let q = 0; q * q <= k; q++) if (q * q === k) return String(q); return `√${k}`; };
const cu = n => `${n} ${String(n) === '1' ? 'cuadra' : 'cuadras'}`;
function donde(x, y) {
  const v = y > 0 ? 'norte' : 'sur', h = x > 0 ? 'este' : 'oeste';
  return y && x ? `${cu(Math.abs(y))} al ${v} y ${Math.abs(x)} al ${h}` : y ? `${cu(Math.abs(y))} al ${v}` : x ? `${cu(Math.abs(x))} al ${h}` : 'En la salida';
}
// Búsqueda en anchura sobre las 3ⁿ posiciones de la torre: movimientos mínimos de A a C, y cuántos caminos mínimos hay.
const memoria = {};
function buscar(n) {
  if (memoria[n]) return memoria[n];
  const tot = 3 ** n, dist = new Int32Array(tot).fill(-1), vias = new Float64Array(tot), p3 = Array.from({ length: n }, (_, i) => 3 ** i);
  let cola = [0]; dist[0] = 0; vias[0] = 1;
  while (cola.length) {
    const sig = [];
    for (const e of cola) {
      const cima = [-1, -1, -1];
      for (let i = n - 1; i >= 0; i--) cima[Math.floor(e / p3[i]) % 3] = i;   // disco 0: el más chico
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b && cima[a] >= 0 && (cima[b] < 0 || cima[b] > cima[a])) {
        const f = e + (b - a) * p3[cima[a]];
        if (dist[f] < 0) { dist[f] = dist[e] + 1; sig.push(f); }
        if (dist[f] === dist[e] + 1) vias[f] += vias[e];
      }
    }
    cola = sig;
  }
  return (memoria[n] = { min: dist[tot - 1], vias: vias[tot - 1], dist, p3 });
}
// El turno del disco grande en la solución mínima: la distancia hasta «todos los de encima en B», más 1.
const turnoGrande = n => { let e = 0; for (let i = 0; i < n - 1; i++) e += buscar(n).p3[i]; return buscar(n).dist[e] + 1; };
// Pasa puntos de Ana a Beto de medio en medio hasta que se cumple la condición sobre (a, b).
function pasar(a, b, vale) { for (let q = 0; q <= 2 * a; q++) if (vale(a - q / 2, b + q / 2)) return q / 2; return null; }

test('la unidad: sus tres ideas y sus cuatro mesas conservan los ids, los controles y las opciones de antes', () => {
  assert.deepEqual(U.ideas.map(i => i.id), ['camino-y-flecha', 'torre-que-se-muda', 'pasar-un-numero']);
  assert.deepEqual(U.laboratorio.map(m => [m.id, m.controles.map(c => c.id).join()]), [['ruta-en-la-maqueta', 'caso,vista,e,n,k,t'], ['paseo-de-cuatro-tramos', 'e,n,o,s'], ['mudanza-paso-a-paso', 'n,k'], ['pasar-dos-numeros', 'p1,p2']]);
  assert.deepEqual(U.ideas.map(i => i.predice.opciones.map(o => o.id).join()), ['camino,cinco,c,resta', 'suma,cuad,doble,c', 'dif,c,tres,mayor']);
  for (const i of U.ideas) for (const k of ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahoraTu']) assert.ok(i[k], `${i.id}: ${k}`);
});

test('el validador, con calidad 2 simulada y 200 semillas, no encuentra problemas', () => {
  const cat = require(path.join(RAIZ, 'catalogo/cursos/razonamiento-matematico.json')).unidades.find(u => u.id === U.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, U, { calidad: 2 }), { temas: cat.temas, semillas: 200 }), []);
});

test('el mínimo de la torre: la búsqueda exhaustiva de 1 a 10 discos da lo mismo que el motor, y el camino mínimo es único', () => {
  for (let n = 1; n <= 10; n++) { assert.equal(buscar(n).min, M.minMov(n), `${n} discos`); assert.equal(buscar(n).vias, 1, `${n}: camino único`); }
});

test('45 ejemplos: 15 por idea, 5 por nivel, y cada respuesta sale de la cuenta aparte', () => {
  const cuenta = c => {
    if (c.idea === 1) {
      const t = caminar(c.tr.map(([d, k]) => [LETRA[d], k])), u = /km$/.test(c.respuesta) ? k => `${k} km` : cu;
      if (c.que === 'falta') { const s = []; for (let k = 1; k <= 40; k++) if (caminar(c.tr.slice(0, 2).map(([d, q]) => [LETRA[d], q]).concat([['sur', k]])).d2 === 100) s.push(k); assert.equal(s.length, 1); return cu(s[0]); }
      return { d: () => u(raizTxt(t.d2)), L: () => u(t.L), final: () => donde(t.x, t.y), regreso: () => donde(-t.x, -t.y), demas: () => u(t.L - +raizTxt(t.d2)) }[c.que]();
    }
    if (c.idea === 2) {
      const mv = k => `${k} movimientos`;
      return { min: () => mv(buscar(c.n).min), grandeVeces: () => '1 vez', discos: () => { let n = 1; while (buscar(n).min < 63) n++; return `${n} discos`; }, turno: () => `En el movimiento ${turnoGrande(c.n)}`, faltan: () => mv(buscar(c.n).min - c.k),
        tiempo: () => `${buscar(c.n).min * c.s} segundos`, max: () => { let n = 1; while (buscar(n + 1).min <= c.tope) n++; return `${n} discos`; }, mas: () => mv(buscar(c.n).min - buscar(c.n - 1).min), dos: () => mv(buscar(c.n).min + buscar(c.m).min) }[c.tipo]();
    }
    const s = /^S\//.test(c.respuesta) ? k => `S/ ${k}` : c.a ? String : k => `${k} puntos`, ig = (a, b) => a === b;
    return { igualar: () => s(pasar(c.sa, c.sb, ig)), queda: () => s(Math.abs(c.sa - c.p - (c.sb + c.p))), habia: () => { for (let D = 0; ; D++) if (100 + D - c.p === 100 + c.p) return s(D); }, meta: () => s(pasar(c.sa, c.sb, (a, b) => b - a === c.m)),
      sigue: () => s(pasar(c.sa, c.sb, (a, b) => a - b === c.m)), inicioAna: () => { let a = c.fin; for (let i = 0; i < c.p; i++) a++; return s(a); }, dos: () => s(pasar(c.sa, c.sb, ig) / 2), cuatro: () => s(pasar(c.sa, c.sb, ig) / 4),
      cambio: () => s(pasar(c.sa + c.b, c.sb - c.b, ig)), puede: () => (c.a.some(v => c.sa - v === c.sb + v) ? 'Sí' : 'No, la diferencia es impar') }[c.pide]();
  };
  assert.equal(M.CUENTAS.length, 45);
  U.ideas.forEach((idea, k) => {
    const cs = M.CUENTAS.filter(c => c.idea === k + 1);
    assert.equal(idea.ejemplos.length, 15);
    assert.deepEqual([1, 2, 3].map(n => idea.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5]);
    assert.equal(new Set(idea.ejemplos.map(e => e.titulo)).size, 15);
    idea.ejemplos.forEach((e, i) => {
      assert.equal(e.titulo, cs[i].titulo);
      assert.equal(cuenta(cs[i]), cs[i].respuesta, e.titulo);
      assert.ok(plano(e.respuesta).endsWith(cs[i].respuesta), e.titulo);
    });
    const n3 = idea.ejemplos.filter(e => e.nivel === 3);
    assert.equal(n3.map(e => plano(e.respuesta)[0]).sort().join(''), 'ABCDE', 'cada letra, una vez');
    for (const e of n3) assert.equal(e.alternativas['ABCDE'.indexOf(plano(e.respuesta)[0])], plano(e.respuesta).slice(3));
  });
});

// Lee los tramos de un enunciado: «3 cuadras al este, 4 al norte y 3 al oeste».
const tramosDe = t => [...t.matchAll(/(\d+)(?: cuadras?| km)? al (norte|sur|este|oeste)/g)].map(m => [m[2], +m[1]]);
// Un plano girado: el rumbo de cada tramo sale de su dirección en la hoja y de hacia dónde apunta la flecha N.
function tramosDelPlano(d) {
  const P = require(path.join(RAIZ, 'nucleo/kit/piezas/rm-traslados.js')), g = P.geometria(d), giro = { arriba: 0, der: 1, abajo: 2, izq: 3 }[d.norte];
  return d.tramos.map((t, i) => { const dx = g.pts[i + 1][0] - g.pts[i][0], dy = g.pts[i + 1][1] - g.pts[i][1], h = dy < 0 ? 0 : dx > 0 ? 1 : dy > 0 ? 2 : 3; return [['norte', 'este', 'sur', 'oeste'][(h - giro + 4) % 4], t.n]; });
}
const correcta = os => { const c = os.filter(o => o.correcta); assert.equal(c.length, 1); return plano(c[0].texto); };
function respuesta1(q, dib) {
  if (/flecha N/.test(q)) { const t = caminar(tramosDelPlano(dib.datos)); return donde(t.x, t.y); }
  const t = caminar(tramosDe(q));
  return /regresan/.test(q) ? donde(-t.x, -t.y) : cu(raizTxt(t.d2));
}
function respuesta2(q) {
  let m;
  if ((m = q.match(/torre de (\d+) discos de A a C y tarda (\d+) segundos/))) return `${buscar(+m[1]).min * +m[2]} segundos`;
  if ((m = q.match(/torre de (\d+) discos con el mínimo de movimientos\. Ya hizo (\d+)/))) { const v = buscar(+m[1]).min - +m[2]; return `${v} ${v === 1 ? 'movimiento' : 'movimientos'}`; }
  m = q.match(/Tardó (\d+) segundos en cada uno y ([\d\s]+) segundos en total/);
  for (let n = 1; n <= 10; n++) if (buscar(n).min * +m[1] === +m[2].replace(/\s/g, '')) return `${n} discos`;
}
function respuesta3(q) {
  let m; const nums = s => s.match(/\d+/g).map(Number), S = xs => { let t = 0; for (const x of xs) t += x; return t; };
  if (/tiene las cartas/.test(q)) {
    const A = nums(q.match(/Ana tiene las cartas ([^.]+)\./)[1]), B = nums(q.match(/Beto tiene las cartas ([^.]+)\./)[1]);
    const buenas = A.filter((v, i) => S(A.filter((_, j) => j !== i)) === S(B.concat([v])));
    assert.equal(buenas.length, 1, q); return String(buenas[0]);
  }
  const [sa, sb] = nums(q.match(/Ana tiene \d+ puntos y Beto, \d+/)[0]);
  if ((m = q.match(/quede con (\d+) más/))) return `${pasar(sa, sb, (a, b) => b - a === +m[1])} puntos`;
  const b = +q.match(/una carta de (\d+) puntos/)[1];
  return `${pasar(sa + b, sb - b, (x, y) => x === y)} puntos`;
}
const RESP = [respuesta1, respuesta2, respuesta3];

test('las predicciones y «En el mundo»: la correcta sale de la cuenta aparte, y cada incorrecta da de verdad su número', () => {
  const p1 = caminar(tramosDe(I1.predice.pregunta));
  assert.equal(correcta(I1.predice.opciones), cu(raizTxt(p1.d2)));
  assert.equal(p1.L, 10); assert.equal(caminar(tramosDe(I1.predice.pregunta).slice(0, 2)).d2, 25);
  assert.equal(correcta(I2.predice.opciones), `${buscar(6).min} movimientos`);
  assert.equal(buscar(5).min, 31);
  const A = [8, 4, 2, 9, 3], B = [7, 6, 5], S = xs => xs.reduce((a, b) => a + b, 0);
  assert.deepEqual([S(A), S(B)], [26, 18]);
  for (const o of I3.predice.opciones) { const v = +plano(o.texto).match(/\d+/)[0]; assert.ok(A.includes(v)); assert.equal(S(A) - v === S(B) + v, !!o.correcta, o.id); }
  assert.equal(correcta(I1.mundo.pregunta.opciones), '10 m'); assert.equal(6 * 6 + 8 * 8, 100);
  assert.equal(correcta(I2.mundo.pregunta.opciones), String(buscar(9).min)); assert.equal(buscar(8).min, 255);
  assert.equal(correcta(I3.mundo.pregunta.opciones), '1,5 puntos'); assert.equal(pasar(10, 7, (a, b) => a === b), 1.5);
  // La hoja de 1883: 64 discos, y los siglos que dice; ocho discos, más de cuatro minutos.
  const m64 = 2n ** 64n - 1n;
  assert.ok(plano(I2.mundo.parrafos[1]).replace(/\s/g, '').includes(String(m64)));
  assert.ok(m64 / (3600n * 24n * 36525n) > 5000000000n); assert.ok(buscar(8).min > 240);
});

test('las misiones: se logran solo con lo que piden, no con el inicio, y sin mostrar la respuesta de la predicción', () => {
  const sol = i => { const j = i.juega, ini = Teoria.inicio(j); assert.ok(!j.mision.logrado(ini), i.id); return Teoria.grilla(j.controles).map(v => Object.assign({}, ini, v)).filter(v => j.mision.logrado(v)); };
  assert.deepEqual(sol(I1).map(v => `${v.e}-${v.n}`).sort(), ['3-4', '4-3']);
  assert.deepEqual(sol(I2).map(v => `${v.n}-${v.fase}`), ['4-grande']);
  assert.deepEqual(sol(I3).map(v => v.p), [9]);
  for (const v of Teoria.grilla(I1.juega.controles)) assert.ok(caminar([['este', v.e], ['norte', v.n]]).L < 13);
  assert.ok(Math.max(...Teoria.grilla(I2.juega.controles).map(v => v.n)) < 6, 'la torre de 6 no sale antes de predecir');
  for (const v of Teoria.grilla(I3.juega.controles)) assert.ok(!/están iguales/.test(plano(I3.juega.lectura(v))), 'ninguna carta del juego iguala');
});

test('la lectura de cada juego dice la cuenta aparte, en toda la grilla', () => {
  for (const v of Teoria.grilla(I1.juega.controles)) { const t = caminar([['este', v.e], ['norte', v.n]]); assert.ok(plano(I1.juega.lectura(v)).startsWith(`L = ${t.L}   ·   d = ${raizTxt(t.d2)}`)); }
  for (const v of Teoria.grilla(I2.juega.controles)) assert.equal(plano(I2.juega.lectura(v)), `Movimientos hechos: ${v.fase === 'inicio' ? 0 : v.fase === 'fin' ? buscar(v.n).min : turnoGrande(v.n) - 1} de ${buscar(v.n).min}`);
  for (const v of Teoria.grilla(I3.juega.controles)) { const a = 30 - v.p, b = 18 + v.p; assert.ok(plano(I3.juega.lectura(v)).startsWith(`Ana ${a} · Beto ${b}:`)); }
});

test('«Ahora tú» (300 semillas) y «Así se resuelve» (150): la respuesta sale del enunciado, y no repiten casos', () => {
  U.ideas.forEach((idea, k) => {
    const deAT = new Set(), firma = (q, d) => q + (/flecha N/.test(q) ? JSON.stringify(d.datos.tramos) : ''), claves = new Set(idea.ejemplos.map(e => firma(plano(e.enunciado), e.figura || { datos: {} })));
    for (let s = 0; s < 300; s++) {
      const a = idea.ahoraTu.generar(s), q = plano(a.pregunta);
      assert.equal(correcta(a.opciones), RESP[k](q, a.dibujo), `${idea.id} ${s}: ${q}`);
      assert.equal(a.opciones.length, 4); assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, 4, `${idea.id} ${s}`);
      for (const o of a.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${idea.id} ${s}`);
      assert.ok(!claves.has(firma(q, a.dibujo)), q); deAT.add(firma(q, a.dibujo));
    }
    for (let s = 0; s < 150; s++) {
      const r = idea.resuelve.generar(s), q = plano(r.enunciado);
      assert.equal(plano(r.respuesta), RESP[k](q, r.dibujo), `${idea.id} resuelve ${s}: ${q}`);
      assert.ok(!deAT.has(firma(q, r.dibujo)) && !claves.has(firma(q, r.dibujo)), `repetido: ${q}`);
    }
  });
});

test('ningún texto trae NaN, undefined ni un decimal con punto, y cada letra lleva siempre su color', () => {
  const malos = [], COLOR = { L: 'c-o', d: 'c-i', p: 'c-i' };
  const ver = x => {
    if (typeof x === 'string') { if (/NaN|undefined|\[object|\d\.\d/.test(x)) malos.push(x); return; }
    if (Array.isArray(x)) return x.forEach(ver);
    if (x && typeof x === 'object') { if (x.v && COLOR[x.t] && COLOR[x.t] !== x.v) malos.push(`${x.t} en ${x.v}`); if (/^T\(\d|^T\(n\)$/.test(x.t || '') && x.v !== 'c-f') malos.push(`${x.t} en ${x.v}`); if (x.v === 'c-d') malos.push(`verde: ${x.t}`); for (const [k, y] of Object.entries(x)) if (!['datos', 'url'].includes(k) || Array.isArray(y)) ver(y); }
  };
  for (const i of U.ideas) { ver(i); for (let s = 0; s < 60; s++) { ver(i.ahoraTu.generar(s)); ver(i.resuelve.generar(s)); } }
  ver(U.glosario);
  assert.deepEqual(malos, []);
});

test('las mesas: lecturas con la cuenta aparte, retos posibles y ningún caso igual al de una predicción', () => {
  const [, paseo, mudanza, dos] = U.laboratorio;
  for (const v of Teoria.grilla(paseo.controles)) {
    const t = caminar([['este', v.e], ['norte', v.n], ['oeste', v.o], ['sur', v.s]]);
    assert.ok(plano(paseo.lectura(v)).startsWith(`L = ${t.L}   ·   d = ${raizTxt(t.d2)}`));
    assert.ok(!(v.e === 3 && v.n === 4 && v.o === 3 && !v.s), 'el paseo de la predicción');
  }
  for (const v of Teoria.grilla(mudanza.controles)) { const m = buscar(v.n).min; assert.equal(plano(mudanza.lectura(v)), `Movimiento ${Math.min(v.k, m)} de ${m}   ·   el grande pasa en el ${turnoGrande(v.n)}`); }
  assert.ok(Math.max(...Teoria.grilla(mudanza.controles).map(v => v.n)) < 6);
  for (const m of [paseo, mudanza, dos]) for (const r of m.invitaciones) if (r.logrado.length < 2) assert.ok(Teoria.grilla(m.controles).some(v => r.logrado(v, [])), r.texto);
  assert.ok(!Teoria.grilla(dos.controles).some(v => v.p1 === 4), 'la carta de la predicción no está en la mesa');
});

// Mesa 3D «La ruta en la maqueta»: cada reto se logra con un caso resuelto a mano y no con el inicial.
test('los retos de la mesa 3D se logran con casos resueltos a mano', () => {
  const m = U.laboratorio[0]; assert.equal(m.id, 'ruta-en-la-maqueta');
  const v = (caso, e, n, k, t = 1) => ({ caso, vista: 'maqueta', e, n, k, t }), [norte, cinco, tres, sur, dos] = m.invitaciones, ini = v('ciudad', 4, 2, 1, 0);
  for (const r of m.invitaciones) assert.ok(!r.logrado(ini, []));
  assert.ok(norte.logrado(v('ciudad', 3, 2, 3), [])); assert.ok(!norte.logrado(v('ciudad', 3, 0, 3), []));
  assert.ok(cinco.logrado(v('barco', 4, 3, 0), [])); assert.ok(tres.logrado(v('dron', 2, 1, 2), []));
  assert.ok(!tres.logrado(v('dron', 3, 0, 0), [])); assert.ok(sur.logrado(v('sombra', 1, 0, 0, 0.5), []));
  assert.ok(dos.logrado(ini, [v('ciudad', 2, 1, 0), v('ciudad', 3, 1, 1)])); assert.ok(!dos.logrado(ini, [v('ciudad', 2, 1, 0), v('ciudad', 2, 1, 0)]));
});
