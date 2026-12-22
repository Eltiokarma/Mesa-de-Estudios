/*
 * Motor de la mesa «Lugares en el plano cartesiano» (Mesa 7, 22 dic 2026). Sin DOM. Un solo punto Q(x; y) mueve cinco
 * lugares: el dron que vuela de A a Q (distancia), la carretera que sube hasta Q (pendiente), el puente de A a Q con su
 * torre en el punto medio, el aspersor cuyo chorro llega a Q (circunferencia) y la antena con borde en Q (parábola).
 *
 * calcular({ caso, x, y }) → los números. escena({ caso, x, y, t, mira }) → { …números, datos } para la pieza
 * geo-analitica-3d. Coordenadas de la escena [X, alto, Z]: en dron, puente y aspersor el plano es el suelo
 * ((x; y) → [x, 0, −y]); en carretera y antena el plano está de pie ((x; y) → [x, y, 0]).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Analitica3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['dron', 'carretera', 'puente', 'aspersor', 'antena'];
  const DE_PIE = { carretera: true, antena: true };
  const INICIO = { dron: [-2, -1], carretera: [-4, 0], puente: [-4, -1], aspersor: [1, 0], antena: [0, 0] };
  const num = (v, d = 2) => { const s = Math.abs(+v.toFixed(d)).toString().replace('.', ','); return +v.toFixed(d) < 0 ? `−${s}` : s; };
  const par = p => `(${num(p[0])}; ${num(p[1])})`;
  const exacto = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
  const igual = v => `${exacto(v) ? '=' : '≈'} ${num(v)}`;

  function calcular({ caso, x, y }) {
    const A = INICIO[caso], dx = x - A[0], dy = y - A[1], r = { caso, A, Q: [x, y], dx, dy };
    if (caso === 'dron') r.d = Math.hypot(dx, dy);
    if (caso === 'carretera') r.m = dy / dx;
    if (caso === 'puente') r.M = [(A[0] + x) / 2, (A[1] + y) / 2];
    if (caso === 'aspersor') { r.r2 = dx * dx + dy * dy; r.r = Math.sqrt(r.r2); }
    // Vértice en el origen y borde en Q: x² = 4py da p; el foco está en (0; p) y la directriz es y = −p.
    if (caso === 'antena') { r.p = x * x / (4 * y); r.F = [0, r.p]; r.QF = Math.hypot(x, y - r.p); r.QD = y + r.p; }
    return r;
  }

  const ALTO = { dron: 2.4, puente: 0.55 };
  function escena(v) {
    const { caso, x, y } = v, t = v.t || 0, r = calcular(v), A = r.A, Q = r.Q;
    const S = (p, alto = 0) => (DE_PIE[caso] ? [p[0], p[1], alto] : [p[0], alto, -p[1]]);
    const lineas = [], puntos = [], moviles = []; let curva = null, alt = '';
    const linea = (id, de, a, color, rotulo, fino) => lineas.push({ id, de, a, color, rotulo: rotulo || '', fino: !!fino });
    const punto = (id, en, color, rotulo) => puntos.push({ id, en, color, rotulo });
    const va = (a, b, s) => a.map((q, i) => q + (b[i] - q) * s);
    if (caso === 'dron') {
      const h = ALTO.dron, C = [x, A[1]];
      linea('dx', S(A), S(C), 'c-o', `Δx = ${num(r.dx)}`); linea('dy', S(C), S(Q), 'c-i', `Δy = ${num(r.dy)}`);
      linea('d', S(A), S(Q), 'c-h', `d ${igual(r.d)}`); linea('vuelo', S(A, h), S(Q, h), 'c-d', '', true);
      punto('A', S(A), '', `A${par(A)}`); punto('Q', S(Q), '', `Q${par(Q)}`);
      moviles.push({ tipo: 'dron', en: S([A[0] + r.dx * t, A[1] + r.dy * t], h), giro: Math.atan2(r.dy, r.dx) });
      alt = `Un dron vuela en línea recta del edificio A${par(A)} al edificio Q${par(Q)}. Avanza ${num(r.dx)} en x y ${num(r.dy)} en y: la distancia es ${num(r.d)}.`;
    } else if (caso === 'carretera') {
      const z = 0.95, C = [x, 0];
      linea('dx', S(A, z), S(C, z), 'c-o', `Δx = ${num(r.dx)}`); linea('dy', S(C, z), S(Q, z), 'c-i', `Δy = ${num(r.dy)}`);
      linea('recta', S(A, z), S(Q, z), 'c-d', `m ${igual(r.m)}`);
      punto('A', S(A, z), '', `A${par(A)}`); punto('Q', S(Q, z), '', `Q${par(Q)}`);
      moviles.push({ tipo: 'auto', en: [A[0] + r.dx * t, r.dy * t, 0], sube: Math.atan2(r.dy, r.dx) });
      alt = `Una carretera sube desde A${par(A)} hasta Q${par(Q)}. Sube ${num(r.dy)} mientras avanza ${num(r.dx)}: la pendiente es ${num(r.m)}.`;
    } else if (caso === 'puente') {
      const h = ALTO.puente, M = r.M;
      linea('am', S(A, h), S(M, h), 'c-o', ''); linea('mq', S(M, h), S(Q, h), 'c-i', '');
      punto('A', S(A, h), '', `A${par(A)}`); punto('Q', S(Q, h), '', `Q${par(Q)}`); punto('M', S(M, h), 'c-h', `M${par(M)}`);
      moviles.push({ tipo: 'auto', en: S([A[0] + r.dx * t, A[1] + r.dy * t], h), giro: Math.atan2(r.dy, r.dx) });
      alt = `Un puente cruza el río desde A${par(A)} hasta Q${par(Q)}. Su torre está en el punto medio M${par(M)}, a la misma distancia de los dos extremos.`;
    } else if (caso === 'aspersor') {
      const en = a => S([A[0] + r.r * Math.cos(a), A[1] + r.r * Math.sin(a)]), a0 = Math.atan2(r.dy, r.dx);
      curva = Array.from({ length: 49 }, (_, i) => en(i * Math.PI / 24));
      linea('radio', S(A), S(Q), 'c-h', `r ${igual(r.r)}`);
      punto('C', S(A), 'c-o', `C${par(A)}`); punto('Q', S(Q), '', `Q${par(Q)}`);
      // El chorro da una vuelta; sus gotas van del centro al borde por un arco. En t = 0 cae justo en Q.
      for (let i = 1; i <= 8; i++) { const s = i / 8, q = va(S(A), en(a0 + 2 * Math.PI * t), s); q[1] = 0.45 * (1 - s) + 1.6 * 4 * s * (1 - s) * 0.6; moviles.push({ tipo: 'gota', en: q }); }
      alt = `Un aspersor en C${par(A)} lanza agua que llega hasta Q${par(Q)}. Al dar la vuelta, el agua cae siempre a ${num(r.r)} del centro: dibuja una circunferencia.`;
    } else {
      const p = r.p, par2 = q => q * q / (4 * p);
      curva = Array.from({ length: 33 }, (_, i) => { const q = x * (i / 16 - 1); return S([q, par2(q)]); });
      linea('directriz', S([-x, -p]), S([x, -p]), 'c-i', 'directriz');
      linea('qf', S(Q), S([0, p]), 'c-h', `QF ${igual(r.QF)}`); linea('qd', S(Q), S([x, -p]), 'c-i', `QD ${igual(r.QD)}`);
      punto('F', S(r.F), 'c-h', `F${par(r.F)}`); punto('Q', S(Q), '', `Q${par(Q)}`);
      // Señales que bajan juntas desde la misma altura, rebotan en el plato y van al foco: todas recorren H + p.
      const H = Math.max(p, y) + 2, s = t * (H + p);
      for (const q of [-0.9, -0.6, -0.3, 0.3, 0.6, 0.9].map(k => k * x)) {
        const baja = H - par2(q);
        moviles.push({ tipo: 'senal', en: S(s <= baja ? [q, H - s] : va([q, par2(q)], r.F, Math.min(1, (s - baja) / (par2(q) + p)))) });
      }
      alt = `Una antena parabólica con el borde en Q${par(Q)}. Las señales rebotan en el plato y llegan juntas al foco F${par(r.F)}. Q está a ${num(r.QF)} del foco y a ${num(r.QD)} de la directriz.`;
    }
    const plano = v.mira === 'plano';
    // La antena puede tener el foco muy alto: se encoge todo el dibujo por igual para que entre en el cuadro.
    const arriba = caso === 'antena' ? Math.max(r.p, y) + 1 : 0, abajo = caso === 'antena' ? r.p + 0.5 : 0;
    const escala = caso === 'antena' ? Math.min(0.42, 4.4 / (arriba + abajo), 2.3 / x) : caso === 'aspersor' ? 0.33 : 0.42;
    const centro = { dron: [1, 0.4, -0.7], puente: [0.8, 0.4, -1], carretera: [0.9, 1.7, 0], aspersor: [1, 0, 0], antena: [0, (arriba - abajo) / 2, 0] }[caso];
    const vista = plano ? { giro: 0, inclinacion: DE_PIE[caso] ? 0 : 90 } : { giro: DE_PIE[caso] ? -32 : -24, inclinacion: DE_PIE[caso] ? 16 : 36 };
    return Object.assign(r, { datos: { caso, dePie: !!DE_PIE[caso], A, Q, r: r.r, p: r.p, M: r.M, vista, escala, centro, distancia: 9, lineas, puntos, curva, moviles, alt } });
  }
  return { CASOS, INICIO, calcular, escena, num, par, igual };
});
