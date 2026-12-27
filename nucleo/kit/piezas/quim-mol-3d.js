/*
 * Pieza «quim-mol-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): el mostrador de los moles. Cinco sustancias en sus
 * balanzas, a escala entre sí, cada una como se la ve de verdad (vaso, salero, pernos, bolsa y rollo de alambre: `objeto`); la caja de 22,4 L de un gas junto a un sólido y una pelota; una partícula de cada sustancia
 * con lupa, y los átomos y la masa de cada elemento. No calcula química (regla 1): masas, moles, volúmenes, porcentajes y
 * posiciones los da nucleo/mol3d.js con el motor de plantillas/mol-composicion.
 *
 * datos = { escena, caso, sus, vista, escala (cm → escena), centro, distancia, items, gas, balon, elementos, bonita, alt }
 *   (ver nucleo/mol3d.js). Las marcas violetas de cada objeto cuentan los moles; los rótulos de masa van en naranja, los de
 *   moles en violeta y lo que habla de elementos en tinta, con los átomos en la paleta de nucleo/elementos.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-f': '#6b3dbd' };
  const OBJ = {
    H2O: '#8fc3e6', NaCl: '#f7f4ee', Fe: '#868d95', C12H22O11: '#fffdf6', Cu: '#c8794c', acero: '#b9c0c6', papel: '#d9b98c', banda: '#f7f1e2',
    madera: '#cdab80', canto: '#8c6f52', pared: '#dfe6e2', junta: '#bccac4', repisa: '#b08d66', frasco: '#d3c3a4', tapa: '#6f5f52',
    balanza: '#eeeae3', plato: '#b4bbc1', pantalla: '#39424a', vidrio: '#cfe3ea', cuero: '#faf7f1', parche: '#33363b', bandeja: '#e6dfd4',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 20 };
  const K = d => d.escala || 0.2;
  const aEsc = (d, p) => { const k = K(d), c = d.centro || [0, 0, 0]; return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const alt = d => d.alt || 'Un mostrador con sustancias en 3D: se gira con el dedo.';
  const colorRotulo = d => ({ mostrador: 'c-o', masas: 'c-f' }[d.caso] || null);

  // ---------- Lugar de cada cosa (cm) ----------
  const BAL = 1.3;                                                   // alto de una balanza
  const anchoBal = i => Math.max(5, i.lado + 0.9);
  const conBalanza = d => d.caso === 'mostrador' || d.caso === 'masas';
  const base = d => (conBalanza(d) ? BAL : d.caso === 'lupa' ? 0.5 : 0);
  const lugar = (d, i) => (d.caso === 'gas' ? [20, 0, 11] : [i.en[0], base(d), i.en[1]]);
  // El rótulo va sobre la muestra; en las balanzas de adelante, al pie, para no tapar las de atrás.
  const lugarRotulo = (d, i) => {
    const [x, y, z] = lugar(d, i);
    return conBalanza(d) && z > 0 ? [x, 0.3, z + anchoBal(i) / 2 + 1.7] : [x, y + i.alto + (d.caso === 'gas' ? 4 : 0.9), z];
  };
  const sala = d => (d.caso === 'gas' ? { x: 12, ancho: 70, fondo: 40, pared: 66 } : { x: 0, ancho: lista(d.elementos).length > 2 ? 32 : 26, fondo: 17, pared: 15 });
  const TUBO = { r: 1.25, alto: 10, z: -4 };
  const xEl = (d, i) => lista(d.elementos)[i].x;
  const RADIO = { H: 0.36 };
  // Bolitas de un elemento en su bandeja: filas de 5.
  const bolitas = (d, e, i) => Array.from({ length: e.atomos }, (_, k) => {
    const filas = Math.ceil(e.atomos / 5), f = Math.floor(k / 5), enFila = Math.min(5, e.atomos - 5 * f);
    return [xEl(d, i) + (k % 5 - (enFila - 1) / 2) * 1.05, 0.3 + (RADIO[e.el] || 0.48), 4 + (f - (filas - 1) / 2) * 1.05];
  });
  const rotEl = e => `${e.el} ${Kit.formatear(e.pct, 1)} %`, rotAt = e => `${e.atomos} ${e.atomos === 1 ? 'átomo' : 'átomos'}`;

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const VERT = (c, t) => { const o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]) o.push([c[0] + a * t[0] / 2, c[1] + b * t[1] / 2, c[2] + e * t[2] / 2]); return o; };
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), medio = L => { const s = []; for (const p of L) { while (s.length >= 2 && cruz(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } return s.slice(0, -1); };
    return medio(P).concat(medio(P.slice().reverse()));
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 62, partes = [];
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const caja = (c, t, color, o = 1, clase = 'kit-caja') => partes.push(`<polygon class="${clase}" points="${envolvente(VERT(c, t).map(p2)).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${color}" fill-opacity="${o}" stroke="currentColor" stroke-opacity="0.5"/>`);
    const bola = (c, r, color) => { const p = p2(c); partes.push(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1(r * K(d) * E)}" fill="${color}" stroke="currentColor" stroke-opacity="0.4"/>`); };
    const texto = (c, t, color) => { const p = p2(c); partes.push(`<text x="${n1(Math.max(45, Math.min(W - 45, p[0])))}" y="${n1(Math.max(12, p[1]))}" text-anchor="middle" font-size="12" font-weight="700" stroke="var(--card)" stroke-width="3" stroke-linejoin="round" paint-order="stroke" fill="${color ? `var(--${color}, ${VAR[color]})` : 'currentColor'}">${esc(t)}</text>`); };
    // Cuerpo redondo de perfil [[radio, alto]…] apoyado en (x, y, z), y la muestra con su forma de verdad.
    const torno = (x, y, z, perfil, color, o = 1) => { const P = []; for (const [r, h] of perfil) for (let a = 0; a < 360; a += 20) P.push(p2([x + r * Math.cos(rad(a)), y + h, z + r * Math.sin(rad(a))])); partes.push(`<polygon class="kit-muestra" points="${envolvente(P).map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="${color}" fill-opacity="${o}" stroke="currentColor" stroke-opacity="0.5"/>`); };
    const muestraPlana = (i, x, y, z) => {
      const o = i.objeto, c = OBJ[i.sus];
      if (o.tipo === 'vaso') { torno(x, y, z, [[o.r, 0], [o.r, o.nivel]], c); torno(x, y, z, [[o.r + 0.12, 0], [o.r + 0.12, o.alto]], OBJ.vidrio, 0.3); }
      if (o.tipo === 'salero') { torno(x, y, z, [[o.r, 0], [o.r, o.nivel]], c); torno(x, y, z, [[o.r + 0.12, 0], [o.r + 0.12, o.alto - o.tapa]], OBJ.vidrio, 0.3); torno(x, y + o.alto - o.tapa, z, [[o.r + 0.15, 0], [o.r + 0.15, 0.5 * o.tapa], [0.5 * o.r, o.tapa]], OBJ.acero); }
      if (o.tipo === 'bolsa') { caja([x, y + o.alto / 2, z], [o.ancho, o.alto, o.ancho], OBJ.papel, 1, 'kit-muestra'); caja([x, y + o.nivel * 0.5, z + o.ancho / 2], [o.ancho, o.nivel * 0.36, 0.02], OBJ.banda); }
      if (o.tipo === 'rollo') { torno(x, y, z, [[o.r + o.hilo, 0], [o.r + o.hilo, o.alto]], c); torno(x, y + o.alto, z, [[o.r - o.hilo, 0]], OBJ.canto, 0.6); }
      if (o.tipo === 'pernos') o.pernos.forEach(p => { const e = p.escala; torno(x + p.x, y, z, [[o.caras * 0.55 * e, 0], [o.caras * 0.55 * e, o.cabeza * e]], c); torno(x + p.x, y + o.cabeza * e, z, [[o.r * e, 0], [o.r * e, o.largo * e]], c); });
    };
    const s = sala(d);
    caja([s.x, -0.5, 0], [s.ancho, 1, s.fondo], OBJ.madera);
    const rot = [];
    lista(d.items).slice().sort((a, b) => a.en[1] - b.en[1]).forEach(i => {
      const [x, y, z] = lugar(d, i);
      if (conBalanza(d)) caja([x, BAL / 2, z], [anchoBal(i), BAL, anchoBal(i)], OBJ.balanza);
      if (i.atomos) caja([x, y + i.alto / 2, z], [i.lado, i.alto, i.lado], OBJ[i.sus], 0.25, 'kit-muestra'); else muestraPlana(i, x, y, z);
      if (i.atomos) i.atomos.forEach(a => bola([x + a.en[0] * i.lado, y + (0.5 + a.en[1]) * i.lado, z + a.en[2] * i.lado], a.r * i.lado, El.color(a.el, 'claro')));
      rot.push([lugarRotulo(d, i), i.rotulo, colorRotulo(d)]);
    });
    if (d.gas) {
      const g = d.gas;
      caja([0, g.alto / 2, 0], [g.lado, g.alto, g.lado], OBJ.vidrio, 0.35);
      g.moleculas.forEach(m => bola(m.en, g.r, El.color('O', 'claro')));
      bola([30, d.balon, -4], d.balon, OBJ.cuero);
      rot.push([[0, g.alto + 3, 0], rotGas(g), null]);
    }
    lista(d.elementos).forEach((e, i) => {
      const c = El.color(e.el, 'claro'), h = TUBO.alto * e.pct / 100, x = xEl(d, i);
      caja([x, TUBO.alto / 2, TUBO.z], [2 * TUBO.r, TUBO.alto, 2 * TUBO.r], OBJ.vidrio, 0.3);
      caja([x, h / 2, TUBO.z], [2 * TUBO.r - 0.2, h, 2 * TUBO.r - 0.2], c);
      bolitas(d, e, i).forEach(p => bola(p, RADIO[e.el] || 0.48, c));
      rot.push([[x, TUBO.alto + 1, TUBO.z], rotEl(e), null], [[x, 0, 7.6], rotAt(e), null]);
    });
    rot.forEach(r => texto(...r));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }
  // Rótulos que se pisan: de abajo hacia arriba, cada uno sube hasta quedar libre. Cajas { x, y, w, h } en píxeles, con (x, y)
  // al centro; devuelve la y de cada una. Solo se mueve el rótulo, nunca un objeto. Entre dos rótulos quedan 6 px (22 dic
  // 2026, auditoría del laboratorio): con 2 px, el borde de uno tocaba al otro y, girada la mesa, parecían pisarse.
  const AIRE = 6;
  function separar(cajas) {
    const y = cajas.map(c => c.y), puestos = [];
    cajas.map((c, i) => i).sort((a, b) => cajas[b].y - cajas[a].y || a - b).forEach(i => {
      const c = cajas[i];
      for (let v = 0; v <= puestos.length; v++) {
        const j = puestos.find(q => Math.abs(cajas[q].x - c.x) < (cajas[q].w + c.w) / 2 + 2 && Math.abs(y[q] - y[i]) < (cajas[q].h + c.h) / 2 + AIRE - 1);
        if (j === undefined) break;
        y[i] = y[j] - (cajas[j].h + c.h) / 2 - AIRE;
      }
      puestos.push(i);
    });
    return y;
  }
  const rotGas = g => `O₂ ${Kit.formatear(g.litros, 1)} L`;

  // Mientras no cambien las cantidades ni la sustancia, el tiempo solo mueve (gas y lupa).
  const forma = d => JSON.stringify([d.caso, d.sus, lista(d.items).map(i => [i.sus, i.n, i.rotulo]), d.gas ? d.gas.n : 0]);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: vistaDe,
    clave: d => d.caso,
    distancia: d => d.distancia || 8,
    construir(T, grupo, d, e, h) {
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), mat = (c, o) => h.material(c, o), osc = h.oscuro();
      const violeta = h.varCss('--c-f', VAR['c-f']), tinta = h.varCss('--ink', '#2d2340'), elem = s => El.color(s, osc ? 'oscuro' : 'claro');
      const pon = (geo, m, p) => { const x = new T.Mesh(geo, m); x.position.copy(V(p)); grupo.add(x); return x; };
      const caja = (p, t, c, o) => pon(new T.BoxGeometry(t[0] * k, t[1] * k, t[2] * k), mat(c, o), p);
      const cil = (p, r, alto, c, o, seg) => pon(new T.CylinderGeometry(r * k, r * k, alto * k, seg || h.SEG), mat(c, o), p);
      const lineas = (pts, c) => { const l = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.map(V)), new T.LineBasicMaterial({ color: new T.Color(c) })); grupo.add(l); return l; };
      const vidrio = o => ({ transparent: true, opacity: o, depthWrite: false });
      const obj = new T.Object3D();
      const varias = (geo, m, puntos) => {
        const x = new T.InstancedMesh(geo, m, puntos.length); x.frustumCulled = false;
        puntos.forEach((p, i) => { obj.position.copy(V(p)); obj.rotation.set(0, 0, 0); obj.scale.set(1, 1, 1); obj.updateMatrix(); x.setMatrixAt(i, obj.matrix); });
        x.instanceMatrix.needsUpdate = true; grupo.add(x); return x;
      };
      const rotulos = [], rotular = (p, t, o) => { const pos = V(p); rotulos.push({ el: h.etiqueta(pos, t, o || {}), pos }); };
      // Granos en las caras de la sal y del azúcar (puntos, sin mallas).
      const granos = (p, t, c) => {
        const q = [], g = i => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x) - 0.5; };
        for (let i = 0; i < 260; i++) { const e = i % 3, w = [g(i), g(i + 0.31), g(i + 0.67)]; w[e] = i % 2 ? 0.503 : -0.503; q.push(V([p[0] + w[0] * t[0], p[1] + w[1] * t[1], p[2] + w[2] * t[2]])); }
        grupo.add(new T.Points(new T.BufferGeometry().setFromPoints(q), new T.PointsMaterial({ color: new T.Color(c), size: 0.028 })));
      };
      const tocables = [], dice = (o, t) => { o.userData.texto = t; o.userData.dice = true; tocables.push(o); };
      // La bodega: mostrador de madera con canto oscuro, pared de losetas y una repisa con frascos. La pared solo se ve de
      // frente: al girar por detrás no tapa el mostrador.
      const s = sala(d), zp = -s.fondo / 2, u = d.caso === 'gas' ? 3 : 1;
      const tabla = caja([s.x, -0.4 * u, 0], [s.ancho, 0.8 * u, s.fondo], OBJ.madera); tabla.frustumCulled = false; caja([s.x, -1.1 * u, 0], [s.ancho * 0.97, 0.6 * u, s.fondo * 0.95], OBJ.canto);
      const par = pon(new T.PlaneGeometry(s.ancho * 1.5 * k, s.pared * k), mat(OBJ.pared), [s.x, s.pared / 2, zp]); par.material.side = T.FrontSide; if (par.material.emissive && !osc) par.material.emissive.set('#4c524e');
      const jt = [], paso = 2.5 * u;
      const an = s.ancho * 0.75;
      for (let y = paso; y < s.pared; y += paso) jt.push([s.x - an, y, zp + 0.04], [s.x + an, y, zp + 0.04]);
      for (let x = s.x - an + paso; x < s.x + an; x += paso) jt.push([x, 0, zp + 0.04], [x, s.pared, zp + 0.04]);
      const deAtras = [par, lineas(jt, OBJ.junta)];      // se esconden juntas cuando se mira por detrás de la pared
      const yr = s.pared - 4.6 * u, frascos = [-9.5, -7.4, -5.3, 5.3, 7.4, 9.5].map(x => s.x + x * s.ancho / 25);
      deAtras.push(caja([s.x, yr, zp + 1.1 * u], [s.ancho * 0.94, 0.35 * u, 2.2 * u], OBJ.repisa));
      deAtras.push(varias(new T.CylinderGeometry(0.8 * u * k, 0.8 * u * k, 2 * u * k, 14), mat(OBJ.frasco), frascos.map(x => [x, yr + 1.17 * u, zp + 1.1 * u])));
      deAtras.push(varias(new T.CylinderGeometry(0.84 * u * k, 0.84 * u * k, 0.4 * u * k, 14), mat(OBJ.tapa), frascos.map(x => [x, yr + 2.35 * u, zp + 1.1 * u])));

      // Los objetos del mostrador. Cada uno recibe sus medidas de nucleo/mol3d.js y devuelve lo que se puede tocar.
      const torno = (pts, c, o, x, y, z, seg) => { const m = pon(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0] * k, q[1] * k)), seg || h.SEG * 2), mat(c, o), [x, y, z]); m.material.side = T.DoubleSide; return m; };
      const barraEn = (p, q, r, c) => { const b = h.barra(V(p), V(q), r * k, c); grupo.add(b); return b; };
      const metal = { shininess: 95, specular: new T.Color('#9a9a9a') };
      const envase = (r, alto, x, y, z) => torno([[0, 0.02], [r + 0.02, 0.02], [r + 0.12, 0.1], [r + 0.12, alto], [r + 0.04, alto + 0.06], [r, alto]], OBJ.vidrio, vidrio(0.26), x, y, z);
      const objetos = {
        vaso(o, x, y, z) {
          const l = torno([[0, 0.06], [o.r, 0.06], [o.r, o.nivel], [0, o.nivel]], OBJ.H2O, { transparent: true, opacity: 0.8 }, x, y, z);
          const v = envase(o.r, o.alto, x, y, z); v.renderOrder = 2; return [l, v];
        },
        salero(o, x, y, z) {
          const hv = o.alto - o.tapa, l = torno([[0, 0.06], [o.r, 0.06], [o.r, o.nivel - 0.12], [o.r * 0.5, o.nivel + 0.1], [0, o.nivel + 0.16]], OBJ.NaCl, undefined, x, y, z);
          const R = o.r + 0.15, tp = torno([[R, 0], [R, o.tapa * 0.45], [R * 0.86, o.tapa * 0.75], [R * 0.5, o.tapa * 0.95], [0, o.tapa]], OBJ.acero, metal, x, y + hv, z), hoyos = [[0, 0], ...[0, 60, 120, 180, 240, 300].map(g => [0.62 * Math.cos(rad(g)), 0.62 * Math.sin(rad(g))])];
          varias(new T.SphereGeometry(0.13 * k, 8, 6), mat(OBJ.parche), hoyos.map(q => [x + q[0], y + hv + o.tapa * (1 - 0.06 * Math.hypot(...q)) - 0.03, z + q[1]]));
          const v = envase(o.r, hv, x, y, z); v.renderOrder = 2; return [l, tp, v];
        },
        bolsa(o, x, y, z) {
          // Papel craft con sus pliegues, la etiqueta, el borde abierto y el azúcar asomado; los granos son puntos.
          const w = o.ancho, a = w / 2, cuerpo = caja([x, y + o.nivel / 2, z], [w, o.nivel, w], OBJ.papel), g = 0.09;
          const bordes = [[0, a, w, g], [0, -a, w, g], [a, 0, g, w], [-a, 0, g, w]].map(q => caja([x + q[0], y + o.nivel + 0.4, z + q[1]], [q[2], 0.9, q[3]], OBJ.papel));
          const az = torno([[a * 1.36, 0], [a * 0.9, 0.3], [a * 0.35, 0.62], [0, 0.7]], OBJ.C12H22O11, undefined, x, y + o.nivel - 0.02, z, 4); az.rotation.y = Math.PI / 4;
          granos([x, y + o.nivel + 0.36, z], [w * 0.7, 0.3, w * 0.7], '#c9bfa6');
          caja([x, y + o.nivel * 0.45, z + a + 0.02], [w, Math.min(2.2, o.nivel * 0.4), 0.05], OBJ.banda);
          lineas([[x + a + 0.02, y, z], [x + a + 0.02, y + o.nivel, z], [x - a - 0.02, y, z], [x - a - 0.02, y + o.nivel, z], [x + a + 0.02, y, z - a], [x + a + 0.02, y + w * 0.4, z], [x + a + 0.02, y, z + a], [x + a + 0.02, y + w * 0.4, z]].filter((q, j) => o.nivel > w * 0.45 || j < 4), OBJ.canto);
          return [cuerpo, az, ...bordes];
        },
        rollo(o, x, y, z) {
          // Una sola hélice de alambre; las dos puntas sobresalen, como en un rollo de ferretería.
          const N = Math.max(12, Math.ceil(o.vueltas * 14)), pts = Array.from({ length: N + 1 }, (_, j) => { const g = j / N * o.vueltas; return V([x + o.r * Math.cos(2 * Math.PI * g), y + o.hilo + g * 2 * o.hilo, z + o.r * Math.sin(2 * Math.PI * g)]); });
          const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), N * 2, o.hilo * 0.97 * k, 6, false), mat(OBJ.Cu, metal)); grupo.add(m); return [m];
        },
        pernos(o, x, y, z) {
          return o.pernos.flatMap(p => {
            const e = p.escala, X = x + p.x, cab = pon(new T.CylinderGeometry(o.caras / Math.sqrt(3) * e * k, o.caras / Math.sqrt(3) * e * k, o.cabeza * e * k, 6), mat(OBJ.Fe, metal), [X, y + o.cabeza * e / 2, z]);
            const vas = cil([X, y + (o.cabeza + o.largo / 2) * e, z], o.r * e, o.largo * e, OBJ.Fe, metal);
            for (let j = 0; j < 11; j++) { const t = new T.Mesh(new T.TorusGeometry(o.r * e * k, 0.055 * e * k, 6, 24), mat('#6d747c', metal)); t.rotation.x = Math.PI / 2; t.position.copy(V([X, y + (o.cabeza + o.largo * (0.4 + 0.055 * j)) * e, z])); grupo.add(t); }
            return [cab, vas];
          });
        },
      };
      const vivos = { gas: null, lupas: [] };
      for (const i of lista(d.items)) {
        const [x, y, z] = lugar(d, i), L = i.lado;
        if (conBalanza(d)) {
          const w = anchoBal(i);
          caja([x, 0.45, z], [w, 0.9, w], i.elegida ? OBJ.pantalla : OBJ.balanza); caja([x, 1.1, z], [w - 0.4, 0.4, w - 0.4], OBJ.plato);
          caja([x, 0.45, z + w / 2 + 0.03], [w * 0.55, 0.5, 0.08], i.elegida ? OBJ.balanza : OBJ.pantalla);
        }
        if (i.atomos) {
          // Una partícula en el espacio que le toca: paredes de vidrio y sus átomos.
          const cub = caja([x, y + L / 2, z], [L, L, L], OBJ[i.sus], vidrio(0.16));
          dice(cub, `${i.nombre}, ${i.bonita}: ${i.atomos.length === 1 ? '1 átomo' : `${i.atomos.length} ${i.sus === 'NaCl' ? 'iones' : 'átomos'}`}.`);
          const ed = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(L * k, L * k, L * k)), new T.LineBasicMaterial({ color: new T.Color(tinta) })); ed.position.copy(V([x, y + L / 2, z])); grupo.add(ed);
          caja([x, 0.25, z], [L + 0.8, 0.5, L + 0.8], i.elegida ? OBJ.pantalla : OBJ.balanza);
          const g = new T.Group(); g.position.copy(V([x, y + L / 2, z])); grupo.add(g);
          const muchos = i.atomos.length > 3;
          for (const el of [...new Set(i.atomos.map(q => q.el))]) {
            const de = i.atomos.filter(q => q.el === el), r = de[0].r * L * k;
            const im = new T.InstancedMesh(new T.SphereGeometry(r, muchos ? 12 : h.SEG, muchos ? 8 : 16), mat(elem(el)), de.length); im.frustumCulled = false;
            de.forEach((q, j) => { obj.position.set(q.en[0] * L * k, q.en[1] * L * k, q.en[2] * L * k); obj.rotation.set(0, 0, 0); obj.scale.set(1, 1, 1); obj.updateMatrix(); im.setMatrixAt(j, obj.matrix); });
            g.add(im);
          }
          vivos.lupas.push({ g, base: g.position.clone() });
        } else {
          const texto = `${i.nombre}: ${Kit.formatear(i.n, 2)} mol, ${Kit.formatear(i.masa, 1)} g, ${Kit.formatear(i.volumen, 1)} mL.`;
          objetos[i.objeto.tipo](i.objeto, x, y, z).forEach(m => dice(m, texto));
          // Una marca violeta por cada mol completo: el nivel al que llega, o el anillo de cada perno.
          if (d.caso !== 'gas') i.objeto.marcas.forEach((yy, q) => {
            const o = i.objeto, m = [];
            if (o.tipo === 'bolsa') { const v = o.ancho / 2 + 0.06, e = [[-v, -v], [v, -v], [v, v], [-v, v]]; e.forEach((p, j) => { const g = e[(j + 1) % 4], l = barraEn([x + p[0], y + yy, z + p[1]], [x + g[0], y + yy, z + g[1]], 0.07, violeta); m.push(l); }); return; }
            const r = o.tipo === 'pernos' ? o.r + 0.08 : o.r + (o.tipo === 'rollo' ? o.hilo : 0.12) + 0.05;
            const t = new T.Mesh(new T.TorusGeometry(r * k, 0.07 * k, 8, 40), mat(violeta)); t.rotation.x = Math.PI / 2; t.position.copy(V([x + (o.tipo === 'pernos' ? o.pernos[q].x : 0), y + yy, z])); grupo.add(t);
          });
        }
        const c = colorRotulo(d);
        rotular(lugarRotulo(d, i), i.rotulo, c ? { color: c } : {});
      }
      if (d.gas) {
        const g = d.gas, geo = new T.BoxGeometry(g.lado * k, g.alto * k, g.lado * k), p = V([0, g.alto / 2, 0]);
        const cj = new T.Mesh(geo, mat(OBJ.vidrio, vidrio(0.16))); cj.position.copy(p); grupo.add(cj);
        dice(cj, `${Kit.formatear(g.n, 1)} mol de O₂: ${Kit.formatear(g.masa, 0)} g en ${Kit.formatear(g.litros, 1)} L.`);
        const ed = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: new T.Color(tinta) })); ed.position.copy(p); grupo.add(ed);
        const im = new T.InstancedMesh(new T.SphereGeometry(g.r * 0.72 * k, 10, 7), mat(elem('O')), g.moleculas.length * 2); im.frustumCulled = false; grupo.add(im);
        vivos.gas = im;
        rotular([0, g.alto + 3, 0], rotGas(g));
        // Pelota de fútbol (22 cm): cuero claro y sus doce parches, en los vértices de un icosaedro.
        const B = d.balon, cb = [31, B, -4];
        const bal = pon(new T.SphereGeometry(B * k, h.SEG, 16), mat(OBJ.cuero), cb); dice(bal, 'Una pelota de fútbol, de 22 cm de diámetro, para comparar tamaños.');
        const fi = (1 + Math.sqrt(5)) / 2, vs = []; for (const a of [-1, 1]) for (const b of [-fi, fi]) vs.push([0, a, b], [a, b, 0], [b, 0, a]);
        const pa = new T.InstancedMesh(new T.CircleGeometry(B * 0.36 * k, 5), mat(OBJ.parche), 12); pa.frustumCulled = false;
        vs.forEach((q, i) => { const w = new T.Vector3(...q).normalize(); obj.position.copy(V(cb)).addScaledVector(w, B * k * 1.0); obj.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), w); obj.scale.set(1, 1, 1); obj.updateMatrix(); pa.setMatrixAt(i, obj.matrix); });
        grupo.add(pa);
      }
      lista(d.elementos).forEach((q, i) => {
        const c = elem(q.el), x = xEl(d, i), alto = TUBO.alto * q.pct / 100;
        dice(cil([x, 0.3 + alto / 2, TUBO.z], TUBO.r - 0.12, alto, c), `${q.el}: ${Kit.formatear(q.pct, 1)} % de la masa.`);
        cil([x, 0.3 + TUBO.alto / 2, TUBO.z], TUBO.r, TUBO.alto, OBJ.vidrio, vidrio(0.3)); cil([x, 0.15, TUBO.z], TUBO.r + 0.5, 0.3, OBJ.tapa);
        const mk = []; for (let y = 1; y <= 10; y++) { const w = y % 5 ? 0.35 : 0.7; mk.push([x - w, 0.3 + y, TUBO.z + TUBO.r + 0.02], [x + w, 0.3 + y, TUBO.z + TUBO.r + 0.02]); } lineas(mk, OBJ.tapa);
        caja([x, 0.12, 4], [5.9, 0.24, 5.9], OBJ.bandeja);
        dice(varias(new T.SphereGeometry((RADIO[q.el] || 0.48) * k, 14, 10), mat(c), bolitas(d, q, i)), `${q.el}: ${rotAt(q)} en cada ${d.bonita}.`);
        rotular([x, TUBO.alto + 1.4, TUBO.z], rotEl(q)); rotular([x, 0, 7.9], rotAt(q));
      });
      // Antes de cada cuadro, con la vista del momento, se separan los rótulos que se pisarían.
      tabla.onBeforeRender = (r, esc3, camara) => {
        const W = r.domElement.clientWidth, H = r.domElement.clientHeight, nd = []; if (!W || !H) return;
        const deFrente = grupo.worldToLocal(camara.position.clone()).z > V([0, 0, zp]).z;
        deAtras.forEach(o => { o.visible = deFrente; });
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
      grupo.userData.vivos = vivos;
      SPEC.mover(T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma,
    mover(T, grupo, d) {
      const q = grupo.userData.vivos; if (!q) return false;
      const k = K(d);
      if (q.gas && d.gas) {
        const o = new T.Object3D(), r = d.gas.r * 0.55 * k;
        d.gas.moleculas.forEach((m, i) => {
          const p = aEsc(d, m.en), u = [Math.cos(m.giro) * Math.sin(m.inclina), Math.cos(m.inclina), Math.sin(m.giro) * Math.sin(m.inclina)];
          [-1, 1].forEach((s, j) => { o.position.set(p[0] + s * r * u[0], p[1] + s * r * u[1], p[2] + s * r * u[2]); o.updateMatrix(); q.gas.setMatrixAt(2 * i + j, o.matrix); });
        });
        q.gas.instanceMatrix.needsUpdate = true;
      }
      q.lupas.forEach((l, i) => { const w = d.items[i].tiembla || [0, 0, 0]; l.g.position.set(l.base.x + w[0] * k, l.base.y + w[1] * k, l.base.z + w[2] * k); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-mol-3d', dibujar, alt, montar, girar, forma, OBJ, VAR, bolitas, separar, SPEC };
});
