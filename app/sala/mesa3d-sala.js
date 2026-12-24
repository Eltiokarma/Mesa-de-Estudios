/*
 * El enchufe de la mesa nueva en la sala (docs/sala.md, «Cómo se enchufa una estación»): el laboratorio de Física, Química
 * y Geometría se abre en app/sala/mesa3d.js, con las mismas mesas, retos y casos guardados de siempre.
 *
 * Los retos logrados y los casos viven donde los deja app/teoria.js (est.teoria[unidad].lab.logradas y est.coleccion), así
 * que se puede pasar de una interfaz a la otra sin perder nada.
 */
(function (root, fabrica) {
  const api = fabrica(root);
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.SalaPiezas = root.SalaPiezas || {}; root.SalaPiezas.mesa3d = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  const CURSOS = ['fisica', 'quimica', 'geometria'];
  const BASE = ['kit/kit', 'kit/vivo3d', 'kit/ambiente3d', 'geometria3d', 'kit/trazo', 'kit/linea-tiempo', 'ecuacion', 'glosario', 'teoria'].map(x => `/nucleo/${x}.js`);
  const PROPIOS = ['mesa3d-luz', 'mesa3d-controles', 'mesa3d'].map(x => `/app/sala/${x}.js`);
  const listos = {};
  const poner = (src, hacer) => listos[src] || (listos[src] = new Promise((ok, mal) => {
    const e = hacer(src); e.onload = ok; e.onerror = () => { delete listos[src]; e.remove(); mal(new Error(`No se pudo cargar ${src}`)); }; document.head.appendChild(e);
  }));
  const script = src => (document.querySelector(`script[src="${src}"]`) && !listos[src] ? Promise.resolve() : poner(src, s => Object.assign(document.createElement('script'), { src: s, async: false })));
  const estilo = src => poner(src, s => Object.assign(document.createElement('link'), { rel: 'stylesheet', href: s })).catch(() => {});

  // Lo guardado, en el formato de app/teoria.js. La mesa trabaja con { logrados, casos: [{ v }] }.
  function guardado(est, u, version, guardar) {
    est.coleccion = Array.isArray(est.coleccion) ? est.coleccion : []; est.teoria = est.teoria || {};
    const t = est.teoria[u.id] = est.teoria[u.id] || { ideas: {} }, lab = t.lab = t.lab || {}; lab.logradas = lab.logradas || {};
    const de = clave => clave.slice(u.id.length + 1), suyos = m => est.coleccion.filter(x => x.unidad === u.id && x.mesa === m);
    return {
      leer(clave) { if (!clave.startsWith(`${u.id}/`)) return undefined; const m = de(clave); return { logrados: (lab.logradas[m] || []).slice(), casos: suyos(m).map(x => ({ id: x.id, v: x.valores })) }; },
      poner(clave, x) {
        if (!clave.startsWith(`${u.id}/`)) return;
        const m = de(clave); lab.logradas[m] = x.logrados.slice();
        const quedan = new Set(x.casos.map(c => c.id).filter(Boolean));
        est.coleccion = est.coleccion.filter(c => c.unidad !== u.id || c.mesa !== m || quedan.has(c.id));
        x.casos.forEach((c, k) => {
          if (c.id) return;
          c.id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          est.coleccion.push({ id: c.id, unidad: u.id, mesa: m, valores: Object.assign({}, c.v), nombre: `Caso ${k + 1}`, fecha: new Date().toLocaleDateString('en-CA'), version });
        });
        guardar();
      },
    };
  }

  return {
    guardado,
    sirve: ({ c, u, sub }) => sub === 'teoria/laboratorio' && CURSOS.includes(c.id) && !!(u.teoria && u.teoria.archivo),
    montar(el, { c, u, est, ctx }) {
      let mesa = null, fuera = false;
      el.classList.add('mesa-3d'); document.body.classList.add('con-mesa3d'); el.innerHTML = '<p class="m3-espera" role="status">Preparando la mesa…</p>';
      Promise.all([estilo('/nucleo/kit/kit.css'), estilo('/app/sala/mesa3d.css'), ...[...BASE, ...(u.teoria.requiere || []), u.teoria.archivo, ...PROPIOS].map(script)]).then(() => {
        if (fuera) return;
        const def = root.Teoria.unidades[u.id], lab = (est.teoria && est.teoria[u.id] && est.teoria[u.id].lab) || {}, t0 = Date.now();
        const mesas = (def.laboratorio && def.laboratorio.length ? def.laboratorio : def.ideas.filter(i => i.juego).map(i => Object.assign({ id: i.id, titulo: i.titulo, pieza: i.pieza }, i.juego)))
          .map(m => ({ mesa: m, unidad: { id: u.id, nombre: u.nombre }, curso: { id: c.id, nombre: c.nombre } }));
        mesa = root.Mesa3D.montar(el, {
          mesas, cual: Math.max(0, mesas.findIndex(x => x.mesa.id === lab.mesa)), alSalir: () => { location.hash = `#/unidad/${encodeURIComponent(u.id)}`; }, guardado: guardado(est, u, def.version, () => ctx.guardar()),
          alCambiar: k => { const t = est.teoria[u.id]; t.lab.mesa = mesas[k].mesa.id; ctx.guardar(); },
          alLograr: (m, k, ayuda) => ctx.registrar({ tipo: 'teoria', unidad: u.id, idea: m.id, momento: 'invitacion', invitacion: k, ayuda, ms: Date.now() - t0 }),
        });
      }).catch(() => { document.body.classList.remove('con-mesa3d'); if (!fuera) el.innerHTML = '<p class="m3-espera" role="alert">No se pudo abrir la mesa. Revisa tu conexión y vuelve a entrar. Si ya la habías abierto antes, funciona sin internet.</p>'; });
      return { soltar() { fuera = true; if (mesa) mesa.soltar(); el.classList.remove('mesa-3d'); document.body.classList.remove('con-mesa3d'); } };
    },
  };
});
