/*
 * Escenas 3D de Hidrocarburos (Mesa 7, 22 dic 2026; docs/3d.md): cinco parejas de moléculas para la mesa «Modelos sobre
 * la mesada» (quimica.hidrocarburos). Convierte los valores de la mesa en lo que dibuja la pieza «quim-hidrocarburos-3d»
 * y en lo que miden su lectura y sus retos (regla 1). Etano, cis- y trans-but-2-eno salen del motor de
 * plantillas/hidrocarburos (conformacion), igual que los puntos de ebullición (su tabla del CRC Handbook); las demás se
 * arman aquí con geometría ideal. Sin DOM: window.Hidrocarburos3D en el navegador, require en Node.
 *
 *   escena({ caso, giro, lamina }) → { caso, giro, moleculas: [A, B], datos, … }
 *     caso   'simple'   etano y eteno: la mitad de arriba del etano gira sobre el enlace simple; el doble no gira
 *            'lados'    cis- y trans-but-2-eno: los CH₃ del mismo lado o de lados opuestos
 *            'cadena'   pentano (zigzag) y 2,2-dimetilpropano (ramificado): los dos son C₅H₁₂
 *            'recto'    eteno (120°) y etino (180°)
 *            'anillos'  benceno (plano) y ciclohexano (en silla), uno sobre el otro
 *     giro   grados: en 'simple' gira media molécula de etano; en los demás gira el modelo entero sobre su soporte
 *     lamina 'si' | 'no': una lámina plana de vidrio por el medio del modelo; enPlano cuenta los átomos que caen en ella
 *
 * Largos en pm: C–C 154, C=C 134, C≡C 120, benceno 140, C–H 109 (106 en el etino). Ángulos ideales: 109,47°, 120°, 180°
 * (OpenStax Organic Chemistry §1.8–1.9 y §15.2). Posiciones en largos de C–C (154 pm = 1), con y hacia arriba. Las
 * moléculas van de pie: el eje de la cadena es el eje y. La lámina es el plano z = 0 del modelo (en los anillos, y = 0).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/hidrocarburos/motor.js') : () => root.MotorHidrocarburos);
  if (nodo) module.exports = api;
  else root.Hidrocarburos3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const U = 154, CH = 109, CdC = 134, CtC = 120, CHt = 106, AR = 140, RAD = Math.PI / 180;
  const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const men = (a, b) => mas(a, b, -1), pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], largo = a => Math.hypot(...a);
  const uni = a => { const m = largo(a); return [a[0] / m, a[1] / m, a[2] / m]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const CASOS = ['simple', 'lados', 'cadena', 'recto', 'anillos'];
  const SUB = '₀₁₂₃₄₅₆₇₈₉', sub = n => String(n).replace(/\d/g, d => SUB[d]);

  // Un armador: átomos y enlaces en pm; `hidrogenos` completa un carbono sp³ con sus H en tetraedro.
  function armador() {
    const at = [], en = [];
    const pon = (t, pos) => at.push({ id: at.length, t, pos }) - 1;
    const une = (a, b, orden = 1) => en.push({ a, b, orden });
    function hidrogenos(i) {
      const C = at[i].pos, vec = en.filter(e => e.a === i || e.b === i).map(e => (e.a === i ? e.b : e.a)), dirs = vec.map(v => uni(men(at[v].pos, C)));
      let nuevas = [];
      if (dirs.length === 2) {                                         // CH₂: dos H, a los dos lados del plano de la cadena
        const u = uni(mas(dirs[0], dirs[1])).map(x => -x), w = uni(cruz(dirs[0], dirs[1])), m = Math.acos(-1 / 3) / 2;
        nuevas = [1, -1].map(s => mas(u.map(x => x * Math.cos(m)), w, s * Math.sin(m)));
      } else if (dirs.length === 1) {                                  // CH₃: tres H alternados, uno opuesto al carbono siguiente
        const p = vec[0], q = en.filter(e => e.a === p || e.b === p).map(e => (e.a === p ? e.b : e.a)).find(x => x !== i);
        const u = dirs[0].map(x => -x), w = men(at[q].pos, at[p].pos), e1 = uni(men(w, u.map(x => x * pto(w, u)))).map(x => -x), e2 = cruz(u, e1);
        nuevas = [0, 120, 240].map(g => mas(u.map(x => x / 3), mas(e1.map(x => x * Math.cos(g * RAD)), e2, Math.sin(g * RAD)), Math.sqrt(8) / 3));
      }
      for (const d of nuevas) une(i, pon('H', mas(C, d, CH)));
    }
    return { at, en, pon, une, hidrogenos };
  }
  // Del motor de la plantilla (enlace central sobre x, en largos de C–C) a de pie (enlace central sobre y), en pm.
  function delMotor(mol, phi) {
    const c = motor().conformacion(mol, phi), idx = new Map(c.atomos.map((a, i) => [a.id, i]));
    return { at: c.atomos.map((a, id) => ({ id, t: a.t, pos: [-a.pos[1] * U, a.pos[0] * U, a.pos[2] * U] })), en: c.enlaces.map(e => ({ a: idx.get(e.a), b: idx.get(e.b), orden: e.orden })) };
  }
  const ARMAR = {
    etano: () => delMotor('etano', 0),
    cis: () => delMotor('cis-but-2-eno'),
    trans: () => delMotor('trans-but-2-eno'),
    eteno() {
      const m = armador(), a = m.pon('C', [0, -CdC / 2, 0]), b = m.pon('C', [0, CdC / 2, 0]); m.une(a, b, 2);
      for (const [c, s] of [[a, -1], [b, 1]]) for (const l of [-1, 1]) m.une(c, m.pon('H', [l * CH * Math.sin(60 * RAD), s * (CdC / 2 + CH * Math.cos(60 * RAD)), 0]));
      return m;
    },
    etino() {
      const m = armador(), a = m.pon('C', [0, -CtC / 2, 0]), b = m.pon('C', [0, CtC / 2, 0]); m.une(a, b, 3);
      m.une(a, m.pon('H', [0, -CtC / 2 - CHt, 0])); m.une(b, m.pon('H', [0, CtC / 2 + CHt, 0]));
      return m;
    },
    pentano() {
      const m = armador(), s = Math.acos(-1 / 3) / 2;                  // zigzag en el plano z = 0
      for (let i = 0; i < 5; i++) { m.pon('C', [(i % 2 ? 1 : -1) * U * Math.cos(s) / 2, (i - 2) * U * Math.sin(s), 0]); if (i) m.une(i - 1, i); }
      for (let i = 0; i < 5; i++) m.hidrogenos(i);
      return m;
    },
    dimetilpropano() {
      const m = armador(); m.pon('C', [0, 0, 0]);
      m.une(0, m.pon('C', [0, U, 0]));
      for (const g of [0, 120, 240]) m.une(0, m.pon('C', [U * Math.sqrt(8) / 3 * Math.cos(g * RAD), -U / 3, U * Math.sqrt(8) / 3 * Math.sin(g * RAD)]));
      for (let i = 1; i < 5; i++) m.hidrogenos(i);
      return m;
    },
    benceno() {
      const m = armador();
      for (let i = 0; i < 6; i++) m.pon('C', [AR * Math.cos(60 * i * RAD), 0, AR * Math.sin(60 * i * RAD)]);
      for (let i = 0; i < 6; i++) { m.une(i, (i + 1) % 6, 1.5); m.une(i, m.pon('H', [(AR + CH) * Math.cos(60 * i * RAD), 0, (AR + CH) * Math.sin(60 * i * RAD)])); }
      return m;
    },
    ciclohexano() {
      const m = armador(), R = U * Math.sqrt(8) / 3;                   // silla: los C suben y bajan U/6 respecto del medio
      for (let i = 0; i < 6; i++) m.pon('C', [R * Math.cos(60 * i * RAD), (i % 2 ? 1 : -1) * U / 6, R * Math.sin(60 * i * RAD)]);
      for (let i = 0; i < 6; i++) m.une(i, (i + 1) % 6, 1);
      for (let i = 0; i < 6; i++) m.hidrogenos(i);
      return m;
    },
  };
  const NOMBRE = { etano: 'Etano', eteno: 'Eteno', cis: 'cis-but-2-eno', trans: 'trans-but-2-eno', pentano: 'Pentano', dimetilpropano: '2,2-dimetilpropano', etino: 'Etino', benceno: 'Benceno', ciclohexano: 'Ciclohexano' };
  const PAREJA = { simple: ['etano', 'eteno'], lados: ['cis', 'trans'], cadena: ['pentano', 'dimetilpropano'], recto: ['eteno', 'etino'], anillos: ['benceno', 'ciclohexano'] };
  const norm = g => ((g % 360) + 360) % 360;
  const girarY = (p, g) => { const a = g * RAD; return [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)]; };
  const angulo = (a, b, c) => Math.acos(Math.max(-1, Math.min(1, pto(uni(men(a, b)), uni(men(c, b)))))) / RAD;

  const cache = new Map();
  function base(k) {
    if (!cache.has(k)) {
      const m = ARMAR[k](), C = m.at.filter(a => a.t === 'C').length, H = m.at.length - C;
      cache.set(k, { atomos: m.at, enlaces: m.en, C, H, formula: `C${sub(C)}H${sub(H)}` });
    }
    return cache.get(k);
  }
  // Una molécula con su giro: `mitad` son los átomos que giran solos (el etano: el carbono de arriba y sus H).
  function molecula(k, caso, giro) {
    const b = base(k), g = norm(giro), eje = k === 'benceno' || k === 'ciclohexano' ? 1 : 2, media = caso === 'simple' && k === 'etano';
    const mitad = media ? b.atomos.filter(a => a.pos[1] > 0).map(a => a.id) : [];
    const pos = b.atomos.map(a => (mitad.includes(a.id) ? girarY(a.pos, -g) : a.pos));     // en el sistema del modelo; −g: el sentido de φ en el motor
    const enPlano = pos.filter(p => Math.abs(p[eje]) < 1).length;       // a menos de 1 pm de la lámina
    const r = { id: k, nombre: NOMBRE[k], formula: b.formula, C: b.C, H: b.H, total: b.atomos.length, atomos: b.atomos, pos, enlaces: b.enlaces, mitad,
      giraMitad: media ? -g : 0, giraTodo: caso === 'simple' ? 0 : g, enPlano, plano: enPlano === b.atomos.length };
    if (media) { const x = g % 120; r.forma = x === 0 ? 'eclipsada' : x === 60 ? 'alternada' : 'intermedia'; }
    if (k === 'cis' || k === 'trans') {                                 // los dos carbonos CH₃: los que no llevan el doble
      const d = b.enlaces.find(e => e.orden === 2), m = b.atomos.filter(a => a.t === 'C' && a.id !== d.a && a.id !== d.b);
      r.metilos = m.map(a => a.id); r.distancia = largo(men(m[0].pos, m[1].pos));
    }
    if (k === 'eteno' || k === 'etino') { const h = b.atomos.filter(a => a.t === 'H' && a.pos[1] > 0).sort((p, q) => q.pos[0] - p.pos[0])[0]; r.arco = [h.id, 1, 0]; r.angulo = angulo(h.pos, b.atomos[1].pos, b.atomos[0].pos); }
    if (k === 'benceno' || k === 'ciclohexano') { const ys = b.atomos.filter(a => a.t === 'C').map(a => a.pos[1]); r.desnivel = Math.max(...ys) - Math.min(...ys); }
    if (caso === 'cadena') r.teb = motor().ebullicion(k === 'pentano' ? 'CCCCC' : 'CC(C)(C)C').teb;
    return r;
  }
  return { escena, molecula, CASOS, PAREJA, NOMBRE, base, girarY, angulo, U };

  function escena(v) {
    if (!CASOS.includes(v.caso)) throw new Error(`hidrocarburos3d: no conozco el caso «${v.caso}»`);
    const conLamina = v.lamina === 'si', giro = norm(v.giro || 0), ms = PAREJA[v.caso].map(k => molecula(k, v.caso, giro)), anillos = v.caso === 'anillos';
    const X = { cadena: 1.75, lados: 1.85 }[v.caso] || 1.6;
    const modelos = ms.map((m, i) => {
      const p = m.atomos.map(a => a.pos.map(x => x / U)), bajo = Math.min(...p.map(q => q[1]));
      // De qué átomo se sostiene: el más bajo que cae sobre el eje, o el eje mismo entre los dos anillos.
      const ap = p.filter(q => Math.hypot(q[0], q[2]) < 0.6).map(q => q).sort((a, b) => a[1] - b[1])[0] || [0, 0, 0];
      const en = anillos ? [0, i ? 3.05 : 1.15, 0] : [i ? X : -X, 0.62 - bajo, 0];
      const w = Math.max(...p.map(q => Math.abs(q[0]))) + 0.35, y0 = bajo - 0.3, y1 = Math.max(...p.map(q => q[1])) + 0.3;
      return {
        id: m.id, en, apoyo: anillos ? [0, 0, 0] : ap, giro: m.giraTodo, giroMitad: m.giraMitad, mitad: m.mitad,
        atomos: m.atomos.map((a, k) => ({ t: a.t, pos: p[k] })), enlaces: m.enlaces, aro: m.id === 'benceno' ? 0.56 : 0,
        lamina: conLamina ? (anillos ? { eje: 'y', tam: [4, 4], medio: 0 } : { eje: 'z', tam: [w * 2, y1 - y0], medio: (y0 + y1) / 2 }) : null,
        cota: m.metilos ? { a: m.metilos[0], b: m.metilos[1], texto: `${Math.round(m.distancia)} pm` } : null,
        arco: v.caso === 'recto' ? { ids: m.arco, texto: `${Math.round(m.angulo)}°` } : null,
        rotulo: m.nombre, formula: m.formula, vuelta: v.caso === 'simple' && m.id === 'etano',
      };
    });
    const [a, b] = ms, dice = {
      simple: `Etano con la mitad de arriba girada ${Math.round(giro)}° (${a.forma}) y eteno, cuyo enlace doble no gira.`,
      lados: `cis-but-2-eno, con sus CH₃ del mismo lado, a ${Math.round(a.distancia || 0)} pm, y trans-but-2-eno, con sus CH₃ en lados opuestos, a ${Math.round(b.distancia || 0)} pm.`,
      cadena: `Pentano en zigzag y 2,2-dimetilpropano ramificado: los dos son ${a.formula}.`,
      recto: `Eteno, con ángulo H–C–C de ${Math.round(a.angulo || 0)}°, y etino, recto, de ${Math.round(b.angulo || 0)}°.`,
      anillos: `Benceno, plano, y encima ciclohexano en silla, con un desnivel de ${Math.round(b.desnivel || 0)} pm entre carbonos vecinos.`,
    }[v.caso];
    const alt = `Dos modelos de bolas y varillas sobre una mesada. ${dice}${conLamina ? ` En la lámina caen ${a.enPlano} de ${a.total} átomos del primero y ${b.enPlano} de ${b.total} del segundo.` : ''}`;
    return { caso: v.caso, giro, lamina: conLamina, moleculas: ms, mismaFormula: a.formula === b.formula, datos: { caso: v.caso, modelos, alt } };
  }
});
