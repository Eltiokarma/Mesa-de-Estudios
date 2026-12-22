/*
 * Pieza «geo-redondos-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco cosas redondas que se mueven solas. Una rueda
 * de juguete que avanza su borde, una pizza que se acomoda en fila, una colchoneta que se desenrolla, una cabra atada a
 * la esquina de una casa y dos corredores en una pista. No calcula (regla 1): todo sale de nucleo/redondos3d.js.
 *
 * datos = { caso, escena, centro, ancho, escala (unidades → escena), vista, alt,
 *   objs:     [{ id, tipo, en, tam: [x, y, z], rot: [x, y, z] (radianes), mat, mueve }]
 *             tipo: caja | cilindro (eje y) | cilindroZ | esfera | aro (en el plano xy) | techo | cuna y corteza (tajada de 30°
 *             con la punta en `en` y el eje en +x) | anillo (eje z; usa R, r y largo)
 *   lineas:   [{ id, de, a, color, rotulo, en (dónde va el rótulo), oculta, grosor }]   se ven a través de los objetos
 *   regiones: [{ id, tris, mat | color }]   triángulos echados en el piso }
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
  const PI = Math.PI, rad = g => g * PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = {
    madera: '#d2b48c', maderaOsc: '#5a4a3e', regla: '#f3e3a8', tinta: '#33303a', cuaderno: '#6f86c4', papel: '#f7f4ec', lapiz: '#e8c33f', jebe: '#3b3d44',
    acero: '#b4bcc4', aceroOsc: '#565d66', marca: '#e8567c', mantel: '#efe9e1', vaso: '#a9d3e6', loza: '#f4f1ec', queso: '#f3cf6b', quesoB: '#f7e2a0', corteza: '#d6a261',
    aceituna: '#3a3b30', pisoGim: '#c9c5cf', espuma: '#8f9fd6', canto: '#f0d35e', carton: '#c9a97c', botella: '#8cc3dd', pasto: '#86ab62', comido: '#d3e58f',
    adobe: '#ecd9b8', teja: '#cf8b6d', vidrio: '#a9cfe0', lana: '#fbf8f2', piel: '#d9ab86', pista: '#e3b5a4',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 20 };
  const aEsc = (d, p) => p.map((v, i) => (v - d.centro[i]) * d.escala);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un objeto redondo en 3D: se gira con el dedo.';

  // ---------- Respaldo plano: la silueta de cada objeto, de atrás hacia adelante ----------
  const circ = (n, f) => Array.from({ length: n }, (_, i) => f(2 * PI * i / n));
  const FORMAS = {
    caja: () => { const o = []; for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) o.push([x, y, z]); return o; },
    cilindro: () => circ(16, a => [Math.cos(a) / 2, 0.5, Math.sin(a) / 2]).concat(circ(16, a => [Math.cos(a) / 2, -0.5, Math.sin(a) / 2])),
    cilindroZ: () => circ(16, a => [Math.cos(a) / 2, Math.sin(a) / 2, 0.5]).concat(circ(16, a => [Math.cos(a) / 2, Math.sin(a) / 2, -0.5])),
    esfera: () => [[0, 0.5, 0], [0, -0.5, 0]].concat(circ(12, a => [Math.cos(a) / 2, 0, Math.sin(a) / 2]), circ(12, a => [Math.cos(a) / 2, Math.sin(a) / 2, 0])),
    techo: () => [[0, 0.5, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5]],
    cuna: () => [0, 1].flatMap(y => [[0, y, 0]].concat([-15, -7, 0, 7, 15].map(g => [0.88 * Math.cos(rad(g)), y, 0.88 * Math.sin(rad(g))]))),
    corteza: () => [0, 1].flatMap(y => [-15, 0, 15].flatMap(g => [0.88, 1].map(r => [r * Math.cos(rad(g)), y, r * Math.sin(rad(g))]))),
  };
  FORMAS.aro = FORMAS.cilindroZ;
  function rotar(p, r) { // como three.js, orden XYZ: primero z, después y, después x
    let [x, y, z] = p; const [a, b, c] = r || [0, 0, 0];
    [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x, y, z];
  }
  const tamDe = o => (o.tipo === 'anillo' ? [2 * o.R, 2 * o.R, o.largo] : o.tam);
  const puntos = o => { const s = tamDe(o); return (FORMAS[o.tipo] || FORMAS.cilindroZ)().map(p => rotar(p.map((v, i) => v * s[i]), o.rot).map((v, i) => v + o.en[i])); };
  function envolvente(l) {
    const P = l.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const mitad = L => { const o = []; for (const p of L) { while (o.length > 1 && cruz(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); };
    return mitad(P).concat(mitad(P.slice().reverse()));
  }
  const n = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const css = c => (VAR[c] ? `var(--${c}, ${VAR[c]})` : OBJ[c] || 'currentColor');
  const PISOS = /^(mesa|mantel|pasto|piso)$/;
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 72, q3 = p => girar(aEsc(d, p), v.giro, v.inclinacion), p2 = p => { const q = q3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pol = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' '), out = [];
    const forma1 = o => `<polygon class="kit-objeto" data-prueba="1" points="${pol(envolvente(puntos(o).map(p2)))}" fill="${css(o.mat)}" stroke="currentColor" stroke-opacity="0.4" stroke-width="0.7"/>`;
    d.objs.filter(o => PISOS.test(o.id)).forEach(o => out.push(forma1(o)));
    lista(d.regiones).forEach(g => out.push(`<path class="kit-region" d="${g.tris.map(t => 'M' + t.map(p2).map(p => `${n(p[0])} ${n(p[1])}`).join('L') + 'Z').join('')}" fill="${css(g.color || g.mat)}"/>`));
    d.objs.filter(o => !PISOS.test(o.id)).map(o => [q3(o.en)[2], o]).sort((a, b) => a[0] - b[0]).forEach(([, o]) => out.push(forma1(o)));
    lista(d.lineas).filter(l => !l.oculta).forEach(l => {
      const a = p2(l.de), b = p2(l.a), t = p2(l.en || l.a);
      out.push(`<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${css(l.color)}" stroke-width="3" stroke-linecap="round"/>`);
      if (l.rotulo) out.push(`<text x="${n(t[0])}" y="${n(t[1])}" text-anchor="middle" fill="${css(l.color)}" font-size="13" font-weight="700">${esc(l.rotulo)}</text>`);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }
  const forma = d => JSON.stringify([d.escena, d.objs.map(o => o.id), lista(d.lineas).map(l => l.id), lista(d.regiones).map(g => g.id)]);
  const mallas = d => d.objs.length + lista(d.lineas).length + lista(d.regiones).length;

  // Rótulos que se pisan: el de más arriba sube hasta quedar libre. Cajas { x, y, w, h } en píxeles; devuelve la y de cada una.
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

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.escena,
    distancia: d => d.distancia || 7.6,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : OBJ[c] || tinta);
      const sector = (r0, r1) => { const s = new T.Shape(), g = [-15, -7.5, 0, 7.5, 15].map(rad); if (r0) g.forEach((a, i) => s[i ? 'lineTo' : 'moveTo'](r0 * Math.cos(a), r0 * Math.sin(a))); else s.moveTo(0, 0); g.slice().reverse().forEach(a => s.lineTo(r1 * Math.cos(a), r1 * Math.sin(a))); const G = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); G.rotateX(-PI / 2); return G; };
      const tubo = o => { const L = o.largo / 2, k = d.escala, P = [[o.r, -L], [o.R, -L], [o.R, L], [o.r, L], [o.r, -L]].flatMap((p, i, a) => (i && i < a.length - 1 ? [p, p] : [p])); const G = new T.LatheGeometry(P.map(p => new T.Vector2(p[0] * k, p[1] * k)), h.SEG); G.rotateX(PI / 2); return G; };
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cilindro: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG),
        cilindroZ: () => { const G = new T.CylinderGeometry(0.5, 0.5, 1, h.SEG); G.rotateX(PI / 2); return G; },
        esfera: () => new T.SphereGeometry(0.5, 16, 10), aro: () => new T.TorusGeometry(0.42, 0.08, 10, h.SEG * 2),
        techo: () => { const G = new T.CylinderGeometry(0, Math.SQRT1_2, 1, 4, 1); G.rotateY(PI / 4); return G; }, cuna: () => sector(0, 0.88), corteza: () => sector(0.88, 1),
      };
      const hechas = {}, vivos = { objs: [], lineas: [], regiones: [], tubo };
      for (const o of d.objs) {
        const G = o.tipo === 'anillo' ? tubo(o) : (hechas[o.tipo] = hechas[o.tipo] || GEO[o.tipo]());
        const m = new T.Mesh(G, h.material(color(o.mat), o.tipo === 'anillo' ? { side: T.DoubleSide } : undefined));
        m.userData.texto = alt(d); grupo.add(m); vivos.objs.push(m);
      }
      for (const g of lista(d.regiones)) { const m = new T.Mesh(new T.BufferGeometry(), h.material(color(g.color || g.mat), { side: T.DoubleSide })); m.frustumCulled = false; grupo.add(m); vivos.regiones.push(m); }
      for (const l of lista(d.lineas)) {
        const m = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 1, 10), h.material(color(l.color)));
        m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; m.frustumCulled = false; grupo.add(m);
        const pos = new T.Vector3(...aEsc(d, l.en || l.a));
        vivos.lineas.push({ m, pos, el: l.rotulo !== '' || l.id === 'L' ? h.etiqueta(pos, l.rotulo || ' ', l.color ? { color: l.color } : {}) : null });
      }
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían (también al girar).
      vivos.objs[0].onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight; if (!W || !H) return;
        const ro = vivos.lineas.filter(l => l.el && l.ver), nd = [];
        const cs = ro.map((q, i) => {
          const w = q.el.offsetWidth || 20, alto = q.el.offsetHeight || 20, v = nd[i] = grupo.localToWorld(q.pos.clone()).project(camara);
          return { x: Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, (v.x + 1) / 2 * W)), y: Math.max(alto / 2 + 2, Math.min(H - alto / 2 - 2, (1 - v.y) / 2 * H)), w, h: alto };
        });
        separar(cs).forEach((y, i) => {
          if (Math.abs(y - cs[i].y) < 0.5) { h.moverEtiqueta(ro[i].el, ro[i].pos); return; }
          nd[i].y = 1 - 2 * y / H; h.moverEtiqueta(ro[i].el, grupo.worldToLocal(nd[i].unproject(camara)));
        });
      };
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h, true);
      return { tocables: vivos.objs, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d, e, h, todo) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = d.escala, V = p => new T.Vector3(...aEsc(d, p));
      d.objs.forEach((o, i) => {
        if (!todo && !o.mueve) return;
        const m = q.objs[i]; m.position.copy(V(o.en)); if (o.rot) m.rotation.set(...o.rot);
        if (o.tipo === 'anillo') {
          m.visible = o.R - o.r > 0.03;
          const c = `${o.R.toFixed(2)}`; if (!todo && m.userData.c !== c && m.visible) { m.geometry.dispose(); m.geometry = q.tubo(o); } m.userData.c = c;
        } else m.scale.set(o.tam[0] * k, o.tam[1] * k, o.tam[2] * k);
      });
      lista(d.regiones).forEach((g, i) => {
        const m = q.regiones[i]; if (m.userData.n === g.tris.length) return; m.userData.n = g.tris.length;
        m.visible = g.tris.length > 0; if (!m.visible) return;
        const P = g.tris.flatMap(([a, b, c]) => ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0 ? [a, b, c] : [a, c, b])).map(V);
        m.geometry.dispose(); m.geometry = new T.BufferGeometry().setFromPoints(P); m.geometry.computeVertexNormals();
      });
      lista(d.lineas).forEach((l, i) => {
        const w = q.lineas[i], a = V(l.de), v = V(l.a).sub(a), L = v.length();
        w.m.visible = !l.oculta && L > 1e-4; w.ver = !l.oculta && !!l.rotulo;
        if (w.m.visible) { w.m.position.copy(a).addScaledVector(v, 0.5); w.m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); w.m.scale.set(l.grosor || 1, L, l.grosor || 1); }
        if (!w.el) return;
        w.el.style.visibility = w.ver ? '' : 'hidden'; w.pos.copy(V(l.en || l.a));
        if (w.ver) h.moverEtiqueta(w.el, w.pos, l.rotulo);
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'geo-redondos-3d', dibujar, alt, montar, girar, forma, mallas, separar, OBJ, VAR };
});
