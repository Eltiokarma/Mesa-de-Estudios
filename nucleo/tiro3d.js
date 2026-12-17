/*
 * El patio de los lanzamientos (Mesa 2.0, 17 dic 2026; docs/3d.md): convierte los valores de la mesa 3D de
 * fisica.movimiento-parabolico-y-circular en lo que dibuja la pieza «fis-patio-3d» y en lo que miden su lectura y sus
 * retos. Toda la física sale del motor de plantillas/tiro-parabolico (proyectil, regla 1): aquí solo se elige el
 * escenario, se recorta lo que sale del cuadro y se ubican las marcas. Así la figura, la lectura y los retos usan el
 * mismo número. Sin DOM: funciona en el navegador (window.Tiro3D, con MotorTiro ya cargado por `requiere`) y en Node.
 *
 *   escena({ caso, v0, ang, t }) → { datos, t, x, y, vx, vy, enAire, vuela, tSubida, tVuelo, alcance, H, cae, acierta,
 *                                   enCima, sale, gemela }
 *     caso  uno de CASOS: 'azotea' (sale de lado desde 20 m), 'cancha' (desde el suelo), 'dos' (desde el suelo, con
 *           una segunda pelota al ángulo complementario), 'balcon' (desde 15 m, con ángulo) y 'canasta' (desde las
 *           manos, a 2 m, hacia un aro a 3,05 m de alto y 7 m de distancia)
 *     v0    rapidez de salida (m/s); ang, ángulo sobre la horizontal (grados; 37° y 53° con los valores de academia);
 *           t, segundos desde que sale (después de caer, la pelota espera en el piso)
 *   Desde el suelo, a 0° la pelota no vuela (vuela: false): rueda y no hay tiro que mostrar.
 *
 * Coordenadas en metros: x hacia adelante (desde el pie del lanzador), y hacia arriba (el piso en y = 0), z hacia el
 * que mira. Las marcas de las dos sombras van cada `dt` segundos del caso: en el piso (x, avance parejo) y en la pared
 * de medir, detrás del lanzador (y, sube y baja cada vez más lento cerca de la cima).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/tiro-parabolico/motor.js') : () => root.MotorTiro;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Tiro3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const f = (x, d = 1) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const TMAX = 6;           // el reloj de la mesa va de 0 a 6 s
  const N = 64;             // puntos del camino (siempre los mismos: la escena se mueve sin rearmarse)
  // Los cinco escenarios. caja: lo que cabe en el cuadro (m); pared: x de la pared de medir; dt: cada cuánto se marca.
  const CASOS = {
    azotea: { nombre: 'Azotea', y0: 20, caja: { x: 40, y: 30 }, pared: -9, dt: 0.5,
      blanco: { tipo: 'piscina', x: 20, medio: 2.5 }, texto: 'desde una azotea de 20 m' },
    cancha: { nombre: 'Cancha', y0: 0, caja: { x: 64, y: 32 }, pared: -6, dt: 0.5, texto: 'desde el suelo de la cancha' },
    dos: { nombre: 'Dos pelotas', y0: 0, caja: { x: 64, y: 32 }, pared: -6, dt: 0.5, gemela: true,
      texto: 'dos pelotas desde el suelo, a ángulos que suman 90°' },
    balcon: { nombre: 'Balcón', y0: 15, caja: { x: 50, y: 36 }, pared: -8, dt: 0.5, texto: 'desde un balcón de 15 m' },
    canasta: { nombre: 'Canasta', y0: 2, caja: { x: 10, y: 7.5 }, pared: -1.6, dt: 0.25,
      blanco: { tipo: 'aro', x: 7, y: 3.05, r: 0.2 }, texto: 'desde las manos, a 2 m, hacia el aro' },
  };
  const IDS = Object.keys(CASOS);
  const ANGULOS = [0, 15, 30, 37, 45, 53, 60, 75];
  const KV = 0.09;          // m de flecha por cada m/s (de la caja de la cancha: 25 m/s → 2,25 m)

  // Un tiro, con lo que se sale del cuadro recortado. null si desde el suelo no vuela (ángulo 0).
  function tiro(c, v0, ang, t) {
    if (c.y0 === 0 && ang <= 0) return null;
    const p = motor().proyectil({ v0, angulo: ang, y0: c.y0 });
    const tt = Math.max(0, Math.min(t, p.tVuelo)), e = p.estado(tt);
    const dentro = q => q.x <= c.caja.x + 1e-9 && q.y <= c.caja.y + 1e-9;
    // El camino recorrido hasta t, con N + 1 puntos: los que faltan esperan sobre la pelota (o en el borde del cuadro).
    let ultimo = [0, c.y0];
    const camino = [];
    for (let k = 0; k <= N; k++) {
      const q = p.estado(Math.min(tt, p.tVuelo * k / N));
      if (dentro(q)) ultimo = [q.x, Math.max(0, q.y)];
      camino.push(ultimo.slice());
    }
    return { p, t: tt, e, camino, visible: dentro(e) };
  }

  function escena(v) {
    const c = CASOS[v.caso] || CASOS.cancha, id = CASOS[v.caso] ? v.caso : 'cancha';
    const v0 = Number(v.v0), ang = Number(v.ang), t = Math.max(0, Math.min(TMAX, Number(v.t) || 0));
    const r = tiro(c, v0, ang, t);
    const M = Math.round(TMAX / c.dt);
    const datos = { escena: id, caso: Object.assign({ id }, c), v0, ang, vista: { giro: -24, inclinacion: 12 } };
    datos.lanzador = { x: 0, y: c.y0, ang };
    datos.flechaV0 = { de: [0, c.y0], a: [v0 * KV * cosG(ang), c.y0 + v0 * KV * sinG(ang)] };
    if (!r) {
      datos.vuela = false;
      datos.camino = Array.from({ length: N + 1 }, () => [0, 0]);
      datos.bola = { x: 0.6, y: 0, visible: true };
      datos.marcas = Array.from({ length: M }, () => ({ x: 0, y: 0, visible: false }));
      datos.sombras = { x: 0.6, y: 0 };
      datos.flechas = { vx: null, vy: null };
      datos.cayo = null;
      datos.alt = `${c.nombre}: a 0° desde el suelo la pelota no vuela; sube el ángulo para lanzarla.`;
      return { datos, t, x: 0, y: 0, vx: 0, vy: 0, enAire: false, vuela: false, tSubida: 0, tVuelo: 0, alcance: 0, H: 0, cae: 0,
        acierta: false, enCima: false, sale: false, gemela: null };
    }
    const { p, e } = r, enAire = t < p.tVuelo - 1e-9;
    datos.vuela = true;
    datos.camino = r.camino;
    datos.bola = { x: e.x, y: Math.max(0, e.y), visible: r.visible };
    datos.sombras = { x: e.x, y: Math.max(0, e.y) };
    // Marcas cada dt: todas armadas, visibles solo si ya pasó su instante y caen dentro del cuadro.
    datos.marcas = Array.from({ length: M }, (_, k) => {
      const tk = (k + 1) * c.dt, q = p.estado(Math.min(tk, p.tVuelo));
      return { x: q.x, y: Math.max(0, q.y), visible: tk < t - 1e-9 && tk <= p.tVuelo + 1e-9 && q.x <= c.caja.x && q.y <= c.caja.y };
    });
    datos.flechas = enAire && r.visible
      ? { vx: { de: [e.x, e.y], a: [e.x + e.vx * KV, e.y] }, vy: Math.abs(e.vy) > 1e-9 ? { de: [e.x, e.y], a: [e.x, e.y + e.vy * KV] } : null }
      : { vx: null, vy: null };
    // Cuánto hace que cayó (para el polvo al caer): null mientras vuela.
    datos.cayo = enAire ? null : { x: p.alcance, hace: t - p.tVuelo, visible: p.alcance <= c.caja.x };
    // El aro: la pelota entra si, al bajar, pasa por la altura del aro a menos de r de su centro.
    let acierta = false;
    if (c.blanco && c.blanco.tipo === 'aro') {
      const ts = p.cuando(c.blanco.y), tb = ts.length ? ts[ts.length - 1] : null;
      acierta = tb !== null && tb > p.tSubida - 1e-9 && Math.abs(p.estado(tb).x - c.blanco.x) <= c.blanco.r + 1e-9;
    } else if (c.blanco && c.blanco.tipo === 'piscina') acierta = Math.abs(p.alcance - c.blanco.x) <= c.blanco.medio + 1e-9;
    datos.acierta = acierta;
    // La gemela: misma rapidez, ángulo complementario (solo en «Dos pelotas»; a 45° es la misma).
    let gemela = null;
    if (c.gemela) {
      const g = tiro(c, v0, 90 - ang, t);
      if (g) {
        gemela = { ang: 90 - ang, alcance: g.p.alcance, tVuelo: g.p.tVuelo, H: g.p.H, x: g.e.x, y: Math.max(0, g.e.y) };
        datos.gemela = { ang: 90 - ang, camino: g.camino, bola: { x: g.e.x, y: Math.max(0, g.e.y), visible: g.visible } };
      }
    }
    const cae = p.alcance;
    datos.alt = `${c.nombre}: pelota lanzada ${c.texto} a ${f(v0, 0)} m/s y ${f(ang, 0)}°. A t = ${f(t, 2)} s va ${f(e.x)} m de lado`
      + ` y ${f(Math.max(0, e.y))} m de alto; cae a ${f(cae)} m tras ${f(p.tVuelo, 2)} s. La sombra del piso avanza parejo; la de la`
      + ' pared sube y baja cada vez más lento cerca de la cima.'
      + (gemela ? ` La otra pelota, a ${f(gemela.ang, 0)}°, cae a ${f(gemela.alcance)} m.` : '')
      + (c.blanco ? (acierta ? ' Da en el blanco.' : ' No da en el blanco.') : '');
    return { datos, t: r.t, x: e.x, y: Math.max(0, e.y), vx: e.vx, vy: e.vy, enAire, vuela: true, tSubida: p.tSubida, tVuelo: p.tVuelo,
      alcance: p.alcance, H: p.H, cae, acierta, enCima: enAire && p.tSubida > 0 && Math.abs(r.t - p.tSubida) < 1e-9,
      sale: !r.visible, gemela };
  }
  function sinG(a) { return motor().trig(a).sen; }
  function cosG(a) { return motor().trig(a).cos; }

  return { escena, CASOS, IDS, ANGULOS, TMAX, N, KV, f };
});
