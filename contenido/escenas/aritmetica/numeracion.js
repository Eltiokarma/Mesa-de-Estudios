/*
 * Numeración en 3D (docs/holograma.md, «El molde»). Los números y los textos son de contenido/teoria/aritmetica/numeracion.js.
 * Qué dice la profundidad: cada orden agrega una dirección. Un suelto es un caramelo; una bolsita, una fila que se va al
 * fondo; una caja, n filas; un cajón, n cajas apiladas. Los mismos caramelos viajan de un orden al otro: no aparece ninguno.
 * En la rifa, la altura es cuántas cifras gasta cada boleto.
 * Son caramelos de verdad, con su papel torcido; bolsitas de celofán amarradas, cajas de cartón, cajones de madera y boletos numerados.
 * Colores: cantidad violeta, base turquesa, cifras naranja.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['aritmetica.numeracion'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (q.momento === 'ahora-tu' || q.momento === 'resuelve' || q.momento === 'mundo') return null;
  const { l, b, num } = M, v = q.valores || {}, mira = q.momento === 'mira', DURA = 1500;
  const tr = x => (typeof x === 'string' ? [{ t: x }] : (Array.isArray(x) ? x : [x]).map(s => (Array.isArray(s) ? { t: s[0], c: s[1] || undefined } : typeof s === 'string' ? { t: s } : s)));

  // Caja de cartón o cajón de madera, con las paredes de atrás altas y la de adelante baja: se ve lo que guarda.
  const envase = (k, x0, y0, z0, x1, y1, h, toca, o, cerco) => M.cosas.cajaCarton(k, x0, y0, z0, x1, y1, h, Object.assign({ tapas: false }, o)).map(x => Object.assign(x, { cuando: [0.55, 1], toca, junto: k, cerco: cerco && /d0$/.test(x.k) }));
  // La punta amarrada de la bolsita, del lado del alumno.
  const nudo = (k, x, y, z, o) => [M.esfera(`${k}n`, [x, y, z], 0.13, 'i', Object.assign({ sinSombra: true }, o)), M.globo(`${k}p`, [x, y - 0.08, z], [x, y - 0.32, z + 0.05], 0.07, 0.24, 'i', Object.assign({ vidrio: 0.6, sinSombra: true }, o))];
  // ---------- el puesto ----------
  // d: { n, cajones, cajas, bolsitas, sueltos, llega, juntar, rotulos, etiqueta, ceros }
  function puesto(d, o = {}) {
    const n = d.n, G = { cajones: d.cajones || 0, cajas: d.cajas || 0, bolsitas: d.bolsitas || 0, sueltos: d.sueltos || 0 }, out = [], r = 0.4, muchos = G.sueltos > 2 * n, ver = k => G[k] > 0 || (d.ceros && (k === 'sueltos' || k === 'bolsitas' || (k === 'cajas' && (G.cajas || G.cajones || o.lugares > 2)))), bolas = [];
    const fila = Math.ceil(Math.max(n, Math.min(G.bolsitas, 6))), anchoB = G.bolsitas > n ? Math.min(6, Math.ceil(G.bolsitas / 3)) : Math.max(1, G.bolsitas), aS = muchos ? 5 : 1, pisosC = c => Math.floor(c / 1), P = {}; let x = 0;
    const ancho = { cajones: G.cajones * n * 0.9 + Math.max(0, G.cajones - 1), cajas: n * 1.0, bolsitas: Math.max(anchoB * 1.12, 1.6), sueltos: Math.max(aS * 0.92, 1.6) };
    for (const k of ['cajones', 'cajas', 'bolsitas', 'sueltos']) if (ver(k)) { P[k] = x; x += ancho[k] + 1; } const T = x - 1, dx = -T / 2, y0 = -n / 2 + 0.5, u = 0.92; for (const k in P) P[k] += dx;
    for (let c = 0; c < G.cajones; c++) { const X = P.cajones + c * (n * 0.9 + 1); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let m = 0; m < n; m++) if (n < 4 || i === n - 1 || j === 0 || m === n - 1) bolas.push([X + (i + 0.5) * 0.9, y0 + j * u, r + m * 0.88 + 0.12, `cajon${c}`]); else bolas.push(null); out.push(...envase(`cajon${c}`, X - 0.1, y0 - 0.5, 0, X + n * 0.9 + 0.1, y0 + (n - 1) * u + 0.5, n * 0.88, 'cajones', { mat: 'madera', frente: 0.25 })); }
    for (let c = 0; c < G.cajas; c++) { const z = pisosC(c) * 1.12; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) bolas.push([P.cajas + 0.5 + i, y0 + j * u, z + r + 0.03 * n + 0.03, `caja${c}`]); out.push(...envase(`caja${c}`, P.cajas - 0.06, y0 - 0.55, z, P.cajas + n + 0.06, y0 + (n - 1) * u + 0.55, 0.95, 'cajas', { frente: 0.45 }, d.juntar === 'cajas' && c === 0)); }
    for (let c = 0; c < G.bolsitas; c++) { const X = P.bolsitas + 0.5 + (c % anchoB) * 1.12, z = Math.floor(c / anchoB) * 1.05; for (let j = 0; j < n; j++) bolas.push([X, y0 + j * u, z + r, `bol${c}`]); out.push({ k: `bol${c}`, t: 'capsula', p: [X, y0 - 0.02, z + r, 0.53, X, y0 + (n - 1) * u + 0.02, z + r, 0.53], c: 'i', vidrio: 0.3, cuando: [0.5, 0.95], toca: 'bolsitas', junto: `bol${c}` }, ...nudo(`bol${c}`, X, y0 - 0.55, z + r, { cuando: [0.6, 1], junto: `bol${c}` })); }
    if (muchos) { const f = Math.max(5, n + 1); for (let c = 0; c < G.sueltos; c++) bolas.push([P.sueltos + 0.5 + (c % aS) * 0.92, y0 - 0.5 + (Math.floor(c / aS) % f) * u, r + Math.floor(c / (aS * f)) * 0.8]); }
    else { for (let c = 0; c < G.sueltos; c++) bolas.push([P.sueltos + 0.8, y0 + (c % n) * u, r + Math.floor(c / n) * 0.85]);
      if (P.sueltos !== undefined && !o.sinHuecos) for (let c = G.sueltos; c < n; c++) out.push(M.esfera(`h${c}`, [P.sueltos + 0.8, y0 + c * u, r], r * 0.9, 't', { hueco: true, op: 0.45 })); }
    const total = bolas.length; bolas.forEach((p, i) => { if (p) out.push(M.esfera(`m${i}`, p.slice(0, 3), r, 'f', { junto: p[3], lazo: 1, arco: 1.5, toca: i >= total - G.sueltos ? 'sueltos' : undefined, cuando: [0.05 + 0.25 * (i / total), 0.6 + 0.25 * (i / total)] })); });
    if (d.llega) out.push(M.esfera(`m${total}`, [P.sueltos + 2.7, y0 + G.sueltos * u, r], r, 'f', { lazo: 1, cerco: true }), M.flecha('baja', [P.sueltos + 2.2, y0 + G.sueltos * u, r], [P.sueltos + 1.3, y0 + G.sueltos * u, r], 't', { g: 0.13 }));
    // Los lugares vacíos se ven: el 0 guarda el sitio.
    if (d.ceros) { if (!G.bolsitas && P.bolsitas !== undefined) out.push({ k: 'vb', t: 'capsula', p: [P.bolsitas + 0.6, y0, r, 0.5, P.bolsitas + 0.6, y0 + (n - 1) * u, r, 0.5], c: 'i', hueco: true, op: 0.55 }); if (!G.cajas && P.cajas !== undefined) out.push(b('vc', P.cajas, y0 - 0.5, 0, P.cajas + n, y0 + (n - 1) * u + 0.5, 0.9, 'o', { hueco: true, op: 0.45 })); }
    // Cada cifra de la etiqueta va parada sobre lo que cuenta.
    const cif = d.etiqueta && String(d.etiqueta.cifras), orden = ['cajones', 'cajas', 'bolsitas', 'sueltos'].filter(k => P[k] !== undefined), yf = y0 + n * u, medio = k => P[k] + ancho[k] / 2, alto = Math.max(G.cajones ? n * 0.88 : 0, G.cajas * 1.12, G.bolsitas ? Math.ceil(G.bolsitas / anchoB) * 1.05 : 0, muchos ? Math.ceil(G.sueltos / (aS * Math.max(5, n + 1))) * 0.8 : 1), zt = alto + 0.9;
    if (cif && cif !== '?' && cif.length === orden.length) orden.forEach((k, i) => out.push(l(`c${k}`, [medio(k), yf, zt], [{ t: cif[i], c: 'o' }, ...(i === orden.length - 1 ? [{ t: `(${d.etiqueta.base || n})`, c: 'i', sub: true }] : [])], { tam: 28, dy: -6 })));
    else if (cif === '?') out.push(l('cq', [0, yf, zt], [{ t: '?', c: 'o' }], { tam: 28, dy: -6 }));
    const ro = d.rotulos === true ? {} : d.rotulos; if (ro) orden.forEach(k => { const N = G[k], t = ro[k] ? tr(ro[k].length === 1 && Array.isArray(ro[k][0]) ? ro[k] : ro[k]) : d.rotulos === true ? [{ t: `${N} ${N === 1 ? { cajones: 'cajón', cajas: 'caja', bolsitas: 'bolsita', sueltos: 'suelto' }[k] : k}` }] : null; if (t) out.push(l(`r${k}`, [medio(k), y0 - 0.5, 0], t, { dy: 17, tam: 14.5 })); });
    return { out, T, alto: zt, n, medio, P, y0, zt, yf };
  }
  const arma = (d, o = {}) => { const p = puesto(d, o), W = Math.max(o.ancho || 0, p.T / 2 + 0.7), F = Math.max(o.fondo || 0, d.n / 2 + 0.4), Z = Math.max(o.alto || 0, p.alto * 0.55 + 0.6); return { p, e: { cuerpos: p.out, caja: [W, F, Z], ancho: Math.min(W, 9), alto: Z + 2, vuelca: 0.66, aire: 34, dura: o.dura } }; };
  // Los números de un pedido sin nombrarlos: cifras → { cajas, bolsitas, sueltos }.
  const cifras = (s, n, mas) => Object.assign({ n, cajas: +s.slice(-3, -2) || 0, bolsitas: +s.slice(-2, -1) || 0, sueltos: +s.slice(-1), ceros: true, rotulos: true, etiqueta: { cifras: s } }, mas);

  if (q.pieza === 'arit-puesto') {
    let d = Object.assign({}, q.datos, (q.datos.pasos || [])[(q.estado || {}).paso || 0]); const regla = Array.isArray(d.regla) ? d.regla : null;
    if (q.idea === 'agrupar') {
      if (q.momento === 'predice' && q.apuesta && !q.real) d = cifras({ c: '100', 'cifra-b': '45', una: '50', pierde: '40' }[q.apuesta], 5);
      const { p, e } = arma(d, { ancho: q.momento === 'juega' ? 4.6 : 5.8, fondo: q.momento === 'juega' ? 4.6 : 0, dura: mira || q.real ? 1700 : q.momento === 'juega' ? 700 : 600 });
      if (q.real && q.apuesta !== 'c') e.cuerpos.push(M.apuesta([0, p.y0 - 0.5, 0], M.enBase({ 'cifra-b': '45', una: '50', pierde: '40' }[q.apuesta], 5), { dy: 40 }));
      if (q.momento === 'juega') { e.toque = (id, w) => (id === 'sueltos' ? { n: w.n + 1 } : id === 'bolsitas' ? { b: w.b >= 9 ? 5 : w.b + 1 } : null); e.dice = 'Toca un suelto para agregar otro, o usa − y +. Los huecos son lo que falta para llenar una bolsita.'; }
      return e;
    }
    if (q.idea === 'descomposicion') {
      if (q.momento === 'predice' && q.apuesta && !q.real) d = { c: Object.assign({}, d, { rotulos: { cajas: '2 × 25', bolsitas: '0 × 5', sueltos: '3 × 1' } }), decimal: Object.assign({}, d, { rotulos: { cajas: '2 × 100', bolsitas: '0 × 10', sueltos: '3 × 1' } }), orden: Object.assign({}, d, { rotulos: { cajas: '2 × 1', bolsitas: '0 × 5', sueltos: '3 × 25' } }), cero: Object.assign({}, d, { rotulos: { cajas: '2 × 5', bolsitas: 'no cuenta', sueltos: '3 × 1' } }) }[q.apuesta];
      const { p, e } = arma(d, { ancho: q.momento === 'juega' ? 7.2 : 5.6, alto: 3, dura: mira ? 1400 : q.real ? 900 : 600 }), ap = { c: 53, decimal: 203, orden: 77, cero: 13 }[q.apuesta];
      if (q.momento === 'predice' && ap && !q.real) e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: `serían ${ap} caramelos`, c: 'f' }], { dy: 42, tam: 18 }));
      if (q.real || (mira && q.paso === 4)) e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: '50 + 0 + 3 = ' }, { t: '53', c: 'f' }], { dy: 42, tam: 20 })); if (q.real && q.apuesta !== 'c') e.cuerpos.push(M.apuesta([0, p.y0 - 0.5, 0], ap, { dy: 64 }));
      // El lugar del que se habla lleva un filo claro.
      if (mira) { const k = ['', 'caja', 'vb', 'm'][q.paso]; if (k) for (const c of e.cuerpos) if (c.k.startsWith(k) && (k !== 'm' || +c.k.slice(1) >= 50) && c.t !== 'letra' && (k !== 'caja' || /d0$/.test(c.k))) c.cerco = true; }
      return e;
    }
    if (q.idea === 'cambio-base') { const { e } = arma(d, { ancho: q.momento === 'juega' ? 0 : 5, fondo: q.momento === 'juega' ? 3.2 : 0, alto: 2.4, dura: 1700 }); return e; }
    if (q.idea === 'base-desconocida') {
      const bet = { c: { n: 8, bolsitas: 1, sueltos: 3 }, decimal: { n: 10, bolsitas: 1, sueltos: 3 }, base: { n: 8, bolsitas: 1, sueltos: 0 }, invierte: { n: 10, bolsitas: 5, sueltos: 2 } }[q.apuesta], ap = { c: 11, decimal: 13, base: 8, invierte: 52 }[q.apuesta];
      if (d.cerrado && !(bet && !q.real)) {   // el paquete cerrado: se ve cuántas bolsitas y cuántos sueltos hay, no de cuántos
        const cf = String(d.etiqueta.cifras), nB = +cf[0], out = [], st = mira ? q.paso : 0, X0 = -3.2, abre = mira && st >= 1, hay = cf === '31' ? '25 caramelos' : '17 caramelos';
        for (let i = 0; i < nB; i++) { const x = X0 + i * 1.7 + 0.6; out.push(M.vara(`p${i}`, [x, -1.3, 0.6], [x, 1.4, 0.6], 0.6, 'i', { toca: 'bolsa' }), ...nudo(`p${i}`, x, -1.95, 0.6), l(`pt${i}`, [x, 0, 1.2], [{ t: 'n', i: 1 }], { tam: 26, dy: 0 })); }
        for (let i = 0; i < +cf[1]; i++) out.push(M.esfera(`s${i}`, [X0 + nB * 1.7 + 0.8, -1.6 + i * 0.95, 0.4], 0.4, 'f', { lazo: 1 }));
        out.push(...M.cosas.cajaCarton('paq', -4, -2.5, 0, 4, 2.5, 1.5, { frente: 0.3 }), l('eti', [0, 2.5, 1.9], [{ t: cf, c: 'o' }, { t: '(n)', c: 'i', sub: true }], { tam: 28, dy: -10 }), l('hay', [0, -2.5, 0], mira && st === 4 ? [{ t: 'la cifra 3 cabe: ' }, { t: 'n ≥ 4', c: 'i' }] : st === 1 ? [{ t: '3 · ' }, { t: 'n', c: 'i', i: 1 }, { t: ' + 1 = ' }, { t: '25', c: 'f' }] : [{ t: 'adentro: ' }, { t: hay, c: 'f' }], { dy: 18, tam: 19 }));
        return { cuerpos: out, caja: [4.3, 2.7, 2], ancho: 4.2, alto: 3, vuelca: 0.5, aire: 30, dura: mira ? DURA : 0 };
      }
      if (bet && !q.real) d = Object.assign({ rotulos: true, etiqueta: q.apuesta === 'decimal' || q.apuesta === 'c' ? { cifras: '13' } : null }, bet);
      const { p, e } = arma(d, { ancho: q.momento === 'juega' ? 3.6 : 4.4, fondo: q.momento === 'juega' ? 4.6 : 4.4, alto: 1.6, dura: mira || q.real ? DURA : 700 });
      if (q.momento === 'juega') { const n = v.b || 4, t = 2 * n + 3; e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: `${t} caramelos: `, c: 'f' }, { t: t < 17 ? `faltan ${17 - t}` : t > 17 ? `sobran ${t - 17}` : 'son los 17' }], { dy: 42, tam: 18 })); e.toque = (id, w) => (id === 'bolsitas' ? { b: w.b >= 9 ? 4 : w.b + 1 } : null); e.dice = 'Toca una bolsita para agrandarlas todas, o usa − y +.'; }
      if (bet && !q.real) e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: `serían ${ap} caramelos`, c: 'f' }], { dy: 42, tam: 18 }));
      if (mira && q.paso === 2) e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: '3 · 8 + 1 = ' }, { t: '25', c: 'f' }], { dy: 42, tam: 20 }));
      if (q.real || (mira && q.paso === 3)) e.cuerpos.push(l('ap', [0, p.y0 - 0.5, 0], [{ t: '8 + 3 = ' }, { t: '11', c: 'f' }], { dy: 42, tam: 20 })); if (q.real && q.apuesta !== 'c') e.cuerpos.push(M.apuesta([0, p.y0 - 0.5, 0], ap, { dy: 64 }));
      return e;
    }
  }
  // ---------- las divisiones, con los caramelos a la vista ----------
  if (q.idea === 'cambio-base' && q.pieza === 'arit-tabla') {
    const st = mira ? q.paso : q.real ? 5 : 0, bet = q.momento === 'predice' && !q.real && { c: '201', orden: '102', cocientes: '62', decimal: '19' }[q.apuesta];
    let d; if (bet) d = cifras(bet, 3); else if (q.momento === 'predice' && !q.real) d = { n: 3, sueltos: 19, rotulos: { sueltos: '19 caramelos' } }; else d = [{ n: 3, bolsitas: 6, sueltos: 1, rotulos: { bolsitas: '6 bolsitas', sueltos: 'sobra 1' } }, { n: 3, cajas: 2, bolsitas: 0, sueltos: 1, ceros: true, rotulos: { cajas: '2 cajas', bolsitas: 'sobran 0', sueltos: 'sobra 1' } }, { n: 3, cajas: 2, bolsitas: 0, sueltos: 1, ceros: true, rotulos: { cajas: 'quedan 2', bolsitas: 'sobran 0', sueltos: 'sobra 1' } }, { n: 3, cajas: 2, bolsitas: 0, sueltos: 1, ceros: true, rotulos: { cajas: '3.er resto', bolsitas: '2.º resto', sueltos: '1.er resto' }, etiqueta: { cifras: '201' } }, { n: 3, cajas: 2, bolsitas: 0, sueltos: 1, ceros: true, rotulos: true, etiqueta: { cifras: '201' } }, { n: 3, cajas: 2, bolsitas: 0, sueltos: 1, ceros: true, rotulos: { cajas: '2 × 9', bolsitas: '0 × 3', sueltos: '1' }, etiqueta: { cifras: '201' } }][st];
    const { p, e } = arma(d, { ancho: 5, fondo: 2.2, alto: 3, dura: mira || q.real ? 1700 : 600 }), y = p.y0 - 0.5;
    if (mira && st === 2) e.cuerpos.push(b('falta', p.P.cajas - 0.06, p.y0 - 0.55, 2.24, p.P.cajas + 3.06, p.y0 + 2.4, 3.19, 'o', { hueco: true, op: 0.7 }));
    if (st === 5) e.cuerpos.push(l('ap', [0, y, 0], [{ t: '18 + 0 + 1 = ' }, { t: '19', c: 'f' }], { dy: 42, tam: 20 }));
    if (q.real && q.apuesta !== 'c') e.cuerpos.push(M.apuesta([0, y, 0], [...M.enBase({ orden: 102, cocientes: 62, decimal: 19 }[q.apuesta], 3), { t: ` = ${{ orden: 11, cocientes: 20, decimal: 12 }[q.apuesta]}`, c: 'f' }], { dy: 64 }));
    if (!bet && q.momento === 'predice' && !q.real) e.cuerpos.push(l('ap', [0, p.yf, p.zt], [{ t: 'restos: ' }, { t: '1, 0, 2', c: 'o' }], { tam: 20 }));
    return e;
  }

  // ---------- la rifa: cada boleto se levanta tanto como cifras gasta ----------
  if (q.idea === 'conteo-cifras') {
    const N = v.P || q.datos.N, out = [], juego = q.momento === 'juega' || q.momento === 'lee', st = mira ? (q.datos.pasos[q.estado.paso] || {}).hasta : 3, bet = q.momento === 'predice' && !q.real && q.apuesta, col = { 1: 'i', 2: 'f', 3: 'o' }, H = 0.8;
    const filas = Math.ceil(N / 10), y0 = -filas / 2 * (juego ? 0.62 : 1), fy = juego ? 0.62 : 1;
    if (juego) {   // muchos boletos: de diez en diez
      for (let f = 0; f < filas; f++) { const a = f * 10 + 1, z = Math.min(N, a + 9); const parte = (k, p, u, c) => { const n = u - p + 1; if (n > 0) out.push(b(k, -5 + (p - a), y0 + f * fy + 0.04, 0, -5 + (p - a) + n, y0 + (f + 1) * fy - 0.04, c * H, col[c], { g: 0.9, cuando: [0, 1] })); };
        parte(`f${f}a`, a, Math.min(z, 9), 1); parte(`f${f}b`, Math.max(a, 10), Math.min(z, 99), 2); parte(`f${f}c`, Math.max(a, 100), z, 3); }
      const n3 = Math.max(0, N - 99); out.push(l('t1', [5, y0 + 0.4 * fy, 0.6], [{ t: '9 × 1', c: 'i' }], { ancla: 'izq', dx: 8, tam: 15 }), l('t2', [5, y0 + 5 * fy, 1.2], [{ t: '90 × 2', c: 'f' }], { ancla: 'izq', dx: 8, tam: 15 }), l('t3', [5, y0 + Math.max(11, (10 + filas) / 2) * fy, 1.8], [{ t: `${n3} × 3`, c: 'o' }], { ancla: 'izq', dx: 8, tam: 15 }), l('tt', [0, y0, 0], [{ t: `del 1 al ${N}`, c: 't' }], { dy: 17, tam: 17 }));
      const F = 40 * 0.62 / 2; const ff = Math.max(9, filas * fy / 2); return { cuerpos: out, caja: [6.4, Math.min(F, ff), 2.4], ancho: 6, alto: 5, vuelca: 0.62, aire: 6 };
    }
    for (let i = 1; i <= 100; i++) {
      const c = i < 10 ? 1 : i < 100 ? 2 : 3, x = (i - 1) % 10 - 5, y = y0 + Math.floor((i - 1) / 10); let h = c, hay = mira ? c <= st : q.real || q.momento === 'regla';
      if (bet) { hay = true; if (bet === 'bloque') h = 2; if (bet === 'conteo' && i === 99) hay = false; if (bet === 'ultimo' && i === 100) hay = false; }
      const pl = !hay; out.push(b(`b${i}`, x + 0.05, y + 0.05, 0, x + 0.95, y + 0.95, pl ? 0.14 : h * H, pl ? undefined : col[h], { m: pl ? 'papel' : undefined, txt: String(i), cara: 'tapa', tam: 11, peso: 600, g: 0.9, hueco: bet && pl, toca: `bl${c}`, cuando: mira || q.real ? [0.05 + 0.004 * i, 0.4 + 0.005 * i] : [0, 1] }));
    }
    const S = mira ? st : q.real || q.momento === 'regla' ? 3 : 0; if (S >= 1) out.push(l('t1', [5, y0 + 0.4, 0.5], [{ t: '9 × 1 = 9', c: 'i' }], { ancla: 'izq', dx: 6, tam: 15 })); if (S >= 2) out.push(l('t2', [5, y0 + 5, 1.4], [{ t: '90 × 2', c: 'f' }], { ancla: 'izq', dx: 6, dy: -4, tam: 15 }), l('t2b', [5, y0 + 5, 1.4], [{ t: '= 180', c: 'f' }], { ancla: 'izq', dx: 6, dy: 14, tam: 15 })); if (S >= 3) out.push(l('t3', [5, y0 + 9.5, 2.4], [{ t: '1 × 3 = 3', c: 'o' }], { ancla: 'izq', dx: 6, dy: -8, tam: 15 }));
    const fin = (mira && q.paso >= 3) || q.real || q.momento === 'regla'; if (fin) out.push(l('tt', [0, y0, 0], '9 + 180 + 3 = 192 cifras', { dy: 18, tam: 19 })); else if (bet) out.push(l('tt', [0, y0, 0], [{ t: `serían ${{ c: 192, bloque: 200, conteo: 190, ultimo: 189 }[bet]} cifras` }], { dy: 18, tam: 19 })); else out.push(l('tt', [0, y0, 0], 'boletos del 1 al 100', { dy: 18, tam: 17 }));
    if (q.real && q.apuesta !== 'c') out.push(M.apuesta([0, y0, 0], { bloque: 200, conteo: 190, ultimo: 189 }[q.apuesta], { dy: 40 }));
    return { cuerpos: M.corre(out, -0.9), caja: [7, 5.2, 2.4], ancho: 6, alto: 4, vuelca: 0.55, dura: mira || q.real ? 1900 : 600 };
  }
  return null;
});
