// Prueba propia de «Tanto por ciento» (aritmetica.porcentajes). Lo que el validador común no mira:
// - «Ahora tú» y «Así se resuelve» se resuelven leyendo el texto (y la tabla, cuando la hay), con la cuenta hecha aquí sin
//   el código de la unidad, en 400 y 200 semillas: una sola opción da el valor que resulta, y es la marcada correcta.
// - Cada distractor sale de un error rehecho aquí desde lo leído, su siFuera dice su valor y no queda a menos del 2 %.
// - La forma no delata la correcta (ni la más larga, ni la más corta, ni la mayor, ni la menor pasan del azar + 10).
// - En los ejemplos de nivel 3, cada alternativa incorrecta tiene su valor recalculado (_errores) y la explicación lo dice.
// - Lo que ve el alumno no trae «_», «^», «NaN», «undefined», «[object» ni plurales con 1; los objetos concuerdan
//   («un reloj … lo vendió»).
// - Cada misión se cumple de una sola manera; las Predice tienen la correcta que dice su cuenta; la regla y su dibujo son
//   del mismo caso; nada en verde.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./porcentajes.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const P = require('../../../nucleo/kit/piezas/arit-porcentaje.js');

const N = 400;
const txt = x => (x == null ? '' : typeof x === 'string' ? x : E.texto(x)).replace(/\u00a0/g, ' ');
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const nums = s => [...String(s).replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/\d+(?:,\d+)?/g)].map(m => num(m[0]));
const idea = id => def.ideas.find(i => i.id === id);
const r2 = v => Math.round(v * 100) / 100;

// Valor de una opción: el número, salvo en el área («Aumenta 5 %» → 105; «No cambia» → 100).
const valor = t0 => {
  const t = txt(t0);
  if (/^No cambia$/.test(t)) return 100;
  const m = t.match(/^(Aumenta|Disminuye) ([\d,]+) %$/);
  if (m) return m[1] === 'Aumenta' ? 100 + num(m[2]) : 100 - num(m[2]);
  return nums(t)[0];
};
// Lo que se muestra: dos decimales, o uno en los porcentajes que no son exactos.
const muestra = (shown, v) => Math.abs(shown - r2(v)) < 1e-6 || Math.abs(shown - Math.round(v * 10) / 10) < 1e-6;

// Cada lector: del texto (y la tabla) a { r, err }, la respuesta y el valor de cada error por su id, rehechos aquí.
const PIDE_BASE = /el (\d+) % (de las sembradas|de lo que gana|de los encuestados|del colegio|de sus libros|de los que corrieron)/;
const LEER = [
  // ---- base
  t => { const m = t.match(PIDE_BASE); if (!m) return null; const p = num(m[1]), A = nums(t.split(m[0])[0]).pop(), B = A * 100 / p;
    return { r: B, err: { inv: A * p / 100, por: A * p, resto: A * 100 / (100 - p), suma: A + A * p / 100 } }; },
  t => { const m = t.match(/(\d+)(?: L de agua| paquetes de galletas| al mes)\.[^%]*?el (\d+) %[^%]*?el (\d+) % de (?:lo que (?:le )?queda|los que quedaban)/); if (!m) return null;
    const [B, p1, p2] = m.slice(1, 4).map(num), Q1 = B * (100 - p1) / 100, G2 = Q1 * p2 / 100;
    return { r: Q1 - G2, err: { base: B * (100 - p1 - p2) / 100, sin2: Q1, g2: G2, gasto: B - (Q1 - G2) } }; },
  t => { const m = t.match(/^(?:De (\d+) semillas[^%]*?|En un colegio de (\d+) alumnos[^%]*?|En una encuesta a (\d+) personas[^%]*?|Rosa gana S\/ (\d+) al mes[^%]*?|Una biblioteca tiene (\d+) libros[^%]*?|En una carrera de (\d+) corredores[^%]*?)el (\d+) %[^%]*\?$/);
    if (!m) return null; const B = num(m.slice(1, 7).find(Boolean)), p = num(m[7]), A = B * p / 100;
    return { r: A, err: { resto: B - A, div: B / p, cien: p, diez: B * p / 10 } }; },
  // ---- variación
  t => { const m = t.match(/costaba S\/ (\d+) y ahora cuesta S\/ (\d+)\. ¿En qué porcentaje (subió|bajó) su precio\?$/); if (!m) return null;
    const [P0, P1] = [num(m[1]), num(m[2])], d = Math.abs(P1 - P0); assert.equal(P1 > P0, m[3] === 'subió', t);
    return { r: d / P0 * 100, err: { nueva: d / P1 * 100, soles: d, factor: P1 / P0 * 100 } }; },
  t => { const m = t.match(/^Después de (subir|bajar) (\d+) %, .* cuesta S\/ ([\d,]+)\. ¿Cuánto costaba antes\?$/); if (!m) return null;
    const c = (m[1] === 'subir' ? 1 : -1) * num(m[2]), P1 = num(m[3]);
    return { r: P1 / (1 + c / 100), err: { resta: P1 * (1 - c / 100), otra: P1 * (1 + c / 100), soles: P1 - c } }; },
  t => { const m = t.match(/cuesta S\/ (\d+) y [^,]+, S\/ (\d+)\. ¿Qué porcentaje menos que/); if (!m) return null; const [a, b] = [num(m[1]), num(m[2])];
    return { r: (a - b) / a * 100, err: { base: (a - b) / b * 100, factor: b / a * 100, soles: a - b } }; },
  // ---- sucesivos
  t => { const m = t.match(/es S\/ (\d+)\. Primero (sube|baja) (\d+) % y después (sube|baja) (\d+) %\. ¿Cuánto cuesta al final\?$/); if (!m) return null;
    const P0 = num(m[1]), c1 = (m[2] === 'sube' ? 1 : -1) * num(m[3]), c2 = (m[4] === 'sube' ? 1 : -1) * num(m[5]);
    return { r: P0 * (1 + c1 / 100) * (1 + c2 / 100), err: { suma: P0 * (1 + (c1 + c2) / 100), uno: P0 * (1 + c1 / 100), dos: P0 * (1 + c2 / 100) } }; },
  t => { const m = t.match(/dos descuentos sucesivos: primero de (\d+) % y después de (\d+) %\. ¿A qué descuento único equivalen\?$/); if (!m) return null;
    const [d1, d2] = [num(m[1]), num(m[2])], paga = (100 - d1) * (100 - d2) / 100;
    return { r: 100 - paga, err: { suma: d1 + d2, paga, prod: d1 * d2 / 100 } }; },
  t => { const m = t.match(/rectangular (aumenta|disminuye) (\d+) % y su ancho (aumenta|disminuye) (\d+) %\. ¿Qué pasa con su área\?$/); if (!m) return null;
    const ca = (m[1] === 'aumenta' ? 1 : -1) * num(m[2]), cb = (m[3] === 'aumenta' ? 1 : -1) * num(m[4]), area = (100 + ca) * (100 + cb) / 100;
    return { r: area, err: { suma: 100 + ca + cb, nada: 100, factor: area < 100 ? 100 - area : 100 + area } }; },
  // ---- costo y venta
  t => { const m = t.match(/compró (un|una) [^0-9]+ a S\/ (\d+) y (la|lo) vendió a S\/ (\d+)\. ¿Qué porcentaje del precio de (costo|venta) es la ganancia\?$/); if (!m) return null;
    assert.equal(m[1] === 'una', m[3] === 'la', `concordancia: «${t}»`);
    const [Pc, Pv] = [num(m[2]), num(m[4])], G = Pv - Pc, base = m[5] === 'costo' ? Pc : Pv, otra = m[5] === 'costo' ? Pv : Pc;
    return { r: G / base * 100, err: { base: G / otra * 100, cociente: Pv / Pc * 100, soles: G } }; },
  t => { const m = t.match(/a S\/ (\d+)\. Quiere ganar el (\d+) % del costo aunque haga una rebaja del (\d+) % sobre el precio de lista/); if (!m) return null;
    const [Pc, g, d] = m.slice(1, 4).map(num), Pv = Pc * (1 + g / 100);
    return { r: Pv / (1 - d / 100), err: { sube: Pv * (1 + d / 100), suma: Pc * (1 + (g + d) / 100), sinReb: Pv, venta: Pc / (1 - g / 100) / (1 - d / 100) } }; },
  t => { const m = t.match(/compra (\d+) \S+ a S\/ (\d+) cada (?:uno|una) y paga S\/ (\d+) de envío\. Llegan (\d+) \S+\. .* ganar el (\d+) % del costo total\?$/); if (!m) return null;
    const [n, c, e, k, g] = m.slice(1, 6).map(num), f = 1 + g / 100;
    return { r: (n * c + e) * f / (n - k), err: { todas: (n * c + e) * f / n, sinEnvio: n * c * f / (n - k), uno: c * f, venta: (n * c + e) / (1 - g / 100) / (n - k) } }; },
  // ---- grupos
  t => { const m = t.match(/hay (\d+) alumnos, y el (\d+) % .*? el (\d+) %\. Si en (?:las|los) dos (?:\S+ )?junt[ao]s [^,]+ el (\d+) %, ¿cuántos alumnos hay en/); if (!m) return null;
    const [n1, p1, p2, pg] = m.slice(1, 5).map(num), sols = [];
    for (let n2 = 1; n2 < 2000; n2++) if (Math.abs((n1 * p1 + n2 * p2) - pg * (n1 + n2)) < 1e-9) sols.push(n2);
    assert.equal(sols.length, 1, t); const n2 = sols[0];
    return { r: n2, err: { igual: n1, inv: n1 * (p2 - pg) / (pg - p1), total: n1 + n2, van: n2 * p2 / 100 } }; },
  t => { if (!/¿Qué porcentaje de (todos )?(los encuestados|los alumnos|los trabajadores|los focos)|¿Qué porcentaje de todos/.test(t)) return null;
    const [n1, n2, p1, p2] = nums(t); const a1 = n1 * p1 / 100, a2 = n2 * p2 / 100;
    return { r: (a1 + a2) / (n1 + n2) * 100, err: { prom: (p1 + p2) / 2, suma: p1 + p2, cuenta: a1 + a2, uno: n1 > n2 ? p1 : p2 } }; },
  // ---- IGV
  t => { const m = t.match(/es S\/ (\d+)\. ¿Cuánto es el total de la boleta, con el IGV del 18 %\?$/); if (!m) return null; const V = num(m[1]);
    return { r: V * 1.18, err: { cien: V + 18, solo: 0.18 * V, resta: 0.82 * V, divide: V / 1.18, total: V / 0.82 } }; },
  t => { const m = t.match(/tiene un total de S\/ ([\d,]+), con el IGV del 18 % incluido\. ¿Cuánto es el IGV\?$/); if (!m) return null; const T = num(m[1]);
    return { r: T - T / 1.18, err: { total: 0.18 * T, valor: T / 1.18, cien: T - 18, resta: 0.18 * 0.82 * T } }; },
  t => { const m = t.match(/precio de lista de S\/ ([\d,]+), con el IGV del 18 % incluido\. Con una rebaja del (\d+) %, ¿cuánto IGV se paga\?$/); if (!m) return null;
    const PL = num(m[1]), T = PL * (1 - num(m[2]) / 100);
    return { r: T - T / 1.18, err: { total: 0.18 * T, lista: PL - PL / 1.18, valor: T / 1.18, resta: 0.18 * 0.82 * T } }; },
];
// La tabla de doble entrada se lee del dibujo: filas con su nombre y dos casillas.
function leerTabla(t, dib) {
  const m = t.match(/^La tabla cuenta a (\d+) [^.]+\. ¿Qué porcentaje de los que (usan bicicleta|no usan bicicleta|aprobaron|desaprobaron|ingresaron|no ingresaron) son (?:del turno |de )?(varones|mujeres|mañana|tarde|Lima|regiones)\?$/);
  if (!m) return null;
  const filas = dib.datos.filas.map(f => (Array.isArray(f) ? f : f.celdas).slice(1).map(num));
  const c = /^(no |des)/.test(m[2]) ? 1 : 0, f = /mujeres|tarde|regiones/.test(m[3]) ? 1 : 0;
  const v = filas[f][c], col = filas[0][c] + filas[1][c], fila = filas[f][0] + filas[f][1], tot = filas.flat().reduce((a, b) => a + b, 0);
  assert.equal(tot, num(m[1]), `la tabla suma ${tot}, el texto dice ${m[1]}`);
  return { r: v / col * 100, err: { fila: v / fila * 100, total: v / tot * 100, col: col / tot * 100 } };
}
function leer(t, dib) {
  if (dib && dib.datos && dib.datos.escena === 'tabla') return leerTabla(t, dib);
  for (const f of LEER) { const x = f(t); if (x) return x; }
  return null;
}

const IDEAS = ['base', 'variacion', 'sucesivos', 'costo-venta', 'grupos', 'igv'];
test('la unidad tiene las seis ideas, en orden', () => assert.deepEqual(def.ideas.map(i => i.id), IDEAS));

for (const id of IDEAS) {
  test(`${id}: «Ahora tú» se resuelve leyendo el texto; cada distractor sale de su error y dice su valor (${N} semillas)`, () => {
    for (let s = 0; s < N; s++) {
      const a = idea(id).ahoraTu.generar(s), p = txt(a.pregunta), x = leer(p, a.dibujo);
      assert.ok(x, `semilla ${s}: no reconozco «${p}»`);
      const ok = a.opciones.filter(o => muestra(valor(o.texto), x.r));
      assert.equal(ok.length, 1, `semilla ${s}: «${p}» → ${x.r}; opciones ${a.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(ok[0].correcta, `semilla ${s}: la opción con ${x.r} no es la marcada`);
      assert.equal(a.opciones.length, 4, `semilla ${s}: ${a.opciones.length} opciones`);
      for (const o of a.opciones) if (!o.correcta) {
        assert.ok(o.siFuera && o.error, `semilla ${s}: ${o.texto} sin siFuera o error`);
        assert.ok(o.id in x.err, `semilla ${s}: error «${o.id}» sin cuenta propia en la prueba`);
        assert.ok(Math.abs(x.err[o.id] - o._v) < 1e-6, `semilla ${s}: ${o.texto} (${o.id}) no es lo que da su error: ${x.err[o.id]}`);
        assert.ok(muestra(valor(o.texto), x.err[o.id]), `semilla ${s}: ${o.texto} mal redondeado`);
        const dice = /^(Aumenta|Disminuye|No cambia)/.test(txt(o.texto)) ? (o.id === 'nada' ? 'no se compensan' : txt(o.texto).match(/[\d,]+ %/)[0]) : txt(o.texto);
        if (!(id === 'sucesivos' && o.id === 'factor')) assert.ok(txt(o.siFuera).includes(dice), `semilla ${s}: el siFuera de ${o.texto} no dice su valor: «${txt(o.siFuera)}»`);
        assert.ok(Math.abs(o._v - x.r) >= 0.02 * Math.abs(x.r), `semilla ${s}: distractor ${o.texto} muy cerca`);
      }
    }
  });
  test(`${id}: «Así se resuelve» llega a la respuesta que da el texto (200 semillas)`, () => {
    for (let s = 0; s < 200; s++) {
      const r = idea(id).resuelve.generar(s), p = txt(r.enunciado), x = leer(p, r.dibujo);
      assert.ok(x, `semilla ${s}: no reconozco «${p}»`);
      const resp = txt(r.respuesta), v = /Aumenta|Disminuye|No cambia/.test(resp) ? [valor(resp.replace(/^El área /, '').replace(/^\w/, c => c.toUpperCase()).replace(/\.$/, ''))] : nums(resp);
      assert.ok(v.some(w => muestra(w, x.r)), `semilla ${s}: «${p}» → ${x.r}, respuesta ${resp}`);
    }
  });
}

test('la forma de las opciones no delata la correcta en «Ahora tú» (azar + 10 puntos)', () => {
  const reglas = { larga: 0, corta: 0, mayor: 0, menor: 0 };
  let n = 0, azar = 0;
  for (const id of IDEAS) for (let s = 0; s < N; s++) {
    const ops = idea(id).ahoraTu.generar(s).opciones, c = ops.find(o => o.correcta), L = o => o.texto.length, V = o => valor(o.texto);
    n++; azar += 1 / ops.length;
    if (L(c) === Math.max(...ops.map(L)) && ops.filter(o => L(o) === L(c)).length === 1) reglas.larga++;
    if (L(c) === Math.min(...ops.map(L)) && ops.filter(o => L(o) === L(c)).length === 1) reglas.corta++;
    if (V(c) === Math.max(...ops.map(V))) reglas.mayor++;
    if (V(c) === Math.min(...ops.map(V))) reglas.menor++;
  }
  for (const [r, k] of Object.entries(reglas)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
});

test('dentro de cada tipo de «Ahora tú», la correcta no es siempre la mayor ni la menor', () => {
  for (const id of IDEAS) {
    const porTipo = [0, 1, 2].map(() => ({ mayor: 0, menor: 0, n: 0 }));
    for (let s = 0; s < 3 * N; s++) {
      const ops = idea(id).ahoraTu.generar(s).opciones, c = ops.find(o => o.correcta), t = porTipo[s % 3], V = o => valor(o.texto);
      t.n++; if (V(c) === Math.max(...ops.map(V))) t.mayor++; if (V(c) === Math.min(...ops.map(V))) t.menor++;
    }
    porTipo.forEach((t, j) => { for (const r of ['mayor', 'menor']) assert.ok(t[r] / t.n <= 0.6, `${id}, tipo ${j}, ${r}: ${(100 * t[r] / t.n).toFixed(1)} %`); });
  }
});

test('ejemplos: cinco por nivel, y en el nivel 3 la letra correcta cambia', () => {
  for (const i of def.ideas) {
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id}, nivel ${n}`);
    const letras = i.ejemplos.filter(e => e.alternativas).map(e => e.respuesta[0].negrita);
    assert.equal(new Set(letras).size, 5, `${i.id}: letras ${letras.join('')}`);
  }
});

test('ejemplos de nivel 3: cada alternativa incorrecta tiene su error recalculado y la explicación dice su valor', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) if (e.alternativas) {
    const letra = e.respuesta[0].negrita, expl = txt(e.solucion[e.solucion.length - 1].texto);
    for (const [k, a] of e.alternativas.entries()) {
      if ('ABCDE'[k] === letra) continue;
      assert.ok(expl.includes(`${'ABCDE'[k]}`), `${i.id} «${e.titulo}»: no nombra la ${'ABCDE'[k]}`);
      const n0 = nums(a);
      if (!n0.length || /[a-z]{4,}/i.test(a.replace(/^S\/ /, ''))) continue;   // alternativas de texto: basta que la nombre
      assert.ok(e._errores && a in e._errores, `${i.id} «${e.titulo}»: ${a} sin su error recalculado`);
      assert.ok(Math.abs(e._errores[a] - n0[0]) < 0.051, `${i.id} «${e.titulo}»: ${a} no es lo que da su error (${e._errores[a]})`);
      assert.ok(expl.includes(a.match(/\d[\d,]*/)[0]), `${i.id} «${e.titulo}»: la explicación no dice ${a}`);
    }
  }
});

// Todo lo que ve el alumno, como texto plano.
function textos() {
  const out = [];
  const add = (donde, x) => out.push([donde, txt(x)]);
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) add(`${i.id} lee`, t.texto);
    add(`${i.id} consigna`, i.juega.consigna); add(`${i.id} misión`, i.juega.mision.texto);
    for (const v of Teoria.grilla(i.juega.controles)) add(`${i.id} lectura`, i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v)));
    add(`${i.id} predice`, i.predice.pregunta); for (const o of i.predice.opciones) { add(`${i.id} predice`, o.texto); if (o.siFuera) add(`${i.id} predice`, o.siFuera); }
    for (const p of i.mira.pasos) { add(`${i.id} mira`, p.texto); if (p.ecuacion) add(`${i.id} mira`, p.ecuacion); }
    add(`${i.id} regla`, i.regla.texto); add(`${i.id} regla`, i.regla.ecuacion); add(`${i.id} regla`, i.regla.condicion);
    for (const e of i.ejemplos) { add(`${i.id} ejemplo`, e.enunciado); for (const d of e.datos) add(`${i.id} ejemplo`, d); for (const x of e.solucion) { add(`${i.id} ejemplo`, x.texto); if (x.ecuacion) add(`${i.id} ejemplo`, x.ecuacion); } add(`${i.id} ejemplo`, e.respuesta); }
    for (let s = 0; s < 200; s++) {
      const a = i.ahoraTu.generar(s); add(`${i.id} ahora tú ${s}`, a.pregunta); for (const d of a.datos) add(`${i.id} ahora tú ${s}`, d);
      for (const o of a.opciones) { add(`${i.id} ahora tú ${s}`, o.texto); if (o.siFuera) add(`${i.id} ahora tú ${s}`, o.siFuera); }
      add(`${i.id} ahora tú ${s}`, a.solucion.texto); add(`${i.id} ahora tú ${s}`, a.solucion.ecuacion);
      const r = i.resuelve.generar(s); add(`${i.id} resuelve ${s}`, r.enunciado); for (const p of r.pasos) { add(`${i.id} resuelve ${s}`, p.texto); if (p.ecuacion) add(`${i.id} resuelve ${s}`, p.ecuacion); }
      add(`${i.id} resuelve ${s}`, r.respuesta);
    }
  }
  for (const g of def.glosario) { add(`glosario ${g.termino}`, g.def); if (g.simple) add(`glosario ${g.termino}`, g.simple); for (const x of g.ejemplos) add(`glosario ${g.termino}`, x); }
  return out;
}
const TEXTOS = textos();

test('nada roto ni mal concordado en lo que ve el alumno', () => {
  const malos = [/_/, /\^/, /NaN|undefined|null|\[object/, /(^|[^\d,])1 (semillas|alumnos|personas|libros|corredores|paquetes|litros|focos|trabajadores)\b/,
    /\bun (reloj|par de botas|ventilador|celular)[^.]* la vendió/, /\buna [a-zé]+ [^.]* lo vendió/, /\b(\w+) \1\b/i, /\+ −|− −/];
  for (const [donde, t] of TEXTOS) for (const re of malos) assert.ok(!re.test(t), `${donde}: «${t}» (${re})`);
});

test('lo que la app escribe tal cual es texto plano', () => {
  for (const i of def.ideas) for (const [campo, v] of [['regla.texto', i.regla.texto], ['regla.condicion', i.regla.condicion], ['titulo', i.titulo], ['pregunta', i.pregunta], ['aprendizaje', i.aprendizaje], ['actividad', i.actividad]]) {
    assert.equal(typeof v, 'string', `${i.id} ${campo} no es texto`);
  }
});

test('nada en verde en las ecuaciones', () => {
  const recorrer = (z, f) => { if (Array.isArray(z)) z.forEach(w => recorrer(w, f)); else if (z && typeof z === 'object') { if (z.v) f(z); for (const k of Object.keys(z)) if (k !== 'v' && k !== 't') recorrer(z[k], f); } };
  const revisar = (donde, partes) => recorrer(partes, p => assert.notEqual(p.v, 'c-d', `${donde}: verde`));
  for (const i of def.ideas) {
    revisar(`${i.id} regla`, i.regla.ecuacion);
    for (const p of i.mira.pasos) revisar(`${i.id} mira`, p.ecuacion);
    for (const e of i.ejemplos) revisar(`${i.id} ejemplo ${e.titulo}`, e.solucion);
    for (let s = 0; s < 60; s++) { revisar(`${i.id} ahora tú ${s}`, i.ahoraTu.generar(s).solucion.ecuacion); revisar(`${i.id} resuelve ${s}`, i.resuelve.generar(s).pasos.map(p => p.ecuacion)); }
  }
});

test('cada misión se cumple de una sola manera en la grilla del juego', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), ok = Teoria.grilla(j.controles).filter(v => j.mision.logrado(Object.assign({}, base, v)));
    assert.equal(ok.length, 1, `${i.id}: ${ok.length} maneras`);
    assert.ok(!j.mision.logrado(base), `${i.id}: la misión ya está cumplida al empezar`);
  }
});

test('la regla y su dibujo son del mismo caso: los números de la ecuación están en el dibujo', () => {
  const casos = { base: ['40', '14', '35'], variacion: ['80', '92', '15'], sucesivos: ['200', '162'], 'costo-venta': ['120', '192', '144', '24'], grupos: ['20', '40', '5', '10'], igv: ['300', '354'] };
  for (const i of def.ideas) {
    const svg = P.dibujar(i.regla.dibujo.datos, {});
    for (const n0 of casos[i.id]) {
      assert.ok(new RegExp(`>([^<]*[^\\d,<])?${n0}([^\\d,<][^<]*)?<`).test(svg), `${i.id}: ${n0} no está en el dibujo de la regla`);
      assert.ok(txt(i.regla.ecuacion).includes(n0), `${i.id}: la ecuación no usa ${n0}`);
    }
  }
});

test('las Predice y «En el mundo» tienen la correcta que dice su cuenta', () => {
  const corr = (id, q = 'predice') => (q === 'predice' ? idea(id).predice : idea(id).mundo.pregunta).opciones.find(o => o.correcta).texto;
  assert.equal(nums(corr('base'))[0], 9 / 0.25);                                     // 9 alumnos son el 25 %
  assert.equal(nums(corr('variacion'))[0], r2((1 - 1 / 1.25) * 100));                 // la grande cuesta 25 % más
  assert.equal(nums(corr('sucesivos'))[0], 500 * 1.2 * 0.8);                          // +20 % y −20 %
  assert.equal(nums(corr('costo-venta'))[0], Math.round((60 - 40) / 60 * 1000) / 10); // ganancia sobre la venta
  assert.equal(nums(corr('grupos'))[0], (20 * 0.2 + 80 * 0.4) / 100 * 100);           // loncheras
  assert.equal(nums(corr('igv'))[0], r2(59 - 59 / 1.18));                             // IGV de un total
  assert.equal(nums(corr('base', 'mundo'))[0], Math.round(2.5 * 0.687 * 10) / 10);    // agua dulce en hielo
  assert.equal(Math.round(nums(corr('variacion', 'mundo'))[0] / 10) * 10, Math.round(1050 / 0.44 / 10) * 10); // glaciares
  assert.equal(nums(corr('sucesivos', 'mundo'))[0], r2(100 * 1.02 ** 10));            // inflación del 2 %
  assert.equal(nums(corr('costo-venta', 'mundo'))[0], 0.295 * (800000 - 600000));     // renta
  assert.equal(nums(corr('igv', 'mundo'))[0], 0.025 * 200);                           // Promoción Municipal
  for (const i of def.ideas) assert.equal(new Set(i.predice.opciones.map(o => o.texto)).size, i.predice.opciones.length, i.id);
});

test('IGV: el 18 % se toma del valor de venta y la regla no lo toma del total', () => {
  const ig = idea('igv');
  assert.match(txt(ig.regla.texto), /No se toma el 18 % del total/);
  for (let s = 0; s < 60; s++) {
    const a = ig.ahoraTu.generar(s);
    assert.ok(a.opciones.some(o => o.error === 'PC-IGVT') || s % 3 === 2, `semilla ${s}: falta el error de tomar el 18 % del total`);
  }
});

test('cifras de cuatro dígitos sin espacio (1000, no «1 000»)', () => {
  for (const [donde, t] of TEXTOS) assert.ok(!/(^|[^\d])\d \d{3}(?!\d)/.test(t.replace(/\d{2,} \d{3}/g, '')), `${donde}: «${t}»`);
});

// ---- Auditoría del 3 dic 2026 (rutinas/auditoria/aritmetica.porcentajes.md)
test('números creíbles: un aula de 5.º no pasa de 45 alumnos y nadie ahorra más del 25 % del sueldo', () => {
  const extra = def.ideas.flatMap(i => i.predice.datos.map(d => [`${i.id} predice datos`, txt(d)]));
  for (const [donde, t] of [...TEXTOS, ...extra]) {
    for (const m of t.matchAll(/(?:5\.º [A-D]|\baula\b)[^.?;]*?(?<!no tenga |no son )\b(\d+) alumnos/g)) assert.ok(num(m[1]) <= 45, `${donde}: «${t}»`);
    for (const m of t.matchAll(/ahorra el (\d+) %/g)) assert.ok(num(m[1]) <= 25, `${donde}: «${t}»`);
  }
});

test('la consigna no parte una igualdad entre paréntesis («(B₁ = 20)»)', () => {
  for (const i of def.ideas) assert.ok(!/\([^)]*=/.test(i.juega.consigna), `${i.id}: «${i.juega.consigna}»`);
});

test('el glosario no regala la Predice ni la misión con sus mismos números', () => {
  const casos = def.ideas.flatMap(i => [
    [`${i.id} predice`, new Set(nums([i.predice.pregunta, ...i.predice.opciones.map(o => o.texto)].join(' ')))],
    [`${i.id} misión`, new Set(nums(txt(i.juega.mision.bien[0])))],
  ]);
  for (const g of def.glosario) for (const x of g.ejemplos) {
    const n = nums(x); if (n.length < 2) continue;
    for (const [donde, set] of casos) assert.ok(!n.every(v => set.has(v)), `glosario ${g.termino}: «${x}» repite los números de ${donde}`);
  }
});

test('ni Mira ni la misión ni «Coincide» traen la cuenta dentro de la prosa', () => {
  const eq = /\d[\d,]*\s*[×÷+−]\s*[\d,(]+[^.;:]*?=\s*[−\d]/;
  for (const i of def.ideas) {
    for (const p of i.mira.pasos) assert.ok(!eq.test(txt(p.texto)), `${i.id} mira: «${txt(p.texto)}»`);
    for (const b of i.juega.mision.bien) assert.ok(!eq.test(txt(b)), `${i.id} misión: «${txt(b)}»`);
    assert.ok(!eq.test(i.predice.coincide), `${i.id} coincide: «${i.predice.coincide}»`);
  }
});

test('el «%» no se separa de su número: va con espacio duro (lector en frío, 3 dic)', () => {
  const crudo = x => (x == null ? '' : typeof x === 'string' ? x : E.texto(x));
  const ver = (donde, x) => { const t = crudo(x); assert.ok(!/[\dp)] %/.test(t), `${donde}: «${t}»`); };
  for (const i of def.ideas) {
    ver(`${i.id} predice`, i.predice.pregunta); i.predice.datos.forEach(d => ver(`${i.id} predice datos`, d));
    i.mira.pasos.forEach(p => ver(`${i.id} mira`, p.texto)); ver(`${i.id} regla`, i.regla.texto);
    for (const e of i.ejemplos) { ver(`${i.id} ${e.titulo}`, e.enunciado); e.datos.forEach(d => ver(`${i.id} ${e.titulo} datos`, d)); }
    for (let s = 0; s < 30; s++) { const a = i.ahoraTu.generar(s); ver(`${i.id} ahora tú ${s}`, a.pregunta); a.datos.forEach(d => ver(`${i.id} ahora tú ${s}`, d)); ver(`${i.id} resuelve ${s}`, i.resuelve.generar(s).enunciado); }
  }
});

// ---- Lector en frío del 3 dic 2026 (rutinas/frio/aritmetica.porcentajes.md)
test('Mira de la base: el primer paso no deja contar la base (36) en el dibujo', () => {
  const m = idea('base').mira, s0 = P.dibujar(m.datos, m.pasos[0].estado);
  assert.equal((s0.match(/<circle /g) || []).length, 9, 'en el paso 1 solo se ven los 9 con lentes');
});

test('la fuente de «En el mundo» no dice la respuesta de su pregunta', () => {
  for (const i of def.ideas) {
    const c = i.mundo.pregunta.opciones.find(o => o.correcta), n = nums(txt(c.texto));
    if (!n.length) continue;
    assert.ok(!nums(txt(i.mundo.fuente)).includes(n[0]), `${i.id}: la fuente trae ${n[0]}`);
  }
});

test('ejemplos: lo resaltado al final de la solución es la respuesta', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const conEc = e.solucion.filter(x => x.ecuacion), ult = conEc.length && conEc[conEc.length - 1].ecuacion; if (!ult) continue;
    const res = []; const rec = z => { if (Array.isArray(z)) z.forEach(rec); else if (z && typeof z === 'object') { if (z.v === 'c-f') res.push(txt(z.t !== undefined ? z.t : z)); for (const k of Object.keys(z)) if (k !== 'v') rec(z[k]); } };
    rec(ult); if (!res.length) continue;
    const r = nums(txt(e.respuesta)); assert.ok(r.includes(nums(res[res.length - 1])[0]), `${i.id} «${e.titulo}»: resalta ${res[res.length - 1]} y responde ${txt(e.respuesta)}`);
  }
});

test('costo y venta: si hay transporte o envío, el enunciado dice si entra al costo', () => {
  const ver = (donde, t) => { if (/transporte|envío/.test(t)) assert.ok(/costo total|parte del costo|compra más envío/.test(t), `${donde}: «${t}»`); };
  const i = idea('costo-venta');
  for (const e of i.ejemplos) ver(e.titulo, txt(e.enunciado));
  for (let s = 0; s < 200; s++) { ver(`ahora tú ${s}`, txt(i.ahoraTu.generar(s).pregunta)); ver(`resuelve ${s}`, txt(i.resuelve.generar(s).enunciado)); }
});

test('los controles en soles no escriben «100 S/»: la moneda va en la etiqueta', () => {
  for (const i of def.ideas) for (const c of i.juega.controles) assert.notEqual(c.unidad, 'S/', `${i.id} ${c.id}`);
});

test('IGV con rebaja: una casaca, una mochila o una licuadora no cuestan S/ 400 o más', () => {
  for (const [donde, t] of TEXTOS) { const m = t.match(/^Una (mochila|licuadora|casaca) tiene un precio de lista de S\/ (\d+(?:,\d+)?)/); if (m) assert.ok(num(m[2]) < 400, `${donde}: «${t}»`); }
});

test('IGV: el valor de venta de cada cosa es creíble', () => {
  const R = { 'unos útiles escolares': [50, 400], 'unas zapatillas': [150, 600], 'una licuadora': [100, 500], 'una mochila': [50, 300], 'unos libros': [50, 400], 'unos audífonos': [50, 400], 'unos lentes': [150, 800] };
  for (const [donde, t] of TEXTOS) {
    let m = t.match(/^El valor de venta de (.+?) es S\/ (\d+)\./), V = m && num(m[2]);
    if (!m) { m = t.match(/^La boleta de (.+?) tiene un total de S\/ (\d+(?:,\d+)?),/); V = m && num(m[2]) / 1.18; }
    if (m && R[m[1]]) assert.ok(V >= R[m[1]][0] - 1e-6 && V <= R[m[1]][1] + 1e-6, `${donde}: «${t}»`);
  }
});
