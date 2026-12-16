/*
 * Pieza «quim-reactor-3d» (Mesa 1.0, 15 dic 2026, docs/3d.md): una caja transparente con moléculas de dos reactivos que
 * reaccionan en cámara lenta, paquete por paquete; al final, lo que sobra queda con un halo. Se gira con el dedo, y
 * tocar una molécula dice qué es y en qué está. La caja está cerrada sobre una balanza que marca siempre lo mismo (idea
 * tomada de la pieza quim-recipiente-3d de un intento anterior, 15 dic). Va sobre la base común nucleo/kit/vivo3d.js.
 *
 * Afirmación de la figura: las moléculas enteras que se ven son las que cuenta la lectura (cuántas quedan de cada
 * reactivo y cuántas se formaron); los átomos no se crean ni se pierden, solo se reacomodan. Las cuentas y las
 * posiciones en cada instante las calcula nucleo/quimica3d.js (reactor, regla 1); la pieza solo las dibuja. Girar no
 * cambia nada. Las bolitas son un modelo: su tamaño no es real (el alt lo dice).
 *
 * datos = {
 *   caja:      L (la caja va de −L a L en los tres ejes),
 *   formas:    { H2O: [['O', [x, y, z]], ['H', …], …], … },   // átomos de cada molécula, en su marco propio
 *   radios:    { H: 0.12, O: 0.18, … },
 *   nombres:   { H2O: 'agua', … },
 *   moleculas: [{ id, f: 'H2O', pos: [x, y, z], giro: [a, b, c] (rad, orden XYZ), escala: 0..1,
 *                 estado: 'reactivo' | 'reacciona' | 'nace' | 'producto' | 'sobra' }],
 *   rotulos:   [{ texto, de: id }],    // un rótulo por sustancia, sobre la molécula `de`
 *   especies:  ['CH4', 'O2', 'CO2', 'H2O'],  // las fórmulas de la ecuación: qué elementos lleva la escena
 *   masa:      '136 u',                // lo que marca la balanza bajo la caja (el motor: siempre lo mismo, caja cerrada)
 *   r, h, x,   // la ecuación y cuántas moléculas de cada reactivo (para saber cuándo rearmar)
 *   alt,
 * }
 * Colores: los átomos con la paleta de elementos (nucleo/elementos.js), nunca con un color de variable («un dibujo es de
 * partículas o de variables, nunca de los dos», docs/etapa2/decisiones.md); los rótulos y el halo, en tinta.
 *
 * Presupuesto (docs/3d.md): una InstancedMesh por elemento y otra para los halos, más la caja y la balanza: 7 mallas; a lo sumo
 * unos 80 átomos de 168 triángulos (14 × 10 caras; 10 × 7 en modo ahorro).
 * Animación (docs/3d.md §6): forma(datos) depende solo de la ecuación, de cuántas moléculas hay y de qué rótulos se
 * ven; mover reescribe las matrices de cada átomo y lleva los rótulos a su molécula, sin rearmar la escena.
 *
 * Respaldo (dibujar): la misma caja proyectada desde la vista de partida, con un círculo por átomo (de atrás hacia
 * adelante). Se usa mientras carga three.js, sin WebGL 2, en Node y en las miniaturas de la colección.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VISTA = { giro: 28, inclinacion: 18 };
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  const HALO = 0.56, SOBRE = 0.56;                      // radio del halo y altura del rótulo sobre su molécula

  // Gira un vector como el grupo de three.js con rotation.set(a, b, c, 'XYZ'): primero z, después y, al final x.
  function euler(p, a, b, c) {
    let [x, y, z] = p;
    [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x, y, z];
  }
  // La vista: el mismo giro que vivo3d da al grupo (inclinación en x, giro en y).
  const girar = (p, giro, inc) => euler(p, rad(inc || 0), rad(giro || 0), 0);
  // Centro de cada átomo de una molécula, en la caja.
  const atomosDe = (d, m) => (d.formas[m.f] || []).map(([e, q]) => {
    const g = euler(q, m.giro[0], m.giro[1], m.giro[2]);
    return { e, p: g.map((z, i) => m.pos[i] + z * m.escala), r: (d.radios[e] || 0.15) * m.escala };
  });
  const alt = d => d.alt || 'Caja con moléculas que reaccionan.';
  const nota = (d, m) => {
    if (!m) return '';
    const n = `${bonita(m.f)}: ${(d.nombres && d.nombres[m.f]) || bonita(m.f)}.`;
    return { reactivo: `${n} Reactivo: todavía no reacciona.`, reacciona: `${n} Reactivo: está reaccionando ahora.`,
      nace: `${n} Producto: se está formando.`, producto: `${n} Producto de la reacción.`,
      sobra: `${n} Sobra: ya no tiene con qué reaccionar.` }[m.estado] || n;
  };

  // ---------- Respaldo plano ----------
  function plano(d) {
    const W = 320, H = 300, E = 62, v = VISTA;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const L = d.caja, vs = [-L, L], esquinas = [];
    for (const x of vs) for (const y of vs) for (const z of vs) esquinas.push([x, y, z]);
    const aristas = [];
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
      const dif = esquinas[i].filter((z, k) => z !== esquinas[j][k]).length;
      if (dif === 1) aristas.push([p2(esquinas[i]), p2(esquinas[j])]);
    }
    const atomos = [], halos = [];
    for (const m of d.moleculas) {
      for (const a of atomosDe(d, m)) if (a.r > 0.005) atomos.push({ e: a.e, c: p2(a.p), r: a.r * E });
      if (m.estado === 'sobra') halos.push({ c: p2(m.pos), r: HALO * E });
    }
    atomos.sort((a, b) => a.c[2] - b.c[2]);
    const rotulos = d.rotulos.map(x => { const m = d.moleculas.find(y => y.id === x.de); return m ? { texto: x.texto, c: p2([m.pos[0], m.pos[1] + SOBRE, m.pos[2]]) } : null; }).filter(Boolean);
    const B = L + 0.25, yb = -L - 0.08;
    const balanza = [[-B, yb, -B], [B, yb, -B], [B, yb, B], [-B, yb, B]].map(p2);
    const masa = d.masa ? { texto: `Balanza: ${d.masa}`, c: p2([0, yb - 0.32, B]) } : null;
    return { W, H, aristas, atomos, halos, rotulos, balanza, masa };
  }
  function dibujar(d) {
    const pl = plano(d), k = x => Math.round(x * 10) / 10;
    const fondo = e => { try { return El.color(e, 'claro'); } catch (err) { return '#6b5f78'; } };
    const ar = pl.aristas.map(([a, b]) => `<line x1="${k(a[0])}" y1="${k(a[1])}" x2="${k(b[0])}" y2="${k(b[1])}"/>`).join('');
    const at = pl.atomos.map(a => `<circle cx="${k(a.c[0])}" cy="${k(a.c[1])}" r="${k(a.r)}" fill="var(--el-${a.e}, ${fondo(a.e)})" stroke="currentColor" stroke-opacity="0.35" class="kit-atomo kit-el-${a.e}"/>`).join('');
    const ha = pl.halos.map(x => `<circle cx="${k(x.c[0])}" cy="${k(x.c[1])}" r="${k(x.r)}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3" class="kit-halo"/>`).join('');
    const ba = `<polygon points="${pl.balanza.map(c => `${k(c[0])},${k(c[1])}`).join(' ')}" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.5" class="kit-balanza"/>`;
    const ma = pl.masa ? `<text x="${k(pl.masa.c[0])}" y="${k(pl.masa.c[1])}" font-size="14" font-weight="700" fill="currentColor" text-anchor="middle" class="kit-masa">${pl.masa.texto}</text>` : '';
    const ro = pl.rotulos.map(x => `<text x="${k(x.c[0])}" y="${k(x.c[1])}" font-size="14" font-weight="700" fill="currentColor" text-anchor="middle" paint-order="stroke" stroke="var(--card, #fffaf6)" stroke-width="3">${x.texto}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + ba + ma + `<g class="kit-caja" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2">${ar}</g><g class="kit-atomos">${at}</g><g class="kit-halos">${ha}</g><g class="kit-rotulos">${ro}</g></svg>`;
  }

  // ---------- En vivo, sobre la base común ----------
  // Escribe la matriz de cada átomo y de cada halo; guarda qué molécula es cada instancia (para tocar).
  function colocar(T, u, d, h) {
    const m4 = new T.Matrix4(), mol = new T.Matrix4(), off = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
    const usados = {};
    for (const k of Object.keys(u.atomos)) { usados[k] = 0; u.ids[k] = []; }
    u.ids.halo = []; let nh = 0;
    for (const m of d.moleculas) {
      if (m.escala <= 0.005) continue;
      e.set(m.giro[0], m.giro[1], m.giro[2], 'XYZ'); q.setFromEuler(e); s.setScalar(m.escala); p.set(m.pos[0], m.pos[1], m.pos[2]);
      mol.compose(p, q, s);
      for (const [el, o] of d.formas[m.f] || []) {
        const im = u.atomos[el]; if (!im || usados[el] >= im.instanceMatrix.count) continue;
        off.makeTranslation(o[0], o[1], o[2]); m4.multiplyMatrices(mol, off);
        im.setMatrixAt(usados[el], m4); u.ids[el].push(m.id); usados[el]++;
      }
      if (m.estado === 'sobra' && nh < u.halo.instanceMatrix.count) { m4.makeTranslation(m.pos[0], m.pos[1], m.pos[2]); u.halo.setMatrixAt(nh, m4); u.ids.halo.push(m.id); nh++; }
    }
    for (const [el, im] of Object.entries(u.atomos)) { im.count = usados[el]; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); }
    u.halo.count = nh; u.halo.instanceMatrix.needsUpdate = true; u.halo.computeBoundingSphere();
    for (const r of u.rotulos) {
      const x = d.rotulos.find(y => y.texto === r.texto), m = x && d.moleculas.find(y => y.id === x.de);
      if (m) h.moverEtiqueta(r.el, new T.Vector3(m.pos[0], m.pos[1] + SOBRE, m.pos[2]));
    }
    u.datos = d;
  }
  const forma = d => JSON.stringify([d.r, d.h, d.x, d.rotulos.map(r => r.texto)]);
  const SPEC = {
    plano: d => dibujar(d),
    vista: () => VISTA,
    clave: () => 'reactor',                       // cambiar la ecuación o las cantidades no mueve la cámara
    forma,
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.reactor);
      if (!piv) return false;
      colocar(T, piv.userData, d, h);
      return true;
    },
    distancia: 9.2, distMin: 4.5, distMax: 15,
    tocar(o, hit) {
      const u = o && o.userData && o.userData.dueno;
      if (!u || !hit || hit.instanceId === undefined) return '';
      const id = (u.ids[o.userData.clave] || [])[hit.instanceId];
      return nota(u.datos, u.datos.moleculas.find(m => m.id === id));
    },
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const colorDe = el => { try { return El.color(el, h.oscuro() ? 'oscuro' : 'claro'); } catch (err) { return h.oscuro() ? '#c9bfd6' : '#6b5f78'; } };
      const piv = new T.Group(); grupo.add(piv);
      const u = piv.userData = { reactor: true, atomos: {}, ids: {}, rotulos: [], datos: d };
      // La caja: aristas y un vidrio muy tenue.
      const L = d.caja, caja = new T.BoxGeometry(2 * L, 2 * L, 2 * L);
      piv.add(new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.5 })));
      piv.add(new T.Mesh(caja, h.material(tinta, { transparent: true, opacity: 0.05, depthWrite: false, side: T.BackSide })));
      // La balanza: un plato bajo la caja y su pie; el rótulo dice lo que marca (en tinta: es la lectura del aparato).
      const plato = new T.Mesh(new T.BoxGeometry(2 * L + 0.5, 0.1, 2 * L + 0.5), h.material(h.oscuro() ? '#5a5066' : '#d9d0c7'));
      plato.position.y = -L - 0.08; piv.add(plato);
      const pie = new T.Mesh(new T.BoxGeometry(1.4, 0.32, 1.4), h.material(h.oscuro() ? '#433a4f' : '#bdb2a7'));
      pie.position.y = -L - 0.29; piv.add(pie);
      if (d.masa) u.masa = h.etiqueta(new T.Vector3(0, -L - 0.4, L + 0.25), `Balanza: ${d.masa}`);
      // Cuántos átomos de cada elemento pueden verse a la vez: todas las moléculas de reactivo y otras tantas de producto
      // (cada paquete deja menos moléculas de las que gasta).
      const cupo = {}, n = (d.h || 0) + (d.x || 0);
      // Solo los elementos de esta ecuación (d.especies): una InstancedMesh por elemento, de 2 a 3 por reacción.
      const usadas = d.especies || Object.keys(d.formas);
      for (const f of usadas) for (const [el] of d.formas[f]) cupo[el] = 0;
      for (const f of usadas) { const c = {}; for (const [el] of d.formas[f]) c[el] = (c[el] || 0) + 1; for (const el of Object.keys(c)) cupo[el] = Math.max(cupo[el], c[el]); }
      const seg = h.ahorro ? 10 : 14, tocables = [];
      for (const el of Object.keys(cupo)) {
        if (!d.moleculas.length && !n) continue;
        const im = new T.InstancedMesh(new T.SphereGeometry(d.radios[el] || 0.15, seg, Math.round(seg * 0.7)), h.material(colorDe(el)), Math.max(1, 2 * n * cupo[el]));
        im.frustumCulled = false; im.userData = { dueno: u, clave: el };
        piv.add(im); u.atomos[el] = im; tocables.push(im);
      }
      u.halo = new T.InstancedMesh(new T.SphereGeometry(HALO, seg, Math.round(seg * 0.7)), h.material(tinta, { transparent: true, opacity: 0.16, depthWrite: false }), Math.max(1, n));
      u.halo.frustumCulled = false; u.halo.userData = { dueno: u, clave: 'halo' };
      piv.add(u.halo); tocables.push(u.halo);
      for (const r of d.rotulos) u.rotulos.push({ texto: r.texto, el: h.etiqueta(new T.Vector3(0, 0, 0), r.texto) });
      colocar(T, u, d, h);
      return { tocables, aria: alt(d) };
    },
  };
  // montar(el, { alTocar }) → { actualizar(datos, estado), acercar(f), inicio(), soltar(), enVivo } (nucleo/kit/vivo3d.js).
  // La nota de la última molécula tocada se borra cuando el alumno cambia la ecuación o las cantidades (segunda vuelta,
  // 16 dic: quedaba a la vista y hablaba de una molécula que ya no estaba). Los cuadros de la animación no la borran.
  const montar = (el, op) => {
    const c = Kit.vivo3d.montar(el, SPEC, op);
    let antes = null;
    const actualizar = c.actualizar;
    c.actualizar = (d, e) => {
      const k = JSON.stringify([d.r, d.h, d.x]);
      if (antes !== null && k !== antes && el.querySelector) { const n = el.querySelector('.kit-3d-nota'); if (n) n.textContent = ''; }
      antes = k;
      return actualizar(d, e);
    };
    return c;
  };

  return { id: 'quim-reactor-3d', dibujar, alt, montar, plano, girar, euler, nota, forma, spec: SPEC };
});
