/*
 * Pieza «fis-mesa-aire-3d» (Mesa 5, 17 dic 2026, docs/3d.md): una mesa de aire con dos discos que chocan (o un cañón
 * que dispara su bala) y, detrás, una pizarra con el «antes» y el «ahora»: las cantidades de movimiento de A y de B
 * puestas punta con cola (su suma es la P total, que el choque no cambia) y una barra con la energía cinética total.
 * Sobre la mesa queda la huella de cada disco, su flecha de velocidad y, sobre el centro de masa, la flecha de P.
 * No calcula física (regla 1): posiciones, velocidades, p y Ec salen de plantillas/choques/motor.js (mesa y retroceso)
 * y llegan ya calculadas por la mesa «La mesa de aire» de fisica.impulso-y-choques.
 *
 * Coordenadas de física: x a lo largo de la mesa, y hacia el fondo (en metros); la mesa está en la altura 0.
 * datos = {
 *   caso, vista: { giro, inclinacion }, mesa: { xmin, xmax, ymin, ymax },
 *   discos: [{ x, y, r, vx, vy, cuerpo: 'disco' | 'canon' | 'bala', rotulo }]   A primero, después B
 *   huellas: [[[x, y]…], [[x, y]…]]       el camino que ya recorrió cada disco
 *   cm: { x, y }, P: { x, y }             centro de masa y cantidad de movimiento total (kg·m/s)
 *   chispa: { x, y, s } | null            el destello del choque en su punto de contacto (s de 0 a 1)
 *   pizarra: { antes, ahora, despues }    cada una { p: [{ x, y }, { x, y }], Ec }; despues fija la escala
 *   rotulos: { P, antes, ahora }          textos ya escritos (Ec con su valor, P con su valor)
 *   alt
 * }
 * Los discos son de prueba (data-prueba en el respaldo): se arman con código.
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
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-f': '#6b3dbd', 'c-h': '#c02a5c', 'c-d': '#3d6b0c' };
  // Colores propios de la escena: ninguno se acerca a un color de variable (azul cielo e marfil para los discos).
  const COL = { A: '#2f6fd6', B: '#f3ead6', borde: '#2d2340', riel: '#2c3850', banda: '#4c7fd8', acero: '#6b7482' };
  const K = 0.62;                         // metros → unidades de la escena
  const BAJA = 0.28;                      // la mesa baja un poco para dejar lugar a la pizarra
  const KV = 0.2, KP = 0.03;              // largo de flecha por m/s y por kg·m/s (sobre la mesa)
  const N_HUELLA = 48, N_CHISPA = 16;
  const lista = x => (Array.isArray(x) ? x : []);
  const vistaDe = d => d.vista || { giro: 0, inclinacion: 30 };
  const mesaDe = d => d.mesa || { xmin: -3, xmax: 3, ymin: -1.5, ymax: 1.5 };
  // Pizarra: dos paneles verticales detrás de la mesa (antes a la izquierda, ahora a la derecha).
  const PANEL = { ancho: 1.8, alto: 1.05, sep: 0.96, base: 0.16, barra: 0.78 };
  const zPizarra = d => -(mesaDe(d).ymax * K + 0.3);

  // Escala de la pizarra: fija para todo el caso (antes y después), para que la animación no cambie la medida.
  function escalaP(d) {
    const pz = d.pizarra || {}; let mx = 1e-9;
    for (const q of [pz.antes, pz.despues]) {
      if (!q) continue;
      const [a, b] = lista(q.p);
      if (a) mx = Math.max(mx, Math.hypot(a.x, a.y));
      if (a && b) mx = Math.max(mx, Math.hypot(a.x + b.x, a.y + b.y), Math.hypot(b.x, b.y));
    }
    return 0.66 / mx;
  }
  const escalaEc = d => { const pz = d.pizarra || {}; return Math.max(1e-9, (pz.antes && pz.antes.Ec) || 0, (pz.despues && pz.despues.Ec) || 0); };

  function alt(d) { return d.alt || 'Una mesa de aire con dos discos que chocan y una pizarra con su cantidad de movimiento y su energía. Se gira con el dedo.'; }

  // ---------- Respaldo plano: la mesa vista desde arriba y la pizarra debajo ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function flechaSvg(x1, y1, x2, y2, color, w, clase) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1.5) return '';
    const a = Math.atan2(y2 - y1, x2 - x1), p = Math.min(9, L * 0.45), s = 0.45;
    return `<g class="${clase}"><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2 - p * 0.6 * Math.cos(a))}" y2="${n(y2 - p * 0.6 * Math.sin(a))}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`
      + `<path d="M${n(x2)} ${n(y2)}L${n(x2 - p * Math.cos(a - s))} ${n(y2 - p * Math.sin(a - s))}L${n(x2 - p * Math.cos(a + s))} ${n(y2 - p * Math.sin(a + s))}Z" fill="${color}"/></g>`;
  }
  function dibujar(d) {
    const m = mesaDe(d), W = 320, E = 46, H = 300, ox = W / 2, oy = 78;
    const P2 = (x, y) => [ox + x * E, oy - y * E];
    const partes = [];
    const [a0, a1] = [P2(m.xmin, m.ymax), P2(m.xmax, m.ymin)];
    partes.push(`<rect class="kit-mesa" x="${n(a0[0])}" y="${n(a0[1])}" width="${n(a1[0] - a0[0])}" height="${n(a1[1] - a0[1])}" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="3"/>`);
    lista(d.huellas).forEach((hh, i) => { if (hh.length > 1) partes.push(`<polyline class="kit-huella" points="${hh.map(p => P2(p[0], p[1]).map(n).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="${i ? '2 3' : '6 3'}"/>`); });
    lista(d.discos).forEach((c, i) => {
      const [x, y] = P2(c.x, c.y);
      partes.push(`<circle class="kit-disco" data-prueba="1" cx="${n(x)}" cy="${n(y)}" r="${n(c.r * E)}" fill="${i ? COL.B : COL.A}" stroke="${COL.borde}" stroke-width="1.5"/>`);
      partes.push(`<text x="${n(x)}" y="${n(y + 4)}" font-size="11" font-weight="700" text-anchor="middle" fill="${i ? COL.borde : '#fff'}">${i ? 'B' : 'A'}</text>`);
      const [x2, y2] = P2(c.x + (c.vx || 0) * KV * 2, c.y + (c.vy || 0) * KV * 2);
      partes.push(flechaSvg(x, y, x2, y2, col('c-o'), 3, 'kit-v'));
    });
    if (d.cm && d.P) {
      const [x, y] = P2(d.cm.x, d.cm.y), [x2, y2] = P2(d.cm.x + d.P.x * KP * 2, d.cm.y + d.P.y * KP * 2);
      partes.push(`<circle class="kit-cm" cx="${n(x)}" cy="${n(y)}" r="3.5" fill="currentColor"/>`);
      partes.push(flechaSvg(x, y, x2, y2, col('c-i'), 3, 'kit-P'));
    }
    // Pizarra plana: antes y ahora, con p de A y de B punta con cola y la barra de Ec.
    const pz = d.pizarra || {}, s = escalaP(d) * 70, se = escalaEc(d);
    [['antes', pz.antes, 80], ['ahora', pz.ahora, 240]].forEach(([nom, q, cx]) => {
      if (!q) return;
      const by = 250, x0 = cx - 25;
      partes.push(`<text x="${cx}" y="${by - 90}" font-size="12" font-weight="700" text-anchor="middle" fill="currentColor">${nom === 'antes' ? 'Antes' : 'Ahora'}</text>`);
      const [pa, pb] = lista(q.p);
      if (pa) partes.push(flechaSvg(x0, by - 40, x0 + pa.x * s, by - 40 - pa.y * s, col('c-i'), 4, 'kit-pA'));
      if (pa && pb) partes.push(flechaSvg(x0 + pa.x * s, by - 40 - pa.y * s, x0 + (pa.x + pb.x) * s, by - 40 - (pa.y + pb.y) * s, col('c-i'), 2.5, 'kit-pB'));
      const alto = 70 * (q.Ec || 0) / se;
      partes.push(`<rect class="kit-ec" x="${cx + 45}" y="${n(by - alto)}" width="12" height="${n(Math.max(0, alto))}" fill="currentColor"/>`);
      partes.push(`<text x="${cx + 51}" y="${by + 14}" font-size="10" text-anchor="middle" fill="currentColor">${esc(nom === 'antes' ? (d.rotulos && d.rotulos.antes) || '' : (d.rotulos && d.rotulos.ahora) || '')}</text>`);
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué objetos arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.caso || '', mesaDe(d), lista(d.discos).map(c => [c.cuerpo, Math.round(c.r * 1000)])]);
  // Cuántas mallas arma la escena viva (presupuesto de docs/3d.md: 60). Lo usa la prueba.
  const mallas = d => 1 + 1 + 4 + 4                       // superficie, losa, rieles, patas
    + lista(d.discos).reduce((s, c) => s + (c.cuerpo === 'canon' ? 5 : c.cuerpo === 'bala' ? 1 : 3), 0)
    + lista(d.discos).length * 2                          // flechas de velocidad (asta y punta)
    + 2 + 2                                               // flecha de P, el centro de masa y su tallo
    + 2 * (1 + 1 + 1 + 4 + 1) + 1                         // paneles (tabla, marco, cero, dos flechas, barra) y el fantasma de Ec
    + 1;                                                  // chispas (Points)

  // ---------- En vivo ----------
  // Una flecha que se mueve sin rearmarse: asta y punta de largo 1 a lo largo de +x; poner() la orienta y la estira.
  function flechaViva(T, h, color, r) {
    const g = new T.Group(), mat = h.material(color);
    const ga = new T.CylinderGeometry(r, r, 1, 10); ga.rotateZ(-Math.PI / 2); ga.translate(0.5, 0, 0);
    const gp = new T.ConeGeometry(r * 2.6, 1, 14); gp.rotateZ(-Math.PI / 2); gp.translate(-0.5, 0, 0);
    const asta = new T.Mesh(ga, mat), punta = new T.Mesh(gp, mat);
    g.add(asta); g.add(punta);
    const X = new T.Vector3(1, 0, 0);
    return { g, poner(de, vec) {
      const L = vec.length();
      g.visible = L > 0.02;
      if (!g.visible) return;
      const pt = Math.min(r * 7, L * 0.45);
      g.position.copy(de); g.quaternion.setFromUnitVectors(X, vec.clone().normalize());
      asta.scale.set(Math.max(1e-3, L - pt * 0.8), 1, 1); punta.scale.set(pt, 1, 1); punta.position.set(L, 0, 0);
    } };
  }
  // Textura de la superficie: los agujeros por donde sale el aire (lienzo de 256 px, sin archivos).
  // Textura de la superficie: los agujeros por donde sale el aire y las marcas de una mesa de hockey de aire (lienzo de
  // 512 × 256 px, sin archivos). Las marcas son de un azul pálido: no compiten con las flechas.
  function texturaMesa(T, oscuro) {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(256, 128, 20, 256, 128, 300);
    g.addColorStop(0, oscuro ? '#56607a' : '#f4f8fc'); g.addColorStop(1, oscuro ? '#454e64' : '#dfe7f0');
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = oscuro ? 'rgba(170,195,235,0.45)' : 'rgba(80,130,205,0.42)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(256, 8); x.lineTo(256, 248); x.stroke();
    x.beginPath(); x.arc(256, 128, 46, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(0, 128, 70, -Math.PI / 2, Math.PI / 2); x.stroke();
    x.beginPath(); x.arc(512, 128, 70, Math.PI / 2, Math.PI * 1.5); x.stroke();
    x.strokeRect(6, 6, 500, 244);
    x.fillStyle = oscuro ? 'rgba(0,0,0,0.32)' : 'rgba(61,75,102,0.22)';
    for (let i = 0; i < 32; i++) for (let j = 0; j < 16; j++) { x.beginPath(); x.arc(8 + i * 16, 8 + j * 16, 1.6, 0, Math.PI * 2); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    return t;
  }

  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso || '',
    // Más cerca que antes (7,4): en un celular de 360 px la mesa quedaba chica y los rótulos de la pizarra se pisaban.
    distancia: 6, distMin: 3.8, distMax: 13,
    construir(T, grupo, d, e, h) {
      const m = mesaDe(d), osc = h.oscuro(), tinta = h.varCss('--ink', '#2d2340');
      const cV = h.varCss('--c-o', VAR['c-o']), cP = h.varCss('--c-i', VAR['c-i']);
      const L = (m.xmax - m.xmin) * K, A = (m.ymax - m.ymin) * K, cx = (m.xmax + m.xmin) / 2 * K, cz = -(m.ymax + m.ymin) / 2 * K;
      // La mesa: superficie con agujeros, losa, cuatro rieles acolchados y cuatro patas.
      const tex = texturaMesa(T, osc);
      const sup = new T.Mesh(new T.BoxGeometry(L, 0.04, A), h.material(tex ? '#ffffff' : (osc ? '#4b5466' : '#e9eef3'), tex ? { map: tex } : {}));
      sup.position.set(cx, -0.02 - BAJA, cz); grupo.add(sup);
      const losa = new T.Mesh(new T.BoxGeometry(L + 0.24, 0.16, A + 0.24), h.material(COL.riel));
      losa.position.set(cx, -0.12 - BAJA, cz); grupo.add(losa);
      // Rieles con su banda acolchada azul (el borde que detiene los discos al final de la toma).
      const riel = (w, dd, x, z) => { const r = new T.Mesh(new T.BoxGeometry(w, 0.1, dd), h.material(COL.banda)); r.position.set(x, 0.03 - BAJA, z); grupo.add(r); };
      riel(L + 0.24, 0.12, cx, cz + A / 2 + 0.06); riel(L + 0.24, 0.12, cx, cz - A / 2 - 0.06);
      riel(0.12, A, cx - L / 2 - 0.06, cz); riel(0.12, A, cx + L / 2 + 0.06, cz);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const p = new T.Mesh(new T.BoxGeometry(0.1, 0.55, 0.1), h.material(COL.riel));
        p.position.set(cx + sx * (L / 2 - 0.1), -0.47 - BAJA, cz + sz * (A / 2 - 0.1)); grupo.add(p);
      }
      // Discos: cuerpo, tapa y el cojín de aire (un anillo claro, translúcido); el cañón lleva su tubo; la bala es esfera.
      const discos = lista(d.discos).map((c, i) => {
        const g = new T.Group(), R = c.r * K, colr = i ? COL.B : COL.A;
        if (c.cuerpo === 'bala') {
          g.add(new T.Mesh(new T.SphereGeometry(R, h.SEG, h.SEG / 2), h.material(osc ? '#f3ead6' : '#3a3346')));
          g.userData.alto = R;
        } else {
          const alto = 0.09 + 0.05 * R;
          const cuerpo = new T.Mesh(new T.CylinderGeometry(R, R * 1.02, alto, h.SEG), h.material(colr));
          cuerpo.position.y = alto / 2 + 0.015; g.add(cuerpo);
          const tapa = new T.Mesh(new T.CylinderGeometry(R * 0.55, R * 0.62, 0.03, h.SEG), h.material(i ? '#d9cdb2' : '#1f4fa8'));
          tapa.position.y = alto + 0.03; g.add(tapa);
          const aire = new T.Mesh(new T.RingGeometry(R * 1.02, R * 1.25, h.SEG), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: osc ? 0.18 : 0.55, side: T.DoubleSide, depthWrite: false }));
          aire.rotation.x = -Math.PI / 2; aire.position.y = 0.004; g.add(aire);
          if (c.cuerpo === 'canon') {
            const tubo = new T.Mesh(new T.CylinderGeometry(R * 0.26, R * 0.34, R * 1.8, h.SEG / 2), h.material(COL.acero));
            tubo.rotation.z = -Math.PI / 2 + 0.1; tubo.position.set(R * 0.7, alto + 0.14, 0); g.add(tubo);
            const anillo = new T.Mesh(new T.TorusGeometry(R * 0.3, R * 0.07, 8, h.SEG / 2), h.material('#c9ccd3'));
            anillo.rotation.y = Math.PI / 2; anillo.position.set(R * 1.55, alto + 0.2, 0); g.add(anillo);
          }
          g.userData.alto = alto + 0.05;
        }
        grupo.add(g);
        const flecha = flechaViva(T, h, cV, 0.022); grupo.add(flecha.g);
        // Huella: puntos que deja el disco a intervalos iguales de tiempo (más separados = más rápido).
        const huella = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: new T.Color(i ? (osc ? '#f3ead6' : '#9a8558') : COL.A), size: 0.05, transparent: true, opacity: 0.8, depthWrite: false }));
        huella.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N_HUELLA * 3), 3));
        grupo.add(huella);
        const etq = h.etiqueta(new T.Vector3(), c.rotulo || '', { color: 'c-f' });
        return { g, flecha, huella, etq, R };
      });
      // Centro de masa y la flecha de P (turquesa) que flota sobre él.
      const cm = new T.Mesh(new T.SphereGeometry(0.05, 14, 10), h.material(tinta));
      grupo.add(cm);
      const tallo = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.42, 6), h.material(tinta, { transparent: true, opacity: 0.5 }));
      grupo.add(tallo);
      const flechaP = flechaViva(T, h, cP, 0.036); grupo.add(flechaP.g);
      // Pizarra: dos tablas, cada una con pA y pB punta con cola y la barra de Ec (tinta); en «ahora», el fantasma de antes.
      const tabla = osc ? '#2b2533' : '#fbf7ef', zp = zPizarra(d);
      const paneles = ['antes', 'ahora'].map((nom, k) => {
        const x0 = (k ? 1 : -1) * PANEL.sep;
        const t = new T.Mesh(new T.BoxGeometry(PANEL.ancho, PANEL.alto, 0.04), new T.MeshBasicMaterial({ color: new T.Color(tabla) }));
        t.position.set(x0, PANEL.base + PANEL.alto / 2 - BAJA, zp - 0.03); grupo.add(t);
        const marco = new T.Mesh(new T.BoxGeometry(PANEL.ancho + 0.1, PANEL.alto + 0.1, 0.04), h.material(COL.riel));
        marco.position.set(x0, PANEL.base + PANEL.alto / 2 - BAJA, zp - 0.06); grupo.add(marco);
        // Eje del cero: una línea fina por el origen de las flechas.
        const cero = new T.Mesh(new T.BoxGeometry(PANEL.ancho - 0.5, 0.008, 0.01), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.25 }));
        cero.position.set(x0 - 0.17, PANEL.base + 0.5 - BAJA, zp); grupo.add(cero);
        const pa = flechaViva(T, h, cP, 0.026), pb = flechaViva(T, h, cP, 0.018);
        pb.g.traverse(o => { if (o.isMesh) o.material = h.material(cP, { transparent: true, opacity: 0.7 }); });
        grupo.add(pa.g); grupo.add(pb.g);
        const ec = new T.Mesh(new T.BoxGeometry(0.11, 1, 0.05), h.material(tinta)); grupo.add(ec);
        const titulo = h.etiqueta(new T.Vector3(x0 + (k ? 0.12 : -0.12), PANEL.base + PANEL.alto - 0.1 - BAJA, zp), k ? 'Ahora' : 'Antes', {});
        const etP = h.etiqueta(new T.Vector3(), '', { color: 'c-i' });
        return { x0, pa, pb, ec, titulo, etP };
      });
      const fantasma = new T.Mesh(new T.BoxGeometry(0.2, 1, 0.03), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.16, depthWrite: false }));
      grupo.add(fantasma);
      // Chispas del choque: puntos que salen del contacto y se apagan (solo si el equipo no está en modo ahorro).
      const chispas = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: 0xfff3c4, size: 0.07, transparent: true, opacity: 0, depthWrite: false }));
      chispas.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N_CHISPA * 3), 3));
      grupo.add(chispas);
      grupo.userData.vivos = { discos, cm, tallo, flechaP, paneles, fantasma, chispas };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: discos.map(q => q.g), aria: alt(d) };
    },
    tocar: o => 'Un disco de la mesa de aire: casi no roza. Cambia su masa y su rapidez con − y +.',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos; if (!q) return false;
      const V = (x, y, alto) => new T.Vector3(x * K, (alto || 0) - BAJA, -y * K);
      lista(d.discos).forEach((c, i) => {
        const r = q.discos[i]; if (!r) return;
        r.g.position.copy(V(c.x, c.y, 0));
        const alto = r.g.userData.alto + 0.03;
        r.flecha.poner(V(c.x, c.y, alto), new T.Vector3((c.vx || 0) * KV, 0, -(c.vy || 0) * KV));
        h.moverEtiqueta(r.etq, V(c.x + (i ? 0.6 : -0.6), c.y - c.r - 0.35, 0.05), c.rotulo || '');   // separados: pegados, A y B no se pisan
        const hh = lista(d.huellas)[i] || [], at = r.huella.geometry.getAttribute('position'), nn = Math.min(N_HUELLA, hh.length);
        for (let k = 0; k < nn; k++) at.setXYZ(k, hh[k][0] * K, 0.015 - BAJA, -hh[k][1] * K);
        at.needsUpdate = true; r.huella.geometry.setDrawRange(0, nn); r.huella.geometry.computeBoundingSphere();
      });
      if (d.cm) {
        q.cm.position.copy(V(d.cm.x, d.cm.y, 0.05));
        q.flechaP.poner(V(d.cm.x, d.cm.y, 0.42), new T.Vector3((d.P ? d.P.x : 0) * KP * 1.6, 0, -(d.P ? d.P.y : 0) * KP * 1.6));
        q.tallo.position.copy(V(d.cm.x, d.cm.y, 0.21));
      }
      // Pizarra: la misma escala para antes y después.
      const pz = d.pizarra || {}, s = escalaP(d), se = escalaEc(d), zp = zPizarra(d) + 0.03;
      [pz.antes, pz.ahora].forEach((pq, k) => {
        const pn = q.paneles[k]; if (!pn || !pq) return;
        const [pa, pb] = lista(pq.p), o = new T.Vector3(pn.x0 - 0.17, PANEL.base + 0.5 - BAJA, zp);
        const va = new T.Vector3(pa ? pa.x * s : 0, pa ? pa.y * s : 0, 0), vb = new T.Vector3(pb ? pb.x * s : 0, pb ? pb.y * s : 0, 0);
        // B sale de la punta de A, un poco más arriba: si van por la misma recta, no se tapan.
        pn.pa.poner(o, va); pn.pb.poner(o.clone().add(va).add(new T.Vector3(0, 0.07, 0)), vb);
        h.moverEtiqueta(pn.etP, new T.Vector3(pn.x0 + (k ? 0.12 : -0.12), PANEL.base - 0.13 - BAJA, zp), k ? (d.rotulos && d.rotulos.P) || '' : (d.rotulos && d.rotulos.Pantes) || '');
        const alto = Math.max(1e-3, PANEL.barra * (pq.Ec || 0) / se), bx = pn.x0 + PANEL.ancho / 2 - 0.22;
        pn.ec.scale.y = alto; pn.ec.position.set(bx, PANEL.base + 0.08 + alto / 2 - BAJA, zp); pn.ec.visible = (pq.Ec || 0) > 1e-9;
        h.moverEtiqueta(pn.titulo, new T.Vector3(pn.x0 + (k ? 0.12 : -0.12), PANEL.base + PANEL.alto - 0.1 - BAJA, zp), `${k ? 'Ahora' : 'Antes'} · ${k ? (d.rotulos && d.rotulos.ahora) || '' : (d.rotulos && d.rotulos.antes) || ''}`);
        if (k === 1) {
          const fa = Math.max(1e-3, PANEL.barra * ((pz.antes && pz.antes.Ec) || 0) / se);
          q.fantasma.scale.y = fa; q.fantasma.position.set(bx, PANEL.base + 0.08 + fa / 2 - BAJA, zp + 0.035);
          q.fantasma.visible = Math.abs(fa - alto) > 0.01;
        }
      });
      // Chispas: salen del contacto en abanico y se apagan con s.
      const ch = d.chispa, mat = q.chispas.material;
      if (ch && !h.ahorro && ch.s >= 0 && ch.s <= 1) {
        const at = q.chispas.geometry.getAttribute('position'), rr = 0.04 + 0.32 * ch.s;
        for (let k = 0; k < N_CHISPA; k++) {
          const a = k / N_CHISPA * Math.PI * 2, sube = 0.05 + 0.25 * Math.sin(ch.s * Math.PI) * ((k % 3) / 2 + 0.5);
          at.setXYZ(k, ch.x * K + rr * Math.cos(a), sube - BAJA, -ch.y * K + rr * Math.sin(a));
        }
        at.needsUpdate = true; q.chispas.geometry.computeBoundingSphere();
        mat.opacity = 0.95 * (1 - ch.s); q.chispas.visible = true;
      } else { mat.opacity = 0; q.chispas.visible = false; }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-mesa-aire-3d', dibujar, alt, montar, plano: dibujar, forma, mallas, escalaP, COL };
});
