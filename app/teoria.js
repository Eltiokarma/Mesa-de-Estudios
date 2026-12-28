/*
 * Teoría interactiva: la puerta «Teoría» de la unidad (docs/teoria.md). Contrato con app/app.js:
 *   window.Teoria.vista(ctx, unidad)   ctx = { $app, cat, est, esc, guardar, registrar, marcarDia, cab }
 * La unidad del catálogo trae `teoria: { archivo, requiere }`. Aquí se cargan el kit, las piezas y el archivo de la
 * unidad (contenido/teoria/<curso>/<unidad>.js), que se registra con Teoria.unidad({...}) (nucleo/teoria.js).
 *
 * Cada idea recorre cinco momentos: juega → predice → mira → regla → ahora tú (más Lee, En el mundo y Así se resuelve si los trae). Solo la predicción bloquea (regla 3);
 * antes se juega (decisión 20). El estado vive en est.teoria[unidad]; los eventos «teoria» van a la medición.
 * Rutas: #/unidad/<id>/teoria (la idea en curso), …/teoria/<idea>, …/teoria/laboratorio, …/teoria/ficha y …/teoria/glosario.
 *
 * Glosario (15 nov): los términos del glosario del curso (app/datos/glosario/<curso>.json, nucleo/glosario.js) se
 * marcan solos en el texto, la primera vez que salen en cada pantalla; al tocarlos abre una hoja con la definición y
 * de dónde viene (nuevo en este tema, o de otra unidad). Nunca en la prueba del tema ni en las opciones.
 *
 * Gesto directo (pedido de Gerson, 14 nov): el juego declara `arrastres`, manijas sobre la figura que el alumno arrastra;
 * cada arrastre mueve controles que también tienen − y + (nunca solo arrastre). La lupa amplía cualquier figura
 * (botones y pellizco). El laboratorio junta mesas de juego libre, sin preguntas, con «Guardar este caso» para comparar.
 */
(function () {
  'use strict';
  // Piezas vivas montadas (figuras con WebGL, como quim-molecula-3d): se sueltan al reemplazarlas, al cambiar de ruta
  // o cuando su figura ya no está en la página, para no juntar contextos WebGL (el navegador admite pocos).
  const vivos = new Set();
  function soltarVivos(f) {
    for (const g of [...vivos]) if (g === f || !g.isConnected) { if (g._vivo) g._vivo.c.soltar(); g._vivo = null; vivos.delete(g); }
  }
  if (typeof addEventListener === 'function') addEventListener('hashchange', () => setTimeout(() => soltarVivos(null), 0));
  const KIT_CSS = '/nucleo/kit/kit.css';
  const BASE = ['/nucleo/kit/kit.js', '/nucleo/kit/vivo3d.js', '/nucleo/kit/ambiente3d.js', '/nucleo/geometria3d.js', '/nucleo/kit/trazo.js', '/nucleo/kit/linea-tiempo.js', '/nucleo/ecuacion.js', '/nucleo/glosario.js', '/nucleo/teoria.js'];
  const cargados = {};
  const cargar = src => cargados[src] || (cargados[src] = new Promise((ok, mal) => {
    const s = document.createElement('script'); s.src = src; s.async = false;
    s.onload = ok; s.onerror = () => { delete cargados[src]; s.remove(); mal(new Error('No se pudo cargar ' + src)); };
    document.head.appendChild(s);
  }));
  let estilo = null;
  const cargarEstilo = () => estilo || (estilo = new Promise(ok => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = KIT_CSS; l.onload = ok; l.onerror = ok; document.head.appendChild(l);
  }));
  const NOMBRE_MOMENTO = { lee: 'Lee', juega: 'Juega', predice: 'Predice', mira: 'Mira', regla: 'La regla', mundo: 'En el mundo', resuelve: 'Así se resuelve', 'ahora-tu': 'Ahora tú' };
  const reducido = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICONO_LUPA = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const MAX_CASOS = 4;
  /*
   * «Juega»: cuánto falta jugar antes de seguir, dicho para el alumno (pendiente del 18 nov: «Prueba 3 casos distintos:
   * llevas 1» se confundía, y en aritmética «llevas» se leía como la llevada de la suma). Sin DOM, para probarlo en Node.
   *   - El caso con que abre el juego no es mérito del alumno: se cuentan los cambios que hizo (minimo − 1).
   *   - Dice qué hacer con lo que el juego tiene («Cambia un valor», «Elige otra opción») y cuánto falta.
   *   - Con misión, la misión es la consigna: el contador calla (texto vacío) y lograrla ya deja seguir. Si el alumno
   *     pulsa «Siguiente» sin haber jugado lo suficiente, `alSeguir` le dice qué falta (el botón nunca se deshabilita).
   */
  function avisoJuego({ minimo = 0, probados = 1, mision = false, lograda = false, valores = true, opciones = false } = {}) {
    const total = Math.max(0, minimo - 1);
    const faltan = mision && lograda ? 0 : Math.max(0, total - Math.max(0, probados - 1));
    const que = valores && opciones ? 'Cambia un valor o una opción' : opciones ? 'Elige otra opción' : 'Cambia un valor';
    const cuanto = faltan === 1 ? 'te falta 1 cambio' : `te faltan ${faltan} cambios`;
    return {
      total, faltan, hechos: total - faltan,
      texto: mision || !total ? '' : faltan ? `${que}: ${cuanto} para seguir.` : 'Listo: ya puedes seguir.',
      alSeguir: faltan ? `Antes de seguir, ${que.charAt(0).toLowerCase()}${que.slice(1)}: ${cuanto}.` : '',
    };
  }
  /*
   * Último recurso para un renglón con ecuación que no cabe a lo ancho (19 nov; lo mide herramientas/ecuaciones-ancho.js).
   * nucleo/ecuacion.js pega con espacios duros los signos de una cuenta (solo se parte después de un «=», y ni eso en una
   * igualdad corta) y una ficha de color no se parte. Cuando aun así el renglón es más ancho que su caja, la fórmula
   * quedaba cortada o había que deslizarla sin saberlo. Aquí, y solo en el renglón que no cabe, se afloja de a poco
   * hasta que quepa: 0.º después de un punto y coma; 1.º las fichas de color de varias palabras pueden partir (.var.largo); 2.º se puede partir después
   * de un «=»; 3.º después de + y −; 4.º después de × ÷ ·. Siempre después del signo, nunca antes (un renglón que
   * empieza con «− 9» se lee como negativo). Lo que cabe no se toca; una fracción o una llave más ancha que la pantalla
   * no tiene arreglo aquí: se parte en el contenido. No usa nada de fuera: la prueba la corre dentro de una página.
   */
  function partirLargas(raiz) {
    const SEL = '.te-ec, .te-lectura, p, li, dd';
    // La lectura de la figura lleva margen a los lados: ahí un renglón se sale antes de que scrollWidth lo note, y se mide el texto.
    const sale = el => { const c = getComputedStyle(el), r = document.createRange(), b = el.getBoundingClientRect(); r.selectNodeContents(el); return r.getBoundingClientRect().width * el.offsetWidth / b.width > el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1; };
    const noCabe = el => el.clientWidth > 2 && (el.scrollWidth > el.clientWidth + 1 || (el.classList.contains('te-lectura') && sale(el)));
    const soltar = (el, signos) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.replace(signos, '$1 '); if (t !== n.nodeValue) n.nodeValue = t; }
    };
    const PASOS = [
      el => soltar(el, /(;) /g),
      el => el.querySelectorAll('.var:not(.largo)').forEach(v => { if (/\S\s+\S/.test(v.textContent)) v.classList.add('largo'); }),
      el => soltar(el, /(=) /g),
      el => soltar(el, /([+\-−]) /g),
      el => soltar(el, /([×÷·]) /g),
    ];
    for (const el of [...(raiz.matches && raiz.matches(SEL) ? [raiz] : []), ...raiz.querySelectorAll(SEL)]) {
      for (let k = 0; k < PASOS.length && noCabe(el); k++) PASOS[k](el);
    }
  }
  /*
   * Un texto con términos del glosario, en trozos: texto suelto y { termino, clave, abre, cierra }. El botón del término
   * es una caja en la línea y el renglón se puede cortar justo antes o después de ella; por eso la puntuación pegada al
   * término va con él, en un trozo que no se parte (.te-term-nb): la que cierra (si no, la coma quedaba sola al comienzo
   * de la línea) y la que abre, comillas, paréntesis, ¿ o ¡ (19 nov: la «» quedaba sola al final del renglón y el término
   * en el siguiente). Sin DOM, para probarlo en Node. ms: [{ inicio, fin, clave }] en orden, como G.marcas.
   */
  function trozosTermino(txt, ms) {
    const out = [];
    let k = 0;
    for (const m of ms) {
      const antes = txt.slice(k, m.inicio), abre = /[«“‘"'(\[¿¡]+$/.exec(antes), cierra = /^[,.;:)\]!?»”’"']+/.exec(txt.slice(m.fin));
      const a = abre ? abre[0] : '', c = cierra ? cierra[0] : '';
      if (antes.length > a.length) out.push(antes.slice(0, antes.length - a.length));
      out.push({ termino: txt.slice(m.inicio, m.fin), clave: m.clave, abre: a, cierra: c });
      k = m.fin + c.length;
    }
    if (k < txt.length) out.push(txt.slice(k));
    return out;
  }
  // Datos y fórmulas de un ejercicio (contrato, punto 13): en su recuadro, una por línea. Ecuacion se pasa porque
  // se carga junto con la teoría.
  const datosHTML = (E, ds) => (Array.isArray(ds) && ds.length
    ? `<div class="te-datos"><p class="te-datos-et">Datos</p><ul>${ds.map(x => `<li>${E.html(x)}</li>`).join('')}</ul></div>` : '');

  // «En el mundo» (Gerson, 28 nov; docs/teoria.md, 4k): el hecho real que la regla de la idea explica, en 2 o 3
  // párrafos, y una pregunta breve que se responde con la regla. Sin DOM, para probarlo en Node (app/teoria.test.js).
  // Un párrafo puede traer líneas sueltas { linea: [...] }: cada ecuación va en su propia línea, como en app/apertura.js.
  // Las opciones son los mismos botones .alt de Predice y de «Ahora tú» (opcionesDe); `ops` ya viene en el orden a mostrar.
  const opcionesDe = (E, esc, ops, nose) => `<div class="alts" role="radiogroup" aria-label="Opciones">${ops.map((o, k) =>
    `<button type="button" class="alt" role="radio" aria-checked="false" data-op="${esc(o.id)}"><span class="letra">${'ABCDE'[k]}</span><span>${E.html(o.texto)}</span></button>`).join('')}
    ${nose ? '<button type="button" class="alt nose" data-op="nose">No sé</button>' : ''}</div>`;
  const esLinea = x => !!x && typeof x === 'object' && !Array.isArray(x) && 'linea' in x;
  function parrafoMundo(E, p) {
    const ps = Array.isArray(p) ? p : [p];
    let out = '', tramo = [];
    const cerrar = () => { if (tramo.length) out += `<p>${E.html(tramo)}</p>`; tramo = []; };
    for (const x of ps) { if (esLinea(x)) { cerrar(); out += `<p class="te-ec te-mundo-linea">${E.html(x.linea)}</p>`; } else tramo.push(x); }
    cerrar();
    return out;
  }
  function mundoHTML(E, esc, M, ops) {
    const Q = M.pregunta;
    return `<div class="te-mundo" tabindex="-1" data-foco><span class="te-mundo-et">En el mundo</span><h3 class="te-mundo-hecho">${E.html(M.hecho)}</h3>
        ${M.parrafos.map(p => parrafoMundo(E, p)).join('')}
        ${M.fuente ? `<p class="te-mundo-fuente">Fuente: ${esc(M.fuente)}</p>` : ''}</div>
      <div class="te-mundo-preg"><p class="te-mundo-preg-et">Explícalo con la regla</p><p class="te-mundo-q">${E.html(Q.texto)}</p>
        ${opcionesDe(E, esc, ops || Q.opciones)}<div class="te-fb" aria-live="polite"></div>
        <button type="button" class="btn borde te-mundo-comprobar">Comprobar</button></div>`;
  }
  // Lo que se ve al comprobar: si la opción no era, su siFuera (qué pensó bien y cuándo sería cierto); siempre, el porqué.
  const mundoFbHTML = (E, Q, o) => `${o && !o.correcta && o.siFuera ? `<p>${E.html(o.siFuera)}</p>` : ''}<p class="te-sol">${E.html(Q.porque)}</p>`;

  // Glosario del curso: se pide una vez y queda en memoria (el service worker lo guarda para usarlo sin conexión).
  const glosarios = {};
  const glosarioDe = curso => glosarios[curso] || (glosarios[curso] = fetch(`/app/datos/glosario/${curso}.json`)
    .then(r => (r.ok ? r.json() : { entradas: [] })).catch(() => { delete glosarios[curso]; return { entradas: [] }; }));

  // Todo se pide a la vez y se ejecuta en orden (los scripts van con async = false): la base, los requiere (motores antes
  // que sus piezas) y el archivo de la unidad. Antes se pedían uno por uno y cada viaje sumaba la demora de la red.
  async function cargarUnidad(u) {
    await Promise.all([cargarEstilo(), ...[...BASE, ...(u.teoria.requiere || []), u.teoria.archivo].map(cargar)]);
    const def = window.Teoria.unidades[u.id];
    if (!def) throw new Error('El archivo de teoría no registró la unidad');
    return def;
  }

  function vista(ctx, u) {
    const { $app, esc } = ctx;
    const c = ctx.cat.cursos.find(x => x.unidades.some(y => y.id === u.id));
    const sub = ctx.sub || decodeURIComponent(location.hash.split('/')[4] || '');   // #/unidad/<id>/teoria/<idea | ficha | laboratorio>
    $app.innerHTML = `<div class="card te-cargando" role="status">Abriendo la teoría…</div>`;
    const h = location.hash;
    Promise.all([cargarUnidad(u), glosarioDe(c.id)]).then(([def, glos]) => {
      if (location.hash !== h) return;
      pintar(ctx, c, u, def, sub, glos);
    }, () => {
      if (location.hash !== h) return;
      $app.innerHTML = `<div class="card"><h2>No se pudo abrir la teoría</h2>
        <p>Revisa tu conexión y vuelve a intentarlo. Si ya la habías abierto antes, funciona sin internet.</p>
        <a class="btn morado" href="#/unidad/${esc(u.id)}">Volver al tema</a></div>`;
    });
  }

  // ---------- Estado del alumno ----------
  function estadoUnidad(ctx, id) {
    const est = ctx.est;
    est.teoria = est.teoria || {};
    return est.teoria[id] || (est.teoria[id] = { ideas: {} });
  }
  const estadoIdea = (st, id) => st.ideas[id] || (st.ideas[id] = { casos: 0 });
  const hecha = (st, id) => !!(st.ideas[id] && st.ideas[id].hecha);

  // Mesas del laboratorio: las que trae la unidad o, si no trae, el juego de cada idea (sin mínimo ni preguntas).
  // Mesas del laboratorio agrupadas por idea (Gerson, 16 nov: «el chico no sabe si eso es de magnitudes o de
  // unidades»). Cada mesa dice sus ideas (def.laboratorioIdeas). Una idea sin mesa propia aporta su juego, para que
  // cada idea tenga su laboratorio; ahí no va la misión, porque en el laboratorio nada se califica.
  const juegoComoMesa = (i, id) => Object.assign({ id, titulo: `El juego: ${i.titulo}`, pieza: i.juega.pieza || i.pieza }, i.juega, { mision: undefined, ideas: [i.id] });
  const mesasDe = def => {
    if (!(def.laboratorio && def.laboratorio.length)) return def.ideas.map(i => Object.assign(juegoComoMesa(i, i.id), { titulo: i.titulo }));
    const mapa = def.laboratorioIdeas || {};
    const mesas = def.laboratorio.map(m => Object.assign({}, m, { ideas: mapa[m.id] || [] }));
    // laboratorioJuegos: 'id-de-idea' (Mesa 1.0, 15 dic 2026): la unidad no tenía laboratorio y sus juegos ya se guardaron
    // en la colección y en los retos con el id de la idea. Cada idea sigue aportando su juego con ese id, aunque una mesa
    // nueva también la practique: así nada de lo guardado se pierde.
    if (def.laboratorioJuegos === 'id-de-idea') { for (const i of def.ideas) mesas.push(juegoComoMesa(i, i.id)); return mesas; }
    for (const i of def.ideas) if (!mesas.some(m => m.ideas.includes(i.id))) mesas.push(juegoComoMesa(i, `juego-${i.id}`));
    return mesas;
  };

  // Las mesas de este alumno: las de la unidad y, además, los juegos que salieron del laboratorio y donde guardó casos
  // (regla general: Avance.juegosGuardados). `suyo(mesa, caso)` dice si un caso es de esa mesa, también con su id anterior.
  const mesasDelAlumno = (def, est) => {
    const mesas = mesasDe(def), { tambien, vuelven } = Avance.juegosGuardados(est, def, mesas);
    const propias = new Set((def.laboratorio || []).map(m => m.id));
    for (const i of def.ideas) if (vuelven.includes(i.id)) mesas.push(juegoComoMesa(i, `juego-${i.id}`));
    const deJuego = m => (propias.has(m.id) ? null : def.ideas.find(i => (tambien[i.id] || []).includes(m.id)));
    const suyo = (m, c) => { if (c.mesa === m.id) return true; const i = deJuego(m); return !!i && tambien[i.id].includes(c.mesa) && Avance.esCasoDeJuego(c, i); };
    return { mesas, suyo };
  };

  // ---------- Lupa de una pieza viva (3D): el mismo lienzo pasa a pantalla completa y se acerca con − y + ----------
  // No se abre un segundo lienzo WebGL (el navegador admite pocos): se mueve el que ya está y al cerrar vuelve a su sitio.
  function abrirLupaViva(f, origen) {
    const lienzo = f.firstElementChild, c = f._vivo.c;
    if (!lienzo) return;
    const capa = document.createElement('div');
    capa.className = 'te-lupa te-lupa-viva';
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Figura en 3D ampliada');
    capa.innerHTML = `<div class="te-lupa-barra">
        <button type="button" class="te-mm" data-z="-1" aria-label="Alejar">−</button>
        <button type="button" class="te-mm" data-z="1" aria-label="Acercar">+</button>
        <button type="button" class="btn borde te-lupa-cerrar">Cerrar</button></div>
      <div class="te-lupa-area"></div>`;
    document.body.appendChild(capa);
    document.body.classList.add('con-lupa');
    capa.querySelector('.te-lupa-area').appendChild(lienzo);
    const cerrar = () => {
      if (!capa.isConnected) return;
      f.appendChild(lienzo); capa.remove(); document.body.classList.remove('con-lupa');
      document.removeEventListener('keydown', tecla); removeEventListener('hashchange', cerrar);
      if (origen && origen.isConnected) origen.focus();
    };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    addEventListener('hashchange', cerrar);
    capa.querySelector('.te-lupa-cerrar').onclick = cerrar;
    capa.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) c.acercar(b.dataset.z === '1' ? 1.25 : 0.8); });
    const cv = lienzo.querySelector('canvas'); if (cv) cv.focus({ preventScroll: true });
  }

  // ---------- Lupa: la figura ampliada, con − y + y pellizco con dos dedos ----------
  const PASOS_ZOOM = [1, 1.5, 2, 3, 4];
  function abrirLupa(svgHTML, alt, origen) {
    const capa = document.createElement('div');
    capa.className = 'te-lupa';
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Figura ampliada');
    capa.innerHTML = `<div class="te-lupa-barra">
        <button type="button" class="te-mm" data-z="-1" aria-label="Alejar">−</button>
        <output class="te-lupa-n" aria-live="polite">100 %</output>
        <button type="button" class="te-mm" data-z="1" aria-label="Acercar">+</button>
        <button type="button" class="btn borde te-lupa-cerrar">Cerrar</button></div>
      <div class="te-lupa-area" tabindex="0" aria-label="${(alt || '').replace(/"/g, '&quot;')}"><div class="te-lupa-lienzo kit-figura">${svgHTML}</div></div>`;
    document.body.appendChild(capa);
    document.body.classList.add('con-lupa');
    const area = capa.querySelector('.te-lupa-area'), lienzo = capa.querySelector('.te-lupa-lienzo'), svg = lienzo.querySelector('svg');
    if (svg) { svg.removeAttribute('width'); svg.removeAttribute('height'); svg.querySelectorAll('.te-manija').forEach(m => m.remove()); }
    let escala = 1;
    const base = () => Math.min(area.clientWidth - 16, 900);
    const fijar = (e, foco) => {
      const vieja = escala;
      escala = Math.max(1, Math.min(4, e));
      const cx = foco ? foco.x : area.clientWidth / 2, cy = foco ? foco.y : area.clientHeight / 2;
      const px = (area.scrollLeft + cx) / vieja, py = (area.scrollTop + cy) / vieja;
      lienzo.style.width = `${Math.round(base() * escala)}px`;
      area.scrollLeft = px * escala - cx; area.scrollTop = py * escala - cy;
      capa.querySelector('.te-lupa-n').textContent = `${Math.round(escala * 100)} %`;
    };
    fijar(1);
    const cerrar = () => { capa.remove(); document.body.classList.remove('con-lupa'); document.removeEventListener('keydown', tecla); if (origen) origen.focus(); };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', tecla);
    capa.querySelector('.te-lupa-cerrar').onclick = cerrar;
    capa.addEventListener('click', e => {
      const b = e.target.closest('[data-z]'); if (!b) return;
      const i = PASOS_ZOOM.findIndex(z => z >= escala - 1e-9);
      fijar(PASOS_ZOOM[Math.max(0, Math.min(PASOS_ZOOM.length - 1, (b.dataset.z === '1' ? (PASOS_ZOOM[i] > escala + 1e-9 ? i : i + 1) : i - 1)))]);
    });
    // Pellizco: con dos dedos, la escala sigue la distancia entre ellos; con uno, se desplaza (scroll nativo).
    const dedos = new Map(); let inicio = null;
    area.addEventListener('pointerdown', e => { dedos.set(e.pointerId, e); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; inicio = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), e: escala }; } });
    area.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, e);
      if (dedos.size === 2 && inicio) {
        const [a, b] = [...dedos.values()], r = area.getBoundingClientRect();
        fijar(inicio.e * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / (inicio.d || 1), { x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top });
      }
    });
    const soltar = e => { dedos.delete(e.pointerId); if (dedos.size < 2) inicio = null; };
    area.addEventListener('pointerup', soltar); area.addEventListener('pointercancel', soltar);
    area.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const r = area.getBoundingClientRect(); fijar(escala * (e.deltaY < 0 ? 1.1 : 0.9), { x: e.clientX - r.left, y: e.clientY - r.top }); }, { passive: false });
    capa.querySelector('.te-lupa-cerrar').focus();
  }

  // ---------- Pantalla ----------
  // La hoja del glosario se abre desde cualquier pantalla de la teoría; la última pantalla pintada dice qué abrir.
  let glosaActual = null;
  const enNavegador = typeof document === 'object' && typeof window === 'object';   // en Node (pruebas) no hay página
  if (enNavegador) document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.te-term,[data-glosa]');
    if (b && glosaActual) { e.preventDefault(); glosaActual(b.dataset.term || b.dataset.glosa, b); return; }
    const capa = document.querySelector('.te-glosa');
    if (capa && !capa.hidden && (e.target.closest('.te-glosa-x') || !e.target.closest('.te-glosa'))) cerrarGlosa();
  });
  if (enNavegador) document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarGlosa(); });
  if (enNavegador) window.addEventListener('hashchange', () => cerrarGlosa(false));
  let glosaVuelta = null;
  function cerrarGlosa(devolverFoco = true) {
    const capa = document.querySelector('.te-glosa');
    if (!capa || capa.hidden) return;
    capa.hidden = true;
    if (devolverFoco && glosaVuelta && glosaVuelta.isConnected) glosaVuelta.focus();
    glosaVuelta = null;
  }

  // Banco de trabajo (docs/laboratorio.md): el dibujo y su lectura quedan fijos mientras se usan los controles. Lo usan
  // el laboratorio y los momentos «Juega» y «Mira» de cada idea. Calcula el alto máximo del dibujo (--lab-fig) para que
  // dibujo, lectura y controles entren juntos; el alto reservado para la lectura solo crece (no baila al deslizar).
  //   raiz: donde se ponen las variables · vista: lo que queda fijo · lec: la lectura · fig: la figura
  //   ancha: media de dos columnas · primero(): lo primero que se toca (o se lee), que debe entrar en la primera pantalla
  //   arriba(): en pantalla ancha, a cuántos px del borde de arriba empieza la vista al entrar
  //   piso(): en una columna, hasta dónde llega lo visible (la barra de navegación o la barra de acción fija)
  //   todo: true si lo primero tiene que entrar completo (el texto de un paso), no solo sus primeros 96 px
  const ANCHA_LAB = '(min-width:1080px),(min-width:600px) and (max-height:520px)';
  function banco({ raiz, vista, lec, fig, ancha, primero, arriba, piso, todo }) {
    let lecMax = 0, vivo = true, techo = Infinity, legible = 0, subible = null;
    // El alto con que la letra más chica del dibujo plano mide LETRA_MIN px (23 dic: en el celular bajaba a 9 px o menos).
    // Solo crece, como el de la lectura, para que el dibujo no baile mientras se mueve un control.
    const LETRA_MIN = 11;
    const altoLegible = dib => {
      if (!dib || dib.tagName === 'CANVAS') return 0;
      let px = Infinity;
      for (const t of dib.querySelectorAll('text')) { const m = t.textContent.trim() && t.getScreenCTM(), k = m ? parseFloat(getComputedStyle(t).fontSize) * Math.hypot(m.a, m.b) : 0; if (k > 1 && k < px) px = k; }
      return px < Infinity ? Math.ceil(dib.getBoundingClientRect().height * LETRA_MIN / px) : 0;
    };
    const pisoNav = () => { const n = document.querySelector('#nav'), r = n && n.getBoundingClientRect(); return r && r.top > innerHeight / 2 ? r.top : innerHeight; };
    const medir = () => {
      if (!vivo || !raiz.isConnected) return;
      const an = matchMedia(ancha).matches;
      lecMax = Math.max(lecMax, Math.ceil(lec.getBoundingClientRect().height));
      const extra = Math.max(lecMax, 44) + 28;
      // Pantalla ancha: desde donde empieza el banco (sin desplazar la página) hasta abajo. Celular: el dibujo fijo
      // arriba deja libre más de la mitad de la pantalla para los controles.
      let tope = an ? innerHeight - arriba() - extra : Math.round(innerHeight * 0.42);
      if (an && tope < 220) tope = innerHeight - 24 - extra;      // pantalla muy baja: que entre al menos con el dibujo fijo arriba
      const poner = px => { const v = `${Math.round(px)}px`;
        if (raiz.style.getPropertyValue('--lab-fig') !== v) { raiz.style.setProperty('--lab-fig', v); dispatchEvent(new Event('kit3d:medir')); } };
      poner(Math.max(an ? 220 : 200, Math.min(tope, techo)));
      // Celular: si con ese alto lo primero todavía no entra en la primera pantalla (un aviso de arrastre, una consigna
      // larga), el dibujo cede lo que falta. Un dibujo plano no baja de 200 px ni pierde más de la cuarta parte de su
      // alto; una escena 3D, de 220 px de lienzo (más su pie con «Vista inicial»).
      const pri = !an && primero && primero(), dib = fig.querySelector('svg, canvas');
      // La letra manda sobre las dos medidas: si con algo más de alto se lee, el dibujo llega hasta la mitad de la pantalla;
      // y no cede ante el control más de lo que la letra aguanta.
      if (!an) { legible = Math.max(legible, altoLegible(dib)); if (legible > tope && legible <= innerHeight * 0.5) poner(Math.min(legible, techo)); }
      if (pri && dib) {
        const falta = pri.getBoundingClientRect().top + (todo ? pri.offsetHeight : Math.min(pri.offsetHeight, 96)) - raiz.getBoundingClientRect().top + 6 - (piso ? piso() : pisoNav());
        const pie3d = fig.querySelector('.kit-3d-pie'), alto0 = (dib.tagName === 'CANVAS' ? fig : dib).getBoundingClientRect().height;
        // En «Mira» el texto del paso va primero: la página sube hasta dejar el dibujo arriba (subirTarjeta) y, si ni así
        // entra, el dibujo cede lo que falta aunque la letra quede chica.
        if (subible === null) subible = Math.max(0, vista.offsetTop - raiz.offsetTop);
        const lee = Math.min(legible, alto0, todo ? alto0 - falta + subible - 6 : Infinity);
        const minimo = dib.tagName === 'CANVAS' ? 220 + (pie3d ? pie3d.offsetHeight : 0) : Math.max(200, alto0 * 0.75, lee);   // ni tan chico que no se lea
        if (falta > 0) poner(Math.max(minimo, alto0 - falta));
      }
      minimoUltimo = dib ? (dib.tagName === 'CANVAS' ? 220 + ((fig.querySelector('.kit-3d-pie') || {}).offsetHeight || 0) : 200) : 200;
      raiz.style.setProperty('--lab-lec', `${lecMax}px`);
      raiz.style.setProperty('--lab-vista', `${Math.ceil(vista.getBoundingClientRect().height)}px`);
    };
    let minimoUltimo = 200;
    // Una columna: si algo que hay que leer junto al dibujo (el texto de un paso de «Mira») es más alto que el hueco que
    // queda entre la vista fija y el piso, el dibujo cede lo que falta y ya no vuelve a crecer en este momento.
    const caber = el => {
      if (!vivo || !el || matchMedia(ancha).matches) return;
      const dib = fig.querySelector('svg, canvas'); if (!dib) return;
      const hueco = (piso ? piso() : pisoNav()) - vista.getBoundingClientRect().height - 12, falta = el.offsetHeight - hueco;
      if (falta <= 0) return;
      const alto = (dib.tagName === 'CANVAS' ? fig : dib).getBoundingClientRect().height;
      techo = Math.max(minimoUltimo, alto - falta); medir();
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => medir()) : null;
    if (ro) { ro.observe(lec); ro.observe(vista); }
    addEventListener('resize', medir);
    return { medir, caber,
      reiniciar() { lecMax = 0; legible = 0; raiz.style.removeProperty('--lab-lec'); },
      soltar() { vivo = false; removeEventListener('resize', medir); if (ro) ro.disconnect(); for (const k of ['--lab-fig', '--lab-lec', '--lab-vista']) raiz.style.removeProperty(k); } };
  }

  function pintar(ctx, c, u, def, sub, glos) {
    const { $app, esc } = ctx;
    const T = window.Teoria, E = window.Ecuacion, Kit = window.Kit;
    const st = estadoUnidad(ctx, u.id);
    const per = T.PERSONAJES[c.id] || { nombre: 'Tu compañero' };
    const ideas = def.ideas;
    // Calibración (prueba de entrada del tema, Teoria.entrada): las ideas acertadas ahí empiezan por la regla.
    const sabidas = new Set((((ctx.est.temas || {})[u.id] || {}).entrada || {}).sabidas || []);
    const primeraPendiente = ideas.find(i => !hecha(st, i.id) && !sabidas.has(i.id)) || ideas.find(i => !hecha(st, i.id)) || ideas[ideas.length - 1];
    // Sin idea en la ruta, la teoría abre en el Resumen (Gerson, 16 nov: «que sea la primera pantalla de teoría»).
    const ficha = sub === 'ficha' || !sub, lab = sub === 'laboratorio', glosa = sub === 'glosario', ejem = sub === 'ejemplos';
    // El cuento de la unidad (app/sala/holo-cuento.js) solo existe en el holograma; en la pantalla plana se abre la lista de ideas.
    const Cu = window.Holo && Holo.cuento, cuento = sub === 'cuento' && !!Cu && Cu.tiene(u.id) && Holo.encendido();
    const idea = ficha || lab || glosa || ejem || cuento || sub === 'cuento' ? null : ideas.find(i => i.id === sub) || primeraPendiente;
    const conEjemplos = ideas.filter(i => Array.isArray(i.ejemplos) && i.ejemplos.length);

    // ---------- Glosario: términos tocables y hoja con la definición ----------
    const G = window.Glosario;
    // Los ejemplos de un término (uno o varios; Gerson, 16 nov: «más ejemplos por cada término»).
    function listaEjemplos(e, clase) {
      const xs = G ? G.ejemplosDe(e) : [];
      if (!xs.length) return '';
      return xs.length === 1 ? `<p class="${clase}"><span>Ejemplo</span> ${esc(xs[0])}</p>`
        : `<div class="${clase}"><span>Ejemplos</span><ul class="glo-ejs">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    }
    const entradas = (G && glos && glos.entradas) || [];
    // Una definición local (local: true) vale solo en su unidad y ahí gana a la del curso.
    const porClave = new Map();
    for (const e of entradas) if ((!e.local || e.en === u.id) && (!porClave.has(G.clave(e.termino)) || e.local)) porClave.set(G.clave(e.termino), e);
    const aqui = entradas.filter(e => e.aparece.includes(u.id));
    const buscadorG = aqui.length ? G.buscador(aqui) : null;
    const origen = e => (e.en === u.id ? 'Nuevo en este tema'
      : (ctx.est.teoria || {})[e.en] ? `Lo viste en «${e.enNombre}»` : `Se explica en «${e.enNombre}»`);
    // No se marca dentro de botones, opciones, ecuaciones, títulos, la lectura en vivo ni lo que dice el compañero.
    const NO_MARCAR = 'button,a,input,textarea,select,label,output,svg,h1,h2,h3,.alts,.var,.te-leyenda,[class*="ec-"],.te-term,.te-momentos,.te-dice,.te-lectura,.te-glosa,.te-casos';
    // Una solución plegada (Ejemplos) no gasta la marca del término: se marca al abrirla.
    const SOL_CERRADA = '.te-ej-ver:not([open])~*';
    function marcarTerminos(el) {
      if (!buscadorG || !el) return;
      // Un término se marca una vez por pantalla: la primera vez que sale entre lo que se ve ahora.
      const usados = new Set([...el.querySelectorAll('.te-term')].map(b => b.dataset.term));
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.trim() && n.parentElement
        && !n.parentElement.closest(NO_MARCAR) && !n.parentElement.closest(SOL_CERRADA) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      const nodos = [];
      for (let n = tw.nextNode(); n; n = tw.nextNode()) nodos.push(n);
      for (const n of nodos) {
        const txt = n.nodeValue, ms = G.marcas(txt, aqui, usados, buscadorG);
        if (!ms.length) continue;
        const frag = document.createDocumentFragment();
        for (const t of trozosTermino(txt, ms)) {
          if (typeof t === 'string') { frag.append(t); continue; }
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'te-term'; b.dataset.term = t.clave; b.setAttribute('aria-haspopup', 'dialog');
          b.textContent = t.termino;
          if (!t.abre && !t.cierra) { frag.append(b); continue; }
          const nb = document.createElement('span'); nb.className = 'te-term-nb'; nb.append(...[t.abre, b, t.cierra].filter(x => x !== '')); frag.append(nb);
        }
        n.replaceWith(frag);
      }
      pistaGlosario();
    }
    // Aviso de una sola vez (lector en frío, 16 nov: nadie sabía que las palabras con puntos se tocan). Se va al tocar
    // una palabra o la ✕, y no vuelve (est.prefs.pistaGlo).
    function pistaGlosario() {
      const prefs = ctx.est.prefs || {};
      if (prefs.pistaGlo || document.querySelector('.te-pista-glo')) return;
      // Una vez por visita (22 dic 2026): antes reaparecía en cada momento hasta cerrarlo y empujaba el contenido.
      try { if (sessionStorage.getItem('pista-glo-vista')) return; } catch (e) { /* sin almacenamiento, sale como antes */ }
      const idea = document.querySelector('.te-idea'), t = idea && idea.querySelector('.te-term');
      if (!t) return;
      const ol = idea.querySelector('.te-momentos');
      const p = document.createElement('p');
      p.className = 'te-pista-glo';
      p.innerHTML = '<span class="te-pista-glo-m" aria-hidden="true">Aa</span><span>Las palabras con <u>puntos debajo</u> se tocan: te dicen qué significan.</span><button type="button" class="te-pista-glo-x" aria-label="Entendido, cerrar el aviso">✕</button>';
      (ol || idea.firstElementChild).insertAdjacentElement('afterend', p);
      try { sessionStorage.setItem('pista-glo-vista', '1'); } catch (e) { /* nada */ }
      p.querySelector('button').onclick = () => quitarPistaGlo();
    }
    function quitarPistaGlo() {
      ctx.est.prefs = Object.assign({}, ctx.est.prefs, { pistaGlo: true }); ctx.guardar();
      const p = document.querySelector('.te-pista-glo'); if (p) p.remove();
    }
    // Lo que se pinta después (pasos de «Mira», preguntas, consignas) también se marca.
    // Y el renglón con ecuación que no cabe a lo ancho se parte (partirLargas), después de marcar: una palabra marcada
    // cambia el ancho.
    function vigilar(el) {
      if (!el) return;
      const paso = () => { marcarTerminos(el); partirLargas(el); };
      if (!window.MutationObserver) { paso(); return; }
      const OPC = { childList: true, subtree: true };
      let pend = false;
      const ob = new MutationObserver(() => {
        if (pend) return;
        pend = true;
        requestAnimationFrame(() => { pend = false; ob.disconnect(); if (el.isConnected) { paso(); ob.observe(el, OPC); } });
      });
      paso(); ob.observe(el, OPC);
    }
    // La lectura de la figura cambia con cada valor y no está dentro de la zona: se mira cada vez que cambia ella o su ancho.
    function cuidarLectura(l) {
      if (!l || !window.MutationObserver) return;
      const OPC = { childList: true, subtree: true, characterData: true };
      let pend = false;
      const pide = () => {
        if (pend) return;
        pend = true;
        requestAnimationFrame(() => { pend = false; ob.disconnect(); if (l.isConnected) { partirLargas(l); ob.observe(l, OPC); } });
      }, ob = new MutationObserver(pide);
      ob.observe(l, OPC); if (window.ResizeObserver) new ResizeObserver(pide).observe(l); pide();
    }
    glosaActual = (k, desde) => {
      if (!(ctx.est.prefs || {}).pistaGlo) quitarPistaGlo();
      const e = porClave.get(k); if (!e) return;
      let capa = document.querySelector('.te-glosa');
      if (!capa) {
        capa = document.createElement('div'); capa.className = 'te-glosa'; capa.setAttribute('role', 'dialog');
        document.body.appendChild(capa);
      }
      const ver = (e.ver || []).map(v => porClave.get(G.clave(v))).filter(Boolean);
      capa.setAttribute('aria-label', `Qué significa ${e.termino}`);
      capa.innerHTML = `<div class="te-glosa-cab"><p class="te-glosa-origen">${esc(origen(e))}</p>
          <button type="button" class="te-glosa-x" aria-label="Cerrar">×</button></div>
        <h3 class="te-glosa-t" tabindex="-1">${esc(e.termino)}</h3>
        ${e.simbolo || e.medida ? `<p class="te-glosa-sm">${e.simbolo ? `Símbolo <b class="ec-letra">${esc(e.simbolo)}</b>` : ''}${e.simbolo && e.medida ? ' · ' : ''}${e.medida ? `se mide en <b>${esc(e.medida)}</b>` : ''}</p>` : ''}
        ${e.simple && !(desde && desde.classList && desde.classList.contains('te-fic-term')) ? `<p class="te-glosa-s"><b>En simple:</b> ${esc(e.simple)}</p>` : ''}
        <p class="te-glosa-d">${esc(e.def)}</p>
        ${listaEjemplos(e, 'te-glosa-e')}
        ${ver.length ? `<p class="te-glosa-ver"><span>Ver también</span> ${ver.map(v => `<button type="button" class="te-ficha-op" data-glosa="${esc(G.clave(v.termino))}">${esc(v.termino)}</button>`).join(' ')}</p>` : ''}
        ${glosa ? '' : `<a class="te-glosa-todo" href="#/unidad/${esc(u.id)}/teoria/glosario">Todo el glosario del tema ›</a>`}`;
      capa.hidden = false;
      if (!glosaVuelta || !desde.closest('.te-glosa')) glosaVuelta = desde;
      capa.querySelector('.te-glosa-t').focus({ preventScroll: true });
      ctx.registrar({ tipo: 'teoria', unidad: u.id, momento: 'glosario', termino: e.termino });
    };
    const n = ideas.filter(i => hecha(st, i.id)).length;

    const chip = (i, k) => {
      const on = idea && i.id === idea.id;
      return `<a class="te-chip${on ? ' on' : ''}${hecha(st, i.id) ? ' hecha' : sabidas.has(i.id) ? ' sabida' : ''}" href="#/unidad/${esc(u.id)}/teoria/${esc(i.id)}"${on ? ' aria-current="step"' : ''}>
        <span class="te-num" aria-hidden="true">${hecha(st, i.id) ? '✓' : k + 1}</span><span>${esc(i.titulo)}</span>${hecha(st, i.id) ? '<span class="lector"> (terminada)</span>' : sabidas.has(i.id) ? '<span class="lector"> (la acertaste en la prueba de entrada)</span>' : ''}</a>`;
    };
    // Un solo menú, siempre con una pestaña marcada (auditoría con Norman, 16 nov: había tres menús apilados y, dentro de
    // una idea, ninguno decía dónde estaba el alumno). «Ideas» es el mapa del tema y queda marcada también dentro de una
    // idea; la tira de ideas solo aparece ahí, para saltar entre ellas. El título es el tema; «Teoría» y el avance van en
    // la línea chica. Al alumno se le dice «tema», nunca «unidad» (en Magnitudes, «unidad» es el metro).
    const enIdeas = !glosa && !lab && !ejem;
    const atajo = (k, txt, on) => `<a class="te-atajo${on ? ' on' : ''}" href="#/unidad/${esc(u.id)}/teoria/${k}"${on ? ' aria-current="page"' : ''}>${txt}</a>`;
    // Corto, para que entre en una línea del celular (con el curso delante se cortaba: «0 t…»).
    // «terminadas»: «1 de 4 ideas» se leía como «estás en la idea 1» (lector en frío, 16 nov).
    const avance = `${n} de ${ideas.length} terminadas${n === ideas.length ? ' ✓' : ''}`;
    const cab = ctx.muestra ? ctx.cab() : `${ctx.cab(u.nombre, { arriba: `Teoría · ${avance}` })}
      <nav class="te-atajos" aria-label="Partes de la teoría">${atajo('ficha', idea ? '‹ Ideas' : 'Ideas', enIdeas)}${conEjemplos.length ? atajo('ejemplos', 'Ejemplos', ejem) : ''}${aqui.length ? atajo('glosario', 'Glosario', glosa) : ''}${atajo('laboratorio', 'Laboratorio', lab)}</nav>
      ${idea ? `<nav class="te-ideas" aria-label="Ideas de este tema">${ideas.map(chip).join('')}</nav>` : ''}`;
    // La tira de ideas: en el celular, las otras ideas van solo con su número (estilos), así caben todas; si aun así no
    // cabe, se desvanece del lado donde hay más.
    if (idea) requestAnimationFrame(() => {
      const t = $app.querySelector('.te-ideas'); if (!t) return;
      const on = t.querySelector('.te-chip.on');
      if (!matchMedia('(max-width:600px)').matches) { if (on && on.offsetLeft + on.offsetWidth > t.clientWidth) t.scrollLeft = on.offsetLeft + on.offsetWidth - t.clientWidth + 24; }
      else {
        // Celular: la tira empieza en una idea entera; al llegar al final, la primera que asomaba quedaba cortada por la mitad.
        // El 18 % es el difuminado de la derecha (estilos).
        const izq = e => e.offsetLeft - t.offsetLeft, x = on ? izq(on) + on.offsetWidth - t.clientWidth + (on.nextElementSibling ? t.clientWidth * 0.18 : 2) : 0;
        if (x > 2 && t.scrollWidth > t.clientWidth + 1) {
          const pos = izq([...t.children].find(e => izq(e) >= x) || on), falta = pos - (t.scrollWidth - t.clientWidth);
          if (falta > 0) t.style.paddingRight = `${falta + 2}px`;
          t.scrollLeft = pos;
        }
      }
      // El difuminado de la izquierda no va encima de la idea actual: le borraba el número.
      const mirar = () => { const d = on ? on.offsetLeft - t.offsetLeft - t.scrollLeft : Infinity; t.classList.toggle('mas-der', t.scrollLeft + t.clientWidth < t.scrollWidth - 4); t.classList.toggle('mas-izq', t.scrollLeft > 4 && !(d > -4 && d < t.clientWidth * 0.18)); };
      mirar(); t.addEventListener('scroll', mirar, { passive: true });
    });

    // La consigna del juego va arriba de la figura (15 nov): con la figura fija al bajar, debajo quedaba tapada.
    const figuraHTML = `<p class="te-consigna te-consigna-arriba" hidden></p><div class="te-figcaja"><figure class="te-fig kit-figura" aria-describedby="te-alt"></figure>
        <div class="te-figbarra"><button type="button" class="te-zoom" aria-label="Ampliar la figura">${ICONO_LUPA}</button></div></div>
        <p class="lector" id="te-alt"></p>`;
    const vozHTML = `<div class="te-voz">
          <div class="mascota" data-mascota data-curso="${esc(c.id)}" aria-hidden="true"></div>
          <p class="te-dice" role="status"><b>${esc(per.nombre)}</b> <span></span></p>
        </div>`;

    if (cuento) { $app.innerHTML = cab; const p0 = ctx.est.prefs || {}; return void Cu.abrir($app, u.id, { curso: c.id, compa: per.nombre, sinFestejo: p0.sinFestejo, alAcabar: () => { st.cuento = Date.now(); ctx.guardar(); location.hash = `#/unidad/${u.id}/teoria/${(ideas.find(i => !hecha(st, i.id)) || ideas[0]).id}`; } }); }
    if (ficha || sub === 'cuento') { $app.innerHTML = cab + vistaFicha(); conectarLupas($app); conectarFicha(); vigilar($app.querySelector('.te-fichas')); return; }
    if (glosa) { $app.innerHTML = cab + vistaGlosario(); return conectarGlosario(); }
    if (ejem) return vistaEjemplos();
    // Laboratorio (22 dic 2026, docs/laboratorio.md): un banco de trabajo. El dibujo y su lectura quedan fijos mientras
    // se mueven los controles (al lado en pantalla ancha, debajo en el celular); la mesa se elige en una sola barra.
    if (lab) { $app.innerHTML = cab + `<section class="card te-labo te-banco" aria-labelledby="te-titulo" data-m="juega">
        <header class="lab-cab">
          <h2 id="te-titulo" class="lector">Laboratorio</h2>
          <div class="lab-mesa"></div>
          <div class="lab-lista" id="lab-lista" role="group" aria-label="Mesas del laboratorio, por idea" hidden></div>
        </header>
        <div class="lab-banco">
          <div class="lab-guia"><p class="te-consigna te-consigna-arriba" hidden></p></div>
          <div class="lab-vista">
            <div class="te-figcaja"><figure class="te-fig kit-figura" aria-describedby="te-alt"></figure>
              <div class="te-figbarra"><button type="button" class="te-zoom" aria-label="Ampliar la figura">${ICONO_LUPA}</button></div></div>
            <p class="lector" id="te-alt"></p>
            <div class="te-lectura" aria-live="polite"></div>
          </div>
          <div class="lab-panel"><div class="te-zona"></div></div>
        </div>
        <div class="te-registro" aria-label="Casos guardados"></div>${vozHTML}</section>`;
      return laboratorio();
    }
    $app.innerHTML = cab + `${def.historia && idea === ideas[0] ? `<details class="card te-historia"><summary>¿De dónde sale esta idea?</summary>
        <p>${esc(def.historia.texto)}</p>${def.historia.pregunta ? `<p class="te-hpreg">${esc(def.historia.pregunta)}</p>` : ''}</details>` : ''}
      <section class="card te-idea" aria-labelledby="te-titulo">
        <h2 id="te-titulo">${esc(idea.titulo)}</h2>
        <ol class="te-momentos${T.momentosDe(idea).length > 5 ? ' muchos' : ''}" aria-label="Momentos de esta idea">${T.momentosDe(idea).map(m => `<li data-m="${m}">${NOMBRE_MOMENTO[m]}</li>`).join('')}</ol>
        ${figuraHTML}
        <div class="te-lectura" aria-live="polite"></div>
        <div class="te-zona"></div>
        ${vozHTML}
        <p class="te-aviso" role="alert"></p>
        <div class="te-accion"><button type="button" class="btn borde te-atras" hidden aria-label="Volver al momento anterior">‹ Atrás</button><button type="button" class="btn morado ancho te-sig"></button></div>
      </section>`;
    const raiz = $app.querySelector('.te-idea');
    const $ = s => raiz.querySelector(s);
    const fig = $('.te-fig'), zona = $('.te-zona'), lectura = $('.te-lectura'), dice = $('.te-dice span'), aviso = $('.te-aviso'), sig = $('.te-sig');
    const masc = $('[data-mascota]');
    const atras = $('.te-atras');
    atras.onclick = () => { const k = MOM.indexOf(si.momento); if (k > 0) ir(MOM[k - 1]); };
    raiz.querySelector('.te-momentos').addEventListener('click', e => {
      const li = e.target.closest('li.pasado'); if (li) ir(li.dataset.m);
    });
    const si = estadoIdea(st, idea.id);
    let lt = null, t0 = Date.now(), caso = null, semilla = 0;

    const pieza = nombre => Kit.piezas[nombre || idea.pieza];
    // Un dibujo puede traer su propia pieza (dib.pieza): manda sobre la del momento (lector en frío y auditoría de
    // Estructura atómica y MRU, 18 nov: «Así se resuelve» del Ni²⁺ salía con el hueso de la idea 1).
    // Dónde está el alumno, para la escena propia de la unidad (contenido/escenas/, docs/holograma.md).
    const sitio = extra => Object.assign({ unidad: u.id, idea: idea.id, momento: si.momento }, extra);
    const dibujar = (dib, nombre, extra) => {
      const P = pieza((dib && dib.pieza) || nombre);
      // Interfaz de sala: los cursos 2D pintan la figura con app/sala/holo-sala.js (docs/holograma.md); si no aplica, como siempre.
      if (!(window.Holo && Holo.enTeoria && Holo.enTeoria(fig, P, dib.datos, dib.estado || {}, sitio(extra)))) fig.innerHTML = P.dibujar(dib.datos, dib.estado || {});
      $('#te-alt').textContent = P.alt(dib.datos);
    };
    // Preferencias del alumno (Perfil): compañero discreto (habla solo para ayudar) y sin festejos (no celebra).
    const prefs = ctx.est.prefs || {};
    const ESENCIAL = new Set(['no-coincide', 'error', 'ayuda', 'fin']);
    const actuar = (que, texto) => {
      const a = T.ACTUACION[que] || T.ACTUACION.juego;
      masc.dataset.expresion = a.expresion;
      const pose = prefs.sinFestejo && (a.pose === 'celebra' || a.pose === 'hito') ? 'reposo' : a.pose;
      try { if (window.Mascota) Mascota.pose(pose); } catch (e) { /* la app nunca espera a la mascota */ }
      if (texto !== undefined) dice.textContent = prefs.discreto && !ESENCIAL.has(que) ? '' : texto;
    };
    const decir = t => { aviso.textContent = t || ''; };
    // Lo que dice el compañero cuando la unidad no trae su propia línea (su voz de la guía, nucleo/teoria.js).
    const voz = k => (per.voces && per.voces[k]) || '';
    // La respuesta a lo que el alumno hizo tiene que quedar a la vista, no debajo de la barra fija de la acción.
    // El botón grande dice solo adónde lleva («Predice ›»): con «Siguiente:» delante ocupaba dos renglones a 360 px. El
    // «Siguiente» queda para lectores de pantalla (Gerson, 24 dic; docs/pantallas.md, propuesta 8).
    const rotuloSig = destino => { sig.innerHTML = `<span class="lector">Siguiente: </span>${esc(destino)} ›`; };
    const mostrar = el => requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest', behavior: reducido() ? 'auto' : 'smooth' }));
    const marcarMomento = m => {
      raiz.querySelectorAll('.te-momentos li').forEach(li => {
        const k = MOM.indexOf(li.dataset.m), j = MOM.indexOf(m);
        li.classList.toggle('on', k === j); li.classList.toggle('pasado', k < j);
        if (k === j) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
    };
    let juego = null, bancoI = null, roMira = null, subirTarjeta = () => {};
    const ANCHA_IDEA = '(min-width:900px)';
    // Los momentos de esta idea: «Lee» y «Así se resuelve» solo si los trae (nucleo/teoria.js, momentosDe).
    const MOM = T.momentosDe(idea);
    const ir = m => {
      // Un momento que la idea no trae (Lee, En el mundo, Así se resuelve): el siguiente que sí trae.
      if (!MOM.includes(m)) { const k = T.MOMENTOS.indexOf(m); m = (k >= 0 && T.MOMENTOS.slice(k + 1).find(x => MOM.includes(x))) || MOM[0]; }
      si.momento = m; ctx.guardar(); decir(''); lectura.textContent = ''; raiz.dataset.m = m;
      if (lt) { lt.destruir(); lt = null; }
      if (juego) { juego.destruir(); juego = null; }
      // «Juega» y «Mira» usan el banco de trabajo (22 dic 2026, docs/laboratorio.md): el dibujo queda fijo con su
      // lectura pegada debajo. La lectura se muda adentro de la caja de la figura y vuelve a su sitio en los demás momentos.
      if (bancoI) { bancoI.soltar(); bancoI = null; }
      if (roMira) { roMira.disconnect(); roMira = null; }
      const esBanco = m === 'juega' || m === 'mira', cajaF = fig.closest('.te-figcaja');
      raiz.classList.toggle('te-banco', esBanco);
      if (esBanco) cajaF.appendChild(lectura); else $('#te-alt').insertAdjacentElement('afterend', lectura);
      marcarMomento(m);
      // Volver atrás (Gerson, 17 nov: «no podías ir atrás cuando explorabas una idea»): al momento anterior, con el botón
      // o tocando un momento ya pasado de la tira. Adelante solo con «Seguir»: la predicción sigue bloqueando (regla 3).
      atras.hidden = MOM.indexOf(m) <= 0;
      ({ lee, juega, predice, mira, regla, mundo, resuelve, 'ahora-tu': ahoraTu })[m]();
      if (esBanco) {
        const accion = $('.te-accion');
        bancoI = banco({ raiz, vista: cajaF, lec: lectura, fig, ancha: ANCHA_IDEA, todo: m === 'mira',
          primero: () => zona.querySelector(m === 'mira' ? '.te-paso' : '.te-controles .te-control'),
          arriba: () => cajaF.getBoundingClientRect().top - raiz.getBoundingClientRect().top + 6,   // la tarjeta sube al borde al entrar
          // En una columna la barra de «Atrás / Siguiente» queda fija sobre la navegación: lo visible termina ahí.
          piso: () => innerHeight - 76 - accion.offsetHeight - 8 });
        bancoI.medir();
        // Al entrar, la tarjeta sube al borde: la cabecera del tema, las pestañas y la tira de ideas se comen la primera
        // pantalla (más de 200 px), y así el dibujo y el primer control entran sin desplazar nada.
        subirTarjeta = () => { if (!raiz.isConnected || !raiz.classList.contains('te-banco')) return;
          let y = raiz.getBoundingClientRect().top + scrollY - 6;
          // En «Mira», si el texto del primer paso no entra sobre la barra de acción, la página sube un poco más: arriba
          // del dibujo solo quedan el título y la tira de momentos, y el dibujo sigue fijo.
          const paso = m === 'mira' && !matchMedia(ANCHA_IDEA).matches && zona.querySelector('.te-paso');
          if (paso) { const sobra = paso.getBoundingClientRect().bottom + scrollY - y - (innerHeight - 76 - accion.offsetHeight - 8);
            if (sobra > 0) y += Math.min(sobra + 4, cajaF.offsetTop - raiz.offsetTop + 6); }
          if (y > 40 && Math.abs(scrollY - y) > 2) scrollTo(0, y); };
        requestAnimationFrame(subirTarjeta);
      }
      // «Predice» en una columna: la barra fija tapaba el final de la pregunta. La página sube hasta que se lee entera,
      // pero sin pasar del comienzo de la figura (en verbal, la figura es el texto que hay que leer primero).
      if (m === 'predice' && !si.prediccion && !matchMedia(ANCHA_IDEA).matches) requestAnimationFrame(() => {
        const preg = raiz.isConnected && raiz.dataset.m === m && zona.querySelector('.te-preg'); if (!preg) return;
        const y0 = raiz.getBoundingClientRect().top + scrollY - 6, tope = cajaF.getBoundingClientRect().top + scrollY - 6;
        const y = Math.min(tope, Math.max(y0, preg.getBoundingClientRect().bottom + scrollY - (innerHeight - 76 - $('.te-accion').offsetHeight - 32)));
        if (y > 40) scrollTo(0, y); });
      const foco = zona.querySelector('h3,[data-foco]');
      if (foco && document.activeElement && document.activeElement !== document.body) foco.focus({ preventScroll: true });
    };
    const evento = (momento, extra) => ctx.registrar(Object.assign({ tipo: 'teoria', unidad: u.id, idea: idea.id, momento, ms: Date.now() - t0 }, extra));
    conectarLupa(raiz);
    vigilar(zona); cuidarLectura(lectura);
    vigilar(raiz.querySelector('.te-consigna-arriba'));
    vigilar($app.querySelector('.te-historia'));

    // 0. Lee: de 2 a 4 tarjetas para leer antes de jugar (decisión de Gerson, 15 nov: leer también es lúdico). Se deslizan;
    // no preguntan nada ni bloquean. No adelantan la respuesta de «Predice» (lo revisa quien escribe el contenido).
    function lee() {
      const L = idea.lee, ts = L.tarjetas;
      actuar('lee', L.voz || 'Lee con calma. Después juegas con esto.');
      const conDib = ts.find(t => t.dibujo);
      if (conDib) dibujar(conDib.dibujo, conDib.pieza); else { fig.innerHTML = ''; $('#te-alt').textContent = ''; }
      zona.innerHTML = `<h3 class="lector" tabindex="-1">Lee</h3>
        <div class="te-lee" role="group" aria-roledescription="carrusel" aria-label="Para leer">${ts.map((t, k) => `<article class="te-lee-t" aria-label="Tarjeta ${k + 1} de ${ts.length}">
            <span class="te-lee-n">${k + 1} / ${ts.length}</span>${t.titulo ? `<h4>${esc(t.titulo)}</h4>` : ''}<p>${E.html(t.texto)}</p>
            ${t.ecuacion ? `<p class="te-ec">${E.html(t.ecuacion)}</p>` : ''}</article>`).join('')}</div>
        <div class="te-lee-puntos" aria-hidden="true">${ts.map((_, k) => `<span${k ? '' : ' class="on"'}></span>`).join('')}</div>`;
      const fila = zona.querySelector('.te-lee'), puntos = [...zona.querySelectorAll('.te-lee-puntos span')];
      let vista = 0, maxVista = 0;
      fila.addEventListener('scroll', () => {
        const w = fila.firstElementChild.getBoundingClientRect().width || 1;
        const k = Math.min(ts.length - 1, Math.round(fila.scrollLeft / (w + 12)));
        if (k === vista) return;
        vista = k; maxVista = Math.max(maxVista, k);
        puntos.forEach((p, i) => p.classList.toggle('on', i === k));
        const t = ts[k]; if (t.dibujo) dibujar(t.dibujo, t.pieza);
      }, { passive: true });
      const pasar = () => {
        if (vista < ts.length - 1) {
          const sigT = fila.children[vista + 1];
          fila.scrollTo({ left: sigT.offsetLeft - fila.offsetLeft, behavior: reducido() ? 'auto' : 'smooth' });
          return;
        }
        evento('lee', { tarjetas: ts.length, vistas: maxVista + 1 });
        ir('juega');
      };
      // El botón grande pasa de tarjeta en tarjeta; el de abajo salta directo al juego (no se obliga a leer).
      sig.textContent = 'Siguiente tarjeta ›';
      sig.onclick = pasar;
      fila.addEventListener('scroll', () => { if (vista < ts.length - 1) sig.textContent = 'Siguiente tarjeta ›'; else rotuloSig('Juega'); }, { passive: true });
      zona.insertAdjacentHTML('beforeend', '<button type="button" class="te-lee-saltar">Ir directo a jugar</button>');
      zona.querySelector('.te-lee-saltar').onclick = () => { evento('lee', { tarjetas: ts.length, vistas: maxVista + 1, salto: true }); ir('juega'); };
    }

    // 4b. Así se resuelve: un ejercicio resuelto por el motor, revelado paso a paso (qué me piden, qué tengo, qué regla
    // uso, las cuentas, ¿tiene sentido?). Enseña por dónde empieza el análisis (Sweller: ejemplo resuelto). «Otro ejemplo».
    function resuelve() {
      const R = idea.resuelve, PASOS = T.PASOS_RESUELTO;
      let sem = si.resuelve || 0, c = null, n = 1;
      const dibujoActual = () => { for (let k = n - 1; k >= 0; k--) if (c.pasos[k].dibujo) return c.pasos[k].dibujo; return c.dibujo; };
      const pintarR = () => {
        const d = dibujoActual();
        if (d) dibujar(d, R.pieza); else { fig.innerHTML = ''; $('#te-alt').textContent = ''; }
        const fin = n >= c.pasos.length;
        zona.innerHTML = `<div class="te-res-enun" tabindex="-1" data-foco><span class="te-res-et">Así se resuelve</span><p>${E.html(c.enunciado)}</p>${datosHTML(E, c.datos)}</div>
          <ol class="te-res-pasos">${c.pasos.slice(0, n).map((x, i) => `<li class="te-res-paso" data-tipo="${esc(x.tipo)}"${i === n - 1 ? ' data-nuevo' : ''}>
              <span class="te-res-tipo"><b>${i + 1}</b> ${esc(PASOS[x.tipo])}</span><p>${E.html(x.texto)}</p>${x.ecuacion ? `<p class="te-ec">${E.html(x.ecuacion)}</p>` : ''}</li>`).join('')}</ol>
          ${fin ? `<p class="te-res-resp"><b>Respuesta:</b> ${E.html(c.respuesta)}</p>` : ''}
          <div class="te-res-acc">${fin ? '<button type="button" class="btn borde te-res-otro">Otro ejemplo</button>' : '<button type="button" class="btn borde te-res-todo">Ver todos los pasos</button>'}</div>`;
        const b = zona.querySelector('.te-res-otro, .te-res-todo');
        b.onclick = fin ? () => { sem++; si.resuelve = sem; ctx.guardar(); nuevo(); } : () => { n = c.pasos.length; pintarR(); };
        if (fin) { rotuloSig('Ahora tú'); sig.onclick = () => { evento('resuelve', { semilla: sem, pasos: c.pasos.length }); ir('ahora-tu'); }; }
        else {
          const prox = c.pasos[n];
          sig.textContent = `Paso ${n + 1}: ${PASOS[prox.tipo]} ›`;
          // Al revelar el último paso, también la respuesta queda a la vista sobre el botón (lector en frío, 16 nov).
          sig.onclick = () => { n++; pintarR(); const li = zona.querySelector(n >= c.pasos.length ? '.te-res-resp' : '[data-nuevo]') || zona.querySelector('[data-nuevo]'); if (li) mostrar(li); };
        }
      };
      const nuevo = () => {
        c = R.generar(sem); n = 1;
        actuar('resuelve', R.voz || 'Mira cómo se ataca, paso a paso. Primero: ¿qué me piden?');
        pintarR();
      };
      nuevo();
    }

    // 1. Juega: arrastrar sobre la figura o usar − y +; lectura en vivo y conteo de casos distintos.
    function juega() {
      const j = idea.juega;
      actuar('consigna', j.voz || T.plano(j.consigna));
      juego = montarJuego(j, { fig, zona, lectura, alt: $('#te-alt'), piezaPorDefecto: idea.pieza, sitio: sitio(), alTocar: () => actuar('juego'), minimo: j.minimo, laboratorio: true,
        alMision: () => evento('mision', {}) });
      rotuloSig('Predice');
      sig.onclick = () => {
        const p = juego.probados(), a = juego.aviso();
        if (a.faltan) { decir(a.alSeguir); (zona.querySelector('input,button') || sig).focus(); return; }
        evento('juego', { casos: p });
        ir('predice');
      };
    }

    // Opciones como botones .alt (los mismos de la práctica): elegir y después «Comprobar».
    function opcionesHTML(ops, nose) { return opcionesDe(E, esc, ops, nose); }
    function elegir(onElegir) {
      let elegida = null;
      zona.querySelector('.alts').addEventListener('click', e => {
        const b = e.target.closest('.alt'); if (!b || b.disabled) return;
        elegida = b.dataset.op;
        zona.querySelectorAll('.alt').forEach(x => { const on = x === b; x.classList.toggle('on', on); if (x.getAttribute('role') === 'radio') x.setAttribute('aria-checked', String(on)); });
        decir('');
        if (onElegir) onElegir(elegida);
      });
      return () => elegida;
    }
    function marcar(ops, elegida) {
      zona.querySelectorAll('.alt').forEach(x => {
        x.disabled = true; x.classList.remove('on');
        const o = ops.find(y => y.id === x.dataset.op);
        if (o && o.correcta) x.classList.add('ok');
        else if (x.dataset.op === elegida) x.classList.add('mal');
      });
    }

    // 2. Predice: una pregunta neutra; al comprobar, la figura muestra lo que pasa de verdad.
    function predice() {
      const p = idea.predice;
      actuar('prediccion', p.voz || voz('prediccion'));
      dibujar(p.dibujo, p.pieza);
      // Una predicción guardada vale solo para la pregunta que el alumno leyó (auditoría de MRU, 18 nov): si la opción ya
      // no existe, o la pregunta cambió desde que respondió (huella guardada con la respuesta), se pregunta de nuevo.
      const huellaP = [...E.texto(p.pregunta)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);
      const vale = si.prediccion && p.opciones.some(x => x.id === si.prediccion) && (!si.prediccionDe || si.prediccionDe === huellaP);
      if (si.prediccion && !vale) { delete si.prediccion; delete si.prediccionDe; ctx.guardar(); }
      const ya = vale ? si.prediccion : null;
      // Las opciones van barajadas (auditoría, 17 nov: la correcta iba siempre primera en 633 de 689 predicciones y el
      // único bloqueo de la regla 3 se resolvía marcando la A). Orden fijo por alumno e idea: al volver, no cambia.
      // orden: 'fijo' cuando las letras tienen que coincidir con las de la figura (las alternativas de una hoja de
      // simulacro en verbal: si se barajan, la «B» de la pregunta no es la «B» de la hoja que se ve en Mira).
      const opsP = p.orden === 'fijo' ? p.opciones : T.barajar(p.opciones, [...`${idea.id}|${ctx.est.alumno || ''}`].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7));
      zona.innerHTML = `<h3 class="te-preg" tabindex="-1">${E.html(p.pregunta)}</h3>${datosHTML(E, p.datos)}${opcionesHTML(opsP)}<p class="te-fb" aria-live="polite"></p>`;
      // La apuesta: con escena propia, la opción elegida se dibuja tal como quedaría, sin decir si acierta. Al comprobar, lo
      // que pasa de verdad ocurre encima de ella y la diferencia queda a la vista (docs/holograma.md, «El molde»).
      const cual = elegir(id => { if (fig._propia) dibujar(p.dibujo, p.pieza, { apuesta: id }); });
      const resolver = elegida => {
        const o = p.opciones.find(x => x.id === elegida);
        marcar(p.opciones, elegida);
        dibujar(p.revelar, p.pieza, { apuesta: elegida, real: true });
        if (!ya) { fig.classList.remove('te-revela'); void fig.offsetWidth; fig.classList.add('te-revela'); }
        const fb = zona.querySelector('.te-fb');
        if (o.correcta) { fb.innerHTML = E.html(p.coincide || 'Coincide con lo que pasa.'); actuar('coincide', voz('coincide')); }
        else { fb.innerHTML = `${E.html(o.siFuera)}`; actuar('no-coincide', p.noCoincide || voz('noCoincide')); }
        mostrar(fb);
        rotuloSig('Mira por qué');
        sig.onclick = () => ir('mira');
      };
      if (ya) { const b = zona.querySelector(`[data-op="${CSS.escape(ya)}"]`); if (b) b.classList.add('on'); resolver(ya); return; }
      sig.textContent = 'Comprobar';
      sig.onclick = () => {
        const e = cual();
        if (!e) { decir('Elige una opción para comprobar.'); zona.querySelector('.alt').focus(); return; }
        const o = p.opciones.find(x => x.id === e);
        si.prediccion = e; si.prediccionDe = huellaP; ctx.guardar();
        evento('prediccion', { opcion: e, correcta: !!o.correcta, error: o.error || null });
        resolver(e);
      };
    }

    // 3. Mira: la explicación es una línea de tiempo de la figura (la del kit, la misma de la práctica).
    // El alumno la hace avanzar (docs/holograma.md, «El molde»): `haz` dice en el botón lo que va a pasar («Quita la franja
    // del costado ›») y `busca` le pide elegir antes de verlo. Nunca bloquea: el botón grande siempre lo muestra (regla 3).
    function mira() {
      const m = idea.mira;
      actuar('mira', m.voz || voz('mira'));
      zona.innerHTML = `<h3 class="lector" tabindex="-1">Mira</h3><div class="te-tiempo"></div><div class="te-paso" aria-live="polite"></div><div class="te-busca"></div>`;
      const P = pieza(m.pieza);
      $('#te-alt').textContent = P.alt(m.datos);
      let tocadoMira = false;
      const n = m.pasos.length, buscaEl = zona.querySelector('.te-busca');
      lt = Kit.lineaTiempo.montar(zona.querySelector('.te-tiempo'), {
        pieza: P, datos: m.datos, pasos: m.pasos, base: m.base, figura: fig, pie: zona.querySelector('.te-paso'), inicio: 1,
        textoPaso: paso => `<p>${E.html(paso.texto)}</p>${paso.ecuacion ? `<p class="te-ec">${E.html(paso.ecuacion)}</p>` : ''}`,
        alCambiar: i => { pintarSigMira(i); enSala(i); pintarBusca(i); const pie = zona.querySelector('.te-paso'); if (pie && i > 1) mostrar(pie); },
      });
      // El botón grande avanza paso por paso (lector en frío, 16 nov: con «Siguiente: La regla» desde el paso 1, el alumno
      // se saltaba la explicación). En el último paso, recién lleva a la regla.
      function pintarSigMira(i) { if (i >= n) return rotuloSig('La regla'); const h = m.haz && m.haz[i - 1]; sig.innerHTML = h ? `<span class="lector">Paso ${i + 1} de ${n}: </span>${esc(h)}&nbsp;›` : `Paso ${i + 1} de ${n} ›`; }
      function enSala(i) { if (window.Holo && Holo.enMira) Holo.enMira(fig, zona, P, m, i, x => E.html(x), sitio()); }
      function avanzar() { tocadoMira = true; lt.pausar(); lt.ir(lt.actual() + 1, true); }
      // Lo que se busca para el paso que viene: se responde tocando la figura (si su escena lo permite) o una opción.
      function pintarBusca(i) {
        const q = (i < n && m.busca && m.busca[i]) || null; if (!q) { buscaEl.innerHTML = ''; return; }
        buscaEl.innerHTML = `<p class="te-busca-p">${E.html(q.pregunta)}</p><div class="te-busca-o" role="group" aria-label="Elige una">${q.opciones.map(o => `<button type="button" class="te-busca-b" data-busca="${esc(o.id)}">${E.html(o.texto)}</button>`).join('')}</div><p class="te-busca-fb" role="status"></p>`;
      }
      function responder(id) {
        const i = lt ? lt.actual() : n, q = i < n && m.busca && m.busca[i], o = q && q.opciones.find(x => x.id === id); if (!o) return false;
        evento('mira', { busca: i + 1, opcion: id, correcta: !!o.si });
        if (o.si) { avanzar(); return true; }
        buscaEl.querySelectorAll('[data-busca]').forEach(b => { if (b.dataset.busca === id) b.disabled = true; }); buscaEl.querySelector('.te-busca-fb').innerHTML = E.html(o.no); mostrar(buscaEl); return true;
      }
      buscaEl.addEventListener('click', e => { const b = e.target.closest('[data-busca]'); if (b && !b.disabled) responder(b.dataset.busca); });
      const alTocarFig = e => { if (si.momento !== 'mira' || !lt || !zona.contains(buscaEl)) return; if (!responder(e.detail.id) && e.detail.id === 'sigue' && lt.actual() < n) avanzar(); };
      fig.addEventListener('holo:toca', alTocarFig);
      pintarSigMira(lt.actual()); enSala(lt.actual()); pintarBusca(lt.actual());
      // El texto del paso (y el rótulo del botón, que en el último paso ocupa dos renglones) cambian de alto después de
      // avisar: cuando crecen, el dibujo cede si hace falta y el paso vuelve a quedar a la vista sobre la barra de acción.
      if (typeof ResizeObserver === 'function') {
        const pie = zona.querySelector('.te-paso');
        roMira = new ResizeObserver(() => { if (!lt) return; if (bancoI) bancoI.caber(pie); if (lt.actual() > 1) mostrar(pie); else if (!tocadoMira) subirTarjeta(); });
        roMira.observe(pie); roMira.observe($('.te-accion'));
      }
      sig.onclick = () => { if (lt.actual() < n) avanzar(); else { fig.removeEventListener('holo:toca', alTocarFig); ir('regla'); } };
    }

    // 4. La regla: texto corto, ecuación con el hilo de color y la condición que la hace verdadera.
    function regla() {
      const r = idea.regla;
      actuar('regla', r.voz || voz('regla'));
      // La regla puede traer su propio dibujo (regla.dibujo, 18 nov); si no, la figura del último paso de «Mira».
      const fr = T.figuraRegla(idea);
      dibujar(fr, fr.pieza);
      zona.innerHTML = reglaHTML(r, true);
      // Después de la regla: «En el mundo», «Así se resuelve» o «Ahora tú», el primero que la idea traiga.
      const prox = MOM[MOM.indexOf('regla') + 1] || 'ahora-tu';
      rotuloSig(NOMBRE_MOMENTO[prox]);
      sig.onclick = () => ir(prox);
    }

    // 4d. En el mundo (Gerson, 28 nov; docs/teoria.md, 4k): un hecho real que la regla recién vista explica («cómo influye
    // en…»), con su figura si la trae y una pregunta breve que se responde con la regla. La pregunta da retroalimentación
    // (siFuera y el porqué) pero no bloquea: el alumno ya jugó y predijo (regla 3). La respuesta queda en si.mundo.
    function mundo() {
      const M = idea.mundo, Q = M.pregunta, F = M.figura;
      actuar('mundo', M.voz || 'Esto pasa de verdad. La regla que viste lo explica.');
      if (F && F.svg) { fig.innerHTML = F.svg; $('#te-alt').textContent = F.alt || ''; }
      else if (F) dibujar(F, F.pieza);
      else { fig.innerHTML = ''; $('#te-alt').textContent = ''; }
      // Barajadas como las de Predice (orden fijo por alumno e idea), salvo orden: 'fijo'.
      const ops = Q.orden === 'fijo' ? Q.opciones : T.barajar(Q.opciones, [...`${idea.id}|mundo|${ctx.est.alumno || ''}`].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7));
      zona.innerHTML = mundoHTML(E, esc, M, ops);
      const cual = elegir(), fb = zona.querySelector('.te-fb'), comprobar = zona.querySelector('.te-mundo-comprobar');
      const resolver = e => {
        const o = Q.opciones.find(x => x.id === e);
        marcar(Q.opciones, e);
        fb.innerHTML = mundoFbHTML(E, Q, o);
        comprobar.hidden = true;
        actuar(o && o.correcta ? 'coincide' : 'no-coincide');
      };
      comprobar.onclick = () => {
        const e = cual();
        if (!e) { decir('Elige una opción para comprobar.'); zona.querySelector('.alt').focus(); return; }
        const o = Q.opciones.find(x => x.id === e);
        si.mundo = e; ctx.guardar();
        evento('mundo', { opcion: e, correcta: !!o.correcta, error: o.error || null });
        resolver(e); mostrar(fb);
      };
      const ya = si.mundo && Q.opciones.some(x => x.id === si.mundo) ? si.mundo : null;
      if (ya) resolver(ya);
      const prox = MOM[MOM.indexOf('mundo') + 1] || 'ahora-tu';
      rotuloSig(NOMBRE_MOMENTO[prox]);
      sig.onclick = () => { if (!si.mundo) evento('mundo', { salto: true }); ir(prox); };
    }

    // 5. Ahora tú: un caso nuevo (semilla), sin la ayuda del juego. «Otro caso» da otro; se puede pedir ayuda con «No sé».
    function ahoraTu() {
      const a = idea.ahoraTu;
      semilla = (si.semilla || 0);
      const nuevo = () => {
        caso = a.generar(semilla);
        const ops = T.ordenAhoraTu(caso.opciones, idea.id, semilla);
        actuar('ahora-tu', a.voz || voz('ahora'));
        if (caso.dibujo) dibujar(caso.dibujo, a.pieza); else { fig.innerHTML = ''; $('#te-alt').textContent = ''; }
        zona.innerHTML = `<h3 class="te-preg" tabindex="-1">${E.html(caso.pregunta)}</h3>${datosHTML(E, caso.datos)}${opcionesHTML(ops, true)}<div class="te-fb" aria-live="polite"></div>`;
        const cual = elegir();
        sig.textContent = 'Comprobar';
        sig.onclick = () => {
          const e = cual();
          if (!e) { decir('Elige una opción, o «No sé» para ver cómo se resuelve.'); zona.querySelector('.alt').focus(); return; }
          const o = ops.find(x => x.id === e), bien = !!(o && o.correcta);
          marcar(ops, e);
          if (caso.solucion.dibujo) dibujar(caso.solucion.dibujo, a.pieza);
          const fb = zona.querySelector('.te-fb');
          fb.innerHTML = `${o && !bien ? `<p>${E.html(o.siFuera)}</p>` : ''}<p class="te-sol">${E.html(caso.solucion.texto)}</p>${caso.solucion.ecuacion ? `<p class="te-ec">${E.html(caso.solucion.ecuacion)}</p>` : ''}
            ${si.hecha || bien ? '<button type="button" class="btn borde te-otro">Otro caso</button>' : ''}`;
          // Ayuda graduada: el primer error trae su explicación y la solución; dos seguidos (o «No sé» dos veces)
          // cambian la ayuda: volver a la explicación paso a paso o jugar libre en el laboratorio, sin castigo.
          si.seguidos = bien ? 0 : (si.seguidos || 0) + 1;
          if (si.seguidos >= 2) {
            actuar('ayuda', voz('ayuda2'));
            fb.insertAdjacentHTML('beforeend', `<div class="te-ayuda2"><button type="button" class="btn borde" data-ir="mira">Volver a la explicación</button>
              <a class="btn borde" href="#/unidad/${esc(u.id)}/teoria/laboratorio">Jugar en el laboratorio</a></div>`);
            fb.querySelector('[data-ir="mira"]').onclick = () => ir('mira');
          } else actuar(e === 'nose' ? 'ayuda' : bien ? 'acierto' : 'error', voz(e === 'nose' ? 'nose' : bien ? 'acierto' : 'error'));
          mostrar(fb);
          evento('ahora-tu', { opcion: e, correcta: bien, error: (o && o.error) || null, nose: e === 'nose', semilla });
          si.semilla = ++semilla;
          if (bien) si.aciertos = (si.aciertos || 0) + 1;
          if (bien && !si.hecha) { si.hecha = true; ctx.marcarDia(); }
          ctx.guardar();
          if (fb.querySelector('.te-otro')) fb.querySelector('.te-otro').onclick = nuevo;
          const k = ideas.indexOf(idea), siguiente = ideas[k + 1];
          if (si.hecha) {
            sig.textContent = siguiente ? `Siguiente idea: ${siguiente.titulo} ›` : 'Ver todas las reglas ›';
            sig.onclick = () => { location.hash = `#/unidad/${u.id}/teoria/${siguiente ? siguiente.id : 'ficha'}`; };
            if (!siguiente && ideas.every(i => hecha(st, i.id))) {
              actuar('fin', voz('fin')); evento('fin', {});
              // Al terminar la teoría se ofrece la prueba del tema (opcional; decisión de Gerson, 15 nov).
              if (!fb.querySelector('.te-oferta')) fb.insertAdjacentHTML('beforeend', `<div class="te-oferta"><p><b>Terminaste la teoría.</b> ¿Quieres comprobar lo que aprendiste?</p>
                <a class="btn borde" href="#/unidad/${esc(u.id)}/entrada">Hacer la prueba del tema</a></div>`);
            }
          } else { sig.textContent = 'Otro caso'; sig.onclick = nuevo; }
        };
      };
      nuevo();
    }

    // Arranque: el momento guardado (si ya predijo, no vuelve a predecir desde cero).
    actuar('llegada', idea.juega.voz || T.plano(idea.juega.consigna));
    // Idea acertada en la prueba de entrada y sin empezar: va directo a la regla, con la opción de jugar igual.
    const yaSabia = sabidas.has(idea.id) && !si.hecha && !si.prediccion && ['lee', 'juega'].includes(si.momento || MOM[0]);
    if (yaSabia) {
      const aviso = document.createElement('p');
      aviso.className = 'te-calibra';
      aviso.innerHTML = 'En la prueba de entrada acertaste esta idea: ve a la regla y a «Ahora tú». <button type="button" class="btn borde">Jugar desde el inicio</button>';
      raiz.insertBefore(aviso, raiz.querySelector('.te-momentos').nextSibling);
      aviso.querySelector('button').onclick = () => { aviso.remove(); ir('juega'); };
    }
    ir(si.hecha || yaSabia ? 'regla' : si.momento || MOM[0]);

    // ---------- Piezas compartidas por las ideas y el laboratorio ----------
    function reglaHTML(r, foco) {
      return `<div class="te-regla"${foco ? ' data-foco tabindex="-1"' : ''}><p class="te-rtx">${esc(r.texto)}</p>
        ${r.ecuacion ? `<p class="te-ec te-ec-grande">${E.html(r.ecuacion)}</p>` : ''}
        <p class="te-cond"><b>Vale si</b> ${esc(String(r.condicion).replace(/^si\s+/i, ''))}</p></div>`;
    }

    // ---------- Glosario en tarjetas (decisión de Gerson, 15 nov: «el otro 50 % de la teoría», con color y botones) ----------
    // Buscador arriba; un mazo deslizable por idea (cada término va en la primera idea donde aparece), con el color de la
    // idea; «Ya me la sé» se guarda en est.glosario[unidad][término]; «Repasar con tarjetas» las muestra una a una y se
    // voltean. Las que vienen de otros temas, en su propio mazo.
    // (Funciones y no constantes: el lector las llama antes de llegar a esta línea.)
    function marcasGlo() { ctx.est.glosario = ctx.est.glosario || {}; return ctx.est.glosario[u.id] || (ctx.est.glosario[u.id] = {}); }
    function mazosGlosario() {
      const COLOR_IDEA = ['c-i', 'c-o', 'c-d', 'c-f', 'c-h'];
      const libres = new Set(aqui.map(e => G.clave(e.termino))), mazos = [];
      ideas.forEach((idea, k) => {
        const txt = G.texto({ ideas: [idea] });
        const es = aqui.filter(e => libres.has(G.clave(e.termino)) && e.en === u.id && G.aparece(txt, e));
        es.forEach(e => libres.delete(G.clave(e.termino)));
        if (es.length) mazos.push({ titulo: idea.titulo, n: k + 1, color: COLOR_IDEA[k % COLOR_IDEA.length], idea: idea.id, es });
      });
      const resto = aqui.filter(e => libres.has(G.clave(e.termino)) && e.en === u.id);
      if (resto.length) mazos.push({ titulo: 'Más palabras del tema', n: '+', color: 'c-f', es: resto });
      const otras = aqui.filter(e => e.en !== u.id);
      if (otras.length) mazos.push({ titulo: 'Vienen de otros temas', n: '↩', color: 'c-h', es: otras, ajenas: true });
      return mazos;
    }
    function cartaGlo(e, color, idea) {
      const k = G.clave(e.termino), m = marcasGlo()[k];
      return `<article class="glo-carta${m === 'sabe' ? ' sabe' : ''}" style="--gc:var(--${color})" data-term="${esc(k)}" data-color="${color}"${idea ? ` data-idea="${esc(idea)}"` : ''}>
          <div class="glo-carta-cab"><span class="glo-tipo">${e.en === u.id ? 'Palabra nueva' : esc(origen(e))}</span>${m === 'sabe' ? '<span class="glo-ok">✓ Me la sé</span>' : m === 'repasa' ? '<span class="glo-rep">Repasar</span>' : ''}</div>
          <h3>${esc(e.termino)}</h3>
          ${e.simbolo || e.medida ? `<p class="glo-sm">${e.simbolo ? `<b class="ec-letra">${esc(e.simbolo)}</b>` : ''}${e.simbolo && e.medida ? ' · ' : ''}${e.medida ? `en ${esc(e.medida)}` : ''}</p>` : ''}
          ${e.simple ? `<p class="glo-simple"><b>En simple:</b> ${esc(e.simple)}</p>` : ''}
          <p class="glo-def">${esc(e.def)}</p>
          ${(() => { const xs = G.ejemplosDe(e); return xs.length ? `<details class="glo-ej"><summary>${xs.length > 1 ? `Ver ${xs.length} ejemplos` : 'Ver ejemplo'}</summary><ul class="glo-ejs">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''; })()}
          <div class="glo-acc"><button type="button" class="glo-b glo-sabe" data-sabe="${esc(k)}" aria-pressed="${m === 'sabe'}">${m === 'sabe' ? 'La repaso otra vez' : 'Ya me la sé'}</button>
            ${idea ? `<a class="glo-b glo-ver" href="#/unidad/${esc(u.id)}/teoria/${esc(idea)}">Verla en la teoría</a>` : e.en !== u.id ? `<a class="glo-b glo-ver" href="#/unidad/${esc(e.en)}/teoria/glosario">Ir a su tema</a>` : ''}</div>
        </article>`;
    }
    function resumenGlo(sabe, total) { return `<b>${sabe}</b> de ${total} ya te las sabes`; }
    function vistaGlosario() {
      const mazos = mazosGlosario(), total = aqui.length, sabe = aqui.filter(e => marcasGlo()[G.clave(e.termino)] === 'sabe').length;
      return `<div class="glo-vista"><section class="card glo-top" aria-labelledby="te-glo-t">
          <h2 id="te-glo-t">Glosario del tema</h2>
          <p class="sub">Las palabras de este tema, dichas en simple. Desliza cada mazo y toca una tarjeta para ver su ejemplo.</p>
          <label class="lector" for="te-glo-q">Buscar una palabra</label>
          <input id="te-glo-q" type="search" class="te-glo-q" placeholder="Busca una palabra" autocomplete="off" spellcheck="false">
          <div class="te-glo-res" role="status"></div>
          ${total ? `<div class="glo-resumen"><span>${resumenGlo(sabe, total)}</span>
            <button type="button" class="btn glo-repasar">Repasar con tarjetas</button></div>` : '<p>Este tema todavía no tiene glosario.</p>'}
        </section>
        ${mazos.map(m => `<section class="glo-mazo" style="--gc:var(--${m.color})" aria-label="${esc(m.titulo)}">
            <h3 class="glo-mazo-t"><span class="glo-n" aria-hidden="true">${m.n}</span>${esc(m.titulo)}<span class="glo-cuenta">${m.es.length}</span></h3>
            <div class="glo-fila">${m.es.map(e => cartaGlo(e, m.color, m.idea)).join('')}</div></section>`).join('')}</div>`;
    }
    function conectarGlosario() {
      const q = $app.querySelector('.te-glo-q'), res = $app.querySelector('.te-glo-res');
      const pintarRes = () => {
        const k = G ? G.clave(q.value) : '';
        if (!k) { res.innerHTML = ''; return; }
        const hall = entradas.filter(e => G.clave(e.termino).includes(k) || e.formas.some(f => G.clave(f).includes(k)))
          .concat(entradas.filter(e => !G.clave(e.termino).includes(k) && G.clave(e.def).includes(k))).slice(0, 20);
        res.innerHTML = hall.length ? `<div class="glo-fila glo-hall">${hall.map(e => cartaGlo(e, 'brand', null)).join('')}</div>`
          : '<p class="sub">Esa palabra no está en el glosario de este curso todavía. Pregúntale a tu profesor y anótala.</p>';
      };
      q.addEventListener('input', pintarRes);
      // El escucha va en la vista (que se rehace al volver), no en #app, para no sumar uno por cada visita.
      $app.querySelector('.glo-vista').addEventListener('click', e => {
        const b = e.target.closest('[data-sabe]');
        if (b) {
          const k = b.dataset.sabe, m = marcasGlo();
          m[k] = m[k] === 'sabe' ? 'repasa' : 'sabe'; ctx.guardar();
          ctx.registrar({ tipo: 'teoria', unidad: u.id, momento: 'glosario-marca', termino: k, sabe: m[k] === 'sabe' });
          // Se rehace solo esa tarjeta (y su copia en la búsqueda), sin mover la pantalla ni perder el foco.
          const e0 = entradas.find(x => G.clave(x.termino) === k);
          $app.querySelectorAll('.glo-carta').forEach(t => {
            if (t.dataset.term !== k) return;
            const tmp = document.createElement('div'); tmp.innerHTML = cartaGlo(e0, t.dataset.color, t.dataset.idea || null);
            t.replaceWith(tmp.firstElementChild);
          });
          const r = $app.querySelector('.glo-resumen span');
          if (r) r.innerHTML = resumenGlo(aqui.filter(x => marcasGlo()[G.clave(x.termino)] === 'sabe').length, aqui.length);
          const otra = [...$app.querySelectorAll(`[data-sabe]`)].find(x => x.dataset.sabe === k); if (otra) otra.focus();
          return;
        }
        if (e.target.closest('.glo-repasar')) repasoGlosario();
      });
    }
    // Repaso con tarjetas: primero las marcadas para repasar, después las que aún no se marcaron (no las que ya sabe).
    function repasoGlosario() {
      const m = marcasGlo(), orden = mazosGlosario().flatMap(z => z.es);   // en el orden de las ideas
      const cola = orden.filter(e => m[G.clave(e.termino)] === 'repasa').concat(orden.filter(e => !m[G.clave(e.termino)]));
      const lista = cola.length ? cola : orden;
      let i = 0, volteada = false, sabidas = 0;
      const capa = document.createElement('div');
      capa.className = 'glo-repaso'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Repaso del glosario');
      document.body.appendChild(capa); document.body.classList.add('con-lupa');
      const cerrar = () => { capa.remove(); document.body.classList.remove('con-lupa'); document.removeEventListener('keydown', tecla); pintar(ctx, c, u, def, 'glosario', glos); };
      const tecla = ev => { if (ev.key === 'Escape') cerrar(); };
      document.addEventListener('keydown', tecla);
      const pintarR = () => {
        if (i >= lista.length) {
          capa.innerHTML = `<div class="glo-rep-carta fin"><h2>¡Listo!</h2><p>${sabidas} de ${lista.length} te las sabías.</p>
            <button type="button" class="btn morado glo-rep-cerrar">Volver al glosario</button></div>`;
          capa.querySelector('.glo-rep-cerrar').onclick = cerrar; return;
        }
        const e = lista[i];
        capa.innerHTML = `<div class="glo-rep-barra"><span>${i + 1} de ${lista.length}</span><button type="button" class="btn borde glo-rep-cerrar">Cerrar</button></div>
          <div class="glo-rep-carta${volteada ? ' volteada' : ''}">
            ${volteada ? `<p class="glo-tipo">${esc(e.termino)}</p><p class="glo-def">${esc(e.def)}</p>${listaEjemplos(e, 'glo-rep-ej')}`
              : `<p class="glo-tipo">¿Qué significa?</p><h2>${esc(e.termino)}</h2>${e.simbolo ? `<p class="glo-sm"><b class="ec-letra">${esc(e.simbolo)}</b></p>` : ''}<p class="sub">Dilo en voz alta o piénsalo, y voltea la tarjeta.</p>`}
          </div>
          <div class="glo-rep-acc">${volteada ? `<button type="button" class="btn glo-b glo-rep-no">Repasar otra vez</button><button type="button" class="btn morado glo-rep-si">La sabía</button>`
            : '<button type="button" class="btn morado ancho glo-rep-voltear">Voltear</button>'}</div>`;
        capa.querySelector('.glo-rep-cerrar').onclick = cerrar;
        const v = capa.querySelector('.glo-rep-voltear'); if (v) { v.onclick = () => { volteada = true; pintarR(); }; v.focus(); }
        const marcar = sabe => { const k = G.clave(e.termino); m[k] = sabe ? 'sabe' : 'repasa'; if (sabe) sabidas++; ctx.guardar();
          ctx.registrar({ tipo: 'teoria', unidad: u.id, momento: 'glosario-repaso', termino: k, sabe }); i++; volteada = false; pintarR(); };
        const si = capa.querySelector('.glo-rep-si'), no = capa.querySelector('.glo-rep-no');
        if (si) { si.onclick = () => marcar(true); si.focus(); }
        if (no) no.onclick = () => marcar(false);
      };
      pintarR();
    }

    // Resumen de la unidad (antes «Reglas»; Gerson, 16 nov: parecía otra sección de teoría): todas las reglas a la vista,
    // para repasar cuando se quiera (decisión del 15 nov: leer no depende de jugar). Cada regla va con la figura del juego
    // de su idea, la que el alumno ya conoce (antes era la de «Mira», que sola no se entendía). Las ideas que aún no se
    // jugaron lo dicen y llevan a la idea.
    function figuraResumen(i) {
      try {
        const j = i.juega, d = j && typeof j.dibujo === 'function' ? j.dibujo(Object.assign(T.inicio(j), j.resumen || {})) : null, P = d && Kit.piezas[j.pieza || i.pieza];
        if (P && !P.montar) return P.dibujar(d.datos, d.estado || {});
      } catch { /* si el juego no se puede dibujar quieto, va la figura de «Mira» */ }
      return Kit.piezas[i.mira.pieza || i.pieza].dibujar(i.mira.datos, Object.assign({}, i.mira.base || {}, i.mira.pasos[i.mira.pasos.length - 1].estado || {}));
    }
    // Es un mapa, no una hoja de respuestas (Gerson, 16 nov): cada idea con su figura y la pregunta que responde. La regla
    // se ve al terminar la idea; antes, solo si el alumno la abre («Ver la regla», con su evento), porque leerla antes de
    // jugar le quita sentido a la predicción (regla 3).
    // «Palabras de esta idea» (Gerson, 16 nov: sin definiciones, el Resumen «se siente que cae en nada»): los términos que
    // estrena cada idea y traen su aproximación de todos los días (`simple`); tocarlos abre la hoja con la definición y
    // los ejemplos.
    function palabrasDe() { return G.porIdea ? G.porIdea(def) : []; }
    // La leyenda del juego, solo con los símbolos que se ven en la figura del Resumen (lector en frío, 16 nov: «A, el área
    // del piso», sin ninguna A en el dibujo, «cae en nada»). Un símbolo cuenta si es una palabra de algún rótulo, o su
    // comienzo seguido de un exponente («T» en «T⁻²»).
    function leyendaFigura(ley, svg) {
      if (!ley) return [];
      const toks = new Set();
      for (const m of String(svg).match(/<text[\s\S]*?<\/text>/g) || []) m.replace(/<[^>]+>/g, ' ').split(/[\s/=·×:,()]+/).forEach(x => x && toks.add(x));
      const esta = s => [...toks].some(x => x === s || (x.startsWith(s) && /^[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(x.slice(s.length))));
      return ley.filter(x => esta(E.texto([x.s]).trim()));
    }
    function preguntaDe(i) { return i.pregunta || (i.juega && /\?/.test(i.juega.voz || '') ? i.juega.voz : ''); }
    // El mapa de ideas (auditoría con Norman, 16 nov): la estructura primero y el detalle cuando se pide. Cada idea dice
    // su estado, su nombre, la pregunta que responde, qué vas a hacer y sus palabras; la figura se ve a la derecha en
    // pantalla grande y se abre con «Ver la figura» en el celular. Un solo botón principal, en la idea que sigue.
    function vistaFicha() {
      const sig = ideas.find(i => !hecha(st, i.id)), palabrasIdea = palabrasDe();
      const listo = sig ? '' : `<p class="card te-fic-listo">Terminaste las ${ideas.length} ideas. Repasa las reglas o da la <a href="#/unidad/${esc(u.id)}/entrada">prueba del tema</a>.</p>`;
      return `<h2 class="lector">Las ideas de este tema</h2>${listo}${window.Holo && Holo.cuento ? Holo.cuento.puerta(u, per.nombre, st.cuento) : ''}
        <ol class="te-fichas">${ideas.map((i, k) => { const h = hecha(st, i.id), q = preguntaDe(i), pal = (palabrasIdea[k] || []).filter(e => e.simple);
          const esSig = i === sig, fig = figuraResumen(i), ley = leyendaFigura(i.juega && i.juega.leyenda, fig);
          const ir = `#/unidad/${esc(u.id)}/teoria/${esc(i.id)}`;
          return `<li class="card te-fic${h ? ' hecha' : ''}${esSig ? ' sigue' : ''}">
            <div class="te-fic-cab"><span class="te-fic-n" aria-hidden="true">${h ? '✓' : k + 1}</span><h3>${esc(i.titulo)}</h3>
              ${esSig ? '<span class="te-fic-estado">Sigue aquí</span>' : h ? '<span class="te-fic-estado ok">Terminada</span>' : ''}</div>
            <div class="te-fic-txt">${q ? `<p class="te-fic-preg">${esc(q)}</p>` : ''}
            ${i.actividad ? `<p class="te-fic-act"><b>Vas a</b> ${esc(i.actividad.charAt(0).toLowerCase() + i.actividad.slice(1))}</p>` : ''}
            ${pal.length ? `<dl class="te-fic-pal" aria-label="Palabras de esta idea">${pal.map(e => `<div><dt><button type="button" class="te-fic-term" data-glosa="${esc(G.clave(e.termino))}" aria-label="${esc(e.termino)}: ver qué significa y sus ejemplos">${esc(e.termino)}</button></dt><dd>${esc(e.simple).replace(/(\d) (?=\p{L})/gu, '$1&nbsp;')}</dd></div>`).join('')}</dl>` : ''}</div>
            <div class="te-fic-fig" id="te-fig-${k}"><div class="te-figcaja"><figure class="kit-figura te-fig te-fig-chica">${fig}</figure>
            <div class="te-figbarra"><button type="button" class="te-zoom" aria-label="Ampliar la figura de ${esc(i.titulo)}">${ICONO_LUPA}</button></div></div>
            ${ley.length ? `<dl class="te-leyenda" aria-label="Qué es cada símbolo de la figura">${ley.map(x => `<div><dt>${E.html([x.s])}</dt><dd>${esc(x.t)}</dd></div>`).join('')}</dl>` : ''}</div>
            <div class="te-fic-acc">
              <a class="btn ${esSig ? 'morado' : 'borde'} te-fic-ir" href="${ir}">${h ? 'Repasar' : esSig && !k ? 'Empezar' : esSig ? 'Seguir' : 'Abrir'} ›</a>
              <button type="button" class="te-fic-verfig" aria-expanded="false" aria-controls="te-fig-${k}">Ver la figura</button>
              <details class="te-fic-regla" data-idea="${esc(i.id)}"><summary>Ver la regla</summary>${reglaHTML(i.regla)}</details>
            </div></li>`; }).join('')}</ol>`;
    }
    // Ejemplos resueltos (pestaña «Ejemplos»; Gerson, 16 nov: «ejercicios resueltos que no se hagan paso a paso, sino
    // que estén resueltos, explicados con texto en colores y/o imágenes»; 3 niveles y 5 por nivel en cada idea).
    // Arriba se elige la idea en una barra como la del laboratorio; debajo, los tres niveles, cada ejemplo con su dibujo y
    // la solución plegada en «Ver cómo se resuelve» (Gerson, 24 dic: el alumno intenta primero; docs/pantallas.md, 1).
    function vistaEjemplos() {
      const NIVEL = { 1: ['Nivel 1', 'Base: un solo paso'], 2: ['Nivel 2', 'Intermedio: dos pasos o unidades compuestas'], 3: ['Nivel 3', 'Tipo examen'] };
      let actual = (conEjemplos.find(i => i.id === st.ejIdea) || conEjemplos[0]);
      const tarjeta = (e, k) => {
        let fig = '';
        if (e.figura) { try { const P = Kit.piezas[e.figura.pieza]; fig = P ? P.dibujar(e.figura.datos, e.figura.estado || {}) : ''; } catch (err) { fig = ''; } }
        return `<article class="card te-ej" data-nivel="${e.nivel}">
          <div class="te-ej-cab"><span class="te-ej-n" aria-hidden="true">${k + 1}</span><h4>${esc(e.titulo)}</h4></div>
          <p class="te-ej-enun">${E.html(e.enunciado)}</p>${Array.isArray(e.alternativas) ? `<ol class="te-ej-alt" aria-label="Alternativas">${e.alternativas.map((a, i) => `<li><b>${'ABCDE'[i]})</b> ${E.html(a)}</li>`).join('')}</ol>` : ''}${datosHTML(E, e.datos)}
          ${fig ? `<div class="te-ej-fig"><div class="te-figcaja"><figure class="kit-figura te-fig">${fig}</figure>
            <div class="te-figbarra"><button type="button" class="te-zoom" aria-label="Ampliar el dibujo del ejemplo ${k + 1}">${ICONO_LUPA}</button></div></div></div>` : ''}
          <details class="te-ej-ver"><summary>Ver cómo se resuelve<span class="lector">: ${esc(e.titulo)}</span></summary></details>
          <div class="te-ej-sol"><p class="te-ej-et">Resuelto</p>${e.solucion.map(x => `<p>${E.html(x.texto)}</p>${x.ecuacion ? `<p class="te-ec">${E.html(x.ecuacion)}</p>` : ''}`).join('')}</div>
          <p class="te-ej-resp"><b>Respuesta:</b> ${E.html(e.respuesta)}</p>${e.fuente ? `<p class="te-ej-fuente">Fuente del dato: ${esc(e.fuente)}</p>` : ''}
        </article>`;
      };
      const cuerpo = () => [1, 2, 3].map(nv => {
        const es = actual.ejemplos.filter(e => e.nivel === nv);
        const base = actual.ejemplos.indexOf(es[0]);
        return `<section class="te-ej-niv" aria-labelledby="te-ej-n${nv}"><h3 id="te-ej-n${nv}"><span>${NIVEL[nv][0]}</span> ${NIVEL[nv][1]}</h3>
          ${es.map((e, j) => tarjeta(e, base + j)).join('')}</section>`;
      }).join('');
      // Los ejemplos de una idea se abren recién después de su «Predice» (Gerson, mesa del 18 nov): antes, el alumno veía
      // resuelta la situación de la predicción. Mientras no la responda, la idea muestra un aviso con un botón a esa idea
      // (abre en el momento guardado) en vez de sus tarjetas. Una idea sin «Predice» no se bloquea (T.ejemplosAbiertos).
      const abierta = i => T.ejemplosAbiertos(i, st.ideas[i.id]);
      const bloqueo = () => `<div class="card te-ej-bloq" role="status">
          <p class="te-ej-bloq-t"><b>Primero haz la predicción de esta idea.</b> Después ves sus ejemplos resueltos.</p>
          <a class="btn morado" href="#/unidad/${esc(u.id)}/teoria/${esc(actual.id)}">Ir a «${esc(actual.titulo)}» ›</a></div>`;
      const nIdea = i => ideas.indexOf(i) + 1;
      // La barra de la mesa del laboratorio, con las ideas: la actual, las flechas y «Cambiar», que abre la lista.
      const barraIdeas = () => (conEjemplos.length < 2 ? '' : `<div class="lab-cab te-ej-barra"><div class="lab-mesa">
            <p class="lab-de">Idea ${nIdea(actual)} de ${ideas.length}</p>
            <button type="button" class="lab-paso" data-paso-ej="-1" aria-label="Idea anterior">‹</button>
            <button type="button" class="lab-elige" aria-expanded="false" aria-controls="te-ej-lista" aria-label="Cambiar de idea. Ahora: ${esc(actual.titulo)}">
              <span class="lab-elige-t">${esc(actual.titulo)}</span><span class="lab-elige-v" aria-hidden="true">Cambiar</span></button>
            <button type="button" class="lab-paso" data-paso-ej="1" aria-label="Idea siguiente">›</button></div>
          <div class="lab-lista" id="te-ej-lista" hidden>${conEjemplos.map(i => `<button type="button" class="lab-item" data-ej="${esc(i.id)}" aria-current="${i === actual}"><span>${nIdea(i)}. ${esc(i.titulo)}</span>${abierta(i) ? '' : '<small>se abre después de su predicción</small>'}</button>`).join('')}</div></div>`);
      const elegir = (i, foco) => {
        actual = i; st.ejIdea = i.id; ctx.guardar(); pintarE();
        const b = $app.querySelector(`.te-ej-barra ${foco}`); if (b) b.focus({ preventScroll: true });
        ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: i.id, momento: 'ejemplos', ...(abierta(i) ? {} : { bloqueada: true }) });
      };
      const pintarE = () => {
        $app.innerHTML = cab + `<section class="te-ejs">
          <h2 class="lector">Ejemplos resueltos</h2>
          <p class="sub te-ej-intro">Van del más simple al tipo examen. Intenta cada uno en tu cuaderno y después mira cómo se resuelve. El color de cada dato es el mismo en el texto, en el dibujo y en las cuentas.</p>
          ${barraIdeas()}
          <div class="te-ej-cuerpo">${abierta(actual) ? cuerpo() : bloqueo()}</div></section>`;
        const sec = $app.querySelector('.te-ejs'), barra = sec.querySelector('.lab-cab');
        sec.querySelectorAll('.te-ej-ver').forEach(d => d.addEventListener('toggle', () => { if (d.open) { marcarTerminos(sec); partirLargas(d.parentElement); } }));
        if (barra) {
          const elige = barra.querySelector('.lab-elige'), lista = barra.querySelector('.lab-lista');
          const abrir = si => { lista.hidden = !si; elige.setAttribute('aria-expanded', String(si)); };
          barra.addEventListener('click', e => {
            const b = e.target.closest('[data-ej]'), paso = e.target.closest('[data-paso-ej]');
            if (b) return elegir(conEjemplos.find(i => i.id === b.dataset.ej), '.lab-elige');
            if (paso) { const n = conEjemplos.length, d = +paso.dataset.pasoEj; return elegir(conEjemplos[(conEjemplos.indexOf(actual) + d + n) % n], `[data-paso-ej="${d}"]`); }
            if (e.target.closest('.lab-elige')) { const si = lista.hidden; abrir(si); if (si) lista.querySelector('[aria-current=true]').focus({ preventScroll: true }); }
          });
          barra.addEventListener('keydown', e => { if (e.key === 'Escape' && !lista.hidden) { e.stopPropagation(); abrir(false); elige.focus({ preventScroll: true }); } });
          barra.addEventListener('focusout', e => { if (!lista.hidden && e.relatedTarget && !barra.contains(e.relatedTarget)) abrir(false); });
          // Tocar fuera cierra la lista. Se suelta solo cuando esta pantalla ya no está.
          const fuera = e => { if (!barra.isConnected) document.removeEventListener('pointerdown', fuera); else if (!barra.contains(e.target)) abrir(false); };
          document.addEventListener('pointerdown', fuera);
        }
        conectarLupas($app); vigilar($app.querySelector('.te-ejs'));
      };
      pintarE();
      ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: actual.id, momento: 'ejemplos', ...(abierta(actual) ? {} : { bloqueada: true }) });
    }
    function conectarFicha() {
      // «Ver la figura» (celular): abre y cierra la figura de la idea, sin salir del mapa.
      $app.querySelectorAll('.te-fic-verfig').forEach(b => b.addEventListener('click', () => {
        const li = b.closest('.te-fic'), abre = !li.classList.contains('abierta');
        li.classList.toggle('abierta', abre); b.setAttribute('aria-expanded', String(abre)); b.textContent = abre ? 'Ocultar la figura' : 'Ver la figura';
      }));
      $app.querySelectorAll('.te-fic-regla').forEach(d => d.addEventListener('toggle', () => {
        if (d.open && !d.dataset.vista) { d.dataset.vista = '1'; ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: d.dataset.idea, momento: 'resumen-regla' }); }
      }));
    }

    // Laboratorio: elegir una mesa, jugar sin preguntas y guardar hasta 4 casos para compararlos lado a lado.
    /*
     * Laboratorio con colección propia (pedido de Gerson y de los «8 alumnos», 15 nov). Los casos guardados viven en
     * est.coleccion (este celular; con cuenta viajan con el estado, sin reglas de unión todavía: docs/recorrido.md):
     *   { id, unidad, mesa, valores, nombre, fecha, version }
     * La figura se reconstruye siempre con el motor (mesa.dibujo(valores)), nunca se guarda el dibujo. Tope: 6 por mesa
     * y 40 en total; lleno, se pide elegir cuál reemplazar. Quitar deja «Deshacer» en el mismo lugar.
     */
    function laboratorio() {
      const raizL = $app.querySelector('.te-labo');
      const q = s => raizL.querySelector(s);
      const figL = q('.te-fig'), zonaL = q('.te-zona'), regL = q('.te-registro');
      const mascL = q('[data-mascota]'), diceL = q('.te-dice span');
      try { if (window.Mascota) Mascota.pose('reposo'); } catch (e) { /* nada */ }
      mascL.dataset.expresion = 'E9';
      diceL.textContent = 'Aquí no hay preguntas. Prueba casos raros y guarda los que te gusten.';
      conectarLupa(raizL);
      vigilar(zonaL); cuidarLectura(raizL.querySelector('.te-lectura'));
      vigilar(raizL.querySelector('.te-consigna-arriba'));
      st.lab = st.lab || {};
      st.lab.logradas = st.lab.logradas || {};
      const est = ctx.est;
      est.coleccion = Array.isArray(est.coleccion) ? est.coleccion : [];
      const { mesas, suyo } = mesasDelAlumno(def, est);
      const MAX_MESA = 6, MAX_TOTAL = 40;
      const pedido = sessionStorage.getItem('abrir-caso'); sessionStorage.removeItem('abrir-caso');
      const casoPedido = pedido && est.coleccion.find(x => x.id === pedido && x.unidad === u.id);
      // Un caso cuya mesa ya no existe no presta sus valores a otra mesa.
      const mesaPedida = casoPedido && mesas.find(m => suyo(m, casoPedido));
      let actual = mesaPedida || mesas.find(m => m.id === st.lab.mesa) || mesas[0], jg = null, quitado = null, reemplazar = false;
      const t0L = Date.now();
      const deMesa = () => est.coleccion.filter(x => x.unidad === u.id && suyo(actual, x));
      const lecturaDe = v => { try { return actual.lectura ? E.html(actual.lectura(v)) : ''; } catch (e) { return ''; } };
      const dibujoDe = v => { const P = Kit.piezas[actual.pieza]; const d = actual.dibujo(v); return P.dibujar(d.datos, d.estado || {}); };
      // Selector de mesas (22 dic 2026): una barra con la mesa en curso y su idea; «Cambiar» abre la lista, agrupada por
      // idea como pidió Gerson el 16 nov, pero cada mesa sale una sola vez (bajo su primera idea, con las demás dichas al
      // lado). Las flechas pasan a la mesa vecina sin abrir la lista.
      const nIdea = id => ideas.findIndex(i => i.id === id);
      const ideasDe = m => m.ideas.map(nIdea).filter(k => k >= 0).sort((a, b) => a - b);
      const juntar = ns => (ns.length > 1 ? `${ns.slice(0, -1).join(', ')} y ${ns[ns.length - 1]}` : String(ns[0]));
      const esJuego = m => !m.ideas.length ? false : (m.id === m.ideas[0] || m.id === `juego-${m.ideas[0]}`);
      const tituloMesa = m => (esJuego(m) && /^El juego: /.test(m.titulo) ? 'El juego de esta idea' : m.titulo);
      const ideaMesa = m => { const is = ideasDe(m); if (!is.length) return 'Mesa del tema';
        return is.length > 1 ? `Ideas ${juntar(is.map(k => k + 1))}` : (ideas[is[0]].titulo === tituloMesa(m) ? `Idea ${is[0] + 1}` : `Idea ${is[0] + 1} · ${ideas[is[0]].titulo}`); };
      const orden = ideas.flatMap((i, k) => mesas.filter(m => ideasDe(m)[0] === k)).concat(mesas.filter(m => !ideasDe(m).length));
      const barraM = q('.lab-mesa'), lista = q('.lab-lista');
      const itemM = m => { const is = ideasDe(m);
        return `<button type="button" class="lab-item" data-mesa="${esc(m.id)}" aria-current="${m === actual}"><span>${esc(tituloMesa(m))}</span>${is.length > 1 ? `<small>también de ${is.length > 2 ? 'las ideas' : 'la idea'} ${juntar(is.slice(1).map(k => k + 1))}</small>` : ''}</button>`; };
      const cerrarLista = foco => { if (lista.hidden) return; lista.hidden = true; const b = barraM.querySelector('.lab-elige'); if (b) { b.setAttribute('aria-expanded', 'false'); if (foco) b.focus({ preventScroll: true }); } };
      const abrirLista = () => { lista.hidden = false; barraM.querySelector('.lab-elige').setAttribute('aria-expanded', 'true'); const b = lista.querySelector('[aria-current=true]') || lista.querySelector('button'); if (b) b.focus({ preventScroll: true }); };
      const pintarNav = () => {
        const k = orden.indexOf(actual), varias = orden.length > 1;
        barraM.innerHTML = `<p class="lab-de">${varias ? `Mesa ${k + 1} de ${orden.length} · ` : ''}${esc(ideaMesa(actual))}</p>
          ${varias ? '<button type="button" class="lab-paso" data-paso-mesa="-1" aria-label="Mesa anterior">‹</button>' : ''}
          <${varias ? `button type="button" aria-label="Cambiar de mesa. Ahora: ${esc(tituloMesa(actual))}"` : 'div'} class="lab-elige"${varias ? ' aria-expanded="false" aria-controls="lab-lista"' : ''}>
            <span class="lab-elige-t">${esc(tituloMesa(actual))}</span>
            ${varias ? '<span class="lab-elige-v" aria-hidden="true">Cambiar</span>' : ''}
          </${varias ? 'button' : 'div'}>
          ${varias ? '<button type="button" class="lab-paso" data-paso-mesa="1" aria-label="Mesa siguiente">›</button>' : ''}`;
        lista.innerHTML = ideas.map((i, n) => { const ms = orden.filter(m => ideasDe(m)[0] === n);
          // Una idea cuya mesa ya salió bajo otra idea no repite el botón: dice cuál es y dónde está.
          const prestadas = ms.length ? [] : orden.filter(m => ideasDe(m).includes(n));
          if (!ms.length && !prestadas.length) return '';
          if (!ms.length) return `<div class="lab-lista-g"><p class="lab-lista-idea"><span class="te-mesas-n" aria-hidden="true">${n + 1}</span><span class="lector">Idea ${n + 1}: </span>${esc(i.titulo)}</p>
            <p class="lab-lista-nota">Se juega en ${prestadas.map(m => `«${esc(tituloMesa(m))}» (idea ${ideasDe(m)[0] + 1})`).join(' y en ')}.</p></div>`;
          return `<div class="lab-lista-g"><p class="lab-lista-idea"><span class="te-mesas-n" aria-hidden="true">${n + 1}</span><span class="lector">Idea ${n + 1}: </span>${esc(i.titulo)}</p><div class="lab-lista-b">${ms.map(itemM).join('')}</div></div>`; }).join('')
          + (orden.some(m => !ideasDe(m).length) ? `<div class="lab-lista-g"><p class="lab-lista-idea">Más mesas del tema</p><div class="lab-lista-b">${orden.filter(m => !ideasDe(m).length).map(itemM).join('')}</div></div>` : '');
        lista.hidden = true;
      };
      // El dibujo tiene que caber entero, con su lectura, en lo que queda de pantalla: su alto máximo se calcula al abrir
      // la mesa y al cambiar el tamaño de la ventana. El alto reservado para la lectura solo crece (no baila al deslizar).
      const vista = q('.lab-vista'), lecL = q('.te-lectura');
      const bancoL = banco({ raiz: raizL, vista, lec: lecL, fig: figL, ancha: ANCHA_LAB, primero: () => zonaL.querySelector('.te-controles .te-control'),
        arriba: () => vista.getBoundingClientRect().top + scrollY });
      const medirVista = bancoL.medir;
      // Invitaciones: un reto a la vez; su `logrado(valores, guardados)` lo comprueba el motor de la mesa (regla 1).
      const logradas = () => st.lab.logradas[actual.id] || (st.lab.logradas[actual.id] = []);
      // Ayuda del reto (15 nov, docs/dos-entradas.md: «pedir ayuda»): primero una pista; si no basta, «Muéstrame» pone un
      // caso de la grilla que el motor da por logrado. Lo visto con ayuda se cuenta aparte de lo logrado solo.
      st.lab.ayudas = st.lab.ayudas || {};
      const ayudas = () => st.lab.ayudas[actual.id] || (st.lab.ayudas[actual.id] = {});
      let mostrando = false;
      // Medición de la exploración (docs/dos-entradas.md, «se miden por separado»): al salir del laboratorio queda un
      // evento «explora» con el tiempo, los casos distintos probados, las mesas, los guardados, los retos y las ayudas.
      const ses = { casos: 0, mesas: new Set(), guardados: 0, retos: 0, ayudas: 0, cerrado: false };
      const cerrarSesion = () => {
        if (ses.cerrado) return;
        ses.cerrado = true; removeEventListener('hashchange', cerrarSesion); removeEventListener('pagehide', cerrarSesion);
        bancoL.soltar(); document.removeEventListener('pointerdown', fueraLista);
        if (jg) ses.casos += jg.probados();
        ctx.registrar({ tipo: 'teoria', unidad: u.id, momento: 'explora', ms: Date.now() - t0L, casos: ses.casos, mesas: ses.mesas.size,
          guardados: ses.guardados, retos: ses.retos, ayudas: ses.ayudas });
      };
      addEventListener('hashchange', cerrarSesion); addEventListener('pagehide', cerrarSesion);
      const PISTA_COMUN = 'Cambia un control a la vez y mira qué dice la lectura.';
      const PISTA_GUARDA = 'Guarda un caso, cambia un solo control y guarda otro.';
      const conGuardados = x => typeof x === 'object' && typeof x.logrado === 'function' && x.logrado.length >= 2;
      // El caso de la grilla que cumple el reto y menos controles cambia respecto de lo que el alumno tiene ahora.
      const casoQueCumple = (x, v) => {
        let mejor = null, dif = Infinity;
        // Primero el testigo del reto, si lo trae (en grillas de más de 20 000 casos la muestra puede no tener ninguno).
        const testigo = Array.isArray(x.testigo) ? x.testigo.slice().reverse() : [];
        for (const c of testigo.concat(T.grilla(actual.controles || []))) {
          let ok = false;
          try { ok = x.logrado(c, [], actual) === true; } catch (e) { ok = false; }
          if (!ok) continue;
          const d = Object.keys(c).filter(k => c[k] !== v[k]).length;
          if (d < dif) { mejor = c; dif = d; if (d <= 1) break; }
        }
        return mejor;
      };
      const invK = () => { const inv = actual.invitaciones || []; return inv.length ? (st.lab.inv || 0) % inv.length : -1; };
      const textoInv = x => (typeof x === 'string' ? x : x.texto);
      const invitacion = () => {
        const inv = actual.invitaciones || [], k = invK();
        if (k < 0) return '';
        const ya = logradas().includes(k), ay = ayudas()[k] || 0, visto = ay >= 2, cuenta = `${logradas().length} de ${inv.length}`;
        const x = inv[k], guarda = conGuardados(x);
        const pista = ay >= 1 && !ya ? `<p class="te-invita-pista"><span>Pista</span> ${esc((typeof x === 'object' && x.pista) || (guarda ? PISTA_GUARDA : PISTA_COMUN))}</p>` : '';
        const boton = ya || visto ? '' : ay === 0 ? '<button type="button" class="btn borde te-pista">Pista</button>'
          : guarda ? '' : '<button type="button" class="btn borde te-muestra">Muéstrame</button>';
        return `<div class="te-invita${ya ? ' logrado' : visto ? ' visto' : ''}" role="status"><p><span class="te-invita-etq">${ya ? '✓ Lo lograste' : visto ? 'Lo viste con ayuda' : 'Reto'} · ${cuenta}</span>
          <span class="te-invita-t">${esc(textoInv(x))}</span></p>${pista}
          <div class="te-invita-acc">${boton}${inv.length > 1 ? '<button type="button" class="btn borde te-otra-idea">Otro reto</button>' : ''}</div></div>`;
      };
      const comprobarInv = v => {
        const inv = actual.invitaciones || [], k = invK();
        if (k < 0 || mostrando || logradas().includes(k) || (ayudas()[k] || 0) >= 2 || typeof inv[k] !== 'object' || typeof inv[k].logrado !== 'function') return;
        let ok = false;
        try { ok = inv[k].logrado(v, deMesa().map(x => x.valores), actual) === true; } catch (e) { ok = false; }
        if (!ok) return;
        logradas().push(k); ctx.guardar(); ses.retos++;
        const p = zonaL.querySelector('.te-invita'); if (p) p.outerHTML = invitacion();
        diceL.textContent = inv[k].bien || '¡Lo lograste!';
        const prefs = ctx.est.prefs || {};
        mascL.dataset.expresion = 'E7';
        try { if (window.Mascota) Mascota.pose(prefs.sinFestejo ? 'reposo' : 'celebra'); } catch (e) { /* nada */ }
        ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: actual.id, momento: 'invitacion', invitacion: k, ayuda: ayudas()[k] || 0, ms: Date.now() - t0L });
      };
      const pedirAyuda = nivel => {
        const inv = actual.invitaciones || [], k = invK(), x = inv[k];
        if (k < 0) return;
        if (nivel === 2) {
          const caso = casoQueCumple(x, jg.valores());
          if (!caso) { diceL.textContent = 'No encontré un caso para mostrarte. Prueba otro reto.'; return; }
          ayudas()[k] = 2; ctx.guardar();
          mostrando = true; jg.fijar(caso); mostrando = false;
          diceL.textContent = (typeof x === 'object' && x.bien) || 'Así se logra. Mira qué cambió.';
        } else {
          ayudas()[k] = Math.max(1, ayudas()[k] || 0); ctx.guardar();
          diceL.textContent = 'Una pista. Si no sale, te muestro un caso.';
        }
        const p = zonaL.querySelector('.te-invita'); if (p) p.outerHTML = invitacion();
        const foco = zonaL.querySelector('.te-invita .te-muestra, .te-invita .te-otra-idea'); if (foco) foco.focus({ preventScroll: true });
        ses.ayudas++;
        ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: actual.id, momento: 'reto-ayuda', invitacion: k, nivel: nivel === 2 ? 'muestra' : 'pista', ms: Date.now() - t0L });
      };
      const pintarRegistro = () => {
        const casos = deMesa();
        regL.innerHTML = `${quitado ? `<p class="te-deshacer" role="status">Quitaste «${esc(quitado.nombre)}». <button type="button" class="btn borde" data-deshacer>Deshacer</button></p>` : ''}
          ${casos.length ? `<p class="te-etq">Tus casos de esta mesa · ${casos.length} de ${MAX_MESA}</p>
          <div class="te-casos-g">${casos.map(cs => `<figure class="te-caso${reemplazar ? ' elegir' : ''}">
              <div class="kit-figura">${dibujoDe(cs.valores)}</div>
              <figcaption><input class="te-nombre" data-renombrar="${esc(cs.id)}" value="${esc(cs.nombre)}" aria-label="Nombre del caso" maxlength="40"><span class="te-caso-l">${lecturaDe(cs.valores)}</span></figcaption>
              <div class="te-caso-acc">${reemplazar ? `<button type="button" class="btn morado" data-reemplazar="${esc(cs.id)}">Reemplazar este</button>`
                : `<button type="button" class="btn borde" data-abrir-caso="${esc(cs.id)}">Abrir</button><button type="button" class="btn borde" data-quitar="${esc(cs.id)}" aria-label="Quitar ${esc(cs.nombre)}">Quitar</button>`}</div>
            </figure>`).join('')}</div>` : '<p class="sub">Los casos que guardes quedan aquí, con su nombre, para volver a ellos otro día.</p>'}`;
      };
      const guardarCaso = (sobre) => {
        const v = jg.valores(), n = deMesa().length;
        const caso = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), unidad: u.id, mesa: actual.id, valores: v,
          nombre: `Caso ${n + 1}`, fecha: new Date().toLocaleDateString('en-CA'), version: def.version };
        if (sobre) { const k = est.coleccion.findIndex(x => x.id === sobre); est.coleccion.splice(k, 1, Object.assign(caso, { nombre: est.coleccion[k].nombre })); }
        else est.coleccion.push(caso);
        reemplazar = false; quitado = null; ctx.guardar(); ses.guardados++;
        pintarRegistro();
        const aviso = q('.te-guardado'); if (aviso) aviso.textContent = `«${caso.nombre}» quedó guardado en este celular.`;
        diceL.textContent = 'Quedó guardado. Ponle nombre si quieres.';
        ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: actual.id, momento: 'laboratorio', casos: deMesa().length, ms: Date.now() - t0L });
        comprobarInv(v);
      };
      const abrir = (m, valores) => {
        if (jg) { ses.casos += jg.probados(); jg.destruir(); }
        ses.mesas.add(m.id);
        actual = m; st.lab.mesa = m.id; ctx.guardar(); quitado = null; reemplazar = false;
        pintarNav();
        bancoL.reiniciar();
        jg = montarJuego(m, { fig: figL, zona: zonaL, lectura: lecL, alt: $app.querySelector('#te-alt'), piezaPorDefecto: m.pieza, alTocar: () => {}, valores, reiniciar: true,
          laboratorio: true, alCambiar: v => comprobarInv(v) });
        // Un solo botón principal: «Guardar este caso». «Volver al inicio» queda a su lado, como acción secundaria.
        // El reto va debajo de los controles: primero se juega; el reto invita, no manda (docs/dos-entradas.md).
        zonaL.insertAdjacentHTML('beforeend', invitacion() + '<div class="te-labo-acc"><button type="button" class="btn morado te-guardar">Guardar este caso</button></div><p class="sub te-guardado" role="status"></p>');
        const rei = zonaL.querySelector('.te-reinicio'); if (rei) zonaL.querySelector('.te-labo-acc').appendChild(rei);
        pintarRegistro();
        medirVista();
      };
      const fueraLista = e => { if (!lista.hidden && !e.target.closest('.lab-cab')) cerrarLista(false); };
      document.addEventListener('pointerdown', fueraLista);
      q('.lab-cab').addEventListener('keydown', e => { if (e.key === 'Escape' && !lista.hidden) { e.stopPropagation(); cerrarLista(true); } });
      q('.lab-cab').addEventListener('click', e => {
        const b = e.target.closest('[data-mesa]'), pm = e.target.closest('[data-paso-mesa]');
        if (b) { abrir(mesas.find(m => m.id === b.dataset.mesa)); const el = barraM.querySelector('.lab-elige'); if (el && el.focus) el.focus({ preventScroll: true }); return; }
        if (pm) { const k = orden.indexOf(actual); abrir(orden[(k + (+pm.dataset.pasoMesa) + orden.length) % orden.length]);
          const f = barraM.querySelector(`[data-paso-mesa="${pm.dataset.pasoMesa}"]`); if (f) f.focus({ preventScroll: true }); return; }
        if (e.target.closest('button.lab-elige')) { if (lista.hidden) abrirLista(); else cerrarLista(true); }
      });
      zonaL.addEventListener('click', e => {
        if (e.target.closest('.te-pista')) { pedirAyuda(1); return; }
        if (e.target.closest('.te-muestra')) { pedirAyuda(2); return; }
        if (e.target.closest('.te-otra-idea')) {
          // El siguiente reto que falta (ni logrado ni visto con ayuda); si ya están todos, el siguiente sin más.
          const inv = actual.invitaciones || [], hechas = logradas().concat(Object.keys(ayudas()).filter(i => ayudas()[i] >= 2).map(Number));
          let k = invK();
          for (let n = 0; n < inv.length; n++) { k = (k + 1) % inv.length; if (!hechas.includes(k) || hechas.length >= inv.length) break; }
          st.lab.inv = k; ctx.guardar();
          const p = zonaL.querySelector('.te-invita'); if (p) p.outerHTML = invitacion();
          comprobarInv(jg.valores());
          return;
        }
        if (!e.target.closest('.te-guardar')) return;
        if (deMesa().length >= MAX_MESA || est.coleccion.length >= MAX_TOTAL) {
          reemplazar = true; pintarRegistro();
          q('.te-guardado').textContent = deMesa().length >= MAX_MESA ? `Ya tienes ${MAX_MESA} casos en esta mesa: elige cuál reemplazar.` : 'Tu colección está llena: elige cuál reemplazar.';
          return;
        }
        guardarCaso();
      });
      regL.addEventListener('click', e => {
        const ab = e.target.closest('[data-abrir-caso]'), qu = e.target.closest('[data-quitar]'), re = e.target.closest('[data-reemplazar]'), de = e.target.closest('[data-deshacer]');
        if (ab) { const cs = est.coleccion.find(x => x.id === ab.dataset.abrirCaso); jg.fijar(cs.valores); diceL.textContent = `Volviste a «${cs.nombre}».`; figL.scrollIntoView({ block: 'nearest' }); }
        if (qu) { const k = est.coleccion.findIndex(x => x.id === qu.dataset.quitar); quitado = Object.assign({ k }, est.coleccion[k]); est.coleccion.splice(k, 1); ctx.guardar(); pintarRegistro(); const d = regL.querySelector('[data-deshacer]'); if (d) d.focus(); }
        if (re) guardarCaso(re.dataset.reemplazar);
        if (de && quitado) { const { k, ...cs } = quitado; est.coleccion.splice(Math.min(k, est.coleccion.length), 0, cs); quitado = null; ctx.guardar(); pintarRegistro(); }
      });
      regL.addEventListener('change', e => {
        const r = e.target.closest('[data-renombrar]'); if (!r) return;
        const cs = est.coleccion.find(x => x.id === r.dataset.renombrar);
        if (cs) { cs.nombre = r.value.trim().slice(0, 40) || cs.nombre; r.value = cs.nombre; ctx.guardar(); }
      });
      abrir(actual, mesaPedida ? casoPedido.valores : undefined);
      // En el celular y la tableta, la cabecera del tema y las pestañas se comen la primera pantalla: al entrar, la página
      // baja hasta la barra de la mesa para que el dibujo y el primer control se vean sin desplazar nada.
      requestAnimationFrame(() => { if (!raizL.isConnected || matchMedia(ANCHA_LAB).matches) return;
        const y = raizL.getBoundingClientRect().top + scrollY - 6; if (y > 40) scrollTo(0, y); });
      if (casoPedido) diceL.textContent = `Tu caso «${casoPedido.nombre}» está como lo dejaste.`;
      // Si algún valor ya no cabía en su control, montarJuego lo ajustó: la mascota no dice que está como lo dejó.
      if (mesaPedida && Object.entries(casoPedido.valores || {}).some(([k, x]) => jg.valores()[k] !== x)) diceL.textContent = `Tu caso «${casoPedido.nombre}» se ajustó a lo que la mesa permite hoy.`;
      if (casoPedido && !mesaPedida) diceL.textContent = `La mesa de tu caso «${casoPedido.nombre}» cambió. Sigue guardado en tu perfil.`;   // sin mesa no se abrió nada
    }

    // El juego: controles con − y +, barra y opciones; manijas sobre la figura; lectura en vivo; casos distintos probados.
    function montarJuego(j, o) {
      const { fig: f, zona: z, lectura: lec } = o;
      const vals = Object.assign(T.inicio(j), o.valores || {}), probados = new Set();
      const ctr = j.controles || [], arr = j.arrastres || [];
      // Un caso guardado con un valor que hoy no cabe en su control se ajusta, igual que en `fijar` (el dibujo y el control dicen lo mismo).
      if (o.valores) for (const c of ctr) if (o.valores[c.id] !== undefined) vals[c.id] = T.ajustar(c, o.valores[c.id]);
      // La consigna va en su lugar arriba de la figura, si la pantalla lo tiene (idea y laboratorio).
      const consignaHTML = typeof j.consigna === 'string' ? esc(j.consigna) : E.html(j.consigna);
      const slotC = f.closest('.te-idea, .te-labo') && f.closest('.te-idea, .te-labo').querySelector('.te-consigna-arriba');
      if (slotC) { slotC.innerHTML = consignaHTML; slotC.hidden = false; }
      // Contrato «se entiende sin profesor» (docs/plan-calidad.md, 16 nov): una misión que el motor comprueba y la
      // leyenda de los símbolos, dichos en palabras. Las dos son opcionales mientras la unidad no esté rehecha.
      // La misión va junto a la consigna, arriba de la figura (en el celular, debajo quedaba fuera de la vista).
      const mis = j.mision;
      let misEl = null;
      const misionHecha = () => !!(misEl && misEl.classList.contains('lograda'));
      const misionHTML = mis ? `<div class="te-mision" aria-live="polite"><span class="te-mision-e"><span class="te-mision-c" aria-hidden="true"></span>Misión</span>
          <p class="te-mision-t">${E.html(mis.texto)}</p><p class="te-mision-bien" hidden></p></div>` : '';
      const leyendaHTML = j.leyenda ? `<dl class="te-leyenda" aria-label="Qué es cada símbolo">${j.leyenda.map(x =>
        `<div><dt>${E.html([x.s])}</dt><dd>${esc(x.t)}</dd></div>`).join('')}</dl>` : '';
      z.innerHTML = `<h3 class="lector" tabindex="-1">Juega</h3>${slotC ? '' : `<p class="te-consigna">${consignaHTML}</p>`}
        ${slotC ? '' : misionHTML}${leyendaHTML}
        ${arr.length ? `<p class="te-pista"><span class="te-pista-m" aria-hidden="true"></span>Arrastra los círculos de la figura, o ${ctr.length && ctr.every(c => c.opciones) ? 'toca los botones de abajo' : 'usa − y +'}.</p>` : ''}
        <div class="te-controles${ctr.filter(c => !c.opciones).length >= 5 ? ' muchos' : ''}">${ctr.map(control).join('')}</div>
        ${ctr.length ? '<button type="button" class="btn borde te-reinicio">Volver al inicio</button>' : ''}
        ${o.minimo ? '<p class="sub te-casos" aria-live="polite"></p>' : ''}`;
      if (mis) {
        if (slotC) { slotC.insertAdjacentHTML('afterend', misionHTML); misEl = slotC.nextElementSibling; }
        else misEl = z.querySelector('.te-mision');
      }
      // Una figura muy alta no se queda fija al bajar: taparía la consigna, los retos y los controles. Se recalcula cuando
      // la figura cambia de tamaño (una pieza 3D crece recién cuando carga three.js).
      const altura = () => { const c = f.closest('.te-figcaja'); if (c) c.classList.toggle('alta', f.getBoundingClientRect().height > innerHeight * 0.42); };
      const roFig = typeof ResizeObserver === 'function' ? new ResizeObserver(() => altura()) : null;
      if (roFig) roFig.observe(f);
      let tocado = false;
      const tocar = () => { if (!tocado) { tocado = true; o.alTocar(); } };
      const aviso = () => avisoJuego({ minimo: o.minimo, probados: probados.size, mision: !!mis, lograda: misionHecha(),
        valores: ctr.some(c => !c.opciones) || !ctr.length, opciones: ctr.some(c => c.opciones) });
      // La misión se comprueba al tocar y también en los cuadros de la animación (misiones que piden esperar: «espera media
      // vuelta», un contador que llega solo). Se marca una sola vez: `misionHecha` corta la segunda.
      // La escena la pregunta también: hay objetos que recién se descubren cuando el alumno ya respondió.
      const cumplida = () => { if (!mis) return false; if (misionHecha()) return true; try { return mis.logrado(Object.assign({}, vals)) === true; } catch { return false; } };
      const comprobarMision = () => {
        if (!mis || misionHecha()) return;   // el validador asegura que no está cumplida al abrir
        if (!cumplida()) return;
        const m = misEl, b = m.querySelector('.te-mision-bien');
        m.classList.add('lograda');
        if (mis.bien) { b.innerHTML = E.html(mis.bien); b.hidden = false; }
        if (o.alMision) o.alMision();
      };
      // `tiempo`: el cuadro viene de la animación (o de su pausa) y lo que avanza solo es un tiempo, no una magnitud que
      // barre (ver `reloj`). Comprueba la misión solo si el alumno ya tocó algo (regla 3: primero juega; la misión no se
      // cumple sola al abrir).
      const pintarJ = (contar = true, tiempo = false) => {
        T.acotar(ctr, vals);      // un control con tope (su máximo depende de otro) nunca lo pasa
        const P = Kit.piezas[j.pieza || o.piezaPorDefecto], dib = j.dibujo(vals);
        // Pieza viva (montar, como quim-molecula-3d): se monta una vez y después solo se actualiza; las demás, SVG.
        const enSitio = o.sitio && Object.assign({ valores: Object.assign({}, vals), mano: arr.length > 0, arrastres: arr, controles: ctr, logrado: cumplida() }, o.sitio);
        if (P.montar && !(enSitio && window.Holo && Holo.tienePropia && Holo.tienePropia(P, dib.datos, dib.estado, enSitio))) {
          if (!f._vivo || f._vivo.P !== P) { soltarVivos(f); f._vivo = { P, c: P.montar(f) }; vivos.add(f); }
          f._vivo.c.actualizar(dib.datos, dib.estado || {});
        } else { soltarVivos(f); if (!(window.Holo && Holo.enTeoria && Holo.enTeoria(f, P, dib.datos, dib.estado || {}, enSitio || { mano: arr.length > 0 }))) f.innerHTML = P.dibujar(dib.datos, dib.estado || {}); }
        if (o.alt) o.alt.textContent = P.alt(dib.datos);
        f.classList.toggle('con-manijas', arr.length > 0);
        f.classList.toggle('sin-tocar', arr.length > 0 && !arrastrado);
        // Una figura muy alta no se queda fija al bajar: taparía la consigna y los controles.
        const caja = f.closest('.te-figcaja');
        if (caja) requestAnimationFrame(altura);
        ponerManijas();
        if (j.lectura) {
          lec.innerHTML = E.html(j.lectura(vals));
          if (o.laboratorio) marcarCambio();
        }
        if (o.laboratorio) marcarInactivos();
        if (contar) probados.add(JSON.stringify(vals));
        if (contar && o.alCambiar) o.alCambiar(Object.assign({}, vals));
        if (contar || (tiempo && tocado)) comprobarMision();
        const cas = z.querySelector('.te-casos');
        // «Casos probados: 1 de 3» no se entendía (lector en frío, 16 nov) y «llevas 1» se leía como la llevada (18 nov):
        // se dice qué hacer y cuántos cambios faltan, con un punto por cambio. Con misión, el contador calla (avisoJuego).
        if (cas) {
          const a = aviso();
          const h = a.texto ? `<span class="te-casos-p${a.faltan ? '' : ' listo'}" aria-hidden="true">${'<i class="on"></i>'.repeat(a.hechos)}${'<i></i>'.repeat(a.faltan)}</span><span>${esc(a.texto)}</span>` : '';
          if (cas._h !== h) { cas._h = h; cas.innerHTML = h; }
        }
        for (const c of ctr) {
          const el = z.querySelector(`[data-c="${c.id}"]`);
          if (!el) continue;
          if (c.opciones) el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(String(vals[c.id]) === b.dataset.v)));
          else {
            const inp = el.querySelector('input');
            if (typeof c.tope === 'function') { const t = String(T.ajustar(c, c.tope(vals))); if (inp.max !== t) inp.max = t; }
            inp.value = vals[c.id];
            // Solo el texto del número (nodeValue): cambiar los nodos dispararía el marcado del glosario en cada cuadro.
            const out = el.querySelector('output'), txt = valorPlano(c, vals[c.id]);
            if (out.childNodes.length === 1 && out.firstChild.nodeType === 3) { if (out.firstChild.nodeValue !== txt) out.firstChild.nodeValue = txt; }
            else out.textContent = txt;
          }
        }
      };
      // Laboratorio (22 dic 2026, docs/laboratorio.md, puntos 3 y 4).
      // El cambio se nota donde ocurre: los trozos de la lectura que cambiaron respecto de la pintada anterior se marcan
      // un momento. No se marca lo que mueve la animación sola (cambiaría todo, todo el tiempo).
      let lecAntes = null, deAnim = false;
      function marcarCambio() {
        const hojas = [];
        const andar = n => { for (const h of n.childNodes) { if (h.nodeType === 3) { if (h.nodeValue.trim()) hojas.push(h); } else if (h.nodeType === 1) andar(h); } };
        andar(lec);
        const ahora = hojas.map(h => h.nodeValue);
        if (!deAnim && lecAntes && lecAntes.length === ahora.length) hojas.forEach((h, k) => {
          if (ahora[k] === lecAntes[k]) return;
          if (h.parentNode !== lec) { h.parentNode.classList.add('te-cambio'); return; }
          const sp = document.createElement('span'); sp.className = 'te-cambio'; h.replaceWith(sp); sp.appendChild(h);
        });
        if (!deAnim) lecAntes = ahora;
      }
      // Un control que no actúa en el caso elegido no se muestra como activo (Teoria.actuan): queda su nombre, apagado,
      // con la razón al lado. Depende solo de las opciones elegidas, así que se calcula una vez por caso.
      const memoAct = {};
      function marcarInactivos() {
        const clave = JSON.stringify(ctr.filter(c => c.opciones).map(c => vals[c.id]));
        const act = memoAct[clave] || (memoAct[clave] = T.actuan(j, vals));
        for (const c of ctr) {
          const el = z.querySelector(`[data-c="${c.id}"]`); if (!el) continue;
          const no = act[c.id] === false;
          if (el.classList.contains('no-actua') === no) continue;
          el.classList.toggle('no-actua', no);
          el.querySelectorAll('input, button').forEach(b => { b.disabled = no; });
          const nota = el.querySelector('.te-noactua'); if (nota) nota.hidden = !no;
        }
      }
      // Mientras se usa un control con color, la figura resalta lo que lleva ese color (CSS: .te-labo[data-var]).
      const raizJ = f.closest('.te-banco');
      let tVar = 0;
      const varOn = e => { const el = e.target.closest && e.target.closest('.te-control[data-color]'); if (!el || !raizJ) return; clearTimeout(tVar); raizJ.dataset.var = el.dataset.color; };
      const varOff = () => { if (!raizJ) return; clearTimeout(tVar); tVar = setTimeout(() => { delete raizJ.dataset.var; }, 700); };
      if (o.laboratorio) { z.addEventListener('pointerdown', varOn); z.addEventListener('focusin', varOn); z.addEventListener('pointerup', varOff); z.addEventListener('pointercancel', varOff); z.addEventListener('focusout', varOff); }
      // Manijas: un anillo visible de 18 px dentro de una zona de toque de 44 px, en coordenadas de la figura.
      function ponerManijas() {
        const svg = f.querySelector('svg');
        if (!svg || !arr.length) return;
        const NS = 'http://www.w3.org/2000/svg';
        for (const a of arr) {
          const p = a.donde(vals);
          const g = document.createElementNS(NS, 'g');
          g.setAttribute('class', `te-manija${arrastrando && arrastrando.a === a ? ' activa' : ''}`);
          g.setAttribute('data-a', a.id);
          g.setAttribute('transform', `translate(${p.x} ${p.y})`);
          if (a.color) g.style.setProperty('--manija', `var(--${a.color})`);
          g.innerHTML = '<circle class="te-manija-toque" r="22"/><circle class="te-manija-halo" r="13"/><circle class="te-manija-anillo" r="9"/>';
          svg.appendChild(g);
        }
      }
      let arrastrando = null, arrastrado = false;
      const punto = e => {
        const svg = f.querySelector('svg'), m = svg && svg.getScreenCTM();
        if (!m) return null;
        const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        return { x: pt.x, y: pt.y };
      };
      const aplicar = cambio => {
        let cambio_ = false;
        if (anim && cambio && anim.ids.some(k => k in cambio)) anim.pausar();      // arrastrar lo animado lo detiene
        for (const [k, v] of Object.entries(cambio || {})) {
          const c = ctr.find(x => x.id === k); if (!c) continue;
          let nv = T.ajustar(c, v);
          if (!c.opciones && typeof c.tope === 'function') nv = Math.min(nv, T.ajustar(c, c.tope(Object.assign({}, vals, cambio))));
          if (nv !== vals[k]) { vals[k] = nv; cambio_ = true; }
        }
        return cambio_;
      };
      const abajo = e => {
        const g = e.target.closest && e.target.closest('.te-manija'); if (!g) return;
        const a = arr.find(x => x.id === g.getAttribute('data-a')); if (!a) return;
        e.preventDefault();
        arrastrando = { a, id: e.pointerId }; arrastrado = true;
        f.setPointerCapture(e.pointerId);
        f.classList.add('arrastrando');
        g.classList.add('activa');
        tocar();
      };
      const mueve = e => {
        if (!arrastrando || e.pointerId !== arrastrando.id) return;
        const p = punto(e); if (!p) return;
        if (aplicar(arrastrando.a.mover(p, Object.assign({}, vals)))) pintarJ(false);
      };
      const arriba = e => {
        if (!arrastrando || e.pointerId !== arrastrando.id) return;
        arrastrando = null; f.classList.remove('arrastrando');
        pintarJ(true);
      };
      // Con el dedo sobre una manija, la página no se desplaza (sí en el resto de la figura).
      const sinScroll = e => { if (e.target.closest && e.target.closest('.te-manija')) e.preventDefault(); };
      f.addEventListener('pointerdown', abajo); f.addEventListener('pointermove', mueve);
      f.addEventListener('pointerup', arriba); f.addEventListener('pointercancel', arriba);
      f.addEventListener('touchstart', sinScroll, { passive: false });
      // Toque directo (Gerson, 17 nov): la pieza marca zonas con data-toque="<control>" (una alternativa de la hoja de
      // simulacro); tocarla pasa ese control a su opción siguiente. Los botones del control siguen ahí (teclado y lector).
      const enToque = e => {
        const el = e.target.closest && e.target.closest('[data-toque]'); if (!el) return;
        const c = ctr.find(x => x.id === el.getAttribute('data-toque')); if (!c || !c.opciones) return;
        const k = c.opciones.findIndex(op => String(op.valor) === String(vals[c.id]));
        if (aplicar({ [c.id]: c.opciones[(k + 1) % c.opciones.length].valor })) { tocar(); pintarJ(true); }
      };
      f.addEventListener('click', enToque);
      // Arrastre dentro de una pieza 3D (nucleo/kit/vivo3d.js, manijas): un solo evento, kit3d:arrastra. La pieza avisa el
      // punto del dedo y la mesa dice qué controles cambian (arrastres3d: { id, etiqueta, mover(punto, valores) }), con su
      // motor; o la pieza ya trae los controles que pide el gesto (detail.cambio). Como una manija SVG: pausa lo animado y
      // cuenta el caso al soltar; si la pieza lo pide (detail.sigue), lo animado que tomó el dedo sigue solo al soltar.
      const arr3 = j.arrastres3d || [];
      let tomo3 = false;
      const en3d = e => {
        const d = e.detail || {}, a = arr3.find(x => x.id === d.id) || arr.find(x => x.id === d.id);   // una manija de la figura plana, tomada en el holograma: el punto llega en px de la figura
        if (d.punto && !a) return;
        let c = d.cambio || null;
        if (d.punto) { try { c = a.mover(d.punto, Object.assign({}, vals)); } catch (err) { c = null; } }
        tocar();
        if (anim && anim.corre() && c && anim.ids.some(k => k in c)) tomo3 = true;   // si ya estaba en pausa, sigue en pausa
        if (c && aplicar(c)) pintarJ(false);
        if (d.fin) { pintarJ(true); if (d.sigue && tomo3 && anim) anim.seguir(); tomo3 = false; }
      };
      f.addEventListener('kit3d:arrastra', en3d);
      // ---------- Animación (decisión de Gerson, 15 nov: física y química se mueven solas) ----------
      // Un control con `auto: { velocidad, modo }` (el tiempo t, un ángulo que gira…) avanza solo apenas se abre la
      // pantalla, sin apretar nada. La figura, la gráfica y los números de la lectura se mueven con él. Se pausa con su
      // botón o al tomar ese control con el dedo; se duerme fuera de pantalla o con la app escondida; con movimiento
      // reducido arranca pausado. Los cuadros de la animación no cuentan como casos probados ni como retos.
      // Varios controles pueden llevar `auto` (pedido de la ronda 5: el émbolo que baja mientras las partículas vuelan):
      // todos avanzan juntos y comparten un botón de pausa, junto al primero.
      const autos = ctr.filter(c => c.auto && !c.opciones);
      let anim = null;
      if (autos.length) {
        const pista = autos.map(c => { const A = typeof c.auto === 'object' ? c.auto : {}, rango = c.max - c.min;
          return { c, rango, vel: A.velocidad || rango / 4, modo: A.modo || 'repite', dir: 1, alGirar: !!A.pausaAlGirar }; });
        // Ritmo (decisión de Gerson, 16 nov: «las simulaciones corren tan rápido que el alumno no capta los cambios»):
        // cada pasada por el rango dura al menos PASADA s. Si un control va más rápido, se frenan todos por el mismo factor,
        // para que los que van juntos sigan sincronizados. Al llegar al final se detiene un momento (ESPERA s) para que se
        // vea cómo terminó. El alumno elige la velocidad (lento, normal, rápido); la elección se recuerda.
        const PASADA = 12, ESPERA = 1.2;
        const freno = Math.max(1, ...pista.map(q => q.rango ? PASADA * q.vel / q.rango : 1));
        for (const q of pista) q.vel /= freno;
        const RITMOS = [{ k: 0.5, t: 'Lento' }, { k: 1, t: 'Normal' }, { k: 2, t: 'Rápido' }];
        let ritmo = RITMOS.findIndex(r => r.k === ((ctx.est.prefs || {}).ritmo || 1)); if (ritmo < 0) ritmo = 1;
        // ¿Lo que avanza solo es un tiempo? Va en un solo sentido (no rebota) y se mide en tiempo o es un giro en grados.
        // Una magnitud que barre (v, f, n… con 'rebota', o un calor en kcal) no: pasaría por el valor pedido y le
        // regalaría la misión al alumno. Solo con reloj los cuadros de la animación comprueban la misión.
        const reloj = pista.every(q => q.modo !== 'rebota' && ['s', 'min', 'h', '°'].includes(q.c.unidad));
        let espera = 0;
        let corriendo = !reducido(), ultimo = 0, raf = 0, visible = true, pintado = 0;
        const el = z.querySelector(`[data-c="${autos[0].id}"]`);
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'te-play';
        el.appendChild(btn);
        const btnR = document.createElement('button');
        btnR.type = 'button'; btnR.className = 'te-ritmo';
        const rotR = () => { btnR.textContent = `Velocidad: ${RITMOS[ritmo].t}`; btnR.setAttribute('aria-label', `Velocidad de la animación: ${RITMOS[ritmo].t}. Toca para cambiarla.`); };
        btnR.onclick = () => { ritmo = (ritmo + 1) % RITMOS.length; ctx.est.prefs = Object.assign({}, ctx.est.prefs, { ritmo: RITMOS[ritmo].k }); ctx.guardar(); rotR(); };
        rotR(); el.appendChild(btnR);
        const IC_PAUSA = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor"/></svg>';
        const IC_SEGUIR = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor"/></svg>';
        const rotulo = () => { btn.innerHTML = corriendo ? `${IC_PAUSA}<span>Pausa</span>` : `${IC_SEGUIR}<span>Seguir</span>`; btn.setAttribute('aria-pressed', String(!corriendo)); if (lec) lec.setAttribute('aria-live', corriendo ? 'off' : 'polite'); };
        const cuadro = now => {
          raf = 0;
          if (!corriendo || !visible || document.hidden) { ultimo = 0; return; }
          let dt = ultimo ? Math.min(0.1, (now - ultimo) / 1000) : 0; ultimo = now;
          if (espera > 0) { espera -= dt; raf = requestAnimationFrame(cuadro); return; }
          dt *= RITMOS[ritmo].k;
          let tope = false;
          for (const q of pista) {
            const c = q.c;
            let v = vals[c.id] + q.dir * q.vel * dt;
            if (q.modo === 'rebota') {
              if (v > c.max) { v = c.max; q.dir = -1; tope = true; }
              if (v < c.min) { v = c.min; q.dir = 1; tope = true; }
            } else if (v > c.max) {
              // Primero se queda en el final (se ve cómo terminó); en la vuelta siguiente vuelve a empezar.
              if (vals[c.id] < c.max) { v = c.max; tope = true; } else v = c.min;
            }
            vals[c.id] = Math.round(v * 1e5) / 1e5;
          }
          if (tope) espera = ESPERA;
          if (now - pintado > 33) { pintado = now; deAnim = true; pintarJ(false, reloj); deAnim = false; }        // ~30 cuadros por segundo: alcanza y ahorra
          raf = requestAnimationFrame(cuadro);
        };
        const arrancar = () => { if (!raf && corriendo && visible && !document.hidden) raf = requestAnimationFrame(cuadro); };
        // Al pausar, cada valor animado queda en un paso de su control (pedido de la ronda 5): los retos y los casos
        // guardados ven un valor limpio, no uno intermedio como q = 4,73.
        const pausar = () => {
          if (!corriendo) return;
          corriendo = false;
          for (const q of pista) vals[q.c.id] = T.ajustar(q.c, vals[q.c.id]);
          rotulo(); pintarJ(false, reloj);
        };
        btn.onclick = () => { if (corriendo) pausar(); else { corriendo = true; rotulo(); arrancar(); } };
        const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => { visible = es.some(x => x.isIntersecting); arrancar(); }) : null;
        if (io) io.observe(f);
        const alVolver = () => arrancar();
        document.addEventListener('visibilitychange', alVolver);
        // Girar el 3D con el dedo pausa lo que gira solo (si el control lo pide con pausaAlGirar, o se llama «giro»).
        const alGirar = () => { if (pista.some(q => q.alGirar || q.c.id === 'giro')) pausar(); };
        f.addEventListener('kit3d:gira', alGirar);
        rotulo(); arrancar();
        anim = { ids: autos.map(c => c.id), id: autos[0].id, pausar, corre: () => corriendo,
          seguir() { if (!corriendo && !reducido()) { corriendo = true; rotulo(); arrancar(); } },
          destruir() { corriendo = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); document.removeEventListener('visibilitychange', alVolver); f.removeEventListener('kit3d:gira', alGirar); } };
      }
      const enInput = e => {
        const el = e.target.closest('[data-c]'); if (!el) return;
        if (anim && anim.ids.includes(el.dataset.c)) anim.pausar();
        const c = ctr.find(x => x.id === el.dataset.c);
        vals[c.id] = T.ajustar(c, +e.target.value); pintarJ(); tocar();
      };
      const enClick = e => {
        if (e.target.closest('.te-reinicio')) { Object.assign(vals, T.inicio(j)); pintarJ(); return; }
        const b = e.target.closest('button[data-paso],button[data-v]'); if (!b) return;
        const el = b.closest('[data-c]'); const c = ctr.find(x => x.id === el.dataset.c);
        if (anim && anim.ids.includes(c.id)) anim.pausar();
        vals[c.id] = c.opciones ? c.opciones.find(x => String(x.valor) === b.dataset.v).valor : T.ajustar(c, vals[c.id] + (+b.dataset.paso) * c.paso);
        pintarJ(); tocar();
      };
      z.addEventListener('input', enInput); z.addEventListener('click', enClick);
      if (typeof j.montar === 'function') j.montar(z.querySelector('.te-controles'), { valores: vals, pintar: v => { Object.assign(vals, v); pintarJ(); tocar(); } });
      pintarJ();
      return {
        probados: () => probados.size,
        aviso,
        valores: () => Object.assign({}, vals),
        fijar(v) { for (const c of ctr) if (v && v[c.id] !== undefined) vals[c.id] = T.ajustar(c, v[c.id]); pintarJ(); },
        destruir() {
          if (anim) anim.destruir();
          if (roFig) roFig.disconnect();
          if (slotC) { slotC.hidden = true; slotC.textContent = ''; }
          if (misEl && misEl.parentNode !== z) misEl.remove();
          f.removeEventListener('kit3d:arrastra', en3d);
          f.removeEventListener('pointerdown', abajo); f.removeEventListener('pointermove', mueve);
          f.removeEventListener('pointerup', arriba); f.removeEventListener('pointercancel', arriba);
          f.removeEventListener('touchstart', sinScroll); f.removeEventListener('click', enToque); f.classList.remove('con-manijas', 'arrastrando', 'sin-tocar');
          z.removeEventListener('input', enInput); z.removeEventListener('click', enClick);
          z.removeEventListener('pointerdown', varOn); z.removeEventListener('focusin', varOn); z.removeEventListener('pointerup', varOff);
          z.removeEventListener('pointercancel', varOff); z.removeEventListener('focusout', varOff);
          clearTimeout(tVar); if (raizJ) delete raizJ.dataset.var;
        },
      };
    }
    function control(c) {
      if (c.opciones) return `<div class="te-control te-opc" data-c="${esc(c.id)}" role="group" aria-label="${esc(c.etiqueta)}"><span class="te-etq">${esc(c.etiqueta)}</span>
        ${c.opciones.map(o => `<button type="button" class="te-ficha-op" data-v="${esc(o.valor)}" aria-pressed="false">${esc(o.texto)}</button>`).join('')}<span class="te-noactua" hidden>No cambia nada en este caso.</span></div>`;
      return `<div class="te-control${c.color ? ' con-color' : ''}" data-c="${esc(c.id)}"${c.color ? ` data-color="${esc(c.color)}" style="--cv:var(--${esc(c.color)})"` : ''}>
        <label class="te-etq" for="te-c-${esc(c.id)}">${c.color ? `<span class="var ${esc(c.color)}">${esc(c.etiqueta)}</span>` : esc(c.etiqueta)}</label>
        <button type="button" class="te-mm" data-paso="-1" aria-label="Menos ${esc(c.etiqueta)}">−</button>
        <input id="te-c-${esc(c.id)}" type="range" min="${c.min}" max="${c.max}" step="${c.paso}" value="${c.inicio}">
        <button type="button" class="te-mm" data-paso="1" aria-label="Más ${esc(c.etiqueta)}">+</button>
        <output for="te-c-${esc(c.id)}"></output><span class="te-noactua" hidden>No cambia nada en este caso.</span></div>`;
    }
    // Los símbolos de ángulo van pegados al número («60°», «45′», «100ᵍ»); las demás unidades, con su espacio («5 m»).
    // Declaración de función (no const): se llama al montar el juego, antes de que esta línea corra.
    function sepUnidad(u) { return /^[°′″ᵍᵐˢ]/.test(u) ? '' : ' '; }
    function valorControl(c, v) { return `${Kit.formatear(v, c.decimales === undefined ? 2 : c.decimales)}${c.unidad ? `${sepUnidad(c.unidad)}${esc(c.unidad)}` : ''}`; }
    function valorPlano(c, v) { return `${Kit.formatear(v, c.decimales === undefined ? 2 : c.decimales)}${c.unidad ? `${sepUnidad(c.unidad)}${c.unidad}` : ''}`; }

    // Botón de lupa de cada figura: amplía lo que se ve en ese momento.
    function conectarLupa(el) {
      el.addEventListener('click', e => {
        const b = e.target.closest('.te-zoom'); if (!b) return;
        const caja = b.closest('.te-figcaja'), f = caja && caja.querySelector('.te-fig');
        if (f && f._vivo && f._vivo.c.enVivo) { abrirLupaViva(f, b); return; }
        if (!f || !f.querySelector('svg')) return;
        abrirLupa(f.innerHTML, (f.querySelector('svg').getAttribute('aria-label') || ''), b);
      });
    }
    function conectarLupas(el) { conectarLupa(el); }
  }


  /*
   * Prueba de entrada del tema (decisión de Gerson, 14 nov): obligatoria antes de la teoría, los ejercicios y el
   * simulacro de cada unidad; el laboratorio queda libre. Una pregunta por idea, sacada de su «Ahora tú» con una semilla
   * propia (500 + k), sin retroalimentación y con «No sé». El resultado calibra la teoría: las ideas acertadas empiezan
   * por la regla. Se puede salir y volver: queda en est.temas[unidad].enCurso. Eventos: «tema-item» y «tema».
   */
  function entrada(ctx, u) {
    const { $app, esc } = ctx;
    const c = ctx.cat.cursos.find(x => x.unidades.some(y => y.id === u.id));
    $app.innerHTML = `<div class="card te-cargando" role="status">Preparando la prueba del tema…</div>`;
    const h = location.hash;
    cargarUnidad(u).then(def => { if (location.hash === h) pintarEntrada(ctx, c, u, def); },
      () => { if (location.hash === h) $app.innerHTML = `<div class="card"><h2>No se pudo abrir la prueba</h2><p>Revisa tu conexión y vuelve a intentarlo.</p><a class="btn morado" href="#/unidad/${esc(u.id)}">Volver al tema</a></div>`; });
  }

  function pintarEntrada(ctx, c, u, def) {
    const { $app, esc, est } = ctx;
    const T = window.Teoria, E = window.Ecuacion;
    est.temas = est.temas || {};
    const tm = est.temas[u.id] = est.temas[u.id] || {};
    const per = T.PERSONAJES[c.id] || { nombre: 'Tu compañero' };
    // Prueba del tema opcional, después de la teoría, y se puede volver a tomar (decisión de Gerson, 15 nov).
    //   El primer intento queda en tm.entrada (la medición y la calibración lo usan); los siguientes, en tm.intentos.
    //   Las preguntas del primero salen con las semillas 500 + k (las que revisa el validador); cada intento nuevo, con
    //   otras semillas de las 60 validadas, para que no se repitan. Retomar a medias no las cambia.
    tm.intentos = tm.intentos || [];
    const nIntento = tm.entrada ? tm.intentos.length + 1 : 0;
    const semilla = k => (nIntento ? (nIntento * 7 + k * 3) % 60 : 500 + k);
    const preguntas = def.ideas.map((idea, k) => {
      const caso = idea.ahoraTu.generar(semilla(k));
      return { idea, caso, ops: T.barajar(caso.opciones, 900 + k + nIntento * 31) };
    });
    const hechas = def.ideas.filter(i => ((((est.teoria || {})[u.id] || {}).ideas || {})[i.id] || {}).hecha).length;
    const en = tm.enCurso && tm.enCurso.intento === nIntento ? tm.enCurso : (tm.enCurso = { intento: nIntento, i: 0, resp: preguntas.map(() => null) });
    const t0 = Date.now();
    let tP = Date.now();
    const cab = ctx.cab('Prueba del tema');

    // Resultado del último intento, con «Volver a tomarla» (si no hay uno a medias).
    function resumen() {
      const ult = tm.intentos.length ? tm.intentos[tm.intentos.length - 1] : tm.entrada;
      $app.innerHTML = `${cab}<section class="card te-entrada">
        <span class="etq-p">Prueba del tema · ${tm.intentos.length + 1 === 1 ? '1 vez' : `${tm.intentos.length + 1} veces`}</span>
        <h2>La última vez: ${ult.aciertos} de ${ult.total} ideas</h2>
        <p class="sub">Cada vez salen otras preguntas. No es nota: sirve para ver qué ya tienes y qué conviene repasar.</p>
        <div class="acciones-prueba"><button type="button" class="btn morado" id="te-otra">Volver a tomarla</button>
          <a class="btn borde" href="#/unidad/${esc(u.id)}/teoria">Ir a la teoría</a></div></section>`;
      $app.querySelector('#te-otra').onclick = () => { intro(); };
    }
    function intro() {
      $app.innerHTML = `${cab}<section class="card te-entrada">
        <span class="etq-p">${nIntento ? 'Otra vez, con preguntas nuevas' : 'Comprueba lo que aprendiste'}</span>
        <h2>${preguntas.length} preguntas cortas, una por idea</h2>
        <ul class="temas-l"><li>Es opcional y no es nota: sirve para ver qué ya tienes y qué conviene repasar.</li>
          ${hechas < def.ideas.length && !nIntento ? '<li>Lo mejor es hacerla después de la teoría. Si la haces antes, lo que aciertes empieza directo en la regla.</li>' : ''}
          <li>Si no sabes, marca «No sé»: ayuda más que adivinar.</li>
          <li>Puedes salir y volver: se guarda donde quedaste.</li></ul>
        <div class="te-voz"><div class="mascota" data-mascota data-curso="${esc(c.id)}" aria-hidden="true"></div>
          <p class="te-dice"><b>${esc(per.nombre)}</b> <span>${esc((per.voces && per.voces.prediccion) || '')}</span></p></div>
        <div class="acciones-prueba"><button type="button" class="btn morado" id="te-empezar">${en.i || en.resp.some(Boolean) ? `Seguir en la pregunta ${en.i + 1}` : 'Empezar'}</button>
          <a class="btn borde" href="#/unidad/${esc(u.id)}/teoria">${hechas ? 'Volver a la teoría' : 'Primero la teoría'}</a></div></section>`;
      $app.querySelector('#te-empezar').onclick = () => { tP = Date.now(); pregunta(); };
    }
    function pregunta() {
      const q = preguntas[en.i], ultima = en.i === preguntas.length - 1;
      $app.innerHTML = `${cab}<section class="card te-entrada">
        <div class="ex-puntos" aria-hidden="true">${preguntas.map((_, k) => `<span class="${k === en.i ? 'aqui' : ''}${en.resp[k] ? ' resp' : ''}"></span>`).join('')}</div>
        <div class="etq-p">Pregunta ${en.i + 1} de ${preguntas.length} · ${esc(q.idea.titulo)}</div>
        ${q.caso.dibujo ? `<figure class="te-fig kit-figura">${window.Kit.piezas[q.caso.dibujo.pieza || q.idea.ahoraTu.pieza || q.idea.pieza].dibujar(q.caso.dibujo.datos, q.caso.dibujo.estado || {})}</figure>` : ''}
        <h3 class="te-preg">${E.html(q.caso.pregunta)}</h3>${datosHTML(window.Ecuacion, q.caso.datos)}
        <div class="alts" role="radiogroup" aria-label="Opciones">${q.ops.map((o, k) => `<button type="button" class="alt${en.resp[en.i] === o.id ? ' on' : ''}" role="radio" aria-checked="${en.resp[en.i] === o.id}" data-op="${esc(o.id)}"><span class="letra">${'ABCDE'[k]}</span><span>${E.html(o.texto)}</span></button>`).join('')}
          <button type="button" class="alt nose${en.resp[en.i] === 'nose' ? ' on' : ''}" data-op="nose">No sé</button></div>
        <p class="te-aviso" role="alert"></p>
        <div class="ex-nav"><button type="button" class="btn borde" id="te-ant"${en.i ? '' : ' style="visibility:hidden"'}>‹ Anterior</button>
          <button type="button" class="btn morado" id="te-sig">${ultima ? 'Terminar' : 'Siguiente ›'}</button></div></section>`;
      $app.querySelector('.alts').onclick = e => {
        const b = e.target.closest('.alt'); if (!b) return;
        en.resp[en.i] = b.dataset.op; ctx.guardar();
        $app.querySelectorAll('.alt').forEach(x => { const on = x === b; x.classList.toggle('on', on); if (x.getAttribute('role') === 'radio') x.setAttribute('aria-checked', String(on)); });
        $app.querySelector('.te-aviso').textContent = '';
      };
      $app.querySelector('#te-ant').onclick = () => { en.i--; ctx.guardar(); window.scrollTo(0, 0); pregunta(); };
      $app.querySelector('#te-sig').onclick = () => {
        if (!en.resp[en.i]) { $app.querySelector('.te-aviso').textContent = 'Elige una opción o «No sé».'; return; }
        if (ultima) return terminar();
        en.i++; ctx.guardar(); window.scrollTo(0, 0); pregunta();
      };
    }
    function terminar() {
      const sabidas = [], filas = [];
      let aciertos = 0, nose = 0;
      preguntas.forEach((q, k) => {
        const r = en.resp[k], o = q.ops.find(x => x.id === r), bien = !!(o && o.correcta);
        if (bien) { aciertos++; sabidas.push(q.idea.id); }
        if (r === 'nose') nose++;
        filas.push({ idea: q.idea.id, opcion: r, correcta: bien, error: (o && !bien && o.error) || null });
      });
      // Primero se guarda el resultado y después se registran los eventos: si se corta entre los dos, no se duplica.
      const expuesto = !!((est.vistas || {})[u.id] || ((est.teoria || {})[u.id] || {}).lab || hechas);
      const r = { fecha: new Date().toLocaleDateString('en-CA'), aciertos, total: preguntas.length, nose, sabidas, expuesto, ideasHechas: hechas };
      if (nIntento) tm.intentos.push(r); else tm.entrada = r;
      delete tm.enCurso; ctx.guardar();
      // fase: «entrada» el primer intento (como antes) y «repetida» los siguientes, para no mezclarlos en la medición.
      const fase = nIntento ? 'repetida' : 'entrada';
      filas.forEach(f => ctx.registrar(Object.assign({ tipo: 'tema-item', fase, unidad: u.id, intento: nIntento }, f)));
      ctx.registrar({ tipo: 'tema', fase, unidad: u.id, aciertos, total: preguntas.length, nose, expuesto, ideasHechas: hechas, intento: nIntento, ms: Date.now() - t0 });
      $app.innerHTML = `${cab}<section class="card te-entrada">
        <span class="etq-p">Prueba del tema lista</span>
        <h2>${aciertos} de ${preguntas.length} ideas ya las tienes</h2>
        <ul class="te-calib">${def.ideas.map(i => `<li class="${sabidas.includes(i.id) ? 'si' : 'no'}"><span aria-hidden="true">${sabidas.includes(i.id) ? '✓' : '○'}</span> ${esc(i.titulo)} <span class="sub">${sabidas.includes(i.id) ? 'la tienes' : 'conviene repasarla'}</span></li>`).join('')}</ul>
        ${aciertos / preguntas.length >= ((window.Mapa && Mapa.APRUEBA) || 0.8) - 1e-9 ? `<p class="te-abre">Con este resultado, este tema ya abre lo que sigue en el mapa del curso.</p>` : ''}
        <div class="acciones-prueba"><a class="btn morado" href="#/unidad/${esc(u.id)}/teoria">${hechas >= def.ideas.length ? 'Repasar la teoría' : 'Ir a la teoría'}</a>
          <a class="btn borde" href="#/curso/${esc(c.id)}">Ver el mapa del curso</a>
          <a class="btn borde" href="#/unidad/${esc(u.id)}">Volver al tema</a></div></section>`;
    }
    if ((tm.entrada || tm.intentos.length) && !(tm.enCurso && (tm.enCurso.i || tm.enCurso.resp.some(Boolean)))) resumen(); else intro();
  }

  // En Node (pruebas) solo sale lo que no toca el DOM.
  if (typeof module === 'object' && module.exports) module.exports = { avisoJuego, partirLargas, trozosTermino, mundoHTML, mundoFbHTML };
  else window.Teoria = Object.assign(window.Teoria || {}, { vista, entrada, avisoJuego, partirLargas, trozosTermino });
})();
