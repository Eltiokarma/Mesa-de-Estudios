// Pruebas de «Cinética química» (cinetica-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a
// partir de _datos o del texto del problema, con cuentas escritas aquí (no se usa ningún motor): restas de energía,
// potencias de la regla de los 10 °C, órdenes con logaritmos, mitades de la vida media con 0,693/k, y el catalizador o el
// intermediario leyendo las dos etapas como texto. Cada alternativa incorrecta da otro texto y otro valor. Cada
// explicación de un error numérico da el valor de su alternativa. Los datos: lista de líneas de 22 palabras o menos, sin
// consejos ni la respuesta. casos.json se calculó aparte, en un script que no usa el generador ni los motores (scratchpad
// e14/quimica/verif/casos.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const r3 = x => { const d = x === 0 ? 0 : Math.max(0, Math.min(6, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))); return Math.round(x * 10 ** d + 1e-9) / 10 ** d; };
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const leerNum = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
// Las especies de una etapa escrita «2 NO + O₂ → 2 NO₂».
const especies = lado => lado.split(' + ').map(x => x.trim().replace(/^\d+ /, ''));
function rolEn(e1, e2) {
  const [r1, p1] = e1.split(' → ').map(especies), [r2, p2] = e2.split(' → ').map(especies);
  return { catalizador: r1.find(s => p2.includes(s) && !p1.includes(s) && !r2.includes(s)), intermediario: p1.find(s => r2.includes(s)) };
}
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'velocidad-media': return r3((d.c1 - d.c2) / d.dt);
    case 'coeficientes': return r3(d.rx * d.cy / d.cx);
    case 'unidades-coef': return r3(d.dc / (d.c * d.dt * 60));
    case 'ea-directa': return d.C - d.R;
    case 'ea-inversa': return d.C - d.P;
    case 'perfil-completo': return d.Ea - d.dH;
    case 'regla-10': return d.q ** ((d.T2 - d.T1) / 10);
    case 'tiempo-10': return r3(d.t0 * d.q ** ((d.T1 - d.T2) / 10));
    case 'superficie': return r3(d.v0 * d.L / d.l);
    case 'ea-catalizada': return d.Cc - d.R;
    case 'especie-mecanismo': return rolEn(d.e1, d.e2)[d.pide];
    case 'etapa-lenta': return Math.max(d.TS1 - d.R, d.TS2 - d.I);
    case 'factor-orden': return d.f ** d.x;
    case 'orden-tabla': {
      // El orden, con logaritmos, desde las dos filas del enunciado.
      const t = plano(p.enunciado), c = [...t.matchAll(/(\d+,?\d*) mol\/L/g)].map(m => leerNum(m[1])), v = [...t.matchAll(/(\d+,?\d*) mol\/\(L·s\)/g)].map(m => leerNum(m[1]));
      return Math.round(Math.log(v[1] / v[0]) / Math.log(c[1] / c[0]));
    }
    case 'ley-tabla': {
      // Los órdenes, desde las tres filas de los Datos; la velocidad nueva, con los factores del enunciado.
      const fila = i => { const m = plano(p.datos[i]).match(/= (\d+,?\d*); \[.*\] = (\d+,?\d*); v = (\d+,?\d*)/); return m.slice(1).map(leerNum); };
      const [e1, e2, e3] = [0, 1, 2].map(fila), x = Math.round(Math.log(e2[2] / e1[2]) / Math.log(e2[0] / e1[0])), y = Math.round(Math.log(e3[2] / e1[2]) / Math.log(e3[1] / e1[1]));
      const c = [...plano(p.enunciado).matchAll(/= (\d+,?\d*) mol\/L/g)].map(m => leerNum(m[1]));
      return r3(e1[2] * (c[0] / e1[0]) ** x * (c[1] / e1[1]) ** y);
    }
    case 'vidas-medias': return r3(d.c0 / 2 ** d.n);
    case 'tiempo-fraccion': return d.n * d.th;
    case 'k-vida-media': { const th = 0.693 / d.k, t = d.n * d.th; return r3(d.c0 * 0.5 ** Math.round(t / th)); }
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
const igual = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)) : a === b);
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual });
probarFugas(gen, { semillas: 1500 });

test('por idea: 400 semillas con la respuesta recalculada y sus tres tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      assert.equal(p._datos.idea, idea);
      vistos.add(p._datos.tipo);
      assert.ok(igual(esperado(p), p.respuesta.valor), `${idea} ${s}: ${esperado(p)} contra ${p.respuesta.valor}`);
    }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort(), idea);
  }
});
test('la vida media con 0,693/k da números redondos', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea: 'vida-media', tipo: 'k-vida-media' });
    assert.ok(Math.abs(0.693 / p._datos.k - p._datos.th) < 1e-9 * p._datos.th, `${s}: ${0.693 / p._datos.k} contra ${p._datos.th}`);
  }
});
test('datos: lista de líneas cortas, sin consejos y sin la respuesta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length, `${s}: sin datos`);
    for (const l of p.datos) {
      const t = plano(l);
      assert.ok(t.split(/\s+/).filter(Boolean).length <= 22, `${s}: línea larga «${t}»`);
      assert.doesNotMatch(t, /^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/, t);
      if (/\d/.test(c)) assert.ok(!t.includes(c), `${s}: la línea «${t}» trae la respuesta ${c}`);
    }
  }
});
test('sin texto crudo: ni «_», ni «^», ni NaN', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos.map(plano), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|Infinity|\+ −|\b1 veces/, `${s}: ${todo}`);
  }
});
test('cada explicación de un error numérico da el valor exacto de su alternativa', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta && /^\d|^−/.test(x.texto))) {
      assert.ok(a.error.explicacion.includes(a.texto), `${s} ${p._datos.tipo}: «${a.error.explicacion}» no dice ${a.texto}`);
    }
  }
});
test('los errores de cada tipo valen lo que dice su código (recalculados aquí)', () => {
  const ERR = {
    'velocidad-media': { 'QM-INICIAL': d => d.c1 / d.dt, 'QM-FINAL': d => d.c2 / d.dt, 'QM-MULT': d => (d.c1 - d.c2) * d.dt, 'QM-SIN-T': d => d.c1 - d.c2, 'QM-T-FINAL': d => (d.c1 - d.c2) / d.t2, CI1: d => d.dt / (d.c1 - d.c2) },
    coeficientes: { 'C-E03': d => d.rx, 'QM-COEF-INV': d => d.rx * d.cx / d.cy, 'QM-VREAC': d => d.rx / d.cx, 'QM-SOLO-MULT': d => d.rx * d.cy },
    'unidades-coef': { 'U6-min-como-s': d => d.dc / (d.c * d.dt), 'QM-SUMA-COEF': d => d.dc / (d.sumaC * d.dt * 60), 'C-E03': d => d.dc / (d.dt * 60), 'QM-MIN-COEF': d => d.dc / d.dt, 'QM-COEF-INV': d => d.dc * d.c / (d.dt * 60) },
    'ea-directa': { CI12: d => d.C, 'QM-EA-INV': d => d.C - d.P, CI5: d => d.P - d.R },
    'ea-inversa': { CI5: d => d.C - d.R, CI12: d => d.C, 'QM-DH': d => Math.abs(d.P - d.R) },
    'perfil-completo': { 'QM-SIGNO': d => d.Ea + d.dH, CI5: d => d.Ea, CI12: d => d.R + d.Ea, 'QM-DH': d => Math.abs(d.dH) },
    'regla-10': { 'QM-LINEAL': d => d.q * (d.T2 - d.T1) / 10, 'QM-UNA-VEZ': d => d.q, 'QM-SALTOS': d => (d.T2 - d.T1) / 10, 'QM-SALTO-MAS': d => d.q ** ((d.T2 - d.T1) / 10 + 1), 'QM-POT-INV': d => ((d.T2 - d.T1) / 10) ** d.q },
    superficie: { 'QM-CUBITOS': d => d.v0 * (d.L / d.l) ** 3, 'QM-CARA': d => d.v0 * (d.L / d.l) ** 2, 'QM-MASA': d => d.v0, 'QM-ARISTA': d => d.v0 * d.l / d.L },
    'ea-catalizada': { 'QM-BAJA': d => d.C - d.Cc, CI12: d => d.Cc, CI7: d => d.C - d.R, 'QM-EA-INV': d => d.Cc - d.P },
    'etapa-lenta': { CI11: d => Math.min(d.TS1 - d.R, d.TS2 - d.I), 'C-E20': d => Math.max(d.TS1, d.TS2) - d.R, CI12: d => Math.max(d.TS1, d.TS2), 'QM-DH': d => Math.abs(d.P - d.R) },
    'factor-orden': { 'C-E10': d => d.f, 'QM-LINEAL': d => d.f * d.x, 'QM-POT-INV': d => d.x ** d.f, 'QM-SUMA': d => d.f + d.x, 'QM-UNO-MAS': d => d.f ** (d.x + 1) },
    'ley-tabla': { CI9: d => d.v0 * d.fa ** d.ca * d.fb ** d.cb, 'QM-CRUZADO': d => d.v0 * d.fa ** d.y * d.fb ** d.x, 'C-E10': d => d.v0 * d.fa * d.fb, 'QM-SUMA': d => d.v0 * (d.fa ** d.x + d.fb ** d.y) },
    'vidas-medias': { 'QM-CONSUMIDO': d => d.c0 - d.c0 / 2 ** d.n, 'QM-DIVIDE': d => d.c0 / (2 * d.n), 'QM-UNA-MENOS': d => d.c0 / 2 ** (d.n - 1), 'C-E18': d => d.c0 / d.n, 'QM-CUENTA-INICIO': d => d.c0 / 2 ** (d.n + 1) },
    'tiempo-fraccion': { 'C-E18': d => 2 ** d.n * d.th, 'QM-CUENTA-INICIO': d => (d.n + 1) * d.th, 'QM-UNA-MENOS': d => (d.n - 1) * d.th, 'QM-MITAD': d => 2 ** (d.n - 1) * d.th },
    'k-vida-media': { 'QM-UNA-VIDA': d => d.c0 / 2, 'QM-CONSUMIDO': d => d.c0 - d.c0 / 2 ** d.n, 'QM-DIVIDE': d => d.c0 / (2 * d.n), 'C-E18': d => d.c0 / d.n, 'QM-CUENTA-INICIO': d => d.c0 / 2 ** (d.n + 1) },
    'tiempo-10': (() => { const s = d => 2 ** (Math.abs(d.T2 - d.T1) / 10), mas = d => d.T2 < d.T1; return {
      'QM-T-REVES': d => (mas(d) ? d.t0 / s(d) : d.t0 * s(d)), 'QM-LINEAL': d => (mas(d) ? d.t0 * 2 * Math.abs(d.T2 - d.T1) / 10 : d.t0 / (2 * Math.abs(d.T2 - d.T1) / 10)),
      'QM-SALTO-MAS': d => (mas(d) ? d.t0 * s(d) * 2 : d.t0 / (s(d) * 2)), 'QM-UNA-VEZ': d => (mas(d) ? d.t0 * 2 : d.t0 / 2), CI1: d => d.t0 }; })(),
  };
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), tabla = ERR[p._datos.tipo];
    if (!tabla) continue;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const f = tabla[a.error.id];
      assert.ok(f, `${p._datos.tipo}: el error ${a.error.id} no se recalcula`);
      assert.ok(Math.abs(r3(f(p._datos)) - a.valor) < 1e-9 * Math.max(1, Math.abs(a.valor)), `${s} ${p._datos.tipo} ${a.error.id}: ${r3(f(p._datos))} contra ${a.valor}`);
    }
  }
});
test('el catalizador y el intermediario de cada mecanismo, leídos aparte', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea: 'catalizador-mecanismo', tipo: 'especie-mecanismo' }), r = rolEn(p._datos.e1, p._datos.e2);
    assert.equal(p.alternativas.find(a => a.correcta).texto, r[p._datos.pide]);
    const malas = p.alternativas.filter(a => !a.correcta).map(a => a.texto);
    assert.ok(!malas.includes(r[p._datos.pide]), `${s}: la correcta está repetida`);
  }
});
test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 36);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.entrada);
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.respuesta, JSON.stringify(c.entrada));
  }
});
// Auditoría del 3 dic: una reacción real lleva el orden medido (Chang, Química, cap. 13; Atkins, Physical Chemistry,
// tabla 17B.1). Antes salían «tercer orden respecto del N₂O₅» o «orden 2 respecto del OH⁻», falsos.
test('una sustancia real lleva su orden medido, en «Ahora tú» y en «Así se resuelve»', () => {
  const MP = require('./motor.js');
  const REAL = { 'N₂O₅': 1, 'NO₂': 2, 'HI': 2, 'NO': 2, 'NOBr': 2, 'ICl': 1, 'H₂': 1 };
  for (const banco of ['ahoraTu', 'resuelve']) for (let s = 0; s < 400; s++) {
    for (const tipo of ['factor-orden', 'orden-tabla']) {
      const p = MP.CONSTRUIR[tipo](MP.crear(`real|${tipo}|${s}`), banco), e = plano(p.enunciado);
      const sp = tipo === 'factor-orden' ? (e.match(/respecto del? (?:reactivo )?([^.]+)\./) || [])[1] : (e.match(/solo cambia \[([^\]]+)\]/) || [])[1];
      assert.ok(sp, `${tipo} ${s}: no hallé la especie en «${e}»`);
      if (REAL[sp] !== undefined) assert.equal(p._datos.x, REAL[sp], `${tipo} ${banco} ${s}: «${e}» con orden ${p._datos.x}`);
    }
  }
});
test('en el navegador, el generador baja sus dos motores si no están', () => {
  const leer = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8');
  const caja = { URL, self: null, document: null, location: { href: 'http://localhost/plantillas/cinetica-practica/' } };
  caja.self = caja;
  caja.document = { currentScript: { src: 'http://localhost/plantillas/cinetica-practica/generador.js' }, head: { appendChild: s => vm.runInContext(s.text, ctx) }, createElement: () => ({}) };
  caja.XMLHttpRequest = function () { let url; this.open = (m, u) => { url = u; }; this.send = () => { this.status = 200; this.responseText = /cinetica\/motor\.js$/.test(url) ? fs.readFileSync(path.join(__dirname, '..', 'cinetica', 'motor.js'), 'utf8') : leer('motor.js'); }; };
  const ctx = vm.createContext(caja);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'azar.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'predicciones.js'), 'utf8'), ctx);
  vm.runInContext(leer('generador.js'), ctx);
  const g = caja.Generadores['cinetica-practica'];
  assert.ok(g && g.generar(3).alternativas.length >= 4);
});
// Lector en frío, 3 dic: «Ahora tú» repetía la respuesta de «Así se resuelve» (0,15 mol/L), la Eₐ con catalizador
// coincidía con la energía de los productos y un problema con [X] traía Datos con [A].
test('«Así se resuelve» no comparte respuestas con «Ahora tú» en la vida media; la Eₐ catalizada no repite un nivel; los Datos usan la letra del problema', () => {
  const MP = require('./motor.js');
  const claves = (tipo, banco) => { const c = new Set(); for (let s = 0; s < 400; s++) { const p = MP.CONSTRUIR[tipo](MP.crear(`rep|${tipo}|${s}`), banco); if (p) c.add(String(p.clave)); } return c; };
  for (const tipo of ['vidas-medias', 'k-vida-media']) {
    const a = claves(tipo, 'ahoraTu'), r = claves(tipo, 'resuelve');
    for (const k of r) assert.ok(!a.has(k), `${tipo}: ${k} sale en los dos bancos`);
  }
  for (const banco of ['ahoraTu', 'resuelve']) for (let s = 0; s < 400; s++) {
    const p = MP.CONSTRUIR['ea-catalizada'](MP.crear(`niv|${s}`), banco);
    if (!p) continue;
    const d = p._datos;
    assert.ok(![d.R, d.P, d.C, d.Cc].includes(p.clave), `ea-catalizada ${banco} ${s}: ${p.clave} coincide con un nivel`);
    for (const tipo of ['factor-orden', 'orden-tabla', 'ley-tabla']) {
      const q = MP.CONSTRUIR[tipo](MP.crear(`letra|${tipo}|${s}`), banco), todo = plano(q.enunciado) + ' ' + q.datos.map(plano).join(' ');
      const usadas = new Set([...todo.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]));
      const enun = new Set([...(plano(q.enunciado) + ' ' + plano(q.pregunta)).matchAll(/(?:\[|respecto del? (?:reactivo )?|→ |\+ |^Para |\d )([A-ZÁ-Ú][A-Za-z₀-₉]*)/g)].map(m => m[1]));
      for (const u of usadas) if (!/^\d/.test(u)) assert.ok(enun.has(u) || plano(q.enunciado).includes(u), `${tipo} ${banco} ${s}: [${u}] en los Datos y no en el problema: «${todo}»`);
    }
  }
});
