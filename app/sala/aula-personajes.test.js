// Los compañeros dentro del salón: sitios que no tapan nada, topes de dibujo y quién se mueve (docs/personajes-3d.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), S = require('../../herramientas/personajes3d/sitios.js');
globalThis.Personaje = require('../../nucleo/personaje.js'); const A = require('./aula-personajes.js'), R = path.join(__dirname, '..'), lee = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const plano = lee('sala/aula/plano.json'), sitios = lee('personajes/sitios.json'), registro = lee('mascotas/registro.json');
// Lo que usa de three.js, sin pantalla: basta para correr el comportamiento.
class V { constructor(x = 0, y = 0, z = 0) { this.set(x, y, z); } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } normalize() { return this; } }
class At { constructor(a, n) { this.array = a; this.itemSize = n; } get count() { return this.array.length / this.itemSize; } } class F32 extends At { constructor(a, n) { super(new Float32Array(a), n); } }
const T = { Vector3: V, Float32BufferAttribute: F32, MeshBasicMaterial: class { dispose() { this.suelto = true; } }, DoubleSide: 2,
  BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(n, a) { this.attributes[n] = a; } setIndex(i) { this.index = Array.isArray(i) ? new At(i, 1) : i; } computeBoundingSphere() { this.boundingSphere = { radius: 1 }; } dispose() { this.suelta = true; } },
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.position = new V(); this.rotation = new V(); this.scale = new V(1, 1, 1); this.visible = true; } } };
const traer = async u => { const b = fs.readFileSync(path.join(R, u)); return { json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const abrir = async (o = {}) => { const escena = { h: [], add(n) { this.h.push(n); }, remove(n) { this.h = this.h.filter(q => q !== n); } }; const g = A.abrir(Object.assign({ THREE: T, escena, plano, base: 'personajes/', traer, quieto: () => false }, o)); await g.cargando; await new Promise(r => setTimeout(r, 30)); return { g, escena }; };
const PC = { x: 1.35, y: 2, z: -.75, giro: -.31, medio: .74 }, CEL = { x: .8, y: 2.1, z: -.75, giro: -.19, medio: .33 };
const correr = (g, s, cam = PC, ver) => { for (let t = 0; t < s; t += .033) { g.mover(.033, cam); if (ver) ver(t); } };

test('cada curso tiene el compañero del registro', () => assert.deepEqual(A.DE, registro.cursos));
test('nadie tapa un tema ni el proyector, en celular ni en PC, y cada uno pisa piso libre', () => {
  const g = S.ocupado(); let nuevos = S.medir();
  assert.deepEqual(nuevos, sitios, 'cambió el salón: corre node herramientas/personajes3d/sitios.js');
  for (const [v, celular] of [['celular', true], ['pc', false]]) for (const [c, p] of Object.entries(sitios[v])) { assert.ok(p, `${v} ${c} sin sitio`); const id = c === 'mesa' ? 'tilo' : A.DE[c], f = lee(`personajes/${id}.json`), e = A.ESCALA[id] || 1, k = S.camara(c, celular);
    assert.ok(S.libre(g, p[0], p[1], .22), `${v} ${c} pisa un mueble`); for (const [q, r] of S.blancos(c)) assert.ok(!S.tapa(k, p[0], p[1], f.ancho * e / 2, f.alto * e, q, r * .8), `${v} ${c} tapa algo`); const u = S.cuadro(k, p[0], p[1]); assert.ok(Math.abs(u.u) < 1 && u.d > 1.8, `${v} ${c} fuera de cuadro`); }
});
test('en el salón todos miden entre 1 y 1,3 m', () => { for (const id of Object.values(A.DE)) { const h = lee(`personajes/${id}.json`).alto * (A.ESCALA[id] || 1); assert.ok(h > 1 && h < 1.3, `${id} ${h}`); } });
test('una llamada de dibujo por personaje y una sola para todas las sombras; a la vista caben en el tope', async () => {
  const { g, escena } = await abrir(); correr(g, .5); await new Promise(r => setTimeout(r, 60)); correr(g, .3); assert.equal(escena.h.length, 9); assert.ok(g.triangulos < 11000, 'triángulos ' + g.triangulos); g.soltar(); assert.equal(escena.h.length, 0);
});
test('Tilo espera en la mesa y no está en Física a la vez; si la lección es de otro curso, espera ese', async () => {
  const a = await abrir(); assert.equal(a.g.gente.tilo.en, 'mesa'); assert.equal(a.g.lista.filter(q => q.en === 'mesa').length, 1); a.g.soltar();
  const b = await abrir({ leccion: () => 'quimica' }); assert.equal(b.g.gente.bruna.en, 'mesa'); assert.equal(b.g.gente.tilo.en, 'casa'); b.g.soltar();
});
test('al entrar a un curso solo se mueve su compañero, saluda y mira al alumno; el de la mesa vuelve a su sitio', async () => {
  const { g } = await abrir(); correr(g, 1); g.ir({ tipo: 'curso', curso: 'fisica' }); const T0 = g.gente.tilo, c = S.camara('fisica', false), cam = { x: c.de[0], y: c.de[1], z: c.de[2], giro: 1.2, medio: .74 }; correr(g, .1, cam); assert.equal(T0.en, 'casa'); assert.equal(T0.papel, 'recibe');
  const otro = Array.from(g.gente.bruna.uH.value); const vistos = new Set(); correr(g, 30, cam, () => vistos.add(T0.papel)); assert.deepEqual(Array.from(g.gente.bruna.uH.value), otro, 'Bruna no se mueve'); assert.ok(vistos.size >= 5, [...vistos].join()); g.soltar();
});
test('nunca le da la espalda al alumno ni se aleja de su sitio, y no pisa muebles', async () => {
  const oc = S.ocupado(); for (const celular of [true, false]) { const { g } = await abrir(); for (const [c, id] of Object.entries(A.DE)) { const k = S.camara(c, celular), cam = { x: k.de[0], y: k.de[1], z: k.de[2], giro: Math.atan2(k.a[0] - k.de[0], -(k.a[2] - k.de[2])), medio: celular ? .33 : .74 }, G = g.gente[id]; g.ir({ tipo: 'curso', curso: c }); correr(g, 2.5, cam);
    correr(g, 26, cam, t => { const l = G.actor.lugar, d = Math.atan2(cam.x - l.x, cam.z - l.z) - l.g; assert.ok(Math.cos(d) > .2, `${id} de espaldas a los ${t.toFixed(1)} s`); assert.ok(Math.hypot(l.x - G.casa.x, l.z - G.casa.z) < .6, id + ' se fue lejos'); assert.ok(S.libre(oc, l.x, l.z, .16), `${id} pisa un mueble en ${l.x.toFixed(2)},${l.z.toFixed(2)}`); }); } g.soltar(); }
});
test('señala el tema elegido con la mano de ese lado', async () => {
  const { g } = await abrir(); const k = S.camara('algebra', false), cam = { x: k.de[0], y: k.de[1], z: k.de[2], giro: -1.2, medio: .74 }; g.ir({ tipo: 'curso', curso: 'algebra' }); correr(g, 4, cam); const tema = S.blancos('algebra')[3][0], G = g.gente.nox; g.tema('algebra', tema); correr(g, 1.7, cam); const m = G.actor.info, p = G.actor.pose; assert.ok(Math.max(p.dD, p.dI) > .8, 'índice estirado'); const l = p.dD > p.dI ? 'D' : 'I', h = m.hombro[l], q = m.mano[l], a = G.actor.lugar, C = Math.cos(a.g), Z = Math.sin(a.g), mundo = v => [a.x + (v[0] * C + v[2] * Z) * G.k, v[1] * G.k, a.z + (-v[0] * Z + v[2] * C) * G.k], H = mundo(h), Q = mundo(q), d1 = Q.map((v, i) => v - H[i]), d2 = tema.map((v, i) => v - H[i]), n = v => Math.hypot(...v), co = d1.reduce((s, v, i) => s + v * d2[i], 0) / n(d1) / n(d2); assert.ok(co > .8, 'apunta hacia el tema: ' + co.toFixed(2)); g.soltar();
});
test('con movimiento reducido nadie se mueve solo y nada pide otro cuadro', async () => { const { g } = await abrir({ quieto: () => true }); g.ir({ tipo: 'curso', curso: 'geometria' }); g.mover(.033, PC); const h = Array.from(g.gente.neri.uH.value); for (let i = 0; i < 90; i++) assert.equal(g.mover(.033, PC), false); assert.deepEqual(Array.from(g.gente.neri.uH.value), h); g.soltar(); });
test('se le puede tocar, y responde', async () => { const { g } = await abrir(); correr(g, .3); const G = g.gente.tilo, p = G.nodo.position, o = { x: PC.x, y: PC.y, z: PC.z }, d = { x: p.x - o.x, y: .8 - o.y, z: p.z - o.z }, l = Math.hypot(d.x, d.y, d.z), q = g.tocar({ origin: o, direction: { x: d.x / l, y: d.y / l, z: d.z / l } }); assert.equal(q.id, 'tilo'); g.saluda('tilo'); correr(g, .5); assert.equal(G.papel, 'tocado'); assert.equal(g.tocar({ origin: o, direction: { x: 0, y: 1, z: 0.01 } }), null); g.soltar(); });
test('en un celular se paran donde se les ve enteros', async () => { const { g } = await abrir(); correr(g, .2, CEL); for (const G of g.lista) if (G.en === 'casa') assert.deepEqual([G.casa.x, G.casa.z], sitios.celular[G.curso]); g.soltar(); });
test('está unido al aula: se carga antes, sabe cuál es «Tu lección» y sin conexión están su código y la malla de la lección', () => {
  const lee = f => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8'), app = lee('app/app.js'), aula = lee('app/sala/aula.js'), sw = lee('app/sw.js'), sala = app.match(/sala: \[(.*)\]/)[1];
  assert.ok(sala.indexOf('nucleo/personaje.js') >= 0 && sala.indexOf('nucleo/personaje.js') < sala.indexOf('aula-personajes.js') && sala.indexOf('aula-personajes.js') < sala.indexOf('sala/aula.js'), 'orden de carga');
  assert.match(aula, /!root\.AulaPersonajes\) return; gente = AulaPersonajes\.abrir\(/); assert.match(lee('app/sala/cascara.js'), /leccion: \(\) => \{ const l = leccion\(ctx\)/);
  for (const f of ['/nucleo/personaje.js', '/nucleo/personaje-lienzo.js', '/app/sala/aula-personajes.js', '/app/personajes/sitios.json', ...Object.values(JSON.parse(lee('app/mascotas/registro.json')).cursos).flatMap(id => [`/app/personajes/${id}.json`, `/app/personajes/${id}-1.bin`])]) assert.ok(sw.includes(`'${f}'`), f);
});
