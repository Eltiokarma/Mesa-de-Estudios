// Pruebas propias de «Textos filosóficos y científicos» (además del validador común de contenido/teoria/teoria.test.js).
// Miran las cuatro ideas, rehechas por el contrato en la etapa 19 (docs/etapa19/propuesta-verbal-filosoficos.md), con
// las reglas de las auditorías de verbal y de las lecciones de las etapas 10 y 11 (el modelo es extrapolacion.test.js):
//   R1. El glosario se lee antes de jugar: sus ejemplos no traen la respuesta de ninguna predicción.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra tres o cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas; Predice sin Datos.
//   Juez aparte: la clave de abajo (una palabra o un trozo que solo trae la respuesta de cada texto, congelada el
//   23 dic y revisada contra cada pregunta; «^» pide que la alternativa empiece así) confirma la respuesta de cada
//   ejercicio sin usar las funciones de la unidad.
//   Fugas: ni la más larga, ni la más corta (en palabras y en letras), ni la que más repite el texto, ni la que trae
//   conector, ni las reglas de forma de verbal (la que duda, la que dice «no se sabe» o «nada», la que niega, la que
//   trae coma o dos puntos, la que dice «igual», la que trae «si») aciertan más que el azar más 10 puntos ni menos que
//   el azar menos 10.
//   Motores: el juego de cada idea y la mesa «cuanto-dice» se recalculan aquí con tablas escritas a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./textos-filosoficos-y-cientificos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const IDEAS = def.ideas;
const IDS = ['texto-cientifico', 'metodo', 'texto-filosofico', 'contraejemplo'];
const LETRAS = 'ABCDE';

// La clave: el comienzo de la primera oración de cada texto (30 letras) y lo que solo dice su respuesta.
const CLAVE = {
  "Este año contamos 300 vicuñas ": "hubo", // Predice
  "En agosto, el agua del pozo de": "agosto", // El agua del pozo (nivel 1)
  "Desde que sembramos flores, ve": "ahora", // Las abejas del huerto (nivel 1, Sí)
  "La masa que reposó cerca del h": "calor", // La masa del pan (nivel 1)
  "En las jaulas más hondas, las ": "truchas", // Las truchas de las jaulas (nivel 1, Sí)
  "Las papas tapadas con paja tuv": "paja", // Las papas y la helada (nivel 1)
  "Este verano, el agua de la lag": "hallaron", // La laguna verde
  "Los cuyes que comieron alfalfa": "tenga", // Los cuyes del galpón
  "Este año escuchamos menos rana": "este", // Las ranas del río
  "Remojamos semillas de quinua: ": "calor", // Las semillas remojadas
  "En las aulas junto a la pista ": "aulas", // El ruido de la pista
  "En la parcela con malla, el gr": "hubo", // El granizo y la quinua
  "En junio, las gallinas del col": "horas", // Las gallinas del corral
  "El mes pasado atendimos menos ": "posta", // El agua hervida
  "Este año, el nivel del lago ba": "o el sol", // El nivel del lago
  "En marzo repartimos bolsas de ": "abril", // Las bolsas de tela
  "Las plantas junto a la ventana": "crecieron", // hoja 16
  "Comparamos dos fotos del mismo": "calor", // hoja 17
  "En enero medimos el agua del c": "enero", // hoja 18
  "Los colibríes visitaron las fl": "color", // hoja 19
  "Las vacas que tomaron agua lim": "dieron", // ahora 0
  "Bajo los árboles de la plaza m": "sombra", // ahora 1
  "En la posta pesamos a 50 niños": "50", // ahora 2
  "El pan guardado en bolsa cerra": "húmedo", // ahora 3
  "Desde que asfaltaron la carret": "desde", // ahora 4
  "Las papas guardadas a la luz s": "sol", // ahora 5
  "Dejamos que cada alumno de 5.º": "recordaron", // Predice
  "Sembramos la misma papa en dos": "esa", // El riego por goteo (nivel 1)
  "Le di a mi hijo jarabe de euca": "pasó", // El jarabe de eucalipto (nivel 1)
  "En 5.º A cambiamos la pizarra ": "cambiara", // La tiza y el polvo (nivel 1, Sí)
  "Abonamos con guano diez surcos": "esos", // El abono de guano (nivel 1, Sí)
  "Los niños que se inscribieron ": "Grupos", // El taller de lectura (nivel 1)
  "En un galpón pusimos focos tod": "esos", // Los focos del galpón
  "Un salón usó pasta con flúor d": "allí", // La pasta de dientes
  "En 2025, los alumnos que oyero": "esas escuelas", // Las clases por radio
  "Preguntamos a 30 alumnos cuánt": "van", // El agua y el sueño
  "En la comunidad de arriba repa": "sola", // La sal yodada
  "Pusimos mallas de sombra sobre": "allí", // Las mallas para el sol
  "De nuestros alumnos del curso ": "grupo", // El curso de verano
  "En diez colegios con huerto, l": "van", // El huerto y la verdura
  "Vacunamos a 50 alpacas contra ": "parecidas", // La vacuna de las alpacas
  "Sorteamos a los 60 alumnos de ": "esos", // El sorteo de las clases
  "Desde abril, 5.º hace diez min": "salón", // hoja 16
  "Sorteamos 40 alpacas en dos gr": "ese", // hoja 17
  "Los ciclistas que usan casco t": "van", // hoja 18
  "Remojamos cebada en agua de ll": "Que con", // hoja 19
  "Echamos el fertilizante nuevo ": "parecida", // ahora 0
  "Sorteamos 3.º A en dos grupos ": "allí", // ahora 1
  "Los niños que se lavan las man": "van", // ahora 2
  "Pusimos plantas sobre el techo": "cambiara", // ahora 3
  "En dos galpones iguales, con e": "galpones", // ahora 4
  "Preguntamos a 40 alumnos cuánt": "van", // ahora 5
  "Mucha gente llama trabajo solo": "sí", // Predice
  "Muchos llaman valiente a quien": "tiene", // El valiente (nivel 1)
  "Solemos llamar rico a quien ti": "don", // El rico (nivel 1, Sí)
  "Se dice que es libre quien hac": "elige", // El libre (nivel 1)
  "Mucha gente llama sabio a quie": "Irma", // El sabio (nivel 1, Sí)
  "Solemos pensar que descansar e": "Luis", // El descanso (nivel 1)
  "Se suele llamar educado a quie": "sí", // El educado
  "Muchos creen que fuerte es qui": "vuelve", // El fuerte
  "Solemos llamar generoso a quie": "llamar generoso", // El generoso
  "Llamamos maestro a quien enseñ": "nieta", // El maestro
  "En las películas, héroe es qui": "sí", // El héroe
  "Muchos dicen que hay paz cuand": "allí", // La paz
  "Solemos creer que jugar es per": "libre", // El juego
  "Se suele pensar que honesto es": "honesta", // El honesto
  "Muchos creen que ciudadano es ": "ya", // El ciudadano
  "Hay quien mide el éxito por el": "sentido", // El éxito
  "Solemos llamar hogar a la casa": "llamar", // hoja 16
  "Se suele llamar pobre a quien ": "señor", // hoja 17
  "Solemos llamar viejo a quien t": "llamar viejo", // hoja 18
  "Para muchos, lujo es lo que cu": "tiene", // hoja 19
  "Muchos creen que gana quien ll": "sí", // ahora 0
  "Solemos pensar que respetar es": "Tratar", // ahora 1
  "Se dice que inteligente es qui": "sí", // ahora 2
  "Muchos llaman fiesta a cualqui": "puede", // ahora 3
  "Solemos decir que lee quien pa": "Pía", // ahora 4
  "Se suele llamar vecino a quien": "preocupa", // ahora 5
  "Toda planta necesita luz para ": "pone", // Predice
  "Todas las aves pueden volar.": "pingüino", // Las aves (nivel 1)
  "El que llega antes de las seis": "Alguien", // El sitio en la feria (nivel 1, Sí)
  "Todos los alumnos del taller d": "afirmación", // El taller de ajedrez (nivel 1)
  "Ninguna combi de la ruta 5 pas": "5", // La combi de la noche (nivel 1)
  "Todo el que estudia con tarjet": "encaja", // Las tarjetas (nivel 1, Sí)
  "Todos los animales que viven e": "delfín", // Los que viven en el agua
  "En mi salón, ninguno de los qu": "habla", // Los de adelante
  "Todo pan que se hornea veinte ": "pálido", // El pan dorado
  "Todos los metales se pegan al ": "olla", // Los metales y el imán
  "Todos los que desayunan bien r": "caso", // El desayuno
  "Todos los árboles del parque p": "parque que conserva", // Los árboles del parque
  "Todo el que toca en la banda d": "afirmación", // La banda del colegio
  "Cada vez que hay neblina en la": "mañana y tarde", // La neblina y la lluvia
  "Todos los gatos de mi casa due": "queda", // Los gatos de Rosa
  "Ninguna quinua sembrada en sep": "quinua de", // La quinua de septiembre
  "Todo queso de Ayaviri se hace ": "encaja", // hoja 16
  "Todos los libros de la bibliot": "sin", // hoja 17
  "Toda llama de la comunidad lle": "afirmación", // hoja 18
  "Siempre que llueve, el tren ll": "lluvia con", // hoja 19
  "Todas las aulas del segundo pi": "segundo piso sin", // ahora 0
  "Nadie que entrena en nuestro c": "afirmación", // ahora 1
  "Todo pozo de más de diez metro": "más", // ahora 2
  "Todos los alumnos de 5.º B tra": "habla", // ahora 3
  "Todos los cuyes que comen alfa": "y no", // ahora 4
  "Toda quena hecha de caña suena": "encaja", // ahora 5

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

test('R1: el glosario no trae la respuesta de ninguna predicción (las vicuñas, la música, el trabajo, el hongo)', () => {
  const g = def.glosario.map(e => [e.simple, e.def, ...(e.ejemplos || [])].join(' ')).join(' ').toLowerCase();
  for (const w of ['vicuña', 'crías', 'lluvia', 'música', 'eligi', 'trabaj', 'sueldo', 'cocin', 'hongo', 'cueva', 'planta', 'luz']) assert.ok(!g.includes(w), w);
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
  for (const w of ['quipu', 'PARE', 'Dewey', 'octógono', 'Wright', 'cisne', 'Vlamingh', 'Plutón', 'cigüeña', 'Playfair', 'Lewis', 'canguro']) assert.ok(!todo.includes(w), w);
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

test('cada ejercicio de nivel 1 muestra la respuesta que se juzga, y cada caso de las ideas 3 y 4 va en su tarjeta o en su pregunta', () => {
  for (const i of IDEAS) i.ejemplos.filter(e => e.nivel === 1).forEach(e => assert.equal(e.figura.datos.frase.etiqueta, 'Respuesta', e.titulo));
  for (const i of IDEAS.slice(2)) {
    assert.ok(i.predice.dibujo.datos.frase && i.predice.dibujo.datos.frase.t.length > 8);
    for (let s = 0; s < 6; s++) {
      const r = i.resuelve.generar(s), a = i.ahoraTu.generar(s);
      if (a.dibujo.datos.frase) assert.equal(a.dibujo.datos.frase.etiqueta, 'Caso');
      if (/Caso:/.test(r.dibujo.datos.pregunta || '')) assert.ok(/«.+»/.test(r.dibujo.datos.pregunta));
    }
  }
});

// Motores por otro camino: tablas escritas a mano.
test('idea 1: el juego pinta de turquesa lo observado (1, 2 y 3) y de naranja lo propuesto (4); la misión es la 4', () => {
  const j = IDEAS[0].juega, TABLA = { 1: 'i', 2: 'i', 3: 'i', 4: 'o' };
  for (const [k, c] of Object.entries(TABLA)) {
    assert.equal(j.dibujo({ k: +k }).estado.marcas[`s${k}`], c, `oración ${k}`);
    assert.equal(j.mision.logrado({ k: +k }), c === 'o');
  }
});
test('idea 2: el juego y la mesa de las macetas dicen «se puede decir» solo con dos macetas y una diferencia', () => {
  const TABLA = { 'sin una': false, 'sin dos': false, 'con una': true, 'con dos': false };
  const j = IDEAS[1].juega;
  for (const [c, esp] of Object.entries(TABLA)) {
    const [comp, dif] = c.split(' ');
    assert.equal(plano(j.lectura({ comp, dif })).startsWith('Se puede decir'), esp, c);
    assert.equal(j.dibujo({ comp, dif }).estado.marcas.frase, esp ? 'f' : 'o', c);
  }
});
test('mesa «cuanto-dice»: las doce combinaciones dan la lectura de la tabla escrita a mano', () => {
  const m = def.laboratorio.find(x => x.id === 'cuanto-dice');
  for (const metodo of ['compara', 'no']) for (const verbo of ['juntos', 'quiza', 'causa']) for (const alcance of ['diez', 'todos']) {
    const ok = metodo === 'compara' && verbo !== 'causa' && alcance === 'diez';
    const l = plano(m.lectura({ metodo, verbo, alcance }));
    assert.equal(l.startsWith('Respaldada'), ok, `${metodo} ${verbo} ${alcance}: ${l}`);
    if (ok) assert.equal(/hipótesis/.test(l), verbo === 'quiza');
  }
});
test('idea 3: solo el caso 2 cumple lo que la hoja llama amigo', () => {
  const j = IDEAS[2].juega;
  assert.deepEqual([1, 2, 3, 4].map(k => plano(j.lectura({ k })).startsWith('Cumple')), [false, true, false, false]);
});
test('idea 4: el caso 4 pone a prueba la afirmación; el 1 encaja, y la afirmación no habla del 2 ni del 3', () => {
  const j = IDEAS[3].juega, lee = k => plano(j.lectura({ k }));
  assert.ok(lee(1).startsWith('Encaja'));
  assert.ok(lee(2).startsWith('No habla'));
  assert.ok(lee(3).startsWith('No la contradice'));
  assert.ok(lee(4).startsWith('La pone a prueba'));
});

test('el laboratorio: cinco mesas, cada una de una idea; «informe» y «amistad» ya no están (avance.js muda lo guardado)', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['cuaderno', 'macetas', 'cuanto-dice', 'amigo', 'contraejemplo']);
  for (const m of def.laboratorio) assert.ok(IDS.includes(def.laboratorioIdeas[m.id][0]), m.id);
  assert.ok(!def.laboratorio.some(m => ['informe', 'amistad'].includes(m.id)));
});

test('auditoría: en las cuatro Predice, la correcta es la más corta (en letras) a lo más una vez', () => {
  const cortas = IDEAS.filter(i => { const L = i.predice.opciones.map(o => o.texto.length), b = i.predice.opciones.findIndex(o => o.correcta); return L[b] === Math.min(...L); });
  assert.ok(cortas.length <= 1, cortas.map(i => i.id).join(', '));
});

// Segunda auditoría (23 dic), «elegir sin leer»: la prueba de fugas mide la unidad junta, y las 20 hojas de nivel 3 de
// los ejemplos (las que tienen forma de examen) quedaban escondidas en el promedio: «elige la más larga» acertaba 33 %
// con un azar de 20 %, y «la más corta», 5 %: la correcta era la más larga o la segunda en 14 de 20. Se acortaron cuatro
// respuestas (las gallinas, el curso de verano, el ciudadano, la banda): ahora 21 % y 15 %.
test('segunda auditoría: en las hojas de nivel 3 de los ejemplos, «la más larga» y «la más corta» (en letras) aciertan dentro de azar ± 10', () => {
  const n3 = TODOS.filter(x => x.nivel === 3);
  assert.equal(n3.length, 20);
  for (const mayor of [true, false]) {
    const ac = n3.reduce((a, x) => { const L = x.ops.map(o => o.length), m = mayor ? Math.max(...L) : Math.min(...L); return a + (L[x.buena] === m ? 1 / L.filter(y => y === m).length : 0); }, 0) / n3.length;
    assert.ok(ac <= 0.3 && ac >= 0.1, `la más ${mayor ? 'larga' : 'corta'} acierta ${(100 * ac).toFixed(0)} % (azar 20 %)`);
  }
});

// Auditoría del 23 dic (rutinas/auditoria/razonamiento-verbal.textos-filosoficos-y-cientificos.md).
test('auditoría: el comienzo de cada «siFuera» calza con su opción y el porqué no lo repite', () => {
  for (const t of siFueras()) {
    // «ese caso encaja» era falso para el hongo (Predice 4) y para el alumno de 5.º A (Ahora tú): no encajan, no van en contra.
    assert.ok(!/^Es cierto que ese caso encaja/.test(t), t);
    assert.ok(!/puede pasar en la vida, pero eso puede/.test(t), t);
    assert.ok(!/podría ser un caso, pero eso es un caso/.test(t), t);
    assert.ok(!/no va en contra de la afirmación, pero .* no vuelve segura la afirmación/.test(t), t);
    assert.ok(!/: leen? la afirmación desde/.test(t), t);
  }
});

// Segunda auditoría (23 dic): cada dato se cotejó en una fuente abierta y leída (archive.org, plato.stanford.edu,
// mathshistory.st-andrews.ac.uk; los pasajes están citados en los comentarios de la unidad). Nada queda «por cotejar»:
// las únicas cifras que se ven son las cotejadas, y lo que la fuente no dice no sale.
test('segunda auditoría: «En el mundo» y la historia, cotejados: solo las cifras de su fuente y ninguna mención «por cotejar»', () => {
  const textoDe = i => [...i.mundo.parrafos, i.mundo.pregunta.texto, ...i.mundo.pregunta.opciones.map(o => `${o.texto} ${o.siFuera || ''}`), i.mundo.pregunta.porque].join(' ');
  const COTEJADAS = [['1912', '1950'], ['1747'], [], ['1963']];
  const FUENTE = [/archive\.org/, /archive\.org/, /Stanford Encyclopedia of Philosophy/, /Stanford Encyclopedia of Philosophy/];
  IDEAS.forEach((i, k) => {
    assert.deepEqual([...new Set(textoDe(i).match(/\d+/g) || [])].sort(), COTEJADAS[k], `idea ${k + 1}: cifras`);
    assert.match(i.mundo.fuente, FUENTE[k]);
    assert.ok(!/cotejar|saber escolar/i.test(i.mundo.fuente), i.mundo.fuente);
    assert.ok(i.mundo.fuente.length <= 140, `idea ${k + 1}: fuente de ${i.mundo.fuente.length} caracteres`);
  });
  assert.deepEqual(def.historia.texto.match(/\d+/g), ['1665']);
  assert.match(def.historia.fuente.url, /^https:\/\/mathshistory\.st-andrews\.ac\.uk\/Societies\/RS\/$/);
  assert.ok(!/cotejar|wikipedia/i.test(JSON.stringify(def.historia.fuente)));
  const todo = `${IDEAS.map(textoDe).join(' ')} ${def.historia.texto}`;
  // Lo que las fuentes leídas no dicen (o desmienten) no vuelve: la definición «aceptada durante mucho tiempo» (la SEP la
  // llama una ficción cómoda), Gettier «estadounidense», la amistad «más duradera» y «una de las primeras revistas».
  for (const re of [/Durante mucho tiempo/, /estadounidense/, /más duradera/, /primeras revistas/, /muchos enfermos, /, /siglo XX\b|siglo XVII/]) assert.ok(!re.test(todo), String(re));
  // Lind: doce enfermos en seis parejas, la misma comida (Treatise, parte II, cap. IV).
  assert.match(textoDe(IDEAS[1]), /doce enfermos.*misma comida.*seis parejas/);
});

// Ronda 1 del lector en frío (23 dic; rutinas/frio/razonamiento-verbal.textos-filosoficos-y-cientificos.md).
test('lector, ronda 1: los colores dicen lo mismo que la leyenda (el hongo nunca violeta; el plan de la 3 sin color de hipótesis)', () => {
  const [I1, I2, I3, I4] = IDEAS;
  const marcas = d => (d && d.estado && d.estado.marcas) || {};
  for (const e of [...I4.mira.pasos.map(p => ({ estado: p.estado })), I4.regla.dibujo, I4.predice.revelar]) assert.notEqual(marcas(e).frase, 'f', 'el hongo no pone a prueba: no va en violeta');
  for (const e of [...I1.mira.pasos.map(p => ({ estado: p.estado })), I1.regla.dibujo]) assert.equal(marcas(e).s3, undefined, 'la 3 es un plan, no una hipótesis');
  assert.equal(marcas(I1.predice.revelar).c3, undefined);
  assert.ok(!/de abajo/.test(I4.predice.pregunta), 'el caso va arriba de la pregunta');
  assert.ok(!/Diferencias/.test(I2.juega.controles.map(c => c.etiqueta).join()), 'con una maceta no hay «diferencias»');
  assert.ok(/el uso de todos los días/.test(I3.mira.voz), 'la voz anuncia lo que muestra el paso 1');
});

test('lector, ronda 1: tarjetas y ejercicios que trababan (tiza, radio, generoso, fertilizante, ganar, Gettier)', () => {
  const vis = visible();
  assert.ok(!/entre los salones/.test(vis), 'tiza: hay un solo salón');
  assert.ok(/pintamos esa aula/.test(vis));
  const radio = IDEAS[1].ejemplos.find(e => e.titulo === 'Las clases por radio');
  assert.ok(/esas escuelas/.test(plano(radio.alternativas[LETRAS.indexOf(plano(radio.respuesta)[0])])), 'la comparación tiene los mismos profesores nuevos');
  assert.ok(!/agrega algo que el texto no dice/.test(plano(radio.solucion.map(s => s.texto))), 'la trampa de A dice su propio error');
  assert.ok(/dona mucho dinero/.test(vis), 'generoso: la trampa B sale del caso');
  assert.ok(/8 más que el año pasado/.test(vis), 'fertilizante: hay un cambio');
  assert.ok(!/termina mejor de lo que empezó/.test(vis), 'ganar: sin ambigüedad');
  assert.ok(!/Ninguna: unos pocos casos/.test(vis));
  assert.ok(!/; pero/.test(vis), '«La trampa» va con coma antes de «pero»');
});

// Segunda auditoría (23 dic): la mudanza de las mesas retiradas, comprobada desde la unidad. La tabla de «antes» se sacó
// de `git show origin/main:contenido/teoria/razonamiento-verbal/textos-filosoficos-y-cientificos.js` (versión 0.2.0):
// ids, valores de cada control y qué valor cumplía cada reto de un solo caso.
const ANTES = {
  informe: { k: [1, 2, 3, 4], retos: { 0: { k: 3 }, 1: { k: 4 }, 2: { k: 2 } } },   // 3: «solo propone una explicación»
  amistad: { k: [1, 2, 3, 4, 5], retos: { 0: { k: 3 }, 1: { k: 4 }, 2: { k: 2 } } },
};
const Avance = require('../../../nucleo/avance.js');
const mudar = (mesa, valores, lab) => {
  const est = { teoria: { [def.unidad]: { lab: lab || { mesa } } }, coleccion: [{ id: 'x', unidad: def.unidad, mesa, valores }] };
  Avance.migrar(est);
  return { caso: est.coleccion[0], lab: est.teoria[def.unidad].lab };
};
const enControles = (mesa, valores) => {
  const m = def.laboratorio.find(x => x.id === mesa);
  assert.ok(m, `la mesa de destino «${mesa}» existe en el laboratorio`);
  assert.deepEqual(Object.keys(valores).sort(), m.controles.map(c => c.id).sort(), `${mesa}: los valores mudados son los controles de la mesa`);
  for (const c of m.controles) assert.ok(c.opciones.some(o => o.valor === valores[c.id]), `${mesa}.${c.id} = ${JSON.stringify(valores[c.id])} no es una opción del control`);
  assert.doesNotThrow(() => { m.dibujo(valores); m.lectura(valores); }, `${mesa}: dibuja y lee el caso mudado`);
  return m;
};
test('segunda auditoría · mudanza: todo valor guardado en «informe» y «amistad» cae en un control de «cuaderno» y «amigo» (también valores raros)', () => {
  const DESTINO = { informe: 'cuaderno', amistad: 'amigo' };
  for (const [vieja, a] of Object.entries(DESTINO)) {
    for (const k of [...ANTES[vieja].k, '3', 0, 9, null, undefined]) {
      const { caso, lab } = mudar(vieja, k === undefined ? {} : { k });
      assert.equal(caso.mesa, a, `${vieja} → ${a}`);
      enControles(a, caso.valores);
      assert.equal(lab.mesa, a, 'la mesa abierta también se muda');
    }
  }
  // La oración de la hipótesis del informe (k 3) llega a la oración que propone del cuaderno (la 4, naranja); las demás, a una observada.
  const cuaderno = def.laboratorio.find(m => m.id === 'cuaderno');
  assert.match(plano(cuaderno.lectura(mudar('informe', { k: 3 }).caso.valores)), /^Propuesto/);
  for (const k of [1, 2, 4]) assert.match(plano(cuaderno.lectura(mudar('informe', { k }).caso.valores)), /^Observado/);
});
test('segunda auditoría · mudanza: los retos que pasan existen en la mesa nueva y el caso mudado que cumplía el viejo cumple el nuevo; los demás no pasan', () => {
  // informe: solo el reto 0 (la hipótesis) tiene par, el reto 1 de «cuaderno». amistad: ninguno pasa.
  const r = mudar('informe', { k: 3 }, { mesa: 'informe', logradas: { informe: [0, 1, 2, 3] }, ayudas: { informe: { 0: 2, 1: 1, 3: 1 } } });
  const cuaderno = def.laboratorio.find(m => m.id === 'cuaderno');
  assert.deepEqual(r.lab.logradas.cuaderno, [1]);
  assert.deepEqual(r.lab.ayudas.cuaderno, { 1: 2 });
  for (const i of r.lab.logradas.cuaderno) assert.ok(cuaderno.invitaciones[i], `cuaderno tiene el reto ${i}`);
  assert.equal(cuaderno.invitaciones[1].logrado(mudar('informe', ANTES.informe.retos[0]).caso.valores, []), true, 'lo que cumplía «solo propone una explicación» cumple «dice por qué pudieron bajar»');
  for (const k of [1, 2, 4]) assert.equal(cuaderno.invitaciones[1].logrado(mudar('informe', { k }).caso.valores, []), false, `informe k ${k} no cumplía el reto de la hipótesis`);
  const s = mudar('amistad', { k: 5 }, { mesa: 'amistad', logradas: { amistad: [0, 1, 2, 3] } });
  assert.equal(s.lab.logradas.amigo, undefined, 'los retos de «amistad» eran de tesis y objeción: no hay par en «amigo»');
});
test('segunda auditoría · mudanza: «cuanto-dice» conserva id, controles, valores y el sentido de sus cuatro retos; los juegos viejos no rompen', () => {
  const m = def.laboratorio.find(x => x.id === 'cuanto-dice');
  assert.deepEqual(m.controles.map(c => [c.id, c.opciones.map(o => o.valor)]), [['metodo', ['compara', 'no']], ['verbo', ['juntos', 'quiza', 'causa']], ['alcance', ['diez', 'todos']]]);
  const combos = ['compara', 'no'].flatMap(metodo => ['juntos', 'quiza', 'causa'].flatMap(verbo => ['diez', 'todos'].map(alcance => ({ metodo, verbo, alcance }))));
  const cumplen = i => combos.filter(v => m.invitaciones[i].logrado(v, [])).map(v => `${v.metodo} ${v.verbo} ${v.alcance}`);
  // Lo que cumplía cada reto en la versión 0.2.0 (calculado con el archivo de origin/main).
  assert.deepEqual(cumplen(0), ['no causa todos']);
  assert.deepEqual(cumplen(1), ['compara juntos todos', 'compara quiza todos', 'compara causa diez', 'compara causa todos']);
  assert.deepEqual(cumplen(2), ['compara quiza diez']);
  assert.equal(m.invitaciones[3].logrado({ metodo: 'compara', verbo: 'quiza', alcance: 'diez' }, [{ metodo: 'compara', verbo: 'causa', alcance: 'diez' }]), true);
  assert.equal(m.invitaciones.length, 4);
  // Juegos de las ideas que conservan su id: el de texto-filosofico elegía entre cinco oraciones. Un caso viejo con k 5
  // vuelve por Avance.juegosGuardados; el juego nuevo lo abre en el caso 1 (no hay entrada en JUEGOS_CAMBIADOS: reportado).
  const I3 = IDEAS[2];
  assert.doesNotThrow(() => { I3.juega.dibujo({ k: 5 }); I3.juega.lectura({ k: 5 }); I3.juega.mision.logrado({ k: 5 }); });
  assert.deepEqual(I3.juega.lectura({ k: 5 }), I3.juega.lectura({ k: 1 }));
  for (const k of [1, 2, 3, 4]) assert.doesNotThrow(() => { IDEAS[0].juega.dibujo({ k }); IDEAS[0].juega.lectura({ k }); });
});

// Segunda auditoría (23 dic), regla 4: en la mesa «cuanto-dice» la conclusión respaldada se pinta de violeta, pero la
// leyenda solo nombraba turquesa y naranja (y decía «se excede» donde la mesa dice «dice de más»).
test('segunda auditoría: toda mesa que pinta de violeta lo nombra en su leyenda', () => {
  for (const m of def.laboratorio) {
    const combos = m.controles.reduce((a, c) => a.flatMap(x => c.opciones.map(o => Object.assign({}, x, { [c.id]: o.valor }))), [{}]);
    const usa = v => combos.some(c => Object.values((m.dibujo(c).estado || {}).marcas || {}).includes(v));
    const leyenda = m.leyenda.map(l => plano(l.s));
    for (const [v, nombre] of [['i', 'turquesa'], ['o', 'naranja'], ['f', 'violeta']]) if (usa(v)) assert.ok(leyenda.includes(nombre), `${m.id}: pinta de ${nombre} y la leyenda no lo dice`);
  }
  assert.ok(!/se excede/.test(JSON.stringify(def.laboratorio.map(m => m.leyenda))));
});
