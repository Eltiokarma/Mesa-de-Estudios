/*
 * Escenas 3D del efecto fotoeléctrico (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Luz que
 * arranca electrones» (fisica.fisica-moderna) en lo que dibuja la pieza «fis-foto-3d» y en lo que miden su lectura y sus
 * retos. La física sale del motor de plantillas/fisica-moderna/motor.js (emitir, fototubo, electron, colorLuz:
 * regla 1), con hf calculada con las constantes de la unidad; aquí solo se ubican los objetos. Sin DOM: window.Fotoelectrico3D o require('./fotoelectrico3d.js').
 *
 *   escena({ caso, f, b, t }) → { datos, E, ... }
 *     caso  'tres'     una lámpara sobre tres placas: sodio, zinc y platino
 *           'reflector' una placa de sodio con un reflector verde (6 × 10¹⁴ Hz, brillo b) y una lamparita de frecuencia f: los dos
 *                      arrancan electrones; el reflector, muchos y lentos. (Hasta el 22 dic era un reflector rojo bajo el umbral:
 *                      era el caso de la Predice de la idea 1, y la mesa no lo muestra.)
 *           'zinc'     una placa de zinc sobre un electroscopio con carga negativa: si salen electrones, se cierra
 *           'freno'    un tubo de vidrio con placa de sodio y una pila de 1,5 V al revés, que frena a los electrones
 *           'sensor'   el sensor de una faja: un rayo de luz, una celda de cesio y una caja que lo corta al pasar
 *     f     frecuencia de la lámpara, en 10¹⁴ Hz; b brillo (cuántos fotones llegan); t instante de la vuelta, de 0 a T (s)
 *
 * El dibujo va en cámara lenta y fuera de escala. Se dibuja un electrón por fotón que alcanza; en un metal real la mayoría de los
 * fotones no arranca ninguno. Cada electrón sale con una fracción fija (REPARTO) de la Kmáx y avanza con rapidez
 * proporcional a √K. Coordenadas: x a la derecha, y arriba, z hacia el que mira. Las columnas de energía miden K_E por eV.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/fisica-moderna/motor.js') : () => root.MotorFisicaModerna;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Fotoelectrico3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['tres', 'reflector', 'zinc', 'freno', 'sensor'];
  const PHI = { sodio: 2.3, zinc: 4.3, platino: 5.6, cesio: 2.1 };
  // Las constantes de contenido/teoria/fisica/fisica-moderna.js: así hf sale igual en todas las mesas de la unidad.
  const H = 6.63e-34, EV = 1.6e-19, C = 3e8;
  const F_REFLECTOR = 6, V_PILA = 1.5, T = 4, VIAJE = 0.7, VEL = 0.8, K_E = 0.3, MESA = -1.2;
  const REPARTO = [1, 0.55, 0.8, 0.35];
  const CARGA = 12;                         // electrones de más que se dibujan en el electroscopio al empezar
  const ANG_LAMINAS = 38;                   // grados que abre cada laminilla con toda la carga
  const UV = '#c3b2ff';                     // el ultravioleta no se ve: se pinta lila claro
  // El mismo redondeo de Kit.formatear (medio hacia arriba, con holgura): el rótulo y la lectura dan el mismo número.
  const f_ = (x, d = 2) => (Math.round(x * 10 ** d * (1 + 1e-12)) / 10 ** d).toString().replace('-', '−').replace('.', ',');
  const eV = x => `${f_(x)} eV`;
  const mezcla = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  const mas = (p, q, k = 1) => p.map((x, i) => x + q[i] * k);
  const unit = v => { const L = Math.hypot(...v); return v.map(x => x / L); };
  const mod = (x, m) => ((x % m) + m) % m;
  const hex = c => '#' + [c.r, c.g, c.b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  function luz(f) {
    const lambda = C / (f * 1e14) * 1e9, c = motor().colorLuz(lambda);
    return { E: H * f * 1e14 / EV, lambda, color: c ? hex(c) : UV, visible: !!c };
  }
  const kmax = (E, phi) => { const k = motor().emitir(E, phi, 1); return k === null ? 0 : k; };
  const sale = (E, phi) => motor().emitir(E, phi, 1) !== null;

  // Un chorro de n fotones que salen de `de` y llegan a los puntos de una placa; los electrones que arrancan.
  //   o = { n, luz, de, puntos, phi, normal, tope, desfase, una (sin repetir: cada fotón sale una vez por vuelta),
  //         pasa(tCruce) → si el fotón pasa, corte (fracción del camino donde podría cortarse), vuelo(K, edad, punto) }
  function chorro(o, t, fotones, electrones) {
    let salidos = 0;
    for (let i = 0; i < o.n; i++) {
      const t0 = o.una ? i * (T - VIAJE - 0.2) / o.n : (i + (o.desfase || 0)) * T / o.n;
      const edad = o.una ? t - t0 : mod(t - t0, T), p = o.puntos[i % o.puntos.length], u = REPARTO[i % 4];
      const pasa = !o.pasa || o.pasa(mod(t0 + VIAJE * o.corte, T));
      fotones.push({ en: mezcla(o.de, p, Math.max(0, Math.min(1, edad / VIAJE))), dir: unit(mas(p, o.de, -1)), color: o.luz.color, lambda: o.luz.lambda,
        ver: edad >= 0 && edad < VIAJE * (pasa ? 1 : o.corte) });
      const K = motor().emitir(o.luz.E, o.phi, u), e = edad - VIAJE, vive = K !== null && pasa && e >= 0;
      if (vive) salidos++;
      let en = p, ver = false;
      if (vive && o.vuelo) { const r = o.vuelo(K, e, p); en = r.en; ver = r.ver; }
      else if (vive) {
        const d = VEL * Math.sqrt(K) * e, ang = i * 2.4, lado = Math.abs(o.normal[0]) > 0.9 ? [0, 0, 1] : [1, 0, 0];
        const otro = [o.normal[1] * lado[2] - o.normal[2] * lado[1], o.normal[2] * lado[0] - o.normal[0] * lado[2], o.normal[0] * lado[1] - o.normal[1] * lado[0]];
        const dir = unit(mas(mas(o.normal, lado, 0.35 * Math.cos(ang)), otro, 0.35 * Math.sin(ang)));
        en = mas(p, dir, d); ver = d < o.tope;
      }
      electrones.push({ en, ver });
    }
    return salidos;
  }
  // Puntos repartidos en una placa de centro c y ejes a, b.
  const REJA = [[0, 0], [0.5, 0.45], [-0.55, 0.3], [0.35, -0.5], [-0.4, -0.45], [0.6, -0.05]];
  const puntos = (c, a, b) => REJA.map(([p, q]) => mas(mas(c, a, p), b, q));
  const columna = (metal, E, x, z) => ({ en: [x, MESA, z], phi: PHI[metal], E, k: kmax(E, PHI[metal]), alto: K_E });
  const rotPhi = (c, texto, d) => ({ en: mas([c.en[0], MESA + c.phi * K_E * 0.5, c.en[2]], d || [0, 0, 0]), texto, color: 'c-i' });
  const rotK = (c, d) => (c.k > 0 ? [{ en: mas([c.en[0], MESA + c.E * K_E + 0.2, c.en[2]], d || [0, 0, 0]), texto: `Kmáx = ${eV(c.k)}`, color: 'c-o' }] : []);

  // ---------- 1. Tres metales bajo la misma lámpara ----------
  const INCL = 35 * Math.PI / 180, N_TRES = [0, Math.cos(INCL), Math.sin(INCL)], EJE_TRES = [0, Math.sin(INCL), -Math.cos(INCL)];
  function tres({ f, b, t }) {
    const L = luz(f), de = [0, 1.55, 0.95], fotones = [], electrones = [], placas = [], columnas = [], salen = [];
    ['sodio', 'zinc', 'platino'].forEach((metal, i) => {
      const x = (i - 1) * 1.38, c = [x, MESA + 0.42, 0.45];
      placas.push({ en: c, tam: [0.95, 0.07, 0.75], rx: INCL, metal });
      columnas.push(columna(metal, L.E, x, -0.75));
      chorro({ n: 2 * b, luz: L, de, puntos: puntos(mas(c, N_TRES, 0.05), [0.42, 0, 0], EJE_TRES.map(q => q * 0.32)), phi: PHI[metal], normal: N_TRES, tope: 1.5, desfase: i / 3 }, t, fotones, electrones);
      if (sale(L.E, PHI[metal])) salen.push(metal);
    });
    // Tres columnas juntas: sus rótulos van sin «eV» para que quepan a 360 px (la unidad la dice hf).
    const etiquetas = [{ en: [0.95, 1.6, 0.95], texto: `hf = ${eV(L.E)}`, color: 'c-h' }];
    columnas.forEach((c, i) => {
      etiquetas.push({ en: [c.en[0], MESA - 0.02, 1.05], texto: placas[i].metal }, rotPhi(c, `φ = ${f_(c.phi, 1)}`, [0, 0.1, 0.2]));
      if (c.k > 0) etiquetas.push({ en: [c.en[0] - (i ? 0 : 0.12), MESA + c.E * K_E + (i ? 0.18 : 0.42), c.en[2]], texto: `Kmáx ${f_(c.k)}`, color: 'c-o' });
    });
    return { E: L.E, salen, datos: { placas, columnas, fotones, electrones, etiquetas, lamparas: [{ en: de, hacia: [0, MESA + 0.3, 0.3], r: 0.3, haz: 1.5, color: L.color }],
      alt: `Una lámpara con fotones de ${eV(L.E)} ilumina placas de sodio, zinc y platino: ${salen.length ? `salen electrones de ${salen.join(', ')}` : 'no salen electrones de ninguna'}.` } };
  }

  // ---------- 2. Reflector verde contra lamparita ----------
  // Dos columnas con Kmáx: sus rótulos van separados y sin «eV», como en los tres metales, para que quepan a 360 px.
  const kCorto = (c, d) => rotK(c, d).map(e => Object.assign(e, { texto: `Kmáx ${f_(c.k)}` }));
  function reflector({ f, b, t }) {
    const R = luz(F_REFLECTOR), L = luz(f), fotones = [], electrones = [], c = [0, MESA + 0.32, 0.45], n = [0, 1, 0];
    const deR = [-1.45, 0.95, 0.6], deL = [1.5, 0.75, 0.6];
    const placa = { en: c, tam: [2.6, 0.08, 1.1], rx: 0, metal: 'sodio' };
    const eR = chorro({ n: 6 * b, luz: R, de: deR, puntos: puntos([-0.6, c[1] + 0.05, 0.45], [0.55, 0, 0], [0, 0, 0.4]), phi: PHI.sodio, normal: n, tope: 1.5 }, t, fotones, electrones);
    const eL = chorro({ n: 3, luz: L, de: deL, puntos: puntos([0.7, c[1] + 0.05, 0.45], [0.35, 0, 0], [0, 0, 0.3]), phi: PHI.sodio, normal: n, tope: 1.5, desfase: 0.5 }, t, fotones, electrones);
    const c1 = columna('sodio', R.E, -0.75, -0.8), c2 = columna('sodio', L.E, 0.75, -0.8), k = c2.k;
    return { E: L.E, Ereflector: R.E, k, kReflector: c1.k, deReflector: eR, deLampara: eL, salen: sale(L.E, PHI.sodio) ? ['lamparita'] : [], datos: {
      placas: [placa], columnas: [c1, c2], fotones, electrones,
      lamparas: [{ en: deR, hacia: [-0.6, c[1], 0.45], r: 0.42, haz: 0.62, color: R.color, grande: true }, { en: deL, hacia: [0.7, c[1], 0.45], r: 0.17, haz: 0.4, color: L.color }],
      etiquetas: [{ en: [-1.3, 1.65, 0.6], texto: `verde: hf = ${eV(R.E)}`, color: 'c-h' }, { en: [1.4, 1.2, 0.6], texto: `hf = ${eV(L.E)}`, color: 'c-h' },
        { en: [0, MESA - 0.02, 1.15], texto: 'sodio' }, rotPhi(c1, 'φ = 2,3 eV', [0, 0, 0.1])].concat(kCorto(c1, [-0.6, -0.1, 0]), kCorto(c2, [0.6, 0.3, 0])),
      alt: `Un reflector verde de brillo ${b} (fotones de ${eV(R.E)}) y una lamparita (fotones de ${eV(L.E)}) iluminan una placa de sodio: el reflector arranca muchos electrones con Kmáx = ${eV(c1.k)}; la lamparita ${k > 0 ? `arranca pocos, con Kmáx = ${eV(k)}` : 'no arranca ninguno'}.` } };
  }

  // ---------- 3. La placa de zinc sobre el electroscopio ----------
  function zinc({ f, b, t }) {
    const L = luz(f), fotones = [], electrones = [], c = [-0.35, 0.42, 0.2], de = [1.35, 1.35, 0.9], n = [0, 1, 0];
    const salidos = chorro({ n: 3 * b, una: true, luz: L, de, puntos: puntos(mas(c, [0, 0.05, 0]), [0.42, 0, 0], [0, 0, 0.42]), phi: PHI.zinc, normal: n, tope: 1.3 }, t, fotones, electrones);
    const col = columna('zinc', L.E, -1.8, -0.7), carga = 1 - salidos / CARGA;
    return { E: L.E, k: col.k, salen: col.k > 0 ? ['zinc'] : [], salidos, carga, angulo: ANG_LAMINAS * carga, datos: {
      placas: [{ en: c, tam: [1.15, 0.07, 1.15], redonda: true, rx: 0, metal: 'zinc' }], columnas: [col], fotones, electrones, laminas: { en: [-0.35, -0.35, 0.2], angulo: ANG_LAMINAS * carga },
      lamparas: [{ en: de, hacia: c, r: 0.25, haz: 0.5, color: L.color }],
      etiquetas: [{ en: [1.3, 1.8, 0.9], texto: `hf = ${eV(L.E)}`, color: 'c-h' }, { en: [0.5, 0.2, 0.5], texto: 'zinc' }, rotPhi(col, 'φ = 4,3 eV', [0, 0, 0.15])].concat(rotK(col)),
      alt: `Una lámpara con fotones de ${eV(L.E)} ilumina una placa de zinc sobre un electroscopio con carga negativa: ${col.k > 0 ? `salen electrones y las laminillas se cierran (ahora, ${f_(ANG_LAMINAS * carga, 0)}° cada una)` : 'no sale ningún electrón y las laminillas siguen abiertas'}.` } };
  }

  // ---------- 4. El tubo con la pila que frena ----------
  const TUBO = { x0: -1.3, x1: 1.3, y: 0.35, z: 0 };
  function freno({ f, b, t }) {
    const L = luz(f), fotones = [], electrones = [], de = [0.1, 1.75, 1.3], largo = TUBO.x1 - TUBO.x0, M = motor();
    const vuelo = (K, e, p) => {
      const r = M.electron(K, -V_PILA, e * 1.25), fin = r.llega ? r.tLlega : r.tVuelve;
      return { en: [p[0] + r.x * largo, p[1], p[2]], ver: fin === null || e * 1.25 < fin };
    };
    chorro({ n: 4 * b, luz: L, de, puntos: puntos([TUBO.x0 + 0.04, TUBO.y, TUBO.z], [0, 0.32, 0], [0, 0, 0.3]), phi: PHI.sodio, normal: [1, 0, 0], vuelo }, t, fotones, electrones);
    // El motor recibe λ y usa hc = 1240 eV·nm: se le pasa la λ que da esta misma energía hf.
    const lam = M.constantes().hc / L.E, r = M.fototubo({ lambda: lam, phi: PHI.sodio, P: b, V: -V_PILA }), libre = M.fototubo({ lambda: lam, phi: PHI.sodio, P: b, V: 0 });
    const col = columna('sodio', L.E, -1.75, -0.8), llega = r.I > 0, fraccion = libre.I > 0 ? r.I / libre.I : 0;
    return { E: L.E, k: col.k, V0: col.k, llega, fraccion, salen: col.k > 0 ? ['sodio'] : [], datos: {
      placas: [{ en: [TUBO.x0, TUBO.y, 0], tam: [0.07, 0.95, 0.85], rx: 0, metal: 'sodio' }], columnas: [col], fotones, electrones, aguja: fraccion * 100 - 50,
      lamparas: [{ en: de, hacia: [TUBO.x0, TUBO.y, 0], r: 0.25, haz: 0.42, color: L.color }],
      etiquetas: [{ en: [0.95, 1.98, 1.3], texto: `hf = ${eV(L.E)}`, color: 'c-h' }, { en: [-0.12, MESA + 0.6, 0.9], texto: 'pila: 1,5 V al revés' }, { en: [1.35, 1.08, 0], texto: 'colector' },
        rotPhi(col, 'φ = 2,3 eV', [0.1, -0.15, 0.1])].concat(rotK(col, [-0.45, 0.08, 0.5])),
      alt: `Un tubo de vidrio con una placa de sodio iluminada por fotones de ${eV(L.E)} y una pila de 1,5 V conectada al revés: ${!col.k ? 'no sale ningún electrón' : llega ? `los electrones más rápidos (Kmáx = ${eV(col.k)}) llegan al colector` : `salen electrones (Kmáx = ${eV(col.k)}), pero todos dan la vuelta`}.` } };
  }

  // ---------- 5. El sensor de la faja ----------
  const CAJA = 0.7, zCaja = t => -1.5 + 3 * mod(t, T) / T, corta = t => Math.abs(zCaja(t)) < CAJA / 2 + 0.05;
  function sensor({ f, b, t }) {
    const L = luz(f), fotones = [], electrones = [], y = 0.1, de = [-1.55, y, 0], px = 1.5;
    chorro({ n: 6 * b, luz: L, de, puntos: puntos([px, y, 0], [0, 0.16, 0], [0, 0, 0.16]), phi: PHI.cesio, normal: [-0.35, 1, 0].map(q => q / Math.hypot(0.35, 1)), tope: 0.75, corte: 0.5, pasa: tc => !corta(tc) }, t, fotones, electrones);
    const k = kmax(L.E, PHI.cesio), sirve = k > 0, tapado = corta(t), col = columna('cesio', L.E, -1.15, -1.05);
    return { E: L.E, k, sirve, tapado, corriente: sirve && !tapado, salen: sirve ? ['cesio'] : [], datos: {
      placas: [{ en: [px + 0.04, y, 0], tam: [0.07, 0.5, 0.5], rx: 0, metal: 'cesio' }], columnas: [col], fotones, electrones, caja: { en: [0, MESA + 0.72, zCaja(t)], lado: CAJA },
      foco: sirve && !tapado, lamparas: [{ en: de, hacia: tapado ? [-CAJA / 2, y, 0] : [px, y, 0], r: 0.2, haz: 0.18, color: L.color }],
      etiquetas: [{ en: [-1.45, MESA + 0.12, 0.35], texto: `hf = ${eV(L.E)}`, color: 'c-h' }, { en: [1.4, MESA + 0.12, 0.4], texto: 'celda de cesio' }, rotPhi(col, 'φ = 2,1 eV', [0, 0, 0.15])].concat(rotK(col)),
      alt: `Un rayo de luz (fotones de ${eV(L.E)}) cruza una faja hasta una celda de cesio: ${!sirve ? 'la luz no arranca electrones y el sensor no funciona' : tapado ? 'la caja corta la luz y la corriente se detiene' : 'la luz llega, salen electrones y hay corriente'}.` } };
  }

  const ARMAR = { tres, reflector, zinc, freno, sensor };
  const VISTA = { tres: { giro: -14, inclinacion: 16 }, reflector: { giro: -18, inclinacion: 18 }, zinc: { giro: -14, inclinacion: 12 }, freno: { giro: 24, inclinacion: 14 }, sensor: { giro: -26, inclinacion: 24 } };
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'tres', r = ARMAR[caso]({ f: val.f, b: val.b, t: val.t || 0 });
    r.caso = caso;
    Object.assign(r.datos, { escena: caso, caso, vista: VISTA[caso], distancia: caso === 'sensor' ? 8.8 : 8.5 });
    return r;
  }
  return { escena, luz, corta, CASOS, PHI, F_REFLECTOR, V_PILA, T, VIAJE, K_E, MESA, TUBO, CARGA, ANG_LAMINAS };
});
