/*
 * Juez independiente de «Áreas y líneas notables» (plantillas/trig-areas): lee la pregunta COMO TEXTO, arma la figura con
 * coordenadas y la mide, sin usar la unidad ni el generador ni sus fórmulas de área, radios o cevianas.
 *   - áreas: fórmula del cordón (shoelace) sobre los vértices;
 *   - ángulos: atan2 entre vectores;
 *   - incentro, circuncentro y exincentro: corte de dos bisectrices (interiores o exteriores) o de dos mediatrices, y
 *     distancia del centro a un lado o a un vértice;
 *   - pie de la bisectriz: corte del rayo bisector con el lado BC; cevianas: distancia entre dos puntos;
 *   - cuadriláteros: los cuatro vértices a partir de las diagonales y del cruce, con el cordón.
 * juez(textoPregunta) devuelve una función alternativa → true/false (o null si no sabe leer la pregunta).
 * valor(texto) lee el primer número de una alternativa: 12, 12,5, 9√3, 9√3/2, √13, 35/13, −1/2.
 */
'use strict';
const RAD = Math.PI / 180;
// Convención del examen (la de la unidad): 37° y 53° son los ángulos del triángulo 3-4-5, y 127° y 143° sus suplementos.
const T345 = Math.atan2(3, 4) / RAD;
const CONV = { 37: T345, 53: 90 - T345, 127: 90 + T345, 143: 180 - T345 };
const g = x => (CONV[x] !== undefined ? CONV[x] : x);
const cosG = x => Math.cos(g(x) * RAD), senG = x => Math.sin(g(x) * RAD);
const SUB = { 1: '₁', 2: '₂', a: 'ₐ', b: 'ᵦ' };
// Texto plano de los nodos de la teoría (variables, fracciones, raíces, subíndices).
function plano(x) {
  if (Array.isArray(x)) return x.map(plano).join('');
  if (x === null || x === undefined) return '';
  if (typeof x !== 'object') return String(x);
  if (x.frac) return `${plano(x.frac[0])}/${plano(x.frac[1])}`;
  if (x.raiz !== undefined) return `√(${plano(x.raiz)})`;
  if (x.sub) return plano(x.sub[0]) + String(x.sub[1]).split('').map(c => SUB[c] || c).join('');
  if (x.sup) return `${plano(x.sup[0])}^${plano(x.sup[1])}`;
  if (x.negrita !== undefined) return plano(x.negrita);
  if (x.llave) return plano(x.llave);
  return String(x.t);
}
const num = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));
// El primer número de un texto, con su raíz y su denominador: «9√3/2 cm²» → 7,794…
function valor(t) {
  const m = /(−|-)?(\d+(?:[ ,]\d+)*)?(√(\d+))?(?:\/(\d+))?/.exec(String(t).replace(/(\d) (\d{3})/g, '$1$2'));
  const ms = [...String(t).replace(/(\d) (\d{3})/g, '$1$2').matchAll(/(−|-)?(\d+(?:,\d+)?)?(√(\d+))?(?:\/(\d+))?/g)].find(x => x[2] || x[3]);
  if (!ms && !m) return NaN;
  const x = ms || m;
  const k = x[2] ? num(x[2]) : 1, r = x[4] ? Math.sqrt(+x[4]) : 1, d = x[5] ? +x[5] : 1;
  return (x[1] ? -1 : 1) * k * r / d;
}
// Tolerancia de lo que se ve: un número con dos decimales escritos vale ± 0,005.
function tol(t) {
  const m = /\d,(\d+)/.exec(String(t));
  return m && !/√|\//.test(t) ? 0.5 * 10 ** -m[1].length + 1e-9 : 1e-7;
}
const cerca = (t, v) => Number.isFinite(v) && Math.abs(valor(t) - v) <= tol(t) * Math.max(1, /\d,\d/.test(t) ? 1 : Math.abs(v));

// ---------- Geometría con coordenadas ----------
const sub = (P, Q) => [P[0] - Q[0], P[1] - Q[1]];
const largo = v => Math.hypot(v[0], v[1]);
const dist = (P, Q) => largo(sub(P, Q));
const uni = v => { const l = largo(v); return [v[0] / l, v[1] / l]; };
const cordon = pts => Math.abs(pts.reduce((s, P, i) => { const Q = pts[(i + 1) % pts.length]; return s + P[0] * Q[1] - Q[0] * P[1]; }, 0)) / 2;
const angulo = (V, P, Q) => { const u = sub(P, V), w = sub(Q, V); return Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1])) / RAD; };
// Corte de las rectas P + s·u y Q + t·w.
function corte(P, u, Q, w) {
  const det = u[0] * -w[1] - u[1] * -w[0];
  const s = ((Q[0] - P[0]) * -w[1] - (Q[1] - P[1]) * -w[0]) / det;
  return [P[0] + s * u[0], P[1] + s * u[1]];
}
const aRecta = (X, P, Q) => { const u = uni(sub(Q, P)), v = sub(X, P); return Math.abs(u[0] * v[1] - u[1] * v[0]); };
// Triángulo por sus tres lados (a = BC, b = CA, c = AB): B en el origen, C en el eje x, A por corte de dos circunferencias.
function porLados(a, b, c) {
  if (!(a < b + c && b < a + c && c < a + b)) return null;
  const x = (a * a + c * c - b * b) / (2 * a);
  return { A: [x, Math.sqrt(c * c - x * x)], B: [0, 0], C: [a, 0] };
}
// Triángulo con A en el origen, AC = b sobre el eje x y AB = c formando el ángulo A.
const porLAL = (b, c, Ad) => ({ A: [0, 0], C: [b, 0], B: [c * cosG(Ad), c * senG(Ad)] });
const area = T => cordon([T.A, T.B, T.C]);
const bisInt = (T, V, P, Q) => [T[V], [uni(sub(T[P], T[V]))[0] + uni(sub(T[Q], T[V]))[0], uni(sub(T[P], T[V]))[1] + uni(sub(T[Q], T[V]))[1]]];
function incentro(T) { const [P, u] = bisInt(T, 'B', 'A', 'C'), [Q, w] = bisInt(T, 'C', 'A', 'B'); return corte(P, u, Q, w); }
function circuncentro(T) {
  const m1 = [(T.A[0] + T.B[0]) / 2, (T.A[1] + T.B[1]) / 2], d1 = sub(T.B, T.A), m2 = [(T.A[0] + T.C[0]) / 2, (T.A[1] + T.C[1]) / 2], d2 = sub(T.C, T.A);
  return corte(m1, [-d1[1], d1[0]], m2, [-d2[1], d2[0]]);
}
function exincentroA(T) {
  const ext = (V, P, Q) => { const u = uni(sub(T[P], T[V])), w = uni(sub(T[Q], T[V])); return [T[V], [u[0] - w[0], u[1] - w[1]]]; };
  const [P, u] = ext('B', 'A', 'C'), [Q, w] = ext('C', 'A', 'B');
  return corte(P, u, Q, w);
}
const pieBis = T => { const [P, u] = bisInt(T, 'A', 'B', 'C'); return corte(P, u, T.B, sub(T.C, T.B)); };

// ---------- Lectura de la pregunta ----------
const N = '(\\d+(?:,\\d+)?)';
const LECTURAS = [
  // Idea 1
  { re: new RegExp(`miden b = ${N} cm y c = ${N} cm, y el ángulo entre ellos es A = ${N}°\\. ¿Cuánto mide su área`), f: ([b, c, A]) => area(porLAL(b, c, A)) },
  { re: new RegExp(`miden b = ${N} cm y c = ${N} cm, y su área es S = ([^ ]+) cm²\\. ¿Cuánto puede medir el ángulo`), angulos: true,
    f: ([b, c], m) => { const S = valor(m[3]), out = []; for (let k = 1; k < 180; k++) if (Math.abs(area(porLAL(b, c, k)) - S) < 1e-6 * S) out.push(k); return out; } },
  { re: new RegExp(`b = ${N} cm, c = ${N} cm, B = ${N}° y C = ${N}°\\. ¿Cuánto mide su área`),
    f: ([b, c, B, C]) => { // B en el origen, C en (1, 0); A con los ángulos; se escala para que CA = b y se mide AB.
      const A = corte([0, 0], [cosG(B), senG(B)], [1, 0], [-cosG(C), senG(C)]);
      const k = b / dist(A, [1, 0]), T = { A: [A[0] * k, A[1] * k], B: [0, 0], C: [k, 0] };
      if (Math.abs(dist(T.A, T.B) - c) > 1e-6 * c) return NaN; // los lados no calzan con los ángulos
      return area(T);
    } },
  // Idea 2
  { re: new RegExp(`terreno triangular tiene lados de ${N} m, ${N} m y ${N} m\\. ¿Cuánto mide su área`), f: ([a, b, c]) => area(porLados(a, b, c)) },
  { re: new RegExp(`lados a = ${N}, b = ${N} y c = ${N}, ¿cuánto vale tan\\(A/2\\)`), f: ([a, b, c]) => { const T = porLados(a, b, c); return Math.tan(angulo(T.A, T.B, T.C) / 2 * RAD); } },
  { re: new RegExp(`lados de ${N} m, ${N} m y ${N} m\\. ¿Cuánto mide la altura h trazada sobre el lado de ${N} m`),
    f: ([a, b, c, l]) => { const T = porLados(a, b, c); return l === a ? aRecta(T.A, T.B, T.C) : NaN; } },
  // Idea 3
  { re: new RegExp(`plaza triangular tiene lados de ${N} m, ${N} m y ${N} m\\. ¿Cuánto mide el radio r`), f: ([a, b, c]) => { const T = porLados(a, b, c); return aRecta(incentro(T), T.B, T.C); } },
  { re: new RegExp(`de lados ${N} cm, ${N} cm y ${N} cm tiene área de ${N} cm²\\. ¿Cuánto mide el radio R`),
    f: ([a, b, c, S]) => { const T = porLados(a, b, c); if (Math.abs(area(T) - S) > 0.006) return NaN; return dist(circuncentro(T), T.A); } },
  { re: new RegExp(`lados a = ${N} cm, b = ${N} cm y c = ${N} cm\\. ¿Cuánto mide el exradio`), f: ([a, b, c]) => { const T = porLados(a, b, c); return aRecta(exincentroA(T), T.B, T.C); } },
  // Idea 4
  { re: new RegExp(`AB = c = ${N} cm, AC = b = ${N} cm y BC = a = ${N} cm\\. La bisectriz de A corta a BC en D\\. ¿Cuánto mide BD`), f: ([c, b, a]) => { const T = porLados(a, b, c); return dist(pieBis(T), T.B); } },
  { re: new RegExp(`b = ${N} cm, c = ${N} cm y A = ${N}°\\. ¿Cuánto mide la bisectriz`), f: ([b, c, A]) => { const T = porLAL(b, c, A); return dist(pieBis(T), T.A); } },
  { re: new RegExp(`AB = ${N} m y el ángulo B mide ${N}°\\. El punto D está sobre BC, a ${N} m de B\\. ¿Cuánto mide la ceviana AD`),
    f: ([c, B, m]) => dist([c * cosG(B), c * senG(B)], [m, 0]) },
  // Idea 5: los vértices salen de las diagonales; el cruce E se pone en cualquier punto interior (aquí, a 0,37 y 0,61).
  { re: new RegExp(`diagonales de un cuadrilátero miden d₁ = ${N} cm y d₂ = ${N} cm, y forman θ = ${N}°\\. ¿Cuánto mide su área`),
    f: ([d1, d2, t]) => { const u = [cosG(t), senG(t)]; return cordon([[-0.37 * d1, 0], [0.61 * d2 * u[0], 0.61 * d2 * u[1]], [0.63 * d1, 0], [-0.39 * d2 * u[0], -0.39 * d2 * u[1]]]); } },
  { re: new RegExp(`área S = ${N} cm²\\. Sus diagonales forman θ = ${N}° y una mide d₁ = ${N} cm\\. ¿Cuánto mide la otra`),
    f: ([S, t, d1]) => { // se busca d₂ por bisección: el área crece con d₂
      const A = d2 => { const u = [cosG(t), senG(t)]; return cordon([[-0.5 * d1, 0], [0.5 * d2 * u[0], 0.5 * d2 * u[1]], [0.5 * d1, 0], [-0.5 * d2 * u[0], -0.5 * d2 * u[1]]]); };
      let lo = 0, hi = 1e4; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (A(m) < S) lo = m; else hi = m; } return lo;
    } },
  { re: new RegExp(`la diagonal KM mide ${N} cm\\. KL = ${N} cm forma ${N}° con KM, y KN = ${N} cm forma ${N}° con KM\\. ¿Cuánto mide su área`),
    f: ([d, x, al, y, be]) => cordon([[0, 0], [x * cosG(al), x * senG(al)], [d, 0], [y * cosG(be), -y * senG(be)]]) },
];
const angulosDe = t => [...String(t).matchAll(/(\d+)°/g)].map(m => +m[1]);

function juez(pregunta) {
  const t = typeof pregunta === 'string' ? pregunta : plano(pregunta);
  for (const L of LECTURAS) {
    const m = L.re.exec(t);
    if (!m) continue;
    const ns = m.slice(1).map(num);
    const v = L.f(ns, m);
    if (L.angulos) return alt => { const a = angulosDe(alt).sort((x, y) => x - y); return a.length === v.length && a.every((g, i) => g === v[i]); };
    return alt => cerca(alt, v);
  }
  return null;
}

module.exports = { g, cosG, senG, juez, valor, cerca, plano, porLados, porLAL, area, cordon, angulo, incentro, circuncentro, exincentroA, pieBis, dist, aRecta, corte };
