// Service worker: deja la app y las escenas guardadas en el celular para usarlas sin internet.
//
// Qué guarda: la cáscara (CASCARA: la app, sus estilos, sus scripts, el núcleo, los íconos y los dos JSON de datos)
// y los archivos de cada plantilla que lista el catálogo (en lectura, el banco entero).
//
// Cómo responde: desde lo guardado y, a la vez, pide el archivo a la red y guarda la respuesta para la próxima vez
// (stale-while-revalidate). Así una plantilla que cambió se renueva sola la primera vez que se abre con internet,
// sin subir VERSION; el alumno ve el cambio en la visita siguiente. Las entradas se guardan sin la parte «?…»
// de la dirección (la escena se abre con ?desde=app): una sola copia por archivo, la que se sirve.
// Con ETag o Last-Modified en el servidor, esa revalidación es un 304 de pocos bytes.
//
// Al subir VERSION (hay que hacerlo cuando cambia la cáscara), la instalación arma la caché nueva así:
//   1. La cáscara se baja SIEMPRE de nuevo (cache: 'no-cache', revalida aunque el navegador la tenga en su caché HTTP).
//   2. Cada archivo de plantilla que ya estaba en la caché anterior (mismo URL) se COPIA de ahí, sin red.
//   3. Solo se bajan los archivos de plantilla que no estaban (plantillas o archivos nuevos).
//   Al activarse se borran las cachés anteriores. Los archivos copiados se siguen renovando por stale-while-revalidate.
// Antes cada VERSION nueva volvía a bajar todo (218 archivos, 8 MB sin comprimir); ahora, la cáscara y lo nuevo.
const VERSION = 'v393';
const CACHE = `lab-${VERSION}`;
const CASCARA = ['/app/', '/app/index.html', '/app/estilos.css', '/app/config.js', '/app/app.js', '/app/manifest.webmanifest',
  '/app/vendor/three/three-mesa.min.js', '/app/practica.js', '/app/repaso.js', '/app/camino.js', '/app/prueba.js', '/app/lectura.js', '/app/teoria.js', '/app/apertura.js', '/app/pizarra/indice.js', '/app/sala/sala.js', '/app/sala/salones.js', '/app/sala/aula.js', '/app/sala/aula-modulo.js', '/app/sala/cascara.js', '/app/sala/mesa3d-sala.js', '/app/sala/mesa3d-luz.js', '/app/sala/mesa3d-controles.js', '/app/sala/mesa3d.js', '/app/sala/mesa3d.css', '/app/sala/holo.js', '/app/sala/holo-escenas.js', '/app/sala/holo-taller.js', '/app/sala/holo-objetos.js', '/app/sala/holo-sala.js', '/app/sala/holo-cuento.js', '/app/sala/estaciones.js', '/app/sala/estaciones.css', '/app/sala/holo.css', '/app/sala/sala.css', '/app/sala/fuentes/Archivo-400.woff2', '/app/sala/fuentes/Archivo-700.woff2', '/nucleo/ecuacion.js', '/nucleo/glosario.js', '/nucleo/teoria.js', '/app/ilustraciones.js', '/app/dibujos/comun.js', '/app/dibujos/trigonometria.js', '/app/dibujos/aritmetica.js', '/app/dibujos/geometria.js', '/app/dibujos/razonamiento-matematico.js', '/app/dibujos/razonamiento-verbal.js', '/app/dibujos/fisica.js', '/app/dibujos/quimica.js', '/app/dibujos/algebra.js', '/app/datos/catalogo.json', '/app/datos/pruebas.json',
  '/nucleo/azar.js', '/nucleo/predicciones.js', '/nucleo/medicion.js', '/nucleo/repaso.js', '/nucleo/camino.js', '/nucleo/avance.js', '/nucleo/mapa.js', '/nucleo/flechas-texto.js', '/nucleo/repaso-tipos.js', '/nucleo/datos-problema.js', '/nucleo/papel-opciones.js', '/nucleo/sesion.js', '/nucleo/pruebas.js', '/nucleo/lectura.js', '/nucleo/celular.js', '/nucleo/jugar.js', '/nucleo/elementos.js', '/nucleo/pegatina.css', '/nucleo/convencion.js', '/nucleo/mascota.js', '/nucleo/mascota.css', '/app/mascotas/registro.json', '/app/mascotas/gato/mascota.json', '/app/mascotas/gato/respaldo.svg', '/app/mascotas/iris/mascota.json', '/app/mascotas/iris/respaldo.svg', '/app/mascotas/faro/mascota.json', '/app/mascotas/faro/respaldo.svg', '/app/mascotas/mara/mascota.json', '/app/mascotas/mara/respaldo.svg', '/app/mascotas/neri/mascota.json', '/app/mascotas/neri/respaldo.svg', '/app/mascotas/bruna/mascota.json', '/app/mascotas/bruna/respaldo.svg', '/app/mascotas/tilo/mascota.json', '/app/mascotas/tilo/respaldo.svg', '/app/mascotas/nox/mascota.json', '/app/mascotas/nox/respaldo.svg', '/app/mascotas/luma/mascota.json', '/app/mascotas/luma/respaldo.svg', '/nucleo/personaje.js', '/nucleo/paseo.js', '/nucleo/personaje-lienzo.js', '/app/sala/aula-personajes.js', '/app/personajes/sitios.json', '/app/personajes/luma.json', '/app/personajes/luma-1.bin', '/app/personajes/nox.json', '/app/personajes/nox-1.bin', '/app/personajes/tilo.json', '/app/personajes/tilo-1.bin', '/app/personajes/bruna.json', '/app/personajes/bruna-1.bin', '/app/personajes/neri.json', '/app/personajes/neri-1.bin', '/app/personajes/mara.json', '/app/personajes/mara-1.bin', '/app/personajes/faro.json', '/app/personajes/faro-1.bin', '/app/personajes/iris.json', '/app/personajes/iris-1.bin', '/app/personajes/kaira.json', '/app/personajes/kaira-1.bin', '/nucleo/kit/kit.js', '/nucleo/kit/vivo3d.js', '/nucleo/geometria3d.js', '/nucleo/kit/trazo.js', '/nucleo/kit/linea-tiempo.js', '/nucleo/kit/kit.css', '/nucleo/kit/piezas/barra-porcentaje.js', '/nucleo/kit/piezas/flechas.js', '/nucleo/kit/piezas/triangulo.js', '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/balanza.js', '/app/iconos/icono.svg', '/app/iconos/icono-192.png', '/app/iconos/icono-512.png'];

// Clave de la caché: la dirección sin «?…» (las respuestas se buscan con ignoreSearch).
const clave = u => { const x = new URL(u, location.origin); return x.origin + x.pathname; };

// La copia más reciente de un URL en las cachés anteriores (si hubo varias, la última guardada).
async function anterior(viejas, u) {
  for (const c of viejas) {
    const todas = await c.matchAll(u, { ignoreSearch: true });
    if (todas.length) return todas[todas.length - 1];
  }
  return null;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const viejas = await Promise.all((await caches.keys()).filter(k => k.startsWith('lab-') && k !== CACHE).reverse().map(k => caches.open(k)));
    await c.addAll(CASCARA.map(u => new Request(u, { cache: 'no-cache' })));
    // Las escenas salen del catálogo: así una plantilla nueva queda disponible sin tocar este archivo.
    try {
      const cat = await (await fetch('/app/datos/catalogo.json', { cache: 'no-store' })).json();
      const teoria = (cat.cursos || []).flatMap(c => c.unidades).filter(u => u.teoria).flatMap(u => [u.teoria.archivo, ...u.teoria.requiere]);
      // El glosario de cada curso con teoría (app/datos/glosario/<curso>.json), para tocar términos sin conexión.
      for (const c of cat.cursos || []) if (c.unidades.some(u => u.teoria)) teoria.push(`/app/datos/glosario/${c.id}.json`);
      // La apertura de cada unidad que la tiene (contenido/aperturas/<curso>/<unidad>.js).
      for (const u of (cat.cursos || []).flatMap(c => c.unidades)) teoria.push(...[u.apertura, u.camino].filter(Boolean));
      const archivos = [...new Set([...Object.values(cat.plantillas).flatMap(p => p.archivos), ...teoria])].filter(u => !CASCARA.includes(u));
      await Promise.all(archivos.map(async u => {
        const r = await anterior(viejas, u);
        if (r) return c.put(clave(u), r);
        return c.add(u).catch(() => {});
      }));
    } catch { /* sin red al instalar: se guardan cuando se abran */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('lab-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // Solo la app, el núcleo, las plantillas y el contenido (banco de lectura); la hoja de ruta (/gestion/) es una herramienta interna.
  if (!/^\/(app|plantillas|nucleo|contenido)\//.test(url.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    // Una carpeta (/plantillas/x/) se precarga como /plantillas/x/index.html: sin esto, una escena que nunca se abrió
    // con conexión no abría sin conexión.
    const guardada = await c.match(e.request, { ignoreSearch: true })
      || (url.pathname.endsWith('/') ? await c.match(url.origin + url.pathname + 'index.html') : undefined);
    const red = fetch(e.request).then(r => { if (r.ok) c.put(clave(e.request.url), r.clone()); return r; }).catch(() => null);
    if (guardada) { e.waitUntil(red); return guardada; }
    const r = await red;
    if (r) return r;
    if (e.request.mode === 'navigate') return (await c.match('/app/index.html')) || Response.error();
    return Response.error();
  })());
});
