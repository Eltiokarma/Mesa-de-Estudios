/*
 * Teoría de «Coordenadas polares y números complejos» (trigonometria.coordenadas-polares-y-complejos). Contrato:
 * docs/teoria.md; molde: docs/molde-unidad.md. Rehecha el 23 dic 2026 (tanda B3;
 * docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md). Conserva los cinco ids, las cuatro mesas y los controles
 * de sus juegos. Una Predice es otra (de-moivre): el avance viejo se trata en REHECHAS_E6 de nucleo/avance.js.
 *
 * Reparto con algebra.numeros-complejos (la vecina): allá están la forma binómica, el producto por i, el conjugado, la
 * forma polar, las raíces y las regiones. Aquí van los puntos (r; θ) con r negativo, el argumento según el cuadrante, el
 * producto y el cociente como giro y escala, De Moivre y la forma exponencial. Misma notación: z = a + bi, cis θ.
 *
 * Colores del curso: naranja (o) los largos (r, |z|, |w|), carmín (h) los giros (θ, α, β), turquesa (i) las coordenadas y las
 * partes (x, y, a, b) y violeta (f) lo que se halla. Los ejes y las flechas dadas van en tinta. Sin verde.
 *
 * Ángulos: en grados en las ideas 1 a 4 y en las mesas; en radianes en la idea 5, que lo anuncia en «Lee» y en la regla.
 *
 * Errores: CP3, CP4, CP5, CP14 (plantillas/coordenadas-polares/motor.js), CX11, CX17 a CX24, CX30, CX31
 * (plantillas/numeros-complejos/motor.js), TR11, AL9 y los POL-…; CP3, CX17, CX18 y TR11 tienen apoyo parcial en la
 * investigación (docs/investigacion/etapa22/) y los demás son hipótesis de distractor. Cada código nombra un solo error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/polares3d.js') : root.Polares3D));
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, polares3d) {
  'use strict';
  const PZ = 'trig-polares';
  const f = (v, d = 2) => Kit.formatear(v, d);

  // ---------- Colores: un color fijo por magnitud ----------
  const COLORES = { largo: 'o', giro: 'h', 'coordenada o parte': 'i', 'lo pedido': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const LA = ficha('largo'), GI = ficha('giro'), PA = ficha('coordenada o parte'), RE = ficha('lo pedido');
  // C('…') y EC('…') → partes de nucleo/ecuacion.js: √( ) con su techo, {a¦b} como fracción, e^{…} como potencia y cada
  // letra con su color. En la prosa solo se colorean r, θ, α y |z|: «a» e «y» son también palabras.
  const BASE = '√\\(((?:[^()]|\\([^()]*\\))+)\\)|\\{((?:[^{}¦]|\\{[^{}]*\\})+)¦([^{}¦]+)\\}|(\\d*(?:√\\d)?e)\\^\\{([^{}]+)\\}';
  const NL = '(?<![A-Za-zÀ-ÿ])', NR = '(?![A-Za-zÀ-ÿ])';
  const PROSA = new RegExp(`${BASE}|(\\|z · w\\||\\|z\\||\\|w\\||θ|α|β|${NL}r${NR})`, 'g');
  const ECUACION = new RegExp(`${BASE}|(\\|z · w\\||\\|z\\||\\|w\\||θ|α|β|${NL}[rxyas]${NR}|${NL}b(?=i?${NR}))`, 'g');   // «bi»: la b lleva su color aunque la siga la i
  const colorDe = t => (/^[|rs]/.test(t) ? LA : /^[θαβ]/.test(t) ? GI : PA);
  function parte(t, patron) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(patron)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      out.push(m[1] !== undefined ? { raiz: parte(m[1], patron) } : m[2] !== undefined ? { frac: [parte(m[2], patron), parte(m[3], patron)] } : m[4] !== undefined ? { sup: [m[4], parte(m[5], patron)] } : colorDe(m[6])(m[6]));
      i = m.index + m[0].length;
    }
    if (i < t.length) out.push(t.slice(i));
    return out;
  }
  const C = t => (Array.isArray(t) ? t : parte(t, PROSA));
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (una ecuación por línea)
  const EC = (...l) => l.flatMap((e, i) => (i ? [SEP] : []).concat(parte(e, ECUACION)));
  // Un valor que se lee en una opción o en una respuesta: texto llano si no trae potencias de e.
  const VA = t => (/e\^\{/.test(t) ? parte(t, new RegExp(BASE, 'g')) : t);
  const RES = t => (/e\^\{/.test(t) ? VA(t) : [RE(t)]);
  function plano(t) {
    if (Array.isArray(t)) return t.map(plano).join('');
    if (!t || typeof t !== 'object') return t == null ? '' : String(t);
    if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
    if (t.raiz) return `√(${plano(t.raiz)})`;
    if (t.sup) return `${plano(t.sup[0])}^(${plano(t.sup[1])})`;
    return plano(t.linea || t.t);
  }

  // ---------- Ángulos y gesto directo ----------
  const rad = g => g * Math.PI / 180, deg = x => x * 180 / Math.PI;
  const mod360 = x => ((x % 360) + 360) % 360;
  const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
  const G = x => `${f(Math.round(x * 100) / 100)}°`;
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de la pieza.
  const TP = () => Kit.piezas['trig-plano'];
  const enP = (d, m, t) => TP().enPx(d, m * Math.cos(rad(t)), m * Math.sin(rad(t)));
  // Punta de una flecha (largo y giro) bajo el dedo: el giro sigue al valor actual (no salta de 360° a 0°).
  const puntaDe = (d, pt, tActual) => { const q = TP().delPx(d, pt); return { m: Math.hypot(q.x, q.y), t: TP().anguloDe(d, pt, { cerca: tActual }) }; };

  // ---------- Números exactos de la forma (p/q)·√s, con s en {1, 2, 3}: [p, q, s] ----------
  const simp = ([p, q, s]) => { if (!p) return [0, 1, 1]; const m = gcd(p, q) || 1; return [p / m * Math.sign(q), Math.abs(q / m), s]; };
  const REF = { 0: [1, 1, 1], 30: [1, 2, 3], 45: [1, 2, 2], 60: [1, 2, 1], 90: [0, 1, 1] };
  function cosE(t) {
    const u = mod360(Math.round(t)), ref = u <= 90 ? u : u <= 180 ? 180 - u : u <= 270 ? u - 180 : 360 - u, [p, q, s] = REF[ref];
    return simp([Math.cos(rad(u)) < -1e-12 ? -p : p, q, s]);
  }
  const senE = t => cosE(90 - t);
  const por = (k, [p, q, s]) => simp([k * p, q, s]), neg = v => por(-1, v), abs = ([p, q, s]) => [Math.abs(p), q, s];
  const valE = ([p, q, s]) => p / q * Math.sqrt(s);
  const raizT = (k, s) => (s === 1 ? `${k}` : `${k === 1 ? '' : k}√${s}`);
  const txt = ([p, q, s]) => (p ? `${p < 0 ? '−' : ''}${raizT(Math.abs(p), s)}${q === 1 ? '' : `/${q}`}` : '0');
  // La parte imaginaria con su i: «i», «4i», «√3 i», «(√3/2)i».
  const conI = v => { const t = txt(abs(v)); return t === '1' ? 'i' : v[1] === 1 ? `${t}${v[2] === 1 ? '' : '\u00a0'}i` : `(${t})i`; };
  const bin = (A, B) => (!B[0] ? txt(A) : !A[0] ? `${B[0] < 0 ? '−' : ''}${conI(B)}` : `${txt(A)} ${B[0] < 0 ? '−' : '+'} ${conI(B)}`);
  const par = (A, B) => `(${txt(A)}; ${txt(B)})`;
  const pz = t => (/^−/.test(t) ? `(${t})` : t);
  const cis = (m, t) => `${String(m) === '1' ? '' : `${m} `}cis ${G(mod360(t))}`;
  // θ = k · π/12, en radianes y simplificado: «π/3», «7π/12», «2π», «0».
  const pi12 = k => { if (!k) return '0'; const m = gcd(k, 12), p = k / m, q = 12 / m; return `${p === 1 ? '' : p === -1 ? '−' : f(p)}π${q === 1 ? '' : `/${q}`}`; };
  const expT = (m, k) => (k % 24 === 0 ? `${m}` : `${String(m) === '1' ? '' : m}e^{${k < 0 ? '−' : ''}i${pi12(Math.abs(k))}}`);

  // ---------- Opciones y casos ----------
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // mal(id, texto, error, bien, pero): la explicación empieza por lo que el alumno hizo bien, dice por qué falla y termina
  // en el valor de esa opción.
  const mal = (id, texto, error, bien, pero) => ({ id, clave: texto, texto: VA(texto), error, siFuera: /e\^\{/.test(texto) ? [`Bien ${bien}. Pero ${pero}; así sale `, ...VA(texto), '.'] : `Bien ${bien}. Pero ${pero}; así sale ${texto}.` });
  function opciones(correcta, ...l) {
    const vistos = new Set(), out = [];
    for (const o of [{ id: 'c', clave: correcta, texto: VA(correcta), correcta: true }, ...l]) {
      if (!o || vistos.has(o.clave) || /NaN|undefined|Infinity/.test(o.clave)) continue;
      vistos.add(o.clave); const q = Object.assign({}, o); delete q.clave; out.push(q);
    }
    return out.slice(0, 4);
  }
  const P = (tipo, texto, ...ec) => Object.assign({ tipo, texto: C(texto) }, ec.length ? { ecuacion: EC(...ec) } : {});
  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos; la semilla de «Así se resuelve» va + 900. _v guarda los
  // números del caso para la prueba propia, que rehace la respuesta por otro camino.
  const buenCaso = (tipo, r) => { for (let i = 0; i < 600; i++) { const c = tipo(r); if (c && c.ops.length === 4) return c; } throw new Error(`${tipo.name}: no salieron cuatro opciones distintas`); };
  const conVariante = (r, TIPOS, s) => Object.assign(r, { variante: Math.floor(s / TIPOS.length) % 5 });
  function ahoraCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 17), TIPOS, s));
    return { pregunta: C(c.pregunta), datos: c.datos, opciones: c.ops, solucion: Object.assign({ texto: C(c.sol[0]), ecuacion: EC(...c.sol.slice(1)) }, c.dib ? { dibujo: c.dib } : {}), _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 900), TIPOS, s));
    const pasos = c.pasos.slice(); if (c.dib) pasos[pasos.length - 1] = Object.assign({}, pasos[pasos.length - 1], { dibujo: c.dib });
    return { enunciado: C(c.pregunta), datos: c.datos, pasos, respuesta: RES(c.resp), _v: c._v };
  }

  // ---------- Ejemplos ----------
  // ej(nivel, título, enunciado, datos, pasos, respuesta, extra); pasos = [[texto, ecuación, …], …]. En nivel 3, extra.alt son
  // las cinco alternativas; el resuelto nombra las incorrectas por su valor.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(C(enunciado)), datos },
    extra.alt ? { alternativas: extra.alt.map(VA) } : {}, extra.figura ? { figura: extra.figura } : {},
    { solucion: pasos.map(p => Object.assign({ texto: C(p[0]) }, p.length > 1 ? { ecuacion: EC(...p.slice(1)) } : {})), respuesta: RES(respuesta) });
  const alt = (c, k, o) => { const l = o.slice(); l.splice(k, 0, c); return l; };

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    xy: C('x = r cos θ ; y = r sen θ'),
    r2: 'La distancia de (x; y) al origen es la raíz de x² + y²',
    neg: C('Con r negativo, se avanza al revés de donde apunta el rayo de θ'),
    vuelta: 'Un giro de 360° deja todo en el mismo lugar',
    media: C('(−r; θ) y (r; θ + 180°) son el mismo punto'),
    not: 'sen 30° = cos 60° = 1/2 ; sen 45° = cos 45° = √2/2 ; sen 60° = cos 30° = √3/2',
    tan: 'tan 30° = √3/3 ; tan 45° = 1 ; tan 60° = √3',
    ref: C('Con ángulo de referencia α, θ es 180° − α (II), 180° + α (III) o 360° − α (IV)'),
    mod: '|a + bi| es la raíz de a² + b²',
    cis: C('cis θ = cos θ + i sen θ'),
    prod: 'Al multiplicar, los módulos se multiplican y los argumentos se suman',
    div: 'Al dividir, los módulos se dividen y los argumentos se restan',
    moi: C('(r cis θ)ⁿ = rⁿ cis nθ'),
    ent: C('cis θ = 1 solo si θ es un número entero de vueltas'),
    exp: parte('r · e^{iθ} = r cis θ, con θ en radianes', PROSA),
    pi: 'π rad = 180°',
    epot: 'Al multiplicar potencias de la misma base, los exponentes se suman',
    ediv: 'Al dividir potencias de la misma base, los exponentes se restan',
  };

  // ---------- Figuras ----------
  const lado = (px, py) => (px >= -1e-9 ? (py >= -1e-9 ? 'ne' : 'se') : (py >= -1e-9 ? 'no' : 'so'));
  const FIG = datos => ({ pieza: PZ, datos, estado: {} });
  const cuadro = (k, o = {}) => Object.assign({ ventana: { x: [-k, k], y: [-k, k] } }, o);
  // Ventana de una solución de largo R: aire para los rótulos de las puntas, que ya dicen las coordenadas (sin números).
  const aire = R => cuadro(1.5 * R, { numeros: 0 });
  // El arco del giro: chico respecto a la ventana, con su rótulo en el sentido del giro.
  const giro = (v, de, a, o = {}) => Object.assign({ de, a, r: 0.19 * v.ventana.x[1], color: 'h', espiral: 8 }, o);

  // Auditoría (23 dic): la pieza pone el rótulo de un arco en su mitad. Si la mitad cae cerca del eje vertical (giros de
  // unos 120° a 240°), el rótulo quedaba pegado al «1» del eje («1150°») o encima de él. Aquí pasa a un rótulo suelto, a
  // la derecha del eje y dentro del arco, con los mismos cortes («desde», «hasta») del arco.
  const sinPisar = d => {
    const W = d.ventana.x[1], sueltos = [];
    const arcos = (d.arcos || []).map(a => {
      const de = a.de || 0, mitad = de + (a.a - de) / 2;
      if (!a.rotulo || a.cx || a.cy || Math.abs(Math.cos(rad(mitad))) >= 0.5 || Math.sin(rad(mitad)) < 0 || de > 58 || a.a < 58) return a;
      const ro = (a.r === undefined ? 0.35 : a.r) + 0.13 * W, suelto = { x: ro * Math.cos(rad(58)), y: ro * Math.sin(rad(58)) - 0.03 * W, texto: a.rotulo, color: a.color, ancla: 'start' };
      for (const k of ['desde', 'hasta']) if (a[k] !== undefined) suelto[k] = a[k];
      sueltos.push(suelto);
      const b = Object.assign({}, a); delete b.rotulo; return b;
    });
    return sueltos.length ? Object.assign({}, d, { arcos, rotulos: [...(d.rotulos || []), ...sueltos] }) : d;
  };

  // ---------- Idea 1: un punto por su distancia y su giro ----------
  // Cambia: el largo r (positivo) y el giro θ de la grúa. · Permanece: la torre en el polo, el eje polar y la escala.
  // Progresa: el carro se aleja por la pluma. · Se reserva: r negativo (la predicción).
  // Debe verse: x es r por el coseno y y, r por el seno; (−r; θ) es el punto opuesto.
  const polar = (rv, tv, o = {}) => {
    const px = rv * Math.cos(rad(tv)), py = rv * Math.sin(rad(tv)), v = o.v || cuadro(2.4, { numeros: 1 });
    return sinPisar(Object.assign({}, v, {
      rayos: o.patas ? [] : [{ ang: tv, largo: v.ventana.x[1] * 0.96, grosor: 'contorno', discontinua: true, punta: false }],
      arcos: [giro(v, 0, tv, { rotulo: o.t || G(tv) })],
      segmentos: [...(o.patas ? [{ de: [0, 0], a: [px, 0], color: 'i', discontinua: true }, { de: [px, 0], a: [px, py], color: 'i', discontinua: true }] : []), { de: [0, 0], a: [px, py], color: 'o', rotulo: o.r || `r = ${f(rv)}` }],
      puntos: [{ x: px, y: py, color: 'f', rotulo: o.p === undefined ? `(${f(px)}; ${f(py)})` : o.p, lado: lado(px, py) }],
      alt: `Punto de coordenadas polares (${f(rv)}; ${f(tv)} grados): x = ${f(px)}, y = ${f(py)}`,
    }, o.extra || {}));
  };
  const jGrua = v => polar(v.r, v.t, { p: '', r: 'r', extra: { objeto: { tipo: 'grua', t: v.t, r: v.r }, rayos: [], alt: `Una grúa vista desde arriba: la pluma giró ${f(v.t)} grados y el carro está a ${f(v.r)} de la torre` } });
  const A8 = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
  const ROMANO = t => ['I', 'II', 'III', 'IV'][Math.floor(mod360(t) / 90)], refDe = t => { const u = mod360(t); return u <= 90 ? u : u <= 180 ? 180 - u : u <= 270 ? u - 180 : 360 - u; };
  const LUGAR = [['La torre de una grúa', 'el carro'], ['Una antena de radar', 'un bote'], ['Un faro', 'una boya'], ['El centro de una plaza', 'un quiosco'], ['Un poste de luz', 'una banca']];
  function casoCart(r) {
    const c = LUGAR[r.variante], m = 2 * r.ent(1, 6), t = r.uno(A8), X = por(m, cosE(t)), Y = por(m, senE(t)), R = par(X, Y), v = aire(m);
    return { pregunta: `${c[0]} está en el origen de un plano, y ${c[1]}, en el punto polar (${m}; ${t}°), en metros. ¿Cuáles son sus coordenadas cartesianas?`, datos: [DD.xy, DD.not, DD.ref],
      ops: opciones(R,
        mal('cruza', par(Y, X), 'TR11', 'hallar los dos productos', 'x va con el coseno y se puso el del seno'),
        t > 90 ? mal('sin-cuadrante', par(abs(X), abs(Y)), 'CX18', `usar el ángulo de referencia, ${refDe(t)}°`, `falta poner los signos del cuadrante ${ROMANO(t)}`) : null,
        mal('sin-r', par(cosE(t), senE(t)), 'CP14', 'hallar el coseno y el seno', `falta multiplicarlos por ${m}`),
        mal('refx', par(X, neg(Y)), 'CP4', 'hallar los tamaños', 'el signo del seno está cambiado')),
      sol: [`El punto está en el cuadrante ${ROMANO(t)}, y eso decide los signos.`, `x = ${m} · cos ${t}° = ${txt(X)}`, `y = ${m} · sen ${t}° = ${txt(Y)}`],
      dib: FIG(polar(m, t, { v, p: R, r: `${m}`, patas: true })),
      pasos: [P('pide', `Piden x e y, y dan la distancia al origen, ${m}, y el giro, ${t}°.`), P('regla', `Multiplico la distancia por el coseno para hallar x y por el seno para hallar y. En el cuadrante ${ROMANO(t)}, ${X[0] * Y[0] > 0 ? `x e y son ${X[0] < 0 ? 'negativas' : 'positivas'}` : `x es ${X[0] < 0 ? 'negativa' : 'positiva'} e y es ${Y[0] < 0 ? 'negativa' : 'positiva'}`}.`),
        P('cuentas', `El ángulo de referencia es ${refDe(t)}°, y con él hallo los tamaños.`, `x = ${m} · ${pz(txt(cosE(t)))} = ${txt(X)}`, `y = ${m} · ${pz(txt(senE(t)))} = ${txt(Y)}`),
        P('sentido', 'Compruebo con Pitágoras que el punto queda a la distancia dada.', `x² + y² = ${f(Math.round(valE(X) ** 2))} + ${f(Math.round(valE(Y) ** 2))} = ${m * m} = ${m}²`)],
      resp: R, _v: { tipo: 'cart', r: m, t } };
  }
  function casoNombre(r) {
    const m = r.ent(2, 9), t = 5 * r.ent(2, 70), T = mod360(t + 180), R = `(${m}; ${T}°)`, v = aire(m); if (t % 90 === 0) return null;
    return { pregunta: `¿Qué par polar, con r positivo y θ entre 0° y 360°, nombra el mismo punto que (−${m}; ${t}°)?`, datos: [DD.neg, DD.vuelta],
      ops: opciones(R,
        mal('sin-signo', `(${m}; ${t}°)`, 'CP3', 'poner r positivo', 'al quitarle el signo sin mover el rayo se pasa al punto opuesto'),
        mal('refx', `(${m}; ${mod360(-t)}°)`, 'CP4', 'mover el rayo', 'cambiar el signo de θ refleja el punto en el eje horizontal, y hacía falta media vuelta'),
        mal('refy', `(${m}; ${mod360(180 - t)}°)`, 'CP5', 'usar 180°', 'restarle θ refleja el punto en el eje vertical, y la media vuelta se suma')),
      sol: [`Avanzar al revés equivale a dar media vuelta y avanzar de frente.${t + 180 >= 360 ? ' Como pasa de 360°, se quita una vuelta.' : ''}`, `${t}° + 180° = ${t + 180}°`, ...(t + 180 >= 360 ? [`${t + 180}° − 360° = ${T}°`] : [])],
      dib: FIG(polar(-m, t, { v, p: '', r: `${m}`, extra: { alt: `El rayo de ${t} grados y el punto al otro lado del polo, a ${m}` } })),
      pasos: [P('pide', 'Piden otro nombre del mismo punto, esta vez con r positivo.'), P('datos', `El rayo apunta a ${t}°, pero r es negativo. El punto está a ${m} del polo, del lado contrario al rayo.`),
        P('regla', 'El lado contrario de un rayo se alcanza con media vuelta, así que sumo 180° al giro.', `${t}° + 180° = ${t + 180}°`),
        ...(t + 180 >= 360 ? [P('cuentas', 'El giro pasa de una vuelta. Le quito 360° y el punto no se mueve.', `${t + 180}° − 360° = ${T}°`)] : [P('cuentas', 'El giro no llega a una vuelta, así que queda como está.', `θ = ${T}°`)]),
        P('sentido', `El rayo dado apunta al cuadrante ${ROMANO(t)} y el punto está en el ${ROMANO(T)}, que es el opuesto.`)],
      resp: R, _v: { tipo: 'nombre', r: -m, t } };
  }
  function casoPolar(r) {
    const t = r.uno(A8.filter(a => a > 90)), q = refDe(t) === 45, k = r.ent(1, 7), m = q ? [k, 1, 2] : [2 * k, 1, 1], X = q ? por(k, simp([Math.sign(Math.cos(rad(t))), 1, 1])) : por(2 * k, cosE(t)), Y = q ? por(k, simp([Math.sign(Math.sin(rad(t))), 1, 1])) : por(2 * k, senE(t));
    const mT = txt(m), R = `(${mT}; ${t}°)`, m2 = Math.round(valE(m) ** 2), v = aire(valE(m)), at = mod360(Math.round(deg(Math.atan(valE(Y) / valE(X)))));
    return { pregunta: `Un punto tiene coordenadas cartesianas ${par(X, Y)}. ¿Cuáles son sus coordenadas polares, con r positivo y θ entre 0° y 360°?`, datos: [DD.r2, DD.tan, DD.ref],
      ops: opciones(R,
        at !== t ? mal('arctan', `(${mT}; ${at}°)`, 'CX17', 'dividir y entre x', `el arco tangente no mira los signos, y el punto está en el cuadrante ${ROMANO(t)}`) : null,
        mal('ref', `(${mT}; ${refDe(t)}°)`, 'CX18', 'hallar la distancia', `${refDe(t)}° es el ángulo con el eje x, y falta contarlo desde el lado positivo`),
        m2 !== valE(m) ? mal('sin-raiz', `(${m2}; ${t}°)`, 'CX11', 'hallar el giro', 'a la suma de los cuadrados le falta la raíz') : null,
        mal('otro', `(${mT}; ${t < 180 ? 360 - refDe(t) : 180 - refDe(t)}°)`, 'POL-CUADRANTE', 'hallar la distancia', 'ese giro lleva a otro cuadrante')),
      sol: [`La distancia sale de Pitágoras, y el giro, del cuadrante ${ROMANO(t)}.`, `r = √(${m2}) = ${mT}`, `tan α = {${txt(abs(Y))}¦${txt(abs(X))}} = tan ${refDe(t)}°`, `θ = ${t < 180 ? '180° − ' : t < 270 ? '180° + ' : '360° − '}${refDe(t)}° = ${t}°`],
      dib: FIG(polar(valE(m), t, { v, p: par(X, Y), r: `${mT}`, patas: true })),
      pasos: [P('pide', 'Piden la distancia al origen, r, y el giro desde el eje polar, θ.'), P('regla', 'La distancia es la hipotenusa del triángulo cuyos catetos son x e y.', `r = √(${f(Math.round(valE(X) ** 2))} + ${f(Math.round(valE(Y) ** 2))}) = ${mT}`),
        P('cuentas', 'Con los tamaños, sin signo, hallo el ángulo de referencia.', `tan α = {${txt(abs(Y))}¦${txt(abs(X))}}`, `α = ${refDe(t)}°`),
        P('cuentas', `x es ${X[0] < 0 ? 'negativa' : 'positiva'} e y es ${Y[0] < 0 ? 'negativa' : 'positiva'}, así que el punto está en el cuadrante ${ROMANO(t)}.`, `θ = ${t < 180 ? '180° − ' : t < 270 ? '180° + ' : '360° − '}${refDe(t)}° = ${t}°`),
        P('sentido', `El giro de ${t}° termina en el cuadrante ${ROMANO(t)}, donde está el punto.`)],
      resp: R, _v: { tipo: 'polar', x: valE(X), y: valE(Y) } };
  }
  const TIPOS1 = [casoCart, casoNombre, casoPolar];
  const EJEMPLOS_1 = [
    ej(1, 'La grúa mira al norte', 'El carro de una grúa está en el punto polar (4; 90°), en metros. ¿Cuáles son sus coordenadas cartesianas?', [DD.xy, 'cos 90° = 0 ; sen 90° = 1'], [['Un giro de 90° apunta hacia arriba, así que el punto no se aparta del eje y.', 'x = 4 · 0 = 0', 'y = 4 · 1 = 4']], '(0; 4)'),
    ej(1, 'Cuánto avanza a la derecha', 'Una boya está en el punto polar (6; 60°), en kilómetros. ¿Cuánto vale su x?', [DD.xy, DD.not], [['La x es la distancia por el coseno del giro.', 'x = 6 · {1¦2} = 3']], '3 km'),
    ej(1, 'Cuánto sube una cometa', 'Una cometa está al final de un hilo tenso de 10 m, y el hilo forma 30° con el piso. ¿A qué altura está?', [DD.xy, DD.not], [['El hilo es la distancia al polo, y la altura es la coordenada y.', 'y = 10 · {1¦2} = 5']], '5 m'),
    ej(1, 'Una vuelta de más', 'Un punto se escribió como (3; 400°). ¿Cómo se escribe con θ entre 0° y 360°?', [DD.vuelta], [['Se quita una vuelta entera, y el punto no se mueve.', '400° − 360° = 40°']], '(3; 40°)'),
    ej(1, 'La distancia al polo', 'Un punto tiene coordenadas cartesianas (6; 8). ¿Cuánto vale r?', [DD.r2], [['La distancia al origen es la hipotenusa de un triángulo de catetos 6 y 8.', 'r = √(36 + 64) = 10']], '10'),
    ej(2, 'De polares a cartesianas', 'Un dron está en el punto polar (8; 135°), en metros. ¿Cuáles son sus coordenadas cartesianas?', [DD.xy, DD.not, DD.ref], [['El giro termina en el II, y su ángulo de referencia es 45°.', '180° − 135° = 45°'], ['En el II, x es negativa y la otra coordenada, positiva.', 'x = 8 · (−{√2¦2}) = −4√2', 'y = 8 · {√2¦2} = 4√2']], '(−4√2; 4√2)'),
    ej(2, 'De cartesianas a polares', 'Escribe el punto (5; −5) en coordenadas polares, con r positivo y θ entre 0° y 360°.', [DD.r2, DD.tan, DD.ref], [['La distancia sale de Pitágoras.', 'r = √(25 + 25) = 5√2'], ['Los dos catetos miden 5, así que α es 45°. El punto está en el IV.', 'θ = 360° − 45° = 315°']], '(5√2; 315°)'),
    ej(2, 'Un radio negativo', '¿Cuáles son las coordenadas cartesianas del punto polar (−4; 60°)?', [DD.xy, DD.neg, DD.not], [['El signo de r entra en la cuenta tal como está.', 'x = −4 · {1¦2} = −2', 'y = −4 · {√3¦2} = −2√3'], ['El rayo de 60° apunta al I, y el punto queda en el III, del otro lado del polo.']], '(−2; −2√3)'),
    ej(2, 'Otro nombre del punto', 'Escribe el punto (−5; 110°) con r positivo y θ entre 0° y 360°.', [DD.neg], [['Avanzar al revés del rayo es dar media vuelta y avanzar de frente.', '110° + 180° = 290°']], '(5; 290°)'),
    ej(2, 'Un punto sobre un eje', 'Escribe el punto (0; −7) en coordenadas polares, con r positivo y θ entre 0° y 360°.', [DD.r2], [['El punto está 7 por debajo del origen, sobre el eje y. Desde el eje polar hay que girar tres cuartos de vuelta para mirarlo.', 'θ = 3 · 90° = 270°']], '(7; 270°)'),
    ej(3, 'Una curva con centro', 'La curva de ecuación polar r = 6 cos θ es una circunferencia. ¿Cuál es su centro, en coordenadas cartesianas?', ['x = r cos θ ; r² = x² + y²', '(x − h)² + y² = k² tiene centro (h; 0) y radio k'].map(C), [['Se multiplican los dos lados por r, para que aparezcan r² y x.', 'r² = 6 · r cos θ', 'x² + y² = 6x'], ['Se pasa 6x a la izquierda y se completa el cuadrado.', '(x − 3)² + y² = 9'],
      ['El (6; 0) toma el diámetro como centro y el (−3; 0) cambia un signo. El (0; 3) sale con seno en lugar de coseno, y en el (3; 3) sobra la segunda coordenada.']], '(3; 0)', { alt: alt('(3; 0)', 2, ['(6; 0)', '(−3; 0)', '(0; 3)', '(3; 3)']) }),
    ej(3, 'Una recta en polares', '¿Qué figura forman los puntos que cumplen r cos θ = 4?', ['x = r cos θ ; y = r sen θ'].map(C), [['El producto de r por el coseno es la x del punto, así que todos tienen x = 4.', 'x = 4'],
      ['La recta y = 4 pide r sen θ = 4. La circunferencia de radio 4 pide r = 4, y el rayo de 4° pide θ = 4°. La recta y = x + 4 mezcla las dos coordenadas.']], 'la recta x = 4', { alt: alt('la recta x = 4', 0, ['la recta y = 4', 'la circunferencia de radio 4', 'el rayo de 4°', 'la recta y = x + 4']) }),
    ej(3, 'El que no es', 'Cuatro de estos pares nombran el mismo punto que (2; 50°). ¿Cuál no?', [DD.vuelta, DD.media], [['El (2; 410°) suma una vuelta y el (2; −310°) la resta: siguen en el rayo de 50°.', '50° + 360° = 410°', '50° − 360° = −310°'], ['El (−2; 230°) y el (−2; −130°) cambian el signo de r y dan media vuelta.', '50° + 180° = 230°', '50° − 180° = −130°'], ['Con r = −2 y 130°, el punto queda en la dirección de 310°, que no es la de 50°.']], '(−2; 130°)', { alt: alt('(−2; 130°)', 4, ['(2; 410°)', '(−2; 230°)', '(2; −310°)', '(−2; −130°)']) }),
    ej(3, 'Dos cargas de la grúa', 'Una grúa dejó una carga en el punto polar (6; 20°) y otra en (8; 110°), en metros. ¿Qué distancia hay entre las dos cargas?', ['Los dos rayos salen de la torre', 'Teorema de Pitágoras: hipotenusa² = cateto² + cateto²'], [['Entre los dos rayos hay un ángulo recto, así que 6 y 8 son catetos.', '110° − 20° = 90°'], ['La distancia es la hipotenusa.', '√(6² + 8²) = √(100) = 10'],
      ['El 14 suma los catetos y el 2 los resta. El 100 no saca la raíz, y el √28 resta los cuadrados.']], '10 m', { alt: alt('10 m', 1, ['14 m', '2 m', '100 m', '√28 m']) }),
    ej(3, 'Falta el giro', 'Un punto está a 6 del polo. Su y vale −3 y su x es negativa. ¿Cuánto mide θ, entre 0° y 360°?', [DD.xy, DD.not, DD.ref], [['El seno de θ es la segunda coordenada entre la distancia.', 'sen θ = {−3¦6} = −{1¦2}'], ['El ángulo de referencia es 30°. Con las dos coordenadas negativas, el punto está en el III.', 'θ = 180° + 30° = 210°'],
      ['El 330° da x positiva. El 30° y el 150° dan y positiva, y el 240° confunde el seno con el coseno.']], '210°', { alt: alt('210°', 3, ['330°', '30°', '150°', '240°']) }),
  ];
  // «En el mundo» 1. Mensaje LaserScan de ROS (abierto el 23 dic 2026): «Single scan from a planar laser range-finder», con
  // «angle_min # start angle of the scan [rad]», «angle_increment # angular distance between measurements [rad]» y
  // «ranges # range data [m]». El cuarto del dibujo es inventado; sus distancias las calcula la pieza.
  const MUNDO_1 = {
    hecho: 'Un robot dibuja tu cuarto con distancias y giros',
    parrafos: ['Algunos robots que se mueven solos dentro de una casa llevan un láser que gira. En cada dirección, el láser mide qué tan lejos está lo primero que encuentra: una pared, una puerta, la pata de una mesa. Con una vuelta completa, el robot ya tiene el contorno del cuarto.',
      'En el programa que usan muchos de esos robots, la lectura se guarda como una lista de distancias. También se anota el ángulo de la primera y cuánto gira el láser entre una y otra. Eso son coordenadas polares: el lugar en la lista da el giro y el número da el largo.'],
    figura: { pieza: PZ, datos: { mundo: 'robot', ang: 60, alt: 'Un cuarto visto desde arriba: de un robot redondo salen rayos hasta las paredes y los muebles; uno está marcado, con r = 2,42 m y θ = 60 grados' } },
    pregunta: { texto: 'El robot está en el origen y cuenta el giro desde su derecha. La lista dice 4 m en la dirección de 120°. ¿Dónde está la pared, en metros?',
      opciones: [{ id: 'c', texto: '2 a la izquierda y 3,46 adelante', correcta: true },
        { id: 'signo', texto: '2 a la derecha y 3,46 adelante', error: 'CX18', siFuera: 'Bien hallar los tamaños con 60°. Pero 120° pasa de 90°, y desde ahí el punto queda a la izquierda.' },
        { id: 'cruza', texto: '3,46 a la izquierda y 2 adelante', error: 'TR11', siFuera: 'Bien ubicar el cuadrante. Pero el coseno da el avance de costado, y aquí se usó el seno.' }],
      porque: 'El avance de costado es 4 · cos 120° = −2, y el de frente, 4 · sen 120° ≈ 3,46. El signo menos dice que la pared está a la izquierda.' },
    fuente: 'Mensaje LaserScan de ROS, el sistema libre para robots (docs.ros.org).',
    voz: 'Una lista de distancias ya es un mapa.',
  };
  const s3 = Math.sqrt(3);
  const pred1 = polar(2, 30, { extra: { segmentos: [], puntos: [], circulos: [{ r: 2, discontinua: true }], alt: 'El rayo de 30 grados y la circunferencia de radio 2 con centro en el polo' } });
  const polares = {
    id: 'polar-punto',
    titulo: 'Ubicar con distancia y giro',
    pregunta: '¿Cómo se ubica un punto sin decir cuánto va a la derecha y cuánto sube?',
    temas: ['Coordenadas polares'],
    pieza: PZ,
    aprendizaje: 'Un punto queda fijado por su distancia al polo y su giro, y de ahí salen su x y su y.',
    actividad: 'Girar la pluma de una grúa y mover su carro.',
    lee: { tarjetas: [
      { titulo: 'Una grúa vista desde arriba', texto: 'La pluma de una grúa gira alrededor de la torre, y un carro corre por ella llevando la carga. Para decirle dónde soltarla bastan dos números: cuánto girar y a qué distancia de la torre. No hace falta contar cuadritos a la derecha y hacia arriba.', dibujo: { datos: jGrua({ r: 1.5, t: 120 }), estado: {} } },
      { titulo: 'El par (r; θ)', texto: 'El punto fijo, donde está la torre, se llama polo. La distancia del polo al punto es r, y el giro es θ, que se lee «zeta» o «theta». El giro se cuenta desde el eje polar, que es el lado derecho del eje x, en sentido contrario al de las agujas del reloj.' },
      { titulo: 'Qué mirar al jugar', texto: 'La distancia y el giro forman un triángulo rectángulo con el eje x: r es la hipotenusa. Mientras mueves la grúa, compara cuánto avanza el carro hacia la derecha con cuánto sube, y fíjate en cuándo una de las dos coordenadas se vuelve negativa.' },
    ] },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: C('La torre está en el polo. Gira la pluma con θ y mueve el carro con r.'),
      mision: { texto: 'Deja el carro en x = 1, por encima del eje x.', logrado: v => Math.abs(v.r * Math.cos(rad(v.t)) - 1) < 1e-9 && v.r * Math.sin(rad(v.t)) > 1e-9, bien: 'Listo: a 2 de la torre, con 60°, la x es la mitad de r.', pista: 'Con el carro lo más lejos posible, busca el giro cuyo coseno es 1/2.' },
      voz: 'Primero el giro; después, el largo.',
      leyenda: [{ s: LA('r'), t: 'la distancia de la torre al carro' }, { s: GI('θ'), t: 'el giro de la pluma' }],
      controles: [
        { id: 'r', etiqueta: 'r', color: 'c-o', min: 0.5, max: 2, paso: 0.5, inicio: 1.5, decimales: 1 },
        { id: 't', etiqueta: 'θ', color: 'c-h', min: 0, max: 330, paso: 30, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: jGrua(v), estado: {} }),
      lectura: v => { const q = (k, fn, n) => { const y = v.r * fn(rad(v.t)); return `${k} = ${f(v.r)} · ${n} ${f(v.t)}° ${Math.abs(y * 100 - Math.round(y * 100)) < 1e-9 ? '=' : '≈'} ${f(y)}`; }; return EC(q('x', Math.cos, 'cos'), q('y', Math.sin, 'sen')); },
      minimo: 3,
      // Se arrastra el carro: su distancia al polo es r y su giro es θ.
      arrastres: [{ id: 'punto', etiqueta: 'carro de la grúa', color: 'c-f', donde: v => enP(jGrua(v), v.r, v.t), mover: (pt, v) => { const u = puntaDe(jGrua(v), pt, v.t); return { r: u.m, t: u.t }; } }],
    },
    predice: {
      pregunta: C('¿Dónde está el punto de coordenadas polares (r; θ) = (−2; 30°)?'),
      datos: [DD.neg, 'sen 30° = 1/2 ; cos 30° = √3/2'],
      voz: 'Primero el rayo de 30°; después, el signo de r.',
      opciones: [
        { id: 'c', texto: 'En (−√3; −1), tercer cuadrante', correcta: true },
        { id: 'sin-signo', texto: 'En (√3; 1), primer cuadrante', error: 'CP3', siFuera: 'Bien usar el rayo de 30° y la distancia 2. Pero ese punto es (2; 30°): con r negativo se camina hacia el otro lado del polo.' },
        { id: 'refx', texto: 'En (√3; −1), cuarto cuadrante', error: 'CP4', siFuera: 'Bien ver que algo cambia de signo. Pero solo cambió la y, como en un espejo puesto sobre el eje x, y al cruzar el polo cambian las dos.' },
        { id: 'refy', texto: 'En (−√3; 1), segundo cuadrante', error: 'CP5', siFuera: 'Bien pasar a la izquierda. Pero solo cambió la x, como en un espejo puesto sobre el eje y, y al cruzar el polo cambian las dos.' },
      ],
      dibujo: { datos: pred1, estado: {} },
      revelar: { datos: polar(-2, 30, { p: '(−√3; −1)', r: ' ', extra: { circulos: [{ r: 2, discontinua: true }] } }), estado: {} },
      coincide: 'Coincide: con r = −2 se camina al revés del rayo, y las dos coordenadas salen negativas.',
      noCoincide: 'Revisemos el segmento naranja: sale del polo hacia el lado contrario del rayo de 30°.',
    },
    mira: {
      haz: ['Avanza al revés del rayo', 'Haz la cuenta con el signo', 'Llega por el otro lado'],
      datos: polar(-2, 30, { extra: {
        circulos: [{ r: 2, discontinua: true }],
        rayos: [{ ang: 30, largo: 2.3, grosor: 'contorno', discontinua: true, punta: false, desde: 1 }],
        arcos: [{ de: 0, a: 30, r: 0.55, color: 'h', rotulo: '30°', desde: 1, hasta: 3 }, { de: 0, a: 210, r: 0.55, color: 'h', rotulo: '210°', desde: 4 }],
        segmentos: [{ de: [0, 0], a: [-s3, -1], color: 'o', desde: 2 }],
        puntos: [{ x: -s3, y: -1, color: 'f', rotulo: '(−√3; −1)', lado: 'so', desde: 3 }],
        alt: 'El rayo de 30 grados; r = −2 lleva al punto opuesto, (−√3; −1), que también es (2; 210 grados)' } }),
      voz: 'El signo de r dice hacia qué lado del polo caminar.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El giro de 30° pone la dirección del rayo. Todavía no dice a qué lado del polo está el punto.', ecuacion: EC('θ = 30°') },
        { estado: { corte: 2 }, texto: 'Como r es negativo, se avanzan 2 unidades al revés del rayo, cruzando el polo.', ecuacion: EC('r = −2') },
        { estado: { corte: 3 }, texto: 'La cuenta da lo mismo si r entra con su signo.', ecuacion: EC('x = −2 · {√3¦2} = −√3', 'y = −2 · {1¦2} = −1') },
        { estado: { corte: 4 }, texto: 'Se llega al mismo lugar girando media vuelta más y avanzando de frente. El punto tiene dos nombres.', ecuacion: EC('30° + 180° = 210°', '(−2; 30°) = (2; 210°)') },
      ],
    },
    regla: {
      texto: 'La x es la distancia por el coseno del giro, y la y, la distancia por el seno. Al revés, r sale de Pitágoras y θ, del cuadrante del punto. Cada punto tiene muchos nombres: sumar 360° al giro no lo mueve, y cambiar el signo de r equivale a dar media vuelta.',
      ecuacion: EC('x = r cos θ', 'y = r sen θ', 'r² = x² + y²', '(−r; θ) = (r; θ + 180°)'),
      condicion: 'θ se cuenta desde el eje polar, en sentido contrario al de las agujas del reloj; en el polo, r es 0 y cualquier θ sirve.',
      voz: 'Muchos nombres, un solo punto.',
      dibujo: FIG(polar(2, 120, { v: cuadro(2.4, { numeros: 1 }), p: '(−1; √3)', r: ' ', patas: true, extra: { rayos: [], rotulos: [{ x: -0.75, y: 1.45, texto: 'r = 2', color: 'o', ancla: 'start' }] } })),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: PZ, voz: 'Dibuja el rayo antes de hacer la cuenta.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: el argumento de un complejo ----------
  // Cambia: las partes a (positiva) y b de z = a + bi. · Permanece: el plano complejo y su escala.
  // Progresa: el largo naranja y el arco del argumento. · Se reserva: a negativa, donde arctan(b/a) engaña (la predicción).
  // Debe verse: el argumento se cuenta desde el eje real positivo, según el cuadrante de (a; b).
  const complejo = (av, bv, o = {}) => {
    const m = Math.hypot(av, bv), t = mod360(deg(Math.atan2(bv, av))), v = o.v || cuadro(3.4, { numeros: 1 });
    return sinPisar(Object.assign({}, v, { nombres: ['Re', 'Im'],
      segmentos: [{ de: [0, 0], a: [av, 0], color: 'i', discontinua: true }, { de: [av, 0], a: [av, bv], color: 'i', discontinua: true }, { de: [0, 0], a: [av, bv], color: 'o', punta: true, rotulo: o.m || `|z| = ${f(m)}` }].filter(s => s.de[0] !== s.a[0] || s.de[1] !== s.a[1]),
      arcos: m && t ? [giro(v, 0, t, { rotulo: o.t || G(t) })] : [],
      puntos: [{ x: av, y: bv, color: 'f', rotulo: o.z === undefined ? `${f(av)} ${bv < 0 ? '−' : '+'} ${Math.abs(bv) === 1 ? '' : f(Math.abs(bv))}i` : o.z, lado: lado(av, bv) }],
      alt: `z = ${f(av)} ${bv < 0 ? '−' : '+'} ${f(Math.abs(bv))}i: módulo ${f(m)} y argumento ${G(t)}`,
    }, o.extra || {}));
  };
  const jDron = v => complejo(v.a, v.b, { z: '', m: '|z|', extra: { objeto: { tipo: 'dron', x: v.a, y: v.b }, alt: `Un dron sobre un patio: ${f(v.a)} a la derecha de su plataforma y ${v.b < 0 ? `${f(-v.b)} hacia abajo` : `${f(v.b)} hacia arriba`}` } });
  // Un complejo exacto de argumento t: { A, B, m (texto), M (número), m2 }.
  function exacto(r, t, tope = 4) {
    if (refDe(t) === 45) { const k = r.ent(1, 2 * tope - 1), s = g => [Math.sign(g(rad(t))) * k, 1, 1]; return { A: s(Math.cos), B: s(Math.sin), m: txt([k, 1, 2]), M: k * Math.SQRT2, m2: 2 * k * k }; }
    const m = 2 * r.ent(1, tope); return { A: por(m, cosE(t)), B: por(m, senE(t)), m: `${m}`, M: m, m2: m * m };
  }
  function casoTrig(r) {
    const t = r.uno(A8), z = exacto(r, t), R = cis(z.m, t), v = aire(z.M), at = mod360(Math.round(deg(Math.atan(valE(z.B) / valE(z.A))))), al = refDe(t);
    return { pregunta: `Escribe z = ${bin(z.A, z.B)} en la forma r cis θ, con θ entre 0° y 360°.`, datos: [DD.mod, DD.tan, DD.ref],
      ops: opciones(R,
        at !== t ? mal('arctan', cis(z.m, at), 'CX17', 'dividir b entre a', `el arco tangente no distingue el cuadrante, y z está en el ${ROMANO(t)}`) : null,
        t !== al ? mal('ref', cis(z.m, al), 'CX18', 'hallar el módulo', `${al}° es el ángulo con el eje real, y falta contarlo desde el lado positivo`) : null,
        z.m2 !== z.M ? mal('sin-raiz', cis(z.m2, t), 'CX11', 'hallar el argumento', 'a la suma de los cuadrados le falta la raíz') : null,
        mal('otro', cis(z.m, t < 180 ? 360 - al : 180 - al), 'POL-CUADRANTE', 'hallar el módulo', 'ese giro lleva a otro cuadrante'),
        mal('otro2', cis(z.m, 180 + al), 'POL-CUADRANTE', 'hallar el módulo', 'ese giro lleva a otro cuadrante')),
      sol: [`El módulo es la distancia al origen, y el argumento sale del cuadrante ${ROMANO(t)}.`, `|z| = √(${z.m2}) = ${z.m}`, `α = ${al}°`, ...(t > 90 ? [`θ = ${t < 180 ? '180° − ' : t < 270 ? '180° + ' : '360° − '}${al}° = ${t}°`] : ['θ = α, porque z está en el I'])],
      dib: FIG(complejo(valE(z.A), valE(z.B), { v, z: bin(z.A, z.B), m: z.m, t: `${t}°` })),
      pasos: [P('pide', 'Piden escribir z con su largo y su giro, en lugar de sus dos partes.'), P('datos', `z es el punto ${par(z.A, z.B)} del plano. Por los signos, está en el cuadrante ${ROMANO(t)}.`),
        P('regla', 'El módulo es la distancia de ese punto al origen.', `|z| = √(${f(Math.round(valE(z.A) ** 2))} + ${f(Math.round(valE(z.B) ** 2))}) = ${z.m}`),
        P('cuentas', `Con los tamaños hallo el ángulo de referencia. Después cuento el giro hasta el cuadrante ${ROMANO(t)}.`, `tan α = {${txt(abs(z.B))}¦${txt(abs(z.A))}}`, `α = ${al}°`, `θ = ${t}°`),
        P('sentido', `Un giro de ${t}° termina en el cuadrante ${ROMANO(t)}, que es donde está z.`)],
      resp: R, _v: { tipo: 'complejo', a: valE(z.A), b: valE(z.B), forma: 'cis' } };
  }
  function casoBin(r) {
    const t = r.uno(A8), m = 2 * r.ent(1, 6), A = por(m, cosE(t)), B = por(m, senE(t)), R = bin(A, B), v = aire(m);
    return { pregunta: `Escribe z = ${cis(m, t)} en la forma a + bi.`, datos: [DD.cis, DD.not, DD.ref],
      ops: opciones(R,
        mal('cruza', bin(B, A), 'TR11', 'hallar los dos productos', 'la parte real lleva el coseno, y se puso el seno'),
        t > 90 ? mal('ref', bin(abs(A), abs(B)), 'CX18', `usar el ángulo de referencia, ${refDe(t)}°`, `faltan los signos del cuadrante ${ROMANO(t)}`) : null,
        mal('sin-r', bin(cosE(t), senE(t)), 'CP14', 'hallar el coseno y el seno', `falta multiplicar por ${m}`),
        mal('conj', bin(A, neg(B)), 'CP4', 'hallar los tamaños', 'el signo del seno está cambiado')),
      sol: ['El módulo multiplica al coseno y al seno.', `a = ${m} · cos ${t}° = ${txt(A)}`, `b = ${m} · sen ${t}° = ${txt(B)}`],
      dib: FIG(complejo(valE(A), valE(B), { v, z: R, m: `${m}`, t: `${t}°` })),
      pasos: [P('pide', 'Piden las dos partes de z, y dan su largo y su giro.'), P('regla', 'cis θ es una abreviatura. Al escribirla completa, el módulo multiplica a los dos términos.', `z = ${m}(cos ${t}° + i sen ${t}°)`),
        P('cuentas', `El giro termina en el cuadrante ${ROMANO(t)}, con ángulo de referencia ${refDe(t)}°.`, `a = ${m} · ${pz(txt(cosE(t)))} = ${txt(A)}`, `b = ${m} · ${pz(txt(senE(t)))} = ${txt(B)}`),
        P('sentido', `Los signos de las dos partes son los del cuadrante ${ROMANO(t)}, y sus cuadrados suman ${m * m}, que es ${m}².`)],
      resp: R, _v: { tipo: 'polarz', r: m, t } };
  }
  // Ternas con su ángulo redondeado al grado: [cateto a, cateto b, |z|, α].
  const TERNAS = [[3, 4, 5, 53], [4, 3, 5, 37], [5, 12, 13, 67], [12, 5, 13, 23], [8, 15, 17, 62], [15, 8, 17, 28]];
  function casoTerna(r) {
    const [p, q, h, al] = r.uno(TERNAS), k = h < 10 ? r.ent(1, 3) : 1, c = r.uno([2, 3, 4]), a = (c === 4 ? 1 : -1) * p * k, b = (c === 2 ? 1 : -1) * q * k, t = c === 2 ? 180 - al : c === 3 ? 180 + al : 360 - al, z = `${f(a)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b))}i`, R = `${t}°`;
    const DR = ['', '', 'a la izquierda y hacia arriba', 'a la izquierda y hacia abajo', 'a la derecha y hacia abajo'][c];
    return { pregunta: `Un dron está ${DR} de su plataforma, en z = ${z}. ¿Cuánto mide su argumento, redondeado al grado?`, datos: [`tan ${al}° ≈ ${q}/${p}`, DD.ref],
      ops: opciones(R,
        mal('ref', `${al}°`, 'CX18', 'hallar el ángulo de referencia', 'falta contarlo desde el eje real positivo'),
        mal('comp', `${c === 2 ? 180 - (90 - al) : c === 3 ? 180 + 90 - al : 270 + al}°`, 'POL-COMPLEMENTO', 'ubicar el cuadrante', 'el ángulo se midió con el eje imaginario'),
        mal('otro', `${c === 2 ? 180 + al : c === 3 ? 360 - al : 180 - al}°`, 'POL-CUADRANTE', `usar ${al}° como referencia`, `ese giro no termina en el cuadrante ${ROMANO(t)}`)),
      sol: [`Con los tamaños sale el ángulo de referencia, y el cuadrante ${ROMANO(t)} dice cómo contarlo.`, `tan α = {${f(q * k)}¦${f(p * k)}}${k > 1 ? ` = {${q}¦${p}}` : ''}`, `θ ≈ ${c === 2 ? '180° − ' : c === 3 ? '180° + ' : '360° − '}${al}° = ${t}°`],
      dib: FIG(complejo(a, b, { v: aire(h * k), z, m: f(h * k), t: `${t}°` })),
      pasos: [P('pide', 'Piden el giro desde el eje real positivo hasta la flecha de z.'), P('datos', `La parte real es ${a < 0 ? 'negativa' : 'positiva'} y la imaginaria, ${b < 0 ? 'negativa' : 'positiva'}: z está en el cuadrante ${ROMANO(t)}.`),
        P('regla', 'Primero hallo el ángulo que forma con el eje real, usando los tamaños sin signo.', `tan α = {${f(q * k)}¦${f(p * k)}}`, `α ≈ ${al}°`), P('cuentas', `En el ${ROMANO(t)}, ese ángulo se ${c === 3 ? 'suma a' : 'resta de'} ${c === 4 ? 'una vuelta' : 'media vuelta'}.`, `θ ≈ ${c === 2 ? '180° − ' : c === 3 ? '180° + ' : '360° − '}${al}° = ${t}°`),
        P('sentido', `${t}° está entre ${90 * (c - 1)}° y ${90 * c}°, los límites del cuadrante ${ROMANO(t)}.`)],
      resp: R, _v: { tipo: 'arg', a, b } };
  }
  const TIPOS2 = [casoTrig, casoBin, casoTerna];
  const EJEMPLOS_2 = [
    ej(1, 'El módulo de un complejo', '¿Cuánto vale el módulo de z = 5 + 12i?', [DD.mod], [['El módulo es la distancia de (5; 12) al origen.', '|z| = √(25 + 144) = 13']], '13'),
    ej(1, 'En qué cuadrante cae', '¿En qué cuadrante está z = −4 + 7i?', ['z = a + bi es el punto (a; b) del plano'], [['La parte real es negativa, así que está a la izquierda. La imaginaria es positiva, así que está arriba.']], 'en el II'),
    ej(1, 'Un complejo sobre el eje', '¿Cuál es el argumento de z = 6i, entre 0° y 360°?', ['z = a + bi es el punto (a; b) del plano'], [['Su parte real es 0, así que es el punto (0; 6). Está sobre el eje imaginario, hacia arriba: un cuarto de vuelta.', 'θ = 90°']], '90°'),
    ej(1, 'Solo la parte real', '¿Cuánto vale la parte real de z = 10 cis 60°?', [DD.cis, DD.not], [['La parte real es el módulo por el coseno del argumento.', 'a = 10 · {1¦2} = 5']], '5'),
    ej(1, 'De la referencia al argumento', 'Un complejo está en el IV cuadrante y su flecha forma 25° con el eje real. ¿Cuál es su argumento, entre 0° y 360°?', [DD.ref], [['En el IV faltan 25° para completar la vuelta.', 'θ = 360° − 25° = 335°']], '335°'),
    ej(2, 'Partes iguales, signos distintos', 'Escribe z = 3 − 3i en la forma r cis θ, con θ entre 0° y 360°.', [DD.mod, DD.tan, DD.ref], [['El módulo es la distancia al origen.', '|z| = √(9 + 9) = 3√2'], ['Los catetos miden lo mismo, así que α es 45°. El punto (3; −3) está en el IV.', 'θ = 360° − 45° = 315°']], '3√2 cis 315°'),
    ej(2, 'Con raíz en la parte real', 'Escribe z = −√3 + i en la forma r cis θ, con θ entre 0° y 360°.', [DD.mod, DD.tan, DD.ref], [['El módulo es la distancia al origen.', '|z| = √(3 + 1) = 2'], ['La tangente de α es 1/√3, que es √3/3. El punto está en el II.', 'α = 30°', 'θ = 180° − 30° = 150°']], '2 cis 150°'),
    ej(2, 'Las dos partes negativas', 'Escribe z = −5√3 − 5i en la forma r cis θ, con θ entre 0° y 360°.', [DD.mod, DD.tan, DD.ref], [['El módulo es la distancia al origen.', '|z| = √(75 + 25) = 10'], ['La tangente de α es 5/(5√3), que es √3/3. El punto está en el III.', 'α = 30°', 'θ = 180° + 30° = 210°']], '10 cis 210°'),
    ej(2, 'De cis a sus dos partes', 'Escribe z = 8 cis 120° en la forma a + bi.', [DD.cis, DD.not, DD.ref], [['El giro termina en el II, con referencia de 60°: el coseno es negativo y el seno, positivo.', 'a = 8 · (−{1¦2}) = −4', 'b = 8 · {√3¦2} = 4√3']], '−4 + 4√3\u00a0i'),
    ej(2, 'Un ángulo que no es notable', '¿Cuál es el argumento de z = −3 − 4i, redondeado al grado?', ['tan 53° ≈ 4/3', DD.ref], [['Con los largos 4 y 3, sin sus signos, α mide unos 53°.', 'tan α = {4¦3}'], ['Las dos partes son negativas, así que z está en el III.', 'θ ≈ 180° + 53° = 233°']], '233°'),
    ej(3, 'La parte que falta', 'Un complejo z = a + 9i está en el II cuadrante y |z| = 15. ¿Cuánto vale a?', [DD.mod], [['El cuadrado del módulo es la suma de los cuadrados.', 'a² + 81 = 225', 'a² = 144'], ['Hay dos números cuyo cuadrado es 144. En el II, la parte real es negativa.', 'a = −12'],
      ['El 12 está en el I. El −144 no saca la raíz, el −6 resta 15 y 9, y el −24 los suma.']], '−12', { alt: alt('−12', 1, ['12', '−144', '−6', '−24']) }),
    ej(3, 'El opuesto de un complejo', 'El argumento de z es 70°. ¿Cuál es el argumento de −z, entre 0° y 360°?', ['Si z = a + bi, entonces −z = −a − bi'], [['Al cambiar los dos signos, el punto pasa al otro lado del origen: media vuelta.', '70° + 180° = 250°'],
      ['El 110° cambia solo el signo de la parte real y el 290°, solo el de la imaginaria. El 160° suma un cuarto de vuelta, y el 70° es el de z.']], '250°', { alt: alt('250°', 3, ['110°', '290°', '160°', '70°']) }),
    ej(3, 'El conjugado', 'El argumento de z es 130°. ¿Cuál es el argumento de su conjugado, entre 0° y 360°?', ['Si z = a + bi, su conjugado es a − bi'], [['Cambia solo el signo de la parte imaginaria: es el reflejo en el eje real, y el giro cambia de sentido.', '360° − 130° = 230°'],
      ['El 50° refleja en el eje imaginario y el 310° da media vuelta. El 220° suma un cuarto de vuelta, y el 130° es el de z.']], '230°', { alt: alt('230°', 0, ['50°', '310°', '220°', '130°']) }),
    ej(3, 'Otro ángulo que no es notable', '¿Cuál es el argumento de z = −8 + 15i, redondeado al grado?', ['tan 62° ≈ 15/8', DD.ref], [['Con los largos 15 y 8, sin sus signos, la referencia es de unos 62°. La parte real es negativa y la imaginaria, positiva: II.', 'θ ≈ 180° − 62° = 118°'],
      ['El 62° es solo la referencia. El 242° está en el III y el 298°, en el IV. El 152° toma 28°, el ángulo con el eje imaginario.']], '118°', { alt: alt('118°', 4, ['62°', '242°', '298°', '152°']) }),
    ej(3, 'Sumar dos complejos en cis', '¿Cuánto vale 6 cis 60° + 6 cis 120°, en la forma r cis θ?', [DD.cis, DD.not], [['Para sumar hacen falta las partes. Se escribe cada uno como a + bi.', '6 cis 60° = 3 + 3√3\u00a0i', '6 cis 120° = −3 + 3√3\u00a0i'], ['Las partes reales se anulan y queda un punto sobre el eje imaginario.', '6√3\u00a0i = 6√3 cis 90°'],
      ['El 12 cis 90° suma los módulos y el 12 cis 180° suma además los argumentos. El 6 cis 90° deja el módulo igual, y el 6√3 cis 180° cambia el giro.']], '6√3 cis 90°', { alt: alt('6√3 cis 90°', 2, ['12 cis 90°', '12 cis 180°', '6 cis 90°', '6√3 cis 180°']) }),
  ];
  // «En el mundo» 2. W3C, CSS Color Module Level 4 (abierto el 23 dic 2026): «CIE LCH has the same L axis as Lab, but uses
  // polar coordinates C (chroma) and H (hue)»; «C = sqrt(a^2 + b^2)», «H = atan2(b, a)». La especificación dice que 0° va
  // hacia un rojo purpúreo y 90° hacia el amarillo. Los números de los dos colores de la tarjeta son inventados.
  const MUNDO_2 = {
    hecho: 'El tono de un color es un argumento',
    parrafos: ['Las páginas web pueden escribir un color con dos números, a y b. El primero dice si tira hacia el rojo o, con signo menos, hacia el verde; el segundo, si tira hacia el amarillo o hacia el azul. Juntos son un punto del plano, igual que un número complejo.',
      'Para una persona es más fácil pensar en el tono y en qué tan vivo es el color. El navegador los calcula así: qué tan vivo es la distancia al centro y el tono es el ángulo. Una cáscara de naranja, con a = 40 y b = 40, tiene un tono de 45°, entre el rojo y el amarillo.'],
    figura: { pieza: PZ, datos: { mundo: 'tono', ang: 45, alt: 'Una rueda de colores con el rojo a la derecha, el amarillo arriba, el verde a la izquierda y el azul abajo; una flecha a 45 grados apunta a una naranja' } },
    pregunta: { texto: 'El verde de una palta tiene a = −30 y b = 30. ¿Cuál es su tono?',
      opciones: [{ id: 'c', texto: '135°, entre el amarillo y el verde', correcta: true },
        { id: 'arctan', texto: '315°, entre el azul y el rojo', error: 'CX17', siFuera: 'Bien dividir 30 entre −30. Pero el arco tangente de −1 no distingue el cuadrante, y ese tono es un morado: el punto está a la izquierda y arriba.' },
        { id: 'ref', texto: '45°, entre el rojo y el amarillo', error: 'CX18', siFuera: 'Bien hallar el ángulo de referencia, 45°. Pero ese es el tono de la naranja: con a negativa, el color tira hacia el verde.' }],
      porque: 'El punto (−30; 30) está en el II cuadrante, con referencia de 45°. El giro es 180° − 45° = 135°, y cae entre el amarillo y el verde.' },
    fuente: 'W3C, CSS Color Module Level 4: paso de Lab a LCH (w3.org).',
    voz: 'El cuadrante decide hacia qué color apunta.',
  };
  const pred2 = complejo(-2, -2, { z: '−2 − 2i', extra: { segmentos: [], arcos: [], alt: 'El punto −2 − 2i en el plano complejo, sin su flecha' } });
  const argumento = {
    id: 'argumento',
    titulo: 'El argumento de un complejo',
    pregunta: '¿Hacia dónde apunta un número complejo?',
    temas: ['Forma trigonométrica de un complejo'],
    pieza: PZ,
    aprendizaje: 'El módulo es el largo de la flecha, y el argumento se elige por el cuadrante en que está el punto.',
    actividad: 'Mover un dron sobre un patio y leer su distancia y su dirección.',
    lee: { tarjetas: [
      { titulo: 'Un dron sobre el patio', texto: 'Un dron despega de su plataforma y avanza unos metros a la derecha y otros hacia arriba en el plano del patio. Esos dos números se pueden escribir juntos, como un número complejo: la parte real dice cuánto va a la derecha y la imaginaria, cuánto sube.', ecuacion: EC('z = a + bi'), dibujo: { datos: jDron({ a: 3, b: 2 }), estado: {} } },
      { titulo: 'Largo y dirección', texto: 'Al piloto le interesa otra cosa: a qué distancia está el dron y hacia dónde apuntar la antena. La distancia al origen se llama módulo y se escribe |z|; como toda distancia, nunca es negativo. La dirección se llama argumento, y es el giro θ desde el lado positivo del eje real, que es el horizontal.' },
      { titulo: 'Una abreviatura', texto: 'Con el largo y el giro se puede volver a armar el número. Para no escribir el coseno y el seno cada vez, se usa la abreviatura cis. Mientras juegas, mira qué le pasa al argumento cuando el dron cruza al otro lado del eje real.', ecuacion: EC('cis θ = cos θ + i sen θ') },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'El dron está en z = a + bi. Muévelo y mira su distancia |z| y su argumento θ.',
      mision: { texto: 'Lleva el dron a un lugar con θ = 315° y |z| mayor que 3.', logrado: v => v.a === -v.b && v.a > 0 && Math.hypot(v.a, v.b) > 3, bien: 'Listo: en 3 − 3i, el dron está a unos 4,24 de la plataforma.', pista: 'Entre 270° y 360°, b es negativa. ¿Cuándo va justo por la mitad del cuadrante?' },
      voz: 'El giro se cuenta siempre desde el eje real positivo.',
      leyenda: [{ s: LA('|z|'), t: 'la distancia a la plataforma' }, { s: GI('θ'), t: 'el argumento' }, { s: PA('a'), t: 'la parte real' }, { s: PA('b'), t: 'la parte imaginaria' }],
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-i', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 'b', etiqueta: 'b', color: 'c-i', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => ({ datos: jDron(v), estado: {} }),
      lectura: v => { const m = Math.hypot(v.a, v.b), t = mod360(deg(Math.atan2(v.b, v.a))); return EC(`|z| ${Number.isInteger(m) ? '=' : '≈'} ${f(m)}`, `θ ${t % 45 === 0 ? '=' : '≈'} ${G(t)}`); },
      minimo: 3,
      // Se arrastra el dron: sus coordenadas son a y b.
      arrastres: [{ id: 'punta-z', etiqueta: 'dron, en z = a + bi', color: 'c-f', donde: v => TP().enPx(jDron(v), v.a, v.b), mover: (pt, v) => { const q = TP().delPx(jDron(v), pt); return { a: q.x, b: q.y }; } }],
    },
    predice: {
      pregunta: '¿Cuál es el argumento de z = −2 − 2i, entre 0° y 360°?',
      datos: ['tan 45° = 1', 'El argumento se cuenta desde el eje real positivo'],
      voz: 'Ubica primero el punto (−2; −2) en el plano.',
      opciones: [
        { id: 'c', texto: '225°', correcta: true },
        { id: 'arctan', texto: '45°', error: 'CX17', siFuera: 'Bien dividir −2 entre −2 y ver que la tangente es 1. Pero hay dos giros con esa tangente, y el de 45° apunta arriba a la derecha; z está abajo a la izquierda.' },
        { id: 'ii', texto: '135°', error: 'POL-CUADRANTE', siFuera: 'Bien usar 45° como referencia. Pero 180° − 45° lleva arriba a la izquierda, y la parte imaginaria de z es negativa.' },
        { id: 'iv', texto: '315°', error: 'POL-CUADRANTE', siFuera: 'Bien usar 45° como referencia. Pero 360° − 45° lleva abajo a la derecha, y la parte real de z es negativa.' },
      ],
      dibujo: { datos: pred2, estado: {} },
      revelar: { datos: complejo(-2, -2, { z: '−2 − 2i', m: '2√2', t: '225°', extra: { numeros: 0 } }), estado: {} },
      coincide: 'Coincide: media vuelta y 45° más dejan la flecha en el III cuadrante.',
      noCoincide: 'Revisemos el arco: pasa la media vuelta y gira 45° más, hasta el III cuadrante.',
    },
    mira: {
      haz: ['Busca el ángulo de referencia', 'Ubica el cuadrante', 'Escríbelo de la otra forma'],
      datos: complejo(-2, -2, { extra: {
        numeros: 0,
        segmentos: [{ de: [0, 0], a: [-2, 0], color: 'i', discontinua: true, desde: 1 }, { de: [-2, 0], a: [-2, -2], color: 'i', discontinua: true, desde: 1 }, { de: [0, 0], a: [-2, -2], color: 'o', punta: true, desde: 1 }],
        rotulos: [{ x: -0.72, y: -1.42, texto: '2√2', color: 'o', desde: 1, hasta: 1 }],
        arcos: [{ de: 180, a: 225, r: 0.8, color: 'h', espiral: 0, flecha: false, rotulo: '45°', desde: 2 }, { de: 0, a: 225, r: 0.55, color: 'h', rotulo: '225°', desde: 3 }],
        puntos: [{ x: -2, y: -2, color: 'f', rotulo: '−2 − 2i', lado: 'so' }] } }),
      voz: 'Largo primero, giro después.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El módulo es la distancia del punto al origen. Los cuadrados quitan los signos.', ecuacion: EC('|z| = √(4 + 4) = 2√2') },
        { estado: { corte: 2 }, texto: 'Los dos catetos miden 2, así que la flecha forma 45° con el eje real. Ese es el ángulo de referencia.', ecuacion: EC('tan α = {2¦2} = 1', 'α = 45°') },
        { estado: { corte: 3 }, texto: 'Las dos partes son negativas: el punto está en el III cuadrante. El giro pasa la media vuelta.', ecuacion: EC('θ = 180° + 45° = 225°') },
        { estado: { corte: 3 }, texto: 'Con el largo y el giro ya se puede escribir el mismo número de otra forma.', ecuacion: EC('z = 2√2 cis 225°') },
      ],
    },
    regla: {
      texto: 'Todo complejo distinto de 0 se escribe con su módulo r, que es la distancia al origen, y su argumento θ. La tangente b/a no basta para hallar el giro, porque dos cuadrantes opuestos dan el mismo número. Primero se mira dónde está el punto y después se cuenta el ángulo.',
      ecuacion: EC('z = a + bi = r cis θ', 'r = |z| = √(a² + b²)', 'a = r cos θ', 'b = r sen θ'),
      condicion: 'z no es 0, porque el 0 no apunta a ningún lado, y θ se cuenta desde el eje real positivo. Aquí r es el módulo y no lleva signo, a diferencia del r de un punto polar.',
      voz: 'La tangente ayuda; el cuadrante decide.',
      dibujo: FIG(complejo(-s3, 1, { v: cuadro(2.4, { numeros: 1 }), z: '−√3 + i', m: '2', t: '150°' })),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: PZ, voz: 'Ubica el punto antes de calcular el ángulo.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: multiplicar es girar y estirar ----------
  // Cambia: el módulo y el argumento de w. · Permanece: z = 1,5 cis 30°, fijo.
  // Progresa: la flecha z · w y la foto apoyada en ella. · Se reserva: un producto cuyo argumento pasa de 360° (la predicción).
  // Debe verse: los largos se multiplican y los giros se suman.
  const flecha = (m, t, color, rotulo, o = {}) => Object.assign({ de: [0, 0], a: [m * Math.cos(rad(t)), m * Math.sin(rad(t))], color, punta: true, rotulo }, color ? {} : { grosor: 'contorno' }, o);
  // El nombre de cada flecha va junto a su punta: z del lado de las agujas del reloj, w del otro y el resultado más allá.
  const nombre = (m, t, texto, color, v, lat = 0) => { const V = v.ventana.x[1], a = rad(t), c0 = Math.cos(a), s0 = Math.sin(a); if (!lat && Math.abs(c0) > 0.95) return { x: 0.85 * m * c0, y: m * s0 + 0.07 * V, texto, color }; if (!lat && Math.abs(s0) > 0.98) return { x: m * c0 - (0.09 + 0.022 * texto.length) * V, y: 0.95 * m * s0, texto, color }; const l = m + (lat ? 0.03 : 0.1) * V, p = lat * 0.085 * V; return { x: l * Math.cos(a) - p * Math.sin(a), y: l * Math.sin(a) + p * Math.cos(a) - 0.03 * V, texto, color }; };
  const producto = (r1, t1, r2, t2, o = {}) => {
    const R = r1 * r2, T = t1 + t2, v = o.v || cuadro(3.4, { numeros: 1 });
    return Object.assign({}, v, { nombres: ['Re', 'Im'],
      segmentos: [flecha(r1, t1), flecha(r2, t2), flecha(R, T, 'f')],
      rotulos: [nombre(r1, t1, 'z', undefined, v, -1), nombre(r2, t2, 'w', undefined, v, 1), nombre(R, T, 'z · w', 'f', v)],
      arcos: [giro(v, 0, t1, { espiral: 0 }), giro(v, t1, T, { r: 0.24 * v.ventana.x[1], espiral: 6 })],
      alt: `z = ${f(r1)} cis ${G(t1)} por w = ${f(r2)} cis ${G(t2)} da ${f(R)} cis ${G(mod360(T))}`,
    }, o.extra || {});
  };
  // Sin números en los ejes, y con el nombre de w más allá de su manija: cerca del origen se juntan tres flechas y dos fotos.
  const vF = cuadro(3.4, { numeros: 1 });   // auditoría: con números se ve cuánto mide el lado
  const jFoto = v => producto(1.5, 30, v.m, v.t, { v: vF, extra: { arcos: v.t ? [giro(vF, 30, 30 + v.t, { r: 1.25, espiral: 0 })] : [],
    rotulos: [nombre(1.5, 30, 'z', undefined, vF, -1), { x: (v.m + 0.62) * Math.cos(rad(v.t)), y: (v.m + 0.62) * Math.sin(rad(v.t)) - 0.1, texto: 'w' }, nombre(1.5 * v.m, 30 + v.t, 'z · w', 'f', vF)], objeto: { tipo: 'foto', lados: [{ r: 1.5, t: 30, tenue: true }, { r: 1.5 * v.m, t: 30 + v.t }] }, alt: `Una foto apoyada en la flecha z y, encima, la misma foto apoyada en z · w: su lado mide ${f(1.5 * v.m)} y gira ${G(30 + v.t)}` } });
  const EDITA = ['Un programa de fotos guarda cada cambio como un complejo', 'Una impresora de carteles guarda cada cambio como un complejo', 'Un juego guarda cada movimiento de una nave como un complejo', 'Un editor de mapas guarda cada cambio como un complejo', 'Un programa de dibujo guarda cada cambio como un complejo'];
  function casoProducto(r) {
    const m1 = r.ent(2, 7), m2 = r.ent(2, 6), t1 = 5 * r.ent(4, 66), t2 = 5 * r.ent(4, 66), S = t1 + t2, R = cis(m1 * m2, S), pasa = S >= 360;
    return { pregunta: `${EDITA[r.variante]}. El primero es z = ${m1} cis ${t1}° y el segundo, w = ${m2} cis ${t2}°. ¿Qué complejo hace los dos, z · w, con el argumento entre 0° y 360°?`, datos: [DD.prod, DD.vuelta],
      ops: opciones(R,
        mal('suma', cis(m1 + m2, S), 'CX19', 'sumar los giros', 'los módulos también se sumaron, y se multiplican'),
        mal('resta', cis(m1 * m2, t1 - t2), 'CX21', 'multiplicar los módulos', 'los giros se restaron, y eso es para dividir'),
        mal('multi', cis(m1 * m2, t1 * t2), 'CX20', 'multiplicar los módulos', 'los giros también se multiplicaron, y se suman')),
      sol: ['Los largos se multiplican y los giros se suman.', `${m1} · ${m2} = ${m1 * m2}`, `${t1}° + ${t2}° = ${S}°`, ...(pasa ? [`${S}° − 360° = ${S - 360}°`] : [])],
      dib: FIG(producto(m1, t1, m2, t2, { v: aire(m1 * m2), extra: { arcos: [] } })),
      pasos: [P('pide', 'Piden un producto de dos complejos escritos con su largo y su giro.'), P('regla', 'No hace falta pasar a la forma a + bi. Multiplicar por w estira lo que mide w y gira lo que gira w.'),
        P('cuentas', 'Multiplico los módulos y sumo los argumentos.', `${m1} · ${m2} = ${m1 * m2}`, `${t1}° + ${t2}° = ${S}°`), P('cuentas', pasa ? 'El giro pasa de una vuelta, así que le quito 360°.' : 'El giro no llega a una vuelta, y queda como está.', pasa ? `${S}° − 360° = ${S - 360}°` : `θ = ${S}°`),
        P('sentido', `Los dos módulos son mayores que 1, así que el producto queda más lejos del origen que z y que w.`)],
      resp: R, _v: { tipo: 'prod', r1: m1, t1, r2: m2, t2 } };
  }
  function casoCociente(r) {
    const m2 = r.ent(2, 6), q = r.ent(2, 7), m1 = m2 * q, t1 = 5 * r.ent(4, 66), t2 = 5 * r.ent(4, 66), D = t1 - t2, R = cis(q, D); if (D === 0) return null;
    return { pregunta: `z = ${m1} cis ${t1}° y w = ${m2} cis ${t2}°. ¿Cuánto vale z ÷ w, con el argumento entre 0° y 360°?`, datos: [DD.div, DD.vuelta],
      ops: opciones(R,
        mal('suma', cis(q, t1 + t2), 'CX22', 'dividir los módulos', 'los giros se sumaron, y eso es para multiplicar'),
        mal('restam', cis(m1 - m2, D), 'CX23', 'restar los giros', 'los módulos también se restaron, y se dividen'),
        mal('alreves', cis(q, -D), 'CX24', 'dividir los módulos', 'la resta va al revés: es el giro de z menos el de w')),
      sol: ['Los largos se dividen y los giros se restan.', `${m1} ÷ ${m2} = ${q}`, `${t1}° − ${t2}° = ${f(D)}°`, ...(D < 0 ? [`${f(D)}° + 360° = ${D + 360}°`] : [])],
      dib: FIG(Object.assign(producto(m1, t1, 1, 0, { v: aire(m1) }), { numeros: 0, segmentos: [flecha(m1, t1), flecha(m2, t2), flecha(q, D, 'f')], rotulos: [nombre(m1, t1, 'z', undefined, aire(m1), -1), nombre(m2, t2, 'w', undefined, aire(m1), 1), nombre(q, D, 'z ÷ w', 'f', aire(m1))], arcos: [], alt: `z = ${m1} cis ${t1}° entre w = ${m2} cis ${t2}° da ${R}` })),
      pasos: [P('pide', 'Piden un cociente de dos complejos escritos con su largo y su giro.'), P('regla', 'Dividir deshace un producto: encoge lo que mide w y devuelve el giro de w.'),
        P('cuentas', 'Divido los módulos y resto los argumentos, primero el de z.', `${m1} ÷ ${m2} = ${q}`, `${t1}° − ${t2}° = ${f(D)}°`), P('cuentas', D < 0 ? 'El giro salió negativo. Con una vuelta más queda entre 0° y 360°.' : 'El giro ya está entre 0° y 360°.', D < 0 ? `${f(D)}° + 360° = ${D + 360}°` : `θ = ${D}°`),
        P('sentido', 'Compruebo multiplicando el resultado por w: tiene que volver a salir z.', `${q} · ${m2} = ${m1}`)],
      resp: R, _v: { tipo: 'coc', r1: m1, t1, r2: m2, t2 } };
  }
  const LLEVA = [['Una foto tiene su lado de abajo en', 'Para que quede en'], ['La aguja de un tablero está en', 'Para que pase a'], ['Una vela de un juego está en', 'Para que pase a'], ['El brazo de un robot apunta a', 'Para que apunte a'], ['La flecha de un letrero está en', 'Para que quede en']];
  function casoFactor(r) {
    const c = LLEVA[r.variante], m1 = r.ent(2, 6), q = r.ent(2, 6), t1 = 5 * r.ent(4, 40), T = 5 * r.ent(4, 70), D = T - t1, R = cis(q, D), m = m1 * q; if (D === 0 || q === m - m1) return null;
    return { pregunta: `${c[0]} z = ${m1} cis ${t1}°. ${c[1]} ${m} cis ${T}°, ¿por qué complejo hay que multiplicar z, con el argumento entre 0° y 360°?`, datos: [DD.prod, DD.vuelta],
      ops: opciones(R,
        mal('restam', cis(m - m1, D), 'CX23', 'restar los giros', `los módulos se restaron, y se busca el número que multiplicado por ${m1} da ${m}`),
        mal('suma', cis(q, T + t1), 'CX22', 'hallar el módulo', 'los giros se sumaron, y se busca cuánto falta girar'),
        mal('alreves', cis(q, -D), 'CX24', 'hallar el módulo', 'ese giro va de la llegada a la partida')),
      sol: ['Se busca cuántas veces crece el largo y cuánto falta girar.', `${m} ÷ ${m1} = ${q}`, `${T}° − ${t1}° = ${f(D)}°`, ...(D < 0 ? [`${f(D)}° + 360° = ${D + 360}°`] : [])],
      dib: FIG(Object.assign(producto(m1, t1, 1, 0, { v: aire(m) }), { numeros: 0, segmentos: [flecha(m1, t1), flecha(m, T, 'f')], rotulos: [nombre(m1, t1, 'z', undefined, aire(m), -1), nombre(m, T, `${m} cis ${T}°`, 'f', aire(m))], arcos: [], alt: `La flecha z = ${m1} cis ${t1}° y la flecha de llegada, ${m} cis ${T}°` })),
      pasos: [P('pide', 'Piden el complejo w que lleva a z hasta el otro número. Es un producto con un factor desconocido.'), P('regla', 'Al multiplicar, los módulos se multiplican y los argumentos se suman. Entonces el módulo de w sale dividiendo y su argumento, restando.'),
        P('cuentas', 'Hallo cuántas veces crece el largo y cuánto falta girar.', `${m} ÷ ${m1} = ${q}`, `${T}° − ${t1}° = ${f(D)}°${D < 0 ? ` = ${D + 360}° − 360°` : ''}`),
        P('sentido', `Compruebo: ${m1} por ${q} da ${m}, y el giro de z más el de w termina en ${T}°.`)],
      resp: R, _v: { tipo: 'coc', r1: m, t1: T, r2: m1, t2: t1 } };
  }
  const TIPOS3 = [casoProducto, casoCociente, casoFactor];
  const EJEMPLOS_3 = [
    ej(1, 'El largo de un producto', '|z| = 4 y |w| = 5. ¿Cuánto vale |z · w|?', [DD.prod], [['Los módulos se multiplican.', '|z · w| = 4 · 5 = 20']], '20'),
    ej(1, 'El giro de un producto', 'El argumento de z es 35° y el de w, 80°. ¿Cuál es el argumento de z · w?', [DD.prod], [['Los argumentos se suman.', '35° + 80° = 115°']], '115°'),
    ej(1, 'El largo de un cociente', '|z| = 18 y |w| = 6. ¿Cuánto vale el módulo de z ÷ w?', [DD.div], [['Los módulos se dividen, en el mismo orden.', '18 ÷ 6 = 3']], '3'),
    ej(1, 'El giro de un cociente', 'El argumento de z es 140° y el de w, 50°. ¿Cuál es el argumento de z ÷ w?', [DD.div], [['Los argumentos se restan, primero el de z.', '140° − 50° = 90°']], '90°'),
    ej(1, 'Quitar una vuelta', 'Un producto salió 7 cis 410°. ¿Cómo se escribe con el argumento entre 0° y 360°?', [DD.vuelta], [['Una vuelta entera no cambia el número.', '410° − 360° = 50°']], '7 cis 50°'),
    ej(2, 'Un producto completo', '¿Cuánto vale (3 cis 70°)(5 cis 140°)?', [DD.prod], [['Los módulos se multiplican.', '3 · 5 = 15'], ['Los argumentos se suman.', '70° + 140° = 210°']], '15 cis 210°'),
    ej(2, 'Más de una vuelta', '¿Cuánto vale (5 cis 250°)(2 cis 200°), con el argumento entre 0° y 360°?', [DD.prod, DD.vuelta], [['Se multiplican los módulos y se suman los argumentos.', '5 · 2 = 10', '250° + 200° = 450°'], ['Se quita una vuelta.', '450° − 360° = 90°']], '10 cis 90°'),
    ej(2, 'Un cociente con giro negativo', '¿Cuánto vale (12 cis 80°) ÷ (4 cis 110°), con el argumento entre 0° y 360°?', [DD.div, DD.vuelta], [['Se dividen los módulos y se restan los argumentos.', '12 ÷ 4 = 3', '80° − 110° = −30°'], ['Con una vuelta más, el giro queda en el rango pedido.', '−30° + 360° = 330°']], '3 cis 330°'),
    ej(2, 'Dos cambios a una foto', 'Una foto se agranda al doble y se gira 25°. Después se reduce a la mitad y se gira 65° más. ¿Qué complejo hace los dos cambios de una vez?', [DD.prod], [['Cada cambio es un complejo: su módulo es la escala y su argumento, el giro.', '(2 cis 25°)(0,5 cis 65°)'], ['La foto vuelve a su tamaño, con un cuarto de vuelta.', '2 · 0,5 = 1', '25° + 65° = 90°']], 'cis 90°'),
    ej(2, 'El factor que falta', '¿Por qué complejo hay que multiplicar 3 cis 20° para obtener 21 cis 95°?', [DD.prod], [['El módulo que falta, por 3, da 21.', '21 ÷ 3 = 7'], ['El giro que falta, más 20°, da 95°.', '95° − 20° = 75°']], '7 cis 75°'),
    ej(3, 'Producto y cociente juntos', '¿Cuánto vale (6 cis 100°)(2 cis 80°) ÷ (3 cis 30°)?', [DD.prod, DD.div], [['Los módulos se multiplican y se dividen.', '6 · 2 ÷ 3 = 4'], ['Los giros se suman y se restan.', '100° + 80° − 30° = 150°'],
      ['El 4 cis 210° suma los tres giros y el 4 cis 50° resta el de 80° y suma el de 30°. El 36 cis 150° multiplica los tres módulos, y el 5 cis 150° los suma y resta.']], '4 cis 150°', { alt: alt('4 cis 150°', 3, ['4 cis 210°', '4 cis 50°', '36 cis 150°', '5 cis 150°']) }),
    ej(3, 'Un producto real y negativo', 'z = 2 cis 35° y w = 3 cis θ, con θ entre 0° y 360°. ¿Para qué valor de θ es z · w un número real negativo?', [DD.prod, 'Los reales negativos tienen argumento 180°'], [['El giro del producto tiene que ser media vuelta.', '35° + θ = 180°', 'θ = 145°'],
      ['Con 325° el producto es real, pero positivo. Con 55° es imaginario. El 180° olvida el giro de z, y el 215° lo suma en vez de restarlo.']], '145°', { alt: alt('145°', 0, ['325°', '55°', '180°', '215°']) }),
    ej(3, 'Dividir entre i', '¿Cuánto vale (5 cis 40°) ÷ i, con el argumento entre 0° y 360°?', [DD.div, 'i = cis 90°'], [['Dividir entre i no cambia el largo y devuelve un cuarto de vuelta.', '40° − 90° = −50°', '−50° + 360° = 310°'],
      ['El 5 cis 130° multiplica por i. El 5 cis 50° pierde el signo del giro y el 5 cis 220° da media vuelta. El 4 cis 310° resta 1 al módulo.']], '5 cis 310°', { alt: alt('5 cis 310°', 4, ['5 cis 130°', '5 cis 50°', '5 cis 220°', '4 cis 310°']) }),
    ej(3, 'Solo el módulo', '¿Cuánto vale el módulo de (3 + 4i) · (5 − 12i) ÷ (6 + 8i)?', [DD.mod, DD.prod, DD.div], [['Piden solo el módulo, así que basta hallar el de cada factor.', '|3 + 4i| = 5', '|5 − 12i| = 13', '|6 + 8i| = 10'], ['Se multiplican y se dividen.', '5 · 13 ÷ 10 = 6,5'],
      ['El 65 no divide entre 10 y el 650 multiplica por 10. El 8 suma y resta los módulos, y el 28 los suma todos.']], '6,5', { alt: alt('6,5', 1, ['65', '650', '8', '28']) }),
    ej(3, 'El área de una foto', 'Una foto de 10 cm² se transforma multiplicando cada punto por w = √3 + i. ¿Cuánto mide su nueva área?', [DD.mod, 'Si los largos se multiplican por k, el área se multiplica por k²'], [['El giro no cambia el área. Solo importa cuánto se estira cada largo.', '|w| = √(3 + 1) = 2'], ['El área crece el cuadrado de esa escala.', '10 · 2² = 40'],
      ['El 20 multiplica el área solo por 2 y el 10 la deja igual. El 80 usa el cubo, y el 14 suma 4 en lugar de multiplicar.']], '40 cm²', { alt: alt('40 cm²', 2, ['20 cm²', '10 cm²', '80 cm²', '14 cm²']) }),
  ];
  // «En el mundo» 3. OpenCV, getRotationMatrix2D (módulo imgproc, código y documentación oficiales, abierto el 23 dic 2026):
  // «α = scale · cos angle, β = scale · sin angle»; «angle Rotation angle in degrees. Positive values mean counter-clockwise
  // rotation», «scale Isotropic scale factor». La cuenta de la pregunta es propia.
  const MUNDO_3 = {
    hecho: 'Enderezar y agrandar una foto es una sola multiplicación',
    parrafos: ['Cuando enderezas una foto torcida, el editor la gira un poco y la agranda para que no queden esquinas vacías. Son dos cambios distintos, pero el programa los guarda juntos. OpenCV, una biblioteca libre que usan muchos programas de imagen, pide el ángulo y la escala y calcula dos números.',
      ['Esos dos números son la escala por el coseno y la escala por el seno:', { linea: EC('a = r cos θ') }, { linea: EC('b = r sen θ') }, 'Son las dos partes de un complejo, y mover cada punto de la foto equivale a multiplicarlo por él.']],
    figura: { pieza: PZ, datos: { mundo: 'foto', giro: 12, escala: 1.25, alt: 'La pantalla de un celular con una foto torcida y, al lado, la misma foto derecha y un poco más grande' } },
    pregunta: { texto: 'Agrandas una foto a 1,2 veces su tamaño y la giras 25°. Después la reduces a la mitad y la giras 15° más. ¿Qué cambio total hiciste?',
      opciones: [{ id: 'c', texto: 'Escala 0,6 y giro de 40°', correcta: true },
        { id: 'suma', texto: 'Escala 1,7 y giro de 40°', error: 'CX19', siFuera: 'Bien sumar los giros. Pero las escalas se multiplican: 1,2 por 0,5. Con 1,7 la foto quedaría más grande, y al final la redujiste.' },
        { id: 'resta', texto: 'Escala 0,6 y giro de 10°', error: 'CX21', siFuera: 'Bien multiplicar las escalas. Pero los dos giros van en el mismo sentido, así que se suman; restarlos es deshacer el segundo.' }],
      porque: 'Los módulos se multiplican, 1,2 · 0,5 = 0,6, y los argumentos se suman, 25° + 15° = 40°. Un solo complejo, 0,6 cis 40°, hace los dos cambios.' },
    fuente: 'OpenCV, función getRotationMatrix2D, en su código oficial (github.com).',
    voz: 'Escala por escala, giro más giro.',
  };
  const vP3 = cuadro(6.4, { numeros: 0 }), R3 = [nombre(2, 300, 'z', undefined, vP3, 1), nombre(3, 120, 'w', undefined, vP3, 1)], G120 = { x: 2.6, y: 0.5, texto: '120°', color: 'h' };
  const multiplicar = {
    id: 'multiplicar',
    titulo: 'Multiplicar en forma trigonométrica',
    pregunta: '¿Qué le hace un complejo a otro cuando lo multiplica?',
    temas: ['Forma trigonométrica de un complejo'],
    pieza: PZ,
    aprendizaje: 'Al multiplicar, los módulos se multiplican y los argumentos se suman; al dividir, se dividen y se restan.',
    actividad: 'Girar y agrandar una foto con un complejo.',
    lee: { tarjetas: [
      { titulo: 'Una foto entre dos dedos', texto: 'En el celular, con dos dedos puedes girar una foto y agrandarla a la vez. Para describir el cambio bastan dos números: cuánto gira y cuántas veces crece. Un complejo tiene justo dos números así, su argumento y su módulo.', dibujo: { datos: jFoto({ m: 1.5, t: 90 }), estado: {} } },
      { titulo: 'Un número que transforma', texto: 'Apoyamos el lado de abajo de la foto en la flecha de un complejo z, que tiene un largo y un giro. Después multiplicamos z por otro complejo, w, y apoyamos la foto en el resultado. Queremos saber qué hizo cada número de w.', ecuacion: EC('z = 1,5 cis 30°') },
      { titulo: 'Qué mirar al jugar', texto: 'La foto tenue es la de partida y la otra es la que queda después de multiplicar. Cambia un número de w a la vez. Compara el largo del lado antes y después, y compara también hacia dónde apunta.' },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'z = 1,5 cis 30° está fijo. Cambia w y mira la foto apoyada en z · w.',
      mision: { texto: 'Haz que el lado de la foto mida 3 y apunte a 180°.', logrado: v => v.m === 2 && v.t === 150, bien: 'Listo: w = 2 cis 150° duplica el largo y suma 150° de giro.', pista: 'El lado mide 1,5 y tiene que medir 3. Ya giró 30°: ¿cuánto falta?' },
      voz: 'Cambia un número a la vez y compara.',
      leyenda: [{ s: 'z', t: 'la foto de partida, tenue' }, { s: LA('|w|'), t: 'el módulo de w' }, { s: 'arg w', t: 'el argumento de w' }, { s: RE('z · w'), t: 'el producto' }],
      controles: [
        { id: 'm', etiqueta: '|w|', color: 'c-o', min: 0.5, max: 2, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 't', etiqueta: 'arg w', color: 'c-h', min: 0, max: 150, paso: 30, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: jFoto(v), estado: {} }),
      lectura: v => EC(`z · w = ${cis(f(1.5 * v.m), 30 + v.t)}`),
      minimo: 3,
      // Se arrastra la punta de w: su largo es |w| y su giro, arg w.
      arrastres: [{ id: 'punta-w', etiqueta: 'punta de w: largo y giro', color: 'c-h', donde: v => enP(jFoto(v), v.m, v.t), mover: (pt, v) => { const u = puntaDe(jFoto(v), pt, v.t); return { m: u.m, t: u.t }; } }],
    },
    predice: {
      pregunta: 'z = 2 cis 300° y w = 3 cis 120°. ¿Cuánto vale z · w, con el argumento entre 0° y 360°?',
      datos: [DD.vuelta],
      voz: 'Piensa qué pasa con los largos y qué pasa con los giros.',
      opciones: [
        { id: 'c', texto: '6 cis 60°', correcta: true },
        { id: 'suma', texto: '5 cis 60°', error: 'CX19', siFuera: 'Bien el giro. Pero los módulos se sumaron. Mira el juego: con |w| = 2, el lado de 1,5 pasó a 3, que es 1,5 · 2 y no 3,5.' },
        { id: 'resta', texto: '6 cis 180°', error: 'CX21', siFuera: 'Bien multiplicar los módulos. Pero 300° − 120° deshace el giro de w, y multiplicar lo agrega: por eso sale 180°.' },
        { id: 'multi', texto: '6 cis 0°', error: 'CX20', siFuera: 'Bien multiplicar los módulos. Pero los giros también se multiplicaron: 300 · 120 es un número entero de vueltas, y así sale 0°.' },
      ],
      dibujo: { datos: producto(2, 300, 3, 120, { v: vP3, extra: { segmentos: [flecha(2, 300), flecha(3, 120)], rotulos: R3, arcos: [], alt: 'Las flechas de z = 2 cis 300 grados y w = 3 cis 120 grados' } }), estado: {} },
      revelar: { datos: producto(2, 300, 3, 120, { v: vP3, extra: { arcos: [giro(vP3, 0, 300, { espiral: 0, rotulo: '300°' }), giro(vP3, 300, 420, { r: 1.55, espiral: 0 })], rotulos: [...R3, nombre(6, 60, 'z · w', 'f', vP3), G120] } }), estado: {} },
      coincide: 'Coincide: el largo es 2 · 3 = 6 y el giro, 420°, que es una vuelta y 60°.',
      noCoincide: 'Revisemos la flecha violeta: mide 6 y, después de una vuelta entera, apunta a 60°.',
    },
    mira: {
      haz: ['Suma los dos giros', 'Multiplica los largos'],
      datos: Object.assign({}, vP3, { nombres: ['Re', 'Im'],
        segmentos: [flecha(2, 300, undefined, undefined, { desde: 1 }), flecha(3, 120, undefined, undefined, { desde: 1 }), flecha(6, 60, 'f', undefined, { desde: 3 })],
        rotulos: [...R3, Object.assign({}, G120, { desde: 2 }), Object.assign(nombre(6, 60, 'z · w', 'f', vP3), { desde: 3 })],
        arcos: [giro(vP3, 0, 300, { espiral: 0, rotulo: '300°', desde: 2 }), giro(vP3, 300, 420, { r: 1.55, espiral: 0, desde: 2 })],
        alt: 'z gira 300 grados; w suma 120 grados más, una vuelta y 60 grados; el largo pasa a 6' }),
      voz: 'Primero los giros; después, los largos.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La flecha de z mide 2 y gira 300°. La de w mide 3 y gira 120°.', ecuacion: EC('z = 2 cis 300°', 'w = 3 cis 120°') },
        { estado: { corte: 2 }, texto: 'Multiplicar por w agrega su giro al de z. El total pasa de una vuelta, y esa vuelta no cambia nada.', ecuacion: EC('300° + 120° = 420°', '420° − 360° = 60°') },
        { estado: { corte: 3 }, texto: 'El módulo de w dice cuántas veces crece el largo de z.', ecuacion: EC('|z · w| = 2 · 3 = 6', 'z · w = 6 cis 60°') },
      ],
    },
    regla: {
      texto: 'Al multiplicar dos complejos, los módulos se multiplican y los argumentos se suman: el segundo número, de módulo s y argumento β, estira y gira al primero. Dividir deshace ese cambio, así que los módulos se dividen y los argumentos se restan. Si el giro sale del rango pedido, se suman o se quitan vueltas.',
      ecuacion: EC('(r cis θ)(s cis β) = r · s cis(θ + β)', '{r cis θ¦s cis β} = {r¦s} cis(θ − β)'),
      condicion: 'los dos complejos están escritos con su módulo y su argumento y, para dividir, el divisor no es 0.',
      voz: 'Multiplicar estira y gira; dividir encoge y regresa.',
      dibujo: FIG(producto(2, 40, 1.5, 70, { v: cuadro(3.4, { numeros: 1 }), extra: { alt: 'z = 2 cis 40 grados por w = 1,5 cis 70 grados da 3 cis 110 grados' } })),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: PZ, voz: 'Separa los largos de los giros.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: De Moivre, potencias que giran ----------
  // Cambia: el exponente n, el argumento θ y el módulo r de z. · Permanece: el plano complejo.
  // Progresa: las cámaras del caracol, z, z², …, zⁿ, cada una θ más girada. · Se reserva: (−1 + i)⁴, con un módulo
  // irracional y el argumento en el II (la predicción). · Debe verse: zⁿ tiene módulo rⁿ y argumento nθ.
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).replace(/\d/g, d => SUP[d]);
  const potencias = (rv, tv, nv) => Array.from({ length: nv }, (_, k) => { const m = rv ** (k + 1), t = tv * (k + 1); return [m * Math.cos(rad(t)), m * Math.sin(rad(t))]; });
  const escalera = (rv, tv, nv, o = {}) => {
    const pts = potencias(rv, tv, nv), [ux, uy] = pts[nv - 1], v = o.v || cuadro(2.6, { numeros: 1 });
    return Object.assign({}, v, { nombres: ['Re', 'Im'],
      curvas: nv > 1 ? [{ puntos: pts, color: null, discontinua: true }] : [],
      segmentos: [{ de: [0, 0], a: [ux, uy], color: 'f', punta: true }],
      arcos: [giro(v, 0, tv * nv, { r: 0.14 * v.ventana.x[1], espiral: 6 })],
      puntos: pts.map(([px, py], k) => ({ x: px, y: py, color: k === nv - 1 ? 'f' : undefined, abierto: k !== nv - 1, rotulo: k === nv - 1 ? o.p || (k ? `z${sup(k + 1)}` : 'z') : k === 0 ? 'z' : undefined, lado: lado(px, py) })),
      alt: `Potencias de z = ${f(rv)} cis ${f(tv)} grados hasta n = ${nv}: módulo ${f(rv ** nv)} y argumento ${f(tv * nv)} grados`,
    }, o.extra || {});
  };
  const jCaracol = v => escalera(v.r, v.t, v.n, { extra: { curvas: [], objeto: { tipo: 'caracol', r: v.r, t: v.t, n: v.n }, alt: `Un caracol cortado por la mitad con ${v.n} cámaras: la última pared mide ${f(v.r ** v.n)} y gira ${f(v.t * v.n)} grados` } });
  // Potencias exactas: (k√s)ⁿ y la suma con i ya elevada.
  const potE = ([p, q, s], n) => simp([p ** n * (n % 2 ? s ** ((n - 1) / 2) : s ** (n / 2)), q ** n, n % 2 ? s : 1]);
  const mulE = ([p, q, s], [P2, Q2, S2]) => (s === S2 ? simp([p * P2 * s, q * Q2, 1]) : simp([p * P2, q * Q2, s * S2]));
  const RANGO = 'con el argumento entre 0° y 360°';
  function casoPotencia(r) {
    const e2 = r() < 0.4, m = e2 ? [1, 1, 2] : [r.ent(2, 3), 1, 1], n = r.ent(3, m[0] === 3 ? 4 : 6), t = 5 * r.ent(3, 40), T = n * t, M = potE(m, n), R = cis(txt(M), T); if (mod360(T) === mod360(t)) return null;
    const Z = cis(txt(m), t), PASO = [`Un programa multiplica una foto ${n} veces seguidas por ${Z}. ¿Qué complejo hace todo el cambio de una vez`, `La primera hoja de un adorno es z = ${Z} y la hoja ${n} es z${sup(n)}. ¿Cuánto vale z${sup(n)}`, `Una curva une las potencias de z = ${Z}. ¿Cuánto vale su punto z${sup(n)}`, `¿Cuánto vale (${Z})${sup(n)}`, `¿Cuánto vale el producto de ${n} factores iguales a ${Z}`][r.variante];
    return { pregunta: `${PASO}, ${RANGO}?`, datos: [DD.moi, DD.vuelta],
      ops: opciones(R,
        mal('sin-mod', cis(txt(m), T), 'CX30', 'multiplicar el giro por el exponente', 'el módulo también se eleva'),
        mal('porn', cis(txt(por(n, m)), T), 'CX31', 'multiplicar el giro por el exponente', `el módulo se multiplicó por ${n}, y se eleva a la ${n}`),
        mal('fijo', cis(txt(M), t), 'POL-ARG-FIJO', 'elevar el módulo', `el giro se quedó igual, y se repite ${n} veces`),
        mal('girop', cis(txt(M), t + n), 'POL-ARG-SUMA', 'elevar el módulo', `al giro se le sumó ${n}, y se multiplica por ${n}`)),
      sol: [`El módulo se eleva a la ${n} y el giro se repite ${n} veces.`, `${m[2] > 1 ? `(${txt(m)})` : txt(m)}${sup(n)} = ${txt(M)}`, `${n} · ${t}° = ${T}°`, ...(T >= 360 ? [`${T}° − ${T - mod360(T)}° = ${mod360(T)}°`] : [])],
      pasos: [P('pide', 'Piden una potencia de un complejo escrito con su largo y su giro.'), P('regla', `Elevar a la ${n} es multiplicar el número por sí mismo. El largo se multiplica ${n} veces y el giro se suma ${n} veces.`),
        P('cuentas', 'Hallo el largo y el giro por separado.', `${m[2] > 1 ? `(${txt(m)})` : txt(m)}${sup(n)} = ${txt(M)}`, `${n} · ${t}° = ${T}°`),
        P('cuentas', T >= 360 ? `Quito ${(T - mod360(T)) / 360 === 1 ? 'una vuelta' : `${(T - mod360(T)) / 360} vueltas`} para que el giro quede entre 0° y 360°.` : 'El giro no llega a una vuelta, y queda como está.', T >= 360 ? `${T}° − ${T - mod360(T)}° = ${mod360(T)}°` : `θ = ${T}°`),
        P('sentido', `Como el módulo de partida es mayor que 1, la potencia queda más lejos del origen.`)],
      resp: R, _v: { tipo: 'pot', r: valE(m), t, n } };
  }
  // Potencias de Álgebra y de la Predice que aquí no se repiten: [t, n].
  const YA = new Set(['45,10', '315,6', '135,4', '30,6', '30,8', '30,9', '45,8']);
  function casoBinomial(r) {
    const t = r.uno(A8), q = refDe(t) === 45, n = r.ent(3, 7); if (YA.has(`${t},${n}`)) return null;
    const uno = g => [Math.sign(g(rad(t))), 1, 1], A = q ? uno(Math.cos) : por(2, cosE(t)), B = q ? uno(Math.sin) : por(2, senE(t)), m = q ? [1, 1, 2] : [2, 1, 1];
    const pol = (M, T) => bin(mulE(M, cosE(T)), mulE(M, senE(T))), M = potE(m, n), T = n * t, R = pol(M, T), z = bin(A, B);
    const An = potE(A, n), Bn = potE(B, n), rep = n % 2 ? bin(An, n % 4 === 1 ? Bn : neg(Bn)) : null, par2 = n % 2 ? null : txt([An[0] + (n % 4 === 0 ? 1 : -1) * Bn[0], 1, 1]);
    return { pregunta: `¿Cuánto vale (${z})${sup(n)}, en la forma a + bi?`, datos: [DD.mod, DD.moi, DD.not],
      ops: opciones(R,
        mal('reparte', rep || par2, 'POL-REPARTE', 'elevar cada parte', 'la potencia de una suma no es la suma de las potencias'),
        mal('fijo', pol(M, t), 'POL-ARG-FIJO', 'elevar el módulo', `el giro de ${t}° se quedó igual, y se repite ${n} veces`),
        mal('sin-mod', pol(m, T), 'CX30', 'multiplicar el giro', 'el módulo también se eleva'),
        mal('porn', pol(por(n, m), T), 'CX31', 'multiplicar el giro', `el módulo se multiplicó por ${n} en lugar de elevarse`)),
      sol: ['Se pasa a la forma cis, se eleva y se regresa.', `${z} = ${cis(txt(m), t)}`, `(${cis(txt(m), t)})${sup(n)} = ${txt(M)} cis ${T}°`, `${cis(txt(M), T)} = ${R}`],
      pasos: [P('pide', 'Piden una potencia de un número escrito en dos partes. Multiplicarlo tantas veces sería largo.'), P('regla', 'Primero lo escribo con su largo y su giro, porque así elevar pide solo dos cuentas.', `|z| = ${txt(m)}`, `θ = ${t}°`),
        P('cuentas', `Elevo el largo a la ${n} y multiplico el giro por ${n}.`, `${m[2] > 1 ? `(${txt(m)})` : txt(m)}${sup(n)} = ${txt(M)}`, `${n} · ${t}° = ${T}°`), ...(T >= 360 ? [P('cuentas', 'Quito las vueltas enteras.', `${T}° − ${T - mod360(T)}° = ${mod360(T)}°`)] : []),
        P('aplica', 'Regreso a la forma de dos partes con el coseno y el seno.', `${txt(M)}(cos ${mod360(T)}° + i sen ${mod360(T)}°) = ${R}`), P('sentido', `El resultado está a ${txt(M)} del origen, que es la potencia ${n} del módulo.`)],
      resp: R, _v: { tipo: 'potbin', a: valE(A), b: valE(B), n } };
  }
  const PASOS4 = [['La aguja de un juego gira', 'en cada turno'], ['Un molde de cerámica gira', 'antes de cada pincelada'], ['Un reflector de teatro gira', 'en cada cambio de luz'], ['Una plataforma de fotos gira', 'antes de cada toma'], ['Un aspersor gira', 'en cada salto']];
  function casoMenorN(r) {
    const t = r.uno([15, 18, 20, 24, 30, 36, 40, 50, 70, 75, 80, 100, 105, 108, 140, 150, 160]), n = 360 / gcd(360, t), V = n * t / 360, c = PASOS4[r.variante];
    return { pregunta: `${c[0]} ${t}° ${c[1]}, siempre en el mismo sentido. ¿Cuál es el menor número de giros, mayor que cero, que la devuelve a su posición inicial?`.replace(/^(Un .*)la devuelve/, '$1lo devuelve'), datos: [`Tras n giros, la posición es (cis ${t}°)ⁿ`, DD.ent],
      ops: opciones(`${n}`,
        n % 2 === 0 ? mal('medio', `${n / 2}`, 'POL-MEDIA', 'buscar un múltiplo del giro', `con ${n / 2} giros se completan ${f(V / 2)} vueltas, y queda media de más`) : null,
        mal('doble', `${2 * n}`, 'POL-NO-MENOR', 'buscar vueltas enteras', `ya había vuelto antes, en el giro ${n}`),
        mal('trescientos', '360', 'POL-CUALQUIERA', 'buscar un número que siempre sirve', `ya había vuelto en el giro ${n}, y piden el menor`),
        mal('uno-mas', `${n + 1}`, 'POL-CONTEO', 'llegar a la vuelta entera', 'se contó la posición de partida como un giro')),
      sol: ['El giro total tiene que ser un número entero de vueltas.', `n · ${t}° = 360° · k`, `${n} · ${t}° = ${n * t}° = ${V} · 360°`],
      pasos: [P('pide', 'Piden cuántos giros iguales hacen falta para quedar otra vez en la posición de partida.'), P('regla', 'Después de n giros, el giro total es n veces el primero. La posición es la de partida solo si el total son vueltas enteras.', `n · ${t}° = 360° · k`),
        P('cuentas', `Busco el menor múltiplo de ${t} que también lo es de 360.`, `${n} · ${t}° = ${n * t}°`, `${n * t}° ÷ 360° = ${V}`), P('sentido', `Con ${n} giros se completa${V === 1 ? ' una vuelta' : `n ${V} vueltas`}, y ningún número menor da vueltas enteras.`)],
      resp: `${n}`, _v: { tipo: 'menor', t } };
  }
  const TIPOS4 = [casoPotencia, casoBinomial, casoMenorN];
  const EJEMPLOS_4 = [
    ej(1, 'El módulo de una potencia', '|z| = 3. ¿Cuánto vale |z⁴|?', [DD.moi], [['El módulo se eleva al mismo exponente.', '3⁴ = 81']], '81'),
    ej(1, 'El argumento de una potencia', 'El argumento de z es 25°. ¿Cuál es el argumento de z³?', [DD.moi], [['El giro se repite tres veces.', '3 · 25° = 75°']], '75°'),
    ej(1, 'Una potencia de cis', '¿Cuánto vale (cis 20°)⁵, en la forma cis?', [DD.moi], [['El módulo es 1, y 1 elevado a 5 sigue siendo 1. Solo cambia el giro.', '5 · 20° = 100°']], 'cis 100°'),
    ej(1, 'Un cuadrado', '¿Cuánto vale (5 cis 40°)²?', [DD.moi], [['El módulo se eleva al cuadrado y el giro se duplica.', '5² = 25', '2 · 40° = 80°']], '25 cis 80°'),
    ej(1, 'Quitar las vueltas', 'Una potencia salió 8 cis 800°. ¿Cómo se escribe con el argumento entre 0° y 360°?', [DD.vuelta], [['En 800° hay dos vueltas enteras, que son 720°.', '800° − 720° = 80°']], '8 cis 80°'),
    ej(2, 'Una potencia completa', '¿Cuánto vale (2 cis 50°)⁵, con el argumento entre 0° y 360°?', [DD.moi, DD.vuelta], [['El módulo se eleva y el giro se multiplica por 5.', '2⁵ = 32', '5 · 50° = 250°'], ['El giro no llega a una vuelta, así que queda como está.']], '32 cis 250°'),
    ej(2, 'Una raíz como módulo', '¿Cuánto vale (√3 cis 70°)⁶, con el argumento entre 0° y 360°?', [DD.moi, DD.vuelta], [['Seis raíces de 3 multiplicadas son tres pares, y cada par da 3.', '(√3)⁶ = 3³ = 27'], ['El giro se multiplica por 6 y se le quita una vuelta.', '6 · 70° = 420°', '420° − 360° = 60°']], '27 cis 60°'),
    ej(2, 'Un binomio al cubo', '¿Cuánto vale (1 + √3\u00a0i)³?', [DD.mod, DD.tan, DD.moi], [['Se escribe con su largo y su giro.', '1 + √3\u00a0i = 2 cis 60°'], ['El módulo se eleva al cubo y el giro se triplica.', '2³ cis 180° = 8 cis 180°'], ['Con 180°, la flecha apunta hacia la izquierda.', '8 cis 180° = −8']], '−8'),
    ej(2, 'Un número con signos negativos', '¿Cuánto vale (−1 − i)⁶?', [DD.mod, DD.tan, DD.moi, DD.vuelta], [['El punto está en el III, a √2 del origen.', '−1 − i = √2 cis (180° + 45°)'], ['El módulo se eleva a 6. El giro, seis veces, son tres vueltas y tres cuartos.', '(√2)⁶ = 8', '6 · (180° + 45°) = 1350°', '1350° − 1080° = 270°'], ['Con 270°, la flecha apunta hacia abajo.', '8 cis 270° = −8i']], '−8i'),
    ej(2, 'El regreso de un plato', 'Un plato de microondas da pasos de 40°. ¿En cuántos pasos regresa por primera vez a su posición?', [DD.ent], [['Los pasos tienen que sumar vueltas enteras.', '360° ÷ 40° = 9'], ['Con nueve pasos se completa justo una vuelta.']], '9 pasos'),
    ej(3, 'Potencia y cociente', '¿Cuánto vale (2 cis 35°)⁶ ÷ (4 cis 30°)?', [DD.moi, DD.div], [['Primero la potencia.', '2⁶ = 64', '6 · 35° = 210°'], ['Después el cociente.', '64 ÷ 4 = 16', '210° − 30° = 180°'],
      ['El 16 olvida que 180° apunta a la izquierda, y el −8 − 8√3\u00a0i suma los 30° en vez de restarlos. El −3 multiplica 2 por 6 y el −60 resta los módulos.']], '−16', { alt: alt('−16', 0, ['16', '−8 − 8√3\u00a0i', '−3', '−60']) }),
    ej(3, 'Exponente negativo', '¿Cuánto vale (2 cis 20°)⁻³, con el argumento entre 0° y 360°?', [DD.moi, 'z⁻³ = 1 ÷ z³'], [['La regla vale también con exponente negativo.', '2⁻³ = {1¦8}', '−3 · 20° = −60°', '−60° + 360° = 300°'],
      ['El 1/8 cis 60° pierde el signo del giro. El 8 cis 300° no invierte el módulo y el −8 cis 60° le pone signo. El −6 cis 300° multiplica por −3.']], '1/8 cis 300°', { alt: alt('1/8 cis 300°', 3, ['1/8 cis 60°', '8 cis 300°', '−8 cis 60°', '−6 cis 300°']) }),
    ej(3, 'Cuándo sale real', '¿Cuál es el menor entero positivo n para el que (√3 − i)ⁿ es un número real?', [DD.tan, 'Un complejo es real si su argumento es múltiplo de 180°'], [['El punto está en el IV, con referencia de 30°.', '√3 − i = 2 cis 330°'], ['Cada multiplicación devuelve 30°. Para juntar 180° hacen falta seis.', '6 · 330° = 1980° = 11 · 180°'],
      ['Con 3 sale imaginario, y con 2 y con 11 no llega a un eje. El 12 también da un real, pero no es el menor.']], '6', { alt: alt('6', 4, ['3', '2', '11', '12']) }),
    ej(3, 'Hallar el complejo', 'z³ = 27 cis 120° y el argumento de z está entre 0° y 90°. ¿Cuánto vale z?', [DD.moi], [['El módulo, elevado al cubo, da 27.', '3³ = 27'], ['El giro, tres veces, da 120°.', '3 · 40° = 120°'],
      ['El 9 cis 40° divide 27 entre 3 y el 3 cis 120° deja el giro. El 9 cis 120° hace las dos cosas, y el 3 cis 60° divide el giro entre 2.']], '3 cis 40°', { alt: alt('3 cis 40°', 1, ['9 cis 40°', '3 cis 120°', '9 cis 120°', '3 cis 60°']) }),
    ej(3, 'Dos potencias de bases distintas', '¿Cuánto vale (1 + i)⁴ · (√3 + i)³?', [DD.mod, DD.tan, DD.moi, DD.prod], [['Se escriben las dos bases con su largo y su giro, y se eleva cada una.', '(√2 cis 45°)⁴ = 4 cis 180°', '(2 cis 30°)³ = 8 cis 90°'], ['Se multiplican los resultados.', '4 · 8 = 32', '180° + 90° = 270°', '32 cis 270° = −32i'],
      ['El 32i pierde la media vuelta y el −32 olvida los 90°. El 12i suma los módulos, y el −12i hace lo mismo con el giro correcto.']], '−32i', { alt: alt('−32i', 2, ['32i', '−32', '12i', '−12i']) }),
  ];
  // «En el mundo» 4. Pololu, motor de pasos de tamaño NEMA 8 (producto 1204; abierto el 23 dic 2026): «This hybrid bipolar stepping
  // motor has a 1.8° step angle (200 steps/revolution)». El uso en impresoras 3D es general; la cuenta es propia.
  const MUNDO_4 = {
    hecho: 'Una impresora 3D gira de a 1,8 grados',
    parrafos: ['Dentro de una impresora 3D hay motores que no giran de corrido. Avanzan a saltos iguales, y por eso se llaman motores de pasos. En un modelo muy común, cada paso mide 1,8° y una vuelta completa tiene 200 pasos. La impresora sabe en qué posición está porque cuenta los pasos.',
      ['Cada paso multiplica la posición del eje por el mismo complejo, cis 1,8°. Después de n pasos, la posición es una potencia, y su giro es n veces 1,8°:', { linea: EC('(cis 1,8°)ⁿ = cis(n · 1,8°)') }, 'Con 40 pasos, el eje gira 72°.']],
    figura: { pieza: PZ, datos: { mundo: 'motor', paso: 1.8, n: 40, alt: 'Un motor de pasos visto de frente: el eje tiene una marca que giró 72 grados desde la horizontal, tras 40 pasos de 1,8 grados' } },
    pregunta: { texto: 'El eje parte de 0° y da 250 pasos de 1,8°. ¿Hacia dónde queda apuntando la marca?',
      opciones: [{ id: 'c', texto: 'A 90°, un cuarto de vuelta', correcta: true },
        { id: 'fijo', texto: 'A 1,8°, igual que tras el primer paso', error: 'POL-ARG-FIJO', siFuera: 'Bien usar el ángulo de un paso. Pero cada paso suma otros 1,8° al giro, así que el giro se multiplica por 250.' },
        { id: 'vuelta', texto: 'A 0°, porque completa las vueltas', error: 'POL-NO-MENOR', siFuera: 'Bien pensar en vueltas enteras. Pero una vuelta son 200 pasos, y aquí hay 50 pasos más, que son un cuarto.' }],
      porque: 'El giro total es 250 · 1,8° = 450°. Quitando una vuelta de 360° quedan 90°, que corresponden a los 50 pasos que pasan de 200.' },
    fuente: 'Pololu, ficha de un motor de pasos de 200 pasos por vuelta (pololu.com).',
    voz: 'Contar pasos es elevar a una potencia.',
  };
  const vP4 = cuadro(4.9, { numeros: 0 }), P4 = potencias(Math.SQRT2, 135, 4);
  const demoivre = {
    id: 'de-moivre',
    titulo: 'Potencias de un complejo',
    pregunta: '¿Se puede elevar un complejo sin multiplicar muchas veces?',
    temas: ['Teorema de De Moivre'],
    pieza: PZ,
    aprendizaje: 'Elevar a la n repite el mismo cambio n veces: el módulo se eleva y el argumento se multiplica.',
    actividad: 'Hacer crecer un caracol, una cámara por cada potencia.',
    lee: { tarjetas: [
      { titulo: 'La casa de un caracol', texto: 'Un caracol agranda su concha por la boca. Cada parte nueva sale un poco más grande que la anterior y un poco más girada, casi siempre en la misma proporción. Repetir el mismo cambio muchas veces termina dibujando una espiral.', dibujo: { datos: jCaracol({ r: 1.2, t: 45, n: 5 }), estado: {} } },
      { titulo: 'Repetir es elevar', texto: 'Multiplicar por un complejo z estira y gira. Si se multiplica varias veces por el mismo z, se repite el mismo cambio, y el resultado se escribe como una potencia. Aquí la primera pared de la concha es z, la segunda es z al cuadrado y así sigue.', ecuacion: EC('z² = z · z', 'z³ = z · z · z') },
      { titulo: 'Qué mirar al jugar', texto: 'El exponente n es el número de la última pared, la que está marcada. Aumenta n de uno en uno y anota cuánto mide esa pared y cuánto giró. Después cambia el largo de z y busca cuándo la concha deja de crecer.' },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La pared 1 es z = r cis θ y la última es zⁿ. Agrega paredes con n.',
      mision: { texto: 'Haz que la última pared mida más que 1 y apunte a 180°.', logrado: v => v.r > 1 && v.n * v.t === 180, bien: 'Listo: los giros iguales sumaron 180° y el largo creció en cada pared.', pista: 'Busca un θ que, repetido n veces, dé 180°.' },
      voz: 'Cuenta cuántas veces se repite el giro.',
      leyenda: [{ s: LA('r'), t: 'el módulo de z' }, { s: GI('θ'), t: 'el argumento de z' }, { s: 'n', t: 'cuántas paredes llevan punto' }, { s: RE('zⁿ'), t: 'la última pared' }],
      controles: [
        { id: 'r', etiqueta: 'r', color: 'c-o', min: 0.8, max: 1.2, paso: 0.1, inicio: 1.1, decimales: 1 },
        { id: 't', etiqueta: 'θ', color: 'c-h', min: 15, max: 60, paso: 15, inicio: 30, unidad: '°', decimales: 0 },
        { id: 'n', etiqueta: 'n', min: 1, max: 5, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: jCaracol(v), estado: {} }),
      lectura: v => { const m = v.r ** v.n; return EC(`z${v.n > 1 ? sup(v.n) : ''} ${Math.abs(m * 100 - Math.round(m * 100)) < 1e-9 ? '=' : '≈'} ${cis(f(m), v.n * v.t)}`); },
      minimo: 3,
      // Se arrastra z, la primera pared: las demás la siguen.
      arrastres: [{ id: 'punto-z', etiqueta: 'pared 1: largo r y giro θ', color: 'c-h', donde: v => enP(jCaracol(v), v.r, v.t), mover: (pt, v) => { const u = puntaDe(jCaracol(v), pt, v.t); return { r: u.m, t: u.t }; } }],
    },
    predice: {
      pregunta: '¿Cuánto vale (−1 + i)⁴?',
      datos: [DD.mod, 'tan 45° = 1'],   // auditoría: «135° = 180° − 45°» regalaba el argumento
      voz: 'Antes de multiplicar cuatro veces, escríbelo con su largo y su giro.',
      opciones: [
        { id: 'c', texto: '−4', correcta: true },
        { id: 'reparte', texto: '2', error: 'POL-REPARTE', siFuera: 'Bien elevar cada parte: (−1)⁴ e i⁴ valen 1. Pero la potencia de una suma no se reparte, y por eso 1 + 1 no es el resultado.' },
        { id: 'modulo', texto: '−16', error: 'AL9', siFuera: 'Bien el giro. Pero el módulo de −1 + i es √2, no 1 + 1. Con 2 de módulo saldría 2⁴ = 16.' },
        { id: 'porn', texto: '−4√2', error: 'CX31', siFuera: 'Bien el giro y bien el módulo √2. Pero ese módulo se eleva a la 4, y aquí se multiplicó por 4.' },
      ],
      dibujo: { datos: escalera(Math.SQRT2, 135, 1, { v: vP4, p: '−1 + i', extra: { arcos: [], segmentos: [flecha(Math.SQRT2, 135)], puntos: [{ x: -1, y: 1, rotulo: '−1 + i', lado: 'no' }], alt: 'La flecha de −1 + i en el plano complejo' } }), estado: {} },
      revelar: { datos: escalera(Math.SQRT2, 135, 4, { v: vP4, p: '−4', extra: { puntos: P4.map(([x, y], k) => ({ x, y, color: k === 3 ? 'f' : undefined, abierto: k !== 3, rotulo: k === 3 ? '−4' : ['−1 + i', '−2i', '2 + 2i'][k], lado: k === 3 ? 'so' : k === 1 ? 'so' : lado(x, y) })) } }), estado: {} },
      coincide: 'Coincide: cuatro giros de 135° son 540°, vuelta y media, y el módulo es (√2)⁴ = 4.',
      noCoincide: 'Revisemos la figura: el cuarto punto cae sobre el eje real, a 4 del origen y a la izquierda.',
    },
    mira: {
      haz: ['Repite el giro cuatro veces', 'Multiplica el largo'],
      datos: escalera(Math.SQRT2, 135, 4, { v: vP4, extra: {
        curvas: [{ puntos: P4.slice(0, 3), color: null, discontinua: true, desde: 2 }, { puntos: P4.slice(2), color: null, discontinua: true, desde: 3 }],
        rotulos: [{ x: -1.9, y: -0.95, texto: '540°', color: 'h', desde: 2 }],
        segmentos: [{ de: [0, 0], a: P4[0], color: 'o', punta: true, desde: 1, hasta: 1 }, { de: [0, 0], a: [-4, 0], color: 'f', punta: true, desde: 3 }],
        arcos: [giro(vP4, 0, 135, { rotulo: '135°', hasta: 1 }), giro(vP4, 0, 540, { r: 0.55, espiral: 6, desde: 2 })],
        puntos: P4.map(([x, y], k) => ({ x, y, color: k === 3 ? 'f' : undefined, abierto: k !== 3, rotulo: k === 3 ? '−4' : ['−1 + i', '−2i', '2 + 2i'][k], lado: k === 3 || k === 1 ? 'so' : lado(x, y), desde: k === 0 ? 1 : k === 3 ? 3 : 2 })) } }),
      voz: 'El largo por un lado y el giro por otro.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El punto está en el II cuadrante. Su flecha mide √2 y gira 135°.', ecuacion: EC('−1 + i = √2 cis 135°') },
        { estado: { corte: 2 }, texto: 'Elevar a la 4 repite cuatro veces ese giro. El total es una vuelta y media más.', ecuacion: EC('4 · 135° = 540°', '540° − 360° = 180°') },
        { estado: { corte: 3 }, texto: 'El largo se multiplica por sí mismo cuatro veces. Con 180°, la flecha queda sobre el eje real, hacia la izquierda.', ecuacion: EC('(√2)⁴ = 4', '(−1 + i)⁴ = 4 cis 180° = −4') },
      ],
    },
    regla: {
      texto: 'Elevar un complejo a la n repite n veces el mismo estiramiento y el mismo giro. Por eso el módulo se eleva a la n y el argumento se multiplica por n. Se llama fórmula de De Moivre. Si z viene como a + bi, primero se pasa a la forma con cis.',
      ecuacion: EC('(r cis θ)ⁿ = rⁿ cis nθ'),
      condicion: 'n es un número entero y, si es negativo, z no es 0.',
      voz: 'El largo se eleva; el giro se multiplica.',
      dibujo: FIG(escalera(1.2, 50, 4, { v: cuadro(2.6, { numeros: 0 }), extra: { alt: 'Las cuatro primeras potencias de z = 1,2 cis 50 grados forman una espiral' } })),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: PZ, voz: 'Escribe z con su largo y su giro antes de elevar.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: la forma exponencial ----------
  // Cambia: el módulo r y el giro θ de r·e^{iθ}. · Permanece: el plano complejo y la circunferencia de radio 1.
  // Progresa: el reflector que gira con la rueda. · Se reserva: θ = π, media vuelta (la predicción).
  // Debe verse: e^{iθ} es un punto de la circunferencia de radio 1, no un número real que crece.
  const expo = (m, k, o = {}) => {
    const t = 15 * k, x = m * Math.cos(rad(t)), y = m * Math.sin(rad(t)), v = o.v || cuadro(2.4, { numeros: 1 });
    return sinPisar(Object.assign({}, v, { nombres: ['Re', 'Im'],
      circulos: [{ r: m, discontinua: true }],
      segmentos: [{ de: [0, 0], a: [x, y], color: 'o', punta: true, rotulo: o.m }],
      arcos: t ? [giro(v, 0, t, { rotulo: pi12(k) })] : [],
      puntos: [{ x, y, color: 'f', rotulo: o.z === undefined ? `${f(x)} ${y < -1e-9 ? '−' : '+'} ${f(Math.abs(y))}i` : o.z, lado: lado(x, y) }],
      alt: `El punto de módulo ${f(m)} y giro ${pi12(k)} radianes: ${f(x)} ${y < -1e-9 ? '−' : '+'} ${f(Math.abs(y))}i`,
    }, o.extra || {}));
  };
  const RPI = { x: 0.28, y: 0.62, texto: 'π', color: 'h' };
  const jRueda = v => expo(v.m, v.g / 15, { z: '', extra: { circulos: [], objeto: { tipo: 'rueda', r: v.m, t: v.g }, alt: `Una rueda de bicicleta vista de lado: el reflector está a ${f(v.m)} del eje y giró ${f(v.g)} grados` } });
  // Ángulos notables como k · π/12, sin los que caen en un eje.
  const K8 = A8.map(t => t / 15);
  function casoExpBin(r) {
    const k = r.uno(K8), t = 15 * k, m = 2 * r.ent(1, 6), A = por(m, cosE(t)), B = por(m, senE(t)), R = bin(A, B), z = expT(m, k), v = aire(m);
    return { pregunta: ['Escribe z = ', ...VA(z), ' en la forma a + bi.'], datos: [DD.exp, DD.pi, DD.not],
      ops: opciones(R,
        mal('cruza', bin(B, A), 'TR11', 'hallar los dos productos', 'la parte real lleva el coseno, y se puso el seno'),
        t > 90 ? mal('ref', bin(abs(A), abs(B)), 'CX18', `usar la referencia de ${refDe(t)}°`, `faltan los signos del cuadrante ${ROMANO(t)}`) : null,
        mal('sin-r', bin(cosE(t), senE(t)), 'CP14', 'hallar el coseno y el seno', `falta multiplicar por ${m}`),
        mal('conj', bin(A, neg(B)), 'CP4', 'hallar los tamaños', 'el signo del seno está cambiado')),
      sol: ['El número de delante es el largo, y el exponente, el giro.', `${pi12(k)} rad = ${t}°`, `a = ${m} · cos ${t}° = ${txt(A)}`, `b = ${m} · sen ${t}° = ${txt(B)}`],
      dib: FIG(expo(m, k, { v, z: R, m: `${m}` })),
      pasos: [P('pide', 'Piden las dos partes de z, que viene escrito con una potencia de e.'), P('regla', 'El número de delante es el módulo y lo que acompaña a i en el exponente es el argumento, en radianes.', `r = ${m}`, `θ = ${pi12(k)}`),
        P('cuentas', 'Paso el giro a grados, con media vuelta igual a 180°.', `${pi12(k).replace('π', k % 12 === 0 || /^π/.test(pi12(k)) ? '180°' : ' · 180°')} = ${t}°`), P('cuentas', `El giro termina en el cuadrante ${ROMANO(t)}.`, `a = ${m} · ${pz(txt(cosE(t)))} = ${txt(A)}`, `b = ${m} · ${pz(txt(senE(t)))} = ${txt(B)}`),
        P('sentido', `Los cuadrados de las dos partes suman ${m * m}, que es ${m}².`)],
      resp: R, _v: { tipo: 'polarz', r: m, t } };
  }
  function casoBinExp(r) {
    const t = r.uno(A8), k = t / 15, z = exacto(r, t, 5), R = expT(z.m, k), v = aire(z.M), al = refDe(t), at = mod360(Math.round(deg(Math.atan(valE(z.B) / valE(z.A)))));
    return { pregunta: `Escribe z = ${bin(z.A, z.B)} en forma exponencial, con θ entre 0 y 2π.`, datos: [DD.exp, DD.pi, DD.tan],
      ops: opciones(R,
        mal('grados', `${z.m}e^{i${t}}`, 'POL-GRADOS', 'hallar el módulo y el giro', 'el exponente va en radianes, y ese número son grados'),
        t !== al ? mal('ref', expT(z.m, al / 15), 'CX18', 'hallar el módulo', `ese es el ángulo con el eje real, y z está en el cuadrante ${ROMANO(t)}`) : null,
        at !== t && at !== al ? mal('arctan', expT(z.m, at / 15), 'CX17', 'dividir b entre a', 'el arco tangente no distingue el cuadrante') : null,
        z.m2 !== z.M ? mal('sin-raiz', expT(z.m2, k), 'CX11', 'hallar el giro', 'a la suma de los cuadrados le falta la raíz') : null,
        mal('otro', expT(z.m, 12 + al / 15), 'POL-CUADRANTE', 'hallar el módulo', 'ese giro lleva a otro cuadrante')),
      sol: ['Se halla el largo y el giro, y el giro se pasa a radianes.', `|z| = √(${z.m2}) = ${z.m}`, `θ = ${t}° = ${pi12(k)}`],
      dib: FIG(expo(z.M, k, { v, z: bin(z.A, z.B), m: z.m })),
      pasos: [P('pide', 'Piden el mismo número, escrito con su largo delante y su giro en el exponente.'), P('cuentas', 'El módulo es la distancia al origen.', `|z| = √(${z.m2}) = ${z.m}`),
        P('cuentas', `z está en el cuadrante ${ROMANO(t)}, y su ángulo de referencia es ${al}°.`, `θ = ${t}°`), P('regla', 'En la forma exponencial, el giro va en radianes. Divido entre 180° y multiplico por π.', `${t}° = {${t}¦180}π = ${pi12(k)}`), P('sentido', `${pi12(k)} está ${t < 180 ? 'antes' : 'después'} de media vuelta, como corresponde al cuadrante ${ROMANO(t)}.`)],
      resp: R, _v: { tipo: 'complejo', a: valE(z.A), b: valE(z.B), forma: 'exp' } };
  }
  const FRA = [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6]];
  function casoExpProd(r) {
    const div = r.variante % 2 === 1, [p1, q1] = r.uno(FRA), [p2, q2] = r.uno(FRA), k1 = 12 * p1 / q1, k2 = 12 * p2 / q2, m2 = r.ent(2, 6), q = r.ent(2, 6), m1 = div ? m2 * q : q, K = div ? k1 - k2 : k1 + k2, M = div ? q : m1 * m2, R = expT(M, K); if (q1 === q2 || (div && K <= 0)) return null;
    const S = div ? '÷' : '·', p = p1 + p2, d = q1 + q2, g = gcd(p, d), fr = `${p / g === 1 ? '' : p / g}π/${d / g}`;
    return { pregunta: ['¿Cuánto vale (', ...VA(expT(m1, k1)), `) ${S} (`, ...VA(expT(m2, k2)), ')?'], datos: div ? [DD.ediv, DD.div] : [DD.epot, DD.prod],
      ops: div ? opciones(R, mal('suma', expT(M, k1 + k2), 'CX22', 'dividir los números de delante', 'los exponentes se sumaron, y se restan'), mal('restam', expT(m1 - m2, K), 'CX23', 'restar los exponentes', 'los números de delante también se restaron, y se dividen'), mal('alreves', expT(M, -K), 'CX24', 'dividir los números de delante', 'la resta de los exponentes va al revés'))
        : opciones(R, mal('suma', expT(m1 + m2, K), 'CX19', 'sumar los exponentes', 'los números de delante también se sumaron, y se multiplican'), mal('resta', expT(M, k1 - k2), 'CX21', 'multiplicar los números de delante', 'los exponentes se restaron, y se suman'), mal('fraccion', `${M}e^{i${fr}}`, 'POL-FRACCION', 'multiplicar los números de delante', 'las fracciones se sumaron de arriba con arriba y de abajo con abajo')),
      sol: [`Los números de delante se ${div ? 'dividen' : 'multiplican'} y los exponentes se ${div ? 'restan' : 'suman'}.`, `${m1} ${S} ${m2} = ${M}`, `${pi12(k1)} ${div ? '−' : '+'} ${pi12(k2)} = ${pi12(K)}`],
      pasos: [P('pide', `Piden un ${div ? 'cociente' : 'producto'} de dos complejos en forma exponencial.`), P('regla', `Se tratan como potencias de la misma base: los exponentes se ${div ? 'restan' : 'suman'}. Es lo mismo que ${div ? 'restar' : 'sumar'} los giros.`),
        P('cuentas', `${div ? 'Divido' : 'Multiplico'} los números de delante.`, `${m1} ${S} ${m2} = ${M}`), P('cuentas', 'Pongo las dos fracciones con el mismo denominador.', `{${k1}π¦12} ${div ? '−' : '+'} {${k2}π¦12} = ${pi12(K)}`), P('sentido', `En grados: ${15 * k1}° ${div ? '−' : '+'} ${15 * k2}° son ${15 * K}°, que en radianes es ${pi12(K)}.`)],
      resp: R, _v: { tipo: div ? 'coc' : 'prod', r1: m1, t1: 15 * k1, r2: m2, t2: 15 * k2 } };
  }
  const TIPOS5 = [casoExpBin, casoBinExp, casoExpProd];
  const EJEMPLOS_5 = [
    ej(1, 'De grados a radianes', 'Un complejo tiene argumento 150°. ¿Cuánto es en radianes?', [DD.pi], [['Media vuelta es π, así que 150° es la parte 150/180 de π.', '{150¦180}π = {5π¦6}']], '5π/6'),
    ej(1, 'Leer el módulo', '¿Cuál es el módulo de z = 7e^{iπ/5}?', [DD.exp], [['El número que va delante de la potencia es el largo.', '|z| = 7']], '7'),
    ej(1, 'Leer el argumento', '¿Cuál es el argumento de z = 4e^{iπ/9}, en grados?', [DD.exp, DD.pi], [['El argumento es lo que acompaña a i en el exponente.', '180° ÷ 9 = 20°']], '20°'),
    ej(1, 'De cis a exponencial', 'Escribe 9 cis 45° en forma exponencial.', [DD.exp, DD.pi], [['El módulo queda delante, y 45° es la cuarta parte de 180°.', '45° = {π¦4}']], '9e^{iπ/4}'),
    ej(1, 'Un cuarto de vuelta', '¿Cuánto vale 5e^{iπ/2}, en la forma a + bi?', [DD.exp, DD.pi], [['El giro es de 90°, así que el punto está sobre el eje imaginario, a 5 del origen.', '5 cis 90° = 5i']], '5i'),
    ej(2, 'De exponencial a sus partes', 'Escribe z = 6e^{i2π/3} en la forma a + bi.', [DD.exp, DD.pi, DD.not], [['El giro está en el II, con referencia de 60°.', '{2π¦3} = 120°'], ['El coseno es negativo y el seno, positivo.', 'a = 6 · (−{1¦2}) = −3', 'b = 6 · {√3¦2} = 3√3']], '−3 + 3√3\u00a0i'),
    ej(2, 'De las partes a la exponencial', 'Escribe z = −4 + 4i en forma exponencial, con θ entre 0 y 2π.', [DD.exp, DD.mod, DD.pi], [['El módulo es la distancia al origen.', '|z| = √(16 + 16) = 4√2'], ['El punto está en el II, con referencia de 45°.', '180° − 45° = 135°', '135° = {3π¦4}']], '4√2e^{i3π/4}'),
    ej(2, 'Un producto', '¿Cuánto vale (3e^{iπ/4}) · (2e^{iπ/3})?', [DD.epot], [['Los números de delante se multiplican.', '3 · 2 = 6'], ['Los exponentes se suman, con denominador 12.', '{3π¦12} + {4π¦12} = {7π¦12}']], '6e^{i7π/12}'),
    ej(2, 'Un cociente', '¿Cuánto vale (20e^{i5π/6}) ÷ (4e^{iπ/2})?', [DD.ediv], [['Los números de delante se dividen.', '20 ÷ 4 = 5'], ['Los exponentes se restan.', '{5π¦6} − {3π¦6} = {π¦3}']], '5e^{iπ/3}'),
    ej(2, 'Una potencia', '¿Cuánto vale (2e^{iπ/12})³?', ['Al elevar una potencia, los exponentes se multiplican'], [['El número de delante se eleva y el exponente se multiplica por 3.', '2³ = 8', '3 · {π¦12} = {π¦4}']], '8e^{iπ/4}'),
    ej(3, 'Suma de dos exponenciales', '¿Cuánto vale 4e^{iπ/3} + 4e^{−iπ/3}?', [DD.exp, DD.not], [['Para sumar se escriben las partes. Un giro negativo va en el sentido de las agujas del reloj.', '4e^{iπ/3} = 2 + 2√3\u00a0i', '4e^{−iπ/3} = 2 − 2√3\u00a0i'], ['Las partes imaginarias se anulan.', '2 + 2 = 4'],
      ['El 8 suma los módulos y el 0 anula todo. El 4√3\u00a0i es la resta de los dos números, y el 2 toma solo uno.']], '4', { alt: alt('4', 3, ['8', '0', '4√3\u00a0i', '2']) }),
    ej(3, 'Producto y regreso a las partes', '¿Cuánto vale (√2 e^{iπ/12}) · (2e^{iπ/6}), en la forma a + bi?', [DD.epot, DD.exp, DD.not], [['Los exponentes se suman.', '{π¦12} + {2π¦12} = {π¦4}'], ['El largo es 2√2, y el giro, de 45°.', 'a = 2√2 · {√2¦2} = 2', 'b = 2√2 · {√2¦2} = 2'],
      ['El 2√2 olvida el giro y el 2√2\u00a0i toma 90°. El 2 − 2i cambia el sentido, y el 4 + 4i eleva la raíz al cuadrado antes de tiempo.']], '2 + 2i', { alt: alt('2 + 2i', 0, ['2√2', '2√2\u00a0i', '2 − 2i', '4 + 4i']) }),
    ej(3, 'El número i como potencia', '¿Para qué θ, entre 0 y 2π, se cumple e^{iθ} = −i?', [DD.exp, DD.pi], [['El −i está a 1 del origen, hacia abajo. Hay que girar tres cuartos de vuelta.', '270° = {3π¦2}'],
      ['Con π/2 sale i, y con π se llega al lado izquierdo del eje real. Con 0 sale 1. El 3π/4 lleva al II cuadrante.']], '3π/2', { alt: alt('3π/2', 4, ['π/2', 'π', '0', '3π/4']) }),
    ej(3, 'El módulo escondido', '¿Cuánto vale el módulo de (3 + 4i) · e^{i5π/7}?', [DD.mod, DD.exp], [['Todo número de la forma e^{iθ} tiene módulo 1, sea cual sea el giro: es un punto de la circunferencia de radio 1.', '|3 + 4i| = 5', '5 · 1 = 5'],
      ['El 7 suma las partes y el 25 no saca la raíz. El 6 suma los módulos, y el 5π/7 toma el giro como si fuera un largo.']], '5', { alt: alt('5', 2, ['7', '25', '6', '5π/7']) }),
    ej(3, 'Una potencia grande', '¿Cuánto vale (1 + √3\u00a0i)⁵, en forma exponencial con θ entre 0 y 2π?', [DD.exp, DD.mod, DD.tan, DD.pi], [['Se pasa a la forma exponencial.', '1 + √3\u00a0i = 2e^{iπ/3}'], ['El número de delante se eleva y el exponente se multiplica por 5.', '2⁵ = 32', '5 · {π¦3} = {5π¦3}'],
      [['El ', ...VA('10e^{i5π/3}'), ' multiplica el módulo por 5 y el ', ...VA('32e^{iπ/3}'), ' deja el giro. El ', ...VA('2e^{i5π/3}'), ' no eleva el módulo, y el ', ...VA('32e^{i5π/6}'), ' usa 30° de giro.']]], '32e^{i5π/3}', { alt: alt('32e^{i5π/3}', 1, ['10e^{i5π/3}', '32e^{iπ/3}', '2e^{i5π/3}', '32e^{i5π/6}']) }),
  ];
  // «En el mundo» 5. NASA (abierto el 23 dic 2026): Ingenuity tiene «two rotors that spin in opposite directions at around
  // 2,400 rpm» («6 Things to Know About NASA's Ingenuity Mars Helicopter») y sus rotores miden «Approximately 4 feet
  // (approximately 1.2 meters) tip to tip» (science.nasa.gov, página de Ingenuity). 2400 entre 60 son 40 vueltas por segundo.
  const MUNDO_5 = {
    hecho: 'Un helicóptero voló en Marte con palas de 0,6 metros',
    parrafos: ['El aire de Marte es muy delgado, y volar allí cuesta mucho más que en la Tierra. Ingenuity, el pequeño helicóptero de la NASA que lo logró en 2021, tenía dos rotores de 1,2 m de punta a punta. Giraban a unas 2400 vueltas por minuto, que son 40 vueltas cada segundo.',
      ['Mirada desde arriba, la punta de una pala está siempre a 0,6 m del eje, y solo cambia el giro. Los ingenieros escriben un movimiento así con una potencia de e:', { linea: [RE('z'), ' = 0,6', { sup: ['e', ['i', GI('θ')]] }] }, 'El 0,6 queda quieto y el exponente gira.']],
    figura: { pieza: PZ, datos: { mundo: 'helicoptero', ang: 50, radio: '0,6 m', alt: 'El helicóptero Ingenuity visto desde arriba sobre el suelo de Marte: la punta de una pala está a 0,6 m del eje y ha girado un ángulo θ' } },
    pregunta: { texto: C('¿Dónde está la punta de la pala cuando θ = π/2, en metros?'),
      opciones: [{ id: 'c', texto: 'En 0,6i, sobre el eje imaginario', correcta: true },
        { id: 'real', texto: 'Cerca de 2,89, sobre el eje real', error: 'POL-EXP-REAL', siFuera: 'Bien usar la potencia de e. Pero esa cuenta olvida la i: con la i, el exponente es un giro, y la pala no se alarga.' },
        { id: 'cero', texto: 'En 0,6, sobre el eje real', error: 'POL-CUADRANTE', siFuera: 'Bien mantener el largo de 0,6 m. Pero ese es el punto de partida, con giro cero, y aquí la pala ya giró un cuarto de vuelta.' }],
      porque: 'Un giro de π/2 radianes son 90°. La punta sigue a 0,6 m del eje y apunta hacia arriba en el plano: es 0,6i.' },
    fuente: 'NASA, «6 Things to Know About NASA’s Ingenuity Mars Helicopter» (nasa.gov) y ficha de Ingenuity.',
    voz: 'El largo queda quieto; el exponente gira.',
  };
  const exponencial = {
    id: 'exponencial',
    titulo: 'La forma exponencial',
    pregunta: '¿Cómo se escribe un giro con una potencia?',
    temas: ['Forma exponencial'],
    pieza: PZ,
    aprendizaje: 'La potencia de e con exponente imaginario es un punto de la circunferencia de radio 1: el exponente es el giro.',
    actividad: 'Seguir el reflector de una rueda de bicicleta.',
    lee: { tarjetas: [
      { titulo: 'El reflector de la rueda', texto: 'Muchas bicicletas llevan un reflector entre los rayos de la rueda. Cuando la rueda gira, el reflector se mantiene siempre a la misma distancia del eje, y lo único que cambia es su giro. Es un movimiento perfecto para describirlo con un largo fijo y un ángulo.', dibujo: { datos: jRueda({ m: 1.5, g: 120 }), estado: {} } },
      { titulo: 'Un giro en el exponente', texto: 'Al multiplicar complejos, los giros se suman. Al multiplicar potencias de una misma base, los exponentes se suman. Como las dos cosas se comportan igual, el giro se escribe en el exponente. La base es el número e, que vale cerca de 2,72.', ecuacion: EC('e^{iα} · e^{iβ} = e^{i(α + β)}') },
      { titulo: 'Desde aquí, en radianes', texto: 'En el exponente, el ángulo se mide en radianes. Basta recordar que π radianes son 180°, media vuelta. Al jugar, el control mueve el giro en grados y la lectura lo escribe en radianes, para que compares las dos medidas.', ecuacion: EC('π rad = 180°') },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: C('Mueve el reflector con r y θ. El control va en grados, y la lectura, en radianes.'),
      mision: { texto: C('Pon el reflector a 2 del eje, con un giro de 2π/3.'), logrado: v => v.m === 2 && v.g === 120, bien: 'Listo: 2π/3 son dos tercios de 180°, es decir, 120°.', pista: 'Media vuelta son 180°. ¿Cuánto son dos tercios de eso?' },
      voz: 'El exponente mueve el giro, no el largo.',
      leyenda: [{ s: LA('r'), t: 'del eje al reflector' }, { s: GI('θ'), t: 'el giro de la rueda' }],
      controles: [
        { id: 'm', etiqueta: 'r', color: 'c-o', min: 1, max: 2, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 'g', etiqueta: 'θ', color: 'c-h', min: 0, max: 150, paso: 30, inicio: 60, unidad: '°', decimales: 0 },
      ],
      dibujo: v => ({ datos: jRueda(v), estado: {} }),
      lectura: v => { const x = v.m * Math.cos(rad(v.g)), y = v.m * Math.sin(rad(v.g)), ex = q => Math.abs(q * 100 - Math.round(q * 100)) < 1e-9, k = pi12(v.g / 15); return [{ sup: [`${v.m === 1 ? '' : f(v.m)}e`, ['i', GI(k === '0' ? ' · 0' : k)]] }, ` ${ex(x) && ex(y) ? '=' : '≈'} ${!y || ex(y) && Math.abs(y) < 1e-9 ? f(x) : `${Math.abs(x) < 1e-9 ? '' : `${f(x)} + `}${f(y) === '1' ? '' : f(y)}i`}`]; },
      minimo: 3,
      // Se arrastra el reflector: su distancia al eje es r y su giro, θ.
      arrastres: [{ id: 'punto', etiqueta: 'reflector: largo r y giro θ', color: 'c-f', donde: v => enP(jRueda(v), v.m, v.g), mover: (pt, v) => { const u = puntaDe(jRueda(v), pt, v.g); return { m: u.m, g: u.t }; } }],
    },
    predice: {
      pregunta: ['¿Cuánto vale ', { sup: ['e', 'iπ'] }, '?'],
      datos: [DD.pi],
      voz: 'Piensa hasta dónde gira el punto que empezó en 1.',
      opciones: [
        { id: 'c', texto: '−1', correcta: true },
        { id: 'real', texto: 'Cerca de 23,14', error: 'POL-EXP-REAL', siFuera: 'Bien usar 2,72 y 3,14. Pero esa es la potencia sin la i. Con la i, el exponente es un giro y el largo sigue siendo 1.' },
        { id: 'uno', texto: '1', error: 'POL-CUADRANTE', siFuera: 'Bien pensar en un giro que termina en el eje real. Pero al 1 se regresa con una vuelta entera, 2π, y aquí hay media.' },
        { id: 'i', texto: 'i', error: 'POL-CUADRANTE', siFuera: 'Bien pensar en un giro. Pero al i se llega con un cuarto de vuelta, π/2, y aquí hay media.' },
      ],
      dibujo: { datos: expo(1, 0, { z: '1', extra: { segmentos: [], alt: 'La circunferencia de radio 1 y el punto 1, donde empieza el giro' } }), estado: {} },
      revelar: { datos: expo(1, 12, { z: '−1', extra: { arcos: [{ de: 0, a: 180, r: 0.5, color: 'h' }], rotulos: [RPI] } }), estado: {} },
      coincide: 'Coincide: media vuelta lleva el punto del 1 al −1.',
      noCoincide: 'Revisemos el arco: π radianes son media vuelta, y el punto termina en −1.',
    },
    mira: {
      haz: ['Gira π radianes', 'Lee las dos partes'],
      datos: expo(1, 12, { extra: {
        segmentos: [{ de: [0, 0], a: [1, 0], color: 'o', punta: true, desde: 1, hasta: 1 }, { de: [0, 0], a: [-1, 0], color: 'o', punta: true, desde: 2 }],
        arcos: [{ de: 0, a: 180, r: 0.5, color: 'h', desde: 2 }],
        rotulos: [Object.assign({ desde: 2 }, RPI)],
        puntos: [{ x: 1, y: 0, abierto: true, rotulo: '1', lado: 'ne', desde: 1 }, { x: -1, y: 0, color: 'f', rotulo: '−1', lado: 'no', desde: 3 }] } }),
      voz: 'El largo no cambia en ningún momento.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con giro cero, el punto está en 1, a la derecha del origen.', ecuacion: EC('e^{i · 0} = 1') },
        { estado: { corte: 2 }, texto: 'El exponente dice cuánto gira. π radianes son 180°, media vuelta, y el largo sigue siendo 1.', ecuacion: EC('θ = π = 180°') },
        { estado: { corte: 3 }, texto: 'El coseno y el seno dan las dos partes del punto de llegada.', ecuacion: EC('e^{iπ} = cos π + i sen π', 'e^{iπ} = −1 + 0i = −1') },
      ],
    },
    regla: {
      texto: 'La forma exponencial escribe el mismo complejo con su módulo delante y su argumento en el exponente, junto a i. Sirve para usar las propiedades de las potencias: al multiplicar se suman los exponentes, al dividir se restan y al elevar a la n se multiplican por n.',
      ecuacion: EC('r · e^{iθ} = r(cos θ + i sen θ)', 'e^{iα} · e^{iβ} = e^{i(α + β)}', '(r · e^{iθ})ⁿ = rⁿ · e^{inθ}'),
      condicion: 'θ está en radianes, r es el módulo y n es un número entero.',
      voz: 'Delante, el largo; en el exponente, el giro.',
      dibujo: FIG(expo(2, 5 * 2, { v: cuadro(2.4, { numeros: 1 }), z: '−√3 + i', m: '2' })),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: PZ, voz: 'Lee el giro en radianes y ubica el cuadrante.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Laboratorio: figuras propias de las mesas ----------
  // Mesa 1: r con signo. El punto se mueve sobre la recta del rayo θ (r = proyección del dedo), también al otro
  // lado del polo; la punta del rayo gira θ.
  const RAYO = 2.5;
  const polarLibre = val => polar(val.r, val.t, { r: val.r ? 'r' : ' ', p: '', v: cuadro(2.7, { numeros: 1 }), extra: {
    rayos: [{ ang: val.t, largo: RAYO, grosor: 'contorno', discontinua: true, punta: false }, { ang: val.t + 180, largo: RAYO, grosor: 'cuadricula', discontinua: true, punta: false }],
    arcos: [{ de: 0, a: val.t, r: 0.45, color: 'h', rotulo: `${f(val.t)}°` }],
  } });
  // Mesa 2: z = a + bi en los cuatro cuadrantes, con arctan(b/a) a la vista para compararlo con el argumento.
  const cartLibre = val => [val.r * Math.cos(rad(val.t)), val.r * Math.sin(rad(val.t))];
  const argDe = (av, bv) => mod360(deg(Math.atan2(bv, av)));
  // Mesa 3: z y w libres; la flecha violeta es z · w o z/w (largo R y giro T, sin reducir a una vuelta).
  const resultado = val => (val.op === 'mul' ? { R: val.rz * val.rw, T: val.tz + val.tw } : { R: val.rz / val.rw, T: val.tz - val.tw });
  const jCuatro = v => complejo(v.a, v.b, { z: 'z', m: v.a || v.b ? '|z|' : ' ' });
  function operacion(val) {
    const mul = val.op === 'mul', { R, T } = resultado(val), V = cuadro(4.3);
    return {
      ventana: { x: [-4.3, 4.3], y: [-4.3, 4.3] }, numeros: 1, nombres: ['Re', 'Im'],
      circulos: [{ r: 1, discontinua: true }],
      segmentos: [flecha(val.rz, val.tz), flecha(val.rw, val.tw), flecha(R, T, 'f')],
      rotulos: [nombre(val.rz, val.tz, 'z', undefined, V, -1), nombre(val.rw, val.tw, 'w', undefined, V, 1), nombre(R, T, mul ? 'z · w' : 'z/w', 'f', V)],
      arcos: [{ de: 0, a: val.tz, r: 0.5, color: 'h', espiral: 0 }, { de: val.tz, a: T, r: 0.75, color: 'h', espiral: 0 }],
      alt: `z = ${f(val.rz)} cis ${G(val.tz)} y w = ${f(val.rw)} cis ${G(val.tw)}: ${mul ? 'z·w' : 'z/w'} = ${f(R)} cis ${G(mod360(T))}`,
    };
  }

  // Mesa «Un largo y un giro» (Mesa 7, 22 dic 2026; docs/3d.md): r y θ en un radar de barco y en una grúa torre, y las
  // potencias de z como los escalones de una escalera de caracol. Todo sale de nucleo/polares3d.js: la figura, la
  // lectura y los retos usan el mismo número. La escalera llega hasta n = 6 para mostrar vueltas completas con pocos escalones.
  const p3 = val => polares3d().escena(val);
  const cerca3 = (p, q) => Math.abs(p - q) < 1e-9;
  const mesaPolares3d = {
    id: 'polares-3d', titulo: 'Un largo y un giro', pieza: 'trig-polares-3d',
    consigna: ['Elige un lugar y gira la escena. En la escalera, el primer escalón es z y el escalón k es ', { sup: ['z', 'k'] }, '.'],
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'radar', texto: 'Radar' }, { valor: 'grua', texto: 'Grúa' }, { valor: 'escalera', texto: 'Escalera' }], inicio: 'radar' },
      { id: 'th', etiqueta: 'θ', color: 'c-h', min: 0, max: 345, paso: 15, inicio: 60, unidad: '°', decimales: 0 },
      { id: 'r', etiqueta: 'r', color: 'c-o', min: 1, max: 4, paso: 0.5, inicio: 3, decimales: 1 },
      { id: 'm', etiqueta: '|z|', color: 'c-o', opciones: [{ valor: 0.9, texto: '0,9' }, { valor: 1, texto: '1' }, { valor: 1.2, texto: '1,2' }], inicio: 1.2 },
      { id: 'n', etiqueta: 'n', min: 1, max: 6, paso: 1, inicio: 5, decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.01, inicio: 0, decimales: 2, auto: { velocidad: 0.16, modo: 'repite' } },
    ],
    dibujo: val => ({ datos: p3(val).datos, estado: {} }),
    lectura: val => {
      const e = p3(val);
      // El último escalón es zⁿ. La lectura da su largo y su giro ya hechos: la cuenta la descubre el alumno (regla 3).
      if (e.caso === 'escalera') return [{ sup: ['z', String(val.n)] }, ' mide ', { v: 'c-o', t: f(e.r) }, ' y está girado ', { v: 'c-h', t: `${e.th}°` }, '.'];
      const u = e.caso === 'grua' ? 10 : 1;
      return ['(', { v: 'c-o', t: f(e.r * u) }, '; ', { v: 'c-h', t: `${e.th}°` }, ') es ', { v: 'c-i', t: `(${f(e.x * u)}; ${f(e.y * u)})` }, u === 1 ? ' en km' : ' en metros'];
    },
    invitaciones: [
      { texto: 'Ubica el bote del radar con x = 2 km, fuera de la línea 0°.',
        logrado: val => val.caso === 'radar' && cerca3(p3(val).x, 2) && Math.abs(p3(val).y) > 1e-6,
        bien: 'El largo y el giro deciden juntos dónde cae el bote. Prueba otro giro.',
        pista: 'Con r = 4 km, prueba giros hasta que x mida 2 km.' },
      { texto: 'Con la grúa, baja la carga en el segundo cuadrante, a 30 m de la torre.',
        logrado: val => val.caso === 'grua' && val.r === 3 && p3(val).x < -1e-6 && p3(val).y > 1e-6,
        bien: 'La pluma giró entre 90° y 180°: x es negativa e y es positiva.',
        pista: 'r = 3 son 30 m. El giro pasa de 90° sin llegar a 180°.' },
      { texto: 'Guarda dos descargas de la grúa con el mismo r y giros distintos.',
        logrado: (val, gs) => gs.some(p => p.caso === 'grua' && gs.some(q => q.caso === 'grua' && q.r === p.r && q.th !== p.th)),
        bien: 'Las dos están a la misma distancia de la torre: solo cambió el giro.',
        pista: 'Guarda una descarga, cambia solo θ y guarda otra.' },
      { texto: 'Con θ mayor que 0°, deja el último escalón sobre la línea de 0°.',
        logrado: val => val.caso === 'escalera' && val.th > 0 && polares3d().mod360(p3(val).th) === 0,
        bien: 'El último escalón volvió a la línea de 0°: sus giros completaron vueltas exactas.',
        pista: 'Cada escalón gira θ más que el anterior. Cuenta cuántos hacen una vuelta.' },
      { texto: 'Arma una escalera de 4 escalones o más, todos del mismo largo.',
        logrado: val => val.caso === 'escalera' && val.n >= 4 && val.m === 1,
        bien: 'Con |z| = 1, ningún escalón se alarga ni se acorta. Mírala desde arriba.',
        pista: 'Cada escalón mide |z| veces el anterior. ¿Qué número no cambia el largo?' },
    ],
  };

  const laboratorio = [
    mesaPolares3d,
    {
      id: 'radio-negativo', titulo: 'Radio con signo', pieza: 'trig-plano',
      consigna: 'Arrastra el punto a lo largo de la recta, también al otro lado del polo, y gira el rayo con su punta.',
      controles: [
        { id: 'r', etiqueta: 'r', color: 'c-o', min: -2, max: 2, paso: 0.25, inicio: -1.5, decimales: 2 },
        { id: 't', etiqueta: 'θ', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 30, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: polarLibre(val), estado: {} }),
      lectura: val => [`(${f(val.r)}; ${f(val.t)}°) = (${f(-val.r)}; ${f(mod360(val.t + 180))}°)`, SEP, '(', PA('x'), '; ', PA('y'), `) = (${f(cartLibre(val)[0])}; ${f(cartLibre(val)[1])})`],
      arrastres: [
        { id: 'punto', etiqueta: 'punto: r con signo sobre la recta', color: 'c-o',
          donde: val => enP(polarLibre(val), val.r, val.t),
          mover: (pt, val) => { const q = TP().delPx(polarLibre(val), pt); return { r: q.x * Math.cos(rad(val.t)) + q.y * Math.sin(rad(val.t)) }; } },
        { id: 'rayo', etiqueta: 'punta del rayo: gira θ', color: 'c-h',
          donde: val => enP(polarLibre(val), RAYO, val.t),
          mover: (pt, val) => ({ t: TP().anguloDe(polarLibre(val), pt, { cerca: val.t }) }) },
      ],
      invitaciones: [
        { texto: 'Con un r negativo, lleva el punto a (0; 2).',
          logrado: val => { const [x, y] = cartLibre(val); return val.r < 0 && Math.abs(x) < 1e-9 && Math.abs(y - 2) < 1e-9; },
          bien: '(−2; 270°) y (2; 90°) son el mismo punto: dos nombres para un lugar.' },
        { texto: 'Con r negativo, pon el punto en el primer cuadrante.',
          logrado: val => { const [x, y] = cartLibre(val); return val.r < 0 && x > 1e-9 && y > 1e-9; },
          bien: 'El rayo apunta al tercer cuadrante y r negativo camina al revés.' },
        { texto: 'Lleva el punto al polo.',
          logrado: val => val.r === 0,
          bien: 'En el polo, r = 0: gira θ cuanto quieras y el punto no se mueve.' },
        { texto: 'Guarda dos casos con el mismo θ y r de signos opuestos.',
          logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.t === q.t && g.r !== 0 && g.r === -q.r)),
          bien: 'Cambiar el signo de r refleja el punto a través del polo.' },
      ],
    },
    {
      id: 'cuatro-cuadrantes', titulo: 'Argumento en cuatro cuadrantes', pieza: 'trig-plano',
      consigna: 'Lleva la punta de z a cualquier cuadrante. Compara el argumento θ con lo que da arctan(b/a).',
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-i', min: -3, max: 3, paso: 0.5, inicio: -2, decimales: 1 },
        { id: 'b', etiqueta: 'b', color: 'c-i', min: -3, max: 3, paso: 0.5, inicio: -1, decimales: 1 },
      ],
      dibujo: val => ({ datos: jCuatro(val), estado: {} }),
      lectura: val => {
        if (!val.a && !val.b) return ['z = 0: sin argumento'];
        const t = G(argDe(val.a, val.b));
        return [LA('|z|'), ` = ${f(Math.hypot(val.a, val.b))}`, SEP, GI('θ'), ` = ${t}`, SEP, val.a ? `arctan(b/a) = ${G(deg(Math.atan(val.b / val.a)))}` : 'a = 0: sin arctan'];
      },
      arrastres: [{ id: 'punta-z', etiqueta: 'punta de z = a + bi', color: 'c-i',
        donde: val => TP().enPx(jCuatro(val), val.a, val.b),
        mover: (pt, val) => { const q = TP().delPx(jCuatro(val), pt); return { a: q.x, b: q.y }; } }],
      invitaciones: [
        { texto: 'Busca un z donde arctan(b/a) sí dé el argumento.',
          logrado: val => val.a !== 0 && Math.abs(deg(Math.atan(val.b / val.a)) - argDe(val.a, val.b)) < 1e-9,
          bien: 'Solo en el primer cuadrante coinciden. En los otros, el cuadrante corrige.' },
        { texto: 'Haz que el argumento sea justo 135°.',
          logrado: val => (val.a || val.b) && Math.abs(argDe(val.a, val.b) - 135) < 1e-9,
          bien: 'arctan(b/a) diría −45°; en el segundo cuadrante se suman 180°.' },
        { texto: 'Consigue un z de módulo 2,5 que no esté sobre un eje.',
          logrado: val => val.a !== 0 && val.b !== 0 && Math.abs(Math.hypot(val.a, val.b) - 2.5) < 1e-9,
          bien: '1,5 y 2 son un triángulo 3-4-5 a la mitad: |z| = 2,5.' },
        { texto: 'Busca el z de mayor módulo con argumento en el cuarto cuadrante.',
          logrado: val => { const t = argDe(val.a, val.b); return t > 270 && t < 360 && Math.hypot(val.a, val.b) >= Math.hypot(3, 3) - 1e-9; },
          bien: 'Una esquina de la mesa: |z| = 3√2 y θ = 315°.' },
        { texto: 'Guarda dos z con el mismo arctan(b/a) y argumentos distintos.',
          logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.a !== 0 && q.a !== 0
            && Math.abs(Math.atan(g.b / g.a) - Math.atan(q.b / q.a)) < 1e-12 && Math.abs(argDe(g.a, g.b) - argDe(q.a, q.b)) > 1e-9)),
          bien: 'z y −z dan el mismo arctan(b/a): solo el cuadrante los separa.' },
      ],
    },
    {
      id: 'producto-cociente', titulo: 'Dos flechas: multiplicar o dividir', pieza: 'trig-plano',
      consigna: 'Arrastra las puntas de z y de w. Elige multiplicar o dividir, y mira cómo gira y se estira la flecha violeta.',
      controles: [
        { id: 'op', etiqueta: 'Operación', opciones: [{ valor: 'mul', texto: 'z·w' }, { valor: 'div', texto: 'z/w' }] },
        { id: 'rz', etiqueta: '|z|', color: 'c-o', min: 0.5, max: 2, paso: 0.25, inicio: 2, decimales: 2 },
        { id: 'tz', etiqueta: 'arg z', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 30, unidad: '°', decimales: 0 },
        { id: 'rw', etiqueta: '|w|', color: 'c-o', min: 0.5, max: 2, paso: 0.25, inicio: 1.5, decimales: 2 },
        { id: 'tw', etiqueta: 'arg w', color: 'c-h', min: 0, max: 360, paso: 15, inicio: 75, unidad: '°', decimales: 0 },
      ],
      dibujo: val => ({ datos: operacion(val), estado: {} }),
      lectura: val => {
        const mul = val.op === 'mul', { R, T } = resultado(val);
        return [mul ? 'z·w = ' : 'z/w = ', cis(f(R), T), SEP, `giro ${mul ? `${f(val.tz)}° + ${f(val.tw)}°` : `${f(val.tz)}° − ${f(val.tw)}°`}`];
      },
      arrastres: [
        { id: 'punta-z', etiqueta: 'punta de z: largo y giro', color: 'c-h',
          donde: val => enP(operacion(val), val.rz, val.tz),
          mover: (pt, val) => { const u = puntaDe(operacion(val), pt, val.tz); return { rz: u.m, tz: u.t }; } },
        { id: 'punta-w', etiqueta: 'punta de w: largo y giro', color: 'c-h',
          donde: val => enP(operacion(val), val.rw, val.tw),
          mover: (pt, val) => { const u = puntaDe(operacion(val), pt, val.tw); return { rw: u.m, tw: u.t }; } },
      ],
      invitaciones: [
        { texto: 'Consigue que z·w caiga sobre el eje real positivo.',
          logrado: val => val.op === 'mul' && Math.abs(mod360(resultado(val).T)) < 1e-9,
          bien: 'Los giros suman una vuelta exacta, o cero: el producto queda sin giro.' },
        { texto: 'Haz que z·w apunte justo al revés que z.',
          logrado: val => val.op === 'mul' && Math.abs(mod360(resultado(val).T - val.tz) - 180) < 1e-9,
          bien: 'w gira 180°: multiplicar por un número negativo da media vuelta.' },
        { texto: 'Con dividir, logra que z/w mida exactamente 1.',
          logrado: val => val.op === 'div' && Math.abs(resultado(val).R - 1) < 1e-9,
          bien: 'Mismo largo arriba y abajo: dividir solo dejó el giro.' },
        { texto: 'Busca la flecha violeta más larga posible.',
          logrado: val => resultado(val).R >= resultado({ op: 'mul', rz: 2, rw: 2, tz: 0, tw: 0 }).R - 1e-9,
          bien: '2 · 2 o 2 / 0,5: los dos dan 4. Los largos se multiplican o se dividen.' },
        { texto: 'Guarda un producto y un cociente con los mismos z y w.',
          logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.op !== q.op && g.rz === q.rz && g.tz === q.tz && g.rw === q.rw && g.tw === q.tw)),
          bien: 'Uno suma el giro de w y el otro lo resta: quedan simétricos respecto a z.' },
      ],
    },
  ];

  // ---------- Glosario ----------
  const GLOSARIO = [
    { termino: 'coordenadas polares', formas: ['coordenadas polares', 'coordenada polar', 'polares'], def: 'Par (r; θ) que ubica un punto por su distancia al polo y su giro desde el eje polar.', simple: 'Decir dónde está algo con cuánto girar y cuánto avanzar.', ver: ['polo', 'eje polar'],
      ejemplos: ['(2; 90°) es el punto (0; 2) del plano.', 'Una grúa que gira 40° y saca su carro a 25 m lo deja en (25; 40°).', '(3; 10°) y (3; 370°) son el mismo punto.'] },
    { termino: 'polo', formas: ['polo'], def: 'Punto fijo desde el que se mide la distancia r en coordenadas polares; coincide con el origen.', simple: 'El centro alrededor del cual se gira.', ver: ['coordenadas polares'],
      ejemplos: ['En una grúa torre, el polo está en la torre.', 'En el polo, la distancia es 0 con cualquier giro.', 'El punto (5; 80°) está a 5 del polo.'] },
    { termino: 'eje polar', formas: ['eje polar'], def: 'Rayo que sale del polo hacia la derecha y desde el que se mide el giro θ.', simple: 'La línea donde el giro vale cero.', ver: ['polo'],
      ejemplos: ['Coincide con el lado positivo del eje x.', 'El punto (4; 0°) está sobre el eje polar.', 'En el reloj, sería la dirección de las 3.'] },
    { termino: 'número complejo', simbolo: 'z', formas: ['número complejo', 'números complejos', 'complejo', 'complejos'], def: 'Número de la forma a + bi, con a y b reales; se dibuja como el punto (a; b).', simple: 'Un número con dos partes, que ocupa un lugar en el plano.', ver: ['unidad imaginaria', 'módulo', 'argumento'],
      ejemplos: ['z = 3 + 4i es el punto (3; 4).', 'El 5 también es complejo: 5 + 0i.', '−2i es el punto (0; −2).'] },
    { termino: 'unidad imaginaria', simbolo: 'i', formas: ['unidad imaginaria'], def: 'Número i cuyo cuadrado es −1.', simple: 'El número que está a 1 del origen, hacia arriba.', ver: ['número complejo'],
      ejemplos: ['i² = −1.', 'i mide 1 y tiene argumento 90°.', '3 · i = 3i es el punto (0; 3).'] },
    { termino: 'módulo', simbolo: '|z|', formas: ['módulo', 'módulos'], def: 'Distancia de un complejo al origen del plano; nunca es negativa.', simple: 'El largo de la flecha de un complejo.', ver: ['argumento'],
      ejemplos: ['|3 + 4i| = √(9 + 16) = 5.', '|−6| = 6.', 'El módulo de 2 cis 70° es 2.'] },
    { termino: 'argumento', simbolo: 'θ', formas: ['argumento', 'argumentos'], def: 'Ángulo que gira la flecha de un complejo desde el eje real positivo.', simple: 'Hacia dónde apunta la flecha de un complejo.', ver: ['módulo'],
      ejemplos: ['El de 3i es 90°.', 'El de −5 es 180°.', 'El de 2 cis 70° es 70°.'] },
    { termino: 'cis', formas: ['cis'], def: 'Abreviatura de cos θ + i sen θ, el complejo de módulo 1 y argumento θ.', simple: 'Una manera corta de escribir un giro.', ver: ['forma trigonométrica'],
      ejemplos: ['cis 0° = 1.', 'cis 90° = i.', '2 cis 90° = 2i.'] },
    { termino: 'forma trigonométrica', formas: ['forma trigonométrica', 'forma polar'], def: 'Escritura r cis θ de un complejo, con su módulo r y su argumento θ.', simple: 'El complejo escrito con su largo y su giro.', ver: ['cis', 'forma exponencial'],
      ejemplos: ['3i = 3 cis 90°.', '2 + 2i = 2√2 cis 45°.', '−7 = 7 cis 180°.'] },
    { termino: 'escala', formas: ['escala', 'escalas'], def: 'Número por el que se multiplican todos los largos de una figura.', simple: 'Cuántas veces crece o se achica un dibujo.', ver: ['módulo'],
      ejemplos: ['Con escala 2, un lado de 3 cm pasa a 6 cm.', 'Con escala 0,5, una foto queda a la mitad de ancho.', 'Con escala 1, el tamaño no cambia.'] },
    { termino: 'fórmula de De Moivre', formas: ['fórmula de De Moivre', 'De Moivre'], def: 'Regla para elevar un complejo: (r cis θ)ⁿ = rⁿ cis nθ.', simple: 'El largo se eleva y el giro se multiplica.', ver: ['forma trigonométrica'],
      ejemplos: ['(3 cis 10°)² = 9 cis 20°.', '(cis 15°)⁶ = cis 90° = i.', '(2 cis 60°)³ = 8 cis 180° = −8.'] },
    { termino: 'exponente', simbolo: 'n', formas: ['exponente', 'exponentes'], def: 'Número que dice cuántas veces aparece la base como factor en una potencia.', simple: 'Cuántas veces se repite la multiplicación.', ver: ['fórmula de De Moivre'],
      ejemplos: ['En 2⁵, el exponente es 5: 2 · 2 · 2 · 2 · 2 = 32.', 'En z³, el exponente es 3: z · z · z.', 'Con exponente −1, z⁻¹ = 1 ÷ z.'] },
    { termino: 'número e', simbolo: 'e', formas: ['número e'], def: 'Número cercano a 2,72 que sirve de base en la forma exponencial.', simple: 'Un número fijo, como π, que se usa como base de potencias.', ver: ['forma exponencial'],
      ejemplos: ['Con exponente 1, la potencia vale 2,72, redondeada.', 'Con exponente 0, la potencia vale 1.', 'Con exponente iπ/2, la potencia vale i: es un giro de 90°.'] },
    { termino: 'forma exponencial', formas: ['forma exponencial'], def: 'Escritura de un complejo con su módulo delante y su argumento en el exponente de e, junto a i.', simple: 'El largo delante y el giro en el exponente.', ver: ['forma trigonométrica', 'número e'],
      ejemplos: ['2 cis 90° se escribe con 2 delante y exponente iπ/2.', '5 cis 60° se escribe con 5 delante y exponente iπ/3.', 'Con exponente i · 0, el número es solo su módulo.'] },
  ];
  // Qué es cada letra de los «Datos» y de las reglas (validador: letras-datos).
  const LETRAS = { r: 'la distancia al polo o el módulo', θ: 'el giro o argumento', α: 'el ángulo de referencia', β: 'el argumento del segundo complejo', x: 'la coordenada horizontal', y: 'la coordenada vertical', a: 'la parte real', b: 'la parte imaginaria', z: 'un complejo', w: 'otro complejo', i: 'la unidad imaginaria', n: 'el exponente', e: 'el número 2,72, base de la potencia', s: 'el módulo del segundo complejo', k: 'cuántas veces, o el radio en un dato', h: 'la x del centro' };
  const HISTORIA = {
    texto: 'En el siglo XVIII, Abraham de Moivre encontró una relación entre las potencias de un número complejo y los múltiplos de un ángulo. Con ella, multiplicar se pudo ver como girar y estirar. La idea no nació sola: los complejos y sus notaciones siguieron cambiando con el trabajo de varios autores.',
    pregunta: '¿Qué tiene que ver multiplicar con girar?',
    fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Abraham de Moivre», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/De_Moivre/' },
  };

  const IDEAS = [polares, argumento, multiplicar, demoivre, exponencial];
  // Pasos con un signo entre dos números, y espacios duros para que una cuenta no se parta al final de la línea.
  const JUNTO = / ([=+−·±≈:]) /g, DURO = '\u00a0', FUERA = new Set(['ecuacion', 'alt', 'dibujo', 'figura', 'revelar', 'pieza', 'id', '_v']);
  function junta(o) {
    if (typeof o === 'string') return o.replace(JUNTO, `${DURO}$1${DURO}`).replace(JUNTO, `${DURO}$1${DURO}`).replace(/(\d) (%|m|km|cm|mm)(?![A-Za-zÀ-ÿ])/g, `$1${DURO}$2`).replace(/\b(sen|cos|tan) (?=[\dθα])/g, `$1${DURO}`).replace(/ ?\bcis (?=[\dθn(])/g, m => m.replace(/ /g, DURO))
      .replace(/\(([^() ;]{1,7}); (?=[^() ;]{1,7}\))/g, `($1;${DURO}`);   // la cifra con su unidad y las dos coordenadas de un punto
    if (Array.isArray(o)) return o.map(junta);
    if (!o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) if (!FUERA.has(k) && typeof o[k] !== 'function') o[k] = junta(o[k]);
    return o;
  }
  const normal = t => plano(t).replace(/\s+/g, ' ').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j), t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }

  for (const idea of IDEAS) {
    junta(idea);
    for (const m of ['ahoraTu', 'resuelve']) { const g = idea[m].generar; idea[m].generar = s => junta(g(s)); }
  }

  return {
    unidad: 'trigonometria.coordenadas-polares-y-complejos',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-polares.js', '/nucleo/polares3d.js', '/nucleo/kit/piezas/trig-polares-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-traza.js', '/contenido/escenas/trigonometria/coordenadas-polares-y-complejos.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: un largo y un giro en 3D; r negativo; los cuatro cuadrantes con arctan(b/a) al lado; z y w libres, con
    // producto o cociente. Mismos ids, controles y retos que antes; cambiaron los colores.
    laboratorio,
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'polares-3d': ['polar-punto', 'de-moivre'],
      'radio-negativo': ['polar-punto'],
      'cuatro-cuadrantes': ['argumento'],
      'producto-cociente': ['multiplicar'],
    },
    ideas: IDEAS,
  };
});
