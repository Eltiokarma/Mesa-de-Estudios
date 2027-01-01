/* Abre en el salón una lección que pasa dentro de un mundo (docs/leccion-en-el-salon.md). La lección llega armada en mundos/<id>.js y lo que comparten, en mundos/comun.js.
 *   Mundos.abrir(caja, id, { quieto(), sin3D, voz, alTerminar(), sigue: { h, t } }) → { cerrar(), muestra }
 * Sus guiones se escribieron para una página propia: aquí reciben una ventana y un documento que empiezan y terminan en la caja. Así no
 * tocan el resto de la app, y al salir se van con su reloj, sus teclas y su 3D. */
(function (root) {
'use strict';
// La caja hace de página: lo fijo de la lección se acomoda en ella y sus medidas (cqw, cqh) son las suyas. Lo demás apaga lo que la app
// pone en todos los títulos y botones.
const BASE = `.mundo-l{position:absolute;inset:0;contain:layout paint;container-type:size}.mundo-l :is(h1,h2,h3){display:block;font-family:inherit;font-weight:700;letter-spacing:normal;color:inherit}.mundo-l .btn{gap:0;transition:none;text-align:center}.mundo-l #cab{display:block}.mundo-l #partes li{all:unset;display:block}.mundo-l a.btn{text-decoration:none;line-height:30px}`;
function abrir(caja, id, op = {}) {
  const M = root.MundosApp[id], W = root, D = W.document, quieto = op.quieto || (() => false), oidos = [], propio = {}, pintores = [], sonando = []; let vivo = true, T3 = null;
  caja.classList.add('mundo-l'); caja.innerHTML = M.html; const est = D.createElement('style'); est.textContent = BASE + M.css; caja.prepend(est);
  const $ = s => caja.querySelector(s), marco = () => caja.getBoundingClientRect();
  // Se guarda quién pinta, para soltarlo al salir.
  const tres = () => { const T = W.THREE; if (!T) return T; if (!T3) T3 = Object.create(T, { WebGLRenderer: { value: class extends T.WebGLRenderer { constructor(o) { super(o); pintores.push(this); } } } }); return T3; };
  // Las medidas son las de la caja, no las de la pantalla.
  for (const n of ['#hoja', '#cab', '#papel']) { const x = $(n); if (x) x.getBoundingClientRect = () => { const r = Element.prototype.getBoundingClientRect.call(x), o = marco(); return { top: r.top - o.top, bottom: r.bottom - o.top, left: r.left - o.left, right: r.right - o.left, width: r.width, height: r.height }; }; }
  const oir = de => (t, f, o) => { de.addEventListener(t, f, o); oidos.push(() => de.removeEventListener(t, f, o)); };
  const cuadro = f => W.requestAnimationFrame(t => { if (vivo) f(t); }), luego = (f, ms) => W.setTimeout(() => { if (vivo) f(); }, ms);
  const pide = q => (/prefers-reduced-motion/.test(q) ? { matches: !!quieto(), media: q } : W.matchMedia(q));
  const doc = new Proxy(D, { get: (d, k) => (k === 'getElementById' ? i => $(`#${i}`) : k === 'body' ? caja : k === 'addEventListener' ? oir(D) : k === 'querySelectorAll' ? s => caja.querySelectorAll(s) : typeof d[k] === 'function' ? d[k].bind(D) : d[k]) });
  // Al salir a media frase, se calla: si no, hablaría encima de la lección que sigue.
  function Sonido(u) { const a = u === undefined ? new W.Audio() : new W.Audio(u); sonando.push(a); return a; }
  const fijos = { document: doc, Audio: W.Audio && Sonido, requestAnimationFrame: cuadro, setTimeout: luego, matchMedia: pide, addEventListener: oir(W), fetch: (...a) => W.fetch(...a) };
  const ven = new Proxy(propio, { get: (o, k) => (k === 'innerWidth' ? caja.clientWidth : k === 'innerHeight' ? caja.clientHeight : k === 'THREE' ? (vivo && !op.sin3D ? tres() : undefined) : k in o ? o[k] : k in fijos ? fijos[k] : W[k]), has: () => true });
  // Terminar es llegar al resumen: ahí la lección ofrece verla otra vez.
  let dicho = false; const ve = new MutationObserver(() => { if (!$('#b-otra')) return; if (!dicho) { dicho = true; if (op.alTerminar) op.alTerminar(); }
    if (op.sigue && !$('#m-sigue')) { const a = D.createElement('a'); a.id = 'm-sigue'; a.className = 'btn claro'; a.href = op.sigue.h; a.textContent = op.sigue.t; $('#b-otra').after(a); } }); ve.observe($('#panel'), { childList: true });
  if (M.var) propio.LECCION_MUNDO = M.var; propio.VOZ3 = op.voz || {};
  for (const f of M.guiones) root.MundosApp.guiones[f].call(ven, ven, ven, doc, undefined, ven, cuadro, luego, pide, Sonido);
  // En modo plano lo eligió quien estudia: no es que su equipo no pueda.
  if (op.sin3D) { const n = $('#nota') || $('#aviso'), di = () => { if (/no pudo abrir/.test(n.textContent)) n.textContent = 'En modo plano la lección va en texto. Para verla en 3D, vuelve al aula en 3D.'; }; const v2 = new MutationObserver(di); v2.observe(n, { childList: true }); oidos.push(() => v2.disconnect()); di(); }
  return { get muestra() { return propio.Muestra3D || propio.DosComas; },
    cerrar() { if (!vivo) return; vivo = false; ve.disconnect(); for (const a of sonando.splice(0)) a.pause(); for (const f of oidos.splice(0)) f(); const t = $('dialog[open]'); if (t) t.close(); for (const r of pintores.splice(0)) { r.dispose(); const x = r.getContext().getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } };
}
root.Mundos = { abrir };
})(window);
