// Prueba propia de «Líquidos, sólidos y cambios de estado» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (400 semillas).
// 2. Ningún texto visible trae «_», «^» ni «undefined»; nada invita a calentar un recipiente cerrado; el signo menos es «−».
// 3. Colores fijos por magnitud: P naranja, T carmín, átomos de la celda turquesa, moles violeta (un solo ejemplo); las
//    lupas pintan con la paleta de elementos, sin colores de variable.
// 4. Predice, «En el mundo» y misiones rehechos aparte, con un Antoine propio y la ley de Jurin escrita aquí.
// 5. Cuentas de los ejemplos rehechas aparte (celdas, subidas, ebulliciones y humedades).
// 6. El glosario de cada idea no trae la respuesta de su Predice; «En el mundo» usa números propios.
// 7. Las figuras de quim-liquidos de la unidad caben y no se pisan; las partículas de cada lupa no se pisan.
// 8. Juliaca siempre con unos 0,62 atm (471 mmHg); el «Vale si» empieza por lo que tiene que cumplirse.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./liquidos-y-solidos.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Kit = require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));
const PZ = Kit.piezas['quim-liquidos'];

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 60) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'e', 'el', 'estilo', 'color', 'objeto', 'vista', 'tipo', 'atomos', 'especies', 'liquido', 'sustancia', 'modo', 'nombre', 'red'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => textos(x).join('');
const visibleDe = idea => {
  const j = idea.juega;
  return textos([idea.titulo, idea.pregunta, idea.aprendizaje, idea.actividad, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda,
    idea.predice.pregunta, idea.predice.datos, idea.predice.opciones, idea.predice.coincide, idea.predice.noCoincide, idea.mira.pasos, idea.regla.texto, idea.regla.condicion, idea.regla.ecuacion,
    idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]);
};
// Antoine propio (mmHg, °C): agua de 1 a 100 °C y de 99 a 374 °C; etanol de −57 a 80 °C (las tablas de uso común).
const antoine = ([A, B, C], t) => 10 ** (A - B / (C + t));
const AG = [8.07131, 1730.63, 233.426], AG2 = [8.14019, 1810.94, 244.485], ET = [8.20417, 1642.89, 230.3];
const pAgua = t => antoine(t > 100 ? AG2 : AG, t);
const tAgua = p => { let a = 0, b = 150; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (pAgua(m) < p) a = m; else b = m; } return (a + b) / 2; };
const tEtanol = p => { let a = -50, b = 100; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (antoine(ET, m) < p) a = m; else b = m; } return (a + b) / 2; };
const num = t => Number(String(t).replace(/^[^\d−-]*/, '').replace(/\s/g, '').replace('−', '-').replace(/,/, '.').replace(/[^\d.-].*$/, ''));

test('con calidad: 2 simulada, el validador no encuentra nada (400 semillas)', () => {
  const cat = require(path.join(RAIZ, 'catalogo/cursos/quimica.json')), u = cat.unidades.find(x => x.id === def.unidad);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 400 }), []);
});

test('ningún texto visible trae «_», «^», «undefined» ni guion como signo menos; nada invita a calentar un recipiente cerrado', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.ok(!/[_^]|undefined|NaN/.test(t), `${idea.id}: «${t}»`);
    assert.ok(!/(^|[\s(])-\d/.test(t), `${idea.id}: guion como signo menos en «${t}»`);
    assert.ok(!/(calienta|calentar)[^.]*(cerrad|tapad|herm)/i.test(t) && !/(cerrad|tapad)[^.]*(calienta|calentar|al fuego)/i.test(t), `${idea.id}: «${t}»`);
  }
  for (const g of def.glosario) for (const t of textos([g.simple, g.def, g.ejemplos])) assert.ok(!/[_^]/.test(t), `glosario ${g.termino}: «${t}»`);
});

test('colores fijos por magnitud; las lupas con la paleta de elementos', () => {
  const MAG = { 'c-o': 'presión', 'c-h': 'temperatura', 'c-i': 'átomos de la celda', 'c-f': 'moles' };
  const nodos = [];
  const juntar = x => { if (Array.isArray(x)) x.forEach(juntar); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && /^c-/.test(x.v)) nodos.push(x); Object.values(x).forEach(juntar); } };
  for (const idea of def.ideas) juntar([idea.juega.leyenda, idea.predice, idea.mira.pasos, idea.regla.ecuacion, idea.ejemplos, casos(idea.ahoraTu, 30), casos(idea.resuelve, 12), idea.juega.lectura(Teoria.inicio(idea.juega))]);
  for (const n of nodos) {
    assert.ok(MAG[n.v], `color sin papel: ${n.v} «${n.t}»`);
    if (n.m) assert.equal(n.m, MAG[n.v], `«${n.t}»: ${n.m} con ${n.v}`);
  }
  // Moles violeta: solo en un ejemplo de la idea 6 (el violeta no tiene otro papel).
  const violetas = def.ideas.filter(i => JSON.stringify(i.ejemplos).includes('"c-f"')).map(i => i.id);
  assert.deepEqual(violetas, ['gas-humedo']);
  for (const idea of def.ideas) for (const fig of [idea.predice.dibujo, idea.predice.revelar]) {
    if (fig.pieza !== 'quim-particulas') continue;
    for (const a of Object.values(fig.datos.atomos)) assert.ok(a.el && !a.color, `${idea.id}: átomo con color de variable`);
  }
});

test('Predice, «En el mundo» y misiones, rehechos aparte', () => {
  const P = def._probar;
  // Idea 4: la presión de vapor a 25 °C es la misma en los dos frascos (Antoine propio).
  assert.ok(Math.abs(P.PV25 - pAgua(25)) < 0.06, `${P.PV25}`);
  // Idea 6: 60 % de 23,7 mmHg a 25 °C son unos 14,2 mmHg, más de lo que cabe a 15 °C: rocío.
  assert.ok(Math.abs(P.P6.pv - 0.6 * pAgua(25)) < 0.06 && P.P6.pv > pAgua(15), JSON.stringify(P.P6));
  // Idea 3: h · r del agua con γ = 0,0728 N/m, ρ = 998 kg/m³ y g = 9,81 m/s²; la mitad del radio, el doble de subida.
  const k = 2 * 0.0728 / (998 * 9.81) * 1000 * 1000;
  assert.ok(Math.abs(P.KAG - k) < 1e-9 && Math.abs(P.subida(0.5) - 2 * P.subida(1)) < 1e-9);
  const mis3 = I('capilaridad').juega.mision.logrado;
  assert.ok(mis3({ r: 0.5 }) && !mis3({ r: 2 }) && !mis3({ r: 1 }));
  // Idea 4: la misión de 90 °C se cumple con unos 525 mmHg.
  const mis4 = I('presion-vapor').juega.mision.logrado;
  assert.ok(mis4({ p: 530 }) && Math.abs(tAgua(525) - 90) < 0.1 && !mis4({ p: 760 }));
  // Idea 5: el CO₂ es líquido a 20 °C desde unas 57 atm (presión de vapor del CO₂ a 20 °C: 57,3 bar, NIST).
  const mis5 = I('diagrama-fases').juega.mision.logrado;
  assert.ok(mis5({ t: 20, p: 60 }) && !mis5({ t: 20, p: 50 }) && !mis5({ t: -40, p: 5 }));
  // Idea 6: 6 moléculas de 1,75 mmHg con 17,5 mmHg que caben: 60 %.
  assert.ok(Math.abs(P.KV * 6 / (P.KV * 10) - 0.6) < 1e-12 && Math.abs(P.KV * 10 - pAgua(20)) < 0.06);
  // Idea 2: la misión pide la red de 2 átomos por celda (8 · 1/8 + 1).
  const mis2 = I('cristales').juega.mision.logrado;
  assert.ok(mis2({ red: 'bcc' }) && !mis2({ red: 'cs' }) && !mis2({ red: 'fcc' }));
  // «En el mundo»: el GLP (0,5 g/mL contra PM/RT del propano a 20 °C), el autoclave (presión de vapor a 121 °C) y el aliento.
  assert.equal(P.GLP.veces, Math.round(500 / (44 / (0.082 * 293)) / 10) * 10);
  assert.ok(Math.abs(P.AUTO.p - pAgua(121)) < 2 && Math.abs(P.AUTO.p / 760 - 2) < 0.05);
  assert.ok(Math.abs(P.ALIENTO.pv - pAgua(35)) < 0.5);
  // Las preguntas de «En el mundo» usan números propios: ninguno es la respuesta de la Predice ni de la misión de su idea.
  for (const idea of def.ideas) {
    const m = plano(idea.mundo.pregunta), ok = plano(idea.predice.opciones.find(o => o.correcta).texto);
    assert.ok(!m.includes(ok), `${idea.id}: «En el mundo» repite la Predice`);
  }
});

test('cuentas de los ejemplos, rehechas aparte', () => {
  const E = id => I(id).ejemplos, resp = e => plano(e.respuesta);
  // Celdas: esquina 1/8, arista 1/4, cara 1/2, centro 1.
  assert.match(resp(E('cristales')[0]), /1 átomo/);
  assert.match(resp(E('cristales')[5]), /3 átomos/);                 // 8/8 + 4/2
  assert.match(resp(E('cristales')[7]), /4.*4/);                      // NaCl: 8/8 + 6/2 y 12/4 + 1
  assert.match(resp(E('cristales')[10]), /ZnS$/);                     // 8/8 + 6/2 = 4 S, 4 Zn
  assert.match(resp(E('cristales')[12]), /CaF₂$/);                    // 4 Ca, 8 F
  assert.match(resp(E('cristales')[13]), /8 átomos/);                 // 8/8 + 12/4 + 6/2 + 1
  // Subidas: h · r constante.
  assert.equal(num(resp(E('capilaridad')[0])), 25 * 0.6 / 0.3);
  assert.equal(num(resp(E('capilaridad')[5])), 16 * 0.9 / 0.3);
  assert.ok(Math.abs(num(resp(E('capilaridad')[6])) - 40 * 0.4 / 10) < 1e-9);
  assert.match(resp(E('capilaridad')[11]), new RegExp(`${30 * 0.5 / 1.5} mm`));
  // Ebulliciones: con el Antoine propio.
  const t = e => num(resp(e).replace(/^[^\d]*/, ''));
  assert.equal(t(E('presion-vapor')[2]), Math.round(tAgua(0.53 * 760)));
  assert.equal(t(E('presion-vapor')[5]), Math.round(tAgua(1.5 * 760)));
  assert.equal(t(E('presion-vapor')[6]), Math.round(tAgua(0.66 * 760)));
  assert.equal(t(E('presion-vapor')[9]), Math.round(tAgua(570) - tAgua(0.62 * 760)));
  assert.match(resp(E('presion-vapor')[11]), new RegExp(`${Math.round(tAgua(1.8 * 760))} °C`));
  assert.match(resp(E('presion-vapor')[13]), new RegExp(`${Math.round(tAgua(0.42 * 760))} °C`));
  assert.ok(tEtanol(0.62 * 760) < tAgua(0.62 * 760));
  // Humedades.
  const pv1 = x => Math.round(pAgua(x) * 10) / 10;
  assert.equal(num(resp(E('gas-humedo')[0])), Math.round(100 * 8.8 / pv1(20)));
  assert.ok(Math.abs(num(resp(E('gas-humedo')[1])) - (760 - pv1(20))) < 0.06);
  assert.equal(num(resp(E('gas-humedo')[5])), Math.round(100 * Math.round(pv1(30) * 4) / 10 / pv1(20)));
  // Moles de oxígeno seco: (760 − P_vapor a 27 °C)/760 · 0,25 / (0,082 · 300).
  const n = (760 - pv1(27)) / 760 * 0.25 / (0.082 * 300);
  assert.match(resp(E('gas-humedo')[10]), new RegExp(String(Math.round(n * 1e4) / 1e4).replace('.', ',')));
  // El primer rocío de la lista: a 14 °C ya no cabe el vapor de 20 °C al 70 %, a 15 °C sí.
  const v = Math.round(pv1(20) * 7) / 10;
  assert.ok(pv1(14) < v && pv1(15) > v);
});

test('el glosario de cada idea no trae la respuesta de su Predice', () => {
  const G = require(path.join(RAIZ, 'nucleo/glosario.js')).porIdea(def);
  def.ideas.forEach((idea, i) => {
    assert.ok(G[i].length >= 2 && G[i].length <= 4, `${idea.id}: ${G[i].length} palabras`);
    const ok = plano(idea.predice.opciones.find(o => o.correcta).texto).toLowerCase().replace(/[:,.]/g, '');
    const palabras = ok.split(/\s+/);
    for (const g of G[i]) {
      const t = textos([g.simple, g.def, g.ejemplos]).join(' ').toLowerCase().replace(/[:,.]/g, '');
      for (let k = 0; k + 3 < palabras.length; k++) assert.ok(!t.includes(palabras.slice(k, k + 4).join(' ')), `${idea.id}: «${g.termino}» trae «${palabras.slice(k, k + 4).join(' ')}»`);
    }
  });
});

test('figuras de quim-liquidos: caben y no se pisan; las partículas de las lupas no se pisan', () => {
  const figs = [];
  const juntar = x => { if (Array.isArray(x)) x.forEach(juntar); else if (x && typeof x === 'object') { if (x.pieza && x.datos) figs.push(x); Object.values(x).forEach(juntar); } };
  for (const idea of def.ideas) {
    juntar([idea.lee, idea.predice.dibujo, idea.predice.revelar, idea.regla.dibujo, idea.ejemplos]);
    if (idea.pieza === 'quim-liquidos' || (idea.mira.pieza === 'quim-liquidos')) figs.push({ pieza: 'quim-liquidos', datos: idea.mira.datos, estado: { corte: 9 } });
  }
  const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;
  let n = 0;
  for (const f of figs) {
    if (f.pieza === 'quim-liquidos') {
      n++;
      for (const corte of [0, 9]) {
        const g = PZ.geometria(f.datos, { corte }), nom = JSON.stringify(f.datos).slice(0, 70);
        for (const c of [...g.textos, ...g.objetos]) assert.ok(c.x0 >= g.M - 1e-9 && c.x1 <= g.W - g.M + 1e-9 && c.y0 >= g.M - 1e-9 && c.y1 <= g.H - g.M + 1e-9, `${nom}: se sale «${c.txt || c.que}»`);
        for (let a = 0; a < g.textos.length; a++) for (let b = a + 1; b < g.textos.length; b++) assert.ok(!solapan(g.textos[a], g.textos[b]), `${nom}: «${g.textos[a].txt}» y «${g.textos[b].txt}»`);
      }
    }
    if (f.pieza === 'quim-particulas') for (const c of f.datos.cajas) {
      const ps = (c.particulas || []).filter(p => Number.isFinite(p.x));
      for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) assert.ok(Math.hypot(ps[a].x - ps[b].x, ps[a].y - ps[b].y) > 0.05, `${c.titulo}: dos partículas encimadas`);
    }
  }
  assert.ok(n >= 12, `solo ${n} figuras de quim-liquidos`);
  // El esquema del agua de la Predice: el hielo a −2 °C cae en el sólido y, apretado, en el líquido.
  const { HIELO_U, W1 } = def._probar;
  assert.equal(PZ.faseEsquema('agua', HIELO_U, W1), 'sólido');
  assert.equal(PZ.faseEsquema('agua', HIELO_U, 0.92), 'líquido');
});

test('Juliaca, unos 0,62 atm; el «Vale si» empieza por lo que tiene que cumplirse', () => {
  for (const idea of def.ideas) {
    for (const t of visibleDe(idea)) if (/Juliaca/.test(t) && /atm|mmHg/.test(t)) assert.ok(!/Juliaca[^.]*\b(0,6|0,63|63 kPa|470 mmHg)\b/.test(t), `${idea.id}: «${t}»`);
    const c = idea.regla.condicion;
    assert.ok(!/^(vale|si |ojo|recuerda)/i.test(c), `${idea.id}: «${c}»`);
  }
  assert.ok(Math.abs(def._probar.CIUDAD.juliaca[1] - 0.62 * 760) < 1e-9);
});

test('«Ahora tú» sale del generador con una sola correcta, datos sin «_» y la solución escrita', () => {
  for (const idea of def.ideas) for (let s = 0; s < 120; s++) {
    const c = idea.ahoraTu.generar(s);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 4, `${idea.id} ${s}`);
    assert.equal(new Set(c.opciones.map(o => o.texto)).size, c.opciones.length);
    for (const d of c.datos) assert.ok(!/_/.test(Ecuacion.texto(d)), `${idea.id} ${s}: «${Ecuacion.texto(d)}»`);
    assert.ok(c.solucion.texto.length > 3);
  }
});

// ---------- Correcciones del 3 dic (auditoría y lector en frío) ----------
// Cada alternativa incorrecta de los ejemplos que se revisaron vale lo que dice su error, rehecho aquí.
const alts = e => (e.alternativas || []).map(a => plano(a));
const explica = e => plano(e.solucion);
test('los distractores rehechos valen lo que dice su error', () => {
  const E = id => I(id).ejemplos;
  // Celda muy llena: «cuenta solo las esquinas y las caras» da 8/8 + 6/2 = 4; con las aristas a 1/8 daría 6,5, que no está.
  const llena = E('cristales').find(e => e.titulo === 'Una celda muy llena');
  assert.ok(alts(llena).includes(`${8 / 8 + 6 / 2} átomos`));
  assert.match(explica(llena), /solo las esquinas y las caras/);
  assert.doesNotMatch(explica(llena), /1\/8/);
  // Huascarán: 0,42 · 100 = 42 °C; con 1 − 0,42 = 0,58 atm, la tabla de Antoine propia da su temperatura.
  const hua = E('presion-vapor').find(e => e.titulo === 'En la cumbre del Huascarán');
  assert.ok(alts(hua).includes(`${0.42 * 100} °C`));
  assert.ok(alts(hua).includes(`${Math.round(tAgua(0.58 * 760))} °C`), alts(hua).join(' / '));
  assert.doesNotMatch(explica(hua), /Juliaca/);
  // Dos cuartos: la B da bien el 25 °C (15/23,7), pero es menos que el de 15 °C (10/12,8).
  const pv1 = x => Math.round(pAgua(x) * 10) / 10, a = Math.round(100 * 10 / pv1(15)), b = Math.round(100 * 15 / pv1(25));
  const dos = E('gas-humedo').find(e => e.titulo === 'Dos cuartos');
  assert.ok(b < a && alts(dos).some(t => t.includes(`${b} %`)));
  assert.match(explica(dos), new RegExp(`cuarto de 25 °C, pero ${b} % es menos que ${a} %`));
});

test('la ecuación de los gases trae el paso de °C a kelvin en sus Datos', () => {
  for (const e of I('gas-humedo').ejemplos.filter(x => /kelvin/.test(plano(x.datos)))) assert.match(plano(e.datos), /T\(K\) = T\(°C\) \+ 273/);
});

test('el diagrama del CO₂ lleva el eje P al borde y nombra sus regiones; el rótulo del hielo no cruza la curva', () => {
  const v = { t: -40, p: 5 }, d = I('diagrama-fases').juega.dibujo(v).datos;
  assert.equal(d.y.borde, true);
  for (const r of ['sólido', 'líquido', 'gas']) assert.ok(d.curvas.some(c => c.rotulo === r), r);
  const svg = Kit.piezas.ejes.dibujar(d, {});
  for (const r of ['sólido', 'líquido']) assert.ok(svg.includes(`>${r}<`), r);
  // El rótulo del punto del hielo, en la Predice: su caja no toca la curva de vaporización del esquema.
  for (const f of [I('diagrama-fases').predice.dibujo, I('diagrama-fases').predice.revelar]) {
    const g = PZ.geometria(f.datos, {}), X = u => 58 + 248 * u, Y = w => 222 - 188 * w;
    for (const t of g.textos.filter(x => /°C|funde/.test(x.txt))) {
      for (let k = 0; k <= 200; k++) {
        const u = 0.3 + k * (0.84 - 0.3) / 200, x = X(u), y = Y(PZ.wVap(u));
        assert.ok(!(x > t.x0 - 2 && x < t.x1 + 2 && y > t.y0 - 2 && y < t.y1 + 2), `«${t.txt}» cruza la curva en (${x.toFixed(0)}, ${y.toFixed(0)})`);
      }
    }
  }
});

test('los dibujos de partículas muestran lo que dice el texto desde el primer paso', () => {
  const cajasDe = f => f.datos.cajas;
  const nH2O = c => c.particulas.filter(p => p.e === 'H2O' && !(p.desde > 1)).reduce((s, p) => s + (p.n === undefined ? 1 : p.n), 0);
  // Mira de la idea 1: el agua y el hielo con sus moléculas desde el paso 1.
  for (const c of I('orden-y-libertad').mira.datos.cajas.slice(1)) assert.ok(nH2O(c) > 0, c.titulo);
  // Mira de cristales: el vidrio con sus átomos desde el paso 1; en la Predice, sin leyenda de Si y O mientras está vacío.
  const vid = I('cristales').mira.datos.cajas.find(c => c.titulo === 'Vidrio');
  assert.ok(vid.particulas.length > 0 && vid.particulas.every(p => !(p.desde > 1)));
  const vidP = cajasDe(I('cristales').predice.dibujo).find(c => c.titulo === 'Vidrio');
  assert.equal(vidP.particulas.length, 0); assert.equal(vidP.cuenta.length, 0);
  // Mira de gas-humedo: el mismo vapor en las tres cajas (en gas más gotas), visible desde el paso 1.
  const tot = I('gas-humedo').mira.datos.cajas.map(nH2O);
  assert.ok(tot.every(x => x === tot[0] && x > 0), tot.join(', '));
  // Predice de gas-humedo: la caja de 15 °C, sin vapor, tampoco lo anuncia en su leyenda.
  const c15 = cajasDe(I('gas-humedo').predice.dibujo)[1];
  assert.equal(nH2O(c15), 0); assert.ok(!c15.cuenta.some(x => x.e === 'H2O'));
  // Las jeringas de la Predice muestran el émbolo (nivel bajo 1) antes de empujar.
  for (const c of cajasDe(I('orden-y-libertad').predice.dibujo)) assert.ok(c.forma === 'cilindro' && c.nivel < 1, c.titulo);
});

test('Juega de la idea 1: el tiempo no se llama t junto a la T de la temperatura', () => {
  const j = I('orden-y-libertad').juega;
  assert.ok(!j.controles.some(c => c.etiqueta === 't'));
  assert.ok(!j.leyenda.some(l => l.s === 't'));
});

test('capilaridad: la piel y la viscosidad se dibujan en Lee; los números del agua son creíbles (h · r cerca de 15 mm²)', () => {
  const objs = I('capilaridad').lee.tarjetas.map(t => t.dibujo && t.dibujo.datos.objeto);
  assert.ok(objs.includes('piel') && objs.includes('miel'), objs.join(', '));
  for (const e of I('capilaridad').ejemplos) {
    const m = plano(e.enunciado).match(/El agua sube (\d+) mm en un tubo(?: de vidrio)? de (\d+,?\d*) mm/);
    if (m) { const k = Number(m[1]) * Number(m[2].replace(',', '.')); assert.ok(k >= 13 && k <= 17, `${e.titulo}: h · r = ${k}`); }
  }
});
