/*
 * Teoría de «Movimiento armónico simple» (fisica.oscilaciones), para 5.º de secundaria y preuniversitario. Rehecha el
 * 1 dic 2026 con el método delegado (docs/metodo/unidad/etapa-delegada.md; propuesta en docs/etapa11/propuesta-fisica.md;
 * Gerson delegó el criterio y revisa después). Duodécima unidad de la rama «Mecánica», después de Gravitación. Usa la
 * fuerza del resorte de Estática, la segunda ley de Dinámica, E_C y E_PE de Trabajo y energía, y T, f, ω, v = ω · r y
 * a = ω² · r de Movimiento circular; todo lo que usa vuelve a ir en Datos.
 *
 * Las seis ideas (cinco ids publicados con otra Predice y `resorte-vertical` nueva: Avance.migrar, en nucleo/avance.js,
 * REHECHAS_E6 con las marcas prediccionOS y estudiadaOS):
 *   1 `aceleracion-al-centro` «Fuerza recuperadora» ......... el carrito de juguete con resorte, arrastrado a mano.
 *   2 `periodo-resorte` «Período del resorte» ................ el mismo carrito con un cronómetro.
 *   3 `resorte-vertical` «Resorte vertical» .................. una pesa colgada de un resorte del techo.
 *   4 `graficas-mas` «Ecuación del MAS» ...................... la rueda con una clavija y su sombra en la pared.
 *   5 `pendulo` «Péndulo simple» ............................. una bolita colgada de un hilo.
 *   6 `energia-mas` «Energía en el MAS» ...................... el carrito con sus barras de energía.
 * Objetos: pieza fis-mas (nucleo/kit/piezas/fis-mas.js), dibujos de prueba (data-prueba); gráficas x–t con la pieza ejes.
 *
 * Letras (propuesta §5; campo `letras`): x la elongación, medida desde el equilibrio, con signo; A la amplitud; v la
 * velocidad (v_máx, la rapidez máxima); a la aceleración (a_máx); F la fuerza del resorte; k la constante; m la masa;
 * T el período (aviso: aquí T no es temperatura ni tensión); f la frecuencia; ω la frecuencia angular; t el tiempo; φ la
 * fase inicial; δ el estiramiento del resorte colgado en el equilibrio; L el largo del péndulo; θ el ángulo del péndulo;
 * g la gravedad; n el número de vaivenes; E_C, E_PE y E_M las energías de Trabajo y energía.
 * COLORES (un color por magnitud, molde §5b; prueba en oscilaciones.test.js): x y A turquesa (c-i); v naranja (c-o);
 *   F, el empujón del resorte, también naranja (como en Trabajo y energía): F y v nunca van en el mismo ejercicio;
 *   a carmín (c-h), como en MRUV; T violeta (c-f), lo que más se pide; δ y L verde (c-d), la longitud que fija el período
 *   (nunca juntas); F, k, m, f, ω, t, φ, θ, g, n y las energías en tinta (la respuesta en tinta va en negrita). El verde
 *   no va junto al naranja ni al carmín en ninguna figura.
 * Errores: O1 (= BF17, Ambrose 2006) y O3 (González, Mellado y Ruiz 2005) con respaldo
 *   (docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md); los OS-* son hipótesis de diseño; los de cálculo
 *   del examen salen de la columna «trampa» de docs/datos/admision-unmsm.csv (hipótesis). OS-CM (no pasar cm a m) no está
 *   en el catálogo de errores de física: su único apoyo es la trampa de San Marcos 2020-I; respaldo `hipotesis`.
 * Auditoría conceptual (docs/investigacion/encargo-3/A-fisica.md): F05 (solo una fuerza proporcional a −x da un MAS) en
 *   la regla 1; F06 (½ · k · x² es la elástica solo en el resorte acostado) en la condición de la regla 6.
 */
(function (root, fabrica) {
  // nucleo/osciladores3d.js (con el motor de plantillas/mas) calcula los osciladores de la mesa 3D (Mesa 3.0, 17 dic).
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/osciladores3d.js')) : fabrica(root.Kit, root.Osciladores3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, O3) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const PI = Math.PI, G = 10;
  function azar(sm) {
    let q = (sm * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = arr => arr[Math.floor(r() * arr.length)];
    return r;
  }
  // Opciones de «Ahora tú»: la correcta y tres errores con valor distinto (la app las baraja).
  function opciones(correcta, distractores, fmt) {
    const bien = fmt(correcta), vistos = new Set([bien]);
    const ops = [{ id: 'c', texto: bien, correcta: true }];
    for (const d of distractores) {
      if (!d || (d.texto === undefined && !Number.isFinite(d.valor))) continue;
      const t = d.texto !== undefined ? d.texto : fmt(d.valor);
      if (vistos.has(t)) continue;
      vistos.add(t);
      ops.push({ id: d.id, texto: t, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(t) : d.siFuera });
    }
    return ops.slice(0, 4);
  }
  const distintos = (bien, fmt, ...vs) => vs.every(v => Number.isFinite(v) && v > 0) && new Set([bien, ...vs].map(fmt)).size === vs.length + 1;
  const elegir = fn => { for (let i = 0; i < 800; i++) { const c = fn(); if (c) return c; } throw new Error('oscilaciones: sin caso'); };
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;

  // ---- Letras con su color (un color por magnitud) ----
  const c = (col, t) => ({ v: `c-${col}`, t });
  const X = c('i', 'x'), FF = c('o', 'F'), A = c('i', 'A'), V = c('o', 'v'), AC = c('h', 'a'), TT = c('f', 'T'), DL = c('d', 'δ'), LL = c('d', 'L');
  const VMAX = { sub: [V, 'máx'] }, AMAX = { sub: [AC, 'máx'] };
  const EC = { sub: ['E', 'C'] }, EPE = { sub: ['E', 'PE'] }, EM = { sub: ['E', 'M'] };
  const neg = l => ({ negrita: [l] });
  const frac = (a, b) => ({ frac: [a, b] });
  const raiz = x => ({ raiz: x });
  const pinta = (col, t) => ({ v: `c-${col}`, t });          // un valor con el color de su magnitud
  const cx = t => pinta('i', t), cv = t => pinta('o', t), cF = t => pinta('o', t), ca = t => pinta('h', t), cT = t => pinta('f', t), cL = t => pinta('d', t);
  const en = (v, d = 2) => (v < 0 ? `(${f(v, d)})` : f(v, d));

  // ---- Datos de la unidad (contrato, punto 13): herramientas, no el paso hecho ----
  const D = {
    hooke: ['Fuerza del resorte: ', FF, ' = −k · ', X, ', con ', X, ' medida desde el equilibrio'],
    newton: ['Segunda ley: ', AC, ' = ', FF, ' / m'],
    cm: '1 m = 100 cm',
    gramo: '1 kg = 1000 g',
    periodo: ['En un resorte: ', TT, ' = 2π · ', raiz(frac('m', 'k'))],
    frecuencia: ['f = 1 / ', TT, ', en Hz: vaivenes por segundo'],
    omega: ['ω = 2π / ', TT, ' = 2π · f'],
    omegaK: ['En un resorte: ω = ', raiz(frac('k', 'm'))],
    pi: 'π ≈ 3,14',
    pi2: 'Convención del examen: π² = 10',
    g: 'g = 10 m/s²',
    peso: 'Peso: m · g',
    colgado: ['Colgado y quieto: k · ', DL, ' = m · g'],
    periodoD: ['Resorte colgado: ', TT, ' = 2π · ', raiz(frac(DL, 'g'))],
    ecuacion: [X, ' = ', A, ' · sen(ω · t + φ), con ω · t + φ en radianes'],
    vmax: ['En el centro: ', VMAX, ' = ω · ', A],
    amax: ['En los extremos: ', AMAX, ' = ω² · ', A],
    rad: 'π rad = 180°',
    sen: 'sen 30° = 0,5; sen 60° ≈ 0,87; sen 45° ≈ 0,71',
    rpm: '1 rpm = una vuelta por minuto; 1 min = 60 s',
    pendulo: ['Péndulo simple, con ángulo pequeño: ', TT, ' = 2π · ', raiz(frac(LL, 'g'))],
    ec: [EC, ' = ½ · m · ', V, '², la energía cinética'],
    epe: [EPE, ' = ½ · k · ', X, '², la energía del resorte horizontal'],
    em: ['Energía mecánica: ', EM, ' = ', EC, ' + ', EPE, ', que sin rozamiento no cambia'],
    vx: [V, ' = ω · √(', A, '² − ', X, '²)'],
  };

  // =====================================================================================================================
  // Idea 1: fuerza recuperadora. El carrito con resorte (k = 50 N/m, m = 0,5 kg, k/m = 100 s⁻²), arrastrado a mano.
  // Cambia: dónde se suelta · Permanece: el resorte y la masa · Se reserva: qué pasa al cruzar el centro (Predice).
  // =====================================================================================================================
  const K1 = 50, M1 = 0.5;
  const reglaCm = (n = 10) => [{ x: -n / 100, t: `−${n} cm` }, { x: 0, t: '0' }, { x: n / 100, t: `+${n} cm` }];
  // Lo que se pide no se dibuja: con «F = ?» o «a = ?» va solo el rótulo, sin flecha (la flecha ya diría el sentido).
  const sinFlecha = c => Object.assign({}, c, c.textoF === 'F = ?' ? { F: 0 } : {}, c.textoA === 'a = ?' ? { a: 0 } : {});
  const carrito = (o, extra = {}) => ({ pieza: 'fis-mas', datos: Object.assign({ escena: 'resorte', A: o.A || 0.1, regla: o.regla || reglaCm(Math.round((o.A || 0.1) * 100)), carros: [sinFlecha(o.carro)], escalaF: o.escalaF || 10, escalaA: o.escalaA || 4, escalaV: o.escalaV || 40 }, extra), estado: {} });
  const lado = v => (v > 0 ? 'hacia la derecha' : 'hacia la izquierda');
  const F1 = xx => (Math.abs(xx) < 1e-9 ? 0 : -K1 * xx);
  const textoF1 = xx => (Math.abs(F1(xx)) < 1e-9 ? 'F = 0' : `F = ${f(F1(xx), 1)} N`);

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e11/fisica/cuentas.js): −80 · 0,05; −200 · (−0,03); 6/2;
  // −50 · 0,04 / 0,25; −120 · (−0,05) / 0,3; 60 · 0,1 / 1,5; 0,4 · 10 / 0,05; 2 · 3 / 100; 6 · 10 / 4; 0,5 · 20 / 0,1;
  // 0,5 · 10 · 4 / 200; 9 · 2 / 3. Las alternativas de nivel 3 se nombran por su valor (la figura lleva ±A en la regla).
  const EJEMPLOS_CENTRO = [
    { nivel: 1, titulo: 'El resorte estirado',
      figura: carrito({ A: 0.1, carro: { x: 0.05, F: -4, textoF: 'F = ?' } }),
      enunciado: ['Un carrito está unido a un resorte de 80 N/m. Lo sostienes en ', X, ' = +5 cm, con el resorte estirado. ¿Con qué fuerza lo empuja el resorte?'],
      datos: [D.hooke, D.cm],
      solucion: [{ texto: 'Primero la elongación en metros: 5 cm son 0,05 m. El signo menos dice que la fuerza apunta al revés de x:', ecuacion: [FF, ' = −80 · 0,05 = ', cF('−4 N')] }],
      respuesta: [FF, ' = ', neg('−4 N'), ': 4 N hacia la izquierda, hacia el centro'] },
    { nivel: 1, titulo: 'El resorte comprimido',
      figura: carrito({ A: 0.05, regla: reglaCm(5), carro: { x: -0.03, F: 6, textoF: 'F = ?' }, escalaF: 6 }),
      enunciado: ['Empujas un carrito contra un resorte de 200 N/m hasta ', X, ' = −3 cm. ¿Con qué fuerza te empuja de vuelta el resorte?'],
      datos: [D.hooke, D.cm],
      solucion: [{ texto: 'Con x negativa, el menos de la fórmula da una fuerza positiva: el resorte comprimido empuja hacia la derecha.', ecuacion: [FF, ' = −200 · (−0,03) = ', cF('6 N')] }],
      respuesta: [FF, ' = ', neg('6 N'), ', hacia la derecha'] },
    { nivel: 1, titulo: 'De la fuerza a la aceleración',
      figura: carrito({ A: 0.1, carro: { x: -0.06, F: 6, textoF: 'F = 6 N' }, escalaF: 6 }),
      enunciado: ['Un carrito de 2 kg está en ', X, ' = −6 cm y su resorte lo empuja con 6 N hacia la derecha. Sin rozamiento, ¿qué aceleración tiene?'],
      datos: [D.newton],
      solucion: [{ texto: 'El empujón del resorte es la única fuerza a lo largo del riel, así que la aceleración es esa fuerza entre la masa, y apunta igual:', ecuacion: [AC, ' = ', frac('6 N', '2 kg'), ' = ', ca('3 m/s²')] }],
      respuesta: [AC, ' = ', ca('3 m/s²'), ', hacia la derecha'] },
    { nivel: 1, titulo: 'Justo en el centro',
      figura: carrito({ A: 0.1, carro: { x: 0, fantasmas: [0.1] } }, { textos: [{ x: 188, y: 26, t: 'pasa por el centro', ancla: 'middle' }] }),
      enunciado: ['Un carrito de 0,5 kg con un resorte de 40 N/m pasa por el centro, ', X, ' = 0, a toda velocidad. ¿Qué aceleración tiene en ese instante?'],
      datos: [D.hooke, D.newton],
      solucion: [{ texto: 'En el centro el resorte no está estirado ni comprimido: no empuja. Sin fuerza, no hay aceleración, aunque el carrito vaya rápido.', ecuacion: [FF, ' = −40 · 0 = 0', '   ;   ', AC, ' = ', ca('0')] }],
      respuesta: [AC, ' = ', ca('0'), ': ahí no gana ni pierde rapidez'] },
    { nivel: 1, titulo: 'Se va, pero lo jalan',
      figura: carrito({ A: 0.1, carro: { x: -0.08, fantasmas: [-0.04] } }, { textos: [{ x: 188, y: 26, t: 'se aleja del centro, hacia la izquierda', ancla: 'middle' }] }),
      enunciado: ['Un carrito con resorte está en ', X, ' = −8 cm y todavía se mueve hacia la izquierda, alejándose del centro. ¿Hacia dónde apunta su aceleración?'],
      datos: [D.hooke, D.newton],
      solucion: [{ texto: 'Con x negativa, F = −k · x es positiva: el resorte comprimido empuja hacia la derecha. La aceleración apunta como la fuerza, contra el movimiento, y por eso el carrito va frenando.' }],
      respuesta: ['Hacia la ', neg('derecha'), ', hacia el centro'] },
    { nivel: 2, titulo: 'Aceleración en un punto',
      figura: carrito({ A: 0.1, carro: { x: 0.04, a: -8, textoA: 'a = ?' } }),
      enunciado: ['Un carrito de 0,25 kg oscila unido a un resorte de 50 N/m. ¿Qué aceleración tiene cuando pasa por ', X, ' = +4 cm?'],
      datos: [D.hooke, D.newton, D.cm],
      solucion: [
        { texto: 'Primero la fuerza del resorte, con x en metros:', ecuacion: [FF, ' = −50 · 0,04 = −2 N'] },
        { texto: 'Después, esa fuerza entre la masa:', ecuacion: [AC, ' = ', frac('−2 N', '0,25 kg'), ' = ', ca('−8 m/s²')] },
      ],
      respuesta: [AC, ' = ', ca('−8 m/s²'), ': 8 m/s² hacia la izquierda'] },
    { nivel: 2, titulo: 'La masa en gramos',
      figura: carrito({ A: 0.1, carro: { x: -0.05, a: 20, textoA: 'a = ?' }, escalaA: 2 }),
      enunciado: ['Un carrito de 300 g está unido a un resorte de 120 N/m. ¿Qué aceleración tiene cuando está en ', X, ' = −5 cm?'],
      datos: [D.hooke, D.newton, D.cm, D.gramo],
      solucion: [
        { texto: 'La fuerza, con x en metros; con x negativa sale positiva:', ecuacion: [FF, ' = −120 · (−0,05) = 6 N'] },
        { texto: 'La masa en kilogramos: 300 g son 0,3 kg. La aceleración es la fuerza entre la masa:', ecuacion: [AC, ' = ', frac('6 N', '0,3 kg'), ' = ', ca('20 m/s²')] },
      ],
      respuesta: [AC, ' = ', ca('20 m/s²'), ', hacia la derecha'] },
    { nivel: 2, titulo: 'La mayor aceleración',
      figura: carrito({ A: 0.1, carro: { x: 0.1 } }),
      enunciado: ['Un bloque de 1,5 kg unido a un resorte de 60 N/m va y viene entre ', X, ' = −10 cm y +10 cm. ¿Cuál es la mayor aceleración que alcanza y dónde?'],
      datos: [D.hooke, D.newton, D.cm],
      solucion: [
        { texto: 'El resorte empuja más donde está más deformado, y eso pasa en los extremos, a 10 cm del centro:', ecuacion: ['|', FF, '| = 60 · 0,1 = 6 N'] },
        { texto: 'La aceleración más grande es esa fuerza entre la masa:', ecuacion: [AMAX, ' = ', frac('6 N', '1,5 kg'), ' = ', ca('4 m/s²')] },
      ],
      respuesta: [AMAX, ' = ', ca('4 m/s²'), ', en los dos extremos'] },
    { nivel: 2, titulo: 'Hallar la constante',
      figura: carrito({ A: 0.1, carro: { x: 0.05, a: -10, textoA: 'a = −10 m/s²' }, escalaA: 3 }),
      enunciado: ['Un carrito de 0,4 kg, en ', X, ' = +5 cm, tiene una aceleración de 10 m/s² hacia la izquierda. ¿Cuánto vale la constante k del resorte?'],
      datos: [D.hooke, D.newton, D.cm],
      solucion: [
        { texto: 'La fuerza que lo acelera es masa por aceleración:', ecuacion: [FF, ' = 0,4 · (−10) = −4 N'] },
        { texto: 'Esa fuerza es la del resorte, F = −k · x; se despeja k con x en metros:', ecuacion: ['k = ', frac('−F', X), ' = ', frac('4', '0,05'), ' = ', neg('80 N/m')] },
      ],
      respuesta: ['k = ', neg('80 N/m')] },
    { nivel: 2, titulo: 'Dónde tiene esa aceleración',
      figura: carrito({ A: 0.1, regla: [{ x: 0, t: '0' }], carro: { x: 0.05, a: -3, textoA: 'a = −3 m/s²', cotaX: 'x = ?' }, escalaA: 8 }, { textos: [{ x: 312, y: 22, t: 'no está a escala', ancla: 'end' }] }),
      enunciado: ['Un bloque de 2 kg oscila con un resorte de 100 N/m. En cierto punto, su aceleración es de 3 m/s² hacia la izquierda. ¿Dónde está?'],
      datos: [D.hooke, D.newton, D.cm],
      solucion: [
        { texto: 'La fuerza es masa por aceleración, con el signo de la aceleración:', ecuacion: [FF, ' = 2 · (−3) = −6 N'] },
        { texto: 'Esa es la del resorte; se despeja x. Sale positiva: el bloque está a la derecha, y el resorte lo jala de vuelta.', ecuacion: [X, ' = ', frac('−F', 'k'), ' = ', frac('6', '100'), ' = ', cx('0,06 m'), ' = 6 cm'] },
      ],
      respuesta: [X, ' = ', cx('+6 cm'), ', a la derecha del centro'] },
    // Nivel 3: correctas en A, B, C, D y E (una en cada letra en esta idea).
    { nivel: 3, titulo: 'De un punto a otro',
      figura: carrito({ A: 0.1, carro: { x: 0.04, a: -6, textoA: 'a = −6 m/s²', fantasmas: [-0.1] }, escalaA: 5 }),
      enunciado: ['Un bloque oscila unido a un resorte. En ', X, ' = +4 cm su aceleración es 6 m/s² hacia la izquierda. ¿Qué aceleración tiene en ', X, ' = −10 cm?'],
      alternativas: ['15 m/s² hacia la derecha', '15 m/s² hacia la izquierda', '6 m/s² hacia la derecha', '37,5 m/s² hacia la derecha', '2,4 m/s² hacia la derecha'],
      datos: [D.hooke, D.newton],
      solucion: [
        { texto: 'La aceleración es proporcional a la elongación: a 10 cm del centro, 2,5 veces más lejos que a 4 cm, es 2,5 veces mayor. Del otro lado del centro, apunta hacia la derecha.', ecuacion: ['|', AC, '| = 6 · ', frac('10', '4'), ' = ', ca('15 m/s²')] },
        { texto: '15 m/s² hacia la izquierda olvida el cambio de lado; 6 m/s² supone que no cambia; 37,5 m/s² eleva 2,5 al cuadrado; 2,4 m/s² divide en vez de multiplicar.' },
      ],
      respuesta: [neg('A'), ', ', ca('15 m/s²'), ' hacia la derecha'] },
    { nivel: 3, titulo: 'La constante desde una gráfica',
      figura: { pieza: 'ejes', datos: { x: { min: -0.1, max: 0.1, paso: 0.05, nombre: 'x', unidad: 'm', decimales: 2, color: 'i' }, y: { min: -20, max: 20, paso: 10, nombre: 'a', unidad: 'm/s²', decimales: 0, color: 'h' },
        curvas: [{ puntos: [[-0.1, 20], [0.1, -20]], color: 'h' }], ajustado: true }, estado: {} },
      enunciado: ['La gráfica muestra la aceleración de un carrito de 0,5 kg según su elongación ', X, ', mientras oscila con un resorte. ¿Cuánto vale la constante k del resorte?'],
      alternativas: ['200 N/m', '100 N/m', '50 N/m', '10 N/m', '1 N/m'],
      datos: [D.hooke, D.newton],
      solucion: [
        { texto: 'La recta pasa por x = 0,1 m con a = −20 m/s². Como a = −(k/m) · x, el cociente k/m es 20 entre 0,1:', ecuacion: [frac('k', 'm'), ' = ', frac('20', '0,1'), ' = 200 por segundo al cuadrado'] },
        { texto: 'Por lo tanto k es la masa por ese cociente. 200 N/m es k/m sin multiplicar por la masa; 50 N/m divide entre 4 en vez de multiplicar por 0,5; 10 N/m y 1 N/m usan la aceleración o la elongación sola.', ecuacion: ['k = 0,5 · 200 = ', neg('100 N/m')] },
      ],
      respuesta: [neg('B'), ', ', neg('100 N/m')] },
    { nivel: 3, titulo: 'Dos bloques que no resbalan',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '1 kg sobre 3 kg' } }),
      enunciado: ['Un bloque de 1 kg va encima de otro de 3 kg unido a un resorte de 200 N/m, en un piso liso. ¿Hasta qué distancia del centro pueden oscilar juntos sin que el de arriba resbale?'],
      alternativas: ['2,5 cm', '7,5 cm', '10 cm', '1 cm'],
      datos: [D.hooke, 'Juntos, con masa total M: a = −(k/M) · x', ['El de arriba no resbala si su rozamiento no pasa de ', { sub: ['μ', 's'] }, ' · m · g, con ', { sub: ['μ', 's'] }, ' = 0,5'], D.g],
      solucion: [
        { texto: 'Lo único que acelera al bloque de arriba es el rozamiento, así que su aceleración no puede pasar de 0,5 · g:', ecuacion: [AMAX, ' = 0,5 · 10 = 5 m/s²'] },
        { texto: 'Los dos juntos tienen 4 kg, y su aceleración máxima, en el extremo, es k/4 por la distancia del extremo al centro. Se despeja esa distancia:', ecuacion: [A, ' = ', frac('5 · 4', '200'), ' = 0,1 m = ', cx('10 cm')] },
        { texto: '2,5 cm usa solo el bloque de arriba; 7,5 cm, solo el de abajo; 1 cm olvida la g del rozamiento.' },
      ],
      respuesta: [neg('C'), ', ', cx('10 cm')] },
    { nivel: 3, titulo: '¿Cuál da un MAS?',
      figura: carrito({ A: 0.1, carro: { x: 0.07, F: -3.5, textoF: 'F = ?' }, escalaF: 10 }),
      enunciado: ['Cinco resortes raros empujan un carrito con estas fuerzas, donde x es la elongación y b una constante positiva. ¿Con cuál el carrito hace un MAS?'],
      alternativas: ['F = −b · x³', 'F = −b, siempre hacia el centro', 'F = +b · x', 'F = −b · x', 'F = −b · x²'],
      datos: [D.newton],   // el criterio del MAS es la regla de la idea: en Datos regalaba la D (lector en frío, 1 dic)
      solucion: [
        { texto: 'Solo F = −b · x es proporcional a x y opuesta a ella, como la de un resorte ideal: da a = −(b/m) · x, un MAS.' },
        { texto: 'F = −b · x³ y «F = −b, siempre hacia el centro» apuntan al centro, pero no crecen en proporción a x: vaivén sin ser MAS. F = +b · x empuja hacia afuera y lo aleja. F = −b · x² no cambia de signo a los dos lados.' },
      ],
      respuesta: [neg('D'), ', F = −b · x'] },
    { nivel: 3, titulo: 'Otro resorte y otra masa',
      figura: carrito({ A: 0.1, carro: { x: 0.05, a: -9, textoA: 'a = −9 m/s²' }, escalaA: 4 }),
      enunciado: ['En ', X, ' = +5 cm un carrito con resorte tiene 9 m/s² de aceleración. Cambias el resorte por uno el doble de duro y la carga por una tres veces más pesada. ¿Qué aceleración tiene ahora en ', X, ' = +5 cm?'],
      alternativas: ['13,5 m/s²', '18 m/s²', '3 m/s²', '9 m/s²', '6 m/s²'],
      datos: [D.hooke, D.newton],
      solucion: [
        { texto: 'En el mismo lugar, la aceleración va con k/m. El resorte doble la multiplica por 2 y la masa triple la divide entre 3:', ecuacion: ['|', AC, '| = 9 · ', frac('2', '3'), ' = ', ca('6 m/s²')] },
        { texto: '13,5 m/s² multiplica por 3 y divide entre 2, al revés; 18 m/s² solo cambia el resorte; 3 m/s² solo cambia la masa; 9 m/s² supone que se compensan.' },
      ],
      respuesta: [neg('E'), ', ', ca('6 m/s²')] },
  ];

  // Así se resuelve y Ahora tú: tres tipos (posición, máxima, proporción); Ahora tú va un tipo adelante con la misma semilla.
  function casoCentro(sm, tipo, r, resuelto) {
    if (tipo === 0) {
      const c = elegir(() => {
        const k = r.de(resuelto ? [30, 60, 90] : [20, 40, 50, 80, 120]), m = r.de(resuelto ? [0.3, 0.6, 1.2] : [0.2, 0.25, 0.5, 2, 4]), cm = r.de([-8, -6, -4, -2, 2, 4, 6, 8]);
        const xx = cm / 100, ac = -k * xx / m;
        return exacto(ac) && Math.abs(ac) >= 0.2 && !(k === K1 && m === M1) && { k, m, cm, xx, ac };
      });
      return Object.assign(c, { tipo });
    }
    if (tipo === 1) {
      const c = elegir(() => {
        const k = r.de(resuelto ? [40, 90, 150] : [30, 60, 100, 200, 250]), m = r.de(resuelto ? [0.6, 1.5, 3] : [0.5, 1, 2, 4, 5]), cm = r.de(resuelto ? [6, 12, 15] : [4, 5, 8, 10, 20]);
        const am = k * cm / 100 / m;
        return exacto(am) && am >= 0.5 && (resuelto || m !== 1) && { k, m, cm, am };   // con 1 kg, «por la masa» daría lo mismo
      });
      return Object.assign(c, { tipo });
    }
    const c = elegir(() => {
      const c1 = r.de(resuelto ? [3, 5, 6] : [2, 4, 8]), a1 = r.de(resuelto ? [4.5, 6, 9] : [3, 5, 8, 10, 12]), c2 = r.de(resuelto ? [9, 10, 12] : [5, 6, 10, 12, 16]);
      const a2 = a1 * c2 / c1;
      return c2 !== c1 && exacto(a2) && distintos(a2, v => f(v), a1, a1 * (c2 / c1) ** 2, a1 * c1 / c2) && { c1, a1, c2, a2 };
    });
    return Object.assign(c, { tipo });
  }
  const msLado = v => `${f(Math.abs(v))} m/s² ${lado(v)}`;

  const centro = {
    id: 'aceleracion-al-centro',
    titulo: 'Fuerza recuperadora',
    pregunta: '¿Hacia dónde empuja el resorte y cuándo empuja más?',
    temas: ['Movimiento periódico y oscilatorio'],
    pieza: 'fis-mas',
    aprendizaje: 'El resorte empuja siempre hacia el equilibrio con F = −k · x; así a = −(k/m) · x, nula en el centro y máxima en los extremos.',
    actividad: 'Llevar con la mano un carrito con resorte a distintos puntos del riel.',
    lee: {
      tarjetas: [
        { titulo: 'Cosas que van y vienen', texto: 'Un columpio, la cuerda de una guitarra, la suspensión de una combi en una calle con baches: todos van y vienen alrededor de un punto. A ese ir y venir que se repite lo llamamos vaivén, y aquí lo estudiamos con un carrito de juguete unido a un resorte.',
          dibujo: carrito({ A: 0.1, carro: { x: 0 } }) },
        { titulo: 'El centro y la elongación', texto: ['Con el resorte sin estirar ni comprimir, el carrito queda quieto: esa es su posición de equilibrio, el centro del vaivén. La elongación ', X, ' dice cuánto se apartó de ahí, con signo: a la derecha, positiva; a la izquierda, negativa.'],
          ecuacion: [X, ' = +6 cm: 6 cm a la derecha del centro'] },
        { titulo: 'Qué mirar al jugar', texto: ['Mueve el carrito con la barra de ', X, '. La flecha negra es el empujón del resorte, F. Mira hacia dónde apunta a cada lado del centro y cuánto mide cuando el carrito está más lejos.'] },
      ],
    },
    ejemplos: EJEMPLOS_CENTRO,
    juega: {
      pieza: 'fis-mas',
      consigna: 'Un carrito de 0,5 kg está unido a la pared por un resorte de 50 N/m, sin rozamiento. Muévelo con la mano.',
      mision: {
        texto: 'Lleva el carrito a donde el resorte lo empuje con 3 N hacia la izquierda.',
        // Una sola manera en la grilla de 1 cm: x = +6 cm (−50 · 0,06 = −3 N).
        logrado: val => Math.abs(val.x - 0.06) < 1e-9,
        bien: 'Listo: en +6 cm el resorte estirado empuja 50 · 0,06 = 3 N hacia el centro.',
        pista: 'Hacia la izquierda empuja cuando está estirado, a la derecha del centro.',
      },
      voz: 'Muévelo a cada lado. ¿Hacia dónde apunta siempre el empujón?',
      leyenda: [
        { s: X, t: 'elongación: cuánto se apartó del centro' },
        { s: FF, t: 'empujón del resorte sobre el carrito' },
        { s: 'k', t: 'constante del resorte: qué tan duro es' },
      ],
      controles: [{ id: 'x', etiqueta: 'Elongación, x', color: 'c-i', min: -0.1, max: 0.1, paso: 0.01, inicio: 0.02, unidad: 'm', decimales: 2 }],
      dibujo: val => carrito({ A: 0.1, carro: { x: val.x, F: F1(val.x), textoF: textoF1(val.x) } }),
      // La lectura enuncia la relación: la fuerza es −k veces la elongación.
      lectura: val => [FF, ' = −k · ', X, ` = −50 · ${en(val.x)} = ${f(F1(val.x), 1)}\u00a0N`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Llevas el carrito a x = +10 cm y lo sueltas. Sin rozamiento, ¿qué pasa cuando cruza el centro, x = 0?',
      datos: ['k = 50 N/m y m = 0,5 kg', 'Lo sueltas quieto a 10 cm a la derecha del centro', 'No hay rozamiento'],
      opciones: [
        { id: 'c', texto: 'Pasa con su mayor rapidez', correcta: true },
        { id: 'quieto', texto: 'Se detiene: ahí el resorte ya no empuja', error: 'OS-CENTRO-QUIETO',
          siFuera: 'Es cierto que en el centro el resorte no empuja. Pero en todo el camino desde +10 cm lo fue empujando hacia el centro y lo aceleró; al llegar, nada lo frena todavía.' },
        { id: 'acel', texto: 'Tiene ahí su mayor aceleración', error: 'OS-CENTRO-ACEL',
          siFuera: 'Ahí va más rápido, eso sí. Pero la aceleración sale del empujón del resorte, y en el centro el resorte no está estirado: su aceleración es cero justo ahí.' },
        { id: 'vuelta', texto: 'Da la vuelta ahí y regresa a +10 cm', error: 'OS-CENTRO-VUELTA',
          siFuera: 'Regresar, regresa, pero no desde el centro: llega con rapidez y pasa de largo. Del otro lado el resorte se comprime, lo frena y lo detiene en −10 cm.' },
      ],
      dibujo: carrito({ A: 0.1, carro: { x: 0.1, F: -5, textoF: 'F = −5 N', fantasmas: [{ x: 0, t: 'centro' }] } }, { textos: [{ x: 188, y: 210, t: 'x = 0: ¿qué pasa?', ancla: 'middle' }] }),
      revelar: carrito({ A: 0.1, carro: { x: 0, F: 0, textoF: 'F = 0', fantasmas: [0.1] } }, { textos: [{ x: 188, y: 210, t: 'pasa con su mayor rapidez', ancla: 'middle' }] }),
      coincide: 'Coincide: el resorte lo empujó hacia el centro todo el camino; en el centro deja de empujar y el carrito pasa con su mayor rapidez.',
    },
    mira: {
      haz: ['Llega a mitad de camino', 'Llega al centro', 'Pásate al otro lado', 'Compara a con x'],
      pieza: 'fis-mas',
      datos: { pasos: [
        carrito({ A: 0.1, carro: { x: 0.1, F: -5, textoF: 'F = −5 N', a: -10, textoA: 'a = −10 m/s²' } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }, { x: 188, y: 210, t: 'x = +10 cm = 0,1 m', ancla: 'middle', color: 'i' }] }).datos,
        carrito({ A: 0.1, carro: { x: 0.05, F: -2.5, textoF: 'F = −2,5 N', a: -5, textoA: 'a = −5 m/s²', fantasmas: [0.1] } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }] }).datos,
        carrito({ A: 0.1, carro: { x: 0, F: 0, textoF: 'F = 0', fantasmas: [0.1, 0.05] } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }, { x: 188, y: 210, t: 'aquí va más rápido', ancla: 'middle' }] }).datos,
        carrito({ A: 0.1, carro: { x: -0.1, F: 5, textoF: 'F = 5 N', a: 10, textoA: 'a = 10 m/s²', fantasmas: [0.1, 0] } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }] }).datos,
        carrito({ A: 0.1, carro: { x: -0.1, F: 5, textoF: 'F = 5 N', a: 10, textoA: 'a = 10 m/s²', fantasmas: [0.1, 0] } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }] }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Al soltarlo en +10 cm, que son 0,1 m, el resorte estirado lo empuja hacia el centro con 5 N. Con 0,5 kg, eso da 10 m/s² hacia la izquierda.', ecuacion: [AC, ' = ', frac('−5 N', '0,5 kg'), ' = −10 m/s²'] },
        { estado: { paso: 1 }, texto: 'A mitad de camino el resorte está la mitad de estirado: empuja la mitad y la aceleración es la mitad. Sigue apuntando al centro, así que el carrito sigue ganando rapidez.', ecuacion: [AC, ' = ', frac('−2,5 N', '0,5 kg'), ' = −5 m/s²'] },
        { estado: { paso: 2 }, texto: 'En el centro el resorte ya no empuja y la aceleración es cero. Dejó de ganar rapidez justo aquí: este es el punto donde va más rápido, y pasa de largo.', ecuacion: [FF, ' = −50 · 0 = 0'] },
        { estado: { paso: 3 }, texto: 'Del otro lado el resorte se comprime y empuja hacia la derecha, contra el movimiento: lo frena hasta detenerlo en −10 cm, donde empuja más fuerte.', ecuacion: [AC, ' = ', frac('5 N', '0,5 kg'), ' = 10 m/s²'] },
        { estado: { paso: 4 }, texto: 'En cada punto la aceleración es −k/m veces la elongación: proporcional a x y de signo contrario. Ese es el sello del MAS: sin esa proporción, no hay MAS.', ecuacion: [AC, ' = −', frac('k', 'm'), ' · ', X, ' = −', frac('50', '0,5'), ' · ', X, ' = −100 · ', X] },
      ],
    },
    regla: {
      texto: 'El resorte empuja siempre hacia la posición de equilibrio, con una fuerza proporcional a la elongación: es una fuerza recuperadora. Por eso la aceleración apunta al centro y crece con la distancia: es cero en el centro, donde el carrito va más rápido, y máxima en los extremos, donde se detiene un instante. Así es un movimiento armónico simple (MAS).',
      ecuacion: [FF, ' = −k · ', X, '   ·   ', AC, ' = −', frac('k', 'm'), ' · ', X],
      condicion: 'x se mide desde la posición de equilibrio, el resorte es ideal (cumple F = −k · x) y no hay rozamiento: así el carrito llega a la misma distancia a los dos lados.',
      voz: 'Lejos del centro empuja más; en el centro no empuja, y ahí va más rápido.',
      dibujo: carrito({ A: 0.1, carro: { x: 0.1, F: -5, textoF: 'F = −k · x = −5 N', a: -10, textoA: 'a = −(k/m) · x = −10 m/s²' } }, { textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }, { x: 188, y: 210, t: 'x = +10 cm = 0,1 m', ancla: 'middle', color: 'i' }] }),
    },
    mundo: {
      hecho: 'Hospitales sobre aisladores que los devuelven al centro',
      parrafos: [
        'En las zonas del Perú con más sismos, como casi toda la costa, los hospitales nuevos de segundo y tercer nivel se construyen sobre aisladores sísmicos. Son bloques de capas de caucho y acero que van entre el edificio y sus cimientos.',
        ['Cuando el suelo se sacude, el edificio se corre sobre los aisladores, y ellos lo empujan de vuelta al centro con una fuerza que crece con lo que se corrió, como un resorte:',
          { linea: [FF, ' = −k · ', X] },
          'Así el edificio se mece despacio y sin golpes, en vez de sacudirse junto con el suelo.'],
      ],
      pregunta: {
        texto: 'En un sismo, un hospital se corre 20 cm sobre sus aisladores; en otro momento, solo 10 cm. ¿Cómo es la aceleración con que lo devuelven al centro a los 20 cm?',
        opciones: [
          { id: 'c', texto: 'El doble que a los 10 cm', correcta: true },
          { id: 'igual', texto: 'La misma: el aislador siempre empuja igual', error: 'OS-CONSTANTE',
            siFuera: 'Es cierto que el aislador siempre empuja hacia el centro. Pero no con la misma fuerza: como un resorte, empuja más cuanto más se deforma.' },
          { id: 'cuatro', texto: 'Cuatro veces la de 10 cm', error: 'OS-CUADRADO',
            siFuera: 'Que crezca está bien, pero la fuerza es proporcional al desplazamiento, no a su cuadrado: el doble de desplazamiento da el doble de fuerza.' },
          { id: 'mitad', texto: 'La mitad: está más lejos del centro', error: 'OS-INVERSA',
            siFuera: 'La gravedad se debilita con la distancia, pero un resorte hace lo contrario: cuanto más se aparta el edificio, más fuerte lo empuja de vuelta.' },
        ],
        porque: 'La fuerza del aislador es proporcional a lo que se corrió el edificio, y la masa del edificio no cambia: con el doble de desplazamiento, la fuerza y la aceleración son el doble.',
      },
      fuente: 'Norma E.030, art. 15 (RM 355-2018-VIVIENDA) y Norma E.031 Aislamiento Sísmico (DS 030-2019-VIVIENDA).',
    },
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoCentro(sm, sm % 3, r, true);
        if (q.tipo === 0) {
          const F = -q.k * q.xx;
          return {
            enunciado: [`Un bloque de ${f(q.m)} kg oscila unido a un resorte de ${q.k} N/m, sin rozamiento. ¿Qué aceleración tiene cuando está en `, X, ` = ${q.cm > 0 ? '+' : ''}${f(q.cm)} cm?`],
            datos: [D.hooke, D.newton, D.cm],
            dibujo: carrito({ A: 0.1, carro: { x: q.xx, a: q.ac, textoA: 'a = ?' }, escalaA: Math.min(6, 60 / Math.abs(q.ac)) }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la aceleración ', AC, ' del bloque en ese punto: cuánto vale y hacia dónde apunta.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} kg; la constante, ${q.k} N/m; y la elongación, ${f(q.cm)} cm, que en metros es ${f(q.xx)} m.` },
              { tipo: 'regla', texto: 'El resorte empuja hacia el centro con una fuerza proporcional a la elongación, y esa fuerza entre la masa es la aceleración.', ecuacion: [FF, ' = −k · ', X, '   ·   ', AC, ' = F / m'] },
              { tipo: 'cuentas', texto: 'Primero la fuerza, con su signo; después, entre la masa:', ecuacion: [FF, ` = −${q.k} · ${en(q.xx)} = ${f(F)} N`, '   ;   ', AC, ` = ${f(F)} / ${f(q.m)} = `, ca(`${f(q.ac)} m/s²`)] },
              { tipo: 'sentido', texto: `El bloque está ${q.xx > 0 ? 'a la derecha' : 'a la izquierda'} del centro y la aceleración apunta ${lado(q.ac)}: hacia el centro, como debe ser.` },
            ],
            respuesta: [AC, ' = ', ca(`${f(q.ac)} m/s²`), `, ${lado(q.ac)}`],
          };
        }
        if (q.tipo === 1) {
          const Fm = q.k * q.cm / 100;
          return {
            enunciado: [`Un carrito de ${f(q.m)} kg unido a un resorte de ${q.k} N/m va y viene entre −${q.cm} cm y +${q.cm} cm. ¿Cuál es la mayor aceleración que alcanza?`],
            datos: [D.hooke, D.newton, D.cm],
            dibujo: carrito({ A: 0.1, carro: { x: 0.1 }, regla: [{ x: -0.1, t: `−${q.cm} cm` }, { x: 0, t: '0' }, { x: 0.1, t: `+${q.cm} cm` }] }),
            pasos: [
              { tipo: 'pide', texto: 'Piden la aceleración más grande del carrito en todo su vaivén.' },
              { tipo: 'datos', texto: `Masa ${f(q.m)} kg, constante ${q.k} N/m, y los extremos a ${q.cm} cm del centro.` },
              { tipo: 'regla', texto: 'La aceleración es proporcional a la elongación, así que es máxima donde el carrito está más lejos del centro: en los extremos.', ecuacion: ['|', AC, '| = ', frac('k', 'm'), ' · |', X, '|'] },
              { tipo: 'cuentas', texto: `En el extremo, la elongación es ${f(q.cm / 100)} m:`, ecuacion: ['|', FF, `| = ${q.k} · ${f(q.cm / 100)} = ${f(Fm)} N`, '   ;   ', AMAX, ` = ${f(Fm)} / ${f(q.m)} = `, ca(`${f(q.am)} m/s²`)] },
              { tipo: 'sentido', texto: 'En los extremos el carrito está quieto un instante, y aun así su aceleración es la mayor: ahí el resorte está más deformado que nunca.' },
            ],
            respuesta: [AMAX, ' = ', ca(`${f(q.am)} m/s²`), ', en los extremos'],
          };
        }
        return {
          enunciado: ['Un bloque oscila unido a un resorte. En ', X, ` = +${q.c1} cm su aceleración es ${f(q.a1)} m/s² hacia la izquierda. ¿Qué aceleración tiene en `, X, ` = −${q.c2} cm?`],
          datos: [D.hooke, D.newton],
          dibujo: carrito({ A: 0.1, carro: { x: q.c1 / Math.max(q.c1, q.c2) / 10, a: -q.a1, textoA: `a = −${f(q.a1)} m/s²`, fantasmas: [-q.c2 / Math.max(q.c1, q.c2) / 10] }, escalaA: Math.min(6, 50 / q.a1),
            regla: [{ x: -q.c2 / Math.max(q.c1, q.c2) / 10, t: `−${q.c2} cm` }, { x: 0, t: '0' }, { x: q.c1 / Math.max(q.c1, q.c2) / 10, t: `+${q.c1} cm` }] }),
          pasos: [
            { tipo: 'pide', texto: 'Piden la aceleración en otro punto, del otro lado del centro.' },
            { tipo: 'datos', texto: `En +${q.c1} cm la aceleración vale ${f(q.a1)} m/s² hacia el centro. El nuevo punto está a ${q.c2} cm del centro, a la izquierda.` },
            { tipo: 'regla', texto: 'Como a = −(k/m) · x y k/m no cambia, la aceleración es proporcional a la elongación y siempre apunta al centro.', ecuacion: [AC, ' = −', frac('k', 'm'), ' · ', X] },
            { tipo: 'cuentas', texto: `El nuevo punto está ${q.c2}/${q.c1} veces más lejos del centro:`, ecuacion: ['|', AC, '| = ', f(q.a1), ' · ', frac(String(q.c2), String(q.c1)), ' = ', ca(`${f(q.a2)} m/s²`)] },
            { tipo: 'sentido', texto: 'El bloque está a la izquierda del centro, así que la aceleración apunta hacia la derecha.' },
          ],
          respuesta: [AC, ' = ', ca(`${f(q.a2)} m/s²`), ', hacia la derecha'],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoCentro(sm, (sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const F = -q.k * q.xx;
          return {
            pregunta: [`Un carrito de ${f(q.m)} kg oscila unido a un resorte de ${q.k} N/m, sin rozamiento. ¿Qué aceleración tiene cuando está en `, X, ` = ${q.cm > 0 ? '+' : ''}${f(q.cm)} cm?`],
            datos: [D.hooke, D.newton, D.cm],
            dibujo: carrito({ A: 0.1, carro: { x: q.xx, a: q.ac, textoA: 'a = ?' }, escalaA: Math.min(6, 60 / Math.abs(q.ac)) }),
            opciones: opciones(q.ac, [
              { id: 'signo', valor: -q.ac, error: 'OS-SIGNO', siFuera: t => `El valor está bien, pero ${t} apunta hacia afuera. El resorte siempre empuja hacia el centro, y la aceleración apunta igual.` },
              { id: 'sin-m', valor: F, error: 'OS-SIN-MASA', siFuera: t => `La fuerza del resorte está bien calculada, pero ${t.replace(' m/s²', ' N')} es la fuerza, no la aceleración. Falta dividirla entre la masa.` },
              { id: 'cm', valor: q.ac * 100, error: 'OS-CM', siFuera: t => `El planteo va bien, pero la elongación quedó en centímetros. Con x en metros la aceleración es 100 veces menor que ${t}.` },
            ], msLado),
            solucion: { texto: 'La fuerza del resorte entre la masa, con x en metros; apunta hacia el centro:', ecuacion: [AC, ` = −${q.k} · ${en(q.xx)} / ${f(q.m)} = `, ca(`${f(q.ac)} m/s²`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un bloque de ${f(q.m)} kg unido a un resorte de ${q.k} N/m oscila entre −${q.cm} cm y +${q.cm} cm. ¿Cuál es la mayor aceleración que alcanza en su vaivén?`],
            datos: [D.hooke, D.newton, D.cm],
            opciones: opciones(q.am, [
              { id: 'por-m', valor: q.k * q.cm / 100 * q.m, error: 'OS-POR-MASA', siFuera: t => `Usar el extremo está bien, pero la aceleración es la fuerza entre la masa, no por la masa. Multiplicando sale ${t}.` },
              { id: 'cm', valor: q.am * 100, error: 'OS-CM', siFuera: t => `Usar el extremo está bien, pero la elongación va en metros: ${q.cm} cm son ${f(q.cm / 100)} m. Con centímetros sale ${t}, cien veces más.` },
              { id: 'doble', valor: 2 * q.am, error: 'OS-PICO-A-PICO', siFuera: t => `Usar k/m está bien, pero el extremo está a ${q.cm} cm del centro, no a ${2 * q.cm} cm: eso es de un extremo al otro. Así sale ${t}.` },
            ], v => `${f(v)} m/s²`),
            solucion: { texto: 'La aceleración es máxima en los extremos, a la mayor distancia del centro:', ecuacion: [AMAX, ` = ${q.k} · ${f(q.cm / 100)} / ${f(q.m)} = `, ca(`${f(q.am)} m/s²`)] },
          };
        }
        return {
          pregunta: ['Un bloque oscila con un resorte. En ', X, ` = +${q.c1} cm su aceleración es ${f(q.a1)} m/s² hacia la izquierda. ¿Qué aceleración tiene en `, X, ` = −${q.c2} cm?`],
          datos: [D.hooke, D.newton],
          opciones: opciones(q.a2, [
            { id: 'igual', valor: q.a1, error: 'OS-CONSTANTE', siFuera: t => `El sentido está bien, pero la aceleración no es siempre la misma: crece con la distancia al centro. ${t} sería cierto con una fuerza constante.` },
            { id: 'cuad', valor: q.a1 * (q.c2 / q.c1) ** 2, error: 'OS-CUADRADO', siFuera: t => `Comparar las distancias está bien, pero la aceleración es proporcional a x, no a x². Elevando la razón al cuadrado sale ${t}.` },
            { id: 'inv', valor: q.a1 * q.c1 / q.c2, error: 'OS-INVERSA', siFuera: t => `Usar la razón de distancias está bien, pero va al revés: más lejos del centro, el resorte empuja más, no menos. Así sale ${t}.` },
          ], v => `${f(v)} m/s² hacia la derecha`),
          solucion: { texto: 'La aceleración es proporcional a la distancia al centro y apunta hacia él:', ecuacion: ['|', AC, `| = ${f(q.a1)} · `, frac(String(q.c2), String(q.c1)), ' = ', ca(`${f(q.a2)} m/s²`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 2: período del resorte. El carrito con cronómetro; cambian la masa y el resorte; la amplitud queda en 10 cm.
  // Se reserva: qué pasa con el período si se suelta desde el doble de lejos (Predice; O1 = BF17, Ambrose 2006).
  // =====================================================================================================================
  const periodo = (m, k) => 2 * PI * Math.sqrt(m / k);
  const T2_0 = periodo(0.5, 50);                       // 0,2π s ≈ 0,63 s
  const crono = val => periodo(val.m, val.k);
  const fase2 = val => 2 * PI * ((val.t || 0) % crono(val)) / crono(val);
  // π con su número exacto delante: 0,2π, 0,1π (regla igualdad-falsa: el número que acompaña a π va exacto).
  const pis = (q, d = 2) => (f(q, d) === '1' ? 'π' : `${f(q, d)}π`);   // «π», nunca «1π»

  // Ejemplos de la idea 2. Cuentas rehechas aparte (cuentas.js): 2π√(0,4/40) = 0,2π; 1/0,5; 8/20; √(200/2);
  // 2π√(0,25/100) = 0,1π; 50 · 0,1²; 0,3 · 20²; 0,5 · 2; 300/60 y 2π · 5; 0,4 · 3; T² = 4 · 10 · 0,025; 2π · 1200/60;
  // 50 · 0,5/2; (1/0,6)² = (m + 1)/m → m = 9/16.
  const EJEMPLOS_PERIODO = [
    { nivel: 1, titulo: 'El período de un carrito',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '0,4 kg; 40 N/m' } }, { crono: 'T = ?' }),
      enunciado: ['Un carrito de 0,4 kg oscila unido a un resorte de 40 N/m, sin rozamiento. ¿Cuánto dura cada vaivén completo?'],
      datos: [D.periodo, D.pi],
      solucion: [{ texto: 'Se reemplazan la masa y la constante en la fórmula del período:', ecuacion: [TT, ' = 2π · ', raiz(frac('0,4', '40')), ' = 2π · 0,1 = 0,2π s ≈ ', cT('0,63 s')] }],
      respuesta: [TT, ' ≈ ', cT('0,63 s')] },
    { nivel: 1, titulo: 'Del período a la frecuencia',
      figura: carrito({ A: 0.1, carro: { x: -0.1 } }, { crono: 'T = 0,5 s' }),
      enunciado: ['Un bloque con resorte tarda 0,5 s en cada vaivén completo. ¿Cuántos vaivenes da por segundo?'],
      datos: [D.frecuencia],
      solucion: [{ texto: 'La frecuencia es la inversa del período: si cada vaivén dura medio segundo, en un segundo caben dos.', ecuacion: ['f = ', frac('1', '0,5 s'), ' = ', neg('2 Hz')] }],
      respuesta: ['f = ', neg('2 Hz'), ': dos vaivenes por segundo'] },
    { nivel: 1, titulo: 'Contar vaivenes',
      figura: carrito({ A: 0.1, carro: { x: 0.1 } }, { crono: '20 en 8 s' }),
      enunciado: ['Con un cronómetro cuentas que un carrito con resorte da 20 vaivenes completos en 8 s. ¿Cuál es su período?'],
      datos: [['Período ', TT, ': lo que dura un vaivén completo']],
      solucion: [{ texto: 'Los 8 s se reparten entre 20 vaivenes iguales:', ecuacion: [TT, ' = ', frac('8 s', '20'), ' = ', cT('0,4 s')] }],
      respuesta: [TT, ' = ', cT('0,4 s')] },
    { nivel: 1, titulo: 'La frecuencia angular',
      figura: carrito({ A: 0.1, regla: [{ x: -0.1, t: '−A' }, { x: 0, t: '0' }, { x: 0.1, t: '+A' }], carro: { x: 0.1, etiqueta: '2 kg; 200 N/m' } }),
      enunciado: ['Un bloque de 2 kg oscila unido a un resorte de 200 N/m. ¿Cuánto vale su frecuencia angular ω?'],
      datos: [D.omegaK],
      solucion: [{ texto: 'Se reemplaza k y m; el cociente es 100 y su raíz, 10:', ecuacion: ['ω = ', raiz(frac('200', '2')), ' = ', neg('10 rad/s')] }],
      respuesta: ['ω = ', neg('10 rad/s')] },
    { nivel: 1, titulo: 'Soltarlo más lejos',
      figura: carrito({ A: 0.1, carro: { x: 0.08, etiqueta: 'ahora desde 8 cm' } }, { crono: 'T = ?' }),
      enunciado: ['Un carrito con resorte, soltado a 5 cm del centro, tarda 0,8 s en cada vaivén. Lo sueltas ahora a 8 cm del centro. ¿Cuánto dura cada vaivén?'],
      datos: [D.periodo],
      solucion: [{ texto: 'En la fórmula del período solo están la masa y la constante del resorte, y ninguna cambió. La amplitud no aparece.', ecuacion: [TT, ' = ', cT('0,8 s'), ', igual que antes'] }],
      respuesta: [TT, ' = ', cT('0,8 s')] },
    { nivel: 2, titulo: 'La masa en gramos',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '250 g; 100 N/m' } }, { crono: 'T = ?' }),
      enunciado: ['Una pesa de 250 g oscila unida a un resorte de 100 N/m sobre una mesa lisa. ¿Cuál es su período?'],
      datos: [D.periodo, D.gramo, D.pi],
      solucion: [
        { texto: 'La masa en kilogramos: 250 g son 0,25 kg. El cociente m/k es 0,0025, y su raíz, 0,05.' },
        { texto: 'Se reemplaza en la fórmula:', ecuacion: [TT, ' = 2π · ', raiz(frac('0,25', '100')), ' = 2π · 0,05 = 0,1π s ≈ ', cT('0,31 s')] },
      ],
      respuesta: [TT, ' ≈ ', cT('0,31 s')] },
    { nivel: 2, titulo: 'La masa desde el período',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: 'm = ?' } }, { crono: 'T = 0,2π s' }),
      enunciado: ['Un carrito unido a un resorte de 50 N/m oscila con un período de 0,2π s (unos 0,63 s). ¿Cuál es la masa del carrito?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'Se divide el período entre 2π para quedarse con la raíz:', ecuacion: [raiz(frac('m', '50')), ' = ', frac('0,2π', '2π'), ' = 0,1'] },
        { texto: 'Se eleva al cuadrado y se multiplica por 50:', ecuacion: ['m = 50 · 0,1² = 50 · 0,01 = ', neg('0,5 kg')] },
      ],
      respuesta: ['m = ', neg('0,5 kg')] },
    { nivel: 2, titulo: 'La constante desde ω',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '0,3 kg; k = ?' } }),
      enunciado: ['Un bloque de 0,3 kg oscila con una frecuencia angular de 20 rad/s. ¿Cuál es la constante del resorte?'],
      datos: [D.omegaK],
      solucion: [
        { texto: 'Se eleva ω al cuadrado para quitar la raíz:', ecuacion: ['ω² = ', frac('k', 'm'), '   ;   ', '20² = 400'] },
        { texto: 'Se despeja k multiplicando por la masa:', ecuacion: ['k = 0,3 · 400 = ', neg('120 N/m')] },
      ],
      respuesta: ['k = ', neg('120 N/m')] },
    { nivel: 2, titulo: 'Cuatro veces la masa',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: 'masa × 4' } }, { crono: 'T = ?' }),
      enunciado: ['Un carrito con resorte tiene un período de 0,5 s. Le pones encima una carga, de modo que su masa total es cuatro veces la de antes. ¿Cuál es el nuevo período?'],
      datos: [D.periodo],
      solucion: [
        { texto: 'El resorte es el mismo. Si m crece cuatro veces, m/k también, y su raíz crece √4 = 2 veces.' },
        { texto: 'El período se multiplica por 2:', ecuacion: [TT, ' = 0,5 · 2 = ', cT('1 s')] },
      ],
      respuesta: [TT, ' = ', cT('1 s')] },
    { nivel: 2, titulo: 'Vaivenes por minuto',
      figura: carrito({ A: 0.1, carro: { x: -0.1, etiqueta: '300 por minuto' } }),
      enunciado: ['Una plataforma de pruebas vibra en MAS dando 300 vaivenes por minuto. ¿Cuál es su período y su frecuencia angular?'],
      datos: [D.frecuencia, D.omega, '1 min = 60 s'],
      solucion: [
        { texto: 'Primero los vaivenes por segundo: 300 entre 60 s.', ecuacion: ['f = ', frac('300', '60 s'), ' = 5 Hz', '   ;   ', TT, ' = ', frac('1', '5'), ' s = ', cT('0,2 s')] },
        { texto: 'La frecuencia angular multiplica la frecuencia por 2π:', ecuacion: ['ω = 2π · 5 = ', neg('10π rad/s'), ' ≈ 31,4 rad/s'] },
      ],
      respuesta: [TT, ' = ', cT('0,2 s'), ' y ω = ', neg('10π rad/s')] },
    // Nivel 3: correctas en C, D, A, B y E.
    { nivel: 3, titulo: 'Más masa y resorte más blando',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: 'masa × 3; k ÷ 3' } }, { crono: 'T = ?' }),
      enunciado: ['Un oscilador de masa y resorte tiene un período de 0,4 s. Se triplica la masa y se cambia el resorte por otro cuya constante es la tercera parte. ¿Cuál es el nuevo período?'],
      alternativas: ['0,4 s', '3,6 s', '1,2 s', '0,13 s', '0,69 s'],
      datos: [D.periodo],
      solucion: [
        { texto: 'El cociente m/k se multiplica por 3 por la masa y otra vez por 3 por el resorte: queda 9 veces mayor, y su raíz, 3 veces.', ecuacion: [TT, ' = 0,4 · ', raiz('9'), ' = 0,4 · 3 = ', cT('1,2 s')] },
        { texto: '0,4 s supone que los cambios se compensan; 3,6 s olvida la raíz; 0,13 s divide entre 3; 0,69 s solo cuenta la masa.' },
      ],
      respuesta: [neg('C'), ', ', cT('1,2 s')] },
    { nivel: 3, titulo: 'Una esfera en un resorte',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '500 g; 20 N/m' } }, { crono: 'T = ?' }),
      enunciado: ['Una esfera de 500 g está unida a un resorte de 20 N/m y oscila en un riel sin rozamiento. ¿Cuál es su período?'],
      alternativas: ['0,16 s', '40 s', '31,6 s', '1 s'],
      datos: [D.periodo, D.gramo, D.pi2],
      solucion: [
        { texto: 'Con la masa en kilogramos, se eleva el período al cuadrado para usar π² = 10:', ecuacion: [TT, '² = 4 · 10 · ', frac('0,5', '20'), ' = 1'] },
        { texto: 'Se saca la raíz:', ecuacion: [TT, ' = ', cT('1 s')] },
        { texto: '0,16 s olvida el 2π; 40 s invierte m y k; 31,6 s deja la masa en gramos.' },
      ],
      respuesta: [neg('D'), ', ', cT('1 s')] },
    { nivel: 3, titulo: 'La tamizadora de quinua',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: '1200 por minuto' } }),
      enunciado: ['La bandeja de una tamizadora de quinua va y viene en MAS, 1200 veces por minuto. ¿Cuál es su frecuencia angular?'],
      alternativas: ['40π rad/s', '20 rad/s', '20π rad/s', '1200 rad/s', '2400π rad/s'],
      datos: [D.frecuencia, D.omega, '1 min = 60 s'],
      solucion: [
        { texto: 'Primero la frecuencia en hertz, 1200 entre 60 s, y después por 2π:', ecuacion: ['f = ', frac('1200', '60 s'), ' = 20 Hz', '   ;   ', 'ω = 2π · 20 = ', neg('40π rad/s')] },
        { texto: '20 rad/s toma la frecuencia como si fuera ω; 20π rad/s multiplica por π y no por 2π; 1200 rad/s y 2400π rad/s no pasan los minutos a segundos.' },
      ],
      respuesta: [neg('A'), ', ', neg('40π rad/s')] },
    { nivel: 3, titulo: 'Dos carritos al mismo ritmo',
      figura: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.1, regla: reglaCm(10), carros: [{ x: 0.1, etiqueta: '2 kg; 50 N/m' }, { x: 0.1, etiqueta: '0,5 kg; k = ?' }] }, estado: {} },
      enunciado: ['Un carrito de 2 kg oscila con un resorte de 50 N/m. ¿Qué constante debe tener el resorte de otro carrito, de 0,5 kg, para que oscile con el mismo período?'],
      alternativas: ['200 N/m', '12,5 N/m', '50 N/m', '25 N/m', '100 N/m'],
      datos: [D.periodo],
      solucion: [
        { texto: 'El mismo período pide el mismo cociente m/k:', ecuacion: [frac('2', '50'), ' = ', frac('0,5', 'k'), '   ;   ', 'k = ', frac('50 · 0,5', '2'), ' = ', neg('12,5 N/m')] },
        { texto: '200 N/m invierte el cociente; 50 N/m usa el mismo resorte con otra masa; 25 N/m y 100 N/m dividen o multiplican por 2.' },
      ],
      respuesta: [neg('B'), ', ', neg('12,5 N/m')] },
    { nivel: 3, titulo: 'Una carga desconocida',
      figura: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: 'm = ?' } }, { crono: '0,6 s y 1 s' }),
      enunciado: ['Un carrito de masa desconocida oscila con un resorte y tarda 0,6 s por vaivén. Con 1 kg más encima, con el mismo resorte, tarda 1 s. ¿Cuál es la masa del carrito?'],
      alternativas: ['1,5 kg', '1 kg', '0,36 kg', '0,6 kg', 'unos 0,56 kg'],
      datos: [D.periodo],
      solucion: [
        { texto: 'El resorte es el mismo, así que el cuadrado de la razón de períodos es la razón de masas:', ecuacion: ['(', frac('1', '0,6'), ')² = ', frac('m + 1', 'm'), '   ;   ', frac('25', '9'), ' = ', frac('m + 1', 'm')] },
        { texto: 'Se multiplica en cruz y se despeja:', ecuacion: ['25 · m = 9 · m + 9', '   ;   ', 'm = ', frac('9', '16'), ' kg ≈ ', neg('0,56 kg')] },
        { texto: '1,5 kg olvida elevar al cuadrado; 1 kg es la carga; 0,36 kg toma el período al cuadrado como masa; 0,6 kg toma el período como masa.' },
      ],
      respuesta: [neg('E'), ', unos ', neg('0,56 kg')] },
  ];

  // Así se resuelve y Ahora tú: período desde m y k (con π), ω desde vaivenes contados, y factores de examen.
  const MK = [[0.4, 40], [1, 100], [0.25, 100], [2, 50], [0.9, 10], [0.5, 200], [0.16, 4], [3, 300], [0.08, 2], [1.6, 10]];
  function casoPeriodo(tipo, r, resuelto) {
    if (tipo === 0) {
      const [m, k] = r.de(resuelto ? MK.slice(0, 5) : MK.slice(5));
      const raizMK = Math.sqrt(m / k), q = 2 * raizMK;           // T = q · π
      const gr = r.de([false, true]);
      return { tipo, m, k, raizMK, q, gramos: gr && m < 1 };
    }
    if (tipo === 1) {
      return elegir(() => {
        const n = r.de(resuelto ? [12, 15, 30] : [10, 20, 24, 40, 60]), t = r.de(resuelto ? [3, 5, 6] : [4, 8, 10, 12, 15]);
        const fr = n / t, w = 2 * fr;                             // ω = w · π
        return exacto(fr, 2) && t !== n && new Set([w, fr, 2 * t / n].map(v => f(v))).size === 3 && { tipo, n, t, fr, w };
      });
    }
    return elegir(() => {
      const [pm, pk] = r.de(resuelto ? [[2, 0.5], [9, 1], [1, 4]] : [[4, 1], [3, 1 / 3], [1, 9], [8, 2], [2, 8]]);
      const T0 = r.de(resuelto ? [0.3, 0.6, 1.2] : [0.4, 0.5, 0.8, 1.5, 2]), fac = Math.sqrt(pm / pk), Tn = T0 * fac;
      return exacto(Tn) && distintos(Tn, v => f(v), T0 * pm / pk, T0 * Math.sqrt(pk / pm), T0 * Math.sqrt(pm)) && { tipo, pm, pk, T0, fac, Tn };
    });
  }
  const veces = q => (q === 1 / 3 ? 'la tercera parte' : q < 1 ? `la ${q === 0.5 ? 'mitad' : 'cuarta parte'}` : q === 1 ? 'igual' : `${f(q)} veces`);
  const cambioTxt = (pm, pk) => `${pm === 1 ? 'La masa no cambia' : pm < 1 ? `La masa queda en ${veces(pm)}` : `La masa se multiplica por ${f(pm)}`} y ${pk === 1 ? 'el resorte es el mismo' : pk < 1 ? `la constante del resorte queda en ${veces(pk)}` : `la constante del resorte se multiplica por ${f(pk)}`}`;

  const periodoResorte = {
    id: 'periodo-resorte',
    titulo: 'Período del resorte',
    pregunta: '¿De qué depende cuánto tarda cada vaivén?',
    temas: ['Movimiento periódico y oscilatorio', 'Masa-resorte horizontal y vertical'],
    pieza: 'fis-mas',
    aprendizaje: 'T = 2π · √(m/k): el período depende de la masa y del resorte, no de la amplitud; cuadruplicar la masa duplica el período.',
    actividad: 'Cambiar la masa del carrito y el resorte, y cronometrar cada vaivén.',
    lee: {
      tarjetas: [
        { titulo: 'Un vaivén completo', texto: ['Una oscilación es un vaivén completo: el carrito sale de un extremo, llega al otro y vuelve a donde salió. Lo que dura se llama período, ', TT, '. Como cada oscilación dura lo mismo, es un movimiento periódico.'],
          dibujo: carrito({ A: 0.1, carro: { x: 0.1, fantasmas: [{ x: -0.1, t: 'otro extremo' }] } }) },
        { titulo: 'Cronometrar bien', texto: ['Un vaivén es muy rápido para medirlo con la mano. Por eso se cuentan diez y se divide el tiempo entre diez. La frecuencia f, que ya conoces del movimiento circular, dice cuántos vaivenes caben en un segundo.'],
          ecuacion: ['10 vaivenes en 7 s:   ', TT, ' = 0,7 s'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia la masa m del carrito y la constante k del resorte. El cronómetro muestra el período. Mira qué lo alarga y qué lo acorta, y cuánto.'] },
      ],
    },
    ejemplos: EJEMPLOS_PERIODO,
    juega: {
      pieza: 'fis-mas',
      consigna: 'El carrito se suelta a 10 cm del centro y oscila solo, en cámara lenta. Elige su masa y su resorte.',
      mision: {
        texto: 'Haz que cada vaivén dure el doble que al empezar.',
        // Al empezar, 0,5 kg y 50 N/m: 0,63 s. El doble pide m/k cuatro veces mayor: 2 kg con 50 N/m o 1 kg con 25 N/m.
        logrado: val => Math.abs(crono(val) - 2 * T2_0) < 1e-9,
        bien: 'Listo: el doble de período pidió cuatro veces más masa por cada N/m del resorte.',
        pista: 'Duplicar la masa no basta: prueba con más masa o con un resorte más blando.',
      },
      voz: '¿Qué alarga el vaivén: más masa o un resorte más duro?',
      leyenda: [
        { s: 'm', t: 'masa del carrito' },
        { s: 'k', t: 'constante del resorte: más grande, más duro' },
        { s: TT, t: 'período: lo que dura un vaivén completo' },
      ],
      controles: [
        { id: 'm', etiqueta: 'Masa, m', opciones: [{ valor: 0.25, texto: '0,25 kg' }, { valor: 0.5, texto: '0,5 kg' }, { valor: 1, texto: '1 kg' }, { valor: 2, texto: '2 kg' }], inicio: 0.5 },
        { id: 'k', etiqueta: 'Resorte, k', opciones: [{ valor: 25, texto: '25 N/m' }, { valor: 50, texto: '50 N/m' }, { valor: 100, texto: '100 N/m' }], inicio: 50 },
        { id: 't', etiqueta: 't', min: 0, max: 6, paso: 0.02, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.4, modo: 'repite' } },
      ],
      dibujo: val => carrito({ A: 0.1, carro: { x: 0.1 * Math.cos(fase2(val)) } }, { crono: `T = ${f(crono(val))} s` }),
      // La lectura enuncia la relación entre lo que se cronometra y el período.
      lectura: val => [`10 vaivenes duran ${f(10 * crono(val), 1)}\u00a0s: `, TT, ` ≈ ${f(crono(val))}\u00a0s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con el mismo carrito y el mismo resorte, lo sueltas ahora desde el doble de lejos: a 20 cm del centro en vez de 10 cm. ¿Cuánto dura cada vaivén?',
      datos: ['Soltado a 10 cm del centro, cada vaivén dura 0,63 s', 'Sin rozamiento'],
      opciones: [
        { id: 'c', texto: 'Lo mismo: 0,63 s', correcta: true },
        { id: 'doble', texto: 'El doble, 1,26 s: recorre el doble', error: 'O1',
          siFuera: 'Es cierto que recorre el doble de camino. Pero el resorte, el doble de estirado, lo empuja el doble y lo lleva el doble de rápido: las dos cosas se compensan.' },
        { id: 'raiz', texto: 'Un poco más: unos 0,89 s', error: 'OS-RAIZ-AMPLITUD',
          siFuera: 'Una raíz cuadrada sí aparece en el período, pero con la masa y el resorte, no con la distancia desde donde lo sueltas.' },
        { id: 'mitad', texto: 'La mitad, 0,31 s: el resorte tira más', error: 'OS-TIRA-MAS',
          siFuera: 'Es cierto que el resorte tira el doble. Pero también tiene el doble de camino por recorrer, y con eso tarda lo mismo.' },
      ],
      dibujo: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.2, regla: reglaCm(20), carros: [{ x: 0.1, etiqueta: 'desde 10 cm: 0,63 s' }, { x: 0.2, etiqueta: 'desde 20 cm: ?' }] }, estado: {} },
      revelar: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.2, regla: reglaCm(20), carros: [{ x: 0.1, etiqueta: 'desde 10 cm: 0,63 s' }, { x: 0.2, etiqueta: 'desde 20 cm: 0,63 s' }] }, estado: {} },
      coincide: 'Coincide: el doble de camino, hecho con el doble de rapidez, toma el mismo tiempo. El período no depende de la amplitud.',
    },
    mira: {
      haz: ['Espera un momento', 'Espera a que crucen el centro', 'Espera la vuelta entera', 'Ponle cuatro veces la masa'],
      pieza: 'fis-mas',
      datos: { pasos: [0, 1 / 8, 1 / 4, 1, 1].map((u, i) => ({ escena: 'resorte', A: 0.2, regla: reglaCm(20), escalaF: 4, textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }],
        crono: ['t = 0', 't ≈ 0,08 s', 't ≈ 0,16 s', 't ≈ 0,63 s', 'm × 4: T ≈ 1,26 s'][i],
        carros: [0.1, 0.2].map(A0 => ({ x: A0 * Math.cos(2 * PI * u), F: i === 0 ? -50 * A0 : undefined, textoF: `F = −${f(50 * A0)} N`, etiqueta: `desde ${f(A0 * 100)} cm` })) })) },
      pasos: [
        { estado: { paso: 0 }, texto: 'El de 20 cm empieza el doble de lejos, y el resorte lo empuja el doble de fuerte: 10 N en vez de 5 N. Con la misma masa, su aceleración también es el doble.', ecuacion: [FF, ' = −50 · 0,2 = −10 N'] },
        { estado: { paso: 1 }, texto: 'Un momento después, cada uno recorrió la misma fracción de su camino: el de 20 cm hizo el doble de camino en el mismo tiempo.' },
        { estado: { paso: 2 }, texto: 'Los dos llegan juntos al centro, a un cuarto de vaivén. El de 20 cm pasa con el doble de rapidez.' },
        { estado: { paso: 3 }, texto: 'Vuelven juntos a donde salieron: el mismo período. Solo cuentan la masa y el resorte: más masa lo hace lento; un resorte más duro, rápido.', ecuacion: [TT, ' = 2π · ', raiz(frac('0,5', '50')), ' = 0,2π s ≈ 0,63 s'] },
        { estado: { paso: 4 }, texto: 'Con cuatro veces la masa, el período no crece cuatro veces sino dos, porque va con la raíz de m/k.', ecuacion: [TT, ' = 2π · ', raiz(frac('2', '50')), ' = 0,4π s ≈ 1,26 s'] },
      ],
    },
    regla: {
      texto: 'El período, lo que dura un vaivén completo, depende solo de la masa y del resorte: más masa lo hace más lento y un resorte más duro, más rápido. No depende de la amplitud. Como va con la raíz de m/k, cuadruplicar la masa duplica el período. La frecuencia es su inversa, y ω vale 2π veces la frecuencia.',
      ecuacion: [TT, ' = 2π · ', raiz(frac('m', 'k')), '   ·   ', 'ω = ', raiz(frac('k', 'm'))],
      condicion: 'el resorte es ideal (cumple F = −k · x y su masa es muy pequeña frente a la del carrito) y no hay rozamiento.',
      voz: 'Más masa, más lento; resorte más duro, más rápido; la amplitud no importa.',
      dibujo: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.2, regla: reglaCm(20), crono: 'T ≈ 0,63 s', textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }], carros: [{ x: 0.1, etiqueta: 'desde 10 cm' }, { x: 0.2, etiqueta: 'desde 20 cm' }] }, estado: {} },
    },
    mundo: {
      hecho: 'En el espacio, la masa se medía con un vaivén',
      parrafos: [
        'En la estación espacial Skylab, entre 1973 y 1974, una balanza común no servía: en órbita todo cae junto y nada aprieta el platillo. Para cuidar su salud, cada astronauta se sentaba en una silla montada sobre resortes que lo hacía ir y venir.',
        ['La silla medía cuánto tardaba cada vaivén, y ese tiempo no depende del peso, sino de la masa que el resorte tiene que mover:',
          { linea: [TT, ' = 2π · ', raiz(frac('m', 'k'))] },
          'Con la constante del resorte conocida, del período sale la masa del astronauta, día tras día.'],
      ],
      pregunta: {
        texto: 'Un astronauta perdió masa durante la misión. Al sentarse otra vez en la misma silla, ¿cómo es el período de su vaivén?',
        opciones: [
          { id: 'c', texto: 'Más corto que antes', correcta: true },
          { id: 'igual', texto: 'Igual: en órbita no pesa nada', error: 'OS-SIN-PESO',
            siFuera: 'Es cierto que en órbita no aprieta la balanza. Pero el período depende de la masa, que sí cambió, y no del peso.' },
          { id: 'largo', texto: 'Más largo: el resorte lo mueve menos', error: 'OS-INV-MASA',
            siFuera: 'El resorte es el mismo, pero ahora mueve menos masa: la acelera más y la lleva y trae más rápido, no más lento.' },
          { id: 'nada', texto: 'No oscila: sin gravedad no hay vaivén', error: 'OS-SIN-G',
            siFuera: 'Un péndulo sí necesita la gravedad, pero el resorte no: lo que lo hace ir y venir es su propio empujón hacia el centro.' },
        ],
        porque: 'El período va con la raíz de la masa sobre la constante: con menos masa y el mismo resorte, cada vaivén dura menos. Por eso la silla nota el cambio.',
      },
      fuente: 'Smithsonian National Air and Space Museum, «Measurement Device, Body Mass, Skylab» (M172).',
    },
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoPeriodo(sm % 3, r, true);
        if (q.tipo === 0) {
          const mt = q.gramos ? `${f(q.m * 1000, 0)} g` : `${f(q.m)} kg`;
          return {
            enunciado: [`Un carrito de ${mt} oscila unido a un resorte de ${f(q.k)} N/m, sin rozamiento. ¿Cuánto dura cada vaivén completo?`],
            datos: q.gramos ? [D.periodo, D.gramo, D.pi] : [D.periodo, D.pi],
            dibujo: carrito({ A: 0.1, carro: { x: 0.1, etiqueta: `${mt}; ${f(q.k)} N/m` } }, { crono: 'T = ?' }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el período ', TT, ': lo que dura un vaivén completo.'] },
              { tipo: 'datos', texto: `La masa, ${f(q.m)} kg${q.gramos ? ` (${mt})` : ''}, y la constante del resorte, ${f(q.k)} N/m.` },
              { tipo: 'regla', texto: 'El período de un resorte depende solo de la masa y de la constante:', ecuacion: [TT, ' = 2π · ', raiz(frac('m', 'k'))] },
              { tipo: 'cuentas', texto: `El cociente m/k es ${f(q.m / q.k, 4)} y su raíz, ${f(q.raizMK)}:`, ecuacion: [TT, ` = 2π · ${f(q.raizMK)} = ${pis(q.q)} s ≈ `, cT(`${f(q.q * PI)} s`)] },
              { tipo: 'sentido', texto: 'Segundos para un vaivén de un carrito de juguete: tiene sentido. Con un resorte más duro tardaría menos.' },
            ],
            respuesta: [TT, ` = ${pis(q.q)} s ≈ `, cT(`${f(q.q * PI)} s`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Cuentas que una pesa con resorte da ${q.n} vaivenes completos en ${q.t} s. ¿Cuál es su frecuencia angular ω?`],
            datos: [D.frecuencia, D.omega],
            dibujo: carrito({ A: 0.1, carro: { x: 0.1 } }, { crono: `${q.n} en ${q.t} s` }),
            pasos: [
              { tipo: 'pide', texto: 'Piden la frecuencia angular, en radianes por segundo.' },
              { tipo: 'datos', texto: `${q.n} vaivenes en ${q.t} s.` },
              { tipo: 'regla', texto: 'La frecuencia son los vaivenes por segundo, y la frecuencia angular es 2π veces la frecuencia, porque cada vaivén son 2π radianes.', ecuacion: ['ω = 2π · f'] },
              { tipo: 'cuentas', texto: 'Primero la frecuencia; después, por 2π:', ecuacion: ['f = ', frac(String(q.n), `${q.t} s`), ` = ${f(q.fr)} Hz`, '   ;   ', `ω = 2π · ${f(q.fr)} = `, neg(`${pis(q.w)} rad/s`)] },
              { tipo: 'sentido', texto: 'ω siempre es más de seis veces la frecuencia, porque 2π vale un poco más de 6.' },
            ],
            respuesta: ['ω = ', neg(`${pis(q.w)} rad/s`)],
          };
        }
        return {
          enunciado: [`Un oscilador de masa y resorte tiene un período de ${f(q.T0)} s. ${cambioTxt(q.pm, q.pk)}. ¿Cuál es el nuevo período?`],
          datos: [D.periodo],
          pasos: [
            { tipo: 'pide', texto: 'Piden el período después de los cambios.' },
            { tipo: 'datos', texto: `Antes, ${f(q.T0)} s. ${cambioTxt(q.pm, q.pk)}.` },
            { tipo: 'regla', texto: 'El período va con la raíz del cociente m/k: se mira cuántas veces cambia ese cociente y se saca la raíz.', ecuacion: [TT, ' = 2π · ', raiz(frac('m', 'k'))] },
            { tipo: 'cuentas', texto: `El cociente m/k queda multiplicado por ${f(q.pm / q.pk)}, y su raíz es ${f(q.fac)}:`, ecuacion: [TT, ` = ${f(q.T0)} · ${f(q.fac)} = `, cT(`${f(q.Tn)} s`)] },
            { tipo: 'sentido', texto: q.Tn > q.T0 ? 'Creció: más masa por cada N/m del resorte hace el vaivén más lento.' : 'Bajó: menos masa por cada N/m del resorte hace el vaivén más rápido.' },
          ],
          respuesta: [TT, ' = ', cT(`${f(q.Tn)} s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoPeriodo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const mt = q.gramos ? `${f(q.m * 1000, 0)} g` : `${f(q.m)} kg`;
          return {
            pregunta: [`Una pesa de ${mt} oscila unida a un resorte de ${f(q.k)} N/m sobre una mesa lisa. ¿Cuál es su período?`],
            datos: q.gramos ? [D.periodo, D.gramo] : [D.periodo],
            opciones: opciones(q.q, [
              { id: 'inv', valor: 2 * Math.sqrt(q.k / q.m), error: 'OS-INVIERTE', siFuera: t => `La fórmula es la correcta, pero dentro de la raíz va m/k, no k/m. Invertido sale ${t} s.` },
              { id: 'sin-raiz', valor: 2 * q.m / q.k, error: 'OS-SIN-RAIZ', siFuera: t => `Usar m/k está bien, pero falta la raíz cuadrada. Sin ella sale ${t} s.` },
              { id: 'medio', valor: q.q / 2, error: 'OS-MEDIO-T', siFuera: t => `La raíz está bien, pero el período completo lleva 2π, no solo π. ${t} s es lo que tarda en ir de un extremo al otro.` },
            ], v => `${pis(v)} s`),
            solucion: { texto: 'Se reemplaza la masa en kilogramos y la constante en la fórmula del período:', ecuacion: [TT, ` = 2π · ${f(q.raizMK)} = `, cT(`${pis(q.q)} s`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Una plataforma vibra en MAS y da ${q.n} vaivenes completos en ${q.t} s. ¿Cuál es su frecuencia angular?`],
            datos: [D.frecuencia, D.omega],
            opciones: opciones(q.w, [
              { id: 'f', texto: `${f(q.fr)} rad/s`, error: 'OS-F-COMO-OMEGA', siFuera: `La frecuencia está bien calculada, pero ω es 2π veces la frecuencia. ${f(q.fr)} es f, en Hz, escrita como si fuera ω.` },
              { id: 'T', valor: 2 * q.t / q.n, error: 'OS-PERIODO', siFuera: t => `Multiplicar por 2π está bien, pero lo que va es la frecuencia, vaivenes por segundo, no segundos por vaivén. Así sale ${t}.` },
              { id: 'pi', valor: q.fr, error: 'OS-SOLO-PI', siFuera: t => `Multiplicar la frecuencia está bien, pero por 2π, porque un vaivén entero son 2π radianes. Con π sola sale ${t}.` },
            ], v => `${pis(v)} rad/s`),
            solucion: { texto: 'Vaivenes por segundo, y después por 2π:', ecuacion: [`f = ${q.n} / ${q.t} = ${f(q.fr)} Hz`, '   ;   ', `ω = 2π · ${f(q.fr)} = `, neg(`${pis(q.w)} rad/s`)] },
          };
        }
        return {
          pregunta: [`Un oscilador de masa y resorte tiene un período de ${f(q.T0)} s. ${cambioTxt(q.pm, q.pk)}. ¿Cuál es el nuevo período?`],
          datos: [D.periodo],
          opciones: opciones(q.Tn, [
            { id: 'sin-raiz', valor: q.T0 * q.pm / q.pk, error: 'OS-SIN-RAIZ', siFuera: t => `Ver cuánto cambia m/k está bien, pero el período va con su raíz. Sin la raíz sale ${t}.` },
            { id: 'inv', valor: q.T0 * Math.sqrt(q.pk / q.pm), error: 'OS-INVIERTE', siFuera: t => `Sacar la raíz está bien, pero del cociente m/k, no de k/m. Al revés sale ${t}.` },
            { id: 'solo-m', valor: q.T0 * Math.sqrt(q.pm), error: 'OS-SOLO-MASA', siFuera: t => `La raíz está bien, pero también cambió el resorte, o faltó mirarlo. Contando solo la masa sale ${t}.` },
            { id: 'igual', valor: q.T0, error: 'OS-COMPENSA', siFuera: t => `Es cierto que el período depende de m y de k, pero estos cambios no se compensan: el cociente m/k sí cambió. ${t} sería el de antes.` },
          ], v => `${f(v)} s`),
          solucion: { texto: `El cociente m/k se multiplica por ${f(q.pm / q.pk)}; el período, por su raíz:`, ecuacion: [TT, ` = ${f(q.T0)} · ${f(q.fac)} = `, cT(`${f(q.Tn)} s`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 3: resorte vertical. Una pesa colgada de un resorte de 50 N/m; cambia la pesa; se ve el estiramiento δ.
  // Se reserva: si el período colgado es el mismo que acostado (Predice).
  // =====================================================================================================================
  const K3 = 50;
  // escena vertical: x positiva hacia abajo, escala 600 px por metro (δ hasta 10 cm cabe en el lienzo).
  const colgado = (o, extra = {}) => ({ pieza: 'fis-mas', datos: Object.assign({ escena: 'vertical', escala: o.escala || 600, delta: o.delta, x: o.x || 0, pesa: o.pesa, textoDelta: o.textoDelta, textoNat: o.textoNat, sinPesa: o.sinPesa, fuerzas: o.fuerzas, A: o.A, regla: o.regla }, extra), estado: {} });
  const T3_0 = periodo(0.4, K3);                        // ≈ 0,56 s

  // Ejemplos de la idea 3. Cuentas rehechas aparte (cuentas.js): 0,5 · 10/100; 0,2 · 10/0,04; 2π√(1/100) = 0,2π;
  // 30 + 0,6 · 10/60 · 100; 2π√(0,025/10) = 0,1π; 3/0,06 y 2π√(0,3/50) ≈ 0,49; 8 ± 3; 50 · 0,14; 0,4 · √2 ≈ 0,57;
  // 40 · 0,06/0,25; T² = 40 · 0,04/10; 0,3 · 10/0,03; 10 · 0,4²/40; 2 · 0,5 · 10/50.
  const EJEMPLOS_VERTICAL = [
    { nivel: 1, titulo: 'Cuánto se estira',
      figura: colgado({ delta: 0.05, pesa: '0,5 kg', textoDelta: 'δ = ?', textoNat: 'sin pesa' }),
      enunciado: ['Cuelgas una pesa de 0,5 kg de un resorte de 100 N/m y la dejas quieta. ¿Cuánto se estiró el resorte?'],
      datos: [D.colgado, D.g],
      solucion: [{ texto: 'Quieta, el resorte sostiene justo el peso: k · δ = m · g. Se despeja δ y se pasa a centímetros:', ecuacion: [DL, ' = ', frac('0,5 · 10', '100'), ' = 0,05 m = ', cL('5 cm')] }],
      respuesta: [DL, ' = ', cL('5 cm')] },
    { nivel: 1, titulo: 'La constante desde el estiramiento',
      figura: colgado({ delta: 0.04, pesa: '0,2 kg', textoDelta: 'δ = 4 cm', textoNat: 'sin pesa' }),
      enunciado: ['Una pesa de 0,2 kg colgada de un resorte lo estira 4 cm y queda quieta. ¿Cuánto vale la constante del resorte?'],
      datos: [D.colgado, D.g, D.cm],
      solucion: [{ texto: 'El resorte sostiene el peso, 2 N, con 4 cm de estiramiento, que son 0,04 m:', ecuacion: ['k = ', frac('m · g', DL), ' = ', frac('2 N', '0,04 m'), ' = ', neg('50 N/m')] }],
      respuesta: ['k = ', neg('50 N/m')] },
    { nivel: 1, titulo: 'El período colgado',
      figura: colgado({ delta: 0.1, pesa: '1 kg', A: 0.03, regla: true, textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: '1 kg; 100 N/m; T = ?' }] }),
      enunciado: ['Una pesa de 1 kg cuelga de un resorte de 100 N/m. La bajas un poco y la sueltas. ¿Cuál es su período?'],
      datos: [D.periodo, D.pi],
      solucion: [{ texto: 'Colgado, el período es el mismo que acostado: solo dependen de m y k. El cociente m/k vale 0,01 y su raíz, 0,1:', ecuacion: [TT, ' = 2π · 0,1 = 0,2π s ≈ ', cT('0,63 s')] }],
      respuesta: [TT, ' ≈ ', cT('0,63 s')] },
    { nivel: 1, titulo: 'Acostado o colgado',
      figura: colgado({ delta: 0.06, pesa: 'm', textoDelta: 'δ', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'acostado: 0,9 s; colgado: ?' }] }),
      enunciado: ['Un resorte con una pesa oscila acostado sobre una mesa lisa con un período de 0,9 s. Si lo cuelgas del techo con la misma pesa, ¿cuál es su período?'],
      datos: [D.periodo],
      solucion: [{ texto: 'La fórmula del período no tiene g: el peso solo corre el centro del vaivén. La masa y el resorte son los mismos.', ecuacion: [TT, ' = ', cT('0,9 s'), ', igual que acostado'] }],
      respuesta: [TT, ' = ', cT('0,9 s')] },
    { nivel: 1, titulo: 'El largo con la pesa',
      figura: colgado({ delta: 0.1, pesa: '0,6 kg', textoDelta: 'δ = ?', textoNat: 'mide 30 cm' }),
      enunciado: ['Un resorte de 60 N/m mide 30 cm sin carga. Le cuelgas una pesa de 0,6 kg y la dejas quieta. ¿Cuánto mide ahora el resorte?'],
      datos: [D.colgado, D.g],
      solucion: [{ texto: 'Primero el estiramiento: el resorte sostiene 6 N.', ecuacion: [DL, ' = ', frac('6', '60'), ' = 0,1 m = 10 cm'] },
        { texto: 'Se suma al largo natural:', ecuacion: ['30 + 10 = ', neg('40 cm')] }],
      respuesta: ['Mide ', neg('40 cm')] },
    { nivel: 2, titulo: 'El período sin la masa',
      figura: colgado({ delta: 0.025, pesa: '?', textoDelta: 'δ = 2,5 cm', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'T = ?' }] }),
      enunciado: ['No sabes la masa de una pesa ni la constante del resorte, pero ves que al colgarla el resorte se estira 2,5 cm. ¿Cuál será el período si la haces oscilar?'],
      datos: [D.periodoD, D.g, D.cm, D.pi],
      solucion: [
        { texto: 'El estiramiento en metros es 0,025 m.' },
        { texto: 'Se reemplaza en la fórmula con el estiramiento:', ecuacion: [TT, ' = 2π · ', raiz(frac('0,025', '10')), ' = 2π · 0,05 = 0,1π s ≈ ', cT('0,31 s')] },
      ],
      respuesta: [TT, ' ≈ ', cT('0,31 s')] },
    { nivel: 2, titulo: 'Gramos y centímetros',
      figura: colgado({ delta: 0.06, pesa: '300 g', textoDelta: 'δ = 6 cm', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'T = ?' }] }),
      enunciado: ['Una pesa de 300 g estira 6 cm un resorte al colgarla. ¿Cuál es la constante del resorte y cuál el período con que oscila la pesa?'],
      datos: [D.colgado, D.periodo, D.g, D.gramo, D.cm],
      solucion: [
        { texto: 'El peso, m · g, es de 3 N, y el estiramiento, 0,06 m:', ecuacion: ['k = ', frac('3 N', '0,06 m'), ' = ', neg('50 N/m')] },
        { texto: 'El período, con la masa en kilogramos:', ecuacion: [TT, ' = 2π · ', raiz(frac('0,3', '50')), ' ≈ ', cT('0,49 s')] },
      ],
      respuesta: ['k = ', neg('50 N/m'), ' y ', TT, ' ≈ ', cT('0,49 s')] },
    { nivel: 2, titulo: 'Entre qué largos oscila',
      figura: colgado({ delta: 0.08, x: 0.03, pesa: 'm', textoDelta: 'δ = 8 cm', A: 0.03, regla: true, textoNat: 'sin pesa' }),
      enunciado: ['Una pesa cuelga quieta de un resorte estirado 8 cm. La bajas 3 cm más y la sueltas. ¿Entre qué estiramientos va y viene el resorte?'],
      datos: [['La pesa oscila alrededor del equilibrio, la misma distancia ', A, ' a cada lado']],
      solucion: [
        { texto: 'El equilibrio está con el resorte estirado 8 cm, y la pesa se aparta 3 cm de ahí: la amplitud es 3 cm.' },
        { texto: 'Va y viene 3 cm a cada lado del equilibrio:', ecuacion: ['8 − 3 = 5 cm', '   ;   ', '8 + 3 = 11 cm'] },
      ],
      respuesta: ['Entre ', neg('5 cm'), ' y ', neg('11 cm'), ' de estiramiento'] },
    { nivel: 2, titulo: 'El empujón en lo más bajo',
      figura: colgado({ delta: 0.1, x: 0.04, pesa: '0,5 kg', textoDelta: 'δ = 10 cm', A: 0.04, regla: true, textoNat: 'sin pesa' }),
      enunciado: ['Una pesa de 0,5 kg cuelga de un resorte de 50 N/m. La bajas 4 cm desde el equilibrio y la sueltas. ¿Con qué fuerza tira el resorte en el punto más bajo?'],
      datos: [D.colgado, D.g, ['Fuerza del resorte: k por todo su estiramiento desde el largo natural']],
      solucion: [
        { texto: 'En el equilibrio el resorte ya está estirado:', ecuacion: [DL, ' = ', frac('0,5 · 10', '50'), ' = 0,1 m'] },
        { texto: 'En lo más bajo, a ese estiramiento se suman los 4 cm que la bajaste:', ecuacion: [FF, ' = 50 · (0,1 + 0,04) = 50 · 0,14 = ', cF('7 N')] },
      ],
      respuesta: [FF, ' = ', cF('7 N'), ', hacia arriba'] },
    { nivel: 2, titulo: 'El doble de pesa',
      figura: colgado({ delta: 0.08, pesa: '2m', textoDelta: 'δ = ?', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'T = ?' }] }),
      enunciado: ['Con una pesa, un resorte se estira 4 cm y oscila con un período de 0,4 s. Con una pesa del doble de masa en el mismo resorte, ¿cuánto se estira y cuál es su período?'],
      datos: [D.colgado, D.periodoD],
      solucion: [
        { texto: 'El estiramiento es proporcional a la masa: el doble de masa, el doble de estiramiento, 8 cm.' },
        { texto: 'El período va con la raíz de δ, que se duplicó:', ecuacion: [TT, ' = 0,4 · √2 ≈ ', cT('0,57 s')] },
      ],
      respuesta: [DL, ' = ', cL('8 cm'), ' y ', TT, ' ≈ ', cT('0,57 s')] },
    // Nivel 3: correctas en D, A, C, B y D.
    { nivel: 3, titulo: 'La gravedad del lugar',
      figura: colgado({ delta: 0.06, pesa: 'm', textoDelta: 'δ = 6 cm', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'T = 0,5 s; g = ?' }] }),
      enunciado: ['En un laboratorio, una pesa colgada estira 6 cm un resorte. Al hacerla oscilar, su período es 0,5 s. ¿Qué valor de g da esta medición?'],
      alternativas: ['4,8 m/s²', '960 m/s²', '0,1 m/s²', '9,6 m/s²', '2,4 m/s²'],
      datos: [D.periodoD, D.pi2, D.cm],
      solucion: [
        { texto: 'Se eleva al cuadrado la fórmula y se despeja g, con δ en metros:', ecuacion: ['g = ', frac(['4π² · ', DL], [TT, '²']), ' = ', frac('4 · 10 · 0,06', '0,25'), ' = ', neg('9,6 m/s²')] },
        { texto: '4,8 m/s² no eleva el período al cuadrado; 960 m/s² deja δ en centímetros; 0,1 m/s² invierte la fracción; 2,4 m/s² olvida dividir entre T².' },
      ],
      respuesta: [neg('D'), ', g = ', neg('9,6 m/s²')] },
    { nivel: 3, titulo: 'La balanza de resorte',
      figura: colgado({ delta: 0.04, pesa: '2 kg', textoDelta: 'δ = 4 cm', textoNat: 'sin carga' }, { textos: [{ x: 8, y: 210, t: 'T = ?' }] }),
      enunciado: ['En el mercado, al colgar 2 kg de una balanza de resorte, el gancho baja 4 cm. Si la carga queda rebotando, ¿con qué período lo hace?'],
      alternativas: ['0,4 s', '0,16 s', '4 s', '1,26 s'],
      datos: [D.periodoD, D.g, D.pi2],
      solucion: [
        { texto: 'Basta el estiramiento: se eleva la fórmula al cuadrado, con δ en metros.', ecuacion: [TT, '² = 4 · 10 · ', frac('0,04', '10'), ' = 0,16', '   ;   ', TT, ' = ', cT('0,4 s')] },
        { texto: '0,16 s es T² sin la raíz; 4 s deja los 4 cm sin pasar a metros; 1,26 s olvida dividir entre g.' },
      ],
      respuesta: [neg('A'), ', ', cT('0,4 s')] },
    { nivel: 3, titulo: 'Dos pesas en el mismo resorte',
      figura: colgado({ delta: 0.08, pesa: 'm + 300 g', textoDelta: 'δ = 8 cm', textoNat: 'sin pesa' }),
      enunciado: ['Con una pesa, un resorte queda estirado 5 cm. Le agregas 300 g más y queda estirado 8 cm. ¿Cuánto vale la constante del resorte?'],
      alternativas: ['37,5 N/m', '60 N/m', '100 N/m', '10 N/m'],
      datos: [D.colgado, D.g, D.gramo, D.cm],
      solucion: [
        { texto: 'Los 300 g de más pesan 3 N y estiraron el resorte 3 cm más, que son 0,03 m:', ecuacion: ['k = ', frac('3 N', '0,03 m'), ' = ', neg('100 N/m')] },
        { texto: '37,5 N/m divide los 3 N entre todo el estiramiento; 60 N/m, entre el primero; 10 N/m olvida la g.' },
      ],
      respuesta: [neg('C'), ', ', neg('100 N/m')] },
    { nivel: 3, titulo: 'De la frecuencia al estiramiento',
      figura: colgado({ delta: 0.04, pesa: 'm', textoDelta: 'δ = ?', textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'f = 2,5 Hz' }] }),
      enunciado: ['Una pesa colgada de un resorte oscila con una frecuencia de 2,5 Hz. ¿Cuánto se había estirado el resorte al colgarla?'],
      alternativas: ['10 cm', '4 cm', '156 cm', '25 cm'],
      datos: [D.periodoD, D.frecuencia, D.g, D.pi2],
      solucion: [
        { texto: 'El período es la inversa de la frecuencia, 0,4 s. Se despeja δ de la fórmula al cuadrado, con π² = 10:', ecuacion: [DL, ' = ', frac('10 · 0,4²', '4 · 10'), ' = 0,04 m = ', cL('4 cm')] },
        { texto: '10 cm no eleva el período al cuadrado; 156 cm usa la frecuencia como período; 25 cm divide entre 2π en vez de 4π².' },
      ],
      respuesta: [neg('B'), ', ', cL('4 cm')] },
    { nivel: 3, titulo: 'Soltada desde el largo natural',
      figura: colgado({ delta: 0.1, x: -0.1, pesa: '0,5 kg', textoDelta: 'δ', A: 0.1, regla: true, textoNat: 'sin pesa' }),
      enunciado: ['Una pesa de 0,5 kg se sujeta del extremo de un resorte de 50 N/m que está en su largo natural, y se suelta. ¿Cuánto llega a estirarse el resorte?'],
      alternativas: ['10 cm', '5 cm', '40 cm', '20 cm'],
      datos: [D.colgado, D.g, ['La pesa oscila alrededor del equilibrio, la misma distancia ', A, ' a cada lado']],
      solucion: [
        { texto: 'El equilibrio está con el resorte estirado 10 cm, porque ahí k · δ iguala el peso de 5 N. Se suelta quieta 10 cm por encima, así que la amplitud es 10 cm.' },
        { texto: 'Baja 10 cm más allá del equilibrio:', ecuacion: ['0,1 + 0,1 = 0,2 m = ', cL('20 cm')] },
        { texto: '10 cm es el equilibrio, por donde pasa con rapidez; 5 cm, la mitad; 40 cm, el doble de más.' },
      ],
      respuesta: [neg('D'), ', ', cL('20 cm')] },
  ];

  // Así se resuelve y Ahora tú: estiramiento, período desde δ (π² = 10) y g del lugar.
  function casoVertical(tipo, r, resuelto) {
    if (tipo === 0) {
      return elegir(() => {
        const m = r.de(resuelto ? [0.15, 0.3, 0.45] : [0.1, 0.2, 0.25, 0.5, 0.8]), k = r.de(resuelto ? [30, 75, 150] : [20, 40, 50, 80, 100]), d = m * G / k * 100;
        return exacto(d, 1) && d >= 1 && d <= 30 && !(m === 0.4 && k === K3) && (resuelto || Math.abs(k / (m * G) - d) > 1e-6) && { tipo, m, k, d, gramos: r.de([true, false]) };
      });
    }
    if (tipo === 1) {
      const d = r.de(resuelto ? [0.01, 0.09, 0.16] : [0.04, 0.1225, 0.49, 0.36, 0.0225]);   // sin 0,0625 ni 0,25: dos errores daban lo mismo
      return { tipo, d, T: 2 * Math.sqrt(d) };
    }
    const [T, d] = r.de(resuelto ? [[0.5, 0.06], [1, 0.245], [0.4, 0.0392]] : [[0.8, 0.16], [0.5, 0.0625], [0.6, 0.0882], [0.4, 0.04]]);   // sin 1 s: T y T² darían lo mismo
    return { tipo, T, d, g: 40 * d / (T * T) };
  }
  const cmTxt = v => `${f(v * 100, 2)} cm`;

  const vertical = {
    id: 'resorte-vertical',
    titulo: 'Resorte vertical',
    pregunta: '¿Cambia el vaivén si el resorte cuelga?',
    temas: ['Masa-resorte horizontal y vertical'],
    pieza: 'fis-mas',
    aprendizaje: 'Colgado, el peso corre el equilibrio (k · δ = m · g) pero no cambia el período: T = 2π · √(m/k) = 2π · √(δ/g).',
    actividad: 'Colgar pesas distintas de un resorte del techo y medir cuánto lo estiran.',
    lee: {
      tarjetas: [
        { titulo: 'Un resorte que cuelga', texto: 'La pesa de una balanza de mercado, un juguete colgado de un elástico, el asiento de una moto: muchos resortes trabajan de pie o colgados, con el peso encima. Sin carga, el resorte tiene su largo natural: lo que mide cuando nada lo estira.',
          dibujo: colgado({ delta: 0, sinPesa: true }, { textos: [{ x: 8, y: 210, t: 'sin pesa: su largo natural' }] }) },
        { titulo: 'El estiramiento de equilibrio', texto: ['Al colgar una pesa, el resorte se estira hasta que su empujón hacia arriba iguala el peso. Ese estiramiento se llama ', DL, ' (delta minúscula), y ahí la pesa queda quieta: es su posición de equilibrio colgada.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia la pesa y mira cuánto se estira el resorte. Las flechas son el empujón del resorte, hacia arriba, y el peso, hacia abajo.'] },
      ],
    },
    ejemplos: EJEMPLOS_VERTICAL,
    juega: {
      pieza: 'fis-mas',
      consigna: 'Un resorte de 50 N/m cuelga del techo. Elige qué pesa le cuelgas y déjala quieta.',
      mision: {
        texto: 'Cuelga la pesa que estire el resorte 8 cm.',
        // Una sola en la lista: 0,4 kg (4 N / 50 N/m = 0,08 m).
        logrado: val => Math.abs(val.m - 0.4) < 1e-9,
        bien: 'Listo: 0,4 kg pesan 4 N, y 4 N estiran este resorte 4/50 = 0,08 m.',
        pista: 'El resorte estira 1 cm por cada medio newton de peso.',
      },
      voz: 'Más pesa, ¿cuánto más se estira?',
      leyenda: [
        { s: DL, t: 'cuánto se estiró al colgar la pesa' },
        { s: 'k', t: 'constante del resorte' },
        { s: 'm · g', t: 'peso de la pesa (g = 10 m/s²)' },
      ],
      controles: [{ id: 'm', etiqueta: 'Pesa, m', opciones: [0.1, 0.2, 0.25, 0.4, 0.5].map(v => ({ valor: v, texto: `${f(v)} kg` })), inicio: 0.1 }],
      dibujo: val => colgado({ delta: val.m * G / K3, pesa: `${f(val.m)} kg`, textoDelta: `δ = ${f(val.m * G / K3 * 100)} cm`, textoNat: 'sin pesa', fuerzas: { arriba: 'k · δ', abajo: 'm · g' } }),
      // La lectura enuncia la relación: el resorte sostiene justo el peso.
      lectura: val => ['k · ', DL, ` = 50 · ${f(val.m * G / K3)} = ${f(val.m * G)}\u00a0N, el peso`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Ese resorte de 50 N/m con la pesa de 0,4 kg, acostado en una mesa lisa, oscila con un período de unos 0,56 s. Colgado del techo, bajas la pesa un poco y la sueltas. ¿Cómo es su período?',
      datos: ['Acostado en la mesa lisa: período de 0,56 s', 'La misma pesa de 0,4 kg', 'g = 10 m/s²'],
      opciones: [
        { id: 'c', texto: 'Igual: unos 0,56 s', correcta: true },
        { id: 'mas', texto: 'Mayor: el peso lo jala hacia abajo', error: 'OS-VERTICAL-MAS',
          siFuera: 'Es cierto que el peso jala hacia abajo, pero siempre con la misma fuerza. Lo que hace es estirar el resorte de una vez y correr el centro del vaivén; el vaivén alrededor de ese centro es el mismo.' },
        { id: 'menos', texto: 'Menor: el peso lo ayuda a volver', error: 'OS-VERTICAL-MENOS',
          siFuera: 'De bajada el peso ayuda, sí, pero de subida frena igual. Medido desde el nuevo equilibrio, lo que empuja de vuelta es solo k · x, como acostado.' },
        { id: 'no', texto: 'Ya no es un MAS: el peso lo desequilibra', error: 'OS-VERTICAL-NO',
          siFuera: 'El peso sí cambia el lugar del equilibrio. Pero si mides desde ese nuevo lugar, la fuerza neta es −k · x: sigue siendo un MAS.' },
      ],
      dibujo: colgado({ delta: 0.08, x: 0.03, pesa: '0,4 kg', A: 0.03, regla: true, textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'colgado: T = ?' }] }),
      revelar: colgado({ delta: 0.08, x: 0.03, pesa: '0,4 kg', A: 0.03, regla: true, textoNat: 'sin pesa' }, { textos: [{ x: 8, y: 210, t: 'colgado: T ≈ 0,56 s, igual' }] }),
      coincide: 'Coincide: el peso solo corre el centro del vaivén; medido desde ahí, el resorte empuja −k · x, como acostado.',
    },
    mira: {
      haz: ['Baja la pesa 3 cm', 'Sube la pesa 3 cm', 'Mide desde el equilibrio', 'Mira cuánto se estiró'],
      pieza: 'fis-mas',
      datos: { pasos: [
        colgado({ delta: 0.08, pesa: '0,4 kg', textoDelta: 'δ = 8 cm', fuerzas: { arriba: '4 N', abajo: '4 N' } }).datos,
        colgado({ delta: 0.08, x: 0.03, pesa: '0,4 kg', textoDelta: 'δ = 8 cm', fuerzas: { arriba: '5,5 N', abajo: '4 N' } }).datos,
        colgado({ delta: 0.08, x: -0.03, pesa: '0,4 kg', textoDelta: 'δ = 8 cm', fuerzas: { arriba: '2,5 N', abajo: '4 N' } }).datos,
        colgado({ delta: 0.08, x: 0.03, pesa: '0,4 kg', A: 0.03, regla: true, textoNat: 'sin pesa' }).datos,
        colgado({ delta: 0.08, pesa: '0,4 kg', textoDelta: 'δ = 8 cm', textoNat: 'sin pesa' }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Quieta en el equilibrio, el resorte estirado 8 cm sostiene justo el peso: 4 N hacia arriba contra 4 N hacia abajo.', ecuacion: ['k · ', DL, ' = 50 · 0,08 = 4 N'] },
        { estado: { paso: 1 }, texto: 'Si bajas la pesa 3 cm más, el resorte se estira 11 cm y empuja 5,5 N hacia arriba. Contra el peso, sobran 1,5 N hacia arriba, hacia el equilibrio.', ecuacion: ['5,5 − 4 = 1,5 N = 50 · 0,03'] },
        { estado: { paso: 2 }, texto: 'Si la subes 3 cm, el resorte se estira solo 5 cm y empuja 2,5 N. Ahora el peso gana por 1,5 N, hacia abajo: otra vez hacia el equilibrio.', ecuacion: ['4 − 2,5 = 1,5 N = 50 · 0,03'] },
        { estado: { paso: 3 }, texto: 'Medida desde el equilibrio colgado, la fuerza neta es −k · x, igual que acostado. El peso solo corrió el centro del vaivén: el período es el mismo.', ecuacion: [TT, ' = 2π · ', raiz(frac('0,4', '50')), ' ≈ 0,56 s'] },
        { estado: { paso: 4 }, texto: 'Como k · δ = m · g, el cociente m/k es igual a δ/g: con ver cuánto se estira el resorte ya se sabe el período.', ecuacion: [frac('m', 'k'), ' = ', frac(DL, 'g'), ' = ', frac('0,08', '10'), ' = 0,008'] },
      ],
    },
    regla: {
      texto: 'Al colgar una pesa, el resorte se estira hasta que su empujón iguala el peso: ese es el nuevo equilibrio. Medida desde ahí, la fuerza neta vuelve a ser −k · x, así que el peso solo corre el centro del vaivén. Por eso el período es el mismo que acostado, y como m/k = δ/g, también sale del estiramiento.',
      ecuacion: ['k · ', DL, ' = m · g', '   ·   ', TT, ' = 2π · ', raiz(frac(DL, 'g'))],
      condicion: 'x se mide desde el equilibrio colgado, no desde el largo natural; el resorte es ideal y el aire casi no frena.',
      voz: 'El peso corre el centro del vaivén, pero el ritmo es el mismo.',
      dibujo: colgado({ delta: 0.08, pesa: '0,4 kg', textoDelta: 'δ = 8 cm', textoNat: 'sin pesa', fuerzas: { arriba: 'k · δ = 4 N', abajo: 'm · g = 4 N' } }),
    },
    mundo: {
      hecho: 'Una suspensión blanda se hunde más con el peso',
      parrafos: [
        'La carrocería de un auto de pasajeros va sobre los resortes de su suspensión, y los ingenieros la diseñan para que oscile despacio, entre medio vaivén y un vaivén y medio por segundo. Ese ritmo lento se siente cómodo en una pista con baches.',
        ['Esa frecuencia se puede saber sin hacer rebotar el auto, con solo ver cuánto se hunden sus resortes bajo su propio peso:',
          { linea: ['f = ', frac('1', TT), ' = ', frac('1', '2π'), ' · ', raiz(frac('g', DL))] },
          `Con 1 Hz, el modelo pide que los resortes se hundan unos ${f(Math.round(G / (4 * PI * PI) * 100), 0)} cm, y por eso las suspensiones cómodas ceden tanto al cargar el auto.`],
      ],
      pregunta: {
        texto: 'Un auto deportivo tiene una suspensión más dura, de unos 2 Hz. Comparada con la de 1 Hz, ¿cuánto se hunden sus resortes con el peso del auto?',
        opciones: [
          { id: 'c', texto: `Cuatro veces menos: unos ${f(Math.round(G / (16 * PI * PI) * 100), 0)} cm`, correcta: true },
          { id: 'mitad', texto: `La mitad: unos ${f(Math.round(G / (4 * PI * PI) * 100 / 2), 0)} cm`, error: 'OS-LINEAL-F',
            siFuera: 'Es cierto que se hunde menos, pero no en proporción a la frecuencia: el hundimiento va con 1/f², y el doble de frecuencia lo divide entre cuatro.' },
          { id: 'igual', texto: 'Lo mismo: el auto pesa igual', error: 'OS-IGUAL',
            siFuera: 'El peso es parecido, eso sí, pero lo sostiene un resorte más duro, que cede menos con la misma fuerza.' },
          { id: 'doble', texto: `El doble: unos ${f(Math.round(G / (4 * PI * PI) * 100) * 2, 0)} cm`, error: 'OS-INVERSA',
            siFuera: 'Un resorte que se hunde más es más blando y oscila más lento, no más rápido. Con 2 Hz se hunde menos.' },
        ],
        porque: 'El hundimiento va con 1/f²: con el doble de frecuencia, el resorte es cuatro veces más duro para el mismo peso, y se hunde cuatro veces menos.',
      },
      fuente: 'OptimumG, Tech Tip «Springs & Dampers», parte 1 (M. Giaraffa): 0,5 a 1,5 Hz en autos de pasajeros.',
    },
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoVertical(sm % 3, r, true);
        if (q.tipo === 0) {
          const mt = q.gramos ? `${f(q.m * 1000, 0)} g` : `${f(q.m)} kg`;
          return {
            enunciado: [`Cuelgas una pesa de ${mt} de un resorte de ${q.k} N/m y la dejas quieta. ¿Cuánto se estiró el resorte?`],
            datos: q.gramos ? [D.colgado, D.g, D.gramo] : [D.colgado, D.g],
            dibujo: colgado({ delta: Math.min(0.1, q.d / 100), pesa: mt, textoDelta: 'δ = ?', textoNat: 'sin pesa' }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el estiramiento ', DL, ' del resorte con la pesa quieta.'] },
              { tipo: 'datos', texto: `Masa, ${f(q.m)} kg; constante, ${q.k} N/m; g = 10 m/s².` },
              { tipo: 'regla', texto: 'Quieta, el empujón del resorte iguala el peso:', ecuacion: ['k · ', DL, ' = m · g'] },
              { tipo: 'cuentas', texto: 'Se despeja δ y se pasa a centímetros:', ecuacion: [DL, ` = ${f(q.m)} · 10 / ${q.k} = ${f(q.d / 100, 4)} m = `, cL(`${f(q.d)} cm`)] },
              { tipo: 'sentido', texto: 'Más pesa o un resorte más blando darían un estiramiento mayor.' },
            ],
            respuesta: [DL, ' = ', cL(`${f(q.d)} cm`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Al colgar una pesa, un resorte se estira ${cmTxt(q.d)}. Si la pesa oscila, ¿cuál es su período?`],
            datos: [D.periodoD, D.g, D.cm, D.pi2],
            dibujo: colgado({ delta: Math.min(0.1, q.d), pesa: 'm', textoDelta: `δ = ${cmTxt(q.d)}`, textoNat: 'sin pesa' }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el período ', TT, ' con que oscila la pesa colgada.'] },
              { tipo: 'datos', texto: `Solo el estiramiento: ${cmTxt(q.d)}, que son ${f(q.d, 4)} m; y g = 10 m/s².` },
              { tipo: 'regla', texto: 'Como m/k = δ/g, el período sale del estiramiento:', ecuacion: [TT, ' = 2π · ', raiz(frac(DL, 'g'))] },
              { tipo: 'cuentas', texto: 'Se eleva al cuadrado para usar π² = 10:', ecuacion: [TT, `² = 4 · 10 · ${f(q.d, 4)} / 10 = ${f(q.T * q.T, 4)}`, '   ;   ', TT, ' = ', cT(`${f(q.T)} s`)] },
              { tipo: 'sentido', texto: 'Un resorte que se estira más es más blando para esa pesa, y oscila más lento.' },
            ],
            respuesta: [TT, ' = ', cT(`${f(q.T)} s`)],
          };
        }
        return {
          enunciado: [`En otro lugar, una pesa colgada estira un resorte ${cmTxt(q.d)}, y al oscilar tarda ${f(q.T)} s por vaivén. ¿Cuánto vale g en ese lugar?`],
          datos: [D.periodoD, D.pi2, D.cm],
          dibujo: colgado({ delta: Math.min(0.1, q.d), pesa: 'm', textoDelta: `δ = ${cmTxt(q.d)}`, textoNat: 'sin pesa' }),
          pasos: [
            { tipo: 'pide', texto: 'Piden la aceleración de la gravedad del lugar.' },
            { tipo: 'datos', texto: `Estiramiento, ${f(q.d, 4)} m; período, ${f(q.T)} s.` },
            { tipo: 'regla', texto: 'Se eleva al cuadrado la fórmula del período con el estiramiento y se despeja g:', ecuacion: ['g = ', frac(['4π² · ', DL], [TT, '²'])] },
            { tipo: 'cuentas', texto: 'Con π² = 10:', ecuacion: [`g = 4 · 10 · ${f(q.d, 4)} / ${f(q.T * q.T, 4)} = `, neg(`${f(q.g)} m/s²`)] },
            { tipo: 'sentido', texto: 'Cerca de 10 m/s², como en la superficie de la Tierra.' },
          ],
          respuesta: ['g = ', neg(`${f(q.g)} m/s²`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoVertical((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          const mt = q.gramos ? `${f(q.m * 1000, 0)} g` : `${f(q.m)} kg`;
          return {
            pregunta: [`Una pesa de ${mt} cuelga quieta de un resorte de ${q.k} N/m. ¿Cuánto se estiró el resorte?`],
            datos: q.gramos ? [D.colgado, D.g, D.gramo] : [D.colgado, D.g],
            opciones: opciones(q.d, [
              { id: 'sin-g', valor: q.d / G, error: 'OS-SIN-G', siFuera: t => `Despejar δ está bien, pero el resorte sostiene el peso, m · g, no la masa sola. Sin la g sale ${t}.` },
              { id: 'inv', valor: q.k / (q.m * G), error: 'OS-INVIERTE', siFuera: t => `Usar k y el peso está bien, pero δ es el peso entre k, no k entre el peso. Al revés sale ${t}.` },
              { id: 'doble', valor: 2 * q.d, error: 'OS-DOBLE-SOLTAR', siFuera: t => `${t} es lo que se estiraría como máximo si la soltaras desde el largo natural. Quieta, se estira la mitad.` },
            ], v => `${f(v)} cm`),
            solucion: { texto: 'El resorte sostiene el peso: se despeja δ y se pasa a centímetros.', ecuacion: [DL, ` = ${f(q.m)} · 10 / ${q.k} = ${f(q.d / 100, 4)} m = `, cL(`${f(q.d)} cm`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Al colgarle una pesa, un resorte se estira ${cmTxt(q.d)}. ¿Con qué período oscila la pesa?`],
            datos: [D.periodoD, D.g, D.cm, D.pi2],
            opciones: opciones(q.T, [
              { id: 'cm', valor: 2 * Math.sqrt(q.d * 100), error: 'OS-CM', siFuera: t => `La fórmula está bien, pero el estiramiento va en metros: ${cmTxt(q.d)} son ${f(q.d, 4)} m. Con centímetros sale ${t}.` },
              { id: 'sin-raiz', valor: q.T * q.T, error: 'OS-SIN-RAIZ', siFuera: t => `Elevar al cuadrado está bien, pero ${t} es T². Falta sacar la raíz.` },
              { id: 'medio', valor: q.T / 2, error: 'OS-MEDIO-T', siFuera: t => `La raíz está bien, pero ${t} es lo que tarda de un extremo al otro, medio vaivén. El período es el vaivén completo.` },
            ], v => `${f(v)} s`),
            solucion: { texto: 'Con δ en metros y π² = 10:', ecuacion: [TT, `² = 4 · 10 · ${f(q.d, 4)} / 10 = ${f(q.T * q.T, 4)}`, '   ;   ', TT, ' = ', cT(`${f(q.T)} s`)] },
          };
        }
        return {
          pregunta: [`En un laboratorio, una pesa colgada estira un resorte ${cmTxt(q.d)} y oscila con un período de ${f(q.T)} s. ¿Qué valor de g resulta?`],
          datos: [D.periodoD, D.pi2, D.cm],
          opciones: opciones(q.g, [
            { id: 'T', valor: 40 * q.d / q.T, error: 'OS-SIN-CUADRADO', siFuera: t => `Despejar g está bien, pero el período va al cuadrado. Sin elevarlo sale ${t}.` },
            { id: 'sin-T', valor: 40 * q.d, error: 'OS-SIN-T', siFuera: t => `4π² · δ está bien, pero falta dividir entre T². Sin dividir sale ${t}.` },
            { id: 'inv', valor: q.T * q.T / (40 * q.d), error: 'OS-INVIERTE', siFuera: t => `Elevar al cuadrado está bien, pero la fracción quedó al revés. Así sale ${t}, muy lejos de 10.` },
          ], v => `${f(v)} m/s²`),
          solucion: { texto: 'Se despeja g de la fórmula al cuadrado, con δ en metros y π² = 10:', ecuacion: [`g = 4 · 10 · ${f(q.d, 4)} / ${f(q.T * q.T, 4)} = `, neg(`${f(q.g)} m/s²`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 4: ecuación del MAS. La rueda con una clavija, iluminada de costado; su sombra en la pared sube y baja.
  // Rueda del juego: una vuelta en 4 s (ω = π/2 rad/s), radio de 20 cm, φ = 0. Se reserva: dónde está a mitad del camino
  // en el tiempo, saliendo de un extremo (Predice; OS-LINEAL).
  // =====================================================================================================================
  const W4 = PI / 2, R4 = 20;
  const sombra = (o, extra = {}) => ({ pieza: 'fis-mas', datos: Object.assign({ escena: 'sombra' }, o), estado: {} });
  const grados = th => Math.round((((th % (2 * PI)) + 2 * PI) % (2 * PI)) * 180 / PI);
  // Gráfica x–t con la pieza ejes: x = A · sen(ω · t + φ), con t de 0 a tmax.
  const xt = (A0, w, ph, tmax, o = {}) => ({ pieza: 'ejes', datos: Object.assign({
    x: { min: 0, max: tmax, paso: o.pasoT || tmax / 4, nombre: 't', unidad: 's', decimales: o.decT === undefined ? 1 : o.decT },
    y: { min: -o.ymax || -A0 * 1.5, max: o.ymax || A0 * 1.5, paso: o.pasoY || A0, nombre: 'x', unidad: o.unidad || 'm', decimales: o.decY === undefined ? 2 : o.decY, color: 'i' },
    curvas: [{ puntos: Array.from({ length: 121 }, (_, i) => { const tt = tmax * i / 120; return [tt, A0 * Math.sin(w * tt + ph)]; }), color: 'i' }],
    ajustado: true }, o.extra || {}), estado: {} });

  // Ejemplos de la idea 4. Cuentas rehechas aparte (cuentas.js): 2π/π; 5 · 0,2; 10² · 0,05; 0,04 · sen(π/2);
  // 0,2 · sen 60° ≈ 0,17; 2π/0,5 = 4π y 4π · 0,1; T de la gráfica = 2 s; √(50/0,5) = 10; 2π · 5 = 10π, 10π · 0,02 y
  // (10π)² · 0,02 = 2π²; √(20/0,2) = 10 y φ = 3π/2; (2π/0,4)² · 0,03 = 25 · 10 · 0,03; 0,1/(T/4) = 0,8 → T = 0,5;
  // 2π/0,8 = 2,5π y 2,5π · 0,1; sen θ = 0,5 → θ = π/6 → t = 1,2/12.
  const EJEMPLOS_ECUACION = [
    { nivel: 1, titulo: 'Leer la amplitud',
      figura: sombra({ fase: PI / 3, textoFase: 'ω · t + φ', pesa: true }),
      enunciado: ['La posición de una pesa que oscila es ', X, ' = 0,3 · sen(2 · t), con x en metros y t en segundos. ¿Cuál es su amplitud?'],
      datos: [D.ecuacion],
      solucion: [{ texto: 'La amplitud es el número que multiplica al seno: el seno nunca pasa de 1, así que x nunca pasa de 0,3 m.', ecuacion: [A, ' = 0,3 m = ', cx('30 cm')] }],
      respuesta: [A, ' = ', cx('30 cm')] },
    { nivel: 1, titulo: 'Leer ω y el período',
      figura: sombra({ fase: PI / 6, textoFase: 'π · t' }),
      enunciado: ['Un bloque oscila según ', X, ' = 0,1 · sen(π · t), en metros y segundos. ¿Cuál es su período?'],
      datos: [D.ecuacion, D.omega],
      solucion: [{ texto: 'Lo que multiplica a t es la frecuencia angular, ω = π rad/s. El período es una vuelta, 2π, entre ω:', ecuacion: [TT, ' = ', frac('2π', 'π'), ' = ', cT('2 s')] }],
      respuesta: [TT, ' = ', cT('2 s')] },
    { nivel: 1, titulo: 'La rapidez máxima',
      figura: sombra({ fase: PI, textoFase: 'ω · t + φ', textoA: 'A = 20 cm', pesa: true }),
      enunciado: ['Una pesa oscila con una amplitud de 0,2 m y una frecuencia angular de 5 rad/s. ¿Cuál es su rapidez máxima?'],
      datos: [D.vmax],
      solucion: [{ texto: 'La rapidez máxima es la de la clavija del círculo de referencia, ω por el radio:', ecuacion: [VMAX, ' = 5 · 0,2 = ', cv('1 m/s')] }],
      respuesta: [VMAX, ' = ', cv('1 m/s'), ', al pasar por el centro'] },
    { nivel: 1, titulo: 'La aceleración máxima',
      figura: sombra({ fase: PI / 2, textoFase: 'ω · t + φ', textoA: 'A = 5 cm', pesa: true }),
      enunciado: ['Un bloque oscila con una amplitud de 0,05 m y ω = 10 rad/s. ¿Cuál es su aceleración máxima?'],
      datos: [D.amax],
      solucion: [{ texto: 'Es la aceleración centrípeta de la clavija, ω² por el radio, y la sombra la tiene entera en los extremos:', ecuacion: [AMAX, ' = 10² · 0,05 = ', ca('5 m/s²')] }],
      respuesta: [AMAX, ' = ', ca('5 m/s²'), ', en los extremos'] },
    { nivel: 1, titulo: 'Dónde empieza',
      figura: sombra({ fase: PI / 2, textoFase: 'φ = ?' }),
      enunciado: ['Un carrito oscila según ', X, ' = 0,04 · sen(5 · t + π/2), en metros y segundos. ¿Dónde está en t = 0?'],
      datos: [D.ecuacion, 'sen(π/2) = 1'],
      solucion: [{ texto: 'En t = 0 queda solo la fase inicial dentro del seno:', ecuacion: [X, ' = 0,04 · sen(π/2) = ', cx('0,04 m')] }],
      respuesta: ['En ', X, ' = ', cx('+4 cm'), ': sale de un extremo'] },
    { nivel: 2, titulo: 'La posición en un instante',
      figura: xt(0.2, PI / 3, 0, 6, { pasoT: 1, decT: 0, pasoY: 0.2, ymax: 0.3, decY: 1 }),
      enunciado: ['Una pesa oscila según ', X, ' = 0,2 · sen(π/3 · t), en metros y segundos. ¿Dónde está en t = 1 s?'],
      datos: [D.ecuacion, D.rad, D.sen],
      solucion: [
        { texto: 'Primero el ángulo: en t = 1 s vale π/3 rad, que son 60°.' },
        { texto: 'Después, la amplitud por su seno:', ecuacion: [X, ' = 0,2 · sen 60° ≈ 0,2 · 0,87 ≈ ', cx('0,17 m')] },
      ],
      respuesta: [X, ' ≈ ', cx('0,17 m'), ', unos 17 cm'] },
    { nivel: 2, titulo: 'Del período a la rapidez',
      figura: sombra({ fase: PI, textoA: 'A = 10 cm', textos: [{ x: 8, y: 22, t: 'una vuelta en 0,5 s' }] }),
      enunciado: ['Un émbolo oscila con una amplitud de 10 cm y un período de 0,5 s. ¿Cuál es su rapidez máxima?'],
      datos: [D.vmax, D.omega, D.cm, D.pi],
      solucion: [
        { texto: 'Primero la frecuencia angular:', ecuacion: ['ω = ', frac('2π', '0,5'), ' = 4π rad/s'] },
        { texto: 'Después, por la amplitud en metros:', ecuacion: [VMAX, ' = 4π · 0,1 = 0,4π m/s ≈ ', cv('1,26 m/s')] },
      ],
      respuesta: [VMAX, ' ≈ ', cv('1,26 m/s')] },
    { nivel: 2, titulo: 'Leer la gráfica',
      figura: xt(0.3, PI, 0, 4, { pasoT: 0.5, decT: 1, pasoY: 0.1, ymax: 0.4, decY: 1 }),
      enunciado: ['La gráfica muestra la posición de una boya que sube y baja con las olas. ¿Cuál es su amplitud y cuál su frecuencia angular?'],
      datos: [D.ecuacion, D.omega, ['En la gráfica x–t, ', A, ' es la altura de la cresta sobre el eje']],
      solucion: [
        { texto: 'La cresta llega a 0,3 m sobre el eje: esa es la amplitud. De una cresta a la siguiente pasan 2 s: ese es el período.' },
        { texto: 'La frecuencia angular, con el período:', ecuacion: ['ω = ', frac('2π', '2'), ' = ', neg('π rad/s')] },
      ],
      respuesta: [A, ' = ', cx('0,3 m'), ' y ω = ', neg('π rad/s')] },
    { nivel: 2, titulo: 'Escribir la ecuación',
      figura: carrito({ A: 0.1, regla: [{ x: -0.1, t: '−4 cm' }, { x: 0, t: '0' }, { x: 0.1, t: '+4 cm' }], carro: { x: 0.1, etiqueta: '0,5 kg; 50 N/m' } }),
      enunciado: ['Un carrito de 0,5 kg con un resorte de 50 N/m se lleva a ', X, ' = +4 cm y se suelta desde el reposo. Escribe su posición en función del tiempo.'],
      datos: [D.ecuacion, D.omegaK, 'Sale quieto de +A: φ = π/2'],
      solucion: [
        { texto: 'La frecuencia angular sale del resorte y la masa:', ecuacion: ['ω = ', raiz(frac('50', '0,5')), ' = 10 rad/s'] },
        { texto: 'La amplitud es lo que se apartó al soltarlo, 0,04 m, y sale quieto de +A:', ecuacion: [X, ' = ', neg('0,04 · sen(10 · t + π/2)')] },
      ],
      respuesta: [X, ' = ', neg('0,04 · sen(10 · t + π/2)'), ', en metros'] },
    { nivel: 2, titulo: 'Rapidez y aceleración desde f',
      figura: sombra({ fase: PI / 4, textoA: 'A = 2 cm', textos: [{ x: 8, y: 22, t: '5 vueltas por segundo' }] }),
      enunciado: ['La aguja de una máquina de coser sube y baja casi en MAS, con 2 cm de amplitud y 5 vaivenes por segundo. ¿Cuál es su rapidez máxima y su aceleración máxima?'],
      datos: [D.omega, D.vmax, D.amax, D.pi],
      solucion: [
        { texto: 'La frecuencia angular es 2π veces 5, o sea 10π rad/s, y la amplitud, 0,02 m:', ecuacion: [VMAX, ' = 10π · 0,02 = 0,2π m/s ≈ ', cv('0,63 m/s')] },
        { texto: 'La aceleración máxima lleva ω al cuadrado:', ecuacion: [AMAX, ' = (10π)² · 0,02 = 2π² m/s² ≈ ', ca('19,7 m/s²')] },
      ],
      respuesta: [VMAX, ' ≈ ', cv('0,63 m/s'), ' y ', AMAX, ' ≈ ', ca('19,7 m/s²')] },
    // Nivel 3: correctas en B, D, C, A y E.
    { nivel: 3, titulo: 'Soltado desde la compresión',
      figura: carrito({ A: 0.1, regla: [{ x: -0.1, t: '−5 cm' }, { x: 0, t: '0' }, { x: 0.1, t: '+5 cm' }], carro: { x: -0.1, etiqueta: '0,2 kg; 20 N/m' } }),
      enunciado: ['Un bloque de 0,2 kg unido a un resorte de 20 N/m se empuja hasta comprimirlo 5 cm y se suelta desde el reposo. ¿Cuál es su ecuación, en metros y segundos?'],
      alternativas: ['x = 0,05 · sen(10t)', 'x = 0,05 · sen(10t + 3π/2)', 'x = 0,05 · sen(10t + π/2)', 'x = 5 · sen(10t + 3π/2)', 'x = 0,05 · sen(100t + 3π/2)'],
      datos: [D.ecuacion, D.omegaK, 'φ = π/2 si sale quieto de +A; φ = 3π/2 si sale quieto de −A'],
      solucion: [
        { texto: 'La frecuencia angular sale del resorte y la masa, y la amplitud es 0,05 m:', ecuacion: ['ω = ', raiz(frac('20', '0,2')), ' = 10 rad/s'] },
        { texto: 'Comprimido, el bloque está en el lado negativo, en −A, y sale quieto de ahí, así que φ vale 3π/2:', ecuacion: [X, ' = ', neg('0,05 · sen(10t + 3π/2)')] },
        { texto: 'Con φ = 0 saldría del centro; con π/2, de +A, el lado estirado; con 5 deja la amplitud en centímetros; con 100t olvida la raíz.' },
      ],
      respuesta: [neg('B'), ', ', neg('x = 0,05 · sen(10t + 3π/2)')] },
    { nivel: 3, titulo: 'La aceleración desde el período',
      figura: carrito({ A: 0.1, regla: [{ x: -0.1, t: '−A' }, { x: 0, t: '0' }, { x: 0.1, t: '+A' }], carro: { x: 0.03 * 0.1 / 0.05, a: -7.5, textoA: 'a = ?' } }),
      enunciado: ['Un oscilador armónico tiene un período de 0,4 s. ¿Qué aceleración tiene, en valor, cuando está a 3 cm del centro?'],
      alternativas: ['0,19 m/s²', '0,47 m/s²', '750 m/s²', '7,5 m/s²'],
      datos: [[AC, ' = −ω² · ', X], D.omega, D.pi2, D.cm],
      solucion: [
        { texto: 'Primero la frecuencia angular:', ecuacion: ['ω = ', frac('2π', '0,4'), ' = 5π rad/s'] },
        { texto: 'Después, ω² por la elongación en metros, con π² = 10:', ecuacion: ['|', AC, '| = 25 · 10 · 0,03 = ', ca('7,5 m/s²')] },
        { texto: '0,19 m/s² usa 1/T como ω; 0,47 m/s² no eleva ω al cuadrado; 750 m/s² deja los 3 cm sin pasar a metros.' },
      ],
      respuesta: [neg('D'), ', ', ca('7,5 m/s²')] },
    { nivel: 3, titulo: 'Velocidad media no es máxima',
      figura: sombra({ fase: 0, textoFase: 'φ = 0', textoA: 'A = 10 cm' }),
      enunciado: ['Un bloque oscila según x = A · sen(ω · t), con A = 10 cm. En su primer viaje del centro a +A, su velocidad media es 0,8 m/s. ¿Cuánto vale ω?'],
      alternativas: ['8 rad/s', '8π rad/s', '4π rad/s', '16π rad/s'],
      datos: [D.ecuacion, D.omega, 'Velocidad media: lo que se desplaza entre el tiempo que tarda'],
      solucion: [
        { texto: 'Del centro a +A hay un cuarto de vaivén: tarda T/4 y avanza 0,1 m.', ecuacion: [frac('0,1', [TT, '/4']), ' = 0,8', '   ;   ', TT, ' = 0,5 s'] },
        { texto: 'Con el período:', ecuacion: ['ω = ', frac('2π', '0,5'), ' = ', neg('4π rad/s')] },
        { texto: '8 rad/s toma 0,8 m/s como rapidez máxima; 8π rad/s usa medio período; 16π rad/s, un período entero.' },
      ],
      respuesta: [neg('C'), ', ', neg('4π rad/s')] },
    { nivel: 3, titulo: 'Pico a pico',
      figura: xt(0.1, 2.5 * PI, 0, 1.6, { pasoT: 0.4, decT: 1, pasoY: 0.1, ymax: 0.15, decY: 1 }),
      enunciado: ['La gráfica muestra la posición de un émbolo que oscila en MAS. ¿Cuál es su rapidez máxima?'],
      alternativas: ['0,25π m/s', '0,5π m/s', '0,125 m/s', '2,5π m/s'],
      datos: [D.vmax, D.omega],
      solucion: [
        { texto: 'La cresta está a 0,1 m del eje: esa es la amplitud. De una cresta a la siguiente pasan 0,8 s:', ecuacion: ['ω = ', frac('2π', '0,8'), ' = 2,5π rad/s'] },
        { texto: 'Por la amplitud:', ecuacion: [VMAX, ' = 2,5π · 0,1 = ', cv('0,25π m/s'), ' ≈ 0,79 m/s'] },
        { texto: '0,5π m/s toma de cresta a valle como amplitud, o medio vaivén como período; 0,125 m/s usa la frecuencia como ω; 2,5π m/s olvida la amplitud.' },
      ],
      respuesta: [neg('A'), ', ', cv('0,25π m/s')] },
    { nivel: 3, titulo: 'Hasta la mitad de la amplitud',
      figura: sombra({ fase: PI / 6, textoFase: '?', textoA: 'A' }),
      enunciado: ['Un bloque oscila según x = A · sen(ω · t), con un período de 1,2 s. ¿Cuánto tarda, desde t = 0, en llegar por primera vez a x = A/2?'],
      alternativas: ['0,3 s', '0,15 s', '0,2 s', '0,6 s', '0,1 s'],
      datos: [D.ecuacion, D.omega, 'sen 30° = 0,5', 'π rad = 180°: 30° = π/6'],
      solucion: [
        { texto: 'Hace falta sen(ω · t) = 0,5, y la primera vez es con ω · t = π/6: un doceavo de vuelta, porque una vuelta son 2π.', ecuacion: ['t = ', frac([TT], '12'), ' = ', frac('1,2', '12'), ' = ', neg('0,1 s')] },
        { texto: '0,3 s es lo que tarda en llegar a A; 0,15 s supone que avanza parejo; 0,2 s y 0,6 s toman un sexto y medio período.' },
      ],
      respuesta: [neg('E'), ', ', neg('0,1 s')] },
  ];

  // Así se resuelve y Ahora tú: período desde la ecuación, v_máx o a_máx desde A y f, y la ecuación desde cómo sale.
  const PHI = [{ phi: '0', txt: 'pasa por el centro yendo hacia +x' }, { phi: 'π/2', txt: 'sale quieto de +A' }, { phi: 'π', txt: 'pasa por el centro yendo hacia −x' }, { phi: '3π/2', txt: 'sale quieto de −A' }];
  function casoEcuacion(tipo, r, resuelto) {
    if (tipo === 0) {
      const w = r.de(resuelto ? [2, 5, 10] : [4, 6, 8, 0.5, 1]), A0 = r.de([0.02, 0.05, 0.1, 0.3]), ph = r.de(PHI);
      return { tipo, w, A0, ph, T: 2 / w };                       // ω = w · π rad/s, T = 2/w s
    }
    if (tipo === 1) {
      return elegir(() => {
        const A0 = r.de(resuelto ? [0.04, 0.15, 0.25] : [0.02, 0.05, 0.1, 0.2, 0.5]), fr = r.de(resuelto ? [1.5, 3, 4] : [0.5, 1, 2, 5, 10]), pide = r.de(['v', 'a']);
        const w = 2 * fr, q = pide === 'v' ? w * A0 : w * w * A0;   // en múltiplos de π o de π²
        return exacto(q, 3) && { tipo, A0, fr, w, pide, q };
      });
    }
    return elegir(() => {
      const [m, k] = r.de(resuelto ? [[0.5, 8], [2, 18], [0.1, 40]] : [[0.2, 20], [1, 100], [0.5, 50], [0.25, 100], [4, 16]]), cm = r.de([2, 3, 5, 8]), lado = r.de([1, -1]);
      const w = Math.sqrt(k / m);
      return Number.isInteger(w) && { tipo, m, k, cm, lado, w, ph: lado > 0 ? 'π/2' : '3π/2' };
    });
  }
  const ecTxt = (A0, w, ph) => `x = ${f(A0)} · sen(${w}t${ph === '0' ? '' : ` + ${ph}`})`;

  const graficas = {
    id: 'graficas-mas',
    titulo: 'Ecuación del MAS',
    pregunta: '¿Dónde está el carrito en cada instante?',
    temas: ['Ecuaciones y gráficas del MAS'],
    pieza: 'fis-mas',
    aprendizaje: 'x = A · sen(ω · t + φ) es la sombra de un giro: rapidez máxima ω · A en el centro, aceleración ω² · A en los extremos.',
    actividad: 'Hacer girar una rueda con una clavija y seguir su sombra en la pared.',
    lee: {
      tarjetas: [
        { titulo: 'La sombra de una rueda', texto: 'Una rueda gira parejo y tiene una clavija en el borde. Una linterna la ilumina de costado, y la sombra de la clavija cae en la pared. Mientras la rueda da vueltas, la sombra sube y baja: va y viene, como una pesa colgada de un resorte.',
          dibujo: sombra({ fase: PI / 3, pesa: true }) },
        { titulo: 'El ángulo girado', texto: ['Ya sabes, de la unidad «Movimiento circular», que la frecuencia angular ω dice cuántos radianes gira la rueda en cada segundo: en un tiempo t gira ω · t. La fase inicial φ es el ángulo donde estaba la clavija al empezar, contado desde la derecha del eje. A los t segundos, la clavija está en ω · t + φ.'],
          ecuacion: ['ángulo girado = ω · t + φ'] },
        { titulo: 'Qué mirar al jugar', texto: ['Esta rueda da una vuelta en 4 s y su radio mide 20 cm. Mira a qué altura queda la sombra cuando la clavija está arriba, al costado y abajo.'] },
      ],
    },
    ejemplos: EJEMPLOS_ECUACION,
    juega: {
      pieza: 'fis-mas',
      consigna: 'La rueda gira sola, una vuelta cada 4 s, y la sombra de la clavija sube y baja por la pared.',
      mision: {
        texto: 'Detén la rueda cuando la sombra esté en lo más alto.',
        // Con φ = 0 y ω = π/2 rad/s, la clavija está arriba en t = 1 s (y otra vez en 5 s, fuera de la barra).
        logrado: val => Math.abs(val.t - 1) < 1e-9,
        bien: 'Listo: con la clavija arriba, a 90°, la sombra está a 20 cm, la mayor altura.',
        pista: 'La sombra está más alta cuando la clavija pasa por lo más alto de la rueda.',
      },
      voz: '¿Qué tan alta está la sombra en cada ángulo?',
      leyenda: [
        { s: X, t: 'altura de la sombra sobre el centro' },
        { s: 'ω · t + φ', t: 'ángulo girado por la clavija' },
        { s: A, t: 'radio de la rueda' },
      ],
      controles: [{ id: 't', etiqueta: 't', min: 0, max: 4, paso: 0.25, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5, modo: 'repite' } }],
      dibujo: val => sombra({ fase: W4 * val.t, textoFase: `${grados(W4 * val.t)}°`, textoA: 'A = 20 cm', pesa: true }),
      // La lectura enuncia la relación entre el ángulo y la altura de la sombra.
      lectura: val => { const g = grados(W4 * val.t), xx = R4 * Math.sin(W4 * val.t); return [X, ` = 20 · sen ${g}° ${Math.abs(xx - Math.round(xx)) < 1e-9 ? '=' : '≈'} ${f(Math.abs(xx) < 1e-9 ? 0 : xx, 1)}\u00a0cm`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un carrito con resorte sale quieto desde x = 20 cm, a la derecha del centro, y tarda 1 s en llegar al centro. ¿Dónde está a los 0,5 s, la mitad de ese tiempo?',
      datos: ['Sale quieto a 20 cm a la derecha del centro', 'Llega al centro al cabo de 1 s'],
      opciones: [
        { id: 'c', texto: 'Más cerca de donde salió que del centro', correcta: true },
        { id: 'lineal', texto: 'Justo a mitad de camino, a 10 cm', error: 'OS-LINEAL',
          siFuera: 'A mitad del tiempo estaría a mitad de camino si fuera parejo, a rapidez constante. Pero sale quieto y va ganando rapidez: en la primera mitad del tiempo avanza poco.' },
        { id: 'rapido', texto: 'Más cerca del centro que de donde salió', error: 'OS-RAPIDO-AL-SALIR',
          siFuera: 'Es cierto que al salir el resorte empuja más fuerte. Pero el carrito parte quieto, y ese empujón tarda en volverse rapidez: al principio avanza poco.' },
        { id: 'quieto', texto: 'Todavía en 20 cm: recién arranca', error: 'OS-QUIETO',
          siFuera: 'Arranca despacio, eso sí, pero en medio segundo el resorte ya lo empujó un buen tramo: se movió, aunque menos de la mitad.' },
      ],
      dibujo: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.2, fantasmas: [{ x: 0, t: 'centro' }] } }, { textos: [{ x: 188, y: 210, t: 'a los 0,5 s: ¿dónde?', ancla: 'middle' }] }),
      revelar: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.2 * Math.SQRT1_2, fantasmas: [{ x: 0.2, t: 'sale' }, { x: 0, t: 'centro' }] } }, { textos: [{ x: 188, y: 210, t: 'a los 0,5 s: unos 14 cm', ancla: 'middle' }] }),
      coincide: 'Coincide: sale quieto y gana rapidez de a poco, así que en la primera mitad del tiempo recorre menos de la mitad del camino.',
    },
    mira: {
      haz: ['Gira la rueda 45° más', 'Llega al centro', 'Llega al extremo de abajo', 'Dibuja la gráfica'],
      pieza: 'fis-mas',
      datos: { pasos: [
        { escena: 'sombra', fase: PI / 2, textoFase: '90°', textoA: 'A = 20 cm', pesa: true, textos: [{ x: 8, y: 210, t: 't = 0' }] },
        { escena: 'sombra', fase: 3 * PI / 4, textoFase: '135°', textoA: 'A = 20 cm', pesa: true, textos: [{ x: 8, y: 210, t: 't = 0,5 s' }] },
        { escena: 'sombra', fase: PI, textoFase: '180°', textoA: 'A = 20 cm', flechas: { v: 40, textoV: 'v' }, sombraV: 40, textos: [{ x: 8, y: 210, t: 't = 1 s' }] },
        { escena: 'sombra', fase: 3 * PI / 2, textoFase: '270°', textoA: 'A = 20 cm', flechas: { a: 34, textoA: 'a' }, sombraA: 34, textos: [{ x: 8, y: 210, t: 't = 2 s' }] },
        // Último paso: la gráfica x–t del mismo vaivén (lector en frío, 1 dic: la regla habla de crestas y no había gráfica).
        { escena: 'grafica', ejes: xt(20, W4, PI / 2, 8, { unidad: 'cm', decY: 0, pasoT: 1, decT: 0, ymax: 30, pasoY: 10 }).datos },
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'El carrito de la predicción va y viene como esta sombra y esta pesa. Salir de 20 cm es tener la clavija arriba; llegar al centro, un cuarto de vuelta: la vuelta dura 4 s.' },
        { estado: { paso: 1 }, texto: 'A los 0,5 s la rueda giró 45° más, hasta 135°. La sombra bajó de 20 cm a unos 14 cm: todavía le falta más de la mitad del camino.', ecuacion: [X, ' = 20 · sen 135° ≈ 14 cm'] },
        { estado: { paso: 2 }, texto: 'En el centro, la clavija va de costado y toda su velocidad, ω · A, va a lo largo de la pared: ahí la sombra va más rápido.', ecuacion: [VMAX, ' = ω · ', A, ' = ', frac('π', '2'), ' · 0,2 = 0,1π m/s ≈ 0,31 m/s'] },
        { estado: { paso: 3 }, texto: 'En un extremo, la aceleración de la clavija hacia el centro de la rueda, ω² · A, va entera a lo largo de la pared: ahí la sombra acelera más.', ecuacion: [AMAX, ' = ω² · ', A, ' = ', frac('π²', '4'), ' · 0,2 = 0,05π² m/s² ≈ 0,49 m/s²'] },
        { estado: { paso: 4 }, texto: 'Con la altura de la sombra en cada instante sale la gráfica x–t. Una cresta sube 20 cm, la amplitud; entre dos crestas pasa un período, 4 s. Su ecuación:', ecuacion: [X, ' = ', A, ' · sen(ω · t + φ)'] },
      ],
    },
    regla: {
      texto: 'La elongación de un MAS es la sombra de un punto que gira con frecuencia angular ω en un círculo de radio A, desde el ángulo φ. Así la rapidez es máxima en el centro, y la aceleración, en los extremos. En la gráfica x–t, A es la altura de una cresta y T, lo que separa dos crestas.',
      ecuacion: [X, ' = ', A, ' · sen(ω · t + φ)', '   ·   ', VMAX, ' = ω · ', A, '   ·   ', AMAX, ' = ω² · ', A],
      condicion: 'ω · t + φ va en radianes y x se mide desde el equilibrio. La fase inicial φ vale π/2 si sale quieto de +A, 3π/2 si sale de −A, y 0 o π si pasa por el centro hacia +x o hacia −x.',
      voz: 'Una sombra que gira: rápida en el centro, con más aceleración en los extremos.',
      dibujo: sombra({ fase: 3 * PI / 4, textoFase: 'ω · t + φ', textoA: 'A = 20 cm', pesa: true }),
    },
    mundo: (() => {
      // Motor Toyota 1NZ-FE: carrera de 84,7 mm, así que el pistón va 4,2 cm a cada lado del centro de su recorrido. A 3000 rpm
      // da 50 vaivenes por segundo: ω = 100π rad/s. Las cuentas usan los números que se ven (0,042 m).
      const A0 = 0.042, w = 100 * PI, am = w * w * A0, vm = w * A0;
      return {
        hecho: 'El pistón de un auto acelera cientos de veces g',
        parrafos: [
          'En el motor 1NZ-FE de Toyota, el de autos como el Yaris, cada pistón sube y baja 84,7 mm dentro de su cilindro. Una biela lo une al cigüeñal, que gira, y por eso su vaivén es casi un MAS: casi la sombra de un giro.',
          [`Con el cigüeñal a 3000 vueltas por minuto, el pistón da 50 vaivenes por segundo, con 4,2 cm de amplitud. Pasa por el centro a unos ${f(vm, 0)} m/s, y en los extremos acelera:`,
            { linea: [AMAX, ` = ω² · `, A, ` = (100π)² · 0,042 ≈ ${f(Math.round(am / 10) * 10, 0)} m/s²`] },
            `Son más de ${f(Math.floor(am / G / 100) * 100, 0)} veces g, y por eso los pistones se fabrican livianos: cada gramo de más pide más fuerza en cada vaivén.`],
        ],
        pregunta: {
          texto: 'Si el motor sube a 6000 vueltas por minuto, el doble, ¿cómo cambia la aceleración máxima del pistón?',
          opciones: [
            { id: 'c', texto: 'Se hace cuatro veces mayor', correcta: true },
            { id: 'doble', texto: 'Se duplica, como las vueltas', error: 'OS-LINEAL-W',
              siFuera: 'Que crezca está bien, y la rapidez máxima sí se duplica. Pero la aceleración máxima va con ω², y el doble de ω da cuatro veces más.' },
            { id: 'igual', texto: 'No cambia: el recorrido es el mismo', error: 'OS-SOLO-A',
              siFuera: 'Es cierto que la amplitud no cambia. Pero la aceleración máxima depende también de ω, y ω se duplicó.' },
            { id: 'mitad', texto: 'Se reduce: cada vaivén dura menos', error: 'OS-INVERSA',
              siFuera: 'Cada vaivén dura menos, sí, y por eso el pistón tiene que cambiar de sentido más rápido: la aceleración crece, no baja.' },
          ],
          porque: 'La aceleración máxima es ω² · A: con el doble de vueltas por minuto, ω se duplica y su cuadrado se cuadruplica, con la misma amplitud.',
        },
        fuente: 'Motor Toyota 1NZ-FE: diámetro de 75 mm y carrera de 84,7 mm (ficha técnica de la serie Toyota NZ).',
      };
    })(),
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoEcuacion(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Una pesa oscila según `, X, ` = ${f(q.A0)} · sen(${q.w}π · t${q.ph.phi === '0' ? '' : ` + ${q.ph.phi}`}), en metros y segundos. ¿Cuál es su período?`],
            datos: [D.ecuacion, D.omega],
            dibujo: sombra({ fase: PI / 4, textoFase: 'ω · t + φ' }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el período ', TT, ': lo que dura una vuelta de la clavija, un vaivén.'] },
              { tipo: 'datos', texto: `Lo que multiplica a t dentro del seno es ω = ${pis(q.w)} rad/s. La amplitud y la fase no hacen falta.` },
              { tipo: 'regla', texto: 'Un vaivén completo es una vuelta, 2π radianes, que se recorre a ω radianes por segundo:', ecuacion: [TT, ' = ', frac('2π', 'ω')] },
              { tipo: 'cuentas', texto: 'Las π se cancelan:', ecuacion: [TT, ' = ', frac('2π', `${pis(q.w)}`), ' = ', cT(`${f(q.T)} s`)] },
              { tipo: 'sentido', texto: 'Un ω mayor da un período menor: gira más rápido.' },
            ],
            respuesta: [TT, ' = ', cT(`${f(q.T)} s`)],
          };
        }
        if (q.tipo === 1) {
          const v_ = q.pide === 'v';
          return {
            enunciado: [`Un émbolo oscila en MAS con una amplitud de ${f(q.A0 * 100)} cm y una frecuencia de ${f(q.fr)} Hz. ¿Cuál es su ${v_ ? 'rapidez máxima' : 'aceleración máxima'}?`],
            datos: [D.omega, v_ ? D.vmax : D.amax, D.cm],
            dibujo: sombra({ fase: PI / 4, textoA: `A = ${f(q.A0 * 100)} cm` }),
            pasos: [
              { tipo: 'pide', texto: v_ ? ['Piden ', VMAX, ', la rapidez al pasar por el centro.'] : ['Piden ', AMAX, ', la aceleración en los extremos.'] },
              { tipo: 'datos', texto: `Amplitud, ${f(q.A0)} m; frecuencia, ${f(q.fr)} vaivenes por segundo.` },
              { tipo: 'regla', texto: 'Primero ω = 2π · f, y después la fórmula del máximo:', ecuacion: v_ ? [VMAX, ' = ω · ', A] : [AMAX, ' = ω² · ', A] },
              { tipo: 'cuentas', texto: `Aquí ω vale ${pis(q.w)} rad/s, 2π veces la frecuencia:`, ecuacion: v_ ? [VMAX, ` = ${pis(q.w)} · ${f(q.A0)} = `, cv(`${pis(q.q, 3)} m/s`)] : [AMAX, ` = (${pis(q.w)})² · ${f(q.A0)} = `, ca(`${f(q.q, 3) === '1' ? '' : f(q.q, 3)}π² m/s²`)] },
              { tipo: 'sentido', texto: v_ ? 'Usar f en lugar de ω daría un valor más de seis veces menor.' : 'La aceleración va con ω²: el doble de frecuencia la cuadruplica.' },
            ],
            respuesta: v_ ? [VMAX, ' = ', cv(`${pis(q.q, 3)} m/s`)] : [AMAX, ' = ', ca(`${f(q.q, 3) === '1' ? '' : f(q.q, 3)}π² m/s²`)],
          };
        }
        return {
          enunciado: [`Un bloque de ${f(q.m)} kg unido a un resorte de ${q.k} N/m se ${q.lado > 0 ? 'jala hasta estirar' : 'empuja hasta comprimir'} el resorte ${q.cm} cm y se suelta. Escribe su ecuación, en metros y segundos.`],
          datos: [D.ecuacion, D.omegaK, 'φ = π/2 si sale quieto de +A; φ = 3π/2 si sale quieto de −A'],
          dibujo: carrito({ A: 0.1, regla: [{ x: -0.1, t: `−${q.cm} cm` }, { x: 0, t: '0' }, { x: 0.1, t: `+${q.cm} cm` }], carro: { x: q.lado * 0.1 } }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la ecuación de la posición, ', X, ' en función de t.'] },
            { tipo: 'datos', texto: `Masa ${f(q.m)} kg, constante ${q.k} N/m, y se suelta quieto a ${q.cm} cm del centro, del lado ${q.lado > 0 ? 'positivo (estirado)' : 'negativo (comprimido)'}.` },
            { tipo: 'regla', texto: 'La amplitud es lo que se apartó al soltarlo; ω sale de k y m; la fase, de dónde sale.', ecuacion: [X, ' = ', A, ' · sen(ω · t + φ)'] },
            { tipo: 'cuentas', texto: `La frecuencia angular es ${q.w} rad/s, la raíz de ${q.k}/${f(q.m)}; la amplitud, ${f(q.cm / 100)} m; y la fase, ${q.ph}:`, ecuacion: [X, ' = ', neg(`${f(q.cm / 100)} · sen(${q.w}t + ${q.ph})`)] },
            { tipo: 'sentido', texto: `En t = 0, sen(${q.ph}) vale ${q.lado > 0 ? '1' : '−1'}: x = ${q.lado > 0 ? '+' : '−'}${f(q.cm / 100)} m, justo donde se soltó.` },
          ],
          respuesta: [X, ' = ', neg(`${f(q.cm / 100)} · sen(${q.w}t + ${q.ph})`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoEcuacion((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: ['Un carrito oscila según ', X, ` = ${f(q.A0)} · sen(${q.w === 1 ? '' : f(q.w)}π · t${q.ph.phi === '0' ? '' : ` + ${q.ph.phi}`}), en metros y segundos. ¿Cuál es su período?`],
            datos: [D.ecuacion, D.omega],
            opciones: opciones(q.T, [
              { id: 'w', texto: `${pis(q.w)} s`, error: 'OS-OMEGA-COMO-T', siFuera: `Encontrar ω en la ecuación está bien, pero ω no es el período: el período es 2π entre ω.` },
              { id: 'f', valor: q.w / 2, error: 'O-PER', siFuera: t => `Dividir 2π y ω está bien, pero al revés: ${t.replace(' s', '')} es la frecuencia, vaivenes por segundo, no el período.` },
              { id: 'pi', valor: 1 / q.w, error: 'OS-SOLO-PI', siFuera: t => `Dividir entre ω está bien, pero una vuelta son 2π radianes, no π. Con π sale ${t}, medio vaivén.` },
            ], v => `${f(v)} s`),
            solucion: { texto: 'El período es 2π entre lo que multiplica a t:', ecuacion: [TT, ' = ', frac('2π', `${pis(q.w)}`), ' = ', cT(`${f(q.T)} s`)] },
          };
        }
        if (q.tipo === 1) {
          const v_ = q.pide === 'v', fm = v_ ? x => `${pis(x, 3)} m/s` : x => `${f(x, 3) === '1' ? '' : f(x, 3)}π² m/s²`;
          return {
            pregunta: [`Una plataforma oscila en MAS con una amplitud de ${f(q.A0 * 100)} cm y una frecuencia de ${f(q.fr)} Hz. ¿Cuál es su ${v_ ? 'rapidez máxima' : 'aceleración máxima'}?`],
            datos: [D.omega, v_ ? D.vmax : D.amax, D.cm],
            opciones: opciones(q.q, [
              { id: 'f', texto: v_ ? `${f(q.fr * q.A0, 3)} m/s` : `${f(q.fr * q.fr * q.A0, 3)} m/s²`, error: 'OS-F-COMO-OMEGA', siFuera: `La fórmula está bien, pero se usó la frecuencia en hertz como si fuera ω. ω es 2π veces la frecuencia.` },
              { id: 'cm', valor: q.q * 100, error: 'OS-CM', siFuera: t => `ω está bien, pero la amplitud va en metros: ${f(q.A0 * 100)} cm son ${f(q.A0)} m. Con centímetros sale ${t}.` },
              v_ ? { id: 'cuad', texto: `${f(q.w * q.w * q.A0, 3) === '1' ? '' : f(q.w * q.w * q.A0, 3)}π² m/s`, error: 'OS-CUADRADO', siFuera: 'ω está bien, pero la rapidez máxima va con ω, no con ω²: esa es la aceleración máxima.' }
                : { id: 'lineal', texto: `${pis(q.w * q.A0, 3)} m/s²`, error: 'OS-LINEAL-W', siFuera: 'ω está bien, pero la aceleración máxima va con ω², no con ω: así sale la rapidez máxima.' },
            ], fm),
            solucion: { texto: `ω vale 2π veces la frecuencia, ${pis(q.w)} rad/s; la amplitud va en metros:`, ecuacion: v_ ? [VMAX, ` = ${pis(q.w)} · ${f(q.A0)} = `, cv(fm(q.q))] : [AMAX, ` = (${pis(q.w)})² · ${f(q.A0)} = `, ca(fm(q.q))] },
          };
        }
        const bien = ecTxt(q.cm / 100, q.w, q.ph);
        return {
          pregunta: [`Un bloque de ${f(q.m)} kg unido a un resorte de ${q.k} N/m se ${q.lado > 0 ? 'jala hasta estirar' : 'empuja hasta comprimir'} el resorte ${q.cm} cm y se suelta desde el reposo. ¿Cuál es su ecuación, en metros y segundos?`],
          datos: [D.ecuacion, D.omegaK, 'φ = π/2 si sale quieto de +A; φ = 3π/2 si sale quieto de −A'],
          opciones: [
            { id: 'c', texto: bien, correcta: true },
            { id: 'fase0', texto: ecTxt(q.cm / 100, q.w, '0'), error: 'OS-FASE-CERO', siFuera: 'La amplitud y ω están bien, pero con φ = 0 el bloque saldría del centro, no de donde se soltó.' },
            { id: 'lado', texto: ecTxt(q.cm / 100, q.w, q.lado > 0 ? '3π/2' : 'π/2'), error: 'OS-FASE-LADO', siFuera: `La amplitud y ω están bien, pero esa fase lo pone en el otro extremo: el resorte se ${q.lado > 0 ? 'estiró' : 'comprimió'}, así que sale de ${q.lado > 0 ? '+A' : '−A'}.` },
            { id: 'sin-raiz', texto: ecTxt(q.cm / 100, q.k / q.m, q.ph), error: 'OS-SIN-RAIZ', siFuera: 'La amplitud y la fase están bien, pero ω es la raíz de k/m; sin la raíz sale un número mucho mayor.' },
          ],
          solucion: { texto: `ω es la raíz de ${q.k}/${f(q.m)}, ${q.w} rad/s; la amplitud, ${f(q.cm / 100)} m; sale quieto de ${q.lado > 0 ? '+A' : '−A'}:`, ecuacion: [X, ' = ', neg(bien.slice(4))] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 5: péndulo simple. Una bolita colgada de un hilo; cambia el largo (g = 10 m/s²). Se reserva: si el período
  // cambia con la masa de la bolita (Predice; O3, González, Mellado y Ruiz 2005).
  // =====================================================================================================================
  const perPend = (L, g = G) => 2 * PI * Math.sqrt(L / g);
  const pendulo1 = (o, extra = {}) => ({ pieza: 'fis-mas', datos: Object.assign({ escena: 'pendulo', pendulos: o.pendulos, escala: o.escala }, extra), estado: {} });
  const angJ = val => 8 * Math.cos(2 * PI * ((val.t || 0) % perPend(val.L)) / perPend(val.L));

  // Ejemplos de la idea 5. Cuentas rehechas aparte (cuentas.js): 2π√(0,4/10) = 0,4π; 45/30; 78 + 4/2; T² = 4L → L = 1;
  // 0,8 · 2; 2π√(0,4/1,6) = π; T² = 4 · 2,5 = 10; 4 · 10 · 0,9/1,9²; 2 · √4; f/2 → L × 4; 3T/4; 2 · √1,21; m = k · L/g.
  const EJEMPLOS_PENDULO = [
    { nivel: 1, titulo: 'El período de un péndulo',
      figura: pendulo1({ pendulos: [{ L: 0.4, ang: 8, tam: 9, textoL: 'L = 0,4 m', arco: 8, texto: 'T = ?' }] }),
      enunciado: ['Una bolita cuelga de un hilo y el péndulo mide 0,4 m hasta el centro de la bolita. Si oscila abriéndose poco, ¿cuánto dura cada vaivén?'],
      datos: [D.pendulo, D.g, D.pi],
      solucion: [{ texto: 'Se reemplaza el largo y la gravedad: L/g = 0,04, y su raíz es 0,2.', ecuacion: [TT, ' = 2π · 0,2 = 0,4π s ≈ ', cT('1,26 s')] }],
      respuesta: [TT, ' ≈ ', cT('1,26 s')] },
    { nivel: 1, titulo: 'Cambiar la bolita',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, relleno: 0.3, texto: '20 g: 1,6 s' }, { L: 1, ang: 8, tam: 9, relleno: 0.95, texto: '80 g: ?' }] }),
      enunciado: ['Un péndulo con una bolita de 20 g tarda 1,6 s en cada vaivén. Se cambia por una bolita de 80 g del mismo tamaño, con el mismo hilo. ¿Cuánto tarda ahora?'],
      datos: [D.pendulo],
      solucion: [{ texto: 'En la fórmula del período solo están el largo y g. La masa de la bolita no aparece, y el largo es el mismo.', ecuacion: [TT, ' = ', cT('1,6 s'), ', igual que antes'] }],
      respuesta: [TT, ' = ', cT('1,6 s')] },
    { nivel: 1, titulo: 'Contar vaivenes',
      figura: pendulo1({ pendulos: [{ L: 1, ang: -8, tam: 9, arco: 8, texto: '30 vaivenes en 45 s' }] }),
      enunciado: ['Con un cronómetro cuentas que un péndulo da 30 vaivenes completos en 45 s. ¿Cuál es su período?'],
      datos: [['Período ', TT, ': lo que dura un vaivén completo']],
      solucion: [{ texto: 'Los 45 s se reparten entre 30 vaivenes iguales:', ecuacion: [TT, ' = ', frac('45 s', '30'), ' = ', cT('1,5 s')] }],
      respuesta: [TT, ' = ', cT('1,5 s')] },
    { nivel: 1, titulo: 'El largo verdadero',
      figura: pendulo1({ pendulos: [{ L: 0.8, ang: 0, tam: 14, texto: 'hilo 78 cm; bolita de 4 cm' }] }),
      enunciado: ['Un péndulo tiene un hilo de 78 cm y una bolita de 4 cm de diámetro atada al final del hilo. ¿Cuál es el largo L que va en la fórmula del período?'],
      datos: [[LL, ': del punto de donde cuelga hasta el centro de la bolita']],
      solucion: [{ texto: 'El centro de la bolita está a medio diámetro, 2 cm, más abajo del final del hilo:', ecuacion: [LL, ' = 78 + 2 = ', cL('80 cm')] }],
      respuesta: [LL, ' = ', cL('80 cm')] },
    { nivel: 1, titulo: 'Abrirlo un poco más',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 5, tam: 9, texto: 'a 5°: 1,2 s' }, { L: 1, ang: 8, tam: 9, texto: 'a 8°: ?' }] }),
      enunciado: ['Un péndulo soltado a 5° de la vertical tarda 1,2 s por vaivén. Lo sueltas ahora a 8°, que sigue siendo un ángulo pequeño. ¿Cuánto tarda?'],
      datos: [D.pendulo],
      solucion: [{ texto: 'Con ángulos pequeños, el período no depende de cuánto se abre: la fórmula solo tiene L y g.', ecuacion: [TT, ' = ', cT('1,2 s')] }],
      respuesta: [TT, ' = ', cT('1,2 s')] },
    { nivel: 2, titulo: 'El largo desde el período',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, textoL: 'L = ?', arco: 8, texto: 'T = 2 s' }] }),
      enunciado: ['¿Qué largo debe tener un péndulo para que cada vaivén dure 2 s?'],
      datos: [D.pendulo, D.g, D.pi2],
      solucion: [
        { texto: 'Se eleva al cuadrado la fórmula para quitar la raíz:', ecuacion: [TT, '² = 4π² · ', frac(LL, 'g'), '   ;   ', '4 = 4 · 10 · ', frac(LL, '10')] },
        { texto: 'El 4 · 10 / 10 es 4, así que queda 4 = 4 · L:', ecuacion: [LL, ' = ', cL('1 m')] },
      ],
      respuesta: [LL, ' = ', cL('1 m')] },
    { nivel: 2, titulo: 'Cuatro veces más largo',
      figura: pendulo1({ pendulos: [{ L: 0.25, ang: 8, tam: 8, textoL: 'L', texto: '0,8 s' }, { L: 1, ang: 8, tam: 8, textoL: '4L', texto: 'T = ?' }] }),
      enunciado: ['Un péndulo tarda 0,8 s en cada vaivén. Con un hilo cuatro veces más largo y la misma bolita, ¿cuánto tarda?'],
      datos: [D.pendulo],
      solucion: [
        { texto: 'El período va con la raíz del largo: si L se multiplica por 4, T se multiplica por √4 = 2.' },
        { texto: 'Se multiplica el período de antes:', ecuacion: [TT, ' = 0,8 · 2 = ', cT('1,6 s')] },
      ],
      respuesta: [TT, ' = ', cT('1,6 s')] },
    { nivel: 2, titulo: 'Un péndulo en la Luna',
      figura: pendulo1({ pendulos: [{ L: 0.4, ang: 8, tam: 9, textoL: 'L = 0,4 m', arco: 8, texto: 'en la Luna: T = ?' }] }),
      enunciado: ['Un astronauta lleva a la Luna un péndulo de 0,4 m. Allá, g = 1,6 m/s². ¿Cuánto dura cada vaivén?'],
      datos: [D.pendulo, D.pi],
      solucion: [
        { texto: 'Con la gravedad de la Luna, L/g = 0,4/1,6 = 0,25, y su raíz es 0,5.' },
        { texto: 'Se reemplaza:', ecuacion: [TT, ' = 2π · 0,5 = π s ≈ ', cT('3,14 s')] },
      ],
      respuesta: [TT, ' ≈ ', cT('3,14 s')] },
    { nivel: 2, titulo: 'El ritmo de un columpio',
      figura: pendulo1({ pendulos: [{ L: 2.5, ang: 8, tam: 12, textoL: 'L = 2,5 m', arco: 8, texto: 'f = ?' }] }),
      enunciado: ['Un columpio se comporta como un péndulo de 2,5 m cuando se mece poco. ¿Cuál es su período y cuántos vaivenes da por segundo?'],
      datos: [D.pendulo, D.frecuencia, D.g, D.pi2],
      solucion: [
        { texto: 'Con la fórmula al cuadrado:', ecuacion: [TT, '² = 4 · 10 · ', frac('2,5', '10'), ' = 10', '   ;   ', TT, ' = √10 ≈ ', cT('3,16 s')] },
        { texto: 'La frecuencia es la inversa:', ecuacion: ['f = ', frac('1', '3,16 s'), ' ≈ ', neg('0,32 Hz')] },
      ],
      respuesta: [TT, ' ≈ ', cT('3,16 s'), ' y f ≈ ', neg('0,32 Hz')] },
    { nivel: 2, titulo: 'Medir g con un péndulo',
      figura: pendulo1({ pendulos: [{ L: 0.9, ang: 8, tam: 9, textoL: 'L = 0,9 m', arco: 8, texto: 'T = 1,9 s' }] }),
      enunciado: ['En un laboratorio de Puno, un péndulo de 0,9 m tarda 1,9 s por vaivén. ¿Qué valor de g da esta medición?'],
      datos: [D.pendulo, D.pi2],
      solucion: [
        { texto: 'Se eleva al cuadrado la fórmula y se despeja g:', ecuacion: ['g = ', frac(['4π² · ', LL], [TT, '²'])] },
        { texto: 'Con π² = 10:', ecuacion: ['g = ', frac('4 · 10 · 0,9', '1,9²'), ' = ', frac('36', '3,61'), ' ≈ ', neg('9,97 m/s²')] },
      ],
      respuesta: ['g ≈ ', neg('9,97 m/s²')] },
    // Nivel 3: correctas en C, A, E, B y D.
    { nivel: 3, titulo: 'En otro astro',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, texto: 'Tierra: 2 s' }, { L: 1, ang: 8, tam: 9, texto: 'otro astro: ?' }] }),
      enunciado: ['Un péndulo tarda 2 s por vaivén en la Tierra. Se lleva a un astro donde la gravedad es la cuarta parte que en la Tierra. ¿Cuánto tarda allá?'],
      alternativas: ['1 s', '8 s', '4 s', '0,5 s', '2 s'],
      datos: [D.pendulo],
      solucion: [
        { texto: 'El período va con la raíz de L/g. Con g cuatro veces menor, L/g es cuatro veces mayor, y su raíz, el doble:', ecuacion: [TT, ' = 2 · √4 = ', cT('4 s')] },
        { texto: '1 s invierte la raíz; 8 s olvida la raíz; 0,5 s hace al período proporcional a g; 2 s supone que la gravedad no influye.' },
      ],
      respuesta: [neg('C'), ', ', cT('4 s')] },
    { nivel: 3, titulo: 'La mitad de frecuencia',
      figura: pendulo1({ pendulos: [{ L: 0.5, ang: 8, tam: 9, textoL: 'L = 0,5 m', texto: 'f' }, { L: 2, ang: 8, tam: 9, textoL: 'L = ?', texto: 'f/2' }] }),
      enunciado: ['Un péndulo mide 0,5 m. ¿Cuánto hay que alargarlo para que su frecuencia baje a la mitad?'],
      alternativas: ['1,5 m', '0,5 m', '2 m', '0,25 m'],
      datos: [D.pendulo, D.frecuencia],
      solucion: [
        { texto: 'La mitad de frecuencia es el doble de período, y el doble de período pide cuatro veces el largo: 4 · 0,5 = 2 m. Hay que agregarle la diferencia:', ecuacion: ['2 − 0,5 = ', cL('1,5 m')] },
        { texto: '0,5 m solo duplica el largo, como si T fuera proporcional a L; 2 m es el largo final, no lo que se agrega; 0,25 m lo acorta.' },
      ],
      respuesta: [neg('A'), ', ', cL('1,5 m'), ' más'] },
    { nivel: 3, titulo: 'Dos veces por el centro',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 10, tam: 9, arco: 10, texto: 'sale del extremo; T = 2 s' }] }),
      enunciado: ['Un péndulo de período 2 s se suelta desde un extremo. ¿Cuánto tarda en pasar por segunda vez por el punto más bajo, donde va más rápido?'],
      alternativas: ['0,5 s', '1 s', '2 s', '3 s', '1,5 s'],
      datos: [['Período ', TT, ': un vaivén completo, de un extremo al otro y de vuelta']],
      solucion: [
        { texto: 'Del extremo al punto más bajo hay un cuarto de vaivén, 0,5 s. Sigue hasta el otro extremo, otro cuarto, y vuelve al punto más bajo, otro cuarto:', ecuacion: ['3 · ', frac([TT], '4'), ' = 3 · 0,5 = ', cT('1,5 s')] },
        { texto: '0,5 s es la primera pasada; 1 s llega al otro extremo; 2 s vuelve a donde salió; 3 s cuenta seis cuartos.' },
      ],
      respuesta: [neg('E'), ', ', cT('1,5 s')] },
    { nivel: 3, titulo: 'El péndulo que se alargó',
      figura: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, textoL: 'L', texto: '2 s' }, { L: 1.21, ang: 8, tam: 9, textoL: '1,21 L', texto: '?' }] }),
      enunciado: ['El péndulo de un reloj tarda 2 s por vaivén. Con el calor, su largo aumenta en 21 %. ¿Cuánto dura ahora cada vaivén?'],
      alternativas: ['2,42 s', '2,2 s', '1,82 s', '2,1 s'],
      datos: [D.pendulo, 'Aumentar en 21 % es multiplicar por 1,21'],
      solucion: [
        { texto: 'El largo se multiplica por 1,21 y el período, por su raíz, que es 1,1:', ecuacion: [TT, ' = 2 · ', raiz('1,21'), ' = 2 · 1,1 = ', cT('2,2 s')] },
        { texto: '2,42 s olvida la raíz; 1,82 s divide en vez de multiplicar; 2,1 s toma la mitad del 21 %.' },
      ],
      respuesta: [neg('B'), ', ', cT('2,2 s')] },
    { nivel: 3, titulo: 'Péndulo y resorte a la par',
      figura: pendulo1({ pendulos: [{ L: 0.4, ang: 8, tam: 9, textoL: 'L = 0,4 m', arco: 8 }] }),
      enunciado: ['Un péndulo de 0,4 m oscila al mismo ritmo que una pesa colgada de un resorte de 100 N/m. ¿Cuál es la masa de la pesa?'],
      alternativas: ['0,04 kg', '40 kg', '25 kg', '4 kg'],
      datos: [D.pendulo, D.periodo, D.g],
      solucion: [
        { texto: 'El mismo período pide el mismo cociente dentro de la raíz: m/k = L/g.', ecuacion: ['m = ', frac('k · L', 'g'), ' = ', frac('100 · 0,4', '10'), ' = ', neg('4 kg')] },
        { texto: '0,04 kg cambia k por g; 40 kg olvida dividir entre g; 25 kg invierte la fracción.' },
      ],
      respuesta: [neg('D'), ', ', neg('4 kg')] },
  ];

  // Así se resuelve y Ahora tú: período desde L, largo desde T (π² = 10), y factores de examen (otro astro, otro largo).
  function casoPendulo(tipo, r, resuelto) {
    if (tipo === 0) { const L = r.de(resuelto ? [0.49, 1.69, 0.09] : [0.36, 0.64, 0.81, 1.21, 1.44, 2.25]); return { tipo, L, T: 2 * Math.sqrt(L) }; }   // sin 0,25 m: 4 · L = T (Ahora tú, 4 opciones)
    if (tipo === 1) { const T = r.de(resuelto ? [0.8, 1.4, 2.6] : [1.2, 1.6, 2, 3]); return { tipo, T, L: T * T / 4 }; }   // sin 1 s: T/4 = L
    return elegir(() => {
      const [pl, pg] = r.de(resuelto ? [[9, 1], [1, 1 / 9], [2, 1 / 2]] : [[4, 1], [1, 1 / 4], [1, 4], [16, 1], [2, 2]]);
      const T0 = r.de(resuelto ? [0.6, 1.5, 3] : [0.5, 0.8, 1.2, 2, 2.4]), fac = Math.sqrt(pl / pg), Tn = T0 * fac;
      return exacto(Tn) && distintos(Tn, v => f(v), T0 * pl / pg, T0 / fac, T0) && { tipo, pl, pg, T0, fac, Tn };
    });
  }
  const cambioP = (pl, pg) => {
    const largo = pl === 1 ? 'con el mismo hilo' : `con un hilo ${f(pl)} veces más largo`;
    const lugar = pg === 1 ? 'en el mismo lugar' : pg < 1 ? `en un astro donde g es ${pg === 0.5 ? 'la mitad' : pg === 0.25 ? 'la cuarta parte' : 'la novena parte'} que en la Tierra` : `en un astro donde g es ${f(pg)} veces la de la Tierra`;
    return `${largo} y ${lugar}`;
  };

  const pendulo = {
    id: 'pendulo',
    titulo: 'Péndulo simple',
    pregunta: '¿De qué depende el ritmo de un péndulo?',
    temas: ['Péndulo simple'],
    pieza: 'fis-mas',
    aprendizaje: 'Con ángulos pequeños, T = 2π · √(L/g): no depende de la masa ni de la amplitud; L llega hasta el centro de la bolita.',
    actividad: 'Cambiar el largo del hilo de un péndulo y cronometrar su vaivén.',
    lee: {
      tarjetas: [
        { titulo: 'Una bolita en un hilo', texto: 'Una plomada de albañil que se mece, una tuerca atada a un hilo de pescar, el péndulo de un reloj de pared: una cosa pesada y chica colgada de un hilo liviano que no se estira. Si se abre poco, se llama péndulo simple.',
          dibujo: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 10, arco: 8 }] }) },
        { titulo: 'El largo y el ángulo', texto: ['El largo del péndulo, ', LL, ', se mide desde el punto de donde cuelga hasta el centro de la bolita, no solo el hilo. El ángulo θ con la vertical tiene que ser pequeño, de unos 10° o menos.'] },
        { titulo: 'Qué mirar al jugar', texto: ['Cambia el largo y mira el cronómetro. ¿Qué tan largo tiene que ser para que el vaivén dure más?'] },
      ],
    },
    ejemplos: EJEMPLOS_PENDULO,
    juega: {
      pieza: 'fis-mas',
      consigna: 'El péndulo va y viene solo, abriéndose 8°, en la Tierra. Cambia el largo del hilo.',
      mision: {
        texto: 'Consigue un péndulo que tarde el doble que uno de 0,25 m.',
        // Una sola en la lista: 1 m (√4 = 2).
        logrado: val => Math.abs(val.L - 1) < 1e-9,
        bien: 'Listo: el doble de período pidió cuatro veces el largo.',
        pista: 'Duplicar el largo no basta: el período crece más despacio que el largo.',
      },
      voz: '¿El vaivén crece igual de rápido que el largo?',
      leyenda: [
        { s: LL, t: 'largo: hasta el centro de la bolita' },
        { s: TT, t: 'período: lo que dura un vaivén' },
      ],
      controles: [
        { id: 'L', etiqueta: 'Largo, L', color: 'c-d', opciones: [0.25, 0.5, 1, 1.5, 2].map(v => ({ valor: v, texto: `${f(v)} m` })), inicio: 0.5 },
        { id: 't', etiqueta: 't', min: 0, max: 6, paso: 0.02, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 1, modo: 'repite' } },
      ],
      dibujo: val => pendulo1({ pendulos: [{ L: val.L, ang: angJ(val), tam: 10, textoL: `L = ${f(val.L)} m`, arco: 8 }], escala: 90 }),
      lectura: val => [`10 vaivenes duran ${f(10 * perPend(val.L), 1)}\u00a0s: `, TT, ` ≈ ${f(perPend(val.L))}\u00a0s`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Un péndulo de 1 m con una bolita de 50 g tarda unos 2 s en cada vaivén. Cambias la bolita por una de 200 g del mismo tamaño, con el mismo hilo. ¿Cuánto tarda ahora?',
      datos: ['Con la bolita de 50 g: unos 2 s por vaivén', 'El hilo mide lo mismo y se abre poco'],
      opciones: [
        { id: 'c', texto: 'Unos 2 s, igual', correcta: true },
        { id: 'resorte', texto: 'Unos 4 s: con cuatro veces la masa, el doble', error: 'OS-MASA-RESORTE',
          siFuera: 'En un resorte sí: cuatro veces la masa duplica el período. Pero en el péndulo la fuerza que lo trae de vuelta es el peso, que también crece cuatro veces.' },
        { id: 'rapido', texto: 'Menos de 2 s: la pesada cae más rápido', error: 'O3',
          siFuera: 'Es cierto que a la pesada la jala un peso mayor. Pero también tiene más masa que mover, y las dos cosas crecen igual: cae igual de rápido.' },
        { id: 'lento', texto: 'Más de 2 s: a la pesada le cuesta moverse', error: 'O3',
          siFuera: 'Es cierto que cuesta más moverla, porque tiene más masa. Pero su peso, que la mueve, es justo ese tanto mayor: se compensan.' },
      ],
      // Mismo tamaño, como dice el enunciado (lector en frío, 1 dic): la de 200 g se distingue por el relleno, no por el radio.
        dibujo: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 10, relleno: 0.3, texto: '50 g: unos 2 s' }, { L: 1, ang: 8, tam: 10, relleno: 0.95, texto: '200 g: ?' }] }),
      revelar: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 10, relleno: 0.3, texto: '50 g: unos 2 s' }, { L: 1, ang: 8, tam: 10, relleno: 0.95, texto: '200 g: unos 2 s' }] }),
      coincide: 'Coincide: la pesada tiene cuatro veces más peso, pero también cuatro veces más masa que mover. Van juntas, y el período no cambia.',
    },
    mira: {
      haz: ['Suéltalas', 'Mira un solo péndulo', 'Cambia el largo', 'Llévalo a la Luna'],
      pieza: 'fis-mas',
      datos: { pasos: [
        pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 10, relleno: 0.3, texto: '50 g' }, { L: 1, ang: 8, tam: 10, relleno: 0.95, texto: '200 g' }] }).datos,
        pendulo1({ pendulos: [{ L: 1, ang: 0, tam: 10, relleno: 0.3, texto: '50 g' }, { L: 1, ang: 0, tam: 10, relleno: 0.95, texto: '200 g' }] }).datos,
        pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, textoL: 'L', arco: 8, textoAng: 'θ' }] }).datos,
        pendulo1({ pendulos: [{ L: 0.25, ang: 8, tam: 8, textoL: '0,25 m', texto: 'T ≈ 0,99 s' }, { L: 1, ang: 8, tam: 8, textoL: '1 m', texto: 'T ≈ 1,99 s' }] }).datos,
        pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 8, textoL: '1 m', texto: 'Tierra: 1,99 s' }, { L: 1, ang: 8, tam: 8, textoL: '1 m', texto: 'Luna: 4,97 s' }] }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'La bolita de 200 g pesa cuatro veces más que la de 50 g: el peso que la empuja de vuelta por el arco es cuatro veces mayor.' },
        { estado: { paso: 1 }, texto: 'Pero también tiene cuatro veces más masa que mover. Cuatro veces más fuerza sobre cuatro veces más masa da la misma aceleración: llegan juntas abajo.', ecuacion: [AC, ' = ', frac('4 · m · g · sen θ', '4 · m'), ' = g · sen θ'] },
        { estado: { paso: 2 }, texto: 'Con ángulos pequeños, esa aceleración es proporcional a cuánto se apartó la bolita, como en un resorte: es un MAS, y su ω² vale g/L.', ecuacion: ['ω² = ', frac('g', LL)] },
        { estado: { paso: 3 }, texto: 'Lo que cuenta es el largo: cuatro veces más largo, el vaivén dura el doble, porque el período va con la raíz de L.', ecuacion: [TT, ' = 2π · ', raiz(frac('1', '10')), ' ≈ 1,99 s'] },
        { estado: { paso: 4 }, texto: 'Con menos gravedad, como en la Luna, donde g = 1,6 m/s², el mismo péndulo es más lento.', ecuacion: [TT, ' = 2π · ', raiz(frac('1', '1,6')), ' ≈ 4,97 s'] },
      ],
    },
    regla: {
      texto: 'Si se abre poco, el péndulo hace un MAS. Su período depende solo del largo y de la gravedad: no de la masa de la bolita ni de cuánto se abre. Cuatro veces más largo, tarda el doble; con menos gravedad, tarda más. El largo va desde el punto de donde cuelga hasta el centro de la bolita.',
      ecuacion: [TT, ' = 2π · ', raiz(frac(LL, 'g')), '   ·   ', 'ω = ', raiz(frac('g', LL))],
      condicion: 'el ángulo es pequeño (unos 10° o menos), el hilo no se estira y pesa poco frente a la bolita, y el aire casi no frena.',
      voz: 'Solo el largo y la gravedad marcan el ritmo; la bolita, no.',
      dibujo: pendulo1({ pendulos: [{ L: 1, ang: 8, tam: 9, textoL: 'L = 1 m', arco: 8, texto: 'g = 10 m/s²; T ≈ 1,99 s' }] }),
    },
    mundo: {
      hecho: 'Un reloj de péndulo que atrasaba cerca del ecuador',
      parrafos: [
        'En 1672, el astrónomo francés Jean Richer viajó a Cayena, en la Guayana, muy cerca del ecuador, para observar el cielo. Llevaba un reloj de péndulo ajustado en París, y allá descubrió que atrasaba unos dos minutos y medio cada día.',
        ['El reloj cuenta vaivenes, y en Cayena cada vaivén duraba un poquito más que en París:',
          { linea: [TT, ' = 2π · ', raiz(frac(LL, 'g'))] },
          'Con el mismo largo, eso solo se explica si g es menor cerca del ecuador. Newton usó la medida de Richer como prueba de que la Tierra está achatada en los polos.'],
      ],
      pregunta: {
        texto: 'Para que el reloj de Richer marcara bien en Cayena, ¿qué había que hacer con su péndulo?',
        opciones: [
          { id: 'c', texto: 'Acortarlo un poco', correcta: true },
          { id: 'alargar', texto: 'Alargarlo un poco', error: 'OS-ALARGAR',
            siFuera: 'Es cierto que había que cambiar el largo, porque es lo único que se puede tocar. Pero un péndulo más largo es más lento, y el reloj ya iba lento.' },
          { id: 'pesa', texto: 'Ponerle una bolita más pesada', error: 'O3',
            siFuera: 'Cambiar algo del péndulo está bien, pero la masa de la bolita no cambia el período: solo el largo y la gravedad.' },
          { id: 'abrir', texto: 'Soltarlo desde más lejos', error: 'O1',
            siFuera: 'Con ángulos pequeños el período no depende de cuánto se abre; y si se abre mucho, el vaivén se vuelve aún un poco más lento.' },
        ],
        porque: 'Con g menor, el período crece. Para devolverle su ritmo hay que bajar el cociente L/g a lo que era en París, y con g menor eso pide un largo un poco menor.',
      },
      fuente: 'Newton, Principia, libro III; MacTutor, «Jean Richer»: en Cayena, en 1672, el reloj atrasaba unos 2,5 minutos por día.',
    },
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoPendulo(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un péndulo mide ${f(q.L)} m hasta el centro de su bolita y se abre poco. ¿Cuánto dura cada vaivén?`],
            datos: [D.pendulo, D.g, D.pi2],
            dibujo: pendulo1({ pendulos: [{ L: q.L, ang: 8, tam: 9, textoL: `L = ${f(q.L)} m`, arco: 8, texto: 'T = ?' }] }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el período ', TT, ' del péndulo.'] },
              { tipo: 'datos', texto: `El largo, ${f(q.L)} m, y g = 10 m/s². La masa de la bolita no hace falta.` },
              { tipo: 'regla', texto: 'Con ángulos pequeños, el período depende del largo y de la gravedad:', ecuacion: [TT, ' = 2π · ', raiz(frac(LL, 'g'))] },
              { tipo: 'cuentas', texto: 'Se eleva al cuadrado para usar π² = 10; el 4 · 10 / 10 deja 4 · L:', ecuacion: [TT, `² = 4 · ${f(q.L)} = ${f(q.T * q.T)}`, '   ;   ', TT, ' = ', cT(`${f(q.T)} s`)] },
              { tipo: 'sentido', texto: 'Un péndulo de un metro tarda unos 2 s; uno más corto tarda menos.' },
            ],
            respuesta: [TT, ' = ', cT(`${f(q.T)} s`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`¿Qué largo debe tener un péndulo para que cada vaivén dure ${f(q.T)} s?`],
            datos: [D.pendulo, D.g, D.pi2],
            dibujo: pendulo1({ pendulos: [{ L: Math.min(2.5, q.L), ang: 8, tam: 9, textoL: 'L = ?', arco: 8, texto: `T = ${f(q.T)} s` }] }),
            pasos: [
              { tipo: 'pide', texto: ['Piden el largo ', LL, ' del péndulo.'] },
              { tipo: 'datos', texto: `El período, ${f(q.T)} s, y g = 10 m/s².` },
              { tipo: 'regla', texto: 'Se eleva al cuadrado la fórmula del período y se despeja L:', ecuacion: [LL, ' = ', frac(['g · ', TT, '²'], '4π²')] },
              { tipo: 'cuentas', texto: 'Con π² = 10, el 10 / 40 deja la cuarta parte de T²:', ecuacion: [LL, ` = 10 · ${f(q.T * q.T)} / 40 = `, cL(`${f(q.L, 3)} m`)] },
              { tipo: 'sentido', texto: 'Para el doble de período haría falta cuatro veces ese largo.' },
            ],
            respuesta: [LL, ' = ', cL(`${f(q.L, 3)} m`)],
          };
        }
        return {
          enunciado: [`Un péndulo tarda ${f(q.T0)} s por vaivén en la Tierra. ¿Cuánto tarda ${cambioP(q.pl, q.pg)}?`],
          datos: [D.pendulo],
          pasos: [
            { tipo: 'pide', texto: 'Piden el nuevo período.' },
            { tipo: 'datos', texto: `En la Tierra, ${f(q.T0)} s. Cambian: ${cambioP(q.pl, q.pg)}.` },
            { tipo: 'regla', texto: 'El período va con la raíz de L/g: se mira cuántas veces cambia ese cociente y se saca la raíz.', ecuacion: [TT, ' = 2π · ', raiz(frac(LL, 'g'))] },
            { tipo: 'cuentas', texto: `L/g queda multiplicado por ${f(q.pl / q.pg)}; su raíz es ${f(q.fac)}:`, ecuacion: [TT, ` = ${f(q.T0)} · ${f(q.fac)} = `, cT(`${f(q.Tn)} s`)] },
            { tipo: 'sentido', texto: q.Tn > q.T0 ? 'Más largo o menos gravedad: más lento.' : 'Más corto o más gravedad: más rápido.' },
          ],
          respuesta: [TT, ' = ', cT(`${f(q.Tn)} s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoPendulo((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un péndulo mide ${f(q.L)} m, desde donde cuelga hasta el centro de la bolita. Si se abre poco, ¿cuál es su período?`],
            datos: [D.pendulo, D.g, D.pi2],
            opciones: opciones(q.T, [
              { id: 'lineal', valor: 4 * q.L, error: 'OS-T-PROP-L', siFuera: t => `Elevar al cuadrado está bien, pero ${t} es T², no T. El período va con la raíz del largo.` },
              { id: 'inv', valor: 20 / Math.sqrt(q.L), error: 'OS-INVIERTE', siFuera: t => `La fórmula es la correcta, pero dentro de la raíz va L/g, no g/L. Al revés sale ${t}.` },
              { id: 'medio', valor: q.T / 2, error: 'OS-MEDIO-T', siFuera: t => `La raíz está bien, pero ${t} es medio vaivén, de un extremo al otro. El período es el vaivén completo.` },
            ], v => `${f(v)} s`),
            solucion: { texto: 'Al cuadrado y con π² = 10, T² = 4 · L:', ecuacion: [TT, `² = 4 · ${f(q.L)} = ${f(q.T * q.T)}`, '   ;   ', TT, ' = ', cT(`${f(q.T)} s`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Quieres un péndulo que tarde ${f(q.T)} s en cada vaivén completo. ¿Qué largo debe tener?`],
            datos: [D.pendulo, D.g, D.pi2],
            opciones: opciones(q.L, [
              { id: 'sin-cuad', valor: q.T / 4, error: 'OS-SIN-CUADRADO', siFuera: t => `Despejar L está bien, pero el período va al cuadrado. Sin elevarlo sale ${t}.` },
              { id: 'dos-pi', valor: q.T * q.T / 2, error: 'OS-2PI', siFuera: t => `Elevar T al cuadrado está bien, pero también hay que elevar el 2π: es 4π², no 2π. Así sale ${t}.` },
              { id: 'medio', valor: q.T * q.T / 16, error: 'OS-MEDIO-T', siFuera: t => `El despeje está bien, pero usaste medio vaivén como período. Con ${f(q.T / 2)} s sale ${t}.` },
            ], v => `${f(v, 3)} m`),
            solucion: { texto: 'Se despeja L de la fórmula al cuadrado, con π² = 10:', ecuacion: [LL, ` = 10 · ${f(q.T * q.T)} / 40 = `, cL(`${f(q.L, 3)} m`)] },
          };
        }
        return {
          pregunta: [`Un péndulo tarda ${f(q.T0)} s por vaivén en la Tierra. ¿Cuánto tarda ${cambioP(q.pl, q.pg)}?`],
          datos: [D.pendulo],
          opciones: opciones(q.Tn, [
            { id: 'sin-raiz', valor: q.T0 * q.pl / q.pg, error: 'OS-SIN-RAIZ', siFuera: t => `Ver cuánto cambia L/g está bien, pero el período va con su raíz. Sin ella sale ${t}.` },
            { id: 'inv', valor: q.T0 / q.fac, error: 'OS-INVIERTE', siFuera: t => `La raíz está bien, pero del cociente L/g, no g/L. Al revés sale ${t}.` },
            { id: 'igual', valor: q.T0, error: 'OS-COMPENSA', siFuera: t => `Es cierto que no importa la bolita, pero sí el largo y la gravedad, y aquí L/g cambió. ${t} es el de antes.` },
          ], v => `${f(v)} s`),
          solucion: { texto: `L/g se multiplica por ${f(q.pl / q.pg)}; el período, por su raíz:`, ecuacion: [TT, ` = ${f(q.T0)} · ${f(q.fac)} = `, cT(`${f(q.Tn)} s`)] },
        };
      },
    },
  };

  // =====================================================================================================================
  // Idea 6: energía en el MAS. El carrito (k = 100 N/m, m = 1 kg) con sus barras de energía. En el juego se estira y se
  // sostiene (no se suelta). Se reserva: qué parte de la energía es cinética a media amplitud (Predice; OS-MITAD).
  // =====================================================================================================================
  const K6 = 100, ESC6 = 3.125;                    // la barra llena: ½ · 100 · 0,25² J
  const barra = (EP, EC_, o = {}) => Object.assign({ EPE: EP, EC: EC_, EM: o.EM || ESC6 }, o.textos === false ? {} : { textoPE: o.tPE || `E_{PE} = ${f(EP, 3)} J`, textoC: o.tC || `E_{C} = ${f(EC_, 3)} J` });

  // Ejemplos de la idea 6. Cuentas rehechas aparte (cuentas.js): ½ · 200 · 0,1²; √(2 · 4/0,5); 5 − 2; ½ · 400 · 0,05²;
  // √(50/2) · 0,4; 0,8 · 4; 10 · √(0,05² − 0,03²); ½ · 0,5 · 20² · 0,1²; x = (√3/2) · 20; x = 12/√2; ½kA² de los tres;
  // ½ · 200 · (0,1² − 0,08²); 10 · √(0,13² − 0,05²).
  const EJEMPLOS_ENERGIA = [
    { nivel: 1, titulo: 'La energía guardada',
      figura: carrito({ A: 0.1, carro: { x: 0.1 } }, { barras: barra(1, 0, { EM: 1, tPE: 'E_{PE} = ?', textos: true, tC: '' }) }),
      enunciado: ['Estiras 10 cm un resorte de 200 N/m unido a un carrito y lo sostienes. ¿Cuánta energía guarda el resorte?'],
      datos: [D.epe, D.cm],
      solucion: [{ texto: 'Con la elongación en metros, 0,1 m:', ecuacion: [EPE, ' = ½ · 200 · 0,1² = ', neg('1 J')] }],
      respuesta: [EPE, ' = ', neg('1 J')] },
    { nivel: 1, titulo: 'Toda la energía en el centro',
      figura: carrito({ A: 0.1, carro: { x: 0, fantasmas: [{ x: 0.1, t: 'extremo' }] } }, { barras: barra(0, 3, { EM: 3, textos: false }) }),
      enunciado: ['Un carrito con un resorte horizontal oscila sin rozamiento con 3 J de energía mecánica. ¿Cuánta energía cinética tiene al pasar por el centro?'],
      datos: [D.em],
      solucion: [{ texto: 'En el centro el resorte no está estirado: su energía es cero. Los 3 J son todos de movimiento.', ecuacion: [EC, ' = 3 − 0 = ', neg('3 J')] }],
      respuesta: [EC, ' = ', neg('3 J')] },
    { nivel: 1, titulo: 'La rapidez desde la energía',
      figura: carrito({ A: 0.1, carro: { x: 0 } }, { textos: [{ x: 8, y: 26, t: '0,5 kg; 4 J; v = ?' }] }),
      enunciado: ['Un carrito de 0,5 kg oscila sin rozamiento con 4 J de energía mecánica. ¿Con qué rapidez pasa por el centro?'],
      datos: [D.ec, D.em],
      solucion: [{ texto: 'En el centro los 4 J son de movimiento: ½ · 0,5 · v² = 4, así que v² = 16.', ecuacion: [VMAX, ' = √16 = ', cv('4 m/s')] }],
      respuesta: [VMAX, ' = ', cv('4 m/s')] },
    { nivel: 1, titulo: 'La masa no cuenta',
      figura: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.1, regla: reglaCm(10), carros: [{ x: 0.1, etiqueta: '1 kg' }, { x: 0.1, etiqueta: '2 kg' }] }, estado: {} },
      enunciado: ['Dos carritos, de 1 kg y de 2 kg, se unen a resortes iguales y se sueltan desde 10 cm del centro. ¿Cuál tiene más energía mecánica?'],
      datos: [D.epe, D.em],
      solucion: [{ texto: 'Al soltarlos, toda su energía está en el resorte, ½ · k · A². Los dos resortes y las dos amplitudes son iguales; la masa no aparece.', ecuacion: [EM, ' = ½ · k · ', A, '², ', neg('la misma'), ' en los dos'] }],
      respuesta: [neg('Tienen la misma energía')] },
    { nivel: 1, titulo: 'Lo que queda de movimiento',
      figura: carrito({ A: 0.1, carro: { x: 0.06 } }, { barras: barra(2, 3, { EM: 5, tC: 'E_{C} = ?' }) }),
      enunciado: ['Un carrito con un resorte horizontal tiene 5 J de energía mecánica. En cierto punto, el resorte guarda 2 J. ¿Cuánta energía cinética tiene ahí?'],
      datos: [D.em],
      solucion: [{ texto: 'La suma no cambia: lo que no está en el resorte es de movimiento.', ecuacion: [EC, ' = 5 − 2 = ', neg('3 J')] }],
      respuesta: [EC, ' = ', neg('3 J')] },
    { nivel: 2, titulo: 'La amplitud en centímetros',
      figura: carrito({ A: 0.05, regla: reglaCm(5), carro: { x: 0.05, etiqueta: '1 kg; 400 N/m' } }),
      enunciado: ['Un bloque de 1 kg unido a un resorte de 400 N/m oscila con 5 cm de amplitud. ¿Cuánta energía cinética tiene al pasar por el centro?'],
      datos: [D.epe, D.em, D.cm],
      solucion: [
        { texto: 'En el extremo toda la energía está en el resorte, con la amplitud en metros:', ecuacion: [EM, ' = ½ · 400 · 0,05² = 0,5 J'] },
        { texto: 'En el centro esa energía es toda de movimiento:', ecuacion: [EC, ' = ', neg('0,5 J')] },
      ],
      respuesta: [EC, ' = ', neg('0,5 J')] },
    { nivel: 2, titulo: 'La rapidez máxima',
      figura: carrito({ A: 0.4, regla: reglaCm(40), carro: { x: 0.4, etiqueta: '2 kg; 50 N/m' } }),
      enunciado: ['Un bloque de 2 kg con un resorte de 50 N/m se suelta desde 40 cm del centro. ¿Con qué rapidez pasa por el centro?'],
      datos: [D.epe, D.ec, D.em],
      solucion: [
        { texto: 'La energía del resorte en el extremo:', ecuacion: [EM, ' = ½ · 50 · 0,4² = 4 J'] },
        { texto: 'Toda se vuelve cinética en el centro:', ecuacion: ['½ · 2 · ', VMAX, '² = 4', '   ;   ', VMAX, ' = ', cv('2 m/s')] },
      ],
      respuesta: [VMAX, ' = ', cv('2 m/s')] },
    { nivel: 2, titulo: 'El doble de amplitud',
      figura: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.2, regla: reglaCm(20), carros: [{ x: 0.1, etiqueta: 'A: 0,8 J' }, { x: 0.2, etiqueta: '2A: ?' }] }, estado: {} },
      enunciado: ['Un oscilador tiene 0,8 J de energía con cierta amplitud. Con el mismo resorte, lo sueltas desde el doble de lejos. ¿Cuánta energía tiene ahora?'],
      datos: [D.epe, D.em],
      solucion: [
        { texto: 'La energía va con el cuadrado de la amplitud: el doble de A da 2² = 4 veces la energía.' },
        { texto: 'Se multiplica la de antes:', ecuacion: [EM, ' = 0,8 · 4 = ', neg('3,2 J')] },
      ],
      respuesta: [EM, ' = ', neg('3,2 J')] },
    { nivel: 2, titulo: 'La rapidez en un punto',
      figura: carrito({ A: 0.05, regla: reglaCm(5), carro: { x: 0.03, cotaX: 'x = 3 cm' } }),
      enunciado: ['Un carrito oscila con ω = 10 rad/s y una amplitud de 5 cm. ¿Qué rapidez tiene cuando está a 3 cm del centro?'],
      datos: [D.vx, D.cm],
      solucion: [
        { texto: 'En metros, lo que va bajo la raíz y su raíz:', ecuacion: ['0,05² − 0,03² = 0,0016', '   ;   ', '√0,0016 = 0,04'] },
        { texto: 'Se multiplica por ω:', ecuacion: [V, ' = 10 · 0,04 = ', cv('0,4 m/s')] },
      ],
      respuesta: [V, ' = ', cv('0,4 m/s')] },
    { nivel: 2, titulo: 'Energía desde la ecuación',
      figura: sombra({ fase: PI / 4, textoFase: '20 · t', textoA: 'A = 0,1 m' }),
      enunciado: ['Un bloque de 0,5 kg oscila según ', X, ' = 0,1 · sen(20 · t), en metros y segundos. ¿Cuál es su energía mecánica?'],
      datos: [D.ecuacion, D.omegaK, D.epe],
      solucion: [
        { texto: 'De la ecuación salen la amplitud, 0,1 m, y ω, 20 rad/s. Como ω² es k/m, la constante es:', ecuacion: ['k = m · ω² = 0,5 · 20² = 200 N/m'] },
        { texto: 'La energía es la del resorte en el extremo:', ecuacion: [EM, ' = ½ · 200 · 0,1² = ', neg('1 J')] },
      ],
      respuesta: [EM, ' = ', neg('1 J')] },
    // Nivel 3: correctas en E, A, B, C y E.
    { nivel: 3, titulo: 'La mitad de la rapidez',
      figura: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.2, fantasmas: [{ x: 0, t: 'centro' }] } }, { textos: [{ x: 188, y: 210, t: '¿dónde va a media rapidez?', ancla: 'middle' }] }),
      enunciado: ['Un oscilador tiene una amplitud de 20 cm. ¿A qué distancia del centro su rapidez es la mitad de la rapidez máxima?'],
      alternativas: ['10 cm', '5 cm', '20 cm', '14,1 cm', '17,3 cm'],
      datos: [D.vx, D.vmax, '√3 ≈ 1,73'],
      solucion: [
        { texto: 'Hace falta que ω · √(A² − x²) sea la mitad de ω · A. Se eleva al cuadrado y se despeja:', ecuacion: ['A² − x² = ', frac('A²', '4'), '   ;   ', 'x² = ¾ · A²'] },
        { texto: 'Con A = 20 cm:', ecuacion: [X, ' = ', frac('√3', '2'), ' · 20 ≈ ', cx('17,3 cm')] },
        { texto: '10 cm supone que la rapidez baja parejo con la distancia; 5 cm va con la cuarta parte; 20 cm es el extremo, donde está quieto; 14,1 cm es donde tiene la mitad de la energía, no de la rapidez.' },
      ],
      respuesta: [neg('E'), ', ', cx('17,3 cm')] },
    { nivel: 3, titulo: 'Mitad y mitad',
      figura: carrito({ A: 0.12, regla: reglaCm(12), carro: { x: 0.12 } }, { barras: barra(1, 1, { EM: 2, tPE: 'E_{PE}', tC: 'E_{C}' }), textos: [{ x: 188, y: 210, t: '¿dónde son iguales?', ancla: 'middle' }] }),
      enunciado: ['Un oscilador va y viene entre −12 cm y +12 cm. ¿A qué distancia del centro su energía cinética es igual a la del resorte?'],
      alternativas: ['8,5 cm', '6 cm', '3 cm', '12 cm', '0 cm'],
      datos: [D.epe, D.em, '√2 ≈ 1,41'],
      solucion: [
        { texto: 'Si son iguales, cada una es la mitad del total, y la del resorte queda así:', ecuacion: ['½ · k · x² = ½ · (½ · k · A²)', '   ;   ', 'x² = ', frac('A²', '2')] },
        { texto: 'Con A = 12 cm:', ecuacion: [X, ' = ', frac('12', '√2'), ' ≈ ', cx('8,5 cm')] },
        { texto: '6 cm toma la mitad de la amplitud, pero la energía va con x²; 3 cm, la cuarta parte; 12 cm es el extremo, donde todo es del resorte; 0 cm es el centro, donde todo es cinética.' },
      ],
      respuesta: [neg('A'), ', ', cx('8,5 cm')] },
    { nivel: 3, titulo: 'Ordenar energías',
      figura: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.3, regla: reglaCm(30), carros: [{ x: 0.2, etiqueta: '1: 1 kg; 100 N/m; 20 cm' }, { x: 0.3, etiqueta: '3: 2 kg; 50 N/m; 30 cm' }] }, estado: {} },
      enunciado: ['Oscilador 1: 1 kg, 100 N/m, amplitud 20 cm. Oscilador 2: 4 kg, 200 N/m, amplitud 10 cm. Oscilador 3: 2 kg, 50 N/m, amplitud 30 cm. ¿Cómo quedan de mayor a menor energía mecánica?'],
      alternativas: ['El 2, el 1 y el 3', 'El 3, el 1 y el 2', 'El 2, el 3 y el 1', 'Los tres igual', 'El 3, el 2 y el 1'],
      datos: [D.epe, D.em],
      solucion: [
        { texto: 'La energía es ½ · k · A², sin la masa:', ecuacion: ['½ · 100 · 0,2² = 2 J', '   ;   ', '½ · 200 · 0,1² = 1 J', '   ;   ', '½ · 50 · 0,3² = 2,25 J'] },
        { texto: 'De mayor a menor: el 3, el 1 y el 2. «El 2, el 3 y el 1» los ordena por masa; «el 2, el 1 y el 3», por constante; «los tres igual» no los calcula; «el 3, el 2 y el 1», por amplitud sin elevar.' },
      ],
      respuesta: [neg('B'), ', el 3, el 1 y el 2'] },
    { nivel: 3, titulo: 'La energía que se perdió',
      figura: { pieza: 'fis-mas', datos: { escena: 'resorte', A: 0.1, regla: reglaCm(10), carros: [{ x: 0.1, etiqueta: 'antes: 10 cm' }, { x: 0.08, etiqueta: 'después: 8 cm' }] }, estado: {} },
      enunciado: ['Un carrito con un resorte de 200 N/m oscila con 10 cm de amplitud. Por el rozamiento, unos vaivenes después la amplitud es de 8 cm. ¿Cuánta energía mecánica perdió?'],
      alternativas: ['0,2 J', '0,04 J', '0,36 J', '0,64 J'],
      datos: [D.epe, D.cm],
      solucion: [
        { texto: 'La energía en cada momento es la del resorte en el extremo:', ecuacion: ['½ · 200 · 0,1² = 1 J', '   ;   ', '½ · 200 · 0,08² = 0,64 J'] },
        { texto: 'Lo perdido es la diferencia:', ecuacion: ['1 − 0,64 = ', neg('0,36 J')] },
        { texto: '0,2 J supone que la energía baja como la amplitud, un 20 %; 0,04 J calcula con los 2 cm de diferencia; 0,64 J es lo que queda.' },
      ],
      respuesta: [neg('C'), ', ', neg('0,36 J')] },
    { nivel: 3, titulo: 'La rapidez antes del extremo',
      figura: carrito({ A: 0.13, regla: reglaCm(13), carro: { x: 0.05, cotaX: 'x = 5 cm' } }, { textos: [{ x: 8, y: 26, t: '4 kg; 400 N/m' }] }),
      enunciado: ['Un bloque de 4 kg unido a un resorte de 400 N/m oscila con una amplitud de 13 cm. ¿Qué rapidez tiene cuando está a 5 cm del centro?'],
      alternativas: ['0,8 m/s', '1,3 m/s', '0,5 m/s', '120 m/s', '1,2 m/s'],
      datos: [D.vx, D.omegaK, D.cm],
      solucion: [
        { texto: 'ω es la raíz de 400/4, es decir, 10 rad/s. Con A y x en metros:', ecuacion: [V, ' = 10 · √(0,13² − 0,05²) = 10 · 0,12 = ', cv('1,2 m/s')] },
        { texto: '0,8 m/s resta las distancias sin elevarlas; 1,3 m/s es la rapidez máxima; 0,5 m/s usa x en vez de la raíz; 120 m/s deja los centímetros.' },
      ],
      respuesta: [neg('E'), ', ', cv('1,2 m/s')] },
  ];

  // Así se resuelve y Ahora tú: energía total, rapidez máxima y rapidez en un punto.
  const TRIOS = [[5, 3, 4], [10, 6, 8], [13, 5, 12], [10, 8, 6], [25, 7, 24], [20, 12, 16], [15, 9, 12], [17, 8, 15]];   // A, x, √(A² − x²) en cm
  function casoEnergia(tipo, r, resuelto) {
    if (tipo === 0) {
      return elegir(() => {
        const k = r.de(resuelto ? [150, 250, 600] : [100, 200, 400, 500, 800]), cm = r.de(resuelto ? [4, 6, 12] : [2, 5, 8, 10, 15, 20]), E = k * (cm / 100) ** 2 / 2;
        return exacto(E, 3) && E >= 0.01 && { tipo, k, cm, E };
      });
    }
    if (tipo === 1) {
      return elegir(() => {
        const [m, k] = r.de(resuelto ? [[0.5, 8], [2, 18], [3, 12]] : [[1, 100], [0.5, 50], [2, 50], [0.25, 100], [4, 64]]), cm = r.de(resuelto ? [15, 30, 40] : [5, 10, 20, 25]);
        const w = Math.sqrt(k / m), v = w * cm / 100;
        return exacto(v) && { tipo, m, k, cm, w, v };
      });
    }
    const [Ac, xc, rc] = r.de(resuelto ? TRIOS.slice(0, 3) : TRIOS.slice(3)), w = r.de(resuelto ? [4, 5] : [2, 10, 20]);
    return { tipo, Ac, xc, rc, w, v: w * rc / 100 };
  }

  const energia = {
    id: 'energia-mas',
    titulo: 'Energía en el MAS',
    pregunta: '¿Cómo se reparte la energía en cada vaivén?',
    temas: ['Energía en el MAS'],
    pieza: 'fis-mas',
    aprendizaje: 'Sin rozamiento, la energía total, ½ · k · A², no cambia; a media amplitud ya es cinética la mayor parte, y v = ω · √(A² − x²).',
    actividad: 'Estirar el resorte de un carrito y medir cuánta energía guarda.',
    lee: {
      tarjetas: [
        { titulo: 'Energía que se guarda', texto: ['Ya sabes, de la unidad «Trabajo y energía», que un resorte estirado guarda energía, ', EPE, ', y que un cuerpo que se mueve lleva energía cinética, ', EC, '. Su suma es la energía mecánica, ', EM, '.'],
          dibujo: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.15 } }, { barras: barra(1.125, 0, { textos: false }) }) },
        { titulo: 'Dos barras', texto: 'En la barra de energía, la parte rayada es la que guarda el resorte y la parte llena, la del movimiento. El marco entero es lo más que cabe en esta mesa.' },
        { titulo: 'Qué mirar al jugar', texto: ['Estira el resorte de a pocos y mira cómo crece la parte rayada. ¿Crece igual que el estiramiento, o más rápido?'] },
      ],
    },
    ejemplos: EJEMPLOS_ENERGIA,
    juega: {
      pieza: 'fis-mas',
      consigna: 'Un carrito de 1 kg con un resorte de 100 N/m, sin rozamiento. Estira el resorte y sostenlo con la mano.',
      mision: {
        texto: 'Estira el resorte hasta que guarde 2 J.',
        // Una sola en la grilla: 20 cm (½ · 100 · 0,2² = 2 J).
        logrado: val => Math.abs(val.x - 0.2) < 1e-9,
        bien: 'Listo: ½ · 100 · 0,2² = 2 J. Con la mitad de estiramiento guardaría la cuarta parte.',
        pista: 'La energía crece con el cuadrado del estiramiento: más de 10 cm.',
      },
      voz: 'El doble de estiramiento, ¿cuánta más energía?',
      leyenda: [
        { s: EPE, t: 'energía guardada en el resorte (rayada)' },
        { s: X, t: 'cuánto estiraste el resorte' },
        { s: 'k', t: 'constante del resorte: 100 N/m' },
      ],
      controles: [{ id: 'x', etiqueta: 'Estiramiento, x', color: 'c-i', min: 0, max: 0.25, paso: 0.05, inicio: 0.05, unidad: 'm', decimales: 2 }],
      dibujo: val => carrito({ A: 0.25, regla: reglaCm(25), carro: { x: val.x } }, { barras: barra(K6 * val.x * val.x / 2, 0, { tC: ' ' }) }),
      lectura: val => [EPE, ' = ½ · k · ', X, `² = ½ · 100 · ${f(val.x)}² = ${f(K6 * val.x * val.x / 2, 3)}\u00a0J`],   // «J» pegada a su número (lector en frío, 1 dic)
      minimo: 3,
    },
    predice: {
      pregunta: 'Sueltas el carrito con el resorte estirado 20 cm, guardando 2 J. Sin rozamiento, ¿qué parte de su energía es cinética cuando pasa por x = 10 cm, a mitad de camino del centro?',
      datos: ['Energía mecánica: 2 J', 'Sale quieto a 20 cm del centro', 'No hay rozamiento'],
      opciones: [
        { id: 'c', texto: 'Tres cuartos: 1,5 J', correcta: true },
        { id: 'mitad', texto: 'La mitad: 1 J', error: 'OS-MITAD',
          siFuera: 'Es cierto que recorrió la mitad del camino. Pero la energía del resorte no baja en proporción al estiramiento: va con su cuadrado, y a la mitad de estiramiento guarda solo un cuarto.' },
        { id: 'cuarto', texto: 'Un cuarto: 0,5 J', error: 'OS-CUARTO',
          siFuera: 'El cuarto está bien pensado, pero es lo que queda en el resorte. Lo demás, tres cuartos, ya es de movimiento.' },
        { id: 'nada', texto: 'Nada: el resorte sigue estirado', error: 'OS-TODO-POT',
          siFuera: 'Es cierto que el resorte todavía está estirado y guarda algo. Pero el carrito ya se mueve, así que parte de la energía ya es cinética.' },
      ],
      dibujo: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.1, fantasmas: [{ x: 0.2, t: 'suelta aquí' }] } }, { barras: barra(0, 0, { EM: 2, tPE: 'E_{PE} = ?', tC: 'E_{C} = ?' }) }),
      revelar: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.1, fantasmas: [{ x: 0.2, t: 'suelta aquí' }] } }, { barras: barra(0.5, 1.5, { EM: 2 }) }),
      coincide: 'Coincide: a 10 cm el resorte guarda ½ · 100 · 0,1² = 0,5 J, un cuarto; los otros 1,5 J ya son de movimiento.',
    },
    mira: {
      haz: ['Avanza hasta 10 cm', 'Llega al centro', 'Pasa al otro extremo', 'Despeja la rapidez'],
      pieza: 'fis-mas',
      datos: { pasos: [
        carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.2 } }, { barras: barra(2, 0, { EM: 2 }) }).datos,
        carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.1, v: -1.73, textoV: 'v', fantasmas: [0.2] } }, { barras: barra(0.5, 1.5, { EM: 2 }), escalaV: 25 }).datos,
        carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0, v: -2, textoV: 'v = 2 m/s', fantasmas: [0.2, 0.1] } }, { barras: barra(0, 2, { EM: 2 }), escalaV: 25 }).datos,
        carrito({ A: 0.2, regla: reglaCm(20), carro: { x: -0.2, fantasmas: [0.2, 0] } }, { barras: barra(2, 0, { EM: 2 }) }).datos,
        carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.1, v: -1.73, textoV: 'v ≈ 1,73 m/s', fantasmas: [0.2] } }, { barras: barra(0.5, 1.5, { EM: 2 }), escalaV: 25 }).datos,
      ] },
      pasos: [
        { estado: { paso: 0 }, texto: 'Estirado 20 cm y quieto, toda la energía está en el resorte: 2 J. El carrito, de 1 kg, todavía no se mueve.', ecuacion: [EPE, ' = ½ · 100 · 0,2² = 2 J'] },
        { estado: { paso: 1 }, texto: 'A 10 cm, el resorte guarda solo un cuarto, porque su energía va con x². Los otros tres cuartos ya son de movimiento.', ecuacion: [EPE, ' = ½ · 100 · 0,1² = 0,5 J', '   ;   ', EC, ' = 2 − 0,5 = 1,5 J'] },
        { estado: { paso: 2 }, texto: 'En el centro el resorte no está estirado: los 2 J son todos de movimiento. Por eso ahí la rapidez es la máxima.', ecuacion: ['½ · 1 · ', VMAX, '² = 2', '   ;   ', VMAX, ' = 2 m/s'] },
        { estado: { paso: 3 }, texto: 'Del otro lado, el resorte comprimido vuelve a guardarla toda. Sin rozamiento, la suma es 2 J en todo el vaivén.', ecuacion: [EC, ' + ', EPE, ' = 2 J'] },
        { estado: { paso: 4 }, texto: 'De ½ · m · v² + ½ · k · x² = ½ · k · A² se despeja la rapidez en cualquier punto, con ω = √(k/m) = 10 rad/s.', ecuacion: [V, ' = ω · √(', A, '² − ', X, '²) = 10 · √(0,04 − 0,01) ≈ 1,73 m/s'] },
      ],
    },
    regla: {
      texto: 'Sin rozamiento, la energía del oscilador pasa del resorte al movimiento y de vuelta, sin cambiar la suma. En los extremos toda es del resorte; en el centro, toda es cinética. Como la del resorte va con x², a media amplitud ya es cinética la mayor parte. De esa suma sale la rapidez en cada punto.',
      ecuacion: [EM, ' = ', EC, ' + ', EPE, ' = ½ · k · ', A, '²', '   ·   ', V, ' = ω · √(', A, '² − ', X, '²)'],
      condicion: 'el resorte es horizontal (en el equilibrio no está estirado), es ideal y no hay rozamiento. Con rozamiento la energía baja y la amplitud se achica: es el amortiguamiento.',
      voz: 'La suma no cambia: lo que pierde el resorte lo gana el movimiento.',
      dibujo: carrito({ A: 0.2, regla: reglaCm(20), carro: { x: 0.1, fantasmas: [0.2] } }, { barras: barra(0.5, 1.5, { EM: 2 }), textos: [{ x: 8, y: 210, t: 'k = 100 N/m · A = 20 cm · x = 10 cm' }] }),
    },
    mundo: {
      hecho: 'Una esfera de 660 toneladas calma un rascacielos',
      parrafos: [
        'En lo alto del Taipei 101, en Taiwán, cuelga una esfera de acero de 660 toneladas que se mece como un péndulo. Cuando el viento hace oscilar el edificio, la esfera oscila a destiempo y sus amortiguadores de aceite vuelven calor la energía del vaivén.',
        ['En el tifón Soudelor, en 2015, la esfera se balanceó 1 m, su mayor vaivén registrado, aunque está hecha para llegar a 1,5 m. En todo MAS la energía crece con el cuadrado de la amplitud:',
          { linea: [EM, ' = ½ · m · ω² · ', A, '²'] },
          'Por eso un vaivén un poco más amplio guarda mucha más energía que los amortiguadores tienen que disipar.'],
      ],
      pregunta: {
        texto: 'Si la esfera llegara a balancearse 1,5 m, su máximo, ¿cuánta energía tendría su vaivén comparada con la del vaivén de 1 m?',
        opciones: [
          { id: 'c', texto: 'Unas 2,25 veces más', correcta: true },
          { id: 'lineal', texto: '1,5 veces más, como la amplitud', error: 'OS-LINEAL-A',
            siFuera: 'Que crezca está bien, pero la energía no va en proporción a la amplitud sino a su cuadrado.' },
          { id: 'igual', texto: 'La misma: es la misma esfera', error: 'OS-IGUAL',
            siFuera: 'La esfera y su ritmo son los mismos, pero la energía depende también de cuánto se aparta: más amplitud, más energía.' },
          { id: 'triple', texto: 'Tres veces más', error: 'OS-DOBLE-FACTOR',
            siFuera: 'Que crezca más que la amplitud está bien pensado, pero el cuadrado de 1,5 no es 1,5 · 2: es 1,5 · 1,5.' },
        ],
        porque: 'La energía del vaivén va con A²: con 1,5 veces la amplitud, 1,5² = 2,25 veces la energía.',
      },
      fuente: 'Guinness World Records, «Largest tuned mass damper»: 660 t, 1 m en el tifón Soudelor (2015), hasta 1,5 m.',
    },
    resuelve: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm + 900), q = casoEnergia(sm % 3, r, true);
        if (q.tipo === 0) {
          return {
            enunciado: [`Un carrito unido a un resorte de ${q.k} N/m oscila sin rozamiento con una amplitud de ${q.cm} cm. ¿Cuál es su energía mecánica?`],
            datos: [D.epe, D.em, D.cm],
            dibujo: carrito({ A: q.cm / 100, regla: reglaCm(q.cm), carro: { x: q.cm / 100 } }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la energía mecánica ', EM, ', la suma que no cambia en todo el vaivén.'] },
              { tipo: 'datos', texto: `Constante, ${q.k} N/m; amplitud, ${q.cm} cm, que son ${f(q.cm / 100)} m.` },
              { tipo: 'regla', texto: 'En un extremo el carrito está quieto: toda la energía es la del resorte, estirado A.', ecuacion: [EM, ' = ½ · k · ', A, '²'] },
              { tipo: 'cuentas', texto: 'Con la amplitud en metros:', ecuacion: [EM, ` = ½ · ${q.k} · ${f(q.cm / 100)}² = `, neg(`${f(q.E, 3)} J`)] },
              { tipo: 'sentido', texto: 'La masa no hizo falta: la energía depende del resorte y de la amplitud.' },
            ],
            respuesta: [EM, ' = ', neg(`${f(q.E, 3)} J`)],
          };
        }
        if (q.tipo === 1) {
          return {
            enunciado: [`Un bloque de ${f(q.m)} kg unido a un resorte de ${q.k} N/m se suelta desde ${q.cm} cm del centro, sin rozamiento. ¿Con qué rapidez pasa por el centro?`],
            datos: [D.epe, D.ec, D.em, D.cm],
            dibujo: carrito({ A: q.cm / 100, regla: reglaCm(q.cm), carro: { x: q.cm / 100 } }),
            pasos: [
              { tipo: 'pide', texto: ['Piden la rapidez máxima, ', VMAX, ', la del centro.'] },
              { tipo: 'datos', texto: `Masa ${f(q.m)} kg, constante ${q.k} N/m y amplitud ${f(q.cm / 100)} m.` },
              { tipo: 'regla', texto: 'La energía del resorte en el extremo se vuelve toda cinética en el centro:', ecuacion: ['½ · m · ', VMAX, '² = ½ · k · ', A, '²'] },
              { tipo: 'cuentas', texto: 'Los ½ se cancelan; se despeja y se saca la raíz:', ecuacion: [VMAX, ` = ${f(q.cm / 100)} · √(${q.k}/${f(q.m)}) = `, cv(`${f(q.v)} m/s`)] },
              { tipo: 'sentido', texto: 'Es lo mismo que ω · A: la rapidez de la clavija del círculo de referencia.' },
            ],
            respuesta: [VMAX, ' = ', cv(`${f(q.v)} m/s`)],
          };
        }
        return {
          enunciado: [`Un carrito oscila con ω = ${q.w} rad/s y una amplitud de ${q.Ac} cm. ¿Qué rapidez tiene cuando está a ${q.xc} cm del centro?`],
          datos: [D.vx, D.cm],
          dibujo: carrito({ A: q.Ac / 100, regla: reglaCm(q.Ac), carro: { x: q.xc / 100, cotaX: `x = ${q.xc} cm` } }),
          pasos: [
            { tipo: 'pide', texto: ['Piden la rapidez ', V, ' en ese punto.'] },
            { tipo: 'datos', texto: `ω = ${q.w} rad/s, A = ${f(q.Ac / 100)} m y x = ${f(q.xc / 100)} m.` },
            { tipo: 'regla', texto: 'De la suma de energías que no cambia sale la rapidez en cada punto:', ecuacion: [V, ' = ω · √(', A, '² − ', X, '²)'] },
            { tipo: 'cuentas', texto: `Con A y x en metros, bajo la raíz queda ${f((q.Ac / 100) ** 2, 4)} − ${f((q.xc / 100) ** 2, 4)}, y su raíz es ${f(q.rc / 100)}:`, ecuacion: [V, ` = ${q.w} · ${f(q.rc / 100)} = `, cv(`${f(q.v)} m/s`)] },
            { tipo: 'sentido', texto: `Menos que la rapidez máxima, ω · A = ${f(q.w * q.Ac / 100)} m/s, porque no está en el centro.` },
          ],
          respuesta: [V, ' = ', cv(`${f(q.v)} m/s`)],
        };
      },
    },
    ahoraTu: {
      pieza: 'fis-mas',
      generar(sm) {
        const r = azar(sm), q = casoEnergia((sm + 1) % 3, r, false);
        if (q.tipo === 0) {
          return {
            pregunta: [`Un bloque unido a un resorte de ${q.k} N/m oscila sin rozamiento entre −${q.cm} cm y +${q.cm} cm. ¿Cuál es su energía mecánica?`],
            datos: [D.epe, D.em, D.cm],
            opciones: opciones(q.E, [
              { id: 'sin-medio', valor: 2 * q.E, error: 'OS-SIN-MEDIO', siFuera: t => `Usar k y la amplitud al cuadrado está bien, pero falta el ½ de la fórmula. Sin él sale ${t}.` },
              { id: 'cm', valor: q.E * 10000, error: 'OS-CM', siFuera: t => `La fórmula está bien, pero la amplitud va en metros: ${q.cm} cm son ${f(q.cm / 100)} m. Con centímetros sale ${t}.` },
              { id: 'pico', valor: 4 * q.E, error: 'OS-PICO-A-PICO', siFuera: t => `La fórmula está bien, pero la amplitud es ${q.cm} cm, del centro a un extremo, no ${2 * q.cm} cm de extremo a extremo. Así sale ${t}.` },
            ], v => `${f(v, 3)} J`),
            solucion: { texto: 'En un extremo toda la energía es del resorte; la amplitud en metros:', ecuacion: [EM, ` = ½ · ${q.k} · ${f(q.cm / 100)}² = `, neg(`${f(q.E, 3)} J`)] },
          };
        }
        if (q.tipo === 1) {
          return {
            pregunta: [`Un carrito de ${f(q.m)} kg unido a un resorte de ${q.k} N/m se suelta desde ${q.cm} cm del centro. Sin rozamiento, ¿con qué rapidez pasa por el centro?`],
            datos: [D.epe, D.ec, D.em, D.cm],
            opciones: opciones(q.v, [
              { id: 'sin-raiz', valor: q.k / q.m * q.cm / 100, error: 'OS-SIN-RAIZ', siFuera: t => `Igualar las energías está bien, pero ω es la raíz de k/m. Sin la raíz sale ${t}.` },
              { id: 'cm', valor: q.v * 100, error: 'OS-CM', siFuera: t => `El planteo está bien, pero la amplitud va en metros. Con ${q.cm} cm sin pasar sale ${t}.` },
              { id: 'medio', valor: q.v / Math.SQRT2, error: 'OS-UN-MEDIO', siFuera: t => `La raíz está bien, pero hay un ½ a cada lado de la igualdad y se cancelan. Dejando uno solo sale ${t}.` },
            ], v => `${f(v)} m/s`),
            solucion: { texto: 'Toda la energía del resorte se vuelve cinética en el centro:', ecuacion: [VMAX, ` = ${f(q.cm / 100)} · √(${q.k}/${f(q.m)}) = `, cv(`${f(q.v)} m/s`)] },
          };
        }
        return {
          pregunta: [`Un bloque oscila con ω = ${q.w} rad/s y una amplitud de ${q.Ac} cm. ¿Qué rapidez tiene a ${q.xc} cm del centro?`],
          datos: [D.vx, D.cm],
          opciones: opciones(q.v, [
            { id: 'resta', valor: q.w * (q.Ac - q.xc) / 100, error: 'OS-MITAD', siFuera: t => `Usar A y x está bien, pero van al cuadrado dentro de la raíz: no se restan las distancias. Restándolas sale ${t}.` },
            { id: 'max', valor: q.w * q.Ac / 100, error: 'OS-VMAX', siFuera: t => `${t} es ω · A, la rapidez máxima, la del centro. A ${q.xc} cm del centro va más lento.` },
            { id: 'wx', valor: q.w * q.xc / 100, error: 'OS-OMEGA-X', siFuera: t => `Multiplicar por ω está bien, pero no por x: va la raíz de A² − x². Con x sale ${t}.` },
          ], v => `${f(v)} m/s`),
          solucion: { texto: 'Con A y x en metros:', ecuacion: [V, ` = ${q.w} · √(${f((q.Ac / 100) ** 2, 4)} − ${f((q.xc / 100) ** 2, 4)}) = `, cv(`${f(q.v)} m/s`)] },
        };
      },
    },
  };

  // ---------- Glosario de la unidad (de 2 a 4 términos por idea; cada uno en la primera idea que lo usa) ----------
  const GLOSARIO = [
    { termino: 'posición de equilibrio', formas: ['posición de equilibrio', 'posiciones de equilibrio'],
      def: 'Lugar donde la fuerza neta sobre el cuerpo es cero; el centro del vaivén.',
      simple: 'El punto donde el cuerpo puede quedarse quieto, sin que nada lo empuje.',
      ejemplos: ['El carrito con el resorte en su largo natural.', 'Una pesa colgada y quieta, con el resorte estirado lo justo.', 'Un columpio quieto, colgando derecho hacia abajo.'],
      ver: ['elongación'] },
    { termino: 'elongación', simbolo: 'x', medida: 'm', formas: ['elongación', 'elongaciones'],
      def: 'Cuánto se apartó el cuerpo de la posición de equilibrio en un instante, con signo.',
      simple: 'Cuánto y hacia qué lado se apartó algo de su centro.',
      ejemplos: ['6 cm a la derecha del centro: x = +6 cm.', '3 cm a la izquierda del centro: x = −3 cm.', 'En el centro: x = 0.'],
      ver: ['posición de equilibrio', 'amplitud'] },
    { termino: 'fuerza recuperadora', formas: ['fuerza recuperadora', 'fuerzas recuperadoras'],
      def: 'Fuerza que siempre apunta hacia la posición de equilibrio; en un resorte ideal vale F = −k · x.',
      simple: 'Un empujón que siempre devuelve el cuerpo hacia su centro.',
      ejemplos: ['El resorte estirado jala el carrito hacia la pared.', 'El resorte comprimido lo empuja hacia afuera, otra vez al centro.', 'Un resorte de 50 N/m estirado 4 cm empuja 2 N hacia el centro.'],
      ver: ['MAS'] },
    { termino: 'MAS', formas: ['MAS', 'movimiento armónico simple'],
      def: 'Vaivén cuya aceleración apunta siempre al equilibrio y es proporcional a la elongación: a = −(k/m) · x.',
      simple: 'Un vaivén parejo, como el de un carrito con resorte sin rozamiento.',
      ejemplos: ['Un carrito con resorte sobre un riel liso.', 'Una pesa que sube y baja colgada de un resorte.', 'Un péndulo que se abre poco.'],
      ver: ['fuerza recuperadora', 'oscilación'] },
    { termino: 'oscilación', formas: ['oscilación', 'oscilaciones'],
      def: 'Un vaivén completo: ir de un extremo al otro y volver al punto de partida.',
      simple: 'Un vaivén completo: ir de un extremo al otro y regresar.',
      ejemplos: ['Del extremo derecho al izquierdo y de vuelta al derecho.', 'Un columpio que va adelante, atrás y regresa adelante.', 'Si 10 oscilaciones duran 7 s, cada una dura 0,7 s.'],
      ver: ['amplitud', 'MAS'] },
    { termino: 'amplitud', simbolo: 'A', medida: 'm', formas: ['amplitud', 'amplitudes'],
      def: 'La mayor elongación del vaivén: la distancia del centro a un extremo.',
      simple: 'Lo más lejos que llega algo de su centro al ir y venir.',
      ejemplos: ['Va de −10 cm a +10 cm: A = 10 cm.', 'De un extremo al otro hay dos amplitudes, no una.', 'Soltado quieto a 5 cm del centro: A = 5 cm.'],
      ver: ['elongación'] },
    { termino: 'movimiento periódico', formas: ['movimiento periódico', 'movimientos periódicos'],
      def: 'Movimiento que se repite igual, una y otra vez, cada cierto tiempo fijo: su período.',
      simple: 'Algo que se repite igual cada cierto tiempo fijo.',
      ejemplos: ['Las agujas de un reloj.', 'Un carrito con resorte sin rozamiento.', 'La Luna que da la vuelta a la Tierra.'],
      ver: ['oscilación'] },
    { termino: 'frecuencia angular', simbolo: 'ω', medida: 'rad/s', formas: ['frecuencia angular', 'frecuencias angulares'],
      def: 'En el MAS, ω = 2π/T, y en un resorte vale √(k/m). En un giro, ω es la velocidad angular.',
      simple: 'Qué tan rápido va el vaivén, contado en radianes por segundo.',
      ejemplos: ['T = 2 s: ω = 2π/2 = π rad/s.', 'f = 3 Hz: ω = 6π rad/s.', 'k = 200 N/m y m = 2 kg: ω = 10 rad/s.'],
      ver: ['oscilación'] },
    { termino: 'largo natural', formas: ['largo natural'],
      def: 'Lo que mide un resorte cuando ninguna fuerza lo estira ni lo comprime.',
      simple: 'Lo que mide un resorte cuando nada lo estira ni lo aprieta.',
      ejemplos: ['Un resorte suelto sobre la mesa.', 'Si mide 30 cm sin carga, ese es su largo natural.', 'Estirado 5 cm, mide 5 cm más que su largo natural.'],
      ver: ['estiramiento de equilibrio'] },
    { termino: 'estiramiento de equilibrio', simbolo: 'δ', medida: 'm', formas: ['estiramiento de equilibrio'],
      def: 'Cuánto se estira un resorte vertical al colgarle una pesa y dejarla quieta: k · δ = m · g.',
      simple: 'Cuánto se estira un resorte al colgarle una pesa quieta.',
      ejemplos: ['0,5 kg en un resorte de 100 N/m: δ = 5 cm.', 'Más pesa, más estiramiento.', 'Un resorte más duro se estira menos con la misma pesa.'],
      ver: ['largo natural'] },
    { termino: 'fase inicial', simbolo: 'φ', medida: 'rad', formas: ['fase inicial', 'fases iniciales'],
      def: 'Ángulo de x = A · sen(ω · t + φ) que dice dónde está el cuerpo al empezar.',
      simple: 'En qué punto del vaivén está algo cuando empieza el reloj.',
      ejemplos: ['φ = π/2: sale quieto del extremo +A.', 'φ = 0: pasa por el centro yendo hacia +x.', 'φ = 3π/2: sale quieto del extremo −A.'],
      ver: ['círculo de referencia'] },
    { termino: 'círculo de referencia', formas: ['círculo de referencia'],
      def: 'Punto que gira parejo en un círculo de radio A; su sombra sobre un diámetro hace un MAS.',
      simple: 'Un punto que gira en círculo; su sombra hace el mismo vaivén.',
      ejemplos: ['La clavija de una rueda y su sombra en la pared.', 'Su radio es la amplitud del vaivén.', 'Una vuelta de la clavija es una oscilación de la sombra.'],
      ver: ['fase inicial'] },
    { termino: 'rapidez máxima', simbolo: 'v_máx', medida: 'm/s', formas: ['rapidez máxima'],
      def: 'La mayor rapidez del vaivén, la que lleva al pasar por el centro: vale ω · A.',
      simple: 'La rapidez más alta del vaivén, justo al pasar por el centro.',
      ejemplos: ['ω = 5 rad/s y A = 0,2 m: 1 m/s.', 'En los extremos la rapidez es cero.', 'Con el mismo ω, el doble de amplitud da el doble.'],
      ver: ['círculo de referencia'] },
    // Del «En el mundo» del pistón (lector en frío, 1 dic: no conocía estas dos piezas del motor). Sin `simple`: son
    // palabras del ejemplo, no de la idea, y no entran en «Palabras de esta idea».
    { termino: 'cigüeñal', formas: ['cigüeñal', 'cigüeñales'],
      def: 'Eje del motor con codos que gira y convierte el sube y baja de los pistones en giro.',
      ejemplos: ['A 3000 vueltas por minuto, da 50 vueltas cada segundo.', 'Sus vueltas llegan a las ruedas por la caja de cambios.', 'Cada vuelta hace subir y bajar una vez a cada pistón.'],
      ver: ['biela'] },
    { termino: 'biela', formas: ['biela', 'bielas'],
      def: 'Barra que une el pistón con el cigüeñal: un extremo sube y baja, el otro gira.',
      ejemplos: ['Une cada pistón del motor con el cigüeñal.', 'En una máquina de coser a pedal, une el pedal con la rueda.', 'Por ella, el vaivén del pistón es casi la sombra de un giro.'],
      ver: ['cigüeñal'] },
    { termino: 'péndulo simple', formas: ['péndulo simple', 'péndulos simples'],
      def: 'Bolita pequeña y pesada colgada de un hilo liviano que no se estira, que oscila abriéndose poco.',
      simple: 'Una bolita pesada colgada de un hilo liviano, que va y viene.',
      ejemplos: ['Una tuerca atada a un hilo de pescar.', 'Una plomada de albañil que se mece.', 'Con L = 0,25 m en la Tierra, cada vaivén dura casi 1 s.'],
      ver: ['largo del péndulo'] },
    { termino: 'largo del péndulo', simbolo: 'L', medida: 'm', formas: ['largo del péndulo'],
      def: 'Distancia del punto de donde cuelga el péndulo al centro de la bolita.',
      simple: 'Del punto de donde cuelga hasta el centro de la bolita.',
      ejemplos: ['Hilo de 95 cm y bolita de 5 cm de radio: L = 1 m.', 'No es solo el hilo: llega hasta el centro de la bolita.', 'Se mide con la bolita quieta, colgando derecho.'],
      ver: ['péndulo simple'] },
    { termino: 'amortiguamiento', formas: ['amortiguamiento'],
      def: 'Pérdida de energía de un vaivén por rozamiento o por el aire: la amplitud se achica poco a poco.',
      simple: 'Cuando el vaivén se va apagando porque algo le roba energía.',
      ejemplos: ['Un columpio que nadie empuja se detiene poco a poco.', 'La cuerda de una guitarra deja de sonar.', 'El aire y el rozamiento vuelven calor la energía del vaivén.'],
      ver: ['amortiguador'] },
    { termino: 'amortiguador', formas: ['amortiguador', 'amortiguadores'],
      def: 'Pieza que frena un vaivén a propósito y vuelve calor su energía, casi siempre con aceite.',
      simple: 'Una pieza hecha para frenar un vaivén y volver calor su energía.',
      ejemplos: ['Los de la suspensión de una combi.', 'El que evita que una puerta se cierre de golpe.', 'Los pistones de aceite de un edificio alto.'],
      ver: ['amortiguamiento'] },
  ];

  // Tabla de letras (propuesta §5): un solo significado en la unidad.
  const LETRAS = { x: 'elongación: posición medida desde el equilibrio', A: 'amplitud', v: 'velocidad (con signo)', 'v_máx': 'rapidez máxima', a: 'aceleración',
    'a_máx': 'aceleración máxima', F: 'fuerza del resorte', k: 'constante del resorte', m: 'masa', M: 'masa total de dos bloques', T: 'período (aquí T no es temperatura)', f: 'frecuencia',
    'ω': 'frecuencia angular', t: 'tiempo', 'φ': 'fase inicial', 'δ': 'estiramiento del resorte colgado, en el equilibrio', L: 'largo del péndulo', 'θ': 'ángulo del péndulo con la vertical',
    g: 'aceleración de la gravedad', n: 'número de vaivenes', b: 'constante positiva de una fuerza', 'μ_s': 'coeficiente de rozamiento estático', E_C: 'energía cinética', E_PE: 'energía del resorte', E_M: 'energía mecánica' };

  // ---------- Laboratorio (juego libre, sin preguntas) ----------
  const wViva = val => Math.sqrt(val.k / val.m), perViva = val => 2 * PI / wViva(val);
  const xViva = val => val.A * Math.cos(wViva(val) * (val.t || 0));
  const mesaResorte = {
    id: 'resorte-vivo', titulo: 'El resorte que oscila', pieza: 'fis-mas',
    consigna: 'El carrito oscila solo, en cámara lenta. Cambia la amplitud, el resorte y la masa, y mira el período.',
    controles: [
      { id: 'A', etiqueta: 'Amplitud, A', color: 'c-i', min: 0.05, max: 0.2, paso: 0.05, inicio: 0.2, unidad: 'm', decimales: 2 },
      { id: 'k', etiqueta: 'Resorte, k', min: 20, max: 80, paso: 20, inicio: 40, unidad: 'N/m', decimales: 0 },
      { id: 'm', etiqueta: 'Masa, m', min: 0.25, max: 1, paso: 0.25, inicio: 1, unidad: 'kg', decimales: 2 },
      { id: 't', etiqueta: 't', min: 0, max: 6, paso: 0.02, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.4, modo: 'repite' } },
    ],
    dibujo: val => carrito({ A: 0.2, regla: reglaCm(20), carro: { x: xViva(val) } }, { crono: `T = ${f(perViva(val))} s` }),
    lectura: val => [TT, ` = 2π · √(${f(val.m)}/${f(val.k, 0)}) ≈ ${f(perViva(val))}\u00a0s`],
    invitaciones: [
      { texto: 'Consigue el período más largo que permite la mesa.',
        logrado: val => perViva(val) >= perViva({ k: 20, m: 1 }) - 1e-9,
        bien: 'Mucha masa y un resorte blando: oscila lento.',
        pista: 'Prueba con más masa y un resorte más blando.' },
      { texto: 'Guarda dos casos con distinta amplitud, el mismo resorte y la misma masa.',
        logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.A !== q.A && p.k === q.k && p.m === q.m)),
        bien: 'Mismo período con otra amplitud: T no depende de A.' },
      { texto: 'Que oscile el doble de rápido que con 20 N/m y 1 kg.',
        logrado: val => Math.abs(wViva(val) - 2 * wViva({ k: 20, m: 1 })) < 1e-9,
        bien: 'Para el doble de ω, k/m tuvo que ser cuatro veces mayor.',
        pista: 'ω = √(k/m): ¿cuánto tiene que crecer k/m?' },
    ],
  };
  // Péndulo en tres lugares: las tres curvas T–L a la vez y el punto en la del lugar elegido.
  const LUGARES = [{ g: 10, n: 'Tierra' }, { g: 3.7, n: 'Marte' }, { g: 1.6, n: 'Luna' }];
  const perP = (L, g) => 2 * PI * Math.sqrt(L / g);
  const muestras = (fn, x0, x1, n = 41) => Array.from({ length: n }, (_, i) => { const u = x0 + (x1 - x0) * i / (n - 1); return [u, fn(u)]; });
  const penLibre = val => ({
    x: { min: 0, max: 2, paso: 0.5, nombre: 'L', unidad: 'm', decimales: 1, color: 'd' },
    y: { min: 0, max: 8, paso: 2, nombre: 'T', unidad: 's', decimales: 0, color: 'f' },
    curvas: LUGARES.map(q => ({ puntos: muestras(L => perP(L, q.g), 0, 2), color: 'f', discontinua: q.g !== val.g, rotulo: q.n, en: [0.45, perP(0.45, q.g) + 0.6] })),
    puntos: [{ x: val.L, y: perP(val.L, val.g), color: 'f', rotulo: `${f(perP(val.L, val.g))} s`, guias: true }],
  });
  const guardado = (val, gs, claves) => gs.some(g => claves.every(cl => g[cl] === val[cl]));
  const mesaPendulo = {
    id: 'pendulo-libre', titulo: 'Péndulo en tres lugares', pieza: 'ejes',
    consigna: 'Cambia el largo del péndulo y elige el lugar. Busca un largo en Marte que tarde como uno de la Tierra.',
    controles: [
      { id: 'L', etiqueta: 'Largo, L', color: 'c-d', min: 0.25, max: 2, paso: 0.25, inicio: 1, unidad: 'm', decimales: 2 },
      { id: 'g', etiqueta: 'Lugar', opciones: LUGARES.map(q => ({ valor: q.g, texto: q.n })), inicio: 10 },
    ],
    dibujo: val => ({ datos: penLibre(val), estado: {} }),
    lectura: val => [`${LUGARES.find(q => q.g === val.g).n}, L = ${f(val.L)} m → `, TT, ` ≈ ${f(perP(val.L, val.g))} s`],
    invitaciones: [
      { texto: 'Guarda un péndulo de Marte y uno de la Tierra que tarden casi igual.',
        // «Casi»: la grilla de L va de 0,25 en 0,25 m; la mejor pareja difiere en unas centésimas de segundo.
        logrado: (val, guardados) => guardado(val, guardados, ['L', 'g'])
          && guardados.some(g => [g.g, val.g].sort().join() === '10,3.7' && Math.abs(perP(g.L, g.g) - perP(val.L, val.g)) < 0.05),
        bien: 'Con menos gravedad, Marte pidió un hilo mucho más corto.' },
      { texto: 'Busca el péndulo más lento de los tres lugares.',
        logrado: val => perP(val.L, val.g) >= perP(2, 1.6) - 1e-9,
        bien: 'Hilo largo y poca gravedad: el vaivén más lento de todos.' },
    ],
  };

  // Mesa 3.0 (17 dic 2026): «Seis osciladores en el laboratorio», en 3D. Exploración libre, sin predicciones. Cada caso
  // lo arma nucleo/osciladores3d.js con el motor del MAS (plantillas/mas/motor.js); la pieza fis-oscilador-3d dibuja.
  // El control t avanza solo (a la mitad de la velocidad real: cámara lenta). Los retos miran el período, que no depende
  // de t, salvo el de la sombra, que pide pausar.
  const BASE3 = { caso: 'acostado', lugar: 'lima', m: 0.5, k: 50, L: 1, A: 8, t: 0 };
  const con3 = o => Object.assign({}, BASE3, o);
  const T3 = v => O3.periodo(v);
  function lectura3(v) {
    const e = O3.escena(v), o = e.osc[0], r = e.osc[1], tt = (x, d = 2) => `${f(x, d)}\u00a0s`;
    // Sin «igual con otra g» (22 dic 2026): esa frase adelantaba la Predice de «Resorte vertical» (regla 3). El alumno lo
    // descubre al cambiar el lugar, y el reto de Lima y la Luna lo dice al lograrlo.
    if (e.caso === 'colgado') return [DL, ` = ${f(o.deq * 100, 1)} cm; `, TT, ` ≈ ${tt(o.T)}`];
    if (e.caso === 'serie' || e.caso === 'paralelo') return [`${o.rotulo}: `, TT, ` ≈ ${tt(o.T)}; uno solo: ${tt(r.T)}`];
    if (e.caso === 'pendulo') return r ? [`${o.rotulo}: `, TT, ` ≈ ${tt(o.T, 3)}; en Lima: ${tt(r.T, 3)}`]
      : [`${o.rotulo}: `, TT, ` = 2π · √(${f(o.L)}/${f(o.g, 3)}) ≈ ${tt(o.T, 3)}`];
    if (e.caso === 'sombra') return [`ω = ${f(o.omega)} rad/s: la sombra repite cada `, TT, ` ≈ ${tt(o.T)}`];
    return [TT, ` = 2π · √(${f(o.m)}/${f(o.k, 0)}) ≈ ${tt(o.T)}`];
  }
  // Lo que la mesa hace en la página (j.montar de app/teoria.js): esconde los controles que el caso elegido no usa (el
  // largo en un resorte, el lugar en un riel). No cambia ningún valor.
  function montar3(controles, o) {
    const raiz = controles && controles.closest && controles.closest('.te-labo, .te-idea');
    if (!raiz || typeof window === 'undefined') return;
    const v = o.valores;
    const revisar = () => {
      if (!controles.isConnected) { raiz.removeEventListener('click', alCambiar); raiz.removeEventListener('input', alCambiar); return; }
      const usa = O3.usa(v.caso);
      for (const id of ['lugar', 'm', 'k', 'L', 'A']) { const el = controles.querySelector(`.te-control[data-c="${id}"]`); if (el) el.hidden = !usa.includes(id); }
    };
    const alCambiar = () => setTimeout(revisar, 0);
    raiz.addEventListener('click', alCambiar); raiz.addEventListener('input', alCambiar);
    revisar();
  }
  const mesaOsciladores = {
    id: 'osciladores-3d', titulo: 'Seis osciladores en el laboratorio', pieza: 'fis-oscilador-3d',
    consigna: 'Elige un oscilador y cambia masa, resorte, largo o lugar. Va en cámara lenta: cada vuelta del cronómetro es un período.',
    controles: [
      { id: 'caso', etiqueta: 'Oscilador', opciones: O3.CASOS.map(q => ({ valor: q.id, texto: q.texto })), inicio: 'acostado' },
      { id: 'lugar', etiqueta: 'Lugar', opciones: Object.values(O3.LUGARES).map(q => ({ valor: q.id, texto: q.nombre })), inicio: 'lima' },
      { id: 'm', etiqueta: 'Masa, m', min: 0.25, max: 2, paso: 0.25, inicio: 0.5, unidad: 'kg', decimales: 2 },
      { id: 'k', etiqueta: 'Resorte, k', min: 25, max: 200, paso: 25, inicio: 50, unidad: 'N/m', decimales: 0 },
      { id: 'L', etiqueta: 'Largo, L', color: 'c-d', min: 0.25, max: 2, paso: 0.25, inicio: 1, unidad: 'm', decimales: 2 },
      { id: 'A', etiqueta: 'Amplitud, A', color: 'c-i', min: 4, max: 12, paso: 4, inicio: 8, unidad: 'cm', decimales: 0 },
      { id: 't', etiqueta: 't', min: 0, max: 20, paso: 0.01, inicio: 0, unidad: 's', decimales: 2, auto: { velocidad: 0.5, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: O3.escena(v), estado: {} }),
    lectura: lectura3,
    montar: montar3,
    invitaciones: [
      { texto: 'Haz que el bloque acostado tarde 1 s o más en cada vaivén.',
        logrado: v => v.caso === 'acostado' && T3(v) >= 1,
        bien: 'Mucha masa y un resorte blando: el vaivén se vuelve lento.', pista: 'Prueba con más masa o con un resorte más blando.',
        testigo: [con3({ m: 2 })] },
      { texto: 'Guarda el mismo péndulo en Lima y en la Luna.',
        logrado: (v, g) => g.some(a => a.caso === 'pendulo' && a.lugar === 'lima' && g.some(b => b.caso === 'pendulo' && b.lugar === 'luna' && b.L === a.L)),
        bien: 'En la Luna tarda unas 2,5 veces más: allá g es seis veces menor.', pista: 'Elige el péndulo, guárdalo en Lima y después en la Luna.',
        testigo: [con3({ caso: 'pendulo' }), con3({ caso: 'pendulo', lugar: 'luna' })] },
      { texto: 'Guarda los resortes en serie y en paralelo, con la misma masa.',
        logrado: (v, g) => g.some(a => a.caso === 'serie' && g.some(b => b.caso === 'paralelo' && b.m === a.m && b.k === a.k)),
        bien: 'En serie tarda el doble: su k es la cuarta parte que en paralelo.', pista: 'Guarda «Dos en serie» y luego «Dos en paralelo», sin tocar m ni k.',
        testigo: [con3({ caso: 'serie' }), con3({ caso: 'paralelo' })] },
      { texto: 'Cuelga la misma pesa en Lima y en la Luna, y guarda las dos.',
        logrado: (v, g) => g.some(a => a.caso === 'colgado' && a.lugar === 'lima' && g.some(b => b.caso === 'colgado' && b.lugar === 'luna' && b.m === a.m && b.k === a.k)),
        bien: 'En la Luna se estira seis veces menos, pero tarda lo mismo.', pista: 'Elige el resorte colgado y cambia solo el lugar.',
        testigo: [con3({ caso: 'colgado' }), con3({ caso: 'colgado', lugar: 'luna' })] },
      { texto: 'Haz que el péndulo de Lima tarde casi 2 s por vaivén.',
        logrado: v => v.caso === 'pendulo' && v.lugar === 'lima' && Math.abs(T3(v) - 2) < 0.05,
        bien: 'Un metro de largo: el péndulo que bate segundos en los relojes antiguos.', pista: 'Cambia el largo y mira el cronómetro.',
        testigo: [con3({ caso: 'pendulo', L: 1 })] },
      { texto: 'Pausa cuando la sombra pase por el centro de la pantalla.',
        logrado: v => { if (v.caso !== 'sombra' || !(v.t > 0)) return false; const o = O3.escena(v).osc[0]; return Math.abs(o.sombra) <= 0.1 * o.A; },
        bien: 'En el centro la sombra va más rápido: la clavija cruza de frente.', pista: 'Pausa cerca del medio y ajusta t con − y + hasta el centro.',
        testigo: [con3({ caso: 'sombra', t: 0.16 })] },
    ],
  };

  const IDEAS = [centro, periodoResorte, vertical, graficas, pendulo, energia];
  const MESAS = [mesaOsciladores, mesaResorte, mesaPendulo];
  const MESA_IDEAS = { 'osciladores-3d': ['periodo-resorte', 'resorte-vertical', 'pendulo', 'graficas-mas'], 'resorte-vivo': ['periodo-resorte'], 'pendulo-libre': ['pendulo'] };
  const ids = new Set(IDEAS.map(i => i.id));
  const laboratorioIdeas = Object.fromEntries(Object.entries(MESA_IDEAS).map(([k, v]) => [k, v.filter(i => ids.has(i))]));

  return {
    unidad: 'fisica.oscilaciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/fis-mas.js', '/nucleo/kit/piezas/ejes.js', '/plantillas/mas/motor.js', '/nucleo/osciladores3d.js', '/nucleo/kit/piezas/fis-oscilador-3d.js',
      '/app/sala/holo-tiro.js', '/app/sala/holo-lab.js', '/app/sala/holo-vaiven.js', '/contenido/escenas/fisica/oscilaciones.js'],
    glosario: GLOSARIO,
    laboratorio: MESAS,
    laboratorioIdeas,
    historia: {
      texto: 'Huygens construyó relojes de péndulo en la década de 1650 y publicó su estudio matemático en 1673. Para medir bien había que reconocer un límite: un péndulo que se abre mucho no repite exactamente el período de uno que se abre poco. Un vaivén regular se volvió una forma de medir el tiempo.',
      pregunta: '¿Por qué un reloj de péndulo puede contar segundos?',
      fuente: { titulo: 'APS News — Huygens patents the first pendulum clock', url: 'https://www.aps.org/apsnews/2017/06/huygens-patents-first-pendulum-clock' },
    },
    ideas: IDEAS,
  };
});
