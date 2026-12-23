/*
 * Pieza «quim-soluciones-3d» (Mesa 6, 17 dic 2026; docs/3d.md): «El banco del laboratorio», la mesa 3D de Soluciones.
 * Un banco de laboratorio de colegio (mesada y pared de mayólica, repisa con frascos) con el vidrio de siempre, armado
 * con código, y lo que pasa adentro aumentado: cada bolita es una pareja de iones o una molécula.
 *   matraz      balanza, vidrio de reloj con cristales azules, embudo, matraz aforado de 250 mL y piseta;
 *   diluir      el matraz con la solución de partida, una probeta y un vaso de 600 mL que la piseta llena;
 *   mezclar     dos vasos (A y B) que se vierten en un tercero;
 *   sal-azucar  dos vasos: sal que se separa en iones rodeados de agua, y azúcar en moléculas enteras;
 *   saturar     un vaso con KNO₃ sobre una plancha, con su termómetro;
 *   suero       una jarra de un litro con sal, una cuchara que revuelve y un salero.
 *
 * Afirmación de la figura: las bolitas, los montones, los volúmenes, el color y la temperatura salen de
 * nucleo/disoluciones3d.js (escena), que usa el motor de plantillas/soluciones (regla 1); la pieza solo los dibuja. El
 * tamaño de las bolitas está muy aumentado (esquema). El nivel del líquido sale del volumen: en el matraz, por el volumen
 * de su forma (bulbo y cuello), así que la marca del cuello está justo en 250 mL. Girar no cambia nada.
 *
 * datos = { caso, m, t, escena (la de Disoluciones3D.escena), rotulos: [{ donde, texto, color? }], vista?, alt }
 *   donde: 'balanza' (la pantalla), 'arriba0'… (sobre el recipiente k), 'nivel0'… (junto a su nivel), 'dentro0'… (al
 *   costado de sus bolitas), 'monton0'… (su montón del fondo), 'termo' (la punta del termómetro).
 * Colores (regla 4): los rótulos llevan el color de su variable (C y %m/v naranja c-o, n violeta c-f, V turquesa c-i,
 * T carmín c-h, m en tinta), y en el 3D la columna del termómetro es carmín. Los objetos y las bolitas llevan colores
 * reales lejos de los de las variables (la prueba lo comprueba): Cu²⁺ azul, SO₄²⁻ amarillo, Na⁺ gris plata, Cl⁻ verde
 * claro, K⁺ lila, NO₃⁻ celeste, azúcar crema; el agua, oxígeno coral e hidrógeno blanco. El sulfato de cobre tiñe el
 * líquido de azul pálido (diluido) a azul hondo (1 M o más).
 * Animación (docs/3d.md §6): forma(datos) depende del caso, la masa y los rótulos; mover pone las bolitas, el agua que
 * las rodea, los montones, los niveles, el color, los vasos que se vierten, la piseta, la cuchara, el termómetro y los
 * rótulos. Lo que se forma late una vez: la marca del matraz al enrasar, el vaso al terminar de diluir o mezclar, el
 * montón al disolverse todo.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa', y además el escenario propio (mayólica, repisa, frascos).
 * Respaldo (dibujar): la misma disposición vista de frente, en SVG.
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
  const PI = Math.PI;
  // Colores reales de los objetos y de las bolitas (no son colores de variable; la prueba lo comprueba).
  const OBJ = {
    Cu: '#2a7de1', SO4: '#e3c34a', Na: '#9aa6b2', Cl: '#8fd16a', K: '#c7a3e8', NO3: '#5fb7c9', azucar: '#e8d2a6',
    O: '#e76f61', H: '#f5f5f5', agua: '#cfe6f5', cobreClaro: '#dbeaf7', cobreHondo: '#1d5fae',
    cristalCu: '#7fb3e8', cristalBlanco: '#c9d2da', vidrio: '#dce8ee', balanza: '#e9e6df', pantalla: '#26303a', plato: '#b9c0c6',
    madera: '#8c6a4f', ambar: '#5e3a1e', tapa: '#2f3437', piseta: '#f4f4f0', boquilla: '#d9d3c7', plancha: '#d8d6d0', placa: '#44474d',
  };
  const VAR_TEXTO = { 'c-o': '#a95300', 'c-f': '#6b3dbd', 'c-i': '#07746e', 'c-h': '#c02a5c' };
  const RADIO = { Cu: 0.05, SO4: 0.075, Na: 0.055, Cl: 0.08, K: 0.065, NO3: 0.07, azucar: 0.1 };
  const fr = x => Math.max(0, Math.min(1, x));
  const mezclaHex = (a, b, p) => {
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = s => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * p);
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  };
  // Color del líquido: agua casi incolora; con sulfato de cobre, de azul pálido a azul hondo con la molaridad (1 M o más:
  // el más hondo).
  const colorLiquido = C => (C > 0 ? mezclaHex(OBJ.cobreClaro, OBJ.cobreHondo, fr(Math.sqrt(C / 0.8))) : OBJ.agua);
  const opacidadLiquido = C => (C > 0 ? 0.32 + 0.38 * fr(Math.sqrt(C)) : 0.2);

  // ---------- Formas del vidrio (unidades de la escena; el fondo del recipiente en y = 0) ----------
  const TAM = { vaso: { 600: [0.72, 1.55], 250: [0.55, 1.2], 100: [0.52, 1.15] }, jarra: { 1000: [0.8, 2.0] }, probeta: { 100: [0.19, 1.85] } };
  const LLENO = { vaso: 0.8, jarra: 0.82, probeta: 0.86 };       // la raya de su capacidad, en fracción de la altura
  const FONDO = { vaso: 0.04, jarra: 0.05, probeta: 0.16, matraz: 0.05 };
  // Matraz aforado de 250 mL: bulbo esférico de fondo plano y cuello largo con la marca.
  const MZ = { R: 0.66, yc: 0.62, rn: 0.12, alto: 2.45, marca: 1.85 };
  MZ.yCuello = MZ.yc + Math.sqrt(MZ.R * MZ.R - MZ.rn * MZ.rn);
  const medidas = rec => (rec.tipo === 'matraz' ? [MZ.R, MZ.alto] : TAM[rec.tipo][rec.cap]);
  // Radio interior a la altura y (desde el fondo del recipiente).
  function radioEn(rec, y) {
    if (rec.tipo !== 'matraz') return medidas(rec)[0] - 0.025;
    if (y >= MZ.yCuello) return MZ.rn - 0.02;
    const d = y - MZ.yc;
    return Math.max(MZ.rn, Math.sqrt(Math.max(0, MZ.R * MZ.R - d * d))) - 0.025;
  }
  // Tabla del volumen del matraz (en unidades³) desde el fondo hasta y: así el nivel sale del volumen de verdad.
  const TABLA_MZ = (() => {
    const out = [[FONDO.matraz, 0]], dy = 0.005;
    let v = 0;
    for (let y = FONDO.matraz; y < MZ.alto; y += dy) { const r = radioEn({ tipo: 'matraz' }, y + dy / 2); v += PI * r * r * dy; out.push([y + dy, v]); }
    return out;
  })();
  const volMZ = y => { let k = 0; while (k < TABLA_MZ.length - 1 && TABLA_MZ[k + 1][0] <= y) k++; const [y0, v0] = TABLA_MZ[k], s = TABLA_MZ[Math.min(k + 1, TABLA_MZ.length - 1)]; return s[0] > y0 ? v0 + (s[1] - v0) * (y - y0) / (s[0] - y0) : v0; };
  const VOL_MARCA = volMZ(MZ.marca);
  // Altura del líquido (desde el fondo del recipiente) con mL dentro.
  function nivel(rec, mL) {
    if (rec.tipo === 'matraz') {
      const meta = VOL_MARCA * Math.max(0, mL) / rec.cap;
      let lo = FONDO.matraz, hi = MZ.alto;
      for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (volMZ(mid) < meta) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    const [, H] = medidas(rec), yb = FONDO[rec.tipo];
    return yb + (Math.max(0, mL) / rec.cap) * (LLENO[rec.tipo] * H - yb);
  }
  const marcaDe = rec => (rec.tipo === 'matraz' ? MZ.marca : nivel(rec, rec.cap));

  // Dónde queda cada recipiente: en su sitio de la mesa o, si se vierte, subido e inclinado sobre el otro.
  function postura(rec, todos) {
    if (!rec.inclina && !rec.sube) return { x: rec.x, y: 0, z: rec.z, ang: 0 };
    const dest = todos.find(r => r.id === 'C'), lado = rec.x < dest.x ? 1 : -1, [R, H] = medidas(rec), [, HC] = medidas(dest);
    const ang = -lado * 1.22 * rec.inclina, c = Math.cos(ang), s = Math.sin(ang);
    const labio = [lado * R * c - H * s, lado * R * s + H * c];          // el pico, girado
    const meta = [dest.x - lado * 0.18, HC + 0.32];
    const p = Math.min(1, rec.inclina * 1.4);
    return { x: rec.x + (meta[0] - labio[0] - rec.x) * p, y: (meta[1] - labio[1]) * p, z: rec.z + (dest.z - rec.z) * p, ang };
  }
  // De coordenadas del recipiente (x, y, z locales, y desde su fondo) a la escena.
  const aEscena = (q, x, y, z) => { const c = Math.cos(q.ang), s = Math.sin(q.ang); return [q.x + x * c - y * s, q.y + x * s + y * c, q.z + z]; };
  // Dónde cae una bolita: sus coordenadas del líquido (x, z en el círculo unidad; w de 0 a 1) en la escena.
  function ubicar(p, rec, q) {
    // w es la fracción del volumen bajo la bolita (no de la altura): en el matraz, el cuello angosto lleva pocas.
    const yb = FONDO[rec.tipo], top = Math.max(yb + 0.06, nivel(rec, rec.mL)), y = Math.max(yb + 0.035, Math.min(top - 0.035, nivel(rec, p.w * rec.mL)));
    const r = radioEn(rec, y) * 0.94;
    return aEscena(q, p.x * r, y, p.z * r);
  }

  // Disposición de las tres moléculas de agua alrededor de un ion: el oxígeno (negativo) mira al catión; los
  // hidrógenos (positivos), al anión.
  const DIRS = [[0.94, 0.33, 0], [-0.47, 0.33, 0.82], [-0.47, 0.33, -0.82]];
  function aguaDe(p, pos, esc) {
    esc = esc || 1;
    const out = [], R = (RADIO[p.tipo] + 0.05) * esc, giro = (p.x * 7 + p.z * 5) % (2 * PI);
    DIRS.forEach(([a, b, c], k) => {
      const cs = Math.cos(giro), sn = Math.sin(giro), d = [a * cs - c * sn, b * (k ? -1 : 1), a * sn + c * cs];
      const o = [pos[0] + d[0] * R, pos[1] + d[1] * R, pos[2] + d[2] * R];
      const fuera = p.carga > 0 ? 1 : -1;                     // H hacia afuera del catión, hacia adentro del anión
      const perp = [-d[2], 0.4, d[0]];
      const a1 = 0.045 * esc, a2 = 0.04 * esc;
      const hs = [-1, 1].map(sg => [o[0] + fuera * d[0] * a1 + sg * perp[0] * a2, o[1] + fuera * d[1] * a1 + sg * perp[1] * a2, o[2] + fuera * d[2] * a1 + sg * perp[2] * a2]);
      if (fuera < 0) { const e = 0.05 * esc; o[0] += d[0] * e; o[1] += d[1] * e; o[2] += d[2] * e; }
      out.push({ o, hs });
    });
    return out;
  }

  const alt = d => d.alt || 'El banco del laboratorio.';

  // ---------- Respaldo plano (de frente) ----------
  function dibujar(d) {
    const e = d.escena, W = 320, H = 250, E = 52, cx = W / 2 - 4, cy = H - 30, k = x => Math.round(x * 10) / 10, out = [];
    const P = (x, y, z) => [cx + x * E + z * 0.2 * E, cy - y * E + z * 0.1 * E];
    out.push(`<rect x="0" y="${k(cy)}" width="${W}" height="${H - cy}" fill="${OBJ.plancha}" fill-opacity="0.5"/>`);
    e.recipientes.forEach((rec, i) => {
      const q = postura(rec, e.recipientes), [R, Hh] = medidas(rec), a = P(q.x - R, q.y + Hh, q.z), b = P(q.x + R, q.y, q.z), top = nivel(rec, rec.mL);
      const l = P(q.x - R, q.y + top, q.z), liq = `fill="${colorLiquido(rec.tinte)}" fill-opacity="${k(opacidadLiquido(rec.tinte) + 0.15)}"`;
      if (rec.tipo === 'matraz') {
        // Bulbo y cuello: el líquido se recorta con la misma forma.
        const c = P(q.x, q.y + MZ.yc, q.z), cu = P(q.x - MZ.rn, q.y + MZ.alto, q.z), cb = P(q.x + MZ.rn, q.y + MZ.yCuello, q.z), mk = P(q.x, q.y + MZ.marca, q.z);
        const forma = `<circle cx="${k(c[0])}" cy="${k(c[1])}" r="${k(MZ.R * E)}"/><rect x="${k(cu[0])}" y="${k(cu[1])}" width="${k(cb[0] - cu[0])}" height="${k(cb[1] - cu[1] + 4)}"/>`;
        out.push(`<clipPath id="s3d-m${i}">${forma}</clipPath>`);
        if (rec.mL > 0) out.push(`<rect clip-path="url(#s3d-m${i})" x="${k(c[0] - MZ.R * E)}" y="${k(l[1])}" width="${k(2 * MZ.R * E)}" height="${k(b[1] - l[1])}" ${liq}/>`);
        out.push(`<g fill="none" stroke="currentColor" stroke-opacity="0.5">${forma}<line x1="${k(cu[0] - 3)}" x2="${k(cb[0] + 3)}" y1="${k(mk[1])}" y2="${k(mk[1])}"/></g>`);
        return;
      }
      if (rec.mL > 0) out.push(`<rect x="${k(l[0])}" y="${k(l[1])}" width="${k(b[0] - a[0])}" height="${k(b[1] - l[1])}" ${liq}/>`);
      out.push(`<rect x="${k(a[0])}" y="${k(a[1])}" width="${k(b[0] - a[0])}" height="${k(b[1] - a[1])}" fill="none" stroke="currentColor" stroke-opacity="0.5" rx="4"/>`);
    });
    for (const p of e.particulas) {
      const rec = e.recipientes[p.rec], c = P(...ubicar(p, rec, postura(rec, e.recipientes)));
      out.push(`<circle cx="${k(c[0])}" cy="${k(c[1])}" r="${k(Math.max(2.2, RADIO[p.tipo] * E))}" fill="${OBJ[p.tipo]}" class="kit-${p.tipo}"/>`);
    }
    const rs = (d.rotulos || []).filter(r => r.texto);
    const txt = rs.map((r, i) => `<text x="10" y="${18 + i * 17}" font-size="13" font-weight="700" fill="${r.color ? `var(--${r.color}, ${VAR_TEXTO[r.color]})` : 'currentColor'}">${Kit.esc ? Kit.esc(r.texto) : r.texto.replace(/[<&]/g, '')}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}${txt}</svg>`;
  }

  // ---------- Texturas de lienzo (sin archivos): mayólica y veta de madera ----------
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  function texturas(T, oscuro) {
    const P = oscuro ? { azulejo: '#3a3346', fragua: '#2a2433', brillo: '#463e55', madera: '#9a7462', veta: '#7c5a4b' }
      : { azulejo: '#f4f3ee', fragua: '#cfd2cc', brillo: '#ffffff', madera: '#8c6a4f', veta: '#6e5039' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); return t; };
    // Mayólica: un azulejo cuadrado con su fragua y un brillo suave en la esquina.
    const azulejo = lienzo(64, 64, (g, w) => {
      g.fillStyle = P.fragua; g.fillRect(0, 0, w, w);
      g.fillStyle = P.azulejo; g.fillRect(2, 2, w - 4, w - 4);
      const gr = g.createLinearGradient(2, 2, w * 0.7, w * 0.7); gr.addColorStop(0, P.brillo); gr.addColorStop(1, P.azulejo);
      g.globalAlpha = 0.5; g.fillStyle = gr; g.fillRect(2, 2, w - 4, w - 4); g.globalAlpha = 1;
    });
    const veta = lienzo(256, 32, (g, w, h2) => {
      g.fillStyle = P.madera; g.fillRect(0, 0, w, h2);
      for (let i = 0; i < 8; i++) {
        g.strokeStyle = P.veta; g.globalAlpha = 0.5; g.lineWidth = 1.1; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 2 + i * 3.8 + 1.4 * Math.sin(x / 21 + i * 1.7); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    return { azulejo: rep => tex(azulejo, rep), veta: rep => tex(veta, rep) };
  }

  // ---------- En vivo ----------
  const vistaDe = d => d.vista || { giro: 16, inclinacion: 17 };
  const DIST = { matraz: 7.3, diluir: 7.9, mezclar: 8.8, 'sal-azucar': 6.0, saturar: 5.2, suero: 6.3 };
  const CENTROX = { matraz: 0.05, diluir: -0.55, mezclar: 0.12, 'sal-azucar': 0, saturar: -0.05, suero: -0.3 };
  const CENTRO = { matraz: 1.4, diluir: 1.05, mezclar: 1.35, 'sal-azucar': 0.75, saturar: 1.0, suero: 1.0 };
  // Las bolitas, más grandes donde hay pocas y se quiere ver el agua que rodea a cada ion (esquema).
  const ESCALA = { 'sal-azucar': 1.6, suero: 1.45, saturar: 1.0 };
  const forma = d => JSON.stringify([d.caso, d.m, (d.rotulos || []).map(r => [r.donde, r.color || ''])]);
  const sinBrillo = o => { const x = Object.assign({}, o); delete x.shininess; return x; };   // modo ahorro: Lambert no lo usa
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => DIST[d.caso] || 7.6,
    forma,
    construir(T, grupo, d, est, h) {
      const e = d.escena, oscuro = h.oscuro(), tx = texturas(T, oscuro), seg = h.SEG, V = (x, y, z) => new T.Vector3(x, y, z);
      const piv = new T.Group(); piv.userData = { pivote: true, fase: e.fase, caso: d.caso }; piv.position.set(-(CENTROX[d.caso] || 0), -(CENTRO[d.caso] || 1), 0); grupo.add(piv);
      const U = piv.userData, mat = (c, o) => h.material(c, h.ahorro && o ? sinBrillo(o) : o);
      const malla = (geo, m, x, y, z, padre) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); (padre || piv).add(o); return o; };
      const vid = o => mat(OBJ.vidrio, Object.assign({ transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }, o || {}));
      const sinToque = o => { o.raycast = () => {}; return o; };

      // El banco: mesada de mayólica, frente de madera, pared de azulejos y una repisa con frascos de reactivo.
      const ANCHO = 7.0, FONDO_M = 2.9;
      const brilloMay = { shininess: h.ahorro ? 0 : 60 };
      sinToque(malla(new T.PlaneGeometry(ANCHO, FONDO_M), new T.MeshPhongMaterial(Object.assign({ color: new T.Color('#ffffff'), map: tx.azulejo([ANCHO / 0.42, FONDO_M / 0.42]) }, brilloMay)), 0, 0, 0)).rotation.x = -PI / 2;
      sinToque(malla(new T.BoxGeometry(ANCHO, 0.32, FONDO_M), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.veta([3, 1]), shininess: h.ahorro ? 0 : 20 }), 0, -0.165, 0));
      const pared = sinToque(malla(new T.PlaneGeometry(ANCHO, 4.2), new T.MeshPhongMaterial(Object.assign({ color: new T.Color('#ffffff'), map: tx.azulejo([ANCHO / 0.42, 4.2 / 0.42]),
        emissive: new T.Color('#ffffff'), emissiveIntensity: oscuro ? 0.05 : 0.12 }, brilloMay)), 0, 2.1, -FONDO_M / 2));
      pared.name = 'pared';
      sinToque(malla(new T.BoxGeometry(3.4, 0.08, 0.42), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.veta([2, 1]) }), -1.4, 2.72, -FONDO_M / 2 + 0.22));
      [[-2.6, OBJ.ambar, 0.42], [-2.05, OBJ.piseta, 0.36], [-1.5, OBJ.ambar, 0.5], [-0.85, OBJ.vidrio, 0.4]].forEach(([x, c, alto], i) => {
        const fr2 = malla(new T.CylinderGeometry(0.17, 0.17, alto, 16), mat(c, c === OBJ.vidrio ? { transparent: true, opacity: 0.55 } : {}), x, 2.76 + alto / 2, -FONDO_M / 2 + 0.22);
        sinToque(fr2);
        sinToque(malla(new T.CylinderGeometry(0.09, 0.1, 0.1, 12), mat(i % 2 ? OBJ.tapa : OBJ.tapa), x, 2.76 + alto + 0.05, -FONDO_M / 2 + 0.22));
      });

      // Recipientes: el vidrio (lado y borde), las rayas, el líquido. Los que se vierten van dentro de un grupo que gira.
      U.recs = e.recipientes.map((rec, i) => {
        const g = new T.Group(); piv.add(g);
        const R = { g, rec, i };
        if (rec.tipo === 'matraz') {
          const prof = [];
          for (let y = 0; y <= MZ.alto + 1e-9; y += 0.05) prof.push(new T.Vector2(radioEn(rec, y) + 0.025, y));
          prof.unshift(new T.Vector2(0, 0));
          malla(new T.LatheGeometry(prof, seg), vid({ opacity: 0.24 }), 0, 0, 0, g);
          malla(new T.TorusGeometry(MZ.rn + 0.012, 0.02, 6, seg), mat(OBJ.vidrio), 0, MZ.alto, 0, g).rotation.x = PI / 2;
          R.marca = malla(new T.TorusGeometry(MZ.rn + 0.006, 0.012, 6, seg), mat(oscuro ? '#f2efe8' : '#ffffff'), 0, MZ.marca, 0, g);
          R.marca.rotation.x = PI / 2;
          malla(new T.CylinderGeometry(0.08, 0.1, 0.14, 12), mat('#e8e2d6'), 0, MZ.alto + 0.07, 0, g);   // tapón
          R.liq = malla(new T.BufferGeometry(), mat(OBJ.agua, { transparent: true, opacity: 0.3, depthWrite: false }), 0, 0, 0, g);
        } else {
          const [Rr, Hh] = medidas(rec), pico = rec.tipo === 'vaso';
          malla(new T.CylinderGeometry(Rr, Rr * (rec.tipo === 'jarra' ? 0.94 : 1), Hh, seg, 1, true), vid({ opacity: rec.tipo === 'jarra' ? 0.22 : 0.2 }), 0, Hh / 2, 0, g);
          malla(new T.CircleGeometry(Rr * (rec.tipo === 'jarra' ? 0.94 : 1), seg), vid({ opacity: 0.35 }), 0, 0.012, 0, g).rotation.x = -PI / 2;
          malla(new T.TorusGeometry(Rr, 0.022, 6, seg), mat(OBJ.vidrio), 0, Hh, 0, g).rotation.x = PI / 2;
          if (pico) { const pc = malla(new T.SphereGeometry(0.07, 8, 6, 0, PI), mat(OBJ.vidrio, { transparent: true, opacity: 0.6 }), -Rr, Hh, 0, g); pc.rotation.set(0, PI / 2, PI / 2); }
          if (rec.tipo === 'probeta') malla(new T.CylinderGeometry(0.36, 0.4, 0.12, 6), vid({ opacity: 0.45 }), 0, 0.06, 0, g);
          if (rec.tipo === 'jarra') { const asa = malla(new T.TorusGeometry(0.42, 0.06, 8, 16, PI), vid({ opacity: 0.5 }), Rr + 0.02, Hh * 0.55, 0, g); asa.rotation.z = -PI / 2; }
          // Rayas de graduación: una cada cuarto de la capacidad (blancas, del lado que mira a la cámara).
          const nR = 4, ray = new T.InstancedMesh(new T.BoxGeometry(0.18, 0.014, 0.01), mat(oscuro ? '#f2efe8' : '#ffffff'), nR), mm = new T.Matrix4();
          for (let k = 0; k < nR; k++) { mm.makeTranslation(-Rr * 0.35, nivel(rec, rec.cap * (k + 1) / nR), Rr * 0.94 + 0.012); ray.setMatrixAt(k, mm); }
          g.add(ray);
          R.liq = malla(new T.CylinderGeometry(1, 1, 1, seg), mat(OBJ.agua, { transparent: true, opacity: 0.3, depthWrite: false }), 0, 0, 0, g);
          R.sup = malla(new T.CircleGeometry(1, seg), mat(OBJ.agua, { transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0, g);
          R.sup.rotation.x = -PI / 2;
        }
        return R;
      });

      // Montones de sólido: un cono redondeado (los cristales), del color de su sal.
      U.montones = e.montones.map(mo => {
        const c = mo.soluto === 'CuSO4' ? OBJ.cristalCu : OBJ.cristalBlanco;
        const o = malla(new T.ConeGeometry(1, 1, 9, 1), mat(c, { flatShading: true }), 0, 0, 0);
        o.userData.mo = mo; return o;
      });

      // Balanza, vidrio de reloj y embudo (preparar en el matraz).
      if (e.balanza) {
        const b = e.balanza;
        malla(new T.BoxGeometry(1.3, 0.3, 1.15), mat(OBJ.balanza), b.x, 0.15, b.z);
        const pant = malla(new T.BoxGeometry(0.7, 0.22, 0.04), mat(OBJ.pantalla), b.x, 0.17, b.z + 0.58);
        pant.rotation.x = -0.25;
        malla(new T.CylinderGeometry(0.46, 0.46, 0.04, seg), mat(OBJ.plato, { shininess: 90 }), b.x, 0.33, b.z - 0.06);
        // El vidrio de reloj (un casquete) con su montón adentro: giran juntos al vaciarse.
        U.vidrio = new T.Group(); piv.add(U.vidrio);
        malla(new T.SphereGeometry(0.42, seg, 6, 0, 2 * PI, PI * 0.72, PI * 0.28), vid({ opacity: 0.5 }), 0, 0, 0, U.vidrio);
        U.balanza = b;
        // Espátula sobre la mesa.
        const esp = malla(new T.BoxGeometry(0.9, 0.012, 0.06), mat('#b7bdc3', { shininess: 90 }), b.x + 0.2, 0.008, b.z + 0.85); esp.rotation.y = 0.3;
        U.embudo = malla(new T.CylinderGeometry(0.34, 0.05, 0.38, 16, 1, true), vid({ opacity: 0.42 }), 0, 0, 0);
        U.caida = malla(new T.CylinderGeometry(0.035, 0.02, 1, 8), mat(OBJ.cristalCu, { transparent: true, opacity: 0.8 }), 0, 0, 0);
      }
      // Piseta: botella blanda con su boquilla curva y el chorro de agua.
      if (e.piseta) {
        const g = new T.Group(); piv.add(g);
        malla(new T.CylinderGeometry(0.26, 0.28, 0.85, 16), mat(OBJ.piseta, { transparent: true, opacity: 0.88 }), 0, 0.425, 0, g);
        malla(new T.CylinderGeometry(0.12, 0.14, 0.12, 12), mat(OBJ.boquilla), 0, 0.91, 0, g);
        const tubo = new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0, 0.95, 0), V(0, 1.4, 0), V(-0.42, 1.28, 0)), 10, 0.025, 6);
        malla(tubo, mat(OBJ.boquilla), 0, 0, 0, g);
        U.piseta = g;
        U.chorro = malla(new T.CylinderGeometry(0.022, 0.016, 1, 8), mat(OBJ.agua, { transparent: true, opacity: 0.75, depthWrite: false }), 0, 0, 0);
      }
      if (d.caso === 'mezclar') U.chorroV = malla(new T.CylinderGeometry(0.05, 0.035, 1, 10), mat(OBJ.agua, { transparent: true, opacity: 0.7, depthWrite: false }), 0, 0, 0);
      // Plancha calefactora y termómetro (saturar).
      if (e.T !== undefined) {
        const r0 = e.recipientes[0];
        malla(new T.BoxGeometry(1.35, 0.26, 1.35), mat(OBJ.plancha), r0.x, 0.13, r0.z);
        U.placa = malla(new T.CylinderGeometry(0.58, 0.58, 0.03, seg), new T.MeshPhongMaterial({ color: new T.Color(OBJ.placa), emissive: new T.Color('#ff5a1f'), emissiveIntensity: 0 }), r0.x, 0.275, r0.z);
        malla(new T.CylinderGeometry(0.07, 0.07, 0.05, 12), mat('#55585e'), r0.x + 0.45, 0.14, r0.z + 0.68).rotation.x = PI / 2;   // perilla
        U.elevar = 0.29;
        const tq = { x: r0.x + 0.18, z: r0.z - 0.12, y0: 0.29 + 0.12, y1: 0.29 + 1.75 };
        const termo = new T.Group(); termo.rotation.z = -0.18; termo.position.set(tq.x, 0, tq.z); piv.add(termo);
        malla(new T.CylinderGeometry(0.065, 0.065, tq.y1 - tq.y0, 10, 1, true), vid({ opacity: 0.5 }), 0, (tq.y0 + tq.y1) / 2, 0, termo);
        const carmin = h.varCss('--c-h', '#c02a5c');
        U.col = malla(new T.CylinderGeometry(0.036, 0.036, 1, 8), mat(carmin), 0, tq.y0, 0, termo);
        U.bulbo = malla(new T.SphereGeometry(0.085, 12, 8), mat(carmin), 0, tq.y0, 0, termo);
        U.termo = { g: termo, q: tq };
      }
      // Cuchara que revuelve y salero (sal en un litro).
      if (e.cuchara) {
        const r0 = e.recipientes[0], g = new T.Group(); g.position.set(r0.x, 0, r0.z); piv.add(g);
        const mango = malla(new T.CylinderGeometry(0.025, 0.025, 2.3, 8), mat('#b7bdc3', { shininess: 90 }), 0.3, 1.2, 0, g); mango.rotation.z = 0.12;
        malla(new T.SphereGeometry(0.1, 10, 6), mat('#b7bdc3', { shininess: 90 }), 0.42, 0.12, 0, g).scale.set(1, 0.35, 1.5);
        U.cuchara = g;
        malla(new T.CylinderGeometry(0.2, 0.22, 0.6, 16), mat(OBJ.vidrio, { transparent: true, opacity: 0.55 }), r0.x - 1.55, 0.3, r0.z + 0.35);
        malla(new T.CylinderGeometry(0.205, 0.2, 0.16, 16), mat('#b7bdc3', { shininess: 90 }), r0.x - 1.55, 0.68, r0.z + 0.35);
        malla(new T.CylinderGeometry(0.17, 0.19, 0.34, 16), mat(OBJ.cristalBlanco), r0.x - 1.55, 0.18, r0.z + 0.35);
      }

      // Bolitas: una malla instanciada con color por bolita; el agua que rodea a los iones, otras dos (O y H).
      const tot = d.maxParticulas || e.particulas.length, det = tot > 110 || h.ahorro ? 0 : 1;
      U.ip = new T.InstancedMesh(new T.IcosahedronGeometry(1, det), mat('#ffffff', { shininess: 70 }), Math.max(1, tot));
      U.ip.count = 0; piv.add(U.ip);
      const nAg = e.caso === 'sal-azucar' || e.caso === 'suero' ? 3 * tot : 0;     // la sal: cada ion con su agua
      // El azúcar: cada molécula, dos anillos de seis (glucosa y fructosa) unidos.
      if (e.caso === 'sal-azucar') { U.ia = new T.InstancedMesh(new T.TorusGeometry(1, 0.32, 6, 6), mat(OBJ.azucar), 2 * tot); U.ia.count = 0; piv.add(U.ia); }
      if (nAg) {
        U.io = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mat(OBJ.O), nAg); U.io.count = 0; piv.add(U.io);
        U.ih = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), mat(OBJ.H), 2 * nAg); U.ih.count = 0; piv.add(U.ih);
      }
      // Rótulos (texto real, del color de su variable).
      U.rot = (d.rotulos || []).map(r => ({ r, el: h.etiqueta(V(0, 0, 0), r.texto, r.color ? { color: r.color } : {}) }));
      SPEC.mover(T, grupo, d, est, h);
      return { aria: alt(d) };
    },
    mover(T, grupo, d, est, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv || piv.userData.caso !== d.caso) return false;
      const U = piv.userData, e = d.escena, V = (x, y, z) => new T.Vector3(x, y, z), mm = new T.Matrix4(), q0 = new T.Quaternion(), col = new T.Color();
      const elev = U.elevar || 0;
      const posturas = e.recipientes.map(rec => { const q = postura(rec, e.recipientes); q.y += elev; return q; });
      // Recipientes: postura, líquido y color.
      U.recs.forEach((R, i) => {
        const rec = e.recipientes[i], q = posturas[i], top = nivel(rec, rec.mL);
        R.g.position.set(q.x, q.y, q.z); R.g.rotation.set(0, 0, q.ang);
        const c = colorLiquido(rec.tinte), op = opacidadLiquido(rec.tinte);
        R.liq.material.color.set(c); R.liq.material.opacity = op;
        const hay = rec.mL > 0.5;
        R.liq.visible = hay;
        if (rec.tipo === 'matraz') {
          if (hay && Math.abs((R.top || 0) - top) > 1e-4) {
            const prof = [new T.Vector2(0, FONDO.matraz)];
            for (let y = FONDO.matraz; y < top; y += 0.04) prof.push(new T.Vector2(radioEn(rec, y), y));
            prof.push(new T.Vector2(radioEn(rec, top), top), new T.Vector2(0, top));
            R.liq.geometry.dispose(); R.liq.geometry = new T.LatheGeometry(prof, h.SEG); R.top = top;
          }
        } else {
          const yb = FONDO[rec.tipo], r = radioEn(rec, top) - 0.005, alto = Math.max(0.001, top - yb);
          R.liq.scale.set(r, alto, r); R.liq.position.y = yb + alto / 2;
          R.sup.visible = hay; R.sup.scale.set(r, r, 1); R.sup.position.y = top + 0.002;
          R.sup.material.color.set(c); R.sup.material.opacity = Math.min(0.9, op + 0.12);
        }
      });
      // Bolitas.
      const ps = e.particulas;
      if (ps.length > U.ip.instanceMatrix.count) return false;
      let no = 0, nh = 0, na = 0;
      const esc = ESCALA[e.caso] || 1;
      ps.forEach((p, i) => {
        const rec = e.recipientes[p.rec], pos = ubicar(p, rec, posturas[p.rec]), s = RADIO[p.tipo] * esc;
        if (p.tipo === 'azucar' && U.ia) {
          // Dos anillos inclinados, uno junto al otro; la molécula gira despacio sobre sí (sigue a su sitio).
          const ang = 6.28 * ((i * 0.618) % 1) + 0.6 * e.t, eje = V(Math.cos(ang), 0, Math.sin(ang)), r = s * 0.55;
          const qa = new T.Quaternion().setFromEuler(new T.Euler(1.1 + 0.3 * Math.sin(ang), ang, 0.4));
          for (const sg of [-1, 1]) { mm.compose(V(pos[0] + sg * eje.x * r * 1.6, pos[1] + sg * 0.02, pos[2] + sg * eje.z * r * 1.6), qa, V(r, r, r)); U.ia.setMatrixAt(na++, mm); }
          mm.compose(V(...pos), q0, V(0.0001, 0.0001, 0.0001)); U.ip.setMatrixAt(i, mm); U.ip.setColorAt(i, col.set(OBJ.azucar));
          return;
        }
        mm.compose(V(...pos), q0, V(s, s, s)); U.ip.setMatrixAt(i, mm); U.ip.setColorAt(i, col.set(OBJ[p.tipo]));
        if (U.io && p.agua > 0.02) {
          const k = p.agua;
          for (const w of aguaDe(p, pos, esc)) {
            const o = [pos[0] + (w.o[0] - pos[0]) * (0.6 + 0.4 * k), pos[1] + (w.o[1] - pos[1]) * (0.6 + 0.4 * k), pos[2] + (w.o[2] - pos[2]) * (0.6 + 0.4 * k)];
            mm.compose(V(...o), q0, V(0.036 * k * esc, 0.036 * k * esc, 0.036 * k * esc)); U.io.setMatrixAt(no++, mm);
            for (const hh of w.hs) { mm.compose(V(hh[0] + o[0] - w.o[0], hh[1] + o[1] - w.o[1], hh[2] + o[2] - w.o[2]), q0, V(0.022 * k * esc, 0.022 * k * esc, 0.022 * k * esc)); U.ih.setMatrixAt(nh++, mm); }
          }
        }
      });
      if (U.ia) { U.ia.count = na; U.ia.instanceMatrix.needsUpdate = true; }
      U.ip.count = ps.length; U.ip.instanceMatrix.needsUpdate = true; if (U.ip.instanceColor) U.ip.instanceColor.needsUpdate = true;
      if (U.io) { U.io.count = no; U.ih.count = nh; U.io.instanceMatrix.needsUpdate = true; U.ih.instanceMatrix.needsUpdate = true; }
      // Montones: un cono cuyo volumen sigue a los gramos (radio y alto ∝ raíz cúbica).
      const b = U.balanza, vd = e.vidrio;
      if (b && vd) {
        // El vidrio de reloj: de la balanza a la izquierda del embudo, inclinado al vaciarse; los cristales caen del borde.
        const m0 = e.recipientes[0], de = [b.x, 0.66, b.z - 0.06], a = [m0.x - 0.55, MZ.alto + 0.72, m0.z], p = vd.viaje;
        U.vidrio.position.set(de[0] + (a[0] - de[0]) * p, de[1] + (a[1] - de[1]) * p + 0.45 * Math.sin(PI * p), de[2] + (a[2] - de[2]) * p);
        U.vidrio.rotation.set(0, 0, -1.05 * vd.inclina);
        U.embudo.visible = e.embudo > 0.02; U.embudo.scale.set(e.embudo, e.embudo, e.embudo); U.embudo.position.set(m0.x, MZ.alto + 0.2, m0.z);
        U.caida.visible = !!vd.cae;
        if (vd.cae) {
          U.vidrio.updateMatrix();
          const labio = V(0.33, -0.27, 0).applyMatrix4(U.vidrio.matrix), fin = V(m0.x, MZ.alto + 0.3, m0.z), dir = new T.Vector3().subVectors(fin, labio);
          U.caida.position.copy(labio).addScaledVector(dir, 0.5); U.caida.scale.set(1, dir.length(), 1);
          U.caida.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
        }
      }
      U.montones.forEach(o => {
        const mo = e.montones.find(x => x.rec === o.userData.mo.rec) || { g: 0 }, s = Math.cbrt(Math.max(0, mo.g) / 20);
        o.visible = s > 0.02;
        if (!o.visible) return;
        if (mo.rec === 'vidrio') {
          if (o.parent !== U.vidrio) U.vidrio.add(o);
          const r = 0.24 * s, hgt = 0.17 * s;
          o.scale.set(r, hgt, r); o.position.set(0, -0.4 + hgt / 2, 0);
        } else {
          // Al fondo: un montoncito que, si crece, se vuelve una capa de cristales casi de pared a pared.
          const rec = e.recipientes[mo.rec], qq = posturas[mo.rec], R0 = radioEn(rec, FONDO[rec.tipo] + 0.05) * Math.min(0.88, 0.25 + 0.7 * s), hgt = Math.min(0.42, 0.05 + 0.2 * s);
          o.scale.set(R0, hgt, R0); const p = aEscena(qq, 0, FONDO[rec.tipo] + hgt / 2, 0); o.position.set(...p);
        }
      });
      // Piseta y su chorro.
      if (U.piseta) {
        const ps2 = e.piseta, rec = e.recipientes[ps2.rec], q = posturas[ps2.rec], boca = rec.tipo === 'matraz' ? MZ.alto : medidas(rec)[1];
        const radioBoca = rec.tipo === 'matraz' ? MZ.rn : medidas(rec)[0];
        // En reposo, al lado; al echar agua, inclinada con la punta de la boquilla justo sobre la boca.
        const ANG = 0.7, c = Math.cos(ANG), sn = Math.sin(ANG), tip = [-0.42 * c - 1.28 * sn, -0.42 * sn + 1.28 * c];
        const meta = [q.x + (rec.tipo === 'matraz' ? 0.02 : radioBoca * 0.45), q.y + boca + 0.28, q.z];
        const reposo = [q.x + radioBoca + 0.75, 0, q.z - 0.45], sobre = [meta[0] - tip[0], meta[1] - tip[1], meta[2]], p = ps2.pose;
        U.piseta.position.set(reposo[0] + (sobre[0] - reposo[0]) * p, reposo[1] + (sobre[1] - reposo[1]) * p + 0.3 * Math.sin(PI * p), reposo[2] + (sobre[2] - reposo[2]) * p);
        U.piseta.rotation.set(0, 0, ANG * p);
        const sale = ps2.activa && p > 0.95;
        U.chorro.visible = sale;
        if (sale) {
          U.piseta.updateMatrix();
          const punta = V(-0.42, 1.28, 0).applyMatrix4(U.piseta.matrix), fin = q.y + nivel(rec, rec.mL);
          const x = q.x + (rec.tipo === 'matraz' ? 0 : radioBoca * 0.45);
          const de = punta, a = V(x, Math.min(fin, punta.y - 0.05), q.z), dir = new T.Vector3().subVectors(a, de);
          U.chorro.position.copy(de).addScaledVector(dir, 0.5); U.chorro.scale.set(1, dir.length(), 1);
          U.chorro.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
        }
      }
      // Chorro del vaso que se vierte (mezclar).
      if (U.chorroV) {
        const ch = e.chorro;
        U.chorroV.visible = !!ch;
        if (ch) {
          const de = e.recipientes[ch.de], qa = posturas[ch.de], [R, H] = medidas(de), lado = de.x < e.recipientes[ch.a].x ? 1 : -1;
          const labio = aEscena(qa, lado * R, H, 0), dest = e.recipientes[ch.a], fin = posturas[ch.a].y + nivel(dest, dest.mL);
          const y0 = labio[1], y1 = fin; U.chorroV.position.set(labio[0], (y0 + y1) / 2, labio[2]); U.chorroV.scale.set(1, Math.max(0.01, y0 - y1), 1);
          U.chorroV.material.color.set(colorLiquido(de.tinte));
        }
      }
      // Cuchara que revuelve.
      if (U.cuchara) U.cuchara.rotation.y = e.cuchara.gira ? -2.4 * e.t : 0;
      // Plancha y termómetro.
      if (U.termo) {
        const Tt = e.T, f = fr((Tt - 10) / 50), q = U.termo.q, largo = (q.y1 - q.y0 - 0.1) * fr((Tt + 10) / 110);
        U.col.scale.y = Math.max(0.01, largo); U.col.position.y = q.y0 + largo / 2;
        U.placa.material.emissiveIntensity = h.ahorro ? 0 : 0.85 * f;
      }
      // Rótulos sobre su objeto.
      const off = piv.position, ancla = dnd => ancla0(dnd).add(off);
      const ancla0 = dnd => {
        const k = Number((dnd.match(/\d+$/) || [0])[0]), rec = e.recipientes[k], q = posturas[k];
        if (dnd === 'balanza') return V(b.x, 0.2, b.z + 0.62);
        if (dnd === 'termo') { const t = U.termo; return V(t.q.x + 0.38, t.q.y1 + 0.05, t.q.z); }
        const [R, H] = medidas(rec), alto = rec.tipo === 'matraz' ? MZ.alto + 0.4 : H + 0.32;
        // Con dos o tres vasos rotulados arriba, los rótulos se abren hacia afuera y el de la mezcla sube (22 dic 2026: a 360 px
        // «0,68 mol de iones» tapaba «0,058 mol de azúcar» y «B: 0,1 M», la molaridad de la mezcla).
        const abre = d.caso === 'sal-azucar' ? (k ? 0.55 : -0.55) : d.caso === 'mezclar' ? [-0.25, 0.4, 0][k] : 0;
        const sube = d.caso === 'mezclar' && k === 2 ? 0.45 : 0;
        if (dnd.startsWith('arriba')) return V(...aEscena(q, (e.piseta && e.piseta.rec === k && rec.tipo !== 'matraz' ? -R * 0.6 : 0) + abre, alto + sube, 0));
        if (dnd.startsWith('nivel')) return V(...aEscena(q, (rec.tipo === 'matraz' ? MZ.R : R) + 0.42, Math.max(0.2, nivel(rec, rec.mL)), 0));
        if (dnd.startsWith('dentro')) return V(...aEscena(q, -(rec.tipo === 'matraz' ? MZ.R : R) - 0.4, Math.max(0.25, nivel(rec, rec.mL) * 0.45), 0.2));
        if (dnd.startsWith('monton')) return V(...aEscena(q, 0, -0.18, R + 0.3));
        return V(q.x, q.y, q.z);
      };
      U.rot.forEach(({ r, el }, i) => {
        const nuevo = (d.rotulos || [])[i] || r;
        h.moverEtiqueta(el, ancla(nuevo.donde), nuevo.texto || '');
        el.style.visibility = nuevo.texto ? '' : 'hidden';
      });
      // Lo que se forma late una vez: la marca al enrasar, el vaso al terminar, el montón al disolverse todo.
      if (e.fase !== U.fase) {
        const antes = U.fase; U.fase = e.fase;
        const A = Kit.ambiente3d;
        if (A && A.pulso && !sinMovimiento() && antes) {
          const R0 = U.recs[e.caso === 'mezclar' ? 2 : e.caso === 'diluir' ? 1 : 0];
          if (e.fase === 'lista' || e.fase === 'todo') A.pulso(R0.marca || R0.liq);
        }
      }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-soluciones-3d', dibujar, alt, montar, nivel, radioEn, marcaDe, postura, ubicar, colorLiquido, OBJ, RADIO, MZ, forma, SPEC };
});
