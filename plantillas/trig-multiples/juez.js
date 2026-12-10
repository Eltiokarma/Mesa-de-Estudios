/*
 * Juez de «Ángulo doble, mitad y triple» (Etapa 16, 10 dic 2026): un evaluador propio de expresiones trigonométricas
 * escritas como las lee el alumno («2 sen 15° cos 15°», «1 − 2 sen²x», «2 tan x ÷ (1 − tan²x)», «sen(x/2)», «−4√2/9»,
 * «48 cm²») y un juez que lee una pregunta y dice qué texto la responde. No usa el código de la unidad ni el del
 * generador: lo usan solo las pruebas (contenido/teoria/trigonometria/arcos-multiples.test.js y generador.test.js de
 * esta carpeta). Las condiciones («Si cos x = −3/5 y x está en el cuadrante III», «y 360° < x < 450°») se resuelven por
 * barrido de 0,05° y bisección; la respuesta tiene que salir igual en todos los ángulos que cumplen. Dos expresiones
 * son equivalentes si coinciden en 720 ángulos donde existen las dos.
 */
'use strict';
const PI = Math.PI;
const g2r = g => g * PI / 180;
const casi0 = v => Math.abs(v) < 1e-9;
const F = {
  sen: g => Math.sin(g2r(g)), cos: g => Math.cos(g2r(g)),
  tan: g => (casi0(Math.cos(g2r(g))) ? NaN : Math.sin(g2r(g)) / Math.cos(g2r(g))),
  cot: g => (casi0(Math.sin(g2r(g))) ? NaN : Math.cos(g2r(g)) / Math.sin(g2r(g))),
  sec: g => (casi0(Math.cos(g2r(g))) ? NaN : 1 / Math.cos(g2r(g))),
  csc: g => (casi0(Math.sin(g2r(g))) ? NaN : 1 / Math.sin(g2r(g))),
};
const SUP = { '²': 2, '³': 3, '⁴': 4 };
function fichas(t) {
  const s = String(t).replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  const out = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i); let m;
    if (r[0] === ' ') { i++; continue; }
    if ((m = /^(\d+)°(\d+)′/.exec(r))) { out.push({ t: 'n', v: +m[1] + +m[2] / 60 }); i += m[0].length; continue; }
    if ((m = /^\d+(\.\d+)?°?/.exec(r))) { out.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
    if ((m = /^(sen|cos|tan|cot|sec|csc)/.exec(r))) { out.push({ t: 'f', v: m[0] }); i += 3; continue; }
    if (r[0] === 'x') { out.push({ t: 'x' }); i++; continue; }
    if (SUP[r[0]]) { out.push({ t: 'p', v: SUP[r[0]] }); i++; continue; }
    if ('+-·÷/()√'.includes(r[0])) { out.push({ t: r[0] }); i++; continue; }
    throw new Error(`no sé leer «${r}» en «${t}»`);
  }
  return out;
}
// expresion(texto) → función del ángulo x (en grados). Da NaN donde la expresión no existe.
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
      if (q && (q.t === '·' || q.t === '÷' || q.t === '/')) { toma(); const b = unario(), aa = a; a = q.t === '·' ? x => aa(x) * b(x) : x => { const d = b(x); return casi0(d) ? NaN : aa(x) / d; }; continue; }
      if (inicia(q)) { const b = potencia(), aa = a; a = x => aa(x) * b(x); continue; }
      return a;
    }
  }
  function unario() { if (ver() && ver().t === '-') { toma(); const a = unario(); return x => -a(x); } return potencia(); }
  function potencia() { let a = atomo(); while (ver() && ver().t === 'p') { const e = toma().v, aa = a; a = x => aa(x) ** e; } return a; }
  // El ángulo de una función: (…), 15°, x, 2x.
  function angulo() {
    const q = toma();
    if (!q) throw new Error(`falta el ángulo en «${t}»`);
    if (q.t === '(') { const a = suma(); if (!ver() || toma().t !== ')') throw new Error(`falta «)» en «${t}»`); return a; }
    if (q.t === 'x') return x => x;
    if (q.t === 'n') { if (ver() && ver().t === 'x') { toma(); return x => q.v * x; } return () => q.v; }
    throw new Error(`ángulo raro en «${t}»`);
  }
  function atomo() {
    const q = toma();
    if (!q) throw new Error(`expresión incompleta: «${t}»`);
    if (q.t === 'n') return () => q.v;
    if (q.t === 'x') return x => x;
    if (q.t === '(') { const a = suma(); if (!ver() || toma().t !== ')') throw new Error(`falta «)» en «${t}»`); return a; }
    if (q.t === '√') { const a = atomo(); return x => { const v = a(x); return v < -1e-12 ? NaN : Math.sqrt(Math.max(0, v)); }; }
    if (q.t === 'f') { let e = 1; if (ver() && ver().t === 'p') e = toma().v; const a = angulo(); return x => F[q.v](a(x)) ** e; }
    throw new Error(`no esperaba «${q.t}» en «${t}»`);
  }
  const f = suma();
  if (i < k.length) throw new Error(`sobra «${k[i].t}» en «${t}»`);
  return f;
}
const UNIDADES = /\s*(cm²|m²|cm|m|%|°C|veces|soles)$/;
const limpia = t => String(t).trim().replace(/^[A-Za-z]\s*=\s*/, '').replace(/[.;]$/, '').replace(UNIDADES, '');
const valor = t => expresion(limpia(t))(17.3);
const cerca = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const ANG = Array.from({ length: 720 }, (_, i) => i * 0.5 + 0.137);
// ¿Coinciden dos expresiones donde existen las dos? (en al menos 500 de los 720 ángulos)
function equivalentes(a, b) {
  const fa = expresion(limpia(a)), fb = expresion(limpia(b)); let n = 0;
  for (const g of ANG) { const u = fa(g), v = fb(g); if (!Number.isFinite(u) || !Number.isFinite(v)) continue; if (!cerca(u, v)) return false; n++; }
  return n >= 500;
}
const esIdentidad = t => { const [a, b] = t.split(' = '); return equivalentes(a, b); };
// Ángulos de [lo, hi] donde se cumplen todas las igualdades «A = B».
function cumplen(igualdades, lo = 0, hi = 360) {
  const fs = igualdades.map(t => { const [a, b] = t.split(' = '); const fa = expresion(a), fb = expresion(b); return x => fa(x) - fb(x); });
  const raices = [], paso = 0.05, g = fs[0];
  for (let x = lo; x < hi - 1e-9; x += paso) {
    const a = g(x), b = g(x + paso);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (a === 0 && x > lo) { raices.push(x); continue; }
    if (a * b < 0) {
      let p = x, q = x + paso;
      for (let k = 0; k < 60; k++) { const m = (p + q) / 2; if (g(p) * g(m) <= 0) q = m; else p = m; }
      const r = (p + q) / 2;
      if (Math.abs(g(r)) < 1e-7) raices.push(r);
    }
  }
  return raices.filter(r => r > lo + 1e-7 && r < hi - 1e-7 && fs.every(f => Math.abs(f(r)) < 1e-6));
}
const CUAD = { I: [0, 90], II: [90, 180], III: [180, 270], IV: [270, 360] };
// juez(pregunta) → función que dice si un texto la responde; null si no sabe leerla.
function juez(pregunta) {
  const p = String(pregunta).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  let m;
  if ((m = /^Si (.+), ¿cuánto vale (.+?)\?/.exec(p))) {
    let lo = 0, hi = 360; const ig = [];
    for (const c of m[1].split(/ y (?=x |sen|cos|tan|cot|sec|csc|\d+° <)/)) {
      let q;
      if ((q = /^x está en el cuadrante (IV|III|II|I)$/.exec(c))) [lo, hi] = CUAD[q[1]];
      else if (/^x es agudo$/.test(c)) [lo, hi] = [0, 90];
      else if ((q = /^(\d+)° < x < (\d+)°$/.exec(c))) [lo, hi] = [+q[1], +q[2]];
      else if (c.includes(' = ')) ig.push(c);
      else return null;
    }
    const xs = cumplen(ig, lo, hi);
    if (!xs.length) throw new Error(`ningún ángulo cumple «${m[1]}»`);
    const f = expresion(limpia(m[2])), vs = xs.map(f);
    if (!vs.every(v => cerca(v, vs[0]))) throw new Error(`«${p}» no tiene una sola respuesta: ${vs.map(v => v.toFixed(4)).join(', ')}`);
    return t => { try { return cerca(valor(t), vs[0]); } catch (e) { return false; } };
  }
  if ((m = /^¿Cuánto vale (.+?)\?/.exec(p))) { const v = valor(m[1]); if (!Number.isFinite(v)) throw new Error(`«${m[1]}» no existe`); return t => { try { return cerca(valor(t), v); } catch (e) { return false; } }; }
  if ((m = /^Simplifica E = (.+?)\.$/.exec(p)) || (m = /^¿A qué es igual (?:E = )?(.+?)(?:, donde existe)?\?$/.exec(p))) return t => { try { return equivalentes(m[1], t); } catch (e) { return false; } };
  return null;
}
// El núcleo de una respuesta: «B: E = 5» → «5»; «sen 2x = 24/25» → «24/25».
const nucleo = r => { const s = String(r).replace(/^[A-E]: /, ''); const k = s.lastIndexOf(' = '); return (k >= 0 ? s.slice(k + 3) : s).split(';')[0].trim(); };
module.exports = { F, expresion, valor, cerca, ANG, equivalentes, esIdentidad, cumplen, juez, nucleo, limpia };
