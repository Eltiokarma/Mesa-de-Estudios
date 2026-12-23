// Pruebas de nucleo/conjuntos3d.js. Los valores esperados se contaron a mano; la cuenta va en cada comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./conjuntos3d.js');
const en = (caso, k, i, s = 0.5) => C.escena({ caso, k, s, t: (i + 0.5) / { loncheras: 2 ** k, edificio: [3, 9, 18][k - 1], talleres: 9, cajas: k + 2 }[caso] });

test('loncheras: la lista completa de subconjuntos, escrita a mano', () => {
  // Con naranja y agua: nada, solo naranja, solo agua, las dos = 4. Con manzana, esas 4 y las mismas 4 con manzana = 8.
  assert.deepEqual(C.subconjuntos(1).map(x => C.llaves(x.xs)), ['∅', '{naranja}']);
  assert.deepEqual(C.subconjuntos(3).map(x => C.llaves(x.xs)), ['∅', '{naranja}', '{agua}', '{naranja; agua}', '{manzana}', '{naranja; manzana}', '{agua; manzana}', '{naranja; agua; manzana}']);
  // Cada elemento está en la mitad de las 8 loncheras: 4 naranjas, 4 botellas y 4 manzanas dibujadas.
  const cs = en('loncheras', 3, 0).datos.cuerpos;
  for (const x of ['naranja', 'agua', 'manzana']) assert.equal(cs.filter(c => c.id.endsWith(`-${x}`)).length, 4, x);
  // Un cubo tiene 12 aristas: 4 por dirección.
  assert.equal(cs.filter(c => /^v\d-\d$/.test(c.id)).length, 12);
});
test('loncheras: las que se unen por una varilla difieren en un elemento, y las contrarias están en esquinas opuestas', () => {
  const cs = en('loncheras', 3, 0).datos.cuerpos, lugar = m => cs.find(c => c.id === `l${m}-fondo`).en;
  const distintas = (a, b) => [0, 1, 2].filter(i => Math.abs(lugar(a)[i] - lugar(b)[i]) > 1e-9).length;
  assert.equal(distintas(0, 1), 1);   // ∅ y {naranja}
  assert.equal(distintas(5, 2), 3);   // {naranja; manzana} (1 + 4) y {agua} (2): cambian las tres direcciones
});
test('edificio: 3 pisos, 3 columnas y 2 lados', () => {
  // 3; 3 · 3 = 9; 3 · 3 · 2 = 18, sin repetidos.
  [3, 9, 18].forEach((n, j) => { const ts = C.trios(j + 1); assert.equal(ts.length, n); assert.equal(new Set(ts.map(x => x.nombre)).size, n); });
  assert.equal(C.trios(1)[2].nombre, '3');
  assert.equal(C.trios(2)[4].nombre, '(2; y)');       // 9 en filas de 3: el quinto está en la segunda fila, al medio
  assert.equal(C.trios(3)[17].nombre, '(3; z; jardín)');
  // El departamento del jardín está justo detrás del de la calle: misma x, misma altura, z negativa.
  const cs = en('edificio', 3, 0).datos.cuerpos, f = id => cs.find(c => c.id === id).en;
  assert.deepEqual(f('d200').slice(0, 2), f('d201').slice(0, 2)); assert.ok(f('d200')[2] > 0 && f('d201')[2] < 0);
});
test('talleres: zonas del diagrama contadas a mano', () => {
  // A: Rosa, Luis, Elsa, Paco, Mía = 5. B: Nora, Elsa, Inés, Mía = 4. C: Iván, Paco, Inés, Mía = 4. Hugo, en ninguno.
  const t = C.talleres(3), quien = j => t.xs.filter(a => a.en.includes(j)).map(a => a.nombre);
  assert.deepEqual(quien(0), ['Rosa', 'Luis', 'Elsa', 'Paco', 'Mía']);
  assert.deepEqual(quien(1), ['Nora', 'Elsa', 'Inés', 'Mía']);
  assert.deepEqual(quien(2), ['Iván', 'Paco', 'Inés', 'Mía']);
  // Fichas: 5 + 4 + 4 = 13. Alumnos con ficha: 9 − Hugo = 8.
  assert.deepEqual([t.fichas, t.conFicha], [13, 8]);
  // Solo A y B: 5 + 4 = 9 fichas; sin ficha quedan Hugo e Iván: 7 alumnos.
  assert.deepEqual([C.talleres(2).fichas, C.talleres(2).conFicha], [9, 7]);
  assert.deepEqual([C.talleres(1).fichas, C.talleres(1).conFicha], [5, 5]);
  assert.equal(en('talleres', 3, 0).datos.cuerpos.filter(c => /^a\d-f\d$/.test(c.id)).length, 13);
  // Nadie queda casi sobre un borde: a 0,2 o más, para que se vea en qué zona está.
  for (const a of C.ALUMNOS) for (const c of C.CIRC) assert.ok(Math.abs(Math.hypot(a.x - c.x, a.z - c.z) - C.RADIO) > 0.2, a.nombre);
});
test('cajas: cuántos elementos tiene cada una', () => {
  // Una caja: pelota, dado, trompo. Dos: A = {pelota, B}, B = {dado, trompo}. Tres: B = {dado, C}, C = {trompo}.
  assert.deepEqual([1, 2, 3].map(k => C.cajas(k).n), [[3], [2, 2], [2, 2, 1]]);
  assert.deepEqual(C.cajas(3).xs.map(x => [x.nombre, C.NOMBRES[x.padre]]), [['pelota', 'A'], ['dado', 'B'], ['trompo', 'C'], ['B', 'A'], ['C', 'B']]);
});
test('cajas: cada objeto cabe en su caja y no se mete en las otras; de frente engaña', () => {
  const RAD = { pelota: 0.36, dado: 0.26, trompo: 0.28 };
  const dentro = (p, r, b) => [0, 2].every(e => Math.abs(p[e] - b.en[e]) + r <= b.tam[e] / 2 + 1e-9);
  const fuera = (p, r, b) => [0, 2].some(e => Math.abs(p[e] - b.en[e]) - r >= b.tam[e] / 2 - 1e-9);
  for (let s = 0; s <= 1.001; s += 0.1) {
    const M = C.medidasCajas(3, s), [A, B, K] = M.cajas;
    assert.ok(dentro(B.en, B.tam[0] / 2, { en: [A.en[0], 0, B.en[2]], tam: A.tam }) && Math.abs(B.en[2]) + B.tam[2] / 2 < A.tam[2] / 2, `B en A ${s}`);
    assert.ok(Math.abs(K.en[0] - B.en[0]) + K.tam[0] / 2 < B.tam[0] / 2 && Math.abs(K.en[2] - B.en[2]) + K.tam[2] / 2 < B.tam[2] / 2, `C en B ${s}`);
    assert.ok(dentro(M.pelota, RAD.pelota, A) && fuera(M.pelota, RAD.pelota, B), `pelota ${s}`);
    assert.ok(dentro(M.dado, RAD.dado, B) && fuera(M.dado, RAD.dado, K), `dado ${s}`);
    assert.ok(dentro(M.trompo, RAD.trompo, K), `trompo ${s}`);
  }
  // Juntas y vistas de frente (solo x), la pelota parece dentro de B.
  const M = C.medidasCajas(3, 0); assert.ok(Math.abs(M.pelota[0] - M.cajas[1].en[0]) < M.cajas[1].tam[0] / 2);
});
test('el recorrido señala del primero al último, y nada sale mal escrito', () => {
  for (const caso of C.CASOS) for (const k of [1, 2, 3]) for (const s of [0, 0.5, 1]) {
    const a = C.escena({ caso, k, s, t: 0 }), z = C.escena({ caso, k, s, t: 1 });
    assert.equal(a.i, 0); assert.equal(z.i, z.total - 1);
    for (const e of [a, z]) {
      assert.ok(!/NaN|undefined|null/.test(JSON.stringify(e)), `${caso} ${k} ${s}`);
      assert.equal(new Set(e.datos.cuerpos.map(c => c.id)).size, e.datos.cuerpos.length, `${caso}: ids repetidos`);
      assert.ok(e.datos.rotulos.some(r => r.color === 'c-d'), 'lo señalado lleva su rótulo');
    }
  }
});
test('mismo: dos casos muestran lo mismo solo si coinciden lugar, cuántos entran, separación y señalado', () => {
  // Con 8 loncheras cada una ocupa 1/8 = 0,125 del recorrido: 0,64 y 0,70 caen en la sexta (0,625 a 0,75); 0,76, en la séptima.
  const a = { caso: 'loncheras', k: 3, s: 0.5, t: 0.64 };
  assert.equal(C.mismo(a, { ...a, t: 0.7 }), true);
  assert.equal(C.mismo(a, { ...a, t: 0.76 }), false);
  assert.equal(C.mismo(a, { ...a, s: 0.6 }), false);
  assert.equal(C.mismo(a, { ...a, k: 2 }), false);
  assert.equal(C.mismo(a, { ...a, caso: 'cajas' }), false);
  assert.equal(C.mismo(a, undefined), false);
});
test('la tapa de la lonchera queda más baja que la naranja y la manzana, para que se vean desde atrás', () => {
  const cs = en('loncheras', 3, 7).datos.cuerpos, tope = id => { const c = cs.find(x => x.id === id); return c.en[1] + c.tam[1] / 2; };
  // Lonchera 0, en y = 0: tapa 0,30 + 0,07 = 0,37; naranja 0,27 + 0,19 = 0,46; manzana (lonchera 7) no se compara por estar arriba.
  assert.ok(Math.abs(tope('l1-tapa') - 0.37) < 1e-9); assert.ok(Math.abs(tope('l1-naranja') - 0.46) < 1e-9);
});

test('la notación es la de la teoría: «;» entre elementos y entre los lugares de un trío, nunca coma', () => {
  // Etapa 18 (tarjeta e18-cj): la mesa 3D escribe {1; 2} y (a; b; c) igual que las seis ideas de la unidad.
  for (const caso of C.CASOS) for (const k of [1, 2, 3]) for (let t = 0; t <= 1.0001; t += 0.02) {
    const e = C.escena({ caso, k, s: 0.5, t });
    const textos = [e.sel.nombre, ...e.datos.rotulos.map(r => r.texto)];
    for (const x of textos) assert.doesNotMatch(String(x), /,/, `${caso} k=${k} t=${t.toFixed(2)}: «${x}»`);
    if (caso === 'loncheras' || caso === 'edificio') assert.doesNotMatch(e.datos.alt.replace(/, en la parte de atrás/, ''), /[{(][^})]*,/, e.datos.alt);
  }
  assert.equal(C.escena({ caso: 'loncheras', k: 3, s: 0.5, t: 0.64 }).sel.nombre, '{naranja; manzana}');
  assert.equal(C.escena({ caso: 'edificio', k: 3, s: 0.5, t: 0.86 }).sel.nombre, '(3; x; jardín)');
  assert.equal(C.escena({ caso: 'edificio', k: 2, s: 0.5, t: 0 }).sel.nombre, '(1; x)');
  // Los talleres son los de la idea 5: A danza, B ajedrez, C teatro.
  assert.deepEqual(C.TALLERES, ['danza', 'ajedrez', 'teatro']);
  assert.deepEqual(C.escena({ caso: 'talleres', k: 3, s: 0.5, t: 0 }).datos.rotulos.slice(0, 3).map(r => r.texto), ['A: danza', 'B: ajedrez', 'C: teatro']);
});
