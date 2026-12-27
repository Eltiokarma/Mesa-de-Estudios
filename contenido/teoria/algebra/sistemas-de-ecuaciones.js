/*
 * Teoría de «Sistemas de ecuaciones» (algebra.sistemas-de-ecuaciones), rama «Ecuaciones e inecuaciones» de Álgebra:
 * después de «Valor absoluto y radicales»; la siguen «Programación lineal» y «Matrices y determinantes».
 *
 * Etapa 13 del método delegado (3 dic 2026; docs/etapa13/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis ideas;
 * las cinco de antes conservan su id con otra Predice, y entra `reduccion` (el avance: REHECHAS_E6 de nucleo/avance.js,
 * marca prediccionSE y estudiadaSE).
 * 1 «Solución de un sistema» (`dos-rectas`: las boletas de una juguería) · 2 «Sustitución y reducción» (`reduccion`: la
 * boletería de un circo) · 3 «Regla de Cramer» (`cramer`: la pizarra de un puesto de frutas) · 4 «Una, ninguna o
 * infinitas» (`rouche`: el cuaderno de una bodega) · 5 «Tres incógnitas: Gauss» (`gauss`: las monedas de una alcancía) ·
 * 6 «Sistemas no lineales» (`no-lineal`: el corral de las alpacas). Los objetos son de la pieza nueva alg-sistema (de prueba).
 *
 * Sin rangos, matriz ampliada ni determinantes de 3 × 3: son de «Matrices y determinantes», que pide esta unidad. El tema
 * «Compatibilidad: Rouché-Frobenius» se enseña con Δ y con la fila que queda al eliminar (0 = 0 o 0 = c).
 * Letras (la tabla entera va en `letras`): x, y, z las incógnitas; a₁, b₁, c₁ y a₂, b₂, c₂ los números de cada ecuación
 * (con x, con y y el total); Δ, Δx, Δy los determinantes; k un parámetro; s y p la suma y el producto (idea 6).
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - naranja (c-o): x y lo que va con ella (su eje, su columna, Δx);
 *   - turquesa (c-i): y (su eje, su columna, Δy);
 *   - violeta (c-f): z, la tercera incógnita;
 *   - tinta: las rectas, el cruce, Δ, los totales, k y los signos. Ni carmín ni verde.
 *   - En las dos mesas 3D de la idea 5 («Tres planos en cinco lugares» y «Tres planos») el color nombra ecuaciones, no
 *     incógnitas (corrección del 22 dic 2026): la ecuación 1 va en carmín, la 2 en verde y la 3 en tinta con el plano
 *     rayado. Naranja, turquesa y violeta no se usan ahí, y no hay un sexto color: la tercera se distingue por el trazo.
 *
 * Errores: AL17 (la solución es un número y no un par, o aceptar un par que cumple una sola ecuación; parcial: Ochoviet
 * 2009) y AL18 (multiplicar o restar solo una parte de la ecuación; parcial: Agencia de Calidad de la Educación 2017,
 * ficha BA20) de docs/investigacion/algebra-funciones-ideas-erroneas.md; AL16 (pasar un término sin cambiarle el signo;
 * hipótesis). Los TAL-* son hipótesis de diseño (los de cada idea en su comentario). Práctica: plantillas/sistemas-practica/.
 * Las escenas viejas traductor-enunciados, matrices y sistemas-ecuaciones van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/sistemas3d.js') : root.Sistemas3D));
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, sistemas3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let w = 0; while (w === 0) w = lo + Math.floor(r() * (hi - lo + 1)); return w; };
    return r;
  }
  // Texto plano de una lista de partes.
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.raiz) { const s = plano(t.raiz); return /^[\w²]+$/.test(s) ? `√${s}` : `√(${s})`; }
    if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
    if (t.sub) return `${plano(t.sub[0])}${plano(t.sub[1])}`;
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.llave) return plano(t.llave);
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro.
  function distintas(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  // La forma no delata (lección 13): si la correcta es un número entero, también lo es al menos otra; si es una fracción,
  // también otra; un número negativo nunca es el único.
  const forma = t => `${/\//.test(t) ? 'fr' : 'en'}${/^−/.test(t) ? '-' : '+'}`;
  function sinForma(ops) {
    const c = ops.find(o => o.correcta);
    if (!/^−?\d/.test(c.texto)) return true;
    return ops.filter(o => !o.correcta).some(o => forma(o.texto) === forma(c.texto));
  }
  function conOpciones(caso, r) {
    for (let i = 0; i < 600; i++) { const c = caso(r); if (c && c.opciones.length >= (c._minimo || 4) && sinForma(c.opciones)) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  // Fracciones exactas { p, q } con q > 0.
  const mcd = (u, w) => (w ? mcd(w, u % w) : Math.abs(u));
  const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return { p: p / g, q: q / g }; };
  const fr = z => (z.q === 1 ? f(z.p) : `${z.p < 0 ? '−' : ''}${Math.abs(z.p)}/${z.q}`);
  const entero = z => z.q === 1;
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón
  const pn = v => (v < 0 ? `(${f(v)})` : f(v));       // un número entre paréntesis si es negativo: 3·(−2)
  const par = (p, q) => `(${f(p)}; ${f(q)})`;
  const terna = (p, q, w) => `(${f(p)}; ${f(q)}; ${f(w)})`;

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'primera incógnita': 'o', 'segunda incógnita': 'i', 'tercera incógnita': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const X = ficha('primera incógnita'), Y = ficha('segunda incógnita'), Z = ficha('tercera incógnita');
  const x = X('x'), y = Y('y'), z = Z('z');
  const VARS = [x, y, z];
  const letra = L => ({ negrita: `${L}⁠` });
  // Una ecuación c₁x + c₂y (+ c₃z) = d como partes, con cada letra en su color (los coeficientes 0 no se escriben).
  function ec(cs, d, vars = VARS) {
    const out = [];
    cs.forEach((k, i) => {
      if (!k) return;
      out.push(out.length ? (k < 0 ? ' − ' : ' + ') : (k < 0 ? '−' : ''));
      if (Math.abs(k) !== 1) out.push(f(Math.abs(k)));
      out.push(vars[i]);
    });
    return [...(out.length ? out : ['0']), ` = ${f(d)}`];
  }
  const ecT = (cs, d) => plano(ec(cs, d));
  // Un par o una terna reemplazados: «2·6 + 4» con los números a la vista (el 1 no se escribe).
  function reemplazo(cs, vs) {
    let s = '';
    cs.forEach((k, i) => {
      if (!k) return;
      const t = Math.abs(k) === 1 ? pn(vs[i]) : `${f(Math.abs(k))}·${pn(vs[i])}`;
      s += s ? (k < 0 ? ` − ${t}` : ` + ${t}`) : (k < 0 ? `−${t}` : t);
    });
    return s || '0';
  }
  // Un término k·L escrito como en el cuaderno: «x», «−x», «3x» (el 1 no se escribe).
  const mono = (k, L) => (k === 1 ? L : k === -1 ? `−${L}` : `${f(k)}${L}`);
  const valor = (cs, vs) => cs.reduce((t, k, i) => t + k * vs[i], 0);

  // Clasifica a·x + b·y = c contra otra: 'una' con su cruce, 'ninguna' o 'infinitas' (la misma cuenta que la regla).
  function clasificar2(a1, b1, c1, a2, b2, c2) {
    const D = a1 * b2 - a2 * b1;
    if (D !== 0) return { tipo: 'una', x: (c1 * b2 - c2 * b1) / D, y: (a1 * c2 - a2 * c1) / D };
    return { tipo: c1 * b2 - c2 * b1 === 0 && a1 * c2 - a2 * c1 === 0 ? 'infinitas' : 'ninguna' };
  }
  const TXT = { una: 'una solución', ninguna: 'ninguna solución', infinitas: 'infinitas soluciones' };

  // ---------- Figuras ----------
  const EJES = () => Kit.piezas.ejes;
  const enPlano = (datos, u, w) => { const g = EJES().geometria(datos); return { x: g.X(u), y: g.Y(w) }; };
  const deX = (datos, px) => EJES().geometria(datos).Xi(px);
  const deY = (datos, py) => EJES().geometria(datos).Yi(py);
  // La recta a·x + b·y = c recortada a la ventana [X0, X1] × [Y0, Y1] (Liang–Barsky), como dos puntos.
  function tramo(a, b, c, X0, X1, Y0, Y1) {
    if (!a && !b) return [];
    const P0 = b ? [X0, (c - a * X0) / b] : [c / a, Y0], P1 = b ? [X1, (c - a * X1) / b] : [c / a, Y1];
    const dx = P1[0] - P0[0], dy = P1[1] - P0[1];
    let t0 = 0, t1 = 1;
    for (const [pp, qq] of [[-dx, P0[0] - X0], [dx, X1 - P0[0]], [-dy, P0[1] - Y0], [dy, Y1 - P0[1]]]) {
      if (pp === 0) { if (qq < 0) return []; continue; }
      const t = qq / pp;
      if (pp < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    return t0 <= t1 ? [[P0[0] + dx * t0, P0[1] + dy * t0], [P0[0] + dx * t1, P0[1] + dy * t1]] : [];
  }
  const plano2 = (x0, x1, y0, y1, o = {}) => ({
    x: { min: x0, max: x1, paso: 1, cada: o.cadaX || (x1 - x0 > 10 ? 2 : 1), nombre: o.nx === undefined ? 'x' : o.nx, unidad: o.ux, decimales: 0, color: 'o' },
    y: { min: y0, max: y1, paso: 1, cada: o.cadaY || (y1 - y0 > 10 ? 2 : 1), nombre: o.ny === undefined ? 'y' : o.ny, unidad: o.uy, decimales: 0, color: 'i' }, ajustado: true });
  // Una recta del sistema en tinta (la segunda, discontinua), con su ecuación como rótulo si se pide.
  const rectaDe = (V, cs, d, o = {}) => Object.assign({ puntos: tramo(cs[0], cs[1], d, V.x.min, V.x.max, V.y.min, V.y.max), color: null }, o);
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-sistema', datos: Object.assign({ objeto }, o), estado: {} });
  const TABLA = (filas, o = {}) => ({ pieza: 'alg-tabla', datos: Object.assign({ columnas: o.columnas || ['x', 'y', 'total'], colorCol: o.colorCol || ['o', 'i', null], filas, separador: { columna: (o.columnas || ['x', 'y', 'total']).length - 1 } }, o.extra || {}), estado: o.estado || {} });
  // Una fila de coeficientes para alg-tabla: los números con su color de columna y el total en negrita.
  const filaT = (cs, d, desde) => [...cs.map((k, i) => ({ t: f(k), color: ['o', 'i', 'f'][i], desde })), { t: f(d), fuerte: true, desde }];

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    solucion: 'Un par (x; y) es solución de un sistema si cumple todas sus ecuaciones',
    par: 'En un par (x; y), primero va el valor de x y después el de y',
    recta: 'Los pares que cumplen una ecuación ax + by = c forman una recta',
    multiplicar: 'Multiplicar los dos lados de una ecuación por un número que no es 0 no cambia sus soluciones',
    sumar: 'Sumar o restar dos ecuaciones, lado con lado, da otra que cumplen las mismas soluciones',
    sustituir: 'Una letra despejada se reemplaza, entre paréntesis, en la otra ecuación',
    distribuir: 'k(m + n) = km + kn',
    forma: 'El sistema es a₁x + b₁y = c₁ y a₂x + b₂y = c₂',
    delta: 'Δ = a₁b₂ − a₂b₁',
    cramer: 'Si Δ ≠ 0: x = Δx/Δ, con Δx = c₁b₂ − c₂b₁, e y = Δy/Δ, con Δy = a₁c₂ − a₂c₁',
    clasificar: 'Si Δ ≠ 0, hay una solución; si Δ = 0, al eliminar queda 0 = 0 (infinitas) o 0 = c con c ≠ 0 (ninguna)',
    razones: 'Si a₁/a₂ = b₁/b₂ = c₁/c₂, hay infinitas soluciones; si a₁/a₂ = b₁/b₂ ≠ c₁/c₂, ninguna',
    terna: 'Una terna (x; y; z) es solución si cumple las tres ecuaciones',
    gauss: 'Restar a una fila un múltiplo de otra, también su total, no cambia las soluciones',
    escalonar: 'Una letra ya hallada se puede reemplazar por su valor en las otras ecuaciones',
    factorizar: 'Si m + n = s y mn = p, entonces x² − sx + p = (x − m)(x − n)',
    productoCero: 'Si un producto vale 0, alguno de sus factores vale 0',
    binomio: '(x + y)² = x² + 2xy + y²',
    discriminante: 'x² + ux + v = 0 tiene dos raíces reales si u² − 4v > 0, una si es 0 y ninguna si es negativo',
    escalera3: 'Al escalonar tres ecuaciones: si sale 0 = c con c ≠ 0, ninguna terna; si no, y sale 0 = 0, infinitas',
  };

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta y el valor de cada
  // distractor por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // ---------- Idea 1: solución de un sistema (las boletas de una juguería) ----------
  // Objeto: dos boletas (Lee). Cambia: el punto (x; y) de los precios. · Permanece: las dos boletas. · Progresa: cuánto
  // daría cada boleta con esos precios. · Se reserva: la figura que forman todos los pares de una sola ecuación (la
  // predicción: una recta). · Debe verse: un par es solución si cumple las dos; con una sola cuadra con muchos.
  // Errores: AL17 (un par que cumple una sola ecuación; parcial) · TAL-PAR-ORDEN (lee el par al revés) · TAL-CORTE-EJE
  // (toma donde una recta corta un eje) · TAL-CRUZA (cada cantidad con el otro precio) · TAL-MENOS-QUE («más que» al
  // revés; la trampa de San Marcos 2023-II) · TAL-SUMA-DIFERENCIA (escribe una suma donde dice «más que») · TAL-SIGNO (deja
  // el signo de un número negativo) · TAL-PIDE-OTRA (responde otra cantidad que la pedida). Hipótesis, salvo AL17.
  const EC1 = [[2, 1], 16], EC2 = [[1, 3], 18];   // las boletas del juego: x = 6, y = 4
  function casoComprobar(r) {
    const p = r.noCero(-4, 7), q = r.noCero(-4, 7);
    const a1 = r.ent(1, 4), b1 = r.uno([-3, -2, -1, 1, 2, 3]), a2 = r.uno([-2, -1, 1, 2, 3]), b2 = r.uno([-3, -2, -1, 1, 2, 3, 4]);
    const D = a1 * b2 - a2 * b1;
    if (p === q || D === 0) return null;
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, A = [a1, b1], B = [a2, b2];
    const u1 = [p + b1, q - a1], u2 = [p + b2, q - a2], rev = [q, p];
    const falla = P => valor(A, P) !== c1 || valor(B, P) !== c2;
    if (![u1, u2, rev].every(falla)) return null;
    const otra = (P, cual) => (cual === 1
      ? `Bien comprobar la primera: ${reemplazo(A, P)} = ${f(c1)}. Pero en la segunda da ${f(valor(B, P))}, no ${f(c2)}: un par tiene que cumplir las dos.`
      : `Bien comprobar la segunda: ${reemplazo(B, P)} = ${f(c2)}. Pero en la primera da ${f(valor(A, P))}, no ${f(c1)}: un par tiene que cumplir las dos.`);
    const vr1 = valor(A, rev), vr2 = valor(B, rev);
    return {
      pregunta: ['¿Qué par (', x, '; ', y, ') cumple el sistema ', ...ec(A, c1), '; ', ...ec(B, c2), '?'],
      datos: [DD.solucion, DD.par],
      opciones: distintas([
        { id: 'c', texto: par(p, q), correcta: true },
        { id: 'orden', texto: par(...rev), error: 'TAL-PAR-ORDEN', siFuera: `Bien buscar un par que cumpla. Pero en ${par(...rev)} el primer número es x: la primera da ${f(vr1)}${vr1 === c1 ? ` y la segunda ${f(vr2)}, no ${f(c2)}` : `, no ${f(c1)}`}.` },
        { id: 'una1', texto: par(...u1), error: 'AL17', siFuera: otra(u1, 1) },
        { id: 'una2', texto: par(...u2), error: 'AL17', siFuera: otra(u2, 2) },
      ]),
      solucion: { texto: 'El par cumple las dos ecuaciones; los otros fallan en alguna.', ecuacion: [`${reemplazo(A, [p, q])} = ${f(c1)}`, SEP, `${reemplazo(B, [p, q])} = ${f(c2)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el par que cumple las dos ecuaciones, no solo una.' },
        { tipo: 'datos', texto: ['Cada opción da un valor de ', x, ' y uno de ', y, ', en ese orden.'] },
        { tipo: 'regla', texto: 'Un par es solución si, al reemplazarlo, cada ecuación da su total. Se prueba en las dos.' },
        { tipo: 'cuentas', texto: `Con ${par(p, q)}:`, ecuacion: [`${reemplazo(A, [p, q])} = ${f(c1)}`, SEP, `${reemplazo(B, [p, q])} = ${f(c2)}`] },
        { tipo: 'sentido', texto: `${par(...u1)} cumple la primera, pero en la segunda da ${f(valor(B, u1))}, no ${f(c2)}: no es solución.` },
      ],
      respuesta: ['(', X(f(p)), '; ', Y(f(q)), ')'],
      _v: { tipo: 'comprobar', E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  function casoLeerGrafica(r) {
    const p = r.ent(1, 6), q = r.ent(1, 6), X1 = r.ent(1, 8), Y2 = r.ent(0, 8);
    if (X1 === p || Y2 === q || p === q) return null;
    const red = (a, b, c) => { const g = mcd(mcd(Math.abs(a), Math.abs(b)), Math.abs(c)) || 1, s = a < 0 || (a === 0 && b < 0) ? -1 : 1; return [s * a / g, s * b / g, s * c / g]; };
    const [a1, b1, c1] = red(q, X1 - p, q * X1), [a2, b2, c2] = red(q - Y2, -p, -p * Y2);
    if (a1 * b2 - a2 * b1 === 0 || !a2 || Math.max(Math.abs(c1), Math.abs(c2), Math.abs(a1), Math.abs(b1), Math.abs(a2), Math.abs(b2)) > 12) return null;
    // Lección 8 y lectura del cruce (auditoría, 3 dic): el cruce es entero, cae en una esquina de la cuadrícula (paso 1) y
    // las rectas se cortan a 25° o más; con rectas casi paralelas, el cruce se confundía en varias casillas.
    const ang = Math.abs(Math.atan2(-a1, b1) - Math.atan2(-a2, b2)) * 180 / Math.PI % 180;
    if (Math.min(ang, 180 - ang) < 25) return null;
    const A = [a1, b1], B = [a2, b2], V = plano2(-1, 8, -1, 8);
    const dib = conPunto => ({ datos: Object.assign({}, V, { curvas: [rectaDe(V, A, c1), rectaDe(V, B, c2, { discontinua: true })],
      puntos: conPunto ? [{ x: p, y: q, color: null, rotulo: par(p, q), guias: true }] : [],
      alt: `Las rectas ${ecT(A, c1)} (continua) y ${ecT(B, c2)} (discontinua)${conPunto ? `, que se cruzan en ${par(p, q)}` : ''}` }), estado: {} });
    const enOtra = (P, cs, d) => `Pero en ${ecT(cs, d)} da ${f(valor(cs, P))}, no ${f(d)}.`;
  const enOtraM = (P, cs, d) => `en ${ecT(cs, d)} da ${f(valor(cs, P))}, no ${f(d)}.`;
    return {
      pregunta: ['Las rectas del dibujo son ', ...ec(A, c1), ' (continua) y ', ...ec(B, c2), ' (discontinua). ¿Cuál es la solución del sistema?'],
      datos: [DD.recta, DD.solucion, DD.par],
      opciones: distintas([
        { id: 'c', texto: par(p, q), correcta: true },
        { id: 'orden', texto: par(q, p), error: 'TAL-PAR-ORDEN', siFuera: `Bien mirar el cruce. Pero el primer número es x, el del eje horizontal: ${enOtraM([q, p], valor(A, [q, p]) === c1 ? B : A, valor(A, [q, p]) === c1 ? c2 : c1)}` },
        { id: 'eje1', texto: par(X1, 0), error: 'TAL-CORTE-EJE', siFuera: `Bien leer un punto de la recta continua: ${par(X1, 0)} la cumple. ${enOtra([X1, 0], B, c2)}` },
        { id: 'eje2', texto: par(0, Y2), error: 'TAL-CORTE-EJE', siFuera: `Bien leer un punto de la recta discontinua: ${par(0, Y2)} la cumple. ${enOtra([0, Y2], A, c1)}` },
      ]),
      solucion: { texto: 'El cruce está en las dos rectas: cumple las dos ecuaciones.', ecuacion: [`${reemplazo(A, [p, q])} = ${f(c1)}`, SEP, `${reemplazo(B, [p, q])} = ${f(c2)}`], dibujo: dib(true) },
      pasos: [
        { tipo: 'pide', texto: 'Piden el par que cumple las dos ecuaciones: el punto que está en las dos rectas.' },
        { tipo: 'datos', texto: 'Cada recta reúne los pares de su ecuación: la continua, los de la primera; la discontinua, los de la segunda.' },
        { tipo: 'regla', texto: 'La solución es el cruce. Se lee primero en el eje x y después en el eje y, y se comprueba en las dos ecuaciones.' },
        { tipo: 'cuentas', texto: `El cruce se lee en ${par(p, q)}. Se comprueba:`, ecuacion: [`${reemplazo(A, [p, q])} = ${f(c1)}`, SEP, `${reemplazo(B, [p, q])} = ${f(c2)}`], dibujo: dib(true) },
        { tipo: 'sentido', texto: `${par(X1, 0)} está en la recta continua, pero no en la otra: en ${ecT(B, c2)} da ${f(valor(B, [X1, 0]))}.` },
      ],
      respuesta: ['(', X(f(p)), '; ', Y(f(q)), ')'],
      dibujo: dib(false), dibujoAhora: dib(false),
      _v: { tipo: 'leerGrafica', E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  const COSAS = [
    { lugar: 'En una librería', A: 'cuadernos', a: 'un cuaderno', B: 'lapiceros', b: 'un lapicero' },
    { lugar: 'En una tienda de Juliaca', A: 'polos', a: 'un polo', B: 'gorras', b: 'una gorra' },
    { lugar: 'En una feria', A: 'tazas', a: 'una taza', B: 'platos', b: 'un plato' },
    { lugar: 'En una tienda de Puno', A: 'chompas', a: 'una chompa', B: 'chalinas', b: 'una chalina' },
  ];
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const sisTxt = (e1, e2) => `${e1} ; ${e2}`;
  function casoPlantear(r) {
    const C = r.uno(COSAS), py = r.ent(2, 9), d = r.ent(1, 5), nA = r.ent(2, 5), nB = r.ent(2, 5);
    if (nA === nB) return null;
    const px = py + d, T = nA * px + nB * py;
    const e1 = ecT([nA, nB], T), cruza = ecT([nB, nA], T);
    return {
      pregunta: [`${C.lugar}, ${nA} ${C.A} y ${nB} ${C.B} cuestan S/ ${T}, y ${C.a} cuesta S/ ${d} más que ${C.b}. Con `, x, ` el precio de ${C.a} e `, y, ` el de ${C.b}, ¿qué sistema lo describe?`],
      datos: ['Cada dato del enunciado se escribe como una ecuación', '«A cuesta S/ 3 más que B» se escribe A = B + 3'],
      opciones: distintas([
        { id: 'c', texto: sisTxt(e1, `x = y + ${d}`), correcta: true },
        { id: 'cruza', texto: sisTxt(cruza, `x = y + ${d}`), error: 'TAL-CRUZA', siFuera: `Bien x = y + ${d}. Pero ${nA} ${C.A} van con el precio x: con los precios de verdad, ${cruza.replace(/ = .*/, '')} daría S/ ${f(nB * px + nA * py)}, no ${T}.` },
        { id: 'reves', texto: sisTxt(e1, `y = x + ${d}`), error: 'TAL-MENOS-QUE', siFuera: `Bien la primera ecuación. Pero el más caro es ${C.a}: y = x + ${d} haría que ${C.b} cueste S/ ${d} más.` },
        { id: 'suma', texto: sisTxt(e1, `x + y = ${d}`), error: 'TAL-SUMA-DIFERENCIA', siFuera: `Bien la primera ecuación. Pero «S/ ${d} más» es una diferencia, no una suma: con los precios de verdad, x + y da ${f(px + py)}, no ${d}.` },
      ]),
      solucion: { texto: `Cada cantidad va con su precio; «S/ ${d} más» dice que x es y más ${d}.`, ecuacion: [e1, SEP, `x = y + ${d}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el sistema: dos ecuaciones, una por cada dato del enunciado.' },
        { tipo: 'datos', texto: [x, ` es el precio de ${C.a} e `, y, ` el de ${C.b}. Hay un total y una diferencia de precios.`] },
        { tipo: 'regla', texto: 'Cada dato es una ecuación: el total junta cada cantidad por su precio, y «cuesta más que» dice cuál es el mayor.' },
        { tipo: 'cuentas', texto: `El total: ${nA} veces x más ${nB} veces y. La diferencia: x es y más ${d}.`, ecuacion: [e1, SEP, `x = y + ${d}`] },
        { tipo: 'sentido', texto: `Con x = ${px} e y = ${py} se cumplen las dos:`, ecuacion: [`${nA}·${px} + ${nB}·${py} = ${T}`, SEP, `${px} = ${py} + ${d}`] },
      ],
      respuesta: [e1, ' ; ', `x = y + ${d}`],
      _v: { tipo: 'plantear', nA, nB, T, d, px, py },
    };
  }
  function casoHallarCoef(r) {
    const p = r.noCero(-4, 5), q = -r.ent(1, 5), a = r.noCero(-5, 6), b = r.noCero(-5, 6), B = r.noCero(-3, 4), A2 = r.noCero(-3, 4);
    const C = a * p + B * q, C2 = A2 * p + b * q, aq = Math.abs(q);
    const za = Q(C - B * p, q), zb = Q(C2 - A2 * q, p), sa = Q(C - B * aq, p), sb = Q(C2 - A2 * p, aq);
    if (![za, zb, sa, sb].every(entero)) return null;
    const ord = za.p + zb.p, sig = sa.p + sb.p, V = a + b;
    const termB = (k, L) => [k < 0 ? ' − ' : ' + ', Math.abs(k) === 1 ? '' : f(Math.abs(k)), L];
    const E1 = ['a', x, ...termB(B, y), ` = ${f(C)}`], E2 = [Math.abs(A2) === 1 ? (A2 < 0 ? '−' : '') : f(A2), x, ' + b', y, ` = ${f(C2)}`];
    return {
      pregunta: ['El par ', par(p, q), ' es solución del sistema ', ...E1, '; ', ...E2, '. ¿Cuánto vale a + b?'],
      datos: [DD.solucion, DD.par, 'a y b son números que no se conocen'],
      opciones: distintas([
        { id: 'c', texto: f(V), correcta: true },
        { id: 'orden', texto: f(ord), error: 'TAL-PAR-ORDEN', siFuera: `Bien reemplazar en las dos. Pero con x = ${f(q)} e y = ${f(p)} se toma el par al revés: sale a = ${f(za.p)} y b = ${f(zb.p)}, y la suma da ${f(ord)}.` },
        { id: 'signo', texto: f(sig), error: 'TAL-SIGNO', siFuera: `Bien despejar a y b. Pero y vale ${f(q)}, no ${f(aq)}: sin el signo sale a = ${f(sa.p)} y b = ${f(sb.p)}, y la suma da ${f(sig)}.` },
        { id: 'solo', texto: f(a), error: 'TAL-PIDE-OTRA', siFuera: `Bien hallar a = ${f(a)} en la primera. Pero piden a + b: falta b = ${f(b)}, de la segunda.` },
      ]),
      solucion: { texto: `Se reemplaza x = ${f(p)} e y = ${f(q)} en cada ecuación y se despeja.`, ecuacion: [`a·${pn(p)} + ${pn(B)}·${pn(q)} = ${f(C)}`, SEP, `a = ${f(a)}`, SEP, `${pn(A2)}·${pn(p)} + b·${pn(q)} = ${f(C2)}`, SEP, `b = ${f(b)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la suma de los dos números desconocidos, a y b.' },
        { tipo: 'datos', texto: ['El par dice que ', x, ` = ${f(p)} e `, y, ` = ${f(q)} cumplen las dos ecuaciones.`] },
        { tipo: 'regla', texto: 'Si el par es solución, al reemplazarlo cada ecuación se cumple: queda una ecuación con a y otra con b.' },
        { tipo: 'cuentas', texto: 'En la primera queda una ecuación con a:', ecuacion: [`a·${pn(p)} + ${pn(B)}·${pn(q)} = ${f(C)}`, SEP, `a = ${f(a)}`] },
        { tipo: 'cuentas', texto: 'En la segunda, una con b; después se suman.', ecuacion: [`${pn(A2)}·${pn(p)} + b·${pn(q)} = ${f(C2)}`, SEP, `b = ${f(b)}`, SEP, `${f(a)} + ${pn(b)} = ${f(V)}`] },
      ],
      respuesta: [f(V)],
      _v: { tipo: 'hallarCoef', p, q, a, b, B, A2, C, C2 },
    };
  }
  const TIPOS1 = [casoComprobar, casoLeerGrafica, casoPlantear, casoHallarCoef];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: B, D,
  // A, E, C (cada letra una vez).
  const V1 = plano2(-1, 8, -1, 8);
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Comprobar un par',
      enunciado: ['¿El par (3; 1) es solución del sistema ', ...ec([1, 1], 4), '; ', ...ec([1, -1], 2), '?'], datos: [DD.solucion, DD.par],
      solucion: [{ texto: 'Se reemplaza x = 3 e y = 1 en las dos ecuaciones.', ecuacion: ['3 + 1 = 4', SEP, '3 − 1 = 2'] }],
      respuesta: ['Sí: cumple las dos'] },
    { nivel: 1, titulo: 'Un par que falla',
      enunciado: ['¿El par (2; 5) es solución del sistema ', ...ec([3, 1], 11), '; ', ...ec([1, 2], 10), '?'], datos: [DD.solucion, DD.par],
      solucion: [{ texto: 'Cumple la primera, pero no la segunda.', ecuacion: ['3·2 + 5 = 11', SEP, '2 + 2·5 = 12', SEP, '12 ≠ 10'] }],
      respuesta: ['No: falla en la segunda'] },
    { nivel: 1, titulo: 'Primero va x',
      enunciado: ['En el par (−2; 7), ¿cuál es el valor de ', y, '?'], datos: [DD.par],
      solucion: [{ texto: ['El primer número es el valor de ', x, ' y el segundo, el de ', y, '.'], ecuacion: [x, ' = −2', SEP, y, ' = 7'] }],
      respuesta: [y, ' = ', Y('7')] },
    { nivel: 1, titulo: 'Leer el cruce',
      enunciado: ['En el dibujo están las rectas ', ...ec([1, 1], 5), ' (continua) y ', ...ec([1, -1], 1), ' (discontinua). ¿Cuál es la solución del sistema?'],
      datos: [DD.recta, DD.solucion],
      figura: { pieza: 'ejes', datos: Object.assign({}, V1, { curvas: [rectaDe(V1, [1, 1], 5), rectaDe(V1, [1, -1], 1, { discontinua: true })], alt: 'Las rectas x + y = 5 y x − y = 1 en el plano, sin marcar su cruce' }), estado: {} },
      solucion: [{ texto: 'Las rectas se cruzan en x = 3 e y = 2. Se comprueba:', ecuacion: ['3 + 2 = 5', SEP, '3 − 2 = 1'] }],
      respuesta: ['(', X('3'), '; ', Y('2'), ')'] },
    { nivel: 1, titulo: 'Otras dos boletas',
      enunciado: ['En la juguería, 3 jugos y 2 sándwiches cuestan S/ 26, y 1 jugo y 4 sándwiches, S/ 22. ¿Los precios S/ 6 el jugo y S/ 4 el sándwich cumplen las dos boletas?'],
      datos: ['x: el precio de un jugo; y: el de un sándwich, en soles', DD.solucion],
      figura: OBJ('boletas', { negocio: 'Juguería', boletas: [{ lineas: [{ n: 3, cosa: 'jugo', color: 'o' }, { n: 2, cosa: 'sándwich', color: 'i' }], total: 'S/ 26' }, { lineas: [{ n: 1, cosa: 'jugo', color: 'o' }, { n: 4, cosa: 'sándwich', color: 'i' }], total: 'S/ 22' }] }),
      solucion: [{ texto: 'Cada boleta da una ecuación:', ecuacion: [...ec([3, 2], 26), SEP, ...ec([1, 4], 22)] }, { texto: 'Con x = 6 e y = 4 cuadran las dos:', ecuacion: ['3·6 + 2·4 = 26', SEP, '6 + 4·4 = 22'] }],
      respuesta: ['Sí: cuadran las dos'] },
    { nivel: 2, titulo: 'Hallar y con x',
      enunciado: ['La solución del sistema ', ...ec([3, -1], 5), '; ', ...ec([1, 2], 18), ' tiene ', x, ' = 4. ¿Cuánto vale ', y, '?'], datos: [DD.solucion],
      solucion: [{ texto: 'En la primera, con x = 4, queda una ecuación con y.', ecuacion: ['3·4 − y = 5', SEP, 'y = 12 − 5 = 7'] },
        { texto: 'Se comprueba en la segunda.', ecuacion: ['4 + 2·7 = 18'] }],
      respuesta: [y, ' = ', Y('7')] },
    { nivel: 2, titulo: 'Suma y diferencia',
      enunciado: ['Dos números suman 20 y el mayor excede al menor en 6. Con ', x, ' el mayor e ', y, ' el menor, ¿qué sistema los describe?'],
      datos: ['Cada dato del enunciado se escribe como una ecuación', '«A excede a B en 6» se escribe A − B = 6'],
      solucion: [{ texto: '«Suman 20» es la primera ecuación; «excede en 6», la segunda.', ecuacion: [...ec([1, 1], 20), SEP, ...ec([1, -1], 6)] },
        { texto: 'Por ejemplo, 13 y 7 cumplen las dos: 13 + 7 = 20 y 13 − 7 = 6.' }],
      respuesta: [...ec([1, 1], 20), ' ; ', ...ec([1, -1], 6)] },
    { nivel: 2, titulo: 'Entradas al cine',
      enunciado: ['En un cine de Puno, 3 entradas de adulto y 2 de niño cuestan S/ 46, y la de adulto cuesta S/ 2 más que la de niño. Con ', x, ' e ', y, ' sus precios, ¿qué sistema lo describe?'],
      datos: ['x: precio de la entrada de adulto; y: la de niño, en soles', '«A cuesta S/ 2 más que B» se escribe A = B + 2'],
      solucion: [{ texto: 'El total junta cada cantidad por su precio; la entrada de adulto es la más cara.', ecuacion: [...ec([3, 2], 46), SEP, x, ' = ', y, ' + 2'] },
        { texto: 'Por ejemplo, los precios S/ 10 y S/ 8 cumplen las dos: 3·10 + 2·8 = 46 y 10 = 8 + 2.' }],
      respuesta: [...ec([3, 2], 46), ' ; ', x, ' = ', y, ' + 2'] },
    { nivel: 2, titulo: 'Un punto en la recta',
      enunciado: ['¿Qué valor de k hace que el par (2; k) cumpla ', ...ec([3, 2], 12), '?'], datos: ['Un par cumple una ecuación si, al reemplazarlo, da el total', 'k es un número'],
      solucion: [{ texto: 'Se reemplaza x = 2 e y = k.', ecuacion: ['3·2 + 2k = 12', SEP, '2k = 6'] },
        { texto: 'Se despeja k.', ecuacion: ['k = 3'] }],
      respuesta: ['k = 3'] },
    { nivel: 2, titulo: '¿Cuál de los tres?',
      enunciado: ['¿Cuál de los pares (1; 4), (4; 1) y (2; 3) es solución del sistema ', ...ec([1, 1], 5), '; ', ...ec([2, -1], 7), '?'], datos: [DD.solucion, DD.par],
      solucion: [{ texto: 'Los tres cumplen la primera: suman 5. En la segunda:', ecuacion: ['2·1 − 4 = −2', SEP, '2·4 − 1 = 7', SEP, '2·2 − 3 = 1'] },
        { texto: 'Solo (4; 1) da 7.' }],
      respuesta: ['(', X('4'), '; ', Y('1'), ')'] },
    { nivel: 3, titulo: 'Dos números desconocidos',
      enunciado: ['El par (3; −1) es solución del sistema a', x, ' + 2', y, ' = 10; 2', x, ' + b', y, ' = 9. ¿Cuánto vale a + b?'],
      alternativas: ['−11', '1', '7', '4', '−12'],
      datos: [DD.solucion, 'a y b son números que no se conocen'],
      solucion: [
        { texto: 'Se reemplaza x = 3 e y = −1 en cada ecuación.', ecuacion: ['3a − 2 = 10', SEP, 'a = 4', SEP, '6 − b = 9', SEP, 'b = −3'] },
        { texto: 'La suma:', ecuacion: ['4 + (−3) = 1'] },
        { texto: ['La ', letra('C'), ' deja b = 3 al despejar −b = 3: 4 + 3 = 7. La ', letra('D'), ' da solo a = 4.'] },
        { texto: ['La ', letra('A'), ' pasa el 6 sin cambiarle el signo: −b = 15, b = −15, y 4 + (−15) = −11. La ', letra('E'), ' multiplica: 4·(−3) = −12.'] },
      ],
      respuesta: [letra('B'), ', ', '1'] },
    { nivel: 3, titulo: 'Menos que el doble',
      enunciado: ['Ana tiene 5 monedas menos que el doble de las de Beto, y entre los dos tienen 31. Con ', x, ' las de Ana e ', y, ' las de Beto, ¿qué sistema lo describe?'],
      alternativas: ['x = 5 − 2y ; x + y = 31', 'y = 2x − 5 ; x + y = 31', 'x = 2(y − 5) ; x + y = 31', 'x = 2y − 5 ; x + y = 31', 'x = 2y − 5 ; x − y = 31'],
      datos: ['«5 menos que el doble de B» se escribe 2B − 5', 'Cada dato del enunciado se escribe como una ecuación'],
      solucion: [
        { texto: 'El doble de las de Beto es 2y; cinco menos, 2y − 5. Juntos: x + y.', ecuacion: [x, ' = 2', y, ' − 5', SEP, x, ' + ', y, ' = 31'] },
        { texto: ['La ', letra('A'), ' resta al revés: 5 − 2y. La ', letra('B'), ' cambia a Ana por Beto: y = 2x − 5.'] },
        { texto: ['La ', letra('C'), ' quita 5 antes de doblar: 2(y − 5) = 2y − 10. La ', letra('E'), ' escribe «entre los dos» como una resta.'] },
      ],
      respuesta: [letra('D'), ', ', 'x = 2y − 5 ; x + y = 31'] },
    { nivel: 3, titulo: 'El sistema de un par',
      enunciado: ['¿Cuál de estos sistemas tiene como solución el par (2; −3)?'],
      alternativas: ['x + y = −1 ; 2x − y = 7', 'x + y = 1 ; 2x − y = 7', 'x − y = −1 ; 2x + y = 1', 'x + y = −1 ; 2x + y = 7', 'x + y = −1 ; x − 2y = 4'],
      datos: [DD.solucion, DD.par],
      solucion: [
        { texto: 'Se reemplaza x = 2 e y = −3 en las dos ecuaciones de cada uno. En el A:', ecuacion: ['2 + (−3) = −1', SEP, '2·2 − (−3) = 7'] },
        { texto: ['La ', letra('B'), ' falla en la primera: da −1, no 1. La ', letra('C'), ': 2 − (−3) = 5, no −1.'] },
        { texto: ['La ', letra('D'), ' falla en la segunda: 4 + (−3) = 1, no 7. La ', letra('E'), ': 2 − 2·(−3) = 8, no 4.'] },
      ],
      respuesta: [letra('A'), ', ', 'x + y = −1 ; 2x − y = 7'] },
    { nivel: 3, titulo: 'Un k que deja x = 3',
      enunciado: ['La solución del sistema ', ...ec([1, 1], 7), ' y k', x, ' − ', y, ' = 5 tiene ', x, ' = 3. ¿Cuánto vale k?'],
      alternativas: ['5/3', '1/3', '9', '5', '3'],
      datos: [DD.solucion, 'k es un número'],
      solucion: [
        { texto: 'Con x = 3, la primera da y.', ecuacion: ['3 + y = 7', SEP, 'y = 4'] },
        { texto: 'La segunda, con x = 3 e y = 4, da k.', ecuacion: ['3k − 4 = 5', SEP, '3k = 9', SEP, 'k = 3'] },
        { texto: ['La ', letra('A'), ' olvida la y: 3k = 5. La ', letra('B'), ' pasa el 4 sin cambiarle el signo: 3k = 5 − 4 = 1.'] },
        { texto: ['La ', letra('C'), ' se queda en 3k = 9 sin dividir. La ', letra('D'), ' halla y = 7 + 3 = 10: 3k = 15.'] },
      ],
      respuesta: [letra('E'), ', ', 'k = 3'] },
    { nivel: 3, titulo: 'El punto de las dos rectas',
      enunciado: ['¿Cuál de estos puntos está a la vez en la recta ', y, ' = 2', x, ' − 1 y en la recta ', y, ' = −', x, ' + 8?'],
      alternativas: ['(5; 3)', '(4; 7)', '(3; 5)', '(0; 8)', '(1; 1)'],
      datos: [DD.solucion, DD.par],
      solucion: [
        { texto: 'Se prueba cada punto en las dos. Con (3; 5):', ecuacion: ['2·3 − 1 = 5', SEP, '−3 + 8 = 5'] },
        { texto: ['La ', letra('A'), ' es el mismo par al revés: 2·5 − 1 = 9, no 3. La ', letra('B'), ' está en la primera (2·4 − 1 = 7) y no en la segunda (−4 + 8 = 4).'] },
        { texto: ['La ', letra('D'), ' está solo en la segunda: 2·0 − 1 = −1. La ', letra('E'), ' solo en la primera: −1 + 8 = 7.'] },
      ],
      respuesta: [letra('C'), ', ', '(3; 5)'] },
  ];

  // «En el mundo» de la idea 1 (docs/teoria.md, 4k). Buscado en la web el 3 dic: el oxímetro de pulso usa dos longitudes
  // de onda (roja, unos 660 nm, e infrarroja, unos 940 nm) porque hay dos formas de hemoglobina que absorben distinto
  // (A. Jubran, Pulse oximetry, Critical Care 19:272, 2015; patentes del método). El aparato real se calibra con
  // voluntarios: el texto lo dice. La pregunta usa la regla: una ecuación con dos incógnitas no fija un par.
  // Auditoría (3 dic): verificado con Jubran 2015 (660 y 940 nm) y Jubran 1999, Critical Care 3:R11 (la razón de las dos
  // absorciones se calibra contra la saturación medida en sangre de voluntarios). El texto ya no dice que el aparato
  // resuelve el sistema «y además» se ajusta: dice que el sistema es la idea de los libros y que el aparato usa la tabla.
  const MUNDO_1 = {
    hecho: 'El oxímetro usa dos luces para medir el oxígeno',
    parrafos: [
      'El oxímetro que se pone en el dedo mide qué parte de la hemoglobina de la sangre lleva oxígeno. Hay dos cantidades desconocidas: la hemoglobina con oxígeno y la que no lo lleva, y cada una absorbe la luz de manera distinta.',
      'El aparato enciende dos luces: una roja, de unos 660 nanómetros, y una infrarroja, de unos 940. En la idea de los libros, cada luz da una ecuación, y el par que cumple las dos da el porcentaje de oxígeno. El aparato real no resuelve las ecuaciones: traduce sus dos lecturas con una tabla armada midiendo a voluntarios.',
    ],
    pregunta: {
      texto: 'Si el oxímetro encendiera solo la luz roja, ¿qué podría saber de las dos cantidades de hemoglobina?',
      opciones: [
        { id: 'c', texto: 'Que hay muchos pares posibles, sin poder elegir uno', correcta: true },
        { id: 'exactas', texto: 'Las dos cantidades exactas', error: 'TAL-UNA-BASTA', siFuera: 'Bien que la luz roja da una ecuación. Pero una ecuación con dos cantidades la cumplen muchísimos pares: con ella sola no se sabe cuál es el de la sangre.' },
        { id: 'nada', texto: 'Nada, porque sin la otra luz no hay ecuación', error: 'TAL-NADA', siFuera: 'Bien que falta información. Pero la luz roja sí da una ecuación: deja muchos pares posibles, no ninguno.' },
      ],
      porque: 'Una ecuación con dos incógnitas la cumplen infinitos pares. Hace falta la segunda ecuación, la de la otra luz, para quedarse con el único par que cumple las dos.',
    },
    fuente: 'A. Jubran, «Pulse oximetry», Critical Care 19:272 (2015) y 3:R11 (1999): luces de 660 y 940 nm; calibración con voluntarios.',
    voz: 'Esto pasa de verdad: dos incógnitas piden dos ecuaciones.',
  };

  // El juego: el punto (x; y) de los precios, sin rectas (la figura que forman los pares de una ecuación es la Predice).
  const VJ1 = plano2(0, 10, 0, 10, { ux: 'S/', uy: 'S/' });
  const juego1 = v => Object.assign({}, VJ1, {
    curvas: [],
    puntos: [{ x: v.x, y: v.y, color: null, rotulo: par(v.x, v.y), guias: true }],
    alt: `El punto (${f(v.x)}; ${f(v.y)}): con esos precios, la boleta 1 da ${f(2 * v.x + v.y)} y la boleta 2 da ${f(v.x + 3 * v.y)}`,
  });
  const marca = (v, t) => (v === t ? ' ✓' : ` ≠ ${f(t)}`);
  const lin1 = { puntos: tramo(2, 1, 16, 0, 10, 0, 10), color: null };
  const lin2 = { puntos: tramo(1, 3, 18, 0, 10, 0, 10), color: null, discontinua: true };
  const PARES1 = [[3, 10], [4, 8], [5, 6], [6, 4], [7, 2], [8, 0]], PARES2 = [[0, 6], [3, 5], [9, 3]];
  const dosRectas = {
    id: 'dos-rectas',
    titulo: 'Solución de un sistema',
    pregunta: '¿Qué par de números cumple dos ecuaciones a la vez?',
    temas: ['Sistemas lineales 2x2 e interpretación gráfica'],
    pieza: 'ejes',
    aprendizaje: 'Una solución es un par (x; y) que cumple todas las ecuaciones; cada ecuación es una recta y la solución, su cruce.',
    actividad: 'Mover el punto de los precios hasta que cuadren las dos boletas.',
    // Lee: las boletas, las letras y qué es una solución; no dice qué figura forman los pares de una ecuación (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Las boletas de la juguería', texto: 'En una juguería de Puno, una mesa pagó S/ 16 por 2 jugos y 1 sándwich, y otra mesa pagó S/ 18 por 1 jugo y 3 sándwiches. Los precios no están escritos en ninguna parte.',
          pieza: 'alg-sistema', dibujo: OBJ('boletas', { negocio: 'Juguería' }) },
        { titulo: 'Dos ecuaciones', texto: ['Llamamos ', x, ' al precio de un jugo e ', y, ' al de un sándwich, en soles. Cada boleta da una ecuación, y las dos juntas forman un sistema:'],
          ecuacion: [...ec(...EC1), SEP, ...ec(...EC2)] },
        { titulo: 'Un par ordenado', texto: 'Un par (x; y) escribe primero el precio del jugo y después el del sándwich. Un par es solución del sistema si cumple las dos ecuaciones a la vez, no solo una.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el punto del plano. La lectura dice cuánto darían las dos boletas con esos precios: busca el punto con el que cuadran las dos.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Las boletas guardan los precios. Mueve el punto (x; y): x es el precio del jugo e y, el del sándwich.',
      mision: {
        texto: 'Busca los precios que cumplen las dos boletas a la vez.',
        logrado: v => v.x === 6 && v.y === 4,
        bien: 'Listo: S/ 6 el jugo y S/ 4 el sándwich. Ese par cumple las dos boletas.',
      },
      voz: 'Prueba precios y mira qué boleta cuadra.',
      leyenda: [{ s: x, t: 'el precio de un jugo, en soles' }, { s: y, t: 'el precio de un sándwich, en soles' }, { s: '(x; y)', t: 'el punto que mueves' }],
      controles: [
        { id: 'x', etiqueta: 'x', color: 'c-o', min: 0, max: 10, paso: 1, inicio: 2, decimales: 0 },
        { id: 'y', etiqueta: 'y', color: 'c-i', min: 0, max: 10, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego1(v), estado: {} }),
      lectura: v => { const a = 2 * v.x + v.y, b = v.x + 3 * v.y; return [`${reemplazo([2, 1], [v.x, v.y])} = ${f(a)}${marca(a, 16)}`, '   ;   ', `${reemplazo([1, 3], [v.x, v.y])} = ${f(b)}${marca(b, 18)}`]; },
      minimo: 3,
      arrastres: [{ id: 'punto', etiqueta: 'el punto (x; y)', color: null, donde: v => enPlano(juego1(v), v.x, v.y), mover: pt => ({ x: deX(juego1({ x: 0, y: 0 }), pt.x), y: deY(juego1({ x: 0, y: 0 }), pt.y) }) }],
    },
    predice: {
      pregunta: ['Mira solo la boleta 1, ', ...ec(...EC1), '. Si marcas en el plano todos los pares (', x, '; ', y, ') que la cumplen, también con decimales, ¿qué figura forman?'],
      datos: ['(5; 6) cumple la boleta 1: 2·5 + 6 = 16', '(8; 0) también: 2·8 + 0 = 16'],
      voz: 'Imagina muchos pares que cumplen la misma boleta.',
      opciones: [
        { id: 'c', texto: 'Una recta', correcta: true },
        { id: 'punto', texto: 'Un solo punto', error: 'AL17', siFuera: 'Bien pensar en un par que la cumple, como (5; 6). Pero también la cumplen (8; 0), (3; 10) y muchos más: una sola ecuación no fija un par.' },
        { id: 'sueltos', texto: 'Puntos sueltos, sin orden', error: 'TAL-GRA', siFuera: 'Bien ver que son muchos pares. Pero no van sueltos: cada vez que x sube 1, y baja 2, siempre lo mismo, y quedan en fila.' },
        { id: 'curva', texto: 'Una curva', error: 'TAL-CURVA', siFuera: 'Bien pensar que forman una línea. Pero no se dobla: en cualquier parte, cuando x sube 1, y baja 2 justos.' },
      ],
      dibujo: { datos: Object.assign({}, VJ1, { curvas: [], puntos: [{ x: 5, y: 6, color: null, rotulo: '(5; 6)' }, { x: 8, y: 0, color: null, rotulo: '(8; 0)' }], alt: 'El plano con los puntos (5; 6) y (8; 0), que cumplen la boleta 1' }), estado: {} },
      revelar: { datos: Object.assign({}, VJ1, { curvas: [lin1], puntos: [...PARES1.map(([p, q]) => ({ x: p, y: q, color: null })), { x: 4.5, y: 7, color: null, rotulo: '(4,5; 7)' }], alt: 'Los pares que cumplen 2x + y = 16, también (4,5; 7), quedan sobre una recta' }), estado: {} },
      coincide: 'Coincide: todos los pares de 2x + y = 16 quedan en fila, sobre una recta.',
      noCoincide: 'Revisemos: (3; 10), (5; 6), (8; 0) y también (4,5; 7) cumplen la boleta 1. Todos quedan en fila: forman una recta.',
    },
    mira: {
      haz: ['Prueba también con decimales', 'Dibuja la boleta 2', 'Busca el cruce'],
      datos: Object.assign({}, VJ1, {
        curvas: [Object.assign({ desde: 2 }, lin1), Object.assign({ desde: 3 }, lin2)],
        puntos: [...PARES1.map(([p, q]) => ({ x: p, y: q, color: null, desde: 1 })), { x: 4.5, y: 7, color: null, desde: 2 },
          ...PARES2.map(([p, q]) => ({ x: p, y: q, color: null, desde: 3 })), { x: 6, y: 4, color: null, guias: true, desde: 4 }],
        alt: 'Las rectas 2x + y = 16 y x + 3y = 18, con sus pares, que se cruzan en (6; 4)',
      }),
      voz: 'Veamos dónde quedan los pares de cada boleta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Pares enteros de la boleta 1: (3; 10), (4; 8), (5; 6), (6; 4), (7; 2) y (8; 0). Cada vez que x sube 1, y baja 2.', ecuacion: ['2·3 + 10 = 16', SEP, '2·5 + 6 = 16'] },
        { estado: { corte: 2 }, texto: 'Con decimales también: (4,5; 7) la cumple. Todos los pares de la boleta 1 llenan una recta.', ecuacion: ['2·4,5 + 7 = 16'] },
        { estado: { corte: 3 }, texto: 'La boleta 2 da otra recta: (0; 6), (3; 5), (6; 4) y (9; 3) la cumplen.', ecuacion: ['0 + 3·6 = 18', SEP, '9 + 3·3 = 18'] },
        { estado: { corte: 4 }, texto: 'Las dos rectas se cruzan en un solo punto, (6; 4): el único par que cumple las dos boletas.', ecuacion: ['2·6 + 4 = 16', SEP, '6 + 3·4 = 18'] },
      ],
    },
    regla: {
      texto: 'Un sistema es un grupo de ecuaciones que se cumplen a la vez, y su solución es un par (x; y) que cumple todas, no solo una. Los pares que cumplen una ecuación como ax + by = c forman una recta; la solución del sistema es el punto donde se cruzan las rectas. Un par se comprueba reemplazándolo en cada ecuación.',
      ecuacion: [...ec(...EC1), SEP, ...ec(...EC2), SEP, '(', x, '; ', y, ') = (6; 4)'],
      condicion: 'las ecuaciones son de primer grado en x e y, y el par se lee en orden: primero x, después y.',
      voz: 'Una ecuación da una recta; dos, un cruce.',
      dibujo: { pieza: 'ejes', datos: Object.assign({}, VJ1, { curvas: [Object.assign({ rotulo: '2x + y = 16', en: [9.9, 8.2] }, lin1), Object.assign({ rotulo: 'x + 3y = 18', en: [0.3, 6.4] }, lin2)],
        puntos: [{ x: 6, y: 4, color: null, guias: true }], alt: 'Las rectas 2x + y = 16 y x + 3y = 18 se cruzan en (6; 4), la solución del sistema' }), estado: {} },
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Reemplaza el par en las dos ecuaciones.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: sustitución y reducción (la boletería de un circo) ----------
  // Objeto: dos boletas de entradas (Lee). Cambia: por cuánto se multiplica cada fila. · Permanece: las dos filas. ·
  // Progresa: la fila que queda al restar. · Se reserva: números opuestos con y (la predicción: se suman). · Debe verse:
  // se multiplica la fila entera, también el total, y una letra desaparece.
  // Errores: AL18 (multiplica o resta solo una parte de la ecuación; parcial) · AL16 (pasa un término sin cambiarle el
  // signo; hipótesis) · TAL-RESTA-SIEMPRE (resta aunque los números sean opuestos) · TAL-SUMA-SIEMPRE (suma aunque sean
  // iguales) · TAL-IGUALES (cree que solo se elimina con números iguales) · TAL-PARENTESIS (no multiplica todo el
  // paréntesis) · TAL-SUSTITUYE-PARTE (reemplaza solo una parte de la expresión) · TAL-OTRA-LETRA (da la otra incógnita) ·
  // TAL-SIGNO-RESTA (al restar, no cambia el signo del total) · TAL-PIDE-OTRA (responde otra cantidad). Hipótesis, salvo AL18.
  const F1 = [[2, 3], 31], F2 = [[3, 1], 29], F3 = [[4, -3], 17];   // el circo: adulto S/ 8 (x), niño S/ 5 (y)
  const sis = (A, c1, B, c2) => [...ec(A, c1), '; ', ...ec(B, c2)];
  function casoReducir(r) {
    const p = r.noCero(-5, 8), q = r.noCero(-5, 8), a1 = r.ent(1, 5), a2 = r.ent(1, 5), b = r.ent(1, 5), opuesto = r() < 0.6;
    if (a1 === a2) return null;
    const b2 = opuesto ? -b : b, c1 = a1 * p + b * q, c2 = a2 * p + b2 * q;
    const k = opuesto ? a1 + a2 : a1 - a2, tot = opuesto ? c1 + c2 : c1 - c2;
    const malo = opuesto ? Q(c1 - c2, a1 - a2) : Q(c1 + c2, a1 + a2), soloIzq = Q(c1, k);
    if (!entero(malo) || !entero(soloIzq)) return null;
    const A = [a1, b], B = [a2, b2], op = opuesto ? 'sumar' : 'restar';
    return {
      pregunta: ['¿Cuánto vale ', x, ' en el sistema ', ...sis(A, c1, B, c2), '?'],
      datos: [DD.sumar],
      opciones: distintas([
        { id: 'c', texto: f(p), correcta: true },
        { id: 'op', texto: fr(malo), error: opuesto ? 'TAL-RESTA-SIEMPRE' : 'TAL-SUMA-SIEMPRE', siFuera: `Bien juntar las dos ecuaciones. Pero los números de y son ${opuesto ? `${f(b)} y −${f(b)}: al restar no se van` : `iguales: al sumar no se van`}; ${opuesto ? 'restando' : 'sumando'} sin mirarlo sale ${fr(malo)}.` },
        { id: 'total', texto: fr(soloIzq), error: 'AL18', siFuera: `Bien ${op} los lados izquierdos: ${mono(k, 'x')}. Pero los totales también se ${opuesto ? 'suman' : 'restan'}; con ${f(c1)} solo sale ${fr(soloIzq)}.` },
        { id: 'otra', texto: f(q), error: 'TAL-OTRA-LETRA', siFuera: `Bien resolver el sistema: y vale ${f(q)}. Pero piden x, el primer número del par.` },
      ]),
      solucion: { texto: `Los números de y son ${opuesto ? 'opuestos: se suman' : 'iguales: se restan'} las ecuaciones, totales incluidos.`, ecuacion: [`${mono(k, 'x')} = ${f(tot)}`, SEP, `x = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor de ', x, '.'] },
        { tipo: 'datos', texto: `Con y van ${f(b)} y ${f(b2)}: ${opuesto ? 'números opuestos' : 'el mismo número'}.` },
        { tipo: 'regla', texto: `Si una letra lleva números ${opuesto ? 'opuestos, se suman' : 'iguales, se restan'} las dos ecuaciones, lado con lado: esa letra desaparece.` },
        { tipo: 'cuentas', texto: `Se ${opuesto ? 'suman' : 'restan'} las dos ecuaciones y se despeja x.`, ecuacion: [`${mono(k, 'x')} = ${f(tot)}`, SEP, `x = ${f(p)}`] },
        { tipo: 'sentido', texto: `En la primera, con x = ${f(p)}, y vale ${f(q)}; el par cumple la segunda: ${reemplazo(B, [p, q])} = ${f(c2)}.` },
      ],
      respuesta: [x, ' = ', X(f(p))],
      _v: { tipo: 'reducir', E: [[a1, b, c1], [a2, b2, c2]], pide: 'x' },
    };
  }
  function casoSustituir(r) {
    const p = r.noCero(-4, 6), m = r.noCero(-3, 3), n = r.noCero(-6, 6), a = r.noCero(-3, 5), b = r.noCero(-4, 4);
    const q = m * p + n, c = a * p + b * q, k = a + b * m;
    if (k === 0 || q === 0) return null;
    const paren = Q(c - n, k), parte = Q(c, k), signo = Q(c + b * n, k);
    if (![paren, parte, signo].every(entero)) return null;
    const desp = [y, ' = ', ...(Math.abs(m) === 1 ? [m < 0 ? '−' : ''] : [f(m)]), x, n < 0 ? ` − ${f(-n)}` : ` + ${f(n)}`];
    const despT = plano(desp).replace(/^y = /, '');
    return {
      pregunta: ['¿Cuánto vale ', x, ' en el sistema ', ...desp, '; ', ...ec([a, b], c), '?'],
      datos: [DD.sustituir, DD.distribuir],
      opciones: distintas([
        { id: 'c', texto: f(p), correcta: true },
        { id: 'paren', texto: fr(paren), error: 'TAL-PARENTESIS', siFuera: `Bien reemplazar y por ${despT}. Pero ${f(b)} multiplica todo el paréntesis, también el ${f(n)}; sin eso sale x = ${fr(paren)}.` },
        { id: 'parte', texto: fr(parte), error: 'TAL-SUSTITUYE-PARTE', siFuera: `Bien reemplazar y. Pero y es ${despT} entera: con solo la parte de x sale x = ${fr(parte)}.` },
        { id: 'signo', texto: fr(signo), error: 'AL16', siFuera: `Bien la ecuación con x. Pero al pasar ${f(b * n)} al otro lado cambia de signo; sin cambiarlo sale x = ${fr(signo)}.` },
      ]),
      solucion: { texto: 'Se reemplaza y por su expresión entera, entre paréntesis, y se despeja x.', ecuacion: [`${mono(a, 'x')} + ${pn(b)}(${despT}) = ${f(c)}`, SEP, `${mono(k, 'x')} = ${f(c - b * n)}`, SEP, `x = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor de ', x, '.'] },
        { tipo: 'datos', texto: ['La primera ecuación ya tiene ', y, ' despejada: ', ...desp, '.'] },
        { tipo: 'regla', texto: 'Sustitución: lo que vale y se pone, entre paréntesis, en la otra ecuación. El número de afuera multiplica todo el paréntesis.' },
        { tipo: 'cuentas', texto: 'Se reemplaza y, se multiplica el paréntesis y se juntan las x.', ecuacion: [`${mono(a, 'x')} + ${pn(b)}(${despT}) = ${f(c)}`, SEP, `${mono(k, 'x')}${b * n < 0 ? ' − ' : ' + '}${f(Math.abs(b * n))} = ${f(c)}`, SEP, `x = ${f(p)}`] },
        { tipo: 'sentido', texto: `Con x = ${f(p)}, y = ${f(q)}; en la segunda: ${reemplazo([a, b], [p, q])} = ${f(c)}.` },
      ],
      respuesta: [x, ' = ', X(f(p))],
      _v: { tipo: 'sustituir', m, n, a, b, c },
    };
  }
  function casoMultiplicar(r) {
    const p = r.noCero(-5, 6), q = r.noCero(-5, 6), a1 = r.ent(2, 5), a2 = r.ent(2, 5), b1 = r.noCero(-4, 5), b2 = r.noCero(-4, 5);
    const D = a2 * b1 - a1 * b2;
    if (a1 === a2 || D === 0 || mcd(a1, a2) !== 1) return null;
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q;
    const izq = Q(c1 - c2, D), sig = Q(a2 * c1 + a1 * c2, D);
    if (!entero(izq) || !entero(sig)) return null;
    const A = [a1, b1], B = [a2, b2];
    return {
      pregunta: ['¿Cuánto vale ', y, ' en el sistema ', ...sis(A, c1, B, c2), '?'],
      datos: [DD.multiplicar, DD.sumar],
      opciones: distintas([
        { id: 'c', texto: f(q), correcta: true },
        { id: 'izq', texto: fr(izq), error: 'AL18', siFuera: `Bien multiplicar para igualar las x. Pero se multiplica la ecuación entera: si los totales quedan ${f(c1)} y ${f(c2)}, sale y = ${fr(izq)}.` },
        { id: 'signo', texto: fr(sig), error: 'TAL-SIGNO-RESTA', siFuera: `Bien multiplicar las dos ecuaciones enteras. Pero al restarlas también se resta el total: sumando los totales sale y = ${fr(sig)}.` },
        { id: 'otra', texto: f(p), error: 'TAL-OTRA-LETRA', siFuera: `Bien resolver: x vale ${f(p)}. Pero piden y.` },
      ]),
      solucion: { texto: `Se multiplica la primera por ${f(a2)} y la segunda por ${f(a1)}, enteras, y se restan: la x se va.`, ecuacion: [`${mono(D, 'y')} = ${f(a2 * c1 - a1 * c2)}`, SEP, `y = ${f(q)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden el valor de ', y, '.'] },
        { tipo: 'datos', texto: `Con x van ${f(a1)} y ${f(a2)}: no son iguales, hay que igualarlos.` },
        { tipo: 'regla', texto: 'Reducción: se multiplica cada ecuación entera, total incluido, para que x lleve el mismo número en las dos, y se restan.' },
        { tipo: 'cuentas', texto: `La primera por ${f(a2)} y la segunda por ${f(a1)}: las dos llevan ${f(a1 * a2)}x.`, ecuacion: [...ec([a1 * a2, a2 * b1], a2 * c1), SEP, ...ec([a1 * a2, a1 * b2], a1 * c2)] },
        { tipo: 'cuentas', texto: 'Se restan, lado con lado, y se despeja y.', ecuacion: [`${mono(D, 'y')} = ${f(a2 * c1 - a1 * c2)}`, SEP, `y = ${f(q)}`] },
      ],
      respuesta: [y, ' = ', Y(f(q))],
      _v: { tipo: 'multiplicar', E: [[a1, b1, c1], [a2, b2, c2]], pide: 'y' },
    };
  }
  const EVENTOS = [
    { que: 'En una función de títeres', A: 'de adulto', B: 'de niño' },
    { que: 'En un partido del campeonato escolar', A: 'de tribuna', B: 'de general' },
    { que: 'En una feria gastronómica', A: 'de adulto', B: 'de estudiante' },
  ];
  function casoPlanteo(r) {
    const E = r.uno(EVENTOS), P2 = r.ent(3, 8), P1 = P2 + r.ent(2, 7), xa = r.ent(20, 90), ya = r.ent(10, 80);
    if (xa === ya || xa <= ya) return null;
    const N = xa + ya, R = P1 * xa + P2 * ya, d = xa - ya;
    return {
      pregunta: [`${E.que} se vendieron ${N} entradas: unas ${E.A} a S/ ${P1} y otras ${E.B} a S/ ${P2}, y se juntaron S/ ${R}. ¿Cuántas entradas ${E.A} más que ${E.B} se vendieron?`],
      datos: ['Cada dato del enunciado se escribe como una ecuación', DD.multiplicar, DD.sumar],
      opciones: distintas([
        { id: 'c', texto: f(d), correcta: true },
        { id: 'x', texto: f(xa), error: 'TAL-PIDE-OTRA', siFuera: `Bien resolver el sistema: se vendieron ${xa} ${E.A}. Pero piden cuántas más que ${E.B}: ${xa} − ${ya}.` },
        { id: 'y', texto: f(ya), error: 'TAL-PIDE-OTRA', siFuera: `Bien resolver el sistema: se vendieron ${ya} ${E.B}. Pero piden la diferencia: ${xa} − ${ya}.` },
        { id: 'n', texto: f(N), error: 'TAL-SUMA-DIFERENCIA', siFuera: `Bien plantear x + y = ${N}. Pero esa es la suma de las entradas; piden la diferencia.` },
      ]),
      solucion: { texto: `Con x entradas ${E.A} e y ${E.B}: x + y = ${N} y ${P1}x + ${P2}y = ${R}.`, ecuacion: [`${f(P1 - P2)}x = ${f(R - P2 * N)}`, SEP, `x = ${xa}`, SEP, `y = ${ya}`, SEP, `${xa} − ${ya} = ${d}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántas entradas ${E.A} más que ${E.B}: una resta.` },
        { tipo: 'datos', texto: [x, `: entradas ${E.A}; `, y, `: entradas ${E.B}. Se sabe cuántas hay y cuánto se juntó.`] },
        { tipo: 'regla', texto: 'Un dato, una ecuación. Para quitar y, se multiplica la de las entradas por el precio menor y se resta de la del dinero.' },
        { tipo: 'cuentas', texto: 'El sistema y la resta:', ecuacion: [...ec([1, 1], N), SEP, ...ec([P1, P2], R), SEP, `${f(P1 - P2)}x = ${f(R)} − ${P2}·${N} = ${f(R - P2 * N)}`] },
        { tipo: 'cuentas', texto: 'Se despeja x, después y, y se restan.', ecuacion: [`x = ${xa}`, SEP, `y = ${N} − ${xa} = ${ya}`, SEP, `${xa} − ${ya} = ${d}`] },
      ],
      respuesta: [f(d), ` entradas ${E.A} más`],
      _v: { tipo: 'planteo2', N, R, P1, P2 },
    };
  }
  const TIPOS2 = [casoReducir, casoSustituir, casoMultiplicar, casoPlanteo];

  // Ejemplos de la idea 2. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: D, A,
  // E, C, B.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Números opuestos',
      enunciado: ['Resuelve el sistema ', ...sis([1, 1], 9, [1, -1], 3), '.'], datos: [DD.sumar],
      solucion: [{ texto: 'Con y van 1 y −1: al sumar las ecuaciones, la y se va.', ecuacion: ['2x = 12', SEP, 'x = 6'] },
        { texto: 'En la primera:', ecuacion: ['6 + y = 9', SEP, 'y = 3'] }],
      respuesta: ['(', X('6'), '; ', Y('3'), ')'] },
    { nivel: 1, titulo: 'Números iguales',
      enunciado: ['¿Cuánto vale ', x, ' en el sistema ', ...sis([3, 2], 19, [1, 2], 9), '?'], datos: [DD.sumar],
      solucion: [{ texto: 'Con y va 2 en las dos: al restar, la y se va.', ecuacion: ['(3x + 2y) − (x + 2y) = 19 − 9', SEP, '2x = 10', SEP, 'x = 5'] }],
      respuesta: [x, ' = ', X('5')] },
    { nivel: 1, titulo: 'Una letra despejada',
      enunciado: ['¿Cuánto vale ', x, ' en el sistema ', y, ' = 2', x, '; ', ...ec([1, 1], 12), '?'], datos: [DD.sustituir],
      solucion: [{ texto: 'Se reemplaza y por 2x en la segunda.', ecuacion: ['x + 2x = 12', SEP, '3x = 12', SEP, 'x = 4'] }],
      respuesta: [x, ' = ', X('4')] },
    { nivel: 1, titulo: 'Las entradas del circo',
      enunciado: ['En otro circo, 2 entradas de adulto y 3 de niño cuestan S/ 31, y 4 de adulto con 3 de niño, S/ 41. ¿Cuánto cuesta la de adulto?'],
      datos: ['x: precio de la entrada de adulto; y: la de niño, en soles', DD.sumar],
      figura: OBJ('boletas', { negocio: 'Circo', boletas: [{ lineas: [{ n: 2, cosa: 'adulto', color: 'o' }, { n: 3, cosa: 'niño', color: 'i' }], total: 'S/ 31' }, { lineas: [{ n: 4, cosa: 'adulto', color: 'o' }, { n: 3, cosa: 'niño', color: 'i' }], total: 'S/ 41' }] }),
      solucion: [{ texto: 'Las dos boletas llevan 3 entradas de niño: al restarlas queda lo que cuestan 2 de adulto.', ecuacion: ['4x − 2x = 41 − 31', SEP, '2x = 10', SEP, 'x = 5'] }],
      respuesta: [X('S/ 5')] },
    { nivel: 1, titulo: 'Otra vez sustituir',
      enunciado: ['¿Cuánto vale ', y, ' en el sistema ', x, ' = ', y, ' + 3; ', ...ec([2, 1], 15), '?'], datos: [DD.sustituir, DD.distribuir],
      solucion: [{ texto: 'Se reemplaza x por (y + 3), entero, en la segunda.', ecuacion: ['2(y + 3) + y = 15', SEP, '3y + 6 = 15', SEP, 'y = 3'] }],
      respuesta: [y, ' = ', Y('3')] },
    { nivel: 2, titulo: 'Multiplicar una ecuación',
      enunciado: ['¿Cuánto vale ', x, ' en el sistema ', ...sis([3, 1], 11, [2, 3], 12), '?'], datos: [DD.multiplicar, DD.sumar],
      solucion: [{ texto: 'La primera por 3, entera: 9x + 3y = 33. Ahora y lleva 3 en las dos.', ecuacion: ['9x + 3y = 33', SEP, '2x + 3y = 12'] },
        { texto: 'Se restan:', ecuacion: ['7x = 21', SEP, 'x = 3'] }],
      respuesta: [x, ' = ', X('3')] },
    { nivel: 2, titulo: 'Multiplicar las dos',
      enunciado: ['Resuelve el sistema ', ...sis([2, 3], 1, [3, -2], 8), '.'], datos: [DD.multiplicar, DD.sumar],
      solucion: [{ texto: 'La primera por 2 y la segunda por 3: y lleva 6 y −6.', ecuacion: ['4x + 6y = 2', SEP, '9x − 6y = 24'] },
        { texto: 'Se suman y se vuelve a la primera.', ecuacion: ['13x = 26', SEP, 'x = 2', SEP, '2·2 + 3y = 1', SEP, 'y = −1'] }],
      respuesta: ['(', X('2'), '; ', Y('−1'), ')'] },
    { nivel: 2, titulo: 'Despejar primero',
      enunciado: ['¿Cuánto vale ', x, ' en el sistema ', ...sis([1, -2], 1, [3, 4], 23), '?'], datos: [DD.sustituir, DD.distribuir],
      solucion: [{ texto: 'De la primera, x = 2y + 1. Se reemplaza, entre paréntesis, en la segunda.', ecuacion: ['3(2y + 1) + 4y = 23', SEP, '10y + 3 = 23', SEP, 'y = 2'] },
        { texto: 'Con y = 2:', ecuacion: ['x = 2·2 + 1 = 5'] }],
      respuesta: [x, ' = ', X('5')] },
    { nivel: 2, titulo: 'Dos números',
      enunciado: ['Dos números suman 31 y su diferencia es 7. ¿Cuál es el mayor?'], datos: ['Cada dato del enunciado se escribe como una ecuación', DD.sumar],
      solucion: [{ texto: 'Con x el mayor e y el menor, se suman las dos ecuaciones:', ecuacion: ['x + y = 31', SEP, 'x − y = 7', SEP, '2x = 38', SEP, 'x = 19'] },
        { texto: 'El menor es 12, y la diferencia se cumple:', ecuacion: ['31 − 19 = 12', SEP, '19 − 12 = 7'] }],
      respuesta: [X('19')] },
    { nivel: 2, titulo: 'Con fracciones',
      enunciado: ['¿Cuánto vale ', y, ' en el sistema ', x, '/2 + ', y, ' = 7; ', ...ec([1, -1], 2), '?'], datos: [DD.multiplicar, DD.sumar],
      solucion: [{ texto: 'La primera por 2, entera, quita la fracción.', ecuacion: ['x + 2y = 14'] },
        { texto: 'Se resta la segunda:', ecuacion: ['(x + 2y) − (x − y) = 14 − 2', SEP, '3y = 12', SEP, 'y = 4'] }],
      respuesta: [y, ' = ', Y('4')] },
    { nivel: 3, titulo: 'Combos de la feria',
      enunciado: ['En una feria se vendieron 120 combos, unos a S/ 8 y otros a S/ 5, y se juntaron S/ 810. ¿Cuántos combos de S/ 8 más que de S/ 5 se vendieron?'],
      alternativas: ['50', '120', '60', '20', '70'],
      datos: ['Cada dato del enunciado se escribe como una ecuación', DD.multiplicar, DD.sumar],
      solucion: [
        { texto: 'Con x los combos de S/ 8 e y los de S/ 5:', ecuacion: ['x + y = 120', SEP, '8x + 5y = 810'] },
        { texto: 'La primera por 5, entera, y se resta de la segunda:', ecuacion: ['3x = 810 − 600', SEP, 'x = 70', SEP, 'y = 120 − 70 = 50', SEP, '70 − 50 = 20'] },
        { texto: ['La ', letra('A'), ' da los combos de S/ 5, y la ', letra('E'), ', los de S/ 8. La ', letra('B'), ' es la suma de los combos, y la ', letra('C'), ' supone dos mitades iguales: 120 ÷ 2.'] },
      ],
      respuesta: [letra('D'), ', ', '20'] },
    { nivel: 3, titulo: 'El paréntesis entero',
      enunciado: ['¿Cuánto vale ', x, ' + ', y, ' en el sistema ', y, ' = 3', x, ' − 4; 5', x, ' − 2', y, ' = 3?'],
      alternativas: ['16', '−32', '5', '−6', '11'],
      datos: [DD.sustituir, DD.distribuir],
      solucion: [
        { texto: 'Se reemplaza y por (3x − 4), entero:', ecuacion: ['5x − 2(3x − 4) = 3', SEP, '5x − 6x + 8 = 3', SEP, 'x = 5'] },
        { texto: 'Entonces y vale 11, y la suma:', ecuacion: ['y = 3·5 − 4 = 11', SEP, '5 + 11 = 16'] },
        { texto: ['La ', letra('B'), ' no multiplica el 4: 5x − 6x − 4 = 3 da x = −7, y = −25 y la suma −32. La ', letra('C'), ' da solo x, y la ', letra('E'), ', solo y.'] },
        { texto: ['La ', letra('D'), ' resta: 5 − 11 = −6.'] },
      ],
      respuesta: [letra('A'), ', ', '16'] },
    { nivel: 3, titulo: 'El producto de la solución',
      enunciado: ['Si (a; b) es la solución del sistema ', ...sis([3, 2], 12, [5, -2], 4), ', ¿cuánto vale a·b?'],
      alternativas: ['5', '45/8', '2', '3', '6'],
      datos: [DD.sumar, 'a y b son los valores de x y de y en la solución'],
      solucion: [
        { texto: 'Con y van 2 y −2: se suman las ecuaciones.', ecuacion: ['8x = 16', SEP, 'x = 2', SEP, '3·2 + 2y = 12', SEP, 'y = 3'] },
        { texto: 'El producto:', ecuacion: ['2·3 = 6'] },
        { texto: ['La ', letra('A'), ' suma: 2 + 3. La ', letra('C'), ' da solo a, y la ', letra('D'), ', solo b.'] },
        { texto: ['La ', letra('B'), ' no suma los totales: 8x = 12 da x = 3/2, y = 15/4 y el producto 45/8.'] },
      ],
      respuesta: [letra('E'), ', ', '6'] },
    { nivel: 3, titulo: 'Polos y gorras',
      enunciado: ['Un polo cuesta S/ 10 más que una gorra, y 2 polos y 3 gorras cuestan S/ 95. ¿Cuánto cuesta un polo?'],
      alternativas: ['15', '27', '25', '13', '33'],
      datos: ['Cada dato del enunciado se escribe como una ecuación', DD.sustituir, DD.distribuir],
      solucion: [
        { texto: 'Con x el polo e y la gorra, se reemplaza x = y + 10, entero, en 2x + 3y = 95:', ecuacion: ['2(y + 10) + 3y = 95', SEP, '2y + 20 + 3y = 95', SEP, '5y + 20 = 95', SEP, '5y = 75', SEP, 'y = 15', SEP, 'x = 25'] },
        { texto: ['La ', letra('A'), ' da la gorra. La ', letra('B'), ' no multiplica el 10 por 2: así la gorra sale a 17 y el polo a 27.'] },
        { texto: ['La ', letra('D'), ' pone la gorra como la cara: 2x + 3(x + 10) = 95 da x = 13. La ', letra('E'), ' pasa el 20 sumando: así la gorra sale a 23 y el polo a 33.'] },
      ],
      respuesta: [letra('C'), ', ', X('S/ 25')] },
    { nivel: 3, titulo: 'Multiplicar las dos ecuaciones',
      enunciado: ['¿Cuánto vale ', x, ' − ', y, ' en el sistema ', ...sis([4, 3], 25, [3, 5], 27), '?'],
      alternativas: ['−1', '1', '7', '4', '3'],
      datos: [DD.multiplicar, DD.sumar],
      solucion: [
        { texto: 'La primera por 3 y la segunda por 4, enteras: x lleva 12 en las dos. Se restan:', ecuacion: ['12x + 9y = 75', SEP, '12x + 20y = 108', SEP, '11y = 33', SEP, 'y = 3'] },
        { texto: 'En la primera:', ecuacion: ['4x + 9 = 25', SEP, 'x = 4', SEP, '4 − 3 = 1'] },
        { texto: ['La ', letra('A'), ' resta al revés: 3 − 4. La ', letra('C'), ' suma: 4 + 3. La ', letra('D'), ' da solo x, y la ', letra('E'), ', solo y.'] },
      ],
      respuesta: [letra('B'), ', ', '1'] },
  ];

  // «En el mundo» de la idea 2. Buscado en la web el 3 dic: la densitometría (DXA) usa dos energías de rayos X porque un
  // solo haz no separa hueso y tejido blando; cada energía da una ecuación y una combinación de las dos lecturas cancela el
  // tejido blando (Wikipedia, «Dual-energy X-ray absorptiometry»; S. A. Jebb 1997, British Journal of Nutrition 77:151-163;
  // la auditoría del 3 dic corrigió el autor, que decía «Ebbs»). Los números de la pregunta son de juguete y el texto lo
  // dice. Cuenta (con enteros, como en la reducción de la idea): 2·3 − 3·2 = 0 de tejido; 2·2 − 3·1 = 1 de hueso.
  const MUNDO_2 = {
    hecho: 'La densitometría combina dos rayos X para ver el hueso',
    parrafos: [
      'Para saber si los huesos se están debilitando, el médico pide una densitometría. Un solo haz de rayos X no basta: lo que el haz pierde al cruzar el cuerpo depende a la vez del hueso y del tejido blando que lo rodea.',
      'Por eso el aparato usa dos haces de energías distintas, y cada uno da una ecuación con esas dos cantidades. Combina las dos lecturas de modo que el tejido blando se cancele y quede solo el hueso: es la reducción, hecha por una máquina.',
    ],
    pregunta: {
      texto: 'Con números de juguete: la lectura baja cuenta 3 partes de tejido blando y 2 de hueso, y la alta, 2 de tejido blando y 1 de hueso. ¿Qué combinación deja solo hueso?',
      opciones: [
        { id: 'c', texto: 'Dos veces la baja menos tres veces la alta', correcta: true },
        { id: 'resta', texto: 'La baja menos la alta, tal cual', error: 'TAL-RESTA-SIEMPRE', siFuera: 'Bien restar para cancelar. Pero el tejido blando lleva 3 y 2: restar tal cual deja 1 parte de tejido blando y 1 de hueso.' },
        { id: 'suma', texto: 'La baja más la alta', error: 'TAL-SUMA-SIEMPRE', siFuera: 'Bien juntar las dos lecturas. Pero sumando, el tejido blando crece: quedan 5 partes de tejido blando y 3 de hueso.' },
      ],
      porque: 'Para cancelar el tejido blando, sus números tienen que quedar iguales: dos veces la baja lleva 6 partes, y tres veces la alta, también 6. Al restar queda solo hueso: 2·2 − 3·1 = 1 parte.',
    },
    fuente: 'S. A. Jebb, «Measurement of soft tissue composition by dual energy X-ray absorptiometry», Br. J. Nutr. 77:151-163 (1997).',
    voz: 'Esto pasa de verdad: se combina para cancelar.',
  };

  // El juego: las dos filas del circo, cada una por un número, y su resta.
  const juego2 = v => {
    const A = [2 * v.m1, 3 * v.m1, 31 * v.m1], B = [3 * v.m2, v.m2, 29 * v.m2], R = A.map((w, i) => w - B[i]);
    return TABLA([filaT(A.slice(0, 2), A[2]), filaT(B.slice(0, 2), B[2]), filaT(R.slice(0, 2), R[2])],
      { extra: { rotulosFila: [`${v.m1} × fila 1`, `${v.m2} × fila 2`, 'resta'], separador: { fila: 2 }, alt: `${v.m1} veces la fila 1 menos ${v.m2} veces la fila 2: queda ${f(R[0])}x + ${f(R[1])}y = ${f(R[2])}` } }).datos;
  };
  const reduccion = {
    id: 'reduccion',
    titulo: 'Sustitución y reducción',
    pregunta: '¿Cómo se quita una incógnita sin cambiar las soluciones?',
    temas: ['Sistemas lineales 2x2 e interpretación gráfica'],
    pieza: 'alg-tabla',
    aprendizaje: 'Se quita una incógnita multiplicando ecuaciones enteras y sumándolas o restándolas, o despejando y reemplazando la expresión entera.',
    actividad: 'Multiplicar las filas de dos boletas del circo hasta que la x desaparezca.',
    // Lee: el circo, qué es eliminar y las filas; no dice qué hacer con números opuestos (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La boletería del circo', texto: 'Llegó un circo a Puno. Una familia pagó S/ 31 por 2 entradas de adulto y 3 de niño, y otra pagó S/ 29 por 3 de adulto y 1 de niño.',
          pieza: 'alg-sistema', dibujo: OBJ('boletas', { negocio: 'Circo', boletas: [{ lineas: [{ n: 2, cosa: 'adulto', color: 'o' }, { n: 3, cosa: 'niño', color: 'i' }], total: 'S/ 31' }, { lineas: [{ n: 3, cosa: 'adulto', color: 'o' }, { n: 1, cosa: 'niño', color: 'i' }], total: 'S/ 29' }] }) },
        { titulo: 'Quitar una incógnita', texto: ['Con ', x, ' el precio de adulto e ', y, ' el de niño, las boletas son dos ecuaciones. Si se logra una ecuación con una sola letra, ya se sabe resolver.'],
          ecuacion: sis(...F1, ...F2) },
        { titulo: 'Cada ecuación, una fila', texto: 'En el juego cada ecuación es una fila: el número que va con x, el que va con y y el total. Multiplicar una fila es comprar esas entradas varias veces: todo se multiplica.' },
        { titulo: 'Qué mirar al jugar', texto: 'Elige por cuánto se multiplica cada fila. La última fila es la primera menos la segunda: mira qué número queda con la x.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Las dos familias del circo en filas. Multiplica cada fila y mira la resta de abajo.',
      mision: {
        texto: 'Elige los multiplicadores para que la x desaparezca al restar.',
        logrado: v => 2 * v.m1 === 3 * v.m2,
        bien: 'Listo: las dos filas llevan 6x, y la resta deja 7y = 35.',
      },
      voz: 'Busca que las x queden iguales.',
      leyenda: [{ s: x, t: 'el precio de la entrada de adulto' }, { s: y, t: 'el precio de la entrada de niño' }, { s: 'total', t: 'lo que pagó la familia, en soles' }],
      controles: [
        { id: 'm1', etiqueta: 'fila 1 por', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
        { id: 'm2', etiqueta: 'fila 2 por', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego2(v), estado: {} }),
      lectura: v => { const R = [2 * v.m1 - 3 * v.m2, 3 * v.m1 - v.m2, 31 * v.m1 - 29 * v.m2]; return ['Queda ', ...ec(R.slice(0, 2), R[2])]; },
      minimo: 3,
    },
    predice: {
      // La fila 2 ya no es una boleta (lleva −3y): se dice que es otro sistema (lector en frío, 3 dic).
      pregunta: ['Otro sistema, ya sin boletas: la fila 1 sigue igual y la fila 2 cambia. Las filas son ', ...sis(...F1, ...F3), '. ¿Qué se hace con las dos ecuaciones para que la ', y, ' desaparezca?'],
      datos: ['Sumar o restar dos ecuaciones es sumar o restar sus lados: el izquierdo con el izquierdo y el derecho con el derecho'],
      voz: 'Mira los signos de los números de y.',
      opciones: [
        { id: 'c', texto: 'Sumarlas', correcta: true },
        { id: 'restar', texto: 'Restarlas', error: 'TAL-RESTA-SIEMPRE', siFuera: 'Bien juntar las dos filas. Pero restando, 3y − (−3y) da 6y: la y no se va.' },
        { id: 'nose', texto: 'Nada: 3 y −3 no son iguales', error: 'TAL-IGUALES', siFuera: 'Bien ver que no son iguales. Pero no hace falta: 3y y −3y juntas dan 0.' },
        { id: 'izq', texto: 'Cambiar el signo solo a 4x − 3y y restar', error: 'AL18', siFuera: 'Bien pensar en cambiar signos. Pero el total también cambia: con 17 sin cambiar, la cuenta queda mal.' },
      ],
      dibujo: TABLA([filaT(...F1), filaT(...F3)], { extra: { rotulosFila: ['fila 1', 'fila 2'], alt: 'Dos filas: 2, 3 y 31; 4, −3 y 17' } }),
      revelar: TABLA([filaT(...F1), filaT(...F3), filaT([6, 0], 48)], { extra: { rotulosFila: ['fila 1', 'fila 2', 'suma'], separador: { fila: 2 }, alt: 'La suma de las dos filas: 6, 0 y 48; la y desaparece' } }),
      coincide: 'Coincide: al sumar, 3y y −3y se cancelan y queda 6x = 48.',
      noCoincide: 'Revisemos: 3y y −3y son opuestos y al sumarlos dan 0. La suma de las filas deja 6x = 48.',
    },
    mira: {
      haz: ['Halla la entrada de niño', 'Despeja la y', 'Reemplaza en la otra boleta', 'Comprueba en las dos boletas'],
      pieza: 'alg-tabla',
      datos: TABLA([filaT(...F1), filaT(...F3), filaT([6, 0], 48, 1)], { extra: { rotulosFila: ['fila 1', 'fila 2', 'suma'], separador: { fila: 2 }, alt: 'Las filas 2x + 3y = 31 y 4x − 3y = 17, y su suma 6x = 48' } }).datos,
      voz: 'Juntemos las filas y miremos la y.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con y van 3 y −3: al sumar las filas, lado con lado, la y se va.', ecuacion: ['(2x + 3y) + (4x − 3y) = 31 + 17', SEP, '6x = 48'] },
        { estado: { corte: 1 }, texto: 'La entrada de adulto cuesta S/ 8. En la primera fila sale la de niño.', ecuacion: ['x = 8', SEP, '2·8 + 3y = 31', SEP, 'y = 5'] },
        { estado: { corte: 1 }, texto: 'Otro camino, la sustitución: de la boleta 3x + y = 29 se despeja y, y se reemplaza entera en la otra.', ecuacion: ['y = 29 − 3x', SEP, '2x + 3(29 − 3x) = 31'] },
        { estado: { corte: 1 }, texto: 'El 3 multiplica todo el paréntesis. Sale otra vez x = 8.', ecuacion: ['2x + 87 − 9x = 31', SEP, '−7x = −56', SEP, 'x = 8'] },
        { estado: { corte: 1, final: true }, texto: 'Se comprueba el par (8; 5) en las dos boletas del circo.', ecuacion: ['2·8 + 3·5 = 31', SEP, '3·8 + 5 = 29'] },
      ],
    },
    regla: {
      texto: 'Para resolver un sistema se quita una incógnita. Por reducción, cada ecuación se multiplica entera, total incluido, hasta que una letra lleve el mismo número en las dos (y se restan) o números opuestos (y se suman). Por sustitución, se despeja una letra y su expresión entera se reemplaza, entre paréntesis, en la otra. Después se halla la otra letra.',
      ecuacion: [...ec([6, 9], 93), SEP, ...ec([6, 2], 58), SEP, '7', y, ' = 35'],
      condicion: 'el número por el que se multiplica una ecuación no es 0.',
      voz: 'Entera: la ecuación se multiplica entera.',
      dibujo: { pieza: 'alg-tabla', datos: TABLA([filaT([6, 9], 93), filaT([6, 2], 58), filaT([0, 7], 35)], { extra: { rotulosFila: ['3 × fila 1', '2 × fila 2', 'resta'], separador: { fila: 2 }, alt: '3 veces la fila 1 es 6x + 9y = 93, 2 veces la fila 2 es 6x + 2y = 58; la resta deja 7y = 35' } }).datos, estado: {} },
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'alg-tabla', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'alg-tabla', voz: 'Quita una letra: suma, resta o reemplaza, con ecuaciones enteras.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: regla de Cramer (la pizarra de un puesto de frutas) ----------
  // Objeto: la pizarra con dos pedidos (Lee). Cambia: los kilos del pedido B. · Permanece: el pedido A y los dos totales.
  // · Progresa: Δ y los precios que salen. · Se reserva: duplicar los totales (la predicción: los dos precios se
  // duplican). · Debe verse: Δ solo usa los números de x e y; los totales entran en Δx y Δy.
  // Errores: TAL-SUMA-ASPA (suma los productos del aspa) · TAL-ASPA-AL-REVES (resta los productos en el otro orden) ·
  // TAL-ASPA-FILAS (multiplica por filas, no en aspa) · TAL-COLUMNA (pone los totales en la columna de la otra letra) ·
  // TAL-NO-DIVIDE (se queda en Δx o Δy) · TAL-SOLO-DELTA, TAL-UNA-COLUMNA, TAL-INVERSO (Predice) · TAL-PIDE-OTRA. Hipótesis.
  const det = (a1, b1, a2, b2) => a1 * b2 - a2 * b1;
  function cramerDe(a1, b1, c1, a2, b2, c2) { return { D: det(a1, b1, a2, b2), Dx: det(c1, b1, c2, b2), Dy: det(a1, c1, a2, c2) }; }
  const aspa = (a1, b1, a2, b2) => `${pn(a1)}·${pn(b2)} − ${pn(a2)}·${pn(b1)}`;
  function casoDelta(r) {
    const a1 = r.noCero(-4, 6), b1 = r.noCero(-4, 6), a2 = r.noCero(-4, 6), b2 = r.noCero(-4, 6), p = r.noCero(-4, 5), q = r.noCero(-4, 5);
    const D = det(a1, b1, a2, b2);
    if (D === 0) return null;
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, suma = a1 * b2 + a2 * b1, filas = a1 * b1 - a2 * b2;
    return {
      pregunta: ['¿Cuánto vale el determinante Δ del sistema ', ...sis([a1, b1], c1, [a2, b2], c2), '?'],
      datos: [DD.forma, DD.delta],
      opciones: distintas([
        { id: 'c', texto: f(D), correcta: true },
        { id: 'suma', texto: f(suma), error: 'TAL-SUMA-ASPA', siFuera: `Bien multiplicar en aspa: ${f(a1 * b2)} y ${f(a2 * b1)}. Pero los dos productos se restan; sumados dan ${f(suma)}.` },
        { id: 'reves', texto: f(-D), error: 'TAL-ASPA-AL-REVES', siFuera: `Bien el aspa. Pero primero va a₁b₂ = ${f(a1 * b2)} y se le resta a₂b₁ = ${f(a2 * b1)}; al revés sale ${f(-D)}.` },
        { id: 'filas', texto: f(filas), error: 'TAL-ASPA-FILAS', siFuera: `Bien restar dos productos. Pero son en aspa, no por filas: ${pn(a1)}·${pn(b1)} − ${pn(a2)}·${pn(b2)} da ${f(filas)}.` },
      ]),
      solucion: { texto: 'Δ es el aspa de los números de x e y, sin los totales.', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el determinante del sistema: un número que sale de los números de x e y.' },
        { tipo: 'datos', texto: `a₁ = ${f(a1)} y b₁ = ${f(b1)} en la primera; a₂ = ${f(a2)} y b₂ = ${f(b2)} en la segunda. Los totales no entran.` },
        { tipo: 'regla', texto: 'Δ = a₁b₂ − a₂b₁: el producto de la diagonal que baja menos el de la que sube.' },
        { tipo: 'cuentas', texto: 'Se multiplica en aspa y se resta.', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`] },
        { tipo: 'sentido', texto: `Como Δ = ${f(D)} no es 0, el sistema tiene una sola solución.` },
      ],
      respuesta: [`Δ = ${f(D)}`],
      _v: { tipo: 'delta', E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  function casoCramerX(r) {
    const a1 = r.noCero(-4, 6), b1 = r.noCero(-4, 6), a2 = r.noCero(-4, 6), b2 = r.noCero(-4, 6), p = r.noCero(-5, 6), q = r.noCero(-5, 6);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, { D, Dx, Dy } = cramerDe(a1, b1, c1, a2, b2, c2);
    if (D === 0 || Math.abs(D) === 1) return null;
    return {
      pregunta: ['Con la regla de Cramer, ¿cuánto vale ', x, ' en el sistema ', ...sis([a1, b1], c1, [a2, b2], c2), '?'],
      datos: [DD.forma, DD.delta, DD.cramer],
      opciones: distintas([
        { id: 'c', texto: f(p), correcta: true },
        { id: 'reves', texto: f(-p), error: 'TAL-ASPA-AL-REVES', siFuera: `Bien Δ = ${f(D)}. Pero Δx = c₁b₂ − c₂b₁ = ${f(Dx)}; al revés da ${f(-Dx)}, y x saldría ${f(-p)}.` },
        { id: 'col', texto: f(q), error: 'TAL-COLUMNA', siFuera: `Bien dividir entre Δ = ${f(D)}. Pero los totales van en la columna de x; en la de y dan Δy = ${f(Dy)}, que es y = ${f(q)}.` },
        { id: 'nodiv', texto: f(Dx), error: 'TAL-NO-DIVIDE', siFuera: `Bien Δx = ${f(Dx)}. Pero x es Δx entre Δ: falta dividir entre ${f(D)}.` },
      ]),
      solucion: { texto: 'x es Δx entre Δ; Δx se arma con los totales en la columna de x.', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`, SEP, `Δx = ${aspa(c1, b1, c2, b2)} = ${f(Dx)}`, SEP, `x = ${f(Dx)}/${pn(D)} = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', x, ', con la regla de Cramer.'] },
        { tipo: 'datos', texto: `Números de x: ${f(a1)} y ${f(a2)}; de y: ${f(b1)} y ${f(b2)}; totales: ${f(c1)} y ${f(c2)}.` },
        { tipo: 'regla', texto: 'Si Δ no es 0, x = Δx/Δ. Δx es el aspa con los totales en lugar de los números de x.' },
        { tipo: 'cuentas', texto: 'Primero Δ y después Δx.', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`, SEP, `Δx = ${aspa(c1, b1, c2, b2)} = ${f(Dx)}`] },
        { tipo: 'cuentas', texto: 'Se divide.', ecuacion: [`x = ${f(Dx)}/${pn(D)} = ${f(p)}`] },
      ],
      respuesta: [x, ' = ', X(f(p))],
      _v: { tipo: 'cramerX', E: [[a1, b1, c1], [a2, b2, c2]], pide: 'x' },
    };
  }
  function casoCramerY(r) {
    const a1 = r.ent(1, 5), b1 = r.ent(1, 5), a2 = r.ent(1, 5), b2 = r.ent(1, 5), p = r.ent(3, 9), q = r.ent(2, 9);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, { D, Dy } = cramerDe(a1, b1, c1, a2, b2, c2);
    if (D === 0 || p === q) return null;
    const sumaAspa = Q(Dy, a1 * b2 + a2 * b1);
    if (!entero(sumaAspa)) return null;
    return {
      pregunta: [`En la pizarra de un puesto: ${a1} kg de mango y ${b1} kg de papaya, S/ ${c1}; ${a2} kg de mango y ${b2} kg de papaya, S/ ${c2}. Con la regla de Cramer, ¿cuánto cuesta el kilo de papaya?`],
      datos: ['x: precio del kilo de mango; y: el de papaya, en soles', DD.delta, DD.cramer],
      opciones: distintas([
        { id: 'c', texto: `S/ ${f(q)}`, correcta: true },
        { id: 'col', texto: `S/ ${f(p)}`, error: 'TAL-COLUMNA', siFuera: `Bien Δ = ${f(D)}. Pero con los totales en la columna del mango sale el mango, S/ ${f(p)}; la papaya pide Δy.` },
        { id: 'nodiv', texto: `S/ ${f(Dy)}`, error: 'TAL-NO-DIVIDE', siFuera: `Bien Δy = ${f(Dy)}. Pero el precio es Δy entre Δ = ${f(D)}.` },
        { id: 'suma', texto: `S/ ${fr(sumaAspa)}`, error: 'TAL-SUMA-ASPA', siFuera: `Bien Δy = ${f(Dy)}. Pero en Δ los productos del aspa se restan; sumados dan ${f(a1 * b2 + a2 * b1)}, y la papaya saldría S/ ${fr(sumaAspa)}.` },
      ]),
      solucion: { texto: 'y es Δy entre Δ; Δy lleva los totales en la columna de la papaya.', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`, SEP, `Δy = ${aspa(a1, c1, a2, c2)} = ${f(Dy)}`, SEP, `y = ${f(Dy)}/${pn(D)} = ${f(q)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el precio del kilo de papaya: y.' },
        { tipo: 'datos', texto: ['El sistema es ', ...sis([a1, b1], c1, [a2, b2], c2), '.'] },
        { tipo: 'regla', texto: 'Regla de Cramer: y = Δy/Δ. Δy es el aspa con los totales en lugar de los números de y.' },
        { tipo: 'cuentas', texto: 'Δ y Δy:', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`, SEP, `Δy = ${aspa(a1, c1, a2, c2)} = ${f(Dy)}`] },
        { tipo: 'cuentas', texto: 'Se divide.', ecuacion: [`y = ${f(Dy)}/${pn(D)} = ${f(q)}`] },
      ],
      respuesta: [Y(`S/ ${f(q)}`)],
      _v: { tipo: 'cramerY', E: [[a1, b1, c1], [a2, b2, c2]], pide: 'y' },
    };
  }
  function casoCombinacion(r) {
    const a1 = r.noCero(-5, 7), b1 = r.noCero(-5, 7), a2 = r.noCero(-5, 7), b2 = r.noCero(-5, 7), p = r.noCero(-6, 8), q = r.noCero(-6, 8);
    const c1 = a1 * p + b1 * q, c2 = a2 * p + b2 * q, { D, Dx, Dy } = cramerDe(a1, b1, c1, a2, b2, c2);
    if (D === 0 || Math.abs(D) === 1 || p + q === 0 || p === q) return null;
    const S = p + q;
    return {
      pregunta: ['Si (', x, '; ', y, ') es la solución del sistema ', ...sis([a1, b1], c1, [a2, b2], c2), ', ¿cuánto vale ', x, ' + ', y, '?'],
      datos: [DD.forma, DD.delta, DD.cramer],
      opciones: distintas([
        { id: 'c', texto: f(S), correcta: true },
        { id: 'resta', texto: f(p - q), error: 'TAL-PIDE-OTRA', siFuera: `Bien x = ${f(p)} e y = ${f(q)}. Pero piden la suma; restar da ${f(p - q)}.` },
        { id: 'nodiv', texto: f(Dx + Dy), error: 'TAL-NO-DIVIDE', siFuera: `Bien Δx = ${f(Dx)} y Δy = ${f(Dy)}. Pero cada uno se divide entre Δ = ${f(D)}; su suma sin dividir es ${f(Dx + Dy)}.` },
        { id: 'reves', texto: f(-S), error: 'TAL-ASPA-AL-REVES', siFuera: `Bien Δx y Δy. Pero Δ = a₁b₂ − a₂b₁ = ${f(D)}; al revés da ${f(-D)}, y la suma saldría ${f(-S)}.` },
      ]),
      solucion: { texto: 'Con Cramer: x = Δx/Δ e y = Δy/Δ, y se suman.', ecuacion: [`Δ = ${f(D)}`, SEP, `x = ${f(Dx)}/${pn(D)} = ${f(p)}`, SEP, `y = ${f(Dy)}/${pn(D)} = ${f(q)}`, SEP, `${f(p)} + ${pn(q)} = ${f(S)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden la suma de ', x, ' e ', y, ' en la solución.'] },
        { tipo: 'datos', texto: `Números de x: ${f(a1)} y ${f(a2)}; de y: ${f(b1)} y ${f(b2)}; totales: ${f(c1)} y ${f(c2)}.` },
        { tipo: 'regla', texto: 'Regla de Cramer: con Δ distinto de 0, x = Δx/Δ e y = Δy/Δ.' },
        { tipo: 'cuentas', texto: 'Los tres determinantes:', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`, SEP, `Δx = ${aspa(c1, b1, c2, b2)} = ${f(Dx)}`, SEP, `Δy = ${aspa(a1, c1, a2, c2)} = ${f(Dy)}`] },
        { tipo: 'cuentas', texto: 'Se divide y se suma.', ecuacion: [`x = ${f(p)}`, SEP, `y = ${f(q)}`, SEP, `${f(p)} + ${pn(q)} = ${f(S)}`] },
      ],
      respuesta: [f(S)],
      _v: { tipo: 'combinacion', E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  const TIPOS3 = [casoDelta, casoCramerX, casoCramerY, casoCombinacion];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: C, E,
  // A, B, D.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Un determinante',
      enunciado: ['¿Cuánto vale Δ en el sistema ', ...sis([2, 3], 8, [1, 4], 9), '?'], datos: [DD.forma, DD.delta],
      solucion: [{ texto: 'El aspa de los números de x e y:', ecuacion: ['Δ = 2·4 − 1·3 = 5'] }],
      respuesta: ['Δ = 5'] },
    { nivel: 1, titulo: 'Con un negativo',
      enunciado: ['¿Cuánto vale Δ en el sistema ', ...sis([3, -2], 1, [5, 4], 31), '?'], datos: [DD.forma, DD.delta],
      solucion: [{ texto: 'Se cuida el signo de b₁ = −2.', ecuacion: ['Δ = 3·4 − 5·(−2) = 12 + 10 = 22'] }],
      respuesta: ['Δ = 22'] },
    { nivel: 1, titulo: 'Armar Δx',
      enunciado: ['En el sistema ', ...sis([2, 1], 7, [1, 3], 11), ', ¿cuánto vale Δx?'], datos: [DD.forma, DD.cramer],
      solucion: [{ texto: 'Los totales van en la columna de x:', ecuacion: ['Δx = 7·3 − 11·1 = 10'] }],
      respuesta: ['Δx = 10'] },
    { nivel: 1, titulo: 'Dividir entre Δ',
      enunciado: ['En un sistema, Δ = 4, Δx = 12 y Δy = −8. ¿Cuál es su solución?'], datos: [DD.cramer],
      solucion: [{ texto: 'Cada uno entre Δ:', ecuacion: ['x = 12/4 = 3', SEP, 'y = −8/4 = −2'] }],
      respuesta: ['(', X('3'), '; ', Y('−2'), ')'] },
    { nivel: 1, titulo: 'Δ = 0',
      enunciado: ['¿Se puede usar la regla de Cramer en el sistema ', ...sis([2, 4], 6, [1, 2], 5), '?'], datos: [DD.delta, DD.cramer],
      solucion: [{ texto: 'Se calcula Δ:', ecuacion: ['Δ = 2·2 − 1·4 = 0'] }, { texto: 'Con Δ = 0 no se puede dividir: la regla no sirve.' }],
      respuesta: ['No: Δ = 0'] },
    { nivel: 2, titulo: 'Los precios de la pizarra',
      enunciado: ['En la pizarra: 3 kg de mango y 2 de papaya, S/ 23; 1 kg de mango y 4 de papaya, S/ 21. ¿Cuánto cuesta el kilo de papaya?'],
      datos: ['x: precio del kilo de mango; y: el de papaya, en soles', DD.delta, DD.cramer],
      figura: OBJ('pizarra', { titulo: 'Frutas', renglones: [{ t: 'Pedido A', sub: '3 kg mango, 2 kg papaya: S/ 23' }, { t: 'Pedido B', sub: '1 kg mango, 4 kg papaya: S/ 21' }] }),
      solucion: [{ texto: 'Δ con los kilos y Δy con los totales en la columna de la papaya:', ecuacion: ['Δ = 3·4 − 1·2 = 10', SEP, 'Δy = 3·21 − 1·23 = 40'] },
        { texto: 'Se divide:', ecuacion: ['y = 40/10 = 4'] }],
      respuesta: [Y('S/ 4')] },
    { nivel: 2, titulo: 'Cramer completo',
      enunciado: ['Resuelve con la regla de Cramer el sistema ', ...sis([5, 2], 1, [3, -1], 5), '.'], datos: [DD.forma, DD.delta, DD.cramer],
      solucion: [{ texto: 'Los tres determinantes:', ecuacion: ['Δ = 5·(−1) − 3·2 = −11', SEP, 'Δx = 1·(−1) − 5·2 = −11', SEP, 'Δy = 5·5 − 3·1 = 22'] },
        { texto: 'Se divide:', ecuacion: ['x = −11/(−11) = 1', SEP, 'y = 22/(−11) = −2'] }],
      respuesta: ['(', X('1'), '; ', Y('−2'), ')'] },
    { nivel: 2, titulo: 'Ordenar antes',
      enunciado: ['¿Cuánto vale Δ en el sistema 2', x, ' = 7 − ', y, '; 3', y, ' + ', x, ' = 11?'], datos: [DD.forma, DD.delta],
      solucion: [{ texto: 'Primero se ordena cada ecuación: x, luego y, y el total al otro lado.', ecuacion: ['2x + y = 7', SEP, 'x + 3y = 11'] },
        { texto: 'Ahora el aspa:', ecuacion: ['Δ = 2·3 − 1·1 = 5'] }],
      respuesta: ['Δ = 5'] },
    { nivel: 2, titulo: 'Un sistema con decimales',
      enunciado: ['Con la regla de Cramer, ¿cuánto vale ', x, ' en el sistema ', ...sis([4, 2], 5, [2, 3], 4.5), '?'], datos: [DD.forma, DD.delta, DD.cramer],
      solucion: [{ texto: 'Δ y Δx:', ecuacion: ['Δ = 4·3 − 2·2 = 8', SEP, 'Δx = 5·3 − 4,5·2 = 6'] },
        { texto: 'Se divide:', ecuacion: ['x = 6/8 = 0,75'] }],
      respuesta: [x, ' = ', X('0,75')] },
    { nivel: 2, titulo: 'Doble total, doble precio',
      enunciado: ['Si en el sistema ', ...sis([2, 1], 8, [1, 3], 9), ' los totales pasan a 16 y 18, ¿qué par es la nueva solución?'], datos: [DD.delta, DD.cramer],
      solucion: [{ texto: 'Δ no cambia: 2·3 − 1·1 = 5. Δx y Δy usan los totales, que se duplican.', ecuacion: ['Δx = 16·3 − 18·1 = 30', SEP, 'Δy = 2·18 − 1·16 = 20'] },
        { texto: 'Se divide entre 5:', ecuacion: ['x = 30/5 = 6', SEP, 'y = 20/5 = 4'] }],
      respuesta: ['(', X('6'), '; ', Y('4'), ')'] },
    { nivel: 3, titulo: 'Cuánto vale x − y',
      enunciado: ['Si (', x, '; ', y, ') es la solución del sistema ', ...sis([3, 5], 1, [2, 3], 0), ', ¿cuánto vale ', x, ' − ', y, '?'],
      alternativas: ['5', '2', '−5', '−3', '−1'],
      datos: [DD.forma, DD.delta, DD.cramer],
      solucion: [
        { texto: 'Los tres determinantes:', ecuacion: ['Δ = 3·3 − 2·5 = −1', SEP, 'Δx = 1·3 − 0·5 = 3', SEP, 'Δy = 3·0 − 2·1 = −2'] },
        { texto: 'Se divide y se resta:', ecuacion: ['x = 3/(−1) = −3', SEP, 'y = −2/(−1) = 2', SEP, '−3 − 2 = −5'] },
        { texto: ['La ', letra('A'), ' hace el aspa de Δ al revés, Δ = 1: x = 3, y = −2 y la resta da 5. La ', letra('B'), ' da solo y.'] },
        { texto: ['La ', letra('D'), ' da solo x, y la ', letra('E'), ' suma: −3 + 2 = −1.'] },
      ],
      respuesta: [letra('C'), ', ', '−5'] },
    { nivel: 3, titulo: 'Cuando Cramer no sirve',
      enunciado: ['¿Para qué valor de k no se puede usar la regla de Cramer en el sistema k', x, ' + 2', y, ' = 5; ', ...ec([3, 4], 1), '?'],
      alternativas: ['2/3', '−3/2', '6', '3', '3/2'],
      datos: [DD.forma, DD.delta, DD.cramer, 'k es un número'],
      solucion: [
        { texto: 'La regla no sirve si Δ = 0:', ecuacion: ['Δ = 4k − 3·2 = 4k − 6', SEP, '4k − 6 = 0', SEP, 'k = 6/4 = 3/2'] },
        { texto: ['La ', letra('A'), ' divide al revés: 4/6. La ', letra('B'), ' suma el aspa: 4k + 6 = 0.'] },
        { texto: ['La ', letra('C'), ' multiplica por filas: 2k − 3·4 = 0. La ', letra('D'), ' iguala k al 3 de la otra ecuación.'] },
      ],
      respuesta: [letra('E'), ', ', 'k = 3/2'] },
    { nivel: 3, titulo: 'Palta y tomate',
      enunciado: ['En la pizarra: 2 kg de palta y 3 kg de tomate, S/ 26; 5 kg de palta y 2 kg de tomate, S/ 43. ¿Cuánto cuestan juntos 1 kg de palta y 1 kg de tomate?'],
      alternativas: ['11', '−11', '7', '3', '4'],
      datos: ['x: precio del kilo de palta; y: el de tomate, en soles', DD.delta, DD.cramer],
      solucion: [
        { texto: 'Los tres determinantes:', ecuacion: ['Δ = 2·2 − 5·3 = −11', SEP, 'Δx = 26·2 − 43·3 = −77', SEP, 'Δy = 2·43 − 5·26 = −44'] },
        { texto: 'Se divide y se suma:', ecuacion: ['x = −77/(−11) = 7', SEP, 'y = −44/(−11) = 4', SEP, '7 + 4 = 11'] },
        { texto: ['La ', letra('B'), ' hace el aspa de Δ al revés, Δ = 11: precios −7 y −4. La ', letra('C'), ' da solo la palta, y la ', letra('E'), ', solo el tomate. La ', letra('D'), ' resta: 7 − 4.'] },
      ],
      respuesta: [letra('A'), ', ', 'S/ 11'] },
    { nivel: 3, titulo: 'Soluciones con fracción',
      enunciado: ['Si (', x, '; ', y, ') es la solución del sistema ', ...sis([2, 3], 4, [4, -3], -1), ', ¿cuánto vale ', x, ' + ', y, '?'],
      alternativas: ['−3/2', '3/2', '−1/2', '1', '−27'],
      datos: [DD.forma, DD.delta, DD.cramer],
      solucion: [
        { texto: 'Los tres determinantes:', ecuacion: ['Δ = 2·(−3) − 4·3 = −18', SEP, 'Δx = 4·(−3) − (−1)·3 = −9', SEP, 'Δy = 2·(−1) − 4·4 = −18'] },
        { texto: 'Se divide y se suma:', ecuacion: ['x = −9/(−18) = 1/2', SEP, 'y = −18/(−18) = 1', SEP, '1/2 + 1 = 3/2'] },
        { texto: ['La ', letra('A'), ' hace el aspa de Δ al revés: x = −1/2, y = −1. La ', letra('C'), ' resta: 1/2 − 1. La ', letra('D'), ' da solo y.'] },
        { texto: ['La ', letra('E'), ' no divide: Δx + Δy = −9 + (−18) = −27.'] },
      ],
      respuesta: [letra('B'), ', ', '3/2'] },
    { nivel: 3, titulo: 'Un número que no hace falta',
      enunciado: ['El sistema a', x, ' + 3', y, ' = 7; ', ...ec([2, 1], 3), ' tiene Δ = 5. ¿Cuánto vale ', x, '?'],
      alternativas: ['2/5', '−2', '11', '−2/5', '−5/2'],
      datos: [DD.forma, DD.cramer, 'a es un número que no se conoce'],
      solucion: [
        { texto: 'Δx no usa a: lleva los totales en la columna de x.', ecuacion: ['Δx = 7·1 − 3·3 = −2'] },
        { texto: 'Con Δ = 5:', ecuacion: ['x = −2/5'] },
        { texto: ['La ', letra('A'), ' hace el aspa de Δx al revés. La ', letra('B'), ' no divide. La ', letra('C'), ' da a, que sale de a − 6 = 5. La ', letra('E'), ' divide al revés: 5/(−2).'] },
      ],
      respuesta: [letra('D'), ', ', X('−2/5')] },
  ];

  // «En el mundo» de la idea 3. Buscado en la web el 3 dic: Gabriel Cramer publicó la regla en el apéndice de
  // Introduction à l'analyse des lignes courbes algébriques (Ginebra, 1750), al buscar la curva que pasa por puntos dados
  // (MacTutor, «Gabriel Cramer»). La recta por (1; 5) y (3; 9): m + n = 5, 3m + n = 9, Δ = −2, m = 2, n = 3. La pregunta:
  // con dos puntos de igual x, Δ = 0 y no hay recta y = mx + n.
  const MUNDO_3 = {
    hecho: 'Cramer publicó su regla para hallar curvas por puntos',
    parrafos: [
      'En 1750, el ginebrino Gabriel Cramer publicó un libro sobre curvas. Para que una curva pase por varios puntos dados, sus números salen de un sistema de ecuaciones, y en un apéndice dio cada incógnita como un cociente. No fue el primero en usar esa regla, pero hoy lleva su nombre.',
      ['Con una recta y = mx + n pasa lo mismo que con una curva. Si debe pasar por (1; 5) y por (3; 9), cada punto da una ecuación con m y n:',
        { linea: ['m + n = 5   ;   3m + n = 9'] },
        'El determinante de ese sistema es 1·1 − 3·1 = −2, que no es 0: hay una sola recta, y = 2x + 3.'],
    ],
    pregunta: {
      texto: '¿Para cuál de estos pares de puntos no hay ninguna recta y = mx + n que pase por los dos?',
      opciones: [
        { id: 'c', texto: '(2; 1) y (2; 7)', correcta: true },
        { id: 'diagonal', texto: '(0; 0) y (4; 4)', error: 'TAL-DELTA-CERO', siFuera: 'Bien buscar dónde falla. Pero el determinante es 0·1 − 4·1 = −4, no 0: y = x pasa por ambos.' },
        { id: 'altura', texto: '(1; 4) y (−1; 4)', error: 'TAL-DELTA-CERO', siFuera: 'Bien mirar la misma altura. Pero el determinante es 1·1 − (−1)·1 = 2: y = 4 pasa por ambos.' },
      ],
      porque: 'Con (2; 1) y (2; 7), las ecuaciones son 2m + n = 1 y 2m + n = 7: el determinante es 2·1 − 2·1 = 0, y ninguna recta vale 1 y 7 en el mismo x.',
    },
    fuente: 'G. Cramer, Introduction à l’analyse des lignes courbes algébriques (Ginebra, 1750), apéndice; MacTutor, «Gabriel Cramer».',
    voz: 'Esto pasó de verdad: la regla nació para dibujar curvas.',
  };

  // El juego: la pizarra como tabla; el pedido B se cambia y el aspa da Δ y los precios.
  const PA = [3, 2, 23], CB = 21;
  const precios = v => { const D = det(PA[0], PA[1], v.a2, v.b2); return { D, x: det(PA[2], PA[1], CB, v.b2) / D, y: det(PA[0], PA[2], v.a2, CB) / D }; };
  const tablaPizarra = (a2, b2, c1, c2, o = {}) => TABLA([filaT([PA[0], PA[1]], c1), filaT([a2, b2], c2)],
    { columnas: ['mango (kg)', 'papaya (kg)', 'S/'], extra: Object.assign({ rotulosFila: ['pedido A', 'pedido B'],
      alt: `Pedido A: 3 kg de mango y 2 de papaya, S/ ${f(c1)}; pedido B: ${f(a2)} kg de mango y ${f(b2)} de papaya, S/ ${f(c2)}; el aspa de los kilos` }, o) });
  const cramer = {
    id: 'cramer',
    titulo: 'Regla de Cramer',
    pregunta: '¿Cómo se calcula cada incógnita de golpe, sin despejar?',
    temas: ['Regla de Cramer'],
    pieza: 'alg-tabla',
    aprendizaje: 'Con Δ = a₁b₂ − a₂b₁ distinto de 0 hay una sola solución: x = Δx/Δ e y = Δy/Δ.',
    actividad: 'Cambiar los kilos de un pedido y ver cómo el aspa da los precios.',
    // Lee: la pizarra y el aspa; no dice qué pasa con los precios si cambian los totales (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La pizarra del puesto', texto: 'En un puesto del mercado de Puno, la pizarra guarda dos pedidos: 3 kg de mango y 2 de papaya por S/ 23, y 1 kg de mango y 4 de papaya por S/ 21.',
          pieza: 'alg-sistema', dibujo: OBJ('pizarra', { titulo: 'Frutas', renglones: [{ t: 'Pedido A', sub: '3 kg mango, 2 kg papaya: S/ 23' }, { t: 'Pedido B', sub: '1 kg mango, 4 kg papaya: S/ 21' }] }) },
        { titulo: 'El aspa', texto: ['Con ', x, ' el precio del kilo de mango e ', y, ' el de papaya, los kilos forman un cuadro. Se multiplica en aspa y se resta: ese número se escribe Δ y se lee «delta».'],
          ecuacion: ['Δ = 3·4 − 1·2 = 10'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los kilos del pedido B y deja los totales. Mira cómo cambian Δ y los precios que la pizarra esconde.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La pizarra en un cuadro: los kilos de cada pedido y lo que se pagó. Cambia los kilos del pedido B.',
      mision: {
        texto: 'Cambia el pedido B hasta que el mango salga a S/ 5.',
        logrado: v => precios(v).x === 5,
        bien: 'Listo: con 1 kg de mango y 4 de papaya, Δ = 10.',
      },
      voz: 'Mira el aspa: cambia con los kilos.',
      leyenda: [{ s: x, t: 'el precio del kilo de mango' }, { s: y, t: 'el precio del kilo de papaya' }, { s: 'Δ', t: 'el aspa de los kilos' }],
      controles: [
        // Con 3 kg de mango en el pedido B la papaya saldría a precio negativo (lección 6: nada imposible): llega a 2.
        { id: 'a2', etiqueta: 'mango del pedido B (kg)', min: 1, max: 2, paso: 1, inicio: 2, decimales: 0, color: 'c-o' },
        { id: 'b2', etiqueta: 'papaya del pedido B (kg)', min: 3, max: 5, paso: 1, inicio: 3, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: tablaPizarra(v.a2, v.b2, PA[2], CB).datos, estado: {} }),
      lectura: v => { const P = precios(v); const pr = w => (Math.abs(w * 100 - Math.round(w * 100)) < 1e-9 ? `: S/ ${f(w)}` : ` ≈ S/ ${f(w)}`); return [`Δ = 3·${f(v.b2)} − ${f(v.a2)}·2 = ${f(P.D)} ; `, x, `${pr(P.x)} ; `, y, pr(P.y)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Vuelve la pizarra de siempre, pero ahora los dos totales se duplican: S/ 46 y S/ 42, con los mismos kilos. ¿Qué pasa con los precios del mango y de la papaya?',
      datos: ['Con S/ 23 y S/ 21, el mango cuesta S/ 5 y la papaya S/ 4', 'Δ = 3·4 − 1·2 = 10'],
      voz: '¿Qué usa Δ y qué usan los precios?',
      opciones: [
        { id: 'c', texto: 'Los dos precios se duplican', correcta: true },
        { id: 'igual', texto: 'No cambian, porque Δ es el mismo', error: 'TAL-SOLO-DELTA', siFuera: 'Bien ver que Δ no cambia: solo usa los kilos. Pero los totales entran en Δx y en Δy, que sí cambian.' },
        { id: 'uno', texto: 'Solo se duplica el del mango', error: 'TAL-UNA-COLUMNA', siFuera: 'Bien ver que el mango cambia. Pero los totales entran también en el cálculo de la papaya.' },
        { id: 'mitad', texto: 'Los dos se reducen a la mitad', error: 'TAL-INVERSO', siFuera: 'Bien ver que cambian los dos. Pero los totales van arriba en la división: si crecen, los precios crecen.' },
      ],
      dibujo: tablaPizarra(1, 4, 46, 42, { flechas: [] }),
      revelar: tablaPizarra(1, 4, 46, 42, { flechas: [], pie: 'mango: S/ 10 · papaya: S/ 8' }),
      coincide: 'Coincide: Δ sigue en 10, Δx y Δy se duplican, y los precios pasan a S/ 10 y S/ 8.',
      noCoincide: 'Revisemos: Δ solo usa los kilos y sigue en 10, pero Δx y Δy usan los totales y se duplican. Los precios pasan a S/ 10 y S/ 8.',
    },
    mira: {
      haz: ['Cambia la columna del mango', 'Divide Δx entre Δ', 'Cambia la columna de la papaya', 'Compara con los totales de antes'],
      pieza: 'alg-tabla',
      datos: tablaPizarra(1, 4, 46, 42).datos,
      voz: 'Separemos lo que usa los kilos y lo que usa los totales.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Δ solo usa los kilos: con los totales nuevos sigue siendo 10.', ecuacion: ['Δ = 3·4 − 1·2 = 10'] },
        { estado: { corte: 1 }, texto: 'Para el mango, la columna del mango se cambia por la de los totales: es Δx.', ecuacion: ['Δx = 46·4 − 42·2 = 100'] },
        { estado: { corte: 1 }, texto: 'El precio del mango es Δx entre Δ: 10 soles, el doble de 5.', ecuacion: [x, ' = ', { frac: ['100', '10'] }, ' = 10'] },
        { estado: { corte: 1 }, texto: 'Para la papaya, los totales van en la columna de la papaya: es Δy.', ecuacion: ['Δy = 3·42 − 1·46 = 80', SEP, y, ' = ', { frac: ['80', '10'] }, ' = 8'] },
        { estado: { corte: 1, final: true }, texto: 'Los dos precios se duplicaron porque los totales están arriba en la división y Δ está abajo, sin cambiar.', ecuacion: ['3·10 + 2·8 = 46', SEP, '10 + 4·8 = 42'] },
      ],
    },
    regla: {
      texto: 'En el sistema a₁x + b₁y = c₁; a₂x + b₂y = c₂, el determinante del sistema es Δ = a₁b₂ − a₂b₁, el aspa de los números de x e y. Δx lleva los totales en la columna de x, y Δy, en la de y. Si Δ no es 0, hay una sola solución: x = Δx/Δ e y = Δy/Δ.',
      // Con la pizarra de Lee (S/ 23 y S/ 21): Δ, Δx y Δy con números, como en la tabla del dibujo (lector en frío, 3 dic).
      ecuacion: [x, ' = ', { frac: ['Δx', 'Δ'] }, SEP, y, ' = ', { frac: ['Δy', 'Δ'] }, SEP, 'Δ = 3·4 − 1·2 = 10', SEP,
        'Δx = 23·4 − 21·2 = 50', SEP, x, ' = ', { frac: ['50', '10'] }, ' = 5', SEP, 'Δy = 3·21 − 1·23 = 40', SEP, y, ' = ', { frac: ['40', '10'] }, ' = 4'],
      condicion: 'Δ no es 0, y cada ecuación está ordenada: primero x, después y, y el total al otro lado.',
      voz: 'Δ con los números de las letras; arriba, los totales.',
      dibujo: { pieza: 'alg-tabla', datos: tablaPizarra(1, 4, 23, 21, { pie: 'Δ = 3·4 − 1·2 = 10' }).datos, estado: {} },
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'alg-tabla', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'alg-tabla', voz: 'Primero Δ; si no es 0, divide.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: una, ninguna o infinitas (el cuaderno de una bodega) ----------
  // Objeto: el cuaderno con dos apuntes del mismo pedido (Lee). Cambia: el número a de x en la segunda recta. ·
  // Permanece: x + 2y = 6 y el total 12. · Progresa: Δ y el cruce, que desaparece cuando las rectas coinciden. · Se
  // reserva: cambiar el total (la predicción: con 10, ninguna solución). · Debe verse: con Δ = 0, el total decide.
  // Errores: AL17 (dos ecuaciones siempre dan un par; parcial) · TAL-PROPORCIONAL (solo mira los números de x e y) ·
  // TAL-CERO-FALSO (lee 0 = 0 como contradicción) · TAL-CERO-INFINITAS (lee 0 = c como infinitas) · TAL-CEROS (cree que
  // 0 = 0 dice que x e y valen 0) · TAL-DELTA (cree que hay múltiplo cuando Δ no es 0) · TAL-SIGNO · TAL-ASPA-FILAS ·
  // TAL-SUMA-RAZON (suma la diferencia en vez de multiplicar) · TAL-INVIERTE-RAZON · TAL-DOS · TAL-PIDE-OTRA. Hipótesis,
  // salvo AL17 y AL18.
  const TXT_N = { una: 'Una solución', ninguna: 'Ninguna solución', infinitas: 'Infinitas soluciones' };
  function casoClasificar(r) {
    const tipo = r.uno(['una', 'ninguna', 'infinitas']), p = r.noCero(-4, 5), q = r.noCero(-4, 5);
    const a1 = r.noCero(-3, 4), b1 = r.noCero(-3, 4), c1 = a1 * p + b1 * q, k = r.uno([2, 3, -2]);
    let a2, b2, c2;
    if (tipo === 'una') { a2 = r.noCero(-4, 4); b2 = r.noCero(-4, 4); c2 = a2 * p + b2 * q; if (det(a1, b1, a2, b2) === 0) return null; }
    else { a2 = k * a1; b2 = k * b1; c2 = k * c1 + (tipo === 'ninguna' ? r.noCero(-3, 3) : 0); }
    const D = det(a1, b1, a2, b2), A = [a1, b1], B = [a2, b2];
    const siF = {
      una: tipo === 'una' ? null : `Bien ver que son dos ecuaciones. Pero Δ = ${aspa(a1, b1, a2, b2)} = 0: no hay un solo cruce.`,
      ninguna: tipo === 'una' ? `Bien revisar si una es múltiplo de la otra. Pero Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}, no 0: hay un solo cruce.`
        : `Bien ver que Δ = 0. Pero el total también va por ${f(k)}: ${f(k)}·${pn(c1)} = ${f(c2)}, la misma ecuación.`,
      infinitas: tipo === 'una' ? `Bien revisar si una es múltiplo de la otra. Pero Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}, no 0: hay un solo cruce.`
        : `Bien ver que x e y van por ${f(k)}. Pero el total ${f(c1)} por ${f(k)} da ${f(k * c1)}, no ${f(c2)}.`,
    };
    const COD = { una: 'AL17', ninguna: tipo === 'una' ? 'TAL-DELTA' : 'TAL-CERO-FALSO', infinitas: tipo === 'una' ? 'TAL-DELTA' : 'TAL-PROPORCIONAL' };
    const elim = tipo === 'una' ? null : `${f(c2)} − ${pn(k)}·${pn(c1)} = ${f(c2 - k * c1)}`;
    return {
      pregunta: ['¿Cuántas soluciones tiene el sistema ', ...sis(A, c1, B, c2), '?'],
      datos: [DD.delta, DD.clasificar],
      _minimo: 3,
      opciones: ['una', 'ninguna', 'infinitas'].map(t => (t === tipo ? { id: t, texto: TXT_N[t], correcta: true } : { id: t, texto: TXT_N[t], error: COD[t], siFuera: siF[t] })),
      solucion: { texto: tipo === 'una' ? 'Δ no es 0: un solo cruce.' : `Δ = 0; al restar ${f(k)} veces la primera de la segunda, queda 0 = ${f(c2 - k * c1)}.`,
        ecuacion: tipo === 'una' ? [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`] : [`Δ = ${aspa(a1, b1, a2, b2)} = 0`, SEP, elim, SEP, `0 = ${f(c2 - k * c1)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántas soluciones tiene: una, ninguna o infinitas.' },
        { tipo: 'datos', texto: `Números de x: ${f(a1)} y ${f(a2)}; de y: ${f(b1)} y ${f(b2)}; totales: ${f(c1)} y ${f(c2)}.` },
        { tipo: 'regla', texto: 'Si Δ no es 0, hay una. Si Δ = 0, se elimina y se mira lo que queda: 0 = 0 da infinitas; 0 = c con c distinto de 0, ninguna.' },
        { tipo: 'cuentas', texto: 'Primero Δ:', ecuacion: [`Δ = ${aspa(a1, b1, a2, b2)} = ${f(D)}`] },
        tipo === 'una' ? { tipo: 'sentido', texto: `Con Δ = ${f(D)} las rectas se cruzan en un solo punto, ${par(p, q)}.` }
          : { tipo: 'cuentas', texto: `La segunda tiene x e y por ${f(k)}; se le resta ${f(k)} veces la primera:`, ecuacion: [elim, SEP, `0 = ${f(c2 - k * c1)}`] },
      ],
      respuesta: [TXT_N[tipo]],
      _v: { tipo: 'clasificar', E: [[a1, b1, c1], [a2, b2, c2]] },
    };
  }
  function casoUltimaFila(r) {
    const inf = r() < 0.5, p = r.noCero(-4, 5), q = r.noCero(-4, 5), a1 = r.ent(1, 4), b1 = r.noCero(-3, 4), k = r.ent(2, 4);
    const c1 = a1 * p + b1 * q, d = inf ? 0 : r.noCero(-4, 4), c2 = k * c1 + d, sinTot = c2 - c1;
    if (sinTot === d || sinTot === 0) return null;
    const A = [a1, b1], B = [k * a1, k * b1];
    const op = (num, que) => `0 = ${f(num)}: ${que}`;
    const bien = inf ? op(0, 'infinitas soluciones') : op(d, 'ninguna solución');
    return {
      pregunta: ['En el sistema ', ...sis(A, c1, B, c2), ', se resta ', f(k), ' veces la primera de la segunda. ¿Qué queda y qué dice del sistema?'],
      datos: [DD.multiplicar, DD.sumar, DD.clasificar],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        inf ? { id: 'falso', texto: op(0, 'ninguna solución'), error: 'TAL-CERO-FALSO', siFuera: 'Bien la resta: queda 0 = 0. Pero eso siempre es cierto: las dos ecuaciones dicen lo mismo y hay infinitas soluciones.' }
          : { id: 'inf', texto: op(d, 'infinitas soluciones'), error: 'TAL-CERO-INFINITAS', siFuera: `Bien la resta: queda 0 = ${f(d)}. Pero eso es falso: ningún par lo cumple.` },
        { id: 'ceros', texto: op(d, 'x = 0 e y = 0'), error: 'TAL-CEROS', siFuera: `Bien la resta: queda 0 = ${f(d)}. Pero las letras se fueron; no dice que valgan 0: con x = 0 e y = 0 la primera da 0, no ${f(c1)}.` },
        { id: 'total', texto: op(sinTot, 'ninguna solución'), error: 'AL18', siFuera: `Bien multiplicar x e y por ${f(k)}. Pero el total ${f(c1)} también: sin multiplicarlo queda 0 = ${f(sinTot)}.` },
      ]),
      solucion: { texto: `Se resta ${f(k)} veces la primera, total incluido: las letras se van.`, ecuacion: [`${f(c2)} − ${f(k)}·${pn(c1)} = ${f(d)}`, SEP, `0 = ${f(d)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la fila que queda al eliminar y qué dice del número de soluciones.' },
        { tipo: 'datos', texto: `La segunda tiene x e y multiplicadas por ${f(k)}: Δ = 0.` },
        { tipo: 'regla', texto: 'Con Δ = 0, al eliminar se van las dos letras. 0 = 0 es siempre cierto: infinitas. 0 = c, con c distinto de 0, es falso: ninguna.' },
        { tipo: 'cuentas', texto: `${f(k)} veces la primera es ${plano(ec([k * a1, k * b1], k * c1))}. Se resta de la segunda:`, ecuacion: [`${f(c2)} − ${pn(k * c1)} = ${f(d)}`, SEP, `0 = ${f(d)}`] },
        { tipo: 'sentido', texto: inf ? 'Siempre cierto: cada par de la primera recta cumple las dos.' : `0 = ${f(d)} es falso: las rectas son paralelas y no se cruzan.` },
      ],
      respuesta: [bien],
      _v: { tipo: 'ultimaFila', E: [[a1, b1, c1], [k * a1, k * b1, c2]], k },
    };
  }
  function casoKNinguna(r) {
    const a2 = r.noCero(-4, 5), b2 = r.noCero(-4, 5), b1 = r.noCero(-6, 6), c1 = r.noCero(-9, 9), c2 = r.noCero(-9, 9);
    const k = Q(a2 * b1, b2), kf = Q(a2 * b2, b1), kt = Q(a2 * c1, c2);
    if (![k, kf, kt].every(entero) || k.p === 0) return null;
    if (b1 * c2 === b2 * c1) return null;                            // con ese k serían infinitas, no ninguna
    const K = k.p;
    return {
      pregunta: ['¿Para qué valor de k el sistema k', x, b1 < 0 ? ' − ' : ' + ', Math.abs(b1) === 1 ? '' : f(Math.abs(b1)), y, ` = ${f(c1)}; `, ...ec([a2, b2], c2), ' no tiene solución?'],
      datos: [DD.delta, DD.clasificar, 'k es un número'],
      opciones: distintas([
        { id: 'c', texto: f(K), correcta: true },
        { id: 'signo', texto: f(-K), error: 'TAL-SIGNO', siFuera: `Bien igualar Δ a 0. Pero Δ = ${mono(b2, 'k')} − ${pn(a2)}·${pn(b1)}: el despeje da k = ${f(K)}; con ${f(-K)}, Δ vale ${f(-K * b2 - a2 * b1)}.` },
        { id: 'filas', texto: fr(kf), error: 'TAL-ASPA-FILAS', siFuera: `Bien pedir Δ = 0. Pero Δ es en aspa, no por filas: k·${pn(b1)} − ${pn(a2)}·${pn(b2)} = 0 da ${fr(kf)}.` },
        { id: 'tot', texto: fr(kt), error: 'TAL-PROPORCIONAL', siFuera: `Bien buscar razones iguales. Pero sin solución piden k/${pn(a2)} = ${f(b1)}/${pn(b2)}; con los totales sale ${fr(kt)}.` },
      ]),
      solucion: { texto: 'Sin solución pide Δ = 0, con totales que no siguen la misma razón.', ecuacion: [`Δ = ${mono(b2, 'k')} − ${pn(a2)}·${pn(b1)} = 0`, SEP, `k = ${f(K)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el k que deja al sistema sin ninguna solución.' },
        { tipo: 'datos', texto: `Números de x: k y ${f(a2)}; de y: ${f(b1)} y ${f(b2)}; totales: ${f(c1)} y ${f(c2)}.` },
        { tipo: 'regla', texto: 'Sin solución: Δ = 0, y al eliminar queda 0 = c con c distinto de 0.' },
        { tipo: 'cuentas', texto: 'Se iguala Δ a 0 y se despeja k.', ecuacion: [`Δ = ${mono(b2, 'k')} − ${pn(a2)}·${pn(b1)} = 0`, SEP, `k = ${f(K)}`] },
        { tipo: 'sentido', texto: `Con k = ${f(K)} la primera tiene x e y por ${fr(Q(b1, b2))}, pero su total ${f(c1)} no es ${fr(Q(b1, b2))} veces ${f(c2)}: paralelas.` },
      ],
      respuesta: [`k = ${f(K)}`],
      _v: { tipo: 'kNinguna', b1, c1, a2, b2, c2 },
    };
  }
  function casoKInfinitas(r) {
    const a2 = r.noCero(-3, 5), b2 = r.noCero(-3, 4), c2 = r.noCero(-6, 9), t = r.ent(2, 4);
    const K = t * a2, M = t * c2, S = K + M, sinTot = K + c2, suma = a2 + c2 + 2 * (t - 1) * b2;
    const tb = t * b2;
    return {
      pregunta: ['El sistema k', x, tb < 0 ? ' − ' : ' + ', f(Math.abs(tb)), y, ' = m; ', ...ec([a2, b2], c2), ' tiene infinitas soluciones. ¿Cuánto vale k + m?'],
      datos: [DD.razones, 'k y m son números'],
      opciones: distintas([
        { id: 'c', texto: f(S), correcta: true },
        { id: 'tot', texto: f(sinTot), error: 'AL18', siFuera: `Bien k = ${f(K)}. Pero el total también va por ${t}: m = ${t}·${pn(c2)} = ${f(M)}; con m = ${f(c2)} la suma da ${f(sinTot)}.` },
        { id: 'suma', texto: f(suma), error: 'TAL-SUMA-RAZON', siFuera: `Bien buscar la relación de ${f(tb)} con ${f(b2)}. Pero es «${t} veces», no «${f((t - 1) * b2)} más»: sumando sale ${f(suma)}.` },
        { id: 'k', texto: f(K), error: 'TAL-PIDE-OTRA', siFuera: `Bien k = ${f(K)}. Pero piden k + m, y m = ${f(M)}.` },
      ]),
      solucion: { texto: `Infinitas: la primera es la segunda por ${t}, total incluido.`, ecuacion: [`k = ${t}·${pn(a2)} = ${f(K)}`, SEP, `m = ${t}·${pn(c2)} = ${f(M)}`, SEP, `${f(K)} + ${pn(M)} = ${f(S)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden k + m, sabiendo que el sistema tiene infinitas soluciones.' },
        { tipo: 'datos', texto: `Con y van ${f(tb)} y ${f(b2)}: la primera lleva ${t} veces la y de la segunda.` },
        { tipo: 'regla', texto: 'Infinitas soluciones: las dos ecuaciones son la misma, con todos sus números en la misma razón, total incluido.' },
        { tipo: 'cuentas', texto: `La razón es ${t}: x y el total también van por ${t}.`, ecuacion: [`k = ${f(K)}`, SEP, `m = ${f(M)}`] },
        { tipo: 'cuentas', texto: 'Se suman.', ecuacion: [`${f(K)} + ${pn(M)} = ${f(S)}`] },
      ],
      respuesta: [f(S)],
      _v: { tipo: 'kInfinitas', a2, b2, c2, t },
    };
  }
  const TIPOS4 = [casoClasificar, casoUltimaFila, casoKNinguna, casoKInfinitas];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: B, D,
  // E, A, C.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Δ no es 0',
      enunciado: ['¿Cuántas soluciones tiene el sistema ', ...sis([2, 1], 5, [1, -1], 1), '?'], datos: [DD.delta, DD.clasificar],
      solucion: [{ texto: 'Se calcula Δ:', ecuacion: ['Δ = 2·(−1) − 1·1 = −3'] }, { texto: 'Como no es 0, hay un solo cruce.' }],
      respuesta: ['Una solución'] },
    { nivel: 1, titulo: 'La misma recta',
      enunciado: ['¿Cuántas soluciones tiene el sistema ', ...sis([1, 1], 3, [3, 3], 9), '?'], datos: [DD.clasificar],
      solucion: [{ texto: 'La segunda es la primera por 3, total incluido. Al restar 3 veces la primera:', ecuacion: ['9 − 3·3 = 0', SEP, '0 = 0'] }],
      respuesta: ['Infinitas soluciones'] },
    { nivel: 1, titulo: 'Rectas paralelas',
      enunciado: ['¿Cuántas soluciones tiene el sistema ', ...sis([1, -2], 4, [2, -4], 3), '?'], datos: [DD.clasificar],
      solucion: [{ texto: 'En la segunda, los números de x e y son el doble que en la primera: Δ = 0. Al restar 2 veces la primera, las letras se van y queda:', ecuacion: ['(2x − 4y) − 2(x − 2y) = 3 − 2·4', SEP, '0 = −5'] }, { texto: '0 = −5 es falso: ningún par cumple las dos.' }],
      respuesta: ['Ninguna solución'] },
    { nivel: 1, titulo: 'Qué dice 0 = 0',
      enunciado: ['Al eliminar en un sistema de dos ecuaciones, las letras se van y queda 0 = 0. ¿Cuántas soluciones tiene?'], datos: [DD.clasificar],
      solucion: [{ texto: '0 = 0 es siempre cierto: la segunda ecuación no agrega nada. Cumplen todos los pares de la primera recta.' }],
      respuesta: ['Infinitas soluciones'] },
    { nivel: 1, titulo: 'Dos apuntes del cuaderno',
      enunciado: ['El cuaderno de la bodega dice: 1 queque y 2 chocolates, S/ 6; 2 queques y 4 chocolates, S/ 12. ¿Alcanza para saber los dos precios?'],
      datos: ['x: precio de un queque; y: el de un chocolate, en soles', DD.clasificar],
      figura: OBJ('cuaderno', { titulo: 'Ventas', renglones: ['1 queque y 2 chocolates: S/ 6', '2 queques y 4 chocolates: S/ 12'] }),
      solucion: [{ texto: 'El segundo apunte es el primero por 2, total incluido:', ecuacion: ['12 − 2·6 = 0', SEP, '0 = 0'] }, { texto: 'Dice lo mismo: hay infinitos precios posibles, como (2; 2) o (4; 1).' }],
      respuesta: ['No: infinitas soluciones'] },
    { nivel: 2, titulo: 'Con razones',
      enunciado: ['¿Cuántas soluciones tiene el sistema ', ...sis([4, -6], 2, [6, -9], 3), '?'], datos: [DD.razones],
      solucion: [{ texto: 'Se comparan las tres razones:', ecuacion: ['4/6 = 2/3', SEP, '(−6)/(−9) = 2/3', SEP, '2/3'] }, { texto: 'Las tres son iguales: la misma ecuación.' }],
      respuesta: ['Infinitas soluciones'] },
    { nivel: 2, titulo: 'Un k sin solución',
      enunciado: ['¿Para qué valor de k el sistema k', x, ' + 2', y, ' = 3; ', ...ec([2, 1], 5), ' no tiene solución?'], datos: [DD.delta, DD.clasificar, 'k es un número'],
      solucion: [{ texto: 'Sin solución pide Δ = 0:', ecuacion: ['Δ = k·1 − 2·2 = 0', SEP, 'k = 4'] },
        { texto: 'Con k = 4, la primera tiene x e y por 2, pero 2·5 = 10, no 3: paralelas.' }],
      respuesta: ['k = 4'] },
    { nivel: 2, titulo: 'Un k con infinitas',
      enunciado: ['¿Para qué valor de k el sistema ', ...ec([2, 3], 4), '; 6', x, ' + k', y, ' = 12 tiene infinitas soluciones?'], datos: [DD.razones, 'k es un número'],
      solucion: [{ texto: 'La segunda tiene que ser la primera por 3: 6 = 3·2 y 12 = 3·4.', ecuacion: ['k = 3·3 = 9'] }],
      respuesta: ['k = 9'] },
    { nivel: 2, titulo: 'Leer la fila',
      enunciado: ['En el sistema ', ...sis([1, 2], 5, [3, 6], 12), ', se resta 3 veces la primera de la segunda. ¿Qué queda y qué dice?'], datos: [DD.multiplicar, DD.clasificar],
      solucion: [{ texto: '3 veces la primera es 3x + 6y = 15. Se resta, total incluido:', ecuacion: ['12 − 15 = −3', SEP, '0 = −3'] }, { texto: 'Es falso: no hay solución.' }],
      respuesta: ['0 = −3: ninguna solución'] },
    { nivel: 2, titulo: 'El total decide',
      enunciado: ['En el sistema ', ...ec([1, 3], 2), '; 2', x, ' + 6', y, ' = c, ¿para qué valor de c hay infinitas soluciones?'], datos: [DD.razones, 'c es un número'],
      solucion: [{ texto: 'x e y van por 2; el total también tiene que ir por 2:', ecuacion: ['c = 2·2 = 4'] }, { texto: 'Con otro c, las rectas son paralelas.' }],
      respuesta: ['c = 4'] },
    { nivel: 3, titulo: 'Infinitas soluciones',
      enunciado: ['El sistema k', x, ' + 3', y, ' = m; ', ...ec([2, 1], 4), ' tiene infinitas soluciones. ¿Cuánto vale k + m?'],
      alternativas: ['10', '18', '6', '12', '2'],
      datos: [DD.razones, 'k y m son números'],
      solucion: [
        { texto: 'Con y van 3 y 1: la primera es la segunda por 3, total incluido.', ecuacion: ['k = 3·2 = 6', SEP, 'm = 3·4 = 12', SEP, '6 + 12 = 18'] },
        { texto: ['La ', letra('A'), ' no multiplica el total: 6 + 4 = 10. La ', letra('C'), ' da solo k, y la ', letra('D'), ', solo m.'] },
        { texto: ['La ', letra('E'), ' invierte la razón: k = 2/3 y m = 4/3, que suman 2.'] },
      ],
      respuesta: [letra('B'), ', ', '18'] },
    { nivel: 3, titulo: 'Sin solución, con k²',
      enunciado: ['¿Para qué valor de k el sistema k', x, ' + 4', y, ' = 2; ', x, ' + k', y, ' = 1 no tiene solución?'],
      alternativas: ['2', '−2 y 2', '4', '−2', '0'],
      datos: [DD.delta, DD.clasificar, 'k es un número'],
      solucion: [
        { texto: 'Δ = 0 da dos valores:', ecuacion: ['Δ = k·k − 1·4 = 0', SEP, 'k = 2 o k = −2'] },
        { texto: 'Con k = 2: la primera es la segunda por 2, también el total (2·1 = 2): infinitas. Con k = −2: −2·1 = −2, no 2: ninguna.' },
        { texto: ['La ', letra('A'), ' toma k = 2, que da infinitas. La ', letra('B'), ' se queda con Δ = 0 sin mirar los totales. La ', letra('C'), ' no saca la raíz de k² = 4.'] },
        { texto: ['Con la ', letra('E'), ', el sistema 4y = 2; x = 1 tiene una solución, (1; 1/2).'] },
      ],
      respuesta: [letra('D'), ', ', 'k = −2'] },
    { nivel: 3, titulo: 'Compatible indeterminado',
      enunciado: ['¿Cuál de estos sistemas tiene infinitas soluciones?'],
      alternativas: ['x + y = 2 ; x − y = 2', 'x + 2y = 3 ; 2x + 4y = 3', '3x − y = 1 ; 6x − 2y = 3', 'x + y = 0 ; x + y = 1', '2x − 3y = 1 ; −4x + 6y = −2'],
      datos: [DD.delta, DD.razones],
      solucion: [
        { texto: 'En el E, la segunda es la primera por −2, total incluido: −2·1 = −2.', ecuacion: ['(−4)/2 = 6/(−3) = (−2)/1 = −2'] },
        { texto: ['La ', letra('A'), ' tiene Δ = 1·(−1) − 1·1 = −2: una solución. La ', letra('B'), ' va por 2 en x e y, pero 2·3 = 6, no 3.'] },
        { texto: ['La ', letra('C'), ': 2·1 = 2, no 3. La ', letra('D'), ': x + y no puede valer 0 y 1 a la vez.'] },
      ],
      respuesta: [letra('E'), ', ', '2x − 3y = 1 ; −4x + 6y = −2'] },
    { nivel: 3, titulo: 'El total que no puede ser',
      enunciado: ['El sistema ', ...ec([2, 3], 7), '; 4', x, ' + 6', y, ' = c no tiene solución. ¿Qué valor no puede tener c?'],
      alternativas: ['14', '7', '0', '−14', '28'],
      // Con c = 0 la razón c₁/c₂ no existe: va también la regla de la fila que queda al eliminar (lector en frío, 3 dic).
      datos: [DD.razones, DD.clasificar, 'c es un número'],
      solucion: [
        { texto: 'x e y van por 2. Con c = 2·7 = 14 sería la misma ecuación: infinitas soluciones.', ecuacion: ['c = 2·7 = 14'] },
        { texto: ['Con la ', letra('B'), ', la ', letra('C'), ', la ', letra('D'), ' o la ', letra('E'), ', c no es 14: las rectas son paralelas y no hay solución, como dice el enunciado.'] },
      ],
      respuesta: [letra('A'), ', ', 'c = 14'] },
    { nivel: 3, titulo: 'Apuntes que se contradicen',
      enunciado: ['El cuaderno dice: 3 panes y 2 leches, S/ 8; 6 panes y 4 leches, S/ 15. ¿Qué se puede decir de los precios?'],
      alternativas: ['El pan cuesta S/ 2 y la leche S/ 1', 'Hay infinitos precios posibles', 'Un apunte está mal: se contradicen', 'El pan cuesta S/ 1 y la leche S/ 2,5', 'Los dos precios son 0'],
      datos: ['x: precio de un pan; y: el de una leche, en soles', DD.clasificar],
      solucion: [
        { texto: 'El segundo tiene panes y leches por 2. Al restar 2 veces el primero:', ecuacion: ['15 − 2·8 = −1', SEP, '0 = −1'] },
        { texto: ['Es falso: ningún par cumple los dos. La ', letra('A'), ' y la ', letra('D'), ' cumplen el primero (6 + 2 = 8 y 3 + 5 = 8), pero dan 16 en el segundo, no 15.'] },
        { texto: ['La ', letra('B'), ' sería con S/ 16. La ', letra('E'), ' da 0 en los dos apuntes.'] },
      ],
      respuesta: [letra('C'), ', ', 'se contradicen'] },
  ];

  // «En el mundo» de la idea 4. Buscado en la web el 3 dic: Godfrey Hounsfield construyó el primer tomógrafo (EMI, 1971) y
  // recibió el Nobel de Fisiología o Medicina de 1979 con Allan Cormack (nobelprize.org). Cuenta propia: en un cuadro de
  // 2 × 2, a + b = 5, c + d = 9, a + c = 6 y b + d = 8 se cumplen con (1; 4; 5; 4) y con (2; 3; 4; 5): una ecuación repite
  // a las otras (las filas y las columnas suman 14). Con la diagonal a + d queda un solo cuadro.
  const MUNDO_4 = {
    hecho: 'Con sumas por filas y columnas, el tomógrafo no ve',
    parrafos: [
      'Un tomógrafo arma una imagen del cuerpo con muchos rayos X: cada rayo mide cuánto absorbe todo lo que cruza, y cada medida es una ecuación. Godfrey Hounsfield construyó el primero, que se usó con un paciente en 1971, y en 1979 compartió por él el premio Nobel de Fisiología o Medicina con Allan Cormack.',
      'Piensa en una imagen de cuatro casillas: cada casilla es una incógnita y hacen falta cuatro ecuaciones distintas. Medir solo filas y columnas da cuatro ecuaciones, pero una repite lo que dicen las otras: las dos filas suman lo mismo que las dos columnas. Quedan infinitas imágenes posibles; por eso el aparato mide desde muchos ángulos.',
    ],
    figura: TABLA([['?', '?', { t: '5', fuerte: true }], ['?', '?', { t: '9', fuerte: true }], [{ t: '6', fuerte: true }, { t: '8', fuerte: true }, '']],
      { columnas: ['columna 1', 'columna 2', 'suma'], colorCol: [null, null, null], extra: { rotulosFila: ['fila 1', 'fila 2', 'suma'], separador: { fila: 2 }, alt: 'Un cuadro de cuatro casillas desconocidas: las filas suman 5 y 9, y las columnas, 6 y 8' } }),
    pregunta: {
      texto: 'En el cuadro de la figura, las filas suman 5 y 9, y las columnas, 6 y 8. ¿Qué medida más deja una sola imagen posible?',
      opciones: [
        { id: 'c', texto: 'Un rayo en diagonal', correcta: true },
        { id: 'fila', texto: 'Otra vez la suma de la primera fila', error: 'TAL-REPITE', siFuera: 'Bien pedir otra medida. Pero repite una ecuación que ya se tiene: siguen quedando infinitas imágenes.' },
        { id: 'todo', texto: 'La suma de las cuatro casillas', error: 'TAL-REPITE', siFuera: 'Bien sumar todo. Pero da 5 + 9 = 14, lo que ya dicen las filas: no agrega ninguna información.' },
      ],
      porque: 'Una ecuación nueva tiene que decir algo que las otras no digan. La diagonal junta casillas de filas y columnas distintas, y con ella queda un solo cuadro posible.',
    },
    fuente: 'G. N. Hounsfield: primer tomógrafo (EMI, primer paciente en 1971); Nobel de Fisiología o Medicina 1979 con A. M. Cormack (nobelprize.org).',
    voz: 'Esto pasa de verdad: una medida repetida no ayuda.',
  };

  // El juego: x + 2y = 6 contra ax + 4y = 12; a de 0 a 4. Con a = 2 las rectas coinciden.
  const VJ4 = plano2(-2, 8, -2, 6), VR4 = plano2(-2, 8, -3, 6);
  const juego4 = v => {
    const k = clasificar2(1, 2, 6, v.a, 4, 12);
    return Object.assign({}, VJ4, {
      curvas: [rectaDe(VJ4, [1, 2], 6), rectaDe(VJ4, [v.a, 4], 12, { discontinua: true })],
      puntos: k.tipo === 'una' && k.x >= -2 && k.x <= 8 && k.y >= -2 && k.y <= 6 ? [{ x: k.x, y: k.y, color: null, guias: true }] : [],
      alt: `La recta x + 2y = 6 (continua) y ${f(v.a)}x + 4y = 12 (discontinua): ${TXT[k.tipo]}`,
    });
  };
  const rouche = {
    id: 'rouche',
    titulo: 'Una, ninguna o infinitas',
    pregunta: '¿Un sistema de dos ecuaciones siempre tiene una sola solución?',
    temas: ['Compatibilidad: Rouché-Frobenius'],
    pieza: 'ejes',
    aprendizaje: 'Si Δ = 0, al eliminar queda 0 = 0 (infinitas soluciones) o 0 = c con c distinto de 0 (ninguna); si Δ no es 0, una.',
    actividad: 'Inclinar una recta hasta que deje de cruzar a la otra en un solo punto.',
    // Lee: el cuaderno y la idea de un apunte que repite; no dice qué pasa si el total cambia (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El cuaderno de la bodega', texto: 'La dueña de una bodega anotó: «1 queque y 2 chocolates, S/ 6». Su hijo anotó la venta de otro día: «2 queques y 4 chocolates, S/ 12». ¿Alcanzan para saber los precios?',
          pieza: 'alg-sistema', dibujo: OBJ('cuaderno', { titulo: 'Ventas', renglones: ['1 queque y 2 chocolates: S/ 6', '2 queques y 4 chocolates: S/ 12'] }) },
        { titulo: 'Dos apuntes, una sola cosa', texto: 'El segundo apunte es el primero dos veces: dice lo mismo con otros números. Copiar un dato no da un dato nuevo.' },
        { titulo: 'Qué mirar al jugar', texto: ['La recta continua es ', ...ec([1, 2], 6), ' y la discontinua, a', x, ' + 4', y, ' = 12. Cambia a y mira Δ y el cruce.'] },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Dos rectas: x + 2y = 6, fija, y ax + 4y = 12, que se inclina con a.',
      mision: {
        texto: 'Haz que el sistema no tenga un solo cruce.',
        logrado: v => v.a === 2,
        bien: 'Listo: con a = 2, Δ = 0 y las dos rectas son la misma.',
      },
      voz: 'Mira qué pasa con Δ cuando el cruce se va.',
      leyenda: [{ s: x, t: 'la primera incógnita' }, { s: y, t: 'la segunda incógnita' }, { s: 'a', t: 'el número de x abajo' }, { s: 'Δ', t: 'el aspa de los números de las letras' }],
      controles: [{ id: 'a', etiqueta: 'a', min: 0, max: 4, paso: 1, inicio: 0, decimales: 0 }],
      dibujo: v => ({ datos: juego4(v), estado: {} }),
      lectura: v => { const k = clasificar2(1, 2, 6, v.a, 4, 12); return [`Δ = 1·4 − ${pn(v.a)}·2 = ${f(4 - 2 * v.a)}: `, k.tipo === 'una' ? ['un cruce, ', par(k.x, k.y)] : 'la misma recta']; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora el total de la segunda cambia a 10. ¿Cuántas soluciones tiene el sistema ', ...sis([1, 2], 6, [2, 4], 10), '?'],
      // Solo la propiedad: «2·6 = 12» comparaba el total por el alumno (lección 12: los Datos no traen el paso).
      datos: ['2·(x + 2y) = 2x + 4y'],
      voz: 'Mira los números de x e y, y después el total.',
      opciones: [
        { id: 'c', texto: 'Ninguna solución', correcta: true },
        { id: 'una', texto: 'Una solución', error: 'AL17', siFuera: 'Bien ver que son dos ecuaciones. Pero tienen la misma inclinación: x e y van por 2, y no hay un cruce.' },
        { id: 'inf', texto: 'Infinitas soluciones', error: 'TAL-PROPORCIONAL', siFuera: 'Bien ver que x e y van por 2, como en el juego. Pero el total tendría que ser 12; con 10 la ecuación ya no es la misma.' },
        { id: 'dos', texto: 'Dos soluciones', error: 'TAL-DOS', siFuera: 'Bien pensar en más de una. Pero dos rectas distintas no se cruzan en dos puntos: o en uno o en ninguno.' },
      ],
      dibujo: { datos: Object.assign({}, VJ4, { curvas: [rectaDe(VJ4, [1, 2], 6)], alt: 'La recta x + 2y = 6 sola en el plano' }), estado: {} },
      revelar: { datos: Object.assign({}, VJ4, { curvas: [rectaDe(VJ4, [1, 2], 6), rectaDe(VJ4, [2, 4], 10, { discontinua: true })], alt: 'x + 2y = 6 y 2x + 4y = 10 son paralelas: no se cruzan' }), estado: {} },
      coincide: 'Coincide: al restar 2 veces la primera queda 0 = −2, que es falso. Las rectas son paralelas.',
      noCoincide: 'Revisemos: al restar 2 veces la primera, x e y se van y queda 0 = −2, que es falso. Las rectas son paralelas: ninguna solución.',
    },
    mira: {
      haz: ['Resta dos veces la primera', 'Mira las dos rectas', 'Prueba con 12 en vez de 10', 'Compara las razones'],
      datos: Object.assign({}, VJ4, { curvas: [rectaDe(VJ4, [1, 2], 6), rectaDe(VJ4, [2, 4], 10, { discontinua: true, desde: 1 })],
        alt: 'x + 2y = 6 y 2x + 4y = 10, paralelas' }),
      voz: 'Eliminemos y miremos lo que queda.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Δ = 0: las dos rectas tienen la misma inclinación.', ecuacion: ['Δ = 1·4 − 2·2 = 0'] },
        { estado: { corte: 1 }, texto: 'Se resta 2 veces la primera de la segunda: x e y se van.', ecuacion: ['(2x + 4y) − 2(x + 2y) = 10 − 2·6', SEP, '0 = −2'] },
        { estado: { corte: 1 }, texto: '0 = −2 es falso: ningún par cumple las dos. Las rectas son paralelas y no se cruzan.' },
        { estado: { corte: 1 }, texto: 'Con 12, como en el juego, quedaba 0 = 0, siempre cierto: las dos dicen lo mismo y hay infinitas soluciones.', ecuacion: ['(2x + 4y) − 2(x + 2y) = 12 − 2·6', SEP, '0 = 0'] },
        { estado: { corte: 1, final: true }, texto: 'Las razones lo muestran de una vez: x e y van en la misma razón, el total no.', ecuacion: [{ frac: ['1', '2'] }, ' = ', { frac: ['2', '4'] }, ' ≠ ', { frac: ['6', '10'] }] },
      ],
    },
    regla: {
      texto: 'Si Δ no es 0, el sistema es compatible determinado: una sola solución. Si Δ = 0, al eliminar se van las dos letras. Si queda 0 = 0, las ecuaciones dicen lo mismo: es compatible indeterminado, con infinitas soluciones. Si queda 0 = c, con c distinto de 0, se contradicen: es incompatible, sin solución.',
      ecuacion: [{ frac: [{ sub: ['a', '1'] }, { sub: ['a', '2'] }] }, ' = ', { frac: [{ sub: ['b', '1'] }, { sub: ['b', '2'] }] }, ' = ', { frac: [{ sub: ['c', '1'] }, { sub: ['c', '2'] }] }, ': infinitas', SEP,
        { frac: [{ sub: ['a', '1'] }, { sub: ['a', '2'] }] }, ' = ', { frac: [{ sub: ['b', '1'] }, { sub: ['b', '2'] }] }, ' ≠ ', { frac: [{ sub: ['c', '1'] }, { sub: ['c', '2'] }] }, ': ninguna', SEP,
        { frac: ['1', '2'] }, ' = ', { frac: ['2', '4'] }, ' ≠ ', { frac: ['6', '10'] }],
      condicion: 'en las razones, a₂, b₂ y c₂ no son 0; si alguno es 0, se mira Δ y la fila que queda al eliminar.',
      voz: 'Δ = 0 no basta: el total decide.',
      // Ventana con una unidad más abajo para que «2x + 4y = 10» quepa bajo su recta, sin tocarla (lector en frío, 3 dic).
      dibujo: { pieza: 'ejes', datos: Object.assign({}, VR4, { curvas: [Object.assign(rectaDe(VR4, [1, 2], 6), { rotulo: 'x + 2y = 6', en: [0.4, 4.2] }), rectaDe(VR4, [2, 4], 10, { discontinua: true, rotulo: '2x + 4y = 10', en: [7.9, -2.9] })],
        alt: 'x + 2y = 6 y 2x + 4y = 10: paralelas, sin solución' }), estado: {} },
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Primero Δ; si es 0, mira el total.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: tres incógnitas, Gauss (las monedas de una alcancía) ----------
  // Objeto: la alcancía con monedas de S/ 1, S/ 2 y S/ 5 (Lee). Cambia: qué fila se le resta a cuál. · Permanece: las tres
  // filas. · Progresa: la fila que queda, con menos letras. · Se reserva: tres filas que repiten información (la
  // predicción: infinitas ternas). · Debe verse: cada resta, entera, quita una letra; la escalera se resuelve de abajo.
  // Errores: AL17 (una terna que cumple una o dos ecuaciones; parcial) · AL18 (no multiplica el total; parcial) ·
  // TAL-ORDEN · TAL-OLVIDA-TERMINO (al subir, olvida una letra ya hallada) · AL16 · TAL-SOLO-Y (multiplica solo una parte) ·
  // TAL-SIGNO-RESTA · TAL-MONEDAS-SOLES (confunde soles con monedas) · TAL-CUENTA-ECUACIONES, TAL-CERO-FALSO, TAL-CEROS
  // (Predice) · TAL-OTRA-LETRA · TAL-PIDE-OTRA. Hipótesis, salvo AL17 y AL18.
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const ecYZ = (b, c, d) => ec([b, c], d, [y, z]);
  function casoTerna(r) {
    const p = r.noCero(-3, 5), q = r.noCero(-3, 5), w = r.noCero(-3, 5);
    const F = [[1, 1, 1], [r.noCero(-2, 3), r.noCero(-2, 3), r.noCero(-2, 3)], [r.noCero(-2, 3), r.noCero(-2, 3), r.noCero(-2, 3)]];
    if (det3(F) === 0 || p === q) return null;
    const T = [p, q, w], d = F.map(cs => valor(cs, T));
    const n = [F[0][1] * F[1][2] - F[0][2] * F[1][1], F[0][2] * F[1][0] - F[0][0] * F[1][2], F[0][0] * F[1][1] - F[0][1] * F[1][0]];
    const g = mcd(mcd(Math.abs(n[0]), Math.abs(n[1])), Math.abs(n[2])) || 1;
    const dos = T.map((t, i) => t + n[i] / g), uno = [p + 1, q - 1, w], rev = [q, p, w];
    const cumple = P => F.map((cs, i) => valor(cs, P) === d[i]);
    if ([dos, uno, rev].some(P => cumple(P).every(Boolean)) || Math.max(...dos.map(Math.abs)) > 12) return null;
    const falla = P => { const i = cumple(P).findIndex(c => !c); return `en la ecuación ${i + 1} da ${f(valor(F[i], P))}, no ${f(d[i])}`; };
    return {
      pregunta: ['¿Qué terna (', x, '; ', y, '; ', z, ') cumple el sistema ', ...ec(F[0], d[0]), '; ', ...ec(F[1], d[1]), '; ', ...ec(F[2], d[2]), '?'],
      datos: [DD.terna],
      opciones: distintas([
        { id: 'c', texto: terna(...T), correcta: true },
        { id: 'orden', texto: terna(...rev), error: 'TAL-ORDEN', siFuera: `Bien buscar una terna. Pero el orden es (x; y; z): con ${terna(...rev)}, ${falla(rev)}.` },
        { id: 'uno', texto: terna(...uno), error: 'AL17', siFuera: `Bien comprobar la primera: suma ${f(d[0])}. Pero una terna tiene que cumplir las tres: ${falla(uno)}.` },
        { id: 'dos', texto: terna(...dos), error: 'AL17', siFuera: `Bien: cumple las dos primeras. Pero ${falla(dos)}.` },
      ]),
      solucion: { texto: 'La terna cumple las tres ecuaciones.', ecuacion: F.flatMap((cs, i) => [...(i ? [SEP] : []), `${reemplazo(cs, T)} = ${f(d[i])}`]) },
      pasos: [
        { tipo: 'pide', texto: 'Piden la terna que cumple las tres ecuaciones.' },
        { tipo: 'datos', texto: ['Cada opción da ', x, ', ', y, ' y ', z, ', en ese orden.'] },
        { tipo: 'regla', texto: 'Una terna es solución si cumple las tres. Se reemplaza en cada una.' },
        { tipo: 'cuentas', texto: `Con ${terna(...T)}:`, ecuacion: F.flatMap((cs, i) => [...(i ? [SEP] : []), `${reemplazo(cs, T)} = ${f(d[i])}`]) },
        { tipo: 'sentido', texto: `${terna(...dos)} cumple las dos primeras, pero ${falla(dos)}: no es solución.` },
      ],
      respuesta: ['(', X(f(p)), '; ', Y(f(q)), '; ', Z(f(w)), ')'],
      _v: { tipo: 'terna', F, d },
    };
  }
  function casoEscalonado(r) {
    const p = r.noCero(-5, 6), q = r.noCero(-5, 6), w = r.noCero(-5, 6), b = r.noCero(-3, 3), c = r.noCero(-3, 3), e = r.ent(1, 3), g = r.noCero(-3, 3), k = r.ent(1, 4);
    const d = p + b * q + c * w, h = e * q + g * w, m = k * w;
    const olvida = d - b * q, signo = d + b * q + c * w;
    if (new Set([p, q, w, olvida, signo]).size < 4) return null;
    return {
      pregunta: ['¿Cuánto vale ', x, ' en el sistema ', ...ec([1, b, c], d), '; ', ...ec([0, e, g], h), '; ', ...ec([0, 0, k], m), '?'],
      datos: [DD.escalonar, DD.terna],
      opciones: distintas([
        { id: 'c', texto: f(p), correcta: true },
        { id: 'z', texto: f(w), error: 'TAL-OTRA-LETRA', siFuera: `Bien empezar por abajo: z = ${f(w)}. Pero piden x: falta subir dos filas.` },
        { id: 'olvida', texto: f(olvida), error: 'TAL-OLVIDA-TERMINO', siFuera: `Bien y = ${f(q)} y z = ${f(w)}. Pero en la primera fila también está ${mono(c, 'z')}; sin él, x sale ${f(olvida)}.` },
        { id: 'signo', texto: f(signo), error: 'AL16', siFuera: `Bien reemplazar y y z. Pero al pasarlos al otro lado cambian de signo; sin cambiarlo, x sale ${f(signo)}.` },
      ]),
      solucion: { texto: 'De abajo hacia arriba: z, después y, al final x.', ecuacion: [`z = ${f(m)}/${f(k)} = ${f(w)}`, SEP, `y = ${f(q)}`, SEP, `x = ${f(d)} − ${pn(b)}·${pn(q)} − ${pn(c)}·${pn(w)} = ${f(p)}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden ', x, ', que está en la primera fila.'] },
        { tipo: 'datos', texto: 'El sistema ya es una escalera: la última fila solo tiene z y la del medio, y y z.' },
        { tipo: 'regla', texto: 'En un sistema escalonado se halla primero la letra de la última fila y se sube, reemplazando lo hallado.' },
        { tipo: 'cuentas', texto: 'La última fila da z; la del medio, y.', ecuacion: [`${mono(k, 'z')} = ${f(m)}`, SEP, `z = ${f(w)}`, SEP, `${mono(e, 'y')} + ${pn(g)}·${pn(w)} = ${f(h)}`, SEP, `y = ${f(q)}`] },
        { tipo: 'cuentas', texto: 'La primera fila da x.', ecuacion: [`x + ${pn(b)}·${pn(q)} + ${pn(c)}·${pn(w)} = ${f(d)}`, SEP, `x = ${f(p)}`] },
      ],
      respuesta: [x, ' = ', X(f(p))],
      _v: { tipo: 'escalonado', F: [[1, b, c], [0, e, g], [0, 0, k]], d: [d, h, m] },
    };
  }
  function casoEliminarX(r) {
    const b1 = r.noCero(-3, 3), c1 = r.noCero(-3, 3), d1 = r.noCero(-6, 9), a2 = r.ent(2, 4), b2 = r.noCero(-4, 5), c2 = r.noCero(-4, 5), d2 = r.noCero(-9, 12);
    const B = b2 - a2 * b1, C = c2 - a2 * c1, D = d2 - a2 * d1;
    if (!B || !C || b2 + a2 * b1 === 0 || c2 + a2 * c1 === 0 || c2 === c1 || D === d2 - d1) return null;
    const fila = (bb, cc, dd) => plano(ecYZ(bb, cc, dd));
    return {
      pregunta: ['A la fila ', ...ec([a2, b2, c2], d2), ' se le resta ', f(a2), ' veces la fila ', ...ec([1, b1, c1], d1), ' para quitar la ', x, '. ¿Qué fila queda?'],
      datos: [DD.gauss],
      opciones: distintas([
        { id: 'c', texto: fila(B, C, D), correcta: true },
        { id: 'total', texto: fila(B, C, d2 - d1), error: 'AL18', siFuera: `Bien con y y con z. Pero el total también se multiplica: ${f(d2)} − ${f(a2)}·${pn(d1)} = ${f(D)}, no ${f(d2 - d1)}.` },
        { id: 'parte', texto: fila(B, c2 - c1, D), error: 'TAL-SOLO-Y', siFuera: `Bien con y y con el total. Pero z también va por ${f(a2)}: ${f(c2)} − ${f(a2)}·${pn(c1)} = ${f(C)}, no ${f(c2 - c1)}.` },
        { id: 'signo', texto: fila(b2 + a2 * b1, c2 + a2 * c1, d2 + a2 * d1), error: 'TAL-SIGNO-RESTA', siFuera: `Bien multiplicar la fila por ${f(a2)}. Pero se resta: sumando, con y queda ${f(b2 + a2 * b1)} y la x no se va.` },
      ]),
      solucion: { texto: `${f(a2)} veces la primera, entera, se resta de la segunda.`, ecuacion: [...ec([a2, a2 * b1, a2 * c1], a2 * d1), SEP, ...ecYZ(B, C, D)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la fila que queda: ya sin x.' },
        { tipo: 'datos', texto: `La segunda fila tiene ${f(a2)}x y la primera, x: ${f(a2)} veces la primera también tiene ${f(a2)}x.` },
        { tipo: 'regla', texto: 'Restar a una fila un múltiplo de otra, entera, total incluido, no cambia las soluciones.' },
        { tipo: 'cuentas', texto: `${f(a2)} veces la primera:`, ecuacion: [...ec([a2, a2 * b1, a2 * c1], a2 * d1)] },
        { tipo: 'cuentas', texto: 'Se resta, número con número:', ecuacion: [`${f(b2)} − ${pn(a2 * b1)} = ${f(B)}`, SEP, `${f(c2)} − ${pn(a2 * c1)} = ${f(C)}`, SEP, `${f(d2)} − ${pn(a2 * d1)} = ${f(D)}`] },
      ],
      respuesta: ecYZ(B, C, D),
      _v: { tipo: 'eliminarX', R1: [1, b1, c1, d1], R2: [a2, b2, c2, d2] },
    };
  }
  function casoPlanteo3(r) {
    const xx = r.ent(2, 12), yy = r.ent(2, 12), zz = r.ent(1, 8);
    const N = xx + yy + zz, S = xx + 2 * yy + 5 * zz, H = xx + 2 * yy;
    if (new Set([zz, 5 * zz, xx, yy]).size < 4) return null;
    return {
      pregunta: [`En una alcancía hay ${N} monedas de S/ 1, S/ 2 y S/ 5, que suman S/ ${S}. Las de S/ 1 y S/ 2, juntas, suman S/ ${H}. ¿Cuántas monedas de S/ 5 hay?`],
      datos: ['x, y, z: las monedas de S/ 1, de S/ 2 y de S/ 5', 'Cada dato del enunciado se escribe como una ecuación', DD.gauss],
      opciones: distintas([
        { id: 'c', texto: f(zz), correcta: true },
        { id: 'soles', texto: f(5 * zz), error: 'TAL-MONEDAS-SOLES', siFuera: `Bien restar: las de S/ 5 juntan ${S} − ${H} = ${5 * zz} soles. Pero piden monedas: cada una vale 5.` },
        { id: 'x', texto: f(xx), error: 'TAL-PIDE-OTRA', siFuera: `Bien resolver: hay ${xx} monedas de S/ 1. Pero piden las de S/ 5.` },
        { id: 'y', texto: f(yy), error: 'TAL-PIDE-OTRA', siFuera: `Bien resolver: hay ${yy} monedas de S/ 2. Pero piden las de S/ 5.` },
      ]),
      solucion: { texto: 'La fila de los soles menos la de S/ 1 y S/ 2 deja solo la z.', ecuacion: [`5z = ${S} − ${H} = ${5 * zz}`, SEP, `z = ${zz}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántas monedas de S/ 5 hay: z.' },
        { tipo: 'datos', texto: 'Hay tres datos: cuántas monedas, cuántos soles y cuántos soles juntan las de S/ 1 y S/ 2.' },
        { tipo: 'regla', texto: 'Cada dato es una fila; restando filas enteras se quitan letras.' },
        { tipo: 'cuentas', texto: 'Las tres filas:', ecuacion: [...ec([1, 1, 1], N), SEP, ...ec([1, 2, 5], S), SEP, ...ec([1, 2, 0], H)] },
        { tipo: 'cuentas', texto: 'La segunda menos la tercera:', ecuacion: [`5z = ${S} − ${H} = ${5 * zz}`, SEP, `z = ${zz}`] },
      ],
      respuesta: [Z(f(zz)), zz === 1 ? ' moneda de S/ 5' : ' monedas de S/ 5'],
      _v: { tipo: 'planteo3', N, S, H },
    };
  }
  const TIPOS5 = [casoTerna, casoEscalonado, casoEliminarX, casoPlanteo3];

  // Ejemplos de la idea 5. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: E, C,
  // A, D, B.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Comprobar una terna',
      enunciado: ['¿La terna (1; 2; 3) es solución del sistema ', ...ec([1, 1, 1], 6), '; ', ...ec([1, -1, 1], 2), '; ', ...ec([2, 1, -1], 1), '?'], datos: [DD.terna],
      solucion: [{ texto: 'Se reemplaza en las tres:', ecuacion: ['1 + 2 + 3 = 6', SEP, '1 − 2 + 3 = 2', SEP, '2·1 + 2 − 3 = 1'] }],
      respuesta: ['Sí: cumple las tres'] },
    { nivel: 1, titulo: 'Subir la escalera',
      enunciado: ['¿Cuánto vale ', x, ' en el sistema ', ...ec([1, 1, 1], 9), '; ', ...ec([0, 1, 1], 7), '; ', z, ' = 4?'], datos: [DD.escalonar],
      solucion: [{ texto: 'De abajo hacia arriba: z = 4, y en la del medio, y = 3.', ecuacion: ['y + 4 = 7', SEP, 'y = 3'] },
        { texto: 'En la primera:', ecuacion: ['x + 3 + 4 = 9', SEP, 'x = 2'] }],
      respuesta: [x, ' = ', X('2')] },
    { nivel: 1, titulo: 'Quitar la x',
      enunciado: ['¿Qué fila queda al restar la fila ', ...ec([1, 1, 1], 5), ' de la fila ', ...ec([1, 2, 3], 10), '?'], datos: [DD.gauss],
      solucion: [{ texto: 'Se resta número con número, total incluido:', ecuacion: ['(x + 2y + 3z) − (x + y + z) = 10 − 5', SEP, ...ecYZ(1, 2, 5)] }],
      respuesta: ecYZ(1, 2, 5) },
    { nivel: 1, titulo: 'Otra alcancía',
      enunciado: ['Una alcancía tiene 10 monedas de S/ 1, S/ 2 y S/ 5, que suman S/ 25; las de S/ 1 y S/ 2 juntas suman S/ 10. ¿Cuántas monedas de S/ 5 hay?'],
      datos: ['x, y, z: las monedas de S/ 1, de S/ 2 y de S/ 5', DD.gauss],
      figura: OBJ('alcancia', { renglones: ['Monedas: 10', 'Suman: S/ 25', 'Las de S/ 1 y S/ 2: S/ 10'] }),
      solucion: [{ texto: 'La fila de los soles menos la de las monedas chicas:', ecuacion: ['(x + 2y + 5z) − (x + 2y) = 25 − 10', SEP, '5z = 15', SEP, 'z = 3'] }],
      respuesta: [Z('3'), ' monedas'] },
    { nivel: 1, titulo: 'Una fila imposible',
      enunciado: ['Al escalonar un sistema de tres ecuaciones, la última fila queda 0 = 3. ¿Cuántas ternas lo cumplen?'], datos: [DD.escalera3],
      solucion: [{ texto: '0 = 3 es falso con cualquier terna: el sistema no tiene solución.' }],
      respuesta: ['Ninguna terna'] },
    { nivel: 2, titulo: 'Gauss completo',
      enunciado: ['Resuelve el sistema ', ...ec([1, 1, 1], 6), '; ', ...ec([2, 1, -1], 1), '; ', ...ec([1, -1, 2], 5), '.'], datos: [DD.gauss, DD.escalonar],
      solucion: [{ texto: 'Se quita x: segunda menos 2 veces la primera, y tercera menos la primera.', ecuacion: ['−y − 3z = −11', SEP, '−2y + z = −1'] },
        { texto: 'Se quita y: la segunda nueva por 2, y se le resta la tercera.', ecuacion: ['−7z = −21', SEP, 'z = 3'] },
        { texto: 'Se sube:', ecuacion: ['−y − 9 = −11', SEP, 'y = 2', SEP, 'x = 6 − 2 − 3 = 1'] }],
      respuesta: ['(', X('1'), '; ', Y('2'), '; ', Z('3'), ')'] },
    { nivel: 2, titulo: 'Tres números',
      enunciado: ['Tres números suman 20. El primero es el doble del segundo, y el tercero es 4 más que el segundo. ¿Cuál es el primero?'], datos: ['Cada dato del enunciado se escribe como una ecuación', DD.sustituir],
      solucion: [{ texto: 'Con x, y, z los números: x + y + z = 20, x = 2y y z = y + 4. Se reemplaza:', ecuacion: ['2y + y + (y + 4) = 20', SEP, '4y = 16', SEP, 'y = 4'] },
        { texto: 'Entonces:', ecuacion: ['x = 2·4 = 8'] }],
      respuesta: [X('8')] },
    { nivel: 2, titulo: 'Con un múltiplo',
      enunciado: ['¿Qué fila queda al restar 3 veces la fila ', ...ec([1, 2, -1], 3), ' de la fila ', ...ec([3, 1, 2], 13), '?'], datos: [DD.gauss],
      solucion: [{ texto: '3 veces la primera, entera:', ecuacion: ['3x + 6y − 3z = 9'] },
        { texto: 'Se resta columna por columna: x, y, z y el total.', ecuacion: ['x: 3 − 3 = 0', SEP, 'y: 1 − 6 = −5', SEP, 'z: 2 − (−3) = 5', SEP, 'total: 13 − 9 = 4'] }],
      respuesta: ecYZ(-5, 5, 4) },
    { nivel: 2, titulo: 'Sumar las tres',
      enunciado: ['Si ', ...ec([1, 1], 7), '; ', ...ec([0, 1, 1], 9), '; ', ...ec([1, 0, 1], 8), ', ¿cuánto vale ', x, ' + ', y, ' + ', z, '?'], datos: [DD.sumar],
      solucion: [{ texto: 'Se suman las tres: cada letra aparece dos veces.', ecuacion: ['2x + 2y + 2z = 24'] },
        { texto: 'Se divide entre 2:', ecuacion: ['x + y + z = 12'] }],
      respuesta: ['12'] },
    { nivel: 2, titulo: 'Dos datos, tres letras',
      enunciado: ['¿El sistema ', ...ec([1, 1, 1], 10), '; ', ...ec([1, -1], 2), ' tiene una sola terna?'], datos: [DD.terna],
      solucion: [{ texto: 'Hay dos ecuaciones y tres letras: con cada z sale un par x, y. Por ejemplo:', ecuacion: ['6 + 4 + 0 = 10', SEP, '5 + 3 + 2 = 10'] },
        { texto: '(6; 4; 0) y (5; 3; 2) cumplen las dos.' }],
      respuesta: ['No: infinitas ternas'] },
    { nivel: 3, titulo: 'Monedas de tres valores',
      enunciado: ['Una alcancía tiene 30 monedas de S/ 1, S/ 2 y S/ 5 que suman S/ 77. Hay tantas de S/ 2 como de S/ 1 y de S/ 5 juntas. ¿Cuántas monedas de S/ 5 hay?'],
      alternativas: ['15', '7', '32', '40', '8'],
      datos: ['x, y, z: las monedas de S/ 1, de S/ 2 y de S/ 5', 'Cada dato del enunciado se escribe como una ecuación', DD.gauss],
      solucion: [
        { texto: 'Como y = x + z, el total de monedas es el doble de y:', ecuacion: ['2y = 30', SEP, 'y = 15', SEP, 'x + z = 15'] },
        { texto: 'Los soles:', ecuacion: ['x + 2·15 + 5z = 77', SEP, 'x + 5z = 47'] },
        { texto: 'Se resta x + z = 15:', ecuacion: ['4z = 32', SEP, 'z = 8', SEP, 'x = 7'] },
        { texto: ['La ', letra('A'), ' da las de S/ 2, y la ', letra('B'), ', las de S/ 1. La ', letra('C'), ' no divide: 4z = 32. La ', letra('D'), ' da los soles de las de S/ 5: 5·8.'] },
      ],
      respuesta: [letra('E'), ', ', Z('8')] },
    { nivel: 3, titulo: 'Una suma de las tres',
      enunciado: ['Si ', ...ec([1, 2, 3], 14), '; ', ...ec([2, 1, 1], 7), '; ', ...ec([3, 3, 2], 15), ', ¿cuánto vale ', x, ' + ', y, ' + ', z, '?'],
      alternativas: ['12', '3', '6', '36', '18'],
      datos: [DD.sumar],
      solucion: [
        { texto: 'Se suman las tres: cada letra junta 6.', ecuacion: ['6x + 6y + 6z = 36', SEP, 'x + y + z = 6'] },
        { texto: ['La ', letra('D'), ' no divide. La ', letra('A'), ' divide entre 3, y la ', letra('E'), ', entre 2.'] },
        { texto: ['La ', letra('B'), ' da solo z, que es 3: la terna es (1; 2; 3).'] },
      ],
      respuesta: [letra('C'), ', ', '6'] },
    { nivel: 3, titulo: 'El producto de la terna',
      enunciado: ['Si (', x, '; ', y, '; ', z, ') cumple ', ...ec([1, 1, 1], 2), '; ', ...ec([1, -1, 1], 6), '; ', ...ec([1, 1, -1], 0), ', ¿cuánto vale el producto de x, y, z?'],
      alternativas: ['−6', '6', '2', '−2', '3'],
      datos: [DD.gauss, DD.terna],
      solucion: [
        { texto: 'Primera menos segunda, y primera menos tercera:', ecuacion: ['2y = −4', SEP, 'y = −2', SEP, '2z = 2', SEP, 'z = 1'] },
        { texto: 'En la primera:', ecuacion: ['x − 2 + 1 = 2', SEP, 'x = 3', SEP, '3·(−2)·1 = −6'] },
        { texto: ['La ', letra('B'), ' pierde el signo de y. La ', letra('C'), ' suma: 3 − 2 + 1. La ', letra('D'), ' da solo y, y la ', letra('E'), ', solo x.'] },
      ],
      respuesta: [letra('A'), ', ', '−6'] },
    { nivel: 3, titulo: 'Una fila que sobra',
      enunciado: ['¿Cuántas ternas cumplen el sistema ', ...ec([1, 1, 1], 4), '; ', ...ec([1, -1], 1), '; ', ...ec([2, 0, 1], 5), '?'],
      alternativas: ['Una sola', 'Ninguna', 'Tres', 'Infinitas', 'Solo (0; 0; 0)'],
      // DD.clasificar habla de Δ, que es de 2 × 2: aquí va la regla de la escalera (auditoría, 3 dic).
      datos: [DD.gauss, DD.escalera3],
      solucion: [
        { texto: 'La primera más la segunda da la tercera:', ecuacion: ['(x + y + z) + (x − y) = 4 + 1', SEP, '2x + z = 5'] },
        { texto: 'Al restarle esa suma a la tercera queda 0 = 0: la tercera no agrega nada, y quedan dos ecuaciones para tres letras. (1; 0; 3) y (2; 1; 1) cumplen las tres.' },
        { texto: ['La ', letra('A'), ' cuenta tres ecuaciones y espera una terna. La ', letra('B'), ' lee 0 = 0 como falso. La ', letra('C'), ' cuenta las ecuaciones. La ', letra('E'), ' no cumple la primera: da 0, no 4.'] },
      ],
      respuesta: [letra('D'), ', ', 'infinitas'] },
    { nivel: 3, titulo: 'Cuadernos, lapiceros y borradores',
      enunciado: ['2 cuadernos, 1 lapicero y 3 borradores cuestan S/ 17; 1 cuaderno, 2 lapiceros y 1 borrador, S/ 12; 3 cuadernos y 2 borradores, S/ 16. ¿Cuánto cuesta un lapicero?'],
      alternativas: ['4', '3', '2', '9', '6'],
      datos: ['x, y, z: los precios de un cuaderno, un lapicero y un borrador', DD.gauss],
      solucion: [
        { texto: 'Las filas:', ecuacion: [...ec([2, 1, 3], 17), SEP, ...ec([1, 2, 1], 12), SEP, ...ec([3, 0, 2], 16)] },
        { texto: 'Se quita y: la primera por 2 menos la segunda.', ecuacion: ['3x + 5z = 22'] },
        { texto: 'Con 3x + 2z = 16, se restan:', ecuacion: ['3z = 6', SEP, 'z = 2', SEP, 'x = 4', SEP, 'y = (12 − 4 − 2)/2 = 3'] },
        { texto: ['La ', letra('A'), ' da el cuaderno, y la ', letra('C'), ', el borrador. La ', letra('D'), ' suma los tres precios. La ', letra('E'), ' da lo que cuestan 2 lapiceros.'] },
      ],
      respuesta: [letra('B'), ', ', Y('S/ 3')] },
  ];

  // «En el mundo» de la idea 5. Buscado en la web el 3 dic: Nueve capítulos del arte matemático, capítulo 8 (fangcheng),
  // problema 1: 3, 2 y 1 atados dan 39 medidas; 2, 3 y 1, 34; 1, 2 y 3, 26; respuesta 9¼, 4¼ y 2¾ (MacTutor, «Nine chapters
  // on the Mathematical art»). Rehecho: 3·37/4 + 2·17/4 + 11/4 = 39; 2·37/4 + 3·17/4 + 11/4 = 34; 37/4 + 2·17/4 + 3·11/4 = 26.
  // La pregunta: 3·(2x + 3y + z) − 2·(3x + 2y + z) = 5y + z y 3·34 − 2·39 = 24.
  const MUNDO_5 = {
    hecho: 'Hace unos dos mil años, en China, ya se escalonaba',
    parrafos: [
      ['Los Nueve capítulos del arte matemático, un libro chino de hace unos dos mil años, propone en su capítulo octavo un problema con tres clases de grano. Con x, y, z las medidas que da un atado de cada clase, dice:',
        { linea: ['3x + 2y + z = 39   ;   2x + 3y + z = 34   ;   x + 2y + 3z = 26'] }],
      'Los calculistas ponían los números en columnas de varillas sobre un tablero y restaban una columna de otra hasta dejar una sola cantidad, como en el método de Gauss, unos 1800 años antes de él. Así llegaban a la respuesta del libro: 37/4, 17/4 y 11/4 medidas.',
    ],
    pregunta: {
      texto: 'Para quitar la x de 2x + 3y + z = 34 con 3x + 2y + z = 39, la segunda se multiplica por 3 y se le resta la primera por 2. ¿Qué fila queda?',
      opciones: [
        { id: 'c', texto: '5y + z = 24', correcta: true },
        { id: 'total', texto: '5y + z = −5', error: 'AL18', siFuera: 'Bien multiplicar x, y y z. Pero los totales también van por 3 y por 2: 34 − 39 da −5; lo correcto es 3·34 − 2·39.' },
        { id: 'sin', texto: '−x + y = −5', error: 'TAL-RESTA-SIEMPRE', siFuera: 'Bien restar las filas. Pero sin multiplicarlas, la x no se va: 2x − 3x deja −x.' },
      ],
      porque: 'Las dos filas tienen que llevar el mismo número de x, 6, y se restan enteras: 9y − 4y = 5y, 3z − 2z = z y 3·34 − 2·39 = 24.',
    },
    fuente: 'Nueve capítulos del arte matemático, capítulo 8, problema 1; MacTutor, «Nine chapters on the Mathematical art».',
    voz: 'Esto pasó de verdad: Gauss llegó mucho después.',
  };

  // El juego: las tres filas de la alcancía; se elige qué fila se le resta a cuál.
  const FA = [[1, 1, 1, 12], [1, 2, 5, 30], [1, 2, 0, 15]];
  const restaFilas = v => FA[v.arriba - 1].map((w, i) => w - FA[v.abajo - 1][i]);
  const letrasDe = R => R.slice(0, 3).filter(w => w !== 0).length;
  const juego5 = v => {
    const R = restaFilas(v);
    // Las tres filas siempre a la vista (lector en frío, 3 dic: la fila 3 no se veía entera) y debajo, la resta elegida.
    const resta = v.arriba === v.abajo ? ['', '', '', ''] : [...R.slice(0, 3).map((w, i) => ({ t: f(w), color: ['o', 'i', 'f'][i] })), { t: f(R[3]), fuerte: true }];
    return TABLA([...FA.map(F => filaT(F.slice(0, 3), F[3])), resta],
      { columnas: ['x', 'y', 'z', 'total'], colorCol: ['o', 'i', 'f', null],
        extra: { rotulosFila: ['F1', 'F2', 'F3', v.arriba === v.abajo ? '' : `F${v.arriba} − F${v.abajo}`], separador: { fila: 3 }, alt: v.arriba === v.abajo ? 'Las tres filas de la alcancía' : `F${v.arriba} menos F${v.abajo}: ${plano(ec(R.slice(0, 3), R[3]))}` } }).datos;
  };
  const FILAS_OP = [1, 2, 3].map(n => ({ valor: n, texto: `F${n}` }));
  const FP = [[1, 1, 1, 6], [2, 2, 2, 12], [1, -1, 1, 2]];
  const tablaFP = (extra = []) => TABLA([...FP.map(F => filaT(F.slice(0, 3), F[3])), ...extra.map(F => filaT(F.slice(0, 3), F[3], F[4]))],
    { columnas: ['x', 'y', 'z', 'total'], colorCol: ['o', 'i', 'f', null], extra: { rotulosFila: ['F1', 'F2', 'F3', ...extra.map(F => F[5])], separador: { fila: 3 }, alt: 'Las filas x + y + z = 6, 2x + 2y + 2z = 12 y x − y + z = 2' } });
  const gauss = {
    id: 'gauss',
    titulo: 'Tres incógnitas: Gauss',
    pregunta: '¿Cómo se resuelve un sistema con tres incógnitas?',
    temas: ['Sistemas 3x3', 'Método de Gauss'],
    pieza: 'alg-tabla',
    aprendizaje: 'Con tres incógnitas se escalona: se quita x de dos filas, después y, y se resuelve de abajo hacia arriba.',
    actividad: 'Restar filas de la alcancía hasta que una quede con una sola letra.',
    // Lee: la alcancía, las tres letras y las filas; no dice qué pasa si una fila repite a otra (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La alcancía de la tienda', texto: 'Al cerrar la tienda, la dueña cuenta su alcancía: hay 12 monedas de S/ 1, S/ 2 y S/ 5, que suman S/ 30. Las de S/ 1 y S/ 2, juntas, suman S/ 15.',
          pieza: 'alg-sistema', dibujo: OBJ('alcancia', { renglones: ['Monedas: 12', 'Suman: S/ 30', 'Las de S/ 1 y S/ 2: S/ 15'] }) },
        { titulo: 'Tres letras', texto: ['Con ', x, ' las monedas de S/ 1, ', y, ' las de S/ 2 y ', z, ' las de S/ 5, cada dato es una ecuación. La respuesta es una terna (x; y; z). En las tablas, las ecuaciones son las filas F1, F2 y F3, en este orden.'],
          ecuacion: [...ec([1, 1, 1], 12), SEP, ...ec([1, 2, 5], 30), SEP, ...ec([1, 2, 0], 15)] },
        { titulo: 'Qué mirar al jugar', texto: 'Elige qué fila le restas a cuál, enteras. Mira cuántas letras quedan en la fila de abajo.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Las tres filas de la alcancía. Elige una fila y réstale otra, entera.',
      mision: {
        texto: 'Consigue una fila con una sola letra.',
        logrado: v => v.arriba !== v.abajo && letrasDe(restaFilas(v)) === 1,
        bien: 'Listo: F2 y F3 solo cambian en las monedas de S/ 5: su resta deja z.',
      },
      voz: '¿Qué fila tiene casi lo mismo que otra?',
      leyenda: [{ s: x, t: 'las monedas de S/ 1' }, { s: y, t: 'las monedas de S/ 2' }, { s: z, t: 'las monedas de S/ 5' }, { s: 'F1, F2, F3', t: 'las filas 1, 2 y 3' }],
      controles: [
        { id: 'arriba', etiqueta: 'A esta fila', opciones: FILAS_OP, inicio: 2 },
        { id: 'abajo', etiqueta: 'le resto', opciones: FILAS_OP, inicio: 1 },
      ],
      dibujo: v => ({ datos: juego5(v), estado: {} }),
      lectura: v => { if (v.arriba === v.abajo) return ['Elige dos filas distintas']; const R = restaFilas(v); return ['Queda ', ...ec(R.slice(0, 3), R[3]), `: ${letrasDe(R)} ${letrasDe(R) === 1 ? 'letra' : 'letras'}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Otro sistema: ', ...ec(FP[0].slice(0, 3), 6), '; ', ...ec(FP[1].slice(0, 3), 12), '; ', ...ec(FP[2].slice(0, 3), 2), '. ¿Cuántas ternas (', x, '; ', y, '; ', z, ') lo cumplen?'],
      // Solo la propiedad: «2·6 = 12» ya decía que la fila 2 es la fila 1 por 2 (lección 12).
      datos: ['2·(x + y + z) = 2x + 2y + 2z'],
      voz: 'Compara la segunda fila con la primera.',
      opciones: [
        { id: 'c', texto: 'Infinitas ternas', correcta: true },
        { id: 'una', texto: 'Una sola terna', error: 'TAL-CUENTA-ECUACIONES', siFuera: 'Bien contar tres ecuaciones para tres letras. Pero la segunda es la primera por 2: no es un dato nuevo.' },
        { id: 'ninguna', texto: 'Ninguna terna', error: 'TAL-CERO-FALSO', siFuera: 'Bien ver que algo se anula. Pero queda 0 = 0, que siempre es cierto: no hay contradicción.' },
        { id: 'ceros', texto: 'Solo (0; 0; 0)', error: 'TAL-CEROS', siFuera: 'Bien ver que las letras se van. Pero eso no dice que valgan 0: con (0; 0; 0) la primera da 0, no 6.' },
      ],
      dibujo: tablaFP(),
      revelar: tablaFP([[0, 0, 0, 0, undefined, 'F2 − 2F1'], [0, -2, 0, -4, undefined, 'F3 − F1']]),
      coincide: 'Coincide: la fila 2 no agrega nada, y con dos ecuaciones para tres letras quedan infinitas ternas.',
      noCoincide: 'Revisemos: la fila 2 menos 2 veces la fila 1 da 0 = 0. Quedan dos ecuaciones para tres letras: infinitas ternas, como (1; 2; 3) y (4; 2; 0).',
    },
    mira: {
      haz: ['Resta la fila 1 a la fila 3', 'Pon y = 2 en la fila 1', 'Mira qué fila no aporta'],
      pieza: 'alg-tabla',
      // Rótulos cortos (F1, F2, F3): «fila 2 − 2·fila 1» no cabía en la columna de rótulos y se montaba sobre la tabla.
      datos: tablaFP([[0, 0, 0, 0, 1, 'F2 − 2F1'], [0, -2, 0, -4, 2, 'F3 − F1']]).datos,
      voz: 'Restemos y miremos qué queda.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La fila 2 menos 2 veces la fila 1 (en la tabla, F2 − 2F1): todo se va y queda 0 = 0. No aporta nada.', ecuacion: ['(2x + 2y + 2z) − 2(x + y + z) = 12 − 2·6', SEP, '0 = 0'] },
        { estado: { corte: 2 }, texto: 'Quedan dos ecuaciones para tres letras. La fila 3 menos la fila 1 (F3 − F1) da y = 2.', ecuacion: ['(x − y + z) − (x + y + z) = 2 − 6', SEP, '−2y = −4', SEP, 'y = 2'] },
        { estado: { corte: 2 }, texto: 'Con y = 2, la fila 1 pide x + z = 4: (1; 2; 3) y (4; 2; 0) la cumplen, y muchas ternas más.', ecuacion: ['1 + 2 + 3 = 6', SEP, '4 + 2 + 0 = 6', SEP, '1 − 2 + 3 = 2'] },
        { estado: { corte: 2, final: true }, texto: 'Tres ecuaciones no aseguran una sola terna: hace falta que ninguna salga de las otras, multiplicando una o juntando dos.' },
      ],
    },
    regla: {
      // El texto dice lo que hace la tabla: F2 − F1 quita x de la segunda; F3 − F2 deja una sola letra en la tercera (lector
      // en frío, 3 dic: antes decía «con la primera se quita x de las otras dos» y la tabla hacía otra cosa).
      texto: 'Método de Gauss: las ecuaciones van en filas. A una fila se le resta un múltiplo de otra, entero, total incluido, hasta formar una escalera: arriba una fila con las tres letras, después una sin x y abajo una con una sola letra. Se resuelve de abajo hacia arriba y la terna se comprueba en las tres.',
      ecuacion: [...ec([1, 1, 1], 12), SEP, ...ec([0, 1, 4], 18), SEP, ...ec([0, 0, 5], 15), SEP, '(', x, '; ', y, '; ', z, ') = (3; 6; 3)'],
      // Rouché sin rangos, sin afirmar algo falso: una fila 0 = 0 no basta para «infinitas» si otra da 0 = c (auditoría, 3 dic).
      condicion: 'cada fila se multiplica entera, total incluido, por un número que no es 0. Si al escalonar sale una fila 0 = c con c distinto de 0, no hay ninguna terna; si no sale ninguna así, pero sí una fila 0 = 0, hay infinitas.',
      voz: 'Una letra menos en cada escalón.',
      dibujo: { pieza: 'alg-tabla', datos: TABLA([filaT([1, 1, 1], 12), filaT([0, 1, 4], 18), filaT([0, 0, 5], 15)], { columnas: ['x', 'y', 'z', 'total'], colorCol: ['o', 'i', 'f', null],
        extra: { rotulosFila: ['F1', 'F2 − F1', 'F2 − F3'], alt: 'La alcancía escalonada: F1 es x + y + z = 12; F2 − F1 da y + 4z = 18; F2 − F3 da 5z = 15' } }).datos, estado: {} },
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'alg-tabla', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'alg-tabla', voz: 'Quita una letra en cada paso.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: sistemas no lineales (el corral de las alpacas) ----------
  // Objeto: el corral rectangular con 20 m de malla (Lee). Cambia: el largo x (de 5 a 9). · Permanece: el perímetro. ·
  // Progresa: el ancho y el área. · Se reserva: el largo menor que el ancho (la predicción: dos pares). · Debe verse: una
  // cuadrática puede dar dos raíces, y cada una da su par.
  // Errores: TAL-UNA-RAIZ (se queda con un solo par) · TAL-SIGNOS (agrega los pares con signo cambiado) · TAL-RECTA (cree
  // que hay infinitos, como en una recta) · TAL-SIGNO-CUADRATICA (cambia el signo de la suma al armar la cuadrática) ·
  // TAL-CRUZA-RAMAS (junta la x de una raíz con la y de la otra) · TAL-SIN-Y (da las raíces como pares con y = 0) ·
  // TAL-OLVIDA-MITAD · TAL-SIGNO · TAL-DOS-A, TAL-OLVIDA-4 (discriminante) · TAL-PROMEDIO, TAL-NEGATIVA (En el mundo). Hipótesis.
  // Escritura de una cuadrática y sus factores: «x² − x − 20», «(x + 4)(x − 5)».
  const term = (k, L) => (k === 0 ? '' : ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 && L ? '' : f(Math.abs(k))}${L}`);
  const cuad = (u, v) => `x²${term(u, 'x')}${term(v, '')}`;
  const fac = q => (q === 0 ? 'x' : `(x ${q < 0 ? '+' : '−'} ${f(Math.abs(q))})`);
  const menosK = n => (n === 0 ? 'k' : `k ${n < 0 ? '+' : '−'} ${f(Math.abs(n))}`);
  // Una ecuación en la prosa no se parte en dos renglones (espacios que no cortan).
  const pegada = t => t.replace(/ /g, '\u00a0');
  const pares = l => l.map(([p, q]) => par(p, q)).join(', ').replace(/, ([^,]*)$/, ' y $1');
  function casoSumaProducto(r) {
    const m = r.noCero(-5, 8), n = r.noCero(-5, 8);
    if (m >= n || m + n === 0) return null;
    const s = m + n, p = m * n;
    return {
      pregunta: ['¿Qué pares (', x, '; ', y, ') cumplen el sistema ', ...ec([1, 1], s), '; ', x, y, ` = ${f(p)}?`],
      datos: [DD.sustituir, DD.factorizar, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: pares([[m, n], [n, m]]), correcta: true },
        { id: 'una', texto: pares([[m, n]]), error: 'TAL-UNA-RAIZ', siFuera: `Bien hallar ${f(m)} y ${f(n)}. Pero ${par(n, m)} también cumple: suma ${f(s)} y multiplica ${f(p)}.` },
        { id: 'signo', texto: pares([[-m, -n], [-n, -m]]), error: 'TAL-SIGNO-CUADRATICA', siFuera: `Bien el producto: ${pn(-m)}·${pn(-n)} = ${f(p)}. Pero esos pares suman ${f(-s)}, no ${f(s)}.` },
        { id: 'cuatro', texto: pares([[m, n], [n, m], [-m, -n], [-n, -m]]), error: 'TAL-SIGNOS', siFuera: `Bien los dos primeros pares. Pero ${par(-m, -n)} suma ${f(-s)}, no ${f(s)}.` },
      ]),
      solucion: { texto: `Se reemplaza y = ${f(s)} − x en el producto; las raíces son ${f(m)} y ${f(n)}, y cada x da su y.`, ecuacion: [`x(${f(s)} − x) = ${f(p)}`, SEP, `${fac(m)}${fac(n)} = 0`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden todos los pares que cumplen las dos ecuaciones.' },
        { tipo: 'datos', texto: ['Una ecuación es lineal; la otra multiplica ', x, ' por ', y, '.'] },
        { tipo: 'regla', texto: 'Se despeja y en la lineal y se reemplaza: sale una ecuación de segundo grado. Cada raíz da su par.' },
        { tipo: 'cuentas', texto: `Con y = ${f(s)} − x:`, ecuacion: [`x(${f(s)} − x) = ${f(p)}`, SEP, `${cuad(-s, p)} = 0`, SEP, `${fac(m)}${fac(n)} = 0`] },
        { tipo: 'cuentas', texto: 'Cada raíz da su y:', ecuacion: [`x = ${f(m)}  →  y = ${f(n)}`, SEP, `x = ${f(n)}  →  y = ${f(m)}`] },
      ],
      respuesta: [pares([[m, n], [n, m]])],
      _v: { tipo: 'sumaProducto', s, p },
    };
  }
  function casoRectaParabola(r) {
    const x1 = r.ent(-4, 3), x2 = r.ent(-3, 4), c = r.ent(-3, 3);
    if (x1 >= x2 || x1 === -x2) return null;
    const m = x1 + x2, n = c - x1 * x2, y1 = x1 * x1 + c, y2 = x2 * x2 + c;
    if (y1 === y2 || (y1 === 0 && y2 === 0)) return null;
    const enLas = (p, q) => q === p * p + c && q === m * p + n;
    const opts = [[[x1, y2], [x2, y1]], [[x1, 0], [x2, 0]], [[-x1, y1], [-x2, y2]]];
    if (opts.some(l => l.every(([p, q]) => enLas(p, q)))) return null;
    const recta = `y = ${mono(m, 'x').replace(/^0x$/, '')}${m === 0 ? f(n) : n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${f(Math.abs(n))}`}`;
    const parab = `y = x²${c === 0 ? '' : ` ${c < 0 ? '−' : '+'} ${f(Math.abs(c))}`}`;
    const enRecta = (p, q) => `con x = ${f(p)} la recta da ${f(m * p + n)}, no ${f(q)}`;
    return {
      pregunta: [`¿En qué puntos se cortan la parábola ${pegada(parab)} y la recta ${pegada(recta)}?`],
      datos: [DD.sustituir, DD.factorizar, DD.productoCero],
      opciones: distintas([
        { id: 'c', texto: pares([[x1, y1], [x2, y2]]), correcta: true },
        { id: 'cruza', texto: pares(opts[0]), error: 'TAL-CRUZA-RAMAS', siFuera: `Bien las raíces ${f(x1)} y ${f(x2)}. Pero cada x lleva su propia y: ${enRecta(x1, y2)}.` },
        { id: 'sinY', texto: pares(opts[1]), error: 'TAL-SIN-Y', siFuera: `Bien las raíces ${f(x1)} y ${f(x2)}. Pero son los x de los puntos; falta su y: ${enRecta(x1, 0)}.` },
        { id: 'signo', texto: pares(opts[2]), error: 'TAL-SIGNO-CUADRATICA', siFuera: `Bien igualar las dos y. Pero al pasar ${mono(m, 'x')} cambia de signo; con las raíces ${f(-x1)} y ${f(-x2)}, ${enRecta(-x1, y1)}.` },
      ]),
      solucion: { texto: 'Se igualan las dos y; cada raíz da su punto.', ecuacion: [`${cuad(-m, c - n)} = 0`, SEP, `x = ${f(x1)} o x = ${f(x2)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los puntos que están en la parábola y en la recta a la vez.' },
        { tipo: 'datos', texto: `La parábola es ${parab} y la recta, ${recta}.` },
        { tipo: 'regla', texto: 'En un corte las dos y valen lo mismo: se igualan y sale una cuadrática. Cada raíz da su y.' },
        { tipo: 'cuentas', texto: 'Se igualan y se factoriza.', ecuacion: [`${cuad(-m, c - n)} = 0`, SEP, `${fac(x1)}${fac(x2)} = 0`] },
        { tipo: 'cuentas', texto: 'Cada x da su y en la parábola:', ecuacion: [`${pn(x1)}²${term(c, '')} = ${f(y1)}`, SEP, `${pn(x2)}²${term(c, '')} = ${f(y2)}`] },
      ],
      respuesta: [pares([[x1, y1], [x2, y2]])],
      _v: { tipo: 'rectaParabola', c, m, n },
    };
  }
  function casoCuadrados(r) {
    const a = r.ent(1, 9), b = r.ent(1, 9);
    if (a >= b) return null;
    const s = a + b, R = a * a + b * b, P = a * b;
    return {
      pregunta: ['Si ', x, ' + ', y, ` = ${s} y, además, `, { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, ` = ${R}, ¿cuánto vale `, x, y, '?'],
      datos: [DD.binomio],
      opciones: distintas([
        { id: 'c', texto: f(P), correcta: true },
        { id: 'mitad', texto: f(2 * P), error: 'TAL-OLVIDA-MITAD', siFuera: `Bien: (x + y)² − (x² + y²) = ${s * s} − ${R} = ${2 * P}. Pero eso es 2xy; falta dividir entre 2.` },
        { id: 'signo', texto: f(-P), error: 'TAL-SIGNO', siFuera: `Bien usar el cuadrado de la suma. Pero se resta al revés: ${R} − ${s * s} = ${f(-2 * P)}, y su mitad da ${f(-P)}.` },
        { id: 'suma', texto: f((s * s + R) / 2), error: 'TAL-SIGNO-SUMA', siFuera: `Bien elevar la suma al cuadrado: ${s * s}. Pero x² + y² se resta, no se suma: (${s * s} + ${R})/2 = ${f((s * s + R) / 2)}.` },
      ]),
      solucion: { texto: '(x + y)² junta x² + y² y 2xy: se resta y se divide entre 2.', ecuacion: [`${s}² = ${R} + 2xy`, SEP, `2xy = ${2 * P}`, SEP, `xy = ${P}`] },
      pasos: [
        { tipo: 'pide', texto: ['Piden el producto ', x, y, ', sin hallar cada letra.'] },
        { tipo: 'datos', texto: `Se sabe la suma, ${s}, y la suma de los cuadrados, ${R}.` },
        { tipo: 'regla', texto: '(x + y)² = x² + 2xy + y²: el cuadrado de la suma contiene a los dos datos y al producto.' },
        { tipo: 'cuentas', texto: 'Se reemplaza y se despeja xy.', ecuacion: [`${s}² = ${R} + 2xy`, SEP, `2xy = ${s * s} − ${R} = ${2 * P}`, SEP, `xy = ${P}`] },
        { tipo: 'sentido', texto: `Los números ${a} y ${b} lo cumplen: suman ${s}, sus cuadrados suman ${R} y su producto es ${P}.` },
      ],
      respuesta: [x, y, ` = ${P}`],
      _v: { tipo: 'cuadrados', s, R },
    };
  }
  function casoTangente(r) {
    const m = 2 * r.noCero(-3, 3), n = r.ent(-4, 4), K = n + (m * m) / 4;
    const recta = `y = ${mono(m, 'x')}${n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${f(Math.abs(n))}`}`;
    return {
      pregunta: [`¿Para qué valor de k la recta ${pegada(recta)} toca a la parábola ${pegada('y = x² + k')} en un solo punto?`],
      datos: [DD.discriminante, 'k es un número'],
      opciones: distintas([
        { id: 'c', texto: f(K), correcta: true },
        { id: 'dosA', texto: f(n + (m * m) / 2), error: 'TAL-DOS-A', siFuera: `Bien igualar el discriminante a 0. Pero es u² − 4v: con ${f(m * m)} − 2(${menosK(n)}) = 0 sale ${f(n + (m * m) / 2)}.` },
        { id: 'sin4', texto: f(n + m * m), error: 'TAL-OLVIDA-4', siFuera: `Bien un solo punto: discriminante 0. Pero falta el 4: con ${f(m * m)} − (${menosK(n)}) = 0 sale ${f(n + m * m)}.` },
        { id: 'signo', texto: f(n - (m * m) / 4), error: 'TAL-SIGNO', siFuera: `Bien el discriminante. Pero al despejar, ${menosK(n)} = ${f((m * m) / 4)}: con el signo cambiado sale ${f(n - (m * m) / 4)}.` },
      ]),
      solucion: { texto: 'Un solo punto: la cuadrática que sale tiene una sola raíz, con discriminante 0.', ecuacion: [`x²${term(-m, 'x')} + ${n === 0 ? 'k' : `(${menosK(n)})`} = 0`, SEP, `${pn(m)}² − 4(${menosK(n)}) = 0`, SEP, `k = ${f(K)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el k con el que recta y parábola tienen un solo punto común.' },
        { tipo: 'datos', texto: `La recta es ${recta}; la parábola, y = x² + k.` },
        { tipo: 'regla', texto: 'Se igualan las y: sale una cuadrática. Un solo punto común es una sola raíz: discriminante 0.' },
        { tipo: 'cuentas', texto: 'Se igualan y se ordena:', ecuacion: [`x² + k = ${mono(m, 'x')}${n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${f(Math.abs(n))}`}`, SEP, `x²${term(-m, 'x')} + ${n === 0 ? 'k' : `(${menosK(n)})`} = 0`] },
        { tipo: 'cuentas', texto: 'Discriminante 0:', ecuacion: [`${pn(m)}² − 4(${menosK(n)}) = 0`, SEP, `${menosK(n)} = ${f((m * m) / 4)}`, SEP, `k = ${f(K)}`] },
      ],
      respuesta: [`k = ${f(K)}`],
      _v: { tipo: 'tangente', m, n },
    };
  }
  const TIPOS6 = [casoSumaProducto, casoRectaParabola, casoCuadrados, casoTangente];

  // Ejemplos de la idea 6. Cuentas rehechas aparte (scratchpad e13/algebra/cuentas-ejemplos.js). Letras de nivel 3: A, D,
  // B, E, C.
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Suma y producto',
      enunciado: ['¿Qué pares (', x, '; ', y, ') cumplen ', ...ec([1, 1], 7), '; ', x, y, ' = 12?'], datos: [DD.sustituir, DD.factorizar],
      solucion: [{ texto: 'Con y = 7 − x:', ecuacion: ['x(7 − x) = 12', SEP, 'x² − 7x + 12 = 0', SEP, '(x − 3)(x − 4) = 0'] },
        { texto: 'Cada raíz da su y: x = 3 con y = 4, y x = 4 con y = 3.' }],
      respuesta: ['(3; 4) y (4; 3)'] },
    { nivel: 1, titulo: '¿Es solución?',
      enunciado: ['¿El par (2; 3) cumple el sistema ', { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, ' = 13; ', ...ec([1, -1], -1), '?'], datos: [DD.solucion],
      solucion: [{ texto: 'Se reemplaza en las dos:', ecuacion: ['2² + 3² = 13', SEP, '2 − 3 = −1'] }],
      respuesta: ['Sí: cumple las dos'] },
    { nivel: 1, titulo: 'Una y = x²',
      // Colores de x e y en el enunciado, y la factorización antes de los valores de x (lector en frío, 3 dic).
      enunciado: ['¿En qué puntos se cortan ', y, ' = ', { sup: [x, '2'] }, ' y la recta ', y, ' = 4?'], datos: ['a² − b² = (a − b)(a + b)', DD.productoCero],
      solucion: [{ texto: 'Se igualan: x² = 4. Se pasa el 4 y se factoriza:', ecuacion: ['x² − 4 = 0', SEP, '(x − 2)(x + 2) = 0'] },
        { texto: 'Un factor vale 0: x es 2 o −2. Los dos puntos tienen y = 4.', ecuacion: ['x = 2', SEP, 'x = −2'] }],
      respuesta: ['(−2; 4) y (2; 4)'] },
    { nivel: 1, titulo: 'El corral cuadrado',
      enunciado: ['Un corral rectangular usa 20 m de malla y tiene 25 m² de pasto. ¿Cuánto miden sus lados?'],
      datos: ['x: el largo; y: el ancho, en metros', 'Perímetro: 2x + 2y; área: xy', DD.factorizar],
      figura: OBJ('corral', { largo: 5, ancho: 5, rotuloLargo: 'x = ?', rotuloAncho: 'y = ?' }),
      solucion: [{ texto: 'La malla y el pasto dan dos ecuaciones; con y = 10 − x sale una cuadrática:', ecuacion: ['x + y = 10', SEP, 'xy = 25', SEP, 'x² − 10x + 25 = 0', SEP, '(x − 5)(x − 5) = 0'] },
        { texto: 'Una sola raíz: x = 5 e y = 5. Es un cuadrado.' }],
      respuesta: [X('5 m'), ' y ', Y('5 m')] },
    { nivel: 1, titulo: 'Sin puntos comunes',
      enunciado: ['¿Cuántos puntos comunes tienen ', y, ' = ', { sup: [x, '2'] }, ' + 3 y la recta ', y, ' = 1?'], datos: ['El cuadrado de un número real nunca es negativo'],
      solucion: [{ texto: 'Se igualan: x² + 3 = 1, o sea x² = −2.' }, { texto: 'Ningún número real al cuadrado da −2.' }],
      respuesta: ['Ninguno'] },
    { nivel: 2, titulo: 'Cuadrados y suma',
      enunciado: ['¿Qué pares cumplen ', { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, ' = 25; ', ...ec([1, 1], 7), '?'], datos: [DD.sustituir, DD.binomio, DD.factorizar],
      solucion: [{ texto: 'Con y = 7 − x:', ecuacion: ['x² + (7 − x)² = 25', SEP, '2x² − 14x + 24 = 0', SEP, 'x² − 7x + 12 = 0'] },
        { texto: 'Las raíces son 3 y 4; cada una da su y.', ecuacion: ['x = 3  →  y = 4', SEP, 'x = 4  →  y = 3'] }],
      respuesta: ['(3; 4) y (4; 3)'] },
    { nivel: 2, titulo: 'Parábola y recta',
      enunciado: ['¿En qué puntos se cortan ', y, ' = ', { sup: [x, '2'] }, ' − 1 y la recta ', y, ' = ', x, ' + 1?'], datos: [DD.sustituir, DD.factorizar],
      solucion: [{ texto: 'Se igualan las y:', ecuacion: ['x² − 1 = x + 1', SEP, 'x² − x − 2 = 0', SEP, '(x − 2)(x + 1) = 0'] },
        { texto: 'Cada x da su y en la recta:', ecuacion: ['x = 2  →  y = 3', SEP, 'x = −1  →  y = 0'] }],
      respuesta: ['(−1; 0) y (2; 3)'] },
    { nivel: 2, titulo: 'El producto sin resolver',
      enunciado: ['Si ', ...ec([1, 1], 9), ' y, además, ', { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, ' = 41, ¿cuánto vale ', x, y, '?'], datos: [DD.binomio],
      solucion: [{ texto: 'Se usa el cuadrado de la suma:', ecuacion: ['9² = 41 + 2xy', SEP, '2xy = 40', SEP, 'xy = 20'] }],
      respuesta: [x, y, ' = 20'] },
    { nivel: 2, titulo: 'Un rectángulo de cartulina',
      enunciado: ['Un rectángulo de cartulina tiene 34 cm de perímetro y 60 cm² de área. ¿Cuánto mide su lado mayor?'],
      datos: ['x: el largo; y: el ancho, en centímetros', 'Perímetro: 2x + 2y; área: xy', DD.factorizar],
      solucion: [{ texto: 'El perímetro y el área dan dos ecuaciones; con y = 17 − x sale una cuadrática:', ecuacion: ['x + y = 17', SEP, 'xy = 60', SEP, 'x² − 17x + 60 = 0', SEP, '(x − 5)(x − 12) = 0'] },
        { texto: 'Los lados miden 5 cm y 12 cm.' }],
      respuesta: [X('12 cm')] },
    { nivel: 2, titulo: 'Una raíz negativa',
      enunciado: ['Un número positivo, sumado con su cuadrado, da 12. ¿Cuál es?'], datos: [DD.factorizar, DD.productoCero],
      solucion: [{ texto: 'x + x² = 12:', ecuacion: ['x² + x − 12 = 0', SEP, '(x + 4)(x − 3) = 0'] },
        { texto: 'Los candidatos son −4 y 3; el enunciado pide positivo: se descarta −4.' }],
      respuesta: [X('3')] },
    { nivel: 3, titulo: 'La suma de los cuadrados',
      enunciado: ['Si ', x, ' − ', y, ' = 2 y, además, ', x, y, ' = 15, ¿cuánto vale ', { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, '?'],
      alternativas: ['34', '4', '19', '64', '−26'],
      datos: ['(x − y)² = x² − 2xy + y²'],
      solucion: [
        { texto: 'Se usa el cuadrado de la diferencia:', ecuacion: ['2² = x² + y² − 2·15', SEP, 'x² + y² = 4 + 30 = 34'] },
        { texto: ['La ', letra('B'), ' da solo (x − y)² = 4. La ', letra('C'), ' suma xy en vez de 2xy: 4 + 15. La ', letra('D'), ' da (x + y)², con x = 5 e y = 3.'] },
        { texto: ['La ', letra('E'), ' resta: 4 − 30.'] },
      ],
      respuesta: [letra('A'), ', ', '34'] },
    { nivel: 3, titulo: 'Potencias pares',
      enunciado: ['¿Cuántos pares de números reales cumplen ', { sup: [x, '2'] }, ' + ', { sup: [y, '2'] }, ' = 13; ', x, y, ' = 6?'],
      alternativas: ['1', '2', '3', '4', '6'],
      datos: [DD.binomio, '(x − y)² = x² − 2xy + y²'],
      solucion: [
        { texto: 'Con los dos cuadrados: (x + y)² = 25 y (x − y)² = 1.', ecuacion: ['x + y = 5 o −5', SEP, 'x − y = 1 o −1'] },
        { texto: 'Cada combinación da un par: (3; 2), (2; 3), (−2; −3) y (−3; −2).' },
        { texto: ['La ', letra('A'), ' se queda con (3; 2). La ', letra('B'), ' toma solo los positivos. La ', letra('C'), ' olvida un par negativo. La ', letra('E'), ' toma el producto, 6.'] },
      ],
      respuesta: [letra('D'), ', ', '4'] },
    { nivel: 3, titulo: 'La recta tangente',
      enunciado: ['¿Para qué valor de k la recta ', y, ' = 4', x, ' toca a la parábola ', y, ' = ', { sup: [x, '2'] }, ' + k en un solo punto?'],
      alternativas: ['−4', '4', '8', '16', '2'],
      datos: [DD.discriminante, 'k es un número'],
      solucion: [
        { texto: 'Se igualan: x² − 4x + k = 0. Un solo punto: discriminante 0.', ecuacion: ['(−4)² − 4k = 0', SEP, 'k = 4'] },
        { texto: ['La ', letra('A'), ' cambia el signo al despejar. La ', letra('C'), ' usa 16 − 2k = 0. La ', letra('D'), ' olvida el 4: 16 − k = 0. La ', letra('E'), ' toma la mitad del número de x.'] },
      ],
      respuesta: [letra('B'), ', ', 'k = 4'] },
    { nivel: 3, titulo: 'Raíces no reales',
      enunciado: ['¿Para qué valores de k el sistema ', y, '\u00a0=\u00a0', { sup: [x, '2'] }, '; ', y, ' = 2', x, ' + k no tiene solución real?'],
      alternativas: ['k > −1', 'k < 1', 'k > 1', 'k = −1', 'k < −1'],
      datos: [DD.discriminante, 'El discriminante de x² + ux + v = 0 es u² − 4v', 'k es un número'],
      solucion: [
        { texto: 'Se igualan: x² − 2x − k = 0. Sin raíz real: discriminante negativo.', ecuacion: ['(−2)² − 4(−k) < 0', SEP, '4 + 4k < 0', SEP, 'k < −1'] },
        { texto: ['La ', letra('A'), ' da los k con dos cortes, y la ', letra('D'), ', el de un solo corte. La ', letra('C'), ' olvida el signo de −k: 4 − 4k < 0. La ', letra('B'), ' lo olvida y busca dos cortes: 4 − 4k > 0.'] },
      ],
      respuesta: [letra('E'), ', ', 'k < −1'] },
    { nivel: 3, titulo: 'Dos lados y una diagonal',
      enunciado: ['Un terreno rectangular tiene 14 m de largo más ancho y su diagonal mide 10 m. ¿Cuál es su área?'],
      alternativas: ['14 m²', '100 m²', '48 m²', '96 m²', '24 m²'],
      datos: ['x: el largo; y: el ancho, en metros', 'En un rectángulo, x² + y² = diagonal²', DD.binomio],
      solucion: [
        { texto: 'Los datos y el cuadrado de la suma:', ecuacion: ['x + y = 14', SEP, 'x² + y² = 100', SEP, '14² = 100 + 2xy', SEP, '2xy = 96', SEP, 'xy = 48'] },
        { texto: ['La ', letra('D'), ' no divide entre 2, y la ', letra('E'), ' divide 96 entre 4. La ', letra('B'), ' toma el cuadrado de la diagonal, y la ', letra('A'), ', la suma de los lados.'] },
      ],
      respuesta: [letra('C'), ', ', '48 m²'] },
  ];

  // «En el mundo» de la idea 6. Buscado en la web el 3 dic: la doble pesada (método de transposición) corrige una balanza
  // de brazos desiguales; la masa verdadera es la raíz del producto de las dos lecturas (ProofWiki, «True Weight from False
  // Balance/Unequal Arms»). Auditoría (3 dic): se quitó «NIST» de la fuente (sus procedimientos usan otra pesada, la doble
  // sustitución en balanzas de brazos iguales) y «método antiguo de la metrología», que no tenía fuente primaria. Queda lo
  // que se demuestra con la ley de la palanca, que el texto rehace, y que traen los libros de física como problema. Cuentas: m = 400r y mr = 441 dan m² = 176 400 y m = 420 (r = 1,05). Pregunta: 250 y 360 → 300 g.
  const MUNDO_6 = {
    hecho: 'Una balanza tramposa da la masa con dos pesadas',
    parrafos: [
      'Si los dos brazos de una balanza de platillos no miden lo mismo, la balanza engaña: el objeto parece más pesado en un platillo que en el otro. Con dos pesadas, una en cada platillo, se puede hallar la masa verdadera: es un problema clásico de los libros de física.',
      ['Si un objeto de masa m marca 400 g en un platillo y 441 g en el otro, con r la razón entre los brazos, se cumple un sistema no lineal:',
        { linea: ['m = 400·r   ;   m·r = 441'] },
        'De la primera, r es m entre 400; en la segunda, la r se va:',
        { linea: ['m·m/400 = 441   ;   m² = 400·441 = 176 400'] },
        'La masa es la raíz positiva, 420 g; la negativa se descarta.'],
    ],
    pregunta: {
      texto: 'Un saco se pesa en una balanza así: marca 250 g en un platillo y 360 g en el otro. ¿Cuál es su masa?',
      opciones: [
        { id: 'c', texto: '300 g', correcta: true },
        { id: 'prom', texto: '305 g', error: 'TAL-PROMEDIO', siFuera: 'Bien juntar las dos pesadas. Pero el promedio, (250 + 360)/2 = 305, no cancela la razón entre los brazos: la masa es la raíz de 250·360.' },
        { id: 'dos', texto: '300 g o −300 g', error: 'TAL-NEGATIVA', siFuera: 'Bien m² = 90 000, con sus dos raíces. Pero una masa no es negativa: −300 se descarta.' },
      ],
      porque: 'De m = 250r sale que r es m entre 250. Al reemplazarla en mr = 360, m² es 250 por 360, es decir, 90 000. La masa es la raíz positiva: 300 g.',
    },
    fuente: 'Balanza de brazos desiguales: masa = raíz del producto de las dos lecturas (ProofWiki, «True Weight from False Balance/Unequal Arms»).',
    voz: 'Esto pasa de verdad: dos pesadas, una raíz que sirve.',
  };

  // El juego: el corral con 20 m de malla; el largo va de 5 a 9 (nunca menor que el ancho: la Predice).
  const corral = v => OBJ('corral', { largo: v.x, ancho: 10 - v.x, rotuloLargo: `x = ${v.x} m`, rotuloAncho: `y = ${10 - v.x} m`, centro: `${v.x * (10 - v.x)} m²` }).datos;
  const VJ6 = plano2(0, 10, 0, 10);
  // El rótulo de (7; 3) va abajo a la izquierda del punto: arriba lo cruzaba la curva xy = 21 (lector en frío, 3 dic). La
  // pieza ejes pone el rótulo de un punto siempre arriba; un tramo de largo 0 con rótulo lo deja donde se pide.
  const ROT73 = desde => Object.assign({ puntos: [[7, 3], [7, 3]], color: null, rotulo: '(7; 3)', en: [5.0, 1.3] }, desde ? { desde } : {});
  const hiperbola = k => { const out = []; for (let i = 0; i <= 90; i++) { const u = 1 + 9 * i / 90, w = k / u; out.push(w <= 10 ? [u, w] : null); } return out; };
  const noLineal = {
    id: 'no-lineal',
    titulo: 'Sistemas no lineales',
    pregunta: '¿Cuántas soluciones puede tener un sistema con un producto de las letras?',
    temas: ['Sistemas no lineales'],
    pieza: 'alg-sistema',
    aprendizaje: 'Con un producto o un cuadrado, sustituir da una cuadrática: dos, una o ninguna solución real, y cada x da su y.',
    actividad: 'Cambiar el largo de un corral con malla fija hasta lograr el área pedida.',
    // Lee: el corral, las dos ecuaciones y la palabra «no lineal»; no dice cuántos pares hay (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El corral de las alpacas', texto: 'En una comunidad cerca de Puno van a cercar un corral rectangular para alpacas con 20 m de malla, y quieren que tenga 21 m² de pasto.',
          pieza: 'alg-sistema', dibujo: OBJ('corral', { largo: 6, ancho: 4, rotuloLargo: 'x', rotuloAncho: 'y' }) },
        // La malla rodea el corral: dos largos y dos anchos. Se dice que eso es x + y = 10, que usan el juego y la Predice
        // (lector en frío, 3 dic).
        { titulo: 'Dos condiciones', texto: ['Con ', x, ' el largo e ', y, ' el ancho, en metros, la malla da una ecuación y el pasto, otra. La malla rodea el corral: dos largos y dos anchos suman 20 m, así que un largo y un ancho suman la mitad, 10 m.'],
          ecuacion: [...ec([2, 2], 20), SEP, ...ec([1, 1], 10), SEP, x, y, ' = 21'] },
        { titulo: 'Una ecuación que no es recta', texto: 'La segunda multiplica dos letras: no es de primer grado. Un sistema con una ecuación así se llama sistema no lineal.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el largo: el ancho se ajusta para usar los 20 m de malla. Mira cómo cambia el área.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'El corral siempre usa 20 m de malla. Cambia el largo x; el ancho y se ajusta.',
      mision: {
        texto: 'Haz que el corral tenga 21 m² de pasto.',
        logrado: v => v.x * (10 - v.x) === 21,
        bien: 'Listo: 7 m de largo y 3 m de ancho dan 21 m².',
      },
      voz: '¿El área sube o baja al estirar el largo?',
      leyenda: [{ s: x, t: 'el largo del corral, en metros' }, { s: y, t: 'el ancho, en metros' }],
      controles: [{ id: 'x', etiqueta: 'x', color: 'c-o', min: 5, max: 9, paso: 1, inicio: 9, decimales: 0 }],
      dibujo: v => ({ datos: corral(v), estado: {} }),
      lectura: v => ['Área: ', x, y, ` = ${v.x}·${10 - v.x} = ${v.x * (10 - v.x)} m²`],
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora ', x, ' también puede ser menor que ', y, '. ¿Cuántos pares (', x, '; ', y, ') de números cumplen el sistema ', ...ec([1, 1], 10), '; ', x, y, ' = 21?'],
      datos: ['7 + 3 = 10', '7·3 = 21'],
      voz: 'Piensa en qué pasa si cambias el largo por el ancho.',
      opciones: [
        { id: 'c', texto: 'Dos pares', correcta: true },
        { id: 'uno', texto: 'Un solo par', error: 'TAL-UNA-RAIZ', siFuera: 'Bien hallar (7; 3). Pero (3; 7) también suma 10 y multiplica 21: es otro par.' },
        { id: 'cuatro', texto: 'Cuatro pares', error: 'TAL-SIGNOS', siFuera: 'Bien pensar en más de uno. Pero (−7; −3) suma −10, no 10.' },
        { id: 'inf', texto: 'Infinitos pares', error: 'TAL-RECTA', siFuera: 'Bien ver que x + y = 10 sola tiene infinitos pares. Pero el producto 21 deja solo los que también multiplican 21.' },
      ],
      dibujo: { pieza: 'alg-sistema', datos: OBJ('corral', { largo: 7, ancho: 3, rotuloLargo: 'x = 7 m', rotuloAncho: 'y = 3 m', centro: '21 m²' }).datos, estado: {} },
      revelar: { pieza: 'ejes', datos: Object.assign({}, VJ6, { curvas: [rectaDe(VJ6, [1, 1], 10), { puntos: hiperbola(21), color: null, discontinua: true }, ROT73()],
        puntos: [{ x: 3, y: 7, color: null, rotulo: '(3; 7)' }, { x: 7, y: 3, color: null }], alt: 'La recta x + y = 10 corta a la curva xy = 21 en (3; 7) y en (7; 3)' }), estado: {} },
      coincide: 'Coincide: (7; 3) y (3; 7) cumplen las dos ecuaciones.',
      noCoincide: 'Revisemos: (7; 3) y (3; 7) suman 10 y multiplican 21. Son dos pares distintos.',
    },
    mira: {
      haz: ['Factoriza', 'Halla la y de cada x', 'Prueba con 25 y con 30 m²'],
      pieza: 'ejes',
      datos: Object.assign({}, VJ6, { curvas: [rectaDe(VJ6, [1, 1], 10), { puntos: hiperbola(21), color: null, discontinua: true, desde: 3 }, ROT73(3)],
        puntos: [{ x: 3, y: 7, color: null, rotulo: '(3; 7)', desde: 3 }, { x: 7, y: 3, color: null, desde: 3 }], alt: 'La recta x + y = 10 y la curva xy = 21, con sus dos puntos de corte' }),
      voz: 'Sustituyamos, como en un sistema lineal.',
      pasos: [
        { estado: { corte: 1 }, texto: 'De x + y = 10 se despeja y = 10 − x, y se reemplaza en el área.', ecuacion: ['x(10 − x) = 21', SEP, 'x² − 10x + 21 = 0'] },
        { estado: { corte: 2 }, texto: 'Se factoriza: dos números que suman 10 y multiplican 21 son 3 y 7.', ecuacion: ['(x − 3)(x − 7) = 0', SEP, 'x = 3 o x = 7'] },
        { estado: { corte: 3 }, texto: 'Cada x da su propia y en y = 10 − x: son dos pares, los dos puntos de corte de la recta y la curva.', ecuacion: ['x = 7  →  y = 3', SEP, 'x = 3  →  y = 7'] },
        { estado: { corte: 3, final: true }, texto: 'Con 25 m² hay un solo par, (5; 5). Con 30 m² ninguno: x² − 10x + 30 = 0 no tiene raíces reales.', ecuacion: ['10² − 4·30 = −20'] },
      ],
    },
    regla: {
      texto: 'Un sistema es no lineal si una ecuación tiene un producto o un cuadrado de las letras. Se despeja una letra en la ecuación lineal y se reemplaza en la otra: sale una ecuación de segundo grado, con dos, una o ninguna raíz real. Cada raíz da su par, con su propia y; si son medidas, solo valen las positivas.',
      ecuacion: [...ec([1, 1], 10), SEP, x, y, ' = 21', SEP, 'x² − 10x + 21 = 0', SEP, '(7; 3) y (3; 7)'],
      condicion: 'cada par lleva la y que sale de su propia x en la ecuación despejada, sin mezclar raíces.',
      voz: 'Cada raíz trae su compañera.',
      dibujo: { pieza: 'ejes', datos: Object.assign({}, VJ6, { curvas: [rectaDe(VJ6, [1, 1], 10), { puntos: hiperbola(21), color: null, discontinua: true }, ROT73()],
        puntos: [{ x: 3, y: 7, color: null, rotulo: '(3; 7)' }, { x: 7, y: 3, color: null }], alt: 'x + y = 10 (continua) y xy = 21 (discontinua) se cortan en (3; 7) y en (7; 3)' }), estado: {} },
    },
    mundo: MUNDO_6,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: 'ejes', voz: 'Cada raíz da su propio par.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  // ---------- Laboratorio (mesas sin misión, con retos) ----------
  const inversa = (escala, a, b) => px => a + (px - escala(a)) * (b - a) / (escala(b) - escala(a));
  // Mesa 1 (ideas 1 y 4): dos rectas a·x + y = c que se arrastran por su corte con el eje y y por su punto de x = 1.
  const VL = plano2(-4, 6, -4, 8, { cadaX: 2, cadaY: 2 });
  const rectaL = (a, c, o) => Object.assign({ puntos: tramo(a, 1, c, -4, 6, -4, 8), color: null }, o);
  const tipoL = v => clasificar2(v.a1, 1, v.c1, v.a2, 1, v.c2);
  const datosL = v => {
    const k = tipoL(v);
    return Object.assign({}, VL, {
      curvas: [rectaL(v.a1, v.c1), rectaL(v.a2, v.c2, { discontinua: true })],
      puntos: k.tipo === 'una' && k.x >= -4 && k.x <= 6 && k.y >= -4 && k.y <= 8 ? [{ x: k.x, y: k.y, color: null, guias: true }] : [],
      alt: `${f(v.a1)}x + y = ${f(v.c1)} (continua) y ${f(v.a2)}x + y = ${f(v.c2)} (discontinua): ${TXT[k.tipo]}`,
    });
  };
  function manijas(nombre, m, n) {
    const g = () => EJES().geometria(VL), Yi = () => inversa(g().Y, VL.y.min, VL.y.max);
    return [
      { id: `corte-${m}`, etiqueta: `corte de ${nombre} con el eje y`, color: null, donde: v => ({ x: g().X(0), y: g().Y(v[n]) }), mover: pt => ({ [n]: Yi()(pt.y) }) },
      { id: `inclina-${m}`, etiqueta: `punto de x = 1 de ${nombre}: la inclina`, color: null, donde: v => ({ x: g().X(1), y: g().Y(v[n] - v[m]) }), mover: (pt, v) => ({ [m]: v[n] - Yi()(pt.y) }) },
    ];
  }
  const rectasLibres = {
    id: 'rectas-libres', titulo: 'Dos rectas libres', pieza: 'ejes',
    consigna: 'Arrastra las dos rectas por su corte con el eje y o por el punto que las inclina. Mira el cruce y Δ.',
    controles: [
      { id: 'a1', etiqueta: 'a₁ (continua)', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'c1', etiqueta: 'c₁ (continua)', min: -3, max: 6, paso: 1, inicio: 4, decimales: 0 },
      { id: 'a2', etiqueta: 'a₂ (discontinua)', min: -2, max: 2, paso: 1, inicio: -1, decimales: 0 },
      { id: 'c2', etiqueta: 'c₂ (discontinua)', min: -3, max: 6, paso: 1, inicio: 0, decimales: 0 },
    ],
    dibujo: v => ({ datos: datosL(v), estado: {} }),
    lectura: v => { const k = tipoL(v); return [`Δ = ${f(v.a1 - v.a2)}: `, TXT[k.tipo], k.tipo === 'una' ? `, ${par(k.x, k.y)}` : '']; },
    arrastres: [...manijas('la recta continua', 'a1', 'c1'), ...manijas('la recta discontinua', 'a2', 'c2')],
    invitaciones: [
      { texto: 'Haz que el sistema no tenga solución.', logrado: v => tipoL(v).tipo === 'ninguna', bien: 'Paralelas distintas: Δ = 0 y los totales no cuadran.' },
      { texto: 'Pon una recta encima de la otra.', logrado: v => tipoL(v).tipo === 'infinitas', bien: 'La misma recta dos veces: infinitas soluciones.' },
      { texto: 'Haz que se crucen en (1; 2).', logrado: v => { const k = tipoL(v); return k.tipo === 'una' && k.x === 1 && k.y === 2; }, bien: 'Ese par cumple las dos ecuaciones a la vez.' },
    ],
  };
  // Mesa 2 (idea 6): la parábola y = x² + k contra la recta y = m·x + n. Cuántos puntos comunes tienen.
  const VP = plano2(-4, 4, -4, 8, { cadaY: 2 });
  const cortesPR = (m, d) => { const D = m * m + 4 * d; if (D < 0) return []; if (D === 0) return [m / 2]; const r = Math.sqrt(D); return [(m - r) / 2, (m + r) / 2]; };
  const curvaV = fn => { const out = []; for (let i = 0; i <= 120; i++) { const u = -4 + 8 * i / 120, w = fn(u); out.push(w >= -4 && w <= 8 ? [u, w] : null); } return out; };
  const parabolaRecta = {
    id: 'parabola-recta', titulo: 'Parábola y recta', pieza: 'ejes',
    consigna: 'Sube o baja la parábola y = x² + k, y mueve la recta y = mx + n. Cuenta sus puntos comunes.',
    controles: [
      { id: 'k', etiqueta: 'k', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
      { id: 'm', etiqueta: 'm', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'n', etiqueta: 'n', min: -3, max: 5, paso: 1, inicio: 2, decimales: 0 },
    ],
    dibujo: v => ({ datos: Object.assign({}, VP, {
      curvas: [{ puntos: curvaV(u => u * u + v.k), color: null }, { puntos: curvaV(u => v.m * u + v.n), color: null, discontinua: true }],
      puntos: cortesPR(v.m, v.n - v.k).filter(u => u * u + v.k <= 8).map(u => ({ x: u, y: u * u + v.k, color: null })),
      alt: `y = x² + ${f(v.k)} y y = ${f(v.m)}x + ${f(v.n)}: ${cortesPR(v.m, v.n - v.k).length} puntos comunes`,
    }), estado: {} }),
    lectura: v => [`Puntos comunes: ${cortesPR(v.m, v.n - v.k).length}`],
    invitaciones: [
      { texto: 'Haz que la recta toque la parábola en un solo punto.', logrado: v => cortesPR(v.m, v.n - v.k).length === 1, bien: 'La ecuación que sale tiene una sola raíz.' },
      { texto: 'Consigue que no tengan ningún punto común.', logrado: v => cortesPR(v.m, v.n - v.k).length === 0, bien: 'La ecuación que sale no tiene raíces reales.' },
      { texto: 'Con la recta horizontal, haz que corte en x = −2 y x = 2.', logrado: v => v.m === 0 && v.n - v.k === 4, bien: 'x² + k = n con n − k = 4 da x = −2 o x = 2.' },
    ],
  };
  // Mesa 3 (idea 5): tres planos. Las ecuaciones 1 y 2 quedan fijas (x + y + z = 3 y x − y + z = 1); el alumno mueve la
  // tercera. Qué tienen en común los tres lo calcula plantillas/matrices/motor.js a través de la pieza alg-planos-3d.
  const PL3 = () => Kit.piezas['alg-planos-3d'];
  const EP1 = [1, 1, 1, 3], EP2 = [1, -1, 1, 1];
  const ec3 = v => [v.a3, v.b3, v.c3, v.d3];
  const sis3 = v => PL3().sistema({ planos: [EP1, EP2, ec3(v)] });
  const RES3 = { recta: 'una recta común: infinitas soluciones', plano: 'un plano común', ninguna: 'ninguna solución', todo: 'todo el espacio' };
  const mesaPlanos = {
    id: 'tres-planos', titulo: 'Tres planos', pieza: 'alg-planos-3d',
    consigna: 'Gira el cubo con el dedo. Cada ecuación con x, y y z es un plano; mueve la tercera y mira qué comparten los tres.',
    controles: [
      { id: 'a3', etiqueta: 'a₃ (con x)', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b3', etiqueta: 'b₃ (con y)', min: -2, max: 2, paso: 1, inicio: 0, decimales: 0 },
      { id: 'c3', etiqueta: 'c₃ (con z)', min: -2, max: 2, paso: 1, inicio: -1, decimales: 0 },
      { id: 'd3', etiqueta: 'd₃ (el total)', min: -3, max: 5, paso: 1, inicio: 0, decimales: 0 },
    ],
    dibujo: v => ({ datos: { planos: [EP1, EP2, ec3(v)] }, estado: {} }),
    lectura: v => { const r = sis3(v); return ['ec. 3: ', PL3().ecuacion(ec3(v)), ` · ${r.tipo === 'punto' ? `un punto (${r.punto.map(w => f(w)).join('; ')})` : RES3[r.tipo]}`]; },
    invitaciones: [
      { texto: 'Haz que los tres planos compartan toda una recta.', logrado: v => sis3(v).tipo === 'recta' && [v.a3, v.b3, v.c3].some(w => w !== 0),
        bien: 'El tercer plano pasa por la recta de los otros dos: infinitas soluciones.', pista: 'Prueba con a₃ igual a c₃ y busca el total que no la rompa.' },
      { texto: 'Pon el tercer plano paralelo al primero.', logrado: v => v.a3 !== 0 && v.a3 === v.b3 && v.b3 === v.c3 && sis3(v).caso === 'paralelos',
        bien: 'Mismos números con x, y y z, otro total: nunca se tocan.', pista: 'Copia los números de x + y + z y cambia solo el total.' },
      { texto: 'Logra una solución única con z = 0.', logrado: v => sis3(v).tipo === 'punto' && sis3(v).punto[2] === 0,
        bien: 'Los tres planos se cruzan en (2; 1; 0). Compruébalo en cada ecuación.', pista: 'Las ecuaciones 1 y 2 piden y = 1 y x + z = 2.' },
    ],
  };
  // Mesa «Tres planos en cinco lugares» (Mesa 7, 22 dic 2026; docs/3d.md): cada ecuación es un plano de un lugar que se
  // reconoce, y la solución, lo que comparten los tres. El control sube el total de la ecuación 3: su plano se mueve sin
  // inclinarse. Las ecuaciones y los objetos son de nucleo/sistemas3d.js, con tresPlanos de plantillas/matrices (pieza
  // alg-sistemas-3d): la figura, la lectura y los retos usan el mismo resultado.
  const l3 = v => sistemas3d().escena({ caso: v.caso, k: v.k });
  const sin3 = v => l3(v).r.tipo === 'ninguna';
  const QUE3 = { recta: 'una recta común', plano: 'el mismo plano', paralelos: 'sin solución, hay planos paralelos', prisma: 'sin solución, se cortan de dos en dos' };
  const mesaLugares = {
    id: 'planos-lugares', titulo: 'Tres planos en cinco lugares', pieza: 'alg-sistemas-3d',
    consigna: 'Cada ecuación es un plano. Elige un lugar, gíralo y busca qué comparten los tres. Luego sube el total de la ecuación 3.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'cuarto', texto: 'Cuarto' }, { valor: 'libro', texto: 'Libro' }, { valor: 'edificio', texto: 'Edificio' }, { valor: 'carpa', texto: 'Carpa' }, { valor: 'panel', texto: 'Panel solar' }], inicio: 'cuarto' },
      { id: 'k', etiqueta: 'Sumar al total de la ecuación 3', min: 0, max: 4, paso: 1, inicio: 0, decimales: 0 },
    ],
    dibujo: v => ({ datos: l3(v).datos, estado: {} }),
    lectura: v => { const e = l3(v); return [`${e.datos.planos[2].ec}: ${e.r.caso === 'punto' ? `un punto, (${e.r.punto.map(w => f(w)).join('; ')})` : QUE3[e.r.caso]}`]; },
    invitaciones: [
      { texto: 'En el cuarto, sube el techo hasta que el rincón quede en z = 3.', logrado: v => v.caso === 'cuarto' && l3(v).r.punto[2] === 3,
        bien: 'El rincón es (2; 2; 3). Con otro total habrá otro punto, pero siempre uno solo.', pista: 'En el rincón x = 2: reemplaza x y z = 3 en x + 2z.' },
      { texto: 'En la carpa, haz que los tres planos compartan una recta.', logrado: v => v.caso === 'carpa' && l3(v).r.tipo === 'recta',
        bien: 'La estera llegó a la cumbre. Solo con ese total hay soluciones, y son infinitas.', pista: 'Suma las dos ecuaciones de las lonas: queda 2z = 4.' },
      { texto: 'En el libro, separa la hoja del lomo.', logrado: v => v.caso === 'libro' && sin3(v),
        bien: 'La hoja ya no pasa por el lomo: los tres planos no comparten nada.', pista: 'Basta con cambiar el total de la hoja.' },
      { texto: 'En el edificio, haz que dos de los planos coincidan.', logrado: v => v.caso === 'edificio' && l3(v).coinciden.length > 0,
        bien: 'Dos ecuaciones dicen lo mismo, pero la otra pide otra altura: sigue sin solución.', pista: 'Sube el montacargas hasta la altura de otro piso.' },
      { texto: 'Guarda dos casos sin solución: uno con planos paralelos y otro sin ninguno paralelo.',
        logrado: (v, gs) => gs.some(q => l3(q).r.caso === 'paralelos') && gs.some(q => l3(q).r.caso === 'prisma'),
        bien: 'No hay solución si hay planos paralelos o si se cortan de dos en dos.', pista: 'Guarda el edificio y después la carpa.' },
      { texto: 'En el panel solar, pasa de infinitas soluciones a ninguna con el menor cambio.', logrado: v => v.caso === 'panel' && v.k === 1 && sin3(v),
        bien: 'Era un solo plano. Al cambiar un total, el vidrio se separa y no hay solución.', pista: 'Suma lo menos posible al total de la ecuación 3.' },
    ],
  };
  const LAB = [mesaLugares, mesaPlanos, rectasLibres, parabolaRecta];

  // ---------- Glosario (por idea; ningún término dice la respuesta de la Predice de su idea) ----------
  const GLOSARIO = [
    // Idea 1: sistema, solución y par ordenado. Ninguno dice qué figura forman los pares de una ecuación (la predicción).
    { termino: 'sistema de ecuaciones', formas: ['sistema de ecuaciones', 'sistemas de ecuaciones', 'sistema', 'sistemas'], def: 'Grupo de ecuaciones que deben cumplirse a la vez, con los mismos valores de las letras.',
      simple: 'Varias condiciones que tienen que cumplirse juntas.', ver: ['solución de un sistema'],
      ejemplos: ['2x + y = 16; x + 3y = 18 forman uno.', 'Dos boletas de la misma juguería dan uno.', 'x + y + z = 6; x − y = 1; z = 2 forman otro.'] },
    { termino: 'solución de un sistema', formas: ['solución de un sistema', 'soluciones de un sistema', 'solución del sistema', 'soluciones del sistema'], def: 'Valores de las letras que cumplen todas las ecuaciones del sistema, no solo una.',
      simple: 'La respuesta que pasa todas las pruebas.', ver: ['sistema de ecuaciones', 'par ordenado'],
      ejemplos: ['(3; 1) lo es de x + y = 4; x − y = 2.', '(2; 5) no lo es de 3x + y = 11; x + 2y = 10.', 'Se comprueba reemplazando en cada ecuación.'] },
    { termino: 'par ordenado', formas: ['par ordenado', 'pares ordenados'], def: 'Dos números escritos en un orden fijo, (x; y): primero el valor de x, después el de y.',
      simple: 'Dos números que no se pueden cambiar de lugar.', ver: ['solución de un sistema'],
      ejemplos: ['(2; 7): x vale 2 e y vale 7.', '(7; 2) es otro par.', '(0; −3): x vale 0.'] },
    // Idea 2: reducción y sustitución. Ninguno dice qué hacer con números opuestos (la predicción).
    { termino: 'reducción', formas: ['reducción', 'método de reducción'], def: 'Forma de resolver un sistema: se multiplican ecuaciones enteras y se suman o se restan para que una letra desaparezca.',
      simple: 'Juntar dos cuentas para que algo se vaya.', ver: ['sustitución'],
      ejemplos: ['x + y = 9; x + 3y = 15: al restar se va la x.', '3x + y = 11 por 2 es 6x + 2y = 22.', 'El total también se multiplica.'] },
    { termino: 'sustitución', formas: ['sustitución', 'método de sustitución'], def: 'Forma de resolver un sistema: se despeja una letra y su expresión entera se reemplaza en la otra ecuación.',
      simple: 'Poner en un lugar lo que vale una letra.', ver: ['reducción'],
      ejemplos: ['Con y = 2x, x + y = 12 pasa a x + 2x = 12.', 'Con x = y + 3, 2x pasa a 2(y + 3).', 'El paréntesis guarda la expresión entera.'] },
    // Idea 3: aspa, determinante del sistema y regla de Cramer. Ninguno dice qué pasa al duplicar los totales (la predicción).
    { termino: 'aspa', formas: ['aspa', 'en aspa'], def: 'Multiplicar en un cuadro de 2 × 2 cada número por el de la otra fila y la otra columna.',
      simple: 'Multiplicar cruzado, como una equis.', ver: ['determinante del sistema'],
      ejemplos: ['En el cuadro 2, 3 y 1, 4: 2·4 y 1·3.', 'Se resta lo que sube de lo que baja.', 'El aspa de 1, 2 y 3, 4 da 1·4 − 3·2 = −2.'] },
    { termino: 'determinante del sistema', formas: ['determinante del sistema', 'determinantes del sistema'], simbolo: 'Δ', def: 'El número Δ = a₁b₂ − a₂b₁; si no es 0, el sistema tiene una sola solución.',
      simple: 'Un número que avisa si las cuentas se pueden hacer.', ver: ['regla de Cramer', 'aspa'],
      ejemplos: ['En 2x + 3y = 8; x + 4y = 9 vale 5.', 'En 2x + 4y = 6; x + 2y = 5 vale 0.', 'No usa los totales.'] },
    { termino: 'regla de Cramer', formas: ['regla de Cramer', 'Cramer'], def: 'Con Δ distinto de 0, cada incógnita es un cociente: x = Δx/Δ e y = Δy/Δ.',
      simple: 'Una receta para hallar cada letra con una división.', ver: ['determinante del sistema'],
      ejemplos: ['Con Δ = 4 y Δx = 12, x = 3.', 'Δy lleva los totales en la columna de y.', 'Con Δ = 0 no se puede usar.'] },
    // Idea 4: compatible determinado, compatible indeterminado e incompatible. Ninguno resuelve x + 2y = 6; 2x + 4y = 10.
    { termino: 'compatible determinado', formas: ['compatible determinado', 'compatibles determinados'], def: 'Así es un sistema con una sola solución: Δ no es 0.',
      simple: 'Condiciones que dejan una sola respuesta.', ver: ['compatible indeterminado', 'incompatible'],
      ejemplos: ['x + y = 4; x − y = 2.', 'Las boletas de la juguería.', 'Dos rectas que se cruzan.'] },
    { termino: 'compatible indeterminado', formas: ['compatible indeterminado', 'compatibles indeterminados'], def: 'Así es un sistema con infinitas soluciones: al eliminar queda 0 = 0.',
      simple: 'Condiciones que repiten lo mismo.', ver: ['compatible determinado', 'incompatible'],
      ejemplos: ['x + y = 3; 3x + 3y = 9.', 'Un apunte copiado dos veces.', 'Dos rectas encimadas.'] },
    { termino: 'incompatible', formas: ['incompatible', 'incompatibles'], def: 'Así es un sistema sin solución: al eliminar queda 0 = c, con c distinto de 0.',
      simple: 'Condiciones que se contradicen.', ver: ['compatible determinado', 'compatible indeterminado'],
      ejemplos: ['x + y = 1; x + y = 3.', 'Dos apuntes del mismo pedido con totales que no cuadran.', 'Dos rectas paralelas distintas.'] },
    // Idea 5: terna, método de Gauss y sistema escalonado. Ninguno dice cuántas ternas tiene un sistema con filas repetidas.
    { termino: 'terna', formas: ['terna', 'ternas'], def: 'Tres números en un orden fijo, (x; y; z): primero x, después y, al final z.',
      simple: 'Tres números que no se cambian de lugar.', ver: ['método de Gauss'],
      ejemplos: ['(1; 2; 3): x vale 1, y vale 2 y z vale 3.', '(3; 2; 1) es otra terna.', '(0; 5; −1) también lo es.'] },
    { termino: 'método de Gauss', formas: ['método de Gauss', 'Gauss'], def: 'Forma de resolver un sistema restando filas enteras hasta dejar una escalera, que se resuelve de abajo hacia arriba.',
      simple: 'Quitar letras paso a paso, como bajando una escalera.', ver: ['sistema escalonado'],
      ejemplos: ['Fila 2 menos fila 1 quita la x.', 'Después se quita la y de la tercera.', 'Se resuelve desde la última fila.'] },
    { termino: 'sistema escalonado', formas: ['sistema escalonado', 'sistemas escalonados', 'escalonado', 'escalonar', 'escalona', 'escalonaba'], def: 'Sistema en el que cada fila tiene una letra menos que la de arriba.',
      simple: 'Ecuaciones ordenadas como peldaños.', ver: ['método de Gauss'],
      ejemplos: ['x + y + z = 9; y + z = 7; z = 4.', 'La última fila da z.', 'Con z se halla y, y con las dos, x.'] },
    { termino: 'plano', formas: ['plano', 'planos'], def: 'Superficie recta que sigue sin fin; una ecuación como x + y + z = 3 describe una.',
      simple: 'Como una pared o una hoja lisa que no se acaba.', ver: ['terna'],
      ejemplos: ['z = 0 puede ser el piso.', 'x = 2 puede ser una pared.', 'Cada terna que cumple la ecuación es un punto suyo.'] },
    // Idea 6: sistema no lineal y punto de corte. Ninguno dice cuántos pares cumplen x + y = 10; xy = 21.
    { termino: 'sistema no lineal', formas: ['sistema no lineal', 'sistemas no lineales', 'no lineal'], def: 'Sistema con una ecuación que tiene un producto o un cuadrado de las letras.',
      simple: 'Condiciones con letras multiplicadas entre sí.', ver: ['punto de corte'],
      ejemplos: ['x + y = 7; xy = 12.', 'x² + y² = 25; x − y = 1.', 'y = x²; y = 4.'] },
    { termino: 'punto de corte', formas: ['punto de corte', 'puntos de corte'], def: 'Punto que está a la vez en dos gráficas: sus números cumplen las dos ecuaciones.',
      simple: 'Donde dos líneas se tocan.', ver: ['sistema no lineal'],
      ejemplos: ['y = x²; y = 4 se cortan en (2; 4).', 'Y también en (−2; 4).', 'Una recta puede no cortar a una parábola.'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la primera incógnita (en un planteo, lo que dice el enunciado)',
    y: 'la segunda incógnita',
    z: 'la tercera incógnita',
    a: 'el número que va con x en una ecuación (a₁ en la primera, a₂ en la segunda), o un número que se busca',
    b: 'el número que va con y en una ecuación (b₁, b₂), o un número que se busca',
    c: 'el total de una ecuación (c₁, c₂)',
    k: 'un número que cambia de un caso a otro (parámetro)',
    'Δ': 'el determinante del sistema, a₁b₂ − a₂b₁',
    'Δx': 'el determinante con los totales en la columna de x',
    'Δy': 'el determinante con los totales en la columna de y',
    s: 'la suma de dos números', p: 'el producto de dos números',
    u: 'el número con x en una ecuación de segundo grado, x² + ux + v = 0', v: 'el número suelto en x² + ux + v = 0',
    r: 'en «En el mundo» de la idea 6, la razón entre los brazos de la balanza',
    m: 'un número de una expresión, como en y = mx + n o (x − m)(x − n); en «En el mundo» de la idea 6, la masa verdadera',
    n: 'un número de una expresión, como en y = mx + n o (x − m)(x − n)',
    A: 'en un enunciado, una cantidad cualquiera («A cuesta más que B»)', B: 'en un enunciado, otra cantidad',
  };
  const HISTORIA = {
    texto: 'Hace unos 1800 años, Diofanto de Alejandría abrió su Aritmética con un problema: hallar dos números que suman 100 y cuya diferencia es 40. No usaba dos letras, sino una sola cantidad y lo que se le quitaba o se le agregaba. Hoy se escriben dos ecuaciones y se buscan juntos los dos números que cumplen las dos.',
    pregunta: '¿Cuántas condiciones hacen falta para hallar dos números?',
    fuente: { titulo: 'O’Connor y Robertson, Diophantus of Alexandria — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Diophantus/' },
  };
  const IDEAS = [dosRectas, reduccion, cramer, rouche, gauss, noLineal];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (regla
  // resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 no cambia).
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/[.?]$/, '').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  return {
    unidad: 'algebra.sistemas-de-ecuaciones',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-sistema.js', '/plantillas/matrices/motor.js', '/nucleo/kit/piezas/alg-planos-3d.js', '/nucleo/sistemas3d.js', '/nucleo/kit/piezas/alg-sistemas-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/contenido/escenas/algebra/sistemas-de-ecuaciones.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    laboratorioIdeas: Object.fromEntries(Object.entries({ 'planos-lugares': ['gauss'], 'tres-planos': ['gauss'], 'rectas-libres': ['dos-rectas', 'rouche'], 'parabola-recta': ['no-lineal'] }).map(([k, l]) => [k, l.filter(i => IDEAS.some(d => d.id === i))])),
    ideas: IDEAS,
  };
});
