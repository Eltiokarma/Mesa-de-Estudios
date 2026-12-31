/*
 * Arranque de la vista privada (herramientas/sala3d/vista.py): la app tal cual, servida desde paquetes JSON.
 * La página privada no conoce «/app/…» ni «/nucleo/…», así que los scripts, estilos y datos salen de esos paquetes y las
 * imágenes, de archivos al lado de index.html. No hay servidor ni service worker: el avance queda en ese navegador.
 */
(() => {
  const RAIZ = window.VISTA_RAIZ || '', IX = window.VISTA_INDICE || { paquetes: [], donde: {}, arranque: [] }, paquetes = {}, textos = {};
  const ABS = new URL(RAIZ || '.', document.baseURI).href;
  const clave = u => {
    u = String(u).split('#')[0].split('?')[0]; if (u.startsWith(ABS)) u = u.slice(ABS.length);
    if (/^(https?|data|blob):/.test(u)) return null;
    return u[0] === '/' ? u.slice(1) : /^(app|nucleo|contenido|plantillas)\//.test(u) ? u : 'app/' + u;
  };
  const real = k => RAIZ + k;
  const paquete = p => paquetes[p] || (paquetes[p] = pedir(real(`paquetes/${p}.json`)).then(r => { if (!r.ok) throw new Error(p); return r.json(); })
    .then(d => Object.assign(textos, d)).catch(e => { delete paquetes[p]; throw e; }));
  const pedir = window.fetch.bind(window);
  const elegir = k => { const l = (IX.donde[k] || []).map(i => IX.paquetes[i]); if (!l.length) return null;
    return l.find(p => paquetes[p]) || l.find(p => p === IX.unidad[(/unidad\/([^/]+)/.exec(location.hash) || [])[1]]) || l[0]; };
  // VISTA_SUELTO: para mirar una rama sin empaquetarla, cada archivo se pide suelto a VISTA_RAIZ.
  const texto = async k => { if (k in textos) return textos[k];
    if (window.VISTA_SUELTO) { const r = await pedir(real(k)); if (!r.ok) throw new Error(k); return (textos[k] = await r.text()); } const p = elegir(k); if (!p) throw new Error('No está en la vista: ' + k); await paquete(p); return textos[k]; };

  // Memoria: si el marco no deja guardar, se usa una en memoria.
  for (const n of ['localStorage', 'sessionStorage']) {
    let bien = !window.VISTA_SIN_GUARDAR; if (bien) try { window[n].setItem('__v', '1'); window[n].removeItem('__v'); } catch { bien = false; }
    if (bien) continue;
    const d = new Map();
    Object.defineProperty(window, n, { configurable: true, value: { getItem: k => (d.has(k) ? d.get(k) : null), setItem: (k, v) => { d.set(k, String(v)); }, removeItem: k => { d.delete(k); }, clear: () => d.clear(), key: i => [...d.keys()][i] ?? null, get length() { return d.size; } } });
  }
  const fecha = d => { const x = new Date(Date.now() - d * 864e5); return x.toLocaleDateString('en-CA'); };
  if (!localStorage.getItem('lab-v1')) localStorage.setItem('lab-v1', JSON.stringify(Object.assign({ nombre: 'Prueba', uni: 'unmsm', grado: '5', alumno: 'prueba', vistas: {}, dias: [fecha(1), fecha(0)],
    marcadas: { 'fisica.magnitudes-y-vectores': fecha(4), 'fisica.vectores': fecha(3) }, ultima: { hash: '#/unidad/fisica.movimiento-rectilineo/teoria', fecha: fecha(0) }, prefs: { sala: true }, practica: {}, pruebas: {} }, window.VISTA_EST)));

  // Scripts y estilos: el texto del paquete entra como código en línea, en el orden en que se pidieron.
  let cola = Promise.resolve();
  const src = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src'), href = Object.getOwnPropertyDescriptor(HTMLLinkElement.prototype, 'href'), isrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLScriptElement.prototype, 'src', { configurable: true, get() { return this.dataset.r ? ABS + clave(this.dataset.r) : src.get.call(this); }, set(u) {
    const k = clave(u); if (!k) { src.set.call(this, u); return; }
    this.dataset.r = u; const avisar = t => setTimeout(() => this.dispatchEvent(new Event(t)));
    cola = cola.then(() => texto(k)).then(t => { this.text = t + `\n//# sourceURL=${k}`; avisar('load'); }).catch(() => avisar('error'));
  } });
  Object.defineProperty(HTMLLinkElement.prototype, 'href', { configurable: true, get() { return this.dataset.r || href.get.call(this); }, set(u) {
    const k = clave(u); if (k && this.rel === 'preload') { this.dataset.r = u; if (/\.webp$/.test(k)) href.set.call(this, real(k)); else texto(k).catch(() => { /* se pedirá cuando haga falta */ }); return; }
    if (!k || !/\.css$/.test(k)) { href.set.call(this, u); return; }
    this.dataset.r = u; const dir = k.replace(/[^/]*$/, '');
    texto(k).then(t => { const s = document.createElement('style'); s.dataset.de = k; s.textContent = t.replace(/url\((?!["']?(?:data:|#|\/))/g, `url(${real(dir)}`); document.head.appendChild(s); setTimeout(() => this.dispatchEvent(new Event('load'))); })
      .catch(() => setTimeout(() => this.dispatchEvent(new Event('error'))));
  } });
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, get() { return isrc.get.call(this); }, set(u) { const k = clave(u); isrc.set.call(this, k ? real(k) : u); } });
  window.fetch = async (u, o) => {
    const k = typeof u === 'string' ? clave(u) : null; if (!k) return pedir(u, o);
    try { const t = await texto(k); return new Response(t.startsWith('base64,') ? Uint8Array.from(atob(t.slice(7)), c => c.charCodeAt(0)) : t, { status: 200 }); } catch { return IX.donde[k] ? Promise.reject(new TypeError('sin red')) : new Response('', { status: 404 }); }
  };
  window.confirm = () => false; window.Sala = { BASE: real('app/sala/') }; window.MESA_API = '';
  // La página que la muestra puede cambiar data-theme: con la sala encendida, el tema es el claro.
  new MutationObserver(() => { const h = document.documentElement; if (h.dataset.interfaz === 'sala' && h.dataset.theme !== 'light') h.dataset.theme = 'light'; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const avisar = t => { let a = document.getElementById('vista-aviso'); if (!a) { a = document.createElement('p'); a.id = 'vista-aviso'; a.setAttribute('role', 'status'); document.body.appendChild(a); } a.textContent = t; a.hidden = false; clearTimeout(a.t); a.t = setTimeout(() => { a.hidden = true; }, 5000); };
  window.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a[href]'); if (!a || ev.defaultPrevented) return; const h = a.getAttribute('href');
    if (h[0] === '#') { if (RAIZ) { ev.preventDefault(); location.hash = h; } } else if (h[0] === '/') { ev.preventDefault(); avisar('Esta escena antigua no va en la vista privada.'); }
  });
  window.vistaErrores = []; addEventListener('error', e => vistaErrores.push(`${e.message} ${e.filename}:${e.lineno}`)); addEventListener('unhandledrejection', e => vistaErrores.push(String(e.reason)));

  (async () => {
    const p = document.getElementById('app');
    try { if (!window.VISTA_SUELTO) await paquete('base'); } catch { p.innerHTML = '<p class="vista-carga" role="alert">No se pudo cargar. Vuelve a abrir la página.</p>'; return; }
    for (const u of IX.arranque) { const s = document.createElement('script'); s.src = u; document.head.appendChild(s); }
    // Para recorrerla toda, en la vista privada ningún tema está cerrado (en la app sí se abren uno tras otro).
    cola = cola.then(() => { const M = window.Mapa, armar = M.armar; M.armar = (...a) => { const m = armar(...a); m.ramas.forEach(r => r.pisos.flat().forEach(n => { n.abierta = true; })); return m; }; M.abierta = () => ({ abierta: true, faltan: [] }); });
  })();
})();
