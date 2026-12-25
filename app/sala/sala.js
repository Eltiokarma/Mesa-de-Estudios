/* Sala: las piezas comunes de la interfaz espacial (docs/sala.md). El lugar es el aula en 3D (aula.js); aquí va lo que se lee
 * y se toca encima, que es HTML.
 *
 *   Sala.escenario(raiz, { curso, nivel })  → { cielo, cab, piso, consola, curso(id), nivel(n), pasar(pintar), decir(t) }
 *   Sala.escultura(el, svg)                 → un dibujo plano con cuerpo, que se gira (con Sala.aro)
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

const IC = {
  volver: '<path d="M15 5l-7 7 7 7"/>', antes: '<path d="M15 5l-7 7 7 7"/>', sigue: '<path d="M9 5l7 7-7 7"/>',
  sala: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/>', buscar: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.7-4.7"/>',
  avance: '<path d="M5 20v-8M12 20V5M19 20v-5"/>', perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ideas: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2.1h5.2c0-.9.3-1.6.9-2.1A6 6 0 0 0 12 3z"/>',
  ejemplos: '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>', laboratorio: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
  salon: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M3 9v6l9 5 9-5V9"/>', ejercicios: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>', glosario: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  examen: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 14l2 2 4-5"/>', pregunta: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M9 10.5h6"/>', lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  candado: '<path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/>', hecho: '<path d="M5 13l4 4L19 7"/>', girar: '<path d="M4 12a8 4 0 1 0 16 0 8 4 0 1 0-16 0"/><path d="M9 19l-3-3.2 3.4-2"/>',
};
Sala.icono = k => `<svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;

// ---------- Escenario ----------
// El cielo (donde vive el aula) y la sala (cabecera, piso y consola) son hermanos: así una pantalla de siempre va entre los dos.
Sala.escenario = (raiz, op = {}) => {
  if (!raiz.querySelector(':scope > .sala')) {
    raiz.classList.add('sala-raiz');
    raiz.innerHTML = `<div class="sala-cielo"></div>
      <div class="sala"><header class="sala-cab"></header><div class="sala-piso"></div><nav class="consola" aria-label="Navegación"></nav>
      <p class="sala-lector" role="status"></p></div>`;
  }
  const el = raiz, $ = s => el.querySelector(s);
  const api = {
    el, cielo: $('.sala-cielo'), cab: $('.sala-cab'), piso: $('.sala-piso'), consola: $('.consola'),
    decir: t => { $('.sala-lector').textContent = t; },
    curso(id) { for (const x of [el, document.documentElement]) if (id) x.dataset.salaCurso = id; else delete x.dataset.salaCurso; },
    nivel(n) { el.dataset.nivel = n; },
    // Lo que sale se apaga en su sitio y lo nuevo ya se puede tocar: el movimiento lo pone la cámara del aula.
    pasar(pintar) {
      const viejo = api.piso.firstElementChild, anim = !quieto() && viejo && viejo.animate; let fan = null;
      if (anim) { fan = document.createElement('div'); fan.className = 'sala-fantasma'; fan.setAttribute('aria-hidden', 'true'); fan.inert = true; fan.append(...api.piso.childNodes); }
      api.piso.innerHTML = ''; pintar();
      if (fan) { api.piso.appendChild(fan); const a = fan.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }); a.onfinish = a.oncancel = () => fan.remove(); }
      const nuevo = api.piso.firstElementChild;
      if (anim && nuevo && nuevo !== fan) nuevo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 60, easing: 'cubic-bezier(0,0,.2,1)', fill: 'backwards' });
    },
  };
  if (op.nivel) api.nivel(op.nivel);
  api.curso(op.curso || '');
  return api;
};

// ---------- Dibujos con cuerpo ----------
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
