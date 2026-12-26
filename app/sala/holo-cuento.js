/*
 * El cuento de una unidad: el compañero del curso cuenta un ejercicio y cada frase mueve algo en la luz (docs/holograma.md, «El cuento»).
 *
 *   GuionesDe[unidad]   el guion (contenido/cuentos/<curso>/<unidad>.guion.js, traído con herramientas/cuentos/traer.mjs)
 *   CuentosDe[unidad]   la puesta en escena: { pasos: { idFrase: [cambio, cambioA, cambioB…] }, escena(s, M) }
 *
 * `pasos` no dibuja: dice qué cambia del estado `s` al empezar la frase y en cada señal [a], [b]… del guion. El estado se acumula
 * frase por frase, así que ir y volver da siempre el mismo dibujo. Las respuestas a una opción cambian el estado solo mientras se leen.
 *
 * Sin voz grabada, la frase se lee por trozos y las señales van con el trozo que las lleva. Con voz: cada frase lanza el evento
 * `cuento:frase` en .hc con { unidad, i, cara, voz, marcas }; quien la reproduce llama `ev.detail.conVoz()` y después
 * `Holo.cuento.senal('a')`, `…('b')` en el momento justo y `Holo.cuento.dicho()` al terminar.
 */
(function (root, fabrica) { const api = fabrica(root); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { cuento: api }); })(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  // «Un patio de ⟦20 m|veinte metros⟧. [a]Crece. (1)» → trozos [{ marca, texto, voz, pausa }]
  function trozos(t) {
    return t.split(/(?=\[[a-e]\])/).map(z => { const m = /^\[([a-e])\]/.exec(z), r = m ? z.slice(3) : z, p = [...r.matchAll(/\((\d(?:\.\d)?)\)/g)].reduce((s, x) => s + +x[1], 0), limpio = r.replace(/\s*\(\d(?:\.\d)?\)/g, '');
      return { marca: m ? m[1] : '', texto: limpio.replace(/⟦([^|]*)\|[^⟧]*⟧/g, '$1').replace(/\s+/g, ' '), voz: limpio.replace(/⟦[^|]*\|([^⟧]*)⟧/g, '$1').replace(/\s+/g, ' ').trim(), pausa: p }; }).filter(z => z.texto || z.marca);
  }
  const tronco = g => g.frases.filter(f => !f.m), respuestas = (g, f) => { const k = g.frases.indexOf(f), out = []; for (let i = k + 1; i < g.frases.length && g.frases[i].m; i++) out.push(g.frases[i]); return out; };
  const opcion = o => ({ texto: o.replace(/\s*✓$/, ''), si: /✓$/.test(o) });
  const LETRAS = ['', 'a', 'b', 'c', 'd', 'e'];
  // El estado al llegar a la frase i, con sus señales hasta `fase` (0 = recién empieza).
  function estado(g, c, id, fase = 9) {
    const s = {}, fs = tronco(g); let k = fs.findIndex(f => f.i === id), extra = null; if (k < 0) { extra = g.frases.find(f => f.i === id); const j = g.frases.indexOf(extra); let q = j; while (g.frases[q].m) q--; k = fs.indexOf(g.frases[q]); }
    for (let j = 0; j <= k; j++) (c.pasos[fs[j].i] || []).forEach((p, n) => { if (j < k || extra || n <= fase) Object.assign(s, p); });
    if (extra) (c.pasos[id] || []).forEach((p, n) => { if (n <= fase) Object.assign(s, p); }); return s;
  }
  const api = { trozos, tronco, respuestas, opcion, estado, tiene: u => !!(root.CuentosDe && root.GuionesDe && root.CuentosDe[u] && root.GuionesDe[u]) };
  if (!root.document) return api;

  const d = root.document, CARA = { calma: ['E0', 'reposo'], explica: ['E1', 'señala'], curioso: ['E2', 'espera'], piensa: ['E4', 'reposo'], uy: ['E5', 'acompaña'], alegria: ['E7', 'celebra'], complice: ['E6', 'reposo'], duda: ['E8', 'espera'], escucha: ['E3', 'espera'], sorpresa: ['E6', 'señala'] };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const letra = t => esc(t).replace(/₍([₀-₉]+)₎/g, (m, x) => `<sub>(${[...x].map(z => '₀₁₂₃₄₅₆₇₈₉'.indexOf(z)).join('')})</sub>`);
  let vivo = null;
  // Una línea en la lista de ideas: el cuento va primero.
  api.puerta = (u, compa, hecho) => (api.tiene(u.id) && root.Holo.encendido && root.Holo.encendido() ? `<a class="hc-puerta" href="#/unidad/${esc(u.id)}/teoria/cuento"><span class="mascota" data-mascota data-curso="${esc(u.id.split('.')[0])}" aria-hidden="true"></span><span><b>${esc(root.GuionesDe[u.id].titulo)}</b><span>${hecho ? 'Vuelve a oír' : 'Que te lo cuente'}${hecho ? ' a' : ''} ${esc(compa)}, en ${root.GuionesDe[u.id].partes.length} partes</span></span></a>` : '');
  /** Pinta el cuento en $app. op: { curso, compa, alAcabar, discreto, sinFestejo } */
  api.abrir = ($app, unidad, op) => {
    const g = root.GuionesDe[unidad], c = root.CuentosDe[unidad], fs = tronco(g), H = root.Holo, CL = `cuento:${unidad}`;
    $app.insertAdjacentHTML('beforeend', `<section class="hc" aria-label="${esc(g.titulo)}"><div class="hc-fig te-fig" role="img"></div>
      <div class="h-texto hc-texto"><p class="hc-parte"></p><div class="hc-dice"><div class="mascota" data-mascota data-curso="${esc(op.curso)}" aria-hidden="true"></div><p class="hc-frase" aria-live="polite" tabindex="-1"></p></div><div class="hc-ops" role="group" aria-label="Opciones"></div></div>
      <div class="te-accion hc-accion"><button type="button" class="btn borde te-atras" aria-label="Volver a la frase anterior">‹</button><button type="button" class="btn morado ancho te-sig"></button></div></section>`);
    const n = $app.lastElementChild, q = s => n.querySelector(s), fig = q('.hc-fig'), par = q('.hc-frase'), ops = q('.hc-ops'), sig = q('.te-sig'), atras = q('.te-atras'), masc = q('.mascota');
    let k = 0, turno = 0, reloj = 0, corriendo = null, voz = false, resp = null, libre = true;
    try { const v = +root.sessionStorage.getItem(CL); if (v > 0 && v < fs.length) k = v; } catch { /* sin almacenamiento */ }
    const pinta = (id, fase) => { const s = estado(g, c, id, fase), es = c.escena(s, H.taller); H.enCuento(fig, es); };
    const cara = f => { const [x, p] = CARA[f.c] || CARA.calma; masc.dataset.expresion = x; try { if (root.Mascota) root.Mascota.pose(op.sinFestejo && p === 'celebra' ? 'reposo' : p); } catch { /* el cuento no espera a la mascota */ } };
    const boton = () => { const f = fs[k], falta = f.o && !(resp && opcion(resp.o).si); sig.hidden = !!(falta && !corriendo); sig.textContent = k === fs.length - 1 && !corriendo ? 'Terminar' : 'Seguir'; atras.disabled = k === 0; };
    // La frase aparece por trozos. Cada trozo trae su señal: primero se mueve la mesa y se lee a la par.
    function decir(f, alFinal) {
      const zs = trozos(f.t), t = ++turno; root.clearTimeout(reloj); voz = false; cara(f); par.innerHTML = zs.map((z, i) => `<span${i ? ' class="hc-luego"' : ''}>${letra(z.texto)}</span>`).join(' ');
      const pon = i => { const sp = par.children[i]; if (sp) sp.classList.remove('hc-luego'); pinta(f.i, LETRAS.indexOf(zs[i].marca)); };
      let i = 0; const acaba = () => { if (t !== turno) return; root.clearTimeout(reloj); [...par.children].forEach(x => x.classList.remove('hc-luego')); if (i < zs.length - 1) pinta(f.i, 9); i = zs.length - 1; corriendo = null; if (alFinal) alFinal(); boton(); };
      corriendo = { acaba, senal: m => { const j = zs.findIndex(z => z.marca === m); if (t === turno && j > i) { i = j; pon(i); } } }; pon(0); boton();
      n.dispatchEvent(new root.CustomEvent('cuento:frase', { detail: { unidad, i: f.i, cara: f.c, voz: zs.map(z => z.voz).join(' '), marcas: zs.map(z => z.marca).filter(Boolean), conVoz: () => { voz = true; root.clearTimeout(reloj); } } }));
      const paso = () => { if (t !== turno || voz) return; if (i >= zs.length - 1) return acaba(); i++; pon(i); reloj = root.setTimeout(paso, espera(zs[i])); };
      if (!voz) reloj = root.setTimeout(paso, zs.length > 1 ? espera(zs[0]) : 0);
    }
    const espera = z => Math.min(4200, 700 + z.texto.length * 26 + z.pausa * 500);
    function frase(i) {
      k = i; resp = null; ops.innerHTML = ''; const f = fs[k]; try { root.sessionStorage.setItem(CL, k); } catch { /* sin almacenamiento */ }
      q('.hc-parte').innerHTML = `<b>${f.p + 1} de ${g.partes.length}</b> ${esc(g.partes[f.p])}`; q('.hc-texto').scrollTop = 0;
      decir(f, () => { if (!f.o) return; ops.innerHTML = f.o.map((o, j) => `<button type="button" class="hc-op" data-j="${j}">${esc(opcion(o).texto)}</button>`).join(''); });
    }
    ops.addEventListener('click', ev => {
      const b = ev.target.closest('.hc-op'); if (!b || b.disabled) return; const f = fs[k], o = f.o[+b.dataset.j], x = opcion(o), r = respuestas(g, f).find(y => y.m === x.texto); resp = { o };
      ops.querySelectorAll('.hc-op').forEach(z => { z.removeAttribute('aria-pressed'); }); b.setAttribute('aria-pressed', 'true'); b.classList.add(x.si ? 'si' : 'no'); if (x.si) ops.querySelectorAll('.hc-op').forEach(z => { z.disabled = true; });
      if (r) decir(r); else boton(); par.focus({ preventScroll: true });
    });
    const sigue = () => { if (corriendo) return corriendo.acaba(); if (k < fs.length - 1) return frase(k + 1); try { root.sessionStorage.removeItem(CL); } catch { /* nada */ } libre = false; op.alAcabar(); };
    sig.onclick = sigue; atras.onclick = () => frase(Math.max(0, k - 1));
    vivo = { senal: m => corriendo && corriendo.senal(m), dicho: () => corriendo && corriendo.acaba() }; n._sigue = () => libre && n.isConnected;
    frase(k); return n;
  };
  api.senal = m => vivo && vivo.senal(m); api.dicho = () => vivo && vivo.dicho();
  return api;
});
