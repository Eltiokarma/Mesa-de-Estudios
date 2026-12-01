// Pruebas propias de «Plan de redacción» (además del validador común de contenido/teoria/teoria.test.js). Miran las
// cinco ideas, rehechas por el contrato en la etapa 10 (1 dic; docs/etapa10/propuesta-verbal.md). Salen de las reglas
// que dejaron las auditorías de verbal (rutinas/auditoria/) y de las lecciones de docs/metodo/unidad/etapa-delegada.md:
//   R1. El glosario se lee antes de jugar: los ejemplos de los términos que estrena una idea no traen la respuesta de su
//       predicción ni copian una oración de sus figuras.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea, y en
//       «Así se resuelve» cada letra va cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, y el mismo soporte abre el juego.
//   R9. Solo la paleta de lectura (i, o, f): sin verde ni carmín.
//   M7. Antes de responder, ninguna figura trae marcas ni colores.
//   Verbal: la correcta no es la más larga ni la más corta (un empate no delata), ni está escrita dentro de otra; dos
//   incorrectas no comparten código; una sola combinación del juego cumple su misión; «Ahora tú» no repite un texto.
//   Plan de redacción: cada orden que se muestra usa todos los números de su hoja una vez; un juez aparte, que lee las
//   oraciones tal como se ven (sin las funciones de la unidad), confirma la que abre, el «por eso» pegado a su causa y el
//   «en suma» al final.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./plan-de-redaccion.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const norm = s => plano(s).toLowerCase().replace(/[.,;:¿?¡!«»"()–]/g, ' ').replace(/\s+/g, ' ').trim();
const SEMILLAS = 60;
const svg = (pieza, d) => Kit.piezas[pieza].dibujar(d.datos, d.estado || {});
const IDEAS = def.ideas;
const porIdea = Glosario.porIdea(def);
const IDS = ['abre-y-retoma', 'tiempo-y-causa', 'analizar-comparar', 'cierre', 'descartar-ordenes'];
const oracionesDe = d => (d.hojas || []).flatMap(h => h.oraciones || []);
const textoFig = d => oracionesDe(d).map(o => o.t).join(' ') + ' ' + (d.alternativas || []).map(a => a.t).join(' ');
const esOrden = t => /^\d( – \d)+$/.test(t);

function figuras(idea) {
  const out = [], j = idea.juega;
  for (const t of idea.lee.tarjetas) if (t.dibujo) out.push({ q: 'lee', pieza: t.pieza, d: t.dibujo, antes: true });
  for (const v of Teoria.grilla(j.controles)) out.push({ q: `juega ${JSON.stringify(v)}`, pieza: idea.pieza, d: j.dibujo(v) });
  out.push({ q: 'predice', pieza: idea.pieza, d: idea.predice.dibujo, antes: true }, { q: 'revelar', pieza: idea.pieza, d: idea.predice.revelar });
  idea.mira.pasos.forEach((p, k) => out.push({ q: `mira ${k + 1}`, pieza: idea.pieza, d: { datos: idea.mira.datos, estado: p.estado } }));
  for (let s = 0; s < 12; s++) {
    const R = idea.resuelve.generar(s);
    out.push({ q: `resuelve ${s}`, pieza: idea.resuelve.pieza, d: R.dibujo, antes: true });
    for (const p of R.pasos) if (p.dibujo) out.push({ q: `resuelve ${s} paso`, pieza: idea.resuelve.pieza, d: p.dibujo });
    const A = idea.ahoraTu.generar(s);
    out.push({ q: `ahora tú ${s}`, pieza: idea.ahoraTu.pieza, d: A.dibujo, antes: true }, { q: `ahora tú ${s} solución`, pieza: idea.ahoraTu.pieza, d: A.solucion.dibujo });
  }
  idea.ejemplos.forEach((e, k) => out.push({ q: `ejemplo ${k + 1}`, pieza: e.figura.pieza, d: e.figura, antes: true }));
  return out;
}
function preguntas(idea) {
  const out = [], ps = idea.predice;
  const ops = o => ({ t: o.texto, ok: !!o.correcta, error: o.error, siFuera: o.siFuera });
  out.push({ q: 'predice', ops: ps.opciones.map(ops), codigos: true, texto: textoFig(ps.dibujo.datos), datos: ps.dibujo.datos });
  out.push({ q: 'mundo', ops: idea.mundo.pregunta.opciones.map(ops), codigos: true });
  const vistos = new Set();
  for (let s = 0; s < SEMILLAS; s++) {
    const A = idea.ahoraTu.generar(s), k = plano(A.pregunta) + JSON.stringify(A.dibujo.datos);
    if (vistos.has(k)) continue; vistos.add(k);
    out.push({ q: `ahora tú ${s}`, texto: textoFig(A.dibujo.datos), datos: A.dibujo.datos, ops: A.opciones.map(ops), codigos: true });
  }
  const vr = new Set();
  for (let s = 0; s < 12; s++) {
    const R = idea.resuelve.generar(s), d = R.dibujo.datos;
    if (vr.has(R.enunciado)) continue; vr.add(R.enunciado);
    const L = plano(R.respuesta)[0];
    out.push({ q: `resuelve ${s}`, texto: textoFig(d), datos: d, L, ops: d.alternativas.map(a => ({ t: a.t, ok: a.id === L })), examen: true, resuelve: true });
  }
  idea.ejemplos.forEach((e, k) => {
    const d = e.figura.datos;
    if ((d.alternativas || []).length) {
      const L = plano(e.respuesta)[0];
      out.push({ q: `ejemplo ${k + 1}`, texto: textoFig(d), datos: d, L, ops: d.alternativas.map(a => ({ t: a.t, ok: a.id === L })), examen: true, nivel: e.nivel });
    }
  });
  return out;
}

test('la unidad tiene las cinco ideas en orden, y cada término del glosario trae tres ejemplos', () => {
  assert.deepEqual(IDEAS.map(i => i.id), IDS);
  for (const g of def.glosario) assert.ok((g.ejemplos || []).length >= 3 && g.simple, `«${g.termino}»: simple y tres ejemplos`);
  assert.deepEqual(porIdea.map(l => l.length), [3, 3, 2, 2, 2], 'cada idea estrena sus términos');
  for (const i of IDEAS) {
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu'], i.id);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('con calidad 2 (simulada), el validador no encuentra nada (200 semillas) y la unidad no agrega excepciones', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

for (const idea of IDEAS) {
  const k = IDEAS.indexOf(idea) + 1, figs = figuras(idea), pre = preguntas(idea);

  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura (turquesa, naranja, violeta); sin verde ni carmín`, () => {
    assert.ok(figs.length > 30, 'la prueba no corre en vacío');
    for (const f of figs) for (const [, c] of svg(f.pieza, f.d).matchAll(/var\(--c-([a-z])\)/g)) assert.ok(['i', 'o', 'f'].includes(c), `${f.q}: color ${c}`);
    const textos = JSON.stringify([idea.juega.leyenda, Teoria.grilla(idea.juega.controles).map(v => idea.juega.lectura(v)), idea.mira.pasos.map(p => p.ecuacion), idea.regla.ecuacion,
      idea.ejemplos.map(e => [e.solucion, e.respuesta]), [...Array(12).keys()].map(s => idea.resuelve.generar(s)), [...Array(12).keys()].map(s => idea.ahoraTu.generar(s).solucion)]);
    assert.ok(!/"c-[dh]"/.test(textos), 'sin verde (c-d) ni carmín (c-h) en los textos de la idea');
  });

  test(`idea ${k} · M7: antes de responder, ninguna figura trae marcas ni colores; Predice sin Datos`, () => {
    for (const f of figs.filter(x => x.antes)) {
      const s = svg(f.pieza, f.d);
      assert.ok(!/var\(--c-[a-z]\)/.test(s), `${f.q}: la figura ya trae un color`);
      assert.ok(!/class="rv-(marca|tacha|trozo rv-sub)/.test(s), `${f.q}: la figura ya trae una marca`);
    }
    assert.ok(!idea.predice.datos || !idea.predice.datos.length, 'Predice sin datos');
  });

  test(`idea ${k} · R5: la primera tarjeta de «Lee» muestra el texto en su soporte, y el mismo soporte abre el juego`, () => {
    const t = idea.lee.tarjetas[0], d = t.dibujo.datos;
    assert.equal(t.pieza, 'rv-soporte');
    if (d.soporte !== 'simulacro') assert.ok(d.lugar && d.hojas.every(h => h.de && h.para), 'lugar, quién escribe y para quién');
    const abre = idea.juega.dibujo(Teoria.inicio(idea.juega)).datos, sinToques = x => Object.fromEntries(Object.entries(x).filter(([c]) => c !== 'toques'));
    assert.deepEqual(sinToques(abre), d, 'el juego abre con el mismo soporte que «Lee»');
  });

  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
    const j = idea.juega, ini = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(ini));
    const ok = Teoria.grilla(j.controles).filter(v => j.mision.logrado(v));
    assert.equal(ok.length, 1, `${ok.length} combinaciones cumplen la misión`);
    for (const v of Teoria.grilla(j.controles)) assert.ok(!/undefined|NaN|object/.test(plano(j.lectura(v))), plano(j.lectura(v)));
  });

  test(`idea ${k} · verbal: la correcta no es la más larga, ni la más corta, ni está escrita dentro de otra`, () => {
    assert.ok(pre.length >= 15, `pocas preguntas (${pre.length})`);
    for (const p of pre) {
      const c = p.ops.filter(o => o.ok);
      assert.equal(c.length, 1, `${p.q}: ${c.length} correctas marcadas`);
      const l = p.ops.map(o => o.t.length), cl = c[0].t.length, max = Math.max(...l), min = Math.min(...l);
      assert.ok(!(cl === max && l.filter(x => x === max).length === 1), `${p.q}: «${c[0].t}» es la más larga; ${l}`);
      assert.ok(!(cl === min && l.filter(x => x === min).length === 1), `${p.q}: «${c[0].t}» es la más corta; ${l}`);
      const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const dentro = (a, b) => new RegExp(`(^|\\s)${esc(a)}(\\s|$)`, 'i').test(b);
      assert.ok(!p.ops.some(o => o !== c[0] && (dentro(c[0].t, o.t) || dentro(o.t, c[0].t))), `${p.q}: «${c[0].t}» y otra se contienen`);
    }
  });

  test(`idea ${k} · cada orden que se muestra usa los números de su hoja una vez, y no se repite`, () => {
    for (const p of pre.filter(x => x.datos)) {
      const nums = oracionesDe(p.datos).map(o => o.num).sort().join();
      const ords = p.ops.map(o => o.t).filter(esOrden);
      assert.equal(new Set(ords).size, ords.length, `${p.q}: órdenes repetidos`);
      for (const t of ords) assert.equal(t.split(' – ').sort().join(), nums, `${p.q}: «${t}» no calza con la hoja (${nums})`);
    }
  });

  test(`idea ${k} · dos incorrectas de una predicción o de un «Ahora tú» no comparten código, y todos están registrados`, () => {
    for (const p of pre.filter(x => x.codigos)) {
      const cs = p.ops.filter(o => !o.ok).map(o => o.error);
      assert.equal(new Set(cs).size, cs.length, `${p.q}: ${cs}`);
      for (const c of cs) assert.ok(codigos[c], `${p.q}: ${c} no está en codigos.json`);
    }
  });

  test(`idea ${k} · R2: en el nivel 3, la respuesta nombra su alternativa y cada letra va una vez`, () => {
    const n3 = pre.filter(p => p.examen && p.nivel === 3);
    assert.equal(n3.length, 5);
    assert.deepEqual(n3.map(p => p.L).sort().join(''), 'ABCDE');
    for (const p of pre.filter(x => x.examen)) assert.ok('ABCDE'.includes(p.L), `${p.q}: la respuesta empieza por su letra`);
  });

  test(`idea ${k} · «Ahora tú» no repite un texto de la predicción, de «Así se resuelve» ni de los ejemplos, y tiene voz propia`, () => {
    const ors = new Set(figs.filter(f => !/^ahora/.test(f.q)).flatMap(f => oracionesDe(f.d.datos).map(o => norm(o.t))));
    for (const p of pre.filter(x => /^ahora/.test(x.q))) for (const o of oracionesDe(p.datos).map(x => norm(x.t)))
      assert.ok(!ors.has(o), `${p.q}: la oración «${o}» ya está en otra figura de la idea`);
    assert.ok(idea.ahoraTu.voz, 'voz propia');
  });

  test(`idea ${k} · R1: el glosario que estrena la idea no trae la respuesta de la predicción ni copia una oración de sus figuras`, () => {
    const ok = norm(idea.predice.opciones.find(o => o.correcta).texto);
    const oraciones = [...new Set(figs.flatMap(f => oracionesDe(f.d.datos).map(o => norm(o.t))))];
    const cinco = new Set(oraciones.flatMap(o => { const w = o.split(' '); return w.slice(4).map((_, i) => w.slice(i, i + 5).join(' ')); }));
    for (const e of porIdea[k - 1]) for (const ej of [e.simple, ...(e.ejemplos || [])]) {
      const t = norm(ej), w = t.split(' ');
      assert.ok(!t.includes(ok), `«${e.termino}»: «${ej}» trae la respuesta de la predicción`);
      for (let i = 0; i + 5 <= w.length; i++) assert.ok(!cinco.has(w.slice(i, i + 5).join(' ')), `«${e.termino}»: «${ej}» copia una oración de la idea`);
    }
  });
}

test('en «Así se resuelve» cada letra va cuatro veces en las 20 hojas', () => {
  const letras = {};
  for (const idea of IDEAS) for (const p of preguntas(idea)) if (p.resuelve) letras[p.L] = (letras[p.L] || 0) + 1;
  assert.deepEqual(Object.values(letras).sort(), [4, 4, 4, 4, 4], JSON.stringify(letras));
});

// Juez aparte: lee las oraciones como se ven en la hoja (sin las funciones de la unidad). Una oración que empieza con un
// posesivo, un demostrativo, un conector, un marcador de tiempo o «ambas» retoma algo: nunca abre la respuesta. Un
// «Por eso» va después de otra oración, y «En suma», «En resumen» o «Por todo» cierran.
const RETOMA = /^(Su|Sus|Ese|Esa|Esos|Esas|Este|Esta|Estos|Estas|Allí|Así|Por eso|Por todo|Por último|En suma|En resumen|Luego|Después|Al final|Además|Ambas|Ambos|Los dos|Las dos|Desde entonces|Con ella|Con ellas|En él|En ella|De él|Hoy|Ahora)\b/;
const cierran = t => /^(En suma|En resumen|Por todo)/.test(t);
test('juez aparte: ninguna respuesta abre con una oración que retoma, y «en suma» cierra', () => {
  let n = 0;
  const revisar = (q, d, orden) => {
    const ors = Object.fromEntries(oracionesDe(d).map(o => [o.num, o.t])), seq = orden.split(' – ').map(x => ors[x]);
    assert.ok(!RETOMA.test(seq[0]), `${q}: abre «${seq[0]}», que retoma algo`);
    seq.forEach((t, i) => { if (cierran(t)) assert.equal(i, seq.length - 1, `${q}: «${t}» no cierra`); });
    n++;
  };
  for (const idea of IDEAS) for (const p of preguntas(idea)) {
    const c = p.ops.find(o => o.ok);
    if (p.datos && esOrden(c.t)) revisar(`${idea.id} ${p.q}`, p.datos, c.t);
  }
  for (const idea of IDEAS) idea.ejemplos.forEach((e, k) => {
    const r = plano(e.respuesta).replace(/^[A-E]: /, '').replace(/[«»]/g, '');
    if (esOrden(r)) revisar(`${idea.id} ejemplo ${k + 1}`, e.figura.datos, r);
  });
  assert.ok(n > 80, `pocas respuestas revisadas (${n})`);
});

test('ninguna palabra de dos lecturas para un alumno peruano', () => {
  const MALOS = /\b(caliente|calientes|vivo|viva|fresco|fresca|frescos|frescas|bravo|brava|rico|rica|jalar|jaló|palta|piña|prendido|despierto)\b/i;
  const todo = JSON.stringify(IDEAS.map(i => [i.lee, i.predice.opciones, i.mundo, i.ejemplos.map(e => [e.enunciado, e.figura.datos]),
    [...Array(12).keys()].map(s => [i.ahoraTu.generar(s).opciones, i.ahoraTu.generar(s).dibujo.datos, i.resuelve.generar(s).dibujo.datos])]).concat(def.glosario));
  const m = todo.match(MALOS);
  assert.ok(!m, `aparece «${m && m[0]}»`);
});

test('las oraciones en trozos dicen lo mismo que su texto entero (el texto alternativo)', () => {
  let n = 0;
  for (const idea of IDEAS) for (const f of figuras(idea)) for (const o of oracionesDe(f.d.datos)) if (o.frags) {
    n++;
    const junto = o.frags.map(x => x.t).join(' ').replace(/ ([.,;:!?)»])/g, '$1');
    assert.equal(junto, o.t, `«${o.t}»`);
  }
  assert.ok(n > 300, `pocas oraciones (${n})`);
});

const TODO = () => JSON.stringify(IDEAS.map(i => [i.titulo, i.pregunta, i.actividad, i.lee, i.juega.consigna, i.juega.mision, i.juega.leyenda, i.juega.controles,
  i.predice, i.mira.pasos, i.regla, i.mundo, i.ejemplos.map(e => [e.enunciado, e.datos, e.figura.datos, e.solucion, e.respuesta]),
  [...Array(12).keys()].map(s => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]).concat(def.glosario, def.historia, def.laboratorio.map(m => m.invitaciones)));

test('límites con la rama: ni «pista» ni «contexto», ni «conclusión» ni «síntesis» ni «secuencia», ni Ilave; no se elimina nada', () => {
  const t = TODO();
  for (const r of [/\bpistas?\b/i, /\bcontextos?\b/i, /conclusi/i, /síntesis/i, /\bsecuencias?\b/i, /Ilave/, /\belimina/i, /redundan/i, /impertinen/i]) assert.ok(!r.test(t), `aparece ${r}`);
});

test('cada incorrecta de «Ahora tú», de las predicciones y de «En el mundo» empieza por lo que el alumno hizo bien', () => {
  const mal = [];
  for (const i of IDEAS) for (const p of preguntas(i).filter(x => x.codigos)) for (const o of p.ops.filter(x => !x.ok))
    if (!/(^|[^a-záéíóúñ])(bien|cierto|sí|acertaste)([^a-záéíóúñ]|$)/i.test(o.siFuera.split(/[;:]/)[0])) mal.push(`${i.id} ${p.q}: «${o.siFuera}»`);
  assert.deepEqual([...new Set(mal)], []);
});

test('Mira no muestra letras de alternativas (la app baraja las opciones de Predice)', () => {
  for (const i of IDEAS) assert.ok(!(i.mira.datos.alternativas || []).length, `${i.id}: Mira trae letras`);
});

test('los cuatro primeros «Ahora tú» no piden la misma respuesta que su «Así se resuelve»', () => {
  for (const i of IDEAS) for (let s = 0; s < 4; s++) {
    const A = i.ahoraTu.generar(s), R = i.resuelve.generar(s);
    const a = A.opciones.find(o => o.correcta).texto, r = plano(R.respuesta).replace(/^[A-E]: /, '');
    assert.notEqual(a, r, `${i.id} semilla ${s}: las dos piden «${a}»`);
  }
});

// Lector en frío (1 dic): el recuadro era idéntico en todas las tarjetas. Ahora la línea de cómo se escribe un orden va
// solo donde la respuesta es un orden; las demás líneas son las de la idea (decidido por la sesión; Gerson revisa).
test('en cada idea, el recuadro «Datos» trae las líneas de la idea, y la del orden solo si se pide un orden', () => {
  for (const idea of IDEAS) {
    const formas = new Set(), lineas = new Set();
    const mira = (datos, esOrd) => {
      formas.add(JSON.stringify(datos)); datos.forEach(l => lineas.add(l));
      assert.equal(datos.some(l => /^Un orden se escribe/.test(l)), esOrd, `${idea.id}: ${datos.join(' | ')}`);
    };
    for (const e of idea.ejemplos) mira(e.datos, esOrden(plano(e.respuesta).replace(/^[A-E]⁠?: /, '').replace(/[«»]/g, '')));
    for (let s = 0; s < 12; s++) {
      const A = idea.ahoraTu.generar(s);
      mira(A.datos, esOrden(A.opciones.find(o => o.correcta).texto));
      mira(idea.resuelve.generar(s).datos, true);
    }
    assert.ok(lineas.size <= 5, `${idea.id}: ${lineas.size} líneas distintas`);
  }
});

test('el juego de ordenar: arrastrar una oración a otro renglón la deja ahí y no cambia el orden de las demás', () => {
  for (const idea of IDEAS.slice(0, 4)) {
    const j = idea.juega, P = Kit.piezas['rv-soporte'];
    for (const v of Teoria.grilla(j.controles).slice(0, 24)) {
      const d = j.dibujo(v).datos, nums = oracionesDe(d).map(o => o.num);
      for (const a of j.arrastres) {
        const L = a.id.split('-')[1], destino = P.ancla(d, `s${nums[0]}`);
        const n = a.mover({ x: destino.x, y: destino.y }, Object.assign({}, v)).n;
        const despues = oracionesDe(j.dibujo({ n }).datos).map(o => o.num);
        assert.equal(despues[0], L, `${idea.id} ${JSON.stringify(v)}: la ${L} no quedó arriba`);
        assert.deepEqual(despues.filter(x => x !== L), nums.filter(x => x !== L), `${idea.id}: las demás cambiaron de orden`);
      }
    }
  }
});

// La correcta no es la «central»: la que menos difiere, lugar por lugar, de los demás órdenes (cada incorrecto cambia
// poco la correcta y se adivinaría sin leer el texto). Es la medida de nucleo/probar-generador.js, aquí sobre la teoría.
test('ningún orden correcto se adivina por ser el central entre las alternativas', () => {
  const dist = (a, b) => a.split(' – ').reduce((s, x, i) => s + (x !== b.split(' – ')[i] ? 1 : 0), 0);
  const mal = [];
  for (const idea of IDEAS) for (const p of preguntas(idea)) {
    const ops = p.ops.map(o => o.t), ok = p.ops.find(o => o.ok).t;
    if (!esOrden(ok)) continue;
    const sc = ops.map(a => ops.reduce((t, b) => t + dist(a, b), 0)), m = Math.min(...sc);
    if (sc.filter(v => v === m).length === 1 && ops[sc.indexOf(m)] === ok) mal.push(`${idea.id} ${p.q}`);
  }
  assert.deepEqual(mal, []);
});

// Auditoría (1 dic): además de no ser la central, la correcta no puede delatarse porque su primera oración es, sola, la que
// más alternativas abren (antes pasaba en 31 de 70 preguntas). Quedan fuera las predicciones, escritas a mano (la de la
// idea 5 enseña justo eso: dos órdenes empiezan bien).
test('la que abre no se adivina contando primeros números entre las alternativas', () => {
  let n = 0, delata = 0;
  for (const idea of IDEAS) for (const p of preguntas(idea)) {
    const ops = p.ops.map(o => o.t), ok = p.ops.find(o => o.ok).t;
    if (!esOrden(ok) || p.q === 'predice') continue;
    const f = {}, pri = a => a.split(' – ')[0];
    for (const a of ops) f[pri(a)] = (f[pri(a)] || 0) + 1;
    n++;
    if (Object.values(f).filter(v => v >= f[pri(ok)]).length === 1) delata++;
  }
  assert.ok(delata / n <= 0.12, `la que abre se delata en ${delata} de ${n}`);
});

// Auditoría (1 dic): hechos de «En el mundo» corregidos contra la fuente primaria, y un ejemplo con dos órdenes aceptables.
test('«En el mundo» y los textos corregidos en la auditoría', () => {
  const m1 = IDEAS[0].mundo, m5 = IDEAS[4].mundo, txt = x => plano(x.parrafos);
  // El DPD pone la sigla y su nombre entre paréntesis; la Ortografía admite los dos órdenes: no hay regla de «después».
  assert.ok(!/va después de su nombre/.test(m1.hecho), m1.hecho);
  assert.match(txt(m1), /sigla y después el nombre, o el nombre entero y después la sigla/);
  // Quid est liber (UCM): la primera palabra o sus primeras letras, en el ángulo inferior derecho.
  assert.match(txt(m5), /o sus primeras letras/);
  // «El tren a Cusco»: «Allí» podía retomar La Raya y el orden con las dos últimas cambiadas se leía bien.
  const tren = IDEAS[0].ejemplos.find(e => /El tren a Cusco/.test(plano(e.enunciado)));
  assert.ok(!oracionesDe(tren.figura.datos).some(o => /^Allí los pasajeros/.test(o.t)));
});

// Lector en frío (1 dic): las hojas de simulacro de los ejemplos repetían letra y orden entre ideas (siempre D, 3 – 1 – 5 –
// 2 – 4) y tres momentos tenían el mismo orden correcto (2 – 5 – 4 – 1 – 3): se adivinaba sin leer.
test('las hojas de simulacro no repiten el orden correcto, y los ejemplos del mismo lugar no repiten letra entre ideas', () => {
  const ordenes = [], porLugar = [];
  IDEAS.forEach(idea => {
    const n3 = idea.ejemplos.filter(e => e.nivel === 3 && (e.figura.datos.alternativas || []).length);
    n3.forEach((e, k) => {
      const [L, , o] = [plano(e.respuesta)[0], 0, plano(e.respuesta).replace(/^[A-E]⁠?: /, '')];
      (porLugar[k] = porLugar[k] || []).push(L);
      ordenes.push(`${idea.id} ejemplo: ${o}`);
    });
    const vr = new Set();
    for (let s = 0; s < 12; s++) {
      const R = idea.resuelve.generar(s);
      if (vr.has(R.enunciado)) continue; vr.add(R.enunciado);
      ordenes.push(`${idea.id} resuelve: ${plano(R.respuesta).replace(/^[A-E]⁠?: /, '')}`);
    }
  });
  const lee5 = IDEAS[4].lee.tarjetas.find(t => t.dibujo && (t.dibujo.datos.alternativas || []).length);
  ordenes.push(`lee: ${lee5.dibujo.datos.alternativas.find(a => a.id === 'C').t}`);
  const solo = ordenes.map(x => x.split(': ')[1]);
  const rep = solo.filter((o, i) => solo.indexOf(o) !== i);
  assert.deepEqual(rep, [], `órdenes repetidos: ${rep.join(', ')}`);
  for (const ls of porLugar) assert.equal(new Set(ls).size, ls.length, `letras repetidas en un mismo lugar: ${ls.join(' ')}`);
});
