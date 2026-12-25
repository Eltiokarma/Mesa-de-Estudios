/* Cáscara de la sala: las tres distancias (sala, curso, unidad) sobre las rutas de siempre (docs/sala.md).
 * La llama app/app.js cuando la sala está encendida: SalaApp.vista(ctx, ruta, partes, clasica).
 * Lo que la sala todavía no dibuja (teoría, práctica, perfil…) lo pinta la pantalla de siempre, con la piel de la sala. */
(function (root) {
'use strict';
const S = root.Sala, esc = S.esc, E = encodeURIComponent;
let e = null, arco = null, antes = null, pieza = null, borrador = [];
const NIVEL = { sala: 0, curso: 1, unidad: 2, dentro: 3 };
const caja = () => { let x = document.getElementById('sala'); if (!x) { x = document.createElement('div'); x.id = 'sala'; document.body.insertBefore(x, document.body.firstChild); } return x; };
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const limpiar = () => { if (arco) arco.soltar(); arco = null; if (pieza && pieza.soltar) pieza.soltar(); pieza = null; borrador.forEach(f => f()); borrador = []; };

const PRINCIPAL = [{ id: 'sala', href: '#/inicio', icono: 'sala', texto: 'Sala' }, { id: 'buscar', href: '#buscar', icono: 'buscar', texto: 'Buscar' },
  { id: 'progreso', href: '#/progreso', icono: 'avance', texto: 'Avance' }, { id: 'perfil', href: '#/perfil', icono: 'perfil', texto: 'Perfil' }];
// Las estaciones de una unidad: solo las que existen.
const estaciones = u => [u.teoria && { id: 'teoria', icono: 'ideas', texto: 'Ideas' }, u.teoria && { id: 'teoria/ejemplos', icono: 'ejemplos', texto: 'Ejemplos' },
  u.teoria && { id: 'teoria/laboratorio', icono: 'laboratorio', texto: 'Laboratorio' }, { id: 'ejercicios', icono: 'ejercicios', texto: 'Ejercicios' },
  u.teoria && { id: 'teoria/glosario', icono: 'glosario', texto: 'Glosario' }].filter(Boolean).map(x => Object.assign(x, { href: `#/unidad/${E(u.id)}/${x.id}` }));
const estacionDe = sub => (/^teoria\/(ejemplos|laboratorio|glosario)/.exec(sub) || [/^teoria/.test(sub) ? 'teoria' : /^(ejercicios|camino)/.test(sub) ? 'ejercicios' : ''])[0];

function cabecera({ volver, aVolver, ruta, titulo, extra = '', mini = '' }) {
  e.cab.classList.remove('larga'); e.cab.innerHTML = `${volver ? `<a class="s-btn s-red" href="${esc(volver)}" aria-label="${esc(aVolver)}">${S.icono('volver')}</a>` : ''}${mini}
    <div class="tx">${ruta ? `<p class="ruta">${esc(ruta)}</p>` : ''}<h1 tabindex="-1">${esc(titulo)}</h1></div>${extra}`;
}
const botonLista = `<button type="button" class="s-btn s-red" data-lista aria-label="Ver todo en lista">${S.icono('lista')}</button>`;
function consola(items, activo, nombre, mando = '') {
  e.consola.innerHTML = mando; S.consola(e.consola, items, activo, nombre);
  const b = e.consola.querySelector('[data-id="buscar"]'); if (b) b.addEventListener('click', ev => { ev.preventDefault(); buscar(); });
}
// El mando del arco: anterior, dónde estás y siguiente.
const mando = que => `<div class="mando"><button type="button" class="s-btn s-red" data-paso="-1" aria-label="${que} anterior">${S.icono('antes')}</button>
  <p class="lugar" style="margin:0"></p><button type="button" class="s-btn s-red" data-paso="1" aria-label="${que} siguiente">${S.icono('sigue')}</button></div>`;
function atarMando(n, vuelta) {
  const bs = [...e.consola.querySelectorAll('[data-paso]')]; bs.forEach(b => { b.onclick = () => arco.ir(arco.k + +b.dataset.paso); });
  return (k, titulo, sub) => { e.consola.querySelector('.lugar').innerHTML = `${esc(titulo)}<small>${esc(sub)}</small>`;
    bs.forEach(b => { const fuera = !vuelta && (k + +b.dataset.paso < 0 || k + +b.dataset.paso >= n); b.setAttribute('aria-disabled', String(fuera)); b.style.opacity = fuera ? '.4' : ''; }); };
}

// ---------- Sala: los cursos ----------
const quieta = id => `${S.BASE}objetos/${id}.webp`, giro = id => `${S.BASE}objetos/${id}-giro.webp`;
// Tu lección: lo último que dejaste a medias, puesto sobre la mesa. null si es tu primera vez o si no hay nada que seguir.
function leccion(x) {
  const p = x.seguir(); if (!p) return null;
  const [, r, a, b] = p.hash.split('/').map(decodeURIComponent), u = x.unidadPorId(r === 'practica' ? b || '' : a || ''), c = u && x.cursoDeUnidad(u.id); if (!c) return null;
  const que = p.titulo.startsWith(u.nombre) ? p.titulo.slice(u.nombre.length).replace(/^[\s·:,–-]+/, '') : p.titulo;
  return { hash: p.hash, u, c, que };
}
// La entrada: llegas a tu mesa con la lección a la mano; los cursos están a los lados.
function vSala(x) {
  const cs = x.cat.cursos.filter(c => x.unidadesDe(c, x.est.uni).length), guardado = sessionStorage.getItem('sala-curso'), l = leccion(x), m = l ? 1 : 0, n = cs.length + m;
  const visto = cs.findIndex(c => c.id === guardado), k0 = visto < 0 ? 0 : visto + m, nuevo = !l && !Object.keys(x.est.vistas || {}).length && !cs.some(c => x.avance(c, x.est.uni) > 0);
  // El equipo pide menos movimiento y nadie eligió en Perfil: se respeta, se avisa una vez y se puede cambiar aquí mismo.
  const avisa = S.quieto() && !(x.est.prefs || {}).movimiento;
  const pct = c => Math.round(x.avance(c, x.est.uni) * 100);
  cabecera({ ruta: x.est.nombre ? `Hola, ${x.est.nombre}` : 'Mesa de Estudios', titulo: nuevo ? 'Elige tu primer curso' : 'Tu mesa de estudios',
    extra: `<span class="sala-racha" title="Días seguidos de estudio"><svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.5 1 2 1.5 2C11 8 10.5 5.5 12 3z"/></svg>${x.racha()}<span class="sala-lector"> ${x.racha() === 1 ? 'día seguido' : 'días seguidos'}</span></span>${botonLista}` });
  consola(PRINCIPAL, 'sala', 'Secciones', `<div class="pendientes">${avisa ? '<div class="sala-seguir calma" role="group" aria-label="Tu equipo pide reducir el movimiento"><span>Movimiento reducido</span><button type="button" data-mover="si">Activar</button><button type="button" data-mover="no">Dejar así</button></div>' : ''}${x.salidas().map(z => `<a class="sala-seguir" href="${esc(z.href)}"><b>Prueba de salida de ${esc(z.nombre)}</b></a>`).join('')}${x.repaso() ? `<a class="sala-seguir" href="#/repaso"><span>Repaso de hoy:</span><b>${plural(x.repaso(), 'pregunta', 'preguntas')}</b></a>` : ''}</div>` + mando('Panel'));
  e.nivel('sala');
  e.consola.querySelectorAll('[data-mover]').forEach(b => b.addEventListener('click', () => {
    const si = b.dataset.mover === 'si'; x.mover(b.dataset.mover); b.closest('.calma').remove();
    e.decir(`${si ? 'Movimiento completo' : 'Movimiento reducido'}. Se cambia en Perfil.`); if (arco) arco.enfocar(); if (si) e.llegar(false);
  }));
  const lugar = atarMando(n, true);
  let espera = 0, cambia = 0, puesto = false, obj = null;
  // El cuarto cambia cuando el arco se queda quieto: dos fondos a pantalla completa en pleno movimiento daban tirones.
  const cuarto = id => { clearTimeout(cambia); if (!puesto) { puesto = true; return e.curso(id); } cambia = setTimeout(() => e && e.curso(id), 320); };
  // El aro va a los pies del objeto: justo encima del texto del panel de frente.
  const ponerAro = () => { const a = e.piso.querySelector('.aro'), p = e.piso.querySelector('.arco-item.centro .pie'); if (!a || !p) return;
    const li = p.closest('.arco-item'); a.style.top = `${e.piso.clientHeight / 2 - li.offsetHeight / 2 + p.offsetTop - 44}px`; };
  const alCentro = k => {
    const c = cs[k - m], aro = e.piso.querySelector('.aro'); clearTimeout(espera); if (aro) aro.hidden = true;
    if (!c) { sessionStorage.removeItem('sala-curso'); cuarto(l.c.id); lugar(k, 'Tu lección', 'Los cursos están a los lados'); e.decir(`Tu lección: ${l.u.nombre}, de ${l.c.nombre}`); return; }
    sessionStorage.setItem('sala-curso', c.id); cuarto(c.id);
    lugar(k, c.nombre, `Curso ${k - m + 1} de ${cs.length}`); e.decir(`${c.nombre}, curso ${k - m + 1} de ${cs.length}`);
    espera = setTimeout(() => {   // la vuelta completa se baja solo del curso en el que te quedas
      const li = e.piso.querySelector(`.arco-item[data-k="${k}"] .obj`); if (!li || !aro) return;
      let d = li.querySelector('.objeto'); if (!d) { d = document.createElement('span'); li.prepend(d); }
      if (obj) obj.soltar(); obj = S.objeto(d, { quieta: quieta(c.id), src: giro(c.id), cuadros: 24 });
      ponerAro(); aro.hidden = false; S.aro(aro, obj, `Girar el objeto de ${c.nombre}`);
    }, 450);
  };
  borrador.push(() => { clearTimeout(espera); clearTimeout(cambia); if (obj) obj.soltar(); });
  return { pintar() {
    e.piso.innerHTML = '<div class="nivel-s" style="position:absolute;inset:0"><div class="riel-s"></div><div class="aro" hidden></div></div>';
    const mueve = pos => e.paralaje(-14 * Math.sin(pos * Math.PI * 2 / n));
    const suya = l && { id: 'leccion', href: l.hash, curso: l.c.id, titulo: l.u.nombre, clase: 'con-relieve leccion', abre: 'Continuar', detalle: [l.c.nombre, l.que].filter(Boolean).join(' · '),
      figura: `<span class="lam-s">${S.relieve(x.dibujo(l.c, l.u), 6, 5)}</span><span class="marca-s aqui">Tu lección</span>` };
    arco = S.arco(e.piso.querySelector('.riel-s'), [suya, ...cs.map(c => ({ id: c.id, curso: c.id, href: `#/curso/${E(c.id)}`, titulo: c.nombre, clase: 'con-objeto',
      figura: `<span class="obj"><img src="${quieta(c.id)}" alt="" width="420" height="420" decoding="async"></span>`,
      abre: 'Entrar', html: `<span class="avance-s" style="--va:${pct(c)}%"><span>${plural(x.unidadesDe(c, x.est.uni).length, 'tema', 'temas')}</span><i></i><span>${pct(c)} %</span></span>` }))].filter(Boolean),
    { k: k0, nombre: 'Tu lección y tus cursos', vuelta: true, alCambiar: alCentro, alMover: mueve });
    // El dibujo propio del tema llega con los de su curso; mientras, la viñeta.
    if (l) x.dibujos(l.c).then(() => { const f = e && e.piso.querySelector('.leccion .lam-s'); if (f) f.innerHTML = S.relieve(x.dibujo(l.c, l.u), 6, 5); });
    alCentro(k0); ponerAro(); if (root.ResizeObserver) { const ro = new ResizeObserver(ponerAro); ro.observe(e.piso); borrador.push(() => ro.disconnect()); }
  }, enfocar: () => arco.enfocar() };
}

// ---------- Curso: sus unidades ----------
function vCurso(x, id) {
  const c = x.cat.cursos.find(k => k.id === id), m = x.mapa(c), ns = m.ramas.flatMap((r, i) => r.pisos.flat().map((n, j) => Object.assign({ rama: i, orden: j }, n)));
  const ult = sessionStorage.getItem('ultima-unidad'); let k0 = ns.findIndex(n => n.id === ult);
  if (k0 < 0) k0 = Math.max(0, ns.findIndex(n => m.siguiente && n.id === m.siguiente.id));
  const nombres = ids => ids.map(p => (x.unidadPorId(p) || {}).nombre).filter(Boolean).join(' y ');
  cabecera({ volver: '#/inicio', aVolver: 'Volver a la sala', ruta: `${plural(ns.length, 'tema', 'temas')} · ${Math.round(x.avance(c, x.est.uni) * 100)} % estudiado`, titulo: c.nombre,
    mini: `<img class="mini" src="${quieta(c.id)}" alt="" width="56" height="56">`, extra: botonLista });
  consola(PRINCIPAL, '', 'Secciones', mando('Tema')); e.nivel('curso'); e.curso(c.id);
  const lugar = atarMando(ns.length);
  const alCentro = k => { const n = ns[k], r = m.ramas[n.rama]; lugar(k, r.nombre, `Tema ${n.orden + 1} de ${r.nodos.length}`); e.decir(`${n.unidad.nombre}, tema ${k + 1} de ${ns.length}`);
    sessionStorage.setItem('ultima-unidad', n.id);
    e.piso.querySelectorAll('.ramas-s button').forEach((b, i) => { if (i === n.rama) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: S.quieto() ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); }); };
  return { pintar() {
    e.piso.innerHTML = `<div class="nivel-s con-ramas" style="position:absolute;inset:0"><div class="ramas-s" role="group" aria-label="Ramas de ${esc(c.nombre)}">${m.ramas.map((r, i) => `<button type="button" data-rama="${i}">${esc(r.nombre)} · ${r.hechas}/${r.nodos.length}</button>`).join('')}</div><div class="riel-s"></div></div>`;
    arco = S.arco(e.piso.querySelector('.riel-s'), ns.map(n => { const aqui = m.siguiente && m.siguiente.id === n.id, u = n.unidad;
      return { id: n.id, href: `#/unidad/${E(n.id)}`, titulo: u.nombre, clase: `con-relieve${n.abierta ? '' : ' cerrada'}`, abre: n.abierta ? 'Abrir' : 'Ver qué falta',
        detalle: n.abierta ? (u.teoria ? plural(u.teoria.ideas || 0, 'idea', 'ideas') : 'Ejercicios') : `Se abre con ${nombres(n.faltan)}`,
        figura: `<span class="lam-s">${S.relieve(x.dibujo(c, u), 4, 4)}</span>${n.hecha ? `<span class="marca-s ok">${S.icono('hecho')}Estudiada</span>` : aqui ? '<span class="marca-s aqui">Sigue aquí</span>' : n.abierta ? '' : `<span class="marca-s">${S.icono('candado')}Cerrada</span>`}` }; }),
    { k: k0, nombre: `Temas de ${c.nombre}`, alCambiar: alCentro, alMover: e.paralajeDe(ns.length) });
    e.piso.querySelectorAll('[data-rama]').forEach(b => { b.onclick = () => arco.ir(ns.findIndex(n => n.rama === +b.dataset.rama)); });
    alCentro(k0);
  }, enfocar: () => arco.enfocar() };
}

// ---------- Unidad: la mesa ----------
function vUnidad(x, c, u) {
  x.visitar(u);
  const st = (x.est.teoria || {})[u.id] || {}, tit = (u.teoria && u.teoria.titulos) || {}, ids = Object.keys(tit), hecha = i => !!((st.ideas || {})[i] || {}).hecha;
  const sigue = ids.find(i => !hecha(i)), k = ids.indexOf(sigue), marcada = !!(x.est.marcadas || {})[u.id], base = `#/unidad/${E(u.id)}`;
  const algo = ids.some(hecha) || Object.keys(st.ideas || {}).length > 0;
  const ir = !u.teoria ? { href: `${base}/ejercicios`, t: 'Hacer ejercicios', h: 'Este tema se practica con ejercicios' }
    : sigue ? { href: `${base}/teoria/${E(sigue)}`, t: algo ? 'Seguir' : 'Empezar', h: `Idea ${k + 1}: ${tit[sigue]}` } : { href: `${base}/ejercicios`, t: 'Practicar', h: 'Terminaste las ideas. Ahora toca practicar' };
  cabecera({ volver: `#/curso/${E(c.id)}`, aVolver: `Volver a ${c.nombre}`, ruta: c.nombre, titulo: u.nombre });
  consola(estaciones(u), '', 'Estaciones del tema'); e.nivel('unidad'); e.curso(c.id);
  return { pintar() {
    e.piso.innerHTML = `<div class="mesa mesa-u"><div class="mesa-escena"><div class="tema-3d" role="img" aria-label="Dibujo del tema ${esc(u.nombre)}"></div><div class="aro"></div></div>
      <section class="mesa-lado s-panel" aria-label="Lo que sigue"><h2>${esc(ir.h)}</h2><a class="s-btn pri" href="${esc(ir.href)}">${ir.t}</a>
        ${ids.length ? `<ol class="ideas-s">${ids.map((i, j) => `<li${hecha(i) ? ' class="hecha"' : ''}><a href="${base}/teoria/${E(i)}"${i === sigue ? ' aria-current="step"' : ''}><span class="n">${hecha(i) ? S.icono('hecho') : j + 1}</span><span>${esc(tit[i])}${hecha(i) ? '<span class="sala-lector"> (terminada)</span>' : ''}</span></a></li>`).join('')}</ol>` : ''}</section>
      <section class="mesa-mando s-panel" aria-label="Más de este tema">${u.apertura ? '<div class="intro-s" hidden><h2></h2><button type="button" class="s-btn">Leer la introducción</button></div>' : ''}
        <p class="temas-s">${esc(u.temas.join(' · '))}</p>
        <div class="mas-s">${u.teoria ? `<a class="s-btn" href="${base}/entrada">Prueba del tema</a>` : ''}<a class="s-btn" href="${base}/examen">Simulacro</a><a class="s-btn" href="${base}/pregunta">Preguntar al profesor</a>
        <button type="button" class="s-btn" data-marcar aria-pressed="${marcada}">${S.icono(marcada ? 'hecho' : 'ejemplos')}<span>${marcada ? 'Estudiada' : 'Ya la estudié'}</span></button></div></section></div>`;
    S.aro(e.piso.querySelector('.aro'), S.escultura(e.piso.querySelector('.tema-3d'), x.dibujo(c, u)), 'Girar el dibujo del tema');
    e.piso.querySelector('[data-marcar]').onclick = ev => { const on = x.marcar(u), b = ev.currentTarget; b.setAttribute('aria-pressed', String(on)); b.innerHTML = `${S.icono(on ? 'hecho' : 'ejemplos')}<span>${on ? 'Estudiada' : 'Ya la estudié'}</span>`; e.decir(on ? 'Marcada como estudiada' : 'Se quitó la marca'); };
    const intro = e.piso.querySelector('.intro-s');
    if (intro) x.apertura(u).then(def => { if (!def || !intro.isConnected) return; intro.querySelector('h2').textContent = def.titulo; intro.hidden = false;
      intro.querySelector('button').onclick = () => { const d = hoja('Introducción'), h = document.createElement('div'); d.classList.add('lectura'); d.querySelector('.cuerpo').appendChild(h); x.pintarApertura(h, def); }; }, () => {});
  }, enfocar: () => e.cab.querySelector('h1').focus({ preventScroll: true }) };
}

// ---------- Lista completa y búsqueda ----------
const llano = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function hoja(titulo, conBusqueda) {
  const d = document.createElement('dialog'); d.className = 'sala-hoja'; d.setAttribute('aria-label', titulo);
  d.innerHTML = `<header>${conBusqueda ? '<input type="search" id="sala-q" aria-label="Buscar un tema" placeholder="Busca un tema: vectores, porcentajes…" autocomplete="off">' : `<h2>${esc(titulo)}</h2>`}<button type="button" class="s-btn s-red" aria-label="Cerrar"><svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><div class="cuerpo"></div>`;
  document.body.appendChild(d); d.querySelector('header button').onclick = () => d.close();
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('li a')) d.close(); }); d.addEventListener('close', () => d.remove());
  d.showModal(); return d;
}
const filas = (x, us) => `<ul>${us.map(([c, u, d]) => `<li><a href="#/unidad/${E(u.id)}"><span>${esc(u.nombre)}${d ? `<br><small>${esc(d)}</small>` : ''}</span><small>${x.estudiada(u) ? 'Estudiada' : x.estado(c, u.id).abierta ? '' : 'Cerrada'}</small></a></li>`).join('')}</ul>`;
let ctx = null;
function lista() {
  const x = ctx, c = x.cat.cursos.find(k => k.id === (e.el.dataset.nivel === 'sala' ? '' : e.el.dataset.salaCurso));
  const d = hoja(c ? `Temas de ${c.nombre}` : 'Todos los cursos'), por = id => x.unidadPorId(id);
  d.querySelector('.cuerpo').innerHTML = c ? x.mapa(c).ramas.map(r => `<h3>${esc(r.nombre)}</h3>${filas(x, r.pisos.flat().map(n => [c, por(n.id)]))}`).join('')
    : `<ul>${x.cat.cursos.filter(k => x.unidadesDe(k, x.est.uni).length).map(k => `<li><a href="#/curso/${E(k.id)}"><span>${esc(k.nombre)}</span><small>${plural(x.unidadesDe(k, x.est.uni).length, 'tema', 'temas')} · ${Math.round(x.avance(k, x.est.uni) * 100)} %</small></a></li>`).join('')}</ul>
      <h3>Tu día</h3><ul><li><a href="#/cierre"><span>Terminar por hoy</span></a></li><li><a href="#/otro"><span>Otro alumno en esta PC</span></a></li></ul>`;
}
function buscar() {
  const x = ctx, d = hoja('Buscar', true), q = d.querySelector('input'), cuerpo = d.querySelector('.cuerpo');
  const todas = x.cat.cursos.flatMap(c => c.unidades.map(u => ({ c, u, n: llano(u.nombre), t: llano([u.nombre, ...(u.temas || []), ...Object.values((u.teoria && u.teoria.titulos) || {})].join(' ')) })));
  const pintar = () => { const p = llano(q.value).trim().split(/\s+/).filter(Boolean);
    if (!p.length) { cuerpo.innerHTML = '<p class="nada">Escribe el nombre de un tema o de una idea.</p>'; return; }
    const r = todas.filter(z => p.every(w => z.t.includes(w))).sort((a, b) => p.every(w => b.n.includes(w)) - p.every(w => a.n.includes(w))).slice(0, 30);
    cuerpo.innerHTML = r.length ? filas(x, r.map(z => [z.c, z.u, z.c.nombre])) : `<p class="nada">Ningún tema dice «${esc(q.value.trim())}». Prueba con otra palabra.</p>`; };
  q.oninput = pintar; pintar(); q.focus();
}
S.buscar = buscar;

// La cámara cruza la puerta una vez al día; el resto del día, solo el último paso. Nunca hace esperar (Sala.escenario, llegar).
function llegar() {
  const hoy = new Date().toLocaleDateString('en-CA'); let ya = false;
  try { ya = localStorage.getItem('sala-llegada') === hoy; localStorage.setItem('sala-llegada', hoy); } catch { /* sin almacenamiento */ }
  e.llegar(ya);
}

// ---------- Rutas ----------
// Devuelve true si la sala pintó la ruta; si no, la pintó la pantalla de siempre dentro de la sala.
function vista(x, ruta, partes, clasica) {
  ctx = x; const raiz = caja(); raiz.hidden = false;
  if (!e) { e = S.escenario(raiz, {}); e.paralajeDe = n => pos => e.paralaje(-(pos - (n - 1) / 2) * Math.min(14, 60 / n));
    e.cab.addEventListener('click', ev => { if (ev.target.closest('[data-lista]')) lista(); });
    // Dentro de una estación la cabecera se va con la página: el laboratorio necesita todo el alto. La consola se queda.
    addEventListener('scroll', () => { if (e) e.cab.style.setProperty('--sube', `${-Math.min(root.scrollY, 100)}px`); }, { passive: true }); }
  const id = decodeURIComponent(partes[0] || ''), sub = partes.slice(1).map(decodeURIComponent).join('/');
  const c = ruta === 'curso' ? x.cat.cursos.find(k => k.id === id) : ruta === 'unidad' ? x.cursoDeUnidad(id) : null, u = c && ruta === 'unidad' ? x.unidadPorId(id) : null;
  limpiar(); e.cab.style.removeProperty('--sube'); let nivel, v = null;
  if (ruta === 'inicio' || ruta === 'cursos') { nivel = 'sala'; v = () => vSala(x); }
  else if (ruta === 'curso' && c) { nivel = 'curso'; v = () => vCurso(x, id); }
  else if (u && !sub && x.estado(c, id).abierta) { nivel = 'unidad'; v = () => vUnidad(x, c, u); }
  else nivel = 'dentro';
  const primera = antes === null, dir = primera ? 0 : Math.sign(NIVEL[nivel] - NIVEL[antes]); antes = nivel;
  document.body.dataset.sala = nivel;
  if (v) {
    if (root.Holo && Holo.apagar) Holo.apagar(); x.$app.innerHTML = ''; const y = v(); e.pasar(dir, y.pintar);
    if (dir) y.enfocar(); else if (primera && nivel === 'sala') llegar(); return true;
  }
  // Dentro: una pieza nueva si alguien la registró; si no, la pantalla de siempre entre el cielo y la consola.
  e.nivel('dentro'); const deCurso = c || x.cursoDeRuta() || (ruta === 'camino' && (x.cursoDeUnidad(id) || x.cat.cursos.find(k => k.id === id))) || null; if (deCurso) e.curso(deCurso.id); else e.curso('');
  const uu = u || x.unidadDeRuta() || (ruta === 'camino' && x.unidadPorId(id)) || null;
  e.pasar(dir, () => { e.piso.innerHTML = ''; });
  if (uu) { cabecera({ volver: `#/unidad/${E(uu.id)}${u ? '' : '/ejercicios'}`, aVolver: u ? `Volver a ${uu.nombre}` : `Volver a los ejercicios de ${uu.nombre}`, ruta: deCurso ? deCurso.nombre : '', titulo: uu.nombre }); consola(estaciones(uu), estacionDe(u ? sub : 'ejercicios'), 'Estaciones del tema'); }
  else { cabecera({ volver: deCurso ? `#/curso/${E(deCurso.id)}` : '#/inicio', aVolver: deCurso ? `Volver a ${deCurso.nombre}` : 'Volver a la sala', ruta: deCurso ? deCurso.nombre : '', titulo: { progreso: 'Tu avance', perfil: 'Perfil', cierre: 'Terminar por hoy', repaso: 'Repaso de hoy', otro: 'Otro alumno' }[ruta] || (deCurso ? 'Práctica' : 'Mesa de Estudios') });
    consola(PRINCIPAL, ruta, 'Secciones'); }
  if (u && ruta === 'unidad' && x.estado(c, id).abierta) {
    const P = Object.values(root.SalaPiezas || {}).find(p => { try { return p.sirve({ c, u, sub }); } catch { return false; } });
    if (P) { x.$app.innerHTML = ''; const m = document.createElement('div'); m.className = 'mesa'; e.piso.innerHTML = ''; e.piso.appendChild(m); document.body.dataset.sala = 'pieza'; pieza = P.montar(m, { c, u, sub, est: x.est, ctx: x }) || null; return true; }
  }
  if (root.SalaEstaciones) SalaEstaciones.mirar(x);
  if (root.Holo && Holo.mirar) { if (deCurso && /^(unidad|practica|lectura|camino)$/.test(ruta)) Holo.mirar(x, deCurso.id); else Holo.apagar(); }
  clasica(); return false;
}
function apagar() { limpiar(); if (root.Holo && Holo.apagar) Holo.apagar(); if (root.SalaEstaciones) SalaEstaciones.apagar(); const r = document.getElementById('sala'); if (r) r.remove(); e = null; antes = null; delete document.body.dataset.sala; delete document.documentElement.dataset.salaCurso; }
root.SalaApp = { vista, apagar };
})(window);
