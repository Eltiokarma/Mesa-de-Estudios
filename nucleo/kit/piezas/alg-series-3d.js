/*
 * Pieza «alg-series-3d» (Mesa 8, 22 dic 2026; docs/3d.md §2, §6 y §7): dibuja los objetos de nucleo/series3d.js, hechos de
 * trozos que son los términos de una suma. No calcula nada (regla 1): recibe cada trozo ya ubicado y lo arma, lo mueve y lo
 * rotula. El formato de `datos` está en el encabezado del motor.
 * Color (regla 4): naranja (c-o), los términos: el último va pleno y los anteriores en dos tonos claros alternados; verde
 * (c-d), la medida del total; carmín (c-h), lo que falta para llegar al valor al que se acerca la suma.
 * Los cubitos van en una malla instanciada por tono. Los objetos son de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-d': '#3d6b0c', 'c-h': '#c02a5c' };
  const TONO = ['#f0cfa4', '#dda263', null, '#f3e9c6'];         // 2 es c-o, el del tema
  const OBJ = { patio: '#b9aea3', loseta: '#d9d2c8', maceta: '#a8705c', hoja: '#7f9a72', madera: '#b99a78', maderaOsc: '#7d6450', tabla: '#cdb393', plato: '#dfe5ea', platoTuyo: '#dfe5ea', hilo: '#6a625a' };
  const lista = x => (Array.isArray(x) ? x : []);
  const aEsc = (d, p) => p.map((v, i) => (v - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = (giro || 0) * Math.PI / 180, b = (inc || 0) * Math.PI / 180;
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un objeto hecho de trozos que se suman.';

  // Separa los rótulos que se pisan (centro x, y; ancho w; alto h): cada uno va al lugar libre más cercano, arriba o abajo.
  function separar(cajas, alto) {
    const y = cajas.map(c => c.y), puestos = [];
    const choca = (i, v) => puestos.some(q => Math.abs(cajas[q].x - cajas[i].x) < (cajas[q].w + cajas[i].w) / 2 + 2 && Math.abs(y[q] - v) < (cajas[q].h + cajas[i].h) / 2 + 1);
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      for (let k = 0; k < 60; k++) {
        const v = cajas[i].y + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 4;
        if (v < cajas[i].h / 2 || (alto && v > alto - cajas[i].h / 2)) continue;
        if (!choca(i, v)) { y[i] = v; break; }
      }
      puestos.push(i);
    });
    return y;
  }

  // ---------- Respaldo plano: caras visibles, de atrás hacia adelante ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const CARAS = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
  function dibujar(d) {
    const W = 320, H = 300, E = 56, v = d.vista, gira = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = q => `${n1(W / 2 + q[0] * E)},${n1(H / 2 - q[1] * E)}`;
    const col = c => (c.color ? `var(--${c.color}, ${VAR[c.color]})` : OBJ[c.mat]);
    const caja = (en, tam, ry, relleno) => {
      const c = Math.cos(ry || 0), s = Math.sin(ry || 0);
      const w = q => { const x = q[0] * tam[0] / 2, z = q[2] * tam[2] / 2; return gira([en[0] + x * c + z * s, en[1] + q[1] * tam[1] / 2, en[2] - x * s + z * c]); }, o = w([0, 0, 0]);
      return CARAS.map(([n, a, b], i) => { const m = w(n), g = m[2] > o[2] ? 1 : -1, q = (r, t) => p2(w(n.map((x, j) => x * g + a[j] * r + b[j] * t)));
        return `<polygon points="${q(-1, -1)} ${q(1, -1)} ${q(1, 1)} ${q(-1, 1)}" fill="${relleno}"${i === 1 ? '' : ` fill-opacity="${i ? 0.92 : 0.8}"`} stroke="currentColor" stroke-opacity=".3" stroke-width=".5"/>`; }).join('');
    };
    const cil = c => { const a = gira([c.en[0], c.en[1] + c.tam[1] / 2, c.en[2]]), b = gira([c.en[0], c.en[1] - c.tam[1] / 2, c.en[2]]), r = c.tam[0] / 2 * d.escala, si = Math.sin(v.inclinacion * Math.PI / 180);
      const el = q => { const [x, y] = p2(q).split(','); return `<ellipse cx="${x}" cy="${y}" rx="${n1(r * E)}" ry="${n1(c.tam[2] / 2 * d.escala * si * E)}" fill="${col(c)}" stroke="currentColor" stroke-opacity=".3" stroke-width=".5"/>`; };
      const [ax, ay] = p2(a).split(','), by = p2(b).split(',')[1]; return `${el(b)}<rect x="${n1(+ax - r * E)}" y="${n1(Math.min(+ay, +by))}" width="${n1(2 * r * E)}" height="${n1(Math.abs(by - ay))}" fill="${col(c)}"/>${el(a)}`; };
    const fondo = lista(d.cuerpos).map(c => (c.tipo === 'cil' ? cil(c) : caja(c.en, c.tam, 0, col(c)))).join('');
    const cubos = lista(d.cubos).map(c => ({ c, z: gira(c.p)[2] })).sort((a, b) => a.z - b.z).map(({ c }) => caja(c.p, c.l, c.ry, TONO[c.tono] || `var(--c-o, ${VAR['c-o']})`)).join('');
    const marcos = lista(d.marcos).map(m => aristas(m).map(([a, b]) => { const [x, y] = p2(gira(a)).split(','), [u, w] = p2(gira(b)).split(','); return `<line x1="${x}" y1="${y}" x2="${u}" y2="${w}" stroke="${col(m)}" stroke-width="1.6"/>`; }).join('')).join('');
    const rot = lista(d.rotulos).filter(r => !r.oculto).map(r => { const [x, y] = p2(gira(r.en)).split(',').map(Number), w = r.texto.length * 7; return { r, x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)), y: Math.max(12, Math.min(H - 8, y)), w, h: 13 }; });
    const ys = separar(rot, H);
    const textos = rot.map((q, i) => `<text x="${n1(q.x)}" y="${n1(ys[i] + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="${q.r.color ? col(q.r) : 'currentColor'}" stroke="var(--tarjeta, #fff)" stroke-width="3" paint-order="stroke">${esc(q.r.texto)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${fondo}${cubos}${marcos}${textos.join('')}</svg>`;
  }
  const SIG = [-1, 1];
  function aristas(m) {
    const q = (a, b, c) => [m.en[0] + a * m.tam[0] / 2, m.en[1] + b * m.tam[1] / 2, m.en[2] + c * m.tam[2] / 2];
    return SIG.flatMap(a => SIG.flatMap(b => [[q(-1, a, b), q(1, a, b)], [q(a, -1, b), q(a, 1, b)], [q(a, b, -1), q(a, b, 1)]]));
  }
  const forma = d => `${d.caso} ${d.n}`;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: 8.8,
    construir(T, grupo, d, e, h) {
      const cuerpos = lista(d.cuerpos).map(c => {
        const m = new T.Mesh(c.tipo === 'cil' ? new T.CylinderGeometry(0.5, 0.5, 1, c.tam[0] > 1 ? 40 : h.SEG) : new T.BoxGeometry(1, 1, 1), h.material(c.color ? h.varCss(`--${c.color}`, VAR[c.color]) : OBJ[c.mat]));
        grupo.add(m); return m;
      });
      const mallas = [0, 1, 2, 3].map(t => {
        const n = lista(d.cubos).filter(c => c.tono === t).length; if (!n) return null;
        const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), h.material(TONO[t] || h.varCss('--c-o', VAR['c-o'])), n);
        m.frustumCulled = false; grupo.add(m); return m;
      });
      const marcos = lista(d.marcos).map(m => aristas(m).map(() => { const b = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 8), h.material(h.varCss(`--${m.color}`, VAR[m.color]))); b.raycast = () => {}; grupo.add(b); return b; }));
      const rotulos = lista(d.rotulos).map(r => { const pos = new T.Vector3(...aEsc(d, r.en)); return { pos, ver: !r.oculto, el: h.etiqueta(pos, r.texto, r.color ? { color: r.color } : {}) }; });
      const vivos = grupo.userData.vivos = { cuerpos, mallas, marcos, rotulos, cajas: [] };
      // Qué tapa un rótulo: un solo cálculo con cajas alineadas en vez de un rayo de three.js por cada cubito (son hasta 937).
      const inv = new T.Matrix4(), o = new T.Vector3(), u = new T.Vector3(), dir = new T.Vector3(), primera = mallas.find(Boolean);
      mallas.forEach(m => { if (m) m.raycast = () => {}; });
      if (primera) primera.raycast = (ray, sale) => {
        inv.copy(grupo.matrixWorld).invert(); o.copy(ray.ray.origin).applyMatrix4(inv); u.copy(ray.ray.direction).transformDirection(inv);
        for (const c of vivos.cajas) {
          let a = 0, b = ray.far;
          for (let i = 0; i < 3 && a <= b; i++) {
            const oi = o.getComponent(i), ui = u.getComponent(i) || 1e-9, t1 = (c.p[i] - c.m[i] - oi) / ui, t2 = (c.p[i] + c.m[i] - oi) / ui;
            a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2));
          }
          if (a > 0 && a <= b) { sale.push({ distance: a, point: dir.copy(ray.ray.origin).addScaledVector(ray.ray.direction, a).clone(), object: primera }); return; }
        }
      };
      cuerpos[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const vis = rotulos.filter(q => q.ver), nd = [];
        const cs = vis.map((q, i) => {
          const w = q.el.offsetWidth, a = q.el.offsetHeight, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(a / 2 + 2, Math.min(H - a / 2 - 2, (1 - v.y) / 2 * H)), w, h: a };
        });
        separar(cs, H).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(vis[i].el, vis[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(vis[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      SPEC.mover(T, grupo, d);
      return { tocables: [], aria: alt(d) };
    },
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q || q.rotulos.length !== d.rotulos.length) return false;
      const k = d.escala, M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), van = [0, 0, 0, 0];
      q.cajas = d.cubos.map(c => {
        const p = aEsc(d, c.p), l = c.l.map(x => x * k);
        q.mallas[c.tono].setMatrixAt(van[c.tono]++, M.compose(P.set(...p), Q.setFromAxisAngle(Y, c.ry), S.set(...l)));
        return { p, m: l.map(x => x / 2) };
      });
      q.mallas.forEach(m => { if (m) { m.instanceMatrix.needsUpdate = true; m.boundingBox = null; m.boundingSphere = null; } });
      d.cuerpos.forEach((c, i) => { q.cuerpos[i].position.set(...aEsc(d, c.en)); q.cuerpos[i].scale.set(...c.tam.map(x => Math.max(1e-4, x * k))); });
      d.marcos.forEach((m, i) => aristas(m).forEach(([a, b], j) => {
        const A = new T.Vector3(...aEsc(d, a)), B = new T.Vector3(...aEsc(d, b)), v = B.clone().sub(A), t = q.marcos[i][j];
        t.position.copy(A).addScaledVector(v, 0.5); t.scale.set(1, v.length(), 1); t.quaternion.setFromUnitVectors(Y, v.normalize());
      }));
      d.rotulos.forEach((r, i) => {
        const w = q.rotulos[i]; w.pos.set(...aEsc(d, r.en)); w.ver = !r.oculto; w.el.style.visibility = r.oculto ? 'hidden' : '';
        if (w.el.textContent !== r.texto) w.el.textContent = r.texto;
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'alg-series-3d', dibujar, alt, montar, girar, forma, separar, OBJ, VAR };
});
