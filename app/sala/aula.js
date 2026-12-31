/* El aula: un salón en 3D por donde se camina (docs/sala.md, docs/aula-plano.md). La luz viene horneada en las texturas, así
 * que se pinta sin luces ni sombras en vivo y rinde en celulares modestos. Solo dibuja cuando algo se mueve.
 *
 *   Aula.puede()                 → hay WebGL 2
 *   Aula.abrir(caja, op)         → promesa con el aula { ir, letreros, tema, quieta, soltar… }. Hay una sola por página.
 *   op: { cursos: [{ id, nombre, unidades: [{ id, nombre, rama }] }], tocar({ tipo, curso, tema }), lugar(donde), lenta(), pizarra(ctx, w, h) }
 *
 * Ejes: metros, y arriba, la puerta en z = 0 y el fondo en z = -largo. La cámara es { x, y, z, giro, alza, campo } en radianes;
 * giro 0 mira al fondo y crece hacia la derecha.
 */
(function (root) {
'use strict';
const Aula = root.Aula = root.Aula || {};
const R = Math.PI / 180, OJO = 1.6, lim = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- Cuentas sueltas (con pruebas en aula.test.js) ----------
// Del sistema de un módulo al del salón. `s` es [x, y, giro en grados] del plano; p es [x, y, z] local con el frente hacia +z.
Aula.alSalon = (s, p) => { const a = s[2] * R, c = Math.cos(a), n = Math.sin(a); return [s[0] + p[0] * c + p[2] * n, p[1], -s[1] - p[0] * n + p[2] * c]; };
Aula.mira = (de, a) => { const x = a[0] - de[0], y = a[1] - de[1], z = a[2] - de[2]; return { giro: Math.atan2(x, -z), alza: Math.atan2(y, Math.hypot(x, z)) }; };
const corto = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));   // el mismo ángulo, por el lado más cercano
Aula.corto = corto;
// Por dónde se camina: se sale al pasillo, se avanza y se entra. Así nunca se cruza un módulo ni la mesa.
Aula.camino = (a, b, plano) => {
  const P = 1.05, enPasillo = q => Math.abs(q[0]) <= 1.75, pts = [a], mz = -plano.mesa[1];
  if (Math.hypot(b[0] - a[0], b[2] - a[2]) > 2.4) {
    if (!enPasillo(a)) pts.push([lim(a[0], -P, P), a[1], a[2]]);
    // La mesa del alumno está al medio del pasillo: se rodea por el lado del destino.
    const cruza = (a[2] - mz) * (b[2] - mz) < 0; if (cruza) { const l = (b[0] || a[0] || 1) > 0 ? 1.7 : -1.7; pts.push([l, OJO, mz]); }
    if (!enPasillo(b)) pts.push([lim(b[0], -P, P), b[1], b[2]]);
  }
  pts.push(b); return pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]) > 0.05);
};
// Punto a la fracción t (0 a 1) de un camino de tramos rectos, con las esquinas redondeadas (cuadrática entre medios).
Aula.enCamino = (pts, t) => {
  if (pts.length < 2) return pts[0];
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), T = L.reduce((a, b) => a + b, 0) || 1;
  const en = s => { s = lim(s, 0, T); let i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; } const u = L[i] ? s / L[i] : 1; return pts[i].map((v, k) => v + (pts[i + 1][k] - v) * u); };
  const s = t * T, r = Math.min(1.1, s, T - s), a = en(s - r), b = en(s + r), m = en(s); return m.map((v, k) => v * 0.5 + (a[k] + b[k]) * 0.25);
};
// Un viaje corto toma segundo y medio; el más largo, menos de cinco. Un toque lo termina al instante.
// Lo que piden las teclas apretadas, sumado. En diagonal no se va más rápido.
Aula.mando = t => { const n = (a, b) => (t[a] ? 1 : 0) - (t[b] ? 1 : 0), ade = n('ade', 'atr'), lado = n('lder', 'lizq'), d = ade && lado ? Math.SQRT1_2 : 1, giro = n('der', 'izq'), alza = n('arr', 'aba'); return { ade: ade * d, lado: lado * d, giro, alza, pide: !!(ade || lado || giro || alza) }; };
// Un paso: `d` hacia donde se mira y `l` de costado. No atraviesa paredes ni tu mesa: si caminas contra ella, la rodeas.
Aula.pisar = (c, d, l, largo, mesa) => {
  let x = lim(c.x + Math.sin(c.giro) * d + Math.cos(c.giro) * l, -1.9, 1.9), z = lim(c.z - Math.cos(c.giro) * d + Math.sin(c.giro) * l, -largo + 2, -0.6);
  if (Math.abs(x) < 1.3 && Math.abs(z + mesa) < 1.15) { if (Math.abs(c.x) >= 1.3) x = Math.sign(c.x) * 1.3; else { const va = Math.abs(z - c.z); z = c.z; if (Math.abs(x - c.x) < va) x = lim(c.x + (c.x < 0 ? -1 : 1) * va, -1.3, 1.3); } }
  return { x, z };
};
Aula.dura = largo => lim(420 + 330 * Math.sqrt(largo), 520, 1200);
const suave = t => t * t * t * (t * (6 * t - 15) + 10);
Aula.suave = suave;
const parte = t => t * t, llega = t => 1 - (1 - t) * (1 - t);      // un viaje cortado: arranca, y del otro lado termina de llegar
const paseo = t => suave(Math.pow(t, 0.86));      // arranca más rápido de lo que frena

Aula.puede = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch { return false; } };

// ---------- Cargar lo horneado ----------
const BASE = () => ((root.Sala && Sala.BASE) || '/app/sala/') + 'aula/';
const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const bin = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); });
const imagen = u => new Promise((si, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().then(() => si(i), () => si(i)) : si(i)); i.onerror = () => no(new Error(u)); i.src = u; });
const textura = (T, im, op = {}) => { const t = new T.CanvasTexture(im); t.colorSpace = op.lineal ? '' : T.SRGBColorSpace; t.anisotropy = op.anis || 4; if (op.repite) t.wrapS = t.wrapT = 1000; if (op.canal) t.channel = op.canal; return t; };
Aula.textura = textura; Aula.imagen = imagen;
// Malla del horno (herramientas/aula3d/horno.py): posiciones y uv en enteros de 16 bits.
Aula.malla = async (T, base) => {
  const [f, b, im] = await Promise.all([json(base + '.json'), bin(base + '.bin'), imagen(base + '.webp')]), At = Object.getPrototypeOf(T.Float32BufferAttribute);
  const q = new Uint16Array(b, 0, f.v * 3), w = new Uint16Array(b, f.v * 6, f.v * 2), I = f.corto ? Uint16Array : Uint32Array, ix = new I(b.slice(f.v * 10, f.v * 10 + f.i * I.BYTES_PER_ELEMENT));
  const mat = new T.MeshBasicMaterial({ map: textura(T, im) }), g = new T.Group(), piezas = {};
  for (const p of f.partes) {
    const n = p.v, po = new Float32Array(n * 3), geo = new T.BufferGeometry(), e = p.n ? p.eje : [0, 0, 0];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) po[i * 3 + k] = q[(p.v0 + i) * 3 + k] * f.esc + f.min[k] - e[k];
    geo.setAttribute('position', new T.Float32BufferAttribute(po, 3)); geo.setAttribute('uv', new At(w.slice(p.v0 * 2, (p.v0 + n) * 2), 2, true)); geo.setIndex(new At(ix.slice(p.i0, p.i0 + p.i), 1));
    const m = new T.Mesh(geo, mat); m.position.set(...e); m.matrixAutoUpdate = !!p.n; m.updateMatrix(); g.add(m); if (p.n) piezas[p.n] = m;
  }
  return { grupo: g, piezas, mat };
};

// ---------- Letreros y pizarra: se dibujan aquí para que el texto salga nítido ----------
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const LETRA = '"Archivo","Archivo Fallback",system-ui,sans-serif';
function letrero(T, nombre, p) {
  const W = 1024, H = 256, pal = nombre.split(' '), lin = nombre.length > 14 && pal.length > 1 ? [pal[0], pal.slice(1).join(' ')] : [nombre];
  const c = lienzo(W, H, (g, w, h) => {
    g.fillStyle = '#' + p.fondo; g.fillRect(0, 0, w, h); const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(255,248,232,.16)'); d.addColorStop(1, 'rgba(20,8,0,.14)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#' + p.luz; g.lineWidth = 7; g.strokeRect(17, 17, w - 34, h - 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6e6';
    let t = lin.length > 1 ? 96 : 150; g.font = `700 ${t}px ${LETRA}`; const m = Math.max(...lin.map(x => g.measureText(x).width)); if (m > w - 110) { t *= (w - 110) / m; g.font = `700 ${t}px ${LETRA}`; }
    lin.forEach((x, i) => g.fillText(x, w / 2, h / 2 + (i - (lin.length - 1) / 2) * t * 0.98 + t * 0.05));
  });
  const g = new T.Group(), cara = new T.Mesh(new T.PlaneGeometry(2.6, 0.65), new T.MeshBasicMaterial({ map: textura(T, c, { anis: 8 }), fog: false })), canto = new T.MeshBasicMaterial({ color: 0x8a6238 }), tabla = new T.Mesh(new T.BoxGeometry(2.66, 0.71, 0.05), canto);
  cara.position.z = 0.027; g.add(tabla, cara); for (const s of [-1, 1]) { const v = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1.5, 5), canto); v.position.set(s * 1.1, 1.1, 0); g.add(v); }
  return g;
}
function proyector(T, luz) {
  const g = new T.Group(), base = new T.Mesh(new T.CylinderGeometry(0.158, 0.172, 0.03, 64), [0, 1, 1].map(tapa => new T.MeshBasicMaterial(tapa ? { color: 0xf3ecdf } : { map: textura(T, lienzo(8, 64, c => { const d = c.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, '#fffaf0'); d.addColorStop(.18, '#e6dccb'); d.addColorStop(.8, '#b9ab95'); d.addColorStop(1, '#7d6f5c'); c.fillStyle = d; c.fillRect(0, 0, 8, 64); })) }))), col = new T.Color('#' + luz);
  const aro = new T.Mesh(new T.TorusGeometry(0.142, 0.008, 8, 40), new T.MeshBasicMaterial({ color: col })), lente = new T.Mesh(new T.CircleGeometry(0.12, 32), new T.MeshBasicMaterial({ map: textura(T, lienzo(64, 64, (c) => { const d = c.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, '#ffffff'); d.addColorStop(.45, '#fffaf0'); d.addColorStop(1, '#' + luz); c.fillStyle = d; c.fillRect(0, 0, 64, 64); })) }));
  aro.rotation.x = lente.rotation.x = -Math.PI / 2; base.position.y = 0.015; aro.position.y = 0.031; lente.position.y = 0.0315;
  const haz = new T.Mesh(new T.CylinderGeometry(0.3, 0.12, 0.5, 40, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: T.DoubleSide, map: textura(T, lienzo(4, 128, (c) => { const d = c.createLinearGradient(0, 128, 0, 0); d.addColorStop(0, 'rgba(255,255,255,.5)'); d.addColorStop(.45, 'rgba(255,255,255,.2)'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 4, 128); })) }));
  // La sombra con que se apoya en la mesa: sin ella parecía recortado encima.
  const sombra = new T.Mesh(new T.CircleGeometry(0.25, 40), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: textura(T, lienzo(128, 128, c => { const d = c.createRadialGradient(64, 64, 40, 64, 64, 64); d.addColorStop(0, 'rgba(74,48,26,.5)'); d.addColorStop(.5, 'rgba(74,48,26,.16)'); d.addColorStop(1, 'rgba(74,48,26,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); })) }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.set(0.02, 0.002, 0.012);
  haz.position.y = 0.29; haz.visible = false; g.add(sombra, base, aro, lente, haz); g.haz = haz; return g;
}

// ---------- Lo que no se puede hornear: el brillo del piso y el aire ----------
// El piso está encerado: devuelve las ventanas y la pared del fondo según desde dónde se mira. Es una cuenta por punto
// (dónde pega el rayo reflejado), sin pintar el salón dos veces. Cada tablilla refleja un poco distinto.
function encerar(m, plano) {
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vMundo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMundo = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = 'varying vec3 vMundo;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      { const float A = ${(plano.ancho / 2).toFixed(2)}, L = ${plano.largo.toFixed(2)};
        vec3 V = normalize(vMundo - cameraPosition), R = vec3(V.x, max(.0005, -V.y), V.z); float tabla = texture2D(map, vMapUv).g - .5, f = .035 + .965 * pow(1. - R.y, 5.);
        R.y *= 1. + tabla * .5; R.x += tabla * .03;
        float tx = (R.x > 0. ? A - vMundo.x : A + vMundo.x) / max(abs(R.x), 1e-4), tz = (R.z < 0. ? L + vMundo.z : -vMundo.z) / max(abs(R.z), 1e-4); vec3 luz = vec3(.78, .72, .63);
        vec3 costado = luz, fondo = luz; { float y = R.y * tx, z = vMundo.z + R.z * tx, b = .08 + tx * .035, p = L / 8.; float ve = smoothstep(2.8 - b, 2.8 + b, y) * (1. - smoothstep(4.3 - b, 4.3 + b, y)) * (1. - smoothstep(1.6 - b, 1.6 + b, abs(fract(-z / p) - .5) * p));
          costado = mix(luz, mix(vec3(.93, .96, .97), vec3(.55, .78, .95), smoothstep(2.9, 4.2, y)), ve); }
        if (R.z < 0.) { float y = R.y * tz, x = vMundo.x + R.x * tz, b = .08 + tz * .03; float pi = smoothstep(1.2 - b, 1.2 + b, y) * (1. - smoothstep(3.3 - b, 3.3 + b, y)) * (1. - smoothstep(3.6 - b, 3.6 + b, abs(x)));
          fondo = mix(mix(vec3(.34, .52, .5), vec3(.88, .83, .74), smoothstep(1.25 - b, 1.25 + b, y)), vec3(.08, .16, .14), pi); }
        luz = mix(fondo, costado, smoothstep(-.25, .25, (tz - tx) / min(tx, tz)));
        outgoingLight = mix(outgoingLight, luz, f * .5); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'aula-piso';
}
// Motas de polvo donde pasa el sol: están solo dentro de los rayos que entran por las ventanas del oeste (el rayo es el de luz.py).
function motas(T, plano) {
  const N = 260, p = new Float32Array(N * 3), a = 30 * R, g = 26 * R, d = [Math.cos(a) * Math.cos(g), -Math.sin(a), Math.cos(a) * Math.sin(g)], P = plano.largo / 8; let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const y = 2.85 + az() * 1.4, z = -((Math.floor(az() * 8) + 0.5) * P + (az() - 0.5) * 3.2), t = 1.5 + az() * (y / -d[1] - 1.6); p.set([-plano.ancho / 2 + d[0] * t, y + d[1] * t, z + d[2] * t], i * 3); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const hora = { value: 0 };
  const m = new T.PointsMaterial({ color: 0xfff6e0, size: 0.02, transparent: true, opacity: 0.6, depthWrite: false, blending: 2, fog: false, map: textura(T, lienzo(32, 32, c => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.35, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); })) });
  m.onBeforeCompile = q => { q.uniforms.hora = hora; q.vertexShader = 'uniform float hora;\n' + q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + .12 * vec3(sin(hora * .23 + position.z * 9.), sin(hora * .17 + position.x * 11.), cos(hora * .2 + position.y * 13.));'); };
  const nodo = new T.Points(geo, m); nodo.frustumCulled = false; return { nodo, hora };
}

// ---------- El aula ----------
let viva = null;
Aula.abrir = (caja, op) => viva || (viva = armar(caja, op).catch(e => { viva = null; throw e; }));
Aula.viva = () => viva;
// Tope de puntos por cuadro: en una pantalla muy grande (2,5K o 4K) se dibuja un poco menos fino desde el principio, en vez de arrancar a tirones y bajar después.
const PUNTOS = 5.6e6;
async function armar(caja, op) {
  const T = root.THREE, base = BASE(), plano = await json(base + 'plano.json'), quieto = () => !!document.documentElement.dataset.quieto;
  const el = document.createElement('div'); el.className = 'aula'; el.innerHTML = '<div class="aula-letreros"></div><div class="aula-letreros"></div>'; const hojas = el.firstChild, carteles = hojas.nextSibling;
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false }); r.outputColorSpace = T.SRGBColorSpace; r.setClearColor(0xcfe3f1); const cv = r.domElement; cv.className = 'aula-lienzo'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, 0.08, 70); cam.rotation.order = 'YXZ';
  const c = { x: 0, y: OJO, z: -1, giro: 0, alza: 0, campo: 66, corre: 0, lado: 0 }; let alturaDisco = 0;
  let w = 1, h = 1, dpr = Math.min(root.devicePixelRatio || 1, 1.75), raf = 0, sucio = true, margen = [0, 0], donde = { tipo: 'mesa' }, soltado = false, activa = true;

  // Lo primero que se ve: el salón y la mesa. Los módulos llegan enseguida, del más cercano al más lejano.
  const [salon, mesa, imPiso, imLoseta] = await Promise.all([Aula.malla(T, base + 'aula'), Aula.malla(T, base + 'mesa'), imagen(base + 'aula-piso.webp'), imagen(base + 'loseta.webp')]);
  esc.add(salon.grupo); mesa.grupo.position.set(plano.mesa[0], 0, -plano.mesa[1]); esc.add(mesa.grupo);
  const gp = new T.BufferGeometry(), A = plano.ancho / 2, L = plano.largo; gp.setAttribute('position', new T.Float32BufferAttribute([-A, 0, 0, A, 0, 0, A, 0, -L, -A, 0, -L], 3)); gp.setAttribute('uv', new T.Float32BufferAttribute([-A / 2, 0, A / 2, 0, A / 2, L / 2, -A / 2, L / 2], 2)); gp.setAttribute('uv1', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); gp.setIndex([0, 1, 2, 0, 2, 3]);
  const tl = textura(T, imLoseta, { repite: true, lineal: true, anis: 8 }), tp = textura(T, imPiso, { canal: 1 }); const suelo = new T.MeshBasicMaterial({ map: tl, lightMap: tp, lightMapIntensity: 2 * Math.PI }); encerar(suelo, plano); esc.add(new T.Mesh(gp, suelo));
  // Aire: lo lejano se aclara hacia el blanco cálido del día. Desde lo alto no, porque ahí se mira el salón como un mapa.
  const aire = esc.fog = { isFog: true, name: '', color: new T.Color(0xf4efe6), near: 12, far: 120 };
  const polvo = motas(T, plano); esc.add(polvo.nodo);
  const proy = { mesa: proyector(T, 'ffd9a0') }; proy.mesa.position.set(plano.mesa[0], 0.8, -plano.mesa[1] + 0.02); esc.add(proy.mesa);
  const mods = {};
  for (const [id, m] of Object.entries(plano.modulos)) {
    const g = new T.Group(), k = op.cursos.find(q => q.id === id); g.position.set(...Aula.alSalon(m.sitio, [0, 0, 0])); g.rotation.y = m.sitio[2] * R; esc.add(g); mods[id] = { id, g, m, temas: [], cam: null, pieza: null, k };
    if (!k) continue;
    const l = letrero(T, k.nombre, m); l.position.set(0, 3.42, 0.9); g.add(l); const p = proyector(T, m.luz), q = plano.proyector; p.position.set(q[0], q[2], -q[1]); p.visible = false; g.add(p); proy[id] = p;
  }
  // Pizarra del fondo: el avance de verdad, escrito con tiza.
  let pz = null; const pizarra = () => { if (!op.pizarra) return; const cz = lienzo(1024, 272, op.pizarra); if (!pz) { pz = new T.Mesh(new T.PlaneGeometry(7.1, 1.886), new T.MeshBasicMaterial({ transparent: true, map: textura(T, cz, { anis: 8 }) })); pz.position.set(0, 2.25, -L + 0.1); esc.add(pz); } else { pz.material.map.dispose(); pz.material.map = textura(T, cz, { anis: 8 }); } pedir(); };

  // ---------- Cámara ----------
  const vertical = () => h > w;
  const campo = b => (vertical() ? b : lim(b * 0.78, 40, 62));
  const V = new T.Vector3(), W2 = new T.Vector3();
  const enPantalla = p => { V.set(...p).project(cam); return { x: (V.x + 1) / 2 * w, y: (1 - V.y) / 2 * h, z: V.z, delante: V.z < 1 }; };
  const poner = () => { cam.position.set(c.x, c.y, c.z); cam.rotation.set(c.alza, -c.giro, 0); const co = Math.round(c.corre * h), la = Math.round(c.lado * w); if (cam.fov !== c.campo || !cam.view || cam.view.offsetY !== co || cam.view.offsetX !== la) { cam.fov = c.campo; cam.setViewOffset(w, h, la, co, w, h); } cam.updateMatrixWorld(); const arriba = c.y > 4.4; aire.near = arriba ? 60 : 12; aire.far = arriba ? 400 : 120; polvo.nodo.visible = !arriba; if (salon.piezas.techo) salon.piezas.techo.visible = !arriba; if (salon.piezas.sur) salon.piezas.sur.visible = !(arriba || c.z > -0.1); };
  // Los sitios donde se para la cámara. Todo en metros del salón.
  // Lo que se mira va al centro de lo que la cabecera y la consola dejan libre, sin inclinar la cámara.
  const libre = () => (margen[1] - margen[0]) / 2 / h;
  const vista = (de, a, f) => Object.assign({ x: de[0], y: de[1], z: de[2], campo: campo(f), corre: libre(), lado: 0 }, Aula.mira(de, a));
  const local = (id, p) => Aula.alSalon(plano.modulos[id].sitio, p);
  const sitio = d => {
    // Tu mesa se mira en diagonal: así el pasillo y la luz de las ventanas llevan hasta la pizarra.
    if (d.tipo === 'mesa') return vertical() ? vista([0.8, 2.1, -0.75], [-0.42, 1.02, -7.2], 74) : vista([1.35, 2, -0.75], [-1, 0.66, -8], 64);
    if (d.tipo === 'alto') return vertical() ? vista([0, 21, 7.5], [0, 0, -12.9], 66) : vista([0, 13.5, 6.5], [0, 0, -11.6], 74);
    if (d.tipo === 'pizarra') return vista([0, 1.75, vertical() ? -L + lim(3.85 / (Math.tan(33 * R) * w / h), 7.4, 13) : -L + 4.6], [0, 1.95, -L], vertical() ? 66 : 62);      // entera a lo ancho
    if (d.tipo === 'libre') return { x: d.x, y: OJO, z: d.z, giro: d.giro === undefined ? c.giro : d.giro, alza: -0.06, campo: campo(68), corre: libre(), lado: 0 };
    const K = (d.curso && mods[d.curso].cam) || {};
    if (d.tipo === 'curso') { return vertical() ? vista(local(d.curso, [0, 1.75, 5.8]), local(d.curso, [0, 1.35, 0]), 74) : vista(local(d.curso, [0, 1.7, 5.2]), local(d.curso, [0, 1.3, 0]), 74); }
    if (d.tipo === 'rama') { const k = (K.ramas || [])[d.rama], z = mods[d.curso].temas.find(q => q.i === d.tema);
      // El tema elegido queda al centro, visto desde el mismo lado que su rama.
      if (k && z) return vista(local(d.curso, z.centro.map((v, i) => v + k.de[i] - k.a[i])), local(d.curso, z.centro), 66);
      if (k) return vista(local(d.curso, k.de), local(d.curso, k.a), 66); return sitio({ tipo: 'curso', curso: d.curso }); }
    // Frente al proyector: la misma cámara con que se dibuja el holograma (Holo.camara), corrida para que la lente caiga donde él la
    // pide. Así la figura se para sobre el disco de verdad y no hay otra imagen de fondo que cambiar.
    const q = plano.proyector, g = d.curso ? plano.modulos[d.curso].sitio[2] * R : 0, p = d.curso ? local(d.curso, [q[0], q[2], -q[1]]) : [plano.mesa[0], 0.8, -plano.mesa[1] + 0.02], H = root.Holo;
    const ancha = w >= 900 && w / h > 1.15, y = d.curso ? alturaDisco || (ancha ? 0.72 : 0.405) : 1 - 124 / h;
    if (!H || !H.camara) return vista([p[0] + Math.sin(g) * 1.2, p[1] + 0.44, p[2] + Math.cos(g) * 1.2], p, 40);
    const v = ancha ? 'pc' : 'celular', k = H.CAMARAS[v], m = H.camara(v, w, h, y), F = k.foco * k.al * m.s, co = Math.cos(k.incl), si = Math.sin(k.incl), dy = -k.pos[1], dz = H.LENTE.z - k.pos[2], Z = dy * co - dz * si, Y = dy * si + dz * co;
    return { x: p[0] + Math.sin(g) * dy, y: p[1] + 0.022 + k.pos[2], z: p[2] + Math.cos(g) * dy, giro: -g, alza: -k.incl, campo: 2 * Math.atan(h / 2 / F) / R, corre: (h / 2 - F * Y / Z - m.lente[1]) / h, lado: (w / 2 - (d.curso ? m.lente[0] : w / 2)) / w };
  };
  let viaje = null, vel = { giro: 0, alza: 0 }, tecla = {}; const paso = { v: 0, l: 0, g: 0, a: 0, t: 0 };
  const ir = (d, opc = {}) => {
    const s = sitio(d); donde = d; if (gente) gente.ir(d); Object.entries(proy).forEach(([k, p]) => { p.visible = k === 'mesa' || k === d.curso; p.haz.visible = (d.tipo === 'mesa' && k === 'mesa' && !!op.hayLeccion()) || (d.tipo === 'holo' && k === 'mesa' && !d.curso); });
    vel.giro = vel.alza = paso.v = paso.l = paso.g = paso.a = 0; if (d.curso) acercar(d.curso); ubicarProyector(s);
    const cambia = Math.hypot(c.x - s.x, c.y - s.y, c.z - s.z) + Math.abs(corto(c.giro, s.giro)) > 0.05;
    // Con el movimiento reducido no se viaja: la imagen de antes se disuelve sobre la nueva, sin que nada se desplace.
    if (quieto() || opc.golpe || soltado) { if (cambia && !opc.golpe && !soltado) disolver(320); Object.assign(c, s); viaje = null; poner(); llego(); return pedir(); }
    const a = [c.x, c.y, c.z], b = [s.x, s.y, s.z], vuela = c.y > 3 || s.y > 3, pts = vuela ? [a, b] : Aula.camino(a, b, plano), largo = pts.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0), g1 = corto(c.giro, s.giro);
    // Al caminar lejos se mira hacia donde se va, y al final hacia lo que se vino a ver.
    const m = pts[Math.min(pts.length - 1, 2)], hacia = !vuela && largo > 4 ? corto(c.giro, Math.atan2(m[0] - a[0], -(m[2] - a[2]))) : null;
    viaje = { t0: 0, d: opc.dura || (vuela ? 1300 : Aula.dura(largo + Math.abs(g1 - c.giro) * 1.2)), pts, de: Object.assign({}, c), s, g1, hacia };
    // Un curso del otro lado del salón está a veinte metros: caminarlos entero hacía esperar casi cinco segundos. Se arranca hacia
    // allá, la imagen se disuelve y se aparece en los últimos pasos, ya llegando. Se entiende el rumbo, dura poco más de un segundo y nunca se pasa de unos 6 m/s, que es donde empieza a marear.
    if (!vuela && !opc.dura && largo > 4.5) {
      const p1 = Aula.enCamino(pts, 0.9 / largo), p2 = Aula.enCamino(pts, 1 - 1.5 / largo), g0 = hacia === null ? g1 : c.giro + corto(c.giro, hacia) * 0.75;
      const s1 = Object.assign({}, c, { x: p1[0], y: p1[1], z: p1[2], giro: g0 }), d2 = Object.assign({}, s, { x: p2[0], y: p2[1], z: p2[2], giro: s.giro + lim(corto(s.giro, g0), -0.45, 0.45) });
      viaje = { t0: 0, d: 400, pts: [a, p1], de: Object.assign({}, c), s: s1, g1: g0, hacia: null, curva: parte, luego: { t0: 0, d: 860, pts: [p2, b], de: d2, s, g1: d2.giro + corto(d2.giro, s.giro), hacia: null, curva: llega } };
    }
    pedir();
  };
  // Una foto del cuadro actual que se apaga encima del que sigue.
  const disolver = ms => { const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height; f.className = 'aula-lienzo aula-previa'; const g2 = f.getContext('2d'); if (!g2 || !f.animate) return; poner(); r.render(esc, cam); g2.drawImage(cv, 0, 0);
    el.querySelectorAll('.aula-previa').forEach(n => n.remove()); cv.after(f); const z = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'linear', fill: 'forwards' }); z.onfinish = z.oncancel = () => f.remove(); };
  const llegar = () => { if (!viaje) return false; Object.assign(c, (viaje.luego || viaje).s); viaje = null; llego(); pedir(); return true; };
  const llego = () => { hojas.dataset.listo = '1'; ubicarProyector(); if (op.lugar) op.lugar(donde); };
  // Dónde quedó el disco del proyector en la pantalla: de ahí nace el holograma (docs/aula-plano.md).
  let disco = ''; const ubicarProyector = s => { const ya = Object.assign({}, c); if (s) { Object.assign(c, s); poner(); } const st = document.documentElement.style; let x = w / 2, y = h, rr = 0; if (donde.tipo === 'holo' || donde.tipo === 'mesa') { const g = proy[donde.curso || 'mesa']; g.updateWorldMatrix(true, false); W2.set(0, 0.04, 0); g.localToWorld(W2); const q = [W2.x, W2.y, W2.z], a = enPantalla(q); W2.set(Math.cos(c.giro) * 0.17, 0, Math.sin(c.giro) * 0.17); const b = enPantalla([q[0] + W2.x, q[1], q[2] + W2.z]); x = a.x; y = a.y; rr = Math.abs(b.x - a.x); }
    if (s) { Object.assign(c, ya); poner(); }
    const k = [x, y, rr].map(v => v.toFixed(1)).join(); if (k === disco) return; disco = k; st.setProperty('--proy-x', `${x.toFixed(1)}px`); st.setProperty('--proy-y', `${y.toFixed(1)}px`); st.setProperty('--proy-r', `${rr.toFixed(1)}px`); root.dispatchEvent(new CustomEvent('aula-proyector', { detail: { x, y, r: rr } })); };

  // ---------- Bucle: solo corre mientras hay algo que mover ----------
  // En el salón, las cosas se mueven un rato después de cada gesto y luego se detienen: nada gasta batería sin que lo miren.
  let vida = 0, antes = 0, lentos = 0, medidas = 0, suma = 0, cuadros = 0;
  // Quieta (detrás de una lección) no hay bucle, pero lo que cambie se pinta una vez: un módulo que llega, el disco que sube.
  const pedir = () => { sucio = true; if (!raf && !soltado) raf = requestAnimationFrame(activa ? bucle : foto); };
  const foto = () => { raf = 0; if (soltado || activa) return activa ? pedir() : undefined; afinar(); poner(); r.render(esc, cam); rotular(); ubicarProyector(); };
  const mover = dt => {
    let vivo = false;
    if (viaje) { viaje.t0 += dt; const t = lim(viaje.t0 / viaje.d, 0, 1), e = (viaje.curva || paseo)(t), p = Aula.enCamino(viaje.pts, e), q = viaje; c.x = p[0]; c.y = p[1]; c.z = p[2]; c.alza = q.de.alza + (q.s.alza - q.de.alza) * e; c.campo = q.de.campo + (q.s.campo - q.de.campo) * e; c.corre = q.de.corre + (q.s.corre - q.de.corre) * e; c.lado = q.de.lado + (q.s.lado - q.de.lado) * e;
      if (q.hacia === null) c.giro = q.de.giro + (q.g1 - q.de.giro) * e; else { const u = suave(lim(t / 0.42, 0, 1)), v = suave(lim((t - 0.45) / 0.55, 0, 1)); c.giro = q.de.giro + (q.hacia - q.de.giro) * u; c.giro += (corto(c.giro, q.s.giro) - c.giro) * v; }
      if (t >= 1) { Object.assign(c, q.s); if (q.luego) { disolver(300); viaje = q.luego; Object.assign(c, viaje.de); } else { viaje = null; llego(); } } vivo = true; }
    // A pie: 1,4 m/s, y si se mantiene la tecla se apura hasta 2,8. Al soltar frena en una décima de segundo.
    // Las dos manos a la vez: WASD desplaza (de costado también, sin girar) y las flechas mueven la vista sobre el propio eje.
    const t = Aula.mando(tecla), k = 1 - Math.exp(-dt / (t.pide ? 160 : 45)), va = 0.0014 + 0.0014 * suave(lim((paso.t - 900) / 1200, 0, 1)); paso.t = t.ade || t.lado ? paso.t + dt : 0;
    paso.g += (t.giro * 0.00125 - paso.g) * k; paso.a += (t.alza * 0.0008 - paso.a) * k; paso.v += (t.ade * va - paso.v) * k; paso.l += (t.lado * va - paso.l) * k;
    if (t.pide || Math.abs(paso.v) + Math.abs(paso.l) + Math.abs(paso.g) + Math.abs(paso.a) > 5e-5) { viaje = null; c.giro += paso.g * dt; c.alza = lim(c.alza + paso.a * dt, -0.9, 0.7); andar(paso.v * dt, paso.l * dt); if (donde.tipo !== 'libre') { donde = { tipo: 'libre', x: c.x, z: c.z }; if (op.lugar) op.lugar(donde); } vivo = true; } else paso.g = paso.v = paso.l = paso.a = 0;
    if (Math.abs(vel.giro) + Math.abs(vel.alza) > 2e-5) { c.giro += vel.giro * dt; c.alza = lim(c.alza + vel.alza * dt, -1.2, 0.9); const f = Math.exp(-dt / 170); vel.giro *= f; vel.alza *= f; vivo = true; }
    return vivo;
  };
  const andar = (d, l = 0) => { if (!d && !l) return; Object.assign(c, Aula.pisar(c, d, l, L, plano.mesa[1])); c.y += (OJO - c.y) * 0.12; };
  function bucle(t) {
    raf = 0; if (soltado || !activa) return; const dt = antes && t - antes < 200 ? t - antes : 16; const seguido = antes && t - antes < 200; antes = t;
    const vivo = mover(dt), cerca = donde.curso && mods[donde.curso], late = !quieto() && donde.tipo !== 'holo' && (cerca ? !!cerca.pieza : t < vida); if (late) for (const m of cerca ? [cerca] : Object.values(mods)) if (m.pieza) m.pieza.mover(t / 1000);
    if (!quieto()) polvo.hora.value = t / 1000; afinar(); poner();
    const anda = gente && gente.mover(seguido ? dt / 1000 : 0, { x: c.x, y: c.y, z: c.z, giro: c.giro, medio: Math.atan(Math.tan(c.campo * R / 2) * w / h) }); r.render(esc, cam); cuadros++; sucio = false; rotular();
    if (gente && op.junto) { const j = donde.tipo === 'libre' && !viaje ? gente.junto() : null; if (j !== alLado) { alLado = j; op.junto(j); } }
    // Si el equipo no llega, primero se dibuja con menos puntos; si ni así, se ofrece el modo plano.
    if (vivo && seguido) { suma += dt; if (++medidas >= 24) { const m = suma / medidas; medidas = suma = 0; if (m > 27 && dpr > 0.7) { dpr = Math.max(0.65, dpr * 0.78); medir(); } else if (m > 50 && dpr <= 0.7) { if (++lentos >= 3 && op.lenta) { lentos = -99; op.lenta(m); } } else lentos = Math.max(0, lentos - 1); } }
    if (vivo) vida = t + 20000;
    if (vivo || late || anda || sucio) { if (!raf) raf = requestAnimationFrame(bucle); } else antes = 0;
  }
  const medir = () => { const b = el.getBoundingClientRect(); w = Math.max(1, b.width); h = Math.max(1, b.height); r.setPixelRatio(Math.min(dpr, Math.sqrt(PUNTOS / (w * h)))); r.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, Math.round(c.lado * w), Math.round(c.corre * h), w, h); };
  const ro = new ResizeObserver(() => { const a = [w, h]; medir(); if (a[0] !== w || a[1] !== h) { if (!viaje && donde.tipo !== 'libre') Object.assign(c, sitio(donde)); poner(); ubicarProyector(); } pedir(); });

  // ---------- Módulos: primero con la textura de lejos; la buena baja al acercarse ----------
  const orden = Object.values(mods).filter(m => m.k).sort((a, b) => b.g.position.z - a.g.position.z);
  const traer = async M => { if (!root.Modulo) return; const z = await Modulo.cargar(M.id, { THREE: T, base, unidades: M.k.unidades, pedir }); M.pieza = z; M.temas = z.temas || []; M.cam = z.camaras || null; M.g.add(z.grupo); if (donde.curso === M.id) { if (donde.tipo !== 'libre' && !viaje) ir(donde, { golpe: true }); else if (viaje) ir(donde); } pedir(); if (op.modulo) op.modulo(M.id); };
  const acercar = id => { const M = mods[id]; if (M && M.pieza && M.pieza.cerca) { M.pieza.cerca(false); M.pieza.cerca(true); } };
  // Un solo curso con su malla fina: el que se visita o, si se anda suelto, el que está a menos de siete metros. Los demás, livianos.
  const lejos = M => Math.hypot(M.g.position.x - c.x, M.g.position.z - c.z, c.y - 1.2);
  const afinar = () => { if (viaje) { const M = !viaje.luego && viaje.t0 > viaje.d * 0.3 && donde.curso && mods[donde.curso]; if (M && M.pieza && M.pieza.cerca && !M.pieza.fino) M.pieza.cerca(true); return; } let M1 = donde.curso ? mods[donde.curso] : null; if (!M1 && donde.tipo === 'libre') for (const M of Object.values(mods)) if (lejos(M) < (M.pieza && M.pieza.fino ? 8.5 : 7) && (!M1 || lejos(M) < lejos(M1) - 0.6)) M1 = M;
    for (const M of Object.values(mods)) if (M.pieza && M.pieza.cerca && M.pieza.fino !== (M === M1)) M.pieza.cerca(M === M1); };
  // Si no llegó ningún módulo (sin red o equipo muy antiguo), un aula vacía no sirve: se pasa al modo plano.
  // Bajan de a tres, del más cercano al más lejano: de uno en uno, cada curso esperaba dos vueltas de red al anterior.
  let fallas = 0; const cola = orden.slice(), turno = async () => { for (let M; (M = cola.shift());) try { await traer(M); } catch (e) { fallas++; console.warn('Módulo', M.id, e); } }, cargando = Promise.all([turno(), turno(), turno()]).then(() => { if (fallas === orden.length && op.lenta) op.lenta(0); });

  // ---------- Compañeros (aula-personajes.js): el de tu mesa llega primero, porque es lo más cerca que tienes ----------
  let gente = null; Promise.resolve().then(() => { if (soltado || !root.AulaPersonajes) return; gente = AulaPersonajes.abrir({ THREE: T, escena: esc, plano, base: base.replace(/sala\/aula\/$/, 'personajes/'), pedir, quieto, leccion: op.leccion }); gente.ir(donde); pedir(); });

  // ---------- Letreros HTML pegados a un punto del aula ----------
  let etiquetas = [];
  const letreros = l => { hojas.textContent = ''; etiquetas = l.map(q => { const n = q.nodo; n.classList.add('aula-letrero'); hojas.appendChild(n); return Object.assign({}, q); }); pedir(); };
  const punto = q => (q.curso ? local(q.curso, q.p) : q.p);
  // El cartel de un compañero va con él: si camina, el cartel lo sigue.
  let invitan = [], alLado = null; const invitar = l => { carteles.textContent = ''; invitan = l.map(q => { q.nodo.classList.add('aula-letrero'); q.nodo.style.visibility = 'hidden'; carteles.appendChild(q.nodo); return Object.assign({}, q); }); pedir(); };
  const rotular = () => { for (const q of invitan) { const p = gente && gente.encima(q.personaje), s = p && enPantalla(p), ve = !!(s && s.delante && s.x > -40 && s.x < w + 40 && s.y > margen[0] + 40 && s.y < h - margen[1]); q.nodo.style.visibility = ve ? '' : 'hidden'; if (ve) q.nodo.style.transform = `translate3d(${lim(s.x, q.borde, w - q.borde).toFixed(1)}px,${s.y.toFixed(1)}px,0) translate(-50%,-100%)`; }
    for (const q of etiquetas) { const s = enPantalla(punto(q)), ve = s.delante && s.x > -80 && s.x < w + 80 && s.y > margen[0] + 30 && s.y < h; if (q.ve !== ve) { q.ve = ve; q.nodo.style.visibility = ve ? '' : 'hidden'; } if (ve) q.nodo.style.transform = `translate3d(${lim(s.x, q.borde || 0, w - (q.borde || 0)).toFixed(1)}px,${s.y.toFixed(1)}px,0) translate(-50%,-100%)`; } };

  // ---------- Tocar ----------
  const rayo = new T.Raycaster(), caja3 = new T.Box3(), inv = new T.Matrix4(), ry = rayo.ray.clone(), pt = new T.Vector2(), piso = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const que = (px, py) => {
    const b = cv.getBoundingClientRect(); const X = px - b.left, Y = py - b.top; pt.set(X / w * 2 - 1, 1 - Y / h * 2); rayo.setFromCamera(pt, cam);
    const M = donde.curso && mods[donde.curso];
    if (M && M.temas.length) { let mejor = null, md = 1e9; for (const t of M.temas) { const p = local(M.id, [t.centro[0], t.centro[1], t.centro[2]]), s = enPantalla(p); if (!s.delante) continue; const e = enPantalla([p[0], p[1] + (t.radio || 0.14), p[2]]), rad = Math.max(24, Math.abs(e.y - s.y) * 1.1), d = Math.hypot(s.x - X, s.y - Y); if (d < rad && d < md) { md = d; mejor = t; } } if (mejor) return { tipo: 'tema', curso: M.id, tema: mejor.i }; }
    let r0 = null, dm = 1e9;
    for (const m of Object.values(mods)) { if (!m.k) continue; m.g.updateWorldMatrix(true, false); inv.copy(m.g.matrixWorld).invert(); ry.copy(rayo.ray).applyMatrix4(inv); caja3.min.set(-2.2, 0.05, -1.7); caja3.max.set(2.2, 3.8, 1.7); const q = ry.intersectBox(caja3, V); if (q) { const d = q.distanceTo(ry.origin); if (d < dm) { dm = d; r0 = { tipo: 'modulo', curso: m.id }; } } }
    caja3.min.set(-1, 0.4, -plano.mesa[1] - 0.55); caja3.max.set(1, 1.7, -plano.mesa[1] + 0.55); let q = rayo.ray.intersectBox(caja3, V); if (q && q.distanceTo(cam.position) < dm) { dm = q.distanceTo(cam.position); r0 = { tipo: 'mesa' }; }
    caja3.min.set(-3.8, 1, -L - 0.2); caja3.max.set(3.8, 3.5, -L + 0.3); q = rayo.ray.intersectBox(caja3, V); if (q && q.distanceTo(cam.position) < dm) return { tipo: 'pizarra' };
    const p1 = gente && gente.tocar(rayo.ray); if (p1 && (!r0 || p1.d < dm)) return { tipo: 'personaje', personaje: p1.id, curso: p1.curso };
    if (r0) return r0; q = rayo.ray.intersectPlane(piso, V); return q ? { tipo: 'piso', x: lim(q.x, -1.75, 1.75), z: lim(q.z, -L + 2.4, -1) } : null;
  };
  let g = null; const DEG = () => c.campo * R / h;
  cv.addEventListener('pointerdown', e => { if (e.button) return; g = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, m: false, t: e.timeStamp, h: [] }; vel.giro = vel.alza = 0; try { cv.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } });
  cv.addEventListener('pointermove', e => { if (!g || g.id !== e.pointerId) { if (e.pointerType === 'mouse' && !g) { const q = que(e.clientX, e.clientY); cv.style.cursor = q && q.tipo !== 'piso' ? 'pointer' : 'grab'; if (op.sobre) op.sobre(q, e); } return; }
    if (!g.m && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 7) return; if (!g.m) { g.m = true; viaje = null; cv.style.cursor = 'grabbing'; }
    const k = DEG() * 1.15, dx = e.clientX - g.x, dy = e.clientY - g.y; c.giro -= dx * k; c.alza = lim(c.alza + dy * k * 0.8, -1.2, 0.9); g.h.push([e.timeStamp, dx * k, dy * k * 0.8]); g.h = g.h.filter(q => e.timeStamp - q[0] < 100); g.x = e.clientX; g.y = e.clientY; pedir(); });
  cv.addEventListener('pointerleave', () => { if (op.sobre) op.sobre(null); });
  const soltar = e => { if (!g || g.id !== e.pointerId) return; const q = g; g = null; cv.style.cursor = 'grab'; if (q.m) { const T0 = q.h.length ? Math.max(16, e.timeStamp - q.h[0][0]) : 0; if (T0 && !quieto() && e.type === 'pointerup') { vel.giro = lim(-q.h.reduce((s, z) => s + z[1], 0) / T0, -0.004, 0.004); vel.alza = lim(q.h.reduce((s, z) => s + z[2], 0) / T0, -0.002, 0.002); pedir(); } return; }
    if (e.type !== 'pointerup' || llegar()) return; const z = que(e.clientX, e.clientY); if (z && z.tipo === 'personaje') gente.saluda(z.personaje); if (z) op.tocar(z); };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
  cv.addEventListener('wheel', e => { if (e.ctrlKey || donde.tipo === 'holo') return; e.preventDefault(); if (donde.tipo === 'alto') return; viaje = null; andar(-Math.sign(e.deltaY) * Math.min(0.5, Math.abs(e.deltaY) * 0.006)); if (donde.tipo !== 'libre') { donde = { tipo: 'libre' }; if (op.lugar) op.lugar(donde); } pedir(); }, { passive: false });
  const MANDO = { w: 'ade', s: 'atr', a: 'lizq', d: 'lder', arrowleft: 'izq', arrowright: 'der', arrowup: 'arr', arrowdown: 'aba' };
  const rueda = n => { for (; n && n !== document.body && n.nodeType === 1; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true; return false; };      // una lista con más contenido se sigue recorriendo con ↑ ↓
  const alTeclear = e => { const k = MANDO[String(e.key).toLowerCase()]; if (e.type === 'keyup' && k) return void delete tecla[k]; if (!k || e.altKey || e.ctrlKey || e.metaKey || !activa || donde.tipo === 'holo' || donde.tipo === 'alto') return; if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable],[role=slider],[role=tab],[role=radio],[role=option],dialog,#app')) return; if ((k === 'arr' || k === 'aba') && rueda(e.target)) return; e.preventDefault(); if (!tecla[k]) { tecla[k] = true; if (op.tecla) op.tecla(k); pedir(); } };
  document.addEventListener('keydown', alTeclear); document.addEventListener('keyup', alTeclear); root.addEventListener('blur', () => { tecla = {}; });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (op.lenta) op.lenta(0); });

  caja.appendChild(el); medir(); ro.observe(el); pizarra(); Object.assign(c, sitio(donde)); poner(); pedir();
  return {
    get gente() { return gente; }, el, plano, cargando, ir, letreros, pizarra, pedir,
    // Un cartel sobre un compañero: [{ nodo, personaje, borde }]. Dura hasta el siguiente invitar().
    invitar,
    get donde() { return donde; }, get dpr() { return dpr; }, get cuadros() { return cuadros; }, get camara() { return Object.assign({}, c); }, set camara(q) { viaje = null; Object.assign(c, q); pedir(); },
    get viajando() { return !!viaje; }, modulo: id => mods[id], mirarA: a => enPantalla(a),
    // Cuánto tapan la cabecera y la consola, en px. Va antes de ir().
    margen(a, b) { margen = [a, b]; },
    // La figura del holograma pide el disco más arriba o más abajo (fracción del alto): el salón se corre con ella.
    disco(y) { if (Math.abs((y || 0) - alturaDisco) < 0.002) return; alturaDisco = y || 0; if (donde.tipo !== 'holo' || !donde.curso) return; const s = sitio(donde); if (viaje) return void Object.assign(viaje.s, s); Object.assign(c, s); poner(); pedir(); ubicarProyector(); },
    // Un tema señalado: el módulo lo resalta y la cámara se corre un poco hacia él si hace falta.
    tema(id, i) { const M = mods[id]; if (M && M.pieza && M.pieza.resaltar) M.pieza.resaltar(i); const z = M && M.temas.find(q => q.i === i); if (gente) gente.tema(id, z ? local(id, z.centro) : null); pedir(); },
    // Detrás de una lección el aula se queda en una imagen fija: no gasta batería ni compite con el laboratorio.
    quieta(si) { const v = !si; if (v === activa) return; if (si) { if (viaje) { Object.assign(c, viaje.s); viaje = null; } poner(); r.render(esc, cam); rotular(); ubicarProyector(); cancelAnimationFrame(raf); raf = 0; activa = false; } else { activa = true; antes = 0; pedir(); } },
    soltar() { soltado = true; if (gente) gente.soltar(); viva = null; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('keydown', alTeclear); document.removeEventListener('keyup', alTeclear); r.dispose(); const x = r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); el.remove(); for (const k of ['--proy-x', '--proy-y', '--proy-r']) document.documentElement.style.removeProperty(k); },
  };
}
if (typeof module === 'object' && module.exports) module.exports = Aula;
})(typeof window !== 'undefined' ? window : globalThis);
