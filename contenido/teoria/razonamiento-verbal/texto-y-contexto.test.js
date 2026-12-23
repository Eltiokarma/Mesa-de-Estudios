// Pruebas propias de «Texto y contexto» (además del validador común de contenido/teoria/teoria.test.js). Miran las
// cuatro ideas, rehechas por el contrato en la etapa 18 (docs/etapa18/propuesta-razonamiento-verbal.texto-y-contexto.md),
// con las reglas de las auditorías de verbal (el modelo es textos-discontinuos.test.js):
//   R1. El glosario se lee antes de jugar: no trae la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el mensaje en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo.
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (un trozo que solo trae la lectura defendible de cada mensaje, escrita el 22 dic
//   leyendo cada mensaje con su pregunta; «^» pide que la alternativa empiece así y «=» que sea esa) confirma la
//   respuesta de cada ejercicio sin usar las funciones de la unidad. Las fechas de la idea 2 se rehacen abajo, con un
//   calendario escrito aparte.
//   Fugas: ni la más larga, ni la más corta, ni la que más o menos repite el mensaje, ni las marcas de forma aciertan más
//   que el azar más 10 puntos ni menos que el azar menos 10, en la unidad y por idea.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./texto-y-contexto.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['emisor-destinatario', 'deicticos', 'registro', 'misma-frase'];
const LETRAS = 'ABCDE';

// La clave: por mensaje (su nombre), lo que solo trae la lectura defendible. En el nivel 1, la frase que se juzga es
// correcta si y solo si trae ese trozo.
const CLAVE = {
  // Idea 1: quién escribe y para quién
  'Mensaje de la Dirección': '^A los cuatro alumnos', // Predice: el chat es de cuatro alumnos, uno por aula, y les pide recoger
  'Aviso de la posta': 'madres de familia',
  'Mensaje de Carla': 'Carla escribe',
  'Papel en la combi': 'pasajeros',
  'Nota reenviada': 'tutor Félix',
  'Cartelito del baño': 'lo escribe el personal',
  'Mensaje de la tutora': 'familias',
  'Papel en el portón': '=La familia Huanca',
  'Mensaje de Gabriel': 'entrenadora',
  'Aviso del comedor': 'integran',
  'Mensaje de la profe': '^A Andrés',
  'Aviso de la parroquia': 'a los padrinos de bautizo',
  'Mensaje del delegado': 'Sonia Cruz',
  'Papel en la cancha': 'juegan',
  'Mensaje de la prima': '^Fiorella',
  'Carta de la alcaldía': '^Al presidente',
  'Papel en la tienda': '^Don Julio',
  'Nota para la señora Rosa': 'señora Rosa',
  'Mensaje del club': 'profesor Hugo',
  'Cartel del mercado': 'venden',
  'Mensaje de la abuela': 'abuela Juana',
  'Papel del taller': 'estudian',
  'Mensaje de Sara': '^Sara',
  'Notita en la refrigeradora': '^A Kevin',
  'Afiche de la biblioteca': 'Municipalidad',
  'Mensaje del hermano': '^Tito',
  // Idea 2: aquí, mañana y nosotros (las fechas, además, las rehace FECHAS)
  'Mensaje reenviado': '=El 15 de mayo', // Rosa escribe el 14; Luis reenvía el 16
  'Papel en la peluquería': 'es el 24 de junio',
  'Mensaje de Yeni': '1 de mayo',
  'Nota del grupo': 'son Liz',
  'Papel en el taller': 'no se puede fijar',
  'Aviso de la feria': 'patio del colegio',
  'Mensaje de la tía': '1 de agosto',
  'Cartel de la bodega': 'no tiene fecha',
  'Plan de la brigada': '=Hernán y Kati',
  'Papel del consultorio': '=La doctora Ana',
  'Mensaje de Wilber': '=El 1 de enero',
  'Papel en la sastrería': '2 de diciembre',
  'Mensaje de la comisión': '=Los de la comisión, el 15 de febrero',
  'Aviso de la biblioteca': 'no tiene fecha',
  'Carta de Elisa': '=En Arequipa; el 1 de abril',
  'Aviso del grifo': '1 de noviembre',
  'Mensaje del entrenador': '1 de setiembre', // agosto tiene 31 días (antes, 28 de febrero sin año: ¿bisiesto?)
  'Papel en el puesto': 'Condori',
  'Postal desde Cusco': '=El 2 de enero',
  'Mensaje del barrio': '^Por el jirón Lima, el 11',
  'Mensaje del abuelo': '=El 1 de enero',
  'Papel en la academia': '=El 20 de agosto',
  'Nota en la mesa': 'papá y la abuela',
  'Mensaje de Erika': '2 de julio',
  'Cartel de la chacra': 'Los Pinos',
  'Mensaje de la delegada': '31 de marzo',
  // Idea 3: el trato cambia con quien lee
  'Nota en la agenda': 'quien enseña', // Predice: usted + «tareas que dejó en clase»
  'Mensaje a la profesora': 'trata de usted',
  'Mensaje de Brayan': 'es informal',
  'El puente': 'piden lo mismo',
  'Mensaje a la abuela': 'trato de tú',
  'Solicitud de vacante': 'registro formal',
  'Mensaje de Sofía': 'profesor de Física',
  'Espérame': '^¡Jhon',
  'La carpa': 'Solo el trato',
  'Papel en la oficina': 'ruega',
  'Mensaje del papá de Ruth': 'guarda distancia',
  'Nota del cuaderno de control': 'profesora de Lucas',
  'Mensaje de Miguel': 'llama',
  'El patio': 'solicitamos',
  'Mensaje del gerente': '^Estimado',
  'La escalera': '^El trato',
  'Nota de justificación': 'Gómez, de usted',
  'El poste de luz': 'le solicito',
  'La regla de tres': '^Piden lo mismo',
  'Mensaje de Dina': 'disculpe',
  'Nota del permiso': 'saluda',
  'Mensaje de Rafo': 'amigo',
  'La constancia': 'solicito mi',
  'La cita del abuelo': '^El trato',
  'Papel en el aula': '=A sus alumnos, con trato cercano',
  'Mensaje al dueño': '=A don Fermín, de usted',
  // Idea 4: la misma frase, otra acción
  'En el restaurante': '=Le pide sal al mozo', // Predice: papas sin sal, llama al mozo
  'En el bus': 'ofrece su asiento',
  'En la cocina': 'le pide que la cierre',
  'En la puerta': 'reclama la tardanza',
  'En el examen': 'que se callen',
  'En la chacra': 'advierte',
  'La música': 'baje la música',
  'El bus espera': 'apura',
  'La bicicleta': 'niega',
  'El cumpleaños': 'saluda',
  'El paradero': 'que pare',
  'La ventana': '=Le pide que cierre la ventana',
  'El trabajo en grupo': '=Lucho reclama que Rita no ayudó',
  'Las risas': 'silencio porque',
  'El turista': 'indique',
  'La tarea': '^Le reclama',
  'El viento helado': '=Le pide que cierre la puerta',
  'La demora': '^Reclama',
  'La hora del cierre': 'que salgan',
  'El último pan': 'Carlos rechaza el pan',
  'El aula': '^Pide silencio',
  'La panera': 'que le pase',
  'La libreta': '^Le reclama',
  'La chompa': 'se ponga',
  'El letrero amarillo': '^Advierte',
  'La invitación': '^Rechaza',
};
const firma = d => d.nombre;
const limpio = s => String(s).replace(/⁠/g, '').toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ').trim();
const tiene = (t, f) => {
  if (f[0] === '=') return limpio(t) === limpio(f.slice(1));
  if (f[0] === '^') return limpio(t).startsWith(limpio(f.slice(1)));
  return new RegExp(`(^|[^\\p{L}\\p{N}])${limpio(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(limpio(t));
};

// Todos los ejercicios, tal como los ve el alumno: idea, qué es, mensaje, alternativas y cuál es la buena.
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
// Todo lo que escribe un mensaje (títulos de hoja y oraciones; el lugar va aparte).
const textoDoc = d => d.hojas.flatMap(h => [h.titulo || '', ...h.oraciones.map(o => o.t)]).join(' ');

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
  // Ningún mensaje sale en dos ejercicios distintos (las semillas de «Ahora tú» y «Así se resuelve» se repiten).
  const usos = {};
  for (const x of TODOS) (usos[x.firma] = usos[x.firma] || new Set()).add(x.que.replace(/ \d+$/, ''));
  for (const [n, u] of Object.entries(usos)) assert.equal(u.size, 1, `«${n}» sale en ${[...u].join(' y ')}`);
  assert.equal(Object.keys(usos).length, Object.keys(CLAVE).length, 'la clave tiene mensajes que ya no salen');
});

// Las fechas de la idea 2, rehechas con un calendario escrito aquí (2026 no es bisiesto), sin Date ni la unidad: la
// fecha del mensaje, cuántos días se mueve la palabra y la respuesta que la clave da por buena.
const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const NOMBRES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
function mover(d, m, n) {
  while (n > 0) { d++; if (d > DIAS_MES[m]) { d = 1; m = (m + 1) % 12; } n--; }
  while (n < 0) { d--; if (d < 1) { m = (m + 11) % 12; d = DIAS_MES[m]; } n++; }
  return `${d} de ${NOMBRES[m]}`;
}
const FECHAS = {
  'Mensaje reenviado': ['14 de mayo', 1], 'Mensaje de Yeni': ['30 de abril', 1], 'Mensaje de la tía': ['31 de julio', 1],
  'Papel del consultorio': ['5 de marzo', 1], 'Mensaje de Wilber': ['2 de enero', -1], 'Papel en la sastrería': ['30 de noviembre', 2],
  'Mensaje de la comisión': ['14 de febrero', 1], 'Carta de Elisa': ['31 de marzo', 1], 'Aviso del grifo': ['31 de octubre', 1],
  'Mensaje del entrenador': ['31 de agosto', 1], 'Postal desde Cusco': ['3 de enero', -1], 'Mensaje del barrio': ['10 de setiembre', 1],
  'Mensaje del abuelo': ['31 de diciembre', 1], 'Papel en la academia': ['20 de agosto', 0], 'Mensaje de Erika': ['30 de junio', 2],
  'Mensaje de la delegada': ['1 de abril', -1], 'Papel en la peluquería': ['24 de junio', 0],
};
test('fechas de la idea 2: la fecha del mensaje está en el mensaje, y la respuesta buena es esa fecha movida a mano', () => {
  for (const [n, [base, dias]] of Object.entries(FECHAS)) {
    const xs = TODOS.filter(x => x.firma === n);
    assert.ok(xs.length, n);
    const [d, mes] = base.split(' de ');
    const esperada = mover(+d, NOMBRES.indexOf(mes), dias);
    for (const x of xs) {
      assert.ok(textoDoc(x.d).includes(base), `«${n}»: el mensaje no trae ${base}`);
      const buena = x.version !== undefined ? (x.si ? x.version : null) : x.ops[x.buena];
      if (buena !== null && n !== 'Papel del consultorio') assert.ok(buena.includes(esperada), `«${n}»: «${buena}» no es el ${esperada}`);
    }
  }
  // El consultorio pregunta por el día siguiente al papel: la pregunta lo nombra, y la buena es quien atiende «mañana».
  const c = TODOS.find(x => x.firma === 'Papel del consultorio');
  assert.ok(/Mañana atiende la doctora Ana/.test(textoDoc(c.d)));
  assert.equal(mover(5, 2, 1), '6 de marzo');
  // Yeni: el nivel 1 juzga una frase falsa; la verdadera sería el 1 de mayo.
  assert.equal(mover(30, 3, 1), '1 de mayo');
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
    'la que más repite el documento': x => regla(x, rep(x), true), 'la que menos repite el documento': x => regla(x, rep(x), false),
    'la que trae un número': x => grupo(x, /\d/),
    'la que dice «no», «nada» o «ningún»': x => grupo(x, /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?)($|[^\p{L}])/iu),
    'la que trae una palabra absoluta': x => grupo(x, /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?)($|[^\p{L}])/iu),
    'la que trae «:» o «,»': x => grupo(x, /[:,]/),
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
  for (let s = 0; s < 6; s++) { const r = idea.resuelve.generar(s); add(r.dibujo); r.pasos.forEach(p => add(p.dibujo)); const a = idea.ahoraTu.generar(s); add(a.dibujo); add(a.solucion.dibujo); }
  return fs;
};
IDEAS.forEach((idea, k0) => {
  const k = k0 + 1;
  const ini = () => Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura; lo marcado, con fondo; sin verde ni carmín`, () => {
    for (const f of figuras(idea)) {
      const e = f.estado || {};
      for (const [id, c] of Object.entries(e.marcas || {})) if (id !== 'frase') assert.ok(['i', 'o', 'f'].includes(c), `marca ${c}`);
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
  test(`idea ${k} · R5: la primera tarjeta de «Lee» muestra el documento en su soporte, el mismo que abre el juego`, () => {
    const t = idea.lee.tarjetas[0];
    assert.equal(t.pieza, 'rv-soporte');
    const j = idea.juega.dibujo(ini());
    assert.equal(firma(t.dibujo.datos), firma(j.datos));
    assert.equal(t.dibujo.datos.soporte, j.datos.soporte);
  });
  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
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
  test(`idea ${k} · «Ahora tú» no repite un documento de la predicción, de «Así se resuelve», de los ejemplos ni del juego`, () => {
    const ahora = new Set(TODOS.filter(x => x.k === k0 && x.que.startsWith('ahora')).map(x => x.firma));
    const otros = TODOS.filter(x => x.k === k0 && !x.que.startsWith('ahora')).map(x => x.firma);
    otros.push(firma(idea.juega.dibujo(ini()).datos));
    for (const o of otros) assert.ok(!ahora.has(o), o);
  });
  test(`idea ${k} · los Datos son los mismos en toda la idea y definen lo que nombra la pregunta`, () => {
    const d = idea.ejemplos[0].datos;
    assert.equal(d.length, 3);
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

test('R1: el glosario y las tarjetas de «Lee» no traen la respuesta de ninguna predicción', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  const lee = IDEAS.map(i => plano(i.lee.tarjetas.map(t => [t.titulo, t.texto]))).join(' ').toLowerCase();
  for (const t of [g, lee]) for (const w of ['delegados', 'cuatro alumnos', 'sillustani', '15 de mayo', 'rosa', 'luis', 'joaquín', 'quien enseña', 'tareas', 'sal', 'mozo']) {
    assert.ok(!new RegExp(`(^|[^\\p{L}])${w}($|[^\\p{L}])`, 'u').test(t), w);
  }
  // Ni la misión ni la leyenda del juego nombran la respuesta de su predicción.
  const juego = JSON.stringify(IDEAS.map(i => [i.juega.consigna, i.juega.mision.texto, i.juega.leyenda]));
  for (const w of ['delegad', 'mayo', 'enseña', 'traiga sal']) assert.ok(!juego.includes(w), w);
});

test('texto visible: sin «_», «^», «undefined», «NaN» ni «[object Object]»', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario);
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
  assert.ok(!/undefined|NaN|\[object Object\]/.test(t));
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de la lista de hechos ya usados en la app', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 4);
  for (const i of IDEAS) assert.ok(JSON.stringify(i.mundo.fuente).length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  for (const w of ['Nightingale', 'Crimea', 'quipu', 'Dewey', 'Wright', 'Rosetta']) assert.ok(!todo.includes(w), w);
});

const visible = () => JSON.stringify(IDEAS.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos,
  Array.from({ length: 6 }, (_, s) => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]), (k, v) => (typeof v === 'function' ? undefined : v));

test('ningún «siFuera» lleva dos «pero» (la familia ya abre con «…, pero»)', () => {
  const sis = IDEAS.flatMap(i => [...i.predice.opciones, ...i.mundo.pregunta.opciones, ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat()].filter(o => !o.correcta).map(o => o.siFuera));
  for (const t of sis) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(t), t);
});

test('el número de la pregunta del simulacro es el de su tarjeta, y «Ilave» no sale (se leería «llave»)', () => {
  IDEAS.forEach((i, k0) => {
    const base = 10 * k0;
    i.ejemplos.forEach((e, k) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${base + k - 9} del simulacro`), `${i.id} ${k + 1}: ${e.enunciado}`); assert.equal(e.figura.datos.numero, base + k - 9); } });
    for (let s = 0; s < 4; s++) assert.equal(i.resuelve.generar(s).dibujo.datos.numero, base + 6 + s);
  });
  assert.ok(!/Ilave/.test(visible()));
});

test('ningún mensaje lleva «De:» ni «Para:»: quién escribe y a quién se lee en el mensaje, no en un rótulo', () => {
  for (const x of TODOS) for (const h of x.d.hojas) { assert.ok(!h.de && !h.para, x.firma); }
});

test('las predicciones no se responden copiando una línea del mensaje', () => {
  for (const i of IDEAS) {
    const buena = limpio(i.predice.opciones.find(o => o.correcta).texto), doc = limpio(textoDoc(i.predice.dibujo.datos));
    assert.ok(!doc.includes(buena.replace(/^(a|al) /, '')), `${i.id}: «${buena}» está tal cual en el mensaje`);
  }
});

test('el laboratorio conserva sus tres mesas y sus ids, y cada idea nueva o rehecha tiene mesa', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['calendario', 'deicticos', 'emisor-destinatario']);
  assert.deepEqual(Object.keys(def.laboratorioIdeas), ['calendario', 'deicticos', 'emisor-destinatario']);
  const conMesa = new Set(Object.values(def.laboratorioIdeas).flat());
  for (const id of IDS.slice(0, 3)) assert.ok(conMesa.has(id), id);
  // Las mesas siguen dibujando con rv-texto, como antes.
  for (const m of def.laboratorio) assert.equal(m.pieza, 'rv-texto');
});

test('los códigos de error de todas las trampas están registrados, y los nuevos son RVH1 a RVH9', () => {
  const cods = new Set();
  for (const i of IDEAS) {
    for (const o of [...i.predice.opciones, ...i.mundo.pregunta.opciones]) if (!o.correcta) cods.add(o.error);
    for (let s = 0; s < 6; s++) for (const o of i.ahoraTu.generar(s).opciones) if (!o.correcta) cods.add(o.error);
  }
  for (const c of cods) assert.ok(codigos[c], c);
  for (let n = 1; n <= 9; n++) assert.ok(codigos[`RVH${n}`], `RVH${n}`);
});

// Auditoría (23 dic): la respuesta de una predicción no se lee tal cual en el mensaje. Ninguna palabra de cinco letras o
// más de la buena aparece en el mensaje (su lugar, su título y su texto). Con el chat «Delegados de aula» y la buena «A los
// delegados de cada aula», fallaba.
test('Predice de la idea 1: la buena no se lee tal cual en el mensaje', () => {
  const I = IDEAS.find(i => i.id === 'emisor-destinatario'), d = I.predice.dibujo.datos;
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const msg = norm([d.lugar, d.nombre, ...d.hojas.flatMap(h => [h.titulo || '', ...h.oraciones.map(o => o.t)])].join(' '));
  const buena = I.predice.opciones.find(o => o.correcta).texto;
  for (const w of norm(buena).split(/[^a-z0-9]+/).filter(w => w.length >= 5)) assert.ok(!msg.includes(w), `«${w}» está en el mensaje`);
});

// Lector en frío, ronda 1 (23 dic): cada arreglo con su prueba.
test('ronda 1: una definición de emisor (quien produce el mensaje), la misma en la teoría y en la práctica', () => {
  const gen = require('../../../plantillas/situacion-comunicativa/generador.js');
  const I = IDEAS.find(i => i.id === 'emisor-destinatario');
  const d = I.resuelve.generar(0).datos;
  assert.ok(/^Emisor: quien produce/.test(d[0]), d[0]);
  assert.deepEqual(gen.generar(0, { idea: 'emisor-destinatario' }).datos, d);
});

test('ronda 1: ninguna fecha de fin de febrero sin año (¿bisiesto?), ni en la teoría ni en la práctica', () => {
  const gen = require('../../../plantillas/situacion-comunicativa/generador.js');
  const t = JSON.stringify(IDEAS.map(i => [i.ejemplos, [0, 1, 2, 3].map(s => [i.resuelve.generar(s), i.ahoraTu.generar(s)])])) + JSON.stringify(gen.BANCO);
  assert.ok(!/2[89] de febrero/.test(t));
});

test('ronda 1: las lecturas de nivel 1 no empiezan con comillas (se ven «««…»)', () => {
  for (const i of IDEAS) for (const e of i.ejemplos.filter(e => e.nivel === 1)) assert.ok(!/^«/.test(e.figura.datos.frase.t), e.figura.datos.frase.t);
});

test('ronda 1: «El puente» cambia de usted a tú, como dice su resuelto', () => {
  const e = IDEAS.find(i => i.id === 'registro').ejemplos.find(x => x.titulo === 'El puente');
  const v2 = e.figura.datos.hojas[1].oraciones.map(o => o.t).join(' ');
  assert.ok(/\b(Oye|arregla)\b/.test(v2) && !/\b(Oiga|arregle)\b/.test(v2), v2);
});

test('ronda 1: ningún mensaje lleva el nombre de la mascota (Iris), y «En el mundo» de la idea 3 no se contradice en las fechas', () => {
  assert.ok(!/\bIris\b/.test(JSON.stringify(IDEAS.map(i => [i.ejemplos, [0, 1, 2, 3, 4, 5].map(s => i.ahoraTu.generar(s))]))));
  const m = IDEAS.find(i => i.id === 'registro').mundo.parrafos.join(' ');
  assert.ok(!(/cuatro siglos/.test(m) && /XVII/.test(m)));
});

test('ronda 1: el dibujo de «La regla» solo usa colores que su fórmula explica', () => {
  for (const i of IDEAS) {
    const usados = new Set(Object.values((i.regla.dibujo.estado || {}).marcas || {}).map(c => `c-${c}`));
    const formula = new Set(i.regla.ecuacion.filter(x => x && x.v).map(x => x.v));
    for (const c of usados) assert.ok(formula.has(c), `${i.id}: ${c} sin leyenda`);
  }
});

// Segunda auditoría (23 dic). Cada prueba falla con la versión anterior.
const IDEAS_2 = require('./texto-y-contexto.js').ideas;
const plano2 = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano2).join('') : x && x.t !== undefined ? String(x.t) : x && x.texto !== undefined ? plano2(x.texto) : '');
test('segunda auditoría: un dato del mundo sin cotejar no se afirma (la firma de Carter en el disco de las Voyager)', () => {
  const m = IDEAS_2[0].mundo;
  assert.ok(!/firm/i.test(JSON.stringify([m.parrafos, m.pregunta])), 'el disco «firmado» no se pudo cotejar: se quita');
});
test('segunda auditoría: «Cartel de la bodega» no deja defender «el día en que alguien lo lee» (el cartel ya está guardado)', () => {
  const e = IDEAS_2[1].ejemplos.find(x => x.titulo === 'Cartel de la bodega');
  assert.match(e.enunciado, /guardado/);
  assert.match(e.figura.datos.lugar, /Depósito/);
});
test('segunda auditoría: quien firma y el verbo concuerdan, y «el trato» no dice que todo lo demás quedó igual', () => {
  const todo = JSON.stringify(IDEAS_2.map(i => [i.ejemplos, Array.from({ length: 6 }, (_, s) => i.ahoraTu.generar(s)), Array.from({ length: 4 }, (_, s) => i.resuelve.generar(s))]));
  assert.ok(!/dejé el recibo/.test(todo), 'firma una familia: «dejamos»');
  assert.ok(!/lo demás,? (es )?igual|nada más'/.test(todo) && !/de usted pasa a tú, nada más/.test(todo), 'también cambia el saludo: se afirma solo que el pedido es igual');
  assert.ok(!/(papel|aviso|nota|afiche|cartelito|mensaje|reenviad[oa]|comillas) firma «/.test(todo), '«el aviso firma» no: lleva la firma');
  assert.ok(!/le da el papel que no tiene/.test(todo), '«papel» se confunde con la hoja');
});
test('segunda auditoría: la mesa «Quién habla y a quién» no dice que Lucía pide lo mismo (a la amiga le pide ayuda), y el laboratorio no usa «referente»', () => {
  const lab = JSON.stringify(require('./texto-y-contexto.js').laboratorio, (k, v) => (typeof v === 'function' ? String(v) : v));
  assert.ok(!/pide lo mismo|Lo que pide es igual|El pedido es el mismo en las tres/.test(lab));
  assert.ok(!/referente/.test(lab.replace(/\/\/[^\n]*/g, '')), '«referente» es de Cohesión y coherencia');
});
