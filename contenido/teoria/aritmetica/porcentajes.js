/*
 * Teoría de «Tanto por ciento y operaciones comerciales» (aritmetica.porcentajes). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 14 del plan de calidad (docs/plan-calidad.md §7), tercera unidad de la rama de
 * proporcionalidad de aritmética, después de «Magnitudes proporcionales y reparto».
 * Propuesta: docs/etapa14/propuesta-aritmetica.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: antes de calcular, pregunta «¿de qué?»: cada porcentaje tiene su base.
 *   1. base «La base del porcentaje» (el aula de 5.º) · 2. variacion «Aumentos, descuentos y variación» (la mochila) ·
 *   3. sucesivos «Cambios sucesivos» (la casaca con dos cupones) · 4. costo-venta «Costo, venta y ganancia» (la chompa del
 *   puesto) · 5. grupos «Porcentaje de grupos juntos» (5.º A y 5.º B) · 6. igv «El IGV y el precio final» (la boleta).
 * Laboratorio: la mesa 3D «Tres medidas que cambian» (Mesa 8, 22 dic), de la idea sucesivos; las demás ideas aportan su juego.
 * base, variacion, sucesivos, costo-venta e igv conservan su id con otra Predice; grupos es nueva; se fue el laboratorio
 * (cadena, ganancia). Avance: REHECHAS_E6 en nucleo/avance.js (prediccionPJ, estudiadaPJ).
 * No repite Magnitudes proporcionales (balanza, tanque, olla, cuadrilla, sobres, taxi, la lejía al 5 %) ni Razones.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-porcentaje fija sus papeles y porcentajes.test.js lo
 * comprueba):
 *   o naranja ... la base: B, el precio de antes P₀, el costo Pc, el valor de venta V, el aula entera
 *   i turquesa .. el porcentaje p y su factor (1 + p/100), la tasa del IGV
 *   f violeta ... lo que se pide y su resultado; en las figuras, solo al resolver
 *   tinta ....... la parte A, la ganancia G y el IGV I cuando son datos; los alumnos marcados. Sin verde ni carmín.
 * Letras (letras): B, A, p, P₀, P₁, P₂, Pc, PL, Pv, G, V, I, T, y A₁, B₁, A₂, B₂ de dos grupos. «×» y «÷», nunca «·».
 * Errores: AR1, AR2 (documentados), AR3, AR4 (parciales), AR5 (hipótesis) y PC-* (hipótesis de esta unidad), en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Tanto por ciento y operaciones comerciales (3 dic)».
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: reconocer de qué cantidad se toma un porcentaje y hallar la parte, la base o el porcentaje.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla la base de una parte dada en porcentaje, y lo que queda tras quitar un % del resto.
 *   Orden de atención: 1.º el aula y sus marcados · 2.º la lectura (marcados de todos → %) · 3.º el total del aula.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿el 25 % son 25?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-porcentaje';
  // Números con coma decimal; los de cuatro cifras sin espacio (1000, no «1 000»).
  const sinEsp = (v, t) => (Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t);
  const f0 = v => sinEsp(v, Kit.formatear(v, 0));
  const f1 = v => sinEsp(v, Kit.formatear(v, 1));
  const f2 = v => sinEsp(v, Kit.formatear(v, 2));
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const r2 = v => Math.round(v * 100) / 100;
  // Soles: entero sin decimales («S/ 20»), si no, con dos («S/ 10,50»).
  const solT = v => (entero(v) ? f0(v) : sinEsp(v, Kit.formatear(r2(v), 2).replace(/,(\d)$/, ',$10')));
  const sol = v => `S/ ${solT(v)}`;
  // Porcentaje: hasta dos decimales; si no es exacto con dos, con uno y «≈» (quien lo use lo pone).
  const exacto2 = v => Math.abs(v - r2(v)) < 1e-9;
  const pctT = v => (exacto2(v) ? f2(v) : f1(v));
  const pct = v => `${exacto2(v) ? '' : '≈ '}${pctT(v)} %`;
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // la base
  const I = t => ({ v: 'c-i', t: String(t) });   // el porcentaje y su factor
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const fr = (p, q) => ({ frac: [p, q] });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(z => z._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su letra.
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) z.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      z.alternativas = o.alternativas;
      z._errores = o.errores || null;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto: negritas(texto) })));
      const letra = 'ABCDE'[o.alternativas.indexOf(o.correcta)];
      if (o.respuesta[0] && o.respuesta[0].negrita !== letra) throw new Error(`ejemplo «${o.titulo}»: la respuesta no dice la letra ${letra}`);
    }
    return z;
  }
  // Opciones: la correcta y los errores que dan un valor distinto y posible. Cada distractor guarda su valor (_v) para la
  // prueba que rehace la cuenta del error.
  function opciones(correcta, distractores, fmt, max = 4, o = {}) {
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }];
    for (const z of distractores) {
      if (!z || !Number.isFinite(z.valor) || z.valor <= 0 || (o.max !== undefined && z.valor > o.max) || (o.enteros && !entero(z.valor)) || vistos.has(fmt(z.valor)) || ops.length >= max) continue;
      if (Math.abs(z.valor - correcta) < 0.02 * Math.abs(correcta)) continue;   // ningún distractor a menos del 2 % (lección 15)
      vistos.add(fmt(z.valor)); ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor });
    }
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let c, o;
    for (let i = 0; i < 300; i++) { c = caso(); o = ops(c); if (o.length >= min) return { c, ops: o }; }
    return { c, ops: o };
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (!(Math.abs(a - b) < 1e-9)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  const mezclar = (r, xs) => { const a = xs.slice(); for (let j = a.length - 1; j > 0; j--) { const t = Math.floor(r() * (j + 1)); [a[j], a[t]] = [a[t], a[j]]; } return a; };
  // Datos que se repiten (una línea cada uno; docs/teoria.md, punto 13 del contrato).
  const D_PCT = 'p % = p/100: por ejemplo, 35 % = 0,35.';
  const D_PARTE = 'El p % de B es A = p/100 × B.';

  // ====================================================================================================================
  // ---------- Idea 1: la base del porcentaje ----------
  // Objeto de la primera pantalla: el aula de 5.º, un alumno por figura (arit-porcentaje, escena «aula»). Cambia: cuántos
  // alumnos tiene el aula y cuántos se marcan. · Permanece: el porcentaje se toma del aula entera. · Progresa: la lectura
  // (marcados de todos → %). · Se reserva: hallar la base cuando no se ve (Predice). · Debe verse: el mismo número de
  // marcados es otro porcentaje en otra aula.
  const aulaFig = (B, A, o = {}) => fig({ escena: 'aula', alumnos: B, marcados: A, titulo: o.titulo || 'Aula de 5.º', rotulo: o.rotulo, pie: o.pie, desconocido: o.desconocido, cajaTexto: o.cajaTexto, marcaDesde: o.marcaDesde });
  // Contextos de «la parte» y «la base»: uno(B, p) y dos(A, p) son las dos maneras de contar el mismo caso.
  const CTX_B = {
    taller: { u: 'alumnos', Bs: [120, 160, 200, 240, 300, 360, 400, 480],
      uno: (B, p) => `En un colegio de ${B} alumnos, el ${p} % va al taller de danza.`, pideA: '¿Cuántos alumnos van al taller?',
      dos: (A, p) => `En un colegio, ${A} alumnos van al taller de danza, y son el ${p} % del colegio.`, pideB: '¿Cuántos alumnos tiene el colegio?' },
    encuesta: { u: 'personas', Bs: [200, 250, 300, 400, 500, 600, 800],
      uno: (B, p) => `En una encuesta a ${B} personas, el ${p} % dijo que va al trabajo en bicicleta.`, pideA: '¿Cuántas personas dijeron eso?',
      dos: (A, p) => `En una encuesta, ${A} personas dijeron que van al trabajo en bicicleta: el ${p} % de los encuestados.`, pideB: '¿A cuántas personas encuestaron?' },
    ahorro: { u: 'soles', soles: true, Bs: [1200, 1500, 1600, 1800, 2000, 2400, 2500],
      uno: (B, p) => `Rosa gana ${sol(B)} al mes y ahorra el ${p} %.`, pideA: '¿Cuánto ahorra al mes?',
      dos: (A, p) => `Rosa ahorra ${sol(A)} al mes, que es el ${p} % de lo que gana.`, pideB: '¿Cuánto gana al mes?' },
    semillas: { u: 'semillas', Bs: [200, 240, 300, 400, 500, 600],
      uno: (B, p) => `De ${B} semillas de quinua sembradas, germinó el ${p} %.`, pideA: '¿Cuántas semillas germinaron?',
      dos: (A, p) => `De unas semillas de quinua sembradas, germinaron ${A}: el ${p} % de las sembradas.`, pideB: '¿Cuántas semillas se sembraron?' },
    biblioteca: { u: 'libros', Bs: [400, 500, 600, 800, 900, 1200],
      uno: (B, p) => `Una biblioteca tiene ${B} libros, y el ${p} % está prestado.`, pideA: '¿Cuántos libros están prestados?',
      dos: (A, p) => `En una biblioteca hay ${A} libros prestados, que son el ${p} % de sus libros.`, pideB: '¿Cuántos libros tiene la biblioteca?' },
    carrera: { u: 'corredores', Bs: [120, 160, 240, 300, 360, 400],
      uno: (B, p) => `En una carrera de ${B} corredores, el ${p} % llegó a la meta antes de una hora.`, pideA: '¿Cuántos corredores llegaron antes de una hora?',
      dos: (A, p) => `En una carrera, ${A} corredores llegaron a la meta antes de una hora: el ${p} % de los que corrieron.`, pideB: '¿Cuántos corrieron?' },
  };
  const PS_B = [5, 15, 20, 25, 30, 40, 45, 60, 75, 80];
  const SING = { alumnos: 'alumno', personas: 'persona', semillas: 'semilla', libros: 'libro', corredores: 'corredor', paquetes: 'paquete' };
  const cuanto1 = (cx, v) => (cx.soles ? sol(v) : `${f2(v)} ${v === 1 && SING[cx.u] ? SING[cx.u] : cx.u}`);
  function casoB(r, ids, idea = 'base') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_B[id], B = r.elegir(cx.Bs), p = r.elegir(PS_B), A = B * p / 100;
      // Ahorrar más de la cuarta parte del sueldo no es creíble (auditoría, 3 dic 2026).
      if (!entero(A) || (id === 'ahorro' && p > 25) || usado(idea, `b|${id}|${B}|${p}`)) continue;
      return { id, cx, B, p, A };
    }
    throw new Error('casoB');
  }
  function opcionesParte(q) {
    const fmt = v => cuanto1(q.cx, v);
    return opciones(q.A, [
      { id: 'resto', valor: q.B - q.A, error: 'AT-CUAL', siFuera: v => `Usar el ${q.p} % de ${f0(q.B)} está bien, pero ${f0(q.B)} − ${f0(q.A)} da ${v}: eso es el resto, lo que no está en el ${q.p} %.` },
      { id: 'div', valor: q.B / q.p, error: 'PC-POR', siFuera: v => `Usar ${f0(q.B)} y ${q.p} está bien, pero ${f0(q.B)} ÷ ${q.p} da ${v}: el ${q.p} % no es «dividir entre ${q.p}». Son ${q.p} centésimos de ${f0(q.B)}.` },
      { id: 'cien', valor: q.p, error: 'PC-CIEN', siFuera: v => `El ${q.p} % no son ${v}: serían ${q.p} solo si la base fuera 100. Aquí la base es ${f0(q.B)}.` },
      { id: 'diez', valor: q.B * q.p / 10, error: 'PC-POR', siFuera: v => `Multiplicar ${f0(q.B)} × ${q.p} está bien, pero dividir entre 10 da ${v}: el porcentaje es por cada cien, así que se divide entre 100.` },
    ], fmt, 4, { enteros: !q.cx.soles });
  }
  function opcionesBase(q) {
    const fmt = v => cuanto1(q.cx, v);
    return opciones(q.B, [
      { id: 'inv', valor: q.A * q.p / 100, error: 'PC-BASE', siFuera: v => `Usar el ${q.p} % está bien, pero el ${q.p} % de ${f0(q.A)} da ${v}: así ${f0(q.A)} sería la base. ${f0(q.A)} es la parte; la base no se conoce.` },
      { id: 'por', valor: q.A * q.p, error: 'PC-POR', siFuera: v => `Usar ${f0(q.A)} y ${q.p} está bien, pero ${f0(q.A)} × ${q.p} da ${v}: falta dividir entre 100. Se divide la parte entre ${q.p}/100.` },
      { id: 'resto', valor: q.A * 100 / (100 - q.p), error: 'PC-RESTO', siFuera: v => `Dividir está bien, pero entre ${100 - q.p}/100 da ${v}: ${f0(q.A)} son el ${q.p} %, no el ${100 - q.p} %.` },
      { id: 'suma', valor: q.A + q.A * q.p / 100, error: 'PC-SUMA', siFuera: v => `Sumar el ${q.p} % de ${f0(q.A)} a ${f0(q.A)} da ${v}: eso trata ${f0(q.A)} como la base. La base es el todo del que ${f0(q.A)} es el ${q.p} %.` },
    ], fmt, 4, { enteros: !q.cx.soles });
  }
  // «Del resto»: se quita el p1 % de B y luego el p2 % de lo que queda (UNI 2021-1, San Marcos 2020-I).
  const CTX_R = {
    sueldo: { soles: true, Bs: [1200, 1500, 1600, 1800, 2000, 2400],
      en: (B, p1, p2) => `Luis recibe ${sol(B)} al mes. Gasta el ${p1} % en el alquiler y el ${p2} % de lo que le queda en comida.`, pide: '¿Cuánto le queda?', g1: 'el alquiler', g2: 'la comida' },
    tanque: { u: 'L', Bs: [800, 1000, 1200, 1500, 2000],
      en: (B, p1, p2) => `Un tanque tiene ${B} L de agua. Se usa el ${p1} % para regar y el ${p2} % de lo que queda para lavar ropa.`, pide: '¿Cuántos litros quedan?', g1: 'regar', g2: 'lavar' },
    galletas: { u: 'paquetes', Bs: [400, 500, 600, 800, 1000],
      en: (B, p1, p2) => `Una tienda tenía ${B} paquetes de galletas. El lunes vendió el ${p1} % y el martes, el ${p2} % de los que quedaban.`, pide: '¿Cuántos paquetes le quedan?', g1: 'el lunes', g2: 'el martes' },
  };
  const cuantoR = cuanto1;
  function casoR(r, ids, idea = 'base') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_R[id], B = r.elegir(cx.Bs), p1 = r.elegir([10, 20, 25, 30, 40]), p2 = r.elegir([10, 20, 25, 30, 40, 50]);
      const Q1 = B * (100 - p1) / 100, G2 = Q1 * p2 / 100, Q = Q1 - G2;
      if (p1 === p2 || !entero(Q1) || !entero(G2) || usado(idea, `r|${id}|${B}|${p1}|${p2}`)) continue;
      return { id, cx, B, p1, p2, Q1, G2, Q };
    }
    throw new Error('casoR');
  }
  function opcionesR(q) {
    const fmt = v => cuantoR(q.cx, v);
    return opciones(q.Q, [
      { id: 'base', valor: q.B * (100 - q.p1 - q.p2) / 100, error: 'PC-BASE', siFuera: v => `Quitar los dos porcentajes está bien, pero sumarlos, ${q.p1} + ${q.p2}, y quitarlos de ${f0(q.B)} da ${v}: el ${q.p2} % se toma de lo que quedó, no del total.` },
      { id: 'sin2', valor: q.Q1, error: 'AT-CUAL', siFuera: v => `Quitar el ${q.p1} % está bien: quedan ${v}. Falta quitar el ${q.p2} % de eso.` },
      { id: 'g2', valor: q.G2, error: 'AT-CUAL', siFuera: v => `El ${q.p2} % de lo que quedaba da ${v}, bien hallado, pero eso es lo que se fue en ${q.cx.g2}, no lo que queda.` },
      { id: 'gasto', valor: q.B - q.Q, error: 'AT-CUAL', siFuera: v => `Las dos cuentas están bien, pero lo que se fue en total da ${v}. Piden lo que queda.` },
    ], fmt, 4);
  }
  const D_RESTO = 'Quitar el p % de una cantidad deja (100 − p) % de ella.';

  const base = {
    id: 'base',
    titulo: 'La base del porcentaje',
    pregunta: '¿De qué cantidad se toma un porcentaje?',
    temas: ['Tanto por cuanto'],
    pieza: PZ,
    aprendizaje: 'El p % de una base son p centésimos de ella. Con dos de las tres cantidades (parte, base y porcentaje) se halla la tercera.',
    actividad: 'Marcar alumnos en el aula de 5.º y ver qué porcentaje del aula son.',
    // Lee: qué es «por ciento», qué es la base y qué mirar. No dice cómo hallar una base que no se ve (eso es la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Por cada cien', texto: 'Por ciento quiere decir «por cada cien», y se escribe %. Si el 50 % de un aula usa buzo, la mitad del aula usa buzo: 50 de cada 100, aunque el aula no tenga 100 alumnos.' },
        { titulo: 'La base', texto: 'Todo porcentaje se toma de una cantidad: la base del porcentaje. Esa base vale el 100 %. En «el 30 % del aula», la base es el aula entera, con todos sus alumnos.',
          pieza: PZ, dibujo: aulaFig(20, 0, { rotulo: { t: 'el aula: 100 %', papel: 'dato' } }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos alumnos tiene el aula y marca algunos. Mira la lectura: dice qué porcentaje del aula son los marcados. Prueba los mismos marcados en un aula más grande.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Esta es el aula de 5.º. Elige cuántos alumnos tiene y marca algunos: la lectura dice qué porcentaje del aula marcaste.',
      mision: {
        texto: 'Arma un aula de 40 alumnos y marca justo el 35 %.',
        logrado: v => v.B === 40 && v.A === 14,
        bien: ['Listo: 14 de 40. Son 35 de cada 100: el 35 %.'],
        pista: 'El 35 % de 40 son 35 centésimos de 40: multiplica 40 por 0,35.',
      },
      voz: 'Mira de qué total sale el porcentaje.',
      leyenda: [
        { s: O('B'), t: 'la base: todos los alumnos del aula' },
        { s: 'A', t: 'la parte: los alumnos marcados' },
        { s: I('p %'), t: 'el porcentaje: cuántos de cada 100' },
      ],
      controles: [
        { id: 'B', etiqueta: 'Alumnos del aula (B)', color: 'c-o', min: 20, max: 40, paso: 5, inicio: 30, unidad: '', decimales: 0 },
        { id: 'A', etiqueta: 'Marcados (A)', min: 0, max: 40, paso: 1, inicio: 6, unidad: '', decimales: 0 },
      ],
      dibujo: v => aulaFig(v.B, Math.min(v.A, v.B), { rotulo: { t: `B = ${v.B}`, papel: 'dato' }, pie: `A = ${Math.min(v.A, v.B)} marcados` }),
      lectura: v => { const a = Math.min(v.A, v.B); return [`${a} de `, O(v.B), ' → p = ', I(pct(a / v.B * 100))]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otra aula, 9 alumnos usan lentes, y son el 25 % del aula. ¿Cuántos alumnos tiene esa aula?',
      datos: ['Alumnos con lentes: 9.', 'Son el 25 % del aula.'],
      voz: 'Ahora no ves el aula entera. ¿Qué número vale el 100 %?',
      opciones: [
        { id: 'c', texto: '36', correcta: true },
        { id: 'por', texto: '225', error: 'PC-POR', siFuera: 'Usar el 9 y el 25 está bien, pero 9 × 25 da 225: así cada alumno valdría un 1 %. Los 9 alumnos son todo el 25 %.' },
        { id: 'suma', texto: '34', error: 'PC-SUMA', siFuera: 'Juntar los datos tiene sentido, pero 9 + 25 da 34: el 25 % no son 25 alumnos más. Son 25 de cada 100, y aquí son 9.' },
        { id: 'cien', texto: '100', error: 'PC-CIEN', siFuera: 'El aula entera sí es el 100 %, pero el 100 % no son 100 alumnos: es el aula, tenga los alumnos que tenga.' },
      ],
      dibujo: aulaFig(0, 9, { titulo: 'Otra aula', desconocido: true, cajaTexto: 'el resto del aula: ?', rotulo: '9 son el 25 %' }),
      revelar: fig({ escenas: [{ escena: 'aula', alumnos: 36, marcados: 9, titulo: 'Otra aula', rotulo: { t: 'B = 36', papel: 'seguro' } }], nota: [{ t: '9 ÷ 36 = 0,25: el 25 %', papel: 'seguro' }] }),
      coincide: 'Coincide: 9 es la cuarta parte de 36. Hay 36 alumnos en el aula.',
      noCoincide: 'Revisemos: el 25 % es 25 de cada 100. ¿De qué total son 9 alumnos ese 25 %?',
    },
    mira: {
      haz: ['Divide la parte', 'Convierte la división', 'Comprueba con el aula'],
      pieza: PZ,
      datos: { escenas: [{ escena: 'aula', alumnos: 36, marcados: 9, restoDesde: 2, cajaTexto: 'el resto del aula: ?', titulo: 'Otra aula', rotulo: { t: 'B = 36', papel: 'seguro', desde: 2 }, pie: 'A = 9 con lentes' }],
        nota: [{ t: '25 % de 36 = 9', desde: 3 }] },
      voz: 'La parte entre p centésimos da la base.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los 9 alumnos con lentes son la parte, A. La base, B, es el aula entera: la que vale el 100 % y no se conoce.', ecuacion: [fr(I('25'), '100'), ' × ', O('B'), ' = 9'] },
        { estado: { corte: 1 }, texto: 'Si 25 centésimos de B son 9, la base sale de dividir la parte entre esos 25 centésimos.', ecuacion: [O('B'), ' = 9 ÷ ', fr(I('25'), '100')] },
        { estado: { corte: 2 }, texto: 'Dividir entre 0,25 es lo mismo que multiplicar por 4: el aula tiene 36 alumnos.', ecuacion: ['9 ÷ 0,25 = ', F('36')] },
        { estado: { corte: 3 }, texto: 'Comprueba: el 25 % de 36 es 9. La base no era el 9 ni el 100, sino el aula entera.', ecuacion: [fr(I('25'), '100'), ' × 36 = 9'] },
      ],
    },
    regla: {
      texto: 'El p % de una base B es la parte A: p centésimos de B. La base es la cantidad que vale el 100 %. Con dos de las tres cantidades se halla la tercera: la base es la parte dividida entre p/100, y el porcentaje es la parte entre la base, por 100.',
      ecuacion: ['A = ', fr(I('p'), '100'), ' × ', O('B'), SEP, '14 = ', fr(I('35'), '100'), ' × ', O('40')],
      condicion: 'el porcentaje se toma de la cantidad que vale el 100 %, y la parte y la base se cuentan en la misma unidad.',
      voz: 'Primero busca la base: lo que vale el 100 %.',
      dibujo: aulaFig(40, 14, { rotulo: { t: 'B = 40', papel: 'dato' }, pie: 'A = 14 marcados: el 35 %' }),
    },
    // En el mundo (docs/teoria.md, 4k): USGS, «Where is Earth's water?»: el 2,5 % del agua de la Tierra es dulce, y de esa
    // agua dulce el 68,7 % está en glaciares y hielos. Un porcentaje de un porcentaje: cada uno tiene su base. Sin los
    // números de la Predice (el aula).
    mundo: {
      hecho: 'Solo el 2,5 % del agua de la Tierra es dulce',
      parrafos: [
        'El Servicio Geológico de los Estados Unidos estima cuánta agua hay en la Tierra. De toda el agua del planeta, solo el 2,5 % es dulce; el resto es agua salada de mares y océanos.',
        ['De esa agua dulce, el 68,7 % está congelada en glaciares y hielos. Ese porcentaje tiene otra base: no es de toda el agua, sino del agua dulce.',
          { linea: ['agua dulce = 2,5 % de toda el agua'] },
          'Por eso los dos números no se suman: cada uno se toma de una cantidad distinta.'],
      ],
      pregunta: {
        texto: '¿Qué porcentaje de toda el agua de la Tierra es agua dulce congelada?',
        opciones: [
          { id: 'c', texto: 'Cerca de 1,7 %', correcta: true },
          { id: 'base', texto: '68,7 %', error: 'PC-BASE', siFuera: 'Ese 68,7 % es del agua dulce, no de toda el agua: su base es otra, mucho más chica.' },
          { id: 'suma', texto: '71,2 %', error: 'PC-SUMA', siFuera: 'Sumar 68,7 + 2,5 da 71,2, pero esos porcentajes tienen bases distintas: no se suman.' },
        ],
        porque: 'Es el 68,7 % del 2,5 %: 0,687 × 2,5 ≈ 1,7. Menos de 2 de cada 100 litros de agua de la Tierra son hielo dulce.',
      },
      // Búsqueda web (3 dic): la página del USGS «Where is Earth's water?» (Water Science School) da el 2,5 % de agua dulce
      // y, de ella, el 68,7 % en casquetes de hielo y glaciares (datos de Gleick, 1996).
      fuente: 'USGS, «Where is Earth\'s water?»: agua dulce 2,5 %; de ella, 68,7 % en hielo y glaciares.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = (s + 1) % 3; // la semilla 0 cae en el tipo 1 (hallar la base o sacar el IGV de un total), lo que pide la Predice
        if (tipo === 1) {
          const q = casoB(r, ['carrera', 'biblioteca']);
          return {
            enunciado: `${q.cx.dos(q.A, q.p)} ${q.cx.pideB}`,
            datos: [D_PARTE],
            pasos: [
              { tipo: 'pide', texto: 'Piden la base: el total, que vale el 100 %.' },
              { tipo: 'datos', texto: ['La parte es A = ', f0(q.A), ' y es el ', I(`${q.p} %`), ' de la base.'] },
              { tipo: 'regla', texto: 'Si p/100 de la base es la parte, la base es la parte dividida entre p/100.', ecuacion: [O('B'), ' = A ÷ ', fr(I('p'), '100')] },
              { tipo: 'cuentas', texto: `Se divide ${f0(q.A)} entre ${f2(q.p / 100)}.`, ecuacion: [`${f0(q.A)} ÷ ${f2(q.p / 100)} = `, F(f0(q.B))] },
              { tipo: 'sentido', texto: `Comprueba: el ${q.p} % de ${f0(q.B)} es ${f0(q.A)}. La base es mayor que la parte, como debe ser.` },
            ],
            respuesta: [F(`${f0(q.B)} ${q.cx.u}`)],
          };
        }
        if (tipo === 2) {
          const q = casoR(r, ['tanque', 'galletas']);
          return {
            enunciado: `${q.cx.en(q.B, q.p1, q.p2)} ${q.cx.pide}`,
            datos: [D_RESTO],
            pasos: [
              { tipo: 'pide', texto: 'Piden lo que queda al final.' },
              { tipo: 'datos', texto: `Primero se quita el ${q.p1} % de ${f0(q.B)}. El ${q.p2} % se toma de lo que quedó, no de ${f0(q.B)}.` },
              { tipo: 'regla', texto: 'Quitar el p % deja el (100 − p) %. Cada cambio tiene su propia base.' },
              { tipo: 'cuentas', texto: `Queda el ${100 - q.p1} % de ${f0(q.B)}, y después el ${100 - q.p2} % de eso.`, ecuacion: [`${f2((100 - q.p1) / 100)} × ${f0(q.B)} = ${f0(q.Q1)}`, SEP, `${f2((100 - q.p2) / 100)} × ${f0(q.Q1)} = `, F(f0(q.Q))] },
              { tipo: 'sentido', texto: `Sumar los porcentajes daría ${f0(q.B * (100 - q.p1 - q.p2) / 100)}, menos de lo que queda: el segundo se tomó de una base más chica.` },
            ],
            respuesta: [F(cuantoR(q.cx, q.Q))],
          };
        }
        const q = casoB(r, ['biblioteca', 'carrera']);
        return {
          enunciado: `${q.cx.uno(q.B, q.p)} ${q.cx.pideA}`,
          datos: [D_PARTE],
          pasos: [
            { tipo: 'pide', texto: `Piden la parte: el ${q.p} % de la base.` },
            { tipo: 'datos', texto: ['La base es ', O(`B = ${f0(q.B)}`), ' y el porcentaje, ', I(`${q.p} %`), '.'] },
            { tipo: 'regla', texto: 'La parte son p centésimos de la base.', ecuacion: ['A = ', fr(I('p'), '100'), ' × ', O('B')] },
            { tipo: 'cuentas', texto: `Se multiplica ${f2(q.p / 100)} por ${f0(q.B)}.`, ecuacion: [`${f2(q.p / 100)} × ${f0(q.B)} = `, F(f0(q.A))] },
            { tipo: 'sentido', texto: `${q.p} % es ${q.p < 50 ? 'menos' : 'más'} de la mitad, y ${f0(q.A)} es ${q.p < 50 ? 'menos' : 'más'} de la mitad de ${f0(q.B)}.` },
          ],
          respuesta: [F(`${f0(q.A)} ${q.cx.u}`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 la parte · 1 la base · 2 lo que queda tras quitar un % y otro % del resto
    // (UNI 2021-1, San Marcos 2020-I: nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿cuál es la base?',
      generar(s) {
        const r = azar(s), tipo = (s + 1) % 3; // la semilla 0 cae en el tipo 1 (hallar la base o sacar el IGV de un total), lo que pide la Predice
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoB(r, ['taller', 'encuesta', 'ahorro', 'semillas']), opcionesBase);
          return { pregunta: `${q.cx.dos(q.A, q.p)} ${q.cx.pideB}`, datos: [D_PARTE], opciones: ops,
            solucion: { texto: ['La parte es ', f0(q.A), ' y es el ', I(`${q.p} %`), ' de la base: se divide entre p/100.'], ecuacion: [O('B'), ` = ${f0(q.A)} ÷ ${f2(q.p / 100)} = `, F(cuanto1(q.cx, q.B))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoR(r, ['sueldo']), opcionesR);
          return { pregunta: `${q.cx.en(q.B, q.p1, q.p2)} ${q.cx.pide}`, datos: [D_RESTO], opciones: ops,
            solucion: { texto: `Tras ${q.cx.g1} queda el ${100 - q.p1} %; lo que se va en ${q.cx.g2}, el ${q.p2} %, se toma de eso.`, ecuacion: [`${f2((100 - q.p1) / 100)} × ${f0(q.B)} = ${f0(q.Q1)}`, SEP, `${f2((100 - q.p2) / 100)} × ${f0(q.Q1)} = `, F(cuantoR(q.cx, q.Q))] } };
        }
        const { c: q, ops } = conOpciones(() => casoB(r, ['taller', 'encuesta', 'ahorro', 'semillas']), opcionesParte);
        return { pregunta: `${q.cx.uno(q.B, q.p)} ${q.cx.pideA}`, datos: [D_PARTE], opciones: ops,
          solucion: { texto: ['La base es ', O(f0(q.B)), ': la parte son ', I(q.p), ' centésimos de ella.'], ecuacion: [`${f2(q.p / 100)} × ${f0(q.B)} = `, F(cuanto1(q.cx, q.A))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La base del porcentaje» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → 45 · 2 → 24 % · 3 → 420 · 4 → 60 % · 5 → 60 · 6 → 12 % · 7 → S/ 60 · 8 → S/ 360 · 9 → 300 · 10 → 130 ·
  // 11 → S/ 630 (C) · 12 → 400 (A) · 13 → 30 (E) · 14 → 30 % (B) · 15 → 56 % (D).
  comprobar('ejemplos de la idea 1', [[0.3 * 150, 45], [6 / 25 * 100, 24], [42 / 0.1, 420], [3 / 5 * 100, 60], [240 * 0.25, 60], [0.4 * 0.3 * 100, 12],
    [480 * 0.125, 60], [54 / 0.15, 360], [60 / 0.2, 300], [156 / 1.2, 130], [1200 * 0.7 * 0.75, 630], [0.2 * 600 / 0.3, 400],
    [0.4 * 30, 0.5 * (30 - 6)], [2 / 5 * 3 / 4 * 100, 30], [0.7 * 0.8 * 100, 56]]);
  const EJEMPLOS_BASE = [
    ejemplo({ nivel: 1, titulo: 'La parte de una feria', caso: 'b|feria|150|30',
      enunciado: 'En una feria hay 150 puestos, y el 30 % vende ropa. ¿Cuántos puestos venden ropa?',
      datos: [D_PARTE],
      solucion: [{ texto: 'La base son los 150 puestos. La parte son 30 centésimos de ella.', ecuacion: [fr(I('30'), '100'), ' × ', O('150'), ' = ', F('45')] }],
      respuesta: [F('45 puestos')] }),
    ejemplo({ nivel: 1, titulo: 'Qué porcentaje es', caso: 'p|aula|6|25',
      enunciado: 'En un aula de 25 alumnos, 6 juegan vóley. ¿Qué porcentaje del aula juega vóley?',
      datos: ['p = A ÷ B × 100'], figura: aulaFig(25, 6, { rotulo: { t: 'B = 25', papel: 'dato' }, pie: 'A = 6 juegan vóley' }),
      solucion: [{ texto: 'La parte entre la base, por 100.', ecuacion: ['6 ÷ ', O('25'), ' × 100 = ', F('24 %')] }],
      respuesta: [F('24 %')] }),
    ejemplo({ nivel: 1, titulo: 'La base desde el 10 %', caso: 'b|colegio|420|10',
      enunciado: 'El 10 % de los alumnos de un colegio son 42. ¿Cuántos alumnos tiene el colegio?',
      datos: [D_PARTE],
      solucion: [{ texto: 'Los 42 alumnos son la parte. La base es la parte dividida entre 10/100, y 10/100 es 0,1 en decimal.', ecuacion: [fr(I('10'), '100'), ' = ', I('0,1'), SEP, '42 ÷ ', I('0,1'), ' = ', F('420')] }],
      respuesta: [F('420 alumnos')] }),
    ejemplo({ nivel: 1, titulo: 'De cada cinco', caso: 'cuanto|3|5',
      enunciado: 'En un colegio, 3 de cada 5 alumnos llegan caminando. ¿Qué porcentaje de los alumnos llega caminando?',
      datos: ['«a de cada b» es la fracción a/b.', 'p = A ÷ B × 100'],
      solucion: [{ texto: '«3 de cada 5» es un tanto por cuanto: la fracción 3/5. Por 100, es el porcentaje.', ecuacion: [fr('3', '5'), ' × 100 = ', F('60 %')] }],
      respuesta: [F('60 %')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que falta leer', caso: 'falta|240|75',
      enunciado: 'Un libro tiene 240 páginas y ya leíste el 75 %. ¿Cuántas páginas te faltan por leer?',
      datos: [D_PARTE],
      solucion: [{ texto: 'Si leíste el 75 %, te falta el 25 % del libro.', ecuacion: ['100 % − 75 % = 25 %'] },
        { texto: 'El 25 % de 240:', ecuacion: [fr(I('25'), '100'), ' × ', O('240'), ' = ', F('60')] }],
      respuesta: [F('60 páginas')] }),
    ejemplo({ nivel: 2, titulo: 'El porcentaje de un porcentaje', caso: 'pp|40|30',
      enunciado: 'En un colegio, el 40 % de los alumnos es de 5.º, y el 30 % de los de 5.º juega fútbol. ¿Qué porcentaje del colegio son los de 5.º que juegan fútbol?',
      datos: [D_PCT],
      solucion: [{ texto: 'El 30 % se toma de los de 5.º, que son el 40 % del colegio: es el 30 % del 40 %.', ecuacion: ['0,30 × 0,40 = 0,12'] },
        { texto: 'Por 100, en porcentaje del colegio:', ecuacion: ['0,12 × 100 = ', F('12 %')] }],
      respuesta: [F('12 %')] }),
    ejemplo({ nivel: 2, titulo: 'Un porcentaje con decimales', caso: 'b|paseo|480|12.5',
      enunciado: 'Un aula juntó S/ 480 para su paseo, y el 12,5 % se fue en el pasaje. ¿Cuánto costó el pasaje?',
      datos: [D_PCT, D_PARTE],
      solucion: [{ texto: '12,5 % = 0,125. La base es S/ 480.', ecuacion: ['0,125 × ', O('480'), ' = ', F('60')] }],
      respuesta: [F('S/ 60')] }),
    ejemplo({ nivel: 2, titulo: 'Lo que ganó en el verano', caso: 'b|verano|360|15',
      enunciado: 'Luis ahorró S/ 54 de lo que ganó en el verano: el 15 %. ¿Cuánto ganó?',
      datos: [D_PARTE],
      solucion: [{ texto: 'S/ 54 es la parte y no se conoce la base. La base es la parte entre 0,15.', ecuacion: [O('B'), ' = 54 ÷ 0,15'] },
        { texto: 'Dividiendo:', ecuacion: ['54 ÷ 0,15 = ', F('360')] }],
      respuesta: [F('S/ 360')] }),
    ejemplo({ nivel: 2, titulo: 'Los que caminan', caso: 'resto|35|45|60',
      enunciado: 'En una encuesta, el 35 % de las personas prefiere el bus, el 45 % la combi y el resto camina. Si 60 personas caminan, ¿cuántas fueron encuestadas?',
      datos: [D_PARTE],
      solucion: [{ texto: 'Los que caminan son el resto del 100 %.', ecuacion: ['100 % − 35 % − 45 % = 20 %'] },
        { texto: 'Las 60 personas son el 20 % de la base:', ecuacion: ['60 ÷ 0,20 = ', F('300')] }],
      respuesta: [F('300 personas')] }),
    ejemplo({ nivel: 2, titulo: 'Más del 100 %', caso: 'b|quinto|130|120',
      enunciado: 'Este año un colegio tiene 156 alumnos en 5.º: el 120 % de los que tuvo el año pasado. ¿Cuántos tuvo el año pasado?',
      datos: [D_PARTE, '120 % = 1,2'],
      solucion: [{ texto: 'La base es el año pasado: vale el 100 %. Los 156 de este año son el 120 % de esa base.', ecuacion: ['1,2 × ', O('B'), ' = 156'] },
        { texto: 'Se divide entre 1,2:', ecuacion: ['156 ÷ 1,2 = ', F('130')] }],
      respuesta: [F('130 alumnos')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'Lo que queda del sueldo', caso: 'r|sueldo|1200|30|25',
      enunciado: 'Rosa recibe S/ 1200. Gasta el 30 % en el alquiler y el 25 % de lo que le queda en comida. ¿Cuánto le queda?',
      datos: [D_RESTO],
      alternativas: ['S/ 540', 'S/ 210', 'S/ 630', 'S/ 840', 'S/ 570'], correcta: 'S/ 630',
      errores: { 'S/ 540': 1200 * (1 - 0.55), 'S/ 210': 840 * 0.25, 'S/ 840': 1200 * 0.7, 'S/ 570': 1200 - 630 },
      solucion: [{ texto: 'Tras el alquiler le queda el 70 % de 1200.', ecuacion: ['0,70 × 1200 = 840'] },
        { texto: 'Lo que gasta en comida, el 25 %, se toma de esos 840: le queda el 75 % de 840.', ecuacion: ['0,75 × 840 = ', F('630')] }],
      explica: '**A** suma 30 % + 25 % = 55 % y lo quita de 1200: da 540; **B** da lo que gastó en comida, 210; **D** olvida la comida: 840, y **E** da todo lo que gastó: 1200 − 630 = 570.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 630')] }),
    ejemplo({ nivel: 3, titulo: 'Dos porcentajes iguales', caso: 'igual|20|30|600',
      enunciado: 'El 20 % de m es igual al 30 % de n. Si m = 600, ¿cuánto vale n?',
      datos: [D_PCT],
      alternativas: ['400', '900', '120', '540', '180'], correcta: '400',
      errores: { 900: 600 * 0.3 / 0.2, 120: 0.2 * 600, 540: 600 - 60, 180: 0.3 * 600 },
      solucion: [{ texto: 'El 20 % de 600 es 120. Ese 120 es el 30 % de n.', ecuacion: ['0,20 × 600 = 120', SEP, '0,30 × n = 120'] },
        { texto: 'n es la base: se divide entre 0,30.', ecuacion: ['n = 120 ÷ 0,30 = ', F('400')] }],
      explica: '**B** invierte los porcentajes: 600 × 0,30 ÷ 0,20 = 900; **C** da el 20 % de m, 120; **D** resta a m un 10 % de m por los 10 puntos de diferencia: 600 − 60 = 540, y **E** da el 30 % de m, 180.',
      respuesta: [{ negrita: 'A' }, ', ', F('400')] }),
    ejemplo({ nivel: 3, titulo: 'Se van seis mujeres', caso: 'van|40|50|6',
      enunciado: 'En un aula, el 40 % son varones. Si se van 6 mujeres, los varones pasan a ser el 50 % del aula. ¿Cuántos alumnos había al inicio?',
      datos: [D_PARTE],
      alternativas: ['60', '12', '24', '18', '30'], correcta: '30',
      errores: { 60: 6 / 0.1, 12: 0.4 * 30, 24: 30 - 6, 18: 30 - 12 },
      solucion: [{ texto: 'Los varones no cambian: son el 40 % del aula de antes y el 50 % del aula de después, que tiene 6 menos.', ecuacion: ['0,4 × ', O('B'), ' = 0,5 × (', O('B'), ' − 6)'] },
        { texto: 'Se multiplica el 0,5 por cada término del paréntesis y se pasan los términos con B a un lado:', ecuacion: ['0,4 × ', O('B'), ' = 0,5 × ', O('B'), ' − 3', SEP, '0,1 × ', O('B'), ' = 3', SEP, O('B'), ' = 3 ÷ 0,1 = ', F('30')] }],
      explica: '**A** toma los 6 como el 10 % que suben los varones: 6 ÷ 0,1 = 60; **B** da los varones, 12; **C** da los que quedan, 30 − 6 = 24, y **D** da las mujeres de antes, 18.',
      respuesta: [{ negrita: 'E' }, ', ', F('30')] }),
    ejemplo({ nivel: 3, titulo: 'Al paseo con almuerzo', caso: 'cuanto2|2|5|3|4',
      enunciado: 'En un aula, 2 de cada 5 alumnos van al paseo, y de los que van, 3 de cada 4 llevan almuerzo. ¿Qué porcentaje del aula va al paseo con almuerzo?',
      datos: ['«3 de cada 4» es la fracción 3/4.'],
      alternativas: ['40 %', '30 %', '75 %', '57,5 %', '115 %'], correcta: '30 %',
      errores: { '40 %': 40, '75 %': 75, '57,5 %': (40 + 75) / 2, '115 %': 40 + 75 },
      solucion: [{ texto: 'Los 3/4 se toman de los que van, que son 2/5 del aula.', ecuacion: [fr('3', '4'), ' × ', fr('2', '5'), ' = ', fr('6', '20')] },
        { texto: 'En porcentaje del aula:', ecuacion: [fr('6', '20'), ' × 100 = ', F('30 %')] }],
      explica: '**A** da solo los que van, 40 %; **C** da el 75 % de los que van como si fuera del aula; **D** promedia 40 % y 75 %: da 57,5 %, y **E** los suma: 115 %, más que el aula entera.',
      respuesta: [{ negrita: 'B' }, ', ', F('30 %')] }),
    ejemplo({ nivel: 3, titulo: 'Dos cortes de tela', caso: 'rollo|30|20',
      enunciado: 'De un rollo de tela se corta el 30 %, y de lo que queda se corta el 20 %. ¿Qué porcentaje del rollo queda?',
      datos: [D_RESTO],
      alternativas: ['50 %', '44 %', '70 %', '56 %', '14 %'], correcta: '56 %',
      errores: { '50 %': 100 - 30 - 20, '44 %': 100 - 56, '70 %': 70, '14 %': 70 * 0.2 },
      solucion: [{ texto: 'Tras el primer corte queda el 70 % del rollo. El segundo corte se lleva el 20 % de eso: queda el 80 % del 70 %.', ecuacion: ['0,80 × 0,70 = 0,56'] },
        { texto: 'En porcentaje del rollo:', ecuacion: ['0,56 × 100 = ', F('56 %')] }],
      explica: '**A** suma los cortes, 30 % + 20 %, y da 50 %; **B** da lo que se cortó, 100 % − 56 % = 44 %; **C** olvida el segundo corte: 70 %, y **E** da el segundo corte, el 20 % del 70 %: 14 %.',
      respuesta: [{ negrita: 'D' }, ', ', F('56 %')] }),
  ];
  base.ejemplos = EJEMPLOS_BASE;
  juntar('base', EJEMPLOS_BASE, ['b|aula|36|25', 'b|aula|40|35']);

  // ====================================================================================================================
  // ---------- Idea 2: aumentos, descuentos y variación ----------
  // Objeto de la primera pantalla: la mochila del colegio y su etiqueta de precio, antes y ahora (arit-porcentaje, escenas
  // «objeto», «etiquetas» y «barras»). Cambia: el precio de antes y el porcentaje del cambio. · Permanece: el cambio se
  // mide respecto del precio de antes. · Progresa: el precio de ahora y el factor (ahora ÷ antes). · Se reserva: comparar
  // al revés, con otra base (Predice). · Debe verse: subir p % es multiplicar por 1 + p/100.
  const signo = c => (c > 0 ? `+${c} %` : c < 0 ? `−${-c} %` : 'sin cambio');
  const mochilaFig = (P0, c, o = {}) => {
    const P1 = r2(P0 * (1 + c / 100));
    return fig({ escenas: [
      o.objeto === false ? null : { escena: 'objeto', icono: 'mochila', lineas: ['Mochila del colegio'] },
      { escena: 'etiquetas', items: [{ titulo: 'Antes (P₀)', monto: { t: sol(P0), papel: 'dato' } }, { titulo: 'Ahora (P₁)', monto: sol(P1) }], flechas: [{ t: signo(c), papel: 'factor' }] },
      { escena: 'barras', max: 224, barras: [{ rotulo: 'P₀', valor: P0, papel: 'dato', texto: sol(P0) }, { rotulo: 'P₁', valor: P1, texto: sol(P1) }] },
    ].filter(Boolean) });
  };
  const D_VAR = 'variación = (ahora − antes) ÷ antes × 100';
  const D_FACT = 'Subir p %: × (1 + p/100). Bajar p %: × (1 − p/100).';
  // Artículos con su precio de antes (soles) para «Ahora tú» y «Así se resuelve».
  const CTX_V = {
    zapatillas: { art: 'El par de zapatillas', vals: [120, 150, 160, 180, 200, 240, 250] },
    licuadora: { art: 'La licuadora', vals: [160, 180, 200, 240, 250, 300] },
    pasaje: { art: 'El pasaje a Arequipa', vals: [40, 50, 60, 80, 100, 120] },
    balon: { art: 'El balón de fútbol', vals: [40, 60, 80, 100, 120] },
    casco: { art: 'El casco de bicicleta', vals: [60, 80, 100, 120, 150] },
    audifonos: { art: 'El par de audífonos', vals: [40, 50, 60, 80, 100, 150] },
  };
  const CS_V = [5, 10, 15, 20, 25, 30, 40, -5, -10, -15, -20, -25, -30, -40];
  function casoV(r, ids, idea = 'variacion') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_V[id], P0 = r.elegir(cx.vals), c = r.elegir(CS_V), P1 = P0 * (1 + c / 100);
      if (!entero(P1) || Math.abs(P1 - P0) === Math.abs(c) || usado(idea, `v|${id}|${P0}|${c}`)) continue;
      return { id, cx, P0, c, P1: Math.round(P1), d: Math.abs(Math.round(P1) - P0), sube: c > 0 };
    }
    throw new Error('casoV');
  }
  const verbo = q => (q.sube ? 'subió' : 'bajó');
  function opcionesVar(q) {
    const fmt = v => `${pctT(v)} %`;
    return opciones(Math.abs(q.c), [
      { id: 'nueva', valor: q.d / q.P1 * 100, error: 'AR3', siFuera: v => `Comparar los S/ ${q.d} de diferencia está bien, pero dividirlos entre ${solT(q.P1)}, el precio de ahora, da ${v}. La base es el precio de antes.` },
      { id: 'soles', valor: q.d, error: 'PC-SOLES', siFuera: v => `${q.sube ? 'Subió' : 'Bajó'} S/ ${q.d}, bien visto, pero eso son soles, no porcentaje: ${v} sería si el precio de antes fuera S/ 100.` },
      { id: 'factor', valor: q.P1 / q.P0 * 100, error: 'AR4', siFuera: v => `Dividir ${solT(q.P1)} ÷ ${solT(q.P0)} está bien, pero por 100 da ${v}: eso es lo que cuesta ahora comparado con antes, no cuánto ${verbo(q)}.` },
    ], fmt, 4);
  }
  function opcionesAntes(q) {
    return opciones(q.P0, [
      { id: 'resta', valor: q.P1 * (1 - q.c / 100), error: 'AR5', siFuera: v => `Deshacer el cambio está bien, pero ${q.sube ? 'quitar' : 'sumar'} el ${Math.abs(q.c)} % de ${solT(q.P1)} da ${v}: ese ${Math.abs(q.c)} % se tomó del precio de antes, no del de ahora.` },
      { id: 'otra', valor: q.P1 * (1 + q.c / 100), error: 'AR5', siFuera: v => `Usar el ${Math.abs(q.c)} % está bien, pero ${q.sube ? 'subir' : 'bajar'} otra vez ${solT(q.P1)} da ${v}: eso aplica el cambio dos veces. Hay que deshacerlo.` },
      { id: 'soles', valor: q.P1 - q.c, error: 'PC-SOLES', siFuera: v => `Deshacer el cambio está bien, pero ${q.sube ? 'restar' : 'sumar'} ${Math.abs(q.c)} soles da ${v}: el ${Math.abs(q.c)} % no son ${Math.abs(q.c)} soles.` },
    ], sol, 4);
  }
  const enunVar = q => `${q.cx.art} costaba ${sol(q.P0)} y ahora cuesta ${sol(q.P1)}. ¿En qué porcentaje ${verbo(q)} su precio?`;
  const enunAntes = q => `Después de ${q.sube ? 'subir' : 'bajar'} ${Math.abs(q.c)} %, ${q.cx.art.charAt(0).toLowerCase()}${q.cx.art.slice(1)} cuesta ${sol(q.P1)}. ¿Cuánto costaba antes?`;
  const facT = q => f2(1 + q.c / 100);
  // Comparar al revés con montos: X cuesta a, Y cuesta b < a. ¿Qué % menos que X cuesta Y? (la base es a).
  const PARES_I = [
    { x: 'la bicicleta de montaña', y: 'la bicicleta de paseo', u: 'cuesta' },
    { x: 'el celular nuevo', y: 'el celular usado', u: 'cuesta' },
    { x: 'la carpa grande', y: 'la carpa chica', u: 'cuesta' },
    { x: 'el polo de algodón', y: 'el polo sintético', u: 'cuesta' },
  ];
  function casoI(r, idea = 'variacion') {
    for (let i = 0; i < 400; i++) {
      const par = r.elegir(PARES_I), q = r.elegir([25, 40, 60, 75]), a = r.elegir([200, 240, 300, 400, 480, 500, 600, 800]);
      const b = a * (1 - q / 100), mas = (a - b) / b * 100;
      if (!entero(b) || usado(idea, `i|${a}|${b}`)) continue;
      return { par, q, a, b, mas };
    }
    throw new Error('casoI');
  }
  const enunI = k => `En una tienda, ${k.par.x} cuesta ${sol(k.a)} y ${k.par.y}, ${sol(k.b)}. ¿Qué porcentaje menos que ${k.par.x} cuesta ${k.par.y}?`;
  function opcionesI(k) {
    const fmt = v => `${pctT(v)} %`;
    return opciones(k.q, [
      { id: 'base', valor: k.mas, error: 'AR3', siFuera: v => `La diferencia, S/ ${f0(k.a - k.b)}, está bien, pero entre ${solT(k.b)} da ${v}: eso es cuánto más cuesta ${k.par.x}. La base es ${k.par.x}.` },
      { id: 'factor', valor: k.b / k.a * 100, error: 'AR4', siFuera: v => `Dividir ${solT(k.b)} ÷ ${solT(k.a)} está bien: da ${v}. Pero eso es lo que cuesta ${k.par.y} comparado con ${k.par.x}, no cuánto menos.` },
      { id: 'soles', valor: k.a - k.b, error: 'PC-SOLES', siFuera: v => `La diferencia es S/ ${f0(k.a - k.b)}, pero en soles: ${v} sería si ${k.par.x} costara S/ 100.` },
    ], fmt, 4, { max: 400 });
  }

  const variacion = {
    id: 'variacion',
    titulo: 'Aumentos, descuentos y variación',
    pregunta: '¿Respecto de qué precio se mide un aumento?',
    temas: ['Variación porcentual'],
    pieza: PZ,
    aprendizaje: 'Un cambio se compara con el valor de antes: subir p % es multiplicar por 1 + p/100. Al comparar al revés, cambia la base.',
    actividad: 'Cambiar el precio de la mochila del colegio y ver cuánto subió o bajó.',
    lee: {
      tarjetas: [
        { titulo: 'Subidas y rebajas', texto: 'Los precios cambian: la mochila del colegio sube en marzo y baja en la liquidación. «Subió 10 %» quiere decir que subió 10 soles por cada 100 soles que costaba antes.',
          pieza: PZ, dibujo: mochilaFig(120, 10, { objeto: false }) },
        { titulo: 'La base es el antes', texto: 'Un aumento o una rebaja se compara con el precio de antes, P₀: esa es su base y vale el 100 %. Tras subir 10 %, la mochila cuesta el 110 % de lo que costaba.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el precio de antes y el porcentaje. Mira el precio de ahora, P₁, y cuántas veces cabe el de antes en el de ahora: ese número es el factor del cambio.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La mochila cuesta P₀. Súbele o bájale el precio un porcentaje y mira el precio de ahora, P₁, y el factor del cambio.',
      mision: {
        texto: 'Cambia el precio de la mochila de S/ 80 para que pase a S/ 92.',
        logrado: v => v.P0 === 80 && v.c === 15,
        bien: ['Listo: subió S/ 12, el 15 % de S/ 80.'],
        pista: 'Pon S/ 80 antes. ¿Qué porcentaje de S/ 80 son S/ 12?',
      },
      voz: 'Compara siempre con el precio de antes.',
      leyenda: [
        { s: O('P₀'), t: 'el precio de antes: la base' },
        { s: 'P₁', t: 'el precio de ahora' },
        { s: I('p %'), t: 'el cambio, en porcentaje de P₀' },
      ],
      controles: [
        { id: 'P0', etiqueta: 'Precio de antes, en soles (P₀)', color: 'c-o', min: 40, max: 160, paso: 20, inicio: 100, unidad: '', decimales: 0 },
        { id: 'c', etiqueta: 'Cambio (p %)', color: 'c-i', min: -40, max: 40, paso: 5, inicio: 10, unidad: '%', decimales: 0 },
      ],
      dibujo: v => mochilaFig(v.P0, v.c),
      lectura: v => [sol(r2(v.P0 * (1 + v.c / 100))), ' ÷ ', O(sol(v.P0)), ' = ', I(f2(1 + v.c / 100))],
      minimo: 3,
    },
    predice: {
      pregunta: 'En la tienda, la mochila grande cuesta 25 % más que la chica. ¿Qué porcentaje menos que la grande cuesta la chica?',
      datos: ['Si la chica cuesta S/ 100, la grande cuesta S/ 125.'],
      voz: 'Ojo: ahora se compara con la grande.',
      opciones: [
        { id: 'c', texto: '20 %', correcta: true },
        { id: 'igual', texto: '25 %', error: 'AR3', siFuera: 'Ver el 25 % está bien, pero ese 25 % se tomó de la chica. Ahora la base es la grande, y S/ 25 de S/ 125 no son el 25 %.' },
        { id: 'resta', texto: '75 %', error: 'AR4', siFuera: 'Restar 100 − 25 da 75, pero eso no compara las mochilas: la chica no cuesta tres cuartos menos, cuesta casi lo mismo.' },
        { id: 'factor', texto: '80 %', error: 'AR4', siFuera: 'Dividir 100 entre 125 está bien: da 80 %. Pero eso es lo que cuesta la chica comparada con la grande, no cuánto menos.' },
      ],
      dibujo: fig({ escena: 'etiquetas', items: [{ titulo: 'Chica', monto: 'S/ 100' }, { titulo: 'Grande', monto: 'S/ 125' }], flechas: [{ t: '+25 %', papel: 'factor' }] }),
      revelar: fig({ escenas: [{ escena: 'etiquetas', items: [{ titulo: 'Chica', monto: 'S/ 100' }, { titulo: 'Grande', monto: { t: 'S/ 125', papel: 'dato' } }], flechas: [{ t: '+25 %', papel: 'factor' }] },
        { escena: 'barras', barras: [{ rotulo: 'Grande: la base', valor: 125, papel: 'dato', texto: 'S/ 125', tramo: { desde: 100, hasta: 125 } }, { rotulo: 'Chica', valor: 100, texto: 'S/ 100' }] }],
        nota: [{ t: 'S/ 25 de S/ 125: 20 % menos', papel: 'seguro' }] }),
      coincide: 'Coincide: la diferencia, S/ 25, se compara con la grande, S/ 125. Es la quinta parte de 125: el 20 %.',
      noCoincide: 'Revisemos: ahora la base es la grande. ¿Qué parte de S/ 125 son S/ 25?',
    },
    mira: {
      haz: ['Cambia la base', 'Calcula por 100', 'Hazlo con el factor'],
      pieza: PZ,
      datos: { escenas: [{ escena: 'etiquetas', items: [{ titulo: 'Chica', monto: 'S/ 100' }, { titulo: 'Grande', monto: 'S/ 125' }], flechas: [{ t: '+25 %', papel: 'factor' }] },
        { escena: 'barras', barras: [{ rotulo: 'Grande', valor: 125, texto: 'S/ 125', tramo: { desde: 100, hasta: 125 }, desde: 1 }, { rotulo: 'Chica', valor: 100, papel: 'dato', texto: 'S/ 100' }] }],
        nota: [{ t: 'S/ 25 de S/ 125: 20 % menos', papel: 'seguro', desde: 2 }] },
      voz: 'La misma diferencia, otra base.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Las mochilas se diferencian en S/ 25. Si se compara con la chica, S/ 25 de S/ 100 son el 25 %: ahí la base es la chica.', ecuacion: ['125 − 100 = 25', SEP, '25 ÷ ', O('100'), ' = 0,25'] },
        { estado: { corte: 1 }, texto: 'La pregunta compara con la grande. Ahora la base es S/ 125, y la diferencia sigue siendo S/ 25.', ecuacion: ['25 ÷ ', O('125'), ' = 0,2'] },
        { estado: { corte: 2 }, texto: 'Por 100: la chica cuesta 20 % menos que la grande. La misma diferencia en soles da otro porcentaje porque cambió la base.', ecuacion: ['0,2 × 100 = ', F('20 %')] },
        { estado: { corte: 3 }, texto: 'Con el factor: la chica cuesta 0,8 de la grande, el 80 %. Le faltan 20 de cada 100.', ecuacion: ['100 ÷ ', O('125'), ' = ', I('0,8'), SEP, '1 − ', I('0,8'), ' = ', F('0,2')] },
      ],
    },
    regla: {
      texto: 'Un cambio se compara con el valor de antes, P₀, que es la base. La variación porcentual es el cambio dividido entre P₀, por 100. Subir p % es multiplicar por 1 + p/100, y bajar p %, por 1 − p/100. El precio de antes sale de dividir el nuevo entre el factor, no de restar el mismo porcentaje.',
      ecuacion: ['variación = ', fr(['P₁ − ', O('P₀')], O('P₀')), ' × 100', SEP, fr(['92 − ', O('80')], O('80')), ' × 100 = ', I('15 %')],
      condicion: 'el cambio se divide entre el valor de antes; si se compara al revés, la base pasa a ser el otro valor.',
      voz: '¿Respecto de qué? Del precio de antes.',
      dibujo: mochilaFig(80, 15, { objeto: false }),
    },
    // En el mundo: INAIGEM, Inventario Nacional de Glaciares 2023: entre 1962 y 2020 el Perú perdió el 56 % de la
    // superficie de sus glaciares; en 2020 quedaban unos 1050 km². Volver al dato de antes es dividir entre lo que quedó.
    mundo: {
      hecho: 'El Perú perdió el 56 % de sus glaciares',
      parrafos: [
        'El Instituto Nacional de Investigación en Glaciares y Ecosistemas de Montaña (INAIGEM) mide los glaciares del país. Su inventario de 2023 dice que, entre 1962 y 2020, el Perú perdió el 56 % de la superficie de sus glaciares.',
        ['En 2020 quedaban unos 1050 km² de glaciar en todo el país. Ese 56 % se mide respecto de 1962, el valor de antes:',
          { linea: ['lo que queda = 44 % de lo que había en 1962'] },
          'Para volver al dato de 1962 no se suma el 56 % a lo que queda: la base no es 2020.'],
      ],
      pregunta: {
        texto: 'Con esos datos, ¿cuántos km² de glaciar tenía el Perú en 1962?',
        opciones: [
          { id: 'c', texto: 'Unos 2390 km²', correcta: true },
          { id: 'suma', texto: 'Unos 1640 km²', error: 'AR5', siFuera: 'Sumar el 56 % de 1050 da unos 1640, pero ese 56 % era de 1962, no de 2020.' },
          { id: 'perdido', texto: 'Unos 1875 km²', error: 'PC-RESTO', siFuera: 'Dividir 1050 entre 0,56 da 1875, pero 1050 es lo que quedó, el 44 %, no lo que se perdió.' },
        ],
        porque: 'Los 1050 km² son el 44 % de lo de 1962: 1050 ÷ 0,44 ≈ 2386, unos 2390 km². Se perdió más de lo que queda.',
      },
      // Búsqueda web (3 dic): INAIGEM, «Inventario Nacional de Glaciares» (2023, gob.pe): pérdida de 56,22 % de la
      // superficie glaciar entre 1962 y 2020; superficie de 2020, 1050 km² (en números redondos).
      fuente: 'INAIGEM, Inventario Nacional de Glaciares (2023): 56 % de superficie perdida entre 1962 y 2020.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoV(r, ['casco', 'audifonos']);
          return {
            enunciado: enunAntes(q),
            datos: [D_FACT],
            pasos: [
              { tipo: 'pide', texto: 'Piden el precio de antes del cambio: la base, P₀.' },
              { tipo: 'datos', texto: ['Ahora cuesta ', sol(q.P1), ', después de ', q.sube ? 'subir ' : 'bajar ', I(`${Math.abs(q.c)} %`), '.'] },
              { tipo: 'regla', texto: 'El precio de ahora es el de antes por el factor. Para deshacer el cambio se divide entre el factor.', ecuacion: ['P₁ = ', O('P₀'), ' × ', I(facT(q))] },
              { tipo: 'cuentas', texto: `Se divide ${solT(q.P1)} entre ${facT(q)}.`, ecuacion: [`${solT(q.P1)} ÷ ${facT(q)} = `, F(solT(q.P0))] },
              { tipo: 'sentido', texto: `Comprueba: ${solT(q.P0)} × ${facT(q)} = ${solT(q.P1)}. ${q.sube ? 'Antes costaba menos' : 'Antes costaba más'}, como debe ser.` },
            ],
            respuesta: [F(sol(q.P0))],
          };
        }
        if (tipo === 2) {
          const k = casoI(r);
          return {
            enunciado: enunI(k),
            datos: [D_VAR],
            pasos: [
              { tipo: 'pide', texto: `Piden cuánto menos cuesta ${k.par.y}, comparado con ${k.par.x}.` },
              { tipo: 'datos', texto: ['La comparación es con ', k.par.x, ': su precio, ', O(sol(k.a)), ', es la base.'] },
              { tipo: 'regla', texto: 'La diferencia se divide entre la base, y se multiplica por 100.' },
              { tipo: 'cuentas', texto: `La diferencia es S/ ${f0(k.a - k.b)}.`, ecuacion: [`${f0(k.a - k.b)} ÷ `, O(f0(k.a)), ' × 100 = ', F(`${pctT(k.q)} %`)] },
              { tipo: 'sentido', texto: `Comparado al revés, con ${k.par.y} como base, daría ${pct(k.mas)} más: otra base, otro porcentaje.` },
            ],
            respuesta: [F(`${pctT(k.q)} % menos`)],
          };
        }
        const q = casoV(r, ['licuadora', 'balon']);
        return {
          enunciado: enunVar(q),
          datos: [D_VAR],
          pasos: [
            { tipo: 'pide', texto: `Piden en qué porcentaje ${verbo(q)} el precio.` },
            { tipo: 'datos', texto: ['Antes: ', O(sol(q.P0)), '. Ahora: ', sol(q.P1), `. ${q.sube ? 'Subió' : 'Bajó'} S/ ${q.d}.`] },
            { tipo: 'regla', texto: 'El cambio se divide entre el precio de antes, la base, y se multiplica por 100.' },
            { tipo: 'cuentas', texto: `Se divide ${q.d} entre ${f0(q.P0)}.`, ecuacion: [`${q.d} ÷ `, O(f0(q.P0)), ' × 100 = ', F(`${Math.abs(q.c)} %`)] },
            { tipo: 'sentido', texto: `Comprueba con el factor: ${solT(q.P0)} × ${facT(q)} = ${solT(q.P1)}.` },
          ],
          respuesta: [F(`${q.sube ? 'Subió' : 'Bajó'} ${Math.abs(q.c)} %`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 la variación porcentual · 1 el precio de antes de un cambio · 2 cuánto menos
    // cuesta uno que otro, con montos (la base cambia al comparar al revés; nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Respecto de qué precio se compara?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoV(r, ['zapatillas', 'pasaje']), opcionesAntes);
          return { pregunta: enunAntes(q), datos: [D_FACT], opciones: ops,
            solucion: { texto: ['Para deshacer el cambio se divide entre el factor, ', I(facT(q)), '.'], ecuacion: [`${solT(q.P1)} ÷ ${facT(q)} = `, F(sol(q.P0))] } };
        }
        if (tipo === 2) {
          const { c: k, ops } = conOpciones(() => casoI(r), opcionesI);
          return { pregunta: enunI(k), datos: [D_VAR], opciones: ops,
            solucion: { texto: ['La base es el precio con que se compara: ', O(sol(k.a)), '.'], ecuacion: [`${f0(k.a - k.b)} ÷ `, O(f0(k.a)), ' × 100 = ', F(`${pctT(k.q)} %`)] } };
        }
        const { c: q, ops } = conOpciones(() => casoV(r, ['zapatillas', 'pasaje']), opcionesVar);
        return { pregunta: enunVar(q), datos: [D_VAR], opciones: ops,
          solucion: { texto: ['El cambio, S/ ', String(q.d), ', se divide entre el precio de antes, ', O(sol(q.P0)), '.'], ecuacion: [`${q.d} ÷ `, O(f0(q.P0)), ' × 100 = ', F(`${Math.abs(q.c)} %`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Aumentos, descuentos y variación» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → 25 % · 2 → S/ 105 · 3 → 1,08 · 4 → S/ 3 · 5 → −25 % · 6 → S/ 60 · 7 → S/ 220 · 8 → 20 % y ≈ 16,7 % · 9 → 20 % ·
  // 10 → 12,5 % · 11 → S/ 200 (E) · 12 → ≈ 28,57 % (C) · 13 → ≈ 17,65 % (A) · 14 → 300 (D) · 15 → 30 % (B).
  comprobar('ejemplos de la idea 2', [[2 / 8 * 100, 25], [150 * 0.7, 105], [1 + 8 / 100, 1.08], [2.5 * 1.2, 3], [(4.5 - 6) / 6 * 100, -25],
    [75 / 1.25, 60], [132 / 0.6, 220], [300 / 1500 * 100, 20], [r2(300 / 1800 * 100), 16.67], [10 / 50 * 100, 20], [3000 / 24000 * 100, 12.5],
    [170 / 0.85, 200], [r2(480 / 1680 * 100), 28.57], [r2(300 / 1700 * 100), 17.65], [60 / 0.25 + 60, 300], [0.75 / 2.5 * 100, 30]]);
  const EJEMPLOS_VAR = [
    ejemplo({ nivel: 1, titulo: 'Cuánto subió', caso: 'v|cuaderno|8|25',
      enunciado: 'Un cuaderno costaba S/ 8 y ahora cuesta S/ 10. ¿En qué porcentaje subió su precio?',
      datos: [D_VAR],
      solucion: [{ texto: 'Subió S/ 2. Se compara con el precio de antes, S/ 8.', ecuacion: ['2 ÷ ', O('8'), ' × 100 = ', F('25 %')] }],
      respuesta: [F('Subió 25 %')] }),
    ejemplo({ nivel: 1, titulo: 'Una rebaja', caso: 'v|casaca|150|-30',
      enunciado: 'Una casaca de S/ 150 tiene 30 % de descuento. ¿Cuánto se paga por ella?',
      datos: [D_FACT],
      solucion: [{ texto: 'Bajar 30 % es pagar el 70 %: se multiplica por 0,70.', ecuacion: [O('150'), ' × ', I('0,70'), ' = ', F('105')] }],
      respuesta: [F('S/ 105')] }),
    ejemplo({ nivel: 1, titulo: 'El factor de un aumento', caso: 'factor|8',
      enunciado: '¿Por qué número se multiplica un precio para subirlo 8 %?',
      datos: ['p % = p/100'],
      solucion: [{ texto: 'Queda el 100 % de antes más el 8 %: el 108 %.', ecuacion: ['1 + 0,08 = ', F('1,08')] }],
      respuesta: ['Por ', F('1,08')] }),
    ejemplo({ nivel: 1, titulo: 'El pasaje sube', caso: 'v|pasaje|2.5|20',
      enunciado: 'El pasaje en bus cuesta S/ 2,50 y sube 20 %. ¿Cuánto cuesta ahora?',
      datos: [D_FACT],
      solucion: [{ texto: 'Subir 20 % es multiplicar por 1,20.', ecuacion: [O('2,50'), ' × ', I('1,20'), ' = ', F('3')] }],
      respuesta: [F('S/ 3')] }),
    ejemplo({ nivel: 1, titulo: 'Una variación negativa', caso: 'v|limon|6|-25',
      enunciado: 'Un kilo de limón costaba S/ 6 y ahora cuesta S/ 4,50. ¿Qué variación porcentual tuvo su precio?',
      datos: [D_VAR],
      solucion: [{ texto: 'Bajó S/ 1,50: el cambio es negativo. Se divide entre el precio de antes.', ecuacion: ['(4,50 − 6) ÷ ', O('6'), ' × 100 = ', F('−25 %')] }],
      respuesta: [F('−25 %'), ': bajó 25 %'] }),
    ejemplo({ nivel: 2, titulo: 'El precio de antes', caso: 'v|balon|60|25',
      enunciado: 'Tras subir 25 %, un balón cuesta S/ 75. ¿Cuánto costaba antes?',
      datos: [D_FACT],
      solucion: [{ texto: 'S/ 75 es el precio de antes por 1,25.', ecuacion: [O('P₀'), ' × ', I('1,25'), ' = 75'] },
        { texto: 'Se deshace dividiendo:', ecuacion: ['75 ÷ 1,25 = ', F('60')] }],
      respuesta: [F('S/ 60')] }),
    ejemplo({ nivel: 2, titulo: 'Deshacer una rebaja', caso: 'v|zapatillas|220|-40',
      enunciado: 'Con 40 % de descuento, unas zapatillas cuestan S/ 132. ¿Cuál era su precio sin descuento?',
      datos: [D_FACT],
      solucion: [{ texto: 'Con 40 % menos se paga el 60 %: S/ 132 es el precio de antes por 0,60.', ecuacion: [O('P₀'), ' × ', I('0,60'), ' = 132'] },
        { texto: 'Se divide entre 0,60:', ecuacion: ['132 ÷ 0,60 = ', F('220')] }],
      respuesta: [F('S/ 220')] }),
    ejemplo({ nivel: 2, titulo: 'Más y menos', caso: 'i|1800|1500',
      enunciado: 'Ana gana S/ 1800 y Beto, S/ 1500. ¿Qué porcentaje más que Beto gana Ana? ¿Y qué porcentaje menos que Ana gana Beto?',
      datos: [D_VAR],
      solucion: [{ texto: 'La diferencia es S/ 300. Comparada con lo de Beto:', ecuacion: ['300 ÷ ', O('1500'), ' × 100 = ', F('20 %')] },
        { texto: 'Comparada con lo de Ana, la base es otra:', ecuacion: ['300 ÷ ', O('1800'), ' × 100 ≈ ', F('16,7 %')] }],
      respuesta: ['Ana gana ', F('20 %'), ' más; Beto, ', F('≈ 16,7 %'), ' menos'] }),
    ejemplo({ nivel: 2, titulo: 'Volver al precio de antes', caso: 'v|pasaje2|40|25',
      enunciado: 'Un pasaje subió de S/ 40 a S/ 50. ¿En qué porcentaje tendría que bajar para volver a costar S/ 40?',
      datos: [D_VAR],
      solucion: [{ texto: 'Para bajar, el precio de antes es S/ 50: esa es la base ahora. Tiene que bajar S/ 10.', ecuacion: ['10 ÷ ', O('50'), ' × 100 = ', F('20 %')] }],
      respuesta: ['Bajar ', F('20 %')] }),
    ejemplo({ nivel: 2, titulo: 'Un distrito que crece', caso: 'v|distrito|24000|12.5',
      enunciado: 'Un distrito tenía 24 000 habitantes y ahora tiene 27 000. ¿En qué porcentaje creció?',
      datos: [D_VAR],
      solucion: [{ texto: 'Creció en 3000 habitantes. Se compara con los de antes:', ecuacion: ['3000 ÷ ', O('24 000'), ' × 100 = ', F('12,5 %')] }],
      respuesta: [F('12,5 %')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, A, D, B.
    ejemplo({ nivel: 3, titulo: 'La licuadora rebajada', caso: 'v|licuadora|200|-15',
      enunciado: 'Una tienda rebaja 15 % una licuadora y la vende a S/ 170. ¿Cuánto costaba antes de la rebaja?',
      datos: [D_FACT],
      alternativas: ['S/ 195,50', 'S/ 185', 'S/ 144,50', 'S/ 25,50', 'S/ 200'], correcta: 'S/ 200',
      errores: { 'S/ 195,50': 170 * 1.15, 'S/ 185': 170 + 15, 'S/ 144,50': 170 * 0.85, 'S/ 25,50': 170 * 0.15 },
      solucion: [{ texto: 'Tras la rebaja se paga el 85 %: S/ 170 es el precio de antes por 0,85.', ecuacion: [O('P₀'), ' × ', I('0,85'), ' = 170'] },
        { texto: 'Se deshace dividiendo:', ecuacion: ['170 ÷ 0,85 = ', F('200')] }],
      explica: '**A** sube 15 % a 170, con la base equivocada: da 195,50; **B** suma 15 soles: 185; **C** rebaja otra vez: 170 × 0,85 = 144,50, y **D** da el 15 % de 170, 25,50.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 200')] }),
    ejemplo({ nivel: 3, titulo: 'Dos televisores', caso: 'i|1680|1200',
      enunciado: 'Un televisor cuesta S/ 1680 y otro, S/ 1200. ¿En qué porcentaje es más barato el segundo que el primero?',
      datos: ['porcentaje de diferencia = diferencia ÷ base × 100', 'La base es el precio con el que se compara.'],
      alternativas: ['40 %', '480 %', '≈ 28,57 %', '140 %', '≈ 71,43 %'], correcta: '≈ 28,57 %',
      errores: { '40 %': 480 / 1200 * 100, '480 %': 480, '140 %': 1680 / 1200 * 100, '≈ 71,43 %': 1200 / 1680 * 100 },
      solucion: [{ texto: 'La diferencia es S/ 480. Se compara con el primero, S/ 1680: es la base.', ecuacion: ['480 ÷ ', O('1680'), ' × 100 ≈ ', F('28,57 %')] }],
      explica: '**A** divide entre el segundo: 480 ÷ 1200 da 40 %, lo que el primero cuesta de más; **B** toma los 480 soles como porcentaje; **D** da 1680 ÷ 1200 = 140 %, y **E** da 1200 ÷ 1680 ≈ 71,43 %, lo que cuesta el segundo comparado con el primero.',
      respuesta: [{ negrita: 'C' }, ', ', F('≈ 28,57 %')] }),
    ejemplo({ nivel: 3, titulo: 'Bajar y volver a subir', caso: 'v|sueldo|1700|2000',
      enunciado: 'Un sueldo baja de S/ 2000 a S/ 1700 y, meses después, vuelve a S/ 2000. ¿En qué porcentaje subió la segunda vez?',
      datos: [D_VAR],
      alternativas: ['≈ 17,65 %', '15 %', '300 %', '85 %', '≈ 117,65 %'], correcta: '≈ 17,65 %',
      errores: { '15 %': 300 / 2000 * 100, '300 %': 300, '85 %': 1700 / 2000 * 100, '≈ 117,65 %': 2000 / 1700 * 100 },
      solucion: [{ texto: 'Al subir, el valor de antes es S/ 1700: esa es la base. Sube S/ 300.', ecuacion: ['300 ÷ ', O('1700'), ' × 100 ≈ ', F('17,65 %')] }],
      explica: '**B** divide entre 2000, la base de la bajada: 15 %; **C** toma los 300 soles como porcentaje; **D** da 1700 ÷ 2000 = 85 %, y **E** da 2000 ÷ 1700 ≈ 117,65 %, el factor por 100.',
      respuesta: [{ negrita: 'A' }, ', ', F('≈ 17,65 %')] }),
    ejemplo({ nivel: 3, titulo: 'Sesenta alumnos más', caso: 'mas|25|60',
      enunciado: 'Este año una academia tiene 25 % más alumnos que el año pasado: 60 alumnos más. ¿Cuántos alumnos tiene este año?',
      datos: ['Subir p %: lo que sube es el p % de lo de antes.', D_PARTE],
      alternativas: ['240', '75', '85', '300', '15'], correcta: '300',
      errores: { 240: 60 / 0.25, 75: 60 * 1.25, 85: 60 + 25, 15: 60 * 0.25 },
      solucion: [{ texto: 'Los 60 alumnos de más son el 25 % del año pasado, la base.', ecuacion: ['60 ÷ 0,25 = 240'] },
        { texto: 'Este año hay los del año pasado más 60:', ecuacion: ['240 + 60 = ', F('300')] }],
      explica: '**A** da los del año pasado, 240; **B** sube 25 % a los 60: 75; **C** suma 60 + 25 = 85, y **E** da el 25 % de 60, 15.',
      respuesta: [{ negrita: 'D' }, ', ', F('300')] }),
    ejemplo({ nivel: 3, titulo: 'La papa más barata', caso: 'v|papa|2.5|-30',
      enunciado: 'El kilo de papa pasó de S/ 2,50 a S/ 1,75. ¿En qué porcentaje bajó su precio?',
      datos: [D_VAR],
      alternativas: ['≈ 42,86 %', '30 %', '75 %', '70 %', '0,3 %'], correcta: '30 %',
      errores: { '≈ 42,86 %': 0.75 / 1.75 * 100, '75 %': 75, '70 %': 1.75 / 2.5 * 100, '0,3 %': 0.3 },
      solucion: [{ texto: 'Bajó S/ 0,75. Se compara con el precio de antes, S/ 2,50.', ecuacion: ['0,75 ÷ ', O('2,50'), ' = 0,3'] },
        { texto: 'Por 100:', ecuacion: ['0,3 × 100 = ', F('30 %')] }],
      explica: '**A** divide entre el precio de ahora: 0,75 ÷ 1,75 ≈ 42,86 %; **C** toma los 75 céntimos como porcentaje; **D** da 1,75 ÷ 2,50 = 70 %, lo que cuesta ahora, y **E** olvida multiplicar por 100: 0,3 %.',
      respuesta: [{ negrita: 'B' }, ', ', F('30 %')] }),
  ];
  variacion.ejemplos = EJEMPLOS_VAR;
  juntar('variacion', EJEMPLOS_VAR, ['v|mochila|80|15', 'i|125|100', 'i|500|400', 'i|250|200']);

  // ====================================================================================================================
  // ---------- Idea 3: cambios sucesivos ----------
  // Objeto de la primera pantalla: la casaca de invierno con dos cupones de descuento: tres etiquetas seguidas, antes y
  // después de cada cupón (arit-porcentaje, escenas «objeto» y «etiquetas»). Cambia: el porcentaje de cada cupón. ·
  // Permanece: el precio de S/ 200. · Progresa: el precio tras cada cupón y el factor total. · Se reserva: un aumento y una
  // rebaja del mismo porcentaje (Predice). · Debe verse: el segundo cupón se toma del precio que dejó el primero.
  const fx = v => sinEsp(v, Kit.formatear(Math.round(v * 1e4) / 1e4, 4));
  const PCAS = 200;
  const casacaFig = (d1, d2, o = {}) => {
    const P1 = PCAS * (1 - d1 / 100), P2 = P1 * (1 - d2 / 100);
    return fig({ escenas: [
      o.objeto === false ? null : { escena: 'objeto', icono: 'casaca', lineas: ['Casaca de invierno', 'Dos cupones de descuento'] },
      { escena: 'etiquetas', items: [{ titulo: 'P₀', monto: { t: sol(PCAS), papel: 'dato' }, pie: 'precio' }, { titulo: 'P₁', monto: sol(P1), pie: 'tras cupón 1' }, { titulo: 'P₂', monto: sol(P2), pie: 'tras cupón 2' }],
        flechas: [{ t: `−${d1} %`, papel: 'factor' }, { t: `−${d2} %`, papel: 'factor' }] },
    ].filter(Boolean) });
  };
  const D_SUC = 'Cada cambio multiplica por su factor: × (1 + p/100) si sube, × (1 − p/100) si baja.';
  const D_UNICO = 'descuento único = 100 % − (porcentaje que se paga al final)';
  // Dos cambios seguidos sobre un precio (soles).
  const CTX_S = {
    refri: { art: 'una refrigeradora', vals: [1200, 1500, 1600, 2000, 2400] },
    celular: { art: 'un celular', vals: [600, 800, 900, 1000, 1200] },
    bici: { art: 'una bicicleta', vals: [400, 500, 600, 800] },
    cocina: { art: 'una cocina', vals: [800, 1000, 1200, 1500] },
    terma: { art: 'una terma', vals: [400, 500, 600, 800] },
  };
  const CS_S = [10, 20, 25, 30, 40, 50, -10, -20, -25, -30, -40, -50];
  const cambio = c => (c > 0 ? `sube ${c} %` : `baja ${-c} %`);
  function casoS(r, ids, idea = 'sucesivos') {
    for (let i = 0; i < 400; i++) {
      const id = r.elegir(ids), cx = CTX_S[id], P0 = r.elegir(cx.vals), c1 = r.elegir(CS_S), c2 = r.elegir(CS_S);
      const P1 = P0 * (1 + c1 / 100), P2 = P1 * (1 + c2 / 100);
      if (c1 + c2 === 0 || !entero(P1) || !exacto2(P2) || usado(idea, `s|${id}|${P0}|${c1}|${c2}`)) continue;
      return { id, cx, P0, c1, c2, P1, P2 };
    }
    throw new Error('casoS');
  }
  const enunS = q => `El precio de ${q.cx.art} es ${sol(q.P0)}. Primero ${cambio(q.c1)} y después ${cambio(q.c2)}. ¿Cuánto cuesta al final?`;
  function opcionesS(q) {
    return opciones(q.P2, [
      { id: 'suma', valor: q.P0 * (1 + (q.c1 + q.c2) / 100), error: 'AR1', siFuera: v => `Juntar los dos cambios en uno de ${q.c1 + q.c2 > 0 ? '+' : '−'}${Math.abs(q.c1 + q.c2)} % da ${v}, pero el segundo se toma del precio que dejó el primero, no de ${sol(q.P0)}.` },
      { id: 'uno', valor: q.P1, error: 'AT-CUAL', siFuera: v => `El primer cambio está bien hecho: da ${v}. Falta aplicar el segundo a ese precio.` },
      { id: 'dos', valor: q.P0 * (1 + q.c2 / 100), error: 'AT-CUAL', siFuera: v => `Aplicar el segundo cambio a ${sol(q.P0)} da ${v}: falta el primero, y el segundo se toma del precio que dejó el primero.` },
    ], sol, 4);
  }
  // Descuento único de dos descuentos.
  function casoU(r, idea = 'sucesivos') {
    for (let i = 0; i < 400; i++) {
      const d1 = r.elegir([10, 15, 20, 25, 30, 40, 50]), d2 = r.elegir([10, 15, 20, 25, 30, 40, 50]);
      const paga = (100 - d1) * (100 - d2) / 100, u = 100 - paga;
      if (!exacto2(u) || usado(idea, `u|${Math.min(d1, d2)}|${Math.max(d1, d2)}`)) continue;
      return { d1, d2, paga, u };
    }
    throw new Error('casoU');
  }
  const TIENDAS_U = ['Una zapatería', 'Una librería', 'Una juguetería', 'Una tienda de deportes'];
  const enunU = (q, t) => `${t} ofrece dos descuentos sucesivos: primero de ${q.d1} % y después de ${q.d2} %. ¿A qué descuento único equivalen?`;
  function opcionesU(q) {
    const fmt = v => `${pctT(v)} %`;
    return opciones(q.u, [
      { id: 'suma', valor: q.d1 + q.d2, error: 'AR1', siFuera: v => `Sumar ${q.d1} + ${q.d2} da ${v}, pero el segundo descuento se toma de lo que quedó tras el primero, que es menos.` },
      { id: 'paga', valor: q.paga, error: 'AR4', siFuera: v => `Multiplicar los factores está bien: se paga el ${v}. El descuento único es lo que falta para el 100 %.` },
      { id: 'prod', valor: q.d1 * q.d2 / 100, error: 'PC-INCR', siFuera: v => `El ${q.d2} % del ${q.d1} % da ${v}: eso es solo lo que el segundo descuento quita de más o de menos. Falta el resto.` },
    ], fmt, 4);
  }
  // Área de un rectángulo con el largo y el ancho cambiados (San Marcos 2019-II). Valor interno: el área nueva en % de la
  // de antes (siempre positivo); se muestra como el cambio.
  const fmtArea = v => (Math.abs(v - 100) < 1e-9 ? 'No cambia' : v > 100 ? `Aumenta ${pctT(v - 100)} %` : `Disminuye ${pctT(100 - v)} %`);
  function casoA(r, idea = 'sucesivos') {
    for (let i = 0; i < 400; i++) {
      const a = r.elegir([10, 20, 25, 30, 40, 50]), b = r.elegir([10, 20, 25, 30, 40, 50]), sube = r() < 0.5;
      const ca = sube ? a : -a, cb = sube ? -b : b, area = (100 + ca) * (100 + cb) / 100;
      if (Math.abs(area - 100) < 1e-9 || a === b || !exacto2(area) || usado(idea, `a|${ca}|${cb}`)) continue;
      return { ca, cb, area };
    }
    throw new Error('casoA');
  }
  const cambioL = c => (c > 0 ? `aumenta ${c} %` : `disminuye ${-c} %`);
  const enunA = (q, cosa) => `El largo de ${cosa} rectangular ${cambioL(q.ca)} y su ancho ${cambioL(q.cb)}. ¿Qué pasa con su área?`;
  function opcionesA(q) {
    return opciones(q.area, [
      { id: 'suma', valor: 100 + q.ca + q.cb, error: 'AR1', siFuera: v => `Sumar los cambios, ${q.ca > 0 ? '+' : '−'}${Math.abs(q.ca)} y ${q.cb > 0 ? '+' : '−'}${Math.abs(q.cb)}, da «${v}», pero los factores se multiplican: (1 ${q.ca > 0 ? '+' : '−'} ${f2(Math.abs(q.ca) / 100)}) × (1 ${q.cb > 0 ? '+' : '−'} ${f2(Math.abs(q.cb) / 100)}).` },
      { id: 'nada', valor: 100, error: 'AR2', siFuera: () => 'Un lado sube y el otro baja, pero no se compensan: el área es el producto de los factores, y no da 1.' },
      { id: 'factor', valor: q.area < 100 ? 100 - q.area : 100 + q.area, error: 'AR4', siFuera: () => `Multiplicar los factores está bien: el área nueva es el ${pctT(q.area)} % de la de antes. Pero ese ${pctT(q.area)} % es ${q.area < 100 ? 'lo que queda, no lo que disminuye' : 'el área entera, no lo que aumenta'}.` },
    ], fmtArea, 4);
  }

  const sucesivos = {
    id: 'sucesivos',
    titulo: 'Cambios sucesivos',
    pregunta: '¿Por qué dos descuentos seguidos no se suman?',
    temas: ['Aumentos y descuentos sucesivos'],
    pieza: PZ,
    aprendizaje: 'Cada cambio se toma de lo que dejó el anterior: los factores se multiplican, no se suman. Subir y bajar lo mismo no se anula.',
    actividad: 'Poner dos cupones de descuento a una casaca y ver cuánto se paga.',
    lee: {
      tarjetas: [
        { titulo: 'Dos cupones', texto: 'En la liquidación de invierno, una casaca de S/ 200 acepta dos cupones de descuento. La cajera aplica uno y después el otro: primero baja el precio, y el segundo cupón baja el precio que quedó.' },
        { titulo: 'El factor de cada cupón', texto: 'Un cupón del 10 % deja pagar el 90 %: multiplica el precio por 0,9. Con dos cupones, el precio se multiplica dos veces, una por cada factor.',
          pieza: PZ, dibujo: casacaFig(25, 30, { objeto: false }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el porcentaje de cada cupón. Mira cuánto baja el precio con cada uno y compara el descuento total con la suma de los dos porcentajes.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La casaca cuesta P₀ = S/ 200. P₁ es el precio tras el cupón 1; P₂, tras el cupón 2. Elige cada descuento.',
      mision: {
        texto: 'Con dos cupones, deja la casaca de S/ 200 en S/ 162.',
        logrado: v => v.d1 === 10 && v.d2 === 10,
        bien: ['Listo: el segundo cupón se toma de S/ 180. En total baja el 19 %.'],
        pista: 'S/ 162 es el 81 % de S/ 200. ¿Qué factores multiplicados dan 0,81?',
      },
      voz: 'El segundo cupón ve un precio más chico.',
      leyenda: [
        { s: O('P₀'), t: 'el precio de la casaca: S/ 200' },
        { s: 'P₁, P₂', t: 'el precio tras cada cupón' },
        { s: I('−p %'), t: 'el descuento de cada cupón' },
      ],
      controles: [
        { id: 'd1', etiqueta: 'Cupón 1 (%)', color: 'c-i', min: 5, max: 50, paso: 5, inicio: 20, unidad: '%', decimales: 0 },
        { id: 'd2', etiqueta: 'Cupón 2 (%)', color: 'c-i', min: 5, max: 50, paso: 5, inicio: 30, unidad: '%', decimales: 0 },
      ],
      dibujo: v => casacaFig(v.d1, v.d2),
      lectura: v => ['factor total: ', I(fx(1 - v.d1 / 100)), ' × ', I(fx(1 - v.d2 / 100)), ' = ', I(fx((1 - v.d1 / 100) * (1 - v.d2 / 100)))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una tienda sube 20 % el precio de un celular de S/ 500. En la liquidación, lo baja 20 %. ¿Cuánto cuesta al final?',
      datos: ['Precio de inicio: S/ 500.', 'Primero sube 20 %; después baja 20 %.'],
      voz: 'La bajada, ¿de qué precio se toma?',
      opciones: [
        { id: 'c', texto: 'S/ 480', correcta: true },
        { id: 'anula', texto: 'S/ 500', error: 'AR2', siFuera: 'Parece que subir y bajar el mismo 20 % se anula, pero la bajada se toma de S/ 600, no de S/ 500: quita más de lo que subió.' },
        { id: 'solo', texto: 'S/ 400', error: 'AR5', siFuera: 'Bajar 20 % a S/ 500 da 400, pero antes el precio subió a S/ 600: la bajada se toma de ahí.' },
        { id: 'incr', texto: 'S/ 580', error: 'PC-INCR', siFuera: 'Subir a S/ 600 está bien, pero quitar el 20 % solo de los S/ 100 de aumento da 580: la bajada se toma de todo el precio.' },
      ],
      dibujo: fig({ escena: 'etiquetas', items: [{ titulo: 'P₀', monto: { t: 'S/ 500', papel: 'dato' }, pie: 'inicio' }, { titulo: 'P₁', monto: '?', pie: 'tras subir' }, { titulo: 'P₂', monto: '?', pie: 'al final' }],
        flechas: [{ t: '+20 %', papel: 'factor' }, { t: '−20 %', papel: 'factor' }] }),
      revelar: fig({ escena: 'etiquetas', items: [{ titulo: 'P₀', monto: { t: 'S/ 500', papel: 'dato' }, pie: 'inicio' }, { titulo: 'P₁', monto: 'S/ 600', pie: 'tras subir' }, { titulo: 'P₂', monto: { t: 'S/ 480', papel: 'seguro' }, pie: 'al final' }],
        flechas: [{ t: '+20 %', papel: 'factor' }, { t: '−20 %', papel: 'factor' }], nota: [{ t: '500 × 1,2 × 0,8 = 480', papel: 'seguro' }] }),
      coincide: 'Coincide: sube a S/ 600, y el 20 % de 600 son S/ 120. Queda en S/ 480.',
      noCoincide: 'Revisemos: tras subir, el celular cuesta S/ 600. ¿Cuánto es el 20 % de 600?',
    },
    mira: {
      haz: ['Baja el precio de ahora', 'Compara con el inicio', 'Hazlo con factores'],
      pieza: PZ,
      datos: { escena: 'etiquetas', items: [{ titulo: 'P₀', monto: { t: 'S/ 500', papel: 'dato' }, pie: 'inicio' }, { titulo: 'P₁', monto: { t: 'S/ 600', desde: 0 }, pie: 'tras subir' }, { titulo: 'P₂', monto: { t: 'S/ 480', papel: 'seguro', desde: 2 }, pie: 'al final' }],
        flechas: [{ t: '+20 %', papel: 'factor' }, { t: '−20 %', papel: 'factor', desde: 1 }], nota: [{ t: '1,2 × 0,8 = 0,96', desde: 3 }] },
      voz: 'Cada cambio se toma del precio que hay.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La subida se toma de S/ 500: el 20 % de 500 son S/ 100. El precio pasa a S/ 600.', ecuacion: [O('500'), ' × ', I('1,2'), ' = 600'] },
        { estado: { corte: 1 }, texto: 'La bajada se toma del precio que hay en ese momento, S/ 600, no de S/ 500. El 20 % de 600 son S/ 120.', ecuacion: ['600 × ', I('0,2'), ' = 120'] },
        { estado: { corte: 2 }, texto: 'Queda S/ 600 menos S/ 120: S/ 480, menos que al inicio.', ecuacion: ['600 − 120 = ', F('480')] },
        { estado: { corte: 3 }, texto: 'Con factores: se multiplican. Al final se paga el 96 % del precio de inicio: 4 % menos.', ecuacion: [I('1,2'), ' × ', I('0,8'), ' = ', I('0,96'), SEP, O('500'), ' × ', I('0,96'), ' = 480'] },
      ],
    },
    regla: {
      texto: 'En los cambios sucesivos, cada porcentaje se toma del precio que dejó el cambio anterior: los factores se multiplican y los porcentajes no se suman. El descuento único es lo que falta para llegar al 100 %: con dos cupones del 10 %, se paga el 81 % y el descuento único es del 19 %. Subir y bajar lo mismo no se anula.',
      ecuacion: ['P₂ = ', O('P₀'), ' × ', I('factor 1'), ' × ', I('factor 2'), SEP, O('200'), ' × ', I('0,9'), ' × ', I('0,9'), ' = 162'],
      condicion: 'cada porcentaje se toma del precio que dejó el cambio anterior, no del precio de inicio.',
      voz: 'Los factores se multiplican; los porcentajes no se suman.',
      dibujo: casacaFig(10, 10, { objeto: false }),
    },
    // En el mundo: BCRP, meta de inflación de 2 % al año (rango de 1 % a 3 %) desde 2007. Cada año el 2 % se toma de los
    // precios del año anterior, así que diez años no son 20 %: 1,02¹⁰ ≈ 1,219.
    mundo: {
      hecho: 'La inflación que busca el Banco Central: 2 % al año',
      parrafos: [
        'Desde 2007, el Banco Central de Reserva del Perú tiene como meta que los precios suban alrededor del 2 % al año, dentro de un rango de 1 % a 3 %. A esa subida general de los precios se le llama inflación.',
        ['Cada año, el 2 % se toma de los precios del año anterior, que ya subieron. Por eso las subidas se encadenan, como dos cupones seguidos:',
          { linea: ['un año más: precios × 1,02'] },
          'En diez años no se suman diez veces 2 %: se multiplica diez veces por 1,02.'],
      ],
      pregunta: {
        texto: 'Si los precios suben 2 % cada año durante 10 años, ¿cuánto costarán unas compras que hoy cuestan S/ 100?',
        opciones: [
          { id: 'c', texto: 'Unos S/ 121,90', correcta: true },
          { id: 'suma', texto: 'S/ 120', error: 'AR1', siFuera: 'Sumar diez veces 2 % da 20 %, pero cada año el 2 % se toma de precios que ya subieron.' },
          { id: 'uno', texto: 'S/ 102', error: 'AT-CUAL', siFuera: 'Por 1,02 sale S/ 102, pero eso es un solo año. Falta repetirlo diez veces.' },
        ],
        porque: 'Diez veces por 1,02: 1,02¹⁰ ≈ 1,219, así que S/ 100 pasan a unos S/ 121,90. Casi S/ 2 más que sumando los porcentajes.',
      },
      // Búsqueda web (3 dic): BCRP, «Metas explícitas de inflación»: desde 2007 la meta es 2 % con un rango de tolerancia
      // de 1 % a 3 %.
      fuente: 'BCRP, «Metas explícitas de inflación»: 2 % al año, con un rango de 1 % a 3 %, desde 2007.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoU(r);
          return {
            enunciado: enunU(q, r.elegir(['Un bazar', 'Una ferretería'])),
            datos: [D_UNICO],
            pasos: [
              { tipo: 'pide', texto: 'Piden un solo descuento que deje el mismo precio final que los dos seguidos.' },
              { tipo: 'datos', texto: ['Los dos descuentos son de ', I(`${q.d1} %`), ' y de ', I(`${q.d2} %`), '.'] },
              { tipo: 'regla', texto: 'Cada descuento deja pagar una parte; esas partes se multiplican. Lo que falta para el 100 % es el descuento único.' },
              { tipo: 'cuentas', texto: 'Se paga el producto de los factores; el descuento único es el resto.', ecuacion: [`${f2(1 - q.d1 / 100)} × ${f2(1 - q.d2 / 100)} = ${fx(q.paga / 100)}`, SEP, `100 % − ${pctT(q.paga)} % = `, F(`${pctT(q.u)} %`)] },
              { tipo: 'sentido', texto: `Es menos que ${q.d1} + ${q.d2} = ${q.d1 + q.d2} %: el segundo descuento se tomó de un precio más chico.` },
            ],
            respuesta: [F(`${pctT(q.u)} %`)],
          };
        }
        if (tipo === 2) {
          const q = casoA(r);
          return {
            enunciado: enunA(q, 'una losa deportiva'),
            datos: ['área del rectángulo = largo × ancho', D_SUC],
            pasos: [
              { tipo: 'pide', texto: 'Piden en qué porcentaje cambia el área.' },
              { tipo: 'datos', texto: ['El largo se multiplica por ', I(f2(1 + q.ca / 100)), ' y el ancho, por ', I(f2(1 + q.cb / 100)), '.'] },
              { tipo: 'regla', texto: 'El área es largo por ancho: sus factores se multiplican, como dos cambios sucesivos.' },
              { tipo: 'cuentas', texto: 'Se multiplican los dos factores.', ecuacion: [`${f2(1 + q.ca / 100)} × ${f2(1 + q.cb / 100)} = ${fx(q.area / 100)}`] },
              { tipo: 'sentido', texto: `El área nueva es el ${pctT(q.area)} % de la de antes: ${fmtArea(q.area).toLowerCase()}.` },
            ],
            respuesta: [F(fmtArea(q.area))],
          };
        }
        const q = casoS(r, ['cocina', 'terma']);
        return {
          enunciado: enunS(q),
          datos: [D_SUC],
          pasos: [
            { tipo: 'pide', texto: 'Piden el precio después de los dos cambios.' },
            { tipo: 'datos', texto: ['Precio de inicio: ', O(sol(q.P0)), '. Factores: ', I(f2(1 + q.c1 / 100)), ' y ', I(f2(1 + q.c2 / 100)), '.'] },
            { tipo: 'regla', texto: 'El segundo cambio se toma del precio que dejó el primero: los factores se multiplican.' },
            { tipo: 'cuentas', texto: 'Un cambio y después el otro.', ecuacion: [`${solT(q.P0)} × ${f2(1 + q.c1 / 100)} = ${solT(q.P1)}`, SEP, `${solT(q.P1)} × ${f2(1 + q.c2 / 100)} = `, F(solT(q.P2))] },
            { tipo: 'sentido', texto: `Sumando los porcentajes daría ${sol(q.P0 * (1 + (q.c1 + q.c2) / 100))}: no es lo mismo.` },
          ],
          respuesta: [F(sol(q.P2))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el precio tras dos cambios · 1 el descuento único de dos descuentos · 2 el área
    // de un rectángulo con el largo y el ancho cambiados (San Marcos 2019-II, nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Multiplica los factores, no sumes porcentajes.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoU(r), opcionesU);
          return { pregunta: enunU(q, r.elegir(TIENDAS_U)), datos: [D_UNICO], opciones: ops,
            solucion: { texto: 'Se paga el producto de los factores; el descuento único es lo que falta para el 100 %.', ecuacion: [`${f2(1 - q.d1 / 100)} × ${f2(1 - q.d2 / 100)} = ${fx(q.paga / 100)}`, SEP, `100 % − ${pctT(q.paga)} % = `, F(`${pctT(q.u)} %`)] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoA(r), opcionesA);
          return { pregunta: enunA(q, r.elegir(['un terreno', 'un huerto', 'un patio'])), datos: ['área del rectángulo = largo × ancho', D_SUC], opciones: ops,
            solucion: { texto: 'El área es largo por ancho: sus factores se multiplican.', ecuacion: [`${f2(1 + q.ca / 100)} × ${f2(1 + q.cb / 100)} = ${fx(q.area / 100)}`, SEP, F(fmtArea(q.area))] } };
        }
        const { c: q, ops } = conOpciones(() => casoS(r, ['refri', 'celular', 'bici']), opcionesS);
        return { pregunta: enunS(q), datos: [D_SUC], opciones: ops,
          solucion: { texto: 'El segundo cambio se toma del precio que dejó el primero.', ecuacion: [`${solT(q.P0)} × ${f2(1 + q.c1 / 100)} = ${solT(q.P1)}`, SEP, `${solT(q.P1)} × ${f2(1 + q.c2 / 100)} = `, F(sol(q.P2))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Cambios sucesivos» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → S/ 216 · 2 → 0,81 · 3 → S/ 1210 · 4 → S/ 240 · 5 → 75 % · 6 → 44 % · 7 → S/ 1350 · 8 → S/ 432 · 9 → S/ 500 · 10 → 32 % ·
  // 11 → aumenta 4 % (B) · 12 → 64 % (D) · 13 → 25 % (A) · 14 → S/ 2000 (E) · 15 → bajó 25 % (C).
  comprobar('ejemplos de la idea 3', [[300 * 0.8 * 0.9, 216], [0.9 * 0.9, 0.81], [1000 * 1.1 * 1.1, 1210], [400 * 0.75 * 0.8, 240], [400 * 0.8 * 0.75, 240],
    [100 - 50 * 50 / 100, 75], [100 - 70 * 80 / 100, 44], [1500 * 1.2 * 0.75, 1350], [800 * 0.9 * 0.8 * 0.75, 432], [360 / (0.8 * 0.9), 500], [(1.1 * 1.2 - 1) * 100, 32],
    [(1.3 * 0.8 - 1) * 100, 4], [100 - 0.9 * 0.8 * 0.5 * 100, 64], [(1 / 0.8 - 1) * 100, 25], [1530 / (0.9 * 0.85), 2000], [(1 - 1.25 * 1.2 * 0.5) * 100, 25],
    [r2(1530 * 1.1 * 1.15), 1935.45], [1530 / 0.75, 2040], [1530 * 1.25, 1912.5], [1530 / 0.9, 1700]]);
  const EJEMPLOS_SUC = [
    ejemplo({ nivel: 1, titulo: 'Dos descuentos seguidos', caso: 's|zapatillas|300|-20|-10',
      enunciado: 'Unas zapatillas de S/ 300 tienen un descuento de 20 % y, sobre ese precio, otro de 10 %. ¿Cuánto se paga?',
      datos: [D_SUC],
      solucion: [{ texto: 'Primero se paga el 80 %, y del precio que queda, el 90 %.', ecuacion: [O('300'), ' × ', I('0,8'), ' × ', I('0,9'), ' = ', F('216')] }],
      respuesta: [F('S/ 216')] }),
    ejemplo({ nivel: 1, titulo: 'El factor de dos cupones', caso: 'f|10|10',
      enunciado: '¿Por qué número se multiplica un precio al bajarlo 10 % y después otro 10 %?',
      datos: [D_SUC],
      solucion: [{ texto: 'Cada cupón multiplica por 0,9: el precio se multiplica por 0,9 dos veces.', ecuacion: [I('0,9'), ' × ', I('0,9'), ' = ', F('0,81')] }],
      respuesta: ['Por ', F('0,81')] }),
    ejemplo({ nivel: 1, titulo: 'Dos aumentos', caso: 's|precio|1000|10|10',
      enunciado: 'Un precio de S/ 1000 sube 10 % y, después, otro 10 %. ¿En cuánto queda?',
      datos: [D_SUC],
      solucion: [{ texto: 'El primer aumento lo deja en S/ 1100; el segundo se toma de S/ 1100.', ecuacion: [O('1000'), ' × ', I('1,1'), ' × ', I('1,1'), ' = ', F('1210')] }],
      respuesta: [F('S/ 1210')] }),
    ejemplo({ nivel: 1, titulo: 'El orden de los descuentos', caso: 's|orden|400|-25|-20',
      enunciado: 'A un precio de S/ 400 se le hace primero 25 % de descuento y después 20 %. ¿Y si se hacen al revés? ¿Cuánto se paga en cada caso?',
      datos: [D_SUC],
      solucion: [{ texto: 'Los factores son 0,75 y 0,8. Multiplicar en un orden o en el otro da lo mismo.', ecuacion: ['400 × 0,75 × 0,8 = 400 × 0,8 × 0,75 = ', F('240')] }],
      respuesta: [F('S/ 240'), ' en los dos casos'] }),
    ejemplo({ nivel: 1, titulo: 'Mitad de la mitad', caso: 'u|50|50',
      enunciado: 'Dos descuentos sucesivos de 50 % y 50 %, ¿a qué descuento único equivalen?',
      datos: [D_UNICO],
      solucion: [{ texto: 'Se paga la mitad de la mitad: el 25 %. Falta el 75 % para el 100 %.', ecuacion: ['100 % − 25 % = ', F('75 %')] }],
      respuesta: [F('75 %'), ', no 100 %'] }),
    ejemplo({ nivel: 2, titulo: 'Un descuento único', caso: 'u|20|30',
      enunciado: 'Una tienda ofrece 30 % de descuento y, sobre ese precio, 20 % más. ¿A qué descuento único equivale?',
      datos: [D_UNICO],
      solucion: [{ texto: 'Se paga el 70 % y, de eso, el 80 %.', ecuacion: ['0,7 × 0,8 = 0,56'] },
        { texto: 'Se paga el 56 %: el descuento es el resto.', ecuacion: ['100 % − 56 % = ', F('44 %')] }],
      respuesta: [F('44 %')] }),
    ejemplo({ nivel: 2, titulo: 'Sube y después baja', caso: 's|tele|1500|20|-25',
      enunciado: 'Un televisor de S/ 1500 sube 20 % y, después, tiene 25 % de descuento. ¿Cuánto cuesta al final?',
      datos: [D_SUC],
      solucion: [{ texto: 'Tras subir cuesta S/ 1800; el descuento se toma de ahí.', ecuacion: [O('1500'), ' × ', I('1,2'), ' = 1800'] },
        { texto: 'Se paga el 75 % de 1800:', ecuacion: ['1800 × ', I('0,75'), ' = ', F('1350')] }],
      respuesta: [F('S/ 1350')] }),
    ejemplo({ nivel: 2, titulo: 'Tres descuentos', caso: 's3|800|10|20|25',
      enunciado: 'A un precio de S/ 800 se le hacen descuentos sucesivos de 10 %, 20 % y 25 %. ¿Cuánto se paga?',
      datos: [D_SUC],
      solucion: [{ texto: 'Tres factores: 0,9; 0,8 y 0,75.', ecuacion: ['0,9 × 0,8 × 0,75 = 0,54'] },
        { texto: 'Se paga el 54 % de 800:', ecuacion: [O('800'), ' × ', I('0,54'), ' = ', F('432')] }],
      respuesta: [F('S/ 432')] }),
    ejemplo({ nivel: 2, titulo: 'El precio antes de dos descuentos', caso: 'antes2|500|20|10',
      enunciado: 'Tras dos descuentos sucesivos de 20 % y 10 %, una mochila cuesta S/ 360. ¿Cuánto costaba antes?',
      datos: [D_SUC],
      solucion: [{ texto: 'Los dos factores juntos: 0,8 × 0,9 = 0,72. S/ 360 es el precio de antes por 0,72.', ecuacion: [O('P₀'), ' × ', I('0,72'), ' = 360'] },
        { texto: 'Se deshace dividiendo:', ecuacion: ['360 ÷ 0,72 = ', F('500')] }],
      respuesta: [F('S/ 500')] }),
    ejemplo({ nivel: 2, titulo: 'Un aumento único', caso: 'au|10|20',
      enunciado: 'Dos aumentos sucesivos de 10 % y 20 %, ¿a qué aumento único equivalen?',
      datos: [D_SUC],
      solucion: [{ texto: 'Los factores se multiplican:', ecuacion: [I('1,1'), ' × ', I('1,2'), ' = 1,32'] },
        { texto: 'El precio final es el 132 % del de inicio: subió 32 %, no 30 %.', ecuacion: ['132 % − 100 % = ', F('32 %')] }],
      respuesta: [F('32 %')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'El área de un terreno', caso: 'a|30|-20',
      enunciado: 'El largo de un terreno rectangular aumenta 30 % y su ancho disminuye 20 %. ¿Qué pasa con su área?',
      datos: ['área del rectángulo = largo × ancho', D_SUC],
      alternativas: ['Aumenta 10 %', 'Aumenta 4 %', 'Aumenta 50 %', 'Aumenta 104 %', 'Aumenta 6 %'], correcta: 'Aumenta 4 %',
      errores: { 'Aumenta 10 %': 30 - 20, 'Aumenta 50 %': 30 + 20, 'Aumenta 104 %': 104, 'Aumenta 6 %': 30 * 20 / 100 },
      solucion: [{ texto: 'El área es largo por ancho: sus factores se multiplican.', ecuacion: [I('1,3'), ' × ', I('0,8'), ' = 1,04'] },
        { texto: 'El área nueva es el 104 % de la de antes:', ecuacion: ['104 % − 100 % = ', F('4 %')] }],
      explica: '**A** resta los porcentajes, 30 − 20 = 10; **C** los suma: 50; **D** toma el 104 % como aumento, y **E** multiplica 30 × 20 ÷ 100 = 6.',
      respuesta: [{ negrita: 'B' }, ', ', F('aumenta 4 %')] }),
    ejemplo({ nivel: 3, titulo: 'Tres descuentos, uno solo', caso: 'u3|10|20|50',
      enunciado: 'Tres descuentos sucesivos de 10 %, 20 % y 50 %, ¿a qué descuento único equivalen?',
      datos: [D_UNICO],
      alternativas: ['80 %', '36 %', '60 %', '64 %', '≈ 26,67 %'], correcta: '64 %',
      errores: { '80 %': 10 + 20 + 50, '36 %': 36, '60 %': 10 + 50, '≈ 26,67 %': 80 / 3 },
      solucion: [{ texto: 'Se paga el producto de los tres factores.', ecuacion: ['0,9 × 0,8 × 0,5 = 0,36'] },
        { texto: 'Se paga el 36 %: el descuento único es el resto.', ecuacion: ['100 % − 36 % = ', F('64 %')] }],
      explica: '**A** suma los tres: 80 %; **B** da lo que se paga, 36 %; **C** olvida el 20 %: 10 + 50 = 60, y **E** promedia los tres: 80 ÷ 3 ≈ 26,67 %.',
      respuesta: [{ negrita: 'D' }, ', ', F('64 %')] }),
    ejemplo({ nivel: 3, titulo: 'El aumento que compensa', caso: 'comp|20',
      enunciado: 'Un precio baja 20 %. ¿En qué porcentaje tiene que subir después para volver a su valor de antes?',
      datos: [D_SUC],
      alternativas: ['25 %', '20 %', '80 %', '120 %', '125 %'], correcta: '25 %',
      errores: { '20 %': 20, '80 %': 80, '120 %': 100 + 20, '125 %': 1 / 0.8 * 100 },
      solucion: [{ texto: 'Tras bajar queda el 0,8 del precio. Hay que multiplicar por un factor que devuelva 1.', ecuacion: [I('0,8'), ' × factor = 1'] },
        { texto: 'El factor que devuelve el precio es 1 entre 0,8. Lo que pasa de 1 es la subida, en centésimos:', ecuacion: ['1 ÷ ', I('0,8'), ' = ', I('1,25'), SEP, I('1,25'), ' − 1 = 0,25 = ', F('25 %')] }],
      explica: '**B** sube el mismo 20 %, pero desde un precio más chico, y no alcanza; **C** da el factor de la bajada, 80 %; **D** suma 100 + 20 = 120, y **E** da el factor 1,25 por 100: 125 %, que es el precio nuevo, no la subida.',
      respuesta: [{ negrita: 'A' }, ', ', F('25 %')] }),
    ejemplo({ nivel: 3, titulo: 'La refrigeradora con dos descuentos', caso: 'antes2|2000|10|15',
      enunciado: 'Una refrigeradora se vende a S/ 1530 después de descuentos sucesivos de 10 % y 15 %. ¿Cuál era su precio antes de los descuentos?',
      datos: [D_SUC],
      alternativas: ['S/ 2040', 'S/ 1935,45', 'S/ 1912,50', 'S/ 1700', 'S/ 2000'], correcta: 'S/ 2000',
      errores: { 'S/ 2040': 1530 / 0.75, 'S/ 1935,45': 1530 * 1.1 * 1.15, 'S/ 1912,50': 1530 * 1.25, 'S/ 1700': 1530 / 0.9 },
      solucion: [{ texto: 'Los dos factores juntos: 0,9 × 0,85 = 0,765. S/ 1530 es el precio de antes por 0,765.', ecuacion: [O('P₀'), ' × ', I('0,765'), ' = 1530'] },
        { texto: 'Se deshace dividiendo:', ecuacion: ['1530 ÷ 0,765 = ', F('2000')] }],
      explica: '**A** suma los descuentos, 25 %, y divide entre 0,75: 2040; **B** sube 10 % y 15 % al precio final: ≈ 1935,45; **C** sube 25 % a 1530: 1912,50, y **D** deshace solo el 10 %: 1700.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 2000')] }),
    ejemplo({ nivel: 3, titulo: 'Sube, sube y baja', caso: 's3|pasaje|25|20|-50',
      enunciado: 'Un pasaje subió 25 % en enero y 20 % en marzo; en abril bajó 50 %. Comparado con su precio de inicio, ¿cómo quedó?',
      datos: [D_SUC],
      alternativas: ['Subió 50 %', 'Bajó 5 %', 'Bajó 25 %', 'Bajó 75 %', 'Bajó 50 %'], correcta: 'Bajó 25 %',
      errores: { 'Subió 50 %': 50, 'Bajó 5 %': -(25 + 20 - 50), 'Bajó 75 %': 75, 'Bajó 50 %': 50 },
      solucion: [{ texto: 'Tres factores seguidos, que se multiplican.', ecuacion: [I('1,25'), ' × ', I('1,2'), ' × ', I('0,5'), ' = 0,75'] },
        { texto: 'Cuesta el 75 % del precio de inicio:', ecuacion: ['100 % − 75 % = ', F('25 %')] }],
      explica: '**A** olvida la bajada: 1,25 × 1,2 = 1,5, subió 50 %; **B** suma 25 + 20 − 50 = −5; **D** toma el 0,75 que queda como si fuera lo que bajó, y **E** mira solo la bajada de abril.',
      respuesta: [{ negrita: 'C' }, ', ', F('bajó 25 %')] }),
  ];
  sucesivos.ejemplos = EJEMPLOS_SUC;
  juntar('sucesivos', EJEMPLOS_SUC, ['s|celular|500|20|-20', 'u|10|10', 'a|20|-20', 'a|-20|20']);

  // ====================================================================================================================
  // ---------- Idea 4: costo, venta y ganancia ----------
  // Objeto de la primera pantalla: la chompa de alpaca de un puesto y tres barras a la misma escala: lo que costó, el
  // precio de lista y lo que se cobró (arit-porcentaje, escenas «objeto» y «barras»). Cambia: cuánto sube el precio de
  // lista sobre el costo y la rebaja. · Permanece: el costo de S/ 120. · Progresa: la venta y la ganancia (o pérdida). · Se
  // reserva: la ganancia comparada con la venta (Predice). · Debe verse: la rebaja se toma de la lista; la ganancia, del costo.
  const PCOSTO = 120;
  const chompaFig = (m, d, o = {}) => {
    const PL = PCOSTO * (1 + m / 100), Pv = PL * (1 - d / 100), G = Pv - PCOSTO;
    return fig({ escenas: [
      o.objeto === false ? null : { escena: 'objeto', icono: 'chompa', lineas: ['Chompa de alpaca', 'del puesto de Rosa'] },
      { escena: 'barras', max: 216, barras: [{ rotulo: 'Costo (Pc)', valor: PCOSTO, papel: 'dato', texto: sol(PCOSTO) }, { rotulo: 'Precio de lista (PL)', valor: PL, texto: sol(PL) },
        { rotulo: `Venta (Pv), con ${d} % de rebaja`, valor: Pv, texto: sol(Pv), tramo: d ? { desde: Pv, hasta: PL } : undefined }] },
    ].filter(Boolean), nota: Math.abs(G) < 1e-9 ? 'Ni gana ni pierde' : G > 0 ? `Ganancia: ${sol(G)}` : `Pérdida: ${sol(-G)}` });
  };
  const D_GAN = 'ganancia = precio de venta − precio de costo';
  const D_REB = 'precio de venta = precio de lista × (1 − rebaja/100)';
  // Porcentaje de ganancia sobre el costo o sobre la venta (la base la dice el enunciado).
  const CTX_G = ['una casaca', 'un par de botas', 'una mochila', 'un reloj', 'una lámpara', 'una silla'];
  function casoG(r, cosas, idea = 'costo-venta') {
    for (let i = 0; i < 400; i++) {
      const cosa = r.elegir(cosas), Pc = r.elegir([40, 50, 60, 75, 80, 100, 120, 150, 160, 200, 250]), g = r.elegir([10, 20, 25, 30, 40, 50, 60]);
      const Pv = Pc * (1 + g / 100), sobre = r() < 0.5 ? 'costo' : 'venta', G = Pv - Pc, resp = G / (sobre === 'costo' ? Pc : Pv) * 100;
      if (!entero(Pv) || !exacto2(resp) || usado(idea, `g|${Pc}|${Pv}|${sobre}`)) continue;
      return { cosa, Pc, Pv, G, sobre, resp, otra: G / (sobre === 'costo' ? Pv : Pc) * 100 };
    }
    throw new Error('casoG');
  }
  const enunG = q => `Una tienda compró ${q.cosa} a ${sol(q.Pc)} y ${/^una /.test(q.cosa) ? 'la' : 'lo'} vendió a ${sol(q.Pv)}. ¿Qué porcentaje del precio de ${q.sobre} es la ganancia?`;
  function opcionesG(q) {
    const fmt = v => `${pctT(v)} %`, base = q.sobre === 'costo' ? q.Pc : q.Pv;
    return opciones(q.resp, [
      { id: 'base', valor: q.otra, error: 'AR3', siFuera: v => `La ganancia, S/ ${f0(q.G)}, está bien, pero entre ${solT(q.sobre === 'costo' ? q.Pv : q.Pc)} da ${v}: piden el porcentaje del precio de ${q.sobre}, ${sol(base)}.` },
      { id: 'cociente', valor: q.Pv / q.Pc * 100, error: 'AR4', siFuera: v => `${solT(q.Pv)} ÷ ${solT(q.Pc)} por 100 da ${v}: eso compara los dos precios. La ganancia es solo lo que sobra.` },
      { id: 'soles', valor: q.G, error: 'PC-SOLES', siFuera: v => `La ganancia es S/ ${f0(q.G)}, pero eso son soles: ${v} sería si la base fuera S/ 100.` },
    ], fmt, 4);
  }
  // Precio de lista para ganar g % del costo con una rebaja de d % (UNI, San Marcos).
  function casoL(r, cosas, idea = 'costo-venta') {
    for (let i = 0; i < 400; i++) {
      const cosa = r.elegir(cosas), Pc = r.elegir([60, 80, 100, 120, 150, 160, 180, 200, 240]), g = r.elegir([10, 20, 25, 30, 40, 50]), d = r.elegir([10, 20, 25, 40]);
      const Pv = Pc * (1 + g / 100), PL = Pv / (1 - d / 100);
      if (!exacto2(Pv) || !exacto2(PL) || usado(idea, `l|${Pc}|${g}|${d}`)) continue;
      return { cosa, Pc, g, d, Pv, PL };
    }
    throw new Error('casoL');
  }
  const enunL = q => `Una tienda compra ${q.cosa} a ${sol(q.Pc)}. Quiere ganar el ${q.g} % del costo aunque haga una rebaja del ${q.d} % sobre el precio de lista. ¿Qué precio de lista debe poner?`;
  // La ganancia tomada sobre la venta (base equivocada) da un precio de lista mayor que el correcto; entra en la mitad de
  // los casos, para que la correcta no sea siempre la mayor.
  function opcionesL(q) {
    const venta = { id: 'venta', valor: q.Pc / (1 - q.g / 100) / (1 - q.d / 100), error: 'AR3', siFuera: v => `Dividir entre ${f2(1 - q.d / 100)} está bien, pero tomar la ganancia sobre el precio de venta da ${v}: el ${q.g} % es del costo, ${sol(q.Pc)}.` };
    const conVenta = (q.Pc / 20 + q.g / 10 + q.d / 5) % 2 < 1;
    return opciones(q.PL, (conVenta ? [venta] : []).concat([
      { id: 'sube', valor: q.Pv * (1 + q.d / 100), error: 'AR5', siFuera: v => `El precio de venta, ${sol(q.Pv)}, está bien. Pero subirle ${q.d} % da ${v}: la rebaja se toma del precio de lista, que es mayor. Hay que dividir entre ${f2(1 - q.d / 100)}.` },
      { id: 'suma', valor: q.Pc * (1 + (q.g + q.d) / 100), error: 'AR1', siFuera: v => `Sumar ${q.g} % + ${q.d} % al costo da ${v}, pero los dos porcentajes tienen bases distintas: la ganancia, el costo; la rebaja, la lista.` },
      { id: 'sinReb', valor: q.Pv, error: 'AT-CUAL', siFuera: v => `Ganar el ${q.g} % da un precio de venta de ${v}, bien hallado. Pero con la rebaja se cobraría menos: falta el precio de lista.` },
    ]), sol, 4);
  }
  // Precio por unidad con envío y unidades dañadas (San Marcos 2026-II).
  const CTX_U = [{ cosa: 'polos', uno: 'polo' }, { cosa: 'cuadernos', uno: 'cuaderno' }, { cosa: 'tazas', uno: 'taza', fem: true }, { cosa: 'gorras', uno: 'gorra', fem: true }];
  function casoU2(r, idea = 'costo-venta') {
    for (let i = 0; i < 600; i++) {
      const cx = r.elegir(CTX_U), n = r.elegir([40, 50, 60, 80, 100]), c = r.elegir([5, 8, 10, 12, 15, 20]), e = r.elegir([40, 50, 60, 80, 100, 120]);
      const k = r.elegir([4, 5, 8, 10, 20]), g = r.elegir([10, 20, 25, 30, 50]);
      const total = n * c + e, precio = total * (1 + g / 100) / (n - k);
      if (k >= n / 2 || !exacto2(precio) || usado(idea, `u|${n}|${c}|${e}|${k}|${g}`)) continue;
      return { cx, n, c, e, k, g, total, precio };
    }
    throw new Error('casoU2');
  }
  const enunU2 = q => `Un comerciante compra ${q.n} ${q.cx.cosa} a ${sol(q.c)} cada ${q.cx.fem ? 'una' : 'uno'} y paga ${sol(q.e)} de envío. Llegan ${q.k} ${q.cx.fem ? 'dañadas' : 'dañados'}. ¿A cuánto debe vender cada ${q.cx.fem ? 'una de las buenas' : 'uno de los buenos'} para ganar el ${q.g} % del costo total?`;
  function opcionesU2(q) {
    const venta = { id: 'venta', valor: q.total / (1 - q.g / 100) / (q.n - q.k), error: 'AR3', siFuera: v => `Repartir entre ${q.cx.fem ? 'las' : 'los'} ${q.n - q.k} ${q.cx.fem ? 'buenas' : 'buenos'} está bien, pero tomar la ganancia sobre la venta da ${v}: el ${q.g} % es del costo total, ${sol(q.total)}.` };
    const conVenta = (q.n / 10 + q.c + q.k) % 2 < 1;
    return opciones(q.precio, (conVenta ? [venta] : []).concat([
      { id: 'todas', valor: q.total * (1 + q.g / 100) / q.n, error: 'PC-TOTAL', siFuera: v => `El costo total con ganancia está bien, pero dividirlo entre ${q.cx.fem ? 'las' : 'los'} ${q.n} da ${v}: los ${q.k} ${q.cx.fem ? 'dañadas' : 'dañados'} no se venden.` },
      { id: 'sinEnvio', valor: q.n * q.c * (1 + q.g / 100) / (q.n - q.k), error: 'AT-CUAL', siFuera: v => `Repartir entre ${q.cx.fem ? 'las' : 'los'} ${q.n - q.k} ${q.cx.fem ? 'buenas' : 'buenos'} está bien, pero sin el envío da ${v}: el envío también es parte del costo.` },
      { id: 'uno', valor: q.c * (1 + q.g / 100), error: 'AT-CUAL', siFuera: v => `Ganar el ${q.g} % sobre ${sol(q.c)} da ${v}, pero así no se cubren el envío ni los dañados.` },
    ]), sol, 4);
  }

  const costoVenta = {
    id: 'costo-venta',
    titulo: 'Costo, venta y ganancia',
    pregunta: '¿Sobre qué precio se calcula la ganancia?',
    temas: ['Precio de costo, de lista y de venta', 'Ganancia y pérdida'],
    pieza: PZ,
    aprendizaje: 'La ganancia es venta menos costo; su porcentaje se toma del costo, salvo que digan otra base. La rebaja sale del precio de lista.',
    actividad: 'Poner precio y rebaja a una chompa de alpaca y ver cuánto gana el puesto.',
    lee: {
      tarjetas: [
        { titulo: 'Tres precios', texto: 'Rosa compra chompas de alpaca para su puesto: lo que paga es el precio de costo. En la vitrina les pone un precio de lista. Lo que el cliente paga al final, con la rebaja, es el precio de venta.' },
        { titulo: 'Ganar o perder', texto: 'Si el precio de venta supera al costo, Rosa tiene ganancia; si queda por debajo, tiene pérdida. En soles, las dos salen de restar el costo al precio de venta.',
          pieza: PZ, dibujo: chompaFig(50, 10, { objeto: false }) },
        { titulo: 'Qué mirar al jugar', texto: 'El costo es S/ 120. Sube el precio de lista y ponle una rebaja. Mira de qué barra sale la rebaja y con cuál se compara la ganancia.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La chompa costó S/ 120. Elige cuánto sube el precio de lista sobre el costo y qué rebaja hace Rosa al vender.',
      mision: {
        texto: 'Con una rebaja del 25 %, haz que el puesto gane justo el 20 % del costo.',
        logrado: v => v.m === 60 && v.d === 25,
        bien: ['Listo: lista S/ 192, venta S/ 144. Gana S/ 24: el 20 % de S/ 120.'],
        pista: 'Ganar el 20 % de S/ 120 es vender a S/ 144. ¿De qué lista sale?',
      },
      voz: 'La rebaja sale de la lista; la ganancia, del costo.',
      leyenda: [
        { s: O('Pc'), t: 'el precio de costo: lo que pagó Rosa' },
        { s: 'PL', t: 'el precio de lista de la vitrina' },
        { s: 'Pv', t: 'el precio de venta, con la rebaja' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Lista sobre el costo (%)', color: 'c-i', min: 10, max: 80, paso: 10, inicio: 30, unidad: '%', decimales: 0 },
        { id: 'd', etiqueta: 'Rebaja (%)', color: 'c-i', min: 0, max: 40, paso: 5, inicio: 10, unidad: '%', decimales: 0 },
      ],
      dibujo: v => chompaFig(v.m, v.d),
      lectura: v => { const G = PCOSTO * (1 + v.m / 100) * (1 - v.d / 100) - PCOSTO; return [Math.abs(G) < 1e-9 ? 'ni gana ni pierde' : G > 0 ? 'gana ' : 'pierde ', Math.abs(G) < 1e-9 ? '' : I(pct(Math.abs(G) / PCOSTO * 100)), Math.abs(G) < 1e-9 ? '' : ' del costo']; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Rosa compró un polo a S/ 40 y lo vendió a S/ 60. ¿Qué porcentaje del precio de venta es su ganancia?',
      datos: ['Precio de costo: S/ 40.', 'Precio de venta: S/ 60.'],
      voz: 'Ojo: ¿de qué precio piden el porcentaje?',
      opciones: [
        { id: 'c', texto: '≈ 33,3 %', correcta: true },
        { id: 'costo', texto: '50 %', error: 'AR3', siFuera: 'Ganar S/ 20 está bien, pero 20 ÷ 40 da 50 %: eso es sobre el costo. Aquí la base es la venta, S/ 60.' },
        { id: 'cociente', texto: '≈ 66,7 %', error: 'AR4', siFuera: 'Dividir 40 ÷ 60 da 66,7 %: eso es lo que costó el polo comparado con la venta, no la ganancia.' },
        { id: 'soles', texto: '20 %', error: 'PC-SOLES', siFuera: 'Gana S/ 20, bien hallado, pero son soles: el 20 % sería si la venta fuera S/ 100.' },
      ],
      dibujo: fig({ escenas: [{ escena: 'objeto', icono: 'polo', lineas: ['Polo', { t: 'Costo: S/ 40', papel: 'dato' }, 'Venta: S/ 60'] }] }),
      revelar: fig({ escenas: [{ escena: 'barras', max: 60, barras: [{ rotulo: 'Costo', valor: 40, texto: 'S/ 40' }, { rotulo: 'Venta: la base', valor: 60, papel: 'dato', texto: 'S/ 60', tramo: { desde: 40, hasta: 60 } }] }],
        nota: [{ t: 'S/ 20 de S/ 60: ≈ 33,3 %', papel: 'seguro' }] }),
      coincide: 'Coincide: gana S/ 20, y 20 de 60 es un tercio: cerca del 33,3 % de la venta.',
      noCoincide: 'Revisemos: piden el porcentaje de la venta. ¿Qué parte de S/ 60 son S/ 20?',
    },
    mira: {
      haz: ['Elige la base', 'Calcula por 100', 'Compara las dos bases'],
      pieza: PZ,
      datos: { escenas: [{ escena: 'barras', max: 60, barras: [{ rotulo: 'Costo', valor: 40, papel: 'dato', texto: 'S/ 40' }, { rotulo: 'Venta', valor: 60, texto: 'S/ 60', tramo: { desde: 40, hasta: 60 } }] }],
        nota: [{ t: 'Ganancia: S/ 20', desde: 0 }, { t: 'S/ 20 de S/ 60: ≈ 33,3 %', papel: 'seguro', desde: 2 }] },
      voz: 'Los mismos soles, otra base.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La ganancia es lo que sobra de la venta al quitar el costo: S/ 20, el tramo punteado.', ecuacion: ['60 − ', O('40'), ' = 20'] },
        { estado: { corte: 1 }, texto: 'Comparada con el costo, sería 20 ÷ 40, el 50 %. Pero la pregunta pide el porcentaje de la venta: la base es S/ 60.', ecuacion: ['20 ÷ ', O('60'), ' ≈ 0,333'] },
        { estado: { corte: 2 }, texto: 'Por 100: la ganancia es cerca del 33,3 % del precio de venta.', ecuacion: ['0,333 × 100 ≈ ', F('33,3 %')] },
        { estado: { corte: 3 }, texto: 'Los mismos S/ 20 son el 50 % del costo y el 33,3 % de la venta. Si el problema no dice de qué, se toma del costo.' },
      ],
    },
    regla: {
      texto: 'La ganancia es lo que queda al restar el precio de costo, Pc, al precio de venta, Pv; si sale negativa, es una pérdida. Su porcentaje se toma del costo, salvo que digan «de la venta». La rebaja se toma del precio de lista, PL: con 10 % de rebaja se paga el 90 %, así que Pv es PL por 0,9.',
      ecuacion: ['G = Pv − ', O('Pc'), SEP, '192 × ', I('0,75'), ' = 144', SEP, '144 − ', O('120'), ' = 24'],
      condicion: 'la ganancia se compara con el costo, salvo que el problema diga que es sobre la venta.',
      voz: 'Antes de dividir, pregunta: ¿de qué precio?',
      dibujo: chompaFig(60, 25, { objeto: false }),
    },
    // En el mundo: SUNAT, impuesto a la renta de tercera categoría del régimen general: 29,5 % de la renta neta (ventas
    // menos costos y gastos), no de lo vendido. Sin los números de la Predice (el polo).
    mundo: {
      hecho: 'El impuesto a la renta se cobra sobre la ganancia',
      parrafos: [
        'En el Perú, las empresas del régimen general pagan un impuesto a la renta del 29,5 %. No se cobra sobre todo lo que venden, sino sobre su renta neta: lo que ganan después de restar los costos y los gastos que la ley permite.',
        ['Por eso, para calcularlo, primero se resta y después se toma el porcentaje:',
          { linea: ['renta neta = ventas − costos y gastos'] },
          'Una empresa que vende mucho pero gana poco paga poco de este impuesto.'],
      ],
      pregunta: {
        texto: 'Una empresa vendió S/ 800 000 en el año, y sus costos y gastos fueron S/ 600 000. ¿Cuánto paga de impuesto a la renta?',
        opciones: [
          { id: 'c', texto: 'S/ 59 000', correcta: true },
          { id: 'ventas', texto: 'S/ 236 000', error: 'PC-BASE', siFuera: 'Ese es el 29,5 % de las ventas, pero el impuesto se toma de la renta neta, no de lo vendido.' },
          { id: 'costos', texto: 'S/ 177 000', error: 'PC-BASE', siFuera: 'Ese es el 29,5 % de los costos: no es la base del impuesto.' },
        ],
        porque: 'La renta neta es lo que queda de 800 000 al quitar 600 000: 200 000 soles. El 29,5 % de 200 000 es 59 000.',
      },
      // Búsqueda web (3 dic): SUNAT, «Tasas para la determinación del Impuesto a la Renta Anual» (tercera categoría):
      // régimen general, 29,5 % sobre la renta neta imponible, desde 2017.
      fuente: 'SUNAT, Impuesto a la Renta de tercera categoría, régimen general: 29,5 % de la renta neta.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoL(r, ['una cartera', 'un ventilador']);
          return {
            enunciado: enunL(q),
            datos: [D_GAN, D_REB],
            pasos: [
              { tipo: 'pide', texto: 'Piden el precio de lista: el que se anuncia antes de la rebaja.' },
              { tipo: 'datos', texto: ['Costo: ', O(sol(q.Pc)), '. Ganancia: ', I(`${q.g} %`), ' del costo. Rebaja: ', I(`${q.d} %`), ' de la lista.'] },
              { tipo: 'regla', texto: 'Primero el precio de venta con la ganancia; después se deshace la rebaja dividiendo, porque se toma de la lista.' },
              { tipo: 'cuentas', texto: 'Venta, y después lista.', ecuacion: [`${solT(q.Pc)} × ${f2(1 + q.g / 100)} = ${solT(q.Pv)}`, SEP, `${solT(q.Pv)} ÷ ${f2(1 - q.d / 100)} = `, F(solT(q.PL))] },
              { tipo: 'sentido', texto: `Comprueba: ${solT(q.PL)} con ${q.d} % menos es ${solT(q.Pv)}, y ${solT(q.Pv)} − ${solT(q.Pc)} es el ${q.g} % de ${solT(q.Pc)}.` },
            ],
            respuesta: [F(sol(q.PL))],
          };
        }
        if (tipo === 2) {
          const q = casoU2(r);
          return {
            enunciado: enunU2(q),
            datos: [D_GAN],
            pasos: [
              { tipo: 'pide', texto: `Piden el precio de cada ${q.cx.uno} ${q.cx.fem ? 'buena' : 'bueno'}, para ganar el ${q.g} % del costo total.` },
              { tipo: 'datos', texto: `El costo total es la compra más el envío; solo se venden ${q.n - q.k}.` },
              { tipo: 'regla', texto: 'La ganancia se toma del costo total; lo que se cobra se reparte entre los que se venden.' },
              { tipo: 'cuentas', texto: 'Costo total, venta total y precio de cada uno.', ecuacion: [`${q.n} × ${solT(q.c)} + ${solT(q.e)} = ${solT(q.total)}`, SEP, `${solT(q.total)} × ${f2(1 + q.g / 100)} ÷ ${q.n - q.k} = `, F(solT(q.precio))] },
              { tipo: 'sentido', texto: `Cuesta más que ${sol(q.c)} con ganancia, porque cubre el envío y los dañados.` },
            ],
            respuesta: [F(sol(q.precio))],
          };
        }
        const q = casoG(r, ['un ventilador', 'una cartera', 'una plancha']);
        const base = q.sobre === 'costo' ? q.Pc : q.Pv;
        return {
          enunciado: enunG(q),
          datos: [D_GAN],
          pasos: [
            { tipo: 'pide', texto: `Piden la ganancia como porcentaje del precio de ${q.sobre}.` },
            { tipo: 'datos', texto: ['Costo: ', sol(q.Pc), '. Venta: ', sol(q.Pv), '. La base es el precio de ', q.sobre, ': ', O(sol(base)), '.'] },
            { tipo: 'regla', texto: 'La ganancia es venta menos costo; se divide entre la base que piden y se multiplica por 100.' },
            { tipo: 'cuentas', texto: `La ganancia es S/ ${f0(q.G)}.`, ecuacion: [`${f0(q.G)} ÷ `, O(f0(base)), ' × 100 = ', F(`${pctT(q.resp)} %`)] },
            { tipo: 'sentido', texto: `Sobre el precio de ${q.sobre === 'costo' ? 'venta' : 'costo'} daría ${pct(q.otra)}: la base cambia el porcentaje.` },
          ],
          respuesta: [F(`${pctT(q.resp)} %`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el porcentaje de ganancia sobre el costo o sobre la venta · 1 el precio de lista
    // para ganar un % con una rebaja · 2 el precio de cada unidad buena con envío y dañadas (San Marcos 2026-II).
    ahoraTu: {
      pieza: PZ,
      voz: 'Pregunta siempre: ¿de qué precio?',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoL(r, ['una casaca', 'un par de botas', 'un reloj', 'una lámpara']), opcionesL);
          return { pregunta: enunL(q), datos: [D_GAN, D_REB], opciones: ops,
            solucion: { texto: 'Primero el precio de venta con la ganancia; la rebaja se deshace dividiendo.', ecuacion: [`${solT(q.Pc)} × ${f2(1 + q.g / 100)} = ${solT(q.Pv)}`, SEP, `${solT(q.Pv)} ÷ ${f2(1 - q.d / 100)} = `, F(sol(q.PL))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoU2(r), opcionesU2);
          return { pregunta: enunU2(q), datos: [D_GAN], opciones: ops,
            solucion: { texto: `El costo total incluye el envío; lo cobrado se reparte entre ${q.cx.fem ? 'las' : 'los'} ${q.n - q.k} que se venden.`, ecuacion: [`${q.n} × ${solT(q.c)} + ${solT(q.e)} = ${solT(q.total)}`, SEP, `${solT(q.total)} × ${f2(1 + q.g / 100)} ÷ ${q.n - q.k} = `, F(sol(q.precio))] } };
        }
        const { c: q, ops } = conOpciones(() => casoG(r, CTX_G), opcionesG);
        const base = q.sobre === 'costo' ? q.Pc : q.Pv;
        return { pregunta: enunG(q), datos: [D_GAN], opciones: ops,
          solucion: { texto: ['La ganancia, S/ ', f0(q.G), ', se divide entre el precio de ', q.sobre, ', ', O(sol(base)), '.'], ecuacion: [`${f0(q.G)} ÷ `, O(f0(base)), ' × 100 = ', F(`${pctT(q.resp)} %`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Costo, venta y ganancia» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → S/ 30 · 2 → 37,5 % · 3 → S/ 180 · 4 → 20 % · 5 → S/ 81 · 6 → 25 % · 7 → S/ 120 · 8 → 20 % · 9 → S/ 96 · 10 → 24 % ·
  // 11 → S/ 375 (D) · 12 → 25 % (A) · 13 → S/ 33 (C) · 14 → pierde S/ 50 (E) · 15 → S/ 160 (B).
  comprobar('ejemplos de la idea 4', [[110 - 80, 30], [30 / 80 * 100, 37.5], [150 * 1.2, 180], [50 / 250 * 100, 20], [90 * 0.9, 81], [25 / 100 * 100, 25],
    [156 / 1.3, 120], [(300 * 0.8 - 200) / 200 * 100, 20], [80 + 0.2 * 80, 96], [(650 - 500 - 30) / 500 * 100, 24], [240 * 1.25 / 0.8, 375],
    [0.2 / 0.8 * 100, 25], [(50 * 20 + 100) * 1.2 / 40, 33], [1200 - (600 / 1.2 + 600 / 0.8), -50], [250 * 0.8 / 1.25, 160],
    [240 * 1.25 * 1.2, 360], [240 * 1.45, 348], [1320 / 50, 26.4], [1200 / 40, 30], [1100 / 50, 22], [250 * 0.75, 187.5], [250 * 0.55, 137.5], [200 * 0.75, 150]]);
  const EJEMPLOS_CV = [
    ejemplo({ nivel: 1, titulo: 'La ganancia en soles', caso: 'gs|80|110',
      enunciado: 'Una tienda compra una chompa a S/ 80 y la vende a S/ 110. ¿Cuánto gana?',
      datos: [D_GAN],
      solucion: [{ texto: 'La ganancia es venta menos costo.', ecuacion: ['110 − ', O('80'), ' = ', F('30')] }],
      respuesta: [F('S/ 30')] }),
    ejemplo({ nivel: 1, titulo: 'Ganancia sobre el costo', caso: 'g|80|110|costo',
      enunciado: 'La chompa que costó S/ 80 se vendió a S/ 110. ¿Qué porcentaje del costo es la ganancia?',
      datos: [D_GAN],
      solucion: [{ texto: 'Gana S/ 30, y la base es el costo, S/ 80.', ecuacion: ['30 ÷ ', O('80'), ' × 100 = ', F('37,5 %')] }],
      respuesta: [F('37,5 %')] }),
    ejemplo({ nivel: 1, titulo: 'El precio para ganar', caso: 'pv|150|20',
      enunciado: 'Una tienda compra una mesa a S/ 150 y quiere ganar el 20 % del costo. ¿A cuánto debe venderla?',
      datos: [D_GAN],
      solucion: [{ texto: 'Vender con 20 % de ganancia es cobrar el 120 % del costo.', ecuacion: [O('150'), ' × ', I('1,2'), ' = ', F('180')] }],
      respuesta: [F('S/ 180')] }),
    ejemplo({ nivel: 1, titulo: 'Una pérdida', caso: 'g|250|200|costo',
      enunciado: 'Un comerciante compró una bicicleta a S/ 250 y la vendió a S/ 200. ¿Qué porcentaje del costo perdió?',
      datos: [D_GAN],
      solucion: [{ texto: 'Vendió por debajo del costo: perdió S/ 50. Se compara con el costo.', ecuacion: ['50 ÷ ', O('250'), ' × 100 = ', F('20 %')] }],
      respuesta: ['Perdió el ', F('20 %')] }),
    ejemplo({ nivel: 1, titulo: 'La rebaja sale de la lista', caso: 'reb|90|10',
      enunciado: 'Un polo tiene un precio de lista de S/ 90 y una rebaja del 10 %. ¿Cuál es su precio de venta?',
      datos: [D_REB],
      solucion: [{ texto: 'La rebaja se toma del precio de lista: se paga el 90 %.', ecuacion: ['90 × ', I('0,9'), ' = ', F('81')] }],
      respuesta: [F('S/ 81')] }),
    ejemplo({ nivel: 2, titulo: 'Ganancia sobre la venta', caso: 'g|75|100|venta',
      enunciado: 'Un libro costó S/ 75 y se vendió a S/ 100. ¿Qué porcentaje del precio de venta es la ganancia?',
      datos: [D_GAN],
      solucion: [{ texto: 'La ganancia es S/ 25. La base que piden es la venta, S/ 100.', ecuacion: ['25 ÷ ', O('100'), ' × 100 = ', F('25 %')] }],
      respuesta: [F('25 %')] }),
    ejemplo({ nivel: 2, titulo: 'El costo desde la venta', caso: 'pc|156|30',
      enunciado: 'Una tienda vendió una lámpara a S/ 156 y ganó el 30 % del costo. ¿Cuánto le costó?',
      datos: [D_GAN],
      solucion: [{ texto: 'S/ 156 es el costo, Pc, más el 30 % del costo: el 130 % del costo.', ecuacion: [O('Pc'), ' × ', I('1,3'), ' = 156'] },
        { texto: 'Se divide entre 1,3:', ecuacion: ['156 ÷ 1,3 = ', F('120')] }],
      respuesta: [F('S/ 120')] }),
    ejemplo({ nivel: 2, titulo: 'Lista, rebaja y ganancia', caso: 'lrg|200|300|20',
      enunciado: 'Un reloj costó S/ 200 y tiene un precio de lista de S/ 300. Se vende con 20 % de rebaja. ¿Qué porcentaje del costo se gana?',
      datos: [D_GAN, D_REB],
      solucion: [{ texto: 'La rebaja sale de la lista: se cobra el 80 % de 300.', ecuacion: ['300 × ', I('0,8'), ' = 240'] },
        { texto: 'Gana S/ 40, comparado con el costo:', ecuacion: ['40 ÷ ', O('200'), ' × 100 = ', F('20 %')] }],
      respuesta: [F('20 %')] }),
    ejemplo({ nivel: 2, titulo: 'Perder sobre la venta', caso: 'pv|80|-20|venta',
      enunciado: 'Una mochila se vendió a S/ 80, y se perdió el 20 % del precio de venta. ¿Cuánto costó?',
      datos: [D_GAN],
      solucion: [{ texto: 'La pérdida se toma de la venta: el 20 % de 80 son S/ 16.', ecuacion: ['0,2 × 80 = 16'] },
        { texto: 'Con pérdida, el costo es mayor que la venta:', ecuacion: ['80 + 16 = ', F('96')] }],
      respuesta: [F('S/ 96')] }),
    ejemplo({ nivel: 2, titulo: 'Ganancia después de gastos', caso: 'neta|470|620|30',
      enunciado: 'Una tienda compra una cocina a S/ 470, paga S/ 30 de transporte y la vende a S/ 620. El transporte es parte del costo. ¿Qué porcentaje del costo es la ganancia?',
      datos: [D_GAN, 'costo = compra + gastos para tener el producto'],
      solucion: [{ texto: 'El costo es la compra más el transporte:', ecuacion: ['470 + 30 = ', O('500')] },
        { texto: 'La ganancia es la venta menos el costo, y se compara con el costo:', ecuacion: ['620 − ', O('500'), ' = 120', SEP, '120 ÷ ', O('500'), ' × 100 = ', F('24 %')] }],
      respuesta: [F('24 %')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, A, C, E, B.
    ejemplo({ nivel: 3, titulo: 'El precio de lista', caso: 'l|240|25|20',
      enunciado: 'Una tienda compra una casaca a S/ 240. Quiere ganar el 25 % del costo aunque haga una rebaja del 20 % sobre el precio de lista. ¿Qué precio de lista debe poner?',
      datos: [D_GAN, D_REB],
      alternativas: ['S/ 360', 'S/ 348', 'S/ 300', 'S/ 375', 'S/ 75'], correcta: 'S/ 375',
      errores: { 'S/ 360': 240 * 1.25 * 1.2, 'S/ 348': 240 * 1.45, 'S/ 300': 240 * 1.25, 'S/ 75': 375 - 300 },
      solucion: [{ texto: 'Con 25 % de ganancia, el precio de venta es 240 × 1,25.', ecuacion: [O('240'), ' × ', I('1,25'), ' = 300'] },
        { texto: 'La rebaja se toma de la lista: 300 es el 80 % de la lista.', ecuacion: ['300 ÷ 0,8 = ', F('375')] }],
      explica: '**A** sube 20 % a la venta en vez de dividir: 300 × 1,2 = 360; **B** suma 25 % + 20 % al costo: 348; **C** olvida la rebaja: 300, y **E** da la rebaja en soles, 375 − 300 = 75.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 375')] }),
    ejemplo({ nivel: 3, titulo: 'De la venta al costo', caso: 'gvc|20',
      enunciado: 'Un comerciante gana siempre el 20 % del precio de venta. ¿Qué porcentaje del costo gana?',
      datos: [D_GAN],
      alternativas: ['25 %', '20 %', '80 %', '120 %', '16 %'], correcta: '25 %',
      errores: { '20 %': 20, '80 %': 80, '120 %': 120, '16 %': 0.2 * 80 },
      solucion: [{ texto: 'Si la venta es 100, la ganancia es 20 y el costo, 80.', ecuacion: ['100 − 20 = 80'] },
        { texto: 'Comparada con el costo:', ecuacion: ['20 ÷ ', O('80'), ' × 100 = ', F('25 %')] }],
      explica: '**B** deja el 20 %, con la base de la venta; **C** da el costo como porcentaje de la venta, 80 %; **D** suma 100 + 20 = 120, y **E** toma el 20 % de 80: 16.',
      respuesta: [{ negrita: 'A' }, ', ', F('25 %')] }),
    ejemplo({ nivel: 3, titulo: 'Polos con envío', caso: 'u|50|20|100|10|20',
      enunciado: 'Un comerciante compra 50 polos a S/ 20 cada uno y paga S/ 100 de envío. Llegan 10 dañados. ¿A cuánto debe vender cada polo bueno para ganar el 20 % del costo total, compra más envío?',
      datos: [D_GAN],
      alternativas: ['S/ 24', 'S/ 26,40', 'S/ 33', 'S/ 30', 'S/ 22'], correcta: 'S/ 33',
      errores: { 'S/ 24': 20 * 1.2, 'S/ 26,40': 1320 / 50, 'S/ 30': 1200 / 40, 'S/ 22': 1100 / 50 },
      solucion: [{ texto: 'El costo total es la compra más el envío. Con 20 % de ganancia se debe cobrar 1,2 veces eso.', ecuacion: ['50 × 20 + 100 = 1100', SEP, '1100 × 1,2 = 1320'] },
        { texto: 'Solo se venden 40 polos:', ecuacion: ['1320 ÷ 40 = ', F('33')] }],
      explica: '**A** gana 20 % sobre S/ 20 sin envío ni dañados: 24; **B** reparte 1320 entre los 50: 26,40; **D** olvida el envío: 1200 ÷ 40 = 30, y **E** da el costo de cada polo sin ganancia: 1100 ÷ 50 = 22.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 33')] }),
    ejemplo({ nivel: 3, titulo: 'Uno gana y otro pierde', caso: 'dos|600|20',
      enunciado: 'Una tienda vende dos celulares a S/ 600 cada uno. En uno gana el 20 % del costo y en el otro pierde el 20 % del costo. En total, ¿gana o pierde?',
      datos: [D_GAN],
      alternativas: ['Ni gana ni pierde', 'Gana S/ 100', 'Gana S/ 50', 'Pierde S/ 150', 'Pierde S/ 50'], correcta: 'Pierde S/ 50',
      errores: { 'Ni gana ni pierde': 0, 'Gana S/ 100': 600 - 500, 'Gana S/ 50': 1250 - 1200, 'Pierde S/ 150': 750 - 600 },
      solucion: [{ texto: 'Los costos se hallan dividiendo: 600 es el 120 % de uno y el 80 % del otro.', ecuacion: ['600 ÷ 1,2 = 500', SEP, '600 ÷ 0,8 = 750'] },
        { texto: 'Costaron 1250 y se vendieron en 1200:', ecuacion: ['1200 − 1250 = ', F('−50')] }],
      explica: '**A** cree que 20 % y 20 % se compensan, pero las bases son 500 y 750; **B** mira solo el primero: 600 − 500 = 100; **C** resta al revés, 1250 − 1200 = 50, y lo toma como ganancia, y **D** mira solo el segundo: 750 − 600 = 150.',
      respuesta: [{ negrita: 'E' }, ', ', F('pierde S/ 50')] }),
    ejemplo({ nivel: 3, titulo: 'El costo de la chompa', caso: 'pc2|250|20|25',
      enunciado: 'Una chompa tiene un precio de lista de S/ 250. Se vende con 20 % de rebaja y aun así se gana el 25 % del costo. ¿Cuánto costó?',
      datos: [D_GAN, D_REB],
      alternativas: ['S/ 150', 'S/ 160', 'S/ 187,50', 'S/ 200', 'S/ 137,50'], correcta: 'S/ 160',
      errores: { 'S/ 150': 200 * 0.75, 'S/ 187,50': 250 * 0.75, 'S/ 200': 200, 'S/ 137,50': 250 * 0.55 },
      solucion: [{ texto: 'La rebaja se toma de la lista: se vende a 250 × 0,8 = 200.', ecuacion: ['250 × ', I('0,8'), ' = 200'] },
        { texto: '200 es el 125 % del costo:', ecuacion: ['200 ÷ 1,25 = ', F('160')] }],
      explica: '**A** quita el 25 % a la venta: 200 × 0,75 = 150, pero la ganancia se toma del costo; **C** quita 25 % a la lista: 187,50; **D** da el precio de venta, 200, y **E** quita 20 % + 25 % a la lista: 137,50.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 160')] }),
  ];
  costoVenta.ejemplos = EJEMPLOS_CV;
  juntar('costo-venta', EJEMPLOS_CV, ['g|40|60|venta', 'g|40|60|costo', 'l|120|20|25', 'g|120|144|costo']);

  // ====================================================================================================================
  // ---------- Idea 5: porcentaje de grupos juntos ----------
  // Objeto de la primera pantalla: dos aulas de distinto tamaño, 5.º A con 20 alumnos y 5.º B con 40 (arit-porcentaje,
  // escena «aula» dos veces). Cambia: cuántos se marcan en cada aula. · Permanece: el tamaño de cada aula. · Progresa: el
  // porcentaje de cada aula y el de las dos juntas. · Se reserva: grupos con porcentajes distintos (Predice). · Debe verse:
  // juntas, se cuentan alumnos, no porcentajes; el aula grande pesa más.
  const NA = 20, NB = 40;
  const aulasFig = (a, b) => fig({ escenas: [
    { escena: 'aula', alumnos: NA, marcados: a, titulo: '5.º A', rotulo: { t: `B₁ = ${NA}`, papel: 'dato' }, pie: `A₁ = ${a} marcados` },
    { escena: 'aula', alumnos: NB, marcados: b, titulo: '5.º B', rotulo: { t: `B₂ = ${NB}`, papel: 'dato' }, pie: `A₂ = ${b} marcados` },
  ], nota: `Juntas: ${a + b} de ${NA + NB}` });
  const D_GRUPOS = 'porcentaje de dos grupos juntos = (A₁ + A₂) ÷ (B₁ + B₂) × 100';
  const D_TABLA = 'En una tabla de doble entrada, cada casilla cuenta a quienes cumplen su fila y su columna.';
  // Dos grupos de distinto tamaño, cada uno con su porcentaje.
  const CTX_GR = [
    { u: 'alumnos', intro: (a, b) => `En una academia, el turno mañana tiene ${a} alumnos y el turno tarde, ${b}.`, cada: (p, q) => `Postula a la UNI el ${p} % de la mañana y el ${q} % de la tarde.`, pide: '¿Qué porcentaje de todos los alumnos postula a la UNI?' },
    { u: 'encuestados', intro: (a, b) => `En una encuesta respondieron ${a} varones y ${b} mujeres.`, cada: (p, q) => `Prefiere el vóley el ${p} % de los varones y el ${q} % de las mujeres.`, pide: '¿Qué porcentaje de los encuestados prefiere el vóley?' },
    { u: 'trabajadores', intro: (a, b) => `Una empresa tiene ${a} trabajadores en Puno y ${b} en Juliaca.`, cada: (p, q) => `Llega en bicicleta el ${p} % de los de Puno y el ${q} % de los de Juliaca.`, pide: '¿Qué porcentaje de todos los trabajadores llega en bicicleta?' },
    { u: 'focos', intro: (a, b) => `Una fábrica revisó dos lotes de focos: uno de ${a} y otro de ${b}.`, cada: (p, q) => `Salió fallado el ${p} % del primero y el ${q} % del segundo.`, pide: '¿Qué porcentaje de todos los focos salió fallado?' },
  ];
  function casoGr(r, ctxs, idea = 'grupos') {
    for (let i = 0; i < 600; i++) {
      const cx = r.elegir(ctxs), n1 = r.elegir([20, 40, 50, 60, 80, 100, 120, 150, 200]), n2 = r.elegir([20, 40, 50, 60, 80, 100, 120, 150, 200, 300]);
      const p1 = r.elegir([10, 20, 25, 30, 40, 50, 60, 75, 80]), p2 = r.elegir([10, 20, 25, 30, 40, 50, 60, 75, 80]);
      const a1 = n1 * p1 / 100, a2 = n2 * p2 / 100, p = (a1 + a2) / (n1 + n2) * 100;
      if (n1 === n2 || p1 === p2 || !entero(a1) || !entero(a2) || !exacto2(p) || usado(idea, `gr|${n1}|${p1}|${n2}|${p2}`)) continue;
      return { cx, n1, n2, p1, p2, a1, a2, p };
    }
    throw new Error('casoGr');
  }
  const enunGr = q => `${q.cx.intro(q.n1, q.n2)} ${q.cx.cada(q.p1, q.p2)} ${q.cx.pide}`;
  function opcionesGr(q) {
    const fmt = v => `${pctT(v)} %`;
    return opciones(q.p, [
      { id: 'prom', valor: (q.p1 + q.p2) / 2, error: 'PC-PROM', siFuera: v => `Promediar ${q.p1} % y ${q.p2} % da ${v}, pero eso vale solo con grupos del mismo tamaño: aquí uno tiene ${Math.max(q.n1, q.n2)} y el otro ${Math.min(q.n1, q.n2)}.` },
      { id: 'suma', valor: q.p1 + q.p2, error: 'PC-SUMG', siFuera: v => `Sumar ${q.p1} % + ${q.p2} % da ${v}, pero cada porcentaje tiene su propia base: no se suman.` },
      { id: 'cuenta', valor: q.a1 + q.a2, error: 'PC-SOLES', siFuera: v => `Contar ${f0(q.a1)} + ${f0(q.a2)} = ${f0(q.a1 + q.a2)} está bien, pero eso son ${q.cx.u}, no ${v}: falta dividir entre los ${q.n1 + q.n2} del total.` },
      { id: 'uno', valor: q.n1 > q.n2 ? q.p1 : q.p2, error: 'PC-UNO', siFuera: v => `El ${v} es solo del grupo más grande. Al juntarlos, también cuenta el otro.` },
    ], fmt, 4, { max: 100 });
  }
  // Tabla de doble entrada: ¿qué porcentaje de una columna está en una fila? (San Marcos 2026-II).
  const CTX_T = [
    { filas: ['Varones', 'Mujeres'], cols: ['Usa bici', 'No usa'], pide: (f, c) => `¿Qué porcentaje de los que ${c === 0 ? 'usan bicicleta' : 'no usan bicicleta'} son ${f === 0 ? 'varones' : 'mujeres'}?`, quien: 'alumnos de un colegio' },
    { filas: ['Mañana', 'Tarde'], cols: ['Aprobó', 'Desaprobó'], pide: (f, c) => `¿Qué porcentaje de los que ${c === 0 ? 'aprobaron' : 'desaprobaron'} son del turno ${f === 0 ? 'mañana' : 'tarde'}?`, quien: 'alumnos de una academia' },
    { filas: ['Lima', 'Regiones'], cols: ['Ingresó', 'No ingresó'], pide: (f, c) => `¿Qué porcentaje de los que ${c === 0 ? 'ingresaron' : 'no ingresaron'} son de ${f === 0 ? 'Lima' : 'regiones'}?`, quien: 'postulantes' },
  ];
  function casoT(r, idea = 'grupos') {
    for (let i = 0; i < 600; i++) {
      const cx = r.elegir(CTX_T), m = [[r.ent(2, 30), r.ent(2, 30)], [r.ent(2, 30), r.ent(2, 30)]], f = r.ent(0, 1), c = r.ent(0, 1);
      const col = m[0][c] + m[1][c], fila = m[f][0] + m[f][1], tot = m[0][0] + m[0][1] + m[1][0] + m[1][1], v = m[f][c];
      const resp = v / col * 100;
      if (!exacto2(resp) || !exacto2(v / fila * 100) || col === fila || usado(idea, `t|${m.join('|')}|${f}|${c}`)) continue;
      return { cx, m, f, c, col, fila, tot, v, resp };
    }
    throw new Error('casoT');
  }
  const tablaFig = q => fig({ escena: 'tabla', columnas: [{ t: '' }, { t: q.cx.cols[0] }, { t: q.cx.cols[1] }], filas: [[q.cx.filas[0], String(q.m[0][0]), String(q.m[0][1])], [q.cx.filas[1], String(q.m[1][0]), String(q.m[1][1])]] });
  const enunT = q => `La tabla cuenta a ${q.tot} ${q.cx.quien}. ${q.cx.pide(q.f, q.c)}`;
  function opcionesT(q) {
    const fmt = v => `${pctT(v)} %`;
    return opciones(q.resp, [
      { id: 'fila', valor: q.v / q.fila * 100, error: 'PC-BASE', siFuera: v => `La casilla, ${q.v}, está bien, pero dividirla entre su fila, ${q.fila}, da ${v}. La base es la columna: ${q.col}.` },
      { id: 'total', valor: q.v / q.tot * 100, error: 'PC-BASE', siFuera: v => `La casilla, ${q.v}, está bien, pero dividirla entre los ${q.tot} da ${v}. Piden el porcentaje de una columna: ${q.col}.` },
      { id: 'col', valor: q.col / q.tot * 100, error: 'AT-CUAL', siFuera: v => `${q.col} de ${q.tot} da ${v}: eso es cuánto pesa la columna en el total, no lo que piden.` },
    ], fmt, 4, { max: 100 });
  }
  // El tamaño de un grupo desde el porcentaje de los dos juntos.
  function casoN(r, idea = 'grupos') {
    for (let i = 0; i < 600; i++) {
      const n1 = r.elegir([40, 60, 80, 100, 120, 150, 200]), p1 = r.elegir([10, 20, 25, 30, 40]), p2 = r.elegir([40, 50, 60, 70, 75, 80]), pg = r.elegir([15, 20, 25, 30, 35, 40, 45, 50, 60, 70]);
      if (!(p1 < pg && pg < p2)) continue;
      const n2 = n1 * (pg - p1) / (p2 - pg);
      if (!entero(n2) || n2 < 20 || n2 > 600 || n2 === n1 || !entero(n2 * p2 / 100) || !entero(n1 * p1 / 100) || usado(idea, `n|${n1}|${p1}|${p2}|${pg}`)) continue;
      return { n1, p1, p2, pg, n2 };
    }
    throw new Error('casoN');
  }
  const enunN = (q, cx) => `En ${cx[0]} hay ${q.n1} alumnos, y el ${q.p1} % ${cx[2]}. En ${cx[1]} ${cx[2]} el ${q.p2} %. Si en ${cx[3]} ${cx[2]} el ${q.pg} %, ¿cuántos alumnos hay en ${cx[1]}?`;
  function opcionesN(q) {
    const fmt = v => f2(v);
    return opciones(q.n2, [
      { id: 'igual', valor: q.n1, error: 'PC-PROM', siFuera: v => `Si los grupos fueran iguales, el ${q.pg} % sería el promedio de ${q.p1} % y ${q.p2} %; no lo es. ${v} es el tamaño del otro grupo.` },
      { id: 'inv', valor: q.n1 * (q.p2 - q.pg) / (q.p1 < q.pg ? q.pg - q.p1 : 1), error: 'PC-BASE', siFuera: v => `${v} sale de repartir al revés: el grupo con el porcentaje más lejos del ${q.pg} % es el más chico, no el más grande.` },
      { id: 'total', valor: q.n1 + q.n2, error: 'AT-CUAL', siFuera: v => `${v} son los alumnos de los dos grupos juntos; piden solo los de uno.` },
      { id: 'van', valor: q.n2 * q.p2 / 100, error: 'AT-CUAL', siFuera: v => `${v} son los de ese grupo que cumplen; piden cuántos alumnos tiene en total.` },
    ], fmt, 4, { enteros: true });
  }
  // Grupos grandes (auditoría, 3 dic 2026): un aula de 5.º no llega a 600 alumnos; una sede, un turno o un colegio, sí.
  const CTX_N = [['la academia de Puno', 'la de Juliaca', 'postula', 'las dos juntas'], ['el turno mañana', 'el turno tarde', 'usa lentes', 'los dos turnos juntos'], ['el colegio de Ana', 'el de Beto', 'lleva lonchera', 'los dos juntos']];

  const grupos = {
    id: 'grupos',
    titulo: 'Porcentaje de grupos juntos',
    pregunta: '¿Cómo se saca el porcentaje de dos grupos juntos?',
    temas: ['Porcentaje de grupos y tablas de doble entrada'],
    pieza: PZ,
    aprendizaje: 'El porcentaje de dos grupos juntos es la suma de las partes entre la suma de las bases; pesa más el grupo más grande.',
    actividad: 'Marcar alumnos en dos aulas de distinto tamaño y ver el porcentaje de las dos juntas.',
    lee: {
      tarjetas: [
        { titulo: 'Dos aulas', texto: 'El colegio tiene dos aulas de 5.º: 5.º A, con 20 alumnos, y 5.º B, con 40. Cada aula tiene su porcentaje, que se toma de sus propios alumnos.',
          pieza: PZ, dibujo: aulasFig(0, 0) },
        { titulo: 'Juntar grupos', texto: 'Si se juntan las dos aulas, la base es el total: 60 alumnos. El porcentaje global de las dos juntas se cuenta con alumnos, no con los porcentajes de cada aula.' },
        { titulo: 'Qué mirar al jugar', texto: 'Marca alumnos en cada aula. Compara el porcentaje de cada una con el de las dos juntas: mira cuándo coinciden y hacia qué aula se acerca el global.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Hay 20 alumnos en 5.º A y 40 en 5.º B. Marca alumnos y lee cada porcentaje y el de las dos aulas.',
      mision: {
        texto: 'Marca el 25 % de cada aula.',
        logrado: v => v.a === 5 && v.b === 10,
        bien: ['Listo: 5 de 20 y 10 de 40. Juntas, 15 de 60: también el 25 %.'],
        pista: 'El 25 % es la cuarta parte de cada aula.',
      },
      voz: 'Juntas, se cuentan alumnos, no porcentajes.',
      leyenda: [
        { s: O('B₁, B₂'), t: 'los alumnos de cada aula' },
        { s: 'A₁, A₂', t: 'los marcados en cada aula' },
        { s: I('p %'), t: 'cada porcentaje' },
      ],
      controles: [
        { id: 'a', etiqueta: 'Marcados en 5.º A (A₁)', min: 0, max: NA, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'Marcados en 5.º B (A₂)', min: 0, max: NB, paso: 1, inicio: 20, unidad: '', decimales: 0 },
      ],
      dibujo: v => aulasFig(v.a, v.b),
      lectura: v => ['A: ', I(pct(v.a / NA * 100)), '   B: ', I(pct(v.b / NB * 100)), '   juntas: ', I(pct((v.a + v.b) / (NA + NB) * 100))],
      minimo: 3,
    },
    predice: {
      pregunta: 'En un colegio de Ayaviri, 5.º tiene 20 alumnos y el 20 % lleva lonchera. En uno de Juliaca, 5.º tiene 80 alumnos y la lleva el 40 %. ¿Qué porcentaje de los dos 5.º juntos lleva lonchera?',
      datos: ['Ayaviri: 20 alumnos en 5.º; el 20 % lleva lonchera.', 'Juliaca: 80 alumnos en 5.º; el 40 % lleva lonchera.'],
      voz: 'Ojo: los dos grupos no son del mismo tamaño.',
      opciones: [
        { id: 'c', texto: '36 %', correcta: true },
        { id: 'prom', texto: '30 %', error: 'PC-PROM', siFuera: 'Promediar 20 % y 40 % da 30 %, pero eso valdría si los grupos fueran iguales. Juliaca tiene cuatro veces más alumnos y pesa más.' },
        { id: 'suma', texto: '60 %', error: 'PC-SUMG', siFuera: 'Sumar 20 % + 40 % da 60 %, pero cada porcentaje se tomó de un grupo distinto: no se suman.' },
        { id: 'uno', texto: '40 %', error: 'PC-UNO', siFuera: 'El 40 % es solo de Juliaca. Al juntarlos, también cuentan los de Ayaviri, donde la llevan menos.' },
      ],
      dibujo: fig({ escena: 'tabla', columnas: [{ t: 'Colegio' }, { t: 'Alumnos', papel: 'dato' }, { t: 'Lonchera', papel: 'factor' }], filas: [['Ayaviri', '20', '20 %'], ['Juliaca', '80', '40 %']] }),
      revelar: fig({ escena: 'tabla', columnas: [{ t: 'Colegio' }, { t: 'Alumnos', papel: 'dato' }, { t: 'Lonchera' }], filas: [['Ayaviri', '20', '4'], ['Juliaca', '80', '32'], ['Juntos', '100', { t: '36: 36 %', papel: 'seguro' }]] }),
      coincide: 'Coincide: 36 de los 100 alumnos llevan lonchera. Queda más cerca del 40 %, porque el grupo de Juliaca es más grande.',
      noCoincide: 'Revisemos: cuenta alumnos, no porcentajes. ¿Cuántos llevan lonchera en cada colegio?',
    },
    mira: {
      haz: ['Cuenta en Juliaca', 'Junta las dos aulas', 'Mira cuál pesa más'],
      pieza: PZ,
      datos: { escena: 'tabla', columnas: [{ t: 'Colegio' }, { t: 'Alumnos', papel: 'dato' }, { t: 'Lonchera' }], filas: [['Ayaviri', '20', '4'], { celdas: ['Juliaca', '80', '32'], desde: 1 }, { celdas: ['Juntos', '100', { t: '36: 36 %', papel: 'seguro' }], desde: 2 }] },
      voz: 'Primero cantidades, después el porcentaje.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En Ayaviri, el 20 % de 20 alumnos son 4 alumnos con lonchera.', ecuacion: [I('0,2'), ' × ', O('20'), ' = 4'] },
        { estado: { corte: 1 }, texto: 'En Juliaca, el 40 % de 80 son 32 alumnos con lonchera.', ecuacion: [I('0,4'), ' × ', O('80'), ' = 32'] },
        { estado: { corte: 2 }, texto: 'Juntos son 100 alumnos, y 36 llevan lonchera: la parte entre la base, por 100.', ecuacion: [fr('4 + 32', O('20 + 80')), ' × 100 = ', F('36 %')] },
        { estado: { corte: 3 }, texto: 'El 36 % queda más cerca del 40 % que del 20 %: Juliaca pesa más porque tiene más alumnos. El promedio, 30 %, solo vale con grupos iguales.' },
      ],
    },
    regla: {
      texto: 'El porcentaje de dos grupos juntos se halla con cantidades, no con porcentajes: se suman las partes, A₁ + A₂, se suman las bases, B₁ + B₂, y se divide. El grupo más grande pesa más, y el resultado queda entre los dos porcentajes. Solo con grupos del mismo tamaño es el promedio de los dos.',
      ecuacion: ['p = ', fr('A₁ + A₂', O('B₁ + B₂')), ' × 100', SEP, fr('5 + 10', O('20 + 40')), ' × 100 = ', I('25 %')],
      condicion: 'las partes y las bases de cada grupo se cuentan en la misma unidad, y ningún elemento está en los dos grupos.',
      voz: 'Suma partes, suma bases y divide.',
      dibujo: aulasFig(5, 10),
    },
    // En el mundo: el océano cubre cerca del 61 % del hemisferio norte y del 81 % del sur, y cerca del 71 % del planeta
    // (Webb, Introduction to Oceanography, libro abierto). Los dos hemisferios tienen la misma superficie: aquí sí vale el
    // promedio, porque las bases son iguales.
    mundo: {
      hecho: 'El océano cubre el 81 % del hemisferio sur',
      parrafos: [
        'La Tierra no tiene la tierra firme repartida por igual. El hemisferio norte, la mitad del planeta al norte de la línea ecuatorial, tiene casi todos los continentes: el océano cubre cerca del 61 % de su superficie. En el hemisferio sur, con menos tierra firme, cubre cerca del 81 %.',
        ['Para hallar el porcentaje del planeta entero se juntan las dos mitades. Las dos tienen la misma superficie, así que cada una pesa igual:',
          { linea: ['superficie del norte = superficie del sur'] },
          'Con dos grupos del mismo tamaño, el porcentaje de los dos juntos es el promedio de sus porcentajes.'],
      ],
      pregunta: {
        texto: '¿Qué porcentaje de toda la superficie de la Tierra cubre el océano?',
        opciones: [
          { id: 'c', texto: 'Cerca del 71 %', correcta: true },
          { id: 'suma', texto: 'Cerca del 142 %', error: 'PC-SUMG', siFuera: 'Sumar 61 % y 81 % da 142 %, más que el planeta entero: cada porcentaje es de una mitad distinta.' },
          { id: 'uno', texto: 'Cerca del 81 %', error: 'PC-UNO', siFuera: 'Ese 81 % es solo del sur. En el norte hay más tierra firme, y también cuenta.' },
        ],
        porque: 'Las dos mitades pesan igual, así que vale el promedio de 61 % y 81 %. El océano cubre cerca del 71 % de la Tierra.',
      },
      // Búsqueda web (3 dic): Webb, «Introduction to Oceanography» (libro abierto, Roger Williams University), cap. 1.1:
      // el océano cubre cerca del 71 % de la superficie terrestre, unos 61 % del hemisferio norte y 81 % del sur.
      fuente: 'Webb, Introduction to Oceanography (libro abierto), 1.1: el océano en cada hemisferio y en el planeta.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const q = casoT(r);
          return {
            enunciado: enunT(q),
            datos: [D_TABLA],
            dibujo: tablaFig(q),
            pasos: [
              { tipo: 'pide', texto: 'Piden un porcentaje de una columna: la base es esa columna, no el total.' },
              { tipo: 'datos', texto: `La casilla que cumple las dos cosas tiene ${q.v}. La columna «${q.cx.cols[q.c]}» suma sus dos casillas:`, ecuacion: [`${q.m[0][q.c]} + ${q.m[1][q.c]} = `, O(String(q.col))] },
              { tipo: 'regla', texto: 'La parte entre la base, por 100. La base es el grupo del que habla la pregunta.' },
              { tipo: 'cuentas', texto: `Se divide ${q.v} entre ${q.col}.`, ecuacion: [`${q.v} ÷ `, O(String(q.col)), ' × 100 = ', F(`${pctT(q.resp)} %`)] },
              { tipo: 'sentido', texto: `Con la fila como base daría ${pctT(q.v / q.fila * 100)} %: otra pregunta.` },
            ],
            respuesta: [F(`${pctT(q.resp)} %`)],
          };
        }
        if (tipo === 2) {
          const q = casoN(r), cx = CTX_N[s % CTX_N.length];
          return {
            enunciado: enunN(q, cx),
            datos: [D_GRUPOS],
            pasos: [
              { tipo: 'pide', texto: `Piden cuántos alumnos hay en ${cx[1]}: su base, B₂.` },
              { tipo: 'datos', texto: [`En ${cx[0]}: `, O(String(q.n1)), ` alumnos al `, I(`${q.p1} %`), `. En ${cx[1]}: `, I(`${q.p2} %`), '. Juntos: ', I(`${q.pg} %`), '.'] },
              { tipo: 'regla', texto: 'Los que cumplen suman lo mismo contados por grupo o todos juntos:', ecuacion: [`${f2(q.p1 / 100)} × ${q.n1} + ${f2(q.p2 / 100)} × B₂ = ${f2(q.pg / 100)} × (${q.n1} + B₂)`] },
              { tipo: 'cuentas', texto: 'Se pasan los términos con B₂ a un lado.', ecuacion: [`(${f2(q.p2 / 100)} − ${f2(q.pg / 100)}) × B₂ = (${f2(q.pg / 100)} − ${f2(q.p1 / 100)}) × ${q.n1}`, SEP, 'B₂ = ', F(f0(q.n2))] },
              { tipo: 'sentido', texto: `Comprueba: ${f0(q.n1 * q.p1 / 100 + q.n2 * q.p2 / 100)} de ${f0(q.n1 + q.n2)} es el ${q.pg} %.` },
            ],
            respuesta: [F(`${f0(q.n2)} alumnos`)],
          };
        }
        const q = casoGr(r, CTX_GR.slice(2));
        return {
          enunciado: enunGr(q),
          datos: [D_GRUPOS],
          pasos: [
            { tipo: 'pide', texto: 'Piden el porcentaje de los dos grupos juntos.' },
            { tipo: 'datos', texto: [`Grupo 1: el `, I(`${q.p1} %`), ' de ', O(String(q.n1)), '. Grupo 2: el ', I(`${q.p2} %`), ' de ', O(String(q.n2)), '.'] },
            { tipo: 'regla', texto: 'Se cuentan las partes de cada grupo, se suman, y se dividen entre la suma de las bases.' },
            { tipo: 'cuentas', texto: `Las partes son ${f0(q.a1)} y ${f0(q.a2)}.`, ecuacion: [fr(`${f0(q.a1)} + ${f0(q.a2)}`, O(`${q.n1} + ${q.n2}`)), ' × 100 = ', F(`${pctT(q.p)} %`)] },
            { tipo: 'sentido', texto: `Queda entre ${Math.min(q.p1, q.p2)} % y ${Math.max(q.p1, q.p2)} %, más cerca del grupo más grande.` },
          ],
          respuesta: [F(`${pctT(q.p)} %`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el porcentaje de dos grupos juntos · 1 un porcentaje de una tabla de doble
    // entrada (San Marcos 2026-II) · 2 el tamaño de un grupo desde el porcentaje de los dos juntos (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta personas antes de dividir.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoT(r), opcionesT);
          return { pregunta: enunT(q), datos: [D_TABLA], dibujo: tablaFig(q), opciones: ops,
            solucion: { texto: `La base es la columna «${q.cx.cols[q.c]}»: ${q.col}.`, ecuacion: [`${q.v} ÷ `, O(String(q.col)), ' × 100 = ', F(`${pctT(q.resp)} %`)] } };
        }
        if (tipo === 2) {
          const cx = CTX_N[r.ent(0, CTX_N.length - 1)];
          const { c: q, ops } = conOpciones(() => casoN(r), opcionesN);
          return { pregunta: enunN(q, cx), datos: [D_GRUPOS], opciones: ops,
            solucion: { texto: 'Los que cumplen suman lo mismo por grupo o todos juntos; se despeja la base que falta.', ecuacion: [`(${f2(q.p2 / 100)} − ${f2(q.pg / 100)}) × B₂ = (${f2(q.pg / 100)} − ${f2(q.p1 / 100)}) × ${q.n1}`, SEP, 'B₂ = ', F(f0(q.n2))] } };
        }
        const { c: q, ops } = conOpciones(() => casoGr(r, CTX_GR.slice(0, 2)), opcionesGr);
        return { pregunta: enunGr(q), datos: [D_GRUPOS], opciones: ops,
          solucion: { texto: `Partes: ${f0(q.a1)} y ${f0(q.a2)}. Bases: ${q.n1} y ${q.n2}.`, ecuacion: [fr(`${f0(q.a1)} + ${f0(q.a2)}`, O(`${q.n1} + ${q.n2}`)), ' × 100 = ', F(`${pctT(q.p)} %`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Porcentaje de grupos juntos» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → 70 % · 2 → 30 % · 3 → 40 y 15 · 4 → 45 % · 5 → no · 6 → 55 % · 7 → 10 % · 8 → 30 % · 9 → 25 % · 10 → 31 % ·
  // 11 → 39 % (A) · 12 → 60 % (E) · 13 → 20 (C) · 14 → 12 % (B) · 15 → 22 % (D).
  comprobar('ejemplos de la idea 5', [[(24 + 18) / 60 * 100, 70], [(12 + 18) / 100 * 100, 30], [6 + 14 + 9 + 11, 40], [6 + 9, 15], [9 / 20 * 100, 45],
    [(90 + 20) / 200 * 100, 55], [5 / 50 * 100, 10], [0.75 * 20 + 0.25 * 60, 30], [(0.4 * 50 - 15) / 20 * 100, 25], [(6 + 10 + 15) / 100 * 100, 31],
    [(60 + 135) / 500 * 100, 39], [27 / 45 * 100, 60], [60 * (35 - 30) / (50 - 35), 20], [0.4 * 15 + 0.6 * 10, 12], [(40 + 15) / 250 * 100, 22],
    [27 / 30 * 100, 90], [27 / 60 * 100, 45], [45 / 60 * 100, 75], [60 * (50 - 35) / (35 - 30), 180], [(20 + 15) / 200 * 100, 17.5], [55 / 200 * 100, 27.5]]);
  const tablaEj = (cols, filas) => fig({ escena: 'tabla', columnas: cols.map(t => ({ t })), filas });
  const EJEMPLOS_GR = [
    ejemplo({ nivel: 1, titulo: 'Dos aulas iguales', caso: 'gr|30|80|30|60',
      enunciado: 'En 5.º A, de 30 alumnos, aprobaron 24; en 5.º B, de 30 alumnos, aprobaron 18. ¿Qué porcentaje de los dos aprobó?',
      datos: [D_GRUPOS],
      solucion: [{ texto: 'Se suman los que aprobaron y se dividen entre todos.', ecuacion: [fr('24 + 18', O('30 + 30')), ' × 100 = ', F('70 %')] }],
      respuesta: [F('70 %')] }),
    ejemplo({ nivel: 1, titulo: 'Partes y bases', caso: 'gr|40|30|60|30',
      enunciado: 'En un colegio, 12 de los 40 alumnos de 4.º y 18 de los 60 de 5.º van al taller de música. ¿Qué porcentaje de los de 4.º y 5.º juntos va al taller?',
      datos: [D_GRUPOS],
      solucion: [{ texto: 'Partes sumadas entre bases sumadas.', ecuacion: [fr('12 + 18', O('40 + 60')), ' × 100 = ', F('30 %')] }],
      respuesta: [F('30 %')] }),
    ejemplo({ nivel: 1, titulo: 'Leer una tabla', caso: 'tabla|lentes|total',
      enunciado: 'La tabla cuenta a los alumnos de un aula. ¿Qué porcentaje del aula usa lentes?',
      datos: [D_TABLA], figura: tablaEj(['', 'Con lentes', 'Sin lentes'], [['Varones', '6', '14'], ['Mujeres', '9', '11']]),
      solucion: [{ texto: 'La base es el aula, la suma de las cuatro casillas; la parte, la columna «Con lentes».', ecuacion: ['6 + 14 + 9 + 11 = ', O('40'), SEP, '6 + 9 = 15'] },
        { texto: 'La parte entre la base, por 100:', ecuacion: ['15 ÷ ', O('40'), ' × 100 = ', F('37,5 %')] }],
      respuesta: [F('37,5 %')] }),
    ejemplo({ nivel: 1, titulo: 'El porcentaje de una fila', caso: 'tabla|lentes|mujeres',
      enunciado: 'Con la misma tabla, ¿qué porcentaje de las mujeres usa lentes?',
      datos: [D_TABLA], figura: tablaEj(['', 'Con lentes', 'Sin lentes'], [['Varones', '6', '14'], ['Mujeres', '9', '11']]),
      solucion: [{ texto: 'La base son las mujeres: las dos casillas de su fila suman 20. De ellas, 9 usan lentes.', ecuacion: ['9 ÷ ', O('20'), ' × 100 = ', F('45 %')] }],
      respuesta: [F('45 %')] }),
    ejemplo({ nivel: 1, titulo: 'Siempre en medio', caso: 'medio|30|50',
      enunciado: 'En un grupo, el 30 % hace deporte, y en otro grupo, el 50 %. Juntos, ¿puede hacer deporte el 60 %?',
      datos: [D_GRUPOS],
      solucion: [{ texto: 'Juntos, las partes y las bases se suman: el resultado queda entre 30 % y 50 %. Más cerca de uno u otro según el tamaño de cada grupo, pero nunca afuera.' }],
      respuesta: [F('No'), ': queda entre 30 % y 50 %'] }),
    ejemplo({ nivel: 2, titulo: 'Turnos de distinto tamaño', caso: 'gr|150|60|50|40',
      enunciado: 'En una academia, el 60 % de los 150 alumnos de la mañana y el 40 % de los 50 de la tarde postulan a la UNI. ¿Qué porcentaje de todos postula a la UNI?',
      datos: [D_GRUPOS],
      solucion: [{ texto: 'Las partes de cada grupo:', ecuacion: ['0,6 × 150 = 90', SEP, '0,4 × 50 = 20'] },
        { texto: 'Juntos:', ecuacion: [fr('90 + 20', O('150 + 50')), ' × 100 = ', F('55 %')] }],
      respuesta: [F('55 %')] }),
    ejemplo({ nivel: 2, titulo: 'La columna es la base', caso: 'tabla|uni|sm',
      enunciado: 'La tabla cuenta a los alumnos de una academia por turno y por universidad a la que postulan. ¿Qué porcentaje de los que postulan a San Marcos es del turno tarde?',
      datos: [D_TABLA], figura: tablaEj(['', 'UNI', 'San Marcos'], [['Mañana', '30', '45'], ['Tarde', '20', '5']]),
      solucion: [{ texto: 'La base es la columna «San Marcos»:', ecuacion: ['45 + 5 = 50'] },
        { texto: 'De ellos, 5 son de la tarde:', ecuacion: ['5 ÷ ', O('50'), ' × 100 = ', F('10 %')] }],
      respuesta: [F('10 %')] }),
    ejemplo({ nivel: 2, titulo: 'Con el peso de cada grupo', caso: 'peso|75|20|60',
      enunciado: 'En una empresa, el 75 % del personal trabaja en planta y el resto en oficina. Usa casco el 20 % del personal de planta y el 60 % del de oficina. ¿Qué porcentaje de todo el personal usa casco?',
      datos: [D_PCT],
      solucion: [{ texto: 'No dan cuántos son, y no hace falta: el porcentaje sale igual con cualquier total. Si el personal es 100, planta tiene 75 y oficina 25. Los que usan casco en cada lugar:', ecuacion: ['0,2 × 75 = 15', SEP, '0,6 × 25 = 15'] },
        { texto: 'De 100 personas, 30 usan casco:', ecuacion: ['15 + 15 = ', F('30')] }],
      respuesta: [F('30 %')] }),
    ejemplo({ nivel: 2, titulo: 'El porcentaje que falta', caso: 'falta|30|20|40|50',
      enunciado: 'Se juntan 5.º A, de 30 alumnos, y 5.º B, de 20. De todos, el 40 % va a la feria de ciencias. En 5.º A va el 50 %. ¿Qué porcentaje de 5.º B va?',
      datos: [D_GRUPOS],
      solucion: [{ texto: 'Van el 40 % de los 50 alumnos y el 50 % de los 30 de 5.º A:', ecuacion: ['0,4 × 50 = 20', SEP, '0,5 × 30 = 15'] },
        { texto: 'De 5.º B van los que faltan, de sus 20 alumnos:', ecuacion: ['20 − 15 = 5', SEP, '5 ÷ ', O('20'), ' × 100 = ', F('25 %')] }],
      respuesta: [F('25 %')] }),
    ejemplo({ nivel: 2, titulo: 'Tres aulas', caso: 'tres|30|40|30',
      enunciado: 'Tres aulas tienen 30, 40 y 30 alumnos. Llevan buzo el 20 %, el 25 % y el 50 %, en ese orden. ¿Qué porcentaje de las tres aulas lleva buzo?',
      datos: ['porcentaje de varios grupos juntos = (suma de las partes) ÷ (suma de las bases) × 100'],
      solucion: [{ texto: 'Partes: 6, 10 y 15. Bases: 100 alumnos en total.', ecuacion: ['0,2 × 30 = 6', SEP, '0,25 × 40 = 10', SEP, '0,5 × 30 = 15'] },
        { texto: 'Juntas:', ecuacion: [fr('6 + 10 + 15', O('100')), ' × 100 = ', F('31 %')] }],
      respuesta: [F('31 %')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, C, B, D.
    ejemplo({ nivel: 3, titulo: 'Una encuesta con dos grupos', caso: 'gr|200|30|300|45',
      enunciado: 'En una encuesta, el 30 % de 200 varones y el 45 % de 300 mujeres prefieren ir al cine. ¿Qué porcentaje de todos los encuestados prefiere el cine?',
      datos: [D_GRUPOS],
      alternativas: ['39 %', '37,5 %', '75 %', '45 %', '195 %'], correcta: '39 %',
      errores: { '37,5 %': (30 + 45) / 2, '75 %': 30 + 45, '45 %': 45, '195 %': 60 + 135 },
      solucion: [{ texto: 'Las partes de cada grupo:', ecuacion: ['0,3 × 200 = 60', SEP, '0,45 × 300 = 135'] },
        { texto: 'Juntos son 500:', ecuacion: [fr('60 + 135', O('500')), ' × 100 = ', F('39 %')] }],
      explica: '**B** promedia 30 % y 45 %: 37,5 %; **C** los suma: 75 %; **D** da solo el de las mujeres, 45 %, y **E** toma las 195 personas como porcentaje.',
      respuesta: [{ negrita: 'A' }, ', ', F('39 %')] }),
    ejemplo({ nivel: 3, titulo: 'Mujeres entre los aprobados', caso: 'tabla|aprob|mujeres',
      enunciado: 'La tabla cuenta a los alumnos de un taller. ¿Qué porcentaje de los aprobados son mujeres?',
      datos: [D_TABLA], figura: tablaEj(['', 'Aprobó', 'Desaprobó'], [['Varones', '18', '12'], ['Mujeres', '27', '3']]),
      alternativas: ['90 %', '45 %', '27 %', '75 %', '60 %'], correcta: '60 %',
      errores: { '90 %': 27 / 30 * 100, '45 %': 27 / 60 * 100, '27 %': 27, '75 %': 45 / 60 * 100 },
      solucion: [{ texto: 'La base son los aprobados, varones y mujeres:', ecuacion: ['18 + 27 = 45'] },
        { texto: 'De ellos, 27 son mujeres:', ecuacion: ['27 ÷ ', O('45'), ' × 100 = ', F('60 %')] }],
      explica: '**A** divide entre las mujeres: 27 ÷ 30 = 90 %; **B** divide entre todo el taller: 27 ÷ 60 = 45 %; **C** toma las 27 mujeres como porcentaje, y **D** da los aprobados del taller: 45 ÷ 60 = 75 %.',
      respuesta: [{ negrita: 'E' }, ', ', F('60 %')] }),
    ejemplo({ nivel: 3, titulo: 'El tamaño del turno tarde', caso: 'n|60|30|50|35',
      enunciado: 'En el turno mañana de una academia hay 60 alumnos, y el 30 % va al simulacro. En el turno tarde va el 50 %. Si en los dos turnos juntos va el 35 %, ¿cuántos alumnos hay en el turno tarde?',
      datos: [D_GRUPOS],
      alternativas: ['60', '180', '20', '80', '10'], correcta: '20',
      errores: { 60: 60, 180: 60 * 15 / 5, 80: 80, 10: 0.5 * 20 },
      solucion: [{ texto: 'Los que van suman lo mismo contados por turno o todos juntos. Con B₂ los alumnos del turno tarde:', ecuacion: ['0,3 × 60 + 0,5 × B₂ = 0,35 × (60 + B₂)'] },
        { texto: 'Se hacen las multiplicaciones y se pasan los términos con B₂ a un lado:', ecuacion: ['18 + 0,5 × B₂ = 21 + 0,35 × B₂', SEP, '0,15 × B₂ = 3', SEP, 'B₂ = 3 ÷ 0,15 = ', F('20')] }],
      explica: '**A** supone turnos iguales, pero entonces juntos iría el 40 %; **B** reparte al revés: 60 × 15 ÷ 5 = 180, y agranda el turno chico; **D** da los dos turnos juntos, 80, y **E** da los del turno tarde que van al simulacro, 10.',
      respuesta: [{ negrita: 'C' }, ', ', F('20')] }),
    ejemplo({ nivel: 3, titulo: 'Ingresantes de Lima y de regiones', caso: 'peso|40|15|10',
      enunciado: 'De 400 postulantes, el 40 % es de Lima. Ingresa el 15 % de los de Lima y el 10 % de los demás. ¿Qué porcentaje de todos los postulantes ingresa?',
      datos: [D_GRUPOS],
      alternativas: ['12,5 %', '12 %', '25 %', '6 %', '48 %'], correcta: '12 %',
      errores: { '12,5 %': 12.5, '25 %': 25, '6 %': 0.4 * 15, '48 %': 24 + 24 },
      solucion: [{ texto: 'De Lima son 160 y de regiones 240. Los que ingresan de cada grupo:', ecuacion: ['0,15 × 160 = 24', SEP, '0,1 × 240 = 24'] },
        { texto: 'Ingresan 48 de 400:', ecuacion: [fr('24 + 24', O('400')), ' × 100 = ', F('12 %')] }],
      explica: '**A** promedia 15 % y 10 %: 12,5 %; **C** los suma: 25 %; **D** cuenta solo a los de Lima: el 15 % del 40 %, 6 %, y **E** toma los 48 ingresantes como porcentaje.',
      respuesta: [{ negrita: 'B' }, ', ', F('12 %')] }),
    ejemplo({ nivel: 3, titulo: 'Llegan más jóvenes', caso: 'club|50|40|150|10',
      enunciado: 'En un club, juega ajedrez el 40 % de los 50 socios jóvenes y el 10 % de los 150 adultos. Entran 50 jóvenes más, y el 40 % de ellos también juega. ¿Qué porcentaje del club juega ahora?',
      datos: [D_GRUPOS],
      alternativas: ['25 %', '17,5 %', '35 %', '22 %', '27,5 %'], correcta: '22 %',
      errores: { '25 %': (40 + 10) / 2, '17,5 %': 35 / 200 * 100, '35 %': 35, '27,5 %': 55 / 200 * 100 },
      solucion: [{ texto: 'Ahora hay 100 jóvenes y juegan 40; de los 150 adultos juegan 15.', ecuacion: ['0,4 × 100 = 40', SEP, '0,1 × 150 = 15'] },
        { texto: 'El club tiene 250 socios:', ecuacion: [fr('40 + 15', O('100 + 150')), ' × 100 = ', F('22 %')] }],
      explica: '**A** promedia 40 % y 10 %: 25 %; **B** calcula el club de antes: 35 de 200, 17,5 %; **C** toma los 35 jugadores de antes como porcentaje, y **E** suma los nuevos jugadores pero no los nuevos socios: 55 de 200, 27,5 %.',
      respuesta: [{ negrita: 'D' }, ', ', F('22 %')] }),
  ];
  grupos.ejemplos = EJEMPLOS_GR;
  juntar('grupos', EJEMPLOS_GR, ['gr|20|20|80|40', 'gr|20|25|40|25', 'n|60|30|50|35']);

  // ====================================================================================================================
  // ---------- Idea 6: el IGV y el precio final ----------
  // Objeto de la primera pantalla: la boleta de venta de una librería, con el valor de venta, el IGV y el total
  // (arit-porcentaje, escenas «objeto» y «boleta»). Cambia: el valor de venta. · Permanece: la tasa del 18 %. · Progresa: el
  // IGV y el total. · Se reserva: sacar el IGV de un total que ya lo trae (Predice). · Debe verse: el 18 % se toma del
  // valor, no del total.
  const IGV = 0.18;
  const boletaFig = (V, o = {}) => fig({ escenas: [
    o.objeto === false ? null : { escena: 'objeto', icono: 'cuaderno', lineas: ['Librería del barrio', 'Útiles escolares'] },
    { escena: 'boleta', filas: [{ t: 'Valor de venta (V)', monto: { t: sol(V), papel: 'dato' } }, { t: 'IGV 18 % (I)', monto: sol(r2(IGV * V)) }, { t: 'Total (T)', monto: sol(r2(V * 1.18)), negrita: true }] },
  ].filter(Boolean) });
  const D_IGV = 'IGV = 18 % del valor de venta';
  const D_TOT = 'total = valor de venta × 1,18';
  // Valor de venta (soles) con total e IGV exactos al céntimo.
  function casoIgv(r, ids, idea = 'igv') {
    for (let i = 0; i < 400; i++) {
      const V = r.elegir([50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 750, 800, 1000, 1200]), id = r.elegir(ids);
      const [lo, hi] = RANGO_IGV[id];
      if (V < lo || V > hi || usado(idea, `igv|${id}|${V}`)) continue;
      return { id, V, I: r2(V * IGV), T: r2(V * 1.18) };
    }
    throw new Error('casoIgv');
  }
  // Valor de venta creíble por cosa, en soles (auditoría, 3 dic: unos lentes de S/ 50 o unas zapatillas de S/ 1200).
  const RANGO_IGV = { utiles: [50, 400], zapatillas: [150, 600], licuadora: [100, 500], mochila: [50, 300], libros: [50, 400], audifonos: [50, 400], lentes: [150, 800] };
  const COSAS_IGV = { utiles: 'unos útiles escolares', zapatillas: 'unas zapatillas', licuadora: 'una licuadora', mochila: 'una mochila', libros: 'unos libros', audifonos: 'unos audífonos', lentes: 'unos lentes' };
  const enunTot = q => `El valor de venta de ${COSAS_IGV[q.id]} es ${sol(q.V)}. ¿Cuánto es el total de la boleta, con el IGV del 18 %?`;
  const enunI6 = q => `La boleta de ${COSAS_IGV[q.id]} tiene un total de ${sol(q.T)}, con el IGV del 18 % incluido. ¿Cuánto es el IGV?`;
  function opcionesTot(q) {
    const total = { id: 'total', valor: q.V / 0.82, error: 'PC-IGVT', siFuera: v => `Dividir ${solT(q.V)} entre 0,82 da ${v}: así el 18 % saldría del total. Se toma del valor: se multiplica por 1,18.` };
    return opciones(q.T, ((q.V / 50) % 2 < 1 ? [total] : []).concat([
      { id: 'cien', valor: q.V + 18, error: 'PC-CIEN', siFuera: v => `Sumar el impuesto está bien, pero sumar 18 soles da ${v}: el 18 % es 18 de cada 100 del valor, no 18 soles.` },
      { id: 'solo', valor: q.I, error: 'AT-CUAL', siFuera: v => `El 18 % de ${solT(q.V)} da ${v}: es el IGV, bien hallado. Falta sumarlo al valor.` },
      { id: 'resta', valor: q.V * 0.82, error: 'AR5', siFuera: v => `Usar el 18 % está bien, pero restarlo da ${v}: el IGV se suma al valor, no se resta.` },
      { id: 'divide', valor: q.V / 1.18, error: 'AR5', siFuera: v => `Usar 1,18 está bien, pero dividir da ${v}: eso quita un IGV que el valor no tenía. Se multiplica.` },
    ]), sol, 4);
  }
  function opcionesI6(q) {
    const resta = { id: 'resta', valor: 0.18 * 0.82 * q.T, error: 'AR5', siFuera: v => `Quitar el 18 % a ${solT(q.T)} da ${solT(0.82 * q.T)}, y su 18 % da ${v}. Pero el valor no es el total menos su 18 %: se divide entre 1,18.` };
    return opciones(q.I, ((q.V / 50) % 2 >= 1 ? [resta] : []).concat([
      { id: 'total', valor: IGV * q.T, error: 'PC-IGVT', siFuera: v => `Tomar el 18 % de ${solT(q.T)} da ${v}, pero el 18 % se toma del valor sin IGV, que es menor que el total.` },
      { id: 'valor', valor: q.V, error: 'AR5', siFuera: v => `Dividir entre 1,18 está bien: da ${v}, el valor de venta. El IGV es lo que falta para llegar al total.` },
      { id: 'cien', valor: q.T - 18, error: 'PC-CIEN', siFuera: v => `Restar 18 soles da ${v}, pero el 18 % no son 18 soles, y eso tampoco es el IGV.` },
    ]), sol, 4);
  }
  // Precio de lista con IGV y una rebaja: ¿cuánto IGV se paga?
  function casoLI(r, idea = 'igv') {
    for (let i = 0; i < 400; i++) {
      const V = r.elegir([100, 150, 200, 250, 300, 400, 500]), d = r.elegir([10, 20, 25, 50]), T = r2(V * 1.18), PL = T / (1 - d / 100);
      if (!exacto2(PL) || usado(idea, `li|${V}|${d}`)) continue;
      return { V, d, T, PL: r2(PL), I: r2(T - V) };
    }
    throw new Error('casoLI');
  }
  // La cosa según el precio de lista (auditoría, 3 dic: una casaca de S/ 1180 no es creíble).
  const cosaLI = (r, q) => r.elegir(q.PL < 400 ? ['Una mochila', 'Una licuadora', 'Una casaca'] : ['Una cocina', 'Una bicicleta', 'Una refrigeradora']);
  const enunLI = (q, cosa) => `${cosa} tiene un precio de lista de ${sol(q.PL)}, con el IGV del 18 % incluido. Con una rebaja del ${q.d} %, ¿cuánto IGV se paga?`;
  function opcionesLI(q) {
    const resta = { id: 'resta', valor: 0.18 * 0.82 * q.T, error: 'AR5', siFuera: v => `Quitar el 18 % a ${solT(q.T)} da ${solT(0.82 * q.T)}, y su 18 % da ${v}. Pero el valor no es el total menos su 18 %: se divide entre 1,18.` };
    return opciones(q.I, [resta].concat([
      { id: 'total', valor: IGV * q.T, error: 'PC-IGVT', siFuera: v => `Rebajar a ${solT(q.T)} está bien, pero el 18 % de ese total da ${v}: el 18 % se toma del valor sin IGV.` },
      { id: 'lista', valor: q.PL - q.PL / 1.18, error: 'AT-CUAL', siFuera: v => `Quitar el IGV dividiendo está bien, pero al precio de lista da ${v}: con la rebaja se paga menos, y menos IGV.` },
      { id: 'valor', valor: q.V, error: 'AR5', siFuera: v => `${v} es el valor de venta con la rebaja, bien hallado. El IGV es lo que falta para el total.` },
    ]), sol, 4);
  }

  const igv = {
    id: 'igv',
    titulo: 'El IGV y el precio final',
    pregunta: '¿Cómo se saca el IGV de un precio que ya lo incluye?',
    temas: ['IGV'],
    pieza: PZ,
    aprendizaje: 'El IGV es el 18 % del valor de venta: el total es el valor por 1,18. Para quitarlo de un total, se divide entre 1,18.',
    actividad: 'Armar la boleta de una compra en la librería y ver cuánto IGV se paga.',
    lee: {
      tarjetas: [
        { titulo: 'La boleta', texto: 'Cuando compras útiles en una librería, la boleta de venta trae tres montos: el valor de venta, que es el precio sin impuesto; el IGV, el Impuesto General a las Ventas; y el total que pagas.' },
        { titulo: 'La tasa', texto: 'En la boleta, el IGV es el 18 % del valor de venta. Se suma al valor: por eso el total es más que el valor.',
          pieza: PZ, dibujo: boletaFig(100, { objeto: false }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el valor de venta. Mira el IGV y el total, y cuántas veces cabe el valor en el total.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Arma la boleta: elige el valor de venta, V. La boleta suma el IGV, I, y da el total, T.',
      mision: {
        texto: 'Haz que la boleta sume un total de S/ 354.',
        logrado: v => v.V === 300,
        bien: ['Listo: valor S/ 300 e IGV S/ 54. Juntos suman el total, S/ 354.'],
        pista: 'El total es el valor por 1,18. ¿Qué valor da S/ 354?',
      },
      voz: 'El 18 % se toma del valor, no del total.',
      leyenda: [
        { s: O('V'), t: 'el valor de venta, sin impuesto' },
        { s: 'I', t: 'el IGV: 18 % de V' },
        { s: 'T', t: 'el total de la boleta' },
      ],
      controles: [
        { id: 'V', etiqueta: 'Valor de venta, en soles (V)', color: 'c-o', min: 50, max: 500, paso: 50, inicio: 100, unidad: '', decimales: 0 },
      ],
      dibujo: v => boletaFig(v.V),
      lectura: v => [O(sol(v.V)), ' × ', I('1,18'), ' = ', sol(r2(v.V * 1.18))],
      minimo: 3,
    },
    predice: {
      pregunta: 'La boleta de un cuaderno tiene un total de S/ 59, con el IGV del 18 % incluido. ¿Cuánto es el IGV?',
      datos: ['Total con IGV: S/ 59.', 'El IGV es el 18 % del valor de venta.'],
      voz: 'Ojo: el total ya trae el impuesto.',
      opciones: [
        { id: 'c', texto: 'S/ 9', correcta: true },
        { id: 'total', texto: 'S/ 10,62', error: 'PC-IGVT', siFuera: 'Tomar el 18 % de S/ 59 da 10,62, pero el 18 % se toma del valor sin IGV, que es menos que S/ 59.' },
        { id: 'valor', texto: 'S/ 50', error: 'AR5', siFuera: 'S/ 50 es el valor de venta, bien hallado. Pero piden el IGV: lo que falta para llegar a S/ 59.' },
        { id: 'cien', texto: 'S/ 41', error: 'PC-CIEN', siFuera: 'Restar 59 − 18 da 41, pero el 18 % no son 18 soles: es 18 de cada 100 del valor.' },
      ],
      dibujo: fig({ escena: 'boleta', filas: [{ t: 'Valor de venta (V)', monto: '?' }, { t: 'IGV 18 % (I)', monto: '?' }, { t: 'Total (T)', monto: 'S/ 59', negrita: true }] }),
      revelar: fig({ escena: 'boleta', filas: [{ t: 'Valor de venta (V)', monto: { t: 'S/ 50', papel: 'dato' } }, { t: 'IGV 18 % (I)', monto: { t: 'S/ 9', papel: 'seguro' } }, { t: 'Total (T)', monto: 'S/ 59', negrita: true }], nota: [{ t: '59 ÷ 1,18 = 50   ·   59 − 50 = 9', papel: 'seguro' }] }),
      coincide: 'Coincide: el valor es S/ 50, porque 50 más su 18 % da 59. El IGV es lo que falta: S/ 9.',
      noCoincide: 'Revisemos: el 18 % se toma del valor sin IGV. ¿Qué valor, por 1,18, da 59?',
    },
    mira: {
      haz: ['Quita el IGV', 'Separa el impuesto', 'Comprueba la boleta'],
      pieza: PZ,
      datos: { escena: 'boleta', filas: [{ t: 'Valor de venta (V)', monto: { t: 'S/ 50', papel: 'dato', desde: 1 } }, { t: 'IGV 18 % (I)', monto: { t: 'S/ 9', papel: 'seguro', desde: 2 } }, { t: 'Total (T)', monto: 'S/ 59', negrita: true }] },
      voz: 'Para quitar el IGV, se divide.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El total ya trae el IGV: es el valor de venta más el 18 % del valor, el 118 % del valor.', ecuacion: [O('V'), ' × ', I('1,18'), ' = 59'] },
        { estado: { corte: 1 }, texto: 'Para quitar el IGV se divide entre 1,18: el valor de venta es S/ 50.', ecuacion: ['59 ÷ ', I('1,18'), ' = ', O('50')] },
        { estado: { corte: 2 }, texto: 'El IGV es lo que falta del valor al total.', ecuacion: ['59 − ', O('50'), ' = ', F('9')] },
        { estado: { corte: 3 }, texto: 'Comprueba: el 18 % de 50 es 9. El 18 % de 59 daría 10,62: esa base ya traía el impuesto.', ecuacion: [I('0,18'), ' × ', O('50'), ' = 9'] },
      ],
    },
    regla: {
      texto: 'El IGV, I, es el 18 % del valor de venta, V. El total de la boleta, T, es el valor más el IGV: el valor por 1,18. Para sacar el valor de un total que ya trae el IGV se divide entre 1,18; el IGV es el total menos el valor. No se toma el 18 % del total.',
      ecuacion: ['T = ', O('V'), ' × ', I('1,18'), SEP, O('300'), ' × ', I('1,18'), ' = 354'],
      condicion: 'el 18 % se toma del valor de venta, el precio sin impuesto, y la tasa es la que dice la boleta.',
      voz: 'Valor por 1,18 da el total; total entre 1,18, el valor.',
      dibujo: boletaFig(300, { objeto: false }),
    },
    // En el mundo: Ley 32387 (2025): desde 2026 el 18 % de la boleta se reparte en 15,5 % de IGV y 2,5 % de Impuesto de
    // Promoción Municipal (antes, 16 % y 2 %), y la parte municipal sigue subiendo los años siguientes. Las dos partes se
    // toman del mismo valor de venta.
    mundo: {
      hecho: 'El 18 % de la boleta junta dos impuestos',
      parrafos: [
        'En las boletas del Perú se lee «IGV 18 %», pero ese 18 % junta dos impuestos: el Impuesto General a las Ventas, para el Gobierno central, y el Impuesto de Promoción Municipal, para las municipalidades.',
        ['Según la Ley 32387, en 2026 son 15,5 % de IGV y 2,5 % de Promoción Municipal, y la parte municipal sigue subiendo después, sin que cambie el total. Las dos partes se toman de la misma base, el valor de venta:',
          { linea: ['18 % = 15,5 % + 2,5 %'] },
          'Por eso, en este caso, los dos porcentajes sí se pueden sumar.'],
      ],
      pregunta: {
        texto: 'En 2026, ¿cuánto Impuesto de Promoción Municipal lleva una compra con un valor de venta de S/ 200?',
        opciones: [
          { id: 'c', texto: 'S/ 5', correcta: true },
          { id: 'total', texto: 'S/ 5,90', error: 'PC-IGVT', siFuera: 'Ese es el 2,5 % del total con impuestos, S/ 236. La base es el valor de venta.' },
          { id: 'todo', texto: 'S/ 36', error: 'AT-CUAL', siFuera: 'Ese es el 18 % completo: los dos impuestos juntos.' },
        ],
        porque: 'El 2,5 % de 200 es S/ 5. El IGV de esa compra sería el 15,5 % de 200: S/ 31.',
      },
      // Verificado (3 dic): Ley 32387 en El Peruano (busquedas.elperuano.pe/dispositivo/EX/2410141-1) y la tabla de SUNAT
      // (orientacion.sunat.gob.pe, «Concepto, tasa y operaciones gravadas - IGV»): 2026, IPM 2,5 % e IGV 15,5 %, tasa 18 %;
      // el IPM sube 0,5 por año hasta 4 % en 2029. Excepción no usada: mypes de restaurantes y hoteles (8 % + IPM).
      fuente: 'Ley 32387 (2025) y SUNAT: en 2026, 15,5 % de IGV y 2,5 % de Impuesto de Promoción Municipal.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = (s + 1) % 3; // la semilla 0 cae en el tipo 1 (hallar la base o sacar el IGV de un total), lo que pide la Predice
        if (tipo === 1) {
          const q = casoIgv(r, ['libros', 'lentes']);
          return {
            enunciado: enunI6(q),
            datos: [D_IGV, D_TOT],
            pasos: [
              { tipo: 'pide', texto: 'Piden el IGV de un total que ya lo trae.' },
              { tipo: 'datos', texto: ['El total es ', sol(q.T), ': el valor de venta por ', I('1,18'), '.'] },
              { tipo: 'regla', texto: 'Para quitar el IGV se divide entre 1,18; el IGV es el total menos el valor.' },
              { tipo: 'cuentas', texto: 'Primero el valor, después el IGV.', ecuacion: [`${solT(q.T)} ÷ 1,18 = `, O(solT(q.V)), SEP, `${solT(q.T)} − ${solT(q.V)} = `, F(solT(q.I))] },
              { tipo: 'sentido', texto: `Comprueba: el 18 % de ${solT(q.V)} es ${solT(q.I)}.` },
            ],
            respuesta: [F(sol(q.I))],
          };
        }
        if (tipo === 2) {
          const q = casoLI(r), cosa = cosaLI(r, q);
          return {
            enunciado: enunLI(q, cosa),
            datos: [D_IGV, D_TOT],
            pasos: [
              { tipo: 'pide', texto: 'Piden el IGV que se paga con la rebaja.' },
              { tipo: 'datos', texto: ['Precio de lista con IGV: ', sol(q.PL), '. Rebaja: ', I(`${q.d} %`), '.'] },
              { tipo: 'regla', texto: 'La rebaja se toma de la lista; lo que se paga trae el IGV, que se quita dividiendo entre 1,18.' },
              { tipo: 'cuentas', texto: 'Total con rebaja, valor y el IGV.', ecuacion: [`${solT(q.PL)} × ${f2(1 - q.d / 100)} = ${solT(q.T)}`, SEP, `${solT(q.T)} ÷ 1,18 = `, O(solT(q.V)), SEP, `${solT(q.T)} − ${solT(q.V)} = `, F(solT(q.I))] },
              { tipo: 'sentido', texto: `Comprueba: el 18 % de ${solT(q.V)} es ${solT(q.I)}.` },
            ],
            respuesta: [F(sol(q.I))],
          };
        }
        const q = casoIgv(r, ['licuadora', 'mochila']);
        return {
          enunciado: enunTot(q),
          datos: [D_IGV],
          pasos: [
            { tipo: 'pide', texto: 'Piden el total: el valor de venta más el IGV.' },
            { tipo: 'datos', texto: ['Valor de venta: ', O(sol(q.V)), '. IGV: ', I('18 %'), ' de ese valor.'] },
            { tipo: 'regla', texto: 'El total es el valor por 1,18: el 100 % del valor más el 18 %.' },
            { tipo: 'cuentas', texto: `Se multiplica ${solT(q.V)} por 1,18.`, ecuacion: [O(solT(q.V)), ' × ', I('1,18'), ' = ', F(solT(q.T))] },
            { tipo: 'sentido', texto: `El IGV es ${sol(q.I)}, y ${solT(q.V)} + ${solT(q.I)} = ${solT(q.T)}.` },
          ],
          respuesta: [F(sol(q.T))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el total desde el valor · 1 el IGV de un total que ya lo trae · 2 el IGV que se
    // paga con una rebaja sobre un precio de lista con IGV (nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'El 18 % es del valor, no del total.',
      generar(s) {
        const r = azar(s), tipo = (s + 1) % 3; // la semilla 0 cae en el tipo 1 (hallar la base o sacar el IGV de un total), lo que pide la Predice
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoIgv(r, ['utiles', 'zapatillas', 'audifonos']), opcionesI6);
          return { pregunta: enunI6(q), datos: [D_IGV, D_TOT], opciones: ops,
            solucion: { texto: 'Se quita el IGV dividiendo entre 1,18; el IGV es lo que falta para el total.', ecuacion: [`${solT(q.T)} ÷ 1,18 = `, O(solT(q.V)), SEP, `${solT(q.T)} − ${solT(q.V)} = `, F(sol(q.I))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoLI(r), opcionesLI), cosa = cosaLI(r, q);
          return { pregunta: enunLI(q, cosa), datos: [D_IGV, D_TOT], opciones: ops,
            solucion: { texto: 'La rebaja sale de la lista; del total se quita el IGV dividiendo entre 1,18.', ecuacion: [`${solT(q.PL)} × ${f2(1 - q.d / 100)} = ${solT(q.T)}`, SEP, `${solT(q.T)} ÷ 1,18 = `, O(solT(q.V)), SEP, `${solT(q.T)} − ${solT(q.V)} = `, F(sol(q.I))] } };
        }
        const { c: q, ops } = conOpciones(() => casoIgv(r, ['utiles', 'zapatillas', 'audifonos']), opcionesTot);
        return { pregunta: enunTot(q), datos: [D_IGV], opciones: ops,
          solucion: { texto: 'El total es el valor por 1,18.', ecuacion: [O(solT(q.V)), ' × ', I('1,18'), ' = ', F(sol(q.T))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «El IGV y el precio final» ----------
  // Comprobados al cargar y aparte en scratchpad e14/aritmetica/cuentas.py:
  // 1 → S/ 72 · 2 → S/ 295 · 3 → S/ 200 · 4 → 1,18 · 5 → S/ 18 · 6 → S/ 118 · 7 → S/ 531 · 8 → S/ 30 y S/ 5,40 · 9 → S/ 27 ·
  // 10 → S/ 25 · 11 → S/ 72 (C) · 12 → S/ 18 (B) · 13 → S/ 500 (D) · 14 → S/ 54 (A) · 15 → ≈ 15,25 % (E).
  comprobar('ejemplos de la idea 6', [[0.18 * 400, 72], [250 * 1.18, 295], [236 / 1.18, 200], [118 - 118 / 1.18, 18], [(20 + 80) * 1.18, 118],
    [500 * 0.9 * 1.18, 531], [35.4 / 1.18, 30], [35.4 - 30, 5.4], [177 - 177 / 1.18, 27], [29.5 / 1.18, 25], [472 - 472 / 1.18, 72],
    [147.5 * 0.8, 118], [118 - 118 / 1.18, 18], [295 / 1.18 / 0.5, 500], [(118 + 236) - (118 + 236) / 1.18, 54], [r2(90 / 590 * 100), 15.25],
    [r2(0.18 * 472), 84.96], [r2(472 * 1.18), 556.96], [r2(0.18 * 118), 21.24], [r2(147.5 - 147.5 / 1.18), 22.5], [r2(0.18 * 147.5), 26.55],
    [295 * 1.5, 442.5], [r2(295 * 0.82), 241.9], [r2(0.18 * 354), 63.72]]);
  const EJEMPLOS_IGV = [
    ejemplo({ nivel: 1, titulo: 'El IGV de un valor', caso: 'igv|v|400',
      enunciado: 'El valor de venta de una impresora es S/ 400. ¿Cuánto es su IGV?',
      datos: [D_IGV],
      solucion: [{ texto: 'El IGV es el 18 % del valor de venta.', ecuacion: [I('0,18'), ' × ', O('400'), ' = ', F('72')] }],
      respuesta: [F('S/ 72')] }),
    ejemplo({ nivel: 1, titulo: 'El total de la boleta', caso: 'igv|t|250',
      enunciado: 'El valor de venta de una lámpara es S/ 250. ¿Cuánto es el total de la boleta, con IGV?',
      datos: [D_TOT],
      solucion: [{ texto: 'El total es el valor por 1,18.', ecuacion: [O('250'), ' × ', I('1,18'), ' = ', F('295')] }],
      respuesta: [F('S/ 295')] }),
    ejemplo({ nivel: 1, titulo: 'Quitar el IGV', caso: 'igv|q|236',
      enunciado: 'Una boleta tiene un total de S/ 236, con IGV. ¿Cuál es el valor de venta?',
      datos: [D_TOT],
      solucion: [{ texto: 'El total es el valor por 1,18: para quitar el IGV se divide.', ecuacion: ['236 ÷ ', I('1,18'), ' = ', F('200')] }],
      respuesta: [F('S/ 200')] }),
    ejemplo({ nivel: 1, titulo: 'El factor del IGV', caso: 'igv|factor',
      enunciado: '¿Por qué número se multiplica el valor de venta para obtener el total con IGV?',
      datos: [D_IGV],
      solucion: [{ texto: 'El total es el 100 % del valor más el 18 %: el 118 %.', ecuacion: ['1 + 0,18 = ', F('1,18')] }],
      respuesta: ['Por ', F('1,18')] }),
    ejemplo({ nivel: 1, titulo: 'Un total redondo', caso: 'igv|i|118',
      enunciado: 'El total de una boleta es S/ 118, con IGV. ¿Cuánto es el IGV?',
      datos: [D_TOT],
      solucion: [{ texto: 'El valor sale de dividir el total entre 1,18, y el IGV es lo que falta.', ecuacion: ['118 ÷ 1,18 = 100', SEP, '118 − 100 = ', F('18')] }],
      respuesta: [F('S/ 18')] }),
    ejemplo({ nivel: 2, titulo: 'Dos productos', caso: 'igv|dos|20|80',
      enunciado: 'En una boleta hay un cuaderno con valor de venta de S/ 20 y un libro de S/ 80, sin IGV. ¿Cuánto es el total con IGV?',
      datos: [D_TOT],
      solucion: [{ texto: 'Se suman los valores y se multiplica por 1,18.', ecuacion: ['20 + 80 = 100', SEP, '100 × ', I('1,18'), ' = ', F('118')] }],
      respuesta: [F('S/ 118')] }),
    ejemplo({ nivel: 2, titulo: 'Descuento antes del IGV', caso: 'igv|d|500|10',
      enunciado: 'Un televisor tiene un valor de venta de S/ 500, y la tienda le hace un descuento de 10 % antes de sumar el IGV. ¿Cuánto es el total?',
      datos: [D_TOT],
      solucion: [{ texto: 'Con el descuento, el valor es el 90 % de 500.', ecuacion: ['500 × 0,9 = 450'] },
        { texto: 'Se suma el IGV:', ecuacion: ['450 × ', I('1,18'), ' = ', F('531')] }],
      respuesta: [F('S/ 531')] }),
    ejemplo({ nivel: 2, titulo: 'Con céntimos', caso: 'igv|q|35.4',
      enunciado: 'El total de una boleta es S/ 35,40, con IGV. ¿Cuál es el valor de venta y cuánto es el IGV?',
      datos: [D_TOT],
      solucion: [{ texto: 'Se quita el IGV dividiendo entre 1,18.', ecuacion: ['35,40 ÷ 1,18 = ', F('30')] },
        { texto: 'El IGV es lo que falta:', ecuacion: ['35,40 − 30 = ', F('5,40')] }],
      respuesta: ['Valor ', F('S/ 30'), '; IGV ', F('S/ 5,40')] }),
    ejemplo({ nivel: 2, titulo: 'Sin el impuesto', caso: 'igv|i|177',
      enunciado: 'Una compra cuesta S/ 177 con IGV. Si no tuviera IGV, ¿cuánto menos se pagaría?',
      datos: [D_TOT],
      solucion: [{ texto: 'Sin IGV se pagaría el valor de venta: el total entre 1,18.', ecuacion: ['177 ÷ 1,18 = 150'] },
        { texto: 'Se pagaría el IGV menos:', ecuacion: ['177 − 150 = ', F('27')] }],
      respuesta: [F('S/ 27'), ' menos'] }),
    ejemplo({ nivel: 2, titulo: 'El valor de un polo', caso: 'igv|q|29.5',
      enunciado: 'Un polo cuesta S/ 29,50 con IGV. ¿Cuál es su valor de venta?',
      datos: [D_TOT],
      solucion: [{ texto: 'Se divide entre 1,18.', ecuacion: ['29,50 ÷ ', I('1,18'), ' = ', F('25')] }],
      respuesta: [F('S/ 25')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, B, D, A, E.
    ejemplo({ nivel: 3, titulo: 'El IGV de un total', caso: 'igv|i|472',
      enunciado: 'El total de una boleta es S/ 472, con el IGV del 18 % incluido. ¿Cuánto es el IGV?',
      datos: [D_IGV, D_TOT],
      alternativas: ['S/ 84,96', 'S/ 400', 'S/ 72', 'S/ 454', 'S/ 556,96'], correcta: 'S/ 72',
      errores: { 'S/ 84,96': 0.18 * 472, 'S/ 400': 400, 'S/ 454': 472 - 18, 'S/ 556,96': 472 * 1.18 },
      solucion: [{ texto: 'El valor de venta es 472 ÷ 1,18.', ecuacion: ['472 ÷ 1,18 = 400'] },
        { texto: 'El IGV es lo que falta:', ecuacion: ['472 − 400 = ', F('72')] }],
      explica: '**A** toma el 18 % del total: 84,96; **B** da el valor de venta, 400; **D** resta 18 soles: 454, y **E** vuelve a sumar el IGV al total: 556,96.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 72')] }),
    ejemplo({ nivel: 3, titulo: 'Lista con IGV y rebaja', caso: 'li|100|20',
      enunciado: 'Una mochila tiene un precio de lista de S/ 147,50, con el IGV del 18 % incluido. Con una rebaja del 20 %, ¿cuánto IGV se paga?',
      datos: [D_IGV, D_TOT],
      alternativas: ['S/ 21,24', 'S/ 18', 'S/ 22,50', 'S/ 100', 'S/ 26,55'], correcta: 'S/ 18',
      errores: { 'S/ 21,24': 0.18 * 118, 'S/ 22,50': 147.5 - 125, 'S/ 100': 100, 'S/ 26,55': 0.18 * 147.5 },
      solucion: [{ texto: 'Con la rebaja se paga el 80 % de la lista, con IGV.', ecuacion: ['147,50 × 0,8 = 118'] },
        { texto: 'Se quita el IGV dividiendo entre 1,18; el IGV es lo que falta:', ecuacion: ['118 − 100 = ', F('18')] }],
      explica: '**A** toma el 18 % de 118: 21,24; **C** saca el IGV del precio de lista, sin rebaja: 22,50; **D** da el valor de venta, 100, y **E** toma el 18 % de la lista: 26,55.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 18')] }),
    ejemplo({ nivel: 3, titulo: 'El valor de lista', caso: 'vl|295|50',
      enunciado: 'Una tienda hace una rebaja del 50 % sobre el valor de lista, sin IGV, y después suma el IGV del 18 %. Si el cliente paga S/ 295, ¿cuál era el valor de lista?',
      datos: [D_TOT],
      alternativas: ['S/ 590', 'S/ 442,50', 'S/ 250', 'S/ 500', 'S/ 241,90'], correcta: 'S/ 500',
      errores: { 'S/ 590': 295 * 2, 'S/ 442,50': 295 * 1.5, 'S/ 250': 250, 'S/ 241,90': 295 * 0.82 },
      solucion: [{ texto: 'Primero se quita el IGV dividiendo entre 1,18: queda el valor con la rebaja.', ecuacion: ['295 ÷ 1,18 = 250'] },
        { texto: '250 es la mitad del valor de lista:', ecuacion: ['250 ÷ 0,5 = ', F('500')] }],
      explica: '**A** deshace la rebaja sin quitar el IGV: 295 × 2 = 590; **B** sube 50 % a 295: 442,50; **C** da el valor con la rebaja, 250, y **E** resta el 18 % de 295: 241,90.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 500')] }),
    ejemplo({ nivel: 3, titulo: 'Dos boletas', caso: 'igv|dos|118|236',
      enunciado: 'Ana pagó S/ 118 y Beto, S/ 236, los dos con IGV incluido. ¿Cuánto IGV pagaron entre los dos?',
      datos: [D_IGV, D_TOT],
      alternativas: ['S/ 54', 'S/ 63,72', 'S/ 300', 'S/ 336', 'S/ 18'], correcta: 'S/ 54',
      errores: { 'S/ 63,72': 0.18 * 354, 'S/ 300': 300, 'S/ 336': 354 - 18, 'S/ 18': 18 },
      solucion: [{ texto: 'Se suma lo que pagaron los dos; el valor es ese total entre 1,18.', ecuacion: ['118 + 236 = 354', SEP, '354 ÷ 1,18 = 300'] },
        { texto: 'El IGV es lo que falta:', ecuacion: ['354 − 300 = ', F('54')] }],
      explica: '**B** toma el 18 % del total: 63,72; **C** da el valor de venta, 300; **D** resta 18 soles: 336, y **E** da solo el IGV de Ana, 18.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 54')] }),
    ejemplo({ nivel: 3, titulo: 'El IGV dentro del total', caso: 'igv|pct|590',
      enunciado: 'Un precio con IGV es S/ 590. ¿Qué porcentaje del total es el IGV?',
      datos: [D_IGV, D_TOT],
      alternativas: ['18 %', '82 %', '118 %', '90 %', '≈ 15,25 %'], correcta: '≈ 15,25 %',
      errores: { '18 %': 18, '82 %': 82, '118 %': 118, '90 %': 90 },
      solucion: [{ texto: 'Se quita el IGV dividiendo entre 1,18; el IGV es lo que falta, y se compara con el total, S/ 590.', ecuacion: ['590 ÷ 1,18 = 500', SEP, '590 − 500 = 90'] },
        { texto: 'En porcentaje del total:', ecuacion: ['90 ÷ ', O('590'), ' × 100 ≈ ', F('15,25 %')] }],
      explica: '**A** da el 18 %, que es del valor, no del total; **B** resta 100 − 18 = 82; **C** da el factor 1,18 por 100: 118 %, y **D** toma los 90 soles como porcentaje.',
      respuesta: [{ negrita: 'E' }, ', ', F('≈ 15,25 %')] }),
  ];
  igv.ejemplos = EJEMPLOS_IGV;
  juntar('igv', EJEMPLOS_IGV, ['igv|q|59', 'igv|i|59', 'igv|t|300', 'li|100|20']);
  const IDEAS = [base, variacion, sucesivos, costoVenta, grupos, igv];

  // ====================================================================================================================
  const GLOSARIO = [
    // Idea 1
    { termino: 'porcentaje', simbolo: '%', formas: ['porcentajes', 'porcentaje', 'por ciento', 'tanto por ciento'], def: 'Parte de una cantidad contada por cada cien: el p % de algo son p centésimos de ese algo.',
      simple: 'Cuántos de cada cien.',
      ejemplos: ['El 50 % de un aula es la mitad del aula.', 'El 10 % de S/ 80 son S/ 8.', 'El 100 % es la cantidad entera.'] },
    { termino: 'base del porcentaje', formas: ['base del porcentaje', 'base'], def: 'La cantidad de la que se toma un porcentaje: es la que vale el 100 %.',
      simple: 'El total del que se saca el porcentaje.',
      ejemplos: ['En «el 30 % del aula», la base es el aula.', 'En una rebaja, la base es el precio de antes.', 'Con otra base, el mismo porcentaje da otro número.'] },
    { termino: 'tanto por cuanto', formas: ['tanto por cuanto'], def: 'Parte tomada «a de cada b» de una cantidad: es la fracción a/b de ella.',
      simple: 'Cuántos de cada tantos.',
      ejemplos: ['«1 de cada 2» es la mitad.', '«3 de cada 10» es el 30 %.', 'El tanto por ciento es el tanto por cuanto de cada 100.'] },
    // Idea 2
    { termino: 'variación porcentual', formas: ['variación porcentual', 'variaciones porcentuales'], def: 'El cambio de una cantidad entre su valor de antes, por 100: positiva si subió, negativa si bajó.',
      simple: 'Cuánto subió o bajó, contado por cada 100 de antes.',
      ejemplos: ['De S/ 40 a S/ 50: subió 25 %.', 'De S/ 80 a S/ 60: bajó 25 %.', 'Si nada cambia, la variación es 0 %.'] },
    { termino: 'factor de cambio', formas: ['factor de cambio', 'factores de cambio', 'factor del cambio'], def: 'El número por el que se multiplica una cantidad al cambiarla: subir p % es multiplicar por 1 + p/100.',
      simple: 'El número por el que se multiplica al subir o bajar.',
      ejemplos: ['Subir 10 %: por 1,10.', 'Bajar 30 %: por 0,70.', 'Sin cambio: por 1.'] },
    { termino: 'aumento', formas: ['aumentos', 'aumento'], def: 'Lo que se agrega a una cantidad. Si sube el p %, queda el (100 + p) % de antes.',
      simple: 'Lo que sube una cantidad.',
      ejemplos: ['S/ 50 con 10 % de aumento: S/ 55.', 'Un aumento del 100 % es el doble.', 'Se toma del valor de antes.'] },
    { termino: 'descuento', formas: ['descuentos', 'descuento', 'rebajas', 'rebaja'], def: 'Lo que se quita a un precio. Si se quita el p %, se paga el (100 − p) %.',
      simple: 'Lo que te quitan del precio.',
      ejemplos: ['S/ 60 con 10 % de descuento: S/ 54.', 'Un descuento del 50 % es pagar la mitad.', 'Se toma del precio de antes.'] },
    // Idea 3
    { termino: 'cambios sucesivos', formas: ['descuentos sucesivos', 'aumentos sucesivos', 'cambios sucesivos'], def: 'Porcentajes que se aplican uno después de otro, cada uno sobre lo que dejó el anterior.',
      simple: 'Un cambio y después otro, sobre lo que quedó.',
      ejemplos: ['Dos cupones en la misma compra.', 'Subidas de precio año tras año.', 'Sus factores se multiplican.'] },
    { termino: 'descuento único', formas: ['descuento único', 'aumento único'], def: 'Un solo porcentaje que deja el mismo precio final que varios cambios seguidos.',
      simple: 'Un solo cambio que hace lo mismo que varios.',
      ejemplos: ['Dos de 50 % equivalen a uno de 75 %.', 'Se halla multiplicando los factores.', 'Es menos que la suma de los descuentos.'] },
    { termino: 'inflación', formas: ['inflación'], def: 'Subida general de los precios de un país en un tiempo, dicha en porcentaje por año.',
      simple: 'Cuánto suben los precios en general cada año.',
      ejemplos: ['Con 2 % al año, lo de S/ 100 pasa a S/ 102.', 'El Banco Central del Perú la vigila.', 'Año tras año, se encadena.'] },
    // Idea 4
    { termino: 'precio de costo', formas: ['precio de costo', 'precios de costo'], simbolo: 'Pc', def: 'Lo que le cuesta al vendedor lo que vende: lo que pagó y, si se dice, sus gastos.',
      simple: 'Lo que pagó la tienda por lo que vende.',
      ejemplos: ['La tienda compró la chompa a S/ 80.', 'Se compara la ganancia con él.', 'Puede sumar el envío, si se dice.'] },
    { termino: 'precio de lista', formas: ['precio de lista', 'precios de lista'], simbolo: 'PL', def: 'El precio que se anuncia antes de las rebajas; sobre él se calcula la rebaja.',
      simple: 'El precio de la etiqueta, antes de la rebaja.',
      ejemplos: ['La etiqueta dice S/ 90.', 'Con 10 % de rebaja se cobra S/ 81.', 'Suele ser mayor que el costo.'] },
    { termino: 'precio de venta', formas: ['precio de venta', 'precios de venta'], simbolo: 'Pv', def: 'Lo que el cliente paga al final, después de las rebajas.',
      simple: 'Lo que de verdad paga el cliente.',
      ejemplos: ['Lista de S/ 90 con 10 % menos: S/ 81.', 'Si supera al costo, hay ganancia.', 'Si no llega al costo, hay pérdida.'] },
    { termino: 'ganancia', formas: ['ganancias', 'ganancia'], simbolo: 'G', def: 'Lo que queda al restar el costo al precio de venta, cuando sale positivo.',
      simple: 'Lo que le sobra al vendedor.',
      ejemplos: ['Compra a S/ 80, vende a S/ 110: S/ 30.', 'Su porcentaje se toma del costo.', 'Salvo que digan «de la venta».'] },
    { termino: 'pérdida', formas: ['pérdidas', 'pérdida'], def: 'Lo que falta cuando el precio de venta queda por debajo del costo.',
      ejemplos: ['Compra a S/ 250, vende a S/ 200: S/ 50.', 'Su porcentaje también se toma del costo.', 'Es una ganancia negativa.'] },
    // Idea 5
    { termino: 'porcentaje global', formas: ['porcentaje global', 'porcentajes globales'], def: 'El porcentaje de varios grupos juntos: partes sumadas entre bases sumadas, por 100.',
      simple: 'El porcentaje de todos juntos.',
      ejemplos: ['6 de 20 y 8 de 40: 14 de 60.', 'Queda entre los porcentajes de los grupos.', 'Se acerca al grupo más grande.'] },
    { termino: 'tabla de doble entrada', formas: ['tabla de doble entrada', 'tablas de doble entrada'], def: 'Tabla que cuenta casos según dos cosas a la vez: una en las filas y otra en las columnas.',
      simple: 'Una tabla que cruza dos preguntas.',
      ejemplos: ['Filas: varones y mujeres; columnas: con lentes y sin lentes.', 'Cada casilla cumple su fila y su columna.', 'La base puede ser una fila, una columna o el total.'] },
    { termino: 'hemisferio', formas: ['hemisferios', 'hemisferio'], def: 'Cada mitad de la Tierra; el norte y el sur quedan a cada lado de la línea ecuatorial.',
      simple: 'Una de las dos mitades de la Tierra.',
      ejemplos: ['El Perú está en el hemisferio sur.', 'El norte tiene más tierra firme.', 'Los dos tienen la misma superficie.'] },
    // Idea 6
    { termino: 'IGV', formas: ['IGV'], def: 'Impuesto General a las Ventas: en la boleta, el 18 % del valor de venta, que se le suma.',
      simple: 'El impuesto que se suma al precio.',
      ejemplos: ['Valor S/ 100: el impuesto es S/ 18.', 'El total es el valor por 1,18.', 'Se quita dividiendo el total entre 1,18.'] },
    { termino: 'valor de venta', formas: ['valor de venta', 'valores de venta'], def: 'El precio de un producto sin el impuesto; sobre él se calcula el 18 %.',
      simple: 'El precio sin impuesto.',
      ejemplos: ['Total S/ 236: es S/ 200.', 'Es menor que el total de la boleta.', 'Se halla dividiendo el total entre 1,18.'] },
    { termino: 'boleta', formas: ['boletas', 'boleta'], def: 'Papel que entrega la tienda al vender: muestra lo que compraste y cuánto pagaste.',
      simple: 'El papel que recibes al comprar.',
      ejemplos: ['Trae el valor, el impuesto y el total.', 'El total ya incluye el 18 %.', 'Pídela siempre al comprar.'] },
//GLOSARIO_MAS
  ];

  // ---------- Laboratorio ----------
  // Mesa «Tres medidas que cambian» (Mesa 8, 22 dic 2026; docs/3d.md): el largo, el ancho y el alto de una caja cambian cada
  // uno en su porcentaje, uno después de otro. Todo sale de nucleo/porcentajes3d.js. Los controles van de 10 en 10: el 25 % de
  // la Predice 2 no se puede poner, y ni el inicio ni los retos usan la subida y la bajada de 20 % de la Predice 3.
  // El control «Paso» (0 a 3) dice cuántos cambios van; abre en 3 para que, en pausa o con movimiento reducido, las medidas
  // siempre cambien la figura. Los retos miden el resultado final (porcientoFinal, volFinal), no el instante de la animación.
  const M3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/porcentajes3d.js') : self.Porcentajes3D);
  const p3 = v => M3().escena(Object.assign({}, v, { t: v.t === undefined ? 1 : M3().tDePaso(v.t) }));
  const pct3 = x => `${String(Math.round(x * 100) / 100).replace('.', ',')} %`;
  const vol3 = x => M3().f(x);
  const DE3 = ['el largo', 'el ancho', 'el alto'];
  const medida3 = (id, etiqueta, inicio) => ({ id, etiqueta, color: 'c-i', min: -50, max: 50, paso: 10, inicio, unidad: '%', decimales: 0 });
  const mesaMedidas3d = {
    id: 'medidas-3d', titulo: 'Tres medidas que cambian', pieza: 'ari-porcentaje-3d',
    consigna: 'Cambia las medidas y gira la figura. El contorno naranja es el inicio; lo turquesa, lo que creció.',
    controles: [
      { id: 'caso', etiqueta: 'Escena', opciones: [{ valor: 'cubitos', texto: 'Cubitos' }, { valor: 'piscina', texto: 'Piscina' }, { valor: 'empaque', texto: 'Cereal' }, { valor: 'camion', texto: 'Camión' }, { valor: 'casas', texto: 'Dos casas' }], inicio: 'cubitos' },
      medida3('l', 'Largo', 30), medida3('a', 'Ancho', 10), medida3('h', 'Alto', -20),
      { id: 't', etiqueta: 'Paso', min: 0, max: 3, paso: 1, inicio: 3, decimales: 0, auto: { velocidad: 0.36, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: p3(v).datos, estado: {} }),
    lectura: v => {
      const e = p3(v), cuenta = `${e.producto} = ${vol3(e.volumen)} ${e.unidad}`;
      const k = e.enCurso, um = e.unidadMedida ? ` ${e.unidadMedida}` : '';
      if (e.caso === 'casas') {
        if (e.listo) return ['Las dos terminan en ', F(`${vol3(e.volumen)} ${e.unidad}`), ': el ', F(pct3(e.porciento)), ' de 100 cm³'];
        if (k >= 0) return [k === 1 ? 'Las dos casas cambian el ancho' : `La casa A cambia ${DE3[k]}; la B, ${DE3[2 - k]}`];
        return e.paso ? ['A tiene el ', F(pct3(e.dos.a)), ' del volumen inicial; B, el ', F(pct3(e.dos.b))] : ['A empieza por el largo; B, por el alto'];
      }
      if (e.listo) return [`${cuenta}: el `, F(pct3(e.porciento)), ` de ${vol3(e.inicial)}${e.caso === 'cubitos' ? '' : ` ${e.unidad}`}`];
      if (k >= 0) return [e.p[k] ? `${DE3[k][0].toUpperCase()}${DE3[k].slice(1)} pasa de ${vol3(e.base[k])} a ${vol3(e.final[k])}${um}` : `${DE3[k][0].toUpperCase()}${DE3[k].slice(1)} no cambia`];
      if (!e.paso) return [`Al inicio: ${cuenta}`];
      const j = e.paso - 1;
      return [e.p[j] ? `Cambió ${DE3[j]}: ${cuenta}` : `No cambió ${DE3[j]}: ${cuenta}`];
    },
    invitaciones: [
      { texto: 'Baja igual las tres medidas del bloque y deja menos de la mitad de los cubitos.',
        logrado: v => { const e = p3(v); return e.caso === 'cubitos' && v.l < 0 && v.l === v.a && v.a === v.h && e.porcientoFinal < 50; },
        bien: 'Con 30 % menos en cada medida ya quedan solo 343 de los 1000 cubitos.',
        pista: 'Con 10 % menos en cada medida quedan 729 cubitos. Sigue bajando las tres.' },
      { texto: 'Guarda dos piscinas con el mismo volumen y distinta profundidad.',
        logrado: (v, gs) => { const e = p3(v); return e.caso === 'piscina' && gs.some(g => { const o = p3(g); return o.caso === 'piscina' && o.volFinal === e.volFinal && g.h !== v.h; }); },
        bien: 'Desde arriba parecen distintas; la profundidad compensa la diferencia.',
        pista: 'Guarda una piscina y luego intercambia el porcentaje del alto con otro.' },
      { texto: 'Haz una caja de cereal que de frente se vea igual y tenga 30 % menos.',
        logrado: v => { const e = p3(v); return e.caso === 'empaque' && v.l === 0 && v.h === 0 && v.a === -30; },
        testigo: [{ caso: 'empaque', l: 0, a: -30, h: 0, t: 3 }],
        bien: 'El frente es el mismo y faltan 1080 cm³. Solo se nota de costado.',
        pista: 'El frente muestra el largo y el alto. ¿Qué medida no se ve?' },
      { texto: 'Duplica al menos el volumen del camión sin subir ninguna medida más de 30 %.',
        logrado: v => { const e = p3(v); return e.caso === 'camion' && Math.max(v.l, v.a, v.h) <= 30 && e.porcientoFinal >= 200; },
        bien: 'Pasaste de 20 m³ a más de 40 m³ con subidas de hasta 30 %.',
        pista: 'Sube las tres medidas y mira si el volumen pasa de 40 m³.' },
      { texto: 'En las dos casas, súbele a una medida, bájale a otra y termina en 84 cm³.',
        logrado: v => { const e = p3(v); return e.caso === 'casas' && Math.abs(e.volFinal - 84) < 1e-6 && Math.max(v.l, v.a, v.h) > 0; },
        bien: 'Las casas pasan por volúmenes distintos y terminan iguales.',
        pista: 'Deja una medida sin cambio y prueba con 30 % menos en otra.' },
    ],
  };

  return {
    unidad: 'aritmetica.porcentajes',
    version: '0.4.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-porcentaje.js', '/nucleo/porcentajes3d.js', '/nucleo/kit/piezas/ari-porcentaje-3d.js', '/app/sala/holo-tienda.js', '/contenido/escenas/aritmetica/porcentajes.js'],
    letras: {
      B: 'la base: la cantidad que vale el 100 %',
      A: 'la parte: el p % de la base',
      p: 'el número del porcentaje (p %)',
      P_0: 'el precio de antes de un cambio',
      P_1: 'el precio después del primer cambio',
      P_2: 'el precio después del segundo cambio',
      P_c: 'el precio de costo: lo que pagó la tienda',
      P_L: 'el precio de lista: el que se anuncia antes de la rebaja',
      P_v: 'el precio de venta: lo que paga el cliente',
      G: 'la ganancia: precio de venta menos costo',
      V: 'el valor de venta: el precio sin IGV',
      I: 'el IGV de una compra',
      T: 'el total de la boleta, con IGV',
      A_1: 'la parte del primer grupo', B_1: 'el tamaño del primer grupo',
      A_2: 'la parte del segundo grupo', B_2: 'el tamaño del segundo grupo',
      m: 'un número que no se conoce', n: 'otro número que no se conoce',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Los comerciantes del Mediterráneo comparaban monedas, pesas y medidas que cambiaban de una ciudad a otra. La Summa de Luca Pacioli, impresa en 1494, reunió la aritmética práctica de su tiempo: proporciones, cambios de moneda, ganancias y contabilidad. No inventó esas técnicas; las ordenó. Contar todo «por cada cien» fue una manera de comparar sobre una base común.',
      pregunta: '¿Cómo compararías dos rebajas de tiendas distintas?',
      fuente: { titulo: 'O’Connor y Robertson, Luca Pacioli — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Pacioli/' },
    },
    laboratorio: [mesaMedidas3d],
    laboratorioIdeas: { 'medidas-3d': ['sucesivos'] },
    ideas: IDEAS,
  };
});
