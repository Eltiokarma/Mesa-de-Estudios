/*
 * Pieza «rm-orden-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cuatro personas que se ubican, según pistas, en un
 * edificio de dos pisos, una fila de cine, una mesa redonda o una calle con casas en las dos aceras. No decide nada
 * (regla 1): los puestos, hacia dónde mira cada uno y qué pista se cumple vienen de nucleo/orden3d.js.
 *
 * datos = {
 *   caso: 'edificio' | 'butacas' | 'mesa' | 'calle', vista: { giro, inclinacion }, distancia, centro, todas
 *   personas: [{ nombre, puesto | null, en, giro }]   puestos: [{ n, en, giro, quien }]   pistas: [{ t, ok }]   alt
 * }
 * Colores, los de las mesas de la unidad: Ana en naranja (desde quien se mide) y la mano derecha de todos en turquesa
 * (hacia dónde se mide). Los demás visten tonos apagados y se reconocen por su nombre. Las pistas van escritas arriba,
 * con ✓ si se cumple, ✗ si no y ○ si falta ubicar a alguien. Objetos de prueba, armados con código (data-prueba).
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
  const rad = g => g * Math.PI / 180, K = 0.92;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e' };
  const OBJ = {
    piso: '#d8d2c8', pared: '#e6dccd', paredB: '#cfd6d8', losa: '#b9b2a8', baranda: '#6f747a', vidrio: '#b9d3e0', pasto: '#a9bd94', pista: '#6d6f75', raya: '#eee6d0',
    vereda: '#cdc7bd', tronco: '#7d6754', hoja: '#8aa87a', butaca: '#9c5a62', alfombra: '#7b6a78', telon: '#5d4a5a', pantalla: '#f3f0ea', madera: '#c9a272', maderaOsc: '#6a5444',
    plato: '#f6f2ea', piel: '#d9a684', pelo: '#3a2f33', puerta: '#8a6b52', techo: '#a8776a', ropaB: '#7187a6', ropaC: '#cdb66e', ropaD: '#b391b8', pantalon: '#4d5260',
  };
  const ROPA = { Beto: 'ropaB', Ciro: 'ropaC', Dina: 'ropaD' };
  const MARCA = ok => (ok === null || ok === undefined ? '○' : ok ? '✓' : '✗');
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const c = cen(d); return [(p[0] - c[0]) * K, (p[1] - c[1]) * K, (p[2] - c[2]) * K]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Cuatro personas en sus puestos, en 3D: se gira con el dedo.';

  // ---------- Escenario: g forma, en centro, tam (x, y, z; en cilindro, conos y bolas: radio, alto), mat ----------
  // `lado: [x, z]`: se esconde cuando la cámara está de ese lado, para que no tape a nadie.
  const caja = (en, tam, mat, o) => Object.assign({ g: 'caja', en, tam, mat }, o), cil = (en, tam, mat, o) => Object.assign({ g: 'cil', en, tam, mat }, o);
  const bola = (en, r, mat, o) => Object.assign({ g: 'bola', en, tam: [r, r * 2], mat }, o);
  function escenario(caso) {
    const s = [];
    if (caso === 'edificio') {
      s.push(caja([0, -0.08, 1.75], [4.6, 0.1, 1.1], 'vereda'), caja([0, -0.08, -1.75], [4.6, 0.1, 1.1], 'pasto'), caja([0, -0.06, 0], [2.4, 0.12, 2.4], 'losa'));
      s.push(caja([0, 1.42, 0], [2.4, 0.12, 2.4], 'losa'), caja([0, 2.96, 0], [2.6, 0.14, 2.6], 'techo'), caja([0, 1.45, 0], [2.3, 2.9, 0.08], 'pared'));
      for (const x of [-1.15, 1.15]) s.push(caja([x, 1.45, 0], [0.08, 2.9, 2.3], 'paredB'));
      for (const y of [0, 1.5]) for (const z of [1, -1]) {
        s.push(caja([0.72, y + 0.5, z * 0.07], [0.42, 0.95, 0.06], 'puerta'), caja([-0.62, y + 0.75, z * 0.07], [0.5, 0.45, 0.06], 'vidrio'));
        if (y) s.push(caja([0, y + 0.3, z * 1.17], [2.3, 0.05, 0.05], 'baranda'));
      }
      s.push(cil([1.75, 0.45, 1.8], [0.07, 0.95], 'tronco'), bola([1.75, 1.2, 1.8], 0.45, 'hoja'));
      for (const x of [-2.2, -0.9]) s.push(caja([x, 0.5, -2], [0.06, 1.1, 0.06], 'baranda'));
      s.push(caja([-1.55, 1, -2], [1.3, 0.02, 0.02], 'baranda'), caja([-1.85, 0.77, -2], [0.4, 0.45, 0.02], 'ropaB'), caja([-1.28, 0.72, -2], [0.5, 0.55, 0.02], 'plato'));
    } else if (caso === 'butacas') {
      s.push(caja([0, -0.05, -0.2], [5, 0.1, 3.4], 'alfombra'), caja([0, 0.06, 0.55], [4.4, 0.12, 1.1], 'maderaOsc'));
      for (const x of [-1.5, -0.5, 0.5, 1.5]) s.push(caja([x, 0.33, 0.42], [0.72, 0.2, 0.6], 'butaca'), caja([x, 0.7, 0.75], [0.72, 0.95, 0.14], 'butaca'));
      for (const x of [-2, -1, 0, 1, 2]) s.push(caja([x, 0.5, 0.42], [0.12, 0.12, 0.6], 'maderaOsc'));
      s.push(caja([0, 1.35, -1.82], [4, 1.9, 0.06], 'pantalla', { lado: [0, -1] }), caja([-2.2, 1.35, -1.8], [0.4, 2.5, 0.16], 'telon', { lado: [0, -1] }), caja([2.2, 1.35, -1.8], [0.4, 2.5, 0.16], 'telon', { lado: [0, -1] }));
    } else if (caso === 'mesa') {
      s.push(cil([0, -0.05, 0], [2.6, 0.1], 'piso'), cil([0, 0.35, 0], [0.12, 0.7], 'maderaOsc'), cil([0, 0.74, 0], [0.85, 0.08], 'madera'), cil([0, 0.05, 0], [0.4, 0.06], 'maderaOsc'));
      for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        s.push(cil([x * 1.32, 0.3, z * 1.32], [0.3, 0.1], 'maderaOsc'), cil([x * 1.32, 0.12, z * 1.32], [0.05, 0.3], 'baranda'));
        s.push(caja([x * 1.62, 0.62, z * 1.62], [z ? 0.55 : 0.07, 0.55, z ? 0.07 : 0.55], 'madera'), cil([x * 0.58, 0.79, z * 0.58], [0.17, 0.03], 'plato'));
      }
      s.push(cil([0, 0.88, 0], [0.13, 0.2], 'vidrio'), caja([0, 1.2, -2.35], [2.2, 0.08, 0.3], 'madera', { lado: [0, -1] }), bola([-0.6, 1.45, -2.35], 0.2, 'hoja', { lado: [0, -1] }), bola([0.5, 1.42, -2.35], 0.17, 'hoja', { lado: [0, -1] }));
    } else {
      s.push(caja([0, -0.08, 0], [5.2, 0.1, 1.3], 'pista'));
      for (const x of [-1.8, -0.6, 0.6, 1.8]) s.push(caja([x, -0.025, 0], [0.6, 0.012, 0.07], 'raya'));
      for (const z of [1, -1]) {
        s.push(caja([0, -0.05, z * 1.75], [5.2, 0.14, 2.2], 'vereda'));
        for (const x of [-1, 1]) {
          s.push(caja([x, 0.6, z * 2.05], [1.6, 1.2, 1.1], x * z > 0 ? 'pared' : 'paredB', { lado: [0, z] }), caja([x, 1.24, z * 2.05], [1.75, 0.1, 1.25], 'techo', { lado: [0, z] }));
          s.push(caja([x + 0.42, 0.42, z * 1.48], [0.4, 0.82, 0.05], 'puerta', { lado: [0, z] }), caja([x - 0.4, 0.62, z * 1.48], [0.42, 0.4, 0.05], 'vidrio', { lado: [0, z] }));
        }
      }
      s.push(cil([2.3, 0.35, -1], [0.06, 0.7], 'tronco'), bola([2.3, 0.95, -1], 0.35, 'hoja'));
    }
    return s;
  }
  const MALLAS_PERSONA = 7;
  const mallas = d => escenario(d.caso).length + d.personas.length * MALLAS_PERSONA;
  const ALTO = 1.12;                                                       // de la planta a la cabeza
  const tarjeta = (d, i) => { const q = d.puestos[i]; return q.quien ? `${q.n} · ${q.quien}` : String(q.n); };

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const MATS = { Ana: `var(--c-o, ${VAR['c-o']})` };
  function dibujar(d) {
    const W = 320, H = 300, E = 46, v = d.vista || { giro: 20, inclinacion: 25 };
    const cam = [-Math.sin(rad(v.giro)), Math.cos(rad(v.giro))];
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, 185 - q[1] * E, q[2]]; };
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const casco = ps => {
      const P = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), media = xs => { const r = []; for (const p of xs) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
      return media(P).concat(media(P.slice().reverse()));
    };
    const partes = [];
    for (const s of escenario(d.caso)) {
      if (s.lado && s.lado[0] * cam[0] + s.lado[1] * cam[1] > 0.1) continue;
      const t = s.g === 'caja' ? s.tam : [s.tam[0] * 2, s.tam[1], s.tam[0] * 2], ps = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) ps.push(p2([s.en[0] + x * t[0] / 2, s.en[1] + y * t[1] / 2, s.en[2] + z * t[2] / 2]));
      partes.push({ z: p2(s.en)[2] - (s.en[1] < 0 ? 9 : 0), svg: `<polygon data-prueba="1" points="${casco(ps).map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="${OBJ[s.mat]}" stroke="currentColor" stroke-opacity="0.3"/>` });
    }
    for (const q of d.personas) {
      const a = p2(q.en), b = p2([q.en[0], q.en[1] + ALTO * 0.8, q.en[2]]), g = rad(q.giro), m = p2([q.en[0] - Math.cos(g) * 0.33, q.en[1] + 0.5, q.en[2] + Math.sin(g) * 0.33]);
      partes.push({ z: a[2] + 0.4, svg: `<g class="kit-persona" data-prueba="1"><line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${MATS[q.nombre] || OBJ[ROPA[q.nombre]]}" stroke-width="15" stroke-linecap="round"/><circle cx="${n(b[0])}" cy="${n(b[1])}" r="8" fill="${OBJ.piel}" stroke="${OBJ.pelo}"/><circle class="kit-mano" cx="${n(m[0])}" cy="${n(m[1])}" r="4" fill="var(--c-i, ${VAR['c-i']})"/></g>` });
    }
    partes.sort((a, b) => a.z - b.z);
    const rot = d.puestos.map((q, i) => { const p = p2([q.en[0], q.en[1] + ALTO + 0.2, q.en[2]]); return `<text x="${n(p[0])}" y="${n(p[1])}" text-anchor="middle" font-size="13" font-weight="700" fill="${q.quien === 'Ana' ? MATS.Ana : 'currentColor'}">${esc(tarjeta(d, i))}</text>`; });
    d.personas.filter(q => !q.puesto).forEach(q => { const p = p2([q.en[0], q.en[1] + ALTO + 0.2, q.en[2]]); rot.push(`<text x="${n(p[0])}" y="${n(p[1])}" text-anchor="middle" font-size="12" fill="currentColor">${esc(q.nombre)}</text>`); });
    const pis = d.pistas.map((q, i) => `<text class="kit-pista" x="8" y="${18 + i * 17}" font-size="13" fill="currentColor">${MARCA(q.ok)} ${esc(q.t)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.map(p => p.svg).join('')}${rot.join('')}${pis.join('')}</svg>`;
  }

  // ---------- En vivo ----------
  // Separa los rótulos que se pisan: corre después de que el marco los ubica (en cada cuadro y al girar con el dedo).
  function separar(els, techo) {
    const cs = [];
    for (const el of els) {
      if (el.style.display === 'none' || el.style.visibility === 'hidden') continue;
      const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(el.style.transform); if (!m) continue;
      cs.push({ el, x: +m[1], y: Math.max(+m[2], techo + el.offsetHeight / 2), w: el.offsetWidth, h: el.offsetHeight });
    }
    cs.sort((a, b) => a.y - b.y);
    for (let i = 0; i < cs.length; i++) {
      for (let j = 0; j < i; j++) if (Math.abs(cs[i].x - cs[j].x) < (cs[i].w + cs[j].w) / 2 + 3 && Math.abs(cs[i].y - cs[j].y) < (cs[i].h + cs[j].h) / 2 + 3) { cs[i].y = cs[j].y + (cs[i].h + cs[j].h) / 2 + 3; j = -1; }
      cs[i].el.style.transform = `translate(${Math.round(cs[i].x)}px, ${Math.round(cs[i].y)}px) translate(-50%, -50%)`;
    }
  }
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => d.vista,
    clave: d => d.caso,
    distancia: d => d.distancia || 9.5,
    forma: d => d.caso,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...aEsc(d, p)), conLado = [];
      const osc = h.oscuro(), tono = m => (osc && ['piso', 'vereda', 'losa', 'pared', 'plato', 'pantalla'].includes(m) ? '#' + new T.Color(OBJ[m]).multiplyScalar(0.72).getHexString() : OBJ[m]);
      const geo = s => (s.g === 'caja' ? new T.BoxGeometry(...s.tam.map(x => x * K)) : s.g === 'bola' ? new T.SphereGeometry(s.tam[0] * K, 14, 10) : new T.CylinderGeometry(s.tam[0] * K, s.tam[0] * K, s.tam[1] * K, s.tam[0] > 0.5 ? 36 : 14));
      for (const s of escenario(d.caso)) { const m = new T.Mesh(geo(s), h.material(tono(s.mat))); m.position.copy(V(s.en)); grupo.add(m); if (s.lado) { conLado.push([m, s.lado]); const rayo = m.raycast; m.raycast = function (...a) { if (this.visible) rayo.apply(this, a); }; } }   // lo escondido tampoco apaga rótulos
      const colAna = h.varCss('--c-o', VAR['c-o']), colDer = h.varCss('--c-i', VAR['c-i']);
      const personas = d.personas.map(q => {
        const g = new T.Group(), parte = (ge, c, x, y, z) => { const m = new T.Mesh(ge, h.material(c)); m.position.set(x * K, y * K, z * K); g.add(m); return m; };
        const ropa = q.nombre === 'Ana' ? colAna : OBJ[ROPA[q.nombre]];
        parte(new T.CylinderGeometry(0.15 * K, 0.17 * K, 0.36 * K, 12), OBJ.pantalon, 0, 0.18, 0);
        parte(new T.CylinderGeometry(0.13 * K, 0.21 * K, 0.42 * K, 16), ropa, 0, 0.55, 0);
        parte(new T.SphereGeometry(0.17 * K, 18, 14), OBJ.piel, 0, 0.92, 0);
        parte(new T.SphereGeometry(0.185 * K, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), OBJ.pelo, 0, 0.95, -0.025).rotation.x = -0.45;
        parte(new T.SphereGeometry(0.04 * K, 8, 6), OBJ.piel, 0, 0.9, 0.18);                      // la nariz: hacia dónde mira
        parte(new T.SphereGeometry(0.095 * K, 12, 8), colDer, -0.29, 0.52, 0.1);                   // la mano derecha
        parte(new T.SphereGeometry(0.07 * K, 12, 8), OBJ.piel, 0.28, 0.52, 0.1);
        g.position.copy(V(q.en)); g.rotation.y = rad(q.giro); g.userData.dice = true; g.userData.nombre = q.nombre; grupo.add(g);
        return { g, en: q.en.slice(), giro: q.giro, meta: null, el: h.etiqueta(V(q.en), q.nombre) };
      });
      const rot = d.puestos.map((q, i) => h.etiqueta(V(q.en), tarjeta(d, i)));
      // Las pistas, arriba a la izquierda, dentro de la capa de rótulos.
      const lista = document.createElement('div');
      lista.style.cssText = 'position:absolute;left:6px;top:6px;font-size:14px;line-height:1.35;font-weight:600;padding:4px 8px;border-radius:8px;background:var(--card,#fff);color:var(--ink,#2d2340);box-shadow:0 0 0 1px var(--line,#efe3dc)';
      const filas = d.pistas.map(() => { const f = document.createElement('div'); lista.appendChild(f); return f; });
      rot[0].parentNode.appendChild(lista);
      const vigia = new T.Object3D(), els = rot.concat(personas.map(p => p.el)); grupo.add(vigia);
      const base = vigia.updateMatrixWorld;
      vigia.updateMatrixWorld = function (f) {
        const a = grupo.rotation.y, cx = -Math.sin(a), cz = Math.cos(a);
        for (const [m, l] of conLado) m.visible = l[0] * cx + l[1] * cz < 0.1;
        // En el edificio, el rótulo de quien queda al otro lado se esconde: se lee al girar.
        if (d.caso === 'edificio') rot.forEach((el, i) => { el.style.visibility = (i % 2 ? -cz : cz) > -0.15 ? '' : 'hidden'; });
        Promise.resolve().then(() => separar(els, lista.offsetHeight + 10));
        base.call(this, f);
      };
      grupo.userData.vivos = { personas, rot, filas, vigia, todas: null, anim: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: personas.map(p => p.g), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = p => new T.Vector3(...aEsc(d, p)), A = Kit.ambiente3d, primera = q.todas === null;
      if (q.anim) q.anim.parar();
      const tramos = [];
      d.personas.forEach((p, i) => {
        const w = q.personas[i], dg = ((p.giro - w.giro + 540) % 360) - 180, L = Math.hypot(...p.en.map((x, j) => x - w.en[j]));
        w.g.userData.texto = p.puesto ? `${p.nombre} está en el ${p.puesto}. Su mano derecha es la turquesa.` : `${p.nombre} espera un puesto.`;
        tramos.push({ w, de: w.en.slice(), g0: w.giro, a: p.en, dg, L });
        w.el.style.visibility = p.puesto ? 'hidden' : '';
      });
      const paso = v => {
        for (const t of tramos) {
          t.w.en = t.de.map((x, j) => x + (t.a[j] - x) * v.x + (j === 1 && t.L > 0.01 ? Math.sin(Math.PI * v.x) * 0.45 : 0)); t.w.giro = t.g0 + t.dg * v.x;
          t.w.g.position.copy(V(t.w.en)); t.w.g.rotation.y = rad(t.w.giro);
          h.moverEtiqueta(t.w.el, V([t.w.en[0], t.w.en[1] + ALTO + 0.14, t.w.en[2]]));
        }
      };
      const fin = () => { if (d.todas && q.todas === false && A && A.pulso) q.personas.forEach(p => A.pulso(p.g)); q.todas = !!d.todas; };
      // El marco solo redibuja mientras algo late: un latido del vigía (vacío, no se ve) pide los cuadros del traslado.
      if (primera || !A || h.ahorro || tramos.every(t => t.L < 0.01)) { paso({ x: 1 }); fin(); }
      else { q.anim = A.transicion({ x: 0 }, { x: 1 }, A.DUR.medio - 60, 'trasladar', paso, fin); A.pulso(q.vigia); }
      d.puestos.forEach((p, i) => {
        const el = q.rot[i]; h.moverEtiqueta(el, d.caso === 'edificio' ? V([-0.72 * Math.sign(p.en[2]), p.en[1] + 0.75, 1.35 * Math.sign(p.en[2])]) : V([p.en[0], p.en[1] + (p.quien ? ALTO + 0.14 : 0.55), p.en[2]]), tarjeta(d, i));
        el.classList.toggle('var', p.quien === 'Ana'); el.classList.toggle('c-o', p.quien === 'Ana');
      });
      d.pistas.forEach((p, i) => { q.filas[i].textContent = `${MARCA(p.ok)} ${p.t}`; q.filas[i].style.opacity = p.ok === null ? 0.75 : 1; });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'rm-orden-3d', dibujar, alt, montar, girar, forma: SPEC.forma, mallas, escenario, OBJ, VAR };
});
