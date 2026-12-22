/*
 * Pieza «ari-mesa-azar-3d» (Mesa 2.0, 17 dic 2026; docs/3d.md): la mesa de juego de probabilidades. Sobre un paño se
 * lanzan monedas o dados, o se sacan dos bolillas de una urna; detrás, una pizarra con la frecuencia relativa f de cada
 * tanda y la probabilidad P como línea punteada. Todo sale de nucleo/azar3d.js (regla 1): la pose de cada objeto en
 * cada cuadro, lo que salió, f y P. La pieza no decide nada: el dado cae con la cara que el motor ya eligió.
 *
 * datos = Azar3D.escena({ caso, de, n, serie, nMax })
 *   { caso, nombre, evento, tipo, cuantos, fase, tiro, de, nMax, N, favor, f, P: { valor, texto },
 *     resultado: { valores, texto, cumple, visible } | null, objetos: [{ tipo, pos, quat, enAire }],
 *     bolillas: [{ pos, blanca, sale }], fichas: [{ pos, blanca }], curva: [[x de 0 a 1, f]], medidas }
 * Colores (regla 4, los de la lectura): lanzamientos N naranja (c-o), a favor verde (c-d; el aro bajo lo que cumple),
 * frecuencia f turquesa (c-i; la curva), probabilidad P violeta (c-f; la línea punteada). Monedas, dados, bolillas,
 * paño y pizarra van en tonos neutros: no se confunden con una variable.
 * Respaldo plano (dibujar): la pizarra con la curva y la línea de P, y debajo lo que salió, dibujado de prueba
 * (data-prueba: Gerson decide si lo reemplaza).
 * Presupuesto (docs/3d.md): unas 30 mallas y menos de 5000 triángulos; texturas de lienzo (CanvasTexture) para las
 * caras del dado y de la moneda, sin archivos.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit, root);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, root) {
  'use strict';
  const HEX = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Neutros de la escena (ni un color de variable): paño azul noche, madera, plata, marfil y tinta.
  const TONO = {
    claro: { pano: '#2c3a55', madera: '#7a5236', pizarra: '#fffaf2', reja: '#d9cfc6', plata: '#c9ccd2', marfil: '#f7f1e6', punto: '#2d2340', negra: '#2b2531', vidrio: '#dfe9f2' },
    oscuro: { pano: '#233049', madera: '#6a4630', pizarra: '#29213a', reja: '#4b4160', plata: '#b9bcc4', marfil: '#efe8db', punto: '#2d2340', negra: '#1f1a26', vidrio: '#9fb4c8' },
  };
  const f2 = x => Kit.formatear(x, 2);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const colorDe = c => `var(--${c}, ${HEX[c]})`;
  // La pizarra: dónde cae el gráfico (en la escena) y cómo se pasa de (x de 0 a 1, f de 0 a 1) a ella.
  const PIZ = { z: -1.42, x0: -1.86, x1: 0.5, y0: 0.82, y1: 2.42, ancho: 4.3, alto: 2.2, yc: 1.62 };
  // A la derecha de la curva, el espacio muestral: una casilla por resultado (la del último tiro, enmarcada).
  const CUA = { x0: 0.78, x1: 2.0, y0: 0.74, y1: 2.22 };
  const textoP = P => (P.total === P.den ? `P = ${P.texto}` : `P = ${P.favorables}/${P.total} = ${P.texto}`);
  // tope: lo que vale el borde de arriba del eje de f. Fijo por caso (no cambia entre cuadros): 1, o 0,5 si P ≤ 1/4,
  // para que la curva de un dado no quede aplastada contra el piso.
  const tope = P => (P.valor <= 0.25 ? 0.5 : 1);
  const enPizarra = (x, f, t = 1) => [PIZ.x0 + (PIZ.x1 - PIZ.x0) * x, PIZ.y0 + (PIZ.y1 - PIZ.y0) * f / t, PIZ.z + 0.05];
  const BAJA = -1.25;                 // todo baja para que la mesa y la pizarra giren alrededor de su centro

  function alt(d) {
    const que = d.N ? `${d.N} ${d.N === 1 ? 'lanzamiento' : 'lanzamientos'}, ${d.favor} con «${d.evento}»: f = ${f2(d.f)}; ${textoP(d.P)} (${f2(d.P.valor)}).`
      : `Todavía sin lanzar; ${textoP(d.P)}.`;
    const sale = d.resultado && d.resultado.visible ? ` Último: ${d.resultado.texto}${d.resultado.cumple ? ', a favor' : ''}.` : '';
    return `Mesa de juego, ${d.nombre.toLowerCase()}. ${que}${sale}`;
  }

  // ---------- Respaldo plano ----------
  function plano(d) {
    const W = 320, H = 250, gx0 = 34, gx1 = 222, gy0 = 128, gy1 = 22;
    const tp = tope(d.P), X = x => gx0 + (gx1 - gx0) * x, Y = f => gy0 + (gy1 - gy0) * Math.min(f, tp) / tp;
    const curva = d.curva.map(([x, f]) => [X(x), Y(f)]);
    return { W, H, X, Y, tope: tp, curva, P: Y(d.P.valor), punta: curva[curva.length - 1] || null };
  }
  const n1 = x => Math.round(x * 10) / 10;
  function caraDado(x, y, l, v) {
    const p = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
      5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v] || [];
    return `<rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" rx="${l * 0.18}" fill="#f7f1e6" stroke="currentColor" stroke-opacity=".5"/>`
      + p.map(([a, b]) => `<circle cx="${n1(x + a * l * 0.27)}" cy="${n1(y + b * l * 0.27)}" r="${n1(l * 0.09)}" fill="#2d2340"/>`).join('');
  }
  function objetosPlanos(d) {
    const r = d.resultado, y = 198, ver = r && r.visible;
    if (d.tipo === 'urna') {
      const vs = ver ? r.valores : [null, null];
      return vs.map((b, k) => `<circle cx="${130 + 60 * k}" cy="${y}" r="17" fill="${b === null ? 'none' : b < 3 ? '#f7f1e6' : '#2b2531'}" stroke="currentColor" stroke-opacity=".55" stroke-dasharray="${b === null ? '4 3' : ''}"/>`).join('');
    }
    const n = d.cuantos;
    return Array.from({ length: n }, (_, k) => {
      const x = n === 1 ? 160 : 130 + 60 * k, v = ver ? r.valores[k] : null;
      if (d.tipo === 'dado') return v === null ? `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="6" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="4 3"/>` : caraDado(x, y, 34, v);
      return `<circle cx="${x}" cy="${y}" r="18" fill="#c9ccd2" stroke="currentColor" stroke-opacity=".5"/>${v ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#2d2340">${v}</text>` : ''}`;
    }).join('');
  }
  // El espacio muestral en casillas, a la derecha del gráfico; la de lo que salió, enmarcada.
  function cuadriculaPlana(d) {
    const q = d.cuadricula, lado = Math.min(84 / q.columnas, 100 / q.filas), x0 = 276 - lado * q.columnas / 2, y0 = 75 - lado * q.filas / 2;
    const celdas = q.celdas.map(x => `<rect x="${n1(x0 + lado * x.c + lado * 0.08)}" y="${n1(y0 + lado * x.f + lado * 0.08)}" width="${n1(lado * 0.84)}" height="${n1(lado * 0.84)}" rx="1.5" fill="${x.cumple ? colorDe('c-d') : '#e2d8cf'}"/>`).join('');
    const marca = d.casilla ? `<rect x="${n1(x0 + lado * d.casilla[1])}" y="${n1(y0 + lado * d.casilla[0])}" width="${n1(lado)}" height="${n1(lado)}" fill="none" stroke="currentColor" stroke-width="2"/>` : '';
    return `<g class="kit-casillas">${celdas}${marca}</g><text x="276" y="${n1(y0 - 6)}" text-anchor="middle" font-size="11" font-weight="700" fill="${colorDe('c-d')}">${d.P.favorables} de ${d.P.total} casos</text>`;
  }
  function dibujar(d) {
    const pl = plano(d), r = d.resultado;
    const linea = pl.curva.length > 1 ? `<polyline points="${pl.curva.map(p => `${n1(p[0])},${n1(p[1])}`).join(' ')}" fill="none" stroke="${colorDe('c-i')}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` : '';
    const punta = pl.punta ? `<circle cx="${n1(pl.punta[0])}" cy="${n1(pl.punta[1])}" r="4.5" fill="${colorDe('c-i')}"/><text x="${n1(Math.min(pl.punta[0], 180))}" y="${n1(pl.punta[1] - 9)}" font-size="13" font-weight="700" fill="${colorDe('c-i')}" stroke="var(--bg, #fff)" stroke-width="3" paint-order="stroke">f = ${f2(d.f)}</text>` : '';
    const ejes = `<g stroke="currentColor" stroke-opacity=".35" stroke-width="1"><line x1="34" y1="${pl.Y(0)}" x2="222" y2="${pl.Y(0)}"/><line x1="34" y1="${pl.Y(pl.tope)}" x2="222" y2="${pl.Y(pl.tope)}" stroke-dasharray="2 3"/><line x1="34" y1="${pl.Y(0)}" x2="34" y2="${pl.Y(pl.tope)}"/></g>`
      + `<g font-size="11" fill="currentColor" text-anchor="end"><text x="29" y="${pl.Y(0) + 4}">0</text><text x="29" y="${pl.Y(pl.tope) + 4}">${pl.tope === 1 ? 1 : '0,5'}</text></g>`;
    const P = `<line x1="34" y1="${n1(pl.P)}" x2="222" y2="${n1(pl.P)}" stroke="${colorDe('c-f')}" stroke-width="2.5" stroke-dasharray="7 5"/><text x="222" y="${n1(pl.P + 15)}" text-anchor="end" font-size="13" font-weight="700" fill="${colorDe('c-f')}" stroke="var(--bg, #fff)" stroke-width="3" paint-order="stroke">${esc(textoP(d.P))}</text>`;
    const pie = `<text x="160" y="${pl.Y(0) + 22}" text-anchor="middle" font-size="12" fill="currentColor"><tspan fill="${colorDe('c-o')}" font-weight="700">${d.N}</tspan> lanzamientos · a favor: ${esc(d.evento)}</text>`;
    const sale = r && r.visible ? `<text x="160" y="240" text-anchor="middle" font-size="13" font-weight="700" fill="${r.cumple ? colorDe('c-d') : 'currentColor'}">${r.cumple ? '✓ ' : ''}${esc(r.texto)}</text>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + `${ejes}${P}${linea}${punta}${cuadriculaPlana(d)}${pie}<g class="kit-objeto" data-prueba="si">${objetosPlanos(d)}</g>${sale}</svg>`;
  }

  // ---------- En vivo ----------
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Texturas de lienzo, una vez por página: un atlas por objeto (las seis caras del dado en fila; canto, cara y sello de
  // la moneda). Un solo material por malla: la base (vivo3d.js) libera materiales sueltos, no listas.
  const TEX = {};
  function atlas(T, clave, dibujos) {
    if (TEX[clave]) return TEX[clave];
    const c = document.createElement('canvas'); c.width = 128 * dibujos.length; c.height = 128;
    const x = c.getContext('2d');
    dibujos.forEach((dib, i) => { x.save(); x.translate(128 * i, 0); x.beginPath(); x.rect(0, 0, 128, 128); x.clip(); dib(x); x.restore(); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return (TEX[clave] = t);
  }
  // Cada grupo de la geometría (una cara del dado; canto, tapa y base de la moneda) lee su casilla del atlas.
  function alAtlas(geo, n) {
    const uv = geo.attributes.uv, idx = geo.index;
    for (const g of geo.groups) {
      const hechos = new Set();
      for (let k = g.start; k < g.start + g.count; k++) {
        const v = idx ? idx.getX(k) : k; if (hechos.has(v)) continue; hechos.add(v);
        uv.setX(v, (g.materialIndex + uv.getX(v)) / n);
      }
    }
    geo.clearGroups(); uv.needsUpdate = true;
    return geo;
  }
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const caraDadoLienzo = v => x => {
    const g = x.createRadialGradient(64, 54, 10, 64, 64, 92); g.addColorStop(0, '#fffdf8'); g.addColorStop(1, '#e9e0cf');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(90,70,60,.35)'; x.lineWidth = 6; x.strokeRect(3, 3, 122, 122);
    for (const [a, b] of PIPS[v]) {
      x.beginPath(); x.arc(64 + a * 32, 64 + b * 32, 11, 0, 2 * Math.PI);
      x.fillStyle = v === 1 ? '#7a1f2b' : '#2d2340'; x.fill();
      x.beginPath(); x.arc(64 + a * 32 - 3, 64 + b * 32 - 3, 4, 0, 2 * Math.PI); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill();
    }
  };
  // Orden de BoxGeometry: +x, −x, +y, −y, +z, −z (las caras 2, 5, 1, 6, 3, 4 de nucleo/azar3d.js).
  const texDado = T => atlas(T, 'dado', [2, 5, 1, 6, 3, 4].map(caraDadoLienzo));
  // Moneda de plata: la cara con un sol de rayos; el sello con una estrella dentro de una corona de hojas.
  const caraMonedaLienzo = cara => x => {
    const g = x.createRadialGradient(50, 44, 6, 64, 64, 70); g.addColorStop(0, '#f2f3f6'); g.addColorStop(1, '#a9adb6');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = '#7d828c'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 56, 0, 2 * Math.PI); x.stroke();
    x.fillStyle = '#6e737d'; x.strokeStyle = '#6e737d'; x.lineWidth = 5;
    if (cara) {
      x.beginPath(); x.arc(64, 64, 18, 0, 2 * Math.PI); x.fill();
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.beginPath(); x.moveTo(64 + 25 * Math.cos(a), 64 + 25 * Math.sin(a)); x.lineTo(64 + 40 * Math.cos(a), 64 + 40 * Math.sin(a)); x.stroke(); }
    } else {
      x.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11 : 26; x[k ? 'lineTo' : 'moveTo'](64 + r * Math.cos(a), 64 + r * Math.sin(a)); }
      x.closePath(); x.fill();
      for (let k = 0; k < 14; k++) { const a = Math.PI * (0.15 + 0.7 * (k % 7) / 6) + (k < 7 ? 0 : Math.PI); x.beginPath(); x.ellipse(64 + 42 * Math.cos(a), 64 + 42 * Math.sin(a), 6, 3, a + Math.PI / 2, 0, 2 * Math.PI); x.fill(); }
    }
  };
  // Orden de CylinderGeometry: canto (estriado), tapa de arriba (cara) y de abajo (sello).
  const canto = x => {
    const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#9da1aa'); g.addColorStop(0.5, '#e4e6ea'); g.addColorStop(1, '#8e929b');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.fillStyle = 'rgba(60,64,72,.35)'; for (let k = 0; k < 128; k += 4) x.fillRect(k, 0, 1.5, 128);
  };
  const texMoneda = T => atlas(T, 'moneda', [canto, caraMonedaLienzo(true), caraMonedaLienzo(false)]);

  function construir(T, grupo, d, e, h) {
    const M = d.medidas, osc = h.oscuro(), C = osc ? TONO.oscuro : TONO.claro, V = (x, y, z) => new T.Vector3(x, y, z);
    const col = c => h.varCss(`--${c}`, HEX[c]);
    const raiz = new T.Group(); raiz.position.y = BAJA; grupo.add(raiz);
    const ud = grupo.userData; ud.raiz = raiz; ud.pulsado = -1;
    // Una lámpara cálida sobre el paño (la luz de una mesa de juego): solo fuera del modo ahorro.
    if (!h.ahorro) { const l = new T.PointLight(new T.Color('#ffd7a8'), osc ? 9 : 7, 6, 1.6); l.position.set(0.2, 2.4, 0.6); raiz.add(l); }
    const tocables = [];
    // La mesa: paño y borde de madera.
    const mA = M.mesa.ancho, mF = M.mesa.fondo;
    const pano = new T.Mesh(new T.BoxGeometry(mA, 0.1, mF), h.material(C.pano, { shininess: 4 }));
    pano.position.set(0, -0.05, 0.05); raiz.add(pano);
    pano.userData.dice = `La mesa: ${d.nombre.toLowerCase()}, a favor si ${d.evento}.`; tocables.push(pano);
    const madera = h.material(C.madera, { shininess: 30 });
    for (const [w, dd, x, z] of [[mA + 0.24, 0.12, 0, 0.05 + mF / 2 + 0.06], [mA + 0.24, 0.12, 0, 0.05 - mF / 2 - 0.06], [0.12, mF, -mA / 2 - 0.06, 0.05], [0.12, mF, mA / 2 + 0.06, 0.05]]) {
      const b = new T.Mesh(new T.BoxGeometry(w, 0.2, dd), madera); b.position.set(x, 0, z); raiz.add(b);
    }
    // La pizarra con su marco, la reja (0, ½ y 1), la línea de P y la curva de f.
    // Sin luz (MeshBasic): la pizarra es una pantalla que se lee igual desde cualquier lado.
    const piz = new T.Mesh(new T.BoxGeometry(PIZ.ancho, PIZ.alto, 0.06), new T.MeshBasicMaterial({ color: new T.Color(C.pizarra) }));
    piz.position.set(0, PIZ.yc, PIZ.z); raiz.add(piz);
    piz.userData.dice = `La pizarra: la curva es f en cada tanda; la punteada, P = ${d.P.texto}.`; tocables.push(piz);
    const marco = new T.Mesh(new T.BoxGeometry(PIZ.ancho + 0.14, PIZ.alto + 0.14, 0.04), madera); marco.position.set(0, PIZ.yc, PIZ.z - 0.03); raiz.add(marco);
    // Dos patas de madera: la pizarra se apoya en la mesa, no flota.
    const baseP = PIZ.yc - PIZ.alto / 2;
    for (const x of [-PIZ.ancho / 2 + 0.25, PIZ.ancho / 2 - 0.25]) { const pata = new T.Mesh(new T.BoxGeometry(0.1, baseP + 0.1, 0.08), madera); pata.position.set(x, (baseP + 0.1) / 2 - 0.1, PIZ.z - 0.03); raiz.add(pata); }
    const tp = tope(d.P), reja = [];
    for (const f of [0, 0.5, 1]) reja.push(...enPizarra(0, f), ...enPizarra(1, f));
    reja.push(...enPizarra(0, 0), ...enPizarra(0, 1));
    const gReja = new T.BufferGeometry(); gReja.setAttribute('position', new T.Float32BufferAttribute(reja, 3));
    raiz.add(new T.LineSegments(gReja, new T.LineBasicMaterial({ color: new T.Color(osc ? '#8c80a3' : '#9d918a') })));
    // P: una cinta punteada (rectángulos) a la altura de P.
    const cintas = (pts, ancho) => { const v = []; for (let k = 0; k + 1 < pts.length; k += 2) { const [a, b] = [pts[k], pts[k + 1]]; v.push(a[0], a[1] - ancho, a[2], b[0], b[1] - ancho, b[2], b[0], b[1] + ancho, b[2], a[0], a[1] - ancho, a[2], b[0], b[1] + ancho, b[2], a[0], a[1] + ancho, a[2]); } return v; };
    const trozos = []; for (let x = 0; x < 1; x += 0.045) trozos.push(enPizarra(x, d.P.valor, tp), enPizarra(Math.min(1, x + 0.028), d.P.valor, tp));
    const gP = new T.BufferGeometry(); gP.setAttribute('position', new T.Float32BufferAttribute(cintas(trozos, 0.022), 3));
    raiz.add(new T.Mesh(gP, new T.MeshBasicMaterial({ color: new T.Color(col('c-f')), side: T.DoubleSide })));
    // f: cinta continua; se rellena en mover (hasta 100 tramos).
    const gF = new T.BufferGeometry(); gF.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(100 * 18), 3));
    const curva = new T.Mesh(gF, new T.MeshBasicMaterial({ color: new T.Color(col('c-i')), side: T.DoubleSide })); curva.frustumCulled = false; raiz.add(curva);
    const punta = new T.Mesh(new T.SphereGeometry(0.075, h.SEG / 2, h.SEG / 4), new T.MeshBasicMaterial({ color: new T.Color(col('c-i')) })); raiz.add(punta);
    Object.assign(ud, { gF, curva, punta });
    // Los objetos del caso.
    ud.objs = []; ud.bols = []; ud.fichas = []; ud.aros = [];
    if (d.tipo === 'dado') {
      const mats = h.material('#ffffff', { map: texDado(T), shininess: 60 });
      const geo = alAtlas(new T.BoxGeometry(M.dado, M.dado, M.dado), 6);
      for (let j = 0; j < d.cuantos; j++) { const m = new T.Mesh(geo, mats); m.userData.dice = 'Un dado: cada cara tiene la misma probabilidad, 1/6.'; raiz.add(m); ud.objs.push(m); tocables.push(m); }
    } else if (d.tipo === 'moneda') {
      const mats = h.material('#ffffff', { map: texMoneda(T), shininess: 80 });
      const geo = alAtlas(new T.CylinderGeometry(M.monedaR, M.monedaR, M.monedaE, h.SEG * 2), 3);
      for (let j = 0; j < d.cuantos; j++) { const m = new T.Mesh(geo, mats); m.userData.dice = 'Una moneda: el sol es la cara; la estrella, el sello.'; raiz.add(m); ud.objs.push(m); tocables.push(m); }
    } else {
      // La urna de vidrio, su base, la bandeja con dos huecos y las cinco bolillas.
      const u = M.urna;
      const vidrio = new T.Mesh(new T.CylinderGeometry(u.r, u.r * 0.92, u.alto, h.SEG * 2, 1, true), new T.MeshPhongMaterial({ color: new T.Color(C.vidrio), transparent: true, opacity: 0.22, shininess: 90, side: T.DoubleSide, depthWrite: false }));
      vidrio.position.set(u.x, u.alto / 2, u.z); raiz.add(vidrio);
      const borde = new T.Mesh(new T.TorusGeometry(u.r, 0.03, 8, h.SEG * 2), h.material(C.vidrio, { shininess: 90 })); borde.rotation.x = Math.PI / 2; borde.position.set(u.x, u.alto, u.z); raiz.add(borde);
      const base = new T.Mesh(new T.CylinderGeometry(u.r * 0.95, u.r, 0.06, h.SEG * 2), madera); base.position.set(u.x, 0.03, u.z); raiz.add(base);
      vidrio.userData.dice = `La urna: 3 bolillas blancas y 2 negras; se sacan dos ${d.reposicion ? 'devolviendo la primera' : 'sin devolver la primera'}.`; tocables.push(vidrio);
      const bandeja = new T.Mesh(new T.BoxGeometry(1.3, 0.05, 0.62), madera); bandeja.position.set((M.bandeja[0][0] + M.bandeja[1][0]) / 2, 0.025, M.bandeja[0][1]); raiz.add(bandeja);
      const gB = new T.SphereGeometry(M.bolillaR, h.SEG, h.SEG / 2), mB = h.material(C.marfil, { shininess: 70 }), mN = h.material(C.negra, { shininess: 90 });
      d.bolillas.forEach(b => { const m = new T.Mesh(gB, b.blanca ? mB : mN); m.userData.dice = b.blanca ? 'Bolilla blanca: hay 3 de 5.' : 'Bolilla negra: hay 2 de 5.'; raiz.add(m); ud.bols.push(m); tocables.push(m); });
      const gFi = new T.CylinderGeometry(M.bolillaR * 0.8, M.bolillaR * 0.8, 0.03, h.SEG);
      for (const b of [true, false]) { const m = new T.Mesh(gFi, b ? mB : mN); m.visible = false; raiz.add(m); ud.fichas.push(m); }
    }
    // Aros verdes bajo lo que cumple (uno por objeto o por hueco de la bandeja) y chispas al caer a favor.
    const gA = new T.RingGeometry(0.34, 0.42, h.SEG * 2), mA2 = new T.MeshBasicMaterial({ color: new T.Color(col('c-d')), transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false });
    for (let j = 0; j < 2; j++) { const a = new T.Mesh(gA, mA2); a.rotation.x = -Math.PI / 2; a.visible = false; raiz.add(a); ud.aros.push(a); }
    if (!h.ahorro && !reducido()) {
      const gC = new T.BufferGeometry(); gC.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(16 * 3), 3));
      ud.chispas = new T.Points(gC, new T.PointsMaterial({ color: new T.Color(col('c-d')), size: 0.09, transparent: true, opacity: 0, depthWrite: false }));
      ud.chispas.frustumCulled = false; raiz.add(ud.chispas);
    }
    // Rótulos HTML (regla 4): lo que salió, P, f y la altura 0 y 1 de la pizarra.
    ud.etqSale = h.etiqueta(V(0, 1, 0), ' ', { color: 'c-d' });
    ud.etqP = h.etiqueta(V(...enPizarra(0.62, d.P.valor, tp)).add(V(0, 0.2, 0)), textoP(d.P), { color: 'c-f' });
    // El espacio muestral en casillas: verdes las del evento (c-d), neutras las demás.
    const q = d.cuadricula, lado = Math.min((CUA.x1 - CUA.x0) / q.columnas, (CUA.y1 - CUA.y0) / q.filas);
    const cx0 = (CUA.x0 + CUA.x1) / 2 - lado * q.columnas / 2, cy1 = (CUA.y0 + CUA.y1) / 2 + lado * q.filas / 2;
    const enCasilla = (f, c) => [cx0 + lado * (c + 0.5), cy1 - lado * (f + 0.5), PIZ.z + 0.045];
    const cas = new T.InstancedMesh(new T.PlaneGeometry(lado * 0.84, lado * 0.84), new T.MeshBasicMaterial({ color: 0xffffff }), q.celdas.length);
    const m4 = new T.Matrix4(), verde = new T.Color(col('c-d')), gris = new T.Color(osc ? '#4b4160' : '#e2d8cf');
    q.celdas.forEach((x, k) => { m4.makeTranslation(...enCasilla(x.f, x.c)); cas.setMatrixAt(k, m4); cas.setColorAt(k, x.cumple ? verde : gris); });
    cas.userData.dice = `El espacio muestral: ${d.P.total} casos igual de probables; ${d.P.favorables} a favor.`;
    raiz.add(cas); tocables.push(cas);
    const marcoCasilla = new T.Mesh(new T.PlaneGeometry(lado * 1.04, lado * 1.04), new T.MeshBasicMaterial({ color: new T.Color(osc ? '#fff6e8' : '#2d2340') }));
    marcoCasilla.visible = false; raiz.add(marcoCasilla);
    Object.assign(ud, { marcoCasilla, enCasilla });
    // El evento va escrito (sin él, «a favor» no dice de qué) y encima del borde de la pizarra: dentro tapaba el rótulo de P.
    h.etiqueta(V((CUA.x0 + CUA.x1) / 2, Math.max(cy1 + 0.26, PIZ.y1 + 0.24), PIZ.z + 0.06), `${d.corto || d.evento}: ${d.P.favorables} de ${d.P.total}`, { color: 'c-d' });
    ud.etqF = h.etiqueta(V(...enPizarra(0, 0)), ' ', { color: 'c-i' });
    h.etiqueta(V(...enPizarra(0, 1)).add(V(-0.2, 0, 0)), tp === 1 ? '1' : '0,5');
    h.etiqueta(V(...enPizarra(0, 0)).add(V(-0.2, 0, 0)), '0');
    mover(T, grupo, d, e, h);
    return { tocables, aria: alt(d) };
  }

  function mover(T, grupo, d, e, h) {
    const ud = grupo.userData, M = d.medidas, raiz = ud.raiz;
    if (!raiz) return false;
    // Objetos y bolillas en la pose que da el motor.
    d.objetos.forEach((o, j) => { const m = ud.objs[j]; if (!m) return; m.position.set(...o.pos); m.quaternion.set(...o.quat); });
    d.bolillas.forEach((b, j) => { const m = ud.bols[j]; if (m) m.position.set(...b.pos); });
    ud.fichas.forEach(m => { m.visible = false; });
    for (const fi of d.fichas) { const m = ud.fichas[fi.blanca ? 0 : 1]; m.visible = true; m.position.set(...fi.pos); }
    // Lo que salió: aro verde y rótulo, solo cuando ya cayó.
    const r = d.resultado, ver = !!(r && r.visible), aFavor = ver && r.cumple;
    const lugares = d.tipo === 'urna' ? M.bandeja.map(([x, z]) => [x, z]) : d.objetos.map(o => [o.pos[0], o.pos[2]]);
    const crece = Math.min(1, Math.max(0, (d.fase - 0.62) / 0.1)), s = 1 - Math.pow(1 - crece, 3);
    ud.aros.forEach((a, j) => {
      a.visible = aFavor && j < lugares.length;
      if (!a.visible) return;
      a.position.set(lugares[j][0], d.tipo === 'urna' ? 0.056 : 0.006, lugares[j][1]);
      const k = (d.tipo === 'dado' ? 1.15 : d.tipo === 'moneda' ? 1.2 : 0.62) * (0.6 + 0.4 * s);
      a.scale.set(k, k, k);
    });
    const cx = lugares.reduce((a, p) => a + p[0], 0) / lugares.length, cz = lugares.reduce((a, p) => a + p[1], 0) / lugares.length;
    ud.etqSale.style.visibility = ver ? '' : 'hidden';
    ud.etqSale.classList.toggle('var', aFavor); ud.etqSale.classList.toggle('c-d', aFavor);
    h.moverEtiqueta(ud.etqSale, new T.Vector3(cx, 0.78, cz + 0.1).add(new T.Vector3(0, BAJA, 0)), ver ? `${aFavor ? '✓ ' : ''}${r.texto}` : ' ');
    // Chispas: suben y se abren un instante cuando cae a favor.
    if (ud.chispas) {
      const t = (d.fase - 0.62) / 0.3, on = aFavor && t > 0 && t < 1, p = ud.chispas.geometry.attributes.position;
      ud.chispas.material.opacity = on ? 0.9 * (1 - t) : 0;
      if (on) for (let k = 0; k < 16; k++) {
        const L = lugares[k % lugares.length], a = k * 2.399, rr = 0.2 + 0.5 * t;
        p.setXYZ(k, L[0] + rr * Math.cos(a), 0.15 + 0.9 * t * (0.6 + 0.4 * ((k * 7) % 5) / 4) - 0.5 * t * t, L[1] + rr * Math.sin(a));
      }
      p.needsUpdate = true;
    }
    // Un latido cuando cae a favor (una vez por tiro; la atmósfera lo apaga con movimiento reducido).
    if (aFavor && ud.pulsado !== d.tiro && Kit.ambiente3d && Kit.ambiente3d.pulso) {
      ud.pulsado = d.tiro;
      const late = d.tipo === 'urna' ? d.resultado.valores.map(b => ud.bols[b]) : ud.objs;
      for (const m of late) if (m) Kit.ambiente3d.pulso(m);
    }
    // La casilla de lo que salió, enmarcada (se ve en qué parte del espacio muestral cayó).
    ud.marcoCasilla.visible = !!d.casilla;
    if (d.casilla) { const p = ud.enCasilla(d.casilla[0], d.casilla[1]); ud.marcoCasilla.position.set(p[0], p[1], p[2] - 0.008); }
    // La curva de f en la pizarra (una cinta), su punta y el rótulo f.
    const tp = tope(d.P), pts = d.curva.map(([x, f]) => enPizarra(x, Math.min(f, tp), tp)), arr = ud.gF.attributes.position, A = 0.04;
    let k = 0;
    for (let i = 0; i + 1 < pts.length && i < 100; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * A, ny = dx / l * A;
      for (const [x, y] of [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] - nx, a[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]) arr.setXYZ(k++, x, y, a[2]);
    }
    ud.gF.setDrawRange(0, k); arr.needsUpdate = true;
    const ult = pts[pts.length - 1];
    ud.punta.visible = !!ult;
    if (ult) ud.punta.position.set(...ult);
    ud.etqF.style.visibility = ult ? '' : 'hidden';
    // f y P se rotulan en lados opuestos de la línea de P, para que nunca se tapen.
    const dy = 0.26, alto = PIZ.y1 - PIZ.y0;
    // Del lado de la curva que no es P; si no cabe dentro del gráfico, del otro.
    let arribaF = !ult || d.f >= d.P.valor;
    if (ult && !arribaF && ult[1] - dy < PIZ.y0 + 0.08) arribaF = true;
    if (ult && arribaF && ult[1] + dy > PIZ.y1 - 0.05) arribaF = false;
    const pyP = enPizarra(0, d.P.valor, tp)[1], pegados = ult && Math.abs(ult[1] - pyP) < 0.3 * alto;
    // Pegados: los dos rótulos se cuentan desde el que queda más lejos del otro (la punta o la línea), no cada uno desde
    // lo suyo; si no, con f debajo de P y sin sitio abajo, f subía justo encima del rótulo de P.
    const yF = !ult ? 0 : pegados ? (arribaF ? Math.max(ult[1], pyP) + dy : Math.min(ult[1], pyP) - dy) : ult[1] + (arribaF ? dy : -dy);
    if (ult) h.moverEtiqueta(ud.etqF, new T.Vector3(Math.max(PIZ.x0 + 0.6, Math.min(ult[0], PIZ.x1 - 0.35)), yF, ult[2]).add(new T.Vector3(0, BAJA, 0)), `f = ${f2(d.f)}`);
    const pP = enPizarra(0.62, d.P.valor, tp);
    h.moverEtiqueta(ud.etqP, new T.Vector3(pP[0], pP[1] + ((pegados ? !arribaF : pP[1] + dy < PIZ.y1) ? dy : -dy), pP[2]).add(new T.Vector3(0, BAJA, 0)));
    return true;
  }
  // Los rótulos van en coordenadas del grupo: los de la pizarra se armaron sin la bajada, se corrigen aquí.
  function construirConBajada(T, grupo, d, e, h) {
    const etq = h.etiqueta, mov = h.moverEtiqueta;
    const h2 = Object.assign({}, h, {
      etiqueta: (p, t, o) => etq(p.clone().add(new T.Vector3(0, BAJA, 0)), t, o),
      moverEtiqueta: (el, p, t) => mov(el, p, t),
    });
    return construir(T, grupo, d, e, h2);
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: () => ({ giro: -10, inclinacion: 18 }),
    clave: d => d.caso,
    distancia: 7.4, distMin: 4, distMax: 13,
    forma: d => d.caso,
    construir: construirConBajada,
    mover,
    tocar: o => (o && o.userData && o.userData.dice) || '',
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'ari-mesa-azar-3d', dibujar, alt, montar, plano, SPEC };
});
