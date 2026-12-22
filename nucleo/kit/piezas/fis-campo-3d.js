/*
 * Pieza «fis-campo-3d» (Mesa 3.0, 17 dic 2026; docs/3d.md): imanes, cables y cargas sobre una mesa de laboratorio, en 3D.
 * Es la figura de la mesa «Imanes, cables y cargas» de fisica.magnetismo. Dibuja lo que le pasa nucleo/campo3d.js (regla
 * 1): las líneas de campo, las brújulas, los cables con su corriente, el imán, el electrón con su camino y sus flechas.
 * La pieza no calcula física; girar no cambia la figura.
 *
 * El lugar: un tablero de madera que se pierde hacia el fondo, una fuente de poder con su pantalla encendida y sus cables
 * de conexión, el cartón que atraviesa el cable (como en el experimento de Ørsted), la lámina de vidrio bajo el imán y
 * la ampolla de vidrio entre las dos bobinas. Objetos dibujados por la sesión como prueba (Gerson decide si los cambia).
 * Colores: B turquesa (c-i), v naranja (c-o), F carmín (c-h), como en la unidad; lo demás en tonos neutros del tema
 * (madera, cartón, metal, vidrio), sin acercarse a esos tres. El norte del imán y de las agujas va oscuro y el sur claro,
 * como en la pieza fis-iman de la unidad.
 *
 * Vida (sin exagerar ninguna medida): la corriente se ve avanzar por el cable (puntos claros en su sentido); al encenderse,
 * las líneas de campo crecen y las brújulas giran; cuando el campo queda completo sale una onda suave desde la fuente del
 * campo; al lograr un reto, unas chispas. Con movimiento reducido o en modo ahorro no hay onda ni chispas.
 *
 * datos (los arma nucleo/campo3d.js; coordenadas en cm, z hacia arriba):
 *   caso, escena, vista, centro, escala (unidades de escena por cm), sentido
 *   lineas [{ puntos, cerrada }] (en el sentido de B), crecer (0 a 1: cuánto de cada línea se ve)
 *   cables [{ puntos, cerrado, grosor, bobina, rotulo, rotuloEn }] (en el sentido de la corriente), corriente (fase o null)
 *   brujulas [{ en, ang }] (ang: grados desde +x en el plano horizontal), norte (marca del norte en el cartón)
 *   carton { z, lado }, vidrio { z, lado: [a, b] }, soporte { de, a }, soportes [[x, z]], iman { centro, largo, ancho, norte }
 *   flechas [{ de, a, color, rotulo, grosor, crece }], rotulos [{ en, texto, color }]
 *   electron { en, rotulo }, trayecto { puntos, hasta }, radio { de, a }, destello, alt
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
  const vistaDe = d => d.vista || { giro: 25, inclinacion: 25 };
  const lista = x => (Array.isArray(x) ? x : []);
  const aTres = p => [p[0], p[2], -p[1]];                       // física (z arriba) → three.js (y arriba)
  const aEscena = (d, p) => { const c = d.centro || [0, 0, 0], k = d.escala || 0.6; return aTres([(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]); };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Parte de una polilínea (la fracción k de su largo), para dibujar lo que ya creció.
  function tramo(pts, k) {
    if (k >= 1) return pts.slice();
    if (k <= 0 || pts.length < 2) return [];
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const meta = k * L[L.length - 1], out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (L[i] <= meta) { out.push(pts[i]); continue; }
      const u = (meta - L[i - 1]) / (L[i] - L[i - 1] || 1);
      out.push(pts[i - 1].map((x, j) => x + u * (pts[i][j] - x)));
      break;
    }
    return out;
  }

  function alt(d) { return d.alt || 'Campo magnético en el espacio: se gira con el dedo.'; }

  // ---------- Respaldo plano (sin WebGL, en Node y en las miniaturas) ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 280, E = 60;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const cajaPl = (z, a, b) => [[-a / 2, -b / 2, z], [a / 2, -b / 2, z], [a / 2, b / 2, z], [-a / 2, b / 2, z]].map(p2);
    return {
      W, H,
      placas: [d.carton && cajaPl(d.carton.z, d.carton.lado, d.carton.lado), d.vidrio && cajaPl(d.vidrio.z, d.vidrio.lado[0], d.vidrio.lado[1])].filter(Boolean),
      lineas: lista(d.lineas).map(l => tramo(l.puntos, d.crecer === undefined ? 1 : d.crecer).map(p2)).filter(l => l.length > 1),
      cables: lista(d.cables).map(c => ({ puntos: c.puntos.concat(c.cerrado ? [c.puntos[0]] : []).map(p2), grosor: c.bobina ? 6 : 3 })),
      iman: d.iman ? (() => { const m = d.iman, c = m.centro, s = m.norte || 1;
        return { norte: [p2([c[0] + s * m.largo / 2, c[1], c[2]]), p2(c)], sur: [p2(c), p2([c[0] - s * m.largo / 2, c[1], c[2]])], ancho: m.ancho * E * (d.escala || 0.6) }; })() : null,
      brujulas: lista(d.brujulas).map(b => ({ en: p2(b.en), punta: p2([b.en[0] + 0.45 * Math.cos(rad(b.ang)), b.en[1] + 0.45 * Math.sin(rad(b.ang)), b.en[2]]),
        cola: p2([b.en[0] - 0.45 * Math.cos(rad(b.ang)), b.en[1] - 0.45 * Math.sin(rad(b.ang)), b.en[2]]) })),
      flechas: lista(d.flechas).filter(f => Math.hypot(f.a[0] - f.de[0], f.a[1] - f.de[1], f.a[2] - f.de[2]) > 1e-9).map(f => ({ de: p2(f.de), a: p2(f.a), color: f.color, rotulo: f.rotulo })),
      trayecto: d.trayecto ? tramo(d.trayecto.puntos, d.trayecto.hasta).map(p2) : null,
      electron: d.electron ? { en: p2(d.electron.en), rotulo: d.electron.rotulo } : null,
      rotulos: lista(d.rotulos).map(r => ({ en: p2(r.en), texto: r.texto, color: r.color }))
        .concat(lista(d.cables).filter(c => c.rotulo).map(c => ({ en: p2(c.rotuloEn), texto: c.rotulo, color: null }))),
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function punta(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(10, L * 0.4);
    return `${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}`;
  }
  const texto = (p, t, c) => `<text x="${n(p[0] + 6)}" y="${n(p[1] - 6)}" fill="${col(c)}" font-size="13" font-weight="700">${esc(t)}</text>`;
  function dibujar(d) {
    const pl = plano(d), s = [];
    for (const p of pl.placas) s.push(`<polygon points="${pts(p)}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.35"/>`);
    for (const l of pl.lineas) s.push(`<polyline class="kit-linea-campo" points="${pts(l)}" fill="none" stroke="${col('c-i')}" stroke-width="1.8" stroke-linejoin="round"/>`);
    for (const c of pl.cables) s.push(`<polyline class="kit-cable" points="${pts(c.puntos)}" fill="none" stroke="currentColor" stroke-width="${c.grosor}" stroke-linecap="round"/>`);
    if (pl.iman) {
      const w = Math.max(8, pl.iman.ancho);
      s.push(`<g data-prueba="iman-de-barra"><line x1="${n(pl.iman.norte[0][0])}" y1="${n(pl.iman.norte[0][1])}" x2="${n(pl.iman.norte[1][0])}" y2="${n(pl.iman.norte[1][1])}" stroke="currentColor" stroke-width="${n(w)}"/>`
        + `<line x1="${n(pl.iman.sur[0][0])}" y1="${n(pl.iman.sur[0][1])}" x2="${n(pl.iman.sur[1][0])}" y2="${n(pl.iman.sur[1][1])}" stroke="currentColor" stroke-opacity="0.3" stroke-width="${n(w)}"/></g>`,
      texto(pl.iman.norte[0], 'norte', null), texto(pl.iman.sur[1], 'sur', null));
    }
    for (const b of pl.brujulas) s.push(`<g class="kit-brujula"><circle cx="${n(b.en[0])}" cy="${n(b.en[1])}" r="7" fill="var(--card, #fff)" stroke="currentColor"/><line x1="${n(b.en[0])}" y1="${n(b.en[1])}" x2="${n(b.punta[0])}" y2="${n(b.punta[1])}" stroke="currentColor" stroke-width="2.5"/><line x1="${n(b.en[0])}" y1="${n(b.en[1])}" x2="${n(b.cola[0])}" y2="${n(b.cola[1])}" stroke="currentColor" stroke-opacity="0.35" stroke-width="2.5"/></g>`);
    if (pl.trayecto && pl.trayecto.length > 1) s.push(`<polyline class="kit-trayecto" points="${pts(pl.trayecto)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>`);
    if (pl.electron) s.push(`<circle cx="${n(pl.electron.en[0])}" cy="${n(pl.electron.en[1])}" r="5" fill="currentColor"/>`, texto(pl.electron.en, pl.electron.rotulo, null));
    for (const f of pl.flechas) {
      s.push(`<g class="kit-flecha"><line x1="${n(f.de[0])}" y1="${n(f.de[1])}" x2="${n(f.a[0])}" y2="${n(f.a[1])}" stroke="${col(f.color)}" stroke-width="3" stroke-linecap="round"/><polygon points="${punta(f.de, f.a)}" fill="${col(f.color)}"/></g>`);
      if (f.rotulo) s.push(texto(f.a, f.rotulo, f.color));
    }
    for (const r of pl.rotulos) s.push(texto(r.en, r.texto, r.color));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit" data-prueba="mesa-de-laboratorio">${s.join('')}</svg>`;
  }

  // ---------- Paletas del lugar (tonos neutros; ninguno cerca de los colores de variable) ----------
  const LUGAR = {
    claro: { madera: '#7a675c', veta: '#5f4d43', vetaLuz: '#938074', carton: '#e9dcc4', cartonBorde: '#cdbb9c', metal: '#c9c4d1', forro: '#4a4152',
      fuente: '#e7e2ea', pantalla: '#2f3a3a', luz: '#f1eef7', norte: '#3a3044', sur: '#b9b2c4', base: '#fbf8f3', bobina: '#5b5066', vidrio: '#dfeaf0', punto: '#fff6dc', onda: '#ffffff', estela: '#3a3044', azulejo: '#f1ece6', junta: '#ddd3c9' },
    oscuro: { madera: '#6d4d3b', veta: '#56392b', vetaLuz: '#82604c', carton: '#5f5447', cartonBorde: '#7b6d5c', metal: '#a9a3b4', forro: '#2b2432',
      fuente: '#4a4354', pantalla: '#1c2424', luz: '#d9d3e6', norte: '#1f1828', sur: '#d4cedb', base: '#3b3346', bobina: '#7c7189', vidrio: '#9fb4c0', punto: '#fff1c8', onda: '#f3eefa', estela: '#ece6f3', azulejo: '#3b3447', junta: '#2b2535' },
  };
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzo = (w, hh, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; pinta(c.getContext('2d'), w, hh); return c; };
  // Tablero de madera: veta a lo largo y el borde que se funde con el fondo (no se ven esquinas).
  function texturaTablero(T, P) {
    const N = 512, cv = lienzo(N, N, g => {
      g.fillStyle = P.madera; g.fillRect(0, 0, N, N);
      for (let k = 0; k < 70; k++) {
        g.strokeStyle = k % 4 ? P.veta : P.vetaLuz; g.globalAlpha = k % 4 ? 0.45 : 0.35; g.lineWidth = k % 5 ? 1.2 : 2.2; g.beginPath();
        const y0 = k * N / 70;
        for (let x = 0; x <= N; x += 8) { const y = y0 + 2.4 * Math.sin(x / 41 + k * 1.3) + 1.1 * Math.sin(x / 13 + k * 0.7); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-in';
      const a = g.createRadialGradient(N / 2, N / 2, N * 0.18, N / 2, N / 2, N / 2);
      a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.62, 'rgba(0,0,0,0.85)'); a.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = a; g.fillRect(0, 0, N, N);
    });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  // Pared de azulejos del laboratorio, detrás de la mesa, que también se funde con el fondo en sus bordes.
  function texturaPared(T, P) {
    const N = 512, cv = lienzo(N, N, g => {
      g.fillStyle = P.azulejo; g.fillRect(0, 0, N, N);
      const paso = N / 10;
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
        const gr = g.createLinearGradient(i * paso, j * paso, (i + 1) * paso, (j + 1) * paso);
        gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.04)');
        g.fillStyle = gr; g.fillRect(i * paso + 2, j * paso + 2, paso - 4, paso - 4);
      }
      g.strokeStyle = P.junta; g.lineWidth = 3;
      for (let k = 0; k <= 10; k++) { g.beginPath(); g.moveTo(k * paso, 0); g.lineTo(k * paso, N); g.moveTo(0, k * paso); g.lineTo(N, k * paso); g.stroke(); }
      g.globalCompositeOperation = 'destination-in';
      const a = g.createLinearGradient(0, 0, N, 0);
      a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(0.2, 'rgba(0,0,0,1)'); a.addColorStop(0.8, 'rgba(0,0,0,1)'); a.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = a; g.fillRect(0, 0, N, N);
      const b = g.createLinearGradient(0, 0, 0, N);
      b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(0.35, 'rgba(0,0,0,1)'); b.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = b; g.fillRect(0, 0, N, N);
    });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
  }
  // Brillo de vidrio (para la ampolla y la lámina): una franja clara, lejos del centro.
  function texturaReflejo(T) {
    const N = 128, cv = lienzo(N, N, g => {
      const gr = g.createLinearGradient(10, 80, 60, 10);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(6, 54); g.lineTo(50, 8); g.lineTo(64, 8); g.lineTo(12, 66); g.closePath(); g.fill();
    });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texturaChispa(T) {
    const cv = lienzo(32, 32, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    return new T.CanvasTexture(cv);
  }

  // Tubos de las líneas de campo, todos en una sola malla. Los triángulos van ordenados por la fracción de su línea:
  // así, mostrar los primeros k (setDrawRange) hace crecer todas las líneas a la vez desde su comienzo.
  function tubosJuntos(T, lineasV, radio, radial) {
    const tris = [], pos = [], nor = [];
    let base = 0;
    for (const l of lineasV) {
      if (l.length < 2) continue;
      const curva = new T.CatmullRomCurve3(l, false, 'centripetal'), segs = Math.max(2, l.length - 1);
      const g = new T.TubeGeometry(curva, segs, radio, radial, false);
      const P = g.getAttribute('position'), Nn = g.getAttribute('normal'), I = g.getIndex().array;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i)); }
      const porSeg = radial * 6;
      for (let j = 0; j < segs; j++) tris.push({ f: (j + 1) / segs, idx: Array.from(I.slice(j * porSeg, (j + 1) * porSeg), x => x + base) });
      base += P.count; g.dispose();
    }
    tris.sort((a, b) => a.f - b.f);
    const idx = [], fr = [];
    for (const t of tris) { for (const x of t.idx) idx.push(x); fr.push(t.f); }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    geo.userData.fracciones = fr; geo.userData.porTramo = radial * 6;
    return geo;
  }
  // Cuántos índices mostrar para que cada línea llegue a la fracción k.
  function cuantos(geo, k) {
    const fr = geo.userData.fracciones; if (k >= 1) return fr.length * geo.userData.porTramo;
    let lo = 0, hi = fr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (fr[m] <= k) lo = m + 1; else hi = m; }
    return lo * geo.userData.porTramo;
  }
  // Largo acumulado de una polilínea (Vector3) y el punto a la distancia s (con su dirección).
  function medir(l, cerrada) {
    const p = cerrada ? l.concat([l[0]]) : l, L = [0];
    for (let i = 1; i < p.length; i++) L.push(L[i - 1] + p[i].distanceTo(p[i - 1]));
    return { p, L, total: L[L.length - 1] };
  }
  function enLargo(T, m, s) {
    const x = Math.max(0, Math.min(m.total, s));
    let i = 1; while (i < m.L.length - 1 && m.L[i] < x) i++;
    const u = (x - m.L[i - 1]) / ((m.L[i] - m.L[i - 1]) || 1);
    const pt = m.p[i - 1].clone().lerp(m.p[i], u), dir = m.p[i].clone().sub(m.p[i - 1]).normalize();
    return { pt, dir };
  }

  const forma = d => JSON.stringify([d.escena || '', d.sentido || 1, d.vista || null, lista(d.lineas).length, lista(d.cables).map(c => c.puntos.length),
    lista(d.flechas).map(f => [f.color, !!f.rotulo]), lista(d.rotulos).length, d.trayecto ? d.trayecto.puntos.length : 0, d.trayecto ? d.trayecto.puntos[1] : 0, d.electron ? 1 : 0]);

  // ---------- En vivo ----------
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // La mesa de laboratorio trae su propio tablero: la atmósfera común pone la luz, el brillo y el movimiento del marco.
    ambiente: { suelo: false },
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: d => ({ carga: 9, solenoide: 11.5, iman: 12, espira: 11.5 }[d.caso] || 12.5), distMin: 6, distMax: 20,
    forma,
    construir(T, grupo, d, e, h) {
      const oscuro = h.oscuro(), P = oscuro ? LUGAR.oscuro : LUGAR.claro, k = d.escala || 0.6;
      const tinta = h.varCss('--ink', '#2d2340'), turquesa = h.varCss('--c-i', VAR['c-i']);
      const colorVar = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const V = p => new T.Vector3(...aEscena(d, p));
      const quieto = !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function';
      const vivos = { T, h, d, quieto, destello: !!d.destello, etq: {} };
      grupo.userData.vivos = vivos;
      const est = this.est || {}; est.grupo = grupo;
      const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
      const brillante = (c, o) => (h.ahorro ? new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {}))
        : new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c), shininess: 70, specular: new T.Color('#ffffff') }, o || {})));
      const vy = new T.Vector3(0, 1, 0);
      const cilindro = (de, a, r, mat, seg) => {
        const v = a.clone().sub(de), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), seg || h.SEG), mat);
        m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(vy, v.clone().normalize()); return m;
      };

      // El tablero de la mesa de laboratorio (z = 0), con su veta, que se pierde en el fondo.
      const tablero = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: texturaTablero(T, P), transparent: true, depthWrite: false })));
      tablero.rotation.x = -Math.PI / 2; tablero.scale.set(30 * k, 30 * k, 1); tablero.position.copy(V([0, 0, 0])); tablero.renderOrder = -2;
      grupo.add(tablero);
      // La pared de azulejos, atrás.
      const pared = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: texturaPared(T, P), transparent: true, depthWrite: false })));
      pared.scale.set(30 * k, 16 * k, 1); pared.position.copy(V([0, 11, 8])); pared.renderOrder = -3; grupo.add(pared);
      // Sombra suave bajo lo que está en el centro.
      const sombra = sinToque(new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#08040e' : '#3c2634'), transparent: true, opacity: oscuro ? 0.25 : 0.12, depthWrite: false })));
      sombra.rotation.x = -Math.PI / 2; sombra.scale.set(7 * k, 5 * k, 1); sombra.position.copy(V([0, 0, 0.02])); sombra.renderOrder = -1; grupo.add(sombra);

      // La fuente de poder, atrás a la izquierda, con su pantalla encendida y dos bornes (no la hay para el imán).
      const hayFuente = d.caso !== 'iman';
      const F0 = { cable: [-6.5, 5.5, 0], iguales: [-7.5, 5.5, 0], opuestos: [-7.5, 5.5, 0], espira: [-6.5, 4.5, 0], solenoide: [-6.5, 5, 0], carga: [-8.5, 5, 0] }[d.caso] || [-7, 5, 0];
      let bornes = [];
      if (hayFuente) {
        const caja = new T.Mesh(new T.BoxGeometry(5.5 * k, 3.2 * k, 3.6 * k), brillante(P.fuente));
        caja.position.copy(V([F0[0], F0[1], 1.6])); grupo.add(caja);
        const pant = new T.Mesh(new T.PlaneGeometry(2.6 * k, 1.1 * k), new T.MeshBasicMaterial({ color: new T.Color(P.pantalla) }));
        pant.position.copy(V([F0[0] - 0.9, F0[1] - 1.81, 2.15])); grupo.add(pant);
        const luz = new T.Mesh(new T.PlaneGeometry(2.2 * k, 0.7 * k), new T.MeshBasicMaterial({ color: new T.Color(P.luz), transparent: true, opacity: 0.85 }));
        luz.position.copy(V([F0[0] - 0.9, F0[1] - 1.83, 2.15])); grupo.add(luz); vivos.pantalla = luz;
        bornes = [[F0[0] + 1.2, F0[1] - 1.8, 1.0], [F0[0] + 2.1, F0[1] - 1.8, 1.0]];
        const borneG = new T.CylinderGeometry(0.22 * k, 0.22 * k, 0.5 * k, 12);
        bornes.forEach((b, i) => { const m = new T.Mesh(borneG, brillante(i ? '#2d2833' : '#b9a9b6')); m.position.copy(V(b)); m.rotation.x = Math.PI / 2; grupo.add(m); });
      }

      // Cables de conexión: forro oscuro, de un borne a un extremo del alambre, con una curva suave.
      const forro = brillante(P.forro, { shininess: 30 });
      const conectar = (de, a, alto) => {
        const m = [(de[0] + a[0]) / 2, (de[1] + a[1]) / 2, Math.max(de[2], a[2]) + (alto || 1.5)];
        const c = new T.CatmullRomCurve3([V(de), V([de[0], de[1] - 0.8, de[2]]), V(m), V(a)], false, 'centripetal');
        grupo.add(sinToque(new T.Mesh(new T.TubeGeometry(c, 40, 0.09 * k * 1.6, 6, false), forro)));
      };

      // Los alambres con corriente: metal claro y brillante; las bobinas, gruesas y esmaltadas.
      const metal = brillante(P.metal, { shininess: 90 });
      vivos.cables = [];
      lista(d.cables).forEach((c, i) => {
        const pts = c.puntos.map(V), grosor = (c.grosor || 0.14) * k * 1.4;
        let malla;
        if (pts.length === 2) malla = cilindro(pts[0], pts[1], grosor, metal, 16);
        else {
          const curva = new T.CatmullRomCurve3(pts, !!c.cerrado, 'centripetal');
          malla = new T.Mesh(new T.TubeGeometry(curva, Math.min(800, pts.length * 2), c.bobina ? c.grosor * k : grosor, c.bobina ? 10 : 8, !!c.cerrado), c.bobina ? brillante(P.bobina, { shininess: 50 }) : metal);
        }
        grupo.add(malla);
        vivos.cables.push({ med: medir(pts, !!c.cerrado), bobina: !!c.bobina, bolita: Math.max(1, (c.bobina ? c.grosor * k : grosor) * 1.15 / (0.1 * k)) });
        if (c.rotulo) vivos.etq['cable' + i] = h.etiqueta(V(c.rotuloEn), c.rotulo);
        // Conexión con la fuente.
        if (bornes.length) {
          const ini = c.puntos[0], fin = c.cerrado ? c.puntos[Math.floor(c.puntos.length / 2)] : c.puntos[c.puntos.length - 1];
          if (d.caso === 'cable' || d.caso === 'iguales' || d.caso === 'opuestos') {
            const abajo = ini[2] < fin[2] ? ini : fin, arriba = ini[2] < fin[2] ? fin : ini;
            conectar(bornes[i % 2], [abajo[0], abajo[1], 0.05], 0.3);
            conectar(bornes[(i + 1) % 2], arriba, 1.2);
          } else if (c.bobina) {
            // Desde el punto de la bobina más cercano a la fuente: el cable no cruza la ampolla.
            const p0 = c.puntos.reduce((a, b) => (Math.hypot(b[0] - F0[0], b[1] - F0[1]) < Math.hypot(a[0] - F0[0], a[1] - F0[1]) ? b : a));
            conectar(bornes[i % 2], p0, 0.4);
          } else if (d.caso === 'espira') {
            const b = [0, 0, (d.soporte ? d.soporte.a[2] : 1)];
            conectar(bornes[0], [b[0] - 0.15, b[1], b[2]], 0.4); conectar(bornes[1], [b[0] + 0.15, b[1], b[2]], 0.4);
          } else if (d.caso === 'solenoide') {
            conectar(bornes[0], c.puntos[0], 1); conectar(bornes[1], c.puntos[c.puntos.length - 1], 2);
          }
        }
      });
      // La corriente: puntos claros que avanzan por cada alambre en el sentido de I (no en las conexiones).
      const nPuntos = vivos.cables.map(c => Math.max(4, Math.min(40, Math.round(c.med.total / (1.1 * k)))));
      const totalP = nPuntos.reduce((a, b) => a + b, 0);
      if (totalP) {
        const im = new T.InstancedMesh(new T.SphereGeometry(0.1 * k, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(P.punto) }), totalP);
        im.frustumCulled = false; grupo.add(sinToque(im)); vivos.puntos = { im, n: nPuntos };
      }

      // Cartón (el del experimento de Ørsted), lámina de vidrio, soportes de madera.
      if (d.carton) {
        const c = d.carton, L = c.lado * k;
        const m = new T.Mesh(new T.BoxGeometry(L, 0.12 * k, L), brillante(P.carton, { shininess: 8, specular: new T.Color('#3a3030') }));
        m.position.copy(V([0, 0, c.z - 0.06])); grupo.add(m);
        // patas
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) grupo.add(cilindro(V([x * (c.lado / 2 - 0.5), y * (c.lado / 2 - 0.5), 0]), V([x * (c.lado / 2 - 0.5), y * (c.lado / 2 - 0.5), c.z - 0.12]), 0.12 * k, brillante(P.cartonBorde), 8));
      }
      if (d.vidrio) {
        const c = d.vidrio;
        const m = new T.Mesh(new T.BoxGeometry(c.lado[0] * k, 0.15 * k, c.lado[1] * k), brillante(P.vidrio, { transparent: true, opacity: 0.35, shininess: 120, depthWrite: false }));
        m.position.copy(V([0, 0, c.z - 0.08])); grupo.add(sinToque(m));
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) grupo.add(cilindro(V([x * (c.lado[0] / 2 - 0.6), y * (c.lado[1] / 2 - 0.6), 0]), V([x * (c.lado[0] / 2 - 0.6), y * (c.lado[1] / 2 - 0.6), c.z - 0.15]), 0.14 * k, brillante(P.metal), 8));
      }
      if (d.soporte) grupo.add(cilindro(V(d.soporte.de), V(d.soporte.a), 0.25 * k, brillante(P.madera, { shininess: 25 }), 12));
      for (const [x, z] of lista(d.soportes)) grupo.add(cilindro(V([x, 0, 0]), V([x, 0, z]), 0.25 * k, brillante(P.madera, { shininess: 25 }), 12));

      // El imán de barra: mitad norte oscura y mitad sur clara, metal con brillo; los nombres, en rótulos.
      if (d.iman) {
        const m = d.iman, s = m.norte || 1, c = m.centro;
        const media = (x, color) => { const b = new T.Mesh(new T.BoxGeometry(m.largo / 2 * k, m.ancho * k, m.ancho * k), brillante(color, { shininess: 80 })); b.position.copy(V([c[0] + x, c[1], c[2]])); grupo.add(b); b.userData.que = x * s > 0 ? 'norte' : 'sur'; return b; };
        vivos.iman = [media(s * m.largo / 4, P.norte), media(-s * m.largo / 4, P.sur)];
        h.etiqueta(V([c[0] + s * m.largo / 4, c[1], c[2] + m.ancho / 2 + 0.6]), 'norte');
        h.etiqueta(V([c[0] - s * m.largo / 4, c[1], c[2] + m.ancho / 2 + 0.6]), 'sur');
      }

      // La ampolla de vidrio entre las bobinas (el electrón viaja dentro).
      if (d.caso === 'carga') {
        const zc = (d.centro || [0, 0, 3.5])[2];
        const amp = new T.Mesh(new T.SphereGeometry(4.6 * k, h.SEG + 8, h.SEG), brillante(P.vidrio, { transparent: true, opacity: oscuro ? 0.13 : 0.16, shininess: 140, depthWrite: false, side: T.DoubleSide }));
        amp.position.copy(V([0, 0, zc])); amp.renderOrder = 3; grupo.add(sinToque(amp));
        const brillo = new T.Sprite(new T.SpriteMaterial({ map: texturaReflejo(T), transparent: true, depthWrite: false, opacity: oscuro ? 0.5 : 0.9 }));
        brillo.scale.set(5 * k, 5 * k, 1); brillo.position.copy(V([-1.6, -3.2, zc + 1.6])); brillo.renderOrder = 4; grupo.add(sinToque(brillo));
        for (const [x, y] of [[-1, -1], [1, 1]]) grupo.add(cilindro(V([x * 4.6, y * 0.0, 0]), V([x * 4.6, y * 0.0, 6.2]), 0.2 * k, brillante(P.madera, { shininess: 25 }), 10));
      }

      // Líneas de campo: tubos turquesa (B), con puntas de flecha que dicen hacia dónde va el campo.
      const lineasV = lista(d.lineas).map(l => l.puntos.map(V));
      if (lineasV.length) {
        const geo = tubosJuntos(T, lineasV, 0.055 * k * 1.5, h.ahorro ? 4 : 6);
        const mat = brillante(turquesa, { shininess: 60, emissive: new T.Color(turquesa), emissiveIntensity: oscuro ? 0.25 : 0.12 });
        const malla = new T.Mesh(geo, mat); grupo.add(sinToque(malla));
        vivos.lineas = { malla, geo };
        // Puntas: en cada línea, cada ~4 cm de camino (al menos una).
        const marcas = [];
        lineasV.forEach(l => {
          const m = medir(l, false), cuantas = Math.max(1, Math.min(3, Math.round(m.total / (4 * k))));
          for (let j = 0; j < cuantas; j++) { const f = (j + 0.5) / cuantas, q = enLargo(T, m, f * m.total); marcas.push({ f, pt: q.pt, dir: q.dir }); }
        });
        const cono = new T.ConeGeometry(0.17 * k * 1.5, 0.45 * k * 1.5, 10); cono.translate(0, 0.1 * k, 0);
        const puntas = new T.InstancedMesh(cono, mat, marcas.length); puntas.frustumCulled = false; grupo.add(sinToque(puntas));
        vivos.puntas = { im: puntas, marcas };
      }

      // Brújulas: base clara, aguja con el norte oscuro y el sur claro.
      const nb = lista(d.brujulas).length;
      if (nb) {
        // Caja oscura con la esfera blanca encima, para que la brújula se despegue del cartón y de la madera.
        const caja = new T.CylinderGeometry(0.66 * k, 0.7 * k, 0.2 * k, 22); caja.translate(0, -0.04 * k, 0);
        const cara = new T.CylinderGeometry(0.56 * k, 0.56 * k, 0.04 * k, 22); cara.translate(0, 0.08 * k, 0);
        const base = new T.InstancedMesh(caja, brillante(P.forro, { shininess: 70 }), nb), esfera = new T.InstancedMesh(cara, new T.MeshLambertMaterial({ color: new T.Color(P.base) }), nb);
        const conoN = new T.ConeGeometry(0.13 * k, 0.5 * k, 4); conoN.translate(0, 0.25 * k, 0);
        const conoS = new T.ConeGeometry(0.13 * k, 0.5 * k, 4); conoS.translate(0, 0.25 * k, 0);
        const agN = new T.InstancedMesh(conoN, brillante(P.norte, { shininess: 80 }), nb), agS = new T.InstancedMesh(conoS, brillante(P.sur, { shininess: 80 }), nb);
        for (const im of [base, esfera, agN, agS]) { im.frustumCulled = false; grupo.add(im); }
        vivos.brujulas = { base, esfera, agN, agS };
        if (d.norte) {
          // La marca del norte de la Tierra en el cartón: hacia allá miran las brújulas sin corriente.
          const a = V(d.norte), b = V([d.norte[0], d.norte[1] + 1.8, d.norte[2]]);
          const g = h.flecha(a, b, 0.05 * k * 1.5, tinta); grupo.add(sinToque(g));
          h.etiqueta(V([d.norte[0], d.norte[1] + 2.5, d.norte[2] + 0.1]), 'norte');
        }
      }

      // Flechas de las variables (v, F, B), con su rótulo del mismo color.
      vivos.flechas = lista(d.flechas).map(f => {
        const c = colorVar(f.color), r = 0.05 * k * 1.5 * (f.grosor || 1);
        const g = new T.Group(), mat = brillante(c, { shininess: 60 });
        const cuerpo = new T.Mesh(new T.CylinderGeometry(r, r, 1, 12), mat), cono = new T.Mesh(new T.ConeGeometry(r * 2.8, 1, 14), mat);
        g.add(cuerpo); g.add(cono); grupo.add(g);
        const el = f.rotulo ? h.etiqueta(V(f.a), f.rotulo, f.color && VAR[f.color] ? { color: f.color } : {}) : null;
        return { g, cuerpo, cono, el };
      });
      // Rótulos sueltos (el número de la lectura sobre su objeto).
      vivos.rotulos = lista(d.rotulos).map(r => h.etiqueta(V(r.en), r.texto, r.color && VAR[r.color] ? { color: r.color } : {}));

      // El electrón: una bolita con un halo suave, y la estela de su camino.
      if (d.electron) {
        const bola = new T.Mesh(new T.SphereGeometry(0.2 * k * 1.5, 16, 12), brillante(tinta, { shininess: 90 }));
        grupo.add(bola); bola.userData.que = 'electron';
        const halo = new T.Sprite(new T.SpriteMaterial({ map: texturaChispa(T), color: new T.Color(oscuro ? '#ffffff' : '#fff4d6'), transparent: true, opacity: 0.8, depthWrite: false }));
        halo.scale.set(0.9 * k, 0.9 * k, 1); grupo.add(sinToque(halo));
        vivos.electron = { bola, halo, el: h.etiqueta(V(d.electron.en), d.electron.rotulo) };
      }
      if (d.trayecto) {
        // El camino entero, tenue (se ve la forma de una vez), y la estela de lo ya recorrido, marcada.
        const tp = d.trayecto.puntos.map(V), geo = tubosJuntos(T, [tp], 0.07 * k * 1.5, 6), fantasma = tubosJuntos(T, [tp], 0.04 * k * 1.5, 5);
        grupo.add(sinToque(new T.Mesh(fantasma, new T.MeshBasicMaterial({ color: new T.Color(P.estela), transparent: true, opacity: 0.22, depthWrite: false }))));
        const m = new T.Mesh(geo, brillante(P.estela, { shininess: 60 }));
        grupo.add(sinToque(m)); vivos.estela = { geo };
      }
      if (d.radio) {
        const l = new T.Line(new T.BufferGeometry().setFromPoints([V(d.radio.de), V(d.radio.a)]), new T.LineDashedMaterial({ color: new T.Color(tinta), dashSize: 0.08, gapSize: 0.06 }));
        l.computeLineDistances(); grupo.add(l);
      }

      // La onda del destello (oculta hasta que el campo queda completo) y las chispas del reto logrado.
      if (!quieto) {
        const onda = new T.Mesh(new T.RingGeometry(0.9, 1, 48), new T.MeshBasicMaterial({ color: new T.Color(P.onda), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
        onda.visible = false; grupo.add(sinToque(onda)); vivos.onda = onda;
        const N = 18, pos = new T.Float32BufferAttribute(new Float32Array(N * 3), 3), dir = [];
        for (let i = 0; i < N; i++) { const a = 2 * Math.PI * i / N + 0.2 * Math.sin(i * 2.7); dir.push([Math.cos(a), Math.sin(a), 0.6 + 0.4 * ((i * 7) % 5) / 4]); }
        const g = new T.BufferGeometry(); g.setAttribute('position', pos);
        const ch = new T.Points(g, new T.PointsMaterial({ color: new T.Color(oscuro ? '#f3eefa' : '#6b4a8f'), size: 0.36, map: texturaChispa(T), transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true }));
        ch.visible = false; ch.frustumCulled = false; ch.userData.dir = dir; grupo.add(sinToque(ch)); vivos.chispas = ch;
      }

      SPEC.mover(T, grupo, d, e, h, true);
      return { aria: alt(d), tocables: vivos.iman || [] };
    },
    tocar: o => (o.userData.que === 'norte' ? 'Polo norte: de aquí salen las líneas de campo.' : o.userData.que === 'sur' ? 'Polo sur: aquí entran las líneas de campo.' : ''),

    // Cada cuadro de la animación: cuánto crecieron las líneas, dónde va la corriente, el giro de las brújulas, el
    // electrón y su estela, el largo de las flechas y el texto de los rótulos. La forma no cambia.
    mover(T, grupo, d, e, h, primera) {
      const vivos = grupo.userData.vivos;
      if (!vivos) return false;
      const V = p => new T.Vector3(...aEscena(d, p)), k = d.escala || 0.6, o = new T.Object3D(), vy = new T.Vector3(0, 1, 0);
      const crecer = d.crecer === undefined ? 1 : d.crecer;
      if (vivos.lineas) vivos.lineas.geo.setDrawRange(0, cuantos(vivos.lineas.geo, crecer));
      if (vivos.puntas) {
        vivos.puntas.marcas.forEach((m, i) => {
          o.position.copy(m.pt); o.quaternion.setFromUnitVectors(vy, m.dir); o.scale.setScalar(crecer >= m.f ? 1 : 0.0001); o.updateMatrix();
          vivos.puntas.im.setMatrixAt(i, o.matrix);
        });
        vivos.puntas.im.instanceMatrix.needsUpdate = true;
      }
      if (vivos.puntos) {
        let j = 0;
        const fase = d.corriente === null || d.corriente === undefined ? null : d.corriente;
        vivos.cables.forEach((c, i) => {
          const nn = vivos.puntos.n[i], paso = c.med.total / nn, corre = fase === null ? 0 : fase * 9 * k;
          for (let q = 0; q < nn; q++) {
            const s = ((q * paso + corre) % c.med.total + c.med.total) % c.med.total, r = enLargo(T, c.med, s);
            o.position.copy(r.pt); o.quaternion.identity(); o.scale.setScalar(fase === null ? 0.0001 : Math.min(c.bobina ? 2.2 : 3, c.bolita)); o.updateMatrix();
            vivos.puntos.im.setMatrixAt(j++, o.matrix);
          }
        });
        vivos.puntos.im.instanceMatrix.needsUpdate = true;
      }
      if (vivos.pantalla) vivos.pantalla.material.opacity = d.corriente === null || d.corriente === undefined ? 0.15 : 0.85;
      if (vivos.brujulas) {
        const { base, esfera, agN, agS } = vivos.brujulas;
        lista(d.brujulas).forEach((b, i) => {
          const p = V(b.en), u = new T.Vector3(...aTres([Math.cos(rad(b.ang)), Math.sin(rad(b.ang)), 0]));
          o.position.copy(p).add(new T.Vector3(0, 0.12 * k, 0)); o.quaternion.identity(); o.scale.setScalar(1); o.updateMatrix(); base.setMatrixAt(i, o.matrix); esfera.setMatrixAt(i, o.matrix);
          o.position.copy(p).add(new T.Vector3(0, 0.3 * k, 0)); o.quaternion.setFromUnitVectors(vy, u); o.updateMatrix(); agN.setMatrixAt(i, o.matrix);
          o.quaternion.setFromUnitVectors(vy, u.clone().negate()); o.updateMatrix(); agS.setMatrixAt(i, o.matrix);
        });
        for (const im of [base, esfera, agN, agS]) im.instanceMatrix.needsUpdate = true;
      }
      lista(d.flechas).forEach((f, i) => {
        const q = vivos.flechas[i]; if (!q) return;
        const de = V(f.de), a = V(f.a), v = a.clone().sub(de), largo = v.length();
        q.g.visible = largo > 1e-4;
        if (!q.g.visible) { if (q.el) q.el.style.visibility = 'hidden'; return; }
        const u = v.clone().normalize(), punta = Math.min(0.3, largo * 0.45);
        q.cuerpo.position.copy(de).addScaledVector(u, (largo - punta) / 2); q.cuerpo.quaternion.setFromUnitVectors(vy, u); q.cuerpo.scale.set(1, Math.max(1e-4, largo - punta), 1);
        q.cono.position.copy(de).addScaledVector(u, largo - punta / 2); q.cono.quaternion.setFromUnitVectors(vy, u); q.cono.scale.set(1, punta, 1);
        if (q.el) { q.el.style.visibility = ''; h.moverEtiqueta(q.el, f.rotuloEn ? V(f.rotuloEn) : a.clone().addScaledVector(u, 0.28), f.rotulo); }
      });
      lista(d.rotulos).forEach((r, i) => { if (vivos.rotulos[i]) h.moverEtiqueta(vivos.rotulos[i], V(r.en), r.texto); });
      // El rótulo de la corriente de cada cable sigue al control (la forma no cambia al mover la corriente).
      lista(d.cables).forEach((c, i) => { const el = vivos.etq && vivos.etq['cable' + i]; if (el && c.rotulo) h.moverEtiqueta(el, V(c.rotuloEn), c.rotulo); });
      if (vivos.electron && d.electron) {
        const p = V(d.electron.en);
        vivos.electron.bola.position.copy(p); vivos.electron.halo.position.copy(p);
        // Debajo de la bolita: F es horizontal y v nunca baja, así el nombre no pisa sus rótulos.
        h.moverEtiqueta(vivos.electron.el, p.clone().add(new T.Vector3(0, -0.62, 0)), d.electron.rotulo);
      }
      if (vivos.estela && d.trayecto) vivos.estela.geo.setDrawRange(0, cuantos(vivos.estela.geo, d.trayecto.hasta));
      // El campo quedó completo: una onda suave sale de la fuente del campo y las flechas de F laten.
      if (!primera && d.destello && !vivos.destello) destello(vivos, d);
      vivos.destello = !!d.destello; vivos.d = d;
      return true;
    },
  };

  // Dónde nace la onda del destello en cada situación (centro y eje, en cm).
  function ondaDe(d) {
    switch (d.caso) {
      case 'cable': return { en: [0, 0, (d.carton ? d.carton.z : 3) + 0.08], eje: 'z', r: 4.2 };
      case 'espira': return { en: (d.centro || [0, 0, 4]), eje: 'x', r: 4.5 };
      case 'solenoide': return { en: (d.centro || [0, 0, 3.6]), eje: 'x', r: 3.4 };
      case 'iman': return { en: (d.iman ? d.iman.centro : [0, 0, 2]), eje: 'z', r: 6 };
      case 'iguales': case 'opuestos': return { en: [0, 0, (d.carton ? d.carton.z : 3) + 0.08], eje: 'z', r: 4.6 };
      default: return null;
    }
  }
  function destello(vivos, d) {
    const A = Kit.ambiente3d, o = ondaDe(d);
    if (vivos.quieto || !A || !vivos.onda || !o) return;
    const T = vivos.T, k = d.escala || 0.6, onda = vivos.onda;
    onda.position.set(...aEscena(d, o.en));
    onda.rotation.set(0, 0, 0);
    if (o.eje === 'z') onda.rotation.x = -Math.PI / 2; else onda.rotation.y = Math.PI / 2;
    onda.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      if (vivos.soltado) return;
      onda.scale.setScalar(o.r * k * (0.25 + 0.75 * x.k)); onda.material.opacity = 0.55 * (1 - x.k); vivos.h.pedir();
    }, () => { onda.visible = false; vivos.h.pedir(); });
    void T;
  }
  // Reto logrado: chispas que suben del centro de la escena y se apagan en un «paso» (900 ms).
  function chispas(vivos) {
    const A = Kit.ambiente3d, p = vivos && vivos.chispas;
    if (!p || vivos.quieto || !A || vivos.soltado) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir;
    p.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, dz, rap], i) => pos.setXYZ(i, dx * (0.6 + 2.6 * rap * x.k), 0.4 + 1.6 * rap * x.k - 0.8 * x.k * x.k, dz * (0.6 + 2.6 * rap * x.k)));
      pos.needsUpdate = true; p.material.opacity = x.k < 0.2 ? x.k / 0.2 : 1 - (x.k - 0.2) / 0.8; vivos.h.pedir();
    }, () => { p.visible = false; vivos.h.pedir(); });
  }

  // Cada montaje mira su zona de retos: al aparecer uno logrado («.te-invita.logrado», app/teoria.js), chispas.
  function montar(el, op) {
    const est = {};
    const spec = Object.create(SPEC); spec.est = est;
    const vivosDe = () => est.grupo && est.grupo.userData.vivos;
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => { for (const m of ms) for (const x of m.addedNodes) if (x.nodeType === 1 && x.matches('.te-invita.logrado')) { chispas(vivosDe()); return; } });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { if (obs) obs.disconnect(); const v = vivosDe(); if (v) v.soltado = true; return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'fis-campo-3d', dibujar, alt, montar, plano, girar, aTres, tramo, forma };
});
