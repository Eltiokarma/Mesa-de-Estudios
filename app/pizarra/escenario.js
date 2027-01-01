/* Una sola escena: el salón es una foto, la pizarra es un dibujo 2D puesto justo sobre su superficie, y Tilo va en 3D delante, con el plumón en la mano y su
   sombra encima de lo escrito. Todo sale de la misma cámara: correr el encuadre mueve las tres cosas a la vez. */
(function () {
  'use strict';
  const P = window.Personaje, A = window.AulaPersonajes, G = Math.PI / 180, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  let T = null; const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  const infla = async b => (b[0] !== 31 || b[1] !== 139 ? b : new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));      // algunos servidores ya lo entregan descomprimido
  const SOL = [-.62, .62, .48], LUZ = { sol: [.8, .69, .52], cielo: [.6, .635, .7], piso: [.42, .3, .19], borde: [.44, .46, .52] }, TINTA = { t: '#2d2340', o: '#a95300', e: '#1c719c', h: '#c02a5c', i: '#0c7a72', n: '#6b46b8', v: '#8c1d18', m: '#a97c50' };
  const NH = P.NB * 3, Mg = window.PizarraMagica;      // Tilo va a escala: todo lo suyo vive en un grupo más chico que el salón

  /** op: { $, base, personajes, malla, quieto, ancha } */
  function abrir(op) {
    const $ = op.$; T = window.THREE; const malla = op.malla || (async q => { const r = await fetch(`${op.personajes}${q}-0.bin`); if (!r.ok) throw new Error(q); return new Uint8Array(await r.arrayBuffer()); }); let cerrado = false;
    let magia = false, TAM = window.PizarraViva.TAM;      // con la mano mágica la cámara no se mueve y él mide otra cosa: lo dice PizarraMagica.PLANO
    const lienzo = $('tilo'), caja = $('escena'), plano = $('plano'), quieto = op.quieto; let F = null, r = null, esc, suyo, cam, som, nodo, pared, plumon, mota, uH, uB, actor = null, dir = null, ficha = null, antes = 0, ve = true, sucio = true, lento = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), hora = 0, agarre = 0, tinta = '', borrando = 0, objetos = null, conObjetos = false, escrito = null, llano = null, sinTarjeta = false;
    // ---------- La cámara: el ojo no se mueve; se corre y se acerca el encuadre ----------
    // Lo que se quiere ver sale del guion: { de, a, u } entre dos partes de la pizarra. «todo» es la foto entera en PC y, en celular, la mitad donde está trabajando.
    let zona = 'cuenta', pide = { de: 'todo', a: 'todo', u: 1 }, clave = '', ver = null, va = null, corre = 0; const ojo = () => F.ojo, celular = () => !op.ancha();
    const cual = q => (q && !Array.isArray(q) && typeof q === 'object' ? q[celular() ? 'cel' : 'pc'] || q.pc : q) || 'todo';
    /** La ventana del salón, en metros, que deja ver esa parte entera sin salirse de la foto. */
    function encuadre(q) {
      const f = F.ver, a = caja.clientWidth / caja.clientHeight || .93, [bx, by] = F.pizarra; if (q === 'todo') { if (!celular()) return f.slice(); const w = 1.5, h = w / a, y0 = Math.max(f[2], -.08), x0 = zona === 'cuenta' ? f[1] - w : bx - .04; return [x0, x0 + w, y0, y0 + h]; }
      const x0 = bx + q[0] / 100, x1 = bx + q[2] / 100, y0 = by + q[1] / 100, y1 = by + q[3] / 100, w = Math.min(Math.max(x1 - x0, (y1 - y0) * a), (f[3] - f[2]) * a, f[1] - f[0]), h = w / a, X = lim((x0 + x1 - w) / 2, f[0], f[1] - w), Y = lim((y0 + y1 - h) / 2, f[2], f[3] - h); return [X, X + w, Y, Y + h];
    }
    /** De una ventana a otra. El tamaño cambia en proporción, para que se acerque parejo y no de golpe al final. */
    function entre(p, q, u) { if (u <= 0) return p; if (u >= 1) return q; const a = p[1] - p[0], b = q[1] - q[0], s = Math.abs(b - a) < .02 ? u : (a * Math.pow(b / a, u) - a) / (b - a); return p.map((x, i) => x + (q[i] - x) * s); }
    function quiere() { if (magia) { const z = Mg.PLANO[celular() ? 'cel' : 'pc'].ver, [bx, by] = F.pizarra; return [bx + z[0] / 100, bx + z[2] / 100, by + z[1] / 100, by + z[3] / 100]; } const v = entre(encuadre(cual(pide.de)), encuadre(cual(pide.a)), pide.u); if (corre) { const d = lim(corre, F.ver[0] - v[0], F.ver[1] - v[1]); v[0] += d; v[1] += d; } return v; }
    /** Antes de abrir una lección: cómo se mira y de qué tamaño es él. */
    function modo(def) { magia = !!(def && def.magia); TAM = magia ? Mg.PLANO[celular() ? 'cel' : 'pc'].tam : window.PizarraViva.TAM; caja.classList.toggle('magia', magia); if (suyo) suyo.scale.setScalar(TAM); clave = ''; corre = 0; colocar(); }
    function camara(c, z) { if (z && celular()) zona = z; pide = c; }
    let velo = 0; const tela = $('velo');
    function enfoca() {
      const k = JSON.stringify([cual(pide.a), cual(pide.a) === 'todo' && zona, corre]), antes = ver;
      if (k !== clave) { const sigue = pide.u < .3 && clave === JSON.stringify([cual(pide.de), cual(pide.de) === 'todo' && zona, corre]); if (ver && quieto() && clave) { velo = hora; va = { de: ver.slice(), t: hora, corte: true }; } else if (ver && !sigue && !quieto()) va = { de: ver.slice(), t: hora }; clave = k; }
      const v = quiere();
      if (va && va.corte) { const u = (hora - va.t) / .16; ver = u < 1 ? va.de : v; tela.style.opacity = lim(u < 1 ? u : 2.4 - u, 0, 1).toFixed(2); if (u > 2.4) va = null; }      // con movimiento reducido no hay acercamiento: se funde de una vista a la otra
      else if (va) { const u = lim((hora - va.t) / .95, 0, 1); ver = entre(va.de, v, u * u * u * (u * (u * 6 - 15) + 10)); if (u >= 1) va = null; } else ver = v;
      if (!antes || antes.some((x, i) => Math.abs(x - ver[i]) > 1e-5)) { andando = hora; aplica(); } else if (andando && hora - andando > .12) { andando = 0; aplica(); }
    }
    let andando = 0;
    function aplica() {
      const w = caja.clientWidth, [x0, x1, y0, y1] = ver, k = w / (x1 - x0), f = F.ver; if (!w) return;
      // Mientras se mueve solo se escala lo ya dibujado, desde el tamaño más grande de los dos; al parar, se dibuja a su tamaño exacto.
      const meta = va ? w / (quiere()[1] - quiere()[0]) : k, K = andando ? Math.max(plano._k || 0, k, meta, ...(pide.u < 1 ? [w / (encuadre(cual(pide.a))[1] - encuadre(cual(pide.a))[0])] : [])) : k; if (plano._k !== K) { plano._k = K; plano.style.width = (f[1] - f[0]) * K + 'px'; plano.style.height = (f[3] - f[2]) * K + 'px'; }
      plano.style.transform = `translate3d(${((f[0] - x0) * k).toFixed(2)}px,${((y1 - f[3]) * k).toFixed(2)}px,0) scale(${(k / K).toFixed(5)})`; plano.style.willChange = andando ? 'transform' : 'auto';
      if (cam) { const [X, Y, D] = ojo(), n = .3, q = n / D; cam.position.set(X, Y, D); cam.projectionMatrix.makePerspective((x0 - X) * q, (x1 - X) * q, (y1 - Y) * q, (y0 - Y) * q, n, 20); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } sucio = true;
    }
    function colocar() { if (!F) return; const w = caja.clientWidth, h = caja.clientHeight; if (r && w && h) { r.setPixelRatio(Math.min(dpr, Math.sqrt(5.6e6 / (w * h)))); r.setSize(w, h, false); } if (magia) { const t = Mg.PLANO[celular() ? 'cel' : 'pc'].tam; if (t !== TAM) { TAM = t; if (suyo) suyo.scale.setScalar(t); if (dir) dir.ponte(0, false, true); } } ver = quiere(); va = null; andando = 0; aplica(); }
    /** En celular, cuando él espera, el alumno corre la vista con el dedo para mirar el resto. En pantalla se mide en metros. */
    function arrastra(dx) { if (!F || !dx) { if (corre) corre = 0; return; } const v = encuadre(cual(pide.a)); corre = lim(corre - dx * (v[1] - v[0]) / caja.clientWidth, F.ver[0] - v[0], F.ver[1] - v[1]); clave = JSON.stringify([cual(pide.a), cual(pide.a) === 'todo' && zona, corre]); }

    // ---------- Del dibujo al salón ----------
    const mundo = (x, y, z) => [(F.pizarra[0] + x / 100) / TAM, (F.pizarra[1] + y / 100) / TAM, z / TAM], alumno = () => { const c = ver ? (ver[0] + ver[1]) / 2 : 0; return [(ojo()[0] * .5 + c * .5) / TAM, (ojo()[1] + .1) / TAM, ojo()[2] / TAM]; };

    // ---------- Lo que lleva en la mano ----------
    const color = c => new T.Color(c), basico = c => new T.MeshBasicMaterial({ color: color(c) });
    function torno(pts) { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 14); return g; }   // el eje es y: la punta en 0
    function hacerUtiles() {
      plumon = new T.Group(); const cu = new T.Mesh(torno([[0, .022], [.0085, .022], [.0115, .034], [.0118, .185], [0, .185]]), basico('#f6f1e7')), pu = new T.Mesh(torno([[.0015, 0], [.0042, .004], [.0045, .012], [.0085, .022]]), basico('#2d2340')), ta = new T.Mesh(torno([[0, .18], [.0124, .18], [.0124, .222], [.0095, .23], [0, .23]]), basico('#2d2340')), an = new T.Mesh(torno([[.0122, .046], [.0122, .06]]), basico('#2d2340')); an.material.side = T.DoubleSide; plumon.add(cu, pu, ta, an); plumon.tinta = c => { for (const m of [pu, ta, an]) m.material.color.set(c); };
      // Un sombreado simple: el lado de abajo del cuerpo, más oscuro.
      cu.material.onBeforeCompile = s => { s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vY = normalize(mat3(modelMatrix) * normal).y;'); s.fragmentShader = 'varying float vY;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= .86 + .14 * vY;'); };
      mota = new T.Group(); const fi = new T.Mesh(new T.BoxGeometry(.105, .045, .02), basico('#5b5670')), ma = new T.Mesh(new T.BoxGeometry(.105, .038, .026), basico('#c99a5f')), bo = new T.Mesh(new T.BoxGeometry(.105, .006, .027), basico('#dcb27a')); fi.position.z = .01; ma.position.z = .033; bo.position.set(0, .0165, .0335); mota.add(fi, ma, bo); mota.visible = false; for (const g of [plumon, mota]) { g.traverse(m => { m.frustumCulled = false; }); suyo.add(g); }
    }
    const v = (a, b, c) => new T.Vector3(a, b, c), ARR = () => v(0, 1, 0);
    const enMano = (p, q) => enHueso(p, 'man' + q);
    function enHueso(p, hueso) { const M = actor.huesos, o = P.N[hueso] * 12, l = actor.lugar, C = Math.cos(l.g), S = Math.sin(l.g), x = M[o] * p[0] + M[o + 1] * p[1] + M[o + 2] * p[2] + M[o + 3], y = M[o + 4] * p[0] + M[o + 5] * p[1] + M[o + 6] * p[2] + M[o + 7], z = M[o + 8] * p[0] + M[o + 9] * p[1] + M[o + 10] * p[2] + M[o + 11]; return v(l.x + x * C + z * S, y, l.z - x * S + z * C); }
    function utiles(dt) {
      if (dir && dir.magia) return conMagia(dt);
      const u = dir && dir.util, q = u ? u.lado : dir ? dir.lado : 'I', J = ficha.j, palma = q => { const m = J['man' + q], d = J['ded' + q]; return [m[0] + (d[0] - m[0]) * .62, m[1] + (d[1] - m[1]) * .62, m[2] + (d[2] - m[2]) * .62]; }, pa = palma(q), C = enMano(pa, q), escribe = u && u.que === 'plumon', borra = u && u.que === 'mota';
      agarre = lim(agarre + (escribe ? dt : -dt) / (quieto() ? .001 : .16), 0, 1); borrando = lim(borrando + (borra ? dt : -dt) / (quieto() ? .001 : .12), 0, 1); const k = agarre * agarre * (3 - 2 * agarre);
      // En reposo sale del puño, hacia adelante y un poco arriba; al escribir, la punta manda.
      const suelto = enMano([pa[0], pa[1] + .3, pa[2] + 1], q).sub(C).normalize(), eje = suelto.clone().negate(); let punta = C.clone().addScaledVector(suelto, .14);
      if (escribe || k > 0) { const w = escribe ? v(...u.T) : plumon.ultima || punta; plumon.ultima = w; const e = C.clone().sub(w).normalize(); eje.lerp(e, k).normalize(); punta.lerp(w, k); }
      plumon.position.copy(punta); plumon.quaternion.setFromUnitVectors(ARR(), eje); const c = TINTA[u && escribe ? u.tinta : tinta || 't'] || TINTA.t; if (u && escribe && u.tinta !== tinta) tinta = u.tinta; if (plumon._c !== c) { plumon._c = c; plumon.tinta(c); } const s = 1 - borrando; plumon.visible = s > .02; plumon.scale.setScalar(Math.max(.02, s) * 1.22);
      mota.visible = borrando > .02; if (mota.visible) { const q = borra ? v(...u.T) : C; mota.position.set(q.x, q.y, borra ? Math.max(.004, q.z - .012) : q.z); mota.scale.setScalar(Math.max(.05, borrando)); mota.rotation.z = -.12; }
    }

    // ---------- La magia: se ve que el trazo sale de su plumón y que la pizarra va con su mano ----------
    const suaveB = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }; let brillo = null; const PRIMOR = [.72, .28, .005];
    function hacerBrillo() { const N = 1500, g = new T.BufferGeometry(), p = new T.Float32BufferAttribute(new Float32Array(N * 9), 3), c = new T.Float32BufferAttribute(new Float32Array(N * 12), 4); g.setAttribute('position', p); g.setAttribute('color', c); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 4; suyo.add(m); let n = 0;
      const pon = (q, k, a) => { p.array.set(q, n * 3); c.array.set([k[0], k[1], k[2], a], n * 4); n++; }, tri = (a, b, d, k, x, y, z) => { if (n < N * 3 - 3) { pon(a, k, x); pon(b, k, y); pon(d, k, z); } };
      const en = (o, r, a) => [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a), o[2]];
      return { m, limpia() { n = 0; }, disco(o, r, k, a, borde = 0) { for (let i = 0; i < 14; i++) tri(o, en(o, r, i * Math.PI / 7), en(o, r, (i + 1) * Math.PI / 7), k, a, a * borde, a * borde); },
        aro(o, r, w, k, a) { for (let i = 0; i < 28; i++) { const x = i * Math.PI / 14, y = (i + 1) * Math.PI / 14; for (const [s, q] of [[r - w, r], [r + w, r]]) { tri(en(o, s, x), en(o, q, x), en(o, q, y), k, 0, a, a); tri(en(o, s, x), en(o, q, y), en(o, s, y), k, 0, a, 0); } } },
        estrella(o, r, k, a, g = 0) { for (let i = 0; i < 4; i++) { const x = g + i * Math.PI / 2; tri(en(o, r, x), en(o, r * .2, x + .785), en(o, r * .2, x - .785), k, a, a, a); } tri(en(o, r * .2, .785 + g), en(o, r * .2, 2.356 + g), en(o, r * .2, 3.927 + g), k, a, a, a); tri(en(o, r * .2, .785 + g), en(o, r * .2, 3.927 + g), en(o, r * .2, 5.498 + g), k, a, a, a); },
        cinta(l, w, k) { for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d, y = (b[0] - a[0]) / d, h = q => w * (.35 + .65 * q[3]), s = (q, z) => [q[0] + x * z * h(q), q[1] + y * z * h(q), q[2]]; for (const z of [1, -1]) { tri(a.slice(0, 3), b.slice(0, 3), s(b, z), k, a[4], b[4], 0); tri(a.slice(0, 3), s(b, z), s(a, z), k, a[4], 0, 0); } } },
        listo() { g.setDrawRange(0, n); p.needsUpdate = c.needsUpdate = true; m.visible = n > 0; } }; }
    const hex = c => { const n = parseInt(c.slice(1), 16), l = x => Math.pow(x / 255, 2.2); return [l(n >> 16), l(n >> 8 & 255), l(n & 255)]; }; let hilo = 0, garra = 0, punteado = [], ultT = null, ultM = null;
    /** De dónde nace: la piedra del brazalete se prende, un aro le da la vuelta a la muñeca y tres chispas suben hasta los dedos. Se enciende al empezar y después baja, para que se mire lo que mueve y no la mano. */
    let prende = 0, recoge = 0; function muneca(k, dt, t, M = 'D') {
      const B0 = ficha.brazalete; if (!B0 || k < .02) { prende = 0; return; } const otra = M === 'I', vu = q => [otra ? -q[0] : q[0], q[1], q[2]], B = otra ? { c: vu(B0.c), u: vu(B0.u), p: vu(B0.p), r: B0.r * .86 } : B0, hu = 'ant' + M; if (!prende || M === muneca.m || !muneca.m) prende += dt; muneca.m = M; const J = ficha.j, f = k * (.5 + .5 * Math.exp(-prende * 2.6)), c = enHueso(B.c, hu), u = enHueso(B.c.map((x, i) => x + B.u[i]), hu).sub(c).normalize(), a = v(0, 0, 1).addScaledVector(u, -u.z); if (a.lengthSq() < .01) a.set(1, 0, 0).addScaledVector(u, -u.x); a.normalize(); const b = u.clone().cross(a), R = B.r * 1.28, l = [];
      for (let i = 0; i <= 26; i++) { const g = i / 26 * Math.PI * 2, q = c.clone().addScaledVector(a, R * Math.cos(g)).addScaledVector(b, R * Math.sin(g)); l.push([q.x, q.y, q.z, 1, f * (.45 + .55 * Math.max(0, Math.cos(g)))]); } brillo.cinta(l, .02, PRIMOR); const p = enHueso(B.p, hu).toArray(); p[2] += .012; brillo.disco(p, .085, [1, .8, .35], .55 * f); brillo.estrella(p, .034 + .03 * Math.exp(-prende * 3), [1, .93, .66], f, t * 1.2);
      const d = enMano(J['ded' + M], M); for (let i = 0; i < 3; i++) { const x = (t * 1.25 + i / 3) % 1, q = c.clone().lerp(d, x).addScaledVector(a, R * (1 - .5 * x)); brillo.estrella(q.toArray(), .019 * Math.sin(Math.PI * x), PRIMOR, f, t * 3 + i); }
    }
    function conMagia(dt) {
      const J = ficha.j, palma = q => { const m = J['man' + q], d = J['ded' + q]; return [m[0] + (d[0] - m[0]) * .62, m[1] + (d[1] - m[1]) * .62, m[2] + (d[2] - m[2]) * .62]; }, u = dir.util.I, d = dir.util.D, ya = quieto(), pa = palma('I'), C = enMano(pa, 'I');
      agarre = lim(agarre + (u ? dt : -dt) / (ya ? .001 : .2), 0, 1); const k = agarre * agarre * (3 - 2 * agarre), suelto = enMano([pa[0], pa[1] + .3, pa[2] + 1], 'I').sub(C).normalize();
      // El plumón apunta a donde escribe, un poco alzado: así se le ve entero y se entiende a dónde va.
      const eje = suelto.clone(); if (u) ultT = v(...u.T); if (ultT && k > 0) { const a = ultT.clone().sub(C).normalize().multiplyScalar(.8).add(v(-.1, .5, .3)).normalize(); eje.lerp(a, k).normalize(); } if ((d && d.m.includes('I') || dir.util.P) && !u) recoge = lim(recoge + dt / (ya ? .001 : .18), 0, 1); else recoge = lim(recoge - dt / (ya ? .001 : .16), 0, 1); if (recoge > 0) eje.lerp(enHueso(J.antI, 'antI').sub(C).normalize(), suaveB(recoge)).normalize();      // mientras esa mano mueve, el plumón se recuesta en el antebrazo
      const punta = C.clone().addScaledVector(eje, .15 + .08 * suaveB(recoge));
      if (u && u.tinta && u.aire < .5) tinta = u.tinta; const c = TINTA[tinta || 't'] || TINTA.t; if (plumon._c !== c) { plumon._c = c; plumon.tinta(c); } plumon.position.copy(punta); plumon.quaternion.setFromUnitVectors(ARR(), eje.clone().negate()); plumon.visible = true; plumon.scale.setScalar(1.3); mota.visible = false;
      brillo = brillo || hacerBrillo(); brillo.limpia(); const col = hex(c), e = celular() ? 1.5 : 1, t = hora, blanco = [1, 1, 1]; hilo = lim(hilo + (u && u.aire < .35 ? dt / .07 : -dt / .16), 0, 1); garra = lim(garra + ((d ? d.k : 0) - garra) * (ya ? 1 : 1 - Math.exp(-dt * 14)), 0, 1);
      if (hilo > .02 && ultT) { // el hilo de luz: nace en la punta del plumón y termina donde nace el trazo
        const a = punta.toArray(), b = ultT.toArray(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), al = x => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x + Math.sin(Math.PI * x) * L * .07, a[2] + (b[2] + .03 - a[2]) * x], l = []; for (let i = 0; i <= 16; i++) { const x = i / 16; l.push([...al(x), 1 - x * .75, hilo * (.5 - .34 * Math.sin(Math.PI * Math.min(1, x * 1.1)))]); } brillo.cinta(l, .014 * e, col);
        if (!ya) for (let i = 0; i < 3; i++) { const x = (t * 1.5 + i / 3) % 1, q = al(x); brillo.estrella(q, .021 * e * Math.sin(Math.PI * x), col, hilo * .85, t * 3 + i); }
        brillo.disco(a, .034 * e, col, .45 * hilo); brillo.estrella([a[0], a[1], a[2] + .01], .04 * e, [1, .86, .45], hilo, t * 1.4); brillo.disco([b[0], b[1], .03], .04 * e, col, .34 * hilo); brillo.disco([b[0], b[1], .034], .012 * e, blanco, hilo, .8);
      }
      const pal = dir.util.P; const quien = pal ? 'D' : (ultM || { m: 'D' }).m || 'D'; if (d) ultM = d; for (const q of d ? d.m : quien) muneca(pal ? pal.k : garra, dt, t, q);
      const gk = pal ? pal.k : garra, um = pal ? (pal.varias ? pal : null) : quien.includes('I') ? ultM : null; if (gk > .02 && um) for (const z of um.varias || [{ m: 'I', T: um.T }]) { // de la mano a la cosa, derecho: sale de la que está más cerca
        const a = enMano([0, 1, 2].map(i => J['man' + z.m][i] + (J['ded' + z.m][i] - J['man' + z.m][i]) * 1.4), z.m).toArray(), T0 = [z.T[0], z.T[1], .035], b = um.varias && !pal ? T0.map((x, i) => x + (ojo()[i] / TAM - x) * .09) : T0, l = [], lz = { neri: 'onda', faro: 'quiebra', bruna: 'recta' }[ficha.id], kk = um.varias ? .5 : 1; for (let i = 0; i <= 20; i++) { const x = i / 20; l.push([...Mg.camino(a, b, x, t, lz, kk), .8, gk * .62]); } brillo.cinta(l, .011 * e, PRIMOR); if (!ya) for (let i = 0; i < 3; i++) { const x = (t * 1.1 + i / 3) % 1; brillo.estrella(Mg.camino(a, b, x, t, lz, kk), .02 * e * Math.sin(Math.PI * x), PRIMOR, gk, t * 3 + i); }
        if (um.varias && !um.zoom && !pal) { brillo.disco(b, .12 * e, [1, .8, .35], .28 * gk); brillo.aro(b, .08 * e, .01 * e, PRIMOR, .85 * gk); } else brillo.estrella(b, .03 * e, PRIMOR, gk, t * 2);
      } if (pal && pal.A) { // dos caminos: una luz en cada uno, y la del que se descarta se apaga
        for (const [q, z, f] of [['I', pal.A, 'a'], ['D', pal.B, 'b']]) { const m = enMano(palma(q), q).toArray(), v = pal.k * (pal.fuera === f ? 1 - pal.bota : 1); m[1] += .03; m[2] += .04; brillo.disco(m, .1, [1, .8, .35], .34 * v); brillo.estrella(m, .04, PRIMOR, v, t * 1.6); brillo.disco([z[0], z[1], .03], .2 * e, [1, .8, .35], .3 * v); brillo.aro([z[0], z[1], .03], .15 * e, .012 * e, PRIMOR, v); }
      } else if (pal && pal.mano) { for (const q of ['I', 'D']) { const m = enMano(palma(q), q).toArray(); m[2] += .04; brillo.disco(m, .09, [1, .8, .35], .32 * pal.k); } const o = [pal.T[0], pal.T[1], .03]; brillo.disco(o, .13 * e, [1, .8, .35], .36 * pal.k); brillo.aro(o, (pal.X ? .055 : .08) * e, .012 * e, PRIMOR, pal.k); if (pal.X) for (const q of [pal.X, pal.Y]) brillo.estrella([o[0] + (q[0] - o[0]) * pal.c, o[1] + (q[1] - o[1]) * pal.c, .035], .05 * e, PRIMOR, pal.k, t * 2); }      // proyecta: dos luces salen del punto, una hacia cada eje
      else if (pal) { // las palmas enfrentadas: un aro en cada número y, entre los dos, una barra que se inclina hacia el que pesa más
        const K = pal.k, y = -.05 * pal.dif * pal.baja, a = [pal.a[0], pal.a[1], .03], b = [pal.b[0], pal.b[1], .03], co = pal.dif ? hex(TINTA.h) : PRIMOR, l = []; for (const o of [a, b]) { brillo.disco(o, .15 * e, [1, .8, .35], .16 * K); brillo.aro(o, .1 * e, .012 * e, co, K); } if (Math.abs(a[1] - b[1]) < .12) for (let i = 0; i <= 10; i++) { const x = .16 + .68 * i / 10; l.push([a[0] + (b[0] - a[0]) * x, a[1] - .115 * e + y * (1 - 2 * x), .03, 1, .85 * K * suaveB(Math.min(x, 1 - x) * 5)]); } brillo.cinta(l, .012 * e, co);
        for (const q of ['I', 'D']) { const m = enMano(palma(q), q).toArray(); m[2] += .04; brillo.disco(m, .09, [1, .8, .35], .32 * K); } if (pal.junta > 0 && pal.junta < 1) { const m = enMano(palma('D'), 'D').toArray(); brillo.aro([m[0] - .05, m[1], m[2] + .06], .06 + .14 * pal.junta, .014, PRIMOR, 1 - pal.junta); }
      }
      if (garra > .02 && ultM && ultM.varias) { /* ya se dibujó cada una */ } else if (garra > .02 && ultM && ultM.gira !== undefined) { // gira: un punto en el centro, el arco que ya dio y un aro en su mano
        const o = [ultM.O[0], ultM.O[1], .03], R = Math.max(.12, Math.hypot(ultM.T[0] - o[0], ultM.T[1] - o[1])), a1 = Math.atan2(ultM.T[1] - o[1], ultM.T[0] - o[0]), a0 = a1 - Math.min(ultM.vuelta * ultM.gira, 130) * G, l = []; brillo.disco(o, .03 * e, PRIMOR, garra, .7); for (let i = 0; i <= 18; i++) { const x = i / 18, a = a0 + (a1 - a0) * x; l.push([o[0] + R * Math.cos(a), o[1] + R * Math.sin(a), .03, x, garra * .9 * x * x]); } brillo.cinta(l, .022 * e, PRIMOR); brillo.estrella([ultM.T[0], ultM.T[1], .035], .05 * e, PRIMOR, garra, t * 2);
      } else if (garra > .02 && ultM && ultM.golpe !== undefined) { // cuenta: cada golpecito deja una onda en lo que tocó
        const g = ultM.golpe, o = [ultM.T[0], ultM.T[1], .03]; if (g >= 0) { brillo.aro(o, (.07 + .06 * (1 - (1 - g) * (1 - g))) * e, .014 * e, PRIMOR, garra * (1 - g * .9)); }
      } else if (garra > .02 && ultM && ultM.palma) { // empuja con la palma: una franja de luz del alto de su mano, que va con lo escrito
        const s = ultM.T, L = .17 * e, l = []; for (let i = 0; i <= 8; i++) { const x = i / 4 - 1; l.push([s[0] + (ultM.palma === 2 ? x * L : 0), s[1] + (ultM.palma === 1 ? x * L : 0), .03, 1, garra * (1 - x * x)]); } brillo.cinta(l, .016 * e, PRIMOR); brillo.disco([s[0], s[1], .03], .13 * e, [1, .8, .35], .3 * garra);
      } else if (garra > .02 && ultM) { // la mano que toma de lejos: un aro en la palma y otro, igual, en lo que tomó
        const s = ultM.T, pu = ultM.puño === undefined ? (ultM.limpia ? 0 : 1) : ultM.puño;
        const o = [s[0], s[1], .03], R = (ultM.limpia ? .1 : .085 - .02 * pu) * e; brillo.disco(o, R * 1.5, [1, .8, .35], .28 * garra); brillo.aro(o, R, .009 * e, PRIMOR, .75 * garra); for (let i = 0; i < 4; i++) { const x = t * 1.9 + i * Math.PI / 2; brillo.estrella([o[0] + Math.cos(x) * R * 1.3, o[1] + Math.sin(x) * R * 1.3, .032], .02 * e, PRIMOR, garra, x); }
      } brillo.listo(); void punteado;
    }

    // ---------- La sombra de Tilo sobre la pizarra ----------
    function sombraPared(geo) {
      const [x, y, w, h] = F.pizarra, m = new T.MeshBasicMaterial({ transparent: true, depthWrite: true }); m.depthFunc = 2;   // menor: donde ya cayó sombra, no cae dos veces
      m.onBeforeCompile = s => { s.uniforms.uH = uH; s.uniforms.uB = uB; s.vertexShader = `attribute vec4 hue, pes, extra; uniform vec4 uH[${NH}]; uniform vec3 uB[${P.NBOCA}]; varying vec3 vP;\n` + s.vertexShader.replace('#include <begin_vertex>', `vec3 p0 = position; int bo = int(extra.x + .5); if (bo > 0) p0 = uB[bo - 1]; vec4 f0 = vec4(0.), f1 = vec4(0.), f2 = vec4(0.); for (int k = 0; k < 4; k++) { int h = int(hue[k] + .5) * 3; f0 += pes[k] * uH[h]; f1 += pes[k] * uH[h + 1]; f2 += pes[k] * uH[h + 2]; } vec4 q0 = vec4(p0, 1.); vec3 transformed = vec3(dot(f0, q0), dot(f1, q0), dot(f2, q0));`).replace('#include <project_vertex>', 'vec4 w = modelMatrix * vec4(transformed, 1.); w.xy += vec2(.30, -.24) * max(0., w.z); vP = w.xyz; w.z = .003; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;');
        s.fragmentShader = 'varying vec3 vP;\n' + s.fragmentShader.replace('#include <map_fragment>', `if (vP.x < ${x.toFixed(3)} || vP.x > ${(x + w).toFixed(3)} || vP.y < ${y.toFixed(3)} || vP.y > ${(y + h).toFixed(3)}) discard; diffuseColor = vec4(.12, .06, .05, .13);`); };
      m.customProgramCacheKey = () => 'sombra-pared'; const n = new T.Mesh(geo, m); n.frustumCulled = false; n.renderOrder = 0; return n;
    }

    function pintar() {
      const l = actor.lugar; for (const n of [nodo, pared]) { n.position.set(l.x, 0, l.z); n.rotation.y = l.g; } uH.value.set(actor.huesos); uB.value.set(actor.boca); const C = Math.cos(l.g), S = Math.sin(l.g);
      ['I', 'D'].forEach((q, j) => { const p = actor.info['pie' + q], x = p[0], z = p[2] + .022, al = Math.max(0, p[1] - ficha.suela), k = .125 + al * .5; som.pon(0, j, l.x + x * C + z * S, l.z - x * S + z * C, C * k, -S * k, S * k * 1.32, C * k * 1.32, .5 / (1 + al * 13)); });
      const h = Math.hypot(SOL[0], SOL[2]), dx = -SOL[0] / h, dz = -SOL[2] / h, L = .4; som.pon(0, 2, l.x + dx * L * .6, l.z + dz * L * .3, dx * L, dz * L, dz * .24, -dx * .24, .24 / (1 + l.y * 1.6)); r.clear(); if (conObjetos) objetos.pinta(r, cam); r.render(esc, cam);
    }
    let habia = '', donde = null;
    function paso(t) {
      const dt = antes ? t - antes : .016; antes = t; hora += Math.min(dt, .1); if (!ve || !F) return; enfoca(); if (llano) sinGpu(); if (!actor) return;
      if (dt < .2) { lento += (dt - lento) * .04; if (lento > .036 && dpr > 1 && hora > 3) { dpr = Math.max(1, dpr - .35); lento = .016; colocar(); } }
      const x = Math.min(.1, Math.max(.001, dt)); if (objetos) { conObjetos = objetos.pon(escrito && escrito.w, Mg.PLANO[celular() ? 'cel' : 'pc'].R, escrito && escrito.V, quieto() ? 0 : hora); if (conObjetos) sucio = true; } let vivo = actor.paso(Math.min(.05, x)); if (x > .05) vivo = actor.paso(x - .05) || vivo; utiles(x);
      // Con movimiento reducido no vuela: aparece donde hace falta, con un fundido corto.
      { const l = actor.lugar, d = donde ? Math.hypot(l.x - donde[0], l.y - donde[1]) : 0; if (quieto() && d > .06 && lienzo.animate) lienzo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); donde = [l.x, l.y]; }
      const q = quieto() ? actor.boca[4] + ',' + actor.huesos.slice(36, 48).join() + actor.huesos.slice(240, 300).join() + tinta : ''; if (!vivo && !sucio && q === habia) return; habia = q; sucio = false; pintar();
    }
    // Cada compañero se trae una vez, cuando hace falta: su ficha, su malla y su cuerpo.
    const elenco = {}; let quien = ''; const id = def => (def && def.quien) || 'tilo';
    const traer = q => elenco[q] || (elenco[q] = (async () => { const f = await json(`${op.personajes}${q}.json`), fi = Mg.diestra(f), e = { ficha: fi, geo: A.geometria(T, Mg.guarda(P.abrir(Object.assign({}, f.niveles[0], { colores: f.colores }), await infla(await malla(q))), f)), actor: P.actor(fi, { quieto, semilla: 8 }) }; elenco[q].listo = e; return e; })());
    function entra(q) { const e = elenco[q] && elenco[q].listo; if (!e || !r) { lienzo.style.visibility = 'hidden'; actor = null; quien = ''; return false; } if (quien !== q) { quien = q; ficha = e.ficha; actor = e.actor; nodo.geometry = pared.geometry = e.geo; } lienzo.style.visibility = ''; return true; }
    async function cargar(def) {
      F = (await json(op.base + 'fondo.json')).viva; if (cerrado) return; $('fondo').src = op.base + 'fondo-viva.webp'; const [x0, x1, y0, y1] = F.ver, [a, b, w, h] = F.pizarra; Object.assign($('dib').style, { left: (a - x0) / (x1 - x0) * 100 + '%', top: (y1 - b - h) / (y1 - y0) * 100 + '%', width: w / (x1 - x0) * 100 + '%', height: h / (y1 - y0) * 100 + '%' }); colocar(); if (!T || !window.WebGLRenderingContext) throw new Error('sin 3D'); const e = await traer(id(def)); if (cerrado) return;
      r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.SRGBColorSpace; r.setClearColor(0, 0); r.autoClear = false; esc = new T.Scene(); cam = new T.PerspectiveCamera(); som = A.sombras(T, 1); suyo = new T.Group(); suyo.scale.setScalar(TAM); esc.add(suyo); suyo.add(som.nodo);
      const v3 = q => v(...q); uH = { value: new Float32Array(P.NB * 12) }; uB = { value: new Float32Array(P.NBOCA * 3) }; const geo = e.geo;
      nodo = new T.Mesh(geo, A.material(T, { uH, uB, uSol: { value: v3(SOL).normalize() }, uColorSol: { value: v3(LUZ.sol) }, uCielo: { value: v3(LUZ.cielo) }, uPiso: { value: v3(LUZ.piso) }, uBorde: { value: v3(LUZ.borde) }, uDaSol: { value: 1 } })); nodo.frustumCulled = false; nodo.renderOrder = 2; pared = sombraPared(geo); suyo.add(pared, nodo); hacerUtiles();
      entra(id(def)); colocar(); if (window.ObjetosPizarra) objetos = window.ObjetosPizarra.abrir(T, { sol: SOL, pizarra: F.pizarra });
    }
    /** Tilo se prepara para una lección. Sin 3D no hay actor, y la pizarra se hace sola. */
    function leccion(def) { modo(def); if (objetos) objetos.carga(def); else if (sinTarjeta) plana(def); if (brillo) { brillo.limpia(); brillo.listo(); } if (!entra(id(def))) { dir = null; return null; } dir = (magia ? Mg : window.PizarraViva).director(actor, def, { mundo, alumno, quieto, vista: () => (celular() ? 'cel' : 'pc') }); dir.ponte(def.sitios[1][1], false, true); actor.mirar(alumno()); if (quieto()) actor.paso(.02); else actor.asentar(1); sucio = true; return dir; }
    const ro = new ResizeObserver(colocar), io = window.IntersectionObserver ? new IntersectionObserver(e => { ve = e[e.length - 1].isIntersecting; }) : null; ro.observe(caja); if (io) io.observe(caja);
    // Al salir se devuelve la memoria del video: el salón sigue abierto detrás con su propio lienzo.
    /** Sin WebGL no hay compañero, pero lo que sale de la pizarra se dibuja igual, en un lienzo común encima de lo escrito. */
    function plana(def) { sinTarjeta = true; if (cerrado || llano || !F || !T || !window.ObjetosPizarra || !(def && def.objetos)) return; const c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return; c.setAttribute('aria-hidden', 'true'); Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' }); caja.insertBefore(c, lienzo); cam = cam || new T.PerspectiveCamera(); objetos = window.ObjetosPizarra.abrir(T, { sol: SOL, pizarra: F.pizarra }); objetos.carga(def); llano = { c, g, k: '' }; aplica(); }
    function sinGpu() { const w = caja.clientWidth, h = caja.clientHeight, d = Math.min(Math.max(dpr, 1.4), 2, Math.sqrt(1.7e6 / (w * h || 1))), k = escrito && ver ? JSON.stringify([escrito.w, escrito.V, ver, w, h]) : ''; if (!k || k === llano.k) return; llano.k = k; const W = Math.round(w * d), H = Math.round(h * d); llano.c.width = W; llano.c.height = H; objetos.pon(escrito.w, Mg.PLANO[celular() ? 'cel' : 'pc'].R, escrito.V, 0); objetos.pintaPlano(llano.g, cam, W, H); }
    function cerrar() { cerrado = true; ve = false; ro.disconnect(); if (io) io.disconnect(); for (const q of Object.values(elenco)) if (q.listo) q.listo.geo.dispose(); if (!r) return; if (objetos) objetos.cerrar(); esc.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) for (const x of [].concat(m.material)) x.dispose(); }); r.dispose(); const x = r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); r = null; actor = dir = null; }
    return { cargar, plana, /** Lo escrito como está ahora: qué parte se ve y con qué valores. De ahí salen los objetos. */ escrito(w, V) { escrito = { w, V }; }, traer: def => (r ? traer(id(def)) : Promise.reject(new Error('sin 3D'))), leccion, modo, cerrar, paso, camara, get magia() { return magia; }, arrastra, colocar, get dir() { return dir; }, get actor() { return actor; }, get zona() { return zona; }, get ver() { return ver; }, get F() { return F; }, despierta() { if (actor) actor.asentar(.3); sucio = true; } };
  }
  window.Escenario = { abrir };
})();
