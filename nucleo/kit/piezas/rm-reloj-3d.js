/*
 * Pieza «rm-reloj-3d» (Mesa 1.0, 15 dic 2026; segunda vuelta, 16 dic): los relojes de pared de «Relojes y calendarios» en
 * 3D, uno o dos a la vez (el reloj y su imagen en el espejo, el celular y el reloj que se adelanta o se atrasa). Se giran
 * con el dedo; el minutero que trae manija se arrastra por la esfera (nucleo/kit/vivo3d.js) y el horario lo sigue solo.
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
 * Tercera vuelta (17 dic, «vida, atmósfera y color»): el reloj cuelga de una pared con papel tapiz y su sombra; caja de
 * madera con veta, vidrio con reflejo, esfera crema en tema claro y ciruela en oscuro (la tinta del tema se lee en las
 * dos). Las agujas hacen tic en cámara rápida y se asientan al soltar; el arco se llena al aparecer; cuando las agujas se
 * juntan late el eje y sale un anillo; al lograr un reto salen chispas. Con movimiento reducido o en modo ahorro, nada
 * de eso se mueve (todo llega a su lugar de una vez). Texturas de lienzo, sin archivos.
 *
 * Afirmación de la figura: las agujas apuntan adonde dice el motor (plantillas/relojes-calendarios/motor.js: agujas,
 * espejo, horaMarcada) y cada arco mide lo que le pasan (sectorMenor, o los grados del adelanto). La pieza no calcula
 * ninguna hora ni ningún ángulo: dibuja los grados que recibe.
 *
 * datos = {
 *   relojes: [{                 // uno o dos, de izquierda a derecha
 *     x,                        // centro del reloj en la escena, en radios de esfera antes de la escala (0 si es uno)
 *     horario, minutero,        // grados de cada aguja desde el 12, en sentido horario
 *     arco: { desde, abre, papel: 'angulo' | 'tenue', rot },   // sector desde «desde», «abre» grados en sentido
 *                               // horario; 'angulo' carmín (θ), 'tenue' gris (el adelanto); rot: su rótulo (opcional)
 *     fantasma,                 // grados de un minutero translúcido (la hora real, en el reloj que se adelanta)
 *     tinta,                    // agujas sin color (en los relojes de adelantos, el color es de otras letras)
 *     espejo,                   // la imagen en el espejo: los números al revés (el 3 a la izquierda) y un marco de espejo
 *     rotulo,                   // texto debajo del reloj (tinta)
 *     agujas,                   // rótulos «horario» y «minutero» sobre las agujas
 *     manija,                   // su minutero se arrastra (userData.arrastre = 'minutero')
 *   }],
 *   escala,                     // tamaño de cada reloj (1 si es uno solo)
 *   alt,                        // lo que muestra, con sus números (lo escribe quien llama, con el motor)
 *   vista,                      // opcional: { giro, inclinacion }
 * }
 * Manija: el juego recibe el punto del dedo en coordenadas de la escena; el centro de ese reloj está en (x · escala, 0).
 * Colores (los papeles de la unidad, rm-cronos): minutero naranja (c-o, M), horario turquesa (c-i, H), ángulo carmín
 * (c-h, θ); el adelanto y las agujas de los relojes de adelantos, en tinta.
 *
 * Respaldo (dibujar): los relojes de frente, en SVG, con los mismos grados. Se usa mientras carga three.js, sin WebGL 2,
 * en Node (pruebas) y en las miniaturas de la colección.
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
  const vistaDe = d => d.vista || { giro: -16, inclinacion: 8 };
  const relojes = d => d.relojes || [];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const alt = d => d.alt || 'Reloj de pared.';
  const COLOR = { angulo: 'var(--c-h, #c02a5c)', tenue: 'var(--tenue, #8a8296)' };

  // ---------- Respaldo plano: los relojes de frente ----------
  const n2 = x => Math.round(x * 100) / 100;
  function relojSVG(r, cx, cy, R) {
    const p = (g, k) => [n2(cx + k * Math.sin(rad(g))), n2(cy - k * Math.cos(rad(g)))];
    const marcas = Array.from({ length: 60 }, (_, k) => {
      const hora = k % 5 === 0, [x1, y1] = p(6 * k, R * (hora ? 0.87 : 0.94)), [x2, y2] = p(6 * k, R - 1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${hora ? 3 : 1}" stroke-linecap="round"/>`;
    }).join('');
    const tam = Math.round(R * 0.14);
    const numeros = Array.from({ length: 12 }, (_, k) => { const [x, y] = p((r.espejo ? -1 : 1) * 30 * (k + 1), R * 0.74);
      return `<text x="${x}" y="${n2(y + tam / 3)}" text-anchor="middle" font-size="${tam}" font-weight="600" fill="currentColor">${k + 1}</text>`; }).join('');
    let arco = '';
    if (r.arco && r.arco.abre > 0.01) {
      const rS = R * 0.56, [ax, ay] = p(r.arco.desde, rS), [bx, by] = p(r.arco.desde + r.arco.abre, rS), c = COLOR[r.arco.papel] || COLOR.tenue;
      arco = `<path d="M${cx} ${cy} L${ax} ${ay} A${n2(rS)} ${n2(rS)} 0 ${r.arco.abre > 180 ? 1 : 0} 1 ${bx} ${by} Z" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="2"/>`;
      if (r.arco.rot) { const [x, y] = p(r.arco.desde + r.arco.abre / 2, R * 0.36); arco += `<text x="${x}" y="${n2(y + 5)}" text-anchor="middle" font-size="14" font-weight="700" fill="${c}">${esc(r.arco.rot)}</text>`; }
    }
    const ch = r.tinta ? 'currentColor' : 'var(--c-i, #07746e)', cm = r.tinta ? 'currentColor' : 'var(--c-o, #a95300)';
    const [hx, hy] = p(r.horario, R * 0.52), [mx, my] = p(r.minutero, R * 0.82);
    const fant = Number.isFinite(r.fantasma) ? (() => { const [fx, fy] = p(r.fantasma, R * 0.82);
      return `<line x1="${cx}" y1="${cy}" x2="${fx}" y2="${fy}" stroke="currentColor" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>`; })() : '';
    const agujas = `${fant}<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="${ch}" stroke-width="${n2(R * 0.06)}" stroke-linecap="round"/>`
      + `<line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="${cm}" stroke-width="${n2(R * 0.04)}" stroke-linecap="round"/>`
      + `<circle cx="${mx}" cy="${my}" r="${n2(R * 0.06)}" fill="${cm}"/><circle cx="${cx}" cy="${cy}" r="4" fill="currentColor"/>`;
    const marco = r.espejo ? `<rect x="${n2(cx - R - 14)}" y="${n2(cy - R - 14)}" width="${n2(2 * R + 28)}" height="${n2(2 * R + 28)}" rx="10" fill="var(--c-i, #07746e)" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.4" stroke-width="2"/>` : '';
    const rot = r.rotulo ? `<text x="${cx}" y="${n2(cy + R + 26)}" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${esc(r.rotulo)}</text>` : '';
    return `<g class="kit-objeto" data-objeto="${r.espejo ? 'reloj en el espejo' : 'reloj de pared'}" data-prueba="si">${marco}<circle cx="${cx}" cy="${cy}" r="${R + 7}" fill="var(--card, #fffaf6)" stroke="currentColor" stroke-width="5"/>${marcas}${numeros}</g>`
      + `<g class="kit-sector">${arco}</g><g class="kit-agujas">${agujas}</g>${rot}`;
  }
  function dibujar(d) {
    const rs = relojes(d), dos = rs.length > 1, W = 320, H = dos ? 230 : 280, R = dos ? 62 : 108;
    const cuerpo = rs.map((r, k) => relojSVG(r, dos ? (k === 0 ? 82 : 238) : 160, dos ? 104 : 128, R)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d))} Vista plana." class="kit-svg" font-family="inherit">${cuerpo}</svg>`;
  }

  // ---------- En vivo: la escena sobre la base común (nucleo/kit/vivo3d.js) ----------
  // Medidas de un reloj de escala 1: la esfera en el plano xy (mira a +z), el 12 hacia +y.
  const RE = 1.62, RS = 1.02, Z = { pared: -0.5, esfera: 0.11, sector: 0.125, fantasma: 0.15, horario: 0.17, minutero: 0.23, vidrio: 0.38 };
  const angTres = g => rad(90 - g);                  // grados del reloj → ángulo de three.js (desde +x, antihorario)
  const enEsfera = (T, g, r, z) => new T.Vector3(r * Math.sin(rad(g)), r * Math.cos(rad(g)), z);
  // Rótulo del horario: junto a la aguja, del lado donde no está el arco (no tapa la aguja ni el rótulo de θ).
  const dondeH = (T, horario, a) => { const lado = a && Math.abs(a.desde - horario) < 0.5 ? -1 : 1;
    return enEsfera(T, horario + lado * 38, 0.92, Z.horario + 0.05); };   // a 0,92: a 0,6 lo tapaba el rótulo de θ en el celular
  // El rótulo del arco va dentro; si el arco es angosto, al otro lado del centro, donde la esfera está libre.
  // El del adelanto o el atraso (arco tenue, relojes chicos) va arriba del reloj: dentro tapaba las agujas y los números.
  const dondeArco = (T, a) => (a.papel === 'tenue' ? new T.Vector3(0, RE + 0.5, 0.1)
    : a.abre >= 50 ? enEsfera(T, a.desde + a.abre / 2, 0.72, Z.sector) : enEsfera(T, a.desde + a.abre / 2 + 180, 0.6, Z.sector));
  function geoArco(T, a) {
    const abre = Math.max(a.abre, 0.2), segs = Math.max(4, Math.ceil(abre / 5));
    return { cara: new T.CircleGeometry(RS, segs, angTres(a.desde + abre), rad(abre)),
      borde: new T.RingGeometry(RS - 0.035, RS + 0.035, segs, 1, angTres(a.desde + abre), rad(abre)) };
  }
  const forma = d => JSON.stringify([d.escala || 1, relojes(d).map(r => [r.x || 0, r.arco ? [r.arco.papel, !!r.arco.rot] : 0,
    Number.isFinite(r.fantasma), !!r.tinta, !!r.espejo, r.rotulo || '', !!r.agujas, !!r.manija])]);

  // ---------- Vida (tercera vuelta, 17 dic): el marco se mueve; las medidas no se exageran ----------
  // Cada aguja va hacia los grados que le pasan por el camino corto. Mientras el dedo arrastra, sigue al dedo sin retraso;
  // al soltar, se asienta con un resorte que hereda la velocidad del dedo. En cámara rápida el minutero salta de minuto en
  // minuto (la hora llega redondeada): cada salto de 6° es un tic, con un resorte rígido que apenas pasa (menos de 1°).
  // Un salto grande (otra hora en el deslizador) llega con «asentar», sin rebote. El arco sigue a sus números igual.
  const TIC = { rigidez: 900, amortiguacion: 36 };            // ζ ≈ 0,6: pasa ~10 % de 6° y queda quieto en ~0,25 s
  // El mismo ángulo, lo más cerca de «de» (media vuelta justa: hacia adelante, como camina un reloj).
  const corto = (de, a) => { const d = (((a - de) % 360) + 360) % 360; return de + (d > 180 ? d - 360 : d); };
  // ¿Se juntan las agujas? Con la hora en minutos enteros, θ queda bajo 3° solo en el minuto en que se superponen.
  const seJuntan = r => !!(r && r.arco && r.arco.papel === 'angulo' && r.arco.abre <= 3);
  const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Texturas de lienzo (sin archivos): papel tapiz, veta de madera, reflejo del vidrio, sombra en la pared y chispa.
  const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
  function texturas(T, oscuro) {
    const P = oscuro
      ? { base: '#2c2337', raya: '#342a41', flor: '#3c3149', madera: '#9a7462', veta: '#7c5a4b', luz: '#b08a76' }
      : { base: '#f6ede2', raya: '#efe2d1', flor: '#e6d5c0', madera: '#7a5240', veta: '#5c3b2d', luz: '#8f6650' };
    // (el paquete de three.js de la app no trae la constante RepeatWrapping: vale 1000)
    const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping || 1000; t.repeat.set(rep[0], rep[1]); } return t; };
    // Papel tapiz: rayas dobles verticales y una florcita de cuatro pétalos entre ellas; todo muy bajo de contraste.
    const tapiz = lienzo(128, 128, (g, w, h2) => {
      g.fillStyle = P.base; g.fillRect(0, 0, w, h2);
      g.fillStyle = P.raya; g.fillRect(6, 0, 10, h2); g.fillRect(22, 0, 4, h2);
      g.fillStyle = P.flor;
      for (const [x, y] of [[80, 34], [80, 98]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 7 * Math.cos(k * Math.PI / 2), y + 7 * Math.sin(k * Math.PI / 2), 5, 3, k * Math.PI / 2, 0, 2 * Math.PI); g.fill(); }
    });
    // Veta de madera: líneas onduladas a lo largo (u), con una luz suave.
    const veta = lienzo(256, 32, (g, w, h2) => {
      g.fillStyle = P.madera; g.fillRect(0, 0, w, h2);
      for (let k = 0; k < 9; k++) {
        g.strokeStyle = k % 3 ? P.veta : P.luz; g.lineWidth = k % 3 ? 1.2 : 0.8; g.globalAlpha = 0.55; g.beginPath();
        for (let x = 0; x <= w; x += 8) { const y = 2 + k * 3.4 + 1.3 * Math.sin(x / 23 + k * 1.7) + 0.6 * Math.sin(x / 7 + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    // Reflejo del vidrio: una franja diagonal clara arriba a la izquierda (lejos de las agujas que se leen) y un brillo chico.
    const reflejo = lienzo(128, 128, (g, w) => {
      g.clearRect(0, 0, w, w);
      g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 2 * Math.PI); g.clip();
      const gr = g.createLinearGradient(14, 70, 58, 18);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, `rgba(255,255,255,${oscuro ? 0.22 : 0.5})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(4, 58); g.lineTo(54, 6); g.lineTo(70, 6); g.lineTo(10, 70); g.closePath(); g.fill();
      g.fillStyle = `rgba(255,255,255,${oscuro ? 0.16 : 0.35})`; g.beginPath(); g.ellipse(98, 100, 9, 4, -0.8, 0, 2 * Math.PI); g.fill();
      g.restore();
    });
    const sombra = lienzo(128, 128, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, w * 0.2, w / 2, w / 2, w / 2);
      const c = oscuro ? '8,4,14' : '60,38,52';
      gr.addColorStop(0, `rgba(${c},0.6)`); gr.addColorStop(0.55, `rgba(${c},0.25)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    const chispa = lienzo(32, 32, (g, w) => {
      const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    return { P, tapiz: rep => tex(tapiz, rep), veta: rep => tex(veta, rep), reflejo: tex(reflejo), sombra: tex(sombra), chispa: tex(chispa) };
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Atmósfera común (nucleo/kit/ambiente3d.js) sin sombra en el suelo: el reloj cuelga de la pared y la sombra va en ella.
    ambiente: { suelo: false },
    // Otra disposición de relojes (uno o dos, con o sin espejo): vuelve a la vista y al encuadre de partida.
    clave: d => JSON.stringify([d.vista || null, relojes(d).map(r => [r.x || 0, !!r.espejo])]),
    distancia: d => (relojes(d).length > 1 ? 11.5 : 7), distMin: 4, distMax: 16,
    forma,
    construir(T, grupo, d, e, h) {
      const oscuro = h.oscuro(), tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), turquesa = h.varCss('--c-i', '#07746e');
      const carmin = h.varCss('--c-h', '#c02a5c'), gris = oscuro ? '#b4abc2' : '#8a8296';   // el adelanto: gris que se ve en cada esfera
      // La esfera va del lado del tema: crema en claro, ciruela de noche en oscuro. Así las marcas, los números y los colores
      // de las variables (que en cada tema están hechos para su fondo) se leen sobre ella; antes, de noche, la tinta clara
      // quedaba sobre crema y no se veía.
      const cara = oscuro ? { color: '#322840', luz: '#2a2136', brillo: 0.35 } : { color: '#fffaf2', luz: '#fff4e6', brillo: 0.55 };
      const tx = texturas(T, oscuro);
      const s = d.escala || 1, manijas = [], tocables = [], rs = relojes(d);
      const est = this.est || { };
      const vivos = { relojes: [], h, quieto: !!h.ahorro || sinMovimiento() || typeof requestAnimationFrame !== 'function' };
      grupo.userData.vivos = vivos; est.grupo = grupo; vivos.T = T;
      const deFrente = m => { m.rotation.x = Math.PI / 2; return m; };   // los cilindros de three.js van a lo largo de y
      const sinToque = m => { m.traverse(o => { o.raycast = () => {}; }); return m; };   // ni se toca ni tapa rótulos
      // La pared: papel tapiz detrás de todo, más grande que el cuadro (al girar no se le ven los bordes).
      const ancho = rs.length > 1 ? 15 : 8.5, alto = rs.length > 1 ? 10 : 7.5;
      const pared = sinToque(new T.Mesh(new T.PlaneGeometry(ancho, alto), new T.MeshLambertMaterial({ color: new T.Color('#ffffff'), map: tx.tapiz([ancho / 1.3, alto / 1.3]), emissive: new T.Color('#ffffff'), emissiveIntensity: oscuro ? 0.15 : 0.3, emissiveMap: tx.tapiz([ancho / 1.3, alto / 1.3]) })));
      pared.position.z = Z.pared; pared.name = 'pared'; grupo.add(pared);
      rs.forEach(r => {
        const g = new T.Group(); g.position.x = (r.x || 0) * s; g.scale.setScalar(s); grupo.add(g);
        const aGrupo = v => new T.Vector3(v.x * s + (r.x || 0) * s, v.y * s, v.z * s);   // rótulos: coordenadas del grupo
        const v = { r, g };
        // Sombra en la pared, corrida abajo y a la derecha (la luz principal viene de arriba a la derecha... y de frente).
        const so = sinToque(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx.sombra, transparent: true, depthWrite: false })));
        const ls = 2 * (r.espejo ? RE + 0.9 : RE + 0.3) * 1.35; so.scale.set(ls, ls, 1); so.position.set(0.16, -0.24, Z.pared / s + 0.01); g.add(so);
        // El marco del espejo: una lámina clara y brillante detrás del reloj reflejado.
        if (r.espejo) {
          const lamina = new T.Mesh(new T.BoxGeometry(2 * RE + 0.9, 2 * RE + 0.9, 0.06), new T.MeshPhongMaterial({ color: new T.Color(oscuro ? '#9fb6c0' : '#d7e8ee'), emissive: new T.Color(oscuro ? '#4f6670' : '#b9d3dc'), emissiveIntensity: 0.5, shininess: 90, specular: new T.Color('#ffffff') }));
          lamina.position.z = -0.3; g.add(lamina);
          const borde = new T.Mesh(new T.TorusGeometry((RE + 0.45) * Math.SQRT2, 0.05, 6, 4), h.material('#9aa7ad'));
          borde.rotation.z = Math.PI / 4; borde.position.z = -0.26; g.add(borde);
        }
        // La caja de madera (con su veta), el bisel que sostiene el vidrio y la esfera.
        const madera = (rep, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color('#ffffff'), map: tx.veta(rep), shininess: h.ahorro ? 0 : 40, specular: new T.Color('#3a2a22') }, o || {}));
        const caja = deFrente(new T.Mesh(new T.CylinderGeometry(RE + 0.3, RE + 0.3, 0.3, h.SEG * 2), madera([3, 1])));
        caja.position.z = -0.07;   // tapa en z = 0,08, bajo la esfera g.add(caja);
        const bisel = new T.Mesh(new T.TorusGeometry(RE + 0.15, 0.16, 10, h.SEG * 2), madera([6, 1]));
        bisel.position.z = 0.2; g.add(bisel);
        const esfera = deFrente(new T.Mesh(new T.CylinderGeometry(RE, RE, 0.02, h.SEG * 2), h.material(cara.color, { emissive: new T.Color(cara.luz), emissiveIntensity: cara.brillo })));
        esfera.position.z = Z.esfera; g.add(esfera);
        // Las marcas: 48 de minuto y 12 de hora, cada grupo en una sola malla (InstancedMesh), en la tinta del tema.
        const marcas = (n, anchoM, largo, filtro) => {
          const im = new T.InstancedMesh(new T.BoxGeometry(anchoM, largo, 0.02), h.material(tinta), n), o = new T.Object3D();
          let k = 0;
          for (let m = 0; m < 60; m++) {
            if (!filtro(m)) continue;
            o.position.copy(enEsfera(T, 6 * m, RE - 0.06 - largo / 2, Z.esfera + 0.015)); o.rotation.set(0, 0, -rad(6 * m)); o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
          }
          im.instanceMatrix.needsUpdate = true;
          return im;
        };
        g.add(marcas(48, 0.025, 0.09, m => m % 5 !== 0));
        g.add(marcas(12, 0.07, 0.22, m => m % 5 === 0));
        // El arco: θ en carmín, o el adelanto en gris. Al aparecer se llena desde la primera aguja («trasladar»).
        if (r.arco) {
          const ga = geoArco(T, r.arco), c = r.arco.papel === 'angulo' ? carmin : gris;
          v.cara = new T.Mesh(ga.cara, new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: oscuro ? 0.4 : 0.32, side: T.DoubleSide, depthWrite: false }));
          v.borde = new T.Mesh(ga.borde, new T.MeshBasicMaterial({ color: new T.Color(c), side: T.DoubleSide }));
          v.cara.position.z = Z.sector; v.borde.position.z = Z.sector + 0.002;
          g.add(v.cara); g.add(v.borde);
        }
        const aguja = (largo, anchoA, altoA, color, z, op) => {
          const gr = new T.Group(); gr.position.z = z;
          const mat = () => (op ? new T.MeshBasicMaterial({ color: new T.Color(color), transparent: true, opacity: op, depthWrite: false }) : h.material(color));
          const cuerpo = new T.Mesh(new T.BoxGeometry(anchoA, largo + 0.22, altoA), mat());
          cuerpo.position.y = largo / 2 - 0.11; gr.add(cuerpo);
          const punta = new T.Mesh(new T.ConeGeometry(anchoA * 0.95, 0.18, 4), mat());
          punta.position.y = largo + 0.09; punta.rotation.y = Math.PI / 4; gr.add(punta);
          return gr;
        };
        // El minutero de la hora real, translúcido (lo que marcaría el reloj sin adelanto ni atraso).
        if (Number.isFinite(r.fantasma)) { v.fantasma = aguja(1.3, 0.07, 0.02, tinta, Z.fantasma, 0.45); g.add(v.fantasma); }
        v.horario = aguja(0.95, 0.14, 0.06, r.tinta ? tinta : turquesa, Z.horario);
        v.minutero = aguja(1.3, 0.085, 0.05, r.tinta ? tinta : naranja, Z.minutero);
        if (r.manija) {
          const cm = r.tinta ? tinta : naranja;
          const perilla = new T.Mesh(new T.SphereGeometry(0.12, h.SEG, Math.max(8, h.SEG / 2)), h.material(cm));
          perilla.position.y = 1.3; v.minutero.add(perilla);
          const halo = new T.Mesh(new T.TorusGeometry(0.21, 0.028, 8, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(cm), transparent: true, opacity: 0.55 }));
          halo.position.y = 1.3; v.minutero.add(halo);
          // Zona de toque: una esfera invisible más grande que la perilla (el dedo no tiene que acertarle).
          const toque = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
          toque.position.y = 1.2; v.minutero.add(toque);
          v.minutero.userData.arrastre = 'minutero'; v.minutero.userData.normal = [0, 0, 1];
          manijas.push(v.minutero);
        }
        g.add(v.horario); g.add(v.minutero);
        v.eje = deFrente(new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, h.SEG), h.material(tinta)));
        v.eje.position.z = Z.minutero; g.add(v.eje);
        v.horario.userData.que = 'horario'; tocables.push(v.horario);
        // El vidrio: casi transparente, con brillo de la luz y un reflejo pintado lejos de las agujas. No se toca.
        const vidrio = sinToque(new T.Mesh(new T.CircleGeometry(RE + 0.02, h.SEG * 2), new T.MeshPhongMaterial({ color: new T.Color('#ffffff'), map: tx.reflejo, transparent: true, opacity: 1, shininess: 120, specular: new T.Color(oscuro ? '#6c6478' : '#ffffff'), depthWrite: false })));
        vidrio.position.z = Z.vidrio; vidrio.renderOrder = 2; g.add(vidrio);
        // Destello cuando las agujas se juntan: un anillo que sale del centro y se apaga (oculto hasta entonces).
        if (r.arco && r.arco.papel === 'angulo') {
          v.anillo = sinToque(new T.Mesh(new T.RingGeometry(0.86, 1, h.SEG * 2), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0, depthWrite: false })));
          v.anillo.position.z = Z.minutero + 0.02; v.anillo.visible = false; g.add(v.anillo);
        }
        // Rótulos HTML: los números de los cuartos (sin recuadro, en la tinta del tema, que es la de la esfera).
        for (const k of [12, 3, 6, 9]) {
          const el = h.etiqueta(aGrupo(enEsfera(T, (r.espejo ? -1 : 1) * 30 * k, RE - 0.4, Z.esfera + 0.02)), String(k));
          el.style.background = 'transparent'; el.style.boxShadow = 'none'; el.style.color = tinta;
        }
        if (r.agujas) {
          v.etqH = h.etiqueta(aGrupo(dondeH(T, r.horario, r.arco)), 'horario', r.tinta ? {} : { color: 'c-i' });
          v.etqM = h.etiqueta(aGrupo(enEsfera(T, r.minutero, RE + 0.7, Z.minutero)), 'minutero', r.tinta ? {} : { color: 'c-o' });
        }
        if (r.arco && r.arco.rot) v.etqA = h.etiqueta(aGrupo(dondeArco(T, r.arco)), r.arco.rot, r.arco.papel === 'angulo' ? { color: 'c-h' } : {});
        if (r.rotulo) v.etqR = h.etiqueta(aGrupo(new T.Vector3(0, -(RE + 0.62), 0.1)), r.rotulo);
        v.aGrupo = aGrupo;
        // Lo que se ve ahora (x) y hacia dónde va (meta), con su velocidad (grados por segundo).
        v.x = { h: r.horario, m: r.minutero, f: Number.isFinite(r.fantasma) ? r.fantasma : 0, desde: r.arco ? r.arco.desde : 0, abre: r.arco ? r.arco.abre : 0 };
        v.vel = { h: 0, m: 0, f: 0, desde: 0, abre: 0 }; v.tipo = {}; v.meta = Object.assign({}, v.x);
        v.llenado = r.arco && !vivos.quieto ? 0 : 1; v.junto = seJuntan(r);
        vivos.relojes.push(v);
        pintar(T, v, h);
      });
      // Chispas para el reto logrado: pocas, breves, del centro hacia afuera, en el morado de la marca (el de la tarjeta del
      // reto; no es color de variable en esta unidad). Ocultas hasta entonces.
      if (!vivos.quieto) {
        const n = 26, geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
        vivos.chispas = sinToque(new T.Points(geo, new T.PointsMaterial({ map: tx.chispa, color: new T.Color(h.varCss('--brand', oscuro ? '#9b7ff2' : '#7f5ae0')), size: 0.6, transparent: true, opacity: 0, depthWrite: false })));
        vivos.chispas.visible = false; vivos.chispas.renderOrder = 3; vivos.chispas.userData.dir = Array.from({ length: n }, (_, k) => { const a = 2 * Math.PI * k / n + 0.3 * Math.sin(7 * k); return [Math.cos(a), Math.sin(a), 0.9 + 0.5 * ((k * 37) % 11) / 11]; });
        grupo.add(vivos.chispas);
      }
      // El arco se llena al aparecer (un trazo, como si la aguja lo barriera).
      const A = Kit.ambiente3d;
      if (!vivos.quieto && A && vivos.relojes.some(v => v.cara)) {
        A.transicion({ f: 0 }, { f: 1 }, A.DUR.largo, 'trasladar', x => { if (grupo.userData.vivos !== vivos) return; vivos.relojes.forEach(v => { v.llenado = x.f; pintar(T, v, h); }); h.pedir(); });
      }
      return { tocables, manijas, aria: alt(d) };
    },
    tocar: o => (o && o.userData.que === 'horario' ? 'El horario camina solo: 0,5° por minuto, 30° por hora.' : ''),
    // Animación y arrastre (docs/3d.md §6): las agujas y el arco van hacia sus grados nuevos (arriba, «Vida»).
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos, rs = relojes(d), est = this.est || {};
      if (!vivos || vivos.relojes.length !== rs.length) return false;
      vivos.h = h; vivos.T = T;
      const ahora = typeof performance === 'object' ? performance.now() : Date.now();
      rs.forEach((r, k) => {
        const v = vivos.relojes[k];
        v.r = r;
        const meta = { h: corto(v.meta.h, r.horario), m: corto(v.meta.m, r.minutero), f: Number.isFinite(r.fantasma) ? corto(v.meta.f, r.fantasma) : 0,
          desde: r.arco ? corto(v.meta.desde, r.arco.desde) : 0, abre: r.arco ? r.arco.abre : 0 };
        if (vivos.quieto || est.arrastra) {
          // Con el dedo: 1 a 1, y se anota la velocidad del minutero para el asiento al soltar.
          if (est.arrastra && v.tAnt) { const dt = Math.max(0.008, (ahora - v.tAnt) / 1000); v.velDedo = 0.6 * (v.velDedo || 0) + 0.4 * (meta.m - v.x.m) / dt; }
          v.tAnt = ahora;
          for (const c in meta) { v.x[c] = meta[c]; v.vel[c] = 0; }
        } else {
          for (const c in meta) v.tipo[c] = Math.abs(meta[c] - v.x[c]) <= 12 ? TIC : 'asentar';
        }
        v.meta = meta;
        // Las agujas se juntan: el eje late y un anillo sale del centro (una vez por encuentro).
        const junto = seJuntan(r);
        if (junto && !v.junto) destello(v, vivos);
        v.junto = junto;
        pintar(T, v, h);
      });
      if (!vivos.quieto && !est.arrastra) andar(vivos);
      return true;
    },
  };

  // Pone lo que se ve (v.x) en las mallas y los rótulos.
  function pintar(T, v, h) {
    const x = v.x, r = v.r;
    v.horario.rotation.z = -rad(x.h); v.minutero.rotation.z = -rad(x.m);
    if (v.fantasma) v.fantasma.rotation.z = -rad(x.f);
    const arco = r.arco ? Object.assign({}, r.arco, { desde: x.desde, abre: Math.max(0, x.abre) * (v.llenado === undefined ? 1 : v.llenado) }) : null;
    if (v.cara && arco) {
      const ga = geoArco(T, arco);
      v.cara.geometry.dispose(); v.cara.geometry = ga.cara;
      v.borde.geometry.dispose(); v.borde.geometry = ga.borde;
      v.cara.visible = v.borde.visible = arco.abre > 0.05;
    }
    if (v.etqH) h.moverEtiqueta(v.etqH, v.aGrupo(dondeH(T, x.h, arco)));
    if (v.etqM) h.moverEtiqueta(v.etqM, v.aGrupo(enEsfera(T, x.m, RE + 0.7, Z.minutero)));
    if (v.etqA) h.moverEtiqueta(v.etqA, v.aGrupo(dondeArco(T, Object.assign({}, r.arco, { desde: x.desde }))), r.arco.rot);
    if (v.etqR) h.moverEtiqueta(v.etqR, v.aGrupo(new T.Vector3(0, -(RE + 0.62), 0.1)), r.rotulo);
  }
  // Un cuadro de resortes hasta que todo quede quieto (luego, cero cuadros).
  function andar(vivos) {
    if (vivos.corriendo) return;
    vivos.corriendo = true;
    const A = Kit.ambiente3d;
    let antes = performance.now();
    const paso = () => {
      if (vivos.soltado) { vivos.corriendo = false; return; }
      const ahora = performance.now(), dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
      let quietos = true;
      for (const v of vivos.relojes) {
        for (const c in v.meta) {
          const meta = v.meta[c];
          if (Math.abs(v.x[c] - meta) < 0.02 && Math.abs(v.vel[c]) < 0.5) { v.x[c] = meta; v.vel[c] = 0; continue; }
          const s = A ? A.resorte({ x: v.x[c], v: v.vel[c] }, meta, dt, v.tipo[c] || 'asentar') : { x: meta, v: 0 };
          v.x[c] = s.x; v.vel[c] = s.v; quietos = false;
        }
        pintar(vivos.T, v, vivos.h);
      }
      vivos.h.pedir();
      if (quietos) vivos.corriendo = false; else requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  // Las agujas se juntan: latido del eje y un anillo que crece y se apaga en «largo».
  function destello(v, vivos) {
    const A = Kit.ambiente3d;
    if (vivos.quieto || !A) return;
    A.pulso(v.eje);
    if (!v.anillo) return;
    v.anillo.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.largo, 'llegar', x => {
      v.anillo.scale.setScalar(0.3 + 1.1 * x.k); v.anillo.material.opacity = 0.7 * (1 - x.k); vivos.h.pedir();
    }, () => { v.anillo.visible = false; vivos.h.pedir(); });
  }
  // Reto logrado: chispas que salen de los relojes y se apagan en un «paso» (900 ms). Solo el marco; nada bloquea.
  function chispas(vivos) {
    const A = Kit.ambiente3d, p = vivos && vivos.chispas;
    if (!p || vivos.quieto || !A) return;
    const pos = p.geometry.attributes.position, dir = p.userData.dir, cx = vivos.relojes.map(v => v.g.position.x), R = RE * (vivos.relojes[0].g.scale.x || 1);
    p.visible = true;
    A.transicion({ k: 0 }, { k: 1 }, A.DUR.paso, 'llegar', x => {
      dir.forEach(([dx, dy, rap], k) => { const c = cx[k % cx.length], rr = R * (0.95 + 0.7 * rap * x.k);   // desde el bisel hacia afuera: no tapan las agujas
        pos.setXYZ(k, c + dx * rr, dy * rr - 0.15 * x.k * x.k, Z.vidrio + 0.1); });
      pos.needsUpdate = true; p.material.opacity = x.k < 0.2 ? x.k / 0.2 : 1 - (x.k - 0.2) / 0.8; vivos.h.pedir();
    }, () => { p.visible = false; vivos.h.pedir(); });
  }

  // Cada montaje lleva su estado: si el dedo arrastra (el minutero sigue al dedo) y el asiento al soltar; y, en el
  // laboratorio, las chispas cuando aparece un reto logrado («.te-invita.logrado», app/teoria.js) junto a esta figura.
  function montar(el, op) {
    const est = { arrastra: false };
    const spec = Object.create(SPEC); spec.est = est;
    const vivosDe = () => est.grupo && est.grupo.userData.vivos;
    const enArrastre = ev => {
      const dd = ev.detail || {}, vivos = vivosDe();
      if (dd.punto) { if (!est.arrastra && vivos) vivos.relojes.forEach(v => { v.tAnt = 0; v.velDedo = 0; }); est.arrastra = true; }
      if (dd.fin) {
        est.arrastra = false;
        if (vivos && !vivos.quieto) {
          // Al soltar: el minutero sigue un poco con la velocidad del dedo y se asienta («asentar», sin rebote desde el reposo).
          vivos.relojes.forEach(v => { const vd = Math.max(-240, Math.min(240, v.velDedo || 0)); v.vel.m = vd; v.vel.h = vd / 12; v.tipo.m = v.tipo.h = 'asentar'; });
          andar(vivos);
        }
      }
    };
    el.addEventListener('kit3d:arrastra', enArrastre);
    let obs = null;
    if (typeof MutationObserver === 'function') {
      let zona = el; while (zona && !(zona.querySelector && zona.querySelector('.te-zona'))) zona = zona.parentElement;
      zona = zona && zona.querySelector('.te-zona');
      if (zona) {
        obs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches('.te-invita.logrado')) { chispas(vivosDe()); return; } });
        obs.observe(zona, { childList: true, subtree: true });
      }
    }
    const m = Kit.vivo3d.montar(el, spec, op), soltar = m.soltar;
    m.soltar = function () { el.removeEventListener('kit3d:arrastra', enArrastre); if (obs) obs.disconnect(); const v = vivosDe(); if (v) v.soltado = true; return soltar.apply(this, arguments); };
    return m;
  }

  return { id: 'rm-reloj-3d', dibujar, alt, montar, forma, corto, seJuntan };
});
