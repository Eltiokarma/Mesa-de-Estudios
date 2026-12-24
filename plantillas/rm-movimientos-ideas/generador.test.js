// Pruebas del generador rm-movimientos-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del generador:
// lee el enunciado que ve el alumno y lo resuelve por otro camino (giros con seno y coseno, reflejos midiendo la
// distancia al espejo, fichas probando k uno por uno, la diagonal con Math.hypot).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const n = s => +String(s).replace('−', '-').replace(',', '.');
const pt = s => s.replace(/[()]/g, '').split('; ').map(n);
const k = p => `${Math.round(p[0] * 1e6) / 1e6 + 0};${Math.round(p[1] * 1e6) / 1e6 + 0}`;
const rot = (A, a, C = [0, 0]) => { const t = a * Math.PI / 180, x = A[0] - C[0], y = A[1] - C[1]; return [C[0] + x * Math.cos(t) - y * Math.sin(t), C[1] + x * Math.sin(t) + y * Math.cos(t)]; };
const N = '(−?[\\d,]+)', PT = '(\\(−?\\d+; −?\\d+\\))';

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
  let m;
  if ((m = t.match(new RegExp(`paso ${PT}\\. Su vértice A está en ${PT}`)))) { const d = pt(m[1]), A = pt(m[2]); return k([A[0] + d[0], A[1] + d[1]]); }
  if ((m = t.match(new RegExp(`A pasó de ${PT} a ${PT}\\. Su vértice B estaba en ${PT}`)))) { const [A, A2, B] = [m[1], m[2], m[3]].map(pt); return k([B[0] + A2[0] - A[0], B[1] + A2[1] - A[1]]); }
  if ((m = t.match(new RegExp(`A pasó de ${PT} a ${PT}\\. ¿Cuál fue el paso`)))) { const [A, A2] = [m[1], m[2]].map(pt); return k([A2[0] - A[0], A2[1] - A[1]]); }
  const sentido = s => (s === 'antihorario' ? 1 : -1);
  if ((m = t.match(new RegExp(`A${PT} gira (\\d+)° en sentido (\\w+) alrededor del origen`)))) return k(rot(pt(m[1]), sentido(m[3]) * +m[2]));
  if ((m = t.match(new RegExp(`gira (\\d+)° en sentido (\\w+) alrededor del chinche, en el origen O\\. Su punto A estaba en ${PT}`)))) return k(rot(pt(m[3]), sentido(m[2]) * +m[1]));
  if ((m = t.match(new RegExp(`A${PT} gira (\\d+)° en sentido (\\w+) alrededor del punto C${PT}`)))) return k(rot(pt(m[1]), sentido(m[3]) * +m[2], pt(m[4])));
  if ((m = t.match(new RegExp(`A${PT} se refleja en el eje (x|y)`)))) { const A = pt(m[1]); return k(m[2] === 'x' ? [A[0], -A[1]] : [-A[0], A[1]]); }
  if ((m = t.match(new RegExp(`A${PT} se refleja en la recta (x|y) = ${N}`)))) { const A = pt(m[1]), c = n(m[3]); if (m[2] === 'x') { const dist = A[0] - c; return k([c - dist, A[1]]); } const dist = A[1] - c; return k([A[0], c - dist]); }
  if ((m = t.match(new RegExp(`A${PT} respecto del punto C${PT}`)))) { const A = pt(m[1]), C = pt(m[2]); return k([C[0] - (A[0] - C[0]), C[1] - (A[1] - C[1])]); }
  if ((m = t.match(new RegExp(`foto de ${N} cm² se amplía con factor k = ${N}`)))) return String(Math.round(n(m[1]) * n(m[2]) ** 2 * 1e6) / 1e6);
  if ((m = t.match(new RegExp(`áreas de ${N} m² y ${N} m²\\. El perímetro del menor es ${N} m`)))) return String(n(m[3]) * Math.sqrt(n(m[2]) / n(m[1])));
  if ((m = t.match(/armada con (\d+) fichas .* Con (\d+) fichas/))) { let best = 0; for (let q = 1; +m[1] * q * q <= +m[2]; q++) best = +m[1] * q * q; return String(best); }
  if ((m = t.match(new RegExp(`moneda de ${N} cm de radio rueda sin resbalar por fuera de un (triángulo equilátero|cuadrado) de ${N} cm de lado`)))) { const r = n(m[1]), lados = m[2] === 'cuadrado' ? 4 : 3; return `${2 * r}|${lados * n(m[3])}`; }
  if ((m = t.match(new RegExp(`moneda de ${N} cm de radio rueda sin resbalar alrededor de un disco fijo de ${N} cm`)))) return String((n(m[2]) + n(m[1])) / n(m[1]));
  if ((m = t.match(new RegExp(`rueda de ${N} cm de radio rueda sin resbalar por un piso recto y da (\\d+) vueltas`)))) return `${2 * n(m[1]) * +m[2]}|0`;
  if ((m = t.match(new RegExp(`mide ${N} cm y gira (\\d+)°`)))) return `${2 * n(m[1]) * +m[2] / 360}|0`;
  if ((m = t.match(new RegExp(`caja de ${N} cm de alto y ${N} cm de ancho`)))) return `${Math.hypot(n(m[1]), n(m[2])) / 2}|0`;
  if ((m = t.match(new RegExp(`rectángulo de ${N} cm por ${N} cm gira 90°`)))) { const a = n(m[1]), b = n(m[2]); return `${Math.hypot(a, b) ** 2 / 4}|${a * b}`; }
  throw new Error(`no sé recalcular: ${t}`);
}
const igual = (a, b) => String(a) === String(b) || String(a).split('|').every((x, i) => Math.abs(+x - +String(b).split('|')[i]) < 1e-9) || String(a).split(';').every((x, i) => Math.abs(+x - +String(b).split(';')[i]) < 1e-9);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    assert.equal(p.respuesta.valor, c.esperado, c.semilla);
    assert.equal(gen.calc.resolver(c.entrada), c.esperado, c.semilla);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p._datos.idea, idea);
    assert.ok(igual(recalcular(p), p.respuesta.valor), `${idea} ${s}: ${recalcular(p)} y no ${p.respuesta.valor}`);
  }
});

test('las alternativas: textos distintos, una correcta, y cada incorrecta explica su error', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${s}: repetidas`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(a.error && a.error.id && a.error.explicacion, `${s}: sin explicación`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos; texto sin NaN, undefined ni decimales con punto', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length > 0);
    for (const d of p.datos) assert.ok(String(d).split(/\s+/).length <= 22, d);
    const txt = plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.solucion]);
    assert.ok(!/NaN|undefined|\d\.\d|(^|[^\d,])1π|\+ −|− −/.test(txt), txt);
  }
});

// Figura de los giros y reflejos (Karma, Mesa de revisión, 24 dic): la pieza de la unidad con los datos del enunciado y
// nada más. Se lee el enunciado (no los _datos) y se compara con lo que dibuja la pieza: A (y C) donde dice el texto, el
// espejo en la recta del texto, ningún punto, trazo ni rótulo en A′, todo dentro del lienzo y ningún rótulo encima de
// otro, de un trazo ni de los números de los ejes (que van todos).
const Pieza = require('../../nucleo/kit/piezas/rm-movimientos.js');
const RP = require('../../nucleo/kit/piezas/rm-pruebas.js');
const CON_FIGURA = ['giro90', 'giro-grande', 'giro-centro', 'refl-eje', 'refl-recta', 'refl-central'];
// Trazos del SVG como segmentos (o círculos y cajas), como en nucleo/kit/piezas/rm-movimientos.test.js.
function trazos(svg) {
  const out = [], at = (a, k) => { const m = a.match(new RegExp(`\\s${k}="(-?[\\d.]+)"`)); return m ? +m[1] : null; };
  for (const [, tag, a] of svg.matchAll(/<(line|rect|circle|path)\b([^>]*)>/g)) {
    if (/data-caja="si"/.test(a)) continue;
    const w = at(a, 'stroke-width') || 0;
    if (tag === 'line') out.push({ tag, segs: [[at(a, 'x1'), at(a, 'y1'), at(a, 'x2'), at(a, 'y2')]], w });
    else if (tag === 'circle') out.push({ tag, c: [at(a, 'cx'), at(a, 'cy'), at(a, 'r') + w / 2] });
    else if (tag === 'rect') out.push({ tag, caja: { x0: at(a, 'x'), y0: at(a, 'y'), x1: at(a, 'x') + at(a, 'width'), y1: at(a, 'y') + at(a, 'height') } });
    else {
      const d = (a.match(/\sd="([^"]+)"/) || [])[1] || '', pts = [...d.matchAll(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].map(q => [+q[1], +q[2]]);
      if (/Z/.test(d) && pts.length) pts.push(pts[0]);
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
      if (pts.length <= 4 && /Z/.test(d) && Math.max(...xs) - Math.min(...xs) < 20 && Math.max(...ys) - Math.min(...ys) < 20) out.push({ tag, caja: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } });
      else out.push({ tag, segs: pts.slice(1).map((q, i) => [pts[i][0], pts[i][1], q[0], q[1]]), w });
    }
  }
  return out;
}
function segToca(b, [x1, y1, x2, y2], e) {
  const X0 = b.x0 - e, X1 = b.x1 + e, Y0 = b.y0 - e, Y1 = b.y1 + e, dx = x2 - x1, dy = y2 - y1;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x1 - X0], [dx, X1 - x1], [-dy, y1 - Y0], [dy, Y1 - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
const toca = (b, f) => (f.segs ? f.segs.some(sg => segToca(b, sg, f.w / 2 - 0.5))
  : f.c ? Math.hypot(Math.max(b.x0, Math.min(f.c[0], b.x1)) - f.c[0], Math.max(b.y0, Math.min(f.c[1], b.y1)) - f.c[1]) < f.c[2] - 0.5
    : RP.pisa(b, f.caja));
// Lo que dice el enunciado: A, el centro (O o C) y el espejo.
function leerFigura(p) {
  const t = plano(p.enunciado), A = pt(t.match(new RegExp(`A(?: estaba en |)${PT}`))[1]);
  const mc = t.match(new RegExp(`C${PT}`)), C = mc ? pt(mc[1]) : null;
  const me = t.match(/en el eje (x|y)\b/), mr = t.match(new RegExp(`en la recta (x|y) = ${N}`));
  const espejo = me ? (me[1] === 'x' ? { y: 0 } : { x: 0 }) : mr ? { [mr[1]]: n(mr[2]) } : null;
  return { A, C, espejo, chinche: /chinche/.test(t) };
}
const cerca = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;

test('figura de los giros y reflejos: dibuja los datos del enunciado y nunca A′ (400 semillas por tipo)', () => {
  const malos = [];
  for (const tipo of CON_FIGURA) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { tipo }), donde = `${tipo} ${s}`;
    if (!p.escena || p.escena.pieza !== 'rm-movimientos' || !p.escena.datos) { malos.push(`${donde}: sin figura`); continue; }
    const d = p.escena.datos, L = leerFigura(p), R = pt(p.alternativas.find(a => a.correcta).texto);
    const centro = L.C || [0, 0];
    // Los puntos: A (y C) donde dice el texto, con su nombre; ninguno más.
    const nombres = d.puntos.map(q => q.t).sort().join(',');
    if (nombres !== (L.C ? 'A,C' : 'A')) malos.push(`${donde}: puntos ${nombres}`);
    const pA = d.puntos.find(q => q.t === 'A'), pC = d.puntos.find(q => q.t === 'C');
    if (!pA || !cerca([pA.x, pA.y], L.A)) malos.push(`${donde}: A no está en ${L.A}`);
    if (L.C && (!pC || !cerca([pC.x, pC.y], L.C))) malos.push(`${donde}: C no está en ${L.C}`);
    // Giros: el radio va del centro a A. Reflejos: el espejo es la recta del texto.
    if (/^giro/.test(tipo) && !(d.lineas.length === 1 && cerca(d.lineas[0].de, centro) && cerca(d.lineas[0].a, L.A))) malos.push(`${donde}: el radio no va del centro a A`);
    if (/^refl-(eje|recta)/.test(tipo) && JSON.stringify(d.espejo) !== JSON.stringify(L.espejo)) malos.push(`${donde}: espejo ${JSON.stringify(d.espejo)} y no ${JSON.stringify(L.espejo)}`);
    if (!/^refl-(eje|recta)/.test(tipo) && d.espejo) malos.push(`${donde}: espejo de más`);
    if (L.chinche !== !!d.chinche || (d.chinche && !cerca(d.chinche, [0, 0]))) malos.push(`${donde}: chinche`);
    // Nada en A′: ni un punto, ni el extremo de un trazo, ni un vértice, ni el chinche, ni un rótulo «A′».
    const dibujados = d.puntos.map(q => [q.x, q.y]).concat(...(d.lineas || []).map(l => [l.de, l.a]), ...(d.figuras || []).map(f => f.puntos), d.chinche ? [d.chinche] : []);
    if (dibujados.some(q => cerca(q, R))) malos.push(`${donde}: dibuja A′ ${R}`);
    const svg = Pieza.dibujar(d, {}), g = Pieza.geometria(d);
    if (/A′|A&#8242;/.test(svg) || /A′/.test(p.escena.alt)) malos.push(`${donde}: rótulo A′`);
    for (const [, cx, cy] of svg.matchAll(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)"/g)) if (Math.hypot(+cx - g.X(R[0]), +cy - g.Y(R[1])) < 1) malos.push(`${donde}: un círculo en A′`);
    // A dibujado a escala: su círculo está en las coordenadas de A.
    if (![...svg.matchAll(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="4"/g)].some(m => Math.hypot(+m[1] - g.X(L.A[0]), +m[2] - g.Y(L.A[1])) < 0.6)) malos.push(`${donde}: A fuera de escala`);
    // La ventana cubre A y el centro, no queda más alta que ancha ni pasa de 9 de ancho (con menos de 30 px por unidad,
    // los números de los ejes tapan los puntos). El encuadre no depende del giro pedido: el mismo con cualquier ángulo.
    const [x0, x1, y0, y1] = d.ventana;
    for (const q of [L.A, centro]) if (!(q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1)) malos.push(`${donde}: ${q} fuera de la ventana`);
    if (y1 - y0 > x1 - x0) malos.push(`${donde}: ventana más alta que ancha`);
    if (x1 - x0 > 10) malos.push(`${donde}: ventana de ${x1 - x0} de ancho`);
    if (/^giro/.test(tipo)) for (const giro of [90, -90, 180, 450, -630]) if (JSON.stringify(gen.calc.figura(Object.assign({}, p._datos, { giro }))) !== JSON.stringify(p.escena)) malos.push(`${donde}: la figura cambia con el giro`);
    // Todo dentro del lienzo; ningún rótulo pisa a otro ni a un trazo (los números de los ejes, con halo, sí cruzan trazos).
    const alto = RP.altoDe(svg), cajas = RP.cajas(svg), txt = cajas.filter(b => b.tag === 'text'), fs = trazos(svg);
    for (const b of cajas) if (!(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99)) malos.push(`${donde}: ${b.tag} ${b.txt || ''} fuera del lienzo`);
    const halo = [...svg.matchAll(/<text\b([^>]*)>/g)].map(m => /data-halo="si"/.test(m[1]));
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) if (RP.pisa(txt[i], txt[j])) malos.push(`${donde}: «${txt[i].txt}» pisa «${txt[j].txt}»`);
      if (!halo[i]) for (const f of fs) if (toca(txt[i], f)) malos.push(`${donde}: «${txt[i].txt}» pisa un ${f.tag}`);
    }
    // Ningún número de los ejes (con su halo) tapa un punto de los datos.
    const puntosPx = d.puntos.map(q => [g.X(q.x), g.Y(q.y)]);
    for (let i = 0; i < txt.length; i++) if (halo[i]) for (const [cx, cy] of puntosPx) if (toca(txt[i], { c: [cx, cy, 5] })) malos.push(`${donde}: el número «${txt[i].txt}» tapa un punto`);
    // Los ejes llevan todos sus números.
    const nums = [...svg.matchAll(/<text data-halo="si"[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
    for (let x = Math.floor(x0) + 1; x <= Math.ceil(x1) - 1; x++) if (x && !nums.includes(String(x).replace('-', '−'))) malos.push(`${donde}: falta el ${x} del eje x`);
    for (let y = Math.floor(y0) + 1; y <= Math.ceil(y1) - 1; y++) if (y && !nums.includes(String(y).replace('-', '−'))) malos.push(`${donde}: falta el ${y} del eje y`);
  }
  const unicos = [...new Set(malos)];
  assert.deepEqual(unicos.slice(0, 30), [], `${unicos.length} fallas`);
});

test('figura: solo los tipos de giro y reflejo la llevan', () => {
  for (const tipos of Object.values(gen.TIPOS_POR_IDEA)) for (const tipo of tipos) for (let s = 0; s < 20; s++) {
    const p = gen.generar(s, { tipo });
    assert.equal(!!p.escena, CON_FIGURA.includes(tipo), `${tipo} ${s}`);
    assert.equal(p.figura, undefined);
  }
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });

test('cada tipo de reflejo trae en Datos solo su regla (el espejo x = c no muestra la simetría central)', () => {
  const debe = { 'refl-eje': /eje [xy]:/, 'refl-recta': /recta [xy] = c/, 'refl-central': /Simetría central/ };
  for (const [tipo, re] of Object.entries(debe)) for (let s = 0; s < 100; s++) {
    const d = gen.generar(s, { tipo }).datos.map(plano);
    assert.ok(d.every(l => re.test(l)), `${tipo} ${s}: ${d.join(' | ')}`);
  }
});

// Segunda auditoría (24 dic): la región barrida se resuelve con el área del sector; antes sus Datos traían la del arco.
test('la región barrida trae en Datos el área del sector y la diagonal; el arco y la esquina, la del arco', () => {
  for (let s = 0; s < 100; s++) {
    const reg = gen.generar(s, { tipo: 'region' }).datos.map(plano).join(' | ');
    assert.match(reg, /Sector[^|]*θ\/360 · πr²/, `region ${s}: ${reg}`);
    assert.match(reg, /Diagonal/, `region ${s}`);
    assert.doesNotMatch(reg, /2πr/, `region ${s}: ${reg}`);
    for (const tipo of ['arco', 'esquina']) assert.match(gen.generar(s, { tipo }).datos.map(plano).join(' | '), /θ\/360 · 2πr/, `${tipo} ${s}`);
  }
});
