/*
 * Pieza «fis-tablero-3d» (Mesa 6, 17 dic 2026; docs/3d.md): el tablero de circuitos sobre el banco del taller, en 3D,
 * que se gira con el dedo. Un tablero de triplay con su portapilas, focos en sus sockets de porcelana, cables forrados
 * con bornes de bronce, un amperímetro de aguja en el cable de vuelta y un voltímetro de aguja sobre el banco, con sus
 * dos puntas en el foco 1. Detrás, la pared de tablero perforado del taller con sus herramientas colgadas. Es la figura
 * de la mesa «El tablero de los focos» de fisica.corriente-y-circuitos.
 *
 * Afirmación de la figura: la corriente de cada cable, el voltaje y la potencia de cada foco y lo que marcan los dos
 * medidores los calcula plantillas/circuitos-cc/motor.js (MotorCircuito); nucleo/circuitos3d.js ubica las piezas y las
 * cargas. La pieza no sabe física (regla 1): dibuja lo que le pasan. Girar no cambia la figura.
 *
 * Coordenadas del tablero en decímetros, con z hacia arriba (x a la derecha, y hacia el fondo); la pieza las pasa a las
 * de three.js (x, z, −y) y las multiplica por K.
 *
 * datos = (los de Circuitos3D.escena) {
 *   caso, t, vista, distancia, alt, casa, navidad
 *   pila:        { de, a, n, eps }              bornes − y + del portapilas y cuántas pilas lleva
 *   focos:       [{ n, de, a, en, P, V, I, brillo (0 a 1), quemado, mini, dice }]
 *   cables:      [{ id, puntos: [[x, y], [x, y]], punta, pasos, cargas: [[x, y]…] }]   punta: cable del voltímetro
 *   amperimetro: { de, a, fraccion (0 a 1 de la escala), rotulo }   voltimetro: { de, a, fraccion, rotulo }
 *   fem:         { rotulo }                     rotulos: [{ en: [x, y, z], texto, color, foco }]
 * }
 *
 * Colores (regla 4, los de la unidad): I carmín (c-h: las cargas que corren y el rótulo del amperímetro), V y ε naranja
 * (c-o: el voltímetro y la pila), P violeta (c-f: el rótulo de cada foco). La luz de los focos es amarilla pálida, la de
 * un foco de verdad; los objetos llevan su color real, poco saturado (triplay, porcelana, bronce, cable gris, carbón).
 *
 * Animación (docs/3d.md §6): forma(datos) dice qué objetos hay (el montaje y las pilas); mientras no cambie, mover solo
 * corre las cargas, cambia el brillo de los focos, las agujas y los rótulos.
 * Atmósfera (docs/3d.md §7): ambiente sin sombra de contacto (el banco ya apoya todo). Al cambiar de montaje los focos se
 * encienden de a poco y las agujas suben desde cero; al quemarse un foco sale un humito y los focos que cambian de brillo
 * laten una vez. Con movimiento reducido o en modo ahorro, todo eso salta al final.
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
  // Colores de los objetos (no son variables): poco saturados, lejos de los de variable.
  const OBJ = {
    triplay: '#d8c29d', porcelana: '#f1ede4', bronce: '#b9a272', acero: '#a7adb4', cable: '#3e4552', punta1: '#cfcac1', punta2: '#4b4653',
    carbon: '#2f3137', pila: '#56606e', tapa: '#c9ccd1', portapilas: '#25262b', carton: '#d6c3a0', esfera: '#f6f1e6', aguja: '#26232b',
    luz: '#ffd77a', filamento: '#fff0c2', apagado: '#77706a', hollin: '#3c3a3a', techo: '#6c6a72', pino: '#62786a',
  };
  const K = 0.62;                                   // decímetros del tablero → unidades de la escena
  const vistaDe = d => d.vista || { giro: -8, inclinacion: 38 };
  const aTres = p => [p[0], p[2] || 0, -p[1]];
  const aEscena = p => { const q = aTres(p); return [q[0] * K, q[1] * K, q[2] * K]; };
  const lista = x => (Array.isArray(x) ? x : []);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  function alt(d) { return d.alt || 'Un tablero de circuitos con su pila, sus focos y dos medidores.'; }
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Ángulo de la aguja (grados, 0 = vertical): de −50° (cero) a +50° (fondo de escala).
  const HUMO_MS = 1300;
  const anguloAguja = fr => -50 + 100 * Math.max(0, Math.min(1, fr || 0));

  // ---------- Respaldo plano: el tablero visto desde la vista de partida ----------
  function plano(d) {
    const v = vistaDe(d), W = 340, H = 300, E = 34;
    const p2 = p => { const q = girar(aTres(p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E + 10]; };
    return {
      W, H,
      tablero: [[-4.2, -2.6], [4.2, -2.6], [4.2, 2.6], [-4.2, 2.6]].map(p2),
      cables: lista(d.cables).map(c => ({ punta: c.punta, puntos: c.puntos.map(p => p2([p[0], p[1], c.punta ? 0.3 : 0])) })),
      cargas: lista(d.cables).reduce((s, c) => s.concat(lista(c.cargas).map(p2)), []),
      focos: lista(d.focos).map(x => ({ n: x.n, en: p2([x.en[0], x.en[1], 0.6]), r: x.mini ? 7 : 11, brillo: x.brillo, quemado: x.quemado })),
      pila: d.pila ? [p2(d.pila.de), p2(d.pila.a)] : null,
      amperimetro: d.amperimetro ? p2([(d.amperimetro.de[0] + d.amperimetro.a[0]) / 2, d.amperimetro.de[1], 0.4]) : null,
      voltimetro: d.voltimetro ? p2([(d.voltimetro.de[0] + d.voltimetro.a[0]) / 2, d.voltimetro.de[1], 0.4]) : null,
      rotulos: lista(d.rotulos).map(r => ({ en: p2(r.en), texto: r.texto, color: r.color })),
    };
  }
  const n1 = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const texto = (p, t, c, dx = 0, dy = 0) => `<text x="${n1(p[0] + dx)}" y="${n1(p[1] + dy)}" text-anchor="middle" fill="${col(c)}" font-size="13" font-weight="700" paint-order="stroke" stroke="var(--card, #fff)" stroke-width="3">${esc(t)}</text>`;
  function dibujar(d) {
    const pl = plano(d), s = [];
    s.push(`<polygon points="${pl.tablero.map(q => `${n1(q[0])},${n1(q[1])}`).join(' ')}" fill="${OBJ.triplay}" fill-opacity="0.55" stroke="currentColor" stroke-opacity="0.35"/>`);
    for (const c of pl.cables) s.push(`<polyline points="${c.puntos.map(q => `${n1(q[0])},${n1(q[1])}`).join(' ')}" fill="none" stroke="${c.punta ? 'currentColor' : OBJ.cable}" stroke-opacity="${c.punta ? 0.45 : 0.9}" stroke-width="${c.punta ? 1.2 : 3}"${c.punta ? ' stroke-dasharray="3 3"' : ''}/>`);
    for (const p of pl.cargas) s.push(`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="1.8" fill="${col('c-h')}"/>`);
    if (pl.pila) s.push(`<line x1="${n1(pl.pila[0][0])}" y1="${n1(pl.pila[0][1])}" x2="${n1(pl.pila[1][0])}" y2="${n1(pl.pila[1][1])}" stroke="${OBJ.portapilas}" stroke-width="12" stroke-linecap="round"/>`);
    for (const x of pl.focos) {
      if (x.brillo > 0) s.push(`<circle cx="${n1(x.en[0])}" cy="${n1(x.en[1])}" r="${n1(x.r * (1.4 + 1.2 * x.brillo))}" fill="${OBJ.luz}" fill-opacity="${n1(0.25 + 0.6 * x.brillo)}"/>`);
      s.push(`<circle class="kit-bola" cx="${n1(x.en[0])}" cy="${n1(x.en[1])}" r="${x.r}" fill="${x.quemado ? OBJ.hollin : OBJ.esfera}" fill-opacity="0.85" stroke="currentColor" stroke-opacity="0.5"/>`);
      s.push(texto(x.en, String(x.n), null, 0, 4));
    }
    for (const m of [pl.amperimetro, pl.voltimetro]) if (m) s.push(`<rect x="${n1(m[0] - 16)}" y="${n1(m[1] - 11)}" width="32" height="22" rx="4" fill="${OBJ.carbon}"/><circle cx="${n1(m[0])}" cy="${n1(m[1])}" r="7" fill="${OBJ.esfera}"/>`);
    if (pl.amperimetro && d.amperimetro.rotulo) s.push(texto(pl.amperimetro, d.amperimetro.rotulo, 'c-h', 0, 26));
    if (pl.voltimetro && d.voltimetro.rotulo) s.push(texto(pl.voltimetro, d.voltimetro.rotulo, 'c-o', 0, 26));
    if (pl.pila && d.fem) s.push(texto(pl.pila[0], d.fem.rotulo, 'c-o', 0, 22));
    for (const r of pl.rotulos) s.push(texto(r.en, r.texto, r.color, 0, -14));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // ---------- Cuántas cosas arma la escena viva (presupuesto de docs/3d.md: 60 mallas y 20 000 triángulos) ----------
  // Fijas: banco, pared, tablero, bornes, cables, puntas, cargas, portapilas, pilas y tapas, dos medidores de 3 mallas y
  // el humito. Por foco: vidrio, filamento, resplandor y charco de luz (el socket y la rosca van en dos mallas para todos).
  function mallas(d) {
    return 12 + 6 + 2 + lista(d.focos).length * 4 + (d.casa ? 5 : 0) + (d.navidad ? 4 : 0);
  }
  function triangulos(d) {
    const cargas = lista(d.cables).reduce((s, c) => s + lista(c.cargas).length, 0);
    const tubos = lista(d.cables).length * 2 * 8 * (CORTES + 1);
    return cargas * 20 + tubos + lista(d.focos).length * (24 * 16 * 2 + 2 * 24 * 4) + 4000;
  }
  const CORTES = 12;
  // Qué objetos arma la escena: si no cambia de un cuadro al siguiente, mover basta.
  function forma(d) {
    return JSON.stringify([d.caso || '', d.pila ? d.pila.n : 0, lista(d.focos).map(x => [x.n, x.mini, x.de, x.a]),
      lista(d.cables).map(c => [c.id, lista(c.cargas).length, !!c.punta]), !!d.casa, lista(d.rotulos).length]);
  }

  // ---------- Texturas de lienzo (sin archivos), una vez por tema ----------
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  const cacheTex = {};
  function texturas(T, oscuro) {
    const k = oscuro ? 'o' : 'c';
    if (cacheTex[k]) return cacheTex[k];
    const P = oscuro
      ? { banco: '#5a4035', veta: '#43302a', luzVeta: '#6e5143', pared: '#4a4038', hueco: '#2b2420', herr: '#7d7368', triplay: '#a58f6c', vetaT: '#8c7758', esfera: '#e8e0cf' }
      : { banco: '#9b6f4f', veta: '#7c5439', luzVeta: '#b58663', pared: '#d9c3a0', hueco: '#9c8463', herr: '#8a8c92', triplay: '#dfc9a2', vetaT: '#c8ae84', esfera: '#f7f2e6' };
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
    // Madera del banco: tablones con veta ondulada y juntas oscuras.
    const madera = (base, veta, luz, juntas) => lienzo(256, 256, (g, w, h2) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h2);
      for (let k2 = 0; k2 < 30; k2++) {
        g.strokeStyle = k2 % 3 ? veta : luz; g.lineWidth = k2 % 3 ? 1.4 : 0.9; g.globalAlpha = 0.45; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 4 + k2 * 8.4 + 2 * Math.sin(x / 31 + k2 * 1.3) + 0.8 * Math.sin(x / 9 + k2); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
      if (juntas) { g.fillStyle = 'rgba(0,0,0,0.28)'; for (const y of [0, 85, 170]) g.fillRect(0, y, w, 2); }
    });
    // Pared de tablero perforado con la silueta de un alicate, un desarmador y un rollo de cable colgados.
    const pared = lienzo(512, 256, (g, w, h2) => {
      g.fillStyle = P.pared; g.fillRect(0, 0, w, h2);
      g.fillStyle = P.hueco;
      for (let y = 8; y < h2; y += 16) for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 2.2, 0, 2 * Math.PI); g.fill(); }
      g.fillStyle = P.herr; g.strokeStyle = P.herr; g.lineCap = 'round';
      // alicate
      g.lineWidth = 7; g.beginPath(); g.moveTo(92, 60); g.lineTo(78, 150); g.moveTo(104, 60); g.lineTo(118, 150); g.stroke();
      g.beginPath(); g.ellipse(98, 50, 9, 16, 0, 0, 2 * Math.PI); g.fill();
      // desarmador
      g.lineWidth = 12; g.beginPath(); g.moveTo(190, 40); g.lineTo(190, 92); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.moveTo(190, 92); g.lineTo(190, 160); g.stroke();
      // rollo de cable
      g.lineWidth = 6; for (const r of [26, 19, 12]) { g.beginPath(); g.arc(330, 92, r, 0, 2 * Math.PI); g.stroke(); }
      // martillo
      g.lineWidth = 8; g.beginPath(); g.moveTo(440, 56); g.lineTo(440, 168); g.stroke();
      g.fillRect(418, 40, 44, 18);
    });
    // Esfera de un medidor: crema, con un arco de marcas (sin números: el valor va en el rótulo).
    const esfera = lienzo(256, 160, (g, w, h2) => {
      g.fillStyle = P.esfera; g.fillRect(0, 0, w, h2);
      g.strokeStyle = '#2b2830'; g.lineCap = 'butt';
      const cx = w / 2, cy = h2 - 18, R = 118;
      g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R - 22, rad(-140), rad(-40)); g.stroke();
      for (let k2 = 0; k2 <= 30; k2++) {
        const a = rad(-140 + 100 * k2 / 30), larga = k2 % 5 === 0, r0 = R - 22, r1 = r0 + (larga ? 16 : 8);
        g.lineWidth = larga ? 3 : 1.5; g.beginPath(); g.moveTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)); g.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); g.stroke();
      }
      g.fillStyle = '#2b2830'; g.beginPath(); g.arc(cx, cy, 7, 0, 2 * Math.PI); g.fill();
    });
    // Resplandor de un foco y charco de luz en el tablero: degradados radiales cálidos.
    const halo = lienzo(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,236,170,1)'); gr.addColorStop(0.25, 'rgba(255,214,120,0.75)'); gr.addColorStop(0.6, 'rgba(255,200,100,0.22)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const humo = lienzo(64, 64, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(70,66,66,1)'); gr.addColorStop(0.45, 'rgba(88,84,84,0.7)'); gr.addColorStop(1, 'rgba(110,106,106,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const banco = madera(P.banco, P.veta, P.luzVeta, true), tri = madera(P.triplay, P.vetaT, P.triplay, false);
    cacheTex[k] = { P, banco: tex(banco, [2, 2]), triplay: tex(tri, [1.4, 1]), pared: tex(pared, [2, 1.5]), esfera: tex(esfera), halo: tex(halo), humo: tex(humo) };
    return cacheTex[k];
  }

  // Tubos rectos entre pares de puntos (un cable por par), en una sola malla. Devuelve { pos, nor, idx }.
  function tubos(tramos, r, lados) {
    const pos = [], nor = [], idx = [];
    for (const [a, b] of tramos) {
      const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...t) || 1, u = t.map(x => x / L);
      const ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let n = [u[1] * ref[2] - u[2] * ref[1], u[2] * ref[0] - u[0] * ref[2], u[0] * ref[1] - u[1] * ref[0]];
      const ln = Math.hypot(...n); n = n.map(x => x / ln);
      const bb = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]];
      const base = pos.length / 3;
      for (const p of [a, b]) for (let j = 0; j < lados; j++) {
        const an = 2 * Math.PI * j / lados, w = [n[0] * Math.cos(an) + bb[0] * Math.sin(an), n[1] * Math.cos(an) + bb[1] * Math.sin(an), n[2] * Math.cos(an) + bb[2] * Math.sin(an)];
        pos.push(p[0] + r * w[0], p[1] + r * w[1], p[2] + r * w[2]); nor.push(...w);
      }
      for (let j = 0; j < lados; j++) { const i0 = base + j, i1 = base + (j + 1) % lados; idx.push(i0, i0 + lados, i1, i1, i0 + lados, i1 + lados); }
    }
    return { pos, nor, idx };
  }
  // Una curva colgante entre dos puntos (las puntas del voltímetro): sube hasta `alto` a la mitad.
  const arco = (a, b, alto, n) => Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s + alto * 4 * s * (1 - s)]; });

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: { suelo: false },
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso || '', d.vista || null]),
    distancia: d => d.distancia || 10, distMin: 4, distMax: 16,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => forma(d),
    construir(T, grupo, d, e, h) {
      const oscuro = h.oscuro(), tx = texturas(T, oscuro), rojo = h.varCss('--c-h', VAR['c-h']);
      const V = p => new T.Vector3(...aEscena(p));
      const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };
      const brillo = (c, extra) => h.material(c, Object.assign({ shininess: 60 }, extra || {}));
      const tocables = [];
      const U = { focos: [], cargas: null, agujas: {}, rotulos: [], quieto: !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function', spec: this };
      grupo.userData.vivos = U;
      const escena = grupo.parent;
      // Banco del taller: una cubierta gruesa de madera, más grande que el tablero.
      const banco = sinToque(new T.Mesh(new T.BoxGeometry(14 * K, 0.5 * K, 9.6 * K), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.banco, shininess: 18, specular: new T.Color('#3a2a20') })));
      banco.position.set(0, -0.37 * K, -(-0.6) * K); grupo.add(banco);
      // Pared del taller (tablero perforado) detrás del banco.
      const pared = sinToque(new T.Mesh(new T.PlaneGeometry(14 * K, 6.5 * K), new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: tx.pared, emissive: new T.Color('#ffffff'), emissiveMap: tx.pared, emissiveIntensity: oscuro ? 0.12 : 0.22 })));
      pared.position.set(0, 2.6 * K, -4.2 * K); grupo.add(pared);
      // El tablero de triplay.
      const tab = sinToque(new T.Mesh(new T.BoxGeometry(8.4 * K, 0.12 * K, 5.2 * K), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.triplay, shininess: 12 })));
      tab.position.set(0, -0.06 * K, 0); grupo.add(tab);
      // Cables forrados (una malla) y bornes de bronce en cada esquina (una malla con instancias).
      const ZC = 0.07, cables = lista(d.cables).filter(c => !c.punta);
      const gc = tubos(cables.map(c => [aEscena([...c.puntos[0], ZC]), aEscena([...c.puntos[1], ZC])]), 0.05 * K, h.ahorro ? 5 : 8);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(gc.pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(gc.nor, 3)); geo.setIndex(gc.idx);
      grupo.add(sinToque(new T.Mesh(geo, brillo(OBJ.cable, { shininess: 40 }))));
      const bornes = [];
      for (const c of cables) for (const p of c.puntos) if (!bornes.some(b => Math.hypot(b[0] - p[0], b[1] - p[1]) < 1e-6)) bornes.push(p);
      const bor = new T.InstancedMesh(new T.CylinderGeometry(0.11 * K, 0.13 * K, 0.16 * K, 12), brillo(OBJ.bronce, { shininess: 90 }), bornes.length);
      const mtx = new T.Matrix4();
      bornes.forEach((p, i) => { const v = V([p[0], p[1], 0.08]); mtx.makeTranslation(v.x, v.y, v.z); bor.setMatrixAt(i, mtx); });
      grupo.add(sinToque(bor));
      // Las cargas (carmín, como I): una malla con instancias; mover las corre.
      const nc = cables.reduce((s, c) => s + lista(c.cargas).length, 0);
      if (nc) {
        const m = new T.InstancedMesh(new T.IcosahedronGeometry(0.09 * K, 0), h.material(rojo, { emissive: new T.Color(rojo), emissiveIntensity: 0.35 }), nc);
        U.cargas = sinToque(m); grupo.add(m);
      }
      // Puntas del voltímetro: dos cables colgantes, claro y oscuro.
      for (const [i, c] of lista(d.cables).filter(x => x.punta).entries()) {
        const a = [...c.puntos[0], 0.12], b = [...c.puntos[1], 0.5];
        const curva = new T.CatmullRomCurve3(arco(a, b, 1.3, 8).map(V));
        grupo.add(sinToque(new T.Mesh(new T.TubeGeometry(curva, 28, 0.032 * K, 6, false), brillo(i ? OBJ.punta2 : OBJ.punta1))));
      }
      // Portapilas con sus pilas acostadas a lo largo (el borne + hacia el fondo).
      if (d.pila) {
        const y0 = d.pila.de[1], y1 = d.pila.a[1], x = d.pila.de[0], largo = y1 - y0, n = d.pila.n;
        const caja = new T.Mesh(new T.BoxGeometry(0.8 * K, 0.26 * K, largo * K), brillo(OBJ.portapilas, { shininess: 30 }));
        caja.position.copy(V([x, (y0 + y1) / 2, 0.13])); grupo.add(caja);
        caja.userData = { dice: `${n} pila${n > 1 ? 's' : ''} de 1,5 V en serie: ${d.fem ? d.fem.rotulo : ''}.` }; tocables.push(caja);
        const cuerpo = new T.InstancedMesh(new T.CylinderGeometry(0.19 * K, 0.19 * K, 0.56 * K, h.SEG), brillo(OBJ.pila, { shininess: 70 }), n);
        const tapa = new T.InstancedMesh(new T.CylinderGeometry(0.07 * K, 0.07 * K, 0.08 * K, 10), brillo(OBJ.tapa, { shininess: 120 }), n);
        const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2), uno = new T.Vector3(1, 1, 1);
        const paso = largo / n;
        for (let k = 0; k < n; k++) {
          const yc = y0 + paso * (k + 0.5);
          cuerpo.setMatrixAt(k, mtx.compose(V([x, yc, 0.34]), q, uno));
          tapa.setMatrixAt(k, mtx.compose(V([x, yc + 0.32, 0.34]), q, uno));
        }
        grupo.add(sinToque(cuerpo), sinToque(tapa));
        if (d.fem) U.rotulos.push({ el: h.etiqueta(V([x - 0.15, y0 - 0.55, 0.2]), d.fem.rotulo, { color: 'c-o' }), pos: () => V([x - 0.15, y0 - 0.55, 0.2]), texto: dd => dd.fem.rotulo });
      }
      // Focos: socket de porcelana y rosca (dos mallas con instancias para todos); vidrio, filamento, resplandor y
      // charco de luz, uno por foco (cada uno con su brillo).
      const focos = lista(d.focos);
      if (focos.length) {
        const zoc = new T.InstancedMesh(new T.CylinderGeometry(0.26 * K, 0.3 * K, 0.22 * K, h.SEG), brillo(OBJ.porcelana, { shininess: 50 }), focos.length);
        const ros = new T.InstancedMesh(new T.CylinderGeometry(0.15 * K, 0.15 * K, 0.2 * K, h.SEG), brillo(OBJ.acero, { shininess: 110 }), focos.length);
        focos.forEach((x, i) => {
          const s = x.mini ? 0.95 : 1.5;
          zoc.setMatrixAt(i, mtx.compose(V([x.en[0], x.en[1], 0.11 * s]), new T.Quaternion(), new T.Vector3(s, s, s)));
          ros.setMatrixAt(i, mtx.compose(V([x.en[0], x.en[1], (0.22 + 0.1) * s]), new T.Quaternion(), new T.Vector3(s, s, s)));
        });
        grupo.add(sinToque(zoc), sinToque(ros));
      }
      for (const x of focos) {
        const s = x.mini ? 0.95 : 1.5, c = V([x.en[0], x.en[1], (x.mini ? 0.62 : 0.66) * s + (x.mini ? 0.08 : 0)]);
        const vidrio = new T.Mesh(new T.SphereGeometry(0.34 * K * s, h.SEG, Math.round(h.SEG * 0.7)),
          new T.MeshPhongMaterial({ color: new T.Color(OBJ.esfera), transparent: true, opacity: 0.42, shininess: 120, specular: new T.Color('#ffffff'), emissive: new T.Color(OBJ.luz), emissiveIntensity: 0, depthWrite: false }));
        vidrio.scale.set(1, x.mini ? 1.5 : 1.12, 1); vidrio.position.copy(c); vidrio.renderOrder = 2; grupo.add(vidrio);
        vidrio.userData = { dice: x.dice || `Foco ${x.n}.` }; tocables.push(vidrio);
        const fil = new T.Mesh(new T.TorusGeometry(0.1 * K * s, 0.018 * K * s, 6, 16, Math.PI), new T.MeshBasicMaterial({ color: new T.Color(OBJ.apagado) }));
        fil.position.copy(c); grupo.add(sinToque(fil));
        const glow = new T.Sprite(new T.SpriteMaterial({ map: tx.halo, transparent: true, opacity: 0, depthWrite: false }));
        glow.position.copy(c); glow.renderOrder = 3; grupo.add(sinToque(glow));
        const charco = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx.halo, transparent: true, opacity: 0, depthWrite: false }));
        charco.rotation.x = -Math.PI / 2; charco.position.copy(V([x.en[0], x.en[1], 0.012])); charco.renderOrder = 1; grupo.add(sinToque(charco));
        U.focos.push({ n: x.n, vidrio, fil, glow, charco, s, mostrado: 0, quemado: false });
      }
      // Medidores de aguja: caja de carbón, esfera crema inclinada hacia el que mira y la aguja.
      const medidor = (m, cual) => {
        const x = (m.de[0] + m.a[0]) / 2, y = m.de[1], ancho = Math.max(1.35, Math.abs(m.a[0] - m.de[0]) + 0.1), alto = 1.2, hondo = 0.8;
        const g = new T.Group(); g.position.copy(V([x, y, 0])); grupo.add(g);
        const caja = new T.Mesh(new T.BoxGeometry(ancho * K, alto * K, hondo * K), brillo(OBJ.carbon, { shininess: 45 }));
        caja.position.set(0, alto / 2 * K, 0); g.add(caja);
        caja.userData = { dice: cual === 'A' ? `Amperímetro: ${m.rotulo}. Mide la corriente que pasa por él.` : `Voltímetro en el foco 1: ${m.rotulo}.` }; tocables.push(caja);
        const cara = new T.Mesh(new T.PlaneGeometry((ancho - 0.2) * K, (alto - 0.28) * K), new T.MeshBasicMaterial({ map: tx.esfera }));
        cara.position.set(0, alto / 2 * K, (hondo / 2 + 0.005) * K); g.add(sinToque(cara));
        const largo = (alto - 0.42) * K;
        const ag = new T.Mesh(new T.BoxGeometry(0.035 * K, largo, 0.02 * K), new T.MeshBasicMaterial({ color: new T.Color(OBJ.aguja) }));
        ag.geometry.translate(0, largo / 2, 0);
        const piv = new T.Group(); piv.position.set(0, (0.14 + 0.1) * K, (hondo / 2 + 0.02) * K); piv.add(ag); g.add(piv);
        U.agujas[cual] = { piv, mostrado: 0 };
        const pos = V([x, y, alto + 0.45]);
        U.rotulos.push({ el: h.etiqueta(pos, m.rotulo, { color: cual === 'A' ? 'c-h' : 'c-o' }), pos: () => pos, texto: dd => (cual === 'A' ? dd.amperimetro : dd.voltimetro).rotulo });
      };
      if (d.amperimetro) medidor(d.amperimetro, 'A');
      if (d.voltimetro) medidor(d.voltimetro, 'V');
      // La casa: una fachada de cartón con su techo a dos aguas y tres ventanas, y dos tabiques entre los cuartos.
      if (d.casa) {
        const sh = new T.Shape();
        sh.moveTo(-3.9, 0); sh.lineTo(3.9, 0); sh.lineTo(3.9, 1.5); sh.lineTo(0, 2.45); sh.lineTo(-3.9, 1.5); sh.lineTo(-3.9, 0);
        for (const xv of [-1.6, 0.4, 2.4]) {
          const hole = new T.Path(); hole.moveTo(xv - 0.35, 0.6); hole.lineTo(xv + 0.35, 0.6); hole.lineTo(xv + 0.35, 1.2); hole.lineTo(xv - 0.35, 1.2); hole.lineTo(xv - 0.35, 0.6); sh.holes.push(hole);
        }
        const fach = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), brillo(OBJ.carton, { shininess: 8 }));
        fach.scale.set(K, K, K); fach.position.copy(V([0, 2.62, 0])); grupo.add(sinToque(fach));
        // el techo: dos tablas de pizarra gris sobre los bordes inclinados de la fachada
        for (const lado of [-1, 1]) {
          const de = V([lado * 4.1, 2.62, 1.45]), a = V([0, 2.62, 2.55]), v = a.clone().sub(de);
          const t = new T.Mesh(new T.BoxGeometry(v.length() + 0.1 * K, 0.12 * K, 0.5 * K), brillo(OBJ.techo, { shininess: 20 }));
          t.position.copy(de).add(a).multiplyScalar(0.5); t.position.z += 0.1 * K; t.rotation.z = Math.atan2(v.y, v.x); grupo.add(sinToque(t));
        }
        for (const xt of [-0.6, 1.4]) {
          const t = new T.Mesh(new T.BoxGeometry(0.06 * K, 1.3 * K, 2.1 * K), brillo(OBJ.carton, { shininess: 8 }));
          t.position.copy(V([xt, 1.55, 0.65])); grupo.add(sinToque(t));
        }
      }
      // Las luces de Navidad: un arbolito de pino (verde gris, apagado) al fondo del banco, detrás del tablero.
      if (d.navidad) {
        const pino = brillo(OBJ.pino, { shininess: 10 });
        [[1.15, 0.75, 0.85], [0.9, 0.7, 1.4], [0.62, 0.6, 1.85]].forEach(([r, alto, z]) => {
          const c = new T.Mesh(new T.ConeGeometry(r * K, alto * K * 1.3, h.SEG), pino); c.position.copy(V([3.3, 3.55, z])); grupo.add(sinToque(c));
        });
        const tronco = new T.Mesh(new T.CylinderGeometry(0.18 * K, 0.22 * K, 0.6 * K, 10), brillo(OBJ.portapilas)); tronco.position.copy(V([3.3, 3.55, 0.2])); grupo.add(sinToque(tronco));
      }
      // Humito de un foco que se quema.
      const humo = new T.Sprite(new T.SpriteMaterial({ map: tx.humo, transparent: true, opacity: 0, depthWrite: false }));
      humo.visible = false; humo.renderOrder = 4; grupo.add(sinToque(humo)); U.humo = humo;
      // Rótulos de los focos (P en violeta).
      for (const r of lista(d.rotulos)) {
        const pos = V(r.en);
        U.rotulos.push({ el: h.etiqueta(pos, r.texto, { color: r.color }), pos: () => pos, texto: dd => (lista(dd.rotulos).find(x => x.foco === r.foco) || r).texto });
      }
      // Lo que se mostraba antes (para que la luz y las agujas lleguen desde ahí): se guarda en la escena.
      const antes = escena && escena.userData ? escena.userData.tablero : null;
      U.antes = antes && antes.caso === d.caso ? antes : null;
      SPEC.mover.call(this, T, grupo, d, e, h);
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const U = grupo.userData.vivos;
      if (!U) return false;
      const V = p => new T.Vector3(...aEscena(p)), mtx = new T.Matrix4();
      // Cargas: lo que da el motor para este t.
      if (U.cargas) {
        let i = 0;
        for (const c of lista(d.cables)) if (!c.punta) for (const p of lista(c.cargas)) { const v = V([p[0], p[1], 0.07]); mtx.makeTranslation(v.x, v.y, v.z); U.cargas.setMatrixAt(i++, mtx); }
        U.cargas.instanceMatrix.needsUpdate = true;
      }
      // Metas de brillo y de agujas; si cambiaron, una transición desde lo que se veía.
      const ahora = typeof performance !== 'undefined' ? performance.now() : 0, escena = grupo.parent;
      const prev = escena && escena.userData ? escena.userData.tablero : null;
      const metas = { focos: lista(d.focos).map(x => (x.quemado ? 0 : x.brillo)), A: lista([d.amperimetro]).map(m => (m ? m.fraccion : 0))[0], V: d.voltimetro ? d.voltimetro.fraccion : 0 };
      const firma = JSON.stringify(metas) + lista(d.focos).map(x => x.quemado).join();
      if (!U.trans || U.trans.firma !== firma) {
        const desde = U.trans ? U.trans.valor(ahora) : U.antes ? U.antes.valor : { focos: metas.focos.map(() => 0), A: 0, V: 0 };
        const dur = U.quieto ? 0 : U.trans || U.antes ? 480 : 900;
        // ¿Se quemó un foco ahora? Sale el humito y laten los que cambian de brillo.
        const quemadoAntes = prev && prev.caso === d.caso ? prev.quemado : 0, quemado = (lista(d.focos).find(x => x.quemado) || {}).n || 0;
        if (quemado && quemado !== quemadoAntes && !U.quieto) U.humoDesde = ahora;
        if (prev && prev.caso === d.caso && !U.quieto && Kit.ambiente3d) U.focos.forEach((f, i) => { if (Math.abs((desde.focos[i] || 0) - metas.focos[i]) > 0.02 && !lista(d.focos)[i].quemado) setTimeout(() => Kit.ambiente3d.pulso(f.vidrio), 200); });
        const ease = x => 1 - Math.pow(1 - x, 3);
        const t0 = ahora, de = desde, a = metas;
        U.trans = { firma, fin: t0 + dur, valor: now => {
          const x = dur ? Math.min(1, Math.max(0, (now - t0) / dur)) : 1, k = ease(x);
          return { focos: a.focos.map((v, i) => (de.focos[i] || 0) + (v - (de.focos[i] || 0)) * k), A: de.A + (a.A - de.A) * k, V: de.V + (a.V - de.V) * k };
        } };
      }
      const val = U.trans.valor(ahora);
      if (escena && escena.userData) escena.userData.tablero = { caso: d.caso, quemado: (lista(d.focos).find(x => x.quemado) || {}).n || 0, valor: U.trans.valor(ahora) };
      // Focos: la luz sale del brillo (la potencia); un foco quemado queda con el vidrio ahumado y sin filamento.
      lista(d.focos).forEach((x, i) => {
        const f = U.focos[i]; if (!f) return;
        const b = val.focos[i] || 0;
        f.vidrio.material.emissiveIntensity = 0.9 * b;
        f.vidrio.material.opacity = x.quemado ? 0.62 : 0.4 + 0.3 * b;
        f.vidrio.material.color.set(x.quemado ? OBJ.hollin : OBJ.esfera);
        f.fil.visible = !x.quemado;
        f.fil.material.color.set(b > 0.02 ? OBJ.filamento : OBJ.apagado);
        f.glow.material.opacity = Math.min(1, 1.05 * b);
        const tam = (0.9 + 1.5 * b) * K * f.s; f.glow.scale.set(tam, tam, 1);
        f.charco.material.opacity = 0.75 * b; const tc = (1.6 + 2.2 * b) * K * f.s; f.charco.scale.set(tc, tc, 1);
      });
      // Agujas.
      if (U.agujas.A) U.agujas.A.piv.rotation.z = -rad(anguloAguja(val.A));
      if (U.agujas.V) U.agujas.V.piv.rotation.z = -rad(anguloAguja(val.V));
      // Al quemarse: un fogonazo en el foco (un cuarto de lo que dura) y un humito que sube y se deshace.
      if (U.humo) {
        const q = lista(d.focos).findIndex(x => x.quemado), x = U.humoDesde ? (ahora - U.humoDesde) / HUMO_MS : 2;
        if (q >= 0 && x < 1) {
          const f = U.focos[q]; U.humo.visible = true; U.humo.position.copy(f.vidrio.position).add(new T.Vector3(0, (0.35 + 1.4 * x) * K * f.s, 0));
          const s = (0.7 + 1.6 * Math.sqrt(x)) * K * f.s; U.humo.scale.set(s, s, 1); U.humo.material.opacity = 0.9 * Math.min(1, 4 * x) * (1 - x);
          const fogonazo = Math.max(0, 1 - 4 * x);
          if (fogonazo > 0) { f.glow.material.opacity = fogonazo; const tg = (1 + 2.5 * fogonazo) * K * f.s; f.glow.scale.set(tg, tg, 1); }
        } else U.humo.visible = false;
      }
      for (const r of U.rotulos) h.moverEtiqueta(r.el, r.pos(), r.texto(d));
      // Mientras algo llega (luz, agujas, humito), la pieza pide cuadros aunque la animación esté en pausa.
      const falta = ahora < U.trans.fin || (U.humoDesde && ahora - U.humoDesde < HUMO_MS);
      if (falta && U.spec && U.spec.redibujar && !U.raf && typeof requestAnimationFrame === 'function')
        U.raf = requestAnimationFrame(() => { U.raf = 0; if (grupo.userData.vivos === U && grupo.parent) U.spec.redibujar(); });
      return true;
    },
  };
  // Cada lienzo lleva su propio spec, con `redibujar`: vuelve a poner los últimos datos (para terminar una transición
  // aunque la animación de la mesa esté en pausa).
  function montar(el, op) {
    const s = Object.create(SPEC);
    let ult = null;
    const m = Kit.vivo3d.montar(el, s, op);
    s.redibujar = () => { if (ult) m.actualizar(ult.d, ult.e); };
    const actualizar = m.actualizar;
    m.actualizar = (d, e) => { ult = { d, e }; actualizar(d, e); };
    return m;
  }

  return { id: 'fis-tablero-3d', dibujar, alt, montar, plano, girar, aTres, forma, mallas, triangulos, tubos, anguloAguja, spec: SPEC, OBJ, K };
});
