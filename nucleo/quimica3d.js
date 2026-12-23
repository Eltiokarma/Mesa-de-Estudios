/*
 * Escenas 3D de química (Mesa 1.0, 15 dic 2026, docs/3d.md): convierten los valores de una mesa en lo que dibuja una
 * pieza viva y en lo que leen su lectura y sus retos. Así la figura, la lectura y los retos usan el mismo número (regla 1).
 * Sin DOM: funciona en el navegador (window.Quimica3D, con el motor de balance ya cargado por `requiere`) y en Node.
 *
 *   reactor({ r, h, x, t })   una caja con moléculas de dos reactivos que reaccionan paquete por paquete, en cámara lenta.
 *     r: 'h2o' (2 H₂ + O₂ → 2 H₂O) o 'nh3' (3 H₂ + N₂ → 2 NH₃); h: moléculas de H₂; x: moléculas del otro reactivo
 *     (O₂ o N₂); t: tiempo de la animación, en s (0 a DURACION).
 *     Devuelve { receta, veces, lim, sobraH, sobraX, producto, hechos, quedanH, quedanX, formado, fin, datos }:
 *       veces   cuántas veces ocurre la ecuación: el menor de h/coef(H₂) y x/coef(X), sin decimales;
 *       lim     'h', 'x' o 'ambos' (se acaban a la vez): el que tiene el menor cociente moléculas / coeficiente;
 *       sobraH, sobraX, producto: lo que queda al final; hechos, quedanH, quedanX, formado: lo que hay en el instante t.
 *       masa    lo que marca la balanza en el instante t, en u: la suma de lo que hay dentro, pesada por el motor de
 *               Reactivo limitante con partículas (plantillas/limitante-particulas, masa). La caja está cerrada: no cambia.
 *       datos   lo que dibuja la pieza «quim-reactor-3d»: { formas, moleculas, caja, rotulos, masa, alt }.
 *               rotulos: [{ clave, texto: '2 CH₄', de }]: cuántas enteras hay de cada sustancia (lo mismo que la lectura).
 *               moleculas[].destello: 0..1 en los DESTELLO s después de que un producto queda entero (solo dibujo).
 *
 * Los coeficientes salen del motor de balance (plantillas/balance-reacciones/motor.js) y la composición de cada molécula
 * de su función atomos; aquí solo se cuentan paquetes y se ubican las moléculas en la caja.
 *
 * El reloj: hasta T0 las moléculas solo se agitan; después, la ecuación ocurre una vez por paquete, uno tras otro, cada
 * uno en DUR = min(2, 8 / veces) s. En cada paquete (fracción u de 0 a 1): sus reactivos viajan al punto de encuentro
 * (u < JUNTA), se rearman en productos (JUNTA a SUELTA: los reactivos se encogen y los productos crecen; el paquete
 * cuenta como hecho desde u = 0,5) y los productos se van a su lugar (u > SUELTA). Al terminar el último paquete, lo que
 * sobra queda resaltado (sobra: true). Las posiciones son determinísticas: una red de 3 × 3 × 3 lugares con un temblor fijo.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/balance-reacciones/motor.js') : () => root.MotorBalance;
  const motorR = nodo ? () => require('../plantillas/limitante-particulas/motor.js') : () => root.MotorReaccion;
  const api = fabrica(motor, motorR);
  if (nodo) module.exports = api;
  else root.Quimica3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor, motorR) {
  'use strict';
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  const NOMBRES = { H2: 'hidrógeno', O2: 'oxígeno', N2: 'nitrógeno', H2O: 'agua', NH3: 'amoniaco', CH4: 'metano', CO: 'monóxido de carbono',
    CO2: 'dióxido de carbono', Cl2: 'cloro', HCl: 'cloruro de hidrógeno', Al: 'aluminio', AlCl3: 'cloruro de aluminio' };

  // ---------- Recetas: los coeficientes, del motor de balance ----------
  // Segunda vuelta (16 dic, pedido de Karma: más variedad): metano que arde (dos productos), monóxido de carbono, cloruro
  // de hidrógeno (1 : 1) y aluminio con cloro (2 : 3). El orden de cada una fija qué es el «reactivo 1» (control h) y el
  // «reactivo 2» (control x); h2o y nh3 no cambian, para que los casos guardados sigan diciendo lo mismo.
  const ECUACIONES = { h2o: 'H2 + O2 -> H2O', nh3: 'H2 + N2 -> NH3', ch4: 'CH4 + O2 -> CO2 + H2O', co: 'CO + O2 -> CO2',
    hcl: 'H2 + Cl2 -> HCl', alcl3: 'Al + Cl2 -> AlCl3' };
  const cache = {};
  function receta(r) {
    if (cache[r]) return cache[r];
    const ec = ECUACIONES[r];
    if (!ec) throw new Error(`reactor: ecuación desconocida «${r}»`);
    const MB = motor(), e = MB.ecuacion(ec), cs = MB.balancear(ec).coefs;
    const esp = [...e.reactivos, ...e.productos].map((s, k) => ({ f: s.f, b: bonita(s.f), c: cs[k], nombre: NOMBRES[s.f] || s.f, atomos: MB.atomos(s.f) }));
    const pieza = s => `${s.c === 1 ? '' : `${s.c} `}${s.b}`;
    const [h, x, ...ps] = esp, pc = ps.reduce((a, q) => a + q.c, 0);
    // Cada paquete deja sus productos en los lugares que dejan sus reactivos: no pueden ser más.
    if (pc > h.c + x.c) throw new Error(`reactor: «${r}» forma más moléculas de las que gasta`);
    const mr = motorR().reaccion({ reactivos: [[h.c, h.f], [x.c, x.f]], productos: ps.map(q => [q.c, q.f]) });
    cache[r] = { id: r, h, x, p: ps[0], ps, pc, mr, ec: `${pieza(h)} + ${pieza(x)} → ${ps.map(pieza).join(' + ')}` };
    return cache[r];
  }

  // ---------- Forma de cada molécula (unidades de la escena; el primer átomo en el centro) ----------
  // Tercera vuelta (17 dic): un 20 % más grandes que en la primera, para que el color de cada elemento se lea a 360 px.
  const RADIO = { H: 0.19, N: 0.3, O: 0.29, C: 0.26, Cl: 0.29, Al: 0.29 };
  const enlace = (a, b) => 0.78 * (RADIO[a] + RADIO[b]);
  const rad = g => g * Math.PI / 180;
  const FORMAS = (() => {
    const di = s => { const d = enlace(s, s) / 2; return [[s, [-d, 0, 0]], [s, [d, 0, 0]]]; };
    const dOH = enlace('O', 'H'), a = rad(104.5 / 2);
    const dNH = enlace('N', 'H'), ang = rad(107), rho = dNH * Math.sqrt((2 / 3) * (1 - Math.cos(ang))), hh = Math.sqrt(dNH * dNH - rho * rho);
    return {
      H2: di('H'), O2: di('O'), N2: di('N'),
      H2O: [['O', [0, 0.05, 0]], ['H', [-dOH * Math.sin(a), 0.05 - dOH * Math.cos(a), 0]], ['H', [dOH * Math.sin(a), 0.05 - dOH * Math.cos(a), 0]]],
      NH3: [['N', [0, 0.08, 0]], ...[0, 1, 2].map(k => ['H', [rho * Math.cos(2 * Math.PI * k / 3), 0.08 - hh, rho * Math.sin(2 * Math.PI * k / 3)]])],
      // Metano: tetraedro (109,5°); CO₂: lineal; AlCl₃: triángulo plano (120°); Al suelto: un átomo.
      CH4: [['C', [0, 0, 0]], ...[[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(q => ['H', q.map(z => z * enlace('C', 'H') / Math.sqrt(3))])],
      CO: [['C', [-enlace('C', 'O') / 2, 0, 0]], ['O', [enlace('C', 'O') / 2, 0, 0]]],
      CO2: [['C', [0, 0, 0]], ['O', [-enlace('C', 'O'), 0, 0]], ['O', [enlace('C', 'O'), 0, 0]]],
      Cl2: di('Cl'),
      HCl: [['Cl', [-0.06, 0, 0]], ['H', [enlace('H', 'Cl') - 0.06, 0, 0]]],
      Al: [['Al', [0, 0, 0]]],
      AlCl3: [['Al', [0, 0, 0]], ...[0, 1, 2].map(k => ['Cl', [enlace('Al', 'Cl') * Math.cos(2 * Math.PI * k / 3), 0, enlace('Al', 'Cl') * Math.sin(2 * Math.PI * k / 3)]])],
    };
  })();

  // ---------- Reloj ----------
  const DURACION = 12, T0 = 1, JUNTA = 0.45, SUELTA = 0.55, DESTELLO = 0.3;   // DESTELLO: s del reloj de la escena (≈ 300 ms a velocidad 1)
  const dur = veces => Math.min(2, 8 / Math.max(1, veces));
  const suave = u => u * u * (3 - 2 * u);
  const fr = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));

  // ---------- Lugares en la caja: red de 3 × 3 × 3 con un temblor fijo, recorrida en zigzag ----------
  const LADO = 1.75, PASO = 0.86;           // tercera vuelta: la caja crece con las bolitas (antes 1,6 y 0,82)
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    return () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  }
  const LUGARES = (() => {
    const r = azar(11), out = [];
    for (let k = 0; k < 3; k++) for (let j0 = 0; j0 < 3; j0++) {
      const j = k % 2 ? 2 - j0 : j0;
      for (let i0 = 0; i0 < 3; i0++) {
        const i = (j0 + k) % 2 ? 2 - i0 : i0;
        out.push([(i - 1) * PASO + (r() - 0.5) * 0.16, (j - 1) * PASO + (r() - 0.5) * 0.16, (k - 1) * PASO + (r() - 0.5) * 0.16]);
      }
    }
    return out;
  })();

  const entero = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));

  // Las cuentas: cuántas veces ocurre la ecuación, quién limita y qué sobra.
  function cuentas(r, h, x) {
    const R = receta(r), vh = h / R.h.c, vx = x / R.x.c, veces = Math.floor(Math.min(vh, vx));
    const lim = vh === vx ? 'ambos' : vh < vx ? 'h' : 'x';
    return { R, veces, lim, sobraH: h - veces * R.h.c, sobraX: x - veces * R.x.c, producto: veces * R.pc,
      productos: R.ps.map(q => ({ f: q.f, b: q.b, n: veces * q.c })) };
  }

  function reactor(v) {
    const r = ECUACIONES[v.r] ? v.r : 'h2o', h = entero(v.h, 0, 13), x = entero(v.x, 0, 13);
    const t = Math.max(0, Math.min(DURACION, +v.t || 0));
    const C = cuentas(r, h, x), R = C.R, D = dur(C.veces);
    const inicio = p => T0 + p * D, fracc = p => fr(t, inicio(p), inicio(p) + D);
    const hechos = Array.from({ length: C.veces }, (_, p) => fracc(p) >= 0.5).filter(Boolean).length;
    const fin = t >= T0 + C.veces * D;

    // Unidades: cada paquete (sus reactivos juntos) y cada molécula que sobra; barajadas con semilla fija y repartidas
    // a lo largo del zigzag, para que los de un paquete queden cerca y la caja no se vea llena de un solo lado.
    const unidades = [];
    for (let p = 0; p < C.veces; p++) {
      const u = [];
      for (let i = 0; i < R.h.c; i++) u.push({ s: 'h', i: p * R.h.c + i, p });
      for (let i = 0; i < R.x.c; i++) u.push({ s: 'x', i: p * R.x.c + i, p });
      unidades.push(u);
    }
    for (let i = C.veces * R.h.c; i < h; i++) unidades.push([{ s: 'h', i, p: -1 }]);
    for (let i = C.veces * R.x.c; i < x; i++) unidades.push([{ s: 'x', i, p: -1 }]);
    const rz = azar(97 + h * 13 + x * 7 + (r === 'h2o' ? 0 : r === 'nh3' ? 500 : r.split('').reduce((a, c) => a * 7 + c.charCodeAt(0), 0)));
    for (let k = unidades.length - 1; k > 0; k--) { const j = Math.floor(rz() * (k + 1)); [unidades[k], unidades[j]] = [unidades[j], unidades[k]]; }
    const orden = unidades.flat(), n = orden.length, lugarDe = {};
    orden.forEach((m, k) => { lugarDe[`${m.s}${m.i}`] = LUGARES[Math.floor(k * LUGARES.length / Math.max(n, 1))]; });

    // Temblor y giro propio de cada molécula (agitación), fijos por molécula: no cambian las cuentas.
    const temblor = (id, base) => {
      const q = azar(id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), f = 0.8 + q(), fa = q() * 6.28, fb = q() * 6.28;
      return { pos: [base[0] + 0.04 * Math.sin(f * t + fa), base[1] + 0.04 * Math.sin(1.3 * f * t + fb), base[2] + 0.04 * Math.cos(f * t + fa)],
        giro: [q() * 6.28 + 0.4 * t * f, q() * 6.28 + 0.3 * t, q() * 6.28] };
    };
    const mezcla = (a, b, k) => a.map((z, i) => z + (b[i] - z) * k);
    const encuentro = p => { const ps = orden.filter(m => m.p === p).map(m => lugarDe[`${m.s}${m.i}`]); return [0, 1, 2].map(i => ps.reduce((s, q) => s + q[i], 0) / ps.length); };

    const moleculas = [];
    for (const m of orden) {
      const f = m.s === 'h' ? R.h.f : R.x.f, id = `${m.s}${m.i}`, casa = lugarDe[id];
      if (m.p < 0) { const q = temblor(id, casa); moleculas.push({ id, f, pos: q.pos, giro: q.giro, escala: 1, estado: fin ? 'sobra' : 'reactivo' }); continue; }
      const u = fracc(m.p);
      if (u >= SUELTA) continue;                                   // ya se rearmó en producto
      const q = temblor(id, mezcla(casa, encuentro(m.p), suave(fr(u, 0, JUNTA))));
      moleculas.push({ id, f, pos: q.pos, giro: q.giro, escala: u <= JUNTA ? 1 : 1 - fr(u, JUNTA, SUELTA), estado: u > 0 ? 'reacciona' : 'reactivo' });
    }
    // Productos: los de un paquete nacen en el punto de encuentro (un poco separados) y van a los lugares que dejaron
    // los primeros reactivos de ese paquete.
    const destino = {};
    for (let p = 0; p < C.veces; p++) {
      const u = fracc(p);
      if (u <= JUNTA) continue;
      const lugares = orden.filter(m => m.p === p).map(m => lugarDe[`${m.s}${m.i}`]), e = encuentro(p);
      const sale = R.ps.flatMap(q => Array(q.c).fill(q.f));
      for (let k = 0; k < R.pc; k++) {
        const id = `p${p * R.pc + k}`; destino[id] = lugares[k];
        const nace = [e[0] + (k - (R.pc - 1) / 2) * 0.5, e[1], e[2]].map(z => Math.max(-PASO - 0.08, Math.min(PASO + 0.08, z)));   // sin salirse de la caja
        const q = temblor(id, mezcla(nace, lugares[k], suave(fr(u, SUELTA, 1))));
        // Destello: al quedar entero, el producto late una vez (0 → 1 → 0 en DESTELLO s del reloj de la escena). Es solo
        // dibujo: no cambia ninguna cuenta.
        const desde = (u - SUELTA) * D, destello = desde > 0 && desde < DESTELLO ? Math.sin(Math.PI * desde / DESTELLO) : 0;
        moleculas.push({ id, f: sale[k], pos: q.pos, giro: q.giro, escala: u >= SUELTA ? 1 : fr(u, JUNTA, SUELTA), estado: u >= 1 ? 'producto' : 'nace', destello: Math.round(destello * 1000) / 1000 });
      }
    }

    const quedanH = h - hechos * R.h.c, quedanX = x - hechos * R.x.c, formado = hechos * R.pc;
    const formados = R.ps.map(q => ({ f: q.f, b: q.b, n: hechos * q.c }));
    // La balanza pesa lo que hay dentro en este instante (motor de Reactivo limitante con partículas), en u.
    const dentro = { [R.h.f]: quedanH, [R.x.f]: quedanX }; for (const q of formados) dentro[q.f] = q.n;
    const masa = Math.round(motorR().masa(R.mr, dentro) * 1e6) / 1e6;
    const masaTxt = `${String(masa).replace('.', ',')} u`;
    // Rótulos: uno por sustancia a la vista, sobre una de sus moléculas (la que más tarda en irse); el que sobra lo dice.
    const rotulos = [];
    // El rótulo lleva cuántas hay enteras (el mismo número y el mismo color que la lectura: «2 CH₄»); clave fija por sustancia.
    const ancla = (lista, clave, b, cola) => { if (lista.length) rotulos.push({ clave, texto: `${lista.length} ${b}${cola ? (lista.length === 1 ? ' sobra' : ' sobran') : ''}`, de: lista[lista.length - 1].id }); };
    const enteras = moleculas.filter(m => m.escala >= 1);
    const sobra = s => fin && (s === 'h' ? C.sobraH : C.sobraX) > 0;
    ancla(enteras.filter(m => m.id[0] === 'h').sort((a, b) => +a.id.slice(1) - +b.id.slice(1)), 'h', R.h.b, sobra('h'));
    ancla(enteras.filter(m => m.id[0] === 'x').sort((a, b) => +a.id.slice(1) - +b.id.slice(1)), 'x', R.x.b, sobra('x'));
    // El del producto, sobre el que termina más adelante y arriba en la caja (a la vista desde la cámara de partida).
    const delante = id => { const q = destino[id]; return q[2] + 0.3 * q[1]; };
    for (const q of R.ps) ancla(enteras.filter(m => m.id[0] === 'p' && m.f === q.f).sort((a, b) => delante(a.id) - delante(b.id) || +b.id.slice(1) - +a.id.slice(1)), q.f, q.b);

    const limTxt = C.lim === 'ambos' ? 'se acaban los dos a la vez' : `limita el ${C.lim === 'h' ? R.h.b : R.x.b}`;
    const lista = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''));
    const de = (n, q) => `${n} ${q.f === 'Al' ? (n === 1 ? 'átomo' : 'átomos') : (n === 1 ? 'molécula' : 'moléculas')} de ${q.b}`;
    const alt = `Caja con ${lista([de(h, R.h), de(x, R.x)])}, que reaccionan según ${R.ec}, en cámara lenta. `
      + `En este instante: ${lista([`${quedanH} ${R.h.b}`, `${quedanX} ${R.x.b}`, ...formados.map(q => `${q.n} ${q.b}`)])}. `
      + `Al final ${C.veces ? `se forman ${C.productos.map(q => `${q.n} ${q.b}`).join(' y ')}` : `no se forma ${R.ps.map(q => q.b).join(' ni ')}`}, ${limTxt}`
      + `${C.sobraH || C.sobraX ? ` y sobran ${[C.sobraH ? `${C.sobraH} ${R.h.b}` : '', C.sobraX ? `${C.sobraX} ${R.x.b}` : ''].filter(Boolean).join(' y ')}` : ''}. La caja está cerrada sobre una balanza, que marca ${masaTxt} todo el tiempo. Las bolitas son un modelo: su tamaño no es real.`;

    return Object.assign({ receta: R, h, x, t, hechos, quedanH, quedanX, formado, formados, fin, masa }, C, {
      datos: { r, h, x, caja: LADO, masa: masaTxt, especies: [R.h.f, R.x.f, ...R.ps.map(q => q.f)], formas: FORMAS, radios: RADIO, nombres: NOMBRES, moleculas, rotulos, ec: R.ec, alt },
    });
  }

  return { reactor, receta, cuentas, FORMAS, RADIO, LUGARES, LADO, DURACION, T0, dur, bonita, ECUACIONES: Object.keys(ECUACIONES) };
});
