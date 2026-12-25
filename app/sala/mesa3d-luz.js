/*
 * Luz «estudio» de la mesa nueva (24 dic 2026). Vale para cualquier pieza 3D del kit sin tocarla: entra por
 * op.estudio de nucleo/kit/vivo3d.js, con la misma forma que Kit.ambiente3d.crear, y le presta su movimiento del marco
 * (entrada, inercia, vuelta a la vista inicial, latido).
 *
 *   const luz = Mesa3DLuz.nueva({ calidad: 2 });
 *   pieza.montar(el, { estudio: luz.crear });
 *   nueva({ marco: () => ({ arriba, abajo, izq, der }) })   px del lienzo que tapan los paneles: la figura se encuadra en lo libre y
 *                       la mesa sigue por debajo de ellos, sin corte
 *   luz.calidad(1)      cambia de escalón en vivo     luz.camara()  { giro, inc, dist }     luz.medidas()  última cuenta
 *
 * Qué pone:
 *   - una llave cálida que da sombra de verdad, un relleno frío y un contraluz; la llave se inclina con la figura, como si
 *     la cámara subiera o bajara, y no gira con ella: al girar, la sombra recorre la mesa;
 *   - reflejos: un cuarto pintado en un lienzo (dos ventanas de luz) que se ve en el borde de los objetos (Fresnel). El
 *     color de la variable queda al centro y el brillo en el canto: el tono no cambia (regla 4);
 *   - la mesa: un tablero que se pierde en la penumbra y un plato que gira con la figura, con marcas cada 10°;
 *   - las piezas que traen su piso y su pared pintados (planos sin luz, renderOrder −2) los ceden a esta mesa.
 *
 * Escalones (se entra en el 1; bajan solos si los cuadros se atrasan, app/sala/mesa3d.js):
 *   2  nitidez hasta 2×, sombra de 1024      1  nitidez hasta 1,5×, sombra de 512      0  1,25×, sombra pintada
 * Modo ahorro de la app (<html data-ahorro="1">): escalón 0, sin reflejos y con materiales mate.
 */
(function (root, fabrica) {
  const api = fabrica(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Mesa3DLuz = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const ESCALONES = [
    { nitidez: 1.25, sombra: 0, puntos: 0.9e6 },
    { nitidez: 1.5, sombra: 512, puntos: 1.2e6 },
    { nitidez: 2, sombra: 1024, puntos: 3.6e6 },
  ];
  const AIRE = 1.1;                    // la cámara se aleja un 10 %: deja ver el plato y la mesa alrededor
  const EQUIRECT = 303, SUMAR = 2;     // constantes de three.js que el paquete reducido no exporta

  // Clase de un material por lo que la pieza pide de él: decide cuánto refleja y si da sombra.
  function clase(o) {
    const x = o || {};
    if (x.transparent && (x.opacity === undefined ? 1 : x.opacity) < 0.75) return 'vidrio';
    if ((x.shininess || 0) >= 60) return 'metal';
    return 'mate';
  }
  const REFLEJO = { vidrio: { base: 0.05, borde: 0.55 }, metal: { base: 0.2, borde: 0.6 }, mate: { base: 0.02, borde: 0.2 } };

  // ¿Es el piso o la pared pintados que algunas piezas traen de escenario? (planos grandes, sin luz y detrás de todo)
  function esFondoPintado(m) {
    const p = m.geometry && m.geometry.parameters;
    return !!(m.isMesh && m.geometry.type === 'PlaneGeometry' && m.material && m.material.type === 'MeshBasicMaterial'
      && m.material.transparent && m.renderOrder <= -2 && p && Math.max(p.width, p.height) >= 5);
  }

  // Asiento de la figura: `r`, lo más lejos que llega del eje de giro; `y`, su punto más bajo. `previo` evita que la mesa
  // salte al cambiar una medida de la misma figura: el plato solo crece y la mesa solo baja.
  function asiento(r, y, previo) {
    const q = Math.max(1.1, r * 1.05 + 0.08);
    return previo ? { r: Math.max(previo.r, q), y: Math.min(previo.y, y) } : { r: q, y };
  }
  // Distancia al eje y de los puntos de una malla (una muestra de sus vértices, ya en coordenadas de la figura).
  function lejania(T, m, tmp) {
    const p = m.geometry.attributes.position; if (!p) return 0;
    const paso = Math.max(1, Math.floor(p.count / 160)); let r = 0;
    for (let k = 0; k < p.count; k += paso) { tmp.fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld); r = Math.max(r, Math.hypot(tmp.x, tmp.z)); }
    return r;
  }

  // ---------- Lienzos ----------
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return [c, c.getContext('2d')]; };
  let cuartoTex = null, tablaTex = null, sombraTex = null;
  function cuarto(T) {
    if (cuartoTex) return cuartoTex;
    const [c, g] = lienzo(512, 256);
    const f = g.createLinearGradient(0, 0, 0, 256);
    f.addColorStop(0, '#3d3733'); f.addColorStop(0.48, '#26211e'); f.addColorStop(0.52, '#3a2a22'); f.addColorStop(1, '#1a120e');
    g.fillStyle = f; g.fillRect(0, 0, 512, 256);
    const ventana = (x, y, w, h, color, borde) => {
      g.save(); g.filter = `blur(${borde}px)`; g.fillStyle = color; g.fillRect(x, y, w, h); g.restore();
    };
    ventana(300, 26, 92, 62, '#fff1de', 7);       // la ventana cálida, arriba a la derecha
    ventana(344, 26, 5, 62, '#6a5a50', 1);        // su travesaño
    ventana(96, 54, 34, 84, '#b9c6ea', 9);        // la fría, a la izquierda
    ventana(0, 8, 512, 9, '#8d8299', 6);          // el cielo raso
    cuartoTex = new T.CanvasTexture(c); cuartoTex.mapping = EQUIRECT; cuartoTex.colorSpace = T.SRGBColorSpace;
    return cuartoTex;
  }
  function tabla(T) {
    if (tablaTex) return tablaTex;
    const N = 1024, [c, g] = lienzo(N);
    let q = 9; const r = () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; };
    g.fillStyle = '#6b4a38'; g.fillRect(0, 0, N, N);
    const alto = N / 7;
    for (let i = 0; i < 7; i++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '30,16,10' : '190,130,95'},${0.05 + r() * 0.12})`; g.fillRect(0, i * alto, N, alto);
      for (let k = 0; k < 34; k++) {
        const y = i * alto + r() * alto, a = 1 + r() * 5, w = 0.004 + r() * 0.01, x0 = r() * 7;
        g.strokeStyle = `rgba(${r() < 0.7 ? '38,20,12' : '214,160,120'},${0.05 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 1.8;
        g.beginPath(); for (let x = 0; x <= N; x += 16) g.lineTo(x, y + a * Math.sin(x * w + x0)); g.stroke();
      }
      g.fillStyle = 'rgba(18,9,6,.55)'; g.fillRect(0, i * alto - 1.5, N, 3);
    }
    const p = g.createRadialGradient(N / 2, N / 2, N * 0.05, N / 2, N / 2, N * 0.42);      // la luz cae sobre el plato y se apaga hacia los bordes
    p.addColorStop(0, 'rgba(14,9,6,0)'); p.addColorStop(0.35, 'rgba(14,9,6,.32)'); p.addColorStop(0.7, 'rgba(14,9,6,.68)'); p.addColorStop(1, 'rgba(14,9,6,.86)');
    g.fillStyle = p; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'destination-in';
    const m = g.createRadialGradient(N / 2, N / 2, N * 0.16, N / 2, N / 2, N / 2);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.45, 'rgba(0,0,0,.82)'); m.addColorStop(0.75, 'rgba(0,0,0,.3)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, N, N);
    tablaTex = new T.CanvasTexture(c); tablaTex.colorSpace = T.SRGBColorSpace; tablaTex.anisotropy = 4;
    return tablaTex;
  }
  function mancha(T) {
    if (sombraTex) return sombraTex;
    const [c, g] = lienzo(128), s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    s.addColorStop(0, 'rgba(8,4,10,.85)'); s.addColorStop(0.5, 'rgba(8,4,10,.5)'); s.addColorStop(1, 'rgba(8,4,10,0)');
    g.fillStyle = s; g.fillRect(0, 0, 128, 128);
    sombraTex = new T.CanvasTexture(c); sombraTex.colorSpace = T.SRGBColorSpace;
    return sombraTex;
  }

  // El borde que refleja: se agrega al sombreador Phong justo antes de escribir el color. En el vidrio, además, el canto
  // se vuelve más opaco, que es lo que lo hace leer como vidrio y no como humo.
  function borde(sh) {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float m3f = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 3.0);
      #ifdef USE_ENVMAP
        outgoingLight += envColor.rgb * m3f * M3_BORDE;
      #endif
      #ifdef M3_VIDRIO
        diffuseColor.a = min(1.0, diffuseColor.a + 0.42 * m3f);
      #endif
      #include <opaque_fragment>`);
  }

  function nueva(op) {
    const cfg = Object.assign({ calidad: 2 }, op);
    let nivel = Math.max(0, Math.min(2, cfg.calidad)), viva = null;
    const cuenta = { triangulos: 0, llamadas: 0, cuadros: 0, armados: 0 };

    function crear(T, ctx, spec) {
      const A = root.Kit.ambiente3d, ah = !!ctx.ahorro;
      const base = A.crear(T, ctx, Object.assign(Object.create(spec), { ambiente: Object.assign({}, typeof spec.ambiente === 'object' ? spec.ambiente : {}, { suelo: false }) }));
      const { escena, caja } = ctx;
      caja.classList.remove('kit-3d-ambiente');
      for (const o of escena.children.filter(x => x.name === 'ambiente-luces')) escena.remove(o);

      // Luces. El pivote se inclina con la figura (lo que hace el dedo al subir o bajar es mover la cámara, no la mesa).
      const piv = new T.Group(); piv.name = 'm3-mesa';
      const cielo = new T.HemisphereLight(new T.Color('#cfc8ea'), new T.Color('#5a3d2e'), ah ? 1.5 : 0.7);
      const llave = new T.DirectionalLight(new T.Color('#ffe9cf'), ah ? 2.4 : 2.75);
      const relleno = new T.DirectionalLight(new T.Color('#aebcf0'), 0.7); relleno.position.set(-6, 2.5, 3);
      const contra = new T.DirectionalLight(new T.Color('#fff6ea'), 1.7); contra.position.set(-3, 5, -7);
      piv.add(cielo, llave, llave.target);
      if (!ah) piv.add(relleno, contra);
      escena.add(piv);

      // La mesa y el plato. Medidas unitarias: se escalan con el asiento de la figura.
      const tablero = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshPhongMaterial({ map: tabla(T), transparent: true, shininess: 22, specular: new T.Color('#4a3428'), depthWrite: false }));
      tablero.rotation.x = -Math.PI / 2; tablero.renderOrder = -6; tablero.receiveShadow = true;
      const huella = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: mancha(T), transparent: true, depthWrite: false }));
      huella.rotation.x = -Math.PI / 2; huella.renderOrder = -5;
      const plato = new T.Group();
      const disco = new T.Mesh(new T.CylinderGeometry(1, 1.02, 1, ah ? 32 : 72), material('#3a332f', { shininess: 40 }));
      disco.receiveShadow = true;
      const canto = new T.Mesh(new T.TorusGeometry(1, 0.012, 6, ah ? 32 : 72), material('#d9b98c', { shininess: 90 }));
      canto.rotation.x = Math.PI / 2; canto.position.y = 0.5;
      const pts = [];
      for (let k = 0; k < 36; k++) {
        const a = rad(k * 10), r0 = k % 9 === 0 ? 0.86 : 0.92;
        pts.push(new T.Vector3(r0 * Math.sin(a), 0.52, r0 * Math.cos(a)), new T.Vector3(0.965 * Math.sin(a), 0.52, 0.965 * Math.cos(a)));
      }
      const marcas = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: new T.Color('#e8cfa8'), transparent: true, opacity: 0.55 }));
      plato.add(disco, canto, marcas);
      piv.add(tablero, huella, plato);
      piv.traverse(o => { o.raycast = () => {}; });

      function material(c, o) {
        const color = new T.Color(c);
        if (ah) return new T.MeshLambertMaterial(quitarPhong(Object.assign({ color }, o || {})));
        const k = clase(o), R = REFLEJO[k];
        const m = new T.MeshPhongMaterial(Object.assign({ color, specular: new T.Color(k === 'metal' ? '#8a8290' : '#33303a'), shininess: k === 'metal' ? 90 : 42 }, o || {}));
        m.envMap = cuarto(T); m.combine = SUMAR; m.reflectivity = R.base;
        m.defines = Object.assign(m.defines || {}, { M3_BORDE: R.borde.toFixed(2) }, k === 'vidrio' ? { M3_VIDRIO: 1 } : {});
        m.onBeforeCompile = borde;
        return m;
      }
      function quitarPhong(o) { delete o.shininess; delete o.specular; return o; }

      // Al armar una figura: ceder el piso pintado, repartir sombras y sentarla en la mesa.
      const b3 = new T.Box3(), uno = new T.Box3(), punto = new T.Vector3();
      let puesto = null, clave = null;
      function vestir(grupo) {
        grupo.userData.m3 = true; cuenta.armados++;
        const rot = grupo.rotation.clone(), pos = grupo.position.clone();
        grupo.rotation.set(0, 0, 0); grupo.position.set(0, 0, 0); grupo.updateMatrixWorld(true);
        b3.makeEmpty();
        let piso = null, r = 0; const lejos = ctx.leer().dist, guardada = b => b.max.y < -4 * lejos || b.min.y > 4 * lejos;      // piezas que esperan fuera de cuadro
        grupo.traverse(o => {
          if (esFondoPintado(o)) {
            uno.setFromObject(o);
            if (uno.max.y - uno.min.y < 0.2) piso = piso === null ? uno.min.y : Math.min(piso, uno.min.y);
            o.visible = false; return;
          }
          if (o.visible === false || !o.material) return;
          if (o.isLine || o.isPoints) { uno.setFromObject(o); if (!uno.isEmpty() && !guardada(uno)) { b3.union(uno); r = Math.max(r, lejania(T, o, punto)); } return; }
          if (!o.isMesh) return;
          const m = o.material, op1 = m.transparent ? m.opacity : 1;
          if (op1 <= 0.01) return;
          const luz = m.type !== 'MeshBasicMaterial';
          o.castShadow = luz && op1 >= 0.75; o.receiveShadow = luz && op1 >= 0.75;
          if (o.isInstancedMesh) {                       // sus copias se mueven: no definen la mesa, salvo que la pieza diga que sí
            if (!(spec.mesa && spec.mesa.copias)) return;
            uno.setFromObject(o); if (uno.isEmpty() || guardada(uno)) return;
            b3.union(uno); r = Math.max(r, Math.abs(uno.min.x), Math.abs(uno.max.x), Math.abs(uno.min.z), Math.abs(uno.max.z)); return;
          }
          uno.setFromObject(o); if (guardada(uno)) return;
          b3.union(uno); r = Math.max(r, lejania(T, o, punto));
        });
        grupo.rotation.copy(rot); grupo.position.copy(pos);
        if (b3.isEmpty()) {                              // solo copias (un átomo, un gas): flota sobre un plato según el encuadre
          const D = ctx.leer().dist; r = D * 0.2; b3.min.set(-r, -D * 0.27, -r); b3.max.set(r, D * 0.2, r);
        }
        const k = spec.clave && viva.datos ? spec.clave(viva.datos) : '';
        if (k !== clave) { clave = k; puesto = null; }
        puesto = asiento(r, piso === null ? b3.min.y - 0.02 : piso, puesto);
        // Una figura que ya trae su propio escritorio es más grande que el encuadre: va directo sobre la mesa, sin plato.
        const suelta = puesto.r > lejos * 0.5; plato.visible = !suelta;
        const g = suelta ? 0.02 : 0.05 * puesto.r + 0.06, alto = Math.max(1, b3.max.y - puesto.y);
        plato.scale.set(puesto.r, g, puesto.r); plato.position.y = puesto.y - g / 2;
        tablero.position.y = puesto.y - g; tablero.scale.setScalar(Math.min(puesto.r, lejos * 0.6) * 5 + 4);
        huella.position.y = puesto.y - g + 0.01; huella.scale.setScalar(puesto.r * 1.5);
        const L = Math.max(puesto.r * 1.5, alto) + 1.2;
        llave.position.set(L * 0.62, puesto.y + L * 1.9, L * 0.95); llave.target.position.set(0, puesto.y + alto * 0.3, 0);
        const s = llave.shadow.camera; s.left = s.bottom = -L; s.right = s.top = L; s.near = 0.1; s.far = L * 4.5; s.updateProjectionMatrix();
      }

      // El encuadre: la cámara mira la parte libre del lienzo y dibuja también lo que queda detrás de los paneles.
      function encuadrar() {
        const m = cfg.marco && cfg.marco(), cam = ctx.camara, W = ctx.cv.clientWidth, H = ctx.cv.clientHeight; if (!m || !cam || !W || !H) return;
        const w = Math.max(120, W - m.izq - m.der), h = Math.max(120, H - m.arriba - m.abajo), v = cam.view;
        if (v && v.enabled && cam.aspect === w / h && v.fullWidth === w && v.offsetX === -m.izq && v.offsetY === -m.arriba && v.width === W && v.height === H) return;
        cam.setViewOffset(w, h, -m.izq, -m.arriba, W, H);
      }

      // La cuenta de cada cuadro y el escalón: el lienzo de three.js llega recién al dibujar.
      let hecho = -1;
      function ajustar(r) {
        const E = ESCALONES[ah ? 0 : nivel];
        hecho = nivel;
        r.shadowMap.enabled = E.sombra > 0; r.shadowMap.type = 1;
        llave.castShadow = E.sombra > 0;
        if (E.sombra && llave.shadow.mapSize.x !== E.sombra) { llave.shadow.mapSize.set(E.sombra, E.sombra); if (llave.shadow.map) { llave.shadow.map.dispose(); llave.shadow.map = null; } }
        llave.shadow.bias = -0.0006; llave.shadow.normalBias = 0.03; llave.shadow.radius = 3; llave.shadow.intensity = 0.9;
        huella.material.opacity = E.sombra ? 0.5 : 0.95;
        const n = Math.min(E.nitidez, root.devicePixelRatio || 1, Math.max(1, Math.sqrt(E.puntos / Math.max(1, ctx.cv.clientWidth * ctx.cv.clientHeight))));      // y no más puntos que los del escalón
        if (Math.abs(r.getPixelRatio() - n) > 0.01) r.setPixelRatio(n);
      }
      escena.onAfterRender = r => { cuenta.triangulos = r.info.render.triangles; cuenta.llamadas = r.info.render.calls; cuenta.cuadros++; };

      const inst = {
        opciones: base.opciones, material, pulso: base.pulso, datos: null,
        antesDeDibujar(grupo) {
          if (hecho !== nivel) { if (hecho >= 0) ctx.recompilar(); ajustar(ctx.pintor); }
          encuadrar();
          base.antesDeDibujar(grupo);
          if (!grupo.userData.m3) vestir(grupo);
          const v = ctx.leer();
          piv.rotation.x = rad(v.inc); plato.rotation.y = rad(v.giro); piv.position.y = grupo.position.y;
          if (cfg.alDibujar) Promise.resolve().then(cfg.alDibujar);   // después de que la base ubique los rótulos
        },
        envolver(s) {
          const e = base.envolver(s), d = Object.create(e);
          d.distancia = x => { inst.datos = x; const D = typeof e.distancia === 'function' ? e.distancia(x) : (e.distancia || 7.2); return D * AIRE * ((s.mesa && s.mesa.cerca) || 1); };
          return d;
        },
        leer: ctx.leer, fijar: ctx.fijar, pedir: ctx.pedir,
        soltar() { base.soltar(); if (viva === inst) viva = null; tablero.geometry.dispose(); tablero.material.dispose(); if (llave.shadow.map) llave.shadow.map.dispose();
          },        // las texturas pintadas quedan guardadas para la mesa siguiente
      };
      viva = inst;
      return inst;
    }

    return {
      crear, pedir: () => { if (viva) viva.pedir(); },
      calidad(n) { if (n !== undefined && n !== nivel) { nivel = Math.max(0, Math.min(2, n)); if (viva) viva.pedir(); } return nivel; },
      camara: () => (viva ? viva.leer() : null),
      girar(v) { if (viva) viva.fijar(v); },
      armados: () => cuenta.armados,
      medidas: () => Object.assign({ calidad: nivel }, cuenta),
    };
  }

  return { nueva, clase, esFondoPintado, asiento, ESCALONES };
});
