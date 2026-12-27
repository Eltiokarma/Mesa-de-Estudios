/*
 * Teoría de «Ambiente y química aplicada» (quimica.ambiente-y-quimica-aplicada). Molde: docs/teoria.md y
 * contenido/teoria/quimica/hidrocarburos.js. Compañera: Bruna (castora), voz resolutiva y cálida.
 * Fuente del contenido: docs/teoria/matriz/quimica.json (unidad 20), historia-ecuaciones-2.pdf y las precisiones de
 * Química del expediente: ozono ≠ efecto invernadero; filtrar ≠ desinfectar; eutrofización es una cadena que termina
 * en falta de oxígeno; «toda unión libera agua» es falso (la polimerización por adición no suelta nada); la nanoescala
 * cambia propiedades por la superficie, sin garantizar seguridad.
 * Errores: docs/investigacion/quimica-ambiente-ideas-erroneas.md (QA) y quimica-materia-nomenclatura-organica (AM);
 * los QM- son hipótesis nuevas.
 *
 * Rehecha el 23 dic 2026 (tanda B3, docs/tanda-b3/propuesta-ambiente-y-quimica-aplicada.md): pregunta, misión, Datos,
 * 15 ejemplos y «En el mundo» por idea; «Así se resuelve» y «Ahora tú» salen del motor de
 * plantillas/ambiente-y-quimica-aplicada-practica. Las ideas 2, 3 y 6 se juegan con la pieza quim-ambiente (tanques,
 * laguna y cubo en corte): antes la cadena escrita decía en Juega lo que se pregunta en Predice.
 *
 * Ficha de tarea (diseno-y-animacion)
 *   Promesa: describir un problema ambiental como una cadena (fuente → especie → proceso → efecto) y no mezclar cadenas.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de 360 px, sin audio, a veces sin conexión.
 *   Resultado observable: asigna un contaminante a su problema, dice qué etapa de potabilización quita qué, ordena la
 *     cadena de la eutrofización, calcula cuánto material vuelve del reciclaje, la masa de un polímero y el área de un sólido partido.
 *   Orden de atención: 1.º la figura · 2.º la lectura en vivo · acción: probar casos · fondo: Bruna.
 *   Estados: juego sin tocar · casos probados · predicción abierta · revelado · paso a paso · caso nuevo · acierto · «No sé».
 *   Duda que resuelve: ¿el agujero de ozono calienta?, ¿agua clara es agua segura?, ¿toda unión suelta agua?
 *
 * Colores (regla 4): en las cadenas del aire, cada problema lleva el suyo. Agua y masa m turquesa c-i; arcilla, área A y
 * recolección naranja c-o; recuperación y bacterias del lago violeta c-f; microbios y piezas que llegan carmín c-h; algas
 * verde c-d (nunca junto al carmín ni al naranja). El número de partes k va en tinta.
 * Fuentes (no van al alumno; abiertas el 23 dic 2026, con su frase en la propuesta): EPA, What is Acid Rain?, Nutrient
 * Pollution y Basic Ozone Layer Science; NASA, Causes of climate change; CDC, How Water Treatment Works; OpenStax
 * Chemistry 2e §17.6 y Organic Chemistry §8.10; nano.gov.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/ambiente-y-quimica-aplicada-practica/motor.js'))
    : fabrica(root.Kit, root.MotorAmbientePractica);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MP) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const m = { v: 'c-i', t: 'm' }, A = { v: 'c-o', t: 'A' };
  // Gesto directo (docs/teoria.md §4b): cada manija usa la geometría que exporta su pieza (ejes, quim-molecula,
  // quim-ambiente) o la de barra-porcentaje, que va de x = 10 a x = 310 con su escala en el total.
  const PZ = id => Kit.piezas[id];
  const cercana = (valores, donde, pt, val, id) => {
    let mejor = valores[0], dm = Infinity;
    for (const o of valores) { const q = donde(Object.assign({}, val, { [id]: o })), dd = Math.hypot(q.x - pt.x, q.y - pt.y); if (dd < dm - 1e-9) { dm = dd; mejor = o; } }
    return mejor;
  };
  // barra-porcentaje: el pedazo del tramo i (1, 2, …) cae a su fila, en y = 96 + 24 (i − 1), de 14 px de alto.
  const xBarra = (v, total = 100) => 10 + 300 * v / total;
  const yFila = i => 96 + 24 * (i - 1) + 7;
  const cadena = (cols, alt) => ({ datos: Object.assign({ columnas: cols }, alt ? { alt } : {}), estado: {} });
  const amb = (datos, estado = {}) => ({ pieza: 'quim-ambiente', datos, estado });

  // ---------- Los ejemplos ----------
  // `por` dice qué hizo el alumno para llegar a ese valor; la prueba propia rehace los numéricos desde su error.
  const LETRAS = ['A', 'B', 'C', 'D', 'E'], letra = L => ({ negrita: [L] });
  function alternativas(bien, malas, L) {
    const k = LETRAS.indexOf(L), lista = malas.map(([t, por]) => ({ t, por })); lista.splice(k, 0, { t: bien, bien: true });
    if (lista.length !== 5 || new Set(lista.map(x => x.t)).size !== 5) throw new Error(`alternativas: ${lista.map(x => x.t).join(' | ')}`);
    const malasI = [0, 1, 2, 3, 4].filter(i => i !== k), expl = [];
    malasI.forEach((i, j) => expl.push(j === 0 ? 'La ' : j === 3 ? ', y la ' : '; la ', letra(LETRAS[i]), ` ${lista[i].por}`));
    return { alternativas: lista.map(x => x.t), explica: { texto: [...expl, '.'] }, respuesta: [letra(L), ', ', bien], letra: L };
  }
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, figura) => Object.assign({ nivel, titulo, enunciado, datos, solucion: pasos.map(p => (typeof p === 'string' ? { texto: p } : { texto: p[0], ecuacion: [p[1]] })), respuesta: [respuesta] }, figura ? { figura } : {});
  const ej3 = (titulo, enunciado, datos, pasos, bien, malas, L, figura) => { const a = alternativas(bien, malas, L), e = ej(3, titulo, enunciado, datos, pasos, bien, figura); return Object.assign(e, { alternativas: a.alternativas, solucion: [...e.solucion, a.explica], respuesta: a.respuesta }); };

  // ---------- De la práctica a «Ahora tú» y a «Así se resuelve» ----------
  const dibujoDe = o => (o._datos && o._datos.tipo === 'area-cubo' ? amb({ modo: 'cubo', a: o._datos.a, k: o._datos.k, barras: false }) : null);
  const caso = (idea, s, banco) => { const tipos = MP.TIPOS_POR_IDEA[idea], tipo = tipos[((s % tipos.length) + tipos.length) % tipos.length]; return MP.construir(tipo, MP.crear(`ambiente-teoria|${tipo}|${banco === 'resuelve' ? 'asi|' : ''}${s}`), banco); };
  const desdeGenerador = idea => s => {
    const o = caso(idea, s, 'ahoraTu'), dib = dibujoDe(o);
    return Object.assign({ pregunta: [...o.enunciado, ' ', ...o.pregunta], datos: o.datos.slice(),
      opciones: [{ id: 'c', texto: o.correcta, correcta: true }, ...o.errores.map((e, i) => ({ id: `m${i}`, texto: e.texto, error: e.id, siFuera: e.explicacion }))],
      solucion: { texto: o.solucion.slice(0, -1).join(' '), ecuacion: [o.solucion[o.solucion.length - 1]] } }, dib ? { pieza: dib.pieza, dibujo: dib } : {});
  };
  // Con las listas propias del motor (banco «resuelve»): no repite ningún caso de «Ahora tú».
  const resolverDesde = idea => s => {
    const o = caso(idea, s, 'resuelve'), dib = dibujoDe(o);
    return Object.assign({ enunciado: [...o.enunciado, ' ', ...o.pregunta, ...(o.lista ? [` ${o.lista.map((x, i) => `${i + 1}) ${x}`).join('; ')}.`] : [])], datos: o.datos.slice(), pasos: o.pasos.map(p => Object.assign({ tipo: p.tipo, texto: p.texto }, p.ecuacion ? { ecuacion: [].concat(p.ecuacion[0]) } : {})), respuesta: o.respuesta }, dib ? { pieza: dib.pieza, dibujo: dib } : {});
  };
  // Líneas de Datos: las del motor de la práctica y unas pocas más (definiciones y valores, nunca el paso hecho).
  const D = Object.assign({}, MP.D, {
    ox: 'Masas molares: SO₂, 64 g/mol; H₂SO₄, 98 g/mol', so2: '2 SO₂ + O₂ + 2 H₂O → 2 H₂SO₄',
    planta: 'Etapas en orden: coagular, sedimentar, filtrar y desinfectar',
    o2: 'Masa molar del O₂: 32 g/mol', vuelve: 'Lo que vuelve se calcula sobre todo lo desechado',
    fe: 'Reacción: 4 Fe + 3 O₂ → 2 Fe₂O₃. Masas molares: Fe, 56 g/mol; Fe₂O₃, 160 g/mol',
    k: 'Cortar cada arista en k partes iguales da k · k · k cubitos',
  });

  // ---------- Idea 1: cada problema del aire es su propia cadena ----------
  // Cambia: el problema · Permanece: el orden fuente → especie → proceso → efecto · Progresa: cuatro cadenas, una a una ·
  // Se reserva: poner ozono e invernadero lado a lado · Debe verse: que no comparten flechas.
  const AIRE = {
    invernadero: { titulo: 'Efecto invernadero', color: 'o', nodos: ['quema de combustibles', 'más CO₂ y CH₄ en el aire', 'absorben el infrarrojo de la Tierra', 'sube la temperatura media'], lee: 'Sustancia clave: CO₂. Efecto: calentamiento.' },
    ozono: { titulo: 'Capa de ozono', color: 'i', nodos: ['CFC liberados', 'la luz UV suelta Cl en la estratosfera', 'cada Cl destruye muchos O₃', 'llega más UV al suelo'], lee: 'Sustancia clave: Cl de los CFC. Efecto: más UV.' },
    lluvia: { titulo: 'Lluvia ácida', color: 'h', nodos: ['SO₂ y NOₓ de fundiciones y motores', 'forman H₂SO₄ y HNO₃ en el aire', 'lluvia con pH menor que 5,6', 'daña suelos, lagos y edificios'], lee: 'Sustancias clave: SO₂ y NOₓ. Efecto: acidez.' },
    smog: { titulo: 'Smog fotoquímico', color: 'd', nodos: ['NOₓ y vapores orgánicos de los autos', 'la luz solar los hace reaccionar', 'forma O₃ junto al suelo', 'irrita ojos y pulmones'], lee: 'Sustancia clave: O₃ junto al suelo. Efecto: irritación.' },
  };
  const col = (k, desde = 0) => ({ titulo: AIRE[k].titulo, color: AIRE[k].color, nodos: AIRE[k].nodos.map(t => ({ texto: t, desde })) });
  // Animación (decisión de Gerson, 15 nov: química se mueve sola): la cadena se arma sola, un eslabón por segundo, y
  // queda completa dos segundos antes de volver a empezar. Lo que aún no llega se ve tenue (la forma de la cadena no
  // salta). El segundo es del dibujo, no del fenómeno: una cadena real tarda días o años.
  const eslabon = (tt, nNodos) => Math.min(nNodos, Math.floor(tt) + 1);
  const colHasta = (k, c) => ({ titulo: AIRE[k].titulo, color: AIRE[k].color, nodos: AIRE[k].nodos.map((t, i) => ({ texto: t, tenue: i >= c })) });
  const EJ1 = [
    ej(1, 'Un gas de los campos', 'El óxido nitroso, N₂O, sale de los campos abonados y absorbe infrarrojo. ¿A qué problema del aire contribuye?', [D.inv, D.llu, D.smog], ['Lo que decide es qué hace el gas en el aire. Este absorbe la radiación infrarroja que emite la Tierra, igual que el CO₂.'], 'Al efecto invernadero'),
    ej(1, 'El mismo ozono, dos lugares', 'Un globo mide O₃ a 25 km de altura. ¿Ese ozono filtra el ultravioleta del Sol o irrita a la gente de la ciudad?', [D.oz, D.smog], ['A 25 km está la estratosfera, muy por encima de donde respiramos. Allí el O₃ absorbe ultravioleta antes de que llegue al suelo.'], 'Filtra el ultravioleta'),
    ej(1, 'La fuente del smog', 'En la cadena del smog participan los autos, los NOₓ y la luz del sol. ¿Cuál de los tres es la fuente?', ['Fuente: de dónde sale la sustancia que contamina'], ['Los NOₓ son la sustancia y la luz del sol la transforma. Quien los suelta es el motor de los autos.'], 'Los autos'),
    ej(1, 'Dos lluvias', 'La lluvia de un pueblo tiene pH 5,9 y la de otro, pH 4,2. ¿Cuál de las dos es lluvia ácida?', [D.llu], ['El límite es 5,6 porque la lluvia limpia ya trae algo de ácido, formado con el CO₂ del aire. Solo el segundo valor está por debajo.'], 'La de pH 4,2'),
    ej(1, 'El calor que sube del suelo', '¿Qué radiación emite el suelo tibio y absorbe el CO₂: la ultravioleta o la infrarroja?', ['Ultravioleta: la emite el Sol. Infrarroja: la emiten los cuerpos tibios'], ['El suelo no está tan caliente como para emitir ultravioleta. Emite infrarrojo, y ese es el que el CO₂ absorbe.'], 'La infrarroja'),
    ej(2, 'Una chimenea, dos cadenas', 'Una central quema carbón que contiene azufre, y por su chimenea salen CO₂ y SO₂. ¿A qué problema contribuye cada gas?', [D.inv, D.llu], ['El CO₂ absorbe infrarrojo y se acumula: va al efecto invernadero.', 'El SO₂ forma ácido sulfúrico en el aire: va a la lluvia ácida. Una sola fuente alimenta dos cadenas distintas.'], 'CO₂: efecto invernadero; SO₂: lluvia ácida'),
    ej(2, 'De óxido a ácido', 'En las nubes, el SO₃ reacciona con agua y se forma un solo producto. ¿Cuál es su fórmula?', ['Reactivos: una molécula de SO₃ y una de H₂O'], ['Si hay un solo producto, tiene que llevar todos los átomos de los dos reactivos.', ['Junto un S, los cuatro O y los dos H.', 'SO₃ + H₂O → H₂SO₄']], 'H₂SO₄'),
    ej(2, 'El cloro que vuelve', 'Un átomo de Cl rompe una molécula de O₃ en cada ciclo y al final queda libre otra vez. Tras 500 ciclos, ¿cuántas de O₃ rompió y cuántos Cl quedan?', ['Catalizador: sustancia que acelera una reacción y no se gasta en ella'], ['Cada ciclo gasta un O₃ nuevo, así que son 500.', 'El Cl no se gasta: es un catalizador. Al final sigue el mismo átomo.'], '500 moléculas de O₃, y queda 1 Cl'),
    ej(2, 'Lo que escapa', 'Una fundición produce 200 t de SO₂ al día y captura el 95 %. ¿Cuántas toneladas salen al aire?', ['Capturar el 95 % es retener 95 de cada 100 t'], [['Si se captura el 95 %, escapa el 5 %.', '200 · 0,05 = 10 t']], '10 t'),
    ej(2, 'El azufre del SO₂', '¿Cuántas toneladas de azufre hay en 128 t de SO₂?', ['Masas molares: S, 32 g/mol; SO₂, 64 g/mol'], ['En cada 64 t de SO₂ hay 32 t de azufre: exactamente la mitad.', ['Tomo la mitad de la masa.', '128 · 32 / 64 = 64 t']], '64 t'),
    ej3('Una medida para dos problemas', 'Una ciudad quiere reducir a la vez el smog y la lluvia ácida. ¿Qué emisión participa en las dos cadenas?', [D.smog, D.llu], ['En el smog, la luz del sol hace reaccionar los NOₓ. En la lluvia ácida, los NOₓ forman HNO₃ con el agua. Son la misma sustancia en dos cadenas.'], 'NOₓ',
      [['CFC', 'actúa en la capa de ozono'], ['CO₂', 'actúa en el efecto invernadero'], ['CH₄', 'también retiene infrarrojo y no forma ácidos'], ['SO₂', 'está en la lluvia ácida, pero no en el smog']], 'C'),
    ej3('Ácido con lo capturado', 'Una fundición captura el 90 % del SO₂ que produce. El resto, 32 t, escapa. ¿Qué masa de H₂SO₄ puede obtener con lo capturado?', [D.so2, D.ox], [['Las 32 t son el 10 %. El 90 % capturado es nueve veces eso.', '9 · 32 = 288 t'], ['Cada 64 t de SO₂ dan 98 t de H₂SO₄.', '288 · 98 / 64 = 441 t']], '441 t',
      [['49 t', 'usa el SO₂ que escapó'], ['288 t', 'da la masa de SO₂ y no la del ácido'], ['360 t', 'usa 80 g/mol, que es la masa del SO₃'], ['490 t', 'usa todo el SO₂, también el que escapó']], 'A'),
    ej3('Dos cadenas para los CFC', 'Los CFC participan en dos problemas del aire. ¿Cuál es la razón?', [D.oz, D.inv], ['Una misma sustancia puede hacer dos cosas distintas. En la estratosfera, la luz UV le arranca cloro al CFC. Además, mientras está en el aire, el CFC absorbe infrarrojo, como el CO₂.'], 'Sueltan cloro muy arriba y también absorben infrarrojo',
      [['El hueco que abren en el ozono deja entrar el calor del Sol', 'confunde el ultravioleta con el calor'], ['Forman ácidos con el agua y también se acumulan', 'les atribuye lo que hacen el SO₂ y los NOₓ'], ['Reaccionan con los NOₓ y forman ozono en la calle', 'describe el smog'], ['Su cloro se calienta mucho cuando rompe el ozono', 'inventa un calentamiento que no explica el infrarrojo']], 'E'),
    ej3('De la chimenea al lago', 'Ordena la cadena: 1) un lago pierde peces; 2) una chimenea suelta SO₂; 3) cae lluvia de pH 4; 4) se forma H₂SO₄ en el aire.', ['Orden de una cadena: fuente, cambio y daño'], ['La fuente es la chimenea. En el aire, el SO₂ se transforma en ácido; ese ácido baja con la lluvia, y recién entonces cambia el lago.'], '2 – 4 – 3 – 1',
      [['2 – 3 – 4 – 1', 'pone la lluvia ácida antes que el ácido'], ['4 – 2 – 3 – 1', 'pone el ácido antes que el SO₂ del que sale'], ['2 – 4 – 1 – 3', 'pone el daño antes que la lluvia'], ['1 – 3 – 4 – 2', 'lee la cadena del final al comienzo']], 'B'),
    ej3('El otro ácido de la lluvia', '¿Qué masa de HNO₃ se forma si 138 kg de NO₂ reaccionan por completo con agua?', ['3 NO₂ + H₂O → 2 HNO₃ + NO', 'Masas molares: NO₂, 46 g/mol; HNO₃, 63 g/mol'], [['Paso los kilogramos a kilomoles.', '138 / 46 = 3 kmol de NO₂'], ['De cada 3 kmol de NO₂ salen 2 kmol de HNO₃.', '2 · 63 = 126 kg']], '126 kg',
      [['63 kg', 'cuenta un solo kilomol de HNO₃'], ['138 kg', 'supone que la masa no cambia'], ['189 kg', 'supone un HNO₃ por cada NO₂'], ['283,5 kg', 'invierte la relación y multiplica por 3/2']], 'D'),
  ];
  const aire = {
    id: 'cadenas-del-aire',
    titulo: 'Cada problema, su cadena',
    pregunta: '¿Cómo saber a qué problema del aire lleva cada gas?',
    temas: ['Ecosistemas y contaminantes', 'Efecto invernadero', 'Smog y lluvia ácida', 'Capa de ozono'],
    pieza: 'quim-cadena',
    aprendizaje: 'Cada problema del aire tiene su fuente, su gas, su cambio y su daño. Dos problemas pueden compartir un gas y ser cadenas distintas.',
    actividad: 'Armar las cadenas de cuatro problemas del aire y comparar sus eslabones.',
    ejemplos: EJ1,
    // Lee: contexto cercano y vocabulario (eslabones de una cadena, estratosfera); no compara ozono con invernadero.
    lee: {
      tarjetas: [
        { titulo: 'Lo que no se ve', texto: 'Cuando un camión viejo acelera, se ve el humo. Lo que no se ve son los gases que salen con él: dióxido de carbono, óxidos de nitrógeno y otros. Cada uno sigue su propio camino en el aire.' },
        { titulo: 'Cuatro preguntas', texto: 'Para entender un contaminante se pregunta, en orden, de dónde sale, qué sustancia actúa, qué le pasa en el aire y qué daño deja. Las cuatro respuestas forman su cadena.',
          ecuacion: ['fuente → gas → cambio → daño'] },
        { titulo: 'Unas letras nuevas', texto: 'NOₓ se lee «nox» y reúne al NO y al NO₂, los óxidos de nitrógeno de los motores. Los CFC son gases con cloro, flúor y carbono que usaban los aerosoles y las refrigeradoras antiguas.' },
        { titulo: 'Arriba de las nubes', texto: 'Entre unos 10 y 50 km de altura está la estratosfera, por encima de casi todas las nubes. Ahí se encuentra la mayor parte del ozono, O₃, de la atmósfera.' },
      ],
    },
    juega: {
      consigna: 'La cadena se arma sola, un eslabón por segundo. Cambia de problema y compara: ¿qué sustancia actúa y qué efecto deja?',
      mision: { texto: 'Busca el problema que la luz del sol crea junto al suelo.', logrado: v => v.k === 'smog', bien: 'Es el smog: la luz y los gases de los autos forman ozono.', pista: 'Lee el segundo y el tercer eslabón de cada cadena.' },
      voz: 'Lee la cadena completa antes de cambiar de problema.',
      leyenda: [{ s: '→', t: 'causa el eslabón que sigue' }],
      controles: [
        { id: 'k', etiqueta: 'Problema', opciones: Object.keys(AIRE).map(k => ({ valor: k, texto: AIRE[k].titulo })) },
        { id: 't', etiqueta: 'Tiempo', color: 'c-h', min: 0, max: 5, paso: 1, inicio: 0, unidad: 's', decimales: 0, auto: { velocidad: 1 } },
      ],
      dibujo: val => cadena([colHasta(val.k, eslabon(val.t, 4))]),
      lectura: val => { const c = eslabon(val.t, 4); return [c < 4 ? `Eslabón ${c} de 4: ${AIRE[val.k].nodos[c - 1]}.` : AIRE[val.k].lee]; },
      // Sin arrastre: cada problema es otra cadena, con otras sustancias; no hay una variable que se deslice de una a
      // otra (y juntarlas con un gesto sugeriría que comparten eslabones, la idea errónea QA1).
      minimo: 3,
    },
    predice: {
      pregunta: '¿El agujero de la capa de ozono es la causa principal del calentamiento global?',
      datos: ['Ultravioleta: radiación del Sol que el O₃ absorbe', 'Infrarrojo: radiación que emite la Tierra tibia'],
      voz: 'Compara las dos cadenas eslabón por eslabón.',
      opciones: [
        { id: 'c', texto: 'No: son cadenas distintas, con sustancias y radiación distintas', correcta: true },
        { id: 'entra', texto: 'Sí: por el agujero entra más calor del Sol', error: 'QA2', siFuera: 'Lo que entra de más por el agujero es ultravioleta, una parte muy pequeña de la energía del Sol. El calentamiento viene del infrarrojo que la Tierra emite y que el CO₂ retiene.' },
        { id: 'mismo', texto: 'Sí: son el mismo problema de contaminación', error: 'QA1', siFuera: 'Los dos problemas vienen de gases que soltamos, y los CFC participan en ambos. Pero en uno se rompe ozono y en el otro se retiene infrarrojo: arreglar uno no arregla el otro.' },
        // Errores reales (1 dic, mesa er-rehacer): QA18 · BQ36. Opción agregada: las dos incorrectas de antes tienen respaldo (QA1, QA2).
        { id: 'escape', texto: 'No: lo causa sobre todo el calor que sale de los escapes', error: 'QA18', siFuera: 'Es cierto que el agujero no es la causa y que los autos aportan. Pero aportan por su CO₂, que retiene el infrarrojo de la Tierra; el calor del escape pesa muy poco frente a eso.' },
      ],
      dibujo: cadena([col('ozono'), { titulo: 'Efecto invernadero', color: 'o', nodos: ['?', '?', '?', '?'].map(t => ({ texto: t })) }]),
      revelar: cadena([col('ozono'), col('invernadero')]),
      coincide: 'Coincide: en una cadena llega más ultravioleta; en la otra se retiene infrarrojo.',
      noCoincide: 'El ozono filtra ultravioleta. El calentamiento es infrarrojo retenido por el CO₂.',
    },
    mira: {
      haz: ['Trae un oxígeno suelto', 'Sigue al cloro', 'Suma los dos pasos'],
      datos: { columnas: [{ titulo: 'Cloro en la estratosfera', color: 'i', nodos: [
        { texto: 'Cl + O₃ → ClO + O₂', desde: 1 }, { texto: 'ClO + O → Cl + O₂', desde: 2 }, { texto: 'el Cl vuelve y ataca otro O₃', desde: 3 }, { texto: 'en total: O₃ + O → 2 O₂', desde: 4 }] }] },
      voz: 'Sigamos a un solo átomo de cloro.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un átomo de cloro, Cl, choca con una molécula de ozono y le quita un oxígeno. Queda oxígeno común, O₂.', ecuacion: ['Cl + O₃ → ClO + O₂'] },
        { estado: { corte: 2 }, texto: 'El ClO se encuentra con un átomo de oxígeno suelto. Los dos oxígenos se juntan y el cloro queda libre.', ecuacion: ['ClO + O → Cl + O₂'] },
        { estado: { corte: 3 }, texto: 'El cloro terminó como empezó, así que puede romper otro ozono. Una sustancia que acelera la reacción sin gastarse es un catalizador.' },
        { estado: { corte: 4 }, texto: 'Al sumar los dos pasos, el cloro y el ClO aparecen a los dos lados y se cancelan. Lo que se pierde es ozono.', ecuacion: ['O₃ + O → 2 O₂'] },
      ],
    },
    regla: {
      texto: 'Un contaminante se describe con su cadena: la fuente suelta un gas, el gas sufre un cambio en el aire y ese cambio deja un daño. El efecto invernadero retiene infrarrojo; la pérdida de ozono deja pasar ultravioleta. Son cadenas distintas.',
      // Tres términos: con «fuente →» delante, a 390 px la flecha quedaba al final del renglón y «daño» solo abajo.
      ecuacion: ['gas → cambio → daño'],
      condicion: 'se sigue la cadena completa de cada problema. Una misma sustancia puede estar en dos cadenas, como los CFC, y hacer algo distinto en cada una.',
      voz: 'Antes de culpar a un gas, arma su cadena.',
    },
    mundo: {
      hecho: 'La fundición de Ilo captura más del 92 % del azufre',
      parrafos: [
        'El cobre se saca de minerales que llevan azufre, y al fundirlos se forma SO₂. En 1998, la fundición de Ilo capturaba cerca del 35 % de ese azufre. Desde que se modernizó, en 2007, captura más del 92 %, según un informe de la propia empresa.',
        'El gas atrapado se convierte en ácido sulfúrico, H₂SO₄, dentro de la planta.',
      ],
      pregunta: {
        texto: 'Si ese SO₂ saliera por la chimenea, ¿qué le pasaría en el aire?',
        opciones: [
          { id: 'c', texto: 'Formaría ácido con el oxígeno y la humedad', correcta: true },
          { id: 'ozono', texto: 'Subiría y rompería la capa de ozono', error: 'QM-CADENA-CRUZADA', siFuera: 'Quien rompe el ozono es el cloro que sueltan los CFC. El SO₂ cambia de otra manera: se oxida y se une con agua.' },
          { id: 'nada', texto: 'Se quedaría igual, cerca de la chimenea', error: 'QM-AIRE-QUIETO', siFuera: 'El viento lo lleva lejos y en el camino reacciona. Por eso el daño puede aparecer a muchos kilómetros de la fuente.' },
        ],
        porque: 'Es el mismo ácido que hoy se fabrica dentro de la planta. La diferencia es dónde se forma: en un tanque, donde se puede usar, o en el aire, de donde baja al suelo.',
      },
      fuente: 'Herrera y Munguía, La fundición de cobre de Ilo, 15 años después de su modernización. Repositorio del Ingemmet',
    },
    resuelve: { generar: resolverDesde('cadenas-del-aire') },
    ahoraTu: { voz: 'Pregunta qué le pasa al gas en el aire.', generar: desdeGenerador('cadenas-del-aire') },
  };

  // ---------- Idea 2: agua clara no es agua segura ----------
  // Cambia: la dosis de coagulante y hasta qué etapa llegó el agua · Permanece: los 24 granos de arcilla · Progresa: el
  // agua se aclara · Se reserva: los microbios, que no se ven sin la lupa · Debe verse: que la arena sola no aclara.
  // Animación: el agua avanza sola por la planta y vuelve (unos 2 s por etapa).
  const etapaDe = e => Math.min(3, Math.max(1, Math.round(e)));
  const HACE = ['mezclar', 'asentar', 'filtrar'];
  const planta = (etapa, dosis, extra) => amb(Object.assign({ modo: 'planta', etapa, dosis }, extra));
  const EJ2 = [
    ej(1, 'Grumos al fondo', 'En un tanque de agua quieta, los grumos de arcilla bajan solos al fondo. ¿Cómo se llama esa etapa?', [D.planta], ['El agua está quieta y el peso hace el trabajo. A eso se le llama sedimentar, igual que el barro que se asienta en un balde.'], 'Sedimentar'),
    ej(1, 'Un polvo que junta', '¿Para qué se agrega sulfato de aluminio al agua turbia de un río?', ['Coagulante: sustancia que hace que las partículas finas se peguen'], ['La arcilla del río es tan fina que no se asienta. El sulfato de aluminio es un coagulante: la junta en grumos que sí pesan.'], 'Para juntar la arcilla fina en grumos'),
    ej(1, 'Hojas y sal', 'Un agua trae hojas y sal disuelta. ¿Cuál de las dos retiene una capa de arena?', [D.dis], ['Una hoja es mucho más grande que los huecos entre los granos de arena. La sal está repartida en iones sueltos, que pasan con el agua.'], 'Las hojas'),
    ej(1, 'Agua con azúcar', 'Se agita azúcar en agua hasta que no se ve ningún grano. ¿Una tela fina puede separarla?', [D.dis], ['Ya no hay granos: cada molécula de azúcar anda suelta entre las de agua. Lo que está disuelto atraviesa la tela.'], 'No: el azúcar está disuelta'),
    ej(1, 'Miligramos en un balde', 'El agua del caño tiene 0,8 mg/L de cloro libre. ¿Cuántos miligramos hay en 5 L?', [D.mgl], [['Cada litro lleva 0,8 mg y hay 5 L.', '0,8 · 5 = 4 mg']], '4 mg'),
    ej(2, 'La arena está limpia', 'El agua cruzó una capa de arena entera y limpia, pero salió turbia. ¿Qué etapa anterior falló?', [D.planta, 'La arcilla suelta es más fina que los huecos de la arena'], ['Si la arena está bien, lo que pasó era demasiado fino para ella: arcilla suelta.', 'Quien junta esa arcilla en grumos es el coagulante. Faltó, o se agregó muy poco.'], 'La coagulación', planta(3, 'nada')),
    ej(2, 'Granos en una maqueta', 'A una maqueta de planta entran 40 granos de arcilla. Tres de cada cuatro se asientan y el resto se queda en la arena. ¿Cuántos retiene la arena?', ['Asentarse: quedar en el fondo del tanque, antes de la arena'], [['Se asientan tres cuartos de los 40.', '40 · 3/4 = 30'], ['Los demás llegan a la arena.', '40 − 30 = 10']], '10 granos'),
    ej(2, 'Una dosis para el tanque', 'Una planta agrega 1,5 mg/L de cloro a un tanque de 2000 L. ¿Cuántos gramos de cloro usa?', [D.mgl, '1 g = 1000 mg'], [['Multiplico lo de un litro por los litros.', '1,5 · 2000 = 3000 mg'], ['Paso a gramos.', '3000 / 1000 = 3 g']], '3 g'),
    ej(2, 'Tela y fuego', 'Una familia pasa el agua por una tela limpia y después la hierve. ¿Qué quita o inactiva cada paso?', [D.grupos], ['La tela retiene lo que es más grande que sus huecos: arena, hojas y grumos.', 'El calor inactiva a los microbios. Lo disuelto, como una sal, sigue en la olla.'], 'La tela, partículas; el hervor, microbios'),
    ej(2, '¿Alcanza el cloro?', 'A un agua se le agregan 2 mg/L de cloro y reaccionan 1,4 mg/L. ¿Cumple el mínimo de 0,5 mg/L de cloro libre?', ['Cloro libre: el que queda sin reaccionar', D.mgl], [['El cloro libre es lo que sobra.', '2 − 1,4 = 0,6 mg/L'], 'Como 0,6 es mayor que 0,5, cumple.'], 'Sí: quedan 0,6 mg/L'),
    ej3('Clara, sin microbios y con plomo', 'El agua de una casa es clara y no tiene microbios, pero un análisis halló plomo disuelto. ¿Qué le falta?', [D.grupos, D.dis], ['De las tres clases, dos ya están controladas. El plomo disuelto anda en iones sueltos, y ni la arena ni el cloro lo sacan. Hace falta un tratamiento pensado para metales.'], 'Un tratamiento que retenga metales disueltos',
      [['Cruzar otra capa de arena, más fina que la anterior', 'olvida que un ion pasa entre los granos'], ['Agregar más cloro del que ya se le puso al tanque', 'usa contra un metal lo que sirve contra microbios'], ['Reposar varios días para que el plomo se asiente', 'trata lo disuelto como si fuera arena'], ['Ningún tratamiento, porque es clara', 'juzga el agua por su aspecto']], 'C'),
    ej3('Cloro para todo el pueblo', 'Un tanque guarda 4000 L. El agua gasta 1,5 mg/L de cloro y deben quedar 0,5 mg/L. ¿Qué masa de cloro se agrega?', [D.mgl, '1 g = 1000 mg'], [['En cada litro va el cloro que se gasta más el que debe quedar.', '1,5 + 0,5 = 2 mg/L'], ['Multiplico por los litros y paso a gramos.', '2 · 4000 = 8000 mg = 8 g']], '8 g',
      [['2 g', 'pone solo el cloro que debe quedar'], ['3 g', 'multiplica 1,5 por 0,5 en lugar de sumarlos'], ['4 g', 'resta los dos valores'], ['6 g', 'pone solo el cloro que se gasta']], 'A'),
    ej3('Del río al caño', 'Ordena el trabajo de una planta: 1) agregar cloro; 2) cruzar la arena; 3) agregar coagulante; 4) dejar reposar.', [D.grupos], ['Primero se junta la arcilla, luego se asienta lo pesado y la arena atrapa lo que quedó flotando. El cloro va al final, porque en agua turbia se gastaría en la suciedad.'], '3 – 4 – 2 – 1',
      [['1 – 3 – 4 – 2', 'gasta el cloro en el agua todavía turbia'], ['2 – 3 – 4 – 1', 'tapa la arena con la arcilla sin juntar'], ['3 – 2 – 4 – 1', 'manda todos los grumos a la arena, antes de asentarlos'], ['4 – 3 – 2 – 1', 'deja reposar una arcilla tan fina que no baja']], 'E'),
    ej3('Dos capas de arena seguidas', 'Un agua trae 500 mg de arena fina. Cada capa de un equipo retiene el 80 % de lo que le llega. ¿Cuánta arena sale tras dos capas?', ['Lo que una capa no retiene pasa a la siguiente'], [['De la primera capa sale el 20 %.', '500 · 0,20 = 100 mg'], ['La segunda deja pasar el 20 % de esos 100 mg.', '100 · 0,20 = 20 mg']], '20 mg',
      [['0 mg', 'suma 80 % y 80 % y cree que ya no queda nada'], ['100 mg', 'cuenta una sola capa'], ['320 mg', 'multiplica dos veces por 0,80, que es lo retenido'], ['400 mg', 'da lo que retiene la primera capa']], 'B'),
    ej3('El análisis que falta', 'Un laboratorio informa que un agua no tiene partículas ni microbios. ¿Qué análisis falta para saber si es potable?', [D.grupos], ['Una por una: partículas, no hay; microbios, tampoco. De las tres clases queda lo disuelto, que no se ve ni con el agua en la mano.'], 'El de sustancias disueltas, como sales',
      [['El de los grumos que dejó el coagulante', 'vuelve a contar partículas'], ['El de color, porque dice si es segura para tomar', 'confunde el aspecto con la composición'], ['Ninguno: con esos dos ya basta', 'olvida lo que está disuelto'], ['El de la arena que arrastra desde el río', 'también cuenta partículas']], 'D'),
  ];
  const agua = {
    id: 'filtrar-no-desinfecta',
    titulo: 'Las etapas del agua potable',
    pregunta: '¿Qué quita cada etapa de una planta de agua?',
    temas: ['Contaminación y potabilización del agua'],
    pieza: 'quim-ambiente',
    aprendizaje: 'Cada etapa trabaja con una clase de impureza: partículas, microbios o sustancias disueltas. El aspecto del agua solo habla de las partículas.',
    actividad: 'Aclarar un agua turbia y contar los granos que quedan.',
    ejemplos: EJ2,
    // Lee: de dónde viene el agua y las primeras etapas (coagular, sedimentar, filtrar); no dice qué deja pasar la arena.
    lee: {
      tarjetas: [
        { titulo: 'Del río al caño', texto: 'El agua de un río trae tierra, restos de plantas y seres muy pequeños. Antes de llegar al caño pasa por una planta de tratamiento, que la limpia en varias etapas.' },
        { titulo: 'Coagular', texto: 'La arcilla del río es tan fina que no se asienta sola. Al agua se le agrega un coagulante, como el sulfato de aluminio, que pega esas partículas. Los grumos que se forman se llaman flóculos.' },
        { titulo: 'Sedimentar y filtrar', texto: 'En un tanque de agua quieta, lo más pesado se va al fondo: eso es sedimentar. Después el agua cruza capas de arena, que atrapan lo que es más grande que sus huecos.' },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego entran 24 granos de arcilla. Cambia cuánto coagulante se agrega y cuenta los granos que llegan al vaso.' },
      ],
    },
    juega: {
      consigna: 'El agua avanza sola por tres tanques. Cambia el coagulante y sigue los granos naranjas: ¿dónde se queda cada uno?',
      mision: { texto: 'Logra que al vaso llegue agua sin ningún grano de arcilla.', logrado: v => v.c === 'justa', bien: 'Con suficiente coagulante, toda la arcilla forma grumos y ninguno cruza la arena.', pista: 'Los granos sueltos cruzan la arena. ¿Qué hace que se junten?' },
      voz: 'Cuenta los granos del vaso en la tercera etapa.',
      leyenda: [{ s: { v: 'c-o', t: '●' }, t: 'grano de arcilla' }, { s: { v: 'c-o', t: '●●' }, t: 'granos pegados: un flóculo' }],
      controles: [
        { id: 'c', etiqueta: 'Coagulante', opciones: [{ valor: 'nada', texto: 'Nada' }, { valor: 'poca', texto: 'Poco' }, { valor: 'justa', texto: 'Suficiente' }], inicio: 'nada' },
        { id: 'e', etiqueta: 'Hasta la etapa', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0, auto: { velocidad: 0.5, modo: 'rebota' } },
      ],
      dibujo: val => planta(etapaDe(val.e), val.c),
      lectura: val => { const e = etapaDe(val.e), p = PZ('quim-ambiente').planta({ etapa: e, dosis: val.c }); return [`Etapa ${e}: ${HACE[e - 1]} · ${p.enAgua} de ${p.total} `, { v: 'c-o', t: 'granos' }, ' siguen en el agua']; },
      minimo: 3,
      // Sin arrastre: el coagulante es una elección de tres dosis y el avance por los tanques ya se mueve solo.
    },
    predice: {
      pregunta: 'Después de filtrar, el agua del río sale transparente. ¿Ya se puede tomar?',
      datos: ['Filtrar: hacer pasar el agua por capas de arena', 'Microbio: ser vivo que solo se ve con microscopio'],
      voz: 'Piensa en todo lo que traía el agua del río.',
      opciones: [
        { id: 'c', texto: 'No: puede llevar microbios y falta desinfectar', correcta: true },
        { id: 'clara', texto: 'Sí: si es transparente, está limpia', error: 'QA16', siFuera: 'Que sea transparente dice que casi no quedan partículas. Un microbio es tan pequeño que miles de ellos caben en una gota sin enturbiarla.' },
        { id: 'doble', texto: 'Sí, siempre que se haya filtrado dos veces seguidas', error: 'QM-FILTRAR-DOBLE', siFuera: 'La segunda capa de arena tiene huecos del mismo tamaño que la primera. Lo que cruzó una puede cruzar la otra, así que hace falta una barrera distinta.' },
      ],
      dibujo: planta(3, 'justa'),
      revelar: planta(3, 'justa', { lupa: 'activos' }),
      coincide: 'Coincide: con la lupa aparecen microbios que la arena dejó pasar.',
      noCoincide: 'Mira el vaso con la lupa: el agua clara todavía lleva microbios.',
    },
    mira: {
      haz: ['Deja quieta el agua', 'Pásala por la arena', 'Míralo con lupa', 'Échale cloro', 'Piensa en lo disuelto'],
      datos: { modo: 'planta', dosis: 'justa', escena: true },
      voz: 'Vamos etapa por etapa, con lupa al final.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El coagulante junta los 24 granos de arcilla en seis flóculos. Todavía no se ha quitado nada: solo se agrupó.' },
        { estado: { corte: 2 }, texto: 'En el agua quieta, los flóculos pesan y bajan. Cinco de los seis se quedan en el fondo del tanque.' },
        { estado: { corte: 3 }, texto: 'El último flóculo no cabe entre los granos de arena y queda arriba. El agua sale clara, sin ninguna partícula a la vista.' },
        // Auditoría conceptual (30 nov, encargo-3/A-quimica.md, ficha Q16): filtrar y desinfectar bajan el riesgo de
        // microbios, pero no garantizan agua potable: falta controlar lo disuelto y comprobarlo con análisis.
        { estado: { corte: 4 }, texto: 'La lupa muestra lo que el ojo no ve. Muchos microbios son más pequeños que los huecos de la arena y pasan con el agua.' },
        { estado: { corte: 5 }, texto: 'El cloro no los retiene: reacciona con ellos y los inactiva, es decir, ya no pueden multiplicarse ni enfermarte.' },
        { estado: { corte: 5 }, texto: 'Queda una tercera clase, lo disuelto. Un metal o una sal cruzan la arena y no reaccionan con el cloro, así que hay que buscarlos con un análisis.' },
      ],
    },
    regla: {
      texto: 'Potabilizar combina barreras. Coagular, sedimentar y filtrar sacan partículas; desinfectar inactiva microbios. Una barrera no reemplaza a la otra, por bien que funcione.',
      ecuacion: [{ llave: ['filtrar'], nota: 'saca partículas' }, ' ≠ ', { llave: ['desinfectar'], nota: 'inactiva microbios' }],
      condicion: 'el agua no trae metales ni sales dañinas disueltas, que piden otros tratamientos. Solo un análisis confirma que el agua es potable.',
      voz: 'Pregunta qué quita cada etapa.',
    },
    mundo: {
      hecho: 'El agua del caño debe llegar con cloro',
      parrafos: [
        'El reglamento peruano de 2010 pide que el agua para beber llegue a las casas con cloro libre. En el 90 % de las muestras de un mes no puede haber menos de 0,5 mg por litro, y en ninguna menos de 0,3 mg por litro.',
        'Es muy poco: 0,5 mg por litro es medio gramo de cloro en mil litros de agua.',
      ],
      pregunta: {
        texto: '¿Por qué se exige que quede cloro, si los microbios ya se inactivaron en la planta?',
        opciones: [
          { id: 'c', texto: 'Porque en tuberías y tanques pueden entrar otros', correcta: true },
          { id: 'clara', texto: 'Porque el cloro mantiene el agua transparente', error: 'QA16', siFuera: 'La transparencia depende de las partículas, y esas ya se quedaron en el fondo y en la arena.' },
          { id: 'metal', texto: 'Porque el cloro saca los metales de las tuberías', error: 'QM-CLORO-TODO', siFuera: 'El cloro no quita metales disueltos. Trabaja contra los microbios.' },
        ],
        porque: 'Entre la planta y tu vaso hay kilómetros de tubería y, muchas veces, un tanque en el techo. El cloro que sobra sigue protegiendo el agua en ese camino.',
      },
      fuente: 'Digesa, Reglamento de la Calidad del Agua para Consumo Humano, D. S. 031-2010-SA, artículo 66',
    },
    resuelve: { generar: resolverDesde('filtrar-no-desinfecta') },
    ahoraTu: { voz: 'Decide primero: ¿partícula, microbio o disuelto?', generar: desdeGenerador('filtrar-no-desinfecta') },
  };

  // ---------- Idea 3: la eutrofización termina en falta de oxígeno ----------
  // Cambia: la cantidad de nutrientes · Permanece: la laguna y sus tres peces · Progresa: las algas, semana a semana ·
  // Se reserva: el oxígeno disuelto, el eslabón que mata a los peces · Debe verse: que con más nutrientes el fondo se tapa.
  const semanaDe = t => Math.min(6, Math.max(0, Math.floor(t + 1e-9)));
  const lago = val => amb({ modo: 'lago', nutrientes: val.n, semana: semanaDe(val.t) });
  const EJ3 = [
    ej(1, 'Alimento para algas', '¿Cuál de estos compuestos alimenta a las algas: NaCl, KNO₃ o CaCO₃?', [D.nut], ['Busco nitrógeno, N, o fósforo, P, en las fórmulas. Solo el KNO₃, un nitrato, lleva uno de los dos.'], 'KNO₃'),
    ej(1, 'El oxígeno de un pez', 'La molécula de agua, H₂O, tiene un átomo de oxígeno. ¿Es ese el oxígeno que respira un pez?', ['Oxígeno disuelto: moléculas de O₂ repartidas entre las de agua'], ['El pez no rompe moléculas de agua. Sus branquias toman las moléculas de O₂ que andan disueltas en ella.'], 'No: respira el O₂ disuelto'),
    ej(1, 'Leer una medida', 'Un lago tiene 8 mg/L de O₂ disuelto. ¿Cuántos miligramos hay en 10 L?', [D.mgl], [['Cada litro lleva 8 mg.', '8 · 10 = 80 mg']], '80 mg'),
    ej(1, 'Con luz', 'Al mediodía, ¿las algas vivas producen más O₂ del que gastan o gastan más del que producen?', ['Fotosíntesis: con luz, una planta o un alga usa CO₂ y suelta O₂'], ['Las algas respiran todo el día, pero con luz también hacen fotosíntesis. Al mediodía suele salir más O₂ del que gastan.'], 'Producen más del que gastan'),
    ej(1, 'Los que descomponen', 'Un alga muerta se hunde y con los días desaparece. ¿Qué seres la descompusieron?', ['Descomponer: romper restos de seres vivos en sustancias más simples'], ['En el fondo viven bacterias que usan los restos como alimento. Al hacerlo respiran, como cualquier ser que come.'], 'Las bacterias'),
    ej(2, 'Se duplican', 'En una maqueta hay 6 algas y cada semana se duplican. ¿Cuántas hay después de 4 semanas?', ['Duplicarse: multiplicarse por 2'], [['Multiplico por 2 una vez por semana, cuatro veces.', '6 · 2 · 2 · 2 · 2 = 96']], '96 algas'),
    ej(2, 'El oxígeno de una laguna', 'Una laguna de 50 m³ tiene 8 mg/L de O₂ disuelto. ¿Cuántos gramos de O₂ hay en total?', [D.gm3], [['Leo 8 mg/L como 8 gramos por metro cúbico.', '8 · 50 = 400 g']], '400 g'),
    ej(2, 'Limpiar sin cerrar el caño', 'Cada mes se retiran las algas de una laguna, pero sigue entrando desagüe sin tratar. ¿Qué pasará con las algas?', [D.nut], ['Retirarlas quita las que ya crecieron, no lo que las alimenta.', 'El desagüe trae nitrógeno y fósforo nuevos, así que otras algas crecen en su lugar.'], 'Volverán a crecer'),
    ej(2, 'El fósforo de un fosfato', '¿Cuántos gramos de fósforo hay en 190 g de iones fosfato, PO₄³⁻?', ['Masas molares: P, 31 g/mol; O, 16 g/mol'], [['Un mol de fosfato pesa 31 + 4 · 16 = 95 g.', '190 / 95 = 2 mol'], ['Cada mol lleva un mol de P.', '2 · 31 = 62 g']], '62 g'),
    ej(2, 'Días de reserva', 'Un estanque tiene 8,5 mg/L de O₂ y las bacterias gastan 0,5 mg/L cada día. Si no entra más, ¿en cuántos días baja a 3 mg/L?', ['El gasto es el mismo todos los días'], [['Lo que tiene que gastarse es la diferencia.', '8,5 − 3 = 5,5 mg/L'], ['Lo reparto en días de 0,5 mg/L.', '5,5 / 0,5 = 11']], '11 días'),
    ej3('Cortar en el primer eslabón', 'Una laguna recibe el desagüe de un pueblo y se llena de algas. ¿Qué medida actúa sobre el primer eslabón de la cadena?', ['Primer eslabón: la llegada de nutrientes'], ['El primer eslabón es lo que entra. Si el desagüe se trata antes, llegan menos nitratos y fosfatos, y los demás eslabones se debilitan solos.'], 'Tratar el desagüe antes de soltarlo',
      [['Sacar las algas con redes', 'actúa en el segundo eslabón'], ['Soltar peces nuevos cada año', 'repone el último y no cambia la causa'], ['Burbujear aire junto al fondo', 'repone oxígeno, que es el final de la cadena'], ['Recoger los restos de la orilla', 'limpia el resultado']], 'C'),
    ej3('Un techo de lenteja', 'Una laguna mide 2000 m² y la lenteja de agua cubre el 40 %. En lo cubierto hay 7 kg por metro cuadrado. ¿Cuántos kilos de lenteja hay?', ['Lenteja de agua: planta diminuta que flota'], [['Primero hallo el área cubierta.', '2000 · 0,40 = 800 m²'], ['Cada metro cuadrado cubierto lleva 7 kg.', '800 · 7 = 5600 kg']], '5600 kg',
      [['800 kg', 'da los metros cuadrados cubiertos'], ['8400 kg', 'usa el 60 % que está libre'], ['14 000 kg', 'usa toda la laguna'], ['560 kg', 'pierde un cero al multiplicar']], 'A'),
    ej3('Lo que cuesta descomponer', 'Una bacteria descompone por completo 90 g de glucosa que dejó un alga muerta. ¿Qué masa de O₂ gasta?', ['C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', 'Masas molares: glucosa, 180 g/mol; O₂, 32 g/mol'], [['Paso la glucosa a moles.', '90 / 180 = 0,5 mol'], ['Cada mol gasta 6 mol de O₂.', '0,5 · 6 · 32 = 96 g']], '96 g',
      [['16 g', 'usa un mol de O₂ por cada mol de glucosa'], ['48 g', 'usa 16 g/mol, la masa de un átomo de O'], ['90 g', 'supone que se gasta la misma masa'], ['192 g', 'cuenta un mol entero de glucosa']], 'E'),
    ej3('Dos medidas en una laguna', 'En una laguna verde, el agua de arriba tiene 9 mg/L de O₂ y la del fondo, 1 mg/L. ¿Qué lo explica?', ['Las algas muertas se hunden'], ['Arriba hay luz y algas vivas que sueltan O₂. Al fondo caen las muertas, y ahí trabajan las bacterias que respiran mientras las descomponen.'], 'Abajo, las bacterias gastan O₂ al descomponer',
      [['Abajo, los fosfatos rompen las moléculas de O₂', 'trata al fosfato como veneno, y es alimento'], ['Abajo, el agua trae menos átomos de O en su H₂O', 'confunde el O del agua con el O₂ disuelto'], ['Arriba, las algas atrapan el O₂ y no lo dejan bajar', 'inventa una barrera'], ['Arriba, los peces sueltan O₂ cuando respiran', 'invierte la respiración, que gasta O₂']], 'B'),
    ej3('¿Cuánta agua queda sin oxígeno?', 'Las bacterias de una laguna gastan 1800 g de O₂. El agua tenía 9 mg/L. ¿Cuántos metros cúbicos podrían quedar sin nada de O₂?', [D.gm3], [['Cada metro cúbico tenía 9 g de O₂. Reparto el gasto en porciones de 9 g.', '1800 / 9 = 200 m³']], '200 m³',
      [['20 m³', 'pierde un cero al dividir'], ['1800 m³', 'supone un gramo en cada metro cúbico'], ['1809 m³', 'suma los dos números'], ['16 200 m³', 'multiplica en lugar de dividir']], 'D'),
  ];
  const eutro = {
    id: 'eutrofizacion',
    titulo: 'Un lago con demasiados nutrientes',
    pregunta: '¿Por qué demasiado alimento daña a un lago?',
    temas: ['Eutrofización'],
    pieza: 'quim-ambiente',
    aprendizaje: 'Los nutrientes hacen crecer algas. Cuando esas algas mueren, su descomposición cambia el agua. El color verde es la primera señal, no el final.',
    actividad: 'Cambiar los nutrientes de una laguna y contar sus algas semana a semana.',
    ejemplos: EJ3,
    // Lee: la laguna verde, nutrientes y la palabra eutrofización; no dice qué eslabón daña a los peces.
    lee: {
      tarjetas: [
        { titulo: 'Un lago que se pone verde', texto: 'Hay lagunas donde el agua, que antes era clara, se ve verde. Ese verde son algas: seres muy pequeños que viven en el agua y usan la luz, como las plantas.' },
        { titulo: 'Alimento para las algas', texto: 'Las algas crecen con nitrógeno y fósforo, igual que el maíz de una chacra. Los nitratos y los fosfatos llegan al agua con los fertilizantes, los detergentes y los desagües.' },
        { titulo: 'Una palabra larga', texto: 'Al exceso de nutrientes en un lago, y a todo lo que desencadena, se le llama eutrofización. La palabra viene del griego y quiere decir «bien alimentado».' },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, cada punto verde es un alga de la maqueta. Cambia los nutrientes y mira cuándo dejan de verse las piedras y las plantas del fondo.' },
      ],
    },
    juega: {
      consigna: 'Cambia los nutrientes y cuenta las algas en la semana 6.',
      mision: { texto: 'Encuentra con qué nutrientes el fondo de la laguna deja de verse.', logrado: v => v.n === 'muchos', bien: 'Con muchos nutrientes, las algas se duplican cada semana hasta tapar el fondo.', pista: 'Espera hasta la semana 6 con cada opción.' },
      voz: 'Compara la semana 6 con cada opción.',
      leyenda: [{ s: { v: 'c-d', t: '●' }, t: 'alga de la maqueta' }],
      controles: [
        { id: 'n', etiqueta: 'Nutrientes', opciones: [{ valor: 'pocos', texto: 'Pocos' }, { valor: 'regular', texto: 'Regular' }, { valor: 'muchos', texto: 'Muchos' }] },
        { id: 't', etiqueta: 'Semana', color: 'c-h', min: 0, max: 6, paso: 1, inicio: 0, decimales: 0, auto: { velocidad: 1 } },
      ],
      dibujo: lago,
      lectura: val => { const s = semanaDe(val.t), a = PZ('quim-ambiente').algas(val.n, s); return [`Semana ${s} · `, { v: 'c-d', t: `${a} algas` }, ` · el fondo ${PZ('quim-ambiente').seVe(a) ? 'se ve' : 'ya no se ve'}`]; },
      // Sin arrastre: los nutrientes son una elección y las semanas ya avanzan solas.
      minimo: 2,
    },
    predice: {
      pregunta: 'Un lago se pone verde por el exceso de fosfatos de los detergentes. ¿Qué hace morir a sus peces?',
      datos: ['Los peces respiran el O₂ disuelto en el agua', 'Las algas viven poco y, al morir, se hunden'],
      voz: 'Piensa qué pasa con tantas algas unas semanas después.',
      opciones: [
        // Auditoría conceptual (30 nov, encargo-3/A-quimica.md, ficha Q17): las algas también respiran, incluso de día;
        // de día su fotosíntesis suele ganarle a ese gasto, y la caída viene de noche y con la descomposición.
        { id: 'c', texto: 'La falta de oxígeno que dejan las algas al descomponerse', correcta: true },
        { id: 'color', texto: 'El color verde, que tapa la luz', error: 'QA15', siFuera: 'Un pez puede vivir con poca luz. El verde es la señal que se ve desde afuera; lo que mata llega después, cuando esas algas mueren.' },
        { id: 'veneno', texto: 'Los fosfatos, que son venenosos para los peces', error: 'QM-FOSFATO-VENENO', siFuera: 'En esas cantidades, los fosfatos no envenenan: alimentan a las algas. El daño a los peces llega al final de la cadena.' },
        { id: 'algas', texto: 'Las algas vivas, que gastan en respirar todo el oxígeno del día', error: 'QM-ALGAS-O2', siFuera: 'Las algas vivas también respiran, pero de día su fotosíntesis suele dar más oxígeno del que gastan. El oxígeno cae de noche y, sobre todo, cuando se descomponen las algas muertas.' },
      ],
      dibujo: amb({ modo: 'lago', nutrientes: 'muchos', semana: 5 }),
      revelar: amb({ modo: 'lago', escena: true }, { corte: 5 }),
      coincide: 'Coincide: abajo, las bacterias gastaron casi todo el O₂ disuelto.',
      noCoincide: 'Cuenta el O₂ de abajo: las bacterias gastaron casi todo.',
    },
    mira: {
      haz: ['Espera unas semanas', 'Mira el fondo', 'Cuenta el O₂', 'Mira los peces'],
      datos: { modo: 'lago', escena: true },
      voz: 'Un eslabón por paso. Cuenta el O₂ de abajo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un desagüe lleva nitratos y fosfatos a la laguna. Por ahora hay pocas algas y quedan las 10 moléculas de O₂ de la maqueta.' },
        { estado: { corte: 2 }, texto: 'Con tanto alimento, las algas se multiplican. El agua se pone verde y a las plantas del fondo les llega menos luz.' },
        { estado: { corte: 3 }, texto: 'Cada alga vive poco. Las que mueren se hunden y forman una capa de restos.' },
        { estado: { corte: 4 }, texto: 'Las bacterias descomponen esos restos y, al hacerlo, respiran. De noche también las algas vivas gastan O₂. De 10 moléculas quedan 3.' },
        { estado: { corte: 5 }, texto: 'Queda una sola molécula de O₂. Los peces se asfixian, aunque a su alrededor haya agua de sobra.' },
      ],
    },
    regla: {
      texto: 'La eutrofización es una cadena. Llegan nutrientes de más, crecen las algas y luego mueren; las bacterias que las descomponen gastan el oxígeno disuelto, y los peces se quedan sin él.',
      ecuacion: ['algas → restos → menos O₂'],
      condicion: 'llegan más nutrientes de los que la laguna puede usar y el agua se renueva poco. En un río rápido, el agua se mezcla con aire y repone su oxígeno.',
      voz: 'Sigue la cadena hasta el final.',
    },
    mundo: {
      hecho: 'En una bahía de Puno creció mucha lenteja de agua',
      parrafos: [
        'La lenteja de agua es una planta diminuta que flota. Un estudio la pesó en la bahía interior de Puno, en el lago Titicaca, entre 2005 y 2006: en promedio halló 6,94 kg en cada metro cuadrado cubierto.',
        'El autor lo atribuye a los nutrientes que llegan con aguas residuales mal tratadas. Compara la capa de lenteja con un paraguas, porque no deja pasar los rayos del sol.',
      ],
      pregunta: {
        texto: 'Si se retira toda la lenteja y nada más cambia, ¿qué se espera después?',
        opciones: [
          { id: 'c', texto: 'Que vuelva a crecer, porque su alimento sigue llegando', correcta: true },
          { id: 'fin', texto: 'Que el problema termine, porque ya no hay plantas', error: 'QM-EUTRO-SINTOMA', siFuera: 'La lenteja es el resultado. Mientras lleguen nitratos y fosfatos, otra lenteja u otras algas ocuparán su lugar.' },
          { id: 'luz', texto: 'Que no vuelva, porque ahora entra más luz', error: 'QM-EUTRO-LUZ', siFuera: 'Con más luz y el mismo alimento, las plantas y las algas crecen mejor, no peor.' },
        ],
        porque: 'Retirarla alivia por un tiempo. Para cortar la cadena hay que actuar en el primer eslabón, que es el agua residual sin tratar.',
      },
      fuente: 'Canales-Gutiérrez, Evaluación de la biomasa y manejo de Lemna gibba en la bahía interior del lago Titicaca, Puno. Ecología Aplicada, 2010',
    },
    resuelve: { generar: resolverDesde('eutrofizacion') },
    ahoraTu: { voz: 'Busca el eslabón: ¿qué causa a qué?', generar: desdeGenerador('eutrofizacion') },
  };

  // ---------- Idea 4: reciclar se mide con flujos ----------
  // Cambia: la fracción recolectada y la recuperada · Permanece: 100 kg de botellas · Progresa: dos cortes sucesivos ·
  // Se reserva: el segundo porcentaje, que muerde lo recolectado · Debe verse: cuánto vuelve de verdad.
  const barra = (rec, recu, corte = 2) => ({ datos: { total: 100, sufijo: ' kg', decimales: 1, color: 'i', tramos: [{ tipo: 'descuento', pct: 100 - rec, color: 'o' }, { tipo: 'descuento', pct: 100 - recu, color: 'f' }] }, estado: { corte } });
  const EJ4 = [
    ej(1, 'Cartón que llega', 'De 200 kg de cartón desechado se recolecta el 70 %. ¿Cuántos kilos llegan a la planta?', [D.rec], [['Tomo 70 de cada 100 kg.', '200 · 0,70 = 140 kg']], '140 kg'),
    ej(1, 'Lo que descarta la planta', 'Una planta recibe 80 kg de botellas y descarta 12 kg de etiquetas y suciedad. ¿Qué porcentaje de lo recibido recupera?', [D.recu], [['Recupera lo que no descarta.', '80 − 12 = 68 kg'], ['Lo comparo con lo recibido.', '68 / 80 = 0,85']], '85 %'),
    ej(1, 'Una palabra en el envase', 'Un envase dice «reciclable». ¿Eso asegura que volverá como material?', ['Reciclar: convertir un material usado en material nuevo'], ['La palabra dice lo que se puede hacer, no lo que se hizo. Si nadie lo recolecta, termina en un botadero con etiqueta y todo.'], 'No: solo dice que se puede reciclar'),
    ej(1, 'Se recolecta todo', 'Un colegio recolecta el 100 % de sus latas y la planta recupera el 60 % de lo que recibe. ¿Qué porcentaje de las latas vuelve?', [D.rec, D.recu], ['Como llega todo, lo único que quita es la planta. Vuelve el mismo 60 %.'], '60 %'),
    ej(1, 'Los kilos que faltaron', 'De 500 kg de vidrio desechado se recolecta el 35 %. ¿Cuántos kilos nunca llegan a la planta?', [D.rec], [['Si llega el 35 %, no llega el 65 %.', '500 · 0,65 = 325 kg']], '325 kg'),
    ej(2, 'Papel de una oficina', 'Se desechan 800 kg de papel, se recolecta la mitad y la planta recupera el 90 % de lo que recibe. ¿Cuántos kilos vuelven?', [D.rec, D.recu], [['Hallo los kilos que llegan.', '800 · 0,50 = 400 kg'], ['El 90 % se toma de esos 400.', '400 · 0,90 = 360 kg']], '360 kg', { pieza: 'barra-porcentaje', datos: Object.assign({}, barra(50, 90).datos, { total: 800, tramos: [{ tipo: 'descuento', pct: 50, color: 'o' }] }), estado: { corte: 1 } }),
    ej(2, 'Sin saber los kilos', 'Se recolecta el 60 % de las latas y se recupera el 75 % de lo recolectado. ¿Qué porcentaje del total vuelve?', [D.rec, D.recu], [['Supongo 100 kg de latas: llegan 60 kg.', '100 · 0,60 = 60 kg'], ['Recupero el 75 % de lo que llegó.', '60 · 0,75 = 45 kg']], '45 %'),
    ej(2, 'El trabajo de la planta', 'De cada 100 kg de vidrio se recolectan 30 kg y vuelven 24 kg. ¿Qué porcentaje de lo que recibe recupera la planta?', [D.recu], ['El porcentaje de la planta se saca sobre lo que ella recibió, que son 30 kg.', ['Divido lo que sale entre lo que entró.', '24 / 30 = 0,80']], '80 %'),
    ej(2, 'De regreso al total', 'Volvieron 84 kg de plástico. Se había recolectado el 35 % y recuperado el 80 % de eso. ¿Cuántos kilos se desecharon?', [D.rec, D.recu], [['Deshago el último paso: los 84 kg son el 80 % de lo que llegó.', '84 / 0,80 = 105 kg'], ['Esos 105 kg son el 35 % del total.', '105 / 0,35 = 300 kg']], '300 kg'),
    ej(2, 'Dos ciudades', 'La ciudad P recolecta el 80 % y recupera el 50 %. La ciudad Q recolecta el 50 % y recupera el 90 %. ¿En cuál vuelve más de lo desechado?', [D.rec, D.recu], [['En la ciudad P, de 100 kg llegan 80 y vuelve la mitad.', '80 · 0,50 = 40 kg'], ['En la ciudad Q llegan 50 y se recupera casi todo.', '50 · 0,90 = 45 kg']], 'En la ciudad Q'),
    ej3('Diez puntos para gastar', 'Una ciudad recolecta el 20 % y recupera el 90 % de lo recolectado. Puede subir uno de los dos en 10 puntos. ¿Qué parte vuelve, como máximo?', ['Subir 10 puntos: pasar, por ejemplo, de 20 % a 30 %'], [['Si sube la recolección, llega el 30 %.', '0,30 · 0,90 = 0,27'], ['Si sube la planta, recupera todo, pero solo le llega el 20 %.', '0,20 · 1,00 = 0,20'], 'Conviene recolectar más, porque ahí es donde se pierde casi todo.'], '27 %',
      [['18 %', 'da lo que vuelve antes de cualquier mejora'], ['20 %', 'mejora la planta, que ya funcionaba bien'], ['28 %', 'le suma los 10 puntos al resultado de 18 %'], ['30 %', 'da lo recolectado y olvida la planta']], 'C'),
    ej3('Tres vueltas de una botella', 'Un lote de 500 kg de vidrio se recicla tres veces seguidas y en cada vuelta se recupera el 80 %. ¿Cuánto vidrio queda?', ['Cada vuelta empieza con lo que quedó de la anterior'], [['Multiplico por 0,80 una vez por vuelta.', '500 · 0,80 · 0,80 · 0,80 = 256 kg']], '256 kg',
      [['200 kg', 'quita tres veces el 20 % de los 500 kg iniciales'], ['320 kg', 'cuenta solo dos vueltas'], ['400 kg', 'cuenta una sola vuelta'], ['204,8 kg', 'cuenta cuatro vueltas']], 'A'),
    ej3('Dos materiales en un camión', 'Se desechan 300 kg de plástico, del que vuelve el 50 %, y 100 kg de aluminio, del que vuelve el 90 %. ¿Qué porcentaje del total vuelve?', [D.vuelve], [['Sumo los kilos que vuelven de cada uno.', '150 + 90 = 240 kg'], ['Los comparo con los 400 kg desechados.', '240 / 400 = 0,60']], '60 %',
      [['37,5 %', 'cuenta solo el plástico sobre los 400 kg'], ['45 %', 'multiplica los dos porcentajes, como si fueran pasos seguidos'], ['70 %', 'promedia sin mirar que hay más plástico'], ['90 %', 'mira solo el aluminio']], 'E'),
    ej3('Botellas con suciedad', 'A una planta llegan 600 kg de botellas, y el 10 % de esa masa es suciedad. Del plástico limpio recupera el 80 %. ¿Cuántos kilos recupera?', [D.recu], [['Quito la suciedad.', '600 · 0,90 = 540 kg'], ['Del plástico limpio, el 80 %.', '540 · 0,80 = 432 kg']], '432 kg',
      [['420 kg', 'suma 10 % y 20 % y los quita de una vez'], ['480 kg', 'olvida la suciedad'], ['540 kg', 'solo quita la suciedad'], ['48 kg', 'recupera el 80 % de la suciedad']], 'B'),
    ej3('Una meta para la ciudad', 'Una ciudad quiere que vuelva el 30 % de sus latas. Su planta recupera el 75 % de lo que recibe. ¿Qué porcentaje debe recolectar?', [D.rec, D.recu], ['Busco qué recolección, multiplicada por 0,75, da 0,30.', ['Divido.', '0,30 / 0,75 = 0,40']], '40 %',
      [['22,5 %', 'multiplica los dos porcentajes'], ['30 %', 'olvida lo que la planta descarta'], ['45 %', 'resta 30 de 75'], ['55 %', 'le suma a la meta el 25 % que la planta descarta']], 'D'),
  ];
  const reciclaje = {
    id: 'reciclaje-flujos',
    titulo: 'Reciclar se mide con flujos',
    pregunta: '¿Cuánto de lo que botamos vuelve de verdad?',
    temas: ['Reciclaje y tecnologías limpias'],
    pieza: 'barra-porcentaje',
    aprendizaje: 'Lo que vuelve depende de dos pasos seguidos. El segundo porcentaje se toma sobre lo que dejó el primero, no sobre el total.',
    actividad: 'Seguir 100 kg de botellas y buscar cuánto vuelve como material.',
    ejemplos: EJ4,
    // Lee: recolectar y recuperar como dos pasos, y medir en kilos; no dice cómo se combinan los dos porcentajes.
    lee: {
      tarjetas: [
        { titulo: 'Después de la feria', texto: 'Después de una feria quedan bolsas llenas de botellas de plástico. Algunas llegan a un centro de acopio; otras terminan en la calle, en un botadero o en el río.' },
        { titulo: 'Dos pasos distintos', texto: 'Recolectar es juntar las botellas y llevarlas a la planta. Recuperar es lo que la planta logra convertir en material nuevo. Lo demás se descarta: etiquetas, restos y suciedad.' },
        { titulo: 'Seguir los kilos', texto: 'La palabra «reciclable» no dice cuánto se recicla. Para saberlo se siguen los kilos, igual que se sigue el dinero en una cuenta: cuántos entran a cada paso y cuántos salen.' },
        { titulo: 'Qué mirar al jugar', texto: ['La barra de arriba son 100 kg de botellas. Mira cómo se acorta en cada paso y lee la masa ', m, ', en kilogramos, que vuelve al final.'] },
      ],
    },
    juega: {
      consigna: 'Lo recolectado sube y baja solo. Arrastra los dos círculos: ¿qué le pasa a lo recuperado cuando llega menos?',
      mision: { texto: 'De 100 kg de botellas, haz que vuelvan justo 36 kg.', logrado: v => Number.isInteger(v.a) && v.a % 10 === 0 && v.a * v.b === 3600, bien: 'Hay más de una manera: 60 % y 60 %, o 40 % y 90 %.', pista: 'Detén lo recolectado con el dedo y ajusta lo recuperado.' },
      voz: 'Mira sobre qué se aplica el segundo porcentaje.',
      leyenda: [{ s: { v: 'c-o', t: '▬' }, t: 'no se recolectó' }, { s: { v: 'c-f', t: '▬' }, t: 'la planta lo descartó' }],
      controles: [
        { id: 'a', etiqueta: 'Recolectado', color: 'c-o', min: 30, max: 90, paso: 10, inicio: 50, unidad: '%', decimales: 0, auto: { velocidad: 15, modo: 'rebota' } },
        { id: 'b', etiqueta: 'Recuperado', color: 'c-f', min: 60, max: 90, paso: 10, inicio: 70, unidad: '%', decimales: 0 },
      ],
      // Animación: lo recolectado barre de 30 a 90 %; se dibuja en por cientos enteros (los rótulos no muestran decimales).
      dibujo: val => barra(Math.round(val.a), val.b),
      lectura: val => [`Llega el ${f(Math.round(val.a), 0)} % · vuelve `, m, ` = ${f(Math.round(val.a) * val.b / 100, 1)} kg`],
      minimo: 3,
      // Se agarra el final de la cota «base», que es lo recolectado (ahí no tapa ningún rótulo), y el borde del segundo pedazo, lo
      // recuperado (sobre lo recolectado). Responde la barra, que se acorta, y los kilos que vuelven.
      arrastres: [
        { id: 'recolectado', etiqueta: 'final de lo recolectado', color: 'c-o',
          donde: val => ({ x: xBarra(val.a), y: 28 }),
          mover: pt => ({ a: (pt.x - 10) / 3 }) },
        { id: 'recuperado', etiqueta: 'borde de lo recuperado', color: 'c-f',
          donde: val => ({ x: xBarra(val.a * val.b / 100), y: yFila(2) }),
          mover: (pt, val) => ({ b: 100 * (pt.x - 10) / (3 * val.a) }) },
      ],
    },
    predice: {
      pregunta: 'Una ciudad recolecta el 40 % de sus botellas y la planta recupera el 85 % de lo recolectado. ¿Qué parte del total vuelve como material?',
      datos: [D.rec, D.recu],
      voz: 'Imagina 100 kg y síguelos.',
      opciones: [
        { id: 'c', texto: '34 %', correcta: true },
        { id: 'ultimo', texto: '85 %', error: 'QM-RECICLAJE-ULTIMO', siFuera: 'La planta logra el 85 %, pero de lo que recibe. A la planta nunca llegó el 60 % de las botellas.' },
        { id: 'promedio', texto: '62,5 %', error: 'QM-PROMEDIO', siFuera: 'Promediaste 40 y 85, y eso da 62,5 %. Pero es más de lo que se recolectó: no puede volver más de lo que llegó.' },
        { id: 'resta', texto: '25 %', error: 'QM-RESTA-PCT', siFuera: 'Al 40 % le quitaste 15 puntos, y quedó 25 %. La planta no descarta 15 de cada 100 kg del total, sino 15 de cada 100 kg que recibe.' },
      ],
      dibujo: barra(40, 85, 0),
      revelar: { datos: barra(40, 85).datos, estado: { corte: 2, final: true } },
      coincide: 'Coincide: llegan 40 kg y de ellos vuelven 34 kg.',
      noCoincide: 'De 100 kg llegan 40 kg, y el 85 % de 40 kg son 34 kg.',
    },
    mira: {
      haz: ['Junta las botellas', 'Llévalas a la planta', 'Busca la mayor pérdida', 'Piensa en botar menos'],
      datos: barra(40, 85).datos,
      voz: 'Sigamos los kilos, no los porcentajes.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Empezamos con 100 kg de botellas desechadas. Con 100, cada kilo vale un 1 % y la cuenta se lee sola.' },
        { estado: { corte: 1 }, texto: 'Se recolecta el 40 %, así que llegan 40 kg a la planta. Los otros 60 kg ya se perdieron.', ecuacion: ['100 · 0,40 = 40 kg'] },
        { estado: { corte: 2 }, texto: ['La planta recupera el 85 % de esos 40 kg. Esa es la masa ', m, ' que vuelve.'], ecuacion: [m, ' = 40 · 0,85 = 34 kg'] },
        { estado: { corte: 2 }, texto: 'De 100 kg volvieron 34 kg: el 34 %. La mayor pérdida estuvo en la recolección, y ahí conviene mejorar primero.' },
        { estado: { corte: 2 }, texto: 'Hay otra manera de ganar: botar menos. Una tecnología limpia cambia el proceso para que salgan menos residuos desde el comienzo.' },
      ],
    },
    regla: {
      texto: 'La masa que vuelve se halla en dos pasos: a la masa desechada se le aplica la fracción recolectada y, a lo que queda, la fracción que la planta recupera. La segunda fracción nunca se aplica al total.',
      ecuacion: [m, ' = ', { llave: ['100'], nota: 'total' }, ' · ', { llave: [{ v: 'c-o', t: '0,40' }], nota: 'se junta' }, ' · ', { llave: [{ v: 'c-f', t: '0,85' }], nota: 'se recupera' }],
      condicion: 'lo recuperado se mide sobre lo que llegó a la planta. Si un informe lo da sobre el total, ese porcentaje ya incluye los dos pasos.',
      voz: 'Sigue los kilos de un paso al siguiente.',
    },
    mundo: {
      hecho: 'En 2024, el Perú aprovechó el 2,6 % de su basura',
      parrafos: [
        'El Ministerio del Ambiente mide cuánto de la basura de las ciudades se recicla o se convierte en compost. En 2024 fue el 2,6 % de lo generado: de cada 1000 partes, 26.',
        'El mismo informe dice qué hay en los residuos de las casas. El 56,5 % es orgánico, como cáscaras y restos de comida. Otro 22,1 % es inorgánico y se puede reciclar, como botellas, latas y vidrio.',
      ],
      pregunta: {
        texto: 'Según esos datos, ¿qué residuo de las casas tiene más masa por aprovechar?',
        opciones: [
          { id: 'c', texto: 'Los restos orgánicos, que pueden ser compost', correcta: true },
          { id: 'plastico', texto: 'Los plásticos y las latas, porque son lo reciclable', error: 'QM-RECICLA-PLASTICO', siFuera: 'Es lo primero que se nos ocurre, pero suman 22,1 %. Los restos de comida son más del doble.' },
          { id: 'igual', texto: 'Ninguno: solo se puede aprovechar el 2,6 %', error: 'QM-RECICLA-TECHO', siFuera: 'El 2,6 % es lo que se aprovechó ese año, no lo que se puede aprovechar.' },
        ],
        porque: 'El 56,5 % es más de la mitad. Para aprovecharlo hay que separarlo en casa, antes de que se mezcle con lo demás.',
      },
      fuente: 'Ministerio del Ambiente, Anuario estadístico del sector Ambiente 2025. sinia.minam.gob.pe',
    },
    resuelve: { generar: resolverDesde('reciclaje-flujos') },
    ahoraTu: { voz: 'Pregunta de qué total es cada porcentaje.', generar: desdeGenerador('reciclaje-flujos') },
  };

  // ---------- Idea 5: no toda unión suelta agua (polímeros) ----------
  // Cambia: el monómero y cuántos se unen · Permanece: la fila de carbonos · Progresa: la cadena crece de dos en dos
  // carbonos · Se reserva: la condensación, que sí suelta agua · Debe verse: qué pasa con cada átomo que entra.
  // Animación: n avanza solo de 2 a 4 y vuelve a empezar. La parte entera son las piezas ya unidas; en la primera mitad
  // de cada tramo llega desde abajo la pieza siguiente, con su doble enlace, y en la mitad se engancha: el doble enlace
  // se abre y pasa a ser un enlace simple más de la cadena.
  const PIEZA = {
    etileno: { ps: 'etilenos', b: 'CH₂', C: 2, H: 4 },
    propileno: { ps: 'propilenos', b: 'CH', cuelga: 'CH₃', C: 3, H: 6 },
    vinilo: { ps: 'cloruros de vinilo', b: 'CH', cuelga: 'Cl', C: 2, H: 3, Cl: 1 },
  };
  const sitio = i => { const fila = Math.floor(i / 4), k = i % 4, cl = fila % 2 ? 3 - k : k; return { x: cl * 1.5, y: fila * 2.1 }; };
  const unidos = n => Math.min(4, Math.max(2, Math.round(n)));
  const llegando = n => { const r = n - Math.floor(n); return unidos(n) < 4 && r > 1e-6 && r < 0.5; };
  const cuenta = (n, k) => ['C', 'H', 'Cl'].filter(e => PIEZA[k][e]).map(e => `${n * PIEZA[k][e]} ${e}`);
  const enFila = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0]);
  function poli(n, k = 'etileno', nota) {
    const M = PIEZA[k], atomos = [], enlaces = [], nu = unidos(n), llega = n - Math.floor(n);
    const pon = (id, i, dy, color) => {
      const p = sitio(i), segundo = i % 2 === 1;
      atomos.push({ id, t: segundo ? M.b : 'CH₂', x: p.x, y: p.y + dy, color });
      if (segundo && M.cuelga) { atomos.push({ id: `${id}g`, t: M.cuelga, x: p.x, y: p.y + dy + 0.95, color }); enlaces.push({ a: id, b: `${id}g` }); }
    };
    // En serpentina, cuatro por fila: la cadena es una sola fila de enlaces aunque se doble en el papel.
    for (let i = 0; i < 2 * nu; i++) { pon(`c${i}`, i, 0, 'i'); if (i) enlaces.push({ a: `c${i - 1}`, b: `c${i}` }); }
    if (llegando(n)) { const dy = 1.2 * (1 - llega / 0.5); [0, 1].forEach(j => pon(`l${j}`, 2 * nu + j, dy, 'h')); enlaces.push({ a: 'l0', b: 'l1', orden: 2 }); }
    const ult = sitio(2 * nu - 1), dir = ult.y > 1 ? -1 : 1;
    // Los textos de las esquinas (desde: 99) no se ven: fijan el encuadre, así la cadena no se corre mientras crece.
    return { pieza: 'quim-molecula', datos: { escala: 40, alto: 230, atomos, enlaces, textos: [{ x: -0.85, y: 0, t: '…' }, ...(llegando(n) ? [] : [{ x: ult.x + 0.85 * dir, y: ult.y, t: '…' }]), { x: 2.25, y: 4.15, t: nota || `${nu} ${M.ps} en la cadena` },
      { x: -0.95, y: -0.3, t: '', desde: 99 }, { x: 5.4, y: 4.15, t: '', desde: 99 }],
      alt: `Cadena formada por ${nu} ${M.ps}: ${2 * nu} carbonos en fila${M.cuelga ? `, con un ${M.cuelga} colgado de cada segundo carbono` : ''}.${nota ? ` ${nota}.` : ''}` }, estado: {} };
  }
  // La manija va 22 px debajo del último carbono de la cadena, con el encuadre de la cadena actual.
  const finPoli = v => { const d = poli(v.n, v.m).datos, g = PZ('quim-molecula').encuadre(d), id = `c${2 * unidos(v.n) - 1}`, a = d.atomos.find(x => x.id === `${id}g`) || d.atomos.find(x => x.id === id); return { x: g.X(a.x), y: g.Y(a.y) + 22 }; };
  const MIRA_POLI = {
    escala: 34, alto: 260,
    atomos: [
      { id: 'a1', t: 'CH₂', x: -0.6, y: 0, color: 'i', desde: 1 }, { id: 'a2', t: 'CH₂', x: 0.9, y: 0, color: 'i', desde: 1 }, { id: 'a3', t: 'CH₂', x: 2.4, y: 0, color: 'i', desde: 1 }, { id: 'a4', t: 'CH₂', x: 3.9, y: 0, color: 'i', desde: 1 },
      { id: 'r1', t: 'R–COOH', x: 0, y: 2.4, desde: 3 }, { id: 'r2', t: 'HO–R′', x: 2.6, y: 2.4, desde: 3 },
      { id: 'e1', t: 'R–COO–R′', x: 0.7, y: 4.2, desde: 4 }, { id: 'w', t: 'H₂O', x: 3.3, y: 4.2, color: 'h', desde: 4 },
    ],
    enlaces: [{ a: 'a1', b: 'a2', orden: 2, desde: 1, hasta: 1 }, { a: 'a3', b: 'a4', orden: 2, desde: 1, hasta: 1 }, { a: 'a1', b: 'a2', desde: 2 }, { a: 'a2', b: 'a3', desde: 2 }, { a: 'a3', b: 'a4', desde: 2 }],
    textos: [{ x: 1.8, y: 0.9, t: 'adición: no sale nada', color: 'i', desde: 2 }, { x: 1.3, y: 2.4, t: '+', desde: 3 }, { x: 2.3, y: 4.2, t: '+', desde: 4 }, { x: 1.8, y: 5.1, t: 'condensación: sale agua', color: 'h', desde: 5 }],
    flechas: [{ de: [1.6, 3.0], a: [1.6, 3.6], desde: 4 }],
    alt: 'Arriba, adición: dos etilenos abren su doble enlace y quedan cuatro grupos CH₂ en fila. Abajo, condensación: un ácido y un alcohol forman un éster y sueltan una molécula de agua.',
  };
  const EJ5 = [
    ej(1, 'La pieza y la cadena', 'El poliestireno de los vasos blancos se forma con miles de moléculas de estireno. ¿Cuál es el monómero y cuál el polímero?', ['Monómero: pieza que se repite. Polímero: cadena de muchas piezas'], ['La pieza pequeña es el estireno. La cadena enorme es el poliestireno; «poli» quiere decir «muchos».'], 'Monómero: estireno; polímero: poliestireno'),
    ej(1, '¿Puede engancharse?', 'El etano es CH₃–CH₃. ¿Puede formar una cadena por adición?', [D.adi], ['Para unirse por adición hace falta un doble enlace que se abra. El etano solo tiene enlaces simples: no tiene nada que abrir.'], 'No: no tiene doble enlace'),
    ej(1, 'Carbonos en fila', 'Se unen 6 etilenos, CH₂=CH₂, en una sola cadena. ¿Cuántos carbonos tiene la fila?', [D.adi], [['Cada etileno aporta 2 carbonos.', '6 · 2 = 12']], '12 carbonos'),
    ej(1, 'Uniones en una fila', 'Una cadena abierta tiene 8 piezas en fila. ¿Cuántas uniones hay entre ellas?', ['Cadena abierta: sus extremos no se tocan'], [['Es como una fila de 8 personas de la mano: hay una unión menos que personas.', '8 − 1 = 7']], '7 uniones'),
    ej(1, 'Apareció agua', 'Al unirse dos moléculas se forma otra más grande y, además, una de H₂O. ¿Esa unión es por adición o por condensación?', [D.adi], ['En la adición todo queda en la cadena. Aquí sobró una molécula pequeña, y esa es la señal de la condensación.'], 'Por condensación'),
    ej(2, 'Una cadena de etilenos', 'Se unen por adición 50 moléculas de etileno, CH₂=CH₂. ¿Qué masa molar tiene la cadena?', [D.adi, 'Masas molares: C, 12 g/mol; H, 1 g/mol'], [['Un etileno pesa 2 · 12 + 4 · 1 = 28 g/mol.', '50 · 28 = 1400 g/mol'], 'No se resta nada, porque no sale ninguna molécula.'], '1400 g/mol'),
    ej(2, 'Hidrógenos en la cadena', 'Se unen por adición 20 moléculas de propileno, C₃H₆. ¿Cuántos átomos de H tiene la cadena?', [D.adi], ['Todos los átomos que entran se quedan.', ['Cada pieza trae 6 hidrógenos.', '20 · 6 = 120']], '120 átomos de H'),
    ej(2, 'El agua que salió', 'Se unen por condensación 12 moléculas de glicina en una cadena abierta. ¿Cuántas moléculas de agua salen y qué masa tienen por mol de cadena?', [D.cond], [['Hay una unión menos que piezas, y cada una suelta un agua.', '12 − 1 = 11'], ['Multiplico por la masa del agua.', '11 · 18 = 198 g']], '11 moléculas; 198 g'),
    ej(2, 'De la unidad al monómero', 'Una goma repite la unidad –CH₂–C(CH₃)₂– y se formó por adición. ¿Cuál es la fórmula de su monómero?', [D.adi], ['Al formarse la cadena, el doble enlace se abrió. Para volver al monómero, lo cierro.', ['Quito las dos rayas de los extremos y pongo el doble entre los dos carbonos de la fila.', 'CH₂=C(CH₃)₂']], 'CH₂=C(CH₃)₂'),
    ej(2, 'Gramos que entran y salen', 'Reaccionan por completo 56 g de etileno y todo queda como polietileno. ¿Cuántos gramos de polietileno se obtienen?', [D.adi], ['La masa se conserva. Como la adición no suelta ninguna molécula, los gramos que entraron están todos en el plástico.'], '56 g'),
    ej3('Cuánto pierde una cadena', 'Se unen por condensación 30 moléculas de ácido láctico, de 90 g/mol, en una cadena abierta. ¿Cuánto menos pesa la cadena que la suma de sus piezas?', [D.cond], [['Con 30 piezas en fila hay 29 uniones, y cada una suelta un agua.', '29 · 18 = 522 g/mol']], '522 g/mol',
      [['18 g/mol', 'cuenta una sola agua'], ['540 g/mol', 'cuenta 30 aguas, una por pieza'], ['2178 g/mol', 'da la masa de la cadena'], ['2700 g/mol', 'da la suma de las piezas']], 'C'),
    ej3('Piezas de un tubo', 'Una cadena de PVC, de unidad –CH₂–CHCl–, tiene una masa molar de 187 500 g/mol. ¿Cuántos monómeros se unieron?', [D.adi, 'Masa molar del cloruro de vinilo: 62,5 g/mol'], [['Cada pieza conserva su masa, así que divido.', '187 500 / 62,5 = 3000']], '3000',
      [['1500', 'supone dos monómeros en cada unidad'], ['3001', 'suma una pieza de más por los extremos'], ['6000', 'cuenta carbonos en lugar de piezas'], ['187 500', 'da la masa como si fuera un número de piezas']], 'A'),
    ej3('El que no sirve', '¿Cuál de estas moléculas no puede formar una cadena por adición?', [D.adi], ['Reviso cuál no tiene un doble enlace entre carbonos. En CH₃–CH₂–CH₃ todos los enlaces son simples.'], 'CH₃–CH₂–CH₃',
      [['CF₂=CF₂', 'abre su doble y forma el teflón'], ['CH₂=CHCl', 'abre su doble y forma el PVC'], ['CH₂=CH–CH₃', 'abre su doble y forma el polipropileno'], ['CH₂=CH–C₆H₅', 'abre el doble que está fuera del anillo y forma el poliestireno']], 'E'),
    ej3('El cloro del PVC', '¿Qué porcentaje de la masa del PVC es cloro?', ['Unidad que se repite: –CH₂–CHCl–', 'Masas molares: C, 12 g/mol; H, 1 g/mol; Cl, 35,5 g/mol'], [['La unidad pesa 2 · 12 + 3 · 1 + 35,5 = 62,5 g/mol.', '35,5 / 62,5 = 0,568'], 'Toda la cadena repite la misma unidad, así que el porcentaje es el mismo.'], '56,8 %',
      [['35,5 %', 'lee la masa del cloro como porcentaje'], ['43,2 %', 'da lo que pesan el C y el H'], ['50 %', 'cuenta un carbono con cloro de cada dos'], ['16,7 %', 'cuenta un átomo de cada seis y no la masa']], 'B'),
    ej3('¿Cuánto pesaba cada pieza?', 'Al unirse por condensación 8 piezas iguales, resulta una cadena abierta de 586 g/mol. ¿Qué masa molar tiene cada pieza?', [D.cond], [['Salieron 7 aguas. Las devuelvo a la cadena.', '586 + 7 · 18 = 712 g/mol'], ['Reparto entre las 8 piezas.', '712 / 8 = 89 g/mol']], '89 g/mol',
      [['57,5 g/mol', 'resta las aguas en lugar de devolverlas'], ['73,25 g/mol', 'divide sin contar las aguas'], ['75,5 g/mol', 'devuelve una sola agua'], ['91,25 g/mol', 'devuelve 8 aguas, una por pieza']], 'D'),
  ];
  const polimeros = {
    id: 'polimeros-adicion',
    titulo: 'Cómo se arma un plástico',
    pregunta: '¿Qué pasa con los átomos cuando se forma un plástico?',
    temas: ['Nanotecnología, polímeros y corrosión (solo UNI)'],
    pieza: 'quim-molecula',
    aprendizaje: 'Un polímero se forma por adición o por condensación. Contar los átomos que entran y los que quedan en la cadena permite distinguirlas.',
    actividad: 'Armar tres plásticos pieza por pieza y contar sus átomos.',
    ejemplos: EJ5,
    // Lee: qué es un polímero y su monómero; no dice si al unirse sale alguna molécula (es la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Plásticos de todos los días', texto: 'La bolsa del mercado, el balde y la tapa de una botella son polímeros: moléculas enormes hechas de muchas piezas pequeñas, enganchadas como los eslabones de una cadena.' },
        { titulo: 'La pieza que se repite', texto: 'Cada pieza pequeña se llama monómero. El de la bolsa es el etileno, que tiene dos carbonos unidos por un doble enlace y dos hidrógenos en cada carbono.',
          ecuacion: ['CH₂=CH₂'] },
        { titulo: 'Otras piezas', texto: 'Si un hidrógeno del etileno se cambia por un grupo CH₃, la pieza es el propileno. Si se cambia por un cloro, es el cloruro de vinilo, con el que se hacen los tubos de PVC.',
          ecuacion: ['CH₂=CH–CH₃  ·  CH₂=CHCl'] },
        { titulo: 'Qué mirar al jugar', texto: 'Las piezas llegan de una en una. Mira qué le pasa a su doble enlace al engancharse y lleva la cuenta de los átomos: los que entraron y los que hay en la cadena.' },
      ],
    },
    juega: {
      consigna: 'Las piezas se enganchan solas. Cambia de monómero: ¿qué átomos quedan en la fila y cuáles cuelgan?',
      mision: { texto: 'Arma una cadena con un CH₃ colgado cada dos carbonos.', logrado: v => v.m === 'propileno', bien: 'Es el polipropileno, el plástico de muchas tapas y sogas.', pista: 'Busca el monómero que ya trae un CH₃.' },
      voz: 'Compara los átomos de las piezas con los de la cadena.',
      leyenda: [{ s: { v: 'c-i', t: 'CH₂' }, t: 'ya en la cadena' }, { s: { v: 'c-h', t: 'CH₂' }, t: 'pieza que llega' }],
      controles: [
        { id: 'm', etiqueta: 'Monómero', opciones: [{ valor: 'etileno', texto: 'Etileno' }, { valor: 'propileno', texto: 'Propileno' }, { valor: 'vinilo', texto: 'Cloruro de vinilo' }], inicio: 'etileno' },
        { id: 'n', etiqueta: 'Piezas', min: 2, max: 4, paso: 1, inicio: 2, decimales: 0, auto: { velocidad: 0.75 } },
      ],
      dibujo: val => poli(val.n, val.m),
      lectura: val => [`En la cadena hay ${enFila(cuenta(unidos(val.n), val.m))}${llegando(val.n) ? ' · llega otra pieza' : ''}`],
      minimo: 3,
      // Se agarra el último carbono y se arrastra por la serpentina: cada pieza que se engancha suma dos carbonos.
      arrastres: [{ id: 'extremo', etiqueta: 'último carbono: engancha otra pieza', color: 'c-i',
        donde: finPoli,
        mover: (pt, val) => ({ n: cercana([2, 3, 4], finPoli, pt, val, 'n') }) }],
    },
    predice: {
      pregunta: 'Al unir muchas moléculas de etileno para formar polietileno, ¿qué molécula pequeña se libera?',
      datos: ['Etileno: CH₂=CH₂', 'Polietileno: …–CH₂–CH₂–CH₂–CH₂–…'],
      voz: 'Revisa tu cuenta de átomos antes de elegir.',
      opciones: [
        { id: 'c', texto: 'Ninguna: todo queda en la cadena', correcta: true },
        { id: 'agua', texto: 'Agua, como en toda unión de moléculas', error: 'QM-AGUA-UNION', siFuera: 'El etileno solo tiene C y H. Para soltar agua haría falta oxígeno, y aquí no hay. El agua sale en otras uniones, las condensaciones.' },
        { id: 'h2', texto: 'Hidrógeno, H₂', error: 'QM-POLI-H2', siFuera: 'Cada carbono entró con 2 H y en la cadena sigue con 2 H. Si hubiera salido H₂, faltarían hidrógenos.' },
      ],
      dibujo: poli(2, 'etileno', 'dos etilenos ya unidos'),
      revelar: poli(4, 'etileno', '4 etilenos: 8 C y 16 H, no sobra nada'),
      coincide: 'Coincide: entraron 8 C y 16 H, y los 24 átomos están en la cadena.',
      noCoincide: 'Cuatro etilenos traen 8 C y 16 H, y todos están en la cadena.',
    },
    mira: {
      haz: ['Abre los dobles enlaces', 'Mira otra manera', 'Únelos', 'Ponle nombre'],
      datos: MIRA_POLI,
      voz: 'Comparemos dos maneras de unir.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Dos etilenos se acercan. Cada uno tiene un doble enlace entre sus dos carbonos.', ecuacion: ['CH₂=CH₂ + CH₂=CH₂'] },
        { estado: { corte: 2 }, texto: ['Los dobles se abren. Cada carbono usa ese enlace libre para unirse con el vecino, y así se forma una fila de ', { v: 'c-i', t: 'CH₂' }, ' sin que sobre ningún átomo.'], ecuacion: ['n CH₂=CH₂ → (–CH₂–CH₂–)ₙ'] },
        { estado: { corte: 3 }, texto: 'Hay otra manera de unir. Abajo se encuentran un ácido y un alcohol; R y R′ son el resto de cada molécula.', ecuacion: ['R–COOH + HO–R′'] },
        { estado: { corte: 4 }, texto: 'Al unirse, el ácido pierde un OH y el alcohol pierde un H. Juntos forman agua, que se va.', ecuacion: ['R–COOH + HO–R′ → R–COO–R′ + H₂O'] },
        // Auditoría conceptual (30 nov, encargo-3/A-quimica.md, ficha Q18): el PET sí es un éster.
        { estado: { corte: 5 }, texto: 'Eso es una condensación. Así se forma el PET de las botellas de gaseosa: por cada unión sale una molécula de agua.' },
      ],
    },
    regla: {
      texto: 'En la polimerización por adición, los monómeros abren su doble enlace y todos sus átomos quedan en la cadena. En la condensación, cada unión suelta una molécula pequeña, que casi siempre es agua.',
      ecuacion: [{ llave: ['n CH₂=CH₂'], nota: 'n monómeros', color: 'c-h' }, ' → ', { llave: ['(–CH₂–CH₂–)ₙ'], nota: 'n unidades', color: 'c-i' }],
      condicion: 'el monómero de la adición tiene un doble o un triple enlace entre carbonos. La letra n es el número de piezas; en un plástico real suele ser de miles.',
      voz: 'Antes de decir que sale agua, cuenta átomos.',
    },
    mundo: {
      hecho: 'El teflón se arma como la bolsa del mercado',
      parrafos: [
        'El teflón es el plástico que cubre muchas sartenes para que la comida no se pegue. Su monómero se parece al etileno, pero lleva cuatro átomos de flúor donde el etileno lleva cuatro de hidrógeno: CF₂=CF₂.',
        'La manera de unirse es la misma en los dos. Cambia el átomo que cuelga de la cadena, y con él cambia el material: uno sirve para bolsas y botellas; el otro, para juntas que sellan tuberías y capas antiadherentes.',
      ],
      pregunta: {
        texto: '¿Qué parte de la molécula CF₂=CF₂ le permite engancharse a otras iguales?',
        opciones: [
          { id: 'c', texto: 'El doble enlace entre sus carbonos', correcta: true },
          { id: 'fluor', texto: 'Los átomos de flúor, que se pegan entre sí', error: 'QM-POLI-GRUPO', siFuera: 'Los flúor quedan colgados a los lados de la fila, igual que los hidrógenos del polietileno. La fila se arma con carbonos.' },
          { id: 'masa', texto: 'Su masa, que es mayor que la del etileno', error: 'QM-POLI-MASA', siFuera: 'Una molécula pesada sin doble enlace, como CF₃–CF₃, no puede engancharse de esta manera.' },
        ],
        porque: 'El doble enlace se abre y deja a cada carbono con un lugar libre para el vecino. El flúor no participa en la unión, pero sí en cómo se comporta la cadena.',
      },
      fuente: 'OpenStax, Organic Chemistry, sección 8.10, tabla 8.1',
    },
    resuelve: { generar: resolverDesde('polimeros-adicion') },
    ahoraTu: { voz: 'Fíjate si la unión es por adición o por condensación.', generar: desdeGenerador('polimeros-adicion') },
  };

  // ---------- Idea 6: la superficie manda (nanoescala y corrosión) ----------
  // Cambia: en cuántas partes se corta cada arista · Permanece: 1 cm³ de material · Progresa: el área crece en
  // proporción a los cortes · Se reserva: el salto a la nanoescala · Debe verse: que el volumen no cambia y el área sí.
  // Animación: k barre de 1 a 10 y vuelve. Los cortes son enteros: k se redondea y el dibujo salta de corte en corte.
  const cortes = k => Math.min(10, Math.max(1, Math.round(k)));
  const cubo = (k, extra) => amb(Object.assign({ modo: 'cubo', a: 1, k }, extra));
  const ejesA = (extra = {}) => Object.assign({
    x: { min: 0, max: 10, paso: 1, nombre: 'k', decimales: 0 },
    y: { min: 0, max: 60, paso: 10, nombre: 'A', unidad: 'cm²', decimales: 0, color: 'o' },
    curvas: [{ puntos: [[1, 6], [10, 60]], color: 'o' }],
    alt: 'Área total de 1 cm³ de material según las k partes en que se corta cada arista: una recta que pasa por 6 cm² en k = 1 y por 60 cm² en k = 10.',
  }, extra);
  const EJ6 = [
    ej(1, 'Seis caras', 'Un cubo de madera tiene 3 cm de arista. ¿Cuánto suma el área de todas sus caras?', [D.cubo], [['Cada cara mide 3 · 3 = 9 cm², y son seis.', '6 · 9 = 54 cm²']], '54 cm²'),
    ej(1, 'Contar cubitos', 'Un cubo de queso se corta en 6 partes por cada arista. ¿Cuántos cubitos salen?', [D.k], [['Hay 6 a lo largo, 6 a lo ancho y 6 a lo alto.', '6 · 6 · 6 = 216']], '216 cubitos'),
    ej(1, 'Moler una tiza', 'Una tiza de 10 g se muele hasta hacerla polvo, sin botar nada. ¿Cambia su masa, su superficie o las dos?', ['Superficie: todo lo que el aire puede tocar'], ['Es la misma tiza: sigue habiendo 10 g. Pero ahora el aire toca granos que antes estaban adentro.'], 'Solo cambia su superficie'),
    ej(1, '¿Es nano?', 'Una partícula de plata mide 50 nm. ¿Está en la nanoescala?', ['Nanoescala: de 1 a 100 nm'], ['El valor 50 está entre 1 y 100, así que sí.'], 'Sí'),
    ej(1, 'Un clavo en aceite', 'Un clavo limpio y seco se guarda cubierto de aceite. ¿Se formará herrumbre?', [D.herr], ['El aceite tapa la superficie: ni el agua ni el oxígeno del aire llegan al hierro.'], 'No'),
    ej(2, 'Doce cortes', 'Un cubo de 1 cm de arista se corta en cubitos iguales, con 12 partes en cada arista. ¿Cuánto suma el área de los cubitos?', [D.cubo], [['Entero tiene seis caras de 1 cm².', '6 · 1 = 6 cm²'], ['Con 12 partes por arista, el área se multiplica por 12.', '6 · 12 = 72 cm²']], '72 cm²'),
    ej(2, 'Del área a los cortes', 'Un cubo de 2 cm de arista se cortó en cubitos iguales que suman 240 cm² de área. ¿En cuántas partes se cortó cada arista?', [D.cubo], [['El cubo entero tenía 24 cm².', '6 · 2² = 24 cm²'], ['El área creció tantas veces como partes hay en cada arista.', '240 / 24 = 10']], '10 partes'),
    ej(2, 'Diez mil cortes', 'Un cubo de 1 cm de arista se corta en 10⁴ partes por arista. ¿Cuántos nanómetros mide la arista de cada cubito?', ['1 cm = 10⁷ nm; 1 µm = 10³ nm'], [['Paso el centímetro a nanómetros y lo reparto.', '10⁷ / 10⁴ = 10³ nm']], '1000 nm'),
    ej(2, 'Un solo corte', 'Un cubo de 10 cm de arista se parte por la mitad, con un corte paralelo a una cara. ¿Cuánto suma ahora el área de las dos piezas?', [D.cubo], [['El cubo entero tenía seis caras de 100 cm².', '6 · 100 = 600 cm²'], ['El corte deja dos caras nuevas, una en cada pieza.', '600 + 2 · 100 = 800 cm²']], '800 cm²'),
    ej(2, 'Pintar la reja', '¿Por qué una reja de hierro pintada tarda más en oxidarse que una sin pintar?', [D.herr], ['La corrosión ocurre en la superficie del metal.', 'La pintura se pone en medio y no deja que el agua y el oxígeno toquen el hierro. Donde se raya, empieza la herrumbre.'], 'Porque la pintura separa el hierro del agua y del oxígeno'),
    ej3('De 2 cm a 1 mm', 'Un cubo de 2 cm de arista se corta en cubitos de 0,1 cm. ¿Cuánto suma el área de todos los cubitos?', [D.cubo], [['Hallo en cuántas partes quedó cada arista.', '2 / 0,1 = 20'], ['El área del cubo entero, 24 cm², se multiplica por 20.', '24 · 20 = 480 cm²']], '480 cm²',
      [['24 cm²', 'da el área del cubo sin cortar'], ['240 cm²', 'corta en 10 partes, como si la arista fuera de 1 cm'], ['9600 cm²', 'multiplica por 20²'], ['192 000 cm²', 'multiplica por 20³, el número de cubitos']], 'C'),
    ej3('La misma masa de hierro', 'Una barra, unos clavos y una lana de acero tienen la misma masa de hierro y están en el mismo aire húmedo. ¿Qué se oxida más rápido?', [D.herr], ['La masa y el aire son iguales. Lo que cambia es cuánto hierro queda en la superficie, y los hilos finos de la lana dejan mucho más metal a la vista.'], 'La lana, porque deja más hierro al aire',
      [['La barra, porque tiene más hierro junto', 'olvida que el hierro de adentro no toca el aire'], ['Los clavos, porque terminan en una punta', 'mira la forma y no el área total'], ['Las tres igual, porque tienen la misma masa', 'supone que reacciona toda la masa a la vez'], ['La lana, porque está hecha de otro metal', 'acierta el objeto, pero el metal también es hierro']], 'A'),
    ej3('Metal para una reacción', 'Un centímetro cúbico de platino se divide en cubitos de 10 nm de arista. ¿Cuántos metros cuadrados suma su área?', ['1 cm = 10⁷ nm; 1 µm = 10³ nm', '1 m² = 10⁴ cm²'], [['Cuento las partes de cada arista.', '10⁷ / 10 = 10⁶'], ['El área era 6 cm² y se multiplica por 10⁶.', '6 × 10⁶ cm² = 600 m²']], '600 m²',
      [['0,0006 m²', 'da el área del cubo entero'], ['60 m²', 'corta en cubitos de 100 nm'], ['6000 m²', 'corta en cubitos de 1 nm'], ['60 000 m²', 'pasa a metros cuadrados dividiendo entre 100']], 'E'),
    ej3('El hierro que hubo', 'Una pieza se oxidó por completo y dejó 40 g de Fe₂O₃. ¿Qué masa de hierro tenía?', [D.fe], [['Paso el óxido a moles.', '40 / 160 = 0,25 mol'], ['Cada mol de Fe₂O₃ lleva 2 mol de Fe.', '0,25 · 2 · 56 = 28 g']], '28 g',
      [['12 g', 'da la masa del oxígeno'], ['14 g', 'cuenta un solo Fe en cada Fe₂O₃'], ['40 g', 'supone que la masa no cambió'], ['57,1 g', 'invierte la relación: el óxido pesaría menos que el hierro']], 'B'),
    ej3('Rapidez y superficie', 'Un cubo de un sólido reacciona a 0,2 g por minuto. Si se corta en 8 partes por arista, ¿a qué rapidez reacciona al comienzo?', ['La rapidez de esta reacción es proporcional al área expuesta'], [['El área se multiplica por 8, y la rapidez también.', '0,2 · 8 = 1,6 g por minuto']], '1,6 g por minuto',
      [['0,025 g por minuto', 'divide entre 8, por el tamaño de cada cubito'], ['0,2 g por minuto', 'supone que solo importa la masa'], ['12,8 g por minuto', 'multiplica por 8²'], ['102,4 g por minuto', 'multiplica por 8³, el número de cubitos']], 'D'),
  ];
  const nano = {
    id: 'superficie-nano-corrosion',
    titulo: 'Más pedazos, más superficie',
    pregunta: '¿Por qué un polvo reacciona más rápido que un bloque?',
    temas: ['Nanotecnología, polímeros y corrosión (solo UNI)'],
    pieza: 'quim-ambiente',
    aprendizaje: 'Cortar un material deja caras nuevas al aire: su superficie crece aunque su volumen no cambie. Muchas reacciones ocurren justo en esa superficie.',
    actividad: 'Cortar un cubo de 1 cm y comparar su área con su volumen.',
    ejemplos: EJ6,
    // Lee: superficie, nanómetro y corrosión como contexto; no dice cómo crece el área con los cortes.
    lee: {
      tarjetas: [
        { titulo: 'Terrón o polvo', texto: 'Un terrón de azúcar tarda en disolverse; la misma cantidad en polvo desaparece casi al instante. La sustancia es la misma. Lo que cambia es cuánta superficie toca el agua.' },
        { titulo: 'Muy, muy pequeño', texto: 'Un nanómetro es la millonésima parte de un milímetro. El grosor de un cabello está entre 80 000 y 100 000 nm. La nanoescala va de 1 a 100 nm.',
          ecuacion: ['1 nm = 10⁻⁹ m'] },
        { titulo: 'La calamina que se oxida', texto: 'Una calamina rayada se oxida donde el agua y el aire tocan el metal. Ese deterioro se llama corrosión y empieza siempre en la superficie.' },
        { titulo: 'Qué mirar al jugar', texto: ['La letra k dice en cuántas partes iguales se corta cada arista del cubo. Mira las dos barras: una es el área total ', A, ' de los pedazos y la otra, su volumen.'] },
      ],
    },
    juega: {
      consigna: 'Los cortes del cubo avanzan solos. Arrastra la punta de la barra naranja y compara: ¿qué crece y qué se queda igual?',
      mision: { texto: 'Corta el cubo en 125 cubitos iguales.', logrado: v => v.k === 5, bien: 'Son 5 partes por arista: 5 · 5 · 5 = 125.', pista: 'Detén el corte y mira cuántos cubitos dice la lectura.' },
      voz: 'Fíjate en las dos barras de abajo.',
      leyenda: [{ s: { v: 'c-o', t: '▬' }, t: 'área de todos los cubitos' }, { s: '▬', t: 'volumen de material' }],
      controles: [{ id: 'k', etiqueta: 'k', min: 1, max: 10, paso: 1, inicio: 1, decimales: 0, auto: { velocidad: 2, modo: 'rebota' } }],
      dibujo: val => cubo(cortes(val.k)),
      lectura: val => { const k = cortes(val.k); return [`k = ${k} → ${f(k ** 3, 0)} ${k > 1 ? 'cubitos' : 'cubo'}, `, A, ` = ${f(6 * k, 0)}\u00a0cm²`]; },
      minimo: 3,
      // Se agarra la punta de la barra del área y se estira: más larga, más cortes. El volumen no responde, y eso es lo
      // que hay que ver.
      arrastres: [{ id: 'cortes', etiqueta: 'punta de la barra: más cortes', color: 'c-o',
        donde: val => PZ('quim-ambiente').extremo({ a: 1, k: cortes(val.k) }),
        mover: pt => { const c = PZ('quim-ambiente').CB; return { k: 10 * (pt.x - c.x0) / c.w }; } }],
    },
    predice: {
      pieza: 'ejes',
      pregunta: ['Ahora lo partes en cubitos de 1 nm de arista: k = 10⁷. ¿Cuánta área total ', A, ' queda expuesta?'],
      datos: ['Cubo entero: 1 cm de arista y 6 cm² de área', '1 m² = 10⁴ cm²'],
      voz: 'Mira en la recta cuánto suma cada corte.',
      opciones: [
        { id: 'c', texto: '6 × 10⁷ cm², unos 6000 m²', correcta: true },
        { id: 'igual', texto: '6 cm², porque el material es el mismo', error: 'QM-AREA-CONSTANTE', siFuera: 'Lo que no cambia es el volumen. Cada corte deja dos caras nuevas que antes estaban adentro, así que el área no puede quedarse igual.' },
        { id: 'cubo', texto: '6 × 10²¹ cm², unos 6 × 10¹⁷ m²', error: 'QM-AREA-VOLUMEN', siFuera: 'Eso multiplica por el número de cubitos, 10²¹, como si cada uno conservara las caras del cubo grande. Sus caras son mucho más chicas.' },
      ],
      dibujo: { pieza: 'ejes', datos: ejesA(), estado: {} },
      revelar: { pieza: 'ejes', datos: ejesA({ puntos: [{ x: 10, y: 60, color: 'o', rotulo: '6 cm² por cada k', guias: true }] }), estado: {} },
      coincide: 'Coincide: son 6 cm² por cada parte, y hay 10⁷ partes por arista.',
      noCoincide: 'Son 6 cm² por cada parte de la arista: 6 × 10⁷ cm², unos 6000 m².',
    },
    mira: {
      haz: ['Corta en 2', 'Corta en 10', 'Baja a la nanoescala', 'Mira el hierro', 'Compara con el clavo'],
      datos: { modo: 'cubo', a: 1, serie: [1, 2, 10, 10, 10, 10] },
      voz: 'Vamos del área a lo que pasa en ella.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un cubo de 1 cm de arista tiene seis caras de 1 cm² cada una.', ecuacion: [A, ' = 6 · 1² = 6 cm²'] },
        { estado: { corte: 2 }, texto: 'Con k = 2 salen 8 cubitos. Cada uno tiene la mitad de arista, y sus seis caras suman 1,5 cm².', ecuacion: [A, ' = 8 · 1,5 = 12 cm²'] },
        { estado: { corte: 3 }, texto: 'Con k = 10 salen 1000 cubitos de 1 mm. El área llega a 60 cm² y el volumen sigue en 1 cm³. Cada parte más en la arista agrega 6 cm².', ecuacion: [A, ' = 6 · k'] },
        { estado: { corte: 4 }, texto: 'En la nanoescala, buena parte de los átomos queda en la superficie. Por eso un material puede cambiar de color o reaccionar más fácil sin cambiar de fórmula.' },
        { estado: { corte: 5 }, texto: 'La corrosión del hierro también ocurre en la superficie. El hierro pierde electrones y el oxígeno los gana, con ayuda del agua.', ecuacion: ['4 Fe + 3 O₂ → 2 Fe₂O₃'] },
        { estado: { corte: 6 }, texto: 'Eso explica por qué la lana de acero se oxida antes que un clavo de la misma masa: sus hilos finos dejan mucho más hierro al aire.' },
      ],
    },
    regla: {
      // Auditoría conceptual (30 nov, encargo-3/A-quimica.md, ficha Q19): agua y oxígeno valen para la herrumbre del
      // hierro en aire húmedo; en un ácido, un metal también se corroe y libera H₂.
      texto: 'Al cortar cada arista de un cubo en k partes iguales, el área total se multiplica por k y el volumen no cambia. Lo que ocurre en la superficie, como la corrosión, avanza más rápido cuando hay más superficie.',
      ecuacion: [{ sub: [A, 'pedazos'] }, ' = ', { llave: ['k'], nota: 'partes por arista' }, ' · ', { sub: [A, 'entero'] }],
      condicion: 'los pedazos son cubos iguales y no se pierde material. En la corrosión importa además el medio: el hierro necesita agua y oxígeno, y la sal o un ácido la aceleran.',
      voz: 'Pregunta cuánta superficie queda expuesta.',
    },
    mundo: {
      hecho: 'El polvo de azúcar o de harina puede explotar',
      parrafos: [
        'Un terrón de azúcar no arde con facilidad, ni siquiera cuando se le acerca un fósforo. Ese mismo azúcar, convertido en polvo fino y suspendido en el aire de una fábrica, puede arder en un instante y causar una explosión.',
        'La agencia de seguridad laboral de Estados Unidos advierte que cualquier material que arde lo hace muy rápido si está muy dividido. En su lista de materiales de riesgo están el azúcar, la harina, el almidón y las especias.',
      ],
      pregunta: {
        texto: '¿Qué tiene el azúcar en polvo que no tiene la misma masa en un bloque?',
        opciones: [
          { id: 'c', texto: 'Más superficie en contacto con el aire', correcta: true },
          { id: 'energia', texto: 'Más energía guardada en cada gramo', error: 'QM-POLVO-ENERGIA', siFuera: 'La sustancia es la misma, y cada gramo libera la misma energía. Cambia qué tan rápido la libera.' },
          { id: 'otra', texto: 'Otra composición, porque moler la cambia', error: 'QM-POLVO-QUIMICA', siFuera: 'Moler corta los granos, no las moléculas. El azúcar sigue siendo azúcar.' },
        ],
        porque: 'Arder es reaccionar con el oxígeno, y eso ocurre donde el aire toca al sólido. En el polvo casi todo el azúcar está a la vista, así que arde casi a la vez.',
      },
      fuente: 'OSHA, Departamento de Trabajo de EE. UU., Combustible dust. osha.gov/combustible-dust',
    },
    resuelve: { generar: resolverDesde('superficie-nano-corrosion') },
    ahoraTu: { voz: 'Pregunta qué cambia y qué se conserva.', generar: desdeGenerador('superficie-nano-corrosion') },
  };

  // ---------- Laboratorio ----------
  // Mesa 1: tres filtros sucesivos sobre 100 kg (recolectar, separar en la planta y recuperar), con rangos amplios y
  // una manija en el borde de cada pedazo. Cada porcentaje muerde lo que dejó el anterior.
  const queda3 = (val, i) => [100, val.a, val.a * val.s / 100, val.a * val.s * val.b / 1e4][i];
  // Animación: los 100 kg pasan por los filtros uno por segundo. En el segundo j (0, 1, 2) el filtro j + 1 va
  // reteniendo su parte: el pedazo crece en por cientos enteros de 0 a su tamaño; desde t = 3 s se ve el final (1 s)
  // y vuelve a empezar. Sin t (o con t ≥ 3), los tres filtros completos. La lectura dice lo que pasa en ese momento.
  const PCT = ['a', 's', 'b'];
  const avance3 = val => (val.t === undefined ? 3 : Math.min(3, Math.max(0, val.t)));
  const barra3 = val => {
    const tt = avance3(val), j = Math.floor(tt), fr = tt - j;
    const col = ['o', 'h', 'f'], tramos = [];
    for (let i = 0; i < 3; i++) {
      const pct = 100 - val[PCT[i]];
      if (i < j) tramos.push({ tipo: 'descuento', pct, color: col[i] });
      else if (i === j) tramos.push({ tipo: 'descuento', pct: Math.round(pct * fr), color: col[i] });
    }
    return { datos: { total: 100, sufijo: ' kg', decimales: 1, color: 'i', tramos }, estado: { corte: tramos.length } };
  };
  const pasan3 = val => { const d = barra3(val).datos; return PZ('barra-porcentaje').valores(d).pop(); };
  // Mesa 2: un cubo de arista a (1 a 4 cm) cortado en k partes por arista (1 a 20): A = 6a²k. La escala del eje sigue
  // a la arista, así la recta se ve entera; el punto gris es el cubo sin cortar.
  const areaCubo = v => 6 * v.a * v.a * v.k;   // área total de los k³ cubitos: la usan el dibujo, la lectura y los retos
  const ejesCubo = (a, extra = {}) => {
    const tope = 6 * a * a * 20;
    return Object.assign({
      x: { min: 0, max: 20, paso: 1, cada: 5, nombre: 'k', decimales: 0 },
      y: { min: 0, max: tope, paso: tope / 6, cada: 2, nombre: 'A', unidad: 'cm²', decimales: 0, color: 'o' },
      curvas: [{ puntos: [[1, 6 * a * a], [20, tope]], color: 'o' }],
      alt: `Área total de un cubo de ${a} cm de arista cortado en k partes por arista: A = 6 · ${a}² · k, una recta; el volumen no cambia.`,
    }, extra);
  };
  const puntoCubo = val => { const g = PZ('ejes').geometria(ejesCubo(val.a)); return { x: g.X(val.k), y: g.Y(6 * val.a * val.a * val.k) }; };

  // Mesa «Cinco maquetas del ambiente» (Mesa 7, 22 dic 2026; docs/3d.md): un valle con CO₂, la capa de ozono, la lluvia
  // ácida, el smog de una ciudad entre cerros y una planta de agua, en 3D y en movimiento. Las cantidades son las de la
  // maqueta (se cuentan en la figura) y salen de nucleo/cielo3d.js; la figura, la lectura y los retos usan el mismo número.
  // Regla 3: no dice si el ozono calienta ni si el agua filtrada se puede tomar (son las Predice de las ideas 1 y 2).
  const cielo = val => (typeof module === 'object' && module.exports ? require('../../../nucleo/cielo3d.js') : self.Cielo3D).escena(val);
  const LEE3 = {
    invernadero: r => (r.n ? [`El CO₂ atrapa ${r.cuenta} de ${r.total} rayos `, { v: 'c-o', t: 'infrarrojos' }, `; ${r.vuelven} regresan al suelo`] : ['Sin CO₂, los 15 rayos ', { v: 'c-o', t: 'infrarrojos' }, ' escapan']),
    ozono: r => (r.n ? [`${r.n} Cl ya ${r.n === 1 ? 'rompió' : 'rompieron'} ${r.cuenta} de ${r.total} moléculas de `, { v: 'c-i', t: 'O₃' }] : ['Sin Cl, el ', { v: 'c-i', t: 'O₃' }, ' detiene los 36 rayos ', { v: 'c-f', t: 'ultravioleta' }]),
    lluvia: r => (!r.n ? ['Sin SO₂, ninguna gota lleva ', { v: 'c-h', t: 'H₂SO₄' }] : !r.llueve ? [`El viento lleva ${r.moleculas} `, { v: 'c-h', t: 'SO₂' }, ' hacia la nube'] : [`${r.cuenta} de ${r.total} gotas llevan `, { v: 'c-h', t: 'H₂SO₄' }, ': pH menor que 5,6']),
    smog: r => (r.n ? [`El sol alcanzó ${r.cuenta} de ${r.total} `, { v: 'c-d', t: 'NOₓ' }, `: hay ${r.cuenta} `, { v: 'c-i', t: 'O₃' }] : ['Sin ', { v: 'c-d', t: 'NOₓ' }, ', no se forma ', { v: 'c-i', t: 'O₃' }, ' junto al suelo']),
    agua: r => (r.n ? [`De ${r.total} granos, ${r.asentados} se asentaron y ${r.filtrados} quedaron en la arena`] : ['Sin arcilla, no hay nada que asentar ni filtrar']),
  };
  const mesaMaquetas = {
    id: 'maquetas-3d', titulo: 'Cinco maquetas del ambiente', pieza: 'quim-ambiente-3d',
    consigna: 'Elige una maqueta: se mueve sola. Cambia la cantidad, gira y mira detrás de los cerros. Nada está a escala: cuenta lo que ves.',
    controles: [
      { id: 'caso', etiqueta: 'Maqueta', opciones: [{ valor: 'invernadero', texto: 'Invernadero' }, { valor: 'ozono', texto: 'Capa de ozono' }, { valor: 'lluvia', texto: 'Lluvia ácida' }, { valor: 'smog', texto: 'Smog' }, { valor: 'agua', texto: 'Planta de agua' }], inicio: 'invernadero' },
      { id: 'n', etiqueta: 'Cantidad', min: 0, max: 8, paso: 1, inicio: 3, decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 6, paso: 0.25, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.8, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: cielo(val).datos, estado: {} }),
    lectura: val => { const r = cielo(val); return LEE3[r.caso](r); },
    invitaciones: [
      { texto: 'En el valle, logra que el CO₂ atrape más de la mitad de los rayos infrarrojos.',
        logrado: val => val.caso === 'invernadero' && cielo(val).cuenta > cielo(val).total / 2,
        bien: 'Con más CO₂ en el aire, menos infrarrojo escapa: parte regresa al suelo.',
        pista: 'Sube la cantidad y cuenta los rayos que llegan hasta arriba.' },
      { texto: 'Con un solo Cl, pausa cuando ya haya roto 4 O₃ o más.',
        logrado: val => val.caso === 'ozono' && val.n === 1 && cielo(val).cuenta >= 4,
        bien: 'El mismo cloro vuelve a empezar cada vez: no se gasta, es un catalizador.',
        pista: 'Pon la cantidad en 1 y espera: rompe un O₃ por segundo.' },
      { texto: 'Haz que justo la mitad de las 24 gotas lleve ácido.',
        logrado: val => val.caso === 'lluvia' && cielo(val).cuenta * 2 === cielo(val).total,
        bien: 'Cada SO₂ de la fundición terminó como un H₂SO₄, al otro lado del cerro.',
        pista: 'Cada paso de la cantidad agrega 3 SO₂.' },
      { texto: 'En la ciudad, pausa cuando el sol haya alcanzado todos los NOₓ.',
        logrado: val => val.caso === 'smog' && val.n > 0 && cielo(val).cuenta === cielo(val).total,
        bien: 'Al comienzo los cerros hacen sombra; con el sol alto, todo el valle recibe luz.',
        pista: 'Espera a que el sol suba por encima del cerro de la derecha.' },
      { texto: 'Guarda dos casos con O₃: uno de la capa de ozono y otro del smog.',
        logrado: (val, gs) => gs.some(g => g.caso === 'ozono' && cielo(g).cuenta < cielo(g).total) && gs.some(g => g.caso === 'smog' && cielo(g).cuenta > 0),
        bien: 'Es la misma molécula: arriba filtra el ultravioleta; junto al suelo irrita.',
        pista: 'En el smog, pausa cuando ya haya moléculas turquesa y guarda.' },
      { texto: 'En la planta de agua, logra que la arena del filtro retenga 5 granos.',
        logrado: val => val.caso === 'agua' && cielo(val).filtrados === 5,
        bien: 'La mayoría se asentó antes en flóculos; el filtro atrapa lo que quedó flotando.',
        pista: 'De cada cuatro granos, uno llega al filtro. Pausa al final del recorrido.' },
    ],
  };

  return {
    unidad: 'quimica.ambiente-y-quimica-aplicada',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/quim-cadena.js', '/nucleo/kit/piezas/barra-porcentaje.js', '/nucleo/kit/piezas/quim-molecula.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/cielo3d.js', '/nucleo/kit/piezas/quim-ambiente-3d.js', '/nucleo/kit/piezas/quim-ambiente.js', '/plantillas/ambiente-y-quimica-aplicada-practica/motor.js',
      '/app/sala/holo-lab.js', '/contenido/escenas/quimica/ambiente-y-quimica-aplicada.js'],
    letras: { m: 'masa, en kilogramos', A: 'área total, en centímetros cuadrados', a: 'arista de un cubo', k: 'número de partes en que se corta cada arista', n: 'número de monómeros de una cadena', R: 'el resto de la molécula', t: 'tiempo' },
    historia: {
      texto: 'Una sustancia poco reactiva junto al suelo no tiene por qué ser inofensiva en toda la atmósfera. En 1974, Mario Molina y Sherwood Rowland publicaron que los CFC de los aerosoles y las refrigeradoras podían subir a la estratosfera, donde la luz ultravioleta los rompe y suelta un cloro que destruye ozono. Para saber qué daño hace un gas hay que seguir su cadena completa.',
      pregunta: '¿Dónde buscarías el daño de un gas que no reacciona cerca del suelo?',
      fuente: { titulo: 'Premio Nobel de Química 1995, comunicado de prensa', url: 'https://www.nobelprize.org/prizes/chemistry/1995/press-release/' },
    },
    // Laboratorio (docs/teoria.md §4b): sin preguntas. La primera mesa es más rica que el juego de reciclaje: tres
    // filtros con rangos de 10 a 100 % y tres manijas. La segunda junta la arista y los cortes, hasta 20 por arista.
    // La lectura dice entradas y resultado, para que un caso guardado se entienda solo.
    glosario: [
      { termino: 'contaminante', formas: ['contaminante', 'contaminantes'], simple: 'Una sustancia que daña el ambiente cuando hay demasiada.', def: 'Sustancia que, en cantidad suficiente, daña a los seres vivos o al ambiente al que llega.', ejemplos: ['El SO₂ de una fundición.', 'El O₃ junto al suelo de una ciudad.', 'Los fosfatos que llegan a una laguna.'], ver: ['lluvia ácida'] },
      { termino: 'smog', def: 'Aire sucio de la ciudad: humo y gases del tránsito que la luz solar convierte en ozono y otros irritantes.', ejemplos: ['Una tarde de sol con mucho tránsito.', 'El aire que irrita los ojos en una ciudad entre cerros.', 'O₃ junto al suelo, formado a partir de NOₓ.'], ver: ['contaminante'] },
      { termino: 'lluvia ácida', def: 'Lluvia con ácidos formados en el aire a partir de SO₂ y NOₓ, con pH menor que 5,6.', ejemplos: ['Una lluvia de pH 4,2.', 'SO₃ + H₂O → H₂SO₄, en una nube.', 'El HNO₃ que se forma con el NO₂ de los motores.'], ver: ['contaminante', 'escala de pH'] },
      { termino: 'efecto invernadero', def: 'Retención de calor en la atmósfera: gases como el CO₂ dejan pasar la luz y absorben infrarrojo.', ejemplos: ['El CO₂ que absorbe el infrarrojo del suelo.', 'El metano, CH₄, que hace lo mismo.', 'El vapor de agua, que también retiene calor.'], ver: ['capa de ozono'] },
      { termino: 'capa de ozono', def: 'Zona alta de la atmósfera con más O₃, que absorbe gran parte de la luz ultravioleta del Sol.', ejemplos: ['El O₃ que hay en la estratosfera.', 'La zona que adelgaza cada primavera sobre la Antártida.', 'La parte del aire que atacan los CFC.'], ver: ['CFC', 'efecto invernadero'] },
      { termino: 'estratosfera', simple: 'La capa del aire que está más arriba de casi todas las nubes.', def: 'Capa de la atmósfera entre unos 10 y 50 km de altura, sobre la zona de las nubes.', ejemplos: ['A 20 km de altura.', 'Donde está la capa de ozono.', 'Hasta donde suben los CFC antes de romperse.'], ver: ['capa de ozono'] },
      { termino: 'CFC', simple: 'Gases con cloro de los aerosoles y las refrigeradoras antiguas.', def: 'Clorofluorocarbonos: gases de aerosoles y refrigeradoras antiguas que sueltan cloro en la estratosfera.', ejemplos: ['CCl₃F, con tres cloros.', 'El gas de una refrigeradora antigua.', 'El gas de un aerosol antiguo.'], ver: ['capa de ozono'] },
      { termino: 'radiación infrarroja', formas: ['radiación infrarroja', 'infrarrojo', 'infrarrojos'], simple: 'El calor que un cuerpo tibio emite sin que se vea.', def: 'Radiación que no se ve y que emite el suelo tibio; el CO₂ y otros gases la absorben.', ejemplos: ['El calor que sientes cerca de una plancha.', 'La que emite el suelo de noche.', 'La que usa el control remoto del televisor.'], ver: ['efecto invernadero'] },
      { termino: 'coagulante', formas: ['coagulante', 'coagulantes', 'coagular'], simple: 'Lo que hace que la arcilla fina se pegue en grumos.', def: 'Sustancia que hace que las partículas finas del agua se peguen entre sí, como el sulfato de aluminio.', ejemplos: ['El sulfato de aluminio.', 'El cloruro de hierro(III).', 'La dosis que junta los 24 granos de la maqueta.'], ver: ['flóculo'] },
      { termino: 'flóculo', formas: ['flóculo', 'flóculos'], simple: 'Un grumo de partículas que ya pesa y puede hundirse.', def: 'Grumo de partículas pegadas que se forma al tratar el agua; pesa y se va al fondo.', ejemplos: ['Cuatro granos juntos en la maqueta.', 'Los copos que se ven en un tanque de la planta.', 'Lo que retiene la arena del filtro.'], ver: ['coagulante', 'sedimentar'] },
      { termino: 'sedimentar', formas: ['sedimentar', 'sedimentación'], simple: 'Dejar quieta el agua para que lo pesado baje.', def: 'Dejar el agua quieta para que lo más pesado se asiente en el fondo del tanque.', ejemplos: ['El barro que baja en un balde.', 'Los flóculos en el fondo del tanque.', 'La arena que queda en un recodo del río.'], ver: ['flóculo', 'potabilización'] },
      { termino: 'potabilización', formas: ['potabilización', 'potabilizar', 'potable'], def: 'Tratamiento que vuelve el agua apta para beber: coagular, sedimentar, filtrar y desinfectar.', ejemplos: ['La planta que trata el agua de un río.', 'Quitar la arcilla y después agregar cloro.', 'Tratar el agua de un pozo y analizarla.'], ver: ['desinfección'] },
      { termino: 'desinfección', formas: ['desinfección', 'desinfectar'], def: 'Paso que mata o inactiva los microbios del agua, por ejemplo con cloro o luz ultravioleta.', ejemplos: ['Agregar cloro al agua filtrada.', 'Pasar el agua frente a una lámpara ultravioleta.', 'Hervir el agua antes de tomarla.'], ver: ['potabilización'] },
      { termino: 'nutriente', formas: ['nutriente', 'nutrientes'], simple: 'Alimento que un ser vivo usa para crecer.', def: 'Sustancia que un ser vivo usa para crecer, como los nitratos y fosfatos para las algas.', ejemplos: ['Los nitratos de un fertilizante.', 'Los fosfatos de un detergente.', 'El nitrógeno del estiércol.'], ver: ['eutrofización'] },
      { termino: 'eutrofización', simple: 'Demasiado alimento en un lago, y todo lo que eso causa.', def: 'Exceso de nutrientes en un lago y los cambios que causa en sus algas, bacterias y oxígeno.', ejemplos: ['Una bahía que recibe desagües sin tratar.', 'Una laguna verde junto a campos abonados.', 'Un estanque con detergente y algas.'], ver: ['oxígeno disuelto'] },
      { termino: 'oxígeno disuelto', simple: 'El O₂ que está repartido en el agua.', def: 'Moléculas de O₂ mezcladas en el agua; las respiran los peces y otros seres que viven en ella.', ejemplos: ['El O₂ que hay en el agua fría de un río.', 'El que toman las branquias de un pez.', 'El que entra cuando un río cae entre piedras.'], ver: ['eutrofización'] },
      { termino: 'reciclaje', formas: ['reciclaje', 'reciclar', 'recicla'], simple: 'Volver a usar el material de algo que se botó.', def: 'Recuperar el material de un producto usado para fabricar otro, en lugar de botarlo.', ejemplos: ['Latas fundidas para hacer otras latas.', 'Papel usado que vuelve a ser papel.', 'Vidrio molido que se funde de nuevo.'] },
      { termino: 'compost', simple: 'Restos de comida y plantas convertidos en abono.', def: 'Abono que se obtiene al dejar que los microbios descompongan restos de comida y de plantas.', ejemplos: ['Cáscaras de papa después de unos meses.', 'El abono de una huerta escolar.', 'Hojas secas y restos de cocina mezclados.'], ver: ['reciclaje'] },
      { termino: 'monómero', formas: ['monómero', 'monómeros'], simple: 'La pieza pequeña que se repite en una cadena enorme.', def: 'Molécula pequeña que se repite muchas veces, unida a otras iguales, para formar un polímero.', ejemplos: ['El eteno o etileno, CH₂=CH₂, del polietileno.', 'El propileno, CH₂=CH–CH₃, del polipropileno.', 'El cloruro de vinilo, CH₂=CHCl, del PVC.'], ver: ['polímero'] },
      { termino: 'polimerización por adición', simple: 'Armar una cadena abriendo dobles enlaces.', def: 'Unión de muchos monómeros que abren su doble enlace y se enganchan con todos sus átomos.', ejemplos: ['Etileno que forma polietileno.', 'Cloruro de vinilo que forma PVC.', 'CF₂=CF₂ que forma teflón.'], ver: ['monómero', 'adición'] },
      { termino: 'nanómetro', simbolo: 'nm', formas: ['nanómetro', 'nanómetros'], simple: 'Un milímetro dividido en un millón de partes.', def: 'Millonésima parte de un milímetro: 10⁻⁹ m. Su símbolo es nm.', ejemplos: ['Un átomo de oro mide cerca de 0,3 nm.', 'Un cabello mide de 80 000 a 100 000 nm.', '1 µm son 1000 nm.'], ver: ['nanoescala'] },
      { termino: 'nanoescala', simple: 'Los tamaños de 1 a 100 nm.', def: 'Tamaños de 1 a 100 nanómetros, donde muchos átomos quedan en la superficie y cambian las propiedades.', ejemplos: ['Una partícula de plata de 50 nm.', 'El ADN, de 2,5 nm de grosor.', 'Un cristal de hierro de 10 nm de ancho.'], ver: ['nanómetro'] },
      { termino: 'corrosión', simple: 'El daño de un metal que reacciona en su superficie.', def: 'Deterioro de un metal por una redox en su superficie, con agua y oxígeno del aire o con un ácido.', ejemplos: ['La herrumbre de un clavo mojado.', 'El verde de una estatua de cobre.', 'Un trozo de cinc que se gasta en un ácido.'], ver: ['oxidación'] },
    ],
    laboratorio: [
      mesaMaquetas,
      {
        id: 'tres-filtros', titulo: 'Tres filtros sobre 100 kg', pieza: 'barra-porcentaje',
        consigna: 'Los 100 kg pasan solos por los tres filtros, uno por segundo. Arrastra el borde de cada pedazo y busca qué filtro pesa más.',
        controles: [
          { id: 'a', etiqueta: 'Recolectado', color: 'c-o', min: 10, max: 100, paso: 5, inicio: 50, unidad: '%', decimales: 0 },
          { id: 's', etiqueta: 'Separado', color: 'c-h', min: 10, max: 100, paso: 5, inicio: 80, unidad: '%', decimales: 0 },
          { id: 'b', etiqueta: 'Recuperado', color: 'c-f', min: 10, max: 100, paso: 5, inicio: 70, unidad: '%', decimales: 0 },
          { id: 't', etiqueta: 't', color: 'c-h', min: 0, max: 4, paso: 0.5, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 1 } },
        ],
        dibujo: barra3,
        lectura: val => [`Pasan ${f(pasan3(val), 1)} kg · al final `, m, ` = ${f(queda3(val, 3), 1)} kg`],
        // Cada manija es el borde izquierdo del pedazo que cae en su fila: lo que queda tras ese filtro.
        arrastres: [
          { id: 'recolectado', etiqueta: 'borde de lo recolectado', color: 'c-o',
            donde: val => ({ x: xBarra(queda3(val, 1)), y: yFila(1) }),
            mover: pt => ({ a: (pt.x - 10) / 3 }) },
          { id: 'separado', etiqueta: 'borde de lo separado', color: 'c-h',
            donde: val => ({ x: xBarra(queda3(val, 2)), y: yFila(2) }),
            mover: (pt, val) => ({ s: 100 * (pt.x - 10) / (3 * queda3(val, 1)) }) },
          { id: 'recuperado', etiqueta: 'borde de lo recuperado', color: 'c-f',
            donde: val => ({ x: xBarra(queda3(val, 3)), y: yFila(3) }),
            mover: (pt, val) => ({ b: 100 * (pt.x - 10) / (3 * queda3(val, 2)) }) },
        ],
        invitaciones: [
          { texto: 'Recupera al menos 60 kg de cada 100 kg.',
            logrado: val => queda3(val, 3) >= 60,
            bien: 'Para llegar alto, los tres filtros tienen que ser buenos a la vez.' },
          { texto: 'Pon dos filtros al 100 % y deja salir justo la mitad.',
            logrado: val => [val.a, val.s, val.b].filter(x => x === 100).length === 2 && Math.abs(queda3(val, 3) - 50) < 1e-9,
            bien: 'Basta un solo filtro al 50 % para perder la mitad.' },
          { texto: 'Pasa de 80 kg con la separación por debajo de 90 %.',
            logrado: val => queda3(val, 3) > 80 && val.s < 90,
            bien: 'Con los otros perfectos, el filtro flojo pone el techo.' },
          { texto: 'Pausa justo cuando la carga ya cruzó los tres filtros.',
            logrado: val => avance3(val) >= 3,
            bien: 'Ahí la barra vale lo que de verdad vuelve.',
            pista: 'Espera a que el tercer pedazo deje de crecer y pausa; ajusta t con − y +.' },
          { texto: 'Guarda dos casos con los mismos tres porcentajes en otro orden.',
            logrado: (val, guardados) => { const k = x => [x.a, x.s, x.b].sort((p, q) => p - q).join();
              return guardados.some(g => k(g) === k(val) && (g.a !== val.a || g.s !== val.s || g.b !== val.b) && Math.abs(queda3(g, 3) - queda3(val, 3)) < 1e-9); },
            bien: 'Mismos kilos: los filtros se multiplican y el orden no importa.' },
        ],
      },
      {
        id: 'cubo-partido', titulo: 'Arista y cortes juntos', pieza: 'ejes',
        consigna: 'Elige la arista y desliza el punto por la recta: más a la derecha, más cortes. Compara su área con la del punto «entero».',
        controles: [
          { id: 'a', etiqueta: 'Arista', min: 1, max: 4, paso: 1, inicio: 1, unidad: 'cm', decimales: 0 },
          { id: 'k', etiqueta: 'k', min: 1, max: 20, paso: 1, inicio: 5, unidad: '', decimales: 0 },
        ],
        dibujo: val => ({ datos: ejesCubo(val.a, { puntos: [
          { x: 1, y: 6 * val.a * val.a, rotulo: 'entero' },
          { x: val.k, y: areaCubo(val), color: 'o', rotulo: `${f(areaCubo(val), 0)} cm²`, guias: true },
        ] }), estado: {} }),
        lectura: val => [`a = ${val.a} cm, k = ${val.k} → ${f(val.k ** 3, 0)} ${val.k > 1 ? 'cubitos' : 'cubo'}, `, A, ` = ${f(areaCubo(val), 0)} cm²`],
        // El punto se desliza por la recta: más a la derecha, más cortes; responde el área (el volumen no cambia).
        arrastres: [{ id: 'cortes', etiqueta: 'punto sobre la recta: más cortes', color: 'c-o',
          donde: puntoCubo,
          mover: (pt, val) => { const g = PZ('ejes').geometria(ejesCubo(val.a)); return { k: (pt.x - g.X(0)) / (g.X(1) - g.X(0)) }; } }],
        invitaciones: [
          { texto: 'Haz que el área total sea diez veces la del cubo entero.',
            logrado: val => areaCubo(val) === 10 * areaCubo({ a: val.a, k: 1 }),
            bien: 'Diez veces la superficie, y el volumen no cambió nada.' },
          { texto: 'Con el cubo de 1 cm, busca el menor k que pase de 100 cm².',
            logrado: val => val.a === 1 && areaCubo(val) > 100 && areaCubo({ a: 1, k: val.k - 1 }) <= 100,
            bien: 'Cada corte suma área; el volumen sigue en 1 cm³.' },
          { texto: 'Guarda dos cubos de distinta arista con la misma área total.',
            logrado: (val, guardados) => guardados.some(g => g.a !== val.a && areaCubo(g) === areaCubo(val)),
            bien: 'Un cubo grande poco partido iguala a uno chico muy partido.' },
          { texto: 'Llega al área más grande que permite esta mesa.',
            logrado: val => areaCubo(val) === areaCubo({ a: 4, k: 20 }),
            bien: 'La mayor superficie posible: por eso un polvo fino reacciona tan rápido.' },
        ],
      },
    ],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'maquetas-3d': ['cadenas-del-aire', 'filtrar-no-desinfecta'],
      'tres-filtros': ['reciclaje-flujos'],
      'cubo-partido': ['superficie-nano-corrosion'],
    },
    ideas: [aire, agua, eutro, reciclaje, polimeros, nano],
  };
});
