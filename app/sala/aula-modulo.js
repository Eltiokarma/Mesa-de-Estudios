/* Módulos del aula: carga uno (malla cuantizada + color con la luz horneada) y lo deja listo para el salón.
   Modulo.cargar(curso, { THREE, base, pedir }) → Promise<{ grupo, temas:[{ i, id, rama, centro:[x,y,z], radio }], camaras, resaltar(i | -1), mover(t), cerca(sí | no), soltar() }>
   De lejos se dibuja una malla de unos 5 mil triángulos; la fina baja al acercarse. Una llamada de dibujo por módulo, más otra si hay vidrio. Lo hace herramientas/aula3d/horno_modulo.py. Formato: docs/aula-modulos.md. */
(function (raiz) {
  'use strict';
  const MAXP = 12;
  const inflar = async b => {
    const u = new Uint8Array(b); if (u[0] !== 31 || u[1] !== 139) return u;     // algunos servidores ya lo entregan descomprimido
    return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  };
  // Diferencias en zigzag, byte bajo y alto por separado (el último bloque trae un tercer byte)
  function columna(b, p, n, tres) { const s = new Uint32Array(n); let a = 0; for (let k = 0; k < n; k++) { const z = b[p + k] | b[p + n + k] << 8 | (tres ? b[p + 2 * n + k] << 16 : 0); a += z & 1 ? -(z + 1) / 2 : z / 2; s[k] = a; } return s; }

  function abrir(b, f) {
    const n = f.vertices, c = []; let p = 0; for (let k = 0; k < 7; k++) { c.push(columna(b, p, n)); p += 2 * n; }
    const indice = columna(b, p, f.indices, true), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), marca = new Float32Array(n * 2);
    for (let k = 0; k < n; k++) { for (let j = 0; j < 3; j++) pos[3 * k + j] = f.min[j] + c[j][k] * f.esc; uv[2 * k] = c[3][k] / 4095; uv[2 * k + 1] = c[4][k] / 4095; marca[2 * k] = c[5][k]; marca[2 * k + 1] = c[6][k]; }
    return { pos, uv, marca, indice: n < 65536 ? new Uint16Array(indice) : indice };
  }
  const quieto = () => !!(raiz.document && document.documentElement.dataset && document.documentElement.dataset.quieto);
  const imagen = u => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(new Error('No cargó ' + u)); i.src = u; });

  async function cargar(curso, op) {
    op = op || {}; const T = op.THREE || raiz.THREE, base = (op.base || 'sala/aula/') + curso, img = op.imagen || imagen;
    const traer = op.traer || (u => fetch(u).then(r => { if (!r.ok) throw new Error('No cargó ' + u); return r; }));
    const f = await traer(base + '.json').then(r => r.json()), datos = l => Promise.all([traer(base + (l ? '-lejos.bin' : '.bin')).then(r => r.arrayBuffer()).then(inflar), img(base + (l ? '-lejos.webp' : '.webp'))]).then(([b, i]) => ({ f: l ? f.lejos : f, d: abrir(b, l ? f.lejos : f), i }));
    const At = Object.getPrototypeOf(T.Float32BufferAttribute); let cerca = !!op.cerca || !f.lejos; const uno = await datos(!cerca);
    const tex = i => { const t = new T.CanvasTexture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = op.anisotropia || 4; return t; };
    const mapa = tex(uno.i);
    const u = { uTema: { value: 0 }, uAlza: { value: 0 }, uPartes: { value: Array.from({ length: MAXP }, () => new T.Matrix4()) }, uCentro: { value: new T.Vector3() }, uHay: { value: 0 } };
    const parche = vidrio => s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = 'attribute vec2 marca; uniform float uTema, uAlza; uniform vec3 uCentro; uniform mat4 uPartes[' + MAXP + ']; varying float vSel;' + (vidrio ? ' attribute vec2 octa; varying vec3 vN, vV;' : '') + '\n' +
        s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; int g = int(marca.y + .5); if (g > 0) transformed = (uPartes[g - 1] * vec4(transformed, 1.)).xyz;
        vSel = step(abs(marca.x - uTema), .25) * step(.5, uTema); transformed = mix(transformed, uCentro + (transformed - uCentro) * 1.16 + vec3(0., .035, 0.), vSel * uAlza);` + (vidrio ? `
        vec2 o = octa * 2. - 1.; vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.);
        vN = mat3(modelMatrix) * normalize(n); vV = cameraPosition - (modelMatrix * vec4(transformed, 1.)).xyz;` : ''));
      s.fragmentShader = 'uniform float uAlza; varying float vSel;' + (vidrio ? ' varying vec3 vN, vV;' : '') + '\n' + s.fragmentShader.replace('#include <map_fragment>', vidrio ? `
        vec3 N = normalize(vN), V = normalize(vV); float b = 1. - abs(dot(N, V)), f = b * b * b; vec3 r = reflect(-V, N);
        float l = smoothstep(.9, .97, dot(r, normalize(vec3(-.45, .75, .5)))) * .75 + smoothstep(.93, .985, dot(r, normalize(vec3(.75, .45, .45)))) * .35;
        diffuseColor = vec4(mix(vec3(.62, .82, .76), vec3(1.), clamp(l + f * .5, 0., 1.)), clamp(.05 + .55 * f + l, 0., .92));` : '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.28 + .035, vSel * uAlza);');
    };
    const mat = v => { const m = new T.MeshBasicMaterial(v ? { transparent: true, depthWrite: false, side: T.DoubleSide } : { map: mapa }); m.onBeforeCompile = parche(v); m.customProgramCacheKey = () => 'aula-' + v; return m; };
    // Las dos geometrías (lo opaco y el vidrio) de una malla: la de lejos o la de cerca.
    const armar = ({ f, d }) => {
      const atr = { p: new T.Float32BufferAttribute(d.pos, 3), u: new T.Float32BufferAttribute(d.uv, 2), m: new T.Float32BufferAttribute(d.marca, 2) };
      const geo = (a, n) => { const g = new T.BufferGeometry(); g.setAttribute('position', atr.p); g.setAttribute(a ? 'octa' : 'uv', atr.u); g.setAttribute('marca', atr.m); g.setIndex(new At(a === 0 && n === f.indices ? d.indice : d.indice.subarray(a, a + n), 1)); g.computeBoundingSphere(); return g; };
      return f.opaco < f.indices ? [geo(0, f.opaco), geo(f.opaco, f.indices - f.opaco)] : [geo(0, f.opaco)];
    };
    const grupo = new T.Group(); grupo.name = curso; const hay = {}; hay[cerca ? 'fina' : 'lejos'] = { g: armar(uno), t: mapa, f: uno.f }; let pide = cerca, trae = null, fallo = false;
    const mallas = Object.values(hay)[0].g.map((g, k) => { const m = new T.Mesh(g, mat(!!k)); if (k) m.renderOrder = 2; grupo.add(m); return m; });
    // ---- movimiento de las partes: cada curso dice cómo se mueven las suyas ----
    const ejes = f.partes.map(p => ({ n: p.n, c: new T.Vector3().fromArray(p.eje), d: new T.Vector3().fromArray(p.dir) })), q = new T.Quaternion(), A = new T.Matrix4(), B = new T.Matrix4();
    const girar = (k, a) => { const e = ejes[k], M = u.uPartes.value[k]; q.setFromAxisAngle(e.d, a); M.makeTranslation(e.c.x, e.c.y, e.c.z).multiply(A.makeRotationFromQuaternion(q)).multiply(B.makeTranslation(-e.c.x, -e.c.y, -e.c.z)); };
    const llevar = (k, x, y, z) => u.uPartes.value[k].makeTranslation(x, y, z);
    const indice = n => ejes.findIndex(e => e.n === n), rutas = f.rutas || {}, seguir = (n, t) => {      // una pieza que recorre su pista con las horas que dio la energía
      const r = rutas[n], k = indice(n); if (!r || k < 0) return; const fin = r.t[r.t.length - 1], s = Math.min(fin, t % (fin + r.pausa)); let a = 0, b = r.t.length - 1; while (b - a > 1) { const m = a + b >> 1; if (r.t[m] <= s) a = m; else b = m; }
      const q1 = (s - r.t[a]) / (r.t[b] - r.t[a] || 1), c = ejes[k].c, p = j => r.p[a][j] + (r.p[b][j] - r.p[a][j]) * q1; llevar(k, p(0) - c.x, p(1) - c.y, p(2) - c.z);
    };
    const mueve = (raiz.ModuloMueve || {})[curso], manos = { seguir, girar: (n, a) => { const k = indice(n); if (k >= 0) girar(k, a); }, llevar: (n, x, y, z) => { const k = indice(n); if (k >= 0) llevar(k, x, y, z); }, eje: n => ejes[indice(n)], partes: ejes.map(e => e.n) };
    let reloj = (raiz.ModuloPose || {})[curso] || 0; if (mueve) mueve(manos, reloj);      // la pose quieta: es la que se ve con «reducir movimiento»
    let sel = -1, alza = 0, meta = 0, antes = 0, ficha = uno.f;
    return {
      grupo, curso, camaras: f.camaras, temas: f.temas,
      get medidas() { return { triangulos: ficha.indices / 3, vertices: ficha.vertices, llamadas: mallas.length }; }, get fino() { return cerca; },
      /** Levanta e ilumina un tema; -1 lo suelta. Crece en mover(); con movimiento reducido (o con yaMismo), al instante. */
      resaltar(i, yaMismo) {
        if (i >= 0 && i !== sel) { sel = i; alza = 0; u.uTema.value = i + 1; u.uCentro.value.fromArray(f.temas[i].centro); u.uCentro.value.y -= f.temas[i].medida[1] / 2; } meta = i >= 0 ? 1 : 0;
        if (yaMismo || quieto()) { alza = meta; u.uAlza.value = alza; } if (op.pedir) op.pedir();
      },
      /** Segundos de cualquier reloj: el módulo lleva el suyo, así al volver sigue donde estaba y no salta. Devuelve true si algo cambió. */
      mover(t) {
        const dt = antes && t > antes && t - antes < .3 ? Math.min(.05, t - antes) : 0; antes = t; reloj += dt;
        if (alza !== meta) { alza += Math.sign(meta - alza) * Math.min(Math.abs(meta - alza), dt / .16); u.uAlza.value = alza * alza * (3 - 2 * alza); }
        if (mueve) mueve(manos, reloj); return !!mueve || alza !== meta;
      },
      /** cerca(true): la malla y la textura finas, que bajan la primera vez que hacen falta. cerca(false): vuelve a la liviana. */
      async cerca(si = true) {
        if (!f.lejos) return;      // un sitio «En preparación» trae una sola malla, ya liviana
        pide = si; if (!si) fallo = false; if (si && !hay.fina && !trae && !fallo) { trae = datos(false).then(q => { hay.fina = { g: armar(q), t: tex(q.i), f }; }, () => { fallo = true; }); await trae; trae = null; } else if (trae) return;
        const v = pide && hay.fina || hay.lejos || hay.fina; if (v.f === ficha) return; ficha = v.f; cerca = v === hay.fina; v.g.forEach((g, k) => { mallas[k].geometry = g; }); mallas[0].material.map = v.t; if (op.pedir) op.pedir();
      },
      soltar() { Object.values(hay).forEach(v => { v.g.forEach(g => g.dispose()); v.t.dispose(); }); mallas.forEach(m => m.material.dispose()); },
    };
  }
  /* Cómo se mueve cada módulo. Movimientos cortos, lentos y con sentido: nada gira por girar. */
  raiz.ModuloMueve = {
    algebra(m, t) {      // la balanza busca el equilibrio y lo encuentra: oscila cada vez menos
      const c = t % 14, a = .055 * Math.exp(-c * .32) * Math.sin(c * 1.9), e = m.eje('brazo'), L = 1.36; m.girar('brazo', a);
      m.llevar('plato-izq', L * (1 - Math.cos(a)), L * Math.sin(a), 0); m.llevar('plato-der', -L * (1 - Math.cos(a)), -L * Math.sin(a), 0); void e;
    },
    'razonamiento-matematico'(m, t) {
      const w = .35 * t, y = .5 - .5 * Math.cos(t * .7); m.llevar('pieza', 0, -.24 * y, 0); m.girar('rueda-24', w); m.girar('rueda-14', -w * 24 / 14); m.girar('rueda-10', w * 24 / 10); m.girar('aguja', .5 * Math.sin(t * .8) * Math.exp(-(t % 9) * .4));
    },
    aritmetica(m, t) {   // de a pocos, las cuentas pasan de un lado al otro
      m.partes.forEach((n, k) => { const s = Math.sin(t * .5 + k * .9), a = Math.max(0, s - .72) / .28, d = n.endsWith('izq') ? 1 : -1; m.llevar(n, d * .22 * a * a * (3 - 2 * a) * (k % 4 < 2 ? 1 : 0), 0, 0); });
    },
  };
  Object.assign(raiz.ModuloMueve, {
    geometria(m, t) { m.girar('compas', .5 * Math.sin(t * .35)); },      // el compás traza su arco ida y vuelta
    trigonometria(m, t) {      // el radio gira y la bolita copia su altura: eso es el seno
      const v = t * .45 % (2 * Math.PI), R = .82, w = .98; m.girar('radio', v); m.llevar('bolita', w * v / (2 * Math.PI), R * Math.sin(v), 0);
    },
    fisica(m, t) {      // cae la primera, sale la última: el impulso cruza la fila
      m.seguir('bola', t); const A = .6, c = Math.cos(2.2 * t); m.girar('pendulo-0', Math.max(0, c) * A); m.girar('pendulo-4', Math.min(0, c) * A);
    },
    quimica(m, t) { for (let k = 0; k < 5; k++) { const q = (t * .32 + k * .37) % 1, n = 'burbuja-' + k; m.llevar(n, .02 * Math.sin(t * 2 + k * 2), .02 * Math.sin(t * 1.7 + k) + (k > 2 ? .28 * q : 0), 0); } },
    'razonamiento-verbal'(m, t) { for (let k = 0; k < 5; k++) m.llevar('letra-' + k, 0, .035 * Math.sin(t * .8 + k * 1.3), .03 * Math.sin(t * .6 + k * 2.1)); },
  });
  raiz.ModuloPose = { fisica: 2.856, trigonometria: 1.94, quimica: 1.3, algebra: 13.9, 'razonamiento-matematico': 0, aritmetica: 0, geometria: 0, 'razonamiento-verbal': 0 };
  raiz.Modulo = { cargar, abrir, inflar };
  if (typeof module !== 'undefined') module.exports = raiz.Modulo;
})(typeof window !== 'undefined' ? window : globalThis);
