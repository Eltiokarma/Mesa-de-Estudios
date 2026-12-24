// Pruebas de «Biomoléculas y productos naturales» (biomoleculas-practica). Cada respuesta se rehace a partir del texto del
// problema, con otro camino: fórmulas sumadas átomo por átomo (se quitan los H y O del agua en vez de restar 18), péptidos
// como residuos más un agua, energía en kcal comparada con kJ y series de dobles leídas de la fórmula escrita.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const M = require('./motor.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const texto = p => `${plano(p.enunciado)} ${plano(p.pregunta)}`;
const nm = t => Number(String(t).replace(/ /g, '').replace(',', '.'));
const u = x => `${String(x).replace(/\B(?=(\d{3})+$)/g, x >= 10000 ? ' ' : '')} u`;
// Otro lector de fórmulas: { C, H, O, N } y su masa.
const atomos = f => { const c = { C: 0, H: 0, O: 0, N: 0 }; let el = null, k = ''; const fin = () => { if (el) c[el] += k ? Number(k) : 1; k = ''; };
  for (const ch of f) { if ('CHON'.includes(ch)) { fin(); el = ch; } else k += '₀₁₂₃₄₅₆₇₈₉'.indexOf(ch); } fin(); return c; };
const pesa = c => 12 * c.C + c.H + 16 * c.O + 14 * c.N;
// Une moléculas quitando H₂O por cada unión, en átomos.
const unir = (fs, uniones) => { const c = { C: 0, H: 0, O: 0, N: 0 }; for (const f of fs) { const a = atomos(f); for (const k in c) c[k] += a[k]; } c.H -= 2 * uniones; c.O -= uniones; return c; };
const F_AZ = { glucosa: 'C₆H₁₂O₆', fructosa: 'C₆H₁₂O₆', galactosa: 'C₆H₁₂O₆', manosa: 'C₆H₁₂O₆', xilosa: 'C₅H₁₀O₅', arabinosa: 'C₅H₁₀O₅' };
const F_AC = { caprílico: 'C₈H₁₆O₂', cáprico: 'C₁₀H₂₀O₂', láurico: 'C₁₂H₂₄O₂', mirístico: 'C₁₄H₂₈O₂', palmítico: 'C₁₆H₃₂O₂', esteárico: 'C₁₈H₃₆O₂', araquídico: 'C₂₀H₄₀O₂', behénico: 'C₂₂H₄₄O₂',
  palmitoleico: 'C₁₆H₃₀O₂', oleico: 'C₁₈H₃₄O₂', linoleico: 'C₁₈H₃₂O₂', linolénico: 'C₁₈H₃₀O₂' };
// Masa de cada residuo (aminoácido menos H₂O), de tablas de residuos con masas enteras.
const RESIDUO = { Gly: 57, Ala: 71, Ser: 87, Pro: 97, Val: 99, Thr: 101, Leu: 113, Asp: 115, Phe: 147, Tyr: 163 };
const FAM = { cafeína: 'Alcaloide', nicotina: 'Alcaloide', quinina: 'Alcaloide', teobromina: 'Alcaloide', catequina: 'Polifenol', quercetina: 'Polifenol', resveratrol: 'Polifenol', licopeno: 'Carotenoide', luteína: 'Carotenoide',
  zeaxantina: 'Carotenoide', glicina: 'Ninguna de las tres', mentol: 'Ninguna de las tres', glucosa: 'Ninguna de las tres', limoneno: 'Ninguna de las tres' };
const serie = f => { let mejor = 0; for (const trozo of f.split(/–CH₂–/)) mejor = Math.max(mejor, (trozo.match(/=/g) || []).length); return mejor; };
const pl = (k, a, b) => `${k} ${k === 1 ? a : b}`;
// Ampliación (24 dic 2026), con tablas y caminos propios. Azúcares: clase escrita a mano, nombre por nombre.
const CLASE = { gliceraldehído: 'Aldotriosa', dihidroxiacetona: 'Cetotriosa', eritrosa: 'Aldotetrosa', treosa: 'Aldotetrosa', eritrulosa: 'Cetotetrosa', ribosa: 'Aldopentosa', arabinosa: 'Aldopentosa', xilosa: 'Aldopentosa',
  ribulosa: 'Cetopentosa', xilulosa: 'Cetopentosa', glucosa: 'Aldohexosa', galactosa: 'Aldohexosa', manosa: 'Aldohexosa', fructosa: 'Cetohexosa', sorbosa: 'Cetohexosa', tagatosa: 'Cetohexosa' };
// Jabón por conservación de la masa: grasa + 3 NaOH (40) = glicerol (92) + jabón, con los moles de la grasa.
const gr = x => `${String(Math.round(x * 10) / 10).replace('.', ',').replace(/^(\d{2})(\d{3})(,|$)/, '$1 $2$3')} g`;
// Nivel de cada descripción, escrito a mano por su comienzo.
const NIV = [['Un péptido se escribe', 'primaria'], ['Un informe da la lista', 'primaria'], ['Dos proteínas tienen los mismos', 'primaria'], ['Al cambiar un solo', 'primaria'],
  ['Un tramo de la cadena se enrolla', 'secundaria'], ['Dos tramos de una cadena', 'secundaria'], ['El C=O de un aminoácido', 'secundaria'], ['En la seda', 'secundaria'],
  ['Una cadena entera', 'terciaria'], ['Dos partes alejadas', 'terciaria'], ['Las partes de una cadena', 'terciaria'], ['Una enzima de una sola cadena', 'terciaria'],
  ['Cuatro cadenas', 'cuaternaria'], ['Dos cadenas plegadas', 'cuaternaria'], ['Una proteína deja de funcionar', 'cuaternaria']];
const AN = [[/desoxirribosa|timina|doble hélice/, 'Solo del ADN'], [/ribosa|uracilo|una sola hebra/, 'Solo del ARN'], [/aminoácidos|glucosas|glicerol/, 'De ninguno de los dos'], [/./, 'De los dos']];
const FRENTE = 'ATGC', OTRA = 'TACG';

function esperado(p) {
  const t = texto(p), d = p._datos;
  const unica = f => { const ok = p.alternativas.filter(a => f(a.texto)); assert.equal(ok.length, 1, `${t}: ${ok.length} alternativas valen`); return ok[0].texto; };
  switch (d.tipo) {
    case 'uniones-azucares': case 'enlaces-peptido': { const n = Number(t.match(/\d+/)[0]); let k = 0; for (let i = 1; i < n; i++) k++; return `${pl(k, 'enlace', 'enlaces')} y ${pl(k, 'agua', 'aguas')}`; }
    case 'masa-cadena': { const [, n, a] = t.match(/con (\d+) (\S+)s\./); return u(pesa(unir(Array(+n).fill(F_AZ[a]), n - 1))); }
    case 'azucares-desde-masa': { const [, a, m] = t.match(/solo de (\S+)s tiene masa molecular M = ([\d ,]+) u/); let n = 1; while (pesa(unir(Array(n).fill(F_AZ[a]), n - 1)) < nm(m)) n++; assert.equal(pesa(unir(Array(n).fill(F_AZ[a]), n - 1)), nm(m)); return `${n} ${a}s`; }
    case 'esteres-glicerol': { const k = { una: 1, dos: 2, tres: 3 }[t.match(/con (una|dos|tres) mol/)[1]]; return `${pl(k, 'éster', 'ésteres')}, ${pl(k, 'agua', 'aguas')} y ${pl(3 - k, 'OH libre', 'OH libres')}`; }
    case 'masa-grasa': { const q = [...t.matchAll(/(tres|dos|una)(?: moléculas)? de ácido ([^\s.]+)/g)].flatMap(([, k, a]) => Array({ una: 1, dos: 2, tres: 3 }[k]).fill(F_AC[a])); assert.equal(q.length, 3, t); return u(pesa(unir(['C₃H₈O₃', ...q], 3))); }
    case 'acido-desde-grasa': { const m = nm(t.match(/M = ([\d ,]+) u/)[1]); return unica(x => Object.values(F_AC).some(f => u(pesa(atomos(f))) === x && pesa(unir(['C₃H₈O₃', f, f, f], 3)) === m)); }
    case 'antes-y-despues': { const [n, q] = t.match(/\d+/g).map(Number), x = n - 1 - q; return x ? `Hidrólisis: entraron ${x} aguas` : 'Desnaturalización: no entró agua'; }
    case 'masa-peptido': return u(t.match(/péptido (\S+) es/)[1].split('–').reduce((s, a) => s + RESIDUO[a], 0) + 18);
    case 'varias-cadenas': { const [n, c] = t.match(/\d+/g).map(Number); let k = 0; const largo = Math.floor(n / c); for (let i = 0; i < c; i++) k += (i < n % c ? largo + 1 : largo) - 1; return `${k} enlaces`; }
    case 'vitamina-grupo': { const agua = /hidrosoluble|capa de agua/.test(plano(p.pregunta)); return unica(x => /vitamina (C|B)/.test(x) === agua); }
    case 'por-estructura': { const v = [...t.matchAll(/(el|la|El|La) ([^(;¿]+) \(vitamina [^)]+\)(?: tiene|,) (\d+) carbonos y (\d+) grupo/g)].map(x => [`${x[1][0].toUpperCase()}${x[1].slice(1)} ${x[2]}`, x[3] / x[4]]); assert.equal(v.length, 2, t);
      const ac = /mejor en aceite/.test(t); v.sort((a, b) => (ac ? b[1] - a[1] : a[1] - b[1])); return `${v[0][0]}: tiene ${ac ? 'más' : 'menos'} carbonos por cada OH`; }
    case 'energia-alimento': { const [c, pr, g] = t.match(/(\d+) g de carbohidratos, (\d+) g de proteínas, (\d+) g de grasas/).slice(1).map(Number), kj = (c + pr + g) * 17 + g * 20; assert.ok(Math.abs(kj / 4.184 - (4 * c + 4 * pr + 9 * g)) / kj < 0.02); return `${kj} kJ`; }
    case 'familia-por-rasgo': return FAM[t.match(/^(?:La|El) (\S+)/)[1]];
    case 'visible-o-no': return nm(t.match(/λ = (\d+)/)[1]) >= 400 ? 'Absorbe luz visible: tiene color' : 'Absorbe luz ultravioleta: es incolora';
    case 'mayor-lambda': { const m = Math.max(...p.alternativas.map(a => serie(a.texto))); return unica(x => serie(x) === m); }
    case 'clase-monosacarido': { const [, nom, f, c] = t.match(/^(?:La|El) (\S+) es un azúcar simple de fórmula (\S+)\. .* en el carbono (\d)/), a = atomos(f); assert.equal(a.H, 2 * a.C); assert.equal(a.O, a.C);
      assert.equal(CLASE[nom].startsWith('Aldo'), c === '1', nom); assert.ok(CLASE[nom].endsWith({ 3: 'triosa', 4: 'tetrosa', 5: 'pentosa', 6: 'hexosa' }[a.C]), nom); return CLASE[nom]; }
    case 'saponificacion-moles': { const k = Number(t.match(/(\d+) mol de una grasa/)[1]); let naoh = 0, glic = 0; for (let i = 0; i < k; i++) { naoh += 3; glic += 1; } return `${naoh} mol de NaOH y ${glic} mol de glicerol`; }
    case 'jabon-desde-grasa': { const m = nm(t.match(/saponifican ([\d ,]+) g/)[1]), f = F_AC[t.match(/ácido ([^\s,]+),/)[1]], Mg = pesa(unir(['C₃H₈O₃', f, f, f], 3)), n = m / Mg;
      const dato = p.datos.join(' ').match(/grasa, (\d+) g\/mol; el jabón, (\S+), (\d+) g\/mol/); assert.equal(Number(dato[1]), Mg, t);
      const c = atomos(dato[2].replace('Na', '')), ac = atomos(f); assert.deepEqual([c.C, c.H, c.O], [ac.C, ac.H - 1, ac.O], t); assert.equal(Number(dato[3]), pesa(ac) + 22, t);
      return gr(m + 3 * n * 40 - n * 92); }
    case 'nivel-estructura': return `Estructura ${NIV.find(([ini]) => plano(p.enunciado).startsWith(ini))[1]}`;
    case 'puentes-helice': { const n = Number(t.match(/\d+/)[0]); let k = 0; for (let i = 1; i + 4 <= n; i++) k++; return `${k} puentes`; }
    case 'que-se-pierde': { const [n, c] = t.match(/\d+/g).map(Number); return /hidroliza/.test(t) ? 'Las cuatro, también la primaria: quedan 0 enlaces' : `Secundaria, terciaria y cuaternaria: quedan ${n - c} enlaces`; }
    case 'chargaff': { const [, pc, x, y] = t.match(/el ([\d,]+) % de las bases es \S+ \((.)\)\. .* \((.)\)\?/), q = nm(pc);
      // Con 1000 pares: se reparten las bases y se cuenta la pedida.
      const cuenta = { [x]: 2000 * q / 100 }; cuenta[OTRA[FRENTE.indexOf(x)]] = cuenta[x]; const resto = 2000 - 2 * cuenta[x];
      for (const b of FRENTE) if (cuenta[b] === undefined) cuenta[b] = resto / 2;
      return `${String(Math.round(cuenta[y] / 2) / 10).replace('.', ',')} %`; }
    case 'adn-o-arn': return AN.find(([re]) => re.test(plano(p.enunciado)))[1];
    case 'complementaria': { const sec = t.match(/bases ([ATGC–]+)\./)[1].split('–'), arn = /de ARN\?/.test(t); return sec.map(b => OTRA[FRENTE.indexOf(b)]).join('–').replace(/T/g, arn ? 'U' : 'T'); }
    case 'puentes-tramo': { const [N, a] = t.match(/\d+/g).map(Number); let k = 0; for (let i = 0; i < N; i++) k += i < a ? 2 : 3; return `${k} puentes`; }
  }
  throw new Error(d.tipo);
}
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1800 });

test('por idea: 400 semillas con la respuesta rehecha y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(esperado(p), p.respuesta.valor, `${idea} ${s}`); }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort());
  }
});
test('fórmulas y masas del motor contra la tabla propia', () => {
  assert.equal(M.AGUA, 18); assert.equal(M.GLICEROL, 92);
  for (const [k, a] of Object.entries(M.AZUCAR)) { assert.equal(a.f, F_AZ[k]); assert.equal(a.M, pesa(atomos(F_AZ[k]))); }
  for (const a of Object.values(M.GRASO)) { assert.equal(a.f, F_AC[a.nombre]); assert.equal(a.M, pesa(atomos(a.f))); const c = atomos(a.f); assert.equal((2 * c.C - c.H) / 2, a.d, `dobles de ${a.nombre}`); }
  for (const [k, a] of Object.entries(M.AMINO)) { assert.equal(a.M, RESIDUO[k] + 18, k); assert.equal(a.M, pesa(atomos(a.f)), k); }
});
test('poliacenos: cada C cumple sus cuatro enlaces', () => {
  for (const t of [[1], [2], [3], [2, 1], [1, 1, 1], [1, 2, 1], [4]]) {
    const f = M.polieno(t), c = f.split(/[–=]/), e = f.match(/[–=]/g) || [];
    c.forEach((x, i) => { const h = x === 'CH₂' ? 2 : 1, o = s => (s === '=' ? 2 : s === '–' ? 1 : 0); assert.equal(h + o(e[i - 1]) + o(e[i]), 4, `${f} ${i}`); });
    assert.equal(serie(f), Math.max(...t), f);
  }
});
test('las listas de «Así se resuelve» no repiten ningún caso de «Ahora tú»', () => {
  for (const tipos of Object.values(gen.TIPOS_POR_IDEA)) for (const tipo of tipos) {
    const enun = b => new Set(Array.from({ length: 300 }, (_, s) => { const o = M.construir(tipo, M.crear(`t${s}`), b); return `${o.enunciado.join('')}${o.pregunta.join('')}${tipo === 'mayor-lambda' ? o.correcta : ''}`; }));
    const a = enun('ahoraTu'); for (const x of enun('resuelve')) assert.ok(!a.has(x), `${tipo}: ${x}`);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta; nada de texto crudo', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); assert.ok(!l.includes(c), `${l} trae «${c}»`); }
    const todo = [texto(p), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|null|\d\.\d|—|\b1 (enlaces|aguas|ésteres|glucosas|puentes)\b/, `${s}: ${todo}`);
  }
});
test('ampliación: parejas, puentes y sal de sodio del motor contra la tabla propia', () => {
  assert.deepEqual(M.PAREJA, { A: 'T', T: 'A', G: 'C', C: 'G' }); assert.deepEqual(M.PUENTES, { A: 2, T: 2, G: 3, C: 3 });
  assert.deepEqual(M.complementaria(['A', 'T', 'G', 'C'], true), ['U', 'A', 'C', 'G']); assert.equal(M.puentesDe(['A', 'G', 'G', 'T']), 10);
  assert.equal(M.NAOH, 40); assert.equal(M.puentesHelice(10), 6); assert.equal(M.puentesHelice(3), 0);
  // Triestearina: 890 + 3 · 40 = 92 + 3 · 306 (docs/investigacion/biomoleculas-ideas-erroneas.md, tabla de casos).
  assert.equal(M.salDe(M.GRASO.estearico).M, 306); assert.equal(M.salDe(M.GRASO.estearico).f, 'C₁₈H₃₅O₂Na'); assert.equal(890 + 120, 92 + 3 * 306);
  for (const a of Object.values(M.GRASO)) assert.equal(M.masaGlicerido([a.M, a.M, a.M]) + 3 * 40, 92 + 3 * M.salDe(a).M, a.nombre);
  for (const a of M.MONO) { assert.equal(M.claseMono(a.c, a.pos), CLASE[a.nombre]); assert.equal(pesa(atomos(a.f)), 30 * a.c, a.nombre); }
  // La teoría no lleva a «Ahora tú» lo que su regla no enuncia.
  assert.deepEqual([...M.SOLO_PRACTICA].sort(), ['clase-monosacarido', 'jabon-desde-grasa', 'saponificacion-moles']);
  for (const [i, ts] of Object.entries(M.TIPOS_TEORIA)) { assert.ok(ts.length >= 3, i); for (const x of ts) assert.ok(!M.SOLO_PRACTICA.has(x)); }
});
test('casos.json: respuestas escritas a mano', () => {
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(texto(p), c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});
test('variedad: cada tipo llega a 8 casos distintos o más en «Ahora tú»', () => {
  for (const tipo of gen.TIPOS) { const v = new Set(Array.from({ length: 600 }, (_, s) => { const o = M.construir(tipo, M.crear(`v${s}`), 'ahoraTu'); return JSON.stringify([o.enunciado, o.pregunta, o.correcta, tipo === 'mayor-lambda' ? o.errores.map(e => e.texto) : 0]); })); assert.ok(v.size >= 8, `${tipo}: ${v.size}`); }
});
