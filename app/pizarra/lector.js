/* Una lección que un compañero hace en la pizarra (docs/pizarra-viva.md). Hay un solo reloj, el de la voz: de él salen el trazo, la mano, la boca y la mirada,
   así que pausar, repetir o cambiar la velocidad los mueve juntos. Sin sonido corre el mismo reloj, con los subtítulos prendidos.

     const p = LectorPizarra.abrir(caja, { id, ids, base, personajes, malla, voz, quieto, alCambiar, alTerminar, salir })
       id          la lección con que se abre · ids: las que se ofrecen arriba (sin ellas no hay fila) · nombres: cómo se llaman, si no están traídas
       base        dónde están fondo.json y fondo-viva.webp · personajes: dónde están las fichas · malla(id): sus bytes, si no se piden de ahí
       voz(id)     el archivo de la grabación, o null: la lección va con subtítulos y el mismo reloj
       enSala      true si el título ya va en la cabecera del salón
       quieto()    si se pidió menos movimiento · alCambiar(id) y alTerminar(id) avisan · salir(): a dónde lleva «Volver»
     p.cerrar()    apaga el reloj, la voz y el 3D */
(function () {
  'use strict';
const ICONO_TECLA = t => `<kbd aria-hidden="true">${t}</kbd>`;
const MARCO = `<nav id="lecciones" aria-label="Lecciones en la pizarra"></nav>
<header><div id="cabeza"><h1 id="titulo" tabindex="-1"></h1><p id="cual"></p></div><ol id="partes" aria-label="Partes de la lección"></ol></header>
<div class="cuerpo-p">
  <div class="izq">
    <div class="marco-p"><div id="escena">
      <div id="plano"><img id="fondo" alt="" decoding="async"><svg id="dib" role="img"></svg></div>
      <canvas id="tilo" aria-hidden="true"></canvas>
      <i id="velo" aria-hidden="true"></i>
    </div></div>
    <p id="escrito" class="oculto"></p>
    <p id="sub" hidden></p>
  </div>
  <div class="lado">
    <p id="aviso" hidden>Está puesto «reducir movimiento», así que <span id="quien"></span> pone cada cosa entera, sin animarla. <button type="button" id="mover">Ver con movimiento</button></p>
    <section id="panel" aria-label="Tu turno" tabindex="-1"></section>
    <p id="nota" role="status"></p>
    <button type="button" id="b-saltar" hidden>Saltar hasta la pregunta</button>
    <div id="mandos" role="group" aria-label="Controles"><button type="button" id="b-pausa"></button><button type="button" id="b-frase"></button><button type="button" id="b-vel"></button><button type="button" id="b-mudo"></button><button type="button" id="b-sub"></button></div>
    <p id="teclas" class="chico">Con el teclado: ${ICONO_TECLA('Espacio')} pausa, ${ICONO_TECLA('R')} repite la frase y los números responden.</p>
  </div>
</div>`;
window.LectorPizarra = { abrir };
function abrir(raiz, op) {
  raiz.classList.add('pizarra-l'); raiz.classList.toggle('en-sala', !!op.enSala); raiz.innerHTML = MARCO; let vivo = true;
  const $ = id => raiz.querySelector('#' + id), LS = window.LECCIONES, V = window.PizarraViva, M = window.PizarraMagica, IDS = op.ids || [op.id], de = i => { const q = (op.nombres || []).find(z => z.id === i), l = LS[i]; return q || (l && { id: i, corto: l.corto, nombre: l.nombre, quien: l.quien ? l.quien.nombre : 'Tilo' }); }; let L = LS[op.id], U = L.pasos;
  // Cada lección trae su guion: el suyo escrito (`guion`) o el de su grabación (GUION_PIZARRA, app/pizarra/guion-tilo.js). Dos lecciones pueden usar el mismo nombre de frase.
  const GUIONES = {}, guion = l => { const G = (window.GUION_PIZARRA || {})[l.id] || l.guion || []; return Object.fromEntries(G.map(f => [f.id, f])); }, frase = id => { const G = GUIONES[L.id] || (GUIONES[L.id] = guion(L)); return G[id] || (G[id] = { id, dur: 0, sub: '', mudo: true }); }, nombre = () => (L.quien ? L.quien.nombre : 'Tilo'), conVoz = () => !L.sinVoz && !!op.voz && !!op.voz(L.id);
  let quieto = !!op.quieto && op.quieto(); const ancha = () => !!(window.matchMedia && matchMedia('(min-width:900px)').matches), cual = () => (ancha() ? 'pc' : 'cel');
  const guardar = (k, v) => { try { localStorage.setItem('pizarra-' + k, v); } catch (e) { /* sin almacenamiento */ } }, leer = (k, d) => { try { return localStorage.getItem('pizarra-' + k) || d; } catch (e) { return d; } }, ahora = () => performance.now() / 1000;
  const inicial = () => ({ V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])), c: L.def.mira });
  let vista = window.PizarraVista.abrir($('dib'), L.def); const aula = window.Escenario.abrir({ $, base: op.base || '', personajes: op.personajes || 'app/personajes/', malla: op.malla, quieto: () => quieto, ancha });
  aula.modo(L.def);
  // Si el equipo no puede con el 3D, la pizarra se hace igual, sin Tilo.
  const solo = () => { let P = null, S = null; return { frase: (f, a, S0) => (P = V.planear(L.def, S = S0, f, a, { vista: cual() })), en: t => { const e = P ? V.en(P, t, quieto) : { S, activa: null, punta: null }; S = e.S; return e; }, prepara() {}, calla() {}, termina() {}, espera() {}, cara() {} }; }; let tilo = solo();

  const audio = new Audio(); audio.preload = 'auto'; const VEL = [0.75, 1, 1.25], voces = {}, conTeclas = () => !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches), urls = new Map();
  let vel = +leer('vel', '1') || 1, sub = leer('sub', 'no') === 'si', mudo = false, sinAudio = false, S = inicial(), S0 = S, plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hueco = 0;
  // Dos lecciones pueden llamar igual a una frase («a0» del agua y «a0» de los conectores): cada una se queda con su grabación, y se traen de a una.
  function fuente(id) { const v = (voces[L.id] || {})[id], c = `${L.id}:${id}`; if (!v) return null; if (!urls.has(c)) { const b = atob(v), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(c, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(c); }
  let fila = Promise.resolve();
  function cargarVoz(listo) {
    const l = L.id, id = U.ini[0], src = op.voz(l); if (voces[l]) return listo(true); if ((window.VOZ3 || {})[id]) { voces[l] = window.VOZ3; return listo(true); }
    fila = fila.then(() => new Promise(ya => { const antes = window.VOZ3, s = document.createElement('script'), fin = () => { const q = window.VOZ3; window.VOZ3 = antes; if (q && q[id]) voces[l] = q; listo(!!voces[l]); ya(); }; window.VOZ3 = {}; s.src = src; s.onload = s.onerror = fin; document.head.appendChild(s); }));
  }

  const muestra = (w, luz, s) => { vista.encuadra(w, luz); aula.escrito(w, s.V); };
  function pintar(e) { vista.pinta(e || { S, activa: null }); if (!e && L.def.magia) muestra(M.ventana(S.c, cual()), M.dentro(L.def, S, S.c, cual()), S); else if (!e) aula.camara({ de: S.c, a: S.c, u: 1 }); const t = vista.texto((e || { S }).S); if (t !== null) $('escrito').textContent = t; }
  function verParte(p) { $('partes').innerHTML = U.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? L.tema : `${p + 1} de ${U.partes.length} · ${U.partes[p]}`; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  let parteVista = -2; const parte = p => { if (p !== undefined && p !== parteVista) { parteVista = p; verParte(p); } };

  // ---------- Reproductor: una cola de frases ----------
  function tocar(lista, alTerminar) { cortar(); cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() { if (k >= cola.length) return acabar(); empezar(frase(cola[k])); }
  function empezar(f) {
    act = f; S0 = S; modo = 'suena'; plan = tilo.frase(f, L.frases[f.id] || [], S); reloj = { t: 0, antes: ahora(), audio: false }; if (f.sub) { ultima = { f, S0 }; $('sub').textContent = f.sub; } parte(f.p);
    const src = f.mudo || sinAudio || !conVoz() ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; const p = audio.play(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; if (act === f && modo === 'suena') fallo(); }); } estado();
  }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; nota('No se pudo cargar la voz. Sigue con los subtítulos.'); estado(); }
  audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); });
  // Si la voz terminó y a la mano le falta, el reloj sigue solo hasta que acabe.
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += (a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  /** La cámara va a donde dice el guion; en celular, además, a la mitad donde está por escribir. */
  function mirarA(e, t) { if (L.def.magia) return plan ? muestra(M.cuadro(plan, t, cual(), quieto), M.luz(plan, (e && e.S) || S, t, cual(), quieto, e && e.activa), (e && e.S) || S) : muestra(M.ventana(S.c, cual()), M.dentro(L.def, S, S.c, cual()), S); const r = e.activa || (e.punta && e.hecha && t < e.hecha.t1 + .5 ? e.hecha : null), s = plan && plan.l[(e.k === undefined ? -1 : e.k) + 1], q = s && s.t0 - t < 1.15 && !e.activa ? s : r, x = q && q.xs.length ? q.xs.reduce((a, p) => a + p[0], 0) / q.xs.length : null; aula.camara(V.camara(plan, t, quieto), x === null ? '' : x < L.def.sitios[0][0] ? 'dibujo' : 'cuenta'); }
  let previo = 0, listo = false;      // `listo`: ya va caminando a donde sigue
  function cuadro(ms) {
    if (!vivo) return; requestAnimationFrame(cuadro); if (ms - previo < 15) return; previo = ms;
    if (modo === 'suena') { const t = segundo(), e = tilo.en(t); pintar(e); mirarA(e, t); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; tilo.calla(); modo = 'hueco'; mirarA({}, plan.dur + 1); const de = plan.dur - (act.dur || 0); listo = false; hueco = (act.mudo ? .15 : Math.max(de > .4 ? .6 : .2, (act.aire === undefined ? .45 : act.aire) - de * .6)) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; pintar(tilo.en(plan.dur + .3)); const s = cola[k + 1]; if (!listo && s && hueco < .4) { listo = true; tilo.prepara(frase(s), L.frases[s] || [], S); } if (hueco <= 0) { k++; sigue(); } }
    aula.paso(ms / 1000);
  }
  function acabar() { modo = 'quieto'; act = null; tilo.termina(); pintar(); estado(); const f = luego; luego = null; if (f) f(); }
  const alFinal = (s, id) => V.planear(L.def, s, frase(id), L.frases[id] || [], { vista: cual() }).S1;
  function cortar() { if (modo === 'quieto') return; audio.pause(); tilo.calla(); if (act) S = plan.S1; for (k++; k < cola.length; k++) { const f = frase(cola[k]); if (f.sub) { ultima = { f, S0: S }; $('sub').textContent = f.sub; parte(f.p); } S = alFinal(S, cola[k]); } modo = 'quieto'; act = null; tilo.termina(); }   // deja la pizarra como habría quedado
  function saltar() { const f = luego; cortar(); luego = null; pintar(); estado(); if (f) f(); }
  let antes = ''; function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; if (modo === 'suena' && !reloj.audio) segundo(); antes = modo; modo = 'pausa'; audio.pause(); tilo.calla(); estado(); }
  function seguir() { if (modo !== 'pausa') return; modo = antes; reloj.antes = ahora(); if (reloj.audio && modo === 'suena') { const p = audio.play(); if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') fallo(); }); } estado(); }
  function repetir() { if (!ultima) return; if (modo !== 'quieto') { const i = cola.slice(0, k + 1).lastIndexOf(ultima.f.id); audio.pause(); if (i >= 0) { k = i; S = ultima.S0; return empezar(ultima.f); } } cola = [ultima.f.id]; k = 0; const vuelve = pendiente, queda = S; luego = () => { S = queda; pintar(); if (vuelve) vuelve(); }; S = ultima.S0; sigue(); }

  // ---------- Controles ----------
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', son: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', sub: '<path d="M4 6h16v12H4zM7.500 14.500h5M15 14.500h1.500M7.500 11h2M12 11h4.500"/>' };
  const ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  function boton(id, i, t, aria, pres) { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); if (pres !== undefined) b.setAttribute('aria-pressed', String(pres)); }
  function estado() {
    $('escena').classList.toggle('mirar', !ancha() && !L.def.magia && (modo === 'quieto' || modo === 'pausa')); if (modo === 'suena') aula.arrastra(0);
    const corre = modo === 'suena' || modo === 'hueco', ver = sub || mudo || sinAudio || !conVoz(); if (corre) boton('b-pausa', ico('pausa'), 'Pausar', 'Pausar'); else boton('b-pausa', ico('sigue'), 'Seguir', 'Seguir'); $('b-pausa').disabled = modo === 'quieto';
    boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); boton('b-vel', `<b>${String(vel).replace('.', ',')}×</b>`, 'Velocidad', `Velocidad ${String(vel).replace('.', ',')}. Tocar para cambiarla`); boton('b-mudo', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Con voz', 'Silenciar la voz', mudo); boton('b-sub', ico('sub'), 'Subtítulos', 'Mostrar los subtítulos', ver);
    $('b-mudo').hidden = $('b-sub').hidden = !conVoz(); $('teclas').hidden = $('mandos').hidden || !conTeclas(); $('sub').hidden = !ver; $('b-saltar').hidden = !(luego && modo !== 'quieto');
  }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir;
  $('b-vel').onclick = () => { if (modo === 'suena' && !reloj.audio) segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; audio.defaultPlaybackRate = audio.playbackRate = vel; guardar('vel', vel); estado(); };
  $('b-mudo').onclick = () => { mudo = !mudo; audio.muted = mudo; estado(); }; $('b-sub').onclick = () => { if (mudo || sinAudio) return nota('Sin voz, los subtítulos se quedan prendidos.'); sub = !sub; guardar('sub', sub ? 'si' : 'no'); estado(); };
  $('b-saltar').onclick = saltar; const alOcultar = () => { if (document.hidden) pausar(); }; document.addEventListener('visibilitychange', alOcultar);
  // En celular no entra toda la pizarra: mientras Tilo espera, se corre con el dedo.
  { const z = $('escena'); let x = null; const mira = () => !ancha() && !L.def.magia && (modo === 'quieto' || modo === 'pausa'); z.addEventListener('pointerdown', e => { if (mira()) { x = e.clientX; try { z.setPointerCapture(e.pointerId); } catch (q) { /* nada */ } } }); z.addEventListener('pointermove', e => { if (x === null) return; aula.arrastra(e.clientX - x); x = e.clientX; }); for (const q of ['pointerup', 'pointercancel']) z.addEventListener(q, () => { x = null; }); }
  const nota = t => { $('nota').textContent = t || ''; }, panel = h => { $('panel').innerHTML = h; nota(''); }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`;
  let pendiente = null; const espera = () => { pendiente = () => tilo.espera('escucha'); tilo.espera('escucha'); const q = $('panel'), f = document.activeElement; if (!f || f === document.body || raiz.contains(f)) { const b = q.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); } try { if (q.getBoundingClientRect().bottom > window.innerHeight) q.scrollIntoView({ block: 'end', behavior: quieto ? 'auto' : 'smooth' }); } catch (e) { /* nada */ } };

  // ---------- La lección ----------
  const ruta = () => { const l = []; for (const q of U.pasos) { if (q.d) l.push(...q.d); if (q.op) l.push(q.op + (q.ok || 'ns'), ...(q.antes || []), ...q.luego); if (q.busca) l.push(...q.luego); } return l; };
  function antesDe(id) { let s = inicial(); for (const q of ruta()) { if (q === id) break; s = alFinal(s, q); } return s; }
  const donde = id => U.pasos.findIndex(q => (q.d && q.d.includes(id)) || (q.luego && q.luego.includes(id)));
  function ir(p) { cortar(); luego = null; const id = U.ini[p], i = donde(id), q = U.pasos[i], l = q.d || q.luego; S = antesDe(id); pintar(); panel(''); $('mandos').hidden = false; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  const seguirCon = id => { if (op.alCambiar) op.alCambiar(id); else elegir(id); };
  function elegir(id) { cortar(); luego = null; L = LS[id]; U = L.pasos; parteVista = -2; vista = window.PizarraVista.abrir($('dib'), L.def); aula.modo(L.def); tilo = aula.leccion(L.def) || solo(); inicio(); if (!aula.actor) { const l = L; aula.traer(L.def).then(() => { if (vivo && l === L) llega(); }).catch(() => { /* sin 3D */ }); } }
  function inicio() {
    $('titulo').textContent = L.nombre; $('lecciones').hidden = IDS.length < 2; const varios = new Set(IDS.map(de).filter(Boolean).map(x => x.quien)).size > 1; $('lecciones').innerHTML = IDS.map(de).filter(Boolean).map(x => `<button type="button" data-l="${x.id}"${x.id === L.id ? ' aria-current="true"' : ''}>${varios ? `<small>${x.quien}</small>` : ''}${x.corto}</button>`).join(''); { const c = $('lecciones'), b = c.querySelector('[aria-current]'); if (b && b.offsetWidth) c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; } for (const x of $('lecciones').querySelectorAll('button')) x.onclick = () => { if (x.dataset.l !== L.id) seguirCon(x.dataset.l); };
    cortar(); luego = null; S = inicial(); pintar(); parte(-1); aula.camara({ u: 1 }, 'cuenta'); $('mandos').hidden = true; $('sub').textContent = ''; tilo.cara('calma', 'saluda'); ultima = null; estado(); const V0 = conVoz(); panel(`<p class="enun">${U.enunciado}</p>${!V0 ? btn('b-sinvoz', `Que ${nombre()} lo haga en la pizarra`) + '<p class="chico">Esta lección todavía no tiene voz: va con subtítulos.</p>' : btn('b-voz', 'Cargando la voz…') + btn('b-sinvoz', 'Ver sin sonido', 1)}`); $('dib').setAttribute('aria-label', `La pizarra donde ${nombre()} dibuja y escribe`); $('quien').textContent = nombre();
    const va = m => { mudo = m; audio.muted = m; $('mandos').hidden = false; paso(0); }; $('b-sinvoz').onclick = () => va(V0); if (!V0) return; const x = $('b-voz'); x.disabled = true; cargarVoz(bien => { delete GUIONES[L.id]; if (!x.isConnected) return; x.disabled = !bien; x.textContent = bien ? `Que ${nombre()} lo haga en la pizarra` : 'La voz no cargó'; }); x.onclick = () => va(false);
  }
  function paso(i) {
    const q = U.pasos[i], sig = () => paso(i + 1); pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); }
    if (q.btn) { panel(btn('b-ok', q.btn) + (q.aparte ? btn('b-aparte', q.aparte[0], 1) : '')); $('b-ok').onclick = sig; if (q.aparte) $('b-aparte').onclick = () => tocar(q.aparte[1], () => { panel(btn('b-ok', q.btn)); $('b-ok').onclick = sig; espera(); }); return espera(); }
    if (q.busca) return busca(q, sig);
    panel(`<p class="preg">${q.preg}</p><div class="ops">${q.ops.map((o, i) => `<button type="button" class="op${o[0] === 'ns' ? ' nose' : ''}" data-op="${o[0]}">${conTeclas() ? ICONO_TECLA(i + 1) : ''}<span>${o[1]}</span></button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const x of bs) x.onclick = () => { for (const y of bs) y.disabled = true; x.classList.add('elegida'); pendiente = null; tocar([q.op + x.dataset.op, ...(q.antes || [])], () => { const c = q.ok && $('panel').querySelector(`[data-op="${q.ok}"]`); if (c) { c.classList.remove('elegida'); c.classList.add('correcta'); c.insertAdjacentHTML('beforeend', ' ✓'); } tocar(q.luego, sig); }); }; return espera();
  }
  /** El alumno busca el valor y Tilo lo prueba en la pizarra. */
  function busca(q, sig) {
    let v = 1, hecho = false; panel(`<p class="preg">${q.preg}</p><div class="fila"><button type="button" id="menos" aria-label="Menos rapidez">−</button><output id="vv" aria-live="polite"></output><button type="button" id="mas" aria-label="Más rapidez">+</button></div>`);
    const ver = () => { $('vv').textContent = `${v} m/s`; $('menos').disabled = hecho || v <= 1; $('mas').disabled = hecho || v >= q.max; }, pon = x => { if (hecho || x < 1 || x > q.max) return; v = x; hecho = v === q.busca; ver(); pendiente = null; if (hecho) tocar(q.luego, sig); else tocar([q.t + v], espera); };
    $('menos').onclick = () => pon(v - 1); $('mas').onclick = () => pon(v + 1); ver(); return espera();
  }
  function fin() { const s = de(IDS[IDS.indexOf(L.id) + 1]); panel(`<p class="preg">${U.cierre}</p>${s ? btn('b-sig', `Siguiente: ${s.nombre}`) : op.salir ? `<a class="btn" id="b-sig" href="${op.salir.h}">${op.salir.t}</a>` : ''}${btn('b-ok', 'Verlo otra vez', 1)}`); if (s) $('b-sig').onclick = () => seguirCon(s.id); $('b-ok').onclick = inicio; tilo.cara('alegria', 'celebra'); if (op.alTerminar) op.alTerminar(L.id); }

  // En la PC, sin soltar el teclado: Espacio pausa y sigue, R (o ←) repite la frase, → salta hasta la pregunta, los números eligen y, si la lección espera un toque, Enter sigue.
  function alTeclear(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || !$('panel')) return; const f = e.target, boton = f && f.closest && f.closest('button,a,input,select,textarea,dialog'), k = String(e.key).toLowerCase(), n = +e.key;
    const hace = g => { e.preventDefault(); g(); }; if (f && f.closest && f.closest('input,select,textarea,dialog')) return;
    if (n >= 1 && n <= 9) { const b = $('panel').querySelectorAll('.op')[n - 1]; if (b && !b.disabled) hace(() => b.click()); return; }
    if (k === ' ') { if (boton && (modo === 'quieto' || !$('panel').contains(boton))) return; return modo === 'quieto' ? undefined : hace(() => $('b-pausa').click()); }
    if (k === 'r' || k === 'arrowleft') { if (!$('mandos').hidden && ultima) hace(repetir); return; }
    if (k === 'arrowright') { if (!$('b-saltar').hidden) hace(saltar); return; }
    if ((k === '-' || k === '+') && $('panel').querySelector('#mas')) return hace(() => $('panel').querySelector(k === '+' ? '#mas' : '#menos').click());
    if (k === 'enter' && !boton) { const b = $('panel').querySelector('.btn:not(:disabled)'); if (b) hace(() => b.click()); }
  }
  document.addEventListener('keydown', alTeclear);

  const aviso = () => { $('aviso').hidden = !quieto; }; $('mover').onclick = () => { quieto = false; aviso(); aula.despierta(); }; aviso();
  inicio(); requestAnimationFrame(cuadro);
  const llega = () => { tilo = aula.leccion(L.def); if (modo === 'quieto') { if (!$('mandos').hidden) tilo.espera(); else tilo.cara('calma', 'saluda'); } else if (act) { plan = tilo.frase(act, L.frases[act.id] || [], S0); } };
  { const l = L; aula.cargar(L.def).then(() => { if (vivo) return l === L ? llega() : aula.traer(L.def).then(() => vivo && llega()); }).catch(e => { if (!vivo) return; console.warn(e); $('tilo').hidden = true; aula.plana(L.def); }); }
  return {
    get def() { return L.def; }, get leccion() { return L; }, get estado() { return { modo, k, cola, frase: act && act.id, S, plan, t: reloj.t, vel, mudo, sub, sinAudio }; }, elegir, get pasos() { return U; }, ruta, antesDe, saltar, pausar, audio, aula, get tilo() { return tilo; }, frase, inicio,
    desde(id) { cortar(); luego = null; const l = ruta(), q = U.pasos.find(p => p.op && p.ops.some(o => p.op + o[0] === id)); S = antesDe(q ? q.op + q.ok : id); pintar(); $('mandos').hidden = false; tocar(l.includes(id) ? l.slice(l.indexOf(id)) : [id]); },
    cerrar() { if (!vivo) return; cortar(); vivo = false; luego = null; audio.pause(); audio.removeAttribute('src'); document.removeEventListener('visibilitychange', alOcultar); document.removeEventListener('keydown', alTeclear); for (const u of urls.values()) URL.revokeObjectURL(u); urls.clear(); aula.cerrar(); raiz.classList.remove('pizarra-l', 'en-sala'); raiz.innerHTML = ''; },
  };
}
})();
