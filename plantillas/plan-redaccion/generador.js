/*
 * Generador «Plan de redacción»: práctica de las cinco ideas de razonamiento-verbal.plan-de-redaccion
 * (contenido/teoria/razonamiento-verbal/plan-de-redaccion.js; propuesta en docs/etapa10/propuesta-verbal.md). Formato
 * "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['plan-redaccion']) y en Node.
 *
 * Regla 1 en verbal: la respuesta no la decide un texto escrito a mano, la calcula el código. Cada ítem del banco trae su
 * texto en el orden correcto y, por oración, lo que tiene que ir antes (qué palabra retoma qué, de qué clase y si va
 * pegada, como un «por eso»). El generador comprueba que un solo orden cumple todo (si hay cero o dos, lanza un error),
 * arma los órdenes incorrectos con operaciones de error (abrir con la última, adelantar la que retoma, dejar el orden de
 * la hoja, romper el final…), comprueba que cada uno rompe algo y le pone el código de lo que de verdad rompe. Textos
 * propios; ninguno copia un examen.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 2 con cuatro oraciones y cuatro órdenes, nivel 3 con cinco, como en un
 * simulacro; el formato de la UNI va como hipótesis). generar(semilla, { idea }) da solo los de esa idea; sin idea, las
 * cinco con el mismo peso.
 *   abre-y-retoma      abre (2) · abre-examen (3)
 *   tiempo-y-causa     tiempo (2) · tiempo-examen (3)
 *   analizar-comparar  analizar (2) · analizar-examen (3)
 *   cierre             cierre (2) · cierre-examen (3)
 *   descartar-ordenes  descartar (2) · descartar-examen (3)
 * Errores (docs/investigacion/razonamiento-verbal-ideas-erroneas.md): RV28, RV37 y, hipótesis de la unidad, RVP1 a RVP7.
 * Datos (contrato, punto 13): los criterios de la idea (las mismas líneas que la teoría); nunca el orden.
 * _datos: { idea, tipo, nivel, item, codigos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'plan-redaccion';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const RESPALDO = { RV28: 'parcial' };
  const err = (id, explicacion) => ({ id, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: FUENTE });
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const GUION = ' – ';

  // ---------------- Datos: las mismas líneas que la teoría ----------------
  const D = {
    RETOMA: 'Retomar: volver a nombrar algo ya dicho con «su», «este», otro nombre, callándolo o con un conector.',
    ANTES: 'Lo que una oración retoma tiene que aparecer antes en el texto.',
    ABRE: 'Puede abrir el texto la oración que no retoma nada de las otras.',
    ORDEN: 'Un orden se escribe con los números de las oraciones: 3 – 1 – 2.',
    MARCA: 'Marcadores de tiempo: primero, luego, después, más tarde, al final.',
    PRIMERO: 'En una serie de pasos o de hechos, lo que pasa primero va antes.',
    CAUSA: 'Una causa pasa antes que su efecto.',
    ANALIZA: 'Analizar: presentar un todo y después cada una de sus partes.',
    ANUNCIO: 'Si el todo anuncia sus partes en un orden, se desarrollan en ese orden.',
    COMPARA: 'Comparar: decir en qué se parecen o se diferencian dos cosas.',
    CAMBIO: '«En cambio» marca una diferencia; «ambas» y «las dos», una semejanza.',
    CIERRE: 'Cierre: la última oración; recoge lo dicho, lo resume o da una recomendación final.',
    ENSUMA: '«En suma», «en resumen» y «por todo ello» anuncian que se recoge lo anterior.',
    PEGADO: 'Un conector como «por eso» enlaza con la oración que tiene justo antes.',
    PASO1: 'Paso 1: busca la oración que no retoma nada; descarta los órdenes que empiezan con otra.',
    PASO2: 'Paso 2: busca un par seguro, una oración que retoma a otra, y descarta los que lo rompen.',
    PASO3: 'Paso 3: lee de corrido el orden que queda, de la primera a la última oración.',
  };
  const DATOS = {
    'abre-y-retoma': [D.RETOMA, D.ANTES, D.ABRE, D.ORDEN],
    'tiempo-y-causa': [D.MARCA, D.PRIMERO, D.CAUSA, D.ANTES, D.ORDEN],
    'analizar-comparar': [D.ANALIZA, D.ANUNCIO, D.COMPARA, D.CAMBIO, D.ORDEN],
    cierre: [D.CIERRE, D.ENSUMA, D.PEGADO, D.ANTES, D.ORDEN],
    'descartar-ordenes': [D.PASO1, D.PASO2, D.PASO3, D.ORDEN],
  };

  // ---------------- El motor: un texto con lo que cada oración necesita antes ----------------
  // Cada oración es un texto o [texto, a, w, r, k, 'justo'] (o [texto, [[a, w, r, k, 'justo'], …]]): `a` tiene que ir
  // antes, `w` es la palabra de esta que la retoma y `r` lo que retoma; `k`: r retoma, t tiempo, c causa, a parte
  // anunciada, p comparación, s cierre que recoge; 'justo' si va pegada. `vista`: el orden en que se muestran (la del
  // lugar k lleva el número k + 1).
  const perms = n => (function p(xs) { return xs.length ? xs.flatMap(x => p(xs.filter(y => y !== x)).map(r => [x, ...r])) : [[]]; })([...Array(n).keys()]);
  const PERMS = { 4: perms(4), 5: perms(5) };
  function faltas(it, orden) {
    const out = [];
    orden.forEach((j, k) => {
      for (const n of it.o[j].nec) {
        const p = orden.indexOf(n.a);
        if (p > k) out.push({ j, n, lejos: false });
        else if (n.justo && p !== k - 1) out.push({ j, n, lejos: true });
      }
    });
    return out;
  }
  function T(id, lista, vista) {
    const o = lista.map(x => {
      if (typeof x === 'string') return { t: x, nec: [] };
      const [t, a, ...resto] = x, crudo = Array.isArray(a) ? a : [[a, ...resto]];
      return { t, nec: crudo.map(([a2, w, r, k, pegado]) => ({ a: a2, w, r, k: k || 'r', justo: pegado === 'justo' })) };
    });
    const it = { id, o, vista };
    o.forEach((s, j) => s.nec.forEach(n => {
      if (!(n.a < j) || !s.t.toLowerCase().includes(n.w.toLowerCase()) || !o[n.a].t.toLowerCase().includes(n.r.toLowerCase())) falla(`${id}: enlace de la ${j}`);
    }));
    const buenos = PERMS[o.length].filter(p => !faltas(it, p).length);
    if (buenos.length !== 1 || buenos[0].some((v, k) => v !== k)) falla(`${id}: ${buenos.length} órdenes cumplen`);
    return it;
  }
  const lab = (it, j) => it.vista.indexOf(j) + 1;
  const sec = (it, orden) => orden.map(j => lab(it, j)).join(GUION);
  const correcto = it => it.o.map((_, j) => j);
  const rompe = f => (f.lejos ? `separa «${f.n.w}» de «${f.n.r}»` : `deja «${f.n.w}» antes de «${f.n.r}»`);
  const VERBO = { r: 'retoma', t: 'sigue a', c: 'viene de', a: 'sigue a', p: 'compara con', s: 'recoge' };
  const MARCADOR = /^(Primero|Luego|Después|Al final|Finalmente|Por último)/;

  // El código de un orden incorrecto, por lo que de verdad hace (se comprueba aquí, no se escribe a mano).
  function clasificar(it, orden) {
    const f = faltas(it, orden)[0], u = it.o.length - 1, c0 = orden[0];
    if (orden.every((v, k) => v === it.vista[k])) return 'RVP2';
    if (c0 === u) return 'RV37';
    if (c0 === 0 && orden[1] === 1) return 'RVP3';
    if (MARCADOR.test(it.o[c0].t)) return 'RVP7';
    return { t: 'RVP1', c: 'RVP1', a: 'RVP4', s: 'RVP6', r: 'RV28', p: 'RV28' }[f.n.k];
  }
  // La explicación empieza por lo que el alumno hizo bien, y es verdad en ese orden.
  function explicar(it, orden, cod) {
    const f = faltas(it, orden)[0], L0 = lab(it, 0), Lf = lab(it, orden[0]);
    const r = rompe(f);
    if (cod === 'RVP2') return `Es cierto que así vienen en la hoja, pero el texto está desordenado: ese orden ${r}.`;
    if (cod === 'RV37') return `Es cierto que la ${Lf} dice algo importante, pero va al final, porque retoma lo anterior: ese orden ${r}.`;
    if (cod === 'RVP3') return `Bien: empieza con la ${L0} y sigue con la ${lab(it, 1)}. Pero más adelante ${r}.`;
    if (cod === 'RVP7') return `Es cierto que «${it.o[orden[0]].t.match(MARCADOR)[1].toLowerCase()}» marca un orden, pero no basta: ese orden ${r}.`;
    return orden[0] === 0 ? `Bien: empieza con la ${L0}, que no retoma nada. Pero después ${r}.` : `Es cierto que la ${Lf} habla del tema, pero ${r}.`;
  }
  // Operaciones de error: dan órdenes candidatos; se usan los que rompen algo.
  const OPS = [
    c => [c[c.length - 1], ...c.slice(0, -1)],
    c => { const x = c.slice(); [x[1], x[2]] = [x[2], x[1]]; return x; },
    c => { const x = c.slice(); [x[2], x[3]] = [x[3], x[2]]; return x; },
    c => { const x = c.slice(), n = x.length; [x[n - 2], x[n - 1]] = [x[n - 1], x[n - 2]]; return x; },
    c => { const x = c.slice(); [x[0], x[1]] = [x[1], x[0]]; return x; },
    (c, it) => it.vista.slice(),
    c => [c[1], c[0], ...c.slice(2)],
    c => [...c.slice(0, 1), c[c.length - 1], ...c.slice(1, -1)],
    c => c.slice().reverse(),
    c => [...c.slice(1), c[0]],
    c => [c[0], ...c.slice(1).reverse()],
    // Adelantar una oración del medio hasta el comienzo: da órdenes que abren igual que otros incorrectos, para que la
    // que abre no se cuente sola entre las alternativas (auditoría, 1 dic).
    c => [c[2], ...c.filter((_, k) => k !== 2)],
    c => [c[3], ...c.filter((_, k) => k !== 3)],
    (c, it) => { const v = it.vista[0]; return [v, ...c.filter(x => x !== v)]; },
  ];
  function candidatos(it) {
    const c = correcto(it), vistos = new Set([c.join()]), out = [];
    for (const op of OPS) {
      const orden = op(c, it);
      if (vistos.has(orden.join()) || !faltas(it, orden).length) continue;
      vistos.add(orden.join());
      const cod = clasificar(it, orden);
      out.push({ t: sec(it, orden), cod, ex: explicar(it, orden, cod), orden });
    }
    return out;
  }

  // ---------------- Banco de textos (propios), por idea: dos de cuatro oraciones y dos de cinco ----------------
  const BANCO = {
    'abre-y-retoma': [
      T('llama', ['La llama es un animal de carga de los Andes.',
        ['Su lana es más gruesa que la de la alpaca.', 0, 'Su lana', 'La llama'],
        ['Por eso, con ella se tejen costales y sogas.', 1, 'Por eso', 'más gruesa', 'c', 'justo'],
        ['Esos costales sirven para guardar papa y chuño.', 2, 'Esos costales', 'costales']], [2, 0, 3, 1]),
      T('umayo', ['Cerca de Sillustani está el lago Umayo.',
        ['En sus aguas viven patos y parihuanas.', 0, 'En sus aguas', 'el lago Umayo'],
        ['Esas aves anidan entre la totora de la orilla.', 1, 'Esas aves', 'patos y parihuanas'],
        ['Desde esa orilla, los visitantes las miran con binoculares.', 2, 'esa orilla', 'la orilla']], [3, 1, 0, 2]),
      T('kantuta', ['La kantuta es la flor nacional del Perú.',
        ['Sus flores tienen forma de campana.', 0, 'Sus flores', 'La kantuta'],
        ['Esas campanas suelen ser rojas, amarillas o rosadas.', 1, 'Esas campanas', 'forma de campana'],
        ['Su color atrae a los picaflores.', 2, 'Su color', 'rojas, amarillas o rosadas'],
        ['Ellos toman el néctar y llevan el polen a otras flores.', 3, 'Ellos', 'los picaflores']], [3, 0, 4, 1, 2]),
      T('rodante', ['Una combi de la municipalidad funciona como biblioteca rodante.',
        ['Cada sábado, visita una comunidad distinta.', 0, 'visita', 'Una combi'],
        ['Allí presta libros a los niños por una semana.', 1, 'Allí', 'una comunidad distinta'],
        ['Esos libros se devuelven en la visita siguiente.', 2, 'Esos libros', 'presta libros'],
        ['Una vez devueltos, se prestan en otra comunidad.', 3, 'Una vez devueltos', 'se devuelven', 't']], [2, 4, 0, 3, 1]),
    ],
    'tiempo-y-causa': [
      T('arroz', ['Primero, se hierve el arroz en agua con canela.',
        ['Cuando el arroz está suave, se le agrega leche.', 0, 'el arroz está suave', 'se hierve el arroz', 't'],
        ['Luego se echa azúcar y se mueve sin parar.', 1, 'Luego', 'se le agrega leche', 't'],
        ['Al final, se sirve con un poco de canela molida.', 2, 'Al final', 'se mueve sin parar', 't']], [3, 1, 0, 2]),
      T('clavo', ['Un clavo quedó tirado en la calle.',
        ['La bicicleta de Juan pasó por encima de ese clavo.', 0, 'ese clavo', 'Un clavo', 'c'],
        ['Su llanta se desinfló en pocos minutos.', 1, 'se desinfló', 'pasó por encima', 'c'],
        ['Por eso, Juan llegó tarde al colegio.', 2, 'Por eso', 'se desinfló', 'c', 'justo']], [2, 3, 0, 1]),
      T('pan', ['La abuela Rosa hace pan para la familia cada sábado.',
        ['Primero, mezcla la harina con agua, sal y levadura.', 0, 'Primero', 'hace pan', 't'],
        ['Luego, deja reposar esa masa una hora.', 1, 'esa masa', 'mezcla la harina', 't'],
        ['Cuando la masa crece, forma los panes.', 2, 'la masa crece', 'deja reposar', 't'],
        ['Al final, los hornea media hora.', 3, 'los hornea', 'forma los panes', 't']], [4, 1, 3, 0, 2]),
      T('precio', ['Una noche de enero, la helada dañó muchos campos de papa.',
        ['Por eso, hubo menos papa en los mercados.', 0, 'Por eso', 'dañó muchos campos', 'c', 'justo'],
        ['Con menos papa, el precio subió.', 1, 'Con menos papa', 'menos papa', 'c'],
        ['Muchas familias compraron arroz en su lugar.', 2, 'en su lugar', 'el precio subió', 'c'],
        ['Así, la venta de arroz creció ese mes.', 3, 'Así', 'compraron arroz', 'c']], [3, 0, 4, 2, 1]),
    ],
    'analizar-comparar': [
      T('chacra', ['La chacra de don Pedro tiene dos partes: la de papa y la de habas.',
        ['La de papa está junto al río.', 0, 'La de papa', 'la de papa', 'a'],
        ['La de habas, la segunda, está en la ladera.', 1, 'La de habas', 'La de papa', 'a'],
        ['La del río y la de la ladera se riegan con el mismo canal.', 2, 'la de la ladera', 'en la ladera', 'p']], [2, 0, 3, 1]),
      T('tren', ['Para ir de Puno a Cusco hay tren y bus.',
        ['El tren es más cómodo y más lento.', 0, 'El tren es', 'tren y bus', 'a'],
        ['El bus, en cambio, es más rápido y más barato.', 1, 'en cambio', 'más cómodo', 'p'],
        ['Los dos, el lento y el rápido, pasan por el abra de La Raya.', 2, 'el rápido', 'más rápido', 'p']], [3, 1, 2, 0]),
      T('riego', ['Un sistema de riego tiene tres partes: la toma, el canal y las compuertas.',
        ['La toma saca agua del río.', 0, 'La toma', 'la toma', 'a'],
        ['El canal lleva esa agua hasta las chacras.', 1, 'esa agua', 'saca agua', 'a'],
        ['Las compuertas, al final, reparten el agua a cada chacra.', 2, 'Las compuertas', 'El canal', 'a'],
        ['Las tres partes se limpian cada año en una faena.', 3, 'Las tres partes', 'Las compuertas', 's']], [2, 4, 0, 3, 1]),
      T('yuca', ['La papa y la yuca son alimentos de dos regiones del Perú.',
        ['La papa crece en la sierra, con frío.', 0, 'La papa crece', 'La papa y la yuca', 'a'],
        ['La yuca, en cambio, necesita el calor de la selva.', 1, 'en cambio', 'con frío', 'p'],
        ['Ambas se comen sancochadas o fritas.', 2, 'Ambas', 'La yuca', 'p'],
        ['Por eso, están en muchos platos de todo el país.', 3, 'Por eso', 'se comen', 'c', 'justo']], [3, 1, 4, 0, 2]),
    ],
    cierre: [
      T('botellas', ['El aula de 4.º junta las botellas de plástico.',
        ['Cada viernes, las lleva a un centro de reciclaje.', 0, 'las lleva', 'las botellas'],
        ['Allí le pagan unos soles por kilo.', 1, 'Allí', 'un centro de reciclaje'],
        ['En suma, el aula cuida el ambiente y gana algo de dinero.', 2, 'gana algo de dinero', 'le pagan', 's']], [3, 0, 2, 1]),
      T('perro', ['Un perro sin dueño vive en el parque del barrio.',
        ['Los vecinos le dan comida y agua.', 0, 'le dan', 'Un perro sin dueño'],
        ['Por eso, el perro cuida el parque de noche.', 1, 'Por eso', 'le dan comida', 'c', 'justo'],
        ['En resumen, el perro y los vecinos se ayudan.', 2, 'En resumen', 'cuida el parque', 's']], [2, 3, 1, 0]),
      T('azotea', ['La familia Condori armó un huerto en su azotea.',
        ['Allí siembra lechugas en cajones de madera.', 0, 'Allí', 'su azotea'],
        ['Esas lechugas crecen en un mes.', 1, 'Esas lechugas', 'siembra lechugas'],
        ['Por eso, ya no compra lechugas en el mercado.', 2, 'Por eso', 'crecen en un mes', 'c', 'justo'],
        ['En suma, el huerto le ahorra dinero y le da comida sana.', 3, 'le ahorra dinero', 'ya no compra', 's']], [3, 1, 4, 0, 2]),
      T('concurso', ['Ana se preparó tres meses para el concurso de matemática.',
        ['Cada tarde resolvía cinco problemas.', 0, 'resolvía', 'Ana se preparó'],
        ['Así aprendió a resolverlos más rápido.', 1, 'Así', 'resolvía cinco problemas', 'c'],
        ['Por eso, el día del concurso le sobró tiempo.', 2, 'Por eso', 'más rápido', 'c', 'justo'],
        ['Por todo ello, ganó el segundo puesto de la región.', 3, 'Por todo ello', 'le sobró tiempo', 's']], [2, 4, 0, 3, 1]),
    ],
    'descartar-ordenes': [
      T('dibujo', ['Lucía compró un cuaderno de dibujo.',
        ['En él dibuja los cerros que ve desde su casa.', 0, 'En él', 'un cuaderno de dibujo'],
        ['Esos dibujos los pinta con acuarelas.', 1, 'Esos dibujos', 'dibuja'],
        ['Al final del año, los mostró en la feria del colegio.', 2, 'los mostró', 'Esos dibujos', 't']], [1, 3, 0, 2]),
      T('pasto', ['En diciembre empezaron las lluvias en Juli.',
        ['Con ellas, el pasto volvió a crecer.', 0, 'Con ellas', 'las lluvias', 'c'],
        ['Ese pasto alimentó a las vacas.', 1, 'Ese pasto', 'el pasto'],
        ['Así, las vacas dieron más leche.', 2, 'Así', 'alimentó a las vacas', 'c']], [3, 0, 2, 1]),
      T('robotica', ['El colegio abrió un taller de robótica los sábados.',
        ['En él, los alumnos arman carritos con motores.', 0, 'En él', 'un taller de robótica'],
        ['Esos carritos siguen una línea negra pintada en el piso.', 1, 'Esos carritos', 'carritos'],
        ['Para lograrlo, usan sensores de luz.', 2, 'Para lograrlo', 'siguen una línea negra'],
        ['Al final del año, compitieron con esos sensores en Juliaca.', 3, 'esos sensores', 'sensores de luz']], [3, 0, 4, 1, 2]),
      T('mural', ['Los alumnos de 5.º pintaron un mural en la pared del patio.',
        ['Primero, dibujaron el lago con tiza.', 0, 'Primero', 'pintaron un mural', 't'],
        ['Luego, pintaron ese dibujo con colores fuertes.', 1, 'ese dibujo', 'dibujaron el lago', 't'],
        ['Cuando la pintura secó, le pusieron barniz.', 2, 'la pintura secó', 'pintaron ese dibujo', 't'],
        ['Ese barniz protege el mural de la lluvia.', 3, 'Ese barniz', 'barniz']], [4, 1, 3, 0, 2]),
    ],
  };

  // ---------------- Armado común ----------------
  // Las incorrectas que se muestran: 3 en el nivel 2, 4 en el examen, con códigos distintos; en «descartar», una tiene
  // que empezar bien (RVP3). Si ninguna mezcla sirve, el ítem no cuadra.
  // Tampoco sirve una mezcla en que la correcta es la «central» (la que menos difiere, lugar por lugar, de las demás):
  // se adivinaría sin leer el texto, porque cada incorrecta cambia poco la correcta.
  const dist = (a, b) => a.split(GUION).reduce((d, x, i) => d + (x !== b.split(GUION)[i] ? 1 : 0), 0);
  const central = (correcta, xs) => {
    const todas = [correcta, ...xs.map(x => x.t)], sc = todas.map(a => todas.reduce((t, b) => t + dist(a, b), 0));
    return sc.filter(v => v === Math.min(...sc)).length === 1 && sc[0] === Math.min(...sc);
  };
  // Se prefiere, además, una mezcla en que la primera oración de la correcta no es, sola, la que más órdenes abren: casi
  // todas las incorrectas conservan la que abre, y el alumno la adivinaría contando primeros números, sin leer
  // (auditoría, 1 dic). Con cinco órdenes y códigos distintos no siempre hay una; entonces basta lo demás.
  const primero = a => a.split(GUION)[0];
  const abreDelata = (correcta, xs) => {
    const f = {};
    for (const a of [correcta, ...xs.map(x => x.t)]) f[primero(a)] = (f[primero(a)] || 0) + 1;
    const c = f[primero(correcta)];
    return Object.values(f).filter(v => v >= c).length === 1;
  };
  function elegir(rng, malas, k, debe, correcta) {
    for (let n = 0; n < 800; n++) {
      const xs = rng.barajar(malas).slice(0, k);
      if (new Set(xs.map(x => x.cod)).size === xs.length && (!debe || xs.some(x => x.cod === debe)) && !central(correcta, xs) && (n >= 400 || !abreDelata(correcta, xs))) return xs;
    }
    return falla(`ninguna mezcla de ${k} incorrectas sirve`);
  }
  function construir(rng, idea, examen) {
    const lista = BANCO[idea].filter(it => it.o.length === (examen ? 5 : 4)), it = rng.elegir(lista), c = correcto(it);
    const ms = elegir(rng, candidatos(it), examen ? 4 : 3, idea === 'descartar-ordenes' ? 'RVP3' : null, sec(it, c));
    const lineas = it.vista.map((j, k) => `${k + 1}. ${it.o[j].t}`).join(' ');
    const enl = c.slice(1).map(j => { const n = it.o[j].nec[it.o[j].nec.length - 1]; return `«${n.w}» ${VERBO[n.k]} «${n.r}»`; });
    return {
      enunciado: [examen ? 'Pregunta del simulacro. Plan de redacción.' : 'Plan de redacción.'],
      pregunta: [`${lineas} ¿Cuál es el orden correcto?`],
      datos: DATOS[idea], correcta: sec(it, c),
      errores: ms.map(m => Object.assign({ clave: `alt:${m.t}`, texto: m.t }, err(m.cod, m.ex))),
      solucion: [[`La ${lab(it, 0)} abre, porque no retoma nada de las otras.`], [`${enl.join('; ')}.`], [`El orden ${sec(it, c)} cumple todos los enlaces.`]],
      item: it.id,
    };
  }
  const TIPOS_POR_IDEA = {
    'abre-y-retoma': ['abre', 'abre-examen'],
    'tiempo-y-causa': ['tiempo', 'tiempo-examen'],
    'analizar-comparar': ['analizar', 'analizar-examen'],
    cierre: ['cierre', 'cierre-examen'],
    'descartar-ordenes': ['descartar', 'descartar-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = IDEAS.flatMap(i => TIPOS_POR_IDEA[i]);
  const NIVEL = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // Papel (regla 6; herramientas/papel-generador.js toma «papel-1» a «papel-8»): las cinco ideas, de menos a más.
  const PAPEL = { 'papel-1': 'abre', 'papel-2': 'tiempo', 'papel-3': 'analizar', 'papel-4': 'cierre', 'papel-5': 'descartar',
    'papel-6': 'tiempo-examen', 'papel-7': 'cierre-examen', 'papel-8': 'descartar-examen' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const tipo = (!o.idea && PAPEL[String(semilla)]) || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const pr = construir(rng, IDEA_DE[tipo], NIVEL[tipo] === 3);
    const alternativas = P.armarTexto({ correcta: { clave: `ok:${pr.correcta}`, texto: pr.correcta }, errores: pr.errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {}, enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas,
      solucion: pr.solucion, respuesta: { valor: `ok:${pr.correcta}`, texto: pr.correcta, unidad: '' },
      _datos: { idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo], item: pr.item, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Plan de redacción', generar, TIPOS_POR_IDEA, NIVEL, TIPOS, BANCO, candidatos };
});
