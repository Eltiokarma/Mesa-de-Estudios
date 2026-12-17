/*
 * Pieza «fis-dinamica-3d» (Mesa 4, 17 dic 2026; docs/3d.md §2, §6 y §7): cinco cuerpos reales con su diagrama de fuerzas
 * en 3D, que se mueven solos. Un cajón de madera jalado por un motor, una caja de cartón en una rampa de concreto, un costal
 * sobre una balanza dentro de un ascensor de acero, un cajón en una mesa unido por una polea a un balde con agua y una
 * piedra de curling que frena. No calcula física (regla 1): dónde está cada cuerpo y cuánto mide cada flecha lo da
 * nucleo/dinamica3d.js con el motor de plantillas/dinamica/motor.js; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso: 'jalado' | 'rampa' | 'ascensor' | 'polea' | 'frena'
 *   vista: { giro, inclinacion }, distancia, centro: [x, y, z] (lo que queda al medio del cuadro), escala (metros → escena)
 *   aspero: μ (tiñe de turquesa, el color del rozamiento, la superficie donde roza: más áspera, más turquesa)
 *   cuerpo: { tipo: 'cajon' | 'carton' | 'costal' | 'piedra', en, giro (grados, alrededor de z), tam: [x, y, z] }
 *   cuerda: [[x, y, z]…] | null   cabina: altura del piso del ascensor | null   balde: centro del balde | null
 *   flechas: [{ id, de, a, color, rotulo, oculta, punteada, grosor }]   siempre las mismas en un caso (las de valor
 *            cero van ocultas): así la animación mueve sin rearmar
 *   alt
 * }
 * Las flechas se ven a través de los objetos (son el diagrama de cuerpo libre, no parte del objeto). Los rótulos son
 * HTML, del color de su variable. Los objetos son de prueba (data-prueba en el respaldo), armados con código.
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
  // Colores de los objetos: madera, cartón, acero, arpillera, agua, granito. Ninguno se parece a un color de variable
  // (el naranja del jalón es oscuro y saturado; la madera, clara y apagada); la prueba lo comprueba.
  const OBJ = {
    madera: '#c9a272', maderaOsc: '#5a4a3e', carton: '#d4b58a', cinta: '#efe6d2', rampa: '#c3beb7', piso: '#ddd6cc', pisoOsc: '#8f877e',
    acero: '#9aa4ae', aceroOsc: '#41474f', costal: '#dcc8a0', costalOsc: '#a58f63', balanza: '#f4f1ec', pantalla: '#2f343a',
    agua: '#4f93d1', granito: '#80838b', asa: '#e7c34a', hielo: '#e9f0f4', anillo: '#7fb0d8', cuerda: '#b89a70', pared: '#e7e0d6',
  };
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 14 };
  const lista = x => (Array.isArray(x) ? x : []);
  const K = d => d.escala || 0.6;
  const cen = d => d.centro || [0, 0, 0];
  const aEsc = (d, p) => { const k = K(d), c = cen(d); return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, ((p[2] || 0) - c[2]) * k]; };
  // Misma rotación que la escena viva (giro alrededor del eje vertical y después inclinación).
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const NOMBRE = { jalado: 'el cajón jalado', rampa: 'la caja en la rampa', ascensor: 'el costal en el ascensor', polea: 'el cajón y el balde', frena: 'la piedra que frena' };
  function alt(d) { return d.alt || 'Un cuerpo con sus fuerzas en 3D: se gira con el dedo.'; }

  // ---------- Escenario fijo de cada caso (en metros), compartido por el plano y el 3D ----------
  // Cajas [centro, tamaño, material]; el ascensor sube con su cabina (los que dicen `cabina`).
  const MESA = 2.2;
  function escenario(d) {
    const c = d.caso, cajas = [];
    if (c === 'jalado' || c === 'frena') cajas.push({ en: [0.25, -0.05, 0], tam: [5.1, 0.1, 1.8], mat: c === 'frena' ? 'hielo' : 'piso', aspero: true });
    if (c === 'jalado') {
      // El motor que jala: base, dos placas que sostienen el tambor y la caja del motor.
      cajas.push({ en: [2.55, 0.05, 0], tam: [0.6, 0.1, 0.7], mat: 'aceroOsc' }, { en: [2.45, 0.22, 0.33], tam: [0.36, 0.42, 0.04], mat: 'acero' },
        { en: [2.45, 0.22, -0.33], tam: [0.36, 0.42, 0.04], mat: 'acero' }, { en: [2.72, 0.3, 0], tam: [0.2, 0.4, 0.5], mat: 'aceroOsc' });
    }
    if (c === 'rampa') cajas.push({ en: [0.3, -0.05, 0], tam: [5, 0.1, 1.8], mat: 'piso' });
    if (c === 'polea') {
      cajas.push({ en: [-0.5, -0.05, 0], tam: [3.8, 0.1, 1.8], mat: 'piso' }, { en: [-0.675, MESA - 0.05, 0], tam: [2.85, 0.1, 1.3], mat: 'madera', aspero: true });
      for (const x of [-1.95, 0.6]) for (const z of [-0.5, 0.5]) cajas.push({ en: [x, (MESA - 0.1) / 2, z], tam: [0.1, MESA - 0.1, 0.1], mat: 'maderaOsc' });
      cajas.push({ en: [0.74, 2.22, 0], tam: [0.16, 0.06, 0.16], mat: 'aceroOsc' });
    }
    if (c === 'ascensor') {
      cajas.push({ en: [0.3, -0.05, 0], tam: [2.6, 0.1, 1.8], mat: 'piso' }, { en: [0, 3.75, 0], tam: [1.1, 0.3, 0.7], mat: 'aceroOsc' });
      for (const x of [-0.8, 0.8]) cajas.push({ en: [x, 1.8, -0.5], tam: [0.06, 3.6, 0.06], mat: 'aceroOsc' });
      // La cabina (sube con d.cabina): piso, techo, fondo y dos lados de vidrio; el frente queda abierto.
      cajas.push({ en: [0, 0.05, 0], tam: [1.4, 0.1, 1.2], mat: 'acero', cabina: true }, { en: [0, 2.1, 0], tam: [1.4, 0.1, 1.2], mat: 'acero', cabina: true },
        { en: [0, 1.075, -0.58], tam: [1.4, 1.95, 0.04], mat: 'pared', cabina: true }, { en: [-0.68, 1.075, 0], tam: [0.04, 1.95, 1.2], mat: 'acero', cabina: true, translucida: true },
        { en: [0.68, 1.075, 0], tam: [0.04, 1.95, 1.2], mat: 'acero', cabina: true, translucida: true },
        { en: [-0.15, 0.145, 0], tam: [0.55, 0.09, 0.45], mat: 'balanza', cabina: true }, { en: [-0.15, 0.15, 0.22], tam: [0.18, 0.05, 0.03], mat: 'pantalla', cabina: true });
    }
    return cajas;
  }
  // La rampa: un triángulo de madera (x, y) que se extruye 1,4 m de fondo.
  const RAMPA = [[-2, 0], [2, 0], [-2, 3]];
  // Esquinas de una caja girada (para el plano).
  function esquinas(en, tam, giro) {
    const a = rad(giro || 0), out = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * tam[0] / 2, y = sy * tam[1] / 2;
      out.push([en[0] + x * Math.cos(a) - y * Math.sin(a), en[1] + x * Math.sin(a) + y * Math.cos(a), en[2] + sz * tam[2] / 2]);
    }
    return out;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 52;
    const p2 = p => { const q = girar(aEsc(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const sube = p => (d.cabina === null || d.cabina === undefined ? p : [p[0], p[1] + d.cabina, p[2]]);
    // Silueta de una caja: el polígono que rodea sus 8 esquinas proyectadas (envolvente convexa).
    const silueta = pts => {
      const P = pts.map(p2).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], hi = [];
      for (const p of P) { while (lo.length >= 2 && cruz(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of P.slice().reverse()) { while (hi.length >= 2 && cruz(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
      return lo.slice(0, -1).concat(hi.slice(0, -1));
    };
    const cajas = escenario(d).map(c => ({ puntos: silueta(esquinas(c.cabina ? sube(c.en) : c.en, c.tam, 0)), mat: c.mat }));
    if (d.caso === 'rampa') cajas.push({ puntos: silueta(RAMPA.flatMap(([x, y]) => [[x, y, -0.7], [x, y, 0.7]])), mat: 'rampa' });
    const cu = d.cuerpo || { en: [0, 0, 0], tam: [0.5, 0.5, 0.5] };
    return {
      W, H, cajas,
      cuerpo: { puntos: silueta(esquinas(cu.en, cu.tam, cu.giro)), tipo: cu.tipo },
      balde: d.balde ? silueta(esquinas(d.balde, [0.36, 0.4, 0.36], 0)) : null,
      cuerda: d.cuerda ? d.cuerda.map(p2) : null,
      flechas: lista(d.flechas).filter(f => !f.oculta).map(f => ({ de: p2(f.de), a: p2(f.a), color: f.color, rotulo: f.rotulo, punteada: !!f.punteada })),
    };
  }
  function punta(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.45);
    return `${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}`;
  }
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function dibujar(d) {
    const pl = plano(d), partes = [];
    for (const c of pl.cajas) partes.push(`<polygon class="kit-escenario" points="${pts(c.puntos)}" fill="${OBJ[c.mat] || OBJ.piso}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`);
    if (pl.balde) partes.push(`<polygon class="kit-balde" data-prueba="1" points="${pts(pl.balde)}" fill="${OBJ.acero}" stroke="currentColor" stroke-width="1.2"/>`);
    partes.push(`<polygon class="kit-cuerpo" data-prueba="1" points="${pts(pl.cuerpo.puntos)}" fill="${OBJ[{ cajon: 'madera', carton: 'carton', costal: 'costal', piedra: 'granito' }[pl.cuerpo.tipo]] || OBJ.madera}" stroke="currentColor" stroke-width="1.5"/>`);
    if (pl.cuerda) partes.push(`<polyline class="kit-cuerda" points="${pts(pl.cuerda)}" fill="none" stroke="${OBJ.cuerda}" stroke-width="2"/>`);
    for (const f of pl.flechas) {
      if (Math.hypot(f.a[0] - f.de[0], f.a[1] - f.de[1]) < 0.5) continue;
      partes.push(`<g class="kit-flecha"><line x1="${n(f.de[0])}" y1="${n(f.de[1])}" x2="${n(f.a[0])}" y2="${n(f.a[1])}" stroke="${col(f.color)}" stroke-width="3" stroke-linecap="round"${f.punteada ? ' stroke-dasharray="5 4"' : ''}/><polygon points="${punta(f.de, f.a)}" fill="${col(f.color)}"/></g>`);
      if (f.rotulo) partes.push(`<text x="${n(f.a[0] + 5)}" y="${n(f.a[1] - 5)}" fill="${col(f.color)}" font-size="12" font-weight="700">${esc(f.rotulo)}</text>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué arma la escena: el caso, cuánto roza (el tinte) y qué flechas hay. Mientras no cambie, la animación solo mueve.
  const forma = d => JSON.stringify([d.escena || '', d.caso, Math.round((d.aspero || 0) * 10), lista(d.flechas).map(f => [f.id, f.color, !!f.rotulo, !!f.punteada])]);
  // Cuántas mallas arma la escena viva (presupuesto de docs/3d.md: 60 como máximo). Lo usa la prueba.
  const PIEZAS_CUERPO = { cajon: 1, carton: 2, costal: 2, piedra: 3 };
  const mallas = d => escenario(d).length + (d.caso === 'rampa' ? 2 : 0) + (d.caso === 'polea' ? 2 : 0) + (d.caso === 'jalado' ? 1 : 0)
    + (PIEZAS_CUERPO[(d.cuerpo || {}).tipo] || 1) + (d.balde ? 3 : 0) + (d.cuerda ? d.cuerda.length - 1 : 0)
    + (d.caso === 'ascensor' ? 1 : 0) + lista(d.flechas).reduce((s, f) => s + (f.punteada ? 5 : 2), 0);

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: d => d.distancia || 8.4,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), oscuro = h.oscuro();
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p));
      const mat = (c, o) => h.material(c, o);
      // La superficie que roza se tiñe de turquesa (el color del rozamiento), más cuanto mayor es μ.
      const tinte = base => '#' + new T.Color(base).lerp(new T.Color(color('c-i')), (d.aspero || 0) > 0 ? 0.12 + 0.5 * Math.min(1, d.aspero / 0.8) : 0).getHexString();
      const caja = (en, tam, c, o) => { const m = new T.Mesh(new T.BoxGeometry(tam[0] * k, tam[1] * k, tam[2] * k), mat(c, o)); m.position.copy(V(en)); return m; };
      const cabina = new T.Group(); grupo.add(cabina);
      for (const c of escenario(d)) {
        const base = OBJ[c.mat] || OBJ.piso, cc = c.aspero ? tinte(c.mat === 'piso' && oscuro ? OBJ.pisoOsc : base) : base;
        const m = caja(c.en, c.tam, cc, c.translucida ? { transparent: true, opacity: 0.55 } : undefined);
        (c.cabina ? cabina : grupo).add(m);
      }
      // Rampa de madera y su cara de apoyo (teñida si roza).
      if (d.caso === 'rampa') {
        const sh = new T.Shape(); RAMPA.forEach(([x, y], i) => { const q = aEsc(d, [x, y, 0]); if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); });
        const geo = new T.ExtrudeGeometry(sh, { depth: 1.4 * k, bevelEnabled: false }); geo.translate(0, 0, -0.7 * k);
        grupo.add(new T.Mesh(geo, mat(OBJ.rampa)));
        const cara = new T.Mesh(new T.BoxGeometry(5 * k, 0.03 * k, 1.42 * k), mat(tinte(OBJ.rampa)));
        cara.position.copy(V([0, 1.5, 0])); cara.rotation.z = -Math.atan2(3, 4); grupo.add(cara);
      }
      // Polea: la rueda de acero y su eje.
      if (d.caso === 'polea') {
        const rueda = new T.Mesh(new T.CylinderGeometry(0.15 * k, 0.15 * k, 0.07 * k, h.SEG), mat(OBJ.acero));
        rueda.rotation.x = Math.PI / 2; rueda.position.copy(V([0.85, 2.25, 0])); grupo.add(rueda);
        const eje = new T.Mesh(new T.CylinderGeometry(0.03 * k, 0.03 * k, 0.16 * k, 10), mat(OBJ.aceroOsc));
        eje.rotation.x = Math.PI / 2; eje.position.copy(V([0.85, 2.25, 0])); grupo.add(eje);
      }
      // Motor del jalón: el tambor donde se enrolla la cuerda.
      if (d.caso === 'jalado') {
        const tambor = new T.Mesh(new T.CylinderGeometry(0.12 * k, 0.12 * k, 0.6 * k, h.SEG), mat(OBJ.acero));
        tambor.rotation.x = Math.PI / 2; tambor.position.copy(V([2.45, 0.22, 0])); grupo.add(tambor);
      }
      // Hielo de curling: los anillos de la casa al fondo de la pista y una raya cada metro desde la salida.
      if (d.caso === 'frena') {
        for (const [r, c] of [[0.7, OBJ.anillo], [0.45, '#ffffff'], [0.2, OBJ.anillo]]) {
          const an = new T.Mesh(new T.CircleGeometry(r * k, h.SEG), mat(c)); an.rotation.x = -Math.PI / 2;
          an.position.copy(V([2.05, 0.002 + (0.7 - r) * 0.004, 0])); grupo.add(an);
        }
        const rayas = [];
        for (let x = 0; x <= 4; x++) { const xx = -2.1 + x; rayas.push(V([xx, 0.004, -0.85]), V([xx, 0.004, 0.85])); }
        grupo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(rayas), new T.LineBasicMaterial({ color: new T.Color(OBJ.anillo) })));
      }
      // El cuerpo: un grupo que late (afuera) con su forma escalada (adentro).
      const cu = d.cuerpo || { tipo: 'cajon' }, late = new T.Group(), forma3 = new T.Group(); late.add(forma3);
      const parte = (geo, c, pos) => { const m = new T.Mesh(geo, mat(c)); if (pos) m.position.set(...pos); forma3.add(m); return m; };
      if (cu.tipo === 'cajon') {
        parte(new T.BoxGeometry(1, 1, 1), OBJ.madera);
        // Tablas: líneas oscuras en los bordes y en la mitad de cada cara.
        const ls = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.002, 1.002, 1.002)), new T.LineBasicMaterial({ color: new T.Color(OBJ.maderaOsc) }));
        const tablas = []; for (const y of [-1 / 6, 1 / 6]) for (const [a, b] of [[[-0.501, y, 0.501], [0.501, y, 0.501]], [[-0.501, y, -0.501], [0.501, y, -0.501]], [[0.501, y, -0.501], [0.501, y, 0.501]], [[-0.501, y, -0.501], [-0.501, y, 0.501]]]) tablas.push(new T.Vector3(...a), new T.Vector3(...b));
        forma3.add(ls); forma3.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(tablas), new T.LineBasicMaterial({ color: new T.Color(OBJ.maderaOsc) })));
      } else if (cu.tipo === 'carton') {
        parte(new T.BoxGeometry(1, 1, 1), OBJ.carton); parte(new T.BoxGeometry(1.01, 1.01, 0.18), OBJ.cinta);
      } else if (cu.tipo === 'costal') {
        const s = new T.Mesh(new T.SphereGeometry(0.5, h.SEG, Math.max(8, h.SEG / 2)), mat(OBJ.costal)); s.scale.set(1, 0.95, 1); forma3.add(s);
        parte(new T.ConeGeometry(0.16, 0.3, 12), OBJ.costalOsc, [0, 0.55, 0]);
      } else {
        const perfil = [[0, -0.5], [0.78, -0.5], [0.98, -0.28], [1, 0], [0.98, 0.28], [0.78, 0.5], [0, 0.5]].map(([x, y]) => new T.Vector2(x * 0.5, y));
        parte(new T.LatheGeometry(perfil, h.SEG), OBJ.granito);
        parte(new T.BoxGeometry(0.16, 0.22, 0.16), OBJ.aceroOsc, [0, 0.58, 0]);
        parte(new T.BoxGeometry(0.62, 0.1, 0.14), OBJ.asa, [0.12, 0.72, 0]);
      }
      late.userData.dice = true; grupo.add(late);
      // Balde de acero con agua (polea).
      let balde = null;
      if (d.balde) {
        balde = new T.Group();
        const cubo = new T.Mesh(new T.CylinderGeometry(0.19 * k, 0.15 * k, 0.4 * k, h.SEG, 1, true), mat(OBJ.acero, { side: T.DoubleSide }));
        const agua = new T.Mesh(new T.CylinderGeometry(0.175 * k, 0.15 * k, 0.3 * k, h.SEG), mat(OBJ.agua));
        agua.position.y = -0.05 * k;
        const asa = new T.Mesh(new T.TorusGeometry(0.18 * k, 0.01 * k, 6, 16, Math.PI), mat(OBJ.aceroOsc)); asa.position.y = 0.2 * k;
        balde.add(cubo); balde.add(agua); balde.add(asa); balde.userData.dice = true; grupo.add(balde);
      }
      // Cuerda: tramos de cilindro entre sus puntos (se estiran en mover).
      const tramos = d.cuerda ? d.cuerda.slice(1).map(() => { const m = new T.Mesh(new T.CylinderGeometry(0.018 * k, 0.018 * k, 1, 8), mat(OBJ.cuerda)); grupo.add(m); return m; }) : [];
      // Cable del ascensor, del techo de la cabina a la máquina.
      let cable = null;
      if (d.caso === 'ascensor') { cable = new T.Mesh(new T.CylinderGeometry(0.02 * k, 0.02 * k, 1, 8), mat(OBJ.aceroOsc)); grupo.add(cable); }
      // Flechas: asta (o cuatro trazos si es la aceleración, punteada) y punta; se ven a través de los objetos.
      const sobre = m => { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 10; return m; };
      const flechas = lista(d.flechas).map(f => {
        const r = 0.032 * (f.grosor || 1), c = color(f.color), g = new T.Group();
        const n2 = f.punteada ? 4 : 1, astas = [];
        for (let i = 0; i < n2; i++) { const m = sobre(new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), mat(c))); g.add(m); astas.push(m); }
        const cono = sobre(new T.Mesh(new T.CylinderGeometry(0, r * 2.8, 1, 12), mat(c))); g.add(cono);
        grupo.add(g);
        return { g, astas, cono, el: f.rotulo ? h.etiqueta(V(f.a), f.rotulo, f.color && VAR[f.color] ? { color: f.color } : {}) : null };
      });
      grupo.userData.vivos = { cabina, late, forma3, balde, tramos, cable, flechas, quieto: null };
      SPEC.mover(T, grupo, d, e, h);
      return { tocables: [late].concat(balde ? [balde] : []), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const k = K(d), V = p => new T.Vector3(...aEsc(d, p)), arriba = new T.Vector3(0, 1, 0);
      const cu = d.cuerpo;
      q.late.position.copy(V(cu.en)); q.late.rotation.set(0, 0, rad(cu.giro || 0));
      q.forma3.scale.set(cu.tam[0] * k, cu.tam[1] * k, cu.tam[2] * k);
      q.late.userData.texto = `${d.alt}`;
      if (d.cabina !== null && d.cabina !== undefined) q.cabina.position.set(0, d.cabina * k, 0);
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-6; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      if (q.balde) { q.balde.position.copy(V(d.balde)); q.balde.userData.texto = `El balde de 1 kg con agua: lo jala la Tierra con 10 N y la cuerda lo sostiene en parte.`; }
      if (d.cuerda) q.tramos.forEach((m, i) => tubo(m, V(d.cuerda[i]), V(d.cuerda[i + 1])));
      if (q.cable) tubo(q.cable, V([0, d.cabina + 2.15, 0]), V([0, 3.6, 0]));
      lista(d.flechas).forEach((f, i) => {
        const w = q.flechas[i]; if (!w) return;
        const de = V(f.de), a = V(f.a), v = a.clone().sub(de), L = v.length(), ver = !f.oculta && L > 1e-6;
        w.g.visible = ver;
        if (w.el) w.el.style.visibility = ver ? '' : 'hidden';
        if (!ver) return;
        const u = v.clone().normalize(), pt = Math.min(0.22, L * 0.45), cuerpo = L - pt, n2 = w.astas.length;
        if (n2 === 1) tubo(w.astas[0], de, de.clone().addScaledVector(u, cuerpo));
        else w.astas.forEach((m, j) => { const s0 = cuerpo * j / n2, s1 = cuerpo * (j + 0.6) / n2; tubo(m, de.clone().addScaledVector(u, s0), de.clone().addScaledVector(u, s1)); });
        w.cono.position.copy(de).addScaledVector(u, cuerpo + pt / 2); w.cono.quaternion.setFromUnitVectors(arriba, u); w.cono.scale.set(1, pt, 1);
        if (w.el) h.moverEtiqueta(w.el, f.etq ? V([f.a[0] + f.etq[0], f.a[1] + f.etq[1], f.a[2] + f.etq[2]]) : a.clone().addScaledVector(u, 0.22), f.rotulo);
      });
      // Cuando el cuerpo se detiene o el ascensor llega, late una vez (señala el instante, no cambia ninguna medida).
      const quieto = !!d.quieto;
      if (q.quieto === false && quieto && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(q.late);
      q.quieto = quieto;
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-dinamica-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, OBJ, VAR, NOMBRE };
});
