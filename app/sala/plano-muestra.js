// Muestra de los cursos 2D en la sala 3D: una unidad real por tipo de contenido, con todas sus ideas y momentos.
// El contenido, los motores y las piezas son los del repo; aquí solo cambia cómo se ven (app/sala/plano.js).
// Es un lector chico para probar: no guarda avance, no mide y no trae laboratorio, glosario ni sonido. En la app, eso lo sigue haciendo app/teoria.js.
(function () {
'use strict';
const T = window.Teoria, Kit = window.Kit, E = window.Ecuacion, Plano = window.Plano, esc = Plano.esc;
const MUESTRAS = [
  { id: 'trigonometria.ecuaciones-trigonometricas', curso: 'Trigonometría', nombre: 'Ecuaciones trigonométricas', luz: '#ffb58a', tinta: '#371603', cuarto: '#251812', idea: 2, que: 'Gráficas: el dibujo se separa en láminas.' },
  { id: 'algebra.ecuaciones-lineales-y-cuadraticas', curso: 'Álgebra', nombre: 'Ecuaciones lineales y cuadráticas', luz: '#9ccbff', tinta: '#07213d', cuarto: '#121c28', idea: 0, que: 'Ecuaciones: cada paso queda guardado detrás.' },
  { id: 'aritmetica.razones-y-proporciones', curso: 'Aritmética', nombre: 'Razones y proporciones', luz: '#f5c56f', tinta: '#2b1a02', cuarto: '#231a10', idea: 2, que: 'Cantidades: el caso anterior sale para comparar.' },
  { id: 'razonamiento-matematico.verdades-y-mentiras', curso: 'Razonamiento matemático', nombre: 'Verdades y mentiras', luz: '#e8dc7a', tinta: '#262002', cuarto: '#201e10', idea: 0, que: 'Suposiciones: la que choca se hunde.' },
  { id: 'razonamiento-verbal.tipologia-textual', curso: 'Razonamiento verbal', nombre: 'El texto y sus tipos', luz: '#86dbe0', tinta: '#04272a', cuarto: '#0f2022', idea: 1, que: 'Lectura: la hoja no se mueve.', lectura: 't055' },
];
const NOMBRE = { lee: 'Lee', juega: 'Juega', predice: 'Predice', mira: 'Mira', regla: 'La regla', mundo: 'En el mundo', resuelve: 'Así se resuelve', 'ahora-tu': 'Ahora tú' };
const IC = { atras: 'M15 5l-7 7 7 7', izq: 'M15 5l-7 7 7 7', der: 'M9 5l7 7-7 7', menos: 'M5 12h14', mas: 'M5 12h14M12 5v14' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const sala = document.getElementById('sala');
let enPlano = false, pos = 0, limpiar = () => {};

// ---------- Cargar una unidad (en la página empaquetada ya viene todo dentro) ----------
const puestos = {};
const guion = src => puestos[src] || (puestos[src] = new Promise((si, no) => { const s = document.createElement('script'); s.src = src; s.onload = si; s.onerror = no; document.head.appendChild(s); }));
async function cargar(id) {
  if (!T.unidades[id]) {
    const piezas = window.MUESTRA_REQUIERE || await fetch('/app/datos/catalogo.json').then(r => r.json()).then(c => Object.fromEntries(c.cursos.flatMap(x => x.unidades).filter(u => u.teoria).map(u => [u.id, u.teoria.requiere || []])));
    for (const r of piezas[id] || []) await guion(r);
    await guion(`/contenido/teoria/${id.replace('.', '/')}.js`);
  }
  return T.unidades[id];
}
const cargarTexto = async t => (window.MUESTRA_TEXTOS && window.MUESTRA_TEXTOS[t]) || fetch(`/contenido/razonamiento-verbal/textos/${t}.json`).then(r => r.json());

// ---------- Marco común ----------
function marco(m, titulo, sub, alVolver) {
  const L = m || { luz: '#f0cfa4', tinta: '#231507', cuarto: '#1c1714' };
  for (const [n, v] of [['--luz', L.luz], ['--luz-tinta', L.tinta], ['--cuarto', L.cuarto]]) document.body.style.setProperty(n, v);
  sala.innerHTML = `<div class="amb" aria-hidden="true"></div>
    <div class="barra">${alVolver ? `<button type="button" class="red" id="volver" aria-label="Volver a los cursos">${ico('atras')}</button>` : '<span style="width:8px"></span>'}
      <div class="t"><b>${esc(titulo)}</b><span>${esc(sub)}</span></div>
      <button type="button" class="modo" aria-label="${enPlano ? 'Ver en 3D' : 'Ver en plano'}">${enPlano ? '3D' : 'Plano'}</button></div><main></main>`;
  document.body.classList.toggle('en-plano', enPlano);
  if (alVolver) document.getElementById('volver').onclick = alVolver;
  const b = sala.querySelector('.modo');
  b.onclick = () => { enPlano = !enPlano; document.body.classList.toggle('en-plano', enPlano); b.textContent = enPlano ? '3D' : 'Plano'; b.setAttribute('aria-label', enPlano ? 'Ver en 3D' : 'Ver en plano'); dispatchEvent(new Event('plano:modo')); };
  return sala.querySelector('main');
}
// La dirección va en un ancla simple (#u-0-2-mira-3): las páginas compartidas solo dejan pasar letras, números y guiones.
const ir = h => { const p = h.split('/').slice(1).filter(Boolean).join('-'), n = p ? `#${p}` : '#inicio'; if (location.hash === n) ruta(); else location.hash = n; };
const partes = h => { const m = /^#u-(\d+)(?:-lectura(?:-(\d+))?|-(\d+)(?:-([a-z]+(?:-[a-z]+)*))?(?:-(\d+))?)?$/.exec(h); if (!m) return h.split('/').slice(1); return /-lectura/.test(h) ? ['u', m[1], 'lectura', m[2]] : ['u', m[1], m[3], m[4], m[5]]; };

// ---------- La entrada: cinco láminas en arco ----------
async function entrada() {
  const main = marco(null, 'Mesa de Estudios', 'Prueba de los cursos 2D', null);
  main.innerHTML = `<section class="entrada"><header><h1>Cinco cursos planos, en la misma sala</h1><p>Lo que se lee queda de frente. La profundidad separa, guarda o compara.</p></header>
    <div class="arco" role="group" aria-roledescription="carrusel" aria-label="Cursos">${MUESTRAS.map((m, k) => `<button type="button" class="cuadro" data-k="${k}" style="--luz:${m.luz}">
      <span class="mini" aria-hidden="true"></span><span><span class="c">${esc(m.curso)}</span><b>${esc(m.nombre)}</b><span class="d">${esc(m.que)}</span></span></button>`).join('')}</div>
    <nav aria-label="Pasar de curso"><button type="button" class="tecla" data-d="-1" aria-label="Curso anterior">${ico('izq')}</button><span class="pie-arco" aria-live="polite"></span><button type="button" class="tecla" data-d="1" aria-label="Curso siguiente">${ico('der')}</button></nav></section>`;
  const arco = main.querySelector('.arco'), cs = [...main.querySelectorAll('.cuadro')], pie = main.querySelector('.pie-arco');
  const n = cs.length;
  const poner = () => {
    const ancho = innerWidth >= 1080 ? 78 : 84;
    cs.forEach((c, k) => {
      const d = k - pos, a = Math.abs(d);
      c.style.transform = enPlano ? `translateX(${d * 106}%)` : `translateX(${d * ancho}%) translateZ(${-a * 150}px) rotateY(${-Math.sign(d) * Math.min(a, 1) * 34 - Math.sign(d) * Math.max(0, a - 1) * 8}deg)`;
      c.style.zIndex = 10 - a; c.style.opacity = a > 2 ? 0 : 1; c.style.pointerEvents = a > 2 ? 'none' : '';
      c.tabIndex = d ? -1 : 0; c.setAttribute('aria-hidden', String(!!d));
    });
    pie.textContent = `${MUESTRAS[pos].curso}, ${pos + 1} de ${n}`;
  };
  const mover = d => { pos = Math.max(0, Math.min(n - 1, pos + d)); poner(); };
  main.querySelector('nav').onclick = e => { const b = e.target.closest('[data-d]'); if (b) mover(+b.dataset.d); };
  let x0 = null, corrio = false;
  arco.onpointerdown = e => { x0 = e.clientX; corrio = false; };
  arco.onpointerup = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { corrio = true; mover(dx < 0 ? 1 : -1); } };
  arco.onpointercancel = () => { x0 = null; };
  arco.onclick = e => { const c = e.target.closest('.cuadro'); if (!c || corrio) { corrio = false; return; } const k = +c.dataset.k; if (k === pos) ir(`#/u/${k}`); else { pos = k; poner(); } };
  const tecla = e => { if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); };
  addEventListener('keydown', tecla); addEventListener('plano:modo', poner);
  limpiar = () => { removeEventListener('keydown', tecla); removeEventListener('plano:modo', poner); };
  poner();
  // La miniatura es la figura real de la unidad, en su último paso.
  for (const [k, m] of MUESTRAS.entries()) {
    const def = await cargar(m.id), i = def.ideas[m.idea], mi = i.mira, P = Kit.piezas[mi.pieza || i.pieza];
    const v = document.createElement('div'); v.style.cssText = 'width:100%;max-height:100%';
    if (!cs[k].isConnected) return;
    cs[k].querySelector('.mini').appendChild(v);
    Plano.vista(v).pintar(P, mi.datos, Object.assign({}, mi.base || {}, mi.pasos[mi.pasos.length - 1].estado || {}));
  }
}

// ---------- Una unidad ----------
async function unidad(k, nIdea, momento, paso0) {
  const m = MUESTRAS[k], def = await cargar(m.id);
  pos = k;
  const ideas = def.ideas, q = Math.max(0, Math.min(ideas.length - 1, nIdea)), idea = ideas[q];
  const MOM = T.momentosDe(idea), mom = MOM.includes(momento) ? momento : MOM[0];
  const main = marco(m, m.nombre, m.curso, () => ir('#/'));
  const vecina = d => ideas[q + d];
  main.innerHTML = `<div class="unidad">
    <ol class="momentos" aria-label="Momentos de la idea">${MOM.map((x, i) => `<li class="${x === mom ? 'on' : i < MOM.indexOf(mom) ? 'ya' : ''}"><button type="button" data-m="${x}" aria-label="${NOMBRE[x]}"${x === mom ? ' aria-current="step"' : ''}><i></i></button></li>`).join('')}</ol>
    <div class="mom-t"><span>${NOMBRE[mom]} · Idea ${q + 1} de ${ideas.length}</span><b>${esc(idea.titulo)}</b></div>
    <div class="ruedo">
      ${vecina(-1) ? `<button type="button" class="lado izq" data-i="${q - 1}"><small>Idea ${q}</small>${esc(vecina(-1).titulo)}</button>` : ''}
      ${vecina(1) ? `<button type="button" class="lado der" data-i="${q + 1}"><small>Idea ${q + 2}</small>${esc(vecina(1).titulo)}</button>` : ''}
      <div class="atras-z"></div>
      <section class="lamina"><div class="izq-c"><div class="zona-fig"></div><div class="zona-pal"></div><p class="lectura" aria-live="polite"></p></div><div class="cuerpo"></div></section>
    </div>
    <div class="consola"></div></div>
    <p class="aviso" role="status"></p>
    <div class="accion"><button type="button" class="tecla previo" hidden aria-label="Paso anterior">${ico('izq')}</button><button type="button" class="ir"></button></div>`;
  const $ = s => main.querySelector(s), lam = $('.lamina'), cuerpo = $('.cuerpo'), consola = $('.consola'), lec = $('.lectura'), sig = $('.ir'), aviso = $('.aviso');
  const V = Plano.vista($('.zona-fig'));
  let tAv = 0;
  const decir = t => { aviso.textContent = t; clearTimeout(tAv); tAv = setTimeout(() => { aviso.textContent = ''; }, 3200); };
  const pieza = id => Kit.piezas[id || idea.pieza];
  const dibujar = (d, id) => {
    lam.classList.toggle('sin-fig', !d); $('.zona-fig').classList.toggle('nada', !d);
    if (!d) { V.vaciar(); return null; }
    if (d.svg) { $('.zona-fig .pl-frente').innerHTML = `<div class="pl-dibujo">${d.svg}</div>`; return 'svg'; }
    const tipo = V.pintar(pieza(d.pieza || id), d.datos, d.estado || {});
    lam.classList.toggle('ancha', tipo === 'lectura' && (d.datos.hojas || []).length > 1);
    return tipo;
  };
  const ecu = (p, c = '') => (p ? `<p class="ec ${c}">${E.html(p)}</p>` : '');
  const datos = ds => (ds && ds.length ? `<p class="datos">${ds.map(d => `<span>${E.html(Array.isArray(d) ? d : [d])}</span>`).join('')}</p>` : '');
  const seguir = () => { const i = MOM.indexOf(mom); if (i + 1 < MOM.length) ir(`#/u/${k}/${q}/${MOM[i + 1]}`); else if (q + 1 < ideas.length) ir(`#/u/${k}/${q + 1}`); else if (m.lectura) ir(`#/u/${k}/lectura`); else ir('#/'); };
  const rotulo = () => { const i = MOM.indexOf(mom); return i + 1 < MOM.length ? `Seguir: ${NOMBRE[MOM[i + 1]]}` : q + 1 < ideas.length ? 'Siguiente idea' : m.lectura ? 'Leer un texto largo' : 'Volver a los cursos'; };
  const listo = () => { sig.textContent = rotulo(); sig.onclick = seguir; };

  // La palanca que separa las láminas. Solo sale si el dibujo de este momento tiene capas que separar.
  function palanca() {
    const zp = $('.zona-pal');
    if (!V.separable()) { if (zp.firstChild) { zp.innerHTML = ''; V.separar(0); } return; }
    if (zp.firstChild) return;
    zp.insertAdjacentHTML('beforeend', `<label class="palanca lams"><span class="n"><span>Separar láminas</span><span>de frente</span></span><input type="range" min="0" max="100" step="1" value="0" aria-label="Separar las láminas del dibujo"></label>`);
    const p = zp.querySelector('.lams'), i = p.querySelector('input'), t = p.querySelector('.n span:last-child');
    const poner = () => { V.separar(i.value / 100); t.textContent = +i.value < 3 ? 'de frente' : +i.value > 97 ? 'separadas' : ''; };
    i.oninput = poner;
    i.onchange = () => { i.value = +i.value < 12 ? 0 : i.value; poner(); };
    if (abrir) { i.value = 100; poner(); }
  }
  let abrir = /separa/.test(location.hash);

  function opciones(ops, nose) {
    return `<div class="ops" role="radiogroup" aria-label="Opciones">${ops.map((o, i) => `<button type="button" class="op" role="radio" aria-checked="false" data-op="${esc(o.id)}"><i>${'ABCDEF'[i]}</i><span>${E.html(o.texto)}</span></button>`).join('')}
      ${nose ? '<button type="button" class="suelto" data-op="nose" role="radio" aria-checked="false">No sé, muéstrame</button>' : ''}</div>`;
  }
  function elegir(raiz) {
    let x = null;
    raiz.querySelector('.ops').onclick = e => { const b = e.target.closest('[data-op]'); if (!b || b.disabled) return; x = b.dataset.op; raiz.querySelectorAll('[data-op]').forEach(o => o.setAttribute('aria-checked', String(o === b))); };
    return () => x;
  }
  function marcar(raiz, ops, x) {
    raiz.querySelectorAll('[data-op]').forEach(b => { b.disabled = true; b.setAttribute('aria-checked', 'false'); const o = ops.find(y => y.id === b.dataset.op); if (o && o.correcta) b.classList.add('bien'); else if (b.dataset.op === x) b.classList.add('mal'); });
  }
  const alVer = el => requestAnimationFrame(() => { const r = el.getBoundingClientRect(), tope = innerHeight - 88; if (r.bottom > tope) scrollBy({ top: Math.min(r.bottom - tope, r.top - 70), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });

  const MOMENTOS = {
    lee() {
      const ts = idea.lee.tarjetas, con = ts.find(t => t.dibujo); let v = 0;
      if (con) dibujar(con.dibujo, con.pieza); else dibujar(null);
      const poner = () => {
        const t = ts[v]; if (t.dibujo) dibujar(t.dibujo, t.pieza);
        cuerpo.innerHTML = `<p class="et">${v + 1} de ${ts.length}</p>${t.titulo ? `<h3>${esc(t.titulo)}</h3>` : ''}<p class="texto-g">${E.html(t.texto)}</p>${ecu(t.ecuacion)}`;
        if (v < ts.length - 1) { sig.textContent = 'Siguiente'; sig.onclick = () => { v++; poner(); }; } else listo();
      };
      poner();
    },
    juega() { jugar(idea.juega); },
    predice() {
      const p = idea.predice; dibujar(p.dibujo, p.pieza);
      const ops = p.orden === 'fijo' ? p.opciones : T.barajar(p.opciones, idea.id.length * 7 + q);
      cuerpo.innerHTML = `<h3 class="preg">${E.html(p.pregunta)}</h3>${datos(p.datos)}${opciones(ops)}<div class="res" aria-live="polite"></div>`;
      const cual = elegir(cuerpo);
      sig.textContent = 'Comprobar';
      sig.onclick = () => {
        const x = cual(); if (!x) { decir('Elige una opción para comprobar.'); return; }
        const o = p.opciones.find(y => y.id === x);
        marcar(cuerpo, p.opciones, x); dibujar(p.revelar, p.pieza); palanca();
        cuerpo.querySelector('.res').innerHTML = `<div class="fb"><p class="v ${o.correcta ? 'si' : 'no'}">${o.correcta ? 'Coincide' : 'No coincide'}</p><p>${E.html(o.correcta ? p.coincide || 'Coincide con lo que pasa.' : o.siFuera)}</p></div>`;
        alVer(cuerpo.querySelector('.fb')); listo();
      };
    },
    mira() {
      const mi = idea.mira, ps = mi.pasos, n = ps.length; let i = Math.max(1, Math.min(n, paso0 || 1));
      cuerpo.innerHTML = '<div class="ras"></div><div class="paso" aria-live="polite"></div>';
      const ras = Plano.rastro(cuerpo.querySelector('.ras')), pie = cuerpo.querySelector('.paso');
      consola.insertAdjacentHTML('afterbegin', `<label class="palanca pasos-c"><span class="n"><span>Pasos</span><span class="cu"></span></span><input type="range" min="1" max="${n}" step="1" value="${i}" aria-label="Paso de la explicación"></label>`);
      const cur = consola.querySelector('.pasos-c input');
      const poner = () => {
        const p = ps[i - 1];
        const tipo = dibujar({ datos: mi.datos, estado: Object.assign({}, mi.base || {}, p.estado || {}) }, mi.pieza);
        // El rastro guarda ecuaciones; en lectura no: ahí lo anterior ya está marcado en la hoja.
        ras.pintar(tipo === 'lectura' ? [] : ps.slice(0, i - 1).map((x, j) => ({ rotulo: `Paso ${j + 1}`, html: x.ecuacion ? E.html(x.ecuacion) : '' })).filter(x => x.html));
        pie.innerHTML = `${p.ecuacion ? `<div class="ahora-ec">${ecu(p.ecuacion)}</div>` : ''}<p class="texto-g" style="margin-top:10px">${E.html(p.texto)}</p>`;
        cur.value = i; cur.setAttribute('aria-valuetext', `Paso ${i} de ${n}`); consola.querySelector('.cu').textContent = `${i} de ${n}`;
        palanca(); $('.previo').hidden = i < 2; lam.classList.toggle('dock', tipo === 'lectura');
        if (i < n) { sig.textContent = `Paso ${i + 1} de ${n}`; sig.onclick = () => { i++; poner(); alVer(pie); }; } else listo();
      };
      cur.oninput = () => { i = +cur.value; poner(); };
      $('.previo').onclick = () => { if (i > 1) { i--; poner(); } };
      poner();
    },
    regla() {
      const r = idea.regla, f = T.figuraRegla(idea); dibujar(f, f.pieza); palanca();
      cuerpo.innerHTML = `<p class="texto-g">${esc(r.texto)}</p>${ecu(r.ecuacion, 'grande')}<p><b>Vale si</b> ${esc(String(r.condicion).replace(/^si\s+/i, ''))}</p>`;
      listo();
    },
    mundo() {
      const M = idea.mundo, Q = M.pregunta; dibujar(M.figura || null, M.figura && M.figura.pieza);
      const ops = Q.orden === 'fijo' ? Q.opciones : T.barajar(Q.opciones, idea.id.length * 5 + q);
      const parr = p => (Array.isArray(p) ? p : [p]).map(x => (x && typeof x === 'object' && !Array.isArray(x) && 'linea' in x ? `<span class="ec" style="display:block">${E.html(x.linea)}</span>` : E.html([x]))).join('');
      cuerpo.innerHTML = `<h3>${E.html(M.hecho)}</h3>${M.parrafos.map(p => `<p class="texto-g">${parr(p)}</p>`).join('')}${M.fuente ? `<p style="font-size:14px;color:var(--pl-suave)">Fuente: ${esc(M.fuente)}</p>` : ''}
        <p class="preg" style="margin-top:8px">${E.html(Q.texto)}</p>${opciones(ops)}<div class="res" aria-live="polite"></div>`;
      const cual = elegir(cuerpo);
      cuerpo.querySelector('.ops').addEventListener('click', () => { if (cual()) { sig.textContent = 'Comprobar'; sig.onclick = () => {
        const o = Q.opciones.find(y => y.id === cual()); marcar(cuerpo, Q.opciones, o.id);
        cuerpo.querySelector('.res').innerHTML = `<div class="fb"><p class="v ${o.correcta ? 'si' : 'no'}">${o.correcta ? 'Así es' : 'No es esa'}</p>${!o.correcta && o.siFuera ? `<p>${E.html(o.siFuera)}</p>` : ''}<p>${E.html(Q.porque)}</p></div>`;
        alVer(cuerpo.querySelector('.fb')); listo(); }; } });
      listo();
    },
    resuelve() {
      const R = idea.resuelve, c = R.generar(0), N = T.PASOS_RESUELTO || {}; let n = 1;
      cuerpo.innerHTML = `<p class="preg">${E.html(c.enunciado)}</p>${datos(c.datos)}<div class="ras"></div><div class="paso" aria-live="polite"></div>`;
      const ras = Plano.rastro(cuerpo.querySelector('.ras')), pie = cuerpo.querySelector('.paso');
      const poner = () => {
        let d = c.dibujo; for (let j = n - 1; j >= 0; j--) if (c.pasos[j].dibujo) { d = c.pasos[j].dibujo; break; }
        dibujar(d || null, R.pieza); palanca();
        const p = c.pasos[n - 1], fin = n >= c.pasos.length;
        ras.pintar(c.pasos.slice(0, n - 1).map((x, j) => ({ rotulo: `${j + 1}`, html: x.ecuacion ? E.html(x.ecuacion) : E.html(x.texto) })));
        pie.innerHTML = `<p class="et">${n}. ${esc(N[p.tipo] || '')}</p><p class="texto-g">${E.html(p.texto)}</p>${p.ecuacion ? `<div class="ahora-ec">${ecu(p.ecuacion)}</div>` : ''}${fin ? `<p class="texto-g" style="margin-top:10px"><b>Respuesta:</b> ${E.html(c.respuesta)}</p>` : ''}`;
        if (fin) listo(); else { sig.textContent = `Paso ${n + 1} de ${c.pasos.length}`; sig.onclick = () => { n++; poner(); alVer(pie); }; }
      };
      poner();
    },
    'ahora-tu'() {
      const a = idea.ahoraTu; let s = 0;
      const nuevo = () => {
        const c = a.generar(s), ops = T.ordenAhoraTu(c.opciones, idea.id, s); s++;
        dibujar(c.dibujo || null, a.pieza); palanca();
        cuerpo.innerHTML = `<h3 class="preg">${E.html(c.pregunta)}</h3>${datos(c.datos)}${opciones(ops, true)}<div class="res" aria-live="polite"></div>`;
        const cual = elegir(cuerpo);
        sig.textContent = 'Comprobar';
        sig.onclick = () => {
          const x = cual(); if (!x) { decir('Elige una opción, o «No sé» para ver cómo se resuelve.'); return; }
          const o = ops.find(y => y.id === x), bien = !!(o && o.correcta);
          marcar(cuerpo, ops, x); if (c.solucion.dibujo) { dibujar(c.solucion.dibujo, a.pieza); palanca(); }
          cuerpo.querySelector('.res').innerHTML = `<div class="fb"><p class="v ${bien ? 'si' : 'no'}">${bien ? 'Correcto' : x === 'nose' ? 'Se resuelve así' : 'No es esa'}</p>${o && !bien ? `<p>${E.html(o.siFuera)}</p>` : ''}<p>${E.html(c.solucion.texto)}</p>${ecu(c.solucion.ecuacion)}<button type="button" class="suelto otro">Otro caso</button></div>`;
          cuerpo.querySelector('.otro').onclick = () => { nuevo(); scrollTo(0, 0); };
          alVer(cuerpo.querySelector('.fb')); listo();
        };
      };
      nuevo();
    },
  };

  // Juega: los controles van en la consola. El caso anterior queda guardado detrás de la lámina y sale para comparar.
  function jugar(j) {
    main.querySelector('.unidad').classList.add('juega'); main.querySelector('.unidad').classList.toggle('pocos', (j.controles || []).length < 3);
    const vals = T.inicio(j), ctr = j.controles || [], arr = j.arrastres || [], vistos = new Set();
    let antes = null, gesto = 0, mis = false, comparando = false;
    const P = pieza(j.pieza), guardar = P.montar ? () => null : () => { const d = j.dibujo(vals); return { svg: Plano.tipoDe(P.id) === 'lectura' ? null : P.dibujar(d.datos, d.estado || {}), lec: j.lectura ? E.html(j.lectura(vals)) : '', clave: JSON.stringify(vals) }; };
    $('.izq-c').insertAdjacentHTML('afterbegin', `<p class="consigna arriba">${typeof j.consigna === 'string' ? esc(j.consigna) : E.html(j.consigna)}</p>`);
    cuerpo.innerHTML = `${j.mision ? `<div class="mision" aria-live="polite"><b>Misión</b><p>${E.html(j.mision.texto)}</p><p class="bien" hidden></p></div>` : ''}`;
    consola.innerHTML = ctr.map(c => (c.opciones ? `<div class="ctl op-c" data-c="${esc(c.id)}" role="group" aria-label="${esc(c.etiqueta)}"><span class="n">${esc(c.etiqueta)}</span>${c.opciones.map(o => `<button type="button" class="ficha" data-v="${esc(o.valor)}">${esc(o.texto)}</button>`).join('')}</div>`
      : `<div class="ctl" data-c="${esc(c.id)}"${c.color ? ` style="--cv:var(--${esc(c.color)})"` : ''}><label class="n" for="c-${esc(c.id)}"><span>${esc(c.etiqueta)}</span><output></output></label><button type="button" class="tecla" data-p="-1" aria-label="Menos ${esc(c.etiqueta)}">${ico('menos')}</button>
        <input id="c-${esc(c.id)}" type="range" min="${c.min}" max="${c.max}" step="${c.paso}"><button type="button" class="tecla" data-p="1" aria-label="Más ${esc(c.etiqueta)}">${ico('mas')}</button></div>`)).join('');
    // En computadora los controles van al lado del dibujo, dentro de la lámina: a 768 px de alto, abajo no entraban.
    if (matchMedia('(min-width:1080px)').matches) cuerpo.appendChild(consola);
    const z = $('.atras-z');
    const valor = c => `${Kit.formatear(vals[c.id], c.decimales === undefined ? 2 : c.decimales)}${c.unidad ? `${/^[°′″]/.test(c.unidad) ? '' : ' '}${c.unidad}` : ''}`;
    function pintarAntes(ahora) {
      const hay = antes && antes.svg && antes.clave !== ahora.clave && Plano.tipoDe(P.id) !== 'casos';
      if (!hay) { z.innerHTML = ''; comparando = false; }
      else z.innerHTML = `<button type="button" class="antes" aria-expanded="${comparando}"><b>${comparando ? 'Los dos casos' : 'Antes'}</b><span class="r">${comparando ? '' : antes.lec}</span><u>${comparando ? 'Guardar' : 'Comparar'}</u></button>`;
      const zf = $('.izq-c'), par = zf.querySelector('.pareja'); if (par) par.remove();
      $('.zona-fig').hidden = comparando; lec.hidden = comparando; lam.classList.toggle('ancha', comparando); main.querySelector('.unidad').classList.toggle('comparando', comparando);
      if (comparando) zf.insertAdjacentHTML('beforeend', `<div class="pareja">${[['Antes', antes], ['Ahora', ahora]].map(([t, x]) => `<figure><figcaption>${t}</figcaption>${x.svg}<p class="lectura">${x.lec}</p></figure>`).join('')}</div>`);
    }
    z.onclick = e => { if (!e.target.closest('.antes')) return; comparando = !comparando; pintarAntes(guardar()); const b = z.querySelector('.antes'); if (b) b.focus({ preventScroll: true }); };
    function pintar(cuenta) {
      T.acotar(ctr, vals);
      const d = j.dibujo(vals);
      dibujar({ datos: d.datos, estado: d.estado || {} }, j.pieza);
      lec.innerHTML = j.lectura ? E.html(j.lectura(vals)) : '';
      if (cuenta) vistos.add(JSON.stringify(vals));
      if (j.mision && !mis && vistos.size > 1) { let ok = false; try { ok = j.mision.logrado(Object.assign({}, vals)) === true; } catch (e) { ok = false; }
        if (ok) { mis = true; const el = cuerpo.querySelector('.mision'); el.classList.add('lista'); if (j.mision.bien) { const b = el.querySelector('.bien'); b.innerHTML = E.html(j.mision.bien); b.hidden = false; } } }
      for (const c of ctr) { const el = consola.querySelector(`[data-c="${c.id}"]`);
        if (c.opciones) el.querySelectorAll('.ficha').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(vals[c.id]))));
        else { const i = el.querySelector('input'); if (typeof c.tope === 'function') i.max = T.ajustar(c, c.tope(vals)); i.value = vals[c.id]; el.querySelector('output').textContent = valor(c); i.setAttribute('aria-valuetext', valor(c)); } }
      manijas(); palanca(); pintarAntes(guardar() || {});
    }
    // Un gesto es una serie de cambios seguidos: «Antes» es como estaba al empezar, no el paso intermedio.
    const empieza = () => { const t = Date.now(); if (t - gesto > 900) antes = guardar(); gesto = t; };
    consola.addEventListener('input', e => { const el = e.target.closest('[data-c]'); if (!el) return; empieza(); const c = ctr.find(x => x.id === el.dataset.c); vals[c.id] = T.ajustar(c, +e.target.value); pintar(true); });
    consola.addEventListener('click', e => { const b = e.target.closest('[data-p],[data-v]'); if (!b) return; empieza(); const c = ctr.find(x => x.id === b.closest('[data-c]').dataset.c);
      vals[c.id] = c.opciones ? c.opciones.find(o => String(o.valor) === b.dataset.v).valor : T.ajustar(c, vals[c.id] + (+b.dataset.p) * c.paso); pintar(true); });
    // Las manijas de la figura, como en app/teoria.js: 44 px de toque.
    function manijas() {
      const svg = V.dibujo(); if (!svg) return;
      for (const a of arr) { const p = a.donde(vals); svg.insertAdjacentHTML('beforeend', `<g data-a="${esc(a.id)}" transform="translate(${p.x} ${p.y})" style="cursor:grab;touch-action:none"><circle r="22" fill="transparent"/><circle r="10" fill="none" stroke="#ffe7c2" stroke-width="3"/></g>`); }
    }
    let toma = null;
    const zf = $('.zona-fig');
    zf.addEventListener('pointerdown', e => { const g = e.target.closest('[data-a]'); if (!g) return; e.preventDefault(); toma = arr.find(a => a.id === g.dataset.a); antes = guardar(); zf.setPointerCapture(e.pointerId); });
    zf.addEventListener('pointermove', e => { if (!toma) return; const s = V.dibujo(), M = s && s.getScreenCTM(); if (!M) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(M.inverse()); let cam = false;
      for (const [id, v] of Object.entries(toma.mover({ x: p.x, y: p.y }, Object.assign({}, vals)) || {})) { const c = ctr.find(x => x.id === id); if (!c) continue; const nv = T.ajustar(c, v); if (nv !== vals[id]) { vals[id] = nv; cam = true; } } if (cam) pintar(true); });
    const suelta = () => { toma = null; }; zf.addEventListener('pointerup', suelta); zf.addEventListener('pointercancel', suelta);
    pintar(true);
    sig.textContent = rotulo();
    sig.onclick = () => { const falta = mis ? 0 : (j.minimo || 1) - vistos.size; if (falta > 0) { decir(falta === 1 ? 'Prueba un caso más y sigues.' : `Prueba ${falta} casos más y sigues.`); return; } seguir(); };
  }

  main.querySelector('.momentos').onclick = e => { const b = e.target.closest('[data-m]'); if (b) ir(`#/u/${k}/${q}/${b.dataset.m}`); };
  main.querySelector('.ruedo').addEventListener('click', e => { const b = e.target.closest('.lado'); if (b) ir(`#/u/${k}/${b.dataset.i}`); });
  MOMENTOS[mom]();
  limpiar = () => { clearTimeout(tAv); V.destruir(); };
}

// ---------- La lectura larga: un texto entero del banco, con sus preguntas ----------
async function lectura(k, n0) {
  const m = MUESTRAS[k], t = await cargarTexto(m.lectura);
  const main = marco(m, t.titulo, m.curso, () => ir(`#/u/${k}`));
  main.innerHTML = `<div class="unidad"><div class="largo solo"><article class="pl-papel" id="papel" tabindex="-1"></article></div></div><p class="aviso" role="status"></p><div class="accion"><button type="button" class="ir"></button></div>`;
  const $ = s => main.querySelector(s), papel = $('#papel'), largo = $('.largo'), sig = $('.ir'), aviso = $('.aviso');
  const oraciones = Object.fromEntries(t.parrafos.flat().map(o => [o.id, o.t]));
  let tAv = 0; const decir = x => { aviso.textContent = x; clearTimeout(tAv); tAv = setTimeout(() => { aviso.textContent = ''; }, 3200); };
  const pintarHoja = ev => { papel.innerHTML = `<h2>${esc(t.titulo)}</h2>${t.parrafos.map(p => `<p class="parrafo">${p.map(o => `<span class="${ev.includes(o.id) ? 'ev' : ''}" id="t-${o.id}"><sup aria-hidden="true">${o.id.slice(1)}</sup>${esc(o.t)}</span>`).join(' ')}</p>`).join('')}`; };
  const PREV = { proposito: [['explicar', 'Explicar o informar'], ['convencer', 'Convencer'], ['narrar', 'Narrar']], clasificar: [['lo-dice', 'Lo dice el texto'], ['se-deduce', 'Se deduce del texto'], ['no-se-sabe', 'El texto no lo dice ni se deduce'], ['lo-contradice', 'Lo contradice']] };
  pintarHoja([]);
  let y0 = 0;
  // En el celular la hoja se guarda arriba, en una franja, y vuelve entera al frente con un toque. No se achica para leer.
  function preguntar(n) {
    const p = t.preguntas[n], prev = p.previo && PREV[p.previo.tipo] ? p.previo : null; let paso = prev ? 'previo' : 'alts', elegido = null;
    const ancha = matchMedia('(min-width:1080px)').matches;
    largo.classList.remove('solo'); pintarHoja([]);
    largo.querySelectorAll('.franja,.lamina').forEach(x => x.remove());
    largo.insertAdjacentHTML('afterbegin', '<button type="button" class="franja"><span></span><u></u></button>');
    largo.insertAdjacentHTML('beforeend', '<section class="lamina sin-fig"><div class="cuerpo"></div></section>');
    const franja = largo.querySelector('.franja'), lam = largo.querySelector('.lamina'), cuerpo = lam.querySelector('.cuerpo');
    const alFrente = v => { if (ancha) return; if (!v) y0 = papel.hidden ? y0 : scrollY; papel.hidden = !v; lam.hidden = v; franja.hidden = v; sig.textContent = v ? `Volver a la pregunta ${n + 1}` : sig.dataset.t; scrollTo(0, v ? y0 : 0); };
    franja.querySelector('span').textContent = t.titulo; franja.querySelector('u').textContent = 'Ver el texto';
    franja.onclick = () => { y0 = 0; alFrente(true); };
    const boton = (txt, f) => { sig.dataset.t = txt; sig.textContent = txt; sig.onclick = () => { if (!ancha && lam.hidden) { alFrente(false); return; } f(); }; };
    const alPie = el => scrollBy({ top: Math.max(0, el.getBoundingClientRect().top - 72), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    const lista = (ops, x) => `<div class="ops" role="radiogroup" aria-label="Opciones">${ops.map(([id, tx], i) => `<button type="button" class="op" role="radio" aria-checked="false" data-op="${esc(id)}"><i>${'ABCDEF'[i]}</i><span>${esc(tx)}</span></button>`).join('')}</div>`;
    const escuchar = () => { elegido = null; cuerpo.querySelector('.ops').onclick = e => { const b = e.target.closest('.op'); if (!b || b.disabled) return; elegido = b.dataset.op; cuerpo.querySelectorAll('.op').forEach(o => o.setAttribute('aria-checked', String(o === b))); }; };
    const fijar = (bien, x) => cuerpo.querySelectorAll('.op').forEach(b => { b.disabled = true; b.setAttribute('aria-checked', 'false'); if (b.dataset.op === bien) b.classList.add('bien'); else if (b.dataset.op === x) b.classList.add('mal'); });
    function previo() {
      const bien = prev.tipo === 'proposito' ? prev.aceptada : prev.clase;
      cuerpo.innerHTML = `<p class="et">Pregunta ${n + 1} de ${t.preguntas.length} · antes de las alternativas</p><h3 class="preg">${esc(prev.pide.replace(/^Antes de ver las alternativas[:,] ?/, '').replace(/^./, c => c.toUpperCase()).replace(/^¿./, c => c.toUpperCase()))}</h3>${prev.sonda ? `<p class="prueba">${esc(prev.sonda)}</p>` : ''}${lista(PREV[prev.tipo])}<div class="res" aria-live="polite"></div>`;
      escuchar();
      boton('Comprobar', () => { if (!elegido) { decir('Elige una respuesta.'); return; } const x = elegido; fijar(bien, x);
        cuerpo.querySelector('.res').innerHTML = `<div class="fb"><p class="v ${x === bien ? 'si' : 'no'}">${x === bien ? 'Así es' : 'No es esa'}</p>${x !== bien && prev.explicaciones[x] ? `<p>${esc(prev.explicaciones[x])}</p>` : ''}<p>${esc(prev.explicacion)}</p></div>`;
        if (!ancha) alPie(cuerpo.querySelector('.res'));
        boton('Ver las alternativas', alts); });
    }
    function alts() {
      const as = T.barajar(p.alternativas.map((a, i) => Object.assign({ id: `a${i}` }, a)), n * 13 + 5), bien = as.find(a => a.correcta);
      cuerpo.innerHTML = `<p class="et">Pregunta ${n + 1} de ${t.preguntas.length}</p><h3 class="preg">${esc(p.enunciado)}</h3>${lista(as.map(a => [a.id, a.t]))}<div class="res" aria-live="polite"></div>`;
      escuchar(); if (!ancha) scrollTo(0, 0);
      boton('Comprobar', () => { if (!elegido) { decir('Elige una alternativa.'); return; } const x = elegido, o = as.find(a => a.id === x), ev = bien.evidencia || []; fijar(bien.id, x);
        // La prueba sale de la hoja y se para junto a la explicación: en el celular el texto está guardado, y así no hay que ir y volver.
        cuerpo.querySelector('.res').innerHTML = `<div class="fb"><p class="v ${o.correcta ? 'si' : 'no'}">${o.correcta ? 'Correcto' : 'No es esa'}</p>${o.correcta ? '' : `<p>${esc(o.explicacion)}</p>`}<p>${esc(bien.explicacion)}</p>${ev.length ? `<p class="et">Lo que dice el texto</p>${ev.map(id => `<p class="prueba"><b>${id.slice(1)}</b> ${esc(oraciones[id])}</p>`).join('')}` : ''}</div>`;
        if (!ancha) alPie(cuerpo.querySelector('.res')); pintarHoja(ev); const pr = papel.querySelector('.ev'); if (ancha && pr) { const r = pr.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) scrollBy({ top: r.top - 140, behavior: 'smooth' }); }
        boton(n + 1 < t.preguntas.length ? 'Siguiente pregunta' : 'Terminar la lectura', () => { if (n + 1 < t.preguntas.length) preguntar(n + 1); else ir('#/'); }); });
    }
    paso === 'previo' ? previo() : alts();
    alFrente(false);
  }
  sig.textContent = 'Ya lo leí: ir a las preguntas'; sig.onclick = () => preguntar(0);
  if (n0) preguntar(n0 - 1);
  limpiar = () => clearTimeout(tAv);
}

// ---------- Medir lo que se ve (solo para revisar) ----------
// Letra más chica y peor contraste del texto a la vista, y si algo se sale del ancho. Cuenta la escala del 3D.
function medir(doc) {
  const win = doc.defaultView, rgb = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (m) return m[1].split(/[ ,/]+/).map(Number); const c = /color\(srgb ([^)]+)\)/.exec(s); if (c) { const v = c[1].split(/[ /]+/).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] === undefined ? 1 : v[3]]; } return [0, 0, 0, 0]; };
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const fondo = el => { const capas = []; for (let e = el; e; e = e.parentElement) { const cs = win.getComputedStyle(e), c = rgb(cs.backgroundColor); const a = c[3] === undefined ? 1 : c[3]; if (a > 0) capas.push([c, a]); if (a === 1) break; if (/linear/.test(cs.backgroundImage) && e.classList.contains('consola')) { capas.push([[46, 41, 37], 1]); break; } } let b = [28, 23, 20]; for (const [c, a] of capas.reverse()) b = b.map((v, i) => c[i] * a + v * (1 - a)); return b; };
  let min = [99, ''], con = [99, '']; const bajos = [];
  const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.trim(), el = n.parentElement; if (!t || !el || el.closest('script,style,.ec-sep,.pl-lector,.pl-pila,[aria-hidden=true].cuadro,.espera,.guardado')) continue;
    const r = doc.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const cs = win.getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    let px = parseFloat(cs.fontSize); const svg = el.closest('svg'); if (svg) { const M = svg.getScreenCTM(); if (M) px *= Math.hypot(M.a, M.b); } else { const at = el.closest('.pl-atras,.pl-tab,.franja,.lado,.cuadro'); if (at && at.offsetWidth) px *= Math.min(1, at.getBoundingClientRect().height / at.offsetHeight); }
    if (px < min[0]) min = [px, t.slice(0, 30)];
    const op = (() => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +win.getComputedStyle(e).opacity; return o; })();
    const f = rgb(svg ? cs.fill : cs.color), bg = fondo(svg ? svg.parentElement : el), a = (f[3] === undefined ? 1 : f[3]) * op * (svg ? +cs.fillOpacity : 1), c = f.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const L = [lum(c), lum(bg)].sort((x, y) => y - x), k = (L[0] + 0.05) / (L[1] + 0.05);
    if (k < con[0]) con = [k, t.slice(0, 30)]; if (k < 4.5) bajos.push(`${k.toFixed(1)} «${t.slice(0, 18)}»`);
  }
  const chicos = [...doc.querySelectorAll('button,input')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5) && !b.closest('.momentos') && win.getComputedStyle(b).visibility !== 'hidden'; }).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 16));
  return `letra mínima ${min[0].toFixed(1)} px «${min[1]}» · contraste mínimo ${con[0].toFixed(2)} «${con[1]}»${bajos.length ? ` · BAJO: ${[...new Set(bajos)].slice(0, 6).join(', ')}` : ''} · ancho ${doc.documentElement.scrollWidth}/${win.innerWidth}${doc.documentElement.scrollWidth > win.innerWidth ? ' SE SALE' : ''} · alto ${doc.documentElement.scrollHeight}${chicos.length ? ` · toque chico: ${chicos.join(', ')}` : ''}`;
}
async function visor(spec) {
  // #visor=360x780;/u/0/2/mira;/u/2/2/juega!.op!.ir   Un marco por ruta; lo que sigue a cada «!» se toca, en orden. 1366x768@0.6 achica el marco, no la página.
  const [tam, ...rutas] = spec.split(';'), ts = tam.split(',').map(x => x.split(/[x@]/).map(Number)), base = location.href.split('#')[0], z = t => new Promise(r => setTimeout(r, t));
  document.body.className = ''; await z(3000);
  sala.innerHTML = `<div class="visor">${rutas.map((r, i) => { const [w, h, e = 1] = ts[i % ts.length]; return `<div style="flex:none;overflow:hidden;width:${w * e}px;height:${h * e}px"><iframe tabindex="-1" width="${w}" height="${h}" style="transform-origin:0 0;transform:scale(${e})" src="${esc(base)}#${esc(r.split('!')[0])}"></iframe></div>`; }).join('')}</div><pre class="med"></pre>`;
  const marcos = [...document.querySelectorAll('iframe')], med = document.querySelector('.med');
  med.style.cssText = 'color:#111;font:14px/1.4 monospace;white-space:pre-wrap;padding:8px;margin:0;background:#fff';
  await z(4500);
  for (const [i, f] of marcos.entries()) for (const s of rutas[i].split('!').slice(1)) { const b = f.contentDocument.querySelector(s); if (b) b.click(); await z(250); }
  await z(1500);
  med.textContent = marcos.map((f, i) => { try { return `${rutas[i]}: ${medir(f.contentDocument)}`; } catch (e) { return `${rutas[i]}: ${e.message}`; } }).join('\n') + '\nMEDIDO';
}

async function ruta() {
  const h = location.hash;
  const v = /^#visor=(.+)$/.exec(h); if (v) { visor(decodeURIComponent(v[1])); return; }
  limpiar(); limpiar = () => {}; scrollTo(0, 0);
  const p = partes(h.split('?')[0]);
  try {
    if (p[0] !== 'u') return await entrada();
    const k = Math.max(0, Math.min(MUESTRAS.length - 1, +p[1] || 0));
    if (p[2] === 'lectura' && MUESTRAS[k].lectura) return await lectura(k, +p[3] || 0);
    return await unidad(k, p[2] === undefined ? MUESTRAS[k].idea : +p[2] || 0, p[3], +p[4] || 0);
  } catch (e) { sala.innerHTML = `<p style="padding:24px">No se pudo abrir: ${esc(e.message)}</p>`; if (window.console) console.error(e); }
}
addEventListener('hashchange', ruta);
ruta();
})();
