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
 *                 estado: 'reactivo' | 'reacciona' | 'nace' | 'producto' | 'sobra', destello?: 0..1 }],
 *   rotulos:   [{ clave, texto, de: id }],   // uno por sustancia («2 CH₄», «2 H₂ sobran»), sobre la molécula `de`
 *   especies:  ['CH4', 'O2', 'CO2', 'H2O'],  // las fórmulas de la ecuación: qué elementos lleva la escena
 *   masa:      '136 u',                // lo que marca la balanza bajo la caja (el motor: siempre lo mismo, caja cerrada)
 *   r, h, x,   // la ecuación y cuántas moléculas de cada reactivo (para saber cuándo rearmar)
 *   alt,
 * }
 * Colores: los átomos con la paleta de elementos (nucleo/elementos.js), nunca con un color de variable («un dibujo es de
 * partículas o de variables, nunca de los dos», docs/etapa2/decisiones.md); el halo y la balanza, en tinta. Los rótulos
 * de las sustancias llevan el número de la lectura y su color (c-f, cantidad de partículas): son texto, no partículas.
 *
 * Vida y atmósfera (tercera vuelta, 17 dic, con los skills de color, motion y aprendizaje multimedia): la atmósfera común
 * (ambiente: luz de estudio, brillo, entrada, inercia); un banco de laboratorio de azulejos con la sombra de la balanza
 * pintada (CanvasTexture), que se funde con el fondo; vidrio con reflejo en los bordes de cada cara; átomos un 20 % más
 * grandes con un emisivo del 15 % de su color; el producto recién formado destella (crece 30 % y se aclara, 0,3 s del
 * reloj de la escena: lo calcula el motor) y el reactivo que se gasta se apaga hacia el fondo mientras se encoge. La
 * balanza se queda quieta. En ahorro o con movimiento reducido: sin destello, sin desvanecido y sin reflejo (ahorro).
 *
 * Presupuesto (docs/3d.md): una InstancedMesh por elemento y otra para los halos, más la caja (aristas, vidrio y reflejo),
 * la balanza y el banco: unas 10 mallas; a lo sumo 72 átomos a la vez, de 168 triángulos (12 × 8 caras; 10 × 7 en ahorro).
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
  const HALO = 0.66, SOBRE = 0.66;                      // radio del halo y altura del rótulo sobre su molécula
  // Vida (tercera vuelta, 17 dic): cuánto crece y se aclara el producto al destellar, cuánto se apaga el reactivo que se
  // gasta y cuánto brilla cada átomo con su propio color.
  const LATE = 0.3, BRILLA = 0.45, FUNDE = 0.6, EMISIVO = 0.15;
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El mundo, en tonos de la cáscara (docs/diseno.md); nada de esto es color de variable ni de elemento.
  const MUNDO = {
    claro: { fondo: '#f6efe9', azulejo: '#ece2d9', junta: '#dccfc3', sombra: '52,36,58', arista: '#5b4d68', aristaA: 0.55,
      vidrio: '#e9eef3', vidrioA: 0.10, reflejoA: 0.85, plato: '#d8d2cd', pie: '#b9aea4' },
    oscuro: { fondo: '#2c2238', azulejo: '#3a3048', junta: '#2a2235', sombra: '8,4,14', arista: '#d8cfe4', aristaA: 0.5,
      vidrio: '#c9c2d6', vidrioA: 0.07, reflejoA: 0.4, plato: '#4d455c', pie: '#3a3347' },
  };
  const BANCO = 11;                                      // lado del banco (u de la escena); se desvanece antes del borde
  // Banco: azulejos con junta, la sombra suave de la balanza al centro y un borde que se funde con el fondo. `mancha`:
  // radio de la sombra, en fracción del lado.
  function texturaBanco(T, M, mancha) {
    const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), paso = n / 11;
    g.fillStyle = M.azulejo; g.fillRect(0, 0, n, n);
    g.strokeStyle = M.junta; g.lineWidth = 2;
    for (let k = -5.5; k <= 5.5; k++) { const z = n / 2 + k * paso; g.beginPath(); g.moveTo(z, 0); g.lineTo(z, n); g.moveTo(0, z); g.lineTo(n, z); g.stroke(); }
    const s = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n * mancha * 0.75);
    s.addColorStop(0, `rgba(${M.sombra},0.32)`); s.addColorStop(0.55, `rgba(${M.sombra},0.16)`); s.addColorStop(1, `rgba(${M.sombra},0)`);
    g.fillStyle = s; g.fillRect(0, 0, n, n);
    // El borde se va: el banco no tiene esquinas a la vista (sería un objeto más que mirar).
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(n / 2, n / 2, n * 0.16, n / 2, n / 2, n / 2);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.6, 'rgba(0,0,0,0.75)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, n, n);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  }
  // Reflejo del vidrio: una franja ancha y suave y otra fina, cerca del borde izquierdo de cada cara, y un filo claro
  // en el derecho. Van por fuera de la zona donde viven las moléculas (el centro de la cara), para no lavar su color.
  let reflejoTex = null;
  function texturaReflejo(T) {
    if (reflejoTex) return reflejoTex;
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d');
    const franja = (x0, x1, inclina, a) => {
      g.save(); g.beginPath(); g.moveTo(x0, n); g.lineTo(x0 + inclina, 0); g.lineTo(x1 + inclina, 0); g.lineTo(x1, n); g.closePath(); g.clip();
      const gr = g.createLinearGradient(x0, 0, x1 + inclina, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, n, n); g.restore();
    };
    franja(n * 0.015, n * 0.075, n * 0.04, 0.7);
    franja(n * 0.09, n * 0.11, n * 0.04, 0.55);
    franja(n * 0.93, n * 0.975, 0, 0.45);
    reflejoTex = new T.CanvasTexture(cv); reflejoTex.colorSpace = T.SRGBColorSpace;
    return reflejoTex;
  }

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
  // Dónde va cada rótulo: sobre su molécula; si dos quedan encimados vistos desde la vista de partida, el de arriba
  // sube lo justo (revisión del 22 dic: «5 CH₄ sobran» tapaba «1 CO₂» en el celular). A 360 px un rótulo mide unos
  // 0,5 de alto y 0,22 por letra de ancho, en unidades de la escena. Solo dibujo: no cambia ninguna cuenta.
  function lugaresRotulos(d) {
    const ls = d.rotulos.map(x => { const m = d.moleculas.find(y => y.id === x.de); return m ? { clave: x.clave || x.texto, texto: x.texto, pos: [m.pos[0], m.pos[1] + SOBRE, m.pos[2]] } : null; }).filter(Boolean);
    const ancho = t => 0.3 + 0.22 * t.length, ci = Math.cos(rad(VISTA.inclinacion));
    const enVista = l => { const q = girar(l.pos, VISTA.giro, VISTA.inclinacion); return [q[0], q[1]]; };
    const orden = ls.slice().sort((a, b) => enVista(a)[1] - enVista(b)[1]);
    for (let i = 1; i < orden.length; i++) for (let j = 0; j < i; j++) {
      const a = enVista(orden[j]), b = enVista(orden[i]);
      if (Math.abs(a[0] - b[0]) < (ancho(orden[j].texto) + ancho(orden[i].texto)) / 2 && b[1] - a[1] < 0.58) orden[i].pos[1] += (0.58 - (b[1] - a[1])) / ci;
    }
    return ls;
  }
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
    const W = 320, H = 300, E = Math.round(62 * 1.6 / d.caja), v = VISTA;    // la caja ocupa lo mismo aunque crezca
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
    const c = new T.Color(), usados = {};
    const extras = !h.ahorro && !reducido();
    for (const k of Object.keys(u.atomos)) { usados[k] = 0; u.ids[k] = []; }
    u.ids.halo = []; let nh = 0;
    for (const m of d.moleculas) {
      if (m.escala <= 0.005) continue;
      // Destello (el producto recién entero late una vez) y desvanecido (el reactivo que se gasta se apaga hacia el
      // fondo mientras se encoge): solo dibujo, sin cambiar qué se ve ni cuántas hay; ni en ahorro ni con movimiento reducido.
      const late = extras ? (m.destello || 0) : 0, apaga = extras && m.estado === 'reacciona' && m.escala < 1 ? FUNDE * (1 - m.escala) : 0;
      e.set(m.giro[0], m.giro[1], m.giro[2], 'XYZ'); q.setFromEuler(e); s.setScalar(m.escala * (1 + LATE * late)); p.set(m.pos[0], m.pos[1], m.pos[2]);
      mol.compose(p, q, s);
      for (const [el, o] of d.formas[m.f] || []) {
        const im = u.atomos[el]; if (!im || usados[el] >= im.instanceMatrix.count) continue;
        off.makeTranslation(o[0], o[1], o[2]); m4.multiplyMatrices(mol, off);
        im.setMatrixAt(usados[el], m4);
        c.copy(u.colores[el]); if (apaga) c.lerp(u.fondo, apaga); if (late) c.lerp(u.blanco, BRILLA * late);
        im.setColorAt(usados[el], c);
        u.ids[el].push(m.id); usados[el]++;
      }
      if (m.estado === 'sobra' && nh < u.halo.instanceMatrix.count) { m4.makeTranslation(m.pos[0], m.pos[1], m.pos[2]); u.halo.setMatrixAt(nh, m4); u.ids.halo.push(m.id); nh++; }
    }
    for (const [el, im] of Object.entries(u.atomos)) { im.count = usados[el]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); }
    u.halo.count = nh; u.halo.instanceMatrix.needsUpdate = true; u.halo.computeBoundingSphere();
    const lugares = lugaresRotulos(d);
    for (const r of u.rotulos) {
      const x = lugares.find(y => y.clave === r.clave);
      if (x) h.moverEtiqueta(r.el, new T.Vector3(x.pos[0], x.pos[1], x.pos[2]), x.texto);
    }
    u.datos = d;
  }
  // Los rótulos se rearman solo si aparece o se va una sustancia; su número cambia en mover (moverEtiqueta).
  const forma = d => JSON.stringify([d.r, d.h, d.x, d.rotulos.map(r => r.clave || r.texto)]);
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
    distancia: 10.4, distMin: 4.5, distMax: 15,
    // Atmósfera común (nucleo/kit/ambiente3d.js): luz de estudio, brillo, entrada y giro con inercia. Sin la sombra de
    // contacto de la base: el banco de laboratorio trae la suya, pintada debajo de la balanza.
    ambiente: { suelo: false },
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
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'];
      u.colores = {}; u.fondo = new T.Color(M.fondo); u.blanco = new T.Color('#ffffff');
      // El mundo (tercera vuelta, 17 dic): un banco de laboratorio de azulejos que se pierde hacia el fondo, con la sombra
      // de la balanza pintada. Tonos de la cáscara, sin color de variable ni de elemento: acompaña y no compite.
      const L = d.caja, yBanco = -L - 0.45;
      const banco = new T.Mesh(new T.PlaneGeometry(BANCO, BANCO), new T.MeshBasicMaterial({ map: texturaBanco(T, M, (2 * L + 0.9) / BANCO), transparent: true, depthWrite: false }));
      banco.rotation.x = -Math.PI / 2; banco.position.y = yBanco; banco.renderOrder = -2; banco.raycast = () => {};
      piv.add(banco);
      // La caja: aristas, el vidrio por dentro (muy tenue) y por fuera un reflejo en diagonal, que dice «vidrio» sin tapar
      // las moléculas (es casi transparente donde no hay reflejo).
      const caja = new T.BoxGeometry(2 * L, 2 * L, 2 * L);
      piv.add(new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: M.aristaA })));
      piv.add(new T.Mesh(caja, h.material(M.vidrio, { transparent: true, opacity: M.vidrioA, depthWrite: false, side: T.BackSide })));
      if (!h.ahorro) {
        const reflejo = new T.Mesh(caja, new T.MeshBasicMaterial({ map: texturaReflejo(T), transparent: true, opacity: M.reflejoA, depthWrite: false }));
        reflejo.renderOrder = 2; reflejo.raycast = () => {}; piv.add(reflejo);
      }
      // La balanza: un plato de metal bajo la caja y su pie; el rótulo dice lo que marca (en tinta: es la lectura del
      // aparato). Se queda quieta: lo que marca no cambia, y nada en ella llama la atención.
      const plato = new T.Mesh(new T.BoxGeometry(2 * L + 0.5, 0.1, 2 * L + 0.5), h.material(M.plato, h.ahorro ? {} : { shininess: 90 }));
      plato.position.y = -L - 0.08; piv.add(plato);
      const pie = new T.Mesh(new T.BoxGeometry(1.4, 0.32, 1.4), h.material(M.pie));
      pie.position.y = -L - 0.29; piv.add(pie);
      if (d.masa) u.masa = h.etiqueta(new T.Vector3(0, -L - 0.4, L + 0.25), `Balanza: ${d.masa}`);
      // Cuántos átomos de cada elemento pueden verse a la vez: todas las moléculas de reactivo y otras tantas de producto
      // (cada paquete deja menos moléculas de las que gasta).
      const cupo = {}, n = (d.h || 0) + (d.x || 0);
      // Solo los elementos de esta ecuación (d.especies): una InstancedMesh por elemento, de 2 a 3 por reacción.
      const usadas = d.especies || Object.keys(d.formas);
      for (const f of usadas) for (const [el] of d.formas[f]) cupo[el] = 0;
      for (const f of usadas) { const c = {}; for (const [el] of d.formas[f]) c[el] = (c[el] || 0) + 1; for (const el of Object.keys(c)) cupo[el] = Math.max(cupo[el], c[el]); }
      const seg = h.ahorro ? 10 : 12, tocables = [];
      for (const el of Object.keys(cupo)) {
        if (!d.moleculas.length && !n) continue;
        // El color va por átomo (instanceColor, para el destello y el desvanecido); el material es blanco y brilla un poco
        // con su propio color (emisivo al 15 %), para que el elemento se lea también en la cara a la sombra.
        u.colores[el] = new T.Color(colorDe(el));
        const im = new T.InstancedMesh(new T.SphereGeometry(d.radios[el] || 0.15, seg, Math.round(seg * 0.7)),
          h.material('#ffffff', { emissive: u.colores[el].clone().multiplyScalar(EMISIVO) }), Math.max(1, 2 * n * cupo[el]));
        im.frustumCulled = false; im.userData = { dueno: u, clave: el };
        piv.add(im); u.atomos[el] = im; tocables.push(im);
      }
      u.halo = new T.InstancedMesh(new T.SphereGeometry(HALO, seg, Math.round(seg * 0.7)), h.material(tinta, { transparent: true, opacity: 0.16, depthWrite: false }), Math.max(1, n));
      u.halo.frustumCulled = false; u.halo.userData = { dueno: u, clave: 'halo' };
      piv.add(u.halo); tocables.push(u.halo);
      // Rótulos con el número de la lectura y su color (c-f, cantidad de partículas): «2 CH₄» arriba y abajo es lo mismo.
      // El tinte del fondo baja del 14 % (kit.css) al 8 %: en tema oscuro, con 14 %, el violeta quedaba en 4,49:1; con 8 %, 4,98:1.
      for (const r of d.rotulos) {
        const el = h.etiqueta(new T.Vector3(0, 0, 0), r.texto, { color: 'c-f' });
        if (el && el.style) el.style.background = 'linear-gradient(color-mix(in srgb,currentColor 8%,transparent),color-mix(in srgb,currentColor 8%,transparent)),var(--card,#fff)';
        u.rotulos.push({ clave: r.clave || r.texto, el });
      }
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

  return { id: 'quim-reactor-3d', dibujar, alt, montar, plano, girar, euler, nota, forma, lugaresRotulos, spec: SPEC };
});
