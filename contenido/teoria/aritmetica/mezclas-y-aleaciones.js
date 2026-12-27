/*
 * Teoría de «Mezclas y aleaciones» (aritmetica.mezclas-y-aleaciones). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 16 del plan de calidad (docs/plan-calidad.md §7), rama de proporcionalidad de aritmética, después de «Tanto por
 * ciento y operaciones comerciales». Propuesta: docs/etapa16/propuesta-aritmetica.md (Gerson delegó el criterio y revisa
 * después). Investigación previa (insumo, todo recalculado): docs/investigacion/etapa16/aritmetica.mezclas-y-aleaciones.md.
 * Seis ideas, con un hilo: en una mezcla se suman las cantidades y lo que cada una trae (soles, litros puros, gramos de
 * oro); los precios, los porcentajes y las leyes no se suman.
 *   1. precio-medio «El precio medio» (los sacos de café) · 2. concentracion «Concentración de una mezcla» (la jarra de
 *   refresco) · 3. aspa «La regla del aspa» (la quinua y la recta de precios) · 4. retirar-reponer «Retirar y reponer»
 *   (el bidón del quiosco) · 5. venta «Vender la mezcla» (el puesto de frutos secos) · 6. quilates «Aleaciones: ley y
 *   quilates» (el taller de joyería).
 * precio-medio, aspa y quilates conservan su id con otra Predice; concentracion, retirar-reponer y venta son nuevas; salió
 * «alcohol» (sin bebidas ni grados alcohólicos: reglas de la etapa) y el laboratorio. Avance: bloque propio en
 * nucleo/avance.js (prediccionMZ, estudiadaMZ).
 * No repite Tanto por ciento (aula, mochila, casaca, chompa, boleta) ni Magnitudes. Público: 5.º y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza arit-mezcla fija sus papeles y la prueba lo comprueba):
 *   o naranja ... la cantidad de cada ingrediente: C₁, C₂ (kilos, litros, gramos)
 *   i turquesa .. lo que vale cada unidad: el precio P₁, P₂, la concentración, la ley, los quilates, la fracción que queda
 *   f violeta ... lo que se pide y su resultado; en las figuras, solo al resolver
 *   tinta ....... lo que aporta cada ingrediente (soles, litros puros, gramos de oro) y el agua. Sin verde ni carmín.
 * Letras (letras): C₁, C₂, P₁, P₂, Pm, Pv, G, L, K, x. La concentración va en palabras, con su «%». «×» y «÷», nunca «·».
 * Errores: AR15 (parcial en mezclas), AT-CUAL y MZ-* (hipótesis de esta unidad), en
 * docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md, «Mezclas y aleaciones (10 dic)».
 * Laboratorio: la mesa 3D «La media en equilibrio» (Mesa 7, 22 dic 2026); las ideas aportan además su juego.
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: hallar a cuánto sale cada kilo de una mezcla y saber hacia qué precio se acerca.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: calcula el precio medio de dos o tres ingredientes y despeja un precio que falta.
 *   Orden de atención: 1.º los sacos con sus kilos y su precio · 2.º la lectura (soles entre kilos) · 3.º el saco de la mezcla.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿por qué el precio de la mezcla no es el promedio de los dos precios?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'arit-mezcla';
  // Números con coma decimal; los de cuatro cifras sin espacio (1000, no «1 000»).
  const sinEsp = (v, t) => (Math.abs(v) < 10000 ? t.replace(/\s/g, '') : t.replace(/\s/g, ' '));
  const f0 = v => sinEsp(v, Kit.formatear(v, 0));
  const f2 = v => sinEsp(v, Kit.formatear(Math.round(v * 100) / 100, 2));
  const f3 = v => sinEsp(v, Kit.formatear(Math.round(v * 1000) / 1000, 3));
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const exacto = (v, d = 2) => Number.isFinite(v) && Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
  const r2 = v => Math.round(v * 100) / 100;
  // Soles: entero sin decimales («S/ 20»), si no, con dos («S/ 10,50»).
  const solT = v => (entero(v) ? f0(Math.round(v)) : sinEsp(v, Kit.formatear(r2(v), 2).replace(/,(\d)$/, ',$10')));
  const sol = v => `S/ ${solT(v)}`;
  const pct = v => `${f2(v)} %`;                       // el «%» no se separa de su número
  const un = u => v => `${f2(v)} ${u}`;
  const kg = un('kg'), lt = un('L'), gr = un('g');
  const SEP = '   ·   ';
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const O = t => ({ v: 'c-o', t: String(t) });   // la cantidad
  const I = t => ({ v: 'c-i', t: String(t) });   // lo que vale cada unidad
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se pide, ya hallado
  const fr = (p, q) => ({ frac: [p, q] });
  const sb = (b, i) => ({ sub: [b, i] });
  const C1 = sb(O('C'), '1'), C2 = sb(O('C'), '2'), P1 = sb(I('P'), '1'), P2 = sb(I('P'), '2'), PM = sb('P', 'm');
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
    if (o.fuente) z.fuente = o.fuente;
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
      if (!z || !Number.isFinite(z.valor) || z.valor < (o.min === undefined ? 1e-9 : o.min) || (o.max !== undefined && z.valor > o.max) || (o.enteros && !entero(z.valor)) || !exacto(z.valor, o.dec === undefined ? 2 : o.dec) || vistos.has(fmt(z.valor)) || ops.length >= max) continue;
      if (Math.abs(z.valor - correcta) < 0.02 * Math.abs(correcta)) continue;   // ningún distractor a menos del 2 % (lección 15)
      vistos.add(fmt(z.valor)); ops.push({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor });
    }
    return ops;
  }
  function conOpciones(caso, ops, min = 4) {
    let c, o;
    for (let i = 0; i < 400; i++) { c = caso(); o = ops(c); if (o.length >= min) return { c, ops: o }; }
    throw new Error('conOpciones: no salen ' + min + ' opciones');
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (!(Math.abs(a - b) < 1e-9)) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  // Figuras: un recipiente con su título y sus líneas; D la cantidad (naranja), V lo que vale la unidad (turquesa),
  // S lo ya hallado (violeta, desde su corte).
  const D = (t, desde) => ({ t, papel: 'dato', desde });
  const V = (t, desde) => ({ t, papel: 'factor', desde });
  const S = (t, desde) => ({ t, papel: 'seguro', desde });
  const TONO = { Zumo: 0.5, Agua: 0.06, 'Oro puro': 0.45, Cobre: 0.04 };   // lo puro oscuro, el agua y el cobre claros
  const it = (icono, titulo, lineas, o = {}) => Object.assign({ icono, titulo, lineas }, TONO[titulo] !== undefined ? { tono: TONO[titulo] } : {}, o);
  const fila = (items, signos) => ({ escena: 'recipientes', items, signos });
  const sacos = (items, signos, o = {}) => fig(Object.assign(fila(items, signos), o.nota ? { nota: o.nota } : {}), o.estado);
  // Datos que se repiten (una línea cada uno; docs/teoria.md, punto 13 del contrato).
  const D_COSTO = 'Costo de un ingrediente = su cantidad × su precio por unidad.';
  const D_PM = 'Precio medio = costo total ÷ cantidad total.';
  const tipoDe = s => (s + 1) % 3;   // la semilla 0 cae en el tipo 1

  // ====================================================================================================================
  // ---------- Idea 1: el precio medio ----------
  // Objeto de la primera pantalla: dos sacos de café y el saco de la mezcla (arit-mezcla, escena «recipientes»). Cambia:
  // los kilos de cada saco. · Permanece: los precios (S/ 24 y S/ 40 el kilo). · Progresa: la lectura (soles entre kilos).
  // · Se reserva: una mezcla ya hecha que entra como ingrediente (Predice). · Debe verse: el precio de la mezcla se
  // acerca al saco que pone más kilos.
  const PA = 24, PB = 40;
  const cafeFig = (c1, c2, o = {}) => sacos([
    it('saco', 'Corriente', [D(kg(c1)), V(`${sol(PA)} el kilo`)], { tam: 0.62 + 0.04 * c1 }),
    it('saco', 'De Sandia', [D(kg(c2)), V(`${sol(PB)} el kilo`)], { tam: 0.62 + 0.04 * c2 }),
    it('saco', 'Mezcla', [kg(c1 + c2), o.pm || '? el kilo']),
  ], ['+', '=']);
  // Contextos de dos ingredientes: precios por kilo creíbles (valores de mercado redondeados).
  const CTX_PM = {
    quinua: { lugar: 'Una tienda de Juliaca', a: 'quinua blanca', b: 'quinua roja', pares: [[8, 12], [8, 14], [9, 15], [10, 14]] },
    arroz: { lugar: 'Un mayorista', a: 'arroz corriente', b: 'arroz extra', pares: [[4, 6], [4, 7], [3, 5]] },
    harina: { lugar: 'Una panadería', a: 'harina de trigo', b: 'harina de quinua', pares: [[4, 10], [5, 12], [4, 12]] },
    avena: { lugar: 'Una tienda de abarrotes', a: 'avena', b: 'kiwicha', pares: [[6, 12], [6, 10], [7, 13]] },
    maiz: { lugar: 'Una granja', a: 'maíz amarillo', b: 'trigo', pares: [[2, 4], [2, 5], [3, 5]] },
    mani: { lugar: 'Un puesto del mercado', a: 'maní', b: 'pasas', pares: [[12, 18], [12, 20], [10, 16]] },
  };
  const CANT = [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30];
  function casoPM(r, ids, idea = 'precio-medio') {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), cx = CTX_PM[id], [p1, p2] = r.elegir(cx.pares), c1 = r.elegir(CANT), c2 = r.elegir(CANT);
      const T = c1 + c2, costo = c1 * p1 + c2 * p2, pm = costo / T;
      if (c1 === c2 || !exacto(pm, 1) || usado(idea, `pm|${c1}|${p1}|${c2}|${p2}`)) continue;
      return { id, cx, p1, p2, c1, c2, T, costo, pm };
    }
    throw new Error('casoPM');
  }
  const enunPM = q => `${q.cx.lugar} mezcla ${q.c1} kg de ${q.cx.a} de ${sol(q.p1)} el kilo con ${q.c2} kg de ${q.cx.b} de ${sol(q.p2)} el kilo.`;
  function opcionesPM(q) {
    return opciones(q.pm, [
      { id: 'prom', valor: (q.p1 + q.p2) / 2, error: 'AR15', siFuera: v => `Sumar los dos precios y dividir entre 2 da ${v}: eso vale solo con los mismos kilos de cada uno. Aquí hay ${q.c1} kg de uno y ${q.c2} kg del otro, y no pesan igual.` },
      { id: 'cruz', valor: (q.c1 * q.p2 + q.c2 * q.p1) / q.T, error: 'MZ-CRUZ', siFuera: v => `Multiplicar kilos por precios y repartir entre ${q.T} kg está bien, pero con los precios cruzados da ${v}: cada precio va con los kilos de su propio saco.` },
      { id: 'suma', valor: q.p1 + q.p2, error: 'MZ-SUMA', siFuera: v => `Los soles de los dos sacos sí se suman, pero sumar los precios por kilo da ${v}: más que el ingrediente más caro. Una mezcla no sale más cara que lo más caro que lleva.` },
      { id: 'uno', valor: q.c1 > q.c2 ? q.p1 : q.p2, error: 'MZ-UNO', siFuera: v => `El ingrediente con más kilos sí pesa más, pero ${v} es su precio solo: el otro también entra en la mezcla y corre el precio hacia el suyo.` },
    ], sol);
  }
  // Tres ingredientes en una razón dada.
  const CTX_3 = {
    frutos: { lugar: 'Un puesto de frutos secos', ns: ['maní', 'pasas', 'castañas'], ps: [[12, 18, 40], [10, 16, 36]] },
    cereales: { lugar: 'Una tienda naturista', ns: ['avena', 'quinua', 'kiwicha'], ps: [[6, 10, 14], [6, 9, 12]] },
    cafes: { lugar: 'Una tostaduría', ns: ['café corriente', 'café orgánico', 'café de altura'], ps: [[24, 32, 44], [20, 30, 40]] },
    granos: { lugar: 'Una granja', ns: ['maíz', 'trigo', 'soya'], ps: [[2, 4, 6], [3, 4, 7]] },
  };
  const RAZ3 = [[1, 2, 3], [2, 3, 5], [3, 2, 1], [1, 1, 2], [2, 1, 1], [5, 3, 2], [1, 3, 1], [4, 3, 3], [3, 1, 1], [1, 2, 2], [6, 3, 1], [2, 2, 1]];
  function caso3(r, ids, idea = 'precio-medio') {
    for (let i = 0; i < 600; i++) {
      const id = r.elegir(ids), cx = CTX_3[id], ps = r.elegir(cx.ps), a = r.elegir(RAZ3);
      const T = a[0] + a[1] + a[2], costo = a[0] * ps[0] + a[1] * ps[1] + a[2] * ps[2], pm = costo / T, simple = (ps[0] + ps[1] + ps[2]) / 3;
      if (!exacto(pm, 1) || Math.abs(pm - simple) < 0.02 * pm || usado(idea, `r3|${a.join('-')}|${ps.join('-')}`)) continue;
      return { id, cx, ps, a, T, costo, pm, simple };
    }
    throw new Error('caso3');
  }
  const enun3 = q => `${q.cx.lugar} mezcla ${q.cx.ns[0]}, ${q.cx.ns[1]} y ${q.cx.ns[2]} en la razón ${q.a.join(' : ')}. Cuestan ${sol(q.ps[0])}, ${sol(q.ps[1])} y ${sol(q.ps[2])} el kilo, en ese orden.`;
  const datoRazon = q => `Razón ${q.a.join(' : ')}: van ${q.a[0]} kg, ${q.a[1]} kg y ${q.a[2]} kg, en ese orden, o cantidades en esa proporción.`;
  function opciones3(q) {
    const mayor = Math.max(...q.a), cuantos = q.a.filter(z => z === mayor).length;
    return opciones(q.pm, [
      { id: 'prom', valor: q.simple, error: 'AR15', siFuera: v => `Sumar los tres precios y dividir entre 3 da ${v}: eso vale solo con la misma cantidad de cada uno. La razón ${q.a.join(' : ')} dice que no pesan igual.` },
      { id: 'div3', valor: q.costo / 3, error: 'MZ-DIV', siFuera: v => `El costo de las ${q.T} partes, ${sol(q.costo)}, está bien hallado, pero dividirlo entre 3 da ${v}: son 3 ingredientes y ${q.T} kilos. Se reparte entre los kilos.` },
      { id: 'suma', valor: q.ps[0] + q.ps[1] + q.ps[2], error: 'MZ-SUMA', siFuera: v => `Sumar los tres precios da ${v}: más que el ingrediente más caro. Se suman los soles de cada parte, no los precios por kilo.` },
      cuantos === 1 ? { id: 'uno', valor: q.ps[q.a.indexOf(mayor)], error: 'MZ-UNO', siFuera: v => `El ingrediente con más partes sí pesa más, pero ${v} es su precio solo: los otros dos también entran y corren el precio.` } : null,
    ], sol);
  }
  // El precio que falta: se conoce el precio medio.
  const enunFalta = q => `${q.cx.lugar} mezcla ${q.c1} kg de ${q.cx.a} de ${sol(q.p1)} el kilo con ${q.c2} kg de ${q.cx.b}. La mezcla le sale a ${sol(q.pm)} el kilo.`;
  function opcionesFalta(q) {
    return opciones(q.p2, [
      { id: 'prom', valor: 2 * q.pm - q.p1, error: 'AR15', siFuera: v => `Con los mismos kilos de cada uno, ${sol(q.pm)} estaría justo al medio y el otro precio sería ${v}. Pero hay ${q.c1} kg y ${q.c2} kg: no pesan igual.` },
      { id: 'div', valor: (q.pm * q.T - q.c1 * q.p1) / q.T, error: 'MZ-DIV', siFuera: v => `Restar del costo total lo que costó el primer saco está bien, pero dividir eso entre ${q.T} kg da ${v}: esos soles son solo de los ${q.c2} kg de ${q.cx.b}.` },
      { id: 'sinresta', valor: q.pm * q.T / q.c2, error: 'AT-CUAL', siFuera: v => `Hallar el costo total, ${sol(q.pm * q.T)}, está bien, pero dividirlo entre ${q.c2} kg da ${v}: falta restar antes lo que costó ${elLa(q.cx.a)}.` },
      { id: 'costo', valor: q.pm * q.T - q.c1 * q.p1, error: 'AT-CUAL', siFuera: v => `La resta está bien hecha, pero ${v} es lo que costaron los ${q.c2} kg juntos. Piden el precio de un kilo: falta dividir entre ${q.c2}.` },
    ], sol);
  }
  const elLa = n => (/^(arroz|maíz|maní|trigo|café)/.test(n) ? 'el ' : /^(pasas|lentejas)/.test(n) ? 'las ' : 'la ') + n;

  const precioMedio = {
    id: 'precio-medio',
    titulo: 'El precio medio',
    pregunta: '¿A cuánto sale el kilo de una mezcla?',
    temas: ['Precio medio'],
    pieza: PZ,
    aprendizaje: 'El precio medio es el costo total entre la cantidad total; se acerca al precio del ingrediente que pone más cantidad.',
    actividad: 'Cambiar los kilos de dos sacos de café y ver a cuánto sale la mezcla.',
    // Lee: qué es una mezcla, los dos datos de cada saco y qué mirar. No dice cómo entra una mezcla ya hecha (Predice).
    lee: {
      tarjetas: [
        { titulo: 'Mezclar para vender', texto: 'En el mercado se mezclan dos calidades de un mismo producto para ofrecer un precio intermedio: café, arroz, quinua. Cada cosa que entra en la mezcla es un ingrediente.' },
        { titulo: 'Dos datos por saco', texto: 'Cada ingrediente trae dos datos: su cantidad, en kilos, y su precio por kilo. Con los dos sale lo que costó el saco entero: cantidad por precio.',
          pieza: PZ, dibujo: sacos([it('saco', 'Corriente', [D('2 kg'), V(`${sol(PA)} el kilo`), 'costó S/ 48'])]) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los kilos de cada café y mira la lectura: dice cuánto costó todo y a cuánto sale cada kilo de la mezcla. Fíjate hacia qué precio se acerca cuando un saco pone más kilos.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una tostaduría de Juliaca mezcla café corriente con café de Sandia. Elige cuántos kilos pone de cada uno.',
      mision: {
        texto: 'Arma 8 kilos de mezcla que salgan a S/ 30 el kilo.',
        logrado: v => v.C1 + v.C2 === 8 && v.C1 * PA + v.C2 * PB === 240,
        bien: ['Listo: 5 kg de S/ 24 y 3 kg de S/ 40 cuestan S/ 240.'],
        pista: 'Ocho kilos a S/ 30 cuestan S/ 240 en total: pon más del café barato.',
      },
      voz: 'Mira hacia qué saco se acerca el precio.',
      leyenda: [
        { s: C1, t: 'kilos del café corriente' },
        { s: C2, t: 'kilos del café de Sandia' },
        { s: I('S/ … el kilo'), t: 'el precio de cada café' },
      ],
      controles: [
        { id: 'C1', etiqueta: 'Kilos de café corriente (C₁)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 2, unidad: 'kg', decimales: 0 },
        { id: 'C2', etiqueta: 'Kilos de café de Sandia (C₂)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 6, unidad: 'kg', decimales: 0 },
      ],
      dibujo: v => cafeFig(v.C1, v.C2, { pm: `${sol((v.C1 * PA + v.C2 * PB) / (v.C1 + v.C2))} el kilo` }),
      lectura: v => [`${sol(v.C1 * PA + v.C2 * PB)} entre `, O(kg(v.C1 + v.C2)), ' → ', `${sol((v.C1 * PA + v.C2 * PB) / (v.C1 + v.C2))} el kilo`],
      minimo: 3,
    },
    predice: {
      pregunta: 'La tostaduría tiene 10 kg de una mezcla que le sale a S/ 30 el kilo. Le agrega 5 kg de café de S/ 42 el kilo. ¿A cuánto le sale ahora el kilo?',
      datos: ['Mezcla que ya tiene: 10 kg, a S/ 30 el kilo.', 'Café que agrega: 5 kg, a S/ 42 el kilo.'],
      voz: 'Ahora uno de los sacos ya es una mezcla.',
      opciones: [
        { id: 'c', texto: 'S/ 34', correcta: true },
        { id: 'prom', texto: 'S/ 36', error: 'AR15', siFuera: 'Sumar 30 + 42 y dividir entre 2 da 36: eso valdría con los mismos kilos de cada uno. Hay 10 kg de S/ 30 y solo 5 kg de S/ 42.' },
        { id: 'suma', texto: 'S/ 72', error: 'MZ-SUMA', siFuera: 'Los soles de los dos sacos sí se suman, pero sumar los precios por kilo da 72: ningún kilo de esa mezcla costó tanto.' },
        { id: 'uno', texto: 'S/ 42', error: 'MZ-UNO', siFuera: 'El café nuevo sí sube el precio, pero S/ 42 es su precio solo: los 10 kg de S/ 30 siguen en el saco y lo jalan hacia abajo.' },
      ],
      dibujo: sacos([it('saco', 'Mezcla', [D('10 kg'), V('S/ 30 el kilo')]), it('saco', 'Café nuevo', [D('5 kg'), V('S/ 42 el kilo')], { tam: 0.8 }), it('saco', 'Juntos', ['15 kg', '? el kilo'])], ['+', '=']),
      revelar: sacos([it('saco', 'Mezcla', [D('10 kg'), V('S/ 30 el kilo')]), it('saco', 'Café nuevo', [D('5 kg'), V('S/ 42 el kilo')], { tam: 0.8 }), it('saco', 'Juntos', ['15 kg', S('S/ 34 el kilo')])], ['+', '='], { nota: [S('S/ 510 entre 15 kg')] }),
      coincide: 'Coincide: todo costó S/ 510 y son 15 kg. Cada kilo sale a S/ 34.',
      noCoincide: 'Revisemos: ¿cuántos soles costó todo lo que hay en el saco, y entre cuántos kilos se reparte?',
    },
    mira: {
      haz: ['Agrega el café nuevo', 'Junta los dos sacos', 'Reparte el costo total'],
      pieza: PZ,
      datos: { escena: 'tabla', columnas: [{ t: '' }, { t: 'Kilos', papel: 'dato' }, { t: 'Precio', papel: 'factor' }, { t: 'Costo' }],
        filas: [['Mezcla', '10', 'S/ 30', { t: 'S/ 300', desde: 0 }], ['Café nuevo', '5', 'S/ 42', { t: 'S/ 210', desde: 1 }],
          { celdas: ['Juntos', { t: '15', desde: 2 }, { t: 'S/ 34', papel: 'seguro', desde: 3 }, { t: 'S/ 510', desde: 2 }], raya: true }] },
      voz: 'Se suman los soles y los kilos, no los precios.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La mezcla que ya había entra como un ingrediente más. Cada uno de sus 10 kilos vale S/ 30, así que toda costó S/ 300.', ecuacion: [O('10'), ' × ', I('30'), ' = 300'] },
        { estado: { corte: 1 }, texto: 'El café nuevo tiene su propio costo: 5 kilos de S/ 42.', ecuacion: [O('5'), ' × ', I('42'), ' = 210'] },
        { estado: { corte: 2 }, texto: 'Al juntarlos se suman los soles y se suman los kilos. Los precios por kilo no se suman.', ecuacion: ['300 + 210 = 510', SEP, O('10'), ' + ', O('5'), ' = ', O('15')] },
        { estado: { corte: 3 }, texto: 'El precio medio reparte todo el costo entre todos los kilos. Sale S/ 34: más cerca de 30 que de 42, porque hay más kilos de S/ 30.', ecuacion: ['510 ÷ ', O('15'), ' = ', F('34')] },
      ],
    },
    regla: {
      texto: 'El precio medio de una mezcla, Pm, es lo que cuesta cada unidad de ella: el costo total entre la cantidad total. Cada ingrediente cuesta su cantidad (C₁, C₂) por su precio por unidad (P₁, P₂). Por eso el precio medio queda entre los precios de los ingredientes, y más cerca del que pone más cantidad.',
      ecuacion: [PM, ' = ', fr([C1, ' × ', P1, ' + ', C2, ' × ', P2], [C1, ' + ', C2]), SEP, fr([O('5'), ' × ', I('24'), ' + ', O('3'), ' × ', I('40')], [O('5'), ' + ', O('3')]), ' = 30'],
      condicion: 'los precios son por la misma unidad (todos por kilo o todos por litro) y nada se pierde al mezclar; si algo se pierde, el costo se reparte entre lo que queda.',
      voz: 'Soles entre kilos: ese es el precio medio.',
      dibujo: cafeFig(5, 3, { pm: 'S/ 30 el kilo' }),
    },
    // En el mundo (docs/teoria.md, 4k): la SBS publica cada día el «tipo de cambio promedio ponderado» del dólar. Sin los
    // números de la Predice. La metodología exacta no se leyó (10 dic): el texto explica qué es «ponderado», sin
    // atribuirle a la SBS más que el nombre y la publicación.
    mundo: {
      hecho: 'El precio del dólar es un promedio ponderado',
      parrafos: [
        'Cada día se cambian dólares en los bancos del Perú a precios un poco distintos. La Superintendencia de Banca, Seguros y AFP, la SBS, publica para ese día un solo precio de compra y uno de venta, y los llama «tipo de cambio promedio ponderado».',
        ['«Ponderado» quiere decir que no todos los precios pesan igual en ese promedio. Un precio pesa más cuando a ese precio se cambiaron más dólares, como el saco que pone más kilos en la mezcla.',
          { linea: ['precio medio = soles pagados en total ÷ dólares cambiados en total'] },
          'Por eso una sola operación grande mueve el promedio más que muchas operaciones chicas.'],
      ],
      pregunta: {
        texto: `Un día se cambian 1000 dólares a S/ 3,70 y ${f0(9000)} dólares a S/ 3,80. ¿Cuál es el precio medio del dólar ese día?`,
        opciones: [
          { id: 'c', texto: 'S/ 3,79', correcta: true },
          { id: 'prom', texto: 'S/ 3,75', error: 'AR15', siFuera: 'Sumar 3,70 + 3,80 y dividir entre 2 da 3,75: eso valdría con los mismos dólares a cada precio. A S/ 3,80 se cambiaron nueve veces más.' },
          { id: 'cruz', texto: 'S/ 3,71', error: 'MZ-CRUZ', siFuera: 'Cruzar los dólares con los precios da 3,71: los 1000 dólares a S/ 3,80 y los 9000 a S/ 3,70. Cada precio va con sus propios dólares, y el promedio se acerca al precio con más dólares.' },
        ],
        porque: `Por los ${f0(10000)} dólares se pagaron ${f0(37900)} soles en total. Al repartirlos sale S/ 3,79 por dólar: cerca de S/ 3,80, porque a ese precio se cambió casi todo.`,
      },
      fuente: 'SBS, portal de estadísticas: «Cotización de oferta y demanda, tipo de cambio promedio ponderado».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s);
        if (tipo === 1) {
          const q = caso3(r, ['granos', 'cafes']);
          return {
            _tipo: 'pm3', _q: q,
            enunciado: `${enun3(q)} ¿A cuánto sale el kilo de la mezcla?`,
            datos: [D_COSTO, D_PM, datoRazon(q)],
            pasos: [
              { tipo: 'pide', texto: 'Piden el precio medio: cuántos soles cuesta cada kilo de la mezcla.' },
              { tipo: 'datos', texto: `No dan los kilos, pero sí la razón. Se puede pensar en ${q.a[0]} kg, ${q.a[1]} kg y ${q.a[2]} kg: con otra cantidad en la misma proporción sale el mismo precio.` },
              { tipo: 'regla', texto: 'El precio medio es el costo total entre la cantidad total.', ecuacion: [PM, ' = ', fr('costo total', 'cantidad total')] },
              { tipo: 'cuentas', texto: `Se suma lo que cuesta cada parte y se reparte entre los ${q.T} kg.`, ecuacion: [fr([O(q.a[0]), ' × ', I(q.ps[0]), ' + ', O(q.a[1]), ' × ', I(q.ps[1]), ' + ', O(q.a[2]), ' × ', I(q.ps[2])], [O(q.a[0]), ' + ', O(q.a[1]), ' + ', O(q.a[2])]), ' = ', fr(f0(q.costo), O(q.T)), ' = ', F(solT(q.pm))] },
              { tipo: 'sentido', texto: `${sol(q.pm)} queda entre el precio más bajo, ${sol(Math.min(...q.ps))}, y el más alto, ${sol(Math.max(...q.ps))}. El promedio simple de los tres precios, ${sol(q.simple)}, no vale aquí: no hay la misma cantidad de cada uno.` },
            ],
            respuesta: [F(`${sol(q.pm)} el kilo`)],
          };
        }
        if (tipo === 2) {
          const q = casoPM(r, ['maiz', 'mani']);
          return {
            _tipo: 'falta', _q: q,
            enunciado: `${enunFalta(q)} ¿Cuánto cuesta el kilo de ${q.cx.b}?`,
            datos: [D_COSTO, D_PM],
            pasos: [
              { tipo: 'pide', texto: `Piden el precio por kilo de un ingrediente: ${elLa(q.cx.b)}.` },
              { tipo: 'datos', texto: `Se conocen los kilos de los dos, ${q.c1} kg y ${q.c2} kg, un precio y el precio medio, ${sol(q.pm)}.` },
              { tipo: 'regla', texto: 'Si el precio medio es el costo total entre la cantidad total, el costo total es el precio medio por la cantidad total.', ecuacion: ['costo total = ', PM, ' × (', C1, ' + ', C2, ')'] },
              { tipo: 'cuentas', texto: `Todo costó ${sol(q.pm * q.T)}. Se le resta lo que costó ${elLa(q.cx.a)} y lo que queda se reparte entre los ${q.c2} kg.`, ecuacion: [`${solT(q.pm)} × `, O(q.T), ` = ${f0(q.pm * q.T)}`, SEP, `${f0(q.pm * q.T)} − `, O(q.c1), ' × ', I(q.p1), ` = ${f0(q.c2 * q.p2)}`, SEP, `${f0(q.c2 * q.p2)} ÷ `, O(q.c2), ' = ', F(solT(q.p2))] },
              { tipo: 'sentido', texto: `Comprueba: con ${sol(q.p2)} el kilo, los dos sacos cuestan ${sol(q.costo)}, y entre ${q.T} kg sale ${sol(q.pm)}. El precio medio queda entre los dos precios, como debe ser.` },
            ],
            respuesta: [F(`${sol(q.p2)} el kilo`)],
          };
        }
        const q = casoPM(r, ['maiz', 'mani']);
        const cerca = q.c1 > q.c2 ? q.p1 : q.p2;
        return {
          _tipo: 'pm2', _q: q,
          enunciado: `${enunPM(q)} ¿A cuánto le sale el kilo de la mezcla?`,
          datos: [D_COSTO, D_PM],
          pasos: [
            { tipo: 'pide', texto: 'Piden el precio medio: cuántos soles cuesta cada kilo de la mezcla.' },
            { tipo: 'datos', texto: ['Cada ingrediente da su cantidad y su precio: ', O(kg(q.c1)), ' a ', I(sol(q.p1)), ' y ', O(kg(q.c2)), ' a ', I(sol(q.p2)), '.'] },
            { tipo: 'regla', texto: 'El precio medio es el costo total entre la cantidad total. Se suman los soles y se suman los kilos.', ecuacion: [PM, ' = ', fr([C1, ' × ', P1, ' + ', C2, ' × ', P2], [C1, ' + ', C2])] },
            { tipo: 'cuentas', texto: `Los dos sacos cuestan ${sol(q.c1 * q.p1)} y ${sol(q.c2 * q.p2)}: en total, ${sol(q.costo)} por ${q.T} kg.`, ecuacion: [fr([O(q.c1), ' × ', I(q.p1), ' + ', O(q.c2), ' × ', I(q.p2)], [O(q.c1), ' + ', O(q.c2)]), ' = ', fr(f0(q.costo), O(q.T)), ' = ', F(solT(q.pm))] },
            { tipo: 'sentido', texto: `${sol(q.pm)} queda entre ${sol(q.p1)} y ${sol(q.p2)}, y más cerca de ${sol(cerca)}: es el precio del ingrediente que pone más kilos.` },
          ],
          respuesta: [F(`${sol(q.pm)} el kilo`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla): 0 precio medio de dos ingredientes · 1 tres ingredientes en una razón · 2 el precio
    // de un ingrediente desde el precio medio (nivel examen). Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿cuánto costó todo?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s);
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => caso3(r, ['frutos', 'cereales']), opciones3);
          return { _tipo: 'pm3', _q: q, pregunta: `${enun3(q)} ¿A cuánto sale el kilo de la mezcla?`, datos: [D_COSTO, D_PM, datoRazon(q)], opciones: ops,
            solucion: { texto: `Con ${q.a[0]} kg, ${q.a[1]} kg y ${q.a[2]} kg, que están en esa razón, se suma lo que cuesta cada parte y se reparte entre los ${q.T} kg.`, ecuacion: [fr([O(q.a[0]), ' × ', I(q.ps[0]), ' + ', O(q.a[1]), ' × ', I(q.ps[1]), ' + ', O(q.a[2]), ' × ', I(q.ps[2])], [O(q.T)]), ' = ', fr(f0(q.costo), O(q.T)), ' = ', F(sol(q.pm))] } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoPM(r, ['quinua', 'arroz', 'harina', 'avena']), opcionesFalta);
          return { _tipo: 'falta', _q: q, pregunta: `${enunFalta(q)} ¿Cuánto cuesta el kilo de ${q.cx.b}?`, datos: [D_COSTO, D_PM], opciones: ops,
            solucion: { texto: `Todo costó ${sol(q.pm)} por cada uno de los ${q.T} kg. Se resta lo que costó ${elLa(q.cx.a)} y el resto se reparte entre los ${q.c2} kg.`, ecuacion: [`${solT(q.pm)} × `, O(q.T), ` = ${f0(q.pm * q.T)}`, SEP, `${f0(q.pm * q.T)} − `, O(q.c1), ' × ', I(q.p1), ` = ${f0(q.c2 * q.p2)}`, SEP, `${f0(q.c2 * q.p2)} ÷ `, O(q.c2), ' = ', F(sol(q.p2))] } };
        }
        const { c: q, ops } = conOpciones(() => casoPM(r, ['quinua', 'arroz', 'harina', 'avena']), opcionesPM);
        return { _tipo: 'pm2', _q: q, pregunta: `${enunPM(q)} ¿A cuánto le sale el kilo de la mezcla?`, datos: [D_COSTO, D_PM], opciones: ops,
          solucion: { texto: `Se suman los soles de los dos sacos y se reparten entre los ${q.T} kg de la mezcla.`, ecuacion: [fr([O(q.c1), ' × ', I(q.p1), ' + ', O(q.c2), ' × ', I(q.p2)], [O(q.c1), ' + ', O(q.c2)]), ' = ', fr(f0(q.costo), O(q.T)), ' = ', F(sol(q.pm))] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «El precio medio» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → S/ 10 · 2 → S/ 120 · 3 → S/ 12 · 4 → S/ 6 · 5 → S/ 11 · 6 → S/ 8,80 · 7 → S/ 4,50 · 8 → S/ 2,20 · 9 → S/ 10 ·
  // 10 → S/ 12 · 11 → S/ 20 (C) · 12 → S/ 33 (A) · 13 → S/ 11 (E) · 14 → S/ 1520 (B) · 15 → S/ 11 (D).
  comprobar('ejemplos de la idea 1', [[(6 * 8 + 4 * 13) / 10, 10], [12 * 5 + 8 * 7.5, 120], [(5 * 9 + 5 * 15) / 10, 12], [150 / 25, 6], [(18 * 10 + 2 * 20) / 20, 11],
    [(4 * 6 + 4 * 10 + 2 * 12) / 10, 8.8], [(3 * 4 + 1 * 6) / 4, 4.5], [(30 * 2 + 20 * 2.5) / 50, 2.2], [(20 * 9 + 10 * 12) / 30, 10], [(30 * 10 + 20 * 15) / 50, 12],
    [(17 * 20 - 12 * 15) / 8, 20], [(2 * 20 + 3 * 30 + 5 * 40) / 10, 33], [(4 * 10 + 6 * 15 + 5 * 7) / 15, 11], [40 * (3 * 30 + 2 * 50) / 5, 1520], [3 * 7 - 4 - 6, 11]]);
  const EJEMPLOS_PM = [
    ejemplo({ nivel: 1, titulo: 'Dos sacos de quinua', caso: 'pm|6|8|4|13',
      enunciado: 'Se mezclan 6 kg de quinua de S/ 8 el kilo con 4 kg de quinua de S/ 13 el kilo. ¿A cuánto sale el kilo de la mezcla?',
      datos: [D_COSTO, D_PM],
      figura: sacos([it('saco', 'Blanca', [D('6 kg'), V('S/ 8 el kilo')]), it('saco', 'Roja', [D('4 kg'), V('S/ 13 el kilo')], { tam: 0.8 }), it('saco', 'Mezcla', ['10 kg', '? el kilo'])], ['+', '=']),
      solucion: [{ texto: 'Se suman los soles de los dos sacos y se reparten entre los 10 kg.', ecuacion: [fr([O('6'), ' × ', I('8'), ' + ', O('4'), ' × ', I('13')], [O('6'), ' + ', O('4')]), ' = ', fr('100', O('10')), ' = ', F('10')] }],
      respuesta: [F('S/ 10 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que costó todo', caso: 'costo|12|5|8|7.5',
      enunciado: 'Un comerciante junta 12 kg de lentejas de S/ 5 el kilo con 8 kg de lentejas de S/ 7,50 el kilo. ¿Cuánto le costó toda la mezcla?',
      datos: [D_COSTO],
      solucion: [{ texto: 'Cada saco cuesta sus kilos por su precio, y los soles de los dos sacos se suman.', ecuacion: [O('12'), ' × ', I('5'), ' + ', O('8'), ' × ', I('7,50'), ' = 60 + 60 = ', F('120')] }],
      respuesta: [F('S/ 120')] }),
    ejemplo({ nivel: 1, titulo: 'Los mismos kilos', caso: 'pm|5|9|5|15',
      enunciado: 'Se mezclan 5 kg de maní de S/ 9 el kilo con 5 kg de maní de S/ 15 el kilo. ¿A cuánto sale el kilo de la mezcla?',
      datos: [D_COSTO, D_PM],
      solucion: [{ texto: 'Con los mismos kilos de cada uno, el precio medio cae justo al medio de los dos precios.', ecuacion: [fr([O('5'), ' × ', I('9'), ' + ', O('5'), ' × ', I('15')], [O('5'), ' + ', O('5')]), ' = ', fr('120', O('10')), ' = ', F('12')] }],
      respuesta: [F('S/ 12 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'Desde el costo total', caso: 'total|150|25',
      enunciado: 'Una mezcla de 25 kg de arroz costó S/ 150 en total. ¿Cuál es su precio medio?',
      datos: [D_PM],
      solucion: [{ texto: 'El precio medio reparte el costo total entre todos los kilos.', ecuacion: ['150 ÷ ', O('25'), ' = ', F('6')] }],
      respuesta: [F('S/ 6 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'Casi todo del barato', caso: 'pm|18|10|2|20',
      enunciado: 'Se mezclan 18 kg de avena de S/ 10 el kilo con solo 2 kg de avena de S/ 20 el kilo. ¿A cuánto sale el kilo de la mezcla?',
      datos: [D_COSTO, D_PM],
      figura: sacos([it('saco', 'De S/ 10', [D('18 kg')]), it('saco', 'De S/ 20', [D('2 kg')], { tam: 0.62 }), it('saco', 'Mezcla', ['20 kg', '? el kilo'])], ['+', '=']),
      solucion: [{ texto: 'El costo total entre los 20 kg. Sale muy cerca de S/ 10, porque casi todos los kilos son de ese precio.', ecuacion: [fr([O('18'), ' × ', I('10'), ' + ', O('2'), ' × ', I('20')], [O('18'), ' + ', O('2')]), ' = ', fr('220', O('20')), ' = ', F('11')] }],
      respuesta: [F('S/ 11 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Tres ingredientes', caso: 'pm3|4|6|4|10|2|12',
      enunciado: 'Para un desayuno se mezclan 4 kg de avena de S/ 6 el kilo, 4 kg de quinua de S/ 10 y 2 kg de kiwicha de S/ 12. ¿A cuánto sale el kilo?',
      datos: [D_COSTO, D_PM],
      solucion: [{ texto: 'Con tres ingredientes va igual: se suma el costo de cada uno.', ecuacion: [O('4'), ' × ', I('6'), ' + ', O('4'), ' × ', I('10'), ' + ', O('2'), ' × ', I('12'), ' = 88'] },
        { texto: 'Ese costo se reparte entre los 10 kg de la mezcla.', ecuacion: ['88 ÷ ', O('10'), ' = ', F('8,80')] }],
      respuesta: [F('S/ 8,80 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'En razón de 3 a 1', caso: 'r2|3|1|4|6',
      enunciado: 'Un mayorista mezcla arroz de S/ 4 el kilo y arroz de S/ 6 el kilo en la razón 3 : 1. ¿A cuánto sale el kilo de la mezcla?',
      datos: [D_COSTO, D_PM, 'Razón 3 : 1: por cada 3 kg del primero va 1 kg del segundo.'],
      solucion: [{ texto: 'No dan los kilos, pero la razón basta: se piensa en 3 kg del primero y 1 kg del segundo.', ecuacion: [O('3'), ' × ', I('4'), ' + ', O('1'), ' × ', I('6'), ' = 18'] },
        { texto: 'Esos S/ 18 se reparten entre los 4 kg.', ecuacion: ['18 ÷ ', O('4'), ' = ', F('4,50')] }],
      respuesta: [F('S/ 4,50 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Leche de dos establos', caso: 'pm|30|2|20|2.5',
      enunciado: 'Una quesería de Azángaro recibe 30 L de leche a S/ 2 el litro y 20 L a S/ 2,50 el litro, y los junta. ¿A cuánto le sale el litro?',
      datos: [D_COSTO, D_PM],
      figura: sacos([it('jarra', 'Establo 1', [D('30 L'), V('S/ 2 el litro')]), it('jarra', 'Establo 2', [D('20 L'), V('S/ 2,50 el litro')], { tam: 0.8 }), it('olla', 'Juntos', ['50 L', '? el litro'])], ['+', '=']),
      solucion: [{ texto: 'Con litros va igual que con kilos: primero, el costo de toda la leche.', ecuacion: [O('30'), ' × ', I('2'), ' + ', O('20'), ' × ', I('2,50'), ' = 110'] },
        { texto: 'Después se reparte entre los 50 L.', ecuacion: ['110 ÷ ', O('50'), ' = ', F('2,20')] }],
      respuesta: [F('S/ 2,20 el litro')] }),
    ejemplo({ nivel: 2, titulo: 'Mezcla de una mezcla', caso: 'pm|20|9|10|12',
      enunciado: 'Una tienda tiene 20 kg de una mezcla de quinua que le sale a S/ 9 el kilo. Le agrega 10 kg de quinua de S/ 12. ¿A cuánto sale ahora el kilo?',
      datos: [D_COSTO, D_PM],
      solucion: [{ texto: 'La mezcla que ya había entra como un ingrediente: 20 kg a S/ 9.', ecuacion: [O('20'), ' × ', I('9'), ' + ', O('10'), ' × ', I('12'), ' = 300'] },
        { texto: 'Ahora son 30 kg.', ecuacion: ['300 ÷ ', O('30'), ' = ', F('10')] }],
      respuesta: [F('S/ 10 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Diez veces más de cada uno', caso: 'pm|30|10|20|15',
      enunciado: 'Con 3 kg de pasas de S/ 10 y 2 kg de pasas de S/ 15, la mezcla sale a S/ 12 el kilo. ¿A cuánto sale con 30 kg y 20 kg de las mismas pasas?',
      datos: [D_COSTO, D_PM],
      solucion: [{ texto: 'Se calcula igual, con las cantidades nuevas.', ecuacion: [O('30'), ' × ', I('10'), ' + ', O('20'), ' × ', I('15'), ' = 600'] },
        { texto: 'Sale el mismo precio: el costo y los kilos crecieron diez veces los dos. El precio medio depende de la proporción, no del tamaño.', ecuacion: ['600 ÷ ', O('50'), ' = ', F('12')] }],
      respuesta: [F('S/ 12 el kilo')] }),
    ejemplo({ nivel: 3, titulo: 'El precio que falta', caso: 'pm|12|15|8|20',
      enunciado: 'Se mezclan 12 kg de cacao de S/ 15 el kilo con 8 kg de otro cacao. La mezcla sale a S/ 17 el kilo. ¿Cuánto cuesta el kilo del segundo cacao?',
      datos: [D_COSTO, D_PM],
      alternativas: ['S/ 19', 'S/ 8', 'S/ 20', 'S/ 42,50', 'S/ 160'], correcta: 'S/ 20',
      errores: { 'S/ 19': 2 * 17 - 15, 'S/ 8': (17 * 20 - 12 * 15) / 20, 'S/ 42,50': 17 * 20 / 8, 'S/ 160': 17 * 20 - 12 * 15 },
      solucion: [{ texto: 'Los 20 kg de mezcla costaron 17 soles cada uno. De ese total se quita lo que costó el primer cacao.', ecuacion: ['17 × ', O('20'), ' = 340', SEP, '340 − ', O('12'), ' × ', I('15'), ' = 160'] },
        { texto: 'Esos S/ 160 son de los 8 kg del segundo cacao.', ecuacion: ['160 ÷ ', O('8'), ' = ', F('20')] }],
      explica: '**A** pone S/ 17 justo al medio de los dos precios: 2 × 17 − 15 = 19; **B** reparte los S/ 160 entre los 20 kg: da 8; **D** no resta el primer cacao: 340 ÷ 8 = 42,50, y **E** da el costo de los 8 kg, sin dividir.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 20')] }),
    ejemplo({ nivel: 3, titulo: 'Tres cafés en razón', caso: 'r3|2-3-5|20-30-40',
      enunciado: 'Una tostaduría mezcla tres cafés de S/ 20, S/ 30 y S/ 40 el kilo en la razón 2 : 3 : 5, en ese orden. ¿A cuánto le sale el kilo de la mezcla?',
      datos: [D_COSTO, D_PM, 'Razón 2 : 3 : 5: van 2 kg, 3 kg y 5 kg, o cantidades en esa proporción.'],
      alternativas: ['S/ 33', 'S/ 30', 'S/ 90', 'S/ 110', 'S/ 40'], correcta: 'S/ 33',
      errores: { 'S/ 30': (20 + 30 + 40) / 3, 'S/ 90': 20 + 30 + 40, 'S/ 110': 330 / 3, 'S/ 40': 40 },
      solucion: [{ texto: 'Con 2 kg, 3 kg y 5 kg, el costo de las tres partes se suma.', ecuacion: [O('2'), ' × ', I('20'), ' + ', O('3'), ' × ', I('30'), ' + ', O('5'), ' × ', I('40'), ' = 330'] },
        { texto: 'Se reparte entre los 10 kg.', ecuacion: ['330 ÷ ', O('10'), ' = ', F('33')] }],
      explica: '**B** promedia los tres precios sin mirar la razón: 90 ÷ 3 = 30; **C** suma los precios: 90; **D** divide los S/ 330 entre los 3 cafés y no entre los 10 kg: 110, y **E** toma solo el precio del café que más pone.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 33')] }),
    ejemplo({ nivel: 3, titulo: 'Mezclar y volver a mezclar', caso: 'doble|4|10|6|15|5|7',
      enunciado: 'Se mezclan 4 kg de trigo de S/ 10 el kilo con 6 kg de S/ 15. A esa mezcla se le agregan 5 kg de trigo de S/ 7. ¿A cuánto sale el kilo al final?',
      datos: [D_COSTO, D_PM],
      alternativas: ['S/ 10', 'S/ 10,67', 'S/ 32', 'S/ 13', 'S/ 11'], correcta: 'S/ 11',
      errores: { 'S/ 10': (13 + 7) / 2, 'S/ 10,67': (10 + 15 + 7) / 3, 'S/ 32': 10 + 15 + 7, 'S/ 13': (4 * 10 + 6 * 15) / 10 },
      solucion: [{ texto: 'Al final hay tres ingredientes en el mismo saco. Se suma el costo de los tres.', ecuacion: [O('4'), ' × ', I('10'), ' + ', O('6'), ' × ', I('15'), ' + ', O('5'), ' × ', I('7'), ' = 165'] },
        { texto: 'Y se reparte entre los 15 kg.', ecuacion: ['165 ÷ ', O('15'), ' = ', F('11')] }],
      explica: '**A** promedia la primera mezcla, de S/ 13, con el trigo de S/ 7: (13 + 7) ÷ 2 = 10; **B** promedia los tres precios: 32 ÷ 3 ≈ 10,67; **C** los suma: 32, y **D** da la primera mezcla y olvida los 5 kg.',
      respuesta: [{ negrita: 'E' }, ', ', F('S/ 11')] }),
    ejemplo({ nivel: 3, titulo: 'El costo de un pedido', caso: 'pedido|3|2|30|50|40',
      enunciado: 'Una tostaduría mezcla café de S/ 30 y café de S/ 50 el kilo en la razón 3 : 2. ¿Cuánto le cuestan 40 kg de esa mezcla?',
      datos: [D_COSTO, D_PM, 'Razón 3 : 2: por cada 3 kg del primero van 2 kg del segundo.'],
      alternativas: ['S/ 1600', 'S/ 1520', 'S/ 3200', 'S/ 38', 'S/ 1680'], correcta: 'S/ 1520',
      errores: { 'S/ 1600': 40 * (30 + 50) / 2, 'S/ 3200': 40 * (30 + 50), 'S/ 38': (3 * 30 + 2 * 50) / 5, 'S/ 1680': 40 * (2 * 30 + 3 * 50) / 5 },
      solucion: [{ texto: 'Primero, el precio medio, con 3 kg y 2 kg.', ecuacion: [fr([O('3'), ' × ', I('30'), ' + ', O('2'), ' × ', I('50')], [O('3'), ' + ', O('2')]), ' = ', fr('190', O('5')), ' = 38'] },
        { texto: 'Cada uno de los 40 kg cuesta eso.', ecuacion: [O('40'), ' × 38 = ', F('1520')] }],
      explica: '**A** usa el promedio simple, S/ 40: 40 × 40 = 1600; **C** suma los precios: 40 × 80 = 3200; **D** da el precio de un kilo, y **E** pone la razón al revés, 2 kg de S/ 30 y 3 kg de S/ 50: sale a S/ 42 y 40 × 42 = 1680.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 1520')] }),
    ejemplo({ nivel: 3, titulo: 'Tres harinas, partes iguales', caso: 'igual3|4|6|7',
      enunciado: 'Se mezclan cantidades iguales de tres harinas. Dos cuestan S/ 4 y S/ 6 el kilo, y la mezcla sale a S/ 7 el kilo. ¿Cuánto cuesta el kilo de la tercera?',
      datos: [D_COSTO, D_PM],
      alternativas: ['S/ 9', 'S/ 7', 'S/ 21', 'S/ 11', 'S/ 17'], correcta: 'S/ 11',
      errores: { 'S/ 9': 2 * 7 - (4 + 6) / 2, 'S/ 7': 7, 'S/ 21': 3 * 7, 'S/ 17': 7 + 4 + 6 },
      solucion: [{ texto: 'Con 1 kg de cada una, los 3 kg de mezcla cuestan 3 veces S/ 7.', ecuacion: ['3 × 7 = 21'] },
        { texto: 'A ese costo se le quitan los dos kilos que se conocen.', ecuacion: ['21 − ', I('4'), ' − ', I('6'), ' = ', F('11')] }],
      explica: '**A** junta las dos harinas en una de S/ 5 y pone S/ 7 al medio: 2 × 7 − 5 = 9, pero esas dos pesan el doble; **B** repite el precio medio; **C** da el costo de los 3 kg, y **E** suma: 7 + 4 + 6 = 17.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 11')] }),
  ];
  precioMedio.ejemplos = EJEMPLOS_PM;
  juntar('precio-medio', EJEMPLOS_PM, ['pm|5|24|3|40', 'pm|10|30|5|42']);

  // ====================================================================================================================
  // ---------- Idea 2: concentración de una mezcla ----------
  // Objeto de la primera pantalla: la jarra de refresco de maracuyá, con su zumo y su agua, y la tira que cuenta cuánto
  // es zumo. Cambia: los litros de zumo y de agua. · Permanece: la jarra. · Progresa: la lectura (zumo en el total → %).
  // · Se reserva: quitar agua (Predice: el almíbar que hierve). · Debe verse: el agua no quita zumo; cambia el total.
  const D_CONC = 'Concentración (%) = parte pura ÷ total de la mezcla × 100.';
  const D_PURO = 'Parte pura = concentración ÷ 100 × total de la mezcla.';
  const D_AGUA = 'El agua no trae parte pura: está al 0 %.';
  const D_100 = 'La parte pura sola está al 100 %.';
  const D_EVAP = 'Al hervir se evapora agua; lo disuelto se queda en la olla.';
  // Las tres jarras son del mismo tamaño (caben 16 L) y el líquido sube con los litros: el agua con 0 L va vacía.
  const jarraFig = (z, a) => fig({ escenas: [fila([it('jarra', 'Zumo', [lt(z)], { nivel: z / 16, tono: 0.5 }), it('jarra', 'Agua', [lt(a)], { nivel: a / 16, tono: 0.06 }), it('jarra', 'Refresco', [D(lt(z + a)), V(pct(z / (z + a) * 100))], { nivel: (z + a) / 16, tono: 0.06 + 0.44 * z / (z + a) })], ['+', '=']),
    { escena: 'tiras', max: 16, tiras: [{ rotulo: 'Litros de zumo dentro del refresco', total: z + a, puro: z, texto: `${f0(z)} de ${f0(z + a)}` }] }] });
  const CTX_C = {
    refresco: { que: 'refresco de maracuyá', puro: 'zumo', u: 'L' },
    nectar: { que: 'néctar de durazno', puro: 'pulpa', u: 'L', fem: true },
    limonada: { que: 'limonada', puro: 'zumo de limón', u: 'L' },
    naranjada: { que: 'naranjada', puro: 'zumo de naranja', u: 'L' },
    almibar: { que: 'almíbar', puro: 'azúcar', u: 'kg' },
    salmuera: { que: 'salmuera', puro: 'sal', u: 'kg', fem: true },
    jarabe: { que: 'jarabe de caña', puro: 'azúcar', u: 'kg' },
  };
  const uu = u => ({ L: 'litros', kg: 'kilos', g: 'gramos' }[u]);
  const delP = cx => (cx.fem ? 'de la ' : 'del ') + cx.puro, loP = cx => (cx.fem ? 'la' : 'lo');
  const TOT = [6, 8, 10, 12, 15, 16, 20, 24, 30, 40, 50];
  function casoAgua(r, ids, idea = 'concentracion') {
    for (let i = 0; i < 800; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], T0 = r.elegir(TOT), p0 = r.elegir([20, 25, 30, 40, 50, 60, 75, 80]), w = r.elegir([2, 4, 5, 6, 8, 10, 12, 15, 20]);
      const puro = T0 * p0 / 100, T1 = T0 + w, p1 = puro / T1 * 100;
      if (!entero(p1) || !exacto(puro, 1) || w === T0 || usado(idea, `ag|${T0}|${p0}|${w}`)) continue;
      return { modo: 'agua', id, cx, T0, p0, w, puro, T1, p1 };
    }
    throw new Error('casoAgua');
  }
  function casoEvap(r, ids, idea = 'concentracion') {
    for (let i = 0; i < 800; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], T0 = r.elegir(TOT.filter(z => z >= 10)), p0 = r.elegir([5, 8, 10, 12, 15, 16, 20, 24, 30]), T1 = r.elegir(TOT);
      const puro = T0 * p0 / 100, p1 = puro / T1 * 100;
      if (T1 >= T0 || !entero(p1) || p1 > 60 || !exacto(puro, 1) || usado(idea, `ev|${T0}|${p0}|${T1}`)) continue;
      return { modo: 'evap', id, cx, T0, p0, w: T0 - T1, puro, T1, p1 };
    }
    throw new Error('casoEvap');
  }
  const enunAgua = q => (q.modo === 'evap'
    ? `Una olla con ${q.T0} kg de ${q.cx.que} al ${pct(q.p0)} de ${q.cx.puro} hierve hasta que quedan ${q.T1} kg; solo se evapora agua.`
    : `A ${q.T0} ${q.cx.u} de ${q.cx.que} al ${pct(q.p0)} de ${q.cx.puro} se le agregan ${q.w} ${q.cx.u} de agua.`);
  function opcionesAgua(q) {
    const u = q.cx.u, perd = q.w / q.T0 * 100;
    const igual = { id: 'igual', valor: q.p0, error: 'MZ-IGUAL', siFuera: v => `La parte pura no cambia, es cierto: siguen los mismos ${f2(q.puro)} ${u} de ${q.cx.puro}. Pero ahora están en ${q.T1} ${u}, y la concentración compara con el total: ya no es ${v}.` };
    if (q.modo === 'evap') return opciones(q.p1, [
      igual,
      { id: 'prop', valor: q.p0 * q.T1 / q.T0, error: 'MZ-PROP', siFuera: v => `El peso sí bajó de ${q.T0} kg a ${q.T1} kg, pero bajar igual la concentración da ${v}: así ${q.cx.puro === 'sal' ? 'la sal se habría ido' : 'el azúcar se habría ido'} con el vapor. Se fue solo agua.` },
      { id: 'suma', valor: q.p0 + perd, error: 'MZ-SUMA', siFuera: v => `Se perdió el ${pct(perd)} del peso, bien calculado, pero sumarlo al ${pct(q.p0)} da ${v}: son porcentajes de cosas distintas y no se suman.` },
      { id: 'resta', valor: q.p0 + q.w, error: 'MZ-RESTA', siFuera: v => `La concentración sí sube, pero sumar los ${q.w} kg que se fueron al ${pct(q.p0)} da ${v}: kilos y porcentajes no se suman.` },
    ], pct, 4, { max: 100 });
    return opciones(q.p1, [
      { id: 'prop', valor: q.p0 * (1 - q.w / q.T0), error: 'MZ-PROP', siFuera: v => `El agua sí baja la concentración, pero quitarle al ${pct(q.p0)} la fracción ${q.w}/${q.T0} da ${v}: eso compara el agua con el total de antes. La parte pura se reparte en el total nuevo, ${q.T1} ${u}.` },
      { id: 'prom', valor: q.p0 / 2, error: 'AR15', siFuera: v => `El agua está al 0 %, bien visto, pero promediar ${pct(q.p0)} con 0 % da ${v}: eso vale solo con tanta agua como mezcla. Aquí son ${q.w} ${u} y ${q.T0} ${u}.` },
      igual,
      { id: 'resta', valor: q.p0 - q.w, error: 'MZ-RESTA', siFuera: v => `La concentración sí baja, pero restar los ${q.w} ${u} de agua al ${pct(q.p0)} da ${v}: ${uu(u)} y porcentajes no se restan.` },
    ], pct, 4, { max: 100 });
  }
  const solAgua = q => ({ texto: `La parte pura son ${f2(q.puro)} ${q.cx.u} de ${q.cx.puro} y no cambia. El total pasa a ${q.T1} ${q.cx.u}: con ese total se compara.`,
    ecuacion: [I(f2(q.p0 / 100)), ' × ', O(q.T0), ` = ${f2(q.puro)}`, SEP, `${f2(q.puro)} ÷ `, O(q.T1), ' × 100 = ', F(pct(q.p1))] });
  // Juntar dos mezclas del mismo producto.
  function casoJ(r, ids, idea = 'concentracion') {
    for (let i = 0; i < 800; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], T1 = r.elegir(TOT), T2 = r.elegir(TOT), p1 = r.elegir([10, 15, 20, 25, 30, 40]), p2 = r.elegir([30, 40, 50, 60, 70, 80]);
      const a1 = T1 * p1 / 100, a2 = T2 * p2 / 100, T = T1 + T2, pm = (a1 + a2) / T * 100;
      if (T1 === T2 || p2 <= p1 || !entero(pm) || !exacto(a1, 1) || !exacto(a2, 1) || usado(idea, `j|${T1}|${p1}|${T2}|${p2}`)) continue;
      return { id, cx, T1, T2, p1, p2, a1, a2, T, pm };
    }
    throw new Error('casoJ');
  }
  const enunJ = q => `Se juntan ${q.T1} ${q.cx.u} de ${q.cx.que} al ${pct(q.p1)} de ${q.cx.puro} con ${q.T2} ${q.cx.u} de ${q.cx.que} al ${pct(q.p2)}.`;
  function opcionesJ(q) {
    const u = q.cx.u;
    return opciones(q.pm, [
      { id: 'prom', valor: (q.p1 + q.p2) / 2, error: 'AR15', siFuera: v => `Sumar los dos porcentajes y dividir entre 2 da ${v}: eso vale solo con la misma cantidad de cada mezcla. Aquí hay ${q.T1} ${u} de una y ${q.T2} ${u} de la otra.` },
      { id: 'cruz', valor: (q.T1 * q.p2 + q.T2 * q.p1) / q.T, error: 'MZ-CRUZ', siFuera: v => `Hallar la parte pura de cada una y repartir entre ${q.T} ${u} está bien, pero con los porcentajes cruzados da ${v}: cada porcentaje va con su propia cantidad.` },
      { id: 'suma', valor: q.p1 + q.p2, error: 'MZ-SUMA', siFuera: v => `Las partes puras sí se suman, pero sumar los porcentajes da ${v}: más concentrada que la más concentrada de las dos. Juntar no concentra.` },
      { id: 'uno', valor: q.T1 > q.T2 ? q.p1 : q.p2, error: 'MZ-UNO', siFuera: v => `La mezcla con más cantidad sí pesa más, pero ${v} es su concentración sola: la otra también entra y la corre hacia la suya.` },
    ], pct, 4, { max: 100 });
  }
  const solJ = q => ({ texto: `Se suman las partes puras, ${f2(q.a1)} ${q.cx.u} y ${f2(q.a2)} ${q.cx.u} de ${q.cx.puro}, y se suman los totales. Los porcentajes no se suman.`,
    ecuacion: [fr([`${f2(q.a1)} + ${f2(q.a2)}`], [O(q.T1), ' + ', O(q.T2)]), ' × 100 = ', fr(f2(q.a1 + q.a2), O(q.T)), ' × 100 = ', F(pct(q.pm))] });
  // Llegar a una meta agregando agua (baja) o parte pura (sube).
  function casoMeta(r, ids, idea = 'concentracion') {
    for (let i = 0; i < 1200; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], T0 = r.elegir(TOT), p0 = r.elegir([10, 20, 25, 30, 40, 50, 60, 75, 80]), pf = r.elegir([10, 15, 20, 25, 30, 40, 45, 50, 60, 70]), modo = r() < 0.5 ? 'agua' : 'puro';
      const puro = T0 * p0 / 100, x = modo === 'agua' ? T0 * p0 / pf - T0 : T0 * (pf - p0) / (100 - pf);
      if (pf === p0 || (modo === 'agua') !== (pf < p0) || !entero(x) || x <= 0 || x > 60 || !exacto(puro, 1) || usado(idea, `m|${modo}|${T0}|${p0}|${pf}`)) continue;
      return { modo, id, cx, T0, p0, pf, puro, x, Tf: T0 + x };
    }
    throw new Error('casoMeta');
  }
  const enunMeta = q => `Hay ${q.T0} ${q.cx.u} de ${q.cx.que} al ${pct(q.p0)} de ${q.cx.puro}. ¿Cuántos ${uu(q.cx.u)} de ${q.modo === 'agua' ? 'agua' : q.cx.puro} hay que agregarle para que quede al ${pct(q.pf)}?`;
  function opcionesMeta(q) {
    const u = q.cx.u, fmt = un(u), d = Math.abs(q.p0 - q.pf);
    if (q.modo === 'agua') return opciones(q.x, [
      { id: 'dif', valor: q.T0 * d / 100, error: 'MZ-DIF', siFuera: v => `La concentración baja ${d} puntos, bien, pero tomar el ${pct(d)} de ${q.T0} ${u} da ${v}: esa cuenta no mira que el total crece al echar agua.` },
      { id: 'final', valor: q.Tf, error: 'AT-CUAL', siFuera: v => `El total que debe quedar, ${v}, está bien hallado. Piden solo el agua que se agrega: falta restar los ${q.T0} ${u} que ya había.` },
      { id: 'puro', valor: q.puro, error: 'AT-CUAL', siFuera: v => `${v} es la parte pura, bien calculada, y no cambia. Piden el agua: busca el total en que esa parte pura es el ${pct(q.pf)}.` },
      { id: 'prop', valor: q.T0 * q.pf / q.p0, error: 'MZ-PROP', siFuera: v => `Comparar ${pct(q.pf)} con ${pct(q.p0)} está bien, pero ${q.T0} × ${q.pf}/${q.p0} da ${v}: eso achica el total, y al echar agua el total crece.` },
    ], fmt);
    return opciones(q.x, [
      { id: 'dif', valor: q.T0 * d / 100, error: 'MZ-DIF', siFuera: v => `Faltan ${d} puntos, bien, pero el ${pct(d)} de ${q.T0} ${u} da ${v}: al agregar ${q.cx.puro} también crece el total, y hace falta más.` },
      { id: 'final', valor: q.Tf, error: 'AT-CUAL', siFuera: v => `El total que queda al final, ${v}, está bien hallado. Piden solo lo que se agrega: falta restar los ${q.T0} ${u} que ya había.` },
      { id: 'meta', valor: q.pf * q.T0 / 100, error: 'AT-CUAL', siFuera: v => `${v} sería toda la parte pura al ${pct(q.pf)} si el total siguiera en ${q.T0} ${u}. Pero el total crece con lo que agregas, y ya había ${f2(q.puro)} ${u}.` },
      { id: 'inv', valor: q.T0 * d / q.pf, error: 'MZ-BASE', siFuera: v => `Usar los ${d} puntos que faltan está bien, pero dividir entre ${q.pf} da ${v}: se divide entre lo que le falta a la meta para ser pura, ${100 - q.pf}.` },
    ], fmt);
  }
  const ecMeta = q => (q.modo === 'agua'
    ? [I(f2(q.p0 / 100)), ' × ', O(q.T0), ` = ${f2(q.puro)}`, SEP, `${f2(q.puro)} ÷ `, I(f2(q.pf / 100)), ` = ${f0(q.Tf)}`, SEP, `${f0(q.Tf)} − `, O(q.T0), ' = ', F(un(q.cx.u)(q.x))]
    : [`${f2(q.puro)} + x = `, I(f2(q.pf / 100)), ' × (', O(q.T0), ' + x)', SEP, `${f2(1 - q.pf / 100)} × x = ${f2(q.pf / 100 * q.T0 - q.puro)}`, SEP, 'x = ', F(un(q.cx.u)(q.x))]);
  const solMeta = q => ({ texto: q.modo === 'agua'
    ? `La parte pura, ${f2(q.puro)} ${q.cx.u}, no cambia. Debe ser el ${pct(q.pf)} del total nuevo: ese total menos lo que había es el agua.`
    : `Si se agregan x ${uu(q.cx.u)} de ${q.cx.puro}, crecen la parte pura y el total. La parte pura nueva debe ser el ${pct(q.pf)} del total nuevo.`, ecuacion: ecMeta(q) });

  const concentracion = {
    id: 'concentracion',
    titulo: 'Concentración de una mezcla',
    pregunta: '¿Qué cambia cuando le echas agua a un refresco?',
    temas: ['Concentración de una mezcla'],
    pieza: PZ,
    aprendizaje: 'La concentración es la parte pura entre el total. Al agregar o quitar agua, la parte pura no cambia; cambia el total.',
    actividad: 'Echar zumo y agua en una jarra y ver qué porcentaje del refresco es zumo.',
    // Lee: parte pura, total y concentración; la tira como cuenta. No dice qué pasa al quitar agua (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La parte pura y el total', texto: 'Un refresco de maracuyá es zumo con agua. Al zumo lo llamamos la parte pura: es lo que le da el sabor. El total es todo lo que hay en la jarra, zumo más agua.' },
        { titulo: 'La concentración', texto: 'La concentración dice qué porcentaje de la mezcla es parte pura. Si de cada 100 partes de refresco 20 son zumo, el refresco está al 20 %. La tira pinta oscuro el zumo para contarlo; en la jarra real está repartido.',
          pieza: PZ, dibujo: fig({ escena: 'tiras', max: 10, tiras: [{ rotulo: 'Refresco al 20 % de zumo', total: 10, puro: 2, texto: '2 L de 10 L' }] }) },
        { titulo: 'Qué mirar al jugar', texto: 'Echa zumo y agua en la jarra y mira la lectura. Fíjate qué le pasa a la concentración cuando solo agregas agua, y qué les pasa a los litros de zumo.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En el quiosco del colegio preparan refresco de maracuyá. Elige cuántos litros de zumo y de agua van a la jarra.',
      mision: {
        texto: 'Prepara 10 litros de refresco al 30 % de zumo.',
        logrado: v => v.Z === 3 && v.A === 7,
        bien: ['Listo: 3 L de zumo en 10 L de refresco, y 7 L de agua.'],
        pista: 'El 30 % de 10 litros es el zumo que necesitas. El resto es agua.',
      },
      voz: 'Mira el zumo y mira el total.',
      leyenda: [
        { s: O('L de refresco'), t: 'el total: zumo más agua' },
        { s: I('%'), t: 'la concentración: zumo en cada 100 partes' },
        { s: 'tira', t: 'la parte oscura es el zumo' },
      ],
      controles: [
        { id: 'Z', etiqueta: 'Litros de zumo', min: 1, max: 6, paso: 1, inicio: 2, unidad: 'L', decimales: 0 },
        { id: 'A', etiqueta: 'Litros de agua', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'L', decimales: 0 },
      ],
      dibujo: v => jarraFig(v.Z, v.A),
      lectura: v => [`${lt(v.Z)} de zumo en `, O(`${lt(v.Z + v.A)} de refresco`), ' → ', I(pct(v.Z / (v.Z + v.A) * 100))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una olla tiene 20 kg de almíbar al 30 % de azúcar. Hierve hasta que quedan 15 kg; al hervir solo se va agua. ¿Qué concentración de azúcar tiene ahora?',
      datos: ['Almíbar al inicio: 20 kg, al 30 % de azúcar.', 'Después de hervir quedan 15 kg.', 'Al hervir se evapora agua; el azúcar se queda en la olla.'],
      voz: 'Ahora el agua no entra: se va.',
      opciones: [
        { id: 'c', texto: '40 %', correcta: true },
        { id: 'igual', texto: '30 %', error: 'MZ-IGUAL', siFuera: 'El azúcar no cambia, es cierto: siguen los mismos kilos. Pero ahora están en 15 kg de almíbar, y la concentración compara con el total.' },
        { id: 'prop', texto: '22,5 %', error: 'MZ-PROP', siFuera: 'El peso sí bajó a tres cuartos, pero bajar igual la concentración da 22,5 %: así el azúcar se habría ido con el vapor. Se fue solo agua.' },
        { id: 'suma', texto: '55 %', error: 'MZ-SUMA', siFuera: 'Se perdió el 25 % del peso, bien calculado, pero sumarlo al 30 % da 55 %: son porcentajes de cosas distintas y no se suman.' },
      ],
      dibujo: fig(fila([it('olla', 'Antes', [D('20 kg'), V('30 % de azúcar')]), it('olla', 'Después', [D('15 kg'), '? % de azúcar'], { tam: 0.85 })], ['→'])),
      revelar: fig({ escenas: [fila([it('olla', 'Antes', [D('20 kg'), V('30 % de azúcar')]), it('olla', 'Después', [D('15 kg'), S('40 % de azúcar')], { tam: 0.85 })], ['→'])], nota: [S('6 kg de azúcar en 15 kg')] }),
      coincide: 'Coincide: los 6 kg de azúcar siguen en la olla, ahora en 15 kg de almíbar.',
      noCoincide: 'Revisemos: ¿cuántos kilos de azúcar había al inicio, y cuántos hay después de hervir?',
    },
    mira: {
      haz: ['Hierve el almíbar', 'Compara con el total de ahora'],
      pieza: PZ,
      datos: { escena: 'tiras', max: 20, tiras: [{ rotulo: 'Antes: 20 kg al 30 %', total: 20, puro: 6, texto: '6 kg de azúcar' }, { rotulo: 'Después: 15 kg', total: 15, puro: 6, texto: '6 kg de azúcar', desde: 1 }], nota: [S('6 de 15: el 40 %', 2)] },
      voz: 'Lo puro se queda; el total cambia.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primero, cuánta azúcar hay: el 30 % de los 20 kg de almíbar. Son 6 kg de azúcar disuelta.', ecuacion: [I('0,30'), ' × ', O('20'), ' = 6'] },
        { estado: { corte: 1 }, texto: 'Al hervir se van 5 kg, y todo eso es agua: el azúcar no se evapora. Siguen los mismos 6 kg, ahora en 15 kg de almíbar.', ecuacion: [O('20'), ' − 5 = ', O('15')] },
        { estado: { corte: 2 }, texto: 'La concentración compara la parte pura con el total de ahora. Sube al 40 %: no hay más azúcar, hay menos agua.', ecuacion: ['6 ÷ ', O('15'), ' × 100 = ', F('40 %')] },
      ],
    },
    regla: {
      texto: 'La concentración de una mezcla es el porcentaje de ella que es parte pura: la parte pura entre el total, por 100. Al agregar agua o al evaporarla, la parte pura no cambia: cambia el total, y con él la concentración. Al juntar dos mezclas se suman las partes puras y se suman los totales.',
      ecuacion: ['concentración = ', fr('parte pura', O('total')), ' × 100', SEP, fr('3', O('10')), ' × 100 = ', I('30 %')],
      condicion: 'la parte pura y el total se miden en la misma unidad y lo que entra o sale es solo agua; si se saca mezcla, con ella también sale parte pura.',
      voz: 'Parte pura entre total, por cien.',
      dibujo: jarraFig(3, 7),
    },
    // En el mundo (4k): la leche evaporada. Codex Alimentarius, CXS 281-1971: leche evaporada, mínimo 25 % de sólidos
    // lácteos (búsqueda del 10 dic: copia de la norma). La leche fresca tiene unos 12,5 % de sólidos (valor de libro).
    mundo: {
      hecho: 'La leche evaporada es leche con menos agua',
      parrafos: [
        'La leche fresca de vaca es sobre todo agua, y solo unas 12,5 de cada 100 partes son sólidos: así se llama a la grasa, las proteínas y los azúcares de la leche. Para hacer leche evaporada, la fábrica calienta la leche fresca y le quita agua.',
        ['Los sólidos no se van con el vapor, así que quedan los mismos en menos leche. El Codex, la norma internacional de los alimentos, pide que la leche evaporada tenga al menos 25 % de sólidos.',
          { linea: ['concentración = sólidos ÷ total × 100'] },
          'Por eso en casa se le vuelve a echar agua para tomarla como leche común.'],
      ],
      pregunta: {
        texto: 'De 100 kg de leche fresca con 12,5 % de sólidos se quiere sacar leche con 25 % de sólidos. ¿Cuántos kilos de leche deben quedar?',
        opciones: [
          { id: 'c', texto: '50 kg', correcta: true },
          { id: 'dif', texto: '75 kg', error: 'MZ-DIF', siFuera: 'Restar 25 de los 100 kg da 75, pero el 25 % es la concentración que se busca, no los kilos de agua que se quitan.' },
          { id: 'cual', texto: '87,5 kg', error: 'AT-CUAL', siFuera: 'Restar los 12,5 kg de sólidos a los 100 kg da 87,5, pero los sólidos son justo lo que no se va. Lo que sale con el vapor es agua.' },
        ],
        porque: 'Los 12,5 kg de sólidos siguen ahí. Para que sean el 25 %, la cuarta parte, el total debe ser cuatro veces 12,5 kg: se evapora la mitad de la leche.',
      },
      fuente: 'Codex Alimentarius, norma CXS 281-1971 para las leches evaporadas: al menos 25 % de sólidos lácteos.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s);
        if (tipo === 1) {
          const q = casoJ(r, ['limonada', 'naranjada']), u = q.cx.u;
          return {
            _tipo: 'juntar', _q: q,
            enunciado: `${enunJ(q)} ¿Qué concentración de ${q.cx.puro} tiene la mezcla?`,
            datos: [D_PURO, D_CONC],
            pasos: [
              { tipo: 'pide', texto: `Piden la concentración de todo junto: qué porcentaje de la mezcla es ${q.cx.puro}.` },
              { tipo: 'datos', texto: ['Cada mezcla da su cantidad y su concentración: ', O(un(u)(q.T1)), ' al ', I(pct(q.p1)), ' y ', O(un(u)(q.T2)), ' al ', I(pct(q.p2)), '.'] },
              { tipo: 'regla', texto: 'La concentración es la parte pura entre el total. Al juntar se suman las partes puras y se suman los totales; los porcentajes no se suman.', ecuacion: ['concentración = ', fr('parte pura', O('total')), ' × 100'] },
              { tipo: 'cuentas', texto: `Primero, la parte pura de cada una: ${f2(q.a1)} ${u} y ${f2(q.a2)} ${u}. Juntas, entre los ${q.T} ${u}.`, ecuacion: [I(f2(q.p1 / 100)), ' × ', O(q.T1), ` = ${f2(q.a1)}`, SEP, I(f2(q.p2 / 100)), ' × ', O(q.T2), ` = ${f2(q.a2)}`, SEP, fr(f2(q.a1 + q.a2), O(q.T)), ' × 100 = ', F(pct(q.pm))] },
              { tipo: 'sentido', texto: `${pct(q.pm)} queda entre ${pct(q.p1)} y ${pct(q.p2)}, y más cerca de ${pct(q.T1 > q.T2 ? q.p1 : q.p2)}: es la concentración de la mezcla que pone más ${uu(u)}.` },
            ],
            respuesta: [F(`${pct(q.pm)} de ${q.cx.puro}`)],
          };
        }
        if (tipo === 2) {
          const q = casoMeta(r, ['limonada', 'naranjada', 'jarabe']), u = q.cx.u;
          return {
            _tipo: 'meta', _q: q,
            enunciado: enunMeta(q),
            datos: [D_PURO, D_CONC, q.modo === 'agua' ? D_AGUA : D_100],
            pasos: [
              { tipo: 'pide', texto: `Piden cuántos ${uu(u)} de ${q.modo === 'agua' ? 'agua' : q.cx.puro} se agregan para llegar al ${pct(q.pf)}.` },
              { tipo: 'datos', texto: `Hay ${q.T0} ${u} al ${pct(q.p0)}: la parte pura son ${f2(q.puro)} ${u} de ${q.cx.puro}.` },
              { tipo: 'regla', texto: q.modo === 'agua' ? 'El agua no trae parte pura: la parte pura sigue igual y el total crece. La concentración nueva es esa misma parte pura entre el total nuevo.' : 'Lo que se agrega es todo parte pura: crecen a la vez la parte pura y el total. Se llama x a lo que se agrega y se plantea la concentración nueva.', ecuacion: ['concentración = ', fr('parte pura', O('total')), ' × 100'] },
              { tipo: 'cuentas', texto: q.modo === 'agua' ? `Los ${f2(q.puro)} ${u} deben ser el ${pct(q.pf)} del total nuevo: se divide entre ${f2(q.pf / 100)}, y a ese total se le resta lo que había.` : `La parte pura nueva, ${f2(q.puro)} + x, debe ser el ${pct(q.pf)} del total nuevo, ${q.T0} + x. Se juntan a un lado los términos con x.`, ecuacion: ecMeta(q) },
              { tipo: 'sentido', texto: `Comprueba: al final hay ${f2(q.modo === 'agua' ? q.puro : q.puro + q.x)} ${u} de ${q.cx.puro} en ${f0(q.Tf)} ${u}, y eso es el ${pct(q.pf)}.` },
            ],
            respuesta: [F(`${un(u)(q.x)} de ${q.modo === 'agua' ? 'agua' : q.cx.puro}`)],
          };
        }
        const q = s % 2 ? casoEvap(r, ['jarabe']) : casoAgua(r, ['limonada', 'naranjada']), u = q.cx.u;
        return {
          _tipo: 'agua', _q: q,
          enunciado: `${enunAgua(q)} ¿Qué concentración de ${q.cx.puro} tiene ahora?`,
          datos: [D_PURO, D_CONC, q.modo === 'evap' ? D_EVAP : D_AGUA],
          pasos: [
            { tipo: 'pide', texto: `Piden la concentración nueva: qué porcentaje de lo que queda es ${q.cx.puro}.` },
            { tipo: 'datos', texto: ['Al inicio hay ', O(un(u)(q.T0)), ' al ', I(pct(q.p0)), `. ${q.modo === 'evap' ? 'Se va' : 'Entra'} solo agua: ${q.w} ${u}.`] },
            { tipo: 'regla', texto: 'La concentración es la parte pura entre el total. El agua que entra o sale cambia el total, pero no la parte pura.', ecuacion: ['concentración = ', fr('parte pura', O('total')), ' × 100'] },
            { tipo: 'cuentas', texto: `La parte pura es el ${pct(q.p0)} de ${q.T0} ${u}. El total nuevo es ${q.T1} ${u}.`, ecuacion: solAgua(q).ecuacion },
            { tipo: 'sentido', texto: q.modo === 'evap' ? `La concentración subió de ${pct(q.p0)} a ${pct(q.p1)}: hay lo mismo de ${q.cx.puro} en menos mezcla.` : `La concentración bajó de ${pct(q.p0)} a ${pct(q.p1)}: hay lo mismo de ${q.cx.puro} repartido en más mezcla.` },
          ],
          respuesta: [F(`${pct(q.p1)} de ${q.cx.puro}`)],
        };
      },
    },
    // Ahora tú, por tipos: 0 agregar agua o evaporarla · 1 juntar dos mezclas · 2 cuánta agua o cuánta parte pura agregar
    // para llegar a una meta (San Marcos 2025-I: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿cuánta parte pura hay?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s);
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoJ(r, ['refresco', 'nectar', 'almibar', 'salmuera']), opcionesJ);
          return { _tipo: 'juntar', _q: q, pregunta: `${enunJ(q)} ¿Qué concentración de ${q.cx.puro} tiene la mezcla?`, datos: [D_PURO, D_CONC], opciones: ops, solucion: solJ(q) };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoMeta(r, ['refresco', 'nectar', 'almibar', 'salmuera']), opcionesMeta);
          return { _tipo: 'meta', _q: q, pregunta: enunMeta(q), datos: [D_PURO, D_CONC, q.modo === 'agua' ? D_AGUA : D_100], opciones: ops, solucion: solMeta(q) };
        }
        const { c: q, ops } = conOpciones(() => (s % 2 ? casoEvap(r, ['almibar', 'salmuera']) : casoAgua(r, ['refresco', 'nectar'])), opcionesAgua);
        return { _tipo: 'agua', _q: q, pregunta: `${enunAgua(q)} ¿Qué concentración de ${q.cx.puro} tiene ahora?`, datos: [D_PURO, D_CONC, q.modo === 'evap' ? D_EVAP : D_AGUA], opciones: ops, solucion: solAgua(q) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Concentración de una mezcla» ----------
  // Comprobados al cargar y aparte en scratchpad aritmetica/cuentas.py:
  // 1 → 25 % · 2 → 6 kg · 3 → 40 L · 4 → 40 L · 5 → 7 L · 6 → 30 % · 7 → 15 % · 8 → 35 % · 9 → 19 % · 10 → 40 % ·
  // 11 → 16 L (B) · 12 → 10 L (D) · 13 → 27,5 % (A) · 14 → 18 % (E) · 15 → 30 kg (C).
  comprobar('ejemplos de la idea 2', [[2 / 8 * 100, 25], [0.15 * 40, 6], [12 / 0.3, 40], [50 - 0.2 * 50, 40], [0.35 * 20, 7], [0.5 * 6 / 10 * 100, 30], [0.1 * 30 / 20 * 100, 15],
    [(0.2 * 10 + 0.4 * 30) / 40 * 100, 35], [(0.1 * 18 + 2) / 20 * 100, 19], [8 / 20 * 100, 40], [0.75 * 24 / 0.45 - 24, 16], [30 * (40 - 20) / (100 - 40), 10],
    [(0.5 + 2 + 3) / 20 * 100, 27.5], [(6 + 3) / 50 * 100, 18], [50 - 0.16 * 50 / 0.4, 30]]);
  const EJEMPLOS_CO = [
    ejemplo({ nivel: 1, titulo: 'Zumo en la jarra', caso: 'c|2|6',
      enunciado: 'En una jarra se echan 2 L de zumo de naranja y 6 L de agua. ¿Qué concentración de zumo tiene el refresco?',
      datos: [D_CONC],
      figura: fig(fila([it('jarra', 'Zumo', ['2 L'], { tam: 0.8 }), it('jarra', 'Agua', ['6 L'], { tam: 0.8 }), it('jarra', 'Refresco', [D('8 L'), '? %'])], ['+', '='])),
      solucion: [{ texto: 'El total son 8 L, zumo más agua. La parte pura, 2 L, se compara con ese total.', ecuacion: [fr('2', O('8')), ' × 100 = ', F('25 %')] }],
      respuesta: [F('25 % de zumo')] }),
    ejemplo({ nivel: 1, titulo: 'Cuánta sal hay', caso: 'p|40|15',
      enunciado: 'Un balde tiene 40 kg de salmuera al 15 % de sal. ¿Cuántos kilos de sal hay disueltos?',
      datos: [D_PURO],
      solucion: [{ texto: 'La parte pura es el 15 % del total.', ecuacion: [I('0,15'), ' × ', O('40'), ' = ', F('6')] }],
      respuesta: [F('6 kg de sal')] }),
    ejemplo({ nivel: 1, titulo: 'El total desde la pulpa', caso: 't|12|30',
      enunciado: 'Un néctar de mango está al 30 % de pulpa y lleva 12 L de pulpa. ¿Cuántos litros de néctar son en total?',
      datos: [D_PURO],
      solucion: [{ texto: 'Los 12 L son el 30 % del total: el total sale de dividir la parte pura entre 0,30.', ecuacion: ['12 ÷ ', I('0,30'), ' = ', F('40')] }],
      respuesta: [F('40 L de néctar')] }),
    ejemplo({ nivel: 1, titulo: 'Cuánta agua lleva', caso: 'w|50|20',
      enunciado: 'Un bidón tiene 50 L de limonada al 20 % de zumo de limón. ¿Cuántos litros de agua lleva?',
      datos: [D_PURO],
      solucion: [{ texto: 'El zumo es el 20 % de 50 L; lo demás es agua.', ecuacion: [I('0,20'), ' × ', O('50'), ' = 10', SEP, O('50'), ' − 10 = ', F('40')] }],
      respuesta: [F('40 L de agua')] }),
    ejemplo({ nivel: 1, titulo: 'Concentración en grados', caso: 'g|20|35',
      enunciado: 'Algunos exámenes escriben la concentración en grados. ¿Cuántos litros de líquido puro hay en 20 L de una mezcla de 35°?',
      datos: ['Una mezcla «de 35°» tiene 35 % de líquido puro.', D_PURO],
      solucion: [{ texto: '35° quiere decir 35 %: se calcula igual que siempre.', ecuacion: [I('0,35'), ' × ', O('20'), ' = ', F('7')] }],
      respuesta: [F('7 L de líquido puro')] }),
    ejemplo({ nivel: 2, titulo: 'Se le echa agua', caso: 'ag|6|50|4',
      enunciado: 'A 6 L de refresco al 50 % de zumo se le agregan 4 L de agua. ¿Qué concentración de zumo queda?',
      datos: [D_PURO, D_CONC, D_AGUA],
      figura: fig({ escena: 'tiras', max: 10, tiras: [{ rotulo: 'Antes: 6 L al 50 %', total: 6, puro: 3, texto: '3 L de zumo' }, { rotulo: 'Con 4 L más de agua', total: 10, puro: 3, texto: '? %' }] }),
      solucion: [{ texto: 'El zumo es la mitad de 6 L, y el agua no trae zumo: siguen los mismos 3 L.', ecuacion: [I('0,50'), ' × ', O('6'), ' = 3'] },
        { texto: 'Ahora el total es 10 L.', ecuacion: [fr('3', O('10')), ' × 100 = ', F('30 %')] }],
      respuesta: [F('30 % de zumo')] }),
    ejemplo({ nivel: 2, titulo: 'Hierve la salmuera', caso: 'ev|30|10|20',
      enunciado: 'Una olla con 30 kg de salmuera al 10 % de sal hierve hasta que quedan 20 kg; solo se evapora agua. ¿Qué concentración de sal queda?',
      datos: [D_PURO, D_CONC, D_EVAP],
      solucion: [{ texto: 'La sal no se evapora: los 3 kg del inicio siguen en la olla.', ecuacion: [I('0,10'), ' × ', O('30'), ' = 3'] },
        { texto: 'Ahora están en 20 kg de salmuera.', ecuacion: [fr('3', O('20')), ' × 100 = ', F('15 %')] }],
      respuesta: [F('15 % de sal')] }),
    ejemplo({ nivel: 2, titulo: 'Dos néctares juntos', caso: 'j|10|20|30|40',
      enunciado: 'Se juntan 10 L de néctar al 20 % de pulpa con 30 L de néctar al 40 % de pulpa. ¿Qué concentración de pulpa tiene la mezcla?',
      datos: [D_PURO, D_CONC],
      figura: fig(fila([it('jarra', 'Néctar 1', [D('10 L'), V('20 %')], { tam: 0.7 }), it('jarra', 'Néctar 2', [D('30 L'), V('40 %')]), it('bidon', 'Juntos', ['40 L', '? %'])], ['+', '='])),
      solucion: [{ texto: 'La pulpa de cada néctar se suma.', ecuacion: [I('0,20'), ' × ', O('10'), ' + ', I('0,40'), ' × ', O('30'), ' = 14'] },
        { texto: 'Esos 14 L están en 40 L. Sale más cerca del 40 %, porque de ese néctar hay más.', ecuacion: [fr('14', O('40')), ' × 100 = ', F('35 %')] }],
      respuesta: [F('35 % de pulpa')] }),
    ejemplo({ nivel: 2, titulo: 'Se le echa azúcar', caso: 'az|18|10|2',
      enunciado: 'A 18 kg de almíbar al 10 % de azúcar se le agregan 2 kg de azúcar, que se disuelve. ¿Qué concentración queda?',
      datos: [D_PURO, D_CONC, D_100],
      solucion: [{ texto: 'Ahora crecen las dos cosas: la parte pura y el total.', ecuacion: [I('0,10'), ' × ', O('18'), ' + 2 = 3,8', SEP, O('18'), ' + 2 = ', O('20')] },
        { texto: 'La parte pura nueva entre el total nuevo.', ecuacion: [fr('3,8', O('20')), ' × 100 = ', F('19 %')] }],
      respuesta: [F('19 % de azúcar')] }),
    ejemplo({ nivel: 2, titulo: 'Zumo puro con agua', caso: 'c|8|12',
      enunciado: 'Se juntan 8 L de zumo puro de piña, que está al 100 %, con 12 L de agua, que está al 0 %. ¿Qué concentración tiene el refresco?',
      datos: [D_PURO, D_CONC],
      solucion: [{ texto: 'Se puede ver como dos mezclas que se juntan: una al 100 % y otra al 0 %. Se suman las partes puras.', ecuacion: [I('1') , ' × ', O('8'), ' + ', I('0'), ' × ', O('12'), ' = 8'] },
        { texto: 'Los 8 L de zumo quedan en 20 L.', ecuacion: [fr('8', O('20')), ' × 100 = ', F('40 %')] }],
      respuesta: [F('40 % de zumo')] }),
    ejemplo({ nivel: 3, titulo: 'Agua para bajar al 45 %', caso: 'm|agua|24|75|45',
      enunciado: 'Hay 24 L de refresco al 75 % de zumo. ¿Cuántos litros de agua hay que agregarle para que quede al 45 %?',
      datos: [D_PURO, D_CONC, D_AGUA],
      alternativas: ['7,2 L', '16 L', '40 L', '14,4 L', '18 L'], correcta: '16 L',
      errores: { '7,2 L': 24 * 0.30, '40 L': 18 / 0.45, '14,4 L': 24 * 45 / 75, '18 L': 0.75 * 24 },
      solucion: [{ texto: 'El zumo no cambia: es el 75 % de 24 L.', ecuacion: [I('0,75'), ' × ', O('24'), ' = 18'] },
        { texto: 'Esos 18 L deben ser el 45 % del total nuevo. Al total nuevo se le resta lo que había.', ecuacion: ['18 ÷ ', I('0,45'), ' = 40', SEP, '40 − ', O('24'), ' = ', F('16')] }],
      explica: '**A** toma los 30 puntos que baja como el 30 % de 24 L: 7,2; **C** da el total final, 40 L, sin restar; **D** achica el total, 24 × 45 ÷ 75 = 14,4, y **E** da el zumo, 18 L.',
      respuesta: [{ negrita: 'B' }, ', ', F('16 L')] }),
    ejemplo({ nivel: 3, titulo: 'Zumo para subir al 40 %', caso: 'm|puro|30|20|40',
      enunciado: 'Hay 30 L de refresco al 20 % de zumo. ¿Cuántos litros de zumo puro hay que agregarle para que quede al 40 %?',
      datos: [D_PURO, D_CONC, D_100],
      alternativas: ['6 L', '40 L', '12 L', '10 L', '15 L'], correcta: '10 L',
      errores: { '6 L': 30 * 0.20, '40 L': 30 + 10, '12 L': 0.40 * 30, '15 L': 30 * 20 / 40 },
      solucion: [{ texto: 'Hay 6 L de zumo. Si se agregan x litros de zumo, crecen la parte pura y el total.', ecuacion: ['6 + x = ', I('0,40'), ' × (', O('30'), ' + x)'] },
        { texto: 'Se multiplica y se juntan los términos con x.', ecuacion: ['6 + x = 12 + 0,40 × x', SEP, '0,60 × x = 6', SEP, 'x = ', F('10')] }],
      explica: '**A** toma los 20 puntos que faltan como el 20 % de 30 L: 6; **B** da el total final, 40 L; **C** da el 40 % de 30 L, 12, sin ver que el total crece, y **E** divide los 20 puntos entre la meta: 30 × 20 ÷ 40 = 15.',
      respuesta: [{ negrita: 'D' }, ', ', F('10 L')] }),
    ejemplo({ nivel: 3, titulo: 'Tres jarras', caso: 'j3|5|10|10|20|5|60',
      enunciado: 'Se juntan 5 L de limonada al 10 % de zumo, 10 L al 20 % y 5 L al 60 %. ¿Qué concentración de zumo tiene la mezcla?',
      datos: [D_PURO, D_CONC],
      alternativas: ['27,5 %', '30 %', '90 %', '20 %', '5,5 %'], correcta: '27,5 %',
      errores: { '30 %': (10 + 20 + 60) / 3, '90 %': 10 + 20 + 60, '20 %': 20, '5,5 %': 0.5 + 2 + 3 },
      solucion: [{ texto: 'El zumo de cada jarra, y después el de las tres juntas.', ecuacion: [I('0,10'), ' × ', O('5'), ' = 0,5', SEP, I('0,20'), ' × ', O('10'), ' = 2', SEP, I('0,60'), ' × ', O('5'), ' = 3', SEP, '0,5 + 2 + 3 = 5,5'] },
        { texto: 'El total son 20 L.', ecuacion: [fr('5,5', O('20')), ' × 100 = ', F('27,5 %')] }],
      explica: '**B** promedia los tres porcentajes: 90 ÷ 3 = 30; **C** los suma: 90; **D** toma solo la jarra más grande, y **E** da los litros de zumo, 5,5, como si fueran el porcentaje.',
      respuesta: [{ negrita: 'A' }, ', ', F('27,5 %')] }),
    ejemplo({ nivel: 3, titulo: 'Agua y otra jarra', caso: 'doble|12|50|8|30|10',
      enunciado: 'A 12 L de refresco al 50 % de zumo se le agregan 8 L de agua. Después se junta con 30 L de refresco al 10 %. ¿Qué concentración queda?',
      datos: [D_PURO, D_CONC, D_AGUA],
      alternativas: ['20 %', '30 %', '60 %', '22,5 %', '18 %'], correcta: '18 %',
      errores: { '20 %': (30 + 10) / 2, '30 %': 6 / 20 * 100, '60 %': 50 + 10, '22,5 %': 9 / 40 * 100 },
      solucion: [{ texto: 'Se sigue el zumo: 6 L de la primera jarra, nada del agua y 3 L de la segunda.', ecuacion: [I('0,50'), ' × ', O('12'), ' + ', I('0,10'), ' × ', O('30'), ' = 9'] },
        { texto: 'El total suma todo lo que entró, también el agua.', ecuacion: [O('12'), ' + ', O('8'), ' + ', O('30'), ' = ', O('50'), SEP, fr('9', O('50')), ' × 100 = ', F('18 %')] }],
      explica: '**B** se queda en la primera mezcla: 6 L de zumo en 20 L, el 30 %; **A** promedia ese 30 % con el 10 %: 20; **C** suma 50 + 10, y **D** olvida los 8 L de agua en el total: 9 de 40 es 22,5 %.',
      respuesta: [{ negrita: 'E' }, ', ', F('18 %')] }),
    ejemplo({ nivel: 3, titulo: 'El jugo de caña se espesa', caso: 'evx|50|16|40',
      enunciado: 'Una paila con 50 kg de jugo de caña al 16 % de azúcar hierve hasta quedar al 40 %. Solo se evapora agua. ¿Cuántos kilos de agua se evaporaron?',
      datos: [D_PURO, D_CONC, D_EVAP],
      alternativas: ['12 kg', '20 kg', '30 kg', '8 kg', '24 kg'], correcta: '30 kg',
      errores: { '12 kg': 50 * 0.24, '20 kg': 8 / 0.4, '8 kg': 0.16 * 50, '24 kg': 40 - 16 },
      solucion: [{ texto: 'El azúcar se queda: es el 16 % de 50 kg.', ecuacion: [I('0,16'), ' × ', O('50'), ' = 8'] },
        { texto: 'Esos 8 kg son el 40 % de lo que queda. Lo que falta para los 50 kg es el agua que se fue.', ecuacion: ['8 ÷ ', I('0,40'), ' = 20', SEP, O('50'), ' − 20 = ', F('30')] }],
      explica: '**A** toma los 24 puntos que sube como el 24 % de 50 kg: 12; **B** da lo que queda en la paila, 20 kg; **D** da el azúcar, 8 kg, y **E** resta los porcentajes, 40 − 16, y los lee como kilos.',
      respuesta: [{ negrita: 'C' }, ', ', F('30 kg')] }),
  ];
  concentracion.ejemplos = EJEMPLOS_CO;
  juntar('concentracion', EJEMPLOS_CO, ['ev|20|30|15']);

  // ====================================================================================================================
  // ---------- Idea 3: la regla del aspa ----------
  // Objeto de la primera pantalla: dos sacos de quinua y la recta de precios con el precio de la mezcla entre los dos.
  // Cambia: los kilos de cada saco. · Permanece: los precios S/ 8 y S/ 14. · Progresa: la distancia del precio medio a
  // cada precio. · Se reserva: diseñar la mezcla desde la meta (Predice). · Debe verse: se pone más del que está más cerca.
  const QA = 8, QB = 14;
  const D_ASPA = 'Aspa: las cantidades van en razón inversa a las distancias de cada valor a la meta.';
  const D_BAL = 'Balance: lo que le falta a un ingrediente para la meta lo compensa lo que le sobra al otro.';
  const aspaFig = (a, b, m, o = {}) => ({ escena: 'aspa', cabeza: [o.cab || 'precio', 'meta', 'partes'], a: V(a), b: V(b), m, da: o.da, db: o.db, pie: o.pie });
  const quinuaFig = (c1, c2) => {
    const pm = (c1 * QA + c2 * QB) / (c1 + c2);
    return fig({ escenas: [fila([it('saco', 'De S/ 8', [D(kg(c1))], { tam: 0.62 + 0.04 * c1 }), it('saco', 'De S/ 14', [D(kg(c2))], { tam: 0.62 + 0.04 * c2 })], ['+']),
      { escena: 'recta', min: QA, max: QB, puntos: [{ x: QA, arriba: 'S/ 8', papel: 'factor' }, { x: QB, arriba: 'S/ 14', papel: 'factor' }, { x: pm, abajo: `mezcla: ${sol(pm)}`, hueco: true }] }] });
  };
  function casoOtro(r, ids, idea = 'aspa') {
    for (let i = 0; i < 800; i++) {
      const id = r.elegir(ids), cx = CTX_PM[id], [p1, p2] = r.elegir(cx.pares), c1 = r.elegir(CANT), m = r.ent(p1 + 1, p2 - 1), c2 = c1 * (m - p1) / (p2 - m);
      if (!entero(c2) || c2 === c1 || c2 > 60 || usado(idea, `o|${c1}|${p1}|${p2}|${m}`)) continue;
      return { id, cx, p1, p2, c1, c2, m, d1: m - p1, d2: p2 - m };
    }
    throw new Error('casoOtro');
  }
  const enunOtro = q => `${q.cx.lugar} tiene ${q.c1} kg de ${q.cx.a} de ${sol(q.p1)} el kilo y los mezcla con ${q.cx.b} de ${sol(q.p2)}, para que salga a ${sol(q.m)} el kilo.`;
  function opcionesOtro(q) {
    return opciones(q.c2, [
      { id: 'inv', valor: q.c1 * q.d2 / q.d1, error: 'MZ-ASPA', siFuera: v => `Usar las distancias ${q.d1} y ${q.d2} está bien, pero con la razón al revés da ${v}: así la mezcla quedaría del otro lado de la meta. Se pone más del que está más cerca de ella.` },
      { id: 'igual', valor: q.c1, error: 'AR15', siFuera: v => `Con ${v} de cada uno la mezcla saldría justo al medio de los dos precios, a ${sol((q.p1 + q.p2) / 2)}. La meta, ${sol(q.m)}, no está al medio.` },
      { id: 'dist', valor: q.d1, error: 'MZ-DIST', siFuera: v => `La distancia de ${sol(q.p1)} a la meta sí es ${q.d1}, pero son soles, no kilos: ${v} no sale de ahí. Las distancias dan la razón entre las cantidades.` },
      { id: 'dist2', valor: q.d2, error: 'MZ-DIST', siFuera: v => `La distancia de la meta a ${sol(q.p2)} sí es ${q.d2}, pero son soles, no kilos: ${v} no sale de ahí. Las distancias dan la razón entre las cantidades.` },
    ], kg);
  }
  const ecOtro = q => [fr(O(q.c1), C2), ' = ', fr([I(q.p2), ` − ${q.m}`], [`${q.m} − `, I(q.p1)]), ' = ', fr(q.d2, q.d1), SEP, C2, ' = ', O(q.c1), ` × ${q.d1} ÷ ${q.d2} = `, F(kg(q.c2))];
  // Total fijo, con concentraciones.
  function casoTot(r, ids, idea = 'aspa') {
    for (let i = 0; i < 800; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], p1 = r.elegir([10, 15, 20, 25, 30]), p2 = r.elegir([40, 45, 50, 60, 70, 80]), m = r.elegir([20, 25, 30, 35, 40, 45, 50, 55, 60]), T = r.elegir([20, 30, 40, 50, 60, 80, 90]);
      const c1 = T * (p2 - m) / (p2 - p1), c2 = T - c1;
      if (m <= p1 || m >= p2 || !entero(c1) || c1 === c2 || usado(idea, `t|${T}|${p1}|${p2}|${m}`)) continue;
      return { id, cx, p1, p2, m, T, c1, c2, d1: m - p1, d2: p2 - m };
    }
    throw new Error('casoTot');
  }
  const enunTot = q => `Se quiere preparar ${q.T} ${q.cx.u} de ${q.cx.que} al ${pct(q.m)} de ${q.cx.puro} mezclando una al ${pct(q.p1)} con otra al ${pct(q.p2)}. ¿Cuántos ${uu(q.cx.u)} se necesitan de la que está al ${pct(q.p1)}?`;
  function opcionesTot(q) {
    const fmt = un(q.cx.u);
    return opciones(q.c1, [
      { id: 'inv', valor: q.c2, error: 'MZ-ASPA', siFuera: v => `Las partes ${q.d2} y ${q.d1} están bien halladas, pero ${v} es lo que va de la otra, la del ${pct(q.p2)}: cada diferencia da las partes del ingrediente del otro lado del aspa.` },
      { id: 'mitad', valor: q.T / 2, error: 'AR15', siFuera: v => `Con ${v} de cada una saldría al ${pct((q.p1 + q.p2) / 2)}, justo al medio. La meta, ${pct(q.m)}, no está al medio de las dos.` },
      { id: 'dist', valor: q.d2, error: 'MZ-DIST', siFuera: v => `La distancia de la meta a ${pct(q.p2)} sí es ${q.d2}, pero eso son partes, no ${uu(q.cx.u)}: ${v} no es la cantidad. Falta repartir los ${q.T} ${q.cx.u} entre las ${q.d1 + q.d2} partes.` },
      { id: 'pct', valor: q.T * q.p1 / 100, error: 'AT-CUAL', siFuera: v => `El ${pct(q.p1)} de ${q.T} ${q.cx.u} da ${v}, pero eso sería la parte pura de una mezcla entera al ${pct(q.p1)}. Piden cuánto va de cada mezcla.` },
    ], fmt);
  }
  const ecTot = q => [fr(C1, C2), ' = ', fr([I(q.p2), ` − ${q.m}`], [`${q.m} − `, I(q.p1)]), ' = ', fr(q.d2, q.d1), SEP, C1, ' = ', fr(q.d2, `${q.d2} + ${q.d1}`), ' × ', O(q.T), ' = ', F(un(q.cx.u)(q.c1))];
  // Dos mezclas en una razón dada, más agua (San Marcos 2023-I).
  function casoTres(r, ids, idea = 'aspa') {
    for (let i = 0; i < 1500; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], p1 = r.elegir([20, 30, 40, 50]), p2 = r.elegir([50, 60, 70, 80, 90]), [a, b] = r.elegir([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4]]), T = r.elegir([20, 30, 40, 50, 60, 80, 100]);
      const pc = (a * p1 + b * p2) / (a + b), m = r.elegir([20, 25, 30, 35, 40, 45, 50]), agua = T * (pc - m) / pc, simple = (p1 + p2) / 2;
      if (p2 <= p1 || !entero(pc) || m >= pc || !entero(agua) || !entero((T - agua) / (a + b)) || Math.abs(pc - simple) < 1 || usado(idea, `3|${T}|${p1}|${p2}|${a}|${b}|${m}`)) continue;
      return { id, cx, p1, p2, a, b, T, pc, m, agua, simple, base: T - agua };
    }
    throw new Error('casoTres');
  }
  const enunTres = q => `Se mezclan ${q.cx.que} al ${pct(q.p1)} y al ${pct(q.p2)} de ${q.cx.puro} en la razón ${q.a} : ${q.b}, más agua, hasta tener ${q.T} ${q.cx.u} al ${pct(q.m)}. ¿Cuántos ${uu(q.cx.u)} de agua van?`;
  function opcionesTres(q) {
    const fmt = un(q.cx.u);
    return opciones(q.agua, [
      { id: 'base', valor: q.base, error: 'AT-CUAL', siFuera: v => `${v} está bien hallado, pero es lo que va de las dos mezclas juntas. Piden el agua: lo que falta para los ${q.T} ${q.cx.u}.` },
      { id: 'prom', valor: q.T * (q.simple - q.m) / q.simple, error: 'AR15', siFuera: v => `El aspa con el agua está bien planteada, pero con ${pct(q.simple)}, el promedio simple de las dos, da ${v}: la razón ${q.a} : ${q.b} dice que no pesan igual. Juntas quedan al ${pct(q.pc)}.` },
      { id: 'dif', valor: q.T * (q.pc - q.m) / 100, error: 'MZ-DIF', siFuera: v => `Juntas quedan al ${pct(q.pc)}, bien, y bajan ${q.pc - q.m} puntos. Pero el ${pct(q.pc - q.m)} de ${q.T} ${q.cx.u} da ${v}: las partes del aspa se reparten entre ${q.pc}, no entre 100.` },
      { id: 'puro', valor: q.T * q.m / 100, error: 'AT-CUAL', siFuera: v => `El ${pct(q.m)} de ${q.T} ${q.cx.u} da ${v}: eso es la parte pura que habrá al final, no el agua.` },
    ], fmt);
  }
  const ecTres = q => [fr([O(q.a), ' × ', I(q.p1), ' + ', O(q.b), ' × ', I(q.p2)], [O(q.a), ' + ', O(q.b)]), ` = ${q.pc}`, SEP, fr('mezcla', 'agua'), ' = ', fr(`${q.m} − 0`, `${q.pc} − ${q.m}`), ' = ', fr(q.m, q.pc - q.m), SEP, 'agua = ', fr(q.pc - q.m, q.pc), ' × ', O(q.T), ' = ', F(un(q.cx.u)(q.agua))];

  const aspa = {
    id: 'aspa',
    titulo: 'La regla del aspa',
    pregunta: '¿Cuánto de cada uno para llegar a una meta?',
    temas: ['Regla del aspa'],
    pieza: PZ,
    aprendizaje: 'Las cantidades van en razón inversa a lo que cada valor dista de la meta, y la meta queda entre los dos valores.',
    actividad: 'Mezclar dos quinuas y ver a qué distancia de cada precio queda la mezcla.',
    lee: {
      tarjetas: [
        { titulo: 'Al revés: se sabe la meta', texto: 'Hasta ahora sabías cuánto había de cada ingrediente y hallabas el precio de la mezcla. Un comerciante suele pensar al revés: sabe a qué precio quiere vender y busca cuánto poner de cada saco. Ese precio buscado es la meta.' },
        { titulo: 'La recta de precios', texto: 'En la recta, cada quinua está en su precio, y la mezcla cae en algún punto entre las dos. La distancia de un precio a la mezcla dice cuántos soles le faltan o le sobran a cada kilo de ese saco.',
          pieza: PZ, dibujo: fig({ escena: 'recta', min: QA, max: QB, puntos: [{ x: QA, arriba: 'S/ 8', papel: 'factor' }, { x: QB, arriba: 'S/ 14', papel: 'factor' }, { x: 11, abajo: 'mezcla', hueco: true }], tramos: [{ a: QA, b: 11, t: 'le falta' }, { a: 11, b: QB, t: 'le sobra' }] }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los kilos de cada quinua y mira dónde cae la mezcla en la recta. Fíjate de qué saco hay más kilos cuando la mezcla queda cerca de S/ 8, y cuando queda cerca de S/ 14.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Una tienda de Juliaca mezcla quinua blanca de S/ 8 el kilo con quinua roja de S/ 14. Elige los kilos de cada una.',
      mision: {
        texto: 'Con 6 kilos en total, haz que la mezcla salga a S/ 10 el kilo.',
        logrado: v => v.C1 === 4 && v.C2 === 2,
        bien: ['Listo: 4 kg de la barata y 2 kg de la cara.'],
        pista: 'La meta está más cerca de S/ 8: pon más kilos de la barata.',
      },
      voz: '¿De qué precio queda más cerca?',
      leyenda: [
        { s: C1, t: 'kilos de la quinua de S/ 8' },
        { s: C2, t: 'kilos de la quinua de S/ 14' },
        { s: I('S/ …'), t: 'el precio de cada kilo, en la recta' },
      ],
      controles: [
        { id: 'C1', etiqueta: 'Kilos de quinua de S/ 8 (C₁)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 1, unidad: 'kg', decimales: 0 },
        { id: 'C2', etiqueta: 'Kilos de quinua de S/ 14 (C₂)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 5, unidad: 'kg', decimales: 0 },
      ],
      dibujo: v => quinuaFig(v.C1, v.C2),
      lectura: v => { const pm = (v.C1 * QA + v.C2 * QB) / (v.C1 + v.C2); return [I(sol(pm)), `: ${sol(pm - QA)} sobre S/ 8, ${sol(QB - pm)} bajo S/ 14`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otra tienda tiene quinua de S/ 9 el kilo y quinua de S/ 15. Quiere 30 kg de mezcla que salga a S/ 13 el kilo. ¿Cuántos kilos debe poner de la quinua de S/ 9?',
      datos: ['Quinua blanca: S/ 9 el kilo. Quinua roja: S/ 15 el kilo.', 'Mezcla que se quiere: 30 kg, a S/ 13 el kilo.'],
      voz: 'Ahora sabes la meta y buscas los kilos.',
      opciones: [
        { id: 'c', texto: '10 kg', correcta: true },
        { id: 'inv', texto: '20 kg', error: 'MZ-ASPA', siFuera: 'Repartir los 30 kg en partes de 1 y 2 está bien, pero al revés: con 20 kg de la barata la mezcla quedaría cerca de S/ 9, y la meta está más cerca de S/ 15.' },
        { id: 'mitad', texto: '15 kg', error: 'AR15', siFuera: 'Con 15 kg de cada una la mezcla saldría justo al medio, a S/ 12. La meta es S/ 13, que está más cerca de la quinua cara.' },
        { id: 'dist', texto: '4 kg', error: 'MZ-DIST', siFuera: 'De S/ 9 a S/ 13 sí hay 4 de distancia, pero son soles, no kilos. Las distancias dicen en qué razón van las cantidades.' },
      ],
      dibujo: fig(fila([it('saco', 'De S/ 9', ['? kg']), it('saco', 'De S/ 15', ['? kg']), it('saco', 'Mezcla', [D('30 kg'), V('S/ 13 el kilo')])], ['+', '='])),
      revelar: fig({ escenas: [fila([it('saco', 'De S/ 9', [S('10 kg')], { tam: 0.8 }), it('saco', 'De S/ 15', [S('20 kg')]), it('saco', 'Mezcla', [D('30 kg'), V('S/ 13 el kilo')])], ['+', '='])], nota: [S('90 + 300 = 390 soles, entre 30 kg')] }),
      coincide: 'Coincide: 10 kg de la barata y 20 kg de la cara cuestan S/ 390, y son 30 kg.',
      noCoincide: 'Revisemos: ¿de cuál de los dos precios está más cerca la meta de S/ 13?',
    },
    mira: {
      haz: ['Equilibra lo que falta y sobra', 'Escríbelo en aspa', 'Reparte los 30 kg'],
      pieza: PZ,
      datos: aspaFig('S/ 9', 'S/ 15', 'S/ 13', { da: D('15 − 13 = 2', 2), db: D('13 − 9 = 4', 2), pie: { t: '2 + 4 = 6 partes para 30 kg', desde: 3 } }),
      voz: 'Lo que falta se paga con lo que sobra.',
      pasos: [
        { estado: { corte: 0 }, texto: 'A cada kilo de la quinua de S/ 9 le faltan S/ 4 para valer lo que la meta. A cada kilo de la de S/ 15 le sobran S/ 2.', ecuacion: ['13 − ', I('9'), ' = 4', SEP, I('15'), ' − 13 = 2'] },
        { estado: { corte: 1 }, texto: 'Para que la mezcla salga justo a S/ 13, lo que falta en un saco se paga con lo que sobra en el otro. Cada kilo barato necesita 2 kilos caros.', ecuacion: [C1, ' × 4 = ', C2, ' × 2'] },
        { estado: { corte: 2 }, texto: 'El aspa ordena esa cuenta: cada diferencia se escribe cruzada y da las partes del otro ingrediente. De la barata van 2 partes y de la cara, 4.', ecuacion: [fr(C1, C2), ' = ', fr('2', '4')] },
        { estado: { corte: 3 }, texto: 'Son 6 partes para 30 kg: cada parte vale 5 kg. De la quinua de S/ 9 van 2 partes.', ecuacion: [O('30'), ' ÷ 6 = 5', SEP, '2 × 5 = ', F('10')] },
      ],
    },
    regla: {
      texto: 'Para que una mezcla salga en una meta, lo que le falta al ingrediente de menor valor lo compensa lo que le sobra al de mayor valor. Por eso las cantidades van en razón inversa a las distancias a la meta: se pone más del que está más cerca. El aspa cruza esas distancias. Vale con precios y con concentraciones.',
      ecuacion: [fr(C1, C2), ' = ', fr([P2, ' − ', PM], [PM, ' − ', P1]), SEP, fr(O('4'), O('2')), ' = ', fr([I('14'), ' − 10'], ['10 − ', I('8')])],
      condicion: 'la meta está entre los dos valores; si queda fuera, ninguna mezcla de esos dos ingredientes la alcanza.',
      voz: 'Más cantidad del que está más cerca.',
      dibujo: fig(aspaFig('S/ 8', 'S/ 14', 'S/ 10', { da: D('14 − 10 = 4'), db: D('10 − 8 = 2'), pie: '4 kg de la de S/ 8 por cada 2 kg de la de S/ 14' })),
    },
    // En el mundo (4k): el cuadrado de Pearson de la formulación de raciones es el aspa (búsqueda del 10 dic: guías de
    // extensión; SEA de la Universidad de Puerto Rico, 2022; maíz con unos 8 % de proteína y torta de soya con unos 44 %).
    mundo: {
      hecho: 'El aspa alimenta al ganado',
      parrafos: [
        'Quien cría cuyes, cerdos o vacas tiene que darles alimento con cierto porcentaje de proteína. El maíz tiene poca proteína, unos 8 de cada 100 partes, y la torta de soya tiene mucha, unos 44 de cada 100.',
        ['Para saber cuánto mezclar de cada uno, los zootecnistas usan un dibujo que llaman cuadrado de Pearson. Es el aspa: ponen los dos porcentajes a un lado, la meta al centro y restan en diagonal.',
          { linea: ['partes de maíz = 44 − meta   ·   partes de soya = meta − 8'] },
          'Con esas partes arman toneladas de alimento sin probar mezcla por mezcla.'],
      ],
      pregunta: {
        texto: 'Con maíz al 8 % de proteína y torta de soya al 44 %, se quiere un alimento al 20 %. ¿En qué razón se mezclan?',
        opciones: [
          { id: 'c', texto: '2 kg de maíz por cada kilo de soya', correcta: true },
          { id: 'inv', texto: '1 kg de maíz por cada 2 kg de soya', error: 'MZ-ASPA', siFuera: 'Las partes 24 y 12 están bien, pero al revés: con más soya la mezcla quedaría cerca del 44 %, y la meta está más cerca del 8 %.' },
          { id: 'mitad', texto: 'La misma cantidad de cada uno', error: 'AR15', siFuera: 'Con partes iguales saldría justo al medio de 8 % y 44 %, que es 26 %. La meta es 20 %, más cerca del maíz.' },
        ],
        porque: 'Al maíz le faltan 12 puntos y a la soya le sobran 24. En el aspa, 24 partes son de maíz y 12 de soya: el doble de maíz, que es el que está más cerca de la meta.',
      },
      fuente: 'Cuadrado de Pearson para balancear raciones: Colorado State University Extension (ficha 1.618) y Ohio State University.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s);
        if (tipo === 1) {
          const q = casoTot(r, ['limonada', 'naranjada']), u = q.cx.u;
          return {
            _tipo: 'total', _q: q, enunciado: enunTot(q), datos: [D_BAL, D_ASPA],
            pasos: [
              { tipo: 'pide', texto: `Piden cuánto va de la mezcla al ${pct(q.p1)} para que todo quede al ${pct(q.m)}.` },
              { tipo: 'datos', texto: `La meta, ${pct(q.m)}, está entre ${pct(q.p1)} y ${pct(q.p2)}: se puede. En total deben ser ${q.T} ${u}.` },
              { tipo: 'regla', texto: 'Las cantidades van en razón inversa a las distancias a la meta: cada diferencia da las partes del ingrediente del otro lado del aspa.', ecuacion: [fr(C1, C2), ' = ', fr('valor 2 − meta', 'meta − valor 1')] },
              { tipo: 'cuentas', texto: `Las distancias son ${q.d2} y ${q.d1}: de la primera van ${q.d2} partes de cada ${q.d1 + q.d2}.`, ecuacion: ecTot(q) },
              { tipo: 'sentido', texto: `Comprueba: de la otra van ${un(u)(q.c2)}. La meta está más cerca de ${pct(q.c1 > q.c2 ? q.p1 : q.p2)}, y de esa mezcla se pone más.` },
            ],
            respuesta: [F(un(u)(q.c1))],
          };
        }
        if (tipo === 2) {
          const q = casoTres(r, ['limonada', 'naranjada']), u = q.cx.u;
          return {
            _tipo: 'tres', _q: q, enunciado: enunTres(q), datos: [D_CONC, D_AGUA, D_ASPA],
            pasos: [
              { tipo: 'pide', texto: `Piden los ${uu(u)} de agua. Hay tres ingredientes: dos mezclas y el agua.` },
              { tipo: 'datos', texto: `Las dos mezclas van en la razón ${q.a} : ${q.b}; el total final es ${q.T} ${u} al ${pct(q.m)}.` },
              { tipo: 'regla', texto: 'Primero se juntan las dos mezclas en una sola, con su concentración. Después, el aspa entre esa mezcla y el agua, que está al 0 %.' },
              { tipo: 'cuentas', texto: `Juntas quedan al ${pct(q.pc)}. Con el agua, las partes son ${q.m} de mezcla y ${q.pc - q.m} de agua.`, ecuacion: ecTres(q) },
              { tipo: 'sentido', texto: `Comprueba: quedan ${un(u)(q.base)} de mezcla al ${pct(q.pc)}, con ${f2(q.base * q.pc / 100)} ${u} de parte pura, que es el ${pct(q.m)} de ${q.T} ${u}.` },
            ],
            respuesta: [F(`${un(u)(q.agua)} de agua`)],
          };
        }
        const q = casoOtro(r, ['maiz', 'mani']);
        return {
          _tipo: 'otro', _q: q, enunciado: `${enunOtro(q)} ¿Cuántos kilos de ${q.cx.b} necesita?`, datos: [D_BAL, D_ASPA],
          pasos: [
            { tipo: 'pide', texto: `Piden los kilos del segundo ingrediente, ${elLa(q.cx.b)}.` },
            { tipo: 'datos', texto: `La meta, ${sol(q.m)}, está entre ${sol(q.p1)} y ${sol(q.p2)}: se puede. Del primero hay ${q.c1} kg.` },
            { tipo: 'regla', texto: 'Las cantidades van en razón inversa a las distancias de cada precio a la meta.', ecuacion: [fr(C1, C2), ' = ', fr([P2, ' − ', PM], [PM, ' − ', P1])] },
            { tipo: 'cuentas', texto: `A cada kilo barato le faltan ${sol(q.d1)} y a cada kilo caro le sobran ${sol(q.d2)}.`, ecuacion: ecOtro(q) },
            { tipo: 'sentido', texto: `Comprueba el balance: ${q.c1} kg × ${q.d1} y ${q.c2} kg × ${q.d2} dan los dos ${sol(q.c1 * q.d1)}. Lo que falta se paga con lo que sobra.` },
          ],
          respuesta: [F(`${kg(q.c2)} de ${q.cx.b}`)],
        };
      },
    },
    // Ahora tú: 0 los kilos de un ingrediente dados los del otro · 1 total fijo con concentraciones · 2 dos mezclas en
    // una razón dada más agua (San Marcos 2023-I: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿la meta está entre los dos?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s);
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoTot(r, ['refresco', 'nectar', 'almibar', 'salmuera']), opcionesTot);
          return { _tipo: 'total', _q: q, pregunta: enunTot(q), datos: [D_BAL, D_ASPA], opciones: ops,
            solucion: { texto: `Las distancias a la meta son ${q.d1} y ${q.d2}. Cruzadas, dan ${q.d2} partes de la primera y ${q.d1} de la segunda.`, ecuacion: ecTot(q) } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoTres(r, ['refresco', 'nectar', 'almibar', 'salmuera']), opcionesTres);
          return { _tipo: 'tres', _q: q, pregunta: enunTres(q), datos: [D_CONC, D_AGUA, D_ASPA], opciones: ops,
            solucion: { texto: `Las dos mezclas juntas quedan al ${pct(q.pc)}. Después, el aspa con el agua al 0 %: ${q.m} partes de mezcla y ${q.pc - q.m} de agua.`, ecuacion: ecTres(q) } };
        }
        const { c: q, ops } = conOpciones(() => casoOtro(r, ['quinua', 'arroz', 'harina', 'avena']), opcionesOtro);
        return { _tipo: 'otro', _q: q, pregunta: `${enunOtro(q)} ¿Cuántos kilos de ${q.cx.b} necesita?`, datos: [D_BAL, D_ASPA], opciones: ops,
          solucion: { texto: `A cada kilo barato le faltan ${sol(q.d1)} y a cada kilo caro le sobran ${sol(q.d2)}: las cantidades van en la razón inversa.`, ecuacion: ecOtro(q) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «La regla del aspa» ----------
  // Comprobados al cargar y aparte: 1 → 1 : 3 · 2 → 1 : 2 · 3 → 12 kg · 4 → 1 : 1 · 5 → 10 L · 6 → 10 kg · 7 → 40 L ·
  // 8 → 10 L · 9 → 15 L · 10 → S/ 8 · 11 → 30 kg (D) · 12 → 7 kg (B) · 13 → 10 L (E) · 14 → S/ 960 (A) · 15 → 10 L (C).
  comprobar('ejemplos de la idea 3', [[(10 - 9) / (9 - 6), 1 / 3], [(50 - 40) / (40 - 20), 1 / 2], [6 * (7 - 5) / (8 - 7), 12], [(20 - 15) / (15 - 10), 1], [5 * (30 - 10) / (40 - 30), 10],
    [40 * (9 - 8) / (9 - 5), 10], [60 * (45 - 25) / (45 - 15), 40], [30 * (60 - 40) / 60, 10], [40 * (50 - 20) / (100 - 20), 15], [(12 * 7 + 4 * 11) / 16, 8],
    [50 * (12 - 9) / (14 - 9), 30], [36 * (16 - 9) / (45 - 9), 7], [50 * (50 - 40) / 50, 10], [(20 + 20 * 4 / 2) * 16, 960], [30 * (35 - 20) / (80 - 35), 10]]);
  const EJEMPLOS_AS = [
    ejemplo({ nivel: 1, titulo: 'La razón de dos arroces', caso: 'rz|6|10|9',
      enunciado: 'Se mezcla arroz de S/ 6 el kilo con arroz de S/ 10 para que salga a S/ 9. ¿En qué razón van el de S/ 6 y el de S/ 10?',
      datos: [D_ASPA],
      figura: fig(aspaFig('S/ 6', 'S/ 10', 'S/ 9', { da: '?', db: '?' })),
      solucion: [{ texto: 'Las distancias a la meta son 3 y 1. Cruzadas: del de S/ 6 va 1 parte y del de S/ 10 van 3.', ecuacion: [fr(C1, C2), ' = ', fr([I('10'), ' − 9'], ['9 − ', I('6')]), ' = ', fr(F('1'), F('3'))] }],
      respuesta: [F('1 : 3')] }),
    ejemplo({ nivel: 1, titulo: 'La razón de dos néctares', caso: 'rz|20|50|40',
      enunciado: 'Se mezcla néctar al 20 % de pulpa con néctar al 50 % para que quede al 40 %. ¿En qué razón van el del 20 % y el del 50 %?',
      datos: [D_ASPA],
      solucion: [{ texto: 'Con concentraciones va igual. Las distancias a la meta son 20 y 10; cruzadas, 10 partes del primero y 20 del segundo.', ecuacion: [fr(C1, C2), ' = ', fr([I('50'), ' − 40'], ['40 − ', I('20')]), ' = ', fr('10', '20'), ' = ', fr(F('1'), F('2'))] }],
      respuesta: [F('1 : 2')] }),
    ejemplo({ nivel: 1, titulo: 'Kilos del segundo', caso: 'o|6|5|8|7',
      enunciado: 'Hay 6 kg de maíz de S/ 5 el kilo. ¿Cuántos kilos de maíz de S/ 8 hay que mezclarle para que salga a S/ 7 el kilo?',
      datos: [D_BAL, D_ASPA],
      solucion: [{ texto: 'A cada kilo de S/ 5 le faltan S/ 2 y a cada kilo de S/ 8 le sobra S/ 1: hacen falta 2 kilos caros por cada kilo barato.', ecuacion: [fr(O('6'), C2), ' = ', fr([I('8'), ' − 7'], ['7 − ', I('5')]), ' = ', fr('1', '2'), SEP, C2, ' = ', F('12')] }],
      respuesta: [F('12 kg')] }),
    ejemplo({ nivel: 1, titulo: 'La meta al medio', caso: 'rz|10|20|15',
      enunciado: 'Se mezclan pasas de S/ 10 el kilo con pasas de S/ 20 para que salgan a S/ 15. ¿En qué razón van?',
      datos: [D_ASPA],
      solucion: [{ texto: 'La meta está justo al medio: las dos distancias son 5. Solo en este caso va la misma cantidad de cada una.', ecuacion: [fr(C1, C2), ' = ', fr([I('20'), ' − 15'], ['15 − ', I('10')]), ' = ', fr('5', '5'), ' = ', fr(F('1'), F('1'))] }],
      respuesta: [F('1 : 1'), ': partes iguales'] }),
    ejemplo({ nivel: 1, titulo: 'Litros del más cargado', caso: 'o|5|10|40|30',
      enunciado: 'Hay 5 L de limonada al 10 % de zumo. ¿Cuántos litros de limonada al 40 % hay que agregarle para que quede al 30 %?',
      datos: [D_BAL, D_ASPA],
      solucion: [{ texto: 'A la primera le faltan 20 puntos y a la segunda le sobran 10: va el doble de la segunda.', ecuacion: [fr(O('5'), C2), ' = ', fr([I('40'), ' − 30'], ['30 − ', I('10')]), ' = ', fr('10', '20'), SEP, C2, ' = ', F('10')] }],
      respuesta: [F('10 L')] }),
    ejemplo({ nivel: 2, titulo: 'Cuarenta kilos de mezcla', caso: 't|40|5|9|8',
      enunciado: 'Se quiere 40 kg de mezcla a S/ 8 el kilo con trigo de S/ 5 y trigo de S/ 9. ¿Cuántos kilos van del trigo de S/ 5?',
      datos: [D_BAL, D_ASPA],
      figura: fig(aspaFig('S/ 5', 'S/ 9', 'S/ 8', { da: D('9 − 8 = 1'), db: D('8 − 5 = 3'), pie: '40 kg en total' })),
      solucion: [{ texto: 'El aspa da 1 parte del de S/ 5 y 3 partes del de S/ 9: 4 partes en total.', ecuacion: [fr(C1, C2), ' = ', fr([I('9'), ' − 8'], ['8 − ', I('5')]), ' = ', fr('1', '3')] },
        { texto: 'Cada parte vale 10 kg.', ecuacion: [O('40'), ' ÷ 4 = 10', SEP, '1 × 10 = ', F('10')] }],
      respuesta: [F('10 kg')] }),
    ejemplo({ nivel: 2, titulo: 'Sesenta litros al 25 %', caso: 't|60|15|45|25',
      enunciado: 'Se quiere 60 L de refresco al 25 % de zumo mezclando uno al 15 % con otro al 45 %. ¿Cuántos litros van del que está al 15 %?',
      datos: [D_BAL, D_ASPA],
      solucion: [{ texto: 'Las distancias son 10 y 20. Cruzadas: 20 partes del primero y 10 del segundo, o 2 y 1.', ecuacion: [fr(C1, C2), ' = ', fr([I('45'), ' − 25'], ['25 − ', I('15')]), ' = ', fr('20', '10')] },
        { texto: 'Del primero van 2 de cada 3 partes.', ecuacion: [fr('2', '3'), ' × ', O('60'), ' = ', F('40')] }],
      respuesta: [F('40 L')] }),
    ejemplo({ nivel: 2, titulo: 'El aspa con agua', caso: 't|30|0|60|40',
      enunciado: 'Se quiere 30 L de refresco al 40 % de zumo mezclando un concentrado al 60 % con agua. ¿Cuántos litros de agua van?',
      datos: [D_ASPA, D_AGUA],
      figura: fig(Object.assign(aspaFig('agua 0 %', '60 %', '40 %', { cab: 'zumo', da: D('60 − 40 = 20'), db: D('40 − 0 = 40'), pie: '30 L de refresco en total' }), { nota: ['abajo, el concentrado al 60 %'] })),
      solucion: [{ texto: 'El agua entra al aspa con 0 %. Salen 20 partes de agua y 40 de concentrado: 1 y 2.', ecuacion: [fr('agua', 'concentrado'), ' = ', fr([I('60'), ' − 40'], ['40 − ', I('0')]), ' = ', fr('1', '2')] },
        { texto: 'El agua es 1 de cada 3 partes.', ecuacion: [fr('1', '3'), ' × ', O('30'), ' = ', F('10')] }],
      respuesta: [F('10 L de agua')] }),
    ejemplo({ nivel: 2, titulo: 'El aspa con pulpa pura', caso: 't|40|20|100|50',
      enunciado: 'Se quiere 40 L de néctar al 50 % de pulpa mezclando néctar al 20 % con pulpa pura. ¿Cuántos litros de pulpa pura van?',
      datos: [D_ASPA, D_100],
      solucion: [{ texto: 'La pulpa pura entra al aspa con 100 %. Las distancias son 30 y 50: van 50 partes de néctar y 30 de pulpa.', ecuacion: [fr('néctar', 'pulpa'), ' = ', fr([I('100'), ' − 50'], ['50 − ', I('20')]), ' = ', fr('50', '30')] },
        { texto: 'La pulpa es 30 de cada 80 partes.', ecuacion: [fr('30', '80'), ' × ', O('40'), ' = ', F('15')] }],
      respuesta: [F('15 L de pulpa')] }),
    ejemplo({ nivel: 2, titulo: 'Comprobar con el balance', caso: 'pm|12|7|4|11',
      enunciado: 'Se mezclan 12 kg de habas de S/ 7 el kilo con 4 kg de habas de S/ 11. Comprueba con el balance a cuánto sale el kilo.',
      datos: [D_BAL],
      solucion: [{ texto: 'La razón de cantidades es 12 a 4, o 3 a 1: las distancias a la meta van al revés, 1 y 3. Entre 7 y 11 hay 4: la meta está a 1 del 7.', ecuacion: [I('7'), ' + 1 = ', F('8')] },
        { texto: 'Balance: lo que falta en un saco es lo que sobra en el otro.', ecuacion: [O('12'), ' × 1 = ', O('4'), ' × 3'] }],
      respuesta: [F('S/ 8 el kilo')] }),
    ejemplo({ nivel: 3, titulo: 'Cincuenta kilos de quinua', caso: 't|50|9|14|12',
      enunciado: 'Se quiere 50 kg de mezcla a S/ 12 el kilo con quinua de S/ 9 y quinua de S/ 14. ¿Cuántos kilos van de la quinua de S/ 14?',
      datos: [D_BAL, D_ASPA],
      alternativas: ['20 kg', '25 kg', '3 kg', '30 kg', '6 kg'], correcta: '30 kg',
      errores: { '20 kg': 50 * 2 / 5, '25 kg': 50 / 2, '3 kg': 12 - 9, '6 kg': (12 - 9) * (14 - 12) },
      solucion: [{ texto: 'Las distancias a la meta son 3 y 2. Cruzadas: 2 partes de la de S/ 9 y 3 partes de la de S/ 14.', ecuacion: [fr(C1, C2), ' = ', fr([I('14'), ' − 12'], ['12 − ', I('9')]), ' = ', fr('2', '3')] },
        { texto: 'De la de S/ 14 van 3 de cada 5 partes.', ecuacion: [fr('3', '5'), ' × ', O('50'), ' = ', F('30')] }],
      explica: '**A** da los kilos de la otra quinua, 20; **B** reparte mitad y mitad, y saldría a S/ 11,50; **C** da la distancia, 3, que son soles y no kilos, y **E** multiplica las dos distancias.',
      respuesta: [{ negrita: 'D' }, ', ', F('30 kg')] }),
    ejemplo({ nivel: 3, titulo: 'Alimento para cuyes', caso: 't|36|9|45|16',
      enunciado: 'Se quiere 36 kg de alimento con 16 % de proteína mezclando maíz, que tiene 9 %, con torta de soya, que tiene 45 %. ¿Cuántos kilos de torta de soya van?',
      datos: [D_BAL, D_ASPA],
      alternativas: ['29 kg', '7 kg', '18 kg', '16 kg', '5,76 kg'], correcta: '7 kg',
      errores: { '29 kg': 36 * 29 / 36, '18 kg': 36 / 2, '16 kg': 16, '5,76 kg': 0.16 * 36 },
      solucion: [{ texto: 'Las distancias a la meta son 7 y 29. Cruzadas: 29 partes de maíz y 7 de torta de soya, 36 partes en total.', ecuacion: [fr('maíz', 'soya'), ' = ', fr([I('45'), ' − 16'], ['16 − ', I('9')]), ' = ', fr('29', '7')] },
        { texto: 'Como son 36 kg, cada parte es 1 kg.', ecuacion: [fr('7', '36'), ' × ', O('36'), ' = ', F('7')] }],
      explica: '**A** da los kilos de maíz, 29; **C** reparte mitad y mitad, y saldría al 27 %; **D** lee la meta, 16 %, como kilos, y **E** da el 16 % de 36 kg, que es la proteína de todo el alimento.',
      respuesta: [{ negrita: 'B' }, ', ', F('7 kg')] }),
    ejemplo({ nivel: 3, titulo: 'Dos néctares y agua', caso: '3|50|30|60|1|2|40',
      enunciado: 'Se mezclan néctar al 30 % y al 60 % de pulpa en la razón 1 : 2, y se agrega agua hasta tener 50 L al 40 %. ¿Cuántos litros de agua se agregan?',
      datos: [D_CONC, D_AGUA, D_ASPA],
      alternativas: ['40 L', '5,56 L', '5 L', '20 L', '10 L'], correcta: '10 L',
      errores: { '40 L': 50 - 10, '5,56 L': 50 * 5 / 45, '5 L': 50 * 10 / 100, '20 L': 0.4 * 50 },
      solucion: [{ texto: 'Primero, los dos néctares juntos: con 1 L y 2 L quedan al 50 %.', ecuacion: [fr([O('1'), ' × ', I('30'), ' + ', O('2'), ' × ', I('60')], [O('1'), ' + ', O('2')]), ' = 50'] },
        { texto: 'Después, el aspa entre esa mezcla al 50 % y el agua al 0 %: 40 partes de mezcla y 10 de agua.', ecuacion: ['agua = ', fr('10', '50'), ' × ', O('50'), ' = ', F('10')] }],
      explica: '**A** da los litros de néctar, 40; **B** promedia 30 % y 60 % sin la razón y usa 45 %: 50 × 5 ÷ 45 ≈ 5,56; **C** toma los 10 puntos como el 10 % de 50 L, y **D** da la pulpa del final, el 40 % de 50 L.',
      respuesta: [{ negrita: 'E' }, ', ', F('10 L')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que cuesta la mezcla', caso: 'o|20|12|18|16',
      enunciado: 'A 20 kg de café de S/ 12 el kilo se le agrega café de S/ 18 hasta que la mezcla sale a S/ 16 el kilo. ¿Cuánto costó toda la mezcla?',
      datos: [D_BAL, D_ASPA, D_PM],
      alternativas: ['S/ 960', 'S/ 480', 'S/ 720', 'S/ 640', 'S/ 900'], correcta: 'S/ 960',
      errores: { 'S/ 480': (20 + 10) * 16, 'S/ 720': 40 * 18, 'S/ 640': 40 * 16, 'S/ 900': 60 * 15 },
      solucion: [{ texto: 'Las distancias son 4 y 2: por cada kilo de S/ 12 van 2 kilos de S/ 18.', ecuacion: [fr(O('20'), C2), ' = ', fr([I('18'), ' − 16'], ['16 − ', I('12')]), ' = ', fr('2', '4'), SEP, C2, ' = 40'] },
        { texto: 'Son 60 kg, y cada uno sale a S/ 16.', ecuacion: [O('60'), ' × 16 = ', F('960')] }],
      explica: '**B** pone el aspa al revés, 10 kg del caro: 30 × 16 = 480; **C** da solo el costo del café de S/ 18: 40 × 18 = 720; **D** olvida los 20 kg del inicio: 40 × 16 = 640, y **E** usa el promedio simple, S/ 15: 60 × 15 = 900.',
      respuesta: [{ negrita: 'A' }, ', ', F('S/ 960')] }),
    ejemplo({ nivel: 3, titulo: 'Subir con una más cargada', caso: 'o|30|20|80|35',
      enunciado: 'Hay 30 L de naranjada al 20 % de zumo. ¿Cuántos litros de naranjada al 80 % hay que agregarle para que quede al 35 %?',
      datos: [D_BAL, D_ASPA],
      alternativas: ['90 L', '15 L', '10 L', '30 L', '4,5 L'], correcta: '10 L',
      errores: { '90 L': 30 * 45 / 15, '15 L': 35 - 20, '30 L': 30, '4,5 L': 0.15 * 30 },
      solucion: [{ texto: 'A la primera le faltan 15 puntos y a la segunda le sobran 45: basta un tercio de la segunda.', ecuacion: [fr(O('30'), C2), ' = ', fr([I('80'), ' − 35'], ['35 − ', I('20')]), ' = ', fr('45', '15')] },
        { texto: 'La segunda cantidad es la tercera parte de la primera.', ecuacion: [C2, ' = ', O('30'), ' × 15 ÷ 45 = ', F('10')] }],
      explica: '**A** pone la razón al revés: 30 × 45 ÷ 15 = 90; **B** lee los 15 puntos que faltan como litros; **D** pone la misma cantidad, y saldría al 50 %, y **E** toma el 15 % de 30 L: 4,5.',
      respuesta: [{ negrita: 'C' }, ', ', F('10 L')] }),
  ];
  aspa.ejemplos = EJEMPLOS_AS;
  juntar('aspa', EJEMPLOS_AS, ['t|30|9|15|13']);

  // ====================================================================================================================
  // ---------- Idea 4: retirar y reponer ----------
  // Objeto de la primera pantalla: el bidón de refresco del quiosco (20 L al 40 % de zumo). Cambia: los litros que se
  // sacan y se completan con agua. · Permanece: el total, 20 L. · Progresa: el zumo que queda. · Se reserva: repetir la
  // operación (Predice). · Debe verse: al sacar mezcla sale zumo en la misma proporción.
  const BT = 20, BP = 40;
  const D_HOMO = 'En una mezcla bien removida, al sacar una fracción de ella sale esa misma fracción de la parte pura.';
  const bidonFig = x => { const z = BT * BP / 100 * (1 - x / BT); return fig({ escenas: [fila([it('bidon', 'Bidón del quiosco', [D(lt(BT)), V(`${pct(z / BT * 100)} de zumo`)])]),
    { escena: 'tiras', max: BT, tiras: [{ rotulo: 'Antes: 20 L al 40 %', total: BT, puro: 8, texto: '8 L de zumo' }, { rotulo: `Se sacan ${lt(x)} y se completa con agua`, total: BT, puro: z, texto: `${lt(z)} de zumo` }] }] }); };
  const FRS = [[1, 2], [1, 4], [1, 5], [1, 10], [2, 5], [3, 10], [3, 4], [1, 3], [2, 3]];
  function casoRR(r, ids, veces, idea = 'retirar-reponer') {
    for (let i = 0; i < 1500; i++) {
      const id = r.elegir(ids), cx = CTX_C[id], T = r.elegir([10, 20, 30, 40, 50, 60, 80, 100]), p0 = r.elegir([20, 30, 40, 50, 60, 80]), [a, b] = r.elegir(FRS), [a2, b2] = veces === 3 ? r.elegir(FRS) : [a, b];
      const x1 = T * a / b, x2 = T * a2 / b2, puro0 = T * p0 / 100, k1 = 1 - a / b, k2 = 1 - a2 / b2;
      const p1 = p0 * k1, pf = veces === 1 ? p1 : p0 * k1 * k2, purof = T * pf / 100;
      if (!entero(x1) || !entero(x2) || !exacto(pf, 1) || !exacto(p1, 1) || !exacto(purof, 1) || (veces === 3 && x1 === x2) || usado(idea, `rr|${veces}|${T}|${p0}|${x1}|${x2}`)) continue;
      return { id, cx, T, p0, x1, x2, k1, k2, puro0, p1, pf, purof, veces, puro1: puro0 * k1 };
    }
    throw new Error('casoRR');
  }
  const inicioRR = q => `De un bidón con ${q.T} L de ${q.cx.que} al ${pct(q.p0)} de ${q.cx.puro} ${q.x1 === 1 ? 'se saca' : 'se sacan'} ${q.x1} L y se completa con agua.`;
  const enunRR = q => (q.veces === 1 ? `${inicioRR(q)} ¿Qué concentración queda?`
    : q.veces === 2 ? `${inicioRR(q)} Se remueve y se hace lo mismo otra vez. ¿Qué concentración queda?`
      : `${inicioRR(q)} Después ${q.x2 === 1 ? 'se saca' : 'se sacan'} ${q.x2} L y se vuelve a completar. ¿Cuántos litros de ${q.cx.puro} quedan?`);
  function opcionesRR(q) {
    const f1 = 1 - q.k1, f2_ = 1 - q.k2;
    if (q.veces === 1) return opciones(q.pf, [
      { id: 'igual', valor: q.p0, error: 'MZ-IGUAL', siFuera: v => `El total sí vuelve a ser ${q.T} L, pero no queda al ${v}: con los ${q.x1} L que salieron se fue parte ${delP(q.cx)}, y el agua no ${loP(q.cx)} repone.` },
      { id: 'sale', valor: q.p0 * f1, error: 'AT-CUAL', siFuera: v => `Tomar la fracción ${q.x1}/${q.T} de ${pct(q.p0)} da ${v}: eso es lo que se fue. Queda lo demás.` },
      { id: 'resta', valor: q.p0 - q.x1, error: 'MZ-RESTA', siFuera: v => `La concentración sí baja, pero restar los ${q.x1} L al ${pct(q.p0)} da ${v}: litros y porcentajes no se restan. Se multiplica por la fracción que queda.` },
      { id: 'puntos', valor: q.p0 - f1 * 100, error: 'MZ-PROP', siFuera: v => `Salió el ${pct(f1 * 100)} del bidón, bien, pero restarlo como puntos al ${pct(q.p0)} da ${v}: salió esa fracción de la parte pura, no esos puntos.` },
    ], pct, 4, { max: 100 });
    if (q.veces === 2) return opciones(q.pf, [
      { id: 'resta', valor: q.p0 * (1 - 2 * f1), error: 'MZ-RESTA', min: 0, siFuera: v => `La primera vez sí se pierden ${f2(q.p0 * f1)} puntos, pero restar lo mismo otra vez da ${v}: la segunda vez sale menos ${q.cx.puro}, porque la mezcla ya está más aguada.` },
      { id: 'una', valor: q.p1, error: 'AT-CUAL', siFuera: v => `Tras la primera vez queda al ${v}, bien hallado. Falta la segunda: se vuelve a multiplicar por la fracción que queda.` },
      { id: 'igual', valor: q.p0, error: 'MZ-IGUAL', siFuera: v => `El total sí vuelve a ser ${q.T} L cada vez, pero no queda al ${v}: con cada retiro se va parte ${delP(q.cx)}, y el agua no ${loP(q.cx)} repone.` },
      { id: 'mitad', valor: q.p0 * q.k1 / 2, error: 'MZ-PROP', siFuera: v => `La primera vez está bien, pero dividir entre 2 por ser la segunda vez da ${v}: se multiplica otra vez por la fracción que queda, no entre el número de veces.` },
    ], pct, 4, { max: 100, min: 0 });
    return opciones(q.purof, [
      { id: 'resta', valor: q.puro0 * (1 - f1 - f2_), error: 'MZ-RESTA', siFuera: v => `Restar ${delP(q.cx)} del inicio lo de cada retiro da ${v}, pero el segundo retiro se toma de lo que quedaba, que ya tenía menos ${q.cx.puro}.` },
      { id: 'una', valor: q.puro1, error: 'AT-CUAL', siFuera: v => `Tras el primer retiro quedan ${v}, bien hallado. Falta el segundo: sale la fracción ${q.x2}/${q.T} de eso.` },
      { id: 'salen', valor: q.puro0 * f1 * f2_, error: 'AT-CUAL', siFuera: v => `Multiplicar por las fracciones está bien, pero con las que salen da ${v}: se multiplica por las fracciones que quedan en el bidón.` },
      { id: 'dos', valor: q.puro0 * q.k2, error: 'AT-CUAL', siFuera: v => `Contar solo el segundo retiro da ${v}: antes ya se había ido parte ${delP(q.cx)} con el primero.` },
    ], lt);
  }
  const frK = (x, T) => fr(`${T} − ${x}`, String(T));
  const ecRR = q => (q.veces === 1 ? [I(pct(q.p0)), ' × ', frK(q.x1, q.T), ' = ', F(pct(q.pf))]
    : q.veces === 2 ? [I(pct(q.p0)), ' × ', frK(q.x1, q.T), ` = ${pct(q.p1)}`, SEP, `${pct(q.p1)} × `, frK(q.x1, q.T), ' = ', F(pct(q.pf))]
      : [I(f2(q.p0 / 100)), ' × ', O(q.T), ` = ${f2(q.puro0)}`, SEP, `${f2(q.puro0)} × `, frK(q.x1, q.T), ` = ${f2(q.puro1)}`, SEP, `${f2(q.puro1)} × `, frK(q.x2, q.T), ' = ', F(lt(q.purof))]);
  const solRR = q => ({ texto: q.veces === 3 ? `Hay ${f2(q.puro0)} L de ${q.cx.puro}. Con cada retiro queda la fracción que no salió, y el segundo se toma de lo que dejó el primero.`
    : `Al sacar ${q.x1} L de ${q.T} L queda la fracción (${q.T} − ${q.x1})/${q.T} de la parte pura${q.veces === 2 ? ', y la segunda vez se multiplica de nuevo' : ''}. El agua devuelve el total.`, ecuacion: ecRR(q) });

  const retirar = {
    id: 'retirar-reponer',
    titulo: 'Retirar y reponer',
    pregunta: '¿Cuánto zumo queda si sacas y completas con agua?',
    temas: ['Concentración de una mezcla'],
    pieza: PZ,
    aprendizaje: 'Al sacar mezcla sale la parte pura en la misma proporción; al completar con agua, la concentración se multiplica por la fracción que quedó.',
    actividad: 'Sacar refresco de un bidón, completar con agua y ver cuánto zumo queda.',
    lee: {
      tarjetas: [
        { titulo: 'El bidón del quiosco', texto: 'En el quiosco hay un bidón con refresco ya preparado. Antes de servir se remueve, para que el zumo quede repartido por igual: así cada vaso sale con el mismo sabor.' },
        { titulo: 'Sacar y completar', texto: 'Sacar refresco y echar agua son dos acciones distintas. Al sacar, baja lo que hay en el bidón. Al completar con agua, el bidón vuelve a estar lleno, pero el agua no trae zumo.',
          pieza: PZ, dibujo: fig(fila([it('jarra', 'Lo que entra', ['agua'], { tam: 0.75, tono: 0.06 }), it('bidon', 'Bidón', [D('20 L')]), it('jarra', 'Lo que se saca', ['refresco'], { tam: 0.75 })], ['→', '→'])) },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cuántos litros se sacan y se completan con agua. Mira en las tiras cuánto zumo había antes y cuánto queda después, aunque el bidón siga teniendo los mismos litros.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El bidón del quiosco tiene 20 L de refresco al 40 % de zumo. Se saca una parte y se completa con agua.',
      mision: {
        texto: 'Saca refresco y completa con agua hasta dejarlo justo al 30 %.',
        logrado: v => v.X === 5,
        bien: ['Listo: salió la cuarta parte del refresco, y con ella la cuarta parte del zumo.'],
        pista: 'Para quedar al 30 % deben quedar 6 L de zumo de los 8 L.',
      },
      voz: 'El bidón sigue lleno, pero mira el zumo.',
      leyenda: [
        { s: O('20 L'), t: 'el total del bidón: no cambia' },
        { s: I('%'), t: 'la concentración de zumo' },
        { s: 'tira', t: 'la parte oscura es el zumo' },
      ],
      controles: [
        { id: 'X', etiqueta: 'Litros que se sacan y se completan con agua', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'L', decimales: 0 },
      ],
      dibujo: v => bidonFig(v.X),
      lectura: v => { const z = 8 * (1 - v.X / BT); return [`quedan ${lt(z)} de zumo en `, O('20 L'), ' → ', I(pct(z / BT * 100))]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'De los 20 L de refresco al 40 % se saca la mitad y se completa con agua. Se remueve, y se hace lo mismo otra vez. ¿Qué concentración de zumo queda?',
      datos: ['Bidón: 20 L de refresco, al 40 % de zumo.', 'Cada vez se sacan 10 L y se completa con 10 L de agua.', 'Se hace dos veces.'],
      voz: 'Ahora la operación se repite.',
      opciones: [
        { id: 'c', texto: '10 %', correcta: true },
        { id: 'resta', texto: '0 %', error: 'MZ-RESTA', siFuera: 'La primera vez sí se pierden 20 puntos. Pero la segunda vez no se pierden otros 20: se saca la mitad de un refresco que ya tiene menos zumo.' },
        { id: 'una', texto: '20 %', error: 'AT-CUAL', siFuera: 'Tras la primera vez queda al 20 %, bien pensado. Falta la segunda vez: vuelve a salir la mitad del zumo que quedaba.' },
        { id: 'igual', texto: '40 %', error: 'MZ-IGUAL', siFuera: 'El bidón sí vuelve a tener 20 L cada vez, pero lo que entra es agua: el zumo que salió en los vasos no regresa.' },
      ],
      dibujo: fig({ escena: 'tiras', max: BT, tiras: [{ rotulo: 'Al inicio: 20 L al 40 %', total: BT, puro: 8, texto: '8 L de zumo' }, { rotulo: 'Después de dos veces: 20 L', total: BT, puro: 0, texto: '? de zumo' }] }),
      revelar: fig({ escena: 'tiras', max: BT, tiras: [{ rotulo: 'Al inicio: 20 L al 40 %', total: BT, puro: 8, texto: '8 L de zumo' }, { rotulo: 'Después de dos veces: 20 L', total: BT, puro: 2, texto: S('2 L de zumo') }], nota: [S('2 de 20: el 10 %')] }),
      coincide: 'Coincide: de los 8 L de zumo queda la mitad de la mitad, 2 L, en 20 L.',
      noCoincide: 'Revisemos: después de la primera vez, ¿cuánto zumo hay en el bidón? De ahí sale la segunda mitad.',
    },
    mira: {
      haz: ['Saca 10 L y completa con agua', 'Repite el cambio', 'Mide lo que quedó'],
      pieza: PZ,
      datos: { escena: 'tiras', max: BT, tiras: [{ rotulo: 'Al inicio: 20 L al 40 %', total: BT, puro: 8, texto: '8 L de zumo' }, { rotulo: 'Tras la primera vez', total: BT, puro: 4, texto: '4 L de zumo', desde: 1 }, { rotulo: 'Tras la segunda vez', total: BT, puro: 2, texto: '2 L de zumo', desde: 2 }], nota: [S('2 de 20: el 10 %', 3)] },
      voz: 'Cada vez sale la mitad de lo que hay.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Al inicio hay 8 L de zumo: el 40 % de los 20 L.', ecuacion: [I('0,40'), ' × ', O('20'), ' = 8'] },
        { estado: { corte: 1 }, texto: 'Al sacar 10 L sale la mitad de todo, y con ella la mitad del zumo: quedan 4 L. El agua que completa el bidón no trae zumo.', ecuacion: ['8 × ', fr('1', '2'), ' = 4'] },
        { estado: { corte: 2 }, texto: 'La segunda vez sale la mitad de lo que hay ahora, que son 4 L de zumo y no 8. Quedan 2 L.', ecuacion: ['4 × ', fr('1', '2'), ' = 2'] },
        { estado: { corte: 3 }, texto: 'En los 20 L quedan 2 L de zumo: el 10 %. Cada vez, la concentración se multiplicó por la fracción que quedó en el bidón.', ecuacion: [I('40 %'), ' × ', fr('1', '2'), ' × ', fr('1', '2'), ' = ', F('10 %')] },
      ],
    },
    regla: {
      texto: 'Una mezcla bien removida es igual en todas sus partes: al sacar una fracción de ella, sale esa misma fracción de la parte pura. Si después se completa con agua, el total vuelve a ser el de antes y la concentración queda multiplicada por la fracción que no salió. Si se repite, se multiplica otra vez: no se resta.',
      ecuacion: ['concentración nueva = concentración × fracción que queda', SEP, I('40 %'), ' × ', fr('15', O('20')), ' = 30 %'],
      condicion: 'la mezcla está bien removida y se completa con agua hasta el mismo total; si se completa con otra mezcla, se suma la parte pura que esa trae.',
      voz: 'Multiplica por lo que queda, cada vez.',
      dibujo: bidonFig(5),
    },
    // En el mundo (4k): las diluciones en serie de un laboratorio de microbiología (OpenStax, Microbiology, 9.1: conteo en
    // placa con diluciones seriadas de diez en diez). De memoria, sin abrir la página el 10 dic: redacción cauta.
    mundo: {
      hecho: 'En el laboratorio se diluye de diez en diez',
      parrafos: [
        'Para contar las bacterias de una muestra de agua o de leche, en un laboratorio no pueden mirar la muestra tal cual, porque en una sola gota suele haber demasiadas para contarlas una por una.',
        ['Por eso pasan 1 mililitro de la muestra a un tubo con 9 mililitros de agua limpia, y lo remueven bien. De ese tubo pasan 1 mililitro a otro tubo igual, y repiten lo mismo varias veces.',
          { linea: ['en cada tubo queda 1/10 de la concentración del tubo anterior'] },
          'A esa cadena de tubos la llaman dilución en serie, y al final multiplican lo que cuentan para saber cuánto había al inicio.'],
      ],
      pregunta: {
        texto: 'Después de tres tubos seguidos, ¿qué fracción de la concentración de la muestra queda en el último tubo?',
        opciones: [
          { id: 'c', texto: 'Un milésimo', correcta: true },
          { id: 'suma', texto: 'Tres décimos', error: 'MZ-SUMA', siFuera: 'En cada tubo sí queda un décimo, pero los tres décimos no se suman: cada décimo se toma del tubo anterior, que ya estaba diluido.' },
          { id: 'resta', texto: 'Siete décimos', error: 'MZ-RESTA', siFuera: 'Eso sería quitar un décimo tres veces. En cada tubo no se quita un décimo: queda solo un décimo de lo que había.' },
        ],
        porque: 'Cada tubo deja un décimo del anterior, y esas fracciones se multiplican: un décimo de un décimo de un décimo es un milésimo.',
      },
      fuente: 'OpenStax, Microbiology, sección 9.1: conteo de bacterias con diluciones en serie de diez en diez.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s), q = casoRR(r, ['limonada', 'naranjada'], tipo === 1 ? 2 : tipo === 2 ? 3 : 1);
        return {
          _tipo: `rr${q.veces}`, _q: q, enunciado: enunRR(q), datos: [D_HOMO, D_AGUA, q.veces === 3 ? D_PURO : D_CONC],
          pasos: [
            { tipo: 'pide', texto: q.veces === 3 ? `Piden cuántos litros de ${q.cx.puro} quedan al final, después de los dos retiros.` : `Piden la concentración de ${q.cx.puro} al final${q.veces === 2 ? ', después de las dos veces' : ''}.` },
            { tipo: 'datos', texto: `El bidón tiene ${q.T} L al ${pct(q.p0)}. ${q.veces === 3 ? `Se sacan ${q.x1} L y después ${q.x2} L` : `Se sacan ${q.x1} L${q.veces === 2 ? ' cada vez' : ''}`}, y siempre se completa con agua.` },
            { tipo: 'regla', texto: 'Al sacar una fracción de la mezcla sale esa misma fracción de la parte pura. El agua devuelve el total, pero no la parte pura: se multiplica por la fracción que queda.', ecuacion: ['concentración nueva = concentración × fracción que queda'] },
            { tipo: 'cuentas', texto: q.veces === 3 ? `Primero, la parte pura del inicio. Después se multiplica por lo que queda tras cada retiro.` : `Queda la fracción (${q.T} − ${q.x1})/${q.T} del bidón${q.veces === 2 ? ', y se aplica dos veces: la segunda, sobre lo que dejó la primera' : ''}.`, ecuacion: ecRR(q) },
            { tipo: 'sentido', texto: q.veces === 3 ? `Quedan ${lt(q.purof)} de los ${lt(q.puro0)} del inicio: menos, como debe ser, y el bidón sigue con ${q.T} L.` : `Bajó de ${pct(q.p0)} a ${pct(q.pf)}. El bidón tiene los mismos ${q.T} L, pero menos ${q.cx.puro}.` },
          ],
          respuesta: [F(q.veces === 3 ? `${lt(q.purof)} de ${q.cx.puro}` : `${pct(q.pf)} de ${q.cx.puro}`)],
        };
      },
    },
    // Ahora tú: 0 una vez · 1 dos veces iguales · 2 los litros puros que quedan tras dos retiros distintos (examen).
    ahoraTu: {
      pieza: PZ,
      voz: '¿Qué fracción queda en el bidón?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s);
        const { c: q, ops } = conOpciones(() => casoRR(r, ['refresco', 'nectar'], tipo === 1 ? 2 : tipo === 2 ? 3 : 1), opcionesRR);
        return { _tipo: `rr${q.veces}`, _q: q, pregunta: enunRR(q), datos: [D_HOMO, D_AGUA, q.veces === 3 ? D_PURO : D_CONC], opciones: ops, solucion: solRR(q) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Retirar y reponer» ----------
  // Comprobados al cargar y aparte: 1 → 2,5 L · 2 → 18 L · 3 → 32 % · 4 → 4/5 · 5 → 30 % · 6 → 32 % · 7 → 20 % · 8 → 16 L ·
  // 9 → 30 % · 10 → 50 % · 11 → 10 % (A) · 12 → 12 L (C) · 13 → 50 % (B) · 14 → 12 L (E) · 15 → 44 % (D).
  comprobar('ejemplos de la idea 4', [[0.5 * 5, 2.5], [0.6 * 40 * 30 / 40, 18], [40 * 8 / 10, 32], [(30 - 6) / 30, 4 / 5], [0.3 * 30 / 30 * 100, 30], [50 * 0.8 * 0.8, 32], [40 * (40 / 60) * (45 / 60), 20],
    [0.25 * 80 * 64 / 80, 16], [24 / (20 / 25), 30], [(12 * 0.75 + 0.2 * 5) / 20 * 100, 50], [80 * 0.5 * 0.5 * 0.5, 10], [30 * 0.8 * 0.5, 12], [32 / 0.64, 50], [40 * (1 - 35 / 50), 12], [(6 * 0.8 + 4) / 20 * 100, 44]]);
  const EJEMPLOS_RR = [
    ejemplo({ nivel: 1, titulo: 'El zumo que sale', caso: 'sale|20|50|5',
      enunciado: 'Un bidón tiene 20 L de refresco al 50 % de zumo, bien removido. Se sirven 5 L. ¿Cuántos litros de zumo salieron en lo servido?',
      datos: [D_HOMO, D_PURO],
      solucion: [{ texto: 'Lo servido tiene la misma concentración que el bidón: la mitad de esos 5 L es zumo.', ecuacion: [I('0,50'), ' × ', O('5'), ' = ', F('2,5')] }],
      respuesta: [F('2,5 L de zumo')] }),
    ejemplo({ nivel: 1, titulo: 'El zumo que queda', caso: 'queda|40|60|10',
      enunciado: 'De 40 L de néctar al 60 % de pulpa se sacan 10 L. ¿Cuántos litros de pulpa quedan en el bidón?',
      datos: [D_HOMO, D_PURO],
      solucion: [{ texto: 'Había 24 L de pulpa. Salió la cuarta parte del néctar y, con ella, la cuarta parte de la pulpa: quedan tres cuartos.', ecuacion: [I('0,60'), ' × ', O('40'), ' = 24', SEP, '24 × ', fr('3', '4'), ' = ', F('18')] }],
      respuesta: [F('18 L de pulpa')] }),
    ejemplo({ nivel: 1, titulo: 'Sacar y completar una vez', caso: 'rr|1|10|40|2|2',
      enunciado: 'De 10 L de refresco al 40 % de zumo se sacan 2 L y se completa con agua. ¿Qué concentración queda?',
      datos: [D_HOMO, D_AGUA, D_CONC],
      figura: fig({ escena: 'tiras', max: 10, tiras: [{ rotulo: 'Antes: 10 L al 40 %', total: 10, puro: 4, texto: '4 L de zumo' }], nota: ['Se sacan 2 L y entra agua: ¿a qué %?'] }),
      solucion: [{ texto: 'Quedan 8 de cada 10 partes del zumo, y el agua devuelve el total.', ecuacion: [I('40 %'), ' × ', fr('8', '10'), ' = ', F('32 %')] }],
      respuesta: [F('32 % de zumo')] }),
    ejemplo({ nivel: 1, titulo: 'La fracción que queda', caso: 'fr|30|6',
      enunciado: 'De un bidón de 30 L de limonada se sacan 6 L. ¿Qué fracción de la limonada queda en el bidón?',
      datos: ['Fracción que queda = lo que queda ÷ lo que había.'],
      solucion: [{ texto: 'Quedan 24 L de los 30 L. Esa misma fracción queda del zumo, del agua y de todo lo que lleva.', ecuacion: [fr('30 − 6', '30'), ' = ', fr('24', '30'), ' = ', fr(F('4'), F('5'))] }],
      respuesta: [F('4/5')] }),
    ejemplo({ nivel: 1, titulo: 'Sacar sin completar', caso: 'sin|50|30|20',
      enunciado: 'De 50 L de naranjada al 30 % de zumo se sacan 20 L y no se agrega nada. ¿Qué concentración tiene lo que queda?',
      datos: [D_HOMO, D_CONC],
      solucion: [{ texto: 'Sale zumo y sale agua en la misma proporción: lo que queda es la misma naranjada, solo que menos. Quedan 9 L de zumo en 30 L.', ecuacion: [fr('9', O('30')), ' × 100 = ', F('30 %')] }],
      respuesta: [F('30 %'), ': no cambia'] }),
    ejemplo({ nivel: 2, titulo: 'Dos veces lo mismo', caso: 'rr|2|20|50|4|4',
      enunciado: 'De 20 L de refresco al 50 % de zumo se sacan 4 L y se completa con agua. Se remueve y se repite. ¿Qué concentración queda?',
      datos: [D_HOMO, D_AGUA, D_CONC],
      solucion: [{ texto: 'Cada vez quedan 16 de cada 20 partes: cuatro quintos.', ecuacion: [I('50 %'), ' × ', fr('4', '5'), ' = 40 %'] },
        { texto: 'La segunda vez se toma de lo que dejó la primera.', ecuacion: ['40 % × ', fr('4', '5'), ' = ', F('32 %')] }],
      respuesta: [F('32 % de zumo')] }),
    ejemplo({ nivel: 2, titulo: 'Dos retiros distintos', caso: 'rr|3|60|40|20|15',
      enunciado: 'De 60 L de néctar al 40 % de pulpa se sacan 20 L y se completa con agua. Después se sacan 15 L y se vuelve a completar. ¿Qué concentración queda?',
      datos: [D_HOMO, D_AGUA, D_CONC],
      solucion: [{ texto: 'Tras el primer retiro quedan 40 de 60 partes; tras el segundo, 45 de 60. Las dos fracciones se multiplican.', ecuacion: [I('40 %'), ' × ', fr('40', '60'), ' × ', fr('45', '60'), ' = ', F('20 %')] }],
      respuesta: [F('20 % de pulpa')] }),
    ejemplo({ nivel: 2, titulo: 'Los litros de zumo', caso: 'rr|1|80|25|16|16',
      enunciado: 'De 80 L de limonada al 25 % de zumo se sacan 16 L y se completa con agua. ¿Cuántos litros de zumo quedan?',
      datos: [D_HOMO, D_AGUA, D_PURO],
      figura: fig({ escena: 'tiras', max: 80, tiras: [{ rotulo: 'Antes: 80 L al 25 %', total: 80, puro: 20, texto: '20 L de zumo' }], nota: ['Se sacan 16 L y entra agua: ¿cuánto zumo?'] }),
      solucion: [{ texto: 'Al inicio hay 20 L de zumo.', ecuacion: [I('0,25'), ' × ', O('80'), ' = 20'] },
        { texto: 'De los 80 L quedan 64 L: salió la quinta parte de la limonada, y quedan cuatro quintos del zumo.', ecuacion: [O('80'), ' − 16 = 64', SEP, '20 × ', fr('64', O('80')), ' = 20 × ', fr('4', '5'), ' = ', F('16')] }],
      respuesta: [F('16 L de zumo')] }),
    ejemplo({ nivel: 2, titulo: 'La concentración de antes', caso: 'inv|25|5|24',
      enunciado: 'De un bidón de 25 L de refresco se sacaron 5 L y se completó con agua. Quedó al 24 % de zumo. ¿A qué concentración estaba antes?',
      datos: [D_HOMO, D_AGUA],
      solucion: [{ texto: 'Quedaron 20 de 25 partes: la concentración de antes se multiplicó por 4/5 y dio 24 %.', ecuacion: ['antes × ', fr('4', '5'), ' = 24 %'] },
        { texto: 'Para deshacerlo se divide entre esa fracción.', ecuacion: ['24 % ÷ ', fr('4', '5'), ' = ', F('30 %')] }],
      respuesta: [F('30 % de zumo')] }),
    ejemplo({ nivel: 2, titulo: 'Completar con otro refresco', caso: 'otra|20|60|5|20',
      enunciado: 'De 20 L de refresco al 60 % de zumo se sacan 5 L y se completa con 5 L de refresco al 20 %. ¿Qué concentración queda?',
      datos: [D_HOMO, D_PURO, D_CONC],
      solucion: [{ texto: 'Quedan tres cuartos de los 12 L de zumo, y lo que entra trae su propio zumo.', ecuacion: ['12 × ', fr('3', '4'), ' + ', I('0,20'), ' × ', O('5'), ' = 10'] },
        { texto: 'El total vuelve a ser 20 L.', ecuacion: [fr('10', O('20')), ' × 100 = ', F('50 %')] }],
      respuesta: [F('50 % de zumo')] }),
    ejemplo({ nivel: 3, titulo: 'Tres veces la mitad', caso: 'rr3v|40|80|20',
      enunciado: 'De 40 L de néctar al 80 % de pulpa se saca la mitad y se completa con agua. Se hace tres veces en total. ¿Qué concentración queda?',
      datos: [D_HOMO, D_AGUA, D_CONC],
      alternativas: ['10 %', '20 %', '0 %', '40 %', '26,67 %'], correcta: '10 %',
      errores: { '20 %': 80 * 0.25, '0 %': 0, '40 %': 80 * 0.5, '26,67 %': 80 / 3 },
      solucion: [{ texto: 'Cada vez queda la mitad de la pulpa que había en ese momento. Tres veces: se multiplica tres veces por un medio.', ecuacion: [I('80 %'), ' × ', fr('1', '2'), ' × ', fr('1', '2'), ' × ', fr('1', '2'), ' = ', F('10 %')] }],
      explica: '**B** se queda en la segunda vez, 20 %; **C** resta 40 puntos cada vez y se queda sin pulpa a la segunda; **D** cuenta una sola vez, y **E** divide el 80 % entre las 3 veces: ≈ 26,67.',
      respuesta: [{ negrita: 'A' }, ', ', F('10 %')] }),
    ejemplo({ nivel: 3, titulo: 'Los litros que quedan', caso: 'rr|3|50|60|10|25',
      enunciado: 'De 50 L de refresco al 60 % de zumo se sacan 10 L y se completa con agua. Después se sacan 25 L y se vuelve a completar. ¿Cuántos litros de zumo quedan?',
      datos: [D_HOMO, D_AGUA, D_PURO],
      alternativas: ['9 L', '15 L', '12 L', '24 L', '3 L'], correcta: '12 L',
      errores: { '9 L': 30 - 30 * 0.2 - 30 * 0.5, '15 L': 30 * 0.5, '24 L': 30 * 0.8, '3 L': 30 * 0.2 * 0.5 },
      solucion: [{ texto: 'Al inicio hay 30 L de zumo. Tras el primer retiro quedan 40 de 50 partes.', ecuacion: [I('0,60'), ' × ', O('50'), ' = 30', SEP, '30 × ', fr('40', '50'), ' = 24'] },
        { texto: 'El segundo retiro saca la mitad de lo que hay entonces.', ecuacion: ['24 × ', fr('25', '50'), ' = ', F('12')] }],
      explica: '**A** resta los dos retiros del zumo del inicio: 30 − 6 − 15 = 9; **B** cuenta solo el segundo retiro: 15; **D** cuenta solo el primero: 24, y **E** multiplica por las fracciones que salen: 30 × 1/5 × 1/2 = 3.',
      respuesta: [{ negrita: 'C' }, ', ', F('12 L')] }),
    ejemplo({ nivel: 3, titulo: 'La concentración del inicio', caso: 'inv2|30|6|32',
      enunciado: 'De un bidón de 30 L de refresco se sacan 6 L y se completa con agua, dos veces. Queda al 32 % de zumo. ¿A qué concentración estaba al inicio?',
      datos: [D_HOMO, D_AGUA],
      alternativas: ['72 %', '50 %', '40 %', '20,48 %', '64 %'], correcta: '50 %',
      errores: { '72 %': 32 + 20 + 20, '40 %': 32 / 0.8, '20,48 %': 32 * 0.64, '64 %': 0.8 * 0.8 * 100 },
      solucion: [{ texto: 'Cada vez quedan 24 de 30 partes: cuatro quintos. Dos veces, la concentración del inicio se multiplicó por 16/25.', ecuacion: [fr('4', '5'), ' × ', fr('4', '5'), ' = ', fr('16', '25'), ' = 0,64'] },
        { texto: 'Se deshace dividiendo.', ecuacion: ['32 % ÷ 0,64 = ', F('50 %')] }],
      explica: '**A** suma 20 puntos por cada vez: 32 + 20 + 20 = 72; **C** deshace una sola vez: 32 ÷ 0,8 = 40; **D** multiplica en vez de dividir: 32 × 0,64 = 20,48, y **E** da la fracción que queda, 64 %.',
      respuesta: [{ negrita: 'B' }, ', ', F('50 %')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánto hay que sacar', caso: 'cuanto|40|50|35',
      enunciado: 'Un bidón tiene 40 L de naranjada al 50 % de zumo. ¿Cuántos litros hay que sacar y completar con agua para que quede al 35 %?',
      datos: [D_HOMO, D_AGUA],
      alternativas: ['15 L', '14 L', '6 L', '28 L', '12 L'], correcta: '12 L',
      errores: { '15 L': 50 - 35, '14 L': 0.35 * 40, '6 L': 0.15 * 40, '28 L': 40 * 35 / 50 },
      solucion: [{ texto: 'La concentración debe multiplicarse por 35/50, que es 7/10: esa es la fracción que tiene que quedar.', ecuacion: [fr('35', '50'), ' = ', fr('7', '10')] },
        { texto: 'Si quedan 7 de cada 10 partes, salen 3 de cada 10.', ecuacion: [fr('3', '10'), ' × ', O('40'), ' = ', F('12')] }],
      explica: '**A** lee los 15 puntos que baja como litros; **B** da el 35 % de 40 L: 14; **C** da el 15 % de 40 L: 6, y **D** da los litros que se quedan, 28, no los que salen.',
      respuesta: [{ negrita: 'E' }, ', ', F('12 L')] }),
    ejemplo({ nivel: 3, titulo: 'Completar con zumo puro', caso: 'puro|20|30|4',
      enunciado: 'De 20 L de refresco al 30 % de zumo se sacan 4 L y se completa con 4 L de zumo puro. ¿Qué concentración queda?',
      datos: [D_HOMO, D_PURO, D_CONC, D_100],
      alternativas: ['50 %', '24 %', '34 %', '44 %', '36,67 %'], correcta: '44 %',
      errores: { '50 %': (6 + 4) / 20 * 100, '24 %': 30 * 0.8, '34 %': 30 + 4, '36,67 %': 8.8 / 24 * 100 },
      solucion: [{ texto: 'De los 6 L de zumo quedan cuatro quintos, y entran 4 L más de zumo.', ecuacion: ['6 × ', fr('4', '5'), ' + 4 = 8,8'] },
        { texto: 'El total vuelve a ser 20 L.', ecuacion: [fr('8,8', O('20')), ' × 100 = ', F('44 %')] }],
      explica: '**A** no descuenta el zumo que salió: 10 de 20; **B** completa con agua: 30 % × 4/5 = 24 %; **C** suma los 4 L al porcentaje, y **E** suma los 4 L al total sin quitar lo que salió: 8,8 de 24 ≈ 36,67 %.',
      respuesta: [{ negrita: 'D' }, ', ', F('44 %')] }),
  ];
  retirar.ejemplos = EJEMPLOS_RR;
  juntar('retirar-reponer', EJEMPLOS_RR, ['rr|1|20|40|5|5', 'rr|2|20|40|10|10']);

  // ====================================================================================================================
  // ---------- Idea 5: vender la mezcla ----------
  // Objeto de la primera pantalla: el puesto de frutos secos, con sus dos sacos y lo que cuesta y se cobra por la mezcla.
  // Cambia: los kilos de castañas y el porcentaje de ganancia. · Permanece: 6 kg de pasas de S/ 20. · Progresa: costo →
  // venta. · Se reserva: mezclar con algo que no cuesta (Predice). · Debe verse: la ganancia va sobre el precio medio.
  const VA = 20, VB = 30, VC = 6;
  const D_COSTOU = 'Costo por unidad = todo lo que se pagó ÷ unidades que se venden.';
  const D_GAN = 'Con ganancia del p % del costo: precio de venta = costo × (1 + p/100).';
  const D_GANV = 'Con ganancia del p % de la venta: precio de venta = costo ÷ (1 − p/100).';
  const pv = sb('P', 'v');
  const puestoFig = (c2, g) => { const pm = (VC * VA + c2 * VB) / (VC + c2); return sacos([
    it('saco', 'Pasas', [D(kg(VC)), V(`${sol(VA)} el kilo`)]), it('saco', 'Castañas', [D(kg(c2)), V(`${sol(VB)} el kilo`)], { tam: 0.62 + 0.035 * c2 }),
    it('saco', 'Mezcla', [`costo ${sol(pm)}`, `+ ${pct(g)}`, `venta ${sol(pm * (1 + g / 100))}`])], ['+', '=']); };
  const GS = [10, 20, 25, 30, 40, 50];
  function casoGan(r, ids, idea = 'venta') {
    for (let i = 0; i < 1500; i++) {
      const q = casoPM(r, ids, idea), g = r.elegir(GS), pvv = q.pm * (1 + g / 100);
      if (!exacto(pvv, 1) || !entero(q.pm) || usado(idea, `g|${q.c1}|${q.p1}|${q.c2}|${q.p2}|${g}`)) continue;
      return Object.assign(q, { g, pv: pvv, pvV: q.pm / (1 - g / 100) });
    }
    throw new Error('casoGan');
  }
  const enunGan = (q, base = 'del costo') => `${enunPM(q)} Quiere ganar el ${pct(q.g)} ${base}. ¿A cuánto debe vender el kilo?`;
  function opcionesGan(q) {
    return opciones(q.pv, [
      { id: 'sin', valor: q.pm, error: 'AT-CUAL', siFuera: v => `El costo de cada kilo, ${v}, está bien hallado. Falta sumarle la ganancia: el ${pct(q.g)} de ese costo.` },
      { id: 'prom', valor: (q.p1 + q.p2) / 2 * (1 + q.g / 100), error: 'AR15', siFuera: v => `Sumar la ganancia al costo está bien, pero con el promedio simple de los dos precios da ${v}: hay ${q.c1} kg de uno y ${q.c2} kg del otro, y el costo es ${sol(q.pm)}.` },
      { id: 'soles', valor: q.pm + q.g, error: 'PC-SOLES', siFuera: v => `El costo, ${sol(q.pm)}, está bien, pero sumarle ${q.g} soles da ${v}: el ${pct(q.g)} es un porcentaje del costo, no ${q.g} soles.` },
      { id: 'venta', valor: q.pvV, error: 'MZ-BASE', siFuera: v => `El costo, ${sol(q.pm)}, está bien, pero dividir entre ${f2(1 - q.g / 100)} da ${v}: eso es ganar el ${pct(q.g)} de la venta. Aquí la ganancia es del costo.` },
    ], sol);
  }
  const ecGan = q => [fr([O(q.c1), ' × ', I(q.p1), ' + ', O(q.c2), ' × ', I(q.p2)], [O(q.T)]), ` = ${solT(q.pm)}`, SEP, `${solT(q.pm)} × ${f2(1 + q.g / 100)} = `, F(sol(q.pv))];
  // Agua que no cuesta, o merma que no se vende.
  const CTX_V = {
    zumo: { modo: 'agua', en: (T, p, w) => `Un puesto compra ${T} L de zumo de naranja a ${sol(p)} el litro y le agrega ${w} L de agua, que no le cuesta.`, u: 'litro' },
    pina: { modo: 'agua', en: (T, p, w) => `Una juguería compra ${T} L de zumo de piña a ${sol(p)} el litro y le agrega ${w} L de agua, que no le cuesta.`, u: 'litro' },
    fresa: { modo: 'merma', en: (T, p, w) => `Una frutería compra ${T} kg de fresa a ${sol(p)} el kilo. Se le malogran ${w} kg, que bota.`, u: 'kilo' },
    palta: { modo: 'merma', en: (T, p, w) => `Un puesto compra ${T} kg de palta a ${sol(p)} el kilo. Se le malogran ${w} kg, que bota.`, u: 'kilo' },
  };
  function casoAM(r, ids, idea = 'venta') {
    for (let i = 0; i < 1500; i++) {
      const id = r.elegir(ids), cx = CTX_V[id], T = r.elegir([10, 12, 15, 20, 24, 30, 40, 50, 60]), p = r.elegir([4, 5, 6, 8, 9, 10, 12]), w = r.elegir([2, 3, 4, 5, 6, 8, 10, 12]), g = r.elegir(GS);
      const N = cx.modo === 'agua' ? T + w : T - w, cu = T * p / N, pvv = cu * (1 + g / 100);
      if (w >= T / 2 || !exacto(cu, 1) || !exacto(pvv, 1) || usado(idea, `am|${cx.modo}|${T}|${p}|${w}`)) continue;
      return { id, cx, T, p, w, g, N, cu, pv: pvv, pago: T * p };
    }
    throw new Error('casoAM');
  }
  const enunAM = q => `${q.cx.en(q.T, q.p, q.w)} Quiere ganar el ${pct(q.g)} del costo. ¿A cuánto debe vender el ${q.cx.u}?`;
  function opcionesAM(q) {
    const agua = q.cx.modo === 'agua', k = 1 + q.g / 100;
    return opciones(q.pv, [
      { id: 'sin', valor: q.p * k, error: agua ? 'MZ-GRATIS' : 'PC-TOTAL', siFuera: v => (agua ? `Sumar la ganancia está bien, pero sobre ${sol(q.p)} da ${v}: ese es el costo del zumo solo. El agua no cuesta, pero sus litros también se venden.` : `Sumar la ganancia está bien, pero sobre ${sol(q.p)} da ${v}: ese costo reparte lo pagado entre los ${q.T} kg, y solo se venden ${q.N} kg.`) },
      { id: 'costo', valor: q.cu, error: 'AT-CUAL', siFuera: v => `El costo de cada ${q.cx.u} que se vende, ${v}, está bien hallado. Falta sumarle la ganancia del ${pct(q.g)}.` },
      { id: 'prop', valor: q.p * (agua ? 1 - q.w / q.T : 1 + q.w / q.T) * k, error: 'MZ-PROP', siFuera: v => `Cambiar el costo por ${agua ? 'el agua' : 'lo que se malogró'} está bien, pero ${agua ? 'bajarlo' : 'subirlo'} en la fracción ${q.w}/${q.T} da ${v}: lo pagado, ${sol(q.pago)}, se reparte entre los ${q.N} ${q.cx.u === 'litro' ? 'L' : 'kg'} que se venden.` },
      { id: 'soles', valor: q.cu + q.g, error: 'PC-SOLES', siFuera: v => `El costo, ${sol(q.cu)}, está bien, pero sumarle ${q.g} soles da ${v}: el ${pct(q.g)} es un porcentaje del costo, no ${q.g} soles.` },
    ], sol);
  }
  const ecAM = q => [fr([O(q.T), ' × ', I(q.p)], [O(q.T), q.cx.modo === 'agua' ? ' + ' : ' − ', O(q.w)]), ' = ', fr(f0(q.pago), O(q.N)), ` = ${solT(q.cu)}`, SEP, `${solT(q.cu)} × ${f2(1 + q.g / 100)} = `, F(sol(q.pv))];
  // Examen: ganancia sobre la venta, o los litros de agua para ganar tanto (San Marcos 2023-II y 2024-II).
  function casoGV(r, ids, idea = 'venta') {
    for (let i = 0; i < 1500; i++) {
      const q = casoPM(r, ids, idea), g = r.elegir([10, 20, 25, 40, 50]), pvv = q.pm / (1 - g / 100);
      if (!exacto(pvv, 1) || !exacto(q.pm, 0) || usado(idea, `gv|${q.c1}|${q.p1}|${q.c2}|${q.p2}|${g}`)) continue;
      return Object.assign(q, { g, pvV: pvv, pv: q.pm * (1 + g / 100) });
    }
    throw new Error('casoGV');
  }
  function opcionesGV(q) {
    return opciones(q.pvV, [
      { id: 'costo', valor: q.pv, error: 'MZ-BASE', siFuera: v => `El costo, ${sol(q.pm)}, está bien, pero sumarle su ${pct(q.g)} da ${v}: eso es ganar sobre el costo. Aquí la ganancia es el ${pct(q.g)} del precio de venta.` },
      { id: 'sin', valor: q.pm, error: 'AT-CUAL', siFuera: v => `El costo de cada kilo, ${v}, está bien hallado. Falta la ganancia: el costo es el ${pct(100 - q.g)} del precio de venta.` },
      { id: 'prom', valor: (q.p1 + q.p2) / 2 / (1 - q.g / 100), error: 'AR15', siFuera: v => `Dividir el costo entre ${f2(1 - q.g / 100)} está bien, pero con el promedio simple de los precios da ${v}: el costo de la mezcla es ${sol(q.pm)}, porque los kilos no son iguales.` },
      { id: 'baja', valor: q.pm * (1 - q.g / 100), error: 'MZ-BASE', siFuera: v => `Usar ${f2(1 - q.g / 100)} está bien, pero multiplicar el costo por ese número da ${v}: menos que el costo. Se divide, porque el costo es una parte de la venta.` },
    ], sol);
  }
  function casoAX(r, idea = 'venta') {
    for (let i = 0; i < 2000; i++) {
      const T = r.elegir([10, 12, 15, 20, 24, 30, 40, 50, 60]), p = r.elegir([6, 8, 9, 10, 12, 15]), g = r.elegir([20, 25, 50]), v = r.elegir([6, 7.5, 8, 9, 10, 12, 15]);
      const cu = v / (1 + g / 100), x = T * p / cu - T, sinG = T * p / v - T;
      if (!entero(x) || x <= 0 || x > T || !exacto(cu, 1) || usado(idea, `ax|${T}|${p}|${g}|${v}`)) continue;
      return { T, p, g, v, cu, x, sinG, pago: T * p, N: T + x };
    }
    throw new Error('casoAX');
  }
  const enunAX = (q, quien) => `${quien} compra ${q.T} L de zumo a ${sol(q.p)} el litro. ¿Cuántos litros de agua, que no cuesta, debe agregarle para vender a ${sol(q.v)} el litro ganando el ${pct(q.g)} del costo?`;
  function opcionesAX(q) {
    return opciones(q.x, [
      { id: 'sinG', valor: q.sinG, error: 'AT-CUAL', min: 0.5, siFuera: v => `Repartir los ${sol(q.pago)} entre más litros está bien, pero con ${sol(q.v)} como costo da ${v}: ${sol(q.v)} es el precio de venta, que ya lleva la ganancia. El costo debe ser ${sol(q.cu)}.` },
      { id: 'total', valor: q.N, error: 'AT-CUAL', siFuera: v => `Los ${v} que debe haber en total están bien hallados. Piden solo el agua: falta restar los ${q.T} L de zumo.` },
      { id: 'pct', valor: q.T * q.g / 100, error: 'MZ-BASE', siFuera: v => `El ${pct(q.g)} de ${q.T} L da ${v}, pero la ganancia es un porcentaje del costo en soles, no de los litros.` },
      { id: 'venta', valor: q.pago / (q.v * (1 - q.g / 100)) - q.T, error: 'MZ-BASE', siFuera: v => `Quitar la ganancia al precio de venta está bien, pero quitarle el ${pct(q.g)} de la venta da ${v}: la ganancia es del costo, y se divide entre ${f2(1 + q.g / 100)}.` },
    ], lt);
  }
  const ecAX = q => [`${solT(q.v)} ÷ ${f2(1 + q.g / 100)} = ${solT(q.cu)}`, SEP, O(q.T), ' × ', I(q.p), ` ÷ ${solT(q.cu)} = ${f0(q.N)}`, SEP, `${f0(q.N)} − `, O(q.T), ' = ', F(lt(q.x))];

  const venta = {
    id: 'venta',
    titulo: 'Vender la mezcla',
    pregunta: '¿A cuánto vendes el kilo para ganar?',
    temas: ['Precio medio'],
    pieza: PZ,
    aprendizaje: 'El costo de cada kilo es todo lo pagado entre los kilos que se venden; sobre ese costo va la ganancia.',
    actividad: 'Armar una mezcla de frutos secos y ponerle la ganancia para fijar su precio.',
    lee: {
      tarjetas: [
        { titulo: 'El costo de la mezcla', texto: 'Quien vende una mezcla primero necesita saber cuánto le costó cada kilo. Ese costo es el precio medio que ya conoces: todo lo que pagó entre todos los kilos.' },
        { titulo: 'La ganancia', texto: 'Para ganar, vende cada kilo a más de lo que le costó. La ganancia se suele decir como un porcentaje del costo: ganar el 10 % es cobrar el costo más su décima parte.',
          pieza: PZ, dibujo: sacos([it('saco', 'Mezcla', ['costo S/ 20', '+ 10 %', 'venta S/ 22'])]) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los kilos de castañas y el porcentaje de ganancia. Mira la lectura: primero el costo de cada kilo de la mezcla, y después el precio de venta que sale de ese costo.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Un puesto de frutos secos mezcla 6 kg de pasas con castañas de Madre de Dios, y le pone su ganancia.',
      mision: {
        texto: 'Con 4 kilos de castañas, pon la ganancia para vender a S/ 30 el kilo.',
        logrado: v => v.C2 === 4 && v.G === 25,
        bien: ['Listo: el kilo cuesta S/ 24; con su cuarta parte más, S/ 30.'],
        pista: 'El costo es S/ 24. ¿Qué parte de 24 son los S/ 6 que faltan?',
      },
      voz: 'Primero el costo; después, la ganancia.',
      leyenda: [
        { s: O('kg'), t: 'los kilos de cada saco' },
        { s: I('S/ … el kilo'), t: 'el precio de cada ingrediente' },
        { s: '+ %', t: 'la ganancia, como porcentaje del costo (en tinta)' },
      ],
      controles: [
        { id: 'C2', etiqueta: 'Kilos de castañas', color: 'c-o', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'kg', decimales: 0 },
        { id: 'G', etiqueta: 'Ganancia (% del costo)', min: 0, max: 50, paso: 5, inicio: 10, unidad: '%', decimales: 0 },
      ],
      dibujo: v => puestoFig(v.C2, v.G),
      lectura: v => { const pm = (VC * VA + v.C2 * VB) / (VC + v.C2); return [`costo ${sol(pm)} + `, pct(v.G), ` → venta ${sol(pm * (1 + v.G / 100))}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un puesto compra 12 L de zumo de naranja a S/ 10 el litro y le agrega 3 L de agua, que no le cuesta. ¿A cuánto le sale cada litro del refresco?',
      datos: ['Zumo: 12 L, a S/ 10 el litro.', 'Agua: 3 L, sin costo.'],
      voz: 'Ahora un ingrediente no cuesta nada.',
      opciones: [
        { id: 'c', texto: 'S/ 8', correcta: true },
        { id: 'gratis', texto: 'S/ 10', error: 'MZ-GRATIS', siFuera: 'El agua no suma soles, es cierto. Pero sí suma litros: lo que se pagó se reparte ahora entre más litros.' },
        { id: 'prom', texto: 'S/ 5', error: 'AR15', siFuera: 'El agua vale S/ 0, bien visto, pero promediar 10 y 0 da 5: eso valdría con tanta agua como zumo. Hay 12 L de zumo y solo 3 L de agua.' },
        { id: 'prop', texto: 'S/ 7,50', error: 'MZ-PROP', siFuera: 'El agua es la cuarta parte del zumo, bien, pero bajar el precio en una cuarta parte da 7,50: los soles se reparten entre los litros de ahora.' },
      ],
      dibujo: fig(fila([it('jarra', 'Zumo', [D('12 L'), V('S/ 10 el litro')], { tono: 0.5 }), it('jarra', 'Agua', [D('3 L'), 'no cuesta'], { tam: 0.7, tono: 0.06 }), it('bidon', 'Refresco', ['15 L', '? el litro'])], ['+', '='])),
      revelar: fig({ escenas: [fila([it('jarra', 'Zumo', [D('12 L'), V('S/ 10 el litro')], { tono: 0.5 }), it('jarra', 'Agua', [D('3 L'), 'no cuesta'], { tam: 0.7, tono: 0.06 }), it('bidon', 'Refresco', ['15 L', S('S/ 8 el litro')])], ['+', '='])], nota: [S('S/ 120 entre 15 L')] }),
      coincide: 'Coincide: se pagaron S/ 120 y hay 15 L para vender.',
      noCoincide: 'Revisemos: ¿cuántos soles se pagaron en total, y cuántos litros hay ahora para vender?',
    },
    mira: {
      haz: ['Agrega el agua', 'Junta los litros', 'Reparte el costo'],
      pieza: PZ,
      datos: { escena: 'tabla', columnas: [{ t: '' }, { t: 'Litros', papel: 'dato' }, { t: 'Precio', papel: 'factor' }, { t: 'Costo' }],
        filas: [['Zumo', '12', 'S/ 10', { t: 'S/ 120', desde: 0 }], ['Agua', '3', 'S/ 0', { t: 'S/ 0', desde: 1 }],
          { celdas: ['Refresco', { t: '15', desde: 2 }, { t: 'S/ 8', papel: 'seguro', desde: 3 }, { t: 'S/ 120', desde: 2 }], raya: true }] },
      voz: 'El agua suma litros, pero no soles.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El zumo costó S/ 120: son 12 litros a S/ 10 cada uno.', ecuacion: [O('12'), ' × ', I('10'), ' = 120'] },
        { estado: { corte: 1 }, texto: 'El agua entra como un ingrediente de precio cero: no suma soles, pero sus 3 litros también se van a vender.', ecuacion: [O('3'), ' × ', I('0'), ' = 0'] },
        { estado: { corte: 2 }, texto: 'El refresco son 15 litros, y todo lo que se pagó por él fueron S/ 120.', ecuacion: ['120 + 0 = 120', SEP, O('12'), ' + ', O('3'), ' = ', O('15')] },
        { estado: { corte: 3 }, texto: 'Cada litro sale a S/ 8: menos que el zumo solo, porque los mismos soles se reparten entre más litros.', ecuacion: ['120 ÷ ', O('15'), ' = ', F('8')] },
      ],
    },
    regla: {
      texto: 'Para vender una mezcla, el costo de cada unidad es su precio medio: todo lo que se pagó entre todo lo que se vende. Lo que no cuesta, como el agua, suma cantidad y no soles; lo que se malogra quita cantidad y no soles. La ganancia se toma de ese costo, salvo que digan «de la venta».',
      ecuacion: [pv, ' = ', PM, ' × (1 + ', fr('p', '100'), ')', SEP, '30 = 24 × (1 + ', fr('25', '100'), ')'],
      condicion: 'la ganancia es un porcentaje del costo; si es un porcentaje de la venta, el precio de venta es el costo dividido entre (1 − p/100).',
      voz: 'Lo pagado, entre lo que de verdad vendes.',
      dibujo: puestoFig(4, 25),
    },
    // En el mundo (4k): FAO, «Global food losses and food waste» (2011): cerca de un tercio de los alimentos producidos
    // para consumo humano se pierde o se desperdicia. Cifra muy citada; de memoria (10 dic), redacción cauta.
    mundo: {
      hecho: 'Un tercio de los alimentos se pierde',
      parrafos: [
        'La FAO, la organización de las Naciones Unidas para la alimentación, calculó en 2011 que cerca de un tercio de los alimentos que se producen en el mundo para las personas se pierde o se desperdicia antes de que alguien los coma.',
        ['En una tienda, la fruta que se malogra ya fue pagada, y ese costo no desaparece con ella. El vendedor lo reparte entre los kilos que sí logra vender.',
          { linea: ['costo por kilo = lo pagado ÷ kilos que se venden'] },
          'Por eso una parte de lo que pagas por un kilo de fruta cubre los kilos que no llegaron a venderse.'],
      ],
      pregunta: {
        texto: 'Una frutería paga S/ 2 por kilo de mango y se le malogra la tercera parte. ¿A cuánto le sale cada kilo que sí vende?',
        opciones: [
          { id: 'c', texto: 'S/ 3', correcta: true },
          { id: 'total', texto: 'S/ 2', error: 'PC-TOTAL', siFuera: 'S/ 2 es lo que pagó por cada kilo comprado. Pero no vende todos: lo pagado se reparte entre menos kilos.' },
          { id: 'prop', texto: 'S/ 2,67', error: 'MZ-PROP', siFuera: 'El costo sí sube, pero no en un tercio: subirlo un tercio da 2,67. Los kilos bajan a dos tercios, y el costo se divide entre eso.' },
        ],
        porque: 'De cada 3 kg que paga, que le cuestan S/ 6, vende 2 kg. Esos S/ 6 repartidos entre 2 kg dan S/ 3 por kilo: el costo sube la mitad.',
      },
      fuente: 'FAO, «Global food losses and food waste» (2011): cerca de un tercio de los alimentos se pierde o se desperdicia.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s);
        if (tipo === 1) {
          const q = casoAM(r, ['pina', 'palta']), agua = q.cx.modo === 'agua';
          return {
            _tipo: 'am', _q: q, enunciado: enunAM(q), datos: [D_COSTOU, D_GAN],
            pasos: [
              { tipo: 'pide', texto: `Piden el precio de venta de cada ${q.cx.u}, con la ganancia incluida.` },
              { tipo: 'datos', texto: `Se pagaron ${sol(q.pago)} por ${q.T} ${agua ? 'L' : 'kg'}. Para vender hay ${q.N} ${agua ? 'L, porque el agua suma litros' : 'kg, porque lo malogrado no se vende'}.` },
              { tipo: 'regla', texto: 'El costo de cada unidad es todo lo pagado entre lo que de verdad se vende. La ganancia se suma a ese costo.', ecuacion: [pv, ' = costo × (1 + ', fr('p', '100'), ')'] },
              { tipo: 'cuentas', texto: `Primero el costo de cada ${q.cx.u} que se vende; después se multiplica por ${f2(1 + q.g / 100)}.`, ecuacion: ecAM(q) },
              { tipo: 'sentido', texto: `Comprueba: ${q.N} ${agua ? 'L' : 'kg'} a ${sol(q.pv)} dan ${sol(q.N * q.pv)}, y eso es lo pagado, ${sol(q.pago)}, más su ${pct(q.g)}.` },
            ],
            respuesta: [F(`${sol(q.pv)} el ${q.cx.u}`)],
          };
        }
        if (tipo === 2) {
          if (s % 2) {
            const q = casoAX(r);
            return {
              _tipo: 'ax', _q: q, enunciado: enunAX(q, 'Una juguería'), datos: [D_COSTOU, D_GAN],
              pasos: [
                { tipo: 'pide', texto: 'Piden los litros de agua que se agregan al zumo.' },
                { tipo: 'datos', texto: `El zumo costó ${sol(q.pago)} en total. El precio de venta, ${sol(q.v)}, ya lleva la ganancia del ${pct(q.g)}.` },
                { tipo: 'regla', texto: 'Si el precio de venta es el costo por (1 + p/100), el costo es el precio de venta dividido entre ese número. Y el costo por litro es lo pagado entre los litros que se venden.', ecuacion: ['costo = ', pv, ' ÷ (1 + ', fr('p', '100'), ')'] },
                { tipo: 'cuentas', texto: `Cada litro debe costar ${sol(q.cu)}. Lo pagado entre ese costo da los litros que debe haber; lo que pasa de ${q.T} L es agua.`, ecuacion: ecAX(q) },
                { tipo: 'sentido', texto: `Comprueba: ${f0(q.N)} L a ${sol(q.cu)} cuestan ${sol(q.pago)}, y ${sol(q.cu)} más su ${pct(q.g)} da ${sol(q.v)}.` },
              ],
              respuesta: [F(`${lt(q.x)} de agua`)],
            };
          }
          const q = casoGV(r, ['maiz', 'mani']);
          return {
            _tipo: 'gv', _q: q, enunciado: enunGan(q, 'del precio de venta'), datos: [D_COSTO, D_PM, D_GANV],
            pasos: [
              { tipo: 'pide', texto: 'Piden el precio de venta del kilo. Ojo con la base: la ganancia es un porcentaje de la venta.' },
              { tipo: 'datos', texto: `Los dos sacos cuestan ${sol(q.costo)} y pesan ${q.T} kg: el costo es ${sol(q.pm)} el kilo.` },
              { tipo: 'regla', texto: `Si la ganancia es el ${pct(q.g)} de la venta, el costo es el otro ${pct(100 - q.g)} de la venta. La venta sale de dividir el costo entre esa fracción.`, ecuacion: [pv, ' = costo ÷ (1 − ', fr('p', '100'), ')'] },
              { tipo: 'cuentas', texto: `Se divide el costo entre ${f2(1 - q.g / 100)}.`, ecuacion: [`${solT(q.pm)} ÷ ${f2(1 - q.g / 100)} = `, F(sol(q.pvV))] },
              { tipo: 'sentido', texto: `Comprueba: la ganancia es ${sol(q.pvV - q.pm)} por kilo, y eso es el ${pct(q.g)} de ${sol(q.pvV)}. Sobre el costo habría salido menos: ${sol(q.pv)}.` },
            ],
            respuesta: [F(`${sol(q.pvV)} el kilo`)],
          };
        }
        const q = casoGan(r, ['maiz', 'mani']);
        return {
          _tipo: 'gan', _q: q, enunciado: enunGan(q), datos: [D_COSTO, D_PM, D_GAN],
          pasos: [
            { tipo: 'pide', texto: 'Piden el precio de venta del kilo de mezcla, con la ganancia incluida.' },
            { tipo: 'datos', texto: `Hay ${q.c1} kg de ${sol(q.p1)} y ${q.c2} kg de ${sol(q.p2)}. La ganancia es el ${pct(q.g)} del costo.` },
            { tipo: 'regla', texto: 'El costo de cada kilo es el precio medio de la mezcla. El precio de venta es ese costo más su ganancia.', ecuacion: [pv, ' = ', PM, ' × (1 + ', fr('p', '100'), ')'] },
            { tipo: 'cuentas', texto: `Primero el precio medio; después se multiplica por ${f2(1 + q.g / 100)}.`, ecuacion: ecGan(q) },
            { tipo: 'sentido', texto: `Gana ${sol(q.pv - q.pm)} por kilo, que es el ${pct(q.g)} de ${sol(q.pm)}. El precio de venta queda por encima del costo, como debe ser.` },
          ],
          respuesta: [F(`${sol(q.pv)} el kilo`)],
        };
      },
    },
    // Ahora tú: 0 precio medio con ganancia sobre el costo · 1 con agua que no cuesta o con merma · 2 ganancia sobre la
    // venta, o los litros de agua para ganar tanto (San Marcos 2023-II y 2024-II: nivel examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿cuánto te costó cada kilo o cada litro que vendes?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s);
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoAM(r, ['zumo', 'fresa']), opcionesAM);
          return { _tipo: 'am', _q: q, pregunta: enunAM(q), datos: [D_COSTOU, D_GAN], opciones: ops,
            solucion: { texto: `Lo pagado, ${sol(q.pago)}, se reparte entre los ${q.N} ${q.cx.u === 'litro' ? 'L' : 'kg'} que se venden. A ese costo se le suma su ${pct(q.g)}.`, ecuacion: ecAM(q) } };
        }
        if (tipo === 2) {
          if (s % 2) {
            const { c: q, ops } = conOpciones(() => casoAX(r), opcionesAX);
            return { _tipo: 'ax', _q: q, pregunta: enunAX(q, 'Un puesto'), datos: [D_COSTOU, D_GAN], opciones: ops,
              solucion: { texto: `El precio de venta ya lleva la ganancia: sin ella, cada litro debe costar ${sol(q.cu)}. Lo pagado entre ese costo da los litros totales.`, ecuacion: ecAX(q) } };
          }
          const { c: q, ops } = conOpciones(() => casoGV(r, ['quinua', 'arroz', 'harina', 'avena']), opcionesGV);
          return { _tipo: 'gv', _q: q, pregunta: enunGan(q, 'del precio de venta'), datos: [D_COSTO, D_PM, D_GANV], opciones: ops,
            solucion: { texto: `El costo es ${sol(q.pm)} el kilo, y es el ${pct(100 - q.g)} del precio de venta: se divide entre ${f2(1 - q.g / 100)}.`, ecuacion: [fr(f0(q.costo), O(q.T)), ` = ${solT(q.pm)}`, SEP, `${solT(q.pm)} ÷ ${f2(1 - q.g / 100)} = `, F(sol(q.pvV))] } };
        }
        const { c: q, ops } = conOpciones(() => casoGan(r, ['quinua', 'arroz', 'harina', 'avena']), opcionesGan);
        return { _tipo: 'gan', _q: q, pregunta: enunGan(q), datos: [D_COSTO, D_PM, D_GAN], opciones: ops,
          solucion: { texto: `El costo de cada kilo es el precio medio, ${sol(q.pm)}. Se le suma su ${pct(q.g)}.`, ecuacion: ecGan(q) } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Vender la mezcla» ----------
  // Comprobados al cargar y aparte: 1 → S/ 20 · 2 → 25 % · 3 → S/ 4 · 4 → S/ 8 · 5 → S/ 90 · 6 → S/ 15 · 7 → S/ 9 · 8 → S/ 6 ·
  // 9 → S/ 15 · 10 → 25 % · 11 → S/ 20 (C) · 12 → 15 L (E) · 13 → 90 kg (A) · 14 → S/ 7 (D) · 15 → S/ 108 (B).
  comprobar('ejemplos de la idea 5', [[16 * 1.25, 20], [(15 - 12) / 12 * 100, 25], [8 * 5 / 10, 4], [20 * 6 / 15, 8], [30 * (13 - 10), 90], [(6 * 10 + 4 * 15) / 10 * 1.25, 15], [15 * 8 / 20 * 1.5, 9],
    [50 * 4.5 / 45 * 1.2, 6], [12 / 0.8, 15], [(10 - 8) / 8 * 100, 25], [(10 + 2 * 15 + 2 * 20) / 5 / 0.8, 20], [30 * 12 / (10 / 1.25) - 30, 15], [30 * (18 - 12) / (12 - 10), 90], [60 * 4 / 48 * 1.4, 7], [40 * 9 * 0.3, 108]]);
  const EJEMPLOS_VE = [
    ejemplo({ nivel: 1, titulo: 'Costo más ganancia', caso: 'v|16|25',
      enunciado: 'Una mezcla de café le sale a un tostador a S/ 16 el kilo. Quiere ganar el 25 % del costo. ¿A cuánto vende el kilo?',
      datos: [D_GAN],
      solucion: [{ texto: 'Ganar el 25 % del costo es cobrar el costo y su cuarta parte más.', ecuacion: ['16 × (1 + ', fr('25', '100'), ') = 16 × 1,25 = ', F('20')] }],
      respuesta: [F('S/ 20 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'Qué porcentaje gana', caso: 'pg|12|15',
      enunciado: 'Una mezcla de arroz sale a S/ 12 el kilo y se vende a S/ 15. ¿Qué porcentaje del costo es la ganancia?',
      datos: ['Ganancia = precio de venta − costo.', 'Porcentaje de ganancia = ganancia ÷ costo × 100.'],
      solucion: [{ texto: 'La ganancia son S/ 3 por kilo, y se compara con el costo.', ecuacion: ['15 − 12 = 3', SEP, '3 ÷ 12 × 100 = ', F('25 %')] }],
      respuesta: [F('25 % del costo')] }),
    ejemplo({ nivel: 1, titulo: 'Con agua que no cuesta', caso: 'am|agua|8|5|2',
      enunciado: 'A 8 L de zumo de piña de S/ 5 el litro se le agregan 2 L de agua, que no cuesta. ¿A cuánto sale el litro de refresco?',
      datos: [D_COSTOU],
      figura: fig(fila([it('jarra', 'Zumo', [D('8 L'), V('S/ 5 el litro')]), it('jarra', 'Agua', [D('2 L'), 'no cuesta'], { tam: 0.7 }), it('bidon', 'Refresco', ['10 L', '? el litro'])], ['+', '='])),
      solucion: [{ texto: 'Se pagaron S/ 40 y ahora hay 10 L para vender.', ecuacion: [fr([O('8'), ' × ', I('5')], [O('8'), ' + ', O('2')]), ' = ', fr('40', O('10')), ' = ', F('4')] }],
      respuesta: [F('S/ 4 el litro')] }),
    ejemplo({ nivel: 1, titulo: 'Con fruta malograda', caso: 'am|merma|20|6|5',
      enunciado: 'Una frutería compra 20 kg de durazno a S/ 6 el kilo. Se le malogran 5 kg, que bota. ¿A cuánto le sale cada kilo que puede vender?',
      datos: [D_COSTOU],
      solucion: [{ texto: 'Pagó S/ 120 por los 20 kg, pero solo vende 15 kg: todo lo pagado se reparte entre esos.', ecuacion: [fr([O('20'), ' × ', I('6')], [O('20'), ' − ', O('5')]), ' = ', fr('120', O('15')), ' = ', F('8')] }],
      respuesta: [F('S/ 8 el kilo')] }),
    ejemplo({ nivel: 1, titulo: 'La ganancia de todo', caso: 'gt|30|10|13',
      enunciado: 'Un puesto vende 30 kg de una mezcla que le costó S/ 10 el kilo, a S/ 13 el kilo. ¿Cuánto gana en total?',
      datos: ['Ganancia = precio de venta − costo.'],
      solucion: [{ texto: 'Gana S/ 3 en cada kilo, y son 30 kg.', ecuacion: [O('30'), ' × (13 − 10) = ', F('90')] }],
      respuesta: [F('S/ 90')] }),
    ejemplo({ nivel: 2, titulo: 'Mezcla y ganancia', caso: 'g|6|10|4|15|25',
      enunciado: 'Un puesto mezcla 6 kg de maní de S/ 10 el kilo con 4 kg de maní de S/ 15. Quiere ganar el 25 % del costo. ¿A cuánto vende el kilo?',
      datos: [D_COSTO, D_PM, D_GAN],
      solucion: [{ texto: 'Primero, el costo de cada kilo: el precio medio.', ecuacion: [fr([O('6'), ' × ', I('10'), ' + ', O('4'), ' × ', I('15')], [O('10')]), ' = 12'] },
        { texto: 'A ese costo se le suma su 25 %.', ecuacion: ['12 × 1,25 = ', F('15')] }],
      respuesta: [F('S/ 15 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Agua y ganancia', caso: 'am|agua|15|8|5',
      enunciado: 'A 15 L de zumo de S/ 8 el litro se le agregan 5 L de agua, que no cuesta. Se quiere ganar el 50 % del costo. ¿A cuánto se vende el litro?',
      datos: [D_COSTOU, D_GAN],
      solucion: [{ texto: 'Se pagaron S/ 120 y hay 20 L para vender: cada litro cuesta S/ 6.', ecuacion: [fr([O('15'), ' × ', I('8')], [O('20')]), ' = 6'] },
        { texto: 'Con la mitad más de ganancia:', ecuacion: ['6 × 1,50 = ', F('9')] }],
      respuesta: [F('S/ 9 el litro')] }),
    ejemplo({ nivel: 2, titulo: 'Merma y ganancia', caso: 'am|merma|50|4.5|5',
      enunciado: 'Un mayorista compra 50 kg de papa a S/ 4,50 el kilo. Se le pierden 5 kg. Quiere ganar el 20 % del costo. ¿A cuánto vende el kilo?',
      datos: [D_COSTOU, D_GAN],
      solucion: [{ texto: 'Los 5 kg que se pierden son la merma: pagó S/ 225 y solo vende 45 kg. Cada kilo que vende le costó S/ 5.', ecuacion: [fr([O('50'), ' × ', I('4,50')], [O('45')]), ' = 5'] },
        { texto: 'A ese costo se le suma su 20 %.', ecuacion: ['5 × 1,20 = ', F('6')] }],
      respuesta: [F('S/ 6 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Ganancia sobre la venta', caso: 'gv|12|20',
      enunciado: 'Una mezcla sale a S/ 12 el kilo. El vendedor quiere que su ganancia sea el 20 % del precio de venta. ¿A cuánto vende el kilo?',
      datos: [D_GANV],
      solucion: [{ texto: 'Si la ganancia es el 20 % de la venta, el costo es el otro 80 % de la venta.', ecuacion: ['0,80 × ', pv, ' = 12'] },
        { texto: 'Se divide el costo entre 0,80.', ecuacion: ['12 ÷ 0,80 = ', F('15')] }],
      respuesta: [F('S/ 15 el kilo')] }),
    ejemplo({ nivel: 2, titulo: 'Cuánto gana la mezcla', caso: 'pg2|10|6|10|10|10',
      enunciado: 'Se mezclan 10 kg de trigo de S/ 6 el kilo con 10 kg de S/ 10, y la mezcla se vende a S/ 10 el kilo. ¿Qué porcentaje del costo se gana?',
      datos: [D_PM, 'Porcentaje de ganancia = ganancia ÷ costo × 100.'],
      solucion: [{ texto: 'Con los mismos kilos de cada uno, el costo es S/ 8 el kilo.', ecuacion: [fr([O('10'), ' × ', I('6'), ' + ', O('10'), ' × ', I('10')], [O('20')]), ' = 8'] },
        { texto: 'Gana S/ 2 por kilo sobre un costo de S/ 8.', ecuacion: ['2 ÷ 8 × 100 = ', F('25 %')] }],
      respuesta: [F('25 % del costo')] }),
    ejemplo({ nivel: 3, titulo: 'Tres cereales y la venta', caso: 'gv3|1-2-2|10-15-20|20',
      enunciado: 'Se mezclan tres cereales de S/ 10, S/ 15 y S/ 20 el kilo en la razón 1 : 2 : 2. La ganancia debe ser el 20 % del precio de venta. ¿A cuánto se vende el kilo?',
      datos: [D_COSTO, D_PM, D_GANV],
      alternativas: ['S/ 19,20', 'S/ 18,75', 'S/ 20', 'S/ 16', 'S/ 18'], correcta: 'S/ 20',
      errores: { 'S/ 19,20': 16 * 1.2, 'S/ 18,75': 15 / 0.8, 'S/ 16': 16, 'S/ 18': 15 * 1.2 },
      solucion: [{ texto: 'El costo de cada kilo, con 1 kg, 2 kg y 2 kg:', ecuacion: [fr([O('1'), ' × ', I('10'), ' + ', O('2'), ' × ', I('15'), ' + ', O('2'), ' × ', I('20')], [O('5')]), ' = 16'] },
        { texto: 'Ese costo es el 80 % de la venta.', ecuacion: ['16 ÷ 0,80 = ', F('20')] }],
      explica: '**A** toma el 20 % del costo: 16 × 1,20 = 19,20; **B** usa el promedio simple, S/ 15: 15 ÷ 0,80 = 18,75; **D** da el costo, sin ganancia, y **E** junta los dos errores: 15 × 1,20 = 18.',
      respuesta: [{ negrita: 'C' }, ', ', F('S/ 20')] }),
    ejemplo({ nivel: 3, titulo: 'Cuánta agua para ganar', caso: 'ax|30|12|25|10',
      enunciado: 'Una juguería compra 30 L de zumo a S/ 12 el litro. ¿Cuántos litros de agua, que no cuesta, debe agregarle para vender a S/ 10 el litro ganando el 25 % del costo?',
      datos: [D_COSTOU, D_GAN],
      alternativas: ['6 L', '45 L', '7,5 L', '18 L', '15 L'], correcta: '15 L',
      errores: { '6 L': 360 / 10 - 30, '45 L': 360 / 8, '7,5 L': 0.25 * 30, '18 L': 360 / 7.5 - 30 },
      solucion: [{ texto: 'El precio de venta ya lleva la ganancia. Sin ella, cada litro debe costar S/ 8.', ecuacion: ['10 ÷ 1,25 = 8'] },
        { texto: 'Los S/ 360 pagados, a S/ 8 el litro, alcanzan para 45 L. Lo que pasa de 30 L es agua.', ecuacion: [O('30'), ' × ', I('12'), ' ÷ 8 = 45', SEP, '45 − ', O('30'), ' = ', F('15')] }],
      explica: '**A** toma S/ 10 como costo y olvida la ganancia: 36 − 30 = 6; **B** da los litros totales; **C** toma el 25 % de los 30 L, y **D** quita el 25 % de la venta: con costo S/ 7,50 salen 48 − 30 = 18.',
      respuesta: [{ negrita: 'E' }, ', ', F('15 L')] }),
    ejemplo({ nivel: 3, titulo: 'Los kilos de la barata', caso: 'gx|10|18|30|15|25',
      enunciado: 'Se mezcla quinua de S/ 10 el kilo con 30 kg de quinua de S/ 18. Se vende a S/ 15 el kilo y se gana el 25 % del costo. ¿Cuántos kilos hay de la de S/ 10?',
      datos: [D_GAN, D_ASPA],
      alternativas: ['90 kg', '18 kg', '10 kg', '30 kg', '162 kg'], correcta: '90 kg',
      errores: { '18 kg': 30 * (18 - 15) / (15 - 10), '10 kg': 30 * (12 - 10) / (18 - 12), '30 kg': 30, '162 kg': 30 * (18 - 11.25) / (11.25 - 10) },
      solucion: [{ texto: 'Primero se quita la ganancia: el costo de la mezcla es S/ 12 el kilo.', ecuacion: ['15 ÷ 1,25 = 12'] },
        { texto: 'Con el costo como meta, el aspa da la razón.', ecuacion: [fr(C1, O('30')), ' = ', fr([I('18'), ' − 12'], ['12 − ', I('10')]), ' = ', fr('6', '2'), SEP, C1, ' = ', F('90')] }],
      explica: '**B** usa S/ 15 como meta, sin quitar la ganancia: 30 × 3 ÷ 5 = 18; **C** pone el aspa al revés: 30 × 2 ÷ 6 = 10; **D** pone la misma cantidad de cada una, y **E** quita el 25 % de la venta y usa S/ 11,25 como costo.',
      respuesta: [{ negrita: 'A' }, ', ', F('90 kg')] }),
    ejemplo({ nivel: 3, titulo: 'Se malogra el 20 %', caso: 'am|merma|60|4|12|40',
      enunciado: 'Una frutería compra 60 kg de mandarina a S/ 4 el kilo y se le malogra el 20 %. Quiere ganar el 40 % de lo que le costó. ¿A cuánto vende el kilo?',
      datos: [D_COSTOU, D_GAN],
      alternativas: ['S/ 5,60', 'S/ 5', 'S/ 6,72', 'S/ 7', 'S/ 4,48'], correcta: 'S/ 7',
      errores: { 'S/ 5,60': 4 * 1.4, 'S/ 5': 240 / 48, 'S/ 6,72': 4 * 1.2 * 1.4, 'S/ 4,48': 4 * 0.8 * 1.4 },
      solucion: [{ texto: 'Se malogran 12 kg y quedan 48 kg. Lo pagado se reparte entre esos.', ecuacion: [fr([O('60'), ' × ', I('4')], [O('48')]), ' = 5'] },
        { texto: 'A ese costo se le suma su 40 %.', ecuacion: ['5 × 1,40 = ', F('7')] }],
      explica: '**A** no cuenta la merma: 4 × 1,40 = 5,60; **B** da el costo, sin ganancia; **C** sube el costo un 20 % en vez de repartirlo entre menos kilos: 4,80 × 1,40 = 6,72, y **E** lo baja un 20 %: 3,20 × 1,40 = 4,48.',
      respuesta: [{ negrita: 'D' }, ', ', F('S/ 7')] }),
    ejemplo({ nivel: 3, titulo: 'La ganancia del día', caso: 'gd|20|6|30|11|40|30',
      enunciado: 'Se mezclan 20 kg de avena de S/ 6 el kilo con 30 kg de S/ 11. Se venden 40 kg ganando el 30 % del costo y el resto se vende al costo. ¿Cuánto se gana en total?',
      datos: [D_COSTO, D_PM, D_GAN],
      alternativas: ['S/ 135', 'S/ 108', 'S/ 2,70', 'S/ 102', 'S/ 468'], correcta: 'S/ 108',
      errores: { 'S/ 135': 50 * 2.7, 'S/ 2,70': 9 * 0.3, 'S/ 102': 40 * 8.5 * 0.3, 'S/ 468': 40 * 9 * 1.3 },
      solucion: [{ texto: 'El costo de cada kilo es el precio medio.', ecuacion: [fr([O('20'), ' × ', I('6'), ' + ', O('30'), ' × ', I('11')], [O('50')]), ' = 9'] },
        { texto: 'En cada uno de los 40 kg se gana el 30 % de S/ 9. En los otros 10 kg no se gana nada.', ecuacion: [O('40'), ' × 0,30 × 9 = ', F('108')] }],
      explica: '**A** cuenta la ganancia en los 50 kg: 50 × 2,70 = 135; **C** da la ganancia de un solo kilo; **D** usa el promedio simple, S/ 8,50: 40 × 2,55 = 102, y **E** da lo que se cobra por los 40 kg, no lo que se gana.',
      respuesta: [{ negrita: 'B' }, ', ', F('S/ 108')] }),
  ];
  venta.ejemplos = EJEMPLOS_VE;
  juntar('venta', EJEMPLOS_VE, ['am|agua|12|10|3']);

  // ====================================================================================================================
  // ---------- Idea 6: aleaciones, ley y quilates ----------
  // Objeto de la primera pantalla: el taller de joyería, con el oro puro, el cobre y la pieza que sale de fundirlos.
  // Cambia: los gramos de oro y de cobre. · Permanece: 24 quilates es oro puro. · Progresa: oro en el total → ley →
  // quilates. · Se reserva: ir de los quilates a los gramos de oro (Predice). · Debe verse: los quilates son una
  // proporción, no un peso.
  const D_LEY = 'Ley = peso del metal fino ÷ peso total de la aleación.';
  const D_K = 'Quilates = 24 × ley del oro. El oro puro es de 24 quilates.';
  const D_CU = 'El cobre no tiene oro: entra con ley 0 (0 quilates).';
  const D_FUND = 'Al fundir se suman los pesos de metal fino y se suman los pesos totales.';
  const qt = v => `${f2(v)} ${Math.abs(v - 1) < 1e-9 ? 'quilate' : 'quilates'}`;
  const joyaFig = (oro, cu) => fig(fila([it('lingote', 'Oro puro', [gr(oro)], { tam: 0.6 + 0.01 * oro, tono: 0.45 }), it('lingote', 'Cobre', [gr(cu)], { tam: 0.6 + 0.01 * cu, tono: 0.04 }), it('anillo', 'Aleación', [D(gr(oro + cu)), V(qt(24 * oro / (oro + cu)))])], ['+', '=']));
  const KS = [10, 12, 14, 15, 16, 18, 20, 21, 22], WS = [4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 30, 36, 40, 48];
  function casoConv(r, modo, idea = 'quilates') {
    for (let i = 0; i < 800; i++) {
      const K = r.elegir(KS), W = r.elegir(WS), fino = W * K / 24;
      if (!exacto(fino, 1) || usado(idea, `cv|${modo}|${W}|${K}`)) continue;
      return { modo, K, W, fino, otro: W - fino };
    }
    throw new Error('casoConv');
  }
  const enunConv = (q, quien) => (q.modo === 'gramos' ? `${quien} tiene una cadena de oro de ${q.K} quilates que pesa ${gr(q.W)}. ¿Cuántos gramos de oro puro tiene la cadena?`
    : `${quien} funde ${gr(q.fino)} de oro puro con ${gr(q.otro)} de cobre. ¿De cuántos quilates es la aleación?`);
  function opcionesConv(q) {
    if (q.modo === 'gramos') return opciones(q.fino, [
      { id: 'k100', valor: q.W * q.K / 100, error: 'MZ-K100', siFuera: v => `Tomar una parte del peso está bien, pero el ${q.K} % de ${gr(q.W)} da ${v}: los quilates no son un porcentaje. Son partes de 24, no de 100.` },
      { id: 'otro', valor: q.otro, error: 'AT-CUAL', siFuera: v => `${v} es lo que pesa el otro metal de la cadena, bien calculado. Piden el oro: las ${q.K} partes de cada 24.` },
      { id: 'todo', valor: q.W, error: 'MZ-TODO', siFuera: v => `La cadena es «de oro», pero no toda: ${v} es su peso entero. Solo el oro de 24 quilates es puro; esta es de ${q.K}.` },
      { id: 'k', valor: q.K, error: 'MZ-K100', siFuera: v => `Los ${q.K} quilates no son ${v}: los quilates no pesan. Dicen qué fracción de la pieza es oro.` },
    ], gr);
    return opciones(q.K, [
      { id: 'pct', valor: q.fino / q.W * 100, error: 'MZ-K100', siFuera: v => `El oro entre el total está bien, pero multiplicar por 100 da ${v}: eso sería el porcentaje. Los quilates van sobre 24.` },
      { id: 'otro', valor: 24 * q.otro / q.W, error: 'AT-CUAL', siFuera: v => `Repartir en 24 partes está bien, pero ${v} sale de las partes de cobre. Los quilates cuentan las partes de oro.` },
      { id: 'gramos', valor: q.fino, error: 'MZ-K100', siFuera: v => `Los gramos de oro no son los quilates: ${v} sale de leer el peso. Los quilates comparan el oro con el peso total, sobre 24.` },
      { id: 'razon', valor: 24 * q.fino / q.otro, error: 'MZ-BASE', siFuera: v => `Comparar el oro con el cobre da ${v}, pero la ley compara el oro con toda la aleación: oro más cobre.` },
    ], qt, 4, { max: 100 });
  }
  const solConv = q => (q.modo === 'gramos' ? { texto: `De cada 24 partes de la cadena, ${q.K} son oro: esa fracción de su peso es oro puro.`, ecuacion: [fr(I(q.K), '24'), ' × ', O(q.W), ' = ', F(gr(q.fino))] }
    : { texto: `La aleación pesa ${gr(q.W)}. Su ley es el oro entre ese total, y los quilates son 24 veces la ley.`, ecuacion: [fr(f2(q.fino), O(f2(q.W))), ' × 24 = ', F(qt(q.K))] });
  // Fundir dos aleaciones de oro.
  function casoFund(r, idea = 'quilates') {
    for (let i = 0; i < 800; i++) {
      const K1 = r.elegir(KS), K2 = r.elegir(KS.concat([24])), W1 = r.elegir(WS), W2 = r.elegir(WS), T = W1 + W2, Km = (W1 * K1 + W2 * K2) / T;
      if (K1 >= K2 || W1 === W2 || !exacto(Km, 1) || Math.abs(Km - (K1 + K2) / 2) < 0.03 * Km || usado(idea, `fu|${W1}|${K1}|${W2}|${K2}`)) continue;
      return { K1, K2, W1, W2, T, Km };
    }
    throw new Error('casoFund');
  }
  const enunFund = (q, quien) => `${quien} funde ${gr(q.W1)} de oro de ${q.K1} quilates con ${gr(q.W2)} de oro de ${q.K2} quilates. ¿De cuántos quilates es la aleación que sale?`;
  function opcionesFund(q) {
    return opciones(q.Km, [
      { id: 'prom', valor: (q.K1 + q.K2) / 2, error: 'AR15', siFuera: v => `Sumar los quilates y dividir entre 2 da ${v}: eso vale solo con el mismo peso de cada pieza. Aquí pesan ${gr(q.W1)} y ${gr(q.W2)}.` },
      { id: 'cruz', valor: (q.W1 * q.K2 + q.W2 * q.K1) / q.T, error: 'MZ-CRUZ', siFuera: v => `Pesar cada pieza por sus quilates y repartir entre ${gr(q.T)} está bien, pero con los quilates cruzados da ${v}: cada peso va con sus propios quilates.` },
      { id: 'uno', valor: q.W1 > q.W2 ? q.K1 : q.K2, error: 'MZ-UNO', siFuera: v => `La pieza más pesada sí cuenta más, pero ${v} es lo suyo sola: la otra también entra y corre el resultado.` },
      { id: 'otro', valor: q.W1 > q.W2 ? q.K2 : q.K1, error: 'MZ-UNO', siFuera: v => `${v} es lo de una sola de las piezas. Al fundirlas, el oro de las dos se reparte en el peso de las dos.` },
    ], qt, 4, { max: 24 });
  }
  const ecFund = q => [fr([O(q.W1), ' × ', I(q.K1), ' + ', O(q.W2), ' × ', I(q.K2)], [O(q.W1), ' + ', O(q.W2)]), ' = ', fr(f0(q.W1 * q.K1 + q.W2 * q.K2), O(q.T)), ' = ', F(qt(q.Km))];
  // Cuánto cobre (baja) o cuánto oro puro (sube) agregar.
  function casoAgr(r, idea = 'quilates') {
    for (let i = 0; i < 1500; i++) {
      const K1 = r.elegir(KS), K2 = r.elegir(KS), W = r.elegir(WS), modo = K2 < K1 ? 'cobre' : 'oro';
      const x = modo === 'cobre' ? W * K1 / K2 - W : W * (K2 - K1) / (24 - K2);
      if (K1 === K2 || Math.abs(K1 - K2) === 1 || 24 - K2 === 1 || !entero(x) || x <= 0 || x > 60 || usado(idea, `ag|${W}|${K1}|${K2}`)) continue;
      return { modo, K1, K2, W, x, Tf: W + x, d: Math.abs(K1 - K2) };
    }
    throw new Error('casoAgr');
  }
  const enunAgr = (q, quien) => `${quien} tiene ${gr(q.W)} de oro de ${q.K1} quilates. ¿Cuántos gramos de ${q.modo === 'cobre' ? 'cobre' : 'oro puro'} debe fundir con ellos para que la aleación quede de ${q.K2} quilates?`;
  function opcionesAgr(q) {
    if (q.modo === 'cobre') return opciones(q.x, [
      { id: 'dif', valor: q.W * q.d / 24, error: 'MZ-DIF', siFuera: v => `Bajan ${q.d} quilates, bien, pero tomar ${q.d}/24 de ${gr(q.W)} da ${v}: esa cuenta no mira que el peso total crece al agregar cobre.` },
      { id: 'final', valor: q.Tf, error: 'AT-CUAL', siFuera: v => `El peso que debe tener la aleación al final, ${v}, está bien hallado. Piden solo el cobre: falta restar los ${gr(q.W)} que ya había.` },
      { id: 'prop', valor: q.W * q.K2 / q.K1, error: 'MZ-PROP', siFuera: v => `Comparar ${q.K2} con ${q.K1} está bien, pero ${q.W} × ${q.K2}/${q.K1} da ${v}: eso achica el peso, y al agregar cobre el peso crece.` },
      { id: 'fino', valor: q.W * q.K1 / 24, error: 'AT-CUAL', siFuera: v => `${v} es el oro puro que hay, bien calculado, y no cambia. Piden el cobre: busca el peso en que ese oro es ${q.K2} partes de 24.` },
    ], gr);
    return opciones(q.x, [
      { id: 'dif', valor: q.W * q.d / 24, error: 'MZ-DIF', siFuera: v => `Faltan ${q.d} quilates, bien, pero ${q.d}/24 de ${gr(q.W)} da ${v}: al agregar oro también crece el peso total, y hace falta más.` },
      { id: 'final', valor: q.Tf, error: 'AT-CUAL', siFuera: v => `El peso que queda al final, ${v}, está bien hallado. Piden solo el oro que se agrega: falta restar los ${gr(q.W)} que ya había.` },
      { id: 'inv', valor: q.W * q.d / q.K2, error: 'MZ-BASE', siFuera: v => `Usar los ${q.d} quilates que faltan está bien, pero dividir entre ${q.K2} da ${v}: se divide entre lo que le falta a la meta para ser oro puro, ${24 - q.K2}.` },
      { id: 'aspa', valor: q.W * (24 - q.K2) / q.d, error: 'MZ-ASPA', siFuera: v => `Las distancias ${q.d} y ${24 - q.K2} están bien, pero con la razón al revés da ${v}: se pone menos del que está más lejos de la meta.` },
    ], gr);
  }
  const ecAgr = q => (q.modo === 'cobre'
    ? [fr(I(q.K1), '24'), ' × ', O(q.W), ` = ${f2(q.W * q.K1 / 24)}`, SEP, `${f2(q.W * q.K1 / 24)} ÷ `, fr(I(q.K2), '24'), ` = ${f0(q.Tf)}`, SEP, `${f0(q.Tf)} − `, O(q.W), ' = ', F(gr(q.x))]
    : [fr(O(q.W), C2), ' = ', fr([`24 − ${q.K2}`], [`${q.K2} − `, I(q.K1)]), ' = ', fr(24 - q.K2, q.d), SEP, C2, ' = ', O(q.W), ` × ${q.d} ÷ ${24 - q.K2} = `, F(gr(q.x))]);
  const solAgr = q => ({ texto: q.modo === 'cobre' ? `El oro puro no cambia. Debe ser ${q.K2} partes de cada 24 del peso nuevo: ese peso menos lo que había es el cobre.`
    : `El oro puro entra con 24 quilates. En el aspa, lo que le falta a la pieza, ${q.d}, lo pone lo que le sobra al oro puro, ${24 - q.K2}.`, ecuacion: ecAgr(q) });

  const quilates = {
    id: 'quilates',
    titulo: 'Aleaciones: ley y quilates',
    pregunta: '¿Cuánto oro tiene una joya de 18 quilates?',
    temas: ['Aleaciones y ley del oro en quilates'],
    pieza: PZ,
    aprendizaje: 'La ley es el metal fino entre el peso total; en el oro, 24 quilates es puro. Al fundir, cada pieza pesa según sus gramos.',
    actividad: 'Fundir oro puro con cobre y ver de cuántos quilates sale la pieza.',
    lee: {
      tarjetas: [
        { titulo: 'El oro puro es blando', texto: 'Un anillo de oro puro se raya y se dobla con facilidad. Por eso los joyeros funden el oro con otro metal más duro, como el cobre. Una mezcla de metales fundidos se llama aleación.' },
        { titulo: 'Metal fino', texto: 'En una aleación, al oro o a la plata que interesa se le llama metal fino. La pieza entera pesa más que su metal fino, porque también lleva el otro metal.',
          pieza: PZ, dibujo: fig(fila([it('lingote', 'Oro puro', ['metal fino'], { tono: 0.45 }), it('lingote', 'Cobre', ['el otro metal'], { tam: 0.8, tono: 0.04 }), it('anillo', 'Aleación', ['la pieza entera'])], ['+', '='])) },
        { titulo: 'Qué mirar al jugar', texto: 'Elige cuántos gramos de oro puro y de cobre se funden. La lectura dice qué fracción de la pieza es oro y cuántos quilates son. Fíjate qué pasa con los quilates cuando solo agregas cobre.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'En un taller de joyería se funde oro puro con cobre. Elige cuántos gramos van de cada metal.',
      mision: {
        texto: 'Arma una pieza de 40 gramos que sea de 18 quilates.',
        logrado: v => v.ORO === 30 && v.CU === 10,
        bien: ['Listo: 30 g de oro en 40 g. Tres cuartas partes de la pieza son oro.'],
        pista: 'El oro puro, sin cobre, es de 24 quilates. ¿Qué fracción de 24 es 18?',
      },
      voz: 'Los quilates no pesan: comparan.',
      leyenda: [
        { s: O('g'), t: 'el peso total de la aleación' },
        { s: I('ley'), t: 'la fracción de la pieza que es oro' },
        { s: I('quilates'), t: 'esa misma fracción, contada sobre 24' },
      ],
      controles: [
        { id: 'ORO', etiqueta: 'Gramos de oro puro', min: 5, max: 40, paso: 5, inicio: 20, unidad: 'g', decimales: 0 },
        { id: 'CU', etiqueta: 'Gramos de cobre', min: 0, max: 40, paso: 5, inicio: 20, unidad: 'g', decimales: 0 },
      ],
      dibujo: v => joyaFig(v.ORO, v.CU),
      lectura: v => [`${gr(v.ORO)} de oro en `, O(gr(v.ORO + v.CU)), ' → ley ', I(f3(v.ORO / (v.ORO + v.CU))), ' → ', I(qt(24 * v.ORO / (v.ORO + v.CU)))],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un anillo de oro de 18 quilates pesa 8 g. ¿Cuántos gramos de oro puro tiene?',
      datos: ['Anillo: 8 g, de 18 quilates.', 'El oro puro es de 24 quilates.'],
      voz: 'Ahora te dan los quilates y buscas el oro.',
      opciones: [
        { id: 'c', texto: '6 g', correcta: true },
        { id: 'k100', texto: '1,44 g', error: 'MZ-K100', siFuera: 'Tomar una parte del peso está bien, pero el 18 % de 8 g da 1,44 g: los quilates no son un porcentaje. Se cuentan sobre 24, no sobre 100.' },
        { id: 'otro', texto: '2 g', error: 'AT-CUAL', siFuera: 'En el anillo sí hay 2 g, pero del otro metal: son las 6 partes de cada 24 que no son oro. Piden el oro.' },
        { id: 'todo', texto: '8 g', error: 'MZ-TODO', siFuera: 'El anillo es «de oro», pero no todo es oro: solo el de 24 quilates es puro. Uno de 18 quilates lleva también otro metal.' },
      ],
      dibujo: fig(fila([it('anillo', 'Anillo', [D('8 g'), V('18 quilates'), '? g de oro puro'])])),
      revelar: fig({ escenas: [fila([it('anillo', 'Anillo', [D('8 g'), V('18 quilates'), S('6 g de oro puro')])])], nota: [S('18 de 24 partes: tres cuartos de 8 g')] }),
      coincide: 'Coincide: 18 de cada 24 partes son oro, tres cuartos del anillo.',
      noCoincide: 'Revisemos: si 24 quilates es todo oro, ¿qué fracción del anillo es oro con 18 quilates?',
    },
    mira: {
      haz: ['Mira el anillo por dentro', 'Pesa el oro del anillo'],
      pieza: PZ,
      datos: { escena: 'tiras', max: 24, tiras: [{ rotulo: 'Oro puro: 24 de 24 partes', total: 24, puro: 24, texto: '24 quilates' }, { rotulo: 'El anillo: 18 de 24 partes', total: 24, puro: 18, texto: '18 quilates', desde: 1 }], nota: [S('3/4 de 8 g: 6 g de oro', 2)] },
      voz: 'Dieciocho partes de veinticuatro.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los quilates cuentan cuántas de 24 partes iguales de una pieza son oro puro. El oro puro tiene las 24: es de 24 quilates.' },
        { estado: { corte: 1 }, texto: 'En el anillo, 18 de cada 24 partes son oro. Esa fracción es su ley: tres cuartos, que en decimal es 0,750.', ecuacion: [fr(I('18'), '24'), ' = ', fr('3', '4'), ' = 0,750'] },
        { estado: { corte: 2 }, texto: 'De los 8 g del anillo, tres cuartos son oro: 6 g. Los otros 2 g son de otro metal, que lo hace más duro.', ecuacion: [fr('3', '4'), ' × ', O('8'), ' = ', F('6')] },
      ],
    },
    regla: {
      texto: 'Una aleación es una mezcla de metales fundidos. Su ley, L (esta L no es la de litros), es la fracción de su peso que es metal fino. En el oro, la ley también se dice en quilates, K: cuántas de 24 partes son oro puro. Al fundir, se suman el metal fino y los pesos.',
      ecuacion: ['L = ', fr('metal fino', O('peso total')), SEP, 'K = 24 × L', SEP, fr('30', O('40')), ' = 0,750', SEP, '24 × 0,750 = ', I('18')],
      condicion: 'la ley y el peso hablan del mismo metal fino y nada se pierde al fundir; el cobre, o cualquier metal sin oro, entra con ley 0.',
      voz: 'Metal fino entre peso total.',
      dibujo: joyaFig(30, 10),
    },
    // En el mundo (4k): la medalla de oro de Tokio 2020 (olympics.com, diseño de las medallas; búsqueda del 10 dic): unos
    // 556 g, con más de 6 g de baño de oro sobre plata pura. Sin escribir «6 g» (la respuesta de la Predice).
    mundo: {
      hecho: 'La medalla de oro es casi toda de plata',
      parrafos: [
        'La medalla de oro de los Juegos Olímpicos de Tokio 2020 pesa unos 556 gramos, más de medio kilo. Sin embargo, casi todo ese peso es plata pura, y el oro es solo un baño de algo más de seis gramos por fuera.',
        ['Su ley de oro es el oro que tiene entre todo lo que pesa, y sale muy pequeña.',
          { linea: ['ley ≈ 6 ÷ 556 ≈ 0,011'] },
          'Una medalla maciza de oro costaría muchísimo más, y por eso las medallas de oro de hoy son de plata con un baño dorado.'],
      ],
      pregunta: {
        texto: 'Si la ley de oro de la medalla es cerca de 0,011, ¿de cuántos quilates sería, más o menos?',
        opciones: [
          { id: 'c', texto: 'Menos de 1 quilate', correcta: true },
          { id: 'k100', texto: 'Unos 11 quilates', error: 'MZ-K100', siFuera: 'El 11 sale de leer los decimales de la ley, pero los quilates son 24 veces la ley, y 0,011 es muy poco.' },
          { id: 'todo', texto: '24 quilates', error: 'MZ-TODO', siFuera: 'El baño de afuera sí es oro, pero los quilates miran toda la pieza: casi todo su peso es plata.' },
        ],
        porque: 'Los quilates son 24 veces la ley: 24 × 0,011 ≈ 0,26. No llega ni a un quilate: un anillo de 18 quilates tiene mucho más oro en cada gramo.',
      },
      fuente: 'Comité Olímpico Internacional (olympics.com), medallas de Tokio 2020: la de oro pesa unos 556 g y lleva un baño de oro sobre plata.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = tipoDe(s), quien = 'Una orfebre de Catacaos';
        if (tipo === 1) {
          const q = casoFund(r);
          return {
            _tipo: 'fundir', _q: q, enunciado: enunFund(q, quien), datos: [D_K, D_FUND],
            pasos: [
              { tipo: 'pide', texto: 'Piden los quilates de la aleación que sale de fundir las dos piezas.' },
              { tipo: 'datos', texto: ['Cada pieza da su peso y sus quilates: ', O(gr(q.W1)), ' de ', I(q.K1), ' y ', O(gr(q.W2)), ' de ', I(q.K2), '.'] },
              { tipo: 'regla', texto: 'Es una mezcla: se suma el oro de cada pieza y se suman los pesos. Con quilates se puede hacer la cuenta directa, pesando cada pieza por sus quilates.', ecuacion: ['K = ', fr([C1, ' × ', sb(I('K'), '1'), ' + ', C2, ' × ', sb(I('K'), '2')], [C1, ' + ', C2])] },
              { tipo: 'cuentas', texto: `Se multiplica cada peso por sus quilates y se reparte entre los ${gr(q.T)}.`, ecuacion: ecFund(q) },
              { tipo: 'sentido', texto: `${qt(q.Km)} queda entre ${q.K1} y ${q.K2}, y más cerca de ${q.W1 > q.W2 ? q.K1 : q.K2}: los quilates de la pieza que pesa más.` },
            ],
            respuesta: [F(qt(q.Km))],
          };
        }
        if (tipo === 2) {
          const q = casoAgr(r);
          return {
            _tipo: 'agregar', _q: q, enunciado: enunAgr(q, quien), datos: [D_K, q.modo === 'cobre' ? D_CU : D_ASPA, D_FUND],
            pasos: [
              { tipo: 'pide', texto: `Piden los gramos de ${q.modo === 'cobre' ? 'cobre' : 'oro puro'} que se agregan.` },
              { tipo: 'datos', texto: `Hay ${gr(q.W)} de ${q.K1} quilates, y la meta es ${q.K2} quilates. ${q.modo === 'cobre' ? 'El cobre no trae oro.' : 'El oro puro es de 24 quilates.'}` },
              { tipo: 'regla', texto: q.modo === 'cobre' ? 'El cobre no cambia el oro puro que hay: solo hace crecer el peso total. Los quilates nuevos son ese mismo oro entre el peso nuevo.' : 'Es una mezcla de la pieza con oro de 24 quilates: las cantidades van en razón inversa a las distancias a la meta.', ecuacion: ['K = 24 × ', fr('oro puro', O('peso total'))] },
              { tipo: 'cuentas', texto: q.modo === 'cobre' ? `Primero el oro puro; después, el peso en que ese oro es ${q.K2} partes de 24, y se le resta lo que había.` : `A la pieza le faltan ${q.d} quilates y al oro puro le sobran ${24 - q.K2}.`, ecuacion: ecAgr(q) },
              { tipo: 'sentido', texto: `Comprueba: al final hay ${f2(q.W * q.K1 / 24 + (q.modo === 'oro' ? q.x : 0))} g de oro puro en ${gr(q.Tf)}, y eso son ${q.K2} partes de cada 24.` },
            ],
            respuesta: [F(`${gr(q.x)} de ${q.modo === 'cobre' ? 'cobre' : 'oro puro'}`)],
          };
        }
        const q = casoConv(r, s % 2 ? 'gramos' : 'quilates');
        return {
          _tipo: 'conv', _q: q, enunciado: enunConv(q, quien), datos: [D_LEY, D_K],
          pasos: [
            { tipo: 'pide', texto: q.modo === 'gramos' ? 'Piden los gramos de oro puro que hay en la cadena.' : 'Piden los quilates de la aleación.' },
            { tipo: 'datos', texto: q.modo === 'gramos' ? `La cadena pesa ${gr(q.W)} y es de ${q.K} quilates.` : `Hay ${gr(q.fino)} de oro puro y ${gr(q.otro)} de cobre: la aleación pesa ${gr(q.W)}.` },
            { tipo: 'regla', texto: 'La ley es el oro puro entre el peso total, y los quilates son 24 veces la ley: cuántas de 24 partes son oro.', ecuacion: ['K = 24 × ', fr('oro puro', O('peso total'))] },
            { tipo: 'cuentas', texto: solConv(q).texto, ecuacion: solConv(q).ecuacion },
            { tipo: 'sentido', texto: q.modo === 'gramos' ? `${gr(q.fino)} es menos que los ${gr(q.W)} de la cadena: el resto, ${gr(q.otro)}, es otro metal.` : `${qt(q.K)} es menos que 24: la aleación no es oro puro, porque lleva cobre.` },
          ],
          respuesta: [F(q.modo === 'gramos' ? `${gr(q.fino)} de oro puro` : qt(q.K))],
        };
      },
    },
    // Ahora tú: 0 quilates, ley y gramos · 1 fundir dos aleaciones · 2 cuánto cobre o cuánto oro puro agregar (examen).
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero: ¿cuánto oro puro hay?',
      generar(s) {
        const r = azar(s), tipo = tipoDe(s), quien = 'Un joyero';
        if (tipo === 1) {
          const { c: q, ops } = conOpciones(() => casoFund(r), opcionesFund);
          return { _tipo: 'fundir', _q: q, pregunta: enunFund(q, quien), datos: [D_K, D_FUND], opciones: ops,
            solucion: { texto: `Cada pieza pesa en la cuenta según sus gramos: se multiplica cada peso por sus quilates y se reparte entre los ${gr(q.T)}.`, ecuacion: ecFund(q) } };
        }
        if (tipo === 2) {
          const { c: q, ops } = conOpciones(() => casoAgr(r), opcionesAgr);
          return { _tipo: 'agregar', _q: q, pregunta: enunAgr(q, quien), datos: [D_K, q.modo === 'cobre' ? D_CU : D_ASPA, D_FUND], opciones: ops, solucion: solAgr(q) };
        }
        const { c: q, ops } = conOpciones(() => casoConv(r, s % 2 ? 'gramos' : 'quilates'), opcionesConv);
        return { _tipo: 'conv', _q: q, pregunta: enunConv(q, quien), datos: [D_LEY, D_K], opciones: ops, solucion: solConv(q) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Aleaciones: ley y quilates» ----------
  // Comprobados al cargar y aparte: 1 → 0,750 · 2 → 12 quilates · 3 → 7 g · 4 → 37 g · 5 → 0,900 · 6 → 18 quilates ·
  // 7 → 18 quilates · 8 → 0,860 · 9 → 2 g · 10 → 16 g · 11 → 12 g (E) · 12 → 19 quilates (A) · 13 → 0,920 (D) ·
  // 14 → 20 g (C) · 15 → 40 g (B).
  comprobar('ejemplos de la idea 6', [[18 / 24, 0.75], [24 * 0.5, 12], [14 / 24 * 12, 7], [0.925 * 40, 37], [9 / 10, 0.9], [(10 * 24 + 30 * 16) / 40, 18], [15 / 20 * 24, 18],
    [(30 * 0.9 + 20 * 0.8) / 50, 0.86], [16 * 3 / 24, 2], [12 / (18 / 24), 16], [36 * 20 / 15 - 36, 12], [(20 * 18 + 10 * 21) / 30, 19], [(80 * 0.95 + 20 * 0.8) / 100, 0.92], [30 * (18 - 14) / (24 - 18), 20], [60 * (0.9 - 0.8) / (0.95 - 0.8), 40]]);
  const EJEMPLOS_QU = [
    ejemplo({ nivel: 1, titulo: 'De quilates a ley', caso: 'kl|18',
      enunciado: 'Una pulsera es de oro de 18 quilates. ¿Cuál es su ley?',
      datos: [D_K],
      solucion: [{ texto: 'De cada 24 partes, 18 son oro. La ley es esa fracción, en decimal.', ecuacion: [fr(I('18'), '24'), ' = ', F('0,750')] }],
      respuesta: [F('0,750')] }),
    ejemplo({ nivel: 1, titulo: 'De ley a quilates', caso: 'lk|0.5',
      enunciado: 'Una aleación de oro tiene ley 0,500: la mitad de su peso es oro puro. ¿De cuántos quilates es?',
      datos: [D_K],
      solucion: [{ texto: 'Los quilates son 24 veces la ley.', ecuacion: ['24 × ', I('0,500'), ' = ', F('12')] }],
      respuesta: [F('12 quilates')] }),
    ejemplo({ nivel: 1, titulo: 'El oro de una cadena', caso: 'cv|gramos|12|14',
      enunciado: 'Una cadena de oro de 14 quilates pesa 12 g. ¿Cuántos gramos de oro puro tiene?',
      datos: [D_LEY, D_K],
      figura: fig(fila([it('cadena', 'Cadena', [D('12 g'), V('14 quilates'), '? g de oro puro'])])),
      solucion: [{ texto: 'De cada 24 partes de la cadena, 14 son oro.', ecuacion: [fr(I('14'), '24'), ' × ', O('12'), ' = ', F('7')] }],
      respuesta: [F('7 g de oro puro')] }),
    ejemplo({ nivel: 1, titulo: 'Plata de ley 0,925', caso: 'pl|40|0.925',
      enunciado: 'Una cuchara de plata de ley 0,925 pesa 40 g. ¿Cuántos gramos de plata pura tiene?',
      datos: [D_LEY],
      solucion: [{ texto: 'La ley dice qué fracción del peso es plata pura. Con la plata no se usan quilates: se da la ley.', ecuacion: [I('0,925'), ' × ', O('40'), ' = ', F('37')] }],
      respuesta: [F('37 g de plata pura')] }),
    ejemplo({ nivel: 1, titulo: 'La ley de un aro', caso: 'ley|9|1',
      enunciado: 'Un aro se hizo fundiendo 9 g de plata pura con 1 g de cobre. ¿Cuál es su ley de plata?',
      datos: [D_LEY],
      solucion: [{ texto: 'El aro pesa 10 g. La plata pura se compara con ese total.', ecuacion: [fr('9', O('10')), ' = ', F('0,900')] }],
      respuesta: [F('0,900')] }),
    ejemplo({ nivel: 2, titulo: 'Fundir dos piezas', caso: 'fu|10|24|30|16',
      enunciado: 'Se funden 10 g de oro de 24 quilates con 30 g de oro de 16 quilates. ¿De cuántos quilates es la aleación?',
      datos: [D_K, D_FUND],
      figura: fig(fila([it('lingote', 'Pieza 1', [D('10 g'), V('24 quilates')], { tam: 0.7 }), it('lingote', 'Pieza 2', [D('30 g'), V('16 quilates')]), it('anillo', 'Aleación', ['40 g', '? quilates'])], ['+', '='])),
      solucion: [{ texto: 'Cada pieza pesa en la cuenta según sus gramos.', ecuacion: [O('10'), ' × ', I('24'), ' + ', O('30'), ' × ', I('16'), ' = 720'] },
        { texto: 'Se reparte entre los 40 g. Sale más cerca de 16, porque de esa pieza hay más.', ecuacion: ['720 ÷ ', O('40'), ' = ', F('18')] }],
      respuesta: [F('18 quilates')] }),
    ejemplo({ nivel: 2, titulo: 'Oro puro con cobre', caso: 'cv|quilates|20|18',
      enunciado: 'Se funden 15 g de oro puro con 5 g de cobre. ¿De cuántos quilates es la aleación?',
      datos: [D_LEY, D_K],
      solucion: [{ texto: 'La aleación pesa 20 g y tiene 15 g de oro: su ley es tres cuartos.', ecuacion: [fr('15', O('20')), ' = 0,750'] },
        { texto: 'Los quilates son 24 veces la ley.', ecuacion: ['24 × 0,750 = ', F('18')] }],
      respuesta: [F('18 quilates')] }),
    ejemplo({ nivel: 2, titulo: 'Dos platas distintas', caso: 'pl2|30|0.9|20|0.8',
      enunciado: 'Se funden 30 g de plata de ley 0,900 con 20 g de plata de ley 0,800. ¿Qué ley tiene la aleación?',
      datos: [D_LEY, D_FUND],
      solucion: [{ texto: 'Se suma la plata pura de las dos piezas.', ecuacion: [I('0,900'), ' × ', O('30'), ' + ', I('0,800'), ' × ', O('20'), ' = 43'] },
        { texto: 'Esos 43 g están en 50 g de aleación.', ecuacion: ['43 ÷ ', O('50'), ' = ', F('0,860')] }],
      respuesta: [F('0,860')] }),
    ejemplo({ nivel: 2, titulo: 'El otro metal', caso: 'otro|16|21',
      enunciado: 'Una pulsera de oro de 21 quilates pesa 16 g. ¿Cuántos gramos tiene de otros metales?',
      datos: [D_LEY, D_K],
      solucion: [{ texto: 'Si 21 de cada 24 partes son oro, las otras 3 no lo son.', ecuacion: ['24 − ', I('21'), ' = 3'] },
        { texto: 'Esa fracción del peso es el otro metal.', ecuacion: [fr('3', '24'), ' × ', O('16'), ' = ', F('2')] }],
      respuesta: [F('2 g de otros metales')] }),
    ejemplo({ nivel: 2, titulo: 'El peso de la joya', caso: 'peso|12|18',
      enunciado: 'Una joya de oro de 18 quilates tiene 12 g de oro puro. ¿Cuánto pesa la joya entera?',
      datos: [D_LEY, D_K],
      solucion: [{ texto: 'Su ley es 18/24, que es 0,750: el oro puro es tres cuartos del peso.', ecuacion: ['0,750 × ', O('peso'), ' = 12'] },
        { texto: 'El peso total sale de dividir el oro entre la ley.', ecuacion: ['12 ÷ 0,750 = ', F('16')] }],
      respuesta: [F('16 g')] }),
    ejemplo({ nivel: 3, titulo: 'Cobre para bajar a 15', caso: 'ag|36|20|15',
      enunciado: 'Un joyero tiene 36 g de oro de 20 quilates. ¿Cuántos gramos de cobre debe fundir con ellos para que quede de 15 quilates?',
      datos: [D_K, D_CU, D_FUND],
      alternativas: ['7,5 g', '48 g', '27 g', '30 g', '12 g'], correcta: '12 g',
      errores: { '7,5 g': 36 * 5 / 24, '48 g': 36 * 20 / 15, '27 g': 36 * 15 / 20, '30 g': 36 * 20 / 24 },
      solucion: [{ texto: 'El oro puro no cambia: son 20 de cada 24 partes de los 36 g.', ecuacion: [fr(I('20'), '24'), ' × ', O('36'), ' = 30'] },
        { texto: 'Esos 30 g deben ser 15 de cada 24 partes del peso nuevo. Lo que pasa de 36 g es cobre.', ecuacion: ['30 ÷ ', fr(I('15'), '24'), ' = 48', SEP, '48 − ', O('36'), ' = ', F('12')] }],
      explica: '**A** toma los 5 quilates que baja como 5/24 de 36 g: 7,5; **B** da el peso final, 48 g, sin restar; **C** achica el peso, 36 × 15 ÷ 20 = 27, y **D** da el oro puro, 30 g.',
      respuesta: [{ negrita: 'E' }, ', ', F('12 g')] }),
    ejemplo({ nivel: 3, titulo: 'Una ley dada por su impureza', caso: 'imp|20|25|10|21',
      enunciado: 'Se funden 20 g de una aleación de oro que tiene 25 % de impureza con 10 g de oro de 21 quilates. ¿De cuántos quilates es la aleación que sale?',
      datos: [D_K, D_FUND, 'Impureza: la parte de la aleación que no es metal fino.'],
      alternativas: ['19 quilates', '11 quilates', '19,5 quilates', '18 quilates', '20 quilates'], correcta: '19 quilates',
      errores: { '11 quilates': (20 * 6 + 10 * 21) / 30, '19,5 quilates': (18 + 21) / 2, '18 quilates': 18, '20 quilates': (20 * 21 + 10 * 18) / 30 },
      solucion: [{ texto: 'Con 25 % de impureza, el 75 % es oro: la ley es 0,750, que son 18 quilates.', ecuacion: ['24 × 0,750 = 18'] },
        { texto: 'Ahora se funden 20 g de 18 quilates con 10 g de 21 quilates.', ecuacion: [fr([O('20'), ' × ', I('18'), ' + ', O('10'), ' × ', I('21')], [O('30')]), ' = ', fr('570', O('30')), ' = ', F('19')] }],
      explica: '**B** usa la impureza como si fuera la ley: 25 % son 6 quilates, y sale 11; **C** promedia 18 y 21 sin mirar los pesos; **D** se queda con la primera pieza, y **E** cruza los pesos: (20 × 21 + 10 × 18) ÷ 30 = 20.',
      respuesta: [{ negrita: 'A' }, ', ', F('19 quilates')] }),
    ejemplo({ nivel: 3, titulo: 'La ley media de dos platas', caso: 'pl2|80|0.95|20|0.8',
      enunciado: 'Un taller funde 80 g de plata de ley 0,950 con 20 g de plata de ley 0,800. ¿Qué ley tiene la aleación?',
      datos: [D_LEY, D_FUND],
      alternativas: ['0,875', '1,750', '0,830', '0,920', '0,950'], correcta: '0,920',
      errores: { '0,875': (0.95 + 0.8) / 2, '1,750': 0.95 + 0.8, '0,830': (80 * 0.8 + 20 * 0.95) / 100, '0,950': 0.95 },
      solucion: [{ texto: 'La plata pura de las dos piezas se suma.', ecuacion: [I('0,950'), ' × ', O('80'), ' + ', I('0,800'), ' × ', O('20'), ' = 92'] },
        { texto: 'Son 92 g de plata pura en 100 g.', ecuacion: ['92 ÷ ', O('100'), ' = ', F('0,920')] }],
      explica: '**A** promedia las dos leyes sin mirar los pesos; **B** las suma, y una ley no pasa de 1; **C** cruza los pesos: 64 + 19 = 83 g de plata, y **E** se queda con la pieza más pesada.',
      respuesta: [{ negrita: 'D' }, ', ', F('0,920')] }),
    ejemplo({ nivel: 3, titulo: 'Oro puro para subir a 18', caso: 'ag|30|14|18',
      enunciado: 'Un joyero tiene 30 g de oro de 14 quilates. ¿Cuántos gramos de oro puro debe fundir con ellos para que quede de 18 quilates?',
      datos: [D_K, D_ASPA, D_FUND],
      alternativas: ['5 g', '50 g', '20 g', '6,67 g', '17,5 g'], correcta: '20 g',
      errores: { '5 g': 30 * 4 / 24, '50 g': 30 + 20, '6,67 g': 30 * 4 / 18, '17,5 g': 30 * 14 / 24 },
      solucion: [{ texto: 'El oro puro entra con 24 quilates. A la pieza le faltan 4 quilates para la meta y al oro puro le sobran 6.', ecuacion: [fr(O('30'), C2), ' = ', fr('24 − 18', ['18 − ', I('14')]), ' = ', fr('6', '4')] },
        { texto: 'Van 4 partes de oro puro por cada 6 de la pieza.', ecuacion: [C2, ' = ', O('30'), ' × 4 ÷ 6 = ', F('20')] }],
      explica: '**A** toma los 4 quilates que faltan como 4/24 de 30 g: 5; **B** da el peso final, 50 g; **D** divide los 4 quilates entre la meta: 30 × 4 ÷ 18 ≈ 6,67, y **E** da el oro puro que ya había, 17,5 g.',
      respuesta: [{ negrita: 'C' }, ', ', F('20 g')] }),
    ejemplo({ nivel: 3, titulo: 'El aspa con leyes', caso: 'asl|60|0.95|0.8|0.9',
      enunciado: 'Se quiere 60 g de plata de ley 0,900 fundiendo plata de ley 0,950 con plata de ley 0,800. ¿Cuántos gramos van de la plata de ley 0,950?',
      datos: [D_ASPA, D_FUND],
      alternativas: ['20 g', '40 g', '30 g', '54 g', '57 g'], correcta: '40 g',
      errores: { '20 g': 60 / 3, '30 g': 60 / 2, '54 g': 0.9 * 60, '57 g': 0.95 * 60 },
      figura: fig(aspaFig('0,950', '0,800', '0,900', { cab: 'ley', da: '?', db: '?', pie: '60 g en total' })),
      solucion: [{ texto: 'Las distancias a la meta son 0,050 y 0,100. Cruzadas: de la ley 0,950 van 0,100 partes y de la otra, 0,050: 2 por cada 1.', ecuacion: [fr('0,900 − 0,800', '0,950 − 0,900'), ' = ', fr('0,100', '0,050'), ' = ', fr('2', '1')] },
        { texto: 'De la ley 0,950 van 2 de cada 3 partes.', ecuacion: [fr('2', '3'), ' × ', O('60'), ' = ', F('40')] }],
      explica: '**A** da los gramos de la otra plata, 20; **C** reparte mitad y mitad, y saldría de ley 0,875; **D** da la plata pura de toda la aleación, 0,900 × 60, y **E** toma 0,950 de los 60 g.',
      respuesta: [{ negrita: 'B' }, ', ', F('40 g')] }),
  ];
  quilates.ejemplos = EJEMPLOS_QU;
  juntar('quilates', EJEMPLOS_QU, ['cv|gramos|8|18', 'cv|quilates|40|18']);


  // ====================================================================================================================
  // ---------- Laboratorio: la media como balanza (Mesa 7, 22 dic 2026) ----------
  // Todo número sale de nucleo/mezclas3d.js (pieza arit-mezclas-3d). Valores distintos de los de cada Predice.
  const mezclas3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/mezclas3d.js') : self.Mezclas3D);
  const m3 = val => mezclas3d().escena(val);
  const LABORATORIO = [{
    id: 'balanza-3d', titulo: 'La media en equilibrio', pieza: 'arit-mezclas-3d',
    consigna: 'El apoyo camina hasta que la regla queda a nivel: ahí está el valor de la mezcla. Cambia las cantidades y gira.',
    controles: [
      { id: 'caso', etiqueta: 'Mezcla', opciones: [{ valor: 'cafe', texto: 'Café' }, { valor: 'jugo', texto: 'Refresco' }, { valor: 'pintura', texto: 'Pintura' }, { valor: 'oro', texto: 'Oro' }], inicio: 'cafe' },
      { id: 'C1', etiqueta: 'Cantidad de la izquierda (C₁)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 3, decimales: 0 },
      { id: 'C2', etiqueta: 'Cantidad de la derecha (C₂)', color: 'c-o', min: 1, max: 9, paso: 1, inicio: 6, decimales: 0 },
      { id: 't', etiqueta: 'Camino del apoyo', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.18, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: m3(val).datos, estado: {} }),
    lectura: val => {
      const r = m3(val);
      if (!r.nivel) return [`La regla todavía cae a la ${r.tilt > 0 ? 'izquierda' : 'derecha'}`];
      const que = { cafe: 'Cada kilo sale a ', jugo: 'Zumo en la mezcla: ', pintura: 'Azul en la mezcla: ', oro: 'La aleación es de ' }[r.caso];
      return [que, F(r.valor), ...(r.caso === 'oro' ? [` (ley ${f3(r.media / 24)})`] : [])];
    },
    invitaciones: [
      { texto: 'Mezcla los cafés para que cada kilo salga a S/ 33.',
        logrado: val => val.caso === 'cafe' && Math.abs(m3(val).media - 33) < 1e-9,
        bien: 'Va el triple del caro: 33 está a 3 de 36 y a 9 de 24.',
        pista: 'S/ 33 está cerca de S/ 36: tiene que haber más del café de la derecha.' },
      { texto: 'Lleva el apoyo lo más cerca que puedas de una punta de la regla.',
        logrado: val => Math.min(m3(val).frac, 1 - m3(val).frac) < 0.1 + 1e-9,
        bien: 'La media queda más cerca del ingrediente del que hay más.',
        pista: 'Pon mucho de un ingrediente y muy poco del otro.' },
      { texto: 'Guarda dos mezclas del mismo caso con cantidades distintas y la misma media.',
        logrado: (val, gs) => { const igual = q => q.caso === val.caso && q.C1 === val.C1 && q.C2 === val.C2; return gs.some(igual) && gs.some(q => q.caso === val.caso && !igual(q) && Math.abs(m3(q).media - m3(val).media) < 1e-9); },
        bien: 'Si las dos cantidades crecen en la misma razón, la media no cambia.',
        pista: 'Guarda una mezcla, duplica las dos cantidades y guarda la otra.' },
      // 22 dic 2026: la pintura dejó de ser blanca (0 %) con azul (60 %) y junta dos concentraciones intermedias, celeste al
      // 20 % y azul al 50 %. El reto conserva su número y su sentido (va el doble de la más clara): 30 en vez de 20.
      { texto: 'Prepara una pintura al 30 % de azul.',
        logrado: val => val.caso === 'pintura' && Math.abs(m3(val).media - 30) < 1e-9,
        bien: 'Va el doble de celeste: 30 está a 10 de 20 y a 20 de 50.',
        pista: 'El 30 está más cerca de 20 que de 50: hace falta más pintura celeste.' },
      { texto: 'Funde los dos oros para obtener una aleación de 15 quilates.',
        logrado: val => val.caso === 'oro' && Math.abs(m3(val).media - 15) < 1e-9,
        bien: 'Va el triple del de 12: 15 dista 3 de 12 y 9 de 24.',
        pista: 'Compara distancias: de 12 a 15 hay 3; de 15 a 24, 9.' },
    ],
  }];

  const GLOSARIO = [
    // Idea 1
    { termino: 'mezcla', formas: ['mezclas', 'mezcla'], def: 'Lo que resulta de juntar dos o más ingredientes en un solo montón o en un solo recipiente.',
      simple: 'Varias cosas juntas en un mismo saco o en una misma jarra.',
      ejemplos: ['Arroz corriente con arroz extra.', 'Zumo de fruta con agua.', 'Oro fundido con cobre.'] },
    { termino: 'ingrediente', formas: ['ingredientes', 'ingrediente'], def: 'Cada una de las cosas que entran en una mezcla, con su cantidad y con lo que vale cada unidad.',
      simple: 'Cada cosa que echas a la mezcla.',
      ejemplos: ['Los dos cafés de un saco mezclado.', 'El agua también es un ingrediente.', 'Una mezcla ya hecha puede ser ingrediente de otra.'] },
    { termino: 'precio medio', simbolo: 'P_m', formas: ['precio medio', 'precios medios'], def: 'Lo que cuesta cada unidad de una mezcla: el costo total de los ingredientes entre la cantidad total.',
      simple: 'A cuánto te sale cada kilo de lo que mezclaste.',
      ejemplos: ['Si 4 kg de mezcla costaron S/ 20, sale a S/ 5 el kilo.', 'Queda entre el precio más bajo y el más alto.', 'Se acerca al ingrediente que pone más cantidad.'] },
    // Idea 2
    { termino: 'concentración', formas: ['concentración', 'concentraciones'], def: 'El porcentaje de una mezcla que es parte pura: la parte pura entre el total de la mezcla, por 100.',
      simple: 'Qué tan cargada está una mezcla.',
      ejemplos: ['Un refresco con 1 L de zumo en 4 L está al 25 %.', 'El agua sola está al 0 %; el zumo solo, al 100 %.', 'En algunos exámenes va en grados: 35° es 35 %.'] },
    { termino: 'parte pura', formas: ['parte pura', 'partes puras'], def: 'Lo que se cuenta aparte dentro de una mezcla: el zumo de un refresco o el azúcar de un almíbar.',
      simple: 'Lo que le da el sabor a la mezcla.',
      ejemplos: ['La pulpa de un néctar.', 'La sal disuelta en el agua de las aceitunas.', 'No se va cuando el agua se evapora.'] },
    { termino: 'evaporar', formas: ['evaporar', 'evapora', 'evaporarla', 'evaporaron', 'se evapora'], def: 'Pasar de líquido a vapor. Al hervir una mezcla con agua, el agua se va y lo disuelto se queda.',
      simple: 'Lo que le pasa al agua de la olla cuando hierve mucho rato.',
      ejemplos: ['El almíbar se espesa al hervir.', 'La sal queda en la olla cuando el agua se va.', 'La parte pura es la misma, en menos mezcla.'] },
    // Idea 3
    { termino: 'meta', formas: ['meta', 'metas'], def: 'El valor que se quiere para la mezcla: el precio o la concentración a la que debe salir.',
      simple: 'A cuánto quieres que salga la mezcla.',
      ejemplos: ['Una mezcla que salga a S/ 12 el kilo.', 'Un refresco que quede al 40 %.', 'Tiene que estar entre los valores de los ingredientes.'] },
    { termino: 'regla del aspa', formas: ['regla del aspa', 'aspa'], def: 'Cuenta que da la razón de una mezcla: las cantidades van en razón inversa a las distancias a la meta.',
      simple: 'Un cruce de restas que dice cuánto poner de cada uno.',
      ejemplos: ['Con S/ 5 y S/ 9 y meta S/ 8: 1 parte del barato y 3 del caro.', 'Sale del balance: lo que falta se paga con lo que sobra.', 'Sirve con precios, con concentraciones y con leyes.'] },
    { termino: 'balance', formas: ['balance'], def: 'La cuenta que iguala lo que les falta a unos kilos con lo que les sobra a otros.',
      simple: 'Lo que falta de un lado se paga con lo que sobra del otro.',
      ejemplos: ['3 kg a los que les falta S/ 1 y 1 kg al que le sobran S/ 3.', 'Como un sube y baja en equilibrio.', 'Si no cuadra, la mezcla no sale en la meta.'] },
    // Idea 4
    { termino: 'mezcla homogénea', formas: ['bien removida', 'bien removido', 'mezcla homogénea'], def: 'Mezcla que es igual en todas sus partes: cualquier porción tiene la misma concentración.',
      simple: 'Todo parejo: cada vaso sale con el mismo sabor.',
      ejemplos: ['Un refresco recién removido.', 'Cada litro que se saca tiene el mismo porcentaje de zumo.', 'Si se asienta la pulpa, deja de serlo.'] },
    { termino: 'reponer', formas: ['reponer', 'repone', 'completa con agua', 'completar con agua', 'se completa'], def: 'Volver a llenar un recipiente hasta el total que tenía, con agua o con otra mezcla.',
      simple: 'Volver a llenar lo que sacaste.',
      ejemplos: ['Sacar 5 L de un bidón y echarle 5 L de agua.', 'El total vuelve; el zumo que salió, no.', 'Con agua, la concentración baja.'] },
    { termino: 'dilución en serie', formas: ['dilución en serie', 'diluciones en serie'], def: 'Cadena de mezclas en la que cada una se hace con una parte de la anterior y agua limpia.',
      simple: 'Aguar lo ya aguado, varias veces seguidas.',
      ejemplos: ['Un mililitro de muestra en nueve de agua, y otra vez.', 'Cada paso deja un décimo del anterior.', 'Las fracciones se multiplican.'] },
    // Idea 5
    { termino: 'costo por unidad', formas: ['costo por unidad', 'costo de cada kilo', 'costo de cada unidad', 'costo por kilo'], def: 'Lo que le costó al vendedor cada unidad que vende: todo lo pagado entre lo que se vende.',
      simple: 'Lo que te costó cada kilo que vas a vender.',
      ejemplos: ['Pagas S/ 60 y vendes 15 kg: S/ 4 el kilo.', 'En una mezcla, es su precio medio.', 'Sube si parte de lo comprado se malogra.'] },
    { termino: 'merma', formas: ['merma', 'mermas', 'se malogra', 'se malogran', 'malogrado'], def: 'Lo que se pierde de una mercadería y ya no se puede vender, aunque se pagó.',
      simple: 'Lo que se echa a perder y no llegas a vender.',
      ejemplos: ['La fruta que se malogra en el puesto.', 'Los granos que se caen al pasar de un saco a otro.', 'Quita kilos para vender, pero no quita soles pagados.'] },
    // Idea 6
    { termino: 'aleación', formas: ['aleación', 'aleaciones'], def: 'Mezcla de dos o más metales que se funden juntos.',
      simple: 'Metales derretidos y mezclados en una sola pieza.',
      ejemplos: ['Oro con cobre, en casi todas las joyas.', 'El bronce: cobre con estaño.', 'Las monedas de todos los días.'] },
    { termino: 'metal fino', formas: ['metal fino', 'oro puro', 'plata pura'], def: 'El metal valioso de una aleación, el que se sigue en la cuenta: el oro o la plata.',
      simple: 'El oro o la plata de verdad que hay dentro de la pieza.',
      ejemplos: ['El oro de un anillo.', 'La plata de una cuchara de plata.', 'Pesa menos que la pieza entera.'] },
    { termino: 'ley', simbolo: 'L', formas: ['ley', 'leyes'], def: 'La fracción del peso de una aleación que es metal fino: peso del metal fino entre peso total.',
      simple: 'Qué parte de la pieza es oro o plata de verdad.',
      ejemplos: ['Ley 0,500: la mitad de la pieza es metal fino.', 'El metal puro tiene ley 1.', 'El cobre tiene ley 0 de oro.'] },
    { termino: 'quilate', simbolo: 'K', formas: ['quilates', 'quilate'], def: 'Cada una de las 24 partes iguales en que se cuenta la pureza del oro.',
      simple: 'Cuántas de 24 partes de la joya son oro.',
      ejemplos: ['12 quilates: la mitad es oro.', '24 quilates: oro puro.', 'No es un peso: una joya grande y una chica pueden tener los mismos.'] },
  ];
  const IDEAS = [precioMedio, concentracion, aspa, retirar, venta, quilates];

  return {
    unidad: 'aritmetica.mezclas-y-aleaciones',
    version: '0.2.1',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-mezcla.js', '/nucleo/mezclas3d.js', '/nucleo/kit/piezas/arit-mezclas-3d.js', '/app/sala/holo-tienda.js', '/contenido/escenas/aritmetica/mezclas-y-aleaciones.js'],
    letras: {
      C_1: 'la cantidad del primer ingrediente (kilos, litros o gramos)',
      C_2: 'la cantidad del segundo ingrediente',
      P_1: 'el precio por unidad del primer ingrediente',
      P_2: 'el precio por unidad del segundo ingrediente',
      P_m: 'el precio medio: lo que cuesta cada unidad de la mezcla',
      P_v: 'el precio de venta de cada unidad de la mezcla',
      G: 'la ganancia: precio de venta menos costo',
      L: 'la ley de una aleación: metal fino entre peso total',
      K: 'los quilates del oro: cuántas de 24 partes son oro puro',
      x: 'la cantidad que se busca',
      p: 'el número del porcentaje de ganancia (p %)',
      K_1: 'los quilates de la primera pieza', K_2: 'los quilates de la segunda pieza',
    },
    glosario: GLOSARIO,
    laboratorio: LABORATORIO,
    laboratorioIdeas: { 'balanza-3d': ['precio-medio', 'concentracion', 'aspa', 'quilates'] },
    historia: {
      texto: 'Los problemas de mezclas son mucho más antiguos que la química moderna. En el siglo XIII, Yang Hui resolvió a su manera un problema de los Nueve capítulos: un cubo de jade y piedra, que pesan distinto: con su peso total se halla cuánto hay de cada uno. No usaban porcentajes ni nuestros símbolos, pero la estructura es la misma: cada parte aporta según cuánto hay de ella.',
      pregunta: '¿Cómo sabrías cuánto oro tiene una joya sin separarlo?',
      fuente: { titulo: 'O’Connor y Robertson, Yang Hui — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Yang_Hui/' },
    },
    ideas: IDEAS,
  };
});
