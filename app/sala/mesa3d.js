/*
 * La mesa nueva (24 dic 2026): el objeto al centro, sobre una mesa que gira; la ficha y los datos en paneles alrededor;
 * los controles, grandes y a la mano. Es una cáscara: usa las mesas del laboratorio tal como están escritas
 * ({ titulo, consigna, controles, pieza, dibujo, lectura, invitaciones }, docs/teoria.md 4d), con sus motores y piezas.
 *
 *   const m = Mesa3D.montar(el, {
 *     mesas: [{ mesa, unidad: { id, nombre }, curso: { id, nombre } }],  // las vecinas de la repisa
 *     cual: 0,                         // la que se abre
 *     guardado?: { leer(clave), poner(clave, valor) },   // retos logrados y casos; si falta, viven en memoria
 *     alSalir?(), alCambiar?(i), alLograr?(mesa, reto, ayuda), medidor?: true, calidad?: 0 | 1 | 2 | 'auto',
 *   });
 *   m.abrir(i)   m.valores()   m.medidas()   m.soltar()
 *
 * Depende de: Kit (y sus piezas), Teoria (nucleo/teoria.js), Ecuacion (nucleo/ecuacion.js), Mesa3DLuz, Mesa3DControles.
 */
(function (root, fabrica) {
  const api = fabrica(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Mesa3D = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const esc = t => String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // En la sala manda html[data-quieto] (Perfil → Movimiento); en la página suelta, lo que pide el equipo.
  if (root.document && !root.Sala && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.dataset.quieto = '1';
  const reducido = () => !!(root.document && document.documentElement.dataset.quieto);
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONO = {
    volver: I('<path d="M15 5l-7 7 7 7"/>'), cerrar: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    ficha: I('<path d="M6 4h12v16H6zM9 9h6M9 13h6"/>'), reto: I('<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>'),
    guardar: I('<path d="M7 4h10v16l-5-4-5 4z"/>'), inicio: I('<path d="M5 12a7 7 0 1 0 2.3-5.2M5 4v4h4"/>'),
    ver: I('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>'), bien: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    izq: I('<path d="M14 6l-6 6 6 6"/>'), der: I('<path d="M10 6l6 6-6 6"/>'),
  };

  // ---------- Lo que se prueba en Node ----------
  // Rótulos que no se pisan. Cada caja: { x, y, w, h } (centro y medidas). Devuelve cuánto baja (+) o sube (−) cada una:
  // las que se tocan se reparten el espacio hacia arriba y abajo, sin salirse del alto.
  function separar(cajas, alto, aire = 3, arriba = 0) {
    const y = cajas.map(c => c.y), n = cajas.length;
    for (let v = 0; v < 24; v++) {
      let quieto = true;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = cajas[i], b = cajas[j];
        if (Math.abs(a.x - b.x) >= (a.w + b.w) / 2 + 1) continue;
        const falta = (a.h + b.h) / 2 + aire - Math.abs(y[i] - y[j]);
        if (falta <= 0.25) continue;
        const s = (a.y === b.y ? i < j : a.y < b.y) ? -1 : 1;       // conserva el orden en que estaban
        y[i] += s * falta / 2; y[j] -= s * falta / 2; quieto = false;
      }
      for (let i = 0; i < n; i++) y[i] = Math.max(arriba + cajas[i].h / 2 + 2, Math.min(alto - cajas[i].h / 2 - 2, y[i]));
      if (quieto) break;
    }
    return y.map((q, i) => Math.round(q - cajas[i].y));
  }

  // La animación de los controles con `auto`, con el mismo ritmo de app/teoria.js: una pasada dura 12 s o más y espera
  // 1,2 s al llegar al final. avanzar(vals, dt) cambia los valores y dice si hubo que pintar.
  function reloj(ctr) {
    const PASADA = 12, ESPERA = 1.2;
    const pista = ctr.filter(c => c.auto && !c.opciones).map(c => {
      const A = typeof c.auto === 'object' ? c.auto : {}, rango = c.max - c.min;
      return { c, rango, vel: A.velocidad || rango / 4, modo: A.modo || 'repite', dir: 1, alGirar: !!A.pausaAlGirar || c.id === 'giro' };
    });
    const freno = Math.max(1, ...pista.map(q => (q.rango ? PASADA * q.vel / q.rango : 1)));
    for (const q of pista) q.vel /= freno;
    let espera = 0;
    return {
      ids: pista.map(q => q.c.id), alGirar: pista.some(q => q.alGirar),
      avanzar(vals, dt) {
        if (espera > 0) { espera -= dt; return false; }
        let tope = false;
        for (const q of pista) {
          const c = q.c; let v = vals[c.id] + q.dir * q.vel * dt;
          if (q.modo === 'rebota') { if (v > c.max) { v = c.max; q.dir = -1; tope = true; } if (v < c.min) { v = c.min; q.dir = 1; tope = true; } }
          else if (v > c.max) { if (vals[c.id] < c.max) { v = c.max; tope = true; } else v = c.min; }
          vals[c.id] = Math.round(v * 1e5) / 1e5;
        }
        if (tope) espera = ESPERA;
        return true;
      },
    };
  }

  // La figura sigue a los controles sin saltos: cada cuadro acorta la distancia que le falta. Solo en medidas continuas; un
  // conteo (paso 1 sin unidad) o una opción cambian de golpe, porque «5,4 lados» no existe.
  const fluye = c => !c.opciones && (!!c.auto || !!c.unidad || c.paso < 1);
  function acercarse(vis, vals, ctr, dt, tau, saltan) {
    let falta = false;
    for (const c of ctr) {
      const a = vals[c.id], b = vis[c.id];
      if (a === b) continue;
      if (!fluye(c) || (saltan && saltan.has(c.id)) || typeof b !== 'number') { vis[c.id] = a; continue; }
      const n = b + (a - b) * (1 - Math.exp(-dt / tau));
      if (Math.abs(a - n) < c.paso * 0.03) vis[c.id] = a; else { vis[c.id] = n; falta = true; }
    }
    return falta;
  }

  // ¿Conviene bajar un escalón de calidad? Con los últimos cuadros (ms entre uno y otro) mientras algo se anima.
  const lento = (dts, limite = 27) => { if (dts.length < 45) return false; const o = dts.slice().sort((a, b) => a - b); return o[Math.floor(o.length * 0.6)] > limite; };

  const conGuardados = x => typeof x.logrado === 'function' && x.logrado.length >= 2;
  // El caso que cumple un reto y cambia menos controles (Teoria.grilla; el testigo del reto va primero).
  function casoQueCumple(T, mesa, x, v) {
    let mejor = null, dif = Infinity;
    for (const c of (Array.isArray(x.testigo) ? x.testigo.slice().reverse() : []).concat(T.grilla(mesa.controles || []))) {
      let ok = false; try { ok = x.logrado(c, [], mesa) === true; } catch (e) { ok = false; }
      if (!ok) continue;
      const d = Object.keys(c).filter(k => c[k] !== v[k]).length;
      if (d < dif) { mejor = c; dif = d; if (d <= 1) break; }
    }
    return mejor;
  }
  // El orden de los controles en la consola: los tambores, lo que avanza solo y las perillas.
  const orden = ctr => ctr.slice().sort((a, b) => (a.opciones ? 0 : a.auto ? 1 : 2) - (b.opciones ? 0 : b.auto ? 1 : 2));

  // ---------- La mesa ----------
  function montar(el, op) {
    const T = root.Teoria, Kit = root.Kit, C = root.Mesa3DControles, E = root.Ecuacion;
    const memoria = {}, G = op.guardado || { leer: k => memoria[k], poner: (k, v) => { memoria[k] = v; } };
    const html = x => (typeof x === 'string' ? esc(x) : E.html(x));
    const temaAntes = document.documentElement.dataset.theme;
    document.documentElement.dataset.theme = 'dark';            // el cuarto es oscuro: las variables toman sus tonos claros
    let i = op.cual || 0, mesa, vals, pz, ctr, controles = {}, anim = null, corriendo = false, raf = 0, ultimo = 0, rotulado = 0, vis = {}, tomada = false, armados = 0, salteo = false, costo = [], saltan = new Set(), dts = [], calma = 0;       // calma: al abrir no se mide, porque compilar los materiales atrasa los primeros cuadros
    let marco = { arriba: 0, abajo: 0, izq: 0, der: 0 };        // lo que tapan los paneles, en px del lienzo
    let act = {}, claveAct = '', reto = 0, est, ayuda = {}, abierto = '';
    const auto = op.calidad === undefined || op.calidad === 'auto';
    const luz = root.Mesa3DLuz.nueva({ calidad: auto ? (G.leer('calidad') === undefined ? 1 : +G.leer('calidad')) : op.calidad, alDibujar: () => { acomodar(); telon(false); }, marco: () => marco });

    el.innerHTML = `<section class="m3" aria-label="Mesa">
      <div class="m3-cuarto" aria-hidden="true"></div>
      <div class="m3-escena"></div>
      ${op.mesas.length > 1 ? ['izq', 'der'].map(s => `<button type="button" class="m3-pasa ${s}" data-pasa="${s === 'izq' ? -1 : 1}"><span class="m3-b">${ICONO[s]}</span><small></small></button>`).join('') : ''}
      <header class="m3-barra">
        <button type="button" class="m3-b m3-volver" aria-label="Volver">${ICONO.volver}</button>
        <div class="m3-donde"><p class="m3-ruta"></p><h1 class="m3-titulo" tabindex="-1"></h1></div>
        <button type="button" class="m3-b m3-abre" data-abre="ficha" aria-expanded="false" aria-label="Qué hacer aquí">${ICONO.ficha}</button>
        <button type="button" class="m3-b m3-abre m3-br" data-abre="datos" aria-expanded="false" aria-label="Retos y casos guardados">${ICONO.reto}<span class="m3-cuenta"></span></button>
      </header>
      <aside class="m3-panel m3-ficha" aria-label="Qué hacer aquí"><button type="button" class="m3-b m3-cierra" aria-label="Cerrar">${ICONO.cerrar}</button>
        <h2>Qué hacer aquí</h2><p class="m3-consigna"></p><h2>Otras mesas</h2><div class="m3-repisa"></div>${op.medidor ? '<h2>Este equipo</h2><p class="m3-medidor">Mueve algo para medir.</p>' + (document.documentElement.dataset.quieto ? '<p class="m3-calma">Tu equipo pide poco movimiento: aquí nada arranca solo.</p><button type="button" class="m3-c m3-mover">Ver con movimiento</button>' : '') : ''}</aside>
      <div class="m3-lado"><div class="m3-lectura" aria-live="polite"></div>
      <aside class="m3-panel m3-datos" aria-label="Retos y casos guardados"><button type="button" class="m3-b m3-cierra" aria-label="Cerrar">${ICONO.cerrar}</button>
        <div class="m3-reto" role="status"></div><h2>Tus casos</h2><div class="m3-casos"></div></aside></div>
      <div class="m3-consola"><p class="m3-toque" aria-live="polite"></p>
        <div class="m3-mandos"></div>
        <div class="m3-chicos"><button type="button" class="m3-c m3-inicio">${ICONO.inicio}<span>Reiniciar</span></button>
          <button type="button" class="m3-c m3-vista">${ICONO.ver}<span>Centrar</span></button>
          <button type="button" class="m3-c m3-guardar">${ICONO.guardar}<span>Guardar caso</span></button></div>
      </div></section>`;
    const $ = s => el.querySelector(s), caja = $('.m3'), escena = $('.m3-escena'), lec = $('.m3-lectura');
    const clave = () => `${op.mesas[i].unidad.id}/${mesa.id}`;
    const recordar = () => G.poner(clave(), est);

    // Lo que queda libre para el objeto. Mientras dura una mesa, lo tapado solo crece: si no, la figura saltaría cada vez
    // que la lectura pasa de una línea a dos.
    function medir(nuevo) {
      const c = escena.getBoundingClientRect(); if (!c.height) return;
      const ancha = caja.offsetWidth >= 900, R = s => $(s).getBoundingClientRect(), aire = 8;
      const m = { arriba: (ancha ? 16 : R('.m3-lectura').bottom - c.top + aire), abajo: c.bottom - R('.m3-consola').top + aire, izq: ancha ? R('.m3-ficha').right - c.left + aire : 0, der: ancha ? c.right - R('.m3-lado').left + aire : 0 };
      const antes = marco; marco = nuevo ? m : { arriba: Math.max(antes.arriba, m.arriba), abajo: m.abajo, izq: m.izq, der: m.der };
      if (Object.keys(marco).some(k => Math.abs(marco[k] - antes[k]) > 0.5)) { for (const k in marco) caja.style.setProperty(`--${k}`, `${marco[k]}px`); luz.pedir(); }
    }
    const mira = typeof ResizeObserver === 'function' ? new ResizeObserver(xs => medir(xs.some(x => x.target === caja))) : null;

    // El telón: mientras se arma una mesa (materiales y sombras), la escena está apagada; se enciende con su primer cuadro.
    let bajo = true; caja.classList.add('telon');
    const telon = b => { if (b === bajo) return; bajo = b; if (b) caja.classList.add('telon'); else requestAnimationFrame(() => requestAnimationFrame(() => { if (!bajo) caja.classList.remove('telon'); })); };

    // Cambiar de mesa: primero se apaga la escena y recién entonces se arma la otra, para que el armado no se vea como un tirón.
    let espera = 0;
    const pasar = k => { clearTimeout(espera); telon(true); if (corriendo) pausar(); espera = setTimeout(() => { abrir(k); $('.m3-titulo').focus({ preventScroll: true }); }, 130); };

    // Rótulos de la escena: que no se pisen, y con un hilo hasta su punto si se corrieron.
    function acomodar() {
      const xs = [...escena.querySelectorAll('.kit-3d-etq')].filter(e => e.style.display !== 'none' && e.style.visibility !== 'hidden' && e.textContent);
      const cv = escena.querySelector('canvas'); if (!cv || xs.length === 0) return;
      const cs = xs.map(e => {
        const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(e.style.transform || '') || [0, 0, 0];
        if (e._t !== e.textContent) { e._t = e.textContent; e._w = e.offsetWidth; e._h = e.offsetHeight; }
        return { x: +m[1], y: +m[2], w: e._w, h: e._h };
      });
      separar(cs, cv.clientHeight - marco.abajo, 3, marco.arriba).forEach((d, k) => { const e = xs[k]; if (e._d === d) return; e._d = d; e.style.translate = d ? `0 ${d}px` : ''; e.style.setProperty('--hilo', `${Math.max(0, Math.abs(d) - cs[k].h / 2)}px`); e.classList.toggle('sube', d < 0); });
    }

    // «Madera: E = 7,7 N; m · g = 24,6 N»: cada dato en su pedazo, para que el corte de línea caiga entre datos y no dentro.
    function partir(p) {
      if (![...p.childNodes].some(x => x.nodeType === 3 && x.data.includes('; '))) return;
      const nodos = [...p.childNodes]; let s = document.createElement('span'); p.textContent = '';
      const cerrar = () => { s.className = 'm3-parte'; p.append(s, ' '); s = document.createElement('span'); };
      for (const x of nodos) { if (x.nodeType !== 3) { s.appendChild(x); continue; } x.data.split('; ').forEach((t, k, xs) => { s.append(k < xs.length - 1 ? `${t};` : t); if (k < xs.length - 1) cerrar(); }); }
      cerrar();
    }

    function pintar(o = {}) {
      T.acotar(ctr, vals);
      if (o.ya) vis = Object.assign({}, vals);
      if (!o.anima) pedirCuadro();
      if (mesa.lectura) { const h = html(mesa.lectura(vals)); if (lec._h !== h) { lec._h = h; lec.innerHTML = `<p>${h}</p>`; partir(lec.firstChild); } }
      const k = JSON.stringify(ctr.filter(c => c.opciones).map(c => vals[c.id]));
      if (k !== claveAct) { claveAct = k; act = T.actuan(mesa, vals); }
      for (const c of ctr) controles[c.id].poner(vals[c.id], { max: typeof c.tope === 'function' ? T.ajustar(c, c.tope(vals)) : c.max, inactivo: act[c.id] === false, corriendo: anim && anim.ids[0] === c.id ? corriendo : undefined });
      if (!o.anima) revisar();
    }
    const cambiar = (cambio, o) => { let hubo = false; for (const [k, v] of Object.entries(cambio)) { const c = ctr.find(x => x.id === k); if (!c) continue; const n = T.ajustar(c, v); if (n !== vals[k]) { vals[k] = n; hubo = true; } } if (hubo || (o && o.fin)) pintar(); };

    // El dibujo con los valores que se ven en este cuadro. Si a medio camino el motor no los acepta, va directo a los finales.
    function figura() {
      let d; try { d = mesa.dibujo(vis); } catch (e) { vis = Object.assign({}, vals); d = mesa.dibujo(vis); }
      pz.actualizar(d.datos, d.estado || {});
    }
    // Un solo reloj para todo: lo que avanza solo y la figura que sigue a los controles. Los textos se renuevan 12 veces por
    // segundo, que es lo que se alcanza a leer; la figura, en cada cuadro.
    const pedirCuadro = () => { if (!raf) { ultimo = 0; raf = requestAnimationFrame(cuadro); } };
    const cuadro = ahora => {
      raf = 0; if (document.hidden) { ultimo = 0; if (!corriendo) { vis = Object.assign({}, vals); figura(); } return; }
      const ms = ultimo ? ahora - ultimo : 0; ultimo = ahora;
      if (ms && ahora > calma) { dts.push(ms); if (dts.length > 90) dts.shift(); if (auto && luz.calidad() > 0 && lento(dts)) { G.poner('calidad', luz.calidad(luz.calidad() - 1)); dts = []; } }
      const dt = Math.min(0.1, (ms || 16) / 1000);
      if (corriendo) { if (ms) anim.avanzar(vals, dt); for (const k of anim.ids) vis[k] = vals[k]; if (ahora - rotulado > 80) { rotulado = ahora; pintar({ anima: true }); } else for (const k of anim.ids) controles[k].poner(vals[k], { arco: true }); }
      // Si rearmar la pieza le cuesta demasiado a este equipo, esa medida deja de fluir y cambia una sola vez por paso.
      if (armados !== luz.armados() && ms) { costo.push(ms); if (costo.length >= 4 && costo.reduce((a, b) => a + b) / costo.length > 55) for (const c of ctr) if (vis[c.id] !== vals[c.id]) saltan.add(c.id); if (costo.length > 6) costo.shift(); }
      const falta = acercarse(vis, vals, ctr, dt, tomada ? 0.09 : 0.06, saltan);
      // Hay medidas que obligan a la pieza a rearmarse entera: entonces va a 30 por segundo parejos, que se siente mejor que a
      // 60 con saltos.
      const armo = luz.armados() !== armados; armados = luz.armados();
      if (armo && falta && !salteo) salteo = true; else { salteo = false; figura(); }
      if (corriendo || falta) raf = requestAnimationFrame(cuadro); else ultimo = 0;
    };
    const seguir = () => { if (!anim) return; corriendo = true; lec.setAttribute('aria-live', 'off'); pintar({ anima: true }); pedirCuadro(); };
    const pausar = () => { if (!corriendo) return; corriendo = false; lec.setAttribute('aria-live', 'polite'); for (const k of anim.ids) vals[k] = T.ajustar(ctr.find(c => c.id === k), vals[k]); pintar(); };

    // Retos: uno a la vez, comprobado por el motor de la mesa.
    const casos = () => est.casos.map(c => c.v);
    function pintarReto(dice) {
      const xs = mesa.invitaciones || [], z = $('.m3-reto'); $('.m3-cuenta').textContent = xs.length ? `${est.logrados.length}/${xs.length}` : '';
      if (!xs.length) { z.innerHTML = ''; z.hidden = true; return; }
      z.hidden = false;
      const x = xs[reto], ya = est.logrados.includes(reto), n = ayuda[reto] || 0;
      z.className = `m3-reto${ya ? ' logrado' : ''}`;
      z.innerHTML = `<h2>${ya ? `${ICONO.bien} Lo lograste` : 'Reto'} <span>${reto + 1} de ${xs.length}</span></h2><p class="m3-reto-t">${esc(x.texto || x)}</p>
        ${ya && x.bien ? `<p class="m3-bien">${html(x.bien)}</p>` : ''}${!ya && n ? `<p class="m3-pista"><b>${n > 1 ? 'Así se logra' : 'Pista'}:</b> ${html(n > 1 ? (x.bien || 'mira qué cambió.') : (x.pista || 'Cambia un control a la vez y mira la lectura.'))}</p>` : ''}
        <div class="m3-fila">${ya || n > 1 ? '' : n === 0 ? '<button type="button" class="m3-c" data-ayuda="1">Pista</button>' : conGuardados(x) ? '' : '<button type="button" class="m3-c" data-ayuda="2">Muéstrame</button>'}
          <button type="button" class="m3-c${ya ? ' fuerte' : ''}" data-otro>${ya ? 'Siguiente reto' : 'Otro reto'}</button></div>`;
      if (dice) avisar(dice, true);
    }
    let mostrando = false;
    function revisar() {
      const xs = mesa.invitaciones || [], x = xs[reto];
      if (!x || mostrando || est.logrados.includes(reto) || (ayuda[reto] || 0) > 1 || typeof x.logrado !== 'function') return;
      let ok = false; try { ok = x.logrado(Object.assign({}, vals), casos(), mesa) === true; } catch (e) { ok = false; }
      if (!ok) return;
      est.logrados.push(reto); recordar(); if (op.alLograr) op.alLograr(mesa, reto, ayuda[reto] || 0); pintarReto(`Reto logrado. ${typeof x.bien === 'string' ? x.bien : ''}`); caja.classList.add('celebra'); setTimeout(() => caja.classList.remove('celebra'), 900);
    }
    const avisar = (t, bien) => { const p = $('.m3-toque'); p.textContent = t || ''; p.classList.toggle('bien', !!bien); };

    // Repisas: los casos guardados y las otras mesas, con su dibujo plano.
    const mini = (m, v) => { try { const d = m.dibujo(v); return Kit.piezas[m.pieza].dibujar(d.datos, d.estado || {}); } catch (e) { return ''; } };
    function pintarCasos() {
      $('.m3-casos').innerHTML = est.casos.length ? est.casos.map((c, k) => `<div class="m3-caso"><button type="button" data-caso="${k}"><span class="m3-mini">${mini(mesa, c.v)}</span><span>Caso ${k + 1}</span></button><button type="button" class="m3-quita" data-quita="${k}" aria-label="Quitar el caso ${k + 1}">${ICONO.cerrar}</button></div>`).join('')
        : '<p class="m3-vacio">Guarda un caso para compararlo con otro.</p>';
    }
    function pintarRepisa() {
      $('.m3-repisa').innerHTML = op.mesas.map((m, k) => (k === i ? '' : `<button type="button" class="m3-vecina" data-mesa="${k}" data-curso="${esc(m.curso.id)}"><span class="m3-mini">${mini(m.mesa, T.inicio(m.mesa))}</span><span><small>${esc(m.curso.nombre)} · ${esc(m.unidad.nombre)}</small>${esc(m.mesa.titulo)}</span></button>`)).join('');
    }

    // Las flechas a los lados del objeto: pasan a la mesa vecina y dicen cuál es (el curso, si es otro; si no, la mesa).
    const vecina = d => (i + d + op.mesas.length) % op.mesas.length;
    function pintarFlechas() {
      el.querySelectorAll('.m3-pasa').forEach(b => { const v = op.mesas[vecina(+b.dataset.pasa)], otro = v.curso.id !== op.mesas[i].curso.id;
        b.lastElementChild.textContent = otro ? v.curso.nombre : v.mesa.titulo; b.setAttribute('aria-label', `${+b.dataset.pasa < 0 ? 'Mesa anterior' : 'Mesa siguiente'}: ${v.curso.nombre}, ${v.mesa.titulo}`);
        b.dataset.curso = v.curso.id; b.hidden = op.mesas.length === 2 && b.dataset.pasa === '-1'; });
    }

    function abrirPanel(cual) {
      abierto = cual; caja.dataset.panel = cual || '';
      el.querySelectorAll('[data-abre]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.abre === cual)));
      if (cual) { const b = $(`.m3-${cual} .m3-cierra`); if (b.offsetParent) b.focus({ preventScroll: true }); }
    }

    function abrir(k) {
      if (pz) { telon(true); pz.soltar(); corriendo = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
      i = k; const M = op.mesas[k]; calma = (root.performance ? performance.now() : 0) + 1500; mesa = M.mesa; ctr = mesa.controles || []; vals = T.inicio(mesa); claveAct = ''; ayuda = {}; dts = []; costo = []; saltan = new Set();
      est = Object.assign({ logrados: [], casos: [] }, G.leer(clave()));
      const n = (mesa.invitaciones || []).length; reto = Math.max(0, Array.from({ length: n }, (_, x) => x).findIndex(x => !est.logrados.includes(x)));
      caja.dataset.curso = M.curso.id;
      $('.m3-ruta').textContent = `${M.curso.nombre} · ${M.unidad.nombre}`; $('.m3-titulo').textContent = mesa.titulo;
      $('.m3-consigna').innerHTML = html(mesa.consigna || ''); avisar('');
      anim = ctr.some(c => c.auto && !c.opciones) ? reloj(ctr) : null;
      const z = $('.m3-mandos'); z.innerHTML = ''; controles = {};
      for (const c of orden(ctr)) {
        const x = controles[c.id] = C.crear(c, {
          alTocar: () => { if (anim && anim.ids.includes(c.id)) pausar(); avisar(''); },
          alMover: (v, fin) => { tomada = !fin; cambiar({ [c.id]: v }, { fin }); },
          alPlay: anim && anim.ids[0] === c.id ? () => (corriendo ? pausar() : seguir()) : null,
        });
        z.appendChild(x.el);
      }
      z.dataset.n = ctr.length;
      escena.innerHTML = '<div class="m3-hueco"></div>';
      // Una mesa plana de la misma unidad entra igual: su dibujo SVG, sin gestos sobre la figura.
      const P = Kit.piezas[mesa.pieza], hueco = escena.firstChild; caja.classList.toggle('plana', !P.montar);
      pz = P.montar ? P.montar(hueco, { estudio: luz.crear }) : { actualizar: (d, e) => { hueco.innerHTML = P.dibujar(d, e); }, inicio() {}, soltar() {} };
      pintarReto(); pintarCasos(); pintarRepisa(); pintarFlechas(); abrirPanel('');
      pintar({ ya: true }); figura(); armados = luz.armados() + 1; medir(true); setTimeout(() => { if (!escena.querySelector('canvas')) telon(false); }, 250); setTimeout(() => telon(false), 5000);      // sin 3D no hay «primer cuadro» que avise
      if (anim && !reducido()) seguir();
      if (op.alCambiar) op.alCambiar(k);
    }

    // Eventos de la pieza: girar puede pausar; sus manijas mueven los controles.
    let tomo = false;
    escena.addEventListener('kit3d:gira', () => { caja.classList.add('ya-giro'); if (anim && anim.alGirar) pausar(); });
    escena.addEventListener('kit3d:arrastra', e => {
      const d = e.detail || {}, a = (mesa.arrastres3d || []).find(x => x.id === d.id);
      let c = d.cambio || null; if (d.punto) { if (!a) return; try { c = a.mover(d.punto, Object.assign({}, vals)); } catch (err) { c = null; } }
      if (c && corriendo && anim.ids.some(k => k in c)) { tomo = true; pausar(); }
      if (c) cambiar(c);
      if (d.fin) { pintar(); if (d.sigue && tomo) seguir(); tomo = false; }
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.matches('.m3-volver')) { if (op.alSalir) op.alSalir(); }
      else if (b.dataset.abre) abrirPanel(abierto === b.dataset.abre ? '' : b.dataset.abre);
      else if (b.matches('.m3-cierra')) { const q = abierto; abrirPanel(''); const v = $(`[data-abre="${q}"]`); if (v) v.focus(); }
      else if (b.dataset.pasa) pasar(vecina(+b.dataset.pasa));
      else if (b.dataset.mesa) { abrirPanel(''); pasar(+b.dataset.mesa); }
      else if (b.matches('.m3-inicio')) { Object.assign(vals, T.inicio(mesa)); pintar(); avisar('La mesa volvió al inicio.'); }
      else if (b.matches('.m3-vista')) pz.inicio();
      else if (b.matches('.m3-mover')) { delete document.documentElement.dataset.quieto; $('.m3-calma').remove(); b.remove(); abrirPanel(''); seguir(); }
      else if (b.matches('.m3-guardar')) {
        if (corriendo) pausar();
        if (est.casos.length >= 6) { avisar('Ya hay 6 casos. Quita uno para guardar otro.'); return; }
        est.casos.push({ v: Object.assign({}, vals) }); recordar(); pintarCasos(); avisar(`Caso ${est.casos.length} guardado.`); revisar();
      } else if (b.dataset.caso) { if (corriendo) pausar(); cambiar(est.casos[+b.dataset.caso].v, { fin: true }); }
      else if (b.dataset.quita) { est.casos.splice(+b.dataset.quita, 1); recordar(); pintarCasos(); }
      else if (b.dataset.ayuda) {
        ayuda[reto] = +b.dataset.ayuda;
        if (ayuda[reto] === 2) { const c = casoQueCumple(T, mesa, mesa.invitaciones[reto], vals); if (corriendo) pausar(); if (c) { mostrando = true; cambiar(c, { fin: true }); mostrando = false; } else ayuda[reto] = 1; }
        pintarReto(); const f = $('.m3-reto button'); if (f) f.focus({ preventScroll: true });
      } else if ('otro' in b.dataset) { const n = mesa.invitaciones.length; reto = (reto + 1) % n; avisar(''); pintarReto(); const f = $('.m3-reto [data-otro]'); if (f) f.focus({ preventScroll: true }); revisar(); }
    });
    const tecla = e => { if (e.key === 'Escape' && abierto) { const q = abierto; abrirPanel(''); $(`[data-abre="${q}"]`).focus(); } };
    el.addEventListener('keydown', tecla);
    const alVolver = () => { if (!document.hidden && corriendo) pedirCuadro(); };
    document.addEventListener('visibilitychange', alVolver);

    if (!op.alSalir) $('.m3-volver').hidden = true;
    // Medidor de la página de prueba: con qué fluidez corre aquí.
    const cuentaR = op.medidor ? setInterval(() => { if (dts.length > 20) { const o = dts.slice().sort((a, b) => a - b); $('.m3-medidor').textContent = `${Math.round(1000 / o[o.length >> 1])} cuadros por segundo, con calidad ${['baja', 'media', 'alta'][luz.calidad()]}.`; } }, 1000) : 0;
    if (mira) for (const x of [caja, lec, $('.m3-consola')]) mira.observe(x);
    abrir(i);
    return {
      abrir, valores: () => Object.assign({}, vals), fijar: v => { if (corriendo) pausar(); cambiar(v, { fin: true }); }, luz, pausar, seguir,
      medidas: () => { const o = dts.slice().sort((a, b) => a - b), m = o.length ? o[o.length >> 1] : 0; return Object.assign(luz.medidas(), { cps: m ? Math.round(1000 / m) : 0, p90: o.length ? Math.round(o[Math.floor(o.length * 0.9)]) : 0 }); },
      soltar() { clearInterval(cuentaR); clearTimeout(espera); corriendo = false; if (raf) cancelAnimationFrame(raf); if (mira) mira.disconnect(); if (pz) pz.soltar(); document.removeEventListener('visibilitychange', alVolver); el.innerHTML = '';
        if (temaAntes === undefined) delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = temaAntes; },
    };
  }

  return { montar, separar, reloj, fluye, acercarse, lento, casoQueCumple, orden };
});
