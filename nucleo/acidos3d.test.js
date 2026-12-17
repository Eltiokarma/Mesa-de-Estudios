// Pruebas de nucleo/acidos3d.js (Mesa 6, 17 dic 2026): lo que dibuja y lee la mesa «El banco del pH» sale del motor de
// ácidos y bases y coincide con cuentas hechas a mano, sin el motor.
//  1. Toda la grilla de la mesa (5 casos × 281 instantes): sin NaN, partículas dentro de la lupa y tantas como cuenta.
//  2. Números a mano de los cinco casos: pH de la casa, fuerte frente a débil, titulación, dilución y antiácido.
//  3. Lo que se ve: cada caso tiene su escala fija (diez veces menos H₃O⁺, diez veces menos bolitas) y las casillas
//     no se mueven cuando cambia el número de partículas.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./acidos3d.js');

const cerca = (a, b, tol, que) => assert.ok(Math.abs(a - b) <= tol, `${que}: ${a} ≠ ${b}`);
const ts = Array.from({ length: A.T_MAX * 20 + 1 }, (_, i) => i / 20);

test('toda la grilla: sin NaN; las partículas caen dentro de la lupa y son las que cuenta el motor', () => {
  for (const { valor: caso } of A.CASOS) for (const t of ts) {
    const e = A.escena(caso, t);
    assert.doesNotMatch(JSON.stringify(e.medidas), /NaN|null/, `${caso} ${t}`);
    e.lupas.forEach((L, j) => {
      const n = {};
      for (const p of L.particulas) {
        assert.ok(p.cae !== undefined ? Math.hypot(p.p[0], p.p[2]) <= 1 && p.p[1] <= 1.25 + 1e-9 : Math.hypot(...p.p) <= 0.8 + 1e-9, `${caso} ${t}: fuera de la lupa`);
        if (p.cae === undefined) n[p.tipo] = (n[p.tipo] || 0) + 1;
      }
      const cae = L.particulas.filter(p => p.cae !== undefined).length;
      for (const [tipo, k] of Object.entries(L.cuenta)) {
        // Las fórmulas que caen ocupan el lugar de sus iones (o de su molécula) hasta que llegan.
        const ocultos = cae && (tipo === 'H3O' || tipo === 'Cl') && j === 0 && caso === 'fuerza' ? cae : cae && tipo === 'HA' ? cae : 0;
        assert.equal((n[tipo] || 0) + ocultos, k, `${caso} ${t} lupa ${j}: ${tipo}`);
      }
    });
  }
});

test('el pH de la casa: siete sustancias, dos segundos cada una, con [H⁺] = 10^−pH y [H⁺]·[OH⁻] = 10⁻¹⁴', () => {
  const pHs = [2.2, 2.9, 5.0, 7.0, 7.4, 8.3, 12.5];
  pHs.forEach((pH, i) => {
    const e = A.escena('casa', 2 * i + 1);
    assert.equal(e.i, i); assert.equal(e.viaje, null);
    cerca(e.medidas.pH, pH, 1e-12, 'pH');
    cerca(Math.log10(e.medidas.H), -pH, 1e-9, '[H⁺]');
    cerca(Math.log10(e.medidas.H * e.medidas.OH), -14, 1e-9, 'Kw');
    // La lupa: la especie que más hay se ve con 5 a 50 bolitas; la escala es una potencia de diez entre 5.
    const L = e.lupas[0], mayor = Math.max(L.cuenta.H3O, L.cuenta.OH);
    assert.ok(mayor >= 5 && mayor <= 50, `${pH}: ${mayor} bolitas`);
    cerca(Math.log10(e.medidas.escala * 5) % 1, 0, 1e-9, 'escala');
    assert.equal(L.cuenta.H3O, Math.round(10 ** -pH / e.medidas.escala));
  });
  assert.equal(A.escena('casa', 0).lupas[0].cuenta.H3O, 32);                     // limón: 6,3 × 10⁻³ / 2 × 10⁻⁴
  assert.deepEqual(A.escena('casa', 7).lupas[0].cuenta, { H3O: 5, OH: 5 });        // agua pura: tantos como tantos
  assert.ok(A.escena('casa', 2.2).viaje > 0 && A.escena('casa', 2.2).viaje < 1);   // el medidor va del limón al vinagre
  assert.equal(A.escena('casa', 14).i, 6);
});

test('fuerte y débil con la misma concentración: el HCl se separa entero y el acético casi nada', () => {
  const e = A.escena('fuerza', 10), [hcl, ac] = e.acidos;
  assert.equal(e.k, 40); cerca(e.C, 0.1, 1e-12, 'C');
  cerca(hcl.pH, 1, 1e-9, 'pH del HCl 0,1 mol/L');
  // Acético 0,1 mol/L a mano: x² + Ka·x − Ka·C = 0 (el agua no pesa aquí).
  const Ka = 1.8e-5, x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * 0.1)) / 2;
  cerca(ac.pH, -Math.log10(x), 1e-6, 'pH del acético'); cerca(ac.alfa, x / 0.1, 1e-6, 'α');
  assert.deepEqual(hcl.lupa.cuenta, { H3O: 40, Cl: 40 });
  assert.deepEqual(ac.lupa.cuenta, { HA: 39, A: 1, H3O: 1 });                     // 40 × 1,3 % = 0,53 → 1 ionizada
  // En cada instante: fórmulas enteras + ionizadas = fórmulas servidas (no se pierde ni se inventa una al redondear).
  for (const t of ts) { const r = A.escena('fuerza', t), c = r.acidos[1].lupa.cuenta; assert.equal(c.HA + c.A, r.k); assert.equal(r.acidos[0].lupa.cuenta.Cl, r.k); }
  // La fórmula que acaba de llegar cae entera: en el fuerte, como HCl (todavía sin separar).
  const c = A.escena('fuerza', 0.25);
  assert.equal(c.k, 1);
  assert.ok(c.lupas[0].particulas.some(p => p.tipo === 'HCl' && p.cae > 0 && p.cae < 1));
  assert.equal(A.escena('fuerza', 8.25).lupas[0].particulas.filter(p => p.tipo === 'HCl').length, 0);   // ya llegaron todas
});

test('titulación: 25 mL de HCl 0,1 mol/L con NaOH 0,1 mol/L; equivalencia en 25 mL y pH a mano', () => {
  const pH = t => A.escena('titula', t).medidas.pH;
  assert.equal(A.escena('titula', 0).Veq, 25);
  cerca(pH(0), 1, 1e-9, 'sin base');
  cerca(pH(12.5 / 4), -Math.log10((2.5 - 1.25) / 37.5), 1e-9, 'con 12,5 mL');      // mmol que sobran / mL de mezcla
  cerca(pH(25 / 4), 7, 1e-6, 'equivalencia');
  cerca(pH(14), 14 + Math.log10(2.5 / 75), 1e-9, 'con 50 mL (sobra base)');
  const eq = A.escena('titula', 6.25).medidas;
  cerca(eq.nNeut, 0.0025, 1e-15, 'moles neutralizados'); assert.equal(eq.sobra, 'nada');
  // La fenolftaleína: incolora hasta la equivalencia; con la primera gota de más, rosada.
  assert.equal(A.escena('titula', 6.25).indicador, 0);
  assert.ok(A.escena('titula', 6.3).indicador > 0);
  for (const t of ts) if (t < 6.25) assert.equal(A.escena('titula', t).indicador, 0);
  // La lupa: los H₃O⁺ se gastan y aparecen moléculas de agua; pasada la equivalencia, quedan OH⁻.
  assert.deepEqual(A.escena('titula', 0).lupas[0].cuenta, { H3O: 24, OH: 0, Cl: 24, Na: 0, agua: 0 });
  assert.deepEqual(A.escena('titula', 6.25).lupas[0].cuenta, { H3O: 0, OH: 0, Cl: 12, Na: 12, agua: 12 });
  assert.equal(A.escena('titula', 14).lupas[0].cuenta.OH, 8);
  // La curva se dibuja hasta el volumen de ahora y sube siempre.
  const cv = A.escena('titula', 10).curva;
  cerca(cv[cv.length - 1][0], 40, 1e-9, 'la curva llega a V');
  for (let i = 1; i < cv.length; i++) assert.ok(cv[i][1] >= cv[i - 1][1] - 1e-9);
});

test('diluir 10 veces un ácido fuerte sube el pH en 1, y la lupa muestra diez veces menos H₃O⁺', () => {
  const a = A.escena('diluye', 0), b = A.escena('diluye', 9);
  assert.equal(a.medidas.V, 10); assert.equal(b.medidas.V, 100);
  cerca(a.medidas.pH, 2, 1e-6, 'antes'); cerca(b.medidas.pH, 3, 1e-6, 'después');
  assert.equal(a.lupas[0].cuenta.H3O, 30); assert.equal(b.lupas[0].cuenta.H3O, 3);
  assert.equal(a.medidas.escala, b.medidas.escala);
  for (const t of ts) { const m = A.escena('diluye', t).medidas; cerca(m.pH - 2, Math.log10(m.V / 10), 1e-4, `pH con ${m.V} mL`); }
});

test('antiácido: 140 mg de Mg(OH)₂ en 100 mL de HCl 0,05 mol/L dejan el estómago en pH 2,7 (no neutro)', () => {
  const fin = A.escena('estomago', 10).medidas, nOH = 2 * 0.140 / 58.32;
  cerca(fin.nOH, nOH, 1e-12, 'moles de OH⁻');
  cerca(fin.pH, -Math.log10((0.005 - nOH) / 0.1), 1e-6, 'pH final');
  cerca(A.escena('estomago', 0).medidas.pH, -Math.log10(0.05), 1e-9, 'pH inicial');
  assert.ok(fin.pH < 7);
  let antes = 0;
  for (const t of ts) { const p = A.escena('estomago', t).medidas.pH; assert.ok(p >= antes - 1e-12); antes = p; }
});

test('las casillas de la lupa no se mueven cuando cambia el número de partículas', () => {
  const a = A.escena('diluye', 0).lupas[0].particulas.filter(p => p.tipo === 'H3O').map(p => p.p.join());
  const b = A.escena('diluye', 9).lupas[0].particulas.filter(p => p.tipo === 'H3O').map(p => p.p.join());
  assert.deepEqual(b, a.slice(0, b.length));
  // Casillas sin encimarse: la distancia mínima entre dos es razonable.
  const cs = A.casillas(120, 51);
  let dmin = Infinity;
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) dmin = Math.min(dmin, Math.hypot(cs[i][0] - cs[j][0], cs[i][1] - cs[j][1], cs[i][2] - cs[j][2]));
  assert.ok(dmin > 0.15, `casillas encimadas: ${dmin}`);
});

test('máximos: la pieza arma lugar para todas las partículas que llegan a verse', () => {
  for (const { valor: caso } of A.CASOS) {
    const M = A.maximos(caso);
    for (const t of ts) A.escena(caso, t).lupas.forEach((L, j) => {
      const n = {};
      for (const p of L.particulas) n[p.tipo] = (n[p.tipo] || 0) + 1;
      for (const tipo in n) assert.ok(n[tipo] <= M[j][tipo], `${caso} ${t}: ${tipo}`);
    });
  }
});
