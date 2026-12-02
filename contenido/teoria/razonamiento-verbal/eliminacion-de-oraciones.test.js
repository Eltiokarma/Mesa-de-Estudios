// Pruebas propias de «Eliminación de oraciones» (además del validador común de contenido/teoria/teoria.test.js). Miran
// las cinco ideas, rehechas por el contrato en la etapa 11 (2 dic; docs/etapa11/propuesta-verbal.md). Salen de las
// reglas que dejaron las auditorías de verbal (rutinas/auditoria/) y de las lecciones de las etapas 10 y 11:
//   R1. El glosario se lee antes de jugar: los ejemplos de los términos no traen la respuesta de ninguna predicción ni
//       copian una oración de sus figuras.
//   R2. En las hojas de examen, la respuesta nombra una alternativa; en el nivel 3 cada letra va una vez por idea y el
//       mismo lugar no repite letra entre ideas; en «Así se resuelve», cada letra cuatro veces en la unidad.
//   R5. La primera tarjeta de «Lee» muestra el texto en su soporte, y el mismo soporte abre el juego.
//   R9. Solo la paleta de lectura (i, o, f), y las marcas de oración entera con fondo (sin subrayado).
//   M7. Antes de responder, ninguna figura trae marcas ni colores; Predice sin Datos.
//   Eliminación: un juez aparte (la clave de abajo, escrita leyendo cada texto, sin las funciones de la unidad) confirma
//   la oración que sobra en cada texto; ninguna regla que no lee (largo, palabras del título, parecido, lugar) acierta
//   más que el azar más 10 puntos; dos incorrectas no comparten código.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./eliminacion-de-oraciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Kit = require('../../../nucleo/kit/kit.js');
const Glosario = require('../../../nucleo/glosario.js');
const codigos = require('../../razonamiento-verbal/codigos.json');
const fugas = require('../../../plantillas/eliminacion-oraciones/fugas.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x == null ? '' : typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : x.texto !== undefined ? x.texto : '') : String(x)).replace(/⁠/g, '');
const svg = (pieza, d) => Kit.piezas[pieza].dibujar(d.datos, d.estado || {});
const IDEAS = def.ideas;
const IDS = ['impertinencia', 'redundancia', 'incompatibilidad', 'tapar-y-releer', 'sin-criterio'];
const num = x => +plano(x).match(/Oración (\d)/i)[1];

// Juez aparte: el número de la oración que sobra en cada texto, por su título (2 dic, leído en scratchpad e11/rv/dump.txt).
const CLAVE = {
  'La esquila de la alpaca': 3, 'El cuy en la cocina': 2, 'La pileta de Juli': 2, 'Hervir el agua': 4,
  'La cancha nueva': 2, 'Los niños y las heladas': 3, 'La chacra de Mario': 4, 'La visita al museo': 5,
  'Las hierbas del huerto': 2, 'La final de vóley': 3, 'Los panes de doña Rosa': 4, 'El telar de cintura': 3,
  'Las lluvias y la siembra': 5, 'Las ollas de Pucará': 2, 'Los buses de Juliaca a Puno': 4, 'El periódico mural': 2,
  'La quinua sin amargor': 2, 'La vicuña': 3, 'Las islas de los uros': 4, 'El cultivo de la kañiwa': 5,
  'El colibrí': 2, 'El arreglo del reloj de Lampa': 5, 'El agua de lluvia del colegio': 2, 'La feria del libro': 3,
  'La trucha frita': 4, 'Cómo se baila el huaino': 2, 'La fibra de alpaca': 3, 'El maíz morado': 3,
  'La gaviota andina': 2, 'El papel reciclado': 4, 'El horario de la posta': 3, 'El trompo': 2,
  'Las papas de la feria': 5, 'La faena del canal': 3, 'Las llamas de carga': 4, 'El celular en clase': 2,
  'Las abejas y las flores': 3, 'La quena': 4, 'La cochinilla': 2, 'La olla a presión': 5, 'El queso de Ayaviri': 3,
  'La batería del celular': 4, 'La sal de Maras': 3, 'El arcoíris': 4, 'Las botellas del colegio': 5,
  'La alarma del celular': 2, 'El reloj de sol': 3, 'Los murciélagos': 4, 'La sangre en la altura': 2, 'El girasol': 3,
  'El brevete': 4, 'Los cactus': 5, 'El puente sobre el Ramis': 4, 'El viaje de estudios': 3,
  'Las lechugas del huerto': 2, 'La cancha de grass': 4, 'El pasaje a Juliaca': 3, 'El campeonato de fulbito': 4,
  'La laguna seca': 2, 'El club de lectura': 4, 'El nevado Allin Cápac': 5, 'Los queques de 5.º': 3,
  'El bus de las comunidades': 4, 'La radio comunal': 3, 'El horno solar': 5, 'Las clases de natación': 2,
  'El concurso de matemática': 4, 'El techo de la escuela': 3, 'La feria de Taraco': 4, 'El río Coata en febrero': 5,
  'El campeonato de ajedrez': 2, 'El nuevo paradero': 3, 'La cosecha de habas': 3, 'El equipo de vóley': 4,
  'La tienda de doña Juana': 2, 'El bus a Arequipa': 3, 'Las lluvias de enero': 4, 'El taller de robótica': 5,
  'Plantas que resisten las heladas': 4, 'El préstamo de pelotas': 4, 'El molle': 2, 'El tanque de agua': 3,
  'El mate de muña': 3, 'La caminata a Sillustani': 4, 'La entrada al museo': 5, 'El riego por goteo': 2,
  'La entrega de libretas': 4, 'La señal del celular': 3, 'La limpieza del aula': 4, 'El comedor escolar': 2,
  'La siembra de quinua': 3, 'La campaña de la vista': 4, 'El huerto en botellas': 5, 'El recibo del agua': 3,
  'El cuidado de los dientes': 5, 'El concurso de oratoria': 2, 'El quiosco saludable': 4,
  'La tarjeta del bus escolar': 3, 'La cuota de la promoción': 4, 'Las hierbas de la azotea': 3,
  'El colegio en vacaciones': 2, 'La vacunación de mascotas': 5, 'Los jugos de doña Carmen': 3,
  'La faena en la escuela': 4, 'Los paneles solares de la escuela': 4, 'El lavado de manos': 3, 'El burro de carga': 4,
  'La calle cerrada': 2, 'La mazamorra de calabaza': 3, 'El partido suspendido': 4, 'Las pilas usadas': 5,
  'La alpaca huacaya': 2, 'La gincana del aniversario': 3, 'La rana del Titicaca': 4, 'El agua del caño': 4,
  'La carrera escolar': 5, 'El sol del altiplano': 3, 'La siembra de papa': 4, 'La laguna con más agua': 2,
  'El taller de don Mario': 3, 'El yogur casero': 3, 'El polideportivo': 4, 'La vista y el celular': 5,
  'Los chullos de Taquile': 2, 'La taricaya': 3, 'La mochila de emergencia': 4, 'El examen de recuperación': 2,
  'La tara': 3, 'Las visitas del hospital': 4, 'El mercado nuevo de Ayaviri': 3,
};

// Auditoría y lector en frío (2 dic): por qué no sobra cada oración que se queda, leída en el texto (una nota por texto,
// con el número de cada oración que no sobra). La prueba exige que la nota nombre todas las que se quedan y ninguna más.
const NOTAS = {
  'La totora del Titicaca': '1 presenta la planta; 2 qué se teje; 3 que se come; 5 cómo se renueva',
  'La esquila de la alpaca': '1 primer paso (corral); 2 amarrar antes de cortar; 4 el corte del vellón',
  'La quinua sin amargor': '1 el problema (amargor); 3 cómo se lava («Para eso»); 4 la señal de la espuma; 5 cuándo está lista',
  'La vicuña': '1 casi desaparece; 2 cómo se la protegió; 4 cómo se usa hoy; 5 el resultado («esas medidas»)',
  'Las islas de los uros': '1 presenta las islas; 2 primer paso; 3 segundo paso («esos bloques»); 5 el mantenimiento',
  'El cultivo de la kañiwa': '1 presenta el grano; 2 cuándo se siembra; 3 qué aguanta en el campo; 4 cuándo se cosecha',
  'El colibrí': '1 de qué se alimenta; 3 cómo saca el néctar («sacarlo»); 4 su otro alimento',
  'El arreglo del reloj de Lampa': '1 se detuvo; 2 qué encontró el relojero; 3 cómo lo arregló; 4 el resultado',
  'El agua de lluvia del colegio': '1 qué junta el colegio; 3 adónde va el agua; 4 para qué se usa («ese tanque»)',
  'La feria del libro': '1 presenta la feria; 2 qué armó cada aula; 4 qué se hizo con los libros («los»); 5 qué pasó con lo que sobró',
  'La trucha frita': '1 los ingredientes; 2 primer paso; 3 segundo paso',
  'Cómo se baila el huaino': '1 cómo se baila; 3 el zapateo; 4 la fuga; 5 qué hacen en la fuga («Entonces»)',
  'El cuy en la cocina': '1 dónde se cría; 3 por qué en la cocina; 4 qué come allí (restos de la cocina)',
  'La pileta de Juli': '1 presenta la pileta; 3 de dónde cae el agua («Su agua»); 4 cómo se usa («su borde»)',
  'Hervir el agua': '1 la recomendación; 2 por qué; 3 cuánto basta',
  'La cancha nueva': '1 desde cuándo se usa; 3 quién la usa en el recreo; 4 cómo se reserva en la tarde',
  'Los niños y las heladas': '1 llegan heladas; 2 cómo deben venir los niños («Por eso»); 4 a qué hora empiezan las clases',
  'La chacra de Mario': '1 cómo riega; 2 de dónde baja el canal; 3 cuándo abre la compuerta; 5 el resultado («ese riego»)',
  'La visita al museo': '1 la visita; 2 qué vieron («Allí»); 3 qué explicó la guía; 4 qué hicieron al final',
  'Las hierbas del huerto': '1 presenta las hierbas; 3 la muña; 4 el huacatay; 5 qué se hace con ellas («Esas dos plantas»)',
  'La final de vóley': '1 la final; 2 hora de reunión; 4 el bus; 5 qué llevar',
  'Los panes de doña Rosa': '1 tres tipos de pan; 2 el de anís; 3 la chapla; 5 el de maíz',
  'El telar de cintura': '1 presenta el telar; 2 cómo se amarra; 4 cómo se tensan los hilos; 5 el resultado («Así»)',
  'Las lluvias y la siembra': '1 cuándo llueve; 2 cuándo no; 3 cuándo se siembra («Por eso»); 4 para qué («Así»)',
  'Las ollas de Pucará': '1 presenta las ollas; 3 la masa; 4 la forma («esa masa»); 5 el secado y la quema',
  'Los buses de Juliaca a Puno': '1 frecuencia; 2 duración; 3 cómo se paga; 5 último bus',
  'El periódico mural': '1 quién lo arma; 3 primer paso; 4 cada sección («su sección»); 5 cuándo se pega',
  'La cocina mejorada': '1 cómo cocinan; 2 el daño del humo («esa leña»); 3 qué hace la cocina (dice más que la 4: la chimenea); 5 ahorra leña',
  'La fibra de alpaca': '1 dónde se produce; 2 abriga y es suave (dice más que la 3); 4 su uso («Por su suavidad» retoma la 2)',
  'La sal de Maras': '1 de dónde se saca; 2 el manantial salado (dice más que la 3); 4 la evaporación; 5 la cosecha («esa costra»)',
  'El arcoíris': '1 cuándo aparece; 2 la gota separa colores (dice más que la 4); 3 dónde debe estar el sol; 5 a qué hora se ve («Por eso»)',
  'Las botellas del colegio': '1 qué junta; 2 quién las paga y cómo (dice más que la 5); 3 qué se compró («ese dinero»); 4 menos plástico en el río',
  'La alarma del celular': '1 para qué sirve (dice más que la 2); 3 si se aplaza; 4 volumen que sube; 5 suena aunque esté en silencio',
  'El reloj de sol': '1 marca la hora con la sombra de una varilla (dice más que la 3); 2 cómo gira la sombra; 4 cuándo no sirve',
  'Los murciélagos': '1 cuándo cazan; 2 lanzan sonidos para ubicar presas (dice más que la 4); 3 el rebote («Esos sonidos»); 5 el eco',
  'La sangre en la altura': '1 más glóbulos rojos en la altura (dice más que la 2); 3 qué hacen («Esos glóbulos»); 4 para qué («Así»)',
  'El girasol': '1 el joven sigue al sol (dice más que la 3); 2 qué hace de noche; 4 cuando madura; 5 para qué («Así»)',
  'El brevete': '1 examen de reglas; 2 el de manejo, después de aprobar (dice más que la 4); 3 qué se evalúa («el circuito»)',
  'Los cactus': '1 dónde viven; 2 guardan agua; 3 espinas que pierden poca agua (dice más que la 5); 4 el resultado («Por eso»)',
  'El maíz morado': '1 dónde se cultiva; 2 de dónde sale el color, con su nombre (dice más que la 3); 4 su uso',
  'La gaviota andina': '1 dónde vive, con nombre (dice más que la 2); 3 color en época de crías; 4 qué come',
  'El papel reciclado': '1 qué es reciclar papel (dice más que la 4); 2 primer paso; 3 segundo paso («Esa pasta»)',
  'El horario de la posta': '1 días y horas (dice más que la 3); 2 los domingos; 4 cuándo llegar a una cita',
  'El trompo': '1 qué es y cómo gira (dice más que la 2); 3 cómo se lanza; 4 qué pasa al jalar',
  'Las papas de la feria': '1 presenta las variedades; 2 en qué se diferencian (dice más que la 5); 3 la huayro; 4 la amarilla',
  'La faena del canal': '1 cuándo y a qué hora (dice más que la 3); 2 qué manda cada familia; 4 la multa; 5 el almuerzo',
  'Las llamas de carga': '1 qué hacían; 2 cuánto cargaban y en qué viajes (dice más que la 4); 3 qué pasaba con más peso; 5 los arrieros',
  'El celular en clase': '1 guardado en la mochila (dice más que la 2); 3 cuándo se usa; 4 en el recreo; 5 para qué («Así»)',
  'Las abejas y las flores': '1 llevan polen, y lo dicen (dice más que la 3); 2 para qué («eso»); 4 el néctar; 5 cuántas flores visitan',
  'La quena': '1 qué es; 2 seis arriba y uno abajo (dice más que la 4); 3 cómo cambia la nota; 5 cómo suena',
  'La cochinilla': '1 qué es y dónde vive (dice más que la 2); 3 el tinte; 4 qué colorea («Ese tinte»); 5 el Perú lo produce',
  'La olla a presión': '1 cocina más rápido que una común (dice más que la 5); 2 la tapa; 3 la presión («Así»); 4 útil en la altura',
  'El queso de Ayaviri': '1 con qué leche; 2 cuajar, cortar, prensar (dice más que la 3); 4 salar y madurar; 5 su sabor',
  'La batería del celular': '1 el brillo la gasta (dice más que la 4); 2 GPS y datos; 3 el frío; 5 bajar el brillo («Por eso»)',
  'La biblioteca del colegio': '1 abrió en marzo (lo que el texto afirma); 2 presta desde entonces; 3 contraste de los sábados; 5 donaciones',
  'El puente sobre el Ramis': '1 terminado el 2 de mayo; 2 otro momento (el año pasado); 3 lo usan desde junio; 5 de dónde vino la madera',
  'La feria de Taraco': '1 los domingos (lo afirmado); 2 qué se vende («Allí»); 3 contraste de la hora; 5 el mediodía',
  'El río Coata en febrero': '1 creció en febrero (lo afirmado); 2 qué cubrió («Sus aguas»); 3 abril, otro momento; 4 la siembra',
  'El campeonato de ajedrez': '1 ganó; 3 una sola derrota; 4 las seis victorias; 5 viaja al regional («ese título»)',
  'El nuevo paradero': '1 está frente al mercado (lo afirmado); 2 dónde estaba antes; 4 por qué («El cambio»); 5 contraste de los vecinos',
  'La cosecha de habas': '1 buena cosecha; 2 las heladas no dañaron (lo afirmado); 4 en la feria hubo habas («Por eso»)',
  'El equipo de vóley': '1 invicto este año (lo afirmado); 2 seis victorias; 3 el año pasado, otro momento; 5 la capitana',
  'La tienda de doña Juana': '1 abrió en enero (lo afirmado); 3 cómo le va; 4 qué vende',
  'El bus a Arequipa': '1 salió a las ocho (lo afirmado); 2 llegó tarde; 4 por qué («El retraso»); 5 la cena',
  'Las lluvias de enero': '1 llovió en enero (lo afirmado); 2 el barro; 3 julio, otro momento',
  'El taller de robótica': '1 gratuito (lo afirmado); 2 días; 3 materiales; 4 inscripción',
  'El viaje de estudios': '1 15 de octubre (lo afirmado); 2 hora de salida; 4 qué llevar',
  'Las lechugas del huerto': '1 crecieron rápido (lo afirmado); 3 el riego; 4 la cosecha',
  'La cancha de grass': '1 se inauguró; 2 el partido de ese día (lo afirmado); 3 contraste de la lluvia',
  'El pasaje a Juliaca': '1 cuesta tres soles (lo afirmado); 2 los escolares; 4 cuánto costaba antes',
  'El campeonato de fulbito': '1 empieza este domingo (lo afirmado); 2 cuántos equipos; 3 dónde',
  'La laguna seca': '1 se secó (lo afirmado); 3 por qué; 4 contraste de los pozos; 5 hoy, otro momento',
  'El club de lectura': '1 los viernes (lo afirmado); 2 qué leen; 3 contraste de cuántos son; 5 lo de diciembre',
  'El nevado Allin Cápac': '1 desde dónde se ve; 2 siempre nevado (lo afirmado); 3 las nubes; 4 cuándo mirarlo («Por eso»)',
  'Los queques de 5.º': '1 vendió todo (lo afirmado); 2 antes del mediodía; 4 qué comprarán; 5 contraste de la lluvia',
  'El bus de las comunidades': '1 un bus los recoge (lo afirmado); 2 la hora («Pasa»); 3 los sábados, caso aparte; 5 vacaciones, otro momento',
  'La radio comunal': '1 transmite desde 2019 (lo afirmado); 2 idiomas; 4 los avisos; 5 contraste del alcance',
  'El horno solar': '1 sin gas ni leña (lo afirmado); 2 con la luz del sol; 3 las paredes negras; 4 contraste de los días nublados',
  'Las clases de natación': '1 gratuitas (lo afirmado, y la 3 lo confirma); 3 los turnos; 4 el turno de niños; 5 los lunes, caso aparte',
  'El concurso de matemática': '1 quedó primero (lo afirmado); 2 cómo resolvió; 3 el año pasado, otro momento; 5 quién lo preparó',
  'El techo de la escuela': '1 cambió el techo (lo afirmado); 2 por qué; 4 contraste de la obra; 5 planchas nuevas',
  'Préstamo de libros': '1 presta por una semana (dice más que la 5); 2 qué se muestra; 3 los diccionarios, caso aparte; 4 la sala («Por eso»)',
  'Plantas que resisten las heladas': '1 qué plantas y qué heladas (dice más que la 4); 2 el caso de la papa amarga; 3 dónde se siembra («esa papa»)',
  'El cuidado de los dientes': '1 la recomendación; 2 cuándo («Es decir»); 3 sin cepillo; 4 para qué («Así»)',
  'El concurso de oratoria': '1 inscripción hasta el viernes (dice más que la 2); 3 1.º no participa, caso aparte; 4 cinco minutos; 5 cómo se mide («Ese tiempo»)',
  'El quiosco saludable': '1 solo sin octógonos (lo afirmado); 2 qué ya no vende; 3 qué vende; 5 el emoliente',
  'La tarjeta del bus escolar': '1 cada alumno muestra la tarjeta al chofer (dice más que la 3); 2 qué tiene; 4 quien la olvida, caso aparte; 5 para qué («Así»)',
  'La cuota de la promoción': '1 cada alumno, diez soles, para el viaje (dice más que la 4); 2 los hermanos, caso aparte; 3 dónde se guarda',
  'Las hierbas de la azotea': '1 presenta las hierbas; 2 cuáles; 4 cómo las riega; 5 para qué',
  'El colegio en vacaciones': '1 abre solo la biblioteca (lo afirmado); 3 su horario («Esa biblioteca»); 4 los lunes, caso aparte',
  'La vacunación de mascotas': '1 gratuita, contra la rabia, el domingo (dice más que la 5); 2 dónde; 3 las enfermas, caso aparte; 4 qué hacen sus dueños',
  'Los jugos de doña Carmen': '1 todos a cuatro soles (lo afirmado); 2 el caso de papaya y piña; 4 el horario',
  'La faena en la escuela': '1 la faena; 2 qué llevó cada familia; 3 el color; 5 el almuerzo',
  'El préstamo de pelotas': '1 presta pelotas en el recreo (dice más que la 4); 2 las de vóley, caso aparte; 3 cuándo se devuelven',
  'El molle': '1 aguanta la sequía; 3 dónde crece («Por eso»); 4 sus frutos',
  'El tanque de agua': '1 se llena en la mañana (lo afirmado); 2 los miércoles, caso aparte; 4 a qué da agua',
  'El mate de muña': '1 hojas en agua hirviendo (dice más que la 3); 2 tapar y reposar; 4 a los niños, más diluido',
  'La caminata a Sillustani': '1 la caminata; 2 qué veremos («Allí»); 3 quien no puede caminar, caso aparte',
  'La entrada al museo': '1 cinco soles, al museo (dice más que la 5); 2 escolares gratis; 3 domingos libres; 4 para qué sirve el dinero',
  'El riego por goteo': '1 qué es; 3 cuánto ahorra («Así»); 4 el caso de los huertos; 5 el cuidado de las mangueras',
  'La entrega de libretas': '1 viernes a las cuatro (lo afirmado); 2 qué hará cada padre; 3 quien no puede venir; 5 sin clases en la tarde',
  'La señal del celular': '1 más señal arriba y por qué (dice más que la 3); 2 las ondas van rectas; 4 los cerros las cortan («Por eso»); 5 el caso del Colca',
  'La limpieza del aula': '1 un grupo por semana; 2 qué hace; 3 si alguien falta; 5 la revisión del delegado',
  'El comedor escolar': '1 almuerzo para los de las comunidades (dice más que la 2); 3 los que viven cerca; 4 quién cocina; 5 el caso del lunes',
  'La siembra de quinua': '1 en tierra húmeda; 2 qué pasa en tierra seca; 4 a poca profundidad; 5 cómo cubrirlas («Por eso»)',
  'La campaña de la vista': '1 gratuita (lo afirmado); 2 cuándo y dónde; 3 la receta; 5 en qué consiste',
  'El huerto en botellas': '1 presenta el huerto; 2 la botella cortada sirve de maceta (dice más que la 5); 3 qué sembramos; 4 el caso de la cebollita',
  'El recibo del agua': '1 cuándo llega; 2 dónde se paga; 4 la mora, caso aparte; 5 qué es la mora («Esa mora»)',
  'La feria de ciencias': '1 fecha; 2 experimentos con reciclados (dice más que la 4); 3 el caso del horno; 5 el jurado',
  'Los paneles solares de la escuela': '1 instaló paneles; 2 luz en las aulas; 3 las computadoras («esa energía»); 5 cómo era antes',
  'El yogur casero': '1 calentar y entibiar; 2 una cucharada de yogur natural (dice más que la 3); 4 tapar y abrigar; 5 el resultado',
  'El polideportivo': '1 lunes a sábado (lo afirmado); 2 qué hay («Allí»); 3 el gorro; 5 los menores',
  'La vista y el celular': '1 la pantalla cansa; 2 descansar («Por eso»); 3 qué hacer en el descanso; 4 no usarlo a oscuras',
  'Los chullos de Taquile': '1 los hombres tejen chullos (dice más que la 2); 3 qué dicen los colores; 4 para qué («Así»); 5 desde cuándo se aprende',
  'La taricaya': '1 qué es; 2 dónde pone huevos; 4 quién cuida esas playas («Por eso»)',
  'La mochila de emergencia': '1 la recomendación; 2 la lista exacta (dice más que la 4); 3 dónde ponerla; 5 cada cuánto se cambia',
  'El examen de recuperación': '1 el lunes 8 (lo afirmado, y la 3 lo confirma); 3 quiénes («Ese lunes»); 4 contraste de la duración',
  'La tara': '1 qué es; 2 el polvo; 4 las vainas curten cuero; 5 el caso de los zapatos («ellas»)',
  'Las visitas del hospital': '1 de tres a cinco (dice más que la 4); 2 una persona; 3 los niños, caso aparte',
  'El mercado nuevo de Ayaviri': '1 abrirá en junio (lo afirmado); 2 cuántos puestos; 4 mientras tanto, en la plaza; 5 contraste del tamaño',
  'El lavado de manos': '1 el jabón quita microbios (dice más que la 3); 2 cuánto frotar; 4 el secado',
  'El burro de carga': '1 para qué sirve; 2 cuánto carga; 3 cómo camina',
  'La calle cerrada': '1 cerrada toda la semana (lo afirmado); 3 por dónde pasan los autos; 4 contraste de los peatones',
  'La mazamorra de calabaza': '1 cocinar la calabaza; 2 aplastar y endulzar; 4 cómo se sirve',
  'El partido suspendido': '1 se suspendió (lo afirmado); 2 cuándo se juega; 3 el entrenamiento',
  'Las pilas usadas': '1 no van a la basura; 2 por qué; 3 las cajas («Por eso»); 4 dónde están («Esas cajas»)',
  'La alpaca huacaya': '1 fibra rizada que crece a los costados (dice más que la 2); 3 contraste de la suri; 4 es la más común; 5 la que más se vende («Por eso»)',
  'La gincana del aniversario': '1 viernes en la mañana (lo afirmado); 2 quiénes; 4 si llueve; 5 el premio',
  'La rana del Titicaca': '1 vive bajo el agua; 2 respira por la piel; 3 para qué los pliegues («Esos pliegues»); 5 el peligro',
  'El agua del caño': '1 cerrar el caño y usar un vaso (dice más que la 4); 2 cuánto bota un caño; 3 cuánto se ahorra («Así»); 5 el caso de una familia',
  'La carrera escolar': '1 sale de la plaza de Juliaca (dice más que la 5); 2 dónde termina; 3 el control médico; 4 los de primer grado, caso aparte',
  'El sol del altiplano': '1 quema más que en la costa (lo afirmado); 2 por qué; 4 qué usar («Por eso»); 5 aunque haga frío',
  'La siembra de papa': '1 preparar la tierra; 2 la chaquitaclla («Ese arado»); 3 las semillas; 5 tapar',
  'La laguna con más agua': '1 cada año más agua (lo afirmado); 3 las lluvias; 4 las queñuas; 5 qué hacen («Esos árboles»)',
  'El taller de don Mario': '1 bicicletas y triciclos (dice más que la 3); 2 qué cambia; 4 los domingos; 5 cuánto cobra',
};

// Todos los ejercicios con un texto: { q, t, o, s } (s: la que la unidad da por correcta).
function ejercicios() {
  const out = [];
  const hoja = d => d.hojas[0];
  for (const idea of IDEAS) {
    const ps = idea.predice, h = hoja(ps.dibujo.datos);
    out.push({ idea, q: 'predice', t: h.titulo, o: h.oraciones.map(x => x.t), s: num(ps.opciones.find(x => x.correcta).texto) });
    idea.ejemplos.forEach((e, k) => { const h2 = hoja(e.figura.datos); out.push({ idea, q: `ejemplo ${k + 1}`, e, t: h2.titulo, o: h2.oraciones.map(x => x.t), s: num(e.respuesta) }); });
    for (let s = 0; s < 4; s++) { const R = idea.resuelve.generar(s), h2 = hoja(R.dibujo.datos); out.push({ idea, q: `resuelve ${s}`, R, t: h2.titulo, o: h2.oraciones.map(x => x.t), s: num(R.respuesta) }); }
    for (let s = 0; s < 6; s++) { const A = idea.ahoraTu.generar(s), h2 = hoja(A.dibujo.datos); out.push({ idea, q: `ahora tú ${s}`, A, t: h2.titulo, o: h2.oraciones.map(x => x.t), s: num(A.opciones.find(x => x.correcta).texto) }); }
  }
  return out;
}
const TODOS = ejercicios();
const UNICOS = [...new Map(TODOS.map(x => [x.t, x])).values()];

test('la unidad tiene las cinco ideas en orden, cada término del glosario trae tres ejemplos y cada idea estrena los suyos', () => {
  assert.deepEqual(IDEAS.map(i => i.id), IDS);
  for (const g of def.glosario) assert.ok((g.ejemplos || []).length >= 3 && g.simple, `«${g.termino}»: simple y tres ejemplos`);
  assert.deepEqual(Glosario.porIdea(def).map(l => l.map(g => g.termino)), [['eliminar', 'aspecto', 'impertinencia'], ['redundancia', 'dato nuevo'],
    ['incompatibilidad', 'compatible'], ['suprimir', 'excepción'], ['criterio', 'candidata']]);
  for (const i of IDEAS) {
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu'], i.id);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('con calidad 2 (simulada), el validador no encuentra nada (200 semillas) y la unidad no agrega excepciones', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('juez aparte: cada texto tiene la oración que sobra que dice la clave, y la clave conoce todos los textos', () => {
  assert.equal(UNICOS.length, Object.keys(CLAVE).length, 'un título por texto');
  for (const x of TODOS) assert.equal(x.s, CLAVE[x.t], `${x.idea.id} ${x.q} «${x.t}»`);
});

test('fugas: la que sobra no se adivina por su largo, sus palabras, su parecido con otra ni su lugar', () => {
  const r = fugas(UNICOS.map(x => ({ t: x.t, o: x.o, s: x.s })));
  for (const [k, v] of Object.entries(r)) if (k !== 'azar') assert.ok(v <= r.azar + 0.11, `${k}: ${(100 * v).toFixed(0)} % contra ${(100 * r.azar).toFixed(0)} % al azar`);
  const cinco = UNICOS.filter(x => x.o.length === 5), f = {};
  for (const x of cinco) f[x.s] = (f[x.s] || 0) + 1;
  assert.ok(Math.max(...Object.values(f)) / cinco.length <= 0.31, `un lugar pasa del 30 %: ${JSON.stringify(f)}`);
});

for (const idea of IDEAS) {
  const k = IDEAS.indexOf(idea) + 1;
  const figs = [];
  for (const t of idea.lee.tarjetas) if (t.dibujo) figs.push({ q: 'lee', d: t.dibujo, antes: true });
  for (const v of Teoria.grilla(idea.juega.controles)) figs.push({ q: `juega ${JSON.stringify(v)}`, d: idea.juega.dibujo(v) });
  figs.push({ q: 'predice', d: idea.predice.dibujo, antes: true }, { q: 'revelar', d: idea.predice.revelar });
  idea.mira.pasos.forEach((p, n) => figs.push({ q: `mira ${n + 1}`, d: { datos: idea.mira.datos, estado: p.estado } }));
  for (let s = 0; s < 8; s++) {
    const R = idea.resuelve.generar(s), A = idea.ahoraTu.generar(s);
    figs.push({ q: `resuelve ${s}`, d: R.dibujo, antes: true }, { q: `ahora tú ${s}`, d: A.dibujo, antes: true }, { q: `ahora tú ${s} solución`, d: A.solucion.dibujo });
    for (const p of R.pasos) if (p.dibujo) figs.push({ q: `resuelve ${s} paso`, d: p.dibujo });
  }
  idea.ejemplos.forEach((e, n) => figs.push({ q: `ejemplo ${n + 1}`, d: e.figura, antes: true }));

  test(`idea ${k} (${idea.id}) · R9: solo la paleta de lectura; las oraciones marcadas, con fondo y sin subrayado`, () => {
    for (const f of figs) {
      const s = svg('rv-soporte', f.d);
      assert.ok(!/var\(--c-(d|h)\)/.test(s), `${f.q}: verde o carmín`);
      assert.ok(!/NaN|undefined/.test(s), f.q);
      if (Object.keys((f.d.estado || {}).marcas || {}).some(id => /^[schk]\d$/.test(id))) assert.ok(f.d.estado.fondo, `${f.q}: marcas sin fondo`);
    }
  });

  test(`idea ${k} · M7: antes de responder, ninguna figura trae marcas; Predice sin Datos`, () => {
    for (const f of figs.filter(x => x.antes)) assert.ok(!Object.keys(f.d.estado || {}).length || !Object.keys(f.d.estado.marcas || {}).length, f.q);
    assert.ok(!idea.predice.datos, 'Predice sin Datos');
  });

  test(`idea ${k} · R5: la primera tarjeta de «Lee» muestra el texto en su soporte, el mismo que abre el juego`, () => {
    const t = idea.lee.tarjetas[0], j = idea.juega.dibujo(Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor])));
    assert.equal(t.pieza, 'rv-soporte');
    assert.equal(t.dibujo.datos.hojas[0].titulo, j.datos.hojas[0].titulo);
  });

  test(`idea ${k} · una sola combinación de la grilla cumple la misión, y no está cumplida al abrir`, () => {
    const g = Teoria.grilla(idea.juega.controles), ok = g.filter(v => idea.juega.mision.logrado(v));
    assert.equal(ok.length, 1);
    const ini = Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!idea.juega.mision.logrado(ini));
  });

  test(`idea ${k} · dos incorrectas de una predicción o de un «Ahora tú» no comparten código, y todos están registrados`, () => {
    const grupos = [idea.predice.opciones, idea.mundo.pregunta.opciones];
    for (let s = 0; s < 6; s++) grupos.push(idea.ahoraTu.generar(s).opciones);
    for (const ops of grupos) {
      const cods = ops.filter(o => !o.correcta).map(o => o.error);
      assert.equal(new Set(cods).size, cods.length, JSON.stringify(cods));
      for (const c of cods) assert.ok(codigos[c], `${c} no está en codigos.json`);
      for (const o of ops.filter(x => !x.correcta)) assert.ok(/^(Es cierto|Bien)/.test(o.siFuera), o.siFuera);
    }
  });

  test(`idea ${k} · R2: en el nivel 3, la respuesta nombra su alternativa y cada letra va una vez`, () => {
    const n3 = idea.ejemplos.filter(e => e.nivel === 3);
    const Ls = n3.map(e => plano(e.respuesta)[0]);
    assert.deepEqual([...Ls].sort(), ['A', 'B', 'C', 'D', 'E']);
    for (const e of n3) assert.equal(e.alternativas['ABCDE'.indexOf(plano(e.respuesta)[0])], `Oración ${num(e.respuesta)}`);
  });

  test(`idea ${k} · «Ahora tú» no repite un texto de la predicción, de «Así se resuelve», de los ejemplos ni del juego`, () => {
    const otros = new Set([idea.predice.dibujo.datos.hojas[0].titulo, idea.juega.dibujo({ k: 0 }).datos.hojas[0].titulo,
      ...idea.ejemplos.map(e => e.figura.datos.hojas[0].titulo), ...[0, 1, 2, 3].map(s => idea.resuelve.generar(s).dibujo.datos.hojas[0].titulo)]);
    for (let s = 0; s < 6; s++) assert.ok(!otros.has(idea.ahoraTu.generar(s).dibujo.datos.hojas[0].titulo), `ahora tú ${s}`);
  });
}

test('las hojas de nivel 3 no repiten letra en el mismo lugar entre ideas, y «Así se resuelve» reparte cada letra cuatro veces', () => {
  for (let n = 0; n < 5; n++) {
    const Ls = IDEAS.map(i => plano(i.ejemplos.filter(e => e.nivel === 3)[n].respuesta)[0]);
    assert.equal(new Set(Ls).size, 5, `lugar ${n + 1}: ${Ls}`);
  }
  const f = {};
  for (const i of IDEAS) for (let s = 0; s < 4; s++) { const L = plano(i.resuelve.generar(s).respuesta)[0]; f[L] = (f[L] || 0) + 1; }
  assert.deepEqual(f, { A: 4, B: 4, C: 4, D: 4, E: 4 });
});

test('R1: el glosario no trae la respuesta de ninguna predicción ni copia una oración de las figuras', () => {
  const frases = UNICOS.flatMap(x => x.o).map(o => o.toLowerCase());
  for (const g of def.glosario) for (const t of [g.simple, g.def, ...g.ejemplos]) {
    for (const o of frases) assert.ok(!t.toLowerCase().includes(o.slice(0, -1)), `«${g.termino}» copia «${o}»`);
  }
});

test('texto visible: sin «_» ni «^» crudos, sin Ilave, sin pista, contexto, conclusión, síntesis ni paráfrasis; chicha solo morada', () => {
  const todo = JSON.stringify(def, (k, v) => (typeof v === 'function' ? undefined : v)) + JSON.stringify(TODOS.map(x => [x.A, x.R]));
  assert.ok(!/Ilave/.test(todo));
  for (const p of ['pista', 'contexto', 'conclusión', 'síntesis', 'paráfrasis']) assert.ok(!new RegExp(`\\b${p}`, 'i').test(todo.replace(/"(fuente|url|titulo)":"[^"]*"/g, '')), p);
  assert.ok(!/chicha(?! morada)/i.test(todo));
  const visible = TODOS.flatMap(x => x.o).join(' ') + plano(IDEAS.map(i => [i.lee.tarjetas.map(t => t.texto), i.regla.texto, i.regla.condicion, i.mira.pasos.map(p => p.texto)]));
  assert.ok(!/[_^]/.test(visible));
});

test('el juego de la idea 5: tachar las cuatro alternativas de las oraciones que el texto necesita deja la correcta', () => {
  const j = IDEAS[4].juega, g = Teoria.grilla(j.controles), ok = g.find(v => j.mision.logrado(v));
  const sin = 'abcde'.split('').filter(c => !ok[c]);
  assert.equal(sin.length, 1);
  assert.equal(plano(j.lectura(ok)), `Queda la ${sin[0].toUpperCase()}: sin la 4 no se pierde nada`);
});

test('juez aparte: cada texto trae su nota, que nombra cada oración que se queda y no la que sobra', () => {
  const nums = n => [...n.matchAll(/(?:^|; )(\d) /g)].map(m => +m[1]);
  for (const x of UNICOS) {
    assert.ok(NOTAS[x.t], `«${x.t}» sin nota`);
    assert.deepEqual(nums(NOTAS[x.t]), x.o.map((_, j) => j + 1).filter(j => j !== x.s), `«${x.t}»`);
  }
});

// Auditoría y lector en frío (2 dic): textos que admitían una segunda oración (un «ese mes» que retomaba otro mes, un
// «en marzo» sin año, dos datos que chocaban sin que el resto eligiera, una oración de otro aspecto, una que dependía de
// la que sobra, una redundante que además chocaba con un caso aparte). Cada arreglo, comprobado en el texto que ve el
// alumno.
test('relecturas del auditor: los textos que admitían dos respuestas quedan con una', () => {
  const T = Object.fromEntries(UNICOS.map(x => [x.t, x.o]));
  for (const i of IDEAS) for (const t of i.lee.tarjetas) if (t.dibujo && t.dibujo.datos.hojas) { const h = t.dibujo.datos.hojas[0]; T[h.titulo] = h.oraciones.map(o => o.t); }
  const tiene = (t, k, re) => assert.ok(re.test(T[t][k - 1]), `«${t}», oración ${k}: ${T[t][k - 1]}`);
  tiene('El río Coata en febrero', 5, /^Aquel febrero/);
  tiene('Las lluvias de enero', 4, /^Aquel enero/);
  tiene('El equipo de vóley', 4, /de este año/);
  tiene('El bus de las comunidades', 4, /^A los alumnos de las comunidades/);
  tiene('El nuevo paradero', 3, /sigue junto a la plaza/);
  tiene('Las clases de natación', 3, /en ninguno se paga/);
  tiene('El examen de recuperación', 3, /^Ese lunes/);
  tiene('La cosecha de habas', 4, /^Por eso/);
  tiene('El reloj de sol', 3, /^Esa mancha oscura sirve para saber la hora\.$/);
  tiene('La cuota de la promoción', 4, /^Al mes, la cuota/);
  tiene('La alpaca huacaya', 2, /lleno de rizos/);
  tiene('El agua del caño', 5, /familia de cuatro/);
  tiene('Préstamo de libros', 5, /^El plazo/);
  tiene('La tarjeta del bus escolar', 3, /^Al entrar al bus/);
  tiene('La entrada al museo', 5, /^Para un adulto/);
  const todas = Object.values(T).flat().join(' ');
  for (const viejo of ['Ese mes,', 'Aun así, el precio', 'Con esa papa se prepara el chuño', 'Una sola colmena', 'Nadie viaja sin', 'Mes a mes, todos',
    'En la ducha pasa lo mismo', 'Con ella, el humo']) assert.ok(!todas.includes(viejo), viejo);
  // Títulos que cubrían menos que sus oraciones (una oración del texto quedaba fuera del título).
  for (const t of ['Abrigo para las heladas', 'El descanso de la vista']) assert.ok(!T[t], t);
  // La predicción de la idea 4 (cuaderno de Elena): la 3 ya no habla del chuño, sino de dónde se siembra esa papa.
  assert.ok(/se siembra en las partes más altas/.test(plano(IDEAS[3].predice.dibujo.datos.hojas[0].oraciones.map(o => o.t))));
});

test('lector en frío: la hoja de examen de un ejemplo no repite las alternativas, y la misión no dice «no extraña»', () => {
  for (const i of IDEAS) {
    for (const e of i.ejemplos.filter(x => x.nivel === 3)) assert.ok(!(e.figura.datos.alternativas || []).length, `${i.id}: «${e.titulo}»`);
    assert.ok(!/extraña/.test(i.juega.mision.texto), i.id);
  }
  const malas = IDEAS.flatMap(i => i.ejemplos.filter(e => e.nivel === 3).flatMap(e => e.solucion.slice(1).map(p => plano(p.texto))));
  for (const m of malas) assert.ok(!/habla del aspecto con otras palabras|pero aporta\b/.test(m), m);
});

test('«En el mundo»: sin jerga de computación (compilador, GCC, enlaces rotos) y con fuentes de hechos cercanos', () => {
  const todo = JSON.stringify(IDEAS.map(i => i.mundo));
  for (const p of ['GCC', 'compilador', 'código muerto', 'Pew', 'RFC', 'enlace roto']) assert.ok(!todo.includes(p), p);
  assert.match(IDEAS[3].mundo.fuente, /Machu Picchu/);
  assert.match(IDEAS[4].mundo.fuente, /MINSA/);
});
