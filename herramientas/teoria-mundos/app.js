/* La lección dentro de un mundo: un reloj, una cola de frases y las preguntas. El reloj todavía es el del subtítulo; cuando haya grabación,
   `segundo()` lee el del audio y no cambia nada más. Todo lo que se ve sale de (frase, segundo) con viaje.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), L = window.LeccionEnergia, V = window.Viaje, ahora = () => performance.now() / 1000, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  let quieto = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), E = null, S = Object.assign({}, L.inicio, { rElige: 0 }), plan = null, cola = [], k = 0, act = null, modo = 'quieto', luego = null, ultima = null, reloj = { t: 0, antes: 0 }, hechas = 0, hueco = 0, previo = 0, util = 0, vel = 1;
  const guarda = (q, v) => { try { localStorage.setItem('mundo-' + q, v); } catch (e) { /* sin almacenamiento */ } }; try { vel = +localStorage.getItem('mundo-vel') || 1; } catch (e) { /* sin almacenamiento */ }
  const VEL = [.75, 1, 1.25];

  // ---------- Reproductor ----------
  const alFinal = (s, id) => V.planear(Object.assign({}, s, { cara: L.frases[id].cara }), L.frases[id], L.HACE[id]).S1;
  function tocar(lista, alTerminar) { cola = lista.slice(); k = 0; luego = alTerminar || null; sigue(); }
  function sigue() { if (k >= cola.length) return acabar(); const f = L.frases[cola[k]]; act = f; const S0 = Object.assign({}, S, { cara: f.cara }); plan = V.planear(S0, f, L.HACE[f.id]); ultima = { id: f.id, S0: S }; hechas = 0; reloj = { t: 0, antes: ahora() }; modo = 'suena'; $('sub').textContent = f.sub; $('sub').hidden = false; parte(f.p); mandos(); }
  function acabar() { modo = 'quieto'; act = null; if (E) E.hablar(null); const f = luego; luego = null; mandos(); if (f) f(); }
  function segundo() { const a = ahora(); reloj.t += Math.min(.25, a - reloj.antes) * vel; reloj.antes = a; return reloj.t; }
  function corta() { if (modo !== 'quieto') { for (; k < cola.length; k++) S = alFinal(S0de(k), cola[k]); } modo = 'quieto'; act = null; plan = null; luego = null; if (E) E.hablar(null); } const S0de = i => (i === k && ultima && act ? ultima.S0 : S);
  function pausar() { if (modo !== 'suena' && modo !== 'hueco') return; pausar.era = modo; modo = 'pausa'; if (E) E.hablar(null); mandos(); }
  function seguir() { if (modo !== 'pausa') return; modo = pausar.era; reloj.antes = ahora(); mandos(); }
  function repetir() { if (!ultima) return; if (modo === 'quieto') { const f = pendiente, q = S; S = ultima.S0; E.olvida(); return tocar([ultima.id], () => { S = q; if (f) f(); }); } k = cola.lastIndexOf(ultima.id, k); S = ultima.S0; E.olvida(); sigue(); }
  /** Con movimiento reducido los traslados y la cámara cambian de una vez. */
  const calma = s => { if (!quieto) return s; const o = Object.assign({}, s); for (const q of ['camara', 'tilo', 'mundo']) o[q] = { de: s[q].a, a: s[q].a, u: 1 }; return o; };
  function cuadro(ms) {
    requestAnimationFrame(cuadro); if (!E || ms - previo < 14) return; const dt = lim((ms - previo) / 1000, 0, .1); previo = ms; let s = S, gestos = null;
    if (modo === 'suena') { const t = segundo(), e = V.en(plan, t); s = e.S; if (e.hecho > hechas) { gestos = plan.l.slice(hechas, e.hecho); hechas = e.hecho; } E.hablar(t < act.dur ? +(act.boca[Math.floor(t / .04)] || 0) : null); if (t >= plan.dur) { S = plan.S1; s = S; E.hablar(null); modo = 'hueco'; hueco = (act.aire === undefined ? .45 : act.aire) / vel; reloj.antes = ahora(); } }
    else if (modo === 'hueco') { const a = ahora(); hueco -= a - reloj.antes; reloj.antes = a; if (hueco <= 0) { k++; sigue(); } }
    else if (modo === 'pausa') { s = V.en(plan, reloj.t).S; if (pausar.era === 'hueco') s = S; }
    else if (corre) s = corre(dt);
    acomoda(dt); E.pinta(calma(s), modo === 'pausa' ? 0 : dt, gestos); vigila(dt);
  }

  // ---------- Pantalla ----------
  let meta = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), lento = 0, vistos = 0;
  /** El mundo cabe en lo que deja libre la hoja de abajo; si la hoja crece, la cámara se acomoda sin salto. */
  function acomoda(dt) { const h = innerHeight, y = $('hoja').getBoundingClientRect().top, top = $('cab').getBoundingClientRect().bottom; meta = Math.max(h * .28, y - top - 4); if (!util) util = meta; util += (meta - util) * (quieto ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(meta - util) < .5) util = meta; E.medida(innerWidth, h, util, dpr, top); }
  function vigila(dt) { if (dt >= .1) return; vistos++; lento += (dt - lento) * .05; if (vistos > 60 && lento > .036 && dpr > 1) { dpr = Math.max(1, dpr - .35); lento = .016; vistos = 0; } }
  let parteVista = -2; function parte(p) { if (p === parteVista) return; parteVista = p; $('partes').innerHTML = L.partes.map((t, i) => `<li class="${i < p ? 'hecho' : i === p ? 'aqui' : ''}"><button type="button" data-p="${i}" aria-label="${i + 1}. ${t}"${i === p ? ' aria-current="step"' : ''}><i></i></button></li>`).join(''); $('cual').textContent = p < 0 ? L.tema : `${p + 1} de ${L.partes.length}`; if (p >= 0) $('titulo').textContent = L.partes[p]; else $('titulo').textContent = L.titulo; for (const b of $('partes').querySelectorAll('button')) b.onclick = () => ir(+b.dataset.p); }
  const ICO = { pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', sigue: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', frase: '<path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/>', texto: '<path d="M5 5h14M5 10h14M5 15h14M5 20h8"/>' }, ico = q => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[q]}</svg>`;
  const boton = (id, i, t, aria) => { const b = $(id); b.innerHTML = `${i}<span>${t}</span>`; b.setAttribute('aria-label', aria); };
  function mandos() { const c = modo === 'suena' || modo === 'hueco'; boton('b-pausa', ico(c ? 'pausa' : 'sigue'), c ? 'Pausar' : 'Seguir', c ? 'Pausar' : 'Seguir'); $('b-pausa').disabled = modo === 'quieto'; boton('b-frase', ico('frase'), 'Repetir', 'Repetir la última frase'); const v = String(vel).replace('.', ','); boton('b-vel', `<b>${v}×</b>`, 'Velocidad', `Velocidad ${v}. Tocar para cambiarla`); boton('b-texto', ico('texto'), 'Texto', 'Leer el texto de la lección'); }
  $('b-pausa').onclick = () => (modo === 'pausa' ? seguir() : pausar()); $('b-frase').onclick = repetir; $('b-vel').onclick = () => { if (modo === 'suena') segundo(); vel = VEL[(VEL.indexOf(vel) + 1) % VEL.length]; guarda('vel', vel); mandos(); };
  $('b-texto').onclick = () => { pausar(); $('texto').showModal(); }; $('t-cierra').onclick = () => $('texto').close(); $('texto').addEventListener('close', () => { if (modo === 'pausa') seguir(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  const panel = h => { $('panel').innerHTML = h; }, btn = (id, t, claro) => `<button type="button" class="btn${claro ? ' claro' : ''}" id="${id}">${t}</button>`;
  const cuaderno = () => `<div class="cuaderno"><h2>${L.CUADERNO.titulo}</h2><dl>${L.CUADERNO.lineas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${L.CUADERNO.vale}</p></div>`;

  // ---------- El camino ----------
  let pendiente = null, corre = null; const buena = p => p.d || (p.va ? [p.va[p.ok]] : ['js']);
  function antesDe(id) { let s = Object.assign({}, L.inicio, { rElige: 0 }); for (const p of L.PASOS) for (const q of buena(p)) { if (q === id) return s; if (q === 'js') s = Object.assign({}, s, { h: 20, t: L.T.cima, rElige: 0 }); s = alFinal(s, q); } return s; }
  function ir(p) { const id = L.INICIA[p], i = L.PASOS.findIndex(q => q.d && q.d.includes(id)); corta(); corre = null; pendiente = null; S = antesDe(id); E.olvida(); panel(''); $('mandos').hidden = false; const l = L.PASOS[i].d; tocar(l.slice(l.indexOf(id)), () => paso(i + 1)); }
  function paso(i) {
    const q = L.PASOS[i], sig = () => paso(i + 1); corre = null; pendiente = null; if (!q) return fin(); if (q.d) { panel(''); return tocar(q.d, sig); } if (q.juega) return juega(q, sig);
    const muestra = () => { $('sub').hidden = true; }; muestra(); pendiente = muestra; const larga = q.ops.some(o => o[1].length > 17); panel(`<p class="preg">${q.preg}</p><div class="ops${larga ? ' larga' : ''}">${q.ops.map(o => `<button type="button" class="op${o[0] === 'n' ? ' nose' : ''}" data-op="${o[0]}">${o[1]}</button>`).join('')}</div>`); const bs = [...$('panel').querySelectorAll('.op')];
    for (const b of bs) b.onclick = () => { corta(); pendiente = null; for (const x of bs) x.disabled = true; b.classList.add('elegida'); tocar([q.va[b.dataset.op]], () => { panel(''); sig(); }); };
  }
  /** Prueba tú: elige desde qué altura lo sueltas. Puede seguir apenas lo suelta una vez. */
  function juega(q, sig) {
    let h = 5, suelta = false, veces = 0, T = 0, va = null; const n = x => x.replace('.', ',');
    const ver = () => { $('sub').hidden = true; panel(`<p class="preg">${q.preg}</p><div class="fila"><div class="alturas" role="group" aria-label="Altura de salida">${L.ALTURAS.map(a => `<button type="button" data-h="${a}" aria-pressed="${a === h}">${n(String(a))} m</button>`).join('')}</div>${btn('b-suelta', 'Suéltalo')}</div>${veces ? btn('b-sig', 'Seguir', 1) : ''}`); for (const b of $('panel').querySelectorAll('[data-h]')) b.onclick = () => { if (suelta) return; h = +b.dataset.h; for (const x of $('panel').querySelectorAll('[data-h]')) x.setAttribute('aria-pressed', String(x === b)); S = Object.assign({}, S, { t: 0 }); }; $('b-suelta').onclick = () => { if (suelta) return; suelta = true; va = L.alturaDe(h); T = va.sube ? va.fin * 2 : va.fin; S = Object.assign({}, S, { h, t: 0, mira: 'carro' }); panel(''); $('sub').hidden = false; $('sub').textContent = `Sale quieto, desde ${n(String(h))} metros.`; }; if (veces) $('b-sig').onclick = () => { corre = null; S = Object.assign({}, S, { rElige: 0 }); panel(''); sig(); }; };
    S = Object.assign({}, S, { modo: 'viaje', t: 0, h: 5, rElige: 1, rLoma: 1, techo: 0 }); ver(); pendiente = ver;
    corre = dt => { if (!suelta) { const d = h - S.h; S = Object.assign({}, S, { h: Math.abs(d) < .06 || quieto ? h : S.h + d * (1 - Math.exp(-dt * 9)), techo: 1 }); return S; } S = Object.assign({}, S, { t: Math.min(T, S.t + dt * vel * 1.15) }); if (S.t >= T) { suelta = false; veces++; const id = L.responde(h), c = corre; corre = null; pendiente = null; tocar([id], () => { corre = c; ver(); pendiente = ver; }); } return S; };
  }
  function fin() { $('sub').hidden = true; panel(`${cuaderno()}${btn('b-otra', 'Verlo otra vez', 1)}`); pendiente = () => { $('sub').hidden = true; }; $('b-otra').onclick = inicio; }
  function inicio() { corta(); corre = null; pendiente = null; S = Object.assign({}, L.inicio, { rElige: 0 }); if (E) E.olvida(); parte(-1); $('sub').hidden = true; $('mandos').hidden = true; panel(`<p class="enun">Un motor sube el carrito de una montaña rusa y lo suelta. Tilo te lleva adentro para ver de qué depende su rapidez.</p>${btn('b-va', E ? 'Empezar' : 'Preparando el mundo…')}<p class="chico">Va con subtítulos, todavía sin voz.</p>`); const b = $('b-va'); b.disabled = !E; b.onclick = () => { $('mandos').hidden = false; paso(0); }; }
  $('t-cuerpo').innerHTML = L.partes.map((t, i) => `<h3>${t}</h3><p>${Object.values(L.frases).filter(f => f.p === i && L.PASOS.some(p => p.d && p.d.includes(f.id))).map(f => f.sub).join(' ')}</p>`).join('') + cuaderno();
  function aviso() { $('nota').innerHTML = quieto ? 'Tu equipo pide menos movimiento: la cámara cambia sin viajar. <button type="button" id="mover">Ver con movimiento</button>' : ''; if (quieto) $('mover').onclick = () => { quieto = false; aviso(); }; }

  // ---------- Arranque ----------
  mandos(); inicio(); aviso(); requestAnimationFrame(cuadro);
  const sin3D = e => { console.warn(e); document.body.classList.add('lista'); $('b-va').remove(); $('nota').textContent = 'Este equipo no pudo abrir el mundo en 3D. Aquí está la lección en texto.'; const a = document.createElement('div'); a.innerHTML = $('t-cuerpo').innerHTML; $('panel').append(a); };
  (async () => { const op = { THREE: window.THREE, lienzo: $('mundo'), quieto: () => quieto, json: u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }), malla: async u => { const b = new Uint8Array(await (await fetch(u + '.bin')).arrayBuffer()); return b[0] === 31 && b[1] === 139 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b; }, aula: 'app/sala/aula/' };
    if (document.fonts && document.fonts.load) await Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.load('400 20px Archivo')]).catch(() => {});
    const e = window.Escenario3D.abrir(op); e.medida(innerWidth, innerHeight, innerHeight * .6, dpr, 60); await e.cargar(L); E = e; document.body.classList.add('lista'); if (modo === 'quieto' && !pendiente) inicio(); })().catch(sin3D);
  window.Muestra3D = { get S() { return S; }, get modo() { return modo; }, get frase() { return act && act.id; }, ir, inicio, paso, get escenario() { return E; } };
})();
