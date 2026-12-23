// Lee las filas "| RVn |" y "| RVDn |" del informe de razonamiento verbal y escribe
// contenido/razonamiento-verbal/codigos.json (docs/formato-lectura.md, sección 7.7):
//   { "RV1": { "nombre": "…", "respaldo": "parcial", "por_verificar": true } }
// El respaldo se normaliza a documentado, parcial o hipotesis (sin tilde, como en nucleo/predicciones.js);
// lo que va entre paréntesis se descarta, salvo "por verificar", que pasa a por_verificar.
// La app no lee Markdown: usa este JSON para el respaldo de cada evento.
//   node herramientas/codigos-verbal.js   (también lo corre npm run catalogo)
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.join(__dirname, '..');
const INFORME = path.join(RAIZ, 'docs', 'investigacion', 'razonamiento-verbal-ideas-erroneas.md');
const SALIDA = path.join(RAIZ, 'contenido', 'razonamiento-verbal', 'codigos.json');

function normalizarRespaldo(s) {
  const base = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  for (const r of ['documentado', 'parcial', 'hipotesis']) if (base.startsWith(r)) return r;
  throw new Error(`Respaldo desconocido: "${s}"`);
}

function construir(md = fs.readFileSync(INFORME, 'utf8')) {
  // RVn y, desde la etapa 5, RVDn (los de la unidad «Definiciones»: van después de los RV); desde la etapa 6, RVAn
  // (los de «Analogías», después de los RVD); desde la etapa 7, RVSn (los de «Sentido contextual», después de los RVA);
  // desde la etapa 8, RVCn (los de «Conectores», después de los RVS).
  // Desde la etapa 9, RVKn (los de «Cohesión y coherencia», después de los RVC).
  // Desde la etapa 10, RVPn (los de «Plan de redacción», después de los RVK).
  // Desde la etapa 11, RVEn (los de «Eliminación de oraciones», después de los RVP).
  // Desde la etapa 12, RVTn (los de «El texto y sus tipos», después de los RVE).
  // Desde la etapa 13, RVRn (los de «Resumen y síntesis», después de los RVT).
  // Desde la etapa 16, RVXn (los de «Extrapolación», después de los RVR).
  // Desde la etapa 18, RVHn (los de «Texto y contexto», después de los RVX).
  // Desde la etapa 18, RVBn (los de «Textos argumentativos y dialécticos», después de los RVH).
  const filas = [...md.matchAll(/^\| (RV[DASCKPETRXHB]?\d+) \|(.*)\|\s*$/gm)];
  const out = {};
  for (const [, id, resto] of filas) {
    const celdas = resto.split(' | ').map(x => x.trim());
    // Columnas: idea errónea, ejemplo, dato, respaldo, fuente.
    if (celdas.length < 5) throw new Error(`${id}: la fila no tiene las 6 columnas`);
    const idea = celdas[0], resp = celdas[celdas.length - 2];
    const negrita = idea.match(/\*\*(.+?)\*\*/);
    const nombre = (negrita ? negrita[1] : idea).replace(/\.$/, '').trim();
    out[id] = { nombre, respaldo: normalizarRespaldo(resp), por_verificar: /por verificar/i.test(resp) };
  }
  const clave = k => (k.startsWith('RVD') ? 10000 : k.startsWith('RVA') ? 20000 : k.startsWith('RVS') ? 30000 : k.startsWith('RVC') ? 40000 : k.startsWith('RVK') ? 50000 : k.startsWith('RVP') ? 60000 : k.startsWith('RVE') ? 70000 : k.startsWith('RVT') ? 80000 : k.startsWith('RVR') ? 90000 : k.startsWith('RVX') ? 100000 : k.startsWith('RVH') ? 110000 : k.startsWith('RVB') ? 120000 : 0) + Number(k.replace(/^RV[DASCKPETRXHB]?/, ''));
  const orden = Object.keys(out).sort((a, b) => clave(a) - clave(b));
  return Object.fromEntries(orden.map(k => [k, out[k]]));
}

const texto = () => JSON.stringify(construir(), null, 1) + '\n';

module.exports = { construir, texto, normalizarRespaldo, SALIDA };

if (require.main === module) {
  fs.writeFileSync(SALIDA, texto());
  console.log(`contenido/razonamiento-verbal/codigos.json: ${Object.keys(construir()).length} códigos`);
}
