/*
 * Pieza «geo-areas-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco superficies reales en su lugar (el paño de una
 * carpa, la cara de un techo, una vela, una cometa y un mural junto a una escalera) que se cortan y se arman como
 * rectángulo. No calcula áreas ni posiciones de las medidas (regla 1): todo llega de nucleo/areas3d.js.
 *
 * datos = { caso, b, h, B, marco: { o, u, v, n }, contorno, final: [[u, v]…], piezas: [{ puntos, pose: { rx, rz, pos } }],
 *           avance, medidas: [{ id, de, a, color, rotulo, punteada }], vista, frente, centro, escala, alt }
 * Las medidas se ven a través de los objetos. Los rótulos son HTML y se separan en cada cuadro, también al girar.
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  // Colores de los objetos, claros o apagados: ninguno se confunde con un color de variable (lo comprueba la prueba).
  const OBJ = { pasto: '#a9c08a', copa: '#7f9f74', tronco: '#978f88', lona: '#d8cdb8', madera: '#c9a272', pared: '#e9dfcf', puerta: '#938a86', vidrio: '#a9cbe0',
    mar: '#7fb0d2', casco: '#f3efe8', franja: '#6f94c4', isla: '#9db09a', nube: '#f7f7f8', cana: '#e2c98f', piso: '#cfc8be', grada: '#b9b2a8', metal: '#8f959e', muro: '#d9d2c7', maceta: '#b89a86' };
  // Tres tonos por cara: la pieza que se queda y las que se mueven.
  const TONOS = { carpa: ['#f0dc9c', '#a8cbe8', '#c9b4e6'], techo: ['#e6b9a2', '#f0dc9c', '#a8cbe8'], vela: ['#fbf4e2', '#a8cbe8', '#a8cbe8'], cometa: ['#f0dc9c', '#a8cbe8', '#c9b4e6'], mural: ['#a8cbe8', '#f0dc9c', '#f0dc9c'] };
  const rad = g => g * Math.PI / 180, lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((x, i) => (x - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Una superficie que se corta y se arma como rectángulo.';
  const enMarco = (m, p) => m.o.map((x, i) => x + m.u[i] * p[0] + m.v[i] * p[1] + m.n[i] * (p[2] || 0));
  function llevar(p, q) {
    const x = p[0] * Math.cos(q.rz) - p[1] * Math.sin(q.rz), y = p[0] * Math.sin(q.rz) + p[1] * Math.cos(q.rz);
    return [x + q.pos[0], y * Math.cos(q.rx) + q.pos[1], y * Math.sin(q.rx) + q.pos[2]];
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const W = 320, H = 260, E = 52, p2 = p => { const q = girar(aEsc(d, p), d.vista.giro, d.vista.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => p2(p).map(n1).join(',')).join(' '), out = [];
    out.push(`<polygon points="${pts(d.contorno.map(p => enMarco(d.marco, p)))}" fill="${OBJ.lona}" stroke="currentColor" stroke-dasharray="4 3"/>`);
    d.piezas.forEach((z, i) => out.push(`<polygon class="kit-pieza" data-prueba="1" points="${pts(z.puntos.map(p => enMarco(d.marco, llevar(p, z.pose))))}" fill="${TONOS[d.caso][i]}" stroke="currentColor" stroke-width="1.2"/>`));
    d.medidas.forEach(m => {
      const a = p2(m.de), b = p2(m.a), c = m.color ? `var(--${m.color}, ${VAR[m.color]})` : 'currentColor', t = m.id === 'b' || m.id === 'd1' ? 0.25 : 0.6;
      out.push(`<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="${c}" stroke-width="3"${m.punteada ? ' stroke-dasharray="5 4"' : ''}/><text x="${n1(a[0] + (b[0] - a[0]) * t + 5)}" y="${n1(a[1] + (b[1] - a[1]) * t - 5)}" fill="${c}" font-size="12" font-weight="700">${esc(m.rotulo)}</text>`);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  const forma = d => JSON.stringify([d.caso, d.b, d.h]);
  // Separa rótulos que se pisan: los de más abajo se quedan y los demás suben lo justo.
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + 1);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - 2;
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Escenario: lo que rodea a la cara, en las unidades del motor. ar = armador (caja, tubo, cono, bola, cara) ----------
  function escenario(d, ar) {
    const { b, h, B } = d;
    const arbol = (x, z, a) => { ar.tubo([x, 0, z], [x, a * 0.4, z], 0.12 * a / 3, OBJ.tronco); ar.cono([x, a * 0.65, z], a * 0.28, a * 0.75, OBJ.copa); };
    if (d.caso === 'carpa') {
      const x = b / 2, z = 0.6 * h, y = 0.8 * h;
      ar.disco([0, -0.03, 0], Math.max(x, z) + 1.6, OBJ.pasto);
      ar.cara([[-x, 0, -z], [0, y, 0], [x, 0, -z]], OBJ.lona); ar.cara([[-x, 0, z], [0, y, 0], [-x, 0, -z]], OBJ.lona); ar.cara([[x, 0, z], [x, 0, -z], [0, y, 0]], OBJ.lona);
      ar.tubo([0, y, 0], [0, y + 0.5, 0], 0.05, OBJ.madera); ar.cara([[0, y + 0.5, 0], [0.6, y + 0.36, 0], [0, y + 0.2, 0]], OBJ.franja);
      for (const s of [-1, 1]) { ar.tubo([s * x, 0.02, z], [s * (x + 0.6), 0, z + 0.6], 0.025, OBJ.madera); }
      arbol(-x - 0.7, -z - 0.5, 3); arbol(x + 0.8, -z - 0.2, 2.4);
      ar.tubo([x + 0.3, 0.1, z + 0.2], [x + 1, 0.1, z - 0.3], 0.1, OBJ.tronco); ar.tubo([x + 0.35, 0.1, z - 0.4], [x + 1, 0.12, z + 0.25], 0.1, OBJ.tronco);
    } else if (d.caso === 'techo') {
      const x = B / 2, z = 0.8 * h, y = 2.4, c = y + 0.6 * h, r = b / 2;
      ar.caja([0, -0.08, 0], [B + 2.4, 0.16, 2 * z + 2.4], OBJ.pasto);
      ar.caja([0, y / 2, 0], [B - 0.8, y, 2 * z - 0.8], OBJ.pared);
      ar.cara([[-x, y, -z], [-r, c, 0], [r, c, 0], [x, y, -z]], OBJ.maceta); ar.cara([[-x, y, z], [-r, c, 0], [-x, y, -z]], OBJ.maceta); ar.cara([[x, y, z], [x, y, -z], [r, c, 0]], OBJ.maceta);
      ar.caja([0, 0.95, z - 0.39], [0.95, 1.9, 0.08], OBJ.puerta);
      for (const s of [-1, 1]) { ar.caja([s * B * 0.28, 1.35, z - 0.39], [1.1, 0.95, 0.08], OBJ.casco); ar.caja([s * B * 0.28, 1.35, z - 0.36], [0.9, 0.75, 0.08], OBJ.vidrio); }
      arbol(-x - 0.4, -z - 0.3, 3.6); arbol(x + 0.5, z * 0.3, 2.6);
    } else if (d.caso === 'vela') {
      const m = p => enMarco(d.marco, p);
      ar.disco([0.4 * b, -0.12, 0.3 * b], b * 0.6 + 2.6, OBJ.mar);
      ar.casco(b, m); ar.tubo([0, 0.2, 0], [0, h + 1.1, 0], 0.07, OBJ.madera); ar.tubo(m([-0.1, -0.06]), m([b + 0.2, -0.06]), 0.06, OBJ.madera);
      ar.cara([m([-0.15, h + 0.6]), m([-0.2, 0.1]), m([-1.7, -0.3])], OBJ.lona);
      ar.cono([-b * 0.35 - 1, 0.35, -b * 0.4 - 1], 1.1, 0.9, OBJ.isla); ar.cono([-b * 0.35 + 0.4, 0.2, -b * 0.4 - 1.2], 0.8, 0.6, OBJ.isla);
      for (const [x, z] of [[0.8, 0.9], [0.1, 0.65], [0.85, 0.1]]) ar.caja([b * x, -0.09, b * z + 1], [0.9, 0.03, 0.06], OBJ.nube);
    } else if (d.caso === 'cometa') {
      const m = p => enMarco(d.marco, p), c = d.cruce;   // el cruce de las varillas lo da el motor (rombo: por el medio)
      ar.tubo(m([0, 0, -0.06]), m([0, b, -0.06]), 0.06, OBJ.cana); ar.tubo(m([-h / 2, c, -0.06]), m([h / 2, c, -0.06]), 0.06, OBJ.cana);
      // La cola, con sus moños, y el hilo que baja hacia quien la vuela.
      let a = m([0, 0]); const cola = [0.35, -0.3, 0.3, -0.25].map((dx, i) => [m([0, 0])[0] + dx, m([0, 0])[1] - 0.55 * (i + 1), m([0, 0])[2] - 0.15 * i]);
      cola.forEach((p, i) => { ar.tubo(a, p, 0.025, OBJ.metal); ar.caja(p, [0.42, 0.16, 0.05], TONOS.cometa[i % 3]); a = p; });
      ar.tubo(m([0, c]), [1.6, 0.2, 5.2], 0.015, OBJ.metal);
      for (const [x, y, z, r] of [[-3, 2 + b * 0.8, -3, 0.55], [-2.3, 2.1 + b * 0.8, -3, 0.75], [-1.6, 2 + b * 0.8, -3, 0.5], [0.7, 1.7, -3.4, 0.55], [1.35, 1.6, -3.4, 0.4]]) ar.bola([x, y, z], r, OBJ.nube);
    } else {
      const x = h / 2, tope = 0.6 + h / 2 + b + 0.6, n = Math.round(h / 0.5);
      ar.caja([0, -0.06, 1], [h + 2, 0.12, 2.6], OBJ.piso);
      ar.fondo([0, tope / 2, -0.02], [h + 2, tope], OBJ.muro);
      for (let i = 0; i < n; i++) { const y = (i + 1) * 0.25; ar.caja([-x + 0.25 + i * 0.5, y / 2, 0.62], [0.5, y, 1.2], OBJ.grada); }
      for (const t of [0.06, 0.5, 0.94]) { const xx = -x + h * t, y = Math.ceil(h * t / 0.5) * 0.25; ar.tubo([xx, y, 1.15], [xx, 0.5 * h * t + 1.1, 1.15], 0.03, OBJ.metal); }
      ar.tubo([-x, 1.1, 1.15], [x, 1.1 + h / 2, 1.15], 0.045, OBJ.madera);
      ar.caja([-x - 0.5, 0.25, 0.7], [0.45, 0.5, 0.45], OBJ.maceta); ar.bola([-x - 0.5, 0.8, 0.7], 0.42, OBJ.copa);
    }
  }
  // Cuántas mallas arma la escena viva (presupuesto: 60).
  function mallas(d) {
    let c = 0; const uno = () => { c++; };
    escenario(d, { caja: uno, tubo: uno, cono: uno, bola: uno, cara: uno, disco: uno, fondo: uno, casco: () => { c += 2; } });
    return c + 1 + d.piezas.length * 2 + 2 + d.medidas.reduce((s, m) => s + (m.punteada ? 6 : 1), 0);
  }

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => `${d.caso} ${d.frente ? 1 : 0}`,
    distancia: 8.6,
    construir(T, grupo, d, e, h) {
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0), tinta = h.varCss('--ink', '#2d2340');
      const pon = (geo, c, p, o) => { const m = new T.Mesh(geo, h.material(c, o)); if (p) m.position.copy(V(p)); grupo.add(m); return m; };
      const dos = { side: T.DoubleSide };
      const tubo = (de, a, r, c, sobre) => {
        const A = V(de), v = V(a).sub(A), m = pon(new T.CylinderGeometry(r, r, v.length(), 8), c);
        m.position.copy(A).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize());
        if (sobre) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; }
        return m;
      };
      const cara = (P, c) => { const q = []; for (let i = 1; i < P.length - 1; i++) q.push(V(P[0]), V(P[i]), V(P[i + 1])); const g = new T.BufferGeometry().setFromPoints(q); g.computeVertexNormals(); return pon(g, c, null, dos); };
      escenario(d, {
        caja: (p, t, c) => pon(new T.BoxGeometry(...t.map(x => x * k)), c, p),
        tubo: (a, b, r, c) => tubo(a, b, r * k, c), cara,
        cono: (p, r, a, c) => pon(new T.ConeGeometry(r * k, a * k, h.SEG), c, p),
        bola: (p, r, c) => pon(new T.SphereGeometry(r * k, h.SEG, 12), c, p),
        disco: (p, r, c) => pon(new T.CylinderGeometry(r * k, r * k, 0.05 * k, 40), c, p),
        // Un plano de una sola cara: visto desde atrás desaparece y no tapa el mural.
        fondo: (p, t, c) => pon(new T.PlaneGeometry(t[0] * k, t[1] * k), c, p),
        casco: (b, m) => {
          const s = new T.Shape(), Q = [[-1.7, 0.65], [b + 0.5, 0.65], [b + 0.2, -0.1], [-0.9, -0.1]].map(q => [q[0] * k, q[1] * k]);
          s.moveTo(...Q[0]); Q.slice(1).forEach(q => s.lineTo(...q));
          const M = d.marco, base = new T.Matrix4().makeBasis(new T.Vector3(...M.u), new T.Vector3(...M.v), new T.Vector3(...M.n));
          const g = new T.ExtrudeGeometry(s, { depth: 1.1 * k, bevelEnabled: false }); g.translate(0, 0, -0.55 * k);
          const c = pon(g, OBJ.casco); c.quaternion.setFromRotationMatrix(base); c.position.copy(V([0, 0, 0]));
          const f = pon(new T.BoxGeometry((b + 1.9) * k, 0.12 * k, 1.16 * k), OBJ.franja, m([(b - 0.8) / 2, -0.75])); f.quaternion.copy(c.quaternion);
        },
      });
      // La cara: su plano es un grupo con el marco del motor; dentro, el hueco, la silueta y las piezas.
      const M = d.marco, plano = new T.Group(); grupo.add(plano);
      plano.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...M.u), new T.Vector3(...M.v), new T.Vector3(...M.n))); plano.position.copy(V(M.o));
      const shape = P => { const s = new T.Shape(); P.forEach((p, i) => (i ? s.lineTo(p[0] * k, p[1] * k) : s.moveTo(p[0] * k, p[1] * k))); return new T.ShapeGeometry(s); };
      const borde = (P, z, op) => new T.LineLoop(new T.BufferGeometry().setFromPoints(P.map(p => new T.Vector3(p[0] * k, p[1] * k, z * k))), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: op < 1, opacity: op }));
      const hueco = new T.Mesh(shape(d.contorno), h.material(OBJ.puerta, Object.assign({ transparent: true, opacity: 0.35 }, dos))); hueco.position.z = 0.012 * k; plano.add(hueco);
      plano.add(borde(d.contorno, 0.02, 0.8));
      const piezas = d.piezas.map((z, i) => {
        const g = new T.Group(), m = new T.Mesh(shape(z.puntos), h.material(TONOS[d.caso][i], dos)); g.add(m); g.add(borde(z.puntos, 0.008, 1));
        g.userData.texto = alt(d); plano.add(g); return g;
      });
      // Medidas: barras del color de su variable, visibles a través de los objetos; la vertical, punteada y en tinta.
      const rotulos = [];
      d.medidas.forEach(m => {
        const c = m.color ? h.varCss(`--${m.color}`, VAR[m.color]) : tinta, en = t => m.de.map((x, i) => x + (m.a[i] - x) * t);
        if (m.punteada) for (let i = 0; i < 6; i++) tubo(en(i / 6), en((i + 0.55) / 6), 0.022, c, true); else tubo(m.de, m.a, 0.035, c, true);
        const p = V(en(m.id === 'd1' ? 0.2 : m.id === 'd2' ? 0.85 : m.id === 'b' ? (d.caso === 'mural' ? 0.2 : d.caso === 'vela' ? 0.62 : 0.22) : m.id === 'B' ? 0.82 : m.punteada ? 1.14 : 0.62));
        rotulos.push({ pos: p, el: h.etiqueta(p, m.rotulo, m.color ? { color: m.color } : {}) });
      });
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      piezas[0].children[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const cs = rotulos.map((q, i) => {
          if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
          const v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(q.w / 2 + 2, Math.min(W - q.w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(q.h / 2 + 2, Math.min(H - q.h / 2 - 2, (1 - v.y) / 2 * H)), w: q.w, h: q.h };
        });
        separar(cs).forEach((y, i) => {
          const q = rotulos[i]; if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(q.el, q.pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(q.el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = { piezas };
      SPEC.mover(T, grupo, d);
      return { tocables: piezas, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      lista(d.piezas).forEach((z, i) => { const g = q.piezas[i], w = z.pose; g.position.set(...w.pos.map(x => x * d.escala)); g.rotation.set(w.rx, 0, w.rz); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-areas-3d', dibujar, alt, montar, girar, forma, mallas, separar, llevar, OBJ, TONOS, VAR };
});
