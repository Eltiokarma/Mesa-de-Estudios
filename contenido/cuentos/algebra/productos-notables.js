/*
 * «El patio de Samuel», puesto en escena (docs/holograma.md, «El cuento»). Las frases son del guion (productos-notables.guion.js).
 * El patio está a escala: 1 unidad son 5 m, y lo que crece son 3 m. Colores de la unidad: a² naranja, ab violeta, b² turquesa.
 */
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.CuentosDe = root.CuentosDe || {})['algebra.productos-notables'] = d; })(typeof self !== 'undefined' ? self : this, {
  pasos: {
    pn01: [{ v: 'patio', a: 4, b: 0.6 }, { cafe: 1 }], pn02: [{ la: '20 m' }, { wincha: 1 }], pn03: [{ wincha: 0, raya: 1, lb: '3 m' }, { raya: 2 }], pn04: [{ cafe: 0 }, { raya: 0, nuevo: 'uno', tot: '?' }],
    pn05: [{}], pn05b: [{ prueba: 'cuadrado' }], pn05c: [{ prueba: 'franjas' }],
    pn06: [{ v: 'losetas', n: 3, tot: '', la: '', lb: '', nuevo: 0 }, { n: 5 }], pn07: [{}, { c: ['(3 + 2)² = 5² = 25'] }], pn08: [{ c: ['(3 + 2)² = 25', '3² + 2² = 9 + 4 = 13'] }, { c: ['25 − 13 = 12: ¿dónde están?'] }],
    pn09: [{ ve: 'd', nd: '6' }, { ve: 'df', nf: '6' }], pn10: [{ c: [[{ t: '6 + 6 = 12', c: 'f' }]] }, { ve: 'dfe', ne: '4' }], pn11: [{ na: '9', sube: 1 }, { c: [[{ t: '9', c: 'o' }, { t: ' + ' }, { t: '6 + 6', c: 'f' }, { t: ' + ' }, { t: '4', c: 'i' }, { t: ' = 25' }]] }],
    pn12: [{ v: 'patio', a: 4, b: 0.6, la: '20 m', lb: '3 m', nuevo: 'piezas', sep: 0.35, ve: '', nd: '', nf: '', ne: '', na: '', c: [] }, { nd: '60 m²', c: [[{ t: '20 × 3 = 60', c: 'f' }]] }], pn13: [{ nf: '?' }, { nf: '60 m²', c: [[{ t: '60 + 60 = 120', c: 'f' }]] }],
    pn14: [{ falta: 1 }, { falta: 0, ne: '9 m²' }], pn15: [{ c: [[{ t: '120', c: 'f' }, { t: ' + ' }, { t: '9', c: 'i' }, { t: ' = 129' }]] }, { sep: 0.12, tot: '129 m²' }, { falta: 2 }], pn16: [{ falta: 0, sep: 0, tot: '', c: ['23 × 23 = 529'] }, { sep: 0.35, c: ['23 × 23 = 529', '529 − 400 = 129'] }],
    pn17: [{ c: [], sep: 0.12, la: 'a', nd: '', nf: '', ne: '' }, { lb: 'b' }], pn18: [{ tot: '(a + b)²' }, {}], pn19: [{ sep: 0.35, tot: '', nd: 'ab', nf: 'ab' }, { c: [[{ t: 'ab + ab = 2ab', c: 'f' }]] }],
    pn20: [{ na: 'a²', sube: 'a', c: [[{ t: '(a + b)² = ' }, { t: 'a²', c: 'o' }]] }, { sube: 'f', c: [[{ t: '(a + b)² = ' }, { t: 'a²', c: 'o' }, { t: ' + ' }, { t: '2ab', c: 'f' }]] }, { sube: 'e', ne: 'b²', c: [[{ t: '(a + b)² = ' }, { t: 'a²', c: 'o' }, { t: ' + ' }, { t: '2ab', c: 'f' }, { t: ' + ' }, { t: 'b²', c: 'i' }]] }],
    pn21: [{ sube: 0, c: ['(a + b)(a + b)'] }, { c: ['(a + b)(a + b)', [{ t: 'a²', c: 'o' }, { t: ' + ' }, { t: 'ab + ba', c: 'f' }, { t: ' + ' }, { t: 'b²', c: 'i' }]] }],
    pn22: [{ a: 3, b: 1.3, sep: 0, nuevo: 0, raya: 2, na: '', nd: '', nf: '', ne: '', c: [], la: '', lb: '6 m' }, { la: 'x' }], pn23: [{ c: ['20 + 3 = 23'] }, { c: ['20 + 3 = 23', 'x + 6 = ?'] }], pn24: [{ raya: 0, nuevo: 'piezas', sep: 0.12, c: [], tot: '' }],
    pn24b: [{ sube: 'ae', sinf: 1 }], pn24c: [{ sube: 'd' }], pn24n: [{ sep: 0.5 }],
    pn25: [{ sep: 0.35, na: 'x²', nd: '6x', nf: '6x' }, { ne: '36' }, { c: [[{ t: '(x + 6)² = ' }, { t: 'x²', c: 'o' }, { t: ' + ' }, { t: '12x', c: 'f' }, { t: ' + ' }, { t: '36', c: 'i' }]] }], pn26: [{ la: 'x = 10', na: '', nd: '', nf: '', ne: '', sep: 0, c: [] }, { c: ['16 × 16 = 256'] }],
    pn27: [{ sep: 0.35, na: '100', nd: '60', nf: '60', ne: '36' }, { c: [[{ t: '100', c: 'o' }, { t: ' + ' }, { t: '120', c: 'f' }, { t: ' + ' }, { t: '36', c: 'i' }, { t: ' = 256' }], 'sin las franjas: 136'] }],
    pn28: [{ la: 'a', lb: 'b', na: '', nd: '', nf: '', ne: '', c: ['(a + b)²'] }, { sube: 'ae', na: 'a²', ne: 'b²' }], pn29: [{ sube: 'f' }, { nd: 'ab', nf: 'ab', c: [[{ t: 'a²', c: 'o' }, { t: ' + ' }, { t: '2ab', c: 'f' }, { t: ' + ' }, { t: 'b²', c: 'i' }]] }], pn30: [{ sube: 0 }, { c: ['con x = 10: 256 y 256'] }],
  },
  escena(s, M) {
    const { l, b } = M, H = 0.34, t = (x, o) => (Array.isArray(x) ? x : [{ t: x, c: o }]), en = k => String(s.sube || '').includes(k) || (k !== 'a' && k !== 'e' && String(s.sube || '').includes('f')), out = [];
    if (s.v === 'losetas') {
      const n = s.n, u = 0.86, x0 = -2.5 * u, P = (i, j) => (i < 3 && j < 3 ? 'a' : i >= 3 && j < 3 ? 'd' : i < 3 ? 'f' : 'e'), C = { a: 'o', d: 'f', f: 'f', e: 'i' }, ve = s.ve || '';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = P(i, j), on = p === 'a' || ve.includes(p), dx = s.sube && i > 2 ? 0.3 : 0, dy = s.sube && j > 2 ? 0.3 : 0; out.push(b(`c${i}${j}`, x0 + i * u + 0.04 + dx, x0 + j * u + 0.04 + dy, 0, x0 + (i + 1) * u - 0.04 + dx, x0 + (j + 1) * u - 0.04 + dy, on && p !== 'a' ? 0.36 : 0.2, on ? C[p] : 't', { g: 1, viene: [0, 0, 1.4] })); }
      const num = (k, x, y, v, c) => v ? [l(k, [x0 + x * u, x0 + y * u, 0.5], t(v, c), { tam: 24 })] : []; const g = s.sube ? 0.35 : 0;
      out.push(...num('na', 1.5, 1.5, s.na, 'o'), ...num('nd', 4 + g, 1.5, s.nd, 'f'), ...num('nf', 1.5, 4 + g, s.nf, 'f'), ...num('ne', 4 + g, 4 + g, s.ne, 'i'), ...M.cuaderno([0, x0, 0], s.c));
      return { cuerpos: out, caja: [2.7, 2.6, 1.5], ancho: 2.7, alto: 1.5, vuelca: 0.5, giro: -0.18, dura: 1100, aire: 10 };
    }
    const A = s.a, B = s.b, S = A + B, x0 = -S / 2, y0 = -S / 2, g = s.sep || 0, pz = s.nuevo === 'piezas', no = { hueco: true, sinFilo: false, op: 0.85 };
    out.push(b('pa', x0, y0, 0, x0 + A, y0 + A, H + (en('a') ? 0.4 : 0), pz ? 'o' : s.nuevo ? 't' : 'o'));
    if (s.cafe) for (let i = 0; i < 26; i++) { const r = Math.sqrt((i + 0.5) / 26) * A * 0.42, w = i * 2.4; out.push(M.esfera(`g${i}`, [x0 + A / 2 + r * Math.cos(w), y0 + A / 2 + r * Math.sin(w), H + 0.07], 0.09, 't', { atras: -1, viene: [0, 0, 2] })); }
    if (s.wincha) out.push(M.linea('wi', [[x0, y0 - 0.25, H], [x0 + A, y0 - 0.25, H]], 't', { guion: [3, 5], g: 5 }));
    if (s.raya) out.push(M.linea('ry1', [[x0 + A, y0, 0.02], [x0 + S, y0, 0.02], [x0 + S, y0 + A, 0.02], [x0 + A, y0 + A, 0.02]], 't', { guion: [6, 5], g: 2.2 })); if (s.raya > 1) out.push(M.linea('ry2', [[x0 + S, y0 + A, 0.02], [x0 + S, y0 + S, 0.02], [x0, y0 + S, 0.02], [x0, y0 + A, 0.02]], 't', { guion: [6, 5], g: 2.2 }));
    if (s.nuevo) {
      const c = k => (pz ? k : 'h'), v = s.falta === 2 ? no : {}, z = k => H + (en(k) ? 0.4 : 0), sf = s.sinf ? no : v;
      out.push(b('fd', x0 + A + g, y0, 0, x0 + S + g, y0 + A, z('d'), c('f'), sf), b('ff', x0, y0 + A + g, 0, x0 + A, y0 + S + g, z('q'), c('f'), sf), b('es', x0 + A + g, y0 + A + g, 0, x0 + S + g, y0 + S + g, z('e'), c('i'), s.falta === 1 ? no : {}));
    }
    if (s.prueba === 'cuadrado') out.push(b('pr', x0 + S + 0.5, y0, 0, x0 + S + 0.5 + B, y0 + B, H, 'i'), l('prt', [x0 + S + 0.5 + B / 2, y0, 0], t('9', 'i'), { dy: 18, tam: 18 })); if (s.prueba === 'franjas') out.push(b('pr1', x0 + S + 0.5, y0, 0, x0 + S + 0.5 + B, y0 + A, H, 'f'), b('pr2', x0, y0 + S + 0.4, 0, x0 + A, y0 + S + 0.4 + B, H, 'f'));
    // Los nombres flotan encima de su pieza; las medidas van en el borde.
    const R = (k, x, y, v, c, o) => v ? [l(k, [x, y, H + 0.5], t(v, c), Object.assign({ tam: 20 }, o))] : [];
    out.push(...R('na', x0 + A / 2, y0 + A / 2, s.na, 'o', { tam: 24 }), ...R('nd', x0 + A + g + B / 2, y0 + A * 0.42, s.nd, 'f', B < 1 ? { ancla: 'izq', dx: 4 } : {}), ...R('nf', x0 + A / 2, y0 + A + g + B / 2, s.nf, 'f'), ...R('ne', x0 + A + g + B / 2, y0 + A + g + B / 2, s.ne, 'i', B < 1 ? { dy: -14 } : {}), ...(s.tot ? [l('tot', [x0 + S / 2, y0 + S * 0.62, 1.7], t(s.tot, s.tot === '?' ? 'h' : 't'), { tam: 28 })] : []));
    if (s.la) out.push(l('la', [x0 + A / 2, y0, 0], t(s.la, 'o'), { tam: 19, dy: 18 })); if (s.lb) out.push(l('lb', [x0 + A + (s.nuevo || s.raya ? B / 2 + g : B / 2), y0, 0], t(s.lb, 'i'), { tam: 19, dy: 18, ancla: B < 1 ? 'izq' : undefined, dx: B < 1 ? -8 : 0 }));
    out.push(...M.cuaderno([0, y0, 0], (s.c || []).slice(0, 2), { }).map((x, i) => Object.assign(x, { dy: 48 + i * 25 })));
    return { cuerpos: out, caja: [S / 2 + 0.5, S / 2 + 0.3, 2], ancho: S / 2 + 0.4, alto: 2, vuelca: 0.48, giro: -0.18, dura: 1100, aire: 10 };
  },
});
