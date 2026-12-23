/*
 * Pieza «fis-induccion-3d» (Mesa 6, 17 dic 2026; docs/3d.md): el taller donde nace la corriente, en 3D. Es la figura de
 * la mesa «Donde nace la corriente» de fisica.induccion-electromagnetica. Dibuja lo que le pasa nucleo/induccion3d.js
 * (regla 1): el imán que entra y sale de la bobina con su galvanómetro, la maqueta de una central (chorro de agua,
 * turbina, espira entre los polos de un imán de herradura, osciloscopio y foco), la varilla sobre rieles, la espira que
 * cruza una región con campo y el transformador con la red o con una batería. La pieza no calcula física; girar no
 * cambia la figura.
 *
 * El lugar: un banco de madera de un taller de electricidad con un tablero perforado detrás, del que cuelgan alambre y
 * herramientas; en la central, una ventana a los Andes. Objetos dibujados por la sesión como prueba (Gerson decide si
 * los cambia). Colores (los de la unidad): B turquesa (c-i, las líneas de campo), Φ violeta (c-f, lo que el campo cruza:
 * el disco de la bobina, el área del circuito, las flechas del flujo en el núcleo), ε naranja (c-o, la fem y la traza del
 * osciloscopio); v, en tinta, como en la teoría (23 dic: antes Φ verde, ε carmín y v naranja). La corriente va en tinta clara: puntos que avanzan por el alambre en su sentido. Lo
 * demás en tonos neutros (madera, cartón, cobre esmaltado oscuro, acero, vidrio), sin acercarse a esos colores.
 *
 * Vida (sin exagerar ninguna medida): el foco se enciende y calienta lo que lo rodea solo mientras el flujo cambia; la
 * aguja del galvanómetro va a un lado y al otro; las cargas avanzan tanto como la carga que pasó y se detienen cuando el
 * flujo deja de cambiar. Con movimiento reducido o en modo ahorro, sin la luz del foco sobre la escena.
 *
 * datos (los arma nucleo/induccion3d.js; coordenadas en cm, z hacia arriba, el banco en z = 0):
 *   caso, fondo ('taller' | 'ventana'), escala, centro, vista, distancia, alt
 *   grupos { nombre: { en, eje?, ang? } }    marcos que se mueven (imán, espira, rueda, varilla, móvil, cuchilla); lo que
 *                                            lleva `grupo` se da en el marco de su grupo
 *   lineas { puntos: [[x,y,z]…][], grupo? } líneas de campo B, en el sentido de B
 *   iman, herradura, bobinas [{ puntos, r, nucleo? }], cables [[p…]], cables2, soportes, galva { en, ang (°) },
 *   espira { grupo, lado, vueltas, plana? }, eje, anillos, escobillas, rueda, tubo, chorro, rieles, durmientes, varilla,
 *   region, nucleo, marcas [{ en, dir, k }], fuente { tipo: 'enchufe' | 'bateria', en }, interruptor,
 *   foco { en, grupo?, brillo 0 a 1, chico? }, osci { en, ancho, alto, puntos [[u, y]], hasta },
 *   flujo [{ tipo: 'disco' | 'rect', centro?, normal?, r?, esquinas?, grupo?, k }]
 *   cargas [[x,y,z]], flechas [{ de, a, color, rotulo, oculta }], rotulos [{ en, texto, color, oculta }], polos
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: -24, inclinacion: 20 };
  const aTres = p => [p[0], p[2], -p[1]];                       // física (z arriba) → three.js (y arriba)
  const aEscena = (d, p) => { const c = d.centro || [0, 0, 0], k = d.escala || 0.2; return aTres([(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] - c[2]) * k]); };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Un punto dado en el marco de un grupo, en coordenadas del banco (solo giros alrededor de un eje de la escena).
  function aMundo(d, grupo, p) {
    const g = grupo && d.grupos && d.grupos[grupo];
    if (!g) return p;
    const a = g.ang || 0, e = g.eje || [0, 1, 0], c = Math.cos(a), s = Math.sin(a);
    // Rodrigues: v cos a + (e × v) sen a + e (e·v)(1 − cos a)
    const x = e[1] * p[2] - e[2] * p[1], y = e[2] * p[0] - e[0] * p[2], z = e[0] * p[1] - e[1] * p[0], k = (e[0] * p[0] + e[1] * p[1] + e[2] * p[2]) * (1 - c);
    return [g.en[0] + p[0] * c + x * s + e[0] * k, g.en[1] + p[1] * c + y * s + e[1] * k, g.en[2] + p[2] * c + z * s + e[2] * k];
  }
  function alt(d) { return d.alt || 'Un taller donde nace la corriente: se gira con el dedo.'; }

  // ---------- Respaldo plano: lo principal proyectado desde la vista de partida ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 52;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E, q[2]]; };
    const g2 = (grupo, p) => p2(aMundo(d, grupo, p));
    const caja = (grupo, c, t) => {                              // contorno de una caja: las 4 esquinas de arriba y abajo
      const out = [];
      for (const dz of [0, 1]) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.push(g2(grupo, [c[0] + sx * t[0] / 2, c[1] + sy * t[1] / 2, c[2] + dz * t[2]]));
      return out;
    };
    const L = d.lineas || {};
    const out = {
      W, H,
      lineas: lista(L.puntos).map(l => l.map(p => g2(L.grupo, p))),
      bobinas: lista(d.bobinas).map(b => b.puntos.map(p2)),
      cables: lista(d.cables).concat(lista(d.cables2)).map(c => c.map(p2)),
      flujo: lista(d.flujo).map(fl => (fl.tipo === 'disco'
        ? Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * Math.PI; return p2([fl.centro[0], fl.centro[1] + fl.r * Math.cos(a), fl.centro[2] + fl.r * Math.sin(a)]); })
        : fl.esquinas.map(p => g2(fl.grupo, p)))),
      cajas: [],
      foco: d.foco ? { en: g2(d.foco.grupo, d.foco.en.map((x, i) => x + (i === 2 ? 2.6 : 0))), brillo: d.foco.brillo } : null,
      cargas: lista(d.cargas).map(p2),
      flechas: lista(d.flechas).filter(x => !x.oculta).map(x => ({ de: p2(x.de), a: p2(x.a), color: x.color, rotulo: x.rotulo })),
      rotulos: lista(d.rotulos).filter(x => !x.oculta && x.texto).map(x => ({ en: p2(x.en), texto: x.texto, color: x.color })),
    };
    if (d.iman) out.cajas.push(caja(d.iman.grupo, [0, 0, -d.iman.ancho / 2], [d.iman.largo, d.iman.ancho, d.iman.ancho]));
    if (d.varilla) out.cables.push([g2('varilla', [0, -d.varilla.largo / 2, 0]), g2('varilla', [0, d.varilla.largo / 2, 0])]);
    if (d.espira) { const s = d.espira.lado / 2; out.cables.push((d.espira.plana ? [[0, -s, 0], [2 * s, -s, 0], [2 * s, s, 0], [0, s, 0], [0, -s, 0]] : [[0, -s, -s], [0, s, -s], [0, s, s], [0, -s, s], [0, -s, -s]]).map(p => g2(d.espira.grupo, p))); }
    if (d.rieles) for (const r of d.rieles) out.cables.push([p2(r.de), p2(r.a)]);
    if (d.nucleo) { const n = d.nucleo; out.cables.push([[n.x0, 0, n.z0], [n.x1, 0, n.z0], [n.x1, 0, n.z1], [n.x0, 0, n.z1], [n.x0, 0, n.z0]].map(p2)); }
    if (d.galva) out.cajas.push(caja(null, [d.galva.en[0], d.galva.en[1], 0], [5, 2.4, 5]));
    return out;
  }
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pl = pts => pts.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  const texto = (p, t, c, dx = 6, dy = -6) => `<text x="${n(p[0] + dx)}" y="${n(p[1] + dy)}" fill="${col(c)}" font-size="13" font-weight="700" paint-order="stroke" stroke="var(--card, #fff)" stroke-width="3">${esc(t)}</text>`;
  function dibujar(d) {
    const P = plano(d), s = [];
    for (const f of P.flujo) s.push(`<polygon points="${pl(f)}" fill="${col('c-f')}" fill-opacity="0.28"/>`);
    for (const l of P.lineas) s.push(`<polyline points="${pl(l)}" fill="none" stroke="${col('c-i')}" stroke-opacity="0.55" stroke-width="1.2"/>`);
    for (const c of P.cajas) s.push(`<polygon points="${pl(c.slice(4))}" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-opacity="0.6"/>`);
    for (const b of P.bobinas) s.push(`<polyline points="${pl(b)}" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.6"/>`);
    for (const c of P.cables) s.push(`<polyline points="${pl(c)}" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="2"/>`);
    if (P.foco) s.push(`<circle cx="${n(P.foco.en[0])}" cy="${n(P.foco.en[1])}" r="${n(6 + 10 * P.foco.brillo)}" fill="#f6d77c" fill-opacity="${n(0.15 + 0.6 * P.foco.brillo)}"/><circle cx="${n(P.foco.en[0])}" cy="${n(P.foco.en[1])}" r="6" fill="none" stroke="currentColor"/>`);
    for (const c of P.cargas) s.push(`<circle cx="${n(c[0])}" cy="${n(c[1])}" r="2.2" fill="currentColor" fill-opacity="0.75"/>`);
    for (const f of P.flechas) {
      s.push(`<line x1="${n(f.de[0])}" y1="${n(f.de[1])}" x2="${n(f.a[0])}" y2="${n(f.a[1])}" stroke="${col(f.color)}" stroke-width="3" stroke-linecap="round"/>`);
      if (f.rotulo) s.push(texto(f.a, f.rotulo, f.color));
    }
    for (const r of P.rotulos) s.push(texto(r.en, r.texto, r.color, 0, 0));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${P.W} ${P.H}" width="${P.W}" height="${P.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // ---------- Paletas del lugar (tonos neutros; ninguno cerca de los colores de variable) ----------
  const LUGAR = {
    claro: { madera: '#8a7262', veta: '#6b5547', vetaLuz: '#a08878', tablero: '#d8c6a8', hueco: '#8f7b63', herr: '#6d6470', herrLuz: '#a9a2ad',
      cobre: '#6e4f45', carton: '#e3d3b6', acero: '#c9c4d1', acero2: '#8f8a99', forro: '#3f3846', plastico: '#efe9e0', cara: '#fbf8f1',
      aguja: '#2d2340', norte: '#3a3044', sur: '#c9c2d3', hierro: '#5d5866', lamina: '#4c4755', vidrio: '#f4efe6', rosca: '#b7b1bd',
      filamentoFrio: '#5a5160', luz: '#ffe6a6', agua: '#f3f6f7', carga: '#fffaf0', osci: '#3a3542', pantalla: '#1c2124', rejilla: '#4d5a5c',
      bateria: '#2f2a35', polo: '#d2ccd8', region: '#4a4352', placa: '#f2eee8', cielo: '#efe6ea', cielo2: '#f8f1e6', monte: '#a99cab', monte2: '#857a8b', nieve: '#fbf9f6', marco: '#7d6a5c' },
    oscuro: { madera: '#6d4d3b', veta: '#56392b', vetaLuz: '#82604c', tablero: '#5e5244', hueco: '#3a3129', herr: '#9b93a2', herrLuz: '#c4bdcb',
      cobre: '#8a6a5e', carton: '#6a5d4c', acero: '#a9a3b4', acero2: '#6f6a79', forro: '#26212c', plastico: '#4a4354', cara: '#e9e4da',
      aguja: '#1d1726', norte: '#1f1828', sur: '#d4cedb', hierro: '#6e6878', lamina: '#58525f', vidrio: '#d9d3c6', rosca: '#8f8a99',
      filamentoFrio: '#3d3644', luz: '#ffe2a0', agua: '#dfe6e8', carga: '#fff6e0', osci: '#2a2531', pantalla: '#121618', rejilla: '#36423f',
      bateria: '#1c1822', polo: '#b9b2c4', region: '#2e2836', placa: '#cfc8bd', cielo: '#4b4152', cielo2: '#5d4f56', monte: '#3a3241', monte2: '#2c2532', nieve: '#d8d2dc', marco: '#4e3f36' },
  };
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzo = (w, hh, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; pinta(c.getContext('2d'), w, hh); return c; };
  const textura = (T, cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  // Borde que se funde con el fondo (sin esquinas a la vista).
  function fundir(g, N, M, arriba) {
    g.globalCompositeOperation = 'destination-in';
    const a = g.createLinearGradient(0, 0, N, 0);
    a.addColorStop(0, 'rgba(0,0,0,0)'); a.addColorStop(0.16, 'rgba(0,0,0,1)'); a.addColorStop(0.84, 'rgba(0,0,0,1)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, N, M);
    const b = g.createLinearGradient(0, 0, 0, M);
    b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(arriba, 'rgba(0,0,0,1)'); b.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = b; g.fillRect(0, 0, N, M);
    g.globalCompositeOperation = 'source-over';
  }
  function texturaBanco(T, P) {
    const N = 512;
    return textura(T, lienzo(N, N, g => {
      g.fillStyle = P.madera; g.fillRect(0, 0, N, N);
      for (let k = 0; k < 80; k++) {
        g.strokeStyle = k % 4 ? P.veta : P.vetaLuz; g.globalAlpha = k % 4 ? 0.4 : 0.3; g.lineWidth = k % 5 ? 1.1 : 2.2; g.beginPath();
        const y0 = k * N / 80;
        for (let x = 0; x <= N; x += 8) { const y = y0 + 2.6 * Math.sin(x / 47 + k * 1.3) + 1.2 * Math.sin(x / 13 + k * 0.7); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 0.25; g.strokeStyle = P.veta; g.lineWidth = 2;               // juntas de los listones del banco
      for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, k * N / 5); g.lineTo(N, k * N / 5); g.stroke(); }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-in';
      const a = g.createRadialGradient(N / 2, N / 2, N * 0.2, N / 2, N / 2, N / 2);
      a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.65, 'rgba(0,0,0,0.9)'); a.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = a; g.fillRect(0, 0, N, N);
    }));
  }
  // Tablero perforado del taller, con un rollo de alambre, un alicate y un destornillador colgados.
  function texturaTablero(T, P) {
    const N = 512, M = 320;
    return textura(T, lienzo(N, M, g => {
      g.fillStyle = P.tablero; g.fillRect(0, 0, N, M);
      g.fillStyle = P.hueco;
      for (let x = 8; x < N; x += 14) for (let y = 8; y < M; y += 14) { g.beginPath(); g.arc(x, y, 1.6, 0, 2 * Math.PI); g.fill(); }
      g.lineCap = 'round';
      // rollo de alambre (cobre esmaltado)
      g.strokeStyle = P.cobre; g.lineWidth = 3.2;
      for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(112, 150, 38 - k * 1.2, 46 - k * 1.1, 0.1, 0, 2 * Math.PI); g.stroke(); }
      g.strokeStyle = P.herr; g.lineWidth = 3; g.beginPath(); g.moveTo(112, 100); g.lineTo(112, 78); g.stroke();
      // alicate
      g.strokeStyle = P.herr; g.lineWidth = 7;
      g.beginPath(); g.moveTo(232, 92); g.quadraticCurveTo(226, 150, 212, 222); g.stroke();
      g.beginPath(); g.moveTo(244, 92); g.quadraticCurveTo(250, 150, 264, 222); g.stroke();
      g.strokeStyle = P.herrLuz; g.lineWidth = 9; g.beginPath(); g.moveTo(232, 70); g.lineTo(238, 100); g.lineTo(244, 70); g.stroke();
      // destornillador
      g.fillStyle = P.herr; g.fillRect(352, 84, 16, 62); g.fillStyle = P.herrLuz; g.fillRect(357, 146, 6, 92);
      // regla colgada
      g.fillStyle = P.herrLuz; g.globalAlpha = 0.85; g.fillRect(420, 70, 22, 190); g.globalAlpha = 1;
      g.strokeStyle = P.herr; g.lineWidth = 1.2;
      for (let y = 78; y < 256; y += 9) { g.beginPath(); g.moveTo(420, y); g.lineTo(y % 45 < 9 ? 434 : 428, y); g.stroke(); }
      fundir(g, N, M, 0.22);
    }));
  }
  // La ventana de la central: los Andes con nieve, detrás de la maqueta.
  function texturaVentana(T, P) {
    const N = 512, M = 320;
    return textura(T, lienzo(N, M, g => {
      g.fillStyle = P.tablero; g.fillRect(0, 0, N, M);
      const x0 = 70, y0 = 40, w = N - 140, h = M - 90;
      const cielo = g.createLinearGradient(0, y0, 0, y0 + h); cielo.addColorStop(0, P.cielo); cielo.addColorStop(1, P.cielo2);
      g.fillStyle = cielo; g.fillRect(x0, y0, w, h);
      const sierra = (base, alto, col, semilla) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(x0, y0 + h);
        for (let x = 0; x <= w; x += 6) { const y = base - alto * (0.55 + 0.45 * Math.sin(x / 37 + semilla) * Math.sin(x / 83 + semilla * 2)) - (x % 24 === 0 ? 4 : 0); g.lineTo(x0 + x, y0 + y); }
        g.lineTo(x0 + w, y0 + h); g.closePath(); g.fill();
      };
      sierra(h * 0.62, h * 0.45, P.monte, 1.2);
      // nieve en las cumbres más altas
      g.save(); g.beginPath(); g.rect(x0, y0, w, h * 0.3); g.clip(); sierra(h * 0.62, h * 0.45, P.nieve, 1.2); g.restore();
      sierra(h * 0.9, h * 0.3, P.monte2, 3.1);
      g.strokeStyle = P.marco; g.lineWidth = 12; g.strokeRect(x0, y0, w, h);
      g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
      fundir(g, N, M, 0.1);
    }));
  }
  // Esfera del galvanómetro: un arco con marcas y el cero al medio (sin números: el valor va en el rótulo).
  function texturaEsfera(T, P) {
    const N = 256;
    return textura(T, lienzo(N, N, g => {
      g.fillStyle = P.cara; g.fillRect(0, 0, N, N);
      g.strokeStyle = '#2d2340'; g.lineWidth = 3;
      const cx = N / 2, cy = N * 0.86, r = N * 0.62;
      g.beginPath(); g.arc(cx, cy, r, rad(-150), rad(-30)); g.stroke();
      for (let k = -6; k <= 6; k++) {
        const a = rad(-90 + k * 10), l = k === 0 ? 34 : k % 3 === 0 ? 24 : 14;
        g.lineWidth = k === 0 ? 4 : 2;
        g.beginPath(); g.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); g.lineTo(cx + (r - l) * Math.cos(a), cy + (r - l) * Math.sin(a)); g.stroke();
      }
    }));
  }
  function texturaBrillo(T) {
    const cv = lienzo(64, 64, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,250,230,1)'); gr.addColorStop(0.2, 'rgba(255,226,140,0.85)'); gr.addColorStop(0.55, 'rgba(255,205,110,0.3)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    return new T.CanvasTexture(cv);
  }
  function texturaLaminas(T, P) {
    const cv = lienzo(64, 64, g => {
      g.fillStyle = P.hierro; g.fillRect(0, 0, 64, 64);
      g.strokeStyle = P.lamina; g.lineWidth = 1.4;
      for (let y = 2; y < 64; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
    });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000;   // RepeatWrapping
    t.repeat.set(0.3, 0.3);
    return t;
  }

  // Tubos finos de varias líneas en una sola malla, con una punta cónica a mitad de camino (el sentido de B).
  function tubos(lineas, r, lados, conPunta) {
    const pos = [], nor = [], idx = [];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const P of lineas) {
      if (P.length < 2) continue;
      const base = pos.length / 3;
      let nn = null;
      P.forEach((p, i) => {
        const t = nrm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]));
        if (!nn) nn = nrm(cruz(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
        else { const k = pto(nn, t); nn = nrm([nn[0] - k * t[0], nn[1] - k * t[1], nn[2] - k * t[2]]); }
        const b = cruz(t, nn);
        for (let j = 0; j < lados; j++) {
          const a = 2 * Math.PI * j / lados, c = Math.cos(a), s = Math.sin(a), w = [nn[0] * c + b[0] * s, nn[1] * c + b[1] * s, nn[2] * c + b[2] * s];
          pos.push(p[0] + r * w[0], p[1] + r * w[1], p[2] + r * w[2]); nor.push(...w);
        }
      });
      for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < lados; j++) {
        const a = base + i * lados + j, b2 = base + i * lados + (j + 1) % lados, c = a + lados, e = b2 + lados;
        idx.push(a, c, b2, b2, c, e);
      }
      if (!conPunta) continue;
      let total = 0; const acum = [0];
      for (let i = 1; i < P.length; i++) { total += Math.hypot(...sub(P[i], P[i - 1])); acum.push(total); }
      const meta = total * 0.55; let i = 1; while (i < P.length - 1 && acum[i] < meta) i++;
      const t = nrm(sub(P[i], P[i - 1])), largo = r * 6, ancho = r * 2.8;
      const c0 = P[i - 1].map((x, q) => x + (P[i][q] - x) * ((meta - acum[i - 1]) / Math.max(1e-9, acum[i] - acum[i - 1])) - t[q] * largo / 2);
      const u = nrm(cruz(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = cruz(t, u);
      const cb = pos.length / 3, ladosP = 6;
      pos.push(c0[0] + t[0] * largo, c0[1] + t[1] * largo, c0[2] + t[2] * largo); nor.push(...t);
      for (let j = 0; j < ladosP; j++) {
        const a = 2 * Math.PI * j / ladosP, w = [u[0] * Math.cos(a) + v[0] * Math.sin(a), u[1] * Math.cos(a) + v[1] * Math.sin(a), u[2] * Math.cos(a) + v[2] * Math.sin(a)];
        pos.push(c0[0] + ancho * w[0], c0[1] + ancho * w[1], c0[2] + ancho * w[2]); nor.push(...nrm([w[0] + t[0] * 0.4, w[1] + t[1] * 0.4, w[2] + t[2] * 0.4]));
      }
      for (let j = 0; j < ladosP; j++) idx.push(cb, cb + 1 + j, cb + 1 + (j + 1) % ladosP);
    }
    return { pos, nor, idx };
  }

  // Qué objetos arma la escena: si no cambia de un cuadro al siguiente, mover basta.
  function forma(d) {
    return JSON.stringify([d.caso || '', d.fondo || '', d.escala, d.centro, d.vista || null,
      lista(d.bobinas).map(b => b.puntos.length), d.espira ? [d.espira.vueltas, d.espira.lado] : null,
      d.osci ? d.osci.puntos.length + ':' + d.osci.puntos.map(p => Math.round(p[1] * 1000)).join(',') : null,
      lista(d.flechas).map(f => f.color), lista(d.rotulos).map(r => r.color), lista(d.flujo).map(f => f.tipo),
      lista(d.marcas).length, d.lineas ? lista(d.lineas.puntos).length : 0, Object.keys(d.grupos || {})]);
  }
  // Cuántas mallas arma la escena viva (presupuesto de docs/3d.md: 60 como máximo) y cuántos triángulos, más o menos.
  function mallas(d) {
    let m = 3;                                                     // banco, pared y la malla de las líneas
    if (d.iman) m += 3;
    if (d.herradura) m += 3;
    m += lista(d.bobinas).reduce((s, b) => s + 1 + (b.nucleo ? 1 : 0), 0);
    m += lista(d.cables).length + lista(d.cables2).length + lista(d.soportes).length;
    if (d.galva) m += 6;
    if (d.espira) m += 1;
    m += lista(d.flujo).filter(f => f.tipo === 'disco').length;
    if (d.eje) m += 1;
    m += lista(d.anillos).length + lista(d.escobillas).length;
    if (d.rueda) m += 3;
    if (d.tubo) m += 2;
    if (d.chorro) m += 2;
    m += lista(d.rieles).length + (lista(d.durmientes).length ? 1 : 0);
    if (d.varilla) m += 2;
    if (d.region) m += 1;
    if (d.nucleo) m += 2;
    if (d.marcas) m += 1;
    if (d.fuente) m += 4;
    if (d.interruptor) m += 4;
    if (d.foco) m += 5;
    if (d.osci) m += 5;
    m += lista(d.flujo).length + (lista(d.cargas).length ? 1 : 0) + lista(d.flechas).length * 2;
    return m;
  }
  const LADOS = 5;
  function triangulos(d) {
    let t = d.lineas ? lista(d.lineas.puntos).reduce((s, l) => s + (l.length - 1) * 2 * LADOS + 6, 0) : 0;
    t += lista(d.bobinas).reduce((s, b) => s + b.puntos.length * 2 * 6, 0);
    t += lista(d.cables).concat(lista(d.cables2)).reduce((s, c) => s + Math.max(16, c.length * 2) * 2 * 6, 0);
    if (d.espira) t += 40 * 2 * 6;
    if (d.osci) t += d.osci.puntos.length * 2;
    t += Math.min(96, lista(d.cargas).length) * 7 * 5 * 2;
    t += (d.foco ? 1300 : 0) + (d.rueda ? 12 * 192 + 200 : 0) + (d.nucleo ? 400 : 0);   // ampolla, cucharas y núcleo extruido          // cargas (esferas de 7 × 5)
    return t;
  }

  // ---------- En vivo ----------
  const tocarObjeto = o => (o && o.userData && o.userData.dice) || '';
  const SPEC = {
    // El banco del taller trae su propio tablero: la atmósfera común pone la luz, el brillo y el movimiento del marco.
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso || '', d.vista || null]),
    distancia: d => d.distancia || 8.8, distMin: 4, distMax: 16,
    tocar: tocarObjeto,
    forma: d => forma(d),
    construir(T, grupo, d, e, h) {
      const oscuro = h.oscuro(), P = oscuro ? LUGAR.oscuro : LUGAR.claro, k = d.escala || 0.2;
      const tinta = h.varCss('--ink', '#2d2340');
      const colorVar = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const quieto = !!h.ahorro || sinMovimiento();
      const V = p => new T.Vector3(...aEscena(d, p));
      const L = p => new T.Vector3(...aTres(p.map(x => x * k)));                  // vector en el marco de un grupo (sin el centro)
      const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
      const brillante = (c, o) => h.material(c, Object.assign({ shininess: 70 }, o || {}));
      const vy = new T.Vector3(0, 1, 0);
      const cilindro = (de, a, r, mat, seg) => {
        const v = a.clone().sub(de), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), seg || h.SEG), mat);
        m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(vy, v.clone().normalize()); return m;
      };
      const tubo = (pts, r, mat, cerrado, segs) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, !!cerrado, 'centripetal'), segs || Math.max(16, pts.length * 2), r, 6, !!cerrado), mat);
      const cajaM = (c, t, mat) => { const m = new T.Mesh(new T.BoxGeometry(t[0] * k, t[2] * k, t[1] * k), mat); m.position.copy(c); return m; };
      const vivos = { grupos: {}, rot: [], fle: [] };
      grupo.userData.vivos = vivos;
      const tocables = [];
      const dice = (m, txt) => { m.userData.dice = txt; tocables.push(m); return m; };
      // Marcos que se mueven: cada uno es un Group en su punto, y lo de adentro se da en su propio marco.
      for (const [nom, g] of Object.entries(d.grupos || {})) { const G = new T.Group(); G.userData.eje = L(g.eje || [0, 1, 0]).normalize(); grupo.add(G); vivos.grupos[nom] = G; }
      const en = (nom, m) => { (nom && vivos.grupos[nom] ? vivos.grupos[nom] : grupo).add(m); return m; };
      const Pg = (nom, p) => (nom && vivos.grupos[nom] ? L(p) : V(p));

      // El banco del taller (z = 0) y la pared de atrás.
      const banco = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: texturaBanco(T, P), transparent: true, depthWrite: false })));
      banco.rotation.x = -Math.PI / 2; banco.scale.set(80 * k, 56 * k, 1); banco.position.copy(V([d.centro[0], d.centro[1], 0])); banco.renderOrder = -2;
      grupo.add(banco);
      const pared = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: d.fondo === 'ventana' ? texturaVentana(T, P) : texturaTablero(T, P), transparent: true, depthWrite: false })));
      pared.scale.set(84 * k, 52 * k, 1); pared.position.copy(V([d.centro[0], d.pared === undefined ? d.centro[1] + 16 : d.pared, 26])); pared.renderOrder = -3;
      grupo.add(pared);

      // Líneas de campo B (turquesa): una sola malla de tubos finos.
      if (d.lineas && lista(d.lineas.puntos).length) {
        const gr = d.lineas.grupo, conv = gr ? (p => aTres(p.map(x => x * k))) : (p => aEscena(d, p));
        const g = tubos(d.lineas.puntos.map(l => l.map(conv)), 0.016, h.ahorro ? 3 : LADOS, true);
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(g.pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.nor, 3)); geo.setIndex(g.idx);
        const m = new T.Mesh(geo, h.material(colorVar('c-i'), { transparent: true, opacity: 0.62, depthWrite: false }));
        m.raycast = () => {}; en(gr, m);
      }

      // Imán de barra: la mitad norte oscura y la sur clara (como en la unidad de magnetismo).
      if (d.iman) {
        const im = d.iman, mitad = im.largo / 2;
        const nN = cajaM(L([-mitad / 2, 0, 0]), [mitad, im.ancho, im.ancho], brillante(P.norte, { shininess: 50 }));
        const nS = cajaM(L([mitad / 2, 0, 0]), [mitad, im.ancho, im.ancho], brillante(P.sur, { shininess: 50 }));
        en(im.grupo, dice(nN, 'El polo norte del imán: de ahí salen las líneas de B.')); en(im.grupo, dice(nS, 'El polo sur del imán.'));
        vivos.rot.push({ el: h.etiqueta(L([-mitad + 0.8, 0, im.ancho / 2 + 0.9]), 'N'), grupo: im.grupo, en: [-mitad + 0.8, 0, im.ancho / 2 + 0.9] });
      }
      // Imán de herradura de la central: dos polos y el puente de abajo.
      if (d.herradura) {
        const H = d.herradura, alto = H.z1 - H.z0;
        grupo.add(dice(cajaM(V([-H.x, 0, H.z0]).add(new T.Vector3(0, alto * k / 2, 0)), [H.ancho, H.fondo, alto], brillante(P.norte, { shininess: 50 })), 'Polo norte del imán de herradura.'));
        grupo.add(dice(cajaM(V([H.x, 0, H.z0]).add(new T.Vector3(0, alto * k / 2, 0)), [H.ancho, H.fondo, alto], brillante(P.sur, { shininess: 50 })), 'Polo sur del imán de herradura.'));
        grupo.add(cajaM(V([0, 0, H.z0]).add(new T.Vector3(0, 0.9 * k, 0)), [2 * H.x + H.ancho, H.fondo, 1.8], brillante(P.hierro, { shininess: 40 })));
        for (const p of lista(d.polos)) h.etiqueta(V(p.en), p.texto);
      }
      // Bobinas de alambre de cobre esmaltado (oscuro, para no confundirse con v), con su carrete de cartón.
      const cobre = brillante(P.cobre, { shininess: 90 });
      for (const b of lista(d.bobinas)) {
        grupo.add(dice(tubo(b.puntos.map(V), (b.r || 0.3) * k, cobre, false, b.puntos.length), 'Bobina: alambre de cobre esmaltado enrollado.'));
        if (b.nucleo) {
          const nb = b.nucleo, m = new T.Mesh(new T.CylinderGeometry(nb.r * k, nb.r * k, (nb.a - nb.de) * k, h.SEG, 1, true), h.material(P.carton, { side: T.DoubleSide, transparent: true, opacity: 0.4, depthWrite: false }));
          m.position.copy(V([(nb.de + nb.a) / 2, 0, nb.z])); m.rotation.z = Math.PI / 2; grupo.add(sinToque(m));
        }
      }
      for (const s of lista(d.soportes)) grupo.add(cajaM(V(s.en).add(new T.Vector3(0, s.tam[2] * k / 2, 0)), s.tam, h.material(P.madera)));
      // Cables con forro oscuro.
      const forro = brillante(P.forro, { shininess: 30 });
      for (const c of lista(d.cables).concat(lista(d.cables2))) grupo.add(sinToque(tubo(c.map(V), 0.16 * k, forro)));

      // Galvanómetro: caja, esfera con marcas, aguja que gira sobre su eje y dos bornes.
      if (d.galva) {
        const G = d.galva.en, cuerpo = cajaM(V([G[0], G[1], 0]).add(new T.Vector3(0, 2.6 * k, 0)), [5.6, 2.6, 5.2], brillante(P.plastico, { shininess: 40 }));
        grupo.add(dice(cuerpo, 'Galvanómetro: su aguja se mueve cuando pasa corriente.'));
        const cara = new T.Mesh(new T.PlaneGeometry(4.6 * k, 4.2 * k), new T.MeshBasicMaterial({ map: texturaEsfera(T, P) }));
        cara.position.copy(V([G[0], G[1] - 1.32, 2.7])); grupo.add(sinToque(cara));
        const piv = new T.Group(); piv.position.copy(V([G[0], G[1] - 1.36, 1.05])); grupo.add(piv);
        const ag = new T.Mesh(new T.BoxGeometry(0.16 * k, 3.2 * k, 0.05 * k), h.material(P.aguja)); ag.position.set(0, 1.6 * k, 0); piv.add(sinToque(ag));
        const cubo = new T.Mesh(new T.CylinderGeometry(0.3 * k, 0.3 * k, 0.12 * k, 16), h.material(P.aguja)); cubo.rotation.x = Math.PI / 2; piv.add(sinToque(cubo));
        vivos.aguja = piv;
        for (const dx of [-1, 1]) { const b = new T.Mesh(new T.CylinderGeometry(0.32 * k, 0.32 * k, 0.6 * k, 12), brillante(dx < 0 ? P.aguja : P.rosca)); b.position.copy(V([G[0] + dx, G[1] - 1.6, 2.2])); b.rotation.x = Math.PI / 2; grupo.add(b); }
      }

      // Espira del generador (cuadro de alambre que gira) o espira plana que cruza el campo.
      if (d.espira) {
        const s = d.espira.lado / 2, r = (0.28 + 0.05 * d.espira.vueltas) * k;
        const pts = d.espira.plana ? [[0, -s, 0], [2 * s, -s, 0], [2 * s, s, 0], [0, s, 0]] : [[0, -s, -s], [0, s, -s], [0, s, s], [0, -s, s]];
        const esq = [];
        for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; for (let j = 0; j < 5; j++) esq.push(a.map((x, q) => x + (b[q] - x) * (0.04 + 0.92 * j / 4))); }
        en(d.espira.grupo, dice(tubo(esq.map(L), r, cobre, true), `Espira de alambre de cobre, de ${d.espira.lado} cm de lado.`));
      }
      if (d.eje) grupo.add(cilindro(V(d.eje.de), V(d.eje.a), 0.32 * k, brillante(P.acero, { shininess: 100 })));
      for (const a of lista(d.anillos)) { const m = new T.Mesh(new T.CylinderGeometry(a.r * k, a.r * k, 0.5 * k, h.SEG), brillante(P.rosca, { shininess: 110 })); m.position.copy(V(a.en)); m.rotation.x = Math.PI / 2; grupo.add(dice(m, 'Anillo colector: lleva la corriente de la espira que gira a los cables.')); }
      for (const e2 of lista(d.escobillas)) grupo.add(cilindro(V(e2.de), V(e2.a), 0.22 * k, h.material(P.forro), 8));
      // Rueda de la turbina (tipo Pelton, como las de las centrales de los Andes) con sus cucharas.
      if (d.rueda) {
        const R = d.rueda.r, disco = new T.Mesh(new T.CylinderGeometry(R * k, R * k, 0.5 * k, h.SEG * 2), brillante(P.acero2, { shininess: 80 }));
        disco.rotation.x = Math.PI / 2; en(d.rueda.grupo, dice(disco, 'Turbina: el chorro de agua la hace girar y con ella gira la espira.'));
        const cubo = new T.Mesh(new T.CylinderGeometry(1.1 * k, 1.1 * k, 1.4 * k, h.SEG), brillante(P.acero, { shininess: 100 })); cubo.rotation.x = Math.PI / 2; en(d.rueda.grupo, cubo);
        const nC = d.rueda.cucharas, cuch = new T.InstancedMesh(new T.SphereGeometry(0.75 * k, 12, 8, 0, Math.PI), brillante(P.acero, { shininess: 100, side: T.DoubleSide }), nC);
        const mt = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(1, 0.7, 1.25);
        for (let i = 0; i < nC; i++) {
          const a = i / nC * 2 * Math.PI, p = L([R * Math.sin(a), 0, R * Math.cos(a)]);
          q.setFromAxisAngle(new T.Vector3(0, 0, 1), -a); mt.compose(p, q, sc); cuch.setMatrixAt(i, mt);
        }
        en(d.rueda.grupo, sinToque(cuch));
      }
      if (d.tubo) {
        const tb = tubo(d.tubo.puntos.map(V), d.tubo.r * k, brillante(P.acero2, { shininess: 60 })); grupo.add(dice(tb, 'Tubería: trae el agua desde arriba, como en una central hidroeléctrica.'));
        const pts = d.tubo.puntos, u = pts[pts.length - 1], w = pts[pts.length - 2];
        const boq = new T.Mesh(new T.CylinderGeometry(0.35 * k, d.tubo.r * k, 1.2 * k, 14), brillante(P.acero, { shininess: 100 }));
        const dir = V(u).sub(V(w)).normalize(); boq.position.copy(V(u)).addScaledVector(dir, 0.6 * k); boq.quaternion.setFromUnitVectors(vy, dir); grupo.add(boq);
      }
      if (d.chorro) {
        const ch = cilindro(V(d.chorro.de), V(d.chorro.a), 0.32 * k, new T.MeshPhongMaterial({ color: new T.Color(P.agua), transparent: true, opacity: 0.6, shininess: 120, depthWrite: false }), 12);
        grupo.add(sinToque(ch)); vivos.chorro = ch;
        const gotas = new T.InstancedMesh(new T.SphereGeometry(0.22 * k, 8, 6), new T.MeshPhongMaterial({ color: new T.Color(P.agua), transparent: true, opacity: 0.75, depthWrite: false }), 10);
        grupo.add(sinToque(gotas)); vivos.gotas = gotas;
      }
      // Rieles, durmientes y la varilla que se desliza.
      const acero = brillante(P.acero, { shininess: 110 });
      for (const r of lista(d.rieles)) grupo.add(dice(cilindro(V(r.de), V(r.a), 0.45 * k, acero), 'Riel de metal: por aquí vuelve la corriente.'));
      if (lista(d.durmientes).length) {
        const ds = d.durmientes, im = new T.InstancedMesh(new T.BoxGeometry(ds[0].tam[0] * k, ds[0].tam[2] * k, ds[0].tam[1] * k), h.material(P.madera), ds.length), mt = new T.Matrix4();
        ds.forEach((x, i) => { mt.makeTranslation(...V(x.en).add(new T.Vector3(0, x.tam[2] * k / 2, 0)).toArray()); im.setMatrixAt(i, mt); });
        grupo.add(sinToque(im));
      }
      if (d.varilla) {
        const lv = d.varilla.largo;
        en('varilla', dice(cilindro(L([0, -lv / 2, 0]), L([0, lv / 2, 0]), 0.55 * k, brillante(P.acero2, { shininess: 100 })), 'Varilla de metal: al correr, barre área y el flujo crece.'));
        const mango = cajaM(L([0, 0, 0.5]).add(new T.Vector3(0, 0.6 * k, 0)), [2, 3.4, 1.4], h.material(P.madera)); en('varilla', mango);
      }
      if (d.region) {
        const R = d.region, losa = cajaM(V([(R.x0 + R.x1) / 2, 0, 0]), [R.x1 - R.x0, R.ancho, 0.6], brillante(P.region, { shininess: 30 }));
        grupo.add(dice(losa, 'Imán plano bajo el banco: solo aquí hay campo B, hacia arriba.'));
      }
      // Núcleo de hierro laminado del transformador: un marco con hueco (una sola malla).
      if (d.nucleo) {
        const N0 = d.nucleo, g2 = N0.g, sh = new T.Shape();
        sh.moveTo(N0.x0, N0.z0); sh.lineTo(N0.x1, N0.z0); sh.lineTo(N0.x1, N0.z1); sh.lineTo(N0.x0, N0.z1); sh.closePath();
        const hueco = new T.Path(); hueco.moveTo(N0.x0 + g2, N0.z0 + g2); hueco.lineTo(N0.x0 + g2, N0.z1 - g2); hueco.lineTo(N0.x1 - g2, N0.z1 - g2); hueco.lineTo(N0.x1 - g2, N0.z0 + g2); hueco.closePath();
        sh.holes.push(hueco);
        const geo = new T.ExtrudeGeometry(sh, { depth: g2, bevelEnabled: false, curveSegments: 2 });
        const m = new T.Mesh(geo, h.material('#ffffff', { map: texturaLaminas(T, P), shininess: 40 }));
        m.scale.setScalar(k); m.position.set(-d.centro[0] * k, -d.centro[2] * k, (d.centro[1] - g2 / 2) * k);
        grupo.add(dice(m, 'Núcleo de hierro: lleva el flujo de una bobina a la otra.'));
        const base = cajaM(V([0, 0, 0]).add(new T.Vector3(0, 0.5 * k, 0)), [N0.x1 - N0.x0 + 4, g2 + 3, 1], h.material(P.madera)); grupo.add(base);
      }
      // Flechas del flujo en el núcleo (Φ, violeta): siete conos que cambian de sentido y de tamaño con Φ.
      if (lista(d.marcas).length) {
        const im = new T.InstancedMesh(new T.ConeGeometry(1.05 * k, 2.4 * k, 12), h.material(colorVar('c-f'), { shininess: 30 }), d.marcas.length);
        grupo.add(sinToque(im)); vivos.marcas = im;
      }
      // Fuente: el tomacorriente de la pared (220 V) o una batería de 12 V.
      if (d.fuente) {
        const F = d.fuente.en;
        if (d.fuente.tipo === 'enchufe') {
          const placa = cajaM(V(F).add(new T.Vector3(0, -1.6 * k, 0)), [3.2, 0.5, 3.6], brillante(P.placa, { shininess: 50 })); grupo.add(dice(placa, 'Tomacorriente de la casa: 220 V alterna.'));
          const ench = cajaM(V([F[0], F[1] - 0.7, F[2] - 1.1]), [1.8, 1.4, 1.6], h.material(P.forro)); grupo.add(ench);
        } else {
          const cuerpo = cajaM(V(F), [6, 4, 3.6], brillante(P.bateria, { shininess: 40 })); grupo.add(dice(cuerpo, 'Batería de 12 V: corriente continua, siempre en el mismo sentido.'));
          const tapa = cajaM(V([F[0], F[1], 3.6]), [6.2, 4.2, 0.3], h.material(P.forro)); grupo.add(tapa);
          for (const dy of [-1.6, 1.6]) { const b = new T.Mesh(new T.CylinderGeometry(0.5 * k, 0.5 * k, 0.8 * k, 12), brillante(dy < 0 ? P.polo : P.acero2)); b.position.copy(V([F[0] - 0.8, F[1] + dy, 4.2])); grupo.add(b); }
        }
      }
      if (d.interruptor) {
        const S = d.interruptor, base = cajaM(V(S.en), [6, 2.6, 0.7], h.material(P.madera)); grupo.add(dice(base, 'Interruptor de cuchilla: abre y cierra el circuito de la batería.'));
        for (const x of [-2, 2]) grupo.add(cajaM(V([S.en[0] + x, S.en[1], 0.7]), [0.4, 1.2, 1.2], brillante(P.rosca)));
        const hoja = cajaM(L([S.largo / 2, 0, 0]).add(new T.Vector3(0, -0.1 * k, 0)), [S.largo, 0.8, 0.2], brillante(P.acero, { shininess: 110 })); en(S.grupo, hoja);
        const mango = cilindro(L([S.largo, 0, 0]), L([S.largo + 0.2, 0, 1.6]), 0.3 * k, h.material(P.forro)); en(S.grupo, mango);
      }

      // Lo que el campo cruza (Φ, violeta): disco dentro de la bobina o rectángulo de área. Se actualiza en cada cuadro.
      vivos.flujo = lista(d.flujo).map(fl => {
        const geo = new T.BufferGeometry(), nv = fl.tipo === 'disco' ? 25 : 4;
        geo.setAttribute('position', new T.Float32BufferAttribute(new Array(nv * 3).fill(0), 3));
        const idx = []; if (fl.tipo === 'disco') for (let i = 1; i < 24; i++) idx.push(0, i, i + 1); else idx.push(0, 1, 2, 0, 2, 3);
        if (fl.tipo === 'disco') idx.push(0, 24, 1);
        geo.setIndex(idx);
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(colorVar('c-f')), transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }));
        m.renderOrder = 1; m.raycast = () => {}; en(fl.grupo, m);
        // El disco de la bobina va dentro de las vueltas: se dibuja «en rayos X» (sin prueba de profundidad) y con su
        // borde violeta, para que se vea entre el alambre aunque el flujo sea chico.
        if (fl.tipo === 'disco') {
          m.material.depthTest = false; m.renderOrder = 5;
          const aro = new T.Mesh(new T.TorusGeometry(fl.r * k, 0.11 * k, 8, 40), new T.MeshBasicMaterial({ color: new T.Color(colorVar('c-f')), transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }));
          aro.renderOrder = 6; aro.position.copy(V(fl.centro)); aro.rotation.y = Math.PI / 2; grupo.add(sinToque(aro));
        }
        return { m, tipo: fl.tipo, grupo: fl.grupo };
      });

      // El foco: portalámparas, rosca, ampolla de vidrio, filamento y su brillo (y su luz, que calienta lo de al lado).
      if (d.foco) {
        const Fo = d.foco, chico = Fo.chico ? 0.7 : 1, P0 = p => Pg(Fo.grupo, [Fo.en[0], Fo.en[1], Fo.en[2] + p]);
        const zocalo = new T.Mesh(new T.CylinderGeometry(1.1 * k * chico, 1.3 * k * chico, 1.2 * k * chico, 16), h.material(P.forro)); zocalo.position.copy(P0(0.6 * chico)); en(Fo.grupo, zocalo);
        const rosca = new T.Mesh(new T.CylinderGeometry(0.8 * k * chico, 0.8 * k * chico, 1.1 * k * chico, 16), brillante(P.rosca, { shininess: 110 })); rosca.position.copy(P0(1.7 * chico)); en(Fo.grupo, rosca);
        const vidrio = new T.Mesh(new T.SphereGeometry(1.5 * k * chico, h.SEG, Math.round(h.SEG * 0.7)), new T.MeshPhongMaterial({ color: new T.Color(P.vidrio), transparent: true, opacity: 0.38, shininess: 140, specular: new T.Color('#ffffff'), depthWrite: false }));
        vidrio.position.copy(P0(3.4 * chico)); en(Fo.grupo, dice(vidrio, 'Foco: se enciende solo mientras circula corriente.'));
        const fil = new T.Mesh(new T.TorusGeometry(0.42 * k * chico, 0.07 * k * chico, 6, 16), new T.MeshBasicMaterial({ color: new T.Color(P.filamentoFrio) }));
        fil.position.copy(P0(3.3 * chico)); en(Fo.grupo, sinToque(fil));
        const halo = new T.Sprite(new T.SpriteMaterial({ map: texturaBrillo(T), transparent: true, depthWrite: false, opacity: 0 }));
        halo.position.copy(P0(3.4 * chico)); halo.renderOrder = 3; en(Fo.grupo, halo);
        let luz = null;
        if (!h.ahorro) { luz = new T.PointLight(new T.Color(P.luz), 0, 9 * k / 0.2, 1.6); luz.position.copy(P0(3.6 * chico)); en(Fo.grupo, luz); }
        vivos.foco = { fil, halo, luz, vidrio, chico, frio: new T.Color(P.filamentoFrio), caliente: new T.Color(P.luz) };
      }
      // Osciloscopio: caja, pantalla oscura con rejilla y la traza de ε (naranja) que se dibuja hasta t.
      if (d.osci) {
        const O = d.osci, w = O.ancho, a = O.alto;
        const cuerpo = cajaM(V([O.en[0], O.en[1], 0]), [w + 1.4, 3.2, a + 1.6], brillante(P.osci, { shininess: 40 })); grupo.add(dice(cuerpo, 'Osciloscopio: dibuja la fem en el tiempo.'));
        const z0 = (a + 1.6) / 2, yP = O.en[1] - 1.62;
        const pant = new T.Mesh(new T.PlaneGeometry(w * k, a * k), new T.MeshBasicMaterial({ color: new T.Color(P.pantalla) })); pant.position.copy(V([O.en[0], yP, z0])); grupo.add(sinToque(pant));
        const rej = [];
        for (let i = 1; i < 6; i++) rej.push(V([O.en[0] - w / 2 + w * i / 6, yP - 0.02, z0 - a / 2]), V([O.en[0] - w / 2 + w * i / 6, yP - 0.02, z0 + a / 2]));
        for (let j = 1; j < 4; j++) rej.push(V([O.en[0] - w / 2, yP - 0.02, z0 - a / 2 + a * j / 4]), V([O.en[0] + w / 2, yP - 0.02, z0 - a / 2 + a * j / 4]));
        const gr = new T.BufferGeometry().setFromPoints(rej); grupo.add(sinToque(new T.LineSegments(gr, new T.LineBasicMaterial({ color: new T.Color(P.rejilla) }))));
        // La traza: una cinta (dos vértices por punto) para que tenga grosor en cualquier pantalla.
        const pos = [], idx = [], ancho = 0.16;
        O.puntos.forEach((p, i) => {
          const x = O.en[0] - w / 2 + 0.3 + p[0] * (w - 0.6), z = z0 + p[1] * (a / 2 - 0.4);
          const A1 = V([x, yP - 0.05, z - ancho]), A2 = V([x, yP - 0.05, z + ancho]); pos.push(...A1.toArray(), ...A2.toArray());
          if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
        });
        const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setIndex(idx);
        const traza = new T.Mesh(tg, new T.MeshBasicMaterial({ color: new T.Color(colorVar('c-o')), side: T.DoubleSide })); grupo.add(sinToque(traza));
        const punto = new T.Mesh(new T.SphereGeometry(0.26 * k, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(oscuro ? '#ffffff' : '#fff4f7') })); grupo.add(sinToque(punto));
        vivos.osci = { traza, punto, O, w, a, z0, yP };
      }
      // Cargas que avanzan por el alambre (la corriente): puntos claros, todos en una sola malla.
      if (lista(d.cargas).length) {
        const im = new T.InstancedMesh(new T.SphereGeometry(0.42 * k, 7, 5), new T.MeshBasicMaterial({ color: new T.Color(P.carga) }), 96);
        im.renderOrder = 2; grupo.add(sinToque(im)); vivos.cargas = im;
      }
      // Flechas de v (naranja) y rótulos.
      vivos.fle = lista(d.flechas).map(f => {
        const g = h.flecha(V(f.de), V(f.a), 0.05, colorVar(f.color)); grupo.add(sinToque(g));
        const de = V(f.de), a = V(f.a), largo = de.distanceTo(a), pt = Math.min(0.32, largo * 0.4);
        return { g, cuerpo0: largo - pt, punta0: pt, el: f.rotulo ? h.etiqueta(a.clone().add(new T.Vector3(0, 0.22, 0)), f.rotulo, f.color && VAR[f.color] ? { color: f.color } : {}) : null };
      });
      vivos.rot = vivos.rot.concat(lista(d.rotulos).map(r => ({ el: h.etiqueta(V(r.en), r.texto || ' ', r.color && VAR[r.color] ? { color: r.color } : {}) })));
      vivos.nFijos = vivos.rot.length - lista(d.rotulos).length;
      vivos.quieto = quieto;
      aplicar(T, grupo, d, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      if (!grupo.userData.vivos) return false;
      aplicar(T, grupo, d, h);
      return true;
    },
  };

  // Lo que cambia en cada cuadro: los marcos que se mueven, la aguja, el foco, el área violeta, la traza, las cargas,
  // las flechas del flujo, las flechas de v y los rótulos.
  function aplicar(T, grupo, d, h) {
    const vivos = grupo.userData.vivos, k = d.escala || 0.2, V = p => new T.Vector3(...aEscena(d, p)), L = p => new T.Vector3(...aTres(p.map(x => x * k)));
    const vy = new T.Vector3(0, 1, 0);
    for (const [nom, g] of Object.entries(d.grupos || {})) {
      const G = vivos.grupos[nom]; if (!G) continue;
      G.position.copy(V(g.en)); G.quaternion.setFromAxisAngle(G.userData.eje, g.ang || 0);
    }
    if (vivos.aguja && d.galva) vivos.aguja.rotation.set(0, 0, -rad(d.galva.ang));
    if (vivos.foco && d.foco) {
      // El brillo que se ve crece como la raíz de la potencia relativa (el ojo ve así): un foco tenue se nota igual.
      const b = Math.sqrt(Math.max(0, Math.min(1, d.foco.brillo || 0))), F = vivos.foco;
      F.fil.material.color.copy(F.frio).lerp(F.caliente, Math.min(1, b * 2));
      F.vidrio.material.emissive.copy(F.caliente).multiplyScalar(0.85 * b); F.vidrio.material.opacity = 0.38 + 0.45 * b;
      F.halo.material.opacity = Math.min(1, b * 1.3); const s = (2 + 10 * b) * k * F.chico; F.halo.scale.set(s, s, 1);
      if (F.luz) F.luz.intensity = vivos.quieto ? 0 : 6 * b;
    }
    (vivos.flujo || []).forEach((q, i) => {
      const fl = lista(d.flujo)[i], pos = q.m.geometry.getAttribute('position');
      if (q.tipo === 'disco') {
        const c = fl.centro, P0 = V(c); pos.setXYZ(0, ...P0.toArray());
        for (let j = 0; j < 24; j++) { const a = j / 24 * 2 * Math.PI; pos.setXYZ(j + 1, ...V([c[0], c[1] + fl.r * Math.cos(a), c[2] + fl.r * Math.sin(a)]).toArray()); }
        q.m.material.opacity = 0.15 + 0.4 * fl.k;
      } else {
        fl.esquinas.forEach((p, j) => pos.setXYZ(j, ...(q.grupo ? L(p) : V(p)).toArray()));
        q.m.material.opacity = 0.1 + 0.4 * fl.k;
      }
      pos.needsUpdate = true; q.m.geometry.computeBoundingSphere();
    });
    if (vivos.osci && d.osci) {
      const O = vivos.osci, n = d.osci.puntos.length, hasta = Math.max(0, Math.min(n - 1, d.osci.hasta || 0));
      O.traza.geometry.setDrawRange(0, hasta * 6);
      const p = d.osci.puntos[hasta], x = O.O.en[0] - O.w / 2 + 0.3 + p[0] * (O.w - 0.6), z = O.z0 + p[1] * (O.a / 2 - 0.4);
      O.punto.position.copy(V([x, O.yP - 0.1, z]));
    }
    if (vivos.chorro && d.chorro) {
      const ch = d.chorro, gotas = vivos.gotas, mt = new T.Matrix4(), base = V(ch.a);
      for (let i = 0; i < 10; i++) {
        const u = (i / 10 + ch.fase) % 1, a = (i * 2.4) % (2 * Math.PI);
        const p = base.clone().add(new T.Vector3((0.4 + 1.4 * u) * k * Math.cos(a) * 0.6 + 0.9 * u * k, (1.6 * u - 2.8 * u * u) * k * ch.k * 2, (0.8 + 1.2 * u) * k * Math.sin(a)));
        mt.makeTranslation(p.x, p.y, p.z); gotas.setMatrixAt(i, mt);
      }
      gotas.instanceMatrix.needsUpdate = true;
    }
    if (vivos.marcas && d.marcas) {
      const mt = new T.Matrix4(), q = new T.Quaternion();
      d.marcas.forEach((m, i) => {
        const s = Math.max(0.001, m.k), dir = L(m.dir).normalize();
        q.setFromUnitVectors(vy, dir); mt.compose(V(m.en), q, new T.Vector3(0.4 + 0.6 * s, Math.max(0.001, s), 0.4 + 0.6 * s)); vivos.marcas.setMatrixAt(i, mt);
      });
      vivos.marcas.instanceMatrix.needsUpdate = true;
    }
    if (vivos.cargas) {
      const cs = lista(d.cargas), mt = new T.Matrix4();
      vivos.cargas.count = Math.min(96, cs.length);
      for (let i = 0; i < vivos.cargas.count; i++) { const p = V(cs[i]); mt.makeTranslation(p.x, p.y, p.z); vivos.cargas.setMatrixAt(i, mt); }
      vivos.cargas.instanceMatrix.needsUpdate = true;
    }
    lista(d.flechas).forEach((f, i) => {
      const q = vivos.fle[i]; if (!q) return;
      q.g.visible = !f.oculta; if (q.el) q.el.style.visibility = f.oculta ? 'hidden' : '';
      if (f.oculta) return;
      const de = V(f.de), a = V(f.a), v = a.clone().sub(de), largo = v.length(), u = v.clone().normalize();
      const pt = Math.min(0.32, largo * 0.4), fin = de.clone().addScaledVector(u, largo - pt), [cuerpo, cono] = q.g.children;
      cuerpo.position.copy(de).add(fin).multiplyScalar(0.5); cuerpo.quaternion.setFromUnitVectors(vy, u); cuerpo.scale.set(1, Math.max(1e-4, (largo - pt) / (q.cuerpo0 || 1e-4)), 1);
      cono.position.copy(fin).addScaledVector(u, pt / 2); cono.quaternion.setFromUnitVectors(vy, u); cono.scale.set(1, pt / (q.punta0 || 1e-4), 1);
      if (q.el) h.moverEtiqueta(q.el, a.clone().addScaledVector(u, 0.05).add(new T.Vector3(0, 0.24, 0)), f.rotulo);
    });
    for (const r of vivos.rot.slice(0, vivos.nFijos)) if (r.grupo) h.moverEtiqueta(r.el, V(aMundo(d, r.grupo, r.en)));
    lista(d.rotulos).forEach((r, i) => {
      const q = vivos.rot[vivos.nFijos + i]; if (!q) return;
      q.el.style.visibility = r.oculta || !r.texto ? 'hidden' : '';
      h.moverEtiqueta(q.el, V(r.en), r.texto || ' ');
    });
  }
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-induccion-3d', dibujar, alt, montar, plano, girar, aTres, aMundo, forma, mallas, triangulos, tubos, spec: SPEC, LUGAR, VAR };
});
