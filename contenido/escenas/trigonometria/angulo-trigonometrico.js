/*
 * El ángulo trigonométrico en 3D (docs/holograma.md, «El molde»). Los números y los textos son de
 * contenido/teoria/trigonometria/angulo-trigonometrico.js.
 * Qué dice la profundidad: el recorrido del giro. Cada vuelta queda delante de la anterior, así que 270° y −90° terminan
 * en el mismo sitio y no se confunden. Los sistemas son dos discos con el mismo eje, o dos reglas una detrás de la otra.
 * Colores: el ángulo y S fucsia, lo centesimal y C turquesa, el arco y el radio naranja, k y R violeta.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['trigonometria.angulo-trigonometrico'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento)) return null;
  const { l, b, R, num } = M, v = q.valores || {}, mira = q.momento === 'mira', st = mira ? q.paso : 0, real = !!q.real, pred = q.momento === 'predice', ap = pred && !real && q.apuesta, juega = q.momento === 'juega', regla = q.momento === 'regla', D = q.datos || {};
  const E = (cuerpos, caja, o) => Object.assign({ cuerpos, caja, ancho: caja[0], alto: caja[2], vuelca: 0.15, aire: 16, dura: mira || real ? 1700 : 650 }, o);
  const aro = (k, [x, y, z], r, c, o) => M.linea(k, Array.from({ length: 61 }, (_, i) => [x + r * Math.cos(i * 6 * R), y, z + r * Math.sin(i * 6 * R)]), c, o), signo = g => `${g < 0 ? '−' : ''}${num(Math.abs(g), 1)}°`;

  // ---------- el timón: cada vuelta, una capa más adelante ----------
  if (q.idea === 'sentido-signo') {
    const r = 1.5, z = r + 0.1, C = [0, 0, z], en = (g, y, k = 1) => [k * r * Math.cos((90 + g) * R), y, z + k * r * Math.sin((90 + g) * R)], AV = 1.1;   // AV: cuánto se acerca una vuelta entera
    const timon = g => [aro('aro', C, r, 't', { g: 9 }), aro('aro2', C, r * 0.2, 't', { g: 7 }), ...[0, 120, 240].map((d, i) => M.vara(`r${i}`, C, en(g + d, 0), 0.07, 't')), M.vara('cinta', en(g, 0, 0.86), en(g, 0, 1.14), 0.13, 'h'), M.linea('ini', [C, en(0, 0, 1.35)], 't', { guion: [5, 5], g: 1.8 })];
    // Un tramo del giro: arranca en `de`, mide `g` y avanza hacia el alumno.
    const tramo = (k, de, g, y, o = {}) => { const s = Math.abs(g) / 360 * AV; return { fin: y - s, c: Math.abs(g) < 1 ? [] : [M.giro(k, [0, y, z], r * (o.r || 0.8), 90 + de, 90 + de + g, o.c || 'h', { sube: s, g: 4.5, op: o.op, guion: o.guion }), l(`${k}t`, (() => { const m = de + g * (o.en || 0.5), a = (90 + m) * R, w = r * (o.r || 0.8) * 0.66; return [w * Math.cos(a), y - s * (o.en || 0.5), z + w * Math.sin(a)]; })(), [{ t: o.t || signo(g), c: 'h' }], { tam: 20 })] }; };
    const caja = [1.9, 1.2, 3.5], opc = { giro: -0.4, vuelca: 0.1 }, y0 = -0.25, abajo = (t, o) => l('t', [0, -1, 0], t, Object.assign({ dy: 26, tam: 18 }, o));
    if (juega) return E([...timon(v.g), ...tramo('g', 0, v.g, y0).c], [1.9, 1.9, 3.5], opc);
    if (ap) { const g = { c: -90, tamanos: 390, sinsigno: 90, positivo: 270 }[ap]; return E([...timon(150), ...tramo('g', 0, g, y0, { en: 0.4 }).c, abajo(`un solo giro de ${signo(g)}`)], caja, opc); }
    if (pred && !real) return E([...timon(150), ...tramo('a', 0, 150, y0).c], caja, opc);
    if (real || mira) {
      const a = tramo('a', 0, 150, y0, { t: '+150°' }), n = tramo('n', 150, -240, a.fin, { r: 0.8, en: 0.6 }), T = tramo('g', 0, -90, n.fin - 0.15, { r: 1.12 }), otra = tramo('o', 0, 270, n.fin - 0.15, { r: 0.55, en: 0.55, op: 0.75 });
      if (real) return E([...timon(-90), ...a.c, ...n.c, ...T.c, abajo([{ t: '150° − 240° = ' }, { t: '−90°', c: 'h' }], { tam: 20 }), ...(q.apuesta !== 'c' ? [M.apuesta([0, -1, 0], { tamanos: '390°', sinsigno: '90°', positivo: '270°' }[q.apuesta], { dy: 50 })] : [])], caja, opc);
      return E([[...timon(0)], [...timon(150), ...a.c], [...timon(-90), ...a.c, ...n.c], [...timon(-90), ...a.c, ...n.c, abajo([{ t: '150° − 240° = ' }, { t: '−90°', c: 'h' }], { tam: 20 })], [...timon(-90), ...T.c], [...timon(-90), ...T.c, ...otra.c]][st], caja, opc);
    }
    const gs = D.giros || (regla ? [{ mide: -90 }, { mide: 270 }] : []), ult = gs.length ? gs[0].mide : 0; let y = y0; const cs = gs.flatMap((g, i) => { const t = tramo(`g${i}`, g.de || 0, g.mide, y, { r: i ? 0.55 : 0.85 }); y = t.fin - 0.1; return t.c; });
    return E([...timon(regla ? 0 : ult), ...cs], caja, opc);
  }

  // ---------- dos discos, un solo eje ----------
  // Una porción de torta de `a0` a `a1` grados: en cuatro cuñas, para que pueda pasar de media vuelta.
  const torta = (k, a0, a1, r, z, h, c, o) => Math.abs(a1 - a0) < 0.3 ? [] : [0, 1, 2, 3].map(i => { const u0 = a0 + (a1 - a0) * i / 4, u1 = a0 + (a1 - a0) * (i + 1) / 4, n = 9, B = [[0, 0], ...Array.from({ length: n }, (_, j) => { const w = (u0 + (u1 - u0) * j / (n - 1)) * R; return [r * Math.cos(w), r * Math.sin(w)]; })], N = B.length, idx = [...Array(N).keys()]; return M.poli(`${k}${i}`, [...B.map(p => [...p, z]), ...B.map(p => [...p, z + h])], c, Object.assign({ caras: [idx.slice().reverse(), idx.map(j => j + N), ...idx.map(j => [j, (j + 1) % N, (j + 1) % N + N, j + N])], sinFilo: true }, o)); });
  if (q.idea === 'tres-sistemas') {
    const disco = (k, r, z, n, c, paso) => [{ k, t: 'cil', p: [0, 0, z, r, r, 0.12], c: 't' }, ...Array.from({ length: n }, (_, i) => { const w = 2 * Math.PI * i / n, x = i % paso ? 0.93 : 0.86; return M.linea(`${k}m${i}`, [[r * x * Math.cos(w), r * x * Math.sin(w), z + 0.125], [r * Math.cos(w), r * Math.sin(w), z + 0.125]], c, { g: i % paso ? 1.2 : 2.6 }); })];
    const Z = 0.5, base = [...disco('ds', 2, 0, 36, 'h', 9), ...disco('dc', 1.5, Z, 40, 'i', 10)], aguja = g => { const d = [Math.cos(g * R), Math.sin(g * R)]; return [M.lamina('pl', [[0, 0, 0.13], [1.98 * d[0], 1.98 * d[1], 0.13], [1.98 * d[0], 1.98 * d[1], Z + 0.2], [0, 0, Z + 0.2]], 't', { a: 0.16, borde: 0.5 }), M.vara('ag', [0, 0, Z + 0.2], [1.98 * d[0], 1.98 * d[1], Z + 0.2], 0.045, 't')]; }, caja = [2.35, 2.1, 1.0], op = { vuelca: 0.62, giro: -78 * R };
    const en = (g, r, z) => [r * Math.cos(g * R), r * Math.sin(g * R), z], rot = (k, g, r, z, t, c, o) => l(k, en(g, r, z), [{ t, c }], Object.assign({ tam: 19 }, o)), cuna = (k, a, z, o) => [...torta(`${k}s`, a, z, 1.84, 0.13, 0.1, 'h', o), ...torta(`${k}c`, a, z, 1.36, Z + 0.13, 0.1, 'i', o)];
    if (juega) { const g = v.g; return E([...base, ...cuna('g', 0, g), ...aguja(g), l('t', [2.05 * Math.sin(78 * R), -2.05 * Math.cos(78 * R), 0], [{ t: `${num(g)}°`, c: 'h' }, { t: '  =  ' }, { t: `${num(g * 10 / 9)}ᵍ`, c: 'i' }], { tam: 22, dy: 26 })], caja, op); }
    const A = 49.5, uno = cuna('g', 0, A), resto = o => cuna('r', A, 90, Object.assign({ vidrio: 0.5 }, o)).map(c => Object.assign(c, { c: c.k.includes('s') && c.k[1] === 's' ? 'h' : 'i' })), pie = (t, o) => l('t', [2.05 * Math.sin(78 * R), -2.05 * Math.cos(78 * R), 0], t, Object.assign({ tam: 20, dy: 26 }, o));
    if (q.momento === 'lee') { const g = ((D.giros || [])[0] || {}).mide || 0; return E([...base, ...cuna('g', 0, g), ...(g ? [rot('n1', g / 2, 2.05, 0.2, `${num(g)}°`, 'h', { ancla: 'izq' }), rot('n2', g / 2, 0.95, Z + 0.3, `${num(g * 10 / 9)}ᵍ`, 'i')] : [])], caja, op); }
    const hueco = M.linea('rec', [en(90, 0, Z + 0.24), en(90, 2, Z + 0.24)], 't', { g: 2.2, guion: [5, 5] }), n55 = rot('n55', A / 2, 0.92, Z + 0.3, '55ᵍ', 'i');
    if (ap) return E([...base, ...uno, ...resto({ hueco: true }), hueco, n55, rot('nr', 70, 2.05, 0.3, { c: '40,5°', mismo: '35°', simbolo: '45°', inversa: '50°' }[ap], 'h', { ancla: 'izq' })], caja, op);
    if (pred && !real) return E([...base, ...uno, hueco, n55, rot('nr', 70, 2.05, 0.3, '?', 'h', { ancla: 'izq', tam: 24 })], caja, op);
    const n495 = rot('n1', 20, 2.02, 0.2, '49,5°', 'h', { ancla: 'izq' }), n45 = rot('n45', 70, 0.92, Z + 0.3, '45ᵍ', 'i'), n405 = rot('nr', 70, 2.05, 0.3, '40,5°', 'h', { ancla: 'izq' });
    if (real) return E([...base, ...uno, ...resto(), hueco, n55, n45, n405, pie([{ t: '45ᵍ', c: 'i' }, { t: ' = ' }, { t: '40,5°', c: 'h' }]), ...(q.apuesta !== 'c' ? [M.apuesta([2.05 * Math.sin(78 * R), -2.05 * Math.cos(78 * R), 0], { mismo: '35°', simbolo: '45°', inversa: '50°' }[q.apuesta], { dy: 50 })] : [])], caja, op);
    if (mira && st === 0) return E([...base, ...cuna('g', 0, 90), hueco, rot('n1', 45, 2.02, 0.2, '90°', 'h', { ancla: 'izq' }), rot('n55', 45, 0.92, Z + 0.3, '100ᵍ', 'i')], caja, op);
    if (mira && st === 1) return E([...base, ...uno.filter(c => c.k[1] === 'c'), ...resto().filter(c => c.k[1] === 'c'), hueco, n55, n45], caja, op);
    if (mira && st === 2) return E([...base, ...uno.filter(c => c.k[1] === 'c'), ...resto(), hueco, n55, n45, n405], caja, op);
    return E([...base, ...uno, ...resto(), hueco, n55, n45, n405, n495], caja, op);
  }

  // ---------- un grado, partido de dos maneras ----------
  if (q.idea === 'minutos-decimales') {
    // Un grado sexagesimal mide 10; uno centesimal, 9. Se ven a escala: la regla de adelante y la de atrás empiezan juntas.
    const regla1 = (k, L, n, grueso, m, y, c, o = {}) => { const w = L / n, x0 = -5, lleno = m * w; return [...(lleno > 0.001 ? [b(`${k}l`, x0, y, 0, x0 + lleno, y + 1.5, o.h || 1.1, c)] : []), b(`${k}v`, x0 + lleno, y, 0, x0 + L, y + 1.5, 0.35, 't'), ...Array.from({ length: n + 1 }, (_, i) => { const x = x0 + i * w, h = (i * w <= lleno + 1e-6 && lleno > 0.001 ? (o.h || 1.1) : 0.35) + 0.01; return M.linea(`${k}m${i}`, [[x, y, h], [x, y + (i % grueso ? 0.45 : 1.5), h]], i * w <= lleno + 1e-6 ? c : 't', { g: i % grueso ? 0.9 : 1.8 }); })]; };
    const caja = [5.4, 3.2, 2.2], op = { vuelca: 0.6 }, ys = -2.4, yc = 0.9, tope = (x, o) => M.lamina('co', [[x, ys, 0], [x, yc + 1.5, 0], [x, yc + 1.5, 1.9], [x, ys, 1.9]], 'f', Object.assign({ a: 0.16, borde: 0.7 }, o)), pie = (t, o) => l('t', [0, ys, 0], t, Object.assign({ dy: 26, tam: 20 }, o)), F = 4.5;
    if (juega) { const m = v.m; return E([...regla1('s', 10, 60, 10, m, ys, 'h'), ...regla1('d', 10, 10, 1, m / 6, yc, 'f'), tope(-5 + m / 6), l('n0', [-5, yc + 1.5, 0.4], `desde ${v.g}°`, { dy: -14, tam: 15, ancla: 'izq' }), l('n1', [5, yc + 1.5, 0.4], `hasta ${v.g + 1}°`, { dy: -14, tam: 15, ancla: 'der' }), pie([{ t: `${v.g}° ${m}′`, c: 'h' }, { t: ' = ' }, { t: `${num(v.g + m / 60, 2)}°`, c: 'f' }], { tam: 22 })], caja, op); }
    if (q.momento === 'lee') return E(regla1('s', 10, 60, 10, 0, -0.75, 'h'), [5.4, 1.6, 1.4], op);
    const s1 = m => regla1('s', 10, 60, 10, m, ys, 'h'), c1 = (m, o) => regla1('c', 9, 100, 10, m, yc, 'i', o), n60 = l('n60', [5, ys, 0], [{ t: '60′', c: 'h' }], { dy: 14, ancla: 'der', tam: 15 }), n100 = l('n100', [4, yc + 1.5, 0.4], [{ t: '100ᵐ', c: 'i' }], { dy: -12, tam: 15 }), n27 = l('n27', [-5 + F / 2, ys + 0.7, 1.1], [{ t: '27′', c: 'h' }], { tam: 21, dy: -8 });
    if (ap) return E([...s1(27), ...c1(0), n60, n27, l('ap', [-5 + F / 2, yc + 1.5, 0.4], [{ t: { c: '50ᵐ', mismo: '27ᵐ', factor: '30ᵐ', sinsistema: '45ᵐ' }[ap], c: 'i' }], { tam: 21, dy: -14 })], caja, op);
    if (pred && !real) return E([...s1(27), ...c1(0), n60, n27, l('ap', [-5 + F / 2, yc + 1.5, 0.4], [{ t: '¿cuántos?', c: 'i' }], { tam: 18, dy: -14 })], caja, op);
    if (mira && st === 0) return E([...s1(27), n60, n27, pie([{ t: '27 de 60 partes: ' }, { t: '0,45°', c: 'h' }])], caja, op);
    if (mira && st === 1) return E([...s1(27), n60, n27, b('cl', -5, yc, 0, -0.5, yc + 1.5, 1.1, 'i'), b('cv', -0.5, yc, 0, 4, yc + 1.5, 0.35, 't'), tope(-0.5), l('ng', [4, yc + 1.5, 0.4], [{ t: '1ᵍ', c: 'i' }], { dy: -12, tam: 16 }), pie([{ t: '0,45°', c: 'h' }, { t: ' = ' }, { t: '0,5ᵍ', c: 'i' }])], caja, op);
    const fin = !(mira && st === 2); return E([...s1(27), ...c1(50), n60, n100, n27, tope(-0.5), ...(fin ? [l('n50', [-5 + F / 2, yc + 1.5, 1.1], [{ t: '50ᵐ', c: 'i' }], { tam: 21, dy: -12 }), pie([{ t: '27′', c: 'h' }, { t: ' = ' }, { t: '50ᵐ', c: 'i' }], { tam: 22 })] : [pie([{ t: '1ᵍ = 100ᵐ', c: 'i' }])]), ...(real && q.apuesta !== 'c' ? [M.apuesta([0, ys, 0], { mismo: '27ᵐ', factor: '30ᵐ', sinsistema: '45ᵐ' }[q.apuesta], { dy: 50 })] : [])], caja, op);
  }

  // ---------- la rueda y la pita ----------
  if (q.idea === 'radian') {
    const rad = juega ? v.r / 20 : 1.5, z = rad + 0.08, C = [0, 0, z], en = (a, k = 1) => [k * rad * Math.cos(a), -0.12, z + k * rad * Math.sin(a)], PI = Math.PI;
    const llanta = [{ k: 'll', t: 'poli', p: [], caras: [] }].slice(1).concat([aro('ll', [0, 0, z], rad, 't', { g: 10 }), aro('l2', [0, 0.3, z], rad, 't', { g: 4, a: 0.5 }), M.esfera('eje', C, 0.09, 't')]);
    // n pitas acostadas sobre la llanta desde la derecha, en sentido antihorario; cada una mide un radio.
    const pitas = n => Array.from({ length: 7 }, (_, i) => { const a0 = i, a1 = Math.min(n, i + 1); return a1 - a0 > 0.02 ? M.giro(`p${i}`, [0, -0.12, z], rad, a0 / R, a1 / R, i % 2 ? 'f' : 'o', { punta: false, g: 9 }) : null; }).filter(Boolean).map(c => Object.assign(c, { c: 'o' })), cortes = n => Array.from({ length: Math.floor(n + 0.001) + 1 }, (_, i) => M.linea(`k${i}`, [en(i, 0.9), en(i, 1.12)], 't', { g: 2.2 }));
    const cuna = n => [M.vara('r0', C, en(0), 0.055, 'o'), M.vara('r1', C, en(n), 0.035, 't')], nr = l('nr', en(0, 0.5), [{ t: 'r', c: 'o', i: 1 }], { dy: 18, tam: 20 }), ang = (n, t) => [M.giro('an', [0, -0.13, z], rad * 0.32, 0, n / R, 'h', { g: 3.4 }), l('at', en(n / 2, 0.58), [{ t, c: 'h' }], { tam: 20 })];
    if (juega) return E([...llanta, ...cuna(v.n), nr, ...pitas(v.n), ...cortes(v.n), ...ang(v.n, `${num(v.n, 1)} rad`), l('t', [0, -0.5, 0], [{ t: `cada pita mide r = ${v.r} cm`, c: 'o' }], { dy: 26, tam: 18 })], [2.25, 0.8, 4.3], { giro: -0.25 });
    if (q.momento === 'lee') return E([...llanta, M.vara('r0', C, en(0), 0.055, 'o'), nr, ...(D.pitas ? [...cuna(D.pitas), ...pitas(D.pitas), ...cortes(D.pitas), ...ang(D.pitas, '1 rad')] : [])], [1.9, 0.8, 3.3], { giro: -0.25 });
    // La llanta desenrollada en el piso: el borde entero, en radios.
    const piso = (n, o = {}) => { const L = 0.86, x0 = -L * PI, y = -1.6, out = []; for (let i = 0; i < 7; i++) { const a1 = Math.min(n, i + 1); if (a1 - i > 0.02) out.push(b(`s${i}`, x0 + L * i + 0.03, y - 0.22, 0, x0 + L * a1 - 0.03, y + 0.22, 0.2, 'o', { txt: a1 - i > 0.9 ? String(i + 1) : undefined, cara: 'tapa', ctxt: 't', tam: 16 })); } return [...out, M.linea('via', [[x0, y - 0.32, 0], [x0 + L * (o.via || 2 * PI), y - 0.32, 0]], 't', { g: 2.2 })]; };
    const caja = [2.8, 2, 3.4], op = { giro: 0, vuelca: 0.3 }, pie = (t, o) => l('t', [0, -1.95, 0], t, Object.assign({ dy: 26, tam: 20 }, o));
    if (ap === 'tamano') { const dos = [1.1, 0.65].flatMap((r, i) => { const x = i ? 1.7 : -1, c = [x, 0, r + 0.08]; return [aro(`ll${i}`, c, r, 't', { g: 9 }), M.vara(`rr${i}`, c, [x + r, 0, r + 0.08], 0.05, 'o'), M.giro(`pp${i}`, [x, -0.1, r + 0.08], r, 0, 1 / R, 'o', { punta: false, g: 9 })]; }); return E([...dos, pie('según la rueda')], caja, op); }
    if (ap) return E([...llanta, ...cuna(1), nr, ...pitas(1), ...cortes(1), ...piso({ c: 2 * PI, entero: 6, media: PI }[ap], { via: { c: 2 * PI, entero: 6, media: PI }[ap] }), pie([{ t: { c: 'seis pitas y un pedazo', entero: 'seis pitas justas', media: 'tres pitas y un pedazo' }[ap], c: 'o' }], { tam: 18 })], caja, op);
    if (pred && !real) return E([...llanta, ...cuna(1), nr, ...pitas(1), ...cortes(1), M.giro('falta', [0, -0.12, z], rad * 1.12, 1 / R, 360, 't', { punta: false, g: 2, guion: [5, 5] })], caja, op);
    const T = 2 * PI, vuelta = [...llanta, M.vara('r0', C, en(0), 0.055, 'o'), nr, ...pitas(T), ...cortes(T)];
    if (real) return E([...vuelta, ...piso(T), pie([{ t: '2π ≈ 6,28 pitas', c: 'o' }]), ...(q.apuesta !== 'c' ? [M.apuesta([0, -1.95, 0], { entero: '6 exactas', media: 'π, unas 3,14', tamano: 'según la rueda' }[q.apuesta], { dy: 50 })] : [])], caja, op);
    if (mira && st === 0) return E([...llanta, ...cuna(1), nr, ...pitas(1), ...cortes(1), ...ang(1, '1 rad')], caja, op);
    if (mira && st === 1) return E([...llanta, ...cuna(1), nr, ...piso(T), pie([{ t: 'el borde: 2π · ' }, { t: 'r', c: 'o', i: 1 }])], caja, op);
    if (mira && st === 2) return E([...llanta, ...cuna(PI), nr, ...pitas(PI), ...cortes(PI), ...ang(PI, 'π rad'), pie([{ t: 'π rad = 180°', c: 'h' }])], caja, op);
    if (mira && st === 3) return E([...vuelta, ...ang(T - 0.05, '2π rad'), pie([{ t: '2π rad = 360°', c: 'h' }])], caja, op);
    return E([...llanta, ...cuna(1), nr, ...pitas(1), ...cortes(1), ...ang(1, '57,3°'), pie([{ t: '1 rad = 180° ÷ π ≈ 57,3°', c: 'h' }])], caja, op);
  }

  // ---------- S, C y R: tres muros de la misma altura ----------
  if (q.idea === 'formula-general') {
    // S son 9 tablas de alto k; C, 10. R, una tabla delgadísima (π/20) con ese mismo alto.
    const H = juega ? 0.72 : 2.8, X = [-10.2, 0.2], muro = (id, x0, n, k, c, o = {}) => Array.from({ length: n }, (_, i) => b(`${id}${i}`, x0 + i + 0.05, -0.6, 0, x0 + i + 0.95, 0.6, k * H, c, o)), caja = [11.8, 2, juega ? 13.6 : 10], op = { vuelca: 0.32, aire: 26 };
    const niveles = (id, x0, n, k) => Array.from({ length: k - 1 }, (_, j) => M.linea(`${id}n${j}`, [[x0, -0.61, (j + 1) * H], [x0 + n, -0.61, (j + 1) * H]], 't', { g: 1.2 })), R3 = k => b('r', 11, -0.6, 0, 11 + Math.PI / 20 * 2, 0.6, k * H, 'f'), cota = (k, t) => [M.linea('k', [[-10.7, -0.6, 0], [-10.7, -0.6, k * H]], 'f', { g: 2.4 }), M.punto('k0', [-10.7, -0.6, 0], 'f', { r: 3 }), M.punto('k1', [-10.7, -0.6, k * H], 'f', { r: 3 }), l('kt', [-10.7, -0.6, k * H], [{ t, c: 'f', i: t === 'k' ? 1 : 0 }], { dy: -16, tam: 20 })];
    const nS = (t, o) => l('ns', [X[0] + 4.5, -0.6, 0], [{ t, c: 'h' }], Object.assign({ dy: 20, tam: 20 }, o)), nC = (t, o) => l('nc', [X[1] + 5, -0.6, 0], [{ t, c: 'i' }], Object.assign({ dy: 20, tam: 20 }, o)), pie = (t, o) => l('t', [0, -0.6, 0], t, Object.assign({ dy: 48, tam: 19 }, o)), fr = k => { const g = (a, z) => (z ? g(z, a % z) : a), d = g(k, 20), n = k / d, m = 20 / d; return `${n === 1 ? '' : n}π${m === 1 ? '' : `/${m}`}`; };
    if (juega) { const k = v.s / 9; return E([...muro('s', X[0], 9, k, 'h'), ...muro('c', X[1], 10, k, 'i'), R3(k), ...cota(k, `k = ${k}`), nS(`S = ${v.s}`), nC(`C = ${num(k * 10)}`), pie([{ t: `R = ${fr(k)}`, c: 'f' }])], caja, op); }
    if (q.momento === 'lee') return null;
    const vacio = k => [...muro('s', X[0], 9, k, 'h', { hueco: true }), ...muro('c', X[1], 10, k, 'i', { hueco: true })];
    if (ap) { const [s, c] = { c: ['27', '30'], suma: ['57', '0'], mitad: ['28,5', '28,5'], otra: ['30', '27'] }[ap]; return E([...vacio(3), nS(`S = ${s}`), nC(`C = ${c}`)], caja, op); }
    if (pred && !real) return E([...vacio(3), nS('S'), nC('C'), pie([{ t: 'S', c: 'h' }, { t: ' + ' }, { t: 'C', c: 'i' }, { t: ' = 57' }])], caja, op);
    const lleno = [...muro('s', X[0], 9, 3, 'h'), ...muro('c', X[1], 10, 3, 'i')], n3 = [...niveles('s', X[0], 9, 3), ...niveles('c', X[1], 10, 3)];
    if (mira && st === 0) return E([...lleno, ...cota(3, 'k'), nS('S = 9 tablas'), nC('C = 10 tablas')], caja, op);
    if (regla) return E([...lleno, R3(3), ...cota(3, 'k'), nS('S = 9k'), nC('C = 10k'), pie([{ t: 'R = πk/20', c: 'f' }])], caja, op);
    if (mira && st === 1) return E([...lleno, ...n3, ...cota(3, 'k = 3'), nS('9k'), nC('10k'), pie('19 tablas: 57 ÷ 19 = 3')], caja, op);
    if (real || st === 2) return E([...lleno, ...n3, ...cota(3, 'k = 3'), nS('S = 27'), nC('C = 30'), ...(real ? [pie([{ t: '27', c: 'h' }, { t: ' + ' }, { t: '30', c: 'i' }, { t: ' = 57' }])] : []), ...(real && q.apuesta !== 'c' ? [M.apuesta([0, -0.6, 0], { suma: '57°', mitad: '28,5°', otra: '30°' }[q.apuesta], { dy: 70 })] : [])], caja, op);
    return E([...lleno, ...n3, R3(3), ...cota(3, 'k = 3'), nS('S = 27'), nC('C = 30'), pie([{ t: 'R = 3π/20', c: 'f' }])], caja, op);
  }
  return null;
});
