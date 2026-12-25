/*
 * Las estaciones que pinta el código de siempre (Ejercicios, Ejemplos, Glosario, Avance), puestas sobre la mesa de la sala
 * (docs/sala.md, «Hoja y teclas»). app/practica.js, app/app.js y app/teoria.js siguen llevando el contenido, la medición
 * y el avance; aquí solo se reparte en el espacio lo que ya pintaron:
 *   - lo que se lee para resolver va en una hoja de papel, de frente; lo que se toca va fuera de ella, en teclas;
 *   - el título de la página sube a la cabecera de la sala, que ya tiene su «volver»;
 *   - los cursos de Avance son sus objetos, en una repisa.
 * Escucha los hijos directos de #app: cada pantalla los cambia enteros al pintar. Se acomoda antes del primer cuadro.
 */
(function (root) {
'use strict';
// Cinco respuestas cortas («118°», «6 kg») entran de a dos por fila también en el celular.
const cortas = textos => textos.length > 0 && textos.every(t => t.trim().length <= 12);
if (typeof module !== 'undefined') module.exports = { cortas };
const d = root.document; if (!d) return;
const on = () => d.documentElement.dataset.interfaz === 'sala';
let x = null, mira = null, antes = '';

// Lo que va en la mano del alumno; el resto es la hoja.
const MANO = '.alts,.kit-acciones,.retro-fila,#retro,#sol,#extra,.solo-teclado,.ex-blanco';

function hoja(a) {
  if (d.documentElement.dataset.holo) return;   // con el holograma, el problema lo reparte app/sala/holo-sala.js
  if (a.dataset.sala || a.matches('.cm') || a.closest('.lec-panel')) return;
  a.dataset.sala = '1';
  const h = d.createElement('div'), m = d.createElement('div'); h.className = 'hoja-s'; m.className = 'mano-s';
  [...a.children].forEach(n => (n.matches(MANO) ? m : h).append(n));
  a.append(h, m);
  const fila = m.querySelector('.retro-fila'), acc = m.querySelector('.kit-acciones'); if (fila && acc) acc.before(fila);   // la explicación, pegada a las teclas
  const alts = m.querySelector('.alts'); if (alts && cortas([...alts.querySelectorAll('.alt[data-letra] span:last-child')].map(s => s.textContent))) alts.classList.add('cortas');
  // En PC, con una figura alta la pregunta queda bajo el borde y las teclas no: se repite encima de ellas.
  const preg = h.querySelector('.preg');
  if (preg && alts && root.innerWidth >= 900) root.requestAnimationFrame(() => {
    if (!a.isConnected || preg.getBoundingClientRect().bottom < root.innerHeight - 96 || !alts.querySelector('.alt:not(:disabled)')) return;
    const eco = preg.cloneNode(true); eco.className = 'eco-s'; eco.removeAttribute('tabindex'); eco.removeAttribute('id'); eco.setAttribute('aria-hidden', 'true'); m.prepend(eco);
  });
  // Pasar al siguiente problema trae otra hoja de la pila; la primera ya está puesta.
  const clave = root.location.hash; if (antes === clave) a.classList.add('nueva'); antes = clave;
}

// «‹», curso y título repetidos: la cabecera de la sala ya los dice.
function titulo(app) {
  const v = app.querySelector('.volver'), t = v ? v.parentElement.querySelector(':scope>h1') : app.querySelector(':scope>h1'), c = d.querySelector('.sala-cab h1');
  if (!t || !c || d.body.dataset.ruta === 'progreso' || d.body.dataset.ruta === 'perfil') return;
  c.textContent = t.textContent; c.title = t.textContent; d.querySelector('.sala-cab').classList.add('larga');
  t.classList.add('ya-s'); if (v) { v.classList.add('ya-s'); const p = v.nextElementSibling; if (p && p.matches('p.sub') && p.nextElementSibling === t) p.classList.add('ya-s'); }
}

// Cuánto practicaste en cada mazo de ejercicios.
function mazos(app) {
  const pr = (x && x.est.practica) || {};
  app.querySelectorAll('.lista.ejercicios .ej').forEach((e, k) => {
    const a = e.querySelector('a.t'), id = a && (/^#\/practica\/([^/]+)/.exec(a.getAttribute('href')) || [])[1], p = id && pr[decodeURIComponent(id)];
    if (k === 0) e.classList.add('primero');
    if (p && p.hechos && !e.querySelector('.ej-va')) e.querySelector('.ej-tx').insertAdjacentHTML('beforeend', `<span class="ej-va">${p.hechos} ${p.hechos === 1 ? 'resuelto' : 'resueltos'} · ${p.aciertos} bien</span>`);
  });
}

// Avance: los ocho objetos en su repisa. Uno sin empezar está apagado; el porcentaje va escrito, no solo en la luz.
function repisa(app) {
  const col = app.querySelector(':scope>.col2'); if (!col) return;
  col.classList.add('avance-t');
  col.querySelectorAll('.item[href^="#/curso/"]').forEach(a => {
    const id = decodeURIComponent(a.getAttribute('href').split('/')[2]), i = a.querySelector('.ico'), n = parseInt((a.querySelector('.der') || {}).textContent, 10) || 0;
    if (!/^[a-z-]+$/.test(id) || !i) return;
    const im = d.createElement('img'); im.src = `${root.Sala.BASE}objetos/${id}.webp`; im.alt = ''; im.width = im.height = 420; im.decoding = 'async'; im.loading = 'lazy'; im.className = 'pieza-s';
    i.replaceWith(im); a.classList.toggle('apagada', !n);
  });
}

function vestir() {
  const app = x && x.$app; if (!app || !on()) return;
  titulo(app);
  app.querySelectorAll('.practica').forEach(hoja);
  mazos(app);
  if (d.body.dataset.ruta === 'progreso') repisa(app);
}

root.SalaEstaciones = {
  cortas,
  // La cáscara avisa en cada ruta; el oyente se pone una vez.
  mirar(ctx) {
    x = ctx; if (!root.location.hash.startsWith('#/practica')) antes = '';
    if (!mira) { mira = new MutationObserver(vestir); mira.observe(x.$app, { childList: true }); }
  },
  apagar() { if (mira) mira.disconnect(); mira = null; x = null; antes = ''; },
};
})(typeof window !== 'undefined' ? window : globalThis);
