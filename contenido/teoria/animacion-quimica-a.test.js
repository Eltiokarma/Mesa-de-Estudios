// Pruebas de la animación automática (docs/3d.md §6) en las unidades de química de la ronda 5, parte A.
// El lector mueve el control con `auto` sin ajustarlo a su paso: dibujo y lectura reciben valores intermedios.
// Aquí se recorre cada control animado en 61 instantes (también entre pasos) y se exige que:
//   - el dibujo salga sano (sin NaN ni undefined) con su texto alternativo;
//   - la lectura cumpla su tope de 12 palabras y cambie a lo largo del recorrido (se mueve con la animación);
//   - las manijas de arrastre queden en números finitos;
//   - cada idea y la primera mesa del laboratorio tengan un control animado (salvo las que el reporte excusa).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../nucleo/teoria.js');
const Kit = require('../../nucleo/kit/kit.js');
const Ecuacion = require('../../nucleo/ecuacion.js');

const RAIZ = path.join(__dirname, '..', '..');
// Unidades de esta parte. A medida que se animan, se agregan aquí.
const UNIDADES = ['materia-y-energia', 'estructura-atomica', 'propiedades-periodicas', 'enlace-quimico', 'nomenclatura-inorganica', 'mol-y-composicion', 'reacciones-y-balance', 'estequiometria', 'gases', 'liquidos-y-solidos', 'soluciones', 'cinetica-quimica'];
// Ideas que de verdad no se prestan a animación (explicadas en rutinas/teoria5-quimica-a.md).
// Estructura atómica (18 nov, propuesta §5 aprobada): el juego espera al alumno, sin automático. Idea 1, la misión pide
// armar el carbono-14 a mano; ideas 3 y 4, la propuesta les quita el automático; ideas 2 y 6, sale el control «t» (el
// reloj de la animación, propuesta §1, punto 4); idea 5, la misión (el Na⁺) se cumpliría sola si Z se moviera solo.
const SIN_ANIMAR = new Set(['estructura-atomica/nucleo-identidad', 'estructura-atomica/modelos-atomicos', 'estructura-atomica/numeros-cuanticos',
  'estructura-atomica/configuracion-electronica', 'estructura-atomica/configuracion-iones', 'estructura-atomica/desapareados-isoelectronicos',
  // Propiedades periódicas (19 nov, etapa 5): las cuatro misiones son de buscar un elemento, un ion o un enlace en la
  // tabla; con un control que se mueve solo, la misión se cumpliría sin el alumno. Sus dos mesas sí se animan. Tabla
  // periódica sale de esta lista: sus cuatro juegos también son de buscar y sus mesas se fueron con Propiedades.
  'propiedades-periodicas/radio-atomico-ionico', 'propiedades-periodicas/radio-ionico',
  'propiedades-periodicas/energia-ionizacion', 'propiedades-periodicas/electronegatividad',
  // Reacciones y balance (26 nov, etapa 9): en tanteo, cambio-eo e ion-electrón el alumno pone los coeficientes; un control
  // que se moviera solo cumpliría la misión sin él. Sus ideas 1, 2 y 4 sí se animan.
  'reacciones-y-balance/tanteo', 'reacciones-y-balance/cambio-eo', 'reacciones-y-balance/ion-electron',
  // Enlace químico (19 nov, etapa 6): las cinco misiones son de buscar una sustancia, un compuesto o una molécula entre
  // opciones; con un control que se mueve solo, la misión se cumpliría sin el alumno. La mesa que giraba sola se fue con
  // Geometría molecular (unidad nueva, fuera de esta ronda).
  'enlace-quimico/tres-enlaces', 'enlace-quimico/enlace-ionico', 'enlace-quimico/lewis-octeto',
  'enlace-quimico/dativo-excepciones', 'enlace-quimico/resonancia',
  // Nomenclatura inorgánica (19 nov, etapa 7): las seis misiones son de buscar o armar un compuesto entre opciones (el EO
  // del N en el NH₄⁺, el óxido -oso, el H con −1, el oxácido con un H, la sal sin carga suelta, la sal con OH⁻); con un
  // control que se mueve solo, la misión se cumpliría sin el alumno.
  'nomenclatura-inorganica/estados-oxidacion', 'nomenclatura-inorganica/tres-nombres', 'nomenclatura-inorganica/peroxidos-hidruros',
  'nomenclatura-inorganica/arbol-funciones', 'nomenclatura-inorganica/sales', 'nomenclatura-inorganica/sales-acidas-basicas-hidratadas',
  // Mol y composición (20 nov, etapa 8): las seis misiones piden un valor justo (19 átomos de cloro-35, 5 mol de agua, 2
  // moléculas de H₂SO₄, el SO₂, el CH₃, 36 g de agua); con un control que se mueve solo, la misión se cumpliría sin el alumno.
  // Su primera mesa (isótopos) sí se anima.
  'mol-y-composicion/masa-atomica-promedio', 'mol-y-composicion/mol-masa-molar', 'mol-y-composicion/relaciones-en-formula',
  'mol-y-composicion/composicion-formula-empirica', 'mol-y-composicion/formula-empirica-molecular', 'mol-y-composicion/leyes-ponderales',
  // Estequiometría (1 dic, etapa 10): las misiones de las ideas 1, 2, 4 y 5 piden un valor justo (3 mol de O₂, 100 g de
  // MgO, 8 g de azufre que sobran, 28 g de CaO); con un control que se mueve solo, se cumplirían sin el alumno. Las ideas 3
  // y 6 (la reacción paquete por paquete y las fichas que se van) y la primera mesa sí se animan.
  'estequiometria/razon-molar', 'estequiometria/via-de-los-moles', 'estequiometria/exceso', 'estequiometria/pureza-rendimiento',
  // Estado gaseoso (2 dic, etapa 11): sus misiones piden un valor justo (2 atm de manómetro, el doble de presión, 22,4 L
  // por mol, 0,2 atm de O₂, el doble de rapidez, 2,24 L de CO₂); con un control que se mueve solo, se cumplirían sin el alumno.
  'gases/gas-de-reaccion', 'gases/graham', 'gases/presiones-parciales', 'gases/ecuacion-estado', 'gases/una-condicion', 'gases/presion-temperatura',
  // Líquidos y sólidos (3 dic, etapa 12): las misiones de las ideas 3 a 6 piden un valor justo (el radio que duplica la
  // subida, la presión que hace hervir a 90 °C, el CO₂ líquido a 20 °C, el 60 % de humedad); con un control que se moviera
  // solo, se cumplirían sin el alumno. Las ideas 1 y 2 sí se animan (las moléculas en cámara lenta y la celda que gira).
  'liquidos-y-solidos/capilaridad', 'liquidos-y-solidos/presion-vapor', 'liquidos-y-solidos/diagrama-fases', 'liquidos-y-solidos/gas-humedo',
  // Soluciones y coloides (3 dic, etapa 13): las misiones de las ideas 2 a 6 piden un valor justo (la temperatura más baja
  // que disuelve 80 g de KNO₃, el 20 % en masa, la glucosa de 1 mol/L, la cuarta parte de la molaridad, la base justa);
  // con un control que se moviera solo, se cumplirían sin el alumno. La idea 1 sí se anima (el reposo de una hora).
  'soluciones/curva-solubilidad', 'soluciones/porcentajes', 'soluciones/concentracion', 'soluciones/diluir-y-retirar', 'soluciones/estequiometria-solucion',
  // Cinética química (3 dic, etapa 14): las misiones de las ideas 1, 2, 3, 5 y 6 piden un valor justo (un tramo con menos de
  // 0,03 mol/(L·min), Eₐ de 80 kJ/mol, 4 veces el gas, 4 veces la velocidad, la cuarta parte); con un control que se moviera
  // solo, se cumplirían sin el alumno. La idea 4 tampoco (lector en frío, 3 dic; decidido por la sesión, Gerson revisa
  // después): con las etapas apareciendo solas, la pantalla arrancaba con la etapa 1 y un hueco en blanco; ahora arranca
  // con las dos a la vista. La primera mesa del laboratorio sí se anima.
  'cinetica-quimica/rapidez-pendiente', 'cinetica-quimica/perfil-energia', 'cinetica-quimica/factores-velocidad',
  'cinetica-quimica/catalizador-mecanismo', 'cinetica-quimica/orden-reaccion', 'cinetica-quimica/vida-media']);
// Unidades cuya primera mesa es de elegir entre opciones (sin un valor que recorrer). Enlace químico (etapa 6): sus dos
// mesas eligen átomos o la posición del doble enlace; la mesa que gira se fue con Geometría molecular.
// Nomenclatura inorgánica (etapa 7): sus dos mesas arman sales y eligen especies.
const LAB_SIN_ANIMAR = new Set(['enlace-quimico', 'nomenclatura-inorganica']);
// Lectura fija a propósito (26 nov, etapa 9): en Reacciones y balance, ideas 1 y 2, la lectura es la ecuación del caso
// elegido; cambia al elegir otro caso, no con el tiempo de la cámara lenta (el dibujo sí se anima).
const LECTURA_FIJA = new Set(['reacciones-y-balance/indicios', 'reacciones-y-balance/clasificar',
  // Líquidos y sólidos (3 dic, etapa 12): la lectura dice el estado del agua a esa temperatura o la cuenta de la celda; cambia
  // al cambiar la temperatura o la red, no con el reloj de la cámara lenta ni con el giro (el dibujo sí se anima).
  'liquidos-y-solidos/orden-y-libertad', 'liquidos-y-solidos/cristales',
  // Mesas 3D (22 dic, Mesa 7): la lectura dice los moles y la masa de la muestra, o los átomos de cada bandeja. Cambia con
  // la cantidad y los coeficientes, no con el reloj: que no cambie mientras la reacción ocurre es la idea.
  'mol-y-composicion/lab moles-3d', 'reacciones-y-balance/lab balanza-3d',
  // Propiedades periódicas (22 dic, Mesa 6): lo único que avanza solo es el giro de la maqueta. La lectura dice qué
  // elemento tiene la columna más alta y la más baja: cambia con la propiedad y con «Mirar», no con el giro.
  'propiedades-periodicas/lab maqueta-tendencias']);

function revisar(nombre, j, piezaPorDefecto) {
  const ctr = j.controles || [];
  const auto = ctr.find(c => c.auto && !c.opciones);
  assert.ok(auto, `${nombre}: sin control animado`);
  const base = Teoria.inicio(j);
  const lecturas = new Set();
  for (let i = 0; i <= 60; i++) {
    const v = Object.assign({}, base, { [auto.id]: Math.round((auto.min + (auto.max - auto.min) * i / 60) * 1e5) / 1e5 });
    const dib = j.dibujo(v);
    const P = Kit.piezas[j.pieza || piezaPorDefecto];
    assert.ok(P, `${nombre}: pieza ${j.pieza}`);
    const svg = P.dibujar(dib.datos, dib.estado || {});
    assert.ok(svg.includes('<svg'), `${nombre} ${auto.id}=${v[auto.id]}: sin SVG`);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), `${nombre} ${auto.id}=${v[auto.id]}: el SVG muestra NaN`);
    assert.ok(P.alt(dib.datos).length >= 15, `${nombre}: alt corto`);
    if (j.lectura) {
      const l = j.lectura(v), txt = Ecuacion.texto(l);
      assert.ok(!/NaN|undefined|Infinity/.test(txt), `${nombre} ${auto.id}=${v[auto.id]}: lectura ${txt}`);
      assert.ok(Teoria.palabras(l) <= Teoria.PRESUPUESTO.lectura, `${nombre}: lectura de ${Teoria.palabras(l)} palabras: ${txt}`);
      lecturas.add(txt);
    }
    for (const a of j.arrastres || []) {
      const p = a.donde(v);
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${nombre}: manija ${a.id} no finita`);
    }
  }
  if (j.lectura && !LECTURA_FIJA.has(nombre)) assert.ok(lecturas.size >= 2, `${nombre}: la lectura no se mueve con la animación`);
}

for (const u of UNIDADES) {
  test(`animación de quimica.${u}: cada idea y la primera mesa se mueven solas`, () => {
    const def = require(path.join(__dirname, 'quimica', `${u}.js`));
    for (const r of def.requiere || []) require(path.join(RAIZ, r));
    for (const idea of def.ideas) {
      if (SIN_ANIMAR.has(`${u}/${idea.id}`)) continue;
      revisar(`${u}/${idea.id}`, idea.juega, idea.pieza);
    }
    const mesa = (def.laboratorio || [])[0];
    assert.ok(mesa, `${u}: sin laboratorio`);
    if (LAB_SIN_ANIMAR.has(u)) return;
    revisar(`${u}/lab ${mesa.id}`, mesa, mesa.pieza);
  });
}
