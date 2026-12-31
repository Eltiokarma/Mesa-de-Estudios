/* La lección dentro de un mundo: un reloj, una cola de frases y las preguntas. Todo lo que se ve sale de (frase, segundo) con viaje.js.
   El reloj es la voz si la lección la trae (`conVoz` y window.VOZ3); si no, el del subtítulo. Qué lección: window.LECCION_MUNDO.
   Los pasos: { d } frases · { ops, va } pregunta · { busca } prueba un valor · { juega } suelta desde una altura · { btn, aparte } pausa · { propio } lo dice el alumno. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window[window.LECCION_MUNDO || 'LeccionEnergia'], V = window.Viaje, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x)), PRIMERO = Object.assign({}, L.inicio, L.juegaDesde ? { rElige: 0 } : {});
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, PRIMERO), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0, audio: false }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1, mudo = false, parado = false;
  const guarda = (q, v) => { try { localStorage.setItem('mundo-' + q, v); } catch (e) { /* sin almacenamiento */ } }, lee = q => { try { return localStorage.getItem('mundo-' + q); } catch (e) { return null; } }; vel = +lee('vel') || 1;
  const VEL = [.75, 1, 1.25];

  // ---------- La voz ----------
  const VOZ = window.VOZ3 || {}, audio = L.conVoz && window.Audio ? new Audio() : null, urls = new Map(); let sinAudio = !audio;
  function fuente(id) { if (!VOZ[id]) return null; if (!urls.has(id)) { const b = atob(VOZ[id]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); urls.set(id, URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }))); } return urls.get(id); }
  function fallo() { sinAudio = true; if (reloj.audio) reloj = { t: audio.currentTime || 0, antes: ahora(), audio: false }; $('nota').textContent = 'No se pudo abrir la voz. La lección sigue con los subtítulos.'; }
  if (audio) { audio.preload = 'auto'; audio.addEventListener('error', () => { if (modo === 'suena' && reloj.audio) fallo(); }); }
  const suena = () => { const p = audio.play(); if (p && p.catch) p.catch(e => { if (!e || e.name !== 'AbortError') fallo(); }); }, calla = () => { if (audio) audio.pause(); };

  // ---------- Reproductor ----------
  const conCara = (s, id) => Object.assign({}, s, { cara: L.frases[id].cara }), alFinal = (s, id) => V.planear(conCara(s, id), L.frases[id], L.HACE[id]).S1;
  function tocar(lista, alTerminar) { calla(); cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() {
    if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; const S0 = S; plan = V.planear(conCara(S, f.id), f, L.HACE[f.id]); if (f.sub) ultima = { id: f.id, S0 }; hechas = 0; reloj = { t: 0, antes: ahora(), audio: false }; modo = 'suena'; if (f.sub) { $('sub').textContent = f.sub; $('sub').hidden = false; } parte(f.p);
    const src = sinAudio || f.mudo ? null : fuente(f.id); if (src) { reloj.audio = true; audio.src = src; audio.muted = mudo; audio.defaultPlaybackRate = audio.playbackRate = vel; suena(); } mandos();
  }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  /** Si la voz terminó y a la escena le falta, el reloj sigue solo hasta que acabe. */
  function segundo() { if (reloj.audio && audio.ended) reloj = { t: Math.max(act.dur, reloj.t), antes: ahora(), audio: false }; if (reloj.audio) return reloj.t = audio.currentTime || 0; const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { calla(); if (modo !== 'quieto') { for (; k < cola.length; k++) S = alFinal(S0de(k), cola[k]); } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); } const S0de = i => (i === k && ultima && act && ultima.id === act.id ? ultima.S0 : S);
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; calla(); if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); if (reloj.audio && modo === 'suena') suena(); mandos(); }
  function repetir() { if (!ultima) return; if (modo === 'quieto') { const f = pendiente, q = S, c = corre; corre = null; S = ultima.S0; E.olvida(); return tocar([ultima.id], () => { S = q; corre = c; E.olvida(); if (f) f(); }); } calla(); k = Math.max(0, cola.lastIndexOf(ultima.id, k)); S = ultima.S0; E.olvida(); sigue(); }
  /** Con movimiento reducido los traslados y la cámara cambian de una vez, con un fundido corto. */
  let lugar = ''; const calma = s => { if (!quieto) return s; const o = Object.assign({}, s); for (const q of ['camara', 'tilo', 'mundo']) o[q] = { de: s[q].a, a: s[q].a, u: 1 }; const n = s.mundo.a + s.camara.a; if (lugar && n !== lugar && $('mundo').animate) $('mundo').animate([{ opacity: .15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); lugar = n; return o; };
  function cuadro(ms) {
    if (parado) return; requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = null;
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +((act.boca || '')[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur && !(reloj.audio && !audio.ended)) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = (act.aire === undefined ? .45 : act.aire) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); } }
    else if (modo === 'pausa') { s = V.en(plan, reloj.t).S; if (pausar.era === 'hueco') s = S; }
    if (corre && (modo === 'quieto' || corre.siempre) && modo !== 'pausa') s = corre(dt, s);
    acomoda(dt); E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos); vigila(dt);
  }

  // ---------- Pantalla ----------
  let meta = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  /** El mundo cabe en lo que deja libre la hoja de abajo; si la hoja crece, la cámara se acomoda sin salto. */
  function acomoda(dt) { const h = innerHeight, y = $('hoja').getBoundingClientRect().top, top = $('cab').getBoundingClientRect().bottom; meta = Math.max(h * .28, y - top - 4); if (!util) util = meta; util += (meta - util) * (quieto ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(meta - util) < .5) util = meta; E.medida(innerWidth, h, util, dpr, top); }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? L.tema : `${p + 1} de ${L.partes.length}`; if (p >= 0) $('titulo').textContent = L.partes[p]; else $('titulo').textContent = L.titulo; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>', son: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mudo: '<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); if ($('b-voz')) { $('b-voz').hidden = sinAudio; boton('b-voz', ico(mudo ? 'mudo' : 'son'), mudo ? 'Sin voz' : 'Voz', mudo ? 'Prender la voz' : 'Apagar la voz'); } }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; if (audio) audio.defaultPlaybackRate = audio.playbackRate = vel; guarda('vel', vel); mandos(); }; if ($('b-voz')) $('b-voz').onclick = () => { mudo = !mudo; if (audio) audio.muted = mudo; mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !parado) pausar(); });
  document.addEventListener('keydown', e => { if (parado || e.ctrlKey || e.metaKey || e.altKey || $('texto').open || /TEXTAREA|INPUT/.test(e.target.tagName)) return; const n = +e.key; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); (modo === 'pausa' ? seguir : pausar)(); } else if (e.key === 'r' || e.key === 'R') repetir(); else if (n > 0 && n < 6) { const b = $('panel').querySelectorAll('.op:not(:disabled)')[n - 1]; if (b) b.click(); } });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`, limpio = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /** Lo que la lección guarda sola: sus cuentas y lo que contestó el alumno. Nada que copiar. */
  const suyo = {}, descubriste = conSuyo => { const q = L.DESCUBRISTE, m = conSuyo ? L.PASOS.filter(p => p.id && suyo[p.id] !== undefined).map(p => [p.preg, limpio(suyo[p.id]), !p.ok || suyo[p.id] === p.ops.find(o => o[0] === p.ok)[1]]) : []; return `<div class="cuaderno"><h2>${q.titulo}</h2>${m.length ? `<dl class="mio">${m.map(([a, b, bien]) => `<div><dt>${a}</dt><dd>Tú: ${b}${bien ? '' : ' <span class="chico">(antes de verlo)</span>'}</dd></div>`).join('')}</dl>` : ''}<dl>${q.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${q.vale}</p></div>`; }, casa = () => (L.CASA ? `<div class="cuaderno casa"><h2>${L.CASA.titulo}</h2><ol>${L.CASA.pasos.map(t => `<li>${t}</li>`).join('')}</ol></div>` : '');

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : p.cuenta ? ['~haz', p.dice[p.cuenta]] : p.dice ? [p.dice[p.busca]] : p.juega ? ['js'] : []);
  const valor = (s, v) => Object.assign({}, s, L.valor ? L.valor(v) : { l: v, vel: v, ej: 10 * v * v });
  function antesDe(id) { let s = Object.assign({}, PRIMERO); for (const p of L.PASOS) for (const q of buena(p)) { if (q === id) return s; if (q === 'js') s = Object.assign({}, s, L.juegaDesde); if (p.dice && !p.cuenta) s = valor(s, p.busca); s = alFinal(s, q); } return s; }
  function ir(p) { const id = L.INICIA[p], i = L.PASOS.findIndex(q => q.d && q.d.includes(id)); corta(); corre = null; pendiente = null; S = antesDe(id); E.olvida(); panel(''); $('mandos').hidden = false; const l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); } if (q.juega) return juega(q, sig); if (q.cuenta) return cuenta(q, sig); if (q.dice) return busca(q, sig); if (q.btn) return pausa(q, sig); if (q.propio) return propio(q, sig);
    const muestra = () => { $('sub').hidden = true; }; muestra(); pendiente = muestra; const larga = q.ops.some(o => o[1].length > 17); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${/^ns?$/.test(o[0]) ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; if (q.id) suyo[q.id] = b.textContent; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); sig(); }); };
  }
  function pausa(q, sig) { const ver = () => { $('sub').hidden = true; panel(`<div class="fila">${btn('b-sig', q.btn)}${q.aparte ? btn('b-aparte', q.aparte[0], 1) : ''}</div>`); $('b-sig').onclick = () => { panel(''); pendiente = null; sig(); }; if (q.aparte) $('b-aparte').onclick = () => { const s = S; panel(''); pendiente = null; tocar(q.aparte[1], () => { S = s; ver(); pendiente = ver; }); }; }; ver(); pendiente = ver; }
  /** El alumno mueve un valor y el mundo responde con él; Tilo comenta el que deja puesto. Con `fijo`, nada corre: cada valor es una pose. */
  function busca(q, sig) {
    let v = q.van[0]; S = valor(S, v); const n = x => String(x).replace('.', ','), prob = [];
    const ver = () => { panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Valor">${q.van.map(a => `<button type="button" data-v="${a}" aria-pressed="${a === v}">${n(a)}${q.unidad === '°' ? '' : ' '}${q.unidad}</button>`).join('')}</div></div>`); for (const b of $('panel').querySelectorAll('[data-v]')) b.onclick = () => pon(+b.dataset.v); };
    const pon = x => { v = x; if (!prob.includes(x)) prob.push(x); calla(); S = valor(S, v); for (const b of $('panel').querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', String(+b.dataset.v === v)); const bien = v === q.busca; tocar([q.dice[v]], () => { if (bien) { S = Object.assign({}, S, quieto || q.fijo ? {} : { x }); corre = null; pendiente = null; suyo[q.id] = `probaste ${prob.map(n).join(', ')} ${q.unidad}, ${q.dejo || `y era ${n(v)}`}`.replace(' °', '°'); panel(''); sig(); } }); };
    let x = S.x; $('sub').hidden = true; ver(); pendiente = () => {}; if (q.fijo) return; corre = (dt, s) => { x += v * dt * vel * .8; if (x > 6.6) x = -.4; return Object.assign({}, s, quieto ? {} : { x, gira: 0 }); }; corre.siempre = true;
  }
  /** El alumno apuesta cuántas veces hay que hacer algo, el mundo lo hace esa cantidad de veces y Tilo comenta lo que salió. */
  function cuenta(q, sig) {
    let v = q.desde; const prob = [];
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas cuenta" role="group" aria-label="Cuántos"><button type="button" id="b-menos" aria-label="Uno menos">−</button><output id="cuantos" aria-live="polite"></output><button type="button" id="b-mas" aria-label="Uno más">+</button></div>${btn('b-haz', q.haz)}${btn('b-nose', 'No sé', 1)}</div>`); const pon = x => { v = Math.max(q.desde, Math.min(q.hasta, x)); $('cuantos').textContent = `${v} ${v === 1 ? q.uno : q.varios}`; $('b-menos').disabled = v === q.desde; $('b-mas').disabled = v === q.hasta; }; pon(v); $('b-menos').onclick = () => pon(v - 1); $('b-mas').onclick = () => pon(v + 1);
      $('b-haz').onclick = () => { corta(); pendiente = null; const o = L.otro(v), bien = v === q.cuenta; L.HACE['~haz'] = o.hace; L.frases['~haz'].dur = o.dur; L.frases[q.otro].sub = o.sub; if (!prob.includes(v)) prob.push(v); suyo[q.id] = `probaste ${prob.join(', ')} ${q.varios}${bien ? `, y eran ${v}` : ''}`; panel(''); tocar(['~haz', q.dice[v] || q.otro], () => { if (bien) sig(); else { ver(); pendiente = ver; } }); }; $('b-nose').onclick = () => { corta(); pendiente = null; if (!prob.length) suyo[q.id] = 'No sé'; panel(''); tocar([q.nose], sig); }; };
    ver(); pendiente = ver;
  }
  /** Lo explica él primero; recién después puede comparar con la de Tilo. Se queda en su equipo. */
  function propio(q, sig) { $('sub').hidden = true; panel(`<label class="preg" for="t-propio">${q.preg}</label><textarea id="t-propio" rows="3" maxlength="400">${limpio(suyo[q.propio + 'x'] || lee(`${L.id}-${q.propio}`) || '')}</textarea><div class="fila">${btn('b-compara', 'Comparar con la de Tilo')}${btn('b-sig', 'Seguir', 1)}</div><p id="t-luego" class="chico" hidden></p>`); $('b-compara').disabled = $('t-propio').value.trim().length < 12; $('t-propio').oninput = () => { guarda(`${L.id}-${q.propio}`, $('t-propio').value); $('b-compara').disabled = $('t-propio').value.trim().length < 12; }; $('b-compara').onclick = () => { $('t-luego').textContent = q.luego; $('t-luego').hidden = false; }; $('b-sig').onclick = () => { const t = $('t-propio').value.trim(); if (t) suyo[q.propio + 'x'] = t; mio = t; panel(''); sig(); }; pendiente = () => { $('sub').hidden = true; }; }
  let mio = '';
  /** Prueba tú: elige desde qué altura lo sueltas. Puede seguir apenas lo suelta una vez. */
  function juega(q, sig) {
    let h = 5, suelta = false, veces = 0, T = 0, va = null; const n = x => x.replace('.', ',');
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Altura de salida">${L.ALTURAS.map(a => `<button type="button" data-h="${a}" aria-pressed="${a === h}">${n(String(a))} m</button>`).join('')}</div>${btn('b-suelta', 'Suéltalo')}</div>${veces ? btn('b-sig', 'Seguir', 1) : ''}`); for (const b of $('panel').querySelectorAll('[data-h]')) b.onclick = () => { if (suelta) return; h = +b.dataset.h; for (const x of $('panel').querySelectorAll('[data-h]')) x.setAttribute('aria-pressed', String(x === b)); S = Object.assign({}, S, { t: 0 }); }; $('b-suelta').onclick = () => { if (suelta) return; suelta = true; va = L.alturaDe(h); T = va.sube ? va.fin * 2 : va.fin; S = Object.assign({}, S, { h, t: 0, mira: 'carro' }); panel(''); $('sub').hidden = false; $('sub').textContent = `Sale quieto, desde ${n(String(h))} metros.`; }; if (veces) $('b-sig').onclick = () => { corre = null; S = Object.assign({}, S, { rElige: 0 }); panel(''); sig(); }; };
    S = Object.assign({}, S, { modo: 'viaje', t: 0, h: 5, rElige: 1, rLoma: 1, techo: 0 }); ver(); pendiente = ver;
    corre = dt => { if (!suelta) { const d = h - S.h; S = Object.assign({}, S, { h: Math.abs(d) < .06 || quieto ? h : S.h + d * (1 - Math.exp(-dt * 9)), techo: 1 }); return S; } S = Object.assign({}, S, { t: Math.min(T, S.t + dt * vel * 1.15) }); if (S.t >= T) { suelta = false; veces++; const id = L.responde(h), c = corre; corre = null; pendiente = null; tocar([id], () => { corre = c; ver(); pendiente = ver; }); } return S; };
  }
  function fin() { $('sub').hidden = true; panel(`${descubriste(true)}${mio ? `<div class="cuaderno"><h2>Tu explicación</h2><p>${limpio(mio)}</p></div>` : ''}${casa()}${btn('b-otra', 'Verlo otra vez', 1)}`); pendiente = () => { $('sub').hidden = true; }; $('b-otra').onclick = inicio; }
  function inicio() { corta(); corre = null; pendiente = null; S = Object.assign({}, PRIMERO); if (E) E.olvida(); parte(-1); $('sub').hidden = true; $('mandos').hidden = true; panel(`<p class="enun">${L.enunciado}</p>${btn('b-va', E ? 'Empezar' : 'Preparando el mundo…')}${sinAudio ? '<p class="chico">Va con subtítulos, todavía sin voz.</p>' : ''}`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.map((t, i) => `<h3>${t}</h3><p>${L.PASOS.flatMap(p => p.d || []).map(id => L.frases[id]).filter(f => f.p === i && f.sub).map(f => f.sub).join(' ')}</p>`).join('') + descubriste(false);
  function aviso() { $('nota').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  /** Sin 3D: la misma lección y la misma voz en la pizarra de siempre, si la tiene; si no, en texto. */
  const enTexto = () => { $('b-va').remove(); $('nota').textContent = 'Este equipo no pudo abrir el mundo en 3D. Aquí está la lección en texto.'; const d = document.createElement('div'); d.innerHTML = $('t-cuerpo').innerHTML; $('panel').append(d); };
  const trae = u => new Promise((si, no) => { const s = document.createElement('script'); s.src = u; s.onload = si; s.onerror = no; document.body.append(s); });
  async function sin3D(e) {
    console.warn(e); document.body.classList.add('lista'); const r = window.RESPALDO; if (!r) return enTexto();
    try {
      for (const u of r.guiones) await trae(u); await new Promise((si, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = r.css; c.onload = si; c.onerror = no; document.head.append(c); });
      for (const q of document.querySelectorAll('link[href="estilos.css"]')) q.disabled = true; for (const id of ['mundo', 'velo', 'cab', 'hoja', 'texto']) $(id).remove(); E = null; parado = true;
      const c = document.createElement('main'); document.body.append(c); window.LectorPizarra.abrir(c, { id: L.respaldo, base: 'app/pizarra/', personajes: 'app/personajes/', voz: () => (sinAudio ? null : 'voz.js'), quieto: () => quieto, salir() {} });
    } catch (x) { console.warn(x); if ($('b-va')) enTexto(); }
  }
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; }, aula: 'app/sala/aula/' };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.Escenario3D.abrir(op); e.medida(innerWidth, innerHeight, innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('lista'); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.Muestra3D = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, get escenario() { return E; } };
})();
