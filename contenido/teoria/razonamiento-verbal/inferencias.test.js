// Pruebas propias de «Inferencias» (además del validador común de contenido/teoria/teoria.test.js). Miran las cuatro
// ideas, rehechas por el contrato en la etapa 14 (docs/etapa14/propuesta-razonamiento-verbal.md), con las reglas de las
// auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es resumen-y-sintesis.test.js):
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (una palabra o un trozo que solo trae la inferencia de cada texto, congelada el
//   3 dic y revisada contra cada pregunta; «^» pide que la alternativa empiece así) confirma la respuesta de cada
//   ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta, ni la que más o menos repite el texto, ni la que trae conector, ni las
//   reglas de forma propias de esta unidad (la que dice «probable», la que dice «no se sabe» o «nada», la que dice
//   «antes» o «ya», la que pide, la que informa) aciertan más que el azar más 10 puntos ni menos que el azar menos 10.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./inferencias.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['dicho-o-inferido', 'necesaria-probable', 'implicito', 'intencion-global'];
const LETRAS = 'ABCDE';

// La clave: el comienzo de la primera oración de cada texto (30 letras) y lo que solo dice su inferencia.
const CLAVE = {
  "La sala A estará cerrada hasta": "todavía", // Predice 1
  "La feria de semillas es el dom": "abierta", // Feria de semillas
  "El partido de vóley empieza a ": "comienzo", // Partido de vóley
  "Cada libro se presta por siete": "10", // Préstamo de libros
  "Los martes, la losa es solo pa": "fútbol", // Turnos de la losa
  "El bus escolar recoge primero ": "ya están", // Ruta del bus escolar
  "La posta atiende de lunes a vi": "no hay", // Doctor de niños
  "Los alumnos de 3.º tienen Educ": "Los lunes", // Buzo los lunes
  "La tienda abre a las 7.": "media", // Pan del día
  "Hay una sola computadora, y ca": "sigue", // La computadora de la biblioteca
  "El concurso de cometas es para": "fuera", // Concurso de cometas
  "La lancha a Taquile sale del m": "llega", // Viaje a Taquile
  "El jarabe se toma cada ocho ho": "siguiente", // Jarabe para la tos
  "La asamblea empieza recién cua": "todavía", // Asamblea de padres
  "El agua de riego llega a cada ": "vuelve", // Agua de riego
  "La piscina abre solo los sábad": "quedará", // Clases de natación
  "La charla sobre la anemia empi": "acabado", // Pregunta 16 del simulacro Charla en la posta
  "El bus a Arequipa sale de Juli": "madrugada", // Pregunta 17 del simulacro Bus a Arequipa
  "El taller de quena es solo par": "fuera", // Pregunta 18 del simulacro Taller de quena
  "El club se reúne el primer vie": "4", // Pregunta 19 del simulacro Reunión del club
  "El coro acepta a alumnos de 1.": "podrá", // Inscripción al coro
  "El mercado abre a las 6 de la ": "abierto", // Quesos en el mercado
  "Cada semana, un grupo limpia e": "toca", // Turno de limpieza
  "El museo del pueblo cierra los": "cae", // Visita al museo
  "El pasaje cuesta un sol.": "cincuenta", // Pasaje escolar
  "La cosecha de papa empieza cua": "abril", // Cosecha de papa
  "Todos los socios de la coopera": "no se sabe", // Predice 2
  "Ningún alumno del taller de aj": "taller", // Taller de ajedrez
  "En las últimas diez heladas, l": "probable", // Papas y paja
  "Todos los que viven en la isla": "no se sabe", // La isla de Amantaní
  "Durante cinco años, la feria f": "probable", // Feria de mayo
  "Todos los buses de la ruta 5 p": "plaza", // Ruta 5
  "Los últimos ocho años, las gol": "vuelvan", // Golondrinas del colegio
  "Todos los alumnos con promedio": "^Kevin recibe una beca", // Beca del municipio
  "Todos los cuyes de la granja c": "no se sabe", // Cuyes de la granja
  "Las últimas seis veces que llo": "no haya", // Partido con lluvia
  "Los días de desfile, todos vie": "gala", // Día de desfile
  "La municipalidad presta carpas": "no le prestan", // Préstamo de carpas
  "En los últimos siete años, las": "pongan", // Truchas de la laguna
  "Todos los lectores con carné p": "no se sabe", // Carné de la biblioteca
  "Quienes asistan a la charla re": "^Rocío recibirá", // Certificado de la charla
  "En los últimos doce años, juni": "también", // Junio seco
  "Todos los inscritos en el conc": "^Wilma recibió", // Pregunta 26 del simulacro Concurso de oratoria
  "Los últimos seis años, el río ": "vuelva", // Pregunta 27 del simulacro El río Coata
  "Todos los músicos de la banda ": "no se sabe", // Pregunta 28 del simulacro Músicos de la banda
  "En los últimos cinco diciembre": "granice", // Pregunta 29 del simulacro Granizo en Mañazo
  "Ningún socio del club de lectu": "lectura", // Club de lectura
  "El último mes, la combi de las": "llegue", // La combi de las 7
  "Todas las llamas del fundo lle": "no se sabe", // Llamas del fundo
  "Los alumnos del turno tarde sa": "^Diego sale del colegio a las 6", // Turno tarde
  "Los últimos diez sábados, la p": "probable", // Pan de anís
  "Todos los jugadores del equipo": "no se sabe", // Chimpunes azules
  "Mi hijo Daniel también ingresó": "alguien", // Predice 3
  "Por fin volvió la luz al barri": "había ido", // Volvió la luz
  "Mi prima sigue trabajando en e": "trabajaba", // Mi prima
  "Mi hermano ya sabe manejar mot": "sabía", // Mi hermano
  "Rosa tampoco fue a la reunión ": "alguien más", // Reunión de padres
  "Dejé de tomar gaseosa en el al": "tomaba", // Gaseosa en el almuerzo
  "Esta vez, Lucía llegó temprano": "llegaba", // Ensayo de la danza
  "Todavía vivimos en la casa de ": "vivían", // La casa de los abuelos
  "Otra vez se fue el agua en la ": "primera", // El agua en la Floral
  "Por fin terminaron la carreter": "esperar", // Carretera a Ayaviri
  "La biblioteca vuelve a abrir l": "abría", // Biblioteca los sábados
  "La profesora Inés ya no enseña": "enseñaba", // La profesora Inés
  "Mi hermano menor también quier": "otra", // Medicina
  "El puente de Capachica sigue c": "días atrás", // El puente de Capachica
  "Hoy, por primera vez, no hubo ": "otras veces", // Cola en el banco
  "El conjunto de sikuris del col": "Nada", // Concurso de sikuris
  "El tren a Cusco nuevamente sal": "^Que antes salía", // Pregunta 36 del simulacro El tren a Cusco
  "Ya no quedan cupos para el tal": "comienzo", // Pregunta 37 del simulacro Taller de teatro
  "Mi abuelo dejó de sembrar papa": "otros", // Pregunta 38 del simulacro El abuelo y la papa
  "Hasta doña Elena vino a la fae": "esperaba", // Pregunta 39 del simulacro Faena del domingo
  "Doña Elena ya no vende papas e": "doña", // Papas en la feria
  "Por fin llegó el bus a la plaz": "esperar", // El bus a la plaza
  "Seguimos sin internet en el au": "falta", // Sin internet
  "La bomba de agua volvió a fall": "antes", // La bomba de agua
  "La feria de Juli es el domingo": "Nada", // Feria de Juli
  "Mi abuela todavía teje sus cho": "tejía", // Chompas de la abuela
  "Anoche me caí al volver por la": "Pedirle", // Predice 4
  "El cuy tiene más proteína que ": "comer", // Cuy en la mesa
  "El año pasado se perdieron die": "vigilada", // Cámaras en la biblioteca
  "Abuelita, tu ají de gallina es": "enseñe", // Carta a la abuela
  "Desde que hay ciclovía, voy al": "bicicleta", // La ciclovía
  "Ayer, tres alumnos se desmayar": "desayunen", // Sin desayuno
  "Este mes, la posta vacuna grat": "vacunen", // Vacuna contra el sarampión
  "El equipo de vóley ganó el tor": "triunfo", // Campeonas de vóley
  "Una botella de plástico tarda ": "Convencer", // Botellas en el lago
  "En junio llegan las heladas al": "serán", // Llega la helada
  "El huerto necesita agua todos ": "Buscar", // El huerto en vacaciones
  "Muchos niños del distrito tuvi": "hiervan", // Agua del caño
  "Las aulas con biblioteca leen ": "donen", // Bibliotecas de aula
  "El viernes vamos a Sillustani.": "abrigo", // Paseo a Sillustani
  "Algunos dicen que el buzo nuev": "directora", // El buzo nuevo
  "Desde el lunes, la biblioteca ": "horario", // Nuevo horario
  "La radio del colegio no tiene ": "rifa", // Pregunta 46 del simulacro La radio del colegio
  "Algunos compradores dicen que ": "traer", // Pregunta 47 del simulacro Bolsas de tela
  "El desfile es en dos semanas.": "ensaya", // Pregunta 48 del simulacro Ensayos de la danza
  "Muchos cuadernos del año pasad": "sobrantes", // Pregunta 49 del simulacro Hojas sobrantes
  "Hasta ahora, las citas se daba": "teléfono", // Citas por teléfono
  "Desde el lunes, la combi 12 ya": "ruta", // Crías de alpaca
  "Algunos piensan que leer en vo": "club", // Leer en voz alta
  "Cada lunes, el río amanece con": "ensuciar", // Basura en el río
  "El domingo, cuarenta comuneros": "Agradecer", // El canal limpio
  "El sábado habrá experimentos c": "Invitar", // Feria de ciencias
};
const firma = datos => datos.hojas[0].oraciones[0].t.slice(0, 30);
const tiene = (t, f) => (f[0] === '^' ? t.replace(/⁠/g, '').startsWith(f.slice(1)) : new RegExp(`(^|[^\\p{L}])${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(t.replace(/[.,;:]/g, '')));

// Todos los ejercicios, tal como los ve el alumno: idea, qué es, firma del texto, alternativas y cuál es la buena.
function ejercicios() {
  const out = [];
  IDEAS.forEach((idea, k) => {
    const p = idea.predice;
    out.push({ k, que: 'predice', firma: firma(p.dibujo.datos), ops: p.opciones.map(o => o.texto), buena: p.opciones.findIndex(o => o.correcta) });
    idea.ejemplos.forEach((e, i) => {
      if (e.nivel === 1) { out.push({ k, que: `ejemplo ${i + 1}`, firma: firma(e.figura.datos), version: e.figura.datos.frase.t, si: plano(e.respuesta) === 'Sí' }); return; }
      out.push({ k, que: `ejemplo ${i + 1}`, firma: firma(e.figura.datos), ops: e.alternativas, buena: LETRAS.indexOf(plano(e.respuesta)[0]), nivel: e.nivel });
    });
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s), d = r.dibujo.datos; out.push({ k, que: `resuelve ${s}`, firma: firma(d), ops: d.alternativas.map(a => a.t), buena: LETRAS.indexOf(plano(r.respuesta)[0]), L: plano(r.respuesta)[0] }); }
    for (let s = 0; s < 12; s++) { const r = idea.ahoraTu.generar(s); out.push({ k, que: `ahora ${s}`, firma: firma(r.dibujo.datos), ops: r.opciones.map(o => o.texto), buena: r.opciones.findIndex(o => o.correcta), d: r.dibujo.datos }); }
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

test('juez aparte: en cada ejercicio, una sola alternativa trae lo que la clave pide, y es la que la unidad da por buena', () => {
  for (const x of TODOS) {
    const f = CLAVE[x.firma];
    assert.ok(f, `idea ${x.k + 1} ${x.que}: el juez no conoce «${x.firma}»`);
    if (x.version !== undefined) { assert.equal(tiene(x.version, f), x.si, `idea ${x.k + 1} ${x.que}: «${x.version}»`); continue; }
    const b = x.ops.flatMap((o, j) => (tiene(o, f) ? [j] : []));
    assert.deepEqual(b, [x.buena], `idea ${x.k + 1} ${x.que} «${x.firma}»: ${x.ops.join(' | ')}`);
  }
});

// Fugas de forma (auditorías de Plan de redacción, Eliminación de oraciones y Tipología): se mide en palabras y en letras.
const CON = /(^|[^\p{L}])(aunque|porque|como|pero|pese|sin embargo|aun así|por eso|salvo|si|luego|después|primero|tras|mientras|cuando)($|[^\p{L}])/iu;
test('fugas: la correcta no se adivina por ser la más larga, la más corta, la que más o menos repite el texto, la que trae conector ni por las marcas propias de la unidad (entre azar − 10 y azar + 10 puntos, en total y por idea)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const texto = x => {
    const ej = x.que.startsWith('ejemplo') ? IDEAS[x.k].ejemplos[+x.que.split(' ')[1] - 1].figura.datos : null;
    const d = ej || x.d || (x.que === 'predice' ? IDEAS[x.k].predice.dibujo.datos : IDEAS[x.k].resuelve.generar(+x.que.split(' ')[1]).dibujo.datos);
    return d.hojas.flatMap(h => h.oraciones.map(o => o.t)).join(' ');
  };
  const regla = (x, val, mayor) => { const v = x.ops.map(val), m = mayor ? Math.max(...v) : Math.min(...v), g = v.flatMap((y, j) => (y === m ? [j] : [])); return g.includes(x.buena) ? 1 / g.length : 0; };
  // La que trae una marca, entre las que la traen (si todas o ninguna la traen, es el azar).
  const grupo = (x, re) => { const g = x.ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; };
  const reglas = {
    'la más larga (palabras)': x => regla(x, Kit.palabras, true), 'la más corta (palabras)': x => regla(x, Kit.palabras, false),
    'la más larga (letras)': x => regla(x, o => o.length, true), 'la más corta (letras)': x => regla(x, o => o.length, false),
    'la que más repite': x => { const t = new Set(norm(texto(x))); return regla(x, o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }, true); },
    'la que menos repite': x => { const t = new Set(norm(texto(x))); return regla(x, o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }, false); },
    // La que trae un conector, entre las que lo traen (si todas o ninguna lo traen, es el azar).
    'la que dice «probable»': x => grupo(x, /probab/i),
    'la que dice «no se sabe» o «nada»': x => grupo(x, /no se sabe|(^|[^\p{L}])nada($|[^\p{L}])/iu),
    'la que dice «antes» o «ya»': x => grupo(x, /(^|[^\p{L}])(antes|ya)($|[^\p{L}])/iu),
    'la que pide': x => grupo(x, /^(pedir|invitar|animar|convencer|convocar|buscar|aconsejar)/i),
    'la que informa': x => grupo(x, /^(informar|contar|describir|explicar|mostrar|decir|avisar|comparar)/i),
    'la que trae conector': x => { const g = x.ops.flatMap((o, j) => (CON.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; },
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
    const azar = xs.reduce((a, x) => a + 1 / x.ops.length, 0) / xs.length;
    for (const [r, f] of Object.entries(reglas)) {
      const ac = xs.reduce((a, x) => a + f(x), 0) / xs.length;
      if (process.env.FUGAS) console.log(`FUGA ${nombre} | ${r} | ${(100 * ac).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
      assert.ok(ac <= azar + 0.1, `${nombre}: ${r} acierta ${(100 * ac).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %)`);
      // Al revés también es fuga (auditoría del 3 dic): si una regla casi nunca acierta, descartar esa opción ayuda sin leer.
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
    assert.equal(firma(t.dibujo.datos), firma(j.datos));
    assert.equal(t.dibujo.datos.soporte, j.datos.soporte);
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
  test(`idea ${k} · «Ahora tú» no repite un texto de la predicción, de «Así se resuelve», de los ejemplos ni del juego`, () => {
    const ahora = new Set(TODOS.filter(x => x.k === k0 && x.que.startsWith('ahora')).map(x => x.firma));
    const otros = TODOS.filter(x => x.k === k0 && !x.que.startsWith('ahora')).map(x => x.firma);
    const ini = Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    otros.push(firma(idea.juega.dibujo(ini).datos));
    for (const o of otros) assert.ok(!ahora.has(o), o);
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

test('R1: el glosario no trae la respuesta de ninguna predicción (la sala A, Marta y la cooperativa, «también» y el ingreso, la luz de la calle)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['sala', 'taller', 'marta', 'socia', 'cooperativa', 'quinua', 'también', 'ingres', 'universidad', 'alcalde', 'poste', 'calle']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_» ni «^» crudos', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de la lista de hechos ya usados en la app', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 4);
  for (const i of IDEAS) assert.ok(i.mundo.fuente.length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  // Machu Picchu sí sale (idea 3), pero por otro hecho que el de Eliminación de oraciones (la obra de los incas que no
  // se ve): aquí es la palabra «descubrió» y lo que supone.
  for (const w of ['quipu', 'PARE', 'Dewey', 'octógono', 'Wright']) assert.ok(!todo.includes(w), w);
});

// ---------- Auditoría y lector en frío (cierre delegado, 3 dic) ----------
// Lo que el alumno lee al elegir una opción incorrecta: su `siFuera` en Predice, «En el mundo» y «Ahora tú».
const siFueras = () => IDEAS.flatMap(i => [
  ...i.predice.opciones, ...i.mundo.pregunta.opciones,
  ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat(),
].filter(o => !o.correcta).map(o => o.siFuera));
// Todo lo que se ve de los ejercicios: enunciados, figuras, alternativas, soluciones y pasos.
const visible = () => JSON.stringify(IDEAS.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos,
  Array.from({ length: 6 }, (_, s) => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]), (k, v) => (typeof v === 'function' ? undefined : v));

test('auditoría: ningún «siFuera» lleva dos «pero» (la familia ya abre con «…, pero»: el porqué no repite el «pero»)', () => {
  for (const t of siFueras()) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(t), t);
});

test('lector en frío: el número de la pregunta del simulacro es el de su tarjeta (11 a 15 en cada idea; las hojas, 16 a 19)', () => {
  for (const i of IDEAS) {
    i.ejemplos.forEach((e, k) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${k + 1} del simulacro`), `${i.id} ${k + 1}: ${e.enunciado}`); assert.equal(e.figura.datos.numero, k + 1); } });
    for (let s = 0; s < 4; s++) assert.ok(/^Pregunta 1[6-9] del simulacro/.test(i.resuelve.generar(s).enunciado), i.resuelve.generar(s).enunciado);
  }
});

test('lector en frío: «Ilave» no sale (con la letra de la app se lee «llave»)', () => {
  assert.ok(!/Ilave/.test(visible()));
});

test('lector en frío: los Datos definen lo que nombran el título y la respuesta (contradice; sin respaldo y fuerza justa)', () => {
  const [d1, d2] = IDEAS;
  assert.ok(d1.ejemplos[0].datos.some(l => /^Contradice:/.test(l)), 'idea 1: «Contradice»');
  assert.ok(d2.ejemplos[0].datos.some(l => /^Sin respaldo:/.test(l)), 'idea 2: «Sin respaldo»');
  assert.ok(d2.ejemplos[0].datos.some(l => /^Fuerza justa:/.test(l)), 'idea 2: «Fuerza justa»');
});

test('lector en frío: la misión de Juega nombra lo que se elige con el control (en la idea 3, una palabra)', () => {
  const j = IDEAS[2].juega;
  assert.ok(/palabra/.test(j.mision.texto) && !/oración/.test(j.mision.texto), j.mision.texto);
});

test('auditoría: datos del mundo creíbles (la UE no deja «sin azúcares añadidos» en jugos desde 2015; junio, no octubre, es el mes seco del altiplano)', () => {
  const m1 = JSON.stringify(IDEAS[0].mundo);
  assert.ok(!/jugo/i.test(m1), 'el ejemplo de la etiqueta no es un jugo');
  assert.ok(!/octubre fue el mes más seco/.test(visible()));
});

test('auditoría: las opciones «contradicen» de verdad (la que se explica con «supone lo contrario» choca con el supuesto)', () => {
  // «Seguimos sin internet» no choca con que antes hubiera internet; sí con que ayer lo hubiera.
  const sin = Array.from({ length: 6 }, (_, s) => IDEAS[2].ahoraTu.generar(s)).find(a => /Seguimos sin internet/.test(JSON.stringify(a.dibujo)));
  assert.ok(sin && !sin.opciones.some(o => o.texto === 'Que antes sí tenían internet en el aula.'));
  // Una trampa de «dar por seguro» (RVR2) solo va donde el texto trae un patrón de casos.
  for (const i of IDEAS) for (let s = 0; s < 6; s++) for (const o of i.ahoraTu.generar(s).opciones) {
    if (o.error === 'RVR2') assert.ok(/[Úú]ltim|seguidos|Durante|Desde que/.test(JSON.stringify(i.ahoraTu.generar(s).dibujo)), o.texto);
  }
});
