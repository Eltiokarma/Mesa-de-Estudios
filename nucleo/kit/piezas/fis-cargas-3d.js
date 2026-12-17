/*
 * Pieza «fis-cargas-3d» (Mesa 4, 17 dic 2026, docs/3d.md): el banco de electrostática en 3D, que se gira con el dedo.
 * Arma objetos reconocibles con código: esferas de metal sobre varillas de acrílico con su base de madera, bolitas de
 * tecnopor colgadas de hilos de un soporte, placas de aluminio con su fuente, y una sonda (una cuenta blanca) que recorre
 * una línea de campo. Es la figura de la mesa «Cargas en el espacio» de fisica.electrostatica.
 *
 * Afirmación de la figura: las líneas de campo, las fuerzas, el campo en la sonda y la separación de los péndulos los
 * calcula plantillas/electrostatica/motor.js (MotorElectrostatica, con casos y pruebas); la mesa los convierte en puntos.
 * La pieza no sabe física (regla 1): dibuja lo que le pasan. Girar no cambia la figura.
 *
 * Coordenadas de física en centímetros, con z hacia arriba (x a la derecha, y hacia el fondo); la pieza las pasa a las
 * de three.js (x, z, −y) y las multiplica por `escala`.
 *
 * datos = {
 *   caso:     texto                        // si cambia, la cámara vuelve a la vista de partida del caso
 *   escala:   número, distancia?: número,  vista?: { giro, inclinacion }, alt
 *   piso:     z del piso (0 por defecto): ahí se apoyan las bases
 *   esferas:  [{ en, radio, carga, signo, tipo: 'metal' | 'tecnopor', rotulo, soporte?: true }]
 *             // carga: 0 a 1, el tamaño del halo naranja (la carga, c-o); signo: +1 o −1; soporte: varilla y base
 *   lineas:   [[[x, y, z]…]]               // líneas de campo (tinta tenue), con una punta que dice hacia dónde va E
 *   flechas:  [{ de, a, color, rotulo, grosor }]   // color 'c-h' (fuerzas) o 'tinta' (el campo, el peso)
 *   tramos:   [{ de, a, color, rotulo }]   // una medida (r, d) en su color, con marcas en las puntas
 *   hilos:    [{ de, a }]                  // hilos de seda de los péndulos
 *   soporte:  { base, alto, brazo } | null // el soporte de madera de los péndulos: base en el piso y brazo arriba
 *   placas:   [{ x, signo, lado, z }]       // placas cuadradas de aluminio, perpendiculares a x, centradas en (x, 0, z)
 *   fuente:   { en, rotulo, cables: [[[x,y,z]…]] } | null   // la fuente de voltaje con sus cables a las placas
 *   sonda:    { en } | null                // la cuenta blanca de prueba
 *   rotulos:  [{ en, texto, color }]
 *   Esferas, flechas y tramos aceptan rotuloEn: [x, y, z], dónde va su rótulo si no va en el lugar de siempre.
 * }
 *
 * Colores (regla 4, los de la unidad): q y Q naranja (c-o: el halo de cada carga y su rótulo), r y d turquesa (c-i),
 * F carmín (c-h), ΔV violeta (c-f). E en tinta. Los objetos llevan su color real (acero, acrílico, madera de nogal,
 * tecnopor, aluminio), sin saturar, para no confundirse con una variable.
 *
 * Animación (docs/3d.md §6): forma(datos) dice qué objetos hay; mientras no cambie, mover solo corre la sonda, las
 * esferas de los péndulos, sus hilos, las flechas, los tramos y los rótulos.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa'. Tocar una esfera dice su carga y la hace latir; al cambiar de caso o de
 * carga, las cargas laten una vez (señalan qué cambió).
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
  const OBJ = { acero: '#9ca5ae', acrilico: '#dfe9ee', nogal: '#5d4a3c', tecnopor: '#f3f0e8', aluminio: '#c4cad0', fuente: '#3d3a42', cable: '#4a4650', borne: '#d9d4cc', perla: '#fbfaf6' };
  const vistaDe = d => d.vista || { giro: 18, inclinacion: 16 };
  const aTres = p => [p[0], p[2], -p[1]];
  const aEscena = (d, p) => { const k = d.escala || 0.2; return aTres([p[0] * k, p[1] * k, p[2] * k]); };
  const lista = x => (Array.isArray(x) ? x : []);
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const noNula = f => Math.hypot(f.a[0] - f.de[0], f.a[1] - f.de[1], f.a[2] - f.de[2]) > 1e-9;
  function alt(d) { return d.alt || 'Cargas en el espacio: se gira con el dedo.'; }

  // ---------- Respaldo plano: la escena proyectada desde la vista de partida ----------
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 50;
    const p2 = p => { const q = girar(aEscena(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E + 20, q[2]]; };
    const k = d.escala || 0.2;
    return {
      W, H,
      lineas: lista(d.lineas).map(l => l.map(p2)),
      placas: lista(d.placas).map(pl => { const s = pl.lado / 2, z = pl.z || 0; return { signo: pl.signo, puntos: [[pl.x, -s, z - s], [pl.x, s, z - s], [pl.x, s, z + s], [pl.x, -s, z + s]].map(p2) }; }),
      soporte: d.soporte ? [[d.soporte.base[0], 0, d.piso || 0], [d.soporte.base[0], 0, d.soporte.alto], [d.soporte.brazo, 0, d.soporte.alto]].map(p2) : null,
      hilos: lista(d.hilos).map(h => [p2(h.de), p2(h.a)]),
      esferas: lista(d.esferas).map(e => ({ en: p2(e.en), r: Math.max(4, e.radio * k * E), halo: (e.radio + 0.9 * (e.carga || 0)) * k * E, carga: e.carga || 0, rotulo: e.rotulo, tipo: e.tipo, piso: e.soporte ? p2([e.en[0], e.en[1], d.piso || 0]) : null })),
      flechas: lista(d.flechas).filter(noNula).map(f => ({ de: p2(f.de), a: p2(f.a), color: f.color, rotulo: f.rotulo, grosor: f.grosor || 1 })),
      tramos: lista(d.tramos).map(t => ({ de: p2(t.de), a: p2(t.a), color: t.color, rotulo: t.rotulo })),
      sonda: d.sonda ? p2(d.sonda.en) : null,
      fuente: d.fuente ? { en: p2(d.fuente.en), rotulo: d.fuente.rotulo } : null,
      rotulos: lista(d.rotulos).map(r => ({ en: p2(r.en), texto: r.texto, color: r.color })),
    };
  }
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function punta(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.4);
    return `${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}`;
  }
  const texto = (p, t, c, dx = 6, dy = -6) => `<text x="${n(p[0] + dx)}" y="${n(p[1] + dy)}" fill="${col(c)}" font-size="13" font-weight="700" paint-order="stroke" stroke="var(--card, #fff)" stroke-width="3">${esc(t)}</text>`;
  function dibujar(d) {
    const pl = plano(d), s = [];
    for (const l of pl.lineas) s.push(`<polyline points="${l.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>`);
    for (const p of pl.placas) s.push(`<polygon points="${p.puntos.map(q => `${n(q[0])},${n(q[1])}`).join(' ')}" fill="${OBJ.aluminio}" fill-opacity="0.75" stroke="currentColor" stroke-opacity="0.5"/>`);
    if (pl.fuente) s.push(`<rect x="${n(pl.fuente.en[0] - 16)}" y="${n(pl.fuente.en[1] - 10)}" width="32" height="20" rx="3" fill="${OBJ.fuente}"/>`);
    if (pl.soporte) s.push(`<polyline points="${pl.soporte.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="${OBJ.nogal}" stroke-width="5" stroke-linecap="round"/>`);
    for (const h of pl.hilos) s.push(`<line x1="${n(h[0][0])}" y1="${n(h[0][1])}" x2="${n(h[1][0])}" y2="${n(h[1][1])}" stroke="currentColor" stroke-opacity="0.6"/>`);
    for (const e of pl.esferas) {
      if (e.piso) s.push(`<line x1="${n(e.en[0])}" y1="${n(e.en[1])}" x2="${n(e.piso[0])}" y2="${n(e.piso[1])}" stroke="${OBJ.acrilico}" stroke-width="4"/><ellipse cx="${n(e.piso[0])}" cy="${n(e.piso[1])}" rx="12" ry="4" fill="${OBJ.nogal}"/>`);
      if (e.carga > 0) s.push(`<circle cx="${n(e.en[0])}" cy="${n(e.en[1])}" r="${n(e.halo)}" fill="${col('c-o')}" fill-opacity="0.22"/>`);
      s.push(`<circle class="kit-bola" cx="${n(e.en[0])}" cy="${n(e.en[1])}" r="${n(e.r)}" fill="${e.tipo === 'tecnopor' ? OBJ.tecnopor : OBJ.acero}" stroke="currentColor" stroke-opacity="0.5"/>`);
      if (e.rotulo) s.push(texto(e.en, e.rotulo, 'c-o', e.r + 4, -e.r - 2));
    }
    for (const t of pl.tramos) {
      s.push(`<line x1="${n(t.de[0])}" y1="${n(t.de[1])}" x2="${n(t.a[0])}" y2="${n(t.a[1])}" stroke="${col(t.color)}" stroke-width="2"/>`);
      if (t.rotulo) s.push(texto([(t.de[0] + t.a[0]) / 2, (t.de[1] + t.a[1]) / 2], t.rotulo, t.color, -14, 16));
    }
    for (const f of pl.flechas) {
      s.push(`<g class="kit-flecha"><line x1="${n(f.de[0])}" y1="${n(f.de[1])}" x2="${n(f.a[0])}" y2="${n(f.a[1])}" stroke="${col(f.color)}" stroke-width="${n(1.5 + 1.2 * f.grosor)}" stroke-linecap="round"/><polygon points="${punta(f.de, f.a)}" fill="${col(f.color)}"/></g>`);
      if (f.rotulo) s.push(texto(f.a, f.rotulo, f.color));
    }
    if (pl.sonda) s.push(`<circle cx="${n(pl.sonda[0])}" cy="${n(pl.sonda[1])}" r="4" fill="${OBJ.perla}" stroke="currentColor"/>`);
    if (pl.fuente && pl.fuente.rotulo) s.push(texto(pl.fuente.en, pl.fuente.rotulo, 'c-f', -24, 26));
    for (const r of pl.rotulos) s.push(texto(r.en, r.texto, r.color, 0, 0));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // ---------- Geometrías armadas a mano (una sola malla para todas las líneas de campo) ----------
  // Tubos finos a lo largo de cada línea, con una punta cónica a mitad de camino que dice hacia dónde va E. Marco que se
  // transporta paralelo (sin giros bruscos). Devuelve { pos, nor, idx }.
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
      // punta a la mitad del largo
      let total = 0; const acum = [0];
      for (let i = 1; i < P.length; i++) { total += Math.hypot(...sub(P[i], P[i - 1])); acum.push(total); }
      const meta = total * 0.5; let i = 1; while (i < P.length - 1 && acum[i] < meta) i++;
      const t = nrm(sub(P[i], P[i - 1])), largo = r * 7, ancho = r * 3.2;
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
    return JSON.stringify([d.caso || '', d.escala || 0.2, d.vista || null,
      lista(d.esferas).map(e => [e.tipo, e.radio, !!e.soporte, !!e.rotulo, e.soporte ? e.en : null]),
      lista(d.lineas).map(l => [l.length, l[0], l[l.length - 1]]),
      lista(d.flechas).filter(noNula).map(f => [f.color || '', f.grosor || 1, !!f.rotulo]),
      lista(d.tramos).map(t => [t.color || '', !!t.rotulo]), lista(d.hilos).length, d.soporte || null,
      lista(d.placas), d.fuente ? [d.fuente.en, d.fuente.cables] : null, !!d.sonda, lista(d.rotulos).map(r => r.color || '')]);
  }
  // Cuántas mallas arma la escena viva (presupuesto de docs/3d.md: 60 como máximo) y cuántos triángulos, más o menos.
  function mallas(d) {
    return (lista(d.lineas).length ? 1 : 0) + lista(d.esferas).reduce((s, e) => s + 2 + (e.soporte ? 2 : 0), 0)
      + lista(d.flechas).filter(noNula).length * 2 + lista(d.tramos).length * 3 + lista(d.hilos).length + (d.soporte ? 3 : 0)
      + lista(d.placas).length + (d.fuente ? 3 + lista(d.fuente.cables).length : 0) + (d.sonda ? 1 : 0);
  }
  function triangulos(d) {
    return lista(d.lineas).reduce((s, l) => s + (l.length - 1) * 2 * LADOS + 6, 0);
  }
  const LADOS = 5;

  // ---------- En vivo ----------
  const tocarEsfera = o => (o && o.userData && o.userData.dice) || '';
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso || '', d.vista || null]),
    distancia: d => d.distancia || 8, distMin: 3.5, distMax: 15,
    tocar: tocarEsfera,
    forma: d => forma(d),
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = d.escala || 0.2;
      const V = p => new T.Vector3(...aEscena(d, p));
      const etq = (p, t, c) => h.etiqueta(p, t, c && VAR[c] ? { color: c } : {});
      const brillo = (c, extra) => h.material(c, Object.assign({ shininess: 70 }, extra || {}));
      const vivos = { esferas: [], flechas: [], tramos: [], hilos: [], sonda: null, rotulos: [] };
      grupo.userData.vivos = vivos;
      const tocables = [];
      // Líneas de campo: una sola malla de tubos finos, de tinta tenue.
      if (lista(d.lineas).length) {
        const g = tubos(lista(d.lineas).map(l => l.map(p => aEscena(d, p))), 0.014, h.ahorro ? 3 : LADOS, true);
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(g.pos, 3));
        geo.setAttribute('normal', new T.Float32BufferAttribute(g.nor, 3));
        geo.setIndex(g.idx);
        const m = new T.Mesh(geo, h.material(tinta, { transparent: true, opacity: 0.5, depthWrite: false }));
        m.raycast = () => {};
        grupo.add(m);
      }
      // Placas de aluminio y su fuente.
      for (const pl of lista(d.placas)) {
        const s = pl.lado * k, m = new T.Mesh(new T.BoxGeometry(0.035, s, s), brillo(OBJ.aluminio, { shininess: 90 }));
        m.position.copy(V([pl.x, 0, pl.z || 0])); grupo.add(m);
        m.userData = { dice: pl.signo > 0 ? 'Placa positiva: le faltan electrones.' : 'Placa negativa: le sobran electrones.' };
        tocables.push(m);
        // pie de la placa: varilla de acrílico hasta el piso
        const pie = h.barra(V([pl.x, 0, d.piso || 0]), V([pl.x, 0, (pl.z || 0) - pl.lado / 2]), 0.035, OBJ.acrilico); grupo.add(pie);
      }
      if (d.fuente) {
        const c = V(d.fuente.en), caja = new T.Mesh(new T.BoxGeometry(0.9, 0.42, 0.5), h.material(OBJ.fuente));
        caja.position.copy(c).add(new T.Vector3(0, 0.21, 0)); grupo.add(caja);
        caja.userData = { dice: 'La fuente mantiene el voltaje entre las placas.' }; tocables.push(caja);
        const borne = (dx) => { const b = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.12, 10), brillo(OBJ.borne)); b.position.copy(c).add(new T.Vector3(dx, 0.48, 0)); grupo.add(b); };
        borne(-0.25); borne(0.25);
        for (const cab of lista(d.fuente.cables)) {
          const curva = new T.CatmullRomCurve3(cab.map(V));
          grupo.add(new T.Mesh(new T.TubeGeometry(curva, 24, 0.022, 6, false), h.material(OBJ.cable)));
        }
        if (d.fuente.rotulo) etq(c.clone().add(new T.Vector3(0, 0.75, 0)), d.fuente.rotulo, 'c-f');
      }
      // Soporte de los péndulos: base, poste y brazo de madera.
      if (d.soporte) {
        const S = d.soporte, nog = h.material(OBJ.nogal);
        const base = new T.Mesh(new T.BoxGeometry(2.4, 0.12, 1.2), nog); base.position.copy(V([S.base[0], 0, d.piso || 0])).add(new T.Vector3(0.6, 0.06, 0)); grupo.add(base);
        grupo.add(h.barra(V([S.base[0], 0, d.piso || 0]), V([S.base[0], 0, S.alto + 0.4]), 0.06, OBJ.nogal));
        grupo.add(h.barra(V([S.base[0] - 0.4, 0, S.alto]), V([S.brazo + 1, 0, S.alto]), 0.05, OBJ.nogal));
      }
      for (const hi of lista(d.hilos)) {
        const m = h.barra(V(hi.de), V(hi.a), 0.008, OBJ.borne); grupo.add(m); vivos.hilos.push(m);
      }
      // Esferas: metal (o tecnopor) con su halo naranja, que crece con la carga; con varilla y base si se apoyan.
      for (const es of lista(d.esferas)) {
        const r = es.radio * k, c = V(es.en);
        const m = new T.Mesh(new T.SphereGeometry(r, h.SEG, Math.round(h.SEG * 0.7)), es.tipo === 'tecnopor' ? h.material(OBJ.tecnopor, { shininess: 8 }) : brillo(OBJ.acero, { shininess: 110 }));
        m.position.copy(c); grupo.add(m);
        m.userData = { dice: es.dice || (es.rotulo ? `Carga ${es.rotulo}.` : 'Esfera sin carga.') };
        tocables.push(m);
        const halo = new T.Mesh(new T.SphereGeometry(1, h.SEG, Math.round(h.SEG * 0.7)), h.material(color('c-o'), { transparent: true, opacity: 0.2, depthWrite: false }));
        const rh = r + 0.9 * k * (es.carga || 0); halo.scale.setScalar(Math.max(1e-3, rh)); halo.position.copy(c); halo.visible = (es.carga || 0) > 0; halo.raycast = () => {};
        grupo.add(halo);
        if (es.soporte) {
          grupo.add(h.barra(V([es.en[0], es.en[1], d.piso || 0]), c.clone().add(new T.Vector3(0, -r * 0.9, 0)), 0.04, OBJ.acrilico));
          const base = new T.Mesh(new T.CylinderGeometry(0.34, 0.38, 0.1, h.SEG), h.material(OBJ.nogal));
          base.position.copy(V([es.en[0], es.en[1], d.piso || 0])).add(new T.Vector3(0, 0.05, 0)); grupo.add(base);
        }
        vivos.esferas.push({ m, halo, r, el: es.rotulo ? etq(es.rotuloEn ? V(es.rotuloEn) : c.clone().add(new T.Vector3(0, rh + 0.22, 0)), es.rotulo, 'c-o') : null });
      }
      // Flechas (fuerzas en carmín; campo y peso en tinta).
      for (const f of lista(d.flechas).filter(noNula)) {
        const de = V(f.de), a = V(f.a), g = h.flecha(de, a, 0.03 * (f.grosor || 1), color(f.color));
        grupo.add(g);
        const largo = de.distanceTo(a), pt = Math.min(0.32, largo * 0.4);
        vivos.flechas.push({ g, cuerpo0: largo - pt, punta0: pt, el: f.rotulo ? etq(f.rotuloEn ? V(f.rotuloEn) : a.clone().add(a.clone().sub(de).normalize().multiplyScalar(0.28)), f.rotulo, f.color) : null });
      }
      // Tramos (medidas): una barra fina con dos marcas.
      for (const t of lista(d.tramos)) {
        const de = V(t.de), a = V(t.a), c = color(t.color);
        const cuerpo = h.barra(de, a, 0.014, c), m1 = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), h.material(c)), m2 = new T.Mesh(m1.geometry.clone(), h.material(c));
        m1.position.copy(de); m2.position.copy(a); grupo.add(cuerpo, m1, m2);
        vivos.tramos.push({ cuerpo, m1, m2, largo0: Math.max(1e-6, de.distanceTo(a)), el: t.rotulo ? etq(t.rotuloEn ? V(t.rotuloEn) : de.clone().add(a).multiplyScalar(0.5).add(new T.Vector3(0, -0.24, 0)), t.rotulo, t.color) : null });
      }
      if (d.sonda) {
        const m = new T.Mesh(new T.SphereGeometry(0.075, h.SEG, Math.round(h.SEG * 0.7)), brillo(OBJ.perla, { shininess: 60 }));
        m.position.copy(V(d.sonda.en)); grupo.add(m); vivos.sonda = m;
        m.userData = { dice: 'La sonda: una carga de prueba chica y positiva.' }; tocables.push(m);
      }
      vivos.rotulos = lista(d.rotulos).map(r => etq(V(r.en), r.texto, r.color));
      // Al cambiar de caso o de carga, las cargas laten una vez: señalan qué cambió (sin movimiento reducido).
      const escena = grupo.parent, firma = JSON.stringify([d.caso, lista(d.esferas).map(x => x.rotulo)]);
      if (escena && escena.userData && escena.userData.cargasFirma !== undefined && escena.userData.cargasFirma !== firma && Kit.ambiente3d)
        for (const x of vivos.esferas) Kit.ambiente3d.pulso(x.m);
      if (escena && escena.userData) escena.userData.cargasFirma = firma;
      return { tocables, aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos;
      if (!vivos) return false;
      const k = d.escala || 0.2, V = p => new T.Vector3(...aEscena(d, p)), arriba = new T.Vector3(0, 1, 0);
      const poner = (m, de, a) => { const v = a.clone().sub(de), L = v.length(); m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.clone().normalize()); return L; };
      lista(d.esferas).forEach((es, i) => {
        const q = vivos.esferas[i], c = V(es.en), rh = q.r + 0.9 * k * (es.carga || 0);
        q.m.position.copy(c); q.halo.position.copy(c); q.halo.scale.setScalar(Math.max(1e-3, rh)); q.halo.visible = (es.carga || 0) > 0;
        if (q.el) h.moverEtiqueta(q.el, es.rotuloEn ? V(es.rotuloEn) : c.clone().add(new T.Vector3(0, rh + 0.22, 0)), es.rotulo);
      });
      lista(d.hilos).forEach((hi, i) => {
        const m = vivos.hilos[i], de = V(hi.de), a = V(hi.a), L = de.distanceTo(a);
        if (!m.userData.L0) m.userData.L0 = m.geometry.parameters ? m.geometry.parameters.height : L;
        poner(m, de, a); m.scale.set(1, L / m.userData.L0, 1);
      });
      lista(d.flechas).filter(noNula).forEach((f, i) => {
        const q = vivos.flechas[i], de = V(f.de), a = V(f.a), v = a.clone().sub(de), largo = v.length(), u = v.clone().normalize();
        const pt = Math.min(0.32, largo * 0.4), fin = de.clone().addScaledVector(u, largo - pt);
        const [cuerpo, cono] = q.g.children;
        cuerpo.position.copy(de).add(fin).multiplyScalar(0.5); cuerpo.quaternion.setFromUnitVectors(arriba, u);
        cuerpo.scale.set(1, Math.max(1e-4, (largo - pt) / (q.cuerpo0 || 1e-4)), 1);
        cono.position.copy(fin).addScaledVector(u, pt / 2); cono.quaternion.setFromUnitVectors(arriba, u);
        cono.scale.set(1, pt / (q.punta0 || 1e-4), 1);
        if (q.el) h.moverEtiqueta(q.el, f.rotuloEn ? V(f.rotuloEn) : a.clone().addScaledVector(u, 0.28), f.rotulo);
      });
      lista(d.tramos).forEach((t, i) => {
        const q = vivos.tramos[i], de = V(t.de), a = V(t.a), L = poner(q.cuerpo, de, a);
        q.cuerpo.scale.set(1, Math.max(1e-4, L / q.largo0), 1); q.m1.position.copy(de); q.m2.position.copy(a);
        if (q.el) h.moverEtiqueta(q.el, t.rotuloEn ? V(t.rotuloEn) : de.clone().add(a).multiplyScalar(0.5).add(new T.Vector3(0, -0.24, 0)), t.rotulo);
      });
      if (d.sonda && vivos.sonda) vivos.sonda.position.copy(V(d.sonda.en));
      lista(d.rotulos).forEach((r, i) => { if (vivos.rotulos[i]) h.moverEtiqueta(vivos.rotulos[i], V(r.en), r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-cargas-3d', dibujar, alt, montar, plano, girar, aTres, forma, mallas, triangulos, tubos, spec: SPEC, OBJ };
});
