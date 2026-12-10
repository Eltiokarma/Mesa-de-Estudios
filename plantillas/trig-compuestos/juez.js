/*
 * Juez propio de «Suma y diferencia de ángulos» (Etapa 15, 10 dic 2026): lee una pregunta tal como la ve el alumno, la
 * resuelve con Math (arcos y barridos) y devuelve una función que dice si un texto de respuesta vale eso. No usa la
 * unidad ni el generador de la práctica: lo usan sus pruebas (contenido/teoria/trigonometria/arcos-compuestos.test.js y generador.test.js).
 * Solo para Node (pruebas); la app no lo carga.
 */
'use strict';
const R = g => g * Math.PI / 180, G = r => r * 180 / Math.PI;

// num('(√6 + √2)/4') → 0,9659…; entiende coma decimal, «−», «·», «÷», «/», √, paréntesis, productos sin signo (7√2/10),
// sen, cos y tan de un ángulo en grados, y deja pasar «°», «m», «cm» y las palabras de adorno. Si no es un número, NaN.
function num(texto) {
  let s = String(texto).replace(/ /g, ' ').replace(/−/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\b(unos|unas|Hasta|hasta|radios|cm|m|su alto)\b/g, ' ').replace(/[:.]\s*$/, '').trim();
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  function expr() { let v = term(); for (;;) { ws(); if (s[i] === '+') { i++; v += term(); } else if (s[i] === '-') { i++; v -= term(); } else return v; } }
  function term() {
    let v = factor();
    for (;;) {
      ws();
      if (s[i] === '*') { i++; v *= factor(); } else if (s[i] === '/') { i++; v /= factor(); }
      else if (i < s.length && /[\d(√sct]/.test(s[i])) v *= factor();   // producto sin signo
      else return v;
    }
  }
  function factor() {
    ws();
    if (s[i] === '-') { i++; return -factor(); }
    if (s[i] === '√') { i++; return Math.sqrt(factor()); }
    if (s[i] === '(') { i++; const v = expr(); ws(); if (s[i] !== ')') throw new Error('paréntesis'); i++; return v; }
    const f = /^(sen|cos|tan)\s*/.exec(s.slice(i));
    if (f) { i += f[0].length; const a = factor(); return f[1] === 'sen' ? Math.sin(R(a)) : f[1] === 'cos' ? Math.cos(R(a)) : Math.tan(R(a)); }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error('número');
    i += m[0].length; if (s[i] === '°') i++;
    return Number(m[0]);
  }
  try { const v = expr(); ws(); return i === s.length ? v : NaN; } catch (e) { return NaN; }
}

const F = '(−?\\d+(?:[,.]\\d+)?(?:\\/\\d+)?)';
const fr = t => num(t);
// El ángulo (en grados) del cuadrante q cuya razón fn vale v.
function angulo(fn, v, q) {
  const b = fn === 'sen' ? G(Math.asin(v)) : G(Math.acos(v)), cand = (fn === 'sen' ? [b, 180 - b] : [b, -b]).map(g => ((g % 360) + 360) % 360);
  const r = cand.filter(g => Math.floor(g / 90) + 1 === q);
  if (r.length !== 1) throw new Error(`la razón ${fn} = ${v} no cabe en el cuadrante ${q}`);
  return r[0];
}
const ROM = { I: 1, II: 2, III: 3, IV: 4 };
const FN = { sen: g => Math.sin(R(g)), cos: g => Math.cos(R(g)), tan: g => Math.tan(R(g)) };
const igual = (val, tol = 1e-6) => t => { const n = num(t); return Number.isFinite(n) && Math.abs(n - val) <= tol; };
function barrido(f, de, a) { let mx = -Infinity, mn = Infinity; for (let g = de; g <= a + 1e-9; g += 0.005) { const v = f(g); if (v > mx) mx = v; if (v < mn) mn = v; } return { mx, mn }; }

// juez(pregunta) → función (texto de respuesta) → cumple o no; null si no sabe leer la pregunta.
function juez(pregunta) {
  const p = String(pregunta).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  let m;
  if ((m = new RegExp(`^Si sen α = ${F}, cos α = ${F}, sen β = ${F} y cos β = ${F}, ¿cuánto vale (sen|cos)\\(α ([+−]) β\\)\\?$`).exec(p))) {
    const a = G(Math.atan2(fr(m[1]), fr(m[2]))), b = G(Math.atan2(fr(m[3]), fr(m[4])));
    return igual(FN[m[5]](m[6] === '+' ? a + b : a - b));
  }
  if ((m = new RegExp(`^Si (sen|cos) α = ${F}, con α en el cuadrante (I|II|III|IV), y (sen|cos) β = ${F}, con β en el cuadrante (I|II|III|IV), ¿cuánto vale (sen|cos)\\(α ([+−]) β\\)\\?$`).exec(p))) {
    const a = angulo(m[1], fr(m[2]), ROM[m[3]]), b = angulo(m[4], fr(m[5]), ROM[m[6]]);
    return igual(FN[m[7]](m[8] === '+' ? a + b : a - b));
  }
  if ((m = new RegExp(`^Los ángulos α y β son agudos, (sen|cos) α = ${F} y (sen|cos) β = ${F}\\. ¿Cuánto vale (sen|cos)\\(α ([+−]) β\\)\\?$`).exec(p))) {
    const a = angulo(m[1], fr(m[2]), 1), b = angulo(m[3], fr(m[4]), 1);
    return igual(FN[m[5]](m[6] === '+' ? a + b : a - b));
  }
  if ((m = new RegExp(`^Si tan α = ${F} y tan β = ${F}, ¿cuánto vale tan\\(α ([+−]) β\\)\\?$`).exec(p))) {
    const a = Math.atan(fr(m[1])), b = Math.atan(fr(m[2]));
    return igual(Math.tan(m[3] === '+' ? a + b : a - b));
  }
  if ((m = new RegExp(`con tan α = ${F}, y después (sube|baja) β, con tan β = ${F}\\. ¿Cuánto vale tan\\(α [+−] β\\)\\?$`).exec(p))) {
    const a = Math.atan(fr(m[1])), b = Math.atan(fr(m[3]));
    return igual(Math.tan(m[2] === 'sube' ? a + b : a - b));
  }
  if ((m = new RegExp(`^Si tan α = ${F} y tan\\(α \\+ β\\) = ${F}, ¿cuánto vale tan β\\?$`).exec(p))) return igual(Math.tan(Math.atan(fr(m[2])) - Math.atan(fr(m[1]))));
  if ((m = /^Sobre .+ de (\d+) m hay .+ de (\d+) m de alto\. Desde un punto del suelo, a (\d+) m, ¿cuánto vale la tangente del ángulo θ/.exec(p))) {
    const h = +m[1], e = +m[2], d = +m[3];
    return igual(Math.tan(Math.atan((h + e) / d) - Math.atan(h / d)));
  }
  if ((m = new RegExp(`tan A = ${F} y tan B = ${F}\\. ¿Cuánto vale tan C\\?$`).exec(p)) && /triángulo|banderín/.test(p)) return igual(Math.tan(Math.PI - Math.atan(fr(m[1])) - Math.atan(fr(m[2]))));
  if ((m = new RegExp(`^En un triángulo ABC, tan A = ${F} y tan B = ${F}\\. ¿Cuánto vale tan A \\+ tan B \\+ tan C\\?$`).exec(p))) {
    const a = fr(m[1]), b = fr(m[2]);
    return igual(a + b + Math.tan(Math.PI - Math.atan(a) - Math.atan(b)));
  }
  if ((m = new RegExp(`^Si A \\+ B \\+ C = 90°, tan A = ${F} y tan B = ${F}, ¿cuánto vale tan C\\?$`).exec(p))) return igual(Math.tan(Math.PI / 2 - Math.atan(fr(m[1])) - Math.atan(fr(m[2]))));
  if ((m = /^¿Cuál es el (mayor|menor) valor de E = (\d+) sen x ([+−]) (\d+) cos x(?: ([+−]) (\d+))?(?:, cuando x recorre todos los ángulos)?\?$/.exec(p))) {
    const a = +m[2], b = (m[3] === '+' ? 1 : -1) * +m[4], c = m[5] ? (m[5] === '+' ? 1 : -1) * +m[6] : 0;
    const r = barrido(g => a * Math.sin(R(g)) + b * Math.cos(R(g)) + c, 0, 360);
    return igual(m[1] === 'mayor' ? r.mx : r.mn);
  }
  if ((m = /^¿Entre qué valores está E = (\d+) sen x \+ (\d+) cos x, cuando x recorre todos los ángulos\?$/.exec(p))) {
    const r = barrido(g => +m[1] * Math.sin(R(g)) + +m[2] * Math.cos(R(g)), 0, 360);
    return t => { const ns = String(t).split(' y ').map(num); return ns.length === 2 && Math.abs(ns[0] - r.mn) < 1e-6 && Math.abs(ns[1] - r.mx) < 1e-6; };
  }
  if ((m = /de ([\d,]+) m de alto y ([\d,]+) m de (?:fondo|ancho) está echad[oa](?: de costado)?\. Al pararl[oa] girando sobre una esquina, ¿hasta qué altura sube su esquina más alta\?$/.exec(p))) {
    const a = num(m[1]), b = num(m[2]);
    return igual(barrido(g => a * Math.sin(R(g)) + b * Math.cos(R(g)), 0, 90).mx);
  }
  if ((m = /^¿Cuánto vale (.+)\?$/.exec(p)) && Number.isFinite(num(m[1]))) return igual(num(m[1]));
  return null;
}

module.exports = { num, juez, angulo, barrido };
