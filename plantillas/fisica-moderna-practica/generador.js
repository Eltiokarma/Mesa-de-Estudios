/*
 * Generador «Física moderna» (fisica-moderna-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de fisica.fisica-moderna (docs/tanda-b2/propuesta-fisica.md). Funciona en el navegador
 * (window.Generadores['fisica-moderna-practica']) y en Node. Constantes: las de la teoría (hc = 1240 eV·nm,
 * h = 6,63 × 10⁻³⁴ J·s, ħ = 1,055 × 10⁻³⁴ J·s, 1 eV = 1,6 × 10⁻¹⁹ J, b = 2,9 × 10⁻³ m·K).
 *
 * Tipos por idea (nivel): fotoelectrico: kmax (1), lambda-umbral (2), frenado (3) · fotones: energia-foton (1),
 * por-segundo (2), razon-fotones (3) · cuerpo-negro: pico (1), temperatura (2), paquete-pico (3) · rayos-x-laser:
 * borde (1), salto-laser (2), voltaje (3) · relatividad: dilata (1), contrae (2), rapidez (3) · incertidumbre:
 * delta-p (1), delta-v (2), delta-x (3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fisica-moderna-practica', UNIDAD = 'fisica.fisica-moderna';
  const HC = 1240, H = 6.63e-34, EV = 1.6e-19, HBAR = 1.055e-34, ME = 9.11e-31, MP = 1.67e-27;
  const FUENTE = 'docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md';
  const DOC = { FM2: 'documentado', FM3: 'parcial' };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const num = (x, d = 2) => Number(x.toFixed(d)).toString().replace(/^(-?\d+)/, m => (Math.abs(m) >= 10000 ? m.replace(/\B(?=(\d{3})+$)/g, ' ') : m)).replace('.', ',').replace(/^-/, '−');
  function cient(x, d = 2) {
    let e = Math.floor(Math.log10(Math.abs(x)) + 1e-9), m = Number((x / 10 ** e).toFixed(d));
    if (m >= 10) { m /= 10; e += 1; }
    if (e >= -2 && e <= 2) return num(x, d);
    const pot = `10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map(c => SUP[c]).join('')}`;
    return m === 1 ? pot : `${num(m, d)} × ${pot}`;
  }
  const D = {
    hc: 'hc = 1240 eV·nm', ev: '1 eV = 1,6 × 10⁻¹⁹ J', h: 'h = 6,63 × 10⁻³⁴ J·s',
    foton: 'Fotón: E = hf = hc/λ', foto: 'Efecto fotoeléctrico: Kmáx = hf − φ', frena: 'Potencial de frenado: e·V₀ = Kmáx',
    pot: 'Haz de una sola frecuencia: P = N·E', wien: 'Ley de Wien: λmáx·T = 2,9 × 10⁻³ m·K',
    rx: 'Rayos X: λmín = hc/(eV)', laser: 'Láser: E₂ − E₁ = hc/λ', gamma: 'γ = 1/√(1 − v²/c²)', tiempo: 'Δt = γ·Δt₀', largo: 'L = L₀/γ',
    inc: 'Δx·Δp ≥ ħ/2, con ħ = 1,055 × 10⁻³⁴ J·s', mom: 'Cantidad de movimiento: p = m·v', me: 'Masa del electrón: 9,11 × 10⁻³¹ kg', mp: 'Masa del protón: 1,67 × 10⁻²⁷ kg',
  };
  // Cada error es [código, valor, explicación]. `f` escribe el valor; los que se escriben igual que la correcta o que
  // otro, o no son positivos, se descartan. Si faltan para completar cinco, se agregan de `extra` (errores de cuenta).
  function armar(correcto, errores, f) {
    const vistos = new Set([f(correcto)]), out = [];
    const extra = [['FM-CUENTA', correcto * 2, 'Te salió el doble: revisa si multiplicaste por 2 de más.'], ['FM-CUENTA', correcto / 2, 'Te salió la mitad: revisa si dividiste entre 2 de más.'],
      ['FM-CUENTA', correcto * 10, 'Te salió diez veces más: revisa las potencias de 10.'], ['FM-CUENTA', correcto / 10, 'Te salió diez veces menos: revisa las potencias de 10.']];
    for (const [id, v, ex] of errores.concat(extra)) {
      if (out.length >= 4) break;
      if (!Number.isFinite(v) || v <= 0) continue;
      const t = f(v);
      if (vistos.has(t)) continue;
      vistos.add(t);
      out.push({ id, clave: t, texto: t, explicacion: ex, respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? FUENTE : null });
    }
    return { correcta: f(correcto), errores: out, valor: correcto };
  }
  const caso = (correcto, errores, f, o) => Object.assign(armar(correcto, errores, f), o);
  const eV = x => `${num(x)} eV`, nm = x => `${num(x, 0)} nm`;
  const CONSTRUIR = {
    kmax(r) {
      const phi = r.elegir([2.1, 2.2, 2.3, 2.9]), lam = r.elegir([200, 248, 310, 400]), E = HC / lam, K = E - phi;
      return caso(K, [['FE-SIN-PHI', E, 'Esa es la energía del fotón: falta restar la función trabajo.'], ['FE-SUMA', E + phi, 'Sumaste la función trabajo; el electrón la gasta.'],
        ['FE-SOLO-PHI', phi, 'Esa es la función trabajo, lo que se paga.'], ['FE-MEDIO', E - phi / 2, 'Restaste solo la mitad de la función trabajo.']], eV, {
        enunciado: [`Luz de ${lam} nm ilumina un metal de φ = ${num(phi)} eV.`], pregunta: ['¿Cuál es la energía cinética máxima de los electrones?'], datos: [D.hc, D.foto, D.foton],
        solucion: [`El fotón trae 1240/${lam} ≈ ${num(E)} eV.`, `Kmáx ≈ ${num(E)} − ${num(phi)} ≈ ${num(K)} eV`], _datos: { lam, phi } });
    },
    'lambda-umbral'(r) {
      const phi = r.elegir([2, 2.48, 3.1, 4, 4.96]), lam = HC / phi;
      return caso(lam, [['FE-POR', phi * 1240 / 4, 'Multiplicaste en vez de dividir.'], ['FE-MEDIO', lam / 2, 'Usaste el doble de la función trabajo.'], ['FE-SUMA', lam * 2, 'Usaste la mitad de la función trabajo.'],
        ['FT-EV', phi / HC * 1e6, 'Dividiste al revés.']], nm, {
        enunciado: [`Un metal tiene función trabajo de ${num(phi)} eV.`], pregunta: ['¿Cuál es la mayor longitud de onda que le arranca electrones?'], datos: [D.hc, D.foto, D.foton],
        solucion: ['En el umbral el fotón trae justo φ.', `λ₀ = 1240/${num(phi)} ≈ ${num(lam, 0)} nm`], _datos: { phi } });
    },
    frenado(r) {
      const phi = r.elegir([2.1, 2.3, 2.9, 4.3]), lam = r.elegir([150, 200, 248]), E = HC / lam, K = E - phi, v = x => `${num(x)} V`;
      return caso(K, [['FE-SIN-PHI', E, 'Usaste la energía del fotón sin restar φ.'], ['FE-SUMA', E + phi, 'Sumaste φ en vez de restarla.'], ['FE-SOLO-PHI', phi, 'Ese es φ en voltios, no lo que sobra.'], ['FE-MEDIO', K / 2, 'El potencial de frenado es Kmáx entre e, no la mitad.']], v, {
        enunciado: [`Luz de ${lam} nm cae sobre un metal de φ = ${num(phi)} eV en una celda.`], pregunta: ['¿Qué potencial de frenado detiene a los electrones más rápidos?'], datos: [D.hc, D.foto, D.frena],
        solucion: [`Kmáx ≈ 1240/${lam} − ${num(phi)} ≈ ${num(K)} eV.`, `e·V₀ = Kmáx, así que V₀ ≈ ${num(K)} V`], _datos: { lam, phi } });
    },
    'energia-foton'(r) {
      const lam = r.elegir([310, 400, 496, 620, 800]), E = HC / lam * EV, j = x => `${cient(x)} J`;
      return caso(E, [['FT-EV', HC / lam, 'Dejaste la energía en eV como si fueran joules.'], ['FT-SIN-F', HC * lam * EV, 'Multiplicaste hc por λ.'], ['ES-UNIDAD', H * 3e8 / lam, 'Usaste la longitud de onda sin pasar a metros.'], ['ES-UNIDAD', E * 1000, 'Te salió mil veces más: revisa los nanómetros.']], j, {
        enunciado: [`Una luz tiene longitud de onda de ${lam} nm.`], pregunta: ['¿Cuántos joules trae cada fotón?'], datos: [D.hc, D.ev, D.foton],
        solucion: [`En eV: 1240/${lam} ≈ ${num(HC / lam)}.`, `E ≈ ${cient(E)} J`], _datos: { lam } });
    },
    'por-segundo'(r) {
      const lam = r.elegir([405, 450, 532, 620, 650]), Pm = r.elegir([1, 2, 5, 10]), E = HC / lam * EV, N = Pm * 1e-3 / E;
      return caso(N, [['FT-EV', Pm * 1e-3 / (HC / lam), 'Dividiste entre la energía en eV sin pasarla a joules.'], ['FT-SIN-F', Pm * 1e-3 * E, 'Multiplicaste la potencia por la energía.'], ['FT-EV', Pm / E, 'Usaste milivatios como si fueran vatios.'], ['ES-UNIDAD', N / 1000, 'Pasaste mal los milivatios: te salió mil veces menos.']], x => cient(x), {
        enunciado: [`Un láser de ${lam} nm emite ${Pm} mW.`], pregunta: ['¿Cuántos fotones emite cada segundo?'], datos: [D.hc, D.ev, D.pot, D.foton],
        solucion: [`Cada fotón: E ≈ ${cient(E)} J.`, `N = P/E ≈ ${cient(N)} por segundo`], _datos: { lam, Pm } });
    },
    'razon-fotones'(r) {
      const [a, b] = r.elegir([[400, 600], [500, 750], [400, 800], [450, 630], [600, 400], [700, 420]]), k = a / b, x = t => (num(t) === '1' ? '1 vez' : `${num(t)} veces`);
      return caso(k, [['FT-AZUL', b / a, 'Invertiste la razón: a menor energía por fotón, más fotones.'], ['FT-IGUAL', 1, 'Con fotones de distinta energía, el número no puede ser igual.'], ['FM-CUENTA', k * k, 'Elevaste la razón al cuadrado.'], ['FM-CUENTA', (a + b) / a, 'Sumaste las longitudes de onda.']], x, {
        enunciado: [`Dos láseres emiten la misma potencia: el primero de ${a} nm y el segundo de ${b} nm.`], pregunta: ['¿Cuántas veces tantos fotones emite el primero respecto del segundo?'], datos: [D.pot, D.foton],
        solucion: ['La energía de un fotón es inversa a λ, así que N crece con λ.', `N₁/N₂ = ${a}/${b} ≈ ${num(k)} veces`], _datos: { a, b } });
    },
    pico(r) {
      const T = r.elegir([1450, 2000, 2900, 3625, 5000, 5800, 10000]), l = 2.9e6 / T;
      return caso(l, [['CN-CELSIUS', 2.9e6 / (T - 273), 'Usaste °C donde van kelvin.'], ['FM-CUENTA', l / 2, 'Dividiste entre el doble de la temperatura.'], ['CN-POR', T * 2.9, 'Multiplicaste por b en vez de dividir.'], ['FM-CUENTA', l * 2, 'Dividiste entre la mitad de la temperatura.']], nm, {
        enunciado: [`Un cuerpo negro está a ${T} K.`], pregunta: ['¿En qué longitud de onda está el pico de su radiación?'], datos: [D.wien],
        solucion: ['Wien: λmáx = b/T, con b = 2,9 × 10⁶ nm·K.', `λmáx = 2,9 × 10⁶/${T} ≈ ${num(l, 0)} nm`], _datos: { T } });
    },
    temperatura(r) {
      const l = r.elegir([290, 400, 500, 580, 1000, 1450, 2900]), T = 2.9e6 / l, k = x => `${num(x, 0)} K`;
      return caso(T, [['CN-CELSIUS', T - 273, 'Diste la temperatura en °C.'], ['CN-POR', l * 2.9, 'Multiplicaste en vez de dividir.'], ['ES-UNIDAD', T * 1000, 'Te salió mil veces más.'], ['FM-CUENTA', T / 2, 'Te salió la mitad: revisa la división.']], k, {
        enunciado: [`El pico de la radiación de un cuerpo negro está en ${l} nm.`], pregunta: ['¿A qué temperatura está?'], datos: [D.wien],
        solucion: ['Se despeja T = b/λmáx.', `T = 2,9 × 10⁶/${l} ≈ ${num(T, 0)} K`], _datos: { l } });
    },
    'paquete-pico'(r) {
      const T = r.elegir([2000, 2900, 4000, 5000, 5800, 6000, 10000]), l = 2.9e6 / T, E = HC / l;
      return caso(E, [['CN-CELSIUS', HC / (2.9e6 / (T - 273)), 'Usaste °C en la ley de Wien.'], ['FM-CUENTA', T / HC, 'Dividiste la temperatura entre hc.'], ['ES-UNIDAD', HC / T, 'Usaste la temperatura como si fuera la longitud de onda.'], ['FM-CUENTA', E * 2, 'Te salió el doble: revisa hc/λ.']], eV, {
        enunciado: [`Un cuerpo negro está a ${T} K.`], pregunta: ['¿Qué energía tiene un fotón de la longitud de onda de su pico?'], datos: [D.wien, D.hc, D.foton],
        solucion: [`El pico: λmáx ≈ ${num(l, 0)} nm.`, `E = 1240/λmáx ≈ ${num(E)} eV`], _datos: { T } });
    },
    borde(r) {
      const kv = r.elegir([15, 20, 25, 40, 50, 80, 100]), l = HC / kv, pm = x => `${num(x, 1)} pm`;
      return caso(l, [['RX-UNIDAD', l * 1000, 'Olvidaste que son kilovoltios.'], ['RX-POR', HC * kv / 1000, 'Multiplicaste en vez de dividir.'], ['LS-DOBLE', l / 2, 'Usaste el doble de la energía del electrón.'], ['FM-CUENTA', l * 2, 'Usaste la mitad de la energía del electrón.']], pm, {
        enunciado: [`Un tubo de rayos X funciona con ${kv} kV.`], pregunta: ['¿Cuál es la longitud de onda mínima de sus rayos X?'], datos: [D.hc, D.rx],
        solucion: ['El electrón puede dar toda su energía a un fotón.', `λmín = 1240/${kv * 1000} nm ≈ ${num(l, 1)} pm`], _datos: { kv } });
    },
    'salto-laser'(r) {
      const dE = r.elegir([1.17, 1.55, 1.96, 2.33, 2.76, 3.1]), l = HC / dE;
      return caso(l, [['LS-DOBLE', l / 2, 'Usaste el doble de la energía del salto.'], ['RX-POR', HC * dE, 'Multiplicaste hc por la energía.'], ['ES-INVERSA', dE / HC * 1e6, 'Dividiste al revés.'], ['FM-CUENTA', l * 2, 'Usaste la mitad de la energía del salto.']], nm, {
        enunciado: [`En un láser, los átomos bajan de un nivel a otro con ${num(dE)} eV de diferencia.`], pregunta: ['¿Qué longitud de onda emiten?'], datos: [D.hc, D.laser],
        solucion: ['La energía del salto va entera a un fotón.', `λ = 1240/${num(dE)} ≈ ${num(l, 0)} nm`], _datos: { dE } });
    },
    voltaje(r) {
      const lp = r.elegir([15.5, 24.8, 31, 41.33, 62, 124]), kv = HC / lp, v = x => `${num(x, x < 1 ? 2 : 0)} kV`;
      return caso(kv, [['RX-UNIDAD', kv / 1000, 'Tomaste los picómetros como si fueran nanómetros.'], ['RX-POR', lp * 1.24, 'Multiplicaste en vez de dividir.'], ['LS-DOBLE', kv / 2, 'Partiste de la mitad de la energía.'], ['FM-CUENTA', kv * 2, 'Partiste del doble de la energía.']], v, {
        enunciado: [`El espectro de un tubo de rayos X empieza en ${num(lp)} pm.`], pregunta: ['¿Qué voltaje usa el tubo?'], datos: [D.hc, D.rx],
        solucion: [`Con λmín en nm: eV = 1240/${num(lp / 1000, 5)}.`, `V ≈ ${num(kv, 0)} kV`], _datos: { lp } });
    },
    dilata(r) {
      const [b, bt] = r.elegir([[0.6, '0,6'], [0.8, '0,8'], [0.28, '0,28'], [0.96, '0,96']]), g = 1 / Math.sqrt(1 - b * b), t0 = r.elegir([7, 14, 21, 28, 35, 42]), t = g * t0, a = x => `${num(x)} años`;
      return caso(t, [['RE-INVERSO', t0 / g, 'Dividiste entre γ: así se acortan las longitudes.'], ['RE-CUADRADO', t0 * g * g, 'Multiplicaste dos veces por γ.'], ['RE-SIN-GAMMA', t0, 'Ese es el tiempo propio, el de la nave.'], ['FM-CUENTA', t0 * (1 + b), 'γ no se suma a la rapidez; se calcula con la raíz.']], a, {
        enunciado: [`Una nave viaja a ${bt}c respecto de la Tierra. En su reloj pasan ${t0} años.`], pregunta: ['¿Cuánto pasa para un observador en la Tierra?'], datos: [D.gamma, D.tiempo],
        solucion: [`γ ≈ ${num(g, 3)}.`, `Δt = γ·Δt₀ ≈ ${num(t)} años`], _datos: { b, t0 } });
    },
    contrae(r) {
      const [b, bt] = r.elegir([[0.6, '0,6'], [0.8, '0,8'], [0.28, '0,28'], [0.96, '0,96']]), g = 1 / Math.sqrt(1 - b * b), L0 = r.elegir([25, 50, 75, 100, 125, 250]), L = L0 / g, m = x => `${num(x)} m`;
      return caso(L, [['RE-INVERSO', L0 * g, 'Multiplicaste por γ: así se alargan los tiempos.'], ['RE-CUADRADO', L0 / (g * g), 'Dividiste dos veces entre γ.'], ['RE-SIN-GAMMA', L0, 'Ese es el largo propio, el de la nave.'], ['FM-CUENTA', L0 * (1 - b), 'La longitud no baja en la proporción de la rapidez.']], m, {
        enunciado: [`Una nave de ${L0} m (medida en reposo) pasa a ${bt}c.`], pregunta: ['¿Qué longitud le mide un observador en tierra?'], datos: [D.gamma, D.largo],
        solucion: [`γ ≈ ${num(g, 3)}.`, `L = L₀/γ ≈ ${num(L)} m`], _datos: { b, L0 } });
    },
    rapidez(r) {
      const [gn, gd, b] = r.elegir([[5, 4, 0.6], [5, 3, 0.8], [25, 24, 0.28], [25, 7, 0.96], [13, 12, 5 / 13], [13, 5, 12 / 13], [17, 8, 15 / 17], [17, 15, 8 / 17]]), g = gn / gd, c = x => `${num(x, 2)}c`;
      return caso(b, [['RE-INVERSO', 1 / g, 'Tomaste 1/γ como si fuera la rapidez.'], ['RE-CUADRADO', b * b, 'Olvidaste sacar la raíz.'], ['RE-RESTA', g - 1, 'Restaste 1 a γ: eso no es una rapidez.'], ['FM-CUENTA', 1 - 1 / g, 'Restaste 1/γ sin elevar al cuadrado.'], ['FM-CUENTA', (1 + b) / 2, 'Promediaste sin usar la fórmula.']], c, {
        enunciado: [`Para el laboratorio, un muón en vuelo vive ${gn}/${gd} veces lo que vive en reposo.`], pregunta: ['¿A qué rapidez se mueve?'], datos: [D.gamma, D.tiempo],
        solucion: [`La razón de vidas es γ = ${gn}/${gd}.`, `v/c = √(1 − 1/γ²) ≈ ${num(b)}`], _datos: { gn, gd } });
    },
    'delta-p'(r) {
      const x = r.elegir([0.2, 0.4, 0.8, 3, 4, 6]), dp = HBAR / (2 * x * 1e-9), f = v => `${cient(v)} kg·m/s`;
      return caso(dp, [['IN-SIN-2', 2 * dp, 'Olvidaste el 2 de ħ/2.'], ['IN-H', dp * 2 * Math.PI, 'Usaste h en vez de ħ.'], ['FM-CUENTA', dp / 2, 'Dividiste dos veces entre 2: el piso es ħ/2, no ħ/4.'], ['IN-DIRECTA', HBAR * x * 1e-9 / 2, 'Multiplicaste por Δx en vez de dividir.']], f, {
        enunciado: [`Una partícula se ubica con Δx = ${num(x)} nm.`], pregunta: ['¿Cuál es la menor dispersión de su cantidad de movimiento?'], datos: [D.inc],
        solucion: ['El producto Δx·Δp tiene un mínimo ħ/2.', `Δp ≥ ħ/(2Δx) ≈ ${cient(dp)} kg·m/s`], _datos: { x } });
    },
    'delta-v'(r) {
      const x = r.elegir([0.1, 0.5, 1, 2, 5]), [m, que, dm] = r.elegir([[ME, 'un electrón', D.me], [MP, 'un protón', D.mp]]), v = HBAR / (2 * m * x * 1e-9), f = t => `${cient(t)} m/s`;
      return caso(v, [['IN-SIN-2', 2 * v, 'Olvidaste el 2 de ħ/2.'], ['IN-H', v * 2 * Math.PI, 'Usaste h en vez de ħ.'], ['IN-SIN-MASA', v * m, 'Ese es Δp: falta dividir entre la masa.'], ['FM-CUENTA', v / 2, 'Te salió la mitad.']], f, {
        enunciado: [`Se ubica ${que} con Δx = ${num(x)} nm.`], pregunta: ['¿Cuál es la menor dispersión de su velocidad?'], datos: [D.inc, D.mom, dm],
        solucion: ['Δp mínima y luego se divide entre la masa.', `Δv ≥ ħ/(2mΔx) ≈ ${cient(v)} m/s`], _datos: { x, m } });
    },
    'delta-x'(r) {
      const dv = r.elegir([1000, 5000, 20000, 1e5, 5e5]), [m, que, dm] = r.elegir([[ME, 'un electrón', D.me], [MP, 'un protón', D.mp]]), x = HBAR / (2 * m * dv), f = t => `${cient(t)} m`;
      return caso(x, [['IN-SIN-2', 2 * x, 'Olvidaste el 2 de ħ/2.'], ['IN-H', x * 2 * Math.PI, 'Usaste h en vez de ħ.'], ['IN-SIN-MASA', HBAR / (2 * dv), 'Olvidaste la masa.'], ['FM-CUENTA', x * 10, 'Te salió diez veces más: revisa las potencias de 10.'], ['FM-CUENTA', x / 2, 'Te salió la mitad.']], f, {
        enunciado: [`Se quiere que ${que} tenga Δv no mayor que ${cient(dv)} m/s.`], pregunta: ['¿Cuál es la menor Δx que lo permite?'], datos: [D.inc, D.mom, dm],
        solucion: ['Se despeja Δx con Δp = mΔv.', `Δx ≥ ħ/(2mΔv) ≈ ${cient(x)} m`], _datos: { dv, m } });
    },
  };
  const TIPOS_POR_IDEA = {
    fotoelectrico: ['kmax', 'lambda-umbral', 'frenado'],
    fotones: ['energia-foton', 'por-segundo', 'razon-fotones'],
    'cuerpo-negro': ['pico', 'temperatura', 'paquete-pico'],
    'rayos-x-laser': ['borde', 'salto-laser', 'voltaje'],
    relatividad: ['dilata', 'contrae', 'rapidez'],
    incertidumbre: ['delta-p', 'delta-v', 'delta-x'],
  };
  const IDEA_DE = {}, NIVEL = {};
  for (const [i, l] of Object.entries(TIPOS_POR_IDEA)) l.forEach((t, k) => { IDEA_DE[t] = i; NIVEL[t] = k + 1; });
  const VARS = {};
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const construir = (tipo, rng) => CONSTRUIR[tipo](rng);
  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'kmax', 'papel-2': 'energia-foton', 'papel-3': 'pico', 'papel-4': 'borde', 'papel-5': 'contrae', 'papel-6': 'delta-v', 'papel-7': 'frenado', 'papel-8': 'rapidez' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    const o = construir(tipo, rng);
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: o.errores, rng });
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: VARS, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, unidad: '' }, _datos: Object.assign({ idea, tipo, nivel: NIVEL[tipo] }, o._datos) };
  }
  return { id: ID, titulo: 'Física moderna', generar, construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
