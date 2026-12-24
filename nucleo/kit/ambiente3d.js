/*
 * Atmósfera de las mesas 3D (Mesa 1.0, 17 dic 2026; docs/3d.md, «Atmósfera de las mesas»). Opcional: solo la usa la
 * pieza cuya SPEC trae `ambiente`. Las ~35 mesas 3D anteriores no cambian.
 *
 *   SPEC.ambiente = 'mesa'                       lo de siempre: luz de estudio, sombra de contacto, fondo con viñeta,
 *                                                materiales con brillo y movimiento (entrada, inercia, pulso al tocar)
 *   SPEC.ambiente = { suelo: 'sombra' | false, entrada, inercia, pulso, respiro }   para ajustar
 *     suelo   'sombra' (por defecto): una mancha suave bajo el objeto, que lo apoya en la mesa; false: nada (para una
 *             figura que no se apoya en nada). Se probó una peana (un disco bajo): con el encuadre de las mesas quedaba
 *             cortada abajo, y se descartó.
 *     entrada true: al abrir, la figura llega girando un poco (480 ms, se frena al llegar): dice «esto gira»
 *     inercia true: al soltar un giro rápido, sigue un poco y se frena (lo que avanza ≈ velocidad × 0,2 s)
 *     pulso   true: tocar un objeto que la pieza nombra (spec.tocar) lo hace latir una vez (320 ms)
 *     respiro false: si true, la figura sube y baja muy poco dos veces (4,8 s) al abrir y al volver a la vista
 *             inicial, y descansa; nunca en bucle
 *
 * Lo que la pieza puede usar además (sin DOM en Node: solo lo puro):
 *   Kit.ambiente3d.pulso(objeto)               hace latir un objeto de la escena (p. ej. al lograr un reto)
 *   Kit.ambiente3d.curvas.llegar(x) …          curvas del sistema (docs/diseno.md y skill diseno-y-animacion):
 *                                              llegar, irse, trasladar, lineal; x y el resultado de 0 a 1
 *   Kit.ambiente3d.DUR.medio …                 duraciones en ms: micro 120, corto 200, medio 320, largo 480, paso 900
 *   Kit.ambiente3d.resorte(s, meta, dt, tipo)  un paso de resorte amortiguado ({ x, v } → { x, v }), integrado en
 *                                              subpasos de 1 ms; tipo 'asentar' (sin rebote) o 'rebotar'
 *   Kit.ambiente3d.transicion(de, a, ms, curva, alPaso, alFin) → { parar() }   interpola números con la curva
 *                                              (en Node o con movimiento reducido salta al final)
 *
 * Reglas (las de docs/3d.md siguen mandando):
 *   - Los colores de las variables no cambian: la luz es casi neutra (la llave apenas cálida) y la atmósfera (fondo,
 *     sombra, peana) usa solo tonos de la cáscara (crema, ciruela), nunca un color de variable.
 *   - Sin sombras en tiempo real: la de contacto es una textura de lienzo con un degradado radial (una por lienzo).
 *   - Modo ahorro: dos luces en vez de cuatro, materiales mate (Lambert) y sin movimiento extra.
 *   - Movimiento reducido: sin entrada, inercia, pulso ni respiro; la luz, la sombra y el fondo quedan.
 *   - Lo que la base anima es el marco (la cámara, un latido breve): nunca cambia una medida de la figura.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('./kit.js') : root.Kit;
  const api = fabrica(root);
  Kit.ambiente3d = api;
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  // ── Tiempo y curvas (tokens del skill diseno-y-animacion; mismos nombres en docs/3d.md) ─────────────────────────
  const DUR = { micro: 120, corto: 200, medio: 320, largo: 480, paso: 900 };
  // cubic-bezier(x1, y1, x2, y2) como función x → y, resuelta con Newton y bisección (como los navegadores).
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const e = X(t) - x, d = dX(t); if (Math.abs(e) < 1e-7) return Y(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 40; i++) { const v = X(t); if (Math.abs(v - x) < 1e-7) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return Y(t);
    };
  }
  const curvas = {
    llegar: bezier(0, 0, 0.2, 1),        // lo que entra o responde a la persona: se frena al llegar
    irse: bezier(0.4, 0, 1, 1),          // lo que sale
    trasladar: bezier(0.4, 0, 0.2, 1),   // entre dos puntos visibles
    lineal: x => Math.max(0, Math.min(1, x)),
  };

  // Resortes con masa 1 (skill diseno-y-animacion): asentar no rebota desde el reposo; rebotar sobrepasa ~21 %.
  const RESORTES = { asentar: { rigidez: 300, amortiguacion: 34 }, rebotar: { rigidez: 180, amortiguacion: 12 } };
  function resorte(s, meta, dt, tipo) {
    const k = RESORTES[tipo] || (typeof tipo === 'object' && tipo) || RESORTES.asentar;
    let x = s.x, v = s.v;
    const n = Math.max(1, Math.round(dt * 1000)), h = dt / n;
    for (let i = 0; i < n; i++) { const a = -k.rigidez * (x - meta) - k.amortiguacion * v; v += a * h; x += v * h; }
    return { x, v };
  }
  const enReposo = (s, meta, tolX = 0.5, tolV = 10) => Math.abs(s.x - meta) < tolX && Math.abs(s.v) < tolV;

  // Inercia de un giro suelto: la velocidad cae como e^(−t/τ); en total avanza v·τ (τ = 0,2 s, el destino del gesto).
  const TAU = 0.2, VMAX = 720, VMIN = 40;      // grados por segundo
  function inercia(v, dt) { const f = Math.exp(-dt / TAU); return { avance: v * TAU * (1 - f), v: v * f }; }
  // Velocidad de un arrastre sobre las muestras de los últimos 100 ms ([{ t (ms), g, i }]); con tope.
  function velocidad(muestras, ahora) {
    const xs = muestras.filter(m => ahora - m.t <= 100);
    if (xs.length < 2) return { g: 0, i: 0 };
    const a = xs[0], b = xs[xs.length - 1], dt = (b.t - a.t) / 1000;
    if (dt <= 0.008) return { g: 0, i: 0 };
    const tope = x => Math.max(-VMAX, Math.min(VMAX, x));
    return { g: tope((b.g - a.g) / dt), i: tope((b.i - a.i) / dt) };
  }

  // Latido de un objeto tocado: escala 1 → 1,12 → 1 en DUR.medio (sube un tercio con «llegar», baja con «trasladar»).
  const LATIDO = 0.12;
  function latido(x) {
    if (x <= 0 || x >= 1) return 1;
    return x < 1 / 3 ? 1 + LATIDO * curvas.llegar(x * 3) : 1 + LATIDO * (1 - curvas.trasladar((x - 1 / 3) * 1.5));
  }
  // Respiro: dos ciclos de 2,4 s (4,8 s en total, menos de los 5 s de WCAG 2.2.2) y quieto; amplitud en unidades.
  const RESPIRO = { ciclo: 2400, ciclos: 2 };
  function respiro(ms, amplitud) {
    if (ms <= 0 || ms >= RESPIRO.ciclo * RESPIRO.ciclos) return 0;
    const fin = RESPIRO.ciclo * RESPIRO.ciclos, sobre = Math.min(1, ms / 400, (fin - ms) / 400);   // entra y sale suave
    return amplitud * sobre * Math.sin(2 * Math.PI * ms / RESPIRO.ciclo);
  }

  // ── Colores de la atmósfera: solo tonos de la cáscara (docs/diseno.md, «Dirección: acogedora») ─────────────────
  // Luz de estudio de cuatro puntos, fija respecto de la cámara (la figura gira dentro de la luz, como en una mesa):
  // cielo y suelo (hemisférica: el suelo devuelve un poco de ciruela), llave casi neutra apenas cálida arriba a la
  // derecha, relleno frío y débil a la izquierda, y contraluz detrás para despegar la silueta del fondo.
  function paleta(oscuro) {
    return oscuro ? {
      cielo: '#f6f2fb', suelo: '#4a4150', hemi: 0.95,
      llave: '#fff4ea', llaveI: 2.6, llavePos: [3.5, 6, 5],
      relleno: '#e9ebf3', rellenoI: 0.75, rellenoPos: [-6, 1.5, 2],
      contra: '#f6f3fa', contraI: 2.0, contraPos: [-1.5, 3.5, -6],
      sombra: [8, 4, 14], sombraA: 0.55, brillo: '#3a3444', lustre: 36,
    } : {
      cielo: '#fff8f1', suelo: '#ddd2cb', hemi: 1.0,
      llave: '#fff4ea', llaveI: 2.4, llavePos: [3.5, 6, 5],
      relleno: '#f0f1f6', rellenoI: 0.85, rellenoPos: [-6, 1.5, 2],
      contra: '#ffffff', contraI: 1.8, contraPos: [-1.5, 3.5, -6],
      sombra: [52, 36, 58], sombraA: 0.5, brillo: '#2a2430', lustre: 36,
    };
  }
  // Perfil de la sombra de contacto (alfa relativo a r ∈ [0, 1] del radio): densa al centro, sin borde.
  // Dos partes: un núcleo oscuro y apretado (el contacto) y una penumbra ancha y tenue.
  const perfilSombra = r => (r >= 1 ? 0 : 0.6 * Math.exp(-Math.pow(r / 0.32, 2)) + 0.4 * Math.pow(1 - r * r, 2));

  // Opciones de SPEC.ambiente → objeto completo (o null si la pieza no la pide).
  function opciones(a) {
    if (!a) return null;
    const base = { suelo: 'sombra', entrada: true, inercia: true, pulso: true, respiro: false };
    if (a === true || a === 'mesa') return base;
    if (typeof a === 'object') return Object.assign(base, a);
    return base;
  }

  const ahora = () => (typeof performance !== 'undefined' ? performance : Date).now();
  // En la sala manda lo que se eligió en Perfil → Movimiento (html[data-quieto]); fuera de ella, lo que pide el equipo.
  const reducido = () => { const d = typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset; return d && d.interfaz === 'sala' ? !!d.quieto : pideCalma(); };
  const pideCalma = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null;

  // Interpola { clave: número } de `de` a `a` en ms con una curva; alPaso(valores) en cada cuadro. Sin cuadros (Node)
  // o con movimiento reducido, un solo paso al final.
  function transicion(de, a, ms, curva, alPaso, alFin) {
    let vivo = true;
    const f = typeof curva === 'function' ? curva : (curvas[curva] || curvas.llegar);
    const valores = x => { const o = {}; for (const k in a) o[k] = de[k] + (a[k] - de[k]) * f(x); return o; };
    if (!raf || reducido() || ms <= 0) { alPaso(Object.assign({}, a)); if (alFin) alFin(); return { parar() {} }; }
    const t0 = ahora();
    const cuadro = () => {
      if (!vivo) return;
      const x = Math.min(1, (ahora() - t0) / ms);
      alPaso(x < 1 ? valores(x) : Object.assign({}, a));
      if (x < 1) raf(cuadro); else { vivo = false; if (alFin) alFin(); }
    };
    raf(cuadro);
    return { parar() { vivo = false; } };
  }

  // ── Lo que usa vivo3d (solo navegador, con three.js) ─────────────────────────────────────────────────────────
  // ctx = { escena, caja, cv, pie, ahorro, oscuro(), leer() → { giro, inc, dist }, fijar({ giro?, inc?, dist? }), pedir() }
  let texturaSombra = null;           // una sola para todos los lienzos (un lienzo de 128 px)
  function sombraTextura(T, col) {
    const clave = col.join(',');
    if (texturaSombra && texturaSombra.clave === clave) return texturaSombra.tex;
    const n = 128, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), img = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2), k = (y * n + x) * 4;
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = Math.round(255 * perfilSombra(r));
    }
    g.putImageData(img, 0, 0);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    texturaSombra = { clave, tex };
    return tex;
  }

  function crear(T, ctx, spec) {
    const op = opciones(spec.ambiente);
    if (!op) return null;
    const { escena, caja, cv, pie } = ctx;
    const ah = !!ctx.ahorro, quieto = () => ah || reducido();
    const osc = !!(ctx.oscuro && ctx.oscuro());
    const P = paleta(osc);
    caja.classList.add('kit-3d-ambiente');

    // Luces: se quitan las de la base y se pone el estudio (en ahorro, solo cielo y llave).
    for (const l of escena.children.filter(o => o.isLight)) escena.remove(l);
    const luces = new T.Group(); luces.name = 'ambiente-luces';
    luces.add(new T.HemisphereLight(new T.Color(P.cielo), new T.Color(P.suelo), ah ? P.hemi + 0.35 : P.hemi));
    const dir = (c, i, p) => { const l = new T.DirectionalLight(new T.Color(c), i); l.position.set(...p); luces.add(l); return l; };
    dir(P.llave, ah ? P.llaveI + 0.3 : P.llaveI, P.llavePos);
    if (!ah) { dir(P.relleno, P.rellenoI, P.rellenoPos); dir(P.contra, P.contraI, P.contraPos); }
    escena.add(luces);

    // Materiales con un poco de brillo (Phong): el color es el mismo; la luz le da volumen. En ahorro, mate.
    function material(c, o) {
      const color = new T.Color(c);
      if (ah) return new T.MeshLambertMaterial(Object.assign({ color }, o || {}));
      return new T.MeshPhongMaterial(Object.assign({ color, specular: new T.Color(P.brillo), shininess: P.lustre }, o || {}));
    }

    // Suelo: sombra de contacto bajo la caja que ocupa el grupo, en sus coordenadas (se inclina con la figura).
    const caja3 = new T.Box3(), tam = new T.Vector3(), centro = new T.Vector3();
    function decorar(grupo) {
      grupo.userData.ambienteListo = true;
      if (!op.suelo) return;
      const rot = grupo.rotation.clone(), pos = grupo.position.clone();
      grupo.rotation.set(0, 0, 0); grupo.position.set(0, 0, 0); grupo.updateMatrixWorld(true);
      caja3.makeEmpty();
      grupo.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints) && o.visible !== false && o.layers.mask & 1) caja3.expandByObject(o); });
      grupo.rotation.copy(rot); grupo.position.copy(pos);
      if (caja3.isEmpty()) return;
      caja3.getSize(tam); caja3.getCenter(centro);
      const lado = Math.max(tam.x, tam.z, tam.y * 0.6, 0.5), ax = Math.max(tam.x, lado * 0.55) * 0.5, az = Math.max(tam.z, lado * 0.55) * 0.5;
      const y0 = caja3.min.y - Math.max(0.03, tam.y * 0.04);
      const suelo = new T.Group(); suelo.name = 'ambiente-suelo'; suelo.userData.ambiente = true;
      const s = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: sombraTextura(T, P.sombra), transparent: true, opacity: P.sombraA, depthWrite: false }));
      s.rotation.x = -Math.PI / 2; s.position.set(centro.x, y0, centro.z);
      s.scale.set(ax * 1.45, az * 1.45, 1); s.renderOrder = -1;
      suelo.add(s);
      suelo.traverse(o => { o.raycast = () => {}; });     // ni se toca ni tapa rótulos
      grupo.add(suelo);
    }

    // Movimiento del marco: entrada, vuelta a la vista inicial, inercia, respiro.
    let anim = null, giroSuelto = null, muestras = [], respiraDesde = 0, base = { y: 0 }, primera = true;
    const parar = () => { if (anim) anim.parar(); anim = null; giroSuelto = null; };
    const irA = (de, a, ms, curva) => {
      parar();
      ctx.fijar(de);
      anim = transicion(de, a, ms, curva, v => ctx.fijar(v), () => { anim = null; });
    };
    function empezarRespiro() { if (op.respiro && !quieto()) { respiraDesde = ahora(); ctx.pedir(); } }

    // Antes de cada cuadro: decorar el grupo nuevo, la entrada la primera vez y el respiro.
    function antesDeDibujar(grupo) {
      if (!grupo.userData.ambienteListo) { base.y = grupo.position.y; decorar(grupo); }
      if (primera) {
        primera = false;
        if (op.entrada && !quieto()) {
          const v = ctx.leer();
          irA({ giro: v.giro - 26, inc: v.inc + 6, dist: v.dist * 1.1 }, v, DUR.largo, 'llegar');
        }
        empezarRespiro();
      }
      if (respiraDesde) {
        const ms = ahora() - respiraDesde, amp = Math.max(0.02, ctx.leer().dist * 0.004);
        grupo.position.y = base.y + respiro(ms, amp);
        if (ms < RESPIRO.ciclo * RESPIRO.ciclos && !document.hidden) raf(() => ctx.pedir()); else { respiraDesde = 0; grupo.position.y = base.y; }
      }
    }

    // El dedo: cualquier toque detiene lo que se mueve bajo él; al soltar un giro rápido, sigue con inercia. La base
    // gira 0,6° por píxel (vivo3d.js): la velocidad del giro sale de la del dedo, sin esperar a que la base la aplique.
    // Estos oyentes corren antes que los de la base; lo que depende de ella espera un turno (setTimeout 0).
    const escucha = [];
    const en = (el, t, f, o) => { el.addEventListener(t, f, o); escucha.push(() => el.removeEventListener(t, f, o)); };
    const GRADOS_POR_PX = 0.6;
    let dedos = 0, abajoEn = null;
    en(cv, 'pointerdown', ev => {
      dedos++; parar(); respiraDesde = 0;
      abajoEn = { x: ev.clientX, y: ev.clientY, manija: false };
      muestras = [{ t: ev.timeStamp || ahora(), g: 0, i: 0 }];
      setTimeout(() => { if (abajoEn) abajoEn.manija = cv.classList.contains('arrastrando'); }, 0);
    });
    en(cv, 'pointermove', ev => {
      if (!abajoEn || dedos > 1) return;
      muestras.push({ t: ev.timeStamp || ahora(), g: (ev.clientX - abajoEn.x) * GRADOS_POR_PX, i: (ev.clientY - abajoEn.y) * GRADOS_POR_PX });
      if (muestras.length > 16) muestras.shift();
    });
    const soltar = ev => {
      const varios = dedos > 1;
      dedos = Math.max(0, dedos - 1);
      const fue = abajoEn; abajoEn = null;
      if (!fue || varios || fue.manija || ev.type === 'pointercancel' || !op.inercia || quieto()) return;
      if (Math.hypot(ev.clientX - fue.x, ev.clientY - fue.y) < 6) return;              // fue un toque, no un giro
      const vel = velocidad(muestras, ev.timeStamp || ahora());
      if (Math.hypot(vel.g, vel.i) < VMIN) return;
      giroSuelto = { g: vel.g, i: vel.i, t: ahora() };
      const paso = () => {
        if (!giroSuelto) return;
        const t1 = ahora(), dt = Math.min(0.05, (t1 - giroSuelto.t) / 1000); giroSuelto.t = t1;
        const a = inercia(giroSuelto.g, dt), b = inercia(giroSuelto.i, dt), w = ctx.leer();
        giroSuelto.g = a.v; giroSuelto.i = b.v;
        ctx.fijar({ giro: w.giro + a.avance, inc: Math.max(-85, Math.min(85, w.inc + b.avance)) });
        if (Math.hypot(a.v, b.v) > 10) raf(paso); else giroSuelto = null;
      };
      raf(paso);
    };
    en(cv, 'pointerup', soltar);
    en(cv, 'pointercancel', soltar);
    // «Vista inicial» (botón o tecla Inicio): en vez de saltar, vuelve en 320 ms. Este oyente corre antes que el de la
    // base, que fija la vista de partida; un turno después se lee ese destino y se anima desde donde estaba.
    const volver = () => {
      const de = ctx.leer();
      parar();
      setTimeout(() => {
        const a = ctx.leer();
        if (quieto()) return;
        const da = ((a.giro - de.giro) % 360 + 540) % 360 - 180;           // por el camino corto
        irA({ giro: a.giro - da, inc: de.inc, dist: de.dist }, a, DUR.medio, 'trasladar');
        empezarRespiro();
      }, 0);
    };
    const boton = pie && pie.querySelector('.kit-3d-inicio');
    if (boton) en(boton, 'click', volver);
    en(cv, 'keydown', ev => { if (ev.key === 'Home') volver(); });

    // Tocar: el objeto que la pieza nombra late una vez.
    function envolver(s) {
      if (!op.pulso || typeof s.tocar !== 'function') return s;
      const d = Object.create(s);
      d.tocar = function (o, hit) { const dice = s.tocar.call(s, o, hit); if (dice && o) pulsoEn(o); return dice; };
      return d;
    }
    const latiendo = new Map();
    function pulsoEn(o) {
      if (quieto() || !o || o.isInstancedMesh || !o.scale) return;
      const prev = latiendo.get(o); if (prev) prev.parar();
      const s0 = prev ? prev.s0 : o.scale.clone();
      const t = transicion({ x: 0 }, { x: 1 }, DUR.medio, 'lineal', v => { o.scale.copy(s0).multiplyScalar(latido(v.x)); ctx.pedir(); },
        () => { o.scale.copy(s0); latiendo.delete(o); ctx.pedir(); });
      latiendo.set(o, { parar: t.parar, s0 });
    }

    const instancia = {
      opciones: op, material, antesDeDibujar, envolver, pulso: pulsoEn,
      soltar() { parar(); respiraDesde = 0; for (const f of escucha) f(); escucha.length = 0; caja.classList.remove('kit-3d-ambiente'); },
    };
    escena.userData.ambiente = instancia;
    return instancia;
  }

  // Latido desde la pieza (p. ej. al lograr un reto): sube por los padres hasta la escena que tiene ambiente.
  function pulso(o) {
    let x = o;
    while (x && !(x.userData && x.userData.ambiente && x.userData.ambiente.pulso)) x = x.parent;
    if (x) x.userData.ambiente.pulso(o);
  }

  return { DUR, curvas, bezier, RESORTES, resorte, enReposo, inercia, velocidad, TAU, latido, respiro, RESPIRO, paleta, perfilSombra, opciones, transicion, crear, pulso };
});
