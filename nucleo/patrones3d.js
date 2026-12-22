/*
 * Motor «patrones3d» (Mesa 7, 22 dic 2026): cinco patrones que crecen y se desarman, para la mesa 3D de razonamiento
 * inductivo. No toca el DOM. Todo se cuenta pieza por pieza, sin fórmulas (patrones3d.test.js las compara aparte); los
 * cubos salen del motor de plantillas/cubitos-pintados (MotorCubitos), que dice qué caras dan al aire.
 *
 *   naranjas  pirámide de base cuadrada: el piso k (desde arriba) tiene k × k naranjas        se desarma por pisos
 *   andenes   escalera de n columnas (1, 2… n cubos) y 3 cubos de fondo                       por tajadas de fondo
 *   andamio   torre de n pisos hecha con tubos: 12 en el primero y 8 más por piso             por pisos
 *   cubo      n × n × n cubitos, pintado por fuera                                            cubito por cubito
 *   torre     una columna de n cubos con cuatro brazos en escalera                            los brazos se alejan
 *
 * escena({ caso, n: 1…6, sep: 0…1, ver: 'todo' | 'paso' | 'dentro' | 3 | 2 | 1 }) → datos de la pieza rm-patrones-3d:
 *   piezas: [{ p: [x, y, z] (centro, y hacia arriba, el piso en y = 0), nuevo, dentro, caras? }]   (andamio: { de, a })
 *           nuevo: lo que la figura n tiene y la n − 1 no.  dentro: no se ve por más que se gire (en el andamio: el tubo es
 *           de dos pisos a la vez; en las naranjas: no está en el borde de su piso).  caras: índices de DIRS al aire.
 *           libres: cuántas caras tiene al aire (ver: 3, 2 o 1 resalta las piezas que tienen esas).
 *   total, antes (figura n − 1), agrega, dentro, grupos (las partes al desarmar), etiquetas, alt
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../plantillas/cubitos-pintados/motor.js') : root.MotorCubitos);
  if (nodo) module.exports = api; else root.Patrones3d = api;
})(typeof self !== 'undefined' ? self : this, function (MC) {
  'use strict';
  const CASOS = ['naranjas', 'andenes', 'andamio', 'cubo', 'torre'];
  const NMAX = 6, FONDO = 3, PISO = Math.SQRT1_2;     // PISO: lo que sube cada piso de esferas de diámetro 1
  const UNIDAD = { naranjas: ['naranja', 'naranjas'], andenes: ['cubo', 'cubos'], andamio: ['tubo', 'tubos'], cubo: ['cubito', 'cubitos'], torre: ['cubo', 'cubos'] };
  const pl = (k, caso) => `${k} ${UNIDAD[caso][k === 1 ? 0 : 1]}`;
  const memo = {}, VIEJO = { 0: 'dentro', '-1': 'todo' };   // los valores que guardaba la mesa «El cubo que crece»

  function naranjas(n) {
    const ps = [];
    for (let k = 1; k <= n; k++) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
      ps.push({ p: [i - (k - 1) / 2, 0.5 + (n - k) * PISO, j - (k - 1) / 2], lejos: [0, (n - k) * 0.6, 0], parte: k - 1,
        nuevo: k === n, dentro: i > 0 && j > 0 && i < k - 1 && j < k - 1 });
    }
    return ps;
  }
  // Los tubos de un andamio de n pisos: un marco de 4 abajo y, por piso, 4 parantes y el marco de arriba.
  function andamio(n) {
    const ps = [], X = 0.9, Z = 0.65, esq = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]];
    const marco = (y, parte, o) => esq.forEach((e, i) => { const f = esq[(i + 1) % 4]; ps.push(Object.assign({ de: [e[0], y, e[1]], a: [f[0], y, f[1]], lejos: [0, parte * 0.42, 0], parte }, o)); });
    marco(0, 0, { nuevo: n === 1, dentro: false });
    for (let k = 1; k <= n; k++) {
      for (const e of esq) ps.push({ de: [e[0], k - 1, e[1]], a: [e[0], k, e[1]], lejos: [0, (k - 1) * 0.42, 0], parte: k - 1, nuevo: k === n, dentro: false });
      marco(k, k - 1, { nuevo: k === n, dentro: k < n });
    }
    return ps;
  }
  // Los de cubos: la lista de celdas la ordena y la revisa el motor de cubitos; la mesa tapa la cara de abajo.
  function cubos(caso, n) {
    const m = (n - 1) / 2;
    let spec, lejos, parte, nuevo, centro;
    if (caso === 'cubo') {
      spec = { dims: [n, n, n] }; centro = [m, m];
      lejos = c => [(c[0] - m) * 0.5, c[2] * 0.5, -(c[1] - m) * 0.5];
      nuevo = c => c[0] === n - 1 || c[1] === 0 || c[2] === n - 1;
    } else if (caso === 'andenes') {
      spec = { alturas: Array.from({ length: FONDO }, () => Array.from({ length: n }, (_, x) => x + 1)) }; centro = [m, 1];
      lejos = c => [0, 0, -(c[1] - 1) * 1.3]; parte = c => c[1]; nuevo = c => c[0] === n - 1;
    } else {
      const cs = [];
      for (let z = 0; z < n; z++) for (let x = 1 - n; x < n; x++) for (let y = 1 - n; y < n; y++) if ((x === 0 || y === 0) && Math.abs(x) + Math.abs(y) + z < n) cs.push([x, y, z]);
      spec = { celdas: cs }; centro = [0, 0];
      lejos = c => [Math.sign(c[0]) * 1.2, 0, -Math.sign(c[1]) * 1.2];
      parte = c => (c[0] > 0 ? 1 : c[0] < 0 ? 2 : c[1] < 0 ? 3 : c[1] > 0 ? 4 : 0); nuevo = c => c[2] === 0;
    }
    const r = MC.pintado(Object.assign({ sinPintar: caso === 'cubo' ? [] : ['mesa'] }, spec));
    return r.celdas.map((c, i) => ({
      p: [c[0] - centro[0], c[2] + 0.5, -(c[1] - centro[1])], lejos: lejos(c), nuevo: nuevo(c), dentro: r.pintadas[i] === 0, libres: r.pintadas[i],
      parte: caso === 'cubo' ? r.pintadas[i] : parte(c), caras: r.porCara[i].map((x, k) => (x === 1 ? k : -1)).filter(k => k >= 0),
    }));
  }
  function armar(caso, n) {
    if (!CASOS.includes(caso)) throw new Error('caso desconocido: ' + caso);
    if (!Number.isInteger(n) || n < 1 || n > NMAX) throw new Error('n fuera de rango');
    const k = caso + n;
    return memo[k] || (memo[k] = caso === 'naranjas' ? naranjas(n) : caso === 'andamio' ? andamio(n) : cubos(caso, n));
  }
  // Cuántas piezas hay, cuántas son nuevas, cuántas no se ven y cuántas tiene cada parte.
  function cuenta(caso, n) {
    const ps = armar(caso, n), grupos = Array(caso === 'cubo' ? 4 : 0).fill(0);
    let sobran = 0;                                          // el cubo de lado 1 tiene 6 caras pintadas: queda fuera de 3, 2, 1, 0
    for (const q of ps) if (caso === 'cubo' && q.parte > 3) sobran++; else grupos[q.parte] = (grupos[q.parte] || 0) + 1;
    const agrega = ps.filter(q => q.nuevo).length;
    return { total: ps.length, agrega, antes: ps.length - agrega, dentro: ps.filter(q => q.dentro).length, grupos, sobran };
  }
  // Cuántos cubos tienen exactamente k caras al aire (en el cubo, pintadas); null si el patrón no es de cubos.
  const conCaras = (caso, n, k) => (caso === 'naranjas' || caso === 'andamio' ? null : armar(caso, n).filter(q => q.libres === k).length);
  const suma = (a, b, s) => a.map((x, i) => x + b[i] * s);
  function desglose(caso, n) {
    const { grupos: g, sobran } = cuenta(caso, n);
    if (caso === 'naranjas') return `Pisos: ${g.join(' + ')}`;
    if (caso === 'andenes') return `Tajadas: ${g.length} × ${g[0]}`;
    if (caso === 'andamio') return n === 1 ? 'Primer piso: 12' : `Pisos: 12 + ${n - 1} × ${g[1]}`;
    if (caso === 'torre') return n === 1 ? 'Columna: 1' : `Columna y brazos: ${g[0]} + 4 × ${g[1]}`;
    return sobran ? 'Un cubito con sus 6 caras pintadas' : `Caras pintadas: 3 en ${g[3]}, 2 en ${g[2]}, 1 en ${g[1]}, 0 en ${g[0]}`;
  }
  // Las partes en una línea corta, para la lectura de la mesa.
  function partes(caso, n) {
    const { grupos: g, total, sobran } = cuenta(caso, n), u = pl(total, caso);
    if (sobran) return 'Un cubito con sus 6 caras pintadas';
    if (caso === 'cubo') return `${g[3]} con 3 · ${g[2]} con 2 · ${g[1]} con 1 · ${g[0]} sin pintar`;
    if (n === 1 && caso !== 'andenes') return u;
    if (caso === 'naranjas') return `${g.join('+')} = ${u}`;
    return `${{ andenes: `3 × ${g[0]}`, andamio: `12 + ${n - 1} × ${g[1]}`, torre: `${g[0]} + 4 × ${g[1]}` }[caso]} = ${u}`;
  }
  function etiquetas(caso, n, sep, ver, ps, c) {
    const out = [], de = (id, texto, p, color, guia) => out.push({ id, texto, p, color, guia });
    const pon = (q, dp) => suma(suma(q.p || q.a, q.lejos, sep), dp, 1);
    const nuevoCol = ver === 'paso' ? 'c-i' : null;
    if (caso === 'naranjas') {
      c.grupos.forEach((g, k) => { const q = ps.find(x => x.parte === k && x.p[0] === k / 2); de('piso' + k, k === n - 1 && n > 1 ? `+${g}` : `${g}`, pon(q, [1.6, 0, -0.2]), k === n - 1 ? nuevoCol : null); });
    } else if (caso === 'andamio') {
      c.grupos.forEach((g, k) => de('piso' + k, k ? `+${g}` : `${g}`, [1.7, k + 0.5 + k * 0.42 * sep, -0.65], k === n - 1 ? nuevoCol : null));
    } else if (caso === 'andenes') {
      // Una tajada por rótulo, sobre su primer escalón; lo nuevo, encima de la columna más alta.
      c.grupos.forEach((g, y) => { const q = ps.find(x => x.parte === y); const ver3 = y === 0 || sep > 0.45; de('taj' + y, ver3 ? `${g}` : '', pon(q, [-1.7, 1.3 * y, 0]), null, ver3 && y ? pon(q, [0, 0.5, 0]) : pon(q, [-0.5, 0, 0])); });
      if (ver === 'paso' && n > 1) de('nuevo', `+${c.agrega}`, [(n - 1) / 2, n + 1.1, -1 - 1.3 * sep], 'c-i');
    } else if (caso === 'torre') {
      const cima = ps.filter(q => q.parte === 0).pop();
      de('col', `${c.grupos[0]}`, pon(cima, [0, 1.1, 0]), null);
      for (const k of [1, 2, 3, 4]) if (c.grupos[k]) { const d = [[1.1, 0.3, 0], [-1.1, 0.3, 0], [0, 0.3, 1.2], [0, 0.3, -1.2]][k - 1], q = ps.filter(x => x.parte === k).reduce((a, b) => (Math.hypot(b.p[0], b.p[2]) > Math.hypot(a.p[0], a.p[2]) ? b : a)); de('brazo' + k, `${c.grupos[k]}`, pon(q, d), null); }
    } else if (n > 1 && ver === 'paso') {
      de('nuevo', `+${c.agrega}`, pon({ p: [(n - 1) / 2, n - 0.5, (1 - n) / 2], lejos: [(n - 1) / 4, (n - 1) / 2, (1 - n) / 4] }, [1.5, 0.9, -0.3]), 'c-i');
    } else if (n > 1 && ver === 'todo') {
      // Un cubito de muestra de cada grupo, al borde derecho; el rótulo va afuera, unido por una línea guía.
      const m = (n - 1) / 2, muestra = (id, parte, f, alto) => {
        const q = ps.filter(x => x.parte === parte && f(x)).sort((a, b) => Math.abs(a.p[1] - n / 2) - Math.abs(b.p[1] - n / 2))[0];
        if (q) { const g = pon(q, [0.5, 0, 0]); de(id, `${parte} ${parte === 1 ? 'cara' : 'caras'}`, [m * (1 + 0.5 * sep) + 2.6, g[1] + alto, -m * (1 + 0.5 * sep) - 0.3], null, g); }
      };
      muestra('esq', 3, q => q.p[0] === m && q.p[2] === -m && q.p[1] > n - 1, 0.7);
      muestra('ari', 2, q => q.p[0] === m && q.p[2] === -m, 0);
      muestra('car', 1, q => q.p[0] === m && q.p[2] === 1 - m, -1.2);   // −1,2 y no −1,7: más abajo, el tablero lo tapaba (auditoría del 22 dic)
    }
    return out;
  }
  function escena(v) {
    const caso = v.caso, n = v.n, sep = Math.max(0, Math.min(1, v.sep || 0)), ver = VIEJO[v.ver] || v.ver || 'todo';
    const ps = armar(caso, n), c = cuenta(caso, n);
    const piezas = ps.map(q => (q.p ? { p: suma(q.p, q.lejos, sep), nuevo: q.nuevo, dentro: q.dentro, caras: q.caras, libres: q.libres }
      : { de: suma(q.de, q.lejos, sep), a: suma(q.a, q.lejos, sep), nuevo: q.nuevo, dentro: q.dentro }));
    const QUE = { naranjas: 'Pirámide de naranjas en un puesto de mercado', andenes: 'Andenes de cubos', andamio: 'Andamio de tubos', cubo: 'Cubo de cubitos pintado por fuera', torre: 'Torre de cubos con cuatro brazos' };
    const oculto = caso === 'andamio' ? `${pl(c.dentro, caso)} de dos pisos a la vez` : `${pl(c.dentro, caso)} por dentro`;
    return Object.assign({ caso, n, sep, ver, piezas, desglose: desglose(caso, n), unidad: UNIDAD[caso], etiquetas: etiquetas(caso, n, sep, ver, ps, c),
      alt: `${QUE[caso]}, figura ${n}: ${pl(c.total, caso)}. ${n > 1 ? `La anterior tenía ${c.antes}; se agregaron ${c.agrega}. ` : ''}${desglose(caso, n)}. ${oculto[0].toUpperCase()}${oculto.slice(1)}.` }, c);
  }
  return { CASOS, NMAX, UNIDAD, armar, cuenta, desglose, partes, conCaras, escena, pl };
});
