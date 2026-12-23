// Pruebas propias de «Lectura en inglés» (además del validador común de contenido/teoria/teoria.test.js). Miran las
// cinco ideas, rehechas por el contrato en la etapa 19 (docs/etapa19/propuesta-verbal-ingles.md), con las reglas de las
// auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es textos-discontinuos.test.js):
//   R1. El glosario se lee antes de jugar: no trae la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y lo marcado con fondo; sin verde ni carmín.
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (un trozo que solo trae la lectura defendible de cada texto, escrita el 23 dic leyendo
//   cada texto con su pregunta; «^» pide que la alternativa empiece así y «=» que sea esa) confirma la respuesta de cada
//   ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta (en palabras y en letras), ni la que más o menos repite el texto, ni las
//   marcas de esta unidad (la que trae un número, la que niega, la que trae una palabra absoluta, la que trae «:» o «,»)
//   aciertan más que el azar más 10 puntos ni menos que el azar menos 10, en la unidad y por idea.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./lectura-en-ingles.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['palabras-que-enganan', 'palabras-pequenas', 'main-idea', 'stated-or-not', 'infer'];
const LETRAS = 'ABCDE';

// La clave: por texto (el título de su hoja; en un chat, su primera oración), lo que solo trae la lectura defendible.
// En el nivel 1, la lectura que se juzga es correcta si y solo si trae ese trozo.
const CLAVE = {
  // Idea 1: la palabra en su oración
  'I was so embarrassed today!': '=Avergonzada', // se cayó y todos la miraron
  'Bus notice': 'salida',
  'Room rules': 'alfombra',
  'Eye tests': 'hospital = hospital',
  'Park rules': 'multa',
  'I realized I left my keys at school, so I went back for them.': 'me di cuenta',
  'Science Week': '=Charla',
  'My family': '=Mamá y papá',
  'Bring a light bag for the trip.': '=Liviana',
  'My sister finished school last year.': '^Instituto',
  'Music Day': '=Grabar',
  'New sign': '=Darse cuenta', // «Did you notice …?»: es un verbo
  'Sports Day': 'mejor marca',
  'My neighbors': '=Amable',
  'School fair': '=Grandes',
  'Water for the town': '=Manantial',
  'Volleyball team': '=Éxito',
  'Mensaje de Diego': 'pelea con palabras',
  'Market stall': '=Tela',
  'Camping list': '=Fósforo',
  'My little brother pretended to be sick.': '=Fingió',
  'Shop sign': '=Vuelto',
  'Welcome note': '=Presentar',
  'Help at home': '=Soga',
  'We finished lunch, so I asked the waiter for the bill.': '=La cuenta',
  // Idea 2: las palabras pequeñas
  'My grandmother used to sell bread in the Juliaca market.': 'hoy ya no',
  'Water cut': 'no habrá agua',
  'Some players did not come to practice today.': 'faltaron algunos',
  'Fruit prices': '^Antes el kilo',
  'Chess club': '^Pocos alumnos',
  'Please never send your children to school with a fever.': '^Nunca manden',
  'I will study nursing in Puno next year.': '^El próximo año estudiará',
  'Shop hours': '=La librería no abre los domingos',
  'Field trip': '^Todos los alumnos necesitan',
  'My uncle used to ride his bike to work.': '^Su tío antes',
  'Rainy season': '^Unas cuantas aulas',
  'Health post': 'jueves siguiente',
  'Mensaje de Ruth': 'también en aimara',
  'Bakery': '^Hoy quedan pocos',
  'Exam rules': '^Durante el examen no se puede',
  'Mensaje de Tito': 'fuera de Puno', // «not all»: algunos no viven en Puno
  'Library notice': '^Este domingo no abrirá',
  'Mensaje de Yaneth': 'vinieron pocas',
  'Combi rules': '=Todos los pasajeros tienen que usar el cinturón',
  'Mensaje de Ronald': 'recordar siempre',
  'There is no bread at home, so please buy some on your way back.': '^No queda pan',
  'School trip': '^La mayoría irá',
  'We used to train on Saturdays.': '^Ya no entrenan',
  'Lost cat': '^Al gato no le gustan',
  'Vaccines': 'no se vacunaron el lunes',
  // Idea 3: main idea, title y purpose
  'Hi everyone! Our Saturday meeting has a new place: Room 4.': 'new meeting place',
  'Chess championship': 'sign up for the school chess',
  'The street lights on our block are not working.': 'ask the city',
  'Final match': 'to invite',
  'My dog Toby got lost on Saturday.': 'comes back',
  'Winter schedule': 'start and end later',
  'Library rules': 'has new rules',
  'I passed the university exam!': '=Luz passed the university exam',
  'Quiet, please': 'to be quiet',
  'I ride my bike to school every day.': 'fast and cheap',
  'Saturday fair': 'at low prices',
  'Volunteers wanted': 'on Saturdays and get a certificate',
  'Mensaje de Sonia': 'class visit',
  'Park meeting': 'has a new day',
  'Healthy break': 'eat better',
  'Grandmother\'s garden': 'shares it',
  'Recycling at school': 'recycles paper and plastic',
  'Mensaje de la profesora': 'english class in the computer room',
  'Lost jacket': 'get it back',
  'Mensaje de Fiorela': 'learned to use a computer',
  'New combi stop': 'less crowded',
  'Last Sunday my family went to Chucuito.': 'family sunday',
  'Blood donation': 'give blood',
  'Clean the shore': 'protect the fish',
  'My first job': 'taught her',
  // Idea 4: true, false o not stated
  'Town Museum': 'go in on mondays', // abre de martes a domingo: el lunes choca
  'Dance class': 'after school',
  'I lost my brown dog near the stadium.': 'is small',
  'Water tank': 'should not drink',
  'My hobby': 'from her aunt',
  'I can\'t go to the party on Saturday.': 'not be at the party',
  'Clean-up day': 'get gloves',
  'I started a new job at a bakery.': 'works in the morning',
  'Computer room': 'may eat', // la pregunta pide el false
  'My village': 'many families',
  'The road to Lampa is closed today because of the rain.': 'nobody can use',
  'Free vaccines': 'pay nothing',
  'Mensaje de Lizbeth': 'another school',
  'Gym rules': '^Certain shoes',
  'My grandfather': 'is no longer a fisherman', // «retired» no prueba que no pesque por gusto
  'Mensaje de Flor': 'next class',
  'Mensaje de Wendy': 'musical instrument',
  'Swimming pool': 'child of 8',
  'Lost and found': 'on the sports field',
  'My weekend': 'did not go out',
  'Practice starts at 4:00 today, not at 5:00.': 'one hour earlier',
  'Book exchange': 'once a month', // «the last Saturday of each month»
  'My hen laid six eggs this week.': 'share some of her eggs',
  'Bus timetable': 'only window 3 sells',
  'Science project': 'One cup stayed away from the light',
  // Idea 5: lo que el texto sugiere
  'Note from Mom': 'not be home at lunchtime',
  'I finished my homework at midnight.': 'sleepy',
  'Umbrellas': 'floor dry',
  'My sister': 'seventeen', // 15 + 2
  'The class photo is tomorrow.': 'wear the uniform',
  'Bakery hours': 'bakes bread twice a day',
  'Who has a ladder?': 'get his cat down',
  'Field trip list': 'mostly outdoors',
  'I am at the market.': 'buying things for a soup',
  'Library quiet zone': 'bother readers',
  'My mom bought me new football shoes.': 'bad condition',
  'Mensaje de Nelly': 'practice is after school',
  'Snack sale': 'need money',
  'Mensaje de Jorge': 'no electricity',
  'Exam day': 'nobody arriving at 7:45', // 7:45 es después de 7:30
  'Mensaje de Rubén': 'could not get into',
  'Mensaje de Brenda': 'did well',
  'Pollería sign': 'sold all its chicken',
  'Garden note': 'grew during',
  'Mensaje de Marco': 'very cold this morning',
  'The coach called my name for the final.': 'chose daniela to play',
  'Closed for repairs': 'another bathroom',
  'I have been waiting for the combi for forty minutes.': 'starts soon',
  'Our new teacher': 'talk with quechua speakers',
  'Lost wallet': 'acted honestly',
};
// El nombre del texto: el título de su hoja (en la hoja del simulacro, después de «lugar ·»); un chat no lleva título.
const firma = d => { const h = d.hojas[0]; return d.soporte === 'simulacro' ? h.titulo.split(' · ').slice(1).join(' · ') : (h.titulo || h.oraciones[0].t); };
const limpio = s => String(s).replace(/⁠/g, '').toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ').trim();
const tiene = (t, f) => {
  if (f[0] === '=') return limpio(t) === limpio(f.slice(1));
  if (f[0] === '^') return limpio(t).startsWith(limpio(f.slice(1)));
  return new RegExp(`(^|[^\\p{L}\\p{N}])${limpio(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(limpio(t));
};

// Todos los ejercicios, tal como los ve el alumno: idea, qué es, texto, alternativas y cuál es la buena.
function ejercicios() {
  const out = [];
  IDEAS.forEach((idea, k) => {
    const p = idea.predice;
    out.push({ k, que: 'predice', d: p.dibujo.datos, ops: p.opciones.map(o => o.texto), buena: p.opciones.findIndex(o => o.correcta) });
    idea.ejemplos.forEach((e, i) => {
      if (e.nivel === 1) { out.push({ k, que: `ejemplo ${i + 1}`, d: e.figura.datos, version: e.figura.datos.frase.t, si: plano(e.respuesta) === 'Sí' }); return; }
      out.push({ k, que: `ejemplo ${i + 1}`, d: e.figura.datos, ops: e.alternativas, buena: LETRAS.indexOf(plano(e.respuesta)[0]), nivel: e.nivel });
    });
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s), d = r.dibujo.datos; out.push({ k, que: `resuelve ${s}`, d, ops: d.alternativas.map(a => a.t), buena: LETRAS.indexOf(plano(r.respuesta)[0]), L: plano(r.respuesta)[0] }); }
    for (let s = 0; s < 12; s++) { const r = idea.ahoraTu.generar(s); out.push({ k, que: `ahora ${s}`, d: r.dibujo.datos, ops: r.opciones.map(o => o.texto), buena: r.opciones.findIndex(o => o.correcta) }); }
  });
  return out.map(x => Object.assign(x, { firma: firma(x.d) }));
}
const TODOS = ejercicios();
const textoDoc = d => d.hojas.flatMap(h => [h.titulo || '', ...h.oraciones.map(o => o.t)]).join(' ');

test('la unidad tiene las cinco ideas en orden, cada término del glosario trae tres ejemplos y cada idea estrena de 2 a 4', () => {
  assert.deepEqual(IDEAS.map(i => i.id), IDS);
  for (const e of def.glosario) assert.ok((e.ejemplos || []).length >= 3, e.termino);
  for (const [k, l] of Glosario.porIdea(def).entries()) assert.ok(l.length >= 2 && l.length <= 4, `idea ${k + 1}: ${l.length} términos`);
});

test('con calidad 2 (simulada), el validador no encuentra nada (200 semillas) y la unidad no agrega excepciones', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('juez aparte: en cada ejercicio, una sola alternativa trae lo que la clave pide, y es la que la unidad da por buena', () => {
  for (const x of TODOS) {
    const f = CLAVE[x.firma];
    assert.ok(f, `idea ${x.k + 1} ${x.que}: el juez no conoce «${x.firma}»`);
    if (x.version !== undefined) { assert.equal(tiene(x.version, f), x.si, `idea ${x.k + 1} ${x.que}: «${x.version}»`); continue; }
    const b = x.ops.flatMap((o, j) => (tiene(o, f) ? [j] : []));
    assert.deepEqual(b, [x.buena], `idea ${x.k + 1} ${x.que} «${x.firma}»: ${x.ops.join(' | ')}`);
  }
  // Ningún texto sale en dos ejercicios distintos (las semillas de «Ahora tú» y «Así se resuelve» se repiten).
  const usos = {};
  for (const x of TODOS) (usos[x.firma] = usos[x.firma] || new Set()).add(x.que.replace(/ \d+$/, ''));
  for (const [n, u] of Object.entries(usos)) assert.equal(u.size, 1, `«${n}» sale en ${[...u].join(' y ')}`);
  assert.equal(Object.keys(usos).length, Object.keys(CLAVE).length, 'la clave tiene textos que ya no salen');
});

test('la correcta nunca es la única palabra que otra alternativa contiene entera', () => {
  for (const x of TODOS.filter(y => y.ops)) {
    const b = limpio(x.ops[x.buena]);
    if (b.split(' ').length > 1) continue;
    for (const [j, o] of x.ops.entries()) if (j !== x.buena) assert.ok(!new RegExp(`(^| )${b}( |$)`).test(limpio(o)), `«${x.firma}»: «${b}» está dentro de «${o}»`);
  }
});

// Fugas de forma (auditorías de verbal): se mide en palabras y en letras, en la unidad y por idea. Las marcas cuentan en
// español (ideas 1 y 2) y en inglés (ideas 3 a 5).
test('fugas: la correcta no se adivina por su forma (entre azar − 10 y azar + 10 puntos, en la unidad y por idea)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero the an of to in on at and or is are for with it its'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const regla = (x, val, mayor) => { const v = x.ops.map(val), m = mayor ? Math.max(...v) : Math.min(...v), g = v.flatMap((y, j) => (y === m ? [j] : [])); return g.includes(x.buena) ? 1 / g.length : 0; };
  const grupo = (x, re) => { const g = x.ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; };
  const rep = x => { const t = new Set(norm(textoDoc(x.d))); return o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }; };
  const reglas = {
    'la más larga (palabras)': x => regla(x, Kit.palabras, true), 'la más corta (palabras)': x => regla(x, Kit.palabras, false),
    'la más larga (letras)': x => regla(x, o => o.length, true), 'la más corta (letras)': x => regla(x, o => o.length, false),
    'la que más repite el texto': x => regla(x, rep(x), true), 'la que menos repite el texto': x => regla(x, rep(x), false),
    'la que trae un número': x => grupo(x, /\d/),
    'la que niega': x => grupo(x, /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?|nunca|not|never|nobody|cannot|can't|don't|didn't)($|[^\p{L}])/iu),
    'la que trae una palabra absoluta': x => grupo(x, /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?|all|every\w*|always|never|nobody|only|any)($|[^\p{L}])/iu),
    'la que trae «:» o «,»': x => grupo(x, /[:,;]/),
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3, 4].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
    const azar = xs.reduce((a, x) => a + 1 / x.ops.length, 0) / xs.length;
    for (const [r, f] of Object.entries(reglas)) {
      const ac = xs.reduce((a, x) => a + f(x), 0) / xs.length;
      if (process.env.FUGAS) console.log(`FUGA ${nombre} | ${r} | ${(100 * ac).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
      assert.ok(ac <= azar + 0.1, `${nombre}: ${r} acierta ${(100 * ac).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %)`);
      assert.ok(ac >= azar - 0.1, `${nombre}: ${r} acierta solo ${(100 * ac).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %): descartarla ayuda sin leer`);
    }
  }
});

const figuras = idea => {
  const fs = [];
  const add = d => { if (d && (d.datos || d.estado)) fs.push(d); };
  add(idea.predice.dibujo); add(idea.predice.revelar); add(idea.regla.dibujo);
  idea.mira.pasos.forEach(p => fs.push({ datos: idea.mira.datos, estado: p.estado }));
  idea.ejemplos.forEach(e => add(e.figura));
  for (let s = 0; s < 6; s++) { const r = idea.resuelve.generar(s); add(r.dibujo); r.pasos.forEach(p => add(p.dibujo)); const a = idea.ahoraTu.generar(s); add(a.dibujo); }
  return fs;
};
const grillaDe = cs => cs.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]);
IDEAS.forEach((idea, k0) => {
  const k = k0 + 1;
  const ini = () => Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura; lo marcado, con fondo o en un trozo; sin verde ni carmín`, () => {
    const juego = grillaDe(idea.juega.controles).map(v => idea.juega.dibujo(v));
    for (const f of [...figuras(idea), ...juego]) {
      const e = f.estado || {};
      for (const c of Object.values(e.marcas || {})) assert.ok(['i', 'o', 'f'].includes(c), `marca ${c}`);
      const svg = Kit.piezas['rv-soporte'].dibujar(f.datos, e);
      assert.ok(!/var\(--c-(d|h)\)/.test(svg), 'verde o carmín en la figura');
    }
  });
  test(`idea ${k} · M7: antes de responder, ninguna figura trae marcas; Predice sin Datos`, () => {
    assert.ok(!idea.predice.datos);
    assert.deepEqual(Object.keys((idea.predice.dibujo.estado || {}).marcas || {}), []);
    idea.ejemplos.forEach(e => assert.deepEqual(Object.keys((e.figura.estado || {}).marcas || {}), [], e.titulo));
    for (let s = 0; s < 12; s++) assert.deepEqual(Object.keys((idea.ahoraTu.generar(s).dibujo.estado || {}).marcas || {}), []);
  });
  test(`idea ${k} · R5: la primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego`, () => {
    const t = idea.lee.tarjetas[0];
    assert.equal(t.pieza, 'rv-soporte');
    const j = idea.juega.dibujo(ini());
    assert.equal(firma(t.dibujo.datos), firma(j.datos));
    assert.equal(t.dibujo.datos.soporte, j.datos.soporte);
  });
  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
    assert.equal(grillaDe(idea.juega.controles).filter(v => idea.juega.mision.logrado(v)).length, 1);
    assert.equal(idea.juega.mision.logrado(ini()), false);
  });
  test(`idea ${k} · dos incorrectas de una predicción o de un «Ahora tú» no comparten código, y todos están registrados`, () => {
    const grupos = [idea.predice.opciones];
    for (let s = 0; s < 12; s++) grupos.push(idea.ahoraTu.generar(s).opciones);
    for (const ops of grupos) {
      const cods = ops.filter(o => !o.correcta).map(o => o.error);
      assert.equal(new Set(cods).size, cods.length, cods.join());
      for (const c of cods) assert.ok(codigos[c], `${c} no está en codigos.json`);
      for (const o of ops.filter(x => !x.correcta)) assert.ok(/^(Es cierto|Bien)/.test(o.siFuera), o.siFuera);
    }
  });
  test(`idea ${k} · R2: en el nivel 3, la respuesta nombra su alternativa y cada letra va una vez`, () => {
    const letras = idea.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]);
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E']);
    idea.ejemplos.filter(e => e.nivel !== 1).forEach(e => assert.match(plano(e.respuesta), /^[A-E]: /, e.titulo));
  });
  test(`idea ${k} · «Ahora tú» no repite un texto de la predicción, de «Así se resuelve», de los ejemplos ni del juego`, () => {
    const ahora = new Set(TODOS.filter(x => x.k === k0 && x.que.startsWith('ahora')).map(x => x.firma));
    const otros = TODOS.filter(x => x.k === k0 && !x.que.startsWith('ahora')).map(x => x.firma);
    otros.push(firma(idea.juega.dibujo(ini()).datos));
    for (const o of otros) assert.ok(!ahora.has(o), o);
  });
  test(`idea ${k} · los Datos son los mismos en toda la idea (más, si hace falta, una línea «Palabras:» sin la respuesta)`, () => {
    const d = idea.ejemplos[0].datos;
    assert.equal(d.length, 3);
    const igual = (x, quien, buena) => {
      assert.deepEqual(x.slice(0, 3), d, quien);
      assert.ok(x.length === 3 || (x.length === 4 && /^Palabras: .+ = .+\.$/.test(x[3])), quien);
      if (x[3] && buena) for (const par of x[3].slice(10, -1).split('; ')) assert.ok(!limpio(buena).includes(limpio(par.split(' = ')[1])), `${quien}: la glosa «${par}» trae la respuesta`);
    };
    idea.ejemplos.forEach(e => igual(e.datos, e.titulo, e.nivel > 1 ? e.alternativas[LETRAS.indexOf(plano(e.respuesta)[0])] : null));
    for (let s = 0; s < 4; s++) igual(idea.resuelve.generar(s).datos, `resuelve ${s}`);
    for (let s = 0; s < 6; s++) { const r = idea.ahoraTu.generar(s); igual(r.datos, `ahora ${s}`, r.opciones.find(o => o.correcta).texto); }
  });
});

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte las letras (20 hojas: cada una 4 veces)', () => {
  const pos = IDEAS.map(i => i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]));
  for (let j = 0; j < 5; j++) assert.equal(new Set(pos.map(p => p[j])).size, 5, `lugar ${j + 1}`);
  const cuenta = {};
  for (const x of TODOS.filter(x => x.que.startsWith('resuelve'))) cuenta[x.L] = (cuenta[x.L] || 0) + 1;
  assert.deepEqual(Object.keys(cuenta).sort(), [...LETRAS]);
  for (const L of LETRAS) assert.ok(cuenta[L] === 3 || cuenta[L] === 4 || cuenta[L] === 5, `${L}: ${cuenta[L]}`);
});

test('R1: el glosario no trae la respuesta de ninguna predicción', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['embarrassed', 'avergonzad', 'vendía pan', 'new meeting place', 'room 4', 'on mondays', 'lunchtime', 'at seven']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_», «^», «undefined», «NaN» ni «[object Object]», y sin dos «pero» en un «siFuera»', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
  assert.ok(!/undefined|NaN|\[object Object\]/.test(t));
  const sis = IDEAS.flatMap(i => [...i.predice.opciones, ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat()].filter(o => !o.correcta).map(o => o.siFuera));
  for (const s of sis) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(s), s);
});

test('el número de la pregunta del simulacro es el de su tarjeta, y «Ilave» no sale (se leería «llave»)', () => {
  const visible = JSON.stringify(IDEAS.map(i => [i.lee, i.predice, i.mira, i.regla, i.ejemplos,
    Array.from({ length: 6 }, (_, s) => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]), (k, v) => (typeof v === 'function' ? undefined : v));
  IDEAS.forEach((i, k0) => {
    const base = 5 * k0;
    i.ejemplos.forEach((e, k) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${base + k - 9} del simulacro`), `${i.id} ${k + 1}: ${e.enunciado}`); assert.equal(e.figura.datos.numero, base + k - 9); } });
  });
  assert.ok(!/Ilave/.test(visible));
});

test('ningún aviso público lleva el nombre de una persona (los nombres van en chats y cuadernos)', () => {
  for (const x of TODOS) if (!['mensaje', 'cuaderno'].includes(x.d.soporte) && x.d.soporte !== 'simulacro') assert.ok(!/(Sra?\.|señora|señor) [A-Z]/.test(textoDoc(x.d)), x.firma);
});

// La palabra por la que se pregunta en las ideas 1 y 2 va en negrita en el texto, y la pregunta de la idea 1 la nombra.
test('ideas 1 y 2: la palabra por la que se pregunta va en negrita en cada texto', () => {
  for (const x of TODOS.filter(y => y.k < 2)) {
    const h = x.d.hojas[0], neg = h.oraciones.flatMap(o => (o.frags || []).filter(f => f.negrita).map(f => f.t));
    assert.equal(neg.length, 1, `«${x.firma}»: ${neg.length} palabras en negrita`);
  }
});

// Las mesas: a lo sumo cinco; «stated-or-not» y «cuantificadores» conservan controles e invitaciones de las mesas viejas
// (lo guardado pasa con nucleo/avance.js, REHECHAS_E6 y mesaRetirada).
test('laboratorio: cinco mesas, los retos no están cumplidos al abrir y cada uno se puede cumplir', () => {
  assert.equal(def.laboratorio.length, 5);
  for (const m of def.laboratorio) {
    const ini = Teoria.inicio(m), grilla = grillaDe(m.controles);
    for (const i of m.invitaciones) {
      assert.equal(!!i.logrado(ini, []), false, `${m.id}: «${i.texto}» ya logrado al abrir`);
      assert.ok(grilla.some(v => i.logrado(v, grilla)), `${m.id}: «${i.texto}» no se puede cumplir`);
      for (const t of [i.texto, i.bien]) assert.ok(Kit.palabras(plano(t)) <= 16, plano(t));
    }
  }
  const st = def.laboratorio.find(m => m.id === 'stated-or-not');
  assert.deepEqual(st.controles.map(c => [c.id, c.opciones.map(o => o.valor)]), [['k', ['stated', 'false', 'notstated']], ['f', ['o1', 'o2', 'o3']]]);
  const cu = def.laboratorio.find(m => m.id === 'cuantificadores');
  assert.deepEqual(cu.controles.map(c => c.id), ['t', 'a']);
});

// 23 dic (cierre de la etapa 19): lo que encontraron el auditor (rutinas/auditoria/razonamiento-verbal.lectura-en-ingles.md)
// y el lector en frío (rutinas/frio/razonamiento-verbal.lectura-en-ingles.md). Cada prueba falla con la versión anterior.
const IDEA = id => IDEAS.find(i => i.id === id);
const opcionesTodas = () => IDEAS.flatMap(idea => {
  const out = [...idea.predice.opciones];
  for (let s = 0; s < 12; s++) out.push(...idea.ahoraTu.generar(s).opciones);
  return out;
});
test('auditoría: el comienzo del «siFuera» calza con su opción (RV36 en preguntas de true, RVA1 sin «las dos cosas están»)', () => {
  for (const o of opcionesTodas().filter(x => !x.correcta)) {
    assert.ok(!/las dos cosas están en el texto/.test(o.siFuera), o.siFuera);
    assert.ok(!/^Bien que no encontraste esa idea/.test(o.siFuera), o.siFuera);
    assert.ok(!/^Es cierto que eso dice el texto, pero es verdad/.test(o.siFuera), o.siFuera);
    assert.ok(!/^Es cierto que el texto nombra eso, pero el mensaje es para los miembros/.test(o.siFuera), o.siFuera);
  }
});
test('auditoría: inglés correcto y creíble en todo texto y opción (sin «a permission», «postulante» ni «the whole lake»)', () => {
  const visible = TODOS.map(x => [textoDoc(x.d), ...(x.ops || [])].join(' ')).join(' ');
  assert.ok(!/a permission (?!slip)/.test(visible), 'permission es incontable');
  assert.ok(!/postulante/i.test(TODOS.flatMap(x => x.k >= 2 ? x.ops || [] : []).join(' ')), 'español en una opción en inglés');
  assert.ok(!/saw the whole lake/.test(visible), 'desde un cerro no se ve el lago entero');
  assert.ok(!/young readers/.test(visible), 'el aviso no pide jóvenes');
  assert.ok(!/in the sports field/.test(visible));
});
test('auditoría: en idea 4, la correcta de una pregunta de true es lo que una oración dice, sin «Only» que el texto no decide', () => {
  const st = IDEA('stated-or-not');
  for (let s = 0; s < 12; s++) {
    const c = st.ahoraTu.generar(s).opciones.find(o => o.correcta).texto;
    assert.ok(!/^Only (those|neighbors)/.test(c) && !/got sunlight/.test(c), c);
  }
});
test('auditoría y lector: la respuesta de una pregunta de false dice «contradice», y la tarjeta del nivel 1 nombra lo que se pregunta', () => {
  const st = IDEA('stated-or-not'), cr = st.ejemplos.find(e => e.titulo === 'Computer room');
  assert.match(plano(cr.respuesta), /contradice/);
  const mi = IDEA('main-idea');
  assert.equal(mi.ejemplos.find(e => e.titulo === 'Final match').figura.datos.frase.etiqueta, 'Purpose');
  assert.equal(mi.ejemplos.find(e => e.titulo === 'Mensaje de Alexis').figura.datos.frase.etiqueta, 'Title');
  for (const e of IDEA('palabras-que-enganan').ejemplos.filter(x => x.nivel === 1)) assert.ok(!/^«/.test(e.figura.datos.frase.t), 'la pieza ya pone las comillas');
});
test('auditoría: el glosario no da la misión del juego de la idea 5 ni presenta como main idea la propuesta que cubre una oración', () => {
  const g = t => def.glosario.find(x => x.termino === t).ejemplos.join(' ');
  assert.ok(!/8:15/.test(g('infer')), 'la misión del juego de la idea 5');
  assert.ok(!/reading corner/.test(g('main idea')), 'la propuesta C del juego de la idea 3');
  assert.ok(!/No more chicken/.test(g('suggest')), 'la respuesta de una hoja de «Así se resuelve»');
});
test('lector: el juego de la idea 3 dice cuántas oraciones deja fuera, y el Mira de la idea 5 junta el par de la Regla', () => {
  const j = IDEA('main-idea').juega;
  for (const p of ['A', 'B', 'C', 'D']) { const t = plano(j.lectura({ p })); assert.ok(!/deja fuera \d/.test(t), t); }
  const inf = IDEA('infer'), regla = Object.keys(inf.regla.dibujo.estado.marcas).sort();
  for (const paso of inf.mira.pasos) for (const m of Object.keys(paso.estado.marcas)) assert.ok(regla.includes(m), `el Mira marca ${m}`);
});
test('lector: «retired» no basta para «does not fish anymore»; ninguna opción agrega «big» a la final', () => {
  const visible = opcionesTodas().map(o => o.texto).join(' ') + TODOS.flatMap(x => x.ops || []).join(' ');
  assert.ok(!/does not fish anymore/.test(visible));
  assert.ok(!/big final/.test(visible));
  assert.ok(!/staying with us every week/.test(visible), '«us» no tiene a quién referirse en una opción');
});

// 23 dic (segunda auditoría de la etapa 19, auditor independiente). Cada prueba falla con la versión anterior.
const VISIBLE2 = () => [...opcionesTodas().map(o => o.texto), ...TODOS.flatMap(x => x.ops || [])].join(' | ');
test('auditoría 2: la correcta no dice más que el texto (un baño, no varios; comprar para la sopa; el vaso, no la planta; sin «today»)', () => {
  const v = VISIBLE2();
  assert.ok(!/other bathrooms/.test(v), 'el aviso nombra un solo baño más: «the one on the first floor»');
  assert.ok(!/Gloria is going to make soup/.test(v), 'el mensaje no dice quién cocina');
  assert.ok(!/kept one plant/.test(v), 'el texto habla de vasos con frijoles, no de plantas');
  assert.ok(!/miss practice today/.test(v), '«today» no está en el mensaje, y faltar ya está dicho: no se infiere');
  assert.ok(!/honest with the wallet/.test(v), 'inglés: «acted honestly»');
});
test('auditoría 2: la main idea de «Volunteers wanted» cubre las tres oraciones, como dice su solución (no copia la primera)', () => {
  const e = IDEA('main-idea').ejemplos.find(x => x.titulo === 'Volunteers wanted');
  const buena = e.alternativas[LETRAS.indexOf(plano(e.respuesta)[0])];
  assert.match(plano(e.solucion[0].texto), /las tres oraciones/);
  assert.match(buena, /read to children/); assert.match(buena, /Saturdays/); assert.match(buena, /certificate/);
  assert.notEqual(limpio(e.figura.datos.hojas[0].oraciones[0].t).indexOf(limpio(buena)), 0, 'copiar el comienzo es la trampa RV4 de esta idea');
});
test('auditoría 2: en el juego de la idea 5, la conclusión que choca con una oración no se lee «va más lejos» (el reto de la mesa pide «la que choca»)', () => {
  const j = IDEA('infer').juega, mesa = def.laboratorio.find(m => m.id === 'infer');
  const reto = mesa.invitaciones.find(i => /choca/.test(i.texto));
  for (const c of ['A', 'B', 'C', 'D']) {
    const t = plano(j.lectura({ c }));
    assert.equal(/^Choca/.test(t), !!reto.logrado({ c }, []), `${c}: ${t}`);
  }
  assert.match(j.leyenda.map(l => l.t).join(' '), /choca/);
});
test('auditoría 2: el glosario no da la misión del juego de la idea 1, y dos «siFuera» no repiten ni exageran', () => {
  const fa = def.glosario.find(x => x.termino === 'falso amigo').ejemplos.join(' ');
  assert.ok(!/Actually/.test(fa), 'la misión del juego de la idea 1 es leer «Actually»');
  const cafe = IDEA('stated-or-not').predice.opciones.find(o => /café/.test(o.texto)).siFuera;
  assert.equal((cafe.match(/café/g) || []).length, 1, cafe);
  const bill = opcionesTodas().find(o => o.texto === 'Un billete').siFuera;
  assert.ok(!/suele significar/.test(bill), '«bill» no suele ser «billete»: también puede serlo');
});
test('auditoría 2: creíble (contrato, punto 10): un paseo escolar de 3.º no reparte a sus alumnos entre el bus y el tren', () => {
  const v = TODOS.map(x => [textoDoc(x.d), ...(x.ops || [])].join(' ')).join(' ');
  assert.ok(!/by train|en tren/.test(v));
});

// Casos guardados (segunda auditoría): las mesas `palabras` y `stated` de main (v0.2.0) salieron. Con todo valor que
// tenían sus controles (y con valores rotos), la mudanza de nucleo/avance.js deja el caso en una mesa que existe, con
// valores que esa mesa tiene, y la mesa lo dibuja y lo lee. Los controles viejos se copian aquí de main, a mano.
test('casos guardados: lo que se guardó en `palabras` y en `stated` cae en mesas que existen y dentro de sus controles', () => {
  const Avance = require('../../../nucleo/avance.js');
  const U = def.unidad;
  const VIEJAS = {
    palabras: { a: 'palabras-que-enganan', valores: [...['a', 'b', 'c', 'f'].map(k => ({ k })), {}, { k: 'zz' }, { k: 7 }] },
    stated: { a: 'stated-or-not', valores: [...['stated', 'false', 'notstated'].flatMap(k => ['o1', 'o2', 'o3'].map(f => ({ k, f }))), {}, { k: 'stated' }, { k: 'x', f: 'o9' }] },
  };
  let n = 0;
  for (const [de, { a, valores }] of Object.entries(VIEJAS)) {
    const mesa = def.laboratorio.find(m => m.id === a);
    assert.ok(mesa, `la mesa de destino ${a} existe`);
    assert.ok(!def.laboratorio.some(m => m.id === de), `${de} ya no es una mesa`);
    for (const v of valores) {
      const est = { teoria: { [U]: { lab: { mesa: de, logradas: { [de]: [0, 1, 2, 3] } } } }, coleccion: [{ id: 'x', unidad: U, mesa: de, nombre: 'mío', valores: Object.assign({}, v) }] };
      Avance.migrar(est);
      const c = est.coleccion[0];
      assert.equal(c.mesa, a, `${de} ${JSON.stringify(v)}`);
      assert.equal(est.teoria[U].lab.mesa, a);
      assert.deepEqual(Object.keys(c.valores).sort(), mesa.controles.map(k => k.id).sort());
      for (const k of mesa.controles) assert.ok(k.opciones.some(o => o.valor === c.valores[k.id]), `${a}.${k.id} = ${c.valores[k.id]} (de ${JSON.stringify(v)})`);
      assert.ok(plano(mesa.lectura(c.valores)).length > 0); assert.ok(mesa.dibujo(c.valores).datos);
      for (const k of (est.teoria[U].lab.logradas[a] || [])) assert.ok(mesa.invitaciones[k], `el reto ${k} existe en ${a}`);
      assert.equal(c.nombre, 'mío');
      const una = JSON.stringify(est.coleccion); Avance.migrar(est);
      assert.equal(JSON.stringify(est.coleccion), una, 'la segunda vez no cambia nada');
      n++;
    }
  }
  assert.equal(n, 7 + 12);
  // «Actually» sigue siendo «Actually» y «library», «library»: el caso muestra la misma palabra que guardó.
  const mud = k => { const est = { coleccion: [{ unidad: U, mesa: 'palabras', valores: { k } }] }; Avance.migrar(est); return est.coleccion[0].valores.k; };
  const pal = def.laboratorio.find(m => m.id === 'palabras-que-enganan').controles.find(c => c.id === 'k');
  assert.equal(pal.opciones.find(o => o.valor === mud('a')).texto, 'Actually');
  assert.equal(pal.opciones.find(o => o.valor === mud('b')).texto, 'library');
});
test('auditoría 2: la historia solo trae la fecha cotejada (2001, ficha del libro en archive.org) y su fuente es la que se abrió', () => {
  assert.match(def.historia.texto, /En 2001, el Consejo de Europa/);
  assert.deepEqual(def.historia.texto.match(/\b(1[5-9]|20)\d\d\b/g), ['2001'], 'ninguna otra fecha sin cotejar');
  assert.match(def.historia.fuente.url, /^https:\/\/archive\.org\/details\/commoneuropeanfr0000unse$/);
});
