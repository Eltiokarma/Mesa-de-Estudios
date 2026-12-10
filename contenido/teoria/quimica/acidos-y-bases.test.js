// Prueba propia de «Ácidos y bases» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (200 semillas).
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar ácidos y bases en casa.
// 3. Predice, misiones y «En el mundo» rehechos aquí, con cuentas propias (nada sale de los motores).
// 4. Ejemplos: toda igualdad «a op b = c» con números se rehace aquí; la letra correcta del nivel 3 va de la A a la E, una
//    vez por idea; ninguna cuenta con «=» en la prosa.
// 5. Colores fijos por magnitud: concentración naranja, volumen turquesa, moles violeta, pH carmín.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./acidos-y-bases.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 60) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'color', 'objeto', 'vista', 'atomos', 'especies', 'e', 'el', 'estilo', 'forma', 'tipo'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => Ecuacion.texto([].concat(x));
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const visibleDe = idea => { const j = idea.juega; return textos([idea.titulo, idea.pregunta, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda, idea.predice, idea.mira.pasos, idea.regla.texto,
  idea.regla.condicion, idea.regla.ecuacion, idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]); };

test('con calidad: 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});
test('seis ideas con 15 ejemplos cada una, en el orden de la propuesta; cubre los cinco temas', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['acido-da-proton', 'fuerte-no-es-concentrado', 'ph-al-diluir', 'constante-de-acidez', 'neutralizacion', 'titulacion']);
  for (const i of def.ideas) assert.deepEqual([1, 2, 3].map(n => i.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5], i.id);
  assert.equal(new Set(def.ideas.flatMap(i => i.temas)).size, 5);
});
test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar en casa', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.ok(!/_|\^|undefined|NaN|\[object/.test(t), `${idea.id}: «${t}»`);
    assert.ok(!/en (tu )?casa (mezcla|prueba|junta)|mezcla en casa|pru[eé]balo en casa/i.test(t), `${idea.id}: «${t}»`);
  }
});
test('Predice, misiones y «En el mundo», rehechos aparte', () => {
  // Auditoría (10 dic): la Predice de neutralización no trae los moles ya calculados (eran el paso que se predice).
  const datos5 = plano(I('neutralizacion').predice.datos);
  assert.ok(!/0,04|0,02 mol/.test(datos5), datos5);
  // Idea 1: en NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ el que pierde un H es el agua.
  assert.match(I('acido-da-proton').predice.opciones.find(o => o.correcta).texto, /^El agua/);
  assert.equal(I('acido-da-proton').juega.mision.logrado({ k: 'hf', p: 2 }), true);
  assert.equal(I('acido-da-proton').juega.mision.logrado({ k: 'hcl', p: 2 }), false);
  // Idea 2: acético 0,5 mol/L con Ka = 1,8 × 10⁻⁵ (cuadrática, sin el motor) contra HCl 0,001 mol/L. Auditoría (10 dic):
  // con acético 0,1 la diferencia era de 1,3 veces, y redondear «13 de cada 1000» a 1 % daba «iguales»; ahora es 3 veces.
  const Ka = 1.8e-5, x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * 0.5)) / 2;
  assert.ok(x > 2 * 0.001, 'el acético deja más del doble de H⁺ que el HCl diluido');
  assert.match(plano(I('fuerte-no-es-concentrado').predice.pregunta), /HCl se diluye hasta 0,001 mol\/L.*a 0,5 mol\/L/);
  const datos2 = plano(I('fuerte-no-es-concentrado').predice.datos);
  assert.ok(datos2.includes(`se ionizan ${Math.round(1000 * x / 0.5)} de cada 1000`), datos2);
  assert.ok(Math.round(1000 * x / 0.5) / 1000 * 0.5 > 2 * 0.001, 'con lo que dicen los Datos, el acético gana por más del doble');
  // La lupa de HF: 0,2 mol/L son 40 dibujos de 0,005 mol/L, y se ionizan 2 (Ka = 6,8 × 10⁻⁴).
  const KHF = 6.8e-4, xf = (-KHF + Math.sqrt(KHF * KHF + 4 * KHF * 0.2)) / 2;
  assert.equal(Math.round(xf / 0.005), 2);
  const m2 = I('fuerte-no-es-concentrado').juega.mision.logrado;
  for (const k of ['hcl', 'hf']) for (const c of [0.05, 0.1, 0.2]) assert.equal(m2({ k, c }), k === 'hf' && c === 0.2, `${k} ${c}`);
  assert.match(plano(I('fuerte-no-es-concentrado').juega.lectura({ k: 'hcl', c: 0.1 })), /20 H⁺ por 20 disueltos/);
  // «En el mundo» 2: vinagre de 0,8 mol/L ionizado 0,5 %.
  assert.equal(I('fuerte-no-es-concentrado').mundo.pregunta.opciones.find(o => o.correcta).texto, '0,004 mol/L');
  // Idea 3: pH 2 diluido 100 veces: −log(10⁻² / 100) = 4. Neutro: 10⁻⁷ de cada uno.
  assert.ok(plano(I('ph-al-diluir').predice.opciones.find(o => o.correcta).texto).startsWith(`${Math.round(-Math.log10(1e-2 / 100))}:`));
  assert.equal(I('ph-al-diluir').juega.mision.logrado({ k: 7 }), true);
  assert.equal(I('ph-al-diluir').juega.mision.logrado({ k: 6 }), false);
  assert.ok(Math.abs(10 ** 0.1 - 1.26) < 0.005);
  // HCl 10⁻⁸ mol/L con el agua: h² − c·h − Kw = 0.
  const h = (1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2;
  assert.ok(Math.abs(-Math.log10(h) - 6.98) < 0.005 && Math.abs(1e-14 / h - 9.5e-8) < 0.05e-8);
  assert.ok(I('ph-al-diluir').ejemplos.some(e => plano(e.respuesta).includes('6,98')));
  // Idea 4: con 4 de 20 (0,04 · 0,04 / 0,16) el cociente es 0,01; al doble de volumen se ioniza cerca del 27 %.
  assert.ok(cerca(0.04 * 0.04 / 0.16, 0.01));
  for (let k = 0; k <= 10; k++) assert.equal(I('constante-de-acidez').juega.mision.logrado({ x: k }), k === 4);
  const xd = (-0.01 + Math.sqrt(1e-4 + 4 * 0.01 * 0.1)) / 2;
  assert.ok(xd / 0.1 > 0.2 && plano(I('constante-de-acidez').mira.pasos.map(p => p.texto)).includes(`cerca del ${Math.round(100 * xd / 0.1)} % (en la lupa, ${Math.round(20 * xd / 0.1)} de 20)`));
  assert.ok(Math.abs(1.8e-5 / 4.3e-7 - 40) < 3);
  // Idea 5: 200 mL de 0,2 y 200 mL de 0,1 mol/L: 0,04 y 0,02 mol; sobran 0,02 mol en 0,4 L.
  const p5 = I('neutralizacion').predice;
  assert.match(plano(p5.datos), /200 mL son 0,2 L/);
  assert.match(plano(p5.pregunta), /200 mL de HCl de 0,2 mol\/L con 200 mL de NaOH de 0,1 mol\/L/);
  assert.equal(plano(p5.opciones.find(o => o.correcta).texto), `Ácida: sobran ${String(0.2 * 0.2 - 0.2 * 0.1).slice(0, 4).replace('.', ',')} mol de H⁺`);
  assert.equal(I('neutralizacion').juega.mision.logrado({ b: 8 }), true);
  assert.equal(I('neutralizacion').juega.mision.logrado({ b: 7 }), false);
  assert.equal(I('neutralizacion').mundo.pregunta.opciones.find(o => o.correcta).texto, `${5 * 2} mol`);
  // Idea 6: equivalencia del acético 0,1 mol/L con NaOH 0,1 mol/L: acetato 0,05 mol/L, Kb = Kw/Ka.
  const Kb = 1e-14 / Ka, oh = Math.sqrt(Kb * 0.05);
  const pe6 = 14 + Math.log10(oh);
  assert.ok(pe6 > 8.2 && pe6 < 10, 'cae en el viraje de la fenolftaleína');
  assert.ok(plano(I('titulacion').mira.pasos.map(p => p.texto)).includes(`pH ${pe6.toFixed(2).replace('.', ',')}`));
  assert.equal(I('titulacion').juega.mision.logrado({ v: 25 }), true);
  assert.equal(I('titulacion').juega.mision.logrado({ v: 22.5 }), false);
  assert.match(plano(I('titulacion').juega.lectura({ v: 25 })), /pH 7\b/);
});
// Toda igualdad «a op b = c» escrita con números en los ejemplos (·, /, +, −) se rehace aquí.
const leer = t => Number(String(t).replace(/\s/g, '').replace('−', '-').replace(',', '.'));
test('ejemplos: las cuentas simples escritas se cumplen, y ninguna cuenta con «=» va en la prosa', () => {
  let n = 0;
  for (const idea of def.ideas) for (const [k, e] of idea.ejemplos.entries()) for (const p of e.solucion) {
    const prosa = plano(p.texto);
    assert.ok(!/\d\s*[·/+−]\s*\d[^.;:]*=\s*\d/.test(prosa), `${idea.id} ejemplo ${k + 1}: cuenta en la prosa: «${prosa}»`);
    if (!p.ecuacion) continue;
    const eq = plano(p.ecuacion);
    for (const m of eq.matchAll(/(?:^|= )(\d+(?:,\d+)?) ([·/+−]) (\d+(?:,\d+)?)(?: ([·/]) (\d+(?:,\d+)?))? = (\d+(?:,\d+)?)(?![\d,⁰¹²³⁴⁵⁶⁷⁸⁹⁻]| ×)/g)) {
      const op = (a, o, b) => (o === '·' ? a * b : o === '/' ? a / b : o === '+' ? a + b : a - b);
      let v = op(leer(m[1]), m[2], leer(m[3]));
      if (m[4]) v = op(v, m[4], leer(m[5]));
      const dicho = leer(m[6]) * (/· 100 % =/.test(m[0]) ? 1 : 1);
      assert.ok(Math.abs(v - dicho) <= 1e-9 * Math.max(1, Math.abs(v)), `${idea.id} ejemplo ${k + 1}: «${m[0]}» da ${v}`);
      n++;
    }
  }
  assert.ok(n >= 40, `solo ${n} cuentas revisadas`);
});
test('nivel 3: la letra correcta va de la A a la E, una vez por idea; cada alternativa incorrecta se explica', () => {
  for (const idea of def.ideas) {
    const n3 = idea.ejemplos.filter(e => e.nivel === 3);
    assert.deepEqual(n3.map(e => plano(e.respuesta)[0]).sort(), ['A', 'B', 'C', 'D', 'E'], idea.id);
    for (const e of n3) { assert.equal(e.alternativas.length, 5); assert.equal(new Set(e.alternativas).size, 5); }
  }
});
test('colores fijos por magnitud: concentración naranja, volumen turquesa, moles violeta, pH carmín', () => {
  const pares = [];
  (function ver(x) { if (Array.isArray(x)) x.forEach(ver); else if (x && typeof x === 'object') { if (x.v && typeof x.t === 'string') pares.push([x.v, x.t]); else Object.values(x).forEach(ver); } })(
    def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira.pasos, i.regla, i.ejemplos, casos(i.ahoraTu, 30), casos(i.resuelve, 12)]));
  assert.ok(pares.length > 500);
  for (const [c, t] of pares) {
    if (/^(pH|pOH)/.test(t)) assert.equal(c, 'c-h', t);
    if (/^\[|^C$/.test(t) || /mol\/L$/.test(t)) assert.equal(c, 'c-o', t);
    if (/^V$/.test(t) || / mL$/.test(t)) assert.equal(c, 'c-i', t);
    if (/^n$/.test(t)) assert.equal(c, 'c-f', t);
    assert.ok(['c-o', 'c-i', 'c-f', 'c-h'].includes(c), `color fuera del mapa: ${c} en «${t}»`);
  }
});
test('el «Vale si» empieza por lo que tiene que cumplirse; las partículas no usan colores de variable', () => {
  for (const i of def.ideas) assert.match(plano(i.regla.condicion), /^(el|la|los|las|cada) /, i.id);
  const lupas = JSON.stringify(def.ideas.map(i => [i.juega.dibujo(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]))), i.regla.dibujo]));
  assert.ok(!/"atomos":\{[^}]*"color"/.test(lupas));
});

// Auditoría (10 dic): en las lupas, las partículas se encimaban (HCl 0,2 mol/L tenía 80 partículas para 65 casillas; el
// HClO₂ medía 30 de ancho en casillas de 24) y la lupa doble pisaba su cuenta en un renglón. Se rehace aparte la cuadrícula
// de nucleo/kit/piezas/quim-particulas.js: caben todas, la especie más ancha no pasa de la casilla y cada renglón de la
// cuenta cabe en su caja (unos 9 px por carácter).
test('lupas: cada partícula tiene su casilla, ninguna es más ancha que la casilla y la cuenta cabe', () => {
  const figs = [];
  const juntar = (f, donde) => { if (f && f.pieza === 'quim-particulas') figs.push([f.datos, donde]); };
  for (const idea of def.ideas) {
    const j = idea.juega;
    if (typeof j.dibujo === 'function') {
      const opc = (j.controles || []).map(c => c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
      const combos = opc.reduce((acc, vals, k) => acc.flatMap(a => vals.map(v => Object.assign({}, a, { [j.controles[k].id]: v }))), [{}]);
      for (const v of combos) juntar(j.dibujo(v), `${idea.id} juega ${JSON.stringify(v)}`);
    }
    for (const m of ['predice', 'regla']) for (const k of ['dibujo', 'revelar']) if (idea[m] && idea[m][k] && typeof idea[m][k] !== 'function') juntar(idea[m][k], `${idea.id} ${m}.${k}`);
    if (idea.mira && idea.mira.pieza === 'quim-particulas') figs.push([idea.mira.datos, `${idea.id} mira`]);
  }
  assert.ok(figs.length > 20, `${figs.length} lupas`);
  for (const [d, donde] of figs) {
    const n = d.cajas.length, ancho = (320 - 16 - 12 * (n - 1)) / n, alto = d.alto || 150, s = d.separacion || 22;
    const ancho1 = e => { const xs = (d.especies[e] || [[e, 0, 0]]).map(([sim, dx]) => [dx, (d.atomos[sim] || { r: 6 }).r]); return Math.max(...xs.map(([x, r]) => x + r)) - Math.min(...xs.map(([x, r]) => x - r)); };
    for (const c of d.cajas) {
      const nivel = c.nivel === undefined ? 0.8 : c.nivel, h = (alto - 8) * nivel - 8, celdas = Math.floor((ancho - 12) / s) * Math.floor(h / s);
      const total = c.particulas.reduce((a, p) => a + (p.n === undefined ? 1 : p.n), 0);
      assert.ok(total <= celdas, `${donde}: ${total} partículas para ${celdas} casillas`);
      for (const p of c.particulas) if (p.n) assert.ok(ancho1(p.e) <= s - 3, `${donde}: ${p.e} mide ${ancho1(p.e)} en casillas de ${s}`);
      const porFila = d.cuentaPorFila || Infinity, cuenta = (c.cuenta || []).map(x => x.texto);
      for (let k = 0; k < cuenta.length; k += Math.min(porFila, cuenta.length)) {
        const largo = cuenta.slice(k, k + porFila).reduce((a, t) => a + 9 * t.length + 24, 0);
        assert.ok(largo <= ancho + 8, `${donde}: la cuenta «${cuenta.slice(k, k + porFila).join(' ')}» no cabe en ${Math.round(ancho)}`);
      }
    }
  }
});

// Auditoría (10 dic): en la Mira de la titulación, «HCl» caía sobre su curva y «CH₃COOH» sobre la del acético y la guía
// de 8,72. Cada rótulo de curva queda a más de 0,4 de pH de toda curva y de toda guía en su tramo (unos 1,7 mL por letra,
// 1 de pH de alto).
test('titulación: los rótulos de las curvas no pisan ninguna curva ni la guía', () => {
  const d = I('titulacion').mira.datos;
  const guias = d.puntos.filter(p => p.guias).map(p => p.y);
  for (const c of d.curvas.filter(x => x.rotulo)) {
    const [x0, y0] = c.en, x1 = x0 + 1.7 * c.rotulo.replace(/[₀-₉]/g, '').length;
    for (const o of d.curvas) for (const [x, y] of o.puntos) if (x >= x0 && x <= x1) assert.ok(y < y0 - 0.4 || y > y0 + 1.4, `«${c.rotulo}» pisa una curva en x = ${x} (pH ${y.toFixed(2)})`);
    for (const g of guias) if (x0 < 25) assert.ok(g < y0 - 0.4 || g > y0 + 1.4, `«${c.rotulo}» pisa la guía de pH ${g}`);
  }
});

// Lector en frío (10 dic): la regla y su condición son texto plano (app/teoria.js las pasa por esc). Con un arreglo, la app
// mostraba «,[object Object],» en las reglas de las ideas 2, 3 y 4, y el validador no lo vio. Se revisa todo campo que la app
// muestra como texto plano, y además todo texto de la unidad, armado.
test('ningún texto muestra «[object Object]», «undefined» ni «NaN»', () => {
  for (const idea of def.ideas) {
    for (const k of ['texto', 'condicion']) assert.equal(typeof idea.regla[k], 'string', `${idea.id}: regla.${k} tiene que ser texto plano`);
    if (idea.mundo) assert.equal(typeof idea.mundo.fuente, 'string', `${idea.id}: mundo.fuente`);
    for (const c of idea.juega.controles || []) for (const o of c.opciones || []) assert.equal(typeof o.texto, 'string', `${idea.id}: opción de ${c.id}`);
  }
  const vistos = [];
  const recorrer = (x, donde) => {
    if (typeof x === 'string') vistos.push([x, donde]);
    else if (Array.isArray(x)) { vistos.push([plano(x), donde]); x.forEach((y, i) => recorrer(y, `${donde}[${i}]`)); }
    else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) recorrer(y, `${donde}.${k}`);
  };
  recorrer(def, 'unidad');
  for (const idea of def.ideas) for (let s = 0; s < 40; s++) { recorrer(idea.resuelve.generar(s), `${idea.id} resuelve ${s}`); recorrer(idea.ahoraTu.generar(s), `${idea.id} ahoraTu ${s}`); }
  for (const [t, donde] of vistos) assert.ok(!/\[object Object\]|undefined|NaN/.test(t), `${donde}: «${t.slice(0, 80)}»`);
});

// Lector en frío (10 dic): un color por variable. [H⁺] y [OH⁻] van en tinta (junto a C, en naranja, no se distinguían), y
// la «C» de «25 °C» no se pinta como la molaridad.
test('colores: solo C es naranja; [H⁺], [OH⁻], [A⁻] y [HA] en tinta; la C de «°C» sin pintar', () => {
  const malos = [];
  const recorrer = (x, donde, previo) => {
    if (Array.isArray(x)) x.forEach((y, i) => recorrer(y, `${donde}[${i}]`, i ? x[i - 1] : null));
    else if (x && typeof x === 'object') {
      if (x.v === 'c-o' && /^\[|H⁺|OH⁻/.test(String(x.t))) malos.push(`${donde}: «${x.t}» en naranja`);
      if (x.v === 'c-o' && x.t === 'C' && typeof previo === 'string' && /°$/.test(previo)) malos.push(`${donde}: la C de °C pintada`);
      for (const [k, y] of Object.entries(x)) if (k !== 'datos' || !x.pieza) recorrer(y, `${donde}.${k}`, null);
    }
  };
  recorrer(def.ideas, 'ideas', null);
  for (const idea of def.ideas) for (let s = 0; s < 40; s++) { recorrer(idea.resuelve.generar(s), `${idea.id} resuelve ${s}`, null); recorrer(idea.ahoraTu.generar(s), `${idea.id} ahoraTu ${s}`, null); }
  assert.deepEqual(malos.slice(0, 10), []);
});

// Lector en frío (10 dic): la Mira de neutralización mostraba la mezcla final desde el paso 1.
test('neutralización: la Mira empieza con el ácido solo y el agua aparece recién al reaccionar', () => {
  const m = I('neutralizacion').mira, caja = m.datos.cajas[0], ve = (p, c) => (p.desde || 0) <= c && !(p.hasta < c);
  const en = c => caja.particulas.filter(p => ve(p, c)).reduce((a, p) => Object.assign(a, { [p.e]: (a[p.e] || 0) + p.n }), {});
  assert.deepEqual(en(1), { 'H+': 8, 'Cl-': 8 });
  assert.deepEqual(en(2), { 'H+': 8, 'Cl-': 8, 'OH-': 4, 'Na+': 4 });
  assert.deepEqual(en(3), { 'H+': 4, 'Cl-': 8, 'Na+': 4, H2O: 4 });
  assert.equal(m.pasos[0].estado.corte, 1);
  assert.ok(m.pasos.slice(2).every(p => p.estado.corte === 3));
});
