/*
 * Ácidos y bases en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de las piezas de
 * contenido/teoria/quimica/acidos-y-bases.js y pone en la mesa la cosa: el limón y el jabón, los frascos, el medidor de pH
 * con su electrodo, la bureta sobre el matraz.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · el protón es una bolita que cambia de molécula: la misma H, primero de un lado y después del otro;
 *   · cada partícula flota dentro del vaso: fuerte es que casi ninguna molécula quede entera; concentrado, que haya más;
 *   · diluir 100 veces es pasar de un vasito a un balde: los dos están a la misma escala.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.acidos-y-bases'] = f(lab); })(typeof self !== 'undefined' ? self : this, lab => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l } = M, d = { ...q.datos }, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', juega = q.momento === 'juega', predice = q.momento === 'predice', v = q.valores || {}, O = M.cosas;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.13, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o }), ve = x => (x.desde || 0) <= corte;
  const L = (W, x) => lab()(M, { ...d, ...x }, W, corte);
  const ROSA = 8.2; // la fenolftaleína empieza a virar en pH 8,2 (lo dice el último paso de «Mira»)

  // Un frasco de reactivo con sus dos líneas; el medidor con su electrodo dentro de un vaso.
  const frasco = (a, k, x, e, h = 3.1) => [...O.frasco(k, [x, 0, 0], h, { mat: 'tabla', rotulo: e.t, tam: e.t.length > 5 ? 12 : 16 }), ...(e.s ? a.pie(`${k}s`, x, [{ t: e.s, c: /mol\/L/.test(e.s) ? 'o' : undefined, peso: 700, tam: 16 }], { y: -1 }) : [])];
  const mide = (k, x, txt, o = {}) => { const xv = x + 2.15, r = o.r || 0.8, h = o.h || 1.7; return [...O.phmetro(k, [x, 0, 0], 2.3, txt, { c: 'h', tam: 19 }), ...O.cilindro(`${k}v`, [xv, 0, 0], r, h, 0.7, { claro: 0.45 }), O.palo(`${k}e`, [xv, -0.1, 0.35], [xv, -0.1, h + 0.75], 0.09, 'carbon'), O.raya(`${k}c`, [[x + 0.9, 0, 1.6], [x + 1.25, 0, h + 1.15], [xv - 0.2, -0.05, h + 1.2], [xv, -0.1, h + 0.75]], 'carbon', { g: 3, halo: 0 })]; };

  if (d.vista === 'objeto') {
    const de = (W, alto, partes, o) => { const a = L(W); return E(W, alto, [...partes, ['nombre', a.pie('nb', 0, a.dos(d.nombre, 40), { y: -1.1, dy: d.etiquetas && d.etiquetas[0].s ? 36 : 18 })]], o); };
    if (d.objeto === 'limon') return de(3.2, 2.9, [['el limón', O.limon('li', [-1.45, 0, 0], 1.15)], ['el jabón', O.jabon('ja', [1.6, 0, 0], 2.3)]]);
    if (d.objeto === 'frascos') { const n = d.etiquetas.length, W = n > 1 ? 3.3 : 2.6, a = L(W); return de(W, 3.7, d.etiquetas.map((e, i) => [`el frasco de ${e.t}`, frasco(a, `f${i}`, (i - (n - 1) / 2) * 2.9, e)])); }
    if (d.objeto === 'medidor') return de(3.3, 3.6, [['el medidor de pH', mide('me', -1.3, d.lectura)]]);
    if (d.objeto === 'bureta') return de(3, 4.4, [['la bureta', O.bureta('bu', [0.3, 0, 0], 1.75, 2.6, 0.8, { gota: true, pie: 1.15 })], ['el matraz', O.erlenmeyer('er', [0.3, 0, 0.09], 1.6, 0.42)]]);
    return null;
  }

  // ---------- quién da el protón ----------
  if (q.idea === 'acido-da-proton') {
    const AT = { H: { el: 'H', r: 5 }, O: { el: 'O', r: 8 }, N: { el: 'N', r: 8 }, C: { el: 'C', r: 8 }, Cl: { el: 'Cl', r: 10 }, F: { m: 'hoja', r: 8 } };
    // La forma de cada pedazo, con el lado que toca al protón hacia donde va.
    const ES = { Cl: [['Cl', 0, 0]], F: [['F', 0, 0]], 'NO₃': [['O', 5, 0], ['N', -5, 0], ['O', -11, -9], ['O', -11, 9]], 'CH₃COO': [['O', 6, 0], ['C', -4, 0], ['O', -8, -11], ['C', -14, 7], ['H', -21, 1], ['H', -20, 13], ['H', -9, 15]], 'HO': [['O', 0, 0], ['H', -8, 6]], 'H₂O': [['O', -2, 0], ['H', 6, -7], ['H', 6, 7]], 'OH₂': [['O', -2, 0], ['H', 6, -7], ['H', 6, 7]], 'NH₃': [['N', -3, 0], ['H', 2, -9], ['H', 7, 0], ['H', 2, 9]] };
    const W = 4.2, b = L(W, { especies: ES, atomos: AT }), s = b.u * 1.75, e = 1.62, limpia = t => t.replace(/[⁺⁻]/g, ''), xs = d.atomos.filter(ve).map(a => a.x), medio = (Math.min(...xs) + Math.max(...xs)) / 2, dos = d.atomos.some(a => a.y > 1), z0 = dos ? 4.4 : 2.6, P = p => [(p.x - medio) * e, 0, z0 - p.y * 1.25];
    const pone = a => { const p = P(a); return a.t === 'H' ? [M.esfera(a.id, p, 6.5 * s, undefined, { el: 'H' }), l(`${a.id}n`, [p[0], -6 * s, p[2]], 'H', { tam: 14, peso: 700 })] : [...b.molecula(a.id, limpia(a.t), p, s), ...(a.t === 'OH₂⁺' || a.t === 'NH₃⁺' ? [] : [l(`${a.id}n`, [p[0], 0, p[2] - 22 * s], a.t, { tam: 16, peso: 700, dy: 4 })])]; };
    const partes = [['las moléculas', d.atomos.filter(ve).flatMap(pone)], ['las uniones', d.enlaces.filter(ve).map((c, i) => { const [A, B] = [c.a, c.b].map(id => P(d.atomos.find(x => x.id === id))); return O.palo(`u${i}`, A, B, 0.09, 'acero', { atras: 1 }); })], ['los signos', d.textos.filter(ve).map((t, i) => l(`t${i}`, [P(t)[0], 0, z0 - (t.t.length > 1 ? 1.9 * 1.25 + 22 * s : t.y * 1.25)], t.t, { tam: t.t.length > 1 ? 16 : 22, peso: 700, dy: t.t.length > 1 ? 4 : 0 }))], ['el salto del protón', d.flechas.filter(ve).flatMap((f, i) => { const A = P({ x: f.de[0], y: f.de[1] }), B = P({ x: f.a[0], y: f.a[1] }), pts = Array.from({ length: 13 }, (_, j) => [A[0] + (B[0] - A[0]) * j / 12, -0.2, A[2] - 0.1 + 0.55 * Math.sin(Math.PI * j / 12)]); return [M.linea(`f${i}`, pts.slice(0, 12), 'h', { g: 3.2, halo: 0, atras: -2 }), M.flecha(`fp${i}`, pts[10], pts[12], 'h', { g: 3.2, atras: -2 }), l(`fn${i}`, pts[6], [{ t: 'H⁺', c: 'h' }], { tam: 17, peso: 700, dy: -14 })]; })]];
    // Los pares conjugados: un marco enlaza al ácido con la base que queda.
    (d.resaltos || []).filter(ve).forEach((r, i) => { const h = d.enlaces.filter(ve).flatMap(e => (r.atomos.includes(e.a) ? [e.b] : r.atomos.includes(e.b) ? [e.a] : [])), ps = [...new Set([...r.atomos, ...h])].map(id => d.atomos.find(q0 => q0.id === id)), xs2 = ps.map(q0 => P(q0)[0] + (q0.t === 'H' ? 0 : i ? 0.6 : -0.6)), zs = ps.map(q0 => P(q0)[2]), a = Math.min(...xs2) - 0.42, c = Math.max(...xs2) + 0.42, x = (a + c) / 2, lo = Math.min(...zs) - 36 * s, hi = Math.max(...zs) + 20 * s, col = i ? 'f' : 'o'; partes.push([r.texto, [M.linea(`r${i}`, [[a, 0.4, lo], [a, 0.4, hi], [c, 0.4, hi], [c, 0.4, lo], [a, 0.4, lo]], col, { g: 3, halo: 0, atras: 5 }), l(`rn${i}`, [x, 0.4, lo], [{ t: r.texto, c: col }], { tam: 17, peso: 700, dy: 22 })]]); });
    return E(W, dos ? 5.9 : 4, partes, { vuelca: 0.1 });
  }

  // ---------- vasos con sus partículas ----------
  if (d.cajas) {
    const AT = { H: { el: 'H', r: 4.6 }, Hp: { el: 'H', r: 5.6, carga: '+' }, Cl: { el: 'Cl', r: 8 }, Clm: { el: 'Cl', r: 8, carga: '-' }, F: { m: 'hoja', r: 7 }, Fm: { m: 'hoja', r: 7, carga: '-' }, Na: { el: 'Na', r: 7, carga: '+' }, O: { el: 'O', r: 6 }, Om: { el: 'O', r: 6.4, carga: '-' } }, n = d.cajas.length, neutra = q.idea === 'neutralizacion', cs = d.cajas, W = n > 1 ? 4.5 : neutra ? 5 : 3.4, a = L(W, { atomos: AT });
    if (n > 1) return E(W, 4.6, a.vasos(cs, { H: 4.1, R: 1.75, s: 1.02, por: 1, flecha: q.idea === 'constante-de-acidez' }));
    const partes = a.vasos(cs, { H: 3.7, R: neutra ? 1.7 : 2.1, s: neutra ? 0.76 : 1.1, por: 3 });
    if (!neutra) return E(W, 4.2, partes);
    // Cada OH⁻ sale de la bureta: baja lo que se agrega.
    const puso = juega ? v.b || 0 : corte >= 2 || predice ? 4 : 0;
    return E(W, 6.4, [['la bureta', O.bureta('bu', [0.2, 0.2, 0], 3.75, 2.4, 1 - puso / 14, { gota: juega && puso > 0, pie: 2.6 })], ...partes]);
  }

  // ---------- el medidor y la escala ----------
  if (q.idea === 'ph-al-diluir') {
    const W = 4.8, a = L(W), P = d.elementos.filter(ve), S = P.find(e => e.tipo === 'salto'), x = juega ? P[0].x : 2, R = a.reglon({ ...d, elementos: P.map(e => (e.tipo === 'salto' ? e : e.abierto ? { ...e, color: undefined } : e)) }, -4.1, 4.1, 0.3), ALTO = 1.75;
    const mesa = [O.caja('me', -4.5, 0.55, ALTO - 0.14, 4.5, 2.4, ALTO, 'tabla', { atras: 2 }), ...[-4.35, 4.35].map((q0, i) => O.caja(`mp${i}`, q0 - 0.12, 2.1, 0, q0 + 0.12, 2.35, ALTO - 0.14, 'tabla', { atras: 3 }))], arriba = c => O.pon('ar', [0, 1.45, ALTO], c);
    if (juega) return E(W, 5.9, [['la mesa', mesa], ['el medidor', arriba(mide('md', -1.4, `pH ${M.num(x)}`))], ['la escala de pH', R]], { vuelca: 0.1 });
    // Diluir 100 veces, a escala: el volumen crece 100 y el ancho, la raíz cúbica de 100.
    const k = Math.cbrt(100), r = 0.42, h = 0.62, hecho = !!S; return E(W, 6.3, [['la mesa', mesa], ['el frasco de antes', arriba([...O.cilindro('v0', [-3.55, 0, 0], r, h, 0.8, { claro: 0.5 }), l('n0', [-3.55, 0, h], [{ t: 'pH 2', c: 'h' }], { tam: 17, peso: 700, dy: -14 })])], ['cien veces más agua', arriba([M.flecha('fl', [-2.4, -0.3, 0.45], [-0.95, -0.3, 0.45], 't', { g: 4, atras: -2 }), l('x1', [-1.7, -0.3, 0.45], '100 veces', { tam: 15, peso: 700, dy: -30 }), ...O.cilindro('v1', [1.6, 0, 0], r * k, h * k, 0.8, { claro: 0.26 }), l('n1', [1.6, -r * k, h * k * 0.42], [{ t: hecho ? `pH ${M.num(S.b)}` : 'pH ?', c: 'h' }], { tam: 22, peso: 700 })])], ['la escala de pH', R]], { vuelca: 0.1 });
  }

  // ---------- la titulación ----------
  if (q.idea === 'titulacion') {
    const W = 5.2, a = L(W), g = a.grafica(d, { x0: -0.65, x1: 4.75, z0: 1.05, z1: 5.2 }), P = (d.puntos || []).filter(ve), p = P[P.length - 1], x = -3.4, V = juega ? v.v || 0 : predice && !q.real ? 0 : 25, pH = juega ? p.y : q.real || corte >= 3 ? p.y : corte === 1 ? 7 : 3, rosa = pH >= ROSA;
    return E(W, 6.2, [['la bureta', [...O.bureta('bu', [x + 0.2, 0, 0], 2.05, 3, 1 - V / 50, { gota: V > 0 && V < 50, pie: 1.2 })]], ['el matraz', O.erlenmeyer('er', [x + 0.2, 0, 0.09], 1.85, 0.34 + 0.4 * V / 50, rosa ? { liquido: 'goma', claro: 0.85 } : {})], ['cuánto cayó', a.pie('nv', x + 0.2, [{ t: `${M.num(V)} mL`, c: 'i', peso: 700 }, juega || corte >= 3 || q.real ? { t: `pH ${M.num(pH, 2)}`, c: 'h', peso: 700 } : null], { y: -1 })], ['la curva', g.cuerpos], ...(juega ? [['el asa', [M.asa('asa', [g.X(p.x), -0.25, g.Z(p.y)], [{ control: 'v', dir: [g.X(1) - g.X(0), 0, 0.03] }], 'i')]]] : [])], { vuelca: 0.08, ...(juega ? { dice: 'Jala el punto por la curva', toque: () => null } : {}) });
  }
  return null;
});
