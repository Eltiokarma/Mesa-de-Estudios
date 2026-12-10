/*
 * Generador «Tablas y gráficos»: práctica de las cuatro ideas de razonamiento-verbal.textos-discontinuos
 * (contenido/teoria/razonamiento-verbal/textos-discontinuos.js; propuesta en docs/etapa17/propuesta-razonamiento-verbal.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['tablas-y-graficos']) y en Node.
 *
 * Regla 1 en verbal: cada documento trae su respuesta y cuatro trampas, cada una de una familia de error con su
 * código. El código comprueba lo que se puede sin leer: que una trampa que generaliza trae una palabra absoluta que el
 * documento no tiene, que dos trampas de un problema no comparten familia ni código, y los topes. La clave de cada
 * documento se escribió aparte, leyéndolo (CLAVE, en generador.test.js), y las cuentas de la idea 2 se rehacen ahí.
 * Documentos propios, de casos ficticios; ninguno copia un examen ni un manual, ni repite un documento de la teoría.
 * En cada idea, un documento tiene por respuesta que el dato no está («no dice», «no se puede saber»).
 * La tabla y el gráfico van escritos en el enunciado (encabezados entre paréntesis, una fila tras otra), como los lee
 * un lector de pantalla.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   tabla             tabla (2) · tabla-examen (3)             (el dato con su fila, su columna y su nota al pie)
 *   escala            clave (2) · clave-examen (3)             (qué mide cada barra y desde dónde sale el eje)
 *   texto-y-grafico   mixto (2) · mixto-examen (3)             (qué parte trae el dato: el párrafo o la figura)
 *   conclusion        conclusion (2) · conclusion-examen (3)   (qué conclusión sostienen los datos)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (contenido/razonamiento-verbal/codigos.json): RV45, RV46, RV47, RV48, RV68, RVR1, RVR3, RV7, RV8, RV9, RV11 y RV34.
 * Una trampa puede traer su propio comienzo del `siFuera` (cuarto elemento, { abre }) cuando el de su familia no calza con
 * ella (auditoría del 10 dic: «Es cierto que podría ser» delante de «S/ 7, por todos los días»).
 * Datos (contrato, punto 13): las mismas líneas que la teoría; nunca la respuesta.
 * _datos: { idea, tipo, nivel, item, codigos }.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'tablas-y-graficos';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  const palabrasDe = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean));

  // ---------------- Datos: los mismos de la teoría ----------------
  const DATOS = {
    tabla: ['Fila: los datos de un mismo caso, de izquierda a derecha.', 'Columna: datos del mismo tipo; su encabezado dice cuáles son y en qué unidad.', 'Nota al pie: aclaración que cambia o limita el dato marcado con *.'],
    escala: ['Título y unidad: dicen qué mide cada barra (kilos, personas o una parte de un grupo).', 'Eje: la línea con números desde la que salen las barras.', 'Porcentaje (%): cuántos de cada 100 del grupo que se nombra.'],
    'texto-y-grafico': ['Texto mixto: un párrafo y una tabla o un gráfico que se leen juntos.', '«Según el gráfico» o «según la tabla»: vale solo lo que esa figura muestra.', '«Según el párrafo»: vale solo lo que dicen sus oraciones.'],
    conclusion: ['Se sostiene: los datos lo muestran tal como está dicho.', 'Va más lejos: agrega una causa, pasa del grupo medido a todos o habla de lo que no se midió.', 'Choca: dice lo contrario de un dato.'],
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  const FAM = {
    vec: { cod: 'RV45', abre: 'Bien que fuiste a buscar el dato al documento' },
    nota: { cod: 'RVR1', abre: 'Es cierto que ese dato está escrito' },
    abs: { cod: 'RV11', abre: 'Bien que buscaste apoyo en el documento' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar un dato' },
    base: { cod: 'RV46', abre: 'Es cierto que ese número está en el documento' },
    asp: { cod: 'RV68', abre: 'Es cierto que así se ve el gráfico' },
    tit: { cod: 'RV48', abre: 'Es cierto que eso está en el documento' },
    cau: { cod: 'RV47', abre: 'Es cierto que las dos cosas aparecen juntas' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser' },
    con: { cod: 'RV9', abre: 'Es cierto que habla de lo mismo que el documento' },
    inv: { cod: 'RVR3', abre: 'Bien que comparaste los datos que se piden' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar' },
  };
  const RESPALDO = { RV8: 'parcial', RV9: 'parcial', RV11: 'parcial', RV68: 'parcial' };
  const ABS = ['todo', 'toda', 'todos', 'todas', 'siempre', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'nadie', 'cualquier', 'cualquiera', 'único', 'única', 'únicamente'];

  // R(idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas): un documento con su pregunta. cuerpo: las
  // frases del documento, ya con su tabla o su gráfico escritos. malas = [[familia, texto, por]].
  function R(idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas) {
    const tx = palabrasDe(cuerpo.join(' '));
    const absNuevas = s => ABS.filter(w => palabrasDe(s).has(w) && !tx.has(w));
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    if (new Set(malas.map(m => FAM[m[0]] && FAM[m[0]].cod)).size !== 4) falla(`${id}: dos trampas con el mismo código`);
    if (!/\?$/.test(pregunta) || palabras(pregunta) > 30) falla(`${id}: la pregunta`);
    for (const [f, t, por, propio] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/\.$/.test(por) || palabras(`${(propio && propio.abre) || FAM[f].abre}, pero ${por}`) > 40) falla(`${id}: el porqué de «${t}»`);
      if (f === 'abs' && !absNuevas(t).length) falla(`${id}: «${t}» (abs) sin palabra absoluta nueva`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, nombre, lugar, de, cuerpo, pregunta, bien, porque, malas: malas.map(([f, t, por, propio]) => Object.assign({ f, t, por, cod: FAM[f].cod }, propio || {})) };
  }

  // ---------------- El banco: cuatro documentos por idea (ninguno de la teoría) ----------------
  const BANCO = {
    tabla: [
      R('tabla', 'mercado', 'Precios del mercado', 'Pizarra del mercado de Azángaro', 'la asociación de comerciantes',
        ['Tabla (Producto, Se vende por, Precio): Papa, kilo, S/ 2; Queso, molde, S/ 14; Huevos, docena, S/ 9.'],
        '¿Cuánto pesa un molde de queso?', 'No se sabe: la tabla no da el peso',
        'las columnas dicen cómo se vende cada producto y su precio; ninguna trae el peso del molde.', [
          ['vec', 'Un kilo', '«kilo» está en la fila de la papa, la de arriba: es cómo se vende la papa.'],
          ['con', '14 kilos', '14 está en la columna «Precio»: son soles, no kilos.'],
          ['ext', 'Medio kilo, porque un molde de queso suele ser chico', 'la tabla no da el peso del molde, y el tamaño no lo dice.'],
          ['abs', 'Ningún molde de queso pesa más de 2 kilos', 'el 2 es el precio de la papa, y la tabla no pesa ningún molde.'],
        ]),
      R('tabla', 'riego', 'Turnos de riego', 'Local de la junta de regantes de Lampa', 'la junta de regantes',
        ['Tabla (Sector, Día, Horas de riego): Alto, lunes, 4; Medio*, miércoles, 6; Bajo, viernes, 4.', 'Nota: * En época de lluvia baja a 3 horas.'],
        'Es época de lluvia. ¿Cuántas horas riega el sector Medio?', 'Solo 3 horas',
        'la fila «Medio» dice 6 horas, pero lleva un asterisco, y la nota dice que en época de lluvia baja a 3.', [
          ['nota', '6 horas, como dice su fila', 'el asterisco de esa fila manda a la nota: con lluvia baja a 3 horas.'],
          ['vec', '4 horas, como los otros sectores', '4 horas son las de los sectores Alto y Bajo, las filas de al lado.'],
          ['abs', 'Ninguna hora', 'la nota no quita el riego: lo baja a 3 horas, y solo en el sector Medio.'],
          ['nada', 'La tabla no habla de la lluvia', 'la nota al pie sí habla de ella.'],
        ]),
      R('tabla', 'gimnasio', 'Turnos del gimnasio', 'Cartel del gimnasio municipal de Ayaviri', 'la municipalidad',
        ['Tabla (Turno, Hora, Cupos): Mañana, 6:00, 20; Tarde*, 16:00, 15; Noche, 19:00, 25.', 'Nota: * Solo para mayores de 15 años.'],
        'Una señora de 40 años quiere ir al gimnasio. ¿Qué turnos puede tomar?', 'Cualquiera de los tres turnos',
        'la nota limita el turno de la tarde a los mayores de 15 años, y ella lo es; los otros dos no tienen límite.', [
          ['inv', 'Solo el turno de la tarde', 'la nota dice quiénes entran a la tarde, no que esas personas deban ir solo a ese turno.'],
          ['nota', 'Todos menos el turno de la tarde', 'también puede ir a la tarde: la nota pide más de 15 años, y ella tiene 40.'],
          ['nada', 'La tabla no dice quién puede ir', 'la nota da el único límite de edad, y es para el turno de la tarde.'],
          ['ext', 'El de la noche, que tiene más cupos', 'tener más cupos no le cierra los otros dos turnos.'],
        ]),
      R('tabla', 'posta', 'Atención de la posta', 'Puerta de la posta de Capachica', 'la posta',
        ['Tabla (Servicio, Días, Hora): Medicina, lunes a viernes, 8:00; Dental, martes y jueves, 9:00; Vacunas*, miércoles, 8:00.', 'Nota: * Traer el carné de vacunas.'],
        '¿Cuándo atiende el servicio dental?', 'A las 9:00, los martes y los jueves',
        'en la fila «Dental», la columna «Días» dice martes y jueves, y la columna «Hora», 9:00.', [
          ['vec', 'A las 8:00, de lunes a viernes', 'esos son los días y la hora de «Medicina», la fila de arriba.'],
          ['con', 'A las 9:00, solo los miércoles', 'la fila «Dental» dice martes y jueves; el miércoles es de «Vacunas».'],
          ['nota', 'A las 9:00, con carné de vacunas', 'el carné lo pide la nota de «Vacunas», la fila del asterisco, no «Dental».'],
          ['abs', 'A las 9:00, todos los días', 'la columna «Días» dice martes y jueves.'],
        ]),
    ],
    escala: [
      R('escala', 'reunion', 'Asistencia a la reunión', 'Mural de la junta vecinal', 'la junta vecinal',
        ['Gráfico de barras «Familias que asistieron (% de cada barrio)». El eje sale de cero.', 'Norte: 80 %. Sur: 30 %.'],
        '¿De qué barrio asistieron más familias?', 'No se puede saber: falta el tamaño de cada barrio',
        'las barras son partes de cada barrio; sin saber cuántas familias tiene cada uno, no se pasa de la parte a la cantidad.', [
          ['base', 'Del Norte: 80 familias', '80 es un porcentaje, 80 de cada 100; el gráfico no dice cuántas familias son.'],
          ['abs', 'Del Norte: no faltó casi ninguna', '80 % es la parte del Norte que fue, y un barrio chico con 80 % puede tener menos asistentes que uno grande con 30 %.'],
          ['ext', 'Del Sur, que es el barrio más grande', 'el gráfico no dice el tamaño de ningún barrio.'],
          ['con', 'De los dos por igual', 'las barras dicen 80 % y 30 %, y sin el tamaño de los barrios no se sabe cuántas familias son.'],
        ]),
      R('escala', 'leche', 'Venta de leche', 'Mural de la asociación de ganaderos de Ayaviri', 'la asociación',
        ['Gráfico de barras «Leche vendida por día (litros)». El eje sale de 500, no de cero.', 'Lunes: 520. Martes: 560.'],
        '¿Cuánto más se vendió el martes que el lunes?', '40 litros más',
        'el eje sale de 500, así que se comparan los números: 560 litros contra 520.', [
          ['asp', 'El triple de litros', 'el eje sale de 500, y los números dicen 560 y 520.'],
          ['con', '60 litros más que el lunes', '60 es lo que la barra del martes se aleja de 500, el inicio del eje; contra el lunes son 40.'],
          ['inv', '40 litros menos', 'el martes dice 560, más que los 520 del lunes.'],
          ['nada', 'No se sabe: el eje está cortado', 'los números están escritos junto a cada barra.'],
        ]),
      R('escala', 'cuyes', 'Venta de cuyes', 'Mural de la granja comunal de Chucuito', 'la directiva',
        ['Gráfico de barras «Cuyes vendidos por mes». El eje sale de cero.', 'Enero: 30. Febrero: 45. Marzo: 90.'],
        'Según el gráfico, ¿qué se puede afirmar?', 'Las ventas subieron todos los meses del gráfico',
        'las barras cuentan cuyes y el eje sale de cero: 30 en enero, 45 en febrero y 90 en marzo.', [
          ['vec', 'En febrero se vendió el triple de cuyes que en enero', 'febrero dice 45, que es una vez y media los 30 de enero.'],
          ['inv', 'En enero se vendió el triple que en marzo', 'es al revés: enero dice 30 y marzo, 90.'],
          ['con', 'Las ventas bajaron todos los meses del gráfico', 'las barras dicen 30, 45 y 90: cada mes, más que el anterior.'],
          ['ext', 'En abril se venderán 180 cuyes', 'el gráfico llega hasta marzo.'],
        ]),
      R('escala', 'basura', 'Basura separada', 'Mural de la municipalidad de Juli', 'la municipalidad',
        ['Gráfico de barras «Familias que separan su basura (% de cada cuadra)». El eje sale de cero.', 'Cuadra 1: 50 %. Cuadra 2: 25 %.', 'Nota: la cuadra 1 tiene 20 familias; la cuadra 2, 80.'],
        '¿En qué cuadra separan su basura más familias?', 'En la cuadra 2: 20 familias',
        'las barras son partes de cada cuadra. Con la nota, el 25 % de 80 familias son 20, y el 50 % de 20 son 10.', [
          ['base', 'En la cuadra 1: separan 50 familias', '50 es un porcentaje, no familias: el 50 % de las 20 familias de la cuadra 1 son 10.'],
          ['inv', 'En la cuadra 1: 10 familias', 'en la cuadra 1 separan 10 familias, y en la cuadra 2 son 20: son más.'],
          ['abs', 'En todas igual', 'con la nota salen 10 familias en una cuadra y 20 en la otra.'],
          ['nada', 'No se puede saber: son porcentajes', 'la nota da el tamaño de cada cuadra, y con él se pasa de la parte a la cantidad.'],
        ]),
    ],
    'texto-y-grafico': [
      R('texto-y-grafico', 'feria', 'Feria de productores', 'Mural de la municipalidad de Yunguyo', 'la municipalidad',
        ['Párrafo: La feria fue el domingo, en la plaza. Vinieron productores de tres distritos.', 'Tabla (Producto, Puestos): Papa, 14; Queso, 8; Habas, 5.'],
        '¿Cuántos kilos de papa se vendieron en la feria?', 'El documento no dice cuántos kilos de papa se vendieron',
        'el párrafo dice dónde y cuándo fue la feria, y la tabla cuenta puestos: ninguna parte trae kilos vendidos.', [
          ['vec', 'Catorce kilos', '14 está en la columna «Puestos»: son puestos de papa, no kilos.'],
          ['tit', 'Tres kilos', 'tres son los distritos que nombra el párrafo, no kilos.'],
          ['ext', 'No menos de cien kilos', 'ninguna de las dos partes da kilos.'],
          ['abs', 'Toda la papa que llevaron los catorce puestos', 'ni el párrafo ni la tabla dicen cuánta papa se llevó ni cuánta se vendió.'],
        ]),
      R('texto-y-grafico', 'atraso', 'Libros con atraso', 'Mural de la biblioteca del barrio', 'la biblioteca',
        ['Párrafo: La biblioteca presta cada libro por una semana. Cada día de atraso cuesta S/ 1.', 'Tabla (Libro, Días de atraso): Cuento, 2; Novela, 5; Atlas, 0.'],
        'Con el párrafo y la tabla, ¿cuánto se paga por el atraso de la novela?', 'S/ 5',
        'la tabla dice que la novela lleva 5 días de atraso, y el párrafo, que cada día cuesta S/ 1: en total, S/ 5.', [
          ['vec', 'S/ 2', 'eso se paga por el cuento, la fila de arriba: 2 días de atraso.'],
          ['tit', 'S/ 1, por un solo día', 'eso cuesta un solo día, según el párrafo; la tabla dice que son 5 días.'],
          ['nada', 'No se sabe: la tabla no trae soles', 'el costo de cada día está en el párrafo.'],
          ['ext', 'S/ 7, por todos los días', 'eso suma los atrasos del cuento y de la novela; se pide solo la novela.', { abre: 'Bien que juntaste la tabla con el párrafo' }],
        ]),
      R('texto-y-grafico', 'club', 'Club de Ciencias', 'Mural del laboratorio del colegio', 'el club de Ciencias',
        ['Párrafo: El club se reúne los sábados en el laboratorio. Este trimestre construimos un pluviómetro.', 'Gráfico de barras «Asistentes por mes». El eje sale de cero. Abril: 9. Mayo: 12. Junio: 16.'],
        'Según el gráfico, ¿qué se puede afirmar?', 'Todos los meses fue un poco más gente',
        'las barras dicen 9 asistentes en abril, 12 en mayo y 16 en junio: cada mes, más que el anterior.', [
          ['tit', 'El club se reúne todos los sábados', 'lo dice el párrafo, y la pregunta pide el gráfico.'],
          ['con', 'En junio fue menos gente que en el mes de mayo', 'junio dice 16, más que los 12 de mayo.'],
          ['ext', 'El pluviómetro se terminó en junio', 'ninguna de las dos partes dice cuándo se terminó.'],
          ['inv', 'En abril fue más gente que en junio', 'es al revés: abril dice 9 y junio, 16.'],
        ]),
      R('texto-y-grafico', 'panes', 'Taller de panadería', 'Mural de la cocina del colegio', 'la profesora del taller',
        ['Párrafo: El taller de panadería es en la cocina del colegio. Cada alumno trae su mandil.', 'Tabla (Día, Receta): lunes, pan de quinua; miércoles, empanadas; viernes, bizcocho.'],
        'Según el párrafo, ¿qué se puede afirmar?', 'El taller se hace en la cocina',
        'lo dice la primera oración del párrafo.', [
          ['tit', 'El miércoles se hacen empanadas', 'eso está en la tabla, y la pregunta pide el párrafo.'],
          ['con', 'El taller es en el patio del colegio', 'el párrafo dice que es en la cocina.'],
          ['nada', 'El párrafo no dice dónde es', 'la primera oración dice que es en la cocina del colegio.'],
          ['abs', 'Todos los días se hace pan de quinua', 'eso no está en el párrafo, y la tabla lo pone solo el lunes.'],
        ]),
    ],
    conclusion: [
      R('conclusion', 'bibliotecas', 'Dos bibliotecas', 'Mural de la municipalidad de Juli', 'la municipalidad',
        ['Tabla (Biblioteca, Devolvieron tarde): Centro, 20 socios; Norte, 10 socios.', 'Nota: datos de un mes.'],
        '¿En qué biblioteca devolvió tarde una parte mayor de los socios?', 'No se sabe: falta el total de socios',
        'la tabla da cuántos devolvieron tarde, pero no cuántos socios hay en cada biblioteca; sin eso no hay parte que comparar.', [
          ['base', 'En Centro: fueron 20', '20 es una cantidad; para saber la parte falta el total de socios de cada biblioteca.'],
          ['inv', 'En Norte: fueron menos', 'que sean menos no dice qué parte son: depende de cuántos socios tiene Norte.'],
          ['mun', 'En Centro, porque no hay buses', 'la tabla cuenta devoluciones, no por qué se atrasan.'],
          ['abs', 'En Centro: todos devolvieron tarde', 'la tabla dice 20 socios, y no cuántos socios hay en total.'],
        ]),
      R('conclusion', 'panaderia', 'Noticias de la panadería', 'Pizarra de la panadería del barrio', 'la panadería',
        ['Párrafo: En julio empezamos a vender pan de quinua. Ese mes también abrimos más temprano.', 'Tabla (Mes, Panes vendidos al día): Junio, 400; Julio, 520.'],
        '¿Qué conclusión se sostiene con los datos?', 'En julio se vendió más pan',
        'la tabla dice 520 panes al día en julio y 400 en junio.', [
          ['cau', 'El pan de quinua hizo subir las ventas', 'ese mes también se abrió más temprano: con dos cambios a la vez, nadie midió cuál hizo subir las ventas.'],
          ['abs', 'Todos los clientes compran pan de quinua', 'la tabla cuenta panes vendidos, no qué compra cada cliente.'],
          ['ext', 'En agosto se venderán 600 panes al día', 'la tabla llega hasta julio.'],
          ['inv', 'En junio se vendió más pan que en julio', 'es al revés: junio dice 400 y julio, 520.'],
        ]),
      R('conclusion', 'faltas', 'Asistencia de marzo', 'Mural de 2.º B', 'la tutoría de 2.º B',
        ['Párrafo: Revisamos la asistencia de los 30 alumnos de 2.º B en marzo.', 'Gráfico de barras «Alumnos de 2.º B». El eje sale de cero. Sin faltas: 30. Con faltas: 0.'],
        '¿Qué conclusión se sostiene con los datos?', 'Ningún alumno de 2.º B faltó en marzo',
        'se revisó a los 30 alumnos del aula, y los 30 están en la barra «Sin faltas».', [
          ['abs', 'En todo el colegio, nadie faltó en el mes de marzo', 'se revisó solo a 2.º B.'],
          ['mun', 'No faltaron porque les gusta el colegio', 'se contaron las faltas, no por qué no las hubo.'],
          ['con', 'En 2.º B, algunos faltaron en marzo', 'la barra «Con faltas» dice 0.'],
          ['ext', 'En abril no habrá faltas en 2.º B', 'los datos son de marzo: de abril no dicen nada.'],
        ]),
      R('conclusion', 'bicicleta', 'Encuesta de 1.º A', 'Mural de 1.º A', 'los alumnos de 1.º A',
        ['Párrafo: Preguntamos a los 25 alumnos de 1.º A si tienen bicicleta.', 'Gráfico de barras «Alumnos de 1.º A». El eje sale de cero. Sí: 10. No: 15.'],
        '¿Qué conclusión se sostiene con los datos?', 'En 1.º A, menos de la mitad tiene bicicleta',
        'tienen bicicleta 10 de los 25 alumnos, y 10 no llega a la mitad de 25.', [
          ['abs', 'En el colegio, nadie va en bicicleta', 'se preguntó solo a 1.º A, y 10 alumnos sí tienen bicicleta.'],
          ['mun', 'No tienen bicicleta porque viven cerca', 'la encuesta preguntó si tienen bicicleta, no por qué.'],
          ['con', 'En 1.º A, más de la mitad tiene bicicleta', 'la barra «Sí» dice 10 de 25, menos de la mitad.'],
          ['ext', 'El próximo año habrá más bicicletas en el aula de 1.º A', 'la encuesta es de hoy: del próximo año no dice nada.'],
        ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    tabla: ['tabla', 'tabla-examen'],
    escala: ['clave', 'clave-examen'],
    'texto-y-grafico': ['mixto', 'mixto-examen'],
    conclusion: ['conclusion', 'conclusion-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel: un tipo y un documento por problema, ocho documentos distintos.
  const PAPEL = { 'papel-1': ['tabla', 'riego'], 'papel-2': ['clave', 'reunion'], 'papel-3': ['mixto', 'atraso'], 'papel-4': ['conclusion', 'faltas'],
    'papel-5': ['tabla-examen', 'posta'], 'papel-6': ['clave-examen', 'leche'], 'papel-7': ['mixto-examen', 'club'], 'papel-8': ['conclusion-examen', 'panaderia'] };

  // El documento tal como se muestra: nombre, lugar, quién lo publica y su contenido.
  const mostrar = it => `${it.nombre}. ${it.lugar}. De: ${it.de}. ${it.cuerpo.join(' ')}`;

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(`${ID}|${semilla}`);
    const pap = !o.idea && PAPEL[String(semilla)];
    const tipo = pap ? pap[0] : rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    const idea = IDEA_DE[tipo], examen = NIVEL_T[tipo] === 3, it = pap ? BANCO[idea].find(x => x.id === pap[1]) : rng.elegir(BANCO[idea]);
    const malas = examen ? it.malas : rng.barajar(it.malas.slice()).slice(0, 3);
    const errores = malas.map(m => ({ clave: m.f, texto: m.t, id: m.cod, explicacion: `${m.abre || FAM[m.f].abre}, pero ${m.por}`, respaldo: RESPALDO[m.cod] || 'hipotesis', fuente: FUENTE }));
    const alternativas = P.armarTexto({ correcta: { clave: 'bien', texto: it.bien }, errores, rng });
    return {
      id: `${ID}#${semilla}`, variables: {},
      enunciado: [`${examen ? 'Pregunta del simulacro. ' : ''}${mostrar(it)}`], pregunta: [it.pregunta], datos: DATOS[idea], alternativas,
      solucion: [[`${may(it.porque)}`]], respuesta: { valor: 'bien', texto: it.bien, unidad: '' },
      _datos: { idea, tipo, nivel: NIVEL_T[tipo], item: it.id, codigos: alternativas.filter(a => a.error).map(a => a.error.id) },
    };
  }

  return { id: ID, titulo: 'Tablas y gráficos', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
