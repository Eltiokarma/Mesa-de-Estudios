/* «Dos comas» en la página: un reloj, una cola de frases, la nota que se toca, las preguntas y los ejercicios. Sale del lector de herramientas/teoria-mundos.
   El reloj es la voz de Iris, si la página la trae (window.VOZ3, docs/pizarra-viva.md, «Dónde va la voz»); si no, corre solo con los mismos tiempos y van los subtítulos. Todo lo que se ve sale de (frase, segundo) con viaje.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window.LeccionComas, V = window.Viaje, M = window.MotorComas, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x)), VEL = [.75, 1, 1.25];
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, L.inicio), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1, mudo = false, suelto = [], toca = null;
  try { vel = +localStorage.getItem('dos-comas-vel') || 1; } catch (e) { /* sin almacenamiento */ }

  // ---------- La voz ----------
  // Cada frase va con el nombre de la lección delante: las de Tilo también se llaman «a1» o «b2» y comparten la misma lista.
  const VOZ = window.VOZ3 || {}, clave = id => 'comas-' + id, audio = window.Audio && VOZ[clave('a1')] ? new window.Audio() : null, urls = new Map(), lienzo = $('mundo'); let sinAudio = !audio;
  function fuente(id) { const q = VOZ[clave(id)]; if (!q) return null; if (!urls.has(id)) { const b = atob(q), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(id, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(id); }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; $('aviso').textContent = 'No se pudo abrir la voz. La lección sigue con los subtítulos.'; mandos(); }
  if (audio) { audio.preload = 'auto'; audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); }); audio.addEventListener('timeupdate', () => { if (!lienzo.isConnected) audio.pause(); }); }      // si sales de la lección, se calla
  const suena = () => { const p = audio.play(); if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') fallo(); }); }, silencio = () => { if (audio) audio.pause(); };

  // ---------- Reproductor ----------
  const planea = (s, id) => V.planear(Object.assign({}, s, { cara: L.frases[id].cara }), L.frases[id], L.HACE[id]);
  function tocar(lista, fin) { silencio(); cola = lista.slice(); k = 0; luego = fin || null; sigue(); }
  function sigue() { if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; plan = planea(S, f.id); ultima = { id: f.id, S0: S }; hechas = 0; reloj = { t: 0, antes: ahora(), audio: false }; modo = 'suena'; $('sub').textContent = f.sub; $('sub').hidden = false; parte(f.p);
    const src = sinAudio ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; suena(); } mandos(); }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  /** Si la voz terminó y a la escena le falta, el reloj sigue solo hasta que acabe. */
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { silencio(); if (modo !== 'quieto') { let s = act && ultima ? ultima.S0 : S; for (; k < cola.length; k++) s = planea(s, cola[k]).S1; S = s; } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); }
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; silencio(); if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); if (reloj.audio && modo === 'suena') suena(); mandos(); }
  function repetir() { if (!ultima || corre) return; if (modo === 'quieto') { const f = pendiente, q = S; S = ultima.S0; return tocar([ultima.id], () => { S = q; if (f) f(); }); } silencio(); S = ultima.S0; sigue(); }
  const calma = s => (quieto ? Object.assign({}, s, { camara: V.quieta(s.camara.a), tilo: V.quieta(s.tilo.a) }) : s);
  function cuadro(ms) {
    requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = suelto; suelto = [];
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +(act.boca[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = act.aire / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); s = modo === 'suena' ? plan.S0 : S; } }
    else if (modo === 'pausa') s = pausar.era === 'hueco' ? S : V.en(plan, reloj.t).S;
    else if (corre) { corre(dt); s = S; }
    acomoda(dt); papel(s); $('velo').style.opacity = s.corte > .01 ? s.corte : ''; E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos, modo === 'quieto' || modo === 'pausa'); vigila(dt);
  }

  // ---------- La nota ----------
  let visto = '';
  function papel(s) {
    const q = [s.caso, s.c1 > .5, s.c2 > .5, s.quitada > .5, s.nota > .5, s.brilla, s.cuenta, !!toca].join('|'); if (q === visto) return; visto = q; const P = $('papel'), c = L.CASOS[s.caso]; P.hidden = s.nota <= .5; if (P.hidden) return;
    const coma = (i, si) => (s.quitada > .5 ? '' : toca ? `<button type="button" class="coma${si ? '' : ' no'}" data-c="${i}" aria-pressed="${si}" aria-label="Coma después de «${(i ? c.que : c.antes).split(' ').pop()}»">,</button>` : `<span class="coma${si ? '' : ' no'}${s.brilla === 'comas' ? ' luz' : ''}">${si ? ',' : ''}</span>`), foco = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.c;
    P.innerHTML = `${c.antes}${coma(0, s.c1 > .5)} <span class="que${s.brilla === 'que' ? ' luz' : ''}${s.quitada > .5 ? ' fuera' : ''}">${c.que}</span>${coma(1, s.c2 > .5)} ${c.resto}.<output>${s.cuenta >= 0 ? `${s.caso ? 'Salen' : 'Suben'} ${s.cuenta}` : ''}</output>`;
    if (toca) { for (const b of P.querySelectorAll('button')) b.onclick = () => toca(+b.dataset.c); if (foco) { const b = P.querySelector(`[data-c="${foco}"]`); if (b) b.focus(); } }
  }

  // ---------- Pantalla ----------
  let meta = 0, techo = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  function acomoda(dt) { const h = innerHeight, pc = innerWidth >= 900, y = $('hoja').getBoundingClientRect().top, P = $('papel'), top = pc ? 0 : (P.hidden ? $('cab') : P).getBoundingClientRect().bottom; if (pc && document.body.classList.contains('practica')) meta = h; else meta = Math.max(h * (pc ? .52 : .3), y - top - 4); if (!util) { util = meta; techo = top; } const a = quieto ? 1 : 1 - Math.exp(-dt * 7); util += (meta - util) * a; techo += (top - techo) * a; if (Math.abs(meta - util) < .5) util = meta; E.medida(innerWidth, h, util, dpr, techo); }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? 'Lenguaje' : `${p + 1} de ${L.partes.length}`; $('titulo').textContent = p < 0 ? L.titulo : L.partes[p]; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>', son: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); $('b-voz').hidden = sinAudio; boton('b-voz', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Voz', mudo ? 'Prender la voz' : 'Apagar la voz'); }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; if (audio) audio.defaultPlaybackRate = audio.playbackRate = vel; try { localStorage.setItem('dos-comas-vel', vel); } catch (e) { /* sin almacenamiento */ } mandos(); };
  $('b-voz').onclick = () => { mudo = !mudo; if (audio) audio.muted = mudo; mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`, calla = () => { $('sub').hidden = true; };
  const cuaderno = () => `<div class="cuaderno"><h2>${L.CUADERNO.titulo}</h2><dl>${L.CUADERNO.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="prueba">${L.CUADERNO.prueba}</p><p>${L.CUADERNO.vale}</p><p>${L.CUADERNO.tuya}</p></div>`;

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : p.practica ? [] : ['=' + p.juega]);
  const dejado = (s, v) => Object.assign({}, s, { c1: +v[0], c2: +v[1], viaje: v, t: L.fin(s.caso, v), cuenta: (L.van(s.caso, +v[0], +v[1]) || []).length });
  function antesDe(id) { let s = Object.assign({}, L.inicio); for (const p of L.PASOS) for (const q of buena(p)) { if (q === id) return s; if (q[0] === '=') { const c = L.CASOS[p.juega]; s = planea(dejado(s, c.quiere), c.respuestas[c.quiere]).S1; } else s = planea(s, q).S1; } return s; }
  function limpia() { corta(); corre = null; pendiente = null; toca = null; panel(''); document.body.classList.remove('practica'); }
  function ir(p) { limpia(); $('mandos').hidden = false; const id = L.INICIA[p]; S = antesDe(id); if (!id) return paso(L.PASOS.length - 1); const i = L.PASOS.findIndex(q => q.d && q.d.includes(id)), l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; toca = null; if (!q) return; if (q.d) { panel(''); return tocar(q.d, sig); } if (q.practica) return practica(0, []); if (q.juega !== undefined) return juega(q, sig);
    calla(); pendiente = calla; const larga = q.ops.some(o => o[1].length > 20); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${o[0] === 'n' ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); sig(); }); };
  }
  /** «Prueba tú»: las comas de la nota se tocan y la faja cumple lo que quede escrito. */
  function juega(q, sig) {
    const c = L.CASOS[q.juega]; let logro = false, vuelve = false, anda = false, meta1 = S.c1, meta2 = S.c2; const ritmo = v => (v === '00' ? 1.7 : 1.35);
    const mueve = dt => { const z = quieto ? 9 : dt / .55, va = (a, b) => a + lim(b - a, -z, z); S = Object.assign({}, S, { c1: va(S.c1, meta1), c2: va(S.c2, meta2), t: vuelve ? Math.max(0, S.t - dt * L.fin(S.caso, S.viaje) / .5) : S.t }); if (S.t === 0) { vuelve = false; S.viaje = L.clave(meta1, meta2); } };
    const listo = () => { calla(); pendiente = listo; toca = i => { corta(); if (i) meta2 = 1 - meta2; else meta1 = 1 - meta1; vuelve = true; S = Object.assign({}, S, { cuenta: -1, brilla: 'comas', senala: null, mira: 'nota' }); listo(); }; corre = mueve; panel(`<p class="preg">${q.preg}</p><div class="fila">${btn('b-faja', 'Encender la faja')}${logro ? btn('b-sigue', 'Seguir', 1) : ''}</div>`); $('b-faja').onclick = enciende; if (logro) $('b-sigue').onclick = () => { toca = null; corre = null; S = planea(dejado(Object.assign({}, S), c.quiere), c.respuestas[c.quiere]).S1; panel(''); sig(); }; };
    function enciende() {
      corta(); const v = L.clave(meta1, meta2); toca = null; $('b-faja').disabled = true; if ($('b-sigue')) $('b-sigue').disabled = true; S = Object.assign({}, S, { cuenta: -1, senala: null, mira: 'caja' }); vuelve = true; anda = false;
      corre = dt => { if (!anda) { mueve(dt); if (vuelve || S.c1 !== meta1 || S.c2 !== meta2) return; anda = true; } const f = L.fin(S.caso, v); S = Object.assign({}, S, { t: Math.min(f, S.t + dt * ritmo(v)) }); if (S.t < f) return; corre = null; S = dejado(S, v); if (!L.van(S.caso, meta1, meta2)) S.cuenta = -1; if (v === c.quiere) logro = true; tocar([c.respuestas[v]], listo); };
    }
    listo();
  }
  /** Los dibujos de cada ejercicio: azul claro, los que cumplen; con aro, de los que habla la oración. */
  const FIG = { bus: '<rect x="3" y="7" width="26" height="15" rx="3"/><path d="M3 14h26M11 7v7M20 7v7"/><circle cx="10" cy="23" r="2.500"/><circle cx="22" cy="23" r="2.500"/>', polo: '<path d="M11 6l5 3 5-3 8 5-3 5-3-1v11H9V15l-3 1-3-5z"/>', carpeta: '<path d="M4 13h24M7 13v13M25 13v13M9 13l2-7h10l2 7"/>', persona: '<circle cx="16" cy="10" r="4.500"/><path d="M7 27c0-7 4-10 9-10s9 3 9 10z"/>', sol: '<circle cx="16" cy="16" r="6"/><path d="M16 4v3M16 25v3M4 16h3M25 16h3M8 8l2 2M22 22l2 2M8 24l2-2M22 10l2-2"/>', calle: '<path d="M11 5L5 27h22L21 5zM16 8v4M16 15v4M16 22v3"/>', perro: '<path d="M6 13l3-6 4 3h7l5 4v4h-4l-1 8h-3v-6h-6v6H8v-9z"/>' };
  function figuras(e) { const r = M.lee({ antes: e.nota[0], que: e.nota[1], resto: e.nota[2], comas: e.comas.map(Boolean) }, e.cosas); return `<div class="figs" role="img" aria-label="La oración habla de ${r.van.length} de ${e.cosas.length}">${e.cosas.map((v, i) => `<svg viewBox="-3 -3 38 38" width="40" height="40" aria-hidden="true"><g fill="${v ? '#a9cdf0' : '#fff'}" stroke="#241c38" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round">${FIG[e.figura]}</g>${r.van.includes(i) ? '<rect x="-1.500" y="-1.500" width="35" height="35" rx="9" fill="none" stroke="#1c62a8" stroke-width="2.600"/>' : ''}</svg>`).join('')}</div><small>Con fondo celeste: ${e.cumple}. Con recuadro: ${e.cosas.length === 1 ? 'de quién habla' : 'de cuáles habla'} la oración.</small>`; }
  function practica(n, bien) {
    document.body.classList.add('practica'); parte(5); calla(); corre = null; toca = null; ultima = null; S = Object.assign({}, S, { nota: 0, cuenta: -1, brilla: '', senala: null, mira: 'alumno', cara: 'curioso', camara: V.quieta('lugar'), tilo: V.quieta('disco') }); const e = L.EJERCICIOS[n]; if (!e) return fin(bien);
    let primera = true, abierto = true; const ops = [...e.ops.map((o, i) => [i, o[0]]), ['n', 'No sé']]; panel(`<div class="ejer"><p class="cuenta">Ejercicio ${n + 1} de ${L.EJERCICIOS.length}</p><p class="texto">${e.texto}</p><p class="preg">${e.preg}</p><div class="ops larga">${ops.map(([i, t]) => `<button type="button" class="op${i === 'n' ? ' nose' : ''}" data-op="${i}">${t}</button>`).join('')}</div><div id="e-dice" aria-live="polite"></div></div>`); $('hoja').scrollTop = 0;
    for (const b of $('panel').querySelectorAll('.op')) b.onclick = () => {
      if (!abierto) return; const i = b.dataset.op, si = +i === e.ok; suelto = [{ gesto: si ? 'asiente' : 'abre', lado: 'I' }]; S = Object.assign({}, S, { cara: si ? 'alegria' : 'piensa' });
      if (si || i === 'n') { abierto = false; if (si && primera) bien = [...bien, e.id]; const ok = $('panel').querySelector(`[data-op="${e.ok}"]`); ok.classList.add('correcta'); for (const x of $('panel').querySelectorAll('.op')) x.disabled = true; $('e-dice').innerHTML = `<p class="dice"><b>${si ? 'Sí' : 'Es esta'}: ${e.ops[e.ok][0].replace(/\.$/, '')}.</b> ${e.ops[e.ok][1]}</p>${figuras(e)}<div style="margin-top:14px">${btn('b-mas', n + 1 < L.EJERCICIOS.length ? 'Siguiente' : 'Terminar')}</div>`; $('b-mas').onclick = () => practica(n + 1, bien); $('b-mas').scrollIntoView({ block: 'nearest' }); }
      else { primera = false; b.classList.add('probada'); b.disabled = true; $('e-dice').innerHTML = `<p class="dice">${e.ops[i][1]} <b>Prueba con otra.</b></p>`; $('e-dice').scrollIntoView({ block: 'nearest' }); }
    };
  }
  function fin(bien) { const n = L.EJERCICIOS.length; panel(`<p class="preg">A la primera: ${bien.length} de ${n}.</p>${bien.length < n ? '<p class="chico">En los otros, haz la prueba de quitar la parte con «que».</p>' : ''}${cuaderno()}<div class="fila">${btn('b-otra', 'Practicar otra vez')}${btn('b-ini', 'Ver la lección desde el inicio', 1)}</div>`); $('hoja').scrollTop = 0; $('b-otra').onclick = () => practica(0, []); $('b-ini').onclick = inicio; }
  function inicio() { limpia(); S = Object.assign({}, L.inicio); parte(-1); calla(); $('mandos').hidden = true; panel(`<p class="enun">Elena quiere mandar dos cajas y su nota manda seis. Iris te muestra qué dicen las comas, tú las mueves y ves qué pasa.</p>${btn('b-va', E ? 'Empezar' : 'Preparando el depósito…')}<p class="chico">${sinAudio ? 'Va con subtítulos, sin voz.' : 'Iris te habla. También van los subtítulos.'}</p>`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.slice(0, 5).map((t, i) => `<h3>${t}</h3><p>${Object.values(L.frases).filter(f => f.p === i && L.PASOS.some(p => p.d && p.d.includes(f.id))).map(f => f.sub).join(' ')}</p>`).join('') + cuaderno();
  function aviso() { $('aviso').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  const sin3D = e => { console.warn(e); document.body.classList.add('lista'); $('aviso').textContent = 'Este equipo no pudo abrir el depósito en 3D. Aquí está la lección en texto, y los ejercicios.'; const a = document.createElement('div'); a.innerHTML = $('t-cuerpo').innerHTML; $('panel').innerHTML = btn('b-ej', 'Ir a los ejercicios'); $('panel').append(a); $('b-ej').onclick = () => practica(0, []); };
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; } };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.EscenaComas.abrir(op); e.medida(innerWidth, innerHeight, innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('lista'); setTimeout(() => document.body.classList.add('corre'), 700); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.DosComas = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, practica, get escena() { return E; } };
})();
