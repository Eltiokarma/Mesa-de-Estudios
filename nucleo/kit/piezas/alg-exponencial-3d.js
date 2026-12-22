/*
 * Pieza «alg-exponencial-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro lugares donde cada paso multiplica por
 * el mismo número: una hoja que se dobla en un escritorio, granos en un tablero de ajedrez, una pelota que bota en un
 * patio y un café que se enfría con un termómetro cada 10 minutos. No calcula (regla 1): los números vienen de
 * nucleo/exponencial3d.js.
 * datos = lo que da escena(): { caso, n, u, b, y, serie, altura, temperatura }
 * Colores: n, los pasos, en naranja (c-o); y, la cantidad, en turquesa (c-i). Los objetos son de prueba, armados con código.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, nodo ? require('../../exponencial3d.js') : root.Exponencial3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, E) {
  'use strict';
  const f = (x, d = 2) => Kit.formatear(x, d);
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = { mesa: '#c9ad8a', mesaOsc: '#8d7358', papel: '#f7f3e8', linea: '#8b8375', oscura: '#6f5442', clara: '#ead9bd', grano: '#fff3c4', ficha: '#4a4038',
    patio: '#cfc7bb', junta: '#a79e91', pared: '#ddc9b4', pelota: '#e2d24b', costura: '#fbf8ea', loza: '#f6f4ef', cafe: '#4b2d1c', vidrio: '#e8eef0', vapor: '#ffffff' };
  const CELDA = 0.62, ALTO = { pelota: 1.25, cafe: 0.04 };         // metros → escena; °C → escena
  const X = k => -2.45 + k * 0.7;                                   // dónde va cada paso en el patio y en la mesa del café
  const celdaX = k => (k - 3.5) * CELDA;
  const rotN = d => ({ papel: `${d.n} ${d.n === 1 ? 'doblez' : 'dobleces'}`, tablero: `${d.n} ${d.n === 1 ? 'paso' : 'pasos'}`, pelota: `${d.n} ${d.n === 1 ? 'bote' : 'botes'}`, cafe: `${d.n * 10} min` })[d.caso];
  const rotY = d => ({ papel: `${d.y} ${d.y === 1 ? 'capa' : 'capas'}`, tablero: `${d.y} ${d.y === 1 ? 'grano' : 'granos'}`, pelota: `${f(d.y)} m`, cafe: `+${f(d.y)} °C` })[d.caso];
  function alt(d) {
    const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
    return ({ papel: `Una hoja doblada ${pl(d.n, 'vez', 'veces')}: tiene ${pl(d.y, 'capa', 'capas')}. El grosor está ampliado.`,
      tablero: `Un tablero de ajedrez con el doble de granos en cada casilla. Tras ${pl(d.n, 'paso', 'pasos')}, la casilla tiene ${pl(d.y, 'grano', 'granos')}.`,
      pelota: `Una pelota que cae de 2 m. Tras ${pl(d.n, 'bote', 'botes')} sube a ${f(d.y)} m: cada bote llega a ${f(d.b)} de la altura anterior.`,
      cafe: `Una taza de café. A los ${d.n * 10} minutos está a ${f(d.temperatura)} °C, ${f(d.y)} °C sobre el ambiente.` })[d.caso];
  }
  // Respaldo plano: una barra por paso, con la altura que da el motor.
  function dibujar(d) {
    const max = Math.max(...d.serie), t = Kit.esc || (s => String(s).replace(/&/g, '&amp;'));
    const barras = d.serie.map((y, k) => { const h = 130 * y / max; return `<rect x="${28 + k * 34}" y="${(170 - h).toFixed(1)}" width="22" height="${h.toFixed(1)}" fill="${k <= d.n ? 'var(--c-i, #07746e)' : 'none'}" stroke="var(--c-i, #07746e)" stroke-width="1"/><text x="${39 + k * 34}" y="186" font-size="12" text-anchor="middle" fill="var(--c-o, #a95300)">${k}</text>`; }).join('');
    return `<svg viewBox="0 0 320 210" role="img" aria-label="${t(alt(d))}" data-prueba="1"><text x="160" y="22" font-size="15" text-anchor="middle" fill="var(--c-i, #07746e)">${t(rotY(d))}</text>${barras}<text x="160" y="204" font-size="13" text-anchor="middle" fill="var(--c-o, #a95300)">${t(rotN(d))}</text></svg>`;
  }
  const VISTA = { papel: { giro: -32, inclinacion: 24 }, tablero: { giro: -24, inclinacion: 38 }, pelota: { giro: -22, inclinacion: 14 }, cafe: { giro: -22, inclinacion: 18 } };
  const forma = d => `${d.caso}|${d.b}`;
  // Dónde queda el piso de cada lugar, para que lo importante caiga al medio del cuadro.
  const SUELO = { papel: -0.8, tablero: 0.1, pelota: -1.3, cafe: -1.3 }, FONDO = { papel: 0, tablero: -0.7, pelota: 0, cafe: 0 };
  // Lo escondido pasa a otra capa: el marco de vivo3d atenúa un rótulo si algo lo tapa, y miraría también lo invisible.
  const ver = (o, si) => { if (o.visible === si && o.userData.visto) return; o.visible = si; o.userData.visto = true; o.traverse(x => x.layers.set(si ? 0 : 1)); };

  const SPEC = {
    ambiente: 'mesa', plano: dibujar, vista: d => VISTA[d.caso], clave: d => d.caso, distancia: d => (d.caso === 'papel' ? 9.4 : 11),
    forma,
    construir(T, grupo, d, e, h) {
      const mat = (c, o) => h.material(c, o), cy = h.varCss('--c-i', VAR['c-i']), g = new T.Group(); g.position.set(0, SUELO[d.caso], FONDO[d.caso]); grupo.add(g);
      const pon = (geo, c, p, o, en) => { const m = new T.Mesh(geo, mat(c, o)); m.position.set(...p); (en || g).add(m); return m; };
      const lineas = (pts, c, en) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), new T.LineBasicMaterial({ color: new T.Color(c) })); (en || g).add(l); return l; };
      const q = { g };
      // Una pared de una sola cara: vista desde atrás desaparece y no tapa la figura.
      const pared = (c, alto, juntas) => {
        pon(new T.PlaneGeometry(6, alto), c, [0, alto / 2, -1.3]);
        if (!juntas) return;
        const js = [], N = Math.round(alto / 0.3);      // [x, y, ancho, alto]: también de una sola cara
        for (let j = 1; j <= N; j++) { if (j < N) js.push([0, j * 0.3, 6, 0.016]); for (let i = 0; i < 10; i++) { const x = -3 + i * 0.6 + (j % 2) * 0.3; if (x > -3) js.push([x, (j - 0.5) * 0.3, 0.016, 0.3]); } }
        const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat(OBJ.junta), js.length), M = new T.Matrix4();
        js.forEach(([x, y, w, l], i) => m.setMatrixAt(i, M.makeScale(w, l, 1).setPosition(x, y, -1.29))); g.add(m);
      };
      if (d.caso === 'papel') {
        pon(new T.BoxGeometry(5, 0.14, 3.9), OBJ.mesa, [0, -0.07, 0]);
        pon(new T.BoxGeometry(4.8, 0.3, 3.7), OBJ.mesaOsc, [0, -0.29, 0]);
        // Un lápiz junto a la hoja: da la escala.
        const lapiz = pon(new T.CylinderGeometry(0.05, 0.05, 1.7, 6), '#6d7f95', [0.2, 0.05, 1.74]); lapiz.rotation.z = Math.PI / 2;
        const punta = pon(new T.CylinderGeometry(0, 0.05, 0.18, 6), OBJ.clara, [1.14, 0.05, 1.74]); punta.rotation.z = -Math.PI / 2;
        // En cada etapa, la mitad quieta y la mitad que se dobla, con una línea por capa en los costados.
        q.etapas = d.serie.map((_, n) => {
          const p = E.papel(n), ejeX = n % 2 === 0, w = ejeX ? p.x / 2 : p.x, l = ejeX ? p.z : p.z / 2, et = new T.Group(), bisagra = new T.Group();
          const media = (en, x, y, z) => {
            pon(new T.BoxGeometry(w, p.alto, l), OBJ.papel, [x, y, z], {}, en);
            const pts = [], a = w / 2 + 0.002, b = l / 2 + 0.002;
            for (let c = 0; c <= p.capas; c++) { const yy = y - p.alto / 2 + c * p.alto / p.capas, E4 = [[-a, -b], [a, -b], [a, b], [-a, b]]; E4.forEach((s, i) => { const r = E4[(i + 1) % 4]; pts.push([x + s[0], yy, z + s[1]], [x + r[0], yy, z + r[1]]); }); }
            lineas(pts, OBJ.linea, en);
          };
          media(et, ejeX ? -w / 2 : 0, p.alto / 2, ejeX ? 0 : -l / 2);
          bisagra.position.y = p.alto; media(bisagra, ejeX ? w / 2 : 0, -p.alto / 2, ejeX ? 0 : l / 2);
          et.add(bisagra); g.add(et); return { et, bisagra, ejeX, corre: (ejeX ? w : l) / 2, alto: p.alto };
        });
      }
      if (d.caso === 'tablero') {
        const L = CELDA * 8;
        pon(new T.BoxGeometry(L + 0.4, 0.2, L + 0.4), OBJ.ficha, [0, -0.13, 0]); pon(new T.BoxGeometry(L, 0.04, L), OBJ.oscura, [0, -0.02, 0]);
        const M = new T.Matrix4(), claras = new T.InstancedMesh(new T.BoxGeometry(CELDA, 0.04, CELDA), mat(OBJ.clara), 32); let i = 0;
        for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) if ((a + b) % 2) claras.setMatrixAt(i++, M.makeTranslation(celdaX(a), -0.015, celdaX(b)));
        g.add(claras);
        q.montones = d.serie.map((cuantos, k) => {
          const m = new T.InstancedMesh(new T.SphereGeometry(0.036, 6, 4), mat(OBJ.grano), cuantos);
          E.monton(cuantos, 0.06).forEach((p, j) => m.setMatrixAt(j, M.makeTranslation(celdaX(k) + p[0], 0.012 + p[1], celdaX(7) + p[2])));
          g.add(m); return m;
        });
        // Marco turquesa en la casilla de este paso, y unas fichas al fondo.
        q.marco = new T.Group(); for (const s of [-1, 1]) { pon(new T.BoxGeometry(CELDA, 0.03, 0.04), cy, [0, 0.02, s * CELDA / 2], {}, q.marco); pon(new T.BoxGeometry(0.04, 0.03, CELDA), cy, [s * CELDA / 2, 0.02, 0], {}, q.marco); } g.add(q.marco);
        const peon = [[0, 0], [0.2, 0], [0.2, 0.07], [0.1, 0.14], [0.07, 0.34], [0.13, 0.38], [0.07, 0.42], [0.13, 0.52], [0.09, 0.63], [0, 0.67]], rey = [[0, 0], [0.24, 0], [0.24, 0.08], [0.12, 0.18], [0.09, 0.62], [0.18, 0.68], [0.1, 0.72], [0.17, 0.95], [0, 1]];
        const torno = p => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 16);
        for (const [a, b, c] of [[0, 1, OBJ.ficha], [2, 1, OBJ.ficha], [5, 1, OBJ.ficha], [6, 3, OBJ.loza]]) pon(torno(peon), c, [celdaX(a), 0, celdaX(b)]);
        pon(torno(rey), OBJ.ficha, [celdaX(4), 0, celdaX(0)]); pon(new T.BoxGeometry(0.05, 0.2, 0.05), OBJ.ficha, [celdaX(4), 1.07, celdaX(0)]); pon(new T.BoxGeometry(0.15, 0.05, 0.05), OBJ.ficha, [celdaX(4), 1.09, celdaX(0)]);
      }
      if (d.caso === 'pelota') {
        pon(new T.BoxGeometry(6, 0.12, 2.7), OBJ.patio, [0, -0.06, 0.05]); pared(OBJ.pared, 3, true);
        const p = []; for (let x = -2; x <= 2; x++) p.push([x, 0.004, -1.3], [x, 0.004, 1.4]); lineas(p, OBJ.junta);
        q.postes = d.serie.map((y, k) => { const H = y * ALTO.pelota; return pon(new T.BoxGeometry(0.16, H, 0.08), cy, [X(k), H / 2, -0.45]); });
        q.arcos = d.serie.slice(1).map((_, k) => { const pts = []; for (let i = 0; i < 24; i++) { const a = k + i / 24, b = a + 0.6 / 24; pts.push([X(a), 0.17 + E.pelota(d.b, a) * ALTO.pelota, 0.35], [X(b), 0.17 + E.pelota(d.b, b) * ALTO.pelota, 0.35]); } return lineas(pts, h.oscuro() ? OBJ.costura : OBJ.ficha); });
        q.pelota = new T.Group(); pon(new T.SphereGeometry(0.17, h.SEG, 16), OBJ.pelota, [0, 0, 0], {}, q.pelota);
        const c = pon(new T.TorusGeometry(0.168, 0.012, 6, 28), OBJ.costura, [0, 0, 0], {}, q.pelota); c.rotation.y = 0.7; g.add(q.pelota);
      }
      if (d.caso === 'cafe') {
        pon(new T.BoxGeometry(6, 0.16, 2.9), OBJ.mesa, [0, -0.08, 0.15]); pared(OBJ.pared, 3.1, false);
        q.postes = d.serie.map((y, k) => { const H = y * ALTO.cafe; pon(new T.CylinderGeometry(0.1, 0.1, 2.6, 14), OBJ.vidrio, [X(k), 1.38, -0.7], { transparent: true, opacity: 0.35, depthWrite: false }); return pon(new T.CylinderGeometry(0.075, 0.075, H, 14), cy, [X(k), 0.08 + H / 2, -0.7]); });
        const perfil = [[0, 0.06], [0.32, 0.06], [0.42, 0.16], [0.55, 0.62], [0.51, 0.62], [0.38, 0.2], [0, 0.14]].map(([x, y]) => new T.Vector2(x, y));
        pon(new T.LatheGeometry(perfil, 28), OBJ.loza, [0, 0, 0.75], { side: T.DoubleSide });
        pon(new T.CylinderGeometry(0.8, 0.55, 0.07, 28), OBJ.loza, [0, 0.035, 0.75]); pon(new T.CylinderGeometry(0.5, 0.5, 0.02, 28), OBJ.cafe, [0, 0.53, 0.75]);
        pon(new T.TorusGeometry(0.17, 0.045, 8, 20), OBJ.loza, [0.62, 0.38, 0.75]);
        q.vapor = Array.from({ length: 6 }, () => pon(new T.SphereGeometry(0.13, 10, 8), OBJ.vapor, [0, 0.8, 0.75], { transparent: true, opacity: 0.4, depthWrite: false }));
      }
      q.elY = h.etiqueta(new T.Vector3(), rotY(d), { color: 'c-i' }); q.elN = h.etiqueta(new T.Vector3(), rotN(d), { color: 'c-o' });
      grupo.userData.vivos = q;
      // Al pasar por detrás, el rótulo de los pasos salta al lado de la cámara: así nunca queda encima del otro.
      const vigia = g.children.find(o => o.isMesh);
      vigia.onBeforeRender = (r, esc, cam) => {
        const atras = grupo.worldToLocal(cam.position.clone()).z < 0;
        if (atras !== !!q.atras) { q.atras = atras; if (q.ponN) q.ponN(); }
      };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const n = d.n, s = d.u - n; let pY = [0, 0.5, 0], pN = [0, 0.1, 1.9];
      if (q.etapas) {
        const a = Math.max(0, (s - 0.35) / 0.65), sua = a * a * (3 - 2 * a);           // descansa plana y después se dobla
        q.etapas.forEach((x, k) => { ver(x.et, k === n); });
        const x = q.etapas[n], ang = sua * Math.PI;
        x.bisagra.rotation.set(x.ejeX ? 0 : -ang, 0, x.ejeX ? ang : 0); x.et.position.set(x.ejeX ? sua * x.corre : 0, 0, x.ejeX ? 0 : sua * x.corre);
        pY = [0, x.alto + 0.45 + 0.3 * Math.sin(ang) , 0]; pN = [-1.2, 0.05, 2.05];
      }
      if (q.montones) { q.montones.forEach((m, k) => { ver(m, k <= n); }); q.marco.position.set(celdaX(n), 0, celdaX(7)); const x = Math.max(-1.7, Math.min(1.7, celdaX(n))); pY = [x, 0.85, celdaX(7)]; pN = [x, -0.1, celdaX(7) + 0.95]; }
      if (q.postes) {
        q.postes.forEach((m, k) => { ver(m, k <= n); });
        const x = Math.max(-2, Math.min(2, X(n))), H = d.y * ALTO[d.caso]; pY = [x, H + (d.caso === 'cafe' ? 0.4 : 0.7), d.caso === 'cafe' ? -0.55 : -0.45]; pN = [x, 0, 1.75];
      }
      if (q.pelota) { q.arcos.forEach((m, k) => { ver(m, k < n); }); q.pelota.position.set(X(d.u), 0.17 + d.altura * ALTO.pelota, 0.35); q.pelota.rotation.z = -d.u * 2; }
      // El vapor sube y se deshace; hay menos mientras menos caliente está respecto del ambiente.
      if (q.vapor) q.vapor.forEach((m, i) => { const fase = (d.u * 1.5 + i / 6) % 1, fza = d.y / 60; m.position.set(Math.sin(fase * 5 + i) * 0.13, 0.7 + fase * 1.1, 0.75); m.scale.setScalar(0.5 + fase); m.material.opacity = 0.55 * (1 - fase) * fza; });
      const donde = p => new T.Vector3(p[0], p[1] + SUELO[d.caso], p[2] + FONDO[d.caso]);
      h.moverEtiqueta(q.elY, donde(pY), rotY(d)); 
      q.ponN = () => h.moverEtiqueta(q.elN, donde(q.atras ? [pN[0], Math.max(0.15, pN[1]), 2 * pY[2] - pN[2]] : pN), rotN(d));
      q.ponN();
      return true;
    },
  };
  return { id: 'alg-exponencial-3d', dibujar, alt, forma, rotN, rotY, OBJ, montar: (el, op) => Kit.vivo3d.montar(el, SPEC, op) };
});
