/*
 * El enchufe de los cursos 2D en la sala (docs/sala-2d.md, «Cómo se aplica a una unidad»): app/teoria.js sigue llevando la
 * unidad (avance, medición, glosario, sonido) y aquí solo se decide cómo se ve la figura cuando la interfaz de sala está
 * encendida. Con la interfaz de siempre no hace nada.
 *
 *   Plano.enTeoria(fig, P, datos, estado, juego?) → true si pintó la figura; false para que teoria.js la pinte como siempre
 *      juego = { mano } al jugar: mano, si la figura se arrastra
 *   Plano.enMira(fig, zona, P, mira, i, html)      la misma figura en «Mira», y los pasos ya vistos guardados detrás
 */
(function (root) {
  'use strict';
  const Plano = root.Plano; if (!Plano || typeof document === 'undefined') return;
  const on = () => document.documentElement.dataset.interfaz === 'sala';
  const boton = (barra, clase, texto, alTocar) => {
    let b = barra.querySelector('.' + clase);
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = `pl-accion ${clase}`; barra.prepend(b); }
    b.textContent = texto; b.onclick = alTocar; return b;
  };
  const quitar = (barra, clase) => { const b = barra && barra.querySelector('.' + clase); if (b) b.remove(); };

  Plano.enTeoria = (fig, P, datos, estado, juego) => {
    const tipo = Plano.tipoDe(P.id), caja = fig.closest('.te-figcaja'), barra = caja && caja.querySelector('.te-figbarra');
    // Al jugar, una lectura o una figura que se arrastra se queda con su dibujo: sobre él van las manijas y lo que se toca.
    if (!on() || !tipo || P.montar || (juego && (tipo === 'lectura' || (juego.mano && tipo === 'casos')))) { quitar(barra, 'pl-separa'); quitar(barra, 'pl-compara'); return false; }
    const vivo = fig._plano && fig.querySelector(':scope>.pl-frente'), lec = fig.closest('.card') && fig.closest('.card').querySelector('.te-lectura');
    // El caso anterior: se guarda al empezar un gesto nuevo (900 ms sin cambios), no en cada cuadro.
    if (juego && tipo === 'conteo' && vivo) { const d = fig._plano.dibujo(), t = Date.now(); if (d && t - (fig._gesto || 0) > 900) fig._antes = { svg: d.outerHTML, lec: lec ? lec.innerHTML : '' }; fig._gesto = t; }
    if (!vivo) { if (caja) caja.classList.add('pl'); fig._plano = Plano.vista(fig); fig._antes = null; fig._abierto = false; }
    const V = fig._plano; V.pintar(P, datos, estado);
    if (!barra) return true;
    if (V.separable()) {
      const poner = () => { V.separar(fig._abierto ? 1 : 0); boton(barra, 'pl-separa', fig._abierto ? 'Juntar láminas' : 'Separar láminas', () => { fig._abierto = !fig._abierto; poner(); }).setAttribute('aria-pressed', String(!!fig._abierto)); };
      poner();
    } else { quitar(barra, 'pl-separa'); if (fig._abierto) { fig._abierto = false; V.separar(0); } }
    const ahora = V.dibujo(), a = fig._antes;
    let par = fig.querySelector(':scope>.pl-pareja');
    if (juego && a && ahora && a.svg !== ahora.outerHTML) {
      const ver = si => {
        if (par) { par.remove(); par = null; } fig.classList.toggle('compara', si);
        if (si) { fig.insertAdjacentHTML('beforeend', `<div class="pl-pareja">${[['Antes', a.svg, a.lec], ['Ahora', V.dibujo().outerHTML, lec ? lec.innerHTML : '']].map(x => `<section><h4>${x[0]}</h4>${x[1]}<p>${x[2]}</p></section>`).join('')}</div>`); par = fig.lastElementChild; }
        boton(barra, 'pl-compara', si ? 'Guardar el anterior' : 'Comparar con el anterior', () => ver(!si)).setAttribute('aria-pressed', String(si));
      };
      ver(false);
    } else { quitar(barra, 'pl-compara'); if (par) par.remove(); fig.classList.remove('compara'); }
    return true;
  };

  Plano.enMira = (fig, zona, P, m, i, html) => {
    if (!on() || !Plano.enTeoria(fig, P, m.datos, Object.assign({}, m.base || {}, m.pasos[i - 1].estado || {}))) return;
    let r = zona.querySelector('.pl-rastro'); const pie = zona.querySelector('.te-paso');
    if (!r) { const d = document.createElement('div'); d.className = 'pl'; d.innerHTML = '<div></div>'; pie.before(d); r = d.firstChild; r._r = Plano.rastro(r); }
    // En una lectura lo anterior ya queda marcado en la hoja.
    r._r.pintar(Plano.tipoDe(P.id) === 'lectura' ? [] : m.pasos.slice(0, i - 1).map((x, k) => ({ rotulo: `Paso ${k + 1}`, html: x.ecuacion ? html(x.ecuacion) : '' })).filter(x => x.html));
  };
})(typeof self !== 'undefined' ? self : this);
