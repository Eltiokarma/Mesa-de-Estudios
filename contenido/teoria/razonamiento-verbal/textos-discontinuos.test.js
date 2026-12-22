// Pruebas propias de «Textos discontinuos e infografías» (además del validador común de contenido/teoria/teoria.test.js).
// Miran las cuatro ideas, rehechas por el contrato en la etapa 17 (docs/etapa17/propuesta-razonamiento-verbal.md), con
// las reglas de las auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es inferencias.test.js):
//   R1. El glosario se lee antes de jugar: no trae la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el documento en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de fila, barra u oración entera con fondo.
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (un trozo que solo trae la lectura defendible de cada documento, escrita el 10 dic
//   leyendo cada documento con su pregunta; «^» pide que la alternativa empiece así y «=» que sea esa) confirma la
//   respuesta de cada ejercicio sin usar las funciones de la unidad. Las cuentas de la idea 2 se rehacen abajo.
//   Fugas: ni la más larga, ni la más corta (en palabras y en letras), ni la que más o menos repite el documento, ni las
//   marcas propias de esta unidad (la que trae un número, la que dice «no», la que trae una palabra absoluta, la que
//   trae «:» o «,») aciertan más que el azar más 10 puntos ni menos que el azar menos 10, en la unidad y por idea.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./textos-discontinuos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['tabla', 'escala', 'texto-y-grafico', 'conclusion'];
const LETRAS = 'ABCDE';

// La clave: por documento (su nombre), lo que solo trae la lectura defendible. En el nivel 1, la frase que se juzga es
// correcta si y solo si trae ese trozo.
const CLAVE = {
  // Idea 1: fila, columna y nota
  'Buses a Arequipa': '^El de las 8:30', // Predice: domingo, el de las 6:00 no sale
  'Menú de la semana': 'martes sirven trucha',
  'Horario de la biblioteca': 'cierra a las 13:00',
  'Lanchas a Taquile': 'vuelve a las 15:30',
  'Tienda escolar': 'docena',
  'Campeonato de fulbito': '9 puntos',
  'Vacunación de mascotas': 'domingo 6, a las 9:00',
  'Colectivos desde Juliaca': 'no dice a qué hora',
  'Entradas al museo': '=S/ 4', // 9 años: no entra en «Niño*» (hasta 6), sí en «Menor de 18»
  'Cosecha de papa': '^600 kg',
  'Préstamo de libros': 'no puede llevársela',
  'Simulacros de marzo': 'Sociales, a las 9:00',
  'Recojo de basura': '=En la zona Norte', // martes feriado: el Sur no tiene recojo
  'Lluvia del verano': '^18 días',
  'Taller de inglés': '^En Intermedio', // Avanzado pide haber aprobado Intermedio
  'Recibo del agua': '13,50',
  'Sala de cómputo': '^Llevar audífonos', // el segundo turno de 5.º A es el jueves*
  'Botes del muelle': 'con el guía incluido',
  'Feria de comidas': 'chairo', // a las 3 de la tarde ya no hay queso frito; la trucha pasa de S/ 10
  'Rutas de combi': '=Cada 40 minutos',
  'Cine del barrio': 'Todas las de la tabla',
  'Granja escolar': '=32 litros',
  'Trámites': '=En la 4',
  'Taller de danza': '=S/ 15',
  'Temperatura de la semana': 'martes, con −4',
  'Campaña de reciclaje': 'no están en kilos',
  // Idea 2: la clave del gráfico
  'Aprobados en el simulacro': '^En 5.º A aprobó una parte mayor', // 60 % de 20 = 12; 45 % de 40 = 18
  'Visitas a la biblioteca': 'mayo hubo más visitas que en junio',
  'Lluvia de enero': 'semana 3 cayeron 30',
  'Peso de las truchas': 'pesan 20 gramos más',
  'Alumnos con bicicleta': 'uno de cada cuatro',
  'Leche acopiada': 'martes se acopió más',
  'Papa vendida': '^4 sacos',
  'Cuotas del club': 'fútbol: 20',
  'Asistencia al taller': '^Ningún día',
  'Temperatura al mediodía': '2 °C más',
  'Refrescos del quiosco': '^27',
  'Matrícula del colegio': 'subió en 60',
  'Ingresantes de la academia': 'aunque una parte menor',
  'Producción de queso': '^En mayo se produjo el doble',
  'Uso del celular': '^12 alumnos',
  'Precio del balón de gas': 'subió S/ 4',
  'Agua del reservorio': '=30 m³ menos',
  'Familias con huerto': 'Llachón: 40',
  'Venta de chompas': '^En julio se vendió el doble',
  'Lectura en vacaciones': 'misma cantidad',
  'Reciclaje de botellas': '^4 kg',
  'Taller de quena': 'falta el tamaño',
  'Visitantes del mirador': '=El sábado',
  'Cosecha de habas': '^600',
  'Pasajeros de la lancha': '^En la semana 2 hubo 30',
  'Almuerzos del comedor': '^70',
  // Idea 3: texto y gráfico se completan
  'Feria del libro': 'Cada día fue más gente',
  'Campaña de arborización': 'según la tabla, en San Juan se plantaron 65',
  'Olimpiada escolar': 'según el gráfico, 5.º B ganó más medallas',
  'Paseo a Sillustani': 'según la tabla, la salida',
  'Feria de artesanías': 'el sábado se vendió más',
  'Club de lectura': 'semana 2 fueron 15',
  'Biohuerto del colegio': '^La lechuga',
  'Carrera escolar': 'terminó en el estadio',
  'Jornada de limpieza': 'bolsas',
  'Taller de robótica': 'junio, con 26',
  'Fruta en el quiosco': '^Subió cada mes',
  'Semana de la lectura': '^Ningún día se prestó más',
  'Campaña de abrigo': 'Qué día se entregará',
  'Feria de ciencias': 'primer puesto a 5.º B',
  'Cloro en las piletas': '=La de la escuela',
  'Viaje de promoción': '=S/ 200', // dos cuotas de S/ 100 vencidas al 31 de julio
  'Reporte del comedor': 'semana 2 se sirvieron más',
  'Biblioteca viajera': 'clase de libros',
  'Campeonato de ajedrez': '=4 puntos',
  'Reciclaje en el barrio': 'cuánto plástico se recogió',
  'Día del logro': 'presentaron un proyecto',
  'Venta de truchas': '^El domingo se vendieron más',
  'Taller de teatro': 'Cuántas veces ensayan',
  'Kermés del colegio': '560', // 70 platos a S/ 8
  'Museo del colegio': '=El sábado 2',
  'Limpieza de la orilla': 'recogieron 34 kilos de plástico',
  // Idea 4: lo que los datos permiten decir
  'Noticias de la cooperativa': 'subió en un año',
  'Encuesta de desayuno': '24 de los 30',
  'Venta de helados': 'octubre se vendieron más helados que en junio',
  'Estantes nuevos': 'subieron de 300 a 360',
  'Torneo de vóley': 'lleva más partidos ganados',
  'Mascotas en casa': 'Entre los 20 encuestados',
  'Horas de sueño': '^Más de la mitad',
  'Tardanzas': 'bajaron todos los meses',
  'Encuesta del recreo': '^Ningún juego',
  'Peso de las mochilas': '^En 5.º hubo más',
  'Uso de la losa': '^Esa semana',
  'Encuesta sobre el celular': 'Lo más común fue',
  'Dos sedes': 'Puno, una parte mayor', // 20 de 80 y 40 de 200
  'Lluvia y cosecha': 'En esos tres años',
  'Libros leídos': 'falta el tamaño',
  'Biblioteca de los sábados': 'junto con dos cambios',
  'Encuesta de deporte': '^Menos de la mitad', // 36 de 80
  'Ventas del quiosco': 'vendió más fruta que el lunes',
  'Consumo de agua': 'junio se consumió menos',
  'Simulacro de noviembre': 'parte mayor de su turno', // 8 de 10 y 20 de 40
  'Encuesta de lonchera': 'Entre los encuestados',
  'Club de ajedrez': 'subiendo de marzo a mayo',
  'Talleres de la tarde': 'En teatro terminó una parte mayor', // 9 de 10 y 30 de 40
  'Carné de biblioteca': 'alumnos de 5.º C tienen carné',
  'Simulacro por aulas': '^Faltan datos',
  'Árboles del colegio': 'segundo año',
};
// El nombre del documento: el título de su hoja (en la hoja del simulacro, después de «lugar ·»).
const firma = d => { const h = d.hojas[0]; return d.soporte === 'simulacro' ? h.titulo.split(' · ').slice(1).join(' · ') : (h.titulo || h.oraciones[0].t); };
const limpio = s => String(s).replace(/⁠/g, '').toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ').trim();
const tiene = (t, f) => {
  if (f[0] === '=') return limpio(t) === limpio(f.slice(1));
  if (f[0] === '^') return limpio(t).startsWith(limpio(f.slice(1)));
  return new RegExp(`(^|[^\\p{L}\\p{N}])${limpio(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(limpio(t));
};

// Todos los ejercicios, tal como los ve el alumno: idea, qué es, documento, alternativas y cuál es la buena.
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
// Todo lo que escribe un documento (oraciones, tabla, gráfico y notas).
const textoDoc = d => d.hojas.flatMap(h => [h.titulo || '', ...h.oraciones.map(o => o.t),
  ...(h.tabla ? [...h.tabla.cols, ...h.tabla.filas.flatMap(f => f.celdas), h.tabla.nota || ''] : []),
  ...(h.barras ? [h.barras.titulo || '', ...h.barras.items.map(i => `${i.t} ${i.v}`), h.barras.nota || ''] : [])]).join(' ');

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
  // Ningún documento sale en dos ejercicios distintos (las semillas de «Ahora tú» y «Así se resuelve» se repiten).
  const usos = {};
  for (const x of TODOS) (usos[x.firma] = usos[x.firma] || new Set()).add(x.que.replace(/ \d+$/, ''));
  for (const [n, u] of Object.entries(usos)) assert.equal(u.size, 1, `«${n}» sale en ${[...u].join(' y ')}`);
  assert.equal(Object.keys(usos).length, Object.keys(CLAVE).length, 'la clave tiene documentos que ya no salen');
});

// Las cuentas de la idea 2, rehechas con los números de cada documento (no usa las funciones de la unidad).
test('cuentas de la idea 2: los largos con el eje cortado, los porcentajes pasados a cantidades y las diferencias', () => {
  const largo = (v, w, min) => (v - min) / (w - min);
  // Predice: 60 % de 20 y 45 % de 40.
  assert.equal(0.6 * 20, 12); assert.equal(0.45 * 40, 18);
  // Ejemplos.
  assert.equal(56 - 52, 4); assert.equal(largo(56, 52, 50), 3); assert.equal(56 - 50, 6); // Papa vendida
  assert.equal(0.8 * 10, 8); assert.equal(0.5 * 40, 20); // Cuotas del club
  assert.equal(3 * 12, 36); assert.ok(18 < 36 && 24 < 36); // Asistencia al taller
  assert.equal(18 - 16, 2); assert.equal(largo(18, 16, 14), 2); assert.equal(18 - 14, 4); // Temperatura al mediodía
  assert.equal(0.45 * 60, 27); assert.ok(Math.abs(0.35 * 60 - 21) < 1e-9); // Refrescos
  assert.equal(540 - 480, 60); assert.equal(largo(540, 480, 460), 4); assert.equal(500 - 480, 20); assert.equal(540 - 500, 40); // Matrícula
  assert.equal(0.3 * 50, 15); assert.equal(0.2 * 200, 40); // Ingresantes
  assert.equal(600 / 300, 2); assert.equal(450 / 300, 1.5); // Queso
  assert.equal(Math.round((0.45 - 0.3) * 80), 12); assert.equal(Math.round((0.45 - 0.25) * 80), 16); // Celular
  assert.equal(52 - 48, 4); assert.equal(largo(52, 48, 46), 3); assert.equal(52 - 46, 6); // Balón de gas
  // Así se resuelve.
  assert.equal(950 - 920, 30); assert.equal(largo(920, 950, 900), 0.4); assert.equal(950 - 900, 50); // Reservorio
  assert.equal(Math.round(0.7 * 30), 21); assert.equal(0.4 * 100, 40); // Huerto
  assert.equal(80 / 40, 2); assert.equal(60 / 40, 1.5); // Chompas
  assert.equal(0.5 * 40, 20); assert.equal(0.25 * 80, 20); // Lectura en vacaciones
  // Ahora tú.
  assert.equal(36 - 32, 4); assert.equal(largo(36, 32, 30), 3); // Botellas
  assert.equal(300 / 150, 2); // Mirador
  assert.equal(12 * 50, 600); assert.equal(8 * 50, 400); // Habas
  assert.equal(240 - 210, 30); assert.equal(largo(240, 210, 200), 4); assert.equal(240 - 200, 40); // Lancha
  assert.equal(0.35 * 200, 70); assert.equal(0.4 * 200, 80); // Comedor
});

test('cuentas de las otras ideas: lo que se suma, se multiplica o se compara', () => {
  assert.equal(70 * 8, 560); // Kermés
  assert.equal(2 * (300 / 3), 200); // Viaje de promoción
  assert.ok(0.3 < 0.5 && 0.6 >= 0.5 && 0.8 >= 0.5); // Cloro
  assert.ok(14 / 25 > 0.5 && 36 / 80 < 0.5); // Horas de sueño, deporte
  assert.ok(20 / 80 > 40 / 200 && 8 / 10 > 20 / 40 && 9 / 10 > 30 / 40); // Dos sedes, simulacro, talleres
  assert.ok(450 < 600 && 600 < 700 && 60 < 80 && 80 < 95); // Lluvia y cosecha
});

// Fugas de forma (auditorías de verbal): se mide en palabras y en letras, en la unidad y por idea.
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

test('R1: el glosario no trae la respuesta de ninguna predicción (las 8:30, la parte mayor de 5.º A, cada día más gente, la cosecha que subió)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['8:30', 'arequipa', 'parte mayor', '5.º a', 'aprobad', 'anterior', 'feria del libro', 'habas', 'goteo', 'cooperativa', 'subió']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_», «^», «undefined», «NaN» ni «[object Object]»', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
  assert.ok(!/undefined|NaN|\[object Object\]/.test(t));
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de la lista de hechos ya usados en la app', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 4);
  for (const i of IDEAS) assert.ok(JSON.stringify(i.mundo.fuente).length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  // Nightingale y Crimea salieron de la versión anterior (guerra); los demás son hechos de otras unidades.
  for (const w of ['Nightingale', 'Crimea', 'quipu', 'Dewey', 'Wright']) assert.ok(!todo.includes(w), w);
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

test('los documentos de casos ficticios lo dicen, y ningún aviso público lleva el nombre de una persona', () => {
  for (const x of TODOS) for (const h of x.d.hojas) assert.ok(!/(Sra?\.|señora|señor) [A-Z]/.test(textoDoc(x.d)), x.firma);
  // Los gráficos de barras de la idea 2 (donde se comparan cifras) traen la nota del caso ficticio o la del tamaño de cada grupo.
  for (const x of TODOS.filter(y => y.k === 1)) { const b = x.d.hojas[0].barras; if (b) assert.ok(b.nota, `«${x.firma}»: sin nota`); }
});

// Auditoría del 10 dic: el `siFuera` empieza por lo que pensó bien quien eligió la opción, y ese comienzo tiene que ser
// verdad para esa opción («Es cierto que podría ser» delante de «32 huevos», «ese número» delante de una opción sin
// números, «las dos cosas aparecen juntas» cuando una no está en el documento) y no repetirse en lo que sigue.
test('el comienzo de cada «siFuera» y de cada «La trampa» calza con su opción y no se repite', () => {
  const palabras5 = s => (s.toLowerCase().match(/[\p{L}]{5,}/gu) || []);
  const causaEnDoc = (op, doc) => {
    const m = op.match(/porque (.*)$/i);
    if (!m) return true;
    const ws = palabras5(m[1]), d = doc.toLowerCase();
    return ws.filter(w => d.includes(w)).length * 2 > ws.length;
  };
  const casos = [];
  for (const i of IDEAS) {
    const pd = textoDoc(i.predice.dibujo.datos);
    for (const o of i.predice.opciones) casos.push([o, pd, `${i.id} Predice`]);
    for (let s = 0; s < 12; s++) { const a = i.ahoraTu.generar(s); for (const o of a.opciones) casos.push([o, textoDoc(a.dibujo.datos), `${i.id} «Ahora tú» ${s}`]); }
  }
  for (const [o, doc, d] of casos.filter(c => !c[0].correcta)) {
    const t = o.siFuera;
    if (t.startsWith('Es cierto que ese número')) assert.ok(/\d/.test(o.texto), `${d}: «${o.texto}» no trae número: ${t}`);
    if (t.startsWith('Es cierto que podría ser')) assert.ok(!/^(S\/ )?\d+( |$)|con \d/.test(o.texto), `${d}: «${o.texto}» es una lectura de la tabla, no algo que podría ser: ${t}`);
    if (t.startsWith('Es cierto que las dos cosas aparecen juntas')) assert.ok(causaEnDoc(o.texto, doc), `${d}: la causa de «${o.texto}» no está en el documento: ${t}`);
    assert.ok(!/así se ve.*así se ven|aparecen junt.*aparecen junt|las dos cosas.*las dos cosas/.test(t), `${d}: ${t}`);
  }
  // «La trampa» de los ejemplos de nivel 2: la de una causa, con una causa que está en el documento; la del dato de al lado,
  // con un dato que es de otra fila o barra (no el doble cuando se pide el triple).
  for (const i of IDEAS) for (const e of i.ejemplos.filter(x => x.nivel === 2)) {
    const tr = plano(e.solucion[1].texto), L = tr.match(/: ([A-E]) /)[1], op = e.alternativas[LETRAS.indexOf(L)];
    if (/junta dos hechos que sí están/.test(tr)) assert.ok(causaEnDoc(op, textoDoc(e.figura.datos)), `${i.id} «${e.titulo}»: ${tr}`);
    if (/la fila o la barra de al lado/.test(tr)) assert.ok(!/el doble|una vez y media/.test(plano(e.solucion.slice(2).map(p => p.texto))), `${i.id} «${e.titulo}»: ${tr}`);
  }
});

// Auditoría del 10 dic: «Una conclusión no agrega causas que nadie midió» (glosario, que se lee antes de jugar) era la
// respuesta de la Predice de la idea 4 (el riego y la cosecha).
test('el glosario no dice que una conclusión no agrega causas (la Predice de la idea 4)', () => {
  const g = JSON.stringify(def.glosario);
  assert.ok(!/causa[^"]*nadie midió|nadie midió[^"]*causa/.test(g), 'el glosario adelanta la Predice de la idea 4');
});

// Lector en frío, ronda 1 (10 dic): colores que no calzan con la leyenda o con el dibujo, un «Vale si» que pedía
// «cuándo» a casos que no lo dicen, un «Ahora tú» con dos respuestas defendibles y «En el mundo» sin figura.
test('ronda 1 del lector: colores, «Vale si» de la idea 4, el cine y las figuras de «En el mundo»', () => {
  const [I1, I2, I3, I4] = IDEAS;
  // Juego 1: solo la fila va en turquesa (la leyenda no le da color a la columna).
  for (const f of [1, 2, 3, 4]) for (const c of ['hora', 'costo']) {
    const l = I1.juega.lectura({ f, c });
    assert.ok(!l.some(x => x && x.v === 'c-i' && /^(Hora|Costo)$/.test(x.t)), `columna en turquesa: ${plano(l)}`);
  }
  // Mira 4, paso 1: «42 sacos» violeta y «30 sacos» turquesa, como sus barras.
  const p0 = I4.mira.pasos[0];
  assert.deepEqual(p0.estado.marcas, { sb1: 'i', sb2: 'f' });
  assert.equal(p0.ecuacion.find(x => x.t === '30 sacos').v, 'c-i');
  // El «Vale si» de la idea 4 no pide «cuándo» (la encuesta del juego y la de lonchera no lo dicen).
  assert.ok(!/cuándo/.test(I4.regla.condicion), I4.regla.condicion);
  // «Cine del barrio»: el cartel dice qué días hay funciones.
  const cine = Array.from({ length: 12 }, (_, s) => I1.ahoraTu.generar(s)).find(a => /Cine del barrio/.test(a.pregunta));
  assert.ok(/todos los días/.test(textoDoc(cine.dibujo.datos)));
  // Playfair y el SENAMHI describen un gráfico y un mapa: llevan su esquema, marcado como dibujo de prueba.
  for (const I of [I2, I3]) assert.ok(I.mundo.figura && /data-prueba/.test(I.mundo.figura.svg) && I.mundo.figura.alt, I.id);
});

test('«El eje libre»: el reto de exagerar menos (venía de «clave») va al final y se cumple con las cuentas de la mesa', () => {
  const m = def.laboratorio.find(x => x.id === 'eje-libre'), ini = Teoria.inicio(m), r = m.invitaciones[m.invitaciones.length - 1];
  assert.equal(m.invitaciones.length, 5);
  assert.deepEqual(m.invitaciones.slice(0, 4).map(i => plano(i.texto).split(' ').slice(0, 3).join(' ')), ['Haz que Juliaca', 'Haz que Juliaca', 'Pon Juliaca en', 'Guarda dos casos']);
  assert.match(plano(r.texto), /60 t.*exagere, pero menos/);
  assert.equal(!!r.logrado(ini, []), false, 'ya logrado al abrir');
  assert.ok(r.logrado(Object.assign({}, ini, { min: 60 }), [])); assert.ok(!r.logrado(Object.assign({}, ini, { min: 58 }), [])); assert.ok(!r.logrado(Object.assign({}, ini, { min: 80 }), []));
  const c = m.controles.find(x => x.id === 'min'); assert.equal(Teoria.ajustar(c, 60), 60);   // 60 está en la grilla del control
  // A mano, con Juliaca en 88 t: (88 − 60) ÷ (82 − 60) = 28 ÷ 22 = 1,27 veces; de verdad es 6 ÷ 82 = 7,3 % más.
  assert.equal(plano(m.lectura({ min: 60, j: 88 })), 'Eje desde 60 t: se ve 1,27 veces; es 7,3 % más');
  // Desde 80 t: (88 − 80) ÷ (82 − 80) = 4 veces. Desde 0 t: 88 ÷ 82 = 1,07 veces.
  assert.equal(plano(m.lectura({ min: 80, j: 88 })), 'Eje desde 80 t: se ve 4 veces; es 7,3 % más');
  assert.equal(plano(m.lectura({ min: 0, j: 88 })), 'Eje desde 0 t: se ve 1,07 veces; es 7,3 % más');
  // El «bien» vale para toda venta de Juliaca: desde 60 t se ve más que la razón real y menos que desde 80 t.
  for (let j = 83; j <= 100; j++) { const v60 = (j - 60) / 22, real = j / 82, v80 = (j - 80) / 2; assert.ok(v60 > real && v60 < v80, `j = ${j}`); }
  for (const i of m.invitaciones) for (const t of [i.texto, i.bien]) assert.ok(plano(t).split(/\s+/).length <= 16, plano(t));
});
