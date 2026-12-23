// Pruebas de la mesa 3D «Contar sin listar»: va primera, cada reto se logra con el caso dicho aquí (calculado a mano) y
// no con el caso de partida, y la lectura dice el total de cada lugar en 12 palabras o menos.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./analisis-combinatorio.js');
const mesa = def.laboratorio[0];
const v = (caso, n, r, t = 1) => ({ caso, n, r, t });
const texto = x => mesa.lectura(x).map(p => (typeof p === 'string' ? p : p.t)).join('');

test('la mesa va primera y el laboratorio no pasa de 5', () => {
  assert.equal(mesa.id, 'contar-sin-listar');
  assert.ok(def.laboratorio.length <= 5);
});

test('cada reto se logra con su caso y no de entrada', () => {
  const [ropero, candado, ronda, compara, equipo] = mesa.invitaciones, inicio = v('ropero', 4, 2);
  assert.deepEqual(mesa.controles.slice(1, 3).map(c => c.inicio), [4, 2]);
  for (const r of mesa.invitaciones) for (const caso of ['ropero', 'candado', 'cola', 'ronda', 'equipo']) if (r !== ronda) assert.ok(!r.logrado(v(caso, 4, 2), []), r.texto);   // tampoco al cambiar solo de lugar
  assert.ok(!ronda.logrado(inicio, []));
  assert.ok(ropero.logrado(v('ropero', 4, 3), []) && ropero.logrado(v('ropero', 6, 2), []));       // 4·3·2 y 6·2·2
  assert.ok(candado.logrado(v('candado', 6, 3), []) && !candado.logrado(v('candado', 5, 3), []));  // 216 y 125
  assert.ok(ronda.logrado(v('ronda', 5, 3, 2), []) && !ronda.logrado(v('ronda', 5, 3, 6), []));    // la 6.ª ya es otra ronda
  assert.ok(equipo.logrado(v('equipo', 5, 2), []) && equipo.logrado(v('equipo', 5, 3), []));
  const c = v('cola', 5, 3), q = v('equipo', 5, 3);
  assert.ok(compara.logrado(q, [c, q]) && !compara.logrado(q, [c]) && !compara.logrado(q, [c, v('equipo', 5, 2)]));
});

test('la lectura da el total de cada lugar', () => {
  assert.match(texto(v('ropero', 5, 3)), /5 · 3 · 2 = 30 atuendos/);
  assert.match(texto(v('candado', 4, 3)), /4 · 4 · 4 = 64 claves; va la 1-1-1/);
  assert.match(texto(v('cola', 5, 3)), /5 · 4 · 3 = 60 colas; va A-B-C/);
  assert.match(texto(v('ronda', 5, 3, 2)), /120 ÷ 5 = 24 rondas; va la 1, girada 1 asiento$/);
  assert.match(texto(v('equipo', 5, 3, 7)), /60 ÷ 6 = 10 equipos; va A, B y D/);
});

// ---------- Tanda B2 (23 dic 2026): la unidad rehecha. Todo se cuenta aparte, listando los resultados uno por uno. ----------
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.sub ? x.sub.map(plano).join('') : x.sup ? x.sup.map(plano).join('^') : plano(x.t ?? x.texto ?? x.negrita ?? x.linea ?? '')) : String(x ?? ''));
const idea = id => def.ideas.find(i => i.id === id);
const num = s => +String(s).replace(/(\d)\s(?=\d{3})/g, '$1').match(/\d+/)[0];
const ns = s => (s.match(/\d+/g) || []).map(Number);
const hasta = n => Array.from({ length: n }, (_, i) => i);
const memo = {}, una = (k, g) => (memo[k] === undefined ? (memo[k] = g()) : memo[k]);
// Recorre todas las listas de largo r tomadas de 0 … n − 1 y cuenta las que sirven; `poda` corta el comienzo que ya no sirve.
function listas(n, r, repite, sirve = () => true, poda = () => true) {
  let k = 0; const x = [], usado = Array(n).fill(false);
  const ir = () => { if (x.length === r) { if (sirve(x)) k++; return; } for (let i = 0; i < n; i++) { if (!repite && usado[i]) continue; x.push(i); usado[i] = true; if (poda(x)) ir(); x.pop(); usado[i] = false; } };
  ir(); return k;
}
const grupos = (n, r, sirve = () => true) => { let k = 0; const ir = (d, g) => { if (g.length === r) { if (sirve(g)) k++; return; } for (let i = d; i < n; i++) ir(i + 1, [...g, i]); }; ir(0, []); return k; };
// Rondas: de los n giros de una misma ronda se queda el que empieza en 0; en el aro, de esa y su reflejo, la menor.
const rondas = (n, sirve, aro, poda = () => true) => listas(n, n, false, x => sirve(x) && (!aro || x[1] < x[n - 1]), x => x[0] === 0 && poda(x));
const vecinosEn = (x, a, b, ronda) => { const d = Math.abs(x.indexOf(a) - x.indexOf(b)); return d === 1 || Boolean(ronda && d === x.length - 1); };
// Se pone una letra por vez; lo que falta contar depende solo de cuántas quedan de cada una, y se anota para no repetirlo.
const palabras = (pal, sirve = '') => { const c = {}, nota = {}; for (const x of pal) c[x] = (c[x] || 0) + 1; const ir = q => { if (!q) return 1; const k0 = Object.values(c).join(); if (nota[k0]) return nota[k0]; let t = 0; for (const k of Object.keys(c)) if (c[k] && (q < pal.length || !sirve || k === sirve)) { c[k]--; t += ir(q - 1); c[k]++; } return (nota[k0] = t); }; return ir(pal.length); };

const RE = {
  principios: t => {
    const N = ns(t); if (/directo/.test(t)) return listas(N[0], 1) * listas(N[1], 1) + N[2];
    if (/un solo (número|libro|taller):|una sola (cosa|película):/.test(t)) return listas(N[0], 1) + listas(N[1], 1);
    let k = 0; for (const a of hasta(N[0])) for (const b of hasta(N[1])) for (const c of hasta(N[2] || 1)) k++; return k;
  },
  variaciones: t => {
    const N = ns(t.replace('100 metros', '')); let m;
    if ((m = t.match(/cifras del 0 al (\d), ¿cuántos números de (dos|tres) cifras distintas/))) { let k = 0; const [a, b] = m[2] === 'dos' ? [10, 100] : [100, 1000]; for (let x = a; x < b; x++) { const s = [...String(x)]; if (s.every(c => +c <= +m[1]) && new Set(s).size === s.length) k++; } return k; }
    if (/se pueden repetir/.test(t)) return listas(N[1], N[0], true);
    if (/se pueden ordenar/.test(t)) return listas(N[0], N[0], false);
    const r = /vocal/.test(t) ? 4 : /tercer|bronce/.test(t) ? 3 : 2; return listas(N[0], r, false);
  },
  circular: t => {
    const N = ns(t); if (/numerados/.test(t)) return listas(N[0], N[0], false);
    if (/voltear/.test(t)) return rondas(N[0], () => true, true);
    if (N[1]) return rondas(2 * N[0], x => x.every((p, i) => (p < N[0]) !== (x[(i + 1) % x.length] < N[0])), false, x => x.every((p, i) => (p < N[0]) === (i % 2 === 0)));
    return rondas(N[0], () => true);
  },
  repeticion: t => {
    const N = ns(t), m = t.match(/letras de ([A-ZÑ]+)(?:\. .* empiezan con (.))?/); if (m) return palabras(m[1], m[2]);
    return palabras('a'.repeat(N[0]) + 'b'.repeat(N[1]));
  },
  combinaciones: t => {
    const N = ns(t); if (/cada un[oa] de las? (demás|otr[oa]s)|cada uno de los otros/.test(t)) return grupos(N[0], 2);
    if (/^Hay/.test(t)) return grupos(N[0] + N[1], N[2] + N[3], g => g.filter(i => i < N[0]).length === N[2]);
    if (/un delegado y|como guía/.test(t)) { let k = 0; for (const jefe of hasta(N[0])) k += grupos(N[0], N[1], g => !g.includes(jefe)); return k; }
    return grupos(N[0], N[1]);
  },
  restricciones: t => {
    const N = ns(t); if (/al menos/.test(t)) return grupos(N[0] + N[1], N[2], g => g.some(i => i >= N[0]));
    if (/redonda/.test(t)) return rondas(N[0], x => vecinosEn(x, 0, 1, true));
    return listas(N[0], N[0], false, x => vecinosEn(x, 0, 1) !== /no (quieren|pueden) quedar/.test(t));
  },
};

test('«Ahora tú» y «Así se resuelve»: 400 semillas por idea contadas aparte desde el texto', () => {
  for (const it of def.ideas) for (const mom of ['ahoraTu', 'resuelve']) for (let s = 0; s < 400; s++) {
    const g = it[mom].generar(s), t = plano(g.pregunta || g.enunciado).replace(/\s+/g, ' '), donde = `${it.id} ${mom} ${s}: ${t}`;
    const ok = mom === 'ahoraTu' ? g.opciones.find(o => o.correcta) : null, resp = num(plano(ok ? ok.texto : g.respuesta));
    assert.equal(resp, una(`${it.id}|${t}`, () => RE[it.id](t)), donde);
    if (ok) {
      assert.equal(g.opciones.length, 4, donde);
      for (const o of g.opciones) if (!o.correcta) { assert.equal(num(o.texto), o._v, donde); assert.ok(o.siFuera.includes(o.texto.match(/^[\d\s]*\d/)[0]), `${donde}: «${o.siFuera}» no dice ${o.texto}`); }
    } else assert.deepEqual(g.pasos.map(p => p.tipo), ['pide', 'datos', 'regla', 'cuentas', 'sentido'], donde);
    assert.ok(num(plano((ok ? g.solucion : g.pasos[3]).ecuacion).split('= ').pop()) === resp, `${donde}: la cuenta no termina en la respuesta`);
  }
});

test('las seis Predice y sus tres errores, contados aparte', () => {
  const op = id => { const p = idea(id).predice; return [p.opciones.find(o => o.correcta), ...p.opciones.filter(o => !o.correcta)].map(o => num(o.texto)); };
  const f5 = listas(5, 5, false), j5 = listas(5, 5, false, x => vecinosEn(x, 0, 1));
  assert.deepEqual(op('principios'), [4 + 6, 4 * 6, 6, 2]);
  assert.deepEqual(op('variaciones'), [listas(10, 3, true), listas(10, 3, false), 30, grupos(10, 3)]);
  assert.deepEqual(op('circular'), [rondas(5, () => true), f5, rondas(5, () => true, true), 5]);
  assert.deepEqual(op('repeticion'), [palabras('BANANA'), palabras('ABCDEF'), palabras('BANAMA'), palabras('BANCND')]);
  assert.deepEqual(op('combinaciones'), [grupos(9, 3), listas(9, 3, false), listas(9, 3, true), 27]);
  assert.deepEqual(op('restricciones'), [j5, listas(4, 4, false), f5, 12]);
  assert.equal(f5 - j5, 72, 'separados, en Mira y en la regla');
});

test('cada misión tiene solución, no se cumple de entrada y es la que dice su «bien»', () => {
  const casos = { principios: 1, variaciones: 1, circular: 4, repeticion: 1, combinaciones: 1, restricciones: 1 };
  for (const it of def.ideas) {
    const cs = it.juega.controles, valores = c => (c.opciones ? c.opciones.map(o => o.valor) : hasta((c.max - c.min) / c.paso + 1).map(k => c.min + k * c.paso));
    let todos = [{}]; for (const c of cs) todos = todos.flatMap(x => valores(c).map(y => ({ ...x, [c.id]: y })));
    const inicio = Object.fromEntries(cs.map(c => [c.id, c.inicio]));
    assert.ok(!it.juega.mision.logrado(inicio, []), it.id);
    assert.equal(todos.filter(x => it.juega.mision.logrado(x, [])).length, casos[it.id], it.id);
  }
  assert.equal(plano(idea('repeticion').juega.lectura({ a: 2, l: 2, num: 'si' })), 'Con número: 24 órdenes de las fichas');
  assert.equal(plano(idea('repeticion').juega.lectura({ a: 2, l: 2, num: 'no' })), `Sin número: ${palabras('AALL')} palabras distintas`);
});

test('los ejemplos: 15 por idea, y las letras de las respuestas se reparten', () => {
  for (const it of def.ideas) {
    assert.deepEqual([1, 2, 3].map(k => it.ejemplos.filter(e => e.nivel === k).length), [5, 5, 5], it.id);
    assert.equal(new Set(it.ejemplos.slice(10).map(e => e.respuesta[0].negrita)).size, 5, it.id);
  }
});

test('«En el mundo»: los conteos', () => {
  assert.equal(palabras('ceiiinosssttuu'), 605404800);
  assert.equal(listas(4, 3, true), 64); assert.equal(listas(4, 3, true, x => x.includes(0)), 37);
  assert.equal(12 * grupos(4, 2), 72); assert.equal(16 * grupos(3, 2), 48);
});

test('los casos guardados en «El menú» siguen valiendo: mismos controles y una bandeja por menú', () => {
  const m = def.laboratorio.find(x => x.id === 'menu');
  assert.deepEqual(m.controles.map(c => [c.id, c.min, c.max]), [['e', 1, 4], ['s', 1, 4]]);
  assert.equal(m.dibujo({ e: 3, s: 4 }).datos.entradas.length * m.dibujo({ e: 3, s: 4 }).datos.segundos.length, 12);
});

// ---------- Auditoría (23 dic 2026): cada corrección con su prueba (rutinas/auditoria/aritmetica.analisis-combinatorio.md) ----------
const liso = x => (x == null ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(liso).join('') : x.frac ? `${liso(x.frac[0])}/${liso(x.frac[1])}` : x.sub ? liso(x.sub[0]) + liso(x.sub[1]) : x.sup ? liso(x.sup[0]) + liso(x.sup[1]) : x.negrita ? liso(x.negrita) : 't' in x ? liso(x.t) : x.linea ? liso(x.linea) : '');
const ideaA = id => def.ideas.find(i => i.id === id);
const ejA = (id, titulo) => ideaA(id).ejemplos.find(e => e.titulo === titulo);

test('auditoría: la fórmula n! ÷ (n − r)! de la regla de variaciones se ve antes, en Mira, con el mismo caso (6, 3)', () => {
  const i = ideaA('variaciones'), ultimo = i.mira.pasos[i.mira.pasos.length - 1];
  assert.match(liso(ultimo.ecuacion), /6 · 5 · 4 = 6!\/3! = 120/);
  assert.match(liso(i.regla.ecuacion), /6 · 5 · 4 = 120/);
  assert.ok(i.mira.pasos.length <= 7);
});

test('auditoría: la regla de los principios no se lee como «todas las etapas tienen la misma cantidad»', () => {
  assert.doesNotMatch(ideaA('principios').regla.texto, /cada etapa ofrece la misma cantidad/);
  assert.match(ideaA('principios').regla.texto, /no cambia cuántas opciones tiene la siguiente/);
});

test('auditoría: los Datos no traen el paso hecho («en 12 las dos van juntas», n! ÷ (n − 1)! = n)', () => {
  const a = ejA('restricciones', 'Dos que no van juntos'), b = ejA('circular', 'Llega una persona más');
  assert.ok(!a.datos.some(d => /\b12\b|\b24\b/.test(liso(d))), 'el ejemplo calcula 24 y 12 en su resuelto');
  assert.match(a.solucion.map(p => liso(p.ecuacion)).join(' '), /4! = 24.*3! · 2 = 12.*24 − 12 = 12/);
  assert.ok(!b.datos.some(d => /n! ÷ \(n − 1\)! = n/.test(liso(d))));
});

test('auditoría y lector: una letra, un color en la regla de la ronda; el dibujo de Lee trae a los cuatro; nadie sin nombre', () => {
  const colores = new Set(); (function ir(x) { if (Array.isArray(x)) x.forEach(ir); else if (x && typeof x === 'object') { if (x.t === 'n' && x.v) colores.add(x.v); Object.values(x).forEach(ir); } })(ideaA('circular').regla.ecuacion);
  assert.deepEqual([...colores], ['c-o']);
  const lee = ideaA('restricciones').lee.tarjetas.find(t => t.dibujo);
  assert.equal(lee.dibujo.datos.personas.length, 4);
  assert.match(ideaA('restricciones').predice.datos.join(' '), /Ceci, Dani y Eli/);
  assert.match(ejA('circular', 'La silla de la abuela').datos.join(' '), /A es la abuela/);
});

test('auditoría y lector: «En el mundo» sin donantes menores de edad ni «factor» tocable; la fuente del codón nombra sus tres páginas', () => {
  const m = ideaA('principios').mundo;
  assert.doesNotMatch(liso(m.pregunta.texto), /donante/);
  assert.doesNotMatch(liso(m.parrafos), /factor/);
  assert.match(ideaA('restricciones').mundo.fuente, /«Codón», «ARN» y «Aminoácido»/);
});

test('lector: la voz de Mira no cuenta lo que todavía no se ve, y la tarjeta del asiento vacío tiene una sola lectura', () => {
  assert.doesNotMatch(ideaA('repeticion').mira.voz, /Seis filas/);
  assert.doesNotMatch(ideaA('circular').mira.voz, /Cinco dibujos/);
  assert.doesNotMatch(ideaA('combinaciones').mira.voz, /Seis órdenes/);
  const e = ejA('circular', 'Un asiento vacío');
  assert.doesNotMatch(e.enunciado, /contando dónde cae/);
  assert.equal(e.datos.length, 1);
});
