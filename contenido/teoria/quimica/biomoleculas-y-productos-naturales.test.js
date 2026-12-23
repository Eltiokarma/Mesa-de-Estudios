// Prueba propia de «Biomoléculas y productos naturales». La unidad se comprueba como si ya llevara `calidad: 2`. Las masas
// se recalculan aquí desde las fórmulas y armando la molécula unión por unión, sin usar el motor de la práctica.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../../nucleo/teoria.js');
const U = require('./biomoleculas-y-productos-naturales.js');
const CAT = require('../../../catalogo/cursos/quimica.json');
for (const r of U.requiere) require('../../..' + r);

const plano = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x.v ? x.t : x.negrita ? plano(x.negrita) : x.llave ? plano(x.llave) : x.linea ? plano(x.linea) : x.sub ? plano(x.sub) : Object.values(x).map(plano).join(' '));
const idea = id => U.ideas.find(i => i.id === id), res = (id, k) => plano(idea(id).ejemplos[k - 1].respuesta);
const AZ = 'unir-azucares', GR = 'grasas-trigliceridos', PE = 'peptidos-plegado', VI = 'vitaminas-solubilidad', NA = 'productos-naturales';
// Composición [C, H, O, N] leída de la fórmula; unir dos moléculas quita H₂O.
const comp = f => 'CHON'.split('').map(e => { const m = f.match(new RegExp(`${e}([₀-₉]*)`)); return m ? Number([...m[1]].map(d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).join('') || 1) : 0; });
const masa = c => 12 * c[0] + c[1] + 16 * c[2] + 14 * c[3];
const unir = (a, b) => a.map((x, i) => x + b[i] - [0, 2, 1, 0][i]);
const cadena = fs => fs.map(comp).reduce(unir);
const veces = (f, n) => Array(n).fill(f);
const GLC = 'C₆H₁₂O₆', XIL = 'C₅H₁₀O₅', GLI = 'C₃H₈O₃', PAL = 'C₁₆H₃₂O₂', EST = 'C₁₈H₃₆O₂', OLE = 'C₁₈H₃₄O₂', LAU = 'C₁₂H₂₄O₂';
const GLY = 'C₂H₅NO₂', ALA = 'C₃H₇NO₂', SER = 'C₃H₇NO₃', VAL = 'C₅H₁₁NO₂';
const trae = (id, k, n) => assert.match(res(id, k).replace(/\s/g, ''), new RegExp(`(^|\\D)${n}(\\D|$)`), `${id} ${k}: ${res(id, k)} no trae ${n}`);

test('pasa el validador con calidad 2 y cubre los temas del catálogo', () => {
  const temas = CAT.unidades.find(u => u.id === U.unidad).temas;
  assert.deepEqual(T.problemas(Object.assign({}, U, { calidad: 2 }), { temas, semillas: 120 }), []);
  assert.equal(U.calidad, 2, 'calidad 2 tras la auditoría y el lector en frío (23 dic)');
});
test('conserva los ids de ideas, controles, opciones de Predice y mesas', () => {
  const ops = { [AZ]: 'c,igual,baja,doble', [GR]: 'c,una,cuatro,cero', [PE]: 'c,rompe,agua', [VI]: 'c,igual,mas', [NA]: 'c,eteno,natural' };
  const con = { [AZ]: 'n,t', [GR]: 'k,t', [PE]: 'n,t', [VI]: 'k,t', [NA]: 'k,g' };
  assert.deepEqual(U.ideas.map(i => i.id), [AZ, GR, PE, VI, NA]);
  for (const i of U.ideas) {
    for (const o of ops[i.id].split(',')) assert.ok(i.predice.opciones.some(x => x.id === o), `${i.id} ${o}`);
    assert.equal(i.juega.controles.map(c => c.id).join(), con[i.id]);
  }
  assert.deepEqual(U.laboratorio.map(m => m.id), ['alimento-3d', 'polimero', 'grasa-mixta', 'dobles-y-color']);
  assert.deepEqual(Object.keys(U.laboratorioIdeas), U.laboratorio.map(m => m.id));
});
test('cada idea: 15 ejemplos, pregunta, misión, datos y «En el mundo» con fuente sin dirección', () => {
  for (const i of U.ideas) {
    assert.deepEqual([1, 2, 3].map(n => i.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5], i.id);
    assert.ok(i.pregunta && i.juega.mision && i.predice.datos.length && i.mundo.figura, i.id);
    assert.doesNotMatch(i.mundo.fuente, /https?:|\.(com|org|gov|uk|pe)\b/, i.id);
  }
});
test('misiones: no se cumplen al abrir y se alcanzan con los controles', () => {
  for (const i of U.ideas) {
    const cs = i.juega.controles, ini = Object.fromEntries(cs.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio]));
    assert.ok(!i.juega.mision.logrado(ini), i.id);
    const vals = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
    assert.ok(cs.reduce((l, c) => l.flatMap(v => vals(c).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]).some(v => i.juega.mision.logrado(v)), i.id);
  }
});
test('azúcares: Predice y ejemplos, recalculados átomo por átomo', () => {
  // Predice: seis xilosas partidas en dos trozos de tres. Los trozos juntos pesan un agua más que la cadena.
  const seis = masa(cadena(veces(XIL, 6))), tres = masa(cadena(veces(XIL, 3)));
  assert.equal(2 * tres - seis, 18); assert.match(plano(idea(AZ).predice.opciones.find(o => o.correcta).texto), /^Sube 18 u/);
  assert.ok(idea(AZ).predice.revelar.datos.textos.some(x => x.t === `${seis} + 18 = ${2 * tres} u`));
  trae(AZ, 3, masa(comp(GLC))); trae(AZ, 6, masa(cadena(veces(GLC, 3)))); trae(AZ, 7, 2 * masa(comp(GLC)));
  trae(AZ, 8, masa(cadena(veces(XIL, 4)))); trae(AZ, 9, masa(cadena(veces(GLC, 3))));
  trae(AZ, 10, 11 * masa(comp(GLC)) - masa(cadena(veces(GLC, 11))));
  assert.equal(masa(cadena(veces(GLC, 7))), 1152); trae(AZ, 11, 7);
  const tri = cadena(veces(GLC, 3)); assert.equal(res(AZ, 12), 'A, C₁₈H₃₂O₁₆'); assert.deepEqual(comp('C₁₈H₃₂O₁₆'), tri);
  assert.equal(masa(cadena(veces(GLC, 8))), 1314); assert.ok(res(AZ, 13).endsWith('VFV'));
  trae(AZ, 14, 2 * masa(cadena(veces(GLC, 5)))); trae(AZ, 15, masa(cadena(veces(GLC, 6))) - 18);
  assert.equal(((180 * 100 - 99 * 18) / 100 - 162).toFixed(2), '0.18', 'la masa promedio se acerca a 162 u');
});
test('grasas: cada masa, recalculada desde las fórmulas', () => {
  trae(GR, 1, masa(comp(GLI))); trae(GR, 6, masa(cadena([GLI, PAL, PAL, PAL]))); trae(GR, 7, masa(cadena([GLI, PAL, EST, OLE])));
  trae(GR, 8, masa(cadena([GLI, LAU, LAU]))); assert.equal(masa(cadena([GLI, EST, EST, EST])), 890);
  trae(GR, 9, masa(comp(GLI)) + 3 * masa(comp(EST))); assert.equal(masa(cadena([GLI, PAL, PAL, OLE])), 832); trae(GR, 10, masa(comp(OLE)));
  assert.equal(masa(cadena([GLI, ...veces('C₁₄H₂₈O₂', 3)])), 722); trae(GR, 11, masa(comp('C₁₄H₂₈O₂')));
  assert.deepEqual(comp(res(GR, 14).slice(3)), cadena([GLI, PAL, PAL, PAL]));
  assert.equal(masa(cadena([GLI, EST, EST, OLE])), 888); assert.ok(res(GR, 15).includes('Palmítico, esteárico y oleico'));
});
test('grasas: la cadena escrita en el dibujo más COOH da la fórmula del ácido', () => {
  const D = idea(GR).juega.dibujo;
  for (const [k, f] of [['palmitico', PAL], ['estearico', EST], ['oleico', OLE]]) {
    const cad = D({ k, t: 8 }).datos.atomos.find(a => a.id === 'k0').t, c = comp(cad);
    assert.deepEqual([c[0] + 1, c[1] + 1], comp(f).slice(0, 2), k);
  }
  const lin = idea('grasas-trigliceridos').mundo.figura.datos;
  assert.equal(lin.atomos.find(a => a.id === 'k0').t, 'C₁₇H₂₉');   // linolénico C₁₈H₃₀O₂, tres dobles
  assert.ok(lin.textos.some(t => /3 dobles cis/.test(t.t)));
});
test('péptidos: masas y enlaces recalculados', () => {
  trae(PE, 6, masa(cadena([GLY, ALA]))); trae(PE, 7, masa(cadena([GLY, ALA, SER]))); assert.equal(masa(cadena([VAL, ALA])), 188);
  trae(PE, 9, masa(comp(VAL)) + masa(comp(ALA))); assert.equal(masa(cadena([GLY, VAL, ALA])), 245); assert.match(res(PE, 11), /Valina, 117/);
  trae(PE, 14, masa(cadena(veces(GLY, 10)))); trae(PE, 8, 21 - 1 + 30 - 1); trae(PE, 15, 2 * 140 + 2 * 145);
});
test('vitaminas: fórmulas de C y OH, y energía por gramo', () => {
  trae(VI, 3, 370); trae(VI, 4, 204); trae(VI, 7, 20 * 17 + 5 * 17 + 2 * 37); trae(VI, 10, (710 - 340) / 37); trae(VI, 12, 510 + 170 + 296); trae(VI, 14, 200);
  // Al reposar, las liposolubles quedan todas en el aceite y las hidrosolubles, en el agua.
  for (const [k, w] of [['A', 0], ['D', 0], ['C', 8], ['B12', 8]]) assert.ok(plano(idea(VI).juega.lectura({ k, t: 8 })).endsWith(`${w} en agua`), k);
});
test('productos naturales: la serie más larga de dobles, contada en la fórmula', () => {
  // Serie: grupos de «=» separados por un solo «–» entre dos CH.
  const serie = s => Math.max(...s.split('–CH₂–').map(p => (p.match(/=/g) || []).length));
  const e = idea(NA).ejemplos[10], m = Math.max(...e.alternativas.map(serie));
  assert.deepEqual(e.alternativas.filter(a => serie(a) === m), [res(NA, 11).slice(3)]);
  assert.equal(serie('CH₂=CH–CH₂–CH=CH₂'), 1);
  assert.deepEqual(idea(NA).ejemplos[13].alternativas.filter(a => parseInt(a, 10) < 400), [res(NA, 14).slice(3)]);
});
test('nivel 3: cinco alternativas distintas, letras C, A, E, B, D y cada incorrecta explicada', () => {
  for (const i of U.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.equal(n3.map(e => plano(e.respuesta)[0]).join(''), 'CAEBD', i.id);
    for (const e of n3) {
      const l = plano(e.respuesta)[0], x = plano(e.solucion[e.solucion.length - 1].texto);
      assert.equal(new Set(e.alternativas).size, 5); assert.equal(`${l}, ${e.alternativas['ABCDE'.indexOf(l)]}`, plano(e.respuesta));
      for (const o of 'ABCDE'.replace(l, '')) assert.match(x, new RegExp(`[Ll]a ${o} `), `${i.id}: ${x}`);
    }
  }
});
test('Lee y Juega no adelantan la Predice; el dibujo de antes no trae la respuesta', () => {
  const lee = id => plano([idea(id).lee.tarjetas.map(t => [t.titulo, ' ', t.texto, ' ']), idea(id).juega.consigna]);
  assert.doesNotMatch(lee(AZ), /sale un agua|suelta|entra|cort|hidroli/); assert.doesNotMatch(lee(GR), /suelta|sale un agua|entra|cort|hidroli/);
  assert.doesNotMatch(lee(PE), /desnaturaliz|calor/i); assert.doesNotMatch(lee(NA), /β-caroteno|eteno/);
  const t = d => plano(d.datos.textos.map(x => x.t));
  assert.doesNotMatch(t(idea(AZ).predice.dibujo), /H₂O|828/); assert.match(t(idea(AZ).predice.revelar), /828/);
  assert.doesNotMatch(t(idea(GR).predice.dibujo), /H₂O/); assert.match(t(idea(GR).predice.revelar), /entraron 3 H₂O/);
  // Ni el juego ni las mesas del laboratorio cortan nada: en sus lecturas solo se forman uniones.
  for (const m of U.laboratorio) assert.doesNotMatch(plano([m.consigna, (m.invitaciones || []).map(r => [r.texto, r.bien, r.pista || ''])]), /hidroli|entra un agua|entran .* aguas/i, m.id);
  assert.match(idea(VI).predice.dibujo.datos.alt, /4 de 8/); assert.match(idea(VI).predice.revelar.datos.alt, /8 de 8 moléculas están en la capa de aceite/);
});
test('«Ahora tú» y «Así se resuelve»: una correcta, sin texto crudo y sin repetir enunciado, en 400 semillas', () => {
  for (const i of U.ideas) {
    const at = new Set(), rs = new Set();
    for (let s = 0; s < 400; s++) {
      const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
      assert.equal(a.opciones.filter(o => o.correcta).length, 1); assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length); assert.ok(a.opciones.length >= 4);
      assert.doesNotMatch(plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]), /[_^]|NaN|undefined|null|object/);
      at.add(plano([a.pregunta, i.id === NA ? a.opciones.map(o => o.texto) : ''])); rs.add(plano(r.enunciado));
    }
    assert.ok(at.size >= 12, `${i.id}: ${at.size}`); for (const x of rs) assert.ok(!at.has(x), x);
  }
});
test('dibujos de moléculas: cada enlace une átomos que existen y la figura cabe en 262 px', () => {
  for (const i of U.ideas) for (const f of [...i.ejemplos.map(e => e.figura), i.mundo.figura].filter(f => f && f.datos.atomos && f.datos.enlaces)) {
    const A = f.datos.atomos;
    for (const e of f.datos.enlaces) assert.ok(A.some(a => a.id === e.a) && A.some(a => a.id === e.b), i.id);
    const xs = A.map(a => a.x * f.datos.escala); assert.ok(Math.max(...xs) - Math.min(...xs) <= 262, `${i.id}: ${A.map(a => a.t)}`);
  }
});
test('solo química: ni salud ni dosis', () => {
  const todo = []; const walk = o => { if (typeof o === 'string') todo.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); }; walk(U);
  for (const s of todo) assert.doesNotMatch(s, /saludable|nutritiv|medicin|remedio|dosis|enferm|orina|tóxic|deberías comer|recomend|escorbuto|malaria/i, s);
});
// Segunda auditoría (23 dic): el título se ve en la misma pantalla que la Predice y no puede contestarla.
test('los títulos de las ideas no contestan su Predice', () => {
  assert.doesNotMatch(idea(AZ).titulo + idea(AZ).pregunta, /suelta|agua/i);
  assert.doesNotMatch(idea(PE).titulo, /cortar|desplegar|romp/i);
});
// Segunda auditoría (23 dic): valencias en el juego de la grasa. Antes de unirse, cada pieza está entera.
test('grasas, juego: antes de unirse hay OH y HOOC; unidas, O–C(=O) y un agua por éster', () => {
  const D = idea(GR).juega.dibujo, rot = d => d.datos.atomos.map(a => a.t), cuenta = (l, x) => l.filter(y => y === x).length;
  const antes = rot(D({ k: 'palmitico', t: 0 })), despues = D({ k: 'palmitico', t: 6 });
  assert.equal(cuenta(antes, 'OH'), 3); assert.equal(cuenta(antes, 'HOOC'), 3); assert.equal(cuenta(antes, 'O'), 0);
  assert.equal(cuenta(rot(despues), 'OH') + cuenta(rot(despues), 'HOOC'), 0); assert.equal(cuenta(rot(despues), 'O'), 6);
  assert.equal(despues.datos.enlaces.filter(e => e.color === 'd').length, 3); assert.equal(despues.datos.textos.filter(x => x.t === '+ H₂O').length, 3);
  // A medias: las unidas ya son éster y la que falta sigue entera.
  const medio = D({ k: 'oleico', t: 3.5 }), r = rot(medio), verdes = medio.datos.enlaces.filter(e => e.color === 'd').length;
  assert.equal(cuenta(r, 'OH'), 3 - verdes); assert.equal(cuenta(r, 'HOOC'), 3 - verdes);
});
// Segunda auditoría (23 dic): la quinina es 6-metoxiquinolina con la cadena en el carbono 4. Cada átomo del anillo doble
// cumple su valencia (C, 4; N, 3) y los dos sustituyentes salen de los carbonos 4 y 6.
test('quinina de «En el mundo»: valencias y posiciones de los sustituyentes', () => {
  const d = idea(NA).mundo.figura.datos, grado = {}, vec = {};
  for (const e of d.enlaces) for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) { grado[x] = (grado[x] || 0) + e.orden; (vec[x] = vec[x] || []).push(y); }
  for (const a of d.atomos.filter(x => x.t !== '…')) assert.equal(grado[a.id] + (a.t === 'CH' ? 1 : 0), a.t === 'N' ? 3 : 4, a.id);
  const N = d.atomos.find(a => a.t === 'N').id, sust = d.atomos.filter(a => a.t === '…').map(a => vec[a.id][0]);
  // Distancia en enlaces desde el N, por el anillo: el carbono 4 queda a 3 y el carbono 6, a 4 (N1–C8a–C4a–C5–C6).
  const dist = desde => { const q = [[desde, 0]], v = { [desde]: 0 }; while (q.length) { const [x, k] = q.shift(); for (const y of vec[x]) if (v[y] === undefined && d.atomos.find(a => a.id === y).t !== '…') { v[y] = k + 1; q.push([y, k + 1]); } } return v; };
  assert.deepEqual(sust.map(s => dist(N)[s]).sort(), [3, 4]);
});
// Segunda auditoría (23 dic).
test('regla de las vitaminas: la energía multiplica cada valor por sus gramos', () => {
  const e = plano(idea(VI).regla.ecuacion); assert.match(e, /17 · g.*17 · g.*37 · g.*kJ$/); assert.doesNotMatch(e, /kJ\/g/);
});
test('laboratorio: la mesa de los dobles practica la idea 5, una unidad va en singular y L está en las letras', () => {
  assert.deepEqual(U.laboratorioIdeas['dobles-y-color'], [NA]);
  const m = U.laboratorio.find(x => x.id === 'polimero');
  assert.match(plano(m.lectura({ b: 'glc', n: 1, t: 0, anillo: false, c: 'abierta', f: 'abierta' })), /· 1 glucosa ·/);
  assert.ok(U.letras.L);
});
// Segunda auditoría (23 dic): «En el mundo» solo lleva datos leídos en una fuente abierta (SciELO Perú). Salieron los que
// no se pudieron abrir: la cifra de las tablas del INS, el porcentaje de agua y la historia del escudo.
test('«En el mundo»: sin los datos que no se pudieron cotejar', () => {
  const t = plano(U.ideas.map(i => [i.mundo.hecho, i.mundo.parrafos, i.mundo.fuente]));
  assert.doesNotMatch(t, /2,78|93|Instituto Nacional de Salud|[Ee]scudo|Bolívar|1825/);
});
// Cierre tras el lector en frío (23 dic): la idea 4 anuncia las dos cosas que enseña y tiende el puente a la energía.
test('vitaminas: título y pregunta anuncian solubilidad y energía; Mira y la regla tienden el puente', () => {
  const i = idea(VI);
  assert.match(i.titulo, /energía/); assert.match(i.pregunta, /disuelve.*energía/);
  assert.doesNotMatch(i.titulo + i.pregunta, /carbonos|OH|polar/);   // no dicen qué decide: eso es la Predice
  assert.match(plano(i.mira.pasos[i.mira.pasos.length - 1].texto), /^Además/); assert.match(plano(i.regla.texto), /Además, ninguna vitamina/);
});
test('proteínas: ni «Lee» ni los datos ni la voz de la Predice dicen qué unión es fuerte y cuál débil', () => {
  const p = idea(PE).predice, antes = plano([idea(PE).lee, idea(PE).juega.consigna, idea(PE).juega.mision.texto, p.pregunta, p.datos, p.voz]);
  assert.doesNotMatch(antes, /débil|fuerte|sostien|forma de la cadena misma/i);
  assert.deepEqual(p.opciones.map(o => o.id), ['c', 'rompe', 'agua']);   // mismos ids y mismo sentido: sin mudanza
  assert.match(plano(p.opciones[0].texto), /^Siguen enteros/);
  assert.match(plano(idea(PE).mira.pasos[0].texto), /débiles.*fuertes/);   // «Mira» sí lo explica
  assert.doesNotMatch(plano(idea(PE).regla.condicion), /insulina/);
});
test('vitaminas, Predice: las tres opciones con el mismo molde («…, porque…») y largo parecido', () => {
  const t = idea(VI).predice.opciones.map(o => plano(o.texto)), n = t.map(x => x.split(/\s+/).length);
  for (const x of t) assert.match(x, /, porque /);
  assert.ok(Math.max(...n) - Math.min(...n) <= 2, n.join(','));
});
test('palabras que quedaban sin explicar: enzima, eteno, básico y producto natural están en el glosario; cis y polar, en su «Lee»', () => {
  const G = require('../../../nucleo/glosario.js'), g = U.glosario, de = t => g.find(e => e.termino === t);
  for (const t of ['enzima', 'eteno', 'básico', 'producto natural']) assert.ok(de(t) && de(t).ejemplos.length >= 3, t);
  // «productos naturales» abre su propia definición y no la de «producto» de una reacción.
  const curso = require('../../../app/datos/glosario/quimica.json').entradas.find(e => e.termino === 'producto');
  const m = G.marcas('A estas sustancias se las llama productos naturales.', [curso, de('producto natural')]);
  assert.equal(m.length, 1); assert.match(m[0].clave, /producto natural/);
  assert.match(plano(idea(GR).lee), /cis, o sea,/); assert.match(plano(idea(VI).lee), /polar: tiene/);
  assert.doesNotMatch(plano(U.ideas.map(i => i.ejemplos)), /también; |: también|, también\b.*también/);
  assert.match(plano(idea(VI).ahoraTu.voz), /energía/);
  for (const i of U.ideas) for (const c of i.juega.controles) assert.notEqual(c.etiqueta, 't', i.id);
  for (const mesa of U.laboratorio) for (const c of mesa.controles || []) assert.ok(!['t', 'n'].includes(c.etiqueta), `${mesa.id}: ${c.id}`);
});
test('productos naturales: el juego deja ver los dobles alternados que la Predice relaciona con el color, sin hablar de color', () => {
  const j = idea(NA).juega, t = plano([j.consigna, j.voz, j.mision.texto, j.lectura({ k: 'colorante', g: 0 }), j.lectura({ k: 'alcaloide', g: 0 })]);
  assert.match(plano(j.consigna), /carotenoide.*dobles/); assert.match(plano(j.lectura({ k: 'colorante', g: 0 })), /se ven 3/);
  assert.doesNotMatch(t, /color\b|visible|absorbe|nm\b/);
  assert.equal(j.dibujo({ k: 'colorante', g: 0 }).datos.enlaces.filter(e => e.orden === 2).length, 3);
});
// docs/diseno.md: «coma decimal y espacio de miles», como Kit.formatear («1 026 u» en las lecturas de los juegos).
test('los números de cuatro cifras llevan espacio de miles en ideas, ejemplos y «En el mundo»', () => {
  const t = plano(U.ideas.map(i => [i.lee, i.predice, i.mira.pasos, i.regla, i.mundo.hecho, i.mundo.parrafos, i.mundo.pregunta, i.ejemplos]));
  assert.doesNotMatch(t, /(?<![\d.,₀-₉])\d{4,}(?!\d)/);
  assert.match(plano(idea(AZ).ejemplos), /1 314 u/);
});
test('«Así se resuelve» y «Ahora tú»: también con espacio de miles, y las opciones siguen siendo distintas', () => {
  let con = 0;
  for (const i of U.ideas) for (let s = 1; s <= 120; s++) for (const b of ['resuelve', 'ahoraTu']) {
    const p = i[b].generar(s), t = plano(p);
    assert.doesNotMatch(t, /(?<![\d.,₀-₉])\d{4,}(?!\d)/, `${i.id} ${b} ${s}`);
    if (/\d \d{3}(?!\d)/.test(t)) con++;
    if (p.opciones) assert.equal(new Set(p.opciones.map(o => plano(o.texto))).size, p.opciones.length);
  }
  assert.ok(con > 50, `casos con miles: ${con}`);
});
