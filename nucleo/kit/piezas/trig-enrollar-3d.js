/*
 * Pieza «trig-enrollar-3d» (Mesa 6, 17 dic 2026; docs/3d.md): un sector de papel que se enrolla solo hasta cerrar un
 * cono, sobre una mesa de madera y con la atmósfera de las mesas (ambiente: 'mesa'). Cada ángulo arma un objeto real:
 * un barquillo de helado en su soporte, un gorro de fiesta entre confeti y globos, un cucurucho de canchita en un vaso,
 * un embudo sobre una botella y la pantalla de una lámpara de mesa. Cuando el cono cierra, el arco turquesa (s) se vuelve
 * la boca y late una onda; después llega lo que completa el objeto (la bola de helado, el pompón, la canchita, el agua,
 * la luz) y aparecen la regla de la altura y el radio de la boca.
 *
 * No calcula nada (regla 1): todo llega de nucleo/enrollar3d.js (Enrollar3D.escena): la malla del papel en cada momento,
 * el arco, los dos bordes rectos, el arco del ángulo, la boca, la regla, dónde va cada rótulo y su texto.
 *
 * datos = { objeto, punta, g, r, p, llega, cerrado, NU, NW, pos (malla del papel), arco, lado, lado2, ang, puntaEn,
 *           centroBoca, boca: { y, radio, alto, punta, final: { y, punta } }, radioBoca, regla: { x, z, y0, y1 },
 *           medio: { s, r, t, A, boca, alto }, rot: { s, r, t, A, boca, alto }, vista, distancia, alt }
 * Colores (los de la unidad, regla 4): el ángulo θ carmín (c-h), los radios r naranja (c-o), el arco s turquesa (c-i) y
 * el área A violeta (c-f, solo en su rótulo). Los objetos usan colores propios, lejos de esos cuatro.
 * Objetos de prueba, armados con código (docs/plan-calidad.md, M4): Gerson decide si se reemplazan.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-f': '#6b3dbd' };
  // Colores de los objetos (no de variables): lejos del carmín, el naranja, el turquesa y el violeta.
  const OBJ = {
    madera: '#c89a63', maderaOscura: '#7a5a3e', regla: '#ead2a0', vidrio: '#d6e4ee', laton: '#c9a24a', blanco: '#f7f3ea',
    chocolate: '#6b4330', agua: '#7fb2e5', luz: '#ffd98a', globo1: '#5ba7e0', globo2: '#f2c230', hilo: '#8a8296',
  };
  // El papel de cada objeto: fondo, dibujo y cuántas veces se repite el dibujo a lo ancho (por cada 30° de papel).
  const PAPEL = {
    helado: { fondo: '#d8a457', tinta: '#a8722f', dibujo: 'rombos' },
    gorro: { fondo: '#f2c230', tinta: '#fff4dc', dibujo: 'rayas', puntos: '#4a8fd0' },
    canchita: { fondo: '#2f63b0', tinta: '#f7f3ea', dibujo: 'rayas' },
    embudo: { fondo: '#4f9a62', tinta: '#62ad74', dibujo: 'liso' },
    lampara: { fondo: '#efe2c4', tinta: '#dccaa3', dibujo: 'tela' },
  };
  const vistaDe = d => d.vista || { giro: 18, inclinacion: 22 };
  const alt = d => d.alt || 'Un papel con forma de sector que se enrolla en un cono.';
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Respaldo plano: el papel visto desde la vista de partida ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260;
    const todos = [...d.arco, ...d.lado, d.puntaEn];
    const ys = todos.map(p => p[1]), xs = todos.map(p => Math.hypot(p[0], p[2]));
    const tam = Math.max(1, Math.max(...xs) * 2.2, (Math.max(...ys) - Math.min(...ys)) * 1.4), E = Math.min(W, H) / tam;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const p2 = p => { const q = girar([p[0], p[1] - cy, p[2]], v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return {
      W, H,
      contorno: [...d.lado, ...d.arco, ...d.lado2.slice().reverse()].map(p2),
      arco: d.arco.map(p2), lado: d.lado.map(p2), lado2: d.lado2.map(p2), ang: d.ang.map(p2),
      s: p2(d.medio.s), r: p2(d.medio.r),
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const pts = xs => xs.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  const col = c => `var(--${c}, ${VAR[c]})`;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function dibujar(d) {
    const pl = plano(d), x = [];
    x.push(`<polygon points="${pts(pl.contorno)}" fill="${PAPEL[d.objeto].fondo}" fill-opacity="0.55" stroke="none"/>`);
    x.push(`<polyline points="${pts(pl.ang)}" fill="none" stroke="${col('c-h')}" stroke-width="3"/>`);
    x.push(`<polyline points="${pts(pl.lado)}" fill="none" stroke="${col('c-o')}" stroke-width="3"/>`);
    x.push(`<polyline points="${pts(pl.lado2)}" fill="none" stroke="${col('c-o')}" stroke-width="3"/>`);
    x.push(`<polyline class="kit-trazo" points="${pts(pl.arco)}" fill="none" stroke="${col('c-i')}" stroke-width="4"/>`);
    x.push(`<text x="${n(pl.s[0])}" y="${n(pl.s[1] + 18)}" fill="${col('c-i')}" font-size="13" font-weight="700" text-anchor="middle">${esc(d.rot.s)}</text>`);
    x.push(`<text x="${n(pl.r[0] - 6)}" y="${n(pl.r[1] - 8)}" fill="${col('c-o')}" font-size="13" font-weight="700" text-anchor="end">${esc(d.rot.r)}</text>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit" data-prueba="1">${x.join('')}</svg>`;
  }

  // Qué se arma: el objeto y las medidas del cono cerrado (los soportes dependen de ellas). Enrollar solo mueve.
  const forma = d => JSON.stringify([d.objeto, d.g, d.r]);

  // ---------- Texturas de lienzo (sin archivos) ----------
  function lienzo(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); return c; }
  function texturaPapel(T, objeto) {
    const P = PAPEL[objeto];
    const c = lienzo(128, 128, (g, w, h) => {
      g.fillStyle = P.fondo; g.fillRect(0, 0, w, h);
      g.strokeStyle = P.tinta; g.fillStyle = P.tinta;
      if (P.dibujo === 'rayas') {
        g.fillRect(0, 0, w / 2, h);
        if (P.puntos) { g.fillStyle = P.puntos; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(w * 0.75, h * (k + 0.5) / 4, 6, 0, 7); g.fill(); } }
      } else if (P.dibujo === 'rombos') {
        g.lineWidth = 5;
        for (let k = -2; k <= 2; k++) {
          g.beginPath(); g.moveTo(k * w / 2, 0); g.lineTo(k * w / 2 + w, h); g.stroke();
          g.beginPath(); g.moveTo(k * w / 2 + w, 0); g.lineTo(k * w / 2, h); g.stroke();
        }
      } else if (P.dibujo === 'tela') {
        g.lineWidth = 1;
        for (let k = 0; k < 128; k += 4) { g.globalAlpha = 0.5 + 0.5 * ((k * 7) % 3) / 2; g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); g.beginPath(); g.moveTo(0, k + 2); g.lineTo(w, k + 2); g.stroke(); }
        g.globalAlpha = 1;
      } else {
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, P.fondo); gr.addColorStop(0.5, P.tinta); gr.addColorStop(1, P.fondo);
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }
    });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000;   // RepeatWrapping
    return t;
  }
  function texturaMadera(T) {
    const c = lienzo(256, 128, (g, w, h) => {
      g.fillStyle = OBJ.madera; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 22; k++) {
        const y = (k * 37) % h, a = 0.08 + 0.1 * ((k * 13) % 5) / 4;
        g.strokeStyle = `rgba(110, 72, 38, ${a})`; g.lineWidth = 1 + (k % 3);
        g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 3 * Math.sin(x / 23 + k));
        g.stroke();
      }
    });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000;
    return t;
  }
  function texturaRegla(T) {
    const c = lienzo(32, 256, (g, w, h) => {
      g.fillStyle = OBJ.regla; g.fillRect(0, 0, w, h);
      g.fillStyle = '#5d4630';
      for (let k = 0; k <= 40; k++) { const y = h - k * h / 40; g.fillRect(0, y - 1, k % 5 ? w * 0.3 : w * 0.6, 2); }
    });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return t;
  }

  // ---------- En vivo ----------
  function armar(T, grupo, d, h) {
    const S = h.SEG, M = (c, o) => h.material(c, o);
    const u = { forma: forma(d), llegan: [] };
    // Todo cuelga de `raiz`, bajada a la mitad del objeto armado: la cámara (que mira al origen) lo encuadra entero.
    const raiz = new T.Group(); raiz.position.y = -d.centro; grupo.add(raiz); u.raiz = raiz; u.baja = new T.Vector3(0, -d.centro, 0);
    const add = (m, padre = raiz) => { padre.add(m); return m; };
    const malla = (geo, c, o, padre) => add(new T.Mesh(geo, M(c, o)), padre);
    const tocables = [];
    const nombra = (o, texto) => { o.userData.dice = texto; tocables.push(o); return o; };
    const R = d.boca.radio, H = d.boca.alto, F = d.boca.final, alcance = Math.max(d.r * d.escala, R + 0.6);

    // La mesa de madera, más grande que el papel extendido.
    const anchoM = Math.max(4.2, alcance * 2 + 0.9), fondoM = anchoM * 0.72;
    const veta = texturaMadera(T); veta.repeat.set(anchoM / 3, fondoM / 3);
    const mesa = malla(new T.BoxGeometry(anchoM, 0.14, fondoM), OBJ.madera, { map: veta });
    mesa.position.y = -0.075;
    mesa.raycast = () => {};

    // El papel: una malla de (NU + 1) × (NW + 1) puntos que mover rehace en cada cuadro; los dos lados con su dibujo.
    const geo = new T.BufferGeometry(), NU = d.NU, NW = d.NW;
    geo.setAttribute('position', new T.Float32BufferAttribute(d.pos.slice(), 3));
    const uv = [], idx = [];
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NW; j++) uv.push(j / NW, i / NU);
    for (let i = 0; i < NU; i++) for (let j = 0; j < NW; j++) {
      const a = i * (NW + 1) + j, b = a + NW + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const tex = texturaPapel(T, d.objeto); tex.repeat.set(Math.max(1, Math.round(d.g / 30)), 1);
    const luzPapel = d.objeto === 'lampara' ? { emissive: new T.Color(OBJ.luz), emissiveIntensity: 0 } : {};
    u.papel = malla(geo, '#ffffff', Object.assign({ map: tex, side: T.DoubleSide }, luzPapel));
    nombra(u.papel, 'El papel: su área A es la del cono por fuera.');

    // Lo que se mide: el arco s (turquesa), los dos bordes r (naranja) y el arco del ángulo θ (carmín), en tubos.
    const cv = c => h.varCss(`--${c}`, VAR[c]), tinta = h.varCss('--ink', '#2d2340');
    const tubo = (c, r) => { const m = malla(new T.BufferGeometry(), cv(c)); m.userData.r = r; return m; };
    u.tArco = nombra(tubo('c-i', 0.036), 'El arco s: al cerrar el cono, da la vuelta entera a la boca.');
    u.tLado = nombra(tubo('c-o', 0.03), 'Un borde recto mide r: en el cono va de la punta a la boca.');
    u.tLado2 = tubo('c-o', 0.03);
    u.tAng = nombra(tubo('c-h', 0.026), 'El ángulo θ del papel: al cerrar, rodea la punta.');
    // La onda que sale de la boca cuando el cono cierra (turquesa, se apaga sola).
    u.onda = malla(new T.TorusGeometry(1, 0.03, 6, S * 2), cv('c-i'), { transparent: true, opacity: 0, depthWrite: false });
    u.onda.rotation.x = Math.PI / 2; u.onda.visible = false; u.onda.raycast = () => {};
    // El radio de la boca (tinta, punteado) y la regla de madera de la altura: llegan con el cono cerrado.
    const lg = new T.BufferGeometry().setFromPoints(d.radioBoca.map(p => new T.Vector3(...p)));
    u.radio = add(new T.Line(lg, new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.08, gapSize: 0.06, transparent: true })));
    u.radio.computeLineDistances();
    const altoR = Math.max(0.05, F.punta > F.y ? F.punta - F.y : F.y - F.punta);
    u.regla = malla(new T.BoxGeometry(0.17, altoR, 0.025), '#ffffff', { map: texturaRegla(T), transparent: true });
    u.regla.position.set(d.regla.x, (F.y + F.punta) / 2, d.regla.z); u.regla.rotation.y = rad(d.punta === 'arriba' ? 20 : -20);
    nombra(u.regla, 'La regla mide la altura del cono, de la boca a la punta.');

    // Lo de cada objeto. `llega(o, fn)`: algo que se mueve o aparece cuando el cono ya cerró (fn recibe de 0 a 1).
    const llega = (o, fn) => { u.llegan.push({ o, fn }); return o; };
    const desvanece = (o, max = 1) => llega(o, x => { o.visible = x > 0.01; o.material.opacity = max * x; });
    const yB = F.y, yP = F.punta;
    if (d.objeto === 'helado') {
      // Soporte de madera: una tabla con dos patas y un aro a media altura, donde descansa el barquillo.
      // Porta-barquillo de madera: una base redonda, tres patas y el aro donde descansa el barquillo.
      const yAro = yP + 0.42 * H, rAro = 0.42 * R + 0.035;
      const aro = malla(new T.TorusGeometry(rAro, 0.04, 8, S * 2), OBJ.maderaOscura); aro.rotation.x = Math.PI / 2; aro.position.y = yAro;
      const baseH = malla(new T.CylinderGeometry(rAro + 0.25, rAro + 0.3, 0.08, S * 2), OBJ.maderaOscura); baseH.position.y = 0.04;
      for (let k = 0; k < 3; k++) { const a = rad(90 + 120 * k); add(h.barra(new T.Vector3((rAro + 0.15) * Math.cos(a), 0.08, (rAro + 0.15) * Math.sin(a)), new T.Vector3(rAro * Math.cos(a), yAro, rAro * Math.sin(a)), 0.03, OBJ.maderaOscura)); }
      // La bola de chocolate con grageas: cae sobre la boca.
      const bola = new T.Group(); add(bola);
      const choco = malla(new T.SphereGeometry(Math.max(0.2, R * 1.05), S, S / 2), OBJ.chocolate, { transparent: true }, bola);
      choco.scale.y = 0.88;
      const gr = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.016, 0.016), M('#ffffff'), 18), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
      const colores = [OBJ.globo2, OBJ.blanco, OBJ.globo1];
      for (let k = 0; k < 18; k++) {
        const a = k * 2.4, b = 0.25 + 0.6 * ((k * 7) % 9) / 9, rr = Math.max(0.2, R * 1.05);
        e.set(k, k * 1.7, 0); q.setFromEuler(e);
        m4.compose(new T.Vector3(rr * Math.cos(b) * Math.cos(a), rr * 0.88 * Math.sin(b), rr * Math.cos(b) * Math.sin(a)), q, new T.Vector3(1, 1, 1));
        gr.setMatrixAt(k, m4); gr.setColorAt(k, new T.Color(colores[k % 3]));
      }
      bola.add(gr);
      const y0 = yB + Math.max(0.2, R) * 0.45;
      llega(bola, x => { bola.visible = x > 0.01; bola.position.y = y0 + 1.6 * (1 - x) * (1 - x); choco.material.opacity = Math.min(1, x * 2); });
      nombra(choco, 'La bola de helado: se apoya en la boca, de radio s/2π.');
    } else if (d.objeto === 'gorro') {
      // Confeti en la mesa, dos globos al fondo y el pompón que sale en la punta.
      const n2 = 46, cf = new T.InstancedMesh(new T.BoxGeometry(0.09, 0.01, 0.05), M('#ffffff'), n2), m4 = new T.Matrix4(), q = new T.Quaternion();
      const colores = [OBJ.globo2, OBJ.globo1, '#7cc08a', '#f4b6c8', OBJ.blanco];
      for (let k = 0; k < n2; k++) {
        const a = k * 2.39996, rr = alcance * 0.5 + (anchoM * 0.45 - alcance * 0.5) * ((k * 37) % 46) / 46;
        q.setFromAxisAngle(new T.Vector3(0, 1, 0), k * 1.3);
        m4.compose(new T.Vector3(rr * Math.cos(a), 0.006, rr * Math.sin(a) * 0.7), q, new T.Vector3(1, 1, 1));
        cf.setMatrixAt(k, m4); cf.setColorAt(k, new T.Color(colores[k % colores.length]));
      }
      add(cf); cf.raycast = () => {};
      for (const [sx, c] of [[-1, OBJ.globo1], [1, OBJ.globo2]]) {
        const gl = malla(new T.SphereGeometry(0.27, S, S / 2), c); gl.scale.set(1, 1.18, 1);
        const top = Math.max(1.2, yP * 0.85), gx = sx * (alcance + 0.15), gz = -fondoM * 0.3;
        gl.position.set(gx, top, gz);
        const hilo = new T.BufferGeometry().setFromPoints([new T.Vector3(gx, top - 0.32, gz), new T.Vector3(gx * 0.92, 0, gz * 0.9)]);
        add(new T.Line(hilo, new T.LineBasicMaterial({ color: new T.Color(OBJ.hilo) })));
      }
      const pompon = malla(new T.IcosahedronGeometry(0.15, 1), OBJ.blanco, { flatShading: true });
      pompon.position.y = yP + 0.1;
      llega(pompon, x => { pompon.visible = x > 0.01; const k = x < 0.7 ? x / 0.7 * 1.15 : 1.15 - 0.15 * (x - 0.7) / 0.3; pompon.scale.setScalar(Math.max(0.001, k)); });
      nombra(pompon, 'El pompón va en la punta: a r de cada punto de la boca.');
    } else if (d.objeto === 'canchita') {
      // Un vaso de vidrio sostiene el cucurucho; la canchita lo llena al cerrar y hay granos sueltos en la mesa.
      const yVaso = yP + 0.45 * H, rVaso = 0.45 * R + 0.03;
      const vaso = malla(new T.CylinderGeometry(rVaso, rVaso * 0.82, yVaso, S * 2, 1, true), OBJ.vidrio, { transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false });
      vaso.position.y = yVaso / 2; vaso.raycast = () => {};
      const fondoV = malla(new T.CircleGeometry(rVaso * 0.82, S * 2), OBJ.vidrio, { transparent: true, opacity: 0.5 }); fondoV.rotation.x = -Math.PI / 2; fondoV.position.y = 0.01;
      const nG = 34, gr = new T.InstancedMesh(new T.IcosahedronGeometry(0.1, 0), M('#ffffff', { flatShading: true }), nG), m4 = new T.Matrix4(), q = new T.Quaternion();
      const base = [];
      for (let k = 0; k < nG; k++) {
        const suelto = k >= 26, a = k * 2.39996, f = Math.sqrt(((k * 17) % 26 + 0.5) / 26);
        const p = suelto
          ? [Math.cos(a) * (R + 0.5 + 0.5 * ((k * 3) % 5) / 5), 0.07, Math.sin(a) * (R * 0.6 + 0.4)]
          : [Math.cos(a) * R * 0.86 * f, yB + 0.07 + 0.32 * Math.max(0.3, R) * (1 - f * f) * 0.9, Math.sin(a) * R * 0.86 * f];
        base.push(p); gr.setColorAt(k, new T.Color(k % 3 ? '#fbf1d0' : '#f3d98a'));
        q.setFromAxisAngle(new T.Vector3(1, 0.4, 0.2).normalize(), k);
        m4.compose(new T.Vector3(...p), q, new T.Vector3(1, 1, 1)); gr.setMatrixAt(k, m4);
      }
      add(gr); gr.raycast = () => {};
      llega(gr, x => {
        for (let k = 0; k < 26; k++) {
          const z = Math.max(0, Math.min(1, x * 1.6 - k / 26 * 0.6)), s = z < 0.75 ? z / 0.75 * 1.2 : 1.2 - 0.2 * (z - 0.75) / 0.25;
          q.setFromAxisAngle(new T.Vector3(1, 0.4, 0.2).normalize(), k);
          m4.compose(new T.Vector3(...base[k]), q, new T.Vector3(1, 1, 1).multiplyScalar(Math.max(0.001, s))); gr.setMatrixAt(k, m4);
        }
        gr.instanceMatrix.needsUpdate = true;
      });
      nombra(vaso, 'El vaso sostiene el cucurucho de la punta.');
    } else if (d.objeto === 'embudo') {
      // Botella de vidrio bajo el embudo; al cerrar cae un chorro y el agua sube en la botella.
      const yCuello = yP - 0.12, rBot = Math.max(0.32, R * 0.55), yHombro = Math.max(0.25, yCuello - 0.55);
      const cuerpo = malla(new T.CylinderGeometry(rBot, rBot, yHombro, S * 2, 1, true), OBJ.vidrio, { transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false });
      cuerpo.position.y = yHombro / 2;
      const hombro = malla(new T.CylinderGeometry(0.11, rBot, 0.3, S * 2, 1, true), OBJ.vidrio, { transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false });
      hombro.position.y = yHombro + 0.15;
      const cuello = malla(new T.CylinderGeometry(0.11, 0.11, Math.max(0.05, yCuello - yHombro - 0.3), S, 1, true), OBJ.vidrio, { transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false });
      cuello.position.y = (yCuello + yHombro + 0.3) / 2;
      const pico = malla(new T.CylinderGeometry(0.06, 0.05, 0.4, S), PAPEL.embudo.fondo); pico.position.y = yP - 0.18;
      const agua = malla(new T.CylinderGeometry(rBot * 0.94, rBot * 0.94, 1, S * 2), OBJ.agua, { transparent: true, opacity: 0.7 });
      const chorro = malla(new T.CylinderGeometry(0.025, 0.025, 1, 8), OBJ.agua, { transparent: true, opacity: 0.8 });
      llega(agua, x => { const a = Math.max(0.001, x * yHombro * 0.55); agua.visible = x > 0.01; agua.scale.y = a; agua.position.y = a / 2 + 0.01; });
      llega(chorro, x => { chorro.visible = x > 0.02 && x < 0.98; const lo = x * yHombro * 0.55; chorro.scale.y = Math.max(0.01, yP - 0.38 - lo); chorro.position.y = (yP - 0.38 + lo) / 2; });
      [cuerpo, hombro, cuello].forEach(o => { o.raycast = () => {}; });
      nombra(pico, 'El pico del embudo: ahí queda la punta del cono.');
    } else if (d.objeto === 'lampara') {
      // Lámpara de mesa: pie de latón, foco y el círculo de luz que se enciende al cerrar la pantalla.
      const pie = malla(new T.CylinderGeometry(0.42, 0.5, 0.1, S * 2), OBJ.laton); pie.position.y = 0.05;
      add(h.barra(new T.Vector3(0, 0.08, 0), new T.Vector3(0, yP - 0.02, 0), 0.04, OBJ.laton));
      const foco = malla(new T.SphereGeometry(0.17, S, S / 2), '#fff6dc', { emissive: new T.Color(OBJ.luz), emissiveIntensity: 0.05 });
      foco.position.y = yB + 0.4 * H;
      const charco = malla(new T.CircleGeometry(Math.max(1.2, R * 1.7), S * 2), OBJ.luz, { transparent: true, opacity: 0, depthWrite: false });
      charco.rotation.x = -Math.PI / 2; charco.position.y = 0.012; charco.raycast = () => {};
      llega(foco, x => { foco.material.emissiveIntensity = 0.05 + 0.95 * x; charco.material.opacity = 0.42 * x; charco.visible = x > 0.01; if (u.papel.material.emissiveIntensity !== undefined) u.papel.material.emissiveIntensity = 0.32 * x; });
      nombra(pie, 'El pie de la lámpara: sostiene la pantalla de la punta.');
    }
    // Las cosas del objeto se dibujan siempre; lo que llega se pone en su estado inicial.
    for (const x of [u.regla]) desvanece(x);
    llega(u.radio, x => { u.radio.visible = x > 0.01; u.radio.material.opacity = x; });

    // Rótulos (texto real, del color de su variable).
    const W = p => new T.Vector3(...p).add(u.baja);
    u.eS = h.etiqueta(W(d.medio.s), d.rot.s, { color: 'c-i' });
    u.eR = h.etiqueta(W(d.medio.r), d.rot.r, { color: 'c-o' });
    u.eT = h.etiqueta(W(d.medio.t), d.rot.t, { color: 'c-h' });
    u.eA = h.etiqueta(W(d.medio.A), d.rot.A, { color: 'c-f' });
    u.eB = h.etiqueta(W(d.medio.boca), d.rot.boca);
    u.eH = h.etiqueta(W(d.medio.alto), d.rot.alto);
    grupo.userData.enrollar3d = u;
    return tocables;
  }

  function ubicar(T, u, d, h) {
    // La cámara mira a media altura del objeto armado. Con el papel plano mira más abajo, hacia la mesa: con un soporte
    // alto (barquillo, embudo) el papel extendido se salía del cuadro por abajo. Sube mientras el papel se enrolla.
    const sube = d.p * d.p * (3 - 2 * d.p), baja = -d.centro * (0.25 + 0.75 * sube);
    u.raiz.position.y = baja; u.baja.y = baja;
    // El papel: las posiciones nuevas y sus normales (la luz lo acompaña mientras se curva).
    const at = u.papel.geometry.getAttribute('position');
    at.array.set(d.pos); at.needsUpdate = true;
    u.papel.geometry.computeVertexNormals(); u.papel.geometry.computeBoundingSphere();
    const V = p => new T.Vector3(...p);
    const tubo = (m, ps, cerrado, grueso = 1) => {
      m.geometry.dispose();
      m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(V), cerrado), Math.max(8, ps.length), m.userData.r * grueso, 6, cerrado);
    };
    // La onda: sale de la boca en el primer tramo de la llegada y se apaga; el arco, ya boca, engrosa y vuelve (un latido).
    const o = Math.min(1, d.llega / 0.6), lateAhora = d.llega > 0 && o < 1;
    u.onda.visible = lateAhora;
    if (lateAhora) { u.onda.position.y = d.boca.y; const k = d.boca.radio * (1 + 0.45 * o); u.onda.scale.set(k, k, 1); u.onda.material.opacity = 0.75 * (1 - o); }
    tubo(u.tArco, d.cerrado ? d.arco.slice(0, -1) : d.arco, d.cerrado, lateAhora ? 1 + 0.6 * Math.sin(Math.PI * o) : 1);
    tubo(u.tLado, d.lado); tubo(u.tLado2, d.lado2);
    tubo(u.tAng, d.cerrado ? d.ang.slice(0, -1) : d.ang, d.cerrado);
    for (const x of u.llegan) x.fn(d.llega);
    // Rótulos: θ y A mientras el papel está casi plano; s y r siempre; la boca y la altura, cuando el cono ya cerró.
    const ver = (el, si) => { if (el) el.style.visibility = si ? '' : 'hidden'; };
    const W = p => V(p).add(u.baja);
    h.moverEtiqueta(u.eS, W(d.medio.s), d.rot.s); h.moverEtiqueta(u.eR, W(d.medio.r), d.rot.r);
    h.moverEtiqueta(u.eT, W(d.medio.t), d.rot.t); h.moverEtiqueta(u.eA, W(d.medio.A), d.rot.A);
    h.moverEtiqueta(u.eB, W(d.medio.boca), d.rot.boca); h.moverEtiqueta(u.eH, W(d.medio.alto), d.rot.alto);
    ver(u.eT, d.p < 0.35); ver(u.eA, d.p < 0.35); ver(u.eB, d.llega > 0.5); ver(u.eH, d.llega > 0.5);
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Otro objeto u otro radio: el encuadre de partida cambia (el papel ocupa otro ancho), así que se vuelve a él.
    clave: d => `${d.objeto}|${d.r}`,
    distancia: d => d.distancia || 7,
    forma: d => forma(d),
    tocar: o => (o && o.userData && o.userData.dice) || '',
    construir(T, grupo, d, e, h) {
      const tocables = armar(T, grupo, d, h);
      ubicar(T, grupo.userData.enrollar3d, d, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.enrollar3d;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  // Cuántas mallas arma cada objeto (presupuesto de docs/3d.md: 60): mesa, papel, cuatro tubos, onda, regla y lo propio.
  const PROPIAS = { helado: 1 + 1 + 3 * 2 + 2, gorro: 1 + 2 + 1, canchita: 2 + 1, embudo: 6, lampara: 2 * 2 + 2 };
  const mallas = d => 1 + 1 + 4 + 1 + 1 + PROPIAS[d.objeto];
  // Triángulos del papel (presupuesto: 20 000 en toda la escena).
  const triangulosPapel = d => d.NU * d.NW * 2;

  return { id: 'trig-enrollar-3d', dibujar, alt, montar, plano, girar, forma, mallas, triangulosPapel, spec: SPEC, PAPEL };
});
