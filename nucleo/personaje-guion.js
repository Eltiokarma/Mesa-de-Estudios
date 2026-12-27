/*
 * Un compañero que cuenta un guion con su voz (docs/personajes-guion.md). Une el audio con el cuerpo de nucleo/personaje.js:
 * la boca sigue la grabación, y la cara, la mirada y las manos siguen lo que se dice y lo que aparece en el dibujo.
 *
 *   const d = PersonajeGuion.director(actor, { alumno, punto, mirada, lado, quieto })
 *      alumno() y punto(x, y, que) dicen dónde está cada cosa en metros; mirada, si va, es a dónde gira la cabeza (por defecto, punto)
 *      gestos: { abre: 'ofrece' } cambia un gesto por otro; sirve si se le ve de cerca y las manos quedarían fuera del cuadro
 *   d.frase(frase, senas)    empieza una frase:  { cara, sub, dur, boca, cues }  y sus señas  [[segundo, x, y, que, marco…], …]
 *   d.en(t)                  en qué segundo del audio va; se llama en cada cuadro. Pausar, repetir o saltar funciona solo
 *   d.espera(cara)           terminó de hablar y es el turno del alumno;   d.calla() cierra la boca (pausa)
 *   d.sigue(x, y)            no habla: mira cómo se mueve algo del dibujo; sin argumentos, vuelve al alumno
 *
 * `plan(frase, senas)` es pura: devuelve la lista de acciones con su segundo. Aquí no hay relojes: el único es el del audio.
 */
(function (root, fabrica) { const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.PersonajeGuion = api; })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
// Las caras del guion, dichas con las diez expresiones de la guía (E0 a E9) y, si acaso, un gesto corto al empezar.
const CARAS = {
  calma: ['E0'], explica: ['E1'], curioso: ['E2'], piensa: ['E4'], uy: ['E5'], duda: ['E8'], escucha: ['E1'],
  alegria: ['E7', 'asiente'], sorpresa: ['E6', 'enmarca'], complice: ['E7'],
};
const PASO = .04;                       // la boca viene en cuadros de 40 ms
const ANTES = .32, MANO = .16;          // los ojos van primero; la mano llega justo con lo que aparece
const VE = .8;                          // cuánto mira lo que señala antes de volver a la cara del alumno
const SOSTIENE = 2, JUNTAS = 2.1;     // cuánto se queda señalando, y cuándo dos señas son un solo recorrido
const CADA = 2.6;                       // las manos no acompañan más seguido que esto

/** Dónde vuelve a hablar después de callar un rato: ahí caen los gestos, como en una persona. */
function arranques(boca, callado = 8) {
  const r = []; let cero = callado; for (let i = 0; i < (boca || '').length; i++) { if (boca[i] === '0') { cero++; continue; } if (cero >= callado) r.push(+(i * PASO).toFixed(2)); cero = 0; } return r;
}
const pregunta = f => /\?\s*$/.test(f.sub || '');

/** La actuación de una frase: [{ t, haz, … }] en orden. haz: cara · mira · senala · suelta · gesto */
function plan(f, senas = []) {
  const l = [], dur = f.dur || 0, c = CARAS[f.cara] || CARAS.calma, S = senas.filter(s => s[0] <= dur).slice().sort((a, b) => a[0] - b[0]);
  l.push({ t: 0, haz: 'cara', cara: c[0] });
  if (f.cara === 'piensa' && !(S[0] && S[0][0] < 1.2) && dur > 2) l.push({ t: .02, haz: 'mira', a: 'aparte' }, { t: .85, haz: 'mira', a: 'alumno' });
  // Señas: mira, señala y, si lo que sigue tarda, vuelve al alumno.
  const ocupado = []; S.forEach((s, i) => {
    const [t, x, y, que, ...marco] = s, sig = S[i + 1], fin = sig && sig[0] - t < JUNTAS ? null : Math.min(dur, t + SOSTIENE);
    l.push({ t: Math.max(0, t - ANTES), haz: 'mira', a: 'punto', x, y, que }); if (que !== 'mira') l.push({ t: Math.max(0, t - MANO), haz: 'senala', x, y, que, marco });
    // Ya mostró qué es: mientras la mano sigue ahí, le habla al alumno a la cara.
    if ((fin === null ? sig[0] : fin) - t > VE + .7) l.push({ t: t + VE, haz: 'mira', a: 'alumno' });
    ocupado.push([t - .9, fin === null ? sig[0] : fin + .35]); if (fin !== null) { l.push({ t: fin, haz: 'mira', a: 'alumno' }); if (que !== 'mira') l.push({ t: fin, haz: 'suelta' }); }
  });
  const libre = (t, h) => !ocupado.some(([a, b]) => t < b && t + h > a); let ultimo = -9, lado = 0;
  if (c[1] && libre(0, .9)) { l.push({ t: .05, haz: 'gesto', gesto: c[1] }); ultimo = .05; }
  // Una pregunta termina con la mano abierta hacia el alumno: le toca a él.
  const cede = f.cara === 'escucha' || (pregunta(f) && dur > 1.2) ? Math.max(.1, dur - 1.1) : null;
  if (f.cara !== 'escucha') for (const a of arranques(f.boca)) { if (a - ultimo < CADA || a > dur - .9 || !libre(a, 1.1) || (cede !== null && a > cede - 1)) continue; l.push({ t: Math.max(0, a - .06), haz: 'gesto', gesto: lado++ % 3 === 1 ? 'enmarca' : 'abre' }); ultimo = a; }
  if (cede !== null && libre(cede, .6)) l.push({ t: cede, haz: 'mira', a: 'alumno' }, { t: cede, haz: 'gesto', gesto: 'espera', sostiene: true });
  const peso = { cara: 0, suelta: 1, mira: 2, gesto: 3, senala: 4 }; return l.sort((a, b) => a.t - b.t || peso[a.haz] - peso[b.haz]);
}

function director(actor, op = {}) {
  const alumno = op.alumno || (() => [0, 1.3, 3]), punto = op.punto || ((x, y) => [x, y, 0]), mirada = op.mirada || punto, llama = v => (typeof v === 'function' ? v() : v), quieto = () => !!llama(op.quieto), planes = new Map();
  let f = null, l = [], k = 0, antes = 0, dedo = null, sigo = false, fijo = false;
  const cual = g => (llama(op.gestos) || {})[g] || g;
  const suelta = () => { dedo = null; fijo = false; actor.soltar(); };
  const mira = a => { if (a.a === 'alumno') actor.mirar(alumno()); else if (a.a === 'aparte') { const p = alumno(), s = llama(op.lado) === 'I' ? 1 : -1; actor.mirar([p[0] + s * 1.5, p[1] + 1.1, p[2]]); } else actor.mirar(mirada(a.x, a.y, a.que)); };
  function haz(a) {
    if (a.haz === 'cara') actor.expresion(a.cara); else if (a.haz === 'mira') mira(a); else if (a.haz === 'suelta') suelta();
    else if (a.haz === 'senala') { dedo = a; fijo = false; actor.apunta(punto(a.x, a.y, a.que)); }
    else if (!quieto() || a.sostiene) { fijo = !!a.sostiene; actor.gesto(cual(a.gesto), { sostiene: a.sostiene, lado: llama(op.lado) === 'D' ? 'I' : 'D' }); }      // las manos que acompañan, del lado contrario al dibujo
  }
  function frase(g, senas) { f = g; sigo = false; const c = planes.get(g); l = c || plan(g, senas); planes.set(g, l); k = 0; antes = 0; if (dedo || fijo) suelta(); actor.mirar(alumno()); en(0); }
  function en(t) {
    if (!f) return; if (t < antes - .25) { k = 0; if (dedo || fijo) suelta(); } antes = t;
    // Si se saltó un trozo, no repite cada gesto perdido: se pone como habría quedado.
    if (k < l.length && l[k].t < t - 1) { const v = {}; while (k < l.length && l[k].t <= t) { const a = l[k++]; if (a.haz === 'suelta') delete v.mano; else if (a.haz === 'senala' || a.sostiene) v.mano = a; else if (a.haz !== 'gesto') v[a.haz] = a; } for (const a of [v.cara, v.mira, v.mano]) if (a) haz(a); }
    while (k < l.length && l[k].t <= t) haz(l[k++]);
    actor.hablar(f.boca ? +(f.boca[Math.floor((t + PASO) / PASO)] || 0) : 0);
  }
  return {
    frase, en, calla() { actor.hablar(null); },
    espera(cara) { f = null; sigo = false; actor.hablar(null); if (dedo) suelta(); if (cara) actor.expresion((CARAS[cara] || CARAS.calma)[0]); actor.mirar(alumno()); if (!fijo) { fijo = true; actor.gesto(cual('espera'), { sostiene: true, lado: llama(op.lado) === 'D' ? 'I' : 'D' }); } },
    cara(c, gesto) { f = null; actor.hablar(null); if (dedo || fijo) suelta(); actor.expresion((CARAS[c] || CARAS.calma)[0]); actor.mirar(alumno()); if (gesto) actor.gesto(gesto); },
    sigue(x, y, que) { if (x === undefined) { if (sigo) { sigo = false; actor.mirar(alumno()); } return; } if (!sigo) { sigo = true; f = null; actor.hablar(null); if (dedo || fijo) suelta(); actor.expresion('E1'); } actor.mirar(mirada(x, y, que)); },
    get senala() { return dedo && { x: dedo.x, y: dedo.y, que: dedo.que, marco: dedo.marco }; }, get plan() { return l; },
  };
}
return { CARAS, plan, arranques, director };
});
