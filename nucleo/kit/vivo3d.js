/*
 * Base de las piezas vivas en 3D (15 nov 2026, docs/dos-entradas.md): lo que toda figura 3D del kit hace igual, para que
 * cada pieza solo arme su escena. La primera que la usa es quim-molecula-3d; las que siguen (prisma, cubitos, campo,
 * vectores…) también.
 *
 * Kit.vivo3d.montar(el, spec, op) → { actualizar(datos, estado), acercar(f), inicio(), soltar(), enVivo }
 *   spec = {
 *     plano(datos, estado) → SVG          respaldo: mientras carga, sin WebGL 2, si el equipo corta el 3D
 *     vista(datos) → { giro, inclinacion } vista de partida, en grados (la de «Vista inicial»)
 *     clave(datos) → texto                 si cambia, se vuelve a la vista de partida (otra molécula, otro sólido)
 *     construir(T, grupo, datos, estado, h) → { tocables?: [Object3D], manijas?: [Object3D], aria?: texto }
 *                                          arma la escena dentro de `grupo` (se limpia sola antes de cada cambio).
 *                                          manijas (Mesa 1.0, 15 dic 2026): objetos que se arrastran en vez de girar la
 *                                          figura; cada uno con userData.arrastre = '<id>'. Al arrastrar, el dedo se
 *                                          sigue sobre el plano de la manija (normal +z del grupo, o userData.normal) y
 *                                          el elemento donde se montó la pieza recibe el evento «kit3d:arrastra» con
 *                                          detail { id, punto: { x, y, z } (coordenadas del grupo), fin }. El juego
 *                                          (app/teoria.js) lo pasa a mover(punto, valores) del arrastre 3D de la mesa
 *                                          (arrastres3d), que da los controles nuevos: la pieza no calcula nada.
 *     arrastrar?(manija, rayo, datos, T) → { control: valor } | null
 *                                          para la manija que no se mueve en un plano fijo (la caja sobre la pista, el
 *                                          tirador del torno): la pieza recibe el rayo del dedo en coordenadas del grupo
 *                                          (T.Ray) y dice qué controles pide el gesto. El evento es el mismo
 *                                          kit3d:arrastra, con detail.cambio en vez de detail.punto, y la mesa no
 *                                          necesita arrastres3d. La pieza solo lee el dedo: no calcula física.
 *     alSoltar?: 'sigue'                   si el arrastre tomó un control animado, al soltar la animación sigue sola
 *                                          (detail.sigue). Sin esto queda en pausa, como con una manija SVG.
 *     tocar?(objeto, hit) → texto          qué decir cuando el alumno toca un objeto sin arrastrar (hit: el cruce del rayo;
 *                                          con una InstancedMesh, hit.instanceId dice cuál de sus copias). Si el tocable
 *                                          trae userData.toque = '<id>', el toque además avisa kit3d:arrastra con ese id y
 *                                          el punto tocado (y fin): la mesa lo lee con su arrastres3d, como un arrastre.
 *     forma?(datos, estado) → texto        con mover: mientras la forma no cambie, cada cambio de datos (un cuadro de
 *     mover?(T, grupo, datos, estado, h)   la animación) mueve lo que ya está armado en vez de rearmar la escena
 *                                          (devuelve false para pedir que se rearme). Toda pieza animada lo necesita:
 *                                          rearmar 30 veces por segundo gasta memoria y batería.
 *     distancia?: 7.2 | (datos) → número   distancia de la cámara; como función, el encuadre sigue a los datos (un
 *                                          desarrollo abierto ocupa más que el sólido cerrado). distMin y distMax, en
 *     distMin?, distMax?                   proporción a ella si no se dan.
 *     inclinacionMin?: número            hasta dónde baja la cámara al girar (grados; por defecto 0: nunca bajo el tablero).
 *                                          Una figura suelta, sin mesa, que se mira también desde abajo pone −85.
 *     ambiente?: 'mesa' | { suelo, entrada, inercia, pulso, respiro }   atmósfera de las mesas (Mesa 1.0): luz de
 *                                          estudio, sombra de contacto, fondo con viñeta, brillo y movimiento del marco
 *                                          (nucleo/kit/ambiente3d.js; docs/3d.md, «Atmósfera de las mesas»). Opcional.
 *   }
 *   op = { alTocar?(objeto), estudio?(T, ctx, spec) → la atmósfera que pone quien monta la pieza, en vez de spec.ambiente }
 *   h  = { SEG, ahorro, oscuro, varCss(n, porDefecto), material(color, extra), barra(de, a, r, color), flecha(de, a, r, color),
 *          etiqueta(pos, texto, { color?, letra? }) → el rótulo; h.moverEtiqueta(el, pos, texto?) lo mueve en mover,
 *          pedir() → pide un cuadro: para la transición propia de una pieza (geo-esquinas-3d anima cada corte),
 *          encuadre: { leer(), fijar({ giro?, inc?, dist? }), partida(vista, distancia) } para un encuadre que acompaña una animación }
 *        etiqueta: un rótulo HTML que sigue a un punto de la escena (Vector3 en coordenadas del grupo). Es texto real, legible
 *        y del color de su variable (regla 4): color 'c-o' le pone la clase «var c-o» de la app; letra: true, en cursiva.
 *
 * Lo común:
 *   - three.js se carga una vez (app/vendor/three); sin WebGL 2 queda el plano con su aviso.
 *   - Dibuja solo cuando algo cambia; en reposo, cero cuadros.
 *   - Arrastrar gira; pellizco, Ctrl + rueda (o la rueda dentro de la lupa) acercan; teclado: flechas giran 15°,
 *     + y − acercan, Inicio vuelve a la vista de partida. El botón «Vista inicial» hace lo mismo (pedido de Gerson, 15 nov).
 *   - Si Android corta el 3D: plano con «Volver al 3D», y se rearma solo al regresar a la app.
 *   - Modo ahorro (<html data-ahorro="1">): resolución 1×, sin suavizado de bordes y menos caras (h.SEG).
 *   - Tamaño: un cuadro de 220 a 340 px en la página; en la lupa (.te-lupa), todo el alto.
 * Sin three.js ni DOM, montar no existe en Node: las pruebas usan plano().
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('./kit.js') : root.Kit;
  const api = fabrica(root);
  Kit.vivo3d = api;
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const TRES = '/app/vendor/three/three-mesa.min.js';
  const rad = g => g * Math.PI / 180;

  let cargando = null;
  function cargarTres() {
    if (root.THREE) return Promise.resolve(true);
    if (typeof document === 'undefined' || typeof root.WebGL2RenderingContext === 'undefined') return Promise.resolve(false);
    // Respaldo para los navegadores de fábrica con Chromium anterior al 84 (Xiaomi, Oppo): three.js usa WeakRef y
    // FinalizationRegistry al liberar memoria; sin esto, el script falla y queda solo la vista plana.
    if (typeof root.WeakRef === 'undefined') root.WeakRef = function (o) { this.deref = function () { return o; }; };
    if (typeof root.FinalizationRegistry === 'undefined') root.FinalizationRegistry = function () { this.register = this.unregister = function () {}; };
    if (!cargando) cargando = new Promise(ok => {
      const s = document.createElement('script');
      s.src = TRES; s.async = true;
      s.onload = () => ok(!!root.THREE);
      s.onerror = () => { cargando = null; ok(false); };
      document.head.appendChild(s);
    });
    return cargando;
  }
  const ahorro = () => typeof document !== 'undefined' && document.documentElement.dataset.ahorro === '1';
  const oscuro = () => {
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(document.body).backgroundColor || '');
    return m ? (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255 < 0.4 : false;
  };
  const varCss = (n, porDefecto) => (getComputedStyle(document.documentElement).getPropertyValue(n) || '').trim() || porDefecto;

  function vivo(caja, spec, op, perdido, destino) {
    const T = root.THREE, ah = ahorro();
    const cv = document.createElement('canvas');
    cv.className = 'kit-3d-lienzo';
    cv.tabIndex = 0;
    cv.setAttribute('role', 'img');
    const renderer = new T.WebGLRenderer({ canvas: cv, antialias: !ah, alpha: true });   // si falla, lanza: montar vuelve al plano
    renderer.setPixelRatio(Math.min(ah ? 1 : 2, root.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    caja.innerHTML = '';
    caja.appendChild(cv);
    // Capa de rótulos HTML encima del lienzo (h.etiqueta): se reubican en cada cuadro.
    const capaEtq = document.createElement('div');
    capaEtq.className = 'kit-3d-etiquetas'; capaEtq.setAttribute('aria-hidden', 'true');
    caja.appendChild(capaEtq);
    let etiquetas = [];
    const pie = document.createElement('div');
    pie.className = 'kit-3d-pie';
    pie.innerHTML = '<p class="kit-3d-nota" aria-live="polite"></p><button type="button" class="kit-3d-inicio" aria-label="Volver a la vista inicial">↺ Vista inicial</button>';
    caja.appendChild(pie);
    const nota = pie.querySelector('.kit-3d-nota');
    const escena = new T.Scene(), camara = new T.PerspectiveCamera(35, 1, 0.1, 80);
    // Distancia de partida: fija o según los datos (spec.distancia(datos)); se recalcula al cambiar de caso (clave).
    let D0 = typeof spec.distancia === 'number' ? spec.distancia : 7.2, DMIN, DMAX;
    const fijarD0 = d => {
      D0 = typeof spec.distancia === 'function' ? (d ? spec.distancia(d) : 7.2) : (spec.distancia || 7.2);
      DMIN = spec.distMin || D0 * 0.5; DMAX = spec.distMax || D0 * 1.7;
    };
    fijarD0(null);
    let dist = D0;
    escena.add(new T.HemisphereLight(0xffffff, 0xd9cfc6, 1.7));
    const sol = new T.DirectionalLight(0xffffff, 1.3); sol.position.set(3, 5, 6); escena.add(sol);
    let grupo = new T.Group(); escena.add(grupo);
    let vista = { giro: 30, inclinacion: 20 }, giro = 30, inc = 20, tocables = [], manijas = [], formaActual = null, datosActual = null;
    const SEG = ah ? 12 : 24;
    // Tope de inclinación hacia abajo (23 dic 2026): la cámara no baja del plano del tablero (0°), para que al girar no quede
    // la pantalla tapada por la mesa vista desde abajo. Nunca corta la vista de partida de la pieza ni la que dejó una
    // animación (i): quien empieza mirando desde abajo puede volver ahí. spec.inclinacionMin lo cambia (hasta −85).
    const incMin = i => Math.min(typeof spec.inclinacionMin === 'number' ? Math.max(-85, spec.inclinacionMin) : 0, vista.inclinacion, i);

    let pend = false;
    // Rótulos (ronda 4, pedidos de química, geometría, álgebra y aritmética): siempre dentro del lienzo (no ensanchan la
    // página) y atenuados cuando su punto queda detrás de una superficie opaca (un rayo desde la cámara lo comprueba).
    const rayEtq = new T.Raycaster(); let rayos = 0, repaso = 0;
    const opacos = () => { const xs = []; grupo.traverse(o => { if (o.isMesh && o.material && !(o.material.transparent && o.material.opacity < 0.6)) xs.push(o); }); return xs; };
    const ubicarEtiquetas = () => {
      if (!etiquetas.length) return;
      grupo.updateMatrixWorld(true); camara.updateMatrixWorld(true);
      const w = cv.clientWidth, hh = cv.clientHeight, objs = opacos();
      // Si algo tapa un rótulo se averigua con rayos contra cada malla: con op.estudio, ocho veces por segundo y al final.
      const t = performance.now(), mirar = !(op && op.estudio) || t - rayos > 120; if (mirar) rayos = t; else { clearTimeout(repaso); repaso = setTimeout(() => { if (!acabo) { rayos = 0; ubicarEtiquetas(); } }, 140); }
      for (const e of etiquetas) {
        const mundo = e.pos.clone().applyMatrix4(grupo.matrixWorld), v = mundo.clone().project(camara);
        const fuera = v.z > 1 || v.z < -1;
        e.el.style.display = fuera ? 'none' : '';
        if (fuera) continue;
        const mw = e.el.offsetWidth / 2, mh = e.el.offsetHeight / 2;
        const x = Math.max(mw + 2, Math.min(w - mw - 2, (v.x + 1) / 2 * w)), y = Math.max(mh + 2, Math.min(hh - mh - 2, (1 - v.y) / 2 * hh));
        e.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%)`;
        if (!mirar) continue;
        const hacia = mundo.clone().sub(camara.position), lejos = hacia.length();
        rayEtq.set(camara.position, hacia.normalize()); rayEtq.far = lejos - 0.05;
        e.el.classList.toggle('tapado', objs.length > 0 && rayEtq.intersectObjects(objs, false).length > 0);
      }
    };
    // Con el lienzo más alto que ancho (la lupa en un celular vertical), la cámara se aleja en proporción: si no, la figura
    // se corta a los costados (pedido de aritmética y razonamiento matemático).
    // Con op.estudio, el sombreado se compila aparte y en paralelo antes del primer cuadro: la pantalla no se congela.
    let compilado = !(op && op.estudio && renderer.compileAsync), acabo = false;
    if (!compilado) renderer.debug.checkShaderErrors = false;            // revisar cada programa obliga a esperarlos de a uno
    const compilar = () => { compilado = null; const ya = () => { if (acabo) return; compilado = true; pedir(); }; renderer.compileAsync(escena, camara).then(ya, ya); };
    const dibujarYa = () => { if (compilado === null || acabo) return; if (amb) amb.antesDeDibujar(grupo); if (!compilado) { compilar(); return; } camara.position.set(0, 0, dist / Math.min(1, camara.aspect || 1)); grupo.rotation.set(rad(inc), rad(giro), 0, 'XYZ'); renderer.render(escena, camara); if (jubilados.length) jubilar(); ubicarEtiquetas(); };
    const pedir = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; dibujarYa(); }); };
    const acercar = f => { dist = Math.max(DMIN, Math.min(DMAX, dist / f)); pedir(); };
    const inicio = () => { giro = vista.giro; inc = vista.inclinacion; dist = D0; nota.textContent = ''; pedir(); };
    const tamano = () => {
      const w = caja.clientWidth || 300, alto = caja.clientHeight - pie.offsetHeight;
      // En el laboratorio (.lab-vista, docs/laboratorio.md) el alto lo pone la pantalla: --lab-fig es lo que queda para
      // que el dibujo, su lectura y los controles se vean juntos. Ahí puede pasar de 340 px si hay lugar, o bajar de 220.
      const tope = caja.closest('.lab-vista') ? parseFloat(getComputedStyle(caja).getPropertyValue('--lab-fig')) : NaN;
      const h = caja.closest('.te-lupa, .m3-escena') ? Math.max(caja.closest('.m3-escena') ? 160 : 220, alto || w)
        : tope > 0 ? Math.max(160, Math.min(w, 520, tope - pie.offsetHeight)) : Math.max(220, Math.min(w, 340));
      renderer.setSize(w, h, false); cv.style.height = `${h}px`; camara.aspect = w / h; camara.updateProjectionMatrix(); pedir();
    };
    const ro = new ResizeObserver(tamano); ro.observe(caja);
    root.addEventListener && root.addEventListener('kit3d:medir', tamano);
    // Atmósfera opcional (spec.ambiente): cambia las luces, viste los materiales y mueve el marco (ambiente3d.js).
    // op.estudio (mesa nueva, 24 dic 2026): quien monta la pieza trae su propia luz, con la misma forma que ambiente3d.crear
    // (app/sala/mesa3d-luz.js); vale para cualquier pieza, traiga o no spec.ambiente.
    const crearAmbiente = op && op.estudio ? op.estudio : spec.ambiente && root.Kit && root.Kit.ambiente3d ? root.Kit.ambiente3d.crear : null;
    const amb = crearAmbiente ? crearAmbiente(T, { escena, camara, pintor: renderer, recompilar: () => { if (compilado) compilado = false; }, caja, cv, pie, ahorro: ah, oscuro,
      leer: () => ({ giro, inc, dist }),
      fijar: v => { if (v.giro !== undefined) giro = v.giro; if (v.inc !== undefined) inc = Math.max(incMin(inc), v.inc); if (v.dist !== undefined) dist = v.dist; pedir(); },
      pedir }, spec) : null;
    if (amb) spec = amb.envolver(spec);

    // Ayudas de dibujo comunes: material mate, barra (cilindro entre dos puntos) y flecha (asta y punta).
    const material = (c, o) => amb ? amb.material(c, o) : new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {}));
    const barra = (de, a, r, color) => {
      const v = new T.Vector3().subVectors(a, de), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), Math.max(8, SEG / 2)), material(color));
      m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize());
      return m;
    };
    const flecha = (de, a, r, color) => {
      const g = new T.Group(), v = new T.Vector3().subVectors(a, de), largo = v.length(), punta = Math.min(0.32, largo * 0.4);
      const u = v.clone().normalize(), fin = de.clone().addScaledVector(u, largo - punta);
      g.add(barra(de, fin, r, color));
      const c = new T.Mesh(new T.CylinderGeometry(0, r * 2.6, punta, Math.max(8, SEG / 2)), material(color));
      c.position.copy(fin).addScaledVector(u, punta / 2); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u);
      g.add(c);
      return g;
    };
    const etiqueta = (pos, texto, o) => {
      const el = document.createElement('span');
      el.className = `kit-3d-etq${o && o.color ? ` var ${o.color}` : ''}${o && o.letra ? ' ec-letra' : ''}`;
      el.textContent = texto;
      capaEtq.appendChild(el);
      etiquetas.push({ pos: pos.clone(), el });
      return el;
    };
    const moverEtiqueta = (el, pos, texto) => { const e = etiquetas.find(x => x.el === el); if (!e) return; e.pos.copy(pos); if (texto !== undefined && el.textContent !== texto) el.textContent = texto; };
    // La cámara, para la pieza que mueve su encuadre con lo que anima (geo-corte-3d: la plantilla que se abre): leer y
    // fijar giro, inc y dist; partida cambia la vista y la distancia a las que vuelve «Vista inicial».
    const encuadre = {
      leer: () => ({ giro, inc, dist }),
      fijar: v => { if (v.giro !== undefined) giro = v.giro; if (v.inc !== undefined) inc = v.inc; if (v.dist !== undefined) dist = Math.max(DMIN, Math.min(DMAX, v.dist)); pedir(); },
      partida: (v, d0) => { if (v) vista = { giro: v.giro, inclinacion: v.inclinacion }; if (d0 !== undefined) { D0 = d0; DMIN = spec.distMin || D0 * 0.5; DMAX = spec.distMax || D0 * 1.7; } },
    };
    const h = { SEG, ahorro: ah, estudio: !!(op && op.estudio), oscuro, varCss, material, barra, flecha, etiqueta, moverEtiqueta, pedir, encuadre };
    // Al rearmar, los materiales viejos se sueltan después de dibujar los nuevos: si se sueltan antes, three.js borra su
    // programa de sombreado y lo compila otra vez en cada cambio (medido: 115 ms de congelamiento por paso de un control).
    let jubilados = [];
    const jubilar = () => { const xs = jubilados; jubilados = []; for (const m of xs) m.dispose(); };
    function limpiar() {
      escena.remove(grupo);
      grupo.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) jubilados.push(o.material); });
      grupo = new T.Group(); escena.add(grupo); tocables = []; manijas = [];
      capaEtq.innerHTML = ''; etiquetas = [];
    }
    function poner(d, e) {
      limpiar();
      const r = spec.construir(T, grupo, d, e || {}, h) || {};
      tocables = r.tocables || []; manijas = r.manijas || [];
      cv.setAttribute('aria-label', `${r.aria || ''} Gírala con el dedo o con las flechas del teclado; con + y − se acerca.`.trim());
      pedir();
    }

    cv.addEventListener('keydown', ev => {
      const k = ev.key;
      if (k === 'ArrowLeft') giro -= 15; else if (k === 'ArrowRight') giro += 15;
      else if (k === 'ArrowUp') inc = Math.max(incMin(inc), inc - 15); else if (k === 'ArrowDown') inc = Math.min(85, inc + 15);
      else if (k === '+' || k === '=') { acercar(1.15); ev.preventDefault(); return; }
      else if (k === '-') { acercar(1 / 1.15); ev.preventDefault(); return; }
      else if (k === 'Home') { inicio(); ev.preventDefault(); return; } else return;
      ev.preventDefault(); pedir();
    });
    pie.querySelector('.kit-3d-inicio').addEventListener('click', inicio);
    // Android puede cortar el 3D (otra app pidió memoria, o la pantalla se apagó): montar pone el plano y lo rearma.
    cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); if (perdido) perdido(); });
    cv.addEventListener('wheel', ev => {
      if (!ev.ctrlKey && !caja.closest('.te-lupa, .m3-escena')) return;          // la rueda sola desplaza la página
      ev.preventDefault(); acercar(ev.deltaY < 0 ? 1.12 : 1 / 1.12);
    }, { passive: false });

    // Girar con un dedo, acercar con dos; tocar sin arrastrar dice qué es (spec.tocar).
    const dedos = new Map(); let pellizco = null, abajo = null, agarre = null;
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    // Rayo de la cámara por el punto del dedo, con la figura en su giro actual.
    const rayoDe = ev => {
      const r = cv.getBoundingClientRect();
      ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      grupo.rotation.set(rad(inc), rad(giro), 0, 'XYZ'); grupo.updateMatrixWorld(true);
      ray.setFromCamera(ptr, camara);
      return ray;
    };
    // Manijas 3D, el único arrastre de las piezas: el dedo sobre una manija la mueve en vez de girar la figura. Lo que se
    // avisa es el punto del dedo en el plano de la manija o, si la pieza trae spec.arrastrar, los controles que pide.
    const avisar = (id, que) => (destino || caja).dispatchEvent(new CustomEvent('kit3d:arrastra', { bubbles: true, detail: Object.assign({ id, fin: false }, que) }));
    const llevar = ev => {
      const r = rayoDe(ev).ray.clone().applyMatrix4(grupo.matrixWorld.clone().invert());
      if (spec.arrastrar) { const cambio = spec.arrastrar(agarre.obj, r, datosActual, T); if (cambio) avisar(agarre.que, { cambio }); return; }
      const p = r.intersectPlane(agarre.plano, new T.Vector3());
      if (p) avisar(agarre.que, { punto: { x: p.x, y: p.y, z: p.z } });
    };
    const soltarManija = () => { const que = agarre.que; agarre = null; cv.classList.remove('arrastrando'); avisar(que, { fin: true, sigue: spec.alSoltar === 'sigue' }); };
    cv.addEventListener('pointerdown', ev => {
      dedos.set(ev.pointerId, ev); cv.setPointerCapture(ev.pointerId);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pellizco = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), dist }; abajo = null; if (agarre) soltarManija(); return; }
      if (manijas.length) {
        const hit = rayoDe(ev).intersectObjects(manijas, true)[0];
        let o = hit && hit.object; while (o && !manijas.includes(o)) o = o.parent;
        if (o && o.userData.arrastre) {
          const n = new T.Vector3(...(o.userData.normal || [0, 0, 1])).normalize();
          const local = grupo.worldToLocal(hit.point.clone());
          agarre = { id: ev.pointerId, obj: o, que: o.userData.arrastre, plano: new T.Plane().setFromNormalAndCoplanarPoint(n, local) };
          abajo = null; cv.classList.add('arrastrando');
          llevar(ev);
          return;
        }
      }
      abajo = { x: ev.clientX, y: ev.clientY, g: giro, i: inc, movio: false };
    });
    cv.addEventListener('pointermove', ev => {
      if (dedos.has(ev.pointerId)) dedos.set(ev.pointerId, ev);
      if (agarre && ev.pointerId === agarre.id) { llevar(ev); return; }
      if (pellizco && dedos.size === 2) {
        const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (pellizco.d > 0) { dist = Math.max(DMIN, Math.min(DMAX, pellizco.dist * pellizco.d / Math.max(1, d))); pedir(); }
        return;
      }
      if (!abajo) return;
      const dx = ev.clientX - abajo.x, dy = ev.clientY - abajo.y;
      if (!abajo.movio && Math.hypot(dx, dy) < 6) return;
      if (!abajo.movio) caja.dispatchEvent(new CustomEvent('kit3d:gira', { bubbles: true }));   // el juego pausa lo que gira solo
      abajo.movio = true; giro = abajo.g + dx * 0.6; inc = Math.max(incMin(abajo.i), Math.min(85, abajo.i + dy * 0.6)); pedir();
    });
    const soltarDedo = ev => {
      dedos.delete(ev.pointerId); if (dedos.size < 2) pellizco = null;
      if (agarre && ev.pointerId === agarre.id) { soltarManija(); return; }
      const fue = abajo; abajo = null;
      if (!fue || fue.movio || ev.type === 'pointercancel' || !tocables.length) return;
      const r = cv.getBoundingClientRect();
      ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      grupo.rotation.set(rad(inc), rad(giro), 0, 'XYZ'); grupo.updateMatrixWorld(true);
      ray.setFromCamera(ptr, camara);
      const hit = ray.intersectObjects(tocables, true)[0];
      if (!hit) return;
      let o = hit.object; while (o && !tocables.includes(o)) o = o.parent;
      const dice = spec.tocar ? spec.tocar(o || hit.object, hit) : '';   // hit.instanceId: qué copia de una InstancedMesh
      if (dice) nota.textContent = dice;
      if (op && op.alTocar) op.alTocar(o || hit.object);
      // Toque que elige (Mesa 5, 17 dic): un tocable con userData.toque = '<id>' avisa el punto tocado como un arrastre 3D
      // de un solo cuadro (kit3d:arrastra con ese id y fin), sin quitarle el giro al dedo que se arrastra.
      const ud = (o || hit.object).userData;
      if (ud && ud.toque) { const q = grupo.worldToLocal(hit.point.clone()); avisar(ud.toque, { punto: { x: q.x, y: q.y, z: q.z } }); avisar(ud.toque, { fin: true }); }
    };
    cv.addEventListener('pointerup', soltarDedo);
    cv.addEventListener('pointercancel', soltarDedo);

    return {
      poner(d, e, nuevaVista) {
        datosActual = d;
        if (nuevaVista) { fijarD0(d); vista = spec.vista(d); giro = vista.giro; inc = vista.inclinacion; dist = D0; nota.textContent = ''; }
        // Ruta rápida de la animación: misma forma → mover lo armado (sin rearmar ni liberar memoria en cada cuadro).
        const f = spec.forma && spec.mover ? spec.forma(d, e || {}) : null;
        if (!nuevaVista && f !== null && f === formaActual && spec.mover(T, grupo, d, e || {}, h) !== false) { pedir(); return; }
        formaActual = f;
        poner(d, e);
      },
      acercar, inicio,
      soltar() {
        acabo = true; clearTimeout(repaso); ro.disconnect(); root.removeEventListener && root.removeEventListener('kit3d:medir', tamano); if (amb) amb.soltar();
        try { limpiar(); jubilar(); renderer.dispose(); const x = renderer.getContext().getExtension('WEBGL_lose_context'); if (x && !renderer.getContext().isContextLost()) x.loseContext(); }
        catch (e) { /* el contexto ya estaba perdido */ }
      },
    };
  }

  function montar(el, spec, op) {
    const caja = document.createElement('div');
    caja.className = 'kit-3d';
    el.innerHTML = ''; el.appendChild(caja);
    let datos = null, estado = {}, v = null, aviso = '', fin = false, clave = '', cortado = false;
    const pintarPlano = () => {
      if (!datos) return;
      caja.innerHTML = spec.plano(datos, estado) + (aviso ? `<p class="kit-3d-nota">${aviso}</p>` : '')
        + (cortado ? '<button type="button" class="btn borde kit-3d-volver">Volver al 3D</button>' : '');
    };
    const armar = () => {
      try { v = vivo(caja, spec, op, perdido, el); cortado = false; aviso = ''; if (datos) v.poner(datos, estado, true); return true; }
      catch (e) { v = null; return false; }
    };
    function perdido() {
      if (fin) return;
      if (v) v.soltar();
      v = null; cortado = true; aviso = 'El equipo pausó el 3D para ahorrar memoria.';
      pintarPlano();
    }
    const reintentar = () => { if (fin || !cortado) return; if (!armar()) { aviso = 'Vista plana: este equipo no pudo volver al 3D.'; pintarPlano(); } };
    caja.addEventListener('click', ev => { if (ev.target.closest('.kit-3d-volver')) reintentar(); });
    const alVolver = () => { if (document.visibilityState === 'visible') reintentar(); };
    document.addEventListener('visibilitychange', alVolver);
    cargarTres().then(ok => {
      if (fin) return;
      if (!ok) { aviso = 'Vista plana: este equipo no dibuja en 3D.'; pintarPlano(); return; }
      if (!armar()) { aviso = 'Vista plana: este equipo no pudo dibujar en 3D.'; pintarPlano(); }
    });
    return {
      actualizar(d, e) {
        const k = spec.clave(d);
        const nueva = k !== clave; clave = k;
        datos = d; estado = e || {};
        if (v) v.poner(datos, estado, nueva); else pintarPlano();
      },
      acercar(f) { if (v) v.acercar(f); },
      inicio() { if (v) v.inicio(); },
      soltar() { fin = true; document.removeEventListener('visibilitychange', alVolver); if (v) v.soltar(); v = null; },
      get enVivo() { return !!v; },
    };
  }

  return { montar, cargarTres };
});
