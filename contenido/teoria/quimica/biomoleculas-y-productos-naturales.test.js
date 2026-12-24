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
// Ampliación (24 dic 2026): dos ideas nuevas, entre los péptidos y las vitaminas.
const ES = 'estructura-de-proteinas', NU = 'acidos-nucleicos';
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
  const ops = { [AZ]: 'c,igual,baja,doble', [GR]: 'c,una,cuatro,cero', [PE]: 'c,rompe,agua', [VI]: 'c,igual,mas', [NA]: 'c,eteno,natural', [ES]: 'c,puentes,agua,azar', [NU]: 'c,igual,resto,entero' };
  const con = { [AZ]: 'n,t', [GR]: 'k,t', [PE]: 'n,t', [VI]: 'k,t', [NA]: 'k,g', [ES]: 'forma,n,t', [NU]: 'gc,t' };
  assert.deepEqual(U.ideas.map(i => i.id), [AZ, GR, PE, ES, NU, VI, NA]);
  assert.ok(U.septimaIdea.length >= 20, 'siete ideas piden su motivo');
  for (const i of U.ideas) {
    for (const o of ops[i.id].split(',')) assert.ok(i.predice.opciones.some(x => x.id === o), `${i.id} ${o}`);
    assert.equal(i.juega.controles.map(c => c.id).join(), con[i.id]);
  }
  assert.deepEqual(U.laboratorio.map(m => m.id), ['alimento-3d', 'hebra-y-pares', 'polimero', 'grasa-mixta', 'dobles-y-color']);
  assert.deepEqual(Object.keys(U.laboratorioIdeas).sort(), U.laboratorio.map(m => m.id).sort());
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

// ---------- Ampliación (24 dic 2026): clasificación de azúcares, saponificación, niveles de la proteína y ácidos nucleicos ----------
const enun = (id, k) => plano(idea(id).ejemplos[k - 1].enunciado), sol = (id, k) => plano(idea(id).ejemplos[k - 1].solucion.map(p => [p.texto, ' ', p.ecuacion || '', ' ']));
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const cuenta = f => { const c = {}; for (const m of f.matchAll(/(Na|[CHON])([₀-₉]*)/g)) c[m[1]] = (c[m[1]] || 0) + Number([...m[2]].map(d => SUB.indexOf(d)).join('') || 1); return c; };
const pesa = c => 12 * (c.C || 0) + (c.H || 0) + 16 * (c.O || 0) + 14 * (c.N || 0) + 23 * (c.Na || 0);
test('azúcares abiertos de «Mira»: cada cadena suma C₆H₁₂O₆, cada carbono cumple su valencia y el C=O va en el carbono 1 o en el 2', () => {
  const d = idea(AZ).mira.datos, de0 = x => x.hasta === 0;
  // Enlaces de cada grupo hacia fuera de la cadena: H, 1 por cada uno; OH, 1; el O de CHO o de C=O, 2.
  const propios = { CHO: 1 + 2, CHOH: 1 + 1, 'CH₂OH': 2 + 1, 'C=O': 2 };
  for (const [pref, carbonilo] of [['g', 0], ['f', 1]]) {
    const A = d.atomos.filter(a => de0(a) && a.id[0] === pref && /^\D\d$/.test(a.id)).sort((a, b) => a.y - b.y);
    assert.equal(A.length, 6);
    const total = A.map(a => cuenta(a.t.replace('C=O', 'CO'))).reduce((x, c) => ({ C: x.C + c.C, H: x.H + (c.H || 0), O: x.O + c.O }), { C: 0, H: 0, O: 0 });
    assert.deepEqual(total, { C: 6, H: 12, O: 6 }, pref);
    A.forEach((a, i) => { const vecinos = d.enlaces.filter(e => de0(e) && (e.a === a.id || e.b === a.id)).length; assert.equal(vecinos, i === 0 || i === 5 ? 1 : 2); assert.equal(propios[a.t] + vecinos, 4, `${a.id} ${a.t}`); });
    assert.equal(A.findIndex(a => /CHO$|C=O/.test(a.t)), carbonilo, pref);
  }
  assert.match(plano(idea(AZ).mira.pasos.slice(0, 2).map(p => p.texto)), /aldosa.*glucosa.*cetosa.*fructosa.*aldohexosa.*cetohexosa/);
  assert.match(res(AZ, 4), /glucosa es una aldosa y la fructosa, una cetosa/); assert.match(res(AZ, 5), /aldopentosa/); assert.deepEqual(cuenta('C₅H₁₀O₅'), { C: 5, H: 10, O: 5 });
});
test('saponificación: tres NaOH por grasa y la masa se conserva entre los cuatro', () => {
  const NAOH = 23 + 16 + 1, sal = f => { const c = cuenta(f); return pesa(c); };
  const ps = idea(GR).mira.pasos; assert.equal(ps.length, 7);
  assert.match(plano(ps[5].ecuacion), /grasa \+ 3 NaOH → glicerol \+ 3 sales/); assert.match(plano(ps[5].texto), new RegExp(`NaOH \\(${NAOH} u\\)`)); assert.match(plano(ps[6].texto), /un Na \(23 u\) ocupa el lugar del H del COOH/);
  // Tripalmitina: glicerol + 3 palmíticos − 3 aguas; palmitato de sodio: el ácido sin un H y con un Na.
  const tripal = masa(cadena([GLI, PAL, PAL, PAL])), palNa = sal('C₁₆H₃₁O₂Na');
  assert.equal(plano(ps[6].ecuacion), `sal: ${masa(comp(PAL))} − 1 + 23 = ${palNa} u   ·   ${tripal} + 3 · ${NAOH} = ${masa(comp(GLI))} + 3 · ${palNa}`); assert.equal(tripal + 3 * NAOH, masa(comp(GLI)) + 3 * palNa);
  assert.equal(palNa, masa(comp(PAL)) - 1 + 23);
  // Ejemplo 12: 445 g de triestearina (890 g/mol) dan 3 · 0,5 mol de estearato, C₁₈H₃₅O₂Na.
  const tries = masa(cadena([GLI, EST, EST, EST])), estNa = sal('C₁₈H₃₅O₂Na'); assert.equal(tries, 890); assert.equal(estNa, 306);
  assert.match(plano(idea(GR).ejemplos[11].datos), /C₁₈H₃₅O₂Na, 306 g\/mol/); trae(GR, 12, 3 * (445 / tries) * estNa);
  const alt = idea(GR).ejemplos[11].alternativas; for (const v of [(445 / tries) * estNa, 445, 445 + 3 * (445 / tries) * NAOH, 3 * (445 / tries) * masa(comp(EST))]) assert.ok(alt.includes(`${v} g`), String(v));
  assert.match(res(GR, 3), /3 NaOH y se forma 1 glicerol/);
  // La regla de la idea no enuncia la saponificación: sus casos no llegan a «Ahora tú» ni a «Así se resuelve» (sí a la práctica).
  for (const id of [AZ, GR]) for (let s = 0; s < 200; s++) assert.doesNotMatch(plano([idea(id).ahoraTu.generar(s).pregunta, idea(id).resuelve.generar(s).enunciado]), /saponif|NaOH|jabón|clasifica/, id);
});
test('niveles de la proteína: en la hélice hay n − 4 puentes de i a i + 4, y la forma no toca los enlaces verdes', () => {
  const j = idea(ES).juega;
  for (let n = 6; n <= 12; n++) {
    const verdes = {};
    for (const forma of ['estirada', 'helice', 'lamina']) {
      const d = j.dibujo({ forma, n, t: 6 }).datos, idx = id => Number(id.slice(1));
      const pep = d.enlaces.filter(e => !e.discontinuo), pu = d.enlaces.filter(e => e.discontinuo);
      assert.equal(pep.length, n - 1); assert.ok(pep.every(e => e.color === 'd' && idx(e.b) - idx(e.a) === 1)); verdes[forma] = pep.map(e => e.a + e.b).join();
      assert.deepEqual(d.atomos.map(a => a.t), Array.from({ length: n }, (_, i) => String(i + 1)), 'los aminoácidos van numerados en su orden');
      if (forma === 'estirada') assert.equal(pu.length, 0);
      if (forma === 'helice') { let k = 0; for (let i = 1; i + 4 <= n; i++) k++; assert.equal(pu.length, k); assert.ok(pu.every(e => idx(e.b) - idx(e.a) === 4)); assert.match(plano(j.lectura({ forma, n, t: 6 })), new RegExp(`y ${k} puentes?$`)); }
      if (forma === 'lamina') assert.ok(pu.length >= 1 && pu.every(e => idx(e.b) - idx(e.a) >= 2));
      // Al abrir (t = 0) todavía no hay puentes: aparecen uno por uno.
      assert.equal(j.dibujo({ forma, n, t: 0 }).datos.enlaces.filter(e => e.discontinuo).length, 0);
    }
    assert.equal(verdes.estirada, verdes.helice); assert.equal(verdes.estirada, verdes.lamina);
  }
  assert.ok(j.mision.logrado({ forma: 'helice', n: 10, t: 6 })); assert.ok(!j.mision.logrado({ forma: 'helice', n: 10, t: 1 })); assert.ok(!j.mision.logrado({ forma: 'lamina', n: 10, t: 6 }));
  // Ejemplos, rehechos: una hélice de n tiene n − 4 puentes; una cadena de n, n − 1 enlaces.
  const pu = n => n - 4, en = n => n - 1;
  trae(ES, 2, pu(9)); trae(ES, 6, 7 + 4); trae(ES, 7, en(30)); trae(ES, 7, pu(30)); trae(ES, 8, 16 + 4); trae(ES, 9, pu(14)); trae(ES, 9, en(50)); trae(ES, 10, pu(12) + pu(18));
  trae(ES, 11, 120 - 8 * 4); trae(ES, 12, 'VVF'); assert.equal(80 - 2, 78); trae(ES, 13, 5 - 1); trae(ES, 14, pu(23 + 1)); trae(ES, 15, 4 * en(140)); trae(ES, 15, 4 * (100 - 7 * 4));
  // «Mira»: desnaturalizar deja los 16 enlaces de dos cadenas de 9; hidrolizar los corta con 16 aguas y deja 18 aminoácidos.
  const m = idea(ES).mira; assert.equal(m.pasos.length, 6);
  const en5 = m.datos.enlaces.filter(e => e.desde === 5 && !e.discontinuo).length; assert.equal(en5, 2 * en(9)); assert.match(plano(m.pasos[4].ecuacion), /siguen 16 enlaces/);
  assert.equal(m.datos.enlaces.filter(e => e.desde === 6).length, 0); assert.equal(m.datos.atomos.filter(a => a.desde === 6).length, 18); assert.match(plano(m.pasos[5].ecuacion), /con 16 H₂O: 18 aminoácidos/);
  assert.equal(m.datos.enlaces.filter(e => e.desde === 2 && e.discontinuo).length, pu(8));
});
test('niveles de la proteína: «Lee», el juego y el título no dicen qué decide el plegado ni qué nivel resiste', () => {
  const i = idea(ES), antes = plano([i.titulo, i.pregunta, i.lee.tarjetas.map(t => [t.titulo, ' ', t.texto, ' ']), i.juega.consigna, i.juega.voz, i.juega.mision.texto, i.juega.mision.bien, i.juega.mision.pista, i.juega.leyenda.map(l => l.t), i.predice.datos, i.predice.voz]);
  assert.doesNotMatch(antes, /decide|depende|determina|vuelve a plegarse|desnaturaliz|resiste|nunca cambi/i);
  assert.match(plano(i.predice.opciones.find(o => o.correcta).texto), /orden de sus aminoácidos/);
  const largos = i.predice.opciones.map(o => plano(o.texto).split(' ').length); assert.ok(Math.max(...largos) - Math.min(...largos) <= 2, String(largos));
  assert.match(i.mundo.fuente, /^Manglar 22\(2\), 2025/); assert.match(plano(i.mundo.parrafos), /puentes disulfuro, que son enlaces entre dos átomos de azufre/);
});
test('ácidos nucleicos: A frente a T con 2 puentes, G frente a C con 3, en el juego, la mesa y las figuras', () => {
  const PAR = { A: 'T', T: 'A', G: 'C', C: 'G' }, N = { A: 2, T: 2, G: 3, C: 3 };
  const revisa = (d, arn, donde) => {
    const por = Object.fromEntries(d.atomos.map(a => [a.id, a.t]));
    for (const e of d.enlaces.filter(x => x.discontinuo)) {
      const a = por[e.a], b = por[e.b];
      assert.equal(b, arn && PAR[a] === 'T' ? 'U' : PAR[a], `${donde}: ${a} frente a ${b}`); assert.equal(e.orden, N[a], `${donde}: ${a}–${b} con ${e.orden}`);
    }
    for (const e of d.enlaces.filter(x => !x.discontinuo)) assert.equal(e.color, 'd', 'la unión entre nucleótidos vecinos va en verde');
    assert.ok(arn || !d.atomos.some(a => a.t === 'U'), `${donde}: el ADN no lleva U`);
    return d.enlaces.filter(x => x.discontinuo).reduce((x, e) => x + e.orden, 0);
  };
  const j = idea(NU).juega;
  for (let gc = 0; gc <= 8; gc++) {
    const d = j.dibujo({ gc, t: 6 }).datos, total = revisa(d, false, `juego ${gc}`);
    assert.equal(d.enlaces.filter(e => e.discontinuo).length, 8); assert.equal(total, 2 * (8 - gc) + 3 * gc); assert.match(plano(j.lectura({ gc, t: 6 })), new RegExp(`8 pares unidos: ${total} puentes`));
    assert.equal(j.mision.logrado({ gc, t: 6 }), total === 21); assert.equal(j.dibujo({ gc, t: 0 }).datos.enlaces.filter(e => e.discontinuo).length, 0);
    assert.match(plano(j.lectura({ gc, t: 0 })), /^0 s · 0 pares unidos: 0 puentes/);
  }
  assert.equal(2 * 3 + 3 * 5, 21); assert.match(j.mision.bien, /3 pares con A y 5 pares con G dan 6 \+ 15 = 21/);
  const mesa = U.laboratorio.find(m => m.id === 'hebra-y-pares');
  for (let at = 1; at <= 5; at++) for (let gc = 0; gc <= 5; gc++) for (const abajo of ['adn', 'arn']) {
    const d = mesa.dibujo({ at, gc, abajo }).datos, total = revisa(d, abajo === 'arn', `mesa ${at} ${gc} ${abajo}`);
    assert.equal(total, 2 * at + 3 * gc); assert.match(plano(mesa.lectura({ at, gc, abajo })), new RegExp(`^${at + gc} par(es)? .* ${total} puentes de hidrógeno$`));
    const abajoT = d.atomos.filter(a => /b\d+$/.test(a.id)).map(a => a.t); assert.equal(abajoT.includes('T'), abajo === 'adn' && at >= 1); assert.equal(abajoT.includes('U'), abajo === 'arn');
    assert.ok(Math.max(...d.atomos.map(a => a.x)) * d.escala <= 262);
  }
  assert.doesNotMatch(plano([mesa.consigna, mesa.invitaciones.map(r => [r.texto, r.bien, r.pista || ''])]), /%|tanta|porcentaje/);
  assert.ok(mesa.invitaciones[0].logrado({ at: 2, gc: 5, abajo: 'adn' }) && mesa.invitaciones[0].logrado({ at: 5, gc: 3, abajo: 'adn' }) && !mesa.invitaciones[0].logrado({ at: 3, gc: 2, abajo: 'adn' }));
  assert.equal(3 * 5 + 2, 17); assert.ok(mesa.invitaciones[3].logrado({ at: 1, gc: 5, abajo: 'adn' }));
  for (const f of [idea(NU).predice.dibujo, idea(NU).predice.revelar, idea(NU).mundo.figura, ...idea(NU).ejemplos.map(e => e.figura).filter(Boolean)]) revisa(Object.assign({}, f.datos, { enlaces: f.datos.enlaces.filter(e => !/\?/.test(f.datos.atomos.find(a => a.id === e.b).t)) }), /ARN/.test(plano(f.datos.textos.map(t => t.t))), 'figura');
  const mira = idea(NU).mira.datos; revisa(Object.assign({}, mira, { atomos: mira.atomos.filter(a => a.id[0] === 'p'), enlaces: mira.enlaces.filter(e => e.a[0] === 'p') }), false, 'Mira');
  // «Mira»: el fosfodiéster une el 3′ con el 5′; la hebra de ARN lleva U y ninguna T; la desoxirribosa es la ribosa sin un O.
  assert.match(plano(idea(NU).mira.pasos[1].texto), /carbono 3′ de un azúcar con el carbono 5′ del siguiente.*fosfodiéster/);
  const arn = mira.atomos.filter(a => a.id[0] === 'r').map(a => a.t); assert.ok(arn.includes('U') && !arn.includes('T'));
  const eq = plano(idea(NU).mira.pasos[5].ecuacion); assert.match(eq, /^desoxirribosa: C₅H₁₀O₄ {3}· {3}ribosa: C₅H₁₀O₅$/); assert.match(plano(idea(NU).mira.pasos[5].texto), /carbono 2′: la ribosa tiene ahí un OH y la desoxirribosa, solo un H/);
  assert.equal(pesa(cuenta('C₅H₁₀O₅')), 150); assert.equal(pesa(cuenta('C₅H₁₀O₄')), 134); trae(NU, 10, 150); trae(NU, 10, 134);
});
test('ácidos nucleicos: porcentajes y cuentas, rehechos contando bases', () => {
  // Un ADN de 1000 pares con el porcentaje dado de una base: se arman los pares y se cuentan las cuatro.
  const reparto = (base, pc) => { const PAR = { A: 'T', T: 'A', G: 'C', C: 'G' }, c = { A: 0, T: 0, G: 0, C: 0 }, k = 2000 * pc / 100; c[base] = k; c[PAR[base]] = k; const otra = 'ATGC'.split('').find(b => c[b] === 0); c[otra] = (2000 - 2 * k) / 2; c[PAR[otra]] = c[otra]; return Object.fromEntries(Object.entries(c).map(([b, v]) => [b, v / 20])); };
  const i = idea(NU);
  assert.equal(reparto('A', 30).G, 20); assert.equal(plano(i.predice.opciones.find(o => o.correcta).texto), 'El 20 %');
  assert.deepEqual(i.predice.opciones.map(o => plano(o.texto)), ['El 20 %', `El ${reparto('A', 30).T} %`, `El ${100 - 30} %`, `El ${100 - 2 * 30} %`]);
  const tx = d => plano(d.datos.textos.map(x => x.t + ' ')); assert.doesNotMatch(tx(i.predice.dibujo), /20/); assert.match(tx(i.predice.revelar), /30 % 30 % 20 % 20 %/);
  const antes = plano([i.titulo, i.pregunta, i.lee.tarjetas.map(t => [t.titulo, ' ', t.texto, ' ']), i.juega.consigna, i.juega.voz, i.juega.mision.texto, i.juega.mision.bien, i.juega.mision.pista, i.juega.leyenda.map(l => l.t)]);
  assert.doesNotMatch(antes, /%|porcentaje|tanta|misma cantidad|frente a la (timina|citosina)|A con T|G con C|adenina con/i);
  trae(NU, 2, 2 * 2 + 3 * 3); assert.equal(res(NU, 3), `${reparto('A', 22).T} %`); assert.equal(res(NU, 5), 'T–A–C'); assert.equal(res(NU, 6), `${reparto('C', 18).A} %`); trae(NU, 7, 2 * 30 + 3 * 20);
  assert.equal(res(NU, 8), 'T–A–C–G–A'.split('–').map(b => ({ A: 'U', T: 'A', G: 'C', C: 'G' }[b])).join('–')); trae(NU, 9, (800 - 2 * 150) / 2);
  { const A = 0.2 * 400, GC = 200 - A; trae(NU, 11, 2 * A + 3 * GC); assert.ok(idea(NU).ejemplos[10].alternativas.includes(`${3 * A + 2 * GC} puentes`)); }
  { const r = reparto('T', 35); assert.equal(r.A, 35); assert.equal(r.G, 15); assert.equal(r.A + r.G, 50); trae(NU, 12, 'VFV'); }
  trae(NU, 13, (30 + 20) / 2); trae(NU, 14, 12); trae(NU, 15, (2 * 1000 + 656) - (2 * 1000 + 504));
  // «En el mundo»: con 65,6 % de GC, la adenina es la mitad del resto.
  assert.equal(plano(i.mundo.pregunta.opciones.find(o => o.correcta).texto), `${String(reparto('G', 65.6 / 2).A).replace('.', ',')} %`); assert.match(i.mundo.fuente, /^Rev Peru Med Exp Salud Publica 33\(2\), 2016, y 37\(4\), 2020/);
  assert.match(plano(i.mundo.parrafos), /65,6 %.*50,4 %/);
  // La regla vale para la doble hebra y lo dice su condición.
  assert.match(plano(i.regla.condicion), /doble hebra .* dos hebras juntas.* hebra sola.* ARN/);
});
test('ampliación: el glosario no pasa de 30, «base» del curso no se marca y cada idea nueva estrena dos palabras con su versión simple', () => {
  assert.equal(U.glosario.length, 30); assert.ok(U.glosarioSin.includes('base'));
  const G = require('../../../nucleo/glosario.js'), por = G.porIdea(U), k = id => U.ideas.findIndex(i => i.id === id);
  assert.deepEqual(por[k(ES)].filter(e => e.simple).map(e => e.termino), ['estructura primaria', 'estructura secundaria']);
  assert.deepEqual(por[k(NU)].filter(e => e.simple).map(e => e.termino), ['nucleótido', 'ARN']);
  assert.ok(por[k(GR)].some(e => e.termino === 'saponificación'));
  // Las palabras que no entraron al glosario se presentan en el texto de su idea.
  const texto = id => plano([idea(id).lee.tarjetas.map(t => t.texto + ' '), idea(id).mira.pasos.map(p => p.texto + ' '), idea(id).regla.texto]);
  for (const w of ['hélice α', 'lámina β', 'estructura terciaria', 'estructura cuaternaria']) assert.ok(texto(ES).includes(w), w);
  for (const w of ['base nitrogenada', 'enlace fosfodiéster', 'hebra complementaria', 'uracilo', 'ribosa', 'desoxirribosa', 'doble hélice']) assert.ok(texto(NU).includes(w), w);
  for (const w of ['aldosa', 'cetosa']) assert.ok(texto(AZ).includes(w), w); for (const w of ['saponificación', 'jabón']) assert.ok(texto(GR).includes(w), w);
  assert.deepEqual(U.laboratorioIdeas['hebra-y-pares'], [NU]); for (const id of [ES, NU]) assert.ok(U.laboratorioIdeas['alimento-3d'].includes(id));
  for (const l of ['A', 'T', 'G', 'U']) assert.ok(U.letras[l], l); assert.match(U.letras.C, /carbono.*citosina/);
});
