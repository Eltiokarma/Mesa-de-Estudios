/*
 * Juez de «Identidades trigonométricas fundamentales» (Etapa 14, 3 dic 2026): un evaluador propio de expresiones
 * trigonométricas escritas como las lee el alumno («(1 − cos²x) ÷ sen x», «2 sen x cos x», «sec 0° · cos 0°», «−2√2/3»)
 * y un juez que lee una pregunta y dice qué texto la responde. No usa el código de la unidad ni el del generador: lo
 * usan solo las pruebas (contenido/teoria/trigonometria/identidades-fundamentales.test.js y generador.test.js de esta
 * carpeta). Las condiciones («Si cos x = −3/5 y x está en el cuadrante III») se resuelven por barrido de 0,05° y
 * bisección; la respuesta tiene que salir igual en todos los ángulos que cumplen. Una igualdad es identidad si sus dos
 * lados coinciden en 720 ángulos donde existen los dos.
 */
'use strict';
const assert = require('node:assert/strict');
const PI = Math.PI;
const F = {
  sen: g => Math.sin(g * PI / 180), cos: g => Math.cos(g * PI / 180),
  tan: g => (Math.abs(Math.cos(g * PI / 180)) < 1e-9 ? NaN : Math.tan(g * PI / 180)),
  cot: g => (Math.abs(Math.sin(g * PI / 180)) < 1e-9 ? NaN : Math.cos(g * PI / 180) / Math.sin(g * PI / 180)),
  sec: g => (Math.abs(Math.cos(g * PI / 180)) < 1e-9 ? NaN : 1 / Math.cos(g * PI / 180)),
  csc: g => (Math.abs(Math.sin(g * PI / 180)) < 1e-9 ? NaN : 1 / Math.sin(g * PI / 180)),
};
const SUP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
function fichas(t) {
  const s = String(t).replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' ').trim();
  const out = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i);
    let m;
    if (r[0] === ' ') { i++; continue; }
    if ((m = /^\d+(\.\d+)?°?/.exec(r))) { out.push({ t: 'n', v: parseFloat(m[0]), grados: m[0].endsWith('°') }); i += m[0].length; continue; }
    if ((m = /^(sen|cos|tan|cot|sec|csc)/.exec(r))) { out.push({ t: 'f', v: m[0] }); i += 3; continue; }
    if (r[0] === 'x') { out.push({ t: 'x' }); i++; continue; }
    if (SUP[r[0]]) { out.push({ t: 'p', v: SUP[r[0]] }); i++; continue; }
    if ('+-·*÷/()√'.includes(r[0])) { out.push({ t: r[0] }); i++; continue; }
    throw new Error(`no sé leer «${r}» en «${t}»`);
  }
  return out;
}
function expresion(t) {
  const k = fichas(t); let i = 0;
  const ver = () => k[i], toma = () => k[i++];
  const inicia = q => q && (q.t === 'n' || q.t === 'f' || q.t === 'x' || q.t === '(' || q.t === '√');
  function suma() {
    let a = prod();
    while (ver() && (ver().t === '+' || ver().t === '-')) { const o = toma().t, b = prod(), aa = a; a = o === '+' ? x => aa(x) + b(x) : x => aa(x) - b(x); }
    return a;
  }
  function prod() {
    let a = unario();
    for (;;) {
      const q = ver();
      if (q && (q.t === '·' || q.t === '*' || q.t === '÷' || q.t === '/')) { toma(); const b = unario(), aa = a; a = q.t === '÷' || q.t === '/' ? x => { const d = b(x); return Math.abs(d) < 1e-9 ? NaN : aa(x) / d; } : x => aa(x) * b(x); continue; }
      if (inicia(q)) { const b = unario(), aa = a; a = x => aa(x) * b(x); continue; }
      return a;
    }
  }
  function unario() { if (ver() && ver().t === '-') { toma(); const a = unario(); return x => -a(x); } return potencia(); }
  function potencia() { let a = atomo(); while (ver() && ver().t === 'p') { const e = toma().v, aa = a; a = x => aa(x) ** e; } return a; }
  function atomo() {
    const q = toma();
    if (!q) throw new Error(`expresión incompleta: «${t}»`);
    if (q.t === 'n') return () => q.v;
    if (q.t === 'x') return x => x;
    if (q.t === '√') { const a = potencia(); return x => Math.sqrt(a(x)); }
    if (q.t === '(') { const a = suma(); assert.equal(toma().t, ')', `falta «)» en «${t}»`); return a; }
    if (q.t === 'f') {
      let e = 1; if (ver() && ver().t === 'p') e = toma().v;
      const arg = toma(), fn = F[q.v];
      if (arg.t === 'x') return x => fn(x) ** e;
      if (arg.t === 'n' && arg.grados) return () => fn(arg.v) ** e;
      throw new Error(`argumento raro en «${t}»`);
    }
    throw new Error(`no esperaba «${q.t}» en «${t}»`);
  }
  const f = suma();
  assert.equal(i, k.length, `sobra texto en «${t}»`);
  return f;
}
const valor = t => expresion(t)(0);
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const ANG = Array.from({ length: 720 }, (_, i) => i * 0.5 + 0.13);
const ANG_N = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const def_ = v => Number.isFinite(v) && Math.abs(v) < 1e7;
// Dos expresiones son la misma donde las dos existen (y tienen que coincidir en al menos 100 ángulos).
function equivalentes(a, b) {
  const fa = expresion(a), fb = expresion(b); let n = 0;
  for (const g of ANG) { const u = fa(g), v = fb(g); if (!def_(u) || !def_(v)) continue; n++; if (!cerca(u, v, 1e-7)) return false; }
  assert.ok(n > 100, `«${a}» y «${b}» casi nunca existen a la vez`);
  return true;
}
// Una igualdad «L = R»: ¿vale en todo ángulo donde existen sus dos lados?
const lados = t => { const p = String(t).split(' = '); assert.equal(p.length, 2, `igualdad rara: «${t}»`); return p; };
const esIdentidad = t => { const [l, r] = lados(t); return equivalentes(l, r); };
// Dónde falla una igualdad en una vuelta (de 15° en 15°): un lado no existe, o dan distinto.
function fallas(t) {
  const [l, r] = lados(t).map(expresion), out = [];
  for (let g = 0; g < 360; g += 15) { const u = l(g), v = r(g); if (!def_(u) || !def_(v) || !cerca(u, v, 1e-7)) out.push(g); }
  return out;
}
const angulos = t => (String(t).match(/\d+(?=°)/g) || []).map(Number);

// ---------- Condiciones: «Si sen x = 3/5 y x está en el cuadrante II» → los ángulos que cumplen ----------
const CUAD = { I: [0, 90], II: [90, 180], III: [180, 270], IV: [270, 360] };
function cumplen(conds) {
  const igualdades = [], filtros = [];
  for (const c of conds) {
    let m;
    if ((m = /^x está en el cuadrante (I|II|III|IV)$/.exec(c))) { const [a, b] = CUAD[m[1]]; filtros.push(g => g > a + 1e-9 && g < b - 1e-9); continue; }
    if ((m = /^(.*) > 0$/.exec(c))) { const f = expresion(m[1]); filtros.push(g => f(g) > 0); continue; }
    if ((m = /^(.*) < 0$/.exec(c))) { const f = expresion(m[1]); filtros.push(g => f(g) < 0); continue; }
    const [l, r] = lados(c), f = expresion(l), v = valor(r);
    igualdades.push(g => f(g) - v);
  }
  assert.ok(igualdades.length >= 1, `sin igualdad en ${conds}`);
  const [h, ...otras] = igualdades, raices = [];
  for (let g = 0; g < 360; g += 0.05) {
    let a = g, b = g + 0.05, fa = h(a), fb = h(b);
    if (!def_(fa) || !def_(fb)) continue;
    if (Math.abs(fa) < 1e-12) { raices.push(a); continue; }
    if (fa * fb > 0) continue;
    for (let k = 0; k < 60; k++) { const m = (a + b) / 2, fm = h(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
    const r = (a + b) / 2;
    if (Math.abs(h(r)) < 1e-7) raices.push(r);
  }
  return raices.filter(g => otras.every(o => Math.abs(o(g)) < 1e-6) && filtros.every(f => f(g)));
}
// El valor de un «¿cuánto vale …?» bajo unas condiciones: el mismo en todos los ángulos que cumplen.
function valorBajo(conds, objetivo) {
  const f = expresion(objetivo.replace(/^E = /, '')), gs = cumplen(conds);
  assert.ok(gs.length >= 1, `ningún ángulo cumple ${conds.join(' y ')}`);
  const vs = gs.map(f);
  for (const v of vs) assert.ok(cerca(v, vs[0], 1e-6), `${objetivo} no queda determinado por ${conds.join(' y ')}: ${vs}`);
  return vs[0];
}

// ---------- El juez: lee la pregunta y dice cuál de los textos es la respuesta ----------
// Devuelve una función que recibe el texto de una opción y dice si es la correcta.
function juez(pregunta) {
  const p = pregunta.trim();
  let m;
  if ((m = /^Si (.*), ¿cuánto vale (.*)\?$/.exec(p))) {
    const v = valorBajo(m[1].split(' y '), m[2]);
    return t => cerca(valor(t), v);
  }
  if ((m = /^¿Cuánto vale (?:E = )?(.*)\?$/.exec(p))) {
    const f = expresion(m[1]);
    const vs = ANG.map(f).filter(def_);
    for (const v of vs) assert.ok(cerca(v, vs[0], 1e-7), `«${m[1]}» no es constante`);
    return t => cerca(valor(t), vs[0]);
  }
  if ((m = /^(?:Reduce|Simplifica) E = (.*?)( y di dónde vale)?\.$/.exec(p)) || (m = /^Desarrolla (.*)\.$/.exec(p))) {
    const e = m[1];
    return t => equivalentes(e, t);
  }
  if ((m = /^¿En qué (?:ángulos|giros) de \[0°; 360°⟩ (?:falla la igualdad|no vale) (.*)\?$/.exec(p))) {
    const f = fallas(m[1]);
    // Fuera de la lista no falla nunca: la igualdad es identidad en su dominio.
    assert.ok(esIdentidad(m[1]), `«${m[1]}» tendría que ser identidad en su dominio`);
    return t => /ninguno/i.test(t) ? f.length === 0 : angulos(t).join() === f.join();
  }
  if ((m = /^¿En qué ángulos de \[0°; 360°⟩ no existe (.*)\?$/.exec(p))) {
    const f = expresion(m[1]), no = [];
    for (let g = 0; g < 360; g += 15) if (!def_(f(g))) no.push(g);
    return t => angulos(t).join() === no.join();
  }
  if (/^¿Cuál de estas igualdades no es una identidad\?$/.test(p)) return t => !esIdentidad(t);
  if (/^¿Cuál de estas igualdades es una identidad\?$/.test(p)) return t => esIdentidad(t);
  if (/^¿Cuál de estas igualdades es verdadera\?$/.test(p)) return t => { const [l, r] = lados(t).map(valor); return def_(l) && def_(r) && cerca(l, r); };
  if ((m = /^¿Cuál de estos giros es un contraejemplo de (.*?)(: .*)?\?$/.exec(p))) {
    const [l, r] = lados(m[1]).map(expresion);
    return t => {
      if (/ninguno/i.test(t)) return fallas(m[1]).length === 0;
      const g = angulos(t)[0], u = l(g), v = r(g);
      return def_(u) && def_(v) && !cerca(u, v, 1e-7);
    };
  }
  if ((m = /^Demuestra que (.*)\.$/.exec(p))) {
    assert.ok(esIdentidad(m[1]), `«${m[1]}» no es identidad`);
    const r = lados(m[1])[1];
    return t => equivalentes(r, t);
  }
  return null;
}
// La parte de una respuesta que se compara: después del último « = » y antes de «, con …»; o tras «Llega a».
function nucleo(resp) {
  let t = resp.replace(/^[A-E]: /, '').replace(/, con .*$/, '').replace(/^Llega a /, '');
  if (/ = /.test(t) && !/^\d+°/.test(t)) {
    const partes = t.split(' = ');
    // «E = cos x» → «cos x»; pero «sec 0° · cos 0° = 1» es una igualdad entera (alternativa).
    if (!/°/.test(partes[0]) || /^E$/.test(partes[0])) t = partes[partes.length - 1];
  }
  return t.trim();
}

module.exports = { F, expresion, valor, cerca, def_, ANG, ANG_N, equivalentes, lados, esIdentidad, fallas, angulos, cumplen, valorBajo, juez, nucleo };
