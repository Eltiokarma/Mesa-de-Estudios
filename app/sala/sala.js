/* Sala: las piezas comunes de la interfaz espacial (docs/sala.md). Sin framework y sin WebGL: el texto es HTML y la
 * profundidad es CSS. Quien necesite un lienzo 3D (los laboratorios) lo monta dentro de una pieza con nucleo/kit/vivo3d.js.
 *
 *   Sala.escenario(raiz, { curso, nivel })  → { cab, piso, consola, curso(id), nivel(n), entrar(dir) }
 *   Sala.arco(el, items, op)                → { ir(k), k, soltar() }   paneles en arco: dedo, rueda, flechas y botones
 *   Sala.objeto(el, { src, cuadros, alt })  → { girar(cuadro), soltar() }   objeto ya renderizado en 3D que se gira
 *   Sala.consola(el, items, activo)         → barra de abajo
 */
(function (root) {
'use strict';
const Sala = root.Sala = root.Sala || {};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Lo decide app.js (Perfil → Movimiento, o lo que pide el equipo) y queda en html[data-quieto]; el CSS lee lo mismo.
const quieto = () => !!(root.document && document.documentElement.dataset.quieto);
Sala.quieto = quieto;
Sala.BASE = Sala.BASE || '/app/sala/';

// Resorte críticamente amortiguado, con su solución exacta: no depende de los cuadros por segundo (masa 1, rigidez 300).
// Devuelve posición y velocidad en t segundos, partiendo de x0 con velocidad v0 hacia el destino d.
const W = Math.sqrt(300);
const resorte = (x0, v0, d, t) => { const y = x0 - d, c = v0 + W * y, e = Math.exp(-W * t); return { x: d + (y + c * t) * e, v: (v0 - W * c * t) * e }; };
Sala.resorte = resorte;

// Dónde va cada panel según su distancia al centro (d = 0 es el de frente). Los de los lados se abren hacia quien mira.
Sala.pose = (d, ancho) => {
  const a = Math.abs(d), s = Math.sign(d), c = Math.min(a, 1), r = Math.max(a - 1, 0);
  return { x: s * ancho * (0.88 * c + 0.6 * r), z: -ancho * (0.5 * c + 0.22 * r), giro: -s * (34 * c + 8 * Math.min(r, 2)),
    lejos: 0.42 * c + 0.16 * Math.min(r, 2), opacidad: a <= 2.2 ? 1 : Math.max(0, 1 - (a - 2.2) / 0.8), visible: a < 3 };
};
// Al soltar: el panel más cercano a donde llegaría el gesto, sin pasarse de los extremos.
Sala.destino = (pos, vel, n, vuelta) => { const d = Math.round(pos + Math.max(-2.5, Math.min(2.5, vel * 0.2))); return vuelta ? d : Math.max(0, Math.min(n - 1, d)); };
// Con vuelta (un arco que da la vuelta completa), cada panel se ve por el lado que queda más cerca.
const modulo = (a, n) => ((a % n) + n) % n;
Sala.lado = (j, pos, n, vuelta) => (vuelta ? modulo(j - pos + n / 2, n) - n / 2 : j - pos);

const IC = {
  volver: '<path d="M15 5l-7 7 7 7"/>', antes: '<path d="M15 5l-7 7 7 7"/>', sigue: '<path d="M9 5l7 7-7 7"/>',
  sala: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/>', buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.7-4.7"/>',
  avance: '<path d="M5 20v-8M12 20V5M19 20v-5"/>', perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ideas: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2.1h5.2c0-.9.3-1.6.9-2.1A6 6 0 0 0 12 3z"/>',
  ejemplos: '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>', laboratorio: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
  ejercicios: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>', glosario: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  examen: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 14l2 2 4-5"/>', pregunta: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M9 10.5h6"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  candado: '<path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/>', hecho: '<path d="M5 13l4 4L19 7"/>', girar: '<path d="M4 12a8 4 0 1 0 16 0 8 4 0 1 0-16 0"/><path d="M9 19l-3-3.2 3.4-2"/>',
};
Sala.icono = k => `<svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;

// ---------- Escenario ----------
Sala.fondo = curso => `${Sala.BASE}cuartos/${curso || 'sala'}${root.innerHeight > root.innerWidth ? '-v' : ''}.webp`;
Sala.escenario = (raiz, op = {}) => {
  // El cielo (el cuarto) y la sala (cabecera, piso y consola) son hermanos: así una pantalla de siempre puede ir entre los dos.
  if (!raiz.querySelector(':scope > .sala')) {
    raiz.classList.add('sala-raiz');
    raiz.innerHTML = `<div class="sala-cielo" aria-hidden="true"><div class="sala-camara"></div></div>
      <div class="sala"><header class="sala-cab"></header><div class="sala-piso"></div><nav class="consola" aria-label="Navegación"></nav>
      <p class="sala-lector" role="status"></p></div>`;
  }
  const el = raiz, $ = s => el.querySelector(s), cam = $('.sala-camara');
  const api = {
    el, cab: $('.sala-cab'), piso: $('.sala-piso'), consola: $('.consola'),
    decir: t => { $('.sala-lector').textContent = t; },
    // Cambia el cuarto: el nuevo aparece encima cuando su imagen ya bajó; el viejo se retira después.
    curso(id) {
      const clave = id || 'sala', url = Sala.fondo(id);
      for (const x of [el, document.documentElement]) if (id) x.dataset.salaCurso = id; else delete x.dataset.salaCurso;
      if (el.dataset.fondo === url) return;
      el.dataset.fondo = url;
      const im = new Image();
      im.onload = () => {
        if (el.dataset.fondo !== url) return;
        const f = document.createElement('div'); f.className = 'sala-fondo'; f.dataset.cuarto = clave; f.style.setProperty('--fondo', `url("${url}")`);
        cam.appendChild(f); f.getBoundingClientRect(); f.classList.add('on');
        setTimeout(() => { [...cam.children].forEach(x => { if (x !== f && f.isConnected && cam.lastElementChild === f) x.remove(); }); }, quieto() ? 0 : 520);
      };
      im.src = url;
    },
    nivel(n) { el.dataset.nivel = n; },
    // Llegar: la cámara cruza la puerta y se acerca a la mesa. Se puede tocar desde el primer cuadro: cualquier toque, tecla
    // o rueda la termina. `corta` es solo el último paso, para quien ya entró hoy. Con movimiento reducido no hay recorrido.
    llegar(corta) {
      if (quieto() || !cam.animate) return;
      const vivas = [], op = (d, delay = 0, easing = 'cubic-bezier(0,0,.2,1)') => ({ duration: d, delay, easing, fill: 'backwards' }), mueve = (x, k, o) => { const a = x.animate(k, o); vivas.push(a); return a; };
      const breve = () => { mueve(cam, { scale: ['.95', '1'] }, op(480)); mueve(api.piso, { opacity: [0, 1], scale: ['.92', '1'] }, op(320)); };
      if (corta) return breve();
      const v = innerHeight > innerWidth ? '-v' : '', url = `${Sala.BASE}objetos/puerta${v}.webp`, p = document.createElement('div'); let ya = false;
      p.className = 'sala-puerta espera'; p.setAttribute('aria-hidden', 'true'); el.appendChild(p);
      const fin = () => { ya = true; vivas.forEach(a => a.finish()); p.remove(); QUE.forEach(t => removeEventListener(t, fin, true)); }, QUE = ['pointerdown', 'keydown', 'wheel'];
      QUE.forEach(t => addEventListener(t, fin, { capture: true, passive: true }));
      const im = new Image(); im.src = url;
      const lista = im.decode ? im.decode().then(() => true, () => false) : Promise.resolve(false);
      Promise.race([lista, new Promise(r => setTimeout(r, 500, false))]).then(si => {   // si la puerta no baja a tiempo, no se espera
        if (ya) return; if (!si) { fin(); return breve(); }
        p.style.backgroundImage = `url("${url}")`; p.classList.remove('espera');
        mueve(cam, { scale: ['.84', '1'] }, op(1300, 0, 'cubic-bezier(.4,0,.2,1)'));
        mueve(api.piso, { opacity: [0, 1], scale: ['.72', '1'] }, op(640, 660));
        for (const x of [api.cab, api.consola]) mueve(x, { opacity: [0, 1] }, op(320, 900, 'linear'));
        mueve(p, [{ scale: '1', opacity: 1 }, { opacity: 1, offset: 0.6 }, { scale: '4', opacity: 0 }], Object.assign(op(1150, 0, 'cubic-bezier(.5,0,.6,1)'), { fill: 'both' })).onfinish = () => p.remove();
      });
    },
    // El fondo acompaña un poco al arco: da la profundidad entre los paneles y el cuarto.
    paralaje(px) { if (!quieto()) cam.style.transform = `translate3d(${px.toFixed(1)}px,0,0)`; },
    // Lo que sale se queda un instante como fantasma y crece (entrar) o se achica (volver); lo nuevo ya se puede tocar.
    pasar(dir, pintar) {
      const viejo = api.piso.firstElementChild, anim = !quieto() && viejo && viejo.animate;
      let fan = null;
      if (anim && dir) {
        fan = document.createElement('div'); fan.className = 'sala-fantasma'; fan.setAttribute('aria-hidden', 'true'); fan.inert = true;
        fan.append(...api.piso.childNodes);
      }
      api.piso.innerHTML = ''; pintar();
      if (fan) {
        api.piso.appendChild(fan);
        const a = fan.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `scale(${dir > 0 ? 1.18 : 0.86})` }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
        a.onfinish = a.oncancel = () => fan.remove();
      }
      const nuevo = api.piso.firstElementChild;
      if (anim && dir && nuevo && nuevo !== fan) nuevo.animate([{ opacity: 0, transform: `scale(${dir > 0 ? 0.9 : 1.08})` }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 60, easing: 'cubic-bezier(0,0,.2,1)', fill: 'backwards' });
    },
  };
  if (op.nivel) api.nivel(op.nivel);
  api.curso(op.curso || '');
  return api;
};

// ---------- Arco de paneles ----------
// items: [{ id, href, titulo, detalle, figura (HTML), abre (texto del botón), html (extra ya escapado), clase }]. op: { k, nombre, alCambiar(k), alMover(pos), alAbrir(item, evento) }.
Sala.arco = (el, items, op = {}) => {
  const n = items.length;
  el.classList.add('arco'); el.tabIndex = -1;
  el.setAttribute('role', 'group'); el.setAttribute('aria-roledescription', 'carrusel'); el.setAttribute('aria-label', op.nombre || 'Paneles');
  el.innerHTML = `<ol class="arco-riel">${items.map((x, k) => `<li class="arco-item" data-k="${k}"${x.curso ? ` data-sala-curso="${esc(x.curso)}"` : ''}><a class="arco-panel s-panel ${x.clase || ''}" href="${esc(x.href)}" draggable="false">
    <span class="fig">${x.figura || ''}</span><span class="pie"><span class="t">${esc(x.titulo)}</span>${x.detalle ? `<span class="d">${esc(x.detalle)}</span>` : ''}${x.html || ''}
    ${x.abre ? `<span class="s-btn pri abre" aria-hidden="true">${esc(x.abre)}</span>` : ''}</span><i class="velo"></i></a></li>`).join('')}</ol>`;
  const lis = [...el.querySelectorAll('.arco-item')], as = lis.map(l => l.firstElementChild), velos = as.map(a => a.lastElementChild), objs = as.map(a => a.querySelector('.obj'));
  // Cada panel lleva su propia perspectiva y se ordena con z-index: sin un espacio 3D común, el navegador no parte ni ordena
  // las capas en cada cuadro. El objeto, que está por delante del panel, se corre lo que correría a 56 px de él.
  const vuelta = !!op.vuelta && n > 5;
  let k = Math.max(0, Math.min(n - 1, op.k || 0)), pos = k, vel = 0, raf = 0, vivo = true;
  const ancho = () => lis[0] ? lis[0].offsetWidth : 264;
  let w = ancho(), lejos = root.innerWidth < 720 ? 900 : 1100;
  const pintar = () => {
    lis.forEach((li, j) => {
      const lado = Sala.lado(j, pos, n, vuelta), p = Sala.pose(lado, w);
      if (li.hidden !== !p.visible) li.hidden = !p.visible;
      if (!p.visible) return;
      li.style.transform = `perspective(${lejos}px) translate3d(${p.x.toFixed(1)}px,0,${p.z.toFixed(1)}px) rotateY(${p.giro.toFixed(2)}deg)`;
      li.style.opacity = p.opacidad < 1 ? p.opacidad.toFixed(3) : ''; const zi = String(100 - Math.round(Math.abs(lado))); if (li.style.zIndex !== zi) li.style.zIndex = zi;
      velos[j].style.opacity = p.lejos.toFixed(3);
      if (objs[j]) objs[j].style.transform = `translate3d(${(56 * Math.tan(p.giro * Math.PI / 180)).toFixed(1)}px,0,0)`;
    });
    if (op.alMover) op.alMover(pos);
  };
  const marcar = () => lis.forEach((li, j) => { const c = j === k; li.classList.toggle('centro', c); as[j].tabIndex = c ? 0 : -1; if (c) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); });
  const parar = () => { cancelAnimationFrame(raf); raf = 0; };
  const irA = (j, v0 = vel, foco = false) => {
    const d = vuelta ? Math.round(pos + Sala.lado(modulo(j, n), pos, n, true)) : Math.max(0, Math.min(n - 1, j)), nk = vuelta ? modulo(j, n) : d, cambia = nk !== k; k = nk; marcar(); parar();
    if (foco) as[k].focus({ preventScroll: true });
    if (cambia && op.alCambiar) op.alCambiar(k);
    if (quieto()) { pos = d; vel = 0; return pintar(); }
    const x0 = pos, t0 = performance.now();
    const paso = t => { if (!vivo || !el.isConnected) return; const r = resorte(x0, v0, d, Math.max(0, t - t0) / 1000); pos = r.x; vel = r.v;
      if (Math.abs(pos - d) * w < 0.5 && Math.abs(vel) * w < 10) { pos = d; vel = 0; raf = 0; return pintar(); }
      pintar(); raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
  };
  // Dedo o ratón: uno a uno con el gesto; más allá del último panel, resiste.
  let g = null, tragar = false;
  const alBajar = e => { if (e.button || (e.pointerType === 'mouse' && e.ctrlKey)) return; tragar = false; parar(); vel = 0; g = { id: e.pointerId, x: e.clientX, p0: pos, mueve: false, h: [[e.timeStamp, e.clientX]] }; };
  const alMover = e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x;
    if (!g.mueve) { if (Math.abs(dx) < 6) return; g.mueve = true; try { el.setPointerCapture(g.id); } catch { /* ya se soltó */ } }
    g.h.push([e.timeStamp, e.clientX]); g.h = g.h.filter(q => e.timeStamp - q[0] <= 100 || q === g.h[g.h.length - 1]);
    let q = g.p0 - dx / (w * 0.88); const fuera = vuelta ? 0 : q < 0 ? q : q > n - 1 ? q - (n - 1) : 0;
    if (fuera) q = (fuera < 0 ? 0 : n - 1) + fuera * 0.55 / (0.55 * Math.abs(fuera) + 1);
    pos = q; pintar(); };
  const alSoltar = e => { if (!g || e.pointerId !== g.id) return; const { mueve, h } = g; g = null;
    if (!mueve) return irA(k);
    tragar = true; const a = h[0], b = h[h.length - 1], v = b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) * 1000 / (w * 0.88) : 0;
    vel = e.type === 'pointercancel' ? 0 : v; irA(Sala.destino(pos, vel, n, vuelta)); };
  el.addEventListener('pointerdown', alBajar); el.addEventListener('pointermove', alMover);
  el.addEventListener('pointerup', alSoltar); el.addEventListener('pointercancel', alSoltar);
  el.addEventListener('dragstart', e => e.preventDefault());
  // Tocar un panel de los lados lo trae al centro; tocar el del centro lo abre.
  el.addEventListener('click', e => {
    if (tragar) { tragar = false; e.preventDefault(); e.stopPropagation(); return; }
    const li = e.target.closest('.arco-item'); if (!li || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const j = +li.dataset.k;
    if (j !== k) { e.preventDefault(); return irA(j); }
    if (op.alAbrir) op.alAbrir(items[j], e);
  });
  el.addEventListener('keydown', e => {
    const j = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: n - 1 }[e.key];
    if (j === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); irA(j, vel, true);
  });
  let rueda = 0;
  el.addEventListener('wheel', e => { const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0; if (!dx) return;
    e.preventDefault(); if (e.timeStamp - rueda < 220) return; rueda = e.timeStamp; irA(k + Math.sign(dx)); }, { passive: false });
  const ro = root.ResizeObserver ? new ResizeObserver(() => { if (!el.isConnected) return ro.disconnect(); w = ancho(); lejos = root.innerWidth < 720 ? 900 : 1100; pintar(); }) : null;
  if (ro) ro.observe(el);
  marcar(); pintar();
  return { get k() { return k; }, ir: (j, foco) => irA(j, vel, foco), enfocar: () => as[k] && as[k].focus({ preventScroll: true }), soltar: () => { vivo = false; parar(); if (ro) ro.disconnect(); } };
};

// ---------- Objeto que se gira ----------
// Una hoja de cuadros renderizados alrededor del objeto (una vuelta completa). Funciona sin WebGL y pesa lo que una foto.
// op: { quieta (primer cuadro), src (hoja de 6 columnas), cuadros, arrastrar }. La hoja se baja al crear la pieza; mientras, se ve la quieta.
Sala.objeto = (el, op) => {
  const n = op.cuadros || 24, COL = 6; let c = 0, lista = false, g = null, raf = 0, avisar = () => {};
  const k = () => ((Math.round(c) % n) + n) % n;
  el.classList.add('objeto');
  if (op.quieta) { el.style.backgroundImage = `url("${op.quieta}")`; el.style.backgroundSize = '100% 100%'; }
  // La hoja entera es una capa que se corre detrás de una ventana de un cuadro: girar no repinta.
  const im = new Image(), FIL = n / COL; im.alt = ''; im.className = 'hoja'; im.style.cssText = `width:${COL * 100}%;height:${FIL * 100}%`; im.draggable = false;
  const pintar = () => { if (lista) im.style.transform = `translate3d(${-(k() % COL) / COL * 100}%,${-Math.floor(k() / COL) / FIL * 100}%,0)`; avisar(); };
  const puesta = () => { if (!el.isConnected || lista) return; lista = true; pintar(); el.appendChild(im); el.style.backgroundImage = 'none'; el.dataset.lista = '1'; };
  if (op.src) { im.src = op.src; if (im.decode) im.decode().then(puesta, () => {}); else im.onload = puesta; }
  const parar = () => { cancelAnimationFrame(raf); raf = 0; };
  const inercia = v => { parar(); if (quieto() || Math.abs(v) < 2) return; const c0 = c, t0 = performance.now();
    const paso = t => { if (!el.isConnected) return; const s = Math.max(0, t - t0) / 1000, q = Math.exp(-4 * s); c = c0 + v * (1 - q) / 4; pintar(); if (Math.abs(v * q) > 0.8) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso); };
  if (op.arrastrar) {
    el.classList.add('se-arrastra');
    el.addEventListener('pointerdown', e => { parar(); g = { x: e.clientX, c, t: e.timeStamp, v: 0 }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (!g) return; const a = c, dt = e.timeStamp - g.t; c = g.c + (e.clientX - g.x) * n / Math.max(240, el.clientWidth * 1.4); if (dt > 0) g.v = 0.6 * g.v + 0.4 * (c - a) / dt * 1000; g.t = e.timeStamp; pintar(); });
    el.addEventListener('pointerup', () => { if (g) { const v = g.v; g = null; inercia(v); } }); el.addEventListener('pointercancel', () => { g = null; });
  }
  pintar();
  return { cuadros: n, cuadro: () => c, grados: () => Math.round(k() * 360 / n), girar: x => { c = x; pintar(); }, alGirar: f => { avisar = f; }, parar, soltar: parar };
};

// Un dibujo plano con cuerpo: el mismo SVG repetido en capas, la de adelante con sus colores y las de atrás en sombra.
// Sirve para los dibujos de unidad (app/dibujos/): los 158 toman volumen sin volver a dibujarlos.
Sala.relieve = (svg, capas = 5, paso = 3) => `<span class="relieve">${Array.from({ length: capas }, (_, i) => `<span class="capa${i === capas - 1 ? ' frente' : ''}" style="--z:${(i - capas + 1) * paso}px"${i === capas - 1 ? '' : ' aria-hidden="true"'}>${svg}</span>`).join('')}</span>`;
// La misma figura, parada sobre la mesa y girable. Devuelve lo que Sala.aro necesita. Gira hasta 60° por lado: de canto no dice nada.
Sala.escultura = (el, svg, op = {}) => {
  el.classList.add('escultura'); el.innerHTML = Sala.relieve(svg, op.capas || 9, op.paso || 3);
  const r = el.firstElementChild, TOPE = 60, G = 5; let c = op.inicio === undefined ? -4 : op.inicio, g = null, avisar = () => {};
  const pintar = () => { r.style.transform = `rotateY(${(c * G).toFixed(1)}deg)`; avisar(); };
  const api = { cuadros: 24, cuadro: () => c, grados: () => (Math.round(c * G) + 360) % 360, girar: x => { c = Math.max(-TOPE / G, Math.min(TOPE / G, x)); pintar(); }, alGirar: f => { avisar = f; }, parar() {}, soltar() {} };
  el.addEventListener('pointerdown', e => { g = { x: e.clientX, c }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (g) api.girar(g.c + (e.clientX - g.x) / 12); });
  el.addEventListener('pointerup', () => { g = null; }); el.addEventListener('pointercancel', () => { g = null; });
  pintar(); return api;
};

// El aro bajo el objeto: se arrastra su perilla (o se usan las flechas) para girarlo. Va aparte del arco, así deslizar
// sobre los paneles siempre cambia de panel y nunca gira el objeto sin querer.
Sala.aro = (el, objeto, alt) => {
  el.classList.add('aro'); el.innerHTML = `<svg viewBox="0 0 200 56" aria-hidden="true"><ellipse cx="100" cy="24" rx="92" ry="17"/><path d="M8 24A92 17 0 0 0 192 24"/></svg>
    <button type="button" class="aro-perilla" role="slider" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="360" aria-label="${esc(alt || 'Girar el objeto')}">${Sala.icono('girar')}</button>`;
  const b = el.querySelector('button'); let g = null;
  const poner = () => { const v = objeto.grados(), a = Math.sin((((v + 180) % 360) - 180) / 180 * Math.PI / 2); // 0° al frente
    b.style.transform = `translate(${(a * 92 * el.clientWidth / 200).toFixed(1)}px,${(-(1 - Math.sqrt(1 - a * a)) * 17 * el.clientWidth / 200).toFixed(1)}px)`;
    b.setAttribute('aria-valuenow', String(v)); b.setAttribute('aria-valuetext', `${v} grados`); };
  objeto.alGirar(poner);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); objeto.parar(); g = { x: e.clientX, c: objeto.cuadro() }; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (g) objeto.girar(g.c + (e.clientX - g.x) * objeto.cuadros / Math.max(160, el.clientWidth)); });
  b.addEventListener('pointerup', () => { g = null; }); b.addEventListener('pointercancel', () => { g = null; });
  b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); objeto.girar(Math.round(objeto.cuadro()) + d); });
  poner(); return { poner };
};

// ---------- Barra de abajo ----------
// items: [{ id, href, icono, texto }]
Sala.consola = (el, items, activo, nombre) => {
  const b = document.createElement('div'); b.className = 'barra-s'; if (nombre) { b.setAttribute('role', 'group'); b.setAttribute('aria-label', nombre); }
  b.innerHTML = items.map(x => `<a href="${esc(x.href)}" data-id="${esc(x.id)}"${x.id === activo ? ' aria-current="page"' : ''}>${Sala.icono(x.icono)}<span>${esc(x.texto)}</span></a>`).join('');
  el.appendChild(b); return b;
};
Sala.esc = esc;
if (typeof module === 'object' && module.exports) module.exports = Sala;
})(typeof window !== 'undefined' ? window : globalThis);
