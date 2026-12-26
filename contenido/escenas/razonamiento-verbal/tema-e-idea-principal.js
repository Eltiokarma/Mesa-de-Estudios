/*
 * Tema central e idea principal en 3D (docs/holograma.md, «El molde»). Los textos y lo que cubre cada frase salen de los datos
 * de la unidad (piezas rv-soporte, rv-escalera y rv-arbol). Las demás unidades de lectura pueden usar `hoja` y `medida`.
 * Qué dice la profundidad: qué sostiene a qué. La frase que se prueba es un vidrio que se posa sobre el texto: si es estrecha deja
 * oraciones fuera, si es amplia se sale de la hoja. La idea principal es la viga y las demás cuelgan de ella o la cargan.
 * Colores: la frase que se prueba naranja, las oraciones que cubre turquesa, la justa (y la principal) violeta.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.tema-e-idea-principal'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo', 'lee'].includes(q.momento)) return null;
  const { l, b } = M, D = q.datos || {}, S = D.soporte && D.soporte.hojas ? D.soporte : D, e = q.estado || {}, es = e.soporte || e, mira = q.momento === 'mira', st = mira ? q.paso : 9, real = !!q.real, pred = q.momento === 'predice', ap = pred && !real && q.apuesta, juega = q.momento === 'juega', out = [];
  if (q.momento === 'regla' || !S.hojas || (q.idea === 'alternativas' && juega)) return null;
  const E = (caja, o) => Object.assign({ cuerpos: out, caja, ancho: caja[0], alto: caja[2], vuelca: 1.02, dura: mira || real ? 1500 : 600, aire: 8, libre: true }, o);
  const parte = (t, n) => { const o = ['']; t.split(' ').forEach(p => { const u = o[o.length - 1]; if (u && (u + ' ' + p).length > n) o.push(p); else o[o.length - 1] = u ? `${u} ${p}` : p; }); return o; };
  const varios = (k, p, ls, op = {}) => ls.forEach((t, j) => out.push(l(`${k}${j}`, p, typeof t === 'string' ? [{ t, c: op.c || 't' }] : t, Object.assign({ tam: 14, dy: (op.dy || 0) + (j - (ls.length - 1) / 2) * (op.salto || 17) }, op, { dy: (op.dy || 0) + (j - (ls.length - 1) / 2) * (op.salto || 17) }))));
  const frase = D.peldanos ? D.peldanos[(e.n || 1) - 1] : D.frase && !(e.tapar || []).includes('frase') ? D.frase.t : '', cf = D.peldanos ? e.color : (es.marcas || {}).frase;

  // La hoja: cada oración es una tabla; la que la frase cubre se levanta, la que queda fuera se hunde.
  const W = 3.2, PIE = 40; function hoja(marcas = {}, tenue = [], tachar = []) {
    const F = []; let n = 0; S.hojas.forEach(h => { if (h.chica) F.push({ id: h.id, ids: h.oraciones.map(o => o.id), t: [h.titulo], chica: true }); else h.oraciones.forEach(o => F.push({ id: o.id, ids: [o.id], t: parte(o.t, 37), n: ++n })); });
    const al = f => 0.36 * f.t.length + 0.22, tot = F.reduce((s, f) => s + al(f) + (f.chica ? 0.42 : 0.08), 0), Y = {}; let y = tot / 2; out.push(b('piso', -W - 0.1, -tot / 2 - 0.06, -0.14, W + 0.1, tot / 2 + 0.06, -0.02, 't', { sinFilo: true }));
    F.forEach(f => { if (f.chica) y -= 0.34; const h = al(f), ym = y - h / 2, c = f.ids.map(i => marcas[i]).find(Boolean), fuera = f.ids.some(i => tenue.includes(i)), cae = f.ids.some(i => tachar.includes(i)), z = cae ? 0.02 : c ? 0.34 : fuera ? 0.05 : 0.14; Y[f.id] = [y, y - h, z];
      out.push(b(`f${f.id}`, -W, y - h, 0, W, y, z, c || 't', { g: 1.1, toca: f.id })); if (f.n) out.push(l(`n${f.id}`, [-W + 0.24, ym, z + 0.01], String(f.n), { tam: 15, peso: 700, cabe: 0.36 })); f.t.forEach((t, j) => out.push(l(`t${f.id}${j}`, [-W + 0.5, ym, z + 0.01], t, { ancla: 'izq', tam: 13.2, peso: c === 'f' ? 700 : 500, op: fuera || cae ? 0.72 : 1, dy: (j - (f.t.length - 1) / 2) * 17, cabe: 0.36 })));
      if (cae) out.push(M.linea(`x${f.id}`, [[-W + 0.4, ym, 0.1], [W - 0.2, ym, 0.1]], 'h', { g: 3 })); y -= h + 0.08; }); return { Y, tot };
  }
  // El vidrio de la frase: del tamaño de lo que cubre. `mas` lo saca de la hoja.
  function medida(Y, ids, c, mas) { if (!ids.length) return; const g = []; Object.keys(Y).forEach(i => { if (!ids.includes(i)) return; const u = g[g.length - 1], [a, z] = Y[i]; if (u && Math.abs(u[1] - a) < 0.2) u[1] = z; else g.push([a, z]); }); if (mas) g.splice(0, g.length, [g[0][0] + 0.45, g[g.length - 1][1] - 0.45]); g.forEach(([a, z], j) => out.push(b(`v${j}`, -W - (mas ? 0.55 : 0.05), z - 0.04, 0.62, W + (mas ? 0.55 : 0.05), a + 0.04, 0.74, c, { vidrio: 0.13, g: 2.6, viene: [0, 0, 1.6], sinFilo: false }))); }
  const pie = (tot, t, c) => varios('pie', [0, -tot / 2 - 0.1, 0], parte(t, 38), { c, tam: 15.5, peso: 700, salto: 19, dy: 28, fija: true });

  if (q.idea === 'tema' || (q.idea === 'tema-e-idea' && (juega || (mira && st < 3) || (pred && !real)))) {
    let m = es.marcas || {}, tn = es.tenue || [], f = frase, c = cf || 'o', mas = !!D.peldanos && !!frase && (juega ? e.n < 3 : e.n === 1);
    if (ap && S === D) { const T = { c: ['h1', 'h2', 'h3', 'h4'], primera: ['h1'], razon: ['h3'], final: ['h4'], nombra: [] }[ap]; const { tot } = hoja(Object.fromEntries(T.map(i => [i, 'o'])), ['h1', 'h2', 'h3', 'h4'].filter(i => T.length && !T.includes(i))); return E([W + 0.15, tot / 2 + 0.2, 0.7]); }
    if (ap) { f = { c: 'La etiqueta con fecha', persona: 'Doña Rufina', detalle: 'La imprenta', amplio: 'Los alimentos de las ferias' }[ap]; const { tot } = hoja({}, []); out.push(b('v0', -1.5, -tot / 2 - 0.75, 0.3, 1.5, -tot / 2 - 0.3, 0.42, 'o', { vidrio: 0.35 })); pie(tot + 0.8, `Tu tema: ${f}`, 'o'); return E([W + 0.3, tot / 2 + 0.9, 0.8]); }
    if (pred && !real) m = {}; const { Y, tot } = hoja(m, tn, es.tachar), ids = Object.keys(Y).filter(i => (S.hojas.find(h => h.id === i) || { oraciones: [{ id: i }] }).oraciones.some(o => (m[o.id] || '') && o.id !== 'frase')); if (f && D.peldanos) medida(Y, ids, c, mas); else if (f && juega && ids.length) medida(Y, ids, c);
    if (f) pie(tot + (mas ? 0.9 : 0), f, c); if (real && q.apuesta !== 'c') out.push(M.apuesta([0, tot / 2, 0.8], { persona: 'Doña Rufina', amplio: 'los alimentos de las ferias', detalle: 'la imprenta' }[q.apuesta], { dy: -20 }));
    return E([W + (mas ? 0.65 : 0.15), tot / 2 + (mas ? 0.6 : 0.2) + (f ? 0.35 : 0), 0.8]);
  }
  if (q.idea === 'tema-e-idea') {   // las cuatro oraciones, paradas, cargan la idea que ninguna dice sola
    const T = [['h1', 'En Juliaca:', '87 °C'], ['h2', 'En Lima:', '100 °C'], ['h3', 'Arriba,', 'menos aire'], ['h4', 'Los fideos', 'tardan más']]; T.forEach(([k, a, z], i) => { const x = -2.55 + i * 1.7; out.push(b(`f${k}`, x - 0.76, -0.6, 0, x + 0.76, 0.6, 1.7, 'i'), l(`n${k}`, [x, -0.6, 1.42], String(i + 1), { tam: 17, peso: 700 }), l(`t${k}0`, [x, -0.6, 0.85], a, { tam: 12.5, dy: -4 }), l(`t${k}1`, [x, -0.6, 0.85], z, { tam: 12.5, dy: 15, peso: 700 })); });
    out.push(b('idea', -3.4, -0.7, 1.74, 3.4, 0.7, 2.75, 'f', { viene: [0, 0, 2] }), l('i0', [0, -0.7, 2.25], 'En la altura el agua hierve a menos', { tam: 15.5, peso: 700, dy: -10 }), l('i1', [0, -0.7, 2.25], 'grados y cocina más lento.', { tam: 15.5, peso: 700, dy: 11 }), l('pie', [0, -0.7, 0], [{ t: mira && st === 3 ? 'ninguna lo dice sola: ' : 'idea principal: cubre ', c: 't' }, { t: mira && st === 3 ? 'la cargan las cuatro' : '4 de 4', c: 'i' }], { tam: 17, dy: 26, fija: true }));
    if (real && q.apuesta !== 'c') out.push(M.apuesta([0, -0.7, 0], { primera: 'solo la 1', razon: 'solo la 3', final: 'solo la 4', nombra: 'nombra, no afirma' }[q.apuesta], { dy: 50 })); return E([3.5, 0.9, 3], { vuelca: 0.18 });
  }
  if (q.idea === 'jerarquia') {
    if (juega || (mira && st < 1) || (pred && !real)) { let m = es.marcas || {}; if (ap) m = Object.fromEntries({ c: ['k2'], primera: ['k1'], detalle: ['k3'], todas: ['k1', 'k2', 'k3', 'k4'] }[ap].map(k => [k, 'o'])); const { tot } = hoja(m, es.tenue, es.tachar); return E([W + 0.15, tot / 2 + 0.2, 0.7]); }
    // La viga y lo que cuelga de ella. Sin la viga, lo demás se cae.
    const ver = real ? ['raiz', 'r1', 'r3', 'r4'] : e.ver || [], suelto = mira && st === 5, R = { r1: ['¿Qué corrige?', '1', ['lo que cree', 'mucha gente'], -2.25], r3: ['¿Cómo?', '3', ['venden unos', 'cuando falta', 'plata'], 0], r4: ['¿Por qué?', '4', ['se crían', 'rápido, con', 'cáscaras'], 2.25] };
    out.push(b('viga', -3.4, -0.55, 2.75, 3.4, 0.55, 3.75, 'f', suelto ? { hueco: true, op: 0.6, sinFilo: false } : {}), l('fv0', [0, -0.55, 3.25], suelto ? 'sin la 2…' : '2. En muchas familias de Puno,', { tam: 15.5, peso: 700, dy: suelto ? 0 : -10 })); if (!suelto) out.push(l('fv1', [0, -0.55, 3.25], 'el cuy es una forma de ahorro', { tam: 15.5, peso: 700, dy: 11 }));
    Object.entries(R).forEach(([k, [p, n, t, x]]) => { if (!ver.includes(k)) return; const z = suelto ? 0 : 0.3, g = suelto ? 0.35 : 0; if (!suelto) out.push(M.linea(`c${k}`, [[x, -0.3, 2.75], [x, -0.3, z + 1.7]], 'i', { g: 3 }), l(`p${k}`, [x, -0.5, 2.36], [{ t: p, c: 'i' }], { tam: 14.5, peso: 700 })); out.push(b(`r${k}`, x - 1.02, -0.45 - g, z, x + 1.02, 0.45 - g, z + 1.72, suelto ? 't' : 'i', { arco: 0.1 }), l(`n${k}`, [x - 0.85, -0.45 - g, z + 1.5], n, { tam: 14, peso: 700 })); varios(`t${k}`, [x, -0.45 - g, z + 0.72], t, { tam: 13 }); });
    out.push(l('pie', [0, -0.6, 0], suelto ? 'nadie sabe a quién le responden' : ver.length > 1 ? [{ t: 'las demás responden a la ' }, { t: 'principal', c: 'f' }] : [{ t: 'principal: la oración 2', c: 'f' }], { tam: 17, dy: 26, fija: true })); if (real && q.apuesta !== 'c') out.push(M.apuesta([0, -0.6, 0], { primera: 'la 1', detalle: 'la 3', todas: 'las cuatro' }[q.apuesta], { dy: 50 })); return E([3.5, 0.9, 3.9], { vuelca: 0.12 });
  }
  if (q.idea === 'alternativas' && (mira || real)) {   // el texto y sus dos barras; cada título se posa encima y se mide
    const n = real ? 4 : st, hojaX = -1.75, B = (S.hojas[0].barras || D.barras).items; out.push(b('piso', -3.3, -1.6, -0.12, 3.3, 1.7, 0, 't', { sinFilo: true })); [0, 1, 2, 3].forEach(i => out.push(b(`f${i}`, -3.1, 0.85 - i * 0.72, 0, -0.3, 1.45 - i * 0.72, 0.22, n === 1 || n === 2 ? 't' : 'i'), l(`n${i}`, [hojaX, 1.15 - i * 0.72, 0.24], ['llegaban tarde', 'el barro', 'lo empedraron', 'el gráfico compara'][i], { tam: 13 })));
    B.forEach((x, i) => { const X = 0.95 + i * 1.35, h = x.v / 60 * 1.9; out.push(b(`b${i}`, X - 0.42, -0.3, 0, X + 0.42, 0.5, h, n === 1 && !i ? 'o' : n === 2 ? 't' : 'i'), l(`bv${i}`, [X, 0, h], String(x.v), { tam: 19, peso: 700, dy: -12 }), l(`bt${i}`, [X, -0.75, 0.02], x.t, { tam: 14 })); });
    const V = { 1: [0.45, -0.5, 1.45, 0.7, 2.05, 'o', 'A. Sesenta tardanzas en un mes', 'muy estrecha: una sola barra'], 2: [-4.1, -2.4, 4.1, 2.5, 2.4, 'o', 'D. La educación en el Perú', 'muy amplia: sirve a otros textos'], 3: [-3.2, -1.3, 3.9, 1.6, 2.2, 'o', 'C. …acabó con todas las tardanzas', 'agrega: quedaron 15'], 4: [-3.2, -1.3, 3.2, 1.6, 2.2, 'f', 'B. El camino empedrado', 'contra las tardanzas'] }[n]; if (V) { const [x0, y0, x1, y1, z, c, t, u] = V; out.push(b('v0', x0, y0, z, x1, y1, z + 0.1, c, { vidrio: 0.12, g: 2.6, sinFilo: false, viene: [0, 0, 1.2] })); varios('pie', [0, -1.6, 0], [t, u], { c, tam: 16, peso: 700, salto: 20, dy: 34, fija: true }); if (n === 3) out.push(M.linea('ex', [[2.3, 0, 0.9], [2.3, 0, 2.2]], 'h', { g: 3, guion: [5, 5] }), l('ext', [2.75, 0, 1.4], [{ t: '¿todas?', c: 'h' }], { tam: 17, peso: 700 })); } else out.push(l('pie', [0, -1.6, 0], 'texto + gráfico', { tam: 17, dy: 30, fija: true }));
    if (real && q.apuesta !== 'c') out.push(M.apuesta([0, -1.6, 0], `la ${q.apuesta}`, { dy: 72 })); return E([n === 2 ? 4.2 : 3.6, 2.2, 2.6], { vuelca: 0.55 });
  }
  return null;
});
