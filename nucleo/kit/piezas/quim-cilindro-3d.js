/*
 * Pieza «quim-cilindro-3d» (Mesa 2.0, 17 dic 2026, docs/3d.md): un cilindro de vidrio con émbolo, sobre una placa que
 * calienta, con moléculas de N₂ (y de helio en «Entra helio») que rebotan adentro; al lado, un manómetro de aguja y un
 * termómetro. Según el caso, el émbolo lo baja una prensa de tornillo (Boyle y ley general), lo sostienen pesas que
 * suben con el gas (Charles), o lo traban dos pasadores (Gay-Lussac y Dalton, con un balón de helio que entra por abajo).
 * Se gira con el dedo; tocar el manómetro, el émbolo, la placa o una molécula dice qué es y cuánto marca.
 *
 * Afirmación de la figura: la presión que marca la aguja, la altura del gas (volumen), la columna del termómetro y el
 * brillo de la placa (temperatura) y cuántas moléculas hay (una cada 0,01 mol) son los números de la lectura; las
 * moléculas van más rápido cuanto más caliente está el gas y el helio más rápido que el N₂. Todo lo calcula
 * nucleo/gases3d.js con el motor de Gases (regla 1); la pieza solo dibuja. Las moléculas se aclaran un instante al
 * rebotar en una pared: esos choques son la presión. Girar no cambia nada. Las bolitas no están a escala (el alt lo dice).
 *
 * datos = Gases3D.escena(valores): { caso, n0, V, T, P, gases, alto, radio, radioAtomo, particulas, manometro, calor,
 *   termometro, alt }.
 * Colores (un color por variable, docs/diseno.md): P naranja (c-o) en la aguja y su rótulo; V turquesa (c-i) en la regla
 * que marca la altura del gas; T carmín (c-h) en la columna del termómetro, el brillo de la placa y su rótulo; n violeta
 * (c-f) solo en su rótulo. Las moléculas, con la paleta de elementos (N azul, He magenta; nucleo/elementos.js); en
 * «Entra helio» no hay nada carmín (T no cambia, y el helio está cerca del carmín). El vidrio, el metal, la prensa y el
 * banco, en tonos de la cáscara. Objetos armados con código, de prueba: Gerson decide después si los reemplaza (M4).
 *
 * Vida y atmósfera (con los skills de color, motion, diseño de animación y aprendizaje multimedia): la atmósfera común
 * (luz de estudio, brillo, entrada, inercia, latido al tocar) sobre un banco de azulejos con la sombra pintada; vidrio con
 * reflejo; la placa brilla en carmín según T; la rueda de la prensa gira con lo que baja el émbolo (acción secundaria con
 * sentido: es la que aprieta); el destello de cada choque. Lo que mide (aguja, altura, columna) se mueve exacto, sin
 * rebote ni curva: es física. En ahorro o con movimiento reducido: sin destello de choques ni reflejo.
 *
 * Presupuesto (docs/3d.md): unas 35 mallas; moléculas en dos InstancedMesh (hasta 80 átomos de N y 40 de He, de 80
 * triángulos: 8 × 6 caras; 6 × 5 en ahorro), menos de 12 000 triángulos en total. forma(datos) depende del caso, de
 * cuántas moléculas caben y del tema; mover reescribe matrices, colores, la aguja, el émbolo y los rótulos.
 *
 * Respaldo (dibujar): el mismo cilindro proyectado desde la vista de partida, con un círculo por molécula, la aguja, la
 * columna del termómetro y la regla del volumen. Se usa mientras carga three.js, sin WebGL 2, en Node y en las miniaturas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const El = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, El);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, El) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VISTA = { giro: 22, inclinacion: 14 };
  const BAJA = -1.7;                                    // el piso del cilindro, para que la figura quede centrada
  const VIDRIO = 3.45;                                  // alto del vidrio (u): el gas más alto (3,0 u) cabe con el émbolo
  const EMB = 0.16;                                     // grosor del émbolo
  const MANO = { x: 1.75, y: 1.55, r: 0.62 };           // manómetro: centro y radio de la esfera
  const TERMO = { x: -1.5, y0: 0.1, alto: 3.0 };        // termómetro: pie y largo del tubo
  const REGLA = { x: -0.86, z: -0.42 };                 // regla del volumen, por fuera del vidrio, en el borde izquierdo (vista de partida)
  const PRENSA = 4.15;                                  // altura del travesaño de la prensa
  const CHOQUE = 0.5, EMISIVO = 0.15;                   // cuánto se aclara una molécula al rebotar; brillo propio
  const reducido = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  const DIATOMICA = { N2: 0.08, He: 0 };               // medio largo del enlace de cada molécula dibujada
  const ELEMENTO = { N2: 'N', He: 'He' };
  const MUNDO = {
    claro: { azulejo: '#ece2d9', junta: '#dccfc3', sombra: '52,36,58', arista: '#5b4d68', vidrio: '#e9eef3', vidrioA: 0.12, reflejoA: 0.8,
      metal: '#b9b3bd', oscuroMetal: '#6f6678', placa: '#4a4152', esfera: '#fbf6f1', tinta: '#3b2a4a', vidrioT: '#f4f1f4' },
    oscuro: { azulejo: '#3a3048', junta: '#2a2235', sombra: '8,4,14', arista: '#d8cfe4', vidrio: '#c9c2d6', vidrioA: 0.08, reflejoA: 0.38,
      metal: '#8d8698', oscuroMetal: '#5a5266', placa: '#2a2333', esfera: '#efe8f2', tinta: '#2d2340', vidrioT: '#d6d0de' },
  };
  const prensa = c => c === 'boyle' || c === 'general';
  const trabado = c => c === 'gay' || c === 'dalton';

  // Gira un vector como el grupo de three.js con rotation.set(inc, giro, 0, 'XYZ').
  function girar(p, giro, inc) {
    let [x, y, z] = p; const b = rad(giro || 0), a = rad(inc || 0);
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    return [x, y, z];
  }
  const alt = d => (d && d.alt) || 'Cilindro de vidrio con émbolo y moléculas de gas.';
  const nGas = (d, gas) => d.particulas.filter(p => p.gas === gas).length;

  // ---------- Respaldo plano ----------
  function plano(d) {
    const W = 320, H = 320, E = 54, v = VISTA;
    const p2 = p => { const q = girar([p[0], p[1] + BAJA, p[2]], v.giro, v.inclinacion); return [W / 2 + q[0] * E, H / 2 - q[1] * E + 6, q[2]]; };
    const aro = (y, r) => { const xs = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * 2 * Math.PI; xs.push(p2([r * Math.cos(a), y, r * Math.sin(a)])); } return xs; };
    const r = d.radio + 0.06;
    const vidrio = { base: aro(0, r), tope: aro(VIDRIO, r), izq: [p2([-r, 0, 0]), p2([-r, VIDRIO, 0])], der: [p2([r, 0, 0]), p2([r, VIDRIO, 0])] };
    const embolo = aro(d.alto + EMB / 2, d.radio);
    const moleculas = d.particulas.map(m => ({ gas: m.gas, c: p2(m.pos), r: d.radioAtomo * E * (m.gas === 'N2' ? 1.5 : 1.2) * m.escala })).sort((a, b) => a.c[2] - b.c[2]);
    const centro = p2([MANO.x, MANO.y, 0]), ang = rad(d.manometro.angulo);
    const aguja = [centro, [centro[0] + Math.sin(ang) * MANO.r * E * 0.8, centro[1] - Math.cos(ang) * MANO.r * E * 0.8]];
    const termo = d.caso === 'dalton' ? null : { tubo: [p2([TERMO.x, TERMO.y0, 0]), p2([TERMO.x, TERMO.y0 + TERMO.alto, 0])], columna: [p2([TERMO.x, TERMO.y0, 0]), p2([TERMO.x, TERMO.y0 + TERMO.alto * d.termometro, 0])] };
    const regla = [p2([REGLA.x, 0, REGLA.z]), p2([REGLA.x, d.alto, REGLA.z])];
    const a0 = rad(d.inicio.angulo), antes = { aro: aro(d.inicio.alto + EMB / 2, r + 0.04), aguja: [centro, [centro[0] + Math.sin(a0) * MANO.r * E * 0.8, centro[1] - Math.cos(a0) * MANO.r * E * 0.8]] };
    const rastros = (d.rastros || []).map(x => ({ gas: x.gas, puntos: x.puntos.map(p2) }));
    return { W, H, vidrio, embolo, moleculas, mano: { centro, r: MANO.r * E, aguja }, termo, regla, antes, rastros };
  }
  function dibujar(d) {
    const pl = plano(d), k = x => Math.round(x * 10) / 10, pts = xs => xs.map(c => `${k(c[0])},${k(c[1])}`).join(' ');
    const ln = ([a, b], extra) => `<line x1="${k(a[0])}" y1="${k(a[1])}" x2="${k(b[0])}" y2="${k(b[1])}" ${extra}/>`;
    const color = e => { try { return El.color(e, 'claro'); } catch (err) { return '#6b5f78'; } };
    const vid = `<g class="kit-vidrio" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"><polyline points="${pts(pl.vidrio.base)}"/><polyline points="${pts(pl.vidrio.tope)}"/>${ln(pl.vidrio.izq, '')}${ln(pl.vidrio.der, '')}</g>`;
    const emb = `<polygon class="kit-embolo" points="${pts(pl.embolo)}" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-opacity="0.6"/>`;
    const mol = pl.moleculas.map(m => `<circle cx="${k(m.c[0])}" cy="${k(m.c[1])}" r="${k(m.r)}" fill="var(--el-${ELEMENTO[m.gas]}, ${color(ELEMENTO[m.gas])})" class="kit-molecula kit-el-${ELEMENTO[m.gas]}"/>`).join('');
    const c = pl.mano.centro;
    const mano = `<g class="kit-manometro"><circle cx="${k(c[0])}" cy="${k(c[1])}" r="${k(pl.mano.r)}" fill="var(--card, #fffaf6)" stroke="currentColor" stroke-opacity="0.6" stroke-width="2"/>`
      + `${ln(pl.antes.aguja, 'stroke="var(--c-o)" stroke-opacity="0.35" stroke-width="2.5" stroke-linecap="round" class="kit-aguja-antes"')}`
      + `${ln(pl.mano.aguja, 'stroke="var(--c-o)" stroke-width="3" stroke-linecap="round" class="kit-aguja"')}</g>`;
    const termo = pl.termo ? `<g class="kit-termometro">${ln(pl.termo.tubo, 'stroke="currentColor" stroke-opacity="0.3" stroke-width="7" stroke-linecap="round"')}${ln(pl.termo.columna, 'stroke="var(--c-h)" stroke-width="4" stroke-linecap="round" class="kit-columna"')}</g>` : '';
    const regla = ln(pl.regla, 'stroke="var(--c-i)" stroke-width="3" class="kit-regla"')
      + `<polyline class="kit-antes" points="${pts(pl.antes.aro)}" fill="none" stroke="var(--c-i)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    const huella = pl.rastros.map(x => `<polyline class="kit-huella" points="${pts(x.puntos)}" fill="none" stroke="var(--el-${ELEMENTO[x.gas]}, ${color(ELEMENTO[x.gas])})" stroke-width="1.5" stroke-opacity="0.8"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g class="kit-objeto" data-objeto="cilindro" data-prueba="si">${vid}${termo}${regla}<g class="kit-moleculas">${mol}</g>${huella}${emb}${mano}</g></svg>`;
  }

  // ---------- Texturas (lienzo, sin archivos) ----------
  function texturaBanco(T, M) {
    const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), paso = n / 12;
    g.fillStyle = M.azulejo; g.fillRect(0, 0, n, n);
    g.strokeStyle = M.junta; g.lineWidth = 2;
    for (let k = -6; k <= 6; k++) { const z = n / 2 + k * paso; g.beginPath(); g.moveTo(z, 0); g.lineTo(z, n); g.moveTo(0, z); g.lineTo(n, z); g.stroke(); }
    const s = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n * 0.24);
    s.addColorStop(0, `rgba(${M.sombra},0.34)`); s.addColorStop(0.6, `rgba(${M.sombra},0.14)`); s.addColorStop(1, `rgba(${M.sombra},0)`);
    g.fillStyle = s; g.fillRect(0, 0, n, n);
    g.globalCompositeOperation = 'destination-in';
    const a = g.createRadialGradient(n / 2, n / 2, n * 0.16, n / 2, n / 2, n / 2);
    a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(0.6, 'rgba(0,0,0,0.7)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = a; g.fillRect(0, 0, n, n);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  }
  // Reflejo del vidrio: dos franjas a la izquierda y un filo a la derecha (fuera del centro, donde están las moléculas).
  function texturaReflejo(T) {
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d');
    const franja = (x0, x1, a) => {
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, n);
    };
    // La textura da la vuelta al cilindro: u = 0,5 mira a la cámara en la vista de partida (los reflejos, a sus costados).
    franja(n * 0.32, n * 0.38, 0.75); franja(n * 0.395, n * 0.41, 0.55); franja(n * 0.63, n * 0.66, 0.4);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  // Esfera del manómetro: marcas cada décimo del fondo de escala, las mayores cada mitad; sin números (el valor va en el rótulo).
  function texturaEsfera(T, M) {
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), c = n / 2;
    g.fillStyle = M.esfera; g.beginPath(); g.arc(c, c, c, 0, 2 * Math.PI); g.fill();
    g.strokeStyle = M.tinta; g.lineCap = 'round';
    for (let i = 0; i <= 20; i++) {
      const a = rad(-135 + 270 * i / 20) - Math.PI / 2, mayor = i % 10 === 0, medio = i % 5 === 0;
      const r1 = c * 0.9, r0 = c * (mayor ? 0.68 : medio ? 0.74 : 0.8);
      g.lineWidth = mayor ? 7 : medio ? 5 : 3;
      g.beginPath(); g.moveTo(c + r0 * Math.cos(a), c + r0 * Math.sin(a)); g.lineTo(c + r1 * Math.cos(a), c + r1 * Math.sin(a)); g.stroke();
    }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  // ---------- En vivo ----------
  function colocar(T, u, d, h) {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), off = new T.Vector3();
    const c = new T.Color(), destello = !h.ahorro && !reducido(), cuenta = { N2: 0, He: 0 };
    for (const m of d.particulas) {
      const im = u.atomos[m.gas]; if (!im) continue;
      const largo = DIATOMICA[m.gas], partes = largo ? [-1, 1] : [0];
      // El eje de la molécula gira en el tiempo (m.giro, del motor); cada átomo es una instancia.
      off.set(Math.cos(m.giro) * largo, Math.sin(m.giro * 0.7) * largo, Math.sin(m.giro) * largo);
      c.copy(u.colores[m.gas]); if (destello && m.choque > 0) c.lerp(u.blanco, CHOQUE * m.choque);
      for (const sg of partes) {
        if (cuenta[m.gas] >= im.instanceMatrix.count) break;
        e.set(0, 0, 0); q.setFromEuler(e); s.setScalar(m.escala);
        p.set(m.pos[0] + sg * off.x * m.escala, m.pos[1] + sg * off.y * m.escala, m.pos[2] + sg * off.z * m.escala);
        m4.compose(p, q, s); im.setMatrixAt(cuenta[m.gas], m4); im.setColorAt(cuenta[m.gas], c); cuenta[m.gas]++;
      }
    }
    for (const [g, im] of Object.entries(u.atomos)) { im.count = cuenta[g]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); }
    // Émbolo, prensa, pesas, pasadores: siguen la altura del gas.
    const yE = d.alto + EMB / 2;
    u.embolo.position.y = yE;
    if (u.vastago) { const y0 = d.alto + EMB, y1 = PRENSA + 0.35; u.vastago.position.y = (y0 + y1) / 2; u.vastago.scale.y = (y1 - y0); }
    if (u.rueda) u.rueda.rotation.y = -(VIDRIO - d.alto) * 2.4;      // cada vuelta del tornillo baja el émbolo
    if (u.pesas) u.pesas.position.y = d.alto + EMB;
    // Regla del volumen y termómetro (alturas exactas), placa que brilla en carmín con T, aguja del manómetro.
    u.regla.scale.y = Math.max(0.001, d.alto); u.regla.position.y = d.alto / 2;
    if (u.columna) { const hc = Math.max(0.001, TERMO.alto * d.termometro); u.columna.scale.y = hc; u.columna.position.y = TERMO.y0 + hc / 2; }
    if (u.placa) u.placa.material.emissive.copy(u.carmin).multiplyScalar(0.12 + 0.7 * d.calor);
    if (u.brasa) { u.brasa.material.opacity = 0.15 + 0.55 * d.calor; }
    u.aguja.rotation.z = -rad(d.manometro.angulo);
    // Antes y después: el aro punteado del émbolo, la aguja tenue y la marca del termómetro quedan donde empezaron.
    u.fantasma.aguja.rotation.z = -rad(d.inicio.angulo);
    u.fantasma.aro.position.y = d.inicio.alto + EMB / 2;
    if (u.fantasma.termo) u.fantasma.termo.position.y = TERMO.y0 + TERMO.alto * d.inicio.termometro;
    // Huellas: dónde estuvo la primera molécula de cada gas en el último instante (más larga, más rápida).
    for (const r of u.rastros) {
      const x = d.rastros.find(y => y.gas === r.gas), pos = r.linea.geometry.attributes.position, n = x ? x.puntos.length : 0;
      for (let i = 0; i < n; i++) pos.setXYZ(i, x.puntos[i][0], x.puntos[i][1], x.puntos[i][2]);
      r.linea.geometry.setDrawRange(0, n); pos.needsUpdate = true; r.linea.geometry.computeBoundingSphere();
    }
    // Rótulos: el número de la lectura, del color de su variable.
    const V3 = (x, y, z) => new T.Vector3(x, y + BAJA, z);          // los rótulos van en coordenadas del grupo (el pivote está bajado)
    h.moverEtiqueta(u.etq.P, V3(MANO.x, MANO.y + MANO.r + 0.36, 0), `${d.caso === 'dalton' ? 'P total' : 'P'} = ${f(d.P)} atm`);
    h.moverEtiqueta(u.etq.V, V3(REGLA.x - 0.5, Math.max(0.3, d.alto * 0.5), REGLA.z + 0.3), `V = ${f(d.V, 1)} L`);
    if (u.etq.T) h.moverEtiqueta(u.etq.T, V3(TERMO.x, TERMO.y0 + TERMO.alto + 0.4, 0), `T = ${f(d.T, 0)} K`);
    h.moverEtiqueta(u.etq.n, V3(0, -0.6, 1.25), d.caso === 'dalton' ? `n = ${f(d.n0)} + ${f(d.gases[1].n)} mol` : `n = ${f(d.n0)} mol`);
    if (u.etq.N2) {
      // Revisión del 22 dic: más arriba, para que «P total = …» (ancho, a la misma altura del manómetro) no los pise a 360 px.
      h.moverEtiqueta(u.etq.N2, V3(-1.25, 3.75, 0), `N₂: ${f(d.gases[0].P)} atm`);
      h.moverEtiqueta(u.etq.He, V3(-1.25, 3.18, 0), `He: ${f(d.gases[1].P)} atm`);
    }
    u.datos = d;
  }

  const forma = d => JSON.stringify([d.caso, Math.round(d.n0 * 100)]);
  const NOTAS = {
    manometro: d => `Manómetro: marca ${f(d.P)} atm (escala de 0 a ${d.manometro.fondo} atm).`,
    embolo: d => ({ boyle: 'Émbolo: la prensa lo baja y lo sube; el gas no se calienta.', charles: 'Émbolo libre con pesas: la presión de afuera no cambia; sube si el gas se expande.',
      gay: 'Émbolo trabado con pasadores: el volumen no cambia.', general: 'Émbolo: la prensa lo baja mientras la placa calienta.', dalton: 'Émbolo trabado: el volumen no cambia.' }[d.caso]),
    placa: d => d.caso === 'dalton' ? 'Placa apagada: la temperatura no cambia.' : `Placa caliente: el gas está a ${f(d.T, 0)} K.`,
    termometro: d => `Termómetro: ${f(d.T, 0)} K.`,
    N2: d => `Moléculas de N₂: ${nGas(d, 'N2')} (cada una, 0,01 mol). Rebotan en las paredes: esos choques empujan.`,
    He: d => `Átomos de helio: ${nGas(d, 'He')}. Más livianos, van más rápido que el N₂ a la misma temperatura.`,
    helio: () => 'Balón de helio: por la válvula entra helio al cilindro.',
  };
  const SPEC = {
    plano: d => dibujar(d),
    vista: () => VISTA,
    clave: () => 'cilindro',
    forma,
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.cilindro);
      if (!piv) return false;
      colocar(T, piv.userData, d, h);
      return true;
    },
    distancia: 10.6, distMin: 5, distMax: 16,
    ambiente: { suelo: false },
    tocar(o) {
      const u = o && o.userData && o.userData.dueno, que = o && o.userData && o.userData.que;
      return u && NOTAS[que] ? NOTAS[que](u.datos) : '';
    },
    construir(T, grupo, d, e, h) {
      const osc = h.oscuro(), M = MUNDO[osc ? 'oscuro' : 'claro'];
      const piv = new T.Group(); piv.position.y = BAJA; grupo.add(piv);
      const u = piv.userData = { cilindro: true, atomos: {}, colores: {}, etq: {}, datos: d };
      u.blanco = new T.Color('#ffffff'); u.carmin = new T.Color(h.varCss('--c-h', '#c02a5c'));
      const tocables = [], toca = (obj, que) => { obj.userData = Object.assign(obj.userData || {}, { dueno: u, que }); tocables.push(obj); return obj; };
      const brilla = h.ahorro ? {} : { shininess: 80 };
      // Banco de azulejos que se pierde hacia el fondo, con la sombra pintada bajo el cilindro.
      const banco = new T.Mesh(new T.PlaneGeometry(12, 12), new T.MeshBasicMaterial({ map: texturaBanco(T, M), transparent: true, depthWrite: false }));
      banco.rotation.x = -Math.PI / 2; banco.position.y = -0.3; banco.renderOrder = -2; banco.raycast = () => {};
      piv.add(banco);
      // Placa calefactora: metal oscuro que brilla en carmín según T (en «Entra helio», apagada).
      const placa = new T.Mesh(new T.CylinderGeometry(1.15, 1.22, 0.26, h.SEG), h.material(M.placa, Object.assign({ emissive: new T.Color(0) }, brilla)));
      placa.position.y = -0.15; piv.add(toca(placa, 'placa'));
      if (d.caso !== 'dalton') {
        u.placa = placa;
        const brasa = new T.Mesh(new T.TorusGeometry(0.98, 0.04, 6, h.SEG), new T.MeshBasicMaterial({ color: u.carmin, transparent: true, opacity: 0.3 }));
        brasa.rotation.x = Math.PI / 2; brasa.position.y = -0.005; brasa.raycast = () => {}; piv.add(brasa); u.brasa = brasa;
      }
      // Vidrio: tubo abierto, apenas visible por dentro, con reflejo por fuera; aros de metal arriba y abajo.
      const rv = d.radio + 0.06;
      const tubo = new T.CylinderGeometry(rv, rv, VIDRIO, h.SEG, 1, true); tubo.translate(0, VIDRIO / 2, 0);
      piv.add(new T.Mesh(tubo, h.material(M.vidrio, { transparent: true, opacity: M.vidrioA, depthWrite: false, side: T.BackSide })));
      if (!h.ahorro) {
        const refl = new T.Mesh(tubo, new T.MeshBasicMaterial({ map: texturaReflejo(T), transparent: true, opacity: M.reflejoA, depthWrite: false }));
        refl.renderOrder = 2; refl.raycast = () => {}; piv.add(refl);
      }
      for (const y of [0.02, VIDRIO]) {
        const aro = new T.Mesh(new T.TorusGeometry(rv, 0.045, 6, h.SEG), h.material(M.metal, brilla));
        aro.rotation.x = Math.PI / 2; aro.position.y = y; piv.add(aro);
      }
      // Émbolo con su junta.
      const emb = new T.Group();
      emb.add(new T.Mesh(new T.CylinderGeometry(d.radio - 0.01, d.radio - 0.01, EMB, h.SEG), h.material(M.metal, brilla)));
      const junta = new T.Mesh(new T.TorusGeometry(d.radio - 0.02, 0.03, 6, h.SEG), h.material(M.oscuroMetal)); junta.rotation.x = Math.PI / 2; emb.add(junta);
      emb.children.forEach(m => toca(m, 'embolo'));
      piv.add(emb); u.embolo = emb;
      // Según el caso: prensa de tornillo, pesas o pasadores (y el balón de helio).
      if (prensa(d.caso)) {
        for (const x of [-1.22, 1.22]) piv.add(h.barra(new T.Vector3(x, -0.02, 0), new T.Vector3(x, PRENSA + 0.1, 0), 0.06, M.oscuroMetal));
        const trav = new T.Mesh(new T.BoxGeometry(2.65, 0.2, 0.26), h.material(M.oscuroMetal, brilla)); trav.position.y = PRENSA; piv.add(trav);
        const vast = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1, 10), h.material(M.metal, brilla)); piv.add(toca(vast, 'embolo')); u.vastago = vast;
        const rueda = new T.Group(); rueda.position.y = PRENSA + 0.38;
        const aroR = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 6, h.SEG), h.material(M.oscuroMetal, brilla)); aroR.rotation.x = Math.PI / 2; rueda.add(aroR);
        for (const a of [0, Math.PI / 2]) { const rayo = new T.Mesh(new T.BoxGeometry(0.84, 0.05, 0.05), h.material(M.oscuroMetal)); rayo.rotation.y = a; rueda.add(rayo); }
        piv.add(rueda); u.rueda = rueda;
      } else if (d.caso === 'charles') {
        const pesas = new T.Group();
        [[0.72, 0.22, 0.11], [0.55, 0.2, 0.33]].forEach(([r, alto, y]) => { const pe = new T.Mesh(new T.CylinderGeometry(r, r, alto, h.SEG), h.material(M.oscuroMetal, brilla)); pe.position.y = y; pesas.add(toca(pe, 'embolo')); });
        piv.add(pesas); u.pesas = pesas;
      } else {
        // Pasadores que cruzan el vidrio justo encima del émbolo: el volumen queda fijo.
        for (const x of [-1, 1]) { const pas = new T.Mesh(new T.BoxGeometry(0.5, 0.09, 0.14), h.material(M.oscuroMetal, brilla)); pas.position.set(x * (rv + 0.05), d.alto + EMB + 0.06, 0); piv.add(toca(pas, 'embolo')); }
      }
      if (d.caso === 'dalton') {
        const balon = new T.Group(); balon.position.set(-1.4, 0, -1.0);
        const cuerpo = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 2.0, h.SEG), h.material(M.metal, brilla)); cuerpo.position.y = 1.0; balon.add(toca(cuerpo, 'helio'));
        const tapa = new T.Mesh(new T.SphereGeometry(0.32, h.SEG, 8, 0, 2 * Math.PI, 0, Math.PI / 2), h.material(M.metal, brilla)); tapa.position.y = 2.0; balon.add(tapa);
        // Banda del color del helio (paleta de elementos): dice qué gas trae.
        const banda = new T.Mesh(new T.CylinderGeometry(0.335, 0.335, 0.3, h.SEG), h.material(El.color('He', osc ? 'oscuro' : 'claro'))); banda.position.y = 1.55; balon.add(toca(banda, 'helio'));
        piv.add(balon);
        piv.add(h.barra(new T.Vector3(-1.4, 2.25, -1.0), new T.Vector3(-1.4, 2.4, -1.0), 0.05, M.oscuroMetal));
        piv.add(h.barra(new T.Vector3(-1.4, 0.18, -0.75), new T.Vector3(-0.62, 0.18, -0.6), 0.045, M.oscuroMetal));
      }
      // Termómetro (fuera de «Entra helio»): tubo de vidrio con columna carmín.
      if (d.caso !== 'dalton') {
        const tub = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, TERMO.alto + 0.1, 12), h.material(M.vidrioT, { transparent: true, opacity: 0.55, depthWrite: false }));
        tub.position.set(TERMO.x, TERMO.y0 + TERMO.alto / 2, 0); piv.add(toca(tub, 'termometro'));
        const bulbo = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), h.material(u.carmin)); bulbo.position.set(TERMO.x, TERMO.y0, 0); piv.add(toca(bulbo, 'termometro'));
        const col = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 10), h.material(u.carmin)); col.position.x = TERMO.x; piv.add(toca(col, 'termometro')); u.columna = col;
        const pie = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 0.1, h.SEG), h.material(M.oscuroMetal)); pie.position.set(TERMO.x, -0.12, 0); piv.add(pie);
      }
      // Regla del volumen: una barra turquesa del piso a la altura del gas.
      const regla = new T.Mesh(new T.BoxGeometry(0.07, 1, 0.07), h.material(h.varCss('--c-i', '#07746e'))); regla.position.set(REGLA.x, 0, REGLA.z); regla.raycast = () => {};
      piv.add(regla); u.regla = regla;
      // Manómetro: caja de metal, esfera con marcas, aguja naranja (P) y caño al pie del cilindro.
      const mano = new T.Group(); mano.position.set(MANO.x, MANO.y, 0);
      const caja = new T.Mesh(new T.CylinderGeometry(MANO.r + 0.06, MANO.r + 0.06, 0.16, h.SEG), h.material(M.metal, brilla)); caja.rotation.x = Math.PI / 2; mano.add(toca(caja, 'manometro'));
      const esfera = new T.Mesh(new T.CircleGeometry(MANO.r, h.SEG), new T.MeshBasicMaterial({ map: texturaEsfera(T, M) })); esfera.position.z = 0.085; mano.add(toca(esfera, 'manometro'));
      const aguja = new T.Group(); aguja.position.z = 0.1;
      const asta = new T.Mesh(new T.BoxGeometry(0.06, MANO.r * 0.82, 0.03), h.material(h.varCss('--c-o', '#a95300'))); asta.position.y = MANO.r * 0.36; aguja.add(asta);
      const eje = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.05, 12), h.material(M.oscuroMetal)); eje.rotation.x = Math.PI / 2; aguja.add(eje);
      mano.add(aguja); u.aguja = aguja;
      // La aguja del inicio, tenue: el antes junto al ahora.
      const fAg = new T.Group(); fAg.position.z = 0.095;
      const fAsta = new T.Mesh(new T.BoxGeometry(0.05, MANO.r * 0.82, 0.02), new T.MeshBasicMaterial({ color: new T.Color(h.varCss('--c-o', '#a95300')), transparent: true, opacity: 0.32, depthWrite: false }));
      fAsta.position.y = MANO.r * 0.36; fAg.add(fAsta); fAg.raycast = () => {}; fAsta.raycast = () => {};
      mano.add(fAg);
      // El émbolo del inicio: un aro turquesa punteado (V) por fuera del vidrio, a la altura de partida.
      const aroG = new T.BufferGeometry(), pts = [];
      for (let k = 0; k < 48; k++) { const a0 = k / 48 * 2 * Math.PI, a1 = (k + 0.55) / 48 * 2 * Math.PI; pts.push(Math.cos(a0) * (rv + 0.04), 0, Math.sin(a0) * (rv + 0.04), Math.cos(a1) * (rv + 0.04), 0, Math.sin(a1) * (rv + 0.04)); }
      aroG.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      const aroF = new T.LineSegments(aroG, new T.LineBasicMaterial({ color: new T.Color(h.varCss('--c-i', '#07746e')), transparent: true, opacity: 0.85 }));
      aroF.raycast = () => {}; piv.add(aroF);
      u.fantasma = { aguja: fAg, aro: aroF };
      if (u.columna) {
        const marca = new T.Mesh(new T.TorusGeometry(0.15, 0.022, 6, 16), new T.MeshBasicMaterial({ color: u.carmin, transparent: true, opacity: 0.6 }));
        marca.rotation.x = Math.PI / 2; marca.position.x = TERMO.x; marca.raycast = () => {}; piv.add(marca); u.fantasma.termo = marca;
      }
      piv.add(mano);
      piv.add(h.barra(new T.Vector3(MANO.x, MANO.y - MANO.r - 0.05, -0.02), new T.Vector3(MANO.x, 0.2, -0.02), 0.05, M.oscuroMetal));
      piv.add(h.barra(new T.Vector3(MANO.x, 0.2, -0.02), new T.Vector3(rv, 0.2, -0.02), 0.05, M.oscuroMetal));
      // Moléculas: una InstancedMesh por gas, del color de su elemento, con un brillo propio leve.
      const seg = h.ahorro ? 6 : 8, cupo = { N2: 2 * Math.round(d.n0 * 100), He: d.caso === 'dalton' ? Math.round(d.n0 * 100) : 0 };
      for (const g of ['N2', 'He']) {
        if (!cupo[g]) continue;
        u.colores[g] = new T.Color(El.color(ELEMENTO[g], osc ? 'oscuro' : 'claro'));
        const im = new T.InstancedMesh(new T.SphereGeometry(d.radioAtomo, seg, seg - 2), h.material('#ffffff', { emissive: u.colores[g].clone().multiplyScalar(EMISIVO) }), cupo[g]);
        im.frustumCulled = false; piv.add(toca(im, g)); u.atomos[g] = im;
      }
      // Huella de la primera molécula de cada gas: una línea de su color.
      u.rastros = [];
      for (const g of Object.keys(u.atomos)) {
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3 * 32), 3)); geo.setDrawRange(0, 0);
        const linea = new T.Line(geo, new T.LineBasicMaterial({ color: u.colores[g], transparent: true, opacity: 0.85 }));
        linea.frustumCulled = false; linea.raycast = () => {}; piv.add(linea); u.rastros.push({ gas: g, linea });
      }
      // Rótulos del color de su variable. El tinte del fondo baja al 8 % (como en quim-reactor-3d) para el contraste en oscuro.
      const rot = (c, letra) => { const el = h.etiqueta(new T.Vector3(0, 0, 0), letra, { color: c }); if (el && el.style) el.style.background = 'linear-gradient(color-mix(in srgb,currentColor 8%,transparent),color-mix(in srgb,currentColor 8%,transparent)),var(--card,#fff)'; return el; };
      u.etq.P = rot('c-o', 'P'); u.etq.V = rot('c-i', 'V'); u.etq.n = rot('c-f', 'n');
      if (d.caso !== 'dalton') u.etq.T = rot('c-h', 'T');
      else { u.etq.N2 = rot('c-o', 'N₂'); u.etq.He = rot('c-o', 'He'); }
      colocar(T, u, d, h);
      return { tocables, aria: alt(d) };
    },
  };
  // montar(el, { alTocar }) → { actualizar(datos, estado), acercar(f), inicio(), soltar(), enVivo } (nucleo/kit/vivo3d.js).
  // La nota del último objeto tocado se borra al cambiar de caso (hablaría de algo que ya no está).
  const montar = (el, op) => {
    const c = Kit.vivo3d.montar(el, SPEC, op);
    let antes = null;
    const actualizar = c.actualizar;
    c.actualizar = (d, e) => {
      const k = d && d.caso;
      if (antes !== null && k !== antes && el.querySelector) { const n = el.querySelector('.kit-3d-nota'); if (n) n.textContent = ''; }
      antes = k;
      return actualizar(d, e);
    };
    return c;
  };

  return { id: 'quim-cilindro-3d', dibujar, alt, montar, plano, girar, forma, notas: NOTAS, spec: SPEC };
});
