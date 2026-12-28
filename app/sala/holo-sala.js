/*
 * El holograma dentro de la app (docs/holograma.md). app/teoria.js, app/practica.js y app/lectura.js siguen llevando el
 * contenido, el avance, la medición y el glosario; aquí se pone la mesa detrás, la figura en la luz del proyector y el
 * texto delante, sin tarjetas. Si el alumno elige la pantalla plana (html[data-pantalla="plana"]) o sin la sala no hace nada:
 * queda la app de siempre. No usa WebGL: donde el salón 3D no entra (html[data-aula="plana"]), el holograma sí.
 *
 *   Holo.enTeoria(fig, P, datos, estado) → true si la figura la pinta el holograma (la plana queda debajo, para la lupa)
 *   Holo.mirar(ctx)     lo llama la cáscara al entrar a una estación;   Holo.apagar()  al salir
 *   Holo.poner(escena)  { cuerpos, alto, ancho }: pinta una escena;     Holo.solo()    solo el haz (la figura es un SVG)
 *   EscenasDe[unidad]   la explicación propia de una unidad (contenido/escenas/): manda sobre las escenas por pieza
 */
(function (root) {
  'use strict';
  const H = root.Holo, d = root.document; if (!H || !d) return;
  const raiz = d.documentElement, encendido = () => raiz.dataset.interfaz === 'sala' && raiz.dataset.pantalla !== 'plana';
  const quieto = () => 'quieto' in raiz.dataset || root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cada curso tiene la foto de su mesa (herramientas/aula3d/fotos.sh); uno nuevo usa la de Álgebra hasta tener la suya.
  const CON_MESA = ['aritmetica', 'algebra', 'razonamiento-matematico', 'razonamiento-verbal', 'geometria', 'trigonometria', 'fisica', 'quimica'];
  const ANCHA = '(min-width:900px)', DURA = 480;
  const BASE = () => (root.Sala && root.Sala.BASE) || '/app/sala/';
  let e = null, x = null, mira = null;
  const aula = () => (raiz.dataset.aula === 'viva' && root.SalaApp && root.SalaApp.aula && root.SalaApp.aula()) || null, enAula = () => !!aula();

  // ---------- la escena de fondo ----------
  function montar() {
    if (e) return e;
    const n = d.createElement('div'); n.id = 'holo'; n.setAttribute('aria-hidden', 'true');
    n.innerHTML = '<div class="h-mesa"><img class="h-base" alt="" decoding="async"></div><canvas></canvas>';
    d.body.insertBefore(n, d.getElementById('app'));
    // El fondo es el aula, quieta (aula.js). La foto solo tapa la espera: mientras el aula baja, o si el equipo no la tiene.
    // La figura se prende cuando la cámara ya llegó frente al proyector: H.llego, que llama la cáscara.
    setTimeout(() => { if (e && e.n === n && !e.llego) H.llego(true); }, enAula() ? 1700 : quieto() ? 0 : 200);
    e = { n, llego: false, base: n.querySelector('.h-base'), lz: n.querySelector('canvas'), cam: null, de: null, a: null, t0: 0, giro: 0, enc: 0, raf: 0, toques: [], modo: '', escena: '' };
    e.ctx = e.lz.getContext('2d'); e.ro = () => medir(); root.addEventListener('resize', e.ro);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { if (e) e.fuentes = 1; pedir(); });
    return e;
  }
  // Dónde va cada cosa. Celular: la figura arriba, sobre el disco, y el texto en el tapete. Pantalla ancha: la figura a la
  // izquierda y el texto a su derecha, delante del salón a oscuras.
  function medir() {
    if (!e) return;
    const an = root.innerWidth, al = root.innerHeight, pc = root.matchMedia(ANCHA).matches && an / al > 1.15, vista = pc ? 'pc' : 'celular';
    e.cam = H.camara(vista, an, al, pc ? 0.72 : (e.altura || (e.a && e.a.hondo) || 0.405) - (e.sube || 0) / al);
    const [lx, ly] = e.cam.lente, dpr = Math.min(2, root.devicePixelRatio || 1);
    if (e.dpr !== dpr || e.w !== an || e.h !== al) { e.dpr = dpr; e.w = an; e.h = al; e.lz.width = Math.round(an * dpr); e.lz.height = Math.round(al * dpr); }
    e.base.style.cssText = `width:${e.cam.img[0]}px;height:${e.cam.img[1]}px;transform:translate(${e.cam.ox}px,${e.cam.oy}px)`;
    if (enAula()) aula().disco(e.cam.lente[1] / al);
    const S = raiz.style, r = LENTE_PX(), arriba = 64;
    S.setProperty('--h-x', `${lx}px`); S.setProperty('--h-y', `${ly}px`); S.setProperty('--h-r', `${r}px`);
    S.setProperty('--h-tope', `${arriba}px`); S.setProperty('--h-fig-h', `${ALTO_FIG()}px`);
    S.setProperty('--h-fig-w', `${ANCHO_FIG()}px`);
    S.setProperty('--h-texto-y', `${pc ? 88 : e.larga ? 92 : ly + r * 0.36 + 26}px`); S.setProperty('--h-texto-x', `${pc ? Math.round(Math.max(lx + ANCHO_FIG() / 2 + 8, an * 0.585)) : 0}px`);
    S.setProperty('--h-velo', an < 1200 ? '50px' : '80px'); raiz.dataset.holoVista = e.n.dataset.vista = vista; tallar(); S.setProperty('--h-oy', `${Math.max(0, e.cam.oy)}px`); const ab = e.cam.oy + e.cam.img[1]; S.setProperty('--h-ab', `${ab >= al ? al + 200 : ab}px`); fondo(); pedir();
  }
  // El svg mide justo lo que mide su dibujo, sin márgenes: los arrastres de la app convierten px a unidades con su caja.
  const ALTO_FIG = () => Math.max(120, e.cam.lente[1] - 74 - LENTE_PX() * 0.2);
  function tallar() {
    const g = [...d.querySelectorAll('#app :is(.te-fig,.h-figura) svg')].find(n => n.viewBox && n.viewBox.baseVal && n.viewBox.baseVal.width && !n.closest('.h-larga,.h-asoma,.dicho,.kit-3d,button')), b = g && g.viewBox.baseVal; if (!b) return;
    const k = Math.min(ANCHO_FIG() / b.width, ALTO_FIG() / b.height); raiz.style.setProperty('--fw', `${(b.width * k).toFixed(1)}px`); raiz.style.setProperty('--fh', `${(b.height * k).toFixed(1)}px`);
  }
  const ANCHO_FIG = () => (e.cam.vista === 'pc' ? Math.min(e.cam.lente[0] * 2 - 48, 620, e.cam.an * 0.5) : e.cam.an - 24);
  const LENTE_PX = () => H.LENTE.r * 1.2 * e.cam.pxm;
  function fondo() {
    const a = enAula(); e.n.classList.toggle('en-aula', a); const v = a ? '' : `${e.escena}-${e.cam.vista}`; if (e.v === v) return; e.v = v; if (v) e.base.src = `${BASE()}holo/${v}.webp`;
  }
  // La cámara llegó al proyector (o no va a llegar): recién ahí se prende la figura. Si el aula bajó tarde, releva a la foto.
  H.llego = () => { if (!e) return; medir(); if (e.llego) return; e.llego = true; e.p0 = ahora(); raiz.dataset.holoListo = '1'; pedir(); };

  // ---------- pintar ----------
  const ahora = () => root.performance.now();
  function pedir() { if (e && !e.raf) e.raf = root.requestAnimationFrame(cuadro); }
  // Con el movimiento reducido nada se traslada: lo que cambia se apaga y aparece en su sitio (docs/holograma.md).
  const duraDe = a => (quieto() ? 260 : (a && a.dura) || DURA), modoDe = a => (quieto() ? 'fundido' : a && a.dura ? 'guion' : ''), pasa = (a, u) => (modoDe(a) ? u : H.suave(u));
  function cuadro(t) {
    e.raf = 0; if (!e.cam) return; if (!e.llego) return void e.ctx.clearRect(0, 0, e.lz.width, e.lz.height);
    const k = Math.min(1, (t - e.t0) / duraDe(e.a)), en = quieto() ? 1 : Math.min(1, (t - e.p0) / 900);
    const c = e.ctx, { an, al } = e.cam, y0 = e.cam.lente[1];
    c.setTransform(e.dpr, 0, 0, e.dpr, 0, 0); c.clearRect(0, 0, an, al);
    if (e.modo) {
      const esc = e.a ? escala(e.a) : 1, alto = (e.a ? e.a.alto : e.altoFig || 0.25) * esc, luz = H.suave(en / 0.5);
      if (e.a) H.sombra(c, e.cam, e.a.ancho * esc, (e.a.caja ? e.a.caja[1] + 0.2 * e.a.ancho : e.a.ancho) * esc, luz); H.haz(c, e.cam, alto + 0.03, (e.a ? e.a.ancho : 0.15) * esc, luz);
      if (e.a) {
        const v0 = e.vu === undefined ? e.a.vuelca || 0 : e.vu, lista = H.entre(e.de, e.a.cuerpos, pasa(e.a, k), modoDe(e.a)), vu = v0 + ((e.a.vuelca || 0) - v0) * (quieto() ? 1 : H.suave(k)), o = { giro: (e.a.giro || 0) + e.giro, vuelca: vu + (e.alzado || 0), esc, alza: e.a.caja ? e.alza : H.LENTE.z + 0.022, orden: !!e.a.caja, letra: letraDe(e.a, esc) };
        const ancho = e.cam.vista === 'pc' ? e.cam.lente[0] * 2 : an, sitio = sitioDe(e.a, esc, ancho);
        // Se prende de abajo hacia arriba, desde la lente.
        const top = y0 + 60 - (y0 + 60 - 40) * H.suave((en - 0.2) / 0.8);
        c.save(); if (en < 1) { c.beginPath(); c.rect(0, top, an, al); c.clip(); }
        const r = H.pintar(c, e.cam, lista, o); c.restore(); e.toques = r.toques; e.asas = r.asas;
        if (en < 1) { const g = c.createLinearGradient(0, top - 14, 0, top + 14); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(e.cam.lente[0] - 170 * esc, top - 14, 340 * esc, 28); }
        c.save(); if (en < 1) { c.beginPath(); c.rect(0, top, an, al); c.clip(); } H.mover(r.letras, e.de === e.a.cuerpos ? null : e.sitioDe, sitio, H.suave(k)); H.escribir(c, r.letras, ancho, TIPO, e.a.caja ? 88 : 0); c.restore();
      }
    }
    if (k < 1 || en < 1) pedir(); else { e.de = e.a && e.a.cuerpos; e.vu = e.a && e.a.vuelca; } if (k >= 1 && e.fin) { const f = e.fin; e.fin = null; f(); }
  }
  // Dónde cabe cada letra de una escena ya quieta (Holo.acomodar). Se calcula una vez por escena y por tamaño de pantalla; mientras la escena cambia, cada
  // letra va de su sitio anterior al nuevo.
  const TIPO = 'Archivo, system-ui, sans-serif';
  function sitioDe(a, esc, ancho) {
    const v = `${e.cam.an}x${e.cam.al}·${e.cam.lente[1].toFixed(0)}·${e.fuentes ? 1 : 0}`; if (a._sitio && a._sitio.v === v) return a._sitio.s;
    if (e.ultimo && e.ultimo !== a) e.sitioDe = e.ultimo._sitio && e.ultimo._sitio.s; e.ultimo = a;
    a._sitio = { v, s: a.caja ? H.acomodar(e.ctx, e.cam, a.cuerpos, { giro: a.giro || 0, vuelca: a.vuelca || 0, esc, alza: e.alza, orden: true, letra: letraDe(a, esc) }, ancho, TIPO, 88) : {} }; return a._sitio.s;
  }
  // ---------- quién sale a la mesa y cuándo ----------
  // Un personaje puede dirigir los objetos de la escena que está puesta (docs/holograma.md, «Objetos con señal»):
  //   Holo.actos()        los nombres, en orden: ['la olla', 'la lupa 1'…]
  //   Holo.guarda(n?)     guarda uno, o todos, para que la mesa empiece vacía
  //   Holo.saca(n?)       hace aparecer uno por su nombre o su número; sin nada, el que sigue. Devuelve su nombre
  // Al cambiar de escena (otro paso, otra idea) todo vuelve a verse: nada queda escondido si quien dirige se calla.
  H.actos = () => ((e && e.entera && e.entera.actos) || []).map(a => a[0]);
  const cual = n => { const l = H.actos(); return typeof n === 'number' ? l[n] : l.includes(n) ? n : undefined; }, repone = () => poner(Object.assign({}, H.con(e.entera, e.guardados), { dura: undefined }), null, true);
  H.guarda = n => { const l = H.actos(); if (!l.length) return false; const x = n === undefined ? l : [cual(n)].filter(Boolean); if (!x.length) return false; e.guardados = new Set([...(e.guardados || []), ...x]); repone(); return true; };
  H.saca = n => { if (!e || !e.guardados) return null; const x = n === undefined ? H.actos().find(a => e.guardados.has(a)) : cual(n); if (!x || !e.guardados.delete(x)) return null; repone(); return x; };
  function poner(escena, fin, senal) {
    montar(); if (!senal) { e.entera = escena; e.guardados = null; } delete raiz.dataset.holoPlana; if (!e.cam) medir();
    const t = ahora(), medio = e.a && e.modo === 'escena' && !quieto() && t - e.t0 < duraDe(e.a) ? H.entre(e.de, e.a.cuerpos, pasa(e.a, (t - e.t0) / duraDe(e.a)), modoDe(e.a)) : e.a && e.modo === 'escena' ? e.a.cuerpos : null;
    if (e.fin) { const f = e.fin; e.fin = null; f(); } e.fin = fin || null; if (!medio) e.vu = undefined;
    e.de = medio && medio.map(H.clon); if (!e.modo) e.p0 = t; e.modo = 'escena'; e.t0 = t;
    e.a = Object.assign({}, escena); if (H.seguido(e, t)) { e.de = escena.cuerpos; e.vu = undefined; e.t0 = -Infinity; e.fin = null; if (fin) fin(); } pedir();
  }
  const letraDe = (a, esc) => (a.letra0 && esc < a.letra0 && e.cam.vista !== 'pc' ? esc / a.letra0 : 1);
  // La escena se agranda hasta llenar el sitio que tiene, sin pasarse.
  function escala(a) {
    if (a.caja) { const r = H.encuadrar(e.cam, a, { w: ANCHO_FIG() - 8, techo: 96 + (a.aire || 0), pie: 4 }); e.alza = r.alza; const v = Math.min(r.esc, a.tope || Infinity); return v; }
    const pc = e.cam.vista === 'pc', ancho = (pc ? ANCHO_FIG() / 2 - 6 : e.cam.an / 2 - 10) / e.cam.pxm, alto = (e.cam.lente[1] - 86) / e.cam.pxm / 0.98;
    return a.esc || Math.min(1.45, ancho / a.ancho, alto / (a.alto + 0.02));
  }
  function solo() { montar(); raiz.dataset.holoPlana = '1'; if (!e.cam) medir(); if (!e.modo) e.p0 = ahora(); e.modo = 'figura'; e.a = e.de = null; pedir(); }
  function nada() { if (!e) return; e.modo = ''; e.a = e.de = null; e.toques = []; pedir(); }

  // ---------- la teoría ----------
  // extra: { unidad, idea, momento, valores, apuesta, real, paso }: dónde está el alumno y qué eligió.
  const guionDe = q => (q && root.EscenasDe && root.EscenasDe[q.unidad]) || null;
  function escenaPropia(P, datos, estado, q) { const G = guionDe(q); if (!G || !H.taller) return null; try { const es = G(Object.assign({ pieza: P.id, datos, estado: estado || {}, bajo: !!e && !!e.cam && e.cam.vista !== 'pc' && e.cam.al < 700, mide: (caja, v) => pxDe(caja, q.momento, v) }, q), H.taller) || null; return es && es.lee && !seLee(es) ? null : es; } catch (err) { if (root.console) console.error('escena', q.unidad, q.idea, err); return null; } }
  H.tienePropia = (P, datos, estado, q) => encendido() && !!escenaPropia(P, datos, estado, q);
  H.enTeoria = (fig, P, datos, estado, q) => {
    if (!encendido() || !fig.closest('.te-idea,.te-labo')) return false;
    const E = H.Escenas[P.id], propia = escenaPropia(P, datos, estado, q); let bien = !!propia; if (!bien) try { bien = !P.montar && !!(E && E.sirve(datos)); } catch { bien = false; }
    const caja = fig.closest('.te-figcaja'), cont = fig.closest('.te-idea,.te-labo'); if (caja) { caja.classList.toggle('en-luz', bien); if (!bien) { caja.classList.remove('ya-dice'); cont.classList.remove('h-ya-dice'); } }
    fig._propia = !!propia; fig.style.touchAction = propia ? 'none' : ''; if (!bien) { solo(); fig._toque = null; return false; }
    fig.innerHTML = P.dibujar(datos, estado || {}); fig._svg = fig.firstElementChild; const es = propia || E.cuerpos(datos, estado || {}, P); fig._toque = propia ? es.toque : E.toque; fig._dice = propia ? es.dice : E.dice; fig._asa = (es.cuerpos || []).some(b => b.t === 'asa'); fig._q = q;
    if (caja) caja.classList.toggle('ya-dice', !!es.dicho || (!propia && !!es.dice)); cont.classList.toggle('h-ya-dice', !!es.dicho || (!propia && !!es.dice));
    if (propia) altoDe(q.busca ? 'busca' : q.momento, es, q); if (cont._mueve) cont._mueve();
    // Primero se mira y después se lee: mientras los cuerpos viajan, el texto del paso espera (nunca con movimiento reducido).
    if (es.dura > DURA && !quieto()) { cont.classList.add('h-mueve'); const ya = () => { clearTimeout(tope); cont.classList.remove('h-mueve'); cont._mueve = null; }, tope = setTimeout(ya, es.dura + 400); cont._mueve = ya; poner(es, ya); } else poner(es);
    agarrar(fig); return true;
  };
  // Un cuento (holo-cuento.js) pone sus propias escenas: aquí se pintan y se dejan girar.
  H.enCuento = (fig, es, chica) => { if (!encendido() || !e) return; fig._propia = true; fig._toque = null; fig.style.touchAction = 'none'; const h = es.leer ? 0.46 : chica ? 0.36 : root.innerHeight < 700 ? 0.4 : 0.46; if (e.cam && e.cam.vista !== 'pc' && e.altura !== h) { e.altura = h; medir(); } poner(es); agarrar(fig); };
  // Con escena propia, la figura gana sitio en los momentos en que se mira y se mueve.
  function altoDe(m, es, q) { if (!e.cam || e.cam.vista === 'pc') return; const a = tallaDe(m === 'busca' ? 0.36 : m === 'mira' ? 0.47 : m === 'juega' ? 0.45 : 0.405, m, es, q); if (e.altura !== a) { e.altura = a; medir(); } }
  // Las letras no se achican con la figura: en una pantalla baja, una escena con muchos rótulos los amontonaría. Si los rótulos se
  // pisan más que en un celular de 780 px, el disco baja hasta donde dejen de pisarse (56 % de la pantalla como mucho). Y al leer hacia
  // abajo, cuando la figura cede su sitio al texto, las letras se achican con ella desde el tamaño en que todavía cabían (es.letra0).
  const SOBRADO = 316, HONDO = [0.5, 0.56];
  function tallaDe(a, m, es, q) {
    es.letra0 = 0; const { an, al } = e.cam, b = LARGOS.has(m) ? 36 : 0, y = a * al - b; if (es.lee) return renglones(a, es, b);
    if (!es.caja || y >= SOBRADO) return a;
    const k = `${q.unidad}.${q.idea}.${m}.${q.paso}.${q.real ? 1 : 0}.${an}x${al}.${a}`, T = e.tallas || (e.tallas = new Map()); let t = T.get(k);
    if (!t) {
      const ve = px => { const cam = H.camara('celular', an, al, px / al), r = H.encuadrar(cam, es, { w: an - 32, techo: 96 + (es.aire || 0), pie: 4 }), esc = Math.min(r.esc, es.tope || Infinity); return { esc, n: H.pisados(e.ctx, cam, es.cuerpos, { giro: es.giro || 0, vuelca: es.vuelca || 0, esc, alza: r.alza, orden: true }, an, TIPO, 88) }; };
      const z = ve(SOBRADO), op = [a, ...HONDO.filter(h => h > a)], v = [ve(y)]; let i = 0; while (v[i].n > z.n && i < op.length - 1) { i++; v.push(ve(op[i] * al - b)); }
      if (v[i].n >= v[0].n) i = 0; t = { a: op[i], esc: v[i].n > z.n ? z.esc : v[i].esc }; T.set(k, t);
    }
    es.letra0 = t.esc; if (t.a > a) es.hondo = t.a; return t.a;
  }
  // Un texto pintado en su papel (es.lee: el alto de su letra en unidades de la escena) crece con la figura: el disco baja lo justo para
  // que la letra se lea.
  const BUENA = 14.6, BAJO = [0.5, 0.56, 0.6, 0.64], letraEn = (es, h, b) => H.encuadrar(H.camara('celular', e.cam.an, e.cam.al, h - b / e.cam.al), es, { w: e.cam.an - 32, techo: 96 + (es.aire || 0), pie: 4 }).px * es.lee;
  // Si ni con el disco abajo la letra se lee, la figura se queda como hoja plana que corre con el texto (largar).
  const seLee = es => !e || !e.cam || e.cam.vista === 'pc' || letraEn(es, BAJO[BAJO.length - 1], 0) >= 12.6;
  // Cuántos px mediría una unidad de una escena de lectura con esa caja, con el disco lo más abajo que puede: con esto elige su hoja.
  function pxDe(caja, m, vuelca = 0.1) {
    if (!e || !e.cam) return 40; const { an, al, vista } = e.cam, pc = vista === 'pc';
    return H.encuadrar(pc ? e.cam : H.camara('celular', an, al, BAJO[BAJO.length - 1] - (LARGOS.has(m) ? 36 : 0) / al), { caja, vuelca }, { w: pc ? ANCHO_FIG() - 8 : an - 32, techo: 100, pie: 4 }).px;
  }
  // Al bajar hacia los controles la figura les cede sitio, pero un texto se lee mientras se responde: su letra no baja de 12,8 px.
  function topeDe(es) {
    if (!es || !es.lee) return 84; if (es.tope84) return es.tope84; const h = e.altura || es.hondo || 0.405; let v = 84; while (v > 40 && letraEn(es, h, v) < 12.8) v -= 4; return (es.tope84 = v);
  }
  function renglones(a, es, b) {
    const px = h => letraEn(es, h, b); let m = a, p = px(a);
    for (const h of BAJO) { if (p >= BUENA) break; if (h <= a) continue; const z = px(h); if (z < p + 0.25) break; m = h; p = z; } if (m > a) es.hondo = m; return m;
  }
  H.enMira = (fig, zona, P, m, i, html, q) => { const p = m.pasos[i - 1]; return H.enTeoria(fig, P, m.datos, Object.assign({}, m.base || {}, p.estado || {}), Object.assign({ paso: i - 1, busca: !!(m.busca && m.busca[i]) }, q)); };
  // ---------- una figura que no es escena: cabe en la luz o sale del proyector como una hoja ----------
  // Una figura alta baja el disco para tener más aire (hasta la mitad de la pantalla). Si ni así su letra llegaría a leerse
  // (una hoja de lectura, una lista larga), deja de estar de pie sobre la lente: corre con el texto, a todo el ancho.
  const LETRA = 14, MINIMA = 10.5, TOPES = [0.405, 0.50];
  function caber(svg, fija) {
    const b = svg && svg.viewBox && svg.viewBox.baseVal; if (!b || !b.width || !b.height || !e.cam) return false;
    const { an, al } = e.cam, pc = e.cam.vista === 'pc', w = ANCHO_FIG();
    if (!pc && !fija) { const a = Math.min(TOPES[1], Math.max(TOPES[0], e.altura || 0, (w * b.height / b.width + 76 + LENTE_PX() * 0.2) / al)); if (a !== e.altura) { e.altura = a; medir(); } }
    tallar();
    const alto = (pc ? 0.72 : fija ? TOPES[0] : e.altura) * al - 74 - LENTE_PX() * 0.2; return Math.min(w / b.width, alto / b.height) * LETRA < MINIMA;
  }
  function largar(z, t, si) {
    if (!!e.larga === si && z.classList.contains('h-larga') === si) return; e.larga = si; z.classList.toggle('h-larga', si);
    if (si) { e.altura = 0.84; e.altoFig = 0.5; e.sube = 0; raiz.dataset.holoFase = 'leer'; if (!z._casa) z._casa = [z.parentNode, z.nextSibling]; if (e.cam.vista !== 'pc') { const en = t.querySelector(':scope>.enun'); if (en) en.after(z); else t.prepend(z); } }
    else { e.altura = 0; e.altoFig = 0; delete raiz.dataset.holoFase; if (z._casa) { z._casa[0].insertBefore(z, z._casa[1] && z._casa[1].parentNode === z._casa[0] ? z._casa[1] : z._casa[0].firstChild); z._casa = null; } }
    medir();
  }
  function revisar(cont, nuevo) {
    const f = cont.querySelector('.te-fig'), z = f && f.closest('.te-figcaja'), t = cont.querySelector(':scope>.h-texto'); if (!f || !t || !e) return;
    if (f._svg && f._svg === f.firstElementChild && z.classList.contains('en-luz')) { largar(z, t, false); if (nuevo && !f._propia) { e.altura = 0; medir(); } return; }
    if (!f.firstElementChild) return; if (e.modo !== 'figura') solo(); z.classList.remove('en-luz', 'ya-dice'); cont.classList.remove('h-ya-dice');
    if (f.querySelector('.kit-3d')) { largar(z, t, false); e.altura = 0.47; return medir(); }
    if (nuevo && !e.larga) e.altura = 0; const si = caber(f.querySelector('svg'), !!e.larga); largar(z, t, si); if (!si) caber(f.querySelector('svg'));
  }
  // La lectura de la figura puede ocupar dos líneas: el texto empieza debajo de ella.
  function lecturaDe(cont) {
    const l = cont.querySelector('.te-figcaja>.te-lectura,.lab-vista>.te-lectura'); if (!l || !root.ResizeObserver) return;
    new ResizeObserver(() => { if (l.isConnected) raiz.style.setProperty('--h-lec', `${l.offsetHeight > 4 ? l.offsetHeight + 2 : 0}px`); }).observe(l);
  }
  const vigilar = (cont, f) => { if (f) new MutationObserver(() => revisar(cont)).observe(f, { childList: true }); lecturaDe(cont); revisar(cont, true); };
  // Girar con el dedo (±32°, y vuelve sola a mirar de frente; un sólido o una molécula giran libres y se quedan), jalar un asa
  // y tocar un cuerpo.
  function agarrar(fig) {
    if (fig._agarra) return; fig._agarra = 1; let g = null;
    const volver = () => { const g0 = e.giro, a0 = e.alzado || 0, t0 = ahora(); if (quieto()) { e.giro = e.alzado = 0; return pedir(); } const paso = t => { if (g) return; const k = Math.min(1, (t - t0) / 420); e.giro = g0 * (1 - H.suave(k)); e.alzado = a0 * (1 - H.suave(k)); pedir(); if (k < 1) root.requestAnimationFrame(paso); }; root.requestAnimationFrame(paso); };
    const manda = det => fig.dispatchEvent(new CustomEvent('kit3d:arrastra', { detail: det }));
    fig.addEventListener('pointerdown', ev => { if (!e || e.modo !== 'escena') return; const asa = (e.asas || []).find(a => Math.hypot(a.x - ev.clientX, a.y - ev.clientY) < 26);
      g = { x: ev.clientX, y: ev.clientY, giro: e.giro, alz: e.alzado || 0, m: 0, asa, v: Object.assign({}, (fig._q && fig._q.valores) || {}) }; if (asa) { ev.preventDefault(); g.m = 1; try { fig.setPointerCapture(ev.pointerId); } catch { /* sin captura */ } } });
    fig.addEventListener('pointermove', ev => { if (!g) return; const dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      // Un asa de la figura plana (holo-plano.js): lo que corre el dedo se devuelve en px de la figura y ella decide qué cambia.
      if (g.asa && g.asa.toma) { const [[a, b], [c, d]] = g.asa.base, n = a * d - b * c; if (Math.abs(n) < 1e-6) return; g.c = { x: g.asa.en[0] + (dx * d - dy * c) / n, y: g.asa.en[1] + (a * dy - b * dx) / n }; return manda({ id: g.asa.toma, punto: g.c }); }
      if (g.asa) { const c = {}; for (const m of g.asa.ejes) { const l = m.dx * m.dx + m.dy * m.dy; if (l > 1e-4) c[m.control] = g.v[m.control] + (dx * m.dx + dy * m.dy) / l; } g.c = c; return manda({ id: 'asa', cambio: c }); }
      if (Math.abs(dx) > 6 && !g.m) { g.m = 1; try { fig.setPointerCapture(ev.pointerId); } catch { /* sin captura */ } } if (!g.m) { fig.style.cursor = ''; return; }
      const libre = e.a && e.a.libre; e.giro = libre ? g.giro + dx / 130 : Math.max(-0.56, Math.min(0.56, g.giro + dx / 260)); if (e.a && e.a.caja) e.alzado = Math.max(-(e.a.vuelca || 0), Math.min(libre ? 1.1 : 0.5, g.alz + dy / 260)); pedir(); });
    const soltar = ev => { if (!g) return; const { m, asa, c } = g; g = null; if (asa && !(e.a && e.a.libre) && (e.giro || e.alzado)) volver(); if (asa) return c && manda(asa.toma ? { id: asa.toma, punto: c, fin: true } : { id: 'asa', cambio: c, fin: true }); if (m) return e.a && e.a.libre ? undefined : volver(); if (ev.type !== 'pointerup') return;
      const id = H.tocado(e.toques, ev.clientX, ev.clientY); if (!id) return; if (fig._propia) fig.dispatchEvent(new CustomEvent('holo:toca', { detail: { id } })); if (!fig._toque) return;
      const z = fig.closest('.te-idea,.te-labo').querySelector('.te-zona'), v = Object.assign({}, (fig._q && fig._q.valores) || {}); z.querySelectorAll('.te-control[data-c] input').forEach(i => { v[i.closest('[data-c]').dataset.c] = +i.value; });
      const cambio = fig._toque(id, v); if (cambio) manda({ id, cambio, fin: true }); };
    fig.addEventListener('pointerup', soltar); fig.addEventListener('pointercancel', soltar);
  }

  // ---------- vestir lo que pintó la app ----------
  const envolver = (padre, hijos, clase) => { const w = d.createElement('div'); w.className = clase; hijos[0].before(w); w.append(...hijos); return w; };
  function vestir() {
    if (!x || !encendido()) return;
    const app = x.$app, idea = app.querySelector('.te-idea:not([data-holo])');
    d.body.classList.toggle('h-dentro', true); delete raiz.dataset.holoFase; e.altura = 0; e.larga = false; e.altoFig = 0;
    app.querySelectorAll(':scope>.practica:not([data-holo])').forEach(problema);
    const lec = app.querySelector(':scope>.lectura:not([data-holo])'); if (lec) lectura(lec);
    const labo = app.querySelector(':scope>.te-labo:not([data-holo])'); if (labo) banco(labo);
    const cue = app.querySelector(':scope>.hc:not([data-holo])'); if (cue) { cue.dataset.holo = '1'; base = e.sube = 0; e.altura = 0.46; medir(); titular(cue.getAttribute('aria-label'), null); return; }
    listas(app); suelta(app);
    if (idea) {
      idea.dataset.holo = '1';
      const q = s => idea.querySelector(`:scope>${s}`), t = envolver(idea, ['.te-consigna-arriba', '.te-mision', '#te-alt', '.te-lectura', '.te-zona', '.te-voz', '.te-aviso'].map(q).filter(Boolean), 'h-texto');
      idea.append(q('.te-accion') || ''); titular(q('h2').textContent, app.querySelector('.te-ideas'));
      const alMomento = () => { t.scrollTop = 0; e.giro = e.alzado = 0; revisar(idea, true); base = LARGOS.has(idea.dataset.m) ? 36 : 0; subir(0); mandos(idea); };
      new MutationObserver(alMomento).observe(idea, { attributes: true, attributeFilter: ['data-m'] }); vigilar(idea, idea.querySelector('.te-fig')); alMomento();
      new MutationObserver(() => mandos(idea)).observe(idea, { childList: true });
      t.addEventListener('scroll', () => subir(t.scrollTop), { passive: true });
    }
  }
  // ---------- el ejercicio ----------
  // En la luz va lo que se mira para resolver: la escena del problema si la hay, su figura, o el enunciado mismo. Debajo,
  // la pregunta y las respuestas; el botón que sigue, siempre en el mismo lugar.
  H.enPractica = (art, p) => { if (art) art._p = p; };
  function problema(art) {
    art.dataset.holo = '1'; const p = art._p, d0 = p && p._datos, F = H.Escenas.familia, con = d0 && F.sirve(d0) ? F : null;
    const fig = art.querySelector(':scope>.fig-gen,:scope>.kit-escena,:scope>.cm-lienzo'), enun = art.querySelector(':scope>.enun'), z = d.createElement('div'); z.className = 'h-figura'; art.prepend(z);
    if (con) { art._k = v => poner(con.cuerpos(d0, v)); art._k({ k: 0 }); z.classList.add('en-luz'); agarrar(z); }
    else { if (fig) z.append(fig); else { z.append(enun); z.classList.add('dicho'); } solo(); }
    const tx = envolver(art, [...art.children].filter(n => n !== z), 'h-texto'); tx.prepend(...[...art.parentNode.children].filter(n => n.matches('.aviso,.ex-puntos,.cm-puntos'))); const acc = d.createElement('div'); acc.className = 'te-accion'; art.append(acc);
    if (art.querySelector('.cm-acc')) acc.append(...art.querySelector('.cm-acc').children, art.querySelector('#cm-listo'));
    if (art.querySelector('#comprobar')) acc.append(art.querySelector('.kit-acciones'));
    const alts = art.querySelector('.alts'); if (alts) alts.classList.toggle('cortas', [...alts.querySelectorAll('.alt[data-letra] span:last-child')].every(s => s.textContent.trim().length <= 12));
    const t = art.querySelector('.h-texto'), sacar = () => { const b = t.querySelector('#otro'); if (b && !acc.contains(b)) { acc.replaceChildren(b); } };
    new MutationObserver(sacar).observe(t, { childList: true, subtree: true });
    if (fig && !con) { const f = () => { const g = z.querySelector('svg'); if (g) largar(z, t, caber(g)); }; f(); new MutationObserver(f).observe(z, { childList: true, subtree: true }); }
    // Un enunciado largo pide más aire; si ni así cabe de pie sobre la lente, corre con lo demás.
    let largo = false; const alEnunciar = () => { if (con || fig || !z.isConnected) return; const n = z.querySelector('.enun'), cabe = () => n.offsetHeight <= z.clientHeight - 26;
      if (!z.classList.contains('h-larga') && !cabe()) { largo = true; base = e.sube = 0; if (e.cam.vista === 'celular') { e.altura = TOPES[1]; medir(); } if (!cabe()) { z.classList.add('menor'); if (!cabe()) { z.classList.remove('dicho', 'menor'); largar(z, t, true); } } } };
    alEnunciar(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(alEnunciar);
    base = con || fig || largo ? 0 : 40; t.addEventListener('scroll', () => subir(t.scrollTop), { passive: true }); subir(0);
    const sub = [...x.$app.querySelectorAll(':scope>p.sub')].pop(), ruta = d.querySelector('.sala-cab .ruta'); if (sub && ruta) ruta.textContent = sub.textContent;
  }
  // Al responder, el corte viaja al k elegido y después al correcto; al final k queda en la mano del alumno.
  H.trasPractica = (art, p, a) => {
    if (!art || !art._k || !encendido()) return; const d0 = p._datos, L = H.Escenas.familia.limites(d0), fin = d0.k, dentro = a && Number.isFinite(a.valor) ? a.valor : fin; let vivo = true;
    const sol = art.querySelector('#sol'), m = d.createElement('div'); m.className = 'te-control con-color h-libre'; m.style.setProperty('--cv', 'var(--c-o)');
    m.innerHTML = `<label class="te-etq" for="h-k">Ahora mueve tú k</label><button type="button" class="te-mm" data-paso="-1" aria-label="Menos k">−</button><input id="h-k" type="range" min="${L.min}" max="${L.max}" step="1" value="${fin}"><button type="button" class="te-mm" data-paso="1" aria-label="Más k">+</button><output for="h-k"></output>`;
    const i = m.querySelector('input'), o = m.querySelector('output'), pon = k => { art._k({ k, abierta: true }); e.de = null; i.value = k; o.textContent = `k = ${Math.round(k)}`.replace('-', '−'); };
    sol.prepend(m); i.oninput = () => { vivo = false; pon(+i.value); }; m.querySelectorAll('.te-mm').forEach(b => { b.onclick = () => { vivo = false; pon(Math.max(L.min, Math.min(L.max, Math.round(+i.value) + +b.dataset.paso))); }; });
    const viaje = (de, a1, ms, ya) => { const t0 = ahora(); const paso = t => { if (!vivo || !art.isConnected) return; const u = Math.min(1, (t - t0) / ms); pon(de + (a1 - de) * H.suave(u)); if (u < 1) root.requestAnimationFrame(paso); else if (ya) setTimeout(ya, 1100); }; root.requestAnimationFrame(paso); };
    const real = k => Math.max(L.min, Math.min(L.max, k));
    if (quieto()) return pon(fin);
    if (real(dentro) === fin) viaje(0, fin, 1800); else viaje(0, real(dentro), 1000, () => { if (dentro !== real(dentro)) art._k({ k: dentro, abierta: true }); setTimeout(() => viaje(real(dentro), fin, 1600), dentro !== real(dentro) ? 1200 : 0); });
  };

  // ---------- lo que se recorre: ideas, ejemplos, glosario y ejercicios ----------
  // Una lista de cosas sin tarjetas: el texto corre abajo y en la luz se pone lo de la que se tiene delante.
  //   bloques: elementos;  luz(b) → { escena } | { svg } | { html }
  function recorrer(app, clase, bloques, luz) {
    const z = d.createElement('div'); z.className = 'h-figura'; const t = envolver(app, [...app.children].filter(n => !n.matches('.volver,.te-atajos,.ya-s')), `h-texto h-lista ${clase}`); app.prepend(z);
    let ultimo = null; const mostrar = b => {
      if (!b || b === ultimo) return; ultimo = b; t.querySelectorAll('.h-aqui').forEach(n => n.classList.remove('h-aqui')); b.classList.add('h-aqui');
      const l = luz(b) || {}; z.classList.toggle('dicho', !!l.html); z.classList.toggle('en-luz', !!l.escena); z.innerHTML = l.escena ? '' : l.svg || l.html || '';
      z.classList.toggle('h-asoma', !!l.svg && caber(z.querySelector('svg'), true)); b.classList.toggle('h-con-fig', z.classList.contains('h-asoma')); tallar(); if (l.escena) { poner(l.escena); agarrar(z); } else solo(); z.classList.remove('h-llega'); void z.offsetWidth; z.classList.add('h-llega'); };
    const mirarCual = () => { const c = t.getBoundingClientRect(), linea = c.top + Math.min(130, c.height * 0.45), bs = bloques().filter(b => b.isConnected && b.offsetParent !== null); let m = bs[0]; for (const b of bs) if (b.getBoundingClientRect().top <= linea) m = b; if (t.scrollTop + t.clientHeight >= t.scrollHeight - 4) m = bs[bs.length - 1] || m; mostrar(m); };
    let pend = 0; const luego = () => { if (!pend) pend = root.requestAnimationFrame(() => { pend = 0; if (t.isConnected) mirarCual(); }); };
    t.addEventListener('scroll', luego, { passive: true }); t.addEventListener('focusin', ev => { const b = bloques().find(n => n.contains(ev.target)); if (b) mostrar(b); });
    base = 0; e.sube = 0; medir(); if (t.scrollTop) t.scrollTop = 0; mirarCual(); return { t, z, mostrar, luego };
  }
  const defDe = () => { const u = x.unidadDeRuta && x.unidadDeRuta(); return { u, def: u && root.Teoria && root.Teoria.unidades && root.Teoria.unidades[u.id] }; };
  // Un dibujo de la unidad: con la escena que la unidad hizo (`q` dice de qué idea es) o la de su pieza; si no hay, su figura en la luz.
  function enLuz(dib, pieza, q) {
    const P = dib && root.Kit && root.Kit.piezas[dib.pieza || pieza]; if (!P || P.montar) return null; const E = H.Escenas[P.id], propia = q && escenaPropia(P, dib.datos, dib.estado, q); if (propia) return { escena: propia };
    try { if (E && E.sirve(dib.datos)) return { escena: E.cuerpos(dib.datos, dib.estado || {}, P) }; return { svg: P.dibujar(dib.datos, dib.estado || {}) }; } catch { return null; }
  }
  const svgDe = (b, s) => { const g = b.querySelector(s); return g ? { svg: g.outerHTML } : null; };
  const dicho = (b, s) => { const p = b.querySelector(s); return p ? { html: `<div class="enun">${p.innerHTML}</div>` } : null; };
  function listas(app) {
    if (app.querySelector(':scope>.h-lista')) return;
    if (app.querySelector(':scope>.te-fichas')) {
      const { u, def } = defDe(), fs = [...app.querySelectorAll('.te-fic')];
      const r = recorrer(app, 'h-ideario', () => fs, b => { const i = def && def.ideas[fs.indexOf(b)], c = i && i.lee && i.lee.tarjetas.find(q => q.dibujo); return (c && enLuz(c.dibujo, c.pieza || i.pieza, { unidad: u.id, idea: i.id, momento: 'lee', valores: {} })) || svgDe(b, '.te-fig svg'); });
      const s = app.querySelector('.te-fic.sigue'); if (s && s !== fs[0]) r.t.scrollTop = s.offsetTop - 8;
    } else if (app.querySelector(':scope>.te-ejs')) {
      const { def } = defDe(), por = {}; if (def) for (const i of def.ideas) for (const q of i.ejemplos || []) por[q.titulo] = q;
      recorrer(app, 'h-ejemplos', () => [...app.querySelectorAll('.te-ej,.te-ej-bloq')], b => { const h = b.querySelector('h4'), q = h && por[h.textContent]; return (q && q.figura && enLuz(q.figura)) || svgDe(b, '.te-fig svg') || dicho(b, '.te-ej-enun,.te-ej-bloq-t'); });
    } else if (app.querySelector(':scope>.glo-vista')) {
      // La palabra que tienes delante, en grande y en simple; debajo, su definición, sus ejemplos y «Ya me la sé».
      const palabra = c => ({ html: `<div class="h-palabra"><p>${(c.querySelector('h3') || {}).innerHTML || ''}</p><span>${((c.querySelector('.glo-simple') || c.querySelector('.glo-def') || {}).innerHTML || '').replace(/<b>.*?<\/b>/, '')}</span></div>` });
      const cerca = f => { const c = [...f.children], x0 = f.getBoundingClientRect().left; return c.reduce((m, n) => (Math.abs(n.getBoundingClientRect().left - x0) < Math.abs(m.getBoundingClientRect().left - x0) ? n : m), c[0]); };
      const filas = () => [...app.querySelectorAll('.glo-fila')].filter(f => f.children.length);
      const r = recorrer(app, 'h-glosario', () => filas().map(cerca), palabra);
      app.querySelector('.glo-vista').addEventListener('scroll', ev => { if (ev.target.classList && ev.target.classList.contains('glo-fila')) { const c = cerca(ev.target); if (c) r.mostrar(c); } }, { capture: true, passive: true });
    } else if (app.querySelector(':scope>.lista.ejercicios')) {
      const u = x.unidadDeRuta && x.unidadDeRuta(), c = u && x.cursoDeUnidad(u.id); let g = ''; const pon = () => { g = c ? x.dibujo(c, u) : ''; }; pon();
      const r = recorrer(app, 'h-mazos', () => [...app.querySelectorAll('.ej')].slice(0, 1), () => ({ svg: g }));
      if (c && x.dibujos) x.dibujos(c).then(() => { pon(); if (r.z.isConnected) { r.z.innerHTML = g; tallar(); } }, () => {});
    }
  }
  // Lo que no tiene sitio propio (prueba del tema, resultados, avisos): su figura o su titular, en la luz; lo demás, debajo.
  function suelta(app) {
    if (app.querySelector(':scope>:is(.h-texto,.te-idea,.te-labo,.practica,.lectura)')) return; const hijos = [...app.children].filter(n => !n.matches('.volver,h1,p.sub,.te-atajos')); if (!hijos.length || hijos[0].matches('.vacio,.te-cargando')) return nada();
    const z = d.createElement('div'); z.className = 'h-figura'; const t = envolver(app, hijos, 'h-texto h-suelta'); app.prepend(z);
    const f = t.querySelector('.te-fig,.fig-gen,.uh-cuerpo>.lamina'), h = t.querySelector('.te-preg,.te-entrada>h2,.cm-nota,.resultado .stats,.prueba-intro h2,h2');
    if (f) { z.append(f.querySelector('svg') || f); if (!f.children.length || f.matches('.lamina')) f.remove(); } else if (h) { const c = h.cloneNode(true); c.removeAttribute('id'); z.classList.add('dicho'); const q = d.createElement('div'); q.className = 'enun'; q.append(...(h.matches('h2,h3') ? c.childNodes : [c])); z.append(q); h.classList.add('h-ya'); z.setAttribute('aria-hidden', 'true'); }
    solo(); if (f) largar(z, t, caber(z.querySelector('svg')));
    const b = t.querySelector('.ex-nav,.acciones-prueba'); if (b && b.children.length < 3) { const acc = d.createElement('div'); acc.className = 'te-accion'; acc.append(...b.children); b.remove(); app.append(acc); acc.querySelectorAll('.morado').forEach(n => n.classList.add('te-sig')); acc.querySelectorAll('.borde').forEach(n => n.classList.add('te-atras')); }
  }
  // El laboratorio: la mesa 2D o la escena 3D quedan en la luz; el marco es el proyector, no un recuadro.
  function banco(l) {
    l.dataset.holo = '1'; const q = s => l.querySelector(s), t = d.createElement('div'); t.className = 'h-texto'; l.append(t);
    t.append(...['.lab-cab', '.lab-guia', '.lab-panel', '.te-registro', '.te-voz'].map(q).filter(Boolean)); base = 0; e.sube = 0; medir(); if (!e.modo) solo();
    const alCambiar = () => mandos(l); new MutationObserver(alCambiar).observe(q('.te-zona'), { childList: true }); alCambiar(); vigilar(l, q('.te-fig'));
  }

  // ---------- la lectura ----------
  // El texto sale del libro abierto, de frente y quieto. Al leer, el libro queda abajo y las letras suben de él; con las
  // preguntas, el libro sube y el texto vuelve a un toque.
  function lectura(r) {
    r.dataset.holo = '1'; const poner1 = () => {
      const f = r.classList.contains('hoja-abierta') || r.classList.contains('fase-leer') || r.classList.contains('fase-marcar') ? 'leer' : r.classList.contains('sin-texto') ? 'suelto' : 'preg';
      raiz.dataset.holoFase = f; e.altura = f === 'leer' ? 0.80 : f === 'preg' ? 0.265 : 0.30; e.altoFig = f === 'leer' ? 0.5 : 0.2; e.sube = 0; base = 0; medir(); solo(); };
    new MutationObserver(poner1).observe(r, { attributes: true, attributeFilter: ['class'] }); poner1();
    // La oración que prueba la respuesta queda a la vista.
    const c = r.querySelector('.lec-cuerpo'); if (c) new MutationObserver(() => { const m = c.querySelector('.pinta-ev,.pinta-di'), t = c.closest('.lec-texto'); if (m) t.scrollTop += m.getBoundingClientRect().top - t.getBoundingClientRect().top - t.clientHeight * 0.35; }).observe(c, { childList: true });
    const ruta = d.querySelector('.sala-cab .ruta'), sub = [...r.querySelectorAll('.lec-cab .sub')].pop(); if (ruta && sub) ruta.textContent = sub.textContent;
  }

  // Al leer hacia abajo, la mirada baja a la mesa: la figura sube un poco y el texto gana sitio.
  // En los momentos de leer y responder ya empieza arriba.
  const LARGOS = new Set(['predice', 'regla', 'mundo', 'resuelve', 'ahora-tu']); let base = 0;
  function subir(y) { if (!e || !e.cam) return; const v = e.cam.vista === 'celular' && !e.larga ? Math.min(topeDe(e.a), Math.max(base, y)) : 0; if (v !== (e.sube || 0)) { e.sube = v; medir(); } }
  // Un control de pocos pasos va en una sola fila (− valor +); si la figura se toca, se dice qué se toca, y si no tiene círculo
  // que jalar, no se le pide.
  function mandos(raizIdea) {
    raizIdea.querySelectorAll('.te-control[data-c]').forEach(c => { const i = c.querySelector('input[type=range]'); if (i) c.classList.toggle('corto', (i.max - i.min) / (+i.step || 1) <= 6); });
    const t = raizIdea.querySelector(':scope>.h-texto'), glo = raizIdea.querySelector('.te-pista-glo'); if (t && glo && glo.parentNode !== t) t.append(glo);
    const p = raizIdea.querySelector('.te-zona .te-pista'), f = raizIdea.querySelector('.te-fig'); if (p && f && f._toque && f._dice) p.textContent = f._dice;
    else if (p && f && f._propia && !f._asa) p.textContent = 'Cambia los valores aquí abajo y mira qué hace la figura.';
  }
  // La cabecera dice la idea; las demás ideas del tema se abren desde ahí.
  function titular(texto, ideas) {
    const cab = d.querySelector('.sala-cab'); if (!cab) return; cab.querySelector('h1').textContent = texto;
    const v = cab.querySelector('.h-ideas'); if (v) v.remove(); if (!ideas) return;
    const cs = [...ideas.children], k = cs.findIndex(c => c.classList.contains('on')), b = d.createElement('button'); b.type = 'button'; b.className = 'h-ideas'; b.innerHTML = `<span class="h-largo">Idea </span>${k + 1} de ${cs.length}`;
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', `Idea ${k + 1} de ${cs.length}. Ver las ideas del tema`);
    const abrir = si => { d.body.classList.toggle('h-ideas-abiertas', si); b.setAttribute('aria-expanded', String(si)); if (si) (ideas.querySelector('.on') || ideas.firstElementChild).focus({ preventScroll: true }); };
    b.onclick = () => abrir(!d.body.classList.contains('h-ideas-abiertas')); ideas.addEventListener('keydown', ev => { if (ev.key === 'Escape') { abrir(false); b.focus(); } }); ideas.addEventListener('click', () => abrir(false));
    cab.querySelector('.tit').append(b); abrir(false);
  }

  H.mirar = (ctx, curso) => {
    x = ctx; if (!encendido()) return H.apagar(); montar(); e.escena = CON_MESA.includes(curso) ? curso : 'algebra'; nada(); base = e.sube = 0; medir(); raiz.dataset.holo = '1';
    if (!mira) { mira = new MutationObserver(vestir); mira.observe(x.$app, { childList: true }); }
  };
  // La mesa de un tema (la pinta app/sala/cascara.js): su dibujo en la luz, sus ideas debajo y la acción en su sitio de siempre.
  H.tema = (ctx, curso) => {
    H.mirar(ctx, curso); if (!e) return; const t = x.$app.querySelector('.h-texto'); d.body.classList.add('h-dentro'); solo(); tallar();
    t.addEventListener('scroll', () => subir(t.scrollTop), { passive: true });
  };
  H.apagar = () => { if (mira) mira.disconnect(); mira = null; x = null; d.body.classList.remove('h-dentro', 'h-ideas-abiertas'); for (const k of ['holo', 'holoFase', 'holoPlana', 'holoVista', 'holoListo']) delete raiz.dataset[k]; if (e) { root.cancelAnimationFrame(e.raf); root.removeEventListener('resize', e.ro); e.n.remove(); e = null; } };
  Object.assign(H, { poner, solo, nada, encendido });
})(typeof window !== 'undefined' ? window : globalThis);
