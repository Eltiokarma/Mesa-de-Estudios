/*
 * Motor de Trabajo, energía y potencia.
 *
 * Aquí vive toda la física de la plantilla (regla 1 de CLAUDE.md). No toca el
 * DOM: funciona igual en el navegador (window.MotorEnergia) y en Node
 * (require('./motor.js')), donde lo prueban casos.json y papel.json.
 *
 * Unidades SI y g = 10 m/s² (como en el examen), salvo que se pase otra g.
 * Los ángulos de los planos se dan en grados o, para los "notables" del
 * examen, con su seno y coseno: notable(37) = { sen: 3/5, cos: 4/5 }.
 *
 * Piezas:
 *   perfil(forma, h, L)          rampa de altura h y largo horizontal L: 'recta', 'curva' o 'lomas'
 *   recorrido(perfil, n)         puntos de la rampa con rapidez y tiempo (sin roce, desde el reposo)
 *   rampaResorte({ m, h, k, mu, d })  bloque que baja sin roce y comprime un resorte (con un tramo de piso con roce opcional)
 *   movimiento({ m, h, k, mu, d, forma, L, piso })  lo mismo, instante a instante, para animarlo
 *   trabajos({ m, d, angulo|inclinacion, mu, sentido, F, v0 })  trabajo de cada fuerza en un piso o plano
 *   trabajoArea(puntos, x1, x2)  trabajo de una fuerza variable: área con signo bajo la gráfica F–x
 *   trabajoResorte(k, x1, x2)    trabajo para llevar un resorte de la deformación x1 a x2
 *   potencia({ m, h, t, eficiencia })  motor que sube una carga a velocidad constante
 *   lanzamiento({ v0, angulo, h0 })   pelota lanzada desde una altura h0: trayectoria y rapidez al llegar al suelo
 *   validarGrafica(puntos)       revisa una gráfica F–x: al menos dos puntos [x, F] finitos, con las x de menor a mayor
 *   fuerzaEn(puntos, x)          F en x (en un salto vertical, el valor de la derecha)
 *   areaPartes(puntos, x1, x2)   área partida donde F cruza el cero: { W, positiva, negativa, ceros, tramos }
 *   trabajoHasta(puntos, x)      trabajo desde el inicio de la gráfica hasta x
 *   fuerzaVariable({ puntos, m, v0, x1, x2 })  carrito empujado por F(x) en un riel sin roce: W, ΔEc, rapidez,
 *                                si se detiene, y lo que da cada error típico al leer la gráfica (campo errores).
 *                                v2 es v² (no la rapidez v). Si el carrito se detiene, W es el trabajo hasta detenerse.
 *   recorridoFuerza({ puntos, m, v0, n })  lo mismo, instante a instante, para animarlo
 *   resorteArea(k, x1, x2)       trabajo para llevar un resorte de x1 a x2 como resta de dos triángulos, con sus errores
 *   pista({ m, h, mu, D, H })     bloque que va y viene entre dos rampas lisas con un tramo plano áspero en medio,
 *                                hasta detenerse: alturas de vuelta, dónde para, y en(t) con Ep, Ec y el calor (Mesa 1.0)
 *   jalon, empujon, deslizar, rampaRoce, subida   escenas que se mueven (teoría, 15 dic 2026): lo fijo y en(t) o en(x),
 *                                el estado de cada instante con sus energías, para dibujarlo cuadro a cuadro
 *
 * Gráficas F–x: puntos [x, F] unidos con rectas; un salto vertical se escribe con dos puntos de la misma x.
 * Cada tramo se integra con sus propios extremos (un trapecio es exacto en un tramo recto), así que un salto
 * no se promedia con el tramo vecino. Límites al revés (x1 > x2) dan el trabajo con el signo cambiado.
 * Decisión (7 nov 2026): un límite fuera de la gráfica se rechaza con un error («el tramo pedido sale de la
 * gráfica»), en vez de inventar cómo sigue la fuerza más allá de los puntos dados.
 * Fuerza variable: el trabajo es el área con signo bajo F–x, partida donde F cruza el cero; W neto = ΔEc
 */
(function (root, fabrica) {
  const motor = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = motor;
  else root.MotorEnergia = motor;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const G = 10;
  const EPS = 1e-12;
  const NOTABLES = { 0: [0, 1], 30: [1 / 2, Math.sqrt(3) / 2], 37: [3 / 5, 4 / 5], 45: [Math.SQRT1_2, Math.SQRT1_2], 53: [4 / 5, 3 / 5], 60: [Math.sqrt(3) / 2, 1 / 2], 90: [1, 0] };

  // Seno y coseno de un ángulo del examen (37° y 53° con los valores redondos 3/5 y 4/5).
  function notable(grados) {
    const v = NOTABLES[grados];
    if (v) return { sen: v[0], cos: v[1] };
    const r = grados * Math.PI / 180;
    return { sen: Math.sin(r), cos: Math.cos(r) };
  }
  function inclinacionDe(o) {
    if (o.inclinacion) return o.inclinacion;
    return notable(o.angulo || 0);
  }
  function positivo(x, que) { const n = Number(x); if (!(n >= 0) || !Number.isFinite(n)) throw new Error(`${que} inválido: ${x}`); return n; }

  // ---------- Rampas ----------
  // Altura y(x) de la rampa, con y(0) = h y y(L) = 0.
  //   recta: bajada uniforme.
  //   curva: empinada al inicio y suave al final, como un tobogán: y = h(1 − x/L)².
  //   lomas: baja, sube una loma y vuelve a bajar: y = h(1 − u) − 0,3h·sen(2πu), con u = x/L.
  //          La loma queda por debajo de la altura de partida, así que el bloque la pasa.
  function perfil(forma, h, L) {
    h = positivo(h, 'altura'); L = positivo(L, 'largo');
    if (!(L > 0)) throw new Error('el largo de la rampa debe ser mayor que cero');
    const f = {
      recta: x => h * (1 - x / L),
      curva: x => h * Math.pow(1 - x / L, 2),
      lomas: x => { const u = x / L; return h * (1 - u) - 0.3 * h * Math.sin(2 * Math.PI * u); },
    }[forma];
    if (!f) throw new Error(`forma de rampa desconocida: ${forma}`);
    return { forma, h, L, y: x => f(Math.max(0, Math.min(L, x))) };
  }

  // Rapidez a la altura y, desde h0 con rapidez v0, sin roce (conservación de la energía).
  // null si no llega a esa altura.
  function rapidez(h0, y, v0, g) {
    g = g || G;
    const v2 = (v0 || 0) * (v0 || 0) + 2 * g * (h0 - y);
    return v2 < -EPS ? null : Math.sqrt(Math.max(0, v2));
  }

  // Puntos de la rampa, desde el reposo y sin roce: [{ x, y, s, v, t }].
  // El tiempo se integra con dt = 2·ds / (v₁ + v₂), exacto cuando la aceleración del tramo es pareja.
  function recorrido(p, n, g) {
    g = g || G; n = n || 600;
    const pts = [{ x: 0, y: p.y(0), s: 0, v: 0, t: 0 }];
    for (let k = 1; k <= n; k++) {
      const x = p.L * k / n, y = p.y(x), a = pts[k - 1];
      const ds = Math.hypot(x - a.x, y - a.y), v = rapidez(p.h, y, 0, g);
      if (v === null || a.v + v < EPS) return { puntos: pts, llega: false };
      pts.push({ x, y, s: a.s + ds, v, t: a.t + 2 * ds / (a.v + v) });
    }
    return { puntos: pts, llega: true, tiempo: pts[n].t, vFinal: pts[n].v };
  }

  // Bloque de masa m que baja sin roce desde la altura h, recorre un piso horizontal con roce μ
  // en un tramo de largo d (opcional) y comprime un resorte de constante k.
  function rampaResorte(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), k = positivo(o.k, 'constante del resorte');
    const mu = positivo(o.mu || 0, 'coeficiente de roce'), d = positivo(o.d || 0, 'largo del tramo con roce');
    const E = m * g * h, v2 = 2 * g * h;
    const roce = mu * m * g, Wroce = -roce * d;
    const queda = E + Wroce;
    if (queda <= EPS && roce > 0) {
      return { E, v2, v: Math.sqrt(v2), roce, Wroce: -E, seDetiene: true, dDetiene: E / roce, Eresorte: 0, x2: 0, x: 0 };
    }
    const x2 = 2 * queda / k;
    return { E, v2, v: Math.sqrt(v2), roce, Wroce, seDetiene: false, Eresorte: queda, vResorte2: 2 * queda / m, x2, x: Math.sqrt(x2) };
  }

  // Energías del bloque en un instante (para las barras): potencial gravitatoria (sistema bloque-Tierra),
  // cinética y elástica (sistema bloque-resorte).
  function energias(o) {
    const g = o.g || G;
    return { Ep: o.m * g * (o.y || 0), Ec: 0.5 * o.m * (o.v || 0) * (o.v || 0), Ee: 0.5 * (o.k || 0) * (o.x || 0) * (o.x || 0) };
  }

  // ---------- Trabajo de cada fuerza ----------
  // Un bloque de masa m recorre d metros sobre un piso (angulo 0) o un plano inclinado, hacia
  // 'arriba' o 'abajo' del plano. F es una fuerza aplicada paralela al desplazamiento (en su mismo
  // sentido); con F: 'constante' se calcula la que lo mantiene a velocidad constante.
  // Devuelve las fuerzas, el trabajo de cada una (peso, normal, roce, F), el neto y la rapidez final
  // al cuadrado si se da v0. También el trabajo del roce si se usara N = m·g (el error típico).
  function trabajos(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), d = positivo(o.d, 'distancia'), mu = positivo(o.mu || 0, 'coeficiente de roce');
    const { sen, cos } = inclinacionDe(o);
    const sentido = o.sentido || 'arriba';
    if (sentido !== 'arriba' && sentido !== 'abajo') throw new Error(`sentido desconocido: ${sentido}`);
    const P = m * g, N = P * cos, roce = mu * N;
    const s = sentido === 'arriba' ? 1 : -1;         // el peso trabaja en contra al subir
    const Wpeso = -s * P * sen * d, Wroce = -roce * d, WN = 0;
    let F = 0;
    if (o.F === 'constante') F = s * P * sen + roce;  // la que anula la fuerza neta
    else if (o.F !== undefined) F = Number(o.F);
    const WF = F * d, Wneto = Wpeso + Wroce + WN + WF;
    const r = { P, N, roce, F, Wpeso, WN, Wroce, WF, Wneto, dEc: Wneto, h: sen * d,
      WroceConNmg: -mu * P * d };
    if (o.v0 !== undefined) { r.v2 = o.v0 * o.v0 + 2 * Wneto / m; r.v = r.v2 >= 0 ? Math.sqrt(r.v2) : null; }
    return r;
  }

  // Trabajo de una fuerza variable: área con signo bajo la gráfica F–x, entre x1 y x2 (por defecto, toda la gráfica).
  function trabajoArea(puntos, x1, x2) { return areaPartes(puntos, x1, x2).W; }
  // Trabajo que hace quien estira (o comprime) un resorte desde la deformación x1 hasta x2.
  function trabajoResorte(k, x1, x2) { return 0.5 * k * (x2 * x2 - x1 * x1); }


  // ---------- Fuerza variable: gráfica F–x por puntos ----------
  const tolX = x => 1e-9 * Math.max(1, Math.abs(x));
  function validarGrafica(puntos) {
    if (!Array.isArray(puntos) || puntos.length < 2) throw new Error('hacen falta al menos dos puntos');
    puntos.forEach((p, k) => {
      if (!Array.isArray(p) || p.length < 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) throw new Error(`punto ${k + 1} inválido: ${JSON.stringify(p)}`);
      if (k && p[0] < puntos[k - 1][0]) throw new Error(`las x deben ir de menor a mayor (punto ${k + 1})`);
    });
    if (!(puntos[puntos.length - 1][0] > puntos[0][0])) throw new Error('la gráfica debe abarcar un tramo de x');
    return puntos;
  }
  // Límites pedidos, dentro de la gráfica (con una tolerancia de redondeo); fuera, un error.
  function limites(puntos, x1, x2) {
    const x0 = puntos[0][0], xn = puntos[puntos.length - 1][0];
    const a = x1 === undefined ? x0 : Number(x1), b = x2 === undefined ? xn : Number(x2);
    for (const x of [a, b]) {
      if (!Number.isFinite(x)) throw new Error(`límite inválido: ${x}`);
      if (x < x0 - tolX(x0) || x > xn + tolX(xn)) throw new Error(`el tramo pedido sale de la gráfica: x = ${x} no está entre ${x0} y ${xn}`);
    }
    const dentro = x => Math.max(x0, Math.min(xn, x));
    return [dentro(a), dentro(b)];
  }
  // F en x: a la derecha (izq = false) o a la izquierda de x, por si hay un salto vertical justo ahí.
  function fuerzaLado(puntos, x, izq) {
    for (let k = 1; k < puntos.length; k++) {
      const [xa, Fa] = puntos[k - 1], [xb, Fb] = puntos[k];
      if (!(xb > xa)) continue;
      if (izq ? (x > xa && x <= xb) : (x >= xa && x < xb)) return Fa + (Fb - Fa) * (x - xa) / (xb - xa);
    }
    return izq ? puntos[0][1] : puntos[puntos.length - 1][1];
  }
  function fuerzaEn(puntos, x) {
    validarGrafica(puntos);
    return fuerzaLado(puntos, limites(puntos, x, x)[0], false);
  }
  // Área partida en tramos de un solo signo. W = positiva + negativa; ceros: las x del tramo donde F vale 0.
  function areaPartes(puntos, x1, x2) {
    validarGrafica(puntos);
    const [a, b] = limites(puntos, x1, x2);
    if (a > b) {
      const r = areaPartes(puntos, b, a);
      return { W: 0 - r.W, positiva: 0 - r.negativa, negativa: 0 - r.positiva, ceros: r.ceros.slice().reverse(),
        tramos: r.tramos.slice().reverse().map(t => ({ xa: t.xb, xb: t.xa, Fa: t.Fb, Fb: t.Fa, W: 0 - t.W })) };
    }
    const tramos = [], ceros = [];
    const escala = Math.max(1, ...puntos.map(p => Math.abs(p[1])));
    const limpio = F => (Math.abs(F) <= 1e-12 * escala ? 0 : F);
    const cero = x => { if (!ceros.some(z => Math.abs(z - x) <= tolX(x))) ceros.push(x); };
    const tramo = (xa, xb, Fa, Fb) => { if (xb > xa) tramos.push({ xa, xb, Fa, Fb, W: (Fa + Fb) / 2 * (xb - xa) }); };
    for (let k = 1; k < puntos.length; k++) {
      const [xa, Fa] = puntos[k - 1], [xb, Fb] = puntos[k];
      if (!(xb > xa)) continue;                         // salto vertical: no tiene ancho
      const ia = Math.max(a, xa), ib = Math.min(b, xb);
      if (ib < ia) continue;
      const f = x => limpio(Fa + (Fb - Fa) * (x - xa) / (xb - xa));
      const Fi = f(ia), Fj = f(ib);
      if (Fi === 0) cero(ia);
      if (Fi * Fj < 0) {
        const xc = ia - Fi * (ib - ia) / (Fj - Fi);
        cero(xc); tramo(ia, xc, Fi, 0); tramo(xc, ib, 0, Fj);
      } else tramo(ia, ib, Fi, Fj);
      if (Fj === 0) cero(ib);
    }
    let W = 0, positiva = 0, negativa = 0;
    for (const t of tramos) { W += t.W; if (t.W > 0) positiva += t.W; else negativa += t.W; }
    ceros.sort((p, q) => p - q);
    return { W, positiva, negativa, ceros, tramos };
  }
  function trabajoHasta(puntos, x) { validarGrafica(puntos); return areaPartes(puntos, puntos[0][0], x).W; }

  // Carrito de masa m en un riel horizontal sin roce, que pasa por x1 con rapidez v0 (hacia +x) y sobre el que
  // actúa la fuerza F(x) de la gráfica (positiva hacia +x). El trabajo de F es el neto (el peso y la normal no
  // trabajan), así que Ec(x) = Ec0 + W(x). Si la energía cinética llega a cero antes de x2, el carrito se detiene
  // ahí (la fuerza, que en ese punto es ≤ 0, lo regresaría; eso ya no se calcula). Con v0 = 0 y F(x1) ≤ 0, no arranca.
  // W, positiva y negativa son las del recorrido real (hasta x2 o hasta donde se detiene). Fmedia y los errores
  // son los de leer toda la gráfica entre x1 y x2, que es lo que hace el alumno.
  function fuerzaVariable(o) {
    const puntos = validarGrafica(o.puntos);
    const m = Number(o.m);
    if (!(m > 0) || !Number.isFinite(m)) throw new Error(`masa inválida: ${o.m}`);
    const v0 = positivo(o.v0 || 0, 'rapidez inicial');
    const [a, b] = limites(puntos, o.x1, o.x2);
    if (!(b > a)) throw new Error('x2 debe ser mayor que x1');
    const d = b - a, P = areaPartes(puntos, a, b);
    const Fini = fuerzaLado(puntos, a, false), Ffin = fuerzaLado(puntos, b, true);
    const Ec0 = 0.5 * m * v0 * v0, arranca = !(v0 === 0 && Fini <= 0);
    const tolE = 1e-9 * Math.max(1, Ec0 + P.positiva);
    let E = Ec0, xDet = arranca ? null : a, Ecmin = Ec0, xEcmin = a;
    if (arranca) for (const t of P.tramos) {
      const E1 = E + t.W;
      if (t.Fa <= 0 && t.Fb <= 0 && E1 <= tolE) {
        // E(s) = E + Fa·s + (Fb − Fa)/(2L)·s² = 0 en el tramo; la raíz positiva más chica, en forma estable.
        const L = t.xb - t.xa, A = (t.Fb - t.Fa) / (2 * L), B = t.Fa, C = Math.max(0, E);
        const den = -B + Math.sqrt(Math.max(0, B * B - 4 * A * C));
        xDet = t.xa + (C === 0 ? 0 : den > 0 ? Math.min(L, 2 * C / den) : L);
        break;
      }
      E = E1;
      if (E < Ecmin - tolE) { Ecmin = E; xEcmin = t.xb; }
    }
    const seDetiene = xDet !== null;
    if (seDetiene) { Ecmin = 0; xEcmin = xDet; }
    const R = seDetiene ? (xDet > a ? areaPartes(puntos, a, xDet) : { W: 0, positiva: 0, negativa: 0 }) : P;
    const Ec = seDetiene ? 0 : Ec0 + P.W, v2 = seDetiene ? 0 : v0 * v0 + 2 * P.W / m;
    const suma = P.positiva - P.negativa;
    const raiz = x => (x >= -EPS ? Math.sqrt(Math.max(0, x)) : null);
    return {
      d, recorrido: (seDetiene ? xDet : b) - a, W: R.W, positiva: R.positiva, negativa: R.negativa,
      Wtramo: P.W, ceros: P.ceros, tramos: P.tramos, Fini, Ffin, Fmedia: P.W / d,
      Ec0, Ec, v2, v: seDetiene ? null : raiz(v2), arranca, seDetiene, llega: !seDetiene, xDetiene: seDetiene ? xDet : null,
      Ecmin, xEcmin, vmin: Math.sqrt(Math.max(0, 2 * Ecmin / m)),
      errores: {
        FfinalPorD: Ffin * d,                 // G4: F·d con la fuerza del final
        FinicialPorD: Fini * d,               // G4: F·d con la fuerza del inicio
        pendiente: (Ffin - Fini) / d,         // G4: la pendiente cuando se pide el área
        sumaSinSigno: suma,                   // suma las áreas como si todas fueran positivas
        soloPositiva: P.positiva,             // no cuenta lo que está bajo el eje
        promedioExtremos: (Fini + Ffin) / 2 * d, // promedio de los extremos (vale solo con una sola recta)
        vSinV0: raiz(2 * P.W / m),            // olvida que ya se movía
        vSinSigno: raiz(v0 * v0 + 2 * suma / m),
        vEcSinMedio: raiz(v0 * v0 + P.W / m), // usa Ec = m·v²
      },
    };
  }

  // Tiempo de un paso de largo L dentro de un tramo recto de la gráfica: ahí v² = q(s) = v1² + 2·a1·s + (a2 − a1)/L·s²
  // es exacta (a = F/m), y t = ∫ ds/√q(s) tiene forma cerrada (raíz, logaritmo o arcoseno según la curvatura de q).
  // Si la forma cerrada no sale finita (casos al borde), se usa 2L/(v1 + v2), exacta con aceleración pareja.
  function dtPaso(v1, v2, a1, a2, L) {
    const trapecio = 2 * L / (v1 + v2), al = v1 * v1, be = 2 * a1, ga = (a2 - a1) / L;
    let t;
    if (Math.abs(ga) * L * L <= 1e-12 * (al + Math.abs(be) * L + v2 * v2)) t = trapecio;
    else if (ga > 0) {
      const r = Math.sqrt(ga), num = 2 * r * v2 + 2 * ga * L + be, den = 2 * r * v1 + be;
      t = Math.log(num / den) / r;
    } else {
      const D = Math.sqrt(be * be - 4 * al * ga), r = Math.sqrt(-ga), as = x => Math.asin(Math.max(-1, Math.min(1, x)));
      t = (as(be / D) - as((2 * ga * L + be) / D)) / r;
    }
    return Number.isFinite(t) && t > 0 ? t : trapecio;
  }

  // Recorrido instante a instante: v(x) sale exacta del teorema (v² = v0² + 2W(x)/m) y el tiempo de cada paso,
  // con dtPaso (exacto en cada tramo recto de la gráfica). Los pasos incluyen los nodos y los ceros.
  // en(t) da { x, t, v, W, Ec } con aceleración pareja dentro de cada paso (para animar).
  function recorridoFuerza(o) {
    const r = fuerzaVariable(o), puntos = o.puntos, m = Number(o.m), v0 = o.v0 || 0, n = o.n || 400;
    const a = limites(puntos, o.x1, o.x2)[0], fin = a + r.recorrido;
    const estado = (x, t) => { const W = x > a ? areaPartes(puntos, a, x).W : 0, Ec = Math.max(0, 0.5 * m * v0 * v0 + W); return { x, t, v: Math.sqrt(2 * Ec / m), W, Ec }; };
    if (!r.arranca) {
      const p0 = estado(a, 0);
      return { puntos: [p0], arranca: false, llega: false, seDetiene: true, xDetiene: a, tiempo: 0, vFinal: 0, en: () => Object.assign({}, p0) };
    }
    let xs = [];
    for (let k = 0; k <= n; k++) xs.push(a + (fin - a) * k / n);
    for (const x of [...puntos.map(p => p[0]), ...r.ceros]) if (x > a && x < fin) xs.push(x);
    xs.sort((p, q) => p - q);
    xs = xs.filter((x, k) => k === 0 || x - xs[k - 1] > tolX(x));
    xs[xs.length - 1] = fin;
    const pts = [estado(a, 0)];
    for (let k = 1; k < xs.length; k++) {
      const e = estado(xs[k], 0);
      if (r.seDetiene && k === xs.length - 1) { e.v = 0; e.Ec = 0; }
      const p = pts[k - 1];
      if (!(p.v + e.v > EPS)) break;
      e.t = p.t + dtPaso(p.v, e.v, fuerzaLado(puntos, p.x, false) / m, fuerzaLado(puntos, e.x, true) / m, e.x - p.x);
      pts.push(e);
    }
    const ult = pts[pts.length - 1];
    function en(t) {
      t = Math.max(0, Math.min(ult.t, t));
      let lo = 0, hi = pts.length - 1;
      if (hi === 0) return Object.assign({}, pts[0]);
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].t <= t) lo = mid; else hi = mid; }
      const A = pts[lo], B = pts[hi], dt = B.t - A.t, tau = t - A.t;
      const x = dt > 0 ? A.x + A.v * tau + (B.v - A.v) / dt * tau * tau / 2 : A.x;
      return estado(Math.min(B.x, Math.max(A.x, x)), t);
    }
    return { puntos: pts, arranca: true, llega: r.llega, seDetiene: r.seDetiene, xDetiene: r.xDetiene, tiempo: ult.t, vFinal: r.seDetiene ? 0 : ult.v, en };
  }

  // Trabajo para llevar un resorte de la deformación x1 a x2 (negativa si está comprimido), como resta de dos
  // triángulos bajo F = kx: grande (de 0 a x2) menos chico (de 0 a x1). Con los errores típicos.
  function resorteArea(k, x1, x2) {
    k = Number(k); x1 = Number(x1); x2 = Number(x2);
    if (!(k > 0) || !Number.isFinite(k)) throw new Error(`constante del resorte inválida: ${k}`);
    if (!Number.isFinite(x1) || !Number.isFinite(x2)) throw new Error('deformaciones inválidas');
    const grande = 0.5 * k * x2 * x2, chico = 0.5 * k * x1 * x1;
    return { W: grande - chico, F1: k * x1, F2: k * x2, grande, chico,
      errores: {
        mitadDeltaCuadrado: 0.5 * k * (x2 - x1) * (x2 - x1), // ½k(x2 − x1)²
        FfinalPorDelta: k * x2 * (x2 - x1),                  // F final por lo que se estira: el rectángulo
        desdeCero: grande,                                   // no descuenta lo que ya estaba estirado
        FPorX: k * x2 * x2,                                  // F·x desde el largo natural, sin el ½
      } };
  }

  // ---------- Potencia ----------
  // Un motor sube una carga m a la altura h en t segundos, a velocidad constante, con una eficiencia
  // (fracción de 0 a 1) dada.
  function potencia(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), t = positivo(o.t, 'tiempo');
    const ef = o.eficiencia === undefined ? 1 : Number(o.eficiencia);
    if (!(ef > 0 && ef <= 1)) throw new Error(`eficiencia inválida: ${o.eficiencia}`);
    if (!(t > 0)) throw new Error('el tiempo debe ser mayor que cero');
    const W = m * g * h, Putil = W / t, Pconsumida = Putil / ef;
    return { F: m * g, v: h / t, W, Putil, Pconsumida, perdidas: Pconsumida - Putil, Econsumida: Pconsumida * t, eficiencia: ef };
  }

  // ---------- Lanzamiento ----------
  // Pelota lanzada con rapidez v0 y ángulo (grados sobre la horizontal; negativo, hacia abajo) desde
  // la altura h0, hasta que llega al suelo (y = 0). Sin aire. La rapidez al llegar no depende del ángulo.
  function lanzamiento(o) {
    const g = o.g || G, v0 = positivo(o.v0, 'rapidez'), h0 = positivo(o.h0 || 0, 'altura');
    const r = (o.angulo || 0) * Math.PI / 180, vx = v0 * Math.cos(r), vy = v0 * Math.sin(r);
    // y(t) = h0 + vy·t − g t²/2 = 0
    const t = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
    const n = o.n || 60, puntos = [];
    for (let k = 0; k <= n; k++) { const tt = t * k / n; puntos.push([vx * tt, h0 + vy * tt - g * tt * tt / 2]); }
    puntos[n][1] = 0;
    const hmax = vy > 0 ? h0 + vy * vy / (2 * g) : h0;
    return { t, alcance: vx * t, hmax, puntos, vFinal: Math.sqrt(v0 * v0 + 2 * g * h0), vxFinal: vx, vyFinal: vy - g * t };
  }


  // ---------- Movimiento completo de la rampa con resorte ----------
  // Bloque que baja sin roce por la rampa (forma, altura h, largo horizontal L), sigue por un piso de
  // largo 'piso' cuyo primer tramo de largo d tiene roce μ, y comprime un resorte (constante k) cuyo
  // extremo libre está al final del piso. Termina en la compresión máxima (o donde el roce lo detiene).
  // Devuelve los tiempos de cada etapa y en(t): posición horizontal X (0 en la cima, el resorte libre en
  // X0 = L + piso), altura y, rapidez v, compresión, y las energías Ep, Ec, Ee y la que se lleva el roce.
  function movimiento(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), k = positivo(o.k, 'constante del resorte');
    const mu = positivo(o.mu || 0, 'coeficiente de roce'), d = positivo(o.d || 0, 'largo del tramo con roce');
    const L = o.L || 3, piso = o.piso === undefined ? Math.max(2, d + 0.5) : positivo(o.piso, 'largo del piso');
    if (d > piso + EPS) throw new Error('el tramo con roce no cabe en el piso');
    const p = perfil(o.forma || 'curva', h, L), rec = recorrido(p, o.n || 600, g);
    if (!rec.llega) throw new Error('el bloque no pasa la rampa');
    const pts = rec.puntos, E = m * g * h, a = mu * g, X0 = L + piso, w = Math.sqrt(k / m);
    const t1 = rec.tiempo, v1 = rec.vFinal;
    let t2, v2, para = false, sPara = d;
    if (a > 0 && v1 * v1 <= 2 * a * d + EPS) { para = true; sPara = v1 * v1 / (2 * a); t2 = v1 / a; v2 = 0; }
    else { v2 = Math.sqrt(Math.max(0, v1 * v1 - 2 * a * d)); t2 = d === 0 ? 0 : (a > 0 ? (v1 - v2) / a : d / v1); }
    const t3 = para ? 0 : (piso - d) / v2, t4 = para ? 0 : Math.PI / (2 * w);
    const xmax = para ? 0 : v2 / w;
    const T = [t1, t1 + t2, t1 + t2 + t3, t1 + t2 + t3 + t4];
    const estado = (X, y, v, comp, sRoce) => ({ X, y, v, comp, Ep: m * g * y, Ec: 0.5 * m * v * v, Ee: 0.5 * k * comp * comp, Eroce: a * m * sRoce });
    function en(t) {
      t = Math.max(0, Math.min(T[3], t));
      if (t <= t1) {
        let lo = 0, hi = pts.length - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].t <= t) lo = mid; else hi = mid; }
        const A = pts[lo], B = pts[hi], f = B.t > A.t ? (t - A.t) / (B.t - A.t) : 0;
        const X = A.x + (B.x - A.x) * f, y = p.y(X);
        return Object.assign(estado(X, y, rapidez(h, y, 0, g), 0, 0), { fase: 'rampa' });
      }
      if (t <= T[1]) {
        const s = t - t1, dist = v1 * s - a * s * s / 2;
        return Object.assign(estado(L + dist, 0, Math.max(0, v1 - a * s), 0, dist), { fase: para && t >= T[1] - EPS ? 'detenido' : 'roce' });
      }
      if (t <= T[2]) return Object.assign(estado(L + d + v2 * (t - T[1]), 0, v2, 0, d), { fase: 'piso' });
      const s = t - T[2], comp = xmax * Math.sin(w * s);
      return Object.assign(estado(X0 + comp, 0, v2 * Math.cos(w * s), comp, d), { fase: 'resorte' });
    }
    return { E, perfil: p, L, piso, X0, d: para ? sPara : d, para, xmax, vAbajo: v1, vResorte: v2, tiempos: T, duracion: T[3], en };
  }

  // ---------- La pista: rampa, tramo áspero y rampa (Mesa 1.0, 15 dic 2026) ----------
  // Bloque de masa m que se suelta desde el reposo a la altura h en la rampa izquierda. Las dos rampas son lisas, de
  // altura H e inclinación `angulo` (53° por defecto: sen 4/5); entre ellas, un tramo plano de largo D con rozamiento μ.
  // El bloque va y viene hasta detenerse en el tramo áspero (con μ = 0 va y viene sin parar: se calcula hasta `hasta` s).
  // Coordenadas: x horizontal con el 0 en el centro del tramo plano (bordes en ±D/2); y, la altura.
  // Devuelve E = m·g·h, vAbajo = √(2gh), hDer (la altura que alcanza en la rampa derecha la primera vez; null si se
  // detiene antes), alturas (cada altura donde da la vuelta), sTotal = h/μ (lo que recorre sobre el tramo áspero hasta
  // detenerse), cruces (veces que cruza el tramo entero), para, xPara, duracion y en(t) → { fase, x, y, v, sentido, s,
  // Ep, Ec, Q }, con Ep + Ec + Q = E en todo instante (Q: el calor del rozamiento, μ·m·g·s).
  function pista(o) {
    if (o.forma && o.forma !== 'lomas') return pistaForma(o);
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), mu = positivo(o.mu || 0, 'coeficiente de roce');
    const D = o.D === undefined ? 4 : positivo(o.D, 'largo del tramo áspero'), H = o.H === undefined ? 5 : positivo(o.H, 'altura de las rampas');
    if (!(h > 0)) throw new Error('la altura de partida debe ser mayor que cero');
    if (h > H + EPS) throw new Error('la altura de partida no cabe en la rampa');
    const inc = inclinacionDe({ angulo: o.angulo || 53 }), aR = g * inc.sen, tg = inc.sen / inc.cos, aP = mu * g;
    const E = m * g * h, hasta = o.hasta === undefined ? 60 : o.hasta;
    const tramos = [];
    let t = 0, s = 0, lado = -1, vb = Math.sqrt(2 * g * h), para = false, xPara = null;
    // 1. Baja por la rampa izquierda desde el reposo.
    tramos.push({ tipo: 'baja', t0: 0, t1: Math.sqrt(2 * h / inc.sen / aR), y0: h, lado: -1 });
    t = tramos[0].t1;
    const alturas = [h];
    let cruces = 0;
    while (t < hasta && tramos.length < 2000) {
      // 2. Cruza el tramo plano hacia el otro lado (sentido = −lado), o se detiene en él.
      const sentido = -lado;
      if (aP > 0 && vb * vb <= 2 * aP * D + EPS) {
        const dist = vb * vb / (2 * aP), dur = vb / aP;
        tramos.push({ tipo: 'plano', t0: t, t1: t + dur, vb, sentido, s0: s, x0: lado * D / 2 });
        s += dist; t += dur; para = true; xPara = lado * D / 2 + sentido * dist;
        if (dist >= D - 1e-9) cruces++;                     // se detiene justo en el borde: lo cruzó entero
        break;
      }
      const vf = aP > 0 ? Math.sqrt(vb * vb - 2 * aP * D) : vb, dur = aP > 0 ? (vb - vf) / aP : D / vb;
      tramos.push({ tipo: 'plano', t0: t, t1: t + dur, vb, sentido, s0: s, x0: lado * D / 2 });
      s += D; t += dur; cruces++; lado = sentido; vb = vf;
      // 3. Sube por la rampa de ese lado hasta v²/2g y vuelve a bajar con la misma rapidez (rampas lisas).
      const sube = vb * vb / (2 * g), dr = 2 * vb / aR;
      alturas.push(sube);
      if (vb < EPS) { para = true; xPara = lado * D / 2; break; }
      tramos.push({ tipo: 'rampa', t0: t, t1: t + dr, vb, lado, s0: s });
      t += dr;
    }
    const sTotal = mu > 0 ? h / mu : Infinity;
    const duracion = para ? t : Infinity;
    const angR = Math.atan(tg) * 180 / Math.PI;
    const estado = (fase, x, y, v, sentido, sr) => ({ fase, x, y, z: 0, ang: x < -D / 2 - 1e-9 ? -angR : x > D / 2 + 1e-9 ? angR : 0, v, sentido, s: sr,
      Ep: m * g * y, Ec: 0.5 * m * v * v, Q: aP * m * sr, Ee: 0 });
    function en(tt) {
      tt = Math.max(0, tt);
      let k = 0;
      while (k < tramos.length - 1 && tt > tramos[k].t1) k++;
      const q = tramos[k];
      if (tt > q.t1) {                                    // después del último tramo calculado
        if (para) return estado('detenido', xPara, 0, 0, 0, sTotal);
        tt = q.t1;
      }
      const r = tt - q.t0;
      if (q.tipo === 'baja') {
        const y = Math.max(0, q.y0 - 0.5 * aR * r * r * inc.sen), v = aR * r;
        return estado('rampa', -D / 2 - y / tg, y, v, 1, 0);
      }
      if (q.tipo === 'plano') {
        const d = q.vb * r - 0.5 * aP * r * r, v = Math.max(0, q.vb - aP * r);
        return estado('plano', q.x0 + q.sentido * d, 0, v, v > 0 ? q.sentido : 0, q.s0 + d);
      }
      const sl = q.vb * r - 0.5 * aR * r * r, y = Math.max(0, sl * inc.sen), v = Math.abs(q.vb - aR * r);
      return estado('rampa', q.lado * (D / 2 + y / tg), y, v, q.vb - aR * r >= 0 ? q.lado : -q.lado, q.s0);
    }
    const hDer = alturas.length > 1 ? alturas[1] : null;
    const b = D / 2 + H / tg;
    const geometria = { xmin: -b, xmax: b, macizos: [[[-b, H], [-D / 2, 0], [-b, 0]], [[D / 2, 0], [b, H], [b, 0]]],
      asperos: [{ de: [-D / 2, 0], a: [D / 2, 0] }], cintas: [], paredes: [], rotulos: [], piso: [{ de: [-D / 2, 0, 0], a: [D / 2, 0, 0] }] };
    return { forma: 'lomas', E, vAbajo: Math.sqrt(2 * g * h), hDer, alturas, sTotal, cruces, para, xPara, duracion, D, H, tangente: tg, geometria, en };
  }

  // ---------- Más pistas (Mesa 1.0, segunda vuelta, 16 dic 2026) ----------
  // Las mismas reglas que las dos lomas: el bloque se suelta desde el reposo a la altura h (en la primera bajada), todo es
  // liso salvo los tramos planos ásperos (rozamiento μ, con N = m·g), y Ep + Ec + Q (+ la elástica del resorte) = m·g·h
  // en todo instante. Cada forma es una línea de tramos rectos y arcos (x a la derecha, y arriba, z hacia el que mira):
  //   u        medio tubo: dos cuartos de círculo de radio 5 m con un plano áspero de 2 m en medio
  //   meseta   rampa de 53° (5 m), plano áspero de 3 m, subida de 37° a una meseta áspera a 3 m de alto, de 1,5 m y con
  //            un tope al final (choque elástico)
  //   rizo     rampa de 53° (5 m), plano liso, un rizo de radio 1,6 m (un bloque suelto, sin riel: se despega si la normal
  //            se haría negativa y sigue en caída libre hasta tocar la pista), salida con 5 m ásperos y un tope
  //   resorte  rampa de 53° (5 m), plano áspero de 3 m, 1 m liso y un resorte de k = 400 N/m y 1,5 m contra la pared
  //   tobogan  tobogán curvo y = 5(1 − u)² de 5 m de largo, y 7 m ásperos con un tope al final
  // El resumen (lo que piden los retos) sale en forma cerrada; en(t) integra el movimiento paso a paso (dt = 2 ms) solo
  // cuando se pide, y la rapidez de cada instante sale del balance de energía, así que la suma es exacta.
  const FORMAS = {
    u: () => {
      const L = [];
      arco(L, [-1, 5], 5, Math.PI, 1.5 * Math.PI);
      recta(L, [-1, 0], [1, 0], { aspero: true });
      arco(L, [1, 5], 5, 1.5 * Math.PI, 2 * Math.PI);
      return { linea: L, macizos: [curvaHasta(L, -6, -1, true), curvaHasta(L, 1, 6, false)], valle: { D: 2, x0: -1 } };
    },
    meseta: () => {
      const L = [], t37 = 3 / 4;
      recta(L, [-5.75, 5], [-2, 0]); recta(L, [-2, 0], [1, 0], { aspero: true });
      recta(L, [1, 0], [1 + 3 / t37, 3]); recta(L, [5, 3], [6.5, 3], { aspero: true });
      return { linea: L, macizos: [[[-5.75, 5], [-2, 0], [-5.75, 0]], [[1, 0], [5, 3], [6.5, 3], [6.5, 0]]], paredes: [{ x: 6.5, y: 3, alto: 1 }],
        meseta: { D: 3, Hm: 3, Lm: 1.5 } };
    },
    rizo: () => {
      const L = [], R = 1.6;
      recta(L, [-6, 5], [-2.25, 0]); recta(L, [-2.25, 0], [0, 0]);
      arco(L, [0, R], R, -0.5 * Math.PI, 1.5 * Math.PI, { lazo: true, z0: 0, z1: 0.9 });
      recta(L, [0, 0, 0.9], [0.5, 0, 0.9]); recta(L, [0.5, 0, 0.9], [5.5, 0, 0.9], { aspero: true });
      return { linea: L, macizos: [[[-6, 5], [-2.25, 0], [-6, 0]]], paredes: [{ x: 5.5, y: 0, alto: 1, z: 0.9 }], rizo: { R } };
    },
    resorte: () => {
      const L = [];
      recta(L, [-5.75, 5], [-2, 0]); recta(L, [-2, 0], [1, 0], { aspero: true }); recta(L, [1, 0], [2, 0]); recta(L, [2, 0], [3.5, 0]);
      return { linea: L, macizos: [[[-5.75, 5], [-2, 0], [-5.75, 0]]], paredes: [{ x: 3.5, y: 0, alto: 1 }], resorte: { x0: 2, x1: 3.5, k: 400, D: 3 } };
    },
    tobogan: () => {
      const L = [], n = 60;
      for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; recta(L, [-6 + 5 * u0, 5 * (1 - u0) ** 2], [-6 + 5 * u1, 5 * (1 - u1) ** 2]); }
      recta(L, [-1, 0], [6, 0], { aspero: true });
      return { linea: L, macizos: [curvaHasta(L, -6, -1, true)], paredes: [{ x: 6, y: 0, alto: 1 }], tobogan: { pie: -1 } };
    },
  };
  // Tramos de la línea: { a: [x, y, z], b: [x, y, z], aspero, lazo: { c, R } }.
  function recta(L, a, b, op) { L.push({ a: [a[0], a[1], a[2] || 0], b: [b[0], b[1], b[2] || 0], aspero: !!(op && op.aspero), lazo: null }); }
  function arco(L, c, R, f0, f1, op) {
    const n = Math.max(8, Math.ceil(Math.abs(f1 - f0) * R / 0.04)), z0 = (op && op.z0) || 0, z1 = op && op.z1 !== undefined ? op.z1 : z0;
    for (let i = 0; i < n; i++) {
      const p = f => [c[0] + R * Math.cos(f), c[1] + R * Math.sin(f)], fa = f0 + (f1 - f0) * i / n, fb = f0 + (f1 - f0) * (i + 1) / n;
      const A = p(fa), B = p(fb);
      L.push({ a: [A[0], A[1], z0 + (z1 - z0) * i / n], b: [B[0], B[1], z0 + (z1 - z0) * (i + 1) / n], aspero: false, lazo: op && op.lazo ? { c, R } : null });
    }
  }
  // El macizo bajo una curva que llega al piso: sus puntos de xa a xb y la esquina del piso del lado alto.
  function curvaHasta(L, xa, xb, altoIzq) {
    const pts = [];
    for (const q of L) if (q.a[0] >= xa - 1e-9 && q.b[0] <= xb + 1e-9 && !q.aspero) { if (!pts.length) pts.push([q.a[0], q.a[1]]); pts.push([q.b[0], q.b[1]]); }
    pts.push(altoIzq ? [xa, 0] : [xb, 0]);
    return pts;
  }

  function pistaForma(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), mu = positivo(o.mu || 0, 'coeficiente de roce');
    const def = FORMAS[o.forma];
    if (!def) throw new Error(`forma de pista desconocida: ${o.forma}`);
    if (!(h > 0)) throw new Error('la altura de partida debe ser mayor que cero');
    if (h > 5 + EPS) throw new Error('la altura de partida no cabe en la rampa');
    const F = def(), L = F.linea, E = m * g * h, aP = mu * g, hasta = o.hasta === undefined ? 30 : o.hasta;
    // Largo acumulado de cada tramo.
    const S = [0];
    for (const q of L) S.push(S[S.length - 1] + Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]));
    const Ltot = S[S.length - 1];
    const tramo = s => { let lo = 0, hi = L.length - 1; while (lo < hi) { const md = (lo + hi + 1) >> 1; if (S[md] <= s) lo = md; else hi = md - 1; } return lo; };
    const punto = s => {
      const k = tramo(Math.max(0, Math.min(Ltot, s))), q = L[k], len = S[k + 1] - S[k], f = len > 0 ? (Math.max(0, Math.min(Ltot, s)) - S[k]) / len : 0;
      return { k, x: q.a[0] + (q.b[0] - q.a[0]) * f, y: q.a[1] + (q.b[1] - q.a[1]) * f, z: q.a[2] + (q.b[2] - q.a[2]) * f,
        ang: Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) * 180 / Math.PI, pend: len > 0 ? (q.b[1] - q.a[1]) / len : 0 };
    };
    // Partida: el punto de la primera bajada que está a la altura h.
    let s0 = 0;
    for (let k = 0; k < L.length; k++) {
      const q = L[k];
      if (q.b[1] <= h + EPS) { const f = q.a[1] - q.b[1] > EPS ? (q.a[1] - h) / (q.a[1] - q.b[1]) : 0; s0 = S[k] + Math.max(0, Math.min(1, f)) * (S[k + 1] - S[k]); break; }
    }
    const R = F.resorte, sR = R ? Ltot - (R.x1 - R.x0) : Infinity, kR = R ? R.k : 0;
    const Eel = s => (s > sR ? 0.5 * kR * (s - sR) ** 2 : 0);

    // ----- Resumen en forma cerrada -----
    const res = { forma: o.forma, E, vAbajo: Math.sqrt(2 * g * h), geometria: null };
    if (F.valle) {                                   // medio tubo: como las dos lomas
      const D = F.valle.D, sT = mu > 0 ? h / mu : Infinity;
      res.hDer = mu > 0 && h - mu * D <= EPS ? null : h - mu * D;
      res.sTotal = sT; res.para = mu > 0;
      if (mu > 0) { const n = Math.floor(sT / D + 1e-9), r = sT - n * D; res.xPara = n % 2 === 0 ? F.valle.x0 + r : F.valle.x0 + D - r; }
    }
    if (F.meseta) {
      const { D, Hm, Lm } = F.meseta, queda = h - mu * D;
      res.alcanza = Math.min(queda, Hm); res.llega = queda > Hm + EPS;
      res.quedaArriba = res.llega && mu > 0 && (queda - Hm) / mu < 2 * Lm - EPS;
      if (res.quedaArriba) { const d = (queda - Hm) / mu; res.xPara = d <= Lm ? 5 + d : 5 + 2 * Lm - d; }
    }
    if (F.rizo) {
      const Rr = F.rizo.R;
      res.R = Rr; res.hMin = 2.5 * Rr; res.daVuelta = h >= 2.5 * Rr - EPS;
      res.vArriba = res.daVuelta ? Math.sqrt(2 * g * (h - 2 * Rr)) : null;
      res.ySuelta = h > Rr + EPS && !res.daVuelta ? (2 * h + Rr) / 3 : null;
      // Si se despega, vuela como un proyectil hasta chocar otra vez con el rizo. En el choque se pierde la parte de la
      // velocidad que va contra el rizo (la radial): esa energía es el golpe, y vuelve con lo demás.
      res.golpe = null;
      if (res.ySuelta !== null) {
        const ys = res.ySuelta, vs = Math.sqrt(2 * g * (h - ys)), th = Math.acos((Rr - ys) / Rr);
        const xs = Rr * Math.sin(th), vx = vs * Math.cos(th), vy = vs * Math.sin(th);
        const fuera = t => Math.hypot(xs + vx * t, ys + vy * t - 0.5 * g * t * t - Rr) - Rr;
        let a = 0.02, b = 0.02;
        while (fuera(b) < 0) { a = b; b += 0.01; }
        for (let k = 0; k < 60; k++) { const md = (a + b) / 2; if (fuera(md) < 0) a = md; else b = md; }
        const X = xs + vx * b, Y = ys + vy * b - 0.5 * g * b * b, vn = (vx * X + (vy - g * b) * (Y - Rr)) / Rr;
        res.golpe = 0.5 * m * vn * vn; res.choque = [X, Y];
      }
    }
    if (R) {
      const W = E - mu * m * g * R.D;
      res.k = kR; res.x = W > EPS ? Math.sqrt(2 * W / kR) : 0; res.llegaResorte = W > EPS;
    }
    if (F.tobogan) { const d = mu > 0 ? h / mu : Infinity; res.dPara = d; res.para = d <= 7 + EPS; if (res.para) res.xPara = F.tobogan.pie + d; }
    res.geometria = {
      xmin: Math.min(...L.map(q => Math.min(q.a[0], q.b[0]))), xmax: Math.max(...L.map(q => Math.max(q.a[0], q.b[0]))),
      macizos: F.macizos || [], paredes: F.paredes || [],
      asperos: L.filter(q => q.aspero).map(q => ({ de: q.a, a: q.b })),
      cintas: F.rizo ? [L.filter(q => q.lazo).map(q => q.a).concat([L.filter(q => q.lazo).slice(-1)[0].b])] : [],
      resorte: R ? { x0: R.x0, x1: R.x1, y: 0 } : null,
      rizo: F.rizo ? { c: [0, F.rizo.R], R: F.rizo.R } : null,
      // Tramos de pista sobre el piso (y = 0), juntos si siguen a la misma profundidad: para dibujar la pista entera.
      piso: L.filter(q => !q.lazo && Math.abs(q.a[1]) < EPS && Math.abs(q.b[1]) < EPS).reduce((acc, q) => {
        const u = acc[acc.length - 1];
        if (u && Math.abs(u.a[0] - q.a[0]) < EPS && Math.abs(u.a[2] - q.a[2]) < EPS) u.a = q.b.slice(); else acc.push({ de: q.a.slice(), a: q.b.slice() });
        return acc;
      }, []),
    };

    // ----- Movimiento paso a paso (perezoso) -----
    const DT = 0.002;
    let tabla = null;
    function integrar() {
      const N = Math.ceil(hasta / DT) + 1, T = { x: new Float64Array(N), y: new Float64Array(N), z: new Float64Array(N), ang: new Float64Array(N),
        Q: new Float64Array(N), Ee: new Float64Array(N), Qg: new Float64Array(N), fase: new Array(N), n: 0 };
      let s = s0, v = 0, Qd = 0, Qg = 0, fase = 'pista', vuelo = null, i = 0;
      const calor = () => aP * m * Qd + Qg;
      const guardar = (p, q, ee, fz) => { T.x[i] = p.x; T.y[i] = p.y; T.z[i] = p.z; T.ang[i] = p.ang; T.Q[i] = q; T.Ee[i] = ee; T.fase[i] = fz; T.Qg[i] = Qg; i++; };
      // Dónde vuelve a tocar la pista una caja que vuela: el punto más cercano del rizo (si choca con él) o del piso.
      const posar = (x, y, enRizo) => {
        let mejor = null;
        for (let k = 0; k < L.length; k++) {
          const q = L[k]; if (enRizo ? !q.lazo : q.lazo || Math.abs(q.a[1]) > EPS || Math.abs(q.b[1]) > EPS) continue;
          const ux = q.b[0] - q.a[0], uy = q.b[1] - q.a[1], l2 = ux * ux + uy * uy;
          const f = l2 > 0 ? Math.max(0, Math.min(1, ((x - q.a[0]) * ux + (y - q.a[1]) * uy) / l2)) : 0;
          const d = Math.hypot(q.a[0] + ux * f - x, q.a[1] + uy * f - y);
          if (!mejor || d < mejor.d - 1e-12) mejor = { d, s: S[k] + f * (S[k + 1] - S[k]), ux, uy, l: Math.sqrt(l2) };
        }
        return mejor;
      };
      // Vuelo libre desde (x0, y0) con (vx, vy): el instante y el punto en que vuelve a tocar el rizo o el piso.
      const aterrizaje = vu => {
        const c = F.rizo;
        for (let tv = DT; tv < 10; tv += DT) {
          const x = vu.x0 + vu.vx * tv, y = vu.y0 + vu.vy * tv - 0.5 * g * tv * tv;
          const enRizo = c && Math.hypot(x, y - c.R) >= c.R && tv > 0.02;
          if (y <= 0 || enRizo) return { t: tv, x, y: Math.max(0, y), vx: vu.vx, vy: vu.vy - g * tv, enRizo: !!enRizo };
        }
        return null;
      };
      for (; i < N;) {
        if (fase === 'detenido' || fase === 'cayo') { guardar(T._fin, calor(), 0, fase); continue; }
        if (vuelo) {
          const tv = vuelo.t + DT;
          if (tv >= vuelo.fin.t) {
            // Choca con la pista: la parte de la velocidad que va contra la pista se pierde en el golpe (se vuelve calor
            // y ruido) y sigue deslizando con la parte que va a lo largo de la pista.
            const A = vuelo.fin, P = posar(A.x, A.y, A.enRizo);
            if (!P) { fase = 'cayo'; T._fin = { x: A.x, y: A.y, z: vuelo.z1, ang: vuelo.ang }; continue; }
            const vt = (A.vx * P.ux + A.vy * P.uy) / P.l;
            Qg += 0.5 * m * (A.vx * A.vx + A.vy * A.vy - vt * vt);
            s = P.s; v = vt; vuelo = null; continue;
          }
          const x = vuelo.x0 + vuelo.vx * tv, y = vuelo.y0 + vuelo.vy * tv - 0.5 * g * tv * tv;
          vuelo.t = tv; const f = tv / vuelo.fin.t;
          guardar({ x, y, z: vuelo.z + (vuelo.z1 - vuelo.z) * f, ang: vuelo.ang + vuelo.giro * f }, calor(), 0, 'vuela'); continue;
        }
        const p = punto(s), q = L[p.k];
        guardar(p, calor(), Eel(s), fase);
        // Bloque suelto en el rizo: se despega si la normal se haría negativa (N/m = v²/R + g·cos θ).
        if (q.lazo) {
          const v2 = 2 * (E - m * g * p.y - calor()) / m, cos = -(p.y - q.lazo.c[1]) / q.lazo.R;
          if (v2 / q.lazo.R + g * cos < -1e-9) {
            const vv = Math.sqrt(Math.max(0, v2)), dir = Math.sign(v) || 1, ux = (q.b[0] - q.a[0]), uy = (q.b[1] - q.a[1]), ul = Math.hypot(ux, uy);
            vuelo = { t: 0, x0: p.x, y0: p.y, z: p.z, ang: p.ang, vx: dir * vv * ux / ul, vy: dir * vv * uy / ul };
            vuelo.fin = aterrizaje(vuelo);
            if (!vuelo.fin) { fase = 'cayo'; T._fin = p; vuelo = null; continue; }
            const P = posar(vuelo.fin.x, vuelo.fin.y, vuelo.fin.enRizo);
            const p1 = P ? punto(P.s) : p;
            vuelo.z1 = p1.z; vuelo.giro = ((p1.ang - p.ang + 540) % 360) - 180;     // gira por el camino corto hasta posarse
            continue;
          }
        }
        const acel = (ss, vv) => { const pp = punto(ss), qq = L[pp.k];
          return -g * pp.pend - (ss > sR ? kR * (ss - sR) / m : 0) - (qq.aspero && vv !== 0 ? aP * Math.sign(vv) : 0); };
        const a = acel(s, v);
        // En un tramo plano áspero, si en este paso la rapidez llegaría a cero, se detiene donde la frena el rozamiento.
        // La distancia de frenado sale de la energía que queda (no de la rapidez del paso), así el calor nunca pasa de E.
        const dFreno = q.aspero && aP > 0 ? Math.max(0, E - m * g * p.y - calor() - Eel(s)) / (aP * m) : Infinity;
        if (q.aspero && aP > 0 && Math.abs(p.pend) < 1e-9 && !(s > sR)
          && (v === 0 || Math.sign(v + a * DT) !== Math.sign(v) || Math.abs(v) * DT >= dFreno)) {
          const dd = Math.min(dFreno, Math.sign(v) > 0 ? S[p.k + 1] - s : s - S[p.k]); s += (Math.sign(v) || 1) * dd; Qd += dd;
          const pf = punto(s); Qd = (E - Qg - m * g * pf.y) / (aP * m);   // al quedar quieto, lo que no es potencial es calor
          fase = 'detenido'; T._fin = pf; continue;
        }
        // Paso de punto medio (segundo orden).
        const vm = v + a * DT / 2, sm = s + v * DT / 2, am = acel(sm, vm);
        let v1 = v + am * DT;
        let s1 = s + vm * DT;
        if (s1 < 0) { s1 = -s1; v1 = -v1; }                       // topes: choque elástico
        if (s1 > Ltot) { s1 = 2 * Ltot - s1; v1 = -v1; }
        // Lo recorrido sobre los tramos ásperos (para el calor).
        const k0 = tramo(Math.min(s, s1)), k1 = tramo(Math.max(s, s1));
        for (let k = k0; k <= k1; k++) if (L[k].aspero) Qd += Math.max(0, Math.min(Math.max(s, s1), S[k + 1]) - Math.max(Math.min(s, s1), S[k]));
        v = v1; s = s1;
      }
      T.n = i;
      return T;
    }
    res.en = t => {
      if (!tabla) tabla = integrar();
      const T = tabla, j = Math.max(0, Math.min(T.n - 1, Math.round(Math.max(0, t) / DT)));
      // El paso puede pasarse por décimas de milímetro de la altura que permite la energía: se recorta ahí.
      // Lo mismo con el resorte: en la máxima compresión el paso puede darle décimas de joule de más a la elástica; se
      // recorta a lo que queda (E − Q), y así la potencial y la altura nunca salen negativas (22 dic 2026).
      const Q = T.Q[j], Ee = Math.max(0, Math.min(T.Ee[j], E - Q)), Ep = Math.max(0, Math.min(m * g * T.y[j], E - Q - Ee)), y = Ep / (m * g), Ec = Math.max(0, E - Ep - Q - Ee);
      return { fase: T.fase[j], x: T.x[j], y, z: T.z[j], ang: T.ang[j], v: Math.sqrt(2 * Ec / m), Ep, Ec, Q, Ee, golpe: T.Qg[j] };
    };
    res.duracion = () => { if (!tabla) tabla = integrar(); for (let j = 0; j < tabla.n; j++) if (tabla.fase[j] === 'detenido' || tabla.fase[j] === 'cayo') return j * DT; return Infinity; };
    return res;
  }

  // ---------- Escenas que se mueven (teoría de Trabajo y energía, escena 1.0, 15 dic 2026) ----------
  // Cada una devuelve lo que no cambia y en(t) (o en(x)): el estado en un instante, con sus energías, para que la escena
  // 3D lo dibuje cuadro a cuadro. Antes de empezar, en(t < 0) da la partida; después del final, el estado del final.

  // Jalón por un asa o una cuerda con el ángulo θ sobre el piso, a lo largo de d metros: solo la parte a lo largo del
  // piso (F · cos θ) trabaja. en(x): el trabajo hecho hasta haber avanzado x.
  function jalon(o) {
    const F = positivo(o.F, 'fuerza'), d = positivo(o.d, 'distancia'), { sen, cos } = notable(o.angulo || 0);
    const Fpar = F * cos, Fperp = F * sen;
    return { F, d, Fpar, Fperp, W: Fpar * d, en: x => { x = Math.max(0, Math.min(d, x)); return { x, W: Fpar * x }; } };
  }

  // Empujón desde el reposo en un piso sin roce: la fuerza F empuja a lo largo de d metros y después el cuerpo sigue solo
  // a rapidez constante hasta el final del piso (largo `piso`, d por defecto). en(t): posición, rapidez, trabajo de F y Ec.
  function empujon(o) {
    const m = positivo(o.m, 'masa'), F = positivo(o.F, 'fuerza'), d = positivo(o.d, 'distancia');
    const piso = o.piso === undefined ? d : positivo(o.piso, 'largo del piso');
    if (!(m > 0) || !(F > 0) || !(d > 0)) throw new Error('masa, fuerza y distancia deben ser mayores que cero');
    if (piso < d - EPS) throw new Error('el empujón no cabe en el piso');
    const a = F / m, t1 = Math.sqrt(2 * d / a), v = a * t1, t2 = t1 + (piso - d) / v;
    const estado = (x, vv, emp) => ({ x, v: vv, W: F * Math.min(x, d), Ec: 0.5 * m * vv * vv, empuja: emp });
    function en(t) {
      if (t <= 0) return estado(0, 0, true);
      if (t <= t1) return estado(a * t * t / 2, a * t, true);
      return estado(Math.min(piso, d + v * (t - t1)), v, false);
    }
    return { a, W: F * d, v, Ec: F * d, tSuelta: t1, duracion: t2, en };
  }

  // Tobogán sin roce: baja por el perfil (forma, altura h, largo horizontal L) desde el reposo y sigue por un piso de largo
  // `piso` a la rapidez de abajo. en(t): X (desde lo alto), y, rapidez, inclinación del camino (grados, bajando) y Ep, Ec.
  function deslizar(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), L = o.L || 3, piso = positivo(o.piso || 0, 'largo del piso');
    const p = perfil(o.forma || 'curva', h, L), rec = recorrido(p, o.n || 600, g);
    if (!rec.llega) throw new Error('el cuerpo no pasa el tobogán');
    const pts = rec.puntos, t1 = rec.tiempo, v1 = rec.vFinal, dur = t1 + (piso > 0 ? piso / v1 : 0), dx = L / 2000;
    const incl = X => Math.atan2(p.y(Math.max(0, X - dx)) - p.y(Math.min(L, X + dx)), Math.min(L, X + dx) - Math.max(0, X - dx)) * 180 / Math.PI;
    const estado = (X, y, v, ang, fase) => ({ X, y, v, ang, Ep: m * g * y, Ec: 0.5 * m * v * v, fase });
    function en(t) {
      t = Math.max(0, Math.min(dur, t));
      if (t <= t1) {
        let lo = 0, hi = pts.length - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].t <= t) lo = mid; else hi = mid; }
        const A = pts[lo], B = pts[hi], f = B.t > A.t ? (t - A.t) / (B.t - A.t) : 0;
        const X = A.x + (B.x - A.x) * f, y = p.y(X);
        return estado(X, y, rapidez(h, y, 0, g), incl(X), 'baja');
      }
      return estado(L + v1 * (t - t1), 0, v1, 0, 'piso');
    }
    return { E: m * g * h, perfil: p, L, piso, tAbajo: t1, vAbajo: v1, duracion: dur, en };
  }

  // Bajada por una rampa recta (ángulo o inclinacion, altura h) con roce μ, desde el reposo: aceleración pareja
  // a = g · (sen θ − μ · cos θ). Si a ≤ 0, el cuerpo no arranca. en(t): lo recorrido s, la posición (X horizontal desde lo
  // alto, y), la rapidez, Ep, Ec y el calor Q = f · s.
  function rampaRoce(o) {
    const g = o.g || G, m = positivo(o.m, 'masa'), h = positivo(o.h, 'altura'), mu = positivo(o.mu || 0, 'coeficiente de roce');
    const { sen, cos } = inclinacionDe(o);
    if (!(sen > 0)) throw new Error('la rampa debe estar inclinada');
    const Lr = h / sen, N = m * g * cos, f = mu * N, a = g * (sen - mu * cos), E = m * g * h;
    const desliza = a > EPS, tAbajo = desliza ? Math.sqrt(2 * Lr / a) : Infinity;
    const estado = s => { const v = desliza ? Math.sqrt(2 * a * s) : 0, y = h - s * sen;
      return { s, X: s * cos, y, v, Ep: m * g * y, Ec: 0.5 * m * v * v, Q: f * s, fase: s >= Lr - EPS ? 'abajo' : 'baja' }; };
    const en = t => (desliza ? estado(Math.min(Lr, a * Math.max(0, t) ** 2 / 2)) : estado(0));
    return { L: Lr, N, f, a, E, Qt: desliza ? f * Lr : 0, EcAbajo: desliza ? E - f * Lr : 0, vAbajo: desliza ? Math.sqrt(2 * a * Lr) : 0, desliza, tAbajo, en };
  }

  // El montacargas de potencia(), instante a instante: la carga sube a rapidez constante y se queda arriba al llegar.
  // en(s): altura de la carga y trabajo hecho hasta el segundo s.
  function subida(o) {
    const r = potencia(o), g = o.g || G;
    return Object.assign(r, { en: s => { const y = Math.min(o.h, r.v * Math.max(0, s)); return { y, W: o.m * g * y, llego: s >= o.t - EPS }; } });
  }

  return { G, notable, perfil, rapidez, recorrido, rampaResorte, movimiento, energias, trabajos, trabajoArea, trabajoResorte, potencia, lanzamiento,
    validarGrafica, fuerzaEn, areaPartes, trabajoHasta, fuerzaVariable, recorridoFuerza, resorteArea,
    jalon, empujon, deslizar, rampaRoce, subida, pista, FORMAS: Object.keys(FORMAS) };
});
