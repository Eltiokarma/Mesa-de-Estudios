/*
 * Controles físicos de la mesa nueva (24 dic 2026): perilla (un número), tambor (una lista) y bobina (el tiempo que
 * avanza solo). Salen de los mismos `controles` que ya trae cada mesa del laboratorio; no hay que reescribir ninguna.
 *
 *   const c = Mesa3DControles.crear(control, { alMover(valor, fin), alTocar(), alPlay() });
 *   c.el                      el elemento          c.poner(valor, { max, inactivo, corriendo })
 *
 * Reglas:
 *   - La perilla se arrastra a los costados o hacia arriba y abajo (un giro fino con el dedo es difícil en 100 px), y
 *     siempre tiene − y + (todo arrastre tiene su botón). Con teclado: flechas, Re Pág, Av Pág, Inicio y Fin.
 *   - El tambor muestra la opción elegida de frente y sus vecinas al ras; se tocan, se arrastra o se usan las flechas.
 *   - El color de la variable va en el arco y en el número; el cuerpo es siempre del mismo metal (regla 4).
 */
(function (root, fabrica) {
  const api = fabrica(root);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Mesa3DControles = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const ARCO = 270, RECORRIDO = 170;                 // grados de la perilla; px de arrastre para todo el rango
  const FILA = 40;                                   // alto de una opción del tambor
  const parte = (c, v, max) => { const m = max === undefined ? c.max : max; return m > c.min ? Math.max(0, Math.min(1, (v - c.min) / (m - c.min))) : 0; };
  const angulo = p => -ARCO / 2 + ARCO * p;          // 0° arriba; de −135 a 135
  const limpiar = (c, v) => { const n = Math.round((v - c.min) / c.paso), r = Math.min(c.max, Math.max(c.min, c.min + n * c.paso)); return Math.round(r * 1e6) / 1e6; };
  // De un arrastre (dx a la derecha, dy hacia abajo, en px) al valor, desde el que había al tomarla.
  const porArrastre = (c, desde, dx, dy) => limpiar(c, desde + (dx - dy) / RECORRIDO * (c.max - c.min));
  const numero = (c, v) => Number(v).toLocaleString('es-PE', { minimumFractionDigits: c.decimales || 0, maximumFractionDigits: c.decimales || 0 }).replace('.', ',');
  const indice = (c, v) => Math.max(0, c.opciones.findIndex(o => o.valor === v));
  // La opción a la que cae el tambor tras arrastrar dy px (hacia arriba avanza).
  const porTambor = (c, desde, dy) => Math.max(0, Math.min(c.opciones.length - 1, Math.round(desde - dy / FILA)));

  const tic = () => { try { if (root.navigator && navigator.vibrate) navigator.vibrate(6); } catch (e) { /* sin vibración */ } };
  const nodo = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const punto = (a, r) => [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)];
  const arco = (a0, a1, r) => { const p = punto(a0, r), q = punto(a1, r); return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}`; };
  const MARCAS = Array.from({ length: 28 }, (_, k) => { const a = angulo(k / 27), p = punto(a, 47.5), q = punto(a, k % 9 === 0 ? 42.5 : 44.8); return `M${p.map(x => x.toFixed(1)).join(' ')}L${q.map(x => x.toFixed(1)).join(' ')}`; }).join('');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="m3-i-play" d="M8 5.2v13.6a.9.9 0 0 0 1.4.8l10-6.8a1 1 0 0 0 0-1.6l-10-6.8A.9.9 0 0 0 8 5.2z"/><path class="m3-i-pausa" d="M8 5h3v14H8zM14 5h3v14h-3z"/></svg>';

  function perilla(c, op) {
    const id = `m3-${c.id}-${Math.random().toString(36).slice(2, 7)}`, bobina = !!op.alPlay;
    const el = nodo(`<div class="m3-perilla${bobina ? ' m3-bobina' : ''}" data-c="${esc(c.id)}"${c.color ? ` style="--cv:var(--${c.color})"` : ''}>
      <span class="m3-rotulo" id="${id}">${esc(c.etiqueta)}</span>
      <div class="m3-giro" role="slider" tabindex="0" aria-labelledby="${id}" aria-valuemin="${c.min}" aria-valuemax="${c.max}">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path class="m3-marcas" d="${MARCAS}"/><path class="m3-via" d="${arco(-135, 135, 38)}"/></svg><svg class="m3-arco" viewBox="0 0 100 100" aria-hidden="true"><path class="m3-lleno" d=""/></svg>
        <span class="m3-cuerpo" aria-hidden="true"><i class="m3-muesca"></i></span>
        ${bobina ? '' : '<output class="m3-valor" aria-hidden="true"></output>'}
      </div>
      ${bobina ? `<button type="button" class="m3-play" aria-label="Pausa">${PLAY}</button><output class="m3-valor m3-reloj" aria-hidden="true"></output>` : ''}
      <button type="button" class="m3-paso m3-menos" aria-label="Menos: ${esc(c.etiqueta)}"><span aria-hidden="true">−</span></button>
      <button type="button" class="m3-paso m3-mas" aria-label="Más: ${esc(c.etiqueta)}"><span aria-hidden="true">+</span></button>
      <span class="m3-nota" hidden>Aquí no cambia nada</span></div>`);
    const giro = el.querySelector('.m3-giro'), lleno = el.querySelector('.m3-lleno'), muesca = el.querySelector('.m3-muesca'), val = el.querySelector('.m3-valor');
    let v = c.inicio, max = c.max, dedo = null;
    const mover = (n, fin) => { const x = Math.min(max, limpiar(c, n)); if (x !== v || fin) { if (x !== v) tic(); v = x; op.alMover(x, fin); } };
    giro.addEventListener('pointerdown', e => { if (el.classList.contains('quieta')) return; e.preventDefault(); giro.focus({ preventScroll: true }); giro.setPointerCapture(e.pointerId); dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, v }; el.classList.add('tomada'); op.alTocar && op.alTocar(); });
    giro.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; const d = e.clientX - dedo.x - (e.clientY - dedo.y); aro(Math.max(0, Math.min(parte(c, max), parte(c, dedo.v) + d / RECORRIDO))); mover(porArrastre(c, dedo.v, e.clientX - dedo.x, e.clientY - dedo.y), false); });
    const suelta = e => { if (!dedo || e.pointerId !== dedo.id) return; dedo = null; el.classList.remove('tomada'); mover(v, true); };
    giro.addEventListener('pointerup', suelta); giro.addEventListener('pointercancel', suelta);
    giro.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
      if (k) mover(v + k * c.paso, true); else if (e.key === 'Home') mover(c.min, true); else if (e.key === 'End') mover(max, true); else return;
      e.preventDefault(); op.alTocar && op.alTocar();
    });
    // − y +: un toque, un paso; sostenido, repite.
    for (const [b, d] of [[el.querySelector('.m3-menos'), -1], [el.querySelector('.m3-mas'), 1]]) {
      let t = 0; const parar = () => { clearTimeout(t); t = 0; };
      b.addEventListener('click', () => { op.alTocar && op.alTocar(); mover(v + d * c.paso, true); });
      b.addEventListener('pointerdown', () => { const otra = ms => { t = setTimeout(() => { mover(v + d * c.paso, true); otra(90); }, ms); }; otra(420); });
      for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, parar);
    }
    const play = el.querySelector('.m3-play');
    if (play) play.addEventListener('click', () => op.alPlay());
    // El aro: con el dedo encima sigue al dedo; suelto, marca el valor.
    // Solo se redibuja si se nota: pintar el aro en cada cuadro repintaba toda la consola y frenaba al 3D a la mitad.
    let ultimoAro = -1;
    const aro = (p, justo) => {
      if (p === ultimoAro || (!justo && ultimoAro >= 0 && Math.abs(p - ultimoAro) * ARCO < 1.2)) return; ultimoAro = p;
      lleno.setAttribute('d', p > 0.002 ? arco(-135, Math.max(-134.5, angulo(p)), 38) : '');
      muesca.style.transform = `rotate(${angulo(p).toFixed(1)}deg)`;
    };
    const poner = (n, o = {}) => {
      if (o.arco) { aro(parte(c, n)); return; }
      v = n; if (o.max !== undefined) max = o.max;
      if (!dedo) aro(parte(c, n), !o.corriendo);
      const t = `${numero(c, n)}${c.unidad ? (c.unidad === '°' ? '°' : ` ${c.unidad}`) : ''}`;
      if (val.dataset.t !== t) { val.dataset.t = t; val.innerHTML = `${numero(c, n)}${c.unidad ? `<small>${c.unidad === '°' ? '°' : `\u202f${esc(c.unidad)}`}</small>` : ''}`; }
      if (!o.corriendo) { giro.setAttribute('aria-valuenow', n); giro.setAttribute('aria-valuetext', t); }
      if (o.inactivo !== undefined && el.classList.contains('quieta') !== o.inactivo) {
        el.classList.toggle('quieta', o.inactivo); el.querySelector('.m3-nota').hidden = !o.inactivo;
        el.querySelectorAll('button').forEach(b => { b.disabled = o.inactivo; }); giro.setAttribute('aria-disabled', String(o.inactivo)); giro.tabIndex = o.inactivo ? -1 : 0;
      }
      if (play && o.corriendo !== undefined && play.dataset.c !== String(o.corriendo)) { play.dataset.c = String(o.corriendo); el.classList.toggle('corre', o.corriendo); play.setAttribute('aria-label', o.corriendo ? 'Pausa' : 'Seguir'); }
    };
    return { el, poner, control: c };
  }

  function tambor(c, op) {
    const id = `m3-${c.id}-${Math.random().toString(36).slice(2, 7)}`;
    const el = nodo(`<div class="m3-tambor" data-c="${esc(c.id)}"${c.color ? ` style="--cv:var(--${c.color})"` : ''}><span class="m3-rotulo" id="${id}">${esc(c.etiqueta)}</span>
      <div class="m3-ventana" role="radiogroup" aria-labelledby="${id}"><div class="m3-rueda">${c.opciones.map((o, k) => `<button type="button" role="radio" aria-checked="false" tabindex="-1" data-k="${k}"><span>${esc(o.texto)}</span></button>`).join('')}</div></div>
      <span class="m3-nota" hidden>Aquí no cambia nada</span></div>`);
    const ven = el.querySelector('.m3-ventana'), bs = [...el.querySelectorAll('[role=radio]')];
    let k = 0, dedo = null, arrastro = false;
    // Cada opción, sobre el cilindro: de frente la elegida; las demás se alejan y se apagan.
    const colocar = pos => bs.forEach((b, i) => {
      const d = i - pos, a = Math.max(-90, Math.min(90, d * 38)), lejos = Math.abs(d) > 1.6;
      b.style.transform = `translateY(${(Math.sin(a * Math.PI / 180) * 62).toFixed(1)}px) scaleY(${Math.max(0.05, Math.cos(a * Math.PI / 180)).toFixed(3)})`;
      b.style.opacity = lejos ? 0 : (1 - Math.min(1, Math.abs(d)) * 0.28).toFixed(2); b.style.pointerEvents = lejos ? 'none' : '';
    });
    const elegir = (n, fin) => { const x = Math.max(0, Math.min(bs.length - 1, n)); if (x !== k) { tic(); op.alTocar && op.alTocar(); op.alMover(c.opciones[x].valor, true); } else if (fin) colocar(k); };
    ven.addEventListener('pointerdown', e => { if (el.classList.contains('quieta')) return; dedo = { id: e.pointerId, y: e.clientY, k }; arrastro = false; });
    ven.addEventListener('pointermove', e => {
      if (!dedo || e.pointerId !== dedo.id) return;
      const dy = e.clientY - dedo.y;
      if (!arrastro && Math.abs(dy) < 6) return;
      if (!arrastro) { arrastro = true; ven.setPointerCapture(e.pointerId); el.classList.add('tomada'); }
      colocar(Math.max(-0.4, Math.min(bs.length - 0.6, dedo.k - dy / FILA)));
    });
    const suelta = e => { if (!dedo || e.pointerId !== dedo.id) return; const d = dedo; dedo = null; el.classList.remove('tomada'); if (arrastro) elegir(porTambor(c, d.k, e.clientY - d.y), true); };
    ven.addEventListener('pointerup', suelta); ven.addEventListener('pointercancel', suelta);
    ven.addEventListener('click', e => { if (arrastro) { arrastro = false; return; } const b = e.target.closest('[role=radio]'); if (b) elegir(+b.dataset.k); });
    ven.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); elegir(k + d); bs[k].focus({ preventScroll: true });
    });
    const poner = (valor, o = {}) => {
      const n = indice(c, valor);
      if (n !== k || !el.dataset.listo) { k = n; el.dataset.listo = '1'; colocar(k); bs.forEach((b, i) => { b.setAttribute('aria-checked', String(i === k)); b.tabIndex = i === k ? 0 : -1; }); }
      if (o.inactivo !== undefined && el.classList.contains('quieta') !== o.inactivo) { el.classList.toggle('quieta', o.inactivo); el.querySelector('.m3-nota').hidden = !o.inactivo; bs.forEach(b => { b.disabled = o.inactivo; }); }
    };
    return { el, poner, control: c };
  }

  const crear = (c, op) => (c.opciones ? tambor(c, op) : perilla(c, op));
  return { crear, parte, angulo, limpiar, porArrastre, porTambor, numero, ARCO, RECORRIDO, FILA };
});
