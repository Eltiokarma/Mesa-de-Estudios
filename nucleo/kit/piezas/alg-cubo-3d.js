/*
 * Pieza «alg-cubo-3d» (15 nov 2026, ronda 4 del 3D, docs/3d.md): el cubo de arista a + b que se abre en sus ocho
 * piezas, y se gira con el dedo. Sirve a dos unidades: productos notables ((a + b)³ = a³ + 3a²b + 3ab² + b³) y
 * binomio de Newton (los coeficientes 1, 3, 3, 1 cuentan cuántas piezas de cada tipo hay).
 *
 * Afirmación de la figura: (a + b)³ no es a³ + b³; entre los dos cubos de las esquinas hay seis bloques, tres a²b y
 * tres ab². Las piezas, su lugar al abrirse y sus volúmenes los calcula plantillas/cuadrado-crece/motor.js
 * (piezasCubo, con pruebas): la pieza solo dibuja (regla 1). Girar no cambia el cubo.
 *
 * datos = {
 *   a, b:   largos (positivos),
 *   abrir:  de 0 (cubo cerrado) a 1 (las piezas separadas),
 *   solo:   null | 'a3' | 'a2b' | 'ab2' | 'b3'   // deja a la vista un tipo de pieza; las otras quedan tenues
 *   vista:  { giro, inclinacion },                // opcional; sin ella, 35° y 25°
 *   colores: { a3, a2b, ab2, b3 },                // opcional: el color de cada tipo ('c-o'…, o 'ink' para la tinta)
 *   alt,
 * }
 * Colores (regla 4, los de la unidad): por defecto a y a³ en c-o, b y b³ en c-i, a²b en c-d, ab² en c-f. Una unidad con
 * otra paleta los da en datos.colores (Productos notables, 18 nov: a²b violeta y ab² en tinta, sin verde junto al naranja).
 *
 * Respaldo (dibujar): las piezas proyectadas en el plano desde datos.vista, de atrás hacia adelante. Se usa mientras
 * carga three.js, sin WebGL 2, en Node (pruebas) y en las miniaturas de la colección.
 *
 * Mesa 2.0 (17 dic 2026), «Arma y desarma»: con datos.caso, la pieza dibuja los bloques de nucleo/notables3d.js en vez
 * del cubo de siempre. Cinco productos notables ((a + b)², (a − b)², (a + b)(a − b), (a + b)³ y a³ − b³), cada término
 * un bloque de su color, que se separan y se vuelven a armar con t (animación automática: forma y mover, sin rearmar).
 *   datos = { caso, a, b, t (0 a 1), vista?, alt? }
 * Sin datos.caso, todo sigue como antes (la mesa «El cubo que se abre»).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  // El motor se busca al usarlo: en la app, las piezas y los motores de «requiere» cargan en paralelo.
  const M = nodo ? require('../../../plantillas/cuadrado-crece/motor.js') : null;
  const N = nodo ? require('../../notables3d.js') : null;
  const api = fabrica(Kit, () => M || root.MotorCuadrado, () => N || root.Notables3D);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, motor, notables) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const f = (n, d = 2) => Kit.formatear(n, d);
  const E = 0.5;                       // unidades de la escena por unidad de largo: a + b = 8 mide 4
  const HUECO = 1.4;                   // separación total entre capas con abrir = 1, en unidades de largo
  const COLOR = { a3: 'c-o', a2b: 'c-d', ab2: 'c-f', b3: 'c-i' };
  const NOMBRE = { a3: 'a³', a2b: 'a²b', ab2: 'ab²', b3: 'b³' };
  const LADO = ['de ancho', 'de fondo', 'de alto'];
  const vistaDe = d => d.vista || { giro: 35, inclinacion: 25 };
  const colorDe = (d, tipo) => (d.colores && d.colores[tipo]) || COLOR[tipo];
  const varDe = c => (c === 'ink' ? '--ink' : `--${c}`);
  const cubo = d => motor().piezasCubo({ a: d.a, b: d.b, hueco: HUECO, f: d.abrir || 0 });
  // Cuántas piezas hay de cada tipo y cuánto mide cada una: lo que el motor arma, contado.
  function cuenta(d) {
    const c = cubo(d), t = {};
    for (const p of c.piezas) { t[p.tipo] = t[p.tipo] || { n: 0, volumen: p.volumen }; t[p.tipo].n++; }
    return { arista: c.arista, volumen: c.volumen, suma: c.sumaPiezas, tipos: t };
  }
  // Motor (x, y, z con z hacia arriba) → escena (x, alto, fondo), centrada y a escala.
  const escena = (d, x, y, z) => { const m = (d.a + d.b) / 2; return [(x - m) * E, (z - m) * E, (y - m) * E]; };
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }
  // Qué lados de una pieza miden b: una pieza a²b eligió b en uno de los tres lados (eso cuenta el coeficiente 3).
  const ladosB = p => [p.i, p.j, p.k].map((s, n) => (s ? LADO[n] : null)).filter(Boolean);
  const dice = (d, p) => {
    const lb = ladosB(p);
    return `Pieza ${NOMBRE[p.tipo]}: ${f(p.w)} · ${f(p.p)} · ${f(p.h)} = ${f(p.volumen)}.${lb.length && lb.length < 3 ? ` Mide b ${lb.join(' y ')}.` : ''}`;
  };

  function alt(d) {
    if (d.alt) return d.alt;
    if (d.caso) return altCaso(d);
    const c = cuenta(d), t = c.tipos, abierto = (d.abrir || 0) > 0 ? 'abierto en sus ocho piezas' : 'cerrado, con sus ocho piezas';
    const parte = k => (t[k] ? `${t[k].n === 1 ? `${NOMBRE[k]} = ${f(t[k].volumen)}` : `${t[k].n === 3 ? 'tres' : t[k].n} ${NOMBRE[k]} de ${f(t[k].volumen)}`}` : '');
    const solo = d.solo && t[d.solo] ? ` A la vista, solo ${t[d.solo].n === 1 ? 'la pieza' : `las ${t[d.solo].n} piezas`} ${NOMBRE[d.solo]}.` : '';
    return `Cubo de arista ${f(d.a)} + ${f(d.b)} = ${f(c.arista)}, ${abierto}: ${['a3', 'a2b', 'ab2'].map(parte).join(', ')} y ${parte('b3')}; suman ${f(c.suma)}.${solo}`;
  }

  // ---------- Respaldo plano: cada pieza con sus caras visibles, de atrás hacia adelante ----------
  const CARAS = [  // índices de esquina (bit 0: x, bit 1: alto, bit 2: fondo) y normal en la escena
    { v: [1, 3, 7, 5], n: [1, 0, 0] }, { v: [0, 4, 6, 2], n: [-1, 0, 0] },
    { v: [2, 6, 7, 3], n: [0, 1, 0] }, { v: [0, 1, 5, 4], n: [0, -1, 0] },
    { v: [4, 5, 7, 6], n: [0, 0, 1] }, { v: [0, 2, 3, 1], n: [0, 0, -1] },
  ];
  const TONO = [0.62, 0.62, 0.85, 0.4, 0.5, 0.5];   // cara de arriba más clara: el volumen se lee sin luz
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, c = cubo(d), PX = 220 / Math.max(4, (c.arista + HUECO) * E * 1.9);
    const p2 = q => { const g = girar(q, v.giro, v.inclinacion); return [W / 2 + g[0] * PX, H / 2 - g[1] * PX, g[2]]; };
    const piezas = c.piezas.map(p => {
      const esq = [];
      for (let k = 0; k < 8; k++) esq.push(escena(d, p.x + (k & 1 ? p.w : 0), p.y + (k & 4 ? p.p : 0), p.z + (k & 2 ? p.h : 0)));
      const centro = girar(escena(d, p.x + p.w / 2, p.y + p.p / 2, p.z + p.h / 2), v.giro, v.inclinacion);
      const caras = CARAS.map((cara, n) => ({ n, puntos: cara.v.map(k => p2(esq[k])), ve: girar(cara.n, v.giro, v.inclinacion)[2] > 1e-9 })).filter(x => x.ve);
      return { tipo: p.tipo, volumen: p.volumen, prof: centro[2], caras, tenue: !!d.solo && d.solo !== p.tipo };
    }).sort((x, y) => x.prof - y.prof);
    return { piezas, W, H };
  }
  function dibujar(d) {
    if (d.caso) return dibujarCaso(d);
    const pl = plano(d), n = x => Math.round(x * 100) / 100;
    const cuerpo = pl.piezas.map(p => p.caras.map(c => `<polygon points="${c.puntos.map(q => `${n(q[0])},${n(q[1])}`).join(' ')}" fill="var(${varDe(colorDe(d, p.tipo))})" fill-opacity="${p.tenue ? 0.08 : TONO[c.n]}" stroke="currentColor" stroke-opacity="${p.tenue ? 0.25 : 0.8}" stroke-width="1.2" stroke-linejoin="round"/>`).join('')).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit"><g class="kit-piezas">${cuerpo}</g></svg>`;
  }


  // ---------- Mesa 2.0: los bloques de un producto notable (nucleo/notables3d.js) ----------
  const NOMBRE_T = { a2: 'a²', ab: 'ab', b2: 'b²', r: '(a − b)²', a3: 'a³', a2b: 'a²b', ab2: 'ab²', b3: 'b³' };
  const DICE_ID = { fija: 'Parte de a²', movil: 'Parte de a²: la tira que gira', hueco: 'Esquina b², la que se quita', esq: null, marco: null };
  const escenaDe = d => notables().escena(d.caso, d.a, d.b, d.t || 0);
  // Encuadre de cada caso: distancia = base + factor · alcance (en la escena). Las losas de área se ven de arriba y caben
  // más cerca; el cubo abierto necesita más aire; a³ − b³ es ancho pero bajo.
  const CERCA = { suma2: [2, 1.2], resta2: [2, 1.2], sxd: [2, 1.2], cubo: [3, 1.65], difcubos: [2.5, 1.25] };
  const vistaCaso = d => d.vista || (notables().caso(d.caso).dim === 2 ? { giro: 20, inclinacion: 42 } : { giro: 35, inclinacion: 25 });
  const centroDe = e => [0, 1, 2].map(k => (e.caja.lo[k] + e.caja.hi[k]) / 2);
  // Motor (x, y hacia el frente, z arriba) → escena (x, alto, fondo hacia la cámara), centrada y a escala.
  const enEscena = (c, p) => [(p[0] - c[0]) * E, (p[2] - c[2]) * E, (p[1] - c[1]) * E];
  function altCaso(d) {
    const e = escenaDe(d), N = notables(), v = N.valores(d.caso, d.a, d.b), t = v.terminos, a = e.a, b = e.b;
    const dos = N.caso(d.caso).dim === 2, est = e.u <= 0 ? 'Armado.' : e.u >= 1 ? 'Desarmado.' : 'Las piezas se están moviendo.';
    const cuerpo = {
      suma2: () => `losa de lado ${f(a + b)} en cuatro baldosas: a² = ${f(t.a2)}, dos ab de ${f(a * b)} y b² = ${f(t.b2)}; suman ${f(v.izq)}`,
      resta2: () => `al cuadrado a² = ${f(t.a2)} se le quitan dos tiras ab de ${f(a * b)} y se le devuelve la esquina b² = ${f(t.b2)}: queda ${f(v.izq)}`,
      sxd: () => `al cuadrado a² = ${f(t.a2)} se le quita la esquina b² = ${f(t.b2)}; la tira de al lado gira y arma un tablero de ${f(a + b)} por ${f(a - b)} = ${f(v.izq)}`,
      cubo: () => `cubo de arista ${f(a + b)} en ocho piezas: a³ = ${f(t.a3)}, tres a²b de ${f(a * a * b)}, tres ab² de ${f(a * b * b)} y b³ = ${f(t.b3)}; suman ${f(v.izq)}`,
      difcubos: () => `al cubo a³ = ${f(t.a3)} se le quita la esquina b³ = ${f(t.b3)}; quedan tres losas de alto a − b = ${f(t.resta)}, con bases a² = ${f(t.a2)}, ab = ${f(t.ab)} y b² = ${f(t.b2)}: ${f(v.izq)}`,
    }[d.caso]();
    return `${N.caso(d.caso).nombre} con a = ${f(a)} y b = ${f(b)}${dos ? ' (baldosas de alto 1)' : ''}: ${cuerpo}. ${est}`;
  }
  const diceBloque = (q, dos) => {
    const nombre = DICE_ID[q.id] || `Pieza ${NOMBRE_T[q.termino]}`;
    return dos ? `${nombre}: ${f(q.w)} por ${f(q.p)} = ${f(q.w * q.p)}.` : `${nombre}: ${f(q.w)} · ${f(q.p)} · ${f(q.h)} = ${f(q.volumen)}.`;
  };
  function planoCaso(d) {
    const e = escenaDe(d), v = vistaCaso(d), c = centroDe(e), W = 320, H = 260;
    const PX = 250 / Math.max(5, notables().alcance(d.caso) * E * 1.25);
    const p2 = q => { const g = girar(enEscena(c, q), v.giro, v.inclinacion); return [W / 2 + g[0] * PX, H / 2 - g[1] * PX, g[2]]; };
    const piezas = e.bloques.filter(q => q.escala > 0).map(q => {
      const esq = notables().esquinas(q), cen = girar(enEscena(c, [q.cx, q.cy, q.cz]), v.giro, v.inclinacion);
      const caras = CARAS.map((cara, n) => {
        const mid = [0, 1, 2].map(k => cara.v.reduce((s, i) => s + esq[i][k], 0) / 4);
        const nor = girar(enEscena(c, mid), v.giro, v.inclinacion);
        return { n, puntos: cara.v.map(i => p2(esq[i])), ve: nor[2] - cen[2] > 1e-9 };
      }).filter(x => x.ve);
      return { id: q.id, tipo: q.termino, color: q.color, fantasma: q.fantasma, prof: q.fantasma ? -1e9 : cen[2], caras };
    }).sort((x, y) => x.prof - y.prof);
    return { piezas, W, H };
  }
  function dibujarCaso(d) {
    const pl = planoCaso(d), n = x => Math.round(x * 100) / 100;
    const cuerpo = pl.piezas.map(p => p.caras.map(c => `<polygon points="${c.puntos.map(q => `${n(q[0])},${n(q[1])}`).join(' ')}" fill="var(${varDe(p.color)})" fill-opacity="${p.fantasma ? 0.08 : TONO[c.n]}" stroke="${p.fantasma ? `var(${varDe(p.color)})` : 'currentColor'}" stroke-opacity="0.8" stroke-width="1.2"${p.fantasma ? ' stroke-dasharray="4 3"' : ''} stroke-linejoin="round"/>`).join('')).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit"><g class="kit-piezas">${cuerpo}</g></svg>`;
  }
  // En vivo: un grupo por bloque (caja y bordes) y un rótulo HTML por término; mover solo cambia posiciones, giros,
  // escalas y rótulos mientras el caso, a y b no cambien.
  function ubicarCaso(T, grupo, d, h) {
    const e = escenaDe(d), c = centroDe(e), u = grupo.userData.caso;
    if (!u || u.bloques.length !== e.bloques.length) return false;
    e.bloques.forEach((q, i) => {
      const g = u.bloques[i];
      g.position.set(...enEscena(c, [q.cx, q.cy, q.cz]));
      // Motor → escena cambia y por z (un reflejo): los giros cambian de sentido.
      g.rotation.set(-rad(q.rx), -rad(q.rz), -rad(q.ry), 'XYZ');
      g.scale.setScalar(Math.max(q.escala, 1e-4));
      g.visible = q.escala > 0;
    });
    e.rotulos.forEach((r, i) => {
      const el = u.rotulos[i];
      if (!el) return;
      h.moverEtiqueta(el, new T.Vector3(...enEscena(c, r.pos)), r.texto);
      el.style.visibility = r.ve ? '' : 'hidden';
    });
    return true;
  }
  // Madera con su cuadrícula (Mesa 2.0, nivel de la Mesa 1.0: objetos reconocibles). Una textura de lienzo de una
  // unidad de largo, blanca con vetas suaves y el borde de la celda: se multiplica por el color del término, que no
  // cambia (regla 4), y se repite una vez por unidad en cada cara. Así cada pieza es un taco o una baldosa de madera
  // y se cuentan sus cuadraditos: el área a · b se ve. Se arma una sola vez (sin texturas de archivo).
  let madera = null;
  function texturaMadera(T) {
    if (madera || typeof document === 'undefined') return madera;
    const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
    // Vetas: curvas suaves casi horizontales, con semilla fija (la textura es siempre la misma).
    let q = 7; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 9; i++) {
      const y0 = (i + 0.3 + r() * 0.4) * N / 9, a = 1.5 + r() * 2.5, fase = r() * 6.28;
      g.strokeStyle = `rgba(120, 90, 60, ${0.10 + r() * 0.10})`; g.lineWidth = 1 + r() * 2.2;
      g.beginPath();
      for (let x = 0; x <= N; x += 4) { const y = y0 + a * Math.sin(x / N * 6.28 + fase); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    }
    // Borde de la celda de una unidad: la junta entre cuadraditos.
    g.strokeStyle = 'rgba(40, 30, 50, 0.45)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, N - 3, N - 3);
    madera = new T.CanvasTexture(cv);
    madera.colorSpace = T.SRGBColorSpace;
    madera.wrapS = madera.wrapT = 1000;   // THREE.RepeatWrapping (una constante, no una clase)
    return madera;
  }
  // Cada cara de BoxGeometry (+x, −x, +y, −y, +z, −z; 4 vértices) repite la textura una vez por unidad de largo.
  function repetirPorUnidad(geo, q) {
    const uv = geo.attributes.uv, lados = [[q.p, q.h], [q.p, q.h], [q.w, q.p], [q.w, q.p], [q.w, q.h], [q.w, q.h]];
    for (let i = 0; i < uv.count; i++) { const L = lados[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * L[0], uv.getY(i) * L[1]); }
    uv.needsUpdate = true;
  }
  let casoAntes = null;
  function construirCaso(T, grupo, d, h) {
    const e = escenaDe(d), dos = notables().caso(d.caso).dim === 2, tinta = h.varCss('--ink', '#2d2340'), tocables = [], bloques = [];
    const tex = h.ahorro ? null : texturaMadera(T);
    // Una raíz por caso: late una vez al cambiar de caso (Kit.ambiente3d.pulso; los bloques se mueven dentro).
    const raiz = new T.Group(); grupo.add(raiz);
    for (const q of e.bloques) {
      const g = new T.Group(), color = h.varCss(varDe(q.color), '#888');
      const geo = new T.BoxGeometry(q.w * E, q.h * E, q.p * E);
      if (tex && !q.fantasma) repetirPorUnidad(geo, q);
      const m = new T.Mesh(geo, h.material(color, q.fantasma ? { transparent: true, opacity: 0.12, depthWrite: false } : tex ? { map: tex } : {}));
      const borde = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: new T.Color(q.fantasma ? color : tinta), transparent: q.fantasma, opacity: q.fantasma ? 0.9 : 1 }));
      g.add(m); g.add(borde); raiz.add(g); bloques.push(g);
      if (!q.fantasma) { m.userData.dice = diceBloque(q, dos); tocables.push(m); }
    }
    const rotulos = e.rotulos.map(r => h.etiqueta(new T.Vector3(0, 0, 0), r.texto, { color: r.color, letra: true }));
    grupo.userData.caso = { bloques, rotulos };
    ubicarCaso(T, grupo, d, h);
    if (casoAntes !== null && casoAntes !== d.caso && Kit.ambiente3d && Kit.ambiente3d.pulso) Kit.ambiente3d.pulso(raiz);
    casoAntes = d.caso;
    return { tocables, aria: alt(d) };
  }

  // ---------- En vivo: la escena sobre la base común (nucleo/kit/vivo3d.js) ----------
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    // Atmósfera de las mesas (Mesa 1.0, docs/3d.md §7): luz de estudio, sombra de contacto, brillo y movimiento del marco.
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => (d.caso ? vistaCaso(d) : vistaDe(d)),
    // Cambiar a, b o abrir no devuelve la cámara a su sitio; cambiar de caso, sí (con su propio encuadre).
    clave: d => JSON.stringify(d.vista || null) + (d.caso ? `|${d.caso}` : ''),
    // Encuadre por caso: las losas de área se ven de arriba y caben más cerca; los cubos necesitan más aire.
    distancia: d => (d && d.caso ? (CERCA[d.caso] || [2, 1.2])[0] + (CERCA[d.caso] || [2, 1.2])[1] * notables().alcance(d.caso) * E : 9),
    distMin: 4.5, distMax: 18,
    tocar: o => (o && o.userData && o.userData.dice) || '',
    // Animación (Mesa 2.0): mientras el caso, a y b no cambien, cada cuadro de t solo mueve los bloques.
    forma: d => (d.caso ? `${d.caso}|${d.a}|${d.b}` : null),
    mover: (T, grupo, d, e, h) => (d.caso ? ubicarCaso(T, grupo, d, h) : false),
    construir(T, grupo, d, e, h) {
      if (d.caso) return construirCaso(T, grupo, d, h);
      const tinta = h.varCss('--ink', '#2d2340'), c = cubo(d), tocables = [], rotulo = {};
      const cerca = p => 2 * p.j + p.k + 0.5 * p.i;      // adelante, arriba y a la derecha: lo que se ve primero
      for (const p of c.piezas) if (!rotulo[p.tipo] || cerca(p) > cerca(rotulo[p.tipo])) rotulo[p.tipo] = p;
      for (const p of c.piezas) {
        const tenue = !!d.solo && d.solo !== p.tipo;
        const geo = new T.BoxGeometry(p.w * E, p.h * E, p.p * E);
        const m = new T.Mesh(geo, h.material(h.varCss(varDe(colorDe(d, p.tipo)), '#888'), tenue ? { transparent: true, opacity: 0.1, depthWrite: false } : {}));
        const centro = escena(d, p.x + p.w / 2, p.y + p.p / 2, p.z + p.h / 2);
        m.position.set(...centro);
        m.userData.dice = dice(d, p);
        grupo.add(m); tocables.push(m);
        const borde = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: tenue, opacity: tenue ? 0.25 : 1 }));
        borde.position.copy(m.position); grupo.add(borde);
        // Rótulos solo con el cubo abierto (cerrado, el de una pieza escondida caería sobre otra): uno por tipo, en la
        // pieza más cercana a la vista de partida, o uno por pieza si ese tipo está solo a la vista.
        if (!tenue && (d.abrir || 0) > 0 && (d.solo === p.tipo || rotulo[p.tipo] === p)) {
          h.etiqueta(new T.Vector3(...centro), NOMBRE[p.tipo], { color: colorDe(d, p.tipo) === 'ink' ? null : colorDe(d, p.tipo), letra: true });
        }
      }
      // Los largos a y b, bajo la arista de adelante: el lado del cubo es a + b.
      if (!d.solo) {
        const dz = HUECO * (d.abrir || 0) / 2, frente = d.a + d.b + dz + 0.5, abajo = -dz - 0.5;
        h.etiqueta(new T.Vector3(...escena(d, d.a / 2 - dz, frente, abajo)), 'a', { color: 'c-o', letra: true });
        h.etiqueta(new T.Vector3(...escena(d, d.a + d.b / 2 + dz, frente, abajo)), 'b', { color: 'c-i', letra: true });
      }
      return { tocables, aria: alt(d) };
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'alg-cubo-3d', dibujar, alt, montar, plano, girar, cuenta, COLOR, NOMBRE, planoCaso, spec: SPEC };
});
