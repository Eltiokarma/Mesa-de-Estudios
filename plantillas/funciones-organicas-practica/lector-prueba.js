// Lector propio para las pruebas de funciones orgánicas (no lo usa la app): de la semidesarrollada o del nombre IUPAC a
// un grafo de átomos con todos los H. No comparte código con motor.js.
const assert = require('node:assert/strict');
const DIG = '₀₁₂₃₄₅₆₇₈₉';
const VAL = { C: 4, H: 1, O: 2, N: 3, Cl: 1 };
const nuevo = () => ({ at: [], en: [], aro: new Set() });
const atomo = (m, t) => m.at.push(t) - 1;
const une = (m, a, b, o = 1) => m.en.push([a, b, o]);
const hidros = (m, i, k) => { for (let q = 0; q < k; q++) une(m, i, atomo(m, 'H')); };

function partes(s) {
  const t = [], u = []; let act = '', p = 0;
  for (const c of s) {
    if (c === '(') p++; if (c === ')') p--;
    if (!p && '–=≡'.includes(c)) { t.push(act); u.push({ '–': 1, '=': 2, '≡': 3 }[c]); act = ''; } else act += c;
  }
  t.push(act);
  return { t, u };
}
// Un grupo escrito junto: devuelve { entra, sale } (átomos por donde se une a la izquierda y a la derecha).
function grupo(m, tok) {
  let base = '', ramas = [], act = '', p = 0;
  for (let i = 0; i < tok.length; i++) {
    const c = tok[i];
    if (c === '(') { if (!p++) continue; }
    if (c === ')' && !--p) { const k = DIG.indexOf(tok[i + 1] || 'x'); for (let q = 0; q < (k > 1 ? k : 1); q++) ramas.push(act); if (k > 1) i++; act = ''; continue; }
    if (p) act += c; else base += c;
  }
  const carbonilo = () => { const c = atomo(m, 'C'); une(m, c, atomo(m, 'O'), 2); return c; };
  let entra, sale;
  if (/^C₆H(₅|₄|₁₁)$/.test(base)) {
    const r = Array.from({ length: 6 }, () => atomo(m, 'C')), aro = !base.endsWith('₁₁');
    r.forEach((a, i) => { une(m, a, r[(i + 1) % 6], aro && i % 2 === 0 ? 2 : 1); if (aro) m.aro.add(a); });
    const libres = base.endsWith('₄') ? [0, 3] : [0];
    r.forEach((a, i) => { if (!libres.includes(i)) hidros(m, a, aro ? 1 : 2); });
    if (!aro) hidros(m, r[0], 1);
    entra = r[0]; sale = r[libres[libres.length - 1]];
  } else if (base === 'CHO') { entra = sale = carbonilo(); hidros(m, entra, 1); }
  else if (base === 'CO') { entra = sale = carbonilo(); }
  else if (base === 'COOH' || base === 'COO') { entra = carbonilo(); const o = atomo(m, 'O'); une(m, entra, o); if (base === 'COOH') hidros(m, o, 1); sale = o; }
  else if (base === 'CONH₂' || base === 'CONH') { entra = carbonilo(); const n = atomo(m, 'N'); une(m, entra, n); hidros(m, n, base === 'CONH' ? 1 : 2); sale = n; }
  else if (base === 'CN') { entra = atomo(m, 'C'); sale = atomo(m, 'N'); une(m, entra, sale, 3); }
  else {
    const r = /^(HO|OH|Cl|C|O|N|H)(?:(H)([₀-₉]?))?$/.exec(base);
    assert.ok(r, `grupo que no sé leer: ${tok}`);
    const el = r[1] === 'HO' || r[1] === 'OH' ? 'O' : r[1];
    entra = sale = atomo(m, el);
    if (r[1] === 'HO' || r[1] === 'OH') hidros(m, entra, 1);
    if (r[2]) hidros(m, entra, r[3] ? DIG.indexOf(r[3]) : 1);
  }
  for (const rama of ramas) { const q = cadena(m, rama); une(m, sale, q); }
  return { entra, sale };
}
function cadena(m, s) {
  const { t, u } = partes(s); let primero = null, previo = null;
  t.forEach((tok, i) => { const g = grupo(m, tok); if (previo === null) primero = g.entra; else une(m, previo, g.entra, u[i - 1]); previo = g.sale; });
  return primero;
}
const leer = s => { const m = nuevo(); cadena(m, s); return m; };
const vec = (m, i) => m.en.filter(e => e[0] === i || e[1] === i).map(e => [e[0] === i ? e[1] : e[0], e[2]]);
const valencias = m => m.at.forEach((a, i) => assert.equal(vec(m, i).reduce((t, v) => t + v[1], 0), VAL[a], `valencia de ${a} (${m.at.join('')})`));
const cuenta = (m, x) => m.at.filter(a => a === x).length;
const sub = k => (k > 1 ? String(k).split('').map(d => DIG[d]).join('') : '');
const fm = m => ['C', 'H', 'N', 'O', 'Cl'].map(x => (cuenta(m, x) ? x + sub(cuenta(m, x)) : '')).join('');
// Forma canónica de un grafo pequeño: refinamiento de colores (basta para estas moléculas) sobre los átomos pesados.
function canon(m) {
  let c = m.at.map((a, i) => `${a}${vec(m, i).filter(v => m.at[v[0]] === 'H').length}${m.aro.has(i) ? 'a' : ''}`);
  for (let k = 0; k < 10; k++) c = m.at.map((a, i) => { const s = `${c[i]}(${vec(m, i).map(v => `${m.aro.has(i) && m.aro.has(v[0]) ? 'a' : v[1]}${c[v[0]]}`).sort()})`; let h = 0x811c9dc5; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0; return `${a}${h.toString(36)}`; });
  return c.filter((x, i) => m.at[i] !== 'H').sort().join();
}
// Solo los carbonos y sus uniones entre sí: distingue posición (mismo esqueleto) de cadena.
function esqueleto(m) {
  const C = m.at.map((a, i) => i).filter(i => m.at[i] === 'C'), n = nuevo(), id = new Map(C.map(i => [i, atomo(n, 'C')]));
  for (const [a, b] of m.en) if (id.has(a) && id.has(b)) une(n, id.get(a), id.get(b), 1);
  return canon(n);
}
// Cada grupo con O o N, mirando los vecinos.
function grupos(m) {
  const g = { alcohol: 0, fenol: 0, eter: 0, aldehido: 0, cetona: 0, acido: 0, ester: 0, amina: 0, amida: 0, nitrilo: 0 }, usado = new Set();
  const dobleO = i => m.at[i] === 'C' && vec(m, i).some(v => v[1] === 2 && m.at[v[0]] === 'O');
  m.at.forEach((a, c) => {
    if (!dobleO(c)) return;
    const vs = vec(m, c), o2 = vs.find(v => v[1] === 2 && m.at[v[0]] === 'O')[0]; usado.add(o2);
    const o1 = vs.find(v => v[0] !== o2 && m.at[v[0]] === 'O'), n = vs.find(v => m.at[v[0]] === 'N');
    if (o1) { usado.add(o1[0]); g[vec(m, o1[0]).some(w => m.at[w[0]] === 'H') ? 'acido' : 'ester']++; }
    else if (n) { usado.add(n[0]); g.amida++; }
    else g[vs.some(v => m.at[v[0]] === 'H') ? 'aldehido' : 'cetona']++;
  });
  m.at.forEach((a, i) => {
    if (usado.has(i)) return;
    if (a === 'O') { const h = vec(m, i).some(v => m.at[v[0]] === 'H'), c = vec(m, i).filter(v => m.at[v[0]] === 'C'); if (h) g[c.some(v => m.aro.has(v[0])) ? 'fenol' : 'alcohol']++; else g.eter++; }
    if (a === 'N') g[vec(m, i).some(v => v[1] === 3) ? 'nitrilo' : 'amina']++;
  });
  return g;
}
function familia(m) {
  const g = grupos(m), l = Object.keys(g).filter(k => g[k]);
  assert.equal(l.length, 1, `más de una familia: ${l}`);
  return l[0];
}
// Carbonos unidos al carbono del OH (alcohol) o al N (amina).
function clase(m, x) {
  const i = m.at.indexOf(x);
  if (x === 'N') return vec(m, i).filter(v => m.at[v[0]] === 'C').length;
  const c = vec(m, i).find(v => m.at[v[0]] === 'C')[0];
  return vec(m, c).filter(v => m.at[v[0]] === 'C').length;
}
const R = { met: 1, et: 2, prop: 3, but: 4, pent: 5, hex: 6, hept: 7, oct: 8, non: 9 };
const completar = m => { const n = m.at.length; for (let i = 0; i < n; i++) hidros(m, i, VAL[m.at[i]] - vec(m, i).reduce((t, v) => t + v[1], 0)); valencias(m); return m; };
const linea = (m, k) => { const c = Array.from({ length: k }, () => atomo(m, 'C')); c.forEach((x, i) => { if (i) une(m, c[i - 1], x); }); return c; };
function deNombre(nom) {
  const m = nuevo(); let r;
  if ((r = /^(met|et|prop|but|pent|hex|hept|oct|non)anoato de (met|et|prop|but|pent|hex|hept|oct|non)ilo$/.exec(nom))) {
    const a = linea(m, R[r[1]]), b = linea(m, R[r[2]]), o = atomo(m, 'O');
    une(m, a[0], atomo(m, 'O'), 2); une(m, a[0], o); une(m, o, b[0]);
    return completar(m);
  }
  if ((r = /^ácido (met|et|prop|but|pent|hex|hept|oct|non)anoico$/.exec(nom))) { const c = linea(m, R[r[1]]); une(m, c[0], atomo(m, 'O'), 2); une(m, c[0], atomo(m, 'O')); return completar(m); }
  r = /^(?:(\d)-(metil|etil))?(met|et|prop|but|pent|hex|hept|oct|non)an(?:o?(nitrilo)|(?:-(\d)-)?(ol|al|ona|amina|amida))$/.exec(nom);
  assert.ok(r, `nombre que no sé leer: ${nom}`);
  const n = R[r[3]], c = linea(m, n), suf = r[4] || r[6], loc = r[5] ? +r[5] : 1;
  assert.ok(loc >= 1 && loc <= n, nom);
  const en = c[suf === 'ona' && !r[5] ? 1 : loc - 1];
  if (suf === 'ol') une(m, en, atomo(m, 'O'));
  else if (suf === 'al') une(m, c[0], atomo(m, 'O'), 2);
  else if (suf === 'ona') { assert.ok(n >= 3); assert.ok(en !== c[0] && en !== c[n - 1], nom); une(m, en, atomo(m, 'O'), 2); }
  else if (suf === 'amina') une(m, en, atomo(m, 'N'));
  else if (suf === 'amida') { une(m, c[0], atomo(m, 'O'), 2); une(m, c[0], atomo(m, 'N')); }
  else une(m, c[0], atomo(m, 'N'), 3);
  if (r[1]) { const k = +r[1]; assert.ok(k >= 1 && k <= n, nom); const q = linea(m, R[r[2] === 'metil' ? 'met' : 'et']); une(m, c[k - 1], q[0]); }
  return completar(m);
}
// El localizador escrito es el menor posible y solo falta cuando no hace falta.
function localizadorBien(nom) {
  const r = /^(?:(\d)-(metil|etil))?(met|et|prop|but|pent|hex|hept|oct|non)an(?:-(\d)-)?(ol|ona|amina)$/.exec(nom);
  if (!r) return true;
  const n = R[r[3]], loc = r[4] && +r[4], suf = r[5];
  const posiciones = suf === 'ona' ? n - 2 : n;
  const unica = suf === 'ona' ? Math.ceil(posiciones / 2) === 1 : Math.ceil(n / 2) === 1;
  if (!loc) return unica;
  if (unica) return false;
  return loc <= Math.ceil(n / 2);
}
// Ácido + alcohol → éster: sale el OH del ácido y el H del alcohol.
function esterificar(ac, al) {
  const m = nuevo(), copia = (x, fuera) => { const id = new Map(); x.at.forEach((a, i) => { if (!fuera.has(i)) id.set(i, atomo(m, a)); }); x.en.forEach(([a, b, o]) => { if (id.has(a) && id.has(b)) une(m, id.get(a), id.get(b), o); }); return id; };
  const oh = x => x.at.findIndex((a, i) => a === 'O' && vec(x, i).some(v => x.at[v[0]] === 'H'));
  const o1 = oh(ac), o2 = oh(al);
  const c1 = vec(ac, o1).find(v => ac.at[v[0]] === 'C')[0];
  const h2 = vec(al, o2).find(v => al.at[v[0]] === 'H')[0];
  const A = copia(ac, new Set([o1, vec(ac, o1).find(v => ac.at[v[0]] === 'H')[0]])), B = copia(al, new Set([h2]));
  une(m, A.get(c1), B.get(o2));
  valencias(m);
  return m;
}
module.exports = { leer, valencias, vec, fm, canon, cuenta, esqueleto, grupos, familia, clase, deNombre, localizadorBien, esterificar };
