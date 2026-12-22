// Pruebas de nucleo/circunferencia3d.js. Los valores esperados se calcularon a mano (mitad del arco, ternos pitagóricos
// y tabla de tangentes), no con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./circunferencia3d.js');
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const TS = Array.from({ length: 21 }, (_, i) => i / 20), KS = [1, 2, 3, 4, 5];

test('anfiteatro: el inscrito es la mitad del arco desde toda butaca; el central, igual al arco', () => {
  const mitad = [20, 30, 40, 50, 60];
  for (const k of KS) for (const t of TS) {
    const r = C.escena({ caso: 'teatro', k, t });
    cerca(r.ang, mitad[k - 1]); cerca(r.central, 2 * mitad[k - 1]); cerca(C.dist(r.O, r.P), 10);
  }
});
test('carreta: radio y camino, a 90° en cualquier pendiente; la rueda gira lo que avanza', () => {
  for (const k of KS) for (const t of TS) { const r = C.escena({ caso: 'carreta', k, t }); cerca(r.ang, 90); cerca(r.radio, 40); }
  const r = C.escena({ caso: 'carreta', k: 1, t: 0.25 });   // avanzó 45 cm: 45 ÷ 40 = 1,125 radianes
  cerca(r.giro, -1.125); cerca(r.T[0], 45);
});
test('puente: flechas por ternos (12-12-0, 5-12-13, 9-12-15, 12-16-20, 12-35-37)', () => {
  const flecha = [12, 8, 6, 4, 2];
  for (const k of KS) {
    const r = C.escena({ caso: 'puente', k, t: 0 });
    cerca(r.flecha, flecha[k - 1]); cerca(r.cuerda, 24); cerca(r.radio, [12, 13, 15, 20, 37][k - 1]);
    for (const p of r.arco) cerca(C.dist(p, r.O), r.radio);
  }
});
test('helado: las dos tangentes miden igual en todo el giro y son perpendiculares al radio', () => {
  const vt = [8.2424, 6.4335, 5.1962, 4.2844, 3.5753];   // 3 ÷ tan de 20, 25, 30, 35 y 40°
  for (const k of KS) for (const t of TS) {
    const r = C.escena({ caso: 'helado', k, t });
    cerca(r.vt, vt[k - 1], 1e-3); cerca(r.vt, r.vs); cerca(r.radio, 3); cerca(C.angulo(r.T, r.O, r.V), 90); cerca(r.ang, [40, 50, 60, 70, 80][k - 1]);
  }
});
test('faja: tramo recto por ternos (130; 32-126; 50-120; 66-112; 78-104), a 90° de los radios; la faja cierra', () => {
  const L = [130, 126, 120, 112, 104];
  for (const k of KS) {
    const r = C.escena({ caso: 'faja', k, t: 0.3 });
    cerca(r.tramo, L[k - 1]); cerca(r.a1, 90); cerca(r.a2, 90);
    const tot = C.enFaja(r.r1, 0).tot;
    let suma = 0, a = C.enFaja(r.r1, 0).p;
    for (let i = 1; i <= 4000; i++) { const b = C.enFaja(r.r1, tot * i / 4000).p; const s = C.dist(a, b); assert.ok(s < tot / 4000 + 1e-6); suma += s; a = b; }
    cerca(suma, tot, 0.01);
  }
  cerca(C.enFaja(20, 0).tot, 260 + 40 * Math.PI, 1e-6);   // dos tramos de 130 y una vuelta de radio 20
});
