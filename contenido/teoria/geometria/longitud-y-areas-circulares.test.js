// Pruebas propias de «Longitud de la circunferencia y áreas circulares» (geometria.longitud-y-areas-circulares), etapa 13
// del plan de calidad: las cinco ideas contra su propuesta (docs/etapa13/propuesta-geometria.md). El validador con
// calidad 2 simulada; las misiones (sin cumplir al abrir, salidas en su grilla); las lecturas del juego; las figuras sin
// NaN, dentro del lienzo, con sus rótulos en su sitio y sin violeta ni verde; las respuestas de «Ahora tú» y «Así se
// resuelve» rehechas leyendo el texto (las regiones raras por integración numérica, sin las fórmulas de la unidad), con
// una sola correcta; las predicciones; los ejemplos de nivel 3 con una sola alternativa que vale y la letra repartida;
// π escrito bien (nunca «1π») y las lecciones de las etapas 10 y 11.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./longitud-y-areas-circulares.js');

const PO = Kit.piezas['geo-objeto'] || require('../../../nucleo/kit/piezas/geo-objeto.js');
const SEMILLAS = 400;
const PI = Math.PI;
const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const num = s => { const m = /\d+(?: \d{3})*(?:,\d+)?/.exec(sinDuros(s)); return m ? +m[0].replace(/ /g, '').replace(',', '.') : NaN; };
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const TEMAS = Object.fromEntries(C.unidades.map(u => [u.id, u.temas]));
const tolera = (v, x) => Math.abs(v - x) <= Math.max(0.006, 0.003 * Math.abs(x));

// ---- El valor de un texto: «64 − 16π cm²», «4√3 − 2π», «8π/3 cm», «≈ 62,8 m», «24π ≈ 75,4 cm» (propio de la prueba) ----
function expr(t) {
  const s = t.replace(/^[^=]*=\s*/, '').replace(/\s*(?:cm²|dm²|mm²|m²|cm|dm|mm|m|°|%|vueltas|veces)(?=\s|$)/g, '').trim();
  const partes = s.replace(/\s*([+−])\s*/g, ' $1 ').split(' ').filter(Boolean);
  let total = 0, signo = 1;
  for (const p of partes) {
    if (p === '+') { signo = 1; continue; }
    if (p === '−') { signo = -1; continue; }
    const m = /^(\d+(?:,\d+)?)?(π|√3)?(?:\/(\d+))?$/.exec(p);
    if (!m || (!m[1] && !m[2])) return NaN;
    const k = m[1] ? +m[1].replace(',', '.') : 1, f = m[2] === 'π' ? PI : m[2] === '√3' ? Math.sqrt(3) : 1;
    total += signo * k * f / (m[3] ? +m[3] : 1);
  }
  return total;
}
function valor(x) {
  const t = sinDuros(plano(x)).replace(/(\d) (?=\d{3}\b)/g, '$1').trim();
  const [antes, despues] = t.split('≈').map(z => z && z.trim());
  if (antes && /[π√]/.test(antes)) return expr(antes);
  if (despues !== undefined && !antes) return expr(despues);
  if (despues !== undefined) return expr(despues);
  return expr(t);
}
// Integral por Simpson (para regiones limitadas por arcos).
const simpson = (g, a, b, n = 4000) => { const h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += g(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const raiz = x => Math.sqrt(Math.max(0, x));
// Área del cuadrado [0, a]² fuera del cuarto de círculo de radio a con centro en (0; 0).
const fueraDelCuarto = a => simpson(x => a - raiz(a * a - x * x), 0, a);
// Hoja: dentro de los cuartos de radio a con centro en (0; 0) y en (a; a).
const hoja = a => simpson(x => Math.max(0, raiz(a * a - x * x) - (a - raiz(a * a - (a - x) * (a - x)))), 0, a);
// Lúnulas: los semicírculos de los catetos, fuera del de la hipotenusa (por piezas medidas con integrales).
const semi = r => 2 * simpson(x => raiz(r * r - x * x), 0, r) / 1;
const lunulas = (a, b) => semi(a / 2) + semi(b / 2) + a * b / 2 - semi(Math.hypot(a, b) / 2);

const N = '(\\d+(?: \\d{3})*(?:,\\d+)?)';
const re = s => new RegExp(s.replace(/#/g, N));
// Lo que pide «Ahora tú» o «Así se resuelve», rehecho desde el texto.
function rehacer(t0) {
  const t = sinDuros(plano(t0));
  let m;
  const n = i => num(m[i]);
  const kpi = i => (m[i] ? num(m[i]) : 1);
  // Idea 1.
  if ((m = re('tiene # (?:cm|m|dm) de radio\\. ¿Cuánto mide su borde').exec(t))) return 2 * PI * n(1);
  if ((m = re('Una rueda de # cm de diámetro da una vuelta sin resbalar').exec(t))) return PI * n(1);
  if ((m = re('Una rueda de # cm de diámetro da # vueltas sin resbalar\\. Con π ≈ 3,14').exec(t))) return 3.14 * n(1) * n(2) / 100;
  if ((m = re('mide #?π (?:cm|m|dm)\\. ¿Cuánto mide su radio').exec(t))) return kpi(1) / 2;
  if ((m = re('cuarto de círculo de # m de radio\\. ¿Cuánto mide su contorno').exec(t))) return 2 * PI * n(1) / 4 + 2 * n(1);
  if ((m = re('mide # cm de diámetro y avanza # m sin resbalar\\. Con π ≈ 3,14').exec(t))) return n(2) * 100 / (3.14 * n(1));
  if ((m = re('semicírculo de # cm de radio\\. Se le pone un marco').exec(t))) return PI * n(1) + 2 * n(1);
  // Idea 2.
  if ((m = re('tiene # (?:cm|m|dm) de radio\\. ¿Cuánto mide su área').exec(t))) return PI * n(1) ** 2;
  if ((m = re('tiene # (?:cm|m|dm) de diámetro\\. ¿Cuánto mide su área').exec(t))) return PI * (n(1) / 2) ** 2;
  if ((m = re('Un círculo mide #?π m²\\. ¿Cuánto mide su radio').exec(t))) return Math.sqrt(kpi(1));
  if ((m = re('tiene # cm de diámetro y otra, del mismo grosor, # cm\\. ¿Cuántas veces').exec(t))) return (n(2) / n(1)) ** 2;
  if ((m = re('El borde de un círculo mide #?π cm\\. ¿Cuánto mide su área').exec(t))) return PI * (kpi(1) / 2) ** 2;
  if ((m = re('tiene # cm de diámetro, y su mantel redondo cuelga # cm').exec(t))) return PI * (n(1) / 2 + n(2)) ** 2;
  if ((m = re('forma de medio círculo, con su lado recto de # cm').exec(t))) return PI * (n(1) / 2) ** 2 / 2;
  if ((m = re('mide #?π m²\\. ¿Cuánto mide su diámetro').exec(t))) return 2 * Math.sqrt(kpi(1));
  // Idea 3.
  if ((m = re('circunferencia de # cm de radio, un ángulo central de #° abarca un arco').exec(t))) return n(2) / 360 * 2 * PI * n(1);
  if ((m = re('sector circular tiene # m de radio y un ángulo central de #°\\. ¿Cuánto mide su área').exec(t))) return n(2) / 360 * PI * n(1) ** 2;
  if ((m = re('forma de sector de # cm de radio y #°\\. ¿Cuánto mide su contorno').exec(t))) return n(2) / 360 * 2 * PI * n(1) + 2 * n(1);
  if ((m = re('cadenas de # dm oscila, y el asiento recorre un arco de #?π dm').exec(t))) return kpi(2) * PI / (2 * PI * n(1)) * 360;
  if ((m = re('De una pizza de # dm de radio se come una tajada de #°').exec(t))) return (360 - n(2)) / 360 * PI * n(1) ** 2;
  if ((m = re('arco de circunferencia de # m de radio\\. El borde de la curva mide #?π m').exec(t))) return kpi(2) * PI / (2 * PI * n(1)) * 360;
  if ((m = re('Un sector circular de #° mide #?π cm²\\. ¿Cuánto mide su radio').exec(t))) return Math.sqrt(kpi(2) * 360 / n(1));
  if ((m = re('varillas de # cm y se abre #°').exec(t))) return n(2) / 360 * 2 * PI * n(1) + 2 * n(1);
  // Idea 4.
  if ((m = re('tienen # cm y # cm de radio\\. ¿Cuánto mide la corona').exec(t))) return PI * (n(1) ** 2 - n(2) ** 2);
  if ((m = re('estanque redondo de # m de radio hay una franja de pasto de # m de ancho').exec(t))) return PI * ((n(1) + n(2)) ** 2 - n(1) ** 2);
  if ((m = re('razón de # a # y suman # m').exec(t))) { const u = n(3) / (n(1) + n(2)); return PI * ((n(1) * u) ** 2 - (n(2) * u) ** 2); }
  if ((m = re('circunferencia de # cm de radio, una cuerda une los extremos de dos radios perpendiculares').exec(t)) || (m = re('ventana redonda de # cm de radio, y los radios a esos puntos forman 90°').exec(t))) {
    const r = n(1); return simpson(x => Math.max(0, raiz(r * r - x * x) - (r / Math.SQRT2)), -r / Math.SQRT2, r / Math.SQRT2); }
  if ((m = re('circunferencia de # cm de radio, una cuerda abarca un ángulo central de 60°').exec(t))) {
    const r = n(1), h = r * Math.cos(PI / 6); return simpson(x => Math.max(0, raiz(r * r - x * x) - h), -r / 2, r / 2); }
  if ((m = re('semicircunferencia de # dm de diámetro y el de adentro, otra de # dm').exec(t))) return (semi(n(1) / 2) - semi(n(2) / 2));
  if ((m = re('Una cuerda de la mayor, de # m, toca a la menor').exec(t))) { const r = 3, R = Math.hypot(r, n(1) / 2); return PI * (R * R - r * r); }
  // Idea 5.
  if ((m = re('trapecio circular de #° está entre arcos de # cm y # cm de radio').exec(t)) || (m = re('se abre #°\\. El papel empieza a # cm del eje y llega hasta # cm').exec(t))) return n(1) / 360 * PI * (n(3) ** 2 - n(2) ** 2);
  if ((m = re('Un círculo toca los cuatro lados de un cuadrado de # cm de lado').exec(t))) { const a = n(1); return 4 * fueraDelCuarto(a / 2) ; }
  if ((m = re('En un cuadrado de # cm de lado se traza un cuarto de círculo con centro en una esquina').exec(t))) return fueraDelCuarto(n(1));
  if ((m = re('cuadrado de # cm de lado se trazan dos cuartos de círculo de radio # cm').exec(t)) || (m = re('loseta cuadrada de # cm de lado se pintan dos cuartos de círculo').exec(t))) return hoja(n(1));
  if ((m = re('catetos de # cm y # cm\\. Sobre cada lado').exec(t))) return lunulas(n(1), n(2));
  if ((m = re('baldosa cuadrada de # cm de lado tiene pintado en cada esquina un cuarto de círculo de # cm de radio').exec(t))) { assert.equal(n(2), n(1) / 2); return 4 * fueraDelCuarto(n(1) / 2); }
  return NaN;
}

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: TEMAS[def.unidad], semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const k of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === k).length, 5, `${i.id} nivel ${k}`);
  }
});

test('el valor de un texto con π se lee bien (la herramienta de la prueba)', () => {
  assert.ok(tolera(valor('64 − 16π cm²'), 64 - 16 * PI));
  assert.ok(tolera(valor('4√3 − 2π cm²'), 4 * Math.sqrt(3) - 2 * PI));
  assert.ok(tolera(valor('ℓ = 8π/3 cm ≈ 8,38 cm'), 8 * PI / 3));
  assert.ok(tolera(valor('≈ 62,8 m'), 62.8));
  assert.ok(tolera(valor('π cm'), PI));
  assert.ok(tolera(valor('1 600 − 400π cm²'), 1600 - 400 * PI));
  assert.ok(tolera(hoja(10), 50 * PI - 100) && tolera(fueraDelCuarto(6), 36 - 9 * PI) && tolera(lunulas(6, 8), 24));
});

test('nivel 3: una sola alternativa vale la respuesta, y la letra correcta se reparte: 5 de cada letra en la unidad', () => {
  const letras = [];
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const r = valor(e.respuesta);
    const k = e.alternativas.map((a, j) => (tolera(valor(a), r) ? j : -1)).filter(j => j >= 0);
    assert.equal(k.length, 1, `${i.id} «${e.titulo}»: ${k.length} alternativas valen ${r}`);
    letras.push('ABCDE'[k[0]]);
  }
  assert.equal(letras.length, 25);
  for (const L of 'ABCDE') assert.equal(letras.filter(x => x === L).length, 5, L);
});

test('nunca «1π», ni π pegado a un número que no es exacto (más de 3 decimales)', () => {
  const textos = [];
  const junta = x => textos.push(sinDuros(plano(x)));
  for (const i of def.ideas) {
    for (const e of i.ejemplos) junta([e.enunciado, ...(e.solucion || []).map(s => [s.texto, s.ecuacion || '']), e.respuesta, ...(e.alternativas || [])]);
    for (let s = 0; s < 100; s++) { const a = i.ahoraTu.generar(s); junta([a.pregunta, ...a.opciones.map(o => o.texto), a.solucion.ecuacion]); const r = i.resuelve.generar(s); junta([r.enunciado, ...r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]); }
    junta([i.predice.pregunta, ...i.predice.opciones.map(o => o.texto), i.juega.lectura(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio])))]);
  }
  for (const t of textos) {
    assert.ok(!/(?<![\d,])1π/.test(t), `«1π» en «${t}»`);
    assert.ok(!/\d,\d{4,}π/.test(t), `π con decimales de más en «${t}»`);
  }
});

const grilla = (j, pred = () => true) => { const out = []; const rec = (k, v) => { if (k === j.controles.length) { if (pred(v)) out.push(v); return; } const c = j.controles[k]; if (c.opciones) { for (const o of c.opciones) rec(k + 1, Object.assign({}, v, { [c.id]: o.valor })); return; } if (c.auto) { for (const q of [0, 0.25, 0.5, 0.75, 1]) rec(k + 1, Object.assign({}, v, { [c.id]: c.min + (c.max - c.min) * q })); return; } for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, Object.assign({}, v, { [c.id]: +x.toFixed(4) })); }; rec(0, {}); return out; };

test('las misiones: sin cumplir al abrir; en su grilla se cumplen solo donde dice la propuesta', () => {
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]))), `${i.id}: cumplida al abrir`);
  const sale = id => grilla(idea(id).juega, v => idea(id).juega.mision.logrado(v));
  // Idea 1: la primera rueda de la grilla que pasa de 2 m en una vuelta.
  assert.deepEqual(sale('pi').map(v => v.d), [65]);
  assert.ok(PI * 65 > 200 && PI * 60 < 200);
  // Idea 2: la altura de la fila (el apotema de la tajada) a menos de 1 mm del radio de 10 cm, desde 24 tajadas.
  const h = n => 10 * Math.cos(PI / n);
  assert.deepEqual(sale('area-del-circulo').map(v => v.n), grilla(idea('area-del-circulo').juega, v => 10 - h(v.n) < 0.1).map(v => v.n));
  assert.equal(sale('area-del-circulo')[0].n, 24);
  // Idea 3: la tercera parte del círculo. Idea 4: la vereda, el triple de la pileta. Idea 5: 800π cm² de vidrio.
  assert.deepEqual(sale('arco-y-sector').map(v => v.th), [120]);
  assert.deepEqual(sale('segmento-y-corona').map(v => v.R), grilla(idea('segmento-y-corona').juega, v => Math.abs((v.R * v.R - 9) - 3 * 9) < 1e-9).map(v => v.R));
  assert.deepEqual(sale('segmento-y-corona').map(v => v.R), [6]);
  assert.deepEqual(sale('trapecio-circular-y-lunulas').map(v => v.th), grilla(idea('trapecio-circular-y-lunulas').juega, v => tolera(v.th / 360 * PI * (2500 - 100), 800 * PI)).map(v => v.th));
});

test('las lecturas del juego dicen una relación verdadera en toda la grilla, separadas con «;» (nunca «·»: se leía como multiplicar)', () => {
  for (const i of def.ideas) assert.ok(!/   ·   /.test(sinDuros(plano(i.juega.lectura(Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio])))))), i.id);
  const L = (id, v) => sinDuros(plano(idea(id).juega.lectura(v))).split(';').map(x => x.trim());
  const T = (id, v) => sinDuros(plano(idea(id).juega.lectura(v)));
  for (const v of grilla(idea('pi').juega)) { const m = /L ≈ (\S+) cm; L ÷ d ≈ (\S+)/.exec(T('pi', v)); assert.ok(m && tolera(num(m[1]), PI * v.d) && tolera(num(m[2]), PI), T('pi', v)); }
  for (const v of grilla(idea('area-del-circulo').juega)) {
    const m = /base ≈ (\S+) cm; π · r ≈ (\S+) cm; altura ≈ (\S+) cm/.exec(T('area-del-circulo', v));
    assert.ok(m && tolera(num(m[1]), v.n * 10 * Math.sin(PI / v.n)) && tolera(num(m[2]), 10 * PI) && tolera(num(m[3]), 10 * Math.cos(PI / v.n)), T('area-del-circulo', v));
  }
  for (const v of grilla(idea('arco-y-sector').juega)) { const [, l, s] = L('arco-y-sector', v); assert.ok(tolera(valor(l), v.th / 360 * 12 * PI) && tolera(valor(s), v.th / 360 * 36 * PI), l); }
  for (const v of grilla(idea('segmento-y-corona').juega)) { const [ve, pi] = L('segmento-y-corona', v); assert.ok(tolera(valor(ve), PI * (v.R * v.R - 9)) && tolera(valor(pi), 9 * PI), ve); }
  for (const v of grilla(idea('trapecio-circular-y-lunulas').juega)) { const [, l] = L('trapecio-circular-y-lunulas', v); assert.ok(tolera(valor(l.replace('limpia', '')), v.th / 360 * PI * (2500 - 100)), l); }
});

test('las predicciones: la correcta sale de la cuenta, y cada distractor tiene su error y su «si fuera»', () => {
  const corr = id => valor(idea(id).predice.opciones.find(o => o.correcta).texto);
  assert.ok(Math.abs(corr('pi') - 2 * PI * 20 * 50 / 100) < 0.05);
  assert.equal(num(idea('area-del-circulo').predice.opciones.find(o => o.correcta).texto), (20 / 10) ** 2);
  assert.ok(Math.abs(corr('arco-y-sector') - PI * 30 / 6) < 0.05);
  assert.ok(tolera(corr('segmento-y-corona'), PI * (7 * 7 - 5 * 5)));
  assert.ok(tolera(corr('trapecio-circular-y-lunulas'), lunulas(6, 8)));
  for (const i of def.ideas) for (const o of i.predice.opciones.filter(z => !z.correcta)) assert.ok(o.error && o.siFuera, `${i.id}: ${o.texto}`);
});

// Lo que se sale del lienzo (el svg no recorta): cada línea y círculo contra su viewBox, con 2 de holgura.
function fueraDelLienzo(svg) {
  const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2], h = 2, mal = [];
  const ve = (x, y, que) => { if (x < -h || x > W + h || y < -h || y > H + h) mal.push(`${que} (${x.toFixed(1)}, ${y.toFixed(1)})`); };
  const at = (tag, k) => { const m = new RegExp(`\\s${k}="(-?[\\d.]+)"`).exec(tag); return m ? +m[1] : null; };
  for (const t of svg.match(/<line [^>]*>/g) || []) { ve(at(t, 'x1'), at(t, 'y1'), 'línea'); ve(at(t, 'x2'), at(t, 'y2'), 'línea'); }
  for (const t of svg.match(/<circle [^>]*>/g) || []) { const x = at(t, 'cx'), y = at(t, 'cy'), r = at(t, 'r') || 0; ve(x - r, y - r, 'círculo'); ve(x + r, y + r, 'círculo'); }
  return mal;
}
function todasLasFiguras() {
  const figs = [];
  const toma = (fg, donde) => { if (fg && fg.datos && fg.datos.objeto) figs.push([fg.datos, donde, fg.estado && fg.estado.corte !== undefined ? fg.estado.corte : Infinity]); };
  for (const i of def.ideas) {
    (i.lee.tarjetas || []).forEach((t, k) => toma(t.dibujo, `${i.id} lee ${k}`));
    for (const v of grilla(i.juega)) toma(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    toma(i.predice.dibujo, `${i.id} predice`); toma(i.predice.revelar, `${i.id} revelar`);
    i.mira.pasos.forEach((p, k) => figs.push([i.mira.datos, `${i.id} mira ${k}`, p.estado && p.estado.corte !== undefined ? p.estado.corte : k]));
    toma(i.regla.dibujo, `${i.id} regla`); toma(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => toma(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 30; s++) toma(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`);
  }
  for (const m of def.laboratorio) for (const v of grilla(m)) toma(m.dibujo(v), `laboratorio ${m.id} ${JSON.stringify(v)}`);
  return figs;
}

test('las figuras: sin NaN, dentro del lienzo, rótulos que caben, sin violeta ni verde; objetos marcados como de prueba', () => {
  const figs = todasLasFiguras(), mal = [];
  assert.ok(figs.length > 800);
  for (const [F, donde, corte] of figs) {
    if (/"color":"(f|d|c-f|c-d)"/.test(JSON.stringify(F))) mal.push(`${donde}: violeta o verde en la figura`);
    const svg = PO.dibujar(F, { corte });
    if (/NaN|undefined|Infinity/.test(svg)) mal.push(`${donde}: NaN en el dibujo`);
    if (PO.escenaCabe(F, corte) !== true) mal.push(`${donde}: un rótulo no cabe`);
    if (/data-objeto="(rueda|torta|plato|aspersor|agua|marco|andenes|caja|vidrio|plumilla)"/.test(svg) && !/data-prueba="si"/.test(svg)) mal.push(`${donde}: objeto sin data-prueba`);
    const sale = fueraDelLienzo(svg);
    if (sale.length) mal.push(`${donde}: se sale del lienzo: ${sale.slice(0, 2).join('; ')}`);
  }
  assert.deepEqual(mal, []);
});

test('«Ahora tú»: la correcta rehecha desde el texto (400 semillas por idea); una sola correcta; ninguna a menos del 2 %; con Datos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), t = plano(a.pregunta), c = a.opciones.find(o => o.correcta);
    assert.ok(a.datos && a.datos.length, `${i.id} ${s}: sin Datos`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}: menos de 4 opciones`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, a.opciones.length, `${i.id} ${s}: opciones repetidas`);
    const x = rehacer(t), vc = valor(c.texto);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(tolera(vc, x), `${i.id} ${s}: «${t}» da ${x}, la correcta dice ${plano(c.texto)}`);
    for (const o of a.opciones.filter(z => !z.correcta)) {
      const v = valor(o.texto);
      if (Number.isFinite(v)) assert.ok(Math.abs(v - x) >= 0.02 * x - 1e-9, `${i.id} ${s}: «${plano(o.texto)}» a menos del 2 % de ${x}`);
      assert.ok(o.siFuera && o.error, `${i.id} ${s}: distractor sin siFuera o sin código`);
    }
  }
});

test('«Así se resuelve»: la respuesta rehecha desde el enunciado (400 semillas por idea), con sus cinco pasos', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const r = i.resuelve.generar(s), t = plano(r.enunciado), x = rehacer(t);
    assert.deepEqual(r.pasos.map(p => p.tipo), ['pide', 'datos', 'regla', 'cuentas', 'sentido'], `${i.id} ${s}`);
    assert.ok(Number.isFinite(x), `${i.id} ${s}: no se pudo rehacer «${t}»`);
    assert.ok(tolera(valor(r.respuesta), x), `${i.id} ${s}: «${t}» da ${x}, la respuesta dice ${plano(r.respuesta)}`);
  }
});

test('el laboratorio: cada mesa con su idea, invitaciones que se pueden cumplir en su grilla', () => {
  const ids = def.ideas.map(i => i.id);
  for (const m of def.laboratorio) {
    assert.ok((def.laboratorioIdeas[m.id] || []).every(x => ids.includes(x)) && def.laboratorioIdeas[m.id].length, m.id);
    const g = grilla(m);
    for (const inv of m.invitaciones) {
      const ok = inv.logrado.length >= 2 ? g.some(v => g.some(w => w !== v && inv.logrado(v, [w]))) : g.some(v => inv.logrado(v));
      assert.ok(ok, `${m.id}: «${inv.texto}» no se puede cumplir`);
      assert.ok(!(inv.logrado.length >= 2 ? inv.logrado(Object.fromEntries(m.controles.map(c => [c.id, c.inicio])), []) : inv.logrado(Object.fromEntries(m.controles.map(c => [c.id, c.inicio])))), `${m.id}: «${inv.texto}» cumplida al abrir`);
    }
  }
});

// ---- Auditoría y lector en frío del 3 dic (docs/metodo/unidad/cierre-delegado.md) ----
const textoDe = x => sinDuros(plano(x));

test('π: la pregunta que no da 3,14 ni 22/7 no tiene opciones con decimales sacados de π (31π escrito 97,34); la de 3,14 da todo con 3,14', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const a = i.ahoraTu.generar(s), q = textoDe(a.pregunta) + ' ' + (a.datos || []).map(textoDe).join(' ');
    if (/3,14|22\/7/.test(q)) { assert.ok(a.opciones.every(o => !/π/.test(textoDe(o.texto))), `${i.id} ${s}: π en una pregunta con 3,14`); continue; }
    if (!a.opciones.some(o => /π/.test(textoDe(o.texto)))) for (const o of a.opciones) assert.ok(!/\d,\d\d/.test(textoDe(o.texto)), `${i.id} ${s}: «${textoDe(o.texto)}» sale de π ≈ 3,14 en una pregunta exacta`);
  }
  // Predice 1 dice «π vale unos 3,14»: sus opciones salen con 3,14 (125,6 m, no 125,7 m), y Predice 3 también lo dice.
  const p1 = idea('pi').predice;
  assert.deepEqual(p1.opciones.map(o => textoDe(o.texto)).sort(), ['20 m', '≈ 125,6 m', '≈ 31,4 m', '≈ 62,8 m'].sort());
  assert.ok(idea('arco-y-sector').predice.datos.some(d => /3,14/.test(textoDe(d))));
});

test('las lúnulas: cada ejercicio dice qué región se pide, y la correcta no es la única opción sin π', () => {
  const lun = [];
  for (const i of def.ideas) {
    lun.push(...i.ejemplos.filter(e => /lúnulas/.test(textoDe(e.enunciado))).map(e => ({ q: e.enunciado, datos: e.datos, ops: (e.alternativas || []).map(t => ({ texto: t })) })));
    for (let s = 0; s < 60; s++) { const a = i.ahoraTu.generar(s); if (/lúnulas/.test(textoDe(a.pregunta))) lun.push({ q: a.pregunta, datos: a.datos, ops: a.opciones }); }
  }
  lun.push({ q: idea('trapecio-circular-y-lunulas').predice.pregunta, datos: idea('trapecio-circular-y-lunulas').predice.datos, ops: idea('trapecio-circular-y-lunulas').predice.opciones });
  assert.ok(lun.length > 10);
  for (const l of lun) {
    assert.ok((l.datos || []).some(d => /lúnulas son las partes de los semicírculos de los catetos que quedan fuera del semicírculo de la hipotenusa/.test(textoDe(d))), textoDe(l.q));
    if (l.ops.length >= 4) assert.ok(l.ops.filter(o => !/π/.test(textoDe(o.texto))).length >= 2, `sola sin π: ${textoDe(l.q)}`);
  }
});

test('«En el mundo»: la pupila sin dos opciones iguales; la pista entre carriles de afuera (el 1 se mide distinto); Moray sin «más calor abajo»', () => {
  const pupila = { 'La novena parte': 1 / 9, 'La tercera parte': 1 / 3, 'La sexta parte': 1 / 6, 'La veintisieteava parte': 1 / 27, 'Dos tercios menos': 1 / 3 };
  const v = idea('area-del-circulo').mundo.pregunta.opciones.map(o => pupila[textoDe(o.texto)]);
  assert.ok(v.every(Number.isFinite)); assert.equal(new Set(v).size, v.length);
  const pista = textoDe(idea('arco-y-sector').mundo.pregunta.texto);
  assert.ok(!/carril 1\b/.test(pista), pista);
  assert.ok(!/más calor/.test(textoDe(idea('segmento-y-corona').mundo.parrafos)));
});

test('la teoría que pedía el lector: S = ℓ · r ÷ 2 en Mira y en la regla; el segmento y las lúnulas en su regla; lecturas con unidades', () => {
  const a3 = idea('arco-y-sector');
  assert.ok(a3.mira.pasos.some(p => /37,5π/.test(textoDe(p.ecuacion || ''))));
  assert.ok(/S = ℓ · r ÷ 2/.test(textoDe(a3.regla.ecuacion)));
  assert.ok(/triángulo es rectángulo/.test(textoDe(idea('segmento-y-corona').regla.texto)));
  assert.ok(/lúnulas = triángulo/.test(textoDe(idea('trapecio-circular-y-lunulas').regla.ecuacion)));
  assert.ok(/segmento circular[^.]*\. Se mide/.test(textoDe(idea('segmento-y-corona').lee.tarjetas[1].texto)));
  assert.match(textoDe(idea('area-del-circulo').juega.lectura({ n: 8 })), /base ≈ \S+ cm; π · r ≈ \S+ cm; altura ≈ \S+ cm/);
});

test('las figuras que pidió el lector: carretilla, aspersor con topes, plumilla, ojos; R en una llave desde el centro; sin letras de más', () => {
  const svg = fg => PO.dibujar(fg.datos, fg.estado || {});
  assert.match(svg(idea('pi').predice.dibujo), /data-objeto="carretilla"/);
  assert.match(svg(idea('arco-y-sector').juega.dibujo({ th: 90 })), /data-objeto="tope"/);
  const pl = idea('trapecio-circular-y-lunulas').juega.dibujo({ th: 60 });
  assert.match(svg(pl), /data-objeto="plumilla"/);
  assert.ok(pl.datos.cotas.some(c => c.de === 'O' && c.color === 'i'), 'R va en una llave desde el eje');
  assert.ok(!(pl.datos.ladosRot || []).some(l => l.texto === 'R'), 'R ya no va junto al borde recto');
  assert.match(svg(idea('area-del-circulo').mundo.figura), /data-objeto="ojo"/);
  const e14 = idea('segmento-y-corona').ejemplos[13];
  assert.ok(e14.figura.datos.figura.puntos.every(p => !/^[ABCD]$/.test(p.rotulo || '')), 'letras A a D en el dibujo');
  assert.ok(idea('trapecio-circular-y-lunulas').ejemplos[13].figura, 'el ejemplo 14 de la idea 5 sin dibujo');
  const mantel = idea('area-del-circulo').resuelve.generar(0).dibujo.datos.figura.segmentos;
  assert.ok(mantel.some(s => s.de === '~a' && s.a === '~b'), 'el tramo que cuelga del mantel no está marcado');
});

test('textos del lector y del auditor: sin «Dos cuarto», «se llevan» ni «media luna»; los distractores dicen su error completo', () => {
  const todo = def.ideas.map(i => i.ejemplos.map(e => textoDe([e.titulo, e.enunciado, ...(e.solucion || []).map(s => s.texto)])).join(' ')).join(' ');
  for (const mal of ['Dos cuarto ', 'se llevan', 'media luna', 'usa círculos enteros']) assert.ok(!todo.includes(mal), mal);
  assert.ok(todo.includes('5π cm toma 25 cm como radio y cuenta solo la ida'));
  for (let s = 0; s < 50; s++) for (const o of idea('pi').ahoraTu.generar(s).opciones) assert.ok(!/ancho de la rueda/.test(textoDe(o.siFuera || '')));
});
