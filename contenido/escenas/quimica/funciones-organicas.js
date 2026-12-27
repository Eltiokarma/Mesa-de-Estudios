/*
 * Funciones orgánicas en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Las moléculas de la pieza quim-molecula se arman
 * en bolas y varillas (Holo.lab, `modelo`) y al lado va la cosa donde el alumno se las encuentra.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · cada H del grupo está a la vista: «CH₃» es una bola gris con sus tres bolitas, y se cuentan;
 *   · la zona pintada es el grupo funcional: queda detrás de sus átomos y no los tapa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.funciones-organicas'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos || !q.datos.atomos) return null;
  // En la esterificación el éster se junta un poco para que la molécula de agua que sale quede suelta a su derecha.
  const junta = p => (/^c[fa]\d/.test(p.id) ? { ...p, x: p.x * 0.88 } : p.t === '+' && p.y > 3 ? { ...p, x: 6.35 } : p);
  const d = q.idea === 'acido-ester' && q.datos.atomos.some(a => a.id === 'df0') ? { ...q.datos, atomos: q.datos.atomos.map(junta), textos: (q.datos.textos || []).map(junta) } : q.datos, corte = (q.estado && q.estado.corte) || 0, juega = q.momento === 'juega', v = q.valores || {}, O = M.cosas, W = 4.85, L = lab()(M, d, W, corte), u = L.u;
  // Dónde se la encuentra: el frasco lleva el nombre de la sustancia.
  const COSA = {
    etanol: p => O.botella('co', p, 76 * u, { r: 17 * u, rotulo: 'alcohol', tam: 12 }), metoximetano: p => aerosol(p), fenol: p => O.frasco('co', p, 66 * u, { mat: 'teja', rotulo: 'fenol', tam: 12.5 }),
    propanona: p => O.frasco('co', p, 62 * u, { mat: 'goma', rotulo: 'acetona', tam: 11 }), 'acido-etanoico': p => O.botella('co', p, 80 * u, { r: 17 * u, liquido: 'vinagre', rotulo: 'vinagre', tam: 12 }), metilamina: p => pescado(p),
  };
  // Un aerosol: el metoximetano es el gas que empuja la laca.
  const aerosol = ([x, y, z]) => { const r = 15 * u; return [O.torno('co', x, y, z, [[r * 0.96, 0], [r, 2 * u], [r, 52 * u], [r * 0.5, 61 * u]], 'acero', { txt: 'laca', tam: 13 }), O.torno('cb', x, y, z + 61 * u, [[r * 0.36, 0], [r * 0.36, 8 * u]], 'plastico'), ...[0, 1, 2, 3, 4].map(i => M.esfera(`cg${i}`, [x + (13 + i * 5) * u, y, z + (66 + (i % 3 - 1) * i * 1.6) * u], (1.5 + i * 0.35) * u, undefined, { m: 'vidrio', sinSombra: true }))]; };
  // Un pescado en su plato: su olor es de aminas.
  const pescado = ([x, y, z]) => [...O.plato('co', [x, y, z], 37 * u, 'pared'), M.globo('cp', [x - 20 * u, y, z + 12 * u], [x + 12 * u, y, z + 12 * u], 9 * u, 4 * u, undefined, { m: 'acero' }), O.cara('cq', [[x + 12 * u, y, z + 12 * u], [x + 27 * u, y, z + 21 * u], [x + 23 * u, y, z + 12 * u], [x + 27 * u, y, z + 3 * u]], 'hierro', { a: 1, a0: 1 }), M.esfera('co2', [x - 22 * u, y - 8 * u, z + 14 * u], 1.6 * u, undefined, { m: 'noche' })];
  const generico = p => [...O.frasco('co', p, 58 * u, { tapa: 'noche' }), M.l('con', [p[0], p[1], p[2]], NOMBRE[v.k], { tam: 13, peso: 600, dy: 14 })], NOMBRE = { propanal: 'propanal', butanal: 'butanal', butanona: 'butanona', etanamida: 'etanamida', etanonitrilo: 'etanonitrilo', 'etanoato-de-metilo': 'un éster' };
  const cosa = juega && (COSA[v.k] || (NOMBRE[v.k] && generico)), solo = !d.enlaces.some(e => e.desde) && !(d.flechas || []).length, ebulle = (d.textos || []).some(t => /°C/.test(t.t)), m = L.modelo(ebulle ? { x: 20, z: 6, w: 284, h: 182, max: 52 } : cosa ? { x: 44, z: 6, w: 236, h: 178, max: 58 } : { x: 0, z: 6, w: 322, h: solo ? 182 : 214, max: solo ? 60 : 46 }), alto = Math.max(cosa ? 92 : 80, m.alto + 12) * u;
  // En los pasos, la cosa sale con su molécula; y las dos temperaturas de ebullición, en dos termómetros con la misma escala.
  const deCasa = () => { if (ebulle) return d.textos.filter(t => /°C/.test(t.t)).map((t, i) => [`el termómetro ${i + 1}`, O.termometro(`te${i}`, [-143 * u, 0, m.Z(t.y) - 34 * u], 70 * u, (Number(t.t.replace('−', '-').replace(' °C', '')) + 40) / 140, { r: 4 * u })]); if (q.momento !== 'mira') return [];
    const f = { 'aldehido-cetona': [2, COSA.propanona, -118, 0], 'amina-amida-nitrilo': [1, COSA.metilamina, 122, m.alto - 46], 'isomeria-funcion': [1, COSA.etanol, 118, m.alto - 78] }[q.idea]; return f && corte >= f[0] ? [['la cosa', f[1]([f[2] * u, 0, f[3] * u])]] : []; };
  const nombra = l => l.map((c, i) => [`la molécula ${i + 1}`, c]);
  // El OH que se corre por la cadena.
  const oh = juega && v.p !== undefined && d.atomos.find(a => /OH|HO/.test(a.t)), asa = oh ? [['el asa', [M.asa('asa', [m.X(oh.x), -0.5, m.Z(oh.y)], [{ control: 'p', dir: [m.X(1.25) - m.X(0), 0, 0] }], 'd')]]] : [];
  return { ...M.actos([['el grupo', m.marco], ...nombra(m.partes), ['los letreros', m.letras], ...(cosa ? [['la cosa', cosa([-122 * u, 0, Math.max(NOMBRE[v.k] && !COSA[v.k] ? 14 : 0, m.alto / 2 - 44) * u])]] : []), ...deCasa(), ...asa].filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.08, giro: 0, aire: 8, dura: q.momento === 'mira' || q.real ? 1300 : 600, libre: true, ...(oh ? { dice: 'Jala el OH por la cadena', toque: () => null } : {}) };
});
