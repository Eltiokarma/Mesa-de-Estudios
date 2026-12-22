/*
 * Pieza «rm-certeza-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): cinco recipientes de los que se saca a ciegas. Una
 * urna de vidrio con bolas, un cajón de medias, una caja de guantes izquierdos y derechos, unos casilleros con candado y
 * sus llaves, y un dominó con las fichas paradas de espaldas. No calcula nada (regla 1): qué sale, en qué orden y dónde
 * está cada objeto lo da nucleo/certezas3d.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso: 'urna' | 'medias' | 'guantes' | 'llaves' | 'domino', n, vista, distancia, centro
 *   objetos: [{ id, clase, ficha: [a, b] (dominó), en: [x, y, z], giro: [x, y, z] en grados }]
 *   discos: [{ id, en, r, papel: 'peor' (naranja) | 'obliga' (turquesa) | 'suerte' (gris), oculto }]   la marca de lo que salió
 *   rotulos: [{ id, en, texto, color, oculto }]   abiertos: [bool] por candado (llaves)   alt
 * }
 * Papeles de color de la unidad: naranja, lo que sale sin cumplir; turquesa, lo que obliga; gris, la sacada con suerte.
 * Los colores de los objetos son otros, más apagados o neutros (la prueba lo comprueba). Los objetos son de prueba
 * (data-prueba en el respaldo) y cada uno es una sola malla con los colores en sus vértices, para cuidar el presupuesto.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd' };
  const PAPEL = { peor: 'c-o', obliga: 'c-i' };
  const OBJ = {
    celeste: '#7dbbe6', negra: '#2b2a30', blanca: '#fbf8f1', azul: '#2f4468', franjaClara: '#c9d3e2', franjaGris: '#a9adb5',
    guante: '#d9b98c', palma: '#8d9aa8', punio: '#4a4c55', madera: '#cfa873', maderaClara: '#e0c295', maderaOsc: '#5b4638', carton: '#d4b58a', cartonOsc: '#b08f63',
    vidrio: '#cfe6ee', acero: '#a7b0b9', aceroOsc: '#454b54', puerta: '#8fa6b8', puertaOsc: '#847a86', bronce: '#e0bb55', candado: '#c6ccd2',
    marfil: '#f7f1e2', punto: '#2a2630', fieltro: '#cdbfd0', mantel: '#e8dfd2', suerte: '#8b8791', hueco: '#efe8dc',
  };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -14, inclinacion: 30 };
  const alt = d => d.alt || 'Un recipiente del que se saca a ciegas, en 3D: se gira con el dedo.';
  const cen = d => d.centro || [0, 0, 0];
  const mover0 = (d, p) => { const c = cen(d); return [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const colX = (n, c) => (c - (n - 1) / 2) * 0.66 + 0.25;

  // ---------- Escenario de cada caso: cajas [centro, tamaño, color] (la mesa siempre está) ----------
  function escenario(d) {
    const c = d.caso, xs = [[[0, -0.06, 0.2], [4, 0.12, 4], c === 'domino' ? 'fieltro' : c === 'llaves' ? 'mantel' : 'madera']];
    if (c === 'medias') {
      // La cómoda (detrás) y su cajón abierto, sin tapa: piso, frente con tirador, dos lados y fondo.
      xs.push([[0, 0.12, -0.92], [2.5, 0.24, 1.05], 'maderaClara'], [[0, 0.7, -1.52], [2.6, 1.4, 0.16], 'cartonOsc'], [[0, 0.42, -0.4], [2.5, 0.44, 0.07], 'maderaClara'],
        [[-1.22, 0.42, -0.92], [0.07, 0.44, 1.05], 'maderaClara'], [[1.22, 0.42, -0.92], [0.07, 0.44, 1.05], 'maderaClara'], [[0, 0.42, -0.34], [0.5, 0.08, 0.08], 'aceroOsc']);
    }
    if (c === 'guantes') {
      xs.push([[0, 0.03, -0.96], [2.5, 0.06, 1.1], 'carton'], [[0, 0.25, -0.42], [2.5, 0.5, 0.05], 'carton'], [[0, 0.25, -1.5], [2.5, 0.5, 0.05], 'carton'],
        [[-1.24, 0.25, -0.96], [0.05, 0.5, 1.1], 'cartonOsc'], [[1.24, 0.25, -0.96], [0.05, 0.5, 1.1], 'cartonOsc'], [[0, 0.27, -0.39], [0.9, 0.2, 0.01], 'marfil']);
    }
    if (c === 'llaves') {
      for (let k = 0; k < d.n; k++) {
        const x = colX(d.n, k);
        xs.push([[x, 0.72, -1.05], [0.64, 1.44, 0.7], 'puertaOsc'], [[x, 0.72, -0.69], [0.57, 1.34, 0.04], 'puerta']);
        for (const y of [1.12, 1.2, 1.28]) xs.push([[x, y, -0.665], [0.3, 0.025, 0.02], 'puertaOsc']);
        for (let f = 0; f < d.n; f++) xs.push([[x, 0.008, 0.15 + f * 0.36], [0.44, 0.012, 0.32], 'hueco']);   // el tablero de las pruebas
      }
    }
    return xs;
  }

  // ---------- Respaldo plano ----------
  const n1 = x => Math.round(x * 10) / 10;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const colorPapel = p => (PAPEL[p] ? `var(--${PAPEL[p]}, ${VAR[PAPEL[p]]})` : OBJ.suerte);
  const COLOR = { celeste: 'celeste', negra: 'negra', azul: 'azul', blanca: 'blanca', izquierdo: 'guante', derecho: 'guante', llave: 'bronce', simple: 'marfil', doble: 'marfil' };
  function envolvente(P0) {
    const P = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const media = ps => { const q = []; for (const p of ps) { while (q.length >= 2 && cruz(q[q.length - 2], q[q.length - 1], p) <= 0) q.pop(); q.push(p); } return q.slice(0, -1); };
    return media(P).concat(media(P.reverse()));
  }
  function dibujar(d) {
    const v = vistaDe(d), W = 320, H = 290, E = 66, partes = [];
    const p2 = p => { const q = girar(mover0(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const pts = l => l.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ');
    for (const [en, tam, c] of escenario(d)) {
      const es = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) es.push(p2([en[0] + x * tam[0] / 2, en[1] + y * tam[1] / 2, en[2] + z * tam[2] / 2]));
      partes.push(`<polygon class="kit-escenario" points="${pts(envolvente(es))}" fill="${OBJ[c]}" stroke="${OBJ.maderaOsc}" stroke-opacity="0.35"/>`);
    }
    for (const q of lista(d.discos)) if (!q.oculto) { const p = p2(q.en); partes.push(`<ellipse class="kit-marca" data-papel="${q.papel}" cx="${n1(p[0])}" cy="${n1(p[1])}" rx="${n1(q.r * E)}" ry="${n1(q.r * E * Math.sin(rad(v.inclinacion)))}" fill="${colorPapel(q.papel)}"/>`); }
    for (const o of lista(d.objetos)) {
      const p = p2(o.en), fill = OBJ[COLOR[o.clase]] || OBJ.marfil, borde = `fill="${fill}" stroke="${OBJ.maderaOsc}" stroke-width="1"`;
      let s;
      if (d.caso === 'urna') s = `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="13" ${borde}/>`;
      else if (d.caso === 'llaves') s = `<circle cx="${n1(p[0] - 9)}" cy="${n1(p[1])}" r="6" ${borde}/><rect x="${n1(p[0] - 4)}" y="${n1(p[1] - 2)}" width="18" height="4" ${borde}/>`;
      else {
        const t = d.caso === 'guantes' ? (o.clase === 'izquierdo' ? 'I' : 'D') : o.ficha && Math.abs(o.giro[1]) < 90 ? `${o.ficha[0]}|${o.ficha[1]}` : '';
        s = `<rect x="${n1(p[0] - 11)}" y="${n1(p[1] - 32)}" width="22" height="32" rx="${d.caso === 'domino' ? 3 : 8}" ${borde}/>${t ? `<text x="${n1(p[0])}" y="${n1(p[1] - 12)}" text-anchor="middle" font-size="11" fill="${OBJ.punto}">${t}</text>` : ''}`;
      }
      partes.push(`<g class="kit-objeto" data-prueba="1" data-clase="${o.clase}">${s}</g>`);
    }
    for (const r of lista(d.rotulos)) if (!r.oculto) { const p = p2(r.en); partes.push(`<text x="${n1(p[0])}" y="${n1(Math.min(H - 6, Math.max(14, p[1])))}" text-anchor="middle" font-size="13" font-weight="700" fill="${r.color ? `var(--${r.color}, ${VAR[r.color]})` : 'currentColor'}">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Lo que obliga a rearmar: el caso, cuántos hay y si sale con suerte. El avance solo mueve.
  const forma = d => JSON.stringify([d.escena, d.caso, d.n, lista(d.objetos).length, lista(d.discos).map(q => q.papel)]);
  // Mallas de la escena viva: escenario fundido en una, objetos, marcas y lo propio de cada caso.
  const mallas = d => 1 + lista(d.objetos).length + lista(d.discos).length + (d.caso === 'urna' ? 1 : 0) + (d.caso === 'llaves' ? 2 * d.n : 0);

  // ---------- En vivo ----------
  // Junta varias formas de color en una sola malla (posición, normal y color por vértice).
  function fundir(T, partes) {
    const pos = [], nor = [], col = [];
    for (const [geo, color, en, giro, esc3] of partes) {
      const g = geo.index ? geo.toNonIndexed() : geo, c = new T.Color(color);
      const m = new T.Matrix4().compose(new T.Vector3(...(en || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(giro || [0, 0, 0]).map(rad))), new T.Vector3(...(esc3 || [1, 1, 1])));
      g.applyMatrix4(m);
      const a = g.attributes.position.array, b = g.attributes.normal.array;
      for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(b[i]); }
      for (let i = 0; i < a.length / 3; i++) col.push(c.r, c.g, c.b);
      g.dispose(); if (g !== geo) geo.dispose();
    }
    const r = new T.BufferGeometry();
    r.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); r.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return r;
  }
  // Moldes: cada uno apoyado en y = 0 (menos la bola y la llave, centradas).
  const PUNTOS = { 0: [], 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]] };
  const MOLDE = {
    bola: (T, o) => [[new T.SphereGeometry(0.2, 18, 12), OBJ[o.clase]]],
    // Una media parada: la caña, el talón y el pie hacia un lado, con dos franjas.
    media: (T, o) => {
      const c = OBJ[o.clase], fr = o.clase === 'azul' ? OBJ.franjaClara : OBJ.franjaGris, sh = new T.Shape();
      sh.moveTo(-0.13, 0.62); sh.lineTo(-0.13, 0.14); sh.quadraticCurveTo(-0.14, 0, 0, 0); sh.lineTo(0.22, 0);
      sh.quadraticCurveTo(0.34, 0.02, 0.33, 0.1); sh.quadraticCurveTo(0.32, 0.19, 0.2, 0.19); sh.quadraticCurveTo(0.11, 0.2, 0.11, 0.3); sh.lineTo(0.11, 0.62); sh.lineTo(-0.13, 0.62);
      return [[new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 5 }), c, [-0.08, 0, -0.04]],
        [new T.BoxGeometry(0.285, 0.05, 0.125), fr, [-0.09, 0.56, 0]], [new T.BoxGeometry(0.285, 0.05, 0.125), fr, [-0.09, 0.45, 0]]];
    },
    // Guante de trabajo con los dedos arriba y la palma hacia el frente (+z), con sus parches. El izquierdo tiene el
    // pulgar a la izquierda de quien le ve la palma; el derecho es su reflejo.
    guante: (T, o) => {
      const s = o.clase === 'izquierdo' ? -1 : 1, g = OBJ.guante, ps = [[new T.BoxGeometry(0.42, 0.36, 0.13), g, [0, 0.36, 0]], [new T.CylinderGeometry(0.2, 0.22, 0.2, 14), OBJ.punio, [0, 0.1, 0], null, [1, 1, 0.5]],
        [new T.BoxGeometry(0.34, 0.28, 0.02), OBJ.palma, [0, 0.36, 0.07]]];
      [[0.158, 0.25], [0.053, 0.3], [-0.053, 0.28], [-0.158, 0.2]].forEach(([x, l]) => {
        ps.push([new T.CylinderGeometry(0.05, 0.053, l, 8), g, [s * x, 0.54 + l / 2, 0]], [new T.SphereGeometry(0.05, 8, 6), g, [s * x, 0.54 + l, 0]], [new T.BoxGeometry(0.06, l * 0.7, 0.02), OBJ.palma, [s * x, 0.54 + l / 2, 0.045]]);
      });
      ps.push([new T.CylinderGeometry(0.052, 0.062, 0.3, 8), g, [s * 0.28, 0.42, 0.01], [0, 0, -s * 42]], [new T.SphereGeometry(0.052, 8, 6), g, [s * 0.38, 0.53, 0.01]]);
      return ps;
    },
    // La ficha: cara de marfil con puntos hacia +z y espalda de madera oscura.
    domino: (T, o) => {
      const ps = [[new T.BoxGeometry(0.34, 0.64, 0.07), OBJ.marfil, [0, 0.32, 0.02]], [new T.BoxGeometry(0.34, 0.64, 0.04), OBJ.maderaOsc, [0, 0.32, -0.035]], [new T.BoxGeometry(0.28, 0.014, 0.01), OBJ.punto, [0, 0.32, 0.056]]];
      lista(o.ficha).forEach((k, i) => PUNTOS[k].forEach(([x, y]) => ps.push([new T.CylinderGeometry(0.034, 0.034, 0.012, 8), OBJ.punto, [x * 0.095, (i ? 0.165 : 0.475) + y * 0.09, 0.058], [90, 0, 0]])));
      return ps;
    },
    // La llave: la cabeza (aro) a la izquierda y los dientes a la derecha.
    llave: T => [[new T.TorusGeometry(0.1, 0.035, 8, 16), OBJ.bronce, [-0.2, 0, 0], [90, 0, 0]], [new T.CylinderGeometry(0.028, 0.028, 0.32, 8), OBJ.bronce, [0.04, 0, 0], [0, 0, 90]],
      [new T.BoxGeometry(0.035, 0.03, 0.1), OBJ.bronce, [0.12, 0, 0.05]], [new T.BoxGeometry(0.035, 0.03, 0.08), OBJ.bronce, [0.18, 0, 0.04]]],
  };
  const TIPO = { urna: 'bola', medias: 'media', guantes: 'guante', llaves: 'llave', domino: 'domino' };
  // Qué dice un objeto al tocarlo.
  const DICE = { celeste: 'Una bola celeste.', negra: 'Una bola negra.', azul: 'Una media azul.', izquierdo: 'Un guante izquierdo: míralo por la palma.', derecho: 'Un guante derecho: míralo por la palma.', llave: 'Una llave: abre un solo candado.', simple: 'Una ficha simple: sus dos lados son distintos.', doble: 'Una ficha doble: sus dos lados son iguales.' };

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso, d.vista || null]),
    distancia: d => d.distancia || 7,
    construir(T, grupo, d, e, h) {
      const V = p => new T.Vector3(...mover0(d, p));
      const pintada = (partes, o) => new T.Mesh(fundir(T, partes), h.material('#ffffff', Object.assign({ vertexColors: true }, o || {})));
      const fijo = escenario(d).map(([en, tam, c]) => [new T.BoxGeometry(...tam), OBJ[c], en]);
      if (d.caso === 'urna') fijo.push([new T.CylinderGeometry(0.72, 0.78, 0.1, h.SEG), OBJ.maderaOsc, [0, 0.05, -0.95]], [new T.TorusGeometry(0.7, 0.025, 8, h.SEG), OBJ.acero, [0, 1.5, -0.95], [90, 0, 0]]);
      const suelo = pintada(fijo); suelo.position.copy(V([0, 0, 0])); grupo.add(suelo);
      suelo.raycast = () => {};   // los rótulos de abajo quedan detrás de la mesa a propósito: no se atenúan
      if (d.caso === 'urna') {
        const vid = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 1.4, h.SEG, 1, true), h.material(OBJ.vidrio, { transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false }));
        vid.position.copy(V([0, 0.8, -0.95])); vid.renderOrder = 5; grupo.add(vid);
      }
      // Candados: el cuerpo queda en la puerta y el arco sube cuando ya se sabe su llave.
      const arcos = [];
      if (d.caso === 'llaves') for (let k = 0; k < d.n; k++) {
        const cuerpo = pintada([[new T.BoxGeometry(0.26, 0.22, 0.1), OBJ.candado, [0, 0, 0]], [new T.CylinderGeometry(0.035, 0.035, 0.012, 10), OBJ.punto, [0, 0, 0.055], [90, 0, 0]]]);
        cuerpo.position.copy(V([colX(d.n, k), 0.74, -0.6])); grupo.add(cuerpo);
        const arco = pintada([[new T.TorusGeometry(0.085, 0.022, 8, 14, Math.PI), OBJ.aceroOsc, [0, 0.06, 0]], [new T.CylinderGeometry(0.022, 0.022, 0.08, 8), OBJ.aceroOsc, [-0.085, 0.03, 0]], [new T.CylinderGeometry(0.022, 0.022, 0.05, 8), OBJ.aceroOsc, [0.085, 0.04, 0]]]);
        grupo.add(arco); arcos.push(arco);
      }
      const objetos = lista(d.objetos).map(o => {
        const g = new T.Group(); g.add(pintada(MOLDE[TIPO[d.caso]](T, o)));
        g.userData.texto = o.clase === 'blanca' ? (d.caso === 'medias' ? 'Una media blanca.' : 'Una bola blanca.') : DICE[o.clase] || '';
        g.userData.dice = true; g.rotation.order = 'YXZ'; grupo.add(g); return g;
      });
      const discos = lista(d.discos).map(q => {
        const c = PAPEL[q.papel] ? h.varCss(`--${PAPEL[q.papel]}`, VAR[PAPEL[q.papel]]) : OBJ.suerte;
        const m = new T.Mesh(new T.CylinderGeometry(q.r, q.r, 0.03, h.SEG), h.material(c)); m.position.copy(V(q.en)); grupo.add(m); return m;
      });
      const rotulos = lista(d.rotulos).map(r => h.etiqueta(V(r.en), r.texto, r.color ? { color: r.color } : {}));
      grupo.userData.vivos = { objetos, discos, rotulos, arcos, ultimo: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: objetos, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = p => new T.Vector3(...mover0(d, p));
      lista(d.objetos).forEach((o, i) => { const g = q.objetos[i]; g.position.copy(V(o.en)); g.rotation.set(rad(o.giro[0]), rad(o.giro[1]), rad(o.giro[2])); });
      lista(d.discos).forEach((x, i) => { q.discos[i].visible = !x.oculto; });
      lista(d.rotulos).forEach((r, i) => { q.rotulos[i].style.visibility = r.oculto ? 'hidden' : ''; h.moverEtiqueta(q.rotulos[i], V(r.en), r.texto); });
      q.arcos.forEach((a, k) => { const ab = !!lista(d.abiertos)[k]; a.position.copy(V([colX(d.n, k), ab ? 0.95 : 0.87, -0.6])); a.rotation.y = ab ? 0.7 : 0; });
      // La que obliga late una vez al llegar: señala el instante.
      const u = lista(d.discos).findIndex(x => x.papel === 'obliga' && !x.oculto), hay = u >= 0;
      if (q.ultimo === false && hay && d.caso !== 'llaves' && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.objetos[u]);
      q.ultimo = hay;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rm-certeza-3d', dibujar, alt, montar, girar, forma, mallas, escenario, colX, OBJ, VAR };
});
