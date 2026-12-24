/* Fluidez de la mesa nueva, con lo que el promedio esconde: cuántos dibujos distintos salen por segundo, el peor cuadro y
   los trabajos largos (más de 50 ms) al abrir, al animar, al mover una perilla y al girar la figura.
   En el banco (app/sala/mesa3d.html), con la consola del navegador:
     await import('/app/sala/mesa3d-medir.js'); await Mesa3DMedir()          // todas las mesas cargadas
     await Mesa3DMedir([0], 4)                                             // solo la primera, como en un equipo 4 veces más lento */
window.Mesa3DMedir = async (cuales = [0, 1, 2], carga = 1) => {
  const M = window.MESA, esp = ms => new Promise(r => setTimeout(r, ms)), cuadro = () => new Promise(r => requestAnimationFrame(r)), R = [];
  // Equipo lento de mentira: cada tarea de cuadro espera, ocupada, (carga − 1) veces lo que demoró.
  const rafDe = window.requestAnimationFrame;
  if (carga > 1) window.requestAnimationFrame = f => rafDe.call(window, t => { const a = performance.now(); f(t); const fin = performance.now() + (performance.now() - a) * (carga - 1); while (performance.now() < fin); });
  const graba = async (nombre, f) => {
    const d = [], lt = []; let u = 0, vivo = true;
    const po = new PerformanceObserver(l => l.getEntries().forEach(e => lt.push(Math.round(e.duration)))); po.observe({ entryTypes: ['longtask'] });
    const q = t => { if (u) d.push(t - u); u = t; if (vivo) rafDe.call(window, q); }; rafDe.call(window, q);
    const c0 = M.medidas().cuadros, t0 = performance.now(); await f(); const s = (performance.now() - t0) / 1000, c = M.medidas().cuadros - c0;
    vivo = false; await esp(60); po.disconnect(); d.sort((a, b) => a - b);
    R.push(`${nombre}: ${Math.round(c / s)} dibujos/s · medio ${Math.round(d[d.length >> 1])} · p95 ${Math.round(d[Math.floor(d.length * 0.95)])} · peor ${Math.round(d[d.length - 1])} ms · largos ${lt.join(',') || 'no'}`);
  };
  const ev = (el, t, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: 1, isPrimary: true, bubbles: true, clientX: x, clientY: y, pointerType: 'mouse', buttons: 1 }));
  const arrastra = async (el, dx, dy, ms) => {
    el.setPointerCapture = () => {}; const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height * 0.45; ev(el, 'pointerdown', x, y); const t0 = performance.now();
    for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); ev(el, 'pointermove', x + dx * k, y + dy * k); if (k >= 1) break; await cuadro(); }
    ev(el, 'pointerup', x + dx, y + dy);
  };
  for (const k of cuales) {
    R.push(`— mesa ${k + 1}`);
    await graba('abrir', async () => { M.abrir(k); M.pausar(); await esp(900); });
    await graba('animar', async () => { M.seguir(); await esp(3000); M.pausar(); });
    const per = document.querySelectorAll('.m3-perilla:not(.m3-bobina) .m3-giro');
    if (per[0]) await graba('perilla', () => arrastra(per[0], 0, -110, 1500));
    await graba('girar', () => arrastra(document.querySelector('.m3 canvas'), 160, 20, 1500));
  }
  window.requestAnimationFrame = rafDe;
  return R.join('\n');
};
