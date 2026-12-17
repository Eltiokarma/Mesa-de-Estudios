/*
 * Equilibrio en un recipiente, para la mesa 3D «El recipiente que no se queda quieto» (Mesa 5, 17 dic 2026, docs/3d.md).
 * Convierte los valores de la mesa (reacción, cambio y tiempo) en lo que dibuja la pieza quim-equilibrio-3d y en lo que
 * leen su lectura y sus retos: la figura, la lectura y los retos usan el mismo número (regla 1). Sin DOM: funciona en el
 * navegador (window.Equilibrio3D, con plantillas/equilibrio-quimico/motor.js ya cargado por `requiere`) y en Node.
 *
 *   instante({ r, c, t })   lo que hay en el recipiente en el instante t (liviano: lo usan los retos en toda la grilla).
 *     r: 'no2' (N₂O₄ ⇌ 2 NO₂), 'nh3' (N₂ + 3 H₂ ⇌ 2 NH₃) o 'hi' (H₂ + I₂ ⇌ 2 HI).
 *     c: el cambio que ocurre en t = TC: 'nada', 'agrega' (más del primer reactivo), 'quita' (la mitad del producto),
 *        'comprime' (el volumen a la mitad), 'calienta' (30 °C más) o 'cataliza' (catalizador desde el inicio, sin cambio
 *        en TC: la misma reacción sin él queda como curva de comparación).
 *     Devuelve { conc, moles, V, T, K, Q, sentido, fase, antes, ... }: sentido es el del motor de la plantilla
 *     ('directa', 'inversa' o 'equilibrio'); fase: 'equilibrio' si Q está a menos del 3 % de K.
 *   escena({ r, c, t })     lo de instante más los datos de la pieza (moléculas, curvas, medidor de Q y Kc, rótulos).
 *
 * El modelo (cámara lenta, docs/3d.md §6): las dos reacciones ocurren todo el tiempo, con la ley de acción de masas
 * (directa = kd·Π[reactivos]^ν, inversa = ki·Π[productos]^ν) y kd/ki = Kc, de modo que la mezcla llega al equilibrio que
 * da el motor de la plantilla (equilibrio, perturbar, vantHoff y cociente de plantillas/equilibrio-quimico/motor.js; las
 * pruebas lo comprueban). Las rapideces son un modelo para mirar, no las reales: las reacciones reales son mucho más rápidas.
 * Se integra el avance ξ con Runge-Kutta de orden 4 (paso de 10 ms).
 *
 * Las moléculas: cada una es una porción de UNIDAD mol (0,1 mol; 0,05 en el HI). Las veces que ocurre la directa son
 * F(t) = ∫ rapidez directa · V dt / UNIDAD, y las de la inversa, B(t); cada vez que F o B pasan un entero, una porción
 * reacciona de verdad en el dibujo (se apaga lo que se gasta y nace, con un destello, lo que se forma). Así, en el
 * equilibrio se siguen viendo cambios en los dos sentidos, en pares, y las cantidades no se mueven. Los átomos se
 * conservan: cada vez se gastan y se forman porciones enteras según los coeficientes. Las posiciones son determinísticas
 * (un recorrido con rebotes, con semilla por molécula), y la rapidez de las moléculas crece con √T.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const MQ = nodo ? require('../plantillas/equilibrio-quimico/motor.js') : root.MotorEquilibrio;
  const api = fabrica(MQ);
  if (nodo) module.exports = api;
  else root.Equilibrio3D = api;
})(typeof self !== 'undefined' ? self : this, function (MQ) {
  'use strict';
  const TC = 10, TFIN = 24, DT = 0.01, MUESTRA = 0.1;   // el cambio a los 10 s; la película dura 24 s; la gráfica cada 0,1 s
  const SUBE = 30;                                       // cuánto sube la temperatura al calentar, en K (= °C)
  const CATAL = 3;                                       // el catalizador multiplica las dos rapideces por 3
  const VEL = 0.42;                                      // rapidez de las moléculas (fracción del recipiente por s) a T0
  const NACE = 0.35, MUERE = 0.3, ENTRA = 0.6;           // destello al nacer, apagado al gastarse y llegada por la llave (s)

  // ---------- Reacciones ----------
  // K0 a T0 (valores de libro); dH en J/mol; n0 en mol; V0 en L. kd: constante de la directa (cámara lenta), elegida
  // para que la mezcla llegue al equilibrio en unos 7 s y en el equilibrio ocurra de 0,5 a 2 veces por segundo cada
  // sentido. agrega: cuánto del primer reactivo entra; graf: qué curvas lleva la gráfica (un reactivo y el producto).
  // tinte: la sustancia con color (el NO₂ es pardo y el I₂ violeta; en la escena, un gris: el color de la unidad).
  const REACCIONES = {
    no2: { ec: 'N2O4(g) = 2 NO2(g)', texto: 'N₂O₄ ⇌ 2 NO₂', K0: 0.36, T0: 373, dH: 57000, V0: 1, n0: { N2O4: 1, NO2: 0 },
      kd: 0.12, unidad: 0.1, agrega: 0.5, graf: ['N2O4', 'NO2'], tinte: { sp: 'NO2', max: 1.2 }, nombre: 'tetróxido de dinitrógeno y dióxido de nitrógeno' },
    nh3: { ec: 'N2(g) + 3 H2(g) = 2 NH3(g)', texto: 'N₂ + 3 H₂ ⇌ 2 NH₃', K0: 0.5, T0: 673, dH: -92000, V0: 1, n0: { N2: 0.6, H2: 1.8, NH3: 0 },
      kd: 0.11, unidad: 0.1, agrega: 0.3, graf: ['N2', 'NH3'], nombre: 'síntesis del amoniaco' },
    hi: { ec: 'H2(g) + I2(g) = 2 HI(g)', texto: 'H₂ + I₂ ⇌ 2 HI', K0: 54, T0: 698, dH: -9500, V0: 1, n0: { H2: 0.5, I2: 0.5, HI: 0 },
      kd: 2.4, unidad: 0.05, agrega: 0.25, graf: ['H2', 'HI'], tinte: { sp: 'I2', max: 0.6 }, nombre: 'yoduro de hidrógeno' },
  };
  const CAMBIOS = [
    { valor: 'nada', texto: 'Solo esperar' },
    { valor: 'agrega', texto: 'Agregar reactivo' },
    { valor: 'quita', texto: 'Quitar producto' },
    { valor: 'comprime', texto: 'Volumen a la mitad' },
    { valor: 'calienta', texto: 'Calentar 30 °C' },
    { valor: 'cataliza', texto: 'Con catalizador' },
  ];
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  // Átomos de cada molécula en su marco propio (u de la escena) y radios: un modelo, no a escala.
  const FORMAS0 = {
    N2O4: [['N', [-0.17, 0, 0]], ['N', [0.17, 0, 0]], ['O', [-0.36, 0.21, 0]], ['O', [-0.36, -0.21, 0]], ['O', [0.36, 0.21, 0]], ['O', [0.36, -0.21, 0]]],
    NO2: [['N', [0, 0.06, 0]], ['O', [-0.24, -0.1, 0]], ['O', [0.24, -0.1, 0]]],
    N2: [['N', [-0.13, 0, 0]], ['N', [0.13, 0, 0]]],
    H2: [['H', [-0.08, 0, 0]], ['H', [0.08, 0, 0]]],
    NH3: [['N', [0, 0.05, 0]], ['H', [0.2, -0.08, 0]], ['H', [-0.1, -0.08, 0.17]], ['H', [-0.1, -0.08, -0.17]]],
    I2: [['I', [-0.22, 0, 0]], ['I', [0.22, 0, 0]]],
    HI: [['I', [0.06, 0, 0]], ['H', [-0.26, 0, 0]]],
  };
  // A 0,8 de su tamaño de dibujo: así caben 15 moléculas de N₂O₄ en el recipiente sin amontonarse.
  const ESC = 0.8;
  const FORMAS = Object.fromEntries(Object.entries(FORMAS0).map(([f, as]) => [f, as.map(([e, q]) => [e, q.map(x => Math.round(x * ESC * 1000) / 1000)])]));
  const RADIOS = { N: 0.14, O: 0.13, H: 0.09, I: 0.2 };
  const NOMBRES = { N2O4: 'tetróxido de dinitrógeno (sin color)', NO2: 'dióxido de nitrógeno (pardo)', N2: 'nitrógeno', H2: 'hidrógeno',
    NH3: 'amoniaco', I2: 'yodo (violeta)', HI: 'yoduro de hidrógeno' };

  const receta = id => {
    const R = REACCIONES[id];
    if (!R) throw new Error(`equilibrio3d: reacción desconocida «${id}»`);
    if (!R._esp) {
      const e = MQ.leer(R.ec);
      R._esp = [...e.reactivos.map(x => ({ sp: x.sp, nu: -x.coef })), ...e.productos.map(x => ({ sp: x.sp, nu: x.coef }))];
      R._reac = R._esp.filter(x => x.nu < 0); R._prod = R._esp.filter(x => x.nu > 0);
      R._dn = MQ.deltaN(R.ec);
    }
    return R;
  };
  const cambioOk = c => { if (!CAMBIOS.some(x => x.valor === c)) throw new Error(`equilibrio3d: cambio desconocido «${c}»`); return c; };
  const KaT = (R, T) => (T === R.T0 ? R.K0 : MQ.vantHoff(R.K0, R.T0, R.dH, T));
  const concDe = (R, n, V) => Object.fromEntries(R._esp.map(x => [x.sp, n[x.sp] / V]));
  const molesCon = (R, n0, xi) => Object.fromEntries(R._esp.map(x => [x.sp, Math.max(0, n0[x.sp] + x.nu * xi)]));
  const rapideces = (R, n, V, kd, K) => {
    let d = kd, i = kd / K;
    for (const x of R._reac) d *= Math.pow(Math.max(0, n[x.sp]) / V, -x.nu);
    for (const x of R._prod) i *= Math.pow(Math.max(0, n[x.sp]) / V, x.nu);
    return { d, i };
  };

  // Condiciones de cada tramo: antes de TC y después. El cambio de cantidades se aplica a los moles en TC.
  function tramos(R, c, cat) {
    const f = cat ? CATAL : 1;
    const a = { V: R.V0, T: R.T0, K: R.K0, kd: R.kd * f };
    const b = Object.assign({}, a);
    if (c === 'comprime') b.V = R.V0 / 2;
    // Al calentar, las dos reacciones van más rápido (en este modelo, el doble) y K cambia con van 't Hoff.
    if (c === 'calienta') { b.T = R.T0 + SUBE; b.K = KaT(R, b.T); b.kd *= 2; }
    return [a, b];
  }

  // ---------- La película: una vez por reacción y cambio ----------
  const memo = {};
  function pelicula(r, c) {
    const k = `${r}|${c}`;
    if (memo[k]) return memo[k];
    const R = receta(r); cambioOk(c);
    const [A, B] = tramos(R, c, c === 'cataliza');
    const u = R.unidad, prim = R._reac[0].sp, prod = R._prod[0].sp;
    // Porciones (moléculas) de cada sustancia al inicio, y los eventos del dibujo: 'd' (directa), 'i' (inversa),
    // 'entra' y 'sale' (en TC).
    const cuenta0 = Object.fromEntries(R._esp.map(x => [x.sp, Math.round(R.n0[x.sp] / u)]));
    const eventos = [];
    const serie = { t: [], conc: [], Q: [], K: [] };
    let n0 = Object.assign({}, R.n0), xi = 0, F = 0, Bc = 0;
    let C = A, t = 0, cambiado = false, nAntes = null;
    const dxi = (x, cond) => { const n = molesCon(R, n0, x), r2 = rapideces(R, n, cond.V, cond.kd, cond.K); return { v: cond.V * (r2.d - r2.i), r: r2 }; };
    const grabar = () => {
      const n = molesCon(R, n0, xi), cc = concDe(R, n, C.V);
      serie.t.push(Math.round(t * 1000) / 1000); serie.conc.push(cc); serie.Q.push(MQ.cociente(R.ec, cc)); serie.K.push(C.K);
    };
    const pasos = Math.round(TFIN / DT), cada = Math.round(MUESTRA / DT), pasoC = Math.round(TC / DT);
    grabar();
    for (let s = 1; s <= pasos; s++) {
      if (s - 1 === pasoC && !cambiado) {
        // El cambio, de golpe, en TC (se graba la muestra de TC antes y después: la gráfica salta ahí).
        cambiado = true;
        nAntes = molesCon(R, n0, xi);
        const n = Object.assign({}, nAntes);
        if (c === 'agrega') {
          const m = Math.round(R.agrega / u);
          n[prim] += m * u; eventos.push({ t: TC, tipo: 'entra', sp: prim, n: m });
        }
        if (c === 'quita') {
          const m = Math.floor(Math.round(n[prod] / u) / 2);
          n[prod] = Math.max(0, n[prod] - m * u); eventos.push({ t: TC, tipo: 'sale', sp: prod, n: m });
        }
        n0 = n; xi = 0; C = B;
      }
      // Runge-Kutta 4 del avance; F y B integran las veces de cada sentido (en porciones).
      const k1 = dxi(xi, C), k2 = dxi(xi + DT / 2 * k1.v, C), k3 = dxi(xi + DT / 2 * k2.v, C), k4 = dxi(xi + DT * k3.v, C);
      xi += DT / 6 * (k1.v + 2 * k2.v + 2 * k3.v + k4.v);
      const rd = (k1.r.d + 2 * k2.r.d + 2 * k3.r.d + k4.r.d) / 6, ri = (k1.r.i + 2 * k2.r.i + 2 * k3.r.i + k4.r.i) / 6;
      const F1 = F + rd * C.V * DT / u, B1 = Bc + ri * C.V * DT / u;
      // Cada entero que pasan F o B es una vez que la reacción ocurre en el dibujo, si hay con qué.
      for (let j = Math.floor(F) + 1; j <= Math.floor(F1); j++) eventos.push({ t: t + DT * (j - F) / (F1 - F), tipo: 'd' });
      for (let j = Math.floor(Bc) + 1; j <= Math.floor(B1); j++) eventos.push({ t: t + DT * (j - Bc) / (B1 - Bc), tipo: 'i' });
      F = F1; Bc = B1; t = s * DT;
      if (s % cada === 0) grabar();
    }
    eventos.sort((a, b) => a.t - b.t);
    const P = { r, c, R, A, B, serie, eventos, cuenta0, nAntes, prim, prod };
    // Con catalizador: la misma reacción sin él, para la curva de comparación.
    if (c === 'cataliza') P.sin = pelicula(r, 'nada').serie;
    // Escala de la gráfica: la mayor concentración de las curvas en toda la película.
    P.cmax = Math.max(...serie.conc.flatMap(cc => R.graf.map(sp => cc[sp])));
    memo[k] = P;
    return P;
  }

  const indice = t => Math.max(0, Math.min(Math.round(TFIN / MUESTRA), Math.round(t / MUESTRA)));
  // El valor de la serie en t (muestras cada 0,1 s; t viene de un control de paso 0,1). En TC exacto cuenta lo de después
  // del cambio, para que pausar en TC muestre el salto.
  function instante(v) {
    const r = v.r, c = v.c, t = Math.max(0, Math.min(TFIN, +v.t || 0));
    const P = pelicula(r, c), R = P.R, i = indice(t), despues = t >= TC - 1e-9;
    let conc = P.serie.conc[i], Q = P.serie.Q[i];
    const cond = despues ? P.B : P.A;
    if (despues && i === indice(TC)) {
      // La muestra de TC se grabó antes del cambio: la de después se arma con los moles nuevos.
      const n = Object.assign({}, P.nAntes);
      for (const e of P.eventos) if (e.tipo === 'entra') n[e.sp] += e.n * R.unidad;
      for (const e of P.eventos) if (e.tipo === 'sale') n[e.sp] = Math.max(0, n[e.sp] - e.n * R.unidad);
      conc = concDe(R, n, cond.V); Q = MQ.cociente(R.ec, conc);
    }
    const K = cond.K, moles = Object.fromEntries(Object.entries(conc).map(([k, x]) => [k, x * cond.V]));
    const sen = MQ.sentido(Q, K), lejos = Q === 0 ? Infinity : Math.abs(Math.log(Q / K));
    const fase = lejos < 0.03 ? 'equilibrio' : sen;
    const antes = P.serie.conc[indice(TC) - 1];
    return { r, c, t, conc, moles, V: cond.V, T: cond.T, K, Q, sentido: sen, fase, lejos, antes, Kantes: P.A.K, despues,
      reaccion: R, prim: P.prim, prod: P.prod };
  }

  // ---------- Las moléculas en el instante t ----------
  // Azar con semilla (para posiciones y direcciones): el mismo número da siempre lo mismo.
  // (mulberry32 de un paso: números vecinos dan valores sin relación; con una mezcla lineal salían en fila).
  const hash = n => {
    let t = (Math.imul(n, 0x9E3779B1) + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const dir = id => {
    const a = hash(id * 7 + 1) * 2 * Math.PI, z = hash(id * 7 + 2) * 2 - 1, q = Math.sqrt(1 - z * z);
    return [Math.cos(a) * q, z, Math.sin(a) * q];
  };
  // Triángulo: lleva cualquier número al intervalo [−1, 1] rebotando en los bordes.
  const doblar = x => { const m = ((x + 1) % 4 + 4) % 4; return m <= 2 ? m - 1 : 3 - m; };
  // Recorrido de las moléculas hasta t (rapidez ∝ √T: más rápido después de calentar).
  const recorrido = (P, t) => {
    const f = Math.sqrt(P.B.T / P.A.T);
    return t <= TC ? VEL * t : VEL * (TC + f * (t - TC));
  };
  const lugar = (P, m, t) => {
    const s = recorrido(P, t) - recorrido(P, m.tb), d = m.dir;
    return [doblar(m.p0[0] + d[0] * s), doblar(m.p0[1] + d[1] * s), doblar(m.p0[2] + d[2] * s)];
  };
  // Repite los eventos hasta t: quién vive, quién se gasta y quién nace. Elige con semilla qué moléculas reaccionan.
  function moleculas(P, t) {
    const R = P.R, lista = [];
    let id = 0;
    const nueva = (sp, p0, tb, como) => { const m = { id: id++, sp, p0, dir: dir(id * 13 + 5), tb, td: Infinity, como }; lista.push(m); return m; };
    for (const x of R._esp) for (let k = 0; k < P.cuenta0[x.sp]; k++) nueva(x.sp, [hash(id * 3 + 11) * 1.8 - 0.9, hash(id * 3 + 12) * 1.8 - 0.9, hash(id * 3 + 13) * 1.8 - 0.9], 0, 'inicio');
    const vivas = (sp, te) => lista.filter(m => m.sp === sp && m.tb <= te && m.td === Infinity);
    let ev = 0, hechas = { d: 0, i: 0 };
    for (const e of P.eventos) {
      if (e.t > t) break;
      ev++;
      if (e.tipo === 'entra') { for (let k = 0; k < e.n; k++) nueva(e.sp, [hash(ev * 31 + k) * 1.2 - 0.6, 1, hash(ev * 37 + k) * 1.2 - 0.6], e.t, 'entra'); continue; }
      if (e.tipo === 'sale') {
        const vs = vivas(e.sp, e.t);
        for (let k = 0; k < e.n && vs.length; k++) { const m = vs.splice(Math.floor(hash(ev * 41 + k) * vs.length), 1)[0]; m.td = e.t; m.sale = true; }
        continue;
      }
      const gasta = e.tipo === 'd' ? R._reac : R._prod, forma = e.tipo === 'd' ? R._prod : R._reac;
      // ¿Hay con qué? Si falta una molécula entera (la cuenta continua y la de porciones difieren en menos de una vez), no ocurre.
      if (gasta.some(x => vivas(x.sp, e.t).length < Math.abs(x.nu))) continue;
      let donde = null;
      for (const x of gasta) {
        const vs = vivas(x.sp, e.t);
        for (let k = 0; k < Math.abs(x.nu); k++) {
          const m = vs.splice(Math.floor(hash(ev * 53 + k * 7 + x.sp.length) * vs.length), 1)[0];
          m.td = e.t; if (!donde) donde = lugar(P, m, e.t);
        }
      }
      for (const x of forma) for (let k = 0; k < Math.abs(x.nu); k++) {
        const p = donde.map((z, j) => Math.max(-0.95, Math.min(0.95, z + (hash(ev * 59 + k * 3 + j) - 0.5) * 0.3)));
        nueva(x.sp, p, e.t, e.tipo);
      }
      hechas[e.tipo]++;
    }
    return { lista, hechas };
  }

  // El recipiente: un cilindro de radio RADIO y alto ALTO (V0); comprimido, el émbolo baja hasta la mitad en BAJA s.
  const RADIO = 1.05, ALTO = 2.5, BAJA = 0.6, PISO = 0;
  const suave = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const altoEn = (P, t) => (P.c !== 'comprime' || t < TC ? ALTO : ALTO * (1 - 0.5 * suave((t - TC) / BAJA)));
  // Del cubo [−1, 1]³ al cilindro (x, z al disco; y entre el piso y el émbolo), con margen para que nada atraviese el vidrio.
  const alCilindro = (p, alto) => {
    const r = RADIO - 0.24, x = p[0] * Math.sqrt(1 - p[2] * p[2] / 2), z = p[2] * Math.sqrt(1 - p[0] * p[0] / 2);
    return [x * r, PISO + 0.3 + (p[1] + 1) / 2 * (alto - 0.6), z * r];
  };

  const cifras = x => {
    if (!Number.isFinite(x)) return '∞';
    if (x === 0) return '0';
    const d = x >= 10 ? 0 : x >= 1 ? 1 : x >= 0.1 ? 2 : 3;
    return (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  };
  const lado = (R, ps) => ps.map(x => bonita(x.sp)).join(' y ');

  function escena(v) {
    const I = instante(v), P = pelicula(v.r, v.c), R = P.R, t = I.t;
    const { lista, hechas } = moleculas(P, t), alto = altoEn(P, t);
    const mol = [];
    for (const m of lista) {
      if (m.tb > t || t >= m.td + MUERE) continue;
      let escala = 1, destello = 0, p = lugar(P, m, t);
      if (m.como === 'd' || m.como === 'i') { const a = (t - m.tb) / NACE; if (a < 1) { escala = 0.45 + 0.55 * suave(a); destello = 1 - a; } }
      if (m.como === 'entra') { const a = (t - m.tb) / ENTRA; if (a < 1) { escala = suave(a * 1.4); destello = 1 - a; } }
      let gasta = 0;
      if (t >= m.td) { gasta = (t - m.td) / MUERE; escala *= 1 - gasta; if (m.sale) p = [p[0], Math.min(1.3, p[1] + gasta * 0.8), p[2]]; }
      const g = recorrido(P, t) * 2.2 + m.id;
      mol.push({ id: m.id, f: m.sp, pos: alCilindro(p, alto), giro: [g * 0.7, g * 1.1, g * 0.4], escala, destello, gasta: gasta > 0 });
    }
    const conteo = Object.fromEntries(R._esp.map(x => [x.sp, mol.filter(m => m.f === x.sp && !m.gasta).length]));
    // Un rótulo por sustancia de la gráfica, sobre una de sus moléculas (la de menor número que no se está gastando):
    // cuántas moléculas enteras hay, para unir las bolitas con las curvas.
    const rotulos = R.graf.map(sp => {
      const m = mol.filter(x => x.f === sp && !x.gasta && x.escala > 0.9).sort((a, b) => a.id - b.id)[0];
      return m ? { clave: sp, texto: `${conteo[sp]} ${bonita(sp)}`, de: m.id } : null;
    }).filter(Boolean);
    const iT = indice(t);
    const curvas = R.graf.map(sp => ({ sp, b: bonita(sp), c: P.serie.conc.map(cc => cc[sp]), ahora: I.conc[sp], reactivo: R._reac.some(x => x.sp === sp) }));
    const fantasma = P.sin ? R.graf.map(sp => P.sin.conc.map(cc => cc[sp])) : null;
    // Medidor: Q contra Kc en escala logarítmica, una potencia de diez a cada lado de Kc (de −1 a 1).
    const aguja = I.Q === 0 ? -1 : Math.max(-1, Math.min(1, Math.log10(I.Q / I.K)));
    const tinte = R.tinte ? Math.min(1, I.conc[R.tinte.sp] / R.tinte.max) : 0;
    const calor = v.c === 'calienta' && t >= TC ? suave((t - TC) / 0.8) : 0;
    const datos = {
      r: v.r, c: v.c, t, tc: TC, tfin: TFIN, iT, muestra: MUESTRA,
      formas: FORMAS, radios: RADIOS, nombres: NOMBRES, especies: R._esp.map(x => x.sp),
      radio: RADIO, alto, alto0: ALTO, moleculas: mol, conteo, rotulos, hechas, tinte, calor, catalizador: v.c === 'cataliza',
      curvas, fantasma, cmax: P.cmax, aguja, Q: cifras(I.Q), K: cifras(I.K), sentido: I.fase,
      V: cifras(I.V), T: Math.round(I.T - 273), cambio: v.c,
    };
    datos.alt = alt(I, datos);
    return Object.assign({}, I, { datos });
  }
  function alt(I, d) {
    const R = I.reaccion, cs = R._esp.map(x => `${bonita(x.sp)} ${cifras(I.conc[x.sp])} mol/L`).join(', ');
    const que = I.fase === 'equilibrio' ? 'en equilibrio: las dos reacciones van igual de rápido' : I.sentido === 'directa' ? `avanza hacia ${lado(R, R._prod)}` : `retrocede hacia ${lado(R, R._reac)}`;
    return `Recipiente con ${R.texto} a ${d.T} °C y ${d.V} L, en t = ${cifras(I.t)} s: ${cs}. Q = ${d.Q} y Kc = ${d.K}; ${que}. Las bolitas son un modelo (cada molécula dibujada es una porción de ${cifras(R.unidad)} mol).`;
  }

  return { TC, TFIN, SUBE, CATAL, REACCIONES, CAMBIOS, FORMAS, RADIOS, receta, pelicula, instante, escena, moleculas, cifras, bonita,
    doblar, alCilindro, KaT, lado };
});
