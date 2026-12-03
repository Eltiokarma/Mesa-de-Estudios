// Pruebas de «Razonamiento con figuras» (práctica de geometria.razonamiento-con-figuras, etapa 14): casos.json
// (calculados aparte, con un script que no usa el generador), un recálculo independiente que lee el enunciado y cuenta
// por enumeración (baldosas una por una, la cenefa caminada, las reglas leídas de los Datos, ternas de rectas, parejas de
// listones y cubitos uno por uno), fugas, tipos por idea, una sola correcta, el recuadro «Datos» e igualdades escritas.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const numeros = t => (sinDuros(t).replace(/\d+\.ª/g, '').match(/\d+(?:,\d+)?/g) || []).map(num);

// Borde de un conjunto de casillas: lados que no tocan otra casilla del conjunto.
function borde(celdas) {
  const s = new Set(celdas.map(c => c.join(','))); let n = 0;
  for (const [x, y] of celdas) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!s.has(`${x + dx},${y + dy}`)) n++;
  return n;
}
// La cenefa: rayas de la figura n caminando desde la 1.ª.
const rayas = (n, k) => { let r = 1; for (let i = 1; i < n; i++) r = r === k ? 1 : r + 1; return r; };
const flecha = n => { let g = 0; for (let i = 1; i < n; i++) g = (g + 1) % 4; return g; };
// Una regla escrita «a · b − c» evaluada con su texto (no con la tabla del generador).
const evaluar = (t, q) => Function('a', 'b', 'c', 'd', `return ${t.replace(/·/g, '*').replace(/−/g, '-')};`)(...q);
const reglasDe = datos => sinDuros(datos.map(plano).find(d => d.startsWith('La regla es')).replace(/^La regla es una de estas: |\.$/g, '')).split(/; | o /);
// Triángulos de r rayos desde (0, 0) y t rectas horizontales y = 1, 2, …: ternas de líneas con tres cruces distintos.
function triangulos(r, t) {
  const L = [];
  for (let i = 0; i < r; i++) { const a = Math.PI * (0.2 + 0.6 * i / (r - 1)); L.push({ rayo: true, dx: Math.cos(a), dy: Math.sin(a) }); }
  for (let j = 1; j <= t; j++) L.push({ rayo: false, y: j });
  const cruce = (A, B) => {
    if (A.rayo && B.rayo) return [0, 0];
    if (!A.rayo && !B.rayo) return null;
    const R = A.rayo ? A : B, H = A.rayo ? B : A, s = H.y / R.dy;
    return s > 0 ? [s * R.dx, s * R.dy] : null;
  };
  let n = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) {
    const p = [cruce(L[i], L[j]), cruce(L[i], L[k]), cruce(L[j], L[k])];
    if (p.some(x => !x)) continue;
    const area = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]);
    if (Math.abs(area) > 1e-9) n++;
  }
  return n;
}
// Rectángulos de una ventana a × b (eligiendo dos listones de cada sentido); con estrella, solo los que la contienen.
function rectangulos(a, b, estrella) {
  let n = 0;
  for (let y1 = 0; y1 <= a; y1++) for (let y2 = y1 + 1; y2 <= a; y2++) for (let x1 = 0; x1 <= b; x1++) for (let x2 = x1 + 1; x2 <= b; x2++) {
    if (estrella) { const [fi, co] = estrella; if (!(y1 < fi && fi <= y2 && x1 < co && co <= x2)) continue; }
    n++;
  }
  return n;
}
// Cubitos de un cubo n × n × n según cuántas caras pintadas tienen.
function caras(n) {
  const c = [0, 0, 0, 0];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) c[[x, y, z].filter(u => u === 0 || u === n - 1).length]++;
  return c;
}

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), tipo = p._datos.tipo, N = numeros(t);
  switch (tipo) {
    case 'fila': { const [n, l] = N; return borde(Array.from({ length: n }, (_, i) => [i, 0])) * l; }
    case 'rect': { const [, l, a, b] = N, c = []; for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) c.push([x, y]); return borde(c) * l; }
    case 'hueco': {
      const [a, b, l] = N, c = []; for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) c.push([x, y]);
      // Cualquier baldosa de arriba que no es esquina da lo mismo: se prueban todas.
      const vals = new Set(); for (let x = 1; x < b - 1; x++) vals.add(borde(c.filter(q => !(q[0] === x && q[1] === 0))) * l);
      assert.equal(vals.size, 1); return [...vals][0];
    }
    case 'lugar': { const k = N[N.length - 3], m = N[N.length - 2], j = N[N.length - 1]; let vistos = 0; for (let n = 1; ; n++) if (rayas(n, k) === j && ++vistos === m) return n; }
    case 'vuelve': { const k = N[N.length - 1]; for (let n = 2; ; n++) if (rayas(n, k) === 1 && flecha(n) === 0) return n; }
    case 'cuantas': { const total = N[0], k = N[N.length - 3], j = N[N.length - 1]; let c = 0; for (let n = 1; n <= total; n++) if (rayas(n, k) === j) c++; return c; }
    case 'centro': case 'cuadro': {
      const m = tipo === 'centro' ? 3 : 4, cs = [0, 1, 2].map(i => N.slice(i * (m + 1), (i + 1) * (m + 1))), falta = N.slice(3 * (m + 1), 3 * (m + 1) + m);
      const ok = reglasDe(p.datos).filter(r => cs.every(c => evaluar(r, c.slice(0, m)) === c[m]));
      assert.equal(ok.length, 1, `${tipo}: cumplen ${ok.join(', ')}`);
      return evaluar(ok[0], falta);
    }
    case 'punta': {
      const cs = [0, 1].map(i => N.slice(i * 4, i * 4 + 4)), [a, c, x] = N.slice(8, 11);
      const ok = reglasDe(p.datos).filter(r => cs.every(q => evaluar(r, q.slice(0, 3)) === q[3]));
      assert.equal(ok.length, 1);
      const bs = []; for (let b = 1; b <= 200; b++) if (evaluar(ok[0], [a, b, c]) === x) bs.push(b);
      assert.equal(bs.length, 1); return bs[0];
    }
    case 'seg': { const n = N[0]; let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; }
    case 'aban': return triangulos(N[0], N[1]);
    case 'inv': { const S = N[0]; for (let n = 2; ; n++) { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; if (c === S) return n; if (c > S) throw new Error('sin p'); } }
    case 'ven': return rectangulos(N[0], N[1]);
    case 'varios': return rectangulos(N[0], N[1]) - N[0] * N[1];
    case 'est': return rectangulos(N[0], N[1], [N[2], N[3]]);
    case 'clase': { const n = N[0], q = /sin pintura/.test(t) ? 0 : /una cara/.test(t) ? 1 : 2; return caras(n)[q]; }
    case 'pila': { const n = N[1]; let c = 0; for (let piso = 0; piso < n; piso++) for (let x = 0; x < n - piso; x++) for (let y = 0; y < n - piso; y++) c++; return c; }
    case 'algo': { const c = caras(N[0]); return c[1] + c[2] + c[3]; }
    default: throw new Error(`tipo sin recálculo: ${tipo}`);
  }
}

probarGenerador(gen, { recalcular });
probarFugas(gen);

test('tipos por idea: las seis ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/razonamiento-con-figuras.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
  }
  const niveles = new Set(); for (let s = 0; s < 400; s++) niveles.add(gen.generar(s)._datos.nivel);
  assert.deepEqual([...niveles].sort(), [1, 2, 3]);
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), c.enunciado);
    assert.equal(p.respuesta.valor, c.esperado.valor, c.opciones.tipo);
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, sin repetidas y la respuesta rehecha desde el texto: 300 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.equal(r, p.respuesta.valor, `${tipo} ${s}`);
    assert.equal(p.alternativas.filter(a => a.valor === r).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
    for (const a of p.alternativas) assert.ok(Number.isInteger(a.valor) && a.valor > 0, `${tipo} ${s}: «${a.texto}» no es un entero positivo`);
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta y sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' '));
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Z(+−÷·²³]\s*$/.test(antes) || /^\s*[·+−÷(a-zA-Z²³]/.test(despues)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 1e-9, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});

test('sin «1 rayas», «1 filas» ni números con «1 columnas»: plurales bien (texto-crudo)', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`pl${s}`, { tipo }), t = sinDuros(plano(p.enunciado) + plano(p.pregunta) + plano(p.solucion) + p.alternativas.map(a => (a.error ? a.error.explicacion : '')).join(' '));
    assert.ok(!/(^|[^\d,])1 (rayas|filas|columnas|baldosas|cajas|puntos)\b/.test(t), `${tipo} ${s}: «${t}»`);
  }
});
