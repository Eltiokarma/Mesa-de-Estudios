/*
 * Juez de «Leyes del triángulo oblicuángulo»: lee la pregunta como texto y dice qué alternativa la responde, sin usar el
 * generador ni la unidad. Cuentas con Math.sin y Math.cos (con la convención del examen para 16°, 37°, 53° y 74°), la
 * cantidad de triángulos del caso ambiguo por fuerza bruta y los rumbos con ángulos medidos desde el norte.
 *   juez(pregunta) → (textoAlternativa) → true si la alternativa es la respuesta; null si no sabe leer la pregunta.
 *   valor(texto)   → el número que escribe un texto («5√3 − 5», «2√3/5», «12,8 cm», «120°»); NaN si no es un número.
 */
const RAD = Math.PI / 180;
const CONV = { 16: 7 / 25, 37: 3 / 5, 53: 4 / 5, 74: 24 / 25 };
const S = g => { const r = g > 90 ? 180 - g : g; return CONV[r] !== undefined ? CONV[r] : Math.sin(r * RAD); };
const C = g => { if (g === 90) return 0; const r = g > 90 ? 180 - g : g, s = g > 90 ? -1 : 1; return s * (CONV[90 - r] !== undefined ? CONV[90 - r] : Math.cos(r * RAD)); };
const T = g => S(g) / C(g);
// El seno del tercer ángulo, con la convención: sen (180° − A − B) = sen A cos B + cos A sen B.
const S3 = (A, B) => S(A) * C(B) + C(A) * S(B);
const cerca = (x, y, e = 1e-6) => Number.isFinite(x) && Math.abs(x - y) < e * Math.max(1, Math.abs(y));
// Un ángulo «de examen» a partir de su seno o su coseno: los notables y los de la convención; si no, el exacto.
const NOTABLES = [16, 30, 37, 45, 53, 60, 74, 90, 106, 120, 127, 135, 143, 150, 164];
const deCos = c => NOTABLES.find(g => cerca(C(g), c, 1e-9)) || Math.acos(c) / RAD;
const deSen = s => NOTABLES.filter(g => g <= 90).find(g => cerca(S(g), s, 1e-9)) || Math.asin(s) / RAD;

function valor(t) {
  let s = String(t).replace(/≈.*$/, '').replace(/\b(cm|km|m)\b|°/g, '').replace(/−/g, '-').replace(/,/g, '.').trim();
  s = s.replace(/(\d)\s*√\s*(\d+)/g, '$1*Math.sqrt($2)').replace(/√\s*(\d+)/g, 'Math.sqrt($1)');
  if (!s || !/^[\d\s.+\-*/()Mathsqrt]+$/.test(s)) return NaN;
  try { return Function(`return (${s})`)(); } catch (e) { return NaN; }
}
const n = t => valor(t);
// Cuántos triángulos dan A, b y a (lado lado ángulo), por fuerza bruta: cortes del compás de radio a con la base.
function cuantos(A, b, a) {
  const Cx = b * C(A), Cy = b * S(A);
  if (Math.abs(Cy - a) < 1e-9) return { n: 1, recto: true, Bs: [90] };
  // f(c): distancia de (c, 0) a C menos a; cada cambio de signo con c > 0 es un vértice B posible.
  const Bs = [], f = c => Math.hypot(c - Cx, Cy) - a, N = 99991, paso = 4 * (a + b) / N, ang = c => 180 - Math.atan2(Cy, Cx - c) / RAD;
  let prev = f(1e-7), cp = 1e-7;
  for (let i = 1; i <= N; i++) {
    const c = i * paso, v = f(c);
    if (v === 0) { Bs.push(ang(c)); prev = f(c + paso / 2); cp = c + paso / 2; continue; }
    if (prev * v < 0) { let lo = cp, hi = c; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } Bs.push(ang((lo + hi) / 2)); }
    prev = v; cp = c;
  }
  return { n: Bs.length, recto: false, Bs };
}
// Rumbos: ángulo desde el norte en sentido horario, y de vuelta al texto «S 60° E».
const azim = (ns, t, eo) => ({ NE: t, SE: 180 - t, SO: 180 + t, NO: 360 - t })[ns + eo];
const deAzim = z => { z = ((z % 360) + 360) % 360; if (z < 90) return `N ${z}° E`; if (z < 180) return `S ${180 - z}° E`; if (z < 270) return `S ${z - 180}° O`; return `N ${360 - z}° O`; };
const lee = t => { const m = /([NS]) (\d+)° ([EO])/.exec(t); return azim(m[1], +m[2], m[3]); };
const entre = (z1, z2) => { const d = Math.abs(z1 - z2) % 360; return Math.min(d, 360 - d); };

const LECTORES = [
  // ley de senos
  [/A = (\d+)°, B = (\d+)° y el lado a mide (\d+) c?m\. ¿Cuánto mide el lado b\?/, m => x => cerca(n(x), m[3] * S(+m[2]) / S(+m[1]))],
  [/A = (\d+)°, B = (\d+)° y el lado AB mide (\d+) c?m\. ¿Cuánto mide el lado BC\?/, m => x => cerca(n(x), m[3] * S(+m[1]) / S3(+m[1], +m[2]))],
  [/sen A : sen B : sen C = (\d+) : (\d+) : (\d+) y el perímetro mide (\d+) cm\. ¿Cuánto mide el lado mayor\?/, m => x => cerca(n(x), m[4] * Math.max(+m[1], +m[2], +m[3]) / (+m[1] + +m[2] + +m[3]))],
  [/están en la razón (\d+) : (\d+) : (\d+), y el lado menor mide (\d+) cm\. ¿Cuánto mide el lado mayor\?/, m => { const k = 180 / (+m[1] + +m[2] + +m[3]), g = [m[1] * k, m[2] * k, m[3] * k]; return x => cerca(n(x), m[4] * Math.sin(Math.max(...g) * RAD) / Math.sin(Math.min(...g) * RAD)); }],
  // caso ambiguo
  [/A = (\d+)°, b = ([\d√]+) y a = ([\d,√]+)\. ¿Cuántos triángulos/, m => { const r = cuantos(+m[1], n(m[2]), n(m[3])); const t = r.n === 0 ? 'Ninguno' : r.n === 2 ? 'Dos' : r.recto ? 'Uno, rectángulo en B' : 'Uno, no rectángulo'; return x => x === t; }],
  [/A = (\d+)°, b = ([\d√]+) y a = ([\d√]+)\. Con la ley de senos .* la calculadora da B [=≈] (\d+)°\. ¿Cuál es el otro valor posible de B\?/, m => { const r = cuantos(+m[1], n(m[2]), n(m[3])); return x => r.n === 2 && cerca(n(x), 180 - m[4], 1e-9) && Math.abs(Math.max(...r.Bs) - n(x)) < 1; }],
  [/A = (\d+)°, b = ([\d√]+), a = ([\d√]+) y (el ángulo ([BC]) es obtuso|sus tres ángulos son agudos)\. ¿Cuánto mide el ángulo ([BC])\?/, m => {
    const A = +m[1], b = n(m[2]), a = n(m[3]), sB = b * S(A) / a, B1 = deSen(sB), Bs = [B1, 180 - B1].filter(B => A + B < 180 - 1e-9);
    const sirven = Bs.filter(B => (m[5] === 'B' ? B > 90 : m[5] === 'C' ? 180 - A - B > 90 : B < 90 && 180 - A - B < 90));
    if (sirven.length !== 1) return () => false;
    const v = m[6] === 'B' ? sirven[0] : 180 - A - sirven[0];
    return x => cerca(n(x), v, 1e-9);
  }],
  // ley de cosenos
  [/b = ([\d√]+), c = ([\d√]+) y el ángulo A entre ellos mide (\d+)°\. ¿Cuánto mide el lado a\?/, m => x => cerca(n(x), Math.sqrt(n(m[1]) ** 2 + n(m[2]) ** 2 - 2 * n(m[1]) * n(m[2]) * C(+m[3])))],
  [/miden a = (\d+), b = (\d+) y c = (\d+)\. ¿Cuánto mide el ángulo A/, m => x => cerca(n(x), deCos((m[2] ** 2 + m[3] ** 2 - m[1] ** 2) / (2 * m[2] * m[3])), 1e-9)],
  [/se cumple a² = b² \+ c² ([+−]) (√\d+ )?bc\. ¿Cuánto mide el ángulo A\?/, m => { const k = m[2] ? n(m[2]) : 1, cosA = (m[1] === '+' ? -k : k) / 2; return x => cerca(n(x), deCos(cosA), 1e-9); }],
  [/se cumple \(b \+ c − a\)\(b \+ c \+ a\) = (\d*)bc\. ¿Cuánto mide el ángulo A\?/, m => { const k = m[1] ? +m[1] : 1; return x => cerca(n(x), deCos((k - 2) / 2), 1e-9); }], // b² + c² − a² = (k − 2)bc
  // ¿qué ley?
  [/se conocen (.*)\. ¿Con qué se halla (el lado|el ángulo) ([ABCabc])\?/, m => {
    const d = m[1], lados = (d.match(/\b[abc] = /g) || []).length, angs = (d.match(/\b[ABC] = /g) || []).length + (/el ángulo [ABC] entre/.test(d) ? 1 : 0);
    let ley;
    if (/entre ellos/.test(d) || lados === 3) ley = 'Ley de cosenos';
    else if (angs === 2 || (lados === 2 && angs === 1)) ley = 'Ley de senos';
    return x => x === ley;
  }],
  [/B = (\d+)°, C = (\d+)° y BC = (\d+)\. ¿Cuánto mide la altura que baja desde A\?/, m => x => cerca(n(x), m[3] / (1 / T(+m[1]) + 1 / T(+m[2])))],
  [/B = (\d+)°, C = (\d+)° y AB = ([\d√]+)\. ¿Cuánto mide (BC|AC)\?/, m => { const B = +m[1], Cg = +m[2], c = n(m[3]), a = c * S3(B, Cg) / S(Cg), b = c * S(B) / S(Cg); return x => cerca(n(x), m[4] === 'BC' ? a : b); }],
  // proyecciones y tangentes
  [/a = ([\d√]+), b = ([\d√]+), A = (\d+)° y B = (\d+)°\. ¿Cuánto mide el lado c\?/, m => x => cerca(n(x), n(m[1]) * S3(+m[3], +m[4]) / S(+m[3]))],
  [/a = (\d+), b = (\d+) y C = (\d+)°\. ¿Cuánto vale tan \(\(A − B\)\/2\)\?/, m => { const mitad = (180 - m[3]) / 2, tm = { 53: 4 / 3, 37: 3 / 4 }[mitad] || Math.tan(mitad * RAD); return x => cerca(n(x), (m[1] - m[2]) / (+m[1] + +m[2]) * tm, 1e-9); }],
  [/a = (\d+), b = (\d+) y c = (\d+)\. ¿Cuánto vale (.*)\?/, m => {
    const a = +m[1], b = +m[2], c = +m[3], cA = (b * b + c * c - a * a) / (2 * b * c), cB = (a * a + c * c - b * b) / (2 * a * c), cC = (a * a + b * b - c * c) / (2 * a * b);
    const E = { 'E = a(cos B + cos C) + b(cos A + cos C) + c(cos A + cos B)': a * (cB + cC) + b * (cA + cC) + c * (cA + cB),
      'M = (a cos B + b cos A)/(a cos C + c cos A)': (a * cB + b * cA) / (a * cC + c * cA),
      'M = (b cos C + c cos B)/(a cos B + b cos A)': (b * cC + c * cB) / (a * cB + b * cA),
      'M = (a cos C + c cos A)/(b cos C + c cos B)': (a * cC + c * cA) / (b * cC + c * cB) }[m[4]];
    return x => E !== undefined && cerca(n(x), E, 1e-9);
  }],
  // rumbos
  [/una con rumbo ([NS] \d+° [EO]) y otra con rumbo ([NS] \d+° [EO])\. ¿Qué ángulo/, m => x => cerca(n(x), entre(lee(m[1]), lee(m[2])), 1e-9)],
  [/un barco B se ve con rumbo ([NS] \d+° [EO])\. ¿Con qué rumbo se ve el faro/, m => x => x === deAzim(lee(m[1]) + 180)],
  [/navega con rumbo ([NS] \d+° [EO])\. Gira 90° en sentido (horario|antihorario)/, m => x => x === deAzim(lee(m[1]) + (m[2] === 'horario' ? 90 : -90))],
  [/recorre (\d+) km con rumbo ([NS] \d+° [EO]) y otra, (\d+) km con rumbo ([NS] \d+° [EO])/, m => { const g = entre(lee(m[2]), lee(m[4])); return x => cerca(n(x), Math.sqrt(m[1] ** 2 + m[3] ** 2 - 2 * m[1] * m[3] * Math.cos(g * RAD))); }],
];

function juez(pregunta) {
  const t = String(pregunta).replace(/\u00a0/g, ' ');
  for (const [re, f] of LECTORES) { const m = re.exec(t); if (m) return f(m); }
  return null;
}

module.exports = { juez, valor, cuantos };
