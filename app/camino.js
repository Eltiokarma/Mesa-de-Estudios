// «Ver el camino» (docs/ver-el-camino.md): practicar las decisiones que van antes de la cuenta. La lógica, el dibujo y
// el validador viven en nucleo/camino.js; aquí solo la pantalla.
//   #/camino/<curso>.<unidad>   ocho casos de una unidad
//   #/camino/<curso>            casos mezclados de las unidades del curso que ya practicó
// Cada familia nueva abre con «Mira»: el alumno traza paso a paso y puede pedir otra figura. Recién después se le
// pregunta (regla 3). Con dos casos seguidos sin fallar, la familia pasa a modo rápido: solo la primera decisión.
// Se registra un 'camino-item' por caso y un 'camino' al terminar.
(function () {
'use strict';
const cargadas = {};
const letra = k => 'ABCD'[k];
const suave = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
// Cada repintado borra el botón que tenía el foco. Se lleva a lo nuevo (sin mover la página) para que el teclado siga
// desde ahí y el lector de pantalla lo lea.
const enfocar = e => { if (!e) return; if (!e.matches('button, a')) e.tabIndex = -1; e.focus({ preventScroll: true }); };
// Trae un elemento a la vista entre el dibujo fijo de arriba y la barra de abajo: sin el margen, «a la vista» incluye
// quedar debajo del dibujo (pasa en pantallas bajas, de 568 px).
const aLaVista = e => { const l = document.querySelector('.cm-lienzo'); e.style.scrollMarginTop = `${(l ? l.offsetHeight : 0) + 20}px`; e.scrollIntoView({ behavior: suave(), block: 'nearest' }); };
const FRENO = 600; // ms entre un paso del «Mira» y el siguiente: tres toques seguidos no lo pasan sin mirar

// En la sala el historial lo ordena la cáscara (SalaApp.cambiar); en la interfaz de siempre se reemplaza la entrada.
const pasarA = h => (document.documentElement.dataset.interfaz === 'sala' && window.SalaApp ? SalaApp.cambiar(h) : location.replace(h));
async function vista(ctx, arg) {
  const { $app, cat, est, esc, guardar, registrar, marcarDia, script } = ctx, abierta = ctx.abierta || (() => true);
  const K = window.Camino, Ec = window.Ecuacion;
  const [idCurso, slug] = arg.split('.');
  const c = cat.cursos.find(x => x.id === idCurso);
  // Sin camino: se reemplaza la entrada del historial, para que «atrás» no vuelva a caer aquí. Un tema con candado
  // no se abre escribiendo la dirección: va a su página, que dice qué lo abre; la mezcla solo usa temas abiertos.
  const conCamino = c ? c.unidades.filter(u => u.camino && (!slug || u.id === arg)) : [];
  if (!conCamino.length) { pasarA('#/cursos'); return; }
  const unidades = conCamino.filter(u => abierta(u.id));
  if (!unidades.length) { pasarA(slug ? `#/unidad/${arg}` : `#/curso/${idCurso}`); return; }
  const nombreU = id => (c.unidades.find(u => u.id === id) || {}).nombre || '';
  const volver = slug ? `#/unidad/${esc(arg)}/ejercicios` : `#/curso/${esc(idCurso)}`;
  const cab = `<a class="volver" href="${volver}" aria-label="Volver">‹</a><p class="sub">${esc(slug ? `${c.nombre} · ${nombreU(arg)}` : c.nombre)}</p><h1>Ver el camino</h1>`;
  const h = location.hash;
  $app.innerHTML = `${cab}<p class="vacio">Cargando…</p>`;
  const def = async u => cargadas[u.id] || (cargadas[u.id] = script(u.camino).then(() => window.Caminos[u.id]));
  // Mezcla del curso: solo las unidades donde ya miró alguna familia; si no hay ninguna, la primera del curso.
  const empezadas = unidades.filter(u => Object.values((est.camino || {})[u.id] || {}).some(f => f.mirada));
  const pedidas = slug ? unidades : empezadas.length ? empezadas : unidades.slice(0, 1);
  let defs;
  try { defs = await Promise.all(pedidas.map(def)); } catch (e) { pedidas.forEach(u => delete cargadas[u.id]);
    if (location.hash === h) $app.querySelector('.vacio').textContent = 'No se pudo cargar esta práctica. Ábrela una vez con internet para tenerla sin conexión.'; return; }
  if (location.hash !== h) return;
  const todas = defs.flatMap(d => d.familias.map(fam => ({ unidad: d.unidad, fam })));
  const lista = slug || !empezadas.length ? todas : todas.filter(x => { const f = K.leer(est, x.unidad, x.fam.id); return f && f.mirada; });
  const hoy = new Date().toLocaleDateString('en-CA');
  est.caminoN = (est.caminoN || 0) + 1; guardar();
  const items = K.sesion(lista, est, window.Azar.crear(`${est.alumno}-camino-${est.caminoN}`), hoy);
  const t0 = Date.now(), claves = new Set(), falladas = new Map();
  let i = 0, limpios = 0, serie = 0;

  // Un caso de la familia que no haya salido en esta sesión.
  const nuevoCaso = it => { let k; for (let n = 0; n < 12; n++) { k = K.armar(it.fam, `${est.alumno}-${est.caminoN}-${serie++}`); if (!claves.has(it.fam.id + k.clave)) break; } claves.add(it.fam.id + k.clave); return k; };
  // El total es el de la sesión (ocho). Una idea que vuelve tras fallar va aparte, como «Otra vez», y no lo mueve.
  const propios = () => items.filter(x => !x.vuelve), numero = it => propios().indexOf(it) + 1;
  const puntos = () => { const n = items.slice(0, i + 1).filter(x => !x.vuelve).length, v = items[i].vuelve;
    return `<div class="ex-puntos" aria-hidden="true">${propios().map((_, k) => `<span class="${k === n - 1 && !v ? 'aqui' : ''}${k < n - (v ? 0 : 1) ? ' resp' : ''}"></span>`).join('')}</div>`; };
  const opcion = o => (o.ec ? `<span class="cm-op-ec">${K.expr(o.ec)}</span>` : `<span>${esc(o.texto)}</span>`);
  const dicho = (p, o) => `<span class="cm-que">${esc(p.pregunta)}</span>${opcion(o)}`;
  const regla = fam => (fam.regla ? `<p class="cm-regla">${K.expr(fam.regla)}</p>` : '');
  const senal = fam => `<div class="cm-senal"><p class="cm-senal-et">La señal</p><p>${esc(fam.senal)}</p>${regla(fam)}</div>`;
  const cierre = k => `<p class="cm-cierre">${esc(k.cierre.texto)}</p>${k.cierre.ec ? `<p class="cm-cuenta">${K.expr(k.cierre.ec)}</p>` : ''}`;

  function seguir() { if (i >= items.length) return fin(); const it = items[i]; return it.mira ? mira(it) : caso(it); }

  // ---- «Mira»: el alumno avanza el camino con su dedo y puede pedir otra figura las veces que quiera ----
  function mira(it) {
    let k = nuevoCaso(it), paso = 0, vio = false;
    const geo = !!k.figura;
    $app.innerHTML = `${cab}<article class="card practica cm" style="margin-top:16px"><div class="etq-p">Una idea nueva</div>
      <h2 class="cm-nombre">${esc(it.fam.nombre)}</h2><p class="enun" id="cm-pide"></p><div id="cm-lienzo" class="cm-lienzo"></div>
      <div id="cm-dice" role="status"></div>
      <div class="cm-acc"><button type="button" class="btn borde" id="cm-otra">${geo ? 'Otra figura' : 'Otra expresión'}</button><button type="button" class="btn morado" id="cm-paso"></button></div>
      <button type="button" class="btn morado ancho" id="cm-listo" hidden>Ahora tú</button></article>`;
    const $ = s => $app.querySelector(s);
    const pintar = () => {
      const fin = paso === k.pasos.length, p = paso ? k.pasos[paso - 1] : null, o = p && p.opciones.find(x => x.bien);
      $('#cm-pide').textContent = k.pide; $('#cm-lienzo').innerHTML = K.lienzo(k, paso);
      $('#cm-dice').innerHTML = p ? `<p class="cm-paso-dice"><span class="cm-n">${paso}</span><span>${dicho(p, o)}</span></p>${fin ? cierre(k) + senal(it.fam) : ''}` : '';
      $('#cm-paso').textContent = fin ? 'Volver a ver' : paso ? 'Siguiente paso' : geo ? 'Ver el primer paso' : 'Ver qué trozo mirar';
      $('#cm-paso').className = `btn ${fin ? 'borde' : 'morado'}`; if (fin) vio = true; $('#cm-listo').hidden = !vio;
    };
    let tPaso = 0;
    $('#cm-paso').onclick = () => { const fin = paso === k.pasos.length; if (!fin && paso && Date.now() - tPaso < FRENO) return; tPaso = Date.now(); paso = fin ? 0 : paso + 1; pintar(); };
    $('#cm-otra').onclick = () => { k = nuevoCaso(it); paso = 0; pintar(); };
    $('#cm-listo').onclick = () => { K.ficha(est, it.unidad, it.fam.id).mirada = true; guardar(); caso(it, true); };
    pintar(); window.scrollTo(0, 0); enfocar($('.cm-nombre'));
  }

  // ---- Un caso: las decisiones una por una ----
  // trasMira: el caso que sigue pegado al «Mira» de su familia (no suma a la racha: nucleo/camino.js, anotar).
  function caso(it, trasMira = false) {
    const k = nuevoCaso(it), rapido = K.dominada(K.leer(est, it.unidad, it.fam.id)) && k.pasos.length > 1;
    const total = rapido ? 1 : k.pasos.length, tCaso = Date.now(), fallos = [];
    $app.innerHTML = `${cab}${puntos()}<article class="card practica cm"><div class="etq-p">${it.vuelve ? 'Otra vez' : `Caso ${numero(it)} de ${propios().length}`}${rapido ? ' · solo la primera decisión' : ''}</div>
      <p class="enun">${esc(k.pide)}</p><div id="cm-lienzo" class="cm-lienzo"></div><div id="cm-hechos"></div><div id="cm-pregunta"></div><div id="cm-fin" role="status"></div></article>`;
    const $ = s => $app.querySelector(s);
    const pintar = (hechos, prueba) => { $('#cm-lienzo').innerHTML = K.lienzo(k, hechos, prueba);
      const d = $('#cm-lienzo [data-marca]'); if (d) d.querySelectorAll('.ec-marca').forEach(m => m.classList.toggle('on', m.dataset.m === d.dataset.marca)); };
    let paso = 0;
    function preguntar() {
      const p = k.pasos[paso], conVista = p.opciones.some(o => o.dibuja) || new Set(p.opciones.map(o => o.marca)).size > 1, tP = Date.now(), malas = new Set(); let elegida = null;
      window.CaminoVista.paso = p; // para las capturas (herramientas/camino/ver-camino.js)
      pintar(paso);
      $('#cm-pregunta').innerHTML = `<p class="preg">${esc(p.pregunta)}</p><div class="alts" role="group" aria-label="Opciones">${p.opciones.map((o, j) =>
        `<button type="button" class="alt" data-j="${j}"${conVista ? ' aria-pressed="false"' : ''}><span class="letra">${letra(j)}</span>${opcion(o)}</button>`).join('')}
        <button type="button" class="alt nose" data-nose="1">No lo veo</button></div>
        ${conVista ? `<button type="button" class="btn morado ancho" id="cm-ok" disabled>${p.opciones.some(o => (o.dibuja || []).some(e => e.seg || e.recta || e.circ || e.arco)) ? 'Trazar esto' : 'Elegir esto'}</button>` : ''}`;
      const resolver = (o, nose) => {
        if (nose || !o.bien) {
          fallos.push({ paso, opcion: nose ? '' : o.texto || Ec.texto(o.ec) });
          if (!nose && malas.size < p.opciones.length - 2) { // una oportunidad más, con el porqué delante
            const j = p.opciones.indexOf(o); malas.add(j); const b = $(`.alt[data-j="${j}"]`); b.disabled = true; b.classList.remove('elegida'); b.classList.add('mal');
            b.insertAdjacentHTML('afterend', `<p class="cm-porque" role="status">${esc(o.porque)}</p>`); elegida = null; if ($('#cm-ok')) $('#cm-ok').disabled = true;
            pintar(paso); // el trazo rechazado sale del dibujo
            aLaVista(b.nextElementSibling); enfocar(b.nextElementSibling); return;
          }
        }
        // El ✓ verde es solo para el paso que salió a la primera; con un tropiezo antes, queda su número.
        const bien = p.opciones.find(x => x.bien), porque = !nose && !o.bien ? o.porque : '', deUna = o === bien && !malas.size;
        $('#cm-hechos').insertAdjacentHTML('beforeend', `${porque ? `<p class="cm-porque">${esc(porque)}</p>` : ''}<p class="cm-paso-dice${deUna ? ' ok' : ''}"><span class="cm-n">${deUna ? '✓' : paso + 1}</span><span>${dicho(p, bien)}</span></p>`);
        paso++; if (paso < total) preguntar(); else terminar();
      };
      $app.querySelectorAll('#cm-pregunta .alt').forEach(b => b.onclick = () => {
        if (b.disabled || Date.now() - tP < 350) return;
        if (b.dataset.nose) return resolver({}, true);
        const o = p.opciones[+b.dataset.j]; if (!conVista) return resolver(o, false);
        elegida = o; pintar(paso, o);
        // En una columna (celular) el botón va pegado a la opción elegida; en dos (computadora), debajo de todas, para
        // que ninguna opción cambie de sitio bajo el puntero.
        const ops = [...$app.querySelectorAll('#cm-pregunta .alt[data-j]')], dos = getComputedStyle(b.parentElement).gridTemplateColumns.split(' ').length > 1;
        (dos ? ops[ops.length - 1] : b).after($('#cm-ok')); $('#cm-ok').disabled = false;
        aLaVista($('#cm-ok')); // si no, en el celular queda bajo la barra de abajo
        $app.querySelectorAll('#cm-pregunta .alt[data-j]').forEach(x => { x.classList.toggle('elegida', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      });
      if ($('#cm-ok')) $('#cm-ok').onclick = () => { if (elegida) resolver(elegida, false); };
      enfocar($(paso ? '#cm-pregunta .preg' : '.cm .enun'));
    }
    function terminar() {
      const limpio = !fallos.length; if (limpio) limpios++;
      const f = K.anotar(est, it.unidad, it.fam.id, limpio, hoy, !trasMira);
      if (!limpio) { falladas.set(it.fam.id, it.fam); // vuelve en esta misma sesión, dos casos después y sin quedar pegada a sí misma
        const ya = items.filter(x => x.vuelve).length; if (ya < 3 && !it.vuelve) items.splice(K.lugarDeVuelta(items, i, it.fam.id), 0, { ...it, mira: false, vuelve: true }); }
      const ultimo = i === items.length - 1;
      guardar(); marcarDia();
      registrar({ tipo: 'camino-item', curso: idCurso, unidad: it.unidad, familia: it.fam.id, problema: k.clave, correcta: limpio, rapido, fallos: fallos.map(x => `${x.paso + 1}:${x.opcion || 'no lo ve'}`).join(' | '), ms: Date.now() - tCaso });
      pintar(k.pasos.length); $('#cm-pregunta').innerHTML = '';
      if (rapido) $('#cm-hechos').insertAdjacentHTML('beforeend', k.pasos.slice(1).map((p, j) => `<p class="cm-paso-dice"><span class="cm-n">${j + 2}</span><span>${dicho(p, p.opciones.find(o => o.bien))}</span></p>`).join(''));
      $('#cm-fin').innerHTML = `${cierre(k)}${limpio ? '' : senal(it.fam)}
        <p class="sub">${limpio ? (K.dominada(f) ? `«${esc(it.fam.nombre)}»: ya la ves sola.` : `Viste el camino de «${esc(it.fam.nombre)}» sin fallar.`) : items.slice(i + 1).some(x => x.fam.id === it.fam.id) ? 'Te va a salir otro parecido en un momento.' : 'Te va a salir otro parecido la próxima vez.'}</p>
        <button type="button" class="btn morado ancho" id="cm-sig">${ultimo ? 'Terminar' : 'Siguiente'}</button>`;
      $('#cm-sig').onclick = () => { i++; seguir(); };
      $('#cm-lienzo').scrollIntoView({ behavior: suave(), block: 'nearest' }); enfocar($('#cm-sig'));
    }
    preguntar(); window.scrollTo(0, 0);
  }

  function fin() {
    registrar({ tipo: 'camino', curso: idCurso, unidad: slug ? arg : '', aciertos: limpios, total: items.length, ms: Date.now() - t0 });
    const estado = x => { const f = K.leer(est, x.unidad, x.fam.id); return !f || !f.mirada ? ['', 'Falta verla'] : K.dominada(f) ? ['ok', 'Ya la ves'] : ['va', 'En práctica']; };
    // En la mezcla del curso solo salen las ideas de esta sesión: todas juntas serían casi cien.
    const vistas = slug ? lista : lista.filter(x => items.some(i => i.unidad === x.unidad && i.fam.id === x.fam.id));
    const filas = vistas.map(x => { const [k, t] = estado(x); return `<li class="${k}"><span>${esc(x.fam.nombre)}</span><b>${t}</b></li>`; }).join('');
    $app.innerHTML = `${cab}<div class="card ex-nota cm-nota" style="margin-top:16px"><div class="n">${limpios}<span> de ${items.length}</span></div><div class="l">caminos vistos sin fallar</div></div>
      ${falladas.size ? `<h2>Para mirar otra vez</h2>${[...falladas.values()].map(f => `<div class="card cm-otra-vez"><b>${esc(f.nombre)}</b>${senal(f)}</div>`).join('')}` : ''}
      <h2>Tus ideas</h2><ul class="card cm-lista">${filas}</ul>
      <div class="acciones-prueba"><button type="button" class="btn morado" id="cm-mas">Otros ocho casos</button><a class="btn borde" href="${volver}">Volver</a></div>`;
    $app.querySelector('#cm-mas').onclick = () => vista(ctx, arg); window.scrollTo(0, 0); enfocar($app.querySelector('.cm-nota'));
  }
  seguir();
}

// Teclado (laboratorio): A–D o 1–4 eligen; Enter confirma o sigue; 0 o N, «No lo veo».
document.addEventListener('keydown', e => {
  if (!location.hash.startsWith('#/camino') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest && e.target.closest('input, textarea, select')) return;
  const k = e.key.toUpperCase(), q = s => document.querySelector(s); let b = null;
  if (/^[A-D]$/.test(k) || /^[1-4]$/.test(k)) b = q(`#cm-pregunta .alt[data-j="${/^[A-D]$/.test(k) ? 'ABCD'.indexOf(k) : +k - 1}"]:not(:disabled)`);
  else if (k === '0' || k === 'N') b = q('#cm-pregunta .alt.nose');
  else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button:not(.alt), a'))) b = q('#cm-ok:not(:disabled)') || q('#cm-sig') || q('#cm-listo:not([hidden])');
  if (b) { e.preventDefault(); b.click(); }
});

window.CaminoVista = { vista };
})();
