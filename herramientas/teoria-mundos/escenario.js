/* Quien pinta: los mundos, la cámara, Tilo y los dos traslados. Recibe el estado de viaje.js y no guarda nada de la lección.
     «crece»: la cámara baja hasta la maqueta y, desde el centro, se abre el mundo de verdad. Las dos pistas calzan porque son la misma a otra escala.
     «puerta»: Tilo barre con la mano derecha y de ahí se abre un círculo con el otro lugar.
     «marco»: la pizarra es una ventana. Lo dibujado es el otro lugar visto desde su toma, así que al abrirse el trazo calza con la cosa; al volver,
     el lugar se encoge hasta su sitio en la pizarra y queda en trazos, al lado de la cuenta (docs/formas-de-explicar.md).
   El compañero no se queda sentado en su disco: se acerca a lo que explica, pasa por detrás, sube flotando o camina, y vuelve (nucleo/paseo.js). A dónde va lo dice la lección con `junto` y `piso`
     de acciones.js, al lado de un punto del mundo; dónde queda exactamente se calcula aquí, con la toma que se está viendo, para que no tape la cosa ni salga del cuadro.
   Cada mundo dice qué es suyo: `tomas` (dónde mira la cámara) y `sitios` (dónde se para el compañero). La lección trae sus mundos en `L.mundos(K, op, root)`.
   Escenario.abrir({ lienzo | contexto, THREE, medida, quieto, … }) → { cargar(leccion), pinta(S, dt, gestos), tocar… } */
(function (root) {
'use strict';
const P = root.Personaje, A = root.AulaPersonajes, Mg = root.PizarraMagica, Ps = root.Paseo, lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, u) => a + (b - a) * u, G = Math.PI / 180, suave = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const NH = P.NB * 3;
// Gestos de este sitio, escritos para el lado D y hechos con la derecha de Tilo (lado I: la izquierda de quien lo mira).
const LADO = { aDx: null, aDy: null, aDz: null, rD: null, fD: null, dD: null, eD: null };
const GESTOS = {
  proyecta: [[0, { aDx: .2, aDy: -.4, aDz: .5, rD: 40, pi: 4 }], [.2, { aDx: .3, aDy: .1, aDz: .86, rD: 86, fD: -16, pi: -2, hl: -3 }], [.9, { aDx: .5, aDy: .02, aDz: .8, fD: -4 }], [1.7, Object.assign({ pi: 0, hl: 0 }, LADO)]],
  llama: [[0, { aDx: .5, aDy: .2, aDz: .6, rD: 60, hl: 6 }], [.24, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [.5, { aDx: .5, aDy: .2, aDz: .62, fD: -10 }], [.76, { aDx: .3, aDy: .42, aDz: .4, fD: 40 }], [1.15, Object.assign({ hl: 0 }, LADO)]],
  barre: [[0, { aDx: -.3, aDy: .1, aDz: .7, pg: -14, rD: 30, pi: 3 }], [.26, { aDx: .95, aDy: .3, aDz: .4, pg: 16, rD: 60, fD: -14, pi: -2 }], [.85, { aDx: .85, aDy: .2 }], [1.35, Object.assign({ pg: 0, pi: 0 }, LADO)]],
};
/** Cómo se mueve cada quien dentro de un mundo (docs/pizarra-viva.md): la forma de su luz, lo que tarda su brazo y si la cámara va en curva. Bruna frena en seco: eso lo pone su lección. */
const MANERA = { faro: { luz: 'quiebra', brazo: .2 }, neri: { luz: 'onda', brazo: .36, arco: .16 }, bruna: { luz: 'recta', brazo: .17, derecho: 1 } }, LISA = { brazo: .28 };
const UNA = new Set(['abre', 'saluda', 'espera', 'ofrece', 'proyecta', 'llama', 'barre', 'acompaña']);

function abrir(op) {
  const T = op.THREE, K = root.Taller3D.abrir(T), quieto = op.quieto || (() => false), r = new T.WebGLRenderer(Object.assign({ antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }, op.contexto ? { canvas: op.lienzo, context: op.contexto } : { canvas: op.lienzo })); r.info.autoReset = false;
  r.outputColorSpace = T.SRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = 1; r.setClearColor('#efe6da');
  let L = null, mundos = {}, W = 1, H = 1, util = 1, techo = 0, dpr = 1, hora = 0, suyo, nodo, som, actor, ficha, uH, uB, uL, uDaSol, hilos, aros, apoyo = {}, ultima = {}, reparto = { clave: '', r: [] }, puerta = null, sen = 0;
  /** Cada mano: cuánto va alzada (k), dónde va la muñeca (b) y hasta qué puntos lanza su luz (p, hasta dos). */
  const mano = { I: { k: 0, b: null, p: [] }, D: { k: 0, b: null, p: [] } };
  const cam = new T.PerspectiveCamera(40, 1, .1, 900), M4 = () => new T.Matrix4(), v3 = K.v3;

  // ---------- Medidas ----------
  /** Lo útil es la franja de arriba: abajo van el subtítulo y las opciones. El mundo sigue por detrás. */
  /** `u`: alto libre para el mundo; `t`: dónde empieza (debajo del título). */
  function medida(w, h, u, d = 1, t = 0) { techo = t; if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; r.setPixelRatio(d); r.setSize(w, h, false); } util = u || h; for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); }
  const alta = () => W / util < 1.4;

  // ---------- Tilo ----------
  async function traerTilo(json, malla) {
    const quien = L.quien || 'tilo', f = await json(`app/personajes/${quien}.json`), b = await malla(`app/personajes/${quien}-0`); ficha = Object.assign({}, Mg.diestra(f), { gestos: Object.assign({}, f.gestos, GESTOS) });
    const geo = A.geometria(T, Mg.guarda(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), b), f)); actor = P.actor(ficha, { quieto, semilla: 8 }); uH = { value: new Float32Array(NH * 4) }; uB = { value: new Float32Array(P.NBOCA * 3) }; uDaSol = { value: 1 };
    uL = { uSol: { value: v3(0, 1, 0) }, uColorSol: { value: v3(1, 1, 1) }, uCielo: { value: v3(1, 1, 1) }, uPiso: { value: v3(1, 1, 1) }, uBorde: { value: v3(1, 1, 1) } }; nodo = new T.Mesh(geo, A.material(T, Object.assign({ uH, uB, uDaSol }, uL))); nodo.frustumCulled = false; nodo.castShadow = true;
    // La sombra sigue al cuerpo que se mueve, no a la malla quieta.
    const md = new T.MeshBasicMaterial(); md.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uB = uB; s.vertexShader = `attribute vec4 hue, pes, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}];\n` + s.vertexShader.replace('#include <begin_vertex>', 'vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1]; vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.); for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; } vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));'); }; md.customProgramCacheKey = () => 'personaje-hondo'; nodo.customDepthMaterial = md;
    som = A.sombras(T, 1); suyo = new T.Group(); suyo.matrixAutoUpdate = false; suyo.add(som.nodo, nodo, hacerPlumon(), hacerAros()); actor.poner(0, 0, 0); actor.asentar(1);
  }
  const doble = (m, uno, s) => { const a = v3(), q = new T.Quaternion(), e = v3(), b = v3(), q2 = new T.Quaternion(), e2 = v3(); m.decompose(a, q, e); uno.decompose(b, q2, e2); return { a, q, e, b, q2, e2, s }; };
  /** De un sitio a otro, por el aire: sube un arco y cambia de tamaño en proporción. */
  function entre(A0, B0, u) { if (u >= 1) return B0; if (u <= 0) return A0; const d = doble(A0, B0), l = d.a.distanceTo(d.b), p = d.a.clone().lerp(d.b, u), k = Math.pow(d.e2.x / d.e.x, u) * d.e.x; if (Math.abs(d.e2.x / d.e.x) < .2 || Math.abs(d.e2.x / d.e.x) > 5) { const w = (k - d.e.x) / (d.e2.x - d.e.x); p.copy(d.a).lerp(d.b, w); } p.y += (MANERA[L.quien] || LISA).derecho ? 0 : Math.sin(Math.PI * u) * Math.min(l * .16, 3); return M4().compose(p, d.q.slerp(d.q2, suave(u)), v3(k, k, k)); }

  // ---------- La cámara ----------
  /** Una toma se vuelve una mirada: { c, d, gir, alz, fov, dx, dy }. Cabe en lo que haya de pantalla; en PC lo que se explica va a la izquierda y Tilo a la derecha. */
  function mirada(m, n, S, a = W / util) {
    const q = m.toma(n, S, alta()), t = Math.tan(q.fov * G / 2), pc = !alta(), w = q.w / (pc && q.al ? .62 : 1), d = Math.max(q.h / 2 / t / .97, w / 2 / (t * a));
    // En celular, lo que se explica sube hasta el borde y deja abajo el sitio de Tilo.
    return { c: q.c, d, gir: q.gir * G, alz: q.alz * G, fov: q.fov, dx: pc && q.al ? -.24 : 0, dy: !pc && q.al ? lim(.95 - q.h / 2 / (t * d), 0, .43) : 0, q };
  }
  const aMundo = (q, M, esc, giro) => ({ c: v3(...q.c).applyMatrix4(M).toArray(), d: q.d * esc, gir: q.gir + giro, alz: q.alz, fov: q.fov, dx: q.dx, dy: q.dy });
  function mezcla(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const f = b.d / a.d, lejos = f > 2.2 || f < .45, d = Math.pow(f, u) * a.d, w = lejos ? (d - a.d) / (b.d - a.d) : u, o = { c: a.c.map((x, i) => mez(x, b.c[i], w)), d }; for (const k of ['gir', 'alz', 'fov', 'dx', 'dy']) o[k] = mez(a[k], b[k], u); const ar = (MANERA[L.quien] || LISA).arco; if (ar) o.gir += ar * Math.sin(Math.PI * u) * (b.c[0] < a.c[0] ? -1 : 1); return o; }
  /** `F`: el marco por donde se mira, si no es la pantalla entera: { v, u } en píxeles (lo que se pinta y lo útil). */
  function pon(q, F) {
    const v = F ? F.v : [0, 0, W, H], z = F ? F.u : [0, techo, W, util];
    const f = [Math.sin(q.gir) * Math.cos(q.alz), Math.sin(q.alz), Math.cos(q.gir) * Math.cos(q.alz)], C = v3(...q.c); cam.fov = q.fov; cam.aspect = z[2] / z[3]; cam.position.copy(C).addScaledVector(v3(...f), q.d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.near = q.d < 1 ? q.d * .12 : Math.min(.5, q.d * .05); cam.far = q.d < 1 ? Math.max(14, q.d * 900) : 900;
    // El encuadre se corre sin girar la cámara: así la altura no se deforma.
    cam.setViewOffset(z[2], z[3], v[0] - z[0] - q.dx * z[2] / 2, v[1] - z[1] + q.dy * z[3] / 2, v[2], v[3]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return 2 * Math.tan(q.fov * G / 2) / z[3];
  }
  /** Tilo cerca del vidrio, de pie sobre su disco (o su roca): siempre en la misma esquina y del mismo tamaño, mire a donde mire la toma. */
  function alFrente(q, m, a = W / util) {
    const t = Math.tan(q.fov * G / 2), pc = !alta(), al = pc ? .66 : m.nombre === 'cascada' ? .345 : .37, z = 1.24 * 1.6 / (2 * t * al), nx = pc ? .62 : .6, ny = pc ? -.86 : -.93, f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)), u = d.clone().cross(f), o = v3(...q.c).addScaledVector(f, -q.d);
    o.addScaledVector(f, z).addScaledVector(d, (nx - q.dx) * t * z * a).addScaledVector(u, (ny - q.dy) * t * z); // Si la toma mira desde arriba, su disco se inclina con ella: se le ve de pie y no caído.
    const vuelca = new T.Quaternion().setFromAxisAngle(d, -Math.max(0, q.alz - .42) * .95); return M4().compose(o, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), q.gir - (pc ? .3 : .2))), v3(1.6, 1.6, 1.6));
  }

  // ---------- Dónde está Tilo ----------
  /** «junto:farol:lado=D:al=.5» → { en: 'aire', punto, lado, al… }. «piso:…» es lo mismo, de pie. */
  const leidos = {}; function lugarDe(n) {
    if (leidos[n] !== undefined) return leidos[n]; const [en, punto, ...l] = n.split(':'); if (en !== 'junto' && en !== 'piso') return leidos[n] = null;
    return leidos[n] = Object.assign({ en, punto }, Object.fromEntries(l.map(x => x.split('=')).map(([k, v]) => [k, k === 'lado' ? v : +v])));
  }
  /* De la cámara al mundo y al revés. Un lugar en la cámara: x e y en la pantalla (el alto útil va de −1 a 1), d la distancia, al qué parte del alto mide él. Así, aunque la toma se mueva, no se sale del cuadro. */
  const ALTO = 1.24; function ejes(q) { const f = v3(-Math.sin(q.gir) * Math.cos(q.alz), -Math.sin(q.alz), -Math.cos(q.gir) * Math.cos(q.alz)), d = v3(Math.cos(q.gir), 0, -Math.sin(q.gir)); return { f, d, u: d.clone().cross(f), o: v3(...q.c).addScaledVector(f, -q.d), t: Math.tan(q.fov * G / 2), a: W / util }; }
  function enCamara(p, q, e = ejes(q)) { const w = v3(...p).sub(e.o), z = Math.max(1e-3, w.dot(e.f)); return { x: w.dot(e.d) / (e.t * z) + q.dx * e.a, y: w.dot(e.u) / (e.t * z) + q.dy, d: z }; }
  const deCamara = (v, q, e = ejes(q)) => e.o.clone().addScaledVector(e.f, v.d).addScaledVector(e.d, (v.x - q.dx * e.a) * e.t * v.d).addScaledVector(e.u, (v.y - q.dy) * e.t * v.d);
  const tamano = (al, d, e) => al * 2 * e.t * d / ALTO;
  /** La cosa a la que se acerca: { c: su centro, r: su medio ancho, h: su medio alto, piso: la altura de lo que la sostiene, o null si cuelga }. La da el mundo (`m.bulto`); si no, es el punto que se señala. */
  const cosa = (n, m, S) => Object.assign({ c: m.punto(n, S), piso: null }, m.bulto && m.bulto(n, S, alta()));
  /** Al lado de una cosa: en el aire o de pie. Nunca más abajo que lo que la sostiene. */
  function alLado(L0, m, S, q) {
    const e = ejes(q), bu = cosa(L0.punto, m, S), P = bu.c, c = enCamara(P, q, e), cel = alta(), al = (L0.al || .56) * (cel ? .62 : 1), ra = L0.r === undefined || cel && bu.r ? (bu.r ? bu.r / (e.t * c.d) : .18 * (cel ? .8 : 1)) : L0.r, r = [ra, bu.h ? bu.h / (e.t * c.d) : ra], pide = { x: c.x, y: c.y, r, al, a: e.a, lado: L0.lado, alto: L0.alto || 0, an: cel ? .26 : .3, pecho: cel ? 1.14 : .58 }, de = L0.lado === 'I' ? -1 : 1, v = Ps.junto(pide), va = pide.an * 2 * al, baja = cel && L0.lado !== 'arriba' && L0.lado !== 'abajo' && v.lado !== 'arriba' ? suave((r[0] + va + .05 - Math.max(0, e.a - .03 - va - de * c.x)) / va) : 0, izq = v.x < c.x, g = q.gir + (v.lado === 'arriba' || v.lado === 'abajo' ? 0 : izq ? .42 : -.42);
    v.d = c.d * (1 - .06 * (L0.en === 'junto')); const s = bu.piso;
    // En celular casi nunca cabe al costado: lo que le falta de sitio lo baja hacia el alumno, al piso libre de adelante. De a poco, para que no salte si la cosa avanza.
    if (baja > 0) { const w = Ps.junto(Object.assign({}, pide, { lado: 'abajo', alto: pide.alto - .1 })), x = lim(c.x + de * (r[0] + va + .05), va + .03 - e.a, e.a - .03 - va); v.x = mez(x, w.x, baja * .6); v.y = mez(v.y, Math.min(v.y, w.y), baja); if (s !== null) { const en = z => deCamara({ x: v.x, y: v.y, d: z }, q, e).y - s - .1 * tamano(al, z, e), y1 = en(v.d), y0 = en(v.d * .5); if (y1 < 0 && y0 > y1) v.d = Math.max(v.d * .3, v.d - v.d * .5 * -y1 / (y0 - y1)); } }
    let p = deCamara(v, q, e); const k = tamano(al, v.d, e), min = L0.en === 'piso' ? (s === null ? 0 : s) : s === null || cel ? -1e9 : s + .1 * k;
    // De pie, baja por la línea de la vista hasta lo que pisa; en el aire, sube si quedaría metido en la mesa.
    if (L0.en === 'piso') { p = v3(...P).addScaledVector(e.d, (v.x - c.x) * e.t * c.d).addScaledVector(v3(Math.sin(q.gir), 0, Math.cos(q.gir)), (L0.hacia || 0)); p.y = min; } else if (p.y < min) p.y = min;
    const vuelca = L0.en === 'piso' ? new T.Quaternion() : new T.Quaternion().setFromAxisAngle(e.d, -Math.max(0, q.alz - .42) * .95); return M4().compose(p, vuelca.multiply(new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), g)), v3(1, 1, 1).multiplyScalar(L0.talla || k));
  }
  function sitio(n, m, S, q) {
    const L0 = lugarDe(n); if (L0) return alLado(L0, m, S, q); const de = Object.values(mundos).find(w => w.sitios && w.sitios.includes(n)); if (de) return de.sitio(n, S, alta()); if (n === 'carro') { const a = mundos.parque.asiento(S); return m === mundos.aula ? M4().multiplyMatrices(mundos.aula.MA, a) : a; } return alFrente(q, m);
  }
  /** ¿En ese sitio está en el aire? En el disco, en `piso` y en los sitios de siempre pisa. */
  const enAire = (n, m) => { const q = lugarDe(n); return q ? q.en === 'junto' : !!(m.vuelan && m.vuelan.includes(n)); };
  /** El disco es donde espera: aparece cuando vuelve y se va cuando sale. */
  const enDisco = (n, m) => n !== 'carro' && !lugarDe(n) && !(m.delante && m.sitios && m.sitios.includes(n));
  /* El viaje. Se calcula en la cámara: el camino es el de cada uno (Paseo), pasa por detrás de la cosa si queda al medio y no se sale del cuadro. Devuelve dónde va y qué hace el cuerpo. */
  let cuerpo = { va: null, rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null }, antesV = null, paseando = null;
  function viaje(S, m, q, dt) {
    const n = S.tilo, b = sitio(n.a, m, S, q), e = ejes(q), v3de = M => { const p = v3(), g = new T.Quaternion(), s = v3(); M.decompose(p, g, s); return Object.assign(enCamara(p.toArray(), q, e), { g, k: s.x, p }); }, B = v3de(b), va = n.u < 1 && n.de !== n.a, Lb = lugarDe(n.a), La = va ? lugarDe(n.de) : null; B.al = B.k * ALTO / (2 * e.t * B.d);
    let M = b, V = B, c = { rueda: 0, pliega: 0, aire: +enAire(n.a, m), detras: 0, anda: null };
    if (!va) paseando = null; else {
      const a = sitio(n.de, m, S, q), A0 = v3de(a); A0.al = A0.k * ALTO / (2 * e.t * A0.d); const aPie = n.modo === 'camina' && Math.abs(A0.k / B.k - 1) < .25 && Math.abs(A0.p.y - B.p.y) < .02 * B.k;
      if (aPie) { c = { rueda: 0, pliega: 0, aire: 0, detras: 0, anda: { clave: n.de + n.a, a, b, u: n.u } }; M = a; V = B; }
      else {
        // Si la cámara ya se le fue encima o lo dejó de lado, parte de ahí y enseguida entra en cuadro: no pasa gigante delante del vidrio.
        { const z = suave(n.u * 5), al = Math.min(A0.al, Math.max(.62, B.al)), an = .3 * 2 * al; A0.al = mez(A0.al, al, z); A0.x = mez(A0.x, lim(A0.x, -e.a + an, e.a - an), z); A0.y = mez(A0.y, lim(A0.y, -1.05, Math.max(-1.05, .97 - 2 * al)), z); A0.d = mez(A0.d, Math.max(A0.d, B.d * .3), z); }
        const u = n.u, w = Ps.paso((ficha.id || L.quien) + (m.agua ? ':agua' : ''), u), al = mez(A0.al, B.al, w.s), h = 2 * al, lar = Math.min(3.2 * h, Math.hypot(B.x - A0.x, B.y - A0.y) + .12 * h), dx = B.x - A0.x, dy = B.y - A0.y, l = Math.hypot(dx, dy) || 1; V = { al, g: A0.g.clone().slerp(B.g, suave(w.s)) };
        V.x = mez(A0.x, B.x, w.s) - dy / l * w.lado * lar; V.y = mez(A0.y, B.y, w.s) + w.sube * lar + dx / l * w.lado * lar; let d = A0.d * Math.pow(B.d / A0.d, w.s) * (1 - .5 * w.hondo);
        // Si la cosa queda al medio, da la vuelta por detrás: nunca cruza por delante.
        const Lq = Lb || La; if (Lq) { const Cm = cosa(Lq.punto, m, S), C = enCamara(Cm.c, q, e), x0 = A0.x - C.x, x1 = B.x - C.x; if (x0 * x1 < 0 && Math.abs(B.y - C.y) < 1.3) { const R = Math.max(Math.abs(x1), .3) * e.t * C.d, por = suave(1 - Math.abs(V.x - C.x) / Math.max(.25, Math.min(Math.abs(x0), Math.abs(x1)))), atras = C.d + R * 1.05; if (q.alz > .6) V.y = mez(V.y, Math.max(V.y, Math.min(.97 - 2 * V.al, C.y + (Cm.h || Cm.r || .2) / (e.t * C.d) + .04)), por); /* vista desde arriba, «detrás» quedaría fuera de cuadro: le pasa por encima */ else { d = mez(d, Math.max(d, atras), por); V.al = al * mez(1, mez(A0.d, B.d, w.s) / atras, por * (B.d / A0.d > .5 && B.d / A0.d < 2 ? 1 : 0)); c.detras = +(d > C.d * 1.02 && por > .02); c.tras = c.detras * por; } } }
        V.d = d; const an = .3 * 2 * V.al; V.x = lim(V.x, Math.min(A0.x, B.x, -e.a + an), Math.max(A0.x, B.x, e.a - an)); V.y = lim(V.y, Math.min(A0.y, B.y), Math.max(A0.y, B.y, .97 - 2 * V.al));
        const p = deCamara(V, q, e), s = Lq ? cosa(Lq.punto, m, S).piso : null, k = tamano(V.al, V.d, e); if (s !== null && c.detras && p.y < s + .1 * k) p.y = s + .1 * k; M = M4().compose(p, V.g, v3(k, k, k));
        c.rueda = w.rueda; c.pliega = w.pliega; c.aire = +(u > .02 && (u < .94 || enAire(n.a, m)) || enAire(n.de, m) && u < .94);
      }
    }
    // Qué tan rápido va, en metros de su cuerpo: con eso se inclina y lo que cuelga se atrasa.
    const y = { x: V.x, y: V.y, d: Math.log(V.d), al: V.al }; if (dt > 0 && antesV && dt < .2) { const k = ALTO / (2 * y.al) / dt; c.va = [(y.x - antesV.x) * k, (y.y - antesV.y) * k, (antesV.d - y.d) / dt * .5]; } else c.va = [0, 0, 0]; c.nuevo = !antesV; if (dt > 0) antesV = y; cuerpo = c; c.V = V; return M;
  }
  /** Lo que dice el viaje, hecho cuerpo: flota, pisa o camina. Devuelve la matriz con que se pinta. */
  function mueveCuerpo(base, calma) {
    const c = cuerpo; if (c.anda) {
      const k = c.anda.clave; if (paseando !== k) { paseando = k; actor.lleva(null); actor.poner(0, 0, 0); const p = v3(), g = new T.Quaternion(), s = v3(); M4().copy(c.anda.a).invert().multiply(c.anda.b).decompose(p, g, s); const f = v3(0, 0, 1).applyQuaternion(g); actor.andar([[p.x, p.z]], { giro: Math.atan2(f.x, f.z) }); } actor.avance(c.anda.u); return;
    }
    if (actor.andando || actor.lugar.x || actor.lugar.z || actor.lugar.g) actor.poner(0, 0, 0); if (c.aire) actor.lleva(c.va, { rueda: c.rueda, pliega: c.pliega, calma, ya: c.nuevo }); else actor.lleva(null);
  }
  const MUNDO = n => { for (const [k, m] of Object.entries(mundos)) if (m.tomas.includes(n)) return k; throw new Error(`Ningún mundo tiene la toma «${n}»`); };
  /** La mirada de una toma, dicha en los metros de otro mundo. Un mundo que nace dentro de otro lo dice con `ancla`: { en, M, esc, giro }. */
  function miradaEn(m, n, S) { const de = mundos[MUNDO(n)], q = mirada(de, n, S); if (de === m) return q; const an = de.ancla, bn = m.ancla; if (an && mundos[an.en] === m) return aMundo(q, an.M, an.esc, an.giro); if (bn && mundos[bn.en] === de) return aMundo(q, bn.M.clone().invert(), 1 / bn.esc, -bn.giro); const au = mundos.aula; if (!au) return null; if (m === au && de === mundos.parque) return aMundo(q, au.MA, au.ESC, au.GIRO); if (m === mundos.parque && de === au) return aMundo(q, au.MA.clone().invert(), 1 / au.ESC, -au.GIRO); return null; }

  function luces(m) { const l = m.luces; uL.uSol.value.set(...l.dir).normalize(); uL.uColorSol.value.set(...l.sol); uL.uCielo.value.set(...l.cielo); uL.uPiso.value.set(...l.piso); uL.uBorde.value.set(...l.borde); }
  function sombra(m, q) { if (!m.sol) return; const s = m.sol, R = lim(q.d * .62, m.foco || 9, 34), c = s.shadow.camera, p = v3(...q.c); s.target.position.copy(p); s.position.copy(p).addScaledVector(v3(...m.dirSol).normalize(), 90); if (c.right !== R) { c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 190; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }

  // ---------- Lo que lleva: el plumón escribe y el brazalete mueve, con la mano que esté más cerca ----------
  /** El mismo plumón de la pizarra (app/pizarra/escenario.js). La punta está en el origen y el cuerpo sube por y. */
  let plumon; const eje = v3(0, 1, 0);
  function hacerPlumon() {
    const torno = (...p) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 14), b = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false }), tinta = [torno([.0015, 0], [.0042, .004], [.0045, .012], [.0085, .022]), torno([0, .18], [.0124, .18], [.0124, .222], [.0095, .23], [0, .23]), torno([.0122, .046], [.0122, .06])].map(g => new T.Mesh(g, b('#2d2340')));
    plumon = new T.Group(); plumon.add(new T.Mesh(torno([0, .022], [.0085, .022], [.0115, .034], [.0118, .185], [0, .185]), b('#f6f1e7')), ...tinta); plumon.traverse(m => { m.frustumCulled = false; }); plumon.tinta = c => { for (const m of tinta) m.material.color.set(c); }; plumon.scale.setScalar(1.5); plumon.visible = false; return plumon;
  }
  /** Un punto dicho en un hueso, en los metros de Tilo. */
  function enHueso(p, hueso) { const M = actor.huesos, o = P.N[hueso] * 12; return v3(...[0, 1, 2].map(i => M[o + 4 * i] * p[0] + M[o + 4 * i + 1] * p[1] + M[o + 4 * i + 2] * p[2] + M[o + 4 * i + 3])); }
  const palma = (q, l = .62) => [0, 1, 2].map(i => ficha.j['man' + q][i] + (ficha.j['ded' + q][i] - ficha.j['man' + q][i]) * l);
  /** El plumón va en la derecha, y solo en la pizarra: apunta a donde escribe, un poco alzado para que se le vea entero. Si con esa mano mueve algo, lo recuesta sobre el antebrazo. */
  let escribe = false;
  function empuna(S, m) {
    plumon.visible = !!m.tablero && !(m.tablero.g && !m.tablero.g.visible); /* sin pizarra a la vista, sin plumón */ if (!plumon.visible) return; const C = enHueso(palma('I'), 'manI'), suelto = enHueso([palma('I')[0], palma('I')[1] + .3, palma('I')[2] + 1], 'manI').sub(C).normalize(), w = mano.I, k = suave(w.k);
    if (k > 0 && w.p[0]) suelto.lerp(escribe ? v3(...w.p[0]).applyMatrix4(inv).sub(C).normalize().multiplyScalar(.8).add(v3(-.1, .5, .3)).normalize() : enHueso(ficha.j.antI, 'antI').sub(C).normalize(), k).normalize(); plumon.position.copy(C).addScaledVector(suelto, escribe ? .15 : .15 + .09 * k); plumon.quaternion.setFromUnitVectors(eje, suelto.negate()); const c = m.tablero.tinta(S); if (plumon.c !== c) plumon.tinta(plumon.c = c);
  }
  /** El brazalete presta su luz: un aro se prende en la muñeca que trabaja, sea la suya o la otra. Así se ve con cuál mueve. */
  function hacerAros() { const g = new T.Group(); aros = {}; for (const l of ['I', 'D']) { const a = new T.Mesh(new T.TorusGeometry(1, .13, 8, 40), new T.MeshBasicMaterial({ color: '#ffc94a', transparent: true, depthWrite: false, fog: false })); a.frustumCulled = false; a.renderOrder = 39; a.visible = false; g.add(a); aros[l] = a; } return g; }
  function prendeAros() {
    const B = ficha.brazalete; if (!B) return; for (const l of ['I', 'D']) { const a = aros[l], k = l === 'I' && escribe ? 0 : suave(mano[l].k), s = l === 'I' ? -1 : 1, c = [s * B.c[0], B.c[1], B.c[2]], o = enHueso(c, 'ant' + l); a.visible = k > .02; if (!a.visible) continue; a.position.copy(o); a.quaternion.setFromUnitVectors(v3(0, 0, 1), enHueso([c[0] + s * B.u[0], c[1] + B.u[1], c[2] + B.u[2]], 'ant' + l).sub(o).normalize()); a.scale.setScalar(B.r * (l === 'I' ? .86 : 1.06) * (1 + .05 * Math.sin(hora * 5))); a.material.opacity = .9 * k; }
  }

  // ---------- Los brazos y la mirada ----------
  const inv = M4(), loc = v3(); let ultGesto = '', miro = null;
  function actua(S, m, base, dt) {
    inv.copy(base).invert(); const a = p => loc.set(...p).applyMatrix4(inv).toArray(), ojo = cam.position.toArray(), carro = S.tilo.a === 'carro' && S.tilo.u > .5;
    const lista = q => [].concat(q || []), centro = l => [0, 1, 2].map(i => l.reduce((t, p) => t + p[i], 0) / l.length);
    let mi = S.mira === 'alumno' || S.mira === 'camara' || !S.mira ? a(ojo) : a(centro(lista(S.mira).map(n => m.punto(n, S)))); const l = Math.hypot(...mi) || 1; if (l > 6) mi = mi.map(x => x * 6 / l); if (S.mira !== 'alumno' && S.mira) mi[2] = Math.max(mi[2], .5 * Math.abs(mi[0]), .3 * Math.abs(mi[1])); actor.mirar(mi); actor.expresion(L.CARA[S.cara] || S.cara || 'E0');
    // Escribe con la derecha, la del plumón. Lo demás lo señala la mano más cercana, y si son varias cosas, las dos (PizarraMagica.reparte). Cerca se mide como lo ve el alumno: en la pantalla, a la distancia de él.
    const quiere = carro || cuerpo.anda ? [] : lista(S.senala).slice(0, 4), J = ficha.j, h = { I: J.braI, D: J.braD }, v = m.parqueV || 0, en = cam.position, fondo = p => { const o = v3(0, .6, 0).applyMatrix4(base).sub(en), d = v3(...p).sub(en), f = v3(0, 0, -1).applyQuaternion(cam.quaternion), z = d.dot(f); return z > .01 ? en.clone().addScaledVector(d, o.dot(f) / z).applyMatrix4(inv).toArray() : a(p); };
    const P = quiere.map(n => m.punto(n, S)), toma = { I: [], D: [] }; escribe = quiere[0] === 'pluma'; let gira = 0;
    if (escribe) { const q = a(P[0]), o = h.I, d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]], n = Math.hypot(...d) || 1, z = Math.max(d[2] / n, .16), y = d[1] / n, u = [Math.min(d[0] / n, -.62 * Math.abs(y), -.12), y, z], k = Math.hypot(...u); toma.I = [P[0]]; mano.I.q = u.map((x, i) => o[i] + x / k * Math.min(.3, n)); }
    else if (P.length) {
      const Q = P.map(fondo), cl = quiere.join(), R = Mg.reparte(Q, h, quiere.length > 1 && reparto.clave !== cl ? [] : reparto.clave === cl ? reparto.r : quiere.map(() => reparto.r[0])); reparto = { clave: cl, r: R.r }; gira = R.gira; R.r.forEach((w, i) => toma[w].push(P[i])); for (const w of ['I', 'D']) if (R.b[w]) mano[w].q = R.b[w];
    }
    // La luz barre de una cosa a la otra en vez de saltar.
    const M = MANERA[L.quien] || LISA, pasa = quieto() || dt > .2 ? 1 : 1 - Math.exp(-dt * 4 / M.brazo); for (const w of ['I', 'D']) { const o = mano[w], si = toma[w].length > 0; if (si) { const nuevo = o.k < .05; o.b = nuevo || !o.b ? o.q : o.b.map((x, i) => mez(x, o.q[i], pasa)); o.p = toma[w].map((p, i) => { const d = o.p[i]; return nuevo || !d || escribe ? p : d.map((x, j) => mez(x, p[j], pasa)); }); } o.k = quieto() ? +si : lim(o.k + (si ? dt / M.brazo : -dt / .16), 0, 1); if (!si && o.k <= 0) o.p = []; }
    if (!carro) mueveCuerpo(base, reposa ? .12 : toma.I.length + toma.D.length ? .45 : 1);
    if (carro) { const agarre = [[-.2, .55, .2], [.2, .55, .2]]; actor.toca('I', agarre[0], .9, .3); actor.toca('D', agarre[1], .9, .3); const w = suave(v / 16) * (1 - S.hielo); actor.postura({ pi: -4 * w, hi: 4 * w, oIa: -30 * w, oDa: -30 * w, oIr: 12 * w, oDr: 12 * w, qa: 16 * w, est: .02 * w }); }
    else { for (const w of ['I', 'D']) actor.toca(w, toma[w].length ? mano[w].b : null, 0, .3); const I = toma.I.length, D = toma.D.length; actor.postura(I && D ? { cg: 15 * gira, pg: 24 * gira, pi: 1.5, rI: -30, rD: 30 } : I ? { dI: 1, pg: -5, pi: 1 } : D ? { dD: 1, pg: 5, pi: 1 } : mano.I.k + mano.D.k > .02 ? { pi: 1 } : (m.actitud && m.sitios.includes(S.tilo.a) && m.actitud(S)) || {}); }
    if (dt > 0) { let d = Math.min(dt, .1); while (d > 0) { actor.paso(Math.min(.025, d)); d -= .025; } } else actor.paso(0); uH.value.set(actor.huesos); uB.value.set(actor.boca); { const g = actor.lugar; if (g.x || g.z || g.g) { suyo.matrix.copy(base).multiply(K.pos(g.x, 0, g.z, [0, g.g, 0])); suyo.updateMatrixWorld(true); } }
    if (carro && v > 2 && !S.hielo) aire(v); // la punta de la bufanda aletea con el viento
    ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], al = Math.max(0, p[1] - ficha.suela), k = .125 + al * .5; som.pon(0, j, p[0], p[2] + .022, k, 0, 0, k * 1.32, .42 / (1 + al * 13)); }); som.pon(0, 2, .05, .02, .3, 0, 0, .16, .16); som.nodo.visible = !carro && !cuerpo.aire;
  }
  function aire(v) { const w = suave(v / 14), an = (.5 + .35 * Math.sin(hora * 17)) * w; for (const [h, k] of [['tel1', .55], ['tel2', 1.1]]) { const o = P.N[h] * 12, X = uH.value, j = ficha.j[h], c = Math.cos(an * k), s = Math.sin(an * k), p = [0, 1, 2].map(i => X[o + 4 * i] * j[0] + X[o + 4 * i + 1] * j[1] + X[o + 4 * i + 2] * j[2] + X[o + 4 * i + 3]); for (let q = 0; q < 4; q++) { const x = X[o + q] - (q === 3 ? p[0] : 0), y = X[o + 4 + q] - (q === 3 ? p[1] : 0); X[o + q] = x * c - y * s + (q === 3 ? p[0] : 0); X[o + 4 + q] = x * s + y * c + (q === 3 ? p[1] : 0); } } }
  const manoEnMundo = (w, base) => (w === 'I' && escribe && plumon.visible ? plumon.position.clone() : enHueso(palma(w, 1.5), 'man' + w)).applyMatrix4(base).toArray();

  // ---------- Un cuadro ----------
  const capa = new T.Scene(), orto = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); let hueco, borde;
  function hacerCapa() { hueco = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshBasicMaterial({ color: '#000' })); Object.assign(hueco.material, { depthTest: false, depthWrite: false, colorWrite: false, stencilWrite: true, stencilFunc: 519, stencilRef: 1, stencilZPass: 7681, stencilZFail: 7681, stencilFail: 7681 }); borde = new T.Mesh(new T.RingGeometry(.985, 1.03, 72), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, depthTest: false })); capa.add(hueco, borde); }
  const enCirculo = (m, si) => { m.escena.traverse(o => { for (const x of o.material ? [].concat(o.material) : []) { x.stencilWrite = si; x.stencilFunc = si ? 514 : 519; x.stencilRef = 1; } }); };
  function unMundo(m, q, S, base, dt, conTilo, F) {
    const u = pon(q, F), LA = lugarDe(S.tilo.a), suelta = !F && (LA || S.tilo.u < 1 && lugarDe(S.tilo.de)), pisa = LA && LA.en === 'piso' && (S.tilo.u > .96 || cuerpo.anda), aparte = suelta ? !cuerpo.detras && !pisa : m.delante && !Object.values(mundos).some(w => w.sitios && w.sitios.includes(S.tilo.a) && w === m && S.tilo.u > .9), en = aparte ? delante : m.escena; luces(m); en.add(suyo, hilos.g); suyo.matrix.copy(base); suyo.updateMatrixWorld(true); nodo.castShadow = S.tilo.a === 'carro' || !!pisa || !!(m.delante && m.sitios && m.sitios.includes(S.tilo.a)); if (conTilo) actua(S, m, base, dt); empuna(S, m); prendeAros(); const luz = (MANERA[L.quien] || LISA).luz; let j = 0;
    for (const w of ['I', 'D']) for (let i = 0; i < 2; i++) { const o = mano[w], b = o.p[i], x = hilos[j++]; if (!b) { x.pon([0, 0, 0], [0, 0, 0], 0, hora, cam, u); continue; } const c = manoEnMundo(w, base), va = mano.I.p.length + mano.D.p.length; x.pon(c, b, suave((o.k - .35) / .65) * (1 - suave((cuerpo.tras || 0) * 1.8)) /* mientras pasa por detrás, la luz se apaga: no la atraviesa */, hora, cam, u, w === 'I' && escribe ? { tinta: plumon.c } : { camino: z => Mg.camino(c, b, z, hora, luz, va > 1 ? .45 : 1) }); }
    for (const [n, k] of Object.entries(apoyo)) k.visible = false; const ap = apoyo[m.nombre]; if (ap) { en.add(ap); const k = S.tilo.a !== 'carro' && enDisco(S.tilo.a, m) ? (S.tilo.u >= 1 || enDisco(S.tilo.de, m) ? 1 : suave((S.tilo.u - .4) / .45)) : enDisco(S.tilo.de, m) ? 1 - suave(S.tilo.u / .26) : 0; ap.visible = k > .01; ap.matrix.copy(ultima[m.nombre + 'A'] || base).scale(v3(k, k, k)); ap.matrixWorldNeedsUpdate = true; }
    m.letras.traverse(o => { if (o.isSprite) o.visible = false; }); const px = (alta() ? 17 : 22) * (m.letra || 1); for (const [s, k, p] of m.rot || []) { s.position.set(...p); K.escala(s, cam, u, px, k, F ? 0 : W); } sombra(m, q); if (F) vista(F.v); r.render(m.escena, cam); if (aparte) { r.clearDepth(); r.render(delante, cam); } if (F) vista(null);
  }
  // Quien está al frente va en su propia capa: así ningún piso le corta las piernas cuando la toma se acerca mucho.
  const delante = new T.Scene(); { const s = new T.DirectionalLight('#ffe8c8', 1.6); s.position.set(-2, 5, 4); delante.add(new T.HemisphereLight('#fff3e4', '#a08c80', 1.9), s, s.target); }
  const vista = v => { if (v) { const y = H - v[1] - v[3]; r.setViewport(v[0], y, v[2], v[3]); r.setScissor(v[0], y, v[2], v[3]); r.setScissorTest(true); } else { r.setScissorTest(false); r.setViewport(0, 0, W, H); } };

  // ---------- La pizarra que se abre ----------
  /** Lo que se dibuja en la pizarra es el otro mundo visto desde una toma: S.estampa = { mundo, toma, marco }. Por eso el trazo y la cosa calzan. */
  const conTabla = () => Object.values(mundos).find(m => m.tablero); let ultEst = '';
  function trazar(S) {
    const e = S.estampa, m = conTabla(); if (!e || !m || !(S.w_dib > 0)) return; const w = mundos[e.mundo], tb = m.tablero, ll = [e.mundo, e.toma, w.clave(S), alta()].join('/'); if (ultEst === e.marco + ll) return; ultEst = e.marco + ll; w.mueve(S, hora);
    const a = tb.razon(e.marco), q = mirada(w, e.toma, S, a); pon(q, { v: [0, 0, 1000 * a, 1000], u: [0, 0, 1000 * a, 1000] }); const p = v3(); tb.dibujo(e.marco, w.lineas(S).map(l => ({ t: l.t, p: l.p.map(z => { p.set(...z).project(cam); return [(p.x + 1) / 2, (p.y + 1) / 2]; }) })), ll);
  }
  const lienzo2 = new T.Scene(), orto2 = new T.OrthographicCamera(0, 1, 1, 0, -1, 1); let velo = null, lados = [];
  function hacerVelo() { const u = new T.PlaneGeometry(1, 1); u.translate(.5, .5, 0); velo = new T.Mesh(u, new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); lados = [0, 1, 2, 3].map(() => new T.Mesh(u, new T.MeshBasicMaterial({ color: '#b77f45', depthTest: false, depthWrite: false }))); lienzo2.add(velo, ...lados); lados.forEach(l => { l.renderOrder = 2; }); }
  /** Entra por la pizarra o vuelve a ella. El compañero se mete primero y sale después: nunca hay dos a la vista. */
  function porMarco(S, dt, A0, B) {
    const entra = !!A0.tablero, P0 = entra ? A0 : B, O = entra ? B : A0, tb = P0.tablero, mc = S.mundo.marco || 'todo', cam1 = S.camara, u = S.mundo.u, k = suave(lim((entra ? u : 1 - u) * 1.08, 0, 1));
    const qP = miradaEn(P0, entra ? (ultima[P0.nombre + 'N'] || casa(P0)) : cam1.a, S) || mirada(P0, casa(P0), S), bP = sitio(P0.sitios[0], P0, S, qP), chico = z => bP.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, z)));
    // La pizarra, de frente, dice dónde está su marco en la pantalla.
    unMundo(P0, qP, S, chico(entra ? 1 - suave(u * 3.4) : suave((u - .72) / .28)), entra ? dt : 0, entra); const [a, b] = tb.esquinas(mc).map(p => v3(...p).project(cam)), r0 = [(a.x + 1) / 2 * W, (1 - b.y) / 2 * H, (b.x - a.x) / 2 * W, (b.y - a.y) / 2 * H], F = { v: r0.map((x, i) => mez(x, [0, 0, W, H][i], k)), u: r0.map((x, i) => mez(x, [0, techo, W, util][i], k)) };
    // Junto a la pizarra se mira desde la toma del dibujo; ya lejos de ella, desde la que pide la lección.
    const e = S.estampa, est = S.w_dib > 0 && e && mundos[e.mundo] === O ? e.toma : null, nO = entra ? cam1.a : (ultima[O.nombre + 'N'] || casa(O)), a1 = F.u[2] / F.u[3], q1 = mirada(O, nO, S, a1), qO = est && est !== nO ? mezcla(mirada(O, est, S, a1), q1, suave(lim((k - .3) / .7, 0, 1))) : q1, bO = alFrente(qO, O, a1).scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, entra ? suave((u - .66) / .3) : 1 - suave(u * 3.4))));
    ultima[O.nombre + 'A'] = bO; r.setScissorTest(false); vista(F.v); r.clear(true, true, true); vista(null); unMundo(O, qO, S, bO, entra ? 0 : dt, !entra, F);
    // Encima, el papel con su dibujo: se aclara al entrar y vuelve al salir. Y el marco de madera, que crece con la ventana.
    const [x, y, w, h] = F.v, papel = 1 - suave(lim(k / .42, 0, 1)), [x0, y0, x1, y1] = tb.def.marcos[mc], uv = velo.geometry.attributes.uv; [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([p, q], i) => { const j = [2, 3, 0, 1][i]; uv.setXY(j, p / tb.def.w, q / tb.def.h); }); uv.needsUpdate = true; velo.material.map = tb.textura; velo.material.opacity = papel; velo.visible = papel > .01; velo.position.set(x, H - y - h, 0); velo.scale.set(w, h, 1);
    const g = Math.max(3, h * .024) * (1 - k * .5); [[x - g, H - y, w + 2 * g, g], [x - g, H - y - h - g, w + 2 * g, g], [x - g, H - y - h, g, h], [x + w, H - y - h, g, h]].forEach((q, i) => { lados[i].position.set(q[0], q[1], 0); lados[i].scale.set(q[2], q[3], 1); }); orto2.right = W; orto2.top = H; orto2.updateProjectionMatrix(); r.render(lienzo2, orto2);
    ultima[B.nombre] = entra ? mirada(O, nO, S) : qP; ultima[B.nombre + 'N'] = cam1.a;
  }
  /** Para revisar sin mirar cuadro por cuadro (mirar.js mide): dónde cae su cuerpo en la pantalla, cuánto de cada letrero y de la cosa tapa, y si se sale. */
  function mide(S) {
    const m = mundos[S.mundo.a]; if (!actor || S.mundo.u < 1 || m.tablero || S.tilo.a === 'carro') return null; const J = ficha.j, pt = (p, h) => enHueso(p, h).applyMatrix4(suyo.matrix), w = v3(), e = suyo.matrix.getMaxScaleOnAxis(), px = p => { w.copy(p).project(cam); return [(w.x + 1) / 2 * W, (1 - w.y) / 2 * H]; }, z = p => cam.position.distanceTo(p), esc = p => H / util * util / (2 * Math.tan(cam.fov * G / 2) * z(p));
    const ci = [[[0, J.cabeza[1] + .13, 0], 'cabeza', .17], [J.pecho, 'pecho', .14], [[0, J.cadera[1], 0], 'cadera', .13], [J.pieI, 'pieI', .05], [J.pieD, 'pieD', .05]].map(([p, h, r]) => { const q = pt(p, h); return [...px(q), r * e * esc(q)]; }), dentro = (x, y) => ci.some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]), parte = (x0, y0, x1, y1) => { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) n += dentro(x0 + (x1 - x0) * (i + .5) / 12, y0 + (y1 - y0) * (j + .5) / 6); return n / 72; };
    const letras = []; for (const [s, k] of m.rot || []) { if (k < .5 || !s.visible) continue; const p = s.getWorldPosition(v3()), c = px(p), f = esc(p), a = s.scale.x * f, b = s.scale.y * f, x = c[0] - a * s.center.x, y = c[1] - b * (1 - s.center.y), t = parte(x, y, x + a, y + b); if (t > .05) letras.push([s.userData.t || '', +t.toFixed(2)]); }
    const n = lugarDe(S.tilo.a), q = [].concat(S.senala || [])[0], de = q && q !== 'pluma' ? q : n ? n.punto : null; let tapa = 0; if (de && !cuerpo.detras) { const b = cosa(de, m, S), p = v3(...b.c), c = px(p), r = (b.r || 0) * esc(p) * .8 || 6, h = (b.h || b.r || 0) * esc(p) * .8 || 6; tapa = parte(c[0] - r, c[1] - h, c[0] + r, c[1] + h); }
    const x = ci.map(c => c[0]), y = ci.map(c => c[1]); return { letras, tapa: +tapa.toFixed(2), sale: Math.min(...x) < 4 || Math.max(...x) > W - 4 || ci[0][1] - ci[0][2] < techo - 30 || Math.max(...y) > techo + util + 30, caja: [Math.min(...x), ci[0][1] - ci[0][2], Math.max(...x), Math.max(...y)].map(Math.round), aire: cuerpo.aire, lejos: !enDisco(S.tilo.a, m) || S.tilo.u < 1 };
  }
  /** La toma de cada mundo cuando se llega de golpe (al saltar a una parte). */
  const CASA = { aula: 'maqueta', parque: 'loma', cascada: 'cascada' }, casa = m => CASA[m.nombre] || m.tomas[0];
  /** `calma`: el alumno está leyendo, contestando o mirando en pausa. Ahí nadie se mece ni se pasea. */
  let reposa = false; const QUIETO = { va: [0, 0, 0], rueda: 0, pliega: 0, aire: 0, detras: 0, anda: null };
  function pinta(S, dt, gestos, calma) {
    hora += dt; reposa = !!calma; cuerpo = QUIETO; for (const g of gestos || []) if (g.gesto) actor.gesto(g.gesto, { lado: g.lado || (UNA.has(g.gesto) ? 'I' : 'D') });
    const pasa = S.mundo.u < 1 && S.mundo.de !== S.mundo.a, B = mundos[S.mundo.a], A0 = pasa ? mundos[S.mundo.de] : null, crece = S.mundo.modo === 'crece'; if (mundos.parque) { mundos.parque.mueve(S, hora); mundos.parque.parqueV = mundos.parque.q.v; mundos.aula.parqueV = 0; } trazar(S); for (const m of new Set([A0, B])) if (m && m !== mundos.parque) m.mueve(S, hora);
    const cam1 = S.camara, enB = miradaEn(B, cam1.a, S), deB = cam1.u < 1 ? miradaEn(B, cam1.de, S) : null, qB = enB ? (deB ? mezcla(deB, enB, cam1.u) : enB) : ultima[B.nombre] || mirada(B, casa(B), S);
    // Dónde va Tilo en el mundo que manda: si está al frente, va con la cámara también mientras ella se mueve.
    const lugar = (m, q) => { const n = S.tilo, b = sitio(n.a, m, S, q); if (n.u >= 1 || n.de === n.a) return b; const ini = sitio(n.de, m, S, deB && m === B ? deB : q); return entre(ini, b, n.u); }, enCarro = S.tilo.a === 'carro' || S.tilo.u < 1 && S.tilo.de === 'carro';
    r.clear(); r.info.reset && r.info.reset();
    if (!pasa) { puerta = null; const b = enCarro ? lugar(B, qB) : viaje(S, B, qB, dt); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = enDisco(S.tilo.a, B) ? sitio(S.tilo.a, B, S, qB) : alFrente(qB, B); if (mundos.aula) mundos.aula.cerca = B === mundos.aula && S.tilo.a === 'carro' ? S.tilo.u : 0; unMundo(B, qB, S, b, dt, true); ultima[B.nombre] = qB; ultima[B.nombre + 'N'] = cam1.a; ultima[B.nombre + 'T'] = b; return; }
    if (S.mundo.modo === 'marco') return porMarco(S, dt, A0, B);
    const u = S.mundo.u; let qA, bA; if (crece) { qA = miradaEn(A0, cam1.a, S); const de = miradaEn(A0, cam1.de, S); qA = mezcla(de, qA, cam1.u); bA = A0.baja ? entre(sitio(S.tilo.de, A0, S, qA), A0.baja(S), suave(lim(u * 1.5, 0, 1))) : lugar(A0, qA); if (mundos.aula) mundos.aula.cerca = 1; } else { qA = ultima[A0.nombre] || mirada(A0, casa(A0), S); bA = ultima[A0.nombre + 'T'] || alFrente(qA, A0);
      // Si al otro lado aparece en otro sitio, se mete por la puerta: nunca hay dos Tilos a la vista.
      if (!puerta) puerta = actor ? v3(...manoEnMundo(mano.D.k > mano.I.k ? 'D' : 'I', bA)) : v3().setFromMatrixPosition(bA); if (B === mundos.aula || B.casa) bA = bA.clone().scale(v3(1, 1, 1).multiplyScalar(Math.max(.001, 1 - u * 4))); }
    // El mundo de antes y, dentro del círculo, el nuevo.
    unMundo(A0, qA, S, bA, dt, true); const w = (crece ? (B.ancla ? v3().setFromMatrixPosition(B.ancla.M) : v3(...qA.c)) : v3().copy(puerta)).project(cam), a = W / H, cx = crece ? w.x : lim(w.x, -1, 1), cy = lim(w.y, -1, 1), max = Math.hypot((1 + Math.abs(cx)) * a, 1 + Math.abs(cy)) * 1.05, e = max * Math.pow(u, crece ? 1.5 : 1.7);
    orto.left = -a; orto.right = a; orto.updateProjectionMatrix(); for (const c of [hueco, borde]) { c.position.set(cx * a, cy, 0); c.scale.set(e, e, 1); } hueco.visible = true; borde.visible = false; r.clearDepth(); r.render(capa, orto);
    enCirculo(B, true); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = true; o.material.stencilFunc = 514; o.material.stencilRef = 1; }); const bB = lugar(B, qB); if (S.tilo.a !== 'carro') ultima[B.nombre + 'A'] = bB; unMundo(B, qB, S, bB, 0, false); enCirculo(B, false); [nodo, som.nodo].forEach(o => { o.material.stencilWrite = false; o.material.stencilFunc = 519; });
    hueco.visible = false; borde.visible = true; borde.material.opacity = 1 - u * u; r.render(capa, orto); ultima[B.nombre] = qB; ultima[B.nombre + 'T'] = bB;
  }

  async function cargar(lec) {
    L = lec; hacerCapa(); hacerVelo(); hilos = Array.from({ length: 4 }, () => K.hilo()); hilos.g = new T.Group(); hilos.g.add(...hilos.map(h => h.g)); if (lec.mundos) { const o = Object.assign({ aula: 'app/sala/aula/', Aula: root.Aula, Modulo: root.Modulo }, op); await Promise.all([traerTilo(op.json, op.malla), Promise.resolve(lec.mundos(K, o, root)).then(m => { mundos = m; })]); for (const m of Object.values(mundos)) if (m.gira) m.gira(alta()); apoyos(); return; } const pq = mundos.parque = root.MundoParque.abrir(K, L); mundos.cascada = root.MundoCascada.abrir(K, L, root.Pista); await Promise.all([traerTilo(op.json, op.malla), root.MundoAula.abrir(K, L, pq, { json: op.json, aula: op.aula || 'app/sala/aula/', Aula: root.Aula, Modulo: root.Modulo }).then(m => { mundos.aula = m; })]); apoyos(); }
  function apoyos() {
    // En qué se para: un disco de luz en el parque y una roca en la cascada.
    const d = new T.Group(); d.add(K.malla([[K.palo(.44, .05, 32, .5), K.pos(0, -.027, 0), '#fff3df'], [new T.TorusGeometry(.47, .028, 8, 40), K.pos(0, -.02, 0, [Math.PI / 2, 0, 0]), K.COLOR.oro], [K.palo(.02, .16, 24, .36), K.pos(0, -.13, 0, [Math.PI, 0, 0], [1, 1, 1]), '#e9c98a']], { mat: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4a28', fog: false }), sombra: false })); apoyo = {}; for (const m of Object.values(mundos)) if (m.apoyo) apoyo[m.nombre] = d.clone(); for (const k of Object.values(apoyo)) { k.matrixAutoUpdate = false; k.traverse(o => { if (o.material) o.material.fog = false; }); }
  }
  return { cargar, medida, pinta, hablar: f => actor && actor.hablar(f), get actor() { return actor; }, get mundos() { return mundos; }, K, r, cam, alta, mide, olvida() { ultima = {}; puerta = null; antesV = null; paseando = null; }, get medidas() { return { llamadas: r.info.render.calls, triangulos: r.info.render.triangles }; } };
}
root.Escenario3D = { abrir };
})(typeof window !== 'undefined' ? window : globalThis);
