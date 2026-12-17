/*
 * Pieza «fis-equilibrio-3d» (Mesa 4, 17 dic 2026; docs/3d.md): cosas reales en equilibrio, en 3D. Un semáforo colgado
 * sobre la pista, un sube y baja del parque, un pescante con su balde, una escalera apoyada en la pared y el tablón del
 * pintor sobre dos caballetes. Dibuja las fuerzas como flechas del color de su clase (peso carmín, apoyos violeta,
 * tensiones naranja, rozamiento turquesa) y los torques como dos arcos de tinta alrededor del punto que se elige: en
 * equilibrio miden lo mismo. No calcula física (regla 1): todo llega calculado de nucleo/estatica3d.js, que usa el
 * motor de plantillas/estatica.
 *
 * Coordenadas de física, en metros: x a la derecha, y hacia arriba, z hacia el que mira. La escena se arma en metros
 * dentro de un grupo escalado (datos.escala) y corrido para que datos.centro quede al medio.
 * datos = {
 *   caso, vista: { giro, inclinacion }, escala, centro: [x, y], distancia,
 *   cosas:   [{ tipo, … }]   pista { x0, x1 } · arena { x0, x1 } · piso { x0, x1, material: 'cemento' | 'losetas' }
 *                            muro { x0, x1 } · pared { x, alto } · poste { x, alto, lado } · pivote { en }
 *                            bisagra { en } · caballete { x, alto } · cable { de, a, grueso? } · tabla { de, a, material,
 *                            grueso, ancho } · viga { de, a, material } · asa { en, nx, ny } · carrito { en }
 *                            balde { en } · semaforo { en } · escalera { de, a, peldanos }
 *                            persona { pie, alto, polo: 'celeste' | 'mostaza' | 'obrero' | 'pintor', mira, sentado?, gorra?, casco?, balde? }
 *   flechas: [{ id, de, a, color, rotulo, fantasma?, lugar? }]   rotulo: «N_A 120 N» (lo que sigue a «_» va como subíndice);
 *            lugar del rótulo: 'arriba' | 'abajo' | 'izq' (por defecto, pasando la punta, o al costado si apunta abajo)
 *   arcos:   [{ centro, r, sentido: 1 | −1, parte (de 0 a 1 de vuelta), rotulo, lugar?: 'abajo' | 'der' (rótulo bajo el centro o a su derecha) }]
 *   rotulos: [{ en, texto, color? }], alt
 * }
 * Los objetos son de prueba (data-prueba en el respaldo), armados con código: Gerson decide después si se cambian.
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
  // Colores propios de los objetos: lejos de los de las variables (sin rojos, naranjas, violetas ni turquesas fuertes).
  const OBJ = {
    asfalto: '#5a5d63', vereda: '#cfc9bd', raya: '#f4f1e8', acero: '#8f98a2', aceroOscuro: '#626b75', concreto: '#b4aea3',
    cable: '#2b2a2e', carcasa: '#2c3036', placa: '#e3b62a', luzRoja: '#5b3236', luzAmbar: '#6a5a2c', luzVerde: '#43d17e',
    arena: '#e6d3a3', borde: '#a8875c', pasto: '#9dbb6e', amarillo: '#e2b227', madera: '#b98650', pino: '#d8b47c',
    cemento: '#c3bdb2', loseta: '#ddd2bf', junta: '#b9ad98', yeso: '#efe7da', zocalo: '#b9ad9c', pintura: '#f0e3a6',
    aluminio: '#bcc5ce', galvanizado: '#a3afb9', mezcla: '#8e8b84', piel: '#c99572', pelo: '#2d231e', jean: '#3f5876',
    celeste: '#5f9fd6', mostaza: '#d9a52e', obrero: '#2f5d8a', pintor: '#86a3bf', gorra: '#f4f1ea', casco: '#e9b824', pintado: '#f3e6b0',
  };
  const vistaDe = d => d.vista || { giro: -20, inclinacion: 12 };
  const lista = x => (Array.isArray(x) ? x : []);
  const centro = d => d.centro || [0, 0];
  // Física (metros) → coordenadas del grupo (escaladas y centradas).
  const aTres = (d, p) => { const k = d.escala || 0.5, c = centro(d); return [(p[0] - c[0]) * k, (p[1] - c[1]) * k, (p[2] || 0) * k]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  const largo = f => Math.hypot(f.a[0] - f.de[0], f.a[1] - f.de[1], (f.a[2] || 0) - (f.de[2] || 0));
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // «N_A 120 N» → N con A de subíndice (en HTML y en SVG).
  const conSub = (t, svg) => esc(t).replace(/_([^\s]+)/g, (_, s) => (svg ? `<tspan baseline-shift="sub" font-size="9">${s}</tspan>` : `<sub>${s}</sub>`));

  function alt(d) { return d.alt || 'Un objeto en equilibrio con sus fuerzas y sus torques. Se gira con el dedo.'; }

  // Puntos de un arco de torque (en el plano de las fuerzas, un poco adelante): empieza arriba y avanza según el sentido.
  function arcoPts(a, n = 16) {
    const out = [], ang = 2 * Math.PI * Math.max(0, a.parte);
    for (let i = 0; i <= n; i++) { const t = rad(90) + a.sentido * ang * i / n; out.push([a.centro[0] + a.r * Math.cos(t), a.centro[1] + a.r * Math.sin(t), (a.centro[2] || 0)]); }
    return out;
  }

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 58;
    const p2 = p => { const q = girar(aTres(d, p), v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    return { W, H, p2 };
  }
  const L2 = (a, b, extra) => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" ${extra}/>`;
  function dibujar(d) {
    const { W, H, p2 } = plano(d), partes = [];
    for (const c of lista(d.cosas)) {
      const tr = `stroke="currentColor" stroke-linecap="round"`;
      if (c.tipo === 'pista' || c.tipo === 'arena' || c.tipo === 'piso') partes.push(L2(p2([c.x0, 0, 0]), p2([c.x1, 0, 0]), `${tr} stroke-width="2" stroke-opacity="0.5"`));
      else if (c.tipo === 'pared') partes.push(L2(p2([c.x - 0.12, 0, 0]), p2([c.x - 0.12, c.alto, 0]), `${tr} stroke-width="5" stroke-opacity="0.35"`));
      else if (c.tipo === 'poste') partes.push(L2(p2([c.x, 0, 0]), p2([c.x, c.alto, 0]), `${tr} stroke-width="4" stroke-opacity="0.6"`));
      else if (c.tipo === 'cable') partes.push(L2(p2(c.de), p2(c.a), `${tr} stroke-width="1.5"`));
      else if (c.tipo === 'tabla' || c.tipo === 'viga') partes.push(L2(p2(c.de), p2(c.a), `class="kit-tabla" data-prueba="1" ${tr} stroke-width="6" stroke-opacity="0.7"`));
      else if (c.tipo === 'escalera') { partes.push(L2(p2([c.de[0], c.de[1], 0.25]), p2([c.a[0], c.a[1], 0.25]), `class="kit-escalera" data-prueba="1" ${tr} stroke-width="3"`)); }
      else if (c.tipo === 'pivote') { const a = p2([c.en[0] - 0.35, 0, 0]), b = p2([c.en[0] + 0.35, 0, 0]), t = p2(c.en); partes.push(`<polygon points="${n(a[0])},${n(a[1])} ${n(b[0])},${n(b[1])} ${n(t[0])},${n(t[1])}" fill="currentColor" fill-opacity="0.3"/>`); }
      else if (c.tipo === 'caballete') { const a = p2([c.x - 0.3, 0, 0]), b = p2([c.x + 0.3, 0, 0]), t = p2([c.x, c.alto, 0]); partes.push(`<polyline points="${n(a[0])},${n(a[1])} ${n(t[0])},${n(t[1])} ${n(b[0])},${n(b[1])}" fill="none" ${tr} stroke-width="3" stroke-opacity="0.6"/>`); }
      else if (c.tipo === 'semaforo' || c.tipo === 'balde') { const q = p2(c.en), w = c.tipo === 'balde' ? 10 : 9, h = c.tipo === 'balde' ? 11 : 26; partes.push(`<rect class="kit-${c.tipo}" data-prueba="1" x="${n(q[0] - w)}" y="${n(q[1] - h)}" width="${2 * w}" height="${2 * h}" rx="3" fill="#6d6478"/>`); }
      else if (c.tipo === 'persona') {
        const pie = p2(c.pie), cab = p2([c.pie[0], c.pie[1] + c.alto * (c.sentado ? 0.62 : 0.9), 0]);
        partes.push(`<g class="kit-persona" data-prueba="1">${L2(pie, cab, 'stroke="#6d6478" stroke-width="6" stroke-linecap="round"')}<circle cx="${n(cab[0])}" cy="${n(cab[1] - 6)}" r="6" fill="#6d6478"/></g>`);
      }
    }
    for (const a of lista(d.arcos)) {
      if (a.parte <= 0.005) continue;
      const ps = arcoPts(a).map(p2);
      partes.push(`<polyline class="kit-arco" points="${ps.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/>`);
      if (!a.rotulo) continue;
      const e = p2([a.lugar === 'der' ? a.centro[0] + a.r + 1.1 : a.centro[0], a.lugar === 'abajo' ? a.centro[1] - 0.5 : a.lugar === 'der' ? a.centro[1] + 0.3 : a.centro[1] + a.r + 0.36, a.centro[2] || 0]); partes.push(`<text text-anchor="middle" x="${n(e[0])}" y="${n(e[1])}" fill="currentColor" font-size="11" font-weight="700">${esc(a.rotulo)}</text>`);
    }
    for (const f of lista(d.flechas)) {
      if (largo(f) < 1e-6) continue;
      const a = p2(f.de), b = p2(f.a), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.4);
      partes.push(`<g class="kit-flecha"${f.fantasma ? ' opacity="0.3"' : ''}>${L2(a, b, `stroke="${col(f.color)}" stroke-width="3" stroke-linecap="round"`)}<polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.5)},${n(b[1] - uy * s + ux * s * 0.5)} ${n(b[0] - ux * s + uy * s * 0.5)},${n(b[1] - uy * s - ux * s * 0.5)}" fill="${col(f.color)}"/></g>`);
      if (f.rotulo) partes.push(`<text x="${n(b[0] + 4)}" y="${n(b[1] + (uy > 0 ? 12 : -4))}" fill="${col(f.color)}" font-size="12" font-weight="700">${conSub(f.rotulo, true)}</text>`);
    }
    for (const r of lista(d.rotulos)) { if (!r.texto) continue; const q = p2(r.en); partes.push(`<text x="${n(q[0])}" y="${n(q[1])}" fill="${col(r.color)}" font-size="13" font-weight="700" text-anchor="middle">${esc(r.texto)}</text>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${partes.join('')}</svg>`;
  }

  // Qué arma la escena: si no cambia, la animación solo mueve (docs/3d.md §6).
  const forma = d => JSON.stringify([d.caso || '', d.vista || null, d.escala || 0.5, d.centro || null,
    lista(d.cosas).map(c => [c.tipo, c.material || c.polo || '', c.tipo === 'escalera' ? c.peldanos : 0, c.tipo === 'poste' || c.tipo === 'caballete' || c.tipo === 'pared' || c.tipo === 'muro' || c.tipo === 'piso' || c.tipo === 'pista' || c.tipo === 'arena' ? [c.x, c.x0, c.x1, c.alto] : 0]),
    lista(d.flechas).map(f => [f.id, f.color, !!f.rotulo, !!f.fantasma]), lista(d.arcos).length, lista(d.rotulos).length]);
  // Cuántas mallas arma cada objeto (presupuesto: 60 por escena). Lo usa la prueba.
  const MALLAS = { pista: 6, arena: 2, piso: 1, muro: 2, pared: 2, poste: 3, pivote: 1, bisagra: 2, caballete: 5, cable: 1, tabla: 1, viga: 1,
    asa: 1, carrito: 2, balde: 3, semaforo: 5, persona: 7 };
  const mallas = d => lista(d.cosas).reduce((s, c) => s + (c.tipo === 'escalera' ? 2 + (c.peldanos || 9) : (MALLAS[c.tipo] || 0) + (c.balde ? 1 : 0)), 0)
    + lista(d.flechas).length * 2 + lista(d.arcos).length * 2;

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.caso || '', d.vista || null]),
    distancia: d => d.distancia || 8, distMin: 3, distMax: 14,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const mat = (c, o) => h.material(c, o);
      const k = d.escala || 0.5, c0 = centro(d);
      const mundo = new T.Group(); mundo.scale.setScalar(k); mundo.position.set(-c0[0] * k, -c0[1] * k, 0); grupo.add(mundo);
      const V = p => new T.Vector3(...aTres(d, p));
      const caja = (w, hh, p, c, en) => { const m = new T.Mesh(new T.BoxGeometry(w, hh, p), mat(c)); if (en) m.position.set(...en); return m; };
      const add = (o, padre) => { (padre || mundo).add(o); return o; };
      const vivos = { cosas: [], flechas: [], arcos: [], rotulos: [] };
      const tocables = [];
      const SEG = h.SEG;
      // Un palo (cilindro de alto 1) que se estira entre dos puntos en poner.
      const palo = (r, c) => new T.Mesh(new T.CylinderGeometry(r, r, 1, Math.max(6, SEG / 2)), mat(c));
      const arriba = new T.Vector3(0, 1, 0);
      const estirar = (m, de, a) => { const A = new T.Vector3(...de), B = new T.Vector3(...a), v = B.clone().sub(A), L = Math.max(1e-4, v.length()); m.position.copy(A).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      // Una tabla (caja de largo 1 en x) que se acomoda de de a a, con la cara de arriba sobre la línea.
      const acostar = (m, de, a, grueso) => { const dx = a[0] - de[0], dy = a[1] - de[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx); m.rotation.set(0, 0, ang); m.scale.set(L, 1, 1); m.position.set((de[0] + a[0]) / 2 + Math.sin(ang) * grueso / 2, (de[1] + a[1]) / 2 - Math.cos(ang) * grueso / 2, (de[2] || 0)); };

      const ARMAR = {
        pista(c) {
          add(caja(4.8, 0.06, 4.4, OBJ.asfalto, [2, -0.03, 0]));
          add(caja(-0.4 - c.x0, 0.16, 4.4, OBJ.vereda, [(c.x0 - 0.4) / 2, 0.05, 0]));
          add(caja(c.x1 - 4.4, 0.16, 4.4, OBJ.vereda, [(c.x1 + 4.4) / 2, 0.05, 0]));
          for (const z of [-1.5, 0, 1.5]) add(caja(0.12, 0.07, 0.8, OBJ.raya, [2, 0.005, z]));
        },
        arena(c) { add(caja(c.x1 - c.x0 + 1.2, 0.04, 3.6, OBJ.pasto, [(c.x0 + c.x1) / 2, -0.06, 0])); add(caja(c.x1 - c.x0, 0.1, 2.6, OBJ.arena, [(c.x0 + c.x1) / 2, -0.04, 0])); },
        piso(c) {
          add(caja(c.x1 - c.x0, 0.08, 3.4, c.material === 'losetas' ? OBJ.loseta : OBJ.cemento, [(c.x1 + c.x0) / 2, -0.04, 0]));
          if (c.material === 'losetas') {
            const pts = [];
            for (let x = Math.ceil(c.x0 * 2) / 2; x <= c.x1; x += 0.5) pts.push(x, 0.002, -1.7, x, 0.002, 1.7);
            for (let z = -1.5; z <= 1.5; z += 0.5) pts.push(c.x0, 0.002, z, c.x1, 0.002, z);
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
            add(new T.LineSegments(g, new T.LineBasicMaterial({ color: new T.Color(OBJ.junta) })));
          }
        },
        // La pared que el pintor está pintando: yeso, con la franja ya pintada a la izquierda.
        muro(c) { add(caja(c.x1 - c.x0, 2.8, 0.12, OBJ.yeso, [(c.x0 + c.x1) / 2, 1.4, -1.5])); add(caja((c.x1 - c.x0) * 0.45, 2.8, 0.02, OBJ.pintado, [c.x0 + (c.x1 - c.x0) * 0.225, 1.4, -1.43])); },
        // La pared llega hasta z = 0,35: las flechas y los arcos (en z = 0,5) quedan delante.
        pared(c) { add(caja(0.24, c.alto, 1.95, OBJ.yeso, [c.x - 0.12, c.alto / 2, -0.625])); add(caja(0.27, 0.22, 1.95, OBJ.zocalo, [c.x - 0.12, 0.11, -0.625])); },
        poste(c) {
          add(caja(0.5, 0.3, 0.5, OBJ.concreto, [c.x, 0.15, 0]));
          const p = add(palo(0.09, OBJ.acero)); estirar(p, [c.x, 0.2, 0], [c.x, c.alto, 0]);
          add(new T.Mesh(new T.SphereGeometry(0.12, SEG, SEG / 2), mat(OBJ.aceroOscuro))).position.set(c.x, c.alto, 0);
        },
        pivote(c) {
          const sh = new T.Shape(); sh.moveTo(-0.38, -c.en[1]); sh.lineTo(0.38, -c.en[1]); sh.lineTo(0.05, 0); sh.lineTo(-0.05, 0); sh.lineTo(-0.38, -c.en[1]);
          const g = new T.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); g.translate(c.en[0], c.en[1], -0.25);
          add(new T.Mesh(g, mat(OBJ.amarillo)));
        },
        bisagra(c) { add(caja(0.06, 0.5, 0.5, OBJ.aceroOscuro, [c.en[0] + 0.03, c.en[1], 0])); const p = add(palo(0.07, OBJ.aceroOscuro)); estirar(p, [c.en[0] + 0.07, c.en[1], -0.22], [c.en[0] + 0.07, c.en[1], 0.22]); },
        caballete(c) {
          add(caja(0.12, 0.1, 0.9, OBJ.madera, [c.x, c.alto - 0.05, 0]));
          for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = add(palo(0.035, OBJ.madera)); estirar(p, [c.x, c.alto - 0.08, sz * 0.38], [c.x + sx * 0.32, 0, sz * 0.42]); }
        },
        cable(c) { const p = add(palo(c.grueso ? 0.03 : 0.018, OBJ.cable)); return { poner: q => estirar(p, q.de, q.a) }; },
        tabla(c) { const m = add(caja(1, c.grueso || 0.08, c.ancho || 0.34, c.material === 'tablon' ? OBJ.pino : OBJ.madera)); return { obj: m, poner: q => acostar(m, q.de, q.a, q.grueso || 0.08) }; },
        viga(c) { const m = add(caja(1, 0.14, 0.16, OBJ.acero)); return { poner: q => acostar(m, [q.de[0], q.de[1] + 0.07], [q.a[0], q.a[1] + 0.07], 0.14) }; },
        asa(c) {
          const m = add(new T.Mesh(new T.TorusGeometry(0.12, 0.022, 6, 12, Math.PI), mat(OBJ.amarillo)));
          return { poner: q => { m.position.set(q.en[0], q.en[1], 0); m.rotation.set(0, Math.PI / 2, 0); m.rotateOnWorldAxis(new T.Vector3(0, 0, 1), Math.atan2(-q.nx, q.ny)); } };
        },
        carrito(c) {
          const g = add(new T.Group()); g.add(caja(0.34, 0.12, 0.26, OBJ.aceroOscuro, [0, -0.01, 0]));
          const r = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.3, SEG / 2), mat(OBJ.cable)); r.rotation.x = Math.PI / 2; r.position.y = 0.17; g.add(r);
          return { poner: q => g.position.set(q.en[0], q.en[1], 0) };
        },
        balde(c) {
          const g = add(new T.Group());
          g.add(new T.Mesh(new T.CylinderGeometry(0.24, 0.18, 0.4, SEG), mat(OBJ.galvanizado)));
          const tapa = new T.Mesh(new T.CylinderGeometry(0.225, 0.225, 0.02, SEG), mat(OBJ.mezcla)); tapa.position.y = 0.17; g.add(tapa);
          const asa = new T.Mesh(new T.TorusGeometry(0.23, 0.012, 5, 14, Math.PI), mat(OBJ.aceroOscuro)); asa.position.y = 0.2; g.add(asa);
          g.userData.dice = 'El balde de mezcla: su peso cuelga del carrito.'; tocables.push(g);
          return { obj: g, poner: q => g.position.set(q.en[0], q.en[1], 0) };
        },
        semaforo(c) {
          const g = add(new T.Group());
          g.add(caja(0.5, 1.12, 0.06, OBJ.placa, [0, 0, -0.2]));
          g.add(caja(0.36, 1.0, 0.34, OBJ.carcasa));
          [[OBJ.luzRoja, 0.3], [OBJ.luzAmbar, 0], [OBJ.luzVerde, -0.3]].forEach(([cc, y], i) => {
            const l = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.04, SEG), i === 2 ? new T.MeshBasicMaterial({ color: new T.Color(cc) }) : mat(cc));
            l.rotation.x = Math.PI / 2; l.position.set(0, y, 0.18); g.add(l);
          });
          g.userData.dice = 'El semáforo: su peso jala el nudo hacia abajo y los dos cables lo sostienen.'; tocables.push(g);
          return { obj: g, poner: q => g.position.set(q.en[0], q.en[1], 0) };
        },
        escalera(c) {
          const g = add(new T.Group()), u = [c.a[0] - c.de[0], c.a[1] - c.de[1]], L = Math.hypot(...u);
          for (const z of [-0.25, 0.25]) { const p = palo(0.035, OBJ.aluminio); p.geometry = new T.BoxGeometry(0.07, 1, 0.05); estirar(p, [c.de[0], c.de[1], z], [c.a[0], c.a[1], z]); g.add(p); }
          for (let i = 1; i <= (c.peldanos || 9); i++) { const s = i / ((c.peldanos || 9) + 1), x = c.de[0] + u[0] * s, y = c.de[1] + u[1] * s, p = palo(0.022, OBJ.aluminio); estirar(p, [x, y, -0.25], [x, y, 0.25]); g.add(p); }
          g.userData.dice = `La escalera: ${Math.round(L)} m, apoyada en la pared lisa; el piso la frena con su rozamiento.`; tocables.push(g);
        },
        persona(c) {
          const g = add(new T.Group()), H = c.alto, sent = !!c.sentado, polo = OBJ[c.polo] || OBJ.mostaza;
          const piernas = new T.Mesh(new T.BoxGeometry(sent ? 0.42 * H : 0.2 * H / 1.2, sent ? 0.12 * H : 0.46 * H, 0.2 * H / 1.2), mat(c.polo === 'obrero' || c.polo === 'pintor' ? polo : OBJ.jean));
          piernas.position.set(sent ? 0.17 * H * (c.mira || 1) : 0, sent ? 0.06 * H : 0.23 * H, 0); g.add(piernas);
          const base = sent ? 0.04 * H : 0.46 * H;
          const torso = new T.Mesh(new T.CylinderGeometry(0.13 * H / 1.2, 0.12 * H / 1.2, 0.34 * H, SEG), mat(polo)); torso.position.y = base + 0.17 * H; g.add(torso);
          for (const z of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.06 * H, 0.3 * H, 0.06 * H), mat(polo)); b.position.set(0.03 * H * (c.mira || 1), base + 0.2 * H, z * 0.15 * H); b.rotation.z = (c.mira || 1) * 0.35; g.add(b); }
          const cabeza = new T.Mesh(new T.SphereGeometry(0.075 * H, SEG, SEG / 2), mat(OBJ.piel)); cabeza.position.y = base + 0.42 * H; g.add(cabeza);
          const pelo = new T.Mesh(new T.SphereGeometry((c.casco ? 0.092 : 0.08) * H, SEG, SEG / 2, 0, Math.PI * 2, 0, Math.PI / 2), mat(c.casco ? OBJ.casco : c.gorra ? OBJ.gorra : OBJ.pelo)); pelo.position.y = base + 0.43 * H; g.add(pelo);
          if (c.balde) { const b = new T.Mesh(new T.CylinderGeometry(0.07 * H, 0.06 * H, 0.12 * H, SEG), mat(OBJ.pintura)); b.position.set(0.12 * H * (c.mira || 1), base + 0.05 * H, 0.2 * H); g.add(b); }
          g.userData.dice = sent ? 'Un niño sentado: su peso hace girar la tabla alrededor del eje.' : 'La persona: su peso empuja hacia abajo donde está parada.';
          tocables.push(g);
          return { obj: g, poner: q => g.position.set(q.pie[0], q.pie[1], q.pie[2] || 0) };
        },
      };
      for (const c of lista(d.cosas)) {
        const r = ARMAR[c.tipo] ? ARMAR[c.tipo].call(this, c) : null;
        vivos.cosas.push(r && r.poner ? r : null);
      }
      // Flechas: asta y punta de largo 1, que se estiran en mover.
      for (const f of lista(d.flechas)) {
        const op = f.fantasma ? { transparent: true, opacity: 0.28, depthWrite: false } : undefined;
        const asta = add(new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 1, Math.max(8, SEG / 2)), mat(color(f.color), op)));
        const punta = add(new T.Mesh(new T.ConeGeometry(0.14, 1, Math.max(8, SEG / 2)), mat(color(f.color), op)));
        const el = f.rotulo ? h.etiqueta(V(f.a), '', { color: f.color }) : null;
        vivos.flechas.push({ asta, punta, el });
      }
      for (const a of lista(d.arcos)) {
        const cuerpo = add(new T.Mesh(new T.TorusGeometry(a.r, 0.025, 6, 32, 0.01), mat(tinta)));
        const punta = add(new T.Mesh(new T.ConeGeometry(0.07, 0.2, Math.max(8, SEG / 2)), mat(tinta)));
        vivos.arcos.push({ cuerpo, punta, parte: -1, el: h.etiqueta(V(a.centro), a.rotulo, {}) });
      }
      for (const r of lista(d.rotulos)) vivos.rotulos.push(h.etiqueta(V(r.en), r.texto, r.color && VAR[r.color] ? { color: r.color } : {}));
      grupo.userData.vivos = vivos; grupo.userData.estado = d.estado;
      SPEC.mover(T, grupo, d, e, h);
      // Al llegar a otro caso, lo que se mueve late una vez: «mira esto» (Kit.ambiente3d; sin movimiento reducido).
      const prota = vivos.cosas.filter(Boolean).map(x => x.obj).filter(o => o && o.userData && o.userData.dice).pop();
      if (prota && Kit.ambiente3d) setTimeout(() => Kit.ambiente3d.pulso(prota), 520);
      grupo.userData.prota = prota;
      return { tocables, aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.dice) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = p => new T.Vector3(...aTres(d, p)), arriba = new T.Vector3(0, 1, 0);
      lista(d.cosas).forEach((c, i) => { if (q.cosas[i]) q.cosas[i].poner(c); });
      lista(d.flechas).forEach((f, i) => {
        const r = q.flechas[i]; if (!r) return;
        const L = largo(f), ve = L > 0.02;
        r.asta.visible = r.punta.visible = ve;
        if (r.el) r.el.style.visibility = ve ? '' : 'hidden';
        if (!ve) return;
        const de = new T.Vector3(f.de[0], f.de[1], f.de[2] || 0), u = new T.Vector3(f.a[0] - f.de[0], f.a[1] - f.de[1], (f.a[2] || 0) - (f.de[2] || 0)).normalize();
        const pu = Math.min(0.32, L * 0.45), fin = de.clone().addScaledVector(u, L - pu);
        r.asta.position.copy(de).add(fin).multiplyScalar(0.5); r.asta.quaternion.setFromUnitVectors(arriba, u); r.asta.scale.set(1, Math.max(1e-3, L - pu), 1);
        r.punta.position.copy(fin).addScaledVector(u, pu / 2); r.punta.quaternion.setFromUnitVectors(arriba, u); r.punta.scale.set(1, pu, 1);
        if (r.el) {
          // Hacia arriba u horizontal: pasando la punta. Hacia abajo: al costado de la flecha (abajo suele estar el piso).
          // f.lugar lo elige la escena cuando hay rótulos cerca: 'arriba' o 'abajo' de la mitad, 'izq' a su izquierda.
          const mx = (f.de[0] + f.a[0]) / 2, my = (f.de[1] + f.a[1]) / 2, z = f.a[2] || 0;
          const fuera = f.lugar === 'arriba' ? [mx, my + 0.32, z] : f.lugar === 'abajo' ? [mx, my - 0.3, z] : f.lugar === 'izq' ? [mx - 0.62, my, z]
            : u.y < -0.7 ? [f.a[0] + 0.62, my, z] : [f.a[0] + u.x * 0.32, f.a[1] + u.y * 0.3, z];
          h.moverEtiqueta(r.el, V(fuera));
          if (r.el._t !== f.rotulo) { r.el._t = f.rotulo; r.el.innerHTML = conSub(f.rotulo); }
        }
      });
      lista(d.arcos).forEach((a, i) => {
        const r = q.arcos[i]; if (!r) return;
        const parte = Math.max(0, Math.min(0.85, a.parte)), ve = parte > 0.01;
        r.cuerpo.visible = r.punta.visible = ve;
        if (Math.abs(parte - r.parte) > 0.004 && ve) {
          r.cuerpo.geometry.dispose(); r.cuerpo.geometry = new T.TorusGeometry(a.r, 0.025, 6, Math.max(6, Math.round(32 * parte * 1.2)), 2 * Math.PI * parte);
          r.parte = parte;
        }
        const ang = 2 * Math.PI * parte, z = a.centro[2] || 0;
        r.cuerpo.position.set(a.centro[0], a.centro[1], z);
        r.cuerpo.rotation.set(0, 0, a.sentido > 0 ? Math.PI / 2 : Math.PI / 2 - ang);
        const fin = Math.PI / 2 + a.sentido * ang, pf = [a.centro[0] + a.r * Math.cos(fin), a.centro[1] + a.r * Math.sin(fin), z];
        r.punta.position.set(...pf);
        r.punta.quaternion.setFromUnitVectors(arriba, new T.Vector3(-Math.sin(fin) * a.sentido, Math.cos(fin) * a.sentido, 0));
        // El rótulo va sobre la balanza de arcos (uno solo, con los dos números; el otro arco lo trae vacío).
        h.moverEtiqueta(r.el, V([a.lugar === 'der' ? a.centro[0] + a.r + 1.1 : a.centro[0], a.lugar === 'abajo' ? a.centro[1] - 0.5 : a.lugar === 'der' ? a.centro[1] + 0.3 : a.centro[1] + a.r + 0.36, z]), a.rotulo);
        r.el.style.visibility = a.rotulo ? '' : 'hidden';
      });
      lista(d.rotulos).forEach((r, i) => { const el = q.rotulos[i]; if (!el) return; h.moverEtiqueta(el, V(r.en), r.texto); el.style.visibility = r.texto ? '' : 'hidden'; });
      // Cuando cambia el estado (queda en equilibrio, resbala, se voltea), lo que se mueve late una vez.
      if (d.estado !== grupo.userData.estado) { grupo.userData.estado = d.estado; if (grupo.userData.prota && Kit.ambiente3d && d.estado) Kit.ambiente3d.pulso(grupo.userData.prota); }
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-equilibrio-3d', dibujar, alt, montar, plano, girar, forma, mallas, arcoPts, SPEC };
});
