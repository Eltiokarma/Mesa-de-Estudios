/*
 * Pieza «fis-ondas-3d» (Mesa 4, 17 dic 2026; docs/3d.md): cinco ondas mecánicas de verdad, armadas con código, que se
 * mueven solas y se giran con el dedo. La usa la mesa «Cinco ondas» de fisica.ondas-mecanicas.
 *   soga      una soga de algodón agitada por un mango de madera: onda transversal que avanza (P solo sube y baja)
 *   resorte   un resorte de acero largo (como un slinky) empujado por una paleta contra una pared: onda longitudinal,
 *             las espiras se juntan (compresión) y se separan; así viaja el sonido en el aire
 *   estanque  agua azul con un borde de piedras y una boya que sube y baja en el centro: ondas circulares; un corcho P
 *             flota en su lugar
 *   fija      una cuerda de acero sobre una tabla de madera con dos puentes (una guitarra gigante y lenta): onda
 *             estacionaria con sus nodos quietos; solo caben medias ondas
 *   dos       una soga delgada atada con un nudo a una gruesa: la misma f a los dos lados, pero v y λ cambian
 *
 * Afirmación de la figura: cada altura, cada espira, las crestas, los nodos y las marcas de λ los calcula
 * plantillas/ondas/motor.js (mesa3d, con sus casos y pruebas; regla 1). La pieza solo pasa metros a la escena: x por
 * `escala` y la altura, además, por `alto` (alturas aumentadas, para que una onda de centímetros se vea en metros; la
 * consigna y el alt lo dicen). Girar no cambia la onda.
 *
 * datos = {
 *   caso: 'soga' | 'resorte' | 'estanque' | 'fija' | 'dos',
 *   escala, alto,                 // unidades de escena por metro; aumento de las alturas (1 en el resorte)
 *   largo | radio,                // tamaño del medio (m)
 *   perfil: [[x, y]],             // m (en el estanque, [[r, y]]); espiras: [[x0, x]] en el resorte
 *   compresiones: [x],            // resorte: centros de las compresiones (m)
 *   envolvente: [[x, a]], nodos: [x],      // cuerda fija
 *   union,                        // soga que cambia: dónde está el nudo (m)
 *   fuente,                       // la mano, la paleta o la boya: cuánto se corrió (m)
 *   A,                            // la amplitud de la fuente (m): aclara el agua en las crestas
 *   P: { x, y } | { x0, x },      // el punto marcado (turquesa, como y)
 *   marcas: [{ de, a, alto, texto }],      // las de λ (violeta): de y a en m; alto, la amplitud local (m)
 *   rot: { f, v, v2, A, P, n }    // textos de los rótulos (ya con sus números)
 *   vista, alt
 * }
 *
 * Colores (regla 4, los de la unidad): y y el punto P en turquesa (c-i); v naranja (c-o); λ violeta (c-f); f rojo (c-h),
 * en el anillo de la fuente y su rótulo. Los objetos llevan su color de objeto real, lejos de los de variable: soga de
 * algodón crudo, madera, acero, agua azul, piedra gris; nodos y envolvente en tinta.
 *
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso y de cuántos nodos hay; mover cambia las matrices de las
 * mallas instanciadas (tramos de soga, espiras), las alturas del agua, la fuente, P, las marcas y los rótulos.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa'. Tocar la fuente o P los hace latir y dice qué hacen.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Colores de objeto (no son variables): comprobados lejos de los cinco de arriba (prueba de la pieza).
  const OBJ = { soga: '#d9c7a3', sogaGruesa: '#8c6a45', madera: '#a8743f', maderaClara: '#d8bd92', acero: '#a9b2bc', aceroOscuro: '#5a6470', aceroClaro: '#d5dbe2',
    agua: '#3f7fc4', aguaClara: '#9cc7ee', aguaHonda: '#2c3f8c', fondoAgua: '#c9b48a', piedra: '#8f8a84', muro: '#cfc6b8', tinta: '#2d2340' };
  // Las cosas largas (sogas, resorte, cuerda) van en diagonal hacia el fondo: caben en el cuadro y se ven en 3D.
  const VISTAS = { soga: { giro: 34, inclinacion: 20 }, resorte: { giro: 32, inclinacion: 18 }, estanque: { giro: -10, inclinacion: 40 },
    fija: { giro: 28, inclinacion: 20 }, dos: { giro: 34, inclinacion: 20 } };
  const DIST = { soga: 7.6, resorte: 7.2, estanque: 8.6, fija: 7, dos: 7.6 };
  const vistaDe = d => d.vista || VISTAS[d.caso] || VISTAS.soga;
  const lista = x => (Array.isArray(x) ? x : []);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Geometría común (metros → escena), la misma para el 3D y el respaldo plano ----------
  const E = d => d.escala || 1, H = d => (d.escala || 1) * (d.alto || 1);
  // El centro de la escena va un poco antes de la mitad: el extremo cercano (la fuente) se ve más grande y no se corta.
  const medio = d => (d.caso === 'estanque' ? 0 : (d.largo || 0) * 0.44);
  const X = (d, x) => (x - medio(d)) * E(d);
  const Y = (d, y) => y * H(d);
  const ALTO_MAX = 0.1;                      // la mesa llega a A = 10 cm: lo fijo (flechas, pisos) va por encima o debajo
  const techo = d => Y(d, ALTO_MAX) + 0.42;
  const piso = d => -Y(d, ALTO_MAX) - 0.45;
  // Puntos de la soga o la cuerda, en la escena.
  const puntosCuerda = d => lista(d.perfil).map(p => [X(d, p[0]), Y(d, p[1]), 0]);
  // Marca de λ: barra horizontal a la altura de la cresta, un poco arriba.
  const marcaEn = (d, m) => {
    const y = d.caso === 'resorte' ? 0.55 : Y(d, m.alto || 0) + 0.2;
    // En el estanque, la marca va por un radio hacia adelante a la izquierda (P va a la derecha y la flecha de v adelante).
    if (d.caso === 'estanque') { const c = -0.71 * E(d), s = 0.71 * E(d); return { de: [m.de * c, y, m.de * s], a: [m.a * c, y, m.a * s] }; }
    return { de: [X(d, m.de), y, 0], a: [X(d, m.a), y, 0] };
  };
  // Dónde va cada cosa fija de la escena (rótulos de f, v, A y la flecha de v). La flecha de v va debajo de la onda, por
  // delante; λ, arriba: así no se tapan.
  const BAJO = -0.46;
  const BAJAR = { soga: -0.32, dos: -0.32, resorte: -0.28, fija: -0.12, estanque: 0 };
  function lugares(d) {
    const L = d.caso === 'estanque' ? d.radio || 2 : d.largo || 6, t = techo(d);
    const fl = d.caso === 'estanque'
      ? [{ de: [0.95 * E(d) * 0.71, t - 0.15, 0.95 * E(d) * 0.71], a: [1.6 * E(d) * 0.71, t - 0.15, 1.6 * E(d) * 0.71], texto: d.rot && d.rot.v }]
      : d.caso === 'dos'
        ? [{ de: [X(d, 1.1), BAJO, 0.35], a: [X(d, 2.3), BAJO, 0.35], texto: d.rot && d.rot.v }, { de: [X(d, 3.9), BAJO, 0.35], a: [X(d, 5.1), BAJO, 0.35], texto: d.rot && d.rot.v2 }]
        : d.caso === 'fija' ? []
          : [{ de: [X(d, L * 0.55), BAJO, 0.45], a: [X(d, L * 0.55) + 1, BAJO, 0.45], texto: d.rot && d.rot.v }];
    return { flechas: fl };
  }

  function alt(d) { return d.alt || 'Onda mecánica en 3D: se gira con el dedo.'; }

  // ---------- Respaldo plano (SVG) ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, Hh = 240, K = 52;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * K, Hh / 2 - q[1] * K]; };
    const lineas = [], rotulos = [], puntos = [];
    if (d.caso === 'resorte') {
      for (const [, x] of lista(d.espiras)) {
        const c = 0.25, xs = X(d, x);
        lineas.push({ puntos: Array.from({ length: 13 }, (_, k) => p2([xs, c * Math.cos(k * Math.PI / 6), c * Math.sin(k * Math.PI / 6)])), color: null });
      }
      if (d.P) puntos.push({ en: p2([X(d, d.P.x), 0.3, 0]), color: 'c-i', texto: d.rot && d.rot.P });
    } else if (d.caso === 'estanque') {
      const pr = lista(d.perfil);
      for (const th of [0, 60, 120, 180, 240, 300]) {
        const c = Math.cos(rad(th)), s = Math.sin(rad(th));
        lineas.push({ puntos: pr.map(p => p2([p[0] * E(d) * c, Y(d, p[1]), p[0] * E(d) * s])), color: null });
      }
      const R = (d.radio || 2) * E(d);
      lineas.push({ puntos: Array.from({ length: 37 }, (_, k) => p2([R * Math.cos(k * Math.PI / 18), 0, R * Math.sin(k * Math.PI / 18)])), color: null });
      if (d.P) puntos.push({ en: p2([X(d, d.P.x), Y(d, d.P.y), 0]), color: 'c-i', texto: d.rot && d.rot.P });
    } else {
      lineas.push({ puntos: puntosCuerda(d).map(p2), color: null, grueso: true });
      if (d.caso === 'fija') for (const s of [1, -1]) lineas.push({ puntos: lista(d.envolvente).map(p => p2([X(d, p[0]), s * Y(d, p[1]), 0])), color: null, punteado: true });
      if (d.P) puntos.push({ en: p2([X(d, d.P.x), Y(d, d.P.y), 0]), color: 'c-i', texto: d.rot && d.rot.P });
    }
    for (const m of lista(d.marcas)) { const q = marcaEn(d, m); lineas.push({ puntos: [p2(q.de), p2(q.a)], color: 'c-f' }); rotulos.push({ en: p2([(q.de[0] + q.a[0]) / 2, q.de[1] + 0.12, 0]), texto: m.texto, color: 'c-f' }); }
    for (const fl of lugares(d).flechas) { lineas.push({ puntos: [p2(fl.de), p2(fl.a)], color: 'c-o', flecha: true }); if (fl.texto) rotulos.push({ en: p2(fl.a), texto: fl.texto, color: 'c-o' }); }
    if (d.rot && d.rot.f) rotulos.push({ en: p2([d.caso === 'estanque' ? 0 : X(d, 0), techo(d) + 0.2, 0]), texto: d.rot.f, color: 'c-h' });
    return { W, H: Hh, lineas, rotulos, puntos };
  }
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function dibujar(d) {
    const pl = plano(d), partes = [];
    for (const l of pl.lineas) {
      partes.push(`<polyline class="kit-trazo" points="${l.puntos.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${col(l.color)}" stroke-width="${l.grueso ? 3 : 1.6}"${l.punteado ? ' stroke-dasharray="5 4" stroke-opacity="0.6"' : ''} stroke-linejoin="round"/>`);
      if (l.flecha) { const [a, b] = l.puntos; partes.push(`<circle cx="${n(b[0])}" cy="${n(b[1])}" r="4" fill="${col(l.color)}"/>`, `<circle cx="${n(a[0])}" cy="${n(a[1])}" r="1.5" fill="${col(l.color)}"/>`); }
    }
    for (const p of pl.puntos) {
      partes.push(`<circle class="kit-bola" cx="${n(p.en[0])}" cy="${n(p.en[1])}" r="5" fill="${col(p.color)}"/>`);
      if (p.texto) partes.push(`<text x="${n(p.en[0] + 7)}" y="${n(p.en[1] - 7)}" fill="${col(p.color)}" font-size="14" font-weight="700">${esc(p.texto)}</text>`);
    }
    for (const r of pl.rotulos) if (r.texto) partes.push(`<text x="${n(r.en[0])}" y="${n(r.en[1])}" fill="${col(r.color)}" font-size="13" font-weight="700" text-anchor="middle">${esc(r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Las marcas de λ tienen lugares fijos (una; dos en la soga que cambia): aparecen y se esconden sin rearmar la escena.
  const ranuras = d => (d.caso === 'dos' ? 2 : 1);
  const ranura = m => (m.tramo === 2 ? 1 : 0);
  // Qué objetos arma la escena: si no cambia, mover basta.
  const forma = d => JSON.stringify([d.caso, lista(d.perfil).length, lista(d.espiras).length, lista(d.nodos).length, d.escala, d.alto]);
  // Cuántas mallas arma la escena viva (presupuesto: 60). Lo usa la prueba.
  function mallas(d) {
    const comun = 3 + ranuras(d) * 3 + lugares(d).flechas.length * 2;   // piso, fuente, anillo de f; marcas; flechas
    if (d.caso === 'soga') return comun + 2 + 1 + 1;                    // tramos y nudos, P, guía de P
    if (d.caso === 'dos') return comun + 4 + 1 + 1;                     // dos sogas, el nudo, P
    if (d.caso === 'resorte') return comun + 1 + 1 + 1;                 // espiras, P, pared
    if (d.caso === 'estanque') return comun + 1 + 1 + 1 + 2;            // agua, fondo, piedras, corcho y su anillo
    return comun + 2 + 2 + lista(d.nodos).length;                       // cuerda, puentes, nodos
  }

  // ---------- En vivo ----------
  let ultimoCaso = null;
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => DIST[d.caso] || 8,
    tocar(o) { return (o && o.userData && o.userData.dice) || ''; },
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', OBJ.tinta);
      const vc = c => h.varCss(`--${c}`, VAR[c]);
      const V = p => new T.Vector3(p[0], p[1], p[2]);
      const mat = (c, o) => h.material(c, o);
      const brillo = (c, s) => new T.MeshPhongMaterial({ color: new T.Color(c), shininess: s, specular: new T.Color(0x666666) });
      const u = { caso: d.caso, rot: {}, marcas: [], flechas: [] };
      grupo.userData.ondas = u;
      const tocables = [];
      const yMin = piso(d);
      // Piso de madera clara (soga, resorte, soga que cambia).
      if (d.caso === 'soga' || d.caso === 'dos' || d.caso === 'resorte') {
        const largo = (d.largo || 6) * E(d) + 0.9;
        const tabla = new T.Mesh(new T.BoxGeometry(largo, 0.07, 1), mat(OBJ.maderaClara));
        tabla.position.set(X(d, (d.largo || 6) / 2), yMin, 0); grupo.add(tabla);
      }
      // ---- Cuerdas: tramos (cilindros) y nudos (esferas) instanciados entre puntos del motor ----
      const cuerda = (n, r, color) => {
        const m = d.caso === 'fija' ? brillo(color, 60) : mat(color);
        const tramos = new T.InstancedMesh(new T.CylinderGeometry(r, r, 1, Math.max(6, h.SEG / 3), 1, true), m, Math.max(1, n - 1));
        const nudos = new T.InstancedMesh(new T.SphereGeometry(r, Math.max(6, h.SEG / 3), 4), m, n);
        grupo.add(tramos); grupo.add(nudos);
        return { tramos, nudos };
      };
      const arriba = new T.Vector3(0, 1, 0), M4 = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P0 = new T.Vector3(), P1 = new T.Vector3();
      u.ponerCuerda = (c, pts) => {
        for (let i = 0; i < pts.length; i++) {
          P0.set(...pts[i]); S.set(1, 1, 1); Q.identity(); M4.compose(P0, Q, S); c.nudos.setMatrixAt(i, M4);
          if (i < pts.length - 1) {
            P1.set(...pts[i + 1]); const dir = P1.clone().sub(P0), L = dir.length();
            Q.setFromUnitVectors(arriba, dir.normalize()); S.set(1, L, 1); M4.compose(P0.clone().add(P1).multiplyScalar(0.5), Q, S); c.tramos.setMatrixAt(i, M4);
          }
        }
        c.tramos.instanceMatrix.needsUpdate = true; c.nudos.instanceMatrix.needsUpdate = true;
        c.tramos.computeBoundingSphere(); c.nudos.computeBoundingSphere();
      };
      // ---- Fuente: mango (soga), paleta (resorte), boya (estanque), con un anillo rojo de f ----
      const anillo = (radio, tubo) => new T.Mesh(new T.TorusGeometry(radio, tubo, 8, Math.max(16, h.SEG)), mat(vc('c-h')));
      if (d.caso === 'soga' || d.caso === 'dos') {
        const mango = new T.Group();
        const palo = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 0.7, h.SEG), mat(OBJ.madera));
        const ani = anillo(0.085, 0.022); ani.rotation.x = Math.PI / 2; ani.position.y = 0.18;
        mango.add(palo); mango.add(ani); grupo.add(mango);
        palo.userData.dice = 'El mango sube y baja: es la fuente. Cada vuelta suya es un período (1/f).';
        tocables.push(palo); u.fuente = mango;
      } else if (d.caso === 'resorte') {
        const paleta = new T.Group();
        const tabla = new T.Mesh(new T.BoxGeometry(0.07, 0.75, 0.75), mat(OBJ.madera));
        const ani = anillo(0.3, 0.025); ani.rotation.y = Math.PI / 2; ani.position.x = -0.05;
        const mango = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.5, 10), mat(OBJ.madera)); mango.rotation.z = Math.PI / 2; mango.position.x = -0.28;
        paleta.add(tabla); paleta.add(ani); paleta.add(mango); grupo.add(paleta);
        tabla.userData.dice = 'La paleta empuja y jala: la onda va a lo largo del resorte, como el sonido en el aire.';
        tocables.push(tabla); u.fuente = paleta;
        const pared = new T.Mesh(new T.BoxGeometry(0.16, 1.1, 1.1), mat(OBJ.muro));
        pared.position.set(X(d, d.largo) + 0.1, 0, 0); grupo.add(pared);
      } else if (d.caso === 'estanque') {
        const boya = new T.Group();
        const bola = new T.Mesh(new T.SphereGeometry(0.13, h.SEG, h.SEG / 2), mat('#f2efe8'));
        const ani = anillo(0.135, 0.03); ani.rotation.x = Math.PI / 2;
        boya.add(bola); boya.add(ani); grupo.add(boya);
        bola.userData.dice = 'La boya sube y baja en el centro: de ella salen los anillos.';
        tocables.push(bola); u.fuente = boya;
      }
      if (d.rot && d.rot.f) u.rot.f = h.etiqueta(new T.Vector3(0, techo(d) + 0.25, 0), d.rot.f, { color: 'c-h' });
      if (d.rot && d.rot.A) u.rot.A = h.etiqueta(new T.Vector3(0, 0, 0), d.rot.A, { color: 'c-i' });

      // ---- Cada medio ----
      if (d.caso === 'soga') {
        u.cuerdas = [cuerda(lista(d.perfil).length, 0.04, OBJ.soga)];
      } else if (d.caso === 'dos') {
        const k = lista(d.perfil).findIndex(p => p[0] >= d.union - 1e-9);
        u.corte = k;
        u.cuerdas = [cuerda(k + 1, 0.03, OBJ.soga), cuerda(lista(d.perfil).length - k, 0.065, OBJ.sogaGruesa)];
        u.nudo = new T.Mesh(new T.SphereGeometry(0.1, h.SEG, h.SEG / 2), mat(OBJ.sogaGruesa)); grupo.add(u.nudo);
        u.rot.nudo = h.etiqueta(new T.Vector3(X(d, d.union), piso(d) + 0.2, 0.5), 'nudo', {});
      } else if (d.caso === 'fija') {
        const L = (d.largo || 3) * E(d);
        const tabla = new T.Mesh(new T.BoxGeometry(L + 0.7, 0.16, 0.8), mat(OBJ.madera));
        tabla.position.set(X(d, (d.largo || 3) / 2), yMin, 0); grupo.add(tabla);
        for (const x of [0, d.largo]) {
          const pu = new T.Mesh(new T.BoxGeometry(0.08, -yMin - 0.04, 0.3), brillo(OBJ.acero, 80));
          pu.position.set(X(d, x), yMin / 2, 0); grupo.add(pu);
        }
        u.cuerdas = [cuerda(lista(d.perfil).length, 0.028, OBJ.acero)];
        // Envolvente (hasta dónde llega cada punto) en tinta punteada, y los nodos en tinta.
        u.env = [1, -1].map(s => {
          const g = new T.BufferGeometry().setFromPoints(lista(d.envolvente).map(p => V([X(d, p[0]), s * Y(d, p[1]), 0])));
          const l = new T.Line(g, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.55 }));
          l.computeLineDistances(); grupo.add(l); return l;
        });
        u.nodos = lista(d.nodos).map(x => {
          const b = new T.Mesh(new T.SphereGeometry(0.06, h.SEG / 2, 6), mat(tinta)); b.position.set(X(d, x), 0, 0); grupo.add(b);
          b.userData.dice = 'Un nodo: este punto de la cuerda nunca se mueve.'; tocables.push(b); return b;
        });
        if (lista(d.nodos).length > 2) u.rot.nodo = h.etiqueta(new T.Vector3(X(d, d.nodos[1]), -0.22, 0), 'nodo', {});
        if (d.rot && d.rot.n) u.rot.n = h.etiqueta(new T.Vector3(X(d, (d.largo || 3) / 2), yMin + 0.02, 0.55), d.rot.n, {});
      } else if (d.caso === 'resorte') {
        const nE = lista(d.espiras).length;
        u.espiras = new T.InstancedMesh(new T.TorusGeometry(0.25, 0.022, 6, Math.max(14, h.SEG)), brillo('#ffffff', 90), nE);
        u.espiras.setColorAt(0, new T.Color(OBJ.acero));     // crea el color por espira (se pinta en mover)
        u.tonos = [new T.Color(OBJ.aceroOscuro), new T.Color(OBJ.acero), new T.Color(OBJ.aceroClaro)];
        grupo.add(u.espiras);
        u.rot.comp = h.etiqueta(new T.Vector3(0, -0.45, 0), 'compresión', {});
      } else if (d.caso === 'estanque') {
        const R = (d.radio || 2) * E(d), NR = lista(d.perfil).length - 1, NT = h.ahorro ? 32 : 56;
        const pos = new Float32Array((NR + 1) * NT * 3), idx = [];
        for (let i = 0; i <= NR; i++) for (let j = 0; j < NT; j++) {
          const r = lista(d.perfil)[i][0] * E(d), th = 2 * Math.PI * j / NT, k = (i * NT + j) * 3;
          pos[k] = r * Math.cos(th); pos[k + 2] = r * Math.sin(th);
          if (i < NR) { const a = i * NT + j, b = i * NT + (j + 1) % NT, c = (i + 1) * NT + j, e2 = (i + 1) * NT + (j + 1) % NT; idx.push(a, c, b, b, c, e2); }
        }
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
        // Color del agua por altura (azul más claro en las crestas, más hondo en los valles): así los anillos se leen.
        geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length), 3));
        u.azul = [new T.Color(OBJ.aguaHonda), new T.Color(OBJ.agua), new T.Color(OBJ.aguaClara)];
        u.agua = new T.Mesh(geo, new T.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, shininess: 28, specular: new T.Color(0x3a4a5c), side: T.DoubleSide }));
        u.nt = NT; grupo.add(u.agua);
        const fondo = new T.Mesh(new T.CircleGeometry(R + 0.05, 48), mat(OBJ.fondoAgua)); fondo.rotation.x = -Math.PI / 2; fondo.position.y = -0.4; grupo.add(fondo);
        // Borde de piedras grises, de tamaños distintos (azar fijo).
        const nP = 30, piedras = new T.InstancedMesh(new T.IcosahedronGeometry(0.16, 0), mat(OBJ.piedra), nP);
        let s = 7; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let k = 0; k < nP; k++) {
          const th = 2 * Math.PI * (k + az() * 0.4) / nP, rr = R + 0.12 + az() * 0.05, es = 0.8 + az() * 0.6;
          M4.compose(new T.Vector3(rr * Math.cos(th), -0.22, rr * Math.sin(th)), new T.Quaternion().setFromEuler(new T.Euler(az() * 3, az() * 3, 0)), new T.Vector3(es, es * 0.7, es));
          piedras.setMatrixAt(k, M4);
        }
        grupo.add(piedras);
      }
      // ---- P: el punto marcado (turquesa) ----
      if (d.P) {
        let pm;
        if (d.caso === 'resorte') { pm = new T.Mesh(new T.TorusGeometry(0.26, 0.032, 8, Math.max(16, h.SEG)), mat(vc('c-i'))); pm.rotation.y = Math.PI / 2; }
        else if (d.caso === 'estanque') {
          pm = new T.Group();
          const corcho = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.12, h.SEG), mat(OBJ.madera));
          const tapa = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.03, h.SEG), mat(vc('c-i'))); tapa.position.y = 0.07;
          pm.add(corcho); pm.add(tapa); corcho.userData.dice = 'El corcho P sube y baja en su lugar: el agua no viaja con la onda.'; tocables.push(corcho);
        } else { pm = new T.Mesh(new T.SphereGeometry(0.085, h.SEG, h.SEG / 2), mat(vc('c-i'))); }
        if (pm.isMesh) { pm.userData.dice = d.caso === 'resorte' ? 'La espira P va y viene en su lugar, a lo largo del resorte.' : 'P solo sube y baja: la soga no viaja con la onda.'; tocables.push(pm); }
        grupo.add(pm); u.P = pm;
        // Su camino: una guía turquesa de ida y vuelta (vertical en la soga, a lo largo en el resorte).
        if (d.caso !== 'estanque') {
          const g = new T.BufferGeometry().setFromPoints([V([0, 0, 0]), V([0, 1, 0])]);
          u.guia = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(vc('c-i')), transparent: true, opacity: 0.7 })); grupo.add(u.guia);
        }
        if (d.rot && d.rot.P) u.rot.P = h.etiqueta(new T.Vector3(0, 0, 0), d.rot.P, { color: 'c-i' });
      }
      // ---- Marcas de λ (violeta): barra y dos topes ----
      for (let k = 0; k < ranuras(d); k++) {
        const barra = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1, 8), mat(vc('c-f'))); barra.rotation.z = Math.PI / 2;
        const topes = [0, 1].map(() => new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.22, 8), mat(vc('c-f'))));
        grupo.add(barra); topes.forEach(t => grupo.add(t));
        u.marcas.push({ barra, topes, el: h.etiqueta(new T.Vector3(0, 0, 0), '', { color: 'c-f' }) });
      }
      // ---- Flechas de v (naranja), fijas ----
      for (const fl of lugares(d).flechas) {
        grupo.add(h.flecha(V(fl.de), V(fl.a), 0.03, vc('c-o')));
        if (fl.texto) h.etiqueta(V(fl.de).add(V(fl.a)).multiplyScalar(0.5).add(new T.Vector3(0, -0.2, 0)), fl.texto, { color: 'c-o' });
      }
      // Encuadre: la escena baja un poco, así la onda queda en el centro del cuadro y no arriba (el piso va adelante).
      grupo.position.y = BAJAR[d.caso] || 0;
      mover(T, grupo, d, e, h);
      // Al cambiar de caso, la fuente late una vez: «aquí nace la onda» (no cambia ninguna medida).
      if (ultimoCaso !== null && ultimoCaso !== d.caso && u.fuente && Kit.ambiente3d) { const fu = u.fuente; setTimeout(() => Kit.ambiente3d.pulso(fu), 520); }
      ultimoCaso = d.caso;
      return { tocables, aria: alt(d) };
    },
    forma: d => forma(d),
    mover: (T, grupo, d, e, h) => mover(T, grupo, d, e, h),
  };

  function mover(T, grupo, d, e, h) {
    const u = grupo.userData.ondas;
    if (!u || u.caso !== d.caso) return false;
    const V = p => new T.Vector3(p[0], p[1], p[2]);
    const pts = puntosCuerda(d);
    if (d.caso === 'dos') { u.ponerCuerda(u.cuerdas[0], pts.slice(0, u.corte + 1)); u.ponerCuerda(u.cuerdas[1], pts.slice(u.corte)); u.nudo.position.set(...pts[u.corte]); }
    else if (u.cuerdas) u.ponerCuerda(u.cuerdas[0], pts);
    if (u.env) u.env.forEach((l, k) => {
      const s = k ? -1 : 1, at = l.geometry.getAttribute('position');
      lista(d.envolvente).forEach((p, i) => at.setXYZ(i, X(d, p[0]), s * Y(d, p[1]), 0));
      at.needsUpdate = true; l.computeLineDistances(); l.geometry.computeBoundingSphere();
    });
    if (u.espiras) {
      const M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)), S = new T.Vector3(1, 1, 1);
      const es = lista(d.espiras), c = new T.Color();
      es.forEach(([x0, x], i) => {
        M4.compose(new T.Vector3(X(d, x), 0, 0), Q, S); u.espiras.setMatrixAt(i, M4);
        // Tono del acero según lo juntas que quedaron (oscuro donde se aprietan, claro donde se abren): no es una variable,
        // es la sombra que hacen las espiras apretadas. Sale de las posiciones del motor.
        const a = es[Math.max(0, i - 1)], b = es[Math.min(es.length - 1, i + 1)], r = (b[1] - a[1]) / Math.max(1e-9, b[0] - a[0]);
        const k = Math.max(-1, Math.min(1, (1 - r) / 0.22));
        if (k >= 0) c.copy(u.tonos[1]).lerp(u.tonos[0], k); else c.copy(u.tonos[1]).lerp(u.tonos[2], -k);
        u.espiras.setColorAt(i, c);
      });
      u.espiras.instanceMatrix.needsUpdate = true; if (u.espiras.instanceColor) u.espiras.instanceColor.needsUpdate = true; u.espiras.computeBoundingSphere();
      const cx = lista(d.compresiones).find(x => x > 1 && x < (d.largo || 4) - 0.4);   // lejos de los rótulos de la paleta
      if (u.rot.comp) { u.rot.comp.style.visibility = cx === undefined ? 'hidden' : ''; if (cx !== undefined) h.moverEtiqueta(u.rot.comp, V([X(d, cx), 0.36, 0.25])); }
    }
    if (u.agua) {
      const at = u.agua.geometry.getAttribute('position'), NT = u.nt;
      const co = u.agua.geometry.getAttribute('color'), c = new T.Color(), am = Math.max(1e-9, (d.A || ALTO_MAX));
      lista(d.perfil).forEach((p, i) => {
        const y = Y(d, p[1]), k = Math.max(-1, Math.min(1, p[1] / am));
        if (k >= 0) c.copy(u.azul[1]).lerp(u.azul[2], k); else c.copy(u.azul[1]).lerp(u.azul[0], -k);
        for (let j = 0; j < NT; j++) { at.setY(i * NT + j, y); co.setXYZ(i * NT + j, c.r, c.g, c.b); }
      });
      co.needsUpdate = true; at.needsUpdate = true; u.agua.geometry.computeVertexNormals(); u.agua.geometry.computeBoundingSphere();
    }
    // Fuente y rótulos de f y A.
    const fuenteEn = d.caso === 'resorte' ? [X(d, lista(d.espiras)[0] ? d.espiras[0][1] : 0) - 0.04, 0, 0]
      : d.caso === 'estanque' ? [0, Y(d, d.fuente || 0) + 0.02, 0] : [X(d, 0) - 0.02, Y(d, d.fuente || 0), 0];
    if (u.fuente) u.fuente.position.set(...fuenteEn);
    const fijo = d.caso === 'estanque' ? [0, 0, 0] : d.caso === 'resorte' ? [X(d, 0) - 0.04, 0, 0] : [X(d, 0), 0, 0];
    if (u.rot.f) h.moverEtiqueta(u.rot.f, V([d.caso === 'fija' ? X(d, (d.largo || 3) / 2) : fijo[0], techo(d) + 0.25, 0]), d.rot.f);
    if (u.rot.A) {
      const aEn = d.caso === 'fija' ? [X(d, lista(d.envolvente).reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0]), -Y(d, ALTO_MAX) - 0.2, 0.35]
        : d.caso === 'resorte' ? [fijo[0], -0.55, 0.45] : d.caso === 'estanque' ? [-0.95, 0.35, -0.2] : [fijo[0] - 0.1, -0.18, 0.6];
      h.moverEtiqueta(u.rot.A, V(aEn), d.rot.A);
    }
    // P y su guía.
    if (u.P && d.P) {
      if (d.caso === 'resorte') {
        u.P.position.set(X(d, d.P.x), 0, 0);
        const at = u.guia.geometry.getAttribute('position'), a = d.P.amplitud || 0;
        at.setXYZ(0, X(d, d.P.x0 - a), -0.36, 0); at.setXYZ(1, X(d, d.P.x0 + a), -0.36, 0); at.needsUpdate = true; u.guia.geometry.computeBoundingSphere();
        if (u.rot.P) h.moverEtiqueta(u.rot.P, V([X(d, d.P.x), 0.45, 0]), d.rot.P);
      } else {
        u.P.position.set(X(d, d.P.x), Y(d, d.P.y) + (d.caso === 'estanque' ? 0.03 : 0), 0);
        if (u.guia) {
          const at = u.guia.geometry.getAttribute('position'), a = d.P.amplitud === null || d.P.amplitud === undefined ? ALTO_MAX : d.P.amplitud;
          at.setXYZ(0, X(d, d.P.x), -Y(d, a), 0.0); at.setXYZ(1, X(d, d.P.x), Y(d, a), 0.0); at.needsUpdate = true; u.guia.geometry.computeBoundingSphere();
        }
        if (u.rot.P) h.moverEtiqueta(u.rot.P, V([X(d, d.P.x), Y(d, d.P.y) + 0.28, d.caso === 'estanque' ? 0.1 : 0]), d.rot.P);
      }
    }
    // Marcas de λ.
    u.marcas.forEach(q => { q.barra.visible = false; q.topes.forEach(t => { t.visible = false; }); q.el.style.visibility = 'hidden'; });
    lista(d.marcas).forEach(m => {
      const q = u.marcas[ranura(m)]; if (!q) return;
      q.barra.visible = true; q.topes.forEach(t => { t.visible = true; }); q.el.style.visibility = '';
      const g = marcaEn(d, m), dir = V(g.a).sub(V(g.de)), L = Math.max(1e-4, dir.length());
      q.barra.position.set((g.de[0] + g.a[0]) / 2, g.de[1], (g.de[2] + g.a[2]) / 2); q.barra.scale.set(1, L, 1);
      q.barra.rotation.set(0, 0, 0); q.barra.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      q.topes[0].position.set(g.de[0], g.de[1], g.de[2]); q.topes[1].position.set(g.a[0], g.a[1], g.a[2]);
      h.moverEtiqueta(q.el, V([(g.de[0] + g.a[0]) / 2, g.de[1] + 0.2, g.de[2]]), m.texto || '');
    });
    return true;
  }

  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'fis-ondas-3d', dibujar, alt, montar, plano, girar, forma, mallas, OBJ, VAR, spec: SPEC };
});
