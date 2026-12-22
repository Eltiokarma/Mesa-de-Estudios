/*
 * Pieza «quim-equilibrio-3d» (Mesa 5, 17 dic 2026, docs/3d.md): un cilindro de vidrio con émbolo, sobre una placa
 * calefactora, donde una reacción reversible ocurre en los dos sentidos en cámara lenta. A la derecha, una pizarra con la
 * gráfica de concentraciones contra el tiempo, que se va dibujando y deja su huella; adelante, un medidor que pone Q
 * contra Kc. Se gira con el dedo; tocar una molécula dice qué es. Va sobre la base común nucleo/kit/vivo3d.js.
 *
 * Afirmación de la figura: lo que se ve lo calcula nucleo/equilibrio3d.js (escena, regla 1); la pieza solo lo dibuja.
 * Las moléculas enteras son porciones de sustancia (el alt dice cuánto vale cada una); cada vez que una se apaga y nacen
 * otras con un destello, la reacción ocurrió una vez en ese sentido. El tono gris del gas sigue a la concentración del
 * gas con color (NO₂ o I₂; gris y no pardo: en la unidad el naranja es la concentración). El émbolo baja cuando el
 * volumen se reduce a la mitad; la placa brilla en carmín (temperatura, c-h) cuando se calienta. Girar no cambia nada.
 *
 * datos (de Equilibrio3D.escena(v).datos): { r, c, t, tc, tfin, iT, muestra, formas, radios, nombres, especies, radio,
 *   alto, alto0, moleculas: [{ id, f, pos, giro, escala, destello, gasta }], conteo, rotulos: [{ clave, texto, de }], tinte (0..1), calor (0..1),
 *   catalizador, curvas: [{ sp, b, c: [...], ahora, reactivo }], fantasma: [[...], [...]] | null, cmax,
 *   aguja (−1..1: log₁₀(Q/Kc), una potencia de diez a cada lado), Q, K (textos), sentido, V, T, alt }
 * Colores (regla 4): concentración naranja (c-o) en las curvas, sus puntos y sus rótulos (el reactivo con trazo lleno, el
 * producto con trazo cortado: mismo color, misma magnitud); volumen turquesa (c-i) en el rótulo del émbolo (el cursor del tiempo va en tiza: tiempo y volumen nunca juntos en turquesa);
 * Kc violeta (c-f) en su marca del medidor; temperatura carmín (c-h) en la placa; Q, en tinta. Los átomos, con la paleta
 * de elementos (nucleo/elementos.js): un dibujo es de partículas o de variables, nunca de los dos.
 *
 * Vida y atmósfera: la atmósfera común (ambiente: luz de estudio, brillo, entrada e inercia); un banco de laboratorio de
 * azulejos que se pierde hacia el fondo (CanvasTexture), vidrio con reflejo, una pizarra con marco de madera. Las
 * moléculas que nacen destellan (crecen y se aclaran 0,35 s) y las que se gastan se apagan; la aguja del medidor late una
 * vez cuando la mezcla llega al equilibrio. En ahorro o con movimiento reducido: sin destello, sin latido ni reflejo.
 *
 * Presupuesto (docs/3d.md): una InstancedMesh por elemento (≤ 120 átomos a la vez, 10 × 7 caras), el recipiente, la
 * placa, la pizarra con sus curvas y el medidor: unas 30 mallas y menos de 18 000 triángulos.
 * Animación: forma(datos) depende de la reacción y del cambio; mover reescribe las matrices, el émbolo, el tinte, el
 * rango dibujado de las curvas, el cursor, la aguja y los rótulos, sin rearmar la escena.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El, root) {
  'use strict';
  const VISTA = { giro: 16, inclinacion: 14 };
  const rad = g => g * Math.PI / 180;
  const CX = -1.3;                                    // centro del recipiente
  const GX = 0.35, GW = 2.4, GY = 0.8, GH = 1.85, GZ = -0.5;      // la pizarra: esquina inferior izquierda del área, ancho y alto
  const MX = 0.35, MW = 2.4, MY = 0.3, MZ = -0.32;    // el medidor, en la repisa de la pizarra: de MX a MX + MW
  const CENTRO = [-0.3, -1.55, 0];                    // el grupo se corre para que la escena gire alrededor de su centro
  const ANCHO = 0.055;
  // Los rótulos van en coordenadas del grupo de vivo3d; las piezas, en el del pivote corrido por CENTRO.
  const en = (T, x, y, z) => new T.Vector3(x + CENTRO[0], y + CENTRO[1], z + CENTRO[2]);                                // grosor de las curvas (cintas: linewidth no sirve en WebGL)
  const LATE = 0.3, BRILLA = 0.5, FUNDE = 0.65, EMISIVO = 0.15;
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MUNDO = {
    claro: { fondo: '#f6efe9', azulejo: '#ece2d9', junta: '#dccfc3', sombra: '52,36,58', arista: '#5b4d68', vidrio: '#e9eef3', vidrioA: 0.10,
      reflejoA: 0.8, gas: '#6b6470', metal: '#cfc8c2', placa: '#5d5560', pizarra: '#2f4a42', tiza: '#e9efe9', marco: '#9a7454', medidor: '#e3d9cf' },
    oscuro: { fondo: '#2c2238', azulejo: '#3a3048', junta: '#2a2235', sombra: '8,4,14', arista: '#d8cfe4', vidrio: '#c9c2d6', vidrioA: 0.07,
      reflejoA: 0.35, gas: '#b9b2c0', metal: '#5d566b', placa: '#2a2430', pizarra: '#1f332d', tiza: '#dfe8e2', marco: '#6e5440', medidor: '#463d55' },
  };
  const BANCO = 12;

  // ---------- Dónde va cada cosa (sin three.js: lo usan el respaldo, las pruebas y el 3D) ----------
  const xDeT = (d, t) => GX + (t / d.tfin) * GW;
  const yDeC = (d, c) => GY + Math.min(1, c / (d.cmax * 1.12)) * GH;
  const puntoCurva = (d, k, i) => [xDeT(d, i * d.muestra), yDeC(d, d.curvas[k].c[i]), GZ];
  const xAguja = d => MX + MW / 2 + d.aguja * MW / 2;
  // Los rótulos de las curvas van a la derecha del cursor, donde la curva todavía no se dibujó, a la altura de su punto.
  // Revisión del 22 dic (rótulos que se pisaban al inicio, en celular): a 360 px un rótulo mide unos 0,5 de alto y
  // 1,4 de ancho en unidades de la escena. Por eso los dos se separan SEP_ROT en vertical, ninguno baja de PISO_ROT
  // (debajo está el rótulo de Kc) y el más a la izquierda empieza pasado el cursor (CORRE_ROT).
  const SEP_ROT = 0.7, PISO_ROT = GY + 0.5, TECHO_ROT = GY + GH + 0.1, CORRE_ROT = 0.8;
  function rotulosCurvas(d) {
    const ps = d.curvas.map(cv => ({ b: cv.b, x: xDeT(d, d.t), y: Math.max(PISO_ROT, Math.min(TECHO_ROT, yDeC(d, cv.ahora))) }));
    if (ps.length === 2 && Math.abs(ps[0].y - ps[1].y) < SEP_ROT) {
      const arriba = ps[0].y >= ps[1].y ? 0 : 1, m = Math.max(PISO_ROT + SEP_ROT / 2, Math.min(TECHO_ROT - SEP_ROT / 2, (ps[0].y + ps[1].y) / 2));
      ps[arriba].y = m + SEP_ROT / 2; ps[1 - arriba].y = m - SEP_ROT / 2;
    }
    return ps.map(p => ({ texto: `[${p.b}]`, pos: [Math.min(p.x + CORRE_ROT, GX + GW + 0.05), p.y, GZ + 0.05] }));
  }
  // A qué molécula se pega el rótulo de cada sustancia. Solo dibujo: se conserva la de antes mientras siga entera y los
  // dos rótulos estén a 0,75 o más; si no, se elige la molécula de esa sustancia más lejana del otro rótulo (así no se
  // tapan, sobre todo con el émbolo abajo). `antes`: { sp: id } del cuadro anterior.
  function anclas(d, antes) {
    const sps = d.curvas.map(c => c.sp), ok = id => d.moleculas.find(m => m.id === id && !m.gasta && m.escala > 0.9);
    const out = {};
    const dist = (a, b) => Math.hypot(a.pos[0] - b.pos[0], (a.pos[1] - b.pos[1]) * 1.3, a.pos[2] - b.pos[2]);
    for (const sp of sps) out[sp] = ok(antes[sp]) ? antes[sp] : null;
    if (!out[sps[0]]) { const r = d.rotulos.find(x => x.clave === sps[0]); out[sps[0]] = r ? r.de : null; }
    const a = ok(out[sps[0]]);
    const b = ok(out[sps[1]]);
    if (sps[1] && (!b || (a && dist(a, b) < 0.75))) {
      const cand = d.moleculas.filter(m => m.f === sps[1] && !m.gasta && m.escala > 0.9);
      cand.sort((x, y) => (a ? dist(a, y) - dist(a, x) : x.id - y.id));
      out[sps[1]] = cand.length ? cand[0].id : null;
    }
    return out;
  }
  // Dónde va cada rótulo de molécula: sobre la más alta de las dos y bajo la otra (así se separan aunque estén cerca).
  function lugaresMol(d, anc) {
    const ms = d.curvas.map(cv => [cv.sp, d.moleculas.find(m => m.id === anc[cv.sp])]).filter(x => x[1]);
    const alta = ms.length === 2 ? (ms[0][1].pos[1] >= ms[1][1].pos[1] ? 0 : 1) : 0;
    // El rótulo no sale del recipiente hacia la pizarra (x) ni baja hasta el rótulo de Q (y): se corre lo justo, y el de
    // arriba queda siempre SEP_ROT o más sobre el de abajo.
    const out = ms.map(([sp, m], j) => [sp, [Math.max(-0.55, Math.min(0.2, m.pos[0])), Math.max(0.75, m.pos[1] + (j === alta ? 0.34 : -0.34)), m.pos[2]]]);
    if (out.length === 2 && out[alta][1][1] - out[1 - alta][1][1] < SEP_ROT) out[alta][1][1] = out[1 - alta][1][1] + SEP_ROT;
    return Object.fromEntries(out);
  }
  const alt = d => d.alt || 'Recipiente con una reacción en equilibrio.';
  const nota = (d, m) => {
    if (!m) return '';
    const n = `${d.nombres[m.f] || m.f}.`;
    if (m.gasta) return `${n} Acaba de reaccionar.`;
    if (m.destello > 0) return `${n} Se acaba de formar.`;
    return n;
  };

  // ---------- Respaldo plano (de frente): recipiente, moléculas, gráfica y medidor ----------
  function dibujar(d) {
    const W = 340, H = 260, E = 52, k = x => Math.round(x * 10) / 10;
    const P = (x, y) => [W / 2 + (x - 0.55) * E, H - 40 - y * E];
    const col = e => { try { return El.color(e, 'claro'); } catch (err) { return '#6b5f78'; } };
    const [vx0, vy0] = P(CX - d.radio, 0), [vx1, vy1] = P(CX + d.radio, d.alto);
    let s = `<rect x="${k(vx0)}" y="${k(vy1)}" width="${k(vx1 - vx0)}" height="${k(vy0 - vy1)}" fill="currentColor" fill-opacity="${k(0.04 + 0.3 * d.tinte)}" stroke="currentColor" stroke-opacity="0.5" class="kit-recipiente" data-prueba="1"/>`;
    s += `<rect x="${k(vx0 - 4)}" y="${k(vy1 - 6)}" width="${k(vx1 - vx0 + 8)}" height="6" fill="currentColor" fill-opacity="0.45" class="kit-embolo"/>`;
    if (d.calor > 0) s += `<rect x="${k(vx0 - 6)}" y="${k(vy0 + 2)}" width="${k(vx1 - vx0 + 12)}" height="6" fill="var(--c-h, #b3245a)" class="kit-placa"/>`;
    const at = [];
    for (const m of d.moleculas) if (m.escala > 0.02) for (const [e, q] of d.formas[m.f]) {
      const [x, y] = P(CX + m.pos[0] + q[0] * m.escala, m.pos[1] + q[1] * m.escala);
      at.push({ z: m.pos[2] + q[2], s: `<circle cx="${k(x)}" cy="${k(y)}" r="${k(d.radios[e] * m.escala * E)}" fill="var(--el-${e}, ${col(e)})" stroke="currentColor" stroke-opacity="0.3" class="kit-atomo kit-el-${e}"${m.gasta ? ' fill-opacity="0.4"' : ''}/>` });
    }
    s += at.sort((a, b) => a.z - b.z).map(a => a.s).join('');
    for (const r of d.rotulos || []) {
      const m = d.moleculas.find(y => y.id === r.de); if (!m) continue;
      const [x, y] = P(CX + m.pos[0], m.pos[1] + 0.34);
      s += `<text x="${k(x)}" y="${k(y)}" font-size="12" font-weight="700" fill="currentColor" text-anchor="middle" paint-order="stroke" stroke="var(--card, #fffaf6)" stroke-width="3" class="kit-rotulo-mol">${r.texto}</text>`;
    }
    const [gx0, gy0] = P(GX, GY), [gx1, gy1] = P(GX + GW, GY + GH);
    s += `<rect x="${k(gx0)}" y="${k(gy1)}" width="${k(gx1 - gx0)}" height="${k(gy0 - gy1)}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.35" class="kit-pizarra"/>`;
    const [tcx] = P(xDeT(d, d.tc), 0);
    s += `<line x1="${k(tcx)}" y1="${k(gy0)}" x2="${k(tcx)}" y2="${k(gy1)}" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="3 3"/>`;
    d.curvas.forEach((cv, j) => {
      const pts = cv.c.slice(0, d.iT + 1).map((c, i) => P(...puntoCurva(d, j, i).slice(0, 2)).map(k).join(',')).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="var(--c-o, #b35a00)" stroke-width="2.4"${cv.reactivo ? '' : ' stroke-dasharray="5 3"'} class="kit-curva var c-o"/>`;
    });
    const [cx] = P(xDeT(d, d.t), 0);
    s += `<line x1="${k(cx)}" y1="${k(gy0)}" x2="${k(cx)}" y2="${k(gy1)}" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.6" class="kit-cursor"/>`;
    for (const r of rotulosCurvas(d)) { const [x, y] = P(r.pos[0], r.pos[1]); s += `<text x="${k(x)}" y="${k(y)}" font-size="12" font-weight="700" fill="var(--c-o, #b35a00)" class="var c-o">${r.texto}</text>`; }
    const [mx0] = P(MX, 0), [mx1] = P(MX + MW, 0), [kx] = P(MX + MW / 2, 0), [qx] = P(xAguja(d), 0);
    const ym = H - 14;
    s += `<line x1="${k(mx0)}" y1="${ym}" x2="${k(mx1)}" y2="${ym}" stroke="currentColor" stroke-opacity="0.4" stroke-width="4"/>`;
    s += `<line x1="${k(kx)}" y1="${ym - 8}" x2="${k(kx)}" y2="${ym + 8}" stroke="var(--c-f, #6b3fa0)" stroke-width="3" class="kit-k var c-f"/>`;
    s += `<circle cx="${k(qx)}" cy="${ym}" r="5" fill="currentColor" class="kit-q"/>`;
    s += `<text x="${k(kx + 6)}" y="${ym - 6}" font-size="12" font-weight="700" fill="var(--c-f, #6b3fa0)" class="var c-f">Kc = ${d.K}</text>`;
    s += `<text x="${k(mx0 - 4)}" y="${ym + 4}" font-size="12" font-weight="700" fill="currentColor" text-anchor="end">Q = ${d.Q}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s}</svg>`;
  }

  // ---------- Texturas ----------
  function texturaBanco(T, M) {
    const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), paso = n / 12;
    g.fillStyle = M.azulejo; g.fillRect(0, 0, n, n);
    g.strokeStyle = M.junta; g.lineWidth = 2;
    for (let i = -6; i <= 6; i++) { const z = n / 2 + i * paso; g.beginPath(); g.moveTo(z, 0); g.lineTo(z, n); g.moveTo(0, z); g.lineTo(n, z); g.stroke(); }
    const s = g.createRadialGradient(n * 0.37, n / 2, 0, n * 0.37, n / 2, n * 0.16);
    s.addColorStop(0, `rgba(${M.sombra},0.34)`); s.addColorStop(1, `rgba(${M.sombra},0)`);
    g.fillStyle = s; g.fillRect(0, 0, n, n);
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(n / 2, n / 2, n * 0.18, n / 2, n / 2, n / 2);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.6, 'rgba(0,0,0,0.75)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, n, n);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  }
  // Pizarra verde con polvo de tiza y una cuadrícula tenue (el área de la gráfica).
  function texturaPizarra(T, M) {
    const w = 512, h = 400, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.fillStyle = M.pizarra; g.fillRect(0, 0, w, h);
    const p = g.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w * 0.7);
    p.addColorStop(0, 'rgba(255,255,255,0.07)'); p.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = p; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1;
    for (let i = 1; i < 8; i++) { const x = 40 + i * (w - 60) / 8; g.beginPath(); g.moveTo(x, 20); g.lineTo(x, h - 30); g.stroke(); }
    for (let i = 1; i < 5; i++) { const y = h - 30 - i * (h - 50) / 5; g.beginPath(); g.moveTo(40, y); g.lineTo(w - 20, y); g.stroke(); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  let reflejoTex = null;
  function texturaReflejo(T) {
    if (reflejoTex) return reflejoTex;
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d');
    const franja = (x0, x1, a) => {
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, n);
    };
    franja(n * 0.06, n * 0.13, 0.7); franja(n * 0.16, n * 0.18, 0.5); franja(n * 0.58, n * 0.62, 0.35);
    reflejoTex = new T.CanvasTexture(cv); reflejoTex.colorSpace = T.SRGBColorSpace;
    return reflejoTex;
  }

  // Una curva gruesa: una cinta de dos vértices por muestra. Con guiones, se salta un tramo de cada tres pares. `hasta[i]`
  // dice cuántos índices dibujar para llegar a la muestra i (setDrawRange: la huella crece con t sin rearmar).
  function cinta(T, pts, guiones) {
    const pos = [], idx = [], hasta = [0];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx = nx / L * ANCHO / 2; ny = ny / L * ANCHO / 2;
      pos.push(pts[i][0] + nx, pts[i][1] + ny, pts[i][2] + 0.02, pts[i][0] - nx, pts[i][1] - ny, pts[i][2] + 0.02);
      if (i > 0) {
        if (!guiones || Math.floor((i - 1) / 2) % 2 === 0) { const k = 2 * (i - 1); idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        hasta.push(idx.length);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    g.userData.hasta = hasta;
    return g;
  }

  // ---------- En vivo ----------
  function colocar(T, u, d, h) {
    const m4 = new T.Matrix4(), mol = new T.Matrix4(), off = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3();
    const c = new T.Color(), usados = {}, extras = !h.ahorro && !reducido();
    for (const k of Object.keys(u.atomos)) { usados[k] = 0; u.ids[k] = []; }
    for (const m of d.moleculas) {
      if (m.escala <= 0.01) continue;
      const late = extras ? (m.destello || 0) : 0, apaga = extras && m.gasta ? FUNDE * (1 - m.escala) : 0;
      e.set(m.giro[0], m.giro[1], m.giro[2], 'XYZ'); q.setFromEuler(e); s.setScalar(m.escala * (1 + LATE * late)); p.set(CX + m.pos[0], m.pos[1], m.pos[2]);
      mol.compose(p, q, s);
      for (const [el, o] of d.formas[m.f] || []) {
        const im = u.atomos[el]; if (!im || usados[el] >= im.instanceMatrix.count) continue;
        off.makeTranslation(o[0], o[1], o[2]); m4.multiplyMatrices(mol, off);
        im.setMatrixAt(usados[el], m4);
        c.copy(u.colores[el]); if (apaga) c.lerp(u.fondo, apaga); if (late) c.lerp(u.blanco, BRILLA * late);
        im.setColorAt(usados[el], c);
        u.ids[el].push(m.id); usados[el]++;
      }
    }
    for (const im of Object.values(u.atomos)) { im.count = usados[im.userData.clave]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); }
    // Rótulos de las moléculas («7 N₂O₄», en tinta): cada uno sigue a una molécula entera de su sustancia (anclas()).
    const anc = anclas(d, u.anclas || {}), lugares = lugaresMol(d, anc);
    u.anclas = anc;
    for (const r of u.rMol) {
      const x = d.rotulos.find(y => y.clave === r.clave), q = lugares[r.clave];
      if (q && x) h.moverEtiqueta(r.el, en(T, CX + q[0], q[1], q[2]), x.texto);
      if (r.el && r.el.style) r.el.style.visibility = q && x ? '' : 'hidden';
    }
    // Émbolo, gas y placa.
    u.embolo.position.y = d.alto; u.vastago.position.y = d.alto + 0.55;
    u.gas.scale.y = Math.max(0.01, d.alto - 0.04); u.gas.material.opacity = 0.03 + 0.5 * d.tinte;
    u.brasa.material.opacity = 0.9 * d.calor; u.brasa.visible = d.calor > 0.01;
    if (u.rV) h.moverEtiqueta(u.rV, en(T, CX + 0.2, d.alto + 0.75, 0.2), `V = ${d.V} L`);   // sobre el émbolo, lejos de la pizarra
    if (u.rT) h.moverEtiqueta(u.rT, en(T, CX, -0.32, d.radio + 0.35), `T = ${d.T} °C`);
    // Curvas: se dibujan hasta t (la huella queda); el cursor y los puntos siguen a t.
    for (const cv of u.curvas) cv.geometry.setDrawRange(0, cv.userData.hasta[Math.min(d.iT, cv.userData.hasta.length - 1)]);
    const xt = xDeT(d, d.t);
    u.cursor.position.x = xt;
    d.curvas.forEach((cv, j) => { u.puntos[j].position.set(xt, yDeC(d, cv.ahora), GZ + 0.03); });
    rotulosCurvas(d).forEach((r, j) => h.moverEtiqueta(u.rCurvas[j], en(T, ...r.pos), r.texto));
    // Medidor: la aguja Q se acerca a la marca Kc; late una vez al llegar al equilibrio.
    u.aguja.position.x = xAguja(d);
    h.moverEtiqueta(u.rQ, en(T, xAguja(d), MY - 0.36, MZ + 0.1), `Q = ${d.Q}`);
    h.moverEtiqueta(u.rK, en(T, MX + MW / 2, MY + 0.34, MZ), `Kc = ${d.K}`);
    if (extras && u.fase && u.fase !== 'equilibrio' && d.sentido === 'equilibrio' && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(u.aguja);
    u.fase = d.sentido;
    u.datos = d;
  }
  const forma = d => JSON.stringify([d.r, d.c, d.especies]);
  const SPEC = {
    plano: d => dibujar(d),
    vista: () => VISTA,
    clave: () => 'equilibrio',
    forma,
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.equilibrio);
      if (!piv) return false;
      colocar(T, piv.userData, d, h);
      return true;
    },
    distancia: 10.2, distMin: 4.5, distMax: 16,
    ambiente: { suelo: false },
    tocar(o, hit) {
      const u = o && o.userData && o.userData.dueno;
      if (!u) return '';
      if (o.userData.clave === 'medidor') return 'Medidor: si Q queda a la izquierda de Kc, la mezcla avanza hacia los productos; a la derecha, retrocede.';
      if (o.userData.clave === 'pizarra') return 'Gráfica de concentraciones: lleno, el reactivo; cortado, el producto.';
      if (!hit || hit.instanceId === undefined) return '';
      const id = (u.ids[o.userData.clave] || [])[hit.instanceId];
      return nota(u.datos, u.datos.moleculas.find(m => m.id === id));
    },
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'];
      const tinta = h.varCss('--ink', osc ? '#f1e9f5' : '#2d2340');
      const cO = h.varCss('--c-o', '#b35a00'), cF = h.varCss('--c-f', '#6b3fa0'), cH = h.varCss('--c-h', '#b3245a');
      const colorDe = el => { try { return El.color(el, osc ? 'oscuro' : 'claro'); } catch (err) { return osc ? '#c9bfd6' : '#6b5f78'; } };
      const piv = new T.Group(); piv.position.set(...CENTRO); grupo.add(piv);
      const u = piv.userData = { equilibrio: true, atomos: {}, ids: {}, colores: {}, datos: d };
      u.fondo = new T.Color(M.fondo); u.blanco = new T.Color('#ffffff');
      const sinToque = o => { o.raycast = () => {}; return o; };
      const SEG = h.ahorro ? 20 : 36;
      // Banco de azulejos.
      const banco = sinToque(new T.Mesh(new T.PlaneGeometry(BANCO, BANCO), new T.MeshBasicMaterial({ map: texturaBanco(T, M), transparent: true, depthWrite: false })));
      banco.rotation.x = -Math.PI / 2; banco.position.set(0.4, -0.42, 0); banco.renderOrder = -2; piv.add(banco);
      // Placa calefactora con su brasa (carmín, temperatura), apagada hasta que se calienta.
      const placa = sinToque(new T.Mesh(new T.CylinderGeometry(d.radio + 0.22, d.radio + 0.3, 0.3, SEG), h.material(M.placa, h.ahorro ? {} : { shininess: 60 })));
      placa.position.set(CX, -0.27, 0); piv.add(placa);
      u.brasa = sinToque(new T.Mesh(new T.RingGeometry(d.radio * 0.4, d.radio + 0.12, SEG), new T.MeshBasicMaterial({ color: cH, transparent: true, opacity: 0, side: T.DoubleSide })));
      u.brasa.rotation.x = -Math.PI / 2; u.brasa.position.set(CX, -0.11, 0); piv.add(u.brasa);
      // Recipiente de vidrio: tubo con aristas en la boca y el fondo, el gas tenue y el reflejo.
      const R = d.radio, A = d.alto0 + 0.25;
      const vidrio = new T.CylinderGeometry(R, R, A, SEG, 1, true);
      const tubo = sinToque(new T.Mesh(vidrio, h.material(M.vidrio, { transparent: true, opacity: M.vidrioA, depthWrite: false, side: T.BackSide })));
      tubo.position.set(CX, A / 2 - 0.02, 0); piv.add(tubo);
      for (const y of [-0.02, A - 0.02]) {
        const aro = sinToque(new T.Mesh(new T.TorusGeometry(R, 0.03, 6, SEG), h.material(M.arista, { transparent: true, opacity: 0.6 })));
        aro.rotation.x = Math.PI / 2; aro.position.set(CX, y, 0); piv.add(aro);
      }
      const fondoV = sinToque(new T.Mesh(new T.CircleGeometry(R, SEG), h.material(M.vidrio, { transparent: true, opacity: 0.25, side: T.DoubleSide })));
      fondoV.rotation.x = -Math.PI / 2; fondoV.position.set(CX, -0.01, 0); piv.add(fondoV);
      if (!h.ahorro) {
        const refl = sinToque(new T.Mesh(vidrio, new T.MeshBasicMaterial({ map: texturaReflejo(T), transparent: true, opacity: M.reflejoA, depthWrite: false, side: T.FrontSide })));
        refl.position.copy(tubo.position); refl.renderOrder = 2; piv.add(refl);
      }
      u.gas = sinToque(new T.Mesh(new T.CylinderGeometry(R - 0.04, R - 0.04, 1, SEG), new T.MeshBasicMaterial({ color: M.gas, transparent: true, opacity: 0.05, depthWrite: false })));
      u.gas.geometry.translate(0, 0.5, 0); u.gas.position.set(CX, 0.02, 0); piv.add(u.gas);
      // Émbolo (metal) y su vástago.
      u.embolo = sinToque(new T.Mesh(new T.CylinderGeometry(R - 0.03, R - 0.03, 0.14, SEG), h.material(M.metal, h.ahorro ? {} : { shininess: 80 })));
      u.embolo.position.set(CX, d.alto, 0); piv.add(u.embolo);
      u.vastago = sinToque(new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1.1, 12), h.material(M.metal)));
      u.vastago.position.set(CX, d.alto + 0.55, 0); piv.add(u.vastago);
      // Moléculas: una InstancedMesh por elemento de la reacción.
      const seg = h.ahorro ? 8 : 10, tocables = [], els = [];
      for (const f of d.especies) for (const [el] of d.formas[f]) if (!els.includes(el)) els.push(el);
      for (const el of els) {
        u.colores[el] = new T.Color(colorDe(el));
        const im = new T.InstancedMesh(new T.SphereGeometry(d.radios[el], seg, Math.round(seg * 0.7)),
          h.material('#ffffff', { emissive: u.colores[el].clone().multiplyScalar(EMISIVO) }), 120);
        im.frustumCulled = false; im.userData = { dueno: u, clave: el };
        piv.add(im); u.atomos[el] = im; tocables.push(im);
      }
      // Pizarra con marco de madera, ejes de tiza, marca del cambio y las curvas (naranja: concentración).
      const pz = new T.Mesh(new T.PlaneGeometry(GW + 0.75, GH + 0.6), new T.MeshBasicMaterial({ map: texturaPizarra(T, M) }));
      pz.position.set(GX + GW / 2 - 0.12, GY + GH / 2 - 0.05, GZ - 0.02); pz.userData = { dueno: u, clave: 'pizarra' }; piv.add(pz); tocables.push(pz);
      const marco = sinToque(new T.Mesh(new T.BoxGeometry(GW + 0.95, GH + 0.8, 0.08), h.material(M.marco)));
      marco.position.set(pz.position.x, pz.position.y, GZ - 0.08); piv.add(marco);
      // Patas del caballete, del borde de la pizarra al banco.
      const bajo = pz.position.y - (GH + 0.8) / 2, largo = bajo + 0.42;
      for (const dx of [-1, 1]) {
        const pata = sinToque(new T.Mesh(new T.BoxGeometry(0.1, largo, 0.1), h.material(M.marco)));
        pata.position.set(pz.position.x + dx * (GW / 2 + 0.1), bajo - largo / 2, GZ - 0.1); piv.add(pata);
      }
      const linea = (pts, mat) => { const g = new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))); return sinToque(new T.Line(g, mat)); };
      const tiza = new T.LineBasicMaterial({ color: M.tiza, transparent: true, opacity: 0.85 });
      piv.add(linea([[GX, GY + GH + 0.1, GZ], [GX, GY, GZ], [GX + GW + 0.1, GY, GZ]], tiza));
      const tcx = xDeT(d, d.tc);
      if (d.c !== 'nada' && d.c !== 'cataliza') {
        const m = linea([[tcx, GY, GZ + 0.01], [tcx, GY + GH, GZ + 0.01]], new T.LineDashedMaterial({ color: M.tiza, dashSize: 0.08, gapSize: 0.07, transparent: true, opacity: 0.6 }));
        m.computeLineDistances(); piv.add(m);
      }
      if (d.fantasma) d.fantasma.forEach((serie, j) => {
        const m = linea(serie.map((c, i) => [xDeT(d, i * d.muestra), yDeC(d, c), GZ + 0.01]),
          (d.curvas[j].reactivo ? new T.LineBasicMaterial({ color: M.tiza, transparent: true, opacity: 0.4 }) : new T.LineDashedMaterial({ color: M.tiza, dashSize: 0.1, gapSize: 0.07, transparent: true, opacity: 0.4 })));
        if (!d.curvas[j].reactivo) m.computeLineDistances();
        piv.add(m);
      });
      u.curvas = []; u.puntos = []; u.rCurvas = [];
      const bola = new T.SphereGeometry(0.075, 12, 8);
      d.curvas.forEach((cv, j) => {
        const ln = sinToque(new T.Mesh(cinta(T, cv.c.map((c, i) => puntoCurva(d, j, i)), !cv.reactivo), new T.MeshBasicMaterial({ color: cO, side: T.DoubleSide })));
        ln.userData.hasta = ln.geometry.userData.hasta;
        piv.add(ln); u.curvas.push(ln);
        const pt = sinToque(new T.Mesh(bola, new T.MeshBasicMaterial({ color: cO }))); piv.add(pt); u.puntos.push(pt);
        u.rCurvas.push(h.etiqueta(en(T, 0, 0, 0), `[${cv.b}]`, { color: 'c-o' }));
      });
      // Cursor del tiempo, de tiza: el turquesa queda para el volumen (tiempo y volumen nunca juntos en turquesa).
      u.cursor = linea([[0, GY, GZ + 0.03], [0, GY + GH, GZ + 0.03]], new T.LineBasicMaterial({ color: M.tiza, transparent: true, opacity: 0.9 }));
      piv.add(u.cursor);
      // Medidor sobre el banco: una regla, la marca de Kc (violeta) y la aguja de Q (tinta).
      const regla = new T.Mesh(new T.BoxGeometry(MW + 0.3, 0.1, 0.34), h.material(M.medidor, h.ahorro ? {} : { shininess: 40 }));
      regla.position.set(MX + MW / 2, MY, MZ); regla.userData = { dueno: u, clave: 'medidor' }; piv.add(regla); tocables.push(regla);
      for (const x of [-1, -0.5, 0.5, 1]) {
        const mk = sinToque(new T.Mesh(new T.BoxGeometry(0.02, 0.11, 0.2), h.material(tinta, { transparent: true, opacity: 0.35 })));
        mk.position.set(MX + MW / 2 + x * MW / 2 * 0.98, MY + 0.02, MZ); piv.add(mk);
      }
      const marcaK = sinToque(new T.Mesh(new T.BoxGeometry(0.07, 0.2, 0.4), h.material(cF)));
      marcaK.position.set(MX + MW / 2, MY + 0.06, MZ); piv.add(marcaK);
      // La aguja de Q: un trozo de tiza (en tinta) que corre por la repisa.
      u.aguja = sinToque(new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.34, 12), h.material(tinta)));
      u.aguja.rotation.x = Math.PI / 2; u.aguja.position.set(MX, MY + 0.12, MZ); piv.add(u.aguja);
      u.rQ = h.etiqueta(en(T, MX, MY + 0.3, MZ), `Q = ${d.Q}`);
      u.rK = h.etiqueta(en(T, MX + MW / 2, MY - 0.3, MZ), `Kc = ${d.K}`, { color: 'c-f' });
      // Rótulos del recipiente: V solo al comprimir; T solo al calentar (los demás casos no los cambian).
      if (d.c === 'comprime') u.rV = h.etiqueta(en(T, CX, d.alto + 0.3, R), `V = ${d.V} L`, { color: 'c-i' });
      if (d.c === 'calienta') u.rT = h.etiqueta(en(T, CX, -0.3, R + 0.35), `T = ${d.T} °C`, { color: 'c-h' });
      u.rMol = d.curvas.map(cv => ({ clave: cv.sp, el: h.etiqueta(en(T, CX, 1, 0), `${d.conteo[cv.sp]} ${cv.b}`) }));
      colocar(T, u, d, h);
      return { tocables, aria: alt(d) };
    },
  };
  // La nota de la última molécula tocada se borra al cambiar de reacción o de cambio.
  const montar = (el, op) => {
    const c = Kit.vivo3d.montar(el, SPEC, op);
    let antes = null;
    const actualizar = c.actualizar;
    c.actualizar = (d, e) => {
      const k = forma(d);
      if (antes !== null && k !== antes && el.querySelector) { const n = el.querySelector('.kit-3d-nota'); if (n) n.textContent = ''; }
      antes = k;
      return actualizar(d, e);
    };
    return c;
  };
  void rad; void root;
  return { id: 'quim-equilibrio-3d', dibujar, alt, montar, forma, nota, rotulosCurvas, xAguja, anclas, lugaresMol, spec: SPEC };
});
