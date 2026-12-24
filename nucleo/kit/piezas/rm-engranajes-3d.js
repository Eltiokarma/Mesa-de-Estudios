/*
 * Pieza «rm-engranajes-3d» (Mesa 3.0, 17 dic 2026): el taller de ruedas de «Ruedas, poleas y engranajes» en 3D.
 * Engranajes, poleas con faja (abierta o cruzada), una bicicleta y ruedas pegadas a un mismo eje, montados en un tablero
 * de taller; giran solos mientras A da sus vueltas, y se giran con el dedo para ver qué rueda va detrás de cuál.
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
 *
 * Afirmación de la figura: el ángulo de cada rueda, sus vueltas, su sentido, el recorrido de la faja y lo que pasa por
 * cada unión los calcula nucleo/engranajes3d.js (regla 1). La pieza no sabe de dientes ni de radios: dibuja lo que le
 * pasan (estado del motor) y escribe sus números en los rótulos. Girar no cambia el mecanismo.
 *
 * datos = Engranajes3D.estado({ caso, n, t }) más, opcional, { alt, vista }:
 *   ruedas:  [{ id, nombre, tipo: 'engranaje' | 'polea' | 'rueda', z, r, centro, color, rotulo, pedal, angulo, vueltas,
 *              ahora, sentido }]
 *   fajas:   [{ tipo: 'faja' | 'cruzada' | 'cadena', puntos, marcas }]
 *   uniones: [{ tipo, punto, pasa, unidad }]
 *   ext, caja, salida, fin
 *
 * Colores (regla 4, los de la unidad): A en naranja (c-o) y B en turquesa (c-i), con su rótulo del mismo color; las demás
 * ruedas (C, D, la rueda de la bicicleta) llegan sin color: van en un tono neutro de la cáscara y su rótulo, en tinta;
 * la faja y la cadena, rojo (c-h), con su rótulo de cm también rojo. Las flechas de giro, el punto que cuenta las vueltas,
 * los ejes y el tablero van en tonos de la cáscara (tinta, crema, acero), nunca en un color de variable.
 *
 * Vida y atmósfera (con la vara de la tercera vuelta de Mesa 1.0): la atmósfera común (ambiente: luz de estudio, brillo,
 * entrada e inercia); un tablero perforado de taller que se funde con el fondo, con la sombra de cada rueda pintada; ejes
 * de acero con su tuerca (el eje común atraviesa las dos ruedas pegadas); engranajes con aligeramientos y bisel, poleas
 * con canal, una rueda de bicicleta con rayos y el plato con su pedal. Momentos que explican solos: el rótulo de cada
 * unión cuenta lo que ya pasó por ella («36 dientes», «62,8 cm»), el de cada rueda sus vueltas; el punto crema de cada
 * rueda late al completar una vuelta, y al terminar A sus vueltas la rueda de salida late y suelta un anillo. Con
 * movimiento reducido o en modo ahorro, nada de eso se mueve (los números sí cambian).
 *
 * Presupuesto (docs/3d.md): a lo sumo unas 50 mallas (bicicleta: rayos en una sola LineSegments; marcas de la faja en una
 * InstancedMesh) y menos de 20 000 triángulos.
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
  const TAU = 2 * Math.PI, rad = g => g * Math.PI / 180;
  const S = 5.0;                                         // lo que mide el mecanismo en la escena (u), sea cual sea el caso
  const escala = d => S / (d.ext || 1);
  // El mecanismo va un poco a la derecha del centro de giro: con la vista de partida (girada hacia la izquierda) el lado
  // izquierdo queda más cerca de la cámara, y así no se corta.
  const DX = 0.12;
  const vistaDe = d => d.vista || { giro: 22, inclinacion: 14 };
  const f1 = x => Kit.formatear(x, 1);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HEX = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd', 'c-h': '#c02a5c' };

  // ---------- Textos (los números vienen del motor; aquí solo se escriben) ----------
  const tam = w => (w.tipo === 'engranaje' ? `${w.z} d` : `${Kit.formatear(w.r, 0)} cm`);
  const textoRueda = w => `${w.nombre === w.id ? w.id : w.nombre} · ${tam(w)} · ${f1(w.ahora)} v`;
  // En 3D, en dos renglones (más angosto: caben cuatro ruedas sin pisarse): «B · 12 d» y «1,4 v».
  const textoRueda3d = w => `${w.nombre === w.id ? w.id : w.nombre} · ${tam(w)}\n${f1(w.ahora)} v`;
  const textoUnion = u => (u.tipo === 'eje' ? 'mismo eje' : u.unidad === 'dientes' ? `${Kit.formatear(u.pasa, 0)} dientes` : `${f1(u.pasa)} cm`);
  const colorUnion = u => (u.unidad === 'cm' ? 'c-h' : null);
  const sentidoTxt = s => (s > 0 ? 'en sentido horario' : 'en sentido antihorario');
  function alt(d) {
    if (d.alt) return d.alt;
    const rs = (d.ruedas || []).map(w => `${w.nombre} (${tam(w)}) da ${f1(w.vueltas)} vueltas ${sentidoTxt(w.sentido)}`).join('; ');
    return `${d.titulo || 'Ruedas'}: ${rs}. En 3D; aquí, una vista de frente.`;
  }

  // ---------- Formas (en unidades de la escena) ----------
  // Contorno de un engranaje: un diente centrado en cada ángulo 2πk/z (así lo cuenta el motor: el hueco cae en π/z).
  function contorno(r, z, m) {
    const rr = r - 1.05 * m, rt = r + 0.95 * m, p = TAU / z, pts = [];
    for (let k = 0; k < z; k++) {
      const c = k * p;
      for (const [rad_, a] of [[rr, -0.29], [rt, -0.14], [rt, 0.14], [rr, 0.29]]) pts.push([rad_ * Math.cos(c + a * p), rad_ * Math.sin(c + a * p)]);
    }
    return pts;
  }
  const radioFuera = (w, k) => (w.tipo === 'engranaje' ? (w.r + (w.r * 2 / w.z) * 0.95) * k : w.tipo === 'rueda' ? w.r * k * 1.07 : w.r * k + 0.05);

  // ---------- Respaldo plano: de frente, de la capa de atrás a la de adelante ----------
  function plano(d) {
    const k = escala(d), W = 320, H = 260, E = 52;
    const P = p => [W / 2 + p[0] * k * E, H / 2 - p[1] * k * E];
    return { W, H, E, k, P };
  }
  function dibujar(d) {
    const { W, H, E, k, P } = plano(d), n = x => Math.round(x * 100) / 100;
    const ruedas = (d.ruedas || []).slice().sort((a, b) => a.centro[2] - b.centro[2]);
    let s = '';
    const fajaSVG = f => {
      const pts = f.puntos.map(P).map(p => `${n(p[0])},${n(p[1])}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--c-h, #c02a5c)" stroke-width="${f.tipo === 'cadena' ? 3 : 4}" stroke-linejoin="round"/>`
        + (f.marcas || []).map(m => { const p = P(m); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.2" fill="var(--card, #fffaf6)"/>`; }).join('');
    };
    const capas = [...new Set(ruedas.map(w => w.centro[2]))].sort((a, b) => a - b);
    for (const zc of capas) {
      for (const f of d.fajas || []) if (Math.abs(f.puntos[0][2] - zc) < 1e-9) s += fajaSVG(f);
      for (const w of ruedas.filter(x => x.centro[2] === zc)) {
        const c = P(w.centro), col = w.color ? `var(--${w.color}, ${HEX[w.color] || '#555'})` : 'currentColor', rot = (x, y) => {
          const ca = Math.cos(w.angulo), sa = Math.sin(w.angulo);
          return [c[0] + (x * ca - y * sa) * k * E, c[1] - (x * sa + y * ca) * k * E];
        };
        if (w.tipo === 'engranaje') {
          const pts = contorno(w.r, w.z, 2 * w.r / w.z).map(p => rot(p[0], p[1])).map(p => `${n(p[0])},${n(p[1])}`).join(' ');
          s += `<polygon points="${pts}" fill="${col}" fill-opacity="0.85" stroke="currentColor" stroke-width="1"/>`;
        } else if (w.tipo === 'rueda') {
          s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(w.r * k * E)}" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(w.r * k * E * 0.92)}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
        } else s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${n(w.r * k * E)}" fill="${col}" fill-opacity="0.85" stroke="currentColor" stroke-width="1"/>`;
        const mk = rot(w.r * 0.78, 0);
        s += `<circle cx="${n(mk[0])}" cy="${n(mk[1])}" r="3.5" fill="var(--card, #fffaf6)" stroke="currentColor" stroke-width="1"/>`;
        s += `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="3" fill="currentColor"/>`;
        const a = rad(w.rotulo), R = radioFuera(w, k) * E + 12, tx = c[0] + R * Math.cos(a), ty = c[1] - R * Math.sin(a) + 4;
        s += `<text x="${n(tx)}" y="${n(ty)}" text-anchor="middle" font-size="12" font-weight="700" fill="${col}">${esc(textoRueda(w))}</text>`;
      }
    }
    for (const u of d.uniones || []) {
      if (u.tipo === 'eje') continue;
      const p = P(u.punto), c = colorUnion(u);
      s += `<text x="${n(p[0])}" y="${n(p[1] - 6)}" text-anchor="middle" font-size="11" font-weight="600" fill="${c ? `var(--${c}, ${HEX[c]})` : 'currentColor'}">${esc(textoUnion(u))}</text>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))}" class="kit-svg" font-family="inherit"><g class="kit-objeto" data-objeto="ruedas" data-prueba="si">${s}</g></svg>`;
  }

  // ---------- El taller (texturas de lienzo, sin archivos) ----------
  // Tonos de la cáscara (docs/diseno.md): madera clara y crema en tema claro, ciruela en oscuro; nada es color de variable.
  const MUNDO = {
    claro: { madera: '#a27a5e', vetaOscura: '#86604a', vetaClara: '#bd977a', tabla: '#eadccb', hueco: '#c9b59e', veta: '#e0cfbb', sombra: '60,38,52', acero: '#9aa1ab', tuerca: '#7d8590', caucho: '#3a3145', crema: '#fffaf2', tinta: '#2d2340', neutra: '#8d8499' },
    oscuro: { madera: '#6e5248', vetaOscura: '#563e36', vetaClara: '#8a6a5c', tabla: '#382d45', hueco: '#261e30', veta: '#3f3350', sombra: '6,3,12', acero: '#a8afba', tuerca: '#8b929e', caucho: '#1d1726', crema: '#f3ead9', tinta: '#efe6f5', neutra: '#a79db5' },
  };
  function texturaTablero(T, M, ancho, alto, sombras) {
    const n = 512, cv = document.createElement('canvas'); cv.width = n; cv.height = Math.round(n * alto / ancho);
    const g = cv.getContext('2d'), H = cv.height, ppu = n / ancho;
    g.fillStyle = M.tabla; g.fillRect(0, 0, n, H);
    g.strokeStyle = M.veta; g.lineWidth = 1.2; g.globalAlpha = 0.7;
    for (let y = 6; y < H; y += 9) { g.beginPath(); for (let x = 0; x <= n; x += 16) { const yy = y + 1.6 * Math.sin(x / 41 + y * 0.7); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    g.globalAlpha = 1;
    // Las sombras de las ruedas, abajo a la derecha (la luz principal viene de arriba a la izquierda de quien mira).
    for (const s of sombras) {
      const x = (s.x + ancho / 2 + 0.12) * ppu, y = (alto / 2 - s.y + 0.18) * ppu, R = s.r * ppu * 1.18;
      const gr = g.createRadialGradient(x, y, R * 0.55, x, y, R);
      gr.addColorStop(0, `rgba(${M.sombra},${s.fuerte ? 0.3 : 0.2})`); gr.addColorStop(1, `rgba(${M.sombra},0)`);
      g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    // Perforaciones del tablero, cada 0,32 u.
    g.fillStyle = M.hueco;
    const paso = 0.32 * ppu;
    for (let y = paso / 2; y < H; y += paso) for (let x = paso / 2; x < n; x += paso) { g.beginPath(); g.arc(x, y, Math.max(1.6, paso * 0.11), 0, TAU); g.fill(); }
    // El borde se pierde en el fondo: el tablero no tiene esquinas a la vista.
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(n / 2, H / 2, Math.min(n, H) * 0.3, n / 2, H / 2, Math.max(n, H) * 0.56);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.7, 'rgba(0,0,0,0.85)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, n, H);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  // Veta de la madera del banco de trabajo.
  function texturaVeta(T, M) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 32;
    const g = cv.getContext('2d');
    g.fillStyle = M.madera; g.fillRect(0, 0, 256, 32);
    for (let q = 0; q < 9; q++) {
      g.strokeStyle = q % 3 ? M.vetaOscura : M.vetaClara; g.lineWidth = q % 3 ? 1.2 : 0.8; g.globalAlpha = 0.55; g.beginPath();
      for (let x = 0; x <= 256; x += 8) { const y = 2 + q * 3.4 + 1.3 * Math.sin(x / 23 + q * 1.7) + 0.6 * Math.sin(x / 7 + q); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping || 1000; tex.repeat.set(3, 1);
    return tex;
  }

  // ---------- En vivo, sobre nucleo/kit/vivo3d.js ----------
  const forma = d => JSON.stringify([d.caso, (d.ruedas || []).map(w => [w.id, w.tipo]), (d.fajas || []).length]);
  function construir(T, grupo, d, e, h) {
    const k = escala(d), oscuro = h.oscuro(), M = MUNDO[oscuro ? 'oscuro' : 'claro'];
    const quieto = !!h.ahorro || reducido() || typeof requestAnimationFrame !== 'function';
    const u = { forma: forma(d), ruedas: {}, rotulos: {}, uniones: [], marcas: [], fin: !!d.fin, k, quieto };
    grupo.userData.taller = u;
    const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
    const brillo = (c, extra) => h.material(c, Object.assign(h.ahorro ? {} : { emissive: new T.Color(c).multiplyScalar(0.14) }, extra || {}));
    const g0 = d.grosor ? d.grosor * k : 0.24, P = p => new T.Vector3(p[0] * k + DX, p[1] * k, p[2] * k);
    const zMin = Math.min(...d.ruedas.map(w => w.centro[2] * k)), zTabla = zMin - g0 * 1.7;
    const zFrente = Math.max(...d.ruedas.map(w => w.centro[2] * k)) + g0 * 0.5;

    // El tablero, con la sombra de cada rueda.
    const ancho = (d.caja.x1 - d.caja.x0) * k + 3.2, alto = (d.caja.y1 - d.caja.y0) * k + 2.8;
    const sombras = d.ruedas.map(w => ({ x: w.centro[0] * k, y: w.centro[1] * k, r: radioFuera(w, k), fuerte: w.centro[2] * k === zMin }));
    const tabla = sinToque(new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshBasicMaterial({ map: texturaTablero(T, M, ancho, alto, sombras), transparent: true, depthWrite: false })));
    tabla.position.set(DX, 0, zTabla); tabla.renderOrder = -2; grupo.add(tabla);
    // El banco de trabajo, de madera, bajo el tablero: dice «taller» y apoya la escena.
    const banco = sinToque(new T.Mesh(new T.BoxGeometry(ancho * 0.9, 0.16, 1.1), h.material('#ffffff', { map: texturaVeta(T, M), shininess: h.ahorro ? 0 : 30 })));
    banco.position.set(DX, d.caja.y0 * k - 0.62, zTabla + 0.55); grupo.add(banco);

    const tocables = [], acero = h.material(M.acero, h.ahorro ? {} : { shininess: 80, specular: new T.Color('#ffffff') });
    // Ejes: uno por centro, del tablero a la rueda de más adelante, con su tuerca.
    const centros = {};
    for (const w of d.ruedas) { const c = `${w.centro[0].toFixed(4)},${w.centro[1].toFixed(4)}`; (centros[c] = centros[c] || []).push(w); }
    for (const ws of Object.values(centros)) {
      const w0 = ws[0], zf = Math.max(...ws.map(w => w.centro[2] * k)) + g0 * 0.75, largo = zf - zTabla;
      const r = Math.max(0.05, Math.min(...ws.map(w => w.r * k)) * 0.12);
      const eje = sinToque(new T.Mesh(new T.CylinderGeometry(r, r, largo, Math.max(8, h.SEG / 2)), acero));
      eje.rotation.x = Math.PI / 2; eje.position.set(w0.centro[0] * k + DX, w0.centro[1] * k, zTabla + largo / 2); grupo.add(eje);
      const tuerca = sinToque(new T.Mesh(new T.CylinderGeometry(r * 1.9, r * 1.9, g0 * 0.35, 6), h.material(M.tuerca)));
      tuerca.rotation.x = Math.PI / 2; tuerca.position.set(w0.centro[0] * k + DX, w0.centro[1] * k, zf); grupo.add(tuerca);
    }

    for (const w of d.ruedas) {
      const col = w.color ? h.varCss(`--${w.color}`, HEX[w.color] || '#777') : M.neutra, R = w.r * k, c = P(w.centro);
      const giro = new T.Group(); giro.position.copy(c); grupo.add(giro);
      const cuerpo = new T.Group(); giro.add(cuerpo);
      let toque;
      if (w.tipo === 'engranaje') {
        const m = 2 * R / w.z, forma_ = new T.Shape(contorno(R, w.z, m).map(p => new T.Vector2(p[0], p[1])));
        if (w.z >= 20) for (let q = 0; q < 5; q++) {
          const a = TAU * q / 5 + Math.PI / 5, hx = 0.56 * R * Math.cos(a), hy = 0.56 * R * Math.sin(a), hr = 0.17 * R;
          const hueco = new T.Path(); hueco.absarc(hx, hy, hr, 0, TAU, true); forma_.holes.push(hueco);
        }
        const geo = new T.ExtrudeGeometry(forma_, { depth: g0, bevelEnabled: !h.ahorro, bevelThickness: g0 * 0.12, bevelSize: m * 0.1, bevelSegments: 1, curveSegments: 6 });
        geo.translate(0, 0, -g0 / 2);
        toque = new T.Mesh(geo, brillo(col, { shininess: 70 }));
        cuerpo.add(toque);
        const cubo = new T.Mesh(new T.CylinderGeometry(R * 0.26, R * 0.26, g0 * 1.25, h.SEG), brillo(col));
        cubo.rotation.x = Math.PI / 2; cuerpo.add(cubo);
        if (w.pedal) {
          const brazo = new T.Mesh(new T.BoxGeometry(R * 1.45, R * 0.13, g0 * 0.5), h.material(M.acero));
          brazo.position.set(R * 0.72, 0, g0 * 0.9); cuerpo.add(brazo);
          const pedal = new T.Mesh(new T.BoxGeometry(R * 0.22, R * 0.5, g0 * 1.6), h.material(M.caucho));
          pedal.position.set(R * 1.42, 0, g0 * 1.6); cuerpo.add(pedal);
        }
      } else if (w.tipo === 'polea') {
        // Polea: un disco con aligeramientos (se ve girar y deja ver el tablero) y dos pestañas que forman el canal
        // por donde va la faja.
        const disco = new T.Shape(); disco.absarc(0, 0, R * 0.97, 0, TAU, false);
        for (let q = 0; q < 4; q++) {
          const a = TAU * q / 4 + Math.PI / 4, hueco = new T.Path();
          hueco.absarc(0.56 * R * Math.cos(a), 0.56 * R * Math.sin(a), 0.2 * R, 0, TAU, true); disco.holes.push(hueco);
        }
        const geo = new T.ExtrudeGeometry(disco, { depth: g0 * 0.7, bevelEnabled: !h.ahorro, bevelThickness: g0 * 0.1, bevelSize: g0 * 0.08, bevelSegments: 1, curveSegments: Math.max(10, h.SEG / 2) });
        geo.translate(0, 0, -g0 * 0.35);
        toque = new T.Mesh(geo, brillo(col, { shininess: 60 }));
        cuerpo.add(toque);
        const rb = Math.max(0.035, g0 * 0.2);
        for (const zz of [-1, 1]) {
          const pest = new T.Mesh(new T.TorusGeometry(R + rb * 0.4, rb * 0.55, 8, h.SEG * 2), brillo(col, { shininess: 80 }));
          pest.position.z = zz * g0 * 0.42; cuerpo.add(pest);
        }
        const cubo = new T.Mesh(new T.CylinderGeometry(R * 0.2, R * 0.2, g0 * 1.3, h.SEG), brillo(col));
        cubo.rotation.x = Math.PI / 2; cuerpo.add(cubo);
      } else {
        // Rueda de bicicleta: llanta del color de la rueda, neumático de caucho, rayos de acero (una sola malla de líneas).
        const llanta = new T.Mesh(new T.TorusGeometry(R * 0.93, R * 0.03, 8, h.SEG * 2), brillo(col, { shininess: 80 }));
        const neum = new T.Mesh(new T.TorusGeometry(R, R * 0.065, 10, h.SEG * 2), h.material(M.caucho, { shininess: 10 }));
        cuerpo.add(llanta, neum); toque = llanta;
        const lin = [];
        for (let q = 0; q < 28; q++) {
          const a = TAU * q / 28, b = a + (q % 2 ? 0.5 : -0.5), zz = (q % 2 ? 1 : -1) * g0 * 0.4;
          lin.push(R * 0.12 * Math.cos(b), R * 0.12 * Math.sin(b), zz, R * 0.92 * Math.cos(a), R * 0.92 * Math.sin(a), 0);
        }
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lin, 3));
        cuerpo.add(sinToque(new T.LineSegments(lg, new T.LineBasicMaterial({ color: new T.Color(M.acero) }))));
        const cubo = new T.Mesh(new T.CylinderGeometry(R * 0.07, R * 0.07, g0 * 1.2, h.SEG), h.material(M.acero));
        cubo.rotation.x = Math.PI / 2; cuerpo.add(cubo);
      }
      toque.userData = { que: w.id, texto: `${w.nombre}: ${w.tipo === 'engranaje' ? `${w.z} dientes` : `radio ${Kit.formatear(w.r, 0)} cm`}. Da ${f1(w.vueltas)} vueltas ${sentidoTxt(w.sentido)}.` };
      tocables.push(toque);
      // El punto crema que cuenta las vueltas (gira con la rueda).
      const rp = w.tipo === 'rueda' ? R * 0.93 : w.tipo === 'polea' ? R * 0.72 : R * 0.7;
      const punto = new T.Mesh(new T.SphereGeometry(Math.max(0.055, Math.min(0.11, R * 0.11)), 12, 8), h.material(M.crema, { emissive: new T.Color(M.crema).multiplyScalar(0.3) }));
      punto.position.set(rp, 0, g0 * (w.tipo === 'rueda' ? 0.2 : 0.62)); punto.scale.z = 0.6; cuerpo.add(punto);
      // La flecha de giro (no gira: dice hacia dónde va la rueda), en tinta, delante de la rueda.
      const ra = w.tipo === 'rueda' ? R * 0.55 : Math.max(R * 0.55, 0.22), tubo = Math.max(0.022, Math.min(0.045, R * 0.045));
      const flecha = new T.Group(); flecha.position.set(c.x, c.y, c.z + g0 * 0.95);
      const tinta = h.material(M.tinta, { transparent: true, opacity: 0.88 });
      const arco = sinToque(new T.Mesh(new T.TorusGeometry(ra, tubo, 6, 20, rad(100)), tinta)); arco.rotation.z = rad(40); flecha.add(arco);
      const fin = w.sentido > 0 ? rad(40) : rad(140), tang = w.sentido > 0 ? fin - Math.PI / 2 : fin + Math.PI / 2;
      const punta = sinToque(new T.Mesh(new T.ConeGeometry(tubo * 2.8, tubo * 6, 10), tinta));
      punta.position.set(ra * Math.cos(fin), ra * Math.sin(fin), 0); punta.rotation.z = tang - Math.PI / 2; flecha.add(punta);
      grupo.add(flecha);
      // Al costado, el rótulo se corre además medio ancho suyo, para no caer sobre su propia rueda.
      const a = rad(w.rotulo), Ro = radioFuera(w, k) + 0.24 + 0.55 * Math.abs(Math.cos(a));
      const base = new T.Vector3(c.x + Ro * Math.cos(a), c.y + Ro * Math.sin(a), c.z + g0 * 2.4);
      const etq = h.etiqueta(base, textoRueda3d(w), { color: w.color });
      if (etq && etq.style) { etq.style.whiteSpace = 'pre-line'; etq.style.textAlign = 'center'; etq.style.lineHeight = '1.15'; }
      u.ruedas[w.id] = { giro, punto, flecha, etq, base, vuelta: Math.floor(w.ahora + 1e-9) };
    }

    // Fajas y cadenas: un tubo del color de la faja (c-h) y marcas que viajan con ella (crema en la faja, eslabones
    // oscuros en la cadena), en una InstancedMesh.
    for (const f of d.fajas || []) {
      const cad = f.tipo === 'cadena', r = Math.max(cad ? 0.05 : 0.04, g0 * (cad ? 0.2 : 0.2));
      const curva = new T.CatmullRomCurve3(f.puntos.map(P), true, 'catmullrom', 0.1);
      const tubo = new T.Mesh(new T.TubeGeometry(curva, Math.min(220, f.puntos.length * 2), r, 6, true), brillo(h.varCss('--c-h', HEX['c-h']), { shininess: cad ? 90 : 25 }));
      tubo.userData = { que: 'faja', texto: cad ? 'La cadena pasa los mismos dientes por el plato y por el piñón.' : 'La faja avanza el mismo largo en el borde de las dos poleas.' };
      tocables.push(tubo); grupo.add(tubo);
      const im = sinToque(new T.InstancedMesh(new T.BoxGeometry(r * (cad ? 1.4 : 1.2), r * (cad ? 2.7 : 2.6), r * 2.4), h.material(cad ? M.caucho : M.crema), f.marcas.length));
      grupo.add(im); u.marcas.push(im);
    }
    // Rótulos de las uniones: lo que ya pasó por ellas.
    // En un eje no va rótulo: el eje de acero que atraviesa las dos ruedas y sus vueltas iguales ya lo dicen.
    for (const un of d.uniones || []) {
      const c = colorUnion(un), el = un.tipo === 'eje' ? null : h.etiqueta(P(un.punto), textoUnion(un), c ? { color: c } : {});
      u.uniones.push(el);
    }
    // El anillo que sale de la rueda de salida al terminar A sus vueltas (en tinta, muy breve).
    if (!quieto) {
      u.anillo = sinToque(new T.Mesh(new T.RingGeometry(0.9, 1, h.SEG * 2), new T.MeshBasicMaterial({ color: new T.Color(M.tinta), transparent: true, opacity: 0, depthWrite: false })));
      u.anillo.visible = false; u.anillo.renderOrder = 3; grupo.add(u.anillo);
    }
    ubicar(T, u, d, h, false);
    return { tocables, aria: alt(d) };
  }

  // Lleva cada cosa a su lugar (lo usan construir y mover: mover deja la escena igual que armarla de nuevo).
  function ubicar(T, u, d, h, vivo) {
    const k = u.k, o = new T.Object3D();
    for (const w of d.ruedas) {
      const x = u.ruedas[w.id];
      x.giro.rotation.z = w.angulo;
      h.moverEtiqueta(x.etq, x.base, textoRueda3d(w));
      const vuelta = Math.floor(w.ahora + 1e-9);
      if (vivo && vuelta > x.vuelta) latir(x.punto, u, h, 1.9);
      x.vuelta = vuelta;
    }
    (d.fajas || []).forEach((f, i) => {
      const im = u.marcas[i];
      if (!im) return;
      f.marcas.forEach((m, j) => {
        const sig = f.marcas[(j + 1) % f.marcas.length];
        o.position.set(m[0] * k + DX, m[1] * k, m[2] * k);
        o.rotation.set(0, 0, Math.atan2(sig[1] - m[1], sig[0] - m[0]) + Math.PI / 2);
        o.updateMatrix(); im.setMatrixAt(j, o.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
    });
    (d.uniones || []).forEach((un, i) => { if (u.uniones[i]) h.moverEtiqueta(u.uniones[i], new T.Vector3(un.punto[0] * k + DX, un.punto[1] * k, un.punto[2] * k), textoUnion(un)); });
    if (vivo && d.fin && !u.fin) final(T, u, d, h);
    u.fin = !!d.fin;
  }
  // Un latido breve (solo dibujo: no cambia ninguna medida). Ni en ahorro ni con movimiento reducido.
  function latir(obj, u, h, cuanto) {
    const A = Kit.ambiente3d;
    if (u.quieto || !A || !A.transicion || !obj) return;
    const s0 = obj.userData.s0 || (obj.userData.s0 = obj.scale.clone());
    A.transicion({ x: 0 }, { x: 1 }, A.DUR.medio, 'lineal', v => { obj.scale.copy(s0).multiplyScalar(1 + (cuanto - 1) * Math.sin(Math.PI * v.x)); h.pedir(); },
      () => { obj.scale.copy(s0); h.pedir(); });
  }
  // A terminó sus vueltas: la rueda de salida late y suelta un anillo.
  function final(T, u, d, h) {
    const A = Kit.ambiente3d, w = d.ruedas.find(x => x.id === d.salida), x = w && u.ruedas[w.id];
    if (u.quieto || !A || !x) return;
    if (A.pulso) A.pulso(x.giro);
    if (!u.anillo) return;
    const R = radioFuera(w, u.k);
    u.anillo.position.copy(x.giro.position); u.anillo.position.z += 0.05; u.anillo.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.largo, 'llegar', v => {
      u.anillo.scale.setScalar(R * (1 + 0.35 * v.k)); u.anillo.material.opacity = 0.6 * (1 - v.k); h.pedir();
    }, () => { u.anillo.visible = false; h.pedir(); });
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Atmósfera común; sin la sombra de contacto de la base: el tablero trae las suyas, pintadas.
    ambiente: { suelo: false },
    clave: d => d.caso || 'ruedas',
    forma: d => forma(d),
    distancia: 8.6, distMin: 4.5, distMax: 16,
    construir,
    mover(T, grupo, d, e, h) {
      const u = grupo.userData && grupo.userData.taller;
      if (!u || u.forma !== forma(d)) return false;
      ubicar(T, u, d, h, true);
      return true;
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rm-engranajes-3d', dibujar, alt, montar, plano, contorno, forma, textoRueda, textoRueda3d, textoUnion, spec: SPEC };
});
