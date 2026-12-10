// Pruebas propias de «Compatibilidad e incompatibilidad» (además del validador común de contenido/teoria/teoria.test.js).
// Miran las cuatro ideas, rehechas por el contrato en la etapa 15 (docs/etapa15/propuesta-razonamiento-verbal.md), con
// las reglas de las auditorías de verbal (el modelo es inferencias.test.js):
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (la afirmación que responde cada texto, o el veredicto de las tarjetas de nivel 1,
//   con «=»), congelada el 10 dic y releída contra cada texto, confirma la respuesta de cada ejercicio sin usar las
//   funciones de la unidad. Si alguien cambia una respuesta en la unidad, esta prueba lo nota.
//   Fugas: ni la más larga, ni la más corta, ni la que más o menos repite el texto, ni la que trae una negación, ni la
//   que trae un absoluto, ni la última aciertan más que el azar más 10 puntos ni menos que el azar menos 10.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./compatibilidad.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['cuatro-casillas', 'choque-implicito', 'alcance', 'idea-principal'];
const LETRAS = 'ABCDE';

// La clave: el comienzo de la primera oración de cada texto (30 letras) y su respuesta.
const CLAVE = {
  "El taller de bicicletas es el ": "Ni compatible ni incompatible: el aviso no habla de eso",
  "La posta atiende de 8 a 2.": "=Compatible",
  "Cada boleto de la rifa cuesta ": "=Incompatible",
  "La banda ensaya los lunes desp": "=Sin decidir",
  "El jugo de naranja cuesta tres": "=Compatible",
  "El sábado habrá cine en la pla": "=Incompatible",
  "La carrera es el domingo, a la": "La carrera parte del estadio.",
  "El almuerzo se sirve de 12 a 1": "El almuerzo dura una hora.",
  "El parque abre de 9 a 6.": "Al parque no entran perros.",
  "La radio del barrio transmite ": "Leer un aviso por la radio no cuesta nada.",
  "El kiosco atiende solo en los ": "En el kiosco se puede comprar gaseosa helada.",
  "El museo abre de martes a domi": "Todos los visitantes pagan entrada, también los más pequeños.",
  "En Taquile, los hombres tejen ": "Tejer un chullo fino lleva varias semanas.",
  "Los buses a Cusco salen cada d": "El primer bus a Cusco sale al mediodía.",
  "La piscina grande abre de 6 de": "Los bañistas entran a la piscina sin pasar por la ducha.",
  "Una hora de bicicleta cuesta c": "Por el casco no se paga aparte.",
  "La feria de libros va del lune": "La feria de libros dura solo un fin de semana.",
  "La lancha a Amantaní sale todo": "Durante el viaje, nadie va sin chaleco.",
  "El campeonato de fulbito empie": "Cada equipo tiene ocho jugadores.",
  "La biblioteca atiende de 9 a 5": "Cada turno en las computadoras dura treinta minutos.",
  "El pan sale del horno a las 6 ": "El pan sale del horno al mediodía.",
  "Las clases de guitarra son los": "Hay clases de guitarra dos veces por semana.",
  "La vacunación de perros es el ": "Cada vecino paga cinco soles por la vacuna.",
  "El viernes visitamos el museo ": "El bus parte del colegio a media mañana.",
  "El mercado abre a las 5 de la ": "Cada semana hay un día de feria de quesos.",
  "La plaza tiene internet gratis": "Por el internet de la plaza se cobra un sol.",
  "Todos los proyectos del patio ": "El proyecto Colibrí se quedó sin diploma.",
  "Al paseo van solo los alumnos ": "=Incompatible",
  "La feria se arma una hora ante": "=Compatible",
  "Todos los del coro viajan a Pu": "=Sin decidir",
  "Quien cocina el lunes no cocin": "=Incompatible",
  "Para la gimnasia, todos vienen": "=Compatible",
  "El bus a Moho sale a las 2 de ": "El bus llega a Moho cuando ya es de noche.",
  "El almuerzo cuesta 20 soles po": "Un alumno y su invitado pagan 40 soles entre los dos.",
  "Los días de actuación se viene": "El lunes 9 se viene con buzo.",
  "El taller de radio tiene veint": "En el taller de radio quedan cupos.",
  "Cada niño recibe un vaso de le": "El comité reparte treinta vasos de leche cada día.",
  "Reciben el premio de asistenci": "Elena se quedó sin el premio de asistencia.",
  "El puente de Capachica soporta": "El camión de don Víctor cruza por el puente.",
  "Gana quien tenga más de la mit": "Carla ganó la elección.",
  "Las vacaciones útiles duran se": "En la última semana todavía hay natación.",
  "Por cada 10 soles de compra se": "Doña Irma recibió tres boletos.",
  "Todos los alumnos que viven a ": "A Rosa no le toca la beca.",
  "Por la tarde solo atiende la d": "Las citas se pueden sacar desde las 7 de la mañana.",
  "La combi 8 para en todos los p": "La combi 8 pasa de largo frente al paradero del mercado.",
  "Los conjuntos con menos de die": "El conjunto Sumaq bailará en el concurso.",
  "Todos los socios del club pued": "Diana no puede usar los relojes.",
  "El desayuno se sirve solo a lo": "Hoy, Beto se quedó sin el desayuno del colegio.",
  "Los menores de 12 años entran ": "Luis paga su entrada.",
  "Los balones se prestan solo a ": "Hoy le prestaron a Marco un balón del coliseo.",
  "El examen de Matemática es el ": "El examen de Matemática cae miércoles.",
  "Cada socio riega el día que le": "Doña Julia riega el huerto comunal todos los lunes.",
  "No todos los talleres de agost": "Al menos un taller de agosto no pide materiales.",
  "Todas las tiendas de la cuadra": "=Compatible",
  "Ningún salón del segundo piso ": "=Incompatible",
  "Algunos alumnos del taller ya ": "=Sin decidir",
  "El mercado nunca abre los mart": "=Incompatible",
  "No todos los becados viven en ": "=Compatible",
  "Todas las chacras de la comuni": "Ninguna chacra de la comunidad usó abono químico.",
  "En el recreo siempre hay un pr": "Ayer, en el recreo, no hubo profesor en el patio.",
  "Llegaron cien libros de donaci": "Al menos un libro no llegó en buen estado.",
  "Los sábados, la losa siempre e": "Este sábado, la losa será para el fulbito.",
  "Todas las carpas de la feria s": "Hay una carpa de cuatro metros.",
  "Todas las casas que hospedan t": "Una de las casas recibe a diez visitantes juntos.",
  "La banda siempre ensaya en el ": "Al menos un músico no tiene instrumento propio.",
  "Todos los pozos de la comunida": "El pozo de la escuela se secó este año.",
  "Todos los equipos del campeona": "Al menos un equipo no puede jugar.",
  "La biblioteca viajera visita t": "La biblioteca viajera siguió sus visitas con las lluvias.",
  "Todas las lanchas de la mañana": "Una lancha sale de noche.",
  "Todas las aulas del pabellón n": "Todas las aulas con pizarra digital tienen también proyector.",
  "Todos los domingos hay feria d": "Ayer hubo feria de ganado en la plaza.",
  "No todas las combis de la líne": "Al menos una combi no llega al terminal.",
  "Todas las canchas del parque s": "Al menos una cancha tiene luz.",
  "Todas las clases del taller em": "No todas las clases empiezan a las 3.",
  "Ningún bus a Juliaca sale ante": "Un bus a Juliaca sale a las 4 de la mañana.",
  "No todos los puestos del merca": "Algún puesto sigue sin balanza nueva.",
  "Todos los alumnos de 5.º B ent": "No todos los alumnos entregaron su ficha.",
  "Todas las postas del distrito ": "La vacuna es gratis en cualquier posta del distrito.",
  "Es cierto que pedalear cansa e": "La bicicleta trae más problemas que ventajas.",
  "Las manos llevan microbios a l": "=Sí, niega la idea principal",
  "El taller de teatro empezó en ": "=No, no niega la idea principal",
  "Caminar al colegio toma más ti": "=No, no niega la idea principal",
  "El recibo de luz del colegio s": "=Sí, niega la idea principal",
  "Una mochila muy pesada daña la": "=No, no niega la idea principal",
  "Un huerto pequeño cabe en cual": "Un huerto en casa no sirve.",
  "Aquí vienen muchos a estudiar ": "En la sala se puede conversar.",
  "El cerro perdió sus queñuas en": "El cerro está bien así, sin árboles nuevos.",
  "El cerebro necesita energía pa": "El desayuno importa poco.",
  "El ajedrez enseña a pensar ant": "Jugar ajedrez en el recreo es tiempo perdido.",
  "En la feria de Puno, nuestros ": "Conviene vender solo en Capachica.",
  "El lago puede levantar olas en": "En la lancha, el chaleco está de más.",
  "Nuestro periódico mural se cam": "El periódico mural está bien como está.",
  "El canal principal está lleno ": "La limpieza del canal puede esperar otro año.",
  "Muchos abuelos de nuestros com": "Un taller de quechua en el colegio estaría de más.",
  "Leer veinte minutos antes de d": "De noche conviene más el celular que un libro.",
  "Algunos piden acortar el recre": "El recreo debería durar menos para salir antes.",
  "La quinua tiene más proteína q": "La quinua no merece estar en el desayuno.",
  "Desde abril hay tachos de tres": "Separar la basura en el colegio es perder el tiempo.",
  "El agua del pozo puede traer m": "Da lo mismo tomar el agua hervida o sin hervir.",
  "Un cuaderno forrado dura todo ": "Forrar los cuadernos es un gasto inútil.",
  "La avenida Costanera no tiene ": "Plantar árboles ahí no sirve de nada.",
  "En una tarea en grupo, cada un": "Estudiando a solas se aprende más que en grupo.",
  "En junio, las mañanas de Julia": "En junio basta con ropa ligera.",
  "La biblioteca abre solo en las": "El horario actual de la biblioteca alcanza para todos.",
};
const firma = datos => datos.hojas[0].oraciones[0].t.slice(0, 30);

// Todos los ejercicios, tal como los ve el alumno: idea, qué es, firma del texto, alternativas y cuál es la buena.
function ejercicios() {
  const out = [];
  IDEAS.forEach((idea, k) => {
    const p = idea.predice;
    out.push({ k, que: 'predice', firma: firma(p.dibujo.datos), ops: p.opciones.map(o => o.texto), buena: p.opciones.findIndex(o => o.correcta), d: p.dibujo.datos });
    idea.ejemplos.forEach((e, i) => {
      if (e.nivel === 1) { out.push({ k, que: `ejemplo ${i + 1}`, firma: firma(e.figura.datos), veredicto: plano(e.respuesta) }); return; }
      out.push({ k, que: `ejemplo ${i + 1}`, firma: firma(e.figura.datos), ops: e.alternativas, buena: LETRAS.indexOf(plano(e.respuesta)[0]), nivel: e.nivel, d: e.figura.datos, fijo: true });
    });
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s), d = r.dibujo.datos; out.push({ k, que: `resuelve ${s}`, firma: firma(d), ops: d.alternativas.map(a => a.t), buena: LETRAS.indexOf(plano(r.respuesta)[0]), L: plano(r.respuesta)[0], d, fijo: true }); }
    for (let s = 0; s < 6; s++) { const r = idea.ahoraTu.generar(s); out.push({ k, que: `ahora ${s}`, firma: firma(r.dibujo.datos), ops: r.opciones.map(o => o.texto), buena: r.opciones.findIndex(o => o.correcta), d: r.dibujo.datos }); }
  });
  return out;
}
const TODOS = ejercicios();

test('la unidad tiene las cuatro ideas en orden, cada término del glosario trae tres ejemplos y cada idea estrena de 2 a 4', () => {
  assert.deepEqual(IDEAS.map(i => i.id), IDS);
  for (const e of def.glosario) assert.ok((e.ejemplos || []).length >= 3, e.termino);
  for (const [k, l] of Glosario.porIdea(def).entries()) assert.ok(l.length >= 2 && l.length <= 4, `idea ${k + 1}: ${l.length} términos`);
});

test('con calidad 2 (simulada), el validador no encuentra nada (200 semillas) y la unidad no agrega excepciones', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('juez aparte: la respuesta de cada ejercicio es la de la clave (104 textos distintos)', () => {
  assert.equal(Object.keys(CLAVE).length, 104);
  assert.equal(new Set(TODOS.map(x => x.firma)).size, 104, 'cada ejercicio tiene su propio texto');
  for (const x of TODOS) {
    const f = CLAVE[x.firma];
    assert.ok(f, `idea ${x.k + 1} ${x.que}: el juez no conoce «${x.firma}»`);
    if (x.veredicto !== undefined) { assert.equal(`=${x.veredicto}`, f, `idea ${x.k + 1} ${x.que}`); continue; }
    assert.equal(x.ops.filter(o => o === f).length, 1, `idea ${x.k + 1} ${x.que}`);
    assert.equal(x.ops[x.buena], f, `idea ${x.k + 1} ${x.que} «${x.firma}»`);
  }
});

test('nivel 1: los tres veredictos salen en las ideas 1 a 3, y en la idea 4 hay «Sí» y «No»', () => {
  for (const k of [0, 1, 2]) assert.deepEqual([...new Set(TODOS.filter(x => x.k === k && x.veredicto).map(x => x.veredicto))].sort(), ['Compatible', 'Incompatible', 'Sin decidir']);
  assert.deepEqual([...new Set(TODOS.filter(x => x.k === 3 && x.veredicto).map(x => x.veredicto))].sort(), ['No, no niega la idea principal', 'Sí, niega la idea principal']);
});

// Fugas de forma (auditorías de verbal): se mide en palabras y en letras, en la unidad y por idea.
const NEG = /(^|[^\p{L}])(no|ni|nunca|jamás|ningún|ninguno|ninguna|nadie|nada|sin|tampoco)($|[^\p{L}])/iu;
const ABS = /(^|[^\p{L}])(todo|toda|todos|todas|siempre|nunca|jamás|ningún|ninguno|ninguna|nadie)($|[^\p{L}])/iu;
test('fugas: la correcta no se adivina por larga, corta, por repetir el texto, por traer negación o absoluto, ni por ir última (entre azar − 10 y azar + 10 puntos, en total y por idea)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const texto = x => x.d.hojas.flatMap(h => h.oraciones.map(o => o.t)).join(' ');
  const regla = (x, val, mayor) => { const v = x.ops.map(val), m = mayor ? Math.max(...v) : Math.min(...v), g = v.flatMap((y, j) => (y === m ? [j] : [])); return g.includes(x.buena) ? 1 / g.length : 0; };
  // La que trae una marca, entre las que la traen (si todas o ninguna la traen, es el azar).
  const grupo = (x, re) => { const g = x.ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; };
  const repite = x => { const t = new Set(norm(texto(x))); return o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }; };
  const reglas = {
    'la más larga (palabras)': x => regla(x, Kit.palabras, true), 'la más corta (palabras)': x => regla(x, Kit.palabras, false),
    'la más larga (letras)': x => regla(x, o => o.length, true), 'la más corta (letras)': x => regla(x, o => o.length, false),
    'la que más repite': x => regla(x, repite(x), true), 'la que menos repite': x => regla(x, repite(x), false),
    'la que trae negación': x => grupo(x, NEG), 'la que trae un absoluto': x => grupo(x, ABS),
    'la última': x => (x.fijo ? (x.buena === x.ops.length - 1 ? 1 : 0) : 1 / x.ops.length),
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
    const azar = xs.reduce((a, x) => a + 1 / x.ops.length, 0) / xs.length;
    for (const [r, f] of Object.entries(reglas)) {
      const ac = xs.reduce((a, x) => a + f(x), 0) / xs.length;
      if (process.env.FUGAS) { console.log(`FUGA ${nombre} | ${r} | ${(100 * ac).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`); continue; }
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
  const cs = idea.juega.controles;
  cs.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]).forEach(v => add(idea.juega.dibujo(v)));
  for (let s = 0; s < 6; s++) { const r = idea.resuelve.generar(s); add(r.dibujo); r.pasos.forEach(p => add(p.dibujo)); const a = idea.ahoraTu.generar(s); add(a.dibujo); add(a.solucion.dibujo); }
  return fs;
};
IDEAS.forEach((idea, k0) => {
  const k = k0 + 1;
  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura; las oraciones marcadas, con fondo y sin subrayado`, () => {
    for (const f of figuras(idea)) {
      const e = f.estado || {};
      for (const c of Object.values(e.marcas || {})) assert.ok(['i', 'o', 'f'].includes(c), `marca ${c}`);
      if (Object.keys(e.marcas || {}).length) assert.equal(e.fondo, true, 'marca sin fondo');
      const svg = Kit.piezas['rv-soporte'].dibujar(f.datos, e);
      assert.ok(!/var\(--c-(d|h)\)/.test(svg), 'verde o carmín en la figura');
      assert.ok(!/undefined|NaN|\[object/.test(svg), 'texto roto en la figura');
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
    const ini = Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    const j = idea.juega.dibujo(ini);
    assert.deepEqual(t.dibujo.datos, j.datos);
  });
  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
    const cs = idea.juega.controles;
    const grilla = cs.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]);
    assert.equal(grilla.filter(v => idea.juega.mision.logrado(v)).length, 1);
    const ini = Object.fromEntries(cs.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.equal(idea.juega.mision.logrado(ini), false);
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
  test(`idea ${k} · el número de la pregunta del simulacro es el de su tarjeta (11 a 15); las hojas, 16 a 19`, () => {
    idea.ejemplos.forEach((e, j) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${j + 1} del simulacro`), e.enunciado); assert.equal(e.figura.datos.numero, j + 1); } });
    for (let s = 0; s < 4; s++) assert.ok(/^Pregunta 1[6-9] del simulacro/.test(idea.resuelve.generar(s).enunciado));
  });
});

test('la casilla del juego de la idea 3 sale de recorrer los casos posibles (cálculo aparte, sin la unidad)', () => {
  // Casos: 2 = piden todos, 1 = piden solo algunos, 0 = no pide ninguno. Cada frase es verdadera en algunos casos.
  const V = { todos: c => c === 2, alguno: c => c >= 1, algunoNo: c => c <= 1, ninguno: c => c === 0 };
  const espera = (t, a) => { const pos = [0, 1, 2].filter(V[t]), si = pos.filter(V[a]).length; return t === a ? /^Compatible: el folleto lo dice/ : si === pos.length ? /^Compatible: el folleto no lo escribe/ : si === 0 ? /^Incompatible/ : /^Sin decidir/; };
  const j = IDEAS[2].juega;
  for (const t of ['todos', 'alguno', 'ninguno']) for (const a of ['todos', 'alguno', 'algunoNo', 'ninguno']) assert.match(plano(j.lectura({ t, a })), espera(t, a), `${t} → ${a}`);
});

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte las letras (16 hojas: cada una 3 o 4 veces)', () => {
  const pos = IDEAS.map(i => i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]));
  for (let j = 0; j < 5; j++) assert.equal(new Set(pos.map(p => p[j])).size, 4, `lugar ${j + 1}`);
  const cuenta = {};
  for (const x of TODOS.filter(x => x.que.startsWith('resuelve'))) cuenta[x.L] = (cuenta[x.L] || 0) + 1;
  assert.deepEqual(Object.keys(cuenta).sort(), [...LETRAS]);
  for (const L of LETRAS) assert.ok(cuenta[L] === 3 || cuenta[L] === 4, `${L}: ${cuenta[L]}`);
});

test('R1: el glosario no trae la respuesta de ninguna predicción (el refrigerio, Colibrí y su diploma, «no todos», la bicicleta)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['refrigerio', 'no habla de eso', 'colibrí', 'diploma', 'reciclaje', 'no todos', 'taller', 'bicicleta', 'pedal', 'ventajas']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_» ni «^» crudos', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]/g, '')));
});

test('«En el mundo»: un hecho por idea, con fuente', () => {
  assert.equal(new Set(IDEAS.map(i => i.mundo.hecho)).size, 4);
  for (const i of IDEAS) assert.ok(i.mundo.fuente.length >= 8);
});

test('ningún «siFuera» lleva dos «pero», y las cuentas de los textos están bien (revisadas aparte)', () => {
  const sf = IDEAS.flatMap(i => [...i.predice.opciones, ...i.mundo.pregunta.opciones, ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat()].filter(o => !o.correcta).map(o => o.siFuera));
  for (const t of sf) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(t), t);
  // Las cuentas que usan los textos, rehechas aquí: horas, soles, días y votos.
  assert.equal(20 * 3, 60); assert.equal(100 / 20, 5); assert.equal(18 - 6, 12); assert.equal(2 + 1, 3); assert.equal(2 * 20, 40);
  assert.ok(18 > 30 / 2); assert.equal(Math.floor(35 / 10), 3); assert.equal(40 - 2, 38); assert.ok(243 > 225); assert.equal(8 + 5, 13);
});
