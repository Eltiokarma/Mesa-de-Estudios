/*
 * Teoría de «Electrostática» (fisica.electrostatica), para 5.º de secundaria y preuniversitario. Rehecha el 10 dic 2026 con
 * el método delegado (docs/metodo/unidad/etapa-delegada.md y lecciones-e10-e11.md; propuesta en
 * docs/etapa15/propuesta-fisica.md; Gerson delegó el criterio y revisa después). Primera unidad de la rama de
 * electricidad. Usa la tercera ley y F = m · a de Dinámica, y el trabajo y la energía de Trabajo y energía; todo lo que
 * usa vuelve a ir en Datos.
 *
 * Las seis ideas (cinco ids de antes y `campo`, que reemplaza a `campo-uniforme`; REHECHAS_E6 en nucleo/avance.js, marca
 * prediccionEST):
 *   1 `electrizacion` «Carga y electrización» ........ un globo y una chompa de lana; papelitos; dos esferas con soporte.
 *   2 `coulomb` «La ley de Coulomb» .................. dos esferitas metálicas sobre soportes, con su regla.
 *   3 `campo` «El campo eléctrico» ................... una esfera cargada (la fuente) y una bolita de prueba (la sonda).
 *   4 `campo-potencial` «Potencial eléctrico» ........ la esfera y una sonda que marca voltios; dos placas con su fuente.
 *   5 `serie-paralelo` «Condensadores en serie y paralelo»  un condensador de aparato y el circuito con la pila.
 *   6 `energia-condensador` «Energía de un condensador»     dos placas paralelas con su fuente, a separación variable.
 * Objetos: pieza fis-electro (nucleo/kit/piezas/fis-electro.js), dibujos de prueba (data-prueba); los circuitos, fis-circuito;
 * la mesa 3D «Cargas en el espacio», fis-cargas-3d con el motor de plantillas/electrostatica (17 dic 2026).
 *
 * Letras (propuesta §5; campo `letras`): q la carga de un cuerpo o de la sonda; Q la carga de la fuente o de un
 * condensador; e la carga elemental; n el número de electrones; k la constante de Coulomb; r la distancia entre centros;
 * d la separación entre placas; F la fuerza eléctrica; E el campo (aviso en «Lee» 3: en Trabajo y energía, E con
 * subíndice era una energía); V el potencial de un punto; ΔV la diferencia de potencial (el voltaje); W el trabajo del
 * campo; U la energía potencial eléctrica; C la capacidad; A el área de una placa; ε₀ la permitividad del vacío.
 * COLORES (un color por magnitud, molde §5b; prueba en electrostatica.test.js): q y Q naranja (c-o), r y d turquesa
 *   (c-i), F carmín (c-h, como las fuerzas de Gravitación), V y ΔV violeta (c-f). E, W, U, C, k, e, n, A y ε₀ en tinta
 *   (la respuesta en tinta va en negrita). Sin verde: E va junto a q y a F.
 * Unidades: cargas en nC y distancias en cm, que dan fuerzas de μN, campos de kN/C y potenciales de cientos de voltios
 *   (creíbles para un globo frotado o una esferita: el campo en su superficie no pasa del que aguanta el aire). Con
 *   ellas, F[μN] = 90 · q₁ · q₂ / r², E[kN/C] = 90 · Q / r² y V[V] = 900 · Q / r. Condensadores en μF, V, μC y μJ.
 * Errores: EL1 y EL2 con respaldo (docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md; EL1 es el ACT de
 *   Maloney y otros 2001); los demás EL-* son hipótesis de diseño (docs/investigacion/etapa15/fisica.electrostatica.md §3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de la plantilla (mesa 3D «Cargas en el espacio») se pide al usarlo: en la app llega por `requiere`.
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../plantillas/electrostatica/motor.js') : root.MotorElectrostatica));
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, motorElectro) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja). Cada siFuera recibe el
  // texto de su alternativa: así la explicación dice exactamente el valor que ese error produce. Un valor que no se
  // escribe exacto con sus decimales va con «unos» (lecciones, 15).
  function opciones(correcta, distractores, fmt) {
    const bien = fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      const t0 = d.texto !== undefined ? d.texto : fmt(d.valor), m = String(t0).replace(/\s/g, '').replace('−', '-').match(/-?\d+(?:,\d+)?/);
      const aprox = d.texto === undefined && m && Math.abs(Math.abs(+m[0].replace(',', '.')) - Math.abs(d.valor)) > 1e-9 * Math.max(1, Math.abs(d.valor));
      const t = aprox ? `unos ${t0}` : t0;
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, valor: d.valor, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  // Ningún distractor a menos del 2 % de la correcta, y todos distintos entre sí con el formato que se ve.
  const lejos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && Math.abs(v - bien) > 0.02 * Math.abs(bien || 1))
    && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 4000; i++) { const c = fn(); if (c) return c; } throw new Error('electrostatica: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const SEP = '   ·   ';
  const conSigno = (n, u) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${f(Math.abs(n), 2)}${u ? ' ' + u : ''}`;
  const entre = n => (n < 0 ? `(−${f(-n)})` : f(n));   // un negativo dentro de una cuenta va entre paréntesis
  // Notación científica con coma decimal y exponente de verdad: 3,2 × 10⁻¹⁷; con mantisa 1, solo la potencia.
  const SUPS = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pot = e => `10${String(e).split('').map(ch => SUPS[ch]).join('')}`;
  const sci = (x, d = 2) => {
    if (x === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
    if (Math.abs(Math.abs(m) - 10) < 1e-9) { m /= 10; e += 1; }
    m = Math.round(m * 10 ** d) / 10 ** d;
    return Math.abs(m - 1) < 1e-12 ? pot(e) : `${f(m, d)} × ${pot(e)}`;
  };

  // ---- Las cuentas de la unidad, con cargas en nC y distancias en cm (regla 1: aquí, no en el dibujo) ----
  const Fmu = (q1, q2, r) => 90 * q1 * q2 / (r * r);   // fuerza en μN (k = 9 × 10⁹)
  const EkN = (Q, r) => 90 * Q / (r * r);               // campo en kN/C
  const Vv = (Q, r) => 900 * Q / r;                     // potencial en V, con el signo de Q

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const sub = (b, i) => ({ sub: [b, i] });
  const frac = (a, b) => ({ frac: [a, b] });
  const neg = l => ({ negrita: [l] });
  const cuad = b => ({ sup: [b, '2'] });
  const qq = c('o', 'q'), QQ = c('o', 'Q'), rr = c('i', 'r'), dd = c('i', 'd'), FF = c('h', 'F'), VV = c('f', 'V'), DV = c('f', 'ΔV');
  const q1 = sub(qq, '1'), q2 = sub(qq, '2'), VA = sub(VV, 'A'), VB = sub(VV, 'B');
  const Ceq = sub('C', 'eq'), C1 = sub('C', '1'), C2 = sub('C', '2'), C3 = sub('C', '3');
  const pq = t => c('o', t), pr = t => c('i', t), pF = t => c('h', t), pV = t => c('f', t);
  const MEDIO = frac('1', '2');
  const FIG = (datos, estado = {}) => ({ pieza: 'fis-electro', datos, estado });
  const CIR = (datos, estado = {}) => ({ pieza: 'fis-circuito', datos, estado });

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    signos: 'Cargas del mismo signo se repelen; de signo contrario se atraen',
    e: 'Carga elemental: e = 1,6 × 10⁻¹⁹ C, la de un protón; el electrón tiene −e',
    cuant: ['Carga de un cuerpo: ', qq, ' = ± n · e, con n el número de electrones que ganó o perdió'],
    conserva: 'En un sistema aislado, la suma de las cargas no cambia',
    mitad: 'Dos esferas metálicas iguales que se tocan quedan con la misma carga',
    nC: '1 nC = 10⁻⁹ C',
    muC: '1 μC = 10⁻⁶ C',
    cm: '1 cm = 0,01 m',
    nCcm: '1 nC = 10⁻⁹ C; 1 cm = 0,01 m',
    muN: '1 μN = 10⁻⁶ N',
    k: 'k = 9 × 10⁹ N·m²/C²',
    coulomb: [FF, ' = k · ', frac(['|', q1, '| · |', q2, '|'], cuad(rr)), ': ley de Coulomb, con ', rr, ' la distancia entre las cargas'],
    tercera: 'Tercera ley de Newton: si A empuja a B, B empuja a A con la misma fuerza, en sentido opuesto',
    flechas: 'Las fuerzas sobre un mismo cuerpo se suman como flechas: a favor se suman, en contra se restan',
    peso: 'Peso = m · g, con g = 10 m/s²',
    campoDef: ['Campo eléctrico: E = ', frac(FF, qq), ', la fuerza por cada coulomb de la carga ', qq, ' puesta en el punto'],
    campoQ: ['Campo de una carga puntual ', QQ, ' a una distancia ', rr, ': E = k · ', frac(['|', QQ, '|'], cuad(rr))],
    sentido: 'El campo sale de las cargas positivas y entra a las negativas',
    fuerzaE: ['Fuerza sobre una carga ', qq, ' en un campo: ', FF, ' = |', qq, '| · E; si ', qq, ' es negativa, va contra el campo'],
    campos: 'Los campos de varias cargas se suman como flechas: a favor se suman, en contra se restan',
    kNC: '1 kN/C = 1000 N/C',
    newton: 'Segunda ley de Newton: F = m · a',
    pot: ['Potencial de una carga puntual ', QQ, ' a una distancia ', rr, ': ', VV, ' = k · ', frac(QQ, rr), ', con el signo de ', QQ],
    suma: 'El potencial de varias cargas es la suma de sus potenciales, cada uno con su signo',
    lejos: 'El potencial vale 0 V muy lejos de las cargas',
    energia: ['Energía potencial de una carga ', qq, ' en un punto de potencial ', VV, ': U = ', qq, ' · ', VV],
    trabajo: ['Trabajo del campo sobre una carga ', qq, ' que va de A a B: W = ', qq, ' · (', VA, ' − ', VB, ')'],
    uniforme: ['Entre dos placas paralelas separadas ', dd, ': E = ', frac(DV, dd), ', con ', DV, ' el voltaje entre ellas'],
    vm: '1 V/m = 1 N/C',
    cinetica: 'Energía cinética = ½ · m · v², con v la rapidez',
    cap: ['Capacidad: C = ', frac(QQ, DV), ', con ', QQ, ' la carga y ', DV, ' el voltaje entre las placas'],
    serie: ['En serie: ', frac('1', Ceq), ' = ', frac('1', C1), ' + ', frac('1', C2), '; todos guardan la misma carga'],
    serie3: ['En serie: ', frac('1', Ceq), ' = ', frac('1', C1), ' + ', frac('1', C2), ' + ', frac('1', C3), '; todos guardan la misma carga'],
    paralelo: ['En paralelo: ', Ceq, ' = ', C1, ' + ', C2, '; todos tienen el mismo voltaje'],
    muF: '1 μF = 10⁻⁶ F; 1 μF guarda 1 μC por cada voltio',
    plano: ['Placas paralelas de área A, a una distancia ', dd, ': C = ', frac('ε₀ · A', dd)],
    eps: 'ε₀ = 8,85 × 10⁻¹² F/m',
    uC: ['Energía de un condensador, con ', DV, ' el voltaje entre sus placas: U = ', MEDIO, ' · C · ', cuad(DV)],
    uQ: ['Energía de un condensador, con carga ', QQ, ' y voltaje ', DV, ': U = ', MEDIO, ' · ', QQ, ' · ', DV],
    uQC: ['Energía de un condensador con carga ', QQ, ': U = ', frac(cuad(QQ), '2 · C')],
    conectado: 'Conectado a la fuente, el voltaje no cambia; aislado, no cambia la carga',
    mm: '1 mm = 0,001 m',
    cm2: '1 cm² = 10⁻⁴ m²',
    pF: '1 pF = 10⁻¹² F',
    muJ: '1 μJ = 10⁻⁶ J',
  };

  // =====================================================================================================================
  // Idea 1: carga y electrización. Un globo que se frota con una chompa de lana: cada frotada pasa 2 nC de electrones de
  // la lana al globo, y la suma de las dos cargas sigue en cero. Se reserva: el globo cargado atrae unos papelitos que
  // siguen neutros (Predice; NEU, CRE y EL-REPELE, hipótesis de diseño).
  // =====================================================================================================================
  const POR_FROTADA = 2;   // nC que pasan en cada frotada
  const frotar = (n, o = {}) => FIG(Object.assign({ escena: 'frotar', marcas: n,
    chompa: o.sinRotulos ? undefined : `chompa: ${conSigno(POR_FROTADA * n, 'nC') === '0 nC' ? '0 nC' : conSigno(POR_FROTADA * n, 'nC')}`,
    globo: `globo: ${n === 0 ? '0 nC' : conSigno(-POR_FROTADA * n, 'nC')}` }, o.papel ? { papel: o.papel } : {}));
  // Dos o tres esferas metálicas iguales sobre sus soportes, con su carga escrita debajo.
  const XS = { 2: [3, 9], 3: [2, 6, 10] };
  const filaEsferas = (qs, titulo, nombres) => ({ titulo, vista: [0, 12], esferas: qs.map((v, i) => ({ x: XS[qs.length][i], signo: v === '?' || v === 0 ? '' : v > 0 ? '+' : '−',
    abajo: `${nombres ? nombres[i] + ': ' : ''}${v === '?' ? '?' : v === 0 ? '0 nC' : conSigno(v, 'nC')}` })) });
  const esferas = (qs, nombres) => FIG(Object.assign({ escena: 'mesa' }, filaEsferas(qs, undefined, nombres)));
  const antesDespues = (a, b, ta = 'antes', tb = 'después de tocarse', nombres) => FIG({ escena: 'mesas', filas: [filaEsferas(a, ta, nombres), filaEsferas(b, tb, nombres)] });

  // Ejemplos de la idea 1. Cuentas rehechas aparte en electrostatica.test.js: 3,2e-9/1,6e-19; 0 − (−12); (10 + 0)/2;
  // 5e10 · 1,6e-19; signos iguales; (9 − 3)/2; 4e-9/1,6e-19; 16 → 8 → 4; 1e9 · 1,6e-19; (2e10 + 3e10) · 1,6e-19;
  // (20 − 4)/2 = 8 y (8 + 0)/2; 3,2e-9/1,6e-19; 2,4e-19/1,6e-19 = 1,5; 3 · 6 − 14 + 2; (4,8 − 1,6)e-9/1,6e-19.
  // Letras de nivel 3: C, A, E, B, D. Las alternativas se nombran por su valor.
  const EJEMPLOS_CARGA = [
    { nivel: 1, titulo: 'Electrones de más',
      enunciado: ['Un globo frotado queda con una carga de −3,2 nC. ¿Cuántos electrones ganó?'],
      datos: [D.cuant, D.e, D.nC],
      solucion: [{ texto: 'La carga en coulombs se divide entre la carga de un electrón:', ecuacion: ['n = ', frac(['|', qq, '|'], 'e'), ' = ', frac('3,2 × 10⁻⁹', '1,6 × 10⁻¹⁹'), ' = ', neg('2 × 10¹⁰')] }],
      respuesta: [neg('2 × 10¹⁰ electrones'), ': veinte mil millones'] },
    { nivel: 1, titulo: 'La chompa después de frotar',
      figura: FIG({ escena: 'frotar', marcas: 6, chompa: 'chompa: ?', globo: 'globo: −12 nC' }),
      enunciado: ['Un globo y una chompa están sin carga. Después de frotarlos, el globo tiene −12 nC. ¿Qué carga tiene la chompa?'],
      datos: [D.conserva],
      solucion: [{ texto: 'Antes, la suma de las dos cargas era cero, y sigue siendo cero: la chompa perdió los electrones que ganó el globo.', ecuacion: [qq, ' + (−12) = 0', SEP, qq, ' = ', pq('+12 nC')] }],
      respuesta: [qq, ' = ', pq('+12 nC')] },
    { nivel: 1, titulo: 'Dos esferas que se tocan',
      figura: antesDespues([10, 0], ['?', '?']),
      enunciado: ['Dos esferas metálicas iguales están sobre soportes de plástico. Una tiene +10 nC y la otra no tiene carga. Se tocan y se separan. ¿Con qué carga queda cada una?'],
      datos: [D.mitad, D.conserva],
      solucion: [{ texto: 'El total, +10 nC, no cambia y se reparte por igual entre las dos:', ecuacion: [qq, ' = ', frac('10 + 0', '2'), ' = ', pq('+5 nC')] }],
      respuesta: [pq('+5 nC'), ' cada una'] },
    { nivel: 1, titulo: 'Perder electrones',
      enunciado: ['Al frotarla con un paño, una regla de plástico pierde 5 × 10¹⁰ electrones. ¿Qué carga tiene ahora, en nanocoulombs?'],
      datos: [D.cuant, D.e, D.nC],
      solucion: [{ texto: 'Perdió electrones: le sobran protones y su carga es positiva.', ecuacion: [qq, ' = 5 × 10¹⁰ · 1,6 × 10⁻¹⁹ = 8 × 10⁻⁹ C = ', pq('+8 nC')] }],
      respuesta: [qq, ' = ', pq('+8 nC')] },
    { nivel: 1, titulo: '¿Se atraen o se repelen?',
      enunciado: ['Un peine frotado tiene −4 nC y un globo frotado tiene −6 nC. Se acercan sin tocarse. ¿Se atraen o se repelen?'],
      datos: [D.signos],
      solucion: [{ texto: 'Los dos tienen carga negativa: son del mismo signo.' }],
      respuesta: [neg('Se repelen')] },
    { nivel: 2, titulo: 'Contacto con signos distintos',
      figura: antesDespues([9, -3], ['?', '?']),
      enunciado: ['Dos esferas metálicas iguales tienen +9 nC y −3 nC. Se tocan y se separan. ¿Con qué carga queda cada una?'],
      datos: [D.mitad, D.conserva],
      solucion: [
        { texto: 'Se suma con signos: los −3 nC anulan una parte de los +9 nC.', ecuacion: ['total = 9 + (−3) = 6 nC'] },
        { texto: 'El total se reparte por igual:', ecuacion: [qq, ' = ', frac('6', '2'), ' = ', pq('+3 nC')] },
      ],
      respuesta: [pq('+3 nC'), ' cada una'] },
    { nivel: 2, titulo: 'Electrones que cruzan',
      enunciado: ['Una esfera metálica con +8 nC toca a otra igual, sin carga. ¿Cuántos electrones pasan de la esfera sin carga a la otra?'],
      datos: [D.mitad, D.cuant, D.e, D.nC],
      solucion: [
        { texto: 'Cada una queda con +4 nC: la que no tenía carga perdió electrones por 4 nC.', ecuacion: [qq, ' = ', frac('8 + 0', '2'), ' = 4 nC'] },
        { texto: 'Esa carga, en coulombs, entre la de un electrón:', ecuacion: ['n = ', frac('4 × 10⁻⁹', '1,6 × 10⁻¹⁹'), ' = ', neg('2,5 × 10¹⁰')] },
      ],
      respuesta: [neg('2,5 × 10¹⁰ electrones')] },
    { nivel: 2, titulo: 'Dos toques con la misma esfera',
      figura: esferas([16, 0, 0], ['A', 'B', 'C']),
      enunciado: ['Tres esferas metálicas iguales: A tiene +16 nC; B y C no tienen carga. A toca a B y se separan. Después, A toca a C. ¿Con qué carga queda A?'],
      datos: [D.mitad, D.conserva],
      solucion: [
        { texto: 'Con B: A reparte sus 16 nC y queda con la mitad.', ecuacion: [qq, ' = ', frac('16 + 0', '2'), ' = 8 nC'] },
        { texto: 'Con C: A reparte los 8 nC que le quedaban.', ecuacion: [qq, ' = ', frac('8 + 0', '2'), ' = ', pq('+4 nC')] },
      ],
      respuesta: ['A queda con ', pq('+4 nC')] },
    { nivel: 2, titulo: 'Mil millones de electrones',
      enunciado: ['Un cuerpo neutro gana 10⁹ electrones. ¿Qué carga tiene, en nanocoulombs?'],
      datos: [D.cuant, D.e, D.nC],
      solucion: [
        { texto: 'Ganó electrones: su carga es negativa.', ecuacion: ['|', qq, '| = 10⁹ · 1,6 × 10⁻¹⁹ = 1,6 × 10⁻¹⁰ C'] },
        { texto: 'En nanocoulombs, se divide entre 10⁻⁹:', ecuacion: [qq, ' = ', pq('−0,16 nC')] },
      ],
      respuesta: [qq, ' = ', pq('−0,16 nC')] },
    { nivel: 2, titulo: 'Frotar dos veces',
      enunciado: ['Una varilla de vidrio y un paño de seda están sin carga. Al frotarlos, la varilla pierde 2 × 10¹⁰ electrones, que pasan al paño; al frotarlos otra vez, 3 × 10¹⁰ más. ¿Qué carga tiene el paño?'],
      datos: [D.cuant, D.e, D.nC],
      solucion: [
        { texto: 'El paño ganó todos esos electrones:', ecuacion: ['n = 2 × 10¹⁰ + 3 × 10¹⁰ = 5 × 10¹⁰'] },
        { texto: 'Su carga es negativa:', ecuacion: ['|', qq, '| = 5 × 10¹⁰ · 1,6 × 10⁻¹⁹ = 8 × 10⁻⁹ C', SEP, qq, ' = ', pq('−8 nC')] },
      ],
      respuesta: [qq, ' = ', pq('−8 nC')] },
    { nivel: 3, titulo: 'Dos contactos seguidos',
      figura: esferas([20, -4, 0], ['A', 'B', 'C']),
      enunciado: ['Tres esferas metálicas iguales tienen A = +20 nC, B = −4 nC y C = 0 nC. A toca a B y se separan; después, B toca a C. ¿Con qué carga queda C?'],
      alternativas: ['+8 nC', 'unos +5,33 nC', '+4 nC', '+6 nC', '+16 nC'],
      datos: [D.mitad, D.conserva],
      solucion: [
        { texto: 'A con B: se reparten 20 − 4 = 16 nC.', ecuacion: [frac('20 + (−4)', '2'), ' = 8 nC cada una'] },
        { texto: 'B con C: se reparten los 8 nC de B.', ecuacion: [frac('8 + 0', '2'), ' = ', pq('+4 nC')] },
        { texto: '+8 nC es la carga de B antes del segundo contacto; unos +5,33 nC reparten el total entre las tres, como si se tocaran a la vez; +6 nC suma 20 + 4 sin el signo de B; +16 nC es el total, sin repartir.' },
      ],
      respuesta: [neg('C'), ', ', pq('+4 nC')] },
    { nivel: 3, titulo: 'Electrones al tocarse',
      enunciado: ['Una esfera metálica con −6,4 nC toca a otra igual, sin carga, y se separan. ¿Cuántos electrones pasaron a la esfera que no tenía carga?'],
      alternativas: ['2 × 10¹⁰', '4 × 10¹⁰', '2 × 10¹⁹', '5 × 10⁻¹¹', '2 × 10¹³'],
      datos: [D.mitad, D.cuant, D.e, D.nC],
      solucion: [
        { texto: 'Cada una queda con la mitad, −3,2 nC: esa carga pasó a la segunda.', ecuacion: ['n = ', frac('3,2 × 10⁻⁹', '1,6 × 10⁻¹⁹'), ' = ', neg('2 × 10¹⁰')] },
        { texto: '4 × 10¹⁰ pasa toda la carga, sin repartir; 2 × 10¹⁹ divide 3,2 sin pasar los nanocoulombs a coulombs; 5 × 10⁻¹¹ divide al revés, e entre la carga; 2 × 10¹³ toma 1 nC como 10⁻⁶ C.' },
      ],
      respuesta: [neg('A'), ', 2 × 10¹⁰ electrones'] },
    { nivel: 3, titulo: 'Una carga imposible',
      enunciado: ['¿Cuál de estas cargas no puede tener un cuerpo?'],
      alternativas: ['3,2 × 10⁻¹⁹ C', '8 × 10⁻¹⁹ C', '1,6 × 10⁻¹⁸ C', '4,8 × 10⁻¹⁹ C', '2,4 × 10⁻¹⁹ C'],
      datos: [D.cuant, D.e],
      solucion: [
        { texto: 'Toda carga es un número entero de cargas elementales. Se divide cada una entre e:', ecuacion: [frac('2,4 × 10⁻¹⁹', '1,6 × 10⁻¹⁹'), ' = 1,5'] },
        { texto: 'No hay un electrón y medio. Las otras sí salen enteras: 3,2 × 10⁻¹⁹ C son 2 cargas elementales; 8 × 10⁻¹⁹ C son 5; 1,6 × 10⁻¹⁸ C son 10; 4,8 × 10⁻¹⁹ C son 3.' },
      ],
      respuesta: [neg('E'), ', 2,4 × 10⁻¹⁹ C'] },
    { nivel: 3, titulo: 'La carga que faltaba',
      enunciado: ['Tres esferas metálicas iguales tienen A = +14 nC, B = −2 nC y C, una carga desconocida. Se juntan las tres a la vez y, al separarlas, cada una queda con +6 nC. ¿Qué carga tenía C?'],
      alternativas: ['+2 nC', '+6 nC', '+18 nC', '−6 nC', '+12 nC'],
      datos: [D.conserva, 'Tres esferas metálicas iguales que se tocan a la vez quedan con la misma carga'],
      solucion: [
        { texto: 'Después hay 3 · 6 = 18 nC en total, lo mismo que antes:', ecuacion: ['14 + (−2) + ', qq, ' = 18', SEP, qq, ' = ', pq('+6 nC')] },
        { texto: '+2 nC resta los 2 nC de B en vez de sumarlos; +18 nC es el total, sin quitar lo de A y B; −6 nC resta al revés, 12 − 18; +12 nC es lo que ya tenían A y B juntas.' },
      ],
      respuesta: [neg('B'), ', ', pq('+6 nC')] },
    { nivel: 3, titulo: 'Electrones entre dos esferas',
      figura: antesDespues([4.8, -1.6], ['?', '?']),
      enunciado: ['Dos esferas metálicas iguales tienen +4,8 nC y −1,6 nC. Se tocan y se separan. ¿Cuántos electrones pasaron de una a la otra?'],
      alternativas: ['10¹⁰', '3 × 10¹⁰', '4 × 10¹⁰', '2 × 10¹⁰', '2 × 10¹⁹'],
      datos: [D.mitad, D.cuant, D.e, D.nC],
      solucion: [
        { texto: 'Cada una queda con la mitad del total:', ecuacion: [frac('4,8 + (−1,6)', '2'), ' = 1,6 nC'] },
        { texto: 'La primera bajó de 4,8 nC a 1,6 nC: recibió electrones por 3,2 nC.', ecuacion: ['n = ', frac('3,2 × 10⁻⁹', '1,6 × 10⁻¹⁹'), ' = ', neg('2 × 10¹⁰')] },
        { texto: '10¹⁰ cuenta la carga final, 1,6 nC; 3 × 10¹⁰ cuenta los 4,8 nC del inicio; 4 × 10¹⁰ suma 4,8 + 1,6 sin signo; 2 × 10¹⁹ no pasa los nanocoulombs a coulombs.' },
      ],
      respuesta: [neg('D'), ', 2 × 10¹⁰ electrones'] },
  ];

  // Así se resuelve y Ahora tú: contar electrones; dos esferas iguales de signo contrario que se tocan; tres esferas con
  // dos contactos seguidos. Listas distintas para «Así se resuelve» (resuelto) y «Ahora tú».
  const OBJETOS = [['Un peine de plástico', 'el cabello'], ['Una regla de plástico', 'un paño'], ['Un tubo de PVC', 'una franela'], ['Un globo', 'una chompa']];
  function casoCarga(tipo, r, resuelto) {
    if (tipo === 0) {
      const n10 = r.de(resuelto ? [1.5, 3.5, 6] : [2, 3, 4, 5, 7]), obj = r.de(OBJETOS);
      return { tipo, n10, q: 1.6 * n10, obj };
    }
    if (tipo === 1) {
      const [a, b] = r.de(resuelto ? [[12, -2], [-16, 4], [20, -8]] : [[10, -2], [-14, 6], [-8, 20], [16, -4], [14, -6], [-10, 4]]);
      return { tipo, a, b, bien: (a + b) / 2, err: [a + b, (Math.abs(a) + Math.abs(b)) / 2, a / 2] };
    }
    return elegir(() => {
      const a = r.de(resuelto ? [20, -12, 28] : [16, 24, -8, 12, -20]), b = r.de(resuelto ? [-4, 0] : [0, -4, 4, 8]), cc = r.de(resuelto ? [0, 2] : [0, 4, -4]);
      const ab = (a + b) / 2, bien = (ab + cc) / 2, err = [(a + b + cc) / 3, ab, ab + cc];
      return bien !== 0 && exacto(bien, 1) && lejos(bien, v => conSigno(v, 'nC'), ...err) && { tipo, a, b, c: cc, ab, bien, err };
    });
  }
  const nC = v => (v === 0 ? '0 nC' : conSigno(v, 'nC'));

  const electrizacion = {
    id: 'electrizacion',
    titulo: 'Carga y electrización',
    pregunta: '¿Qué cambia en un cuerpo cuando se carga de electricidad?',
    temas: ['Carga y electrización'],
    pieza: 'fis-electro',
    aprendizaje: 'Cargar un cuerpo es pasarle o quitarle electrones: la carga total se conserva, vale n · e, y dos esferas iguales se la reparten.',
    actividad: 'Frotar un globo con una chompa y leer la carga de cada uno.',
    lee: {
      tarjetas: [
        { titulo: 'Dos clases de carga', texto: ['Toda la materia tiene protones, de carga positiva, y electrones, de carga negativa. Los protones no salen de su átomo; los electrones sí pueden pasar de un cuerpo a otro. Un cuerpo neutro tiene tantos de unos como de otros.'] },
        { titulo: 'Coulombs y nanocoulombs', texto: ['La carga eléctrica, ', qq, ', se mide en coulombs (C). Un coulomb es muchísimo: aquí se usa el nanocoulomb (nC), su mil millonésima parte. Lleva signo: positiva si al cuerpo le faltan electrones y negativa si le sobran.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Un globo y una chompa de lana empiezan sin carga. Cada vez que los frotas, pasan electrones de la lana al globo. Mira la carga de cada uno y cuánto suman las dos.'],
          dibujo: frotar(0) },
      ],
    },
    ejemplos: EJEMPLOS_CARGA,
    juega: {
      pieza: 'fis-electro',
      consigna: 'Un globo y una chompa de lana, los dos sin carga. Tú eliges cuántas veces los frotas.',
      mision: {
        texto: 'Frota hasta dejar la chompa con +16 nC.',
        logrado: val => POR_FROTADA * val.n === 16,
        bien: 'Listo: chompa con +16 nC y globo con −16 nC. ¿Cuánto suman?',
        pista: 'Cada frotada le quita electrones a la chompa: su carga sube de a 2 nC.',
      },
      voz: '¿De dónde salen los electrones que gana el globo?',
      leyenda: [
        { s: pq('−'), t: 'electrones que le sobran al globo' },
        { s: pq('+'), t: 'electrones que le faltan a la chompa' },
        { s: 'nC', t: 'nanocoulomb: la mil millonésima parte de un coulomb' },
      ],
      controles: [
        { id: 'n', etiqueta: 'Frotadas', color: 'c-o', min: 0, max: 10, paso: 1, inicio: 0, unidad: '', decimales: 0 },
      ],
      dibujo: val => frotar(val.n),
      lectura: val => [`Globo ${nC(-POR_FROTADA * val.n)} y chompa ${nC(POR_FROTADA * val.n)}: suman 0 nC`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El globo quedó con carga negativa. Lo acercas, sin tocarlos, a unos papelitos que no tienen carga. ¿Qué pasa?',
      datos: ['Un papelito sin carga tiene tantos electrones como protones', D.signos],
      opciones: [
        { id: 'c', texto: 'Los atrae, y los papelitos siguen sin carga', correcta: true },
        { id: 'nada', texto: 'Nada: sin carga no hay atracción ni repulsión', error: 'NEU',
          siFuera: 'Es cierto que el papelito no tiene carga de más. Pero sí tiene cargas: electrones y protones en igual número. El globo corre un poco sus electrones, y el lado cercano lo atrae.' },
        { id: 'crea', texto: 'Los atrae, porque al papel le aparece carga positiva nueva', error: 'CRE',
          siFuera: 'Es cierto que los atrae. Pero la carga no aparece de la nada: nadie tocó el papel, así que sigue con su carga total en cero. Solo se corrieron sus electrones.' },
        { id: 'repele', texto: 'Los aleja, porque el globo repele los electrones del papel', error: 'EL-REPELE',
          siFuera: 'Es cierto que el globo repele los electrones del papel. Pero esos electrones solo se corren al lado lejano: el lado cercano queda positivo y más cerca, y gana la atracción.' },
      ],
      dibujo: frotar(8, { papel: { texto: 'papelitos: 0 nC' } }),
      revelar: frotar(8, { papel: { texto: 'papelitos: 0 nC', pegados: true } }),
      coincide: 'Coincide: los papelitos saltan hacia el globo y siguen sin carga. Sus electrones solo se corrieron un poco.',
    },
    mira: {
      haz: ['Mira quién jala más', 'Suma las dos cargas', 'Cuenta los electrones', 'Haz que se toquen'],
      pieza: 'fis-electro',
      datos: { pasos: [
        { escena: 'papel', cerca: 'lado cercano', lejos: 'lado lejano', abajo: 'carga total del papel: 0 nC' },
        { escena: 'papel', cerca: 'lado cercano', lejos: 'lado lejano', flechas: true, abajo: 'carga total del papel: 0 nC' },
        frotar(3).datos,
        frotar(3).datos,
        antesDespues([8, 0], [4, 4]).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El globo negativo repele los electrones del papelito, que se corren un poco hacia el lado lejano. El lado cercano queda positivo. La carga total del papel sigue en cero.' },
        { estado: { paso: 1 }, texto: 'El lado positivo está más cerca del globo que el negativo: la atracción le gana a la repulsión, y el papelito salta hacia el globo sin haberse cargado.' },
        { estado: { paso: 2 }, texto: 'Al frotar tampoco se creó carga. Los electrones que ganó el globo son los que perdió la chompa: la suma no cambió.', ecuacion: ['(−6) + 6 = 0 nC'] },
        { estado: { paso: 3 }, texto: 'La carga se cuenta en electrones. Cada uno lleva la carga elemental, e = 1,6 × 10⁻¹⁹ C. Con 6 nC en coulombs:', ecuacion: ['n = ', frac(['|', qq, '|'], 'e'), ' = ', frac('6 × 10⁻⁹', '1,6 × 10⁻¹⁹'), ' = 3,75 × 10¹⁰ electrones'] },
        { estado: { paso: 4 }, texto: 'En un metal, los electrones se mueven con facilidad. Si dos esferas metálicas iguales se tocan, la carga total se reparte por igual entre las dos.', ecuacion: [qq, ' = ', frac('8 + 0', '2'), ' = 4 nC cada una'] },
      ],
    },
    regla: {
      texto: 'Cargar un cuerpo es pasarle o quitarle electrones. La carga no se crea ni se destruye: en un sistema aislado, la suma de las cargas no cambia. Toda carga es un número entero n de cargas elementales e. Dos esferas metálicas iguales que se tocan quedan cada una con la mitad del total.',
      ecuacion: [qq, ' = ± n · e', SEP, qq, ' = ', frac([q1, ' + ', q2], '2')],
      condicion: 'el sistema está aislado: no entra ni sale carga; para repartir por mitades, las dos esferas son de metal y del mismo tamaño.',
      voz: 'La carga pasa de un cuerpo a otro; no aparece ni desaparece.',
      dibujo: antesDespues([8, 0], [4, 4]),
    },
    mundo: {
      hecho: 'El polen salta al abejorro antes de que lo toque',
      parrafos: [
        'Al volar, un abejorro roza el aire y pierde electrones: llega a la flor con una pequeña carga positiva, de unas decenas a unos cientos de billonésimas de coulomb. La flor, que está unida al suelo, suele tener una pequeña carga negativa. Los granos de polen, que son livianos, pueden saltar de la flor al cuerpo del insecto.',
        ['El abejorro no fabricó esa carga: los electrones que le faltan se quedaron en el aire. Y se cuentan igual que en el globo:',
          { linea: ['n = ', frac(['|', qq, '|'], 'e')] },
          'Unos investigadores de la Universidad de Bristol mostraron además que los abejorros sienten esa electricidad de las flores.'],
      ],
      pregunta: {
        texto: 'Un abejorro llega a una flor con una carga de +3,2 × 10⁻¹¹ C. ¿Cuántos electrones perdió en el vuelo?',
        opciones: [
          { id: 'c', texto: '2 × 10⁸ electrones', correcta: true },
          { id: 'mult', texto: '5,12 × 10⁻³⁰ electrones', error: 'EL-MULT',
            siFuera: 'Es cierto que hay que usar la carga del abejorro y la del electrón. Pero se divide la primera entre la segunda; multiplicarlas da un número menor que 1, y no hay fracciones de electrón.' },
          { id: 'gana', texto: 'Ninguno: ganó 2 × 10⁸ protones', error: 'MOV',
            siFuera: 'Es cierto que el número sale 2 × 10⁸. Pero los protones no salen de sus átomos: un cuerpo queda positivo porque pierde electrones.' },
        ],
        porque: 'Su carga es positiva porque le faltan electrones. Se divide 3,2 × 10⁻¹¹ C entre 1,6 × 10⁻¹⁹ C: salen 2 × 10⁸, doscientos millones.',
      },
      fuente: 'Clarke y otros, «Detection and Learning of Floral Electric Fields by Bumblebees», Science 340 (2013); U. de Bristol (2021): unos 120 pC.',
    },
    resuelve: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm + 900), q = casoCarga(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`${q.obj[0]} se frota con ${q.obj[1]} y queda con una carga de −${f(q.q)} nC. ¿Cuántos electrones ganó?`],
            datos: [D.cuant, D.e, D.nC],
            pasos: [
              { tipo: 'pide', texto: 'Piden n, el número de electrones que ganó.' },
              { tipo: 'datos', texto: ['Su carga: ', pq(`−${f(q.q)} nC`), `, que son ${f(q.q)} × 10⁻⁹ C sin contar el signo.`] },
              { tipo: 'regla', texto: 'Toda carga es un número entero de cargas elementales: se divide entre la de un electrón.', ecuacion: ['n = ', frac(['|', qq, '|'], 'e')] },
              { tipo: 'cuentas', texto: 'Las dos cargas van en coulombs:', ecuacion: ['n = ', frac(`${f(q.q)} × 10⁻⁹`, '1,6 × 10⁻¹⁹'), ' = ', neg(sci(q.n10 * 1e10))] },
              { tipo: 'sentido', texto: 'Decenas de miles de millones de electrones, y la carga es apenas de nanocoulombs: cada electrón lleva muy poca.' },
            ],
            respuesta: [neg(`${sci(q.n10 * 1e10)} electrones`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Dos esferas metálicas iguales tienen ${nC(q.a)} y ${nC(q.b)}. Se tocan y se separan. ¿Con qué carga queda cada una?`],
            dibujo: antesDespues([q.a, q.b], ['?', '?']),
            datos: [D.mitad, D.conserva],
            pasos: [
              { tipo: 'pide', texto: ['Piden la carga ', qq, ' de cada esfera después de tocarse.'] },
              { tipo: 'datos', texto: `Cargas de ${nC(q.a)} y ${nC(q.b)}, en dos esferas iguales y de metal.` },
              { tipo: 'regla', texto: 'La carga total no cambia y se reparte por igual: cada una queda con la mitad de la suma, con signos.', ecuacion: [qq, ' = ', frac([q1, ' + ', q2], '2')] },
              { tipo: 'cuentas', texto: 'Se suma respetando los signos:', ecuacion: [qq, ' = ', frac(`${entre(q.a)} + ${entre(q.b)}`, '2'), ' = ', pq(nC(q.bien))] },
              { tipo: 'sentido', texto: `Las dos suman ${nC(2 * q.bien)}, lo mismo que antes de tocarse. Y quedan con el signo de la carga que era más grande.`,
                dibujo: antesDespues([q.a, q.b], [q.bien, q.bien]) },
            ],
            respuesta: [pq(nC(q.bien)), ' cada una'],
          };
        }
        return {
          enunciado: [`Tres esferas metálicas iguales tienen A = ${nC(q.a)}, B = ${nC(q.b)} y C = ${nC(q.c)}. A toca a B y se separan; después, B toca a C. ¿Con qué carga queda C?`],
          dibujo: esferas([q.a, q.b, q.c], ['A', 'B', 'C']),
          datos: [D.mitad, D.conserva],
          pasos: [
            { tipo: 'pide', texto: 'Piden la carga de C después de los dos contactos.' },
            { tipo: 'datos', texto: `A = ${nC(q.a)}, B = ${nC(q.b)} y C = ${nC(q.c)}; los contactos son de a dos.` },
            { tipo: 'regla', texto: 'En cada contacto, las dos esferas que se tocan quedan con la mitad de lo que suman ellas dos.', ecuacion: [qq, ' = ', frac([q1, ' + ', q2], '2')] },
            { tipo: 'cuentas', texto: 'Primero A con B; después, B con C:', ecuacion: [frac(`${entre(q.a)} + ${entre(q.b)}`, '2'), ` = ${f(q.ab)} nC`, SEP, frac(`${entre(q.ab)} + ${entre(q.c)}`, '2'), ' = ', pq(nC(q.bien))] },
            { tipo: 'sentido', texto: `Al final hay ${nC(q.ab)} en A y ${nC(q.bien)} en B y en C: suman ${nC(q.a + q.b + q.c)}, como al inicio.` },
          ],
          respuesta: ['C queda con ', pq(nC(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm), q = casoCarga((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const t = sci(q.n10 * 1e10);
          return {
            pregunta: [`${q.obj[0]} se frota con ${q.obj[1]} y queda con una carga de −${f(q.q)} nC. ¿Cuántos electrones ganó?`],
            datos: [D.cuant, D.e, D.nC],
            opciones: opciones(0, [
              { id: 'sin-nano', texto: sci(q.n10 * 1e19), error: 'EL-UNID', siFuera: x => `Dividir entre la carga del electrón está bien, pero la carga va en coulombs: ${f(q.q)} nC son ${f(q.q)} × 10⁻⁹ C. Sin ese 10⁻⁹ sale ${x}.` },
              { id: 'micro', texto: sci(q.n10 * 1e13), error: 'EL-PREFIJO', siFuera: x => `Dividir entre la carga del electrón está bien, pero 1 nC es 10⁻⁹ C, no 10⁻⁶ C. Con 10⁻⁶ sale ${x}.` },
              { id: 'mult', texto: sci(q.q * 1e-9 * 1.6e-19), error: 'EL-MULT', siFuera: x => `Pasar la carga a coulombs está bien, pero se divide entre la carga del electrón. Multiplicando sale ${x}, menos de un electrón.` },
            ], () => t),
            solucion: { texto: 'La carga, en coulombs, entre la carga de un electrón:', ecuacion: ['n = ', frac(`${f(q.q)} × 10⁻⁹`, '1,6 × 10⁻¹⁹'), ' = ', neg(t)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Dos esferas metálicas iguales tienen ${nC(q.a)} y ${nC(q.b)}. Se tocan y se separan. ¿Con qué carga queda cada una?`],
            dibujo: antesDespues([q.a, q.b], ['?', '?']),
            datos: [D.mitad, D.conserva],
            opciones: opciones(q.bien, [
              { id: 'suma', valor: q.err[0], error: 'EL-SUMA', siFuera: x => `Sumar las cargas con su signo está bien, pero ${x} es el total: falta repartirlo entre las dos esferas.` },
              { id: 'sin-signo', valor: q.err[1], error: 'EL-SIGNO', siFuera: x => `Repartir entre dos está bien, pero las cargas se suman con su signo: una es negativa y anula parte de la otra. Sin los signos sale ${x}.` },
              { id: 'una', valor: q.err[2], error: 'EL-UNA', siFuera: x => `Repartir por mitades está bien, pero se reparte la suma de las dos cargas, no solo la primera. Con una sola sale ${x}.` },
            ], nC),
            solucion: { texto: 'La mitad de la suma, con signos:', ecuacion: [qq, ' = ', frac(`${entre(q.a)} + ${entre(q.b)}`, '2'), ' = ', pq(nC(q.bien))],
              dibujo: antesDespues([q.a, q.b], [q.bien, q.bien]) },
          };
        }
        return {
          pregunta: [`Tres esferas metálicas iguales tienen A = ${nC(q.a)}, B = ${nC(q.b)} y C = ${nC(q.c)}. A toca a B y se separan; después, B toca a C. ¿Con qué carga queda C?`],
          dibujo: esferas([q.a, q.b, q.c], ['A', 'B', 'C']),
          datos: [D.mitad, D.conserva],
          opciones: opciones(q.bien, [
            { id: 'tercio', valor: q.err[0], error: 'EL-TERCIO', siFuera: x => `Usar la carga total está bien, pero repartirla entre tres vale solo si las tres se tocan a la vez. Así sale ${x}.` },
            { id: 'un-contacto', valor: q.err[1], error: 'EL-UN-CONTACTO', siFuera: x => `El primer contacto está bien: B queda con ${x}. Pero falta el segundo: B reparte esa carga con C.` },
            { id: 'sin-repartir', valor: q.err[2], error: 'EL-SUMA', siFuera: x => `El primer contacto está bien, pero ${x} es la suma de B y C: falta repartirla entre las dos.` },
          ], nC),
          solucion: { texto: `A con B: cada una queda con ${nC(q.ab)}. Después, B con C:`, ecuacion: [frac(`${entre(q.ab)} + ${entre(q.c)}`, '2'), ' = ', pq(nC(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: la ley de Coulomb. Dos esferitas con la misma carga sobre soportes de plástico; se elige la carga y la
  // distancia. Se reserva: con cargas distintas, la fuerza es la misma sobre las dos (Predice; EL1 documentado, EL2, EL-MASA).
  // =====================================================================================================================
  const ESC_F = 0.4;   // px por μN en el juego 2
  const mN = v => `${f(v, v < 0.1 ? 4 : 2)} μN`;
  // Dos esferas centradas en la regla de 12 cm, con su cota y, si se pide, la flecha de la fuerza sobre cada una.
  const parFig = (a, b, r, o = {}) => {
    const x1 = 6 - r / 2, x2 = 6 + r / 2, F = Fmu(a, b, r), rep = a * b > 0 ? 1 : -1, largo = Math.min(Math.abs(F), 200) * (o.escala || ESC_F);
    const txtF = o.F === '?' ? 'F = ?' : `F = ${mN(Math.abs(F))}`;
    return FIG({ escena: 'mesa', vista: [0, 12],
      esferas: [{ x: x1, signo: a > 0 ? '+' : '−', abajo: o.qa || nC(a) }, { x: x2, signo: b > 0 ? '+' : '−', abajo: o.qb || nC(b) }],
      flechas: o.F ? [{ x: x1, valor: -rep * largo / (o.escala || ESC_F), texto: o.unTexto ? undefined : txtF, color: 'h' }, { x: x2, valor: rep * largo / (o.escala || ESC_F), texto: txtF, color: 'h' }] : [],
      escala: o.escala || ESC_F, cotas: [{ de: x1, a: x2, texto: o.r || `r = ${f(r)} cm` }] });
  };
  // Tres cargas en línea, con su posición en cm.
  const lineaFig = (cs, o = {}) => FIG({ escena: 'mesa', vista: o.vista || [0, 12], esferas: cs.map(([x, v, t]) => ({ x, signo: v > 0 ? '+' : v < 0 ? '−' : '', abajo: t || nC(v) })),
    puntos: o.puntos || [], cotas: o.cotas || [], flechas: o.flechas || [], escala: o.escala || 1, arriba: o.arriba || [] });

  // Ejemplos de la idea 2. Cuentas rehechas aparte: 90·3·4/9; signos; 80/4; tercera ley; 9e9·1e-12/1; 12·3·4;
  // √(90·2·5/100); √(90·36/90); 9e9·6e-12/0,09; 40 + 40; 320 − 80; 10·3/5; 160·25/16; √(90·9/90); 36/2/9.
  // Letras de nivel 3: B, D, A, E, C.
  const EJEMPLOS_COULOMB = [
    { nivel: 1, titulo: 'Dos esferitas cargadas',
      figura: parFig(3, 4, 3, { F: '?' }),
      enunciado: ['Dos esferitas con +3 nC y +4 nC están a 3 cm una de otra. ¿Con qué fuerza se repelen?'],
      datos: [D.coulomb, D.k, D.nC, D.cm],
      solucion: [{ texto: 'Con las cargas en coulombs y la distancia en metros:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac('3 × 10⁻⁹ · 4 × 10⁻⁹', '0,03²'), ' = ', pF('1,2 × 10⁻⁴ N')] }],
      respuesta: [FF, ' = ', pF('1,2 × 10⁻⁴ N'), ', que son 120 μN'] },
    { nivel: 1, titulo: '¿Atracción o repulsión?',
      enunciado: ['Una esferita tiene +5 nC y otra, −2 nC. ¿Hacia dónde apunta la fuerza sobre cada una?'],
      datos: [D.signos],
      solucion: [{ texto: 'Son de signo contrario: se atraen. La fuerza sobre cada una apunta hacia la otra.' }],
      respuesta: [neg('Cada una es jalada hacia la otra')] },
    { nivel: 1, titulo: 'Al doble de distancia',
      enunciado: ['Dos cargas se repelen con 80 μN. Sin cambiar las cargas, se alejan al doble de distancia. ¿Con qué fuerza se repelen ahora?'],
      datos: [D.coulomb],
      solucion: [{ texto: 'La distancia va al cuadrado y abajo: al doble de distancia, la fuerza se divide entre 2² = 4.', ecuacion: [FF, ' = ', frac('80', '4'), ' = ', pF('20 μN')] }],
      respuesta: [FF, ' = ', pF('20 μN')] },
    { nivel: 1, titulo: 'La fuerza de vuelta',
      enunciado: ['Una esfera A, con +9 nC, empuja a una esfera B, con +1 nC, con una fuerza de 60 μN. ¿Con qué fuerza empuja B a A?'],
      datos: [D.tercera],
      solucion: [{ texto: 'Es una sola interacción: las dos fuerzas miden lo mismo, aunque las cargas sean distintas.' }],
      respuesta: [FF, ' = ', pF('60 μN'), ', en sentido opuesto'] },
    { nivel: 1, titulo: 'Un microcoulomb a un metro',
      enunciado: ['Dos cargas puntuales de 1 μC cada una están a 1 m. ¿Con qué fuerza se repelen?'],
      datos: [D.coulomb, D.k, D.muC],
      solucion: [{ texto: 'Se reemplaza en coulombs y metros:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac('10⁻⁶ · 10⁻⁶', '1²'), ' = ', pF('9 × 10⁻³ N')] }],
      respuesta: [FF, ' = ', pF('9 × 10⁻³ N')] },
    { nivel: 2, titulo: 'Más carga y más cerca',
      enunciado: ['Dos cargas se repelen con 12 μN. Una de ellas se triplica y la distancia se reduce a la mitad. ¿Con qué fuerza se repelen ahora?'],
      datos: [D.coulomb],
      solucion: [
        { texto: 'Triplicar una carga multiplica la fuerza por 3. La mitad de distancia la multiplica por 2² = 4.' },
        { texto: 'Los dos cambios juntos:', ecuacion: [FF, ' = 12 · 3 · 4 = ', pF('144 μN')] },
      ],
      respuesta: [FF, ' = ', pF('144 μN')] },
    { nivel: 2, titulo: 'Hallar la distancia',
      enunciado: ['Dos esferitas con 2 nC y 5 nC se repelen con 10⁻⁴ N. ¿A qué distancia están?'],
      datos: [D.coulomb, D.k, D.nC],
      solucion: [
        { texto: 'Se despeja la distancia al cuadrado:', ecuacion: [cuad(rr), ' = ', frac('9 × 10⁹ · 2 × 10⁻⁹ · 5 × 10⁻⁹', '10⁻⁴'), ' = 9 × 10⁻⁴ m²'] },
        { texto: 'Se saca la raíz cuadrada:', ecuacion: [rr, ' = ', pr('0,03 m')] },
      ],
      respuesta: [rr, ' = ', pr('0,03 m'), ', que son 3 cm'] },
    { nivel: 2, titulo: 'Hallar la carga',
      enunciado: ['Dos esferitas con la misma carga están a 6 cm y se repelen con 9 × 10⁻⁵ N. ¿Qué carga tiene cada una?'],
      datos: [D.coulomb, D.k, D.cm, D.nC],
      solucion: [
        { texto: 'Con cargas iguales, arriba queda q². Se despeja:', ecuacion: [cuad(qq), ' = ', frac('9 × 10⁻⁵ · 0,06²', '9 × 10⁹'), ' = 3,6 × 10⁻¹⁷ C²'] },
        { texto: 'Se saca la raíz cuadrada:', ecuacion: [qq, ' = 6 × 10⁻⁹ C = ', pq('6 nC')] },
      ],
      respuesta: [qq, ' = ', pq('6 nC')] },
    { nivel: 2, titulo: 'Microcoulombs y centímetros',
      enunciado: ['Dos cargas puntuales de 2 μC y 3 μC están a 30 cm. ¿Con qué fuerza se repelen?'],
      datos: [D.coulomb, D.k, D.muC, D.cm],
      solucion: [
        { texto: 'La distancia, en metros: 30 cm son 0,3 m, y 0,3² = 0,09.' },
        { texto: 'Se reemplaza:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac('2 × 10⁻⁶ · 3 × 10⁻⁶', '0,09'), ' = ', pF('0,6 N')] },
      ],
      respuesta: [FF, ' = ', pF('0,6 N')] },
    { nivel: 2, titulo: 'La carga del medio',
      figura: lineaFig([[3, 2], [6, 2], [9, -2]], { cotas: [{ de: 3, a: 6, texto: '3 cm' }] }),
      enunciado: ['Tres esferitas están en línea, cada 3 cm: la primera y la del medio tienen +2 nC; la tercera, −2 nC. ¿Qué fuerza total actúa sobre la del medio?'],
      datos: [D.coulomb, D.k, D.flechas, D.nC, D.cm],
      solucion: [
        { texto: 'Cada vecina le hace la misma fuerza, porque las cargas y las distancias miden lo mismo:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac('2 × 10⁻⁹ · 2 × 10⁻⁹', '0,03²'), ' = 4 × 10⁻⁵ N'] },
        { texto: 'La primera la empuja hacia la tercera y la tercera la jala hacia sí: las dos fuerzas van para el mismo lado y se suman.', ecuacion: ['4 × 10⁻⁵ + 4 × 10⁻⁵ = ', pF('8 × 10⁻⁵ N')] },
      ],
      respuesta: [pF('8 × 10⁻⁵ N'), ', hacia la carga negativa'] },
    { nivel: 3, titulo: 'Fuerza neta en línea',
      figura: lineaFig([[0, 8], [3, 4], [6, 2]], { cotas: [{ de: 0, a: 3, texto: '3 cm' }] }),
      enunciado: ['Tres cargas positivas están en línea: 8 nC, 4 nC y 2 nC, cada 3 cm, con la de 4 nC en el medio. ¿Qué fuerza total actúa sobre la del medio?'],
      alternativas: ['400 μN', '240 μN', '320 μN', '80 μN', '7,2 μN'],
      datos: [D.coulomb, D.k, D.flechas, D.nC, D.cm, D.muN],
      solucion: [
        { texto: 'La de 8 nC la empuja hacia un lado:', ecuacion: ['9 × 10⁹ · ', frac('8 × 10⁻⁹ · 4 × 10⁻⁹', '0,03²'), ' = 3,2 × 10⁻⁴ N = 320 μN'] },
        { texto: 'La de 2 nC la empuja hacia el otro:', ecuacion: ['9 × 10⁹ · ', frac('2 × 10⁻⁹ · 4 × 10⁻⁹', '0,03²'), ' = 8 × 10⁻⁵ N = 80 μN'] },
        { texto: 'Van en contra: se restan.', ecuacion: ['320 − 80 = ', pF('240 μN')] },
        { texto: '400 μN suma las dos fuerzas aunque son opuestas; 320 μN y 80 μN cuentan una sola; 7,2 μN divide entre la distancia sin elevarla al cuadrado.' },
      ],
      respuesta: [neg('B'), ', ', pF('240 μN'), ', hacia la carga de 2 nC'] },
    { nivel: 3, titulo: 'Dónde queda en equilibrio',
      figura: lineaFig([[1, 9], [11, 4]], { cotas: [{ de: 1, a: 11, texto: '10 cm' }] }),
      enunciado: ['Dos cargas fijas de +9 nC y +4 nC están a 10 cm. Entre ellas se pone una tercera carga. ¿A qué distancia de la de 9 nC queda en equilibrio?'],
      alternativas: ['5 cm', 'unos 6,92 cm', '4 cm', '6 cm', 'unos 3,08 cm'],
      datos: [D.coulomb, D.flechas],
      solucion: [
        { texto: ['Las dos fuerzas sobre la tercera deben medir lo mismo. Con x la distancia a la de 9 nC, y simplificando lo que se repite:'], ecuacion: [frac('9', 'x²'), ' = ', frac('4', '(10 − x)²')] },
        { texto: 'Se saca la raíz cuadrada a los dos lados:', ecuacion: [frac('3', 'x'), ' = ', frac('2', '10 − x'), SEP, 'x = ', pr('6 cm')] },
        { texto: '5 cm es el punto medio, que vale solo con cargas iguales; unos 6,92 cm y unos 3,08 cm reparten los 10 cm según las cargas, sin la raíz; 4 cm la pone más cerca de la carga grande.' },
      ],
      respuesta: [neg('D'), ', ', pr('6 cm')] },
    { nivel: 3, titulo: 'Se tocan y vuelven',
      enunciado: ['Dos esferitas metálicas iguales, con +8 nC y +2 nC, se repelen con 160 μN. Se tocan y se vuelven a poner a la misma distancia. ¿Con qué fuerza se repelen ahora?'],
      alternativas: ['250 μN', '160 μN', '100 μN', '1000 μN', '102,4 μN'],
      datos: [D.coulomb, D.mitad],
      solucion: [
        { texto: 'Al tocarse, cada una queda con (8 + 2)/2 = 5 nC. La distancia no cambia: la fuerza cambia como el producto de las cargas, de 8 · 2 = 16 a 5 · 5 = 25.', ecuacion: [FF, ' = 160 · ', frac('25', '16'), ' = ', pF('250 μN')] },
        { texto: '160 μN supone que nada cambia; 100 μN compara las sumas, 10 entre 16; 1000 μN le da 10 nC a cada una; 102,4 μN pone la razón al revés.' },
      ],
      respuesta: [neg('A'), ', ', pF('250 μN')] },
    { nivel: 3, titulo: 'Una esferita que flota',
      enunciado: ['Una esferita de 9 mg flota quieta 3 cm arriba de otra, fija, que tiene su misma carga. ¿Qué carga tiene cada una?'],
      alternativas: ['9 nC', 'unos 17,3 nC', '300 nC', 'unos 94,9 nC', '3 nC'],
      datos: [D.coulomb, D.k, D.peso, '1 mg = 10⁻⁶ kg', D.cm, D.nC],
      solucion: [
        { texto: 'Está quieta: la fuerza eléctrica iguala a su peso.', ecuacion: [FF, ' = 9 × 10⁻⁶ · 10 = 9 × 10⁻⁵ N'] },
        { texto: 'Se despeja la carga:', ecuacion: [cuad(qq), ' = ', frac('9 × 10⁻⁵ · 0,03²', '9 × 10⁹'), ' = 9 × 10⁻¹⁸ C²', SEP, qq, ' = ', pq('3 nC')] },
        { texto: '9 nC no saca la raíz; unos 17,3 nC no eleva la distancia al cuadrado; 300 nC deja la distancia en centímetros; unos 94,9 nC toma los 9 mg como 9 × 10⁻³ kg.' },
      ],
      respuesta: [neg('E'), ', ', pq('3 nC')] },
    { nivel: 3, titulo: 'Cambian dos cosas',
      enunciado: ['Dos cargas se atraen con 36 μN. Una de ellas se reduce a la mitad y la distancia se triplica. ¿Con qué fuerza se atraen ahora?'],
      alternativas: ['6 μN', '54 μN', '2 μN', '4 μN', '162 μN'],
      datos: [D.coulomb],
      solucion: [
        { texto: 'La mitad de carga divide la fuerza entre 2; el triple de distancia, entre 3² = 9.', ecuacion: [FF, ' = ', frac('36', '2 · 9'), ' = ', pF('2 μN')] },
        { texto: '6 μN divide entre 3 y no entre 9; 54 μN multiplica por 3; 4 μN olvida la mitad de la carga; 162 μN multiplica por 9.' },
      ],
      respuesta: [neg('C'), ', ', pF('2 μN')] },
  ];

  function casoCoulomb(tipo, r, resuelto) {
    if (tipo === 0) {
      const [a, b, d] = r.de(resuelto ? [[3, 4, 6], [2, 8, 4], [6, 5, 3]] : [[2, 5, 3], [4, 5, 3], [4, 9, 6], [3, 6, 9], [5, 8, 6], [2, 9, 3], [8, 9, 6]]);
      return { tipo, a, b, d, bien: Fmu(a, b, d), err: [Fmu(a, b, d) * d / 100, 90 * (a + b) / (d * d), Fmu(a, b, d) / 1e4] };
    }
    if (tipo === 1) return elegir(() => {
      const F0 = r.de(resuelto ? [20, 45] : [8, 12, 18, 36, 72]), k = r.de(resuelto ? [2, 3, 0.5] : [2, 3, 0.5, 1 / 3]);
      const bien = F0 / (k * k), err = [F0 / k, F0 * k * k, F0];
      return exacto(bien, 2) && exacto(err[0], 2) && { tipo, F0, k, bien, err, dice: k === 2 ? 'al doble' : k === 3 ? 'al triple' : k === 0.5 ? 'a la mitad' : 'a la tercera parte' };
    });
    const [F, d, q] = r.de(resuelto ? [[360, 3, 6], [62.5, 6, 5], [10, 9, 3]] : [[40, 6, 4], [90, 6, 6], [160, 3, 4], [250, 3, 5], [90, 3, 3]]);
    return { tipo, F, d, bien: q, err: [q * q, Math.sqrt(F * d / 0.9), q * q / 2] };
  }

  const coulomb = {
    id: 'coulomb',
    titulo: 'La ley de Coulomb',
    pregunta: '¿De qué depende la fuerza con que se empujan dos cargas?',
    temas: ['Ley de Coulomb'],
    pieza: 'fis-electro',
    aprendizaje: 'Dos cargas puntuales se ejercen fuerzas iguales y opuestas, que crecen con el producto de las cargas y caen con el cuadrado de la distancia.',
    actividad: 'Acercar y alejar dos esferitas cargadas y leer la fuerza sobre cada una.',
    lee: {
      tarjetas: [
        { titulo: 'Una fuerza a distancia', texto: ['Dos cuerpos cargados se empujan o se jalan sin tocarse. Esa fuerza eléctrica, ', FF, ', se mide en newtons. Entre esferitas con nanocoulombs es muy pequeña: se usa el micronewton (μN), la millonésima parte de un newton.'] },
        { titulo: 'Cargas puntuales', texto: ['Las esferitas están sobre soportes de plástico, un aislante: su carga no se escapa. Como son chicas comparadas con su separación, se tratan como puntos. La distancia ', rr, ' se mide de centro a centro.'],
          dibujo: parFig(2, 2, 6) },
        { titulo: 'Qué mirar al jugar', texto: ['Las dos esferitas tienen la misma carga. Aléjalas y acércalas, y compara las flechas de la fuerza sobre cada una. Después cambia la carga de las dos.'] },
      ],
    },
    ejemplos: EJEMPLOS_COULOMB,
    juega: {
      pieza: 'fis-electro',
      consigna: 'Dos esferitas metálicas con la misma carga, sobre soportes de plástico. Tú eliges la carga y la distancia.',
      mision: {
        texto: 'Con 4 nC en cada esferita, haz que la fuerza sea de 40 μN.',
        logrado: val => val.q === 4 && val.r === 6,
        bien: 'Listo: 40 μN sobre cada una. Aléjalas al doble: ¿la fuerza baja a la mitad?',
        pista: 'Pon 4 nC y cambia la distancia de a poco: de lejos, la fuerza es menor.',
      },
      voz: 'Compara la fuerza a 6 cm y a 12 cm.',
      leyenda: [
        { s: qq, t: 'carga de cada esferita, en nanocoulombs' },
        { s: rr, t: 'distancia entre los centros' },
        { s: FF, t: 'fuerza eléctrica sobre cada esferita' },
      ],
      controles: [
        { id: 'q', etiqueta: 'Carga de cada una, q', color: 'c-o', min: 2, max: 6, paso: 2, inicio: 2, unidad: 'nC', decimales: 0 },
        { id: 'r', etiqueta: 'Distancia, r', color: 'c-i', min: 4, max: 12, paso: 1, inicio: 9, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => parFig(val.q, val.q, val.r, { F: true, unTexto: true, qa: `q = +${f(val.q)} nC`, qb: `q = +${f(val.q)} nC` }),
      lectura: val => [FF, ` = ${f(Fmu(val.q, val.q, val.r), 1)} μN sobre cada una, a `, rr, ` = ${f(val.r)} cm`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora las cargas son distintas: una esferita tiene 2 nC y la otra, 8 nC, a 6 cm. ¿Sobre cuál actúa la fuerza más grande?',
      datos: ['Las dos esferitas están quietas, sobre sus soportes', D.nC],
      opciones: [
        { id: 'c', texto: 'Sobre las dos actúa la misma fuerza', correcta: true },
        { id: 'grande', texto: 'Sobre la de 8 nC, porque tiene más carga', error: 'EL1',
          siFuera: 'Es cierto que la de 8 nC aporta más a la fuerza. Pero la fuerza depende de las dos cargas a la vez: es una sola interacción, y actúa igual sobre las dos.' },
        { id: 'chica', texto: 'Sobre la de 2 nC, porque la grande la empuja más', error: 'EL2',
          siFuera: 'Es cierto que la de 8 nC empuja a la de 2 nC. Pero la de 2 nC empuja a la otra con la misma fuerza, en sentido opuesto: es la tercera ley de Newton.' },
        { id: 'masa', texto: 'No se sabe sin conocer sus masas', error: 'EL-MASA',
          siFuera: 'Es cierto que la masa decide cuánto se aceleraría cada una al soltarla. Pero la fuerza eléctrica no depende de la masa: solo de las cargas y de la distancia.' },
      ],
      dibujo: parFig(2, 8, 6),
      revelar: parFig(2, 8, 6, { F: true }),
      coincide: 'Coincide: 40 μN sobre cada una. Cada esferita empuja a la otra con la misma fuerza, en sentido opuesto.',
    },
    mira: {
      haz: ['Calcula la fuerza', 'Mira las dos esferas', 'Aléjalas al doble', 'Cambia el signo de una'],
      pieza: 'fis-electro',
      datos: { pasos: [
        parFig(2, 8, 6).datos,
        parFig(2, 8, 6, { F: true }).datos,
        parFig(2, 8, 6, { F: true }).datos,
        parFig(2, 8, 12, { F: true }).datos,
        parFig(2, -8, 6, { F: true }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'La fuerza crece con el producto de las dos cargas y cae con el cuadrado de la distancia. La constante k vale 9 × 10⁹ N·m²/C².', ecuacion: [FF, ' = k · ', frac([q1, ' · ', q2], cuad(rr))] },
        { estado: { paso: 1 }, texto: 'Con 2 nC, 8 nC y 6 cm, en coulombs y metros, sale una sola fuerza: 4 × 10⁻⁵ N son 40 μN.', ecuacion: [FF, ' = 9 × 10⁹ · ', frac('2 × 10⁻⁹ · 8 × 10⁻⁹', '0,06²'), ' = 4 × 10⁻⁵ N'] },
        { estado: { paso: 2 }, texto: 'Esa fuerza actúa sobre las dos, en sentidos opuestos: es la tercera ley de Newton. No se anulan, porque cada una actúa sobre un cuerpo distinto.' },
        { estado: { paso: 3 }, texto: 'Al doble de distancia, el cuadrado de abajo se multiplica por 4: la fuerza baja a la cuarta parte, no a la mitad.', ecuacion: [FF, ' = ', frac('40', '2²'), ' = 10 μN'] },
        { estado: { paso: 4 }, texto: 'Si una carga es negativa, se atraen con la misma magnitud. En la fórmula, las cargas van sin signo; el signo dice si se atraen o se repelen.' },
      ],
    },
    regla: {
      texto: 'La fuerza entre dos cargas puntuales es proporcional al producto de las cargas e inversa al cuadrado de la distancia. Actúa sobre las dos con la misma magnitud y sentidos opuestos: se repelen si tienen el mismo signo y se atraen si son de signo contrario.',
      ecuacion: [FF, ' = k · ', frac(['|', q1, '| · |', q2, '|'], cuad(rr)), SEP, 'k = 9 × 10⁹ N·m²/C²'],
      condicion: 'las cargas son puntuales y están quietas, en el aire o en el vacío; las cargas van en coulombs y la distancia en metros.',
      voz: 'Una sola fuerza para las dos, aunque las cargas sean distintas.',
      dibujo: parFig(2, 8, 6, { F: true }),
    },
    mundo: {
      hecho: 'El agua debilita unas 80 veces la atracción entre iones',
      parrafos: [
        'Un grano de sal es duro porque sus iones de sodio, positivos, y de cloro, negativos, se atraen con fuerza. Sin embargo, basta echarlo al agua para que se deshaga. El agua no rompe los iones: se mete entre ellos y debilita la fuerza que los une.',
        ['La ley de Coulomb con k = 9 × 10⁹ vale en el aire o en el vacío. Dentro del agua, la misma pareja de cargas a la misma distancia se atrae unas 80 veces menos:',
          { linea: [FF, ' en el agua ≈ ', frac([FF, ' en el aire'], '80')] },
          'Con una atracción tan débil, el movimiento del agua alcanza para separar los iones.'],
      ],
      pregunta: {
        texto: 'Dos iones se atraen en el aire con 8 × 10⁻¹⁰ N. ¿Con qué fuerza se atraen a la misma distancia, dentro del agua?',
        opciones: [
          { id: 'c', texto: '10⁻¹¹ N', correcta: true },
          { id: 'mas', texto: '6,4 × 10⁻⁸ N', error: 'EL-DIRECTA',
            siFuera: 'Es cierto que el factor es 80. Pero el agua debilita la fuerza: se divide entre 80, no se multiplica.' },
          { id: 'igual', texto: '8 × 10⁻¹⁰ N: las cargas y la distancia no cambiaron', error: 'EL-MEDIO',
            siFuera: 'Es cierto que las cargas y la distancia son las mismas. Pero la constante k de la regla vale para el aire o el vacío: en el agua, la fuerza es unas 80 veces menor.' },
        ],
        porque: 'La regla pide aire o vacío. En el agua, la fuerza se divide entre 80: 8 × 10⁻¹⁰ entre 80 da 10⁻¹¹ N.',
      },
      fuente: 'CRC Handbook of Chemistry and Physics: constante dieléctrica del agua, unos 80 a 20 °C.',
    },
    resuelve: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm + 900), q = casoCoulomb(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Dos esferitas con +${f(q.a)} nC y +${f(q.b)} nC están a ${f(q.d)} cm. ¿Con qué fuerza se repelen, en micronewtons?`],
            dibujo: parFig(q.a, q.b, q.d, { F: '?' }),
            datos: [D.coulomb, D.k, D.nC, D.cm, D.muN],
            pasos: [
              { tipo: 'pide', texto: ['Piden la fuerza ', FF, ' sobre cada esferita, en μN.'] },
              { tipo: 'datos', texto: `Cargas de ${f(q.a)} × 10⁻⁹ C y ${f(q.b)} × 10⁻⁹ C, a ${f(q.d / 100)} m.` },
              { tipo: 'regla', texto: 'La ley de Coulomb, con las cargas en coulombs y la distancia en metros.', ecuacion: [FF, ' = k · ', frac([q1, ' · ', q2], cuad(rr))] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac(`${f(q.a)} × 10⁻⁹ · ${f(q.b)} × 10⁻⁹`, `${f(q.d / 100)}²`), ' = ', pF(`${sci(q.bien * 1e-6)} N`)] },
              { tipo: 'sentido', texto: `Son ${mN(q.bien)}: una fuerza muy chica, como el peso de un mosquito. Actúa igual sobre las dos esferitas.` },
            ],
            respuesta: [FF, ' = ', pF(mN(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Dos cargas se repelen con ${f(q.F0)} μN. Sin cambiar las cargas, la distancia entre ellas pasa ${q.dice}. ¿Con qué fuerza se repelen ahora?`],
            datos: [D.coulomb],
            pasos: [
              { tipo: 'pide', texto: ['Piden la nueva fuerza ', FF, '.'] },
              { tipo: 'datos', texto: `Antes, ${f(q.F0)} μN. La distancia se multiplica por ${f(q.k, 2) === '0,33' ? '1/3' : f(q.k)}; las cargas no cambian.` },
              { tipo: 'regla', texto: 'La distancia va abajo y al cuadrado: la fuerza se divide entre el cuadrado del factor.', ecuacion: [FF, ' = k · ', frac([q1, ' · ', q2], cuad(rr))] },
              { tipo: 'cuentas', texto: `El factor al cuadrado es ${q.k >= 1 ? f(q.k * q.k) : `1/${f(1 / (q.k * q.k))}`}:`, ecuacion: [FF, ` = ${f(q.F0)} ${q.k >= 1 ? '÷' : '·'} ${f(q.k >= 1 ? q.k * q.k : 1 / (q.k * q.k))} = `, pF(`${f(q.bien)} μN`)] },
              { tipo: 'sentido', texto: q.k > 1 ? 'Más lejos, menos fuerza; y baja más rápido que la distancia.' : 'Más cerca, más fuerza; y sube más rápido de lo que se acercan.' },
            ],
            respuesta: [FF, ' = ', pF(`${f(q.bien)} μN`)],
          };
        }
        return {
          enunciado: [`Dos esferitas con la misma carga están a ${f(q.d)} cm y se repelen con ${f(q.F)} μN. ¿Qué carga tiene cada una, en nanocoulombs?`],
          datos: [D.coulomb, D.k, D.muN, D.cm, D.nC],
          pasos: [
            { tipo: 'pide', texto: ['Piden la carga ', qq, ' de cada esferita.'] },
            { tipo: 'datos', texto: `Fuerza de ${sci(q.F * 1e-6)} N a ${f(q.d / 100)} m; las dos cargas son iguales.` },
            { tipo: 'regla', texto: 'Con cargas iguales, en la ley de Coulomb queda q al cuadrado; se despeja.', ecuacion: [cuad(qq), ' = ', frac([FF, ' · ', cuad(rr)], 'k')] },
            { tipo: 'cuentas', texto: 'Se reemplaza y se saca la raíz cuadrada:', ecuacion: [cuad(qq), ' = ', frac(`${sci(q.F * 1e-6)} · ${f(q.d / 100)}²`, '9 × 10⁹'), ` = ${sci(q.bien * q.bien * 1e-18)} C²`, SEP, qq, ' = ', pq(`${f(q.bien)} nC`)] },
            { tipo: 'sentido', texto: 'Unos pocos nanocoulombs: lo que junta una esferita al tocar un globo frotado.' },
          ],
          respuesta: [qq, ' = ', pq(`${f(q.bien)} nC`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm), q = casoCoulomb((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Dos esferitas con +${f(q.a)} nC y +${f(q.b)} nC están a ${f(q.d)} cm. ¿Con qué fuerza se repelen?`],
            dibujo: parFig(q.a, q.b, q.d, { F: '?' }),
            datos: [D.coulomb, D.k, D.nC, D.cm, D.muN],
            opciones: opciones(q.bien, [
              { id: 'sin-cuadrado', valor: q.err[0], error: 'EL-R2', siFuera: x => `Multiplicar las cargas está bien, pero la distancia va al cuadrado. Dividiendo entre ${f(q.d / 100)} m y no entre ${f(q.d / 100)}² sale ${x}.` },
              { id: 'suma', valor: q.err[1], error: 'EL-SUMA-Q', siFuera: x => `Elevar la distancia al cuadrado está bien, pero las cargas se multiplican, no se suman. Sumándolas sale ${x}.` },
              { id: 'cm', valor: q.err[2], error: 'EL-UNID', siFuera: x => `La fórmula está bien, pero k pide la distancia en metros: ${f(q.d)} cm son ${f(q.d / 100)} m. Con centímetros sale ${x}.` },
            ], mN),
            solucion: { texto: 'En coulombs y metros:', ecuacion: [FF, ' = 9 × 10⁹ · ', frac(`${f(q.a)} × 10⁻⁹ · ${f(q.b)} × 10⁻⁹`, `${f(q.d / 100)}²`), ' = ', pF(`${sci(q.bien * 1e-6)} N`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Dos cargas se repelen con ${f(q.F0)} μN. Sin cambiar las cargas, la distancia entre ellas pasa ${q.dice}. ¿Con qué fuerza se repelen ahora?`],
            datos: [D.coulomb],
            opciones: opciones(q.bien, [
              { id: 'lineal', valor: q.err[0], error: 'EL-R2', siFuera: x => `Ver que la fuerza ${q.k > 1 ? 'baja' : 'sube'} está bien, pero cambia con el cuadrado de la distancia, no con la distancia. Sin el cuadrado sale ${x}.` },
              { id: 'directa', valor: q.err[1], error: 'EL-DIRECTA', siFuera: x => `Usar el cuadrado está bien, pero va al revés: más lejos, menos fuerza. Así sale ${x}.` },
              { id: 'igual', valor: q.err[2], error: 'EL-NO-DIST', siFuera: x => `Es cierto que las cargas no cambiaron. Pero la distancia sí, y la fuerza depende de ella: no se queda en ${x}.` },
            ], v => `${f(v)} μN`),
            solucion: { texto: 'La fuerza se divide entre el cuadrado del factor de la distancia:', ecuacion: [FF, ` = ${f(q.F0)} ${q.k >= 1 ? '÷' : '·'} ${f(q.k >= 1 ? q.k * q.k : 1 / (q.k * q.k))} = `, pF(`${f(q.bien)} μN`)] },
          };
        }
        return {
          pregunta: [`Dos esferitas con la misma carga están a ${f(q.d)} cm y se repelen con ${f(q.F)} μN. ¿Qué carga tiene cada una?`],
          datos: [D.coulomb, D.k, D.muN, D.cm, D.nC],
          opciones: opciones(q.bien, [
            { id: 'sin-raiz', valor: q.err[0], error: 'EL-RAIZ', siFuera: x => `Despejar q² está bien, pero falta sacarle la raíz cuadrada. Sin la raíz sale ${x}.` },
            { id: 'sin-cuadrado', valor: q.err[1], error: 'EL-R2', siFuera: x => `Despejar la carga está bien, pero la distancia va al cuadrado. Sin elevarla sale ${x}.` },
            { id: 'mitad', valor: q.err[2], error: 'EL-MITAD', siFuera: x => `Despejar q² está bien, pero la raíz cuadrada no es la mitad. Dividiendo entre 2 sale ${x}.` },
          ], v => `${f(v)} nC`),
          solucion: { texto: 'Se despeja q² y se saca la raíz:', ecuacion: [cuad(qq), ' = ', frac(`${sci(q.F * 1e-6)} · ${f(q.d / 100)}²`, '9 × 10⁹'), SEP, qq, ' = ', pq(`${f(q.bien)} nC`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: el campo eléctrico. Una esfera fuente con +4 nC y una sonda positiva que se acerca y se aleja. Se reserva: con
  // una sonda negativa, el campo no cambia y la fuerza se invierte (Predice; PRU, DIR y EL-ANULA, hipótesis).
  // =====================================================================================================================
  const Q3 = 4, ESC_S = 1.2;
  const sondaFig = (r, q, o = {}) => FIG({ escena: 'mesa', vista: [-2.5, 12.5],
    esferas: [{ x: 0, signo: (o.Q || Q3) > 0 ? '+' : '−', abajo: `Q = ${nC(o.Q || Q3)}`, r: 14 }, { x: r, signo: q > 0 ? '+' : '−', sonda: true, abajo: o.sinQ ? undefined : `q = ${nC(q)}` }],
    flechas: [...(o.F === false ? [] : [{ x: r, valor: Math.sign(q * (o.Q || Q3)) * Math.abs(Fmu(o.Q || Q3, q, r)), texto: o.F === '?' ? 'F = ?' : `F = ${mN(Math.abs(Fmu(o.Q || Q3, q, r)))}`, color: 'h' }]),
      ...(o.E ? [{ x: r, valor: Math.sign(o.Q || Q3) * EkN(Math.abs(o.Q || Q3), r) * 2, texto: o.E === true ? 'E' : o.E, nivel: 1 }] : [])],
    escala: ESC_S, cotas: [{ de: 0, a: r, texto: `r = ${f(r)} cm` }] });
  const dosFuentes = (a, b, D_, x, o = {}) => lineaFig([[0, a, o.ta], [D_, b, o.tb]], Object.assign({ vista: [-1, D_ + 1], puntos: [{ x, nombre: 'P' }] }, o));

  // Ejemplos de la idea 3. Cuentas rehechas aparte: 90·2/9; 4e-9·5e3; 3e-5/2e-9; sentido; 90/9; 3·8; 60 + 60;
  // 4,5e4·4e-4/9e9; 45 − 11,25; 3,2e-13/2e5; 9·4/(4+2); 4e-12·5e3/2e-10; √(30² + 40²); 5·(20 + 20); 6·60/2.
  // Letras de nivel 3: E, C, B, D, A.
  const EJEMPLOS_CAMPO = [
    { nivel: 1, titulo: 'El campo a 3 cm',
      enunciado: ['¿Cuánto vale el campo eléctrico a 3 cm de una carga puntual de +2 nC?'],
      datos: [D.campoQ, D.k, D.nC, D.cm],
      solucion: [{ texto: 'En coulombs y metros:', ecuacion: ['E = 9 × 10⁹ · ', frac('2 × 10⁻⁹', '0,03²'), ' = ', neg('2 × 10⁴ N/C')] }],
      respuesta: ['E = ', neg('2 × 10⁴ N/C'), ', alejándose de la carga'] },
    { nivel: 1, titulo: 'La fuerza que hace un campo',
      enunciado: ['En un punto, el campo eléctrico vale 5000 N/C. ¿Qué fuerza siente allí una carga de +4 nC?'],
      datos: [D.fuerzaE, D.nC],
      solucion: [{ texto: 'La carga por el campo:', ecuacion: [FF, ' = 4 × 10⁻⁹ · 5000 = ', pF('2 × 10⁻⁵ N')] }],
      respuesta: [FF, ' = ', pF('2 × 10⁻⁵ N'), ', en el sentido del campo'] },
    { nivel: 1, titulo: 'Medir el campo con una sonda',
      enunciado: ['Una sonda con +2 nC siente una fuerza de 3 × 10⁻⁵ N en un punto. ¿Cuánto vale el campo eléctrico allí?'],
      datos: [D.campoDef, D.nC],
      solucion: [{ texto: 'El campo es la fuerza dividida entre la carga de la sonda:', ecuacion: ['E = ', frac('3 × 10⁻⁵', '2 × 10⁻⁹'), ' = ', neg('1,5 × 10⁴ N/C')] }],
      respuesta: ['E = ', neg('1,5 × 10⁴ N/C')] },
    { nivel: 1, titulo: '¿Hacia dónde apunta?',
      enunciado: ['Una esfera tiene −6 nC. En un punto a su derecha, ¿hacia dónde apunta el campo eléctrico?'],
      datos: [D.sentido],
      solucion: [{ texto: 'El campo entra a las cargas negativas: en un punto a la derecha de la esfera, apunta hacia ella.' }],
      respuesta: [neg('Hacia la izquierda'), ', hacia la esfera'] },
    { nivel: 1, titulo: 'Al triple de distancia',
      enunciado: ['A 2 cm de una carga puntual, el campo vale 90 kN/C. ¿Cuánto vale a 6 cm?'],
      datos: [D.campoQ],
      solucion: [{ texto: 'La distancia se triplica y va al cuadrado: el campo se divide entre 3² = 9.', ecuacion: ['E = ', frac('90', '9'), ' = ', neg('10 kN/C')] }],
      respuesta: ['E = ', neg('10 kN/C')] },
    { nivel: 2, titulo: 'Una sonda negativa',
      enunciado: ['En un punto, el campo vale 8 kN/C y apunta a la derecha. Se pone allí una carga de −3 nC. ¿Qué fuerza siente?'],
      datos: [D.fuerzaE, D.nC, D.kNC, D.muN],
      solucion: [
        { texto: 'La magnitud es la carga, sin signo, por el campo:', ecuacion: [FF, ' = 3 × 10⁻⁹ · 8000 = 2,4 × 10⁻⁵ N'] },
        { texto: 'La carga es negativa: la fuerza va contra el campo.' },
      ],
      respuesta: [FF, ' = ', pF('24 μN'), ', hacia la izquierda'] },
    { nivel: 2, titulo: 'Entre una positiva y una negativa',
      figura: dosFuentes(6, -6, 6, 3),
      enunciado: ['Una carga de +6 nC y otra de −6 nC están a 6 cm. ¿Cuánto vale el campo en el punto medio, P?'],
      datos: [D.campoQ, D.k, D.sentido, D.campos, D.nC, D.cm],
      solucion: [
        { texto: 'P está a 3 cm de cada una, y cada una pone un campo igual:', ecuacion: ['9 × 10⁹ · ', frac('6 × 10⁻⁹', '0,03²'), ' = 6 × 10⁴ N/C'] },
        { texto: 'El de la positiva sale de ella y el de la negativa entra a ella: los dos apuntan hacia la negativa y se suman.', ecuacion: ['E = 6 × 10⁴ + 6 × 10⁴ = ', neg('1,2 × 10⁵ N/C')] },
      ],
      respuesta: ['E = ', neg('1,2 × 10⁵ N/C'), ', hacia la carga negativa'] },
    { nivel: 2, titulo: 'La carga que pone ese campo',
      enunciado: ['A 2 cm de una carga puntual positiva, el campo vale 4,5 × 10⁴ N/C. ¿Cuánto vale la carga?'],
      datos: [D.campoQ, D.k, D.cm, D.nC],
      solucion: [
        { texto: 'Se despeja la carga:', ecuacion: [QQ, ' = ', frac(['E · ', cuad(rr)], 'k'), ' = ', frac('4,5 × 10⁴ · 0,02²', '9 × 10⁹')] },
        { texto: 'Arriba queda 18; entre 9 × 10⁹:', ecuacion: [QQ, ' = 2 × 10⁻⁹ C = ', pq('2 nC')] },
      ],
      respuesta: [QQ, ' = ', pq('2 nC')] },
    { nivel: 2, titulo: 'Entre dos cargas iguales',
      figura: dosFuentes(8, 8, 12, 4),
      enunciado: ['Dos cargas de +8 nC están a 12 cm. El punto P está entre ellas, a 4 cm de la primera. ¿Cuánto vale el campo en P, en kN/C?'],
      datos: [D.campoQ, D.k, D.sentido, D.campos, D.nCcm, D.kNC],
      solucion: [
        { texto: 'La primera, a 4 cm, y la segunda, a 8 cm:', ecuacion: ['9 × 10⁹ · ', frac('8 × 10⁻⁹', '0,04²'), ' = 45 000 N/C', SEP, '9 × 10⁹ · ', frac('8 × 10⁻⁹', '0,08²'), ' = 11 250 N/C'] },
        { texto: 'Cada campo se aleja de su carga: van en contra y se restan.', ecuacion: ['E = 45 − 11,25 = ', neg('33,75 kN/C')] },
      ],
      respuesta: ['E = ', neg('33,75 kN/C'), ', hacia la segunda carga'] },
    { nivel: 2, titulo: 'Una gota que flota',
      enunciado: ['Una gota de aceite con carga negativa flota quieta en un campo de 2 × 10⁵ N/C que apunta hacia abajo. Su peso es 3,2 × 10⁻¹³ N. ¿Cuánto vale su carga, sin el signo?'],
      datos: [D.fuerzaE, D.e],
      solucion: [
        { texto: 'Como es negativa, el campo la empuja hacia arriba. Está quieta: esa fuerza iguala a su peso.' },
        { texto: 'Se despeja la carga:', ecuacion: ['|', qq, '| = ', frac(FF, 'E'), ' = ', frac('3,2 × 10⁻¹³', '2 × 10⁵'), ' = ', pq('1,6 × 10⁻¹⁸ C')] },
      ],
      respuesta: ['|', qq, '| = ', pq('1,6 × 10⁻¹⁸ C'), ': diez electrones de más'] },
    { nivel: 3, titulo: 'El punto de campo cero',
      figura: dosFuentes(16, 4, 9, 4.5, { puntos: [] }),
      enunciado: ['Dos cargas de +16 nC y +4 nC están a 9 cm. ¿A qué distancia de la de 16 nC, entre las dos, el campo eléctrico es cero?'],
      alternativas: ['4,5 cm', '7,2 cm', '3 cm', '1,8 cm', '6 cm'],
      datos: [D.campoQ, D.campos],
      solucion: [
        { texto: 'Entre las dos, los campos van en contra. Se anulan donde miden lo mismo; con x la distancia a la de 16 nC:', ecuacion: [frac('16', 'x²'), ' = ', frac('4', '(9 − x)²')] },
        { texto: 'Con la raíz cuadrada a los dos lados:', ecuacion: [frac('4', 'x'), ' = ', frac('2', '9 − x'), SEP, 'x = ', pr('6 cm')] },
        { texto: '4,5 cm es el punto medio, que vale con cargas iguales; 7,2 cm y 1,8 cm reparten los 9 cm según las cargas, sin la raíz; 3 cm lo pone más cerca de la carga grande.' },
      ],
      respuesta: [neg('E'), ', ', pr('6 cm')] },
    { nivel: 3, titulo: 'Una mota de polvo',
      enunciado: ['Una mota de polvo de 2 × 10⁻¹⁰ kg tiene una carga de −4 × 10⁻¹² C. Entra a un campo uniforme de 5000 N/C. Sin contar su peso, ¿qué aceleración tiene?'],
      alternativas: ['0,01 m/s²', '4 × 10⁻¹⁸ m/s²', '100 m/s²', '2,5 × 10¹³ m/s²', '2,5 × 10⁵ m/s²'],
      datos: [D.fuerzaE, D.newton],
      solucion: [
        { texto: 'La fuerza del campo:', ecuacion: [FF, ' = 4 × 10⁻¹² · 5000 = 2 × 10⁻⁸ N'] },
        { texto: 'Y la segunda ley de Newton:', ecuacion: ['a = ', frac(FF, 'm'), ' = ', frac('2 × 10⁻⁸', '2 × 10⁻¹⁰'), ' = ', neg('100 m/s²')] },
        { texto: '0,01 m/s² divide la masa entre la fuerza; 4 × 10⁻¹⁸ m/s² las multiplica; 2,5 × 10¹³ m/s² olvida la carga; 2,5 × 10⁵ m/s² pone al revés la carga y la masa: campo por masa entre carga.' },
      ],
      respuesta: [neg('C'), ', 100 m/s², contra el campo'] },
    { nivel: 3, titulo: 'Dos campos en ángulo recto',
      enunciado: ['Una carga de +3 nC está 3 cm a la izquierda del punto P. Otra, de +4 nC, está 3 cm debajo de P. ¿Cuánto vale el campo en P?'],
      alternativas: ['70 kN/C', '50 kN/C', '10 kN/C', '35 kN/C', 'unos 26,5 kN/C'],
      datos: [D.campoQ, D.k, D.nC, D.cm, D.kNC, 'Dos flechas perpendiculares se suman con el teorema de Pitágoras'],
      solucion: [
        { texto: 'Cada carga pone su campo en P:', ecuacion: ['9 × 10⁹ · ', frac('3 × 10⁻⁹', '0,03²'), ' = 30 000 N/C', SEP, '9 × 10⁹ · ', frac('4 × 10⁻⁹', '0,03²'), ' = 40 000 N/C'] },
        { texto: 'Uno apunta a la derecha y el otro hacia arriba: son perpendiculares.', ecuacion: ['E = ', { raiz: ['30² + 40²'] }, ' = ', neg('50 kN/C')] },
        { texto: '70 kN/C suma las dos medidas como si fueran para el mismo lado; 10 kN/C las resta; 35 kN/C las promedia; unos 26,5 kN/C resta los cuadrados.' },
      ],
      respuesta: [neg('B'), ', 50 kN/C'] },
    { nivel: 3, titulo: 'Una carga negativa entre dos fuentes',
      figura: dosFuentes(2, -8, 9, 3, { cotas: [{ de: 0, a: 3, texto: '3 cm' }, { de: 3, a: 9, texto: '6 cm' }] }),
      enunciado: ['Una carga de +2 nC y otra de −8 nC están a 9 cm. En el punto P, a 3 cm de la positiva y entre las dos, se pone una carga de −5 nC. ¿Qué fuerza siente?'],
      alternativas: ['0 μN', '200 μN, hacia la carga de −8 nC', '100 μN, hacia la carga de +2 nC', '200 μN, hacia la carga de +2 nC', '40 μN, hacia la carga de +2 nC'],
      datos: [D.campoQ, D.k, D.sentido, D.campos, D.fuerzaE, D.nCcm],
      solucion: [
        { texto: 'Los campos en P, a 3 cm de una y a 6 cm de la otra:', ecuacion: ['9 × 10⁹ · ', frac('2 × 10⁻⁹', '0,03²'), ' = 20 000 N/C', SEP, '9 × 10⁹ · ', frac('8 × 10⁻⁹', '0,06²'), ' = 20 000 N/C'] },
        { texto: 'Los dos apuntan hacia la carga negativa: se suman y dan 40 000 N/C. La carga puesta en P es negativa: su fuerza va contra el campo.', ecuacion: [FF, ' = 5 × 10⁻⁹ · 40 000 = 2 × 10⁻⁴ N = ', pF('200 μN')] },
        { texto: '0 μN resta los dos campos; «200 μN, hacia la carga de −8 nC» sigue al campo, como si la carga fuera positiva; 100 μN usa un solo campo; 40 μN toma el campo como si fuera la fuerza.' },
      ],
      respuesta: [neg('D'), ', ', pF('200 μN'), ', hacia la carga de +2 nC'] },
    { nivel: 3, titulo: 'Dos sondas en el mismo punto',
      enunciado: ['En un punto, una sonda de +2 nC siente 60 μN hacia el norte. Se retira y se pone allí una carga de −6 nC. ¿Qué fuerza siente?'],
      alternativas: ['180 μN hacia el sur', '180 μN hacia el norte', '60 μN hacia el sur', '20 μN hacia el sur', '10 μN hacia el norte'],
      datos: [D.campoDef, D.fuerzaE, D.nC, D.muN],
      solucion: [
        { texto: 'El campo del punto no depende de la sonda:', ecuacion: ['E = ', frac('60 × 10⁻⁶', '2 × 10⁻⁹'), ' = 30 000 N/C hacia el norte'] },
        { texto: 'La nueva carga es negativa: su fuerza va contra el campo.', ecuacion: [FF, ' = 6 × 10⁻⁹ · 30 000 = 1,8 × 10⁻⁴ N = ', pF('180 μN')] },
        { texto: '«180 μN hacia el norte» no invierte el sentido; 60 μN deja la misma fuerza aunque la carga es el triple; 20 μN y 10 μN dividen en vez de multiplicar.' },
      ],
      respuesta: [neg('A'), ', ', pF('180 μN'), ' hacia el sur'] },
  ];

  const LADOS = [['a la derecha', 'a la izquierda'], ['hacia arriba', 'hacia abajo'], ['hacia el norte', 'hacia el sur']];
  function casoCampo(tipo, r, resuelto) {
    if (tipo === 0) {
      const [Q, d] = r.de(resuelto ? [[6, 3], [2, 6], [8, 4]] : [[4, 6], [4, 3], [8, 6], [5, 3], [6, 6], [9, 9], [3, 3]]);
      return { tipo, Q, d, bien: EkN(Q, d), err: [EkN(Q, d) * d / 100, EkN(Q, d) / 1e4, EkN(Q, d) * d / 200] };
    }
    if (tipo === 1) return elegir(() => {
      const q = r.de(resuelto ? [2, 5] : [2, 3, 4, 5]) * r.de([1, -1]), E = r.de(resuelto ? [6, 20] : [8, 12, 15, 20]), lado = r.de(LADOS), inv = r() < 0.5;
      const favor = lado[inv ? 1 : 0], contra = lado[inv ? 0 : 1], F = Math.abs(q) * E;
      return exacto(E / Math.abs(q), 2) && Math.abs(q) !== 1 && { tipo, q, E, F, favor, contra, va: q > 0 ? favor : contra, noVa: q > 0 ? contra : favor };
    });
    return elegir(() => {
      const a = r.de(resuelto ? [2, 6] : [2, 4, 6, 8]), b = r.de(resuelto ? [4, 8] : [2, 4, 6, 8]) * r.de([1, -1]), x = r.de([3, 6]), y = r.de([3, 6]);
      const E1 = EkN(a, x), E2 = EkN(Math.abs(b), y), bien = b > 0 ? Math.abs(E1 - E2) : E1 + E2, otra = b > 0 ? E1 + E2 : Math.abs(E1 - E2);
      const err = [otra, E1, b > 0 ? Math.abs(E1 * x - E2 * y) / 100 : (E1 * x + E2 * y) / 100];
      return bien > 0 && lejos(bien, v => `${f(v)} kN/C`, ...err) && { tipo, a, b, x, y, E1, E2, bien, err, hacia: b < 0 ? 'la carga negativa' : E1 > E2 ? 'la segunda carga' : 'la primera carga' };
    });
  }
  const kNC = v => `${f(v, v < 0.1 ? 4 : 2)} kN/C`;

  const campo = {
    id: 'campo',
    titulo: 'El campo eléctrico',
    pregunta: '¿Cómo se mide lo que una carga le hace al espacio que la rodea?',
    temas: ['Campo eléctrico y líneas de fuerza', 'Carga en campo uniforme'],
    pieza: 'fis-electro',
    aprendizaje: 'El campo de un punto es la fuerza por cada coulomb; lo ponen las fuentes, no la sonda, y se suma como flechas.',
    actividad: 'Mover una bolita de prueba cerca de una esfera cargada y leer la fuerza que siente.',
    lee: {
      tarjetas: [
        { titulo: 'Una fuente y una sonda', texto: ['La esfera grande es la fuente: tiene una carga ', QQ, '. La bolita es la sonda, o carga de prueba: lleva una carga chica, ', qq, ', y sirve para medir la fuerza en cada punto.'],
          dibujo: sondaFig(6, 1, { F: false }) },
        { titulo: 'El campo eléctrico', texto: ['La fuente cambia el espacio que la rodea: en cada punto hay un campo eléctrico, E. La sonda lo mide con la fuerza que siente por cada coulomb de su carga, en newtons por coulomb (N/C). Ojo: en Trabajo y energía, la letra E con subíndice era una energía.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Aleja y acerca la sonda, y cambia su carga. Mira dos números: la fuerza sobre la sonda y esa fuerza dividida entre la carga de la sonda.'] },
      ],
    },
    ejemplos: EJEMPLOS_CAMPO,
    juega: {
      pieza: 'fis-electro',
      consigna: 'Una esfera con +4 nC, la fuente, y una bolita de prueba, la sonda. Tú eliges la carga de la sonda y dónde va.',
      mision: {
        texto: 'Haz que la sonda de 2 nC sienta una fuerza de 20 μN.',
        logrado: val => val.q === 2 && val.r === 6,
        bien: 'Listo: 20 μN a 6 cm. Cambia la carga de la sonda: ¿qué número no cambia?',
        pista: 'Pon la sonda en 2 nC y aléjala de a poco de la esfera.',
      },
      voz: 'Cambia la carga de la sonda sin moverla y mira los dos números.',
      leyenda: [
        { s: QQ, t: 'carga de la fuente, la esfera grande' },
        { s: qq, t: 'carga de la sonda, la bolita' },
        { s: rr, t: 'distancia de la fuente a la sonda' },
        { s: FF, t: 'fuerza eléctrica sobre la sonda' },
      ],
      controles: [
        { id: 'q', etiqueta: 'Carga de la sonda, q', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, unidad: 'nC', decimales: 0 },
        { id: 'r', etiqueta: 'Distancia, r', color: 'c-i', min: 4, max: 12, paso: 1, inicio: 4, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => sondaFig(val.r, val.q),
      lectura: val => [FF, ` = ${f(Fmu(Q3, val.q, val.r), 1)} μN; `, FF, ' ÷ ', qq, ` = ${f(EkN(Q3, val.r), 1)} μN por cada nC`],
      minimo: 3,
    },
    predice: {
      pregunta: 'A 6 cm de la esfera, cambias la sonda de +2 nC por una de −2 nC. ¿Qué pasa con el campo de ese punto y con la fuerza sobre la sonda?',
      datos: ['La esfera fuente no cambia: sigue con +4 nC', D.signos],
      opciones: [
        { id: 'c', texto: 'El campo sigue igual; la fuerza cambia de sentido', correcta: true },
        { id: 'campo', texto: 'El campo cambia de sentido, porque la sonda ahora es negativa', error: 'PRU',
          siFuera: 'Es cierto que algo cambia de sentido: la fuerza sobre la sonda. Pero el campo lo pone la fuente, que sigue igual: no depende de la sonda que lo mide.' },
        { id: 'sigue', texto: 'Nada cambia: la fuerza sigue alejándose de la esfera', error: 'DIR',
          siFuera: 'Es cierto que el campo no cambia. Pero la sonda negativa y la esfera positiva son de signo contrario: ahora la esfera la atrae, y la fuerza apunta hacia ella.' },
        { id: 'anula', texto: 'El campo y la fuerza desaparecen', error: 'EL-ANULA',
          siFuera: 'Es cierto que +2 nC y −2 nC sumarían cero. Pero la sonda positiva ya no está: solo quedan la fuente y la sonda negativa, que se atraen.' },
      ],
      dibujo: sondaFig(6, -2, { F: false }),
      revelar: sondaFig(6, -2, { E: 'E' }),
      coincide: 'Coincide: el campo lo pone la esfera y sigue igual; la sonda negativa siente la fuerza al revés, hacia la esfera.',
    },
    mira: {
      haz: ['Pon una sonda de +2 nC', 'Cámbiala por una de −2 nC', 'Cambia el signo de la fuente', 'Pon dos fuentes'],
      pieza: 'fis-electro',
      datos: { pasos: [
        sondaFig(6, 2, { F: false, E: 'E' }).datos,
        sondaFig(6, 2, { E: 'E' }).datos,
        sondaFig(6, -2, { E: 'E' }).datos,
        sondaFig(6, 2, { Q: -4, F: false, E: 'E' }).datos,
        lineaFig([[0, 4], [12, -4]], { puntos: [{ x: 6, nombre: 'P' }], flechas: [{ x: 6, valor: 10, texto: 'E_{1}', nivel: 1 }, { x: 6, valor: 10, texto: 'E_{2}', nivel: 2 }], escala: 5 }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El campo lo pone la fuente. A 6 cm de la esfera de 4 nC apunta alejándose de ella, porque es positiva. Son 10 000 N/C, o 10 kN/C.', ecuacion: ['E = k · ', frac(QQ, cuad(rr)), ' = 9 × 10⁹ · ', frac('4 × 10⁻⁹', '0,06²'), ' = 10 000 N/C'] },
        { estado: { paso: 1 }, texto: 'Una sonda de +2 nC puesta allí siente la carga por el campo, en el mismo sentido del campo. Son 20 μN.', ecuacion: [FF, ' = ', qq, ' · E = 2 × 10⁻⁹ · 10 000 = 2 × 10⁻⁵ N'] },
        { estado: { paso: 2 }, texto: 'Con la sonda de −2 nC, la fuerza mide lo mismo y apunta al revés: contra el campo, hacia la esfera. El campo no cambió, porque la fuente es la misma.' },
        { estado: { paso: 3 }, texto: 'Si la fuente fuera negativa, el campo apuntaría hacia ella. El campo sale de las cargas positivas y entra a las negativas.' },
        { estado: { paso: 4 }, texto: 'Con dos fuentes, cada una pone su campo y se suman como flechas. En el punto medio entre +4 nC y −4 nC, los dos apuntan hacia la negativa.', ecuacion: ['E = 10 + 10 = 20 kN/C'] },
      ],
    },
    regla: {
      texto: 'El campo eléctrico de un punto es la fuerza por cada coulomb que siente una carga puesta allí. Lo ponen las cargas fuente y no depende de la sonda. Sale de las positivas y entra a las negativas. Una carga negativa siente la fuerza contra el campo. Los campos de varias fuentes se suman como flechas.',
      ecuacion: ['E = ', frac(FF, qq), SEP, 'E = k · ', frac(['|', QQ, '|'], cuad(rr))],
      condicion: 'las fuentes son cargas puntuales quietas, o esferas vistas desde afuera; la sonda es tan chica que no mueve las cargas de la fuente.',
      voz: 'El campo es de la fuente; la fuerza, de quien se ponga allí.',
      dibujo: sondaFig(6, -2, { E: 'E' }),
    },
    mundo: {
      hecho: 'La chispa salta cuando el aire no aguanta el campo',
      parrafos: [
        'El aire seco es un buen aislante, pero tiene un límite. Cuando el campo eléctrico pasa de unos 3 millones de newtons por coulomb, arranca electrones de las moléculas del aire, que se vuelve conductor por un instante. Eso es la chispa que salta de tu dedo a una manija de metal.',
        ['Por eso un cuerpo no puede juntar toda la carga que uno quiera: llega un momento en que el campo junto a su superficie alcanza ese límite, y la carga se escapa por el aire.',
          { linea: ['E = k · ', frac(['|', QQ, '|'], cuad(rr)), ' < 3 × 10⁶ N/C'] },
          'En una esfera, el campo de afuera se calcula como si toda su carga estuviera en el centro.'],
      ],
      pregunta: {
        texto: 'Una esfera de metal de 10 cm de radio tiene 5 μC. ¿Cuánto vale el campo junto a su superficie? ¿Salta la chispa?',
        opciones: [
          { id: 'c', texto: '4,5 × 10⁶ N/C: salta la chispa', correcta: true },
          { id: 'sin-cuadrado', texto: '4,5 × 10⁵ N/C: no llega al límite', error: 'EL-R2',
            siFuera: 'Es cierto que se usa el radio en metros. Pero la distancia va al cuadrado: 0,1² es 0,01, y el campo sale diez veces mayor, más que el límite.' },
          { id: 'limite', texto: '4,5 × 10⁶ N/C: no llega al límite', error: 'EL-LIM',
            siFuera: 'Es cierto que el campo vale 4,5 × 10⁶ N/C. Pero el límite es 3 × 10⁶ N/C, y 4,5 millones es más que 3 millones: el aire no aguanta.' },
        ],
        porque: 'Con la carga en coulombs y el radio en metros: 9 × 10⁹ por 5 × 10⁻⁶ entre 0,01 da 4,5 × 10⁶ N/C, más que 3 × 10⁶ N/C.',
      },
      fuente: 'Valor de tablas de la rigidez dieléctrica del aire seco a presión normal: unos 3 × 10⁶ V/m (3 × 10⁶ N/C).',
    },
    resuelve: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm + 900), q = casoCampo(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`¿Cuánto vale el campo eléctrico a ${f(q.d)} cm de una carga puntual de +${f(q.Q)} nC, en kN/C?`],
            datos: [D.campoQ, D.k, D.nC, D.cm, D.kNC],
            pasos: [
              { tipo: 'pide', texto: 'Piden el campo E en ese punto, en kN/C.' },
              { tipo: 'datos', texto: ['La fuente: ', pq(`${f(q.Q)} × 10⁻⁹ C`), '. La distancia: ', pr(`${f(q.d / 100)} m`), '.'] },
              { tipo: 'regla', texto: 'El campo de una carga puntual: crece con la carga de la fuente y cae con el cuadrado de la distancia.', ecuacion: ['E = k · ', frac(QQ, cuad(rr))] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: ['E = 9 × 10⁹ · ', frac(`${f(q.Q)} × 10⁻⁹`, `${f(q.d / 100)}²`), ' = ', neg(`${f(q.bien * 1000)} N/C`)] },
              { tipo: 'sentido', texto: `Son ${kNC(q.bien)}, y apunta alejándose de la carga, porque es positiva. Está lejos de los 3000 kN/C que hacen saltar una chispa.` },
            ],
            respuesta: ['E = ', neg(kNC(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`En un punto, el campo eléctrico vale ${f(q.E)} kN/C y apunta ${q.favor}. Se pone allí una carga de ${nC(q.q)}. ¿Qué fuerza siente?`],
            datos: [D.fuerzaE, D.nC, D.kNC, D.muN],
            pasos: [
              { tipo: 'pide', texto: ['Piden la fuerza ', FF, ': cuánto mide y hacia dónde apunta.'] },
              { tipo: 'datos', texto: `Campo de ${f(q.E * 1000)} N/C ${q.favor}; carga de ${f(Math.abs(q.q))} × 10⁻⁹ C, ${q.q > 0 ? 'positiva' : 'negativa'}.` },
              { tipo: 'regla', texto: 'La fuerza mide la carga, sin signo, por el campo. Si la carga es positiva, va con el campo; si es negativa, en contra.', ecuacion: [FF, ' = |', qq, '| · E'] },
              { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [FF, ` = ${f(Math.abs(q.q))} × 10⁻⁹ · ${f(q.E * 1000)} = `, pF(`${sci(q.F * 1e-6)} N`)] },
              { tipo: 'sentido', texto: `Son ${f(q.F)} μN. La carga es ${q.q > 0 ? 'positiva: la fuerza va con el campo' : 'negativa: la fuerza va contra el campo'}, ${q.va}.` },
            ],
            respuesta: [FF, ' = ', pF(`${f(q.F)} μN`), `, ${q.va}`],
          };
        }
        return {
          enunciado: [`Una carga de +${f(q.a)} nC y otra de ${nC(q.b)} están a ${f(q.x + q.y)} cm. El punto P está entre ellas, a ${f(q.x)} cm de la primera. ¿Cuánto vale el campo en P?`],
          dibujo: dosFuentes(q.a, q.b, q.x + q.y, q.x),
          datos: [D.campoQ, D.k, D.sentido, D.campos, D.nCcm, D.kNC],
          pasos: [
            { tipo: 'pide', texto: 'Piden el campo total en P, en kN/C.' },
            { tipo: 'datos', texto: `P está a ${f(q.x)} cm de la carga de +${f(q.a)} nC y a ${f(q.y)} cm de la de ${nC(q.b)}.` },
            { tipo: 'regla', texto: 'Cada carga pone su campo en P; después se suman como flechas.', ecuacion: ['E = k · ', frac(['|', QQ, '|'], cuad(rr))] },
            { tipo: 'cuentas', texto: 'Los dos campos, en N/C:', ecuacion: ['9 × 10⁹ · ', frac(`${f(q.a)} × 10⁻⁹`, `${f(q.x / 100)}²`), ` = ${f(q.E1 * 1000)}`, SEP, '9 × 10⁹ · ', frac(`${f(Math.abs(q.b))} × 10⁻⁹`, `${f(q.y / 100)}²`), ` = ${f(q.E2 * 1000)}`] },
            { tipo: 'sentido', texto: q.b < 0 ? `El de la positiva sale de ella y el de la negativa entra a ella: los dos apuntan hacia la negativa y se suman. Dan ${kNC(q.bien)}.` : `Cada campo se aleja de su carga: en P van en contra y se restan. Quedan ${kNC(q.bien)}, hacia ${q.hacia}.` },
          ],
          respuesta: ['E = ', neg(kNC(q.bien)), `, hacia ${q.hacia}`],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm), q = casoCampo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`¿Cuánto vale el campo eléctrico a ${f(q.d)} cm de una carga puntual de +${f(q.Q)} nC?`],
            datos: [D.campoQ, D.k, D.nC, D.cm, D.kNC],
            opciones: opciones(q.bien, [
              { id: 'sin-cuadrado', valor: q.err[0], error: 'EL-R2', siFuera: x => `Usar la carga de la fuente está bien, pero la distancia va al cuadrado. Sin elevarla sale ${x}.` },
              { id: 'cm', valor: q.err[1], error: 'EL-UNID', siFuera: x => `La fórmula está bien, pero la distancia va en metros: ${f(q.d)} cm son ${f(q.d / 100)} m. Con centímetros sale ${x}.` },
              { id: 'doble', valor: q.err[2], error: 'EL-DOBLE', siFuera: x => `Usar la carga de la fuente está bien, pero elevar al cuadrado no es multiplicar por 2. Con 2 · r abajo sale ${x}.` },
            ], kNC),
            solucion: { texto: 'En coulombs y metros:', ecuacion: ['E = 9 × 10⁹ · ', frac(`${f(q.Q)} × 10⁻⁹`, `${f(q.d / 100)}²`), ` = ${f(q.bien * 1000)} N/C = `, neg(kNC(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          const t = `${f(q.F)} μN, ${q.va}`;
          return {
            pregunta: [`En un punto, el campo eléctrico vale ${f(q.E)} kN/C y apunta ${q.favor}. Se pone allí una carga de ${nC(q.q)}. ¿Qué fuerza siente?`],
            datos: [D.fuerzaE, D.nC, D.kNC, D.muN],
            opciones: opciones(0, [
              { id: 'sentido', texto: `${f(q.F)} μN, ${q.noVa}`, error: q.q < 0 ? 'DIR' : 'EL-SENTIDO', siFuera: () => `La magnitud está bien: ${f(q.F)} μN. Pero la carga es ${q.q > 0 ? 'positiva: su fuerza va con el campo' : 'negativa: su fuerza va contra el campo'}, ${q.va}.` },
              { id: 'divide', texto: `${f(q.E / Math.abs(q.q))} μN, ${q.va}`, error: 'EL-DIV', siFuera: () => `El sentido está bien. Pero la fuerza es la carga por el campo, no el campo entre la carga: ${f(Math.abs(q.q))} · ${f(q.E)} = ${f(q.F)} μN.` },
              { id: 'campo', texto: `${f(q.E)} μN, ${q.va}`, error: 'EL-EF', siFuera: () => `El sentido está bien. Pero ${f(q.E)} es el campo, la fuerza por cada nanocoulomb: falta multiplicar por los ${f(Math.abs(q.q))} nC de la carga.` },
            ], () => t),
            solucion: { texto: `La carga, sin signo, por el campo; como es ${q.q > 0 ? 'positiva, va con el campo' : 'negativa, va contra el campo'}:`, ecuacion: [FF, ` = ${f(Math.abs(q.q))} × 10⁻⁹ · ${f(q.E * 1000)} = ${sci(q.F * 1e-6)} N = `, pF(`${f(q.F)} μN`)] },
          };
        }
        return {
          pregunta: [`Una carga de +${f(q.a)} nC y otra de ${nC(q.b)} están a ${f(q.x + q.y)} cm. El punto P está entre ellas, a ${f(q.x)} cm de la primera. ¿Cuánto vale el campo en P?`],
          dibujo: dosFuentes(q.a, q.b, q.x + q.y, q.x),
          datos: [D.campoQ, D.k, D.sentido, D.campos, D.nCcm, D.kNC],
          opciones: opciones(q.bien, [
            { id: 'operacion', valor: q.err[0], error: 'ESC', siFuera: x => `Los dos campos están bien calculados. Pero en P ${q.b < 0 ? 'apuntan para el mismo lado y se suman' : 'van en contra y se restan'}. Con la otra operación sale ${x}.` },
            { id: 'una', valor: q.err[1], error: 'EL-UNA', siFuera: x => `El campo de la primera carga está bien: ${x}. Pero la segunda también pone su campo en P.` },
            { id: 'sin-cuadrado', valor: q.err[2], error: 'EL-R2', siFuera: x => `Ver hacia dónde apunta cada campo está bien, pero las distancias van al cuadrado. Sin elevarlas sale ${x}.` },
          ], kNC),
          solucion: { texto: `Los campos miden ${kNC(q.E1)} y ${kNC(q.E2)}; ${q.b < 0 ? 'van para el mismo lado' : 'van en contra'}:`, ecuacion: [`E = ${f(q.b < 0 ? q.E1 : Math.max(q.E1, q.E2))} ${q.b < 0 ? '+' : '−'} ${f(q.b < 0 ? q.E2 : Math.min(q.E1, q.E2))} = `, neg(kNC(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: el potencial eléctrico. La esfera fuente con +2 nC y una sonda que marca voltios, a un lado o al otro. Se
  // reserva: en el punto medio de dos cargas iguales el campo es cero y el potencial no (Predice; EL-E0V, EL-UNA, PRU).
  // =====================================================================================================================
  const Q4 = 2;
  const potFig = (lado, r, o = {}) => FIG({ escena: 'mesa', vista: [-13, 13],
    esferas: [{ x: 0, signo: '+', abajo: `Q = +${Q4} nC`, r: 14 }, { x: lado * r, sonda: true }],
    flechas: [{ x: lado * r, valor: lado * EkN(Q4, r), texto: 'E', nivel: 1 }], escala: 4,
    arriba: [{ x: lado * r, texto: o.V || `V = ${f(Vv(Q4, r), 1)} V`, color: 'f' }],
    cotas: [{ de: Math.min(0, lado * r), a: Math.max(0, lado * r), texto: `r = ${f(r)} cm` }] });
  const medioFig = (b, V, flechas) => lineaFig([[0, 2], [12, b]], { puntos: [{ x: 6, nombre: 'P' }], arriba: V ? [{ x: 6, texto: V, color: 'f' }] : [],
    flechas: flechas ? [{ x: 6, valor: 5, texto: 'E_{1}', nivel: 1 }, { x: 6, valor: b > 0 ? -5 : 5, texto: 'E_{2}', nivel: b > 0 ? 1 : 0 }] : [], escala: 6, cotas: [{ de: 0, a: 6, texto: '6 cm' }] });
  const placasFig = (o = {}) => FIG({ escena: 'placas', casos: [Object.assign({ d: 4, dmax: 4, lineas: 4 }, o)] });

  // Ejemplos de la idea 4. Cuentas rehechas aparte: 900·4/9; 900·(−5)/15; 200 − 80; 3e-9·500; 120/0,04; 600 − 300;
  // 2e-9·300; −4e-9·(100 − 400); 0; 150/5000; 2400 + 1200; √(2·4e-9·2000/1e-6); 40·2/8; −2e-9·1500; 1,6e-19·300.
  // Letras de nivel 3: A, E, D, C, B.
  const EJEMPLOS_POTENCIAL = [
    { nivel: 1, titulo: 'Potencial a 9 cm',
      enunciado: ['¿Cuánto vale el potencial eléctrico a 9 cm de una carga puntual de +4 nC?'],
      datos: [D.pot, D.k, D.nC, D.cm],
      solucion: [{ texto: 'En coulombs y metros; la distancia va sin cuadrado:', ecuacion: [VV, ' = 9 × 10⁹ · ', frac('4 × 10⁻⁹', '0,09'), ' = ', pV('400 V')] }],
      respuesta: [VV, ' = ', pV('400 V')] },
    { nivel: 1, titulo: 'Cerca de una carga negativa',
      enunciado: ['¿Cuánto vale el potencial a 15 cm de una carga puntual de −5 nC?'],
      datos: [D.pot, D.k, D.nC, D.cm],
      solucion: [{ texto: 'La carga entra con su signo:', ecuacion: [VV, ' = 9 × 10⁹ · ', frac('−5 × 10⁻⁹', '0,15'), ' = ', pV('−300 V')] }],
      respuesta: [VV, ' = ', pV('−300 V')] },
    { nivel: 1, titulo: 'Dos potenciales en un punto',
      enunciado: ['En un punto, una carga positiva pone 200 V y una negativa, −80 V. ¿Cuánto vale el potencial allí?'],
      datos: [D.suma],
      solucion: [{ texto: 'Son números con signo: se suman.', ecuacion: [VV, ' = 200 + (−80) = ', pV('120 V')] }],
      respuesta: [VV, ' = ', pV('120 V')] },
    { nivel: 1, titulo: 'La energía de una carga',
      enunciado: ['Una carga de +3 nC está en un punto donde el potencial vale 500 V. ¿Cuánta energía potencial eléctrica tiene?'],
      datos: [D.energia, D.nC],
      solucion: [{ texto: 'La carga por el potencial:', ecuacion: ['U = 3 × 10⁻⁹ · 500 = ', neg('1,5 × 10⁻⁶ J')] }],
      respuesta: ['U = ', neg('1,5 × 10⁻⁶ J')] },
    { nivel: 1, titulo: 'El campo entre dos placas',
      figura: placasFig({ fuente: '120 V', cota: 'd = 4 cm' }),
      enunciado: ['Dos placas paralelas están a 4 cm y entre ellas hay 120 V. ¿Cuánto vale el campo eléctrico entre las placas?'],
      datos: [D.uniforme, D.cm],
      solucion: [{ texto: 'El voltaje entre la separación, en metros:', ecuacion: ['E = ', frac('120', '0,04'), ' = ', neg('3000 V/m')] }],
      respuesta: ['E = ', neg('3000 V/m')] },
    { nivel: 2, titulo: 'Dos cargas, un punto',
      enunciado: ['Un punto está a 3 cm de una carga de +2 nC y a 9 cm de otra de −3 nC. ¿Cuánto vale el potencial en ese punto?'],
      datos: [D.pot, D.k, D.suma, D.nC, D.cm],
      solucion: [
        { texto: 'El de cada carga, con su signo:', ecuacion: ['9 × 10⁹ · ', frac('2 × 10⁻⁹', '0,03'), ' = 600 V', SEP, '9 × 10⁹ · ', frac('−3 × 10⁻⁹', '0,09'), ' = −300 V'] },
        { texto: 'Se suman los dos números:', ecuacion: [VV, ' = 600 + (−300) = ', pV('300 V')] },
      ],
      respuesta: [VV, ' = ', pV('300 V')] },
    { nivel: 2, titulo: 'El trabajo del campo',
      enunciado: ['Una carga de +2 nC pasa de un punto A, a 500 V, a un punto B, a 200 V. ¿Qué trabajo hace el campo sobre ella?'],
      datos: [D.trabajo, D.nC],
      solucion: [
        { texto: 'El potencial cae 500 − 200 = 300 V.' },
        { texto: 'La carga por esa caída:', ecuacion: ['W = 2 × 10⁻⁹ · 300 = ', neg('6 × 10⁻⁷ J')] },
      ],
      respuesta: ['W = ', neg('6 × 10⁻⁷ J')] },
    { nivel: 2, titulo: 'Una carga negativa que sube',
      enunciado: ['Una carga de −4 nC pasa de un punto A, a 100 V, a un punto B, a 400 V. ¿Qué trabajo hace el campo sobre ella?'],
      datos: [D.trabajo, D.nC],
      solucion: [
        { texto: 'La diferencia sale negativa: 100 − 400 = −300 V.' },
        { texto: 'Negativo por negativo da positivo: el campo empuja a las cargas negativas hacia donde el potencial es mayor.', ecuacion: ['W = (−4 × 10⁻⁹) · (−300) = ', neg('1,2 × 10⁻⁶ J')] },
      ],
      respuesta: ['W = ', neg('+1,2 × 10⁻⁶ J')] },
    { nivel: 2, titulo: 'A la misma distancia',
      enunciado: ['Una carga de +1 nC se mueve de un punto a otro, los dos a 6 cm de una carga fija de +5 nC. ¿Qué trabajo hace el campo sobre ella?'],
      datos: [D.pot, D.trabajo],
      solucion: [
        { texto: 'Los dos puntos están a la misma distancia de la carga fija: tienen el mismo potencial.' },
        { texto: 'Sin diferencia de potencial no hay trabajo:', ecuacion: ['W = ', qq, ' · (', VA, ' − ', VB, ') = ', neg('0 J')] },
      ],
      respuesta: ['W = ', neg('0 J'), ', por cualquier camino'] },
    { nivel: 2, titulo: 'La separación de las placas',
      enunciado: ['Entre dos placas paralelas hay 150 V y un campo de 5000 V/m. ¿Qué separación tienen?'],
      datos: [D.uniforme, D.cm],
      solucion: [
        { texto: 'Se despeja la separación:', ecuacion: [dd, ' = ', frac(DV, 'E'), ' = ', frac('150', '5000'), ' = ', pr('0,03 m')] },
        { texto: 'En centímetros, se multiplica por 100.' },
      ],
      respuesta: [dd, ' = ', pr('3 cm')] },
    { nivel: 3, titulo: 'Donde el campo se anula',
      figura: dosFuentes(16, 4, 9, 6),
      enunciado: ['Dos cargas de +16 nC y +4 nC están a 9 cm. En el punto P, a 6 cm de la primera, el campo eléctrico es cero. ¿Cuánto vale allí el potencial?'],
      alternativas: ['3600 V', '0 V', '1200 V', '2400 V', '4000 V'],
      datos: [D.pot, D.k, D.suma, D.nC, D.cm],
      solucion: [
        { texto: 'P está a 6 cm de una y a 3 cm de la otra:', ecuacion: ['9 × 10⁹ · ', frac('16 × 10⁻⁹', '0,06'), ' = 2400 V', SEP, '9 × 10⁹ · ', frac('4 × 10⁻⁹', '0,03'), ' = 1200 V'] },
        { texto: 'Los potenciales no son flechas: se suman.', ecuacion: [VV, ' = 2400 + 1200 = ', pV('3600 V')] },
        { texto: '0 V supone que el potencial se anula donde se anula el campo; 1200 V los resta, como a los campos; 2400 V cuenta una sola carga; 4000 V calcula en el punto medio.' },
      ],
      respuesta: [neg('A'), ', ', pV('3600 V')] },
    { nivel: 3, titulo: 'La rapidez al cruzar',
      enunciado: ['Una esferita de 1 mg con +4 nC parte del reposo y cruza una diferencia de potencial de 2000 V, empujada solo por el campo. ¿Con qué rapidez llega?'],
      alternativas: ['unos 2,83 m/s', '16 m/s', '8 m/s', 'unos 0,13 m/s', '4 m/s'],
      datos: [D.trabajo, D.cinetica, '1 mg = 10⁻⁶ kg', D.nC],
      solucion: [
        { texto: 'El trabajo del campo se vuelve energía cinética:', ecuacion: ['W = 4 × 10⁻⁹ · 2000 = 8 × 10⁻⁶ J'] },
        { texto: 'Se despeja la rapidez:', ecuacion: ['v² = ', frac('2 · 8 × 10⁻⁶', '10⁻⁶'), ' = 16', SEP, 'v = ', neg('4 m/s')] },
        { texto: 'Unos 2,83 m/s olvida el 2 de la energía cinética; 16 m/s no saca la raíz; 8 m/s divide el trabajo entre la masa y ahí se queda; unos 0,13 m/s toma 1 mg como 10⁻³ kg.' },
      ],
      respuesta: [neg('E'), ', 4 m/s'] },
    { nivel: 3, titulo: 'Dos esferas que se tocan',
      enunciado: ['Una esfera de metal de 6 cm de radio tiene +40 nC. Se une con un alambre largo a otra de 2 cm de radio, sin carga. ¿Con qué carga queda la esfera chica?'],
      alternativas: ['20 nC', '30 nC', '4 nC', '10 nC', '0 nC'],
      datos: ['Potencial de una esfera de metal de radio R con carga Q: V = k · Q / R', 'Dos cuerpos de metal unidos por un alambre quedan al mismo potencial', D.conserva],
      solucion: [
        { texto: 'Al mismo potencial, la carga de cada esfera es proporcional a su radio: de 6 + 2 = 8 partes, a la chica le tocan 2.', ecuacion: [QQ, ' = 40 · ', frac('2', '8'), ' = ', pq('10 nC')] },
        { texto: '20 nC reparte por mitades, que vale solo con esferas iguales; 30 nC es la de la grande; 4 nC reparte según el cuadrado del radio; 0 nC supone que no pasa carga.' },
      ],
      respuesta: [neg('D'), ', ', pq('10 nC')] },
    { nivel: 3, titulo: 'Traer una carga desde lejos',
      enunciado: ['Una carga de +2 nC se trae desde muy lejos hasta 3 cm de una carga fija de +5 nC. ¿Qué trabajo hace el campo sobre ella?'],
      alternativas: ['+3 μJ', '−100 μJ', '−3 μJ', '0 μJ', '−0,03 μJ'],
      datos: [D.pot, D.k, D.lejos, D.trabajo, D.nCcm, D.muJ],
      solucion: [
        { texto: 'Lejos, el potencial es 0 V. En la llegada:', ecuacion: [VV, ' = 9 × 10⁹ · ', frac('5 × 10⁻⁹', '0,03'), ' = 1500 V'] },
        { texto: 'El campo la frena todo el camino: su trabajo es negativo.', ecuacion: ['W = 2 × 10⁻⁹ · (0 − 1500) = −3 × 10⁻⁶ J = ', neg('−3 μJ')] },
        { texto: '+3 μJ resta al revés; −100 μJ eleva la distancia al cuadrado, como en el campo; 0 μJ toma el potencial de lejos para los dos puntos; −0,03 μJ deja la distancia en centímetros.' },
      ],
      respuesta: [neg('C'), ', −3 μJ'] },
    { nivel: 3, titulo: 'Un electrón entre placas',
      figura: placasFig({ d: 2, fuente: '300 V', cota: 'd = 2 cm', particula: { en: 0.88, signo: '−' } }),
      enunciado: ['Entre dos placas paralelas, a 2 cm una de otra, hay 300 V. Un electrón parte del reposo junto a la placa negativa. ¿Con qué energía cinética llega a la positiva?'],
      alternativas: ['2,4 × 10⁻¹⁷ J', '4,8 × 10⁻¹⁷ J', '9,6 × 10⁻¹⁹ J', '2,4 × 10⁻¹⁵ J', 'unos 5,33 × 10⁻²² J'],
      datos: [D.trabajo, D.e, D.uniforme, D.cm],
      solucion: [
        { texto: 'El trabajo del campo se vuelve energía cinética. La carga del electrón por los 300 V que cruza:', ecuacion: ['W = 1,6 × 10⁻¹⁹ · 300 = ', neg('4,8 × 10⁻¹⁷ J')] },
        { texto: 'La separación no hace falta. 2,4 × 10⁻¹⁷ J toma la mitad del voltaje; 9,6 × 10⁻¹⁹ J multiplica además por 0,02 m; 2,4 × 10⁻¹⁵ J usa el campo, 15 000 V/m, en vez del voltaje; unos 5,33 × 10⁻²² J divide la carga entre el voltaje.' },
      ],
      respuesta: [neg('B'), ', 4,8 × 10⁻¹⁷ J'] },
  ];

  function casoPot(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const a = r.de(resuelto ? [3, 6] : [2, 4, 6, 8]), b = -r.de(resuelto ? [2, 4] : [2, 3, 6, 9]), x = r.de([3, 6, 9]), y = r.de([3, 6, 9]);
      const V1 = Vv(a, x), V2 = Vv(b, y), bien = V1 + V2, err = [V1 - V2, 90000 * (a / (x * x) + b / (y * y)), V1];
      return bien !== 0 && exacto(bien, 0) && exacto(err[1], 0) && lejos(bien, v => `${f(v)} V`, ...err) && { tipo, a, b, x, y, V1, V2, bien, err };
    });
    if (tipo === 1) return elegir(() => {
      const q = r.de(resuelto ? [3, -2] : [2, -3, 5, -5, 4]), Va = r.de([100, 200, 400, 600, 900]), Vb = r.de([100, 300, 500, 800]);
      const bien = q * (Va - Vb), err = [-bien, q * (Va + Vb), q * Va];
      return Va !== Vb && lejos(bien, v => conSigno(v, 'nJ'), ...err) && { tipo, q, Va, Vb, bien, err };
    });
    return elegir(() => {
      const dV = r.de(resuelto ? [80, 450] : [60, 90, 120, 150, 240, 300]), d = r.de(resuelto ? [2, 5] : [2, 3, 4, 5, 6]);
      const bien = dV / (d / 100), err = [dV / d, dV * d / 100, dV / (d / 1000)];
      return exacto(bien, 0) && exacto(err[0], 1) && !(dV === 120 && d === 4) && { tipo, dV, d, bien, err };
    });
  }
  const nJ = v => conSigno(v, 'nJ');

  const potencial = {
    id: 'campo-potencial',
    titulo: 'Potencial eléctrico',
    pregunta: '¿Cuánta energía gana o pierde una carga al moverse cerca de otras?',
    temas: ['Energía potencial y potencial eléctrico', 'Superficies equipotenciales y conductores'],
    pieza: 'fis-electro',
    aprendizaje: 'El potencial es energía por cada coulomb: un número que se suma sin flechas; el trabajo del campo es la carga por su caída.',
    actividad: 'Llevar una sonda que marca voltios a un lado y al otro de una esfera cargada.',
    lee: {
      tarjetas: [
        { titulo: 'Energía por cada coulomb', texto: ['Acercar una carga a otra del mismo signo cuesta trabajo, y ese trabajo queda guardado como energía potencial. El potencial eléctrico de un punto, ', VV, ', es la energía potencial que tendría allí cada coulomb. Se mide en voltios: un voltio es un joule por coulomb.'] },
        { titulo: 'El cero está lejos', texto: ['Como la altura se mide desde el suelo, el potencial se mide desde un cero. Se toma 0 V muy lejos de todas las cargas. La diferencia de potencial entre dos puntos, ', DV, ', es lo que el común de la gente llama voltaje.'] },
        { titulo: 'Qué mirar al jugar', texto: ['La sonda ahora marca voltios. Llévala a distintas distancias, a la derecha y a la izquierda de la esfera. Mira qué cambia con la distancia y qué cambia con el lado. La flecha es el campo.'],
          dibujo: potFig(1, 9) },
      ],
    },
    ejemplos: EJEMPLOS_POTENCIAL,
    juega: {
      pieza: 'fis-electro',
      consigna: 'Una esfera con +2 nC y una sonda que marca el potencial de cada punto. Tú eliges el lado y la distancia.',
      mision: {
        texto: 'Lleva la sonda a la izquierda de la esfera, donde marque 300 V.',
        logrado: val => val.lado === -1 && val.r === 6,
        bien: 'Listo: 300 V a 6 cm. Pásala a la derecha: ¿cambia el potencial? ¿Y la flecha?',
        pista: 'El potencial baja al alejarse. Elige el lado izquierdo y busca la distancia.',
      },
      voz: 'Compara el mismo punto a los dos lados de la esfera.',
      leyenda: [
        { s: VV, t: 'potencial donde está la sonda, en voltios' },
        { s: 'E', t: 'campo eléctrico en ese punto' },
        { s: rr, t: 'distancia de la esfera a la sonda' },
        { s: QQ, t: 'carga de la esfera' },
      ],
      controles: [
        { id: 'lado', etiqueta: 'Lado de la sonda', opciones: [{ valor: 1, texto: 'A la derecha' }, { valor: -1, texto: 'A la izquierda' }], inicio: 1 },
        { id: 'r', etiqueta: 'Distancia, r', color: 'c-i', min: 3, max: 12, paso: 1, inicio: 3, unidad: 'cm', decimales: 0 },
      ],
      dibujo: val => potFig(val.lado, val.r),
      lectura: val => [VV, ` = ${f(Vv(Q4, val.r), 1)} V; E = ${f(EkN(Q4, val.r), 2)} kN/C, hacia la ${val.lado > 0 ? 'derecha' : 'izquierda'}`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos esferas con +2 nC cada una están a 12 cm. En el punto medio, P, sus campos se anulan: el campo es cero. ¿Cuánto marca allí la sonda de potencial?',
      datos: ['Sola, cada esfera pone 300 V a 6 cm de su centro', D.lejos],
      opciones: [
        { id: 'c', texto: '600 V: lo de cada esfera se suma', correcta: true },
        { id: 'cero', texto: '0 V, porque el campo es cero', error: 'EL-E0V',
          siFuera: 'Es cierto que los campos se anulan: son flechas iguales y opuestas. Pero el potencial no es una flecha: es un número, y dos números positivos no se anulan.' },
        { id: 'una', texto: '300 V, lo mismo que con una sola', error: 'EL-UNA',
          siFuera: 'Es cierto que cada esfera sola pone 300 V allí. Pero están las dos, y cada una pone lo suyo en el mismo punto.' },
        { id: 'sonda', texto: 'Depende de la carga que tenga la sonda', error: 'PRU',
          siFuera: 'Es cierto que la energía de una carga depende de cuánta carga es. Pero el potencial es la energía por cada coulomb: lo ponen las esferas, no la sonda.' },
      ],
      dibujo: medioFig(2, 'V = ?'),
      revelar: medioFig(2, 'V = 600 V', true),
      coincide: 'Coincide: 300 V de cada esfera suman 600 V. El campo es cero y el potencial no.',
    },
    mira: {
      haz: ['Pon dos esferas', 'Cambia el signo de una', 'Pon una carga en P', 'Cámbialas por dos placas'],
      pieza: 'fis-electro',
      datos: { pasos: [
        potFig(-1, 6).datos,
        medioFig(2, 'V = 600 V', true).datos,
        medioFig(-2, 'V = 0 V', true).datos,
        medioFig(2, 'V = 600 V').datos,
        placasFig({ fuente: '200 V', cota: 'd = 4 cm' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El potencial de una carga puntual cae con la distancia, sin cuadrado, y no tiene dirección: a 6 cm vale lo mismo por cualquier lado.', ecuacion: [VV, ' = k · ', frac(QQ, rr), ' = 9 × 10⁹ · ', frac('2 × 10⁻⁹', '0,06'), ' = 300 V'] },
        { estado: { paso: 1 }, texto: 'Con dos esferas, los potenciales se suman como números. Los campos, en cambio, son flechas opuestas de 5 kN/C y se anulan.', ecuacion: [VV, ' = 300 + 300 = 600 V'] },
        { estado: { paso: 2 }, texto: 'Si la segunda esfera tuviera −2 nC, pasaría al revés: el potencial sería cero y el campo no, porque las dos flechas apuntarían hacia la negativa.', ecuacion: [VV, ' = 300 + (−300) = 0 V'] },
        { estado: { paso: 3 }, texto: 'Una carga puesta en P tiene energía potencial: su carga por el potencial. Si pasa de A a B, el campo hace un trabajo igual a la carga por la caída de potencial.', ecuacion: ['W = ', qq, ' · (', VA, ' − ', VB, ')'] },
        { estado: { paso: 4 }, texto: 'Entre dos placas paralelas, el campo es igual en todos los puntos: es un campo uniforme. Vale el voltaje entre la separación.', ecuacion: ['E = ', frac(DV, dd), ' = ', frac('200', '0,04'), ' = 5000 V/m'] },
      ],
    },
    regla: {
      texto: 'El potencial de un punto es la energía potencial por cada coulomb: un número con signo. Los de varias cargas se suman sin flechas. Cuando una carga pasa de un punto a otro, el campo hace un trabajo igual a la carga por la caída de potencial. Entre placas paralelas, el campo es el voltaje entre la separación.',
      ecuacion: [VV, ' = k · ', frac(QQ, rr), SEP, 'W = ', qq, ' · (', VA, ' − ', VB, ')', SEP, 'E = ', frac(DV, dd)],
      condicion: 'el potencial vale cero muy lejos de las cargas; la carga va con su signo y la distancia en metros; la última fórmula vale solo entre placas paralelas.',
      voz: 'El campo es una flecha; el potencial, un número.',
      dibujo: medioFig(2, 'V = 600 V', true),
    },
    mundo: {
      hecho: 'Una chispa de miles de voltios que casi no duele',
      parrafos: [
        'Al caminar con zapatillas sobre una alfombra en un día seco, tu cuerpo junta carga y puede quedar a varios miles de voltios respecto de una manija de metal, y al tocarla salta una chispa. Suena a mucho, pero un tomacorriente de 220 V es bastante más peligroso.',
        ['El voltaje es energía por cada coulomb, y en tu cuerpo hay muy poca carga: una millonésima de coulomb o menos. La energía de la chispa es, como mucho, esa carga por la caída de potencial (algo menos, porque el voltaje baja mientras sale la carga):',
          { linea: ['W = ', qq, ' · (', VA, ' − ', VB, ')'] },
          'Con tan poca carga, miles de voltios dan apenas milésimas de joule.'],
      ],
      pregunta: {
        texto: 'En una chispa pasan 2 × 10⁻⁷ C entre tu dedo y una manija, con 5000 V de diferencia. ¿Cuánta energía entrega, como mucho?',
        opciones: [
          { id: 'c', texto: '10⁻³ J', correcta: true },
          { id: 'voltios', texto: '5000 J', error: 'EL-VJ',
            siFuera: 'Es cierto que 5000 V es mucho voltaje. Pero un voltio es un joule por cada coulomb, y aquí pasa mucho menos de un coulomb.' },
          { id: 'divide', texto: '2,5 × 10¹⁰ J', error: 'EL-DIV',
            siFuera: 'Es cierto que hay que usar la carga y el voltaje. Pero se multiplican: dividir el voltaje entre la carga da un número enorme que no es una energía.' },
        ],
        porque: 'Como mucho, la carga por la diferencia de potencial: 2 × 10⁻⁷ por 5000 da 10⁻³ J, una milésima de joule.',
      },
      fuente: 'EOS/ESD Association, «Fundamentals of Electrostatic Discharge», parte 1: voltajes típicos al caminar sobre una alfombra.',
    },
    resuelve: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm + 900), q = casoPot(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un punto está a ${f(q.x)} cm de una carga de +${f(q.a)} nC y a ${f(q.y)} cm de otra de ${nC(q.b)}. ¿Cuánto vale el potencial en ese punto?`],
            datos: [D.pot, D.k, D.suma, D.nC, D.cm],
            pasos: [
              { tipo: 'pide', texto: ['Piden el potencial ', VV, ' del punto, en voltios.'] },
              { tipo: 'datos', texto: `+${f(q.a)} × 10⁻⁹ C a ${f(q.x / 100)} m, y −${f(-q.b)} × 10⁻⁹ C a ${f(q.y / 100)} m.` },
              { tipo: 'regla', texto: 'Cada carga pone su potencial, con su signo y con la distancia sin cuadrado; después se suman como números.', ecuacion: [VV, ' = k · ', frac(QQ, rr)] },
              { tipo: 'cuentas', texto: 'Uno por uno:', ecuacion: ['9 × 10⁹ · ', frac(`${f(q.a)} × 10⁻⁹`, f(q.x / 100)), ` = ${f(q.V1)} V`, SEP, '9 × 10⁹ · ', frac(`−${f(-q.b)} × 10⁻⁹`, f(q.y / 100)), ` = ${f(q.V2)} V`] },
              { tipo: 'sentido', texto: `Sumados dan ${f(q.bien)} V. ${q.bien > 0 ? 'Gana la carga positiva' : 'Gana la carga negativa'}: no hace falta saber hacia dónde apunta nada.` },
            ],
            respuesta: [VV, ' = ', pV(`${f(q.bien)} V`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Una carga de ${nC(q.q)} pasa de un punto A, a ${f(q.Va)} V, a un punto B, a ${f(q.Vb)} V. ¿Qué trabajo hace el campo sobre ella, en nanojoules?`],
            datos: [D.trabajo, D.nC, '1 nJ = 10⁻⁹ J'],
            pasos: [
              { tipo: 'pide', texto: 'Piden el trabajo W del campo, con su signo.' },
              { tipo: 'datos', texto: ['Carga: ', pq(nC(q.q)), '. Potenciales: ', pV(`${f(q.Va)} V`), ' en A y ', pV(`${f(q.Vb)} V`), ' en B.'] },
              { tipo: 'regla', texto: 'El trabajo del campo es la carga, con su signo, por el potencial de salida menos el de llegada.', ecuacion: ['W = ', qq, ' · (', VA, ' − ', VB, ')'] },
              { tipo: 'cuentas', texto: 'Con la carga en nanocoulombs, sale en nanojoules:', ecuacion: [`W = ${entre(q.q)} · (${f(q.Va)} − ${f(q.Vb)}) = `, neg(nJ(q.bien))] },
              { tipo: 'sentido', texto: q.bien > 0 ? 'Positivo: el campo la empuja en ese sentido, y la carga gana energía cinética.' : 'Negativo: el campo la frena; alguien más tiene que empujarla para que llegue.' },
            ],
            respuesta: ['W = ', neg(nJ(q.bien))],
          };
        }
        return {
          enunciado: [`Dos placas paralelas están a ${f(q.d)} cm y entre ellas hay ${f(q.dV)} V. ¿Cuánto vale el campo eléctrico entre las placas?`],
          dibujo: placasFig({ d: q.d, dmax: 6, fuente: `${f(q.dV)} V`, cota: `d = ${f(q.d)} cm` }),
          datos: [D.uniforme, D.cm],
          pasos: [
            { tipo: 'pide', texto: 'Piden el campo E entre las placas, en V/m.' },
            { tipo: 'datos', texto: ['Voltaje: ', pV(`${f(q.dV)} V`), '. Separación: ', pr(`${f(q.d / 100)} m`), '.'] },
            { tipo: 'regla', texto: 'Entre placas paralelas, el campo es uniforme: el voltaje entre la separación.', ecuacion: ['E = ', frac(DV, dd)] },
            { tipo: 'cuentas', texto: 'Con la separación en metros:', ecuacion: ['E = ', frac(f(q.dV), f(q.d / 100)), ' = ', neg(`${f(q.bien)} V/m`)] },
            { tipo: 'sentido', texto: 'Un voltio por metro es lo mismo que un newton por coulomb. El campo apunta de la placa positiva a la negativa.' },
          ],
          respuesta: ['E = ', neg(`${f(q.bien)} V/m`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm), q = casoPot((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un punto está a ${f(q.x)} cm de una carga de +${f(q.a)} nC y a ${f(q.y)} cm de otra de ${nC(q.b)}. ¿Cuánto vale el potencial en ese punto?`],
            datos: [D.pot, D.k, D.suma, D.nC, D.cm],
            opciones: opciones(q.bien, [
              { id: 'sin-signo', valor: q.err[0], error: 'EL-VSIGNO', siFuera: x => `Calcular el potencial de cada carga está bien, pero el de la negativa es negativo y resta. Sin su signo sale ${x}.` },
              { id: 'cuadrado', valor: q.err[1], error: 'EL-R2V', siFuera: x => `Sumar con signos está bien, pero en el potencial la distancia va sin cuadrado; el cuadrado es del campo. Con cuadrado sale ${x}.` },
              { id: 'una', valor: q.err[2], error: 'EL-UNA', siFuera: x => `El potencial de la primera carga está bien: ${x}. Pero la segunda también pone el suyo en ese punto.` },
            ], v => `${f(v)} V`),
            solucion: { texto: `La positiva pone ${f(q.V1)} V y la negativa, ${f(q.V2)} V:`, ecuacion: [VV, ` = ${f(q.V1)} + (${f(q.V2)}) = `, pV(`${f(q.bien)} V`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una carga de ${nC(q.q)} pasa de un punto A, a ${f(q.Va)} V, a un punto B, a ${f(q.Vb)} V. ¿Qué trabajo hace el campo sobre ella?`],
            datos: [D.trabajo, D.nC, '1 nJ = 10⁻⁹ J'],
            opciones: opciones(q.bien, [
              { id: 'signo', valor: q.err[0], error: 'ENE', siFuera: x => `Multiplicar la carga por la diferencia está bien, pero va el potencial de A menos el de B, y la carga con su signo. Con un signo cambiado sale ${x}.` },
              { id: 'suma', valor: q.err[1], error: 'EL-SUMA-V', siFuera: x => `Usar la carga con su signo está bien, pero cuenta la diferencia entre los potenciales, no su suma. Sumándolos sale ${x}.` },
              { id: 'solo-a', valor: q.err[2], error: 'EL-SOLO-A', siFuera: x => `Eso es la energía potencial en A: ${x}. Pero el trabajo es lo que cambia entre A y B: falta restar la de B.` },
            ], nJ),
            solucion: { texto: 'La carga por el potencial de A menos el de B:', ecuacion: [`W = ${entre(q.q)} · (${f(q.Va)} − ${f(q.Vb)}) = `, neg(nJ(q.bien))] },
          };
        }
        return {
          pregunta: [`Dos placas paralelas están a ${f(q.d)} cm y entre ellas hay ${f(q.dV)} V. ¿Cuánto vale el campo eléctrico entre las placas?`],
          dibujo: placasFig({ d: q.d, dmax: 6, fuente: `${f(q.dV)} V`, cota: `d = ${f(q.d)} cm` }),
          datos: [D.uniforme, D.cm],
          opciones: opciones(q.bien, [
            { id: 'cm', valor: q.err[0], error: 'EL-UNID', siFuera: x => `Dividir el voltaje entre la separación está bien, pero en metros: ${f(q.d)} cm son ${f(q.d / 100)} m. Con centímetros sale ${x}.` },
            { id: 'multiplica', valor: q.err[1], error: 'EL-MULT', siFuera: x => `Pasar a metros está bien, pero el voltaje se divide entre la separación. Multiplicando sale ${x}.` },
            { id: 'mm', valor: q.err[2], error: 'EL-PREFIJO', siFuera: x => `Dividir está bien, pero 1 cm es 0,01 m, no 0,001 m. Con 0,001 sale ${x}.` },
          ], v => `${f(v)} V/m`),
          solucion: { texto: 'El voltaje entre la separación en metros:', ecuacion: ['E = ', frac(f(q.dV), f(q.d / 100)), ' = ', neg(`${f(q.bien)} V/m`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: condensadores en serie y en paralelo. Dos condensadores y una pila de 12 V; se elige la conexión y C₁, y se
  // lee la carga de cada uno. Se reserva: en serie, el de menos capacidad tiene más voltaje (Predice; EL-CV, EL-REPARTO).
  // =====================================================================================================================
  const PILA = 12, C2J = 6;
  const cSerie = (a, b) => a * b / (a + b);
  const elC = (nombre, C, o = {}) => ({ tipo: 'C', rotulo: `${nombre} = ${f(C)} μF`, lectura: o.q || '', voltimetro: o.v || null, desde: o.desde });
  const circuito = (modo, a, b, o = {}) => {
    const ceq = modo === 'serie' ? cSerie(a, b) : a + b, Qs = ceq * (o.pila || PILA);
    const qa = modo === 'serie' ? Qs : a * (o.pila || PILA), qb = modo === 'serie' ? Qs : b * (o.pila || PILA);
    const e1 = elC('C₁', a, { q: o.q === false ? '' : `${f(qa, 1)} μC`, v: o.v ? (o.v === '?' ? '?' : `${f(qa / a, 1)} V`) : null, desde: o.desde });
    const e2 = elC('C₂', b, { q: o.q === false ? '' : `${f(qb, 1)} μC`, v: o.v ? (o.v === '?' ? '?' : `${f(qb / b, 1)} V`) : null, desde: o.desde });
    return CIR(modo === 'serie' ? { fuente: { rotulo: `${f(o.pila || PILA)} V` }, serie: [e1, e2] } : { fuente: { rotulo: `${f(o.pila || PILA)} V` }, ramas: [e1, e2] });
  };
  const mixto = (a, b, cc, pila) => CIR({ fuente: { rotulo: pila ? `${f(pila)} V` : 'fuente' }, serie: [elC('C₃', cc)], ramas: [elC('C₁', a), elC('C₂', b)] });

  // Ejemplos de la idea 5. Cuentas rehechas aparte: 5·12; 90/9; 4 + 6; 3·6/9; 40/8; 2·10 + 3·10; 3·24; 36/3; 9/3;
  // 120/12/2; 6·3/9; 6·30·(20/30)·(3/9)…; 40/2; 1/(1/2 − 1/6); 36·1/2. Letras de nivel 3: D, B, C, A, E.
  const EJEMPLOS_SERIE = [
    { nivel: 1, titulo: 'La carga de un condensador',
      enunciado: ['Un condensador de 5 μF se conecta a una pila de 12 V. ¿Cuánta carga guarda?'],
      datos: [D.cap, D.muF],
      solucion: [{ texto: 'De la capacidad se despeja la carga: capacidad por voltaje.', ecuacion: [QQ, ' = C · ', DV, ' = 5 · 12 = ', pq('60 μC')] }],
      respuesta: [QQ, ' = ', pq('60 μC')] },
    { nivel: 1, titulo: 'La capacidad',
      enunciado: ['Un condensador guarda 90 μC cuando entre sus placas hay 9 V. ¿Cuál es su capacidad?'],
      datos: [D.cap, D.muF],
      solucion: [{ texto: 'La carga entre el voltaje:', ecuacion: ['C = ', frac('90', '9'), ' = ', neg('10 μF')] }],
      respuesta: ['C = ', neg('10 μF')] },
    { nivel: 1, titulo: 'Dos en paralelo',
      enunciado: ['Un condensador de 4 μF y uno de 6 μF se conectan en paralelo. ¿Cuál es la capacidad equivalente?'],
      datos: [D.paralelo],
      solucion: [{ texto: 'En paralelo, las capacidades se suman:', ecuacion: [Ceq, ' = 4 + 6 = ', neg('10 μF')] }],
      respuesta: [Ceq, ' = ', neg('10 μF')] },
    { nivel: 1, titulo: 'Dos en serie',
      enunciado: ['Un condensador de 3 μF y uno de 6 μF se conectan en serie. ¿Cuál es la capacidad equivalente?'],
      datos: [D.serie],
      solucion: [{ texto: 'Se suman las inversas, y se invierte el resultado:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '3'), ' + ', frac('1', '6'), ' = ', frac('1', '2'), SEP, Ceq, ' = ', neg('2 μF')] }],
      respuesta: [Ceq, ' = ', neg('2 μF'), ', menos que el menor'] },
    { nivel: 1, titulo: 'El voltaje de un condensador',
      enunciado: ['Un condensador de 8 μF tiene una carga de 40 μC. ¿Qué voltaje hay entre sus placas?'],
      datos: [D.cap, D.muF],
      solucion: [{ texto: 'La carga entre la capacidad:', ecuacion: [DV, ' = ', frac('40', '8'), ' = ', pV('5 V')] }],
      respuesta: [DV, ' = ', pV('5 V')] },
    { nivel: 2, titulo: 'La carga total en paralelo',
      figura: circuito('paralelo', 2, 3, { pila: 10, q: false }),
      enunciado: ['Un condensador de 2 μF y uno de 3 μF se conectan en paralelo a una fuente de 10 V. ¿Cuánta carga guardan entre los dos?'],
      datos: [D.cap, D.paralelo, D.muF],
      solucion: [
        { texto: 'Los dos tienen los 10 V de la fuente:', ecuacion: ['2 · 10 = 20 μC', SEP, '3 · 10 = 30 μC'] },
        { texto: 'Las cargas se suman:', ecuacion: [QQ, ' = 20 + 30 = ', pq('50 μC')] },
      ],
      respuesta: [QQ, ' = ', pq('50 μC')] },
    { nivel: 2, titulo: 'La carga de una serie',
      figura: circuito('serie', 4, 12, { pila: 24, q: false }),
      enunciado: ['Un condensador de 4 μF y uno de 12 μF se conectan en serie a una fuente de 24 V. ¿Cuánta carga guarda cada uno?'],
      datos: [D.cap, D.serie, D.muF],
      solucion: [
        { texto: 'La capacidad equivalente:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '4'), ' + ', frac('1', '12'), ' = ', frac('1', '3'), SEP, Ceq, ' = 3 μF'] },
        { texto: 'La fuente entrega una sola carga, que es la de cada uno:', ecuacion: [QQ, ' = 3 · 24 = ', pq('72 μC')] },
      ],
      respuesta: [pq('72 μC'), ' cada uno'] },
    { nivel: 2, titulo: 'El voltaje de cada uno',
      enunciado: ['Un condensador de 3 μF y uno de 6 μF están en serie y cada uno guarda 36 μC. ¿Qué voltaje tiene el de 3 μF?'],
      datos: [D.cap, D.muF],
      solucion: [
        { texto: 'En serie tienen la misma carga, pero no el mismo voltaje.' },
        { texto: 'La carga entre la capacidad:', ecuacion: [DV, ' = ', frac('36', '3'), ' = ', pV('12 V')] },
      ],
      respuesta: [DV, ' = ', pV('12 V'), '; el de 6 μF tiene 6 V'] },
    { nivel: 2, titulo: 'Tres iguales en serie',
      enunciado: ['Tres condensadores de 9 μF se conectan en serie. ¿Cuál es la capacidad equivalente?'],
      datos: [D.serie3],
      solucion: [
        { texto: 'Tres inversas iguales:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '9'), ' + ', frac('1', '9'), ' + ', frac('1', '9'), ' = ', frac('3', '9')] },
        { texto: 'Se invierte:', ecuacion: [Ceq, ' = ', frac('9', '3'), ' = ', neg('3 μF')] },
      ],
      respuesta: [Ceq, ' = ', neg('3 μF')] },
    { nivel: 2, titulo: 'Cuántos hacen falta',
      enunciado: ['¿Cuántos condensadores de 2 μF hay que conectar en paralelo para guardar 120 μC con una pila de 12 V?'],
      datos: [D.cap, D.paralelo, D.muF],
      solucion: [
        { texto: 'La capacidad que hace falta:', ecuacion: ['C = ', frac('120', '12'), ' = 10 μF'] },
        { texto: 'En paralelo se suman: cada uno aporta 2 μF.', ecuacion: [frac('10', '2'), ' = ', neg('5 condensadores')] },
      ],
      respuesta: [neg('5 condensadores')] },
    { nivel: 3, titulo: 'Una asociación mixta',
      figura: mixto(2, 4, 3),
      enunciado: ['Dos condensadores, de 2 μF y 4 μF, están en paralelo entre sí. Ese grupo está en serie con uno de 3 μF. ¿Cuál es la capacidad equivalente?'],
      alternativas: ['9 μF', 'unos 0,92 μF', 'unos 4,33 μF', '2 μF', '4,5 μF'],
      datos: [D.serie, D.paralelo],
      solucion: [
        { texto: 'Primero, el grupo en paralelo: 2 + 4 = 6 μF.' },
        { texto: 'Después, ese grupo en serie con el de 3 μF:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '6'), ' + ', frac('1', '3'), ' = ', frac('1', '2'), SEP, Ceq, ' = ', neg('2 μF')] },
        { texto: '9 μF suma los tres; unos 0,92 μF pone los tres en serie; unos 4,33 μF hace la serie con 2 y 4 y le suma el de 3; 4,5 μF promedia 6 y 3.' },
      ],
      respuesta: [neg('D'), ', 2 μF'] },
    { nivel: 3, titulo: 'La carga de uno del grupo',
      figura: mixto(3, 6, 18, 30),
      enunciado: ['Dos condensadores, C₁ = 3 μF y C₂ = 6 μF, están en paralelo; el grupo está en serie con C₃ = 18 μF y con una fuente de 30 V. ¿Cuánta carga guarda C₁?'],
      alternativas: ['90 μC', '60 μC', '180 μC', '30 μC', '120 μC'],
      datos: [D.cap, D.serie, D.paralelo, D.muF],
      solucion: [
        { texto: 'El grupo vale 3 + 6 = 9 μF. En serie con 18 μF:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '9'), ' + ', frac('1', '18'), ' = ', frac('1', '6'), SEP, Ceq, ' = 6 μF'] },
        { texto: 'La fuente entrega 6 · 30 = 180 μC. El grupo tiene esa carga y 9 μF: su voltaje es 180 entre 9, 20 V.', ecuacion: [QQ, ' = 3 · 20 = ', pq('60 μC')] },
        { texto: '90 μC le pone a C₁ los 30 V enteros; 180 μC es la carga de todo el grupo; 30 μC usa los 10 V de C₃; 120 μC es la carga de C₂.' },
      ],
      respuesta: [neg('B'), ', ', pq('60 μC')] },
    { nivel: 3, titulo: 'En paralelo y después en serie',
      enunciado: ['Dos condensadores iguales, en paralelo con una pila, guardan 80 μC entre los dos. Se descargan y se conectan en serie con la misma pila. ¿Cuánta carga entrega ahora la pila?'],
      alternativas: ['40 μC', '160 μC', '20 μC', '80 μC', '10 μC'],
      datos: [D.cap, D.serie, D.paralelo],
      solucion: [
        { texto: 'En paralelo, la equivalente es el doble de una; en serie, la mitad de una. La capacidad baja a la cuarta parte, y la carga con ella.', ecuacion: [QQ, ' = ', frac('80', '4'), ' = ', pq('20 μC')] },
        { texto: '40 μC es lo que guardaba uno solo en paralelo; 160 μC duplica; 80 μC supone que la conexión no importa; 10 μC divide entre 8.' },
      ],
      respuesta: [neg('C'), ', ', pq('20 μC')] },
    { nivel: 3, titulo: 'La capacidad que falta',
      enunciado: ['Un condensador de capacidad desconocida, en serie con uno de 6 μF, da una capacidad equivalente de 2 μF. ¿Cuánto vale?'],
      alternativas: ['3 μF', '4 μF', '8 μF', '12 μF', '1,5 μF'],
      datos: [D.serie],
      solucion: [
        { texto: 'De la suma de inversas se despeja la que falta:', ecuacion: [frac('1', 'C'), ' = ', frac('1', '2'), ' − ', frac('1', '6'), ' = ', frac('1', '3'), SEP, 'C = ', neg('3 μF')] },
        { texto: '4 μF resta las capacidades; 8 μF las suma; 12 μF las multiplica; 1,5 μF hace la serie de 6 y 2.' },
      ],
      respuesta: [neg('A'), ', 3 μF'] },
    { nivel: 3, titulo: 'Tres en serie',
      enunciado: ['Tres condensadores, de 2 μF, 3 μF y 6 μF, están en serie con una fuente de 36 V. ¿Qué voltaje tiene el de 2 μF?'],
      alternativas: ['12 V', '6 V', 'unos 6,55 V', '36 V', '18 V'],
      datos: [D.cap, D.serie3, D.muF],
      solucion: [
        { texto: 'La capacidad equivalente:', ecuacion: [frac('1', Ceq), ' = ', frac('1', '2'), ' + ', frac('1', '3'), ' + ', frac('1', '6'), ' = 1', SEP, Ceq, ' = 1 μF'] },
        { texto: 'Cada uno guarda 1 · 36 = 36 μC. En el de 2 μF:', ecuacion: [DV, ' = ', frac('36', '2'), ' = ', pV('18 V')] },
        { texto: '12 V reparte los 36 V por igual; 6 V es el del condensador de 6 μF; unos 6,55 V reparte en proporción a la capacidad; 36 V le pone todo el voltaje, como en paralelo.' },
      ],
      respuesta: [neg('E'), ', ', pV('18 V')] },
  ];

  function casoSerie(tipo, r, resuelto) {
    if (tipo === 0) {
      const [a, b] = r.de(resuelto ? [[12, 24], [5, 20]] : [[4, 12], [6, 12], [10, 15], [20, 30], [6, 30]]);
      return { tipo, a, b, bien: cSerie(a, b), err: [a + b, 1 / a + 1 / b, (a + b) / 2] };
    }
    if (tipo === 1) {
      const [a, b, V] = r.de(resuelto ? [[5, 20, 40], [12, 36, 48]] : [[4, 12, 24], [6, 12, 18], [10, 15, 50], [20, 30, 60]]);
      return { tipo, a, b, V, Q: cSerie(a, b) * V, bien: V * b / (a + b), err: [V * a / (a + b), V / 2, V] };
    }
    const [a, b, cc] = r.de(resuelto ? [[3, 9, 4], [10, 20, 15]] : [[1, 2, 6], [4, 8, 6], [2, 10, 4], [5, 10, 30], [6, 6, 4], [2, 2, 12]]);
    return { tipo, a, b, c: cc, bien: cSerie(a + b, cc), err: [a + b + cc, 1 / (1 / a + 1 / b + 1 / cc), cSerie(a, b) + cc] };
  }
  const muF = v => `${f(v)} μF`;

  const seriePar = {
    id: 'serie-paralelo',
    titulo: 'Condensadores en serie y paralelo',
    pregunta: '¿Cómo se reparten la carga y el voltaje entre varios condensadores?',
    temas: ['Condensadores en serie y en paralelo'],
    pieza: 'fis-circuito',
    aprendizaje: 'Capacidad: carga por cada voltio; en serie, la misma carga y los voltajes se suman; en paralelo, el mismo voltaje y las cargas se suman.',
    actividad: 'Conectar dos condensadores a una pila, en serie o en paralelo, y leer sus cargas.',
    lee: {
      tarjetas: [
        { titulo: 'Qué es un condensador', texto: ['Un condensador son dos láminas de metal enfrentadas, con un aislante en medio. Al conectarlo a una pila, una lámina queda con carga positiva y la otra con la misma carga, negativa. Así guarda carga separada, lista para usarse.'],
          dibujo: FIG({ escena: 'lata', texto: '100 μF' }) },
        { titulo: 'La capacidad', texto: ['La capacidad, C, dice cuánta carga guarda el condensador por cada voltio que hay entre sus láminas. Se mide en faradios (F). Un faradio es enorme: se usa el microfaradio (μF), que guarda un microcoulomb por cada voltio.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Dos condensadores se conectan a una pila de 12 V. En serie van uno tras otro, en un solo camino; en paralelo, cada uno va en su propio camino. Mira la carga de cada uno.'] },
      ],
    },
    ejemplos: EJEMPLOS_SERIE,
    juega: {
      pieza: 'fis-circuito',
      consigna: 'Dos condensadores sin carga y una pila de 12 V. Tú eliges cómo se conectan y la capacidad del primero.',
      mision: {
        texto: 'En serie, haz que cada condensador guarde 24 μC.',
        logrado: val => val.m === 'serie' && val.c1 === 3,
        bien: 'Listo: 24 μC en cada uno. En serie guardan lo mismo, aunque sean distintos.',
        pista: 'Deja la conexión en serie y cambia la capacidad del primero.',
      },
      voz: 'Compara las dos cargas, primero en serie y después en paralelo.',
      leyenda: [
        { s: 'C₁, C₂', t: 'capacidad de cada condensador' },
        { s: 'μC', t: 'la carga que guarda cada uno, en microcoulombs' },
        { s: 'μF', t: 'microfaradio: un microcoulomb por cada voltio' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Conexión', opciones: [{ valor: 'serie', texto: 'En serie' }, { valor: 'paralelo', texto: 'En paralelo' }], inicio: 'serie' },
        { id: 'c1', etiqueta: 'Capacidad C₁', min: 2, max: 6, paso: 1, inicio: 2, unidad: 'μF', decimales: 0 },
      ],
      dibujo: val => circuito(val.m, val.c1, C2J),
      lectura: val => (val.m === 'serie' ? [`En serie: ${f(cSerie(val.c1, C2J) * PILA, 1)} μC en cada uno`] : [`En paralelo: ${f(val.c1 * PILA)} μC y ${f(C2J * PILA)} μC, los dos con 12 V`]),
      minimo: 3,
    },
    predice: {
      pregunta: 'Un condensador de 2 μF y uno de 6 μF están en serie con la pila de 12 V. Cada uno guarda 18 μC. ¿Cuál tiene más voltaje entre sus láminas?',
      datos: ['Capacidad: los microcoulombs que guarda por cada voltio', D.muF],
      opciones: [
        { id: 'c', texto: 'El de 2 μF, el de menos capacidad', correcta: true },
        { id: 'grande', texto: 'El de 6 μF, porque tiene más capacidad', error: 'EL-CV',
          siFuera: 'Es cierto que el de 6 μF puede guardar más. Pero los dos guardan los mismos 18 μC: al de más capacidad le basta con menos voltaje para guardarlos.' },
        { id: 'igual', texto: 'Los dos tienen 6 V', error: 'EL-REPARTO',
          siFuera: 'Es cierto que los dos voltajes suman los 12 V de la pila. Pero se reparten por igual solo si los condensadores son iguales, y estos no lo son.' },
        { id: 'todo', texto: 'Los dos tienen 12 V', error: 'EL-PARALELO',
          siFuera: 'Es cierto que la pila es de 12 V. Pero cada uno tendría los 12 V enteros solo en paralelo; en serie, los 12 V se reparten entre los dos.' },
      ],
      dibujo: circuito('serie', 2, 6, { v: '?' }),
      revelar: circuito('serie', 2, 6, { v: true }),
      coincide: 'Coincide: 9 V en el de 2 μF y 3 V en el de 6 μF. Con la misma carga, el de menos capacidad tiene más voltaje.',
    },
    mira: {
      haz: ['Mide cada voltaje', 'Júntalos en uno solo', 'Compara con el paralelo'],
      pieza: 'fis-circuito',
      datos: circuito('serie', 2, 6, { v: true, desde: 1 }).datos,
      pasos: [
        { estado: { corte: 0 }, texto: 'En serie, la lámina derecha de C₁ y la izquierda de C₂ están unidas por el cable del medio, y aisladas: lo que gana una lo pierde la otra. Por eso guardan la misma carga.' },
        { estado: { corte: 1 }, texto: 'El voltaje de cada uno es su carga entre su capacidad: 18 entre 2 y 18 entre 6. Los dos suman los 12 V de la pila.', ecuacion: ['9 V + 3 V = 12 V'] },
        { estado: { corte: 1 }, texto: 'Los dos juntos equivalen a un solo condensador que guarda 18 μC con 12 V. Sale de sumar las inversas.', ecuacion: [frac('1', Ceq), ' = ', frac('1', '2'), ' + ', frac('1', '6'), ' = ', frac('2', '3'), SEP, Ceq, ' = 1,5 μF'] },
        { estado: { corte: 1 }, texto: 'En paralelo es al revés: cada uno tiene los 12 V enteros y guarda su propia carga, 24 μC y 72 μC. Las cargas se suman, y las capacidades también.', ecuacion: [Ceq, ' = 2 + 6 = 8 μF'] },
      ],
    },
    regla: {
      texto: 'La capacidad de un condensador es la carga que guarda por cada voltio. En serie, todos guardan la misma carga y los voltajes se suman: se suman las inversas de las capacidades. En paralelo, todos tienen el mismo voltaje y las cargas se suman: se suman las capacidades.',
      ecuacion: ['C = ', frac(QQ, DV), SEP, frac('1', Ceq), ' = ', frac('1', C1), ' + ', frac('1', C2), SEP, Ceq, ' = ', C1, ' + ', C2],
      condicion: 'los condensadores empiezan sin carga y ya terminaron de cargarse; la primera suma es para la serie y la segunda, para el paralelo.',
      voz: 'En serie, la misma carga; en paralelo, el mismo voltaje.',
      dibujo: circuito('serie', 2, 6, { v: true }),
    },
    mundo: {
      hecho: 'La pantalla del celular siente tu dedo como una capacidad',
      parrafos: [
        'Debajo del vidrio de un celular hay una rejilla de líneas conductoras transparentes. Cada cruce de la rejilla es un condensador pequeñísimo, y un circuito mide su capacidad muchas veces por segundo. La pantalla no nota que la aprietas: nota que tocas.',
        ['Tu cuerpo conduce la electricidad: cuando acercas el dedo, este se lleva parte del campo entre las dos líneas del cruce, y la capacidad que mide el circuito baja:',
          { linea: ['C = ', frac(QQ, DV)] },
          'El celular ubica en qué cruces cambió y así sabe dónde está tu dedo. Por eso no responde a un lápiz de madera ni a un guante grueso.'],
      ],
      pregunta: {
        texto: 'Sin el dedo, un cruce de la pantalla guarda 3 × 10⁻¹² C con 3 V. Con el dedo encima, guarda 2,7 × 10⁻¹² C con los mismos 3 V. ¿Cuánto cambió su capacidad?',
        opciones: [
          { id: 'c', texto: 'Bajó de 10⁻¹² F a 9 × 10⁻¹³ F', correcta: true },
          { id: 'igual', texto: 'No cambió: el voltaje es el mismo', error: 'CAP',
            siFuera: 'Es cierto que el voltaje no cambió. Pero la capacidad es la carga por cada voltio, y con los mismos voltios ahora guarda menos carga.' },
          { id: 'producto', texto: 'Bajó de 9 × 10⁻¹² F a 8,1 × 10⁻¹² F', error: 'EL-MULT',
            siFuera: 'Es cierto que la capacidad baja. Pero es la carga entre el voltaje, no la carga por el voltaje.' },
        ],
        porque: 'La capacidad es la carga entre el voltaje: 3 × 10⁻¹² entre 3 da 10⁻¹² F, y 2,7 × 10⁻¹² entre 3 da 9 × 10⁻¹³ F.',
      },
      fuente: 'Patentes de pantallas de capacidad mutua: el dedo baja la capacidad del cruce, de 1 pF en una décima.',
    },
    resuelve: {
      pieza: 'fis-circuito',
      generar(sm) {
        const r = azar(sm + 900), q = casoSerie(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un condensador de ${f(q.a)} μF y uno de ${f(q.b)} μF se conectan en serie. ¿Cuál es la capacidad equivalente?`],
            datos: [D.serie, D.paralelo],
            pasos: [
              { tipo: 'pide', texto: ['Piden ', Ceq, ', la capacidad de un solo condensador que haga lo mismo que los dos.'] },
              { tipo: 'datos', texto: `${f(q.a)} μF y ${f(q.b)} μF, uno tras otro, en un solo camino.` },
              { tipo: 'regla', texto: 'En serie se suman las inversas de las capacidades.', ecuacion: [frac('1', Ceq), ' = ', frac('1', C1), ' + ', frac('1', C2)] },
              { tipo: 'cuentas', texto: 'Se suman las fracciones y se invierte:', ecuacion: [frac('1', Ceq), ' = ', frac('1', f(q.a)), ' + ', frac('1', f(q.b)), ' = ', frac(f(q.a + q.b), f(q.a * q.b)), SEP, Ceq, ' = ', neg(muF(q.bien))] },
              { tipo: 'sentido', texto: `Menos que el menor de los dos, ${f(Math.min(q.a, q.b))} μF: en serie, la capacidad siempre baja.` },
            ],
            respuesta: [Ceq, ' = ', neg(muF(q.bien))],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un condensador de ${f(q.a)} μF y uno de ${f(q.b)} μF están en serie con una fuente de ${f(q.V)} V. ¿Qué voltaje tiene el de ${f(q.a)} μF?`],
            dibujo: circuito('serie', q.a, q.b, { pila: q.V, q: false }),
            datos: [D.cap, D.serie, D.muF],
            pasos: [
              { tipo: 'pide', texto: ['Piden el voltaje ', DV, ` entre las láminas del condensador de ${f(q.a)} μF.`] },
              { tipo: 'datos', texto: `${f(q.a)} μF y ${f(q.b)} μF en serie; la fuente da ${f(q.V)} V entre los dos.` },
              { tipo: 'regla', texto: 'En serie, los dos guardan la misma carga: la que entrega la fuente al condensador equivalente.', ecuacion: [frac('1', Ceq), ' = ', frac('1', C1), ' + ', frac('1', C2), SEP, QQ, ' = ', Ceq, ' · ', DV] },
              { tipo: 'cuentas', texto: `La equivalente es ${muF(cSerie(q.a, q.b))}; la carga, ${f(cSerie(q.a, q.b))} · ${f(q.V)} = ${f(q.Q)} μC. En el de ${f(q.a)} μF:`, ecuacion: [DV, ' = ', frac(f(q.Q), f(q.a)), ' = ', pV(`${f(q.bien)} V`)] },
              { tipo: 'sentido', texto: `El otro tiene ${f(q.V - q.bien)} V: juntos suman los ${f(q.V)} V de la fuente. El de menos capacidad se lleva más voltaje.` },
            ],
            respuesta: [DV, ' = ', pV(`${f(q.bien)} V`)],
          };
        }
        return {
          enunciado: [`Dos condensadores, de ${f(q.a)} μF y ${f(q.b)} μF, están en paralelo entre sí. Ese grupo está en serie con uno de ${f(q.c)} μF. ¿Cuál es la capacidad equivalente?`],
          dibujo: mixto(q.a, q.b, q.c),
          datos: [D.serie, D.paralelo],
          pasos: [
            { tipo: 'pide', texto: ['Piden ', Ceq, ' de los tres condensadores juntos.'] },
            { tipo: 'datos', texto: `${f(q.a)} μF y ${f(q.b)} μF en paralelo; el grupo, en serie con ${f(q.c)} μF.` },
            { tipo: 'regla', texto: 'Se reduce por partes: primero el grupo en paralelo, donde las capacidades se suman; después la serie, donde se suman las inversas.', ecuacion: [Ceq, ' = ', C1, ' + ', C2] },
            { tipo: 'cuentas', texto: `El grupo vale ${f(q.a)} + ${f(q.b)} = ${f(q.a + q.b)} μF. En serie con ${f(q.c)} μF:`, ecuacion: [frac('1', Ceq), ' = ', frac('1', f(q.a + q.b)), ' + ', frac('1', f(q.c)), ' = ', frac(f(q.a + q.b + q.c), f((q.a + q.b) * q.c)), SEP, Ceq, ' = ', neg(muF(q.bien))] },
            { tipo: 'sentido', texto: `Menos que ${f(Math.min(q.a + q.b, q.c))} μF, el menor de los dos tramos en serie: tiene que ser así.` },
          ],
          respuesta: [Ceq, ' = ', neg(muF(q.bien))],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-circuito',
      generar(sm) {
        const r = azar(sm), q = casoSerie((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un condensador de ${f(q.a)} μF y uno de ${f(q.b)} μF se conectan en serie. ¿Cuál es la capacidad equivalente?`],
            datos: [D.serie, D.paralelo],
            opciones: opciones(q.bien, [
              { id: 'suma', valor: q.err[0], error: 'EL-PARALELO', siFuera: x => `Juntar las dos capacidades está bien, pero sumarlas es para el paralelo; en serie se suman las inversas. Sumando sale ${x}.` },
              { id: 'sin-invertir', valor: q.err[1], error: 'EL-INVERSA', siFuera: x => `Sumar las inversas está bien, pero esa suma es 1 entre la equivalente: falta invertir. Sin invertir sale ${x}.` },
              { id: 'promedio', valor: q.err[2], error: 'EL-PROM', siFuera: x => `Es cierto que la equivalente depende de las dos. Pero no es su promedio: en serie queda menor que la menor. El promedio da ${x}.` },
            ], muF),
            solucion: { texto: 'Se suman las inversas y se invierte:', ecuacion: [frac('1', Ceq), ' = ', frac('1', f(q.a)), ' + ', frac('1', f(q.b)), SEP, Ceq, ' = ', neg(muF(q.bien))] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un condensador de ${f(q.a)} μF y uno de ${f(q.b)} μF están en serie con una fuente de ${f(q.V)} V. ¿Qué voltaje tiene el de ${f(q.a)} μF?`],
            dibujo: circuito('serie', q.a, q.b, { pila: q.V, q: false }),
            datos: [D.cap, D.serie, D.muF],
            opciones: opciones(q.bien, [
              { id: 'otro', valor: q.err[0], error: 'EL-CV', siFuera: x => `La carga común está bien, pero ${x} es el voltaje del otro condensador: con la misma carga, el de menos capacidad tiene más voltaje.` },
              { id: 'mitad', valor: q.err[1], error: 'EL-REPARTO', siFuera: x => `Es cierto que los dos voltajes suman ${f(q.V)} V. Pero se reparten por igual, ${x} cada uno, solo si los condensadores son iguales.` },
              { id: 'todo', valor: q.err[2], error: 'EL-PARALELO', siFuera: x => `Es cierto que la fuente da ${x}. Pero cada condensador tendría todo ese voltaje solo en paralelo; en serie se reparte.` },
            ], v => `${f(v)} V`),
            solucion: { texto: `La equivalente es ${muF(cSerie(q.a, q.b))} y la carga de cada uno, ${f(q.Q)} μC:`, ecuacion: [DV, ' = ', frac(f(q.Q), f(q.a)), ' = ', pV(`${f(q.bien)} V`)] },
          };
        }
        return {
          pregunta: [`Dos condensadores, de ${f(q.a)} μF y ${f(q.b)} μF, están en paralelo entre sí. Ese grupo está en serie con uno de ${f(q.c)} μF. ¿Cuál es la capacidad equivalente?`],
          dibujo: mixto(q.a, q.b, q.c),
          datos: [D.serie, D.paralelo],
          opciones: opciones(q.bien, [
            { id: 'suma', valor: q.err[0], error: 'EL-PARALELO', siFuera: x => `Sumar el grupo en paralelo está bien, pero el tercero está en serie con el grupo: ahí se suman las inversas. Sumando los tres sale ${x}.` },
            { id: 'todo-serie', valor: q.err[1], error: 'SER', siFuera: x => `Usar las inversas está bien para la serie, pero los dos primeros están en paralelo: esos se suman. Con los tres en serie sale ${x}.` },
            { id: 'al-reves', valor: q.err[2], error: 'SER', siFuera: x => `Reducir por partes está bien, pero al revés: los dos primeros están en paralelo y el tercero en serie. Cambiados sale ${x}.` },
          ], muF),
          solucion: { texto: `El grupo vale ${f(q.a + q.b)} μF; en serie con ${f(q.c)} μF:`, ecuacion: [Ceq, ' = ', frac(`${f(q.a + q.b)} · ${f(q.c)}`, `${f(q.a + q.b)} + ${f(q.c)}`), ' = ', neg(muF(q.bien))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: energía de un condensador. Dos placas paralelas conectadas a una fuente: se elige el voltaje y la separación;
  // la capacidad es 100 pF con 1 mm (placas de unos 113 cm²). Se reserva: aislado, al separar las placas la carga se
  // queda y el voltaje sube (Predice; FIJ, EL-INV y AIS, hipótesis).
  // =====================================================================================================================
  const Cpl = d => 100 / d;                       // pF, con d en mm
  const Qpl = (d, V) => Cpl(d) * V / 1000;        // nC
  const Upl = (d, V) => 0.5 * Cpl(d) * V * V / 1000;   // nJ
  const planoFig = (d, V, o = {}) => FIG({ escena: 'placas', casos: [{ d, dmax: 5, lineas: 4, fuente: `${f(V)} V`, izq: `+${f(Qpl(d, V), 2)} nC`, der: `−${f(Qpl(d, V), 2)} nC`, cota: `d = ${f(d)} mm`, abajo: o.abajo || `C = ${f(Cpl(d), 1)} pF` }] });
  const aislado = (V2, o = {}) => FIG({ escena: 'placas', casos: [
    { d: 1, dmax: 2, titulo: 'antes', arriba: 'ΔV = 20 V', fuente: null, izq: '+2 nC', der: '−2 nC', cota: '1 mm', abajo: o.a || 'desconectado' },
    { d: 2, dmax: 2, titulo: 'después', arriba: `ΔV = ${V2}`, fuente: null, izq: '+2 nC', der: '−2 nC', cota: '2 mm', abajo: o.b || 'desconectado' }] });

  // Ejemplos de la idea 6. Cuentas rehechas aparte: 0,5·4·100; 0,5·60·12; 8,85e-12·0,02/1e-3; 50·4; 60·3; 900/10;
  // 2·0,9/300²; √(2·0,5/1e-4); 8,85e-12·2e-3/8,85e-12; 0,5·5·400; 30·3; 0,5·12·400; 80/2; √(2·3600/8);
  // 0,5·1e-10·2500. Letras de nivel 3: C, E, A, D, B.
  const EJEMPLOS_ENERGIA = [
    { nivel: 1, titulo: 'Con la capacidad y el voltaje',
      enunciado: ['Un condensador de 4 μF está cargado a 10 V. ¿Cuánta energía guarda?'],
      datos: [D.uC, D.muF],
      solucion: [{ texto: 'La mitad de la capacidad por el voltaje al cuadrado; con μF sale en μJ:', ecuacion: ['U = ', MEDIO, ' · 4 · 10² = ', neg('200 μJ')] }],
      respuesta: ['U = ', neg('200 μJ')] },
    { nivel: 1, titulo: 'Con la carga y el voltaje',
      enunciado: ['Un condensador tiene 60 μC de carga y 12 V entre sus placas. ¿Cuánta energía guarda?'],
      datos: [D.uQ, D.muC],
      solucion: [{ texto: 'La mitad de la carga por el voltaje:', ecuacion: ['U = ', MEDIO, ' · 60 · 12 = ', neg('360 μJ')] }],
      respuesta: ['U = ', neg('360 μJ')] },
    { nivel: 1, titulo: 'La capacidad de dos placas',
      enunciado: ['Dos placas paralelas de 0,02 m² cada una están a 1 mm, con aire en medio. ¿Cuál es su capacidad?'],
      datos: [D.plano, D.eps, D.mm],
      solucion: [{ texto: 'Con el área en m² y la separación en metros:', ecuacion: ['C = 8,85 × 10⁻¹² · ', frac('0,02', '0,001'), ' = ', neg('1,77 × 10⁻¹⁰ F')] }],
      respuesta: ['C = ', neg('1,77 × 10⁻¹⁰ F'), ', que son 177 pF'] },
    { nivel: 1, titulo: 'Al doble de voltaje',
      enunciado: ['Un condensador guarda 50 μJ cuando está a 6 V. ¿Cuánta energía guarda a 12 V?'],
      datos: [D.uC],
      solucion: [{ texto: 'El voltaje va al cuadrado: al doble de voltaje, cuatro veces la energía.', ecuacion: ['U = 50 · 2² = ', neg('200 μJ')] }],
      respuesta: ['U = ', neg('200 μJ')] },
    { nivel: 1, titulo: 'Placas más juntas',
      enunciado: ['Dos placas paralelas a 3 mm tienen una capacidad de 60 pF. ¿Cuánto vale si se acercan a 1 mm?'],
      datos: [D.plano],
      solucion: [{ texto: 'La separación va abajo: a la tercera parte de separación, el triple de capacidad.', ecuacion: ['C = 60 · 3 = ', neg('180 pF')] }],
      respuesta: ['C = ', neg('180 pF')] },
    { nivel: 2, titulo: 'Con la carga y la capacidad',
      enunciado: ['Un condensador de 5 μF tiene 30 μC de carga. ¿Cuánta energía guarda?'],
      datos: [D.uQC, D.muF],
      solucion: [
        { texto: 'La carga al cuadrado: 30² = 900.' },
        { texto: 'Entre el doble de la capacidad:', ecuacion: ['U = ', frac('900', '2 · 5'), ' = ', neg('90 μJ')] },
      ],
      respuesta: ['U = ', neg('90 μJ')] },
    { nivel: 2, titulo: 'El flash de una cámara',
      enunciado: ['El condensador del flash de una cámara guarda 0,9 J cuando está a 300 V. ¿Cuál es su capacidad?'],
      datos: [D.uC, D.muF],
      solucion: [
        { texto: 'Se despeja la capacidad:', ecuacion: ['C = ', frac('2 · U', cuad(DV)), ' = ', frac('2 · 0,9', '300²')] },
        { texto: 'Queda 1,8 entre 90 000:', ecuacion: ['C = 2 × 10⁻⁵ F = ', neg('20 μF')] },
      ],
      respuesta: ['C = ', neg('20 μF')] },
    { nivel: 2, titulo: 'El voltaje para una energía',
      enunciado: ['¿A qué voltaje hay que cargar un condensador de 100 μF para que guarde 0,5 J?'],
      datos: [D.uC, D.muF],
      solucion: [
        { texto: 'Se despeja el voltaje al cuadrado:', ecuacion: [cuad(DV), ' = ', frac('2 · 0,5', '10⁻⁴'), ' = 10⁴ V²'] },
        { texto: 'Se saca la raíz cuadrada:', ecuacion: [DV, ' = ', pV('100 V')] },
      ],
      respuesta: [DV, ' = ', pV('100 V')] },
    { nivel: 2, titulo: 'El área de las placas',
      enunciado: ['Un condensador de placas paralelas con aire tiene 8,85 pF y sus placas están a 2 mm. ¿Qué área tiene cada placa?'],
      datos: [D.plano, D.eps, D.pF, D.mm],
      solucion: [
        { texto: 'Se despeja el área:', ecuacion: ['A = ', frac(['C · ', dd], 'ε₀'), ' = ', frac('8,85 × 10⁻¹² · 0,002', '8,85 × 10⁻¹²')] },
        { texto: 'Los 8,85 × 10⁻¹² se van:', ecuacion: ['A = ', neg('0,002 m²')] },
      ],
      respuesta: ['A = ', neg('0,002 m²'), ', que son 20 cm²'] },
    { nivel: 2, titulo: 'Dos en paralelo',
      enunciado: ['Un condensador de 2 μF y uno de 3 μF están en paralelo con una fuente de 20 V. ¿Cuánta energía guardan entre los dos?'],
      datos: [D.uC, D.paralelo, D.muF],
      solucion: [
        { texto: 'Juntos equivalen a uno de 2 + 3 = 5 μF, a 20 V.' },
        { texto: 'Su energía:', ecuacion: ['U = ', MEDIO, ' · 5 · 20² = ', neg('1000 μJ')] },
      ],
      respuesta: ['U = ', neg('1000 μJ'), ', un milijoule'] },
    { nivel: 3, titulo: 'Aislado, se separan las placas',
      enunciado: ['Un condensador de placas paralelas guarda 30 μJ. Se desconecta de la fuente y después sus placas se separan al triple de distancia. ¿Cuánta energía guarda ahora?'],
      alternativas: ['10 μJ', '30 μJ', '90 μJ', '270 μJ', 'unos 3,33 μJ'],
      datos: [D.plano, D.uQC, D.conectado],
      solucion: [
        { texto: 'Aislado, la carga no cambia. La capacidad baja a la tercera parte, y está abajo en la fórmula de la energía con la carga: la energía se triplica.', ecuacion: ['U = 30 · 3 = ', neg('90 μJ')] },
        { texto: '10 μJ es lo que pasaría conectado a la fuente; 30 μJ supone que nada cambia; 270 μJ multiplica por 3²; unos 3,33 μJ divide entre 3².' },
      ],
      respuesta: [neg('C'), ', 90 μJ'] },
    { nivel: 3, titulo: 'Conectado, se acercan las placas',
      enunciado: ['Un condensador de placas paralelas de 6 μF sigue conectado a una fuente de 20 V. Sus placas se acercan a la mitad de distancia. ¿Cuánta energía guarda ahora?'],
      alternativas: ['600 μJ', '1200 μJ', '4800 μJ', '300 μJ', '2400 μJ'],
      datos: [D.plano, D.uC, D.conectado, D.muF],
      solucion: [
        { texto: 'Conectado, el voltaje sigue en 20 V. A la mitad de separación, la capacidad se duplica: 12 μF.', ecuacion: ['U = ', MEDIO, ' · 12 · 20² = ', neg('2400 μJ')] },
        { texto: '1200 μJ es la energía de antes; 600 μJ es lo que pasaría aislado; 4800 μJ multiplica por 4; 300 μJ divide entre 4.' },
      ],
      respuesta: [neg('E'), ', 2400 μJ'] },
    { nivel: 3, titulo: 'Uno solo o dos en serie',
      enunciado: ['Un condensador conectado a una fuente guarda 80 μJ. Se reemplaza por dos condensadores iguales a él, en serie, con la misma fuente. ¿Cuánta energía guardan entre los dos?'],
      alternativas: ['40 μJ', '160 μJ', '80 μJ', '20 μJ', '320 μJ'],
      datos: [D.uC, D.serie],
      solucion: [
        { texto: 'Dos iguales en serie equivalen a uno de la mitad de capacidad, con el mismo voltaje de la fuente: la mitad de energía.', ecuacion: ['U = ', frac('80', '2'), ' = ', neg('40 μJ')] },
        { texto: '160 μJ es lo que guardarían en paralelo; 80 μJ supone que nada cambia; 20 μJ es lo que guarda cada uno de los dos; 320 μJ multiplica por 4.' },
      ],
      respuesta: [neg('A'), ', 40 μJ'] },
    { nivel: 3, titulo: 'La misma energía con otro condensador',
      enunciado: ['Un condensador de 2 μF está cargado a 60 V. ¿A qué voltaje guarda la misma energía un condensador de 8 μF?'],
      alternativas: ['15 V', '240 V', '120 V', '30 V', 'unos 42,4 V'],
      datos: [D.uC, D.muF],
      solucion: [
        { texto: 'La energía del primero:', ecuacion: ['U = ', MEDIO, ' · 2 · 60² = 3600 μJ'] },
        { texto: 'En el segundo, se despeja el voltaje:', ecuacion: [cuad(DV), ' = ', frac('2 · 3600', '8'), ' = 900', SEP, DV, ' = ', pV('30 V')] },
        { texto: '15 V divide entre 4, sin la raíz; 240 V multiplica por 4; 120 V multiplica por 2; unos 42,4 V divide entre la raíz de 2.' },
      ],
      respuesta: [neg('D'), ', ', pV('30 V')] },
    { nivel: 3, titulo: 'De las placas a la energía',
      figura: FIG({ escena: 'placas', casos: [{ d: 1, dmax: 2, lineas: 4, fuente: '50 V', cota: 'd = 0,885 mm', abajo: 'A = 0,01 m²' }] }),
      enunciado: ['Dos placas paralelas de 0,01 m² están a 0,885 mm, con aire en medio, conectadas a una fuente de 50 V. ¿Cuánta energía guardan?'],
      alternativas: ['250 nJ', '125 nJ', '2,5 nJ', '0,125 nJ', '5 nJ'],
      datos: [D.plano, D.eps, D.uC, D.mm, '1 nJ = 10⁻⁹ J'],
      solucion: [
        { texto: 'La capacidad:', ecuacion: ['C = 8,85 × 10⁻¹² · ', frac('0,01', '8,85 × 10⁻⁴'), ' = 10⁻¹⁰ F'] },
        { texto: 'La energía:', ecuacion: ['U = ', MEDIO, ' · 10⁻¹⁰ · 50² = 1,25 × 10⁻⁷ J = ', neg('125 nJ')] },
        { texto: '250 nJ olvida el un medio; 2,5 nJ no eleva el voltaje al cuadrado; 0,125 nJ deja la separación en milímetros; 5 nJ es el número de la carga, 5 nC, no la energía.' },
      ],
      respuesta: [neg('B'), ', 125 nJ'] },
  ];

  function casoEnergia(tipo, r, resuelto) {
    if (tipo === 0) return elegir(() => {
      const C = r.de(resuelto ? [3, 12] : [2, 4, 5, 6, 8, 10]), V = r.de(resuelto ? [8, 40] : [6, 10, 12, 20, 30]);
      const bien = 0.5 * C * V * V, err = [C * V * V, 0.5 * C * V, C * V];
      return !(C === 4 && V === 10) && lejos(bien, v => `${f(v)} μJ`, ...err) && { tipo, C, V, bien, err };
    });
    if (tipo === 1) {
      const [A, d] = r.de(resuelto ? [[300, 1], [100, 0.5]] : [[100, 1], [200, 1], [400, 2], [200, 0.5], [100, 2], [400, 1]]);
      return { tipo, A, d, bien: 8.85e-12 * A * 1e-4 / (d * 1e-3) };
    }
    return elegir(() => {
      const U0 = r.de(resuelto ? [50, 120] : [20, 40, 60, 90]), k = r.de([2, 3, 0.5]), ais = r() < 0.5;
      const bien = ais ? U0 * k : U0 / k, err = [ais ? U0 / k : U0 * k, U0, ais ? U0 * k * k : U0 / (k * k)];
      return exacto(bien, 1) && exacto(err[2], 2) && { tipo, U0, k, ais, bien, err, dice: k === 2 ? 'al doble' : k === 3 ? 'al triple' : 'a la mitad' };
    });
  }

  const energia = {
    id: 'energia-condensador',
    titulo: 'Energía de un condensador',
    pregunta: '¿Cuánta energía guarda un condensador y de qué depende?',
    temas: ['Energía de un condensador'],
    pieza: 'fis-electro',
    aprendizaje: 'Un condensador plano tiene más capacidad con más área y menos separación, y guarda energía; conectado se mantiene el voltaje y aislado, la carga.',
    actividad: 'Separar dos placas conectadas a una fuente y leer su capacidad, su carga y su energía.',
    lee: {
      tarjetas: [
        { titulo: 'Dos placas paralelas', texto: ['El condensador más simple son dos placas de metal paralelas, con aire en medio: es el condensador plano. Su capacidad depende de su forma: del área de las placas y de la separación entre ellas, ', dd, '.'],
          dibujo: planoFig(2, 10) },
        { titulo: 'Energía guardada', texto: ['Cargar un condensador cuesta trabajo: hay que llevar carga de una placa a la otra, contra el campo que se va formando. Ese trabajo queda guardado como energía, U, en joules. El flash de una cámara la suelta de golpe.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Las placas siguen conectadas a la fuente todo el tiempo. Cambia la separación y el voltaje de la fuente, y mira tres números: la capacidad, la carga de las placas y la energía. Aquí las unidades son muy chicas: picofaradios y nanojoules.'] },
      ],
    },
    ejemplos: EJEMPLOS_ENERGIA,
    juega: {
      pieza: 'fis-electro',
      consigna: 'Dos placas de metal paralelas, siempre conectadas a una fuente. Tú eliges el voltaje y la separación.',
      mision: {
        texto: 'Con la fuente en 20 V, haz que el condensador guarde 10 nJ.',
        logrado: val => val.V === 20 && val.d === 2,
        bien: 'Listo: 10 nJ con 20 V y 2 mm. Al separar, bajan capacidad y energía.',
        pista: 'Pon 20 V y separa las placas de a poco: la energía baja.',
      },
      voz: 'Separa las placas sin tocar el voltaje y mira qué baja.',
      leyenda: [
        { s: dd, t: 'separación entre las placas' },
        { s: 'C', t: 'capacidad, en picofaradios (pF)' },
        { s: QQ, t: 'carga de cada placa, en nanocoulombs' },
        { s: 'U', t: 'energía guardada, en nanojoules (nJ)' },
      ],
      controles: [
        { id: 'V', etiqueta: 'Voltaje de la fuente', color: 'c-f', min: 10, max: 30, paso: 10, inicio: 10, unidad: 'V', decimales: 0 },
        { id: 'd', etiqueta: 'Separación, d', color: 'c-i', min: 1, max: 5, paso: 1, inicio: 1, unidad: 'mm', decimales: 0 },
      ],
      dibujo: val => planoFig(val.d, val.V),
      lectura: val => [`C = ${f(Cpl(val.d), 1)} pF, `, QQ, ` = ${f(Qpl(val.d, val.V), 2)} nC y U = ${f(Upl(val.d, val.V), 2)} nJ`],
      minimo: 3,
    },
    predice: {
      pregunta: 'El condensador se cargó con 20 V y 1 mm entre las placas. Lo desconectas de la fuente y recién entonces separas las placas a 2 mm. ¿Qué pasa con el voltaje entre ellas?',
      datos: ['Desconectadas y sin fugas, las placas no tienen por dónde perder su carga', 'A 2 mm, la capacidad es la mitad que a 1 mm'],
      opciones: [
        { id: 'c', texto: 'Sube a 40 V', correcta: true },
        { id: 'fijo', texto: 'Sigue en 20 V', error: 'FIJ',
          siFuera: 'Es cierto que en el juego el voltaje no cambiaba al separar. Pero ahí la fuente seguía conectada y lo mantenía; sin fuente, lo que se mantiene es la carga.' },
        { id: 'baja', texto: 'Baja a 10 V', error: 'EL-INV',
          siFuera: 'Es cierto que la capacidad baja a la mitad. Pero la carga es la misma, y con menos capacidad hace falta más voltaje para tenerla, no menos.' },
        { id: 'cero', texto: 'Cae a 0 V: sin fuente se descarga', error: 'AIS',
          siFuera: 'Es cierto que ya no hay fuente. Pero la carga no tiene por dónde irse: desconectar un condensador lo deja cargado, no lo descarga.' },
      ],
      dibujo: aislado('?'),
      revelar: aislado('40 V'),
      coincide: 'Coincide: la carga se queda en 2 nC, la capacidad baja a la mitad y el voltaje sube al doble, 40 V.',
    },
    mira: {
      haz: ['Calcula la capacidad', 'Calcula el voltaje', 'Calcula la energía', 'Conéctalo a la fuente'],
      pieza: 'fis-electro',
      datos: { pasos: [
        aislado('?').datos,
        aislado('?', { a: 'C = 100 pF', b: 'C = 50 pF' }).datos,
        aislado('40 V', { a: 'C = 100 pF', b: 'C = 50 pF' }).datos,
        aislado('40 V', { a: 'U = 20 nJ', b: 'U = 40 nJ' }).datos,
        planoFig(2, 20, { abajo: 'U = 10 nJ' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Desconectado, el condensador está aislado: la carga de cada placa no puede irse. Sigue habiendo 2 nC en una y −2 nC en la otra.' },
        { estado: { paso: 1 }, texto: 'La capacidad de un condensador plano crece con el área y baja con la separación; ε₀, la permitividad del vacío, vale 8,85 × 10⁻¹² F/m. Al doble de separación, la mitad de capacidad.', ecuacion: ['C = ε₀ · ', frac('A', dd)] },
        { estado: { paso: 2 }, texto: 'El voltaje es la carga entre la capacidad. Con la misma carga y la mitad de capacidad, sube al doble. En nanocoulombs y nanofaradios:', ecuacion: [DV, ' = ', frac(QQ, 'C'), ' = ', frac('2', '0,05'), ' = 40 V'] },
        { estado: { paso: 3 }, texto: 'La energía es la mitad de la carga por el voltaje: pasó de 20 nJ a 40 nJ. La diferencia la puso quien separó las placas, que se atraen.', ecuacion: ['U = ', MEDIO, ' · ', QQ, ' · ', DV, ' = ', MEDIO, ' · 2 · 40 = 40 nJ'] },
        { estado: { paso: 4 }, texto: 'Conectado a la fuente pasa otra cosa, la del juego: el voltaje se queda en 20 V, la carga baja a la mitad y la energía también.', ecuacion: ['U = ', MEDIO, ' · 1 · 20 = 10 nJ'] },
      ],
    },
    regla: {
      texto: 'Un condensador plano tiene más capacidad con más área A de placa y con menos separación; ε₀ es una constante, la permitividad del vacío. Cargado, guarda energía: la mitad de su carga por su voltaje. Si cambia mientras sigue conectado a la fuente, se mantiene el voltaje; si cambia estando aislado, se mantiene la carga.',
      ecuacion: ['C = ε₀ · ', frac('A', dd), SEP, 'U = ', MEDIO, ' · ', QQ, ' · ', DV, ' = ', MEDIO, ' · C · ', cuad(DV)],
      condicion: 'entre las placas hay aire o vacío y están muy cerca comparadas con su tamaño; antes de comparar, se sabe si el condensador sigue conectado o está aislado.',
      voz: 'Primero pregunta: ¿sigue conectado o está aislado?',
      dibujo: aislado('40 V', { a: 'U = 20 nJ', b: 'U = 40 nJ' }),
    },
    mundo: {
      hecho: 'El desfibrilador guarda su descarga en un condensador',
      parrafos: [
        'Un desfibrilador devuelve su ritmo a un corazón que late en desorden. Para eso entrega en unas milésimas de segundo una descarga de hasta 360 joules. Una batería no puede soltar tanta energía tan rápido: por eso el aparato primero carga un condensador, durante unos segundos, y después lo descarga de golpe.',
        ['La energía que guarda depende de su capacidad y, sobre todo, del voltaje, que va al cuadrado:',
          { linea: ['U = ', MEDIO, ' · C · ', cuad(DV)] },
          'Por eso estos aparatos trabajan con miles de voltios y con condensadores de apenas unas centenas de microfaradios.'],
      ],
      pregunta: {
        texto: 'El condensador de un desfibrilador tiene 1,8 × 10⁻⁴ F. ¿Cuánta energía guarda cargado a 2000 V?',
        opciones: [
          { id: 'c', texto: '360 J', correcta: true },
          { id: 'sin-medio', texto: '720 J', error: 'EL-SIN-MEDIO',
            siFuera: 'Es cierto que va la capacidad por el voltaje al cuadrado. Pero falta el un medio: la energía es la mitad de ese producto.' },
          { id: 'sin-cuadrado', texto: '0,18 J', error: 'EL-SIN-CUAD',
            siFuera: 'Es cierto que va el un medio y la capacidad. Pero el voltaje va al cuadrado: 2000² son 4 millones, no 2000.' },
        ],
        porque: 'La mitad de la capacidad por el voltaje al cuadrado: la mitad de 1,8 × 10⁻⁴ por 4 × 10⁶ da 360 J.',
      },
      fuente: 'American Heart Association, guías de reanimación: descargas de 120 a 360 J; la capacidad y el voltaje de la pregunta son de ejemplo.',
    },
    resuelve: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm + 900), q = casoEnergia(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un condensador de ${f(q.C)} μF está cargado a ${f(q.V)} V. ¿Cuánta energía guarda, en microjoules?`],
            datos: [D.uC, D.muF],
            pasos: [
              { tipo: 'pide', texto: 'Piden la energía U, en μJ.' },
              { tipo: 'datos', texto: ['Capacidad: ', `${f(q.C)} μF`, '. Voltaje entre las placas: ', pV(`${f(q.V)} V`), '.'] },
              { tipo: 'regla', texto: 'La energía de un condensador: la mitad de la capacidad por el voltaje al cuadrado.', ecuacion: ['U = ', MEDIO, ' · C · ', cuad(DV)] },
              { tipo: 'cuentas', texto: 'Con la capacidad en microfaradios, sale en microjoules:', ecuacion: ['U = ', MEDIO, ` · ${f(q.C)} · ${f(q.V)}² = `, neg(`${f(q.bien)} μJ`)] },
              { tipo: 'sentido', texto: 'Millonésimas de joule: muy poco. Para guardar joules enteros hacen falta cientos de voltios o capacidades grandes.' },
            ],
            respuesta: ['U = ', neg(`${f(q.bien)} μJ`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Dos placas paralelas de ${f(q.A)} cm² cada una están a ${f(q.d)} mm, con aire en medio. ¿Cuál es su capacidad?`],
            datos: [D.plano, D.eps, D.cm2, D.mm],
            pasos: [
              { tipo: 'pide', texto: 'Piden la capacidad C, en faradios.' },
              { tipo: 'datos', texto: ['Área: ', `${sci(q.A * 1e-4)} m²`, '. Separación: ', pr(`${sci(q.d * 1e-3)} m`), '.'] },
              { tipo: 'regla', texto: 'La capacidad de un condensador plano: crece con el área y baja con la separación.', ecuacion: ['C = ε₀ · ', frac('A', dd)] },
              { tipo: 'cuentas', texto: 'Con el área en m² y la separación en metros:', ecuacion: ['C = 8,85 × 10⁻¹² · ', frac(sci(q.A * 1e-4), sci(q.d * 1e-3)), ' = ', neg(`${sci(q.bien, 3)} F`)] },
              { tipo: 'sentido', texto: 'Unos cientos de billonésimas de faradio: dos placas con aire guardan muy poco. Por eso los condensadores llevan láminas enormes enrolladas.' },
            ],
            respuesta: ['C = ', neg(`${sci(q.bien, 3)} F`)],
          };
        }
        return {
          enunciado: [`Un condensador de placas paralelas guarda ${f(q.U0)} μJ. ${q.ais ? 'Se desconecta de la fuente y después' : 'Sin desconectarlo de la fuente,'} la separación de sus placas pasa ${q.dice}. ¿Cuánta energía guarda ahora?`],
          datos: q.ais ? [D.plano, D.uQC, D.conectado] : [D.plano, D.uC, D.conectado],
          pasos: [
            { tipo: 'pide', texto: 'Piden la energía U después del cambio.' },
            { tipo: 'datos', texto: `Antes, ${f(q.U0)} μJ. La separación pasa ${q.dice}. El condensador ${q.ais ? 'está aislado' : 'sigue conectado'}.` },
            { tipo: 'regla', texto: q.ais ? 'Aislado, la carga no cambia: conviene la energía escrita con la carga, donde la capacidad va abajo.' : 'Conectado, el voltaje no cambia: conviene la energía escrita con el voltaje, donde la capacidad va arriba.',
              ecuacion: q.ais ? ['U = ', frac(cuad(QQ), '2 · C')] : ['U = ', MEDIO, ' · C · ', cuad(DV)] },
            { tipo: 'cuentas', texto: `La capacidad se ${q.k > 1 ? `divide entre ${f(q.k)}` : 'duplica'}, porque la separación va abajo. La energía:`, ecuacion: [`U = ${f(q.U0)} ${(q.ais ? q.k > 1 : q.k < 1) ? '·' : '÷'} ${f(q.k > 1 ? q.k : 1 / q.k)} = `, neg(`${f(q.bien)} μJ`)] },
            { tipo: 'sentido', texto: q.ais ? (q.bien > q.U0 ? 'Sube: separar placas que se atraen cuesta trabajo, y ese trabajo queda guardado.' : 'Baja: las placas se atraen y, al acercarse, entregan parte de su energía.') : (q.bien > q.U0 ? 'Sube: la fuente le pasó más carga al condensador.' : 'Baja: parte de la carga volvió a la fuente.') },
          ],
          respuesta: ['U = ', neg(`${f(q.bien)} μJ`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-electro',
      generar(sm) {
        const r = azar(sm), q = casoEnergia((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un condensador de ${f(q.C)} μF está cargado a ${f(q.V)} V. ¿Cuánta energía guarda?`],
            datos: [D.uC, D.muF],
            opciones: opciones(q.bien, [
              { id: 'sin-medio', valor: q.err[0], error: 'EL-SIN-MEDIO', siFuera: x => `Elevar el voltaje al cuadrado está bien, pero falta el un medio. Sin él sale ${x}.` },
              { id: 'sin-cuadrado', valor: q.err[1], error: 'EL-SIN-CUAD', siFuera: x => `El un medio está bien, pero el voltaje va al cuadrado. Sin elevarlo sale ${x}.` },
              { id: 'carga', valor: q.err[2], error: 'EL-QU', siFuera: x => `Multiplicar la capacidad por el voltaje da la carga, en microcoulombs, no la energía. Esa cuenta da ${x}.` },
            ], v => `${f(v)} μJ`),
            solucion: { texto: 'La mitad de la capacidad por el voltaje al cuadrado:', ecuacion: ['U = ', MEDIO, ` · ${f(q.C)} · ${f(q.V)}² = `, neg(`${f(q.bien)} μJ`)] },
          };
        }
        if (q.tipo === 1) {
          const t = `${sci(q.bien, 3)} F`;
          return {
            pregunta: [`Dos placas paralelas de ${f(q.A)} cm² cada una están a ${f(q.d)} mm, con aire en medio. ¿Cuál es su capacidad?`],
            datos: [D.plano, D.eps, D.cm2, D.mm],
            opciones: opciones(0, [
              { id: 'mm', texto: `${sci(q.bien / 1000, 3)} F`, error: 'EL-UNID', siFuera: x => `La fórmula está bien, pero la separación va en metros: ${f(q.d)} mm son ${sci(q.d * 1e-3)} m. Con milímetros sale ${x}.` },
              { id: 'cm2', texto: `${sci(q.bien * 1e4, 3)} F`, error: 'EL-UNID', siFuera: x => `La fórmula está bien, pero el área va en metros cuadrados: ${f(q.A)} cm² son ${sci(q.A * 1e-4)} m². Con cm² sale ${x}.` },
              { id: 'producto', texto: `${sci(8.85e-12 * q.A * 1e-4 * q.d * 1e-3, 3)} F`, error: 'EL-MULT', siFuera: x => `Pasar a metros está bien, pero la separación divide: más juntas, más capacidad. Multiplicando sale ${x}.` },
            ], () => t),
            solucion: { texto: 'Con el área en m² y la separación en metros:', ecuacion: ['C = 8,85 × 10⁻¹² · ', frac(sci(q.A * 1e-4), sci(q.d * 1e-3)), ' = ', neg(t)] },
          };
        }
        return {
          pregunta: [`Un condensador de placas paralelas guarda ${f(q.U0)} μJ. ${q.ais ? 'Se desconecta de la fuente y después' : 'Sin desconectarlo de la fuente,'} la separación de sus placas pasa ${q.dice}. ¿Cuánta energía guarda ahora?`],
          datos: q.ais ? [D.plano, D.uQC, D.conectado] : [D.plano, D.uC, D.conectado],
          opciones: opciones(q.bien, [
            { id: 'otro-caso', valor: q.err[0], error: q.ais ? 'FIJ' : 'EL-CON', siFuera: x => `Ver que la capacidad cambia está bien. Pero ${x} es lo que pasaría ${q.ais ? 'conectado a la fuente; aislado se mantiene la carga, no el voltaje' : 'aislado; conectado se mantiene el voltaje, no la carga'}.` },
            { id: 'igual', valor: q.err[1], error: 'EL-NADA', siFuera: x => `Es cierto que nadie tocó ${q.ais ? 'la carga' : 'el voltaje'}. Pero la capacidad cambió con la separación, y la energía con ella: no se queda en ${x}.` },
            { id: 'cuadrado', valor: q.err[2], error: 'EL-CUAD', siFuera: x => `El sentido del cambio está bien, pero la capacidad cambia con la separación, no con su cuadrado. Con el cuadrado sale ${x}.` },
          ], v => `${f(v)} μJ`),
          solucion: { texto: q.ais ? 'Aislado, la carga se queda y la capacidad va abajo en la energía:' : 'Conectado, el voltaje se queda y la capacidad va arriba en la energía:', ecuacion: [`U = ${f(q.U0)} ${(q.ais ? q.k > 1 : q.k < 1) ? '·' : '÷'} ${f(q.k > 1 ? q.k : 1 / q.k)} = `, neg(`${f(q.bien)} μJ`)] },
        };
      },
    },
  };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  const guardado = (val, gs, claves) => gs.some(g => claves.every(cl => g[cl] === val[cl]));
  // Dos cargas con signo: lo que el juego de la idea 2 no deja probar (cargas distintas y de signo contrario).
  const fLab = val => Fmu(val.q1, val.q2, val.r);
  const mesaCoulomb = {
    id: 'coulomb-libre', titulo: 'Dos cargas cualesquiera', pieza: 'fis-electro',
    consigna: 'Elige las dos cargas, también de signo distinto, y la distancia. Compara las dos flechas.',
    controles: [
      { id: 'q1', etiqueta: 'Primera carga', color: 'c-o', opciones: [-4, -2, 2, 4].map(v => ({ valor: v, texto: nC(v) })), inicio: -2 },
      { id: 'q2', etiqueta: 'Segunda carga', color: 'c-o', min: 2, max: 8, paso: 2, inicio: 4, unidad: 'nC', decimales: 0 },
      { id: 'r', etiqueta: 'Distancia, r', color: 'c-i', min: 4, max: 12, paso: 1, inicio: 6, unidad: 'cm', decimales: 0 },
    ],
    dibujo: val => parFig(val.q1, val.q2, val.r, { F: true, unTexto: true }),
    lectura: val => [FF, ` = ${f(Math.abs(fLab(val)), 1)} μN sobre cada una: se ${fLab(val) < 0 ? 'atraen' : 'repelen'}`],
    invitaciones: [
      { texto: 'Haz que se atraigan con 80 μN.',
        logrado: val => Math.abs(fLab(val) + 80) < 1e-9,
        bien: 'Signos contrarios y 80 μN sobre cada una. ¿Hay otra manera de lograrlo?' },
      { texto: 'Guarda dos casos con cargas distintas, la misma distancia y la misma fuerza.',
        logrado: (val, gs) => guardado(val, gs, ['q1', 'q2', 'r']) && gs.some(g => g.r === val.r && (g.q1 !== val.q1 || g.q2 !== val.q2) && Math.abs(fLab(g) - fLab(val)) < 1e-9),
        bien: 'Cuenta el producto de las cargas, no cada una por separado.' },
    ],
  };
  // Placas con la fuente conectada, en un rango más amplio que el juego de la idea 6.
  const mesaPlacas = {
    id: 'placas-libre', titulo: 'Placas a tu medida', pieza: 'fis-electro',
    consigna: 'Cambia el voltaje de la fuente y la separación de las placas. Mira la carga y la energía.',
    controles: [
      { id: 'V', etiqueta: 'Voltaje de la fuente', color: 'c-f', min: 10, max: 50, paso: 10, inicio: 30, unidad: 'V', decimales: 0 },
      { id: 'd', etiqueta: 'Separación, d', color: 'c-i', min: 1, max: 5, paso: 1, inicio: 2, unidad: 'mm', decimales: 0 },
    ],
    dibujo: val => planoFig(val.d, val.V),
    lectura: val => [QQ, ` = ${f(Qpl(val.d, val.V), 2)} nC y U = ${f(Upl(val.d, val.V), 2)} nJ`],
    invitaciones: [
      { texto: 'Haz que las placas guarden 2 nC con la mayor separación que puedas.',
        logrado: val => Math.abs(Qpl(val.d, val.V) - 2) < 1e-9 && val.d === 2,
        bien: '2 mm con 40 V: más lejos haría falta más voltaje del que da la fuente.' },
      { texto: 'Guarda dos casos con la misma carga y distinta energía.',
        logrado: (val, gs) => guardado(val, gs, ['V', 'd']) && gs.some(g => Math.abs(Qpl(g.d, g.V) - Qpl(val.d, val.V)) < 1e-9 && Math.abs(Upl(g.d, g.V) - Upl(val.d, val.V)) > 1e-9),
        bien: 'Con la misma carga, guarda más energía el que tiene más voltaje.' },
    ],
  };
  // ---------- Mesa 3D «Cargas en el espacio» (Mesa 4, 17 dic 2026; docs/3d.md §3, §6 y §7) ----------
  // Cinco montajes del banco de electrostática, en la pieza fis-cargas-3d. Todo número sale de MotorElectrostatica
  // (plantillas/electrostatica/motor.js, con sus casos): las líneas de campo (lineasCampo3d), la fuerza neta
  // (fuerzaSobre3d), el campo en la sonda (campo3d), las placas (placas) y los péndulos (esferasColgadas). La mesa usa
  // nC y cm, como la unidad, y se los pasa al motor en µC y m. t corre solo: la sonda recorre una línea de campo; entre
  // las placas, la gotita va de la positiva a la negativa (en cámara lenta); en los péndulos, la carga llega de a poco (del 30 % al total).
  const CASOS3D = [{ valor: 'iguales', texto: 'Dos cargas iguales' }, { valor: 'dipolo', texto: 'Dos cargas opuestas' },
    { valor: 'triangulo', texto: 'Tres cargas en triángulo' }, { valor: 'placas', texto: 'Placas paralelas' }, { valor: 'pendulos', texto: 'Péndulos' }];
  const PISO3 = -8, LADO_PL = 9, DV_PL = 600, L_PEN = 10, M_PEN = 5e-5, ALTO_PEN = 9, T3 = 4;
  const aMotor = cs => cs.map(x => ({ q: x.q * 1e-3, x: x.p[0] / 100, y: x.p[1] / 100, z: x.p[2] / 100 }));
  const cargasDe = val => {
    const q = val.q, r = val.r;
    if (val.caso === 'iguales') return [{ q, p: [-r / 2, 0, 0] }, { q, p: [r / 2, 0, 0] }];
    if (val.caso === 'dipolo') return [{ q, p: [-r / 2, 0, 0] }, { q: -q, p: [r / 2, 0, 0] }];
    const h = r * Math.sqrt(3) / 6;                                            // el centro del triángulo, en el origen
    return [{ q, p: [-r / 2, h, 0] }, { q: -q, p: [r / 2, h, 0] }, { q, p: [0, -2 * h, 0] }];
  };
  const cache3d = new Map();
  // Líneas de campo y línea de la sonda (no dependen de t): una vez por caso, carga y distancia.
  const campo3dDe = val => {
    const clave = [val.caso, val.q, val.r].join('|');
    let x = cache3d.get(clave);
    if (x) return x;
    if (cache3d.size > 300) cache3d.clear();
    const M = motorElectro(), cs = cargasDe(val), cm = aMotor(cs);
    const op = { porCarga: val.caso === 'triangulo' ? 9 : 12, paso: 0.004, caja: 0.08, maxPasos: 50 };
    const lineas = M.lineasCampo3d(cm, op).map(l => l.puntos.map(p => p.map(v => v * 100)));
    // La sonda sale de la primera carga hacia arriba y en diagonal, y sigue su línea de campo.
    const ini = [cm[0].x, cm[0].y, cm[0].z], u = val.caso === 'iguales' ? [-0.5, 0, 0.866] : [0.5, 0, 0.866];
    const ls = M.lineaCampo3d(cm, ini.map((v, k) => v + u[k] * 0.012), { paso: 0.002, caja: 0.1, maxPasos: 120 });
    const pts = ls.puntos.map(p => p.map(v => v * 100)), acum = [0];
    for (let k = 1; k < pts.length; k++) acum.push(acum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]));
    const F = val.caso === 'triangulo' ? M.fuerzaSobre3d(cm, 2) : M.fuerzaSobre3d(cm, 0);
    x = { cs, cm, lineas, sonda: { pts, acum, fin: ls.fin }, F };
    cache3d.set(clave, x);
    return x;
  };
  // Dónde está la sonda en t: recorre su línea a rapidez pareja, sin tocar las cargas.
  const sondaEn = (s, t) => {
    const total = s.acum[s.acum.length - 1], meta = total * (0.06 + (s.fin === 'carga' ? 0.6 : 0.86) * (t / T3));
    let k = 1; while (k < s.acum.length - 1 && s.acum[k] < meta) k++;
    const a = s.pts[k - 1], b = s.pts[k], w = (meta - s.acum[k - 1]) / Math.max(1e-9, s.acum[k] - s.acum[k - 1]);
    return a.map((v, i) => v + (b[i] - v) * w);
  };
  const Esonda = val => { const x = campo3dDe(val), p = sondaEn(x.sonda, val.t); return { p, E: motorElectro().campo3d(x.cm, p.map(v => v / 100)) }; };
  const Fpar = val => Math.abs(Fmu(val.q, val.q, val.r));                       // μN, lo mismo que el motor (prueba)
  const Fneta3 = val => campo3dDe(val).F.modulo * 1e6;                         // μN
  const placas3 = val => motorElectro().placas(DV_PL, val.r / 100, val.q * 1e-3);
  const qPen = val => Math.round(val.q * (0.3 + 0.7 * Math.min(1, val.t / 2.5)) * 1e6) / 1e6;   // la carga que ya llegó (nC): del 30 % al total
  const cachePen = new Map();
  const pendulo = q => {
    const k = String(q);
    if (!cachePen.has(k)) { if (cachePen.size > 500) cachePen.clear(); cachePen.set(k, q > 0 ? motorElectro().esferasColgadas(q * 1e-3, q * 1e-3, M_PEN, M_PEN, L_PEN / 100) : { r: 0, F: 0, theta1: 0 }); }
    return cachePen.get(k);
  };
  const rPen = q => pendulo(q).r * 100;                                        // cm
  // Largo de una flecha de fuerza en cm: crece con F (raíz, para que quepa todo el rango) y nunca es cero.
  const largoF = F => 1.2 + 3.2 * Math.sqrt(Math.min(1, F / 640));
  const largoE = E => 0.9 + 2.6 * Math.sqrt(Math.min(1, E / 150));
  const nCtxt = q => `${q < 0 ? '−' : '+'}${f(Math.abs(q), q % 1 ? 1 : 0)} nC`;
  const suma = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const ESC3 = { iguales: 0.24, dipolo: 0.24, triangulo: 0.22, placas: 0.23, pendulos: 0.24 };
  const VISTA3 = { iguales: { giro: 14, inclinacion: 14 }, dipolo: { giro: 14, inclinacion: 14 }, triangulo: { giro: 8, inclinacion: 38 },
    placas: { giro: 6, inclinacion: 22 }, pendulos: { giro: 10, inclinacion: 8 } };
  const DIST3 = { iguales: 7.6, dipolo: 7.6, triangulo: 7.8, placas: 7.4, pendulos: 7.4 };
  const escenaCargas = val => {
    const base = { caso: val.caso, escala: ESC3[val.caso], vista: VISTA3[val.caso], distancia: DIST3[val.caso], piso: val.caso === 'placas' ? -6.5 : PISO3 };
    const nombre = CASOS3D.find(x => x.valor === val.caso).texto.toLowerCase();
    if (val.caso === 'placas') {
      const d = val.r, P = placas3(val), x0 = -d / 2 + 0.7, x1 = d / 2 - 0.7, s = Math.pow(val.t / T3, 2), gx = x0 + (x1 - x0) * s;
      const g = [gx, 0, 0], lF = largoF(P.F * 1e6);
      const lineas = [];
      for (const y of [-3.5, 0, 3.5]) for (const z of [-3.5, 0, 3.5]) lineas.push([[-d / 2, y, z], [0, y, z], [d / 2, y, z]]);
      return Object.assign(base, {
        lineas,
        placas: [{ x: -d / 2, signo: 1, lado: LADO_PL, z: 0 }, { x: d / 2, signo: -1, lado: LADO_PL, z: 0 }],
        fuente: { en: [0, -8, -6.5], rotulo: `ΔV = ${DV_PL} V`, cables: [[[-1, -8, -4.5], [-d / 2 - 1, -5, -5.5], [-d / 2, -1, -LADO_PL / 2 - 0.2]], [[1, -8, -4.5], [d / 2 + 1, -5, -5.5], [d / 2, -1, -LADO_PL / 2 - 0.2]]] },
        esferas: [{ en: g, radio: 0.55, carga: val.q / 8, signo: 1, tipo: 'tecnopor', rotulo: nCtxt(val.q), rotuloEn: suma(g, [0, -LADO_PL / 2 - 1, 1.6]), dice: `Gotita con ${nCtxt(val.q)}.` }],
        flechas: [{ de: suma(g, [1, 0, 0], 0.6), a: suma(g, [1, 0, 0], 0.6 + lF), color: 'c-h', rotulo: `F = ${f(P.F * 1e6, 1)} μN`, grosor: 1.2, rotuloEn: suma(g, [0.6 + lF / 2, -LADO_PL / 2 - 1, -1.2]) }],
        tramos: [{ de: [-d / 2, 0, LADO_PL / 2 + 1], a: [d / 2, 0, LADO_PL / 2 + 1], color: 'c-i', rotulo: `d = ${d} cm`, rotuloEn: [0, 0, LADO_PL / 2 + 3.4] }],
        rotulos: [{ en: [-d / 2 - 1.6, 0, LADO_PL / 2 + 1.4], texto: '+Q', color: 'c-o' }, { en: [d / 2 + 1.6, 0, LADO_PL / 2 + 1.4], texto: '−Q', color: 'c-o' }],
        alt: `Placas paralelas a ${d} cm con ${DV_PL} V: el campo vale ${f(P.E / 1000, 1)} kN/C en todo el espacio entre ellas. Una gotita de ${nCtxt(val.q)} siente ${f(P.F * 1e6, 1)} μN hacia la placa negativa, esté donde esté.`,
      });
    }
    if (val.caso === 'pendulos') {
      const q = qPen(val), pe = pendulo(q), r = pe.r * 100, z0 = ALTO_PEN, zb = z0 - Math.sqrt(L_PEN * L_PEN - (r / 2) * (r / 2));
      const A = [-r / 2, 0, zb], B = [r / 2, 0, zb], F = pe.F * 1e6, mg = M_PEN * 10 * 1e6, k = 6 / mg;   // 6 cm por cada m · g
      return Object.assign(base, {
        soporte: { base: [-7, 0], alto: z0, brazo: 0 },
        hilos: [{ de: [0, 0, z0], a: A }, { de: [0, 0, z0], a: B }],
        esferas: [{ en: A, radio: 0.5, carga: q / 8, signo: 1, tipo: 'tecnopor', rotulo: nCtxt(q), rotuloEn: suma(A, [-3, 0, 1.6]), dice: 'Bolita de tecnopor colgada de un hilo de seda.' },
          { en: B, radio: 0.5, carga: q / 8, signo: 1, tipo: 'tecnopor', rotulo: nCtxt(q), rotuloEn: suma(B, [3, 0, 1.6]), dice: 'Bolita de tecnopor colgada de un hilo de seda.' }],
        flechas: [{ de: suma(B, [1, 0, 0], 0.8), a: suma(B, [1, 0, 0], 0.8 + Math.max(0.05, F * k)), color: 'c-h', rotulo: `F = ${f(F, 0)} μN`, grosor: 1.2, rotuloEn: suma(B, [3.6, 0, -1.2]) },
          { de: suma(A, [-1, 0, 0], 0.8), a: suma(A, [-1, 0, 0], 0.8 + Math.max(0.05, F * k)), color: 'c-h', grosor: 1.2 },
          { de: suma(B, [0, 0, -1], 0.8), a: suma(B, [0, 0, -1], 0.8 + mg * k), color: 'tinta', rotulo: 'm · g' }],
        tramos: [{ de: suma(A, [0, 0, -1], 2.2), a: suma(B, [0, 0, -1], 2.2), color: 'c-i', rotulo: `r = ${f(r, 1)} cm` }],
        alt: `Dos bolitas de tecnopor de 0,05 g cuelgan de hilos de ${L_PEN} cm. Cada una tiene ${nCtxt(q)}: se repelen con ${f(F, 0)} μN y se separan ${f(r, 1)} cm, donde la fuerza, el peso y el hilo se equilibran.`,
      });
    }
    // Iguales, dipolo y triángulo: esferas de metal sobre varillas, sus líneas de campo y la sonda.
    const x = campo3dDe(val), { p, E } = Esonda(val), Ek = E.modulo / 1000, uE = unit([E.x, E.y, E.z]);
    // Rótulos hacia afuera del centro de las cargas, para que no se pisen con cargas juntas.
    const cen = x.cs.reduce((acc, c) => suma(acc, c.p, 1 / x.cs.length), [0, 0, 0]);
    const afuera = (pt, k, dz) => { const u = unit([pt[0] - cen[0], pt[1] - cen[1], 0]); return [pt[0] + u[0] * k, pt[1] + u[1] * k, pt[2] + dz]; };
    const esferas = x.cs.map(c => ({ en: c.p, radio: 1, carga: Math.abs(c.q) / 8, signo: Math.sign(c.q), tipo: 'metal', soporte: true, rotulo: nCtxt(c.q),
      rotuloEn: val.caso === 'triangulo' ? (c.p[1] < 0 ? suma(c.p, [-3.4, -0.6, 0.6]) : afuera(c.p, 3, 0.8)) : afuera(c.p, 2.4, -1.8),
      dice: c.q > 0 ? `Esfera de metal con ${nCtxt(c.q)}: le faltan electrones.` : `Esfera de metal con ${nCtxt(c.q)}: le sobran electrones.` }));
    const flechas = [];
    if (val.caso === 'triangulo') {
      const c3 = x.cs[2].p, Fn = Fneta3(val), l = largoF(Fn);
      for (const pa of x.F.partes) { const u = unit([pa.x, pa.y, pa.z]); flechas.push({ de: suma(c3, u, 1.2), a: suma(c3, u, 1.2 + l), color: 'c-h', grosor: 0.7 }); }
      const un = unit([x.F.x, x.F.y, x.F.z]);
      flechas.push({ de: suma(c3, un, 1.2), a: suma(c3, un, 1.2 + l), color: 'c-h', rotulo: `F neta = ${f(Fn, 1)} μN`, grosor: 1.4, rotuloEn: suma(c3, [1.2 + l + 1.4, -1.2, 0.6]) });
    } else {
      const F = Fpar(val), l = largoF(F), s = val.caso === 'iguales' ? 1 : -1;
      flechas.push({ de: suma(x.cs[0].p, [-s, 0, 0], 1.2), a: suma(x.cs[0].p, [-s, 0, 0], 1.2 + l), color: 'c-h', rotulo: `F = ${f(F, 1)} μN`, grosor: 1.2, rotuloEn: afuera(x.cs[0].p, 1.6, 2.8) },
        { de: suma(x.cs[1].p, [s, 0, 0], 1.2), a: suma(x.cs[1].p, [s, 0, 0], 1.2 + l), color: 'c-h', rotulo: `F = ${f(F, 1)} μN`, grosor: 1.2, rotuloEn: afuera(x.cs[1].p, 1.6, 2.8) });
    }
    flechas.push({ de: p, a: suma(p, uE, largoE(Ek)), color: 'tinta', rotulo: 'E' });
    const tramos = val.caso === 'triangulo' ? [{ de: [-val.r / 2, x.cs[0].p[1] + 1.6, 0], a: [val.r / 2, x.cs[0].p[1] + 1.6, 0], color: 'c-i', rotulo: `r = ${val.r} cm`, rotuloEn: [0, x.cs[0].p[1] + 3.4, 0] }]
      : [{ de: [-val.r / 2, 0, -3], a: [val.r / 2, 0, -3], color: 'c-i', rotulo: `r = ${val.r} cm`, rotuloEn: [0, 0, -4.4] }];
    const quien = val.caso === 'iguales' ? 'se repelen' : val.caso === 'dipolo' ? 'se atraen' : 'empujan a la de adelante';
    return Object.assign(base, {
      esferas, lineas: x.lineas, flechas, tramos, sonda: { en: p },
      alt: `${nombre[0].toUpperCase()}${nombre.slice(1)} a ${val.r} cm, con ${val.q} nC cada una: ${quien} con ${f(val.caso === 'triangulo' ? Fneta3(val) : Fpar(val), 1)} μN${val.caso === 'triangulo' ? ' de fuerza neta' : ''}. Las líneas de campo salen de las positivas; la sonda sigue una y siente ${f(Ek, 1)} kN/C.`,
    });
  };
  const lecturaCargas = val => {
    if (val.caso === 'placas') { const P = placas3(val); return ['E = ', `${f(P.E / 1000, 1)} kN/C · `, FF, ` = ${f(P.F * 1e6, 1)} μN en todo punto`]; }
    if (val.caso === 'pendulos') { const q = qPen(val), pe = pendulo(q); return [qq, ` = ${f(q, 1)} nC · `, rr, ` = ${f(pe.r * 100, 1)} cm · `, FF, ` = ${f(pe.F * 1e6, 0)} μN`]; }
    const Ek = Esonda(val).E.modulo / 1000;
    if (val.caso === 'triangulo') return [FF, ` neta = ${f(Fneta3(val), 1)} μN · sonda: E = ${f(Ek, 1)} kN/C`];
    return [FF, ` = ${f(Fpar(val), 1)} μN, se ${val.caso === 'iguales' ? 'repelen' : 'atraen'} · sonda: E = ${f(Ek, 1)} kN/C`];
  };
  const INI3 = { caso: 'iguales', q: 4, r: 8, t: 0 };
  const mesaCargas3d = {
    id: 'cargas-espacio', titulo: 'Cargas en el espacio', pieza: 'fis-cargas-3d',
    consigna: 'Elige un montaje: se mueve solo, en cámara lenta. La sonda blanca sigue una línea de campo. Cambia la carga y la distancia.',
    controles: [
      { id: 'caso', etiqueta: 'Montaje', opciones: CASOS3D, inicio: 'iguales' },
      { id: 'q', etiqueta: 'Carga, q', color: 'c-o', min: 2, max: 8, paso: 2, inicio: 4, unidad: 'nC', decimales: 0 },
      { id: 'r', etiqueta: 'Distancia, r (o d)', color: 'c-i', min: 3, max: 12, paso: 1, inicio: 8, unidad: 'cm', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: T3, paso: 0.1, inicio: 0, unidad: 's', decimales: 1, auto: { velocidad: 0.5, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: escenaCargas(val) }),
    lectura: val => lecturaCargas(val),
    invitaciones: [
      { texto: 'Con dos cargas iguales, logra que se repelan con 40 μN.',
        logrado: val => val.caso === 'iguales' && Math.abs(Fpar(val) - 40) < 1e-9,
        bien: 'Con 4 nC a 6 cm, o 2 nC a 3 cm: importa q / r.',
        pista: 'Si duplicas la carga, duplica también la distancia.',
        testigo: [Object.assign({}, INI3, { r: 6 })] },
      { texto: 'Guarda las dos iguales y las dos opuestas con la misma q y r.',
        logrado: (val, gs) => (val.caso === 'iguales' || val.caso === 'dipolo') && guardado(val, gs, ['caso', 'q', 'r'])
          && gs.some(g => g.caso !== val.caso && (g.caso === 'iguales' || g.caso === 'dipolo') && g.q === val.q && g.r === val.r),
        bien: 'La misma fuerza, en sentido contrario; las líneas cambian de forma.',
        testigo: [INI3, Object.assign({}, INI3, { caso: 'dipolo' })] },
      { texto: 'En el triángulo, logra 90 μN de fuerza neta sobre la carga de adelante.',
        logrado: val => val.caso === 'triangulo' && Math.abs(Fneta3(val) - 90) < 1e-6,
        bien: 'Las dos partes valen 90 μN y forman 120°: la neta vale lo mismo.',
        pista: 'Cada parte es 90 · q² / r²: busca q igual a r.',
        testigo: [Object.assign({}, INI3, { caso: 'triangulo', q: 6, r: 6 })] },
      { texto: 'Entre las placas, logra una fuerza de 30 μN sobre la gotita.',
        logrado: val => val.caso === 'placas' && Math.abs(placas3(val).F * 1e6 - 30) < 1e-6,
        bien: 'F = q · E y E = ΔV / d: la flecha no cambia mientras la gotita cruza.',
        pista: 'Con 600 V, E = 60 / d en kN/C.',
        testigo: [Object.assign({}, INI3, { caso: 'placas', q: 4, r: 8 })] },
      { texto: 'Carga los péndulos hasta que se separen 6 cm o más.',
        logrado: val => val.caso === 'pendulos' && rPen(val.q) >= 6,
        bien: 'Con más carga se empujan más y suben hasta que peso, hilo y fuerza se equilibran.',
        testigo: [Object.assign({}, INI3, { caso: 'pendulos', q: 8, t: T3 })] },
    ],
  };
  const IDEAS = [electrizacion, coulomb, campo, potencial, seriePar, energia]; const MESAS = [mesaCargas3d, mesaCoulomb, mesaPlacas];
  const MESA_IDEAS = { 'cargas-espacio': ['coulomb', 'campo'], 'coulomb-libre': ['coulomb'], 'placas-libre': ['energia-condensador'] };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  // Ningún `simple` ni ejemplo dice lo que responde una Predice (el papel atraído que sigue neutro, la misma fuerza con
  // cargas distintas, el campo que no cambia con la sonda, los 600 V, el voltaje mayor del de 2 μF, los 40 V).
  const GLOSARIO = [
    { termino: 'carga eléctrica', simbolo: 'q', medida: 'C', formas: ['carga eléctrica', 'cargas eléctricas'],
      def: 'Propiedad de la materia por la que los cuerpos se atraen o se repelen. Puede ser positiva o negativa.',
      simple: 'Lo que tiene de más un cuerpo: electrones que le sobran o le faltan.',
      ejemplos: ['Un globo frotado: unos nanocoulombs negativos.', 'Un electrón: −1,6 × 10⁻¹⁹ C.', 'Un cuerpo neutro: 0 C.'],
      ver: ['electrón', 'nanocoulomb'] },
    { termino: 'electrón', formas: ['electrón', 'electrones'],
      def: 'Partícula de carga negativa que rodea el núcleo de los átomos y puede pasar de un cuerpo a otro.',
      simple: 'La partícula negativa que pasa de un cuerpo a otro.',
      ejemplos: ['Los que pasan de la lana al globo al frotarlos.', 'Los que se mueven por un alambre de cobre.', 'Cada uno lleva −1,6 × 10⁻¹⁹ C.'],
      ver: ['carga eléctrica'] },
    { termino: 'nanocoulomb', simbolo: 'nC', formas: ['nanocoulomb', 'nanocoulombs'],
      def: 'La mil millonésima parte de un coulomb: 1 nC = 10⁻⁹ C.',
      simple: 'Una carga muy chica: la de un globo frotado.',
      ejemplos: ['Un globo frotado: unos 10 nC.', 'Un peine después de peinarse: unos pocos nC.', '1 nC son más de seis mil millones de electrones.'],
      ver: ['carga eléctrica'] },
    { termino: 'carga elemental', simbolo: 'e', medida: 'C', formas: ['carga elemental', 'cargas elementales'],
      def: 'La carga más chica que existe suelta: 1,6 × 10⁻¹⁹ C. La tienen el protón y, negativa, el electrón.',
      simple: 'La carga de un solo electrón, sin el signo.',
      ejemplos: ['Un protón: +e.', 'Un electrón: −e.', 'Un cuerpo con 3 electrones de más: −3 · e.'],
      ver: ['electrón'] },
    { termino: 'fuerza eléctrica', simbolo: 'F', medida: 'N', formas: ['fuerza eléctrica', 'fuerzas eléctricas'],
      def: 'Fuerza con que dos cuerpos cargados se atraen o se repelen sin tocarse.',
      simple: 'El empujón o el jalón entre dos cuerpos cargados.',
      ejemplos: ['Dos globos frotados que se apartan.', 'El cabello que se pega al peine.', 'Un papelito que salta hacia una regla frotada.'],
      ver: ['carga puntual'] },
    { termino: 'aislante', formas: ['aislante', 'aislantes'],
      def: 'Material en el que las cargas casi no se mueven, como el plástico, el vidrio o el aire seco.',
      simple: 'Un material que no deja pasar la carga.',
      ejemplos: ['El plástico de los soportes.', 'El vidrio de una ventana.', 'El forro de un cable.'],
      ver: ['carga puntual'] },
    { termino: 'carga puntual', formas: ['carga puntual', 'cargas puntuales'],
      def: 'Cuerpo cargado tan chico, comparado con las distancias, que se trata como un punto.',
      simple: 'Un cuerpo cargado tan chico que cuenta como un punto.',
      ejemplos: ['Una esferita de 1 cm vista desde 10 cm.', 'Un electrón.', 'Un ion dentro de un cristal de sal.'],
      ver: ['fuerza eléctrica'] },
    { termino: 'campo eléctrico', simbolo: 'E', medida: 'N/C', formas: ['campo eléctrico', 'campos eléctricos'],
      def: 'Fuerza por cada coulomb que sentiría una carga puesta en un punto. Es una flecha: tiene dirección.',
      simple: 'Lo que una carga le hace al espacio que la rodea.',
      ejemplos: ['Junto a un globo frotado.', 'Entre dos placas conectadas a una pila.', 'Bajo una nube de tormenta.'],
      ver: ['carga de prueba'] },
    { termino: 'carga de prueba', formas: ['carga de prueba', 'cargas de prueba', 'sonda'],
      def: 'Carga chica que se pone en un punto para medir la fuerza allí, sin alterar las cargas que la producen.',
      simple: 'Una carga chica que se usa para medir.',
      ejemplos: ['Una bolita cargada en la punta de un mango.', 'Un papelito cerca de un globo.', 'Un electrón entre dos placas.'],
      ver: ['campo eléctrico'] },
    { termino: 'campo uniforme', formas: ['campo uniforme', 'campos uniformes'],
      def: 'Campo que vale lo mismo y apunta igual en todos los puntos de una región.',
      simple: 'Un campo igual en todas partes.',
      ejemplos: ['Entre dos placas paralelas, lejos de sus bordes.', 'El de la gravedad dentro de una habitación, que es su parecido.', 'Dentro de un condensador plano.'],
      ver: ['campo eléctrico'] },
    { termino: 'línea de campo', formas: ['línea de campo', 'líneas de campo'],
      def: 'Curva que sigue en todo punto la dirección del campo. Sale de las cargas positivas y llega a las negativas.',
      simple: 'El camino que marca hacia dónde empuja el campo.',
      ejemplos: ['Las que salen de una esfera con carga positiva, como rayos.', 'Las que van de una carga positiva a una negativa, en arco.', 'Las rectas y paralelas entre dos placas.'],
      ver: ['campo eléctrico'] },
    { termino: 'potencial eléctrico', simbolo: 'V', medida: 'V', formas: ['potencial eléctrico', 'potenciales eléctricos'],
      def: 'Energía potencial que tendría cada coulomb puesto en un punto. Es un número con signo.',
      simple: 'La energía que tendría allí cada coulomb.',
      ejemplos: ['A 9 cm de una carga de 4 nC: 400 V.', 'Muy lejos de toda carga: 0 V.', 'Cerca de una carga negativa: un número negativo.'],
      ver: ['diferencia de potencial', 'voltio'] },
    { termino: 'voltio', simbolo: 'V', formas: ['voltio', 'voltios'],
      def: 'Unidad del potencial: un joule por cada coulomb.',
      simple: 'Un joule de energía por cada coulomb de carga.',
      ejemplos: ['Una pila: 1,5 V.', 'La batería de un auto: 12 V.', 'Un tomacorriente del Perú: 220 V.'],
      ver: ['potencial eléctrico'] },
    { termino: 'diferencia de potencial', simbolo: 'ΔV', medida: 'V', formas: ['diferencia de potencial', 'diferencias de potencial', 'voltaje', 'voltajes'],
      def: 'Lo que cambia el potencial de un punto a otro: la energía que gana o pierde cada coulomb que pasa.',
      simple: 'Lo que cambia la energía de cada coulomb entre dos puntos.',
      ejemplos: ['Entre los dos extremos de una pila: 1,5 V.', 'Entre las placas de un condensador cargado.', 'Entre tu dedo y la manija, antes de la chispa.'],
      ver: ['potencial eléctrico'] },
    { termino: 'condensador', formas: ['condensador', 'condensadores', 'capacitor', 'capacitores'],
      def: 'Dos láminas conductoras separadas por un aislante, que guardan cargas iguales y de signo contrario.',
      simple: 'Dos láminas de metal que guardan carga separada.',
      ejemplos: ['El del flash de una cámara.', 'Los cilindros de la placa de un cargador.', 'Dos placas de metal con aire en medio.'],
      ver: ['capacidad eléctrica'] },
    { termino: 'capacidad eléctrica', simbolo: 'C', medida: 'F', formas: ['capacidad eléctrica', 'capacidad', 'capacidades', 'capacitancia'],
      def: 'Carga que guarda un condensador por cada voltio entre sus láminas. Se mide en faradios.',
      simple: 'Cuánta carga guarda por cada voltio.',
      ejemplos: ['Uno de 5 μF con 12 V guarda 60 μC.', 'Los de un cargador: decenas de microfaradios.', 'Dos placas con aire: picofaradios.'],
      ver: ['condensador'] },
    { termino: 'en serie', local: true, formas: ['en serie'],
      def: 'Conexión de uno tras otro, en un solo camino.',
      simple: 'Uno detrás del otro, en un solo camino.',
      ejemplos: ['Dos condensadores unidos por una sola lámina de cada uno.', 'Las pilas de una linterna, una tras otra.', 'Los vagones de un tren.'],
      ver: ['en paralelo'] },
    { termino: 'en paralelo', local: true, formas: ['en paralelo'],
      def: 'Conexión lado a lado, cada uno en su propio camino entre los mismos dos puntos.',
      simple: 'Lado a lado, cada uno en su propio camino.',
      ejemplos: ['Dos condensadores unidos por sus dos extremos.', 'Los focos de una casa.', 'Dos cajas de un mismo supermercado.'],
      ver: ['en serie'] },
    { termino: 'condensador plano', formas: ['condensador plano', 'condensadores planos'],
      def: 'Condensador hecho de dos placas paralelas; su capacidad es ε₀ · A / d, con aire o vacío en medio.',
      simple: 'Dos placas de metal paralelas, una frente a otra.',
      ejemplos: ['Dos tapas de olla enfrentadas, sin tocarse.', 'Las placas del juego de esta idea.', 'Las láminas de un condensador, si se desenrollan.'],
      ver: ['permitividad del vacío'] },
    { termino: 'permitividad del vacío', simbolo: 'ε₀', medida: 'F/m', formas: ['permitividad del vacío', 'permitividad'],
      def: 'Constante que relaciona la forma de un condensador con su capacidad: 8,85 × 10⁻¹² F/m.',
      simple: 'El número fijo de la fórmula del condensador plano.',
      ejemplos: ['ε₀ = 8,85 × 10⁻¹² F/m.', 'Vale casi lo mismo para el aire.', 'Aparece en C = ε₀ · A / d.'],
      ver: ['condensador plano'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { q: 'carga de un cuerpo o de la sonda, con signo', q_1: 'carga del primer cuerpo', q_2: 'carga del segundo cuerpo', Q: 'carga de la fuente; en un condensador, la de su lámina positiva',
    e: 'carga elemental, 1,6 × 10⁻¹⁹ C', n: 'número de electrones que pasan', k: 'constante de Coulomb, 9 × 10⁹ N·m²/C²', r: 'distancia entre los centros, o de la fuente al punto',
    d: 'separación entre dos placas', F: 'fuerza eléctrica', E: 'campo eléctrico (en Trabajo y energía, E con subíndice era una energía)', V: 'potencial eléctrico de un punto',
    V_A: 'potencial del punto A', V_B: 'potencial del punto B', 'ΔV': 'diferencia de potencial: el voltaje', W: 'trabajo del campo sobre una carga', U: 'energía potencial eléctrica',
    C: 'capacidad', C_1: 'capacidad del primer condensador', C_2: 'capacidad del segundo', C_3: 'capacidad del tercero', C_eq: 'capacidad equivalente', A: 'área de cada placa',
    'ε₀': 'permitividad del vacío, 8,85 × 10⁻¹² F/m', m: 'masa', a: 'aceleración', g: 'aceleración de la gravedad', v: 'rapidez', x: 'distancia desconocida, en centímetros', R: 'radio de una esfera' };

  return {
    unidad: 'fisica.electrostatica',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-electro.js', '/nucleo/kit/piezas/fis-circuito.js', '/plantillas/electrostatica/motor.js', '/nucleo/kit/piezas/fis-cargas-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-circuito.js', '/app/sala/holo-electro.js', '/contenido/escenas/fisica/electrostatica.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas: MESA_IDEAS,
    historia: {
      texto: 'En el siglo XVIII era fácil sacar chispas y difícil medir una fuerza eléctrica pequeña. Charles-Augustin de Coulomb usó una balanza de torsión: un hilo fino que se retuerce un ángulo según la fuerza. Variando la separación entre dos esferas cargadas, publicó entre 1785 y 1789 que la fuerza cae con el cuadrado de la distancia.',
      pregunta: '¿Cómo medirías una fuerza que no puedes sentir?',
      fuente: { titulo: 'National MagLab — Torsion balance (1785)', url: 'https://nationalmaglab.org/magnet-academy/history-of-electricity-magnetism/museum/torsion-balance-1785/' },
    },
    ideas: IDEAS,
  };
});
