/*
 * Moléculas orgánicas en 3D (Mesa 7, 22 dic 2026; docs/3d.md): convierte una sustancia de la vida diaria en lo que dibuja
 * la pieza «quim-organica-3d» y en lo que miden la lectura y los retos de la mesa «Seis olores, seis grupos»
 * (quimica.funciones-organicas). La familia, el grupo y la fórmula salen del motor de la plantilla funciones-organicas
 * (regla 1); aquí se ubican los átomos en el espacio con longitudes y ángulos de enlace de tabla (Å, CRC Handbook,
 * redondeados). Sin DOM: window.Organica3D (con MotorFunciones cargado por `requiere`) o require('./organica3d.js').
 *
 *   escena({ caso, h, t }) → { caso, familia, formula, nombre, grupo, forma, conC_O, ohEnGrupo, carbonos, datos }
 *     caso  'alcohol' etanol · 'vinagre' ácido etanoico · 'quitaesmalte' propanona · 'platano' etanoato de 3-metilbutilo
 *           'pescado' trimetilamina · 'naranja' octanal (uno de los olores de la cáscara)
 *     h     'si' | 'no': si se dibujan los hidrógenos de la cadena (los del grupo se ven siempre)
 *     t     de 0 a 1: avance de las moléculas que suben desde el objeto (repite sin salto)
 *   estructura(smiles) → { at: [{ el, p: [x, y, z], de }], en: [{ a, b, o }] } en Å, con todos los H
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/funciones-organicas/motor.js') : () => root.MotorFunciones;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Organica3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const sum = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), res = (a, b) => a.map((x, i) => x - b[i]);
  const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const uni = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const CASOS = {
    alcohol: { smiles: 'CCO', objeto: 'Alcohol medicinal', comun: 'etanol', visto: 'OH' },
    vinagre: { smiles: 'CC(=O)O', objeto: 'Vinagre', comun: 'ácido acético', visto: 'COOH' },
    quitaesmalte: { smiles: 'CC(=O)C', objeto: 'Quitaesmalte', comun: 'acetona', visto: 'C=O' },
    platano: { smiles: 'CC(=O)OCCC(C)C', objeto: 'Plátano', comun: 'acetato de isoamilo', visto: 'COO' },
    pescado: { smiles: 'CN(C)C', objeto: 'Pescado', comun: 'trimetilamina', visto: 'N' },
    naranja: { smiles: 'CCCCCCCC=O', objeto: 'Cáscara de naranja', comun: 'octanal', visto: 'CHO' },
  };

  // Longitud de enlace (Å). sp2: el átomo tiene un doble enlace.
  function largo(x, y, o, spX, spY) {
    const k = [x, y].sort().join('');
    if (k === 'CH') return 1.09;
    if (k === 'HO') return 0.97;
    if (k === 'HN') return 1.01;
    if (k === 'CO') return o === 2 ? 1.21 : (spX || spY) ? 1.35 : 1.43;
    if (k === 'CN') return 1.47;
    return spX || spY ? 1.51 : 1.53;
  }
  // Ubica los átomos uno tras otro: longitud, ángulo y giro respecto de los dos anteriores. Un átomo con doble enlace
  // reparte a sus vecinos en un plano (180° y 0°); los demás, en tres direcciones separadas 120° (180°, 60° y −60°).
  function estructura(smiles) {
    const m = motor().molecula(smiles), at = m.at.map(a => ({ el: a.el, de: null })), en = m.en.map(e => ({ a: e.a, b: e.b, o: e.o }));
    m.at.forEach((a, i) => { for (let k = 0; k < a.h; k++) { at.push({ el: 'H', de: i }); en.push({ a: i, b: at.length - 1, o: 1 }); } });
    const vec = at.map((_, i) => en.filter(e => e.a === i || e.b === i).map(e => ({ j: e.a === i ? e.b : e.a, o: e.o })));
    const sp2 = vec.map(v => v.some(e => e.o === 2));
    const angulo = i => (sp2[i] ? 120 : at[i].el === 'N' ? 110.9 : at[i].el === 'O' ? (vec[i].some(v => at[v.j].el === 'H') ? 108.5 : 117) : 109.5);
    const L = (i, v) => largo(at[i].el, at[v.j].el, v.o, sp2[i], sp2[v.j]);
    const poner = (g, p, i, v, giro) => {
      const u = uni(res(at[i].p, at[p].p)), w = uni(res(at[g].p, at[p].p)), n = uni(cruz(w, u)), s = cruz(n, u), th = rad(180 - angulo(i)), f = rad(giro);
      // s apunta al lado contrario de g; con giro 180° el vecino nuevo queda del lado opuesto a g (cadena en zigzag).
      const lado = sum(s.map(x => -x * Math.cos(f)), n, Math.sin(f)), l = L(i, v);
      const dir = sum(u.map(x => x * Math.cos(th)), lado, Math.sin(th));
      at[v.j].p = sum(at[i].p, dir, l);
    };
    at[0].p = [0, 0, 0];
    const v0 = vec[0], a0 = rad(angulo(0));
    at[v0[0].j].p = [L(0, v0[0]), 0, 0];
    const otros = v0.slice(1), l1 = otros.length ? L(0, otros[0]) : 0;
    if (otros.length) at[otros[0].j].p = [l1 * Math.cos(a0), l1 * Math.sin(a0), 0];
    otros.slice(1).forEach((v, k) => { const f = rad(k ? -120 : 120), l = L(0, v); at[v.j].p = [l * Math.cos(a0), l * Math.sin(a0) * Math.cos(f), l * Math.sin(a0) * Math.sin(f)]; });
    const cola = [{ g: otros.length ? otros[0].j : null, p: 0, i: v0[0].j }];
    while (cola.length) {
      const { g, p, i } = cola.shift(), hijos = vec[i].filter(v => v.j !== p), giros = sp2[i] ? [180, 0] : [180, 60, -60];
      hijos.forEach((v, k) => { poner(g, p, i, v, giros[k]); });
      hijos.forEach(v => { if (vec[v.j].length > 1) cola.push({ g: p, p: i, i: v.j }); });
    }
    return { molecula: m, at, en, vec };
  }
  // ¿Los tres vecinos de un átomo y él están en un mismo plano? Distancia del átomo al plano de sus vecinos (Å).
  function alturaCentral(e, i) {
    const v = e.vec[i].map(x => e.at[x.j].p);
    if (v.length !== 3) return null;
    return Math.abs(pto(uni(cruz(res(v[1], v[0]), res(v[2], v[0]))), res(e.at[i].p, v[0])));
  }
  // Centra la molécula y la acuesta: su eje más largo va en x, y el átomo pesado más apartado de ese eje, en y.
  function acostar(e) {
    const P = e.at.map(a => a.p), pes = P.filter((_, i) => e.at[i].el !== 'H');
    const c = [0, 1, 2].map(k => (Math.min(...P.map(p => p[k])) + Math.max(...P.map(p => p[k]))) / 2);
    let mejor = [1, 0, 0], d = -1;
    for (const a of pes) for (const b of pes) { const r = res(b, a), l = Math.hypot(...r); if (l > d + 1e-9) { d = l; mejor = r; } }
    const x = uni(mejor);
    let y = [0, 1, 0], m = -1;
    for (const p of pes) { const r = res(p, pes[0]), q = sum(r, x, -pto(r, x)), l = Math.hypot(...q); if (l > m + 1e-9) { m = l; y = q; } }
    y = uni(y); const z = cruz(x, y);
    const Q = P.map(p => { const r = res(p, c); return [pto(r, x), pto(r, y), pto(r, z)]; });
    const cc = [0, 1, 2].map(k => (Math.min(...Q.map(p => p[k])) + Math.max(...Q.map(p => p[k]))) / 2);
    return Q.map(q => res(q, cc));
  }

  const guardadas = {};
  function molecula(caso) {
    if (guardadas[caso]) return guardadas[caso];
    const C = CASOS[caso], M = motor(), e = estructura(C.smiles), fu = M.funcion(e.molecula), pr = fu.principal;
    const g = new Set(pr.atomos);
    // Los H del grupo: los unidos a su O o a su N, y el del carbono del C=O en el aldehído. El CH₂ del alcohol no entra:
    // el grupo es el OH, así que su carbono se saca del resalto.
    if (fu.familia === 'alcohol') g.delete(pr.carbono);
    e.at.forEach((a, i) => { if (a.el === 'H' && g.has(a.de) && (e.at[a.de].el !== 'C' || fu.familia === 'aldehido')) g.add(i); });
    const centro = pr.nitrogeno !== undefined ? pr.nitrogeno : pr.carbono, h = alturaCentral(e, centro), P = acostar(e);
    return (guardadas[caso] = {
      caso, familia: fu.familia, nombreFamilia: fu.nombreFamilia, formula: M.formula(e.molecula).texto.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]),
      nombre: M.nombre(e.molecula).nombre, comun: C.comun, objeto: C.objeto, visto: C.visto, grupo: [...g],
      forma: h === null ? null : h < 0.05 ? 'plano' : 'piramide', altura: h,
      doble: e.en.some(q => q.o === 2 && g.has(q.a) && g.has(q.b)),
      hEnO: e.at.some(a => a.el === 'H' && e.at[a.de].el === 'O'),
      hEnCO: fu.familia === 'aldehido', carbonos: e.at.filter(a => a.el === 'C').length,
      oxigenos: e.at.filter(a => a.el === 'O').length,
      at: e.at.map((a, i) => ({ el: a.el, p: P[i], grupo: g.has(i) })), en: e.en.map(q => ({ a: q.a, b: q.b, o: q.o, grupo: g.has(q.a) && g.has(q.b) })),
    });
  }

  // ---------- Escena ----------
  const CENTRO = [0, 0.95, 0], ANCHO = 4.3, N_AROMA = 5;
  const BOCA = { alcohol: [-0.75, -0.35, 0], vinagre: [-0.75, 0, 0], quitaesmalte: [-0.6, -0.55, 0], platano: [0, -0.9, 0], pescado: [0, -0.95, 0], naranja: [-0.6, -0.55, 0] };
  function escena({ caso, h = 'si', t = 0 }) {
    const m = molecula(caso), ver = i => h !== 'no' || m.at[i].el !== 'H' || m.at[i].grupo;
    const X = m.at.map(a => a.p[0]), esc = Math.min(0.62, ANCHO / (Math.max(...X) - Math.min(...X) + 1));
    const en3 = p => p.map((x, k) => x * esc + CENTRO[k]);
    const atomos = m.at.map((a, i) => ({ i, el: a.el, p: en3(a.p), grupo: a.grupo })).filter(a => ver(a.i));
    const enlaces = m.en.filter(q => ver(q.a) && ver(q.b)).map(q => ({ de: en3(m.at[q.a].p), a: en3(m.at[q.b].p), o: q.o, grupo: q.grupo }));
    const gs = m.at.filter(a => a.grupo).map(a => en3(a.p)), prom = k => gs.reduce((s, p) => s + p[k], 0) / gs.length;
    const boca = BOCA[caso];
    // Las moléculas que huelen: salen del objeto y suben repartidas; al dar la vuelta miden cero, así no hay salto.
    const aroma = Array.from({ length: N_AROMA }, (_, k) => {
      const f = (((t + k / N_AROMA) % 1) + 1) % 1, lado = k % 2 ? 1 : -1, a = 2 * Math.PI * (f + k * 0.37);
      return { p: [boca[0] + lado * f * (0.5 + 0.22 * k) + 0.08 * Math.sin(a), boca[1] + 2.9 * f, boca[2] - 0.3 - 0.5 * f + 0.1 * Math.cos(a)], tam: Math.sin(Math.PI * f) ** 0.6 || 0, giro: 2 * Math.PI * f };
    });
    return Object.assign({}, m, { datos: {
      escena: caso, caso, h, atomos, enlaces, escala: esc, aroma,
      rotulos: [
        { id: 'grupo', texto: `${m.visto} · ${m.nombreFamilia}`, color: 'c-i', en: caso === 'pescado' ? [prom(0) - 1.45, prom(1) + 0.4, prom(2)] : [prom(0), Math.max(...gs.map(p => p[1])) + 0.55, prom(2)] },
        { id: 'objeto', texto: m.objeto, en: [0, -2.12, 1.1] },
      ],
      vista: { giro: caso === 'pescado' ? -28 : -22, inclinacion: 14 },
      alt: `${m.objeto} sobre una mesa y, encima, su molécula ampliada: ${m.comun}, ${m.formula}. Se resalta el grupo ${m.visto}: es ${{ alcohol: 'un alcohol', acido: 'un ácido carboxílico', cetona: 'una cetona', ester: 'un éster', amina: 'una amina', aldehido: 'un aldehído' }[m.familia]}.`,
    } });
  }
  return { escena, estructura, molecula, alturaCentral, CASOS: Object.keys(CASOS), SUSTANCIAS: CASOS };
});
