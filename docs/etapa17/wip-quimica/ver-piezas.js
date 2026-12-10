// Vuelca las figuras de las dos piezas a un HTML para mirarlas (captura con el navegador).
const fs = require('fs'), path = require('path'), R = '/home/user/mesa-de-estudios';
const P = require(R + '/nucleo/kit/piezas/quim-electro.js'), C = require(R + '/nucleo/kit/piezas/quim-celda.js');
const figs = [];
for (const o of P.OBJETOS) figs.push([o, P.dibujar({ vista: 'objeto', objeto: o, nombre: 'Nombre del objeto de prueba', lectura: '1,5 V', I: '5 A', t: '1 930 s', m: '3,175 g', capa: 0.6 })]);
const PB = require(R + '/plantillas/electroquimica-practica/motor.js').PB;
const mapa = { vista: 'mapa', x: { min: 0, max: 14, paso: 2 }, y: { min: -1.4, max: 0.4, paso: 0.4, nombre: 'E', unidad: 'V' }, lineas: [{ puntos: [[0, PB.E0], [PB.pH0, PB.E0]] }, { puntos: [[PB.pH0, PB.E0], [PB.pH0, 0.4]], resalta: true }, { puntos: [[PB.pH0, PB.E0], [14, PB.linea(14)]] }],
  zonas: [{ t: 'Zn²⁺', x: 2.6, y: -0.15 }, { t: 'Zn(OH)₂', x: 10.2, y: -0.15 }, { t: 'Zn', x: 4.2, y: -1.15 }], punto: { x: 9, y: -0.5 } };
figs.push(['mapa', P.dibujar(mapa)]);
const G = { tipo: 'galvanica', izq: { electrodo: 'Zn', disolucion: 'Zn²⁺', rol: 'ánodo', polo: '−', proceso: 'oxidación' }, der: { electrodo: 'Cu', disolucion: 'Cu²⁺', rol: 'cátodo', polo: '+', proceso: 'reducción' }, electrones: 'der', iones: true, medidor: '1,10 V', flujo: 0.4 };
figs.push(['galvanica', C.dibujar(G)], ['galv-sin', C.dibujar(Object.assign({}, G, { alambre: false, puente: false, electrones: null, iones: false, medidor: null, izq: { electrodo: 'Cu', disolucion: 'Cu²⁺' }, der: { electrodo: 'Zn', disolucion: 'Zn²⁺' } }))]);
const E = { tipo: 'electrolitica', fuente: 'izq', disolucion: 'NaCl fundido', cationes: 'Na⁺', aniones: 'Cl⁻', izq: { electrodo: 'C', rol: 'ánodo', polo: '+', proceso: 'oxidación', producto: 'Cl₂', gas: true }, der: { electrodo: 'C', rol: 'cátodo', polo: '−', proceso: 'reducción', producto: 'Na' }, electrones: 'der', iones: true, medidor: '5 A', flujo: 0.3 };
figs.push(['electrolitica', C.dibujar(E)], ['electrolitica-2', C.dibujar(Object.assign({}, E, { fuente: 'der', izq: Object.assign({}, E.der, { producto: 'H₂', gas: true }), der: E.izq, electrones: 'izq', disolucion: 'NaCl en agua' }))]);
const html = `<!doctype html><meta charset="utf8"><style>body{font-family:system-ui;margin:10px;--c-o:#a95300;--c-i:#07746e;--c-f:#6b3dbd;--c-h:#c02a5c;--c-d:#3d6b0c;--card:#fff;color:#1d2433;display:flex;flex-wrap:wrap;gap:10px}div{border:1px solid #ccc;padding:4px;width:324px}p{margin:0;font-size:12px}</style>${figs.map(([k, s]) => `<div><p>${k}</p>${s}</div>`).join('')}`;
fs.writeFileSync(process.argv[2], html);
console.log(figs.length);
