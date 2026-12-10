
  // =====================================================================================================================
  // ---------- Glosario, letras e historia ----------
  const GLOSARIO = GLOS_TODO.filter(g => IDEAS.some(i => i.id === g.idea)).map(g => { const o = Object.assign({}, g); delete o.idea; return o; });
  return {
    unidad: 'quimica.electroquimica',
    version: '0.3.0',
    estado: 'completa',
    requiere: ['/plantillas/celda-galvanica/motor.js', '/plantillas/electroquimica-practica/motor.js', '/nucleo/kit/piezas/quim-celda.js', '/nucleo/kit/piezas/quim-electro.js', '/nucleo/kit/piezas/recta.js'],
    letras: LETRAS_U,
    historia: HISTORIA,
    glosario: GLOSARIO,
    laboratorio: LAB,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
    _probar: PROBAR,
  };
});
