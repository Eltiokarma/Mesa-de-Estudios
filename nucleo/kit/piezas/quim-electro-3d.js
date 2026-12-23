/*
 * Pieza «quim-electro-3d» (Mesa 6, 17 dic 2026; docs/3d.md): la pieza de las dos mesas 3D de Electroquímica,
 * «Pilas en el banco» y «Cubas en el banco».
 * Un banco del laboratorio del colegio (cubierta de madera y pared de azulejos) con siete montajes de examen, armados
 * con código:
 *   pila (daniell, mg-cu, zn-ni)  dos vasos con su placa y su disolución, el puente salino en U, un foco que se enciende
 *                                 y un voltímetro sobre el banco con sus dos puntas;
 *   agua                          un vaso con dos tubos de ensayo invertidos sobre los electrodos: los gases se juntan
 *                                 arriba y empujan el agua hacia abajo;
 *   cobreado                      una llave colgada de una varilla de vidrio, en sulfato de cobre, frente a una barra de
 *                                 cobre; la llave se va poniendo cobriza;
 *   refinacion                    una cuba rectangular de refinería en miniatura: ánodo grueso de cobre impuro, cátodo
 *                                 delgado de cobre puro y el lodo que cae al fondo;
 *   nacl                          un crisol sobre una resistencia al rojo con sal fundida: gotas de sodio suben del
 *                                 cátodo de fierro y el cloro llena la campana sobre el ánodo de grafito.
 * En las cubas, la fuente de corriente va sobre el banco, a la derecha.
 *
 * Afirmación de la figura: los electrones (turquesa) van siempre por el cable, del ánodo al cátodo, más rápido con más
 * corriente; los iones del puente y de las disoluciones se mueven en el líquido (catión hacia el cátodo, anión hacia el
 * ánodo). Lo que gana o pierde cada electrodo, el gas que se junta y la carga los calcula nucleo/electro3d.js (con el
 * motor de plantillas/celda-galvanica; regla 1): la pieza solo los dibuja. El grosor que cambia en las placas está
 * EXAGERADO (KG unidades de escena por cm³) para que se vea; la altura del gas en cada tubo es proporcional a sus litros
 * (KL por litro). El lodo anódico es un esquema: crece con el cobre que pierde el ánodo. Cada 0,05 mol de electrones
 * (motor: hito) sale un anillo turquesa (el color de los electrones) alrededor del cátodo y el cátodo late una vez. Girar no cambia nada.
 *
 * datos = la escena del motor (Electro3D.escena) más
 *   rotulos: { fem?, an, ca, Q?, e }   textos de los rótulos (los arma la unidad, con sus números y su color)
 *   vista?, alt
 * Colores (regla 4, los de la unidad): la fem, violeta (c-f); los electrones y su rótulo, turquesa (c-i); las masas,
 * naranja (c-o); la carga, carmín (c-h). Los volúmenes de gas, en tinta. Los objetos llevan su color real, lejos de los
 * de las variables (la prueba lo comprueba): cobre rosado, zinc gris azulado, níquel gris cálido, sal de níquel verde pálido, sulfato de cobre azul, cloro
 * amarillo pálido, sal fundida crema encendida.
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso; mover pone los electrones, los iones, las burbujas, el
 * grosor de las placas, el gas de los tubos, el color de la llave, el foco, el anillo y los rótulos.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa', con pared de azulejos y cubierta de madera hechas con texturas de lienzo.
 * Respaldo (dibujar): la misma disposición vista de frente, en SVG.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PI = Math.PI;
  // Colores reales de los objetos (no son colores de variable; la prueba lo comprueba en los dos temas).
  const OBJ = {
    cobre: '#c98a6b', cobreImpuro: '#8e6a58', zinc: '#8f98a3', niquel: '#b9b7a8', salNiquel: '#8fc9a6', magnesio: '#c3c8ce', fierro: '#6c737b',
    grafito: '#3d3f44', platino: '#c9cdd2', llave: '#b7b29c', sulfato: '#5d9ad6', incoloro: '#cfe0ea', agua: '#bcd9ee', aguaTubo: '#7fb3e0',
    sal: '#f4e6b8', sodio: '#e3e6ea', cloro: '#e6e3a2', cation: '#ead98e', anion: '#94a0b2', foco: '#ffe08a',
    vidrio: '#dce8ee', gel: '#f2eee4', madera: '#7c5a4a', crisol: '#d8d0c4', resistencia: '#d0453a', fuente: '#2f3238',
    tanque: '#6d6f72', lodo: '#4a4440', frasco: '#7b4a2c', cable: '#3a3a40', punta: '#d0453a',
  };
  const DISOLUCION = { Zn: 'incoloro', Mg: 'incoloro', Cu: 'sulfato', Ni: 'salNiquel' };   // el Ni²⁺ en agua es verde; el Cu²⁺, azul
  const PLACA = { Zn: 'zinc', Mg: 'magnesio', Cu: 'cobre', Ni: 'niquel' };
  const KG = 0.06;            // unidades de escena de grosor por cm³ de metal (exagerado)
  const KL = 0.32;             // unidades de altura por litro de gas en los tubos del agua
  const KL_CL = 0.19;          // en la campana del cloro
  const NE = 12;               // electrones en el cable
  const fr = x => x - Math.floor(x);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // Fase de lo que corre: más corriente, más rápido (una vuelta del cable cada 50 / I minutos).
  const fase = d => (d.I || 0) * (d.min || 0) / 50;

  // ---------- Disposición: lo fijo de cada caso ----------
  function armado(d) {
    const caso = d.caso;
    if (d.tipo === 'pila') {
      const xi = -1.35, xd = 1.35, xa = d.anodo.lado === 'izq' ? xi : xd, xc = d.anodo.lado === 'izq' ? xd : xi;
      const pl = x => x + Math.sign(x) * 0.1;                          // la placa, un poco hacia afuera del vaso (de frente)
      return {
        tipo: 'pila', centro: 1.4, cx: 0, vasos: [{ x: xi, R: 0.62, H: 1.35, nivel: 1.0 }, { x: xd, R: 0.62, H: 1.35, nivel: 1.0 }],
        placas: { an: { x: pl(xa), z: 0.1, eje: 'z', y0: 0.22, y1: 1.95, ancho: 0.62, g0: 0.1, especie: d.anodo.especie },
          ca: { x: pl(xc), z: 0.1, eje: 'z', y0: 0.22, y1: 1.95, ancho: 0.62, g0: 0.1, especie: d.catodo.especie } },
        puente: [[-1.0, 0.5, -0.3], [-1.0, 1.45, -0.3], [-0.8, 1.78, -0.3], [0, 1.86, -0.3], [0.8, 1.78, -0.3], [1.0, 1.45, -0.3], [1.0, 0.5, -0.3]],
        cable: [[pl(xa), 1.95, 0.1], [pl(xa), 2.38, 0.1], [Math.sign(xa) * 0.62, 2.66, 0.14], [Math.sign(xa) * 0.14, 2.7, 0.2],
          [Math.sign(xc) * 0.14, 2.7, 0.2], [Math.sign(xc) * 0.62, 2.66, 0.14], [pl(xc), 2.38, 0.1], [pl(xc), 1.95, 0.1]],
        foco: [0, 2.94, 0.2], voltimetro: [0, 0, 1.25], frasco: [2.35, -0.95],
        rot: { fem: [0, 1.12, 1.3], an: [xa + Math.sign(xa) * 0.25, 0.02, 0.75], ca: [xc + Math.sign(xc) * 0.25, 0.02, 0.75], e: [Math.sign(xa) * 0.75, 3.0, 0.14],
          sa: [pl(xa) + Math.sign(xa) * 0.22, 2.15, 0], sc: [pl(xc) + Math.sign(xc) * 0.22, 2.15, 0] },
      };
    }
    // Cubas: el recipiente a la izquierda, la fuente a la derecha. Cátodo a la izquierda (−), ánodo a la derecha (+).
    const fx = 1.75, mas = [fx - 0.28, 0.62, 0.3], menos = [fx + 0.28, 0.62, 0.3];
    const haciaFuente = (x, y) => [[x, y, 0], [x, y + 0.42, 0.04], [0.55, 2.2, 0.15], [mas[0], 1.05, 0.3], mas, [fx, 0.45, 0.3], menos];
    const desdeFuente = (x, y) => [[menos[0], 1.0, 0.3], [fx + 0.2, 2.45, 0.2], [0.2, 2.85, 0.1], [x - 0.05, 2.55, 0.02], [x, y + 0.35, 0], [x, y, 0]];
    const base = { centro: 1.2, cx: 0.45, fuente: [fx, 0, 0.05], frasco: [2.75, -0.9], rot: { Q: [fx, 1.2, 0.35], e: [0.95, 2.95, 0.12] } };
    if (caso === 'agua') {
      const xc = -1.0, xa = -0.2;
      return Object.assign(base, { tipo: 'agua', vasos: [{ x: -0.6, R: 1.0, H: 1.35, nivel: 1.12 }],
        tubos: { ca: { x: xc, y0: 0.28, y1: 1.95, r: 0.25 }, an: { x: xa, y0: 0.28, y1: 1.95, r: 0.25 } },
        electrodos: { ca: [xc, 0.36, 0], an: [xa, 0.36, 0] },
        cable: [[xa, 0.5, 0], [xa + 0.27, 0.5, 0], [xa + 0.27, 1.72, 0]].concat(haciaFuente(xa + 0.3, 1.95).slice(1),
          desdeFuente(xc - 0.3, 1.95).slice(0, -1), [[xc - 0.27, 1.72, 0], [xc - 0.27, 0.5, 0], [xc, 0.5, 0]]),
        // El rótulo del H₂ va a la izquierda de su tubo y el del O₂ sobre el suyo (22 dic 2026: los dos arriba se pisaban a 360 px).
        rot: Object.assign(base.rot, { ca: [xc - 1.1, 1.55, 0.2], an: [xa + 0.4, 2.35, 0.2], sa: [xa + 0.6, 0.25, 1.0], sc: [xc - 0.5, 0.25, 1.0] }) });
    }
    if (caso === 'nacl') {
      const xc = -1.05, xa = -0.15;
      return Object.assign(base, { tipo: 'nacl', crisol: { x: -0.6, R: 0.98, H: 1.12, y0: 0.32, nivel: 1.0 },
        barras: { ca: { x: xc, y0: 0.5, y1: 2.0, r: 0.08 }, an: { x: xa, y0: 0.5, y1: 2.0, r: 0.1 } },
        campana: { x: xa, y0: 0.82, y1: 1.72, r: 0.27 },
        cable: haciaFuente(xa + 0.0, 2.0).concat(desdeFuente(xc, 2.0)),
        rot: Object.assign(base.rot, { ca: [xc - 0.15, 0.62, 1.0], an: [xa + 0.2, 1.05, 1.0], sa: [xa + 0.55, 2.3, 0.35], sc: [xc - 0.5, 2.05, 0] }) });
    }
    if (caso === 'refinacion') {
      const xc = -1.15, xa = -0.05;
      return Object.assign(base, { tipo: 'refinacion', tanque: { x: -0.6, ancho: 2.3, alto: 1.35, fondo: 1.5, nivel: 1.12 },
        placas: { an: { x: xa, z: 0, eje: 'x', y0: 0.18, y1: 1.62, ancho: 1.1, g0: 0.24, especie: 'Cu' }, ca: { x: xc, z: 0, eje: 'x', y0: 0.18, y1: 1.62, ancho: 1.1, g0: 0.045, especie: 'Cu' } },
        cable: haciaFuente(xa, 1.62).concat(desdeFuente(xc, 1.62)),
        rot: Object.assign(base.rot, { an: [xa + 0.1, 0.6, 0.95], ca: [xc - 0.1, 0.3, 0.95], sa: [xa + 0.45, 1.85, 0], sc: [xc - 0.45, 1.85, 0] }) });
    }
    // cobreado
    const xc = -1.0, xa = -0.2;
    return Object.assign(base, { tipo: 'cobreado', vasos: [{ x: -0.6, R: 0.98, H: 1.5, nivel: 1.18 }],
      llave: { x: xc, y0: 0.3, y1: 1.12 }, barra: { x: xa, y0: 0.3, y1: 1.98, r0: 0.1 }, varilla: [[-1.75, 1.62, 0], [0.55, 1.62, 0]],
      cable: haciaFuente(xa, 1.98).concat(desdeFuente(xc, 1.82)),
      rot: Object.assign(base.rot, { ca: [xc - 0.25, 0.15, 1.0], an: [xa + 0.3, 0.6, 1.0], sa: [xa + 0.6, 2.15, 0], sc: [xc - 0.6, 2.05, 0] }) });   // «ánodo +» y «cátodo −», más separados: se pisaban a 360 px
  }

  // ---------- Camino del cable: Catmull-Rom uniforme, muestreado (lo usan el 3D, el plano y las pruebas) ----------
  function camino(pts, porTramo) {
    porTramo = porTramo || 8;
    const P = i => pts[clamp(i, 0, pts.length - 1)], out = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < porTramo; k++) {
      const t = k / porTramo, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t * t * t)));
    }
    out.push(pts[pts.length - 1].slice());
    const largo = [0];
    for (let i = 1; i < out.length; i++) largo.push(largo[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1], out[i][2] - out[i - 1][2]));
    return { pts: out, largo, total: largo[largo.length - 1] };
  }
  // El punto a la fracción u del largo (0 en el ánodo, 1 en el cátodo).
  function enCamino(c, u) {
    const L = clamp(u, 0, 1) * c.total;
    let i = 1; while (i < c.largo.length - 1 && c.largo[i] < L) i++;
    const a = c.pts[i - 1], b = c.pts[i], f = (L - c.largo[i - 1]) / Math.max(1e-9, c.largo[i] - c.largo[i - 1]);
    return [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f);
  }

  // ---------- Lo que cambia con el motor (puro) ----------
  // Grosor de una placa bajo el líquido: el de partida más (o menos) el volumen de metal ganado (perdido), por KG.
  // El metal se gana (o se pierde) parejo en todas las caras: el ancho de la parte mojada cambia lo mismo que el grosor.
  const grosor = (pl, cm3) => Math.max(0.02, pl.g0 + KG * (cm3 || 0));
  const anchoPlaca = (pl, cm3) => pl.ancho + (pl.g0 + KG * (cm3 || 0) - pl.g0);
  // Radio de la barra de cobre del cobreado: el área de su sección baja con el cobre que se disuelve.
  const radioBarra = (b, cm3) => Math.sqrt(Math.max(0.0009, b.r0 * b.r0 + KG * 0.12 * (cm3 || 0)));
  // Altura del gas en un tubo (agua) o en la campana (cloro).
  const altoGas = (L, k, max) => clamp((L || 0) * k, 0, max);
  // Cobre sobre la llave: de 0 (sin cobre) a 1 (cobriza del todo) con 1,5 g.
  const capa = g => clamp((g || 0) / 1.5, 0, 1);
  // Pozo de sodio sobre la sal fundida: radio que crece con el volumen.
  const radioSodio = cm3 => (cm3 > 0 ? 0.1 + 0.13 * Math.sqrt(cm3) : 0);
  // Granos de lodo anódico (esquema): cinco por gramo de cobre que pierde el ánodo, hasta 60.
  const granosLodo = g => Math.min(60, Math.round(5 * Math.abs(g || 0)));
  // El anillo de cada hito: visible el primer cuarto entre dos hitos (molE / HITO), crece y se apaga.
  const anillo = d => { const x = (d.molE || 0) / 0.05; if (d.hito < 1) return null; const f = x - Math.floor(x); return f < 0.3 ? { f: f / 0.3 } : null; };

  // Partículas del momento: electrones en el cable, iones, burbujas y gotas.
  function particulas(d, a) {
    a = a || armado(d);
    const ph = fase(d), out = [], corre = (d.min || 0) > 0;
    const cam = camino(a.cable);
    for (let k = 0; k < NE; k++) out.push({ tipo: 'e', p: enCamino(cam, fr(k / NE + ph)) });
    const az = (k, s) => fr(Math.sin(k * 12.9898 + s * 78.233) * 43758.5453);
    if (a.tipo === 'pila') {
      // Puente salino: cationes hacia el vaso del cátodo, aniones hacia el del ánodo.
      const pu = camino(a.puente, 6), haciaCa = d.catodo.lado === 'der';
      for (let k = 0; k < 6; k++) {
        const u = fr(k / 6 + ph * 0.5);
        out.push({ tipo: 'cation', p: enCamino(pu, haciaCa ? u : 1 - u) });
        out.push({ tipo: 'anion', p: enCamino(pu, haciaCa ? 1 - fr(u + 0.08) : fr(u + 0.08)) });
      }
      // Iones del metal: salen del ánodo y llegan al cátodo (solo si corre la corriente).
      for (const [k0, pl, sale] of [[0, a.placas.an, true], [1, a.placas.ca, false]]) {
        const v = a.vasos.find(x => Math.abs(x.x - pl.x) < 0.5), haciaDentro = -Math.sign(pl.x);
        for (let k = 0; k < 7; k++) {
          const u = corre ? fr(k / 7 + ph * 0.7 + k0 * 0.3) : 0.5 + 0.4 * az(k, k0), s = sale ? u : 1 - u;
          const y = 0.3 + 0.6 * az(k, k0 + 3), z = (az(k, k0 + 5) - 0.5) * 0.7;
          out.push({ tipo: 'cation', p: [pl.x + haciaDentro * (0.08 + s * (v.R * 0.85)), y, z] });
        }
      }
      return out;
    }
    if (a.tipo === 'agua' || a.tipo === 'nacl') {
      // Burbujas (agua: H₂ el doble que O₂; nacl: cloro) y gotas de sodio que suben.
      const sube = (n, x, y0, y1, rr, tipo, vel, s) => {
        for (let k = 0; k < n; k++) {
          const u = corre ? fr(k / n + ph * vel) : 0;
          if (!corre) continue;
          out.push({ tipo, p: [x + (az(k, s) - 0.5) * rr, y0 + u * (y1 - y0), (az(k, s + 1) - 0.5) * rr], escala: 0.6 + 0.6 * u });
        }
      };
      if (a.tipo === 'agua') {
        const tc = a.tubos.ca, ta = a.tubos.an;
        sube(10, tc.x, 0.5, tc.y1 - altoGas(d.catodo.L, KL, 1.5), 0.24, 'burbuja', 1.6, 1);
        sube(5, ta.x, 0.5, ta.y1 - altoGas(d.anodo.L, KL, 1.5), 0.24, 'burbuja', 1.6, 2);
      } else {
        const c = a.campana, cr = a.crisol;
        sube(8, c.x, 0.55, c.y1 - altoGas(d.anodo.L, KL_CL, 0.86), 0.28, 'cloro', 1.4, 3);
        sube(7, a.barras.ca.x + 0.14, 0.55, cr.y0 + cr.nivel - 0.04, 0.12, 'sodio', 1.0, 4);
      }
      return out;
    }
    // Cobreado y refinación: iones de cobre del ánodo al cátodo por el líquido.
    const xa = a.tipo === 'cobreado' ? a.barra.x : a.placas.an.x, xc = a.tipo === 'cobreado' ? a.llave.x : a.placas.ca.x;
    for (let k = 0; k < 10; k++) {
      const u = corre ? fr(k / 10 + ph * 0.7) : 0.15 + 0.7 * az(k, 6);
      out.push({ tipo: 'cation', p: [xa + (xc - xa) * u, 0.35 + 0.65 * az(k, 7), (az(k, 8) - 0.5) * 0.8] });
    }
    if (a.tipo === 'refinacion') {
      const n = granosLodo(d.anodo.g), t = a.tanque;
      for (let k = 0; k < n; k++) out.push({ tipo: 'lodo', p: [a.placas.an.x + (az(k, 9) - 0.5) * 0.9, 0.1 + 0.06 * az(k, 10) + 0.04 * (k / 60), (az(k, 11) - 0.5) * (t.fondo - 0.3)] });
    }
    return out;
  }

  function alt(d) { return d.alt || 'Un montaje de electroquímica en el banco.'; }

  // ---------- Respaldo plano (de frente) ----------
  function dibujar(d) {
    const a = armado(d), W = 320, H = 240, E = 50, cx = W / 2 - a.cx * E, cy = H - 30;
    const P = p => [cx + p[0] * E + p[2] * 0.2 * E, cy - p[1] * E + p[2] * 0.1 * E];
    const k = x => Math.round(x * 10) / 10, out = [];
    const rect = (x0, y0, x1, y1, fill, op, extra) => { const A = P([x0, y1, 0]), B = P([x1, y0, 0]); out.push(`<rect x="${k(A[0])}" y="${k(A[1])}" width="${k(B[0] - A[0])}" height="${k(B[1] - A[1])}" fill="${fill}" fill-opacity="${op}" ${extra || ''}/>`); };
    const borde = 'stroke="currentColor" stroke-opacity="0.5"';
    rect(-3, -0.2, 3, 0, OBJ.madera, 0.8);
    const deLado = x => ((x < 0) === (d.anodo.lado === 'izq') ? d.anodo : d.catodo);
    for (const v of a.vasos || []) { rect(v.x - v.R, 0, v.x + v.R, v.nivel, OBJ[a.tipo === 'pila' ? DISOLUCION[deLado(v.x).especie] : a.tipo === 'agua' ? 'agua' : 'sulfato'], 0.4); rect(v.x - v.R, 0, v.x + v.R, v.H, 'none', 1, borde); }
    if (a.placas) for (const [q, pl] of [['an', a.placas.an], ['ca', a.placas.ca]]) { const g = grosor(pl, d[q === 'an' ? 'anodo' : 'catodo'].cm3) / 2; rect(pl.x - g, pl.y0, pl.x + g, pl.y1, OBJ[q === 'an' && a.tipo === 'refinacion' ? 'cobreImpuro' : PLACA[pl.especie]], 0.95); }
    if (a.tanque) { const t = a.tanque; rect(t.x - t.ancho / 2, 0, t.x + t.ancho / 2, t.nivel, OBJ.sulfato, 0.35); rect(t.x - t.ancho / 2, 0, t.x + t.ancho / 2, t.alto, 'none', 1, borde); }
    if (a.tubos) for (const [q, t] of [['ca', a.tubos.ca], ['an', a.tubos.an]]) { rect(t.x - t.r, t.y0, t.x + t.r, t.y1, 'none', 1, borde); const h = altoGas(d[q === 'an' ? 'anodo' : 'catodo'].L, KL, 1.5); rect(t.x - t.r, t.y1 - h, t.x + t.r, t.y1, '#ffffff', 0.85, borde); }
    if (a.crisol) { const c = a.crisol; rect(c.x - c.R, c.y0, c.x + c.R, c.y0 + c.nivel, OBJ.sal, 0.9); rect(c.x - c.R, c.y0, c.x + c.R, c.y0 + c.H, 'none', 1, borde);
      for (const [q, b] of [['ca', a.barras.ca], ['an', a.barras.an]]) rect(b.x - b.r, b.y0, b.x + b.r, b.y1, OBJ[q === 'ca' ? 'fierro' : 'grafito'], 0.95); }
    if (a.llave) { rect(a.llave.x - 0.06, a.llave.y0, a.llave.x + 0.06, a.llave.y1, OBJ.llave, 1); const r = radioBarra(a.barra, d.anodo.cm3); rect(a.barra.x - r, a.barra.y0, a.barra.x + r, a.barra.y1, OBJ.cobre, 1);
      rect(a.vasos[0].x - a.vasos[0].R, 0, a.vasos[0].x + a.vasos[0].R, a.vasos[0].nivel, OBJ.sulfato, 0.35); rect(a.vasos[0].x - a.vasos[0].R, 0, a.vasos[0].x + a.vasos[0].R, a.vasos[0].H, 'none', 1, borde); }
    if (a.fuente) rect(a.fuente[0] - 0.55, 0, a.fuente[0] + 0.55, 0.62, OBJ.fuente, 1);
    const cam = camino(a.cable);
    out.push(`<polyline points="${cam.pts.map(p => P(p).map(k).join(',')).join(' ')}" fill="none" stroke="${OBJ.cable}" stroke-width="2"/>`);
    for (const q of particulas(d, a)) { const c = P(q.p); out.push(`<circle cx="${k(c[0])}" cy="${k(c[1])}" r="${q.tipo === 'e' ? 3.5 : 2.5}" fill="${q.tipo === 'e' ? 'var(--c-i, #07746e)' : OBJ[q.tipo] || OBJ.cation}" class="kit-${q.tipo}"/>`); }
    const R = d.rotulos || {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const txt = (s, x, y, col, anc) => (s ? `<text x="${x}" y="${y}" text-anchor="${anc || 'start'}" font-size="13" font-weight="700" fill="${col}">${esc(s)}</text>` : '');
    const extra = txt(R.fem, W / 2, 18, 'var(--c-f, #6b3dbd)', 'middle') + txt(R.Q, W / 2, 18, 'var(--c-h, #c02a5c)', 'middle')
      + [['an', d.anodo], ['ca', d.catodo]].map(([q, x]) => { const s2 = R[q], izq = x.lado === 'izq';
        return txt(s2, izq ? 8 : W - 8, 38, x.g !== null ? 'var(--c-o, #a95300)' : 'currentColor', izq ? 'start' : 'end'); }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}${extra}</svg>`;
  }

  // ---------- Texturas de lienzo (sin archivos): azulejos de la pared y veta de la madera ----------
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  function texturas(T, oscuro) {
    const P = oscuro
      ? { azulejo: '#3a3346', junta: '#2a2433', brillo: '#463e54', franja: '#34405a', madera: '#8a6656', veta: '#6c4e41' }
      : { azulejo: '#f3f1ec', junta: '#d9d3ca', brillo: '#fbfaf7', franja: '#cfe0ea', madera: '#8a6452', veta: '#6c4a3b' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
    // Azulejos de 15 cm: cuatro por lienzo, junta clara y un brillo en una esquina.
    const azulejos = lienzo(128, 128, (g, w) => {
      g.fillStyle = P.junta; g.fillRect(0, 0, w, w);
      for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64]]) {
        g.fillStyle = P.azulejo; g.fillRect(x + 2, y + 2, 60, 60);
        g.fillStyle = P.brillo; g.fillRect(x + 6, y + 6, 18, 4);
      }
    });
    // Franja de azulejos de color a media pared.
    const franja = lienzo(128, 64, (g, w, h2) => {
      g.fillStyle = P.junta; g.fillRect(0, 0, w, h2);
      for (const x of [0, 64]) { g.fillStyle = P.franja; g.fillRect(x + 2, 2, 60, 60); }
    });
    // Veta de la cubierta: listones con vetas finas.
    const veta = lienzo(256, 128, (g, w, h2) => {
      g.fillStyle = P.madera; g.fillRect(0, 0, w, h2);
      let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      g.strokeStyle = P.veta; g.globalAlpha = 0.45;
      for (let i = 0; i < 26; i++) { const y = r() * h2; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 40 + i) * 2.5); g.stroke(); }
      g.globalAlpha = 0.6; g.fillStyle = P.veta; for (const y of [0, 42, 85]) g.fillRect(0, y, w, 1.5);
    });
    return { azulejos: rep => tex(azulejos, rep), franja: rep => tex(franja, rep), veta: rep => tex(veta, rep) };
  }

  // ---------- En vivo ----------
  const DIST = { pila: 9.0, agua: 8.6, cobreado: 8.6, refinacion: 8.6, nacl: 8.6 };
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || (d.caso === 'refinacion' ? { giro: 30, inclinacion: 16 } : { giro: 22, inclinacion: 14 }),
    clave: d => d.caso,
    distancia: d => DIST[armado(d).tipo] || 9,
    forma: d => JSON.stringify([d.caso]),
    construir(T, grupo, d, e, h) {
      const a = armado(d), V = (x, y, z) => new T.Vector3(x, y, z), oscuro = h.oscuro && h.oscuro();
      const violeta = h.varCss('--c-f', '#6b3dbd'), turquesa = h.varCss('--c-i', '#07746e');
      const piv = new T.Group(); piv.userData = { pivote: true, a, hito: d.hito || 0 }; piv.position.set(-a.cx, -a.centro, 0); grupo.add(piv);
      const U = piv.userData, mat = (c, o) => h.material(c, o);
      const vid = o => mat(OBJ.vidrio, Object.assign({ transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }, o || {}));
      const malla = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); piv.add(o); return o; };
      const sinToque = o => { o.raycast = () => {}; return o; };
      const etq = (p, o) => h.etiqueta(V(p[0] - a.cx, p[1] - a.centro, p[2]), '', o);
      const tx = typeof document !== 'undefined' ? texturas(T, oscuro) : null;
      U.rot = {};

      // El banco: cubierta de madera con canto, y la pared de azulejos con su franja.
      const cub = malla(new T.BoxGeometry(9.0, 0.22, 3.2), new T.MeshLambertMaterial(tx ? { color: '#ffffff', map: tx.veta([3, 1]) } : { color: OBJ.madera }), a.cx, -0.11, 0.2);
      sinToque(cub);
      if (tx) {
        const pared = sinToque(malla(new T.PlaneGeometry(13.2, 9.6), new T.MeshLambertMaterial({ color: '#ffffff', map: tx.azulejos([13.2 / 1.2, 9.6 / 1.2]), emissive: new T.Color('#ffffff'), emissiveIntensity: oscuro ? 0.12 : 0.28, emissiveMap: tx.azulejos([13.2 / 1.2, 9.6 / 1.2]) }), a.cx, 4.4, -1.4));
        pared.name = 'pared';
        sinToque(malla(new T.PlaneGeometry(13.2, 0.6), new T.MeshLambertMaterial({ color: '#ffffff', map: tx.franja([13.2 / 1.2, 1]) }), a.cx, 1.5, -1.39));
      }
      // Un frasco de reactivo ámbar al fondo (da lugar: es un laboratorio).
      const [bx, bz] = a.frasco;
      malla(new T.CylinderGeometry(0.26, 0.26, 0.62, 16), mat(OBJ.frasco, { transparent: true, opacity: 0.85 }), bx, 0.31, bz);
      malla(new T.CylinderGeometry(0.1, 0.16, 0.16, 12), mat(OBJ.frasco, { transparent: true, opacity: 0.85 }), bx, 0.7, bz);
      malla(new T.CylinderGeometry(0.11, 0.11, 0.1, 12), mat('#2f2b30'), bx, 0.83, bz);
      malla(new T.CylinderGeometry(0.2, 0.2, 0.28, 16, 1, true), mat('#f3efe6'), bx, 0.33, bz + 0.03);   // su etiqueta de papel

      // Un vaso de precipitados: vidrio, fondo, borde y el líquido.
      const vaso = (v, color, op) => {
        malla(new T.CylinderGeometry(v.R, v.R, v.H, h.SEG, 1, true), vid(), v.x, v.H / 2, 0);
        malla(new T.CylinderGeometry(v.R, v.R, 0.03, h.SEG), vid({ opacity: 0.35 }), v.x, 0.015, 0);
        malla(new T.TorusGeometry(v.R, 0.025, 6, h.SEG), vid({ opacity: 0.5 }), v.x, v.H, 0).rotation.x = PI / 2;
        return malla(new T.CylinderGeometry(v.R - 0.02, v.R - 0.02, v.nivel - 0.03, h.SEG), mat(color, { transparent: true, opacity: op, depthWrite: false }), v.x, 0.03 + (v.nivel - 0.03) / 2, 0);
      };
      // Una placa: parte seca (fija) y parte mojada (su grosor cambia en mover).
      const placa = (pl, color, nivel) => {
        const caja = (g, alto) => (pl.eje === 'x' ? new T.BoxGeometry(g, alto, pl.ancho) : new T.BoxGeometry(pl.ancho, alto, g));
        const seca = malla(caja(pl.g0, pl.y1 - nivel), mat(color), pl.x, (nivel + pl.y1) / 2, pl.z);
        const moj = malla(new T.BoxGeometry(1, nivel - pl.y0, 1), mat(color), pl.x, (pl.y0 + nivel) / 2, pl.z);
        return { seca, moj, pl };
      };
      // El cable con sus electrones.
      const cam = camino(a.cable);
      malla(new T.TubeGeometry(new T.CatmullRomCurve3(cam.pts.map(p => V(...p))), 120, 0.03, 6, false), mat(OBJ.cable));
      const ie = new T.InstancedMesh(new T.SphereGeometry(0.065, 10, 8), mat(turquesa, { emissive: new T.Color(turquesa), emissiveIntensity: 0.35 }), NE);
      piv.add(ie); U.ie = ie;
      U.rot.e = etq(a.rot.e, { color: 'c-i' });
      // Signos de los electrodos (tinta): − y +.
      U.rot.sa = etq(a.rot.sa); U.rot.sc = etq(a.rot.sc);
      U.rot.sa.textContent = `ánodo ${d.anodo.polo}`; U.rot.sc.textContent = `cátodo ${d.catodo.polo}`;
      // Iones, burbujas, gotas y lodo: una malla instanciada con color por partícula.
      const parts = particulas(d, a), maxP = parts.length - NE + 64; U.ipMax = Math.max(1, maxP);
      const ip = new T.InstancedMesh(new T.IcosahedronGeometry(0.05, h.ahorro ? 0 : 1), mat('#ffffff'), Math.max(1, maxP));
      ip.instanceMatrix.setUsage && ip.instanceMatrix.setUsage(35048);
      for (let k = 0; k < ip.count; k++) ip.setColorAt(k, new T.Color(OBJ.cation));
      piv.add(ip); U.ip = ip;
      const anillo3 = malla(new T.TorusGeometry(0.5, 0.035, 6, h.SEG), new T.MeshBasicMaterial({ color: turquesa, transparent: true, opacity: 0, depthWrite: false }));
      anillo3.rotation.x = PI / 2; anillo3.visible = false; U.anillo = anillo3;

      if (a.tipo === 'pila') {
        const [va, vc] = [a.placas.an, a.placas.ca].map(pl => a.vasos.find(v => Math.abs(v.x - pl.x) < 0.5));
        vaso(va, OBJ[DISOLUCION[d.anodo.especie]], d.anodo.especie === 'Cu' ? 0.7 : 0.3);
        vaso(vc, OBJ[DISOLUCION[d.catodo.especie]], d.catodo.especie === 'Cu' ? 0.7 : 0.3);
        U.placas = { an: placa(a.placas.an, OBJ[PLACA[d.anodo.especie]], va.nivel), ca: placa(a.placas.ca, OBJ[PLACA[d.catodo.especie]], vc.nivel) };
        // Puente salino: tubo de vidrio en U con su gel y dos tapones de algodón.
        const cp = new T.CatmullRomCurve3(camino(a.puente, 6).pts.map(p => V(...p)));
        malla(new T.TubeGeometry(cp, 60, 0.1, 10, false), vid({ opacity: 0.32 }));
        malla(new T.TubeGeometry(cp, 60, 0.075, 8, false), mat(OBJ.gel, { transparent: true, opacity: 0.55, depthWrite: false }));
        for (const p of [a.puente[0], a.puente[a.puente.length - 1]]) malla(new T.CylinderGeometry(0.1, 0.1, 0.12, 10), mat('#fbfaf6'), p[0], p[1] + 0.02, p[2]);
        // Foco en su portalámparas (se enciende con la corriente) y su luz cálida.
        const [fx, fy, fz] = a.foco;
        malla(new T.BoxGeometry(0.42, 0.16, 0.26), mat('#e9e4da'), fx, fy - 0.24, fz);
        malla(new T.CylinderGeometry(0.1, 0.12, 0.14, 12), mat('#9a9ea4'), fx, fy - 0.12, fz);
        U.foco = malla(new T.SphereGeometry(0.19, 18, 14), new T.MeshPhongMaterial({ color: '#f6f1e2', emissive: new T.Color(OBJ.foco), emissiveIntensity: 0, transparent: true, opacity: 0.8, shininess: 80 }), fx, fy + 0.06, fz);
        U.halo = malla(new T.SphereGeometry(0.34, 18, 14), new T.MeshBasicMaterial({ color: OBJ.foco, transparent: true, opacity: 0, depthWrite: false }), fx, fy + 0.06, fz);
        sinToque(U.halo);
        if (!h.ahorro && T.PointLight) { U.luz = new T.PointLight(OBJ.foco, 0, 4.5, 2); U.luz.position.set(fx, fy + 0.1, fz + 0.2); piv.add(U.luz); }
        // Voltímetro sobre el banco: caja, pantalla clara y dos puntas (roja al +, negra al −).
        const [mx, , mz] = a.voltimetro;
        const caja = malla(new T.BoxGeometry(0.95, 0.5, 0.36), mat('#3b3d44'), mx, 0.25, mz); caja.rotation.x = -0.25;
        malla(new T.BoxGeometry(0.66, 0.24, 0.02), mat('#e7eadf', { emissive: new T.Color('#e7eadf'), emissiveIntensity: 0.25 }), mx, 0.3, mz + 0.19).rotation.x = -0.25;
        const punta = (pl, color) => {
          const de = V(mx + Math.sign(pl.x) * 0.3, 0.5, mz - 0.05), a2 = V(pl.x, pl.y1 - 0.04, 0.3);
          const c = new T.CatmullRomCurve3([de, V(de.x * 1.2, 1.0, mz - 0.2), V(pl.x * 0.95, pl.y1 + 0.15, 0.4), a2]);
          malla(new T.TubeGeometry(c, 30, 0.014, 5, false), mat(color));
        };
        punta(a.placas.ca, OBJ.punta); punta(a.placas.an, OBJ.cable);
        U.rot.fem = etq(a.rot.fem, { color: 'c-f' });
        U.cat = U.placas.ca.seca;
      } else {
        // Fuente de corriente: caja oscura, pantalla y bornes (+ rojo, − negro).
        const [fx, , fz] = a.fuente;
        malla(new T.BoxGeometry(1.15, 0.62, 0.7), mat(OBJ.fuente), fx, 0.31, fz);
        malla(new T.BoxGeometry(0.7, 0.2, 0.02), mat('#e7eadf', { emissive: new T.Color('#e7eadf'), emissiveIntensity: 0.25 }), fx, 0.42, fz + 0.36);
        malla(new T.CylinderGeometry(0.06, 0.06, 0.12, 10), mat(OBJ.punta), fx - 0.28, 0.66, 0.3);
        malla(new T.CylinderGeometry(0.06, 0.06, 0.12, 10), mat('#1d1e22'), fx + 0.28, 0.66, 0.3);
        U.rot.Q = etq(a.rot.Q, { color: 'c-h' });
        if (a.tipo === 'agua') {
          vaso(a.vasos[0], OBJ.agua, 0.42);
          U.gas = {};
          for (const q of ['ca', 'an']) {
            const t = a.tubos[q];
            const tubo = malla(new T.CylinderGeometry(t.r, t.r, t.y1 - t.y0, 16, 1, true), vid({ opacity: 0.4 }), t.x, (t.y0 + t.y1) / 2, 0);
            if (q === 'ca') U.cat = tubo;
            malla(new T.SphereGeometry(t.r, 16, 8, 0, 2 * PI, 0, PI / 2), vid({ opacity: 0.4 }), t.x, t.y1, 0);
            U.gas[q] = malla(new T.CylinderGeometry(t.r - 0.02, t.r - 0.02, 1, 16), mat('#ffffff', { transparent: true, opacity: 0.6, depthWrite: false }), t.x, t.y1, 0); U.gas[q].renderOrder = 3;
            // El agua que queda dentro del tubo (baja cuando entra gas) y su menisco claro.
            U.aguaTubo = U.aguaTubo || {}; U.aguaTubo[q] = malla(new T.CylinderGeometry(t.r - 0.025, t.r - 0.025, 1, 16), mat(OBJ.aguaTubo, { transparent: true, opacity: 0.85, depthWrite: false }), t.x, t.y0, 0); U.aguaTubo[q].renderOrder = 3;
            U.menisco = U.menisco || {}; U.menisco[q] = malla(new T.TorusGeometry(t.r - 0.03, 0.018, 6, 20), new T.MeshBasicMaterial({ color: '#ffffff' }), t.x, t.y1, 0); U.menisco[q].rotation.x = PI / 2;
            const el = a.electrodos[q]; malla(new T.BoxGeometry(0.16, 0.24, 0.04), mat(OBJ.platino), el[0], el[1], el[2]);
          }
        } else if (a.tipo === 'cobreado') {
          vaso(a.vasos[0], OBJ.sulfato, 0.5);
          malla(new T.CylinderGeometry(0.035, 0.035, a.varilla[1][0] - a.varilla[0][0], 10), vid({ opacity: 0.6 }), (a.varilla[0][0] + a.varilla[1][0]) / 2, a.varilla[0][1], 0).rotation.z = PI / 2;
          // La llave: argolla, caña y dientes; cuelga de un alambre.
          const L = a.llave, g = new T.Group(); g.position.set(L.x, 0, 0); piv.add(g);
          const mLl = mat(OBJ.llave); U.mLlave = mLl;
          const arg = new T.Mesh(new T.TorusGeometry(0.2, 0.07, 10, 24), mLl); arg.position.y = L.y1 - 0.2; g.add(arg);
          const cana = new T.Mesh(new T.BoxGeometry(0.12, L.y1 - L.y0 - 0.38, 0.04), mLl); cana.position.y = (L.y0 + L.y1 - 0.4) / 2; g.add(cana);
          for (const [y, w] of [[L.y0 + 0.05, 0.13], [L.y0 + 0.17, 0.08], [L.y0 + 0.29, 0.12]]) { const dt = new T.Mesh(new T.BoxGeometry(w, 0.07, 0.04), mLl); dt.position.set(0.06 + w / 2, y, 0); g.add(dt); }
          U.llave = g;
          malla(new T.CylinderGeometry(0.008, 0.008, a.varilla[0][1] - L.y1, 5), mat('#8d8f94'), L.x, (a.varilla[0][1] + L.y1) / 2, 0);
          U.barra = malla(new T.CylinderGeometry(1, 1, a.barra.y1 - a.barra.y0, 16), mat(OBJ.cobre), a.barra.x, (a.barra.y0 + a.barra.y1) / 2, 0);
          U.cat = arg;
        } else if (a.tipo === 'refinacion') {
          // Cuba rectangular: fondo y paredes de polímero, frente de acrílico, y el electrolito.
          const t = a.tanque, x0 = t.x - t.ancho / 2, x1 = t.x + t.ancho / 2, z0 = -t.fondo / 2, z1 = t.fondo / 2;
          malla(new T.BoxGeometry(t.ancho + 0.1, 0.06, t.fondo + 0.1), mat(OBJ.tanque), t.x, 0.03, 0);
          malla(new T.BoxGeometry(t.ancho + 0.1, t.alto, 0.05), mat(OBJ.tanque), t.x, t.alto / 2, z0);
          for (const x of [x0, x1]) malla(new T.BoxGeometry(0.05, t.alto, t.fondo + 0.1), mat(OBJ.tanque, { transparent: true, opacity: 0.7 }), x, t.alto / 2, 0);
          malla(new T.BoxGeometry(t.ancho + 0.1, t.alto, 0.03), vid({ opacity: 0.18 }), t.x, t.alto / 2, z1);
          malla(new T.BoxGeometry(t.ancho - 0.02, t.nivel - 0.06, t.fondo - 0.04), mat(OBJ.sulfato, { transparent: true, opacity: 0.32, depthWrite: false }), t.x, 0.06 + (t.nivel - 0.06) / 2, 0);
          U.placas = { an: placa(a.placas.an, OBJ.cobreImpuro, t.nivel), ca: placa(a.placas.ca, OBJ.cobre, t.nivel) };
          // Barras de cobre a lo largo de los bordes y las orejas de cada placa apoyadas en ellas.
          for (const pl of [a.placas.an, a.placas.ca]) malla(new T.BoxGeometry(Math.max(0.05, pl.g0), 0.06, t.fondo + 0.16), mat(pl === a.placas.an ? OBJ.cobreImpuro : OBJ.cobre), pl.x, t.alto + 0.08, 0);
          U.cat = U.placas.ca.seca;
        } else {
          // NaCl fundido: resistencia al rojo, crisol de cerámica, sal encendida, barras, campana y pozo de sodio.
          const c = a.crisol;
          malla(new T.CylinderGeometry(c.R + 0.25, c.R + 0.3, c.y0, h.SEG), mat('#4a4b50'), c.x, c.y0 / 2, 0);
          malla(new T.TorusGeometry(c.R * 0.7, 0.04, 6, h.SEG), new T.MeshBasicMaterial({ color: OBJ.resistencia }), c.x, c.y0 + 0.005, 0).rotation.x = PI / 2;
          const perfil = [[0.0, 0], [c.R * 0.8, 0], [c.R * 0.92, 0.08], [c.R, c.H]].map(([x, y]) => new T.Vector2(x, y));
          malla(new T.LatheGeometry(perfil, h.SEG), mat(OBJ.crisol, { transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), c.x, c.y0, 0);
          malla(new T.TorusGeometry(c.R, 0.035, 6, h.SEG), mat(OBJ.crisol), c.x, c.y0 + c.H, 0).rotation.x = PI / 2;
          const rS = c.R * 0.8 + (c.R - c.R * 0.8) * clamp(c.nivel / c.H, 0, 1);
          malla(new T.CylinderGeometry(rS - 0.03, c.R * 0.8, c.nivel - 0.02, h.SEG), mat(OBJ.sal, { emissive: new T.Color(OBJ.sal), emissiveIntensity: oscuro ? 0.55 : 0.4, transparent: true, opacity: 0.82, depthWrite: false }), c.x, c.y0 + 0.01 + (c.nivel - 0.02) / 2, 0);
          if (!h.ahorro && T.PointLight) { const luz = new T.PointLight('#ffe7b8', 1.2, 3.5, 2); luz.position.set(c.x, c.y0 + c.nivel + 0.3, 0.3); piv.add(luz); }
          for (const [q, col] of [['ca', OBJ.fierro], ['an', OBJ.grafito]]) { const b = a.barras[q], m = malla(new T.CylinderGeometry(b.r, b.r, b.y1 - b.y0, 14), mat(col), b.x, (b.y0 + b.y1) / 2, 0); if (q === 'ca') U.cat = m; }
          const cm = a.campana;
          malla(new T.CylinderGeometry(cm.r, cm.r, cm.y1 - cm.y0, 16, 1, true), vid({ opacity: 0.38 }), cm.x, (cm.y0 + cm.y1) / 2, 0);
          malla(new T.CylinderGeometry(cm.r, cm.r, 0.03, 16), vid({ opacity: 0.5 }), cm.x, cm.y1, 0);
          U.gas = { an: malla(new T.CylinderGeometry(cm.r - 0.02, cm.r - 0.02, 1, 16), mat(OBJ.cloro, { transparent: true, opacity: 0.8, depthWrite: false }), cm.x, cm.y1, 0) };
          U.sodio = malla(new T.CylinderGeometry(1, 1, 0.05, 20), mat(OBJ.sodio, { shininess: 90 }), a.barras.ca.x + 0.16, c.y0 + c.nivel + 0.02, 0);
        }
      }
      U.rot.an = etq(a.rot.an, { color: d.anodo.g !== null ? 'c-o' : undefined });
      U.rot.ca = etq(a.rot.ca, { color: d.catodo.g !== null ? 'c-o' : undefined });
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const U = piv.userData, a = U.a, mm = new T.Matrix4(), q0 = new T.Quaternion(), V = (x, y, z) => new T.Vector3(x, y, z), col = new T.Color();
      const mov = (el, p, txt) => el && h.moverEtiqueta(el, V(p[0] - a.cx, p[1] - a.centro, p[2]), txt);
      const ps = particulas(d, a), R = d.rotulos || {};
      let ke = 0, kp = 0;
      for (const q of ps) {
        const s = q.escala || 1;
        if (q.tipo === 'e') { mm.compose(V(...q.p), q0, V(1, 1, 1)); U.ie.setMatrixAt(ke++, mm); continue; }
        if (kp >= U.ipMax) break;
        const k = q.tipo === 'burbuja' ? 1.8 : q.tipo === 'cloro' ? 1.4 : q.tipo === 'sodio' ? 1.2 : q.tipo === 'lodo' ? 1.5 : 1;
        mm.compose(V(...q.p), q0, V(s * k, s * k, s * k)); U.ip.setMatrixAt(kp, mm);
        U.ip.setColorAt(kp++, col.set(q.tipo === 'burbuja' ? '#f4f8fb' : OBJ[q.tipo] || OBJ.cation));
      }
      U.ip.count = Math.max(0, kp);
      U.ie.instanceMatrix.needsUpdate = true; U.ip.instanceMatrix.needsUpdate = true; if (U.ip.instanceColor) U.ip.instanceColor.needsUpdate = true;
      // Placas: el grosor de la parte mojada sigue al metal que se gana o se pierde.
      if (U.placas) for (const q of ['an', 'ca']) { const p = U.placas[q]; const cm = d[q === 'an' ? 'anodo' : 'catodo'].cm3, g = grosor(p.pl, cm), w = anchoPlaca(p.pl, cm); p.moj.scale.set(p.pl.eje === 'x' ? g : w, 1, p.pl.eje === 'x' ? w : g); }
      if (U.barra) { const r = radioBarra(a.barra, d.anodo.cm3); U.barra.scale.set(r, 1, r); }
      if (U.mLlave) U.mLlave.color.set(OBJ.llave).lerp(col.set(OBJ.cobre), capa(d.catodo.g));
      if (U.gas) for (const q of Object.keys(U.gas)) {
        const L = d[q === 'an' ? 'anodo' : 'catodo'].L, t = a.tipo === 'agua' ? a.tubos[q] : a.campana, hh = a.tipo === 'agua' ? altoGas(L, KL, 1.5) : altoGas(L, KL_CL, 0.86);
        U.gas[q].visible = hh > 0.005; U.gas[q].scale.y = Math.max(0.001, hh); U.gas[q].position.y = t.y1 - hh / 2;
        if (U.aguaTubo) { const ha = Math.max(0.001, t.y1 - hh - t.y0); U.aguaTubo[q].scale.y = ha; U.aguaTubo[q].position.y = t.y0 + ha / 2; U.menisco[q].position.y = t.y1 - hh; }
      }
      if (U.sodio) { const r = radioSodio(d.catodo.cm3); U.sodio.visible = r > 0; U.sodio.scale.set(Math.max(0.001, r), 1, Math.max(0.001, r)); }
      // Foco: se enciende con la corriente (más corriente, más luz).
      if (U.foco) {
        const k = (d.min || 0) > 0 ? clamp(0.25 + 0.075 * d.I, 0, 1) : 0;
        U.foco.material.emissiveIntensity = 1.4 * k; U.halo.material.opacity = 0.28 * k; if (U.luz) U.luz.intensity = 2.2 * k;
      }
      // Anillo de cada hito alrededor del cátodo.
      const an = anillo(d), cat = a.tipo === 'pila' || a.tipo === 'refinacion' ? [a.placas.ca.x, 0.7, 0] : a.tipo === 'agua' ? [a.tubos.ca.x, 0.6, 0] : a.tipo === 'nacl' ? [a.barras.ca.x, a.crisol.y0 + a.crisol.nivel, 0] : [a.llave.x, 0.7, 0];
      U.anillo.visible = !!an;
      if (an) { const s = 0.5 + 0.9 * an.f; U.anillo.scale.set(s, s, s); U.anillo.position.set(...cat); U.anillo.material.opacity = 0.75 * (1 - an.f); }
      if (d.hito !== U.hito) { U.hito = d.hito; const A = Kit.ambiente3d; if (A && A.pulso && U.cat && d.hito > 0) A.pulso(U.cat); }
      mov(U.rot.e, a.rot.e, R.e || 'e⁻');
      mov(U.rot.an, a.rot.an, R.an || ''); mov(U.rot.ca, a.rot.ca, R.ca || '');
      mov(U.rot.sa, a.rot.sa); mov(U.rot.sc, a.rot.sc);
      if (U.rot.fem) mov(U.rot.fem, a.rot.fem, R.fem || '');
      if (U.rot.Q) mov(U.rot.Q, a.rot.Q, R.Q || '');
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-electro-3d', dibujar, alt, montar, armado, particulas, camino, enCamino, grosor, anchoPlaca, radioBarra, altoGas, capa, radioSodio, granosLodo, anillo,
    OBJ, KG, KL, KL_CL, NE, forma: SPEC.forma, SPEC };
});
