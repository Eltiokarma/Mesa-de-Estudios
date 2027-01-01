/* Cáscara de la sala: las distancias del aula (tu mesa, el salón entero, un curso, un tema) sobre las rutas de siempre
 * (docs/sala.md). La llama app/app.js cuando la sala está encendida: SalaApp.vista(ctx, ruta, partes, clasica).
 * El lugar lo pinta aula.js; aquí va lo que se lee y se toca. En modo plano (html[data-aula="plana"]) lo mismo va en listas.
 * Lo que la sala no dibuja (teoría, práctica, perfil…) lo pinta la pantalla de siempre, con la piel de la sala. */
(function (root) {
'use strict';
const S = root.Sala, esc = S.esc, E = encodeURIComponent;
let e = null, aula = null, abriendo = null, antes = null, pieza = null, borrador = [], alTocar = null, alLlegar = null;
const caja = () => { let x = document.getElementById('sala'); if (!x) { x = document.createElement('div'); x.id = 'sala'; document.body.insertBefore(x, document.body.firstChild); } return x; };
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
// ---------- Los dos salones (salones.js) ----------
const Z = root.Salones, PUERTA = '<path d="M5 21V4.5L14 3v18z"/><path d="M14 5h5v16h-5M3 21h18M10.6 12v.6"/>', puertaIc = () => `<svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true">${PUERTA}</svg>`;
const conLecciones = x => x.cat.cursos.filter(c => x.unidadesDe(c, x.est.uni).length), pendiente = (x, id) => Z.pendientes(x.cat).find(c => c.id === id) || null;
// Los cursos de un salón en el orden en que se ven al entrar: los que ya se pueden estudiar y los que están en preparación.
const delSalon = (x, s) => { const cs = conLecciones(x), pe = Z.pendientes(x.cat), q = Z.LISTA.find(z => z.id === s).cursos; return { hay: q.map(id => cs.find(c => c.id === id)).filter(Boolean), falta: q.map(id => pe.find(c => c.id === id)).filter(Boolean) }; };
const dejado = () => { try { return localStorage.getItem('sala-salon'); } catch { return null; } }, anota = s => { const c = document.querySelector('.sala-cielo'); if (c) c.dataset.salon = s; try { localStorage.setItem('sala-salon', s); } catch { /* sin almacenamiento */ } };
// Un curso en preparación puede tener ya una lección de muestra (app/pizarra/indice.js): se dice, y no cuenta como avance.
const muestra = id => (root.Pizarras ? Pizarras.de(id).find(q => q.muestra) : null) || null, comoVa = id => (muestra(id) ? 'una lección de muestra' : 'en preparación');
let alSalon = null, estoy = null;      // estoy: { salon, afuera }, lo que dice el aula
const salonAhora = x => (estoy ? estoy.salon : (l => (l && Z.de(l.c.id)) || (Z.LISTA.some(s => s.id === dejado()) ? dejado() : Z.LISTA[0].id))(leccion(x)));
const plana = () => document.documentElement.dataset.aula === 'plana';
const limpiar = () => { alTocar = alLlegar = alSalon = null; avisoSalon(null); if (aula) { aula.letreros([]); aula.invitar([]); aula.quieta(false); } if (pieza && pieza.soltar) pieza.soltar(); pieza = null; borrador.forEach(f => f()); borrador = []; };

const PRINCIPAL = [{ id: 'sala', href: '#/inicio', icono: 'sala', texto: 'Mesa' },
  { id: 'progreso', href: '#/progreso', icono: 'avance', texto: 'Avance' }, { id: 'perfil', href: '#/perfil', icono: 'perfil', texto: 'Perfil' }];
// Las estaciones de una unidad: solo las que existen.
const estaciones = u => [u.teoria && { id: 'teoria', icono: 'ideas', texto: 'Ideas' }, u.teoria && { id: 'teoria/ejemplos', icono: 'ejemplos', texto: 'Ejemplos' },
  u.teoria && { id: 'teoria/laboratorio', icono: 'laboratorio', texto: 'Laboratorio' }, { id: 'ejercicios', icono: 'ejercicios', texto: 'Ejercicios' },
  u.teoria && { id: 'teoria/glosario', icono: 'glosario', texto: 'Glosario' }].filter(Boolean).map(x => Object.assign(x, { href: `#/unidad/${E(u.id)}/${x.id}` }));
const estacionDe = sub => (/^teoria\/(ejemplos|laboratorio|glosario)/.exec(sub) || [/^teoria/.test(sub) ? 'teoria' : /^(ejercicios|camino)/.test(sub) ? 'ejercicios' : ''])[0];

// ---------- Dónde estás: tu mesa › curso › tema › estación › lo que abriste ----------
// Un solo sitio dice quién está encima de quién. Lo leen el botón de volver, el historial del navegador y el sentido del paso.
const MESA = { h: '#/inicio', n: 'tu mesa' };
const partesDe = h => (String(h || '').replace(/^#?\/?/, '') || 'inicio').split('/').filter(Boolean).map(t => { try { return decodeURIComponent(t); } catch { return t; } });
const norma = h => `#/${partesDe(h).map(E).join('/')}`;
function linaje(x, h) {
  const p = partesDe(h), r = p[0]; if (r === 'inicio') return [];
  const nc = c => ({ h: `#/curso/${E(c.id)}`, n: c.nombre }), nu = u => ({ h: `#/unidad/${E(u.id)}`, n: u.nombre }), curso = id => x.cat.cursos.find(k => k.id === id);
  const deU = u => { const c = u && x.cursoDeUnidad(u.id); return c ? [MESA, nc(c), nu(u)] : [MESA]; };
  if (r === 'pizarra') { const q = root.Pizarras && Pizarras.por(p[1]), c = q && (curso(q.curso) || pendiente(x, q.curso)); return c ? [MESA, nc(c)] : [MESA]; }
  if (r === 'unidad') { const l = deU(x.unidadPorId(p[1])); return p.length > 2 ? l : l.slice(0, -1).length ? l.slice(0, -1) : [MESA]; }
  if (/^(practica|papel|lectura|camino)$/.test(r)) { const u = (r === 'camino' && x.unidadPorId(p[1])) || x.unidadDeRuta(h), c = !u && (curso(p[1]) || x.cursoDeRuta(h)); return u ? [...deU(u), { h: `#/unidad/${E(u.id)}/ejercicios`, n: 'los ejercicios' }] : c ? [MESA, nc(c)] : [MESA]; }
  if (r === 'prueba' && curso(p[1])) return [MESA, nc(curso(p[1]))];
  return [MESA];
}
// El historial calca ese orden: «atrás» del navegador o del celular hace lo mismo que el botón de volver, sube un nivel. Lo que es
// hermano (otra idea, otra estación, otro curso) se reemplaza en vez de apilarse. Cada entrada guarda su pila en history.state.
const Rumbo = { pila: null, sirve: true, moviendo: null };
const guardada = () => { try { return (history.state && history.state.mesa) || null; } catch { return null; } };
const camino = h => [...linaje(ctx, h).map(z => z.h), h];
const anotar = (modo, pila) => history[modo]({ mesa: pila }, '', pila[pila.length - 1]);
Rumbo.pasos = (base, pushed, D) => { let m = 0; while (m < base.length && m < D.length && base[m] === D[m]) m++; const meta = Math.min(m, D.length - 1), p = pushed ? base.length : base.length - 1; return { meta: Math.min(meta, p), ir: Math.min(meta, p) - p }; };
Rumbo.iniciar = h => { try { const g = guardada(); if (g && g[g.length - 1] === h) { Rumbo.pila = g; return; } const D = camino(h); D.forEach((_, i) => anotar(i ? 'pushState' : 'replaceState', D.slice(0, i + 1))); Rumbo.pila = D; } catch { Rumbo.sirve = false; } };
// Chrome salta con «atrás» las entradas donde nadie tocó nada: al abrir tu lección desde la mesa, volvería de golpe a la mesa. Si el
// salto fue de más de un nivel, se vuelve a armar el nivel que tocaba.
Rumbo.saltado = () => { const g = guardada(), P = Rumbo.pila; if (!Rumbo.sirve || !g || !P || g.length >= P.length - 1 || !g.every((z, i) => P[i] === z)) return; try { for (let i = g.length; i < P.length - 1; i++) anotar('pushState', P.slice(0, i + 1)); } catch { Rumbo.sirve = false; } };
Rumbo.ordenar = async h => {
  if (!Rumbo.sirve || !Rumbo.pila) return;
  try {
    const g = guardada(); if (g && g[g.length - 1] === h) { Rumbo.pila = g; return; }
    const base = g || Rumbo.pila, D = camino(h), z = Rumbo.pasos(base, !g, D);
    if (z.ir) await new Promise(ya => { const cae = base[z.meta], que = cae === h ? 'popstate' : 'hashchange', fin = () => { clearTimeout(t); removeEventListener(que, fin, true); Rumbo.moviendo = null; ya(); }, t = setTimeout(fin, 400); Rumbo.moviendo = cae; addEventListener(que, fin, true); history.go(z.ir); });
    for (let i = z.meta; i < D.length; i++) anotar(i === z.meta ? 'replaceState' : 'pushState', D.slice(0, i + 1));
    Rumbo.pila = D;
  } catch { Rumbo.sirve = false; if (norma(location.hash) !== h) location.hash = h; }
};

// ---------- Pasar de una pantalla a otra ----------
// Entrar acerca: lo que estaba crece y se apaga, y lo nuevo llega desde atrás. Salir es al revés. Entre hermanos solo se funde.
// Con el movimiento reducido nada cambia de tamaño: se funde y se dice de dónde a dónde.
let turno = 0, saliendo = [], sentido = '';
const hacia = h => { const a = Rumbo.pila || [], D = camino(h); return D.length > a.length && a.every((z, i) => D[i] === z) ? 'entra' : D.length < a.length && D.every((z, i) => a[i] === z) ? 'sale' : D.length === a.length && D[D.length - 2] === a[a.length - 2] ? 'lado' : D.length >= a.length ? 'entra' : 'sale'; };
const anima = (n, de, a, ms, curva) => (n && n.animate ? n.animate([de, a], { duration: ms, easing: curva, fill: 'both' }) : null);
const capas = () => [e.piso.firstElementChild, ctx.$app, e.cab.querySelector('.tx'), sentido === 'lado' ? null : e.consola].filter(Boolean);
const amplia = n => !S.quieto() && (n !== ctx.$app || document.documentElement.dataset.holo) && !n.matches('.tx,.consola');
function salir() {
  saliendo.forEach(a => a.cancel()); saliendo = capas().map(n => anima(n, { opacity: 1, scale: 1 }, { opacity: 0, scale: amplia(n) ? { entra: 1.05, sale: 0.96 }[sentido] || 1 : 1 }, 110, 'cubic-bezier(.4,0,1,1)')).filter(Boolean);
  return saliendo.length ? new Promise(r => setTimeout(r, 110)) : null;
}
function entrar(de) {
  saliendo.forEach(a => a.cancel()); saliendo = []; if (!e) return;
  capas().forEach(n => { const a = anima(n, { opacity: 0, scale: amplia(n) ? { entra: 0.95, sale: 1.04 }[sentido] || 1 : 1 }, { opacity: 1, scale: 1 }, 240, 'cubic-bezier(0,0,.2,1)'); if (a) a.onfinish = () => a.cancel(); });
  const a = (e.cab.querySelector('h1') || {}).textContent || '';
  if (S.quieto() && (sentido !== 'lado' || e.el.dataset.nivel === 'curso') && de && a && de !== a) { const n = document.createElement('p'); n.className = 'rumbo-s'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<span>${esc(de)}</span>${S.icono('sigue')}<b>${esc(a)}</b>`; e.el.querySelectorAll('.rumbo-s').forEach(z => z.remove()); e.el.querySelector('.sala').append(n);
    const z = n.animate && n.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, fill: 'both' }); if (z) z.onfinish = z.oncancel = () => n.remove(); else n.remove(); }
}
if (typeof addEventListener === 'function') addEventListener('hashchange', async ev => {
  if (!e || !ctx || ev.mesa) return; ev.stopImmediatePropagation(); if (Rumbo.moviendo) return;
  Rumbo.saltado(); const t = ++turno, h = norma(location.hash), de = (e.cab.querySelector('h1') || {}).textContent || ''; sentido = hacia(h);
  await Promise.all([Rumbo.ordenar(h), salir()]); if (t !== turno) return;
  const z = new Event('hashchange'); z.mesa = true; dispatchEvent(z); entrar(de);
}, true);

// La cabecera responde dos preguntas: arriba, a dónde se vuelve (siempre un nivel); debajo, dónde estás. A la derecha, siempre en el
// mismo sitio y con otra forma, «Cursos»: cambiar de curso no es volver.
function cabecera({ padre, titulo, dato = '', extra = '' }) {
  e.cab.classList.remove('larga'); e.cab.innerHTML = `<div class="tx">${padre ? `<a class="sube-s" href="${esc(padre.h)}">${S.icono('volver')}<span>Volver a ${esc(padre.n)}</span></a>` : ''}<div class="tit"><h1 tabindex="-1">${esc(titulo)}</h1><p class="ruta">${esc(dato)}</p></div></div>${extra}
    <button type="button" class="s-btn s-cursos" data-cursos aria-haspopup="dialog">${S.icono('cursos')}<span>Cursos</span></button>`;
}
const padreDe = (x, h = location.hash) => { const l = linaje(x, h); return l[l.length - 1] || null; };
function consola(items, activo, nombre, mando = '') {
  e.consola.innerHTML = mando; S.consola(e.consola, items, activo, nombre);
}
const irAula = (d, op) => { if (!aula) { espera = { d, op }; return; } aula.margen(e.cab.offsetHeight, e.consola.offsetHeight); aula.ir(d, op); };
let espera = null, casa = null;

// ---------- El aula: se abre una vez y acompaña a todas las pantallas ----------
function abrirAula(x) {
  if (plana() || aula || abriendo) return abriendo;
  const cursos = conLecciones(x), cr = decodeURIComponent((/^#\/curso\/([^/]+)/.exec(location.hash) || [])[1] || ''), deRuta = Z.de(cr || (x.cursoDeRuta && (x.cursoDeRuta() || {}).id) || ''); estoy = null;
  return (abriendo = x.tres().then(() => Aula.abrir(e.cielo, {
    cursos: cursos.map(c => ({ id: c.id, nombre: c.nombre, unidades: c.unidades.map(u => ({ id: u.id, nombre: u.nombre, rama: u.rama })) })), salon: deRuta || salonAhora(x),
    salonEs: (salon, afuera) => { const k = estoy; estoy = { salon, afuera }; if (!k || k.salon !== salon) anota(salon); if (alSalon) alSalon(); }, preparando: (s, fallo) => avisoSalon(s, fallo),
    hayLeccion: () => !!leccion(ctx), leccion: () => { const l = leccion(ctx); return l ? l.c.id : null; }, pizarra: (g, w, h, s) => tiza(ctx, g, w, h, s),
    tocar: q => { if (alTocar && alTocar(q)) return; if (q.tipo === 'personaje') invita(q.personaje, true); else if (q.tipo === 'modulo') location.hash = `#/curso/${E(q.curso)}`; else if (q.tipo === 'mesa') location.hash = '#/inicio'; else if (q.tipo === 'pizarra') location.hash = '#/progreso'; else if (q.tipo === 'puerta') pasarA(q.salon); else if (q.tipo === 'piso') aula.ir({ tipo: 'libre', x: q.x, z: q.z }); },
    sobre: (q, ev) => senalar(q, ev), tecla: k => usaTecla(k), junto: id => invita(id || enCurso, false, id ? null : e && e.el.dataset.salaCurso),
    lugar: d => { if (alLlegar) alLlegar(d); }, modulo: id => { if (alLlegar) alLlegar({ tipo: 'modulo', curso: id }); },
    lenta: () => { if (!(ctx.est.prefs || {}).aula) { ctx.aula('plana', true); } },
  })).then(a => { aula = a; abriendo = null; e.el.dataset.lista = '1'; const z = espera; espera = null; if (z) irAula(z.d, Object.assign({ golpe: true }, z.op)); if (alLlegar) alLlegar({ tipo: 'lista' }); return a; })
    .catch(err => { abriendo = null; console.warn('Aula', err); ctx.aula('plana', true); }));
}
// Pasar al otro salón caminando; sin `s`, salir al patio. Si la pantalla es otra, primero se vuelve a tu mesa.
function pasarA(s) {
  const d = s ? { tipo: 'mesa', salon: s } : { tipo: 'patio' }; if (!aula || !e) return; const va = () => { casa = s ? { tipo: 'mesa' } : casa; aula.margen(e.cab.offsetHeight, e.consola.offsetHeight); if (!s) aula.pedirPatio().then(() => aula && aula.ir(d), () => avisoSalon(null, 'patio')); else aula.ir(d, { puerta: true }); };
  if (norma(location.hash) === '#/inicio') return va(); location.hash = '#/inicio'; setTimeout(va, 420);
}
// Mientras baja el otro salón se dice, sin tapar nada. Si no hay red, también.
function avisoSalon(s, fallo) {
  let n = e && e.el.querySelector('.prepara-s'); if (!s && !fallo) { if (n) n.remove(); return; } if (!e) return; if (!n) { n = document.createElement('p'); n.className = 'prepara-s'; n.setAttribute('role', 'status'); e.el.querySelector('.sala').append(n); }
  const q = s || fallo, t = q === 'patio' ? 'el patio' : `el ${Z.nombre(q).toLowerCase()}`; n.classList.toggle('falla', !s); n.textContent = s ? `Preparando ${t}…` : `No se pudo traer ${t}. Revisa tu conexión y vuelve a intentarlo.`; if (!s) setTimeout(() => n.remove(), 5000);
}
// En la PC, las teclas para moverse se ven junto a tu mesa hasta que las uses: cada grupo se marca al probarlo y, con los dos, se va.
const conTeclado = () => matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches, sabidas = () => { try { return localStorage.getItem('sala-teclas') || ''; } catch { return ''; } };
const guardaSabidas = v => { try { localStorage.setItem('sala-teclas', v); } catch { /* sin almacenamiento */ } };
function teclas() {
  e.el.querySelectorAll('.teclas-s').forEach(z => z.remove()); const s = sabidas(); if (!conTeclado() || plana() || (s.includes('c') && s.includes('g'))) return; const t = k => `<kbd>${k}</kbd>`, n = document.createElement('div'); n.className = 'teclas-s'; n.setAttribute('role', 'note');
  n.innerHTML = `<div data-g="c"${s.includes('c') ? ' class="ya"' : ''}><span class="cruz">${t('W')}${t('A')}${t('S')}${t('D')}</span><p><b>Caminar</b>también de costado</p></div><div data-g="g"${s.includes('g') ? ' class="ya"' : ''}><span class="cruz">${t('↑')}${t('←')}${t('↓')}${t('→')}</span><p><b>Girar la vista</b>o arrastra con el mouse</p></div><button type="button" class="s-btn s-red" aria-label="Ocultar las teclas"><svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  n.querySelector('button').onclick = () => { guardaSabidas('cg'); n.remove(); }; e.el.querySelector('.sala').append(n);
}
function usaTecla(k) {
  const g = /^(izq|der|arr|aba)$/.test(k) ? 'g' : 'c', s = sabidas(); if (!s.includes(g)) guardaSabidas(s + g); const n = e && e.el.querySelector('.teclas-s'); if (!n) return; n.querySelector(`[data-g="${g}"]`).classList.add('ya'); if (n.querySelectorAll('.ya').length > 1) n.remove();
}
// ---------- La lección de pizarra de cada compañero (app/pizarra/) ----------
// Una lección pasa en un lugar o en la pizarra; sin 3D, casi todas en la pizarra. Se dice lo que es.
const fueraDe = q => q.sinPizarra || q.mundo && !plana(), donde = q => (q.muestra ? `${q.quien}, lección de muestra` : fueraDe(q) ? `Con ${q.quien}` : `${q.quien}, en la pizarra`), con = q => `${fueraDe(q) ? 'Lección' : 'Pizarra'} con ${q.quien}`;
// Sobre el del curso donde estás hay un cartel con su lección. Los demás lo muestran cuando los tocas o, andando suelto, cuando
// llegas a su lado. Tocarlo a él con el cartel puesto abre la lección; con el teclado, la E.
let invitado = null, enCurso = null, suCurso = null;      // suCurso: de qué curso es la lección del cartel, si su compañero da dos
const cursoDe = quien => (root.AulaPersonajes ? Object.keys(AulaPersonajes.DE).find(c => AulaPersonajes.DE[c] === quien) : null);
const vistas = () => (ctx.est.pizarras || {}), suya = curso => { const l = root.Pizarras ? Pizarras.de(curso) : []; return l.find(q => !vistas()[q.id]) || l[0] || null; };
function invita(quien, abre, curso) {
  if (!aula) return; if (quien !== invitado) suCurso = curso || null; const q = quien && suya(suCurso || cursoDe(quien)); if (!q) { invitado = null; return aula.invitar([]); }
  if (invitado === quien) { if (abre) location.hash = `#/pizarra/${q.id}`; return; }
  const n = document.createElement('a'); n.className = 'cartel invita-s'; n.href = `#/pizarra/${q.id}`; n.dataset.salaCurso = q.curso; n.innerHTML = `<small>${esc(donde(q))}</small><b>${esc(q.nombre)}</b>${conTeclado() ? '<kbd aria-hidden="true">E</kbd>' : ''}`;
  invitado = quien; aula.invitar([{ nodo: n, personaje: quien, borde: 116 }]);
}
if (typeof addEventListener === 'function') addEventListener('keydown', ev => { if (String(ev.key).toLowerCase() !== 'e' || ev.altKey || ev.ctrlKey || ev.metaKey || !invitado || !aula || document.querySelector('dialog[open]') || (ev.target.closest && ev.target.closest('input,textarea,select,dialog'))) return; ev.preventDefault(); invita(invitado, true); });
// Sin WebGL, las lecciones que pasan en un lugar se ven en la pizarra.
const sin3D = () => !root.WebGLRenderingContext && !root.WebGL2RenderingContext;
// La lección abierta: la cabecera y el fondo son los del salón; lo demás lo hace el lector de la pizarra.
const estilo = u => document.querySelector(`link[data-u="${u}"]`) ? Promise.resolve() : new Promise(ya => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.u = u; l.onload = l.onerror = ya; l.href = u; document.head.append(l); });
// Cada grabación deja sus frases en la misma lista, y dos lecciones pueden llamar igual a una frase (la «a1» de Rosa y la de la montaña
// rusa). Por eso se traen de a una, y cada lección se queda con las suyas.
const voces = {}; let fila = Promise.resolve();
const suVoz = (id, script) => { const u = Pizarras.voz(id); if (!u) return Promise.resolve(null);
  return voces[id] || (voces[id] = fila = fila.then(async () => { const antes = root.VOZ3; root.VOZ3 = {}; try { await script(u); return root.VOZ3; } catch (err) { delete voces[id]; return null; /* va con subtítulos */ } finally { root.VOZ3 = antes; } })); };
function vPizarra(x, q) {
  const c = x.cat.cursos.find(k => k.id === q.curso) || pendiente(x, q.curso), u = x.unidadPorId(q.unidad), aqui = location.hash; let lector = null, fuera = false;
  cabecera({ padre: { h: `#/curso/${E(c.id)}`, n: c.nombre }, titulo: q.nombre, dato: donde(q) }); consola([], '', 'Secciones'); e.consola.innerHTML = '';
  e.nivel('dentro'); e.curso(c.id); document.body.dataset.sala = 'pieza'; pieza = { soltar() { fuera = true; if (lector) lector.cerrar(); } };
  e.pasar(() => { e.piso.innerHTML = `<div class="mesa-p"><div><p class="vacio">${fueraDe(q) ? 'Preparando la lección…' : 'Preparando la pizarra…'}</p></div></div>`; }); const caja = () => e.piso.querySelector('.mesa-p>div');
  const vista = id => { x.est.pizarras = Object.assign({}, x.est.pizarras, { [id]: new Date().toLocaleDateString('en-CA') }); x.guardar(); x.marcarDia(); };
  const enMundo = q.sinPizarra || q.mundo && !plana() && !sin3D();
  Promise.all([enMundo ? null : estilo('pizarra/pizarra.css'), Pizarras.traer(q.id, x.script, enMundo), plana() ? null : x.tres().catch(() => null)]).then(async () => {
    const voz = enMundo && !plana() && root.THREE ? await suVoz(q.id, x.script) : null;      // en texto no hace falta
    if (fuera || location.hash !== aqui || !caja()) return;
    // Las que pasan en un lugar traen su propio lector.
    if (enMundo) { const l = Pizarras.de(q.curso), z = l[l.indexOf(q) + 1]; lector = Mundos.abrir(caja(), q.id, { voz, quieto: () => S.quieto(), sin3D: plana() || !root.THREE, alTerminar: () => vista(q.id), sigue: z ? { h: `#/pizarra/${z.id}`, t: `Siguiente: ${z.nombre}` } : u ? { h: `#/unidad/${E(u.id)}`, t: `Ir a ${u.nombre}` } : null }); return; } const ids = Pizarras.de(q.curso).filter(z => !z.sinPizarra).map(z => z.id);
    // Las lecciones hermanas se traen recién al pasar a ellas; sus nombres salen del índice.
    lector = LectorPizarra.abrir(caja(), { id: q.id, ids, nombres: Pizarras.LISTA, base: 'pizarra/', personajes: 'personajes/', voz: Pizarras.voz, quieto: () => S.quieto(), enSala: true, alCambiar: id => { location.hash = `#/pizarra/${id}`; },
      alTerminar: vista, salir: u ? { h: `#/unidad/${E(u.id)}`, t: `Ir a ${esc(u.nombre)}` } : null });
  }).catch(err => { console.warn('Pizarra', err); if (!fuera && caja()) caja().innerHTML = '<p class="vacio">No se pudo cargar esta lección. Ábrela una vez con internet para tenerla sin conexión.</p>'; });
}
// Con la PC desocupada, lo que pide la lección del curso donde estás se trae antes de que la abras.
const adelantar = id => { if (!conTeclado() || plana() || (navigator.connection || {}).saveData || typeof requestIdleCallback !== 'function') return; requestIdleCallback(() => { if (!e || e.el.dataset.salaCurso !== Pizarras.por(id).curso) return; const enMundo = Pizarras.por(id).mundo && !sin3D(); if (!enMundo) estilo('pizarra/pizarra.css'); Pizarras.traer(id, ctx.script, enMundo).catch(() => { /* se pedirá al abrirla */ }); }, { timeout: 4000 }); };
// En la PC, lo que el puntero tiene encima dice a dónde lleva antes de tocarlo.
function senalar(q, ev) {
  let n = e && e.el.querySelector('.sobre-s'); const falta = id => !!pendiente(ctx, id), nombre = id => (ctx.cat.cursos.find(c => c.id === id) || {}).nombre || Z.NOMBRES[id], aqui = e && e.el.dataset.nivel === 'curso' && e.el.dataset.salaCurso;
  const t = !q ? '' : q.tipo === 'modulo' ? (q.curso === aqui ? '' : falta(q.curso) ? `${nombre(q.curso)}, ${comoVa(q.curso)}` : `Entrar a ${nombre(q.curso)}`) : q.tipo === 'puerta' ? (q.salon ? `Entrar al ${Z.nombre(q.salon).toLowerCase()}` : 'Salir al patio') : q.tipo === 'tema' ? (ctx.cat.cursos.find(c => c.id === q.curso).unidades[q.tema] || {}).nombre || '' : q.tipo === 'mesa' && e.el.dataset.nivel !== 'sala' ? 'Volver a tu mesa' : q.tipo === 'pizarra' ? 'Ver tu avance' : q.tipo === 'personaje' && invitado !== q.personaje && suya(q.curso) ? `Hablar con ${suya(q.curso).quien}` : '';
  if (!t) { if (n) n.remove(); return; } if (!n) { n = document.createElement('div'); n.className = 'cartel sobre-s'; n.setAttribute('aria-hidden', 'true'); e.cielo.append(n); }
  n.textContent = t; n.style.transform = `translate(${ev.clientX}px,${ev.clientY - 18}px) translate(-50%,-100%)`;
}
function cerrarAula() { if (aula) aula.soltar(); aula = null; abriendo = null; estoy = null; if (e) delete e.el.dataset.lista; }
// La pizarra del fondo lleva tu avance escrito con tiza: el de los cursos de ese salón. Los que no tienen lecciones lo dicen.
function tiza(x, g, w, h, salon = Z.LISTA[0].id) {
  const q = delSalon(x, salon), cs = [...q.hay, ...q.falta], L = 'Archivo,system-ui,sans-serif', filas = Math.ceil(cs.length / 2), paso = Math.min(48, 196 / filas); g.clearRect(0, 0, w, h); g.textBaseline = 'middle'; g.fillStyle = 'rgba(247,243,232,.94)'; g.font = `700 30px ${L}`; g.fillText('Tu avance', 26, 32);
  g.textAlign = 'right'; g.font = `400 20px ${L}`; g.fillText(plural(x.racha(), 'día seguido', 'días seguidos'), w - 26, 32); g.textAlign = 'left'; g.fillStyle = 'rgba(247,243,232,.5)'; g.fillRect(26, 56, w - 52, 2);
  cs.forEach((c, i) => { const X = 26 + (i % 2) * (w / 2), y = 86 + Math.floor(i / 2) * paso, W = w / 2 - 356, luz = '#' + (Z.LUZ[c.id] || 'f4eee6'); g.font = `400 21px ${L}`; g.fillStyle = c.pendiente ? 'rgba(247,243,232,.72)' : 'rgba(247,243,232,.92)'; g.fillText(c.nombre, X, y, 238);
    if (c.pendiente) { g.fillStyle = 'rgba(247,243,232,.72)'; g.font = `400 18px ${L}`; g.fillText(comoVa(c.id), X + 246, y); return; }
    const a = x.avance(c, x.est.uni); g.strokeStyle = 'rgba(247,243,232,.55)'; g.lineWidth = 2; g.strokeRect(X + 246, y - 8, W, 16); g.fillStyle = luz; if (a > 0) g.fillRect(X + 248, y - 6, Math.max(4, (W - 4) * a), 12); g.fillText(`${Math.round(a * 100)} %`, X + 256 + W, y, 56); });
}

// ---------- Tu mesa y el salón ----------
const quieta = id => `${S.BASE}objetos/${id}.webp`;
// Tu lección: lo último que dejaste a medias. null si es tu primera vez o si no hay nada que seguir.
function leccion(x) {
  const p = x.seguir(); if (!p) return null;
  const [, r, a, b] = p.hash.split('/').map(decodeURIComponent), u = x.unidadPorId(r === 'practica' ? b || '' : a || ''), c = u && x.cursoDeUnidad(u.id); if (!c) return null;
  const que = p.titulo.startsWith(u.nombre) ? p.titulo.slice(u.nombre.length).replace(/^[\s·:,–-]+/, '') : p.titulo;
  return { hash: p.hash, u, c, que };
}
function vSala(x, todo) {
  const cs = x.cat.cursos.filter(c => x.unidadesDe(c, x.est.uni).length), l = leccion(x), nuevo = !l && !Object.keys(x.est.vistas || {}).length && !cs.some(c => x.avance(c, x.est.uni) > 0);
  // El equipo pide menos movimiento y nadie eligió en Perfil: se respeta, se avisa una vez y se puede cambiar aquí mismo.
  const avisa = !plana() && S.quieto() && !(x.est.prefs || {}).movimiento, pct = c => Math.round(x.avance(c, x.est.uni) * 100);
  const sal = salonAhora(x);
  cabecera({ padre: todo ? MESA : null, dato: todo ? 'Toca un curso para entrar' : x.est.nombre ? `Hola, ${x.est.nombre}` : '', titulo: todo ? Z.nombre(sal) : nuevo ? 'Elige tu primer curso' : 'Tu mesa de estudios',
    extra: todo || nuevo ? '' : `<span class="sala-racha" title="Días seguidos de estudio"><svg class="s-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .2 1.5 1 2 1.5 2C11 8 10.5 5.5 12 3z"/></svg>${x.racha()}<span class="sala-lector"> ${x.racha() === 1 ? 'día seguido' : 'días seguidos'}</span></span>` });
  const calma = avisa ? '<section class="calma" aria-label="Movimiento"><div><h2>La cámara está quieta</h2><p>Tu equipo pide reducir el movimiento, así que las pantallas cambian con un fundido. Si quieres caminar por el salón, actívalo aquí.</p></div><button type="button" class="s-btn pri" data-mover="si">Activar movimiento</button><button type="button" class="s-btn" data-mover="no">Dejarlo así</button></section>' : '';
  let sabe = plana(); try { sabe = sabe || !!localStorage.getItem('sala-pista'); } catch { /* sin almacenamiento */ }
  const pista = sabe || avisa || conTeclado() ? '' : '<p class="pista-s">Arrastra para mirar y toca un curso para entrar</p>';
  const pend = `${x.salidas().map(z => `<a class="sala-seguir" href="${esc(z.href)}"><b>Prueba de salida de ${esc(z.nombre)}</b></a>`).join('')}${x.repaso() ? `<a class="sala-seguir" href="#/repaso"><span>Repaso de hoy:</span><b>${plural(x.repaso(), 'pregunta', 'preguntas')}</b></a>` : ''}`;
  const lec = l && !todo ? `<section class="muelle" data-sala-curso="${esc(l.c.id)}" aria-label="Tu lección"><div class="tx"><p>${esc([l.c.nombre, l.que].filter(Boolean).join(' · '))}</p><h2>${esc(l.u.nombre)}</h2></div><a class="s-btn pri" href="${esc(l.hash)}">Continuar</a></section>` : '';
  // Los atajos son los del salón donde estás; el último botón cruza al otro. En el patio, solo las dos puertas.
  const cruce = (s, t) => `<button type="button" class="cruza-s" data-salon="${s}">${puertaIc()}<span>${t}</span></button>`;
  const atajos = () => { const s = salonAhora(x), q = delSalon(x, s), o = Z.otro(s); if (todo) return `<div class="atajos puertas-s" role="group" aria-label="Salones">${cruce(o, `Ver el ${Z.nombre(o).toLowerCase()}`)}</div>`;
    if (estoy && estoy.afuera) return `<div class="atajos puertas-s" role="group" aria-label="Salones">${Z.LISTA.map(z => cruce(z.id, z.nombre)).join('')}</div>`;
    return `<nav class="atajos" aria-label="Ir directo a un curso del ${esc(Z.nombre(s).toLowerCase())}">${q.hay.map(c => `<a href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}"><i aria-hidden="true"></i>${esc(c.nombre)}<span class="sala-lector">, ${pct(c)} % estudiado</span></a>`).join('')}${cruce(o, Z.nombre(o))}${q.falta.length ? `<span class="falta-t" aria-hidden="true">En preparación</span>${q.falta.map(c => `<a class="falta" href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}">${esc(c.nombre)}${muestra(c.id) ? '<small>, una de muestra</small>' : '<span class="sala-lector">, en preparación</span>'}</a>`).join('')}` : ''}</nav>`; };
  consola(PRINCIPAL, 'sala', 'Secciones', `${pista}${calma}<div class="pendientes">${pend}</div>${lec}${plana() ? '' : atajos()}`);
  if (!plana()) { let visto = ''; const tocar = ev => { const b = ev.target.closest('[data-salon]'); if (!b) return; if (todo) { irAula(casa = { tipo: 'alto', salon: b.dataset.salon }); casa = { tipo: 'alto' }; } else pasarA(b.dataset.salon); }; e.consola.addEventListener('click', tocar); borrador.push(() => e && e.consola.removeEventListener('click', tocar));
    alSalon = () => { const k = JSON.stringify(estoy), n = e.consola.querySelector('.atajos'); if (k === visto || !n) return; visto = k; const foco = n.contains(document.activeElement); n.outerHTML = atajos(); const fu = estoy && estoy.afuera && !todo, h1 = e.cab.querySelector('h1'), t = todo ? Z.nombre(salonAhora(x)) : fu ? 'El patio' : nuevo ? 'Elige tu primer curso' : 'Tu mesa de estudios'; e.cab.querySelector('.ruta').textContent = todo ? 'Toca un curso para entrar' : fu ? 'Elige a qué salón entrar' : Z.nombre(salonAhora(x)); if (h1.textContent !== t) { h1.textContent = t; e.decir(`${t}${fu || todo ? '' : `, ${Z.nombre(salonAhora(x))}`}`); } if (todo && aula) aula.letreros(nombresDe()); if (foco) h1.focus({ preventScroll: true }); }; }
  e.nivel(todo ? 'salon' : 'sala'); e.curso('');
  e.consola.querySelectorAll('[data-mover]').forEach(b => b.addEventListener('click', () => {
    const si = b.dataset.mover === 'si'; x.mover(b.dataset.mover); b.closest('.calma').remove();
    e.decir(`${si ? 'Movimiento completo' : 'Movimiento reducido'}. Se cambia en Perfil.`); e.cab.querySelector('h1').focus({ preventScroll: true }); if (si && aula) { aula.ir({ tipo: 'alto' }, { golpe: true }); aula.ir({ tipo: 'mesa' }, { dura: 2600 }); }
  }));
  const pi = e.consola.querySelector('.pista-s'); if (pi) { const quitar = () => { e.cielo.removeEventListener('pointerdown', quitar); pi.remove(); try { localStorage.setItem('sala-pista', '1'); } catch { /* sin almacenamiento */ } }; e.cielo.addEventListener('pointerdown', quitar); borrador.push(() => e && e.cielo.removeEventListener('pointerdown', quitar)); }
  // Desde lo alto, un nombre por sitio; los que están en preparación, con su borde a rayas.
  const nombresDe = () => { const q = delSalon(x, aula.salon), v = new Set(); return [...q.hay, ...q.falta].filter(c => { const m = aula.plano.modulos[c.id], k = m && m.sitio.join(); if (!m || v.has(k)) return false; v.add(k); return true; }).map(c => { const n = document.createElement('a'), o = Z.con(c.id); n.className = `cartel${c.pendiente ? ' falta' : ''}`; n.href = `#/curso/${E(c.id)}`; n.dataset.salaCurso = c.id; n.textContent = o ? `${c.nombre} y ${Z.NOMBRES[o] || o}` : c.nombre; if (c.pendiente) n.title = comoVa(c.id).replace(/^./, s => s.toUpperCase()); return { nodo: n, curso: c.id, borde: 50, p: [0, 2.5, 0] }; }); };
  return { pintar() {
    if (plana()) {
      const fila = c => `<li><a href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}"><img src="${quieta(c.id)}" alt="" width="72" height="72" loading="lazy"><span><b>${esc(c.nombre)}</b><small>${plural(x.unidadesDe(c, x.est.uni).length, 'tema', 'temas')} · ${pct(c)} %</small><i class="barrita" style="--va:${pct(c)}%"></i></span></a></li>`;
      e.piso.innerHTML = `<div class="llano">${Z.LISTA.map(z => { const q = delSalon(x, z.id); return `<h2>${esc(z.nombre)}</h2>${q.hay.length ? `<ul class="cursos-l">${q.hay.map(fila).join('')}</ul>` : ''}${q.falta.length ? `<h3 class="falta-h">En preparación</h3><ul class="faltan-l">${q.falta.map(c => `<li><a class="falta" href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}"><span>${esc(c.nombre)}</span>${muestra(c.id) ? '<small>Una lección de muestra</small>' : ''}</a></li>`).join('')}</ul>` : ''}`; }).join('')}<p class="volver3d"><button type="button" class="s-btn" data-aula3d>Ver el aula en 3D</button></p></div>`;
      e.piso.querySelector('[data-aula3d]').onclick = () => x.aula(''); return;
    }
    e.piso.innerHTML = '<div class="paso-libre"></div>'; if (!todo) teclas();
    // Sobre el proyector de tu mesa: el dibujo del tema que dejaste, hecho de luz.
    const poner = () => { if (!aula) return; if (todo) return aula.letreros(nombresDe()); const n = document.createElement('div'); n.className = 'holo-mesa'; n.dataset.salaCurso = l ? l.c.id : ''; if (l) { n.innerHTML = S.relieve(x.dibujo(l.c, l.u), 7, 4); aula.letreros([{ nodo: n, p: [aula.plano.mesa[0], 0.98, -aula.plano.mesa[1]] }]); } };
    alLlegar = d => { if (d.tipo === 'lista') { poner(); if (l) x.dibujos(l.c).then(poner); } }; if (aula) { poner(); if (l) x.dibujos(l.c).then(() => { if (aula && location.hash.replace(/^#\/?$/, '#/inicio') === '#/inicio') poner(); }); aula.pizarra(); }
  }, enfocar: () => e.cab.querySelector('h1').focus({ preventScroll: true }) };
}

// ---------- Un curso en preparación: su sitio está, sus lecciones no. Se dice eso, y si hay una de muestra, se abre desde aquí ----------
function vPendiente(x, c) {
  const o = Z.con(c.id), h = o && conLecciones(x).find(k => k.id === o), quien = root.AulaPersonajes && AulaPersonajes.DE[c.id], q = muestra(c.id), n = quien === 'kaira' ? 'Kaira ya está en su sitio. ' : '';
  cabecera({ padre: MESA, dato: q ? 'En preparación, con una lección de muestra' : 'En preparación', titulo: c.nombre }); e.nivel('curso'); e.curso(c.id); enCurso = null;
  const aqui = '#/pizarra/' + (q ? q.id : ''), otro = h ? `<a class="s-btn${q ? '' : ' pri'}" href="#/curso/${E(h.id)}">Ir a ${esc(h.nombre)}</a>` : '<button type="button" class="s-btn" data-otros aria-haspopup="dialog">Ver otros cursos</button>';
  const titulo = q ? esc(q.nombre) : 'Todavía no tiene lecciones', texto = q ? `<p>Lección de muestra, con ${esc(q.quien)}${vistas()[q.id] ? '. Ya la viste' : ''}. El resto del curso está en preparación.</p>` : `<p>${h ? `Comparte sitio con ${esc(h.nombre)}, que sí puedes estudiar.` : `${n}Cuando haya lecciones, las vas a encontrar en este mismo lugar.`}</p>`;
  const boton = q ? `<div class="dos-b">${otro}<a class="s-btn pri" href="${aqui}">${vistas()[q.id] ? 'Verla otra vez' : 'Abrir la lección'}</a></div>` : otro;
  consola([], '', 'Secciones', plana() ? '' : `<section class="muelle falta-m" aria-label="${q ? 'Lección de muestra' : 'En preparación'}"><div class="tx"><h2>${titulo}</h2>${texto}</div>${boton}</section>`); if (plana()) e.consola.innerHTML = '';
  // Su compañero lleva el cartel de la lección, como en los demás cursos.
  if (q && !plana()) { enCurso = quien; invitado = null; const lleva = () => { if (aula) invita(quien, false, c.id); }; alLlegar = d => { if (d.tipo === 'lista' || d.tipo === 'modulo') lleva(); }; lleva(); borrador.push(() => { enCurso = null; });
    alTocar = z => { if (z.tipo === 'personaje' && z.personaje === quien) { location.hash = aqui; return true; } return false; }; }
  return { pintar() { e.piso.innerHTML = plana() ? `<div class="llano"><div class="falta-p"><h2>${titulo}</h2>${q ? `<p>${esc(q.pregunta)}</p>` : ''}${texto}${boton}</div></div>` : '<div class="paso-libre"></div>'; for (const z of [e.piso, e.consola]) { const b = z.querySelector('[data-otros]'); if (b) b.onclick = cursos; } }, enfocar: () => e.cab.querySelector('h1').focus({ preventScroll: true }) };
}

// ---------- Curso: su módulo. Cada tema es un objeto del módulo; se camina de rama en rama ----------
function vCurso(x, id) {
  const c = x.cat.cursos.find(k => k.id === id), m = x.mapa(c), ns = m.ramas.flatMap((r, i) => r.pisos.flat().map((n, j) => Object.assign({ rama: i, orden: j }, n)));
  const nombres = ids => ids.map(p => (x.unidadPorId(p) || {}).nombre).filter(Boolean).join(' y '), enCat = u => c.unidades.findIndex(q => q.id === u);
  cabecera({ padre: MESA, dato: `${plural(ns.length, 'tema', 'temas')}, ${Math.round(x.avance(c, x.est.uni) * 100)} % estudiado`, titulo: c.nombre });
  e.nivel('curso'); e.curso(c.id); const pz = suya(c.id), quien = root.AulaPersonajes && AulaPersonajes.DE[c.id];
  if (plana()) { consola([], '', 'Secciones'); return { pintar() { e.piso.innerHTML = `<div class="llano">${pz ? `<h2>Lecciones con ${esc(pz.quien)}</h2><ul>${Pizarras.de(c.id).map(z => `<li><a href="#/pizarra/${z.id}"><span>${esc(z.nombre)}</span><small>${vistas()[z.id] ? 'Vista' : esc(z.tema)}</small></a></li>`).join('')}</ul>` : ''}${m.ramas.map(r => `<h2>${esc(r.nombre)}</h2>${filas(x, r.pisos.flat().map(n => [c, x.unidadPorId(n.id)]))}`).join('')}</div>`; }, enfocar: () => e.cab.querySelector('h1').focus({ preventScroll: true }) }; }
  const ult = sessionStorage.getItem('ultima-unidad'), sig = m.siguiente && m.siguiente.id; let k = Math.max(0, ns.findIndex(n => n.id === (ns.some(q => q.id === ult) ? ult : sig))), cerca = false;
  consola([], '', 'Temas', `<div class="ramas-s" role="group" aria-label="Ramas de ${esc(c.nombre)}"><button type="button" class="lista-s" data-lista aria-haspopup="dialog">${S.icono('lista')}Lista</button>${pz ? `<a class="lista-s" href="#/pizarra/${pz.id}">${S.icono('pizarra')}${esc(con(pz))}</a>` : ''}${Z.con(c.id) ? `<a class="lista-s" href="#/curso/${E(Z.con(c.id))}">${S.icono('girar')}${esc(Z.NOMBRES[Z.con(c.id)] || '')}<span class="sala-lector">, en el mismo sitio</span></a>` : ''}${m.ramas.map((r, i) => `<button type="button" data-rama="${i}">${esc(r.nombre)} · ${r.hechas}/${r.nodos.length}</button>`).join('')}</div>
    <section class="muelle tema" aria-label="Tema elegido"><button type="button" class="s-btn s-red" data-paso="-1" aria-label="Tema anterior">${S.icono('antes')}</button><div class="tx"><p></p><h2></h2></div><button type="button" class="s-btn s-red" data-paso="1" aria-label="Tema siguiente">${S.icono('sigue')}</button><a class="s-btn pri" href="#"></a></section>`);
  const q = s => e.consola.querySelector(s), cartel = document.createElement('div'); cartel.className = 'cartel';
  const rotulos = () => { if (!aula) return; if (cerca) invita(null); else if (pz) invita(quien); const M = aula.modulo(c.id), pos = i => { const t = (M.temas || []).find(z => z.i === i); return t && [t.centro[0], t.centro[1] + (t.radio || 0.14) + 0.03, t.centro[2]]; };
    if (cerca) { const p = pos(enCat(ns[k].id)); cartel.textContent = ns[k].unidad.nombre; return aula.letreros(p ? [{ nodo: cartel, curso: c.id, p, borde: 90 }] : []); }
    aula.letreros(m.ramas.map((r, i) => { const ps = ns.filter(n => n.rama === i).map(n => pos(enCat(n.id))).filter(Boolean); if (!ps.length) return null; const n = document.createElement('button'); n.type = 'button'; n.className = 'cartel rama'; n.textContent = r.nombre; n.tabIndex = -1; n.onclick = () => aRama(i);
      return { nodo: n, curso: c.id, borde: 60, p: [ps.reduce((s, a) => s + a[0], 0) / ps.length, Math.max(...ps.map(a => a[1])) + 0.05, ps.reduce((s, a) => s + a[2], 0) / ps.length] }; }).filter(Boolean)); };
  const poner = (j, ir) => { k = (j + ns.length) % ns.length; const n = ns[k], u = n.unidad, r = m.ramas[n.rama], b = q('.muelle .pri'), st = n.hecha ? 'Estudiado' : n.id === sig ? 'Sigue aquí' : n.abierta ? '' : `Se abre con ${nombres(n.faltan)}`;
    q('.muelle h2').textContent = u.nombre; q('.muelle p').textContent = [r.nombre, `tema ${n.orden + 1} de ${r.nodos.length}`, st].filter(Boolean).join(' · '); b.href = `#/unidad/${E(n.id)}`; b.textContent = n.abierta ? 'Abrir' : 'Ver qué falta';
    e.consola.querySelectorAll('[data-rama]').forEach((z, i) => { if (i === n.rama) { z.setAttribute('aria-current', 'true'); if (ir !== undefined) z.scrollIntoView({ block: 'nearest', inline: 'center', behavior: S.quieto() ? 'auto' : 'smooth' }); } else z.removeAttribute('aria-current'); });
    if (ir) { e.decir(`${u.nombre}, tema ${k + 1} de ${ns.length}`); sessionStorage.setItem('ultima-unidad', n.id); cerca = true; irAula({ tipo: 'rama', curso: c.id, rama: n.rama, tema: enCat(n.id) }); }
    if (aula) aula.tema(c.id, enCat(n.id)); rotulos(); };
  const aRama = i => { const s = ns.findIndex(n => n.rama === i && n.id === sig), a = ns.findIndex(n => n.rama === i && !n.hecha); poner(s >= 0 ? s : a >= 0 ? a : ns.findIndex(n => n.rama === i), true); };
  alTocar = z => { if (z.tipo === 'tema') { const j = ns.findIndex(n => enCat(n.id) === z.tema); if (j < 0) return true; if (cerca && j === k) location.hash = `#/unidad/${E(ns[k].id)}`; else poner(j, true); return true; }
    if (z.tipo === 'personaje' && z.personaje === quien && pz) { location.hash = `#/pizarra/${pz.id}`; return true; }
    if (z.tipo === 'modulo' && z.curso === c.id) { if (cerca) { cerca = false; irAula({ tipo: 'curso', curso: c.id }); rotulos(); } return true; } return false; };
  alLlegar = d => { if (d.tipo === 'lista' || d.tipo === 'modulo') { if (aula) aula.tema(c.id, enCat(ns[k].id)); rotulos(); } };
  e.consola.querySelectorAll('[data-paso]').forEach(b => { b.onclick = () => poner(k + +b.dataset.paso, true); });
  e.consola.querySelectorAll('[data-rama]').forEach(b => { b.onclick = () => aRama(+b.dataset.rama); });
  if (pz) adelantar(pz.id); borrador.push(() => { enCurso = null; }); enCurso = quien; invitado = null;
  return { pintar() { e.piso.innerHTML = '<div class="paso-libre"></div>'; poner(k); }, enfocar: () => e.cab.querySelector('h1').focus({ preventScroll: true }) };
}

// ---------- Unidad: la mesa ----------
const enLuz = () => !!(root.Holo && Holo.tema && Holo.encendido());
function vUnidad(x, c, u) {
  x.visitar(u);
  const st = (x.est.teoria || {})[u.id] || {}, tit = (u.teoria && u.teoria.titulos) || {}, ids = Object.keys(tit), hecha = i => !!((st.ideas || {})[i] || {}).hecha;
  const sigue = ids.find(i => !hecha(i)), k = ids.indexOf(sigue), marcada = !!(x.est.marcadas || {})[u.id], base = `#/unidad/${E(u.id)}`;
  const algo = ids.some(hecha) || Object.keys(st.ideas || {}).length > 0;
  const ir = !u.teoria ? { href: `${base}/ejercicios`, t: 'Hacer ejercicios', h: 'Este tema se practica con ejercicios' }
    : sigue ? { href: `${base}/teoria/${E(sigue)}`, t: algo ? 'Seguir' : 'Empezar', h: `Idea ${k + 1}: ${tit[sigue]}` } : { href: `${base}/ejercicios`, t: 'Practicar', h: 'Terminaste las ideas. Ahora toca practicar' };
  cabecera({ padre: { h: `#/curso/${E(c.id)}`, n: c.nombre }, titulo: u.nombre });
  consola(estaciones(u), '', 'Estaciones del tema'); e.nivel(enLuz() ? 'dentro' : 'unidad'); e.curso(c.id);
  const ideas = ids.length ? `<ol class="ideas-s">${ids.map((i, j) => `<li${hecha(i) ? ' class="hecha"' : ''}><a href="${base}/teoria/${E(i)}"${i === sigue ? ' aria-current="step"' : ''}><span class="n">${hecha(i) ? S.icono('hecho') : j + 1}</span><span>${esc(tit[i])}${hecha(i) ? '<span class="sala-lector"> (terminada)</span>' : ''}</span></a></li>`).join('')}</ol>` : '';
  const mas = `${u.apertura ? '<div class="intro-s" hidden><h2></h2><button type="button" class="s-btn">Leer la introducción</button></div>' : ''}
        <div class="mas-s">${root.Pizarras ? Pizarras.del(u.id).slice(0, 1).map(z => `<a class="s-btn" href="#/pizarra/${z.id}">${esc(con(z))}</a>`).join('') : ''}${u.teoria ? `<a class="s-btn" href="${base}/entrada">Prueba del tema</a>` : ''}<a class="s-btn" href="${base}/examen">Simulacro</a><a class="s-btn" href="${base}/pregunta">Preguntar al profesor</a>
        <button type="button" class="s-btn" data-marcar aria-pressed="${marcada}">${S.icono(marcada ? 'hecho' : 'ejemplos')}<span>${marcada ? 'Estudiada' : 'Ya la estudié'}</span></button></div>`;
  const temas = `<p class="temas-s">${esc(u.temas.join(' · '))}</p>`, luz = enLuz();
  return { luz, pintar() {
    // En la mesa del curso el dibujo del tema se para en la luz del proyector; en el modo plano va de frente, sin adornos.
    let el = e.piso; e.piso.innerHTML = '';
    if (luz) { el = x.$app; el.innerHTML = `<div class="h-figura" role="img" aria-label="Dibujo del tema ${esc(u.nombre)}">${x.dibujo(c, u)}</div><div class="h-texto h-tema"><h2>${esc(ir.h)}</h2>${ideas}${temas}${mas}</div><div class="te-accion"><a class="btn te-sig" href="${esc(ir.href)}">${ir.t}</a></div>`; root.Holo.tema(x, c.id); }
    else el.innerHTML = `<div class="mesa mesa-u"><div class="mesa-escena"><div class="tema-3d" role="img" aria-label="Dibujo del tema ${esc(u.nombre)}">${x.dibujo(c, u)}</div></div>
      <section class="mesa-lado s-panel" aria-label="Lo que sigue"><h2>${esc(ir.h)}</h2><a class="s-btn pri" href="${esc(ir.href)}">${ir.t}</a>${ideas}</section>
      <section class="mesa-mando s-panel" aria-label="Más de este tema">${temas}${mas}</section></div>`;
    el.querySelector('[data-marcar]').onclick = ev => { const on = x.marcar(u), b = ev.currentTarget; b.setAttribute('aria-pressed', String(on)); b.innerHTML = `${S.icono(on ? 'hecho' : 'ejemplos')}<span>${on ? 'Estudiada' : 'Ya la estudié'}</span>`; e.decir(on ? 'Marcada como estudiada' : 'Se quitó la marca'); };
    const intro = el.querySelector('.intro-s');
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
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('a')) d.close(); }); d.addEventListener('close', () => d.remove());
  d.showModal(); return d;
}
const filas = (x, us) => `<ul>${us.map(([c, u, d]) => `<li><a href="#/unidad/${E(u.id)}"><span>${esc(u.nombre)}${d ? `<br><small>${esc(d)}</small>` : ''}</span><small>${x.estudiada(u) ? 'Estudiada' : x.estado(c, u.id).abierta ? '' : 'Cerrada'}</small></a></li>`).join('')}</ul>`;
let ctx = null;
function lista() {
  const x = ctx, c = x.cat.cursos.find(k => k.id === e.el.dataset.salaCurso); if (!c) return cursos();
  hoja(`Temas de ${c.nombre}`).querySelector('.cuerpo').innerHTML = x.mapa(c).ramas.map(r => `<h3>${esc(r.nombre)}</h3>${filas(x, r.pisos.flat().map(n => [c, x.unidadPorId(n.id)]))}`).join('');
}
// «Cursos»: los dos salones, primero el tuyo. Los cursos van como están en el aula (pared de la izquierda, pared de la derecha), con tu sitio
// marcado, y arriba se busca un tema por su nombre.
function cursos() {
  const x = ctx, d = hoja('Cursos', true), q = d.querySelector('input'), cuerpo = d.querySelector('.cuerpo'), aqui = e.el.dataset.salaCurso || '', nivel = e.el.dataset.nivel, l = leccion(x);
  const todas = x.cat.cursos.flatMap(c => c.unidades.map(u => ({ c, u, n: llano(u.nombre), t: llano([u.nombre, ...(u.temas || []), ...Object.values((u.teoria && u.teoria.titulos) || {})].join(' ')) })));
  // Cada salón con los suyos, en el orden en que se ven al entrar. Los que están en preparación van aparte, con su nombre y nada más.
  const uno = c => `<li><a href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}"${c.id === aqui ? ' aria-current="true"' : ''}><img src="${quieta(c.id)}" alt="" width="64" height="64"><span><b>${esc(c.nombre)}</b><small>${c.id === aqui ? 'Estás aquí' : `${Math.round(x.avance(c, x.est.uni) * 100)} % estudiado`}</small></span></a></li>`;
  const orden = Z.LISTA.slice().sort((a, b) => (b.id === salonAhora(x)) - (a.id === salonAhora(x))), grupo = z => { const g = delSalon(x, z.id); return `<h3 class="salon-h">${esc(z.nombre)}</h3>${g.hay.length ? `<ul class="cursos-p">${g.hay.map(uno).join('')}</ul>` : ''}${g.falta.length ? `<div class="faltan-s"><p>En preparación</p><ul>${g.falta.map(c => `<li><a class="falta" href="#/curso/${E(c.id)}" data-sala-curso="${esc(c.id)}"${c.id === aqui ? ' aria-current="true"' : ''}>${esc(c.nombre)}${muestra(c.id) ? '<small>, una de muestra</small>' : ''}</a></li>`).join('')}</ul></div>` : ''}`; };
  const plano = () => `${l && location.hash !== l.hash ? `<a class="fila-s seguir" data-sala-curso="${esc(l.c.id)}" href="${esc(l.hash)}">${S.icono('ideas')}<span><b>Seguir tu lección</b><small>${esc(l.u.nombre)}</small></span></a>` : ''}
    ${orden.map(grupo).join('')}
    <a class="fila-s" href="#/inicio"${nivel === 'sala' ? ' aria-current="true"' : ''}>${S.icono('sala')}<span><b>Tu mesa</b><small>${nivel === 'sala' ? 'Estás aquí' : 'La entrada: tu lección, tu avance y tu perfil'}</small></span></a>
    ${plana() ? '' : `<a class="fila-s" href="#/cursos">${S.icono('salon')}<span><b>Ver el salón desde arriba</b></span></a>`}
    <h3>Tu día</h3><ul><li><a href="#/cierre"><span>Terminar por hoy</span></a></li><li><a href="#/otro"><span>Otro alumno en esta PC</span></a></li></ul>`;
  const pintar = () => { const p = llano(q.value).trim().split(/\s+/).filter(Boolean); if (!p.length) { cuerpo.innerHTML = plano(); return; }
    const r = todas.filter(z => p.every(w => z.t.includes(w))).sort((a, b) => p.every(w => b.n.includes(w)) - p.every(w => a.n.includes(w))).slice(0, 30);
    cuerpo.innerHTML = r.length ? filas(x, r.map(z => [z.c, z.u, z.c.nombre])) : `<p class="nada">Ningún tema dice «${esc(q.value.trim())}». Prueba con otra palabra.</p>`; };
  // El foco va al curso donde estás, no al buscador: en el celular el teclado taparía el plano.
  q.oninput = pintar; pintar(); (cuerpo.querySelector('[aria-current]') || cuerpo.querySelector('a')).focus({ preventScroll: true });
}
S.cursos = cursos;

// Llegar: una vez al día la cámara baja desde lo alto del salón hasta tu mesa; el resto del día entra por la puerta. Nunca hace
// esperar: cualquier toque, tecla o rueda la termina.
function llegar() {
  if (plana()) return; const hoy = new Date().toLocaleDateString('en-CA'); let ya = false;
  try { ya = localStorage.getItem('sala-llegada') === hoy; localStorage.setItem('sala-llegada', hoy); } catch { /* sin almacenamiento */ }
  const h = location.hash; abrirAula(ctx).then(async a => {
    if (!a || S.quieto() || location.hash !== h) return; let fin = false; const QUE = ['pointerdown', 'keydown', 'wheel'], ver = () => location.hash === h && !fin;
    const cortar = () => { fin = true; QUE.forEach(t => removeEventListener(t, cortar, true)); if (location.hash === h) a.ir({ tipo: 'mesa' }, { golpe: true }); }; QUE.forEach(t => addEventListener(t, cortar, { capture: true, passive: true }));
    if (ya) { const m = a.camara; a.camara = Object.assign(m, { z: 0.6 }); a.ir({ tipo: 'mesa' }, { dura: 900 }); }
    else { a.ir({ tipo: 'alto' }, { golpe: true }); await Promise.race([a.cargando, new Promise(r => setTimeout(r, 1800))]); if (ver()) a.ir({ tipo: 'mesa' }, { dura: 2800 }); }
    setTimeout(() => { fin = true; QUE.forEach(t => removeEventListener(t, cortar, true)); }, ya ? 900 : 2900);
  });
}

// ---------- Rutas ----------
// Devuelve true si la sala pintó la ruta; si no, la pintó la pantalla de siempre dentro de la sala.
function vista(x, ruta, partes, clasica) {
  ctx = x; const raiz = caja(); raiz.hidden = false;
  if (!e) { e = S.escenario(raiz, {});
    e.cab.addEventListener('click', ev => { if (ev.target.closest('[data-cursos]')) cursos(); });
    e.consola.addEventListener('click', ev => { if (ev.target.closest('[data-lista]')) lista(); });
    // Tocar el enlace de donde ya estás te devuelve a su sitio, por si caminaste a otro lado.
    e.el.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (a && casa && a.getAttribute('href') === (location.hash || '#/inicio')) { ev.preventDefault(); irAula(casa); } });
    // Dentro de una estación la cabecera se va con la página: el laboratorio necesita todo el alto. La consola se queda.
    addEventListener('scroll', () => { if (e) e.cab.style.setProperty('--sube', `${-Math.min(root.scrollY, 100)}px`); }, { passive: true }); }
  const id = decodeURIComponent(partes[0] || ''), sub = partes.slice(1).map(decodeURIComponent).join('/');
  const c = ruta === 'curso' ? x.cat.cursos.find(k => k.id === id) : ruta === 'unidad' ? x.cursoDeUnidad(id) : null, u = c && ruta === 'unidad' ? x.unidadPorId(id) : null;
  const falta = ruta === 'curso' && !c ? pendiente(x, id) : null;
  limpiar(); invitado = null; e.cab.style.removeProperty('--sube'); let nivel, v = null; const pz = ruta === 'pizarra' && root.Pizarras && Pizarras.por(id);
  if (ruta === 'inicio' || ruta === 'cursos') { nivel = 'sala'; v = () => vSala(x, ruta === 'cursos' && !plana()); }
  else if (ruta === 'curso' && c) { nivel = 'curso'; v = () => vCurso(x, id); }
  else if (falta) { nivel = 'curso'; v = () => vPendiente(x, falta); }
  else if (u && !sub && x.estado(c, id).abierta) { nivel = 'unidad'; v = () => vUnidad(x, c, u); }
  else nivel = 'dentro';
  const primera = antes === null; antes = nivel; if (!Rumbo.pila) Rumbo.iniciar(norma(location.hash)); if (plana()) cerrarAula(); else abrirAula(x);
  document.body.dataset.sala = nivel;
  if (v) {
    x.$app.innerHTML = ''; const y = v(); if (!y.luz && root.Holo && Holo.apagar) Holo.apagar(); if (y.luz) { document.body.dataset.sala = 'dentro'; y.pintar(); } else e.pasar(y.pintar);
    casa = nivel === 'sala' ? { tipo: ruta === 'cursos' ? 'alto' : 'mesa' } : { tipo: nivel === 'curso' ? 'curso' : 'holo', curso: (c || falta || {}).id }; irAula(casa); if (nivel === 'unidad') alLlegar = quedarse;
    if (!primera) y.enfocar(); else if (ruta === 'inicio' || !ruta) llegar(); return true;
  }
  if (pz) { vPizarra(x, pz); casa = null; irAula({ tipo: 'curso', curso: pz.curso }); alLlegar = d => { if (aula && !aula.viajando && (d.tipo === 'curso' || d.tipo === 'lista')) aula.quieta(true); }; if (aula && !aula.viajando) alLlegar({ tipo: 'curso' }); if (!primera) e.cab.querySelector('h1').focus({ preventScroll: true }); return true; }
  // Dentro: una pieza nueva si alguien la registró; si no, la pantalla de siempre entre el cielo y la consola.
  e.nivel('dentro'); const deCurso = c || x.cursoDeRuta() || (ruta === 'camino' && (x.cursoDeUnidad(id) || x.cat.cursos.find(k => k.id === id))) || null; if (deCurso) e.curso(deCurso.id); else e.curso('');
  const uu = u || x.unidadDeRuta() || (ruta === 'camino' && x.unidadPorId(id)) || null;
  casa = null; irAula(ruta === 'progreso' ? { tipo: 'pizarra' } : { tipo: 'holo', curso: deCurso && deCurso.id }); alLlegar = quedarse; e.pasar(() => { e.piso.innerHTML = ''; });
  // El tema ya lo dice el botón de volver; el título dice en qué parte del tema estás.
  if (uu) { const est = estacionDe(u ? sub : 'ejercicios'), t = (estaciones(uu).find(z => z.id === est) || {}).texto || { entrada: 'Prueba del tema', examen: 'Simulacro', pregunta: 'Preguntar al profesor' }[partes[1]] || uu.nombre; cabecera({ padre: padreDe(x), titulo: t }); consola(estaciones(uu), estacionDe(u ? sub : 'ejercicios'), 'Estaciones del tema'); }
  else { cabecera({ padre: padreDe(x) || MESA, titulo: { progreso: 'Tu avance', perfil: 'Perfil', cierre: 'Terminar por hoy', repaso: 'Repaso de hoy', otro: 'Otro alumno' }[ruta] || (deCurso ? 'Práctica' : 'Mesa de Estudios') });
    consola(PRINCIPAL, ruta, 'Secciones'); }
  if (u && ruta === 'unidad' && x.estado(c, id).abierta) {
    const P = Object.values(root.SalaPiezas || {}).find(p => { try { return p.sirve({ c, u, sub }); } catch { return false; } });
    if (P) { x.$app.innerHTML = ''; const m = document.createElement('div'); m.className = 'mesa'; e.piso.innerHTML = ''; e.piso.appendChild(m); document.body.dataset.sala = 'pieza'; pieza = P.montar(m, { c, u, sub, est: x.est, ctx: x }) || null; return true; }
  }
  if (root.SalaEstaciones) SalaEstaciones.mirar(x);
  if (root.Holo && Holo.mirar) { if (deCurso && /^(unidad|practica|lectura|camino)$/.test(ruta)) Holo.mirar(x, deCurso.id); else Holo.apagar(); }
  clasica(); return false;
}
// Detrás de una lección el aula queda quieta: una sola imagen, sin gastar batería.
const quedarse = d => { if (root.Holo && Holo.llego && aula && !aula.viajando && d.tipo === 'holo') Holo.llego(); if (aula && !aula.viajando && (d.tipo === 'holo' || d.tipo === 'pizarra' || d.tipo === 'lista')) aula.quieta(true); };
function apagar() { limpiar(); cerrarAula(); if (root.Holo && Holo.apagar) Holo.apagar(); if (root.SalaEstaciones) SalaEstaciones.apagar(); const r = document.getElementById('sala'); if (r) r.remove(); e = null; antes = null; Rumbo.pila = null; delete document.body.dataset.sala; delete document.documentElement.dataset.salaCurso; }
root.SalaApp = { vista, apagar, aula: () => aula, linaje, norma, pasos: Rumbo.pasos, cambiar: h => { location.hash = h; } };
})(window);
