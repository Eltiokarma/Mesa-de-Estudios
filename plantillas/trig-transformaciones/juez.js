/*
 * Juez de «Transformaciones y series trigonométricas» (Etapa 17, 10 dic 2026): un evaluador propio de expresiones
 * trigonométricas escritas como las lee el alumno («2 sen 50° cos 20°», «sen 5x + sen 3x», «(√6 + √2)/4»,
 * «sen 80° / (2 sen 10°)», «cos(α + β)», «cos π/7 · cos 2π/7») y un juez que lee una pregunta y dice qué texto la
 * responde. No usa el código de la unidad ni el del generador: lo usan solo las pruebas
 * (contenido/teoria/trigonometria/transformaciones-trigonometricas.test.js y generador.test.js de esta carpeta).
 * Todo ángulo se evalúa en grados (π vale 180). Una expresión con letras (x, α, β) se compara en 90 ternas de valores
 * sin nada especial; dos expresiones son la misma si coinciden en todas las ternas donde existen las dos. Una suma con
 * puntos suspensivos («sen 10° + sen 30° + … + sen 170°») se escribe entera antes de evaluarla, con el paso que marcan
 * sus dos primeros términos. Las condiciones («Si cos(α + β) = 1/5 y cos(α − β) = 3/5») fijan α + β y α − β (todas sus
 * soluciones de una vuelta); la respuesta tiene que salir igual en todas.
 */
'use strict';
const assert = require('node:assert/strict');
const PI = Math.PI, R = g => g * PI / 180;
const F = {
  sen: g => Math.sin(R(g)), cos: g => Math.cos(R(g)),
  tan: g => (Math.abs(Math.cos(R(g))) < 1e-9 ? NaN : Math.tan(R(g))),
  cot: g => (Math.abs(Math.sin(R(g))) < 1e-9 ? NaN : Math.cos(R(g)) / Math.sin(R(g))),
  sec: g => (Math.abs(Math.cos(R(g))) < 1e-9 ? NaN : 1 / Math.cos(R(g))),
  csc: g => (Math.abs(Math.sin(R(g))) < 1e-9 ? NaN : 1 / Math.sin(R(g))),
};
const SUP = { '²': 2, '³': 3, '⁴': 4 };
const num = s => parseFloat(s.replace(',', '.'));

// «sen 10° + sen 30° + … + sen 170°» → la suma entera. También con x («sen x + sen 3x + … + sen 9x») y con «−» no.
function terminos(t) {
  const m = /^(.*?)((sen|cos) (\d*)(°|x)?(\d*)(°)? \+ (sen|cos) (\d+)(°|x) \+ … \+ (sen|cos) (\d+)(°|x))(.*)$/.exec(t);
  if (!m) return null;
  const mm = /^(sen|cos) (\d*)(°|x) \+ (sen|cos) (\d+)(°|x) \+ … \+ (sen|cos) (\d+)(°|x)$/.exec(m[2]);
  assert.ok(mm, `suma con puntos rara: «${t}»`);
  const [, f1, a, u1, f2, b, u2, f3, c, u3] = mm;
  assert.ok(f1 === f2 && f2 === f3 && u1 === u2 && u2 === u3, `los términos no son de la misma forma: «${t}»`);
  const p = a === '' ? 1 : +a, q = +b, u = +c, r = q - p;
  assert.ok(r > 0 && (u - p) % r === 0, `el último término no sale con ese paso: «${t}»`);
  const lista = []; for (let v = p; v <= u; v += r) lista.push(v);
  return { fn: f1, unidad: u1, lista, paso: r, antes: m[1], despues: m[14], texto: lista.map(v => `${f1} ${u1 === 'x' && v === 1 ? '' : v}${u1}`).join(' + ') };
}
function expandir(t) {
  let s = String(t);
  for (let k = 0; k < 4; k++) { const e = terminos(s); if (!e) break; s = e.antes + e.texto + e.despues; }
  assert.ok(!s.includes('…'), `quedó un «…» sin abrir: «${t}»`);
  return s;
}

function fichas(t) {
  const s = expandir(t).replace(/−/g, '-').replace(/\s+/g, ' ').trim();
  const out = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i); let m;
    if (r[0] === ' ') { i++; continue; }
    if ((m = /^(sen|cos|tan|cot|sec|csc)/.exec(r))) { out.push({ t: 'f', v: m[0] }); i += 3; continue; }
    // Un ángulo pegado: «20°», «22,5°», «5x», «x», «α», «2π/7», «3x/2».
    if ((m = /^(\d+(?:,\d+)?)?(°|x|α|β|π)(?:\/(\d+))?/.exec(r)) && (m[1] !== undefined || m[2] !== '°')) {
      const k = m[1] === undefined ? 1 : num(m[1]), d = m[3] === undefined || m[2] === '°' ? 1 : +m[3];
      const largo = m[2] === '°' ? (m[1] + '°').length : m[0].length;
      out.push({ t: 'a', k: k / d, u: m[2] }); i += largo; continue;
    }
    if ((m = /^\d+(,\d+)?/.exec(r))) { out.push({ t: 'n', v: num(m[0]) }); i += m[0].length; continue; }
    if (SUP[r[0]]) { out.push({ t: 'p', v: SUP[r[0]] }); i++; continue; }
    if ('+-·÷/()√'.includes(r[0])) { out.push({ t: r[0] }); i++; continue; }
    throw new Error(`no sé leer «${r}» en «${t}»`);
  }
  return out;
}
// expresion(texto) → función de { x, α, β } (grados) que da un número, o NaN donde no existe.
function expresion(t) {
  const k = fichas(t); let i = 0;
  const ver = () => k[i], toma = () => k[i++];
  const inicia = q => q && (q.t === 'n' || q.t === 'f' || q.t === 'a' || q.t === '(' || q.t === '√');
  const ang = q => e => (q.u === '°' ? q.k : q.u === 'π' ? 180 * q.k : q.k * e[q.u]);
  function suma() {
    let a = prod();
    while (ver() && (ver().t === '+' || ver().t === '-')) { const o = toma().t, b = prod(), aa = a; a = o === '+' ? e => aa(e) + b(e) : e => aa(e) - b(e); }
    return a;
  }
  function prod() {
    let a = unario();
    for (;;) {
      const q = ver();
      if (q && (q.t === '·' || q.t === '÷' || q.t === '/')) { toma(); const b = unario(), aa = a; a = q.t === '·' ? e => aa(e) * b(e) : e => { const d = b(e); return Math.abs(d) < 1e-9 ? NaN : aa(e) / d; }; continue; }
      if (inicia(q)) { const b = unario(), aa = a; a = e => aa(e) * b(e); continue; }
      return a;
    }
  }
  function unario() { if (ver() && ver().t === '-') { toma(); const a = unario(); return e => -a(e); } return potencia(); }
  function potencia() { let a = atomo(); while (ver() && ver().t === 'p') { const n = toma().v, aa = a; a = e => aa(e) ** n; } return a; }
  function atomo() {
    const q = toma();
    if (!q) throw new Error(`expresión incompleta: «${t}»`);
    if (q.t === 'n') return () => q.v;
    if (q.t === 'a') return ang(q);
    if (q.t === '√') { const a = potencia(); return e => Math.sqrt(a(e)); }
    if (q.t === '(') { const a = suma(); assert.equal((toma() || {}).t, ')', `falta «)» en «${t}»`); return a; }
    if (q.t === 'f') {
      let n = 1; if (ver() && ver().t === 'p') n = toma().v;
      const fn = F[q.v], w = toma();
      assert.ok(w, `falta el ángulo de ${q.v} en «${t}»`);
      let arg;
      if (w.t === 'a') arg = ang(w);
      else if (w.t === '(') { arg = suma(); assert.equal((toma() || {}).t, ')', `falta «)» en «${t}»`); }
      else throw new Error(`ángulo raro tras ${q.v} en «${t}»`);
      return e => fn(arg(e)) ** n;
    }
    throw new Error(`no esperaba «${q.t}» en «${t}»`);
  }
  const f = suma();
  assert.equal(i, k.length, `sobra texto en «${t}»`);
  return f;
}
const cerca = (a, b, tol = 1e-7) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const def_ = v => Number.isFinite(v) && Math.abs(v) < 1e7;
// 90 ternas sin nada especial: ningún múltiplo de 1° ni pares con suma o resta redonda.
const ENT = Array.from({ length: 90 }, (_, j) => ({ x: 3.137 + 7.3391 * j, α: 11.713 + 13.1907 * j, β: 5.291 + 4.6373 * j }));
const E0 = ENT[0];
const valor = t => expresion(t)(E0);
function equivalentes(a, b) {
  const fa = expresion(a), fb = expresion(b); let n = 0;
  for (const e of ENT) { const u = fa(e), v = fb(e); if (!def_(u) || !def_(v)) continue; n++; if (!cerca(u, v)) return false; }
  assert.ok(n > 40, `«${a}» y «${b}» casi nunca existen a la vez`);
  return true;
}
const constante = t => { const f = expresion(t), vs = ENT.map(f).filter(def_); assert.ok(vs.length > 40, `«${t}» casi nunca existe`); for (const v of vs) assert.ok(cerca(v, vs[0]), `«${t}» no es constante`); return vs[0]; };
const grados = t => { const m = /^(−?\d+(?:,\d+)?)°$/.exec(String(t).trim()); return m ? num(m[1].replace('−', '-')) : NaN; };

// ---------- Condiciones sobre α y β ----------
// Cada condición fija α + β o α − β: «α + β = 120°», «cos(α − β) = 3/5», «sen(α + β) = 1/2». Devuelve las parejas
// (α, β) que cumplen (todas las combinaciones de una vuelta); si falta una de las dos, la recorre en 24 valores.
function parejas(conds) {
  const S = [], D = [];
  for (const c of conds) {
    let m;
    if ((m = /^α ([+−]) β = (.*)$/.exec(c))) { (m[1] === '+' ? S : D).push([valor(m[2])]); continue; }
    if ((m = /^(sen|cos|tan)\(α ([+−]) β\) = (.*)$/.exec(c))) {
      const v = valor(m[3]), fn = F[m[1]], rs = [];
      for (let g = 0; g < 360; g += 0.05) {
        let a = g, b = g + 0.05, fa = fn(a) - v, fb = fn(b) - v;
        if (!def_(fa) || !def_(fb)) continue;
        if (Math.abs(fa) < 1e-12) { rs.push(a); continue; }
        if (fa * fb > 0 || Math.abs(fa - fb) > 1) continue;
        for (let k = 0; k < 60; k++) { const mid = (a + b) / 2, fm = fn(mid) - v; if (fa * fm <= 0) { b = mid; fb = fm; } else { a = mid; fa = fm; } }
        rs.push((a + b) / 2);
      }
      assert.ok(rs.length >= 1, `nadie cumple «${c}»`);
      (m[2] === '+' ? S : D).push(rs); continue;
    }
    throw new Error(`condición que no sé leer: «${c}»`);
  }
  assert.ok(S.length <= 1 && D.length <= 1 && S.length + D.length >= 1, `condiciones raras: ${conds}`);
  const libres = Array.from({ length: 24 }, (_, j) => 7.77 + 14.31 * j);
  const out = [];
  for (const s of S[0] || libres) for (const d of D[0] || libres) out.push({ α: (s + d) / 2, β: (s - d) / 2, x: 0 });
  return out;
}
function valorBajo(conds, objetivo) {
  const f = expresion(objetivo.replace(/^E = /, '')), vs = parejas(conds).map(f).filter(def_);
  assert.ok(vs.length >= 1, `«${objetivo}» no existe con ${conds.join(' y ')}`);
  for (const v of vs) assert.ok(cerca(v, vs[0], 1e-6), `«${objetivo}» no queda determinado por ${conds.join(' y ')}: ${vs.slice(0, 6)}`);
  return vs[0];
}

// ---------- El juez: lee la pregunta y devuelve una función que dice si un texto la responde ----------
function juez(pregunta) {
  const p = String(pregunta).trim(); let m;
  if ((m = /^Si (.*), ¿a qué es igual (.*)\?$/.exec(p))) {
    const ps = parejas(m[1].split(' y ')), f = expresion(m[2]);
    return t => { const g = expresion(t); let n = 0; for (const e of ps) { const u = f(e), v = g(e); if (!def_(u) || !def_(v)) continue; n++; if (!cerca(u, v, 1e-6)) return false; } return n > 10; };
  }
  if ((m = /^¿Qué ángulo agudo x cumple tan x = (.*)\?$/.exec(p))) { const v = constante(m[1]); return t => { const g = grados(t); return g > 0 && g < 90 && cerca(F.tan(g), v, 1e-6); }; }
  if ((m = /^Escribe todos los términos de (.*)\.$/.exec(p))) { const e = terminos(m[1]); assert.ok(e); return t => !String(t).includes('…') && String(t).trim() === e.texto; }
  if ((m = /^Escribe (.*) como (?:producto|suma|resta)\.$/.exec(p))) { const e = m[1]; return t => equivalentes(e, t); }
  if ((m = /^Calcula (?:E = )?(.*)\.$/.exec(p))) { const v = constante(m[1]); return t => cerca(valor(t), v); }
  if ((m = /^Si (.*), ¿cuánto vale (.*)\?$/.exec(p))) { const v = valorBajo(m[1].split(' y '), m[2]); return t => cerca(valor(t), v, 1e-6); }
  if ((m = /^¿Cuántos términos tiene (.*)\?$/.exec(p))) { const e = terminos(m[1]); assert.ok(e, `no es una suma con puntos: «${m[1]}»`); return t => String(t).trim().replace(/ términos?$/, '') === String(e.lista.length); }
  if ((m = /^¿Cuál es el ángulo medio de (.*)\?$/.exec(p))) { const e = terminos(m[1]); assert.ok(e && e.unidad === '°'); const med = (e.lista[0] + e.lista[e.lista.length - 1]) / 2; return t => cerca(grados(t), med); }
  if ((m = /^¿En cuál de estos ángulos no existe E = (.*)\?$/.exec(p))) { const f = expresion(m[1]); return t => { const g = grados(t); assert.ok(Number.isFinite(g), `no es un ángulo: «${t}»`); return !def_(f({ x: g, α: g, β: g })); }; }
  if ((m = /^¿Cuánto vale (?:E = )?(.*)\?$/.exec(p))) { const v = constante(m[1]); return t => cerca(valor(t), v); }
  if ((m = /^¿(?:Qué|Cuál) (?:producto|suma|resta|expresión|tangente) es igual a (.*)\?$/.exec(p)) || (m = /^¿A qué es igual (.*)\?$/.exec(p))
    || (m = /^(?:Simplifica|Reduce|Transforma a producto|Transforma a suma) E = (.*)\.$/.exec(p))) { const e = m[1]; return t => equivalentes(e, t); }
  return null;
}
// La parte de una respuesta que se compara: sin la letra de la alternativa ni «E = ».
const nucleo = resp => String(resp).replace(/^[A-E]: /, '').replace(/^E = /, '').replace(/, (con|si|donde) .*$/, '').trim();

module.exports = { F, expresion, expandir, terminos, valor, cerca, def_, ENT, equivalentes, constante, grados, parejas, valorBajo, juez, nucleo };
