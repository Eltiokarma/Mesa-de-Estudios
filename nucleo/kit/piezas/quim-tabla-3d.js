/*
 * Pieza «quim-tabla-3d» (Mesa 5, 17 dic 2026; docs/3d.md): la tabla periódica del H al Kr acostada sobre una peana, con
 * una columna sobre cada casilla cuya altura es una propiedad (radio, ionización, electronegatividad, afinidad o carácter
 * metálico). Sobre el hueco de la tabla flota el átomo del elemento marcado, en el modelo de capas. Se gira con el dedo;
 * tocar una casilla la marca (userData.toque: la mesa lo lee con arrastres3d); tocar el átomo dice qué es cada parte.
 *
 * Afirmación de la figura: cada columna mide lo que da nucleo/periodica3d.js (valor / máximo de la propiedad, regla 1);
 * las flechas del suelo dicen hacia dónde crece; los anillos negros al pie marcan las excepciones a esa tendencia. El
 * átomo tiene tantas capas como su periodo y sus electrones de afuera son los de valencia; solo su tamaño está a escala
 * (el alt lo dice). La pieza no sabe química: dibuja lo que le pasan. Girar no cambia nada.
 *
 * datos = escena(v).datos de nucleo/periodica3d.js: { prop, sel, celdas: [{ Z, s, x, z, alto, sinValor, excepcion,
 *   clase }], franjas: { periodo, grupo }, flechas: [{ de, a }], escalera: [[[x, z], [x, z]]], atomo: { centro, rOut,
 *   nucleo, anillos: [{ n, r, electrones, valencia }], electrones: [{ pos, valencia }] }, rotulos: { valor, z, periodo,
 *   grupo, valencia }, alt }
 *
 * Colores (regla 4; los de la unidad, sin verde): Z y el núcleo naranja c-o; el periodo y las capas turquesa c-i; el
 * grupo carmín c-h; los electrones de valencia violeta c-f. La propiedad no es una de esas cuatro magnitudes: va en tinta
 * (su valor escrito en --ink; las columnas y las flechas en tinta suave, MUNDO.dato; la columna marcada, en --ink). Los
 * anillos de excepción, en tinta plena, se separan de las columnas por su claridad (22 dic: antes la propiedad iba en
 * verde c-d). Lo demás (la peana, las casillas, los electrones de adentro, la escalera) en tonos de la cáscara.
 *
 * Vida y atmósfera (con los skills de color, motion, diseño y aprendizaje multimedia): atmósfera común (luz de estudio,
 * brillo, entrada, inercia, latido al tocar); una peana de museo con canto oscuro y la tabla como un tablero de fichas;
 * al cambiar de propiedad las columnas crecen en ola, de izquierda a derecha (480 ms + 18 ms por grupo, se frenan al
 * llegar); el marcador baja sobre la casilla nueva (320 ms) y el átomo late al cambiar; los electrones de valencia
 * brillan un poco con su color. Sin nada de eso en ahorro o con movimiento reducido.
 *
 * Animación (docs/3d.md §6): forma(datos) depende solo de la propiedad; mover lleva el marcador, las franjas, el átomo y
 * los rótulos al elemento nuevo sin rearmar la escena (la mesa recorre la tabla sola con z en auto).
 * Presupuesto: casillas, columnas, anillos y electrones en InstancedMesh; unas 20 mallas y menos de 12 000 triángulos.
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
  const VISTA = { giro: -6, inclinacion: 56 };
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = () => Kit.ambiente3d;
  // Tonos de la cáscara (docs/diseno.md): nada de esto es color de variable. dato: la tinta suave de las columnas y las
  // flechas, 3:1 o más sobre la peana y sobre cualquier casilla (en oscuro, con algo más de luz propia).
  const MUNDO = {
    claro: { peana: '#ebdfe7', canto: '#4a3a57', ficha: '#fbf6f1', metal: '#b9aec0', semi: '#d9d0dc', nometal: '#fffdfb', noble: '#e9e3ef', tinta: '#3b2a4a', dato: '#5f5170', nube: '#d9cfe3' },
    // En oscuro (22 dic 2026, «Carácter metálico» contrastaba poco): las cuatro clases se separan más en claridad (antes el
    // semimetal y el no metal diferían 1,1:1) y ninguna ficha pasa de la claridad que deja a la columna 3:1 sobre ella
    // (antes, 2,3:1 sobre la ficha de metal). Siguen siendo tonos de la cáscara: ningún color de variable.
    oscuro: { peana: '#3a3048', canto: '#1c1526', ficha: '#4a3f5a', metal: '#544a66', semi: '#40364f', nometal: '#221b2c', noble: '#30283c', tinta: '#e9e1f2', dato: '#cbc0d8', nube: '#6b5f80' },
  };

  // ---------- Respaldo plano: la tabla vista desde arriba, con una barra por casilla ----------
  function alt(d) { return d.alt || 'Tabla periódica en 3D con una columna por elemento.'; }
  function dibujar(d) {
    const C = 18, W = 18 * C + 16, H = 4 * C + 150, k = x => Math.round(x * 10) / 10, x0 = 8, y0 = 128;
    const S = 1.1, SZ = 1.4;                                   // casilla y fila, en unidades de la escena (nucleo/periodica3d.js)
    const px = x => x0 + (x / S + 8.5) * C, pz = z => y0 + (z / SZ + 1.5) * C;
    const max = Math.max(...d.celdas.map(c => c.alto), 0.01);
    let s = '';
    for (const c of d.celdas) {
      const X = px(c.x), Y = pz(c.z), alto = c.alto / max * (C * 2.2);
      s += `<rect x="${k(X + 1)}" y="${k(Y + 1)}" width="${C - 2}" height="${C - 2}" rx="2" fill="var(--card,#fffaf6)" stroke="currentColor" stroke-opacity="${c.Z === d.sel ? 0.9 : 0.25}" stroke-width="${c.Z === d.sel ? 2 : 1}"/>`;
      if (!c.sinValor) s += `<rect x="${k(X + C * 0.3)}" y="${k(Y + C * 0.5 - alto)}" width="${k(C * 0.4)}" height="${k(alto)}" class="kit-dato" fill="currentColor" fill-opacity="${c.Z === d.sel ? 1 : 0.75}"/>`;
      if (c.excepcion) s += `<circle cx="${k(X + C / 2)}" cy="${k(Y + C * 0.78)}" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
      s += `<text x="${k(X + C / 2)}" y="${k(Y + C - 3)}" font-size="7" text-anchor="middle" fill="currentColor">${c.s}</text>`;
    }
    const a = d.atomo, cx = px(a.centro[0]), cy = 62, esc = 18;
    let at = `<circle cx="${k(cx)}" cy="${cy}" r="${k(a.nucleo * esc)}" fill="var(--c-o,#a95300)"/>`;
    for (const r of a.anillos) at += `<circle cx="${k(cx)}" cy="${cy}" r="${k(r.r * esc)}" fill="none" stroke="var(--c-i,#07746e)" stroke-width="1.4"/>`;
    for (const e of a.electrones) at += `<circle cx="${k(cx + (e.pos[0] - a.centro[0]) * esc)}" cy="${k(cy - (e.pos[1] - a.centro[1]) * esc)}" r="${e.valencia ? 3.2 : 2.4}" fill="${e.valencia ? 'var(--c-f,#6b3dbd)' : 'currentColor'}"/>`;
    const R = d.rotulos;
    const txt = `<text x="8" y="16" font-size="13" font-weight="700" fill="currentColor">${R.valor.texto}</text><text x="8" y="34" font-size="12" fill="var(--c-i,#07746e)">${R.periodo.texto}</text><text x="8" y="50" font-size="12" fill="var(--c-h,#c02a5c)">${R.grupo.texto}</text><text x="${k(cx)}" y="${cy + 58}" font-size="12" text-anchor="middle" fill="var(--c-o,#a95300)">${R.z.texto}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana, desde arriba." class="kit-svg" font-family="inherit">${s}${at}${txt}</svg>`;
  }

  // ---------- En vivo ----------
  const forma = d => JSON.stringify([d.prop, d.escalera.length]);
  const nombreClase = { metal: 'metal', semimetal: 'semimetal', 'no metal': 'no metal', 'gas noble': 'gas noble' };
  // Lleva el marcador, las franjas, el átomo y los rótulos al elemento marcado (sin rearmar).
  function marcar(T, u, d, h, animar) {
    const c = d.celdas[d.sel - 1], a = d.atomo, R = d.rotulos, quieto = !animar || h.ahorro || reducido() || !A();
    // Marcador: un rombo que baja sobre la columna marcada.
    const meta = { x: c.x, y: c.alto + 1.05, z: c.z };
    if (u.ida) u.ida.parar();
    if (quieto) { u.pin.position.set(meta.x, meta.y, meta.z); }
    else {
      const de = { x: u.pin.position.x, y: u.pin.position.y + 0.35, z: u.pin.position.z };
      u.ida = A().transicion(de, meta, A().DUR.medio, 'trasladar', p => { u.pin.position.set(p.x, p.y, p.z); h.pedir(); });
    }
    u.halo.position.set(c.x, 0.135, c.z);
    // Las columnas: la marcada, en tinta plena; las demás, en tinta suave.
    for (const x of d.celdas) u.columnas.setColorAt(x.Z - 1, x.Z === d.sel ? u.datoVivo : u.dato);
    u.columnas.instanceColor.needsUpdate = true;
    // Franjas del periodo (fila) y del grupo (columna).
    const fp = d.franjas.periodo, fg = d.franjas.grupo;
    u.fPer.position.set((fp.de[0] + fp.a[0]) / 2, 0.13, fp.de[1]); u.fPer.scale.set(Math.abs(fp.a[0] - fp.de[0]), 1, 1);
    u.fGru.position.set(fg.de[0], 0.131, (fg.de[1] + fg.a[1]) / 2); u.fGru.scale.set(1, 1, Math.abs(fg.a[1] - fg.de[1]));
    // El átomo.
    u.atomo.position.set(...a.centro);
    u.nucleo.scale.setScalar(a.nucleo / 0.4);
    u.nube.scale.setScalar(a.rOut);
    u.anillos.forEach((m, i) => { const r = a.anillos[i]; m.visible = !!r; if (r) m.scale.set(r.r, r.r, 1); });
    const m4 = new T.Matrix4();
    let ni = 0, nv = 0;
    for (const e of a.electrones) {
      m4.makeTranslation(e.pos[0] - a.centro[0], e.pos[1] - a.centro[1], 0);
      if (e.valencia) u.eVal.setMatrixAt(nv++, m4); else u.eIn.setMatrixAt(ni++, m4);
    }
    u.eIn.count = ni; u.eVal.count = nv;
    u.eIn.instanceMatrix.needsUpdate = true; u.eVal.instanceMatrix.needsUpdate = true;
    u.eIn.computeBoundingSphere(); u.eVal.computeBoundingSphere();
    if (u.selAntes !== d.sel && !quieto && A()) A().pulso(u.nucleo);
    u.selAntes = d.sel;
    // Un rótulo del átomo va en el plano de sus capas: su desvío desde el centro se inclina como el átomo.
    const V = r => (r.enAtomo ? new T.Vector3(...r.pos).sub(new T.Vector3(...a.centro)).applyEuler(u.atomo.rotation).add(new T.Vector3(...a.centro)) : new T.Vector3(...r.pos));
    h.moverEtiqueta(u.rot.valor, V(R.valor), R.valor.texto);
    h.moverEtiqueta(u.rot.z, V(R.z), R.z.texto);
    h.moverEtiqueta(u.rot.periodo, V(R.periodo), R.periodo.texto);
    h.moverEtiqueta(u.rot.grupo, V(R.grupo), R.grupo.texto);
    h.moverEtiqueta(u.rot.valencia, V(R.valencia), R.valencia.texto);
    u.datos = d;
  }
  // Nota al tocar: qué es lo tocado.
  function nota(d, o, hit) {
    const ud = o && o.userData; if (!ud || !d) return '';
    if (ud.que === 'casilla' && hit && hit.instanceId !== undefined) {
      const c = d.celdas[hit.instanceId]; if (!c) return '';
      return `${c.s}, ${nombreClase[c.clase]}${c.sinValor ? '; sin valor de esta propiedad' : ''}${c.excepcion ? '; rompe la tendencia' : ''}.`;
    }
    const a = d.atomo;
    if (ud.que === 'nucleo') return `Núcleo: ${a.Z} protones (Z = ${a.Z}).`;
    if (ud.que === 'valencia') return `Electrón de valencia: está en la capa ${a.anillos.length}, la de afuera.`;
    if (ud.que === 'interno') return 'Electrón de una capa de adentro.';
    return '';
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: () => VISTA,
    clave: () => 'tabla',
    forma,
    distancia: 33, distMin: 12, distMax: 50,       // 22 dic 2026: de 36 a 33 (más cerca, al girar se cortan las esquinas); a 360 px la tabla ocupaba tres cuartos del ancho del marco
    ambiente: { suelo: false },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.tabla);
      if (!piv) return false;
      const u = piv.userData;
      if (u.datos && u.datos.sel === d.sel) return true;        // un cuadro de la animación sin elemento nuevo
      marcar(T, u, d, h, true);
      return true;
    },
    tocar(o, hit) {
      let x = o; while (x && !(x.userData && x.userData.tabla)) x = x.parent;
      return nota(x && x.userData.datos, o, hit);
    },
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'];
      const naranja = h.varCss('--c-o', '#a95300'), turquesa = h.varCss('--c-i', '#07746e'),
        carmin = h.varCss('--c-h', '#c02a5c'), violeta = h.varCss('--c-f', '#6b3dbd');
      const piv = new T.Group(); grupo.add(piv);
      piv.position.y = -2.6;                          // la tabla abajo y el átomo arriba: el centro del cuadro, entre los dos
      const u = piv.userData = { tabla: true, rot: {}, datos: null, selAntes: null };
      const S = 1.1, SZ = 1.4, n = d.celdas.length, sinTocar = o => { o.raycast = () => {}; return o; };
      // La peana: una losa clara con canto oscuro, un poco más grande que la tabla.
      const losa = new T.Mesh(new T.BoxGeometry(18 * S + 2.6, 0.32, 4 * SZ + 2.6), h.material(M.peana));
      losa.position.set(0.15, -0.16, 0.1); piv.add(sinTocar(losa));
      const canto = new T.Mesh(new T.BoxGeometry(18 * S + 2.8, 0.18, 4 * SZ + 2.8), h.material(M.canto));
      canto.position.set(0.15, -0.38, 0.1); piv.add(sinTocar(canto));
      // Casillas: fichas bajas; en el carácter metálico, su tono dice la clase (metal más oscuro y con brillo).
      const fichas = new T.InstancedMesh(new T.BoxGeometry(S * 0.9, 0.12, SZ * 0.9), h.material('#ffffff', { shininess: d.prop === 'metal' ? 60 : 18 }), n);
      const m4 = new T.Matrix4(), col = new T.Color();
      const tono = { metal: M.metal, semimetal: M.semi, 'no metal': M.nometal, 'gas noble': M.noble };
      d.celdas.forEach((c, i) => {
        m4.makeTranslation(c.x, 0.06, c.z); fichas.setMatrixAt(i, m4);
        fichas.setColorAt(i, col.set(d.prop === 'metal' ? tono[c.clase] : M.ficha));
      });
      fichas.userData = { que: 'casilla', toque: 'casilla' };
      piv.add(fichas);
      // Columnas: una caja de alto 1 que se escala al alto de cada una; crecen en ola al armar.
      // El pie de cada columna, un poco más oscuro que la punta (colores por vértice): se lee el volumen y la altura.
      const caja = new T.BoxGeometry(S * 0.56, 1, S * 0.56), pos = caja.attributes.position, vc = [];
      const pie = osc ? 0.74 : 0.62;                 // en oscuro, el pie menos apagado: el cuerpo de la columna no se funde con la ficha
      for (let i = 0; i < pos.count; i++) { const k = pos.getY(i) > 0 ? 1 : pie; vc.push(k, k, k); }
      caja.setAttribute('color', new T.Float32BufferAttribute(vc, 3));
      const columnas = new T.InstancedMesh(caja, h.material('#ffffff', { vertexColors: true, shininess: 40, emissive: new T.Color(M.dato).multiplyScalar(osc ? 0.56 : 0.38) }), n);
      u.dato = new T.Color(M.dato); u.datoVivo = new T.Color(h.varCss('--ink', M.tinta));
      const crecer = f => {
        d.celdas.forEach((c, i) => {
          const g = Math.max(0, Math.min(1, (f * (1 + 17 * 0.04) - (c.x / S + 8.5) * 0.04)));
          const k = A() ? A().curvas.llegar(g) : g, alto = Math.max(0.001, c.alto * k);
          m4.makeScale(1, alto, 1).setPosition(c.x, 0.12 + alto / 2, c.z);
          if (c.sinValor) m4.makeScale(0.0001, 0.0001, 0.0001);
          columnas.setMatrixAt(i, m4);
        });
        columnas.instanceMatrix.needsUpdate = true; columnas.computeBoundingSphere();
      };
      d.celdas.forEach((c, i) => columnas.setColorAt(i, u.dato));
      columnas.userData = { que: 'casilla', toque: 'casilla' };
      piv.add(columnas); u.columnas = columnas;
      if (h.ahorro || reducido() || !A()) crecer(1);
      else { crecer(0); u.ola = A().transicion({ f: 0 }, { f: 1 }, A().DUR.largo + 18 * 17, 'lineal', v => { crecer(v.f); h.pedir(); }); }
      // Excepciones: un anillo fino al pie de la columna.
      const exc = d.celdas.filter(c => c.excepcion);
      if (exc.length) {
        const an = new T.InstancedMesh(new T.TorusGeometry(S * 0.38, 0.035, 6, Math.max(16, h.SEG)), h.material(M.tinta), exc.length);
        exc.forEach((c, i) => { m4.makeRotationX(Math.PI / 2).setPosition(c.x, 0.15, c.z); an.setMatrixAt(i, m4); });
        piv.add(sinTocar(an));
      }
      // Sin valor (un gas noble sin EN, un átomo sin anión estable): un aro tenue y plano. Lo ausente se ve ausente, no cero.
      const nulos = d.celdas.filter(c => c.sinValor);
      if (nulos.length) {
        const an = new T.InstancedMesh(new T.RingGeometry(S * 0.12, S * 0.2, 16), h.material(M.tinta, { transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false }), nulos.length);
        nulos.forEach((c, i) => { m4.makeRotationX(-Math.PI / 2).setPosition(c.x, 0.125, c.z); an.setMatrixAt(i, m4); });
        piv.add(sinTocar(an));
      }
      // Bajo el átomo, un charco de luz cálida sobre la peana (textura de lienzo, tonos de la cáscara): lo ancla a la mesa.
      if (typeof document !== 'undefined' && !h.ahorro) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const g2 = cv.getContext('2d'), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, osc ? 'rgba(255,214,170,0.30)' : 'rgba(255,236,205,0.95)'); gr.addColorStop(1, 'rgba(255,236,205,0)');
        g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
        const charco = new T.Mesh(new T.PlaneGeometry(9, 4.6), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
        charco.rotation.x = -Math.PI / 2; charco.position.set(d.atomo.centro[0], 0.005, d.atomo.centro[2]); charco.renderOrder = -1;
        piv.add(sinTocar(charco));
      }
      // Escalera entre metales y no metales (solo con el carácter metálico).
      if (d.escalera.length) {
        const pts = [];
        for (const [a, b] of d.escalera) pts.push(new T.Vector3(a[0], 0.16, a[1]), new T.Vector3(b[0], 0.16, b[1]));
        for (const [a, b] of d.escalera) {
          const largo = Math.hypot(b[0] - a[0], b[1] - a[1]), m = new T.Mesh(new T.BoxGeometry(largo + 0.08, 0.05, 0.08), h.material(M.tinta));
          m.position.set((a[0] + b[0]) / 2, 0.15, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
          piv.add(sinTocar(m));
        }
      }
      // Flechas de la tendencia, en el suelo, en el tono de las columnas.
      for (const f of d.flechas) piv.add(sinTocar(h.flecha(new T.Vector3(...f.de), new T.Vector3(...f.a), 0.07, M.dato)));
      // Franjas: la fila del periodo (turquesa) y la columna del grupo (carmín), translúcidas sobre las fichas.
      const franja = (c, w, dz) => { const m = new T.Mesh(new T.BoxGeometry(w, 0.02, dz), h.material(c, { transparent: true, opacity: 0.45, depthWrite: false })); return sinTocar(m); };
      u.fPer = franja(turquesa, 1, SZ * 0.98); u.fGru = franja(carmin, S * 0.98, 1);
      piv.add(u.fPer, u.fGru);
      // Marcador (un rombo de tinta) y el halo de la casilla marcada.
      u.pin = sinTocar(new T.Mesh(new T.OctahedronGeometry(0.42), h.material(M.tinta)));
      u.pin.scale.set(0.8, 1.3, 0.8);
      u.halo = sinTocar(new T.Mesh(new T.RingGeometry(S * 0.47, S * 0.56, Math.max(16, h.SEG)), h.material(M.tinta, { side: T.DoubleSide })));
      u.halo.rotation.x = -Math.PI / 2;
      piv.add(u.pin, u.halo);
      // El átomo: núcleo naranja, capas turquesa, electrones de adentro en tinta y de valencia violeta, y una nube tenue
      // del tamaño del átomo.
      const at = new T.Group(); piv.add(at); u.atomo = at;
      at.rotation.x = -rad(VISTA.inclinacion);        // el plano de las capas mira a la cámara en la vista de partida
      u.nucleo = new T.Mesh(new T.SphereGeometry(0.4, h.SEG, Math.round(h.SEG * 0.7)), h.material(naranja, { emissive: new T.Color(naranja).multiplyScalar(0.12) }));
      u.nucleo.userData = { que: 'nucleo' }; at.add(u.nucleo);
      u.nube = sinTocar(new T.Mesh(new T.SphereGeometry(1, h.SEG, Math.round(h.SEG * 0.7)), h.material(M.nube, { transparent: true, opacity: osc ? 0.1 : 0.13, depthWrite: false })));
      at.add(u.nube);
      u.anillos = [1, 2, 3, 4].map(() => { const m = sinTocar(new T.Mesh(new T.TorusGeometry(1, 0.035, 6, Math.max(32, h.SEG * 2)), h.material(turquesa))); at.add(m); return m; });
      const esf = r => new T.SphereGeometry(r, Math.max(10, h.SEG / 2), Math.max(7, Math.round(h.SEG * 0.35)));
      u.eIn = new T.InstancedMesh(esf(0.13), h.material(M.tinta), 36); u.eIn.userData = { que: 'interno' }; u.eIn.frustumCulled = false;
      u.eVal = new T.InstancedMesh(esf(0.19), h.material(violeta, { emissive: new T.Color(violeta).multiplyScalar(h.ahorro ? 0 : 0.25) }), 8);
      u.eVal.userData = { que: 'valencia' }; u.eVal.frustumCulled = false;
      at.add(u.eIn, u.eVal);
      // Rótulos (texto real, del color de su variable).
      const V = p => new T.Vector3(...p), R = d.rotulos;
      u.rot.valor = h.etiqueta(V(R.valor.pos), R.valor.texto, {});
      u.rot.z = h.etiqueta(V(R.z.pos), R.z.texto, { color: 'c-o' });
      u.rot.periodo = h.etiqueta(V(R.periodo.pos), R.periodo.texto, { color: 'c-i' });
      u.rot.grupo = h.etiqueta(V(R.grupo.pos), R.grupo.texto, { color: 'c-h' });
      u.rot.valencia = h.etiqueta(V(R.valencia.pos), R.valencia.texto, { color: 'c-f' });
      for (const el of Object.values(u.rot)) if (el && el.style) el.style.fontSize = '13px';
      marcar(T, u, d, h, false);
      return { tocables: [fichas, columnas, u.nucleo, u.eIn, u.eVal], aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-tabla-3d', dibujar, alt, montar, forma, nota, spec: SPEC, VISTA };
});
