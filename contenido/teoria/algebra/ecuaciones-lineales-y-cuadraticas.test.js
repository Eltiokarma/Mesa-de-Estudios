// Pruebas propias de «Ecuaciones de primer y segundo grado» (además del validador común de contenido/teoria/teoria.test.js).
// Etapa 10 (1 dic 2026; docs/etapa10/propuesta-algebra.md): seis ideas reescritas contra el contrato. La unidad todavía no
// lleva calidad: 2 (la pone el cierre, tras el lector en frío y el auditor); la primera prueba corre el validador como si
// la llevara.
// Lo que se comprueba aquí:
//   - el orden de las ideas y los ids publicados (los cinco de antes se conservan, con su misma Predice);
//   - un color fijo por magnitud (cabecera): cada ficha con magnitud lleva el color de def.colores; nunca carmín ni verde,
//     ni en las fichas ni en las figuras;
//   - cada misión: no está cumplida al abrir y la cumple un solo caso de su grilla (en el tablero, las dos maneras de
//     poner las mismas medidas);
//   - nada antes de Predice trae la respuesta de su predicción (Lee, consigna, misión, leyenda y el glosario de la idea);
//   - «Ahora tú» en 400 semillas por idea: opciones distintas, una sola correcta, sin texto roto, y la correcta rehecha
//     aquí por otro camino (la ecuación evaluada con un evaluador propio, Δ con los coeficientes, la suma y el producto con
//     las raíces numéricas): cumple lo que se pide y ningún distractor lo cumple;
//   - los ejemplos de nivel 3: cinco alternativas distintas, la letra de la respuesta es la de la alternativa con su
//     valor y cada idea usa una vez cada letra;
//   - la Predice de la idea 1 no dibuja la balanza en equilibrio (está trabada) y «Mira» la suelta inclinada hacia el 9.
// Las cuentas de los 90 ejemplos, de las Predice y de «En el mundo» se rehicieron además con sympy, sin el código de la
// unidad (scratchpad de la sesión, e10/algebra/cuentas-ejemplos.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./ecuaciones-lineales-y-cuadraticas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');
const E = require('../../../nucleo/ecuacion.js');
const limpia = x => (Array.isArray(x) ? x.filter(y => y !== undefined && y !== null).map(limpia) : x);
const plano = x => E.texto(x === undefined || x === null ? '' : limpia(x)).replace(/⁠/g, '');
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : Object.values(x).flatMap(fichas));
const SEMILLAS = 400;
const IDS = ['balanza', 'planteo', 'dividir-entre-x', 'completar-cuadrado', 'discriminante', 'suma-producto'];
const idea = id => def.ideas.find(i => i.id === id);

// ---------- Un evaluador propio de expresiones en x (números con coma, ², ·, /, paréntesis y producto implícito) ----------
function valor(texto, vars) {
  const s = texto.replace(/−/g, '-'), t = [];
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9,]/.test(s[j])) j++; t.push(['n', +s.slice(i, j).replace(',', '.')]); i = j; continue; }
    if (c === '²') { t.push(['^', 2]); i++; continue; }
    if (vars && c in vars) { t.push(['v', vars[c]]); i++; continue; }
    if ('+-·/()'.includes(c)) { t.push([c]); i++; continue; }
    return NaN;
  }
  let k = 0;
  const ver = () => (k < t.length ? t[k][0] : null);
  function factor() {
    let v;
    if (ver() === 'n' || ver() === 'v') v = t[k++][1];
    else if (ver() === '(') { k++; v = expr(); if (ver() !== ')') throw new Error(')'); k++; } else throw new Error('factor');
    if (ver() === '^') v = v ** t[k++][1];
    return v;
  }
  const junto = () => { let v = factor(); while (['n', 'v', '('].includes(ver())) v *= factor(); return v; };
  function term() { let neg = false; if (ver() === '-') { k++; neg = true; } let v = junto(); for (;;) { if (ver() === '·') { k++; v *= junto(); } else if (ver() === '/') { k++; v /= junto(); } else break; } return neg ? -v : v; }
  function expr() { let v = term(); while (ver() === '+' || ver() === '-') { const op = t[k++][0], w = term(); v = op === '+' ? v + w : v - w; } return v; }
  try { const v = expr(); return k === t.length ? v : NaN; } catch (e) { return NaN; }
}
const num = t => { const m = String(t).replace(/^x = /, '').replace(/ (kg|años|cm)$/, '').replace('−', '-').match(/^(-?\d+)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const conjunto = t => { const m = String(t).match(/^\{(.*)\}$/); return m ? m[1].split('; ').map(num) : null; };
// La ecuación del enunciado («Resuelve A = B en los reales.»): sus soluciones racionales chicas, por fuerza bruta.
function soluciones(pregunta) {
  const m = plano(pregunta).match(/Resuelve (.+?) = (.+?)(?: en los reales| completando el cuadrado| con la fórmula general)?\.$/);
  if (!m) return null;
  const sol = [];
  for (let q = 1; q <= 6; q++) for (let n = -80 * q; n <= 80 * q; n++) {
    const x = n / q, a = valor(m[1], { x }), b = valor(m[2], { x });
    if (Number.isFinite(a) && Math.abs(a - b) < 1e-9 && !sol.some(s => Math.abs(s - x) < 1e-9)) sol.push(x);
  }
  return sol.sort((p, q) => p - q);
}
const mismos = (a, b) => a && b && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
// Raíces reales de ax² + bx + c (con su repetición).
const raicesN = (a, b, c) => { const d = b * b - 4 * a * c; if (d < 0) return []; const q = Math.sqrt(d); return [(-b - q) / (2 * a), (-b + q) / (2 * a)]; };

// ¿Qué opción cumple? (un predicado por tipo, rehecho aquí, que no usa el código de la unidad).
function cumpleDe(c) {
  const v = c._v, p = plano(c.pregunta);
  switch (v.tipo) {
    case 'balanza': case 'parentesis': case 'fracciones': { const s = soluciones(c.pregunta); return o => s.length === 1 && Math.abs(num(o) - s[0]) < 1e-9; }
    case 'parametro': { const m = p.match(/\(k − (\d+)\)x = k \+ (\d+)/); return o => o === `k = ${m[1]}`; }
    case 'cancela': { const s = soluciones(c.pregunta); return o => (s.length === 0 ? o === 'No tiene solución' : s.length > 100 ? o === 'Todo número es solución' : false); }
    case 'porCada': { const m = p.match(/hay (\d+) \S+ por cada .*\. Si (\w) es .* y (\w) el de/); return o => o === `${m[2]} = ${m[1]}${m[3]}`; }
    case 'consecutivos': { const N = +p.match(/suman (\d+)/)[1]; return o => num(o) + (num(o) + 1) + (num(o) + 2) === N; }
    case 'edades': { const m = p.match(/tiene (\d) veces .* Dentro de (\d+) años tendrá (\d) veces/); return o => +m[1] * num(o) + +m[2] === +m[3] * (num(o) + +m[2]); }
    case 'utilidad': { const m = p.match(/a S\/ (\d+) cada una\. Hacer cada una le cuesta S\/ (\d+), y además paga S\/ (\d+) fijos al mes\. ¿Cuántas debe vender en un mes para ganar S\/ (\d+)\?/); return o => (+m[1] - +m[2]) * num(o) - +m[3] === +m[4]; }
    case 'kx': case 'trinomio': case 'productoNumero': case 'repetido': case 'cuadIgual': case 'completar': case 'general': { const s = soluciones(c.pregunta); return o => mismos(conjunto(o), s); }
    case 'marco': { const m = p.match(/de (\d+) cm por (\d+) cm .* ocupa (\d+) cm²/); return o => num(o) > 0 && (+m[1] + 2 * num(o)) * (+m[2] + 2 * num(o)) === +m[3]; }
    case 'cuantas': { const r = raicesN(v.a, v.b, v.c), d = v.b * v.b - 4 * v.a * v.c; return o => o === (d > 0 ? 'Dos raíces reales' : d === 0 ? 'Una raíz doble' : 'Ninguna raíz real') && (d < 0 || r.length === 2); }
    case 'kDoble': { const m = p.match(/x² ([+−]) (\d+)x \+ k = 0/); return o => { const k = num(o.replace('k = ', '')); return (+m[2]) ** 2 - 4 * k === 0; }; }
    case 'kMasMenos': { const m = p.match(/ecuación (\d*)x² \+ kx \+ (\d+) = 0/), a = m[1] ? +m[1] : 1, cc = +m[2]; return o => { const ks = (o.match(/−?\d+/g) || []).map(num); return /^k = −\d+ o k = \d+$/.test(o) && ks.every(k => k * k - 4 * a * cc === 0); }; }
    case 'signos': return o => o === 'Dos, para cualquier k';
    case 'suma': case 'producto': { const [a, b, cc] = v.cs, r = raicesN(a, b, cc), val = v.tipo === 'suma' ? r[0] + r[1] : r[0] * r[1]; return o => Math.abs(num(o) - val) < 1e-9; }
    case 'rectangulo': { const m = p.match(/tiene (\d+) m de perímetro y (\d+) m²/); return o => { const q = o.match(/^x² − (\d+)x \+ (\d+) = 0$/); if (!q) return false; const r = raicesN(1, -+q[1], +q[2]); return r.length === 2 && r.every(z => z > 0) && Math.abs(2 * (r[0] + r[1]) - +m[1]) < 1e-9 && Math.abs(r[0] * r[1] - +m[2]) < 1e-9; }; }
    case 'cuadrados': { const r = raicesN(1, -v.s, v.p), S = r[0] ** 2 + r[1] ** 2, P = (r[0] * r[1]) ** 2; return o => { const q = o.match(/^x² ([+−]) (\d+)x \+ (\d+) = 0$/); return !!q && Math.abs((q[1] === '−' ? 1 : -1) * +q[2] - S) < 1e-6 && Math.abs(+q[3] - P) < 1e-6; }; }
    default: return null;
  }
}

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las seis ideas, en orden, con 15 ejemplos y «En el mundo» con fuente', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu']);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('las cinco Predice de antes conservan pregunta, correcta e ids (el avance no las borra)', () => {
  const ANTES = { balanza: ['c', 'resta', 'todas', 'cero'], planteo: ['c', 'inversion', 'suma', 'iguales'], 'dividir-entre-x': ['c', 'divide', 'cero', 'opuestos'], discriminante: ['c', 'dos', 'una'], 'suma-producto': ['c', 'normaliza', 'signo', 'producto'] };
  const CORRECTA = { balanza: 'Ninguna', planteo: 'A = 4C', 'dividir-entre-x': '{0; 3}', discriminante: 'Ninguna raíz real', 'suma-producto': '5' };
  for (const [id, ops] of Object.entries(ANTES)) {
    assert.deepEqual(idea(id).predice.opciones.map(o => o.id), ops, id);
    assert.equal(plano(idea(id).predice.opciones.find(o => o.correcta).texto), CORRECTA[id], id);
  }
});

test('un color fijo por magnitud; ni carmín ni verde (fichas y figuras)', () => {
  const todo = [def.ideas, def.glosario, def.laboratorio.map(m => m.controles)];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  for (const fi of fichas(todo)) {
    assert.ok(!/c-[hd]$/.test(fi.v), `ficha en carmín o verde: ${JSON.stringify(fi)}`);
    if (fi.m) assert.equal(fi.v, `c-${def.colores[fi.m]}`, `la magnitud «${fi.m}» va en ${def.colores[fi.m]}: ${fi.t}`);
  }
  // Las figuras: ningún color 'h' ni 'd' en sus datos.
  const figuras = [];
  for (const i of def.ideas) {
    i.lee.tarjetas.forEach(t => figuras.push(t.dibujo));
    for (const v of Teoria.grilla(i.juega.controles)) figuras.push(i.juega.dibujo(v));
    figuras.push(i.predice.dibujo, i.predice.revelar, { datos: i.mira.datos }, i.regla.dibujo);
    i.ejemplos.forEach(e => figuras.push(e.figura));
  }
  const malos = JSON.stringify(figuras).match(/"(color|c|colorCol)":"[hd]"|"c-[hd]"/g);
  assert.equal(malos, null, String(malos));
});

test('cada misión: no está cumplida al abrir y la cumple un solo caso de la grilla', () => {
  for (const i of def.ideas) {
    const g = Teoria.grilla(i.juega.controles), inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!i.juega.mision.logrado(inicio), `${i.id}: cumplida al abrir`);
    const ok = g.filter(v => i.juega.mision.logrado(v));
    assert.ok(ok.length === (i.id === 'suma-producto' ? 2 : 1), `${i.id}: la cumplen ${ok.length} casos`);
  }
});

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length >= 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
  // Las de una cifra o una palabra, a mano: la suma 5 de 2x² − 10x + 12 y «Ninguna» de 2x + 5 = 2x + 9.
  assert.ok(!/2x² − 10x \+ 12/.test(plano(idea('suma-producto').lee.tarjetas.map(t => t.texto))));
  assert.ok(!/5 = 9|ninguna solución/i.test(plano(idea('balanza').lee.tarjetas.map(t => t.texto))));
});

test('Predice de la idea 1: la balanza trabada (no se dibuja una igualdad falsa); Mira la suelta inclinada hacia el 9', () => {
  const p = idea('balanza').predice;
  assert.ok(p.dibujo.datos.trabajo[0].traba, 'trabada');
  assert.equal(p.revelar.datos.trabajo[0].estado, 'der-baja');
  const vistas = idea('balanza').mira.datos.trabajo.filter(v => v.izq.pesa === 5 && v.der.pesa === 9);
  assert.ok(vistas.length >= 2 && vistas.every(v => v.estado === 'der-baja'));
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b/.test(todo), `${i.id} ${s}: ${todo}`);
    const cumple = cumpleDe(c);
    assert.ok(cumple, `${i.id} ${s}: tipo ${c._v && c._v.tipo} sin comprobación`);
    const buenas = c.opciones.filter(o => cumple(plano(o.texto)));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${c._v.tipo}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 6 * SEMILLAS);
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const r = i.resuelve.generar(s), cumple = cumpleDe(Object.assign({}, r, { pregunta: r.enunciado }));
    assert.ok(r.pasos.length >= 3 && r.pasos[0].tipo === 'pide');
    const resp = plano(r.respuesta).replace(/^El menor es (\d+)\.$/, '$1').replace(/^(.+?): Δ = .*$/, '$1').replace(/ años$/, ' años').replace(/^x = (\d+) cm$/, '$1 cm');
    if (cumple && !['cancela', 'cuantas'].includes(r._v.tipo)) assert.ok(cumple(resp), `${i.id} ${s} (${r._v.tipo}): ${plano(r.enunciado)} → ${resp}`);
  }
});

test('ejemplos de nivel 3: cinco alternativas distintas, la letra de la respuesta es la de su valor y cada idea usa cada letra una vez', () => {
  for (const i of def.ideas) {
    const letras = [];
    for (const e of i.ejemplos.filter(e => e.nivel === 3)) {
      assert.equal(e.alternativas.length, 5, e.titulo);
      assert.equal(new Set(e.alternativas).size, 5, e.titulo);
      const r = plano(e.respuesta), L = r[0];
      assert.ok(/^[A-E], /.test(r), `${e.titulo}: ${r}`);
      assert.ok(r.slice(3).includes(e.alternativas['ABCDE'.indexOf(L)]), `${e.titulo}: ${r} no dice el valor de la ${L}`);
      letras.push(L);
    }
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${i.id}: ${letras}`);
  }
});

// ---------- Auditoría del cierre (1 dic 2026; rutinas/auditoria/algebra.ecuaciones-lineales-y-cuadraticas.md) ----------
const pasoDe = p => plano(p.texto !== undefined ? p.texto : p);
const explicaLetra = t => /\b[A-E] (toma|usa|cree|olvida|suma|resta|multiplica|da|se |acepta|cambia|quita|eleva|pone|confunde|divide|deja|invierte|escribe|cuenta|copia|no |anula|piensa|iguala|mezcla|pasa|resuelve|sigue|es )/.test(t);

test('auditoría: ningún paso principal de un ejemplo encadena tres igualdades en el texto (van en su ecuación)', () => {
  const malos = [];
  def.ideas.forEach((i, k) => i.ejemplos.forEach((e, j) => e.solucion.forEach(p => {
    const t = pasoDe(p);
    if (!explicaLetra(t) && !/^a = /.test(t) && (t.match(/ = /g) || []).length >= 3) malos.push(`${k + 1}.${j + 1}: ${t}`);
  })));
  assert.deepEqual(malos, []);
});

test('auditoría: los Datos no traen la desigualdad ya despejada (la herramienta, no el paso hecho)', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const d = (e.datos || []).map(plano).join(' | ');
    assert.ok(!/entonces k [<>]/.test(d), `${e.titulo}: ${d}`);
  }
});

test('auditoría: «El área más grande» no nombra alternativas por letra (A es el área)', () => {
  const e = idea('discriminante').ejemplos.find(x => x.titulo === 'El área más grande');
  const t = e.solucion.map(pasoDe).join(' ');
  assert.ok(!JSON.stringify(e.solucion).includes('negrita'), t);
  for (const v of ['144 dm²', '24 dm²', '12 dm²', '48 dm²']) assert.ok(t.includes(v), v);
});

test('auditoría: «El marco del cuadro»: 40 cm es el largo con el marco (30 + 2 · 5)', () => {
  const e = idea('completar-cuadrado').ejemplos.find(x => x.titulo === 'El marco del cuadro');
  assert.equal(e.alternativas[3], '40 cm');
  assert.equal(30 + 2 * 5, 40);
  assert.match(e.solucion.map(pasoDe).join(' '), /D da el largo del cuadro con el marco: 30 \+ 2 · 5 = 40/);
});

test('auditoría: la Predice de completar el cuadrado no da (−5)² en los Datos (era la raíz que se olvida)', () => {
  const d = idea('completar-cuadrado').predice.datos.map(plano).join(' | ');
  assert.ok(!/\(−5\)²/.test(d), d);
});

test('auditoría: «En el mundo» con cautela (Clement sin cifra) y la AO 8862 sin «suma y área conocidas»', () => {
  const m2 = plano(idea('planteo').mundo.parrafos.flat().map(x => (x && x.linea) || x));
  assert.ok(!/tercio|%|\b37\b/.test(m2), m2);
  const m6 = plano(idea('suma-producto').mundo.parrafos.flat().map(x => (x && x.linea) || x));
  assert.ok(!/se conocen la suma del largo y el ancho y también el área/.test(m6), m6);
  assert.match(m6, /área con algo agregado/);
});

test('auditoría: los generadores escriben «− 7» con espacio y nombran las cosas (no «lo primero»)', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const c = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
    const t = [plano(c.pregunta), plano(r.enunciado), ...r.pasos.map(p => plano(p.texto))].join(' ');
    assert.ok(!/x [−+]\d/.test(t), `${i.id} ${s}: ${t}`);
    assert.ok(!/lo primero|lo segundo/.test(t), `${i.id} ${s}: ${t}`);
  }
});

test('auditoría: dos igualdades en una ecuación van con el separador que la app parte en renglones', () => {
  const malos = [];
  const mirar = (e, donde) => (Array.isArray(e) ? e : [e]).forEach(p => { if (typeof p === 'string' && /;\s/.test(p) && !/^\s{2,};\s{2,}$/.test(p) && / = /.test(JSON.stringify(e))) malos.push(`${donde}: «${p}»`); });
  def.ideas.forEach((i, k) => {
    i.mira.pasos.forEach((p, j) => mirar(p.ecuacion, `${k + 1} mira ${j + 1}`));
    mirar(i.regla.ecuacion, `${k + 1} regla`);
    i.ejemplos.forEach((e, j) => e.solucion.forEach(p => mirar(p.ecuacion, `${k + 1}.${j + 1}`)));
  });
  assert.deepEqual(malos, []);
});

// ---------- Lector en frío, ronda 1 (1 dic 2026; rutinas/frio/algebra.ecuaciones-lineales-y-cuadraticas.md) ----------
test('lector: planteo usa C para las computadoras en Juega y Predice, y Predice no trae la tabla para probar las ecuaciones', () => {
  const i = idea('planteo');
  assert.deepEqual(i.juega.leyenda.map(l => plano(l.s)), ['A', 'C']);
  assert.ok(!/\bM\b/.test(plano(i.juega.consigna)) && !/\bM =/.test(plano(i.juega.lectura({ M: 2, p: 2 }))));
  assert.notEqual(i.predice.pieza, 'alg-tabla');
  assert.ok(!/A = 4C|4A = C/.test(JSON.stringify(i.predice.dibujo)), 'el dibujo de Predice no escribe las ecuaciones');
  assert.ok(!/computadora/.test(plano(i.regla.ecuacion)), 'la regla usa el mismo ejemplo que su dibujo (edades)');
});

test('lector: completar el cuadrado deduce la fórmula general en Mira, paso por paso', () => {
  const pasos = idea('completar-cuadrado').mira.pasos.map(p => plano(p.ecuacion));
  const sin = pasos.map(t => t.replace(/\s+/g, ''));
  assert.ok(sin.includes('ax²+bx+c=0⇒x²+b/ax=(−c)/a'), pasos.join(' | '));
  assert.ok(sin.includes('(x+b/2a)²=(b²−4ac)/(4a²)'), pasos.join(' | '));
  assert.ok(sin.includes('x+b/2a=±(raízdeb²−4ac)/2a'), pasos.join(' | '));
  assert.ok(pasos.length <= 7);
});

test('lector: Nox no habla de lo que no está (k, «ese paso», «las x se van») y el «Vale si» no repite «Vale»', () => {
  assert.ok(!/\bk\b/.test(idea('discriminante').ahoraTu.voz));
  assert.ok(!/ese paso/.test(idea('dividir-entre-x').mira.voz));
  assert.ok(!/se van/.test(idea('balanza').ahoraTu.voz));
  // La app antepone «Vale si»: la condición empieza por lo que tiene que cumplirse, en minúscula (no «Si a = 0, …»).
  for (const i of def.ideas) assert.ok(!/^(Vale|Si )/i.test(plano(i.regla.condicion)) && /^[a-z«]/.test(plano(i.regla.condicion)), i.id);
  assert.ok(!/el 0 de la ecuación del marco/.test(plano(idea('discriminante').mira.pasos.map(p => p.texto))));
});

test('lector: el juego del discriminante escribe x² − 10x + A = 0 con a, b y c; sus parábolas de Mira dicen su A', () => {
  const i = idea('discriminante');
  for (const A of [9, 25]) assert.match(JSON.stringify(i.juega.dibujo({ A }).datos.arriba), new RegExp(`x² − 10x \\+ ${A} = 0.*a = 1, b = −10, .*c = ${A}`));
  assert.deepEqual(i.mira.datos.curvas.map(c => c.rotulo), ['A = 21', 'A = 25', 'A = 27']);
  assert.ok(i.mira.datos.puntos.every(p => !p.rotulo));
});

test('lector: la balanza de «Ahora tú» y «Así se resuelve» dibuja hasta 4 cajas (sin «×5»)', () => {
  for (let s = 0; s < 200; s++) {
    const c = idea('balanza').ahoraTu.generar(s);
    if (c._v.tipo === 'balanza') assert.ok(c._v.a <= 4, `semilla ${s}: ${c._v.a} cajas`);
  }
  for (const e of idea('balanza').ejemplos) if (e.figura) for (const v of e.figura.datos.trabajo) assert.ok((v.izq.x || 0) <= 4 && (v.der.x || 0) <= 4, e.titulo);
});

test('lector: tarjetas 06, 09, 15 y 18', () => {
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  assert.equal(ej('planteo', 'La vereda del jardín').figura.datos.rects.length, 2);
  assert.match(plano(ej('dividir-entre-x', 'El jardín que crece').enunciado), /cada uno de sus lados se alarga 3 m/);
  assert.match(plano(ej('discriminante', 'La parábola que toca').solucion.map(p => p.texto)), /mitad del 8 de −8x/);
  assert.match(plano(ej('suma-producto', 'Raíces que se diferencian en 4').solucion.map(p => p.ecuacion)), /\(10 \+ 4\)\/2 = 7/);
});
