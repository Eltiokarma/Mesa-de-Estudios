/*
 * Pieza «fis-optica-3d» (Mesa 3.0, 17 dic 2026): la vela frente a un espejo, una lente o el agua, con los rayos en el
 * espacio y la imagen que se forma. Es la figura de la mesa «La vela y sus imágenes» de fisica.optica-geometrica.
 *
 * Afirmación de la figura: dónde está la imagen, de qué tamaño, si es real o virtual, y por dónde va cada rayo lo
 * calcula nucleo/optica3d.js (regla 1); la pieza no sabe óptica: dibuja lo que le pasan. Girar no cambia nada.
 *
 * datos = {
 *   esc:    Optica3D.escena(valores)       // el caso entero, en cm (ver el encabezado del motor)
 *   av:     Optica3D.avance(esc, t)        // hasta dónde llegó la luz (s, en cm), si la imagen ya se formó, y en los
 *                                          // dos espejos qué imágenes ya aparecieron
 *   marco:  Optica3D.encuadre(caso)        // centro y tamaño del caso (la cámara no salta al mover dₒ)
 *   rotulos: { dO, dI, img, th, n, F }     // textos de los rótulos, con el número de la lectura ('dₒ = 15 cm')
 *   alt,
 * }
 * estado = {} (no se usa).
 *
 * Colores (regla 4, los de la unidad): la vela y dₒ, naranja (c-o); la imagen y dᵢ, violeta (c-f); los focos F, turquesa
 * (c-i); el ángulo θ entre los dos espejos, verde (c-d, libre en la unidad). Los rayos van en tinta, como en el banco
 * 2D (fis-banco-optico); la prolongación hacia una imagen virtual, punteada.
 *
 * El lugar (Mesa 3.0, con lo que pidió Karma en la tercera vuelta de Mesa 1.0: atmósfera, color y que se explique
 * sola): una mesa de madera en penumbra, iluminada por la vela (una luz cálida que sale de la llama y un charco de luz
 * en la madera); los espejos y lentes en un banco óptico de metal, con vidrio que brilla y su reflejo; la pantalla donde
 * cae la imagen real; un ojo donde llegan los rayos de una imagen virtual; una pecera de vidrio con agua. Todo eso usa
 * tonos de la cáscara (madera, metal, vidrio), nunca un color de variable.
 * Momentos que se explican solos: la luz sale de la llama (un punto dorado al frente de cada rayo), rebota o atraviesa,
 * y cuando llega la imagen aparece y late; en la pantalla se enciende la mancha de luz; con una imagen virtual, las
 * prolongaciones punteadas vuelven hasta ella. En los dos espejos, las imágenes aparecen en orden (primero las de una
 * reflexión) y laten al llegar. Con movimiento reducido o en ahorro: sin latidos, sin parpadeo de la llama ni luz de la
 * vela (ahorro); la mesa muestra todo formado (t = 100).
 *
 * Presupuesto (docs/3d.md): los rayos y sus puntos van en tres InstancedMesh; las rayas de las prolongaciones y de las
 * cuñas, en otra; unas 45 mallas en el caso más cargado y menos de 15 000 triángulos.
 * Animación (§6): forma(datos) depende del caso, dₒ, f y θ; mover solo cambia cuánto se ve de cada rayo, los puntos de
 * luz, la imagen y la llama.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) { require('../vivo3d.js'); require('../trazo.js'); }
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const S = 0.1;                                    // 1 cm = 0,1 de la escena
  const R_RAYO = 0.022, R_LUZ = 0.075;
  const VISTAS = {
    curvo: { giro: -24, inclinacion: 14 }, plano: { giro: 24, inclinacion: 16 }, dos: { giro: 0, inclinacion: 55 }, agua: { giro: -20, inclinacion: 10 },
  };
  const CURVOS = ['concavo', 'convexo', 'convergente', 'divergente'];
  const tipoDe = elem => (CURVOS.includes(elem) ? 'curvo' : elem);
  const vistaDe = d => VISTAS[tipoDe(d.esc.elem)];
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // El mundo, en tonos de la cáscara (docs/diseno.md): madera, metal, vidrio y la luz de la vela. Nada es color de variable.
  const MUNDO = {
    claro: { madera: '#8a5d45', veta: '#6a4433', luzMadera: '#a47358', metal: '#8f8a96', metalOsc: '#5c5766', vidrio: '#dfe9ef', espejo: '#c9d3dc',
      pantalla: '#f4ede4', agua: '#bcd6e0', pared: '#eadccb', paredGrano: '#dccab5', llama: '#ffd27a', llamaCentro: '#fff4d6', calido: '#ffb45c', ojo: '#fbf8f4', iris: '#4a3b55' },
    oscuro: { madera: '#6d4a3a', veta: '#53372b', luzMadera: '#87604c', metal: '#a49fae', metalOsc: '#6e6879', vidrio: '#c9d6df', espejo: '#aab6c2',
      pantalla: '#e6ddd2', agua: '#8fb3c2', pared: '#33283d', paredGrano: '#2a2133', llama: '#ffd27a', llamaCentro: '#fff4d6', calido: '#ffb45c', ojo: '#ece6ee', iris: '#2c2238' },
  };

  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // cm del motor → escena, centrada en el encuadre del caso.
  // En el banco, la vista de partida acerca el lado derecho (+x): el centro se corre un poco a la derecha para que no se corte.
  const centroDe = d => { const c = d.marco.centro; return CURVOS.includes(d.esc.elem) ? [c[0] + 0.05 * d.marco.tam[0], c[1], c[2]] : c; };
  const aEsc = (d, p) => { const c = centroDe(d); return [(p[0] - c[0]) * S, (p[1] - c[1]) * S, (p[2] - c[2]) * S]; };

  function alt(d) { return d.alt || `${d.esc.nombre}: imagen ${d.esc.texto}.`; }

  // ---------- Respaldo plano (SVG): todo proyectado desde la vista de partida ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, tam = Math.max(d.marco.tam[0], d.marco.tam[1] * 1.1, 20), E = 270 / (tam * S * 1.15);
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return { W, H, p2 };
  }
  function dibujar(d) {
    const T = Kit.trazo, n = x => T.n(x), { W, H, p2 } = plano(d), e = d.esc;
    let s = '';
    const linea = (a, b, o = {}) => { const A = p2(a), B = p2(b); return `<line x1="${n(A[0])}" y1="${n(A[1])}" x2="${n(B[0])}" y2="${n(B[1])}" stroke="${o.color || 'currentColor'}" stroke-width="${o.g || 1.5}"${o.dash ? ' stroke-dasharray="4 3"' : ''} stroke-opacity="${o.op || 1}" stroke-linecap="round"/>`; };
    const vela = (base, alto, color, virtual) => {
      const A = p2(base), B = p2([base[0], base[1] + alto, base[2]]);
      return `<line x1="${n(A[0])}" y1="${n(A[1])}" x2="${n(B[0])}" y2="${n(B[1])}" stroke="var(--${color})" stroke-width="6" stroke-linecap="round"${virtual ? ' stroke-opacity="0.55"' : ''}/><circle cx="${n(B[0])}" cy="${n(B[1])}" r="3.5" fill="var(--${color})"/>`;
    };
    // El elemento
    if (CURVOS.includes(e.elem)) {
      s += linea([0, -e.apertura, 0], [0, e.apertura, 0], { g: 3, op: 0.7 });
      s += linea([-60, 0, 0], [60, 0, 0], { g: 1, op: 0.3, dash: true });
      for (const F of e.focos) { const P = p2(F); s += `<circle cx="${n(P[0])}" cy="${n(P[1])}" r="3.5" fill="var(--c-i)"/>`; }
    } else if (e.elem === 'plano') s += linea([0, 0, -12], [0, 0, 12], { g: 3, op: 0.7 }) + linea([0, 22, 0], [0, 0, 0], { g: 3, op: 0.7 });
    else if (e.elem === 'dos') {
      const L = e.o * 1.5;
      for (const a of [e.th / 2, -e.th / 2]) s += linea([0, 0, 0], [L * Math.sin(rad(a)), 0, L * Math.cos(rad(a))], { g: 3, op: 0.75 });
      e.imagenes.forEach(im => { s += vela([im.x, 0, im.z], e.h, 'c-f', true); });
    } else s += linea([-20, 0, 0], [20, 0, 0], { g: 2, op: 0.5 });
    for (const r of e.rayos) {
      for (let k = 1; k < r.luz.length; k++) s += linea(r.luz[k - 1], r.luz[k], { g: 1.2, op: r.tipo === 'cono' ? 0.4 : 0.85 });
      if (r.virtual) s += linea(r.virtual[0], r.virtual[1], { g: 1, op: 0.6, dash: true });
    }
    if (e.elem === 'agua') {
      const P = p2(e.objeto), Q = p2(e.imagenEn);
      s += `<ellipse cx="${n(P[0])}" cy="${n(P[1])}" rx="9" ry="3" fill="var(--c-o)"/><ellipse cx="${n(Q[0])}" cy="${n(Q[1])}" rx="9" ry="3" fill="var(--c-f)" fill-opacity="0.6"/>`;
    } else if (e.elem !== 'dos' || true) {
      s += vela(e.objeto, e.h, 'c-o', false);
      if (e.cabe && e.imagenEn && e.elem !== 'dos') s += vela(e.imagenEn, e.altoImg, 'c-f', !e.img.real);
    }
    const r = d.rotulos || {};
    if (r.dO) { const P = p2(e.elem === 'agua' ? e.objeto : e.punta); s += T.rotulo(P[0], P[1] - 10, r.dO, { ancla: 'middle', color: 'h', peso: 700 }); }
    if (r.dI && e.cabe && e.imagenEn) { const P = p2([e.imagenEn[0], Math.max(e.altoImg, 0) + 2, e.imagenEn[2]]); s += T.rotulo(P[0], P[1] - 8, r.dI, { ancla: 'middle', color: 'd', peso: 700 }); }
    if (r.n) s += T.rotulo(W / 2, 18, r.n, { ancla: 'middle', peso: 700 });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')}" class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // ---------- Texturas de lienzo (sin archivos) ----------
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  const texDe = (T, c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  function texMesa(T, M, osc) {
    // Madera con vetas a lo largo, y el borde que se pierde en la penumbra (la mesa no tiene esquinas a la vista).
    return texDe(T, lienzo(512, 512, (g, w, h2) => {
      g.fillStyle = M.madera; g.fillRect(0, 0, w, h2);
      for (let k = 0; k < 46; k++) {
        g.strokeStyle = k % 4 ? M.veta : M.luzMadera; g.globalAlpha = k % 4 ? 0.45 : 0.3; g.lineWidth = k % 4 ? 1.6 : 1; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 6 + k * 11 + 2.2 * Math.sin(x / 41 + k * 1.3) + 0.9 * Math.sin(x / 9 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
      // Juntas de tablones.
      g.strokeStyle = M.veta; g.globalAlpha = 0.6; g.lineWidth = 2;
      for (const y of [128, 256, 384]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.globalAlpha = 1;
      // Penumbra: el borde se oscurece y se va.
      const sombra = g.createRadialGradient(w / 2, h2 / 2, w * 0.15, w / 2, h2 / 2, w * 0.5);
      sombra.addColorStop(0, 'rgba(20,10,20,0)'); sombra.addColorStop(1, `rgba(20,10,20,${osc ? 0.55 : 0.4})`);
      g.fillStyle = sombra; g.fillRect(0, 0, w, h2);
      g.globalCompositeOperation = 'destination-in';
      const a = g.createRadialGradient(w / 2, h2 / 2, w * 0.2, w / 2, h2 / 2, w * 0.5);
      a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.7, 'rgba(0,0,0,0.85)'); a.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = a; g.fillRect(0, 0, w, h2);
    }));
  }
  // Pared del cuarto: revoque con grano, un zócalo de madera abajo y el resplandor de la vela; arriba y a los lados se
  // pierde en el fondo de la tarjeta. xLuz: dónde cae el resplandor (0 a 1 del ancho).
  function texPared(T, M, xLuz, osc) {
    return texDe(T, lienzo(512, 256, (g, w, h2) => {
      g.fillStyle = M.pared; g.fillRect(0, 0, w, h2);
      let a = 7;
      const r = () => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return a / 4294967296; };
      g.fillStyle = M.paredGrano;
      for (let k = 0; k < 1400; k++) { g.globalAlpha = 0.25 + 0.4 * r(); g.fillRect(r() * w, r() * h2, 1.5, 1.5); }
      g.globalAlpha = 1;
      // Zócalo
      g.fillStyle = M.veta; g.globalAlpha = 0.55; g.fillRect(0, h2 - 26, w, 26); g.globalAlpha = 0.8; g.fillRect(0, h2 - 28, w, 3); g.globalAlpha = 1;
      const luz = g.createRadialGradient(w * xLuz, h2 * 0.62, 0, w * xLuz, h2 * 0.62, w * 0.32);
      luz.addColorStop(0, `rgba(255,205,130,${osc ? 0.42 : 0.5})`); luz.addColorStop(0.5, `rgba(255,190,110,${osc ? 0.16 : 0.18})`); luz.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = luz; g.fillRect(0, 0, w, h2);
      g.globalCompositeOperation = 'destination-in';
      const v = g.createLinearGradient(0, 0, 0, h2); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.35, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = v; g.fillRect(0, 0, w, h2);
      const hz = g.createLinearGradient(0, 0, w, 0); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.18, 'rgba(0,0,0,1)'); hz.addColorStop(0.82, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = hz; g.fillRect(0, 0, w, h2);
    }));
  }
  const texResplandor = (T, c0, c1) => texDe(T, lienzo(64, 64, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, c0); gr.addColorStop(0.35, c1); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  }));
  // Reflejo del vidrio: una franja diagonal clara y otra fina (dice «vidrio» sin tapar lo que está detrás).
  const texReflejo = T => texDe(T, lienzo(128, 128, (g, w) => {
    const franja = (x0, x1, a) => {
      g.save(); g.beginPath(); g.moveTo(x0, w); g.lineTo(x0 + 40, 0); g.lineTo(x1 + 40, 0); g.lineTo(x1, w); g.closePath(); g.clip();
      const gr = g.createLinearGradient(x0, 0, x1 + 40, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w); g.restore();
    };
    franja(4, 26, 0.75); franja(32, 38, 0.6);
  }));

  // ---------- En vivo ----------
  const forma = d => JSON.stringify([d.esc.caso, d.esc.o, d.esc.f, d.esc.th || 0]);
  const sinToque = o => { o.raycast = () => {}; return o; };

  // Los tramos de cada rayo (luz y rastro) y sus largos acumulados, para dibujar hasta donde llegó la luz.
  function tramosDe(d) {
    const out = [];
    d.esc.rayos.forEach((r, i) => {
      let acum = 0;
      for (let k = 1; k < r.luz.length; k++) {
        const a = r.luz[k - 1], b = r.luz[k], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        out.push({ i, a, b, l, desde: acum, cono: r.tipo === 'cono' });
        acum += l;
      }
    });
    return out;
  }
  // Rayas de una línea punteada (prolongaciones y cuñas): [[a, b]…] en cm.
  function rayas(segs, largoRaya = 1.1, hueco = 0.8) {
    const out = [];
    for (const [a, b] of segs) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.floor(l / (largoRaya + hueco)));
      for (let k = 0; k < n; k++) {
        const t0 = k * (largoRaya + hueco) / l, t1 = Math.min(1, t0 + largoRaya / l);
        out.push([[0, 1, 2].map(q => a[q] + (b[q] - a[q]) * t0), [0, 1, 2].map(q => a[q] + (b[q] - a[q]) * t1)]);
      }
    }
    return out;
  }
  // Escribe en `im` (InstancedMesh de cilindros de alto 1) el tramo de a a b (en cm) con fracción f de su largo.
  function ponerTramo(T, im, k, d, a, b, f, tmp) {
    const A = new T.Vector3(...aEsc(d, a)), B = new T.Vector3(...aEsc(d, b)), v = B.clone().sub(A), l = v.length() * Math.max(0, Math.min(1, f));
    if (l < 1e-5) { tmp.m.makeScale(0, 0, 0); im.setMatrixAt(k, tmp.m); return; }
    tmp.q.setFromUnitVectors(tmp.Y, v.normalize());
    tmp.p.copy(A).addScaledVector(v, l / 2);
    tmp.s.set(1, l, 1);
    tmp.m.compose(tmp.p, tmp.q, tmp.s); im.setMatrixAt(k, tmp.m);
  }

  // La vela: cuerpo, mecha, llama y su resplandor. alto: hasta la punta de la llama (cm); negativo, cabeza abajo.
  function vela(T, h, color, alto, o) {
    const g = new T.Group(), sgn = Math.sign(alto) || 1, k = Math.abs(alto) / 5;
    const cuerpo = new T.Mesh(new T.CylinderGeometry(1.1 * S * k, 1.2 * S * k, 3.6 * S * k, Math.max(10, h.SEG / 2)), h.material(color, o.cuerpo));
    cuerpo.position.y = sgn * 1.8 * S * k; g.add(cuerpo);
    const borde = new T.Mesh(new T.TorusGeometry(1.0 * S * k, 0.16 * S * k, 6, Math.max(10, h.SEG / 2)), h.material(color, o.cuerpo));
    borde.rotation.x = Math.PI / 2; borde.position.y = sgn * 3.6 * S * k; g.add(borde);
    const llama = new T.Mesh(new T.SphereGeometry(0.42 * S * k, 12, 10), o.llama);
    llama.scale.set(1, 2.1 * sgn, 1); llama.position.y = sgn * 4.35 * S * k; g.add(llama);
    g.userData.llama = llama; g.userData.cuerpo = cuerpo;
    return g;
  }

  function construir(T, grupo, d, e0, h) {
    const e = d.esc, osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'], tipo = tipoDe(e.elem);
    const tinta = h.varCss('--ink', '#2d2340'), cO = h.varCss('--c-o', '#a95300'), cF = h.varCss('--c-f', '#6b3dbd'), cI = h.varCss('--c-i', '#07746e'), cD = h.varCss('--c-d', '#3d6b0c');
    const extras = !h.ahorro && !reducido();
    const u = { forma: forma(d), tramos: tramosDe(d), formada: null, visibles: null };
    grupo.userData.optica = u;
    const P = p => new T.Vector3(...aEsc(d, p));
    const tocables = [];
    const mesaY = d.marco.mesa;

    // La mesa de madera, en penumbra.
    const mesa = sinToque(new T.Mesh(new T.PlaneGeometry(14, 10), new T.MeshLambertMaterial({ map: texMesa(T, M, osc), transparent: true, depthWrite: false })));
    mesa.rotation.x = -Math.PI / 2; mesa.position.copy(P([d.marco.centro[0], mesaY, d.marco.centro[2]])); mesa.renderOrder = -2;
    grupo.add(mesa);
    // La pared del fondo, con el resplandor de la vela (detrás de todo; en la pecera y los dos espejos, más atrás).
    const zPared = d.marco.centro[2] - (e.elem === 'dos' ? 1.6 * e.o + 6 : tipo === 'curvo' ? 26 : 22), anchoP = 140, altoP = 70;
    const xLuz = 0.5 + ((e.elem === 'agua' ? 0 : e.objeto[0]) - d.marco.centro[0]) / anchoP;
    const pared = sinToque(new T.Mesh(new T.PlaneGeometry(anchoP * S, altoP * S), new T.MeshLambertMaterial({ map: texPared(T, M, Math.max(0.1, Math.min(0.9, xLuz)), osc), transparent: true, depthWrite: false })));
    pared.position.copy(P([d.marco.centro[0], mesaY + altoP / 2, zPared])); pared.renderOrder = -3; grupo.add(pared);
    // El charco de luz de la vela sobre la madera (o sobre el agua, en la pecera).
    const charco = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texResplandor(T, 'rgba(255,214,140,0.55)', 'rgba(255,190,110,0.22)'), transparent: true, depthWrite: false })));
    charco.rotation.x = -Math.PI / 2; charco.renderOrder = -1;

    // Materiales comunes.
    const metal = h.material(M.metal, h.ahorro ? {} : { shininess: 80 }), metalOsc = h.material(M.metalOsc, h.ahorro ? {} : { shininess: 60 });
    const llamaMat = new T.MeshBasicMaterial({ color: new T.Color(M.llama) });
    const vidrio = (c, op) => h.material(c, Object.assign({ transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }, h.ahorro ? {} : { shininess: 120 }));
    const reflejo = h.ahorro ? null : new T.MeshBasicMaterial({ map: texReflejo(T), transparent: true, opacity: osc ? 0.45 : 0.85, depthWrite: false, side: T.DoubleSide });
    const poste = (x, z, yTop, r = 0.35) => {
      const l = (yTop - mesaY) * S, m = new T.Mesh(new T.CylinderGeometry(r * S, r * S, l, 10), metal);
      m.position.copy(P([x, (yTop + mesaY) / 2, z])); grupo.add(m);
      const pie = new T.Mesh(new T.CylinderGeometry(1.6 * S, 1.9 * S, 0.6 * S, 16), metalOsc);
      pie.position.copy(P([x, mesaY + 0.3, z])); grupo.add(pie);
    };

    // ---- La vela (objeto) ----
    let objeto = null;
    if (e.elem !== 'agua') {
      objeto = vela(T, h, cO, e.h, { llama: llamaMat, cuerpo: { emissive: new T.Color(cO).multiplyScalar(0.18) } });
      objeto.position.copy(P(e.objeto)); grupo.add(objeto);
      objeto.userData.tipo = 'vela'; objeto.userData.cuerpo.userData.tipo = 'vela'; tocables.push(objeto.userData.cuerpo);
      if (tipo === 'curvo') poste(e.objeto[0], 0, -0.1);
      charco.scale.set(2.6, 2.6, 1); charco.position.copy(P([e.objeto[0], mesaY + 0.05, e.objeto[2]]));
      grupo.add(charco);
      // Resplandor de la llama y la luz de la vela, que alumbra la madera y el vidrio.
      if (!h.ahorro) {
        const halo = sinToque(new T.Sprite(new T.SpriteMaterial({ map: texResplandor(T, 'rgba(255,240,200,0.95)', 'rgba(255,200,110,0.45)'), transparent: true, depthWrite: false })));
        halo.scale.set(1.1, 1.1, 1); halo.position.copy(P(e.punta)); grupo.add(halo); u.halo = halo;
        const luz = new T.PointLight(new T.Color(M.calido), osc ? 1.4 : 0.9, 4.5, 1.6); luz.position.copy(P([e.punta[0], e.punta[1] + 1, e.punta[2]])); grupo.add(luz);
      }
    }
    u.objeto = objeto;

    // ---- El elemento ----
    const A = e.apertura;
    if (tipo === 'curvo') {
      // El banco óptico: un riel de metal a lo largo del eje, sobre la mesa.
      const xs = [e.objeto[0] - 4, 4];
      if (e.pantalla) xs.push(e.pantalla[0] + 4);
      if (e.ojo) xs.push(e.ojo[0] + (e.ojo[0] < 0 ? -3 : 3));
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      const riel = new T.Mesh(new T.BoxGeometry((x1 - x0) * S, 0.8 * S, 2.4 * S), metalOsc);
      riel.position.copy(P([(x0 + x1) / 2, mesaY + 0.4, 0])); grupo.add(riel);
      const filo = new T.Mesh(new T.BoxGeometry((x1 - x0) * S, 0.15 * S, 0.5 * S), metal);
      filo.position.copy(P([(x0 + x1) / 2, mesaY + 0.85, 0])); grupo.add(filo);
      if (e.elem === 'convergente' || e.elem === 'divergente') {
        // Lente: perfil torneado (más gruesa al centro si junta; más delgada si separa), vidrio con reflejo y aro de metal.
        const conv = e.elem === 'convergente', pts = [];
        for (let k = 0; k <= 12; k++) { const r = A * k / 12, g = conv ? 0.9 + 1.1 * (1 - (r / A) ** 2) : 0.35 + 1.3 * (r / A) ** 2; pts.push(new T.Vector2(r * S, g * S)); }
        for (let k = 12; k >= 0; k--) pts.push(new T.Vector2(pts[k].x, -pts[k].y));
        const lente = new T.Mesh(new T.LatheGeometry(pts, h.ahorro ? 16 : 32), vidrio(M.vidrio, 0.42));
        lente.rotation.z = Math.PI / 2; lente.position.copy(P([0, 0, 0])); grupo.add(lente);
        lente.userData.tipo = 'lente'; tocables.push(lente); u.elemento = lente;
        if (reflejo) { const rf = sinToque(new T.Mesh(new T.CircleGeometry(A * S * 0.96, 32), reflejo)); rf.rotation.y = Math.PI / 2; rf.position.copy(P([conv ? -0.95 : -0.6, 0, 0])); grupo.add(rf); }
        const aro = new T.Mesh(new T.TorusGeometry(A * S, 0.35 * S, 8, h.ahorro ? 24 : 40), e.caso === 'lupa' ? h.material(M.metalOsc, { shininess: 90 }) : metal);
        aro.rotation.y = Math.PI / 2; aro.position.copy(P([0, 0, 0])); grupo.add(aro);
        if (e.caso === 'lupa') {
          // Lupa: mango de madera, inclinado hacia abajo, en vez de poste.
          const mango = new T.Mesh(new T.CylinderGeometry(0.7 * S, 0.85 * S, 9 * S, 12), h.material(M.madera, { shininess: 40 }));
          mango.position.copy(P([0, -A - 4.3, 0])); grupo.add(mango);
          const casq = new T.Mesh(new T.CylinderGeometry(0.75 * S, 0.75 * S, 1.2 * S, 12), metal); casq.position.copy(P([0, -A - 0.5, 0])); grupo.add(casq);
        } else poste(0, 0, -A - 0.2);
      } else {
        // Espejo curvo: casquete de esfera de radio 2|f|; cóncavo mira a la vela, convexo le da la espalda.
        const R = 2 * Math.abs(e.f), cap = Math.asin(Math.min(0.95, A / R));
        const geo = new T.SphereGeometry(R * S, h.ahorro ? 20 : 36, 10, 0, 2 * Math.PI, 0, cap);
        const esp = new T.Mesh(geo, vidrio(M.espejo, 0.55));
        const conc = e.elem === 'concavo';
        // El polo de la esfera (eje +y de la geometría) va al vértice del espejo, en x = 0.
        esp.rotation.z = conc ? -Math.PI / 2 : Math.PI / 2;
        esp.position.copy(P([conc ? -R : R, 0, 0])); grupo.add(esp);
        esp.userData.tipo = 'espejo'; tocables.push(esp); u.elemento = esp;
        const ra = R * Math.sin(cap), xa = conc ? -(R - R * Math.cos(cap)) : (R - R * Math.cos(cap));
        const aro = new T.Mesh(new T.TorusGeometry(ra * S, 0.4 * S, 8, h.ahorro ? 24 : 40), e.caso === 'maquillaje' ? h.material('#c9a27e', { shininess: 90 }) : metalOsc);
        aro.rotation.y = Math.PI / 2; aro.position.copy(P([xa, 0, 0])); grupo.add(aro);
        // Dorso: un disco oscuro detrás del aro, para que se lea de qué lado refleja.
        poste(xa + (conc ? 0 : 0), 0, -ra - 0.2);
      }
      // Los focos F, en turquesa, sobre el eje (con un punteado del eje, muy suave).
      u.focos = e.focos.map(F => {
        const b = new T.Mesh(new T.SphereGeometry(0.55 * S, 14, 10), h.material(cI, { emissive: new T.Color(cI).multiplyScalar(0.25) }));
        b.position.copy(P(F)); b.userData.tipo = 'foco'; grupo.add(b); tocables.push(b); return b;
      });
      // La pantalla, donde cae la imagen real.
      if (e.pantalla) {
        const alto = Math.max(16, Math.abs(e.altoImg) + 6), ancho = 16;
        const pan = new T.Mesh(new T.BoxGeometry(0.4 * S, alto * S, ancho * S), h.material(M.pantalla, { shininess: 10 }));
        const xp = e.pantalla[0] + 1.3 * Math.abs(e.altoImg) / 5 + 0.6;   // justo detrás del cuerpo de la imagen
        pan.position.copy(P([xp, e.altoImg < 0 ? -alto / 2 + 3 : alto / 2 - 3, 0])); grupo.add(pan);
        pan.userData.tipo = 'pantalla'; tocables.push(pan);
        const yTop = e.altoImg < 0 ? -alto + 3 : -3;
        poste(xp, 0, Math.min(yTop, -3));
        const mancha = sinToque(new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ map: texResplandor(T, 'rgba(255,236,190,0.9)', 'rgba(255,200,120,0.4)'), transparent: true, opacity: 0, depthWrite: false })));
        mancha.rotation.y = -Math.PI / 2; mancha.scale.set(Math.abs(e.altoImg) * S * 0.9 + 0.3, Math.abs(e.altoImg) * S * 0.9 + 0.3, 1);
        mancha.position.copy(P([xp - 0.25, e.altoImg * 0.55, 0])); grupo.add(mancha); u.mancha = mancha;
      }
    } else if (e.elem === 'plano' || e.elem === 'dos') {
      // Espejos de pie, con marco de madera; el vidrio deja ver la imagen detrás (así se lee dónde está).
      const alto = e.elem === 'plano' ? 18 : 13, ancho = e.elem === 'plano' ? 24 : e.o * 1.55;
      const espejo = (angulo) => {
        const g = new T.Group();
        const vid = new T.Mesh(new T.PlaneGeometry(ancho * S, alto * S), vidrio(M.espejo, 0.5));
        vid.position.set(e.elem === 'plano' ? 0 : ancho * S / 2, alto * S / 2, 0); g.add(vid);
        vid.userData.tipo = 'espejo'; tocables.push(vid);
        if (reflejo) { const rf = sinToque(new T.Mesh(new T.PlaneGeometry(ancho * S, alto * S), reflejo)); rf.position.copy(vid.position); rf.position.z += 0.003; g.add(rf); }
        const marco = h.material(M.madera, { shininess: 40 }), gr = 0.9 * S;
        for (const [w2, h2, x, y] of [[ancho * S + gr, gr, vid.position.x, alto * S + gr / 2], [ancho * S + gr, gr, vid.position.x, gr / 2], [gr, alto * S, vid.position.x - ancho * S / 2, alto * S / 2], [gr, alto * S, vid.position.x + ancho * S / 2, alto * S / 2]]) {
          const b = new T.Mesh(new T.BoxGeometry(w2, h2, gr), marco); b.position.set(x, y, -gr / 2 - 0.002); g.add(b);
        }
        return { g, angulo };
      };
      if (e.elem === 'plano') {
        const { g } = espejo(0); g.rotation.y = Math.PI / 2; g.position.copy(P([0, 0, 0])); grupo.add(g);
      } else {
        for (const a of [e.th / 2, -e.th / 2]) {
          const { g } = espejo(a);
          // El espejo sale de la bisagra en la dirección a (desde +z hacia +x); su cara mira a la vela.
          g.rotation.y = rad(a) - Math.PI / 2 + (a < 0 ? Math.PI : 0);
          if (a < 0) g.scale.x = -1;
          g.position.copy(P([0, 0, 0])); grupo.add(g);
        }
        // Las cuñas: rectas punteadas en la mesa que reparten la vuelta en 360°/θ partes; en cada una hay una vela.
        const L = e.o * 1.45, segs = e.sectores.filter(a => Math.abs(Math.abs(a) - e.th / 2) > 1e-6).map(a => [[0, 0.05, 0], [L * Math.sin(rad(a)), 0.05, L * Math.cos(rad(a))]]);
        u.cunas = rayas(segs, 1.2, 1);
        // Bisagra
        const bis = new T.Mesh(new T.CylinderGeometry(0.5 * S, 0.5 * S, alto * S, 10), metal); bis.position.copy(P([0, alto / 2, 0])); grupo.add(bis);
      }
    } else {
      // Pecera: vidrio, agua y la moneda en el fondo.
      const prof = 42, ancho = 40, fondo = 22;
      const caja = new T.BoxGeometry(ancho * S, (prof + 4) * S, fondo * S);
      const vid = new T.Mesh(caja, vidrio(M.vidrio, 0.16)); vid.position.copy(P([0, -prof / 2 + 2, 0])); grupo.add(vid);
      grupo.add(new T.LineSegments(new T.EdgesGeometry(caja), new T.LineBasicMaterial({ color: new T.Color(M.metalOsc), transparent: true, opacity: 0.8 })).translateX(vid.position.x).translateY(vid.position.y).translateZ(vid.position.z));
      const agua = new T.Mesh(new T.BoxGeometry((ancho - 0.6) * S, prof * S, (fondo - 0.6) * S), vidrio(M.agua, 0.3));
      agua.position.copy(P([0, -prof / 2, 0])); grupo.add(agua); agua.userData.tipo = 'agua'; tocables.push(agua);
      const sup = sinToque(new T.Mesh(new T.PlaneGeometry((ancho - 0.6) * S, (fondo - 0.6) * S), vidrio('#ffffff', osc ? 0.12 : 0.28)));
      sup.rotation.x = -Math.PI / 2; sup.position.copy(P([0, 0.02, 0])); grupo.add(sup);
      if (reflejo) { const rf = sinToque(new T.Mesh(new T.PlaneGeometry(ancho * S, (prof + 4) * S), reflejo)); rf.position.copy(P([0, -prof / 2 + 2, fondo / 2 + 0.05])); grupo.add(rf); }
      // El fondo de grava sube hasta la moneda (dₒ cambia lo hondo que está el fondo).
      const hA = Math.max(1, prof + e.objeto[1] - 0.25);
      const arena = new T.Mesh(new T.BoxGeometry((ancho - 0.6) * S, hA * S, (fondo - 0.6) * S), h.material(osc ? '#8c7a62' : '#d8c6a4', { transparent: true, opacity: 0.92 }));
      arena.position.copy(P([0, -prof + hA / 2, 0])); grupo.add(arena);
      if (!h.ahorro) {
        // Piedritas sobre la grava (tonos de la cáscara).
        let a = 3; const r = () => { a = (Math.imul(a, 1103515245) + 12345) >>> 0; return a / 4294967296; };
        const piedra = new T.InstancedMesh(new T.IcosahedronGeometry(0.9 * S, 0), h.material(osc ? '#776b80' : '#b3a79c'), 14);
        const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3();
        for (let k = 0; k < 14; k++) {
          let x = (r() - 0.5) * (ancho - 4), z = (r() - 0.5) * (fondo - 4); if (Math.hypot(x, z) < 4) x += 8 * Math.sign(x || 1);
          q.setFromEuler(new T.Euler(r() * 3, r() * 3, 0)); sc.setScalar(0.6 + r()); m4.compose(P([x, -prof + hA + 0.2, z]), q, sc); piedra.setMatrixAt(k, m4);
        }
        grupo.add(sinToque(piedra));
      }
      const moneda = new T.Mesh(new T.CylinderGeometry(2.4 * S, 2.4 * S, 0.5 * S, 24), h.material(cO, { shininess: 90 }));
      moneda.position.copy(P(e.objeto)); grupo.add(moneda); moneda.userData.tipo = 'moneda'; tocables.push(moneda); u.moneda = moneda;
      charco.scale.set(3.6, 2.2, 1); charco.position.copy(P([0, 0.06, 0])); grupo.add(charco);
    }

    // ---- La imagen (violeta) ----
    if (e.elem === 'dos') {
      u.imagenes = e.imagenes.map(im => {
        const g = vela(T, h, cF, e.h, { cuerpo: { transparent: true, opacity: 0.7 }, llama: new T.MeshBasicMaterial({ color: new T.Color(M.llama), transparent: true, opacity: 0.6 }) });
        g.position.copy(P([im.x, 0, im.z])); grupo.add(g); g.userData.cuerpo.userData.tipo = 'imagen'; tocables.push(g.userData.cuerpo);
        return g;
      });
    } else if (e.cabe && e.imagenEn && e.elem !== 'agua') {
      const op = e.img.real ? 1 : 0.6;
      const g = vela(T, h, cF, e.altoImg, { cuerpo: { transparent: true, opacity: op }, llama: new T.MeshBasicMaterial({ color: new T.Color(M.llama), transparent: true, opacity: op }) });
      g.position.copy(P(e.imagenEn)); grupo.add(g); g.userData.cuerpo.userData.tipo = 'imagen'; tocables.push(g.userData.cuerpo);
      u.imagen = g; u.opImg = op;
    } else if (e.elem === 'agua') {
      const g = new T.Mesh(new T.CylinderGeometry(2.4 * S, 2.4 * S, 0.5 * S, 24), h.material(cF, { transparent: true, opacity: 0.85, emissive: new T.Color(cF).multiplyScalar(0.2) }));
      g.position.copy(P(e.imagenEn)); grupo.add(g); g.userData.tipo = 'imagen'; tocables.push(g);
      u.imagen = g; u.opImg = 0.85;
    }

    // ---- El ojo (imagen virtual) ----
    if (e.ojo) {
      const ojo = new T.Group();
      const blanco = new T.Mesh(new T.SphereGeometry(1.7 * S, 20, 14), h.material(M.ojo, { shininess: 100 }));
      const iris = new T.Mesh(new T.SphereGeometry(0.85 * S, 16, 12), h.material(M.iris, { shininess: 100 }));
      iris.scale.set(1, 1, 0.45);
      ojo.add(blanco, iris); ojo.position.copy(P(e.ojo)); grupo.add(ojo);
      // El iris mira hacia donde llegan los rayos (el último tramo del rayo «ojo»).
      const r = e.rayos.find(x => x.tipo === 'ojo') || e.rayos.find(x => x.tipo === 'agua');
      const de = new T.Vector3(...aEsc(d, r.luz[r.luz.length - 2])), dir = de.sub(ojo.position).normalize();
      iris.position.copy(dir.clone().multiplyScalar(1.45 * S));
      iris.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir);
      blanco.userData.tipo = 'ojo'; tocables.push(blanco);
    }

    // ---- Rayos: rastro tenue completo, la luz que avanza y el punto dorado al frente ----
    const n = Math.max(1, u.tramos.length), cil = new T.CylinderGeometry(R_RAYO, R_RAYO, 1, 6, 1, true);
    u.rastro = sinToque(new T.InstancedMesh(cil, new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: osc ? 0.16 : 0.1, depthWrite: false }), n));
    u.luz = sinToque(new T.InstancedMesh(cil.clone(), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.88 }), n));
    u.luzCono = sinToque(new T.InstancedMesh(cil.clone(), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.3, depthWrite: false }), n));
    u.frente = sinToque(new T.InstancedMesh(new T.SphereGeometry(R_LUZ, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(M.llama) }), Math.max(1, e.rayos.length)));
    for (const im of [u.rastro, u.luz, u.luzCono, u.frente]) { im.frustumCulled = false; grupo.add(im); }
    u.frente.renderOrder = 3;
    // Prolongaciones punteadas hacia la imagen virtual (y cuñas de los dos espejos): una InstancedMesh de rayas.
    u.virt = rayas(e.rayos.filter(r => r.virtual).map(r => r.virtual));
    const todas = u.virt.length + (u.cunas ? u.cunas.length : 0);
    if (todas) {
      u.rayas = sinToque(new T.InstancedMesh(new T.CylinderGeometry(R_RAYO * 0.9, R_RAYO * 0.9, 1, 6, 1, true), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.75 }), todas));
      u.rayas.frustumCulled = false; grupo.add(u.rayas);
    }
    const tmp = { m: new T.Matrix4(), q: new T.Quaternion(), p: new T.Vector3(), s: new T.Vector3(), Y: new T.Vector3(0, 1, 0) };
    u.tmp = tmp;
    u.tramos.forEach((t, k) => ponerTramo(T, u.rastro, k, d, t.a, t.b, 1, tmp));
    u.rastro.instanceMatrix.needsUpdate = true;
    if (u.cunas) u.cunas.forEach((c, k) => ponerTramo(T, u.rayas, u.virt.length + k, d, c[0], c[1], 1, tmp));

    // ---- Medidas: dₒ (naranja) y dᵢ (violeta) como reglas sobre la mesa o junto a la pecera, con su número ----
    const regla = (a, b, color) => {
      const g = new T.Group(), A2 = P(a), B2 = P(b), v = B2.clone().sub(A2), l = v.length();
      if (l < 1e-4) return g;
      const barra = new T.Mesh(new T.CylinderGeometry(0.22 * S, 0.22 * S, l, 8), h.material(color));
      barra.position.copy(A2).addScaledVector(v, 0.5); barra.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); g.add(barra);
      for (const q of [A2, B2]) { const t = new T.Mesh(new T.CylinderGeometry(0.22 * S, 0.22 * S, 1.6 * S, 8), h.material(color)); t.position.copy(q); grupo.add(t); }
      grupo.add(g); return g;
    };
    const R = d.rotulos || {}, etq = [];
    if (tipo === 'curvo' || e.elem === 'plano') {
      const yR = tipo === 'curvo' ? mesaY + 1.2 : 0.3, zR = tipo === 'curvo' ? 4.5 : 6;
      regla([e.objeto[0], yR, zR], [0, yR, zR], cO);
      if (R.dO) etq.push([[e.objeto[0] / 2, yR + 1.5, zR], R.dO, 'c-o']);
      if (e.cabe && e.imagenEn) {
        regla([0, yR, zR + 3], [e.imagenEn[0], yR, zR + 3], cF);
        if (R.dI) etq.push([[e.imagenEn[0] / 2, yR - 1.6, zR + 3], R.dI, 'c-f']);
      }
    } else if (e.elem === 'agua') {
      const x = -21, z = 11.2;
      regla([x, 0, z], [x, e.objeto[1], z], cO); regla([x - 2.5, 0, z], [x - 2.5, e.imagenEn[1], z], cF);
      if (R.dO) etq.push([[x + 1, e.objeto[1] * 0.78, z], R.dO, 'c-o']);
      if (R.dI) etq.push([[x - 2, e.imagenEn[1] * 0.45, z], R.dI, 'c-f']);
    } else if (e.elem === 'dos') {
      regla([0, 0.3, 0], e.objeto.map((c, k) => (k === 1 ? 0.3 : c)), cO);
      if (R.dO) etq.push([[3.2, 0.3, e.o * 0.55], R.dO, 'c-o']);
      if (R.th) etq.push([[0, 0.5, 3.2], R.th, 'c-d']);
      if (R.n) etq.push([[-e.o - 6, 0.5, -e.o * 0.25], R.n, null]);
      // El arco de θ en la mesa, en verde.
      const arco = new T.Mesh(new T.TorusGeometry(4 * S, 0.22 * S, 6, 24, rad(e.th)), h.material(cD));
      // El toro va en el plano xy desde +x; girado a la mesa, el ángulo φ cae en (cos φ, 0, −sen φ): de −90° − θ/2 a −90° + θ/2.
      arco.rotation.set(-Math.PI / 2, 0, rad(-90 - e.th / 2));
      arco.position.copy(P([0, 0.4, 0])); grupo.add(arco);
    }
    // La F va debajo del eje: arriba pisaba la llama de la vela y el rótulo de la imagen.
    if (tipo === 'curvo' && R.F) e.focos.forEach(F => etq.push([[F[0], -2.6, 0], R.F, 'c-i']));
    if (R.img && (e.cabe || e.elem === 'agua') && e.elem !== 'dos') {
      const y = e.elem === 'agua' ? e.imagenEn[1] : Math.max(e.altoImg, 0) + 2.8;
      etq.push([[e.imagenEn[0] + (e.elem === 'agua' ? 10 : 0), y, e.imagenEn[2]], R.img, null]);
    }
    u.etq = etq.map(([p, t, c]) => h.etiqueta(P(p), t, c ? { color: c } : undefined));
    if (R.lejos && !(e.cabe)) h.etiqueta(P([e.img.real ? 20 : -20, 6, 0]), R.lejos);
    u.mesa = mesa;
    mover(T, grupo, d, e0, h, true);
    return { tocables, aria: alt(d) };
  }

  // Cuánto se ve de cada rayo, el punto de luz al frente, la imagen y la llama.
  function mover(T, grupo, d, e0, h, primera) {
    const u = grupo.userData && grupo.userData.optica;
    if (!u || u.forma !== forma(d)) return false;
    const av = d.av || { s: Infinity, formada: true }, s = av.s, tmp = u.tmp, extras = !h.ahorro && !reducido();
    const e = d.esc;
    let kf = 0;
    const frentes = new Map();
    u.tramos.forEach((t, k) => {
      const f = (s - t.desde) / t.l;
      ponerTramo(T, u.luz, k, d, t.a, t.b, t.cono ? 0 : f, tmp);
      ponerTramo(T, u.luzCono, k, d, t.a, t.b, t.cono ? f : 0, tmp);
      if (f > 0 && f < 0.995) frentes.set(t.i, [0, 1, 2].map(q => t.a[q] + (t.b[q] - t.a[q]) * f));
    });
    for (const [, p] of frentes) { tmp.m.makeTranslation(...aEsc(d, p)); u.frente.setMatrixAt(kf++, tmp.m); }
    u.frente.count = kf;
    for (const im of [u.luz, u.luzCono, u.frente]) im.instanceMatrix.needsUpdate = true;
    // Prolongaciones: aparecen cuando se forma la imagen virtual.
    if (u.rayas) {
      u.virt.forEach((c, k) => ponerTramo(T, u.rayas, k, d, c[0], c[1], av.formada ? 1 : 0, tmp));
      u.rayas.instanceMatrix.needsUpdate = true;
    }
    // La imagen: tenue mientras la luz viaja; entera y con un latido cuando llega.
    const A = Kit.ambiente3d;
    if (u.imagen) {
      const op = av.formada ? u.opImg : 0.1;
      u.imagen.traverse(o => { if (o.material && o.material.transparent) o.material.opacity = o === u.imagen.userData.llama ? op : op; });
      if (u.mancha) u.mancha.material.opacity = av.formada ? 0.9 : 0;
      if (!primera && u.formada === false && av.formada && extras && A) A.pulso(u.imagen);
    }
    if (u.imagenes && av.visibles) {
      u.imagenes.forEach((g, k) => {
        const vis = av.visibles[k], antes = u.visibles ? u.visibles[k] : vis;
        g.traverse(o => { if (o.material && o.material.transparent) o.material.opacity = vis ? 0.7 : 0.08; });
        if (!primera && !antes && vis && extras && A) A.pulso(g);
      });
      u.visibles = av.visibles.slice();
    }
    u.formada = av.formada;
    // La llama tiembla un poco mientras la luz viaja (solo con la animación corriendo, sin movimiento reducido ni ahorro).
    if (u.objeto && extras && d.t !== undefined) {
      const k = 1 + 0.07 * Math.sin(d.t * 1.7) + 0.04 * Math.sin(d.t * 4.3);
      u.objeto.userData.llama.scale.set(1, 2.1 * k, 1);
      if (u.halo) u.halo.scale.setScalar(1.1 * (0.94 + 0.06 * k));
    }
    return true;
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.esc.caso,
    forma: d => forma(d),
    mover: (T, grupo, d, e, h) => mover(T, grupo, d, e, h, false),
    // La cámara encuadra el caso: lo que importa ver (vela, elemento, imagen, ojo) cabe con margen.
    distancia: d => { const t = d.marco.tam; const k = { dos: 1.75, plano: 1.6, agua: 1.25, curvo: 1.4 }[tipoDe(d.esc.elem)];
      return Math.max(4.2, k * Math.max(t[0], t[1] * 1.1, t[2] * 0.9) * S + 1.6); },
    ambiente: { suelo: false },
    tocar: o => {
      const t = o && o.userData && o.userData.tipo;
      return { vela: 'La vela: el objeto. Sus rayos salen de la llama.', imagen: 'La imagen: donde se juntan los rayos, o de donde parecen salir.',
        foco: 'Un foco F: ahí se juntan los rayos que llegan paralelos al eje.', lente: 'La lente: desvía cada rayo hacia la imagen.',
        espejo: 'El espejo: cada rayo rebota con el mismo ángulo con que llega.', pantalla: 'La pantalla: solo una imagen real aparece en ella.',
        ojo: 'El ojo recibe los rayos y ve la imagen de donde parecen salir.', moneda: 'La moneda, en el fondo de verdad.',
        agua: 'Al salir del agua, cada rayo se aleja de la normal.' }[t] || '';
    },
    construir,
  };

  // Al lograr un reto, la imagen late (como los relojes de Mesa 1.0, con «.te-invita.logrado» de app/teoria.js).
  function montar(el, op) {
    const est = {}, spec = Object.create(SPEC);
    spec.construir = (T, grupo, d, e, h) => { est.grupo = grupo; return construir(T, grupo, d, e, h); };
    const m = Kit.vivo3d.montar(el, spec, op);
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => {
          for (const x of ms) for (const n of x.addedNodes) if (n.nodeType === 1 && n.matches('.te-invita.logrado')) {
            const A = Kit.ambiente3d, u = est.grupo && est.grupo.userData.optica;
            if (A && u && !reducido()) (u.imagenes || [u.imagen]).filter(Boolean).forEach(o => A.pulso(o));
            return;
          }
        });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const soltar = m.soltar;
    m.soltar = function () { if (obs) obs.disconnect(); return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'fis-optica-3d', dibujar, alt, montar, plano, forma, tramosDe, rayas, spec: SPEC };
});
