/*
 * Pieza «fis-foto-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): el efecto fotoeléctrico en un laboratorio a media
 * luz, en cinco montajes: tres metales bajo una lámpara, un reflector verde contra una lamparita, una placa de zinc sobre
 * un electroscopio, un tubo de vidrio con una pila que frena y el sensor de una faja. No calcula física (regla 1): dónde
 * va cada fotón, cada electrón y cada columna de energía lo da nucleo/fotoelectrico3d.js con el motor de la plantilla.
 *
 * datos = { escena, caso, vista, distancia, alt,
 *   placas: [{ en, tam, rx, metal, redonda? }], lamparas: [{ en, hacia, r, haz, color, grande? }],
 *   fotones: [{ en, dir, color, lambda, ver }], electrones: [{ en, ver }],
 *   columnas: [{ en, phi, E, k, alto }]   turquesa hasta φ, naranja lo que sobra (Kmáx) y un aro rojo a la altura de hf
 *   etiquetas: [{ en, texto, color? }], laminas?, aguja? (grados), caja?, foco? }
 * El color de los fotones es el de su luz (el ultravioleta, que no se ve, va lila); los colores de las variables (hf rojo,
 * φ turquesa, Kmáx y electrones naranja) están en rótulos, electrones y columnas. Objetos de prueba, armados con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  // Escenario de noche: ciruela apagado, madera oscura y metales grises. La prueba comprueba que ninguno se confunda con una variable.
  const OBJ = {
    pared: '#4b4458', mesa: '#8a7a72', borde: '#544648', sodio: '#dcdcd2', zinc: '#a9b6c4', platino: '#f0eee9', cesio: '#e6d9a8', acero: '#9aa4ae', oscuro: '#34303c',
    vidrio: '#cfe3ee', oro: '#e6c65a', pila: '#2f3038', pilaPunta: '#d8b36a', esfera: '#f7f3ea', faja: '#3a3a42', carton: '#d4b58a', cinta: '#efe6d2', focoOff: '#4a4550', focoOn: '#ffe98a', libro: '#7f8fa8',
  };
  const Y = -1.2;                                                  // la tapa de la mesada
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -22, inclinacion: 16 };
  const alt = d => d.alt || 'El efecto fotoeléctrico en 3D: se gira con el dedo.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0), x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Escenario fijo: cajas [en, tam, rx] y cilindros [en, r1 (arriba), r2 (abajo), alto, eje] ----------
  const caja = (en, tam, mat, o) => Object.assign({ tipo: 'caja', en, tam, mat }, o || {});
  const cil = (en, r1, r2, alto, mat, o) => Object.assign({ tipo: 'cil', en, r1, r2, alto, mat, eje: 'y' }, o || {});
  function escenario(d) {
    const s = [caja([0, Y - 0.07, 0.05], [4.5, 0.14, 2.7], 'mesa')], c = d.caso;
    for (const p of lista(d.placas)) s.push(p.redonda ? cil(p.en, p.tam[0] / 2, p.tam[0] / 2, p.tam[1], p.metal) : caja(p.en, p.tam, p.metal, { rx: p.rx }));
    if (c === 'tres') for (const p of d.placas) s.push(caja([p.en[0], Y + 0.17, p.en[2] - 0.12], [0.12, 0.34, 0.12], 'oscuro'), caja([p.en[0], Y + 0.03, p.en[2]], [0.6, 0.06, 0.5], 'oscuro'));
    if (c === 'reflector') s.push(caja([0, Y + 0.14, 0.45], [2.2, 0.28, 0.8], 'oscuro'),
      cil([-1.75, Y + 0.95, 0.6], 0.035, 0.035, 1.9, 'acero'), cil([-1.75, Y + 0.04, 0.6], 0.28, 0.32, 0.08, 'oscuro'),
      cil([1.7, Y + 0.95, 0.6], 0.03, 0.03, 1.9, 'acero'), cil([1.7, Y + 0.04, 0.6], 0.2, 0.24, 0.08, 'oscuro'));
    if (c === 'zinc') {
      const x = -0.35, z = 0.2;
      s.push(cil([x, 0.02, z], 0.035, 0.035, 0.74, 'acero'), cil([x, Y + 0.06, z], 0.6, 0.66, 0.12, 'oscuro'), cil([x, 0.02, z], 0.16, 0.16, 0.12, 'oscuro'),
        cil([x, -0.56, z], 0.55, 0.55, 1.16, 'vidrio', { vidrio: true }), cil([1.6, Y + 0.04, 0.9], 0.2, 0.24, 0.08, 'oscuro'), cil([1.6, 0.05, 0.9], 0.03, 0.03, 2.5, 'acero'));
    }
    if (c === 'freno') {
      const y = 0.35;
      s.push(cil([0, y, 0], 0.62, 0.62, 3, 'vidrio', { eje: 'x', vidrio: true }), caja([1.33, y, 0], [0.06, 0.95, 0.85], 'acero'),
        cil([-1.52, y, 0], 0.3, 0.3, 0.12, 'oscuro', { eje: 'x' }), cil([1.52, y, 0], 0.3, 0.3, 0.12, 'oscuro', { eje: 'x' }),
        caja([-1.05, Y + 0.45, 0], [0.12, 0.9, 0.5], 'oscuro'), caja([1.05, Y + 0.45, 0], [0.12, 0.9, 0.5], 'oscuro'),
        cil([-0.1, Y + 0.2, 0.9], 0.17, 0.17, 0.8, 'pila', { eje: 'x' }), cil([-0.42, Y + 0.2, 0.9], 0.172, 0.172, 0.2, 'pilaPunta', { eje: 'x' }), cil([-0.54, Y + 0.2, 0.9], 0.06, 0.06, 0.1, 'acero', { eje: 'x' }),
        caja([1.35, Y + 0.32, 0.85], [0.72, 0.62, 0.2], 'oscuro'), caja([1.35, Y + 0.34, 0.96], [0.6, 0.46, 0.02], 'esfera'));
    }
    if (c === 'sensor') s.push(caja([0, Y + 0.16, 0], [1.15, 0.32, 3.3], 'faja'), caja([-0.62, Y + 0.18, 0], [0.08, 0.42, 3.3], 'acero'), caja([0.62, Y + 0.18, 0], [0.08, 0.42, 3.3], 'acero'),
      caja([-1.62, Y + 0.6, 0], [0.16, 1.2, 0.3], 'oscuro'), caja([1.68, Y + 0.6, 0], [0.18, 1.2, 0.5], 'oscuro'),
      caja([1.62, 0.42, 0], [0.4, 0.07, 0.62], 'oscuro'), caja([1.68, 0.1, 0], [0.18, 0.62, 0.62], 'oscuro'),
      cil([1.62, 0.52, 0], 0.09, 0.11, 0.12, 'oscuro'));
    else {   // dos libros al fondo, del lado que deja libre la columna de energía
      const x = c === 'zinc' ? 1.2 : c === 'freno' ? 1.75 : -1.95;
      s.push(caja([x, Y + 0.06, -0.95], [0.42, 0.12, 0.55], 'libro'), caja([x + 0.02, Y + 0.17, -0.95], [0.38, 0.1, 0.5], 'cinta'));
    }
    return s;
  }
  // Cables del tubo (freno): tramos rectos, de la placa y el colector a la pila y al medidor.
  const CABLES = [[[-1.58, 0.35, 0], [-1.75, 0.35, 0.4], [-1.75, Y + 0.2, 0.9], [-0.58, Y + 0.2, 0.9]], [[0.3, Y + 0.2, 0.9], [1.0, Y + 0.2, 0.9]], [[1.58, 0.35, 0], [1.85, 0.35, 0.3], [1.85, Y + 0.3, 0.8], [1.7, Y + 0.3, 0.85]]];

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const mitad = xs => { const r = []; for (const p of xs) { while (r.length >= 2 && cruz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } return r.slice(0, -1); };
    return mitad(P).concat(mitad(P.slice().reverse()));
  }
  function esquinas(o) {
    const out = [];
    if (o.tipo === 'caja') {
      const a = o.rx || 0;
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        const v = [x * o.tam[0] / 2, y * o.tam[1] / 2, z * o.tam[2] / 2];
        out.push([o.en[0] + v[0], o.en[1] + v[1] * Math.cos(a) - v[2] * Math.sin(a), o.en[2] + v[1] * Math.sin(a) + v[2] * Math.cos(a)]);
      }
    } else for (let i = 0; i < 12; i++) for (const [s, r] of [[1, o.r1], [-1, o.r2]]) {
      const a = i * Math.PI / 6, u = r * Math.cos(a), w = r * Math.sin(a), h = s * o.alto / 2;
      out.push(o.eje === 'x' ? [o.en[0] + h, o.en[1] + u, o.en[2] + w] : [o.en[0] + u, o.en[1] + h, o.en[2] + w]);
    }
    return out;
  }
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 62;
    const p2 = p => { const q = girar([p[0], p[1] - 0.25, p[2]], v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return {
      W, H, piezas: escenario(d).map(o => ({ puntos: envolvente(esquinas(o).map(p2)), mat: o.mat, vidrio: !!o.vidrio })),
      columnas: lista(d.columnas).map(c => ({ a: p2(c.en), b: p2([c.en[0], c.en[1] + c.phi * c.alto, c.en[2]]), h: p2([c.en[0], c.en[1] + c.E * c.alto, c.en[2]]), k: c.k })),
      fotones: lista(d.fotones).filter(x => x.ver).map(x => ({ p: p2(x.en), color: x.color })), electrones: lista(d.electrones).filter(x => x.ver).map(x => p2(x.en)),
      lamparas: lista(d.lamparas).map(l => ({ p: p2(l.en), r: l.r * E, color: l.color })), etiquetas: lista(d.etiquetas).map(e => ({ p: p2(e.en), texto: e.texto, color: e.color })),
      caja: d.caja ? envolvente(esquinas(caja(d.caja.en, [d.caja.lado, d.caja.lado, d.caja.lado], 'carton')).map(p2)) : null,
      laminas: d.laminas ? [-1, 1].map(s => [p2(d.laminas.en), p2([d.laminas.en[0] + s * 0.42 * Math.sin(rad(d.laminas.angulo)), d.laminas.en[1] - 0.42 * Math.cos(rad(d.laminas.angulo)), d.laminas.en[2]])]) : [],
    };
  }
  function dibujar(d) {
    const p = plano(d), s = [`<rect width="${p.W}" height="${p.H}" rx="12" fill="${OBJ.pared}"/>`], pts = l => l.map(q => `${n(q[0])},${n(q[1])}`).join(' ');
    const linea = (a, b, c, w) => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${c}" stroke-width="${w}"/>`;
    for (const o of p.piezas) s.push(`<polygon class="kit-escenario" data-prueba="1" points="${pts(o.puntos)}" fill="${OBJ[o.mat]}"${o.vidrio ? ' fill-opacity="0.25"' : ''} stroke="${OBJ.oscuro}" stroke-width="0.8"/>`);
    if (p.caja) s.push(`<polygon class="kit-caja" data-prueba="1" points="${pts(p.caja)}" fill="${OBJ.carton}" stroke="${OBJ.oscuro}"/>`);
    for (const [a, b] of p.laminas) s.push(linea(a, b, OBJ.oro, 3));
    for (const c of p.columnas) s.push(linea(c.a, c.b, col('c-i'), 9), c.k > 0 ? linea(c.b, c.h, col('c-o'), 9) : '', `<circle class="kit-hf" cx="${n(c.h[0])}" cy="${n(c.h[1])}" r="7" fill="none" stroke="${col('c-h')}" stroke-width="2.5"/>`);
    for (const l of p.lamparas) s.push(`<circle cx="${n(l.p[0])}" cy="${n(l.p[1])}" r="${n(l.r)}" fill="${l.color}" stroke="${OBJ.oscuro}"/>`);
    for (const q of p.fotones) s.push(`<circle class="kit-foton" cx="${n(q.p[0])}" cy="${n(q.p[1])}" r="3" fill="${q.color}"/>`);
    for (const q of p.electrones) s.push(`<circle class="kit-electron" cx="${n(q[0])}" cy="${n(q[1])}" r="3.5" fill="${col('c-o')}" stroke="#fff" stroke-width="0.8"/>`);
    for (const e of p.etiquetas) {
      const w = e.texto.length * 6 + 8, x = Math.max(w / 2 + 2, Math.min(p.W - w / 2 - 2, e.p[0])), y = Math.max(12, Math.min(p.H - 8, e.p[1]));
      s.push(`<rect x="${n(x - w / 2)}" y="${n(y - 11)}" width="${n(w)}" height="16" rx="5" fill="var(--panel, #fffdf9)"/><text x="${n(x)}" y="${n(y + 1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${col(e.color)}">${esc(e.texto)}</text>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.W} ${p.H}" width="${p.W}" height="${p.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // La forma: el montaje, la luz y el brillo (cambian solo cuando el alumno los toca). El tiempo solo mueve.
  const forma = d => JSON.stringify([d.caso, lista(d.fotones).length, lista(d.columnas).map(c => [c.phi, c.E]), lista(d.etiquetas).map(e => e.texto)]);
  const colores = d => [...new Set(lista(d.fotones).map(x => x.color))];
  // Mallas de la escena viva (presupuesto de docs/3d.md: 60). Fotones y electrones van en mallas repetidas (una por color).
  const mallas = d => 2 + escenario(d).length + lista(d.lamparas).length * 3 + lista(d.columnas).reduce((s, c) => s + 3 + (c.k > 0 ? 1 : 0), 0) + colores(d).length + 1
    + (d.laminas ? 2 : 0) + (d.aguja !== undefined ? 1 + CABLES.length : 0) + (d.caja ? 2 : 0) + (d.foco !== undefined ? 1 : 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.escena || '',
    distancia: d => d.distancia || 8.2,
    forma,
    construir(T, grupo0, d, e, h) {
      const color = c => h.varCss(`--${c}`, VAR[c]), V = p => new T.Vector3(...p), UP = new T.Vector3(0, 1, 0);
      const grupo = new T.Group(); grupo.position.y = -0.25; grupo0.add(grupo);           // el medio del cuadro queda en y = 0,25
      const vivoMat = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c) }, o || {}));   // luces: no dependen del estudio
      const pon = (geo, mat, en) => { const m = new T.Mesh(geo, mat); if (en) m.position.set(...en); grupo.add(m); return m; };
      // Pared del fondo: se ve solo de frente, así no tapa al girar por detrás.
      pon(new T.PlaneGeometry(4.5, 3.4), h.material(OBJ.pared, { side: T.FrontSide }), [0, Y + 1.7, -1.3]);
      pon(new T.BoxGeometry(4.52, 0.05, 2.72), h.material(OBJ.borde), [0, Y - 0.12, 0.05]);
      for (const o of escenario(d)) {
        const extra = o.vidrio ? { transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide } : undefined;
        const m = pon(o.tipo === 'caja' ? new T.BoxGeometry(...o.tam) : new T.CylinderGeometry(o.r1, o.r2, o.alto, h.SEG, 1, !!o.vidrio), h.material(OBJ[o.mat], extra), o.en);
        if (o.rx) m.rotation.x = o.rx;
        if (o.eje === 'x') m.rotation.z = Math.PI / 2;
        if (o.vidrio) m.renderOrder = 5;
      }
      // Lámparas: pantalla, foco encendido del color de su luz y un haz tenue.
      for (const l of lista(d.lamparas)) {
        const a = V(l.en), u = V(l.hacia).sub(a), L = u.length(); u.normalize();
        const mira = m => m.quaternion.setFromUnitVectors(UP, u.clone().negate());
        const p = pon(new T.CylinderGeometry(l.r * 0.45, l.r, l.r * 1.3, h.SEG, 1, true), h.material(OBJ.acero, { side: T.DoubleSide })); p.position.copy(a).addScaledVector(u, -l.r * 0.35); mira(p);
        const f = pon(new T.SphereGeometry(l.r * 0.55, h.SEG, 12), vivoMat(l.color)); f.position.copy(a);
        const z = pon(new T.CylinderGeometry(l.r * 0.8, l.haz, L, h.SEG, 1, true), vivoMat(l.color, { transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide }));
        z.position.copy(a).addScaledVector(u, L / 2); mira(z); z.renderOrder = 3;
      }
      // Columnas de energía: φ, lo que sobra y el aro a la altura de hf.
      for (const c of lista(d.columnas)) {
        const alto = c.phi * c.alto, y = c.en[1];
        pon(new T.CylinderGeometry(0.12, 0.12, alto, h.SEG), h.material(color('c-i')), [c.en[0], y + alto / 2, c.en[2]]);
        if (c.k > 0) pon(new T.CylinderGeometry(0.12, 0.12, c.k * c.alto, h.SEG), h.material(color('c-o')), [c.en[0], y + alto + c.k * c.alto / 2, c.en[2]]);
        const aro = pon(new T.TorusGeometry(0.21, 0.035, 8, h.SEG), h.material(color('c-h')), [c.en[0], y + c.E * c.alto, c.en[2]]); aro.rotation.x = Math.PI / 2;
        pon(new T.CylinderGeometry(0.2, 0.22, 0.05, h.SEG), h.material(OBJ.oscuro), [c.en[0], y + 0.025, c.en[2]]);
      }
      // Fotones: un paquete corto de onda del color de su luz, con más vueltas cuanto mayor es la frecuencia.
      const grupos = colores(d).map(c => {
        const xs = lista(d.fotones).map((x, i) => [x, i]).filter(([x]) => x.color === c), ciclos = Math.max(1.5, Math.min(5, 1000 / xs[0][0].lambda)), pts = [];
        for (let i = 0; i <= 36; i++) { const s = i / 36; pts.push(new T.Vector3(0.07 * Math.sin(2 * Math.PI * ciclos * s) * Math.sin(Math.PI * s), (s - 0.5) * 0.4, 0)); }
        const m = new T.InstancedMesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 36, 0.02, 4), vivoMat(c), xs.length);
        m.frustumCulled = false; m.raycast = () => {}; grupo.add(m);
        return { m, idx: xs.map(x => x[1]) };
      });
      const el = new T.InstancedMesh(new T.SphereGeometry(0.07, 12, 8), h.material(color('c-o'), { emissive: new T.Color(color('c-o')), emissiveIntensity: 0.45 }), Math.max(1, lista(d.electrones).length));
      el.frustumCulled = false; el.raycast = () => {}; grupo.add(el);
      const q = { grupos, el, laminas: [], aguja: null, caja: null, foco: null };
      if (d.laminas) for (const s of [-1, 1]) {
        const g = new T.Group(); g.position.set(...d.laminas.en);
        const m = new T.Mesh(new T.BoxGeometry(0.02, 0.42, 0.2), h.material(OBJ.oro)); m.position.y = -0.21; g.add(m); grupo.add(g); q.laminas.push([g, s]);
      }
      if (d.aguja !== undefined) {
        q.aguja = new T.Group(); q.aguja.position.set(1.35, Y + 0.18, 0.98);
        const m = new T.Mesh(new T.BoxGeometry(0.025, 0.32, 0.015), h.material(OBJ.oscuro)); m.position.y = 0.14; q.aguja.add(m); grupo.add(q.aguja);
        for (const c of CABLES) { const cu = new T.CatmullRomCurve3(c.map(V)); cu.curveType = 'catmullrom'; cu.tension = 0.2; pon(new T.TubeGeometry(cu, 24, 0.025, 6), h.material(OBJ.oscuro)); }
      }
      if (d.caja) {
        q.caja = new T.Group(); const l = d.caja.lado;
        q.caja.add(new T.Mesh(new T.BoxGeometry(l, l, l), h.material(OBJ.carton)), new T.Mesh(new T.BoxGeometry(l * 0.18, l * 1.01, l * 1.01), h.material(OBJ.cinta))); grupo.add(q.caja);
      }
      if (d.foco !== undefined) q.foco = pon(new T.SphereGeometry(0.11, h.SEG, 10), vivoMat(OBJ.focoOff), [1.62, 0.64, 0]);
      for (const t of lista(d.etiquetas)) h.etiqueta(V([t.en[0], t.en[1] - 0.25, t.en[2]]), t.texto, t.color ? { color: t.color } : {});
      grupo0.userData.vivos = q;
      SPEC.mover(T, grupo0, d, e, h);
      return { tocables: [], aria: alt(d) };
    },
    mover(T, grupo0, d) {
      const q = grupo0.userData.vivos;
      if (!q) return false;
      const M = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), P = new T.Vector3(), D = new T.Vector3(), S = new T.Vector3();
      for (const { m, idx } of q.grupos) {
        idx.forEach((j, i) => { const f = d.fotones[j]; Q.setFromUnitVectors(UP, D.set(...f.dir)); m.setMatrixAt(i, M.compose(P.set(...f.en), Q, S.setScalar(f.ver ? 1 : 0))); });
        m.instanceMatrix.needsUpdate = true;
      }
      Q.identity();
      lista(d.electrones).forEach((x, i) => q.el.setMatrixAt(i, M.compose(P.set(...x.en), Q, S.setScalar(x.ver ? 1 : 0))));
      q.el.instanceMatrix.needsUpdate = true;
      for (const [g, s] of q.laminas) g.rotation.z = s * rad(d.laminas.angulo);
      if (q.aguja) q.aguja.rotation.z = -rad(d.aguja);
      if (q.caja) q.caja.position.set(...d.caja.en);
      if (q.foco) q.foco.material.color.set(d.foco ? OBJ.focoOn : OBJ.focoOff);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'fis-foto-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, OBJ, VAR };
});
