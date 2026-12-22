/*
 * Motor de «Choques que reaccionan» (Mesa 5, 17 dic 2026): la teoría de colisiones en cámara lenta, para la mesa 3D de
 * quimica.cinetica-quimica (pieza nucleo/kit/piezas/quim-choques-3d.js). Aquí vive todo el cálculo (regla 1); la pieza
 * solo dibuja lo que devuelve escena(). Sin DOM: corre igual en el navegador (self.Choques3d) y en Node.
 *
 * El modelo (A + B → C, una sola etapa):
 *   - Rapidez de reacción v = Z · p · f, en choques eficaces por segundo de la escena:
 *       Z  choques A–B por segundo. En el gas, Z = Z0 · (nA/8) · (nB/8) · √(T/298 K): crece con cuántas partículas hay
 *          (la concentración) y con lo rápido que se mueven (√T). Con un sólido, solo chocan las partículas de B que
 *          tocan su superficie: Z = ZS0 · (nB/8) · (área/área entera) · √(T/298 K).
 *       f  fracción de choques con energía suficiente, f = e^(−Eₐ/RT) (la misma de plantillas/cinetica/motor.js).
 *       p  fracción con buena orientación: B tiene que llegar por la punta reactiva de A (un cono de 70,5° de medio
 *          ángulo, p = (1 − cos 70,5°)/2 = 1/3). Con el sólido no se pide orientación (p = 1).
 *   - Eₐ = 6 kJ/mol; con catalizador, 3 kJ/mol (abre otro camino con la mitad de barrera). Es una barrera baja a propósito:
 *     con una de 50 kJ/mol, a 25 °C reaccionaría un choque de cada 600 millones y en la caja no se vería ninguno.
 *   - Cortar un cubo en k³ trozos iguales multiplica su superficie por k: 1, 8 y 27 trozos → ×1, ×2 y ×3.
 *   - Los choques que se ven salen de una serie con semilla fija (siempre la misma): el tiempo entre choques es
 *     exponencial con la Z del momento (baja cuando se gastan reactivos), la energía de cada choque es exponencial con
 *     media RT (así P(E ≥ Eₐ) = e^(−Eₐ/RT)) y la dirección de llegada es uniforme en la esfera. Un choque es eficaz si
 *     trae E ≥ Eₐ y llega dentro del cono. Con los mismos números al azar para las dos cajas, calentar o concentrar
 *     nunca quita un choque eficaz que la otra caja tenía en el mismo orden.
 *   - La barrera (perfil de energía): cada 0,4 s sale una partícula hacia la cima con una energía de la misma serie;
 *     sube hasta donde le alcanza y vuelve, o pasa si E ≥ Eₐ. La fracción que pasa es e^(−Eₐ/RT).
 *
 * Posiciones (para dibujar): caja de −1 a 1 en los tres ejes; cada partícula va en línea recta y rebota en las paredes
 * (onda triangular, sin estado: la posición es una función de t). En cada choque, B se acerca a A por la dirección del
 * choque durante W segundos, lo toca y se aleja (o se une, si es eficaz). Las cuentas no dependen de esas posiciones.
 *
 * API:
 *   EA, EA_CAT, P, Z0, ZS0, DUR, W, R
 *   ea(cat) · fraccion(ea, T°C) · area(trozos) · rapidez(p) → { Z, f, p, v, ea }
 *   referencia(caso, val) → los parámetros de la caja de la izquierda (lo mismo, con el factor del caso en su base)
 *   simular(p) → { eventos: [{ t, a, b, E, cos, eficaz, tipo, … }], … } (con caché)
 *   caja(p, t) → { moleculas, destellos, ultimo, cuenta, formados, quedan, bloques? }
 *   barrera(p, t) → { bolas, altura(x), alto, rt, lanzadas, pasan, frac }
 *   escena(val) → todo lo que dibuja la pieza y dice la lectura
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Choques3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = 8.314, K0 = 273, T0 = 25;
  const EA = 6, EA_CAT = 3, P = 1 / 3, COS = 1 / 3;     // cono de la punta reactiva: cos θ ≥ 1/3 → p = (1 − 1/3)/2 = 1/3
  const Z0 = 8, ZS0 = 4, DUR = 12, W = 0.3, LANZA = 0.4, VIAJE = 2.4;
  const N0 = 8;
  const CASOS = ['temperatura', 'concentracion', 'superficie', 'catalizador', 'barrera'];

  const ea = cat => (cat === 'si' ? EA_CAT : EA);
  const kelvin = T => T + K0;
  const fraccion = (e, T) => Math.exp(-e * 1000 / (R * kelvin(T)));
  const area = trozos => Math.round(Math.cbrt(trozos));          // 1, 8, 27 → 1, 2, 3
  const modo = p => (p.caso === 'superficie' ? 'solido' : p.caso === 'barrera' ? 'barrera' : 'gas');

  // Z con nA y nB del momento (por defecto, las del inicio).
  function frecuencia(p, nA, nB) {
    const raiz = Math.sqrt(kelvin(p.T) / kelvin(T0));
    if (modo(p) === 'solido') return ZS0 * ((nB === undefined ? p.n : nB) / N0) * area(p.trozos) * raiz;
    return Z0 * ((nA === undefined ? p.n : nA) / N0) * ((nB === undefined ? p.n : nB) / N0) * raiz;
  }
  function rapidez(p) {
    const e = ea(p.cat), f = fraccion(e, p.T), pp = modo(p) === 'solido' ? 1 : P, Z = frecuencia(p);
    return { Z, f, p: pp, v: Z * pp * f, ea: e };
  }
  // La caja de la izquierda: la misma, con el factor del caso en su valor de base.
  function referencia(caso, val) {
    const b = { caso, T: val.T, n: val.n, trozos: val.trozos, cat: val.cat };
    if (caso === 'temperatura') b.T = T0;
    else if (caso === 'concentracion') b.n = 4;
    else if (caso === 'superficie') b.trozos = 1;
    else if (caso === 'catalizador') b.cat = 'no';
    return b;
  }

  // ---------- Azar con semilla ----------
  function azar(sem) { let s = (sem >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  const ab = u => Math.max(1e-12, u);

  // ---------- Partículas: posición sin estado ----------
  const M = 1 - 0.18;                                           // la caja menos el radio de una partícula
  const refl = x => { const y = (((x + M) % (4 * M)) + 4 * M) % (4 * M); return y < 2 * M ? y - M : 3 * M - y; };
  const unit = v => { const n = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const lerp = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
  const suave = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const esfera = rnd => { const z = 1 - 2 * rnd(), a = 2 * Math.PI * rnd(), s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z]; };
  function particula(rnd, T, sobre) {
    const rap = 0.5 * Math.sqrt(kelvin(T) / kelvin(T0)) * (0.65 + 0.7 * rnd());   // lados de caja por segundo, en cámara lenta
    const p0 = sobre || [(rnd() * 2 - 1) * M, (rnd() * 2 - 1) * M, (rnd() * 2 - 1) * M];
    const e1 = esfera(rnd), e2 = unit(cruz(e1, esfera(rnd)));
    return { p0, v: esfera(rnd).map(c => c * rap), e1, e2, w: 1.2 + 1.6 * rnd(), fase: 2 * Math.PI * rnd(), t0: 0 };
  }
  const posLibre = (q, t) => { const dt = t - q.t0; return [refl(q.p0[0] + q.v[0] * dt), refl(q.p0[1] + q.v[1] * dt), refl(q.p0[2] + q.v[2] * dt)]; };
  const eje = (q, t) => { const a = q.w * t + q.fase; return suma(q.e1.map(c => c * Math.cos(a)), q.e2, Math.sin(a)); };

  // ---------- Bloques del sólido (k³ trozos de un cubo de lado 0,9, sobre el piso de la caja) ----------
  const LADO = 0.9;
  function bloques(trozos) {
    const k = area(trozos), s = LADO / k, hueco = k > 1 ? 0.16 : 0, total = k * s + (k - 1) * hueco, out = [];
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let m = 0; m < k; m++)
      out.push({ c: [-total / 2 + s / 2 + i * (s + hueco), -1 + s / 2 + j * (s + 0.02), -total / 2 + s / 2 + m * (s + hueco)], lado: s });
    return out;
  }

  // ---------- La serie de choques ----------
  const cache = new Map();
  function clave(p) { return [modo(p), p.T, p.n, p.trozos, p.cat].join('|'); }
  function simular(p) {
    const k = clave(p);
    if (cache.has(k)) return cache.get(k);
    const m = modo(p), rnd = azar(20261217), rp = azar(777), e = ea(p.cat), RT = R * kelvin(p.T) / 1000;
    const nA0 = m === 'solido' ? 0 : p.n, nB0 = p.n;
    const A = Array.from({ length: nA0 }, () => particula(rp, p.T)), B = Array.from({ length: nB0 }, () => particula(rp, p.T));
    const vivoA = A.map(() => Infinity), vivoB = B.map(() => Infinity), ocupadoA = A.map(() => -9), ocupadoB = B.map(() => -9);
    const blq = m === 'solido' ? bloques(p.trozos) : [];
    const eventos = [], productos = [];
    let t = 0, nA = nA0, nB = nB0, acc = 0.5, acc2 = 0.5;
    const f = fraccion(e, p.T), pp = m === 'solido' ? 1 : P, qE = (1 - f) / (1 - pp * f);
    while (true) {
      const u1 = rnd(), u2 = rnd(), u3 = rnd(), u4 = rnd(), u5 = rnd(), u6 = rnd();
      const Z = m === 'solido' ? frecuencia(p, 0, nB) : frecuencia(p, nA, nB);
      if (!(Z > 0)) break;
      t += -Math.log(ab(u1)) / Z;
      if (t > DUR) break;
      // Cuáles reaccionan: muestreo sistemático (un acumulador suma p·f en cada choque y reacciona el que cruza un entero).
      // Así, en la caja, la cuenta de choques eficaces sigue a Z·p·f y no salta por azar; entre los que no reaccionan,
      // a una parte (1 − f)/(1 − p·f) le faltó energía y al resto, orientación. La energía y la dirección de cada choque
      // se sortean dentro de lo que le tocó.
      acc += pp * f; const eficaz = acc >= 1; if (eficaz) acc -= 1;
      let energia = true;
      if (!eficaz) { acc2 += qE; energia = !(acc2 >= 1); if (!energia) acc2 -= 1; }
      const E = energia ? e - RT * Math.log(ab(u2)) : -RT * Math.log(1 - u2 * (1 - Math.exp(-e / RT)));
      const cos = m === 'solido' ? 1 : eficaz ? COS + (1 - COS) * u3 : energia ? -1 + (COS + 1) * u3 * 0.999 : 1 - 2 * u3;
      const psi = 2 * Math.PI * u4;
      const elegir = (vivo, ocup, u) => {
        const libres = vivo.map((x, i) => i).filter(i => vivo[i] > t && t - ocup[i] > 2 * W);
        const todos = vivo.map((x, i) => i).filter(i => vivo[i] > t);
        const l = libres.length ? libres : todos;
        return l.length ? l[Math.floor(u * l.length) % l.length] : -1;
      };
      const b = elegir(vivoB, ocupadoB, u6);
      if (b < 0) break;
      const ev = { t, E, cos, psi, eficaz, tipo: eficaz ? 'eficaz' : !energia ? 'energia' : 'orientacion', b };
      if (m === 'solido') {
        // Un lugar de la superficie expuesta: un trozo y una de sus caras libres (no la de abajo), con un punto al azar.
        const q = blq[Math.floor(u5 * blq.length) % blq.length], cara = Math.floor(((u5 * blq.length) % 1) * 5);
        const n = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]][cara];
        const o1 = (u3 - 0.5) * 0.7 * q.lado, o2 = (u4 - 0.5) * 0.7 * q.lado;
        const tang = cara < 2 ? [0, o1, o2] : cara === 2 ? [o1, 0, o2] : [o1, o2, 0];
        ev.punto = suma(suma(q.c, n, q.lado / 2), tang); ev.normal = n;
      } else {
        const a = elegir(vivoA, ocupadoA, u5);
        if (a < 0) break;
        ev.a = a; ocupadoA[a] = t;
        const ax = eje(A[a], t), per = unit(cruz(ax, Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), per2 = cruz(ax, per);
        const s = Math.sqrt(Math.max(0, 1 - cos * cos));
        ev.dir = suma(suma(ax.map(c => c * cos), per, s * Math.cos(psi)), per2, s * Math.sin(psi));
      }
      ocupadoB[b] = t;
      if (eficaz) {
        vivoB[b] = t; nB--;
        if (m === 'solido') productos.push({ t, p0: ev.punto, burbuja: true, fase: u4 * 6.28 });
        else {
          vivoA[ev.a] = t; nA--;
          const c = particula(rp, p.T, null);
          c.t0 = t; c.p0 = suma(posLibre(A[ev.a], t), ev.dir, 0.2);
          productos.push(Object.assign(c, { t }));
        }
      }
      eventos.push(ev);
    }
    const S = { m, A, B, vivoA, vivoB, eventos, productos, bloques: blq, ea: e, nA0, nB0 };
    if (cache.size > 200) cache.clear();
    cache.set(k, S);
    return S;
  }

  const SEP = 0.39;                                             // distancia de centro a centro en el contacto (A punta + B)
  // Posición de A en t (su centro) y la de B, con el acercamiento de sus choques.
  function posA(S, i, t) { return posLibre(S.A[i], t); }
  function posB(S, i, t) {
    let p = posLibre(S.B[i], t);
    for (const ev of S.eventos) {
      if (ev.b !== i || Math.abs(ev.t - t) > W) continue;
      const toque = S.m === 'solido' ? suma(ev.punto, ev.normal, 0.14) : suma(posA(S, ev.a, Math.min(t, ev.t)), ev.dir, SEP);
      const dirN = S.m === 'solido' ? ev.normal : ev.dir;
      const lejos = suma(toque, dirN, 1.6 * Math.abs(ev.t - t));
      const w = suave(1 - Math.abs(ev.t - t) / W);
      p = lerp(p, lejos, w);
    }
    return p.map(c => Math.max(-M, Math.min(M, c)));
  }

  // ---------- Lo que se ve en una caja en el instante t ----------
  function caja(p, t) {
    const S = simular(p), mol = [], dest = [];
    const cuenta = { choques: 0, eficaces: 0, energia: 0, orientacion: 0 };
    let ultimo = null;
    for (const ev of S.eventos) {
      if (ev.t > t) break;
      cuenta.choques++; cuenta[ev.tipo === 'eficaz' ? 'eficaces' : ev.tipo]++;
      const edad = t - ev.t;
      const lugar = S.m === 'solido' ? suma(ev.punto, ev.normal, 0.06) : suma(posA(S, ev.a, ev.t), ev.dir, SEP * 0.55);
      if (edad < (ev.eficaz ? 0.7 : 0.3)) dest.push({ pos: lugar, edad, eficaz: ev.eficaz, fuerza: ev.eficaz ? 1 - edad / 0.7 : 1 - edad / 0.3 });
      if (edad < 0.9) ultimo = { tipo: ev.tipo, pos: lugar, edad };
    }
    S.A.forEach((q, i) => { if (S.vivoA[i] > t) mol.push({ tipo: 'A', id: `A${i}`, pos: posA(S, i, t), eje: eje(q, t) }); });
    S.B.forEach((q, i) => { if (S.vivoB[i] > t) mol.push({ tipo: 'B', id: `B${i}`, pos: posB(S, i, t) }); });
    S.productos.forEach((c, i) => {
      if (c.t > t) return;
      if (c.burbuja) {
        const dt = t - c.t, y = c.p0[1] + 0.45 * dt;
        if (y < 1.1) mol.push({ tipo: 'G', id: `G${i}`, pos: [c.p0[0] + 0.05 * Math.sin(3 * dt + c.fase), y, c.p0[2] + 0.05 * Math.cos(3 * dt + c.fase)], nace: Math.min(1, dt / 0.25) });
      } else mol.push({ tipo: 'C', id: `C${i}`, pos: posLibre(c, t), eje: eje(c, t), nace: Math.min(1, (t - c.t) / 0.25) });
    });
    return { moleculas: mol, destellos: dest, ultimo, cuenta, formados: cuenta.eficaces,
      quedan: { A: S.vivoA.filter(x => x > t).length, B: S.vivoB.filter(x => x > t).length }, bloques: S.bloques, modo: S.m };
  }

  // ---------- La barrera: el perfil de energía con partículas que suben ----------
  const XR = -2.1, XP = 2.1, DH = -3;                             // reactivos a la izquierda, productos (más abajo) a la derecha
  // Energía (kJ/mol) a lo largo del avance x: los reactivos en 0, la cima Eₐ en x = 0 y los productos en ΔH.
  const campana = x => Math.exp(-((x / 0.62) ** 2));
  const alturaCon = e => x => e * campana(x) + DH * suave((x + 0.2) / 1.6) * (1 - campana(x));
  function barrera(p, t) {
    const e = ea(p.cat), RT = R * kelvin(p.T) / 1000, h = alturaCon(e), rnd = azar(20261217);
    const bolas = [];
    let lanzadas = 0, pasan = 0, ultimo = null, acc = 0.5;
    const fr = fraccion(e, p.T);
    for (let k = 0; ; k++) {
      const tk = k * LANZA; if (tk > DUR) break;
      // Las que pasan, por muestreo sistemático (como en simular): la cuenta sigue a e^(−Eₐ/RT) sin saltos de azar.
      acc += fr; const pasa = acc >= 1; if (pasa) acc -= 1;
      const u = rnd(), E = pasa ? e - RT * Math.log(ab(u)) : -RT * Math.log(1 - u * (1 - Math.exp(-e / RT))), z = (rnd() - 0.5) * 0.9;
      if (tk > t) break;
      lanzadas++;
      if (pasa) pasan++;
      const s = (t - tk) / VIAJE; if (s > 1) continue;
      // Hasta dónde llega: el x (≤ 0) donde el perfil alcanza su energía; si pasa, sigue hasta los productos.
      let xTope = 0;
      if (!pasa) { let a = XR, b = 0; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (h(m) < E) a = m; else b = m; } xTope = a; }
      let x;
      if (pasa) x = XR + (XP - XR) * s;
      else { const ida = s < 0.5 ? s / 0.5 : (1 - s) / 0.5; x = XR + (xTope - XR) * Math.sin(ida * Math.PI / 2); }
      bolas.push({ x, z, e: h(x), E, pasa, cima: pasa && Math.abs(x) < 0.25, s });
      if (pasa && Math.abs(x) < 0.4) ultimo = { tipo: 'pasa', x, z, edad: 0 };
    }
    return { bolas, altura: h, alto: e, rt: RT, dh: DH, xr: XR, xp: XP, lanzadas, pasan, frac: fraccion(e, p.T), ultimo };
  }

  // ---------- Todo lo de la escena ----------
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'temperatura', t = Math.max(0, Math.min(DUR, val.t || 0));
    const der = { caso, T: val.T, n: val.n, trozos: val.trozos, cat: val.cat };
    if (caso === 'barrera') {
      const B = barrera(der, t);
      return { caso, t, barrera: B, v: rapidez(der) };
    }
    const izq = referencia(caso, val);
    return { caso, t, cajas: [Object.assign({ p: izq, v: rapidez(izq) }, caja(izq, t)), Object.assign({ p: der, v: rapidez(der) }, caja(der, t))] };
  }

  return { R, K0, T0, EA, EA_CAT, P, COS, Z0, ZS0, DUR, W, N0, LANZA, VIAJE, CASOS, DH,
    ea, fraccion, area, modo, frecuencia, rapidez, referencia, simular, caja, barrera, bloques, escena, refl, alturaCon };
});
