// Pruebas propias de «Textos argumentativos, dialécticos y debate» (además del validador común de
// contenido/teoria/teoria.test.js). Miran las cuatro ideas, rehechas por el contrato en la etapa 18
// (docs/etapa18/propuesta-razonamiento-verbal.textos-argumentativos-y-dialecticos.md), con las reglas de las auditorías
// de verbal (el modelo es textos-discontinuos.test.js):
//   R1. El glosario se lee antes de jugar: no trae la respuesta de ninguna predicción.
//   R2. En el nivel 3 cada letra va una vez por idea y el mismo lugar no repite letra entre ideas; en «Así se resuelve»,
//       cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo.
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (un trozo que solo trae la lectura defendible de cada texto, escrita el 22 dic
//   leyendo cada texto con su pregunta; «^» pide que la alternativa empiece así y «=» que sea esa) confirma la respuesta
//   de cada ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta, ni la que más o menos repite el texto, ni las marcas propias de la unidad
//   aciertan más que el azar más 10 puntos ni menos que el azar menos 10, en la unidad y por idea.
//   Laboratorio: las tres mesas siguen con sus ids y sus retos (la etapa 18 no las toca).
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./textos-argumentativos-y-dialecticos.js');
require('../../../nucleo/kit/piezas/rv-soporte.js');
require('../../../nucleo/kit/piezas/rv-texto.js');
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['tesis-razones', 'objecion-y-respuesta', 'cuestion-y-posturas', 'tesis-antitesis-sintesis'];
const LETRAS = 'ABCDE';

// La clave: por texto (su nombre), lo que solo trae la lectura defendible. En el nivel 1, la respuesta que se juzga es
// correcta si y solo si trae ese trozo.
const CLAVE = {
  // Idea 1: la tesis y sus razones
  'Nota de los delegados de 5.º': 'abra hasta las cinco',
  'Carta al comedor': 'menos azúcar',
  'Nota del comité de deportes': 'se juegue en la mañana',
  'Pedido de la junta vecinal': 'perros rompen',
  'Carta del club de Ciencias': 'arreglen el microscopio',
  'Mensaje de la delegada': 'hojas del simulacro entre todos',
  'Propuesta para la feria de ciencias': 'auditorio',
  'Carta de los padres de primero': 'intemperie',
  'Opinión sobre los simulacros': 'un simulacro al mes',
  'Pedido de la tienda escolar': 'propia taza',
  'Carta del comité de la cancha': 'ovejas entran',
  'Carta sobre el recreo': 'con salida más tarde',
  'Opinión sobre la bicicleta': 'pasaje',
  'Mensaje de la comisión de fiesta': 'sea en el patio',
  'Carta de los artesanos': 'tenga techo',
  'Propuesta del profesor de música': 'escuchar a los demás',
  'Carta sobre la losa deportiva': 'reflectores en la losa',
  'Propuesta de la tutora': 'los calma al llegar',
  'Aviso del comité de reciclaje': 'venderlas',
  'Mensaje del delegado de la movilidad': 'últimos chicos',
  'Carta de la brigada de primeros auxilios': 'llenen el botiquín',
  'Cartel del club de ajedrez': 'paciente',
  'Carta del comité de aula': 'primera hora',
  'Nota de la biblioteca municipal': 'una semana',
  'Pedido de los pescadores': 'daña las redes',
  'Propuesta de 5.º C': 'sobrante de la kermés',
  // Idea 2: la objeción y su respuesta («Acepta» es la lectura de lo concedido)
  'El uniforme escolar': '^Reconoce',
  'La salida al museo': 'parte de la clase',
  'Las clases de quechua': 'vale la pena',
  'El agua del caño': '^Acepta',
  'El periódico mural': 'se leerá',
  'La banda escolar': '^Acepta',
  'El celular guardado': 'guardado hasta la salida',
  'Los trabajos en grupo': '^Admite',
  'Los juegos florales': 'participen también',
  'El almuerzo en el aula': '^Reconoce',
  'El Día del Maestro': 'escriba una carta',
  'La feria de ciencias': 'puede ganar',
  'El horario del comedor': '=Acepta que salen a las doce',
  'La radio escolar': 'cinco minutos de noticias',
  'El examen de recuperación': 'los hay',
  'Las loncheras': '^Mandar fruta',
  'Los exámenes orales': 'oral corto',
  'La feria de libros usados': 'a veces los libros',
  'El celular en el recreo': 'ofrecer juegos',
  'El horario de la biblioteca': '^Admite',
  'La hora de entrada': 'no cambie',
  'El bus escolar': '^Reconoce',
  'El hámster del aula': 'siga viviendo en el salón',
  'El buzo de Educación Física': 'en las mañanas',
  'Música para estudiar': 'ayuda a concentrarse',
  'La kermés del aniversario': 'se ganó poco',
  // Idea 3: dos autores, una cuestión
  'El huerto escolar': 'propio huerto',
  'La música en la formación': 'poner música',
  'Los asientos del bus': 'asiento fijo',
  'El huerto de la azotea': 'no conviene',
  'Las vacaciones útiles': 'se olvida',
  'El ajedrez en el recreo': 'enseña a pensar',
  'Las bancas del patio': 'poner bancas',
  'El concurso de danzas': 'una danza por aula',
  'El reciclaje de papel': 'se bota mucho papel',
  'La hora del almuerzo': 'adelantarse',
  'Los partidos del recreo': 'dividir la losa',
  'Las clases en días de helada': 'virtuales',
  'Los premios del concurso': 'diplomas',
  'La tienda escolar': 'comen demasiadas golosinas',
  'La calculadora en los exámenes': '=Si se permite la calculadora del celular en el examen',
  'La limpieza del aula': 'cuatro alumnos',
  'Las tareas del fin de semana': 'dejar tareas',
  'La feria del libro': 'en la biblioteca',
  'El recreo de primaria': 'necesitan correr',
  'El agua del recreo': 'poner un bebedero',
  'El día del deporte': 'debe ser un campeonato',
  'La lista de útiles': 'se compren juntos',
  'El paradero del colegio': 'sin orden',
  'La biblioteca del aula': 'traer un libro',
  'El paseo de fin de año': 'isla de los Uros',
  'Los exámenes bimestrales': 'medir el avance',
  // Idea 4: tesis, antítesis y síntesis
  'Clases de repaso los sábados': 'sin acuerdo',
  'Las mascotas en el colegio': 'un pez',
  'El volumen de la música': 'música suave',
  'Las tareas impresas': 'sin imprimir',
  'El horario de los talleres': 'sin acuerdo',
  'Las vacaciones de medio año': 'sin acuerdo',
  'La biblioteca en el recreo': 'leer en sala',
  'La feria gastronómica': 'sin acuerdo',
  'El celular en la excursión': 'los entregue para llamar',
  'Los turnos de la losa': 'algo de cada lado',
  'La pintura del aula': 'gris abajo',
  'El examen de inglés': 'conversación corta',
  'El nombre de la promoción': 'sin acuerdo',
  'La limpieza en primer grado': 'el personal barra',
  'El ruido de la banda': 'recoge algo de cada lado',
  'El horario de la piscina': 'dos carriles',
  'El plan lector': 'elegido de una lista',
  'La hora de salida': 'sin acuerdo',
  'El buzo de deporte': 'ropa libre en clase',
  'El patio del recreo': 'recoge algo de cada lado',
  'El concurso de matemática': 'por equipos',
  'Los perros del barrio': 'sin acuerdo',
  'El quiosco saludable': 'solo los viernes',
  'La pizarra digital': 'recoge algo de cada lado',
  'La salida de los viernes': 'mover el taller',
  'El examen del taller de robótica': 'no decide',
};
const firma = d => d.nombre;
const limpio = s => String(s).replace(/⁠/g, '').toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ').trim();
const tiene = (t, f) => {
  if (f[0] === '=') return limpio(t) === limpio(f.slice(1));
  if (f[0] === '^') return limpio(t).startsWith(limpio(f.slice(1)));
  return new RegExp(`(^|[^\\p{L}\\p{N}])${limpio(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(limpio(t));
};

function ejercicios() {
  const out = [];
  IDEAS.forEach((idea, k) => {
    const p = idea.predice;
    out.push({ k, que: 'predice', d: p.dibujo.datos, ops: p.opciones.map(o => o.texto), buena: p.opciones.findIndex(o => o.correcta) });
    idea.ejemplos.forEach((e, i) => {
      if (e.nivel === 1) { out.push({ k, que: `ejemplo ${i + 1}`, d: e.figura.datos, version: e.figura.datos.frase.t, si: plano(e.respuesta) === 'Sí' }); return; }
      out.push({ k, que: `ejemplo ${i + 1}`, d: e.figura.datos, ops: e.alternativas, buena: LETRAS.indexOf(plano(e.respuesta)[0]), nivel: e.nivel, preg: e.enunciado.replace(/^[^?¿]*?(¿)/, '$1') });
    });
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s), d = r.dibujo.datos; out.push({ k, que: `resuelve ${s}`, d, ops: d.alternativas.map(a => a.t), buena: LETRAS.indexOf(plano(r.respuesta)[0]), L: plano(r.respuesta)[0] }); }
    for (let s = 0; s < 12; s++) { const r = idea.ahoraTu.generar(s); out.push({ k, que: `ahora ${s}`, d: r.dibujo.datos, ops: r.opciones.map(o => o.texto), buena: r.opciones.findIndex(o => o.correcta), preg: r.pregunta.replace(/^[^?¿]*?(¿)/, '$1') }); }
  });
  return out.map(x => Object.assign(x, { firma: firma(x.d) }));
}
const TODOS = ejercicios();
const textoDoc = d => d.hojas.flatMap(h => [h.titulo || '', h.de || '', ...h.oraciones.map(o => o.t)]).join(' ');

test('la unidad tiene las cuatro ideas en orden, cada término del glosario trae tres ejemplos y cada idea estrena de 2 a 4', () => {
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
  const usos = {};
  for (const x of TODOS) (usos[x.firma] = usos[x.firma] || new Set()).add(x.que.replace(/ \d+$/, ''));
  for (const [n, u] of Object.entries(usos)) assert.equal(u.size, 1, `«${n}» sale en ${[...u].join(' y ')}`);
  assert.equal(Object.keys(usos).length, Object.keys(CLAVE).length, 'la clave tiene textos que ya no salen');
});

test('fugas: la correcta no se adivina por su forma (entre azar − 10 y azar + 10 puntos, en la unidad y por idea)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const regla = (x, val, mayor) => { const v = x.ops.map(val), m = mayor ? Math.max(...v) : Math.min(...v), g = v.flatMap((y, j) => (y === m ? [j] : [])); return g.includes(x.buena) ? 1 / g.length : 0; };
  const grupo = (x, re) => { const g = x.ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; };
  const rep = x => { const t = new Set(norm(textoDoc(x.d))); return o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }; };
  const reglas = {
    'la más larga (palabras)': x => regla(x, Kit.palabras, true), 'la más corta (palabras)': x => regla(x, Kit.palabras, false),
    'la más larga (letras)': x => regla(x, o => o.length, true), 'la más corta (letras)': x => regla(x, o => o.length, false),
    'la que más repite el texto': x => regla(x, rep(x), true), 'la que menos repite el texto': x => regla(x, rep(x), false),
    'la que dice «no», «nada» o «ningún»': x => grupo(x, /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?)($|[^\p{L}])/iu),
    'la que trae una palabra absoluta': x => grupo(x, /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?)($|[^\p{L}])/iu),
    'la que trae «:» o «,»': x => grupo(x, /[:,]/),
    'la que empieza por «Acepta»': x => grupo(x, /^Acepta/),
    'la que empieza por «En que»': x => grupo(x, /^En que/),
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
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
  for (const c of idea.juega.controles[0].opciones) add(idea.juega.dibujo({ [idea.juega.controles[0].id]: c.valor }));
  for (let s = 0; s < 6; s++) { const r = idea.resuelve.generar(s); add(r.dibujo); r.pasos.forEach(p => add(p.dibujo)); const a = idea.ahoraTu.generar(s); add(a.dibujo); }
  return fs;
};
IDEAS.forEach((idea, k0) => {
  const k = k0 + 1;
  const ini = () => Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura; lo marcado, con fondo; sin verde ni carmín`, () => {
    for (const f of figuras(idea)) {
      const e = f.estado || {};
      for (const c of Object.values(e.marcas || {})) assert.ok(['i', 'o', 'f'].includes(c), `marca ${c}`);
      if (Object.keys(e.marcas || {}).length) assert.equal(e.fondo, true, 'marca sin fondo');
      const svg = Kit.piezas['rv-soporte'].dibujar(f.datos, e);
      assert.ok(!/var\(--c-(d|h)\)/.test(svg), 'verde o carmín en la figura');
    }
    assert.equal(idea.pieza, 'rv-soporte');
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
  test(`idea ${k} · una sola opción del control cumple la misión, y no está cumplida al abrir`, () => {
    const cs = idea.juega.controles;
    const grilla = cs.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]);
    assert.equal(grilla.filter(v => idea.juega.mision.logrado(v)).length, 1);
    assert.equal(idea.juega.mision.logrado(ini()), false);
  });
  test(`idea ${k} · dos incorrectas de una predicción, de «En el mundo» o de un «Ahora tú» no comparten código, y todos están registrados`, () => {
    const grupos = [idea.predice.opciones, idea.mundo.pregunta.opciones];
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
  test(`idea ${k} · los Datos son los mismos en toda la idea y definen tres palabras`, () => {
    const d = idea.ejemplos[0].datos;
    assert.equal(d.length, 3);
    d.forEach(l => assert.match(l, /^[A-ZÁÉÍÓÚ][^:]+: /));
    idea.ejemplos.forEach(e => assert.deepEqual(e.datos, d, e.titulo));
    for (let s = 0; s < 4; s++) assert.deepEqual(idea.resuelve.generar(s).datos, d);
    for (let s = 0; s < 6; s++) assert.deepEqual(idea.ahoraTu.generar(s).datos, d);
  });
});

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte las letras (16 hojas: cada una 3 o 4 veces)', () => {
  const pos = IDEAS.map(i => i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]));
  for (let j = 0; j < 5; j++) assert.equal(new Set(pos.map(p => p[j])).size, 4, `lugar ${j + 1}`);
  const cuenta = {};
  for (const x of TODOS.filter(x => x.que.startsWith('resuelve'))) cuenta[x.L] = (cuenta[x.L] || 0) + 1;
  assert.deepEqual(Object.keys(cuenta).sort(), [...LETRAS]);
  for (const L of LETRAS) assert.ok(cuenta[L] === 3 || cuenta[L] === 4, `${L}: ${cuenta[L]}`);
});

test('R1: el glosario no trae la respuesta de ninguna predicción (ni cuatro palabras seguidas de ella)', () => {
  const g = limpio(def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' '));
  for (const i of IDEAS) {
    const w = limpio(i.predice.opciones.find(o => o.correcta).texto).split(' ');
    for (let j = 0; j + 4 <= w.length; j++) assert.ok(!g.includes(w.slice(j, j + 4).join(' ')), `${i.id}: «${w.slice(j, j + 4).join(' ')}»`);
  }
});

test('texto visible: sin «_», «^», «undefined», «NaN» ni «[object Object]»', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario);
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
  assert.ok(!/undefined|NaN|\[object Object\]/.test(t));
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de los ya usados en verbal (Darwin, Wikipedia)', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 4);
  for (const i of IDEAS) assert.ok(JSON.stringify(i.mundo.fuente).length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  for (const w of ['Darwin', 'Wikipedia', 'Nightingale']) assert.ok(!todo.includes(w), w);
});

test('ningún «siFuera» lleva dos «pero» (la familia ya abre con «…, pero»)', () => {
  const sis = IDEAS.flatMap(i => [...i.predice.opciones, ...i.mundo.pregunta.opciones, ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat()].filter(o => !o.correcta).map(o => o.siFuera));
  for (const t of sis) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(t), t);
});

test('el número de la pregunta del simulacro es el de su tarjeta', () => {
  IDEAS.forEach((i, k0) => {
    const base = 10 * k0;
    i.ejemplos.forEach((e, k) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${base + k - 9} del simulacro`), `${i.id} ${k + 1}: ${e.enunciado}`); assert.equal(e.figura.datos.numero, base + k - 9); } });
    for (let s = 0; s < 4; s++) assert.equal(i.resuelve.generar(s).dibujo.datos.numero, base + 6 + s);
  });
});

test('los textos son casos ficticios sin nombres de personas: los firma un cargo o un grupo', () => {
  for (const x of TODOS) for (const h of x.d.hojas) if (h.de) assert.match(h.de, /^(el|la|los|las|un|una) /, `«${x.firma}»: ${h.de}`);
});

test('la idea 2 no confunde lo concedido con lo citado: en cada pregunta de «qué piensa», la buena dice que lo acepta', () => {
  for (const x of TODOS.filter(y => y.k === 1 && y.ops)) {
    if (/^¿Qué piensa/.test(x.preg || '')) assert.match(x.ops[x.buena], /^(Acepta|Reconoce|Admite) que/, x.firma);
  }
});

test('laboratorio: las tres mesas de antes siguen con sus ids, su pieza y sus retos', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['debate-armado', 'tesis-razones', 'cuestion']);
  for (const m of def.laboratorio) {
    assert.equal(m.pieza, 'rv-texto');
    assert.ok(m.invitaciones.length >= 3, m.id);
    const v = Object.fromEntries(m.controles.map(c => [c.id, c.opciones[0].valor]));
    assert.ok(Kit.piezas['rv-texto'].dibujar(m.dibujo(v).datos, m.dibujo(v).estado).length > 100, m.id);
  }
  assert.deepEqual(Object.keys(def.laboratorioIdeas).sort(), ['cuestion', 'debate-armado', 'tesis-razones']);
  for (const ids of Object.values(def.laboratorioIdeas)) for (const id of ids) assert.ok(IDS.includes(id), id);
});

// ---------- Cierre (auditor y lector en frío, 23 dic) ----------
// Cada prueba falla con la versión del constructor (rutinas/auditoria/…textos-argumentativos-y-dialecticos.md).
const todasLasFiguras = () => {
  const out = [];
  for (const I of IDEAS) {
    for (const c of I.juega.controles || []) for (const o of c.opciones) out.push(I.juega.dibujo({ [c.id]: o.valor }).datos);
    out.push(I.predice.dibujo.datos);
    for (const e of I.ejemplos) out.push(e.figura.datos);
    for (let s = 0; s < 6; s++) out.push(I.ahoraTu.generar(s).dibujo.datos);
  }
  return out;
};
test('cierre: el rótulo de arriba del soporte cabe en el celular (36 letras o menos)', () => {
  for (const d of todasLasFiguras()) if (d.lugar && d.soporte !== 'simulacro') assert.ok(d.lugar.length <= 36, `«${d.lugar}» (${d.lugar.length})`);
});
test('cierre: en el nivel 2, la trampa se explica una sola vez', () => {
  for (const I of IDEAS) for (const e of I.ejemplos.filter(x => x.nivel === 2)) {
    const lineas = e.solucion.map(plano);
    const L = (lineas.find(t => t.startsWith('La trampa')) || '').match(/^La trampa: ([A-E])/);
    assert.ok(L, `${I.id} «${e.titulo}»: sin «La trampa»`);
    const veces = lineas.filter(t => new RegExp(`(^|\\. |: |\\s)${L[1]}: `).test(t)).length;
    assert.equal(veces, 0, `${I.id} «${e.titulo}»: ${L[1]} se explica otra vez en los descartes`);
  }
});
test('cierre: en el nivel 1, cuando la respuesta mostrada es incorrecta, el resuelto dice cuál es la buena', () => {
  for (const I of IDEAS) for (const e of I.ejemplos.filter(x => x.nivel === 1 && plano(x.respuesta) === 'No')) {
    assert.ok(e.solucion.some(p => plano(p).startsWith('Lo correcto: ')), `${I.id} «${e.titulo}»`);
  }
});
test('cierre: en «Mira», una oración no cambia de color de un paso a otro (un color por función)', () => {
  for (const I of IDEAS) {
    const visto = {};
    for (const p of I.mira.pasos) for (const [id, c] of Object.entries(p.estado.marcas || {})) {
      if (visto[id]) assert.equal(c, visto[id], `${I.id}: ${id} pasa de ${visto[id]} a ${c}`);
      visto[id] = c;
    }
  }
});
test('cierre: en el juego de la idea 3, el naranja solo marca lo que dice un texto (nunca la pregunta)', () => {
  const J = IDEAS[2].juega;
  for (const o of J.controles[0].opciones) {
    const m = J.dibujo({ k: o.valor }).estado.marcas || {};
    assert.notEqual(m.frase, 'o', o.valor);
  }
  assert.match(plano(J.leyenda.find(l => plano(l.s) === 'naranja').t), /uno solo/);
});
test('cierre: el juego de la idea 3 no pasa de 500 de alto (antes, 555) (se lee en el banco de trabajo del celular)', () => {
  const J = IDEAS[2].juega, P = Kit.piezas['rv-soporte'];
  for (const o of J.controles[0].opciones) {
    const d = J.dibujo({ k: o.valor });
    const alto = +String(P.dibujar(d.datos, d.estado)).match(/viewBox="0 0 \d+ (\d+)"/)[1];
    assert.ok(alto <= 500, `${o.valor}: ${alto}`);
  }
});
test('cierre: en la idea 2 la tesis no va siempre al final (al menos 4 textos la ponen primero)', () => {
  const I = IDEAS[1];
  const docs = [...I.ejemplos.map(e => e.figura.datos), ...Array.from({ length: 6 }, (_, s) => I.ahoraTu.generar(s).dibujo.datos)];
  const primero = new Set(docs.filter(d => d.hojas && d.hojas.length === 1 && !/^(Algunos|Se dice|Hay quien|Muchos)/.test(d.hojas[0].oraciones[0].t)).map(d => d.hojas[0].oraciones[0].t));
  assert.ok(primero.size >= 4, [...primero].join(' | '));
});
test('cierre: elegir la alternativa que no empieza por «Que» no acierta más que el azar + 10, por idea', () => {
  for (const I of IDEAS) {
    const its = [];
    for (const e of I.ejemplos.filter(x => x.alternativas)) its.push([e.alternativas.map(plano), LETRAS.indexOf(plano(e.respuesta)[0])]);
    its.push([I.predice.opciones.map(o => o.texto), I.predice.opciones.findIndex(o => o.correcta)]);
    for (let s = 0; s < 6; s++) { const a = I.ahoraTu.generar(s); its.push([a.opciones.map(o => o.texto), a.opciones.findIndex(o => o.correcta)]); }
    let ac = 0, az = 0;
    for (const [ops, c] of its) {
      const sinQue = ops.map((o, i) => (/^que\b/i.test(o) ? -1 : i)).filter(i => i >= 0);
      const top = sinQue.length ? sinQue : ops.map((_, i) => i);
      ac += top.includes(c) ? 1 / top.length : 0; az += 1 / ops.length;
    }
    assert.ok((ac - az) / its.length <= 0.10, `${I.id}: ${(100 * ac / its.length).toFixed(0)} % (azar ${(100 * az / its.length).toFixed(0)} %)`);
  }
});

// ---------- Segunda auditoría (23 dic) ----------
test('2.ª auditoría: en «En el mundo» de la idea 3 se pide la cuestión, y la tesis de un equipo es una trampa (no otra forma de decir la buena)', () => {
  const q = IDEAS[2].mundo.pregunta, buena = q.opciones.find(o => o.correcta);
  assert.match(q.texto, /¿Cuál es la cuestión/);
  assert.match(buena.texto, /^Si /, 'la cuestión se dice como pregunta («Si…»)');
  for (const o of q.opciones.filter(x => !x.correcta)) assert.doesNotMatch(o.texto, /^Si |defiende|ataca|tesis de un/, o.texto);
});
test('2.ª auditoría: un cierre que dice dejar «las razones» de cada lado trae una razón en cada lado', () => {
  const I = IDEAS[3], RAZON = /porque|, para |, que |, donde |, cuando |, antes |(dicen|responden) que/;
  const docs = [I.predice.dibujo.datos, ...I.ejemplos.map(e => e.figura.datos), ...Array.from({ length: 6 }, (_, s) => I.ahoraTu.generar(s).dibujo.datos),
    ...Array.from({ length: 4 }, (_, s) => I.resuelve.generar(s).dibujo.datos)];
  let vistos = 0;
  for (const d of docs) {
    if (d.hojas.length !== 1) continue;
    const o = d.hojas[0].oraciones.map(x => x.t);
    if (!/razones/.test(o[o.length - 1])) continue;
    vistos++;
    assert.match(o[0], RAZON, `«${d.nombre}»: el primer lado no da su razón`);
    assert.match(o[1], RAZON, `«${d.nombre}»: el segundo lado no da su razón`);
  }
  assert.ok(vistos >= 6, `solo ${vistos} cierres con «razones»`);
});
test('2.ª auditoría: ninguna trampa «cambia de asunto» de una síntesis resuelve de verdad el choque (otra piscina, menos alumnos)', () => {
  const todas = IDEAS[3].ejemplos.flatMap(e => (e.alternativas || []).map(plano));
  for (const t of todas) assert.doesNotMatch(t, /otra piscina|menos alumnos/, t);
});
test('2.ª auditoría: la primera oración que es razón no se llama «solo» un caso, y el pedido de la junta nombra sus dos razones', () => {
  for (const I of IDEAS) for (const e of I.ejemplos) for (const p of e.solucion) assert.doesNotMatch(plano(p), /solo presenta el caso/, `${I.id} «${e.titulo}»`);
  const junta = IDEAS[0].ejemplos.find(e => e.titulo === 'Pedido de la junta vecinal');
  assert.match(junta.solucion.map(plano).join(' '), /perros.*camión/);
});
test('2.ª auditoría: «les da la razón a los que…» concuerda en plural (no «le da la razón a los…»)', () => {
  const textos = IDEAS.flatMap(I => [...I.predice.opciones.map(o => o.texto), ...I.ejemplos.flatMap(e => [...(e.alternativas || []).map(plano), plano(e.figura.datos.frase ? e.figura.datos.frase.t : '')]),
    ...Array.from({ length: 6 }, (_, s) => I.ahoraTu.generar(s).opciones.map(o => o.texto)).flat(),
    ...Array.from({ length: 4 }, (_, s) => I.resuelve.generar(s).dibujo.datos.alternativas.map(a => a.t)).flat()]);
  for (const t of textos) assert.doesNotMatch(t, /\bLe da la razón a l[oa]s\b/i, t);
});
test('2.ª auditoría: el laboratorio usa los colores de la teoría (turquesa, naranja, violeta): tesis y cuestión en violeta, objeción en naranja, sin verde ni carmín', () => {
  for (const m of def.laboratorio) {
    const combos = m.controles.reduce((acc, c) => acc.flatMap(a => c.opciones.map(o => Object.assign({}, a, { [c.id]: o.valor }))), [{}]);
    for (const v of combos) {
      const e = m.dibujo(v).estado, lec = JSON.stringify(m.lectura(v));
      for (const c of [...Object.values(e.marcas || {}), ...Object.values(e.sellos || {}).map(s => s.c)]) assert.ok(['i', 'o', 'f'].includes(c), `${m.id}: marca ${c}`);
      assert.doesNotMatch(lec, /c-d|c-h/, `${m.id}: ${lec}`);
      if (/Tesis|Conclusión|Cuestión/.test(lec)) assert.match(lec, /c-f/, lec);
      if (/Objeción/.test(lec)) assert.match(lec, /c-o/, lec);
    }
  }
});
test('2.ª auditoría: «En el mundo» y la historia solo traen datos cotejados (sin Oxford Union, Chalybäus, «cuatro jornadas» ni la URL sin cotejar)', () => {
  const todo = JSON.stringify([IDEAS.map(i => i.mundo), def.historia]);
  for (const w of ['Oxford', 'Chalyb', 'cuatro jornadas', 'Tres personajes', 'cvc.cervantes', '1823']) assert.ok(!todo.includes(w), w);
  assert.match(def.historia.fuente.url, /^https:\/\/plato\.stanford\.edu\//);
});
test('2.ª auditoría: en «La limpieza del aula», ninguna trampa repite algo que el texto A afirma', () => {
  const e = IDEAS[2].ejemplos.find(x => x.titulo === 'La limpieza del aula');
  for (const a of e.alternativas.map(plano)) assert.doesNotMatch(a, /queda sucia/, a);
});
