// Prueba propia de «Magnitudes proporcionales y reparto» (aritmetica.magnitudes-proporcionales). Lo que el validador
// común no mira:
// - «Ahora tú» y «Así se resuelve» se resuelven leyendo el texto, con la cuenta de la regla hecha aquí (sin el código de
//   la unidad), en 400 y 200 semillas: una sola opción da el valor que resulta, y es la marcada correcta.
// - Cada distractor sale de un error rehecho aquí desde lo leído, y su siFuera dice exactamente su valor (las dos fallas
//   que se repitieron en la Etapa 12). Ninguno a menos del 2 % de la correcta.
// - La forma no delata la correcta: ni la más larga, ni la más corta, ni la mayor, ni la menor, ni la única sin «unos»
//   pasan del azar más 10 puntos.
// - En los ejemplos de nivel 3, cada alternativa incorrecta tiene su valor recalculado (_errores) y la explicación lo dice.
// - Lo que ve el alumno no trae «_», «^», «NaN», «undefined», «[object», «1 horas» ni «1 días» (lecciones 2 y 14).
// - Colores fijos por magnitud (molde §5b): k carmín, x naranja, y turquesa; sin verde.
// - Cada misión se cumple de una sola manera en la grilla; las Predice tienen la correcta que dice su cuenta; la regla y
//   su dibujo son del mismo caso.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./magnitudes-proporcionales.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const N = 400;
const txt = x => (x == null ? '' : typeof x === 'string' ? x : E.texto(x)).replace(/ /g, ' ');
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const nums = s => [...String(s).replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/\d+(?:,\d+)?/g)].map(m => num(m[0]));
const idea = id => def.ideas.find(i => i.id === id);
const cerca = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
const frac = s => { const [p, q] = String(s).split('/').map(num); return q ? p / q : p; };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => a / gcd(a, b) * b;

// Cada lector: del texto a { r, err } — la respuesta y el valor de cada error por su id, rehechos aquí.
const LEER = [
  // ---- directa
  t => { const m = t.match(/^(\d+) [^\d]+ cuestan S\/ ([\d,]+)\. [^\d]*?(\d+) [^\d]*\?$/); if (!m) return null; const [x1, y1, x2] = [num(m[1]), num(m[2]), num(m[3])];
    return { r: y1 * x2 / x1, err: { adi: y1 + (x2 - x1), mult: y1 * x2, inv: y1 * x1 / x2, uno: y1 / x1 } }; },
  t => { const m = t.match(/^y es DP a x\. Cuando x = (\d+), y = (\d+); cuando x = (\d+), y = m; cuando x = n, y = (\d+)\./); if (!m) return null; const [x1, y1, x2, y3] = m.slice(1, 5).map(num), k = y1 / x1, mm = k * x2, n = y3 / k;
    return { r: mm + n, err: { inv: x1 * y1 / x2 + x1 * y1 / y3, adi: (y1 + x2 - x1) + (x1 + y3 - y1), solo: mm, nmal: mm + y3 * k } }; },
  t => { const m = t.match(/Cobró S\/ ([\d,]+) por (\d+) (?:km|horas?|kg) y S\/ ([\d,]+) por (\d+) (?:km|horas?|kg)\. Con el mismo cobro, ¿cuánto cobrará por (\d+) /); if (!m) return null;
    const [y1, x1, y2, x2, x3] = m.slice(1, 6).map(num), sols = [];
    for (let F = 0; F < 300; F++) for (let p = 0; p < 60; p++) if (F + p * x1 === y1 && F + p * x2 === y2) sols.push([F, p]);
    assert.equal(sols.length, 1, t); const [F, p] = sols[0];
    return { r: F + p * x3, err: { dp1: y1 / x1 * x3, dp2: y2 / x2 * x3, sinF: p * x3, fijo1: y1 + p * x3 } }; },
  // ---- inversa
  t => { let m = t.match(/^(\d+) caños iguales llenan una cisterna en (\d+) horas\. ¿En cuántas horas la llenan (\d+) /) || t.match(/^Un bus va a (\d+) km\/h y tarda (\d+) horas en un viaje\. ¿Cuántas horas tarda en el mismo viaje a (\d+) /)
      || t.match(/entre (\d+) niños y a cada uno le tocan (\d+)\. Si se reparten las mismas galletas entre (\d+) niños/);
    let x1, y1, x2;
    if (m) [x1, y1, x2] = m.slice(1, 4).map(num);
    else { m = t.match(/se paga en (\d+) cuotas mensuales de S\/ (\d+)\. ¿En cuántas cuotas de S\/ (\d+) /); if (!m) return null; [y1, x1, x2] = m.slice(1, 4).map(num); }
    const sols = []; for (let y = 1; y < 5000; y++) if (y * x2 === x1 * y1) sols.push(y); assert.equal(sols.length, 1, t);
    return { r: sols[0], err: { dir: y1 * x2 / x1, adi: x2 > x1 ? y1 - (x2 - x1) : y1 + (x1 - x2), k: x1 * y1 } }; },
  t => { const m = t.match(/^y es IP a x\. Cuando x = (\d+), y = (\d+); cuando x = (\d+), y = m; cuando x = n, y = (\d+)\./); if (!m) return null; const [x1, y1, x2, y3] = m.slice(1, 5).map(num), k = x1 * y1;
    return { r: k / x2 + k / y3, err: { dir: y1 * x2 / x1 + x1 * y3 / y1, k, solo: k / x2, solon: k / y3 } }; },
  t => { const m = t.match(/va a (\d+) km\/h y tarda (\d+) h (\d+) min en un recorrido\. ¿Cuántos minutos tarda en el mismo recorrido a (\d+) km\/h\?/); if (!m) return null;
    const [v1, h, mi, v2] = m.slice(1, 5).map(num), T1 = 60 * h + mi, T2 = v1 * T1 / v2;
    return { r: T2, err: { dir: T1 * v2 / v1, dec: v1 * (h + mi / 100) * 60 / v2, horas: T2 / 60, igual: T1 } }; },
  // ---- varias
  t => { let m = t.match(/^(\d+) impresoras iguales imprimen (\d+) páginas en (\d+) minutos\. ¿Cuántos minutos tardan (\d+) impresoras iguales en imprimir (\d+) páginas\?/)
      || t.match(/^(\d+) caños iguales llenan una cisterna de (\d+) L en (\d+) horas\. ¿Cuántas horas tardan (\d+) caños iguales en llenar una de (\d+) L\?/);
    let y1, x1, z1, x2, z2;
    if (m) [z1, x1, y1, z2, x2] = m.slice(1, 6).map(num);
    else { m = t.match(/En un campamento, (\d+) kg de víveres alcanzan a (\d+) personas para (\d+) días\. ¿Para cuántos días alcanzan (\d+) kg a (\d+) personas\?/); if (!m) return null; [x1, z1, y1, x2, z2] = m.slice(1, 6).map(num); }
    return { r: y1 * x2 * z1 / (x1 * z2), err: { soloX: y1 * x2 / x1, soloZ: y1 * z1 / z2, dosDP: y1 * x2 / x1 * z2 / z1, dosIP: y1 * x1 / x2 * z1 / z2 } }; },
  t => { const m = t.match(/^y es (DP|IP) al (cuadrado|cubo) de x\. Cuando x = (\d+), y = (\d+)\. ¿Cuánto vale y cuando x = (\d+)\?/); if (!m) return null;
    const p = m[2] === 'cuadrado' ? 2 : 3, inv = m[1] === 'IP', [x1, y1, x2] = m.slice(3, 6).map(num), fa = (x2 / x1) ** p, fo = (x2 / x1) ** (5 - p);
    return { r: inv ? y1 / fa : y1 * fa, err: { lineal: inv ? y1 * x1 / x2 : y1 * x2 / x1, otra: inv ? y1 / fo : y1 * fo, reves: inv ? y1 * fa : y1 / fa } }; },
  t => { const m = t.match(/Cuando N = (\d+) y P = (\d+), M = (\d+)\. ¿Cuánto vale M cuando N = (\d+) y P = (\d+)\?/); if (!m) return null; const [B1, C1, A1, B2, C2] = m.slice(1, 6).map(num);
    return { r: A1 * B2 * C1 * C1 / (B1 * C2 * C2), err: { sinCuad: A1 * B2 / B1 * C1 / C2, soloN: A1 * B2 / B1, soloP: A1 * (C1 / C2) ** 2, pDP: A1 * B2 / B1 * (C2 / C1) ** 2 } }; },
  // ---- compuesta
  t => { const m = t.match(/^(\d+) obreros, trabajando (\d+) horas al día, hacen (?:una zanja de |una pared de )?(\d+) m²? (?:de vereda )?en (\d+) días\. ¿En cuántos días harán (?:una zanja de |una pared de )?(\d+) m²? (?:de vereda )?(\d+) obreros que trabajen (\d+) horas/); if (!m) return null;
    const [n1, h1, L1, d1, L2, n2, h2] = m.slice(1, 8).map(num), sols = []; for (let d = 1; d < 500; d++) if (n2 * h2 * d * L1 === n1 * h1 * d1 * L2) sols.push(d); assert.equal(sols.length, 1, t);
    return { r: sols[0], err: { horasDP: d1 * n1 / n2 * h2 / h1 * L2 / L1, sinHoras: d1 * n1 / n2 * L2 / L1, sinObra: d1 * n1 * h1 / (n2 * h2), todoDP: d1 * n2 / n1 * h2 / h1 * L2 / L1 } }; },
  t => { const m = t.match(/^(\d+) obreros harían una obra en (\d+) días\. Al terminar el día (\d+), (llegan|se van) (\d+) obreros/); if (!m) return null;
    const [n, D, td, mm] = [num(m[1]), num(m[2]), num(m[3]), num(m[5])], n2 = m[4] === 'llegan' ? n + mm : n - mm, resto = n * (D - td) / n2;
    return { r: td + resto, err: { resto, todo: n * D / n2, igual: D, dir: td + n2 * (D - td) / n } }; },
  t => { const m = t.match(/^(\d+) obreros hacen una obra en (\d+) días\. ¿En cuántos días harán (la misma obra|una obra del doble de tamaño|una obra del triple de tamaño) (\d+) obreros que rinden, cada uno, (el doble|el triple|la mitad más|un tercio más)/); if (!m) return null;
    const [n1, d1, n2] = [num(m[1]), num(m[2]), num(m[4])], W = { 'la misma obra': 1, 'una obra del doble de tamaño': 2, 'una obra del triple de tamaño': 3 }[m[3]], e = { 'el doble': 2, 'el triple': 3, 'la mitad más': 1.5, 'un tercio más': 4 / 3 }[m[5]];
    return { r: n1 * d1 * W / (n2 * e), err: { sinEf: d1 * n1 / n2 * W, efDP: d1 * n1 / n2 * e * W, sinW: d1 * n1 / (n2 * e), nDP: d1 * n2 / (n1 * e) * W } }; },
  // ---- reparto
  t => { const m = t.match(/^Se reparten S\/ (\d+) entre (\S+), (\S+) y (\S+), en forma (directamente|inversamente) proporcional a (\S+), (\S+) y (\S+)\. ¿Cuánto recibe (\S+)\?/); if (!m) return null;
    const T = num(m[1]), nom = m.slice(2, 5), inv = m[5] === 'inversamente', raw = m.slice(6, 9), j = nom.indexOf(m[9]);
    if (inv) {
      const ind = raw.map(num), mm = ind.reduce(lcm, 1), w = ind.map(x => mm / x), S = w[0] + w[1] + w[2];
      return { r: T * w[j] / S, err: { dir: T * ind[j] / (ind[0] + ind[1] + ind[2]), igual: T / 3, k: T / S, otro: T * w[(j + 1) % 3] / S } };
    }
    const den = raw.map(s => (s.includes('/') ? num(s.split('/')[1]) : 1)), mm = den.reduce(lcm, 1), ent = raw.map(s => frac(s) * mm), S = ent[0] + ent[1] + ent[2], iv = ent.map(x => 1 / x), si = iv[0] + iv[1] + iv[2];
    return { r: T * ent[j] / S, err: { igual: T / 3, inv: T * iv[j] / si, k: T / S, otro: T * ent[(j + 1) % 3] / S } }; },
  t => { const m = t.match(/proporcional a (\d+), (\d+) y (\d+)\. La parte mayor excede a la menor en S\/ (\d+)\./); if (!m) return null;
    const s = m.slice(1, 4).map(num).sort((a, b) => a - b), D = num(m[4]), k = D / (s[2] - s[0]), S = s[0] + s[1] + s[2];
    return { r: S * k, err: { sinDiv: D * S, k, mayor: s[2] * k, tres: D * 3 } }; },
  t => { const m = t.match(/reparten S\/ (\d+) en forma directamente proporcional a sus edades: (\d+), (\d+) y (\d+) años/); if (!m) return null;
    const T = num(m[1]), ind = m.slice(2, 5).map(num), S = ind[0] + ind[1] + ind[2], M = Math.max(...ind), mn = Math.min(...ind);
    return { r: T * M / S - T / 3, err: { mayor: T * M / S, k: T / S, igual: T / 3, mm: T * (M - mn) / S, divM: T / M } }; },
  // ---- inverso y compuesto
  t => { const m = t.match(/reparten S\/ (\d+) entre (\S+) y (\S+), en forma DP a sus aciertos e IP a sus errores\. \S+ tuvo (\d+) aciertos y (\d+) errore?s?; \S+, (\d+) aciertos y (\d+) errore?s?\./); if (!m) return null;
    const G = num(m[1]), [a1, e1, a2, e2] = m.slice(4, 8).map(num), w1 = a1 / e1, w2 = a2 / e2;
    return { r: G * w1 / (w1 + w2), err: { soloA: G * a1 / (a1 + a2), soloE: G * (1 / e1) / (1 / e1 + 1 / e2), mult: G * a1 * e1 / (a1 * e1 + a2 * e2), igual: G / 2 } }; },
  t => { const m = t.match(/puso S\/ (\d+) en un negocio durante (\d+) meses y \S+, S\/ (\d+) durante (\d+) meses\. Ganaron S\/ (\d+)\./); if (!m) return null;
    const [c1, m1, c2, m2, G] = m.slice(1, 6).map(num), p1 = G * c1 * m1 / (c1 * m1 + c2 * m2);
    return { r: p1, err: { soloC: G * c1 / (c1 + c2), soloM: G * m1 / (m1 + m2), igual: G / 2, otro: G - p1 } }; },
];
function leer(t) { for (const f of LEER) { const x = f(t); if (x) return x; } return null; }

const IDEAS = ['directa', 'inversa', 'varias', 'compuesta', 'reparto', 'inverso-compuesto'];
for (const id of IDEAS) {
  test(`${id}: «Ahora tú» se resuelve leyendo el texto; cada distractor sale de su error y dice su valor (${N} semillas)`, () => {
    for (let s = 0; s < N; s++) {
      const a = idea(id).ahoraTu.generar(s), p = txt(a.pregunta), x = leer(p);
      assert.ok(x, `semilla ${s}: no reconozco «${p}»`);
      const ok = a.opciones.filter(o => cerca(nums(o.texto)[0], Math.round(x.r * 100) / 100));
      assert.equal(ok.length, 1, `semilla ${s}: «${p}» → ${x.r}; opciones ${a.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(ok[0].correcta, `semilla ${s}: la opción con ${x.r} no es la marcada`);
      assert.ok(a.opciones.length >= 3, `semilla ${s}: ${a.opciones.length} opciones`);
      for (const o of a.opciones) if (!o.correcta) {
        assert.ok(o.siFuera && o.error, `semilla ${s}: ${o.texto} sin siFuera o error`);
        assert.ok(o.id in x.err, `semilla ${s}: error «${o.id}» sin cuenta propia en la prueba`);
        assert.ok(Math.abs(x.err[o.id] - o._v) < 1e-6, `semilla ${s}: ${o.texto} (${o.id}) no es lo que da su error: ${x.err[o.id]}`);
        assert.ok(Math.abs(nums(o.texto)[0] - x.err[o.id]) < 0.006, `semilla ${s}: ${o.texto} mal redondeado`);
        assert.ok(txt(o.siFuera).includes(txt(o.texto)), `semilla ${s}: el siFuera de ${o.texto} no dice su valor: «${txt(o.siFuera)}»`);
        assert.ok(Math.abs(o._v - x.r) >= 0.02 * Math.abs(x.r), `semilla ${s}: distractor ${o.texto} muy cerca`);
      }
    }
  });
  test(`${id}: «Así se resuelve» llega a la respuesta que da el texto (200 semillas)`, () => {
    for (let s = 0; s < 200; s++) {
      const r = idea(id).resuelve.generar(s), p = txt(r.enunciado), x = leer(p);
      assert.ok(x, `semilla ${s}: no reconozco «${p}»`);
      assert.ok(nums(txt(r.respuesta)).some(v => cerca(v, Math.round(x.r * 100) / 100)), `semilla ${s}: «${p}» → ${x.r}, respuesta ${txt(r.respuesta)}`);
    }
  });
}

test('la forma de las opciones no delata la correcta en «Ahora tú» (azar + 10 puntos)', () => {
  const reglas = { larga: 0, corta: 0, mayor: 0, menor: 0, sinUnos: 0 };
  let n = 0, azar = 0;
  for (const id of IDEAS) for (let s = 0; s < N; s++) {
    const ops = idea(id).ahoraTu.generar(s).opciones, c = ops.find(o => o.correcta), L = o => o.texto.length, V = o => nums(o.texto)[0];
    n++; azar += 1 / ops.length;
    if (L(c) === Math.max(...ops.map(L)) && ops.filter(o => L(o) === L(c)).length === 1) reglas.larga++;
    if (L(c) === Math.min(...ops.map(L)) && ops.filter(o => L(o) === L(c)).length === 1) reglas.corta++;
    if (V(c) === Math.max(...ops.map(V))) reglas.mayor++;
    if (V(c) === Math.min(...ops.map(V))) reglas.menor++;
    if (!/^unos/i.test(c.texto) && ops.filter(o => !/^unos/i.test(o.texto)).length === 1) reglas.sinUnos++;
  }
  for (const [r, k] of Object.entries(reglas)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
});

test('la forma tampoco delata la correcta en las Predice, en «En el mundo» ni en los ejemplos de nivel 3', () => {
  const malas = [];
  const mirar = (donde, textos, correcta) => {
    const L = textos.map(t => t.length), Lc = correcta.length;
    if (Lc === Math.max(...L) && L.filter(x => x === Lc).length === 1 && textos.length > 3) malas.push(`${donde}: la más larga`);
  };
  let larga = 0, total = 0;
  for (const i of def.ideas) {
    mirar(`${i.id} predice`, i.predice.opciones.map(o => o.texto), i.predice.opciones.find(o => o.correcta).texto);
    for (const e of i.ejemplos) if (e.alternativas) {
      total++;
      const c = e.alternativas.find((a, k) => 'ABCDE'[k] === e.respuesta[0].negrita);
      const L = e.alternativas.map(a => a.length);
      if (c.length === Math.max(...L) && L.filter(x => x === c.length).length === 1) larga++;
    }
  }
  assert.deepEqual(malas, []);
  assert.ok(larga / total <= 0.2 + 0.1, `ejemplos: la correcta es la más larga en ${larga} de ${total}`);
});

test('ejemplos de nivel 3: cada alternativa incorrecta tiene su error recalculado y la explicación dice su valor', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) if (e.alternativas) {
    const letra = e.respuesta[0].negrita, expl = e.solucion.slice(-1).map(x => txt(x.texto)).join(' ');
    for (const [k, a] of e.alternativas.entries()) {
      if ('ABCDE'[k] === letra) continue;
      assert.ok(expl.includes(`${'ABCDE'[k]}`), `${i.id} «${e.titulo}»: no nombra la ${'ABCDE'[k]}`);
      const n0 = nums(a);
      if (!n0.length || /[a-z]{4,}/i.test(a.replace(/^S\/ /, ''))) continue;   // alternativas de texto: basta que la nombre
      assert.ok(e._errores && a in e._errores, `${i.id} «${e.titulo}»: ${a} sin su error recalculado`);
      assert.ok(Math.abs(e._errores[a] - n0[0]) < 0.006, `${i.id} «${e.titulo}»: ${a} no es lo que da su error (${e._errores[a]})`);
      assert.ok(expl.includes(a.match(/\d[\d,]*/)[0]), `${i.id} «${e.titulo}»: la explicación no dice ${a}`);
    }
  }
});

// Todo lo que ve el alumno, como texto plano.
function textos() {
  const out = [];
  const add = (donde, x) => out.push([donde, txt(x)]);
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) { add(`${i.id} lee`, t.texto); if (t.ecuacion) add(`${i.id} lee`, t.ecuacion); }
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
    }
  }
  for (const g of def.glosario) { add(`glosario ${g.termino}`, g.def); add(`glosario ${g.termino}`, g.simple); for (const x of g.ejemplos) add(`glosario ${g.termino}`, x); }
  return out;
}
const TEXTOS = textos();

test('nada roto ni mal concordado en lo que ve el alumno', () => {
  const malos = [/_/, /\^/, /NaN|undefined|null|\[object/, /(^|[^\d,])1 (horas|días|minutos|cuotas|galletas|unidades|errores|caños|sacos)\b/, /\bunos unos\b/];
  for (const [donde, t] of TEXTOS) for (const re of malos) assert.ok(!re.test(t), `${donde}: «${t}» (${re})`);
});

test('lo que la app escribe tal cual es texto plano', () => {
  for (const i of def.ideas) for (const [campo, v] of [['regla.texto', i.regla.texto], ['regla.condicion', i.regla.condicion], ['titulo', i.titulo], ['pregunta', i.pregunta], ['aprendizaje', i.aprendizaje], ['actividad', i.actividad]]) {
    assert.equal(typeof v, 'string', `${i.id} ${campo} no es texto`);
  }
});

test('colores fijos: k carmín, x y los índices naranja, y turquesa; nada en verde', () => {
  const COL = { k: 'c-h', x: 'c-o', y: 'c-i', n: 'c-o', h: 'c-i', d: 'c-f', a: 'c-o', b: 'c-o', c: 'c-o', A: 'c-f', B: 'c-f', C: 'c-f', T: 'c-i' };
  const recorrer = (z, f) => { if (Array.isArray(z)) z.forEach(w => recorrer(w, f)); else if (z && typeof z === 'object') { if (z.v) f(z); for (const k of Object.keys(z)) if (k !== 'v' && k !== 't') recorrer(z[k], f); } };
  const revisar = (donde, partes) => recorrer(partes, p => { assert.notEqual(p.v, 'c-d', `${donde}: verde`); if (COL[p.t]) assert.equal(p.v, COL[p.t], `${donde}: «${p.t}» en ${p.v}`); });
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
  }
});

test('la regla y su dibujo son del mismo caso: los números de la ecuación están en el dibujo', () => {
  const P = require('../../../nucleo/kit/piezas/arit-magnitudes.js');
  const casos = { directa: ['10,50', '3,5'], inversa: ['30', '20', '600'], varias: ['15', '40', '2', '300'], compuesta: ['4', '6'], reparto: ['1200', '6', '4', '2'], 'inverso-compuesto': ['9', '3', '4', '1'] };
  for (const i of def.ideas) {
    const svg = P.dibujar(i.regla.dibujo.datos, {});
    for (const n0 of casos[i.id]) {
      assert.ok(new RegExp(`>([^<]*[^\\d,<])?${n0}([^\\d,<][^<]*)?<`).test(svg), `${i.id}: ${n0} no está en el dibujo de la regla`);
      assert.ok(txt(i.regla.ecuacion).includes(n0), `${i.id}: la ecuación no usa ${n0}`);
    }
  }
});

test('las Predice tienen la correcta que dice su cuenta', () => {
  const corr = id => idea(id).predice.opciones.find(o => o.correcta).texto;
  // Taxi: dos cobros, un fijo y un precio por km.
  let s0 = null; for (let F = 0; F < 20; F++) for (let p = 0; p < 10; p++) if (F + 2 * p === 8 && F + 4 * p === 12) s0 = F + 8 * p;
  assert.equal(nums(corr('directa'))[0], s0);
  assert.equal(nums(corr('inversa'))[0], 1200 / (2 * 600 / 40));
  assert.equal(nums(corr('varias'))[0], 1 * 2 ** 3);
  assert.equal(nums(corr('compuesta'))[0], 12 * (10 - 4) / (12 - 4));
  assert.match(corr('reparto'), /lo mismo que antes/);
  assert.match(corr('inverso-compuesto'), /Iván/); assert.ok(4 / 1 > 9 / 3);
  for (const i of def.ideas) assert.equal(new Set(i.predice.opciones.map(o => o.texto)).size, i.predice.opciones.length, i.id);
});

test('cifras de cuatro dígitos sin espacio (1000, no «1 000»)', () => {
  for (const [donde, t] of TEXTOS) assert.ok(!/(^|[^\d])\d \d{3}(?!\d)/.test(t.replace(/\d{2,} \d{3}/g, '')), `${donde}: «${t}»`);
});

// ---- Cierre del auditor (3 dic): lo que el validador y las pruebas de arriba dejaban pasar ----

test('lo generado concuerda en género y no repite palabras (lección 6)', () => {
  const malos = [/\b[Ll]os (páginas|impresoras|personas|horas)\b/, /\b[Ll]as (kg|km|caños|litros|minutos|días|kilos)\b/, /días días/, /es bien lo que/,
    /\bMás de [a-z]/, /\bHay (más|menos) de [a-z]/, /la otra magnitud/, /\b(?:[Ll]os|[Ll]as) kg\b/];
  for (const [donde, t] of TEXTOS) for (const re of malos) assert.ok(!re.test(t), `${donde}: «${t}» (${re})`);
});

test('ninguna cuenta con «=» dentro de la prosa de Lee, Mira, la regla ni «En el mundo» (lección 1)', () => {
  const cuenta = /\d\s*[+−×÷]\s*\(?\d[^.;:]*=\s*\d/;
  for (const i of def.ideas) {
    const prosa = [...i.lee.tarjetas.map(t => t.texto), ...i.mira.pasos.map(p => p.texto), i.regla.texto,
      ...i.mundo.parrafos.flat().filter(x => typeof x === 'string')];
    for (const t of prosa) assert.ok(!cuenta.test(t) && !/\bk = /.test(t), `${i.id}: «${t}»`);
  }
});

test('el reparto compuesto explica los pesos sin decimales que usa su cuenta', () => {
  const ic = idea('inverso-compuesto');
  for (let s = 1; s < 400; s += 3) {
    for (const [txtSol, ec] of [[ic.ahoraTu.generar(s).solucion.texto, ic.ahoraTu.generar(s).solucion.ecuacion],
      ...ic.resuelve.generar(s).pasos.filter(p => p.tipo === 'cuentas').map(p => [p.texto, p.ecuacion])]) {
      const m = txt(ec).match(/× (\d+) ÷ \((\d+) \+ (\d+)\)/); if (!m) continue;
      assert.ok(txt(txtSol).includes(`quedan ${m[2]} y ${m[3]}`), `semilla ${s}: «${txt(txtSol)}» no dice de dónde salen ${m[2]} y ${m[3]}`);
    }
  }
});

test('el queso: la tercera medida que crece es el fondo, no el alto que ya se dio', () => {
  const p = idea('varias').predice;
  for (const o of p.opciones) if (o.siFuera) assert.ok(!/tercera medida, el alto|doble de largo/.test(o.siFuera), o.siFuera);
  assert.match(p.opciones.find(o => o.id === 'cuadrado').siFuera, /fondo/);
});

test('el glosario no describe la IP como «bajar en la misma medida» (error AR6)', () => {
  for (const g of def.glosario) assert.ok(!/en la misma medida|al mismo paso|por sí mismo, no con el número\.|por sí mismo, tres veces/.test(g.simple), `${g.termino}: ${g.simple}`);
});

test('«En el mundo» de la lejía no invita a tomarla ni a manejarla sin cuidado', () => {
  const m = idea('varias').mundo, t = m.parrafos.flat().filter(x => typeof x === 'string').join(' ');
  assert.match(t, /esperar 30 minutos/); assert.match(t, /adulto/); assert.match(t, /agua ya tratada/);
});

test('la forma tampoco delata la correcta dentro de cada idea ni de cada tipo de «Ahora tú»', () => {
  for (const id of IDEAS) {
    const porIdea = { mayor: 0, menor: 0 }, porTipo = [0, 1, 2].map(() => ({ mayor: 0, menor: 0, n: 0 }));
    let n = 0, azar = 0;
    for (let s = 0; s < 3 * N; s++) {
      const ops = idea(id).ahoraTu.generar(s).opciones, c = ops.find(o => o.correcta), V = o => nums(o.texto)[0], t = porTipo[s % 3];
      n++; t.n++; azar += 1 / ops.length;
      if (V(c) === Math.max(...ops.map(V))) { porIdea.mayor++; t.mayor++; }
      if (V(c) === Math.min(...ops.map(V))) { porIdea.menor++; t.menor++; }
    }
    for (const [r, k] of Object.entries(porIdea)) assert.ok(k / n <= azar / n + 0.10, `${id}, ${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
    porTipo.forEach((t, j) => { for (const r of ['mayor', 'menor']) assert.ok(t[r] / t.n <= 0.6, `${id}, tipo ${j}, ${r}: ${(100 * t[r] / t.n).toFixed(1)} %`); });
  }
});

// ---- Notas del lector en frío (3 dic), cada una con su prueba ----

test('lector: en la obra, la respuesta de «Ahora tú» no repite un número del enunciado', () => {
  const c = idea('compuesta');
  for (let s = 0; s < N; s++) {
    if (s % 3 === 1) continue;                      // la obra con gente que se va pide el total: puede coincidir por azar
    const a = c.ahoraTu.generar(s), v = nums(a.opciones.find(o => o.correcta).texto)[0];
    assert.ok(!nums(txt(a.pregunta)).includes(v), `semilla ${s}: «${txt(a.pregunta)}» ya trae ${v}`);
  }
});

test('lector: palabras y dibujos que no chocan', () => {
  const inv = idea('inversa'), va = idea('varias'), co = idea('compuesta'), re = idea('reparto'), ic = idea('inverso-compuesto');
  assert.ok(!/desde abajo/.test(inv.lee.tarjetas[0].texto));
  assert.ok(!/deuda/.test(inv.regla.condicion));
  assert.ok(Teoria.grilla(inv.juega.controles).some(v => (inv.juega.dibujo(v).datos.escenas || []).some(e => e.escena === 'grafica' && (e.lineas || []).length)), 'la gráfica del tanque dibuja su curva');
  assert.match(txt(va.juega.lectura({ s: 3, p: 30 })), /30 personas/);
  assert.match(va.regla.texto, /y \(los días\).*x \(los sacos\).*z \(las personas\)/);
  assert.ok(!/potencia/.test(va.ahoraTu.voz));
  assert.match(txt(re.juega.lectura({ a: 3, b: 3, c: 3 })), /9 h en total/);
  for (const sobre of re.predice.dibujo.datos.sobres) assert.ok(!/ = /.test(sobre.indice.t), sobre.indice.t);
  const jIC = [ic.juega.voz, ...ic.juega.mision.bien, ...ic.juega.leyenda.map(l => txt(l.s)), txt(ic.juega.lectura({ a: 3, b: 4, c: 6 }))].join(' ');
  assert.ok(!/propina/.test(jIC), jIC);
  assert.ok(!/índices inversos/.test(ic.regla.texto + ic.regla.condicion + txt(ic.regla.ecuacion)));
  assert.match(ic.regla.texto, /compañía \(una ganancia entre socios\)/);
  assert.ok(!/12 × 6 = 72 días-obrero/.test(co.predice.coincide));
  assert.ok(!/4 hechos/.test(JSON.stringify(co.predice.dibujo)));
  assert.match(txt(co.regla.ecuacion), /6 aulas/);
  assert.equal(co.regla.dibujo.datos.pintadas, 1);
});

test('lector: tarjetas 10, 12, 16 y 18', () => {
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  assert.match(ej('compuesta', 'Más horas al día').enunciado, /la misma cuadrilla/);
  assert.ok(!/difícil/.test(ej('compuesta', 'Obreros más eficientes').datos.join(' ')));
  assert.match(txt(ej('inverso-compuesto', 'Inverso a tres números').solucion[0].ecuacion), /600 ÷ 6 = 100/);
  const e18 = ej('inverso-compuesto', 'Más capital, menos tiempo');
  assert.ok(!e18.solucion.some(x => /24000 ÷ 60000/.test(txt(x.ecuacion))), 'un solo camino');
});
