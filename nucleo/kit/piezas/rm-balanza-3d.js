/*
 * Pieza «rm-balanza-3d» (Mesa 5, 17 dic 2026): la mesa de trabajo de «Cortes, pesadas y balanzas» en 3D. Sobre un banco de
 * madera, frente a un tablero de herramientas, pasa una de cinco cosas:
 *   varilla  una varilla marcada a lápiz que una sierra corta de izquierda a derecha; los trozos se separan y en el banco
 *            queda una marca violeta por corte (la huella: se cuentan los cortes al lado de los trozos)
 *   aro      un aro echado en el banco que una tijera corta; el primer corte solo lo abre (sigue en una pieza)
 *   estacas  una cerca en línea y otra en ronda, con los mismos tramos; un mazo planta las estacas de las dos a la vez
 *   falsa    una balanza de dos platillos con monedas; en cada pesada van tres grupos (dos platillos y la bandeja), la
 *            balanza se inclina y se asienta, y las monedas que ya no son sospechosas se apartan en gris
 *   pesas    la misma balanza con un saco y las pesas de 1, 3 y 9 kg, que van una a una a su platillo
 * Se gira con el dedo; la sierra, la tijera y el mazo se arrastran (manija 'herramienta', nucleo/kit/vivo3d.js).
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
 *
 * Afirmación de la figura: lo que se ve es lo que da el motor (plantillas/cortes-pesadas/motor.js, escenaMesa): cuántos
 * cortes van y dónde, cuántas piezas quedan, cuántas estacas, qué monedas van en cada platillo, cuáles siguen sospechosas,
 * dónde va cada pesa y cuántos grados se inclina el brazo (inclinacion). La pieza no cuenta ni pesa nada: dibuja.
 *
 * datos = escenaMesa(…) + { alt, medidas: { varilla, aro, linea, ronda } }  (medidas: largo de la varilla, radio del aro,
 *   largo de la línea y radio de la ronda, en unidades de la escena; las comparte con el arrastre de la mesa)
 * Colores (los papeles de la unidad): lo pedido en violeta (c-f: los cortes, las pesadas, las estacas que se cuentan y la
 * moneda hallada), el primer dato en naranja (c-o: las monedas N y el saco), las pesas en turquesa (c-i), los trozos en
 * la tinta. La madera, el metal y el tablero son neutros (no llevan color de variable).
 *
 * Vida (docs/3d.md §7): el brazo de la balanza oscila y se asienta como uno de verdad (un resorte poco amortiguado: es
 * la física de la balanza, no un adorno); monedas, pesas, trozos y herramientas viajan con «asentar»; cada corte baja la
 * sierra o cierra la tijera y suelta aserrín; cada estaca cae y se asienta; al hallar la falsa o equilibrar, late; al
 * lograr un reto salen chispas. Con movimiento reducido o en modo ahorro, todo llega a su lugar de una vez.
 *
 * Respaldo (dibujar): la misma escena de frente, en SVG.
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
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const n2 = x => Math.round(x * 100) / 100;
  const MED = { varilla: 3.2, aro: 1.2, aroZ: 0.15, linea: 3.4, ronda: 0.95 };
  const medidas = d => Object.assign({}, MED, d.medidas || {});
  const alt = d => d.alt || 'Mesa de trabajo de cortes y pesadas.';
  const VAR = { f: 'var(--c-f, #6b3dbd)', o: 'var(--c-o, #a95300)', i: 'var(--c-i, #07746e)', tenue: 'var(--tenue, #8a8296)' };
  const balanza = d => d.caso === 'falsa' || d.caso === 'pesas';

  // ---------- Respaldo plano: de frente ----------
  function svgCortes(d) {
    const n = d.n, W = 260, x0 = 30, y = 120, cortes = d.cortes || [];
    const parte = [];
    if (d.caso === 'varilla') {
      // trozos con un hueco en cada corte hecho; marcas a lápiz en los que faltan
      const b = [0, ...cortes, 1];
      for (let k = 0; k + 1 < b.length; k++) parte.push(`<rect x="${n2(x0 + W * b[k] + (k ? 3 : 0))}" y="${y}" width="${n2(W * (b[k + 1] - b[k]) - (k ? 3 : 0) - (k + 2 < b.length ? 3 : 0))}" height="16" rx="2" fill="#c9a27a" stroke="currentColor" stroke-width="1.5"/>`);
      for (let k = 1; k < n; k++) if (!cortes.some(c => Math.abs(c - k / n) < 1e-6)) parte.push(`<line x1="${n2(x0 + W * k / n)}" y1="${y}" x2="${n2(x0 + W * k / n)}" y2="${y + 16}" stroke="currentColor" stroke-opacity="0.5"/>`);
      cortes.forEach(c => parte.push(`<rect class="kit-corte" x="${n2(x0 + W * c - 2)}" y="${y + 26}" width="4" height="12" fill="${VAR.f}"/>`));
      parte.push(`<text x="160" y="${y + 62}" text-anchor="middle" font-size="15" font-weight="700" fill="${VAR.f}">c = ${cortes.length} de ${d.cortesTotal} ${d.cortesTotal === 1 ? 'corte' : 'cortes'}</text>`);
      parte.push(`<text x="160" y="${y - 14}" text-anchor="middle" font-size="15" fill="currentColor">${d.piezas} ${d.piezas === 1 ? 'trozo' : 'trozos'}</text>`);
    } else {
      const cx = 160, cy = 115, R = 70;
      const p = a => [n2(cx + R * Math.cos(a)), n2(cy - R * Math.sin(a))];
      for (let k = 0; k < n; k++) {
        const a0 = 2 * Math.PI * k / n + (cortes.some(c => Math.abs(c - k / n) < 1e-6) ? 0.05 : 0);
        const a1 = 2 * Math.PI * (k + 1) / n - (cortes.some(c => Math.abs(c - ((k + 1) % n) / n) < 1e-6) ? 0.05 : 0);
        const [xa, ya] = p(a0), [xb, yb] = p(a1);
        parte.push(`<path d="M${xa} ${ya} A${R} ${R} 0 0 0 ${xb} ${yb}" fill="none" stroke="#c9a27a" stroke-width="9" stroke-linecap="butt"/>`);
      }
      cortes.forEach(c => { const [x, yy] = p(2 * Math.PI * c); parte.push(`<circle class="kit-corte" cx="${x}" cy="${yy}" r="5" fill="${VAR.f}"/>`); });
      parte.push(`<text x="160" y="${cy + 4}" text-anchor="middle" font-size="15" fill="currentColor">${d.piezas} ${d.piezas === 1 ? 'trozo' : 'trozos'}</text>`);
      parte.push(`<text x="160" y="214" text-anchor="middle" font-size="15" font-weight="700" fill="${VAR.f}">c = ${cortes.length} de ${d.cortesTotal} ${d.cortesTotal === 1 ? 'corte' : 'cortes'}</text>`);
    }
    return parte.join('');
  }
  function svgEstacas(d) {
    const parte = [], n = d.n;
    for (let k = 0; k <= n; k++) { const x = n2(30 + 260 * k / n), on = k < d.abierta.plantadas;
      parte.push(`<rect class="${on ? 'kit-estaca' : ''}" x="${n2(x - 3)}" y="40" width="6" height="26" fill="${on ? '#8b6446' : 'none'}" stroke="currentColor" stroke-opacity="${on ? 1 : 0.3}"/>`); }
    parte.push(`<text x="160" y="90" text-anchor="middle" font-size="15" font-weight="700" fill="${VAR.f}">línea: ${d.abierta.plantadas} de ${d.abierta.total} estacas</text>`);
    for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n, x = n2(160 + 60 * Math.cos(a)), y = n2(160 - 45 * Math.sin(a)), on = k < d.cerrada.plantadas;
      parte.push(`<rect class="${on ? 'kit-estaca' : ''}" x="${n2(x - 3)}" y="${n2(y - 13)}" width="6" height="26" fill="${on ? '#8b6446' : 'none'}" stroke="currentColor" stroke-opacity="${on ? 1 : 0.3}"/>`); }
    parte.push(`<text x="160" y="232" text-anchor="middle" font-size="15" font-weight="700" fill="${VAR.f}">cerco: ${d.cerrada.plantadas} de ${d.cerrada.total} estacas</text>`);
    return parte.join('');
  }
  function svgBalanza(d) {
    const g = d.grados || 0, cx = 160, py = 60, L = 100, H = 70, c = Math.cos(rad(g)), s = Math.sin(rad(g));
    const iz = [cx - L * c, py + L * s], de = [cx + L * c, py - L * s];
    const parte = [`<line x1="${cx}" y1="${py}" x2="${cx}" y2="230" stroke="currentColor" stroke-width="5"/>`,
      `<line class="kit-brazo" data-grados="${g}" x1="${n2(iz[0])}" y1="${n2(iz[1])}" x2="${n2(de[0])}" y2="${n2(de[1])}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`];
    for (const [x, y] of [iz, de]) parte.push(`<line x1="${n2(x)}" y1="${n2(y)}" x2="${n2(x)}" y2="${n2(y + H)}" stroke="currentColor" stroke-opacity="0.5"/><path d="M${n2(x - 40)} ${n2(y + H)} Q${n2(x)} ${n2(y + H + 18)} ${n2(x + 40)} ${n2(y + H)} Z" fill="#b8a27c" stroke="currentColor"/>`);
    if (d.caso === 'falsa') {
      const sos = new Set(d.sospechosas || []), col = m => (d.fase === 'fin' && m === d.encontrada ? VAR.f : sos.has(m) ? VAR.o : VAR.tenue);
      const enIz = d.izquierda || [], enDe = d.derecha || [], fuera = d.fuera || [];
      parte.push(enIz.map((m, k) => `<circle class="kit-moneda" data-m="${m}" cx="${n2(iz[0] - 30 + (k % 6) * 12)}" cy="${n2(iz[1] + H - 6 - Math.floor(k / 6) * 12)}" r="5.5" fill="${col(m)}"/>`).join(''));
      parte.push(enDe.map((m, k) => `<circle class="kit-moneda" data-m="${m}" cx="${n2(de[0] - 30 + (k % 6) * 12)}" cy="${n2(de[1] + H - 6 - Math.floor(k / 6) * 12)}" r="5.5" fill="${col(m)}"/>`).join(''));
      parte.push(fuera.map((m, k) => `<circle class="kit-moneda" data-m="${m}" cx="${n2(120 + (k % 7) * 12)}" cy="${n2(250 - Math.floor(k / 7) * 12)}" r="5.5" fill="${col(m)}"/>`).join(''));
      if (d.fase === 'fin') parte.push(`<circle class="kit-moneda" data-m="${d.encontrada}" cx="160" cy="250" r="8" fill="${VAR.f}"/>`);
      parte.push(`<text x="160" y="24" text-anchor="middle" font-size="15" font-weight="700" fill="${VAR.f}">${d.fase === 'fin' ? `la falsa: n.º ${d.encontrada}, en ${d.pesadasTotal} ${d.pesadasTotal === 1 ? 'pesada' : 'pesadas'}` : `pesada ${d.pesada + 1} de ${d.pesadasTotal}`}</text>`);
    } else {
      const k = Math.cbrt(d.n / 9);
      parte.push(`<path class="kit-saco" d="M${n2(iz[0] - 26 * k)} ${n2(iz[1] + H)} Q${n2(iz[0] - 30 * k)} ${n2(iz[1] + H - 40 * k)} ${n2(iz[0])} ${n2(iz[1] + H - 44 * k)} Q${n2(iz[0] + 30 * k)} ${n2(iz[1] + H - 40 * k)} ${n2(iz[0] + 26 * k)} ${n2(iz[1] + H)} Z" fill="${VAR.o}"/>`);
      parte.push(`<text x="${n2(iz[0])}" y="${n2(iz[1] + H - 50 * k)}" text-anchor="middle" font-size="14" font-weight="700" fill="${VAR.o}">${d.n} kg</text>`);
      const lugar = v => (d.enJunto.includes(v) ? 'junto' : d.enOtro.includes(v) ? 'otro' : 'mesa');
      [1, 3, 9].forEach((v, j) => {
        const l = lugar(v), r = 6 * Math.cbrt(v);
        const [x, y] = l === 'junto' ? [iz[0] + 22 + j * 8, iz[1] + H - r] : l === 'otro' ? [de[0] - 20 + j * 18, de[1] + H - r] : [110 + j * 50, 250 - r];
        parte.push(`<rect class="kit-pesa" data-pesa="${v}" data-lugar="${l}" x="${n2(x - r)}" y="${n2(y - r)}" width="${n2(2 * r)}" height="${n2(2 * r)}" rx="3" fill="${VAR.i}"/>`);
        parte.push(`<text x="${n2(x)}" y="${n2(y - r - 3)}" text-anchor="middle" font-size="12" font-weight="700" fill="${VAR.i}">${v}</text>`);
      });
    }
    return parte.join('');
  }
  function dibujar(d) {
    const cuerpo = balanza(d) ? svgBalanza(d) : d.caso === 'estacas' ? svgEstacas(d) : svgCortes(d);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 270" width="320" height="270" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g class="kit-objeto" data-objeto="mesa de trabajo" data-prueba="si">${cuerpo}</g></svg>`;
  }

  // ---------- En vivo ----------
  // Medidas de la escena (unidades de three.js): banco, balanza, monedas.
  // Cara de arriba del banco: más abajo con la balanza (que es alta); con lo que va echado en el banco, más arriba, para
  // que la cámara (que mira al origen) lo vea de cerca. Una sola escena por lienzo: construir la fija.
  let Y0 = -1.2;
  const PIV = 0.95, BRAZO = 1.45, CUELGA = 1.05, RPLAT = 0.6;
  const RMON = 0.15, HMON = 0.055;
  const BALANCEO = { rigidez: 55, amortiguacion: 3.6 };    // ζ ≈ 0,24: oscila unas veces y se asienta (≈ 2 s)
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forma = d => JSON.stringify([d.caso, d.n]);
  // Dónde queda el platillo (centro de su fondo) con el brazo a «g» grados (positivo: baja la izquierda).
  const platillo = (lado, g) => { const a = rad(g); return { x: lado * BRAZO * Math.cos(a), y: PIV + lado * BRAZO * Math.sin(a) - CUELGA, xe: lado * BRAZO * Math.cos(a), ye: PIV + lado * BRAZO * Math.sin(a) }; };
  // Lugar k de una pila: centro y seis alrededor, en pisos.
  const HEX = [[0, 0], ...Array.from({ length: 6 }, (_, k) => [0.32 * Math.cos(k * Math.PI / 3), 0.32 * Math.sin(k * Math.PI / 3)])];
  const enPila = k => ({ dx: HEX[k % 7][0], dz: HEX[k % 7][1], piso: Math.floor(k / 7) });

  function lienzo(w, h2, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; }
  function texturas(T, oscuro) {
    const P = oscuro ? { madera: '#6d4f3e', veta: '#5a3f31', luz: '#7f604d', tablero: '#34465c', hueco: '#243244', borde: '#3d5168' }
      : { madera: '#c79a6e', veta: '#ad7f55', luz: '#d8b089', tablero: '#a9c0d6', hueco: '#7f97ae', borde: '#b8cde0' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
    const veta = lienzo(256, 64, (g, w, h2) => {
      g.fillStyle = P.madera; g.fillRect(0, 0, w, h2);
      for (let k = 0; k < 14; k++) { g.strokeStyle = k % 4 ? P.veta : P.luz; g.globalAlpha = 0.5; g.lineWidth = k % 4 ? 1.4 : 2; g.beginPath();
        const y = 3 + k * 4.4; g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 1.6 * Math.sin(x / 37 + k)); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = P.veta; g.fillRect(0, 31, w, 1.2);      // junta entre dos tablones
    });
    // El tablero de herramientas: huecos en fila, como un tablero perforado de taller.
    const tablero = lienzo(64, 64, (g, w, h2) => {
      g.fillStyle = P.tablero; g.fillRect(0, 0, w, h2);
      g.fillStyle = P.borde; g.fillRect(0, 0, w, 2);
      g.fillStyle = P.hueco; for (const [x, y] of [[16, 16], [48, 16], [16, 48], [48, 48]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 2 * Math.PI); g.fill(); }
    });
    const chispa = lienzo(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
    return { veta: rep => tex(veta, rep), tablero: rep => tex(tablero, rep), chispa: tex(chispa) };
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => (balanza(d) ? { giro: -14, inclinacion: 10 } : d.caso === 'estacas' ? { giro: -10, inclinacion: 36 } : { giro: -8, inclinacion: 38 }),
    clave: d => d.caso,
    distancia: d => (balanza(d) ? 8.4 : d.caso === 'estacas' ? 7.4 : d.caso === 'aro' ? 6.6 : 7.0), distMin: 3.5, distMax: 15,
    forma,
    construir(T, grupo, d, e, h) {
      Y0 = balanza(d) ? -1.2 : -0.5;
      const oscuro = h.oscuro(), M = medidas(d), est = this.est || {};
      const col = { f: h.varCss('--c-f', '#6b3dbd'), o: h.varCss('--c-o', '#a95300'), i: h.varCss('--c-i', '#07746e'), tinta: h.varCss('--ink', '#2d2340') };
      const gris = oscuro ? '#5d556b' : '#8f879b', metal = oscuro ? '#9aa1ab' : '#aab2bb', laton = oscuro ? '#b59a5e' : '#c7a861';
      const tx = texturas(T, oscuro);
      const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
      const vivos = { caso: d.caso, d, h, T, quieto: !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function', partes: [], col, gris };
      grupo.userData.vivos = vivos; est.grupo = grupo;
      const manijas = [];
      // El banco (dos tablones de madera) y el tablero de herramientas detrás.
      const madera = (rep, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color('#ffffff'), map: tx.veta(rep), shininess: h.ahorro ? 0 : 26, specular: new T.Color('#3a2a22') }, o || {}));
      const banco = sinToque(new T.Mesh(new T.BoxGeometry(6.8, 0.3, 3.8), madera([2, 2])));
      banco.position.set(0, Y0 - 0.15, 0.2); grupo.add(banco);
      const pared = sinToque(new T.Mesh(new T.PlaneGeometry(10, 6.5), new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: tx.tablero([16, 10.4]) })));
      pared.position.set(0, Y0 + 2.6, -1.75); grupo.add(pared);
      // Una regla de carpintero clavada en el tablero (marco del tema: medir y partir).
      const regla = sinToque(new T.Mesh(new T.BoxGeometry(3.2, 0.16, 0.03), new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#8e8466' : '#e8d9a8'), shininess: 30 })));
      regla.position.set(-1.2, Y0 + 3.0, -1.72); regla.rotation.z = 0.04; grupo.add(regla);

      // Partículas breves: aserrín, polvo y chispas (una sola nube que se reusa).
      if (!vivos.quieto) {
        const np = 24, geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(np * 3), 3));
        vivos.nube = sinToque(new T.Points(geo, new T.PointsMaterial({ map: tx.chispa, color: new T.Color('#e9c99b'), size: 0.16, transparent: true, opacity: 0, depthWrite: false })));
        vivos.nube.visible = false; vivos.nube.renderOrder = 3;
        vivos.nube.userData.dir = Array.from({ length: np }, (_, k) => { const a = 2 * Math.PI * k / np + 0.4 * Math.sin(5 * k); return [Math.cos(a), 0.6 + 0.8 * ((k * 37) % 11) / 11, Math.sin(a)]; });
        grupo.add(vivos.nube);
      }

      if (balanza(d)) armarBalanza(T, grupo, d, h, vivos, { metal, laton, col, gris });
      if (d.caso === 'falsa') armarMonedas(T, grupo, d, h, vivos);
      if (d.caso === 'pesas') armarPesas(T, grupo, d, h, vivos);
      if (d.caso === 'varilla') armarVarilla(T, grupo, d, h, vivos, M, madera, metal, manijas);
      if (d.caso === 'aro') armarAro(T, grupo, d, h, vivos, M, madera, metal, manijas);
      if (d.caso === 'estacas') armarEstacas(T, grupo, d, h, vivos, M, madera, metal, manijas);
      actualizar(vivos, d, true);
      pintar(vivos);
      if (!vivos.quieto) andar(vivos);
      return { manijas, tocables: vivos.tocables || [], aria: alt(d) };
    },
    tocar: o => (o && o.userData.dice) || '',
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos;
      if (!vivos || vivos.caso !== d.caso) return false;
      vivos.h = h; vivos.T = T;
      actualizar(vivos, d, false);
      if (vivos.quieto) pintar(vivos); else andar(vivos);
      return true;
    },
  };

  // ---------- Armado de cada caso ----------
  function armarBalanza(T, grupo, d, h, vivos, c) {
    const met = h.material(c.metal), lat = new T.MeshPhongMaterial({ color: new T.Color(c.laton), shininess: h.ahorro ? 0 : 80, specular: new T.Color('#fff2cc') });
    const base = new T.Mesh(new T.BoxGeometry(1.1, 0.14, 0.62), lat); base.position.set(0, Y0 + 0.07, 0); grupo.add(base);
    const col = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, PIV - Y0, h.SEG), met); col.position.set(0, (PIV + Y0) / 2, 0); grupo.add(col);
    // La escala del fiel: un arco fijo arriba del eje, con su raya del cero.
    const escala = new T.Mesh(new T.TorusGeometry(0.62, 0.012, 6, h.SEG, rad(40)), h.material(c.col.tinta));
    escala.rotation.z = rad(70); escala.position.set(0, PIV, 0.06); grupo.add(escala);
    const cero = new T.Mesh(new T.BoxGeometry(0.02, 0.1, 0.02), h.material(c.col.tinta)); cero.position.set(0, PIV + 0.62, 0.06); grupo.add(cero);
    const brazo = new T.Group(); brazo.position.set(0, PIV, 0); grupo.add(brazo);
    const viga = new T.Mesh(new T.BoxGeometry(2 * BRAZO + 0.1, 0.07, 0.09), lat); brazo.add(viga);
    const fiel = new T.Mesh(new T.ConeGeometry(0.035, 0.56, 8), met); fiel.position.y = 0.3; brazo.add(fiel);
    const eje = new T.Mesh(new T.SphereGeometry(0.08, h.SEG, h.SEG / 2), lat); grupo.add(eje); eje.position.set(0, PIV, 0);
    vivos.brazo = brazo; vivos.eje = eje;
    vivos.plat = [-1, 1].map(lado => {
      const g = new T.Group(); grupo.add(g);
      const fondo = new T.Mesh(new T.CylinderGeometry(RPLAT, RPLAT * 0.86, 0.06, h.SEG * 2), lat); g.add(fondo);
      const borde = new T.Mesh(new T.TorusGeometry(RPLAT, 0.025, 6, h.SEG * 2), lat); borde.rotation.x = Math.PI / 2; borde.position.y = 0.03; g.add(borde);
      return { lado, g };
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(12 * 3), 3));
    vivos.cuerdas = sinToqueL(new T.LineSegments(geo, new T.LineBasicMaterial({ color: new T.Color(c.metal) })));
    grupo.add(vivos.cuerdas);
    vivos.g = { x: d.grados || 0, v: 0 };
    vivos.etqEstado = h.etiqueta(new T.Vector3(0, PIV + 0.95, 0), '');
  }
  function sinToqueL(m) { m.raycast = () => {}; return m; }

  function armarMonedas(T, grupo, d, h, vivos) {
    const n = d.n, geo = new T.CylinderGeometry(RMON, RMON, HMON, h.SEG);
    const mat = new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), shininess: h.ahorro ? 0 : 90, specular: new T.Color('#fff1d6') });
    const im = new T.InstancedMesh(geo, mat, n); grupo.add(im);
    vivos.monedas = im; vivos.obj = new T.Object3D();
    vivos.mon = Array.from({ length: n }, (_, k) => {
      // Llegan cayendo sobre la bandeja (si hay movimiento); después cada una va a su lugar.
      const p0 = { x: -1.2 + (k % 10) * 0.26, y: Y0 + 0.9 + 0.05 * Math.floor(k / 10), z: 1.3 - 0.26 * Math.floor(k / 10) };
      return { x: Object.assign({}, p0), v: { x: 0, y: 0, z: 0 }, meta: Object.assign({}, p0), color: '' };
    });
    vivos.etqG = ['', '', ''].map(() => h.etiqueta(new T.Vector3(0, 0, 0), ''));
    vivos.etqPesada = h.etiqueta(new T.Vector3(-2.2, PIV + 0.55, -0.4), '', { color: 'c-f' });
    vivos.etqFalsa = h.etiqueta(new T.Vector3(0, 0, 0), '', { color: 'c-f' });
  }
  const PESAS = [1, 3, 9];
  const rPesa = v => 0.085 * Math.cbrt(v);
  function armarPesas(T, grupo, d, h, vivos) {
    const c = vivos.col;
    // El saco: un torno con la boca atada (cordel en tinta). Su tamaño crece con la raíz cúbica de los kilos.
    const k = 0.62 * Math.cbrt(d.n / 9) + 0.18;
    const perfil = [[0.001, 0], [0.34, 0.01], [0.42, 0.1], [0.44, 0.32], [0.41, 0.52], [0.33, 0.68], [0.16, 0.79], [0.1, 0.83], [0.17, 0.95], [0.001, 0.97]]
      .map(([r, y]) => new T.Vector2(r * k, y * k));
    const saco = new T.Mesh(new T.LatheGeometry(perfil, h.SEG), new T.MeshPhongMaterial({ color: new T.Color(c.o), shininess: h.ahorro ? 0 : 12 }));
    const nudo = new T.Mesh(new T.TorusGeometry(0.075 * k, 0.018, 6, h.SEG), h.material(c.tinta)); nudo.rotation.x = Math.PI / 2; nudo.position.y = 0.82 * k; saco.add(nudo);
    saco.userData.dice = `El saco pesa ${d.n} kg.`;
    grupo.add(saco); vivos.saco = { m: saco, alto: 0.97 * k };
    vivos.etqSaco = h.etiqueta(new T.Vector3(0, 0, 0), `${d.n} kg`, { color: 'c-o' });
    const lat = new T.MeshPhongMaterial({ color: new T.Color(c.i), shininess: h.ahorro ? 0 : 70, specular: new T.Color('#e8fffb') });
    vivos.pesas = PESAS.map((v, j) => {
      const r = rPesa(v), g = new T.Group();
      const cuerpo = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, 1.25 * r, h.SEG), lat); cuerpo.position.y = 0.625 * r; g.add(cuerpo);
      const perilla = new T.Mesh(new T.SphereGeometry(0.42 * r, h.SEG, h.SEG / 2), lat); perilla.position.y = 1.25 * r + 0.3 * r; g.add(perilla);
      g.userData.dice = `Pesa de ${v} kg.`; grupo.add(g);
      const p0 = mesaPesa(j);
      return { v, g, alto: 1.7 * r, x: Object.assign({}, p0), vel: { x: 0, y: 0, z: 0 }, meta: Object.assign({}, p0),
        etq: h.etiqueta(new T.Vector3(p0.x, p0.y + 1.9 * r, p0.z), `${v} kg`, { color: 'c-i' }) };
    });
    vivos.tocables = [saco, ...vivos.pesas.map(p => p.g)];
  }
  const mesaPesa = j => ({ x: -0.95 + 0.95 * j, y: Y0, z: 1.15 });

  function armarVarilla(T, grupo, d, h, vivos, M, madera, metal, manijas) {
    const n = d.n, W = M.varilla, tr = W / n, yv = Y0 + 0.08, zv = 0.25;
    const im = new T.InstancedMesh(new T.BoxGeometry(tr, 0.14, 0.18), madera([0.4, 0.25], { color: new T.Color('#f2dcc0') }), n); grupo.add(im);
    vivos.trozos = { im, n, tr, yv, zv, W, x: Array.from({ length: n }, (_, k) => -W / 2 + (k + 0.5) * tr), v: new Array(n).fill(0), meta: [] };
    // Marcas a lápiz donde van los cortes, y la huella violeta en el banco por cada corte hecho.
    vivos.lapiz = new T.InstancedMesh(new T.BoxGeometry(0.018, 0.005, 0.19), h.material(vivos.col.tinta), Math.max(1, n - 1)); grupo.add(vivos.lapiz);
    vivos.huella = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.012, 0.28), new T.MeshBasicMaterial({ color: new T.Color(vivos.col.f) }), Math.max(1, n - 1)); grupo.add(vivos.huella);
    vivos.herr = sierra(T, h, metal, madera); grupo.add(vivos.herr.g); manijas.push(vivos.herr.g);
    vivos.etqC = h.etiqueta(new T.Vector3(0, 0, 0), '', { color: 'c-f' });
    vivos.etqN = h.etiqueta(new T.Vector3(0, yv - 0.05, zv + 0.75), '');
  }
  function sierra(T, h, metal, madera) {
    const g = new T.Group();
    const hoja = new T.Mesh(new T.BoxGeometry(0.9, 0.28, 0.012), new T.MeshPhongMaterial({ color: new T.Color(metal), shininess: h.ahorro ? 0 : 110, specular: new T.Color('#ffffff') }));
    hoja.position.set(0.25, 0.18, 0); g.add(hoja);
    const dientes = new T.Mesh(new T.BoxGeometry(0.9, 0.03, 0.016), h.material('#6f7882')); dientes.position.set(0.25, 0.045, 0); g.add(dientes);
    const mango = new T.Mesh(new T.BoxGeometry(0.26, 0.3, 0.08), madera([0.3, 0.3], { color: new T.Color('#8a5a3c') })); mango.position.set(0.82, 0.26, 0); g.add(mango);
    // Zona de toque más grande que la sierra (el dedo no tiene que acertarle).
    const toque = new T.Mesh(new T.BoxGeometry(1.3, 0.8, 0.5), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); toque.position.set(0.35, 0.25, 0); g.add(toque);
    g.rotation.y = -0.35;
    g.userData.arrastre = 'herramienta'; g.userData.normal = [0, 1, 0]; g.userData.dice = 'Arrastra la sierra: corta hasta donde la lleves.';
    return { g, x: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 }, meta: { x: 0, y: 0, z: 0 }, golpe: 0 };
  }
  function armarAro(T, grupo, d, h, vivos, M, madera, metal, manijas) {
    const n = d.n, R = M.aro, arco = 2 * Math.PI / n, cz = M.aroZ, y = Y0 + 0.07;
    const im = new T.InstancedMesh(new T.TorusGeometry(R, 0.065, 8, Math.max(4, Math.ceil(h.SEG * 2 / n) + 2), arco), madera([0.5, 0.25], { color: new T.Color('#f2dcc0') }), n); grupo.add(im);
    vivos.arcos = { im, n, R, cz, y, ang: Array.from({ length: n }, () => 0), va: new Array(n).fill(0), fuera: new Array(n).fill(0), vf: new Array(n).fill(0), meta: [] };
    vivos.lapiz = new T.InstancedMesh(new T.BoxGeometry(0.17, 0.005, 0.018), h.material(vivos.col.tinta), n); grupo.add(vivos.lapiz);
    vivos.huella = new T.InstancedMesh(new T.BoxGeometry(0.28, 0.012, 0.06), new T.MeshBasicMaterial({ color: new T.Color(vivos.col.f) }), n); grupo.add(vivos.huella);
    // La tijera: dos hojas que se cierran en cada corte.
    const g = new T.Group(), hm = new T.MeshPhongMaterial({ color: new T.Color(metal), shininess: h.ahorro ? 0 : 110, specular: new T.Color('#ffffff') });
    const hojas = [1, -1].map(s => { const a = new T.Group(); const hj = new T.Mesh(new T.BoxGeometry(0.62, 0.02, 0.07), hm); hj.position.x = -0.31; a.add(hj);
      const ojo = new T.Mesh(new T.TorusGeometry(0.1, 0.025, 6, h.SEG), h.material(vivos.col.tinta)); ojo.rotation.x = Math.PI / 2; ojo.position.x = 0.2; a.add(ojo);
      a.rotation.y = s * 0.35; a.position.y = s * 0.012; g.add(a); return a; });
    const toque = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 0.7), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); g.add(toque);
    g.userData.arrastre = 'herramienta'; g.userData.normal = [0, 1, 0]; g.userData.dice = 'Arrastra la tijera alrededor del aro.';
    grupo.add(g); manijas.push(g);
    vivos.herr = { g, hojas, x: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 }, meta: { x: 0, y: 0, z: 0 }, golpe: 0 };
    vivos.etqC = h.etiqueta(new T.Vector3(0, 0, 0), '', { color: 'c-f' });
    vivos.etqN = h.etiqueta(new T.Vector3(0, y + 0.1, cz), '');
  }
  function armarEstacas(T, grupo, d, h, vivos, M, madera, metal, manijas) {
    const n = d.n, W = M.linea, R = M.ronda, zl = 1.0, cz = -0.55;
    const poste = () => new T.InstancedMesh(new T.CylinderGeometry(0.06, 0.065, 0.42, Math.max(6, h.SEG / 3)), madera([0.2, 0.6], { color: new T.Color('#b98a63') }), n + 1);
    const cuerda = () => new T.InstancedMesh(new T.CylinderGeometry(0.012, 0.012, 1, 5), h.material(vivos.col.tinta), n + 1);
    // Un terreno de arena para cada cerca (marco neutro: no es color de variable).
    const arena = new T.MeshLambertMaterial({ color: new T.Color(vivos.h.oscuro() ? '#5c5040' : '#e6d3ae') });
    const franja = new T.Mesh(new T.BoxGeometry(W + 0.5, 0.03, 0.5), arena); franja.position.set(0, Y0 + 0.015, zl); franja.raycast = () => {}; grupo.add(franja);
    const plaza = new T.Mesh(new T.CylinderGeometry(R + 0.25, R + 0.25, 0.03, h.SEG * 2), arena); plaza.position.set(0, Y0 + 0.015, cz); plaza.raycast = () => {}; grupo.add(plaza);
    const linea = { im: poste(), cu: cuerda(), total: n + 1, pos: Array.from({ length: n + 1 }, (_, k) => [-W / 2 + W * k / n, zl]) };
    const ronda = { im: poste(), cu: cuerda(), total: n, pos: Array.from({ length: n }, (_, k) => [R * Math.cos(2 * Math.PI * k / n), cz - R * Math.sin(2 * Math.PI * k / n)]) };
    // Las instancias de sobra (la ronda tiene n estacas y n cuerdas; la malla, n + 1) quedan en escala 0.
    const cero = new T.Matrix4().makeScale(0, 0, 0);
    for (const c of [linea, ronda]) { for (let k = 0; k <= n; k++) { c.im.setMatrixAt(k, cero); c.cu.setMatrixAt(k, cero); }
      grupo.add(c.im); grupo.add(c.cu); c.y = c.pos.map(() => 0.9); c.v = c.pos.map(() => 0); c.puesta = c.pos.map(() => false); }
    vivos.cercas = { linea, ronda };
    // El mazo: mango y cabeza; golpea en cada estaca de la línea.
    const g = new T.Group();
    const mango = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.6, 8), madera([0.2, 0.5], { color: new T.Color('#8a5a3c') })); mango.position.y = 0.42; g.add(mango);
    const cabeza = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.3, h.SEG), h.material(metal)); cabeza.rotation.z = Math.PI / 2; cabeza.position.y = 0.72; g.add(cabeza);
    const toque = new T.Mesh(new T.BoxGeometry(0.7, 1.1, 0.7), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); toque.position.y = 0.5; g.add(toque);
    g.userData.arrastre = 'herramienta'; g.userData.normal = [0, 1, 0]; g.userData.dice = 'Arrastra el mazo a lo largo de la línea.';
    grupo.add(g); manijas.push(g);
    vivos.herr = { g, x: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 }, meta: { x: 0, y: 0, z: 0 }, golpe: 0 };
    vivos.etqL = h.etiqueta(new T.Vector3(W / 2 + 0.2, Y0 + 0.7, zl + 0.2), '', { color: 'c-f' });
    vivos.etqR = h.etiqueta(new T.Vector3(0, Y0 + 0.75, cz), '', { color: 'c-f' });
  }

  // ---------- Metas: lo que el motor dice (d) → hacia dónde va cada cosa ----------
  function actualizar(vivos, d, primera) {
    const antes = vivos.d; vivos.d = d;
    const c = vivos.col;
    if (balanza(d)) vivos.metaG = d.grados || 0;
    if (d.caso === 'falsa') {
      const sos = new Set(d.sospechosas), fin = d.fase === 'fin';
      const lugar = {}; (d.izquierda || []).forEach((m, k) => { lugar[m] = ['iz', k]; }); (d.derecha || []).forEach((m, k) => { lugar[m] = ['de', k]; });
      (d.fuera || []).forEach((m, k) => { lugar[m] = ['ba', k]; });
      let kd = 0;
      vivos.mon.forEach((mo, i) => {
        const m = i + 1;
        if (fin) mo.lugar = m === d.encontrada ? ['hallada', 0] : ['aparte', kd++];
        else if (lugar[m]) mo.lugar = lugar[m];
        else mo.lugar = ['aparte', kd++];
        mo.color = fin && m === d.encontrada ? c.f : (fin || !sos.has(m)) ? vivos.gris : c.o;
      });
      if (fin && antes && antes.fase !== 'fin') vivos.festejo = 'hallada';
      if (!fin && antes && antes.fase === 'fin') vivos.mon.forEach(mo => { mo.x.y += 0.5; });   // vuelve a empezar: caen de nuevo
    }
    if (d.caso === 'pesas') {
      if (antes && antes.grados !== 0 && d.grados === 0 && d.puestas === d.orden.length && d.posible) vivos.festejo = 'equilibrio';
    }
    if (d.caso === 'varilla' || d.caso === 'aro') {
      if (antes && d.hechos > antes.hechos) golpe(vivos, d);
    }
    if (d.caso === 'estacas') {
      if (antes && d.abierta.plantadas > antes.abierta.plantadas) golpe(vivos, d);
    }
    if (primera && vivos.quieto) vivos.saltar = true;
  }
  // Un corte o una estaca: la herramienta golpea (baja y sube en «medio») y suelta aserrín o polvo.
  function golpe(vivos, d) {
    const A = Kit.ambiente3d;
    if (vivos.quieto || !A || !vivos.herr) return;
    const hz = vivos.herr;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.medio, 'lineal', x => { hz.golpe = Math.sin(Math.PI * x.k); vivos.h.pedir(); andar(vivos); }, () => { hz.golpe = 0; });
    const donde = puntoGolpe(vivos, d);
    if (donde) nube(vivos, donde, d.caso === 'estacas' ? '#c9b28c' : '#e9c99b', 0.5);
  }
  function puntoGolpe(vivos, d) {
    const T = vivos.T, M = medidas(d);
    if (d.caso === 'varilla' && d.cortes.length) { const t = vivos.trozos; return new T.Vector3(-M.varilla / 2 + M.varilla * d.cortes[d.cortes.length - 1], t.yv + 0.08, t.zv); }
    if (d.caso === 'aro' && d.cortes.length) { const a = vivos.arcos, al = 2 * Math.PI * d.cortes[d.cortes.length - 1]; return new T.Vector3(a.R * Math.cos(al), a.y + 0.05, a.cz - a.R * Math.sin(al)); }
    if (d.caso === 'estacas' && d.abierta.plantadas) { const p = vivos.cercas.linea.pos[d.abierta.plantadas - 1]; return new T.Vector3(p[0], Y0 + 0.05, p[1]); }
    return null;
  }
  function nube(vivos, centro, color, alcance) {
    const A = Kit.ambiente3d, p = vivos.nube;
    if (!p || vivos.quieto || !A) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir;
    p.material.color.set(color); p.visible = true;
    if (p.userData.anim) p.userData.anim.parar();
    p.userData.anim = A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, dy, dz], k) => pos.setXYZ(k, centro.x + dx * alcance * x.k, centro.y + dy * alcance * x.k * (1.2 - x.k), centro.z + dz * alcance * x.k));
      pos.needsUpdate = true; p.material.opacity = x.k < 0.15 ? x.k / 0.15 : 1 - (x.k - 0.15) / 0.85; vivos.h.pedir();
    }, () => { p.visible = false; vivos.h.pedir(); });
  }

  // ---------- Cada cuadro: metas → resortes → mallas y rótulos ----------
  // Las metas dependen de lo que se ve ahora (una moneda en el platillo sigue al platillo que se balancea).
  function metas(vivos) {
    const d = vivos.d, T = vivos.T, M = medidas(d), gx = vivos.g ? vivos.g.x : 0;
    if (vivos.mon) {
      const pl = [platillo(-1, gx), platillo(1, gx)];
      vivos.mon.forEach(mo => {
        const [l, k] = mo.lugar, p = enPila(k);
        if (l === 'iz' || l === 'de') { const q = pl[l === 'iz' ? 0 : 1]; mo.meta = { x: q.x + p.dx, y: q.y + 0.03 + HMON / 2 + p.piso * (HMON + 0.002), z: p.dz }; }
        else if (l === 'ba') { const fila = Math.min(9, vivos.d.fuera.length - 9 * Math.floor(k / 9)); mo.meta = { x: ((k % 9) - (fila - 1) / 2) * 0.34, y: Y0 + HMON / 2 + 0.002, z: 1.0 + 0.34 * Math.floor(k / 9) }; }
        else if (l === 'hallada') mo.meta = { x: 0, y: Y0 + 0.28, z: 1.2 };
        else mo.meta = { x: 2.1 + p.dx, y: Y0 + HMON / 2 + p.piso * (HMON + 0.002), z: -0.95 + p.dz };
      });
    }
    if (vivos.pesas) {
      const pl = [platillo(-1, gx), platillo(1, gx)], d2 = vivos.d;
      let kj = 0, ko = 0;
      vivos.pesas.forEach((p, j) => {
        if (d2.enJunto.includes(p.v)) { const q = pl[0]; p.meta = { x: q.x + 0.33, y: q.y + 0.03, z: kj++ ? -0.22 : 0.22 }; }
        else if (d2.enOtro.includes(p.v)) { const q = pl[1], o = [[-0.22, 0], [0.2, 0.22], [0.2, -0.22]][ko++]; p.meta = { x: q.x + o[0], y: q.y + 0.03, z: o[1] }; }
        else p.meta = mesaPesa(j);
      });
    }
    if (vivos.trozos) {
      const t = vivos.trozos, cortes = d.cortes, gap = 0.09;
      const pieza = k => cortes.filter(c => c * t.n <= k + 1e-6).length;   // los tramos de una misma pieza van juntos
      t.meta = t.x.map((_, k) => -t.W / 2 + (k + 0.5) * t.tr + gap * (pieza(k) - (d.piezas - 1) / 2));
      const xs = d.siguiente === null ? t.W / 2 + 0.55 : -t.W / 2 + t.W * d.siguiente;
      vivos.herr.meta = { x: xs, y: t.yv + 0.08, z: t.zv };
    }
    if (vivos.arcos) {
      const a = vivos.arcos, cortes = d.cortes, n = a.n;
      const hecho = k => cortes.some(c => Math.abs(c * n - k) < 1e-6);
      // Piezas: tramos entre cortes hechos (cerrada). Con 2 o más, cada pieza se aparta hacia afuera; con un corte, el
      // aro se abre un poco en ese punto (sigue entero, en una pieza).
      const meta = [];
      if (d.piezas >= 2) {
        let ini = 0; while (!hecho(ini)) ini++;
        let k = ini, grupo = [];
        const grupos = [];
        do { grupo.push(k); k = (k + 1) % n; if (hecho(k)) { grupos.push(grupo); grupo = []; } } while (k !== ini);
        for (const g of grupos) { const mid = 2 * Math.PI * (g[0] + g.length / 2) / n; for (const s of g) meta[s] = { ang: 0, fuera: 0.16, mid }; }
      } else for (let k = 0; k < n; k++) {
        const abre = d.hechos === 1 ? (k === 0 ? 0.06 : k === n - 1 ? -0.06 : 0) : 0;
        meta[k] = { ang: abre, fuera: 0, mid: 2 * Math.PI * (k + 0.5) / n };
      }
      a.meta = meta;
      const al = d.siguiente === null ? -0.5 : 2 * Math.PI * d.siguiente;
      vivos.herr.meta = { x: (a.R + 0.32) * Math.cos(al), y: a.y + 0.12, z: a.cz - (a.R + 0.32) * Math.sin(al), al };
    }
    if (vivos.cercas) {
      const L = vivos.cercas.linea, k = Math.min(d.abierta.plantadas, L.total - 1), p = L.pos[d.abierta.plantadas < L.total ? k : L.total - 1];
      vivos.herr.meta = { x: p[0] + (d.abierta.plantadas < L.total ? 0 : 0.5), y: Y0 + 0.25, z: p[1] + 0.02 };
    }
    return M;
  }
  function andar(vivos) {
    if (vivos.corriendo) return;
    vivos.corriendo = true;
    const A = Kit.ambiente3d;
    let antes = performance.now();
    const paso = () => {
      if (vivos.soltado) { vivos.corriendo = false; return; }
      const ahora = performance.now(), dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
      const quietos = avanzar(vivos, dt, A);
      pintar(vivos);
      vivos.h.pedir();
      if (quietos) vivos.corriendo = false; else requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  // Un paso de todos los resortes; true si todo quedó quieto.
  function avanzar(vivos, dt, A) {
    let quietos = true;
    const r1 = (s, meta, tipo, tol) => {
      if (Math.abs(s.x - meta) < (tol || 0.002) && Math.abs(s.v) < 0.02) { s.x = meta; s.v = 0; return; }
      const o = A ? A.resorte({ x: s.x, v: s.v }, meta, dt, tipo || 'asentar') : { x: meta, v: 0 };
      s.x = o.x; s.v = o.v; quietos = false;
    };
    if (vivos.g) { const s = { x: vivos.g.x, v: vivos.g.v }; r1(s, vivos.metaG, BALANCEO, 0.05); vivos.g.x = s.x; vivos.g.v = s.v; }
    metas(vivos);
    const vec = (o) => { for (const c of ['x', 'y', 'z']) { const s = { x: o.x[c], v: o.v[c] }; r1(s, o.meta[c]); o.x[c] = s.x; o.v[c] = s.v; } };
    if (vivos.mon) vivos.mon.forEach(vec);
    if (vivos.pesas) vivos.pesas.forEach(p => { const o = { x: p.x, v: p.vel, meta: p.meta }; vec(o); });
    if (vivos.trozos) { const t = vivos.trozos; t.x.forEach((x, k) => { const s = { x, v: t.v[k] }; r1(s, t.meta[k]); t.x[k] = s.x; t.v[k] = s.v; }); }
    if (vivos.arcos) { const a = vivos.arcos; for (let k = 0; k < a.n; k++) { const m = a.meta[k];
      let s = { x: a.ang[k], v: a.va[k] }; r1(s, m.ang, 'asentar', 0.0005); a.ang[k] = s.x; a.va[k] = s.v;
      s = { x: a.fuera[k], v: a.vf[k] }; r1(s, m.fuera); a.fuera[k] = s.x; a.vf[k] = s.v; } }
    if (vivos.cercas) for (const c of [vivos.cercas.linea, vivos.cercas.ronda]) {
      const hechas = c === vivos.cercas.linea ? vivos.d.abierta.plantadas : vivos.d.cerrada.plantadas;
      c.pos.forEach((_, k) => { const s = { x: c.y[k], v: c.v[k] }; r1(s, k < hechas ? 0 : 0.9, 'asentar', 0.003); c.y[k] = s.x; c.v[k] = s.v; c.puesta[k] = k < hechas; });
    }
    if (vivos.herr) vec(vivos.herr);
    if (vivos.herr && vivos.herr.golpe) quietos = false;
    return quietos;
  }
  // Pone lo que se ve en las mallas y los rótulos (sin resortes: con «saltar», todo ya está en su meta).
  function pintar(vivos) {
    const d = vivos.d, T = vivos.T, h = vivos.h, c = vivos.col;
    if (vivos.saltar || vivos.quieto) {
      // Sin movimiento: todo en su meta, de una vez.
      if (vivos.g) vivos.g.x = vivos.metaG;
      metas(vivos);
      const fija = o => { for (const k of ['x', 'y', 'z']) { o.x[k] = o.meta[k]; } };
      if (vivos.mon) vivos.mon.forEach(fija);
      if (vivos.pesas) vivos.pesas.forEach(p => { for (const k of ['x', 'y', 'z']) p.x[k] = p.meta[k]; });
      if (vivos.trozos) vivos.trozos.x = vivos.trozos.meta.slice();
      if (vivos.arcos) { const a = vivos.arcos; a.meta.forEach((m, k) => { a.ang[k] = m.ang; a.fuera[k] = m.fuera; }); }
      if (vivos.cercas) { vivos.cercas.linea.y = vivos.cercas.linea.y.map((_, k) => (k < d.abierta.plantadas ? 0 : 0.9)); vivos.cercas.ronda.y = vivos.cercas.ronda.y.map((_, k) => (k < d.cerrada.plantadas ? 0 : 0.9)); }
      if (vivos.herr) fija(vivos.herr);
      vivos.saltar = false;
    }
    const o = vivos.obj || new T.Object3D(); vivos.obj = o;
    if (vivos.brazo) {
      const g = vivos.g.x; vivos.brazo.rotation.z = rad(g);
      const pos = vivos.cuerdas.geometry.attributes.position; let k = 0;
      vivos.plat.forEach(p => {
        const q = platillo(p.lado, g); p.g.position.set(q.x, q.y, 0);
        for (const a of [90, 210, 330]) { pos.setXYZ(k++, q.xe, q.ye, 0); pos.setXYZ(k++, q.x + RPLAT * 0.95 * Math.cos(rad(a)), q.y + 0.03, RPLAT * 0.95 * Math.sin(rad(a))); }
      });
      pos.needsUpdate = true; vivos.cuerdas.geometry.computeBoundingSphere();
      const quieta = Math.abs(vivos.metaG) < 0.01;
      const texto = d.caso === 'falsa' && d.fase === 'fin' ? '' : quieta ? 'equilibrio' : vivos.metaG > 0 ? 'baja la izquierda' : 'baja la derecha';
      h.moverEtiqueta(vivos.etqEstado, new T.Vector3(0, PIV + 1.2, 0), texto);   // más arriba: a 0,95 rozaba «pesada 1 de 2»
      vivos.etqEstado.style.visibility = texto ? '' : 'hidden';
    }
    if (vivos.mon) {
      vivos.mon.forEach((mo, i) => {
        o.position.set(mo.x.x, mo.x.y, mo.x.z); o.rotation.set(0, 0, 0);
        o.scale.setScalar(mo.lugar[0] === 'hallada' ? 1.7 : 1); o.updateMatrix();
        vivos.monedas.setMatrixAt(i, o.matrix); vivos.monedas.setColorAt(i, new T.Color(mo.color));
      });
      vivos.monedas.instanceMatrix.needsUpdate = true; if (vivos.monedas.instanceColor) vivos.monedas.instanceColor.needsUpdate = true;
      vivos.monedas.computeBoundingSphere && vivos.monedas.computeBoundingSphere();
      const fin = d.fase === 'fin', gx = vivos.g.x, pl = [platillo(-1, gx), platillo(1, gx)];
      const cuenta = [d.izquierda.length, d.derecha.length, d.fuera.length];
      const sitios = [new T.Vector3(pl[0].x, pl[0].y + 0.42, 0), new T.Vector3(pl[1].x, pl[1].y + 0.42, 0), new T.Vector3(0, Y0 - 0.05, 1.75)];
      vivos.etqG.forEach((e, k) => { h.moverEtiqueta(e, sitios[k], fin ? '' : `${cuenta[k]} ${k === 2 ? 'afuera' : cuenta[k] === 1 ? 'moneda' : 'monedas'}`);
        e.style.visibility = fin || (k === 2 && !cuenta[2]) ? 'hidden' : ''; });
      h.moverEtiqueta(vivos.etqPesada, new T.Vector3(-1.9, PIV + 0.6, 0), fin ? `k = ${d.pesadasTotal} ${d.pesadasTotal === 1 ? 'pesada' : 'pesadas'}` : `pesada ${d.pesada + 1} de ${d.pesadasTotal}`);
      const hal = vivos.mon[d.encontrada ? d.encontrada - 1 : 0];
      h.moverEtiqueta(vivos.etqFalsa, new T.Vector3(hal.x.x, hal.x.y + 0.35, hal.x.z), fin ? `la falsa: n.º ${d.encontrada}` : '');
      vivos.etqFalsa.style.visibility = fin ? '' : 'hidden';
    }
    if (vivos.pesas) {
      const gx = vivos.g.x, q = platillo(-1, gx);
      vivos.saco.m.position.set(q.x - 0.14, q.y + 0.03, 0);
      h.moverEtiqueta(vivos.etqSaco, new T.Vector3(q.x - 0.6, q.y + vivos.saco.alto + 0.2, 0));   // a la izquierda del saco: encima lo pisaban los rótulos de las pesas
      // Los rótulos de las pesas van en escalera (1, 3 y 9 kg cada vez más arriba): juntas en un platillo se pisaban.
      vivos.pesas.forEach((p, i) => { p.g.position.set(p.x.x, p.x.y, p.x.z); h.moverEtiqueta(p.etq, new T.Vector3(p.x.x, p.x.y + p.alto + 0.17 + 0.3 * i, p.x.z)); });
    }
    if (vivos.trozos) {
      const t = vivos.trozos;
      t.x.forEach((x, k) => { o.position.set(x, t.yv, t.zv); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); t.im.setMatrixAt(k, o.matrix); });
      t.im.instanceMatrix.needsUpdate = true; t.im.computeBoundingSphere && t.im.computeBoundingSphere();
      const hechos = new Set(d.cortes.map(c2 => Math.round(c2 * t.n)));
      for (let k = 1; k < t.n; k++) {
        const x = -t.W / 2 + k * t.tr, cortado = hechos.has(k);
        o.position.set(x, t.yv + 0.071, t.zv); o.scale.setScalar(cortado ? 0 : 1); o.updateMatrix(); vivos.lapiz.setMatrixAt(k - 1, o.matrix);
        o.position.set(x, Y0 + 0.006, t.zv + 0.42); o.scale.setScalar(cortado ? 1 : 0); o.updateMatrix(); vivos.huella.setMatrixAt(k - 1, o.matrix);
      }
      vivos.lapiz.instanceMatrix.needsUpdate = true; vivos.huella.instanceMatrix.needsUpdate = true;
      o.scale.setScalar(1);
      herramienta(vivos, -0.32);
      h.moverEtiqueta(vivos.etqC, new T.Vector3(vivos.herr.x.x, vivos.herr.x.y + 0.8, vivos.herr.x.z), `c = ${d.hechos} de ${d.cortesTotal} ${d.cortesTotal === 1 ? 'corte' : 'cortes'}`);
      h.moverEtiqueta(vivos.etqN, new T.Vector3(0, t.yv - 0.05, t.zv + 1.05), `${d.piezas} ${d.piezas === 1 ? 'trozo' : 'trozos'}`);
    }
    if (vivos.arcos) {
      const a = vivos.arcos;
      for (let k = 0; k < a.n; k++) {
        const m = a.meta[k] || { mid: 0 }, f = a.fuera[k];
        o.position.set(f * Math.cos(m.mid), a.y, a.cz - f * Math.sin(m.mid));
        o.rotation.set(-Math.PI / 2, 0, 0); o.rotation.order = 'YXZ'; o.rotation.y = 2 * Math.PI * k / a.n + a.ang[k]; o.scale.setScalar(1); o.updateMatrix();
        a.im.setMatrixAt(k, o.matrix);
      }
      o.rotation.order = 'XYZ';
      a.im.instanceMatrix.needsUpdate = true; a.im.computeBoundingSphere && a.im.computeBoundingSphere();
      const hechos = new Set(d.cortes.map(c2 => Math.round(c2 * a.n)));
      for (let k = 0; k < a.n; k++) {
        const al = 2 * Math.PI * k / a.n, cortado = hechos.has(k);
        o.rotation.set(0, al, 0);
        o.position.set(a.R * Math.cos(al), a.y + 0.066, a.cz - a.R * Math.sin(al)); o.scale.setScalar(cortado ? 0 : 1); o.updateMatrix(); vivos.lapiz.setMatrixAt(k, o.matrix);
        o.position.set((a.R + 0.42) * Math.cos(al), Y0 + 0.006, a.cz - (a.R + 0.42) * Math.sin(al)); o.scale.setScalar(cortado ? 1 : 0); o.updateMatrix(); vivos.huella.setMatrixAt(k, o.matrix);
      }
      vivos.lapiz.instanceMatrix.needsUpdate = true; vivos.huella.instanceMatrix.needsUpdate = true;
      o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      const hz = vivos.herr; hz.g.position.set(hz.x.x, hz.x.y, hz.x.z); hz.g.rotation.y = (hz.meta.al || 0) + Math.PI;
      const abre = 0.35 * (1 - (hz.golpe || 0)); hz.hojas[0].rotation.y = abre; hz.hojas[1].rotation.y = -abre;
      h.moverEtiqueta(vivos.etqC, new T.Vector3(hz.x.x, hz.x.y + 0.9, hz.x.z), `c = ${d.hechos} de ${d.cortesTotal} ${d.cortesTotal === 1 ? 'corte' : 'cortes'}`);
      const texto = d.entera ? '1 aro entero' : d.piezas === 1 ? '1 trozo: se abrió' : `${d.piezas} trozos`;
      h.moverEtiqueta(vivos.etqN, new T.Vector3(0, a.y + 0.05, a.cz + 1.75), texto);   // delante del aro: en el centro lo pisaba el rótulo de los cortes, que sigue a la tijera
    }
    if (vivos.cercas) {
      for (const cc of [vivos.cercas.linea, vivos.cercas.ronda]) {
        cc.pos.forEach(([x, z], k) => { o.position.set(x, Y0 + 0.21 + cc.y[k], z); o.rotation.set(0, 0, 0); o.scale.setScalar(cc.y[k] > 0.85 ? 0 : 1); o.updateMatrix(); cc.im.setMatrixAt(k, o.matrix); });
        cc.im.instanceMatrix.needsUpdate = true; cc.im.computeBoundingSphere && cc.im.computeBoundingSphere();
        const nT = cc === vivos.cercas.linea ? cc.total - 1 : cc.total;
        for (let k = 0; k < cc.total; k++) {
          const a = cc.pos[k], b = cc.pos[(k + 1) % cc.total], on = k < nT && cc.y[k] < 0.02 && cc.y[(k + 1) % cc.total] < 0.02;
          const dx = b[0] - a[0], dz = b[1] - a[1], largo = Math.hypot(dx, dz);
          o.position.set((a[0] + b[0]) / 2, Y0 + 0.33, (a[1] + b[1]) / 2); o.rotation.set(0, -Math.atan2(dz, dx), Math.PI / 2); o.scale.set(1, on ? largo : 0, 1); o.updateMatrix(); cc.cu.setMatrixAt(k, o.matrix);
        }
        cc.cu.instanceMatrix.needsUpdate = true; o.scale.setScalar(1);
      }
      herramienta(vivos, 0);
      h.moverEtiqueta(vivos.etqL, new T.Vector3(-medidas(d).linea / 4, Y0 + 0.05, 1.55), `línea: ${d.abierta.plantadas} de ${d.abierta.total} estacas`);
      h.moverEtiqueta(vivos.etqR, new T.Vector3(0, Y0 + 0.72, -0.55), `cerco: ${d.cerrada.plantadas} de ${d.cerrada.total} estacas`);
    }
    if (vivos.festejo) { festejar(vivos, vivos.festejo); vivos.festejo = null; }
  }
  function herramienta(vivos, inclina) {
    const hz = vivos.herr; hz.g.position.set(hz.x.x, hz.x.y - 0.16 * (hz.golpe || 0), hz.x.z);
    if (vivos.cercas) hz.g.rotation.set(0, 0, -0.5 * (hz.golpe || 0) + 0.25);
    else if (inclina) hz.g.rotation.set(0, -Math.PI / 2 + 0.25, 0);
  }
  function festejar(vivos, que) {
    const A = Kit.ambiente3d;
    if (vivos.quieto || !A) return;
    if (que === 'equilibrio' && vivos.eje) { A.pulso(vivos.eje); nube(vivos, new vivos.T.Vector3(0, PIV + 0.2, 0.1), vivos.h.varCss('--brand', '#7f5ae0'), 0.8); }
    if (que === 'hallada') nube(vivos, new vivos.T.Vector3(0, Y0 + 0.3, 1.2), vivos.col.f, 0.7);
  }

  // Cada montaje lleva su estado; en el laboratorio, chispas cuando aparece un reto logrado junto a esta figura.
  function montar(el, op) {
    const est = {};
    const spec = Object.create(SPEC); spec.est = est;
    const vivosDe = () => est.grupo && est.grupo.userData.vivos;
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('.te-invita.logrado')) {
          const v = vivosDe(); if (v && v.T) nube(v, new v.T.Vector3(0, 0.2, 0.4), v.h.varCss('--brand', '#7f5ae0'), 1.6); return; } });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { if (obs) obs.disconnect(); const v = vivosDe(); if (v) v.soltado = true; return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'rm-balanza-3d', dibujar, alt, montar, forma, platillo, MEDIDAS: MED };
});
