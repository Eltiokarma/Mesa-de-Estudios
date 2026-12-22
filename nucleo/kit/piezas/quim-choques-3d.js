/*
 * Pieza «quim-choques-3d» (Mesa 5, 17 dic 2026, docs/3d.md): choques que reaccionan, en cámara lenta, sobre un banco de
 * laboratorio. Va sobre la base común nucleo/kit/vivo3d.js, con la atmósfera de las mesas (ambiente).
 *
 * Afirmación de la figura: solo reaccionan los choques con energía suficiente y buena orientación; calentar, concentrar,
 * moler el sólido o poner un catalizador hace que haya más de esos choques cada segundo. Todo lo calcula
 * nucleo/choques3d.js (escena, regla 1); la pieza solo lo dibuja. Girar no cambia nada.
 *
 * Dos vistas (datos = Choques3d.escena(valores) + { alt }):
 *   cajas    (temperatura, concentracion, superficie, catalizador) dos cajas de vidrio lado a lado: a la izquierda la de
 *            base (25 °C, 4 + 4, el sólido entero o sin catalizador) y a la derecha la del alumno. En cada una: las
 *            partículas (A, con su punta reactiva clara; B, amarilla; C, A y B unidas; en el sólido, burbujas del gas que
 *            se forma), un destello dorado con chispas en cada choque eficaz y una nube tenue en los que no; encima, el
 *            rótulo del factor (de su color) y el de lo que pasó en el último choque; delante, una ficha violeta por cada
 *            reacción (la huella que queda: se compara de un vistazo) con su cuenta. En temperatura, un termómetro al
 *            costado de cada caja; con catalizador, una malla metálica en el piso.
 *   barrera  el perfil de energía como una loma: las partículas salen de los reactivos con la energía de su choque,
 *            suben hasta donde les alcanza y vuelven, o pasan la cima (destello) y bajan a los productos. La flecha
 *            turquesa es Eₐ; la franja carmín, la energía típica RT, que sube al calentar; con catalizador, la loma baja y
 *            el camino viejo queda punteado.
 * Colores: las partículas con tonos propios (azul, amarillo), nunca un color de variable; las variables (T carmín,
 * concentración naranja, superficie verde, Eₐ turquesa, lo que reaccionó violeta) solo en lo que las representa. El
 * banco y el vidrio, en tonos de la cáscara.
 *
 * Presupuesto (docs/3d.md): InstancedMesh para cada tipo de átomo, burbujas, trozos, destellos y fichas; unas 30 mallas
 * con las cajas, los termómetros y el banco; a lo sumo 24 + 24 + 24 esferas de 10 × 7 caras (140 triángulos): ~12 000.
 * Animación (docs/3d.md §6): forma(datos) cambia solo con los parámetros de las cajas (no con t); mover reescribe matrices.
 * Respaldo (dibujar): lo mismo proyectado desde la vista de partida, con círculos; los objetos (cajas, loma, termómetro)
 * son dibujo de prueba (data-prueba).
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
  const fmt = (x, d) => Kit.formatear(x, d);
  const OFF = [-1.3, 1.3];                                   // centro de cada caja (x)
  const RA = 0.12, DA = 0.1, RB = 0.13, RG = 0.07;           // radios y media separación de A; B; burbuja
  const KE = 0.26, BASE = -1.3;                              // barrera: unidades de altura por kJ/mol y piso de la loma
  // Tonos propios de las partículas (lejos de los cinco colores de variable: ΔE OK ≥ 0,10 en claro y en oscuro).
  const TONO = { punta: '#7fb2ff', cola: '#1e3f8a', B: '#f2cf4a', marmol: '#e6dfd3', burbuja: '#ffffff', chispa: '#fff1b8', nube: '#8f8aa0' };
  const MUNDO = {
    claro: { azulejo: '#ede3d8', junta: '#dccfc2', sombra: '52,36,58', arista: '#5b4d68', vidrio: '#e9eef3', vidrioA: 0.10, loma: '#e4d6c6', malla: '#a7adb6' },
    oscuro: { azulejo: '#3a3048', junta: '#2b2337', sombra: '8,4,14', arista: '#d8cfe4', vidrio: '#c9c2d6', vidrioA: 0.07, loma: '#5a4d6b', malla: '#7d8592' },
  };
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VISTA = { cajas: { giro: 14, inclinacion: 16 }, barrera: { giro: 8, inclinacion: 10 } };
  const vista = d => (d.barrera ? VISTA.barrera : VISTA.cajas);

  // ---------- Textos (los mismos en el 3D y en el respaldo) ----------
  const TROZOS = { 1: 'sólido entero', 8: '8 trozos', 27: '27 trozos' };
  function factor(caja, caso) {
    const p = caja.p;
    if (caso === 'temperatura') return { texto: `${fmt(p.T, 0)} °C`, color: 'c-h' };
    if (caso === 'concentracion') return { texto: `${p.n} A + ${p.n} B`, color: 'c-o' };
    if (caso === 'superficie') return { texto: TROZOS[p.trozos] || `${p.trozos} trozos`, color: 'c-d' };
    return { texto: `Eₐ ${fmt(caja.v.ea, 0)} kJ/mol`, color: 'c-i' };
  }
  const QUE = { eficaz: '¡reaccionan!', energia: 'les faltó energía', orientacion: 'chocaron de costado', pasa: '¡pasa la cima!' };
  const cuentaTexto = c => `${c.formados} ${c.formados === 1 ? 'reaccionó' : 'reaccionaron'}`;
  function alt(d) {
    if (d.alt) return d.alt;
    if (d.barrera) { const B = d.barrera; return `Perfil de energía con barrera de ${fmt(B.alto, 0)} kJ/mol; energía típica ${fmt(B.rt, 1)} kJ/mol; pasaron ${B.pasan} de ${B.lanzadas} partículas.`; }
    return `Dos cajas en cámara lenta: ${d.cajas.map(c => `${factor(c, d.caso).texto}, ${cuentaTexto(c)}`).join('; ')}.`;
  }

  // ---------- Geometría común (pura) ----------
  function euler(p, a, b) {                                   // como el grupo de vivo3d: inclinación en x, giro en y
    let [x, y, z] = p;
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x, y, z];
  }
  const girar = (p, giro, inc) => euler(p, rad(inc || 0), rad(giro || 0));
  const enCaja = (k, p) => [p[0] + OFF[k], p[1], p[2]];
  // Los átomos de una partícula: [{ tono, p, r }]
  function atomos(m) {
    if (m.tipo === 'A') return [{ tono: 'punta', p: suma(m.pos, m.eje, DA), r: RA }, { tono: 'cola', p: suma(m.pos, m.eje, -DA), r: RA }];
    if (m.tipo === 'B') return [{ tono: 'B', p: m.pos, r: RB }];
    if (m.tipo === 'C') { const s = 0.6 + 0.4 * m.nace; return [{ tono: 'cola', p: suma(m.pos, m.eje, -DA - 0.1), r: RA * s }, { tono: 'punta', p: suma(m.pos, m.eje, DA - 0.1), r: RA * s }, { tono: 'B', p: suma(m.pos, m.eje, DA + RA + RB - 0.12), r: RB * s }]; }
    return [{ tono: 'burbuja', p: m.pos, r: RG * (0.4 + 0.6 * m.nace) }];
  }
  const suma = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  // Fichas de lo que reaccionó: una fila delante de la caja, en el banco.
  const ficha = (k, i) => [OFF[k] - 0.7 + (i % 8) * 0.2, -0.99, 1.3 + Math.floor(i / 8) * 0.22];
  // La loma de la barrera, en la escena.
  const lomaY = (B, x) => KE * B.altura(x);

  // ---------- Respaldo plano ----------
  function plano(d) {
    const W = 320, H = 260, E = d.barrera ? 62 : 58, v = vista(d), cx = W / 2, cy = d.barrera ? 150 : 128;
    const p2 = p => { const q = girar(p, v.giro, v.inclinacion); return [cx + q[0] * E, cy - q[1] * E, q[2]]; };
    const r = Math.round, k = x => Math.round(x * 10) / 10;
    let s = '';
    const rot = [];
    if (d.barrera) {
      const B = d.barrera, pts = [];
      for (let i = 0; i <= 60; i++) { const x = B.xr + (B.xp - B.xr) * i / 60; pts.push(p2([x, lomaY(B, x), 0.7])); }
      s += `<g data-prueba="1"><path d="M${pts.map(q => `${k(q[0])} ${k(q[1])}`).join('L')}" fill="none" stroke="currentColor" stroke-width="2.4"/></g>`;
      const top = p2([0, lomaY(B, 0), 0.7]), pie = p2([0, 0, 0.7]), rt = [p2([B.xr, KE * B.rt, 0.7]), p2([-0.3, KE * B.rt, 0.7])];
      s += `<line x1="${k(pie[0])}" y1="${k(pie[1])}" x2="${k(top[0])}" y2="${k(top[1])}" stroke="var(--c-i)" stroke-width="3" class="kit-ea"/>`;
      s += `<line x1="${k(rt[0][0])}" y1="${k(rt[0][1])}" x2="${k(rt[1][0])}" y2="${k(rt[1][1])}" stroke="var(--c-h)" stroke-width="4" stroke-opacity="0.6" class="kit-rt"/>`;
      for (const b of B.bolas) { const q = p2([b.x, lomaY(B, b.x) + RB, b.z]); s += `<circle cx="${k(q[0])}" cy="${k(q[1])}" r="${k(RB * E)}" fill="${TONO.B}" stroke="currentColor" stroke-opacity="0.4" class="kit-bola"/>`; }
      rot.push({ t: `Eₐ = ${fmt(B.alto, 0)} kJ/mol`, c: 'c-i', p: [top[0], top[1] - 10] }, { t: `energía típica ${fmt(B.rt, 1)} kJ/mol`, c: 'c-h', p: [rt[0][0] + 60, rt[0][1] - 10] },
        { t: `pasaron ${B.pasan} de ${B.lanzadas}`, c: 'c-f', p: [W - 70, H - 14] });
    } else {
      const items = [];
      d.cajas.forEach((c, i) => {
        const L = 1, vs = [-L, L], es = [];
        for (const x of vs) for (const y of vs) for (const z of vs) es.push(p2(enCaja(i, [x, y, z])));
        let ar = '';
        for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([0, 1, 2].filter(j => ((a >> j) & 1) !== ((b >> j) & 1)).length === 1) ar += `<line x1="${k(es[a][0])}" y1="${k(es[a][1])}" x2="${k(es[b][0])}" y2="${k(es[b][1])}"/>`;
        s += `<g data-prueba="1" class="kit-caja" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2">${ar}</g>`;
        for (const q of c.bloques || []) { const z = p2(enCaja(i, q.c)); items.push({ z: z[2], s: `<rect x="${k(z[0] - q.lado * E / 2)}" y="${k(z[1] - q.lado * E / 2)}" width="${k(q.lado * E)}" height="${k(q.lado * E)}" fill="${TONO.marmol}" stroke="currentColor" stroke-opacity="0.4" class="kit-trozo"/>` }); }
        for (const m of c.moleculas) for (const a of atomos(m)) { const z = p2(enCaja(i, a.p)); items.push({ z: z[2], s: `<circle cx="${k(z[0])}" cy="${k(z[1])}" r="${k(a.r * E)}" fill="${TONO[a.tono]}" stroke="currentColor" stroke-opacity="0.35" class="kit-part kit-${m.tipo}"/>` }); }
        for (const f of c.destellos) if (f.eficaz) { const z = p2(enCaja(i, f.pos)); items.push({ z: z[2] + 1, s: `<circle cx="${k(z[0])}" cy="${k(z[1])}" r="${k(0.3 * E)}" fill="${TONO.chispa}" fill-opacity="${k(0.3 + 0.6 * f.fuerza)}" class="kit-destello"/>` }); }
        for (let j = 0; j < c.formados; j++) { const z = p2(ficha(i, j)); s += `<rect x="${k(z[0] - 4)}" y="${k(z[1] - 4)}" width="8" height="8" rx="1.5" fill="var(--c-f)" class="kit-ficha"/>`; }
        const top = p2(enCaja(i, [0, 1.25, 0])), pie = p2(ficha(i, 5));
        const fa = factor(c, d.caso);
        rot.push({ t: fa.texto, c: fa.color, p: [top[0], top[1] - 4] }, { t: cuentaTexto(c), c: 'c-f', p: [pie[0], pie[1] + 22] });
      });
      items.sort((a, b) => a.z - b.z);
      s += items.map(x => x.s).join('');
    }
    const ro = rot.map(x => `<text x="${r(Math.max(40, Math.min(W - 40, x.p[0])))}" y="${r(Math.max(14, Math.min(H - 4, x.p[1])))}" font-size="13" font-weight="700" text-anchor="middle" fill="var(--${x.c})" paint-order="stroke" stroke="var(--card, #fffaf6)" stroke-width="3" class="kit-rotulo">${x.t}</text>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s}${ro}</svg>`;
  }
  const dibujar = d => plano(d);

  // ---------- En vivo ----------
  let banco = null;
  function texturaBanco(T, M) {
    const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), paso = n / 12;
    g.fillStyle = M.azulejo; g.fillRect(0, 0, n, n);
    g.strokeStyle = M.junta; g.lineWidth = 2;
    for (let k = 0; k <= 12; k++) { g.beginPath(); g.moveTo(k * paso, 0); g.lineTo(k * paso, n); g.moveTo(0, k * paso); g.lineTo(n, k * paso); g.stroke(); }
    for (const x of [0.36, 0.64]) {                                  // la sombra de cada caja, pintada en el banco
      const s = g.createRadialGradient(n * x, n * 0.5, 0, n * x, n * 0.5, n * 0.17);
      s.addColorStop(0, `rgba(${M.sombra},0.26)`); s.addColorStop(1, `rgba(${M.sombra},0)`);
      g.fillStyle = s; g.fillRect(0, 0, n, n);
    }
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(n / 2, n / 2, n * 0.18, n / 2, n / 2, n / 2);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.65, 'rgba(0,0,0,0.7)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, n, n);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function colocar(T, u, d, h) {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color();
    const extras = !h.ahorro && !reducido();
    const usados = { punta: 0, cola: 0, B: 0, burbuja: 0, trozo: 0, destello: 0, ficha: 0 };
    const poner = (clave, pos, r, color) => {
      const im = u.im[clave]; if (!im || usados[clave] >= im.instanceMatrix.count) return;
      p.set(pos[0], pos[1], pos[2]); s.setScalar(r); m4.compose(p, q, s); im.setMatrixAt(usados[clave], m4);
      if (color && im.instanceColor) im.setColorAt(usados[clave], color);
      usados[clave]++;
    };
    const chispas = u.chispas ? u.chispas.geometry.attributes.position.array : null; let nch = 0;
    const chispa = (pos, f, sem) => {
      if (!chispas || !extras) return;
      for (let j = 0; j < 8 && nch < chispas.length / 3; j++) {
        const a = sem * 7.1 + j * 0.785, b = sem * 3.3 + j * 1.9, rr = 0.12 + 0.45 * (1 - f);
        chispas[3 * nch] = pos[0] + rr * Math.cos(a) * Math.cos(b * 0.3); chispas[3 * nch + 1] = pos[1] + rr * Math.sin(b * 0.3) + 0.1 * (1 - f); chispas[3 * nch + 2] = pos[2] + rr * Math.sin(a) * Math.cos(b * 0.3);
        nch++;
      }
    };
    if (d.barrera) {
      const B = d.barrera;
      for (const b of B.bolas) {
        const pos = [b.x, lomaY(B, b.x) + RB + 0.02, b.z];
        poner('B', pos, 1);
        if (b.cima) { const f = 1 - Math.abs(b.x) / 0.25; poner('destello', [0, lomaY(B, 0) + 0.25, b.z], 0.2 + 0.25 * f, u.dorado.clone().multiplyScalar(0.4 + 0.6 * f)); chispa(pos, f, b.z * 10); }
      }
      for (let j = 0; j < B.pasan; j++) poner('ficha', [B.xp - 0.15 - (j % 10) * 0.16, BASE + 0.08, 0.95 + Math.floor(j / 10) * 0.16], 1);
      if (u.etq.cuenta) h.moverEtiqueta(u.etq.cuenta, new T.Vector3(B.xp - 0.85, BASE - 0.4, 1.1), `pasaron ${B.pasan} de ${B.lanzadas}`);
      if (u.etq.que) {
        const ul = B.ultimo;
        u.etq.que.style.visibility = ul ? 'visible' : 'hidden';
        if (ul) h.moverEtiqueta(u.etq.que, new T.Vector3(0, lomaY(B, 0) + 0.65, 0), QUE.pasa);
      }
    } else {
      d.cajas.forEach((cj, k) => {
        for (const m of cj.moleculas) for (const a of atomos(m)) poner(a.tono, enCaja(k, a.p), a.r / (a.tono === 'B' ? RB : a.tono === 'burbuja' ? RG : RA));
        for (const b of cj.bloques || []) poner('trozo', enCaja(k, b.c), b.lado);
        cj.destellos.forEach((f, j) => {
          if (f.eficaz) { poner('destello', enCaja(k, f.pos), 0.18 + 0.28 * Math.sqrt(1 - f.fuerza), u.dorado.clone().multiplyScalar(0.25 + 0.75 * f.fuerza)); chispa(enCaja(k, f.pos), f.fuerza, j + k * 5 + f.pos[0]); }
          else if (extras) poner('destello', enCaja(k, f.pos), 0.1 + 0.08 * (1 - f.fuerza), u.nube.clone().multiplyScalar(0.5 * f.fuerza));
        });
        for (let j = 0; j < cj.formados; j++) poner('ficha', ficha(k, j), 1);
        const e = u.etq.caja[k];
        if (e) {
          h.moverEtiqueta(e.cuenta, new T.Vector3(OFF[k], -1.25, 1.75), cuentaTexto(cj));
          const ul = cj.ultimo;
          e.que.style.visibility = ul ? 'visible' : 'hidden';
          // El aviso sigue al choque solo a medias y cada caja tiene su altura: en el celular los dos avisos, uno por caja,
          // ya no se pisan cuando los choques caen cerca de la pared del medio.
          if (ul) h.moverEtiqueta(e.que, new T.Vector3(OFF[k] + (k ? 0.3 : -0.3) + 0.4 * ul.pos[0], k ? 0.3 : 0.85, ul.pos[2]), QUE[ul.tipo]);
        }
      });
    }
    for (const [clave, im] of Object.entries(u.im)) {
      im.count = usados[clave]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    if (u.chispas) { u.chispas.geometry.setDrawRange(0, nch); u.chispas.geometry.attributes.position.needsUpdate = true; }
    u.datos = d;
  }

  // La forma: qué hay armado (no el instante). Cambiar t solo mueve; cambiar un control rearma (cambian las cantidades).
  const forma = d => JSON.stringify(d.barrera ? ['barrera', d.barrera.alto, d.barrera.rt] : [d.caso, d.cajas.map(c => c.p)]);
  const NOTAS = { punta: 'A: un reactivo. Su punta clara es el lado que reacciona: B tiene que llegar por ahí.',
    cola: 'A: un reactivo. Si B choca por este lado, no reacciona aunque traiga energía.', B: 'B: el otro reactivo.',
    burbuja: 'Una burbuja del gas que se forma cuando un choque con el sólido reacciona.', trozo: 'El sólido: B solo lo alcanza por su superficie.',
    ficha: 'Una ficha por cada reacción: compara cuántas hay en cada caja.', loma: 'El perfil de energía: para pasar al otro lado hay que subir la loma.' };

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vista(d),
    clave: d => (d.barrera ? 'barrera' : 'cajas'),
    distancia: d => (d.barrera ? 7.6 : 8.4), distMin: 4, distMax: 14,
    ambiente: { suelo: false },
    forma,
    mover(T, grupo, d, e, h) {
      const u = grupo.children.find(o => o.userData && o.userData.choques);
      if (!u) return false;
      colocar(T, u.userData, d, h);
      return true;
    },
    tocar: o => (o && o.userData && NOTAS[o.userData.nota]) || '',
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'];
      const piv = new T.Group(); grupo.add(piv);
      const u = piv.userData = { choques: true, im: {}, etq: { caja: [] } };
      u.dorado = new T.Color(TONO.chispa); u.nube = new T.Color(TONO.nube);
      const tocables = [];
      const seg = h.ahorro ? 8 : 10;
      // El banco de laboratorio: azulejos que se pierden hacia el fondo, con la sombra de las cajas pintada.
      const piso = d.barrera ? BASE - 0.02 : -1.02;
      const bn = new T.Mesh(new T.PlaneGeometry(10, 10), new T.MeshBasicMaterial({ map: texturaBanco(T, M), transparent: true, depthWrite: false }));
      bn.rotation.x = -Math.PI / 2; bn.position.y = piso; bn.renderOrder = -2; bn.raycast = () => {};
      piv.add(bn);
      const inst = (clave, geo, mat, n, nota) => {
        const im = new T.InstancedMesh(geo, mat, Math.max(1, n)); im.frustumCulled = false; im.count = 0;
        im.userData = { nota: nota || clave }; piv.add(im); u.im[clave] = im; if (nota !== false) tocables.push(im); return im;
      };
      const esf = r => new T.SphereGeometry(r, seg, Math.round(seg * 0.7));
      const brillo = (c, x) => h.material(c, Object.assign({ emissive: new T.Color(c).multiplyScalar(0.18) }, x || {}));
      const nMax = d.barrera ? 12 : 2 * Math.max(...d.cajas.map(c => c.p.n));
      inst('B', esf(RB), brillo(TONO.B), d.barrera ? 12 : nMax, d.barrera ? 'B' : undefined);
      const ficMat = h.material(h.varCss('--c-f', '#6b3dbd'), { emissive: new T.Color(h.varCss('--c-f', '#6b3dbd')).multiplyScalar(0.2) });
      inst('ficha', new T.BoxGeometry(0.15, 0.06, 0.15), ficMat, 36);
      const des = inst('destello', esf(1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, blending: 2 }), 40, false);
      des.setColorAt(0, u.dorado); des.renderOrder = 3;
      if (!h.ahorro) {
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3 * 160), 3)); g.setDrawRange(0, 0);
        u.chispas = new T.Points(g, new T.PointsMaterial({ color: new T.Color(TONO.chispa), size: 0.07, transparent: true, opacity: 0.95, depthWrite: false, blending: 2 }));
        u.chispas.frustumCulled = false; u.chispas.raycast = () => {}; piv.add(u.chispas);
      }
      if (d.barrera) {
        const B = d.barrera;
        // La loma: el perfil extruido. Con catalizador, el camino sin catalizador queda punteado detrás.
        const loma = (alto, mat) => {
          const sh = new T.Shape(), h0 = x => KE * alto * Math.exp(-((x / 0.62) ** 2)) + (lomaY(B, x) - KE * B.alto * Math.exp(-((x / 0.62) ** 2)));
          sh.moveTo(B.xr, BASE);
          for (let i = 0; i <= 64; i++) { const x = B.xr + (B.xp - B.xr) * i / 64; sh.lineTo(x, h0(x)); }
          sh.lineTo(B.xp, BASE); sh.closePath();
          const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false, curveSegments: 4 }), mat);
          m.position.z = -0.7; return { m, h0 };
        };
        const L = loma(B.alto, h.material(M.loma, { shininess: 30 }));
        L.m.userData = { nota: 'loma' }; piv.add(L.m); tocables.push(L.m);
        const linea = (h0, z, mat) => { const pts = []; for (let i = 0; i <= 64; i++) { const x = B.xr + (B.xp - B.xr) * i / 64; pts.push(new T.Vector3(x, h0(x) + 0.01, z)); } const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), mat); l.computeLineDistances(); piv.add(l); return l; };
        linea(L.h0, 0.71, new T.LineBasicMaterial({ color: new T.Color(M.arista) }));
        if (B.alto < 6) {
          const viejo = loma(6, null).h0;
          linea(viejo, 0.71, new T.LineDashedMaterial({ color: new T.Color(M.arista), dashSize: 0.1, gapSize: 0.07 }));
          h.etiqueta(new T.Vector3(-0.1, KE * 6 + 0.2, 0.7), 'sin catalizador');
        }
        // Eₐ: la altura de la cima desde los reactivos (flecha turquesa). RT: la energía típica a esta temperatura (carmín).
        const ci = h.varCss('--c-i', '#07746e'), ch = h.varCss('--c-h', '#c02a5c');
        piv.add(h.flecha(new T.Vector3(-0.02, 0.02, 0.85), new T.Vector3(-0.02, KE * B.alto, 0.85), 0.03, ci));
        piv.add(new T.Mesh(new T.BoxGeometry(1.25, 0.012, 1.3), h.material(ci, { transparent: true, opacity: 0.5 })).translateX(-1.2).translateY(0.0));
        const rt = new T.Mesh(new T.BoxGeometry(B.xp - B.xr, 0.03, 1.42), h.material(ch, { transparent: true, opacity: 0.35, depthWrite: false }));
        rt.position.set(0, KE * B.rt, 0); rt.renderOrder = 1; rt.raycast = () => {}; piv.add(rt);
        h.etiqueta(new T.Vector3(0.05, KE * B.alto + 0.3, 0.85), `Eₐ = ${fmt(B.alto, 0)} kJ/mol`, { color: 'c-i' });
        h.etiqueta(new T.Vector3(B.xr + 0.55, KE * B.rt + 0.22, 0.7), `energía típica ${fmt(B.rt, 1)} kJ/mol`, { color: 'c-h' });   // como el respaldo plano y la lectura: «RT» no se explica en la unidad
        h.etiqueta(new T.Vector3(B.xr + 0.3, -0.25, 0.75), 'reactivos');
        h.etiqueta(new T.Vector3(B.xp - 0.35, KE * B.dh - 0.25, 0.75), 'productos');
        u.etq.cuenta = h.etiqueta(new T.Vector3(B.xp - 0.85, BASE - 0.12, 1.1), '', { color: 'c-f' });
        u.etq.que = h.etiqueta(new T.Vector3(0, KE * B.alto + 0.65, 0), QUE.pasa);
      } else {
        inst('punta', esf(RA), brillo(TONO.punta), nMax);
        inst('cola', esf(RA), brillo(TONO.cola), nMax);
        inst('burbuja', esf(RG), h.material(TONO.burbuja, { transparent: true, opacity: 0.75, shininess: 90 }), 30);
        inst('trozo', new T.BoxGeometry(1, 1, 1), h.material(TONO.marmol, { shininess: 12 }), 54);
        const caja = new T.BoxGeometry(2, 2, 2), bordes = new T.EdgesGeometry(caja);
        const tubo = h.varCss('--c-h', '#c02a5c');
        d.cajas.forEach((cj, k) => {
          const g = new T.Group(); g.position.x = OFF[k]; piv.add(g);
          g.add(new T.LineSegments(bordes, new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: 0.55 })));
          const vid = new T.Mesh(caja, h.material(M.vidrio, { transparent: true, opacity: M.vidrioA, depthWrite: false, side: T.BackSide })); vid.raycast = () => {}; g.add(vid);
          if (cj.p.cat === 'si') {                                   // la malla del catalizador, en el piso de la caja
            const malla = new T.Mesh(new T.BoxGeometry(1.86, 0.04, 1.86), h.material(M.malla, { shininess: 80 }));
            malla.position.y = -0.97; g.add(malla);
            const rej = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.86, 0.04, 1.86, 6, 1, 6)), new T.LineBasicMaterial({ color: new T.Color(M.arista), transparent: true, opacity: 0.35 }));
            rej.position.y = -0.97; g.add(rej);
          }
          if (d.caso === 'temperatura') {                            // termómetro: la columna carmín sube con T (0 a 150 °C)
            const lado = k === 0 ? -0.84 : 0.84, alto = 0.25 + 1.5 * cj.p.T / 150;
            const vidrio = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.9, 12), h.material(M.vidrio, { transparent: true, opacity: 0.35, depthWrite: false }));
            vidrio.position.set(lado, 0, -0.84); g.add(vidrio);
            const col = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, alto, 10), h.material(tubo, { emissive: new T.Color(tubo).multiplyScalar(0.25) }));
            col.position.set(lado, -0.95 + alto / 2, -0.84); g.add(col);
            const bulbo = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), h.material(tubo)); bulbo.position.set(lado, -0.98, -0.84); g.add(bulbo);
          }
          const fa = factor(cj, d.caso);
          h.etiqueta(new T.Vector3(OFF[k], 1.28, 0), fa.texto, { color: fa.color });
          u.etq.caja.push({ cuenta: h.etiqueta(new T.Vector3(OFF[k], -1.25, 1.75), '', { color: 'c-f' }), que: h.etiqueta(new T.Vector3(OFF[k], 0.5, 0), '') });
          u.etq.caja[k].que.style.fontSize = '12px';
        });
      }
      colocar(T, u, d, h);
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-choques-3d', dibujar, alt, montar, plano, girar, forma, atomos, factor, spec: SPEC, TONO };
});
