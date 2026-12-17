// Pruebas de la atmósfera de las mesas 3D (nucleo/kit/ambiente3d.js): curvas, resortes, inercia, latido y respiro
// (lo puro), y que la atmósfera no use colores de variable ni baje el contraste del texto (docs/3d.md, «Atmósfera»).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const Kit = require('./kit.js');
const A = require('./ambiente3d.js');
require('./vivo3d.js');

const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} y ${b}`);

test('se registra en el kit junto a vivo3d', () => {
  assert.equal(Kit.ambiente3d, A);
  assert.equal(typeof Kit.vivo3d.montar, 'function');
  assert.equal(typeof A.crear, 'function');
});

test('opciones: «mesa» trae todo menos el respiro; un objeto ajusta; sin ambiente, nada', () => {
  assert.equal(A.opciones(undefined), null);
  assert.equal(A.opciones(false), null);
  assert.deepEqual(A.opciones('mesa'), { suelo: 'sombra', entrada: true, inercia: true, pulso: true, respiro: false });
  assert.deepEqual(A.opciones({ suelo: false, respiro: true }), { suelo: false, entrada: true, inercia: true, pulso: true, respiro: true });
});

test('curvas: van de 0 a 1 sin retroceder; llegar frena al final, irse arranca lento', () => {
  for (const [n, f] of Object.entries(A.curvas)) {
    assert.equal(f(0), 0, n); assert.equal(f(1), 1, n);
    let prev = 0;
    for (let i = 1; i <= 100; i++) { const y = f(i / 100); assert.ok(y >= prev - 1e-9, `${n} retrocede en ${i}`); prev = y; }
  }
  assert.ok(A.curvas.llegar(0.5) > 0.8, 'llegar ya hizo casi todo a la mitad');
  assert.ok(A.curvas.irse(0.5) < 0.35, 'irse va lento al principio');
  cerca(A.curvas.trasladar(0.5), 0.776, 0.01, 'trasladar en la mitad');
  // cubic-bezier(0.25, 0.1, 0.25, 1) (ease de CSS) en x = 0,5 da ≈ 0,8024.
  cerca(A.bezier(0.25, 0.1, 0.25, 1)(0.5), 0.8024, 0.002, 'ease de CSS');
  assert.deepEqual(A.DUR, { micro: 120, corto: 200, medio: 320, largo: 480, paso: 900 });
});

test('resorte asentar: no rebota desde el reposo y llega al 95 % cerca de los 270 ms', () => {
  let s = { x: 0, v: 0 }, max = 0, t95 = null;
  for (let ms = 1; ms <= 800; ms++) { s = A.resorte(s, 100, 0.001, 'asentar'); max = Math.max(max, s.x); if (t95 === null && s.x >= 95) t95 = ms; }
  assert.ok(max <= 100.001, `sobrepasa: ${max}`);
  assert.ok(t95 > 220 && t95 < 320, `95 % a los ${t95} ms`);
  assert.ok(A.enReposo(s, 100), 'quieto a los 800 ms');
  // Un paso grande (un cuadro de 50 ms) se integra en subpasos y da lo mismo que 50 pasos de 1 ms.
  let a = { x: 0, v: 0 }, b = { x: 0, v: 0 };
  a = A.resorte(a, 100, 0.05, 'asentar');
  for (let i = 0; i < 50; i++) b = A.resorte(b, 100, 0.001, 'asentar');
  cerca(a.x, b.x, 1e-9, 'subpasos');
});

test('resorte rebotar: sobrepasa cerca de 21 %', () => {
  let s = { x: 0, v: 0 }, max = 0;
  for (let ms = 1; ms <= 1500; ms++) { s = A.resorte(s, 100, 0.001, 'rebotar'); max = Math.max(max, s.x); }
  assert.ok(max > 117 && max < 125, `sobrepaso ${max}`);
});

test('inercia: lo que avanza un giro suelto es velocidad × 0,2 s, se tome en cuadros de 16 o de 33 ms', () => {
  for (const dt of [1 / 60, 1 / 30]) {
    let v = 300, total = 0;
    for (let i = 0; i < 400; i++) { const r = A.inercia(v, dt); total += r.avance; v = r.v; }
    cerca(total, 300 * A.TAU, 0.01, `dt ${dt}`);
  }
});

test('velocidad del arrastre: solo los últimos 100 ms y con tope', () => {
  const m = [{ t: 0, g: 0, i: 0 }, { t: 900, g: 50, i: 0 }, { t: 950, g: 60, i: 5 }, { t: 1000, g: 70, i: 10 }];
  const v = A.velocidad(m, 1000);
  cerca(v.g, 200, 1e-9, 'giro'); cerca(v.i, 100, 1e-9, 'inclinación');
  assert.deepEqual(A.velocidad([{ t: 0, g: 0, i: 0 }, { t: 10, g: 0, i: 0 }], 500), { g: 0, i: 0 }, 'dedo quieto: sin inercia');
  assert.equal(A.velocidad([{ t: 0, g: 0, i: 0 }, { t: 50, g: 500, i: 0 }], 50).g, 720, 'tope');
});

test('latido: vuelve a su tamaño y no pasa de 1,12', () => {
  assert.equal(A.latido(0), 1); assert.equal(A.latido(1), 1);
  cerca(A.latido(1 / 3), 1.12, 1e-9, 'pico');
  for (let i = 0; i <= 100; i++) assert.ok(A.latido(i / 100) >= 1 && A.latido(i / 100) <= 1.12 + 1e-9);
});

test('respiro: dos ciclos, menos de 5 s (WCAG 2.2.2), entra y sale sin salto', () => {
  const fin = A.RESPIRO.ciclo * A.RESPIRO.ciclos;
  assert.ok(fin <= 5000, `dura ${fin} ms`);
  assert.equal(A.respiro(0, 1), 0); assert.equal(A.respiro(fin, 1), 0); assert.equal(A.respiro(fin + 100, 1), 0);
  for (let ms = 0; ms <= fin; ms += 10) assert.ok(Math.abs(A.respiro(ms, 0.05)) <= 0.05 + 1e-12);
  assert.ok(Math.abs(A.respiro(5, 1)) < 0.02 && Math.abs(A.respiro(fin - 5, 1)) < 0.02, 'sin salto en los bordes');
});

test('transición en Node: salta al final en un solo paso', () => {
  const pasos = []; let fin = false;
  A.transicion({ giro: 0 }, { giro: 30 }, 480, 'llegar', v => pasos.push(v), () => { fin = true; });
  assert.deepEqual(pasos, [{ giro: 30 }]); assert.ok(fin);
});

test('sombra de contacto: densa al centro, sin borde, cero afuera', () => {
  assert.ok(A.perfilSombra(0) > 0.99);
  let prev = 2;
  for (let i = 0; i <= 100; i++) { const a = A.perfilSombra(i / 100); assert.ok(a <= prev + 1e-12); prev = a; }
  assert.ok(A.perfilSombra(0.99) < 0.01); assert.equal(A.perfilSombra(1), 0); assert.equal(A.perfilSombra(1.5), 0);
});

// ── Color: la atmósfera es neutra (no usa colores de variable) y no baja el contraste del texto ───────────────────
const dec = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lin = h => [0, 2, 4].map(i => dec(parseInt(h.replace('#', '').slice(i, i + 2), 16) / 255));
const lum = h => { const [r, g, b] = lin(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05); };
function oklch(h) {
  const [r, g, b] = lin(h);
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * L + 0.7936177850 * M - 0.0040720468 * S, a = 1.9779984951 * L - 2.4285922050 * M + 0.4505937099 * S, bb = 0.0259040371 * L + 0.7827717662 * M - 0.8086757660 * S;
  return { l, c: Math.hypot(a, bb), ab: [a, bb] };
}
const raiz = path.join(__dirname, '..', '..');
const css = fs.readFileSync(path.join(raiz, 'app/estilos.css'), 'utf8');
const kitCss = fs.readFileSync(path.join(__dirname, 'kit.css'), 'utf8');
const variables = [...css.matchAll(/--c-[a-z]+:(#[0-9a-f]{6})/gi)].map(m => m[1].toLowerCase());
const hexDe = (fuente, nombre) => [...fuente.matchAll(new RegExp(`${nombre}:(#[0-9a-f]{6})`, 'gi'))].map(m => m[1].toLowerCase());

test('la luz y la atmósfera son casi neutras: ningún color de variable se usa para adornar', () => {
  assert.ok(variables.length >= 10, 'lee los colores de variable de app/estilos.css');
  for (const oscuro of [false, true]) {
    const P = A.paleta(oscuro);
    const hex = n => '#' + n.map(x => x.toString(16).padStart(2, '0')).join('');
    const tonos = { cielo: P.cielo, suelo: P.suelo, llave: P.llave, relleno: P.relleno, contra: P.contra, sombra: hex(P.sombra), brillo: P.brillo };
    for (const [n, h] of Object.entries(tonos)) {
      const o = oklch(h);
      assert.ok(o.c < 0.045, `${n} ${h} tiene croma ${o.c.toFixed(3)} (oscuro: ${oscuro})`);
      for (const v of variables) {
        const w = oklch(v), d = Math.hypot(o.l - w.l, o.ab[0] - w.ab[0], o.ab[1] - w.ab[1]);
        assert.ok(d > 0.1, `${n} ${h} queda a ${d.toFixed(3)} de la variable ${v}`);
      }
    }
  }
  const fondo = ['--amb-halo', '--amb-medio', '--amb-borde'].flatMap(n => hexDe(kitCss, n));
  assert.equal(fondo.length, 9, 'halo, medio y borde en claro, oscuro elegido y oscuro del sistema');
  for (const h of fondo) assert.ok(oklch(h).c < 0.05, `fondo ${h} con croma ${oklch(h).c.toFixed(3)}`);
});

test('el texto de la app se sigue leyendo sobre todo el fondo de estudio (≥ 4,5:1)', () => {
  const [inkClaro, inkOscuro] = hexDe(css, '--ink');
  const [hC, hO] = [hexDe(kitCss, '--amb-halo'), hexDe(kitCss, '--amb-medio'), hexDe(kitCss, '--amb-borde')].reduce((acc, xs) => { acc[0].push(xs[0]); acc[1].push(xs[1]); return acc; }, [[], []]);
  for (const h of hC) assert.ok(contraste(inkClaro, h) >= 4.5, `tinta sobre ${h}: ${contraste(inkClaro, h).toFixed(2)}`);
  for (const h of hO) assert.ok(contraste(inkOscuro, h) >= 4.5, `tinta clara sobre ${h}: ${contraste(inkOscuro, h).toFixed(2)}`);
  // Los colores de variable del tema (texto de los rótulos si su fondo se viera atenuado) también pasan 3:1 como marcas.
  const varClaro = variables.slice(0, 5), varOscuro = variables.slice(5, 10);
  for (const v of varClaro) for (const h of hC) assert.ok(contraste(v, h) >= 3, `${v} sobre ${h}`);
  for (const v of varOscuro) for (const h of hO) assert.ok(contraste(v, h) >= 3, `${v} sobre ${h}`);
});
