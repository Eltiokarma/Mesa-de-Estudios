/*
 * Los ocho compañeros dentro del salón 3D (docs/personajes-3d.md). El cuerpo y los gestos son de nucleo/personaje.js; aquí van el
 * material (piel sobre huesos y la luz de día del salón), los sitios de plano.json y qué hace cada uno.
 *
 *   const g = AulaPersonajes.abrir({ THREE, escena, plano, base, pedir, quieto, leccion })
 *   g.ir(donde)              a dónde va el alumno: { tipo, curso }
 *   g.tema(curso, punto)     un tema señalado, en metros del salón; null lo suelta
 *   g.mover(seg, camara)     un cuadro; true si alguien sigue en movimiento
 *   g.tocar(rayo)            el personaje que cruza el rayo, o null;  g.saluda(id) responde al toque
 *
 * Solo se mueven el del curso donde está el alumno y el de su mesa. Los demás quedan en una pose que se entiende.
 */
(function (root) {
'use strict';
const P = root.Personaje || (typeof require === 'function' ? require('../../nucleo/personaje.js') : null), R = Math.PI / 180, NH = P.NB * 3;
const DE = { fisica: 'tilo', quimica: 'bruna', aritmetica: 'luma', algebra: 'nox', geometria: 'neri', trigonometria: 'mara', 'razonamiento-matematico': 'faro', 'razonamiento-verbal': 'iris' };
// En el salón caben entre 1,05 y 1,28 m: el tablero está a 0,90 y los ojos del alumno a 1,65.
const ESCALA = { luma: 1.05, iris: 1.06, nox: .9, mara: .94, faro: .98 };
// La luz de docs/aula-plano.md, en lineal. `sol` dice de dónde viene; junto a la pared del oeste no llega.
const LUZ = { sol: [-.778, .5, -.38], colorSol: [.88, .72, .51], cielo: [.55, .595, .70], piso: [.40, .262, .146], borde: [.40, .43, .5] };
const NIVELES = [3.1, 6.2, 11.5];      // hasta qué distancia se usa cada malla
const lim = (x, a, b) => Math.max(a, Math.min(b, x));

const VERTICE = `attribute vec4 hue, pes, tono, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}], uSol, uColorSol, uCielo, uPiso, uBorde; uniform float uDaSol; varying vec3 vTinte;
vec3 aLineal(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
`;
const CUERPO = `vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1];
vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.);
for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; }
vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));
vec3 n0 = normalize(mat3(modelMatrix) * vec3(dot(f0.xyz, normal), dot(f1.xyz, normal), dot(f2.xyz, normal))), v0 = normalize(cameraPosition - (modelMatrix * vec4(transformed, 1.)).xyz);
float pe = max(0., (extra.y - 100.) / 100.), wr = .28 + .2 * pe, so = tono.a, ar = .5 + .5 * n0.y, di = max(0., (dot(n0, uSol) + wr) / (1. + wr)) * (.35 + .65 * so) * uDaSol, bo3 = 1. - max(0., dot(n0, v0)); bo3 = bo3 * bo3 * bo3 * (.3 + .7 * ar) * so;
float es = extra.y > 0. && pe == 0. ? extra.y / 100. * pow(max(0., dot(n0, normalize(normalize(vec3(.25, .8, .35)) + v0))), 60.) * .9 : 0.;
vTinte = aLineal(tono.rgb) * max(mix(uPiso, uCielo, ar) * (vec3(so) + vec3(.34, .06, -.12) * so * (1. - so)) * (1.04 + .5 * (1. - uDaSol)) + uColorSol * di + pe * bo3 * .5, vec3(.2)) + uBorde * bo3 * .32 * (1. - pe * .7) + es;`;

function material(T, u) {
  const m = new T.MeshBasicMaterial({});
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERTICE + s.vertexShader.replace('#include <begin_vertex>', CUERPO);
    s.fragmentShader = 'varying vec3 vTinte;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb = vTinte;');
  };
  m.customProgramCacheKey = () => 'personaje'; return m;
}
function geometria(T, m) {
  const At = Object.getPrototypeOf(T.Float32BufferAttribute), g = new T.BufferGeometry(), n = m.n, no = new Int8Array(n * 4), ex = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) no[4 * i + k] = Math.round(m.nor[3 * i + k] * 127); ex[4 * i] = m.boca[i]; ex[4 * i + 1] = m.bri[i]; }
  g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new At(no, 4, true)); g.setAttribute('tono', new At(m.col, 4, true)); g.setAttribute('hue', new At(m.hue, 4)); g.setAttribute('pes', new At(m.pes, 4, true)); g.setAttribute('extra', new At(ex, 4));
  g.setIndex(new At(m.ix, 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.45; return g;      // con los brazos en alto también cabe
}
/** Las sombras de todos en una sola malla: dos óvalos por personaje, uno bajo cada pie, y una mancha larga si le da el sol. */
function sombras(T, n) {
  const g = new T.BufferGeometry(), pos = new T.Float32BufferAttribute(new Float32Array(n * 36), 3), col = new T.Float32BufferAttribute(new Float32Array(n * 48), 4), uv = new Float32Array(n * 24), ix = [];
  for (let i = 0; i < n * 3; i++) { uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); ix.push(4 * i, 4 * i + 2, 4 * i + 1, 4 * i, 4 * i + 3, 4 * i + 2); }
  g.setAttribute('position', pos); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tinte', col); g.setIndex(ix);
  const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true });
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 tinte; varying vec4 vT; varying vec2 vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = tinte; vU = uv * 2. - 1.;'); s.fragmentShader = 'varying vec4 vT; varying vec2 vU;\n' + s.fragmentShader.replace('#include <map_fragment>', 'float d = max(0., 1. - dot(vU, vU)); diffuseColor = vec4(vec3(.0685, .0296, .0103), vT.a * smoothstep(0., .8, d));'); };
  m.customProgramCacheKey = () => 'personaje-sombra'; const nodo = new T.Mesh(g, m); nodo.frustumCulled = false; nodo.renderOrder = 1;
  return { nodo, pon(i, k, x, z, ax, az, bx, bz, a) { const o = (i * 3 + k) * 12, q = (i * 3 + k) * 16; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t], j) => { pos.array[o + 3 * j] = x + s * ax + t * bx; pos.array[o + 3 * j + 1] = .008; pos.array[o + 3 * j + 2] = z + s * az + t * bz; col.array[q + 4 * j + 3] = a; }); pos.needsUpdate = col.needsUpdate = true; } };
}

const traerBin = async (u, op) => { const r = await op.traer(u); const b = new Uint8Array(await r.arrayBuffer()); if (b[0] !== 31 || b[1] !== 139) return b; return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };

function abrir(op) {
  const T = op.THREE, plano = op.plano, base = op.base || 'personajes/', esc = op.escena, pedir = op.pedir || (() => {}), quieto = op.quieto || (() => !!(root.document && document.documentElement.dataset.quieto));
  op = Object.assign({ traer: u => fetch(u).then(r => { if (!r.ok) throw new Error('No cargó ' + u); return r; }) }, op);
  const gente = {}, lista = [], V = s => ({ x: s[0], z: -s[1], g: s[2] * R }), deMesa = plano.personaje ? V(plano.personaje) : null; let sitioMesa = deMesa, medidos = null, ancho = '';
  const cursos = Object.keys(plano.modulos).filter(c => DE[c] && plano.modulos[c].personaje), som = sombras(T, cursos.length); esc.add(som.nodo);
  const sol = new T.Vector3(...LUZ.sol).normalize(), v3 = a => new T.Vector3(...a), luz = { uSol: { value: sol }, uColorSol: { value: v3(LUZ.colorSol) }, uCielo: { value: v3(LUZ.cielo) }, uPiso: { value: v3(LUZ.piso) }, uBorde: { value: v3(LUZ.borde) } };
  let donde = { tipo: 'mesa' }, senal = null, suelto = false, siesta = null, ultimo = 0, cam = { x: 0, y: 1.65, z: -1 }, hora = 0;

  // En un celular el cuadro es angosto: cada uno se para donde se le ve entero (app/personajes/sitios.json). Mira al alumno, un poco hacia lo suyo.
  function acomodar() {
    const a = (cam.medio || .6) < .5 ? 'celular' : 'pc'; if (a === ancho || !medidos) return false; ancho = a; const q = medidos[a] || {};
    for (const G of lista) { const s = q[G.curso], v = salon(G.curso, [0, 0, 5.4]), m = salon(G.curso, [0, 0, 0]); if (!s) { G.casa = G.base; continue; } const g = Math.atan2(v[0] - s[0], v[2] - s[1]), h = corto(Math.atan2(m[0] - s[0], m[2] - s[1]) - g); G.casa = { x: s[0], z: s[1], g: g + Math.sign(h) * 16 * R }; }
    if (deMesa && q.mesa) sitioMesa = { x: q.mesa[0], z: q.mesa[1], g: deMesa.g };
    for (const G of lista) if (G.actor) { poner(G, G.en === 'mesa' ? sitioMesa : G.casa); papel(G, activo(G) ? 'atiende' : 'estar'); asentar(G); } return true;
  }

  // ---------- Un personaje ----------
  function hacer(curso, i) {
    const id = DE[curso], k = ESCALA[id] || 1, G = { i, id, curso, k, casa: V(plano.modulos[curso].personaje), base: V(plano.modulos[curso].personaje), en: 'casa', niveles: [], baja: [], nivel: -1, actor: null, ve: true, papel: 'estar', cuando: 0, visto: false };
    G.uH = { value: new Float32Array(NH * 4) }; G.uB = { value: new Float32Array(P.NBOCA * 3) }; G.uDaSol = { value: 0 };
    G.nodo = new T.Mesh(new T.BufferGeometry(), material(T, Object.assign({ uH: G.uH, uB: G.uB, uDaSol: G.uDaSol }, luz))); G.nodo.visible = false; G.nodo.scale.set(k, k, k); G.nodo.name = 'personaje-' + id; esc.add(G.nodo);
    gente[id] = G; lista.push(G); return G;
  }
  async function abrirse(G) {
    const f = await op.traer(base + G.id + '.json').then(r => r.json()); if (suelto) return; G.ficha = f; G.actor = P.actor(f, { quieto, semilla: 3 + G.i * 5 });
    await nivel(G, 2); poner(G, G.en === 'mesa' ? sitioMesa : G.casa); papel(G, G.papel); asentar(G); G.nodo.visible = true; pedir();
  }
  const nivel = (G, n) => G.baja[n] || (G.baja[n] = traerBin(base + G.id + '-' + n + '.bin', op).then(b => { if (suelto) return; G.niveles[n] = geometria(T, P.abrir(Object.assign({}, G.ficha.niveles[n], { colores: G.ficha.colores }), b)); if (G.nivel < 0) vestir(G, n); pedir(); }, () => { G.baja[n] = null; }));
  const vestir = (G, n) => { G.nivel = n; G.nodo.geometry = G.niveles[n]; };
  const elegir = G => {      // la malla según qué tan cerca está; mientras baja la fina se queda la que hay
    const d = Math.hypot(G.nodo.position.x - cam.x, G.nodo.position.z - cam.z, .7 - cam.y); let n = NIVELES.findIndex((x, j) => d < x * (G.nivel >= 0 && G.nivel <= j ? 1.08 : 1)); if (n < 0) n = 3; if (n === G.nivel) return;
    if (!G.niveles[n]) { nivel(G, n); if (G.nivel >= 0) return; } if (G.niveles[n]) vestir(G, n);
  };
  const poner = (G, s, g) => { G.actor.poner(s.x, s.z, g === undefined ? s.g : g); G.uDaSol.value = s.x > -1.75 ? 1 : 0; };
  const asentar = G => { if (quieto()) G.actor.paso(.02); else G.actor.asentar(1.2); pintar(G); };
  function pintar(G) {
    const a = G.actor, l = a.lugar; G.nodo.position.set(l.x, 0, l.z); G.nodo.rotation.y = l.g; G.uH.value.set(a.huesos); G.uB.value.set(a.boca);
    const C = Math.cos(l.g), S = Math.sin(l.g), k = G.k, I = a.info;
    ['I', 'D'].forEach((q, j) => { const p = I['pie' + q]; if (!p) return; const x = p[0] * k, z = (p[2] + .022) * k, al = Math.max(0, p[1] - (G.ficha.suela || .05)), r = k * (.125 + al * .5), fu = .5 / (1 + al * 13); som.pon(G.i, j, l.x + x * C + z * S, l.z - x * S + z * C, C * r, -S * r, S * r * 1.32, C * r * 1.32, fu); });
    const d = G.uDaSol.value, L = .62 * k, an = .3 * k, dx = -LUZ.sol[0] / .866, dz = -LUZ.sol[2] / .866; som.pon(G.i, 2, l.x + dx * L * .62, l.z + dz * L * .62, dx * L, dz * L, dz * an, -dx * an, .34 * d);
  }

  // ---------- Qué hace ----------
  const alumno = () => [cam.x, cam.y, cam.z], salon = (c, p) => { const s = plano.modulos[c].sitio, a = s[2] * R; return [s[0] + p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -s[1] - p[0] * Math.sin(a) + p[2] * Math.cos(a)]; };
  const escala = (G, p) => [G.actor.lugar.x + (p[0] - G.actor.lugar.x) / G.k, p[1] / G.k, G.actor.lugar.z + (p[2] - G.actor.lugar.z) / G.k];      // el actor vive en su propio tamaño
  const obra = G => (G.en === 'mesa' ? [plano.mesa[0], .85, -plano.mesa[1]] : salon(G.curso, [.2, .95, 0]));
  const hacia = (G, p) => Math.atan2(p[0] - G.actor.lugar.x, p[2] - G.actor.lugar.z), corto = a => Math.atan2(Math.sin(a), Math.cos(a));
  // Gira el cuerpo con los pies, pero nunca le da la espalda al alumno: a lo suyo se pone de tres cuartos y el resto lo hacen la cabeza y el brazo.
  const llega = G => { const l = G.actor.lugar; return G.en === 'casa' && Math.hypot(cam.x - l.x, cam.z - l.z) > 7 ? salon(G.curso, [0, 1.7, 5.4]) : alumno(); };      // si el alumno viene en camino, se le espera donde va a pararse
  const encarar = (G, p, holgura = 26) => { const a = G.actor, g0 = hacia(G, llega(G)), g = g0 + lim(corto(hacia(G, p) - g0), -56 * R, 56 * R), d = corto(g - a.lugar.g); if (Math.abs(d) > holgura * R) a.andar([], { giro: a.lugar.g + d - Math.sign(d) * 8 * R }); };
  const ver = (G, p) => { G.mira = p; };
  function papel(G, n) {
    const a = G.actor; G.papel = n; G.cuando = hora; if (!a) return;
    if (n === 'estar') { a.soltar(); a.expresion('E0'); ver(G, obra(G)); if (quieto()) a.gesto('espera', { sostiene: true }); G.luego = 3 + 2 * azar(); }
    if (n === 'recibe') { ver(G, alumno); encarar(G, llega(G)); a.expresion(G.visto ? 'E0' : 'E7'); a.gesto(G.visto ? 'asiente' : 'saluda', { lado: lado(G, llega(G)) }); G.visto = true; G.luego = 2.6; }
    if (n === 'muestra') { a.soltar(); a.expresion('E2'); ver(G, obra(G)); encarar(G, obra(G)); a.gesto('propio'); G.luego = 3.4; }
    if (n === 'atiende') { a.soltar(); ver(G, alumno); encarar(G, llega(G)); a.expresion('E1'); G.luego = 3 + 3 * azar(); }
    if (n === 'piensa') { ver(G, obra(G)); a.expresion('E4'); a.gesto('espera', { sostiene: true }); G.luego = 2.6 + 2 * azar(); }
    if (n === 'pasos') { const s = G.en === 'mesa' ? sitioMesa : G.casa, l = a.lugar, lejos = Math.hypot(l.x - s.x, l.z - s.z) > .2, p = lejos ? [s.x, s.z] : pasillo(G); a.soltar(); a.expresion('E0'); ver(G, null); a.andar([p], { frente: true, giro: hacia(G, llega(G)) }); G.luego = 4; }
    if (n === 'señala') { const p = senal.p; a.soltar(); a.expresion('E1'); ver(G, p); encarar(G, p); apuntar(G, p, .35); G.luego = 3.4; }
    if (n === 'tocado') { ver(G, alumno); encarar(G, llega(G)); a.expresion('E6'); a.gesto(G.toques % 2 ? 'propio' : 'saluda', { lado: lado(G, llega(G)) }); G.luego = 2.6; }
    if (n === 'invita') { ver(G, obra(G)); a.expresion('E3'); apuntar(G, obra(G)); G.luego = 2.2; }
  }
  const lado = (G, p) => (corto(hacia(G, p) - G.actor.lugar.g) < -.12 ? 'I' : 'D');
  const apuntar = (G, p, t) => G.actor.apunta(escala(G, p), t);
  // Un par de pasos hacia el pasillo, por piso libre: el mismo radio con que se midieron los sitios.
  const pasillo = G => { const s = G.en === 'mesa' ? sitioMesa : G.casa, x = Math.sign(s.x) * Math.max(1.3, Math.abs(s.x) - .4), d = .4 - Math.abs(s.x - x); return G.en === 'mesa' ? [s.x + .1, s.z - .36] : [x, s.z - d]; };
  let az = 11; const azar = () => (az = az * 16807 % 2147483647) / 2147483647;
  // La rutina: casi todo el tiempo atiende o mira lo suyo; de vez en cuando muestra su gesto o camina dos pasos. Nunca repite seguido.
  const RONDA = ['atiende', 'muestra', 'estar', 'atiende', 'piensa', 'pasos', 'atiende', 'estar'];
  const seguir = G => { G.vuelta = (G.vuelta || 0) + 1; papel(G, G.en === 'mesa' && G.vuelta === 1 && op.leccion && op.leccion() ? 'invita' : RONDA[G.vuelta % RONDA.length]); };

  // Quién acompaña en la mesa: el del curso de «Tu lección»; si no hay, Tilo. Es el mismo del módulo, así que allá no puede estar.
  const acompanante = () => { const c = op.leccion && op.leccion(); return gente[DE[c]] || gente.tilo || null; };
  const enCuadro = s => { const g = Math.atan2(s.x - cam.x, s.z - cam.z), m = cam.giro === undefined ? 0 : Math.PI - cam.giro, d = Math.hypot(s.x - cam.x, s.z - cam.z); return d < 20 && Math.abs(corto(g - m)) < (cam.medio || .6) + .35 / Math.max(.5, d); };
  function repartir() {
    const mesa = donde.curso ? null : acompanante();
    for (const G of lista) { if (!G.actor) { G.en = G === mesa && !donde.curso ? 'mesa' : 'casa'; continue; } let q = G.en; if (G === mesa) q = 'mesa'; else if (donde.curso === G.curso || (mesa && G !== mesa)) q = 'casa'; if (!sitioMesa) q = 'casa'; if (q === G.en) continue;
      // Se muda cuando no lo están mirando: nadie desaparece a la vista.
      if (enCuadro(G.en === 'mesa' ? sitioMesa : G.casa) && !quieto() && donde.curso !== G.curso) { G.muda = q; continue; } G.muda = null; G.en = q; poner(G, q === 'mesa' ? sitioMesa : G.casa); papel(G, activo(G) ? 'recibe' : 'estar'); asentar(G); }
  }
  const activo = G => (donde.curso ? G.curso === donde.curso && G.en === 'casa' : G.en === 'mesa' && donde.tipo !== 'alto' && donde.tipo !== 'pizarra');

  const orden = cursos.map(hacer); if (sitioMesa && acompanante()) acompanante().en = 'mesa';
  const cargando = (async () => { try { medidos = await op.traer(base + 'sitios.json').then(r => r.json()); acomodar(); } catch (e) { console.warn('Sitios', e); } if (suelto) return; for (const G of [...orden].sort((a, b) => (b.en === 'mesa') - (a.en === 'mesa') || b.casa.z - a.casa.z)) { try { await abrirse(G); if (activo(G)) papel(G, 'recibe'); } catch (e) { console.warn('Personaje', G.id, e); } if (suelto) return; } despertar(); })();

  // Cuando el salón se detiene para no gastar batería, el compañero todavía hace algo corto cada tanto; al minuto y medio, descansa.
  function despertar() { clearTimeout(siesta); if (suelto || quieto() || donde.tipo === 'holo' || hora - ultimo > 90) return; siesta = setTimeout(() => { if (root.document && document.hidden) return despertar(); const G = lista.find(q => q.actor && activo(q)); if (G && !G.vive) { seguir(G); G.vive = true; pedir(); } despertar(); }, 7000 + 5000 * azar()); if (siesta.unref) siesta.unref(); }

  return {
    gente, lista, cargando, LUZ,
    /** El alumno va a otro sitio. */
    ir(d) { const antes = donde; donde = d; ultimo = hora; senal = null; repartir(); for (const G of lista) if (G.actor && activo(G) && (antes.curso !== d.curso || antes.tipo === 'holo')) { G.vuelta = 0; papel(G, 'recibe'); if (quieto()) asentar(G); } else if (G.actor && !activo(G) && G.papel !== 'estar') { papel(G, 'estar'); asentar(G); } despertar(); pedir(); },
    tema(curso, p) { ultimo = hora; const G = gente[DE[curso]]; senal = p ? { curso, p } : null; if (!G || !G.actor || G.en !== 'casa') return; papel(G, p ? 'señala' : 'atiende'); if (quieto()) asentar(G); pedir(); },
    leccion() { repartir(); pedir(); },
    /** Un toque sobre él: responde. */
    saluda(id) { const G = gente[id]; if (!G || !G.actor) return; ultimo = hora; G.toques = (G.toques || 0) + 1; G.toca = 3.2; papel(G, 'tocado'); if (quieto()) asentar(G); pedir(); },
    tocar(rayo) { let r = null, dm = 1e9; const o = rayo.origin, d = rayo.direction; for (const G of lista) { if (!G.nodo.visible) continue; const h = G.ficha.alto * G.k, x = G.nodo.position.x - o.x, z = G.nodo.position.z - o.z, a = d.x * d.x + d.z * d.z; if (a < 1e-6) continue; const t = (x * d.x + z * d.z) / a; if (t <= 0) continue; const l = Math.hypot(d.x * t - x, d.z * t - z), y = o.y + d.y * t; if (l < .3 * G.k + .02 * t && y > -.02 && y < h + .04 && t < dm) { dm = t; r = { id: G.id, curso: G.curso, en: G.en, d: t }; } } return r; },
    /** Encima de su cabeza, en metros del salón: ahí va su cartel. null si todavía no llegó. */
    encima(id) { const G = gente[id]; return G && G.actor && G.nodo.visible ? [G.nodo.position.x, G.ficha.alto * G.k + .16, G.nodo.position.z] : null; },
    /** Quién está a la mano (a menos de `m` metros y a la vista) cuando el alumno anda suelto. */
    junto(m = 2.7) { let r = null, dm = m; for (const G of lista) { if (!G.actor || !G.nodo.visible) continue; const s = { x: G.nodo.position.x, z: G.nodo.position.z }, d = Math.hypot(s.x - cam.x, s.z - cam.z); if (d < dm && enCuadro(s)) { dm = d; r = G.id; } } return r; },
    /** camara: { x, y, z, giro, medio } (medio: la mitad del ancho que se ve, en radianes) */
    mover(dt, camara) {
      cam = camara; const q = quieto(); if (!q) hora += Math.min(dt, .1); let vivo = acomodar(); if (lista.some(G => G.muda)) repartir();
      for (const G of lista) {
        if (!G.actor) continue; elegir(G); G.nodo.visible = Math.hypot(G.nodo.position.x - cam.x, G.nodo.position.z - cam.z) > .85; if (q) continue; const a = G.actor, act = activo(G) || G.toca > 0; if (!act) { G.vive = false; continue; }
        if (G.toca > 0) { G.toca -= dt; if (G.toca <= 0 && !activo(G)) { papel(G, 'estar'); } }
        if (hora - G.cuando > G.luego && !a.andando) { if (senal && senal.curso === G.curso) { a.soltar(); G.cuando = hora; G.luego = 4; ver(G, G.mira === alumno ? senal.p : alumno); } else if (G.toca > 0 || activo(G)) { seguir(G); G.vive = false; } }
        const m = typeof G.mira === 'function' ? G.mira() : G.mira; a.mirar(m ? escala(G, m) : null); a.paso(dt); pintar(G); vivo = vivo || G.vive || a.andando || a.gestando;
      }
      return vivo;
    },
    get triangulos() { return lista.reduce((s, G) => s + (G.nodo.visible && G.nivel >= 0 ? G.niveles[G.nivel].index.count / 3 : 0), 0); },
    soltar() { suelto = true; clearTimeout(siesta); for (const G of lista) { G.niveles.forEach(g => g && g.dispose()); G.nodo.material.dispose(); esc.remove(G.nodo); } som.nodo.geometry.dispose(); som.nodo.material.dispose(); esc.remove(som.nodo); },
  };
}
const api = { abrir, DE, ESCALA, LUZ, NIVELES, material, geometria, sombras };
root.AulaPersonajes = api; if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
