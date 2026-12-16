/*
 * Pieza «rm-reloj-3d» (Mesa 1.0, 15 dic 2026; segunda vuelta, 16 dic): los relojes de pared de «Relojes y calendarios» en
 * 3D, uno o dos a la vez (el reloj y su imagen en el espejo, el celular y el reloj que se adelanta o se atrasa). Se giran
 * con el dedo; el minutero que trae manija se arrastra por la esfera (nucleo/kit/vivo3d.js) y el horario lo sigue solo.
 * Objetos dibujados por la sesión como prueba (data-prueba en el respaldo; Gerson decide después si los reemplaza).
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
  const RE = 1.62, RS = 1.02, Z = { esfera: 0.11, sector: 0.125, fantasma: 0.15, horario: 0.17, minutero: 0.23 };
  const angTres = g => rad(90 - g);                  // grados del reloj → ángulo de three.js (desde +x, antihorario)
  const enEsfera = (T, g, r, z) => new T.Vector3(r * Math.sin(rad(g)), r * Math.cos(rad(g)), z);
  // Rótulo del horario: junto a la aguja, del lado donde no está el arco (no tapa la aguja ni el rótulo de θ).
  const dondeH = (T, r) => { const lado = r.arco && Math.abs(r.arco.desde - r.horario) < 1e-6 ? -1 : 1;
    return enEsfera(T, r.horario + lado * 38, 0.6, Z.horario + 0.05); };
  // El rótulo del arco va dentro; si el arco es angosto, al otro lado del centro, donde la esfera está libre.
  const dondeArco = (T, a) => (a.abre >= 50 ? enEsfera(T, a.desde + a.abre / 2, 0.72, Z.sector) : enEsfera(T, a.desde + a.abre / 2 + 180, 0.5, Z.sector));
  function geoArco(T, a) {
    const abre = Math.max(a.abre, 0.2), segs = Math.max(4, Math.ceil(abre / 5));
    return { cara: new T.CircleGeometry(RS, segs, angTres(a.desde + abre), rad(abre)),
      borde: new T.RingGeometry(RS - 0.035, RS + 0.035, segs, 1, angTres(a.desde + abre), rad(abre)) };
  }
  const forma = d => JSON.stringify([d.escala || 1, relojes(d).map(r => [r.x || 0, r.arco ? [r.arco.papel, !!r.arco.rot] : 0,
    Number.isFinite(r.fantasma), !!r.tinta, !!r.espejo, r.rotulo || '', !!r.agujas, !!r.manija])]);

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    // Otra disposición de relojes (uno o dos, con o sin espejo): vuelve a la vista y al encuadre de partida.
    clave: d => JSON.stringify([d.vista || null, relojes(d).map(r => [r.x || 0, !!r.espejo])]),
    distancia: d => (relojes(d).length > 1 ? 11.5 : 7), distMin: 4, distMax: 16,
    forma,
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), turquesa = h.varCss('--c-i', '#07746e');
      const carmin = h.varCss('--c-h', '#c02a5c'), gris = '#8a8296', madera = h.oscuro() ? '#8d6e63' : '#6d4c41';
      const s = d.escala || 1, manijas = [], tocables = [];
      const vivos = { relojes: [] };
      grupo.userData.vivos = vivos;
      const deFrente = m => { m.rotation.x = Math.PI / 2; return m; };   // los cilindros de three.js van a lo largo de y
      relojes(d).forEach(r => {
        const g = new T.Group(); g.position.x = (r.x || 0) * s; g.scale.setScalar(s); grupo.add(g);
        const aGrupo = v => new T.Vector3(v.x * s + (r.x || 0) * s, v.y * s, v.z * s);   // rótulos: coordenadas del grupo
        const v = { r };
        // El marco del espejo: una lámina clara y brillante detrás del reloj reflejado.
        if (r.espejo) {
          const lamina = new T.Mesh(new T.BoxGeometry(2 * RE + 0.9, 2 * RE + 0.9, 0.06), new T.MeshPhongMaterial({ color: new T.Color('#d7e8ee'), emissive: new T.Color('#b9d3dc'), emissiveIntensity: 0.5, shininess: 90, specular: new T.Color('#ffffff') }));
          lamina.position.z = -0.3; g.add(lamina);
          const borde = new T.Mesh(new T.TorusGeometry((RE + 0.45) * Math.SQRT2, 0.05, 6, 4), h.material('#9aa7ad'));
          borde.rotation.z = Math.PI / 4; borde.scale.set(1.0, 1.0, 1); borde.position.z = -0.26; g.add(borde);
        }
        // La caja: el cuerpo de madera, el bisel y la esfera clara (con algo de luz propia, para que no se vea gris).
        const caja = deFrente(new T.Mesh(new T.CylinderGeometry(RE + 0.22, RE + 0.22, 0.32, h.SEG * 2), h.material(madera)));
        caja.position.z = -0.06; g.add(caja);
        const bisel = new T.Mesh(new T.TorusGeometry(RE + 0.1, 0.09, 10, h.SEG * 2), h.material(madera));
        bisel.position.z = 0.11; g.add(bisel);
        const esfera = deFrente(new T.Mesh(new T.CylinderGeometry(RE, RE, 0.02, h.SEG * 2), h.material('#fffaf2', { emissive: new T.Color('#fff4e6'), emissiveIntensity: 0.55 })));
        esfera.position.z = Z.esfera; g.add(esfera);
        // Las marcas: 48 de minuto y 12 de hora, cada grupo en una sola malla (InstancedMesh).
        const marcas = (n, ancho, largo, filtro) => {
          const im = new T.InstancedMesh(new T.BoxGeometry(ancho, largo, 0.02), h.material(tinta), n), o = new T.Object3D();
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
        // El arco: θ en carmín, o el adelanto en gris.
        if (r.arco) {
          const ga = geoArco(T, r.arco), c = r.arco.papel === 'angulo' ? carmin : gris;
          v.cara = new T.Mesh(ga.cara, new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false }));
          v.borde = new T.Mesh(ga.borde, new T.MeshBasicMaterial({ color: new T.Color(c), side: T.DoubleSide }));
          v.cara.position.z = Z.sector; v.borde.position.z = Z.sector + 0.002;
          g.add(v.cara); g.add(v.borde);
        }
        const aguja = (largo, ancho, alto, color, z, op) => {
          const gr = new T.Group(); gr.position.z = z;
          const mat = () => (op ? new T.MeshBasicMaterial({ color: new T.Color(color), transparent: true, opacity: op, depthWrite: false }) : h.material(color));
          const cuerpo = new T.Mesh(new T.BoxGeometry(ancho, largo + 0.22, alto), mat());
          cuerpo.position.y = largo / 2 - 0.11; gr.add(cuerpo);
          const punta = new T.Mesh(new T.ConeGeometry(ancho * 0.95, 0.18, 4), mat());
          punta.position.y = largo + 0.09; punta.rotation.y = Math.PI / 4; gr.add(punta);
          return gr;
        };
        // El minutero de la hora real, translúcido (lo que marcaría el reloj sin adelanto ni atraso).
        if (Number.isFinite(r.fantasma)) { v.fantasma = aguja(1.3, 0.07, 0.02, tinta, Z.fantasma, 0.45); v.fantasma.rotation.z = -rad(r.fantasma); g.add(v.fantasma); }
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
        const eje = deFrente(new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, h.SEG), h.material(tinta)));
        eje.position.z = Z.minutero; g.add(eje);
        v.horario.rotation.z = -rad(r.horario); v.minutero.rotation.z = -rad(r.minutero);
        v.horario.userData.que = 'horario'; tocables.push(v.horario);
        // Rótulos HTML: los números de los cuartos (sin recuadro, para que la perilla se vea), y lo demás en su color.
        for (const k of [12, 3, 6, 9]) {
          const el = h.etiqueta(aGrupo(enEsfera(T, (r.espejo ? -1 : 1) * 30 * k, RE - 0.4, Z.esfera + 0.02)), String(k));
          el.style.background = 'transparent'; el.style.boxShadow = 'none';
        }
        if (r.agujas) {
          v.etqH = h.etiqueta(aGrupo(dondeH(T, r)), 'horario', r.tinta ? {} : { color: 'c-i' });
          v.etqM = h.etiqueta(aGrupo(enEsfera(T, r.minutero, RE + 0.7, Z.minutero)), 'minutero', r.tinta ? {} : { color: 'c-o' });
        }
        if (r.arco && r.arco.rot) v.etqA = h.etiqueta(aGrupo(dondeArco(T, r.arco)), r.arco.rot, r.arco.papel === 'angulo' ? { color: 'c-h' } : {});
        if (r.rotulo) v.etqR = h.etiqueta(aGrupo(new T.Vector3(0, -(RE + 0.62), 0.1)), r.rotulo);
        v.aGrupo = aGrupo;
        vivos.relojes.push(v);
      });
      return { tocables, manijas, aria: alt(d) };
    },
    tocar: o => (o && o.userData.que === 'horario' ? 'El horario camina solo: 0,5° por minuto, 30° por hora.' : ''),
    // Animación y arrastre (docs/3d.md §6): cada cuadro gira las agujas, rehace los arcos y mueve los rótulos.
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos, rs = relojes(d);
      if (!vivos || vivos.relojes.length !== rs.length) return false;
      rs.forEach((r, k) => {
        const v = vivos.relojes[k];
        v.horario.rotation.z = -rad(r.horario); v.minutero.rotation.z = -rad(r.minutero);
        if (v.fantasma) v.fantasma.rotation.z = -rad(r.fantasma);
        if (v.cara && r.arco) {
          const ga = geoArco(T, r.arco);
          v.cara.geometry.dispose(); v.cara.geometry = ga.cara;
          v.borde.geometry.dispose(); v.borde.geometry = ga.borde;
        }
        if (v.etqH) h.moverEtiqueta(v.etqH, v.aGrupo(dondeH(T, r)));
        if (v.etqM) h.moverEtiqueta(v.etqM, v.aGrupo(enEsfera(T, r.minutero, RE + 0.7, Z.minutero)));
        if (v.etqA) h.moverEtiqueta(v.etqA, v.aGrupo(dondeArco(T, r.arco)), r.arco.rot);
        if (v.etqR) h.moverEtiqueta(v.etqR, v.aGrupo(new T.Vector3(0, -(RE + 0.62), 0.1)), r.rotulo);
      });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rm-reloj-3d', dibujar, alt, montar, forma };
});
