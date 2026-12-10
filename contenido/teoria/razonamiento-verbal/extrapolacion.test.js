// Pruebas propias de «Extrapolación» (además del validador común de contenido/teoria/teoria.test.js). Miran las cuatro
// ideas, rehechas por el contrato en la etapa 16 (docs/etapa16/propuesta-razonamiento-verbal.md), con las reglas de las
// auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es inferencias.test.js):
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (una palabra o un trozo que solo trae la respuesta de cada texto, congelada el
//   10 dic y revisada contra cada pregunta; «^» pide que la alternativa empiece así) confirma la respuesta de cada
//   ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta (en palabras y en letras), ni la que más repite el texto, ni la que trae
//   conector, ni las reglas de forma propias de esta unidad (la que duda, la que dice «no se sabe» o «nada», la que
//   niega, la que trae coma o dos puntos, la que dice «igual», la que trae «si») aciertan más que el azar más 10 puntos
//   ni menos que el azar menos 10.
//   Motores: la tabla del condicional (idea 2) y las dependencias (idea 3) se recalculan aquí por otro camino.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./extrapolacion.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['caso-nuevo', 'condicional', 'mundos-posibles', 'criterio-del-autor'];
const LETRAS = 'ABCDE';

// La clave: el comienzo de la primera oración de cada texto (30 letras) y lo que solo dice su inferencia.
const CLAVE = {
  "El chuño se hace donde las noc": "cómo", // Predice
  "La beca de transporte es para ": "de transporte", // Beca de transporte (nivel 1, Sí)
  "El riego por goteo ahorra agua": "no funcionaría", // Riego por goteo
  "Las tablets se prestan a los a": "de biblioteca", // Préstamo de tablets (nivel 1, Sí)
  "En julio vendí cuarenta chompa": "no se espera", // Venta de chompas
  "Las lechugas del biohuerto cre": "podría dañar", // Lechugas del biohuerto
  "Un panel solar rinde bien cuan": "bien", // Paneles solares
  "La trucha engorda bien en agua": "igual", // Truchas de criadero
  "En el turno mañana juntaron mi": "algo", // Reciclaje de botellas
  "En los últimos tres años, el l": "bajar", // El nivel del lago
  "En mi aula se lee bien sin pre": "esas", // Aula con ventanas
  "En las pozas, el agua salada s": "casi", // Pozas de sal
  "En 4.º A, las notas de Matemát": "C no", // Tutoría entre compañeros
  "Nuestros cuyes ganan peso rápi": "seco", // Cuyes de la asociación
  "Los domingos se prestan bicicl": "Camila le", // Bicicletas prestadas
  "Desde que abrimos los sábados,": "pasen", // Lectores de la biblioteca
  "Estas papas nativas se dan sob": "Allí", // hoja 16
  "El taller de ajedrez recibe a ": "reciben", // hoja 17
  "Con abono de lombriz, las haba": "igual", // hoja 18
  "Desde que asfaltaron la carret": "puede", // hoja 19
  "El café se seca bien en tres d": "bien", // ahora 0
  "Con carné, cada lector se llev": "se lleva", // ahora 1
  "Hay descuento para quien lleve": "hora", // ahora 2
  "Cada agosto, el pozo baja y el": "solo", // ahora 3
  "Las clases por radio funcionar": "Allí", // ahora 4
  "Esta pintura protege las calam": "protegerá", // ahora 5
  "Si el río crece, el puente col": "no ha", // Predice
  "Si suena la sirena, todos sale": "en fila", // Simulacro de sismo (nivel 1, Sí)
  "Si llueve el viernes, la feria": "no asegura", // Feria de platos
  "Si falta la bibliotecaria, la ": "inventario", // Biblioteca cerrada
  "Un dibujo entra al concurso so": "al concurso", // Concurso de dibujo (nivel 1, Sí)
  "Si el taller está en uso, el f": "^El taller no está", // Foco del taller
  "Si llegan más de veinte pacien": "Hoy se", // Segundo consultorio
  "Si el agua está a menos de vei": "sabe", // Clase de natación
  "El paseo al mirador sale solo ": "aún necesita", // Paseo al mirador
  "Si hay simulacro, el timbre su": "Puede", // Timbre del patio
  "Si hay viento fuerte, izamos l": "no es", // Bandera del muelle
  "Si hay tormenta eléctrica, la ": "sabe", // Corte de luz
  "Si un libro se devuelve tarde,": "queda", // Devolución de libros
  "Se entra al laboratorio solo s": "no entra", // Mandil de laboratorio
  "Si hay un amago de incendio, s": "o la", // Sirena del mercado
  "Si el horno llegó a su tempera": "falta calentar", // Luz verde del horno
  "Si hay reunión de profesores, ": "sabe", // hoja 16
  "Si el aula completa un mes sin": "ganó su", // hoja 17
  "Postula a la beca solo quien t": "falta", // hoja 18
  "Si la cancha está recién regad": "no está", // hoja 19
  "Si llueve en el recreo, los al": "en el", // ahora 0
  "Si la combi se llena, sale ant": "siete", // ahora 1
  "Se cambia el producto solo si ": "No le", // ahora 2
  "Si falta el doctor, la posta a": "sabe", // ahora 3
  "Si la puerta del congelador qu": "cerrada", // ahora 4
  "Si la compra pasa de cien sole": "cobran", // ahora 5
  "Este año subió el pasaje a la ": "Igual", // Predice
  "Regamos el huerto con el agua ": "para regar", // El huerto del colegio (nivel 1, Sí)
  "Desde que hay carretera, el vi": "un día entero", // Carretera nueva
  "La panadería de la esquina cer": "^El mercado abriría", // La panadería
  "El año pasado llegó la luz elé": "día igual", // Luz en el caserío (nivel 1, Sí)
  "El puente se cayó con la creci": "vuelta", // El puente
  "En agosto se rompió el canal.": "tenido", // El canal de riego
  "El sábado llovió toda la mañan": "mismo", // Feria del sábado
  "En junio, la combi de la ruta ": "igual", // Tardanzas de 3.º A
  "En abril pusieron una antena e": "seguiría", // La antena
  "Desde marzo, el comedor da un ": "para", // El vaso de leche
  "Desde que se construyó la repr": "riego", // La represa
  "Este año entró menos agua a la": "falta de agua", // Menos truchas
  "Mi mamá compró una máquina de ": "tres", // El taller de costura
  "El timbre automático se malogr": "no habría", // El timbre malogrado
  "Desde que hay ciclovía en la a": "a ir", // La ciclovía
  "Antes llevábamos la quinua a m": "Juliaca", // hoja 16
  "Este año entrenamos tres veces": "pudo", // hoja 17
  "En enero, el mercado se mudó a": "seis", // hoja 18
  "Rosa ganó la beca del municipi": "para", // hoja 19
  "Antes traíamos agua del río, a": "trayendo", // ahora 0
  "Desde abril hay internet en la": "para", // ahora 1
  "Este año usé semilla nueva.": "pudo", // ahora 2
  "Desde mayo tenemos profesor nu": "misma", // ahora 3
  "En marzo pusieron un semáforo ": "niños no", // ahora 4
  "El paseo era el 15 de julio.": "para", // ahora 5
  "Una tarea corta ayuda a repasa": "poco rato", // Predice
  "Las gaseosas del quiosco tiene": "demasiada azúcar", // Quiosco saludable (nivel 1, Sí)
  "Los árboles dan sombra y bajan": "raíz pequeña", // Árboles en la avenida
  "Los perros necesitan correr, y": "basta la correa", // Perros en el parque
  "Cada uno lee mejor cuando elig": "su libro", // La hora de lectura (nivel 1, Sí)
  "Algunos dicen que el uniforme ": "no lo apoya", // El uniforme
  "En cada recreo se botan cien v": "cada", // Vasos descartables
  "En el recreo, la cancha la ocu": "turnos", // Canchas para todos
  "El agua del río puede traer mi": "esté", // Agua hervida
  "Aquí se viene a leer y a estud": "Que se", // Ruido en la biblioteca
  "Una hoja usada por un lado tod": "usen", // Hojas por un lado
  "En un grupo de tres, cada alum": "aula", // Grupos pequeños
  "Hay quien dice que el deporte ": "ayuda", // Deporte y estudio
  "Los mototaxis traen a mis clie": "traen", // Mototaxis en la plaza
  "La queñua y el colle son de aq": "colles", // Plantas nativas
  "Gastar la propina entera el pr": "parte", // La propina
  "Una hora de pantalla al día no": "pase", // hoja 16
  "Algunos profesores dicen que u": "tras", // hoja 17
  "Una caída sin casco puede ser ": "en ese", // hoja 18
  "En el trueque no hace falta pl": "entre", // hoja 19
  "Un foco prendido en un aula va": "antes de irse", // ahora 0
  "A la salida, los carritos de c": "ponga", // ahora 1
  "Mi primo dice que los cuentos ": "debería", // ahora 2
  "Fuera del sendero, las pisadas": "unos", // ahora 3
  "Una mochila muy pesada cansa l": "deje", // ahora 4
  "El museo se mantiene con las e": "entren", // ahora 5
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
    return `${d.hojas.flatMap(h => h.oraciones.map(o => o.t)).join(' ')} ${d.frase ? d.frase.t : ''} ${d.pregunta || ''}`;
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
    'la que duda': x => grupo(x, /podr|probable|quiz|tal vez|no se sabe|no se puede|depende|no asegura|puede ser|pudo|pudieron|podrían/i),
    'la que dice «no se sabe» o «nada»': x => grupo(x, /no se sabe|no se puede|(^|[^\p{L}])nada($|[^\p{L}])/iu),
    'la que niega': x => grupo(x, /(^|[^\p{L}])(no|ni|sin|tampoco)($|[^\p{L}])/iu),
    'la que trae coma o dos puntos': x => grupo(x, /[:,;]/),
    'la que trae dos puntos': x => grupo(x, /:/),
    'la que dice «igual»': x => grupo(x, /igual/i),
    'la que trae «si»': x => grupo(x, /(^|[^\p{L}])si($|[^\p{L}])/iu),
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

test('R1: el glosario no trae la respuesta de ninguna predicción (el chuño, el puente colgante, la feria de los domingos, las tareas)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['chuño', 'helada', 'hielan', 'puente', 'río', 'pasaje', 'lluvia', 'compradores', 'tarea', 'robótica']) assert.ok(!g.includes(w), w);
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
  for (const w of ['quipu', 'PARE', 'Dewey', 'octógono', 'Wright', 'cisne', 'Guaman', 'Bingham', 'azúcares']) assert.ok(!todo.includes(w), w);
});

// Lo que el alumno lee al elegir una opción incorrecta: su `siFuera` en Predice, «En el mundo» y «Ahora tú».
const siFueras = () => IDEAS.flatMap(i => [
  ...i.predice.opciones, ...i.mundo.pregunta.opciones,
  ...Array.from({ length: 12 }, (_, s) => i.ahoraTu.generar(s).opciones).flat(),
].filter(o => !o.correcta).map(o => o.siFuera));
// Todo lo que se ve de los ejercicios: enunciados, figuras, alternativas, soluciones y pasos.
const visible = () => JSON.stringify(IDEAS.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos,
  Array.from({ length: 6 }, (_, s) => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]), (k, v) => (typeof v === 'function' ? undefined : v));

test('ningún «siFuera» lleva dos «pero» (la familia ya abre con «…, pero»)', () => {
  for (const t of siFueras()) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(t), t);
});

test('el número de la pregunta del simulacro es el de su tarjeta (11 a 15 en cada idea; las hojas, 16 a 19)', () => {
  for (const i of IDEAS) {
    i.ejemplos.forEach((e, k) => { if (e.nivel === 3) { assert.ok(e.enunciado.startsWith(`Pregunta ${k + 1} del simulacro`), `${i.id} ${k + 1}: ${e.enunciado}`); assert.equal(e.figura.datos.numero, k + 1); } });
    for (let s = 0; s < 4; s++) assert.ok(/^Pregunta 1[6-9] del simulacro/.test(i.resuelve.generar(s).enunciado), i.resuelve.generar(s).enunciado);
  }
});

test('«Ilave» no sale (con la letra de la app se lee «llave»), ni «supuesto» con otro sentido que el de Inferencias', () => {
  assert.ok(!/Ilave/.test(visible()));
  assert.ok(!/supuest|supon/i.test(visible()));
});

test('cada ejercicio muestra su caso: en la tarjeta de abajo o en la pregunta de la hoja', () => {
  for (const i of IDEAS) {
    assert.ok(i.predice.dibujo.datos.frase && i.predice.dibujo.datos.frase.t.length > 8);
    i.ejemplos.forEach(e => assert.ok(e.figura.datos.frase, e.titulo));
    for (let s = 0; s < 6; s++) { assert.ok(i.ahoraTu.generar(s).dibujo.datos.frase); assert.ok(/«.+»/.test(i.resuelve.generar(s).dibujo.datos.pregunta)); }
  }
});

// Motor de la idea 2 por otro camino: la tabla de verdad escrita a mano (condición, resultado) para «si» y «solo si».
test('idea 2: el juego y la mesa dicen «Seguro» o «No se sabe» como la tabla escrita a mano', () => {
  const TABLA = { si: { llueve: 'Seguro', seco: 'No se sabe', coliseo: 'No se sabe', plaza: 'Seguro' }, solo: { llueve: 'No se sabe', seco: 'Seguro', coliseo: 'Seguro', plaza: 'No se sabe' } };
  const j = IDEAS[1].juega, mesa = def.laboratorio.find(m => m.id === 'condicional');
  for (const k of ['llueve', 'seco', 'coliseo']) assert.equal(plano(j.lectura({ k })).split(/[: ]/)[0] === 'Seguro' ? 'Seguro' : 'No se sabe', TABLA.si[k], k);
  for (const r of ['si', 'solo']) for (const k of Object.keys(TABLA[r])) assert.ok(plano(mesa.lectura({ r, k })).startsWith(TABLA[r][k]), `${r} ${k}: ${plano(mesa.lectura({ r, k }))}`);
});

// Motor de la idea 3 por otro camino: el estado de cada oración, escrito a mano para cada cambio.
test('idea 3: cada cambio deja las oraciones como en la tabla escrita a mano (i sigue, o cambia, gris sin apoyo)', () => {
  const TABLA = { bus: ['i', 'o', 'd', 'i'], cerca: ['o', 'd', 'd', 'i'], comedor: ['i', 'i', 'i', 'o'] };
  const j = IDEAS[2].juega;
  for (const [k, esp] of Object.entries(TABLA)) {
    const e = j.dibujo({ k }).estado;
    esp.forEach((x, n) => { const id = `s${n + 1}`; assert.equal(e.tenue.includes(id) ? 'd' : e.marcas[id], x, `${k} oración ${n + 1}`); });
  }
});

test('idea 1: el juego marca cada condición según el caso (laguna baja: las dos; río: falla la 3; laguna honda: falla la 2)', () => {
  const j = IDEAS[0].juega, m = k => j.dibujo({ k }).estado.marcas;
  assert.deepEqual([m('laguna').s2, m('laguna').s3, m('rio').s2, m('rio').s3, m('honda').s2, m('honda').s3], ['i', 'i', 'i', 'o', 'o', 'i']);
});

// Auditoría (cierre delegado, 10 dic).
test('auditoría: la regla de la idea 3 dice qué pasa con lo de antes, como las claves («seguiría sin señal», «tres al día»)', () => {
  const i3 = IDEAS[2];
  assert.ok(/cómo era antes/.test(i3.regla.texto), i3.regla.texto);
  assert.ok(!/tampoco se podría asegurar lo contrario/.test(i3.mira.pasos.map(p => p.texto).join(' ')));
});
test('auditoría: «En el mundo» dice lo que dicen sus fuentes (papa en la caja, texto de la Constitución)', () => {
  const m1 = IDEAS[0].mundo.parrafos.join(' '), m4 = IDEAS[3].mundo.parrafos.join(' ');
  assert.ok(!/tubérculos dentro de la caja/.test(m1), 'ninguna fuente da tubérculos dentro de la caja');
  assert.ok(/«al secreto y a la inviolabilidad de sus comunicaciones y documentos privados»/.test(m4), 'la cita del artículo 2, inciso 10, va literal');
});
test('auditoría: en las cuatro Predice, la correcta es la más corta (en letras) a lo más una vez', () => {
  const cortas = IDEAS.filter(i => { const L = i.predice.opciones.map(o => o.texto.length), b = i.predice.opciones.findIndex(o => o.correcta); return L[b] === Math.min(...L); });
  assert.ok(cortas.length <= 1, cortas.map(i => i.id).join(', '));
});
