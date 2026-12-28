/*
 * Teoría de «Planteo de ecuaciones» (razonamiento-matematico.planteo-de-ecuaciones). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 10 del plan de calidad (docs/plan-calidad.md §7), tercera unidad de la rama «Números y
 * patrones». Propuesta: docs/etapa10/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: plantear es escribir de dos maneras algo que no cambia e igualarlas.
 *   1. traducir «La fracción de lo que queda» (el tanque de agua del colegio) · 2. dos-repartos «Dos repartos del mismo
 *   grupo» (las bancas del patio) · 3. edades «Tuve, tengo, tendré» (dos hermanas en el cuadro de edades) · 4. trabajo «Lo
 *   que se hace en una hora» (el tanque con dos llaves) · 5. moviles «El camino no cambia» (la combi en la carretera) ·
 *   6. cuadratica «Si costara menos, compraría más» (el estante de la librería).
 * traducir, edades y cuadratica conservan su id con otra Predice; cabezas-y-patas se fue (la falsa suposición es de
 * aritmetica.razonamiento-numerico). Avance: REHECHAS_E6 en nucleo/avance.js (prediccionPE, estudiadaPE).
 * No repite la idea «planteo» de algebra.ecuaciones-lineales-y-cuadraticas (A = 4C, consecutivos, «triple hoy, doble
 * después», monedas, costo fijo): aquí van los tipos del examen de razonamiento matemático.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-enunciado fija sus papeles y planteo-de-ecuaciones.test.js
 * lo comprueba):
 *   f violeta ... x, lo que se busca, y su resultado (en las figuras, solo al resolver)
 *   o naranja ... el primer dato: R (lo que queda), lo que sobra o falta, d (diferencia de edades), a, v₁, G
 *   i turquesa .. el factor o el segundo dato: las fracciones que se usan, los alumnos por banca, b, v₂, p
 *   h carmín .... el tiempo que pasa: t (años) y las horas del juego de las llaves (no hay ángulos; va con su letra)
 *   tinta ....... D, n y los números de todos los días. Sin verde: no puede ir junto al naranja.
 * Letras (letras): x, R, d, t, a, b, v, D, p, n, G. «×» y «÷» en el texto; fracciones «1/3».
 * Errores: RM1, RM3, RM4 (docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md) y RMP200 a RMP217
 * (docs/investigacion/codigos-rm-procesos.md, hipótesis).
 * Historia: al-Khwarizmi (MacTutor). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: saber de qué cantidad se toma cada fracción y plantear con lo que queda.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla lo que había al inicio con dos fracciones seguidas, del resto o del total.
 *   Orden de atención: 1.º el tanque y lo que se usa cada día · 2.º lo que queda · acción: elegir las fracciones.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «"1/4 de lo que quedaba": ¿un cuarto de qué?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-enunciado';
  const f0 = v => Kit.formatear(v, 0);
  const f1 = v => Kit.formatear(v, 1);
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const X = { v: 'c-f', t: 'x' }, R = { v: 'c-o', t: 'R' }, Dd = { v: 'c-o', t: 'd' }, Tt = { v: 'c-h', t: 't' };
  const A = { v: 'c-o', t: 'a' }, B = { v: 'c-i', t: 'b' }, Pp = { v: 'c-i', t: 'p' }, G = { v: 'c-o', t: 'G' };
  const V1 = { sub: [{ v: 'c-o', t: 'v' }, '1'] }, V2 = { sub: [{ v: 'c-i', t: 'v' }, '2'] };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer dato: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el factor: turquesa
  const H = t => ({ v: 'c-h', t: String(t) });   // el tiempo que pasa: carmín
  const fr = (a, b) => ({ frac: [String(a), String(b)] });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    r.barajar = xs => { const y = xs.slice(); for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; };
    return r;
  }
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const mcm = (a, b) => a / mcd(a, b) * b;
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), la última línea del resuelto nombra cada incorrecta por su valor.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.fuente) e.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      e.alternativas = o.alternativas;
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto })));
    }
    return e;
  }
  // Opciones numéricas: la correcta y los errores que dan un valor distinto, positivo y con a lo más un decimal.
  function opcionesNum(correcta, distractores, sufijo = '', max = 4) {
    const fmt = v => (entero(v) ? f0(v) : f1(v)) + sufijo;
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor) || d.valor <= 0 || !entero(d.valor * 10) || vistos.has(fmt(d.valor)) || ops.length >= max) continue;
      vistos.add(fmt(d.valor)); ops.push({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  const num = v => (entero(v) ? f0(v) : f1(v));
  // Busca un caso cuyas opciones lleguen a cuatro (la correcta y tres errores distintos con su valor).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 80; k++) { c = caso(); ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    return { c, ops };
  }

  // ====================================================================================================================
  // ---------- Idea 1: la fracción de lo que queda ----------
  // Objeto de la primera pantalla: el tanque de agua del colegio (rm-enunciado, escena «tanque»). Cambia: qué parte se
  // usa el lunes y qué parte de lo que queda se usa el martes. · Permanece: los 720 L del inicio. · Progresa: lo que queda
  // después de cada día. · Se reserva: ir hacia atrás, del final al inicio (Predice). · Debe verse: la fracción del martes
  // se toma de lo que quedó el lunes, no de los 720.
  const J1_TOTAL = 720;
  const queda1 = v => { const l1 = J1_TOTAL - J1_TOTAL / v.a; return { u1: J1_TOTAL / v.a, l1, u2: l1 / v.b, R: l1 - l1 / v.b }; };
  const SOL_J1 = [2, 3, 4].flatMap(a => [2, 3, 4].map(b => ({ a, b }))).filter(v => queda1(v).R === 240);
  if (SOL_J1.length !== 2) throw new Error('juego de la idea 1: dos maneras de dejar 240 L');
  const tanque = (capas, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'tanque', capas }, o), estado: {} });
  function dibujoJ1(v) {
    const q = queda1(v);
    return { datos: { escena: 'tanque', meta: `Tanque con ${f0(J1_TOTAL)} L al inicio`, capas: [
      { f: q.R / J1_TOTAL, papel: 'dato', t: `Quedan ${f0(q.R)} L` },
      { f: q.u2 / J1_TOTAL, usada: true, t: `Martes: 1/${v.b} de ${f0(q.l1)}` },
      { f: q.u1 / J1_TOTAL, usada: true, t: `Lunes: 1/${v.a} de ${f0(J1_TOTAL)}` }] }, estado: {} };
  }
  // Datos que se repiten en los ejercicios de la idea (herramientas, no el paso hecho).
  const D_X1 = 'x: lo que había al inicio.';
  const D_DEJA = 'Usar una fracción de lo que hay deja «1 menos esa fracción»: usar 2/9 deja 7/9.';
  const D_DE_QUE = '«Del total» se toma de lo que había al inicio; «de lo que queda», de lo que hay en ese momento.';
  const D_FRAC = 'Una fracción de una cantidad: la cantidad ÷ el denominador × el numerador.';
  // Lo que queda tras usar fracciones, cada una de lo que había antes (resto) o todas del inicio (total).
  const tras = (x, fs) => fs.reduce((m, [p, q]) => m - m * p / q, x);
  const trasTotal = (x, fs) => x - fs.reduce((m, [p, q]) => m + x * p / q, 0);
  const fTxt = ([p, q]) => `${p}/${q}`;
  const fDeja = ([p, q]) => fr(q - p, q);
  const POOL1 = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5], [1, 6], [3, 8], [2, 7], [3, 10]];
  const LUGAR1 = ['el tanque del colegio', 'la cisterna de un mercado', 'el reservorio de un riego', 'el tanque de una posta', 'la cisterna de un edificio'];
  // Un caso del tipo «resto»: el lunes p/q del agua, el martes r/s de lo que quedaba, quedan R. Todo entero.
  function casoResto(r, pool, rango) {
    for (let i = 0; i < 600; i++) {
      const f1_ = r.elegir(pool), f2 = r.elegir(pool), paso = mcm(f1_[1], f2[1]) * f1_[1];
      const base = mcm(f1_[1], f1_[1] * f2[1]);
      const k = r.ent(1, 40), x = base * k;
      if (x < rango[0] || x > rango[1]) continue;
      const l1 = tras(x, [f1_]), Rr = tras(x, [f1_, f2]);
      if (!entero(l1) || !entero(Rr) || Rr <= 0 || usado('traducir', `resto|${fTxt(f1_)}|${fTxt(f2)}|${Rr}`)) continue;
      return { f1: f1_, f2, x, l1, R: Rr, lugar: r.elegir(LUGAR1), paso };
    }
    throw new Error('casoResto');
  }
  function casoTotal(r, pool, rango) {
    for (let i = 0; i < 600; i++) {
      const f1_ = r.elegir(pool), f2 = r.elegir(pool);
      if (f1_[0] / f1_[1] + f2[0] / f2[1] >= 0.95) continue;
      const x = mcm(f1_[1], f2[1]) * r.ent(1, 60);
      if (x < rango[0] || x > rango[1]) continue;
      const Rr = trasTotal(x, [f1_, f2]);
      if (!entero(Rr) || Rr <= 0 || usado('traducir', `total|${fTxt(f1_)}|${fTxt(f2)}|${Rr}`)) continue;
      return { f1: f1_, f2, x, R: Rr, lugar: r.elegir(LUGAR1) };
    }
    throw new Error('casoTotal');
  }
  // «Se usó p/q del agua y luego k litros más; quedó r/s del agua del inicio»: x(1 − p/q − r/s) = k.
  function casoLitros(r, pool, rango) {
    for (let i = 0; i < 600; i++) {
      const f1_ = r.elegir(pool), fq = r.elegir([[1, 2], [1, 3], [1, 4], [2, 5], [1, 5], [1, 6]]);
      const resto = 1 - f1_[0] / f1_[1] - fq[0] / fq[1];
      if (resto <= 0.05) continue;
      const x = mcm(f1_[1], fq[1]) * r.ent(1, 60);
      if (x < rango[0] || x > rango[1]) continue;
      const k = x * resto;
      if (!entero(k) || usado('traducir', `litros|${fTxt(f1_)}|${fTxt(fq)}|${k}`)) continue;
      return { f1: f1_, fq, x, k, resto, lugar: r.elegir(LUGAR1) };
    }
    throw new Error('casoLitros');
  }
  const capasResto = c => [{ f: 0.34, papel: 'dato', t: `Quedan ${f0(c.R)} L` }, { f: 0.3, usada: true, t: `Martes: ${fTxt(c.f2)} del resto` }, { f: 0.3, usada: true, t: `Lunes: ${fTxt(c.f1)} del agua` }];
  const capasTotal = c => [{ f: 0.34, papel: 'dato', t: `Quedan ${f0(c.R)} L` }, { f: 0.3, usada: true, t: `Martes: ${fTxt(c.f2)} del inicio` }, { f: 0.3, usada: true, t: `Lunes: ${fTxt(c.f1)} del agua` }];
  const capasLitros = c => [{ f: 0.34, papel: 'dato', t: `Queda ${fTxt(c.fq)} del inicio` }, { f: 0.26, usada: true, t: `Martes: ${f0(c.k)} L` }, { f: 0.3, usada: true, t: `Lunes: ${fTxt(c.f1)} del agua` }];
  const ESCALA = 'El dibujo no está a escala.';
  function enunResto(c) { return `En ${c.lugar}, el lunes se usó ${fTxt(c.f1)} del agua y el martes, ${fTxt(c.f2)} de lo que quedaba. Quedaron ${f0(c.R)} litros. ¿Cuántos litros había al inicio?`; }
  function enunTotal(c) { return `En ${c.lugar}, el lunes se usó ${fTxt(c.f1)} del agua del inicio y el martes, ${fTxt(c.f2)} del agua del inicio. Quedaron ${f0(c.R)} litros. ¿Cuántos litros había al inicio?`; }
  function enunLitros(c) { return `En ${c.lugar}, el lunes se usó ${fTxt(c.f1)} del agua y el martes, ${f0(c.k)} litros. Quedó ${fTxt(c.fq)} del agua del inicio. ¿Cuántos litros había al inicio?`; }
  const ecResto = (c, res) => [X, ' · ', fDeja(c.f1), ' · ', fDeja(c.f2), ` = ${f0(c.R)}  ⇒  `, X, ' = ', res];
  function opcionesResto(c) {
    const fT = 1 - c.f1[0] / c.f1[1] - c.f2[0] / c.f2[1];
    return opcionesNum(c.x, [
      fT > 0 ? { id: 'total', valor: c.R / fT, error: 'RMP200', siFuera: `Es cierto que se usaron ${fTxt(c.f1)} y ${fTxt(c.f2)}, pero ${fTxt(c.f2)} es de lo que quedaba el martes, no del agua del inicio.` } : null,
      { id: 'martes', valor: c.R / (1 - c.f2[0] / c.f2[1]), error: 'RMP201', siFuera: `Deshacer el martes está bien: antes había ${f0(c.l1)} L. Falta deshacer el lunes, porque ${f0(c.l1)} L es lo que quedó de x.` },
      { id: 'lunes', valor: c.R / (1 - c.f1[0] / c.f1[1]), error: 'RMP201', siFuera: `Deshacer el lunes es la idea, pero primero va el martes: ${f0(c.R)} L es lo que dejó el martes, no el lunes.` },
      { id: 'suma', valor: c.R * c.f1[1] / c.f1[0], error: 'RMP215', siFuera: `Usar el ${fTxt(c.f1)} es buena pista, pero ${f0(c.R)} L no es ${fTxt(c.f1)} de nada: es lo que quedó después de los dos días.` },
    ], ' L');
  }
  function opcionesTotal(c) {
    return opcionesNum(c.x, [
      { id: 'resto', valor: c.R / ((1 - c.f1[0] / c.f1[1]) * (1 - c.f2[0] / c.f2[1])), error: 'RMP217', siFuera: `Deshacer los dos días es la idea, pero aquí el ${fTxt(c.f2)} es del agua del inicio, no de lo que quedaba: las dos fracciones se restan de x.` },
      { id: 'una', valor: c.R / (1 - c.f1[0] / c.f1[1]), error: 'RMP201', siFuera: `Deshacer el lunes está bien, pero el martes también se usó agua: falta restar ${fTxt(c.f2)} de x.` },
      { id: 'sumaR', valor: c.R + c.R * (c.f1[0] / c.f1[1] + c.f2[0] / c.f2[1]), error: 'RMP215', siFuera: `Sumar lo usado es la idea, pero las fracciones son de x, no de los ${f0(c.R)} L que quedaron.` },
    ], ' L');
  }
  function opcionesLitros(c) {
    return opcionesNum(c.x, [
      { id: 'sinLitros', valor: c.k / (c.f1[0] / c.f1[1]), error: 'RMP215', siFuera: `Es cierto que el lunes se usó ${fTxt(c.f1)}, pero los ${f0(c.k)} L no son ${fTxt(c.f1)} del agua: son lo que se usó el martes.` },
      { id: 'queda', valor: c.k / (c.fq[0] / c.fq[1]), error: 'RMP215', siFuera: `Usar el ${fTxt(c.fq)} que queda es buena idea, pero los ${f0(c.k)} L no son lo que queda: es lo que se usó el martes.` },
      { id: 'menos', valor: c.k / (1 - c.f1[0] / c.f1[1]), error: 'RMP201', siFuera: `Deshacer el lunes es la idea, pero falta lo que queda al final: x pierde ${fTxt(c.f1)}, ${f0(c.k)} L y le queda ${fTxt(c.fq)}.` },
    ], ' L');
  }
  const traducir = {
    id: 'traducir',
    titulo: 'La fracción de lo que queda',
    pregunta: '¿De qué se toma la segunda fracción?',
    temas: ['Del enunciado a la ecuación'],
    pieza: PZ,
    aprendizaje: 'Cada fracción se toma de lo que había justo antes; «del resto» no es «del total». Se plantea x por lo que deja cada paso.',
    actividad: 'Elegir qué parte del agua se usa cada día y ver cuánto queda.',
    // Lee: el tanque, x y R, las dos maneras de dar una fracción. No dice cómo se va hacia atrás (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El tanque del colegio', texto: 'El tanque de agua del colegio guarda 720 litros. Cada día se usa una parte. Un problema puede decir esa parte con una fracción: 1/2, 1/3 o 1/4.',
          pieza: PZ, dibujo: tanque([{ f: 1, papel: 'dato', t: '720 L' }]) },
        { titulo: 'La letra x', texto: ['En esta unidad, ', X, ' es la incógnita: la cantidad que se busca, y cada problema dice cuál es. Aquí, ', X, ' son los litros que había al inicio y ', R, ', los litros que quedan al final.'] },
        { titulo: '¿Una fracción de qué?', texto: 'Una fracción siempre es de algo. «1/3 del agua» es un tercio de lo que había al inicio. «1/3 de lo que queda» es un tercio de lo que hay en ese momento, después de lo que ya se usó.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige qué parte se usa el lunes y qué parte de lo que queda se usa el martes. Mira cuántos litros quedan después de cada día.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El tanque tiene 720 litros. El lunes se usa una parte del agua y el martes, una parte de lo que quedó.',
      mision: {
        texto: 'Haz que queden 240 litros en el tanque.',
        logrado: v => queda1(v).R === 240,
        bien: ['Quedan 240 L. Cambia el orden de las fracciones: ¿quedan los mismos litros?'],
      },
      voz: 'El martes no se parte el tanque lleno.',
      leyenda: [
        { s: R, t: 'los litros que quedan al final' },
        { s: '1/2, 1/3, 1/4', t: 'la parte que se usa cada día' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Lunes, del agua', opciones: [{ valor: 2, texto: '1/2' }, { valor: 3, texto: '1/3' }, { valor: 4, texto: '1/4' }], inicio: 4 },
        { id: 'b', etiqueta: 'Martes, de lo que queda', opciones: [{ valor: 2, texto: '1/2' }, { valor: 3, texto: '1/3' }, { valor: 4, texto: '1/4' }], inicio: 4 },
      ],
      dibujo: v => dibujoJ1(v),
      lectura: v => { const q = queda1(v); return [`Tras el lunes quedan ${f0(q.l1)} L; tras el martes, `, R, ' = ', O(f0(q.R)), ' L']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otro tanque, el lunes se usó 1/3 del agua y el martes, 1/4 de lo que quedaba. Quedaron 150 litros. ¿Cuántos litros había al inicio?',
      datos: ['1/3 de una cantidad es esa cantidad ÷ 3.', '1/4 de una cantidad es esa cantidad ÷ 4.'],
      voz: 'Piensa de qué cantidad es cada fracción.',
      opciones: [
        { id: 'total', texto: '360 litros', error: 'RMP200', siFuera: 'Es cierto que se usaron 1/3 y 1/4, pero el 1/4 es de lo que quedaba: con 360 L, el lunes quedan 240, el martes se usan 60 y quedan 180.' },
        { id: 'c', texto: '300 litros', correcta: true },
        { id: 'martes', texto: '200 litros', error: 'RMP201', siFuera: 'Deshacer el martes está bien: antes del martes había 200 L. Falta deshacer el lunes, porque esos 200 L son lo que dejó el lunes.' },
        { id: 'lunes', texto: '225 litros', error: 'RMP201', siFuera: 'Deshacer el lunes es la idea, pero primero va el martes: los 150 L son lo que dejó el martes, no el lunes.' },
      ],
      dibujo: tanque([{ f: 0.36, papel: 'dato', t: 'Quedan 150 L' }, { f: 0.3, usada: true, t: 'Martes: 1/4 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 1/3 del agua' }], { meta: '¿Cuántos litros había?', nota: ESCALA }),
      revelar: tanque([{ f: 0.5, papel: 'dato', t: 'Quedan 150 L' }, { f: 1 / 6, usada: true, t: 'Martes: 1/4 de 200' }, { f: 1 / 3, usada: true, t: 'Lunes: 1/3 de 300' }], { meta: '¿Cuántos litros había?', nota: [{ t: 'Había 300 L', papel: 'seguro' }] }),
      coincide: 'Coincide: con 300 L, el lunes se usan 100 y quedan 200; el martes, 1/4 de 200, y quedan 150.',
      noCoincide: 'Revisemos: el martes se usó un cuarto de lo que quedaba, no del agua del inicio.',
    },
    mira: {
      haz: ['Sube al martes', 'Sube al lunes', 'Escríbelo con letras'],
      pieza: PZ,
      datos: { escena: 'tanque', meta: 'Del final al inicio', flechas: true,
        capas: [{ f: 0.5, papel: 'dato' }, { f: 1 / 6, usada: true, t: 'Martes: deja 3/4', desde: 1 }, { f: 1 / 3, usada: true, t: 'Lunes: deja 2/3', desde: 2 }],
        marcas: [{ f: 0.5, t: 'Quedan 150 L', papel: 'dato' }, { f: 2 / 3, t: 'Antes del martes: 200 L', desde: 1 }, { f: 1, t: 'Al inicio: 300 L', papel: 'seguro', desde: 2 }] },
      voz: 'Del final hacia el inicio, un día a la vez.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El martes se usó 1/4 de lo que había, así que los 150 L que quedan son los 3/4 de eso.' },
        { estado: { corte: 1 }, texto: 'Si 3/4 son 150 L, un cuarto es 50 L, y antes del martes había 200 L.', ecuacion: ['150 ÷ 3 × 4 = 200'] },
        { estado: { corte: 2 }, texto: 'Esos 200 L son lo que dejó el lunes: los 2/3 del agua del inicio. Un tercio es 100 L.', ecuacion: ['200 ÷ 2 × 3 = ', F('300')] },
        { estado: { corte: 2 }, texto: 'Con letras, cada día deja una parte de lo que había justo antes, y el resultado es lo que queda.', ecuacion: [X, ' · ', fr(2, 3), ' · ', fr(3, 4), ' = 150  ⇒  ', X, ' = ', F('300')] },
      ],
    },
    regla: {
      texto: 'Cada fracción se toma de lo que había justo antes de ese paso («de lo que queda» o «del resto»). Usar una fracción deja «1 menos esa fracción» de lo que había. Se plantea así: x por lo que deja la 1.ª fracción y por lo que deja la 2.ª es igual a lo que queda.',
      ecuacion: [{ llave: [X], nota: 'inicio', color: 'c-f' }, ' · ', { llave: [fr(2, 3)], nota: 'lunes' }, ' · ', { llave: [fr(3, 4)], nota: 'martes' }, ' = ', { llave: [R], nota: 'queda', color: 'c-o' }, ' = 150'],
      condicion: 'la 2.ª fracción es «de lo que queda». Si las dos son «del total» o «del inicio», las dos se toman de x y se restan juntas: x · (1 − 1/3 − 1/4) = R.',
      voz: 'Primero pregunta: ¿una fracción de qué?',
    },
    // En el mundo (docs/teoria.md, 4k). Verificado con búsqueda web el 1 dic (la sesión no pudo abrir las páginas):
    // NOAA/NWS JetStream: subir a 5,5 km, donde la presión es 500 mb, deja abajo la mitad de las moléculas del aire.
    // Auditoría, 1 dic: en la atmósfera estándar (1976) la presión es 505 hPa a 5,5 km (0,50), 226 hPa a 11 km (0,22) y unos
    // 96 hPa a 16,5 km (0,09): la mitad cada 5,5 km es una aproximación, y el texto ahora lo dice («más o menos»; la
    // respuesta 1/8 es la de la regla y el porqué da lo medido, casi 1/10). La cabina presurizada de los aviones es un hecho de todos los días. Usa la regla de la idea
    // (cada mitad se toma de lo que queda). Sin los números de la Predice (150, 300, 1/3, 1/4).
    mundo: {
      hecho: 'Cada 5,5 km más arriba queda la mitad del aire',
      parrafos: [
        'Más o menos la mitad del aire de la atmósfera está por debajo de los 5,5 km de altura. Subir otros 5,5 km deja atrás, más o menos, la mitad del aire que quedaba encima, no otra mitad de todo el aire.',
        ['Por eso, a unos 11 km de altura, por donde vuelan los aviones, queda encima más o menos un cuarto del aire:',
          { linea: ['1 · ', fr(1, 2), ' · ', fr(1, 2), ' = ', fr(1, 4)] },
          'Allí cada respiración traería muy poco oxígeno, y por eso la cabina del avión se llena de aire a presión.'],
      ],
      pregunta: {
        texto: 'Un globo de medición del clima sube a unos 16,5 km, tres veces 5,5 km. Con la regla de la mitad, ¿qué parte del aire queda encima de él?',
        opciones: [
          { id: 'c', texto: '1/8 del aire', correcta: true },
          { id: 'nada', texto: 'Nada: tres mitades pasan del total', error: 'RMP200', siFuera: 'Es cierto que cada tramo deja atrás la mitad, pero la mitad de lo que quedaba: queda 1/2, después 1/4, después 1/8. El aire de encima nunca se acaba de golpe.' },
          { id: 'sexto', texto: '1/6 del aire', error: 'RMP215', siFuera: 'Contar los tres tramos está bien, pero cada tramo multiplica por 1/2 lo que quedaba; no se divide la mitad entre 3.' },
          { id: 'cuarto', texto: '1/4 del aire', error: 'RMP201', siFuera: 'Ese es el aire que queda a 11 km, después de dos tramos. A 16,5 km falta un tramo más, que deja la mitad de ese cuarto.' },
        ],
        porque: 'Son tres tramos, y cada uno deja la mitad de lo que quedaba: 1/2 · 1/2 · 1/2 = 1/8. Medido, queda algo menos, casi 1/10, porque más arriba el aire es más frío.',
      },
      fuente: 'NOAA/NWS, JetStream: sobre los 5,5 km (500 mb) queda la mitad del aire; atmósfera estándar de EE. UU. (1976).',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoResto(r, [[1, 2], [1, 3], [2, 5], [3, 4], [1, 6]], [200, 1200]);
          return {
            enunciado: enunResto(c),
            datos: [D_X1, D_DEJA, D_DE_QUE],
            dibujo: tanque(capasResto(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
            pasos: [
              { tipo: 'pide', texto: 'Piden x, los litros que había al inicio.' },
              { tipo: 'datos', texto: `El lunes se usó ${fTxt(c.f1)} de x; el martes, ${fTxt(c.f2)} de lo que quedaba. Al final quedan ${f0(c.R)} L.` },
              { tipo: 'regla', texto: `Cada día deja «1 menos su fracción» de lo que había justo antes: el lunes deja ${c.f1[1] - c.f1[0]}/${c.f1[1]} de x, y el martes, ${c.f2[1] - c.f2[0]}/${c.f2[1]} de lo que quedó.` },
              { tipo: 'cuentas', texto: 'Planteo con los dos pasos en orden y despejo x.', ecuacion: ecResto(c, F(f0(c.x))),
                dibujo: tanque([{ f: c.R / c.x, papel: 'dato', t: `Quedan ${f0(c.R)} L` }, { f: (c.l1 - c.R) / c.x, usada: true, t: `Martes: ${f0(c.l1 - c.R)} L` }, { f: (c.x - c.l1) / c.x, usada: true, t: `Lunes: ${f0(c.x - c.l1)} L` }], { meta: '¿Cuántos litros había?', nota: [{ t: `Había ${f0(c.x)} L`, papel: 'seguro' }] }) },
              { tipo: 'sentido', texto: `Compruebo hacia adelante: el lunes quedan ${f0(c.l1)} L y el martes se usan ${f0(c.l1 - c.R)}, así que quedan ${f0(c.R)}.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.x)} L`)],
          };
        }
        if (tipo === 1) {
          const c = casoTotal(r, [[1, 4], [1, 5], [1, 3], [2, 5], [1, 6], [3, 10]], [200, 1200]);
          return {
            enunciado: enunTotal(c),
            datos: [D_X1, D_DE_QUE, D_FRAC],
            dibujo: tanque(capasTotal(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
            pasos: [
              { tipo: 'pide', texto: 'Piden x, los litros del inicio.' },
              { tipo: 'datos', texto: `Las dos fracciones, ${fTxt(c.f1)} y ${fTxt(c.f2)}, son del agua del inicio. Quedan ${f0(c.R)} L.` },
              { tipo: 'regla', texto: 'Como las dos son de x, se restan juntas de x: lo que queda es x menos las dos partes.' },
              { tipo: 'cuentas', texto: 'Resto las dos fracciones de 1 y despejo x.', ecuacion: [X, ` · (1 − ${fTxt(c.f1)} − ${fTxt(c.f2)}) = ${f0(c.R)}  ⇒  `, X, ' = ', F(f0(c.x))] },
              { tipo: 'sentido', texto: `Compruebo: ${fTxt(c.f1)} de ${f0(c.x)} es ${f0(c.x * c.f1[0] / c.f1[1])} y ${fTxt(c.f2)} es ${f0(c.x * c.f2[0] / c.f2[1])}; quedan ${f0(c.R)} L.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.x)} L`)],
          };
        }
        const c = casoLitros(r, [[1, 4], [1, 3], [1, 5], [1, 6], [2, 7]], [120, 1200]);
        return {
          enunciado: enunLitros(c),
          datos: [D_X1, D_DE_QUE, D_FRAC],
          dibujo: tanque(capasLitros(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
          pasos: [
            { tipo: 'pide', texto: 'Piden x, los litros del inicio.' },
            { tipo: 'datos', texto: `De x se fueron ${fTxt(c.f1)} y ${f0(c.k)} L, y quedó ${fTxt(c.fq)} de x.` },
            { tipo: 'regla', texto: 'Escribo lo que queda de dos maneras: x menos lo que se usó, y la fracción que dice el enunciado.' },
            { tipo: 'cuentas', texto: 'Junto las x a un lado.', ecuacion: [X, ` − ${fTxt(c.f1)} · `, X, ` − ${f0(c.k)} = ${fTxt(c.fq)} · `, X, '  ⇒  ', X, ' = ', F(f0(c.x))] },
            { tipo: 'sentido', texto: `Compruebo: ${f0(c.x)} − ${f0(c.x * c.f1[0] / c.f1[1])} − ${f0(c.k)} = ${f0(c.x * c.fq[0] / c.fq[1])}, que es ${fTxt(c.fq)} de ${f0(c.x)}.` },
          ],
          respuesta: [X, ' = ', F(`${f0(c.x)} L`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 dos fracciones, la segunda de lo que queda · 1 las dos del inicio · 2 una
    // fracción y unos litros. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Pregunta de qué es cada fracción antes de plantear.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoResto(r, [[1, 4], [2, 3], [1, 5], [3, 5], [2, 7], [3, 8]], [150, 1500]), opcionesResto);
          return {
            pregunta: enunResto(c), datos: [D_X1, D_DEJA, D_DE_QUE],
            dibujo: tanque(capasResto(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
            opciones: ops,
            solucion: { texto: `Cada día deja una parte de lo que había justo antes; el martes no se toma del inicio.`, ecuacion: ecResto(c, F(f0(c.x))) },
          };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoTotal(r, [[1, 2], [1, 3], [2, 7], [3, 8], [1, 8], [2, 5]], [150, 1500]), opcionesTotal);
          return {
            pregunta: enunTotal(c), datos: [D_X1, D_DE_QUE, D_FRAC],
            dibujo: tanque(capasTotal(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
            opciones: ops,
            solucion: { texto: 'Las dos fracciones son del agua del inicio: se restan juntas de x.', ecuacion: [X, ` · (1 − ${fTxt(c.f1)} − ${fTxt(c.f2)}) = ${f0(c.R)}  ⇒  `, X, ' = ', F(f0(c.x))] },
          };
        }
        const { c, ops } = conOpciones(() => casoLitros(r, [[1, 2], [2, 5], [1, 8], [3, 10], [1, 9]], [120, 1500]), opcionesLitros);
        return {
          pregunta: enunLitros(c), datos: [D_X1, D_DE_QUE, D_FRAC],
          dibujo: tanque(capasLitros(c), { meta: '¿Cuántos litros había?', nota: ESCALA }),
          opciones: ops,
          solucion: { texto: `Lo que queda se escribe de dos maneras: x menos lo usado, y ${fTxt(c.fq)} de x.`, ecuacion: [X, ` − ${fTxt(c.f1)} · `, X, ` − ${f0(c.k)} = ${fTxt(c.fq)} · `, X, '  ⇒  ', X, ' = ', F(f0(c.x))] },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La fracción de lo que queda» ----------
  // Comprobados al cargar (tras, trasTotal) y aparte en scratchpad e10/rm/ej1.py, con fracciones exactas:
  // 1 → 600 · 2 → 300 · 3 → 350 · 4 → 750 · 5 → 100 · 6 → 480 · 7 → 500 · 8 → 800 · 9 → 360 · 10 → 3/10 ·
  // 11 → 420 (A) · 12 → 480 (B) · 13 → 540 (C) · 14 → 600 (D) · 15 → 390 (E).
  if (tras(600, [[1, 3]]) !== 400 || tras(900, [[1, 3], [1, 2]]) !== 300 || trasTotal(840, [[1, 4], [1, 3]]) !== 350 || tras(1200, [[3, 8]]) !== 750
    || (600 - tras(600, [[1, 2]])) !== 300 || tras(480, [[1, 4], [2, 3]]) !== 120 || trasTotal(500, [[1, 5], [3, 10]]) !== 250
    || tras(800, [[1, 2], [1, 2], [1, 2]]) !== 100 || 360 - 120 - 60 !== 180 || tras(420, [[2, 7], [3, 5]]) !== 120
    || 480 / 3 + 200 !== 480 * 3 / 4 || Math.abs(tras(540, [[1, 3], [1, 3], [1, 3]]) - 160) > 1e-9 || tras(600, [[3, 8], [1, 5]]) - 46 !== 254
    || Math.abs(390 * 3 / 4 * 4 / 3 - 390) > 1e-9 || Math.abs(360 - 90 + 120 - 390) > 1e-9) throw new Error('ejemplos de la idea 1');
  const tq = (capas, o = {}) => tanque(capas, Object.assign({ nota: ESCALA }, o));
  const EJEMPLOS_FRA = [
    ejemplo({ nivel: 1, titulo: 'Un tercio del tanque', caso: 'uno|1/3|400',
      enunciado: 'Del tanque de una posta se usó 1/3 del agua y quedaron 400 litros. ¿Cuántos litros había?',
      datos: [D_X1, D_DEJA], figura: tq([{ f: 0.6, papel: 'dato', t: 'Quedan 400 L' }, { f: 0.36, usada: true, t: 'Se usó 1/3 del agua' }]),
      solucion: [{ texto: 'Usar 1/3 deja 2/3 de x, y esos 2/3 son los 400 L.', ecuacion: [X, ' · ', fr(2, 3), ' = 400  ⇒  ', X, ' = 400 ÷ 2 × 3 = ', F('600')] }],
      respuesta: [X, ' = ', F('600 L')] }),
    ejemplo({ nivel: 1, titulo: 'La mitad de lo que queda', caso: 'adelante|900|1/3|1/2',
      enunciado: 'Una cisterna tenía 900 litros. El lunes se usó 1/3 del agua y el martes, 1/2 de lo que quedaba. ¿Cuántos litros quedan?',
      datos: [D_DEJA, D_DE_QUE], figura: tq([{ f: 0.34, t: '? L' }, { f: 0.3, usada: true, t: 'Martes: 1/2 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 1/3 de 900' }]),
      solucion: [{ texto: 'El lunes se usan 300 L y quedan 600; el martes se usa la mitad de esos 600.', ecuacion: ['900 − 300 = 600', SEP, '600 − 300 = ', F('300')] }],
      respuesta: [F('300 L')] }),
    ejemplo({ nivel: 1, titulo: 'Las dos del inicio', caso: 'adelante-total|840|1/4|1/3',
      enunciado: 'Un tanque tenía 840 litros. El lunes se usó 1/4 del agua del inicio y el martes, 1/3 del agua del inicio. ¿Cuántos litros quedan?',
      datos: [D_DE_QUE, D_FRAC], figura: tq([{ f: 0.34, t: '? L' }, { f: 0.3, usada: true, t: 'Martes: 1/3 de 840' }, { f: 0.3, usada: true, t: 'Lunes: 1/4 de 840' }]),
      solucion: [{ texto: 'Las dos fracciones son de los 840 L: se usaron 210 y 280.', ecuacion: ['840 − 210 − 280 = ', F('350')] }],
      respuesta: [F('350 L')] }),
    ejemplo({ nivel: 1, titulo: 'Tres octavos', caso: 'adelante|1200|3/8',
      enunciado: 'El reservorio de un riego tenía 1200 m³ de agua y se usaron 3/8 de ella. ¿Cuántos m³ quedan?',
      datos: [D_DEJA, D_FRAC], figura: tq([{ f: 0.6, t: '? m³' }, { f: 0.36, usada: true, t: 'Se usaron 3/8' }]),
      solucion: [{ texto: 'Usar 3/8 deja 5/8 de los 1200 m³.', ecuacion: ['1200 ÷ 8 × 5 = ', F('750')] }],
      respuesta: [F('750 m³')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que se usó el martes', caso: 'martes|600|1/2|1/3',
      enunciado: 'Un tanque tenía 600 litros. El lunes se usó 1/2 del agua y el martes, 1/3 de lo que quedaba. ¿Cuántos litros se usaron el martes?',
      datos: [D_DE_QUE, D_FRAC], figura: tq([{ f: 0.34, t: 'Queda el resto' }, { f: 0.3, usada: true, t: 'Martes: 1/3 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 1/2 de 600' }]),
      solucion: [{ texto: 'Después del lunes quedan 300 L, y el martes se usa un tercio de esos 300, no de los 600.', ecuacion: ['300 ÷ 3 = ', F('100')] }],
      respuesta: [F('100 L')] }),
    ejemplo({ nivel: 2, titulo: 'Hacia atrás', caso: 'resto|1/4|2/3|120',
      enunciado: 'El lunes se usó 1/4 del agua de un tanque y el martes, 2/3 de lo que quedaba. Quedaron 120 litros. ¿Cuántos litros había?',
      datos: [D_X1, D_DEJA, D_DE_QUE], figura: tq([{ f: 0.34, papel: 'dato', t: 'Quedan 120 L' }, { f: 0.3, usada: true, t: 'Martes: 2/3 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 1/4 del agua' }]),
      solucion: [{ texto: 'El lunes deja 3/4 de x; el martes deja 1/3 de lo que quedó.', ecuacion: [X, ' · ', fr(3, 4), ' · ', fr(1, 3), ' = 120'] },
        { texto: 'Los dos pasos juntos dejan 1/4 de x, así que x es 4 veces 120.', ecuacion: [X, ' = 120 × 4 = ', F('480')] }],
      respuesta: [X, ' = ', F('480 L')] }),
    ejemplo({ nivel: 2, titulo: 'Dos fracciones del inicio', caso: 'total|1/5|3/10|250',
      enunciado: 'De un tanque se usó 1/5 del agua del inicio y después, 3/10 del agua del inicio. Quedaron 250 litros. ¿Cuántos litros había?',
      datos: [D_X1, D_DE_QUE, D_FRAC], figura: tq([{ f: 0.34, papel: 'dato', t: 'Quedan 250 L' }, { f: 0.3, usada: true, t: '3/10 del inicio' }, { f: 0.3, usada: true, t: '1/5 del inicio' }]),
      solucion: [{ texto: 'Las dos son de x: juntas suman 1/5 + 3/10 = 1/2 de x, y queda la otra mitad.', ecuacion: [X, ' · (1 − ', fr(1, 2), ') = 250  ⇒  ', X, ' = ', F('500')] }],
      respuesta: [X, ' = ', F('500 L')] }),
    ejemplo({ nivel: 2, titulo: 'Tres mitades seguidas', caso: 'tres|1/2|100',
      enunciado: 'Cada día se usa la mitad del agua que queda en un bidón. Después de tres días quedan 100 litros. ¿Cuántos litros había al inicio?',
      datos: [D_X1, D_DEJA], figura: tq([{ f: 1 / 8, papel: 'dato', t: 'Quedan 100 L' }, { f: 1 / 8, usada: true, t: 'Día 3: la mitad' }, { f: 1 / 4, usada: true, t: 'Día 2: la mitad' }, { f: 1 / 2, usada: true, t: 'Día 1: la mitad' }]),
      solucion: [{ texto: 'Cada día deja la mitad de lo que había ese día: tres veces 1/2.', ecuacion: [X, ' · ', fr(1, 2), ' · ', fr(1, 2), ' · ', fr(1, 2), ' = 100'] },
        { texto: 'Los tres días juntos dejan 1/8 de x.', ecuacion: [X, ' = 100 × 8 = ', F('800')] }],
      respuesta: [X, ' = ', F('800 L')] }),
    ejemplo({ nivel: 2, titulo: 'Una fracción y unos litros', caso: 'litros|1/3|1/2|60',
      enunciado: 'De un tanque se usó 1/3 del agua y después, 60 litros. Quedó la mitad del agua del inicio. ¿Cuántos litros había?',
      datos: [D_X1, D_DE_QUE, D_FRAC], figura: tq([{ f: 0.4, papel: 'dato', t: 'Queda 1/2 del inicio' }, { f: 0.2, usada: true, t: 'Después: 60 L' }, { f: 0.34, usada: true, t: 'Primero: 1/3 del agua' }]),
      solucion: [{ texto: 'Lo que queda se escribe de dos maneras: x menos lo usado, y la mitad de x.', ecuacion: [X, ' − ', fr(1, 3), X, ' − 60 = ', fr(1, 2), X] },
        { texto: 'Junto las x: x − 1/3 de x − 1/2 de x es 1/6 de x, y eso son los 60 L.', ecuacion: [fr(1, 6), X, ' = 60  ⇒  ', X, ' = ', F('360')] }],
      respuesta: [X, ' = ', F('360 L')] }),
    ejemplo({ nivel: 2, titulo: 'Qué parte queda', caso: 'parte|2/5|1/2',
      enunciado: 'El lunes se usa 2/5 del agua de un tanque y el martes, 1/2 de lo que queda. ¿Qué parte del agua del inicio queda?',
      datos: [D_DEJA, D_DE_QUE], figura: tq([{ f: 0.34, t: '? del inicio' }, { f: 0.3, usada: true, t: 'Martes: 1/2 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 2/5 del agua' }]),
      solucion: [{ texto: 'El lunes deja 3/5 del agua; el martes deja la mitad de esos 3/5.', ecuacion: [fr(3, 5), ' · ', fr(1, 2), ' = ', { frac: [F('3'), F('10')] }] }],
      respuesta: [{ frac: [F('3'), F('10')] }, ' del agua'] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, B, C, D, E.
    ejemplo({ nivel: 3, titulo: 'El reservorio del riego', caso: 'resto|2/7|3/5|120',
      enunciado: 'De un reservorio, el lunes se usaron 2/7 del agua y el martes, 3/5 de lo que quedaba. Quedaron 120 m³. ¿Cuántos m³ había al inicio?',
      datos: [D_X1, D_DEJA, D_DE_QUE], figura: tq([{ f: 0.34, papel: 'dato', t: 'Quedan 120 m³' }, { f: 0.3, usada: true, t: 'Martes: 3/5 del resto' }, { f: 0.3, usada: true, t: 'Lunes: 2/7 del agua' }]),
      alternativas: ['420 m³', '1050 m³', '300 m³', '168 m³', '700 m³'], correcta: '420 m³',
      solucion: [{ texto: 'El lunes deja 5/7 de x; el martes deja 2/5 de lo que quedó.', ecuacion: [X, ' · ', fr(5, 7), ' · ', fr(2, 5), ' = 120  ⇒  ', fr(2, 7), X, ' = 120'] },
        { texto: 'Un séptimo de x es 60, y x es 7 veces 60.', ecuacion: [X, ' = 60 × 7 = ', F('420')] }],
      explica: '1050 m³ toma el 3/5 del inicio; 300 m³ deshace solo el martes y 168 m³, solo el lunes; 700 m³ multiplica lo usado (2/7 · 3/5) en vez de lo que queda.',
      respuesta: [X, ' = ', F('420 m³')] }),
    ejemplo({ nivel: 3, titulo: 'De un tercio a tres cuartos', caso: 'llenar|1/3|3/4|200',
      enunciado: 'Un tanque tenía agua hasta 1/3 de lo que le cabe. Se le echaron 200 litros y quedó lleno hasta 3/4. ¿Cuántos litros le caben?',
      datos: ['x: los litros que le caben al tanque lleno.', D_FRAC], figura: tanque([{ f: 1 / 3, papel: 'dato' }, { f: 5 / 12, papel: 'factor' }], { meta: 'Se echan 200 L', marcas: [{ f: 1 / 3, t: '1/3: antes', papel: 'dato' }, { f: 3 / 4, t: '3/4: después', papel: 'factor' }] }),
      alternativas: ['600 L', '480 L', '800 L', '150 L'], correcta: '480 L',
      solucion: [{ texto: 'Los 200 L llenan lo que hay entre 1/3 y 3/4 del tanque.', ecuacion: [fr(3, 4), X, ' − ', fr(1, 3), X, ' = 200  ⇒  ', fr(5, 12), X, ' = 200'] },
        { texto: 'Un doceavo es 40 L, y el tanque lleno son 12 de esos.', ecuacion: [X, ' = 40 × 12 = ', F('480')] }],
      explica: '600 L toma los 200 L como 1/3 del tanque; 800 L, como 1/4; y 150 L multiplica 200 por 3/4 en vez de dividir.',
      respuesta: [X, ' = ', F('480 L')] }),
    ejemplo({ nivel: 3, titulo: 'Tres días de un tercio', caso: 'tres|1/3|160',
      enunciado: 'Cada día se usó 1/3 del agua que quedaba en un tanque, tres días seguidos. Quedaron 160 litros. ¿Cuántos litros había al inicio?',
      datos: [D_X1, D_DEJA, D_DE_QUE], figura: tq([{ f: 0.25, papel: 'dato', t: 'Quedan 160 L' }, { f: 0.22, usada: true, t: 'Día 3: 1/3' }, { f: 0.22, usada: true, t: 'Día 2: 1/3' }, { f: 0.22, usada: true, t: 'Día 1: 1/3' }]),
      alternativas: ['360 L', '240 L', '540 L', '480 L', 'No se puede: se usó todo'], correcta: '540 L',
      solucion: [{ texto: 'Cada día deja 2/3 de lo que había ese día.', ecuacion: [X, ' · ', fr(2, 3), ' · ', fr(2, 3), ' · ', fr(2, 3), ' = 160  ⇒  ', fr(8, 27), X, ' = 160'] },
        { texto: 'Un veintisieteavo de x es 20, y x es 27 veces 20.', ecuacion: [X, ' = 20 × 27 = ', F('540')] }],
      explica: '360 L deshace solo dos días y 240 L, uno; 480 L multiplica 160 por 3; «No se puede: se usó todo» suma tres tercios del inicio, pero cada tercio es de lo que quedaba.',
      respuesta: [X, ' = ', F('540 L')] }),
    ejemplo({ nivel: 3, titulo: 'Dos fracciones y unos litros', caso: 'mixto|3/8|1/5|46|254',
      enunciado: 'De una cisterna se usaron 3/8 del agua; después, 1/5 de lo que quedaba, y al final, 46 litros más. Quedaron 254 litros. ¿Cuántos litros había?',
      datos: [D_X1, D_DEJA, D_DE_QUE], figura: tq([{ f: 0.28, papel: 'dato', t: 'Quedan 254 L' }, { f: 0.18, usada: true, t: 'Al final: 46 L' }, { f: 0.24, usada: true, t: '1/5 del resto' }, { f: 0.26, usada: true, t: '3/8 del agua' }]),
      alternativas: ['508 L', '416 L', '554 L', '600 L', '300 L'], correcta: '600 L',
      solucion: [{ texto: 'Las dos fracciones dejan 5/8 y luego 4/5 de lo que quedaba: juntas dejan 1/2 de x. Después se quitan 46 L.', ecuacion: [X, ' · ', fr(5, 8), ' · ', fr(4, 5), ' − 46 = 254'] },
        { texto: 'La mitad de x es 254 + 46 = 300.', ecuacion: [fr(1, 2), X, ' = 300  ⇒  ', X, ' = ', F('600')] }],
      explica: '508 L olvida los 46 L; 416 L los resta en vez de sumarlos; 554 L los suma después de duplicar; 300 L no deshace las fracciones.',
      respuesta: [X, ' = ', F('600 L')] }),
    ejemplo({ nivel: 3, titulo: 'Sacar y volver a echar', caso: 'echar|1/4|1/3|390',
      enunciado: 'De un tanque se sacó 1/4 del agua. Después se le echó 1/3 de lo que había quedado. Ahora tiene 390 litros. ¿Cuántos litros tenía al inicio?',
      datos: [D_X1, D_DEJA, D_DE_QUE, 'Echar una fracción de lo que hay deja «1 más esa fracción»: echar 2/9 deja 11/9.'],
      figura: tq([{ f: 0.25, papel: 'factor', t: 'Se echa 1/3 del resto' }, { f: 0.5, papel: 'dato', t: 'Ahora: 390 L' }], { meta: 'Se sacó 1/4 del agua' }),
      alternativas: ['360 L', '520 L', '780 L', 'No se puede saber', '390 L'], correcta: '390 L',
      solucion: [{ texto: 'Sacar 1/4 deja 3/4 de x; echar 1/3 de eso deja 4/3 de lo que había quedado.', ecuacion: [X, ' · ', fr(3, 4), ' · ', fr(4, 3), ' = 390'] },
        { texto: '3/4 por 4/3 es 1: el tanque volvió a tener lo mismo que al inicio.', ecuacion: [X, ' = ', F('390')] }],
      explica: '360 L toma el 1/3 del agua del inicio; 520 L deshace solo lo que se sacó; 780 L trata el echar como si fuera sacar; y «No se puede saber» no ve que los dos pasos se deshacen.',
      respuesta: [X, ' = ', F('390 L')] }),
  ];
  traducir.ejemplos = EJEMPLOS_FRA;
  juntar('traducir', EJEMPLOS_FRA, ['resto|1/3|1/4|150', 'resto|1/2|1/3|240', 'resto|1/3|1/2|240']);

  // ====================================================================================================================
  // ---------- Idea 2: dos repartos del mismo grupo ----------
  // Objeto: las bancas del patio en la actuación del colegio (rm-enunciado, escena «bancas»). Cambia: cuántas bancas hay.
  // · Permanece: con 3 por banca quedan 4 de pie. · Progresa: cómo se sientan esos mismos alumnos de 4 en 4. · Se reserva:
  // plantear la igualdad sin probar (Predice, con mesas). · Debe verse: el mismo grupo, contado de dos maneras.
  // Lector en frío (1 dic): el dibujo muestra los de pie, las vacías y la que queda a medias que dice su rótulo
  // («5 por mesa: 3 de pie», «6 por mesa: 1 vacía», «última con 2»); con el número de bancas dado, las vacías y la de a
  // medias salen solas de los sentados.
  function conLoQueDice(f) {
    const t = String((f.rotulo && f.rotulo.t) || f.rotulo || ''), m = re => { const k = t.match(re); return k ? +k[1] : 0; };
    const extra = { pie: m(/(\d+) de pie/) };
    if (f.bancas === '?') Object.assign(extra, { vacias: m(/(\d+) vacías?/), media: m(/última con (\d+)/) });
    for (const k of Object.keys(extra)) if (!extra[k] || f[k] !== undefined) delete extra[k];
    return Object.assign({}, f, extra);
  }
  const bancasFig = (filas, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'bancas', filas: filas.map(conLoQueDice) }, o), estado: {} });
  const plural = (k, uno, varios) => `${f0(k)} ${k === 1 ? uno : varios}`;
  // Cómo se sientan P personas de k en k en n bancas: llenas, la que queda a medias, vacías y de pie.
  function sentar(P, k, nb) {
    const sentados = Math.min(P, k * nb), dePie = P - sentados, usadas = Math.ceil(sentados / k);
    return { sentados, dePie, usadas, vacias: nb - usadas, ultima: sentados % k };
  }
  const textoReparto = (k, cosa, r) => (r.dePie ? `${k} por ${cosa}: ${f0(r.dePie)} de pie`
    : r.ultima ? `${k} por ${cosa}: la última con ${r.ultima}` + (r.vacias ? `, ${r.vacias} ${r.vacias === 1 ? 'vacía' : 'vacías'}` : '')
      : r.vacias ? `${k} por ${cosa}: ${plural(r.vacias, 'vacía', 'vacías')}` : `${k} por ${cosa}: todas llenas`);
  function dibujoJ2(v) {
    const P = 3 * v.x + 4, r2 = sentar(P, 4, v.x);
    return { datos: { escena: 'bancas', meta: 'Los mismos alumnos, dos repartos', filas: [
      { rotulo: '3 por banca: 4 de pie', bancas: v.x, por: 3, sentados: 3 * v.x },
      { rotulo: { t: textoReparto(4, 'banca', r2), papel: 'factor' }, bancas: v.x, por: 4, sentados: r2.sentados, papel: 'factor' }].map(conLoQueDice) }, estado: {} };
  }
  const D_X2 = 'x: cuántas bancas hay.';
  const xDe = cosas => `x: cuántas ${cosas} hay.`;
  const D_TOT = 'Con k por banca en x bancas llenas se sientan k · x personas.';
  const D_VAC = 'Si sobran bancas vacías, las que se usan son x menos las vacías.';
  const D_PIE = 'Las personas que quedan de pie se suman a las sentadas.';
  const LUGAR2 = [
    { lugar: 'el patio', cosa: 'banca', cosas: 'bancas', gente: 'alumnos' },
    { lugar: 'el comedor', cosa: 'mesa', cosas: 'mesas', gente: 'alumnos' },
    { lugar: 'un aula', cosa: 'carpeta', cosas: 'carpetas', gente: 'alumnos' },
    { lugar: 'un coliseo', cosa: 'banca', cosas: 'bancas', gente: 'personas' },
    { lugar: 'una feria', cosa: 'mesa', cosas: 'mesas', gente: 'visitantes' },
  ];
  // Un caso: a por cosa y s de pie; b por cosa y v vacías (tipo 0 y 1) o la última con c (tipo 2).
  function casoReparto(r, o) {
    for (let i = 0; i < 800; i++) {
      const a = r.ent(o.a[0], o.a[1]), b = a + r.ent(1, o.dif || 2), s = r.ent(1, o.s || 9), v = r.ent(1, 3);
      const c = o.ultima ? r.ent(1, b - 1) : 0;
      // a·x + s = b·(x − u) + c, con u = v (sin banca a medias) o v + 1   ⇒   x = (s + b·u − c) / (b − a)
      const u = c ? v + 1 : v, x = (s + b * u - c) / (b - a);
      if (!entero(x) || x < 5 || x > (o.max || 24) || (o.ultima && x - v < 2)) continue;
      const P = a * x + s, L = r.elegir(LUGAR2);
      if (usado('dos-repartos', `${a}|${s}|${b}|${v}|${c}`)) continue;
      return { a, b, s, v, c, x, P, L };
    }
    throw new Error('casoReparto');
  }
  const enunReparto = (c, pide) => `En ${c.L.lugar}, si se sientan ${c.a} ${c.L.gente} por ${c.L.cosa}, quedan ${c.s} de pie. Si se sientan ${c.b} por ${c.L.cosa}, ${c.c ? `${c.v === 1 ? 'sobra 1' : `sobran ${c.v}`} ${c.v === 1 ? c.L.cosa : c.L.cosas} vacía${c.v === 1 ? '' : 's'} y la última ocupada queda con ${c.c}` : `${c.v === 1 ? 'sobra 1' : `sobran ${c.v}`} ${c.v === 1 ? c.L.cosa : c.L.cosas} vacía${c.v === 1 ? '' : 's'}`}. ${pide === 'x' ? `¿Cuántas ${c.L.cosas} hay?` : `¿Cuántos ${c.L.gente} hay?`}`;
  const ecReparto = (c, cierre) => [`${c.a}`, X, ` + ${c.s} = ${c.b}(`, X, ` − ${c.c ? c.v + 1 : c.v})${c.c ? ` + ${c.c}` : ''}  ⇒  `].concat(cierre);
  const figReparto = c => bancasFig([{ rotulo: `${c.a} por ${c.L.cosa}: ${c.s} de pie`, bancas: '?', por: c.a },
    { rotulo: { t: `${c.b} por ${c.L.cosa}: ${plural(c.v, 'vacía', 'vacías')}${c.c ? `, última con ${c.c}` : ''}`, papel: 'factor' }, bancas: '?', por: c.b, papel: 'factor' }], { meta: `¿Cuántas ${c.L.cosas}?` });
  function opcionesBancas(c) {
    const usadas = c.c ? c.v + 1 : c.v;
    return opcionesNum(c.x, [
      { id: 'sinVacias', valor: (c.s - c.c) / (c.b - c.a), error: 'RMP202', siFuera: `Igualar los dos repartos es la idea, pero en el segundo no se usan todas las ${c.L.cosas}: sobran ${c.v}, así que se multiplica por x − ${usadas}.` },
      { id: 'vaciaPersona', valor: (c.s + usadas - c.c) / (c.b - c.a), error: 'RMP203', siFuera: `Es cierto que las vacías cuentan, pero cada ${c.L.cosa} vacía deja sin sentar a ${c.b} ${c.L.gente}, no a uno.` },
      { id: 'personas', valor: c.P, error: 'RMP204', siFuera: `Planteaste bien y ${f0(c.P)} son los ${c.L.gente}, pero la pregunta es cuántas ${c.L.cosas} hay.` },
      { id: 'suma', valor: (c.s + c.b * usadas - c.c) / (c.b + c.a), error: 'RMP202', siFuera: 'Juntar las x a un lado es la idea, pero al pasarlas se resta: queda la diferencia de los dos repartos, no su suma.' },
    ]);
  }
  function opcionesPersonas(c) {
    const usadas = c.c ? c.v + 1 : c.v;
    return opcionesNum(c.P, [
      { id: 'cosas', valor: c.x, error: 'RMP204', siFuera: `Hallaste bien x = ${f0(c.x)}, pero son las ${c.L.cosas}; faltan los ${c.L.gente}: ${c.a} por ${c.L.cosa} y ${c.s} de pie.` },
      { id: 'sinPie', valor: c.a * c.x, error: 'RMP215', siFuera: `Bien con x = ${f0(c.x)}, pero ${c.a} · ${f0(c.x)} son solo los sentados: faltan los ${c.s} de pie.` },
      { id: 'llenas', valor: c.b * c.x, error: 'RMP202', siFuera: `Usar el segundo reparto está bien, pero no todas las ${c.L.cosas} se llenan: sobran ${c.v}.` },
      { id: 'sinVacias', valor: c.a * ((c.s - c.c) / (c.b - c.a)) + c.s, error: 'RMP202', siFuera: `Contar los dos repartos es la idea, pero olvidaste las ${c.L.cosas} vacías: se usan x − ${usadas}.` },
    ]);
  }
  const repartos = {
    id: 'dos-repartos',
    titulo: 'Dos repartos del mismo grupo',
    pregunta: '¿Cuántos son si se reparten de dos maneras?',
    temas: ['Repartos con sobrantes'],
    pieza: PZ,
    aprendizaje: 'Si el mismo grupo se reparte de dos maneras, el total se escribe de las dos y se iguala; lo que sobra lo ajusta.',
    actividad: 'Cambiar cuántas bancas hay y ver cómo se sientan los mismos alumnos.',
    // Lee: la actuación, x, los dos repartos. No da la igualdad (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La actuación del colegio', texto: 'Para la actuación, los alumnos se sientan en las bancas del patio. Si se sientan 3 por banca, quedan 4 de pie. Nadie sabe todavía cuántas bancas hay.',
          pieza: PZ, dibujo: bancasFig([{ rotulo: '3 por banca: 4 de pie', bancas: '?', por: 3 }]) },
        { titulo: 'Dos maneras de contar', texto: ['Con ', X, ' bancas, se puede contar a los alumnos sentados de 3 en 3 o de 4 en 4. Los alumnos son los mismos: solo cambia cómo se sientan.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el número de bancas. Arriba, los alumnos se sientan de 3 en 3; abajo, esos mismos alumnos se sientan de 4 en 4. Mira cuántas bancas quedan vacías.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Con 3 alumnos por banca, 4 quedan de pie. Esos mismos alumnos se sientan después de 4 en 4.',
      mision: {
        texto: 'Haz que, de 4 en 4, las bancas usadas queden llenas y sobren 2 vacías.',
        logrado: v => { const r2 = sentar(3 * v.x + 4, 4, v.x); return r2.dePie === 0 && r2.ultima === 0 && r2.vacias === 2; },
        bien: ['Hay 12 bancas y 40 alumnos: de 4 en 4 llenan 10 bancas.'],
      },
      voz: 'Los alumnos no cambian; cambia cómo se sientan.',
      leyenda: [
        { s: X, t: 'cuántas bancas hay' },
        { s: '3 y 4', t: 'alumnos por banca en cada reparto' },
      ],
      controles: [{ id: 'x', etiqueta: 'Bancas', min: 6, max: 14, paso: 1, inicio: 7, decimales: 0, color: 'c-f' }],
      dibujo: v => dibujoJ2(v),
      lectura: v => [X, ` = ${v.x}: son ${3 * v.x + 4} alumnos; de 4 en 4 usan ${sentar(3 * v.x + 4, 4, v.x).usadas} bancas`],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un taller, si se sientan 5 por mesa, quedan 3 personas de pie. Si se sientan 6 por mesa, sobra una mesa vacía. ¿Cuántas mesas hay?',
      datos: ['Cada mesa llena del primer reparto sienta 5 personas.', 'Cada mesa llena del segundo reparto sienta 6 personas.'],
      voz: 'Las personas son las mismas en los dos repartos.',
      opciones: [
        { id: 'sinVacia', texto: '3 mesas', error: 'RMP202', siFuera: 'Es cierto que cada mesa sienta una persona más, pero en el segundo reparto sobra una mesa: también hay que sentar a las 6 que ella dejaría.' },
        { id: 'vaciaUna', texto: '4 mesas', error: 'RMP203', siFuera: 'Sumar la mesa vacía es la idea, pero una mesa vacía deja sin sentar a 6 personas, no a una.' },
        { id: 'c', texto: '9 mesas', correcta: true },
        { id: 'personas', texto: '48 mesas', error: 'RMP204', siFuera: '48 son las personas del taller, no las mesas. Las mesas son las que reparten a esas 48.' },
      ],
      dibujo: bancasFig([{ rotulo: '5 por mesa: 3 de pie', bancas: '?', por: 5 }, { rotulo: { t: '6 por mesa: 1 vacía', papel: 'factor' }, bancas: '?', por: 6, papel: 'factor' }], { meta: '¿Cuántas mesas hay?' }),
      revelar: bancasFig([{ rotulo: '5 por mesa: 3 de pie', bancas: 9, por: 5, sentados: 45 }, { rotulo: { t: '6 por mesa: 1 vacía', papel: 'factor' }, bancas: 9, por: 6, sentados: 48, papel: 'factor' }], { meta: '¿Cuántas mesas hay?', nota: [{ t: 'Hay 9 mesas y 48 personas', papel: 'seguro' }] }),
      coincide: 'Coincide: con 9 mesas, 5 · 9 + 3 = 48 personas, y 48 llenan 8 mesas de 6: sobra una.',
      noCoincide: 'Revisemos: las personas son las mismas; se cuentan con cada reparto y se igualan.',
    },
    mira: {
      haz: ['Sienta de 6 en 6', 'Iguala las dos cuentas', 'Comprueba con 9 mesas'],
      pieza: PZ,
      datos: { escena: 'bancas', meta: 'Las mismas personas', filas: [
        { rotulo: '5 por mesa: 3 de pie', bancas: 9, por: 5, sentados: 45, pie: 3 },
        { rotulo: { t: '6 por mesa: 1 vacía', papel: 'factor' }, bancas: 9, por: 6, sentados: 48, papel: 'factor', desde: 1 }],
        nota: [{ t: 'Hay 9 mesas y 48 personas', papel: 'seguro', desde: 3 }] },
      voz: 'Un mismo grupo, dos cuentas, una igualdad.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con x mesas y 5 por mesa, se sientan 5 · x personas, y quedan 3 de pie.', ecuacion: ['personas = 5', X, ' + 3'] },
        { estado: { corte: 1 }, texto: 'Con 6 por mesa, sobra una mesa vacía: se llenan x − 1 mesas, y nadie queda de pie.', ecuacion: ['personas = 6(', X, ' − 1)'] },
        { estado: { corte: 2 }, texto: 'Son las mismas personas, así que las dos cuentas son iguales.', ecuacion: ['5', X, ' + 3 = 6', X, ' − 6  ⇒  ', X, ' = ', F('9')] },
        { estado: { corte: 3 }, texto: 'Se comprueba: 5 · 9 + 3 = 48 personas, y 48 llenan 8 mesas de 6. Sobra una de las 9.', ecuacion: ['5 · 9 + 3 = 48 = 6 · 8'] },
      ],
    },
    regla: {
      texto: 'Si el mismo grupo se reparte de dos maneras, se escribe el total con cada reparto y se igualan. Las personas de pie se suman a las sentadas; las bancas vacías se restan de x antes de multiplicar, y una banca a medias suma solo los que tiene.',
      ecuacion: [{ llave: ['5', X, ' + 3'], nota: 'primer reparto' }, ' = ', { llave: ['6(', X, ' − 1)'], nota: 'segundo reparto' }],
      condicion: 'x es un número entero de mesas, y en el segundo reparto las x − 1 mesas que se usan quedan llenas. Si el enunciado dice que una queda a medias, esa suma solo los que tiene.',
      voz: 'Cuenta el mismo grupo de dos maneras.',
    },
    // En el mundo (4k). Verificado con búsqueda web el 1 dic (sin abrir las páginas): la tabla de Venus del Códice de
    // Dresde junta 5 ciclos de 584 días con 8 años de 365 (2920 días) (G. Aldana, UC Santa Barbara, 2016; encyclopedia.com,
    // «Maya Numeration, Computation, and Calendrical Astronomy»). El ciclo de Metón (235 lunaciones en 19 años) es un
    // valor de libro. Usa la regla: el mismo tiempo contado de dos maneras se iguala. Sin 9, 48, 5 ni 6 (Predice).
    mundo: {
      hecho: 'Los mayas contaron un mismo tiempo con Venus',
      parrafos: [
        'Los mayas seguían a Venus, el lucero que se ve al amanecer o al atardecer. En el Códice de Dresde anotaron que Venus vuelve a su mismo lugar en el cielo cada 584 días, más o menos.',
        ['Contaron el mismo tiempo de dos maneras, con vueltas de Venus y con años de 365 días, hasta que las dos cuentas dieron lo mismo:',
          { linea: ['5 × 584 = 2920 = 8 × 365'] },
          'Por eso Venus repite sus apariciones en las mismas fechas del año cada ocho años, y sus astrónomos podían anunciarlas.'],
      ],
      pregunta: {
        texto: 'La Luna repite sus fases cada 29,5 días, más o menos. ¿Cuántas lunas llenas caben en 19 años de 365,25 días?',
        opciones: [
          { id: 'c', texto: 'Unas 235', correcta: true },
          { id: 'doce', texto: 'Unas 228: doce por año', error: 'RMP-LUNA-12', siFuera: 'Es cierto que el calendario tiene doce meses, pero un año tiene un poco más de doce lunas: 365,25 ÷ 29,5 ≈ 12,4.' },
          { id: 'trece', texto: 'Unas 247: trece por año', error: 'RMP-LUNA-13', siFuera: 'Contar lunas por año es la idea, pero en un año no caben trece: trece lunas son 383,5 días, más que un año.' },
        ],
        porque: 'Los 19 años son 19 × 365,25 = 6939,75 días. Contados en lunas de 29,5 días son unas 235: por eso la Luna llena vuelve a la misma fecha cada 19 años.',
      },
      fuente: 'Tabla de Venus del Códice de Dresde (G. Aldana, UC Santa Barbara, 2016; encyclopedia.com). Ciclo de Metón: 235 lunas en 19 años.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const c = casoReparto(r, tipo === 2 ? { a: [4, 7], ultima: true, s: 8 } : { a: [2, 5], s: 8 });
        const usadas = c.c ? c.v + 1 : c.v;
        const pide = tipo === 1 ? 'P' : 'x';
        return {
          enunciado: enunReparto(c, pide),
          datos: [xDe(c.L.cosas), D_TOT, D_VAC, D_PIE],
          dibujo: figReparto(c),
          pasos: [
            { tipo: 'pide', texto: pide === 'x' ? `Piden cuántas ${c.L.cosas} hay: x.` : `Piden cuántos ${c.L.gente} hay. Primero hallo x, las ${c.L.cosas}.` },
            { tipo: 'datos', texto: `Primer reparto: ${c.a} por ${c.L.cosa} en las x ${c.L.cosas}, y ${c.s} de pie. Segundo: ${c.b} por ${c.L.cosa}, ${c.c ? `con ${c.v} ${c.v === 1 ? 'vacía' : 'vacías'} y la última con ${c.c}` : `con ${c.v} ${c.v === 1 ? 'vacía' : 'vacías'}`}.` },
            { tipo: 'regla', texto: `Son los mismos ${c.L.gente}: escribo el total con cada reparto y los igualo. En el segundo se llenan x − ${usadas} ${c.L.cosas}${c.c ? ` y la última suma ${c.c}` : ''}.` },
            { tipo: 'cuentas', texto: 'Igualo y despejo x.', ecuacion: ecReparto(c, pide === 'x' ? [X, ' = ', F(f0(c.x))] : [X, ` = ${f0(c.x)}`, SEP, `${c.a} · ${f0(c.x)} + ${c.s} = `, F(f0(c.P))]),
              dibujo: bancasFig([{ rotulo: `${c.a} por ${c.L.cosa}: ${c.s} de pie`, bancas: c.x, por: c.a, sentados: c.a * c.x },
                { rotulo: { t: `${c.b} por ${c.L.cosa}: ${plural(c.v, 'vacía', 'vacías')}${c.c ? `, última con ${c.c}` : ''}`, papel: 'factor' }, bancas: c.x, por: c.b, sentados: c.P, papel: 'factor' }],
              { meta: `¿Cuántas ${c.L.cosas}?`, nota: [{ t: `${f0(c.x)} ${c.L.cosas} y ${f0(c.P)} ${c.L.gente}`, papel: 'seguro' }] }) },
            { tipo: 'sentido', texto: `Compruebo con el segundo reparto: ${c.b} · ${f0(c.x - usadas)}${c.c ? ` + ${c.c}` : ''} = ${f0(c.P)} ${c.L.gente}, los mismos.` },
          ],
          respuesta: pide === 'x' ? [X, ' = ', F(`${f0(c.x)} ${c.L.cosas}`)] : [F(`${f0(c.P)} ${c.L.gente}`)],
        };
      },
    },
    // Ahora tú (semilla % 3): 0 cuántas bancas, con vacías · 1 cuántas personas · 2 la última a medias.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe el mismo grupo de dos maneras.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        const opc = tipo === 1 ? opcionesPersonas : opcionesBancas;
        const { c, ops } = conOpciones(() => casoReparto(r, tipo === 2 ? { a: [3, 8], ultima: true, s: 9, dif: 3 } : { a: [3, 8], s: 12, dif: 3, max: 30 }), opc);
        const usadas = c.c ? c.v + 1 : c.v;
        return {
          pregunta: enunReparto(c, tipo === 1 ? 'P' : 'x'),
          datos: [xDe(c.L.cosas), D_TOT, D_VAC, D_PIE],
          dibujo: figReparto(c),
          opciones: ops,
          solucion: { texto: `Los ${c.L.gente} son los mismos en los dos repartos; en el segundo se usan x − ${usadas} ${c.L.cosas}${c.c ? ` y la última suma ${c.c}` : ''}.`,
            ecuacion: ecReparto(c, tipo === 1 ? [X, ` = ${f0(c.x)}`, SEP, F(`${f0(c.P)} ${c.L.gente}`)] : [X, ' = ', F(f0(c.x))]) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Dos repartos del mismo grupo» ----------
  // Comprobados al cargar y aparte en scratchpad e10/rm (sympy resuelve cada igualdad):
  // 1 → 46 · 2 → 3 · 3 → 5x + 7 · 4 → 6(x − 3) · 5 → 2 · 6 → 9 · 7 → 50 · 8 → 16 · 9 → 44 · 10 → 34 ·
  // 11 → 19 (B) · 12 → 94 (C) · 13 → 30 (D) · 14 → 376 (E) · 15 → 20 (A).
  const resolverLineal = (a, s, b, k) => (k - s) / (a - b);   // a·x + s = b·x + k
  if (4 * 10 + 6 !== 46 || 12 - Math.ceil(36 / 4) !== 3 || 50 - 6 * 8 !== 2 || resolverLineal(3, 5, 4, -4) !== 9 || resolverLineal(4, 2, 5, -10) !== 12
    || resolverLineal(2, 8, 4, 0) !== 4 || resolverLineal(5, 4, 6, -4) !== 8 || resolverLineal(3, 10, 4, 2) !== 8 || resolverLineal(6, 5, 7, -14) !== 19
    || resolverLineal(8, 6, 10, -16) !== 11 || resolverLineal(5, -12, 4, 18) !== 30 || resolverLineal(9, 7, 10, -34) !== 41 || resolverLineal(7, 9, 9, -31) !== 20
    || 8 * 11 + 6 !== 94 || 9 * 41 + 7 !== 376 || 5 * 30 - 12 !== 138 || resolverLineal(8, 6, 10, -6) !== 6 || resolverLineal(9, 7, 10, -24) !== 31 || resolverLineal(7, 9, 9, -27) !== 18) throw new Error('ejemplos de la idea 2');
  const fila = (rot, nb, por, sent, papel) => Object.assign({ rotulo: papel ? { t: rot, papel } : rot, bancas: nb, por }, sent === undefined ? {} : { sentados: sent }, papel ? { papel } : {});
  const EJEMPLOS_REP = [
    ejemplo({ nivel: 1, titulo: 'Contar con los de pie', caso: 'contar|10|4|6',
      enunciado: 'En el patio hay 10 bancas. Si se sientan 4 alumnos por banca, quedan 6 de pie. ¿Cuántos alumnos hay?',
      datos: [D_TOT, D_PIE], figura: bancasFig([fila('4 por banca: 6 de pie', 10, 4, 40)], { meta: '¿Cuántos alumnos?' }),
      solucion: [{ texto: 'Los sentados son 4 por cada una de las 10 bancas, y se suman los 6 de pie.', ecuacion: ['4 · 10 + 6 = ', F('46')] }],
      respuesta: [F('46 alumnos')] }),
    ejemplo({ nivel: 1, titulo: 'Bancas que sobran', caso: 'vacias|36|12|4',
      enunciado: 'Hay 36 alumnos y 12 bancas. Si se sientan 4 por banca, ¿cuántas bancas quedan vacías?',
      datos: [D_TOT], figura: bancasFig([fila('4 por banca', 12, 4)], { meta: '36 alumnos, ¿cuántas vacías?' }),
      solucion: [{ texto: '36 alumnos de 4 en 4 llenan 9 bancas; de las 12, quedan las demás.', ecuacion: ['36 ÷ 4 = 9', SEP, '12 − 9 = ', F('3')] }],
      respuesta: [F('3 bancas')] }),
    ejemplo({ nivel: 1, titulo: 'El total con letras', caso: 'expresion|5|7',
      enunciado: 'En un aula hay x carpetas. Si se sientan 5 alumnos por carpeta, quedan 7 de pie. ¿Cómo se escribe el total de alumnos?',
      datos: [xDe('carpetas'), D_TOT, D_PIE], figura: bancasFig([fila('5 por carpeta: 7 de pie', '?', 5)], { meta: 'x carpetas' }),
      solucion: [{ texto: 'Las x carpetas sientan 5 cada una, y se suman los 7 que quedan de pie.', ecuacion: ['alumnos = ', F('5x + 7')] }],
      respuesta: [F('5x + 7')] }),
    ejemplo({ nivel: 1, titulo: 'El total con vacías', caso: 'expresion|6|v3',
      enunciado: 'En un coliseo hay x bancas. Si se sientan 6 personas por banca, sobran 3 bancas vacías. ¿Cómo se escribe el total de personas?',
      datos: [D_X2, D_TOT, D_VAC], figura: bancasFig([fila('6 por banca: 3 vacías', '?', 6, undefined, 'factor')], { meta: 'x bancas' }),
      solucion: [{ texto: 'Se usan x − 3 bancas, todas llenas con 6.', ecuacion: ['personas = ', F('6(x − 3)')] }],
      respuesta: [F('6(x − 3)')] }),
    ejemplo({ nivel: 1, titulo: 'Los que quedan de pie', caso: 'pie|50|8|6',
      enunciado: 'En el comedor hay 8 mesas y 50 alumnos. Si se sientan 6 por mesa, ¿cuántos quedan de pie?',
      datos: [D_TOT], figura: bancasFig([fila('6 por mesa', 8, 6, 48)], { meta: '50 alumnos' }),
      solucion: [{ texto: 'Las 8 mesas sientan 6 cada una; los demás quedan de pie.', ecuacion: ['50 − 6 · 8 = ', F('2')] }],
      respuesta: [F('2 alumnos')] }),
    ejemplo({ nivel: 2, titulo: 'Tres o cuatro por banca', caso: '3|5|4|1|0',
      enunciado: 'Si se sientan 3 alumnos por banca, quedan 5 de pie. Si se sientan 4 por banca, sobra 1 banca vacía. ¿Cuántas bancas hay?',
      datos: [D_X2, D_TOT, D_VAC, D_PIE], figura: bancasFig([fila('3 por banca: 5 de pie', '?', 3), fila('4 por banca: 1 vacía', '?', 4, undefined, 'factor')], { meta: '¿Cuántas bancas?' }),
      solucion: [{ texto: 'Los alumnos son los mismos: 3x + 5 con el primer reparto y 4(x − 1) con el segundo.', ecuacion: ['3', X, ' + 5 = 4(', X, ' − 1)  ⇒  ', X, ' = ', F('9')] },
        { texto: 'Compruebo: 3 · 9 + 5 = 32 alumnos, y 32 llenan 8 bancas de 4.' }],
      respuesta: [X, ' = ', F('9 bancas')] }),
    ejemplo({ nivel: 2, titulo: 'Los alumnos del aula', caso: '4|2|5|2|0',
      enunciado: 'Si se sientan 4 alumnos por carpeta, quedan 2 de pie. Si se sientan 5 por carpeta, sobran 2 carpetas vacías. ¿Cuántos alumnos hay?',
      datos: [xDe('carpetas'), D_TOT, D_VAC, D_PIE], figura: bancasFig([fila('4 por carpeta: 2 de pie', '?', 4), fila('5 por carpeta: 2 vacías', '?', 5, undefined, 'factor')], { meta: '¿Cuántos alumnos?' }),
      solucion: [{ texto: 'Primero las carpetas: igualo los dos repartos.', ecuacion: ['4', X, ' + 2 = 5(', X, ' − 2)  ⇒  ', X, ' = 12'] },
        { texto: 'Con 12 carpetas, los alumnos son 4 · 12 + 2.', ecuacion: ['4 · 12 + 2 = ', F('50')] }],
      respuesta: [F('50 alumnos')] }),
    ejemplo({ nivel: 2, titulo: 'Todos sentados', caso: '2|8|4|0|0',
      enunciado: 'Si se sientan 2 alumnos por banca, quedan 8 de pie. Si se sientan 4 por banca, todos se sientan y no sobra ninguna banca. ¿Cuántos alumnos hay?',
      datos: [D_X2, D_TOT, D_PIE], figura: bancasFig([fila('2 por banca: 8 de pie', '?', 2), fila('4 por banca: todas llenas', '?', 4, undefined, 'factor')], { meta: '¿Cuántos alumnos?' }),
      solucion: [{ texto: 'Con 4 por banca se usan todas: el total es 4x.', ecuacion: ['2', X, ' + 8 = 4', X, '  ⇒  ', X, ' = 4'] },
        { texto: 'Son 4 · 4 alumnos, y con el primer reparto también: 2 · 4 + 8.', ecuacion: ['4 · 4 = ', F('16')] }],
      respuesta: [F('16 alumnos')] }),
    ejemplo({ nivel: 2, titulo: 'La última a medias', caso: '5|4|6|1|2',
      enunciado: 'Si se sientan 5 por mesa, quedan 4 de pie. Si se sientan 6 por mesa, todas se usan, pero la última queda con 2. ¿Cuántas personas hay?',
      datos: [xDe('mesas'), D_TOT, D_PIE, 'Una mesa a medias suma solo las personas que tiene.'], figura: bancasFig([fila('5 por mesa: 4 de pie', '?', 5), fila('6 por mesa: la última con 2', '?', 6, undefined, 'factor')], { meta: '¿Cuántas personas?' }),
      solucion: [{ texto: 'En el segundo reparto, x − 1 mesas están llenas y la última tiene 2.', ecuacion: ['5', X, ' + 4 = 6(', X, ' − 1) + 2  ⇒  ', X, ' = 8'] },
        { texto: 'Las personas son 5 · 8 + 4.', ecuacion: ['5 · 8 + 4 = ', F('44')] }],
      respuesta: [F('44 personas')] }),
    ejemplo({ nivel: 2, titulo: 'De pie en los dos', caso: '3|10|4|pie2',
      enunciado: 'Si se sientan 3 por banca, quedan 10 de pie. Si se sientan 4 por banca, todavía quedan 2 de pie. ¿Cuántas personas hay?',
      datos: [D_X2, D_TOT, D_PIE], figura: bancasFig([fila('3 por banca: 10 de pie', '?', 3), fila('4 por banca: 2 de pie', '?', 4, undefined, 'factor')], { meta: '¿Cuántas personas?' }),
      solucion: [{ texto: 'En los dos repartos se usan todas las bancas y se suman los de pie.', ecuacion: ['3', X, ' + 10 = 4', X, ' + 2  ⇒  ', X, ' = 8'] },
        { texto: 'Las personas son 3 · 8 + 10.', ecuacion: ['3 · 8 + 10 = ', F('34')] }],
      respuesta: [F('34 personas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, C, D, E, A.
    ejemplo({ nivel: 3, titulo: 'Las bancas del coliseo', caso: '6|5|7|2|0',
      enunciado: 'En un coliseo, si se sientan 6 personas por banca, quedan 5 de pie. Si se sientan 7 por banca, sobran 2 bancas vacías. ¿Cuántas bancas hay?',
      datos: [D_X2, D_TOT, D_VAC, D_PIE], figura: bancasFig([fila('6 por banca: 5 de pie', '?', 6), fila('7 por banca: 2 vacías', '?', 7, undefined, 'factor')], { meta: '¿Cuántas bancas?' }),
      alternativas: ['5', '19', '7', '119'], correcta: '19',
      solucion: [{ texto: 'Las mismas personas, contadas con cada reparto; en el segundo se llenan x − 2 bancas.', ecuacion: ['6', X, ' + 5 = 7(', X, ' − 2)  ⇒  ', X, ' = ', F('19')] }],
      explica: '5 olvida las 2 bancas vacías; 7 cuenta cada banca vacía como una persona; 119 son las personas, no las bancas.',
      respuesta: [X, ' = ', F('19 bancas')] }),
    ejemplo({ nivel: 3, titulo: 'Los botes del lago', caso: '8|6|10|1|4',
      enunciado: 'En un paseo, si suben 8 personas por bote, 6 se quedan en la orilla. Si suben 10 por bote, un bote queda vacío y otro sale con 4. ¿Cuántas personas hay?',
      datos: ['x: cuántos botes hay.', 'Con k por bote en x botes llenos van k · x personas.', 'Un bote a medias suma solo las personas que lleva.'],
      alternativas: ['54', '11', '94', '30', '110'], correcta: '94',
      solucion: [{ texto: 'Con 10 por bote: uno vacío, uno con 4 y los demás, x − 2, llenos.', ecuacion: ['8', X, ' + 6 = 10(', X, ' − 2) + 4  ⇒  ', X, ' = 11'] },
        { texto: 'Las personas son 8 · 11 + 6.', ecuacion: ['8 · 11 + 6 = ', F('94')] }],
      explica: '54 olvida el bote vacío; 11 son los botes; 30 supone que con 10 todos van llenos; 110 llena los 11 botes con 10.',
      respuesta: [F('94 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Sobra o falta para la excursión', caso: 'cuota|5|12|4|18',
      enunciado: 'Para pagar una excursión, si cada alumno pone S/ 5, sobran S/ 12; si cada uno pone S/ 4, faltan S/ 18. ¿Cuántos alumnos son?',
      datos: ['x: cuántos alumnos son.', 'Lo que se junta con k soles por alumno es k · x.', 'Si sobra, el costo es lo juntado menos lo que sobra; si falta, lo juntado más lo que falta.'],
      alternativas: ['6', '138', '150', '30', '120'], correcta: '30',
      solucion: [{ texto: 'El costo es el mismo contado de dos maneras.', ecuacion: ['5', X, ' − 12 = 4', X, ' + 18  ⇒  ', X, ' = ', F('30')] },
        { texto: 'El costo es 5 · 30 − 12 = 138 soles.' }],
      explica: '6 resta lo que sobra y lo que falta en vez de sumarlos; 138 es el costo; 150 y 120 son lo que se junta con 5 y con 4 soles.',
      respuesta: [X, ' = ', F('30 alumnos')] }),
    ejemplo({ nivel: 3, titulo: 'Filas del auditorio', caso: '9|7|10|3|6',
      enunciado: 'En un auditorio, si se sientan 9 por fila, quedan 7 de pie. Si se sientan 10 por fila, quedan 3 filas vacías y la última ocupada tiene 6. ¿Cuántas personas hay?',
      datos: ['x: cuántas filas hay.', 'Con k por fila en x filas llenas se sientan k · x personas.', 'Una fila a medias suma solo las personas que tiene.'],
      alternativas: ['41', '430', '286', '410', '376'], correcta: '376',
      solucion: [{ texto: 'Con 10 por fila: 3 vacías, una con 6 y las otras x − 4 llenas.', ecuacion: ['9', X, ' + 7 = 10(', X, ' − 4) + 6  ⇒  ', X, ' = 41'] },
        { texto: 'Las personas son 9 · 41 + 7.', ecuacion: ['9 · 41 + 7 = ', F('376')] }],
      explica: '41 son las filas; 430 olvida las 6 de la última fila; 286 resta solo las 3 vacías y suma el 6 aparte; 410 llena las 41 filas con 10.',
      respuesta: [F('376 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Caramelos para los niños', caso: 'caramelos|7|9|9|4|5',
      enunciado: 'Si se dan 7 caramelos a cada niño, sobran 9. Si se dan 9 a cada uno, a tres niños no les toca nada y a otro le tocan solo 5. ¿Cuántos niños hay?',
      datos: ['x: cuántos niños hay.', 'Con k caramelos por niño, x niños reciben k · x.', 'Un niño que recibe menos suma solo lo que recibe.'],
      alternativas: ['20', '149', '18', '40'], correcta: '20',
      solucion: [{ texto: 'Con 9 por niño: 3 sin nada, uno con 5 y los otros x − 4 con 9.', ecuacion: ['7', X, ' + 9 = 9(', X, ' − 4) + 5  ⇒  2', X, ' = 40'] },
        { texto: 'Despejo x.', ecuacion: [X, ' = 40 ÷ 2 = ', F('20')] }],
      explica: '149 son los caramelos; 18 no cuenta al niño que recibe 5; 40 olvida dividir entre 2.',
      respuesta: [X, ' = ', F('20 niños')] }),
  ];
  repartos.ejemplos = EJEMPLOS_REP;
  // Las claves de los casos de «Ahora tú» son `a|s|b|v|c`: se apartan el juego, la predicción y los ejemplos.
  juntar('dos-repartos', EJEMPLOS_REP, ['3|4|4|2|0', '5|3|6|1|0']);

  // ====================================================================================================================
  // ---------- Idea 3: tuve, tengo, tendré ----------
  // Objeto: dos hermanas, Rosa (15) y Lucía (9), en el cuadro de edades (rm-enunciado, escena «edades»). Cambia: los años
  // que pasan, hacia adelante o hacia atrás. · Permanece: la diferencia, 6 años. · Progresa: las dos edades a la vez. · Se
  // reserva: leer la frase «cuando tú tengas mi edad» al revés (Predice). · Debe verse: la columna nueva se arma sumando
  // los mismos años a las dos.
  const edadesFig = (columnas, personas, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'edades', columnas, personas }, o), estado: {} });
  const momento = t => (t > 0 ? `Dentro de ${t}` : t < 0 ? `Hace ${-t}` : 'Hoy');
  function dibujoJ3(v) {
    return { datos: { escena: 'edades', columnas: ['Hoy', { t: momento(v.t), papel: 'tiempo' }], personas: [
      { nombre: 'Rosa', celdas: ['15', String(15 + v.t)] }, { nombre: 'Lucía', alto: 0.8, celdas: ['9', String(9 + v.t)] }],
      nota: v.t === 0 ? 'Mueve los años para ver otro momento.' : 'Rosa le lleva 6 años en las dos.' }, estado: {} };
  }
  const D_CUADRO = 'En un cuadro de edades va una fila por persona y una columna por momento.';
  const D_PASAN = 'Entre dos momentos pasan los mismos años para todos.';
  const D_DIF = 'd: la diferencia de edades (cuántos años le lleva el mayor al menor).';
  const NOMBRES = ['Ana', 'Beto', 'Carla', 'Diego', 'Elena', 'Fabio', 'Gina', 'Hugo', 'Inés', 'Jorge', 'Karen', 'Luis', 'Mónica', 'Nico', 'Olga', 'Raúl'];
  const dosNombres = r => { const a = r.elegir(NOMBRES); let b = r.elegir(NOMBRES); while (b === a) b = r.elegir(NOMBRES); return [a, b]; };
  // Tipo «tendrás»: A tiene m; «cuando tú tengas la edad que yo tengo, yo tendré f». B = m − (f − m).
  function casoTendras(r, rango) {
    for (let i = 0; i < 500; i++) {
      const m = r.ent(rango[0], rango[1]), d = r.ent(3, Math.min(30, m - 2)), f = m + d, B = m - d, [na, nb] = dosNombres(r);
      if (B < 2 || usado('edades', `tendras|${m}|${f}`)) continue;
      return { m, d, f, B, na, nb };
    }
    throw new Error('casoTendras');
  }
  // Tipo «tenía»: A tiene m; «cuando yo tenía la edad que tú tienes, tú tenías p». B = (m + p) / 2.
  function casoTenia(r, rango) {
    for (let i = 0; i < 500; i++) {
      const m = r.ent(rango[0], rango[1]), p = r.ent(2, m - 6), B = (m + p) / 2, [na, nb] = dosNombres(r);
      if (!entero(B) || B - p < 2 || usado('edades', `tenia|${m}|${p}`)) continue;
      return { m, p, B, d: B - p, na, nb };
    }
    throw new Error('casoTenia');
  }
  // Tipo «cruzada»: «Yo tengo el doble de la edad que tú tenías cuando yo tenía la edad que tú tienes»; hoy suman S.
  // Y = 2(T − d) con d = Y − T  ⇒  3Y = 4T: Y = 4k, T = 3k, S = 7k.
  function casoCruzada(r, rango) {
    for (let i = 0; i < 500; i++) {
      const k = r.ent(rango[0], rango[1]), [na, nb] = dosNombres(r), pide = r.elegir(['yo', 'tu']);
      if (usado('edades', `cruzada|${7 * k}`)) continue;
      return { k, Y: 4 * k, T: 3 * k, S: 7 * k, d: k, na, nb, pide };
    }
    throw new Error('casoCruzada');
  }
  const enunTendras = c => `Hoy ${c.na} tiene ${c.m} años y le dice a ${c.nb}: «Cuando tú tengas la edad que yo tengo, yo tendré ${c.f} años». ¿Cuántos años tiene hoy ${c.nb}?`;
  const enunTenia = c => `${c.na} tiene ${c.m} años y le dice a ${c.nb}: «Cuando yo tenía la edad que tú tienes, tú tenías ${c.p} años». ¿Cuántos años tiene ${c.nb}?`;
  const enunCruzada = c => `${c.na} le dice a ${c.nb}: «Yo tengo el doble de la edad que tú tenías cuando yo tenía la edad que tú tienes». Hoy suman ${c.S} años. ¿Cuántos años tiene ${c.pide === 'yo' ? c.na : c.nb}?`;
  const figTendras = c => edadesFig(['Hoy', { t: `Cuando ${c.nb} tenga ${c.m}`, papel: 'tiempo' }], [{ nombre: c.na, celdas: [String(c.m), String(c.f)] }, { nombre: c.nb, alto: 0.8, celdas: ['?', '?'] }]);
  const figTenia = c => edadesFig([{ t: `Cuando ${c.nb} tenía ${c.p}`, papel: 'tiempo' }, 'Hoy'], [{ nombre: c.na, celdas: ['?', String(c.m)] }, { nombre: c.nb, alto: 0.8, celdas: [String(c.p), '?'] }]);
  const figCruzada = c => edadesFig([{ t: 'Antes', papel: 'tiempo' }, 'Hoy'], [{ nombre: c.na, celdas: ['?', '?'] }, { nombre: c.nb, alto: 0.8, celdas: ['?', '?'] }], { nota: `Hoy suman ${c.S}` });
  function opcionesTendras(c) {
    return opcionesNum(c.B, [
      { id: 'dif', valor: c.d, error: 'RMP205', siFuera: `Hallaste bien que pasan ${c.d} años. Pero esos años son también los que ${c.na} le lleva a ${c.nb}: hoy ${c.nb} tiene ${c.m} − ${c.d}.` },
      { id: 'medio', valor: (c.m + c.f) / 2, error: 'RMP206', siFuera: `Buscar un número entre ${c.m} y ${c.f} es la idea, pero ${c.nb} es menor que ${c.na}: llegará a ${c.m} cuando ${c.na} llegue a ${c.f}.` },
      { id: 'mitad', valor: c.f / 2, error: 'RMP206', siFuera: `Usar la edad futura es buena pista, pero nadie habla del doble: la mitad de ${c.f} no viene al caso.` },
      { id: 'futuro', valor: c.f, error: 'RMP216', siFuera: `${c.f} es la edad de ${c.na} en ese momento; ${c.nb} tendrá entonces ${c.m}, y hoy, ${c.d} años menos.` },
    ], ' años');
  }
  function opcionesTenia(c) {
    return opcionesNum(c.B, [
      { id: 'dif', valor: c.d, error: 'RMP205', siFuera: `Es cierto que la diferencia es la clave: vale ${c.d}. Pero se pide la edad de ${c.nb}, que es ${c.p} + ${c.d}.` },
      { id: 'dobleDif', valor: c.m - c.p, error: 'RMP216', siFuera: `Restar ${c.m} − ${c.p} junta dos saltos: de ${c.p} a la edad de ${c.nb} y de ahí a ${c.m}. Cada salto es la mitad.` },
      { id: 'mitad', valor: c.m / 2, error: 'RMP206', siFuera: `Partir ${c.m} en dos no usa los ${c.p} años; la edad de ${c.nb} está justo a mitad de camino entre ${c.p} y ${c.m}.` },
    ], ' años');
  }
  function opcionesCruzada(c) {
    const bien = c.pide === 'yo' ? c.Y : c.T;
    return opcionesNum(bien, [
      { id: 'otro', valor: c.pide === 'yo' ? c.T : c.Y, error: 'RMP204', siFuera: `Planteaste bien el cuadro, pero esa es la edad de ${c.pide === 'yo' ? c.nb : c.na}.` },
      { id: 'sinPasado', valor: c.pide === 'yo' ? 2 * c.S / 3 : c.S / 3, error: 'RMP216', siFuera: 'Usar el doble es la idea, pero es el doble de la edad que tenía antes, no de la de hoy.' },
      { id: 'mitad', valor: c.S / 2, error: 'RMP206', siFuera: `Repartir ${c.S} es la idea, pero no en partes iguales: uno le lleva al otro ${c.d} años.` },
      { id: 'dif', valor: c.d, error: 'RMP205', siFuera: `Hallaste la diferencia, ${c.d} años, pero se pide una edad.` },
    ], ' años');
  }
  const edad = {
    id: 'edades',
    titulo: 'Tuve, tengo, tendré',
    pregunta: '¿Qué no cambia cuando pasan los años?',
    temas: ['Edades'],
    pieza: PZ,
    aprendizaje: 'En el cuadro de edades la diferencia es igual en cada columna; «la edad que tú tienes» va en la columna donde la tengo yo.',
    actividad: 'Mover los años hacia adelante o hacia atrás en el cuadro de dos hermanas.',
    // Lee: el cuadro, d y t. No dice cuántos años pasan para llegar a la edad del otro (la misión, Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos hermanas', texto: 'Rosa tiene 15 años y su hermana Lucía, 9. Un problema de edades habla de ellas en distintos momentos: hoy, hace unos años o dentro de unos años.',
          pieza: PZ, dibujo: edadesFig(['Hoy'], [{ nombre: 'Rosa', celdas: ['15'] }, { nombre: 'Lucía', alto: 0.8, celdas: ['9'] }]) },
        { titulo: 'El cuadro de edades', texto: ['Se ordena en un cuadro: una fila por persona y una columna por momento. ', Dd, ' es la diferencia de edades: cuántos años le lleva la mayor a la menor. ', Tt, ' son los años que pasan; si es negativo, se va hacia atrás.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve los años hacia adelante o hacia atrás. Mira qué les pasa a las dos edades y qué pasa con la diferencia entre ellas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Rosa tiene 15 años y Lucía, 9. Mueve los años y mira las dos edades en otro momento.',
      mision: {
        texto: 'Haz que Lucía tenga la edad que Rosa tiene hoy.',
        logrado: v => 9 + v.t === 15,
        bien: ['Pasaron 6 años, lo mismo que la diferencia. Rosa ya tiene 21.'],
      },
      voz: 'Los años pasan para las dos a la vez.',
      leyenda: [
        { s: Dd, t: 'cuántos años le lleva Rosa a Lucía' },
        { s: Tt, t: 'los años que pasan (negativo: hacia atrás)' },
      ],
      controles: [{ id: 't', etiqueta: 'Años que pasan, t', min: -8, max: 15, paso: 1, inicio: 2, decimales: 0, color: 'c-h' }],
      dibujo: v => dibujoJ3(v),
      lectura: v => [Tt, ` = ${v.t}: Rosa ${15 + v.t} y Lucía ${9 + v.t}; `, Dd, ' = ', O('6')],
      minimo: 3,
    },
    predice: {
      pregunta: 'Hoy Carlos tiene 20 años y le dice a su prima: «Cuando tú tengas la edad que yo tengo, yo tendré 34». ¿Cuántos años tiene hoy la prima?',
      datos: ['Entre hoy y ese momento pasan los mismos años para Carlos y para su prima.'],
      voz: 'Ubica cada edad en su momento.',
      opciones: [
        { id: 'dif', texto: '14 años', error: 'RMP205', siFuera: 'Hallaste bien que pasan 14 años, de 20 a 34. Pero esos 14 años son también los que Carlos le lleva a su prima: ella tiene hoy 20 − 14.' },
        { id: 'medio', texto: '27 años', error: 'RMP206', siFuera: 'Buscar un número entre 20 y 34 es la idea, pero la prima es menor que Carlos: llegará a 20 cuando él llegue a 34.' },
        { id: 'c', texto: '6 años', correcta: true },
        { id: 'mitad', texto: '17 años', error: 'RMP206', siFuera: 'Usar la edad futura de Carlos es buena pista, pero nadie habla del doble: la mitad de 34 no viene al caso.' },
      ],
      dibujo: edadesFig(['Hoy', { t: 'Cuando ella tenga 20', papel: 'tiempo' }], [{ nombre: 'Carlos', celdas: ['20', '34'] }, { nombre: 'Prima', alto: 0.8, celdas: ['?', '?'] }]),
      revelar: edadesFig(['Hoy', { t: 'Cuando ella tenga 20', papel: 'tiempo' }], [{ nombre: 'Carlos', celdas: ['20', '34'] }, { nombre: 'Prima', alto: 0.8, celdas: [{ t: '6', papel: 'seguro' }, '20'] }], { nota: 'Pasan 14 años para los dos.' }),
      coincide: 'Coincide: de 20 a 34 pasan 14 años; la prima llega a 20 en esos 14 años, así que hoy tiene 6.',
      noCoincide: 'Revisemos: la frase habla de un mismo momento, y en él la prima tiene los 20 de Carlos.',
    },
    mira: {
      haz: ['Mide cuánto pasa', 'Réstale lo mismo a la prima', 'Compara las diferencias'],
      pieza: PZ,
      datos: { escena: 'edades', columnas: ['Hoy', { t: 'Cuando ella tenga 20', papel: 'tiempo' }], personas: [
        { nombre: 'Carlos', celdas: ['20', { t: '34', desde: 0 }] }, { nombre: 'Prima', alto: 0.8, celdas: [{ t: '6', papel: 'seguro', desde: 2 }, { t: '20', desde: 0 }] }],
        nota: [{ t: 'Pasan 14 años para los dos', papel: 'tiempo', desde: 1 }, { t: 'Diferencia: 14 en las dos columnas', papel: 'dato', desde: 3 }] },
      voz: 'Primero la frase en su columna; después, los años.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La frase habla de un solo momento: la prima tendrá 20, la edad de Carlos hoy, y Carlos tendrá 34.' },
        { estado: { corte: 1 }, texto: 'De hoy a ese momento, Carlos pasa de 20 a 34: pasan 14 años.', ecuacion: [Tt, ' = 34 − 20 = ', H('14')] },
        { estado: { corte: 2 }, texto: 'Pasan 14 años también para la prima, así que hoy tiene 14 menos que 20.', ecuacion: ['20 − 14 = ', F('6')] },
        { estado: { corte: 3 }, texto: 'La diferencia es la misma en las dos columnas: 20 − 6 y 34 − 20 dan 14.', ecuacion: [Dd, ' = 20 − 6 = 34 − 20 = ', O('14')] },
      ],
    },
    regla: {
      texto: 'Se arma un cuadro: una fila por persona y una columna por momento. Entre dos columnas pasan los mismos años para todos, y la diferencia de edades es la misma en cada columna. Una frase como «la edad que tú tienes» se escribe en la columna del momento del que habla.',
      ecuacion: ['mayor − menor = ', { llave: [Dd], nota: 'igual en cada columna', color: 'c-o' }, SEP, 'después = antes + ', { llave: [Tt], nota: 'años que pasan', color: 'c-h' }],
      condicion: 'se comparan edades del mismo momento. Si la frase mezcla tiempos («cuando yo tenía tu edad»), cada edad va primero en su columna y recién después se iguala.',
      // Lector en frío (1 dic): la figura de «Mira» tenía t = d = 14 y parecían la misma letra; la regla trae su propio
      // cuadro, el de Rosa y Lucía del juego, con t = 4 y d = 6.
      dibujo: edadesFig(['Hoy', { t: 'Dentro de 4 años', papel: 'tiempo' }], [{ nombre: 'Rosa', celdas: ['15', '19'] }, { nombre: 'Lucía', alto: 0.8, celdas: ['9', '13'] }],
        { nota: [{ t: 'Pasan 4 años para las dos', papel: 'tiempo' }, { t: 'Diferencia: 6 en las dos columnas', papel: 'dato' }] }),
      voz: 'Cada edad, en su momento.',
    },
    // En el mundo (4k). Verificado con búsqueda web el 1 dic (sin abrir el artículo): Helsen, Van Winckel y Williams,
    // J. Sports Sciences 23(6):629-636 (2005), DOI 10.1080/02640410400021310: en las selecciones juveniles (sub-15 a sub-18)
    // de diez países de Europa hay más nacidos en el primer trimestre del año de selección. La cuenta 1 ÷ 10 y 1 ÷ 25 es
    // propia. Usa la regla: la diferencia no cambia; lo que pesa frente a la edad, sí. Sin 20, 34, 6 ni 14 (Predice).
    mundo: {
      hecho: 'En el fútbol de menores pesan los meses de ventaja',
      parrafos: [
        'En el fútbol de menores, los equipos se arman por año de nacimiento. Un estudio de 2005 revisó las selecciones juveniles de diez países de Europa y encontró muchos más jugadores nacidos en enero, febrero y marzo que a fin de año.',
        ['Un nacido en enero le lleva casi un año a uno nacido en diciembre del mismo año, y esa diferencia nunca cambia. Lo que cambia es cuánto pesa frente a la edad:',
          { linea: ['a los 10 años:  1 ÷ 10 = 0,1', SEP, 'a los 25 años:  1 ÷ 25 = 0,04'] },
          'A los 10 años, ese año extra es una décima de toda su vida, y se nota en la fuerza y en la talla.'],
      ],
      pregunta: {
        texto: 'Hoy Ana tiene 6 años y su hermano, 3: él tiene la mitad de la edad de ella. ¿Qué parte de la edad de Ana tendrá él cuando ella tenga 30?',
        opciones: [
          { id: 'c', texto: '9/10 de su edad', correcta: true },
          { id: 'mitad', texto: 'La mitad, como hoy', error: 'RM3', siFuera: 'Es cierto que hoy tiene la mitad, pero lo que se mantiene es la diferencia, 3 años, no la razón: cuando ella tenga 30, él tendrá 27.' },
          { id: 'decimo', texto: '1/10 de su edad', error: 'RMP205', siFuera: 'Usar la diferencia de 3 años es la idea, pero 3/30 es lo que pesa la diferencia; se pide la edad de él, 27, frente a 30.' },
        ],
        porque: 'Se llevan 3 años siempre. Cuando Ana tenga 30, él tendrá 27, y 27/30 = 9/10. La diferencia no cambia; la razón entre las edades, sí.',
      },
      fuente: 'Helsen, Van Winckel y Williams, «The relative age effect in youth soccer across Europe», J. Sports Sciences 23(6), 2005.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoTendras(r, [30, 48]);
          return {
            enunciado: enunTendras(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figTendras(c),
            pasos: [
              { tipo: 'pide', texto: `Piden la edad de ${c.nb} hoy.` },
              { tipo: 'datos', texto: `Hoy ${c.na} tiene ${c.m}. En el momento de la frase, ${c.nb} tendrá ${c.m} (la edad de ${c.na} hoy) y ${c.na}, ${c.f}.` },
              { tipo: 'regla', texto: 'Entre hoy y ese momento pasan los mismos años para los dos, y la diferencia no cambia.' },
              { tipo: 'cuentas', texto: `Los años que pasan son los que ${c.na} le lleva a ${c.nb}.`, ecuacion: [Tt, ` = ${c.f} − ${c.m} = ${c.d}`, SEP, `${c.m} − ${c.d} = `, F(f0(c.B))],
                dibujo: edadesFig(['Hoy', { t: `Cuando ${c.nb} tenga ${c.m}`, papel: 'tiempo' }], [{ nombre: c.na, celdas: [String(c.m), String(c.f)] }, { nombre: c.nb, alto: 0.8, celdas: [{ t: String(c.B), papel: 'seguro' }, String(c.m)] }]) },
              { tipo: 'sentido', texto: `La diferencia es la misma en las dos columnas: ${c.m} − ${c.B} = ${c.d} y ${c.f} − ${c.m} = ${c.d}.` },
            ],
            respuesta: [F(`${f0(c.B)} años`)],
          };
        }
        if (tipo === 1) {
          const c = casoTenia(r, [30, 50]);
          return {
            enunciado: enunTenia(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figTenia(c),
            pasos: [
              { tipo: 'pide', texto: `Piden la edad de ${c.nb} hoy; la llamo x.` },
              { tipo: 'datos', texto: `En el momento de la frase, ${c.na} tenía x (la edad de ${c.nb} hoy) y ${c.nb} tenía ${c.p}. Hoy ${c.na} tiene ${c.m}.` },
              { tipo: 'regla', texto: 'La diferencia es la misma en las dos columnas: en la de antes y en la de hoy.' },
              { tipo: 'cuentas', texto: 'Escribo la diferencia en cada columna y la igualo.', ecuacion: [X, ` − ${c.p} = ${c.m} − `, X, '  ⇒  2', X, ` = ${c.m + c.p}  ⇒  `, X, ' = ', F(f0(c.B))],
                dibujo: edadesFig([{ t: `Cuando ${c.nb} tenía ${c.p}`, papel: 'tiempo' }, 'Hoy'], [{ nombre: c.na, celdas: [String(c.B), String(c.m)] }, { nombre: c.nb, alto: 0.8, celdas: [String(c.p), { t: String(c.B), papel: 'seguro' }] }]) },
              { tipo: 'sentido', texto: `Antes: ${c.B} y ${c.p}; hoy: ${c.m} y ${c.B}. En las dos columnas, ${c.na} le lleva ${c.d} años.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.B)} años`)],
          };
        }
        const c = casoCruzada(r, [12, 15]), bien = c.pide === 'yo' ? c.Y : c.T;
        return {
          enunciado: enunCruzada(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figCruzada(c),
          pasos: [
            { tipo: 'pide', texto: `Piden la edad de ${c.pide === 'yo' ? c.na : c.nb} hoy.` },
            { tipo: 'datos', texto: `Hoy: ${c.na} tiene y, ${c.nb} tiene x. Antes, ${c.na} tenía x, así que pasaron y − x años, y ${c.nb} tenía x − (y − x) = 2x − y.` },
            { tipo: 'regla', texto: `La frase dice que la edad de ${c.na} hoy es el doble de la de ${c.nb} antes; además, hoy suman ${c.S}.` },
            { tipo: 'cuentas', texto: 'Planteo y despejo: y queda en 4/3 de x.', ecuacion: [`y = 2(2`, X, ' − y)  ⇒  3y = 4', X, SEP, X, ` + 4/3 · `, X, ` = ${c.S}  ⇒  `, X, ` = ${f0(c.T)}`] },
            { tipo: 'sentido', texto: `${c.na} tiene ${f0(c.Y)} y ${c.nb}, ${f0(c.T)}. Antes, ${c.na} tenía ${f0(c.T)} y ${c.nb}, ${f0(c.T - c.d)}; el doble de ${f0(c.T - c.d)} es ${f0(c.Y)}.` },
          ],
          respuesta: [F(`${f0(bien)} años`)],
        };
      },
    },
    // Ahora tú (semilla % 3): 0 «cuando tú tengas mi edad» · 1 «cuando yo tenía tu edad» · 2 la frase cruzada con la suma.
    ahoraTu: {
      pieza: PZ,
      voz: 'Arma el cuadro antes de calcular.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoTendras(r, [18, 29]), opcionesTendras);
          return { pregunta: enunTendras(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figTendras(c), opciones: ops,
            solucion: { texto: `De ${c.m} a ${c.f} pasan ${c.d} años, los mismos que ${c.na} le lleva a ${c.nb}.`, ecuacion: [Tt, ` = ${c.f} − ${c.m} = ${c.d}`, SEP, `${c.m} − ${c.d} = `, F(f0(c.B))] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoTenia(r, [18, 29]), opcionesTenia);
          return { pregunta: enunTenia(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figTenia(c), opciones: ops,
            solucion: { texto: `Con x la edad de ${c.nb}, la diferencia es x − ${c.p} antes y ${c.m} − x hoy.`, ecuacion: [X, ` − ${c.p} = ${c.m} − `, X, '  ⇒  ', X, ' = ', F(f0(c.B))] } };
        }
        const { c, ops } = conOpciones(() => casoCruzada(r, [3, 11]), opcionesCruzada);
        const bien = c.pide === 'yo' ? c.Y : c.T;
        return { pregunta: enunCruzada(c), datos: [D_CUADRO, D_PASAN, D_DIF], dibujo: figCruzada(c), opciones: ops,
          solucion: { texto: `Con x la edad de ${c.nb} e y la de ${c.na}: antes ${c.nb} tenía 2x − y, y la frase da 3y = 4x.`, ecuacion: [`y = 2(2`, X, ' − y)', SEP, X, ` + y = ${c.S}  ⇒  `, F(`${f0(bien)} años`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Tuve, tengo, tendré» ----------
  // Comprobados al cargar y aparte en scratchpad e10/rm (sympy): 1 → 4 · 2 → 47 · 3 → 9 · 4 → 40 · 5 → 27 · 6 → 9 · 7 → 21 ·
  // 8 → 4 · 9 → 14 · 10 → 9 · 11 → 36 (C) · 12 → 18 (D) · 13 → 14 (E) · 14 → 10 (A) · 15 → 8 (B).
  if (15 - 11 !== 4 || 20 + 27 !== 47 || 17 - 8 !== 9 || 30 + 10 !== 40 || 35 - 8 !== 27 || 25 - 16 !== 9 || (30 + 12) / 2 !== 21
    || 40 - 4 !== 3 * (16 - 4) || (34 - 6) / 2 !== 14 || (16 - 2) / 2 + 2 !== 9 || 4 * 9 !== 2 * (3 * 9 - 9) || 28 + 10 + 18 + 10 !== 66
    || 28 - 14 !== 14 || 40 + 5 !== 3 * (10 + 5) || 23 - 3 !== 4 * (8 - 3) || 23 + 7 !== 2 * (8 + 7)) throw new Error('ejemplos de la idea 3');
  const persona = (nombre, celdas, alto) => Object.assign({ nombre, celdas }, alto ? { alto } : {});
  const EJEMPLOS_EDA = [
    ejemplo({ nivel: 1, titulo: 'La diferencia no cambia', caso: 'dif|15|11',
      enunciado: 'Hoy Ana tiene 15 años y Beto, 11. ¿Cuántos años le llevará Ana a Beto dentro de 20 años?',
      datos: [D_PASAN, D_DIF], figura: edadesFig(['Hoy', { t: 'Dentro de 20', papel: 'tiempo' }], [persona('Ana', ['15', '']), persona('Beto', ['11', ''], 0.8)]),
      solucion: [{ texto: 'Pasan 20 años para los dos, así que la diferencia sigue igual.', ecuacion: [Dd, ' = 15 − 11 = ', F('4')] }],
      respuesta: [F('4 años')] }),
    ejemplo({ nivel: 1, titulo: 'La madre después', caso: 'despues|12|39|20',
      enunciado: 'Hoy Carla tiene 12 años y su madre, 39. ¿Qué edad tendrá la madre cuando Carla tenga 20?',
      datos: [D_PASAN, D_DIF], figura: edadesFig(['Hoy', { t: 'Cuando Carla tenga 20', papel: 'tiempo' }], [persona('Madre', ['39', '?']), persona('Carla', ['12', '20'], 0.7)]),
      solucion: [{ texto: 'De 12 a 20 pasan 8 años para Carla, y 8 para su madre.', ecuacion: [Tt, ' = 20 − 12 = 8', SEP, '39 + 8 = ', F('47')] }],
      respuesta: [F('47 años')] }),
    ejemplo({ nivel: 1, titulo: 'Hace unos años', caso: 'antes|17|13|5',
      enunciado: 'Diego tiene 17 años y su hermana, 13. ¿Cuántos años tenía Diego cuando su hermana tenía 5?',
      datos: [D_PASAN, D_DIF], figura: edadesFig([{ t: 'Cuando ella tenía 5', papel: 'tiempo' }, 'Hoy'], [persona('Diego', ['?', '17']), persona('Hermana', ['5', '13'], 0.8)]),
      solucion: [{ texto: 'Diego le lleva 4 años a su hermana, también cuando ella tenía 5.', ecuacion: [Dd, ' = 17 − 13 = 4', SEP, '5 + 4 = ', F('9')] }],
      respuesta: [F('9 años')] }),
    ejemplo({ nivel: 1, titulo: 'La suma después', caso: 'suma|30|5',
      enunciado: 'Hoy las edades de Elena y Fabio suman 30 años. ¿Cuánto sumarán dentro de 5 años?',
      datos: [D_PASAN], figura: edadesFig(['Hoy', { t: 'Dentro de 5', papel: 'tiempo' }], [persona('Elena', ['', '']), persona('Fabio', ['', ''], 0.8)], { nota: 'Hoy suman 30' }),
      solucion: [{ texto: 'Cada uno cumple 5 años más, así que la suma crece 5 por cada uno.', ecuacion: ['30 + 5 + 5 = ', F('40')] }],
      respuesta: [F('40 años')] }),
    ejemplo({ nivel: 1, titulo: 'Llegar a la edad del tío', caso: 'llegar|8|35',
      enunciado: 'Gina tiene 8 años y su tío, 35. ¿Dentro de cuántos años tendrá Gina la edad que su tío tiene hoy?',
      datos: [D_PASAN, D_DIF], figura: edadesFig(['Hoy', { t: 'Cuando Gina tenga 35', papel: 'tiempo' }], [persona('Tío', ['35', '']), persona('Gina', ['8', '35'], 0.7)]),
      solucion: [{ texto: 'Gina tiene que llegar de 8 a 35: los años que pasan son la diferencia.', ecuacion: [Tt, ' = 35 − 8 = ', F('27')] }],
      respuesta: [F('Dentro de 27 años')] }),
    ejemplo({ nivel: 2, titulo: 'Cuando tengas mi edad', caso: 'tendras|25|41',
      enunciado: 'Hugo tiene 25 años y le dice a Inés: «Cuando tú tengas la edad que yo tengo, yo tendré 41». ¿Cuántos años tiene Inés?',
      datos: [D_CUADRO, D_PASAN, D_DIF], figura: edadesFig(['Hoy', { t: 'Cuando Inés tenga 25', papel: 'tiempo' }], [persona('Hugo', ['25', '41']), persona('Inés', ['?', '?'], 0.8)]),
      solucion: [{ texto: 'En ese momento Inés tendrá 25 y Hugo, 41: pasan 16 años.', ecuacion: [Tt, ' = 41 − 25 = 16'] },
        { texto: 'Hoy Inés tiene 16 años menos que 25.', ecuacion: ['25 − 16 = ', F('9')] }],
      respuesta: [F('9 años')] }),
    ejemplo({ nivel: 2, titulo: 'Cuando yo tenía tu edad', caso: 'tenia|30|12',
      enunciado: 'Jorge tiene 30 años y le dice a Karen: «Cuando yo tenía la edad que tú tienes, tú tenías 12». ¿Cuántos años tiene Karen?',
      datos: [D_CUADRO, D_PASAN, D_DIF], figura: edadesFig([{ t: 'Cuando Karen tenía 12', papel: 'tiempo' }, 'Hoy'], [persona('Jorge', ['?', '30']), persona('Karen', ['12', '?'], 0.8)]),
      solucion: [{ texto: 'Con x la edad de Karen hoy: antes, Jorge tenía x y Karen 12; hoy, Jorge 30 y Karen x.', ecuacion: [X, ' − 12 = 30 − ', X] },
        { texto: 'La diferencia es la misma en las dos columnas.', ecuacion: ['2', X, ' = 42  ⇒  ', X, ' = ', F('21')] }],
      respuesta: [X, ' = ', F('21 años')] }),
    ejemplo({ nivel: 2, titulo: 'Hace cuánto era el triple', caso: 'triple|40|16',
      enunciado: 'Luis tiene 40 años y su hijo, 16. ¿Hace cuántos años la edad de Luis era el triple de la de su hijo?',
      datos: [D_CUADRO, D_PASAN, 'x: los años que hay que ir hacia atrás.'], figura: edadesFig([{ t: 'Hace x años', papel: 'tiempo' }, 'Hoy'], [persona('Luis', ['?', '40']), persona('Hijo', ['?', '16'], 0.75)]),
      solucion: [{ texto: 'Hace x años los dos tenían x menos.', ecuacion: ['40 − ', X, ' = 3(16 − ', X, ')'] }, { texto: 'Abro el paréntesis: 3 por 16 y 3 por x.', ecuacion: ['40 − ', X, ' = 48 − 3', X] },
        { texto: 'Junto las x a un lado y los números al otro: 3x − x = 48 − 40.', ecuacion: ['2', X, ' = 8  ⇒  ', X, ' = ', F('4')] }],
      respuesta: [F('Hace 4 años')] }),
    ejemplo({ nivel: 2, titulo: 'Suma y diferencia', caso: 'sumadif|34|6',
      enunciado: 'Mónica le lleva 6 años a Nico, y hoy sus edades suman 34. ¿Cuántos años tiene Nico?',
      datos: [D_DIF, 'x: la edad de Nico hoy.'], figura: edadesFig(['Hoy'], [persona('Mónica', ['x + 6']), persona('Nico', ['x'], 0.85)], { nota: 'Hoy suman 34' }),
      solucion: [{ texto: 'Mónica tiene x + 6, y las dos edades suman 34.', ecuacion: [X, ' + ', X, ' + 6 = 34  ⇒  ', X, ' = ', F('14')] }],
      respuesta: [X, ' = ', F('14 años')] }),
    ejemplo({ nivel: 2, titulo: 'Tres columnas', caso: 'tres|20|2',
      enunciado: 'Dentro de 4 años, Ana tendrá 20. Hace 2 años, Beto tenía la mitad de lo que Ana tenía entonces. ¿Cuántos años tiene Beto hoy?',
      datos: [D_CUADRO, D_PASAN], figura: edadesFig([{ t: 'Hace 2', papel: 'tiempo' }, 'Hoy', { t: 'Dentro de 4', papel: 'tiempo' }], [persona('Ana', ['?', '?', '20']), persona('Beto', ['?', '?', ''], 0.8)]),
      solucion: [{ texto: 'Ana tiene hoy 20 − 4 = 16, y hace 2 años tenía 14.', ecuacion: ['20 − 4 − 2 = 14'] },
        { texto: 'Hace 2 años, Beto tenía la mitad de 14: 7. Hoy tiene 2 años más.', ecuacion: ['14 ÷ 2 + 2 = ', F('9')] }],
      respuesta: [F('9 años')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, D, E, A, B.
    ejemplo({ nivel: 3, titulo: 'El doble de lo que tenías', caso: 'cruzada|63',
      enunciado: 'Ana le dice a Beto: «Yo tengo el doble de la edad que tú tenías cuando yo tenía la edad que tú tienes». Hoy suman 63 años. ¿Cuántos años tiene Ana?',
      datos: [D_CUADRO, D_PASAN, 'x: la edad de Beto hoy; y: la de Ana hoy.'], figura: edadesFig([{ t: 'Antes', papel: 'tiempo' }, 'Hoy'], [persona('Ana', ['?', '?']), persona('Beto', ['?', '?'], 0.85)], { nota: 'Hoy suman 63' }),
      alternativas: ['42', '27', '36', '31,5', '9'], correcta: '36',
      solucion: [{ texto: 'Antes, Ana tenía x; pasaron y − x años, y Beto tenía x − (y − x) = 2x − y.', ecuacion: ['y = 2(2', X, ' − y)  ⇒  3y = 4', X] },
        { texto: 'Con 3y = 4x y la suma 63: x = 27 e y = 36.', ecuacion: [X, ' + y = 63  ⇒  y = ', F('36')] }],
      explica: '42 toma el doble de la edad de Beto hoy; 27 es la edad de Beto; 31,5 reparte 63 en partes iguales; 9 es la diferencia.',
      respuesta: [F('36 años')] }),
    ejemplo({ nivel: 3, titulo: 'La suma en el futuro', caso: 'sumafut|28|66',
      enunciado: 'Pedro tiene 28 años y le dice a Raúl: «Cuando tú tengas mi edad, nuestras edades sumarán 66». ¿Cuántos años tiene Raúl hoy?',
      datos: [D_CUADRO, D_PASAN, D_DIF], figura: edadesFig(['Hoy', { t: 'Cuando Raúl tenga 28', papel: 'tiempo' }], [persona('Pedro', ['28', '?']), persona('Raúl', ['?', '28'], 0.85)], { nota: 'Entonces sumarán 66' }),
      alternativas: ['10', '38', '23', '18', '33'], correcta: '18',
      solucion: [{ texto: 'En ese momento Raúl tendrá 28 y Pedro, 66 − 28 = 38: pasan 10 años.', ecuacion: [Tt, ' = 38 − 28 = 10'] },
        { texto: 'Hoy Raúl tiene 10 menos que 28.', ecuacion: ['28 − 10 = ', F('18')] }],
      explica: '10 es la diferencia; 38 es la edad futura de Pedro; 23 reparte la suma sin la edad de Pedro; 33 es la mitad de 66.',
      respuesta: [F('18 años')] }),
    ejemplo({ nivel: 3, titulo: 'Cuando tú naciste', caso: 'naciste|28',
      enunciado: 'Sara le dice a Tomás: «Tengo 28 años, y tú tienes la edad que yo tenía cuando tú naciste». ¿Cuántos años tiene Tomás?',
      datos: [D_CUADRO, D_PASAN, D_DIF], figura: edadesFig([{ t: 'Cuando él nació', papel: 'tiempo' }, 'Hoy'], [persona('Sara', ['?', '28']), persona('Tomás', ['0', '?'], 0.85)]),
      alternativas: ['28', '7', '56', '21', '14'], correcta: '14',
      solucion: [{ texto: 'Cuando Tomás nació, Sara tenía d, lo que le lleva. Hoy Tomás también tiene d.', ecuacion: [Dd, ' = 28 − ', Dd] },
        { texto: 'Dos veces d son 28.', ecuacion: ['2', Dd, ' = 28  ⇒  ', Dd, ' = ', F('14')] }],
      explica: '28 es la edad de Sara; 7 vuelve a partir 14 en dos; 56 duplica 28; 21 resta solo 7 a la edad de Sara.',
      respuesta: [F('14 años')] }),
    ejemplo({ nivel: 3, titulo: 'Padre e hijo', caso: 'padre|50|5|3',
      enunciado: 'Las edades de un padre y su hijo suman 50 años. Dentro de 5 años, la edad del padre será el triple de la del hijo. ¿Cuántos años tiene el hijo?',
      datos: [D_CUADRO, D_PASAN, 'x: la edad del hijo hoy.'], figura: edadesFig(['Hoy', { t: 'Dentro de 5', papel: 'tiempo' }], [persona('Padre', ['50 − x', '?']), persona('Hijo', ['x', '?'], 0.7)]),
      alternativas: ['10', '15', '12,5', '40', '45'], correcta: '10',
      solucion: [{ texto: 'Dentro de 5 años: el padre, 55 − x; el hijo, x + 5.', ecuacion: ['55 − ', X, ' = 3(', X, ' + 5)'] },
        { texto: 'Junto las x a un lado.', ecuacion: ['4', X, ' = 40  ⇒  ', X, ' = ', F('10')] }],
      explica: '15 es la edad del hijo dentro de 5 años; 12,5 olvida los 5 años (50 ÷ 4); 40 y 45 son las edades del padre hoy y después.',
      respuesta: [X, ' = ', F('10 años')] }),
    ejemplo({ nivel: 3, titulo: 'Dos frases, dos momentos', caso: 'dos|3|4|7|2',
      enunciado: 'Hace 3 años, la edad de Vilma era el cuádruple de la de su sobrina. Dentro de 7 años será el doble. ¿Cuántos años tiene la sobrina?',
      datos: [D_CUADRO, D_PASAN, 'x: la edad de la sobrina hoy.'], figura: edadesFig([{ t: 'Hace 3', papel: 'tiempo' }, 'Hoy', { t: 'Dentro de 7', papel: 'tiempo' }], [persona('Vilma', ['?', '?', '?']), persona('Sobrina', ['?', 'x', '?'], 0.75)]),
      alternativas: ['5', '8', '15', '23'], correcta: '8',
      solucion: [{ texto: 'Hace 3 años: Vilma tenía 4(x − 3), así que hoy tiene 4x − 9.', ecuacion: ['4(', X, ' − 3) + 3 = 4', X, ' − 9'] },
        { texto: 'Dentro de 7 años, Vilma tendrá el doble que la sobrina.', ecuacion: ['4', X, ' − 9 + 7 = 2(', X, ' + 7)  ⇒  ', X, ' = ', F('8')] }],
      explica: '5 y 15 son las edades de la sobrina hace 3 años y dentro de 7; 23 es la edad de Vilma hoy.',
      respuesta: [X, ' = ', F('8 años')] }),
  ];
  edad.ejemplos = EJEMPLOS_EDA;
  juntar('edades', EJEMPLOS_EDA, ['tendras|20|34']);

  // ====================================================================================================================
  // ---------- Idea 4: lo que se hace en una hora ----------
  // Objeto: el mismo tanque, ahora con dos llaves que lo llenan (rm-enunciado, escena «tanque» con llaves). Cambia: cuánto
  // tarda la llave B sola y cuántas horas pasan. · Permanece: la llave A, 6 h. · Progresa: el agua, hora por hora, con lo
  // de A y lo de B. · Se reserva: el tiempo juntas con otros números (Predice). · Debe verse: cada hora sube la suma de las
  // dos partes; las horas no se suman.
  // Fracción reducida p/q como texto.
  const fracTxt = (p, q) => { const m = mcd(p, q); return q / m === 1 ? f0(p / m) : `${p / m}/${q / m}`; };
  function capasHoras(a, b, horas, o = {}) {
    // Cada hora: la parte de A (naranja) y la de B (turquesa), hasta llenar; la etiqueta, con lo lleno al final de la hora.
    const capas = [], L = mcm(a, b);
    let lleno = 0;
    for (let k = 1; k <= horas && lleno < L; k++) {
      const pa = Math.min(L / a, L - lleno); lleno += pa;
      const pb = Math.min(L / b, L - lleno); lleno += pb;
      capas.push({ f: pa / L, papel: 'dato', desde: o.paso ? k - 1 : 0 });
      capas.push({ f: pb / L, papel: 'factor', desde: o.paso ? k - 1 : 0, t: o.sinRotulo ? undefined : `Hora ${k}: ${lleno >= L ? 'lleno' : `${fracTxt(lleno, L)} del tanque`}` });
    }
    return capas;
  }
  // Lector en frío (1 dic): con «B vacía» el tanque lleva la llave A arriba y el desagüe B abajo; con «Una llave», una sola.
  function tanqueLlaves(capas, o = {}) {
    const vacia = /B vacía/.test(o.meta || ''), una = /^Una llave/.test(o.meta || '');
    return { pieza: PZ, datos: Object.assign({ escena: 'tanque', llaves: vacia || una ? ['A'] : ['A', 'B'], capas }, vacia ? { desague: 'B' } : {}, o), estado: {} };
  }
  const D_HORA = 'Si alguien tarda a horas solo, en 1 hora hace 1/a de la tarea.';
  const D_AB = 'a y b: las horas que tarda cada uno solo; x: las horas juntos.';
  const D_DESAGUE = 'Un desagüe que vacía el tanque en b horas quita 1/b del tanque en cada hora.';
  // Pares (a, b) con a < b y el tiempo juntos ab/(a + b) entero o con medio.
  const conMedio = v => entero(v * 2);
  function casoJuntos(r, rango) {
    for (let i = 0; i < 800; i++) {
      const a = r.ent(rango[0], rango[1]), b = r.ent(a + 1, rango[2]), x = a * b / (a + b);
      if (!entero(x) || usado('trabajo', `juntos|${a}|${b}`)) continue;
      return { a, b, x };
    }
    throw new Error('casoJuntos');
  }
  function casoDesague(r, rango) {
    for (let i = 0; i < 800; i++) {
      const a = r.ent(rango[0], rango[1]), b = r.ent(a + 1, rango[2]), x = a * b / (b - a);
      if (!entero(x) || x > 60 || usado('trabajo', `desague|${a}|${b}`)) continue;
      return { a, b, x };
    }
    throw new Error('casoDesague');
  }
  function casoUnoSolo(r, rango) {
    for (let i = 0; i < 800; i++) {
      const a = r.ent(rango[0], rango[1]), x = r.ent(2, a - 1), b = a * x / (a - x);
      if (!entero(b) || b > 60 || b === a || usado('trabajo', `solo|${a}|${x}`)) continue;
      return { a, b, x };
    }
    throw new Error('casoUnoSolo');
  }
  // [el primero, el otro, el recipiente, género del que llena, género del recipiente] (auditoría, 1 dic: «un caño… abierta», «una cisterna… lo vacía»).
  const LLAVES = [['una llave', 'otra llave', 'un tanque', 'f', 'm'], ['un caño', 'otro caño', 'una cisterna', 'm', 'f'], ['una bomba', 'otra bomba', 'un reservorio', 'f', 'm']];
  const gen = (g, m, f) => (g === 'm' ? m : f);
  const enunJuntos = (c, L) => `${L[0][0].toUpperCase() + L[0].slice(1)} llena ${L[2]} en ${c.a} horas y ${L[1]}, en ${c.b} horas. ${gen(L[3], 'Abiertos los dos', 'Abiertas las dos')} a la vez, ¿en cuántas horas ${gen(L[4], 'lo', 'la')} llenan?`;
  const enunDesague = (c, L) => `${L[0][0].toUpperCase() + L[0].slice(1)} llena ${L[2]} en ${c.a} horas, y un desagüe ${gen(L[4], 'lo', 'la')} vacía en ${c.b} horas. Si está ${gen(L[4], 'vacío', 'vacía')} y se abren los dos, ¿en cuántas horas se llena?`;
  const enunSolo = (c, L) => `${L[0][0].toUpperCase() + L[0].slice(1)} llena ${L[2]} en ${c.a} horas. Con ${L[1]} ${gen(L[3], 'abierto', 'abierta')} a la vez, ${gen(L[4], 'lo', 'la')} llenan en ${c.x} horas. ¿En cuántas horas ${gen(L[4], 'lo', 'la')} llenaría ${gen(L[3], 'el', 'la')} ${L[1]} ${gen(L[3], 'solo', 'sola')}?`;
  const figPregunta = (c, tipo) => tanqueLlaves([], { meta: tipo === 'desague' ? 'A llena y B vacía' : '¿Cuántas horas?', nota: tipo === 'solo' ? `A sola: ${c.a} h · juntas: ${c.x} h` : tipo === 'desague' ? `A llena en ${c.a} h · B vacía en ${c.b} h` : `A sola: ${c.a} h · B sola: ${c.b} h` });
  const unoSobre = l => ({ frac: ['1', [l]] });
  function opcionesJuntos(c) {
    return opcionesNum(c.x, [
      { id: 'suma', valor: c.a + c.b, error: 'RMP207', siFuera: `Es cierto que trabajan las dos, pero juntas tardan menos, no más: lo que se suma es lo que llenan en una hora, 1/${c.a} + 1/${c.b}.` },
      { id: 'promedio', valor: (c.a + c.b) / 2, error: 'RMP208', siFuera: `Buscar un tiempo entre ${c.a} y ${c.b} es la idea, pero juntas tardan menos que la más rápida, ${c.a} horas.` },
      { id: 'rapida', valor: c.a, error: 'RMP209', siFuera: `La llave rápida sola tarda ${c.a} horas; con la otra abierta, cada hora se llena más, así que tardan menos.` },
      { id: 'resta', valor: c.b - c.a, error: 'RMP207', siFuera: 'Comparar los dos tiempos es la idea, pero las horas no se restan: se suman las partes de una hora.' },
    ], ' h');
  }
  function opcionesDesague(c) {
    return opcionesNum(c.x, [
      { id: 'suma', valor: c.a * c.b / (c.a + c.b), error: 'RMP207', siFuera: `Usar lo de una hora es la idea, pero el desagüe quita agua: su 1/${c.b} se resta, no se suma.` },
      { id: 'resta', valor: c.b - c.a, error: 'RMP207', siFuera: `Restar es la idea, pero se restan las partes de una hora, 1/${c.a} − 1/${c.b}, no las horas.` },
      { id: 'llave', valor: c.a, error: 'RMP209', siFuera: `Esa es la llave sola. Con el desagüe abierto se pierde agua cada hora, así que tarda más.` },
    ], ' h');
  }
  function opcionesSolo(c) {
    return opcionesNum(c.b, [
      { id: 'resta', valor: c.a - c.x, error: 'RMP207', siFuera: `Quitar lo de la primera es la idea, pero se quitan partes de una hora: 1/${c.x} − 1/${c.a}, no ${c.a} − ${c.x} horas.` },
      { id: 'juntos', valor: c.a * c.x / (c.a + c.x), error: 'RMP207', siFuera: `Usar 1/${c.a} y 1/${c.x} es la idea, pero la segunda llave hace lo que falta: se restan, no se suman.` },
      { id: 'doble', valor: 2 * c.x, error: 'RMP208', siFuera: `Duplicar el tiempo juntas solo sirve si las dos llaves son iguales; aquí la primera tarda ${c.a} horas.` },
    ], ' h');
  }
  const trabajo = {
    id: 'trabajo',
    titulo: 'Lo que se hace por hora',
    pregunta: '¿Cuánto tardan dos haciendo lo mismo?',
    temas: ['Trabajo y llaves'],
    pieza: PZ,
    aprendizaje: 'Lo que cada uno hace en una hora se suma; el tiempo juntos completa la tarea y es menor que el del más rápido.',
    actividad: 'Elegir la segunda llave y ver cuánto sube el agua del tanque en cada hora.',
    // Lee: el tanque con llaves, a, b y «en una hora». No da el tiempo juntas (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Dos llaves', texto: 'El tanque del colegio se llena con dos llaves, A y B. La llave A sola lo llena en 6 horas. La llave B puede ser más rápida o más lenta.',
          pieza: PZ, dibujo: tanqueLlaves([], { meta: 'A sola: 6 horas' }) },
        { titulo: 'En una hora', texto: ['Si la llave A tarda 6 horas, cada hora llena la misma parte: 1/6 del tanque. Aquí, ', A, ' y ', B, ' son las horas que tarda cada llave sola, y ', X, ', las horas con las dos abiertas.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige la llave B y cuántas horas pasan. Mira cuánto sube el agua en cada hora con las dos abiertas.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La llave A sola llena el tanque en 6 horas. Elige la llave B y abre las dos a la vez.',
      mision: {
        texto: 'Elige la llave B para que, juntas, llenen el tanque justo en 2 horas.',
        logrado: v => v.b === 3 && v.h === 2,
        bien: ['Con B de 3 horas sube medio tanque por hora: lleno en 2 horas.'],
      },
      voz: 'Cada hora suben las dos partes juntas.',
      leyenda: [
        { s: 'A, B', t: 'las dos llaves' },
        { s: '1/6', t: 'lo que llena A en una hora' },
      ],
      controles: [
        { id: 'b', etiqueta: 'B sola tarda', opciones: [2, 3, 4, 6, 12].map(b => ({ valor: b, texto: `${b} h` })), inicio: 12 },
        { id: 'h', etiqueta: 'Horas que pasan', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-h' },
      ],
      dibujo: v => ({ datos: { escena: 'tanque', llaves: ['A', 'B'], capas: capasHoras(6, v.b, v.h) }, estado: {} }),
      lectura: v => [`En 1 hora suben 1/6 + 1/${v.b} = ${fracTxt(v.b + 6, 6 * v.b)} del tanque`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una llave llena un tanque en 4 horas y otra, en 12 horas. Abiertas las dos a la vez, ¿en cuántas horas lo llenan?',
      datos: ['Una llave que tarda 4 horas llena, en cada hora, la misma parte del tanque.'],
      voz: 'Piensa en lo que pasa en una sola hora.',
      opciones: [
        { id: 'suma', texto: '16 horas', error: 'RMP207', siFuera: 'Es cierto que trabajan las dos, pero juntas tardan menos, no más: con las dos abiertas el agua sube más rápido.' },
        { id: 'promedio', texto: '8 horas', error: 'RMP208', siFuera: 'Buscar un tiempo entre 4 y 12 es la idea, pero la llave rápida sola ya tarda 4 horas; con ayuda tarda menos.' },
        { id: 'rapida', texto: '4 horas', error: 'RMP209', siFuera: 'La llave rápida sola tarda 4 horas; con la otra abierta, cada hora se llena un poco más, así que tardan menos.' },
        { id: 'c', texto: '3 horas', correcta: true },
      ],
      dibujo: tanqueLlaves([], { meta: '¿Cuántas horas juntas?', nota: 'A sola: 4 h · B sola: 12 h' }),
      revelar: tanqueLlaves(capasHoras(4, 12, 3), { meta: '¿Cuántas horas juntas?', nota: [{ t: 'Juntas: 3 horas', papel: 'seguro' }] }),
      coincide: 'Coincide: en una hora suben 1/4 + 1/12 = 1/3 del tanque, y tres tercios son 3 horas.',
      noCoincide: 'Revisemos: lo que se suma es lo que llena cada llave en una hora.',
    },
    mira: {
      haz: ['Suma otra hora', 'Llena el tanque', 'Compara con la llave rápida'],
      pieza: PZ,
      datos: { escena: 'tanque', llaves: ['A', 'B'], meta: 'Hora por hora', flechas: true, capas: capasHoras(4, 12, 3, { paso: true, sinRotulo: true }),
        marcas: [{ f: 1 / 3, t: 'Hora 1: 1/3', papel: 'dato' }, { f: 2 / 3, t: 'Hora 2: 2/3', desde: 1 }, { f: 1, t: 'Hora 3: lleno', papel: 'seguro', desde: 2 }] },
      voz: 'Una hora a la vez.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En una hora, la llave A llena 1/4 del tanque y la llave B, 1/12. Juntas suben la suma.', ecuacion: [fr(1, 4), ' + ', fr(1, 12), ' = ', fr(4, 12), ' = ', fr(1, 3)] },
        { estado: { corte: 1 }, texto: 'Cada hora sube otro tercio: después de dos horas, el agua llega a 2/3.' },
        { estado: { corte: 2 }, texto: 'Tres tercios llenan el tanque: juntas tardan 3 horas.', ecuacion: [X, ' = 1 ÷ ', fr(1, 3), ' = ', F('3'), ' h'] },
        { estado: { corte: 2 }, texto: 'Juntas tardan menos que la llave rápida sola, que tarda 4 horas: la ayuda siempre acorta.' },
      ],
    },
    regla: {
      texto: 'Lo que cada uno hace en una hora es 1 entre las horas que tarda solo. Trabajando a la vez, esas partes se suman, y el tiempo juntos es el que completa la tarea entera: 1 entre esa suma.',
      ecuacion: [{ llave: [unoSobre(A)], nota: 'A', color: 'c-o' }, ' + ', { llave: [unoSobre(B)], nota: 'B', color: 'c-i' }, ' = ', { llave: [unoSobre(X)], nota: 'juntos', color: 'c-f' }],
      condicion: 'los dos trabajan a la vez, cada uno a su ritmo de siempre, y la tarea se puede repartir. Un desagüe, que deshace, resta su parte: 1/a − 1/b.',
      voz: 'Se suman las partes, no las horas.',
    },
    // En el mundo (4k). Verificado con búsqueda web el 1 dic (sin abrir el libro): F. P. Brooks, «The Mythical Man-Month»
    // (1975), cap. 2: «The bearing of a child takes nine months, no matter how many women are assigned» (la frase viene de
    // una broma de Theodore von Kármán); la ley de Brooks, sumar gente a un proyecto atrasado lo atrasa más. Brooks dirigió
    // el sistema OS/360 de IBM. Usa la condición de la regla (la tarea se puede repartir). Sin 4, 12 ni 3 (Predice).
    mundo: {
      hecho: 'Nueve personas no hacen en un mes un bebé',
      parrafos: [
        'En 1975, Fred Brooks, que había dirigido el software de las computadoras grandes de IBM, escribió que sumar gente a un proyecto atrasado lo atrasa todavía más. Lo explicó con una frase famosa: un bebé tarda nueve meses, sin importar cuántas mujeres se asignen.',
        ['Sumar lo que cada uno hace en una hora solo vale si la tarea se parte en pedazos que avanzan a la vez. Pintar una pared sí se reparte: si un pintor tarda 8 horas, dos pintores avanzan cada hora',
          { linea: [fr(1, 8), ' + ', fr(1, 8), ' = ', fr(1, 4), ' de la pared'] },
          'En cambio, una tarea que va paso a paso, o enseñar a quien recién llega, no se acorta sumando gente.'],
      ],
      pregunta: {
        texto: 'Un pan necesita 40 minutos de horno. Si dos panaderos lo vigilan a la vez, ¿cuánto tarda en estar listo?',
        opciones: [
          { id: 'c', texto: '40 minutos, igual que con uno', correcta: true },
          { id: 'mitad', texto: '20 minutos: la mitad', error: 'RMP-BROOKS', siFuera: 'Sumar lo que hace cada uno sirve cuando cada uno avanza su parte, pero el horno hornea igual con uno o con dos panaderos mirando.' },
          { id: 'doble', texto: '80 minutos: uno tras otro', error: 'RMP207', siFuera: 'Es cierto que vigilar no acorta el horneado, pero tampoco lo alarga: los dos miran el mismo pan al mismo tiempo.' },
        ],
        porque: 'La regla suma lo que cada uno avanza en una hora, y eso vale si la tarea se reparte. Hornear no se reparte: el pan tarda sus 40 minutos.',
      },
      fuente: 'F. P. Brooks, «The Mythical Man-Month» (1975), cap. 2: la frase de los nueve meses y la ley de Brooks.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3, L = r.elegir(LLAVES);
        if (tipo === 0) {
          const c = casoJuntos(r, [2, 6, 30]);
          return {
            enunciado: enunJuntos(c, L), datos: [D_HORA, D_AB], dibujo: figPregunta(c, 'juntos'),
            pasos: [
              { tipo: 'pide', texto: 'Piden x, las horas con las dos abiertas.' },
              { tipo: 'datos', texto: `En una hora, la primera llena 1/${c.a} y la segunda, 1/${c.b}.` },
              { tipo: 'regla', texto: 'Abiertas a la vez, lo que llenan en una hora se suma; el tiempo juntas es 1 entre esa suma.' },
              { tipo: 'cuentas', texto: 'Sumo las partes de una hora y doy vuelta la fracción.', ecuacion: [fr(1, c.a), ' + ', fr(1, c.b), ' = ', fr(c.a + c.b, c.a * c.b), '  ⇒  ', X, ' = ', F(f0(c.x)), ' h'],
                dibujo: tanqueLlaves(capasHoras(c.a, c.b, Math.ceil(c.x)), { meta: '¿Cuántas horas?', nota: [{ t: `Juntas: ${f0(c.x)} h`, papel: 'seguro' }] }) },
              { tipo: 'sentido', texto: `${f0(c.x)} h es menos que ${c.a} h, lo que tarda la más rápida sola: tiene sentido, porque la otra ayuda.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.x)} h`)],
          };
        }
        if (tipo === 1) {
          const c = casoDesague(r, [2, 8, 20]);
          return {
            enunciado: enunDesague(c, L), datos: [D_HORA, D_AB, D_DESAGUE], dibujo: figPregunta(c, 'desague'),
            pasos: [
              { tipo: 'pide', texto: 'Piden x, las horas hasta llenarse con los dos abiertos.' },
              { tipo: 'datos', texto: `En una hora, se llena 1/${c.a} y el desagüe quita 1/${c.b}.` },
              { tipo: 'regla', texto: 'El desagüe deshace: su parte de una hora se resta de la que llena la llave.' },
              { tipo: 'cuentas', texto: 'Resto las partes de una hora y doy vuelta la fracción.', ecuacion: [fr(1, c.a), ' − ', fr(1, c.b), ' = ', fr(c.b - c.a, c.a * c.b), '  ⇒  ', X, ' = ', F(f0(c.x)), ' h'] },
              { tipo: 'sentido', texto: `${f0(c.x)} h es más que ${c.a} h: el desagüe hace que tarde más que la llave sola.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.x)} h`)],
          };
        }
        const c = casoUnoSolo(r, [6, 20]);
        return {
          enunciado: enunSolo(c, L), datos: [D_HORA, D_AB], dibujo: figPregunta(c, 'solo'),
          pasos: [
            { tipo: 'pide', texto: 'Piden b, las horas de la segunda llave sola.' },
            { tipo: 'datos', texto: `En una hora, la primera llena 1/${c.a}, y las dos juntas, 1/${c.x}.` },
            { tipo: 'regla', texto: 'Lo de las dos juntas en una hora es la suma de lo de cada una: lo de la segunda es lo que falta.' },
            { tipo: 'cuentas', texto: 'Resto y doy vuelta la fracción.', ecuacion: [unoSobre(B), ' = ', fr(1, c.x), ' − ', fr(1, c.a), ' = ', fr(c.a - c.x, c.a * c.x), '  ⇒  ', B, ' = ', F(f0(c.b)), ' h'] },
            { tipo: 'sentido', texto: `Compruebo: 1/${c.a} + 1/${c.b} da 1/${c.x}, y ${f0(c.b)} h es más que las ${c.x} h juntas.` },
          ],
          respuesta: [B, ' = ', F(`${f0(c.b)} h`)],
        };
      },
    },
    // Ahora tú (semilla % 3): 0 las dos juntas · 1 llave y desagüe · 2 cuánto tarda la segunda sola.
    ahoraTu: {
      pieza: PZ,
      voz: 'Piensa en lo que hace cada uno en una hora.',
      generar(s) {
        const r = azar(s), tipo = s % 3, L = r.elegir(LLAVES);
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoJuntos(r, [7, 20, 60]), opcionesJuntos);
          return { pregunta: enunJuntos(c, L), datos: [D_HORA, D_AB], dibujo: figPregunta(c, 'juntos'), opciones: ops,
            solucion: { texto: 'Se suma lo que llena cada una en una hora, y el tiempo juntas es 1 entre esa suma.', ecuacion: [fr(1, c.a), ' + ', fr(1, c.b), ' = ', fr(c.a + c.b, c.a * c.b), '  ⇒  ', X, ' = ', F(`${f0(c.x)} h`)] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoDesague(r, [3, 12, 30]), opcionesDesague);
          return { pregunta: enunDesague(c, L), datos: [D_HORA, D_AB, D_DESAGUE], dibujo: figPregunta(c, 'desague'), opciones: ops,
            solucion: { texto: 'El desagüe resta su parte de una hora.', ecuacion: [fr(1, c.a), ' − ', fr(1, c.b), ' = ', fr(c.b - c.a, c.a * c.b), '  ⇒  ', X, ' = ', F(`${f0(c.x)} h`)] } };
        }
        const { c, ops } = conOpciones(() => casoUnoSolo(r, [8, 30]), opcionesSolo);
        return { pregunta: enunSolo(c, L), datos: [D_HORA, D_AB], dibujo: figPregunta(c, 'solo'), opciones: ops,
          solucion: { texto: 'Lo de la segunda en una hora es lo de las dos menos lo de la primera.', ecuacion: [unoSobre(B), ' = ', fr(1, c.x), ' − ', fr(1, c.a), '  ⇒  ', B, ' = ', F(`${f0(c.b)} h`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Lo que se hace en una hora» ----------
  // Comprobados al cargar (con fracciones exactas: mcm) y aparte en scratchpad e10/rm:
  // 1 → 1/5 · 2 → 4 · 3 → 1/3 · 4 → 5/12 · 5 → 5 · 6 → 2 · 7 → 6 · 8 → 6 · 9 → 6 · 10 → 3 ·
  // 11 → 6 (D) · 12 → 12 (E) · 13 → 30 (A) · 14 → 18 (B) · 15 → 3,6 (C).
  const juntas = (...ts) => 1 / ts.reduce((m, t) => m + 1 / t, 0);
  if (Math.abs(juntas(8, 8) - 4) > 1e-9 || Math.abs(juntas(3, 6) - 2) > 1e-9 || Math.abs(juntas(10, 15) - 6) > 1e-9 || Math.abs(1 / (1 / 4 - 1 / 12) - 6) > 1e-9
    || Math.abs(1 / (1 / 4 - 1 / 12) - 6) > 1e-9 || Math.abs(juntas(6, 10, 15) - 3) > 1e-9 || Math.abs((1 - 2 * (1 / 6 + 1 / 12)) * 12 - 6) > 1e-9
    || Math.abs(1 / (1 / 3 - 1 / 4) - 12) > 1e-9 || Math.abs(1 / (1 / 12 - 1 / 20) - 30) > 1e-9 || Math.abs(1 / (1 / 6 / 3) - 18) > 1e-9
    || Math.abs((1 - 4 / 10) * juntas(10, 15) - 3.6) > 1e-9 || Math.abs(juntas(12, 20) - 7.5) > 1e-9 || Math.abs(2 / 5 * 6 - 2.4) > 1e-9) throw new Error('ejemplos de la idea 4');
  const preg = (meta, nota) => tanqueLlaves([], { meta, nota });
  const EJEMPLOS_TRA = [
    ejemplo({ nivel: 1, titulo: 'Lo que llena en una hora', caso: 'parte|5',
      enunciado: 'Una llave llena un tanque en 5 horas. ¿Qué parte del tanque llena en 1 hora?',
      datos: [D_HORA], figura: preg('Una llave: 5 horas', 'Llena lo mismo en cada hora'),
      solucion: [{ texto: 'En cada hora llena la misma parte, y cinco partes iguales completan el tanque.', ecuacion: ['1 ÷ 5 = ', { frac: [F('1'), F('5')] }] }],
      respuesta: [{ frac: [F('1'), F('5')] }, ' del tanque'] }),
    ejemplo({ nivel: 1, titulo: 'Dos llaves iguales', caso: 'juntos|8|8',
      enunciado: 'Dos llaves iguales llenan, cada una sola, un tanque en 8 horas. Abiertas las dos, ¿en cuántas horas lo llenan?',
      datos: [D_HORA, D_AB], figura: preg('¿Cuántas horas?', 'A sola: 8 h · B sola: 8 h'),
      solucion: [{ texto: 'En una hora llenan 1/8 + 1/8 = 1/4 del tanque: cuatro horas para llenarlo.', ecuacion: [fr(1, 8), ' + ', fr(1, 8), ' = ', fr(1, 4), '  ⇒  ', X, ' = ', F('4'), ' h'] }],
      respuesta: [X, ' = ', F('4 h')] }),
    ejemplo({ nivel: 1, titulo: 'En dos horas', caso: 'dos|6',
      enunciado: 'Una llave llena un tanque en 6 horas. ¿Qué parte del tanque llena en 2 horas?',
      datos: [D_HORA], figura: preg('Una llave: 6 horas', '¿Qué parte llena en 2 horas?'),
      solucion: [{ texto: 'Cada hora llena 1/6; en dos horas, el doble.', ecuacion: ['2 · ', fr(1, 6), ' = ', { frac: [F('1'), F('3')] }] }],
      respuesta: [{ frac: [F('1'), F('3')] }, ' del tanque'] }),
    ejemplo({ nivel: 1, titulo: 'Sumar las partes', caso: 'sumar|4|6',
      enunciado: 'En una hora, la llave A llena 1/4 de un tanque y la llave B, 1/6. ¿Qué parte llenan juntas en una hora?',
      datos: ['Para sumar fracciones, se llevan a un mismo denominador.'], figura: preg('¿Qué parte en una hora?', 'A: 1/4 por hora · B: 1/6 por hora'),
      solucion: [{ texto: 'Juntas suben las dos partes a la vez.', ecuacion: [fr(1, 4), ' + ', fr(1, 6), ' = ', fr(3, 12), ' + ', fr(2, 12), ' = ', { frac: [F('5'), F('12')] }] }],
      respuesta: [{ frac: [F('5'), F('12')] }, ' del tanque'] }),
    ejemplo({ nivel: 1, titulo: 'De la parte al tiempo', caso: 'tiempo|5',
      enunciado: 'Dos llaves abiertas a la vez llenan 1/5 de un tanque en cada hora. ¿En cuántas horas lo llenan?',
      datos: [D_HORA], figura: preg('¿Cuántas horas?', 'Juntas: 1/5 por hora'),
      solucion: [{ texto: 'Si cada hora suben 1/5, se necesitan 5 horas para las cinco partes.', ecuacion: [X, ' = 1 ÷ ', fr(1, 5), ' = ', F('5'), ' h'] }],
      respuesta: [X, ' = ', F('5 h')] }),
    ejemplo({ nivel: 2, titulo: 'Tres y seis horas', caso: 'juntos|3|6',
      enunciado: 'Una llave llena un tanque en 3 horas y otra, en 6 horas. Abiertas las dos a la vez, ¿en cuántas horas lo llenan?',
      datos: [D_HORA, D_AB], figura: preg('¿Cuántas horas?', 'A sola: 3 h · B sola: 6 h'),
      solucion: [{ texto: 'En una hora suben las dos partes juntas.', ecuacion: [fr(1, 3), ' + ', fr(1, 6), ' = ', fr(3, 6), ' = ', fr(1, 2)] },
        { texto: 'Si cada hora sube la mitad, en 2 horas se llena.', ecuacion: [X, ' = 1 ÷ ', fr(1, 2), ' = ', F('2'), ' h'] }],
      respuesta: [X, ' = ', F('2 h')] }),
    ejemplo({ nivel: 2, titulo: 'Dos pintores', caso: 'pintores|10|15',
      enunciado: 'Un pintor pinta un aula en 10 horas y otro, en 15 horas. Trabajando juntos, ¿en cuántas horas la pintan?',
      datos: [D_HORA, D_AB],
      solucion: [{ texto: 'En una hora, el primero pinta 1/10 del aula y el segundo, 1/15.', ecuacion: [fr(1, 10), ' + ', fr(1, 15), ' = ', fr(3, 30), ' + ', fr(2, 30), ' = ', fr(1, 6)] },
        { texto: 'Juntos pintan 1/6 por hora: tardan 6 horas.', ecuacion: [X, ' = ', F('6'), ' h'] }],
      respuesta: [X, ' = ', F('6 h')] }),
    ejemplo({ nivel: 2, titulo: 'Llave y desagüe', caso: 'desague|4|12',
      enunciado: 'Una llave llena un tanque en 4 horas, y un desagüe lo vacía en 12 horas. Si está vacío y se abren los dos, ¿en cuántas horas se llena?',
      datos: [D_HORA, D_AB, D_DESAGUE], figura: preg('A llena y B vacía', 'A llena en 4 h · B vacía en 12 h'),
      solucion: [{ texto: 'En una hora entra 1/4 y sale 1/12.', ecuacion: [fr(1, 4), ' − ', fr(1, 12), ' = ', fr(2, 12), ' = ', fr(1, 6)] },
        { texto: 'Queda 1/6 por hora: se llena en 6 horas.', ecuacion: [X, ' = ', F('6'), ' h'] }],
      respuesta: [X, ' = ', F('6 h')] }),
    ejemplo({ nivel: 2, titulo: 'La segunda sola', caso: 'solo|12|4',
      enunciado: 'Una llave llena un tanque en 12 horas. Con otra llave abierta a la vez, lo llenan en 4 horas. ¿En cuántas horas lo llenaría la otra sola?',
      datos: [D_HORA, D_AB], figura: preg('¿Cuántas horas sola?', 'A sola: 12 h · juntas: 4 h'),
      solucion: [{ texto: 'Lo de la segunda en una hora es lo de las dos menos lo de la primera.', ecuacion: [unoSobre(B), ' = ', fr(1, 4), ' − ', fr(1, 12), ' = ', fr(1, 6)] },
        { texto: 'Si llena 1/6 por hora, sola tarda 6 horas.', ecuacion: [B, ' = ', F('6'), ' h'] }],
      respuesta: [B, ' = ', F('6 h')] }),
    ejemplo({ nivel: 2, titulo: 'Tres llaves', caso: 'tres|6|10|15',
      enunciado: 'Tres llaves llenan un tanque en 6, 10 y 15 horas, cada una sola. Abiertas las tres, ¿en cuántas horas lo llenan?',
      datos: [D_HORA, 'x: las horas con las tres abiertas.'], figura: preg('¿Cuántas horas las tres?', 'Solas: 6 h, 10 h y 15 h'),
      solucion: [{ texto: 'Se suman las tres partes de una hora, con denominador 30.', ecuacion: [fr(5, 30), ' + ', fr(3, 30), ' + ', fr(2, 30), ' = ', fr(10, 30), ' = ', fr(1, 3)] },
        { texto: 'Un tercio por hora: 3 horas.', ecuacion: [X, ' = ', F('3'), ' h'] }],
      respuesta: [X, ' = ', F('3 h')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, E, A, B, C.
    ejemplo({ nivel: 3, titulo: 'Se cierra una llave', caso: 'cierra|6|12|2',
      enunciado: 'La llave A llena un tanque en 6 horas y la B, en 12. Se abren juntas 2 horas y luego se cierra A. ¿Cuántas horas más tarda B en llenarlo?',
      datos: [D_HORA, D_AB], figura: preg('Juntas 2 h, luego solo B', 'A sola: 6 h · B sola: 12 h'),
      alternativas: ['4', '9', '10', '6', '2'], correcta: '6',
      solucion: [{ texto: 'En 2 horas juntas suben 2 · (1/6 + 1/12) = 1/2 del tanque.', ecuacion: ['2 · ', fr(3, 12), ' = ', fr(1, 2)] },
        { texto: 'Falta la otra mitad, y B llena 1/12 por hora.', ecuacion: [fr(1, 2), ' ÷ ', fr(1, 12), ' = ', F('6'), ' h'] }],
      explica: '4 h es lo que tardarían juntas desde vacío; 9 h promedia 6 y 12; 10 h resta 2 de las 12 de B; 2 h son las horas juntas.',
      respuesta: [F('6 horas más')] }),
    ejemplo({ nivel: 3, titulo: 'Un caño y un desagüe', caso: 'desague|3|4',
      enunciado: 'Un caño llena un tanque en 3 horas y un desagüe lo vacía en 4 horas. Si el tanque está vacío y se abren los dos, ¿en cuántas horas se llena?',
      datos: [D_HORA, D_AB, D_DESAGUE], figura: preg('A llena y B vacía', 'A llena en 3 h · B vacía en 4 h'),
      alternativas: ['1,7', '7', '3,5', '1', '12'], correcta: '12',
      solucion: [{ texto: 'En una hora entra 1/3 y sale 1/4.', ecuacion: [fr(1, 3), ' − ', fr(1, 4), ' = ', fr(1, 12)] },
        { texto: 'Queda 1/12 por hora: se llena en 12 horas, mucho más que el caño solo.', ecuacion: [X, ' = ', F('12'), ' h'] }],
      explica: '1,7 h suma las dos partes como si el desagüe llenara; 7 h suma las horas; 3,5 h las promedia; 1 h las resta.',
      respuesta: [X, ' = ', F('12 h')] }),
    ejemplo({ nivel: 3, titulo: 'La obra de dos albañiles', caso: 'obra|20|12',
      enunciado: 'Un albañil hace una obra en 20 días. Con un ayudante, la hacen en 12 días. ¿En cuántos días la haría el ayudante solo?',
      datos: ['Si alguien tarda a días solo, en 1 día hace 1/a de la obra.', 'b: los días del ayudante solo.'],
      alternativas: ['30', '8', '16', '32', '7,5'], correcta: '30',
      solucion: [{ texto: 'Lo del ayudante en un día es lo de los dos menos lo del albañil.', ecuacion: [unoSobre(B), ' = ', fr(1, 12), ' − ', fr(1, 20), ' = ', fr(5, 60), ' − ', fr(3, 60), ' = ', fr(1, 30)] },
        { texto: 'Un treintavo por día: 30 días.', ecuacion: [B, ' = ', F('30'), ' días'] }],
      explica: '8 resta los días; 16 los promedia; 32 los suma; 7,5 suma las partes en vez de restarlas.',
      respuesta: [B, ' = ', F('30 días')] }),
    ejemplo({ nivel: 3, titulo: 'El doble de rápido', caso: 'doble|6',
      enunciado: 'Un obrero es el doble de rápido que otro. Juntos terminan un trabajo en 6 días. ¿En cuántos días lo termina el más lento solo?',
      datos: ['Si alguien tarda a días solo, en 1 día hace 1/a del trabajo.', 'El doble de rápido hace, en un día, el doble que el otro.'],
      alternativas: ['9', '18', '12', '3', '36'], correcta: '18',
      solucion: [{ texto: 'Si el lento hace una parte por día, el rápido hace dos: juntos, tres partes, que son 1/6 del trabajo.', ecuacion: ['3 partes = ', fr(1, 6), '  ⇒  1 parte = ', fr(1, 18)] },
        { texto: 'El lento hace 1/18 por día: tarda 18 días.', ecuacion: [F('18'), ' días'] }],
      explica: '9 días es lo que tarda el rápido; 12 duplica los 6 días juntos; 3 los parte en dos; 36 duplica los 18.',
      respuesta: [F('18 días')] }),
    ejemplo({ nivel: 3, titulo: 'Llega la segunda llave', caso: 'llega|10|15|4',
      enunciado: 'Una llave llena un tanque en 10 horas. Después de 4 horas abierta, se abre otra que lo llena en 15 horas. ¿Cuántas horas más tardan juntas en llenarlo?',
      datos: [D_HORA, D_AB], figura: preg('4 h sola, luego juntas', 'A sola: 10 h · B sola: 15 h'),
      alternativas: ['6', '2,4', '3,6', '10'], correcta: '3,6',
      solucion: [{ texto: 'En 4 horas, la primera llena 4/10 = 2/5; faltan 3/5.', ecuacion: ['1 − ', fr(4, 10), ' = ', fr(3, 5)] },
        { texto: 'Juntas llenan 1/10 + 1/15 = 1/6 por hora; los 3/5 que faltan toman 3/5 ÷ 1/6.', ecuacion: [fr(3, 5), ' ÷ ', fr(1, 6), ' = ', fr(18, 5), ' = ', F('3,6'), ' h'] }],
      explica: '6 h es lo que tardan juntas el tanque entero; 2,4 h llenarían solo 2/5; 10 h es la primera sola.',
      respuesta: [F('3,6 horas más')] }),
  ];
  trabajo.ejemplos = EJEMPLOS_TRA;
  juntar('trabajo', EJEMPLOS_TRA, ['juntos|4|12', 'juntos|6|3']);

  // ====================================================================================================================
  // ---------- Idea 5: el camino no cambia ----------
  // Objeto: la carretera con una combi que hace el mismo viaje dos veces (rm-enunciado, escena «ruta»). Cambia: la rapidez
  // de cada viaje. · Permanece: los 120 km. · Progresa: las horas de cada viaje, marcadas en su tramo. · Se reserva: hallar
  // la distancia con la diferencia de tiempos (Predice). · Debe verse: el mismo camino, partido en más o menos horas.
  // Lector en frío (1 dic): cada viaje con su vehículo; si el rótulo lo nombra («Camión: 60 km/h», «Moto…»), sale de ahí;
  // si no, el de la figura (o.vehiculo) o la combi.
  const VEH = [[/cami[oó]n/i, 'camion'], [/\bauto\b/i, 'auto'], [/\bmoto\b/i, 'moto'], [/\bbus\b/i, 'bus'], [/ciclista|bici/i, 'bici'], [/bote/i, 'bote']];
  const vehiculoDe = t => { const k = VEH.find(([re]) => re.test(String(t || ''))); return k ? k[1] : undefined; };
  const DE_MOVIL = { 'una combi': 'combi', 'un bus': 'bus', 'un camión': 'camion', 'una moto': 'moto', 'un auto': 'auto' };
  const rutaFig = (viajes, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'ruta', origen: 'Salida', destino: 'Llegada',
    viajes: viajes.map(v => Object.assign({ vehiculo: vehiculoDe((v.rotulo && v.rotulo.t) || v.rotulo) || o.vehiculo || 'combi' }, v)) }, o), estado: {} });
  const hTxt = h => `${num(h)} h`;
  function dibujoJ5(v) {
    const t1 = 120 / v.v1, t2 = 120 / v.v2;
    return { datos: { escena: 'ruta', origen: 'Salida', destino: 'Llegada', D: { t: '120 km' }, viajes: [
      { rotulo: { t: `Viaje 1, a ${v.v1} km/h: ${hTxt(t1)}`, papel: 'dato' }, horas: t1, papel: 'dato' },
      { rotulo: { t: `Viaje 2, a ${v.v2} km/h: ${hTxt(t2)}`, papel: 'factor' }, horas: t2, papel: 'factor' }],
      nota: 'Cada raya marca una hora de viaje.' }, estado: {} };
  }
  const D_TIEMPO = 'tiempo = distancia ÷ rapidez (horas = km ÷ km/h).';
  const D_X5 = 'x: la distancia en km.';
  const D_ENC = 'Dos móviles que van uno hacia el otro se acercan, cada hora, la suma de sus rapideces.';
  const D_ALC = 'Uno que persigue a otro por el mismo camino se acerca, cada hora, la diferencia de sus rapideces.';
  const D_MIN = '1 h = 60 min.';
  const MOVIL = ['una combi', 'un bus', 'un camión', 'una moto', 'un auto'];
  // Mismo camino: a v1 (lenta) tarda dif horas más que a v2. x = dif · v1 · v2 / (v2 − v1).
  function casoCamino(r, o) {
    for (let i = 0; i < 800; i++) {
      const v1 = r.elegir(o.vs), v2 = r.elegir(o.vs), dif = r.elegir(o.difs);
      if (v2 <= v1) continue;
      const x = dif * v1 * v2 / (v2 - v1);
      if (!entero(x) || x > 900 || x < 30 || usado('moviles', `camino|${v1}|${v2}|${dif}`)) continue;
      return { v1, v2, dif, x, t1: x / v1, t2: x / v2, m: r.elegir(MOVIL) };
    }
    throw new Error('casoCamino');
  }
  function casoEncuentro(r, o) {
    for (let i = 0; i < 800; i++) {
      const v1 = r.elegir(o.vs), v2 = r.elegir(o.vs), t = r.elegir([1.5, 2, 2.5, 3, 4, 5]), D = (v1 + v2) * t;
      if (v1 === v2 || !entero(D) || usado('moviles', `encuentro|${D}|${v1}|${v2}`)) continue;
      return { v1, v2, t, D };
    }
    throw new Error('casoEncuentro');
  }
  function casoAlcance(r, o) {
    for (let i = 0; i < 800; i++) {
      const v1 = r.elegir(o.vs), v2 = r.elegir(o.vs), t = r.elegir([0.5, 1, 1.5, 2, 3, 4]);
      if (v1 <= v2) continue;
      const d0 = (v1 - v2) * t;
      if (!entero(d0) || usado('moviles', `alcance|${d0}|${v1}|${v2}`)) continue;
      return { v1, v2, t, d0, m: r.elegir(MOVIL) };
    }
    throw new Error('casoAlcance');
  }
  const enunCamino = c => `Por el mismo camino, ${c.m} a ${c.v1} km/h tarda ${c.dif === 0.5 ? 'media hora' : c.dif === 1 ? '1 hora' : `${num(c.dif)} horas`} más que a ${c.v2} km/h. ¿Cuántos km mide el camino?`;
  const enunEncuentro = c => `Dos pueblos están a ${f0(c.D)} km. A la misma hora sale una combi de cada uno, una hacia la otra, a ${c.v1} km/h y a ${c.v2} km/h. ¿En cuántas horas se encuentran?`;
  const enunAlcance = c => `Un camión va a ${c.v2} km/h por una carretera. ${f0(c.d0)} km detrás, por el mismo camino, va ${c.m === 'un camión' ? 'un auto' : c.m} a ${c.v1} km/h. ¿En cuántas horas lo alcanza?`;
  const figCamino = c => rutaFig([{ rotulo: { t: `A ${c.v1} km/h: ${hTxt(c.dif)} más`, papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: `A ${c.v2} km/h`, papel: 'factor' }, horas: 0, papel: 'factor' }], { D: { t: '? km' }, vehiculo: DE_MOVIL[c.m] });
  const figEncuentro = c => rutaFig([{ rotulo: { t: `${c.v1} km/h →`, papel: 'dato' }, largo: c.v1 / (c.v1 + c.v2) * 0.5, papel: 'dato' }, { rotulo: { t: `← ${c.v2} km/h`, papel: 'factor' }, largo: c.v2 / (c.v1 + c.v2) * 0.5, desde: 'der', papel: 'factor' }], { origen: 'Pueblo 1', destino: 'Pueblo 2', D: { t: `${f0(c.D)} km` }, nota: 'El dibujo no está a escala.' });
  const figAlcance = c => rutaFig([{ rotulo: { t: `Delante: ${c.v2} km/h`, papel: 'factor' }, largo: 0.45, papel: 'factor', vehiculo: 'camion' }, { rotulo: { t: `Detrás: ${c.v1} km/h, ${f0(c.d0)} km atrás`, papel: 'dato' }, largo: 0.2, papel: 'dato' }], { origen: 'Carretera', destino: '→', nota: 'El dibujo no está a escala.', vehiculo: c.m === 'un camión' ? 'auto' : DE_MOVIL[c.m] });
  const xSobre = v => ({ frac: [[X], [v]] });
  function opcionesCamino(c) {
    return opcionesNum(c.x, [
      { id: 'resta', valor: c.dif * (c.v2 - c.v1), error: 'RMP210', siFuera: `Usar la diferencia es la idea, pero se restan los tiempos de los dos viajes, no las rapideces: x/${c.v1} − x/${c.v2} = ${num(c.dif)}.` },
      { id: 'media', valor: c.dif * (c.v1 + c.v2) / 2, error: 'RMP211', siFuera: 'Buscar una rapidez entre las dos es la idea, pero la diferencia de tiempos no es el camino a la rapidez media: hay que escribir cada viaje.' },
      { id: 'suma', valor: c.dif * (c.v1 + c.v2), error: 'RMP211', siFuera: 'Las rapideces se suman cuando dos móviles van uno hacia el otro; aquí es un solo camino recorrido dos veces.' },
      { id: 'tiempo', valor: c.t1, error: 'RMP204', siFuera: `Hallaste bien el tiempo del viaje lento, ${num(c.t1)} h, pero se pide la distancia.` },
    ], ' km');
  }
  function opcionesEncuentro(c) {
    return opcionesNum(c.t, [
      { id: 'resta', valor: c.D / Math.abs(c.v1 - c.v2), error: 'RM4', siFuera: 'Comparar las rapideces es la idea, pero al ir uno hacia el otro se acercan la suma de lo que avanza cada uno, no la diferencia.' },
      { id: 'uno', valor: c.D / Math.max(c.v1, c.v2), error: 'RMP215', siFuera: 'Ese es el tiempo de una sola combi haciendo todo el camino; las dos avanzan a la vez, así que tardan menos.' },
      { id: 'media', valor: c.D / ((c.v1 + c.v2) / 2), error: 'RMP211', siFuera: `Usar las dos rapideces es la idea, pero no se promedian: cada hora se acercan ${c.v1} + ${c.v2} km.` },
      { id: 'lenta', valor: c.D / Math.min(c.v1, c.v2), error: 'RMP215', siFuera: 'Ese es el tiempo de la combi lenta sola haciendo todo el camino; la otra también avanza hacia ella.' },
    ], ' h');
  }
  function opcionesAlcance(c) {
    return opcionesNum(c.t, [
      { id: 'suma', valor: c.d0 / (c.v1 + c.v2), error: 'RM4', siFuera: 'Es cierto que los dos se mueven, pero van en el mismo sentido: el de atrás solo descuenta la diferencia de rapideces cada hora.' },
      { id: 'solo', valor: c.d0 / c.v1, error: 'RMP215', siFuera: `En ese tiempo el de atrás recorre ${f0(c.d0)} km, pero el de adelante también avanzó: todavía no lo alcanza.` },
      { id: 'media', valor: c.d0 / ((c.v1 + c.v2) / 2), error: 'RMP211', siFuera: 'Usar las dos rapideces es la idea, pero no se promedian: cada hora se acercan lo que uno va más rápido que el otro.' },
      { id: 'lento', valor: c.d0 / c.v2, error: 'RMP215', siFuera: `Dividir la ventaja es la idea, pero entre lo que se acercan por hora, ${c.v1} − ${c.v2}, no entre la rapidez del camión.` },
    ], ' h');
  }
  const moviles = {
    id: 'moviles',
    titulo: 'El camino no cambia',
    pregunta: '¿Cuándo llega antes el que va más rápido?',
    temas: ['Móviles'],
    pieza: PZ,
    aprendizaje: 'Tiempo es distancia entre rapidez: con el mismo camino se iguala la distancia; al encontrarse, las distancias suman el total.',
    actividad: 'Cambiar la rapidez de dos viajes por el mismo camino y comparar sus horas.',
    // Lee: la combi, v₁, v₂, D. No dice cuánto antes llega el rápido con otros números (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La combi y su camino', texto: 'Una combi hace el mismo viaje de 120 km dos días seguidos. Un día va más lento y otro, más rápido. El camino mide lo mismo los dos días.',
          pieza: PZ, dibujo: rutaFig([{ rotulo: 'La combi sale', largo: 0.14 }], { D: { t: '120 km' } }) },
        { titulo: 'Rapidez', texto: ['La rapidez dice cuántos km avanza en una hora: a 40 km/h, 40 km cada hora. ', V1, ' y ', V2, ' son las rapideces de dos viajes, y ', X, ', la distancia cuando no se conoce.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia la rapidez de cada viaje. Cada raya del tramo es una hora: mira en cuántas horas se parte el mismo camino.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una combi hace dos veces el mismo viaje de 120 km. Elige la rapidez de cada viaje.',
      mision: {
        texto: 'Haz que el viaje 2 llegue justo 1 hora antes que el viaje 1.',
        logrado: v => Math.abs(120 / v.v1 - 120 / v.v2 - 1) < 1e-9,
        bien: ['El camino es el mismo; el viaje rápido se parte en una hora menos.'],
      },
      voz: 'Mismo camino, otra rapidez, otro tiempo.',
      leyenda: [
        { s: V1, t: 'la rapidez del viaje 1' },
        { s: V2, t: 'la rapidez del viaje 2' },
      ],
      controles: [
        { id: 'v1', etiqueta: 'v₁, viaje 1', opciones: [30, 40, 60, 80].map(v => ({ valor: v, texto: `${v} km/h` })), inicio: 60 },
        { id: 'v2', etiqueta: 'v₂, viaje 2', opciones: [30, 40, 60, 80].map(v => ({ valor: v, texto: `${v} km/h` })), inicio: 80 },
      ],
      dibujo: v => dibujoJ5(v),
      lectura: v => { const d = 120 / v.v1 - 120 / v.v2; return [`${hTxt(120 / v.v1)} contra ${hTxt(120 / v.v2)}: `, d > 0 ? `el viaje 2 llega ${hTxt(d)} antes` : d < 0 ? `el viaje 2 llega ${hTxt(-d)} después` : 'llegan juntos']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Por el mismo camino, una combi a 50 km/h llega 1 hora después que a 75 km/h. ¿Cuántos km mide el camino?',
      datos: ['A 50 km/h, la combi avanza 50 km en cada hora.', 'A 75 km/h, avanza 75 km en cada hora.'],
      voz: 'El camino mide lo mismo en los dos viajes.',
      opciones: [
        { id: 'resta', texto: '25 km', error: 'RMP210', siFuera: 'Usar la diferencia es la idea, pero es la de los tiempos, no la de las rapideces: 25 km es lo que el rápido adelanta en una hora.' },
        { id: 'media', texto: '62,5 km', error: 'RMP211', siFuera: 'Buscar una rapidez entre las dos es la idea, pero una hora a la rapidez media no es el camino: cada viaje tarda sus propias horas.' },
        { id: 'c', texto: '150 km', correcta: true },
        { id: 'suma', texto: '125 km', error: 'RMP211', siFuera: 'Las rapideces se suman cuando dos van uno hacia el otro; aquí es un solo camino recorrido dos veces.' },
      ],
      dibujo: rutaFig([{ rotulo: { t: 'A 50 km/h: 1 h más', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'A 75 km/h', papel: 'factor' }, horas: 0, papel: 'factor' }], { D: { t: '? km' } }),
      revelar: rutaFig([{ rotulo: { t: 'A 50 km/h: 3 h', papel: 'dato' }, horas: 3, papel: 'dato' }, { rotulo: { t: 'A 75 km/h: 2 h', papel: 'factor' }, horas: 2, papel: 'factor' }], { D: { t: '150 km', papel: 'seguro' } }),
      coincide: 'Coincide: 150 km a 50 km/h son 3 horas, y a 75 km/h, 2 horas: una hora de diferencia.',
      noCoincide: 'Revisemos: se escribe el tiempo de cada viaje con la misma distancia.',
    },
    mira: {
      haz: ['Mira el viaje rápido', 'Resta los dos tiempos', 'Comprueba con 150 km'],
      pieza: PZ,
      datos: { escena: 'ruta', origen: 'Salida', destino: 'Llegada', D: { t: 'x km' }, viajes: [
        { rotulo: { t: 'A 50 km/h: x/50 horas', papel: 'dato' }, horas: 3, papel: 'dato' },
        { rotulo: { t: 'A 75 km/h: x/75 horas, 1 h menos', papel: 'factor' }, horas: 2, papel: 'factor', desde: 1 }],
        nota: [{ t: 'x = 150 km: 3 h y 2 h', papel: 'seguro', desde: 3 }] },
      voz: 'Un tiempo para cada viaje, con la misma x.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con x km de camino, el viaje a 50 km/h tarda x ÷ 50 horas.', ecuacion: ['tiempo = ', xSobre('50')] },
        { estado: { corte: 1 }, texto: 'El viaje a 75 km/h tarda x ÷ 75 horas, y el lento tarda 1 hora más.', ecuacion: [xSobre('50'), ' − ', xSobre('75'), ' = 1'] },
        { estado: { corte: 2 }, texto: 'Con denominador 150: 3x/150 − 2x/150 es x/150, y eso vale 1.', ecuacion: [{ frac: [[X], '150'] }, ' = 1  ⇒  ', X, ' = ', F('150'), ' km'] },
        { estado: { corte: 3 }, texto: 'Se comprueba: 150 ÷ 50 = 3 h y 150 ÷ 75 = 2 h, una hora de diferencia.' },
      ],
    },
    regla: {
      texto: 'Tiempo es distancia entre rapidez. Si se recorre el mismo camino con dos rapideces, se escribe el tiempo de cada viaje con la misma x y se iguala su diferencia a la del enunciado. Si dos van uno hacia el otro, sus distancias suman el total; si uno persigue al otro, se acerca la diferencia de rapideces cada hora.',
      ecuacion: [{ llave: [xSobre('50')], nota: 'viaje lento', color: 'c-o' }, ' − ', { llave: [xSobre('75')], nota: 'viaje rápido', color: 'c-i' }, ' = 1 h'],
      condicion: 'cada uno va con rapidez constante, en km y km/h, y la diferencia de tiempos va en horas: media hora es 0,5 h y 20 minutos, 1/3 de hora.',
      voz: 'El camino no cambia; cambia el tiempo.',
    },
    // En el mundo (4k). Auditoría, 1 dic: el hecho de España (Real Decreto 303/2011, 110 km/h de marzo a junio de 2011,
    // comprobado) se cambió por uno peruano igual de bueno, como prefiere Gerson. Reglamento Nacional de Tránsito (TUO,
    // D. S. 016-2009-MTC), art. 162, b), «En carreteras»: 100 km/h para automóviles, camionetas y motocicletas y 90 km/h
    // para ómnibus de pasajeros (copias del texto de SUTRAN y Rimac, leídas por búsqueda web: la sesión no abre gob.pe; el
    // D. S. 025-2021-MTC cambió los límites urbanos, no los de carretera). Las cuentas con 360 km y 200 km son propias. Usa
    // la regla del mismo camino. Sin 50, 75, 150 ni 1 hora (Predice).
    mundo: {
      hecho: 'En carretera, el bus va más lento que el auto',
      parrafos: [
        'En el Perú, el Reglamento Nacional de Tránsito pone límites distintos en carretera: un auto puede ir como máximo a 100 km/h, y un ómnibus de pasajeros, a 90 km/h. Si los dos van a su máximo por el mismo camino, el bus siempre llega después.',
        ['Parece que 10 km/h menos hacen perder mucho tiempo. Con la regla se puede medir cuánto, en un viaje de 360 km por el mismo camino:',
          { linea: ['360 ÷ 90 − 360 ÷ 100 = 4 − 3,6 = 0,4 h'] },
          'Son 24 minutos más en un viaje de unas cuatro horas.'],
      ],
      pregunta: {
        texto: 'En una carretera de 200 km, un auto va a 100 km/h y un camión, a 80 km/h. ¿Cuánto más tarda el camión?',
        opciones: [
          { id: 'c', texto: '30 minutos', correcta: true },
          { id: 'resta', texto: '20 minutos', error: 'RMP210', siFuera: 'Comparar es la idea, pero la diferencia de rapideces, 20 km/h, no es un tiempo: se restan las horas de cada viaje.' },
          { id: 'tiempo', texto: '2 horas y media', error: 'RMP204', siFuera: 'Ese es el tiempo del camión: 200 ÷ 80. Se pide cuánto más tarda que el auto, que hace 200 ÷ 100 = 2 horas.' },
        ],
        porque: 'El camión tarda 200 ÷ 80 = 2,5 h y el auto, 200 ÷ 100 = 2 h. La diferencia es 0,5 h, media hora.',
      },
      fuente: 'Reglamento Nacional de Tránsito (TUO, D. S. 016-2009-MTC), art. 162: en carreteras, 100 km/h para automóviles y 90 km/h para ómnibus.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoCamino(r, { vs: [40, 45, 60, 80, 90], difs: [1, 2] });
          return {
            enunciado: enunCamino(c), datos: [D_TIEMPO, D_X5], dibujo: figCamino(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden x, los km del camino.' },
              { tipo: 'datos', texto: `Un viaje a ${c.v1} km/h y otro a ${c.v2} km/h; el lento tarda ${hTxt(c.dif)} más.` },
              { tipo: 'regla', texto: 'El camino es el mismo: escribo el tiempo de cada viaje con la misma x y resto.' },
              { tipo: 'cuentas', texto: 'Igualo la diferencia de tiempos a la del enunciado y despejo.', ecuacion: [xSobre(String(c.v1)), ' − ', xSobre(String(c.v2)), ` = ${num(c.dif)}  ⇒  `, X, ' = ', F(f0(c.x)), ' km'],
                dibujo: rutaFig([{ rotulo: { t: `A ${c.v1} km/h: ${hTxt(c.t1)}`, papel: 'dato' }, horas: c.t1, papel: 'dato' }, { rotulo: { t: `A ${c.v2} km/h: ${hTxt(c.t2)}`, papel: 'factor' }, horas: c.t2, papel: 'factor' }], { D: { t: `${f0(c.x)} km`, papel: 'seguro' } }) },
              { tipo: 'sentido', texto: `Compruebo: ${f0(c.x)} ÷ ${c.v1} = ${num(c.t1)} h y ${f0(c.x)} ÷ ${c.v2} = ${num(c.t2)} h; la diferencia es ${hTxt(c.dif)}.` },
            ],
            respuesta: [X, ' = ', F(`${f0(c.x)} km`)],
          };
        }
        if (tipo === 1) {
          const c = casoEncuentro(r, { vs: [30, 40, 50, 60] });
          return {
            enunciado: enunEncuentro(c), datos: [D_TIEMPO, D_ENC], dibujo: figEncuentro(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden las horas hasta que se encuentran.' },
              { tipo: 'datos', texto: `Los pueblos están a ${f0(c.D)} km; las combis van a ${c.v1} y a ${c.v2} km/h, una hacia la otra.` },
              { tipo: 'regla', texto: 'Van una hacia la otra: cada hora se acercan la suma de sus rapideces, y lo que recorren juntas es el total.' },
              { tipo: 'cuentas', texto: 'Divido el total entre lo que se acercan en una hora.', ecuacion: [`${f0(c.D)} ÷ (${c.v1} + ${c.v2}) = `, F(num(c.t)), ' h'] },
              { tipo: 'sentido', texto: `En ${num(c.t)} h, una recorre ${f0(c.v1 * c.t)} km y la otra, ${f0(c.v2 * c.t)} km: juntas, ${f0(c.D)} km.` },
            ],
            respuesta: [F(`${num(c.t)} h`)],
          };
        }
        const c = casoAlcance(r, { vs: [40, 50, 60, 70] });
        return {
          enunciado: enunAlcance(c), datos: [D_TIEMPO, D_ALC], dibujo: figAlcance(c),
          pasos: [
            { tipo: 'pide', texto: 'Piden las horas hasta que el de atrás alcanza al camión.' },
            { tipo: 'datos', texto: `Ventaja: ${f0(c.d0)} km. El de atrás va a ${c.v1} km/h y el camión, a ${c.v2} km/h.` },
            { tipo: 'regla', texto: 'Van en el mismo sentido: cada hora, la ventaja baja lo que uno va más rápido que el otro.' },
            { tipo: 'cuentas', texto: 'Divido la ventaja entre la diferencia de rapideces.', ecuacion: [`${f0(c.d0)} ÷ (${c.v1} − ${c.v2}) = `, F(num(c.t)), ' h'] },
            { tipo: 'sentido', texto: `En ${num(c.t)} h, el de atrás recorre ${num(c.v1 * c.t)} km y el camión, ${num(c.v2 * c.t)} km: ${f0(c.d0)} km menos.` },
          ],
          respuesta: [F(`${num(c.t)} h`)],
        };
      },
    },
    // Ahora tú (semilla % 3): 0 el mismo camino con dos rapideces · 1 encuentro · 2 alcance.
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe el tiempo de cada viaje con la misma distancia.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoCamino(r, { vs: [30, 45, 50, 60, 70, 90], difs: [0.5, 1, 2, 3] }), opcionesCamino);
          return { pregunta: enunCamino(c), datos: [D_TIEMPO, D_X5], dibujo: figCamino(c), opciones: ops,
            solucion: { texto: 'Cada viaje tarda x entre su rapidez, y el lento tarda la diferencia del enunciado más.', ecuacion: [xSobre(String(c.v1)), ' − ', xSobre(String(c.v2)), ` = ${num(c.dif)}  ⇒  `, X, ' = ', F(`${f0(c.x)} km`)] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoEncuentro(r, { vs: [30, 40, 45, 55, 70, 80, 90] }), opcionesEncuentro);
          return { pregunta: enunEncuentro(c), datos: [D_TIEMPO, D_ENC], dibujo: figEncuentro(c), opciones: ops,
            solucion: { texto: 'Una hacia la otra, cada hora se acercan la suma de sus rapideces.', ecuacion: [`${f0(c.D)} ÷ (${c.v1} + ${c.v2}) = `, F(`${num(c.t)} h`)] } };
        }
        const { c, ops } = conOpciones(() => casoAlcance(r, { vs: [30, 40, 50, 60, 70, 80, 90, 100] }), opcionesAlcance);
        return { pregunta: enunAlcance(c), datos: [D_TIEMPO, D_ALC], dibujo: figAlcance(c), opciones: ops,
          solucion: { texto: 'En el mismo sentido, la ventaja baja cada hora la diferencia de rapideces.', ecuacion: [`${f0(c.d0)} ÷ (${c.v1} − ${c.v2}) = `, F(`${num(c.t)} h`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «El camino no cambia» ----------
  // Comprobados al cargar y aparte en scratchpad e10/rm: 1 → 1,5 · 2 → 210 · 3 → 15 · 4 → 40 · 5 → 120 · 6 → 240 · 7 → 2 ·
  // 8 → 1,5 · 9 → 120 · 10 → 90 · 11 → 12 (E) · 12 → 225 (A) · 13 → 180 (B) · 14 → 30 (C) · 15 → 20 (D).
  if (90 / 60 !== 1.5 || 70 * 3 !== 210 || 45 / 3 !== 15 || 60 * 40 / 60 !== 40 || 240 / 40 - 240 / 60 !== 2 || 180 / (50 + 40) !== 2
    || 30 / (80 - 60) !== 1.5 || 120 / 60 + 120 / 40 !== 5 || 90 / 60 - 90 / 90 !== 0.5 || 60 / 10 - 60 / 15 !== 2 || 60 / 5 !== 12
    || 90 * 400 / (70 + 90) !== 225 || 90 * 60 / (90 - 60) !== 180 || 30 / 20 + 30 / 12 !== 4 || Math.abs(8 / 6 / (12 - 8) * 60 - 20) > 1e-9) throw new Error('ejemplos de la idea 5');
  const EJEMPLOS_MOV = [
    ejemplo({ nivel: 1, titulo: 'El tiempo de un viaje', caso: 'uno|90|60',
      enunciado: 'Una combi recorre 90 km a 60 km/h. ¿Cuántas horas tarda?',
      datos: [D_TIEMPO], figura: rutaFig([{ rotulo: { t: 'A 60 km/h', papel: 'dato' }, horas: 0, papel: 'dato' }], { D: { t: '90 km' } }),
      solucion: [{ texto: 'El tiempo es la distancia entre la rapidez.', ecuacion: ['90 ÷ 60 = ', F('1,5'), ' h'] }],
      respuesta: [F('1,5 h')] }),
    ejemplo({ nivel: 1, titulo: 'La distancia recorrida', caso: 'dist|70|3',
      enunciado: 'Un bus va a 70 km/h durante 3 horas. ¿Cuántos km recorre?',
      datos: ['distancia = rapidez × tiempo.'], figura: rutaFig([{ rotulo: { t: 'A 70 km/h: 3 h', papel: 'dato' }, horas: 3, papel: 'dato' }], { D: { t: '? km' } }),
      solucion: [{ texto: 'Cada hora avanza 70 km; en 3 horas, tres veces eso.', ecuacion: ['70 × 3 = ', F('210'), ' km'] }],
      respuesta: [F('210 km')] }),
    ejemplo({ nivel: 1, titulo: 'La rapidez', caso: 'rap|45|3',
      enunciado: 'Un ciclista recorre 45 km en 3 horas, siempre a la misma rapidez. ¿A cuántos km/h va?',
      datos: ['rapidez = distancia ÷ tiempo.'], figura: rutaFig([{ rotulo: { t: '3 horas', papel: 'dato' }, horas: 3, papel: 'dato' }], { D: { t: '45 km' }, vehiculo: 'bici' }),
      solucion: [{ texto: 'En cada hora recorre la tercera parte de los 45 km.', ecuacion: ['45 ÷ 3 = ', F('15'), ' km/h'] }],
      respuesta: [F('15 km/h')] }),
    ejemplo({ nivel: 1, titulo: 'Minutos y horas', caso: 'min|60|40',
      enunciado: 'Una moto va a 60 km/h. ¿Cuántos km recorre en 40 minutos?',
      datos: ['distancia = rapidez × tiempo.', D_MIN], figura: rutaFig([{ rotulo: { t: 'A 60 km/h: 40 min', papel: 'dato' }, horas: 0, papel: 'dato' }], { D: { t: '? km' } }),
      solucion: [{ texto: '40 minutos son 40/60 de hora.', ecuacion: ['60 × ', fr(40, 60), ' = ', F('40'), ' km'] }],
      respuesta: [F('40 km')] }),
    ejemplo({ nivel: 1, titulo: 'Una hacia la otra', caso: 'acerca|50|70',
      enunciado: 'Dos combis salen a la vez, una hacia la otra, a 50 km/h y a 70 km/h. ¿Cuántos km se acercan en una hora?',
      datos: [D_ENC], figura: rutaFig([{ rotulo: { t: '50 km/h →', papel: 'dato' }, largo: 0.2, papel: 'dato' }, { rotulo: { t: '← 70 km/h', papel: 'factor' }, largo: 0.28, desde: 'der', papel: 'factor' }], { origen: 'Pueblo 1', destino: 'Pueblo 2' }),
      solucion: [{ texto: 'En una hora, una avanza 50 km y la otra 70 km, las dos hacia el medio.', ecuacion: ['50 + 70 = ', F('120'), ' km'] }],
      respuesta: [F('120 km')] }),
    ejemplo({ nivel: 2, titulo: 'Dos horas más', caso: 'camino|40|60|2',
      enunciado: 'Por el mismo camino, un camión a 40 km/h tarda 2 horas más que a 60 km/h. ¿Cuántos km mide el camino?',
      datos: [D_TIEMPO, D_X5], figura: rutaFig([{ rotulo: { t: 'A 40 km/h: 2 h más', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'A 60 km/h', papel: 'factor' }, horas: 0, papel: 'factor' }], { D: { t: '? km' } }),
      solucion: [{ texto: 'Cada viaje tarda x entre su rapidez; el lento, 2 horas más.', ecuacion: [xSobre('40'), ' − ', xSobre('60'), ' = 2'] },
        { texto: 'Con denominador 120: 3x/120 − 2x/120 = x/120.', ecuacion: [{ frac: [[X], '120'] }, ' = 2  ⇒  ', X, ' = ', F('240'), ' km'] }],
      respuesta: [X, ' = ', F('240 km')] }),
    ejemplo({ nivel: 2, titulo: 'El encuentro', caso: 'encuentro|180|50|40',
      enunciado: 'Dos pueblos están a 180 km. A la misma hora sale una combi de cada uno, una hacia la otra, a 50 km/h y a 40 km/h. ¿En cuántas horas se encuentran?',
      datos: [D_TIEMPO, D_ENC], figura: rutaFig([{ rotulo: { t: '50 km/h →', papel: 'dato' }, largo: 0.28, papel: 'dato' }, { rotulo: { t: '← 40 km/h', papel: 'factor' }, largo: 0.22, desde: 'der', papel: 'factor' }], { origen: 'Pueblo 1', destino: 'Pueblo 2', D: { t: '180 km' }, nota: 'El dibujo no está a escala.' }),
      solucion: [{ texto: 'Cada hora se acercan 50 + 40 = 90 km; los 180 km se cubren en:', ecuacion: ['180 ÷ 90 = ', F('2'), ' h'] }],
      respuesta: [F('2 h')] }),
    ejemplo({ nivel: 2, titulo: 'El alcance', caso: 'alcance|30|80|60',
      enunciado: 'Un camión va a 60 km/h. Un auto que está 30 km detrás va a 80 km/h por el mismo camino. ¿En cuántas horas lo alcanza?',
      datos: [D_TIEMPO, D_ALC], figura: rutaFig([{ rotulo: { t: 'Camión: 60 km/h', papel: 'factor' }, largo: 0.45, papel: 'factor' }, { rotulo: { t: 'Auto: 80 km/h, 30 km atrás', papel: 'dato' }, largo: 0.2, papel: 'dato' }], { origen: 'Carretera', destino: '→', nota: 'El dibujo no está a escala.' }),
      solucion: [{ texto: 'Cada hora, el auto descuenta 80 − 60 = 20 km de los 30 de ventaja.', ecuacion: ['30 ÷ 20 = ', F('1,5'), ' h'] }],
      respuesta: [F('1,5 h')] }),
    ejemplo({ nivel: 2, titulo: 'Ida y vuelta', caso: 'idavuelta|60|40|5',
      enunciado: 'Una combi va a un pueblo a 60 km/h y vuelve por el mismo camino a 40 km/h. Entre ida y vuelta tarda 5 horas. ¿A cuántos km está el pueblo?',
      datos: [D_TIEMPO, D_X5], figura: rutaFig([{ rotulo: { t: 'Ida: 60 km/h', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'Vuelta: 40 km/h', papel: 'factor' }, horas: 0, desde: 'der', papel: 'factor' }], { origen: 'Ciudad', destino: 'Pueblo', D: { t: '? km' } }),
      solucion: [{ texto: 'Los dos tiempos, con la misma x, suman 5 horas.', ecuacion: [xSobre('60'), ' + ', xSobre('40'), ' = 5'] },
        { texto: 'Con denominador 120: 2x/120 + 3x/120 = 5x/120.', ecuacion: ['5', X, ' = 600  ⇒  ', X, ' = ', F('120'), ' km'] }],
      respuesta: [X, ' = ', F('120 km')] }),
    ejemplo({ nivel: 2, titulo: 'Media hora antes', caso: 'camino|60|90|0.5',
      enunciado: 'Por el mismo camino, una moto a 90 km/h llega media hora antes que a 60 km/h. ¿Cuántos km mide el camino?',
      datos: [D_TIEMPO, D_X5, D_MIN], figura: rutaFig([{ rotulo: { t: 'A 60 km/h', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'A 90 km/h: media hora antes', papel: 'factor' }, horas: 0, papel: 'factor' }], { D: { t: '? km' } }),
      solucion: [{ texto: 'Media hora es 0,5 h. Con denominador 180, x/60 − x/90 = x/180.', ecuacion: [xSobre('60'), ' − ', xSobre('90'), ' = 0,5  ⇒  ', { frac: [[X], '180'] }, ' = 0,5'] },
        { texto: 'Despejo x.', ecuacion: [X, ' = 0,5 × 180 = ', F('90'), ' km'] }],
      respuesta: [X, ' = ', F('90 km')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, A, B, C, D.
    ejemplo({ nivel: 3, titulo: 'Llegar a las 2 p. m.', caso: 'hora|10|15|2',
      enunciado: 'Un ciclista sale siempre a la misma hora: a 10 km/h llega a las 3 p. m., y a 15 km/h, a la 1 p. m. ¿A qué rapidez llega a las 2 p. m.?',
      datos: [D_TIEMPO, D_X5], figura: rutaFig([{ rotulo: { t: 'A 10 km/h: llega 3 p. m.', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'A 15 km/h: llega 1 p. m.', papel: 'factor' }, horas: 0, papel: 'factor' }], { D: { t: '? km' }, vehiculo: 'bici' }),
      alternativas: ['12,5', '25', '6', '60', '12'], correcta: '12',
      solucion: [{ texto: 'El lento tarda 2 horas más: x/10 − x/15 = 2, así que x/30 = 2 y el camino mide 60 km.', ecuacion: [xSobre('10'), ' − ', xSobre('15'), ' = 2  ⇒  ', X, ' = 60'] },
        { texto: 'A 10 km/h tarda 6 h: sale a las 9 a. m. Para llegar a las 2 p. m. tiene 5 h.', ecuacion: ['60 ÷ 5 = ', F('12'), ' km/h'] }],
      explica: '12,5 promedia las dos rapideces; 25 las suma; 6 son las horas del viaje lento; 60 son los km.',
      respuesta: [F('12 km/h')] }),
    ejemplo({ nivel: 3, titulo: 'Hasta el encuentro', caso: 'encuentro|400|70|90',
      enunciado: 'Dos ciudades están a 400 km. A la misma hora sale un bus de cada una, uno hacia el otro, a 70 km/h y a 90 km/h. ¿Cuántos km recorre el más rápido hasta el encuentro?',
      datos: [D_TIEMPO, D_ENC], figura: rutaFig([{ rotulo: { t: '70 km/h →', papel: 'dato' }, largo: 0.22, papel: 'dato' }, { rotulo: { t: '← 90 km/h', papel: 'factor' }, largo: 0.28, desde: 'der', papel: 'factor' }], { origen: 'Ciudad 1', destino: 'Ciudad 2', D: { t: '400 km' }, nota: 'El dibujo no está a escala.' }),
      alternativas: ['225', '175', '200', '1800', '400'], correcta: '225',
      solucion: [{ texto: 'Cada hora se acercan 70 + 90 = 160 km: se encuentran en 400 ÷ 160 = 2,5 h.', ecuacion: ['400 ÷ 160 = 2,5'] },
        { texto: 'En 2,5 h, el bus de 90 km/h recorre:', ecuacion: ['90 × 2,5 = ', F('225'), ' km'] }],
      explica: '175 km es lo del bus lento; 200 km parte el camino en mitades; 1800 km divide 400 entre la resta de rapideces; 400 km es todo el camino.',
      respuesta: [F('225 km')] }),
    ejemplo({ nivel: 3, titulo: 'La moto sale después', caso: 'despues|60|90|1',
      enunciado: 'Un auto sale de Juliaca a 60 km/h. Una hora después, por el mismo camino, sale una moto a 90 km/h. ¿A cuántos km de Juliaca lo alcanza?',
      datos: [D_TIEMPO, D_ALC, 'distancia = rapidez × tiempo.'], figura: rutaFig([{ rotulo: { t: 'Auto: 60 km/h, sale primero', papel: 'factor' }, largo: 0.3, papel: 'factor' }, { rotulo: { t: 'Moto: 90 km/h, 1 h después', papel: 'dato' }, horas: 0, largo: 0.08, papel: 'dato' }], { origen: 'Juliaca', destino: '→', nota: 'El dibujo no está a escala.' }),
      alternativas: ['120', '180', '2', '60', '36'], correcta: '180',
      solucion: [{ texto: 'En la hora de ventaja, el auto avanza 60 km. La moto los descuenta de 90 − 60 = 30 km por hora.', ecuacion: ['60 ÷ 30 = 2 h'] },
        { texto: 'En esas 2 h, la moto recorre:', ecuacion: ['90 × 2 = ', F('180'), ' km'] }],
      explica: '120 km es lo que el auto recorre en 2 h, sin su hora de ventaja; 2 son las horas; 60 km es la ventaja; 36 km suma las rapideces.',
      respuesta: [F('180 km')] }),
    ejemplo({ nivel: 3, titulo: 'A favor y en contra', caso: 'rio|20|12|4',
      enunciado: 'Un bote recorre un tramo de río a favor de la corriente a 20 km/h y vuelve en contra a 12 km/h. Ida y vuelta tarda 4 horas. ¿Cuántos km mide el tramo?',
      datos: [D_TIEMPO, D_X5], figura: rutaFig([{ rotulo: { t: 'Ida: 20 km/h', papel: 'dato' }, horas: 0, papel: 'dato' }, { rotulo: { t: 'Vuelta: 12 km/h', papel: 'factor' }, horas: 0, desde: 'der', papel: 'factor' }], { origen: 'Muelle', destino: 'Comunidad', D: { t: '? km' }, rio: true, vehiculo: 'bote' }),
      alternativas: ['64', '32', '30', '40', '48'], correcta: '30',
      solucion: [{ texto: 'Los dos tiempos, con la misma x, suman 4 horas.', ecuacion: [xSobre('20'), ' + ', xSobre('12'), ' = 4'] },
        { texto: 'Con denominador 60: 3x/60 + 5x/60 = 8x/60, y eso vale 4.', ecuacion: [{ frac: [['8', X], '60'] }, ' = 4  ⇒  8', X, ' = 240  ⇒  ', X, ' = ', F('30'), ' km'] }],
      explica: '64 usa la rapidez media, 16 km/h, las 4 horas; 32 la usa 2 horas; 40 va solo de ida 2 horas; 48 vuelve 4 horas.',
      respuesta: [X, ' = ', F('30 km')] }),
    ejemplo({ nivel: 3, titulo: 'Diez minutos de ventaja', caso: 'ventaja|8|12|10',
      enunciado: 'Una corredora sale a 8 km/h. Diez minutos después, por la misma pista, sale otra a 12 km/h. ¿En cuántos minutos la alcanza la segunda?',
      datos: [D_TIEMPO, D_ALC, D_MIN],
      alternativas: ['10', '4', '15', '20'], correcta: '20',
      solucion: [{ texto: 'En 10 minutos, la primera avanza 8 × 10/60 = 4/3 km.', ecuacion: ['8 × ', fr(10, 60), ' = ', fr(4, 3), ' km'] },
        { texto: 'La segunda descuenta 12 − 8 = 4 km por hora.', ecuacion: [fr(4, 3), ' ÷ 4 = ', fr(1, 3), ' h = ', F('20'), ' min'] }],
      explica: '10 min es la ventaja; 4 min divide entre la suma de rapideces; 15 min multiplica 10 por 12 y divide entre 8.',
      respuesta: [F('20 min')] }),
  ];
  moviles.ejemplos = EJEMPLOS_MOV;
  juntar('moviles', EJEMPLOS_MOV, ['camino|50|75|1']);

  // ====================================================================================================================
  // ---------- Idea 6: si costara menos, compraría más ----------
  // Objeto: el estante de la librería, con cuadernos y su precio (rm-enunciado, escena «estante»). Cambia: el precio de un
  // cuaderno. · Permanece: los S/ 120 que se gastan. · Progresa: cuántos cuadernos alcanzan a ese precio y a S/ 2 menos.
  // · Se reserva: plantear con la cantidad como incógnita y descartar la raíz negativa (Predice, Mira). · Debe verse: el
  // gasto no cambia; si el precio baja, la cantidad sube.
  const estanteFig = (repisas, o = {}) => ({ pieza: PZ, datos: Object.assign({ escena: 'estante', repisas }, o), estado: {} });
  function dibujoJ6(v) {
    const n1 = 120 / v.p, n2 = 120 / (v.p - 2);
    return { datos: { escena: 'estante', meta: 'Con S/ 120 para cuadernos', repisas: [
      { rotulo: { t: `A S/ ${v.p}: ${f0(n1)} cuadernos`, papel: 'factor' }, n: n1, papel: 'factor' },
      { rotulo: `A S/ ${v.p - 2}: ${f0(n2)} cuadernos`, n: n2 }] }, estado: {} };
  }
  const D_GASTO = 'gasto = precio de uno × cantidad; G: el gasto, p: el precio, n: la cantidad.';
  const D_IGUAL = 'En la compra real y en la imaginada, el gasto es el mismo.';
  const D_FACT = 'Si (x − r)(x + s) = 0, entonces x = r o x = −s.';
  // Cada cosa con un precio creíble en soles (auditoría, 1 dic: salían lapiceros de S/ 48 y libros de S/ 3).
  const COSAS6 = [['cuadernos', 'cuaderno', 3, 15], ['lapiceros', 'lapicero', 1, 6], ['polos', 'polo', 10, 45], ['libros', 'libro', 10, 60], ['pelotas', 'pelota', 10, 50]];
  // Compra real: n a p soles (G = n·p). Imaginada: precio p − r (o p + r) y cantidad n + m (o n − m), el mismo gasto.
  function casoCompra(r, o) {
    for (let i = 0; i < 2000; i++) {
      const n = r.ent(o.n[0], o.n[1]), p = r.ent(o.p[0], o.p[1]), G = n * p, rb = r.ent(1, o.r || 6);
      const p2 = o.mas ? p + rb : p - rb;
      if (p2 <= 0) continue;
      const n2 = G / p2;
      if (!entero(n2) || n2 === n || Math.abs(n2 - n) > 15 || usado('cuadratica', `${o.mas ? 'mas' : 'menos'}|${G}|${rb}|${Math.abs(n2 - n)}`)) continue;
      const posibles = COSAS6.filter(k => p >= k[2] && p <= k[3]);
      if (!posibles.length) continue;
      const [cosas, cosa] = r.elegir(posibles);
      return { n, p, G, rb, p2, n2, m: Math.abs(n2 - n), mas: !!o.mas, cosas, cosa };
    }
    throw new Error('casoCompra');
  }
  const enunCompra = (c, pide) => `Con S/ ${f0(c.G)} se compraron ${c.cosas}. Si cada ${c.cosa} costara S/ ${c.rb} ${c.mas ? 'más' : 'menos'}, se habrían comprado ${c.m} ${c.mas ? 'menos' : 'más'}. ${pide === 'p' ? `¿Cuánto costó cada ${c.cosa}?` : `¿Cuántos ${c.cosas} se compraron?`}`.replace('¿Cuántos pelotas', '¿Cuántas pelotas');
  const figCompra = c => estanteFig([{ rotulo: { t: `Con S/ ${f0(c.G)}: ? ${c.cosas}`, papel: 'factor' }, n: '?', papel: 'factor' }, { rotulo: `A S/ ${c.rb} ${c.mas ? 'más' : 'menos'}: ${c.m} ${c.mas ? 'menos' : 'más'}`, n: '?' }]);
  // La ecuación en n: n · p = G y (n ± m)(p ∓ r) = G dan r·n² ± r·m·n − m·G = 0 (con el signo de cada caso).
  function ecCompra(c) {
    const sn = c.mas ? '−' : '+', sp = c.mas ? '+' : '−';
    return ['(', X, ` ${sn} ${c.m})(`, { frac: [String(f0(c.G)), [X]] }, ` ${sp} ${c.rb}) = ${f0(c.G)}`];
  }
  function cuadTxt(c) {
    // r·n² ± r·m·n − m·G = 0, dividida entre r cuando se puede.
    const b = (c.mas ? -1 : 1) * c.m, k = c.m * c.G / c.rb;
    return [X, `² ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}`, X, ` − ${f0(k)} = 0`];   // con 1, «x² − x − 56», no «− 1x»
  }
  const otraRaiz = c => -(c.mas ? -c.m : c.m) - c.n;   // suma de raíces = −b
  function opcionesCantidad(c) {
    return opcionesNum(c.n, [
      { id: 'imaginada', valor: c.n2, error: 'RMP212', siFuera: `Planteaste bien las dos compras, pero ${f0(c.n2)} ${c.cosas} son los de la compra imaginada, a S/ ${c.p2}.` },
      { id: 'cambio', valor: c.m, error: 'RMP213', siFuera: `${c.m} es lo que ${c.mas ? 'faltaría' : 'se agregaría'}, no lo que se compró.` },
      { id: 'precio', valor: c.p, error: 'RMP214', siFuera: `Resolviste bien, pero S/ ${c.p} es el precio de cada ${c.cosa}; se pide la cantidad.` },
      { id: 'raiz', valor: Math.abs(otraRaiz(c)), error: 'RMP212', siFuera: 'Ese número es la otra raíz sin su signo: la raíz es negativa, y una cantidad no puede serlo.' },
    ]);
  }
  function opcionesPrecio(c) {
    return opcionesNum(c.p, [
      { id: 'imaginado', valor: c.p2, error: 'RMP212', siFuera: `Planteaste bien, pero S/ ${c.p2} es el precio de la compra imaginada.` },
      { id: 'cantidad', valor: c.n, error: 'RMP214', siFuera: `Hallaste bien la cantidad, ${f0(c.n)}, pero se pide el precio de cada ${c.cosa}: ${f0(c.G)} ÷ ${f0(c.n)}.` },
      { id: 'cambio', valor: c.rb, error: 'RMP213', siFuera: `S/ ${c.rb} es cuánto ${c.mas ? 'subiría' : 'bajaría'} el precio, no el precio.` },
      { id: 'otra', valor: c.G / c.n2, error: 'RMP212', siFuera: 'Ese es el precio con la cantidad de la compra imaginada.' },
    ], '', 4).map(o => Object.assign(o, { texto: `S/ ${o.texto}` }));
  }
  const compras = {
    id: 'cuadratica',
    titulo: 'Si costara menos, compraría más',
    pregunta: '¿Qué cambia si el precio baja y el gasto no?',
    temas: ['Compras y ecuación cuadrática'],
    pieza: PZ,
    aprendizaje: 'El gasto es precio por cantidad en la compra real y en la imaginada; se igualan y se descarta la raíz sin sentido.',
    actividad: 'Cambiar el precio de los cuadernos y contar cuántos alcanzan con el mismo dinero.',
    // Lee: el estante, G, p y n, la compra imaginada. No da la ecuación (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Los cuadernos del aula', texto: 'Para el aula se juntaron S/ 120 y se van a comprar cuadernos iguales en la librería. Cuántos alcanzan depende del precio de cada uno.',
          pieza: PZ, dibujo: estanteFig([{ rotulo: { t: 'Con S/ 120: ? cuadernos', papel: 'factor' }, n: '?', papel: 'factor' }]) },
        { titulo: 'Gasto, precio y cantidad', texto: [G, ' es el gasto, lo que se paga en total; ', Pp, ', el precio de uno, y n, cuántos se compran. Si cada cuaderno cuesta S/ 6, con S/ 120 alcanzan 20.'] },
        { titulo: 'La compra imaginada', texto: 'Muchos problemas dicen «si costara menos, habría comprado más». Esa compra no pasó: se imagina con el mismo dinero. Mira cómo cambian los cuadernos que alcanzan.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Con S/ 120 se compran cuadernos. Elige el precio y compáralo con una compra a S/ 2 menos.',
      mision: {
        texto: 'Busca el precio con el que, a S/ 2 menos, alcanzan 5 cuadernos más.',
        logrado: v => 120 / (v.p - 2) - 120 / v.p === 5,
        bien: ['A S/ 8 alcanzan 15 cuadernos; a S/ 6, 20: cinco más.'],
      },
      voz: 'El dinero es el mismo; el precio manda.',
      leyenda: [
        { s: Pp, t: 'el precio de un cuaderno' },
        { s: G, t: 'el gasto, S/ 120' },
      ],
      controles: [{ id: 'p', etiqueta: 'Precio p', opciones: [4, 5, 6, 8, 10, 12].map(p => ({ valor: p, texto: `S/ ${p}` })), inicio: 12 }],
      dibujo: v => dibujoJ6(v),
      lectura: v => [G, ` = 120: ${f0(120 / v.p)} cuadernos a S/ ${v.p} y ${f0(120 / (v.p - 2))} a S/ ${v.p - 2}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con S/ 60 compré lapiceros iguales. Si cada uno costara S/ 1 menos, habría comprado 10 más. ¿Cuántos lapiceros compré?',
      datos: ['Si cada lapicero cuesta S/ 4, con S/ 60 se compran 15.'],
      voz: 'El dinero es el mismo en las dos compras.',
      opciones: [
        { id: 'imaginada', texto: '30 lapiceros', error: 'RMP212', siFuera: 'Es cierto que en la compra imaginada son 30, a S/ 2 cada uno. Pero la pregunta es por la compra real, con 10 lapiceros menos.' },
        { id: 'cambio', texto: '10 lapiceros', error: 'RMP213', siFuera: '10 son los lapiceros que se agregarían, no los que se compraron.' },
        { id: 'precio', texto: '3 lapiceros', error: 'RMP214', siFuera: 'S/ 3 es el precio de cada lapicero; con ese precio, S/ 60 compran 20.' },
        { id: 'c', texto: '20 lapiceros', correcta: true },
      ],
      dibujo: estanteFig([{ rotulo: { t: 'Con S/ 60: ? lapiceros', papel: 'factor' }, n: '?', papel: 'factor' }, { rotulo: 'A S/ 1 menos: 10 más', n: '?' }]),
      revelar: estanteFig([{ rotulo: { t: 'A S/ 3: 20 lapiceros', papel: 'factor' }, n: 20, papel: 'factor' }, { rotulo: 'A S/ 2: 30 lapiceros', n: 30 }], { nota: [{ t: 'Compré 20, a S/ 3 cada uno', papel: 'seguro' }] }),
      coincide: 'Coincide: 20 a S/ 3 son S/ 60, y 30 a S/ 2 también.',
      noCoincide: 'Revisemos: el gasto se escribe con la compra real y con la imaginada.',
    },
    mira: {
      haz: ['Imagina la otra compra', 'Ordena la ecuación', 'Elige la que sirve'],
      pieza: PZ,
      datos: { escena: 'estante', meta: 'Con S/ 60, dos compras', repisas: [
        { rotulo: { t: 'Real: x lapiceros', papel: 'factor' }, n: '?', papel: 'factor' }, { rotulo: 'Imaginada: x + 10, a S/ 1 menos', n: '?' }],
        nota: [{ t: 'Compré 20, a S/ 3 cada uno', papel: 'seguro', desde: 3 }] },
      voz: 'Dos compras, un mismo gasto.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con x lapiceros por S/ 60, cada uno cuesta 60 ÷ x soles.', ecuacion: [Pp, ' = ', { frac: ['60', [X]] }] },
        { estado: { corte: 1 }, texto: 'En la compra imaginada hay x + 10 lapiceros, a 1 sol menos, y el gasto sigue en 60.', ecuacion: ['(', X, ' + 10)(', { frac: ['60', [X]] }, ' − 1) = 60'] },
        { estado: { corte: 2 }, texto: 'Se multiplica por x y se ordena: sale una ecuación cuadrática, que se factoriza.', ecuacion: [X, '² + 10', X, ' − 600 = 0  ⇒  (', X, ' − 20)(', X, ' + 30) = 0'] },
        { estado: { corte: 3 }, texto: 'x = 20 o x = −30. Una cantidad de lapiceros no es negativa: se compraron 20, a S/ 3.', ecuacion: [X, ' = ', F('20')] },
      ],
    },
    regla: {
      texto: 'El gasto es precio por cantidad, en la compra real y en la imaginada («si costara menos, habría comprado más»). Se escribe el gasto de las dos maneras y se igualan. Suele salir una ecuación cuadrática: de sus dos raíces, se queda la que es una cantidad o un precio posible.',
      ecuacion: [{ llave: [Pp, ' · n'], nota: 'real' }, ' = ', { llave: ['(', Pp, ' − 1)(n + 10)'], nota: 'imaginada' }],
      condicion: 'el gasto es el mismo en las dos compras (aquí, S/ 60); las cantidades son enteros positivos y los precios, positivos. Una raíz negativa se descarta, porque nadie compra una cantidad negativa de cosas.',
      voz: 'Cuenta el gasto dos veces y quédate con la raíz posible.',
    },
    // En el mundo (4k). Verificado con búsqueda web el 1 dic (sin abrir las páginas): el «promedio del costo» (dollar-cost
    // averaging), invertir un monto fijo a intervalos regulares, compra más unidades cuando el precio baja (Morningstar,
    // Britannica Money, FINRA «The Benefits and Limitations of Dollar-Cost Averaging»); Benjamin Graham lo recomienda en
    // «The Intelligent Investor» (cap. 5 de la ed. de 1973, con el plan de compras mensuales de la Bolsa de Nueva York, que
    // es de 1954). Auditoría, 1 dic: el año 1949 de la primera edición no se pudo confirmar para este pasaje y se quitó. Las cuentas con 100, 20 y 5 son propias. Usa la regla (gasto = precio × cantidad,
    // el gasto fijo). Sin 60, 20, 30 ni 10 de la Predice en la cuenta.
    mundo: {
      hecho: 'Comprar con el mismo monto cada mes baja el costo',
      parrafos: [
        'Quien ahorra comprando acciones o una moneda extranjera puede hacerlo de dos maneras: comprar siempre la misma cantidad o gastar siempre el mismo monto. Con el mismo monto, cuando el precio baja se compran más unidades, y cuando sube, menos. El inversionista Benjamin Graham recomendó esta costumbre en su libro «El inversionista inteligente».',
        ['Por ejemplo, si se gastan S/ 100 dos meses, con precios de S/ 25 y S/ 4 por unidad, se compran:',
          { linea: ['100 ÷ 25 + 100 ÷ 4 = 4 + 25 = 29 unidades'] },
          'Son 29 unidades por S/ 200, así que cada una sale a menos de S/ 7, y el promedio de los dos precios es S/ 14,50.'],
      ],
      pregunta: {
        texto: 'Ana gasta S/ 60 en manzanas dos semanas seguidas: una semana a S/ 6 el kilo y otra a S/ 4. ¿Cuánto le costó cada kilo, en promedio?',
        opciones: [
          { id: 'c', texto: 'S/ 4,80', correcta: true },
          { id: 'prom', texto: 'S/ 5,00: el promedio de los precios', error: 'RMP-PROM', siFuera: 'Promediar los precios funcionaría si comprara los mismos kilos, pero con S/ 4 compra más kilos que con S/ 6, y esos kilos baratos pesan más.' },
          { id: 'gasto', texto: 'S/ 2,40', error: 'RMP214', siFuera: 'Dividir entre los 25 kilos está bien, pero el gasto es de las dos semanas: S/ 120, no S/ 60.' },
        ],
        porque: 'Compra 60 ÷ 6 = 10 kilos y 60 ÷ 4 = 15 kilos: 25 kilos por S/ 120. Cada kilo sale a 120 ÷ 25 = 4,80 soles.',
      },
      fuente: 'B. Graham, «The Intelligent Investor» (ed. revisada de 1973, cap. 5); FINRA, «The Benefits and Limitations of Dollar-Cost Averaging».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const c = casoCompra(r, tipo === 2 ? { n: [6, 20], p: [5, 30], mas: true, r: 5 } : { n: [6, 20], p: [5, 30], r: 5 });
        const pide = tipo === 1 ? 'p' : 'n', neg = otraRaiz(c);
        return {
          enunciado: enunCompra(c, pide), datos: [D_GASTO, D_IGUAL, D_FACT], dibujo: figCompra(c),
          pasos: [
            { tipo: 'pide', texto: pide === 'p' ? `Piden el precio de cada ${c.cosa}. Primero hallo x, cuántos se compraron.` : `Piden x, cuántos ${c.cosas} se compraron.` },
            { tipo: 'datos', texto: `Compra real: x ${c.cosas} por S/ ${f0(c.G)}, a ${f0(c.G)}/x cada uno. Imaginada: x ${c.mas ? '−' : '+'} ${c.m} ${c.cosas}, a S/ ${c.rb} ${c.mas ? 'más' : 'menos'}.` },
            { tipo: 'regla', texto: 'El gasto es el mismo en las dos compras: lo escribo con la imaginada y lo igualo.', ecuacion: ecCompra(c) },
            { tipo: 'cuentas', texto: `Multiplico por x, ordeno y factorizo: las raíces son ${f0(c.n)} y ${f0(neg)}.`, ecuacion: cuadTxt(c).concat(['  ⇒  ', X, ' = ', pide === 'p' ? f0(c.n) : F(f0(c.n))]).concat(pide === 'p' ? [SEP, Pp, ` = ${f0(c.G)} ÷ ${f0(c.n)} = `, F(f0(c.p))] : []),
              dibujo: estanteFig([{ rotulo: { t: `A S/ ${c.p}: ${f0(c.n)} ${c.cosas}`, papel: 'factor' }, n: c.n, papel: 'factor' }, { rotulo: `A S/ ${c.p2}: ${f0(c.n2)} ${c.cosas}`, n: c.n2 }], { nota: [{ t: pide === 'p' ? `Cada ${c.cosa}: S/ ${c.p}` : `Se compraron ${f0(c.n)}`, papel: 'seguro' }] }) },
            { tipo: 'sentido', texto: `La raíz ${f0(neg)} se descarta: x cuenta ${c.cosas}, y no se compran ${f0(neg)} ${c.cosas}. Compruebo: ${f0(c.n)} × ${c.p} = ${f0(c.G)} y ${f0(c.n2)} × ${c.p2} = ${f0(c.G)}.` },
          ],
          respuesta: pide === 'p' ? [Pp, ' = ', F(`S/ ${c.p}`)] : [X, ' = ', F(`${f0(c.n)} ${c.cosas}`)],
        };
      },
    },
    // Ahora tú (semilla % 3): 0 la cantidad real · 1 el precio real · 2 «si costara más, compraría menos».
    ahoraTu: {
      pieza: PZ,
      voz: 'Escribe el gasto de la compra real y de la imaginada.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        const o = tipo === 2 ? { n: [8, 40], p: [3, 50], mas: true, r: 10 } : { n: [8, 40], p: [3, 50], r: 10 };
        const { c, ops } = conOpciones(() => casoCompra(r, o), tipo === 1 ? opcionesPrecio : opcionesCantidad);
        const pide = tipo === 1 ? 'p' : 'n';
        return {
          pregunta: enunCompra(c, pide), datos: [D_GASTO, D_IGUAL, D_FACT], dibujo: figCompra(c), opciones: ops,
          solucion: { texto: `El gasto, S/ ${f0(c.G)}, es el mismo en las dos compras; de las raíces ${f0(c.n)} y ${f0(otraRaiz(c))}, la negativa se descarta, porque x cuenta ${c.cosas} y no puede ser negativa.`,
            ecuacion: ecCompra(c).concat(['  ⇒  ', X, ' = ', f0(c.n)]).concat(pide === 'p' ? [SEP, Pp, ' = ', F(`S/ ${c.p}`)] : []) },
        };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Si costara menos, compraría más» ----------
  // Comprobados al cargar y aparte en scratchpad e10/rm (sympy resuelve n·p = G y la compra imaginada):
  // 1 → 60 · 2 → 15 · 3 → 25 · 4 → 5 · 5 → 3 y −5 · 6 → 8 · 7 → 6 · 8 → 15 · 9 → 10 · 10 → 20 ·
  // 11 → 12 (A) · 12 → 12 (B) · 13 → 10 (C) · 14 → 80 (D) · 15 → 20 (E).
  const compraOk = (G, n, p, dp, dn) => n * p === G && (n + dn) * (p + dp) === G;
  if (12 * 5 !== 60 || 90 / 6 !== 15 || 150 / 6 !== 25 || 120 / 6 - 120 / 8 !== 5 || 3 * 3 + 2 * 3 - 15 !== 0 || 25 - 10 - 15 !== 0
    || !compraOk(96, 8, 12, -4, 4) || !compraOk(72, 12, 6, 3, -4) || !compraOk(200, 10, 20, -10, 10) || !compraOk(300, 15, 20, -5, 5)
    || !compraOk(360, 12, 30, -6, 3) || !compraOk(240, 12, 20, -5, 4) || !compraOk(120, 12, 10, 5, -4) || !compraOk(1200, 15, 80, -20, 5)
    || !compraOk(600, 20, 30, 10, -5) || !compraOk(60, 20, 3, -1, 10) || !compraOk(120, 15, 8, -2, 5)) throw new Error('ejemplos de la idea 6');
  const rep = (t, n, papel) => Object.assign({ rotulo: papel ? { t, papel } : t, n }, papel ? { papel } : {});
  const EJEMPLOS_COM = [
    ejemplo({ nivel: 1, titulo: 'El gasto', caso: 'gasto|12|5',
      enunciado: 'Se compran 12 cuadernos a S/ 5 cada uno. ¿Cuánto se gasta?',
      datos: [D_GASTO], figura: estanteFig([rep('12 cuadernos a S/ 5', 12, 'factor')]),
      solucion: [{ texto: 'El gasto es el precio de uno por la cantidad.', ecuacion: [G, ' = 5 × 12 = ', F('60')] }],
      respuesta: [G, ' = ', F('S/ 60')] }),
    ejemplo({ nivel: 1, titulo: 'Cuántos alcanzan', caso: 'cuantos|90|6',
      enunciado: 'Con S/ 90, ¿cuántos cuadernos de S/ 6 se pueden comprar?',
      datos: [D_GASTO], figura: estanteFig([rep('Con S/ 90, a S/ 6: ?', '?', 'factor')]),
      solucion: [{ texto: 'La cantidad es el gasto entre el precio de uno.', ecuacion: ['n = 90 ÷ 6 = ', F('15')] }],
      respuesta: [F('15 cuadernos')] }),
    ejemplo({ nivel: 1, titulo: 'El precio de uno', caso: 'precio|150|6',
      enunciado: 'Con S/ 150 se compraron 6 polos iguales. ¿Cuánto costó cada uno?',
      datos: [D_GASTO], figura: estanteFig([rep('6 polos por S/ 150', 6, 'factor')]),
      solucion: [{ texto: 'El precio es el gasto entre la cantidad.', ecuacion: [Pp, ' = 150 ÷ 6 = ', F('25')] }],
      respuesta: [Pp, ' = ', F('S/ 25')] }),
    ejemplo({ nivel: 1, titulo: 'Si costara menos', caso: 'menos|120|8|6',
      enunciado: 'Con S/ 120 se compran cuadernos de S/ 8. Si cada uno costara S/ 6, ¿cuántos cuadernos más se comprarían?',
      datos: [D_GASTO, D_IGUAL], figura: estanteFig([rep('A S/ 8', '?', 'factor'), rep('A S/ 6', '?')], { meta: 'Con S/ 120' }),
      solucion: [{ texto: 'Con el mismo gasto: 120 ÷ 8 = 15 cuadernos y 120 ÷ 6 = 20.', ecuacion: ['20 − 15 = ', F('5')] }],
      respuesta: [F('5 cuadernos más')] }),
    ejemplo({ nivel: 1, titulo: 'Las dos raíces', caso: 'raices|2|15',
      enunciado: 'Al plantear una compra salió x² + 2x − 15 = 0, con x la cantidad de libros. ¿Cuáles son sus raíces y cuál es la respuesta?',
      datos: [D_FACT], figura: estanteFig([rep('x libros', '?', 'factor')]),
      solucion: [{ texto: 'Se factoriza: dos números que multiplicados dan −15 y sumados dan 2.', ecuacion: ['(', X, ' − 3)(', X, ' + 5) = 0'] },
        { texto: 'Las raíces son 3 y −5; una cantidad de libros no es negativa.', ecuacion: [X, ' = ', F('3')] }],
      respuesta: [X, ' = ', F('3 libros')] }),
    ejemplo({ nivel: 2, titulo: 'Cuatro soles menos', caso: 'menos|96|4|4',
      enunciado: 'Con S/ 96 se compraron cuadernos. Si cada uno costara S/ 4 menos, se habrían comprado 4 más. ¿Cuántos se compraron?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 96: ? cuadernos', '?', 'factor'), rep('A S/ 4 menos: 4 más', '?')]),
      solucion: [{ texto: 'Con x cuadernos, cada uno cuesta 96/x. La compra imaginada gasta lo mismo.', ecuacion: ['(', X, ' + 4)(', { frac: ['96', [X]] }, ' − 4) = 96'] },
        { texto: 'Multiplico por x y ordeno: x² + 4x − 96 = 0, que se factoriza.', ecuacion: ['(', X, ' − 8)(', X, ' + 12) = 0  ⇒  ', X, ' = ', F('8')] }],
      respuesta: [X, ' = ', F('8 cuadernos')] }),
    ejemplo({ nivel: 2, titulo: 'Tres soles más', caso: 'mas|72|3|4',
      enunciado: 'Con S/ 72 se compraron cuadernos. Si cada uno costara S/ 3 más, se habrían comprado 4 menos. ¿Cuánto costó cada uno?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 72: ? cuadernos', '?', 'factor'), rep('A S/ 3 más: 4 menos', '?')]),
      solucion: [{ texto: 'Con x cuadernos: (x − 4)(72/x + 3) = 72, que da x² − 4x − 96 = 0.', ecuacion: ['(', X, ' − 12)(', X, ' + 8) = 0  ⇒  ', X, ' = 12'] },
        { texto: 'Cada uno costó el gasto entre la cantidad.', ecuacion: [Pp, ' = 72 ÷ 12 = ', F('6')] }],
      respuesta: [Pp, ' = ', F('S/ 6')] }),
    ejemplo({ nivel: 2, titulo: 'Descartar la raíz', caso: 'descartar|15|20',
      enunciado: 'Al plantear la compra de x polos salió (x − 15)(x + 20) = 0. ¿Cuántos polos se compraron?',
      datos: [D_FACT], figura: estanteFig([rep('x polos', '?', 'factor')]),
      solucion: [{ texto: 'Las raíces son 15 y −20. Una cantidad de polos no puede ser negativa.', ecuacion: [X, ' = ', F('15')] }],
      respuesta: [X, ' = ', F('15 polos')] }),
    ejemplo({ nivel: 2, titulo: 'Diez soles menos', caso: 'menos|200|10|10',
      enunciado: 'Con S/ 200 se compraron polos. Si cada uno costara S/ 10 menos, se habrían comprado 10 más. ¿Cuántos se compraron?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 200: ? polos', '?', 'factor'), rep('A S/ 10 menos: 10 más', '?')]),
      solucion: [{ texto: 'Con x polos: (x + 10)(200/x − 10) = 200, que da x² + 10x − 200 = 0.', ecuacion: ['(', X, ' − 10)(', X, ' + 20) = 0  ⇒  ', X, ' = ', F('10')] },
        { texto: 'Compruebo: 10 a S/ 20 y 20 a S/ 10 cuestan S/ 200.' }],
      respuesta: [X, ' = ', F('10 polos')] }),
    ejemplo({ nivel: 2, titulo: 'El precio de la caja', caso: 'menos|300|5|5',
      enunciado: 'Un comerciante compró cajas de fruta por S/ 300. Si cada caja costara S/ 5 menos, habría comprado 5 más. ¿Cuánto costó cada caja?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 300: ? cajas', '?', 'factor'), rep('A S/ 5 menos: 5 más', '?')]),
      solucion: [{ texto: 'Con x cajas: (x + 5)(300/x − 5) = 300, que da x² + 5x − 300 = 0.', ecuacion: ['(', X, ' − 15)(', X, ' + 20) = 0  ⇒  ', X, ' = 15'] },
        { texto: 'Cada caja costó el gasto entre las cajas.', ecuacion: [Pp, ' = 300 ÷ 15 = ', F('20')] }],
      respuesta: [Pp, ' = ', F('S/ 20')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, B, C, D, E.
    ejemplo({ nivel: 3, titulo: 'Los libros de la biblioteca', caso: 'menos|360|6|3',
      enunciado: 'Una biblioteca gastó S/ 360 en libros iguales. Si cada libro hubiera costado S/ 6 menos, habría comprado 3 libros más. ¿Cuántos libros compró?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 360: ? libros', '?', 'factor'), rep('A S/ 6 menos: 3 más', '?')]),
      alternativas: ['12', '15', '3', '30', '24'], correcta: '12',
      solucion: [{ texto: 'Con x libros: (x + 3)(360/x − 6) = 360, que da x² + 3x − 180 = 0.', ecuacion: ['(', X, ' − 12)(', X, ' + 15) = 0  ⇒  ', X, ' = ', F('12')] },
        { texto: 'Compruebo: 12 libros a S/ 30 y 15 libros a S/ 24 cuestan S/ 360.' }],
      explica: '15 son los libros de la compra imaginada; 3 los que se agregarían; 30 y 24 son los precios, el real y el imaginado.',
      respuesta: [X, ' = ', F('12 libros')] }),
    ejemplo({ nivel: 3, titulo: 'La cuota de la excursión', caso: 'cuota|240|5|4',
      enunciado: 'Un grupo paga S/ 240 por una excursión, en partes iguales. Si fueran 4 personas más, cada una pagaría S/ 5 menos. ¿Cuántas personas son?',
      datos: ['cuota = total ÷ personas.', 'x: cuántas personas son; el total es el mismo con más personas.', D_FACT],
      alternativas: ['16', '12', '20', '15', '4'], correcta: '12',
      solucion: [{ texto: 'Con x personas, la cuota es 240/x; con 4 más, 5 soles menos.', ecuacion: ['(', X, ' + 4)(', { frac: ['240', [X]] }, ' − 5) = 240'] },
        { texto: 'Ordeno y divido entre 5: x² + 4x − 192 = 0.', ecuacion: ['(', X, ' − 12)(', X, ' + 16) = 0  ⇒  ', X, ' = ', F('12')] }],
      explica: '16 es la otra raíz sin su signo (y las personas con 4 más); 20 y 15 son las cuotas; 4 son las personas que se agregarían.',
      respuesta: [X, ' = ', F('12 personas')] }),
    ejemplo({ nivel: 3, titulo: 'Si costara más', caso: 'mas|120|5|4',
      enunciado: 'Con S/ 120 se compraron cuadernos. Si cada uno costara S/ 5 más, se habrían comprado 4 menos. ¿Cuánto costó cada cuaderno?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 120: ? cuadernos', '?', 'factor'), rep('A S/ 5 más: 4 menos', '?')]),
      alternativas: ['15', '12', '10', '8', '5'], correcta: '10',
      solucion: [{ texto: 'Con x cuadernos: (x − 4)(120/x + 5) = 120, que da x² − 4x − 96 = 0.', ecuacion: ['(', X, ' − 12)(', X, ' + 8) = 0  ⇒  ', X, ' = 12'] },
        { texto: 'Cada cuaderno costó el gasto entre la cantidad.', ecuacion: [Pp, ' = 120 ÷ 12 = ', F('10')] }],
      explica: '15 es el precio imaginado; 12 y 8 son las cantidades, la real y la imaginada; 5 es lo que subiría el precio.',
      respuesta: [Pp, ' = ', F('S/ 10')] }),
    ejemplo({ nivel: 3, titulo: 'Los sacos de papa', caso: 'menos|1200|20|5',
      enunciado: 'Por S/ 1200 se compraron sacos de papa. Si cada saco costara S/ 20 menos, se habrían comprado 5 sacos más. ¿Cuánto costó cada saco?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 1200: ? sacos', '?', 'factor'), rep('A S/ 20 menos: 5 más', '?')], { meta: 'Sacos en la tienda' }),
      alternativas: ['15', '20', '100', '80', '60'], correcta: '80',
      solucion: [{ texto: 'Con x sacos, cada uno cuesta 1200/x, y la compra imaginada gasta lo mismo.', ecuacion: ['(', X, ' + 5)(', { frac: ['1200', [X]] }, ' − 20) = 1200'] },
        { texto: 'Abro el producto y resto 1200 a los dos lados.', ecuacion: ['−20', X, ' + ', { frac: ['6000', [X]] }, ' − 100 = 0'] },
        { texto: 'Multiplico por x, divido todo entre −20 y factorizo; la raíz −20 se descarta. Cada saco cuesta el gasto entre los sacos.', ecuacion: [X, '² + 5', X, ' − 300 = 0  ⇒  (', X, ' − 15)(', X, ' + 20) = 0  ⇒  ', X, ' = 15', SEP, Pp, ' = 1200 ÷ 15 = ', F('80')] }],
      explica: '15 y 20 son las cantidades, la real y la imaginada; 100 suma los S/ 20 en vez de restarlos; 60 es el precio imaginado.',
      respuesta: [Pp, ' = ', F('S/ 80')] }),
    ejemplo({ nivel: 3, titulo: 'Las pelotas del colegio', caso: 'mas|600|10|5',
      enunciado: 'Con S/ 600 un colegio compró pelotas. Si cada una costara S/ 10 más, habría comprado 5 menos. ¿Cuántas pelotas compró?',
      datos: [D_GASTO, D_IGUAL, D_FACT], figura: estanteFig([rep('Con S/ 600: ? pelotas', '?', 'factor'), rep('A S/ 10 más: 5 menos', '?')]),
      alternativas: ['15', '30', '25', '40', '20'], correcta: '20',
      solucion: [{ texto: 'Con x pelotas: (x − 5)(600/x + 10) = 600, que da x² − 5x − 300 = 0.', ecuacion: ['(', X, ' − 20)(', X, ' + 15) = 0  ⇒  ', X, ' = ', F('20')] },
        { texto: 'Compruebo: 20 pelotas a S/ 30 y 15 a S/ 40 cuestan S/ 600.' }],
      explica: '15 es la otra raíz sin su signo (y la compra imaginada); 30 y 40 son los precios; 25 suma los 5 en vez de restarlos.',
      respuesta: [X, ' = ', F('20 pelotas')] }),
  ];
  compras.ejemplos = EJEMPLOS_COM;
  juntar('cuadratica', EJEMPLOS_COM, ['menos|60|1|10', 'menos|120|2|5']);

  // ---------- Glosario ----------
  const GLOSARIO = [
    { termino: 'incógnita', simbolo: 'x', def: 'La cantidad que no se conoce y que se busca; se nombra con una letra para plantear la ecuación.',
      formas: ['incógnita', 'incógnitas'], simple: 'Lo que no sabes y quieres saber, con una letra.',
      ejemplos: ['En «¿cuántas bancas hay?», la incógnita es el número de bancas.', 'Si x son los soles que tenía Ana, x es la incógnita.', 'Una ecuación puede tener una incógnita a cada lado: 3x + 4 = 5x − 2.'] },
    { termino: 'plantear', def: 'Escribir con una igualdad lo que dice un enunciado, con letras para lo que no se conoce.',
      formas: ['plantear', 'plantea', 'planteo', 'planteas', 'planteamos'], simple: 'Pasar lo que dice una frase a una ecuación.',
      ejemplos: ['«El doble de un número es 18» se plantea 2x = 18.', '«Tengo 5 soles más que tú» se plantea y = x + 5.', 'Plantear bien es escribir lo mismo de dos maneras y unirlas con «=».'] },
    { termino: 'resto', def: 'Lo que queda de una cantidad después de usar, gastar o sacar una parte.',
      formas: ['resto', 'del resto'], simple: 'Lo que sobra después de usar una parte.',
      ejemplos: ['De 20 caramelos se comen 5: el resto son 15.', 'Si se gasta 1/4 del sueldo, el resto son los 3/4.', 'De un rollo de 50 m se cortan 8 m: el resto mide 42 m.'] },
    { termino: 'igualar', def: 'Escribir con «=» que dos expresiones valen lo mismo, porque cuentan la misma cantidad de dos maneras.',
      formas: ['igualar', 'iguala', 'igualan', 'igualo'], simple: 'Poner «=» entre dos cuentas de lo mismo.',
      ejemplos: ['Una caja de 12 huevos en 2 filas: 2 · 6 = 12.', 'Dos billetes de S/ 10 valen lo que cuatro monedas de S/ 5: 2 · 10 = 4 · 5.', 'Si x + 7 y 2x cuentan lo mismo, se iguala x + 7 = 2x.'] },
    { termino: 'sobrar', def: 'Quedar fuera de un reparto: personas sin asiento o bancas sin nadie.',
      formas: ['sobra', 'sobran', 'sobrar'], simple: 'Quedar de más después de repartir.',
      ejemplos: ['30 alumnos en grupos de 4: 7 grupos llenos y sobran 2.', 'Si 20 lápices se dan de 6 en 6, sobran 2 lápices.', 'Con 5 sillas para 3 personas, sobran 2 sillas.'] },
    { termino: 'cuadro de edades', def: 'Tabla con una fila por persona y una columna por momento (antes, hoy, después), con cada edad.',
      formas: ['cuadro de edades', 'cuadro'], simple: 'Una tabla de quién tiene cuántos años y cuándo.',
      ejemplos: ['Fila de Rosa: 12, 15 y 21; fila de Lucía: 6, 9 y 15.', 'Columnas: «hace 3 años», «hoy» y «dentro de 6».', 'Una celda con «?» es la edad que se busca.'] },
    { termino: 'diferencia de edades', simbolo: 'd', def: 'Cuántos años le lleva una persona a otra; es la misma en cualquier momento.',
      formas: ['diferencia de edades', 'la diferencia'], simple: 'Cuántos años le lleva uno al otro.',
      ejemplos: ['Una madre de 40 y su hija de 12 se llevan 28 años.', 'Dos primos de 7 y 5 años se llevan 2.', 'Gemelos: diferencia de edades 0.'] },
    { termino: 'ritmo', def: 'Lo que alguien hace en una unidad de tiempo, siempre igual: la parte de la tarea en una hora.',
      formas: ['ritmo', 'ritmos'], simple: 'Cuánto avanza alguien en cada hora.',
      ejemplos: ['Quien lava 30 platos en una hora tiene un ritmo de 30 platos por hora.', 'Una llave que llena el tanque en 5 horas: ritmo de 1/5 por hora.', 'Dos ritmos iguales juntos avanzan el doble por hora.'] },
    { termino: 'desagüe', def: 'Salida por donde se va el agua de un tanque; en un problema, quita una parte en cada hora.',
      formas: ['desagüe', 'desagües'], simple: 'El hueco por donde se va el agua.',
      ejemplos: ['Un lavadero con el tapón abierto pierde agua por el desagüe.', 'Un desagüe que vacía el tanque en 8 horas quita 1/8 por hora.', 'Con llave y desagüe abiertos, el tanque se llena más lento.'] },
    { termino: 'rapidez', simbolo: 'v', medida: 'km/h', def: 'Cuántos km avanza algo en una hora, si va siempre igual de rápido.',
      formas: ['rapidez', 'rapideces'], simple: 'Cuánto avanza algo en cada hora.',
      ejemplos: ['Una combi a 60 km/h avanza 60 km en una hora.', 'Quien camina a 5 km/h tarda 2 horas en 10 km.', 'A más rapidez, el mismo camino toma menos horas.'] },
    { termino: 'encuentro', def: 'Momento en que dos móviles que van uno hacia el otro llegan al mismo punto.',
      formas: ['encuentro', 'encuentran', 'encontrarse'], simple: 'Cuando dos que vienen de frente se cruzan.',
      ejemplos: ['Dos buses que salen de Puno y de Juliaca se cruzan en el camino.', 'Hasta el encuentro, las dos distancias suman el total.', 'Dos amigos caminan desde sus casas hasta verse a medio camino.'] },
    { termino: 'alcance', def: 'Momento en que un móvil que persigue a otro por el mismo camino llega a su lado.',
      formas: ['alcance', 'alcanza', 'alcanzarlo'], simple: 'Cuando el que va detrás llega al de adelante.',
      ejemplos: ['Un auto rápido alcanza a un camión lento en la carretera.', 'Una corredora que sale después alcanza a la que salió antes.', 'Si los dos van igual de rápido, no hay alcance.'] },
    { termino: 'gasto', simbolo: 'G', medida: 'S/', def: 'Lo que se paga en total por una compra: el precio de uno por la cantidad.',
      formas: ['gasto', 'gastos'], simple: 'Todo lo que pagas en una compra.',
      ejemplos: ['Tres panes de S/ 0,40: gasto de S/ 1,20.', 'Con un gasto fijo de S/ 20, a más precio, menos cosas.', 'Ocho cuadernos de S/ 5: gasto de S/ 40.'] },
    { termino: 'compra imaginada', def: 'La compra que no pasó y que el enunciado propone con otro precio («si costara…»), con el mismo dinero.',
      formas: ['compra imaginada', 'imaginada'], simple: 'Una compra de «qué pasaría si», con el mismo dinero.',
      ejemplos: ['«Si cada polo costara S/ 5 menos…» describe una compra imaginada.', 'En la compra imaginada cambian el precio y la cantidad, no el dinero.', 'La compra real y la imaginada se igualan por el gasto.'] },
    { termino: 'raíz', def: 'Valor de la letra que hace cierta una ecuación; una cuadrática puede tener dos.',
      formas: ['raíz', 'raíces'], simple: 'Un número que hace cierta la ecuación.',
      ejemplos: ['x² = 9 tiene dos raíces: 3 y −3.', 'x + 4 = 10 tiene una sola raíz: 6.', 'Si x cuenta personas, una raíz negativa se descarta.'] },
  ];
  const IDEAS = [traducir, repartos, edad, trabajo, moviles, compras];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.planteo-de-ecuaciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-enunciado.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/app/sala/holo-fichero.js', '/contenido/escenas/razonamiento-matematico/planteo-de-ecuaciones.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      x: 'la cantidad que se busca; cada ejercicio dice cuál es',
      y: 'una segunda cantidad que se busca, cuando hay dos',
      R: 'lo que queda al final',
      d: 'la diferencia de edades',
      t: 'los años que pasan',
      a: 'las horas que tarda el primero solo',
      b: 'las horas que tarda el segundo solo',
      v: 'la rapidez',
      D: 'la distancia total entre dos puntos',
      p: 'el precio de una unidad',
      n: 'cuántas unidades se compran',
      G: 'el gasto: lo que se paga en total',
    },
    // Glosario (docs/teoria.md, 4d): las palabras que esta unidad estrena en el curso, de 2 a 3 por idea, con «simple» y
    // tres ejemplos que no traen la respuesta de ninguna predicción.
    glosario: GLOSARIO,
    historia: {
      texto: 'En el siglo IX, al-Khwarizmi escribió en Bagdad un libro que ordenó cómo resolver ecuaciones y cómo usarlas en repartos y medidas. Lo escribía todo con palabras: la x y el signo igual llegaron siglos después. Plantear es eso: escribir con una igualdad lo que una frase dice.',
      pregunta: '¿Cómo escribirías una ecuación solo con palabras?',
      fuente: { titulo: 'Al-Khwarizmi · MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/' },
    },
    ideas: IDEAS,
  };
});
