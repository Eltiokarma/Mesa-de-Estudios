/* Una lección que Tilo hace en la pizarra. Hay un solo reloj, el de la voz: de él salen el trazo, la mano, la boca y la mirada, así que pausar, repetir
   o cambiar la velocidad los mueve juntos. Sin sonido corre el mismo reloj, con los subtítulos prendidos. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window.LeccionRampa, V = window.PizarraViva, G = window.GUION, PAL = window.PALABRAS || {}, U = window.PASOS;
  const FR = {}; for (const f of G.frases) FR[f.id] = Object.assign({ palabras: PAL[f.id] }, f); const frase = id => FR[id] || (FR[id] = { id, dur: 0, sub: '', mudo: true });
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); const ancha = () => !!(window.matchMedia && matchMedia('(min-width:900px)').matches);
  const guardar = (k, v) => { try { localStorage.setItem('pizarra-' + k, v); } catch (e) { /* sin almacenamiento */ } }, leer = (k, d) => { try { return localStorage.getItem('pizarra-' + k) || d; } catch (e) { return d; } }, ahora = () => performance.now() / 1000;
  const inicial = () => ({ V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])) });
  const vista = window.PizarraVista.abrir($('dib'), L.def), aula = window.Escenario.abrir(L.def, { quieto: () => quieto, ancha });
  // Si el equipo no puede con el 3D, la pizarra se hace igual, sin Tilo.
  let tilo = (() => { let P = null, S = null; return { frase: (f, a, S0) => (P = V.planear(L.def, S = S0, f, a)), en: t => { const e = P ? V.en(P, t, quieto) : { S, activa: null, punta: null }; S = e.S; return e; }, prepara() {}, calla() {}, termina() {}, espera() {}, cara() {} }; })();

  const audio = new Audio(); audio.preload = 'auto'; const VEL = [0.75, 1, 1.25], VOZ = window.VOZ3 = window.VOZ3 || {}, urls = new Map();
  let vel = +leer('vel', '1') || 1, sub = leer('sub', 'no') === 'si', mudo = false, sinAudio = false, S = inicial(), S0 = S, plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hueco = 0;
  function fuente(id) { if (!VOZ[id]) return null; if (!urls.has(id)) { const b = atob(VOZ[id]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(id, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(id); }
  function cargarVoz(listo) { if (VOZ.k1) return listo(true); const s = document.createElement('script'); s.src = 'voz.js'; s.onload = () => listo(!!VOZ.k1); s.onerror = () => listo(false); document.body.appendChild(s); }

  function pintar(e) { vista.pinta(e || { S, activa: null }); if (!e) aula.camara({ de: S.c, a: S.c, u: 1 }); const t = vista.texto((e || { S }).S); if (t !== null) $('escrito').textContent = t; }
  function verParte(p) { $('partes').innerHTML = U.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? 'Trabajo y energía' : `${p + 1} de ${U.partes.length} · ${U.partes[p]}`; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  let parteVista = -2; const parte = p => { if (p !== undefined && p !== parteVista) { parteVista = p; verParte(p); } };

  // ---------- Reproductor: una cola de frases ----------
  function tocar(lista, alTerminar) { cortar(); cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() { if (k >= cola.length) return acabar(); empezar(frase(cola[k])); }
  function empezar(f) {
    act = f; S0 = S; modo = 'suena'; plan = tilo.frase(f, L.frases[f.id] || [], S); reloj = { t: 0, antes: ahora(), audio: false }; if (f.sub) { ultima = { f, S0 }; $('sub').textContent = f.sub; } parte(f.p);
    const src = f.mudo || sinAudio ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; const p = audio.play(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; if (act === f && modo === 'suena') fallo(); }); } estado();
  }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; nota('No se pudo cargar la voz. Sigue con los subtítulos.'); estado(); }
  audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); });
  // Si la voz terminó y a la mano le falta, el reloj sigue solo hasta que acabe.
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += (a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  /** La cámara va a donde dice el guion; en celular, además, a la mitad donde está por escribir. */
  function mirarA(e, t) { const r = e.activa || (e.punta && e.hecha && t < e.hecha.t1 + .5 ? e.hecha : null), s = plan && plan.l[(e.k === undefined ? -1 : e.k) + 1], q = s && s.t0 - t < 1.15 && !e.activa ? s : r, x = q && q.xs.length ? q.xs.reduce((a, p) => a + p[0], 0) / q.xs.length : null; aula.camara(V.camara(plan, t, quieto), x === null ? '' : x < L.def.sitios[0][0] ? 'dibujo' : 'cuenta'); }
  let previo = 0, listo = false;      // `listo`: ya va caminando a donde sigue
  function cuadro(ms) {
    requestAnimationFrame(cuadro); if (ms - previo < 15) return; previo = ms;
    if (modo === 'suena') { const t = segundo(), e = tilo.en(t); pintar(e); mirarA(e, t); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; tilo.calla(); modo = 'hueco'; mirarA({}, plan.dur + 1); const de = plan.dur - (act.dur || 0); listo = false; hueco = (act.mudo ? .15 : Math.max(de > .4 ? .6 : .2, (act.aire === undefined ? .45 : act.aire) - de * .6)) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; pintar(tilo.en(plan.dur + .3)); const s = cola[k + 1]; if (!listo && s && hueco < .4) { listo = true; tilo.prepara(frase(s), L.frases[s] || [], S); } if (hueco <= 0) { k++; sigue(); } }
    aula.paso(ms / 1000);
  }
  function acabar() { modo = 'quieto'; act = null; tilo.termina(); pintar(); estado(); const f = luego; luego = null; if (f) f(); }
  const alFinal = (s, id) => V.planear(L.def, s, frase(id), L.frases[id] || []).S1;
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
    $('escena').classList.toggle('mirar', !ancha() && (modo === 'quieto' || modo === 'pausa')); if (modo === 'suena') aula.arrastra(0);
    const corre = modo === 'suena' || modo === 'hueco', ver = sub || mudo || sinAudio; if (corre) boton('b-pausa', ico('pausa'), 'Pausar', 'Pausar'); else boton('b-pausa', ico('sigue'), 'Seguir', 'Seguir'); $('b-pausa').disabled = modo === 'quieto';
    boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); boton('b-vel', `<b>${String(vel).replace('.', ',')}×</b>`, 'Velocidad', `Velocidad ${String(vel).replace('.', ',')}. Tocar para cambiarla`); boton('b-mudo', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Con voz', 'Silenciar la voz', mudo); boton('b-sub', ico('sub'), 'Subtítulos', 'Mostrar los subtítulos', ver);
    $('sub').hidden = !ver || !$('sub').textContent; $('b-saltar').hidden = !(luego && modo !== 'quieto');
  }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir;
  $('b-vel').onclick = () => { if (modo === 'suena' && !reloj.audio) segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; audio.defaultPlaybackRate = audio.playbackRate = vel; guardar('vel', vel); estado(); };
  $('b-mudo').onclick = () => { mudo = !mudo; audio.muted = mudo; estado(); }; $('b-sub').onclick = () => { if (mudo || sinAudio) return nota('Sin voz, los subtítulos se quedan prendidos.'); sub = !sub; guardar('sub', sub ? 'si' : 'no'); estado(); };
  $('b-saltar').onclick = saltar; document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  // En celular no entra toda la pizarra: mientras Tilo espera, se corre con el dedo.
  { const z = $('escena'); let x = null; const mira = () => !ancha() && (modo === 'quieto' || modo === 'pausa'); z.addEventListener('pointerdown', e => { if (mira()) { x = e.clientX; try { z.setPointerCapture(e.pointerId); } catch (q) { /* nada */ } } }); z.addEventListener('pointermove', e => { if (x === null) return; aula.arrastra(e.clientX - x); x = e.clientX; }); for (const q of ['pointerup', 'pointercancel']) z.addEventListener(q, () => { x = null; }); }
  const nota = t => { $('nota').textContent = t || ''; }, panel = h => { $('panel').innerHTML = h; nota(''); }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`;
  let pendiente = null; const espera = () => { pendiente = () => tilo.espera('escucha'); tilo.espera('escucha'); const q = $('panel'); try { if (q.getBoundingClientRect().bottom > window.innerHeight) q.scrollIntoView({ block: 'end', behavior: quieto ? 'auto' : 'smooth' }); } catch (e) { /* nada */ } };

  // ---------- La lección ----------
  const ruta = () => { const l = []; for (const q of U.pasos) { if (q.d) l.push(...q.d); if (q.op) l.push(q.op + q.ok, ...q.luego); } return l; };
  function antesDe(id) { let s = inicial(); for (const q of ruta()) { if (q === id) break; s = alFinal(s, q); } return s; }
  const donde = id => U.pasos.findIndex(q => (q.d && q.d.includes(id)) || (q.luego && q.luego.includes(id)));
  function ir(p) { cortar(); luego = null; const id = U.ini[p], i = donde(id), q = U.pasos[i], l = q.d || q.luego; S = antesDe(id); pintar(); panel(''); $('mandos').hidden = false; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function inicio() {
    cortar(); luego = null; S = inicial(); pintar(); parte(-1); aula.camara({ u: 1 }, 'cuenta'); $('mandos').hidden = true; $('sub').textContent = ''; tilo.cara('calma', 'saluda'); ultima = null; estado(); panel(`<p class="enun">${U.enunciado}</p>${btn('b-voz', 'Cargando la voz…')}${btn('b-sinvoz', 'Ver sin sonido', 1)}`);
    const va = m => { mudo = m; audio.muted = m; $('mandos').hidden = false; paso(0); }, x = $('b-voz'); x.disabled = true; cargarVoz(bien => { if (!x.isConnected) return; x.disabled = !bien; x.textContent = bien ? 'Que Tilo lo haga en la pizarra' : 'La voz no cargó'; }); x.onclick = () => va(false); $('b-sinvoz').onclick = () => va(true);
  }
  function paso(i) {
    const q = U.pasos[i], sig = () => paso(i + 1); pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); }
    if (q.btn) { panel(btn('b-ok', q.btn)); $('b-ok').onclick = sig; return espera(); }
    panel(`<p class="preg">${q.preg}</p><div class="ops">${q.ops.map(o => `<button type="button" class="op${o[0] === 'ns' ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const x of bs) x.onclick = () => { for (const y of bs) y.disabled = true; x.classList.add('elegida'); pendiente = null; tocar([q.op + x.dataset.op], () => { const c = $('panel').querySelector(`[data-op="${q.ok}"]`); if (c) { c.classList.remove('elegida'); c.classList.add('correcta'); c.insertAdjacentHTML('beforeend', ' ✓'); } tocar(q.luego, sig); }); }; return espera();
  }
  function fin() { panel(`<p class="preg">${U.cierre}</p>${btn('b-ok', 'Verlo otra vez', 1)}`); $('b-ok').onclick = inicio; tilo.cara('alegria', 'celebra'); }

  window.Muestra = { get def() { return L.def; }, get estado() { return { modo, k, cola, frase: act && act.id, S, plan, t: reloj.t, vel, mudo, sub, sinAudio }; }, desde(id) { cortar(); luego = null; const l = ruta(), q = U.pasos.find(p => p.op && p.ops.some(o => p.op + o[0] === id)); S = antesDe(q ? q.op + q.ok : id); pintar(); $('mandos').hidden = false; tocar(l.includes(id) ? l.slice(l.indexOf(id)) : [id]); }, ruta, antesDe, saltar, audio, aula, get tilo() { return tilo; }, frase, inicio };
  const aviso = () => { $('aviso').hidden = !quieto; }; $('mover').onclick = () => { quieto = false; aviso(); aula.despierta(); }; aviso();
  inicio(); requestAnimationFrame(cuadro);
  aula.cargar().then(d => { tilo = d; if (modo === 'quieto') { if (!$('mandos').hidden) tilo.espera(); else tilo.cara('calma', 'saluda'); } else if (act) { plan = tilo.frase(act, L.frases[act.id] || [], S0); } }).catch(e => { console.warn(e); $('tilo').hidden = true; });
})();
