/*
 * Pieza «quim-clasificaciones-3d» (22 dic 2026; docs/3d.md): las mismas dieciséis cartas de cartulina sobre la vitrina de
 * un museo de historia de la ciencia, reacomodadas en las cuatro clasificaciones de la historia: las tríadas de
 * Döbereiner (cada una sobre su regla, con la flecha de peltre en el promedio), la hélice de Chancourtois (un tambor de
 * pizarra con su espiral de papel; una vuelta cada 16 unidades de masa), la tabla de Mendeléiev (columnas por valencia, con
 * los huecos como cartas translúcidas y el arco del Te al I) y la de hoy (por Z, grupos y periodos). Al cambiar de
 * clasificación, las cartas vuelan a su sitio nuevo en el orden del criterio (por masa, por familia o por Z), la cámara
 * va a la vista de esa clasificación y, al llegar, late lo que cambió. Va sobre la base común nucleo/kit/vivo3d.js, con
 * la atmósfera de las mesas (ambiente: 'mesa', docs/3d.md §7).
 *
 * Todo lo calcula nucleo/clasificaciones3d.js (regla 1): dónde va cada carta, qué dice, el orden de llegada, las reglas,
 * la hélice y su vertical, los rótulos, la placa, el límite y el alt. La pieza solo dibuja. Girar no cambia nada.
 *
 * datos = escena de Clasificaciones3D ({ modo, foco, giro, cartas, reglas, helice, encabezados, filas, arco, rotulos,
 *         cofre, suelto, placa, limite, limitePos, pivoteY, pivoteZ, vista, mesa, carta, alt })
 * Colores (regla 4): Z en naranja (c-o), grupo en carmín (c-h) y periodo en turquesa (c-i), los de la unidad. Las cartas
 * son de cartulina clara en los dos temas: su número Z va en el naranja del tema claro (#a95300), el que se lee sobre
 * papel claro. El nogal, el terciopelo, la cartulina, la pizarra, el papel, el arce y el peltre son colores propios de la vitrina (OBJETO), a
 * ΔE00 ≥ 20 de los colores de la unidad (lo comprueba la prueba). Sin verde.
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
  // Colores propios de la vitrina (no son variables), en claro y en oscuro.
  // El metal es peltre (gris cálido), no latón: un dorado se confundiría con el naranja de Z (lo comprueba la prueba).
  // La sala: pared de museo con friso de nogal y dos grabados enmarcados, piso oscuro, un foco cálido sobre la pared.
  // El bronce de la placa es un bronce viejo, verdoso: el dorado se confundiría con el naranja de Z.
  const OBJETO = { nogal: ['#4a3427', '#56402f'], terciopelo: ['#2b3446', '#323c50'], carta: ['#f6efe2', '#f1e9da'],
    papel: ['#efe6d4', '#e2d8c4'], peltre: ['#a9a397', '#bdb7aa'], arce: ['#d9d2c6', '#c2baad'],
    pared: ['#d6cbbb', '#3a3340'], friso: ['#3e2e24', '#241c1a'], piso: ['#5b463a', '#2e2629'], bronce: ['#8e8560', '#6e5a3c'],
    grabado: ['#e8dfcf', '#cfc4b2'], vidrio: ['#dfe8ea', '#c9cfc8'], luz: ['#fff1d8', '#6a5a4a'], linea: ['#2f3550', '#2f3550'],
    fantasma: ['#fff4d6', '#fff4d6'] };
  const COLOR = { 'c-o': ['#a95300', '#f0a04a'], 'c-h': ['#c02a5c', '#f17384'], 'c-i': ['#07746e', '#3dcdc3'], 'c-f': ['#6b3dbd', '#ab8cf2'] };
  const TINTA = '#2d2340', Z_EN_CARTA = '#a95300';
  const vistaDe = d => ({ giro: d.vista.giro, inclinacion: d.vista.inclinacion });

  function alt(d) { return d.alt; }

  // ---------- Respaldo plano ----------
  // Las tres tablas, vistas desde arriba; la hélice, desenrollada (cada vuelta es un renglón de 16 unidades de masa).
  function plano(d) {
    const E = 30, Wp = Math.round(d.mesa.ancho * E), Hp = Math.round(d.mesa.fondo * E) + 34;
    const cartas = [];
    if (d.modo === 'helice') {
      const H = d.helice, ancho = d.mesa.ancho - 1, filas = Math.ceil(H.mMax / H.vuelta);
      const alto = (d.mesa.fondo - 1.2) / filas;
      for (const c of d.cartas) {
        if (!c.visible) continue;
        const u = (c.masa % H.vuelta) / H.vuelta, f = Math.floor(c.masa / H.vuelta);
        cartas.push({ c, x: (-ancho / 2 + u * ancho), z: d.mesa.fondo / 2 - 0.9 - f * alto });
      }
    } else for (const c of d.cartas) if (c.visible) cartas.push({ c, x: c.x, z: c.z });
    return { E, Wp, Hp, cartas };
  }
  function dibujar(d) {
    const pl = plano(d), E = pl.E, k = v => Math.round(v * 10) / 10;
    const X = x => k(pl.Wp / 2 + x * E), Y = z => k((pl.Hp - 34) / 2 + z * E);
    const fondo = `<rect x="0" y="0" width="${pl.Wp}" height="${pl.Hp - 34}" rx="8" fill="${OBJETO.terciopelo[0]}"/>`;
    const extra = [];
    for (const r of d.reglas) {
      extra.push(`<line x1="${X(r.de)}" y1="${Y(r.z)}" x2="${X(r.a)}" y2="${Y(r.z)}" stroke="${OBJETO.arce[0]}" stroke-width="5" class="kit-regla"/>`);
      extra.push(`<path d="M${X(r.xMedia)} ${Y(r.z) + 3} l-5 8 h10 z" fill="${OBJETO.peltre[0]}" class="kit-promedio"/>`);
    }
    if (d.modo === 'helice' && d.helice.vertical) {
      const H = d.helice, ancho = d.mesa.ancho - 1, x = -ancho / 2 + (H.vertical.grados / 360) * ancho;
      extra.push(`<line x1="${X(x)}" y1="${Y(-d.mesa.fondo / 2 + 0.2)}" x2="${X(x)}" y2="${Y(d.mesa.fondo / 2 - 0.3)}" stroke="${COLOR['c-h'][0]}" stroke-width="2.5" class="kit-vertical"/>`);
    }
    for (const h of d.encabezados) extra.push(`<text x="${X(h.x)}" y="${Y(h.z) + 5}" font-size="13" font-weight="700" fill="${COLOR['c-h'][1]}" text-anchor="middle" class="kit-grupo">${h.texto}</text>`);
    for (const f of d.filas) extra.push(`<text x="${X(f.x)}" y="${Y(f.z) + 5}" font-size="13" font-weight="700" fill="${COLOR['c-i'][1]}" text-anchor="middle" class="kit-periodo">${f.texto}</text>`);
    const cs = pl.cartas.map(({ c, x, z }) => {
      const w = d.carta.ancho * E * (d.modo === 'helice' ? 0.8 : 1), hh = d.carta.fondo * E * (d.modo === 'helice' ? 0.8 : 1);
      const fill = OBJETO.carta[0];
      return `<g class="kit-carta${c.fantasma ? ' kit-fantasma' : ''}"${c.fantasma ? ' opacity="0.55"' : ''}><rect x="${k(X(x) - w / 2)}" y="${k(Y(z) - hh / 2)}" width="${k(w)}" height="${k(hh)}" rx="2" fill="${fill}"${c.fantasma ? ' stroke-dasharray="3 2" stroke="#f4e9d2"' : c.foco ? ` stroke="${OBJETO.peltre[0]}" stroke-width="3"` : ''}/>`
        + `<text x="${X(x)}" y="${k(Y(z) - 1)}" font-size="${c.arriba.length > 3 ? 8 : 11}" font-weight="700" fill="${TINTA}" text-anchor="middle">${c.arriba}</text>`
        + `<text x="${X(x)}" y="${k(Y(z) + 10)}" font-size="8" fill="${c.color ? Z_EN_CARTA : TINTA}" text-anchor="middle" class="kit-numero">${c.abajo}</text></g>`;
    }).join('');
    const rot = d.rotulos.map(r => {
      const x = d.modo === 'helice' ? 0 : r.x, z = d.modo === 'helice' ? -d.mesa.fondo / 2 + 0.5 : r.z - 0.2;
      return `<text x="${X(x)}" y="${Y(z)}" font-size="11" font-weight="700" fill="#fffaf6" text-anchor="middle" class="kit-rotulo">${r.texto}</text>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.Wp} ${pl.Hp}" width="${pl.Wp}" height="${pl.Hp}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + fondo + extra.join('') + cs + rot
      + `<text x="${pl.Wp / 2}" y="${pl.Hp - 12}" font-size="13" font-weight="700" fill="currentColor" text-anchor="middle" class="kit-placa">${d.placa}</text></svg>`;
  }

  // ---------- En vivo ----------
  const A = () => Kit.ambiente3d;
  const OLA = 700, VUELO = 820, TOTAL = OLA + VUELO;   // ms: cuándo sale la última carta y cuánto tarda cada una
  const suave = x => (A() && A().curvas ? A().curvas.trasladar(x) : x * x * (3 - 2 * x));
  const angulo = (a, b, t) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
  const grados = (a, b, t) => { let d = (b - a) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return a + d * t; };
  const poseMeta = c => ({ x: c.x, y: c.y + (c.dePie ? 0 : 0.03) + (c.foco && !c.dePie ? 0.08 : 0), z: c.z, yaw: c.yaw, rx: c.dePie ? 0 : -Math.PI / 2,
    s: c.escala * (c.visible ? 1 : 0.001), op: c.visible ? (c.fantasma ? 0.8 : 1) : 0, hel: c.dePie ? 1 : 0 });

  const SPEC = {
    // Sin la sombra de contacto común: la vitrina tiene su propio piso y su pared.
    ambiente: { suelo: false, respiro: false },
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: () => 'vitrina',
    distancia: d => d.vista.dist,
    forma: () => 'vitrina',
    tocar(o) { const u = o && o.userData; return u && u.dice ? u.dice() : ''; },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const u = piv.userData, antes = u.d;
      u.d = d;
      const cambiaModo = !antes || antes.modo !== d.modo, cambiaFoco = !antes || antes.foco !== d.foco;
      // Textos de las cartas, encabezados, rótulos, placa y límite: los del caso nuevo.
      for (const c of d.cartas) escribirCarta(u.cartas.get(c.s), c);
      pintarFoco(u, d, h);
      if (cambiaModo && antes) {
        if (u.vuelo) u.vuelo.parar();
        const de = new Map([...u.cartas].map(([s, x]) => [s, Object.assign({}, x.pose)]));
        const meta = new Map(d.cartas.map(c => [c.s, poseMeta(c)]));
        const orden = new Map(d.cartas.map(c => [c.s, c.orden]));
        const piv0 = piv.position.y, pz0 = piv.position.z, cam0 = h.encuadre.leer(), fr0 = u.frente;
        const hel0 = u.hel.scale.y, hel1 = d.helice ? 1 : 0.001;
        h.encuadre.partida(vistaDe(d), d.vista.dist);
        u.listo = false; partes(u, d, false);
        const paso = v => {
          const t = v.x * TOTAL;
          for (const [s, x] of u.cartas) {
            const a = de.get(s), b = meta.get(s), q = Math.max(0, Math.min(1, (t - orden.get(s) * OLA) / VUELO)), w = suave(q);
            // Un arco: la carta sube y baja en el camino (más si cambia de plano a de pie).
            const salto = Math.sin(Math.PI * q) * (a.rx !== b.rx ? 1.4 : 0.9);
            x.pose = { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w + salto, z: a.z + (b.z - a.z) * w, yaw: angulo(a.yaw, b.yaw, w), rx: a.rx + (b.rx - a.rx) * w,
              s: a.s + (b.s - a.s) * w, op: a.op + (b.op - a.op) * w, hel: a.hel + (b.hel - a.hel) * w };
          }
          const g = suave(Math.min(1, v.x * 1.25));
          piv.position.y = piv0 + (d.pivoteY - piv0) * g; piv.position.z = pz0 + (d.pivoteZ - pz0) * g;
          u.frente = grados(fr0, d.frente, g);
          u.hel.scale.y = Math.max(0.001, hel0 + (hel1 - hel0) * suave(Math.max(0, Math.min(1, (v.x - (hel1 > hel0 ? 0 : 0)) * 1.6))));
          ver(u.hel, u.hel.scale.y > 0.002); ver(u.vertical, false);
          h.encuadre.fijar({ giro: cam0.giro + (d.vista.giro - cam0.giro) * g, inc: cam0.inc + (d.vista.inclinacion - cam0.inc) * g, dist: cam0.dist + (d.vista.dist - cam0.dist) * g });
          colocar(T, u, piv, h);
          h.pedir();
        };
        const fin = () => {
          // Si el foco cambió en pleno vuelo, el caso de ahora es u.d: las cartas y el tambor se ponen al día.
          u.vuelo = null; u.listo = true; d = u.d;
          for (const c of d.cartas) u.cartas.get(c.s).pose = poseMeta(c);
          if (Math.abs(piv.position.y - d.pivoteY) > 1e-3) {
            piv.position.y = d.pivoteY; piv.position.z = d.pivoteZ; h.encuadre.partida(vistaDe(d), d.vista.dist);
            h.encuadre.fijar({ giro: d.vista.giro, inc: d.vista.inclinacion, dist: d.vista.dist });
          }
          partes(u, d, true); alFrente(T, u, piv, h); colocar(T, u, piv, h); h.pedir();
          // Al llegar, late lo que esta clasificación trae de nuevo.
          const late = [];
          if (d.modo === 'triadas') late.push(...u.reglas.map(r => r.flecha));
          if (d.modo === 'helice') late.push(u.vertical);
          if (d.modo === 'mendeleiev') late.push(u.cartas.get('Ga').m, u.cartas.get('Ge').m, u.arco);
          if (d.modo === 'actual') late.push(u.cartas.get('Ga').m, u.cartas.get('Ge').m, u.cartas.get('Te').m, u.cartas.get('I').m);
          for (const o of late) if (o && o.visible !== false) A().pulso(o);
          // Los huecos laten dos veces: lo que Mendeléiev dejó vacío es lo nuevo de su tabla.
          if (d.modo === 'mendeleiev') setTimeout(() => { if (u.d.modo === 'mendeleiev') for (const s of ['Ga', 'Ge']) A().pulso(u.cartas.get(s).m); }, 700);
        };
        u.vuelo = A().transicion({ x: 0 }, { x: 1 }, TOTAL, 'lineal', paso, fin);
      } else if (!antes) {
        for (const c of d.cartas) u.cartas.get(c.s).pose = poseMeta(c);
        piv.position.y = d.pivoteY; piv.position.z = d.pivoteZ; u.frente = d.frente; u.hel.scale.y = d.helice ? 1 : 0.001; ver(u.hel, !!d.helice);
        u.listo = true; partes(u, d, true);
      } else if (!u.vuelo) {
        // Mismo modo: solo cambia el foco (las cartas en foco se levantan un poco) o el giro.
        for (const c of d.cartas) u.cartas.get(c.s).pose = poseMeta(c);
        partes(u, d, true);
        if (cambiaFoco) for (const c of d.cartas) if (c.foco && c.visible) A().pulso(u.cartas.get(c.s).m);
        if (cambiaFoco) alFrente(T, u, piv, h);
        // En la hélice, la cámara va al tramo de la familia nueva (el cilindro sube o baja y la cámara se acerca o aleja).
        if (cambiaFoco && Math.abs(piv.position.y - d.pivoteY) > 1e-3) {
          if (u.encuadre) u.encuadre.parar();
          const y0 = piv.position.y, cam0 = h.encuadre.leer();
          h.encuadre.partida(vistaDe(d), d.vista.dist);
          u.encuadre = A().transicion({ x: 0 }, { x: 1 }, A().DUR.paso, 'trasladar', v => {
            piv.position.y = y0 + (d.pivoteY - y0) * v.x;
            h.encuadre.fijar({ giro: cam0.giro + (d.vista.giro - cam0.giro) * v.x, inc: cam0.inc + (d.vista.inclinacion - cam0.inc) * v.x, dist: cam0.dist + (d.vista.dist - cam0.dist) * v.x });
            colocar(T, u, piv, h); h.pedir();
          }, () => { u.encuadre = null; });
        }
      }
      colocar(T, u, piv, h);
      return true;
    },
    construir(T, caja, d, e, h) {
      const osc = h.oscuro() ? 1 : 0, c = n => OBJETO[n][osc];
      const mat = (color, extra) => h.material(color, Object.assign({ transparent: false }, extra || {}));
      const piv = new T.Group(); caja.add(piv);
      const u = piv.userData = { pivote: true, cartas: new Map(), reglas: [], d: null, listo: false, osc, frente: 0 };
      const W = d.mesa.ancho, P = d.mesa.fondo;
      sala(T, piv, d, h, c, mat);
      // La vitrina: mueble de nogal con su moldura, el tablero de terciopelo y, alrededor, vidrio con canto de nogal.
      const mueble = new T.Mesh(new T.BoxGeometry(W + 0.6, 1.7, P + 0.6), mat(c('nogal'), { shininess: 30 }));
      mueble.position.y = -0.9; piv.add(mueble);
      const moldura = new T.Mesh(new T.BoxGeometry(W + 0.8, 0.14, P + 0.8), mat(c('friso'), { shininess: 40 }));
      moldura.position.y = -0.04; piv.add(moldura);
      const tablero = new T.Mesh(new T.BoxGeometry(W, 0.1, P), mat(c('terciopelo'), { shininess: 4 }));
      tablero.position.y = 0.0; piv.add(tablero);
      // El vidrio: atrás y a los costados (adelante, abierto: nada se interpone entre el alumno y las cartas).
      const vidrio = h.material(c('vidrio'), { transparent: true, opacity: 0.16, shininess: 90, depthWrite: false });
      const alto = 1.5, canto = mat(c('nogal'), { shininess: 40 });
      for (const [w, x, z, ry] of [[W + 0.4, 0, -P / 2 - 0.2, 0], [P + 0.4, -W / 2 - 0.2, 0, Math.PI / 2], [P + 0.4, W / 2 + 0.2, 0, Math.PI / 2]]) {
        const v = new T.Mesh(new T.BoxGeometry(w, alto, 0.03), vidrio); v.position.set(x, alto / 2, z); v.rotation.y = ry; v.renderOrder = 2; piv.add(v);
        const k = new T.Mesh(new T.BoxGeometry(w + 0.08, 0.08, 0.1), canto); k.position.set(x, alto, z); k.rotation.y = ry; piv.add(k);
      }
      for (const x of [-1, 1]) {
        const poste = new T.Mesh(new T.BoxGeometry(0.12, alto, 0.12), canto); poste.position.set(x * (W / 2 + 0.2), alto / 2, -P / 2 - 0.2); piv.add(poste);
      }
      // La placa de bronce al frente del mueble: el criterio de la clasificación, grabado.
      const placa = new T.Mesh(new T.BoxGeometry(6.4, 0.62, 0.06), mat(c('bronce'), { shininess: 90, specular: new T.Color('#fff3da') }));
      placa.position.set(0, -0.72, P / 2 + 0.33); piv.add(placa);
      u.placaPos = new T.Vector3(0, -0.72, P / 2 + 0.4);
      u.placa = h.etiqueta(u.placaPos, d.placa);
      Object.assign(u.placa.style, { fontSize: '13px', background: '#f3ead6', color: '#2d2340', border: `2px solid ${OBJETO.bronce[0]}`, boxShadow: '0 1px 0 rgba(0,0,0,.25)' });
      // El límite de cada clasificación (o lo que corrige la de hoy), al fondo.
      u.limite = h.etiqueta(new T.Vector3(), d.limite);
      Object.assign(u.limite.style, { fontSize: '12px', fontWeight: '600', whiteSpace: 'normal', maxWidth: '230px', textAlign: 'center' });
      // Las dieciséis cartas de cartulina: cada una, un grupo con su cartón (para latir sin tocar su escala) y su rótulo.
      const geoCarta = new T.BoxGeometry(d.carta.ancho, d.carta.fondo, 0.05);
      // Los marcos de peltre de las cartas en foco (una malla con 16 copias; las que no van, en escala 0).
      u.marcos = new T.InstancedMesh(new T.BoxGeometry(d.carta.ancho + 0.14, d.carta.fondo + 0.14, 0.03).translate(0, 0, -0.02), mat(c('peltre'), { shininess: 70 }), d.cartas.length);
      piv.add(u.marcos);
      // En la hélice, cada carta lleva un borde de tinta: así se despega del vidrio y de la pared.
      u.bordes = new T.InstancedMesh(new T.BoxGeometry(d.carta.ancho + 0.08, d.carta.fondo + 0.08, 0.03).translate(0, 0, -0.015), mat(c('linea'), { shininess: 20 }), d.cartas.length);
      piv.add(u.bordes);
      const tocables = [];
      for (const cd of d.cartas) {
        const g = new T.Group(); g.rotation.order = 'YXZ';
        const m = new T.Mesh(geoCarta, h.material(c('carta'), { transparent: true, opacity: 1, shininess: 8 }));
        g.add(m); piv.add(g);
        const el = h.etiqueta(new T.Vector3(), '');
        Object.assign(el.style, { background: 'transparent', boxShadow: 'none', padding: '0', color: TINTA, textAlign: 'center', lineHeight: '1.02' });
        el.classList.add('kit-carta-etq');
        const x = { g, m, el, s: cd.s, pose: poseMeta(cd), texto: '' };
        m.userData.dice = () => { const cc = u.d.cartas.find(k => k.s === cd.s); return cc ? cc.ficha : ''; };
        u.cartas.set(cd.s, x); tocables.push(m);
      }
      // Las reglas de las tríadas: de arce, con la flecha de peltre en el promedio y una marca de tinta en la masa real.
      for (let i = 0; i < 4; i++) {
        const g = new T.Group(); piv.add(g);
        const regla = new T.Mesh(new T.BoxGeometry(1, 0.05, 0.2), mat(c('arce'), { shininess: 20 })); g.add(regla);
        const flecha = new T.Mesh(new T.ConeGeometry(0.15, 0.42, h.ahorro ? 10 : 18), mat(c('peltre'), { shininess: 80 }));
        flecha.rotation.x = Math.PI; g.add(flecha);
        const marca = new T.Mesh(new T.BoxGeometry(0.035, 0.03, 0.2), mat(TINTA)); g.add(marca);
        u.reglas.push({ g, regla, flecha, marca });
      }
      // El cofre de lo no descubierto (Ga y Ge, en 1829 y en 1862).
      u.cofre = new T.Group(); piv.add(u.cofre);
      const caja1 = new T.Mesh(new T.BoxGeometry(1.3, 0.34, 0.8), mat(c('nogal'))); caja1.position.y = 0.17; u.cofre.add(caja1);
      const tapa = new T.Mesh(new T.BoxGeometry(1.36, 0.06, 0.86), mat(c('peltre'), { shininess: 70 })); tapa.position.y = 0.37; u.cofre.add(tapa);
      // La hélice de Chancourtois: un cilindro de papel claro (se adivinan las cartas de atrás), la hélice dibujada en
      // tinta, gruesa, con las cartas sentadas sobre ella, y la vertical de la familia en foco en carmín (el color de
      // grupo en la unidad: es donde la familia debería caer).
      u.hel = new T.Group(); piv.add(u.hel);
      const H = d.hel;
      const altoH = H.Y0 + H.mMax * H.K + 0.3, bajo = d.carta.fondo * H.escala / 2 + 0.04;
      const tambor = new T.Mesh(new T.CylinderGeometry(H.R - 0.06, H.R - 0.06, altoH, h.ahorro ? 32 : 64, 1, true),
        h.material(c('vidrio'), { transparent: true, opacity: 0.22, shininess: 90, side: T.DoubleSide, depthWrite: false }));
      tambor.position.y = altoH / 2; tambor.renderOrder = 1; u.hel.add(tambor);
      // Un alma que no se ve (no pinta ni tapa nada): solo le dice al rayo de los rótulos que las cartas de atrás quedan
      // detrás del cilindro, para que sus rótulos se atenúen.
      const alma = new T.Mesh(new T.CylinderGeometry(H.R - 0.3, H.R - 0.3, altoH, 24), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
      alma.position.y = altoH / 2; u.hel.add(alma);
      const tapaH = new T.Mesh(new T.CylinderGeometry(H.R + 0.1, H.R + 0.1, 0.12, h.ahorro ? 32 : 64), mat(c('nogal'), { shininess: 40 }));
      tapaH.position.y = altoH + 0.06; u.hel.add(tapaH);
      const pieH = tapaH.clone(); pieH.position.y = 0.06; u.hel.add(pieH);
      const pts = [];
      for (let m = 0; m <= H.mMax; m += 0.5) { const th = m / H.vuelta * 2 * Math.PI; pts.push(new T.Vector3((H.R + 0.02) * Math.sin(th), H.Y0 + m * H.K - bajo, (H.R + 0.02) * Math.cos(th))); }
      const espiral = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), h.ahorro ? 220 : 440, 0.04, 6), mat(c('linea'), { shininess: 30 }));
      u.hel.add(espiral);
      u.vertical = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, altoH, 10), h.material(COLOR['c-h'][osc], { emissive: new T.Color(COLOR['c-h'][osc]).multiplyScalar(0.35) }));
      u.vertical.position.y = altoH / 2; u.vertical.raycast = () => {}; u.hel.add(u.vertical);
      u.helAlto = altoH; u.H = H;
      // El arco del Te al I (Mendeléiev): medio aro de peltre sobre las dos cartas.
      u.arco = new T.Mesh(new T.TorusGeometry(0.52, 0.035, 8, h.ahorro ? 16 : 28, Math.PI), mat(c('peltre'), { shininess: 80 }));
      piv.add(u.arco);
      // Rótulos de encabezados (grupo, carmín), filas (periodo, turquesa), números sobre su objeto y el «sin tríada».
      u.enc = Array.from({ length: 7 }, () => h.etiqueta(new T.Vector3(), '', { color: 'c-h' }));
      u.fil = Array.from({ length: 5 }, () => h.etiqueta(new T.Vector3(), '', { color: 'c-i' }));
      for (const el of [...u.enc, ...u.fil]) Object.assign(el.style, { fontSize: '12px', padding: '1px 4px' });
      u.rot = Array.from({ length: 3 }, () => h.etiqueta(new T.Vector3(), ''));
      for (const el of u.rot) Object.assign(el.style, { fontSize: '12px', padding: '1px 5px' });
      u.suelto = h.etiqueta(new T.Vector3(), '');
      u.suelto.style.fontSize = '12px';
      SPEC.mover(T, caja, d, e, h);
      return { tocables, aria: alt(d) };
    },
  };

  // La sala del museo: piso, pared con friso de nogal, dos grabados enmarcados (una tabla y una hélice, a pluma) con su
  // lámpara de bronce, un círculo de luz cálida sobre la pared y un foco cálido y suave sobre la vitrina.
  function sala(T, piv, d, h, c, mat) {
    const P = d.mesa.fondo, piso = -1.75, zp = -P / 2 - 0.6;
    const sal = new T.Group(); piv.add(sal);
    const plano = (w, hh, m, x, y, z, rx) => { const o = new T.Mesh(new T.PlaneGeometry(w, hh), m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; sal.add(o); return o; };
    plano(60, 60, mat(c('piso'), { shininess: 12 }), 0, piso, 0, -Math.PI / 2);
    plano(40, 24, mat(c('pared'), { shininess: 2 }), 0, piso + 12, zp);
    const friso = new T.Mesh(new T.BoxGeometry(40, 1.6, 0.12), mat(c('friso'), { shininess: 25 })); friso.position.set(0, piso + 0.8, zp + 0.06); sal.add(friso);
    const listel = new T.Mesh(new T.BoxGeometry(40, 0.1, 0.16), mat(c('nogal'), { shininess: 40 })); listel.position.set(0, piso + 1.65, zp + 0.08); sal.add(listel);
    if (typeof document === 'undefined') return;
    // Los grabados: dibujos a pluma en sepia sobre papel (una tabla en columnas y un cilindro con su hélice).
    const grabado = tipo => {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
      const g = cv.getContext('2d');
      g.fillStyle = c('grabado'); g.fillRect(0, 0, 256, 192);
      g.strokeStyle = '#6b5a48'; g.lineWidth = 3;
      if (tipo === 'tabla') {
        for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) if ((i + j * 3) % 5 !== 2) g.strokeRect(34 + i * 27, 34 + j * 31, 22, 25);
      } else {
        g.beginPath(); g.ellipse(128, 38, 44, 10, 0, 0, Math.PI * 2); g.moveTo(84, 38); g.lineTo(84, 160); g.moveTo(172, 38); g.lineTo(172, 160); g.stroke();
        g.beginPath(); for (let t = 0; t <= 1; t += 0.005) { const a = t * Math.PI * 2 * 5; const x = 128 + 44 * Math.sin(a), y = 152 - t * 110; if (Math.cos(a) > 0) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
      }
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx;
    };
    for (const [x, tipo] of [[-3.4, 'tabla'], [3.4, 'helice']]) {
      const marco = new T.Mesh(new T.BoxGeometry(2.9, 2.25, 0.12), mat(c('friso'), { shininess: 50 })); marco.position.set(x, piso + 3.15, zp + 0.08); sal.add(marco);
      const lam = new T.Mesh(new T.PlaneGeometry(2.5, 1.85), new T.MeshBasicMaterial({ map: grabado(tipo) })); lam.position.set(x, piso + 3.15, zp + 0.15); sal.add(lam);
      const lampara = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.4, 12), mat(c('bronce'), { shininess: 90 })); lampara.rotation.z = Math.PI / 2; lampara.position.set(x, piso + 4.5, zp + 0.35); sal.add(lampara);
    }
    // El círculo de luz cálida sobre la pared, detrás de la vitrina.
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64), l = new T.Color(c('luz'));
    const rgb = `${Math.round(l.r * 255)},${Math.round(l.g * 255)},${Math.round(l.b * 255)}`;
    gr.addColorStop(0, `rgba(${rgb},0.85)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const tl = new T.CanvasTexture(cv); tl.colorSpace = T.SRGBColorSpace;
    const halo = plano(16, 9, new T.MeshBasicMaterial({ map: tl, transparent: true, depthWrite: false }), 0, piso + 3.6, zp + 0.02);
    halo.renderOrder = -1;
    if (!h.ahorro) {
      const foco = new T.PointLight(new T.Color('#ffe7c4'), 0.45, 0, 0);
      foco.position.set(0, 8, 3); sal.add(foco);
    }
  }

  // Lo que dice una carta: símbolo arriba y su número abajo (masa, o Z en naranja en la de hoy).
  function escribirCarta(x, c) {
    const clave = `${c.arriba}|${c.abajo}|${c.color}|${c.dePie}|${c.fantasma}`;
    if (x.texto === clave) return;
    x.texto = clave;
    const chico = c.arriba.length > 3;
    // Un hueco es una carta de luz: su «?» va grande y su masa predicha, en negrita.
    x.el.style.color = TINTA;
    x.el.innerHTML = `<b style="display:block;font-size:${c.fantasma ? 19 : chico ? 11 : c.dePie ? 13 : 15}px">${c.arriba}</b>`
      + `<span style="display:block;font-size:${c.fantasma ? 14 : c.dePie ? 10 : 11}px;font-weight:${c.color || c.fantasma ? 800 : 600};color:${c.color ? Z_EN_CARTA : 'inherit'}">${c.abajo}</span>`;
  }
  // Las cartas en foco llevan un marco de peltre y se levantan un poco; las demás, el texto un poco más suave. El color de
  // la cartulina no cambia: así el número Z, en naranja, se lee igual en todas (4,7:1).
  function pintarFoco(u, d, h) {
    for (const c of d.cartas) {
      const x = u.cartas.get(c.s);
      // Sin opacidad propia: así el rótulo de una carta tapada (detrás del tambor) se atenúa como todos (.tapado).
      x.el.dataset.foco = c.foco ? '1' : '';
      if (!c.fantasma) x.el.style.color = c.foco ? TINTA : '#5a4f66';
      // El hueco brilla: cartulina de luz, con un resplandor propio.
      const m = x.m.material, cl = h.oscuro() ? 1 : 0;
      m.color.set(c.fantasma ? OBJETO.fantasma[cl] : OBJETO.carta[cl]);
      if (m.emissive) m.emissive.set(c.fantasma ? '#a8823c' : '#000000');
    }
  }
  // Mostrar o esconder. Lo escondido sale también de la capa 0: el rayo que atenúa los rótulos tapados no mira la
  // visibilidad, y una regla escondida «tapaba» el rótulo de los huecos.
  function ver(o, si) {
    o.visible = si;
    o.traverse(x => x.layers.set(si ? 0 : 31));
  }
  // Lo propio de cada clasificación: aparece al llegar (listo) y se esconde al salir.
  function partes(u, d, listo) {
    u.reglas.forEach((r, i) => { ver(r.g, listo && d.reglas.length > 0); const R = d.reglas[i]; if (!R) return;
      r.g.position.set(0, 0, R.z); r.regla.scale.x = R.a - R.de + 0.5; r.regla.position.set((R.a + R.de) / 2, 0.03, 0);
      r.flecha.position.set(R.xMedia, 0.3, 0); r.marca.position.set(R.xReal, 0.07, 0);
      r.flecha.scale.setScalar(R.foco ? 1.3 : 1); });
    ver(u.cofre, !!d.cofre);
    if (d.cofre) u.cofre.position.set(d.cofre.x, 0, d.cofre.z);
    ver(u.vertical, listo && !!(d.helice && d.helice.vertical));
    if (d.helice && d.helice.vertical) { const th = rad(d.helice.vertical.grados), r = u.H.R + 0.24; u.vertical.position.set(r * Math.sin(th), u.helAlto / 2, r * Math.cos(th)); }
    ver(u.arco, listo && !!d.arco);
  }
  // En la hélice, el tambor gira (DUR.paso) hasta dejar al frente lo que se mira ahora.
  function alFrente(T, u, piv, h) {
    const meta = u.d.frente;
    if (Math.abs(grados(u.frente, meta, 1) - u.frente) < 1e-6) return;
    if (u.giroFrente) u.giroFrente.parar();
    const f0 = u.frente;
    u.giroFrente = A().transicion({ x: 0 }, { x: 1 }, A().DUR.paso, 'trasladar', v => { u.frente = grados(f0, meta, v.x); colocar(T, u, piv, h); h.pedir(); },
      () => { u.giroFrente = null; u.frente = meta; });
  }
  // Pone cada carta en su pose y cada rótulo sobre su objeto (en coordenadas del grupo: con el giro y la altura del pivote).
  function colocar(T, u, piv, h) {
    const d = u.d;
    piv.rotation.y = rad(d.giro || 0);
    // El tambor y las cartas que van en él giran juntos (frente): lo que se mira queda adelante; la vitrina no gira.
    u.hel.rotation.y = rad(u.frente || 0);
    const enTambor = (x, z, k) => { const f = rad((u.frente || 0) * k); return [x * Math.cos(f) + z * Math.sin(f), -x * Math.sin(f) + z * Math.cos(f), f]; };
    piv.updateMatrix();
    const enGrupo = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(piv.matrix);
    const porS = new Map(d.cartas.map(c => [c.s, c]));
    // Un marco que no va se guarda diminuto y lejos (una escala 0 deja la matriz sin inversa y engaña al rayo de los rótulos).
    const m4 = new T.Matrix4(), cero = new T.Matrix4().makeTranslation(0, -40, 0).multiply(new T.Matrix4().makeScale(1e-4, 1e-4, 1e-4));
    let k = 0;
    for (const [s, x] of u.cartas) {
      const p = x.pose, [px, pz, f] = enTambor(p.x, p.z, p.hel || 0);
      // En la hélice, las cartas de los costados se vuelven un poco hacia el frente (las de atrás no): así se leen sin
      // dejar de estar sobre la línea.
      let yaw = p.yaw + f;
      if (p.hel > 0.01) {
        let a = Math.atan2(Math.sin(yaw), Math.cos(yaw));
        const w = 0.2 + 0.8 * Math.min(1, Math.max(0, (Math.abs(a) - rad(100)) / rad(50)));
        yaw = yaw + (a * w - a) * p.hel;
      }
      x.g.position.set(px, p.y, pz); x.g.rotation.set(p.rx, yaw, 0); x.g.scale.setScalar(Math.max(0.001, p.s));
      ver(x.g, p.op > 0.02 && p.s > 0.01);
      const m = x.m.material, op = Math.min(1, p.op);
      m.opacity = op; m.depthWrite = op > 0.9;
      // El rótulo, sobre la cara de la carta (un poco hacia afuera de su cara).
      const n = new T.Vector3(0, 0, 0.07).applyEuler(x.g.rotation);
      h.moverEtiqueta(x.el, enGrupo(px + n.x, p.y + n.y, pz + n.z));
      x.el.style.visibility = x.g.visible && p.op > 0.3 ? '' : 'hidden';
      const c = porS.get(s);
      x.g.updateMatrix();
      u.bordes.setMatrixAt(k, p.hel > 0.5 && x.g.visible && !(c && c.foco) ? m4.copy(x.g.matrix) : cero);
      u.marcos.setMatrixAt(k++, c && (c.foco || (c.fantasma && u.listo)) && x.g.visible && p.op > 0.6 ? m4.copy(x.g.matrix) : cero);
    }
    u.marcos.instanceMatrix.needsUpdate = true; u.bordes.instanceMatrix.needsUpdate = true;
    // La placa y el límite.
    h.moverEtiqueta(u.placa, enGrupo(u.placaPos.x, u.placaPos.y, u.placaPos.z), d.placa);
    h.moverEtiqueta(u.limite, enGrupo(d.limitePos.x, d.limitePos.y, d.limitePos.z), d.limite);
    u.limite.style.visibility = u.listo ? '' : 'hidden';
    // El arco del Te al I.
    if (d.arco) { const a = porS.get(d.arco.de), b = porS.get(d.arco.a); u.arco.position.set((a.x + b.x) / 2, 0.12, a.z - 0.5); u.arco.rotation.set(0, 0, 0); }
    // Encabezados y filas.
    u.enc.forEach((el, i) => { const x = d.encabezados[i]; el.style.visibility = x && u.listo ? '' : 'hidden'; if (!x) return;
      h.moverEtiqueta(el, enGrupo(x.x, 0.1, x.z), x.texto); el.style.outline = x.foco ? '2px solid currentColor' : ''; });
    u.fil.forEach((el, i) => { const x = d.filas[i]; el.style.visibility = x && u.listo ? '' : 'hidden'; if (!x) return; h.moverEtiqueta(el, enGrupo(x.x, 0.1, x.z), x.texto); });
    u.rot.forEach((el, i) => {
      const x = d.rotulos[i]; el.style.visibility = x && u.listo ? '' : 'hidden'; if (!x) return;
      el.className = el.className.replace(/ ?var c-[a-z]/g, '') + (x.color ? ` var ${x.color}` : '');
      const [rx, rz] = enTambor(x.x, x.z, x.tambor ? 1 : 0);
      h.moverEtiqueta(el, enGrupo(rx, x.y, rz), x.texto);
    });
    u.suelto.style.visibility = d.suelto && u.listo ? '' : 'hidden';
    if (d.suelto) h.moverEtiqueta(u.suelto, enGrupo(d.suelto.x, 0.1, d.suelto.z), d.suelto.texto);
  }

  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-clasificaciones-3d', dibujar, alt, montar, plano, forma: SPEC.forma, OBJETO, COLOR, SPEC };
});
