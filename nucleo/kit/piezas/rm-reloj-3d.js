/*
 * Pieza «rm-reloj-3d» (Mesa 1.0, 15 dic 2026): el reloj de pared de «Relojes y calendarios» en 3D. Se gira con el dedo; el
 * minutero se arrastra por la esfera (su punta es una manija, nucleo/kit/vivo3d.js) y el horario lo sigue solo. El ángulo
 * menor entre las agujas se ve como un sector carmín que se abre y se cierra. Objeto dibujado por la sesión como prueba
 * (data-prueba en el respaldo; Gerson decide después si lo reemplaza).
 *
 * Afirmación de la figura: las agujas apuntan adonde dice el motor (plantillas/relojes-calendarios/motor.js, agujas:
 * minutero 6° por minuto, horario 30° por hora más 0,5° por minuto) y el sector mide el ángulo menor que da el motor. La
 * pieza no calcula ninguna hora ni ningún ángulo: dibuja los grados que le pasan.
 *
 * datos = {
 *   horario, minutero,          // grados de cada aguja desde el 12, en sentido horario (motor.agujas)
 *   menor,                      // el ángulo menor entre las agujas, en grados (motor.agujas)
 *   hora: '2:30',               // la hora escrita (para el alt)
 *   rotAngulo: 'θ = 105°',      // el rótulo del sector (carmín); sin él, no hay rótulo
 *   vista,                      // opcional: { giro, inclinacion }; sin ella, de frente y un poco de lado
 * }
 * Colores (los papeles de la unidad, rm-cronos): minutero naranja (c-o, M), horario turquesa (c-i, H), ángulo carmín (c-h).
 * Manija: el minutero (userData.arrastre = 'minutero'); el juego recibe el punto del dedo en el plano de la esfera
 * (centro en 0, el 12 hacia +y, el 3 hacia +x) y el motor (minutosAlArrastrar) da la hora nueva.
 *
 * Respaldo (dibujar): el reloj de frente, en SVG, con los mismos grados. Se usa mientras carga three.js, sin WebGL 2, en
 * Node (pruebas) y en las miniaturas de la colección.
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
  const f = (n, d = 1) => Kit.formatear(n, d);
  const vistaDe = d => d.vista || { giro: -16, inclinacion: 8 };
  const mod = (x, n) => ((x % n) + n) % n;
  // El sector del ángulo menor: desde qué aguja empieza (en grados del reloj) y cuánto abre, en sentido horario.
  function sector(d) {
    const dif = mod(d.minutero - d.horario, 360);
    return dif <= 180 ? { desde: d.horario, abre: dif } : { desde: d.minutero, abre: 360 - dif };
  }

  function alt(d) {
    return `Reloj de pared a las ${d.hora}: el horario apunta a ${f(d.horario)}° y el minutero a ${f(d.minutero)}°, contados desde el 12; `
      + `el ángulo menor entre las agujas mide ${f(d.menor)}°.`;
  }

  // ---------- Respaldo plano: el reloj de frente ----------
  const W = 320, H = 260, CX = 160, CY = 130, R = 112;
  const n2 = x => Math.round(x * 100) / 100;
  const punto = (g, r) => [n2(CX + r * Math.sin(rad(g))), n2(CY - r * Math.cos(rad(g)))];
  function dibujar(d) {
    const marcas = Array.from({ length: 60 }, (_, k) => {
      const hora = k % 5 === 0, [x1, y1] = punto(6 * k, R - (hora ? 14 : 7)), [x2, y2] = punto(6 * k, R - 1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${hora ? 3 : 1}" stroke-linecap="round"/>`;
    }).join('');
    const numeros = Array.from({ length: 12 }, (_, k) => { const [x, y] = punto(30 * (k + 1), R - 28);
      return `<text x="${x}" y="${n2(y + 5)}" text-anchor="middle" font-size="15" font-weight="600" fill="currentColor">${k + 1}</text>`; }).join('');
    const s = sector(d), rS = 62;
    let arco = '';
    if (s.abre > 0.01) {
      const [ax, ay] = punto(s.desde, rS), [bx, by] = punto(s.desde + s.abre, rS);
      arco = `<path d="M${CX} ${CY} L${ax} ${ay} A${rS} ${rS} 0 ${s.abre > 180 ? 1 : 0} 1 ${bx} ${by} Z" fill="var(--c-h, #c02a5c)" fill-opacity="0.3" stroke="var(--c-h, #c02a5c)" stroke-width="2"/>`;
    }
    const rot = d.rotAngulo ? (() => { const [x, y] = punto(s.desde + s.abre / 2, 40); return `<text x="${x}" y="${n2(y + 5)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--c-h, #c02a5c)">${d.rotAngulo}</text>`; })() : '';
    const [hx, hy] = punto(d.horario, 58), [mx, my] = punto(d.minutero, 92);
    const agujas = `<line x1="${CX}" y1="${CY}" x2="${hx}" y2="${hy}" stroke="var(--c-i, #07746e)" stroke-width="7" stroke-linecap="round"/>`
      + `<line x1="${CX}" y1="${CY}" x2="${mx}" y2="${my}" stroke="var(--c-o, #a95300)" stroke-width="4.5" stroke-linecap="round"/>`
      + `<circle cx="${mx}" cy="${my}" r="7" fill="var(--c-o, #a95300)"/><circle cx="${CX}" cy="${CY}" r="5" fill="currentColor"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g class="kit-objeto" data-objeto="reloj de pared" data-prueba="si"><circle cx="${CX}" cy="${CY}" r="${R + 8}" fill="var(--card, #fffaf6)" stroke="currentColor" stroke-width="5"/>${marcas}${numeros}</g>`
      + `<g class="kit-sector">${arco}${rot}</g><g class="kit-agujas">${agujas}</g></svg>`;
  }

  // ---------- En vivo: la escena sobre la base común (nucleo/kit/vivo3d.js) ----------
  // Medidas en unidades de la escena: la esfera en el plano xy (mira a +z), el 12 hacia +y.
  const RE = 1.62, Z = { esfera: 0.11, sector: 0.125, horario: 0.17, minutero: 0.23 };
  const RS = 1.02;                                   // radio del sector
  // Rótulo del horario: junto a la aguja, del lado donde no está el sector (no tapa la aguja ni el rótulo de θ).
  const dondeH = (T, d) => { const s = sector(d), lado = s.desde === d.horario ? -1 : 1;
    return enEsfera(T, d.horario + lado * 38, 0.6, Z.horario + 0.05); };
  const angTres = g => rad(90 - g);                  // grados del reloj → ángulo de three.js (desde +x, antihorario)
  const enEsfera = (T, g, r, z) => new T.Vector3(r * Math.sin(rad(g)), r * Math.cos(rad(g)), z);
  // El rótulo de θ va dentro del sector; si el sector es angosto (agujas casi juntas), al otro lado del centro, donde la
  // esfera está libre: dentro taparía las dos agujas y la perilla del minutero.
  const dondeTheta = (T, g) => (g.abre >= 50 ? enEsfera(T, g.medio, 0.72, Z.sector) : enEsfera(T, g.medio + 180, 0.5, Z.sector));
  function geoSector(T, d, SEG) {
    const s = sector(d), abre = Math.max(s.abre, 0.2);
    const segs = Math.max(4, Math.ceil(abre / 5));
    return {
      cara: new T.CircleGeometry(RS, segs, angTres(s.desde + abre), rad(abre)),
      borde: new T.RingGeometry(RS - 0.035, RS + 0.035, segs, 1, angTres(s.desde + abre), rad(abre)),
      medio: s.desde + s.abre / 2, abre: s.abre,
    };
  }
  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify(d.vista || null),
    distancia: 7, distMin: 4, distMax: 11,
    forma: d => (d.rotAngulo ? 'reloj+θ' : 'reloj'),
    construir(T, grupo, d, e, h) {
      const tinta = h.varCss('--ink', '#2d2340'), naranja = h.varCss('--c-o', '#a95300'), turquesa = h.varCss('--c-i', '#07746e');
      const carmin = h.varCss('--c-h', '#c02a5c'), madera = h.oscuro() ? '#8d6e63' : '#6d4c41';
      const vivos = {};
      grupo.userData.vivos = vivos;
      const deFrente = m => { m.rotation.x = Math.PI / 2; return m; };   // los cilindros de three.js van a lo largo de y
      // La caja: el cuerpo de madera, el bisel y la esfera clara.
      const caja = deFrente(new T.Mesh(new T.CylinderGeometry(RE + 0.22, RE + 0.22, 0.32, h.SEG * 2), h.material(madera)));
      caja.position.z = -0.06; grupo.add(caja);
      const bisel = new T.Mesh(new T.TorusGeometry(RE + 0.1, 0.09, 10, h.SEG * 2), h.material(madera));
      bisel.position.z = 0.11; grupo.add(bisel);
      // La esfera clara: con algo de luz propia, para que no se vea gris bajo la luz de la escena.
      const esfera = deFrente(new T.Mesh(new T.CylinderGeometry(RE, RE, 0.02, h.SEG * 2), h.material('#fffaf2', { emissive: new T.Color('#fff4e6'), emissiveIntensity: 0.55 })));
      esfera.position.z = Z.esfera; grupo.add(esfera);
      // Las marcas: 48 de minuto y 12 de hora, cada grupo en una sola malla (InstancedMesh).
      const marcas = (n, ancho, largo, filtro) => {
        const im = new T.InstancedMesh(new T.BoxGeometry(ancho, largo, 0.02), h.material(tinta), n), o = new T.Object3D();
        let k = 0;
        for (let m = 0; m < 60; m++) {
          if (!filtro(m)) continue;
          const p = enEsfera(T, 6 * m, RE - 0.06 - largo / 2, Z.esfera + 0.015);
          o.position.copy(p); o.rotation.set(0, 0, -rad(6 * m)); o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        return im;
      };
      grupo.add(marcas(48, 0.025, 0.09, m => m % 5 !== 0));
      grupo.add(marcas(12, 0.07, 0.22, m => m % 5 === 0));
      // El sector del ángulo menor (carmín), con su borde.
      const g = geoSector(T, d, h.SEG);
      vivos.cara = new T.Mesh(g.cara, new T.MeshBasicMaterial({ color: new T.Color(carmin), transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false }));
      vivos.borde = new T.Mesh(g.borde, new T.MeshBasicMaterial({ color: new T.Color(carmin), side: T.DoubleSide }));
      vivos.cara.position.z = Z.sector; vivos.borde.position.z = Z.sector + 0.002;
      grupo.add(vivos.cara); grupo.add(vivos.borde);
      // El horario (corto y grueso) y el minutero (largo, con su manija en la punta).
      const aguja = (largo, ancho, alto, color, z) => {
        const gr = new T.Group(); gr.position.z = z;
        const cuerpo = new T.Mesh(new T.BoxGeometry(ancho, largo + 0.22, alto), h.material(color));
        cuerpo.position.y = largo / 2 - 0.11; gr.add(cuerpo);
        const punta = new T.Mesh(new T.ConeGeometry(ancho * 0.95, 0.18, 4), h.material(color));
        punta.position.y = largo + 0.09; punta.rotation.y = Math.PI / 4; gr.add(punta);
        return gr;
      };
      vivos.horario = aguja(0.95, 0.14, 0.06, turquesa, Z.horario);
      vivos.minutero = aguja(1.3, 0.085, 0.05, naranja, Z.minutero);
      const perilla = new T.Mesh(new T.SphereGeometry(0.12, h.SEG, Math.max(8, h.SEG / 2)), h.material(naranja));
      perilla.position.y = 1.3; vivos.minutero.add(perilla);
      const halo = new T.Mesh(new T.TorusGeometry(0.21, 0.028, 8, h.SEG), new T.MeshBasicMaterial({ color: new T.Color(naranja), transparent: true, opacity: 0.55 }));
      halo.position.y = 1.3; vivos.minutero.add(halo);
      // Zona de toque de la manija: una esfera invisible más grande que la perilla (el dedo no tiene que acertarle).
      const toque = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      toque.position.y = 1.2; vivos.minutero.add(toque);
      vivos.minutero.userData.arrastre = 'minutero';
      vivos.minutero.userData.normal = [0, 0, 1];
      grupo.add(vivos.horario); grupo.add(vivos.minutero);
      const eje = deFrente(new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, h.SEG), h.material(tinta)));
      eje.position.z = Z.minutero; grupo.add(eje);
      vivos.horario.rotation.z = -rad(d.horario); vivos.minutero.rotation.z = -rad(d.minutero);
      // Rótulos HTML: los números de los cuartos (tinta) y las agujas y el ángulo, cada uno en su color.
      // Los números van sin recuadro, para que la perilla del minutero se vea cuando pasa por encima.
      for (const k of [12, 3, 6, 9]) {
        const el = h.etiqueta(enEsfera(T, 30 * k, RE - 0.4, Z.esfera + 0.02), String(k));
        el.style.background = 'transparent'; el.style.boxShadow = 'none';
      }
      vivos.etqH = h.etiqueta(dondeH(T, d), 'horario', { color: 'c-i' });
      vivos.etqM = h.etiqueta(enEsfera(T, d.minutero, RE + 0.7, Z.minutero), 'minutero', { color: 'c-o' });
      vivos.etqA = d.rotAngulo ? h.etiqueta(dondeTheta(T, g), d.rotAngulo, { color: 'c-h' }) : null;
      vivos.horario.userData.que = 'horario';
      return { tocables: [vivos.horario], manijas: [vivos.minutero], aria: alt(d) };
    },
    tocar: o => (o && o.userData.que === 'horario' ? 'El horario camina solo: 0,5° por minuto, 30° por hora.' : ''),
    // Animación y arrastre (docs/3d.md §6): cada cuadro gira las agujas, rehace el sector y mueve los rótulos.
    mover(T, grupo, d, e, h) {
      const v = grupo.userData.vivos;
      if (!v) return false;
      v.horario.rotation.z = -rad(d.horario); v.minutero.rotation.z = -rad(d.minutero);
      const g = geoSector(T, d, h.SEG);
      v.cara.geometry.dispose(); v.cara.geometry = g.cara;
      v.borde.geometry.dispose(); v.borde.geometry = g.borde;
      h.moverEtiqueta(v.etqH, dondeH(T, d));
      h.moverEtiqueta(v.etqM, enEsfera(T, d.minutero, RE + 0.7, Z.minutero));
      if (v.etqA) h.moverEtiqueta(v.etqA, dondeTheta(T, g), d.rotAngulo);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'rm-reloj-3d', dibujar, alt, montar, sector };
});
