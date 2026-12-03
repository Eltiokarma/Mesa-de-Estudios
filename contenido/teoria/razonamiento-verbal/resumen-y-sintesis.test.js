// Pruebas propias de «Resumen y síntesis» (además del validador común de contenido/teoria/teoria.test.js). Miran las
// cinco ideas, rehechas por el contrato en la etapa 13 (docs/etapa13/propuesta-razonamiento-verbal.md), con las reglas
// de las auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es tipologia-textual.test.js):
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (una palabra o un trozo que solo trae la versión fiel de cada texto, congelada el
//   3 dic y revisada contra cada pregunta) confirma la respuesta de cada ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta, ni la que más o menos repite el texto, ni la que trae conector aciertan más
//   que el azar más 10 puntos ni menos que el azar menos 10 (la que nunca acierta también se descarta sin leer).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./resumen-y-sintesis.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['suprimir', 'alcance', 'parafrasis', 'relaciones', 'sintesis'];
const LETRAS = 'ABCDE';

// La clave: el comienzo de la primera oración de cada texto (30 letras) y lo que solo dice su versión fiel.
const CLAVE = {
  "El almuerzo se sirve a la una,": "almuerza", // Horario del comedor
  "El jueves se cortará la luz de": "salvo", // Corte de luz
  "La feria del libro abre esta s": "carné", // Feria del libro
  "La losa deportiva se usa con t": "adulto", // Turnos de la losa
  "Las clases de quena son los sá": "propia", // Clases de quena
  "El miércoles a las 6 habrá una": "solo", // Charla de la posta
  "Hoy hay pan de anís, a 20 cént": "hasta las 10", // Pan de anís
  "Las pelotas se piden en la dir": "devuelven", // Préstamo de pelotas
  "El mercado del sábado se pasa ": "Hasta", // Mercado en la avenida
  "Las libretas se entregan el vi": "recoge", // Entrega de libretas
  "Para entrar al laboratorio, to": "come", // Uso del laboratorio
  "El taller de dibujo será los j": "taller", // Taller de dibujo
  "La posta atiende de 8 a 2, de ": "domingo", // Horario de la posta
  "El paseo a Chucuito es el vier": "Paseo", // Paseo a Chucuito
  "La feria de ciencias será el s": "Feria", // Feria de ciencias
  "La cancha se presta gratis a l": "horas", // Préstamo de la cancha
  "El camión de la basura pasará ": "feriados", // Recojo de basura
  "Las laptops se prestan solo pa": "devueltas", // Préstamo de laptops
  "El domingo, en la plaza, vacun": "vacuna", // Vacuna para mascotas
  "Desde el lunes, la entrada ser": "ingresa", // Nueva hora de entrada
  "Ana debe venir con buzo los ma": "uniforme", // Buzo de Educación Física
  "Los equipos de vóley se inscri": "anotarse", // Campeonato de vóley
  "Las novelas se prestan por una": "llevan", // Préstamo de libros
  "Pueden participar los alumnos ": "hasta", // Concurso de poesía
  "Hierva el agua del caño antes ": "añádale", // Agua para tomar
  "El ensayo del desfile es el sá": "lluvia", // Ensayo del desfile
  "En las chacras de Puno se siem": "Algunas", // Papas nativas
  "En Sandia, varias familias crí": "casi", // Miel de Sandia
  "Este año, 14 de las 20 aulas a": "si llegan", // Bibliotecas de aula
  "El granizo puede dañar los cul": "veces", // El granizo y las habas
  "El tren de Puno a Cusco sale t": "viajes", // El tren a Cusco
  "La mayoría de las familias de ": "pocas tienen", // Ovejas de Capachica
  "El examen de inglés puede move": "puede moverse", // Examen de inglés
  "Muchos cuyes se enferman si du": "Muchos", // Cuyes y humedad
  "Pueden inscribirse los alumnos": "primero", // Torneo de ajedrez
  "En años secos, el trigo de la ": "lluvias", // Trigo y sequía
  "Algunos libros de la bibliotec": "virtuales", // Libros sin internet
  "Juntamos 80 frazadas para la e": "juntaron", // Campaña de abrigo
  "En julio puede haber heladas f": "puede", // Heladas de julio
  "De 30 alumnos, 12 prefieren es": "mañana", // Encuesta del aula
  "La quinua crece bien en la pun": "crece", // Quinua de la puna
  "El bus a veces se demora por e": "veces", // El bus escolar
  "En la encuesta, la mitad de lo": "mitad", // Leer en casa
  "Las lechugas del huerto pueden": "pueden", // Lechugas del huerto
  "En el lago Titicaca viven much": "viven", // Peces del Titicaca
  "En Matemática, 25 de los 32 al": "pasaron", // Notas de Matemática
  "El puente colgante soporta has": "resiste", // El puente colgante
  "En Paratía, muchas familias cr": "Muchas", // Alpacas de Paratía
  "En enero suele llover casi tod": "suele", // Lluvias de enero
  "En clase, el celular se usa so": "solo", // El celular en clase
  "Una encuesta en el colegio pre": "llega", // Cómo llegan al colegio
  "La sal yodada ayuda a prevenir": "ayuda", // Sal yodada
  "El club de ajedrez del colegio": "perdió", // La final de ajedrez
  "El aula que junte más botellas": "premio", // Campaña de reciclaje
  "El dentista vendrá el jueves, ": "viene", // Visita del dentista
  "Los pasajeros no deben hablar ": "Mientras el", // Reglas del bus
  "Wilma corrió los cien metros e": "marca", // La mejor marca de Wilma
  "El vaso de leche se reparte a ": "se les", // Vaso de leche
  "La práctica de vóley se suspen": "no hay", // Práctica de vóley
  "La cometa de Abel voló más alt": "bajo", // Concurso de cometas
  "La segunda dosis de la vacuna ": "Un mes después de la primera", // Segunda dosis
  "Los alumnos de Juli recibieron": "fueron", // Visita de Pomata
  "Los escolares con carné pagan ": "Mostrando", // Medio pasaje
  "Desde hoy, la tienda abre a la": "empieza", // La tienda de Juana
  "El equipo de 4.º le ganó 3 a 1": "perdió", // El partido de fulbito
  "Mañana la profesora Nilda toma": "El examen", // Examen de Historia
  "La junta prestará sillas a la ": "recibirá", // Sillas para el cumpleaños
  "Don Ciro cosechó papa con la a": "ayudaron", // La cosecha de don Ciro
  "Los alumnos de 5.º viajarán a ": "reúnen", // Viaje de estudios
  "El médico atenderá a los niños": "pasarán", // Turno en la posta
  "Se perdió una llama blanca con": "extraviada", // Llama perdida
  "El club de teatro presentará s": "grupo", // Gira del club de teatro
  "La feria de Yunguyo se hace ca": "Salvo", // Feria de Yunguyo
  "El conjunto de sikuris del col": "ganó", // Concurso de sikuris
  "La tutora pidió a los padres q": "Que los", // Pedido de la tutora
  "Uno de cada tres hogares de la": "casas", // Agua potable
  "Antes de ir al museo, los alum": "Pucará y", // Visita al museo
  "La cooperativa presta semillas": "reciben", // Semillas prestadas
  "En marzo, los padres pintaron ": "Primero", // Notas de abril
  "El puente nuevo une Capachica ": "viaja", // El puente nuevo
  "El colegio dio menestras con h": "hígado y", // Desayuno y anemia
  "Este año, la laguna se calentó": "lento porque", // Las truchas de la laguna
  "Rocío practicó con problemas d": "luego", // Concurso de matemática
  "La radio del colegio no tenía ": "Como", // La radio del colegio
  "Pocos alumnos se inscribieron ": "Aunque", // Curso de quechua
  "La banda del colegio ensayó to": "Tras", // La banda en Puno
  "En Cojata no había señal de ce": "podían", // Sin señal en Cojata
  "El mercado nuevo tiene techo.": "Aunque", // El mercado nuevo
  "Primero se vacunó a las alpaca": "Primero las alpacas", // Vacunas del ganado
  "Llovió toda la mañana.": "Aunque", // Feria con lluvia
  "El caño del patio gotea.": "Como", // El caño del patio
  "En marzo, el club de lectura t": "pasó", // El club de lectura
  "Kevin estudió todas las tardes": "ingresó", // Kevin ingresó
  "Anoche heló fuerte en Mañazo.": "Anoche", // Helada en Mañazo
  "El colegio recibió veinte comp": "pero", // Computadoras sin internet
  "Este año hubo mucha cosecha de": "Como hubo", // Precio de la papa
  "El equipo de 3.º entrenó poco.": "Aunque", // La final de 3.º
  "Primero, las tejedoras lavan l": "lana después", // La lana de alpaca
  "El taller de pintura era los l": "pasó", // Taller de pintura
  "En febrero llovió más que nunc": "lluvias", // Lluvias en Azángaro
  "Los alumnos regaron el huerto ": "Aunque", // Lechugas y sal
  "Llegan más turistas a Taquile ": "vende", // Turistas en Taquile
  "Este año no llovió en octubre.": "hubo", // Pastos y leche
  "Primero, el club escribió la o": "Escribieron", // La obra de teatro
  "Caminar al colegio es un buen ": "Ambos", // Caminar al colegio
  "Un viernes al mes podríamos ve": "acaba", // Cine en el patio
  "El celular en el recreo aleja ": "acerca", // Celular en el recreo
  "Separar la basura ayuda a vend": "Ambos", // Separar la basura
  "El paseo debería ser a Sillust": "aunque", // Paseo de fin de año
  "La merienda debe tener fruta.": "piden", // La merienda
  "El periódico mural debe cambia": "quiere", // Cambiar el mural
  "La quena es el instrumento más": "Ambos", // Aprender quena
  "El lago está sucio por la basu": "Ambos", // El lago sucio
  "En invierno se puede venir con": "piden", // Chompa y gorro
  "Las vacaciones de julio deberí": "avisa", // Vacaciones de julio
  "El recreo debería durar media ": "pide", // Media hora de recreo
  "Leer en voz alta ayuda a enten": "Las dos hablan", // Leer en voz alta
  "El huerto debe tener papa, por": "Cocina", // Qué sembrar
  "El buzo abriga más que el unif": "Ambos hablan bien", // Buzo en invierno
  "La feria debe ser en la plaza,": "quiere", // La feria en la plaza
  "Hay demasiadas tareas para el ": "siente", // Tareas del fin de semana
  "La radio escolar debe pasar mú": "propone", // La radio escolar
  "La laguna tiene menos agua por": "causas distintas", // La laguna baja
  "Los alumnos deben salir en gru": "por amistad", // Salir en grupo
  "El pasaje debe subir a dos sol": "porque muchos", // El precio del pasaje
  "Hay que tener tres horas de de": "dos y", // Horas de deporte
  "Las bolsas de tela cuestan más": "difícil", // Bolsas de plástico
  "El examen oral muestra si el a": "le preocupa", // Examen oral
  "Hay que plantar queuñas en el ": "nativa", // Queuñas en el cerro
  "Entrar a las 8 es mejor, porqu": "piden las 8", // La hora de entrada
};
const firma = datos => datos.hojas[0].oraciones[0].t.slice(0, 30);
const tiene = (t, f) => new RegExp(`(^|[^\\p{L}])${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(t.replace(/[.,;:]/g, ''));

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
});

// Fugas de forma (auditorías de Plan de redacción, Eliminación de oraciones y Tipología): se mide en palabras y en letras.
const CON = /(^|[^\p{L}])(aunque|porque|como|pero|pese|sin embargo|aun así|por eso|salvo|si|luego|después|primero|tras|mientras|cuando)($|[^\p{L}])/iu;
test('fugas: la correcta no se adivina por ser la más larga, la más corta, la que más o menos repite el texto ni la que trae conector (entre azar − 10 y azar + 10 puntos, en total y por idea)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const con = TODOS.filter(x => x.ops && x.ops.length >= 3);
  const texto = x => {
    const ej = x.que.startsWith('ejemplo') ? IDEAS[x.k].ejemplos[+x.que.split(' ')[1] - 1].figura.datos : null;
    const d = ej || x.d || (x.que === 'predice' ? IDEAS[x.k].predice.dibujo.datos : IDEAS[x.k].resuelve.generar(+x.que.split(' ')[1]).dibujo.datos);
    return d.hojas.flatMap(h => h.oraciones.map(o => o.t)).join(' ');
  };
  const regla = (x, val, mayor) => { const v = x.ops.map(val), m = mayor ? Math.max(...v) : Math.min(...v), g = v.flatMap((y, j) => (y === m ? [j] : [])); return g.includes(x.buena) ? 1 / g.length : 0; };
  const reglas = {
    'la más larga (palabras)': x => regla(x, Kit.palabras, true), 'la más corta (palabras)': x => regla(x, Kit.palabras, false),
    'la más larga (letras)': x => regla(x, o => o.length, true), 'la más corta (letras)': x => regla(x, o => o.length, false),
    'la que más repite': x => { const t = new Set(norm(texto(x))); return regla(x, o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }, true); },
    'la que menos repite': x => { const t = new Set(norm(texto(x))); return regla(x, o => { const w = norm(o); return w.filter(y => t.has(y)).length / Math.max(1, w.length); }, false); },
    // La que trae un conector, entre las que lo traen (si todas o ninguna lo traen, es el azar).
    'la que trae conector': x => { const g = x.ops.flatMap((o, j) => (CON.test(o) ? [j] : [])); return !g.length || g.length === x.ops.length ? 1 / x.ops.length : g.includes(x.buena) ? 1 / g.length : 0; },
  };
  for (const [nombre, xs] of [['unidad', con], ...[0, 1, 2, 3, 4].map(k => [`idea ${k + 1}`, con.filter(x => x.k === k)])]) {
    const azar = xs.reduce((a, x) => a + 1 / x.ops.length, 0) / xs.length;
    for (const [r, f] of Object.entries(reglas)) {
      const ac = xs.reduce((a, x) => a + f(x), 0) / xs.length;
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

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte cada letra cuatro veces', () => {
  const pos = IDEAS.map(i => i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]));
  for (let j = 0; j < 5; j++) assert.equal(new Set(pos.map(p => p[j])).size, 5, `lugar ${j + 1}`);
  const cuenta = {};
  for (const x of TODOS.filter(x => x.que.startsWith('resuelve'))) cuenta[x.L] = (cuenta[x.L] || 0) + 1;
  assert.deepEqual(cuenta, { A: 4, B: 4, C: 4, D: 4, E: 4 });
});

test('R1: el glosario no trae la respuesta de ninguna predicción (la excepción del comedor, «algunas papas», la final de ajedrez, las aulas pintadas, caminar al colegio)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['martes', 'comedor', 'algunas papas', 'papas nativas', 'ajedrez', 'juliaca', 'pintaron', 'aulas', 'caminar']) assert.ok(!g.includes(w), w);
});

test('texto visible: sin «_» ni «^» crudos', () => {
  const t = Glosario.texto({ ideas: IDEAS }) + JSON.stringify(def.glosario) + JSON.stringify(def.laboratorio.map(m => [m.titulo, m.consigna, (m.invitaciones || []).map(i => [i.texto, i.bien])]));
  assert.ok(!/[_^]/.test(t.replace(/c-[ifo]|t_[a-z]/g, '')));
});

test('«En el mundo»: un hecho por idea, con fuente, y ninguno de la lista de hechos ya usados en la app', () => {
  const hechos = IDEAS.map(i => i.mundo.hecho);
  assert.equal(new Set(hechos).size, 5);
  for (const i of IDEAS) assert.ok(i.mundo.fuente.length >= 8);
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  for (const w of ['quipu', 'PARE', 'Machu Picchu', 'Dewey']) assert.ok(!todo.includes(w), w);
});

// Lector en frío, ronda 1 (3 dic): lo que confundía a un alumno que lee solo.
test('lector: la tarjeta n.º N del nivel 3 dice «Pregunta N del simulacro» en todas las ideas', () => {
  for (const i of IDEAS) i.ejemplos.forEach((e, k) => {
    if (e.nivel === 3) assert.ok(e.enunciado.startsWith(`Pregunta ${k + 1} del simulacro.`), `${i.id} ${k + 1}: ${e.enunciado}`);
  });
});
test('lector: sin «Ilave» (en la letra de la app se lee «llave»), Datos de relaciones nombra causa, contraste y orden, y la paráfrasis pregunta lo mismo en Mira y en La regla', () => {
  assert.ok(!JSON.stringify(def).includes('Ilave'));
  const rel = IDEAS.find(i => i.id === 'relaciones');
  const datos = rel.ejemplos[0].datos.join(' ');
  for (const w of ['por eso', 'aun así', 'primero']) assert.ok(datos.includes(w), w);
  const par = IDEAS.find(i => i.id === 'parafrasis');
  const mira = JSON.stringify(par.mira.pasos.map(p => p.texto)), regla = par.regla.condicion;
  for (const w of ['quién', 'a quién', 'dónde', 'cuánto', 'cuándo']) { assert.ok(mira.includes(w), `mira ${w}`); assert.ok(regla.includes(w), `regla ${w}`); }
});
test('lector: las trampas de familia no nombran lo que la opción no hace (ni «nunca» en la negación, ni «sí» sin decir a qué)', () => {
  const ej = IDEAS.flatMap(i => i.ejemplos).map(e => JSON.stringify(e.solucion || ''));
  assert.ok(!ej.some(s => s.includes('«ninguno» o un «nunca»')));
  assert.ok(!ej.some(s => s.includes('los dos dicen que sí')));
  assert.ok(!ej.some(s => s.includes('da como posible')));
});
