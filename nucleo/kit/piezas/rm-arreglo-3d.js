/*
 * Pieza «rm-arreglo-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2 y §7): números colocados sobre cuerpos con volumen: un cubo de
 * madera, una pelota con tres aros, un yax, una pila de melones y un farol de papel. No calcula (regla 1): recibe de
 * nucleo/arreglos3d.js cada bola con su número y lo que suma cada línea.
 *   datos = { caso, vista, distancia, piso, sube, alt,
 *             bolas: [{ en, r, texto, hueco }], lineas: [{ ids, eje, normal, en: [puntos] | null, bola, texto }] }
 * Un número o una suma que queda detrás de la figura no se escribe: para leerlo hay que girarla. Los rótulos se separan en
 * cada cuadro. El escenario se esconde cuando la cámara mira desde abajo. Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };   // el hueco que se busca y la suma, como en el resto de la unidad
  const OBJ = {
    madera: '#cfae84', maderaOsc: '#8a6d50', bola: '#f4ecdc', mesa: '#b99a78', pelota: '#dfe3e6', aros: ['#5f7f9c', '#c9a24a', '#7c8f6a'],
    ejes: ['#8ea3b5', '#c7a968', '#93a585'], loseta: '#d4ccc0', junta: '#a79d90', goma: '#7d8fa3', melon: '#e6d89f', veta: '#b3a263', tallo: '#7b6a45',
    paja: '#e3d3a0', papel: '#f3e3bf', metal: '#5b5563', pasto: '#a9bd8e', aro: '#6d6573',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const alt = d => d.alt || 'Una figura en 3D con números: se gira con el dedo.';
  const pos = (d, p) => [p[0], p[1] + (d.sube || 0), p[2]];
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Separa los rótulos que se pisan (cajas con centro x, y, ancho w y alto h). Van en orden: los primeros (los números) se
  // quedan en su sitio y cada uno de los siguientes se corre lo mínimo, hacia arriba o hacia abajo. Devuelve cada y.
  function separar(cajas, alto) {
    const y = [];
    cajas.forEach((c, i) => {
      const choca = v => cajas.some((q, j) => j < i && Math.abs(q.x - c.x) < (q.w + c.w) / 2 + 2 && Math.abs(y[j] - v) < (q.h + c.h) / 2 + 1);
      const cabe = v => !alto || (v >= c.h / 2 + 2 && v <= alto - c.h / 2 - 2);
      y[i] = c.y;
      for (let k = 0; k <= 160; k++) { const v = [c.y + k, c.y - k].find(q => cabe(q) && !choca(q)); if (v !== undefined) { y[i] = v; break; } }
    });
    return y;
  }
  const esquinas = m => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0, 1, 2].map(k => (i >> k & 1 ? m : -m)));
  // Los palos que unen las bolas: aristas del cubo y del farol, ejes del yax.
  function palos(d) {
    if (d.caso === 'cubo' || d.caso === 'farol') { const e = esquinas(d.caso === 'cubo' ? 1 : 1.1); return e.flatMap((p, i) => [0, 1, 2].filter(k => !(i >> k & 1)).map(k => [p, e[i | 1 << k]])); }
    if (d.caso === 'yax') return lista(d.lineas).map(l => [d.bolas[l.ids[0]].en, d.bolas[l.ids[1]].en]);
    return [];
  }

  // ---------- Respaldo plano: no se puede girar, así que muestra todos los números y escribe todas las sumas al pie ----------
  const n1 = x => Math.round(x * 10) / 10;
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 300, E = 560 / (d.distancia || 7.4), v = d.vista || {}, g3 = p => girar(pos(d, p), v.giro, v.inclinacion);
    const p2 = p => { const q = g3(p); return [W / 2 + q[0] * E, H / 2 - 14 - q[1] * E]; }, partes = [];
    if (d.caso === 'pelota') partes.push(`<circle data-prueba="1" cx="${W / 2}" cy="${H / 2 - 14}" r="${n1(1.3 * E)}" fill="${OBJ.pelota}" stroke="currentColor" stroke-opacity="0.4"/>`);
    if (d.caso === 'pelota') for (const l of d.lineas) {
      const [a, b] = [0, 1, 2].filter(k => k !== l.eje), pt = Array.from({ length: 37 }, (_, i) => { const p = [0, 0, 0]; p[a] = 1.3 * Math.cos(i * Math.PI / 18); p[b] = 1.3 * Math.sin(i * Math.PI / 18); return p2(p).map(n1).join(','); });
      partes.push(`<polyline points="${pt.join(' ')}" fill="none" stroke="${OBJ.aros[l.eje]}" stroke-width="4"/>`);
    }
    palos(d).forEach(([a, b], i) => { const p = p2(a), q = p2(b); partes.push(`<line data-prueba="1" x1="${n1(p[0])}" y1="${n1(p[1])}" x2="${n1(q[0])}" y2="${n1(q[1])}" stroke="${d.caso === 'yax' ? OBJ.ejes[i] : OBJ.maderaOsc}" stroke-width="4" stroke-linecap="round"/>`); });
    const bolas = lista(d.bolas).map(b => ({ b, p: p2(b.en), z: g3(b.en)[2] })).sort((a, b) => a.z - b.z);
    for (const { b, p } of bolas) partes.push(`<circle data-prueba="1" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(b.r * E)}" fill="${d.caso === 'melones' ? OBJ.melon : OBJ.bola}" stroke="${b.hueco ? col('c-h') : OBJ.maderaOsc}" stroke-width="${b.hueco ? 2.5 : 1}"/>`);
    const rot = bolas.slice().reverse().map(({ b, p }) => ({ b, x: p[0], y: p[1], w: b.texto.length * 8, h: 14 })), ys = separar(rot);
    rot.forEach((q, i) => partes.push(`<text x="${n1(q.x)}" y="${n1(ys[i] + 5)}" text-anchor="middle" font-size="14" font-weight="700" fill="${q.b.hueco ? col('c-h') : '#2d2a33'}">${esc(q.b.texto)}</text>`));
    partes.push(`<text x="${W / 2}" y="${H - 10}" text-anchor="middle" font-size="13" font-weight="700" fill="${col('c-f')}">Sumas: ${esc(lista(d.lineas).map(l => l.texto.replace('suma ', '')).join(' · '))}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.caso, lista(d.bolas).map(b => b.hueco)]);

  // ---------- En vivo ----------
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista || { giro: -28, inclinacion: 24 },
    clave: d => d.caso,
    distancia: d => d.distancia || 7.4,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...p), fig = new T.Group(), esce = new T.Group(); grupo.add(esce); grupo.add(fig);
      // El escenario se esconde al mirar desde abajo: se decide al ubicar la escena, antes de dibujar cada cuadro.
      const ubicar = esce.updateMatrixWorld;
      esce.updateMatrixWorld = function (f) { const abajo = grupo.rotation.x < -0.02; this.visible = !abajo; this.scale.setScalar(abajo ? 1e-4 : 1); return ubicar.call(this, f); };
      const color = c => (h.oscuro() ? VAR[c] : h.varCss(`--${c}`, VAR[c]));
      const pon = (g, geo, c, p, o) => { const m = new T.Mesh(geo, h.material(c, o)); m.position.set(...p); g.add(m); return m; };
      const palo = (g, a, b, r, c) => { const m = h.barra(V(a), V(b), r, c); g.add(m); return m; };
      const caja = (g, p, t, c, o) => pon(g, new T.BoxGeometry(...t), c, p, o);
      const cil = (g, p, r, alto, c, r2) => pon(g, new T.CylinderGeometry(r2 === undefined ? r : r2, r, alto, 32), c, p);
      const y0 = d.piso + (d.sube || 0);

      // Las bolas con número: el hueco es carmín. En la pelota son botones; los melones llevan su color y un aro si son hueco.
      const esf = new T.SphereGeometry(1, h.SEG, 16);
      lista(d.bolas).forEach(b => {
        const p = pos(d, b.en), melon = d.caso === 'melones', m = pon(fig, esf, melon ? OBJ.melon : b.hueco ? color('c-h') : OBJ.bola, p); m.scale.setScalar(b.r);
        if (melon) {
          // Vetas del melón: meridianos finos, inclinados distinto en cada uno.
          const g = new T.Group(); g.position.set(...p); g.rotation.set(0.35 * Math.sin(p[0] * 5 + 1), p[2] * 2, 0.35 * Math.cos(p[0] * 3 + p[1]));
          const v = []; for (let k = 0; k < 6; k++) for (let i = 0; i < 24; i++) for (const j of [i, i + 1]) { const a = k * Math.PI / 6, t = j * Math.PI / 12; v.push(V([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]).multiplyScalar(b.r * 1.004)); }
          g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(v), new T.LineBasicMaterial({ color: new T.Color(b.hueco ? color('c-h') : OBJ.veta) })));
          fig.add(g);
        }
      });

      if (d.caso === 'cubo') {
        caja(fig, [0, 0, 0], [2, 2, 2], OBJ.madera);
        palos(d).forEach(([a, b]) => palo(fig, a, b, 0.05, OBJ.maderaOsc));
        cil(esce, [0, y0 - 0.06, 0], 2.5, 0.1, OBJ.mesa);
        caja(esce, [-1.75, y0 + 0.2, -1.1], [0.4, 0.4, 0.4], OBJ.aros[0]).rotation.y = 0.5; caja(esce, [1.45, y0 + 0.2, -1.5], [0.4, 0.4, 0.4], OBJ.aros[1]).rotation.y = 0.2;
      }
      if (d.caso === 'farol') {
        caja(fig, [0, 0, 0], [2.14, 2.14, 2.14], OBJ.papel);
        palos(d).forEach(([a, b]) => palo(fig, a, b, 0.06, OBJ.metal));
        // Asa y tapa del farol, y la base donde se apoya.
        const asa = pon(fig, new T.TorusGeometry(0.62, 0.045, 8, 24, Math.PI), OBJ.metal, [0, 1.1, 0]); asa.rotation.y = Math.PI / 4;
        const aro = pon(fig, new T.TorusGeometry(0.13, 0.035, 8, 18), OBJ.metal, [0, 1.85, 0]); aro.rotation.y = -Math.PI / 4;
        cil(esce, [0, y0 - 0.06, 0], 2.4, 0.1, OBJ.mesa);
      }
      if (d.caso === 'pelota') {
        pon(fig, new T.SphereGeometry(1.3, 40, 28), OBJ.pelota, [0, 0, 0]);
        lista(d.lineas).forEach(l => { const m = pon(fig, new T.CylinderGeometry(1.325, 1.325, 0.17, 48, 1, true), OBJ.aros[l.eje], [0, 0, 0]); if (l.eje === 0) m.rotation.z = Math.PI / 2; if (l.eje === 2) m.rotation.x = Math.PI / 2; });
        cil(esce, [0, y0 - 0.15, 0], 2.4, 0.1, OBJ.pasto);
        const s = pon(esce, new T.TorusGeometry(0.62, 0.09, 10, 28), OBJ.aro, [0, y0 + 0.02, 0]); s.rotation.x = Math.PI / 2;
      }
      if (d.caso === 'yax') {
        palos(d).forEach(([a, b], i) => palo(fig, a, b, 0.13, OBJ.ejes[i]));
        // Patio de losetas, con la pelotita de goma y otros dos yaxes pequeños.
        caja(esce, [0, y0 - 0.06, 0], [5, 0.1, 4.4], OBJ.loseta);
        const j = []; for (const x of [-1.25, 0, 1.25]) j.push(V([x, y0, -2.2]), V([x, y0, 2.2])); for (const z of [-1.1, 0, 1.1]) j.push(V([-2.5, y0, z]), V([2.5, y0, z]));
        esce.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(j), new T.LineBasicMaterial({ color: new T.Color(OBJ.junta) })));
        pon(esce, esf, OBJ.goma, [-1.75, y0 + 0.34, -1.5]).scale.setScalar(0.34);
        for (const [x, z] of [[1.7, -1.5], [1.75, 1.6]]) { const g = new T.Group(); g.position.set(x, y0 + 0.17, z); esce.add(g); d.lineas.forEach(l => { const [a, b] = l.ids.map(i => d.bolas[i].en.map(q => q * 0.16)); palo(g, a, b, 0.045, OBJ.goma); }); }
      }
      if (d.caso === 'melones') {
        // Cajón bajo de mercado, con paja.
        caja(esce, [0, y0 - 0.1, -0.1], [3.9, 0.1, 3.5], OBJ.madera); caja(esce, [0, y0 - 0.02, -0.1], [3.7, 0.06, 3.3], OBJ.paja);
        for (const z of [-1.83, 1.63]) caja(esce, [0, y0 + 0.08, z], [3.9, 0.26, 0.07], OBJ.maderaOsc);
        for (const x of [-1.92, 1.92]) caja(esce, [x, y0 + 0.08, -0.1], [0.07, 0.26, 3.5], OBJ.maderaOsc);
        const t = pos(d, d.bolas[9].en); palo(fig, [t[0], t[1] + 0.52, t[2]], [t[0] + 0.06, t[1] + 0.72, t[2]], 0.045, OBJ.tallo);
      }

      const bolas = lista(d.bolas).map(b => ({ c: V(pos(d, b.en)), r: b.r, el: h.etiqueta(V(pos(d, b.en)), b.texto, b.hueco ? { color: 'c-h' } : {}) }));
      const sumas = lista(d.lineas).map(l => ({ l, el: h.etiqueta(V([0, 0, 0]), l.texto, { color: 'c-f' }) }));
      for (const s of sumas) { s.el.style.fontSize = '12px'; s.el.style.padding = '1px 3px'; }
      grupo.userData.vivos = { bolas, sumas };

      // Antes de cada cuadro: qué se ve desde aquí, dónde va cada rótulo y si hace falta esconder el escenario.
      const rayo = new T.Raycaster(), solidos = []; fig.traverse(o => { if (o.isMesh) solidos.push(o); });
      const ancla = solidos[0]; ancla.frustumCulled = false;
      ancla.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        grupo.updateMatrixWorld(true);
        const ojo = grupo.worldToLocal(camara.position.clone());
        const hacia = (p, dist) => p.clone().addScaledVector(ojo.clone().sub(p).normalize(), dist);
        const libre = p => { const m = grupo.localToWorld(p.clone()).sub(camara.position), l = m.length(); rayo.set(camara.position, m.normalize()); rayo.far = l - 0.05; return !rayo.intersectObjects(solidos, false).length; };
        const cajas = [];
        const pone = (el, p, baja, turno, abre) => {
          el.style.visibility = p ? '' : 'hidden'; if (!p) return;
          const nd = grupo.localToWorld(p.clone()).project(camara), w = el.offsetWidth, a = el.offsetHeight, px = (nd.x + 1) / 2 * W;
          const lado = abre && Math.abs(px - W / 2) > 12 ? Math.sign(px - W / 2) * abre : 0;   // dos sumas vecinas se abren hacia afuera
          cajas.push({ turno: turno || 99, el, nd, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, px + lado)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - nd.y) / 2 * H + (baja || 0))), w, h: a });
        };
        const ve = bolas.map(b => { const p = hacia(b.c, b.r + 0.07); return libre(p) ? p : null; });
        bolas.forEach((b, i) => pone(b.el, ve[i], 0, b.c.distanceTo(ojo)));
        sumas.forEach(({ l, el }) => {
          if (l.bola !== undefined) { pone(el, ve[l.bola], 21, bolas[l.bola].c.distanceTo(ojo) + 0.01, 7); return; }
          if (l.normal) { const p = V(l.en[0]); pone(el, ojo.clone().sub(p).normalize().dot(V(l.normal)) > 0.12 && libre(p) ? p : null); return; }
          // Aros y palos: el punto de la línea más cercano (en el yax, el más alto o, desde abajo, el más bajo) de los que se ven.
          // En el yax la suma va sobre su propio palo, a media altura, para que se sepa de cuál es. Si el palo apunta casi a
          // la cámara, ese tramo se ve muy corto y el rótulo no cabe entre las bolas: entonces va junto a una punta.
          const orden = (a, b) => (d.caso === 'yax' ? (b.y - a.y) * Math.sign(ojo.y || 1) : a.distanceTo(ojo) - b.distanceTo(ojo));
          const px = p => { const q = grupo.localToWorld(p.clone()).project(camara); return [q.x * W / 2, q.y * H / 2]; };
          const largo = p => { const a = px(V([0, 0, 0])), b = px(p); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
          let ps = l.en.map(V).filter(p => d.caso !== 'yax' || largo(p) > 0.13 * H).map(p => (d.caso === 'yax' ? hacia(p, 0.2) : p)).filter(libre).sort(orden);
          if (!ps.length && d.caso === 'yax') ps = l.en.map(p => V(p).multiplyScalar(2.2)).filter(libre).sort(orden);
          pone(el, ps[0] || null);
        });
        cajas.sort((a, b) => a.turno - b.turno);   // primero lo que está más cerca; las sumas de caras, aros y ejes ceden
        // Ya se sabe que se ven: van cerca de la cámara, para que la base no los atenúe al correrse.
        separar(cajas, H).forEach((y, i) => { const c = cajas[i];
          if (Math.abs(y - c.y) > 34) { c.el.style.visibility = 'hidden'; return; }   // demasiado lejos de lo suyo: mejor girar
          c.nd.set(2 * c.x / W - 1, 1 - 2 * y / H, 0); h.moverEtiqueta(c.el, grupo.worldToLocal(c.nd.unproject(camara)));
        });
      };
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const pone = (el, t) => { if (el.textContent !== t) el.textContent = t; };
      d.bolas.forEach((b, i) => pone(q.bolas[i].el, b.texto)); d.lineas.forEach((l, i) => pone(q.sumas[i].el, l.texto));
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-arreglo-3d', dibujar, alt, montar, girar, forma, separar, palos, OBJ, VAR };
});
