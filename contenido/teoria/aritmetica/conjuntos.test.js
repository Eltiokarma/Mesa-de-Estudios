// Pruebas propias de la unidad Conjuntos (etapa 18): que cada letra lleve siempre su color (A naranja, B turquesa,
// C carmín, lo pedido violeta) y que ninguna figura use verde; que los diagramas y las tablas quepan en el lienzo sin
// rótulos encimados; que los ejemplos tipo examen tengan su correcta una sola vez y la letra bien dicha; que la mesa
// 3D de la Mesa 8 siga primera, con su id y sus ideas; y que la mesa de conteo reparta el universo sin perder a nadie.
// Las cuentas de los ejemplos se revisan al cargar (comprobar); los ejercicios generados los revisa
// plantillas/conjuntos-practica/generador.test.js con cálculo independiente.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const R = require('../../../nucleo/kit/piezas/rm-pruebas.js');
const def = require('./conjuntos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const COLOR = { A: 'c-o', B: 'c-i', C: 'c-h' };
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : '') : String(x === undefined || x === null ? '' : x));

// Todas las figuras de la unidad: { donde, pieza, datos, estado }.
function figuras(semillas = 60) {
  const out = [], add = (donde, pieza, dib) => { if (dib && dib.datos) out.push({ donde, pieza: dib.pieza || pieza, datos: dib.datos, estado: dib.estado || {} }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, p, idea.predice.dibujo);
    add(`${idea.id} revelar`, p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    add(`${idea.id} regla`, p, idea.regla.dibujo);
    for (const [i, e] of idea.ejemplos.entries()) add(`${idea.id} ejemplo ${i + 1}`, p, e.figura);
    for (let s = 0; s < semillas; s++) {
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, idea.ahoraTu.generar(s).dibujo);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, idea.resuelve.generar(s).dibujo);
    }
  }
  for (const m of def.laboratorio) {
    if (m.id === 'espacio-3d') continue;
    const base = Teoria.inicio(m), casos = Teoria.grilla(m.controles || []);
    for (let i = 0; i < casos.length; i += Math.max(1, Math.floor(casos.length / 200))) add(`mesa ${m.id} ${JSON.stringify(casos[i])}`, m.pieza, m.dibujo(Object.assign({}, base, casos[i])));
  }
  return out;
}
const FIGS = figuras();
const svg = f => Kit.piezas[f.pieza].dibujar(f.datos, f.estado);

test('Conjuntos: seis ideas en el orden de la propuesta, 15 ejemplos cada una (5 por nivel)', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['pertenencia', 'potencia', 'operaciones', 'conteo', 'tres-grupos', 'cartesiano']);
  for (const i of def.ideas) for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
});

test('Conjuntos: la mesa 3D de la Mesa 8 sigue primera, con su id, su pieza y sus ideas', () => {
  assert.equal(def.laboratorio[0].id, 'espacio-3d');
  assert.equal(def.laboratorio[0].pieza, 'ari-conjuntos-3d');
  assert.deepEqual(def.laboratorioIdeas['espacio-3d'], ['pertenencia', 'conteo', 'potencia', 'cartesiano']);
  for (const r of ['/nucleo/conjuntos3d.js', '/nucleo/kit/piezas/ari-conjuntos-3d.js']) assert.ok(def.requiere.includes(r), r);
});

test('Conjuntos: cada letra pintada lleva su color (o violeta si es la respuesta), y ninguna figura usa verde', () => {
  const revisa = (donde, x) => {
    if (Array.isArray(x)) return x.forEach(y => revisa(donde, y));
    // Una respuesta que es un conjunto (A ∪ B = B) va en violeta, el color de lo que se pide.
    if (x && typeof x === 'object' && x.v && COLOR[x.t] && x.v !== 'c-f') assert.equal(x.v, COLOR[x.t], `${donde}: ${x.t} en ${x.v}`);
  };
  for (const idea of def.ideas) {
    for (const l of idea.juega.leyenda) revisa(`${idea.id} leyenda`, l.s);
    for (const p of idea.mira.pasos) revisa(`${idea.id} mira`, p.ecuacion);
    revisa(`${idea.id} regla`, idea.regla.ecuacion);
    for (let s = 0; s < 400; s++) {
      const a = idea.ahoraTu.generar(s), r = idea.resuelve.generar(s);
      revisa(`${idea.id} ahora tú ${s}`, [a.pregunta, a.solucion.texto, a.solucion.ecuacion || []]);
      revisa(`${idea.id} resuelve ${s}`, [r.enunciado, r.respuesta, ...r.pasos.map(p => [p.texto, p.ecuacion || []])]);
    }
  }
  for (const f of FIGS) assert.ok(!/var\(--c-d\)/.test(svg(f)), `${f.donde}: verde`);
});

// El rectángulo del universo de arit-venn va a 3 del borde (su grosor llega justo ahí): el margen aquí es 3.
test('Conjuntos: los diagramas, las tablas y la feria caben en el lienzo, sin rótulos encimados', () => {
  assert.ok(FIGS.length > 150, `${FIGS.length} figuras`);
  for (const f of FIGS) {
    const s = svg(f), alto = R.altoDe(s);
    assert.ok(!/NaN|undefined|Infinity/.test(s), f.donde);
    const bs = R.cajas(s), txt = bs.filter(b => b.tag === 'text');
    for (const b of bs) assert.ok(b.x0 >= 2.99 && b.x1 <= 317.01 && b.y0 >= 2.99 && b.y1 <= alto - 2.99, `${f.donde}: ${b.tag} ${b.txt || ''} fuera`);
    // Las listas, con holgura de 4 a cada lado (las iniciales de una lonchera, «N P», van juntas a propósito): el ancho medido se queda corto con las cifras tabulares (la lista de una zona del
    // diagrama se veía pegada a la de al lado con 4 de separación medida).
    const ancho = b => Object.assign({}, b, { x0: b.x0 - 4, x1: b.x1 + 4 });
    for (let i = 0; i < txt.length; i++) for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(...(txt[i].txt.length > 2 && txt[j].txt.length > 2 ? [ancho(txt[i]), ancho(txt[j])] : [txt[i], txt[j]])), `${f.donde}: «${txt[i].txt}» pisa «${txt[j].txt}»`);
  }
});

test('Conjuntos: los ejemplos tipo examen tienen su correcta una vez, la letra bien dicha y cada otra letra explicada', () => {
  const cuenta = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const idea of def.ideas) for (const e of idea.ejemplos.filter(x => x.nivel === 3)) {
    const letra = e.respuesta[0].negrita, k = 'ABCDE'.indexOf(letra);
    assert.ok(k >= 0, e.titulo);
    assert.equal(plano(e.respuesta.slice(2)), e.alternativas[k], e.titulo);
    assert.equal(new Set(e.alternativas).size, 5, e.titulo);
    const explicadas = e.solucion.flatMap(l => (Array.isArray(l.texto) ? l.texto : [])).filter(x => x && x.negrita).map(x => x.negrita);
    assert.deepEqual(explicadas.sort(), 'ABCDE'.split('').filter(x => x !== letra), e.titulo);
    cuenta[letra]++;
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('Conjuntos: la mesa de conteo reparte U en cuatro regiones que suman n(U), o dice por qué no se puede', () => {
  const m = def.laboratorio.find(x => x.id === 'conteo-universo'), base = Teoria.inicio(m);
  for (const v of Teoria.grilla(m.controles)) {
    const w = Object.assign({}, base, v), d = m.dibujo(w).datos.regiones, lec = plano(m.lectura(w));
    const x = Math.min(w.x, w.a, w.b);
    if (w.a + w.b - x > w.u) { assert.match(lec, /más que/); continue; }
    // La región de afuera lleva su nombre («ninguno: 3»): un número suelto en la esquina no decía qué contaba.
    assert.match(d[''], /^ninguno: \d+$/);
    assert.equal(+d.A + +d.AB + +d.B + +d[''].replace('ninguno: ', ''), w.u, JSON.stringify(w));
    assert.equal(+d.A + +d.AB, w.a); assert.equal(+d.B + +d.AB, w.b);
  }
});

// ---------- Correcciones de la auditoría y del lector en frío (23 dic) ----------
const textoDe = x => plano(x).replace(/\u00a0/g, ' ');
const idea = id => def.ideas.find(i => i.id === id);

test('Conjuntos: la Predice 1 y el glosario no adelantan que los repetidos cuentan una vez', () => {
  const p = idea('pertenencia').predice;
  assert.doesNotMatch(p.datos.join(' '), /distint/);
  assert.match(p.datos.join(' '), /n\(B\)/);
  const card = def.glosario.find(g => g.termino === 'cardinal');
  assert.doesNotMatch(card.simple, /distint/);
  for (const e of card.ejemplos) { const m = e.match(/\{([^}]*)\}/); if (m) { const xs = m[1].split(';').map(t => t.trim()); assert.equal(new Set(xs).size, xs.length, e); } }
  // Y el de «par ordenado» no responde la Predice 6 (¿es lo mismo en otro orden?).
  assert.doesNotMatch(def.glosario.find(g => g.termino === 'par ordenado').ejemplos.join(' '), /≠/);
});

test('Conjuntos: las iniciales de frutas, platos y bebidas no repiten ninguna letra de la unidad', () => {
  // La P es de P(A); a, b, c y d son las de los pares (a; b) y (c; d); A, B, C, U y x ya tienen dueño.
  const tomadas = new Set([...Object.keys(def.letras), 'c', 'd']);
  const e = idea('potencia');
  const frutas = [e.predice.dibujo, e.regla.dibujo, { datos: e.mira.datos }, e.lee.tarjetas[0].dibujo].flatMap(d => d.datos.frutas.map(f => f.t));
  for (const f of frutas) assert.ok(!tomadas.has(f), `fruta ${f}`);
  assert.equal(new Set(e.predice.dibujo.datos.frutas.map(f => f.t)).size, 5);
  const c = idea('cartesiano');
  for (const v of Teoria.grilla(c.juega.controles)) {
    const d = c.juega.dibujo(Object.assign({}, Teoria.inicio(c.juega), v)).datos;
    const nombres = [...d.columnas, ...d.filas.map(f => f[0])].map(x => x.t).filter(Boolean);
    const ini = nombres.map(t => t[0]);
    assert.equal(new Set(ini).size, ini.length, nombres.join(' '));
    for (const i of ini) assert.ok(!tomadas.has(i), `inicial ${i} de ${nombres.join(' ')}`);
  }
});

test('Conjuntos: en el juego de las loncheras, «Lonchera k» es la k-ésima del dibujo y la misión no viene cumplida', () => {
  const j = idea('potencia').juega, base = Teoria.inicio(j);
  for (const v of Teoria.grilla(j.controles)) {
    const w = Object.assign({}, base, v), ls = j.dibujo(w).datos.loncheras, k = ls.findIndex(l => l.marco);
    assert.equal(k + 1, Math.min(w.i, ls.length), JSON.stringify(w));
    assert.equal(ls.length, 2 ** w.k);
    assert.match(textoDe(j.lectura(w)), new RegExp(`hay ${2 ** w.k} loncheras`));
  }
  assert.equal(j.mision.logrado(base), false);
  assert.equal(j.mision.logrado({ k: 3, i: 1 }), true);
  assert.deepEqual(j.dibujo({ k: 3, i: 1 }).datos.loncheras[0].frutas, []);
});

test('Conjuntos: la regla de tres conjuntos no trae letras sin dueño y la del producto no se contradice', () => {
  const r = idea('tres-grupos').regla.dibujo.datos.regiones;
  for (const t of Object.values(r)) assert.doesNotMatch(String(t), /[a-z]/, `región «${t}»`);
  assert.deepEqual(r, { AB: String(8 - 3), AC: String(7 - 3), BC: String(5 - 3), ABC: '3' });
  assert.doesNotMatch(idea('cartesiano').regla.condicion, /son distintos/);
  // La misión del juego de tres conjuntos dice qué región es, sin «solo en ajedrez y teatro».
  assert.doesNotMatch(idea('tres-grupos').juega.mision.texto, /solo en/);
  assert.match(idea('tres-grupos').juega.consigna, /A y B, 6; A y C, 5; B y C, 4/);
});

test('Conjuntos: los retos de la mesa de conteo no escriben la fórmula que la Predice 4 pregunta', () => {
  const m = def.laboratorio.find(x => x.id === 'conteo-universo');
  for (const r of m.invitaciones.slice(0, 2)) assert.doesNotMatch(r.bien, /n\(A\) \+ n\(B\)/, r.bien);
});

test('Conjuntos: la mesa 3D escribe con «;» y cada reto se cumple con su testigo guardado, y no antes', () => {
  const m = def.laboratorio[0], base = Teoria.inicio(m);
  for (const r of m.invitaciones) {
    for (const t of [r.texto, r.bien, r.pista]) assert.doesNotMatch(t, /\([^)]*,[^)]*\)|\{[^}]*,[^}]*\}/, t);
    assert.equal(r.logrado(base, []), false, `«${r.texto}» no viene cumplido`);
    const ult = r.testigo[r.testigo.length - 1];
    assert.equal(r.logrado(ult, []), false, `«${r.texto}» pide guardar`);
    assert.equal(r.logrado(ult, r.testigo), true, `«${r.texto}» se cumple con su testigo`);
  }
  for (const v of Teoria.grilla(m.controles)) assert.doesNotMatch(textoDe(m.lectura(Object.assign({}, base, v))), /\([^)]*,[^)]*\)|\{[^}]*,[^}]*\}/);
  assert.match(m.invitaciones[2].texto, /\(3; x; calle\)/);
});

test('Conjuntos: cada «En el mundo» cita una fuente leída, y su pregunta tiene una sola correcta con las cuentas bien', () => {
  // Regla de Gerson (23 dic): un dato sin fuente se quita. Salieron Spotify, Dean (NCBI), Meta y Hunt, que no se pudieron
  // leer; quedan fuentes abiertas y leídas: GitHub (docs, OpenSesame, W3C, borrador de GeoJSON), MacTutor y la SEP.
  const leidas = /GitHub Docs|samy\.pl\/opensesame|MacTutor|Stanford Encyclopedia|w3c\/csswg-drafts|geojson\/draft-geojson/;
  for (const i of def.ideas) {
    assert.match(i.mundo.fuente, leidas, `${i.id}: ${i.mundo.fuente}`);
    assert.doesNotMatch(textoDe([i.mundo.hecho, i.mundo.parrafos, i.mundo.fuente].flat().join(' ')), /Spotify|Meta |NCBI|Hunt|Lima/);
    assert.equal(i.mundo.pregunta.opciones.filter(o => o.correcta).length, 1, i.id);
  }
  const op = (id, k) => idea(id).mundo.pregunta.opciones.find(o => o.id === k).texto;
  assert.equal(op('pertenencia', 'c'), `${new Set(['Ana', 'Beto', 'Ceci']).size} visitantes`);
  assert.equal(op('pertenencia', 'rep'), `${4 + 2 + 1} visitantes`);
  assert.equal(op('potencia', 'c'), String(2 ** 10));
  // Carroll: 40 alumnos, fútbol 22, vóley 15, los dos 7.
  const [u, f, v, x] = [40, 22, 15, 7];
  assert.equal(op('conteo', 'c'), String(u - (f + v - x)));
  assert.equal(op('conteo', 'suma'), String(u - f - v));
  assert.equal(op('conteo', 'fila'), String(u - f));
  assert.match(idea('conteo').mundo.pregunta.opciones.find(o => o.id === 'fila').siFuera, new RegExp(`${v - x} de ellos`));
  // Venn: la zona de A fuera de B es A − B. Colores: magenta (255; 0; 255) está en R y en Z, y no en V.
  assert.match(op('operaciones', 'c'), /^A − B/);
  const magenta = [255, 0, 255], en = magenta.map(n => n > 0);
  assert.deepEqual(en, [true, false, true]); assert.match(op('tres-grupos', 'c'), /^R ∩ Z, sin V/);
});

test('Conjuntos: «Ahora tú» no pide lo mismo que «Así se resuelve» cuando el tipo tiene variantes', () => {
  const M = require('../../../plantillas/conjuntos-practica/motor.js');
  const SIN_VARIANTES = new Set(['subconjuntos', 'afirmaciones', 'inclusion', 'carroll']);
  let comparados = 0;
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const tipo = M.TIPOS_POR_IDEA[i.id][s % 3];
    if (SIN_VARIANTES.has(tipo)) continue;
    const r = textoDe(i.resuelve.generar(s).enunciado), a = textoDe(i.ahoraTu.generar(s).pregunta);
    // La pregunta (lo que va después del último punto del enunciado) o la forma del enunciado cambian.
    const forma = t => t.replace(/−?\d+/g, '#').replace(/\{[^}]*\}/g, '{…}').replace(/\b(lápiz|regla|borrador|tijera|goma|compás|plumón|naranja|plátano|manzana|lúcuma|tuna|mandarina|pera)\b/g, '@');
    assert.notEqual(forma(a), forma(r), `${i.id} s${s} (${tipo}): «${a}»`);
    comparados++;
  }
  assert.ok(comparados > 700);
  // Las tarjetas de tres conjuntos de nivel 2 y 3 que no traían dibujo, ahora con su diagrama (sin la respuesta).
  for (const t of ['Solo en un aro', 'Solo ajedrez']) {
    const e = idea('tres-grupos').ejemplos.find(x => x.titulo === t);
    assert.ok(e.figura && e.figura.pieza === 'arit-venn', t);
    assert.equal(Object.values(e.figura.datos.regiones).filter(x => x === '?').length, 1);
    assert.ok(!Object.values(e.figura.datos.regiones).includes(String(t === 'Solo ajedrez' ? 14 : 10)));
  }
});

// Segunda lectura en frío (23 dic): pistas que casi dictaban la respuesta, palabras comunes subrayadas como glosario,
// dibujos sin leyenda y tarjetas que dependían de otra.
test('Conjuntos: correcciones de la segunda lectura en frío', () => {
  const svg = d => require('../../../nucleo/kit/piezas/' + (d.pieza.id || d.pieza) + '.js').dibujar(d.datos, d.estado || {});
  const pieza = d => (d.pieza && d.pieza.dibujar ? d.pieza.dibujar(d.datos, d.estado || {}) : svg(d));
  // Las pistas de la Predice no traen los números ni la respuesta de la pregunta.
  assert.ok(!/\d/.test(idea('conteo').predice.voz));
  assert.ok(!/centro|\d/.test(idea('tres-grupos').predice.voz));
  assert.ok(!/\b6\b|Gana/.test(idea('operaciones').predice.voz));
  // Operaciones, Predice: las bolillas van sin la marca de cada premio; el Lee sí las trae, con su leyenda.
  assert.ok(idea('operaciones').predice.dibujo.datos.bolillas.every(b => !b.marcas));
  assert.match(textoDe(idea('operaciones').lee.tarjetas[0].dibujo.datos.nota), /cuadrado: par · círculo: múltiplo de 3/);
  for (const [id, re] of [['conteo', /cuadrado: fútbol · círculo: vóley/], ['tres-grupos', /triángulo: teatro/]]) assert.match(JSON.stringify(idea(id).lee.tarjetas[0].dibujo.datos.nota), re);
  // Potencia: el selector dice «Lonchera número» y la Predice no pone «?» bajo las loncheras.
  assert.equal(idea('potencia').juega.controles[1].etiqueta, 'Lonchera número');
  assert.ok(idea('potencia').predice.dibujo.datos.loncheras.every(l => l.rotulo === undefined));
  // Palabras del glosario de otros temas que aquí irían en sentido común: no aparecen en lo que lee el alumno.
  const todo = JSON.stringify(def.ideas.map(i => [i.lee, i.juega && i.juega.consigna, i.predice, i.mira, i.regla, i.mundo, i.ejemplos]));
  for (const re of [/\bmuestran?\b/, /a diferencia de/, /\bpropia\b/, /su total\b/]) assert.ok(!re.test(todo), String(re));
  const M = require('../../../plantillas/conjuntos-practica/motor.js');
  for (const id of ['conteo', 'tres-grupos']) for (let s = 0; s < 60; s++) for (const m of ['resuelve', 'ahoraTu']) assert.ok(!/\bmuestra\b|su total\b/.test(JSON.stringify(idea(id)[m].generar(s))), `${id} ${m} ${s}`);
  // Venn, «En el mundo»: avisa que la sombra de Venn es al revés que el violeta del juego.
  assert.match(idea('operaciones').mundo.parrafos[1], /al revés que en el juego/);
  // GeoJSON: la pregunta pide leer la latitud en el segundo lugar; el texto no trae la respuesta.
  const g = idea('cartesiano').mundo;
  assert.match(g.pregunta.texto, /latitud −12/);
  assert.equal(g.pregunta.opciones.find(o => o.correcta).texto, 'La primera: su segundo número es −12');
  assert.ok(!/primera|segundo número/.test(g.parrafos.join(' ')));
  assert.match(idea('tres-grupos').mundo.pregunta.texto, /Z, por la z de azul/);
  // Tarjetas: ninguna depende de otra; la de los varones trae su tabla, sin la respuesta.
  for (const i of def.ideas) for (const e of i.ejemplos) assert.ok(!/mismo diagrama|mismo club/.test(textoDe(e.enunciado)) || e.figura || /club/.test(textoDe(e.enunciado)), e.titulo);
  assert.ok(!def.ideas.some(i => i.ejemplos.some(e => /Con el mismo diagrama/.test(textoDe(e.enunciado)))));
  const var_ = idea('conteo').ejemplos.find(e => e.titulo === 'Dos datos cruzados');
  assert.ok(var_.figura && var_.figura.datos.filas.length === 3);
  assert.deepEqual(var_.figura.datos.filas.flat().filter(x => /^\d+$/.test(x)).sort(), ['15', '22', '40', '6']);
  assert.equal(var_.figura.datos.filas.flat().filter(x => x === '?').length, 1);
  const nin = idea('conteo').ejemplos.find(e => e.titulo === 'Los que no están');
  assert.match(textoDe(nin.enunciado), /18 están solo en danza, 7 solo en teatro y 5 en los dos/); assert.equal(40 - (18 + 7 + 5), 10);
  // El dato de MININO y el de la lista con repetidos de «Ahora tú» no dicen «distintos» ni «repetido».
  assert.ok(!/distint|repetid/.test(JSON.stringify(idea('pertenencia').ejemplos.find(e => /MININO/.test(textoDe(e.enunciado))).datos)));
  let listas = 0;
  for (let s = 0; s < 200; s++) { const a = idea('pertenencia').ahoraTu.generar(s); if (/tómbola escribió/.test(textoDe(a.pregunta))) { listas++; assert.ok(!/distint|repetid/.test(JSON.stringify(a.datos)), `s${s}`); } }
  assert.ok(listas > 10);
  // Tres conjuntos: el dato es el de lo que se pide, y «Ahora tú» no pregunta «solo en A» (se lee directo).
  for (let s = 0; s < 200; s += 3) {
    const a = idea('tres-grupos').ahoraTu.generar(s), q = textoDe(a.pregunta), d = JSON.stringify(a.datos);
    assert.ok(!/solo en A\?/.test(q), q);
    if (/n\(A\)\?/.test(q)) assert.ok(!/Exactamente dos/.test(d), `s${s}`);
  }
  // La tabla del Mira de cartesiano no reserva una fila vacía.
  assert.equal(idea('cartesiano').mira.datos.filasMax, undefined);
  // En el resuelto de las tarjetas con alternativas, «La opción B…; la C…».
  const con = def.ideas.flatMap(i => i.ejemplos).filter(e => e.alternativas);
  assert.ok(con.length >= 12);
  for (const e of con) assert.match(textoDe(e.solucion[e.solucion.length - 1].texto), /^La opción [A-E] .*; la [A-E] /, e.titulo);
});
