/*
 * Pieza «quim-relieve-3d» (Mesa 6, 17 dic 2026; docs/3d.md): la tabla periódica como maqueta de museo. Sobre un
 * pedestal de nogal con su tablero de madera clara, cada elemento representativo (grupos 1, 2 y 13 a 18; periodos 1 a
 * 5) tiene su casilla de marfil y, encima, una columna cuya altura es la propiedad elegida. Al cambiar de propiedad, las
 * columnas bajan y vuelven a subir en una ola que recorre la tabla en el sentido en que crece la propiedad; al llegar,
 * un anillo de bronce cae sobre la más alta y las flechas del borde del tablero dicen hacia dónde crece. Va sobre la
 * base común nucleo/kit/vivo3d.js, con la atmósfera de las mesas (ambiente: 'mesa', docs/3d.md §7).
 *
 * Afirmación de la figura: la altura de cada columna es proporcional al valor de la propiedad (el cero es la casilla);
 * un aro hueco sobre la casilla dice «sin valor» (la EN de los gases nobles, la AE de los que no forman anión estable).
 * Los valores, las alturas, la ola, el foco de cada caso, los rótulos y las excepciones los calcula
 * nucleo/tendencias3d.js (regla 1); la pieza solo los dibuja. Girar no cambia nada.
 *
 * datos = escena de Tendencias3D ({ prop, caso, columnas, rotulos, pares, campeon, crece, hmax, placa, alt }) + { giro }
 * Colores (regla 4): las columnas, sus rótulos, la placa y las flechas, con el color de la propiedad (radio c-i, energía
 * c-h, EN c-f: los de la unidad); el puente de una excepción, en tinta; la madera, el marfil y el bronce son colores
 * propios de la maqueta (OBJETO), a ΔE00 ≥ 20 de los tres (lo comprueba la prueba).
 * Animación (docs/3d.md §6 y §7): forma() es fija; mover gira el pedestal, lanza la ola cuando cambian las alturas
 * (Kit.ambiente3d.transicion, con h.pedir), atenúa lo que no está en foco y hace latir lo que entra en foco. La altura
 * final es siempre la del motor: la ola solo lleva de la altura anterior a la nueva.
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
  // Colores propios de la maqueta (no son variables), en claro y en oscuro.
  const OBJETO = { nogal: ['#5e3f2a', '#6e4b33'], arce: ['#cdb089', '#a98d68'], marfilS: ['#f3e7d2', '#d9ccb6'], marfilP: ['#ebe5dc', '#cfc8bd'],
    noble: ['#dcd5de', '#bdb5c0'], bronce: ['#b08a3e', '#c9a255'] };
  const COLOR = { 'c-i': ['#07746e', '#3dcdc3'], 'c-h': ['#c02a5c', '#f17384'], 'c-f': ['#6b3dbd', '#ab8cf2'] };
  // ATRAS: la columna va un poco hacia el fondo de su casilla, y el símbolo, impreso en el borde de adelante (tinta sobre marfil).
  const ATRAS = 0.16;
  const W = 8, PROF = 5 * 1.12;                 // ancho y fondo de la tabla (8 grupos × S, 5 periodos × SZ)
  const vistaDe = () => ({ giro: -8, inclinacion: 64 });
  const colorDe = (d, oscuro) => COLOR[d.prop.color][oscuro ? 1 : 0];

  function alt(d) { return d.alt; }

  // ---------- Respaldo plano: la maqueta en perspectiva caballera ----------
  function plano(d) {
    const Wp = 340, Hp = 270, E = 30, g = rad(d.giro || 0);
    // Gira en el plano (x, z) y proyecta: x a la derecha, la profundidad sube un poco y a la derecha.
    const p2 = (x, y, z) => { const xr = x * Math.cos(g) + z * Math.sin(g), zr = -x * Math.sin(g) + z * Math.cos(g);
      return [Wp / 2 + xr * E - zr * E * 0.35, Hp * 0.64 - y * E * 0.95 + zr * E * 0.42, zr]; };
    const cols = d.columnas.map(c => ({ c, base: p2(c.x, 0, c.z), tope: c.h === null ? null : p2(c.x, c.h, c.z) }))
      .sort((a, b) => a.base[2] - b.base[2]);
    return { Wp, Hp, cols, p2 };
  }
  function dibujar(d) {
    const pl = plano(d), k = x => Math.round(x * 10) / 10, col = `var(--${d.prop.color}, ${COLOR[d.prop.color][0]})`;
    const casillas = [], barras = [];
    for (const { c, base, tope } of pl.cols) {
      casillas.push(`<rect x="${k(base[0] - 12)}" y="${k(base[1] - 5)}" width="24" height="10" rx="2" fill="${c.noble ? OBJETO.noble[0] : c.bloque === 's' ? OBJETO.marfilS[0] : OBJETO.marfilP[0]}" stroke="currentColor" stroke-opacity="0.25"/><text x="${k(base[0])}" y="${k(base[1] + 13)}" font-size="9" font-weight="700" fill="#2d2340" text-anchor="middle" class="kit-simbolo">${c.s}</text>`);
      if (tope === null) { barras.push(`<circle cx="${k(base[0])}" cy="${k(base[1])}" r="5" fill="none" stroke="currentColor" stroke-opacity="0.5" class="kit-sin-valor"/>`); continue; }
      const alto = Math.max(0.5, base[1] - tope[1]);
      barras.push(`<rect x="${k(base[0] - 8)}" y="${k(tope[1])}" width="16" height="${k(alto)}" fill="${col}" fill-opacity="${c.foco ? 0.92 : 0.25}" class="kit-columna${c.foco ? ' kit-foco' : ''}"/>`);
    }
    const rot = d.rotulos.map(r => { const c = pl.cols.find(x => x.c.Z === r.Z); const t = c.tope || c.base;
      return `<text x="${k(t[0])}" y="${k(t[1] - 8)}" font-size="13" font-weight="700" fill="${col}" text-anchor="middle">${r.texto}</text>`; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.Wp} ${pl.Hp}" width="${pl.Wp}" height="${pl.Hp}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">`
      + `<g class="kit-casillas">${casillas.join('')}</g><g class="kit-columnas">${barras.join('')}</g><g class="kit-rotulos">${rot}`
      + `<text x="${pl.Wp / 2}" y="${pl.Hp - 8}" font-size="14" font-weight="700" fill="${col}" text-anchor="middle">${d.placa}</text></g></svg>`;
  }

  // ---------- En vivo ----------
  const A = () => Kit.ambiente3d;
  const llegar = x => (A() && A().curvas ? A().curvas.llegar(x) : 1 - (1 - x) * (1 - x));
  const OLA = 520, SUBIDA = 620;              // ms: cuándo empieza la última columna y cuánto tarda cada una
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: () => vistaDe(),
    clave: () => 'maqueta',
    distancia: 20,
    forma: () => 'maqueta',
    tocar(o) {
      const u = o && o.userData;
      return u && u.dice ? u.dice() : '';
    },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv) return false;
      const u = piv.userData;
      u.d = d;
      piv.rotation.y = rad(d.giro || 0);
      const color = new T.Color(h.varCss(`--${d.prop.color}`, colorDe(d, h.oscuro())));
      const cambioProp = u.p !== d.prop.id;
      u.p = d.prop.id;
      // Color de la propiedad en columnas, flechas y rótulos.
      // Un poco de luz propia, del mismo color: las caras en sombra no se vuelven negras (sobre todo en tema oscuro).
      const propia = color.clone().multiplyScalar(0.22);
      for (const c of u.cols.values()) { c.m.material.color.copy(color); if (c.m.material.emissive) c.m.material.emissive.copy(propia); }
      for (const f of u.flechas) f.g.traverse(o => { if (o.material) o.material.color.copy(color); });
      for (const el of [u.placa, ...u.flechas.map(f => f.el).filter(Boolean), ...u.rot.map(r => r.el)]) el.className = el.className.replace(/\bc-[a-z]\b/, d.prop.color);
      // Foco: lo que no está en foco queda tenue; lo que entra en foco late (si no hay ola en curso).
      const focoAntes = u.foco || new Set(), foco = new Set(d.columnas.filter(c => c.foco).map(c => c.Z));
      for (const c of d.columnas) {
        const x = u.cols.get(c.Z), m = x.m.material, op = c.foco ? 1 : 0.2;
        if (m.transparent !== op < 1) m.needsUpdate = true;
        m.opacity = op; m.transparent = op < 1; m.depthWrite = op >= 1;
      }
      u.foco = foco;
      // Alturas: si cambian, la ola lleva de las de ahora a las nuevas.
      const nuevas = new Map(d.columnas.map(c => [c.Z, c.h === null ? 0 : c.h]));
      const cambia = [...nuevas].some(([z, v]) => Math.abs((u.meta.get(z) || 0) - v) > 1e-9);
      if (cambia) {
        if (u.ola) u.ola.parar();
        const de = new Map(u.cur), ola = new Map(d.columnas.map(c => [c.Z, c.ola]));
        u.meta = nuevas; u.corona.visible = false; u.listo = false;
        for (const f of u.flechas) f.g.scale.setScalar(0.001);
        const total = OLA + SUBIDA;
        const paso = v => {
          for (const [z, meta] of nuevas) {
            const x = Math.max(0, Math.min(1, (v.x * total - ola.get(z) * OLA) / SUBIDA));
            u.cur.set(z, de.get(z) + (meta - de.get(z)) * llegar(x));
          }
          colocar(T, u, h); h.pedir && h.pedir();
        };
        const fin = () => {
          u.ola = null;
          // El anillo cae sobre la más alta y las flechas aparecen: así se lee hacia dónde crece.
          const top = u.cols.get(u.d.campeon);
          u.corona.visible = true;
          A().transicion({ y: 1.2, s: 0 }, { y: 0, s: 1 }, A().DUR.largo, 'llegar', w => {
            u.caida = w.y; for (const f of u.flechas) f.g.scale.setScalar(Math.max(0.001, w.s));
            colocar(T, u, h); h.pedir && h.pedir();
          }, () => { u.listo = true; colocar(T, u, h); h.pedir && h.pedir(); A().pulso(top.m); for (const z of u.foco) if (u.foco.size < 34) A().pulso(u.cols.get(z).m); });
        };
        u.ola = A().transicion({ x: 0 }, { x: 1 }, total, 'lineal', paso, fin);
      } else if (u.listo && !cambioProp) {
        for (const z of foco) if (!focoAntes.has(z) && foco.size < 34) A().pulso(u.cols.get(z).m);
      }
      colocar(T, u, h);
      return true;
    },
    construir(T, caja, d, e, h) {
      const osc = h.oscuro() ? 1 : 0, c = n => OBJETO[n][osc];
      const mat = (color, extra) => h.material(color, Object.assign({ transparent: false }, extra || {}));
      const piv = new T.Group(); caja.add(piv); piv.rotation.y = rad(d.giro || 0);
      const u = piv.userData = { pivote: true, cols: new Map(), cur: new Map(), meta: new Map(), flechas: [], rot: [], simbolos: [], d, p: null, caida: 0, listo: false };
      // El pedestal de nogal, con su zócalo, y el tablero de arce encima (la tabla queda a y = 0).
      const zocalo = new T.Mesh(new T.BoxGeometry(W + 1.9, 0.22, PROF + 1.9), mat(c('nogal')));
      zocalo.position.y = -1.03; piv.add(zocalo);
      const pedestal = new T.Mesh(new T.BoxGeometry(W + 1.5, 0.82, PROF + 1.5), mat(c('nogal')));
      pedestal.position.y = -0.53; piv.add(pedestal);
      const tablero = new T.Mesh(new T.BoxGeometry(W + 1.1, 0.12, PROF + 1.1), mat(c('arce')));
      tablero.position.y = -0.06; piv.add(tablero);
      // Un filete de bronce al frente del tablero.
      const filete = new T.Mesh(new T.BoxGeometry(W + 1.12, 0.05, 0.04), mat(c('bronce'), { shininess: 60 }));
      filete.position.set(0, -0.02, PROF / 2 + 0.56); piv.add(filete);
      // La placa de bronce al frente del pedestal: lleva el nombre de la propiedad.
      const placa = new T.Mesh(new T.BoxGeometry(4.4, 0.42, 0.05), mat(c('bronce'), { shininess: 60 }));
      placa.position.set(0, -0.62, PROF / 2 + 0.78); piv.add(placa);
      // El nombre va como pie de la figura, delante de la maqueta y sin girar con ella (22 dic 2026): a la altura de la
      // placa lo pisaba «crece» a 360 px, porque el rótulo es más ancho que la placa, y al girar se cruzaban.
      u.placaPos = new T.Vector3(0, -1.2, PROF / 2 + 3.6);
      u.placa = h.etiqueta(u.placaPos.clone(), d.placa, { color: d.prop.color });
      // Las casillas de marfil (una malla con 34 copias): un tono para el bloque s, otro para el p y otro para los nobles.
      const casillas = new T.InstancedMesh(new T.BoxGeometry(0.9, 0.06, 1.0), mat('#ffffff'), d.columnas.length);
      const m4 = new T.Matrix4();
      d.columnas.forEach((col, i) => {
        m4.makeTranslation(col.x, 0.03, col.z); casillas.setMatrixAt(i, m4);
        casillas.setColorAt(i, new T.Color(c(col.noble ? 'noble' : col.bloque === 's' ? 'marfilS' : 'marfilP')));
      });
      piv.add(casillas);
      // Aros «sin valor» (una malla con 34 copias; se esconden con escala 0).
      u.aros = new T.InstancedMesh(new T.TorusGeometry(0.2, 0.035, 8, h.ahorro ? 16 : 24).rotateX(Math.PI / 2), mat(h.varCss('--ink', '#2d2340')), d.columnas.length);
      piv.add(u.aros);
      // Las columnas: una por elemento, con la base en la casilla; la altura es su escala en y.
      const geo = new T.BoxGeometry(0.52, 1, 0.52).translate(0, 0.5, 0);
      const color = h.varCss(`--${d.prop.color}`, colorDe(d, osc));
      const tocables = [];
      d.columnas.forEach((col, i) => {
        const m = new T.Mesh(geo, h.material(color, { transparent: false, shininess: 50 }));
        m.position.set(col.x, 0.06, col.z - ATRAS); m.scale.y = 0.001; piv.add(m);
        m.userData.dice = () => { const x = u.d.columnas.find(cc => cc.Z === col.Z); return x ? `${x.nombre}: ${x.texto}` : ''; };
        u.cols.set(col.Z, { m, i, x: col.x, z: col.z - ATRAS }); u.cur.set(col.Z, 0); tocables.push(m);
      });
      // El anillo de bronce que cae sobre la más alta.
      u.corona = new T.Mesh(new T.TorusGeometry(0.42, 0.07, 10, h.ahorro ? 18 : 32).rotateX(Math.PI / 2), mat(c('bronce'), { shininess: 80 }));
      u.corona.visible = false; piv.add(u.corona);
      // Los puentes de las excepciones (en tinta), de la cima de uno a la del otro.
      const tinta = h.varCss('--ink', '#2d2340');
      u.puentes = [0, 1].map(() => { const b = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 10), mat(tinta)); b.visible = false; piv.add(b); return b; });
      // Las flechas del borde del tablero: a lo largo del periodo (adelante) y del grupo (a la izquierda).
      const flecha = (eje, pos) => {
        const g = new T.Group(), largo = eje === 'x' ? 3.4 : 3.0;
        const de = new T.Vector3(-largo / 2, 0, 0), a = new T.Vector3(largo / 2, 0, 0);
        g.add(h.flecha(de, a, 0.06, color));
        const brazo = new T.Group(); brazo.add(g); brazo.position.copy(pos);
        if (eje === 'z') brazo.rotation.y = -Math.PI / 2;
        piv.add(brazo);
        // Solo la flecha del periodo lleva «crece»: la del grupo, del mismo color y forma, se lee igual sin tapar columnas.
        const el = eje === 'x' ? h.etiqueta(pos.clone(), 'crece', { color: d.prop.color }) : null;
        u.flechas.push({ g, brazo, el, eje, largo, pos });
      };
      flecha('x', new T.Vector3(0, 0.04, PROF / 2 + 0.36));
      flecha('z', new T.Vector3(W / 2 + 0.36, 0.04, 0));
      // El símbolo de cada elemento, impreso al frente de su casilla: texto real (rótulo HTML) en tinta oscura sobre el
      // marfil, sin fondo propio, en los dos temas (la casilla es clara también en oscuro).
      for (const col of d.columnas) {
        const el = h.etiqueta(new T.Vector3(col.x, 0.1, col.z + 0.33), col.s);
        // Siempre legible: si una columna de adelante lo tapa, se sigue leyendo (opacidad 1 y un halo de marfil).
        Object.assign(el.style, { background: 'transparent', boxShadow: 'none', padding: '0', fontSize: '11px', color: '#2d2340', fontWeight: '700',
          opacity: '1', textShadow: '0 0 2px #f3e7d2, 0 0 3px #f3e7d2' });
        el.classList.add('kit-simbolo');
        u.simbolos.push({ el, pos: new T.Vector3(col.x, 0.1, col.z + 0.33) });
      }
      // Rótulos de las columnas (hasta cuatro): el número de la lectura sobre su columna.
      for (let i = 0; i < 4; i++) u.rot.push({ el: h.etiqueta(new T.Vector3(), '', { color: d.prop.color }) });
      SPEC.mover(T, caja, d, e, h);
      return { tocables, aria: alt(d) };
    },
  };

  // Pone cada cosa donde va según las alturas de ahora (u.cur) y el caso (u.d).
  function colocar(T, u, h) {
    const d = u.d, Y = new T.Vector3(0, 1, 0), a = rad(d.giro || 0), m4 = new T.Matrix4(), cero = new T.Matrix4().makeScale(0, 0, 0);
    const porZ = new Map(d.columnas.map(c => [c.Z, c]));
    for (const [z, x] of u.cols) {
      const hh = u.cur.get(z);
      x.m.scale.y = Math.max(0.001, hh); x.m.visible = hh > 0.002;
      const c = porZ.get(z);
      if (c.h === null) { m4.makeTranslation(x.x, 0.08, x.z); u.aros.setMatrixAt(x.i, m4); } else u.aros.setMatrixAt(x.i, cero);
    }
    u.aros.instanceMatrix.needsUpdate = true;
    const cima = z => { const x = u.cols.get(z); return new T.Vector3(x.x, 0.06 + u.cur.get(z), x.z); };
    // El anillo, sobre la más alta (cae desde 1,2 arriba).
    const top = cima(d.campeon); u.corona.position.set(top.x, top.y + 0.08 + (u.caida || 0), top.z);
    // Los puentes de las excepciones.
    u.puentes.forEach((b, i) => {
      const par = d.pares[i];
      b.visible = !!par && u.listo !== false && !u.ola;
      if (!par) return;
      const p = cima(par.a).add(new T.Vector3(0, 0.12, 0)), q = cima(par.b).add(new T.Vector3(0, 0.12, 0)), v = q.clone().sub(p);
      b.position.copy(p).addScaledVector(v, 0.5); b.scale.set(1, v.length(), 1);
      b.quaternion.setFromUnitVectors(Y, v.clone().normalize());
    });
    // Flechas: hacia donde crece (derecha o izquierda en x; abajo = hacia adelante en z).
    for (const f of u.flechas) {
      const vuelta = f.eje === 'x' ? (d.crece.periodo === 'derecha' ? 0 : Math.PI) : (d.crece.grupo === 'abajo' ? 0 : Math.PI);
      f.g.rotation.y = vuelta;
      // «crece» va a la izquierda de la flecha, sobre el filete (la punta dice hacia dónde; así no tapa símbolos ni la placa).
      const cola = f.eje === 'x' ? -(f.largo / 2 + 0.75) : 0;   // siempre a la izquierda: a la derecha pisa la placa
      const pos = f.pos.clone().add(f.eje === 'x' ? new T.Vector3(cola, -0.1, 0.5) : new T.Vector3(0.95, 0.2, 0));   // delante del canto: no pisa los símbolos de la fila 5
      if (!f.el) continue;
      f.el.style.visibility = f.g.scale.x > 0.6 ? '' : 'hidden';
      h.moverEtiqueta(f.el, pos.applyAxisAngle(Y, a));
    }
    h.moverEtiqueta(u.placa, u.placaPos.clone(), d.placa);
    for (const x of u.simbolos) h.moverEtiqueta(x.el, x.pos.clone().applyAxisAngle(Y, a));
    u.rot.forEach((r, i) => {
      const x = d.rotulos[i];
      r.el.style.visibility = x ? '' : 'hidden';
      if (!x) return;
      // Dos rótulos se apartan cada uno hacia su lado (22 dic 2026; a 360 px se pisaban «N EI 1402» con «O EI 1314»,
      // «F −328» con «Cl −349» y «Na 496 kJ/mol» con «Cl 1251 kJ/mol»): en las excepciones, que son vecinos, 1,6
      // casillas; en dos de la misma fila, media casilla hacia afuera.
      const dos = d.rotulos.length === 2, A = dos && porZ.get(d.rotulos[0].Z), B = dos && porZ.get(d.rotulos[1].Z);
      const lado = !dos ? 0 : d.caso === 'excepciones' ? (i === 0 ? -1.6 : 1.6) : A.periodo === B.periodo ? ((A.col < B.col) === (i === 0) ? -0.5 : 0.5) : 0;
      h.moverEtiqueta(r.el, cima(x.Z).add(new T.Vector3(lado, x.Z === d.campeon ? 0.95 : 0.42, 0)).applyAxisAngle(Y, a), x.texto);
    });
  }

  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);
  return { id: 'quim-relieve-3d', dibujar, alt, montar, plano, forma: SPEC.forma, OBJETO, COLOR, SPEC };
});
