// Prueba propia de «Electroquímica» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (120 semillas).
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a electrolizar ni a mezclar en casa.
// 3. Colores fijos por magnitud: potencial violeta, electrones turquesa, masa naranja, carga carmín, moles violeta; los
//    moles y un potencial nunca en el mismo ejercicio.
// 4. Predice, misiones y «En el mundo» rehechos aquí con una tabla propia (nada sale de los motores).
// 5. Ejemplos de nivel 3: cada alternativa numérica rehecha desde su error; la respuesta dice la letra de la correcta.
// 6. La letra correcta del nivel 3 se reparte: cada letra, una vez por idea (seis veces en la unidad).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./electroquimica.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

// Tabla propia (CRC, redondeada como en las academias): potencial de reducción, electrones por ion y masa molar.
const T = { K: [-2.93, 1, 39], Ca: [-2.87, 2, 40], Na: [-2.71, 1, 23], Mg: [-2.37, 2, 24], Al: [-1.66, 3, 27], Zn: [-0.76, 2, 65], Fe: [-0.44, 2, 56], Ni: [-0.25, 2, 58.7],
  Sn: [-0.14, 2, 119], Pb: [-0.13, 2, 207], H2: [0, 2, 2], Cu: [0.34, 2, 63.5], Ag: [0.8, 1, 108] };
const FAR = 96500, AGUA = -0.83, PH0 = 14 + Math.log10(3e-17) / 2;
const E = x => T[x][0], r2 = x => Math.round(x * 100) / 100 + 0, r3 = x => Math.round(x * 1000) / 1000 + 0;
const fem = (a, c) => r2(E(c) - E(a));
const masa = (x, Q) => r3(Q / FAR / T[x][1] * T[x][2]);
const zonaZn = (ph, e) => (e < (ph <= PH0 ? -0.76 : -0.76 - 0.0592 * (ph - PH0)) ? 'metal' : ph < PH0 ? 'ion' : 'hidroxido');

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 40) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'color', 'objeto', 'vista', 'tipo', 'electrodo', 'fuente'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => Ecuacion.texto([].concat(x));
const num = t => { const m = String(t).replace(/(\d)\s(\d{3})/g, '$1$2').match(/[−-]?\d+(?:,\d+)?/); return m ? Number(m[0].replace('−', '-').replace(',', '.')) : NaN; };

test('con calidad: 2 simulada, el validador no encuentra nada (120 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 120 }), []);
});

test('seis ideas en orden, con los ids de la propuesta, y la unidad completa', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['pila-galvanica', 'potencial-fem', 'espontaneidad', 'celda-electrolitica', 'electrolisis-faraday', 'pourbaix']);
  assert.equal(def.estado, 'completa');
  for (const i of def.ideas) assert.equal(i.ejemplos.length, 15, i.id);
});

test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a hacerlo en casa', () => {
  for (const idea of def.ideas) {
    const j = idea.juega;
    const vis = textos([idea.titulo, idea.pregunta, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda, idea.predice, idea.mira.pasos, idea.regla.texto,
      idea.regla.condicion, idea.regla.ecuacion, idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]);
    for (const t of vis) {
      assert.doesNotMatch(t, /_|\^|undefined|NaN|\[object/, `${idea.id}: «${t}»`);
      assert.doesNotMatch(t, /en (tu|la) casa|pruébalo|inténtalo/i, `${idea.id}: «${t}»`);
      assert.doesNotMatch(t, /[−+] [−+]\d/, `${idea.id}: dos signos seguidos en «${t}»`);
    }
  }
});

test('colores fijos por magnitud; moles y potencial nunca juntos', () => {
  const COLOR = { potencial: 'c-f', electrones: 'c-i', masa: 'c-o', carga: 'c-h', moles: 'c-f' };
  const juntar = (x, acc) => { if (Array.isArray(x)) x.forEach(y => juntar(y, acc)); else if (x && typeof x === 'object') { if (x.v && x.t !== undefined && x.m) acc.push(x); Object.values(x).forEach(y => juntar(y, acc)); } };
  for (const idea of def.ideas) {
    const grupos = [idea.lee, idea.predice, idea.mira.pasos, idea.regla, idea.mundo, ...idea.ejemplos, ...casos(idea.ahoraTu, 30), ...casos(idea.resuelve, 30)];
    for (const g of grupos) {
      const acc = []; juntar(g, acc);
      for (const x of acc) assert.equal(x.v, COLOR[x.m], `${idea.id}: «${x.t}» (${x.m}) en ${x.v}`);
      assert.ok(!(acc.some(x => x.m === 'moles') && acc.some(x => x.m === 'potencial')), `${idea.id}: moles y potencial en violeta en el mismo ejercicio`);
      for (const x of acc) if (/ V$/.test(x.t)) assert.equal(x.m, 'potencial', `«${x.t}»`);
      for (const x of acc) if (/ g$/.test(x.t)) assert.equal(x.m, 'masa', `«${x.t}»`);
      for (const x of acc) if (/ C$/.test(x.t)) assert.equal(x.m, 'carga', `«${x.t}»`);
    }
  }
});

test('Predice: cada correcta y cada distractor rehechos con la tabla propia', () => {
  const correcta = id => I(id).predice.opciones.find(o => o.correcta).texto;
  const valores = id => I(id).predice.opciones.map(o => o.texto);
  // Idea 2: Zn + 2 Ag⁺. Correcta 0,80 − (−0,76); multiplicar la plata, sumar, restar al revés.
  assert.equal(num(correcta('potencial-fem')), fem('Zn', 'Ag'));
  assert.deepEqual(valores('potencial-fem').map(num).sort(), [fem('Zn', 'Ag'), r2(2 * E('Ag') - E('Zn')), r2(E('Ag') + E('Zn')), -fem('Zn', 'Ag')].sort());
  // Idea 3: con el ácido (H⁺/H₂, 0 V) reacciona solo el metal de par más bajo que 0.
  assert.ok(fem('Zn', 'H2') > 0 && fem('Cu', 'H2') < 0);
  assert.equal(correcta('espontaneidad'), 'Solo el zinc');
  // Idea 4: en el cátodo se reduce lo de mayor potencial, el agua (−0,83) o el Na⁺ (−2,71).
  assert.ok(AGUA > E('Na'));
  assert.equal(correcta('celda-electrolitica'), 'Hidrógeno');
  // Idea 5: 9 650 C en serie: 0,1 mol de electrones; plata 10,8 g, cobre 3,175 g; z = 2 para la plata da 5,4 g.
  assert.equal(masa('Cu', 9650), 3.175);
  assert.equal(num(correcta('electrolisis-faraday')), masa('Ag', 9650));
  assert.deepEqual(valores('electrolisis-faraday').map(num).sort((a, b) => a - b), [3.175, r3(9650 / FAR / 2 * 108), 2 * 3.175, masa('Ag', 9650)].sort((a, b) => a - b));
  // Idea 6: la frontera Zn²⁺/Zn(OH)₂ no tiene electrones y está en un solo pH.
  assert.match(correcta('pourbaix'), /solo del pH/);
  assert.ok(Math.abs(PH0 - 5.74) < 0.01);
});

test('misiones: la de la fem solo la logra el par hierro-cobre; la del cobre, con 19 300 C', () => {
  const j2 = I('potencial-fem').juega, met = j2.controles[0].opciones.map(o => o.valor);
  for (const a of met) for (const b of met) assert.equal(j2.mision.logrado({ a, b }), a !== b && Math.abs(Math.abs(E(a) - E(b)) - 0.78) < 1e-9 && [a, b].sort().join() === 'Cu,Fe', `${a} ${b}`);
  const j5 = I('electrolisis-faraday').juega;
  for (let i = 1; i <= 10; i++) for (let t = 965; t <= 9650; t += 965) assert.equal(j5.mision.logrado({ i, t }), i * t === 19300, `${i} A ${t} s`);
  const j6 = I('pourbaix').juega;
  for (let ph = 0; ph <= 14; ph += 0.5) for (let k = -14; k <= 4; k++) assert.equal(j6.mision.logrado({ ph, e: k / 10 }), zonaZn(ph, k / 10) === 'hidroxido', `pH ${ph} E ${k / 10}`);
  const j4 = I('celda-electrolitica').juega;
  assert.ok(j4.mision.logrado({ fu: 'izq', on: 'si' }) && !j4.mision.logrado({ fu: 'der', on: 'si' }) && !j4.mision.logrado({ fu: 'izq', on: 'no' }));
});

test('ejemplos de nivel 3: alternativas numéricas rehechas desde su error', () => {
  const alts = (id, titulo) => { const e = I(id).ejemplos.find(x => x.titulo === titulo); assert.ok(e, titulo); return e.alternativas.map(num).sort((a, b) => a - b); };
  const orden = l => l.map(x => r3(x)).sort((a, b) => a - b);
  // Idea 2.
  assert.deepEqual(alts('potencial-fem', 'Magnesio y plata'), orden([fem('Mg', 'Ag'), 2 * E('Ag') - E('Mg'), E('Ag') + E('Mg'), -fem('Mg', 'Ag'), E('Ag')]));
  assert.deepEqual(alts('potencial-fem', 'El metal escondido'), orden([0.34 - 0.47, 0.34 + 0.47, 0.47 - 0.34, -0.47, 0.47]));
  assert.equal(r2(0.34 - 0.47), E('Pb'));
  assert.deepEqual(alts('potencial-fem', 'Aluminio y níquel'), orden([fem('Al', 'Ni'), 3 * E('Ni') - 2 * E('Al'), E('Ni') + E('Al'), -fem('Al', 'Ni'), 2 * fem('Al', 'Ni')]));
  assert.deepEqual(alts('potencial-fem', 'Dos pilas con el mismo ánodo'), orden([fem('Fe', 'Ag') - fem('Fe', 'Cu'), (2 * E('Ag') - E('Fe')) - fem('Fe', 'Cu'), fem('Fe', 'Cu') - fem('Fe', 'Ag'), E('Ag') + E('Cu'), fem('Fe', 'Ag')]));
  // Idea 5.
  const cu = masa('Cu', 4 * 4825);
  assert.deepEqual(alts('electrolisis-faraday', 'Un baño de cobre'), orden([cu, 2 * cu, 4 * cu, cu / 63.5, cu / 2]));
  const s = 2.7 / 27 * 3 * FAR / 10;
  assert.deepEqual(alts('electrolisis-faraday', 'Tiempo para el aluminio'), orden([s, s / 3, 2 * s / 3, s * 10, s / 60]));
  const cuS = masa('Cu', 21.6 / 108 * FAR);
  assert.deepEqual(alts('electrolisis-faraday', 'Plata y cobre en serie'), orden([cuS, 21.6, 2 * cuS, cuS / 2, 10.8]));
  assert.deepEqual(alts('electrolisis-faraday', 'El oxígeno del ánodo'), orden([38600 / FAR / 4 * 22.4, 38600 / FAR / 2 * 22.4, 38600 / FAR * 22.4, 38600 / FAR / 4 * 32, 38600 / FAR / 4 * 22.4 + 38600 / FAR / 2 * 22.4]));
  // Idea 6: la especie de cada punto, con el diagrama propio.
  assert.equal(zonaZn(12, -1), 'hidroxido');
  assert.equal(zonaZn(7, -0.2), 'hidroxido');
  assert.equal(zonaZn(3, -1), 'metal');
  assert.equal(zonaZn(12, 0), 'hidroxido');
});

test('la respuesta de cada nivel 3 dice la letra de la correcta, y las letras se reparten', () => {
  const cuenta = {};
  for (const idea of def.ideas) {
    const letras = [];
    for (const e of idea.ejemplos.filter(x => x.nivel === 3)) {
      const L = plano(e.respuesta).trim()[0], k = 'ABCDE'.indexOf(L);
      assert.ok(k >= 0, `${idea.id} «${e.titulo}»: la respuesta empieza por su letra`);
      assert.ok(plano(e.respuesta).includes(e.alternativas[k]), `${idea.id} «${e.titulo}»: la letra ${L} no es la de su valor`);
      letras.push(L); cuenta[L] = (cuenta[L] || 0) + 1;
    }
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], idea.id);
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('«Vale si» empieza por lo que tiene que cumplirse (minúscula, sin «vale»)', () => {
  for (const idea of def.ideas) assert.match(idea.regla.condicion, /^[a-záéíóúñ]/, idea.id);
  for (const idea of def.ideas) assert.doesNotMatch(idea.regla.condicion, /^vale/i, idea.id);
});

// Auditoría (10 dic 2026, rutinas/auditoria/quimica.electroquimica.md): cada corrección con su prueba.
const ej = (id, titulo) => I(id).ejemplos.find(e => e.titulo === titulo);
const explica = e => plano(e.solucion[e.solucion.length - 1].texto);
test('auditoría: las explicaciones de las secuencias V/F calzan con su error', () => {
  // Idea 1: VVV sale de llamar cátodo al electrodo de donde salen los electrones (con eso, las tres parecen ciertas).
  assert.match(explica(ej('pila-galvanica', 'Tres afirmaciones')), /cátodo es el electrodo de donde salen los electrones/);
  // Idea 3: restar al revés en los dos vasos daría FVV; FFV es el error en el primer vaso solo.
  assert.match(explica(ej('espontaneidad', 'Dos vasos cruzados')), /solo en el primer vaso/);
  // Idea 4: leer la escala al revés lleva al par más bajo, el potasio, no al calcio.
  const e15 = explica(ej('celda-electrolitica', 'Desde el agua')), letraDe = v => 'ABCDE'[ej('celda-electrolitica', 'Desde el agua').alternativas.indexOf(v)];
  assert.match(e15, new RegExp(`${letraDe('Potasio')}\\s*lee la escala al revés`));
  assert.doesNotMatch(e15, new RegExp(`${letraDe('Calcio')}\\s*lee la escala al revés`));
});

test('auditoría: notación presentada y hechos con cautela', () => {
  // [H⁺] se presenta antes de usarse (idea 6, Lee).
  const lee6 = I('pourbaix').lee.tarjetas.map(t => t.texto).join(' ');
  assert.match(lee6, /se escribe \[H⁺\]/);
  // El E° de una reacción se distingue del de un par en la regla de la idea 3.
  assert.equal(I('espontaneidad').regla.ecuacion[0].nota, 'reacción');
  assert.match(def.letras.E, /reacción/);
  // Idea 2, «En el mundo»: los relojes suelen usar pilas de óxido de plata, y el litio no es el más bajo de toda tabla.
  const m2 = I('potencial-fem').mundo.parrafos.join(' ');
  assert.doesNotMatch(m2, /relojes|el potencial de reducción más bajo/);
  // Idea 4: a 800 °C el sodio sale líquido; no «se deposita».
  assert.doesNotMatch(I('celda-electrolitica').juega.mision.texto, /deposit/);
});

test('auditoría: en las escalas con muchos pares, la flecha no lleva rótulo (se encimaba con las guías); el valor va en la lectura', () => {
  const sinRotulo = fig => fig.datos.elementos.filter(e => e.tipo === 'salto').every(e => !e.rotulo);
  assert.ok(sinRotulo(I('potencial-fem').juega.dibujo({ a: 'Zn', b: 'Cu' })));
  assert.ok(sinRotulo(I('espontaneidad').juega.dibujo({ met: 'Zn', ion: 'Cu' })));
  assert.ok(sinRotulo(def.laboratorio.find(m => m.id === 'escala-completa').dibujo({ met: 'Zn', ion: 'Cu' })));
  assert.match(plano(I('potencial-fem').juega.lectura({ a: 'Zn', b: 'Cu' })), /1,10 V/);
});

test('lector en frío, ronda 1: una sola convención espacial y datos que no regalan', () => {
  // La escala de potenciales se dibuja horizontal: los textos dicen derecha o izquierda, nunca arriba o abajo.
  for (const id of ['potencial-fem', 'espontaneidad', 'celda-electrolitica']) {
    const i = I(id), vis = textos([i.lee, i.juega.consigna, i.juega.voz, i.predice, i.mira.pasos, i.regla.texto, i.regla.voz, i.mundo, i.ejemplos]).join(' ');
    assert.doesNotMatch(vis, /más (arriba|abajo)|tan abajo|de arriba se|arriba el cobre|abajo el magnesio/, id);
  }
  // Idea 3: las dos flechas que llegan al 0 no llevan rótulo (se encimaban); los valores van en Mira.
  assert.ok(I('espontaneidad').regla.dibujo.datos.elementos.filter(e => e.tipo === 'salto').every(e => !e.rotulo));
  // Idea 1: el pie de «En el mundo» no dice a qué extremo va el zinc; el ejemplo del circuito no habla de un foco.
  assert.doesNotMatch(I('pila-galvanica').mundo.figura.datos.nombre, /extremo|plano/);
  assert.doesNotMatch(plano(ej('pila-galvanica', 'El circuito completo').enunciado), /foco/);
  // Idea 4: los Datos de «Pila y electrólisis» no traen los signos ya puestos; las barras dicen «grafito», no «C».
  assert.doesNotMatch(ej('celda-electrolitica', 'Pila y electrólisis').datos.map(plano).join(' '), /es el polo negativo|unido al polo negativo/);
  assert.equal(I('celda-electrolitica').juega.dibujo({ fu: 'izq', on: 'si' }).datos.izq.electrodo, 'grafito');
  // Idea 6: «En el mundo» dice qué es el diagrama del hierro; «Así se resuelve» de zonas da los puntos en la pregunta.
  assert.match(I('pourbaix').mundo.pregunta.texto, /armado como el del zinc/);
  for (let s = 0; s < 30; s += 3) {
    const r = I('pourbaix').resuelve.generar(s), t = plano(r.enunciado);
    if (/Dónde es estable/.test(t)) assert.match(t, /pH \d+ y [−+]?\d,\d+ V; .* o pH/, t);
  }
  // Idea 5: la regla dice qué son m y M.
  assert.match(I('electrolisis-faraday').regla.texto, /m es la masa y M, la masa molar/);
});
