/*
 * Generador «Situación comunicativa»: práctica de las cuatro ideas de razonamiento-verbal.texto-y-contexto
 * (contenido/teoria/razonamiento-verbal/texto-y-contexto.js; propuesta en docs/etapa18/propuesta-razonamiento-verbal.texto-y-contexto.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['situacion-comunicativa']) y en Node.
 *
 * Regla 1 en verbal: cada mensaje trae su respuesta y cuatro trampas, cada una de una familia de error con su código
 * (las mismas familias de la teoría). El código comprueba lo que se puede sin leer: que dos trampas de un problema no
 * comparten familia ni código, y los topes. La clave de cada mensaje se escribió aparte, leyéndolo (CLAVE, en
 * generador.test.js), y las fechas de la idea 2 se rehacen ahí con Date.
 * Mensajes propios, de casos ficticios; ninguno copia un examen ni un manual, ni repite un mensaje de la teoría.
 * El mensaje se muestra escrito (dónde está, quién lo pega o lo reenvía, su fecha y su texto entre comillas), como lo
 * lee un lector de pantalla. Nunca se muestra «De:» ni «Para:»: eso es lo que se pregunta.
 *
 * Tipos por idea (TIPOS_POR_IDEA). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cuatro con el mismo peso.
 *   emisor-destinatario   papeles (2) · papeles-examen (3)   (quién escribe y a quién se dirige)
 *   deicticos             deictico (2) · deictico-examen (3) (hoy, mañana, aquí y nosotros, contados desde quien escribe)
 *   registro              registro (2) · registro-examen (3) (el trato que calza con quien lee)
 *   misma-frase           accion (2) · accion-examen (3)     (lo que hace la frase en su situación)
 * Nivel 2: la respuesta y tres de sus cuatro trampas (elegidas al azar). Examen: la respuesta y las cuatro.
 * Errores (contenido/razonamiento-verbal/codigos.json): RVH1 a RVH9, RV49, RV50, RV51, RV34, RV7 y RV8.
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
  const ID = 'situacion-comunicativa';
  const FUENTE = 'docs/investigacion/razonamiento-verbal-ideas-erroneas.md';
  const falla = m => { throw new Error(`${ID}: ${m}`); };
  const may = s => s.replace(/^./, c => c.toUpperCase());
  const palabras = s => (String(s).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

  // ---------------- Datos: los mismos de la teoría ----------------
  const DATOS = {
    'emisor-destinatario': ['Emisor: quien produce el mensaje; firma o habla con «yo».', 'Destinatario: a quien se dirige el mensaje.', 'Firma: el nombre de quien produce el mensaje, al final.'],
    deicticos: ['Deíctico: palabra como hoy, mañana, aquí o nosotros.', 'Fecha del mensaje: el día en que se escribió.', 'Indeterminado: que no se puede fijar con lo que da el mensaje.'],
    registro: ['Trato: de usted, con distancia, o de tú, con confianza.', 'Registro: lo formal o informal de un mensaje.', 'Formal: «estimada», usted y «atentamente». Informal: apodos, tú y «chau».'],
    'misma-frase': ['Acto de habla: lo que se hace al decir algo.', 'Pedido indirecto: un pedido dicho como pregunta o como dato.', 'Situación: quién dice la frase, a quién y ante qué.'],
  };

  // ---------------- Las familias de trampas (las mismas de la teoría) ----------------
  const FAM = {
    porta: { cod: 'RVH1', abre: 'Bien que buscaste a alguien que tiene el mensaje en sus manos' },
    lector: { cod: 'RVH2', abre: 'Es cierto que esas personas pueden leerlo' },
    cambio: { cod: 'RVH3', abre: 'Bien que buscaste a una persona del mensaje' },
    menc: { cod: 'RV50', abre: 'Es cierto que el mensaje nombra a esa persona' },
    tema: { cod: 'RV51', abre: 'Es cierto que el mensaje trata de eso' },
    lee: { cod: 'RVH4', abre: 'Bien que contaste desde una fecha o un lugar' },
    inv: { cod: 'RVH5', abre: 'Bien que quisiste fijar la palabra' },
    dia: { cod: 'RVH6', abre: 'Bien que partiste de la fecha del mensaje' },
    nada: { cod: 'RV34', abre: 'Bien que no quisiste inventar un dato' },
    pide: { cod: 'RVH7', abre: 'Es cierto que las versiones no son iguales' },
    form: { cod: 'RVH8', abre: 'Es cierto que el asunto importa' },
    calza: { cod: 'RVH9', abre: 'Bien que miraste las marcas del trato' },
    lit: { cod: 'RV49', abre: 'Es cierto que eso dicen las palabras' },
    ext: { cod: 'RV7', abre: 'Es cierto que podría ser' },
    mun: { cod: 'RV8', abre: 'Es cierto que eso suele pasar' },
  };
  const RESPALDO = { RV8: 'parcial', RV49: 'parcial' };

  // R(idea, id, nombre, cuerpo, pregunta, bien, porque, malas): un mensaje con su pregunta. cuerpo: el mensaje tal
  // como se muestra (dónde está, quién lo pega o lo reenvía, la fecha y el texto). malas = [[familia, texto, por, abre]]; `abre` (opcional): el comienzo propio, cuando el de la familia no calza.
  function R(idea, id, nombre, cuerpo, pregunta, bien, porque, malas) {
    const todas = [bien, ...malas.map(m => m[1])];
    if (malas.length !== 4) falla(`${id}: cuatro trampas`);
    todas.forEach(t => { if (palabras(t) > 14) falla(`${id}: «${t}» pasa de 14 palabras`); });
    if (new Set(todas).size !== 5) falla(`${id}: dos lecturas iguales`);
    if (new Set(malas.map(m => m[0])).size !== 4) falla(`${id}: dos trampas de la misma familia`);
    if (new Set(malas.map(m => FAM[m[0]] && FAM[m[0]].cod)).size !== 4) falla(`${id}: dos trampas con el mismo código`);
    if (!/\?$/.test(pregunta) || palabras(pregunta) > 30) falla(`${id}: la pregunta`);
    if (/(^|[^\p{L}])(De|Para):/u.test(cuerpo.join(' '))) falla(`${id}: el mensaje no muestra «De:» ni «Para:»`);
    for (const [f, t, por, abre] of malas) {
      if (!FAM[f]) falla(`${id}: familia ${f}`);
      if (!/\.$/.test(por) || /(^|[^\p{L}])pero([^\p{L}]|$)/u.test(por) || palabras(`${abre || FAM[f].abre}, pero ${por}`) > 40) falla(`${id}: el porqué de «${t}»`);
      if (abre && !/^(Bien|Es cierto)/.test(abre)) falla(`${id}: el comienzo propio de «${t}»`);
    }
    if (!/\.$/.test(porque)) falla(`${id}: el porqué de la respuesta`);
    return { idea, id, nombre, cuerpo, pregunta, bien, porque, malas: malas.map(([f, t, por, abre]) => Object.assign({ f, t, por, cod: FAM[f].cod }, abre ? { abre } : {})) };
  }

  // ---------------- El banco: ocho mensajes por idea (ninguno de la teoría; cuatro más por idea en la segunda auditoría, 23 dic) ----------------
  const BANCO = {
    'emisor-destinatario': [
      R('emisor-destinatario', 'posta', 'Vacunas en Taraco',
        ['Papel en la puerta de la posta de Taraco. Lo pegó el guardián, don Néstor.',
          'Dice: «Señoras madres de familia: el jueves vacunamos a los niños menores de cinco años. Traigan el carné. La enfermera, Lidia Mamani».'],
        '¿Quién escribe el aviso?', 'La enfermera Lidia Mamani, que firma al final del aviso',
        'el aviso termina con su firma: «La enfermera, Lidia Mamani». Don Néstor solo lo pegó.', [
          ['porta', 'Don Néstor, el guardián que lo pegó', 'pegarlo no es escribirlo: la firma es de la enfermera.'],
          ['cambio', 'Las señoras madres de familia', 'a ellas se dirige el saludo; son las destinatarias, no quienes escriben.'],
          ['menc', 'Los niños que van a vacunarse', 'el aviso habla de los niños; no escriben ni reciben el aviso.'],
          ['nada', 'No se sabe: el papel no tiene nombre', 'el aviso lleva firma al final: «La enfermera, Lidia Mamani».'],
        ]),
      R('emisor-destinatario', 'ajedrez', 'Práctica de ajedrez',
        ['Chat «Primos». Carla reenvía un mensaje que le llegó.',
          'Dice: «Chicos del club de ajedrez: el sábado no hay práctica porque pintan el local. Profesor Walter».'],
        '¿A quién se dirige el mensaje reenviado?', 'A quienes juegan en ese club',
        'el saludo los nombra: «Chicos del club de ajedrez». Los primos solo lo leen porque Carla lo reenvió.', [
          ['lector', 'A los primos que lo leen en el chat', 'lo leen porque Carla lo reenvió; el saludo nombra a los chicos del club.'],
          ['cambio', 'Al profesor Walter', 'Walter firma: es quien escribe, no a quien se dirige.'],
          ['menc', 'A los que van a pintar el local del club', 'el mensaje habla de la pintura; no saluda a quienes pintan.'],
          ['porta', 'A Carla, que reenvía el mensaje', 'Carla lo reenvía; el saludo no la nombra.'],
        ]),
      R('emisor-destinatario', 'perro', 'Papel bajo la puerta',
        ['Papel que alguien pasó bajo la puerta de un departamento.',
          'Dice: «Vecino del tercer piso: su perro ladra de noche y no dormimos. Le pedimos que lo cuide. Los del quinto piso».'],
        '¿A quién se dirige el papel?', 'Al vecino del tercer piso, dueño del perro',
        'el saludo lo nombra: «Vecino del tercer piso», y le habla de usted: «su perro», «le pedimos».', [
          ['cambio', 'A los vecinos del quinto piso', 'los del quinto piso firman: son quienes escriben.'],
          ['menc', 'Al perro que ladra en la noche', 'el papel habla del perro; no le habla a él.'],
          ['lector', 'A cualquier vecino que pase por la puerta', 'cualquiera podría leerlo; el saludo nombra a uno solo.'],
          ['mun', 'Al dueño del edificio, que pone las reglas del lugar', 'el papel no nombra al dueño; saluda al vecino del tercero.'],
        ]),
      R('emisor-destinatario', 'radio', 'Saludo en la radio',
        ['La locutora Maribel lee al aire, en una radio de Juli, este saludo.',
          'Dice: «Para la familia Condori: feliz aniversario. Los quiere su hija Silvia, desde Arequipa».'],
        '¿Quién es el emisor del saludo?', 'Su hija Silvia',
        'el saludo dice quién lo manda: «Los quiere su hija Silvia». Maribel solo lo lee al aire.', [
          ['porta', 'La locutora que pone la voz', 'leerlo al aire no es escribirlo: lo manda Silvia.'],
          ['cambio', 'La familia que cumple aniversario', 'a la familia se dirige el saludo; es la destinataria.'],
          ['mun', 'La radio, que escribe los saludos al aire', 'el saludo dice quién lo manda: su hija Silvia.'],
          ['nada', 'No se sabe: el saludo no tiene firma', 'el saludo dice quién lo manda: «su hija Silvia».'],
        ]),
      R('emisor-destinatario', 'terminal', 'Aviso en el terminal',
        ['Papel que una empleada pegó en la ventanilla de una empresa de buses, en el terminal de Puno.',
          'Dice: «Pasajeros a Arequipa: el bus de las 10 de la noche sale del andén 4. La empresa».'],
        '¿A quién se dirige el papel?', 'A quienes viajan a Arequipa',
        'el saludo los nombra: «Pasajeros a Arequipa». La empresa firma, y quien pasa por ahí solo lo lee.', [
          ['lector', 'A todo el que pasa por el terminal de Puno', 'cualquiera puede leerlo; el saludo nombra solo a los pasajeros a Arequipa.'],
          ['cambio', 'A la empresa de buses', 'la empresa firma el papel: es quien lo escribe.'],
          ['porta', 'A la empleada de la ventanilla, que lo pegó', 'pegarlo no lo hace destinatario: el papel saluda a los pasajeros.'],
          ['ext', 'Al chofer del bus de las 10', 'el papel no nombra a ningún chofer; saluda a los pasajeros.'],
        ]),
      R('emisor-destinatario', 'dictado', 'Carta dictada',
        ['La abuela Paulina no ve bien. Le dicta una carta a su nieto Hernán, que la escribe a mano.',
          'Dice: «Querida hija Teresa: ya coseché la quinua. Ven en agosto. Tu mamá, Paulina».'],
        '¿Quién es el emisor de la carta?', 'La abuela Paulina: las palabras y la firma son suyas',
        'la carta habla con el «yo» de Paulina («coseché») y la firma ella: «Tu mamá, Paulina». Hernán solo pone la letra.', [
          ['porta', 'Hernán, porque la escribe con su mano', 'Hernán solo pone la letra; las palabras y la firma son de su abuela.'],
          ['cambio', 'Teresa, la hija', 'a Teresa la saluda la carta: es la destinataria.'],
          ['nada', 'No se sabe: la letra no es de quien firma', 'la carta dice de quién es: «Tu mamá, Paulina».'],
          ['ext', 'El cartero que lleva la carta a Teresa', 'el texto no habla de ningún cartero, y llevarla no es escribirla.'],
        ]),
      R('emisor-destinatario', 'tarjeta', 'Tarjeta de quince años',
        ['Tarjeta que llegó dentro de un regalo, a la casa de la familia Ticona.',
          'Dice: «Para mi ahijada Samanta, en sus quince años. Dile a tu mamá que la visito en julio. Tu madrina, Olga».'],
        '¿A quién se dirige la tarjeta?', 'A Samanta, la ahijada de Olga',
        'la tarjeta empieza «Para mi ahijada Samanta» y le habla de tú: «dile», «tu mamá».', [
          ['menc', 'A la mamá de Samanta, a quien Olga visitará', 'a la mamá se la nombra; el recado se lo encarga a Samanta.'],
          ['cambio', 'A la madrina Olga', 'Olga firma: es quien escribe la tarjeta.'],
          ['lector', 'A la familia Ticona, que recibe el regalo en su casa', 'la familia puede leerla; la tarjeta dice «para mi ahijada Samanta».'],
          ['mun', 'A los invitados de la fiesta de quince años', 'la tarjeta no habla de invitados; nombra a Samanta.'],
        ]),
      R('emisor-destinatario', 'pizarra', 'Recado en la pizarra',
        ['Pizarra de la sala de profesores. La auxiliar Rosa copió un recado que el director le dictó por teléfono.',
          'Dice: «Profesor Quispe: mañana le toca cuidar el recreo de primaria. Director Salas».'],
        '¿Quién es el emisor del recado?', 'El director Salas',
        'el recado termina con la firma «Director Salas», y Rosa solo copió lo que él le dictó.', [
          ['porta', 'La auxiliar Rosa, que lo copió en la pizarra', 'copiarlo no es ser su autora: las palabras y la firma son del director.'],
          ['cambio', 'El profesor Quispe', 'al profesor Quispe lo saluda el recado: es el destinatario.'],
          ['lector', 'Los profesores que lo leen en la sala', 'leerlo no los hace emisores; firma el director Salas.'],
          ['menc', 'Los niños de primaria que salen al recreo', 'de los niños de primaria habla el recado; ellos no lo escriben.'],
        ]),
    ],
    deicticos: [
      R('deicticos', 'bodega', 'Bodega de doña Teo',
        ['Cartel en la puerta de una bodega. No tiene fecha.',
          'Dice: «Cerrado por viaje. Volvemos en tres días. Doña Teo».'],
        'Lees el cartel el miércoles 8 de julio. ¿Qué día abre la bodega?', 'No se sabe: el cartel no dice cuándo se escribió',
        'los tres días se cuentan desde que doña Teo pegó el cartel, y el cartel no trae esa fecha.', [
          ['lee', 'El sábado 11 de julio', 'ese día sale de contar desde que lo lees, no desde que se escribió.'],
          ['inv', 'El viernes 10, porque lo pegó el martes', 'el cartel no dice que lo pegó el martes.'],
          ['mun', 'El lunes, porque no abren en fin de semana', 'el cartel habla de tres días, no del lunes.'],
          ['ext', 'Hoy, porque el cartel de doña Teo se ve viejo', 'que se vea viejo no dice cuándo se escribió.'],
        ]),
      R('deicticos', 'limpieza', 'Jornada de limpieza',
        ['Chat de 3.º C. Mensaje de la tutora, del martes 9 de junio.',
          'Dice: «Mañana no hay clases por la jornada de limpieza. Pasado mañana vengan con uniforme».'],
        '¿Qué día vuelven a clases con uniforme?', 'El jueves 11, dos días después del martes',
        '«pasado mañana» se cuenta desde el martes 9, cuando escribió la tutora: dos días después, el jueves 11.', [
          ['dia', 'El miércoles 10 de junio, día de la limpieza', 'el miércoles es «mañana», el día de la limpieza; pasado mañana es el jueves.'],
          ['lee', 'Dos días después de leer el mensaje', 'se cuenta desde el martes 9, cuando escribió la tutora.'],
          ['mun', 'El lunes 15 de junio, al empezar la semana', 'el mensaje dice «pasado mañana», no «el lunes».'],
          ['nada', 'No se sabe: el chat de 3.º C no da la fecha', 'el chat muestra el día del mensaje: martes 9 de junio.'],
        ]),
      R('deicticos', 'danza', 'Papel del aula',
        ['Papel en la puerta del aula de 4.º B.',
          'Dice: «Aquí ensayamos la danza a las 4. No toquen las polleras. Nosotros, los de 4.º B».'],
        '¿Quiénes son «nosotros» en el papel?', 'Los alumnos de 4.º B, que firman el papel',
        'el papel se firma «Nosotros, los de 4.º B»: «nosotros» son quienes escriben.', [
          ['lee', 'Los de 5.º A, que lo leen al pasar', '«nosotros» se cuenta desde quien escribe, no desde quien lee.'],
          ['inv', 'Los profesores de danza que dirigen el ensayo', 'el papel no nombra a ningún profesor.'],
          ['mun', 'Todo el colegio, que baila en la fiesta', 'el papel lo firman solo los de 4.º B.'],
          ['nada', 'No se sabe: el papel no tiene firma', 'el papel firma al final: «Nosotros, los de 4.º B».'],
        ]),
      R('deicticos', 'campeonato', 'Diario de Elmer',
        ['Cuaderno de Elmer. Arriba de la página escribió la fecha: viernes 2 de octubre.',
          'Dice: «Ayer fue el campeonato y ganamos 3 a 1».'],
        '¿Qué día fue el campeonato?', 'El jueves 1 de octubre',
        '«ayer» se cuenta desde el viernes 2, el día en que Elmer escribió: un día antes, el jueves 1.', [
          ['dia', 'El miércoles 30 de setiembre', 'cuenta dos días hacia atrás; «ayer» es solo uno.'],
          ['lee', 'El día antes de que alguien lo lea', '«ayer» se cuenta desde el día en que Elmer escribió.'],
          ['mun', 'El domingo, cuando se juegan los campeonatos', 'la página no dice domingo; dice «ayer».'],
          ['ext', 'Ayer, el viernes 2 de octubre', 'esa es la fecha en que Elmer escribe; el campeonato fue «ayer».'],
        ]),
      R('deicticos', 'repartidor', 'Nota del repartidor',
        ['Papelito que un repartidor dejó en la puerta de la casa de Julia, en Puno. Arriba dice: lunes 3 de agosto.',
          'Dice: «No encontré a nadie. Vuelvo pasado mañana a la misma hora».'],
        'Julia encuentra el papelito el martes 4. ¿Qué día vuelve el repartidor?', 'El miércoles 5 de agosto',
        '«pasado mañana» se cuenta desde el lunes 3, cuando escribió el repartidor: dos días después, el miércoles 5.', [
          ['lee', 'El jueves 6 de agosto', 'ese día sale de contar desde el martes en que Julia lo lee; se cuenta desde el lunes 3.'],
          ['dia', 'El martes 4 de agosto', 'ese es «mañana»; «pasado mañana» es un día más.'],
          ['nada', 'No se sabe: el papelito no dice qué día', 'el papelito trae su fecha arriba: lunes 3 de agosto.'],
          ['mun', 'El sábado, cuando la gente está en casa', 'el papelito dice «pasado mañana», no el sábado.'],
        ]),
      R('deicticos', 'libro', 'Papel en un libro',
        ['Papel sin firma ni dirección que Dany encuentra dentro de un libro usado que compró.',
          'Dice: «Te espero aquí a las 5. No faltes».'],
        '¿Dónde es «aquí» en el papel?', 'No se sabe: el papel no dice dónde',
        '«aquí» es el lugar de quien escribe, y el papel, sin firma ni dirección, no dice cuál es.', [
          ['lee', 'En la tienda donde Dany compró el libro', 'ese es el lugar donde aparece el papel; «aquí» es donde estaba quien lo escribió, y el papel no lo dice.'],
          ['inv', 'En la casa de quien lo escribió', 'el papel no dice que se escribió en una casa.'],
          ['mun', 'En el colegio de Dany', 'el papel no nombra ningún colegio.'],
          ['ext', 'En el mismo lugar de su cita anterior', 'el papel no habla de ninguna cita anterior.'],
        ]),
      R('deicticos', 'gripe', 'Aviso de la gripe',
        ['Chat «Familia Flores». El sábado 14 de marzo, Rita reenvía un aviso de la posta de Coata. El aviso lleva su fecha: jueves 12 de marzo.',
          'Dice: «Hoy y mañana vacunamos contra la gripe».'],
        '¿Qué días vacuna la posta?', 'El jueves 12 y el viernes 13 de marzo',
        '«hoy» y «mañana» se cuentan desde la fecha del aviso, el jueves 12: son el jueves 12 y el viernes 13.', [
          ['lee', 'El sábado 14 y el domingo 15 de marzo', 'esos días salen de contar desde que Rita lo reenvió; el aviso es del jueves 12.'],
          ['dia', 'Solo el jueves 12 de marzo', 'falta un día: el aviso dice «hoy y mañana».'],
          ['nada', 'No se sabe: el aviso es reenviado', 'el aviso reenviado conserva su fecha: jueves 12 de marzo.'],
          ['mun', 'Toda la semana del 9 al 15, como en las campañas', 'el aviso dice «hoy y mañana», no toda la semana.'],
        ]),
      R('deicticos', 'cuota', 'Mensaje del comité',
        ['Chat «Promoción». Mensaje de Álex, del viernes 20 de noviembre. Bruno lo lee el domingo 22.',
          'Dice: «Nosotros, los del comité, compramos los pasajes ayer. Ustedes tienen hasta mañana para pagar su cuota».'],
        '¿Hasta qué día se paga la cuota?', 'Hasta el sábado 21 de noviembre',
        '«mañana» se cuenta desde el viernes 20, cuando escribió Álex: un día después, el sábado 21.', [
          ['dia', 'Hasta el viernes 20 de noviembre', 'ese es el día del mensaje; «mañana» es el siguiente.'],
          ['inv', 'Hasta el jueves 19, cuando compraron los pasajes', 'el jueves 19 es «ayer», el día de la compra; la cuota es hasta «mañana».'],
          ['lee', 'Hasta el lunes 23 de noviembre', 'ese día sale de contar desde el domingo 22, cuando Bruno lo lee; «mañana» se cuenta desde el viernes 20.'],
          ['nada', 'No se sabe: Álex no dice hasta cuándo', 'Álex dice «hasta mañana», y el chat muestra la fecha: viernes 20.'],
        ]),
    ],
    registro: [
      R('registro', 'licencia', 'Correo a la municipalidad',
        ['Correo de Diana Pari a la municipalidad de Ayaviri.',
          'Dice: «Señor alcalde: le escribo para pedirle una licencia para mi puesto de jugos. Atentamente, Diana Pari».'],
        '¿Qué registro usa Diana, y qué lo muestra?', 'Formal: «señor alcalde» y «atentamente»',
        'saluda con «Señor alcalde», le habla de usted («le escribo») y se despide con «Atentamente».', [
          ['form', 'Formal, porque una licencia es un asunto serio', 'lo formal no lo pone el asunto, sino el saludo, el usted y la despedida.'],
          ['calza', 'Informal: «de jugos»', '«de jugos» solo nombra su puesto; el saludo, el usted y la despedida son formales.'],
          ['tema', 'Informal, porque los jugos son algo sencillo', 'el tema no marca el registro; el trato sí.'],
          ['mun', 'Formal, porque a la municipalidad se le escribe así', 'la razón está en el mensaje: el saludo, el usted y la despedida.'],
        ]),
      R('registro', 'cuaderno', 'Pedido a una amiga',
        ['Kiara quiere pedirle a su amiga Fabi, de su misma aula, el cuaderno de Química.'],
        '¿Qué mensaje le escribe Kiara a Fabi, con el trato que calza entre amigas?', 'Fabi, ¿me prestas tu cuaderno?',
        'a una amiga del aula se le habla de tú y sin saludo de carta: «¿me prestas?».', [
          ['calza', 'Estimada Fabi: le ruego prestarme su cuaderno. Atentamente, Kiara', 'el usted y «atentamente» ponen una distancia que no hay entre amigas.'],
          ['form', 'Señorita Fabi: solicito su cuaderno de Química', 'el pedido es el mismo, y el trato de usted no calza con una amiga.'],
          ['pide', 'Fabi, ¿me prestas tu chompa? Te la devuelvo mañana', 'cambia el pedido: ya no es el cuaderno, es la chompa.'],
          ['cambio', 'Profesora, ¿Fabi me podría prestar su cuaderno?', 'ese mensaje se lo dice a la profesora; quien presta el cuaderno es Fabi.'],
        ]),
      R('registro', 'alquiler', 'Dos mensajes de Óscar',
        ['Óscar escribe dos mensajes. Al dueño del cuarto: «Señor Paredes: le pago el alquiler el lunes. Disculpe la demora».',
          'A su hermano: «Toño, le pago al dueño el lunes, no te preocupes».'],
        '¿Qué cambia de un mensaje al otro?', 'El trato: de usted con el dueño, de tú con su hermano',
        'con el dueño usa «Señor Paredes», «le pago» y «disculpe»; con su hermano, «Toño» y «no te preocupes».', [
          ['pide', 'Lo que dice: al hermano le cuenta otra cosa', 'los dos hablan del mismo pago el mismo lunes.'],
          ['calza', 'Nada: los dos usan «le pago»', 'en el segundo, «le» es el dueño; a Toño le habla de tú.'],
          ['nada', 'No se sabe sin conocer al dueño', 'las marcas están en los mensajes: el saludo y el trato.'],
          ['ext', 'Que Óscar está molesto con el dueño', 'ningún mensaje muestra molestia; pide disculpas.'],
        ]),
      R('registro', 'entrenador', 'Entrenamiento de vóley',
        ['Nota del entrenador del equipo de vóley.',
          'Dice: «Chicas, mañana entrenamos temprano. Traigan agua y no lleguen tarde, ¿ya? Profe Rubén».'],
        '¿A quién le escribe el entrenador, y con qué trato?', 'A sus jugadoras, con mucha confianza',
        'saluda «Chicas», cierra con «¿ya?» y firma «Profe Rubén»: les habla con confianza, como a un grupo que conoce.', [
          ['cambio', 'A otro profe, con distancia', 'el saludo dice «Chicas», y «¿ya?» no guarda distancia.'],
          ['form', 'A las chicas, con trato formal porque es el profe', 'quien escribe no fija el registro; lo muestran «Chicas» y «¿ya?».'],
          ['lector', 'A quien lea la nota, con distancia', 'la nota nombra a «Chicas», y «¿ya?» y «Profe Rubén» son de confianza.'],
          ['tema', 'A los papás, porque habla de llegar temprano', 'el tema no dice a quién va; el saludo dice «Chicas».'],
        ]),
      R('registro', 'cita', 'Mensaje al doctor',
        ['Marta quiere escribirle al doctor Chura, a quien no conoce, para pedirle una cita para su papá.'],
        '¿Qué mensaje calza con esa situación?', 'Doctor Chura: ¿podría darle una cita a mi papá? Gracias',
        'a alguien que no conoce se le escribe con distancia: «doctor» y «¿podría?», de usted, y sigue pidiendo la cita.', [
          ['form', 'Doc, ¿le das una cita a mi papá? Chau', '«doc», el tú y «chau» son de confianza: no calzan con alguien que no conoce.', 'Es cierto que pide lo mismo'],
          ['pide', 'Doctor Chura: ¿podría decirme a qué hora atiende? Gracias', 'esa versión pide el horario, no la cita.'],
          ['cambio', 'Papá: ¿podría usted sacar una cita con el doctor?', 'ese mensaje va para el papá; Marta le escribe al doctor.'],
          ['calza', 'Doctor Chura: dame una cita para mi papá, ¿ya?', '«dame» y «¿ya?» son de confianza y no calzan con el «doctor Chura» del saludo: mezcla registros.'],
        ]),
      R('registro', 'tia', 'Mensaje a la tía',
        ['Chat de Yuli con su tía.',
          'Dice: «Tiita, ¿me guardas un poquito de tu chicharrón? Paso a las 3. ¡Besos!».'],
        '¿Qué registro usa Yuli, y qué lo muestra?', 'Informal: «tiita», el tú y «besos»',
        'saluda «Tiita», la trata de tú («¿me guardas?») y se despide con «¡Besos!»: todo es de confianza.', [
          ['form', 'Informal, porque el chicharrón no es un asunto serio', 'el asunto no marca el registro; lo marcan «tiita», el tú y «besos».'],
          ['calza', 'Formal: saluda y se despide', 'tener saludo y despedida no lo hace formal: «tiita» y «besos» son de confianza.'],
          ['mun', 'Formal, porque a los mayores se les escribe así', 'la razón está en el mensaje: «tiita» y «¿me guardas?» son de confianza.'],
          ['ext', 'Informal, porque Yuli está apurada', 'nada en el mensaje dice que esté apurada.'],
        ]),
      R('registro', 'agua', 'Queja por el agua',
        ['Papel que una vecina dejó en la oficina de la empresa de agua de Juliaca. No lleva el nombre de quien lo recibe.',
          'Dice: «Buenos días. Le escribo porque hace tres días no llega agua a mi calle. Le agradeceré una pronta solución. Atentamente, Juana Larico».'],
        '¿A quién se dirige el papel, y con qué trato?', 'Al encargado del servicio, de usted',
        'pide una solución a quien puede darla, en la empresa de agua, y lo trata de usted: «le escribo», «le agradeceré».', [
          ['cambio', 'A Juana Larico, de usted', 'Juana Larico firma: es quien escribe el papel.'],
          ['calza', 'A una amiga suya, de tú', '«le escribo» y «atentamente» son de usted: no calzan con una amiga.'],
          ['lector', 'A cualquiera que pase por esa oficina de Juliaca, de tú', 'el papel pide una solución: va para quien puede darla, y lo trata de usted.'],
          ['mun', 'Al alcalde de Juliaca, porque los reclamos van al alcalde', 'el papel se dejó en la empresa de agua, no en la municipalidad.'],
        ]),
      R('registro', 'autorizacion', 'Dos avisos del profesor',
        ['El profesor Jaime escribe dos avisos. A los padres: «Estimados padres: les ruego enviar la autorización del paseo hasta el jueves. Atentamente, Jaime Vilca».',
          'A sus alumnos: «Chicos, traigan la autorización del paseo hasta el jueves, ¿ya? Profe Jaime».'],
        '¿Qué tienen en común los dos avisos?', 'Lo que piden y el plazo',
        'los dos piden la autorización del paseo, y los dos hasta el jueves; cambia el trato, formal con los padres y de confianza con los chicos.', [
          ['calza', 'El trato: los dos avisos son formales y guardan distancia', '«chicos», «¿ya?» y «profe» son de confianza: el segundo es informal.'],
          ['pide', 'Nada: cada aviso del profesor pide una cosa distinta', 'los dos piden la autorización del paseo hasta el jueves.'],
          ['cambio', 'A quién van: los dos son para los padres', 'el segundo saluda «Chicos»: va para sus alumnos.'],
          ['ext', 'Que el profesor está molesto', 'ningún aviso muestra molestia.'],
        ]),
    ],
    'misma-frase': [
      R('misma-frase', 'papel-hig', 'En el baño',
        ['Rocío, de 8 años, sale del baño y le dice a su mamá: «Mamá, se acabó el papel higiénico».'],
        '¿Qué hace Rocío con esa frase?', 'Le pide a su mamá más papel higiénico',
        'Rocío no puede reponerlo y se lo dice a quien sí puede: le pide más papel.', [
          ['lit', 'Le cuenta que ya no queda papel en el baño', 'eso dicen las palabras; dicho a la mamá, es un pedido.'],
          ['ext', 'Se queja de que su mamá no compró papel', 'nada en la frase culpa a la mamá.'],
          ['mun', 'Le pide plata para la tienda', 'no habla de plata ni de tienda; pide más papel.'],
          ['cambio', 'La mamá le pide a Rocío que vaya a comprar', 'la frase la dice Rocío, no la mamá.'],
        ]),
      R('misma-frase', 'sencillo', 'En la combi',
        ['Un pasajero le da un billete de 50 soles al cobrador de la combi, y el cobrador le dice: «¿No tiene sencillo?».'],
        '¿Qué hace el cobrador con esa pregunta?', 'Le pide que pague con sencillo y no con billete',
        'con un billete de 50 no tiene para el vuelto: pregunta para que le paguen con sencillo.', [
          ['lit', 'Solo quiere saber si el pasajero tiene monedas', 'en la combi, esa pregunta pide pagar con sencillo.'],
          ['ext', 'Le dice que no lo va a llevar', 'nada en la pregunta lo deja sin viaje.'],
          ['cambio', 'El pasajero le pide sencillo al cobrador', 'la pregunta la hace el cobrador, no el pasajero.'],
          ['mun', 'Le cobra más por pagar con billete', 'la pregunta no habla de cobrar más.'],
        ]),
      R('misma-frase', 'comida', 'La comida',
        ['La abuela Felipa pone los platos en la mesa y les dice a sus nietos, que juegan en el patio: «Ya está la comida».'],
        '¿Qué hace la abuela con esa frase?', 'Los llama a la comida',
        'dicha a los nietos que juegan, la frase los llama a la mesa.', [
          ['lit', 'Les cuenta que terminó de cocinar', 'eso dicen las palabras; dicha a los nietos que juegan, los llama.'],
          ['ext', 'Les reclama que no ayudaron a cocinar', 'nada en la frase reclama.'],
          ['mun', 'Les pide que pongan la mesa', 'la abuela ya puso los platos.'],
          ['cambio', 'Los nietos le piden comida a la abuela', 'la frase la dice la abuela.'],
        ]),
      R('misma-frase', 'tarde', 'En la puerta del cine',
        ['Mayra espera a su amigo Iván en la puerta del cine. La película empezó hace media hora. Cuando Iván llega, Mayra le dice: «¡Qué temprano llegaste!».'],
        '¿Qué hace Mayra con esa frase?', 'Le reclama con ironía su demora',
        'la película empezó hace media hora: «¡Qué temprano!» dice lo contrario de lo que pasó, y así le reclama.', [
          ['lit', 'Lo felicita por llegar temprano a la cita', 'eso dicen las palabras, y no calza con la situación: Iván llegó tarde.'],
          ['ext', 'Le pide que compren entradas para el cine', 'la frase no habla de entradas.'],
          ['cambio', 'Iván le reclama a Mayra que llegó tarde', 'la frase la dice Mayra, que esperaba.'],
          ['mun', 'Le pregunta la hora', 'no pregunta nada; reclama.'],
        ]),
      R('misma-frase', 'lluvia', 'La ropa tendida',
        ['Empieza a llover. La mamá de Nico ve la ropa tendida en el patio y le dice a su hijo, que está junto a la puerta del patio: «Nico, está lloviendo».'],
        '¿Qué hace la mamá con esa frase?', 'Le pide que recoja la ropa',
        'con la ropa tendida y Nico junto a la puerta, decirle que llueve es pedirle que la recoja.', [
          ['lit', 'Le informa cómo está el clima', 'eso dicen las palabras; con la ropa tendida, le pide recogerla.'],
          ['ext', 'Le prohíbe salir a jugar', 'nada en la situación habla de salir a jugar.'],
          ['cambio', 'Nico le pide a su mamá que recoja la ropa', 'la frase la dice la mamá, no Nico.'],
          ['mun', 'Le pide que lleve paraguas al colegio', 'la situación no habla del colegio: habla de la ropa tendida.'],
        ]),
      R('misma-frase', 'jarabe', 'En la farmacia',
        ['En una farmacia de Puno, una señora pregunta cuánto cuesta el jarabe. La vendedora mira la caja y responde: «Cuesta doce soles».'],
        '¿Qué hace la vendedora con esa frase?', 'Le informa el precio que pidió saber',
        'la señora preguntó el precio y la vendedora se lo da: aquí la frase hace lo que dice, informa.', [
          ['ext', 'Le reclama por preguntar tanto', 'nada en la situación muestra molestia.'],
          ['cambio', 'La señora le dice el precio a la vendedora', 'la frase la dice la vendedora, que responde.'],
          ['mun', 'Le ofrece una rebaja', 'la frase da un precio; no ofrece ninguna rebaja.'],
          ['tema', 'Le recomienda ese jarabe para la tos', 'el jarabe es el tema; la frase solo da su precio.'],
        ]),
      R('misma-frase', 'paraguas', 'A la salida',
        ['Llueve fuerte a la salida del colegio. Dora no tiene paraguas. Su compañero Luis abre el suyo y le dice: «Aquí caben dos».'],
        '¿Qué hace Luis con esa frase?', 'Le ofrece caminar juntos bajo su paraguas',
        'Dora se moja y Luis abre su paraguas: decirle que caben dos es ofrecerle un sitio.', [
          ['lit', 'Le informa de qué tamaño es su paraguas', 'eso dicen las palabras; dicha a Dora bajo la lluvia, es un ofrecimiento.'],
          ['cambio', 'Dora le pide a Luis que la lleve', 'la frase la dice Luis, no Dora.'],
          ['ext', 'Le pide que le compre un paraguas', 'nada en la situación habla de comprar.'],
          ['mun', 'Se burla de que Dora se moja', 'nada en la frase es burla: abre el paraguas y le hace sitio.'],
        ]),
      R('misma-frase', 'olla', 'La olla',
        ['En la cocina, Wilma acaba de sacar la olla del fuego. Su hermano menor estira la mano para destaparla, y ella le dice: «Está recién salida del fuego».'],
        '¿Qué hace Wilma con esa frase?', 'Le advierte que la olla quema',
        'su hermano va a tocar la olla: decirle que recién sale del fuego es advertirle que quema.', [
          ['lit', 'Le cuenta cuándo sacó la olla', 'eso dicen las palabras; con la mano de su hermano cerca, es una advertencia.'],
          ['ext', 'Lo invita a servirse la comida', 'nada en la frase invita: avisa que la olla quema.'],
          ['cambio', 'El hermano le avisa a Wilma que la olla quema', 'la frase la dice Wilma a su hermano.'],
          ['mun', 'Le pide que lave la olla', 'la olla recién sale del fuego: nadie habla de lavarla.'],
        ]),
    ],
  };

  const TIPOS_POR_IDEA = {
    'emisor-destinatario': ['papeles', 'papeles-examen'],
    deicticos: ['deictico', 'deictico-examen'],
    registro: ['registro', 'registro-examen'],
    'misma-frase': ['accion', 'accion-examen'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS = Object.keys(IDEA_DE);
  const NIVEL_T = Object.fromEntries(TIPOS.map(t => [t, /examen/.test(t) ? 3 : 2]));
  // El papel: un tipo y un mensaje por problema, ocho mensajes distintos.
  const PAPEL = { 'papel-1': ['papeles', 'posta'], 'papel-2': ['deictico', 'limpieza'], 'papel-3': ['registro', 'licencia'], 'papel-4': ['accion', 'sencillo'],
    'papel-5': ['papeles-examen', 'radio'], 'papel-6': ['deictico-examen', 'campeonato'], 'papel-7': ['registro-examen', 'alquiler'], 'papel-8': ['accion-examen', 'tarde'] };

  // El mensaje tal como se muestra: su nombre y lo que se ve de él (sin «De:» ni «Para:»).
  const mostrar = it => `${it.nombre}. ${it.cuerpo.join(' ')}`;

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

  return { id: ID, titulo: 'Situación comunicativa', generar, TIPOS_POR_IDEA, NIVEL: NIVEL_T, TIPOS, BANCO };
});
