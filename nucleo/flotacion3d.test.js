// Pruebas de nucleo/flotacion3d.js (Mesa 3.0): el equilibrio de un cubo en el tanque, calculado aparte a mano con
// ρ_c · a = Σ ρᵢ · (parte del lado dentro de la capa i), y comparado con flotacion() de plantillas/fluidos/motor.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./flotacion3d.js');

const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

test('un solo líquido: la fracción sumergida es ρ_c / ρ_L, como en el motor de fluidos', () => {
  for (const c of F.CUERPOS) for (const l of ['aceite', 'agua', 'mar', 'mercurio']) for (const lado of [10, 14, 20]) {
    const caso = { cuerpo: c.id, liquido: l, lado }, eq = F.equilibrio(caso), m = F.fraccionMotor(caso);
    assert.equal(eq.destino === 'fondo', m.destino === 'fondo', `${c.id} en ${l}`);
    if (m.destino === 'flota') {
      assert.equal(eq.destino, 'flota');
      assert.ok(cerca(eq.fraccion, m.fraccion), `${c.id} en ${l}: ${eq.fraccion} y ${m.fraccion}`);
      assert.ok(cerca(eq.E, eq.W), 'flota: E = W');
      assert.ok(cerca(eq.z + eq.lado * eq.fraccion, F.TANQUE.liquido), 'la parte hundida llega justo a la superficie');
    } else {
      assert.equal(eq.z, 0);
      assert.ok(cerca(eq.fraccion, 1));
      assert.ok(cerca(eq.N, eq.W - eq.E) && eq.N > 0);
    }
  }
});

test('casos de examen, con números hechos a mano', () => {
  // Madera de 600 en agua, cubo de 10 cm: 60 % hundido, E = 1000 · 10 · 0,0006 = 6 N = peso.
  let e = F.equilibrio({ cuerpo: 'madera', liquido: 'agua', lado: 10 });
  assert.equal(e.destino, 'flota'); assert.ok(cerca(e.fraccion, 0.6)); assert.ok(cerca(e.E, 6)); assert.ok(cerca(e.Vs, 0.0006));
  // Hielo en agua: 90 %; en agua de mar: 900/1030.
  assert.ok(cerca(F.equilibrio({ cuerpo: 'hielo', liquido: 'agua', lado: 10 }).fraccion, 0.9));
  assert.ok(cerca(F.equilibrio({ cuerpo: 'hielo', liquido: 'mar', lado: 10 }).fraccion, 900 / 1030));
  // Hierro: al fondo en agua (W = 78 N, E = 10 N, N = 68 N); flota en mercurio con 7800/13600 hundido.
  e = F.equilibrio({ cuerpo: 'hierro', liquido: 'agua', lado: 10 });
  assert.equal(e.destino, 'fondo'); assert.ok(cerca(e.W, 78)); assert.ok(cerca(e.E, 10)); assert.ok(cerca(e.N, 68));
  e = F.equilibrio({ cuerpo: 'hierro', liquido: 'mercurio', lado: 10 });
  assert.equal(e.destino, 'flota'); assert.ok(cerca(e.fraccion, 7800 / 13600));
  // El oro se hunde hasta en mercurio. El hielo se hunde en aceite.
  assert.equal(F.equilibrio({ cuerpo: 'oro', liquido: 'mercurio', lado: 10 }).destino, 'fondo');
  assert.equal(F.equilibrio({ cuerpo: 'hielo', liquido: 'aceite', lado: 10 }).destino, 'fondo');
});

test('dos capas: el hielo queda entre el aceite y el agua, mitad y mitad', () => {
  // 900 = 1000 · x + 800 · (1 − x) → x = 0,5 en agua.
  for (const lado of [10, 16, 20]) {
    const e = F.equilibrio({ cuerpo: 'hielo', liquido: 'aceite-agua', lado }), a = lado / 100;
    assert.equal(e.destino, 'entre');
    const agua = e.partes.find(p => p.capa === 'agua'), aceite = e.partes.find(p => p.capa === 'aceite');
    assert.ok(cerca(agua.alto, a / 2) && cerca(aceite.alto, a / 2));
    assert.ok(cerca(e.z, F.TANQUE.liquido / 2 - a / 2));
    assert.ok(cerca(e.E, e.W) && cerca(e.fraccion, 1));
    assert.ok(cerca(agua.E, 1000 * 10 * a * a * a / 2));
  }
  // La madera (600) flota solo en el aceite: 600/800 hundido. El aluminio va al fondo.
  const m = F.equilibrio({ cuerpo: 'madera', liquido: 'aceite-agua', lado: 20 });
  assert.equal(m.destino, 'flota'); assert.ok(cerca(m.fraccion, 0.75)); assert.ok(m.partes.find(p => p.capa === 'agua').V === 0);
  assert.equal(F.equilibrio({ cuerpo: 'aluminio', liquido: 'aceite-agua', lado: 10 }).destino, 'fondo');
});

test('el empuje no crece al subir el cubo, y el equilibrio cumple E = W', () => {
  for (const c of F.CUERPOS) for (const l of F.LIQUIDOS) {
    const caso = { cuerpo: c.id, liquido: l.id, lado: 14 };
    let antes = Infinity;
    for (let z = 0; z <= F.TANQUE.alto; z += 0.01) { const E = F.empujeEn(caso, z); assert.ok(E <= antes + 1e-9); antes = E; }
    const e = F.equilibrio(caso);
    if (e.destino !== 'fondo') assert.ok(cerca(e.E, e.W), `${c.id} en ${l.id}`);
    else assert.ok(e.E < e.W);
    assert.ok(e.z >= 0 && e.z <= F.TANQUE.liquido);   // la base del cubo nunca queda sobre el líquido
  }
});

test('la bajada: empieza fuera del líquido y termina en el equilibrio, con el empuje creciendo', () => {
  for (const c of F.CUERPOS) for (const l of F.LIQUIDOS) {
    const caso = { cuerpo: c.id, liquido: l.id, lado: 12 };
    const ini = F.estado(Object.assign({ t: 0 }, caso)), fin = F.estado(Object.assign({ t: 100 }, caso)), eq = F.equilibrio(caso);
    assert.equal(ini.E, 0); assert.equal(ini.Vs, 0);
    const toca = F.estado(Object.assign({ t: ini.toque }, caso));
    assert.ok(Math.abs(toca.z - F.TANQUE.liquido) < 1e-12 && ini.toque > 0 && ini.toque < 100);
    assert.ok(cerca(fin.z, eq.z) && cerca(fin.E, eq.E) && cerca(fin.N, eq.N));
    let antes = -1;
    for (let t = 0; t <= 100; t += 5) { const s = F.estado(Object.assign({ t }, caso)); assert.ok(s.E >= antes - 1e-9); assert.ok(s.E <= s.W + 1e-9); antes = s.E; if (t < 100) assert.equal(s.N, 0); }
  }
});

test('datos fuera de lo previsto fallan con un mensaje claro', () => {
  assert.throws(() => F.equilibrio({ cuerpo: 'plomo', liquido: 'agua', lado: 10 }), /cuerpo desconocido/);
  assert.throws(() => F.equilibrio({ cuerpo: 'madera', liquido: 'leche', lado: 10 }), /líquido desconocido/);
  assert.throws(() => F.equilibrio({ cuerpo: 'madera', liquido: 'agua', lado: 80 }), /lado/);
});
