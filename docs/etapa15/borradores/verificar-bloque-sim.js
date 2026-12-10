  // sim-01 y sim-02: geometria.simetria (etapa 15, reserva). sim-01: el recorrido mínimo de A a B tocando el eje x, por
  // búsqueda numérica del punto de contacto (sin reflejar). sim-02: los planos de simetría de un prisma recto de base
  // regular, contados con nucleo/solidos3d.js.
  'sim-01': d => { const largo = x => Math.hypot(x - d.ax, d.ay) + Math.hypot(d.bx - x, d.by); let lo = Math.min(d.ax, d.bx), hi = Math.max(d.ax, d.bx);
    for (let i = 0; i < 200; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (largo(m1) < largo(m2)) hi = m2; else lo = m1; }
    return { correcta: Math.round(largo((lo + hi) / 2) * 1e6) / 1e6, errores: { 'GE-SIM-directo-baja': d.ay + Math.abs(d.bx - d.ax) + d.by, 'GE-SIM-directo-suma': Math.abs(d.bx - d.ax) + Math.abs(d.by - d.ay), 'GE-SIM-directo-ancho': Math.abs(d.bx - d.ax) } }; },
  'sim-02': d => { const S3 = require(path.join(__dirname, '..', '..', 'nucleo', 'solidos3d.js'));
    return { correcta: S3.planosSimetria(S3.poliedro(`prisma-${d.lados}`)).length, errores: { 'GE-SIM5-sin-horizontal': d.lados, 'GE-SIM-doble': 2 * d.lados, 'GE-SIM5-dos-horizontales': d.lados + 2 } }; },
