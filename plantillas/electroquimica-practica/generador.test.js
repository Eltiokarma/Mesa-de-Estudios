// Pruebas de «Electroquímica» (electroquimica-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a
// partir de _datos o del texto del problema, con tablas y cuentas escritas aquí (no se usa ningún motor): los
// potenciales y las masas molares de la tabla de academia, F = 96 500 C/mol, 22,4 L/mol, y el diagrama del zinc con su
// Kps. Cada alternativa incorrecta da otro texto y otro valor, y cada explicación de un error numérico da el valor de su
// alternativa. Los datos: lista de líneas de 22 palabras o menos, sin consejos ni la respuesta. casos.json se calculó
// aparte, en un script que no usa el generador ni los motores (scratchpad quimica/verif/casos.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Tabla propia (CRC, redondeada como en las academias): potencial de reducción, electrones y masa molar.
const T = { Li: [-3.04, 1, 7, 'Li⁺'], K: [-2.93, 1, 39, 'K⁺'], Ca: [-2.87, 2, 40, 'Ca²⁺'], Na: [-2.71, 1, 23, 'Na⁺'], Mg: [-2.37, 2, 24, 'Mg²⁺'], Al: [-1.66, 3, 27, 'Al³⁺'], Zn: [-0.76, 2, 65, 'Zn²⁺'],
  Fe: [-0.44, 2, 56, 'Fe²⁺'], Ni: [-0.25, 2, 58.7, 'Ni²⁺'], Sn: [-0.14, 2, 119, 'Sn²⁺'], Pb: [-0.13, 2, 207, 'Pb²⁺'], Cu: [0.34, 2, 63.5, 'Cu²⁺'], Ag: [0.8, 1, 108, 'Ag⁺'] };
const NOM = { Mg: 'magnesio', Al: 'aluminio', Zn: 'zinc', Fe: 'hierro', Ni: 'níquel', Sn: 'estaño', Pb: 'plomo', Cu: 'cobre', Ag: 'plata', K: 'potasio', Ca: 'calcio', Na: 'sodio', Li: 'litio' };
const FAR = 96500, VMOL = 22.4, AGUA = -0.83;
const r2 = x => Math.round(x * 100) / 100 + 0, r3 = x => Math.round(x * 1000 + 1e-9) / 1000, rmin = x => Math.round(x * 100 + 1e-9) / 100;
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const f2 = x => Math.abs(x).toFixed(2).replace('.', ',');
const fV = x => `${x > 1e-9 ? '+' : x < -1e-9 ? '−' : ''}${f2(x)} V`, fFem = x => `${x < -1e-9 ? '−' : ''}${f2(x)} V`;
const art = id => (id === 'Ag' ? 'la plata' : `el ${NOM[id]}`), del = id => (id === 'Ag' ? 'de la plata' : `del ${NOM[id]}`), al = id => (id === 'Ag' ? 'a la plata' : `al ${NOM[id]}`);
const Art = id => art(id).replace(/^./, c => c.toUpperCase());
const anodoDe = (x, y) => (T[x][0] < T[y][0] ? x : y), catodoDe = (x, y) => (T[x][0] < T[y][0] ? y : x);
const nota = (a, c) => `${a} │ ${T[a][3]} ║ ${T[c][3]} │ ${c}`;
// El diagrama del zinc: horizontal a −0,76 V hasta el pH que da el Kps; de ahí, vertical hacia arriba e inclinada hacia abajo.
const PH0 = 14 + Math.log10(3e-17) / 2, lineaZn = p => (p <= PH0 ? -0.76 : -0.76 - 0.0592 * (p - PH0));
const zonaZn = (p, e) => (e < lineaZn(p) ? 'metal' : p < PH0 ? 'ion' : 'hidroxido');
const QUE = { ion: 'se disuelve como Zn²⁺', hidroxido: 'se cubre de Zn(OH)₂ sólido', metal: 'queda como zinc metálico' };
// Verdad de una afirmación, leída de su texto.
function verdadPila(t, an, ca) {
  let m;
  if ((m = t.match(/^(.+) es el (ánodo|cátodo)\.$/))) return (m[1] === Art(an)) === (m[2] === 'ánodo');
  if ((m = t.match(/^Los electrones van hacia (.+)\.$/))) return m[1] === art(ca);
  if ((m = t.match(/^(.+) es el polo (negativo|positivo)\.$/))) return (m[1] === Art(an)) === (m[2] === 'negativo');
  if ((m = t.match(/^El electrodo de (.+) pierde masa\.$/))) return m[1] === NOM[an];
  if ((m = t.match(/^Los aniones van al vaso (.+)\.$/))) return m[1] === del(an);
  throw new Error(`afirmación sin leer: ${t}`);
}
function verdadElectro(t, d) {
  let m;
  if ((m = t.match(/^El (cátodo|ánodo) es el polo (negativo|positivo)\.$/))) return (m[1] === 'cátodo') === (m[2] === 'negativo');
  if ((m = t.match(/^Los iones (\S+) van hacia el (cátodo|ánodo)\.$/))) return (m[1] === T[d.cat][3]) === (m[2] === 'cátodo');
  if ((m = t.match(/^En el (cátodo|ánodo) se obtiene (.+)\.$/))) return (m[2] === NOM[d.cat]) === (m[1] === 'cátodo');
  if ((m = t.match(/^En el (cátodo|ánodo) ocurre la (reducción|oxidación)\.$/))) return (m[1] === 'cátodo') === (m[2] === 'reducción');
  throw new Error(`afirmación sin leer: ${t}`);
}
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'partes-pila': {
      const an = anodoDe(d.x, d.y), ca = catodoDe(d.x, d.y);
      return { anodo: `El de ${NOM[an]}, polo negativo`, catodo: `El de ${NOM[ca]}, polo positivo`, electrones: `Por el alambre, ${del(an)} ${al(ca)}`, aniones: `Hacia el vaso ${del(an)}, el ánodo`, masa: `El de ${NOM[an]}: sus átomos pasan a la disolución` }[d.sub];
    }
    case 'notacion-celda': {
      // De la reacción escrita: el metal sin carga de la izquierda es el que se oxida.
      const m = plano(p.enunciado).match(/reacción: (?:\d )?([A-Z][a-z]?) \+ (?:\d )?([A-Z][a-z]?)[²³⁺]+ →/);
      return nota(m[1], m[2]);
    }
    case 'afirmaciones-pila': return d.textos.map(t => (verdadPila(t, anodoDe(d.x, d.y), catodoDe(d.x, d.y)) ? 'V' : 'F')).join('');
    case 'fem-pila': return r2(Math.abs(T[d.x][0] - T[d.y][0]));
    case 'potencial-faltante': return d.falta === 'catodo' ? r2(d.E + T[d.conocido][0]) : r2(T[d.conocido][0] - d.E);
    case 'fem-notacion': { const an = anodoDe(d.x, d.y), ca = catodoDe(d.x, d.y); return `${nota(an, ca)}; ${fFem(r2(T[ca][0] - T[an][0]))}`; }
    case 'ocurre-sola': { const e = r2(T[d.ion][0] - T[d.metal][0]); return `${e > 0 ? 'Sí' : 'No'}: E° = ${fV(e)}`; }
    case 'recipiente': {
      // De los cuatro metales que se ofrecen, el único que cumple.
      const ofrecidos = [d.correcta, ...d.malas], sirve = ofrecidos.filter(m => (d.sub === 'guarda' ? T[m][0] > T[d.ion][0] : T[m][0] < T[d.ion][0]));
      assert.equal(sirve.length, 1, 'una sola respuesta');
      return d.sub === 'guarda' ? `De ${NOM[sirve[0]]}` : Art(sirve[0]);
    }
    case 'mejor-agente': {
      const o = d.trio.slice().sort((a, b) => T[a][0] - T[b][0]), e = r2(T[o[2]][0] - T[o[0]][0]);
      return `${d.sub === 'reductor' ? o[0] : T[o[2]][3]}; ${fV(e)}`;
    }
    case 'producto-fundido': return d.sub === 'catodo' ? `${d.cat}, en el polo negativo` : `${d.hal}, en el polo positivo`;
    case 'producto-acuosa': return `${T[d.cat][0] < AGUA ? 'H₂' : d.cat} en el cátodo y ${d.oxida || 'O₂'} en el ánodo`;
    case 'afirmaciones-electrolisis': return d.textos.map(t => (verdadElectro(t, d) ? 'V' : 'F')).join('');
    case 'masa-faraday': return r3(d.I * d.s / FAR / T[d.metal][1] * T[d.metal][2]);
    case 'tiempo-faraday': return rmin(d.m / T[d.metal][2] * T[d.metal][1] * FAR / d.I / 60);
    case 'celdas-serie': return r3(d.m1 / T[d.a][2] * T[d.a][1] / T[d.b][1] * T[d.b][2]);
    case 'gases-agua': { const ne = d.I * d.s / FAR; return r3(d.sub === 'O₂' ? ne / 4 * VMOL : d.sub === 'H₂' ? ne / 2 * VMOL : (ne / 2 + ne / 4) * VMOL); }
    case 'zona-estable': {
      const fE = x => `${x < -1e-9 ? '−' : x > 1e-9 ? '+' : ''}${f2(x)} V`, pts = [d.punto, ...d.malos.filter(Boolean)], bien = pts.filter(([a, b]) => zonaZn(a, b) === d.pide);
      assert.equal(bien.length, 1, 'un solo punto cae en la zona pedida');
      return `pH ${String(bien[0][0]).replace('.', ',')} y ${fE(bien[0][1])}`;
    }
    case 'linea-tipo': {
      const [izq] = d.ec.split(' → '), todo = d.ec, e = /e⁻/.test(todo), h = /H⁺|OH⁻/.test(todo);
      assert.ok(izq.length > 0);
      return e && h ? 'Inclinada: depende del pH y del potencial' : e ? 'Horizontal: depende solo del potencial' : 'Vertical: depende solo del pH';
    }
    case 'ph-desde-h': return `pH ${d.n}; ${QUE[zonaZn(d.n, d.E)]}`;
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
const igual = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)) : a === b);
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual });
probarFugas(gen, { semillas: 1500 });

test('por idea: 400 semillas con la respuesta recalculada y todos sus tipos', () => {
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
test('datos: lista de líneas cortas, sin consejos y sin la respuesta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length, `${s}: sin datos`);
    for (const l of p.datos) {
      const t = plano(l);
      assert.equal(typeof l, 'string');
      assert.ok(t.split(/\s+/).filter(Boolean).length <= 22, `${s}: línea larga «${t}»`);
      assert.doesNotMatch(t, /^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/, t);
      assert.ok(!t.includes(c), `${s}: la línea «${t}» trae la respuesta ${c}`);
    }
  }
});
test('sin texto crudo: ni «_», ni «^», ni NaN, ni «1 moles»', () => {
  for (let s = 0; s < 800; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos.map(plano), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|Infinity|\+ −|\b1 (moles|electrones|minutos)\b|\*\*/, `${s}: ${todo}`);
  }
});
test('cada explicación de un error numérico da el valor exacto de su alternativa', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta && typeof x.valor === 'number')) {
      assert.ok(a.error.explicacion.includes(a.texto), `${s} ${p._datos.tipo}: «${a.error.explicacion}» no dice ${a.texto}`);
    }
  }
});
test('los errores numéricos valen lo que dice su código (recalculados aquí) y ninguno queda a menos del 2 % de la correcta', () => {
  const E = id => T[id][0];
  const fem = d => { const a = anodoDe(d.x, d.y), c = catodoDe(d.x, d.y), ne = (T[a][1] * T[c][1]) / (T[a][1] === T[c][1] ? T[a][1] : 1), ka = ne / T[a][1], kc = ne / T[c][1]; return { a, c, ka: T[a][1] === T[c][1] ? 1 : ka, kc: T[a][1] === T[c][1] ? 1 : kc }; };
  const ERR = {
    'fem-pila': { 'fem-suma': d => E(d.x) + E(d.y), EC8: d => -Math.abs(E(d.x) - E(d.y)), 'EQ-09': d => { const q = fem(d); return E(q.c) * q.kc - E(q.a) * q.ka; }, 'QM-FEM-UNO': d => Math.max(E(d.x), E(d.y)), 'QM-E-DOBLE': d => 2 * Math.abs(E(d.x) - E(d.y)) },
    'potencial-faltante': { 'QM-DESPEJE-SIGNO': d => d.E - d.Ea, EC8: d => (d.falta === 'catodo' ? d.Ea - d.E : d.E - d.Ec), 'QM-FEM-COMO-E': d => (d.falta === 'catodo' ? d.E : -d.E), 'QM-SIGNO': d => (d.falta === 'catodo' ? -d.Ec : -d.Ea), 'fem-suma': d => d.Ec + d.E },
    'masa-faraday': { 'F-SIN-Z': d => d.I * d.s / FAR * d.M, 'F-Z-DE-MAS': d => d.I * d.s / FAR * d.M / 2, 'F-Z-MULT': d => d.I * d.s / FAR * d.z * d.M, 'F-DOBLE': d => d.I * d.s / FAR * d.M * 2, 'F-MOLES': d => d.I * d.s / FAR / d.z, 'F-MOL-E': d => d.I * d.s / FAR },
    'tiempo-faraday': { 'F-SIN-Z': d => d.m / d.M * FAR / d.I / 60, 'F-Z-DE-MAS': d => d.m / d.M * FAR / d.I / 120, 'F-Z-DOS-VECES': d => d.m / d.M * d.z * d.z * FAR / d.I / 60, 'F-DOBLE': d => d.m / d.M * 2 * FAR / d.I / 60, 'U6-s-como-min': d => d.m / d.M * d.z * FAR / d.I },
    'celdas-serie': { 'EQ-12': d => d.m1, 'F-SERIE-SIN-Z': d => d.m1 / d.Ma * d.Mb, 'F-SERIE-Z-REVES': d => d.m1 / d.Ma * d.zb / d.za * d.Mb, 'F-SERIE-M-REVES': d => d.m1 * d.Ma / d.Mb * d.za / d.zb, 'F-SERIE-SIN-M': d => d.m1 * d.za / d.zb,
      'F-SERIE-MITAD': d => d.m1 / d.Ma * d.Mb / 2, 'F-SERIE-Z-DOBLE': d => d.m1 / d.Ma * d.Mb * (d.za / d.zb) ** 2 },
    'gases-agua': { 'F-GASES-IGUALES': d => (d.sub === 'total' ? 2 : 1) * d.I * d.s / FAR / 2 * VMOL, 'F-SIN-Z': d => (d.sub === 'total' ? 2 : 1) * d.I * d.s / FAR * VMOL, 'F-DIATOMICO': d => d.I * d.s / FAR / 8 * VMOL,
      'F-VM-MASA': d => (d.sub === 'O₂' ? d.I * d.s / FAR / 4 * 32 : d.I * d.s / FAR / 2 * 2), 'F-GASES-CRUZADOS': d => d.I * d.s / FAR / 4 * VMOL, 'F-GASES-SUMA': d => d.I * d.s / FAR * 0.75 * VMOL,
      'F-SOLO-UN-GAS': d => d.I * d.s / FAR / 2 * VMOL, 'F-SOLO-O2': d => d.I * d.s / FAR / 4 * VMOL },
  };
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), tabla = ERR[p._datos.tipo];
    if (!tabla) continue;
    const c = p.respuesta.valor;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const f = tabla[a.error.id];
      assert.ok(f, `${p._datos.tipo}: el error ${a.error.id} no se recalcula`);
      const esp = f(p._datos), tol = p._datos.tipo === 'tiempo-faraday' ? 0.006 : 0.0006;
      assert.ok(Math.abs(esp - a.valor) < tol, `${s} ${p._datos.tipo} ${a.error.id}: ${esp} contra ${a.valor}`);
      assert.ok(Math.abs(a.valor - c) > 0.02 * Math.abs(c), `${s} ${p._datos.tipo} ${a.error.id}: a menos del 2 % de la correcta`);
    }
  }
});
test('una sola respuesta: ninguna alternativa incorrecta cumple lo pedido (recipiente, zona estable, pH)', () => {
  for (let s = 0; s < 400; s++) {
    for (const [idea, tipo] of [['espontaneidad', 'recipiente'], ['pourbaix', 'zona-estable']]) {
      const p = gen.generar(s, { idea, tipo }), d = p._datos;
      if (tipo === 'recipiente') for (const m of d.malas) assert.ok(d.sub === 'guarda' ? T[m][0] < T[d.ion][0] : T[m][0] > T[d.ion][0], `${s}: ${m} también sirve`);
      else for (const m of d.malos.filter(Boolean)) assert.notEqual(zonaZn(m[0], m[1]), d.pide, `${s}: otro punto en la misma zona`);
    }
  }
});
test('los productos de cada electrólisis, por las reglas escritas aquí', () => {
  const MP = require('./motor.js');
  for (const banco of ['ahoraTu', 'resuelve']) {
    for (const S of MP.ACUOSAS[banco]) {
      const P = MP.productosAcuosa(S);
      assert.equal(P.cat, T[S.cat][0] < AGUA ? 'H₂' : S.cat, S.sal);
      assert.equal(P.an, /Cl|Br/.test(S.an) ? S.an.replace('⁻', '₂') : 'O₂', S.sal);
    }
    for (const S of MP.FUNDIDOS[banco]) { assert.ok(T[S.cat], S.sal); assert.equal(S.hal, S.an.replace('⁻', '₂'), S.sal); assert.ok(S.sal.startsWith(S.cat), S.sal); }
  }
});
test('el diagrama del zinc: la frontera sale del Kps y los puntos de los ejercicios quedan lejos de las líneas', () => {
  const MP = require('./motor.js');
  assert.ok(Math.abs(MP.PB.pH0 - PH0) < 1e-9 && Math.abs(PH0 - 5.74) < 0.01);
  assert.ok(Math.abs(MP.PB.linea(14) - (-0.76 - 0.0592 * (14 - PH0))) < 1e-9);
  for (const [p, e] of MP.PUNTOS) { assert.equal(MP.zona(p, e), zonaZn(p, e)); assert.ok(Math.abs(p - PH0) > 0.7 && Math.abs(e - lineaZn(p)) > 0.12); }
  const svg = MP.mapaSVG([3, -0.2]);
  assert.match(svg, /^<svg viewBox="0 0 320 218"/); assert.ok(!/NaN|undefined/.test(svg)); assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg));
  for (const [, t] of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 13);
});
test('«Así se resuelve» no repite un caso de «Ahora tú» (otras listas en cada tipo)', () => {
  const MP = require('./motor.js');
  for (const tipo of Object.keys(MP.CONSTRUIR)) {
    const enun = banco => { const c = new Set(); for (let s = 0; s < 300; s++) { const o = MP.construir(tipo, MP.crear(`rep|${tipo}|${banco}|${s}`), banco); c.add(plano(o.enunciado) + plano(o.pregunta) + ' → ' + o.correcta); } return c; };
    const a = enun('ahoraTu'), r = enun('resuelve');
    for (const k of r) assert.ok(!a.has(k), `${tipo}: «${k}» sale en los dos bancos`);
    assert.ok(r.size >= 2, `${tipo}: «Así se resuelve» tiene ${r.size} casos`);
  }
});
test('ningún caso repite la pila del juego ni el de una Predice de la teoría', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), d = p._datos, par2 = [d.x, d.y].sort().join('-');
    if (d.idea === 'pila-galvanica') assert.notEqual(par2, 'Cu-Zn', `${s}: la pila del juego de la idea 1`);
    if (d.tipo === 'fem-pila' || d.tipo === 'fem-notacion') assert.ok(par2 !== 'Ag-Zn' && par2 !== 'Cu-Fe', `${s}: la pila de la Predice o de la misión de la idea 2`);
    if (d.tipo === 'celdas-serie') assert.ok(!(d.a === 'Cu' && d.b === 'Ag' && Math.abs(d.m1 - 3.175) < 1e-9), `${s}: las celdas de la Predice de la idea 5`);
    if (d.tipo === 'masa-faraday' && d.metal === 'Cu') assert.ok(Math.abs(p.respuesta.valor - 6.35) > 1e-9, `${s}: la masa de la misión de la idea 5`);
  }
});
test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 38);
  const tipos = new Set();
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.entrada);
    assert.equal(p._datos.tipo, c.entrada.tipo);
    tipos.add(c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.respuesta, JSON.stringify(c.entrada) + ' ' + c.semilla);
  }
  assert.equal(tipos.size, gen.TIPOS.length, 'todos los tipos tienen casos');
});
test('en el navegador, el generador baja sus dos motores si no están', () => {
  const leer = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8');
  const caja = { URL, self: null, document: null, location: { href: 'http://localhost/plantillas/electroquimica-practica/' } };
  caja.self = caja;
  caja.document = { currentScript: { src: 'http://localhost/plantillas/electroquimica-practica/generador.js' }, head: { appendChild: s => vm.runInContext(s.text, ctx) }, createElement: () => ({}) };
  caja.XMLHttpRequest = function () { let url; this.open = (m, u) => { url = u; }; this.send = () => { this.status = 200; this.responseText = /celda-galvanica\/motor\.js$/.test(url) ? fs.readFileSync(path.join(__dirname, '..', 'celda-galvanica', 'motor.js'), 'utf8') : leer('motor.js'); }; };
  const ctx = vm.createContext(caja);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'azar.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', '..', 'nucleo', 'predicciones.js'), 'utf8'), ctx);
  vm.runInContext(leer('generador.js'), ctx);
  const g = caja.Generadores['electroquimica-practica'];
  assert.ok(g && g.generar(3).alternativas.length >= 4);
});
