// Pruebas propias de «El texto y sus tipos» (además del validador común de contenido/teoria/teoria.test.js). Miran
// las cinco ideas, rehechas por el contrato en la etapa 12 (3 dic; docs/etapa12/propuesta-verbal.md). Salen de las
// reglas que dejaron las auditorías de verbal (rutinas/auditoria/) y de las lecciones de las etapas 10 y 11:
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Tipología: un juez aparte (la clave de abajo, escrita leyendo cada texto, sin las funciones de la unidad) confirma la
//   respuesta de cada ejercicio; ninguna regla que no lee (la más larga, la más corta) acierta más que el azar más 10
//   puntos; dos incorrectas no comparten código.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./tipologia-textual.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['normas-textualidad', 'proposito', 'explicar-o-defender', 'tipo-dominante', 'niveles'];
const titulo = d => { const h = ((d && (d.datos || d)).hojas || [])[0] || {}; return h.titulo || ''; };

// Juez aparte (3 dic, leído en scratchpad e12/rv/dump.txt): la respuesta de cada texto por su título.
// Idea 1: ok (funciona), suelto (no tratan de lo mismo), sinsit (falta la situación).
const C1 = {
  'El cartel del baño': 'ok', 'La biblioteca': 'ok', Aviso: 'suelto', 'La hoja del patio': 'sinsit', 'Queso fresco': 'ok', 'El mensaje a Diana': 'sinsit',
  'El jardín de Lampa': 'ok', 'El agua': 'suelto', 'La hoja de la banca': 'sinsit', Recomendaciones: 'suelto', Cumpleaños: 'ok',
  'Se busca chompa': 'ok', 'La plaza': 'suelto', 'El cartón de la carretera': 'sinsit', 'Mi tarea': 'suelto', 'El papel del poste': 'sinsit',
  'Mañana no hay clases': 'ok', Noticias: 'suelto', 'El papel de la calle': 'sinsit', 'Turno de limpieza': 'ok',
  'Fui a la cancha': 'ok', 'La puerta de la posta': 'ok', 'Feria del libro': 'suelto', 'Reunión de padres': 'suelto', 'El mensaje a Pablo': 'sinsit', 'El mensaje a Rocío': 'sinsit',
};
// Ideas 2 y 4: el tipo del texto.
const C24 = {
  'Mi abuela Juana': 'desc', 'El primer día': 'narr', 'Mi cuarto': 'desc', 'La alpaca': 'expo', 'Bicicletas al colegio': 'arg', 'Granizo en la feria': 'narr',
  'El mercado al amanecer': 'desc', 'El año bisiesto': 'expo', 'La quinua de Rosa': 'narr', 'Un filtro para el caño': 'arg', 'La balsa de mi tío': 'desc',
  'Las bolsas del mercado': 'arg', 'El viaje a Taquile': 'narr', 'La sal de Maras': 'expo', 'La casa del abuelo': 'desc', 'Los andenes': 'expo',
  'La chompa de Ana': 'desc', 'La final de fulbito': 'narr', 'Bancas para el patio': 'arg', 'El granizo': 'expo',
  'La llama perdida': 'narr', 'El aula de 1.º A': 'desc', 'El eco': 'expo', 'Los perros del barrio': 'arg', 'El arcoíris': 'expo', 'Leer en voz alta': 'arg',
  'El cerro de Sonia': 'narr', 'Casco para la bicicleta': 'arg', 'La nevada': 'narr', 'Cómo se hace el queso': 'expo', 'El primer viaje en tren': 'narr',
  'Agua en la escuela': 'arg', 'La tormenta en el lago': 'narr', 'El puente de la comunidad': 'arg', 'El agua del cuerpo': 'expo', 'Las balsas del muelle': 'desc',
  'Las llantas quemadas': 'arg', 'Quinua en el desayuno': 'arg', 'La carrera de Yuri': 'narr', 'El lago que no se congela': 'expo', 'El taller de don Hilario': 'desc',
  'Los perros en el parque': 'arg', 'Los quince de Elsa': 'narr', 'El ruido de la avenida': 'arg', 'Cómo vuela el cóndor': 'expo', 'El puesto de doña Basilia': 'desc',
  'La biblioteca del aula': 'arg', 'La primera helada': 'narr', 'Semillas que viajan': 'expo', 'El puente colgante': 'desc', 'Jabón en los baños': 'arg', 'La llama': 'expo',
};
// Idea 3: la oración donde el autor toma partido (0: ninguna).
const C3 = {
  'Por qué hiela más en las pampas': 0, 'El recreo largo': 1, 'Colmenas en el huerto': 2, 'El huerto del colegio': 3, 'La biblioteca los sábados': 2, 'El soroche': 0,
  'La feria de los jueves': 4, 'El lago baja': 0, 'El bus de la comunidad': 1, 'El cuy en la comida': 0, 'Agua para el biohuerto': 2,
  'La biblioteca en la tarde': 3, 'Las bolsas de pan': 4, 'Las papas amargas': 0, 'Un semáforo en la esquina': 1, 'La radio del colegio': 2,
  'La feria del libro': 2, 'La fibra de alpaca': 0, 'Las bancas de la plaza': 4, 'Leer en quechua': 1,
  'El reloj de sol': 0, 'El caño de la cancha': 2, 'Clases de natación': 3, 'La vicuña': 0, 'El aniversario': 1, 'Internet en la biblioteca': 4,
};
// Idea 5: el nivel de cada pregunta, leída contra su texto.
const C5 = {
  '¿Por qué cambia la hora de entrada?': 'lit', '¿Dónde se entregan los cuentos?': 'lit', '¿Puede participar un alumno de 1.º?': 'inf',
  '¿Es un buen premio para un concurso de cuentos?': 'crit', '¿A qué hora empiezan las clases?': 'lit', '¿Cuántos días por semana podrá regar cada familia?': 'lit',
  '¿Por qué la influenza se contagia más en invierno?': 'lit', '¿Alcanza hoy el agua del canal para regar como el año pasado?': 'inf', '¿A qué hora termina cada clase?': 'inf',
  '¿A qué hora, más o menos, llega el tren a Cusco?': 'inf', '¿Debería prohibirse cortar queñuas para leña?': 'crit', '¿Le cobrarán la vacuna a una abuela de setenta años?': 'inf',
  '¿La queñua aguanta el frío?': 'inf', '¿Vale la pena pagar más por el tren?': 'crit', '¿Es buena idea terminar las clases con un torneo?': 'crit', '¿Qué día se reúne el club?': 'lit',
  '¿Cuánto dinero juntaron entre mayo y junio?': 'inf', '¿Qué pasa con algunos caminos de tierra en febrero?': 'lit', '¿En qué mes es más probable que el bus no llegue?': 'inf',
  '¿Debería el colegio dar clases a distancia en febrero?': 'crit', '¿Qué hay que mostrar para llevarse un libro?': 'lit', '¿Cuántos libros puede llevar una familia de cuatro personas?': 'inf',
  '¿Basta una visita por semana para un pueblo como Ácora?': 'crit', '¿Hasta qué día vacunará la posta?': 'lit', '¿Es justo que la vacuna sea gratis solo para algunos?': 'crit',
  '¿Está bien escrito el aviso para que lo entiendan todos?': 'crit', '¿Cómo es la corteza de la queñua?': 'lit', '¿Cuántas queñuas plantan las comunidades cada año?': 'lit',
  '¿Hacen bien las comunidades al plantar queñuas?': 'crit', '¿A qué hora sale el tren?': 'lit', '¿Qué se sirve en el almuerzo?': 'lit', '¿Por qué alguien elegiría el bus y no el tren?': 'inf',
  '¿Cuándo terminan las clases de ajedrez?': 'lit', '¿Pueden jugar veinte alumnos a la vez, si nadie trae tablero?': 'inf', '¿Cuántas personas puede tener el club en total?': 'inf',
  '¿Leen en el club libros de autores peruanos?': 'inf', '¿Es buena idea llevar una pregunta a cada reunión?': 'crit', '¿Conviene que el club acepte más miembros?': 'crit',
  '¿Qué recibirá el ganador?': 'lit', '¿Sirve un cuento de cuatro páginas?': 'inf', '¿Cuánta agua lleva hoy el canal?': 'lit',
  '¿Es justo repartir el agua por igual entre todas las familias?': 'crit', '¿Hace bien la junta en pedir que no se riegue de noche?': 'crit',
  '¿A cuánto se paga el kilo de botellas?': 'lit', '¿Cuántos kilos juntaron en junio?': 'lit', '¿Es una buena forma de juntar dinero para el aula?': 'crit',
  '¿Deberían comprar otra cosa en vez de una pelota?': 'crit',
};
const OP1 = { ok: 'Sí: en su lugar se entiende completo', suelto: 'No: sus oraciones no tratan de lo mismo', sinsit: 'No: falta saber quién, para quién o cuándo' };
const RESP1 = { ok: 'Funciona', suelto: 'No: no tratan de lo mismo', sinsit: 'No: falta su situación' };
const TIPO = { narr: 'Narrativo', desc: 'Descriptivo', expo: 'Expositivo', arg: 'Argumentativo' };
const NIVEL = { lit: 'Literal', inf: 'Inferencial', crit: 'Crítico' };
const nivelDe = t => { const m = t.match(/«(¿[^»]+\?)»/); return m && C5[m[1]]; };

// Todos los ejercicios con su respuesta, tal como los ve el alumno: [idea, nombre, texto de la respuesta, alternativas o null].
function ejercicios() {
  const out = [];
  IDEAS.forEach((idea, k) => {
    const p = idea.predice;
    out.push({ k, que: 'predice', nombre: titulo(p.dibujo) || 'El cartel del baño', resp: p.opciones.find(o => o.correcta).texto, ops: p.opciones.map(o => o.texto), preg: p.pregunta });
    idea.ejemplos.forEach((e, i) => out.push({ k, que: `ejemplo ${i + 1}`, nombre: e.titulo, resp: plano(e.respuesta).replace(/^[A-E]: /, ''), ops: e.alternativas || null, preg: plano(e.enunciado), nivel: e.nivel }));
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s); out.push({ k, que: `resuelve ${s}`, nombre: plano(r.enunciado).match(/«([^»]+)»/)[1], resp: plano(r.respuesta).replace(/^[A-E]: /, ''), ops: (r.dibujo.datos.alternativas || []).map(a => a.t), preg: plano(r.enunciado), L: plano(r.respuesta)[0] }); }
    for (let s = 0; s < 12; s++) { const r = idea.ahoraTu.generar(s); out.push({ k, que: `ahora ${s}`, nombre: plano(r.pregunta).match(/«([^»]+)»/)[1], resp: r.opciones.find(o => o.correcta).texto, ops: r.opciones.map(o => o.texto), preg: plano(r.pregunta), opciones: r.opciones }); }
  });
  return out;
}
const TODOS = ejercicios();
// Lo que el juez espera, sin usar las funciones de la unidad.
function esperado(x) {
  if (x.k === 0) { const c = C1[x.nombre]; assert.ok(c, `el juez no conoce «${x.nombre}»`); return x.ops && x.ops.length ? OP1[c] : RESP1[c]; }
  if (x.k === 2) { const c = C3[x.nombre]; assert.ok(c !== undefined, `el juez no conoce «${x.nombre}»`); return c ? `En la ${c}` : 'Ninguna'; }
  if (x.k === 4) {
    const pide = (x.preg.match(/es de nivel (literal|inferencial|crítico)\?$/) || [])[1];
    if (pide) { const k = { literal: 'lit', inferencial: 'inf', crítico: 'crit' }[pide]; const b = x.ops.filter(q => C5[q] === k); assert.equal(b.length, 1, x.preg); assert.ok(x.ops.every(q => C5[q]), `el juez no conoce una pregunta de ${x.nombre}`); return b[0]; }
    const n = nivelDe(x.preg); assert.ok(n, `el juez no conoce la pregunta de «${x.preg}»`); return NIVEL[n];
  }
  const c = C24[x.nombre]; assert.ok(c, `el juez no conoce «${x.nombre}»`);
  return null === x.ops || !x.ops || x.ops.length === 4 || x.que === 'predice' ? TIPO[c] : c;
}

test('la unidad tiene las cinco ideas en orden, cada término del glosario trae tres ejemplos y cada idea estrena de 2 a 4', () => {
  assert.deepEqual(IDEAS.map(i => i.id), IDS);
  for (const e of def.glosario) assert.ok((e.ejemplos || []).length >= 3, e.termino);
  for (const [k, l] of Glosario.porIdea(def).entries()) assert.ok(l.length >= 2 && l.length <= 4, `idea ${k + 1}: ${l.length} términos`);
});

test('con calidad 2 (simulada), el validador no encuentra nada (200 semillas) y la unidad no agrega excepciones', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('juez aparte: cada ejercicio tiene la respuesta que dice la clave, y las alternativas la traen una sola vez', () => {
  for (const x of TODOS) {
    let e = esperado(x);
    if ((x.k === 1 || x.k === 3) && x.ops && x.ops.length === 5) {
      // Hojas de examen: la frase del tipo del juez, que empieza como las del examen.
      const pre = { narr: 'el relato', desc: 'la descripción', expo: 'una explicación', arg: 'la defensa' }[e];
      const b = x.ops.filter(o => o.startsWith(pre) && o === x.resp);
      assert.equal(b.length, 1, `idea ${x.k + 1} ${x.que} «${x.nombre}»: la correcta no es de tipo ${e}`);
      continue;
    }
    if (x.ops && x.ops.length) assert.equal(x.ops.filter(o => o === e).length, 1, `idea ${x.k + 1} ${x.que}: «${e}» no está una vez`);
    assert.equal(x.resp, e, `idea ${x.k + 1} ${x.que} «${x.nombre}»`);
  }
});

// Fugas de forma (auditorías de Plan de redacción y Eliminación de oraciones).
test('fugas: la correcta no se adivina por ser la más larga ni la más corta (azar + 10 puntos, en total y por idea)', () => {
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const mide = xs => {
    let L = 0, C = 0, A = 0;
    for (const x of xs) {
      const l = x.ops.map(o => o.length), i = x.ops.indexOf(x.resp), am = l.flatMap((v, j) => (v === Math.max(...l) ? [j] : [])), an = l.flatMap((v, j) => (v === Math.min(...l) ? [j] : []));
      L += am.includes(i) ? 1 / am.length : 0; C += an.includes(i) ? 1 / an.length : 0; A += 1 / l.length;
    }
    return { larga: L / xs.length, corta: C / xs.length, azar: A / xs.length };
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3, 4].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
    const r = mide(xs);
    assert.ok(r.larga <= r.azar + 0.1, `${nombre}: la más larga acierta ${(100 * r.larga).toFixed(0)} % (azar ${(100 * r.azar).toFixed(0)} %)`);
    assert.ok(r.corta <= r.azar + 0.1, `${nombre}: la más corta acierta ${(100 * r.corta).toFixed(0)} % (azar ${(100 * r.azar).toFixed(0)} %)`);
  }
});

// Fuga de «la que repite el texto» (auditoría del 3 dic): en las hojas «El texto es, fundamentalmente,», la frase que
// comparte más palabras con el título y las oraciones no acierta más que el azar más 10 puntos. Antes de corregirla,
// acertaba el 57 % (azar 20 %). Cuenta palabras con contenido, sin tildes.
test('fugas: en las hojas de tipo, la frase que más repite el texto no acierta más que el azar + 10 puntos', () => {
  const VACIAS = new Set('el la los las de del en y a que un una se es no si por con su sus al lo para o como mas'.split(' '));
  const pal = s => (s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-zñ0-9]+/g) || []).filter(w => !VACIAS.has(w));
  const hojas = [];
  def.ideas.forEach((idea, k) => {
    if (k !== 1 && k !== 3) return;
    idea.ejemplos.filter(e => e.alternativas).forEach(e => hojas.push({ texto: plano(e.figura.datos.hojas[0].titulo) + ' ' + e.figura.datos.hojas[0].oraciones.map(o => o.t).join(' '), ops: e.alternativas.map(plano), resp: plano(e.respuesta).slice(3) }));
    for (let s = 0; s < 4; s++) { const r = idea.resuelve.generar(s), d = r.dibujo.datos; hojas.push({ texto: d.hojas[0].titulo + ' ' + d.hojas[0].oraciones.map(o => o.t).join(' '), ops: d.alternativas.map(a => a.t), resp: plano(r.respuesta).slice(3) }); }
  });
  let acierta = 0, azar = 0;
  for (const h of hojas) {
    const tw = new Set(pal(h.texto)), n = h.ops.map(o => pal(o).filter(w => tw.has(w)).length), m = Math.max(...n);
    const top = h.ops.filter((_, j) => n[j] === m);
    acierta += top.includes(h.resp) ? 1 / top.length : 0; azar += 1 / h.ops.length;
  }
  assert.equal(hojas.length, 18);
  assert.ok(acierta / hojas.length <= azar / hojas.length + 0.1, `la que más repite acierta ${(100 * acierta / hojas.length).toFixed(0)} %`);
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
    assert.deepEqual(titulo(t.dibujo), titulo(idea.juega.dibujo(ini)));
    assert.equal(t.dibujo.datos.soporte, idea.juega.dibujo(ini).datos.soporte);
  });
  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
    const cs = idea.juega.controles;
    const grilla = cs.reduce((acc, c) => acc.flatMap(v => c.opciones.map(o => Object.assign({}, v, { [c.id]: o.valor }))), [{}]);
    assert.equal(grilla.filter(v => idea.juega.mision.logrado(v)).length, 1);
    const ini = Object.fromEntries(cs.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.equal(idea.juega.mision.logrado(ini), false);
  });
  test(`idea ${k} · dos incorrectas de una predicción o de un «Ahora tú» no comparten código, y todos están registrados`, () => {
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
    const n3 = idea.ejemplos.filter(e => e.nivel === 3);
    const letras = n3.map(e => plano(e.respuesta)[0]);
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E']);
    n3.forEach((e, i) => assert.equal(plano(e.respuesta).slice(3), e.alternativas['ABCDE'.indexOf(letras[i])], e.titulo));
  });
  test(`idea ${k} · «Ahora tú» no repite un texto de la predicción, de «Así se resuelve», de los ejemplos ni del juego`, () => {
    const ahora = new Set(TODOS.filter(x => x.k === k0 && x.que.startsWith('ahora')).map(x => x.nombre + (k0 === 4 ? x.preg : '')));
    const otros = TODOS.filter(x => x.k === k0 && !x.que.startsWith('ahora')).map(x => x.nombre + (k0 === 4 ? x.preg : ''));
    for (const o of otros) assert.ok(!ahora.has(o), o);
  });
});

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte cada letra cuatro veces', () => {
  const pos = IDEAS.map(i => i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]));
  for (let j = 0; j < 5; j++) assert.equal(new Set(pos.map(p => p[j])).size, 5, `lugar ${j + 1}`);
  const cuenta = {};
  for (const x of TODOS.filter(x => x.que.startsWith('resuelve'))) cuenta[x.L] = (cuenta[x.L] || 0) + 1;
  assert.deepEqual(cuenta, { A: 4, B: 4, C: 4, D: 4, E: 4 });
});

test('R1: el glosario no trae la respuesta de ninguna predicción (ni una palabra que basta, ni una persona descrita, ni «porque» sin postura, ni el trozo más largo, ni un «por qué» literal)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['ocupado', 'una palabra', 'abuela juana', 'una persona concreta', 'porque', 'más larga', 'más oraciones', 'por qué']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_» ni «^» crudos, sin Ilave, sin términos de otras unidades (tesis, emisor, inferencia, idea principal, coherencia)', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
  for (const w of ['Ilave', 'tesis', 'emisor', 'destinatario', 'inferencia', 'idea principal', 'coherencia', 'cohesión', 'conclusión']) assert.ok(!new RegExp(`(^|[^\\p{L}])${w}($|[^\\p{L}])`, 'iu').test(t), w);
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de la lista de hechos ya usados en la app', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 5);
  for (const i of IDEAS) assert.ok(i.mundo.fuente.length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  for (const w of ['quipu', 'PARE', 'Machu Picchu', 'Dewey']) assert.ok(!todo.includes(w), w);
});
