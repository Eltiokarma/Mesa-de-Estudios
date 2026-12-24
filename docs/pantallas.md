# Las otras pantallas: auditoría y propuestas

22 de diciembre de 2026, rama `claude/laboratorio-pantalla`. Segunda parte del pedido de Gerson: «después ya vamos a mejorar todas las otras secciones». El laboratorio y los momentos «Juega» y «Mira» están en `docs/laboratorio.md`. Aquí va lo demás: Ideas, Ejemplos, Glosario, ejercicios (práctica, lápiz y papel, simulacro) y dejar una pregunta.

Cómo se midió: `node herramientas/laboratorio/auditar-pantallas.js <carpeta> [unidad]` recorre las pantallas de una unidad en 1366×768 y 360×780, captura cada una y mide cuántas pantallas de alto tiene, cuánto ancho usa, los botones principales a la vista, las zonas de toque de menos de 44 px, el texto cortado y el desborde. Se corrió sobre Estática. Las maquetas de las propuestas se hicieron sobre la app real, inyectando estilos, sin tocar el código.

## Lo que se arregló (fallas claras y chicas)

1. **Lápiz y papel.** Cada problema era un solo párrafo con el enunciado, «Datos: …» y «Alternativas: A) … B) …» corridos, y «μ_s» sin subíndice. Ahora el enunciado va solo, los datos en su caja (uno por renglón) y las alternativas una por una; «Ver respuesta» mide 44 px de alto (medía 23). `partirPapel()` en `app/app.js` parte el texto al mostrarlo: los 2780 problemas de `plantillas/*/papel.json` no se tocaron (1193 traen alternativas y 1238 traen datos, todos con el mismo formato). En celular la pantalla pasó de 4,9 a 6,6 pantallas de alto: más larga, pero se lee.
2. **Subíndices griegos.** `conSub` no reconocía «μ_s», «θ_1» y similares; ahora sí, en todas las pantallas que lo usan.
3. **Cabecera del tema en celular.** «Estática: equilibrio y torque» ocupaba tres renglones; con el dibujo en 44 px y el título en 18 px ocupa dos y se ve entero el renglón «Teoría · 0 de 6 terminadas».
4. **Ideas en celular.** La píldora «Sigue aquí» partía el título de la idea en tres renglones; ahora baja a su propio renglón.
5. **Aviso «Las palabras con puntos debajo se tocan».** Reaparecía en cada momento hasta cerrarlo; ahora sale una vez por visita.
6. **Aviso «Arrastra los círculos…»** ya no hereda el fondo del botón «Pista» (hecho en la primera parte).

## Propuestas, de lo que más estorba a lo que menos

Gerson las vio el 24 de diciembre y eligió: «Todas menos la 2». Van tal como se le presentaron; lo construido está en la sección que sigue.

1. **Ejemplos: 21 pantallas de alto en celular (12 en computadora).** Todos los ejemplos de la idea salen abiertos, con su solución, y arriba van seis fichas de idea apiladas que llenan la primera pantalla. Propuesta: la solución plegada bajo «Ver cómo se resuelve» (el alumno intenta primero) y el selector de idea en una barra como la del laboratorio («Idea 1 de 6 · … · Cambiar»). Con solo plegar la solución baja a 15 pantallas; con la barra, la primera pantalla ya muestra el primer ejemplo. Decisión de Gerson: ¿la solución plegada o a la vista?
2. **Práctica y simulacro en celular: las alternativas no entran en la primera pantalla.** Antes de la pregunta van el enunciado y una caja de datos de 4 o 5 renglones; la pregunta («¿Cuánto se estira el resorte?») llega después y las alternativas quedan abajo. Propuesta: los datos plegados en «Datos y convenciones (4)», que se abre con un toque; así la pregunta y tres alternativas entran en la primera pantalla. Decisión de Gerson: los datos son parte del contrato «se entiende sin profesor»; plegarlos los deja a un toque, no a la vista.
3. **Lápiz y papel: las alternativas están a la vista y la indicación dice «antes de mirar las alternativas».** Propuesta: plegarlas bajo «Ver alternativas», como la respuesta. No lo hice porque cambia cómo se usa la hoja (y cómo se imprime).
4. **Ideas en computadora: media pantalla sin usar.** La tarjeta se queda en 860 px y el dibujo sale de unos 190 px. Propuesta: 1120 px de ancho y el dibujo a 420 px. Sube de 4,1 a 4,6 pantallas de alto, pero cada idea se entiende de un vistazo.
5. **Ejercicios en computadora: la práctica del tema ocupa media pantalla** y las seis ideas van apiladas. Propuesta: esa tarjeta a todo el ancho, con las ideas en fila. Y decidir el nombre de «Más mesas del tema»: ahí «mesas» son escenas y prácticas, mientras que en el laboratorio «mesa» es otra cosa; propongo «Más ejercicios del tema».
6. **Términos del glosario dentro del texto: 34 px de alto.** Son 41 zonas de toque chicas en la lista de ideas. Subirlas a 44 px separa los renglones; propongo dejarlo así y aceptar la excepción (hay separación entre términos), salvo que en el celular real cueste atinarles.
7. **Glosario: 52 textos de menos de 13 px** (las etiquetas «PALABRA NUEVA» y el símbolo). Propuesta: 13 px como piso.
8. **«Siguiente: Predice ›» ocupa dos renglones a 360 px** (y «Siguiente: La regla ›»). Propuesta: «Predice ›», con el «Siguiente» dicho solo para lectores de pantalla.

## Lo construido (24 dic 2026, app v350)

1. **Ejemplos.** La solución, la respuesta y la fuente van plegadas en «Ver cómo se resuelve». La idea se elige en una barra igual a la del laboratorio: «Idea 1 de 6», flechas y «Cambiar», que abre la lista. Una idea sin predecir dice ahí «se abre después de su predicción». El dibujo queda a la vista: una búsqueda automática sobre 5787 ejemplos encontró 57 con un número de su respuesta en el dibujo. Los 57 se miraron uno por uno el 24 dic, con la solución plegada:
   - **Dos delataban la respuesta:** ángulo trigonométrico, «Minutos y decimales», ejemplos 2 (4° 30′) y 5 (1° 15′). La marca de la lupa caía sobre el rótulo del minuto que se pide. Corregido en la v353: esos dos van sin los rótulos 15′, 30′ y 45′; las rayitas siguen.
   - **Cuatro dudosos, se leían o se estimaban con la escala:** ondas mecánicas, longitud de onda 3 y ondas estacionarias 2; funciones trigonométricas, amplitud y período 12 (la rueda está a la altura de la escala); caída libre 10 (el eje terminaba justo en la altura máxima). Corregidos en la v353: las dos ondas van sin la regla en metros, el eje de la canastilla va sin números y el eje de alturas llega a 30 m, sin el pabellón, que ahí no se usaba.
   - **Los otros 51 no delatan nada:** marcas de ejes, relojes en la hora de partida, bolillas numeradas, datos del enunciado o gráficas que hay que leer.
   - **Etapa 20 (v351 a v354), revisada después:** 280 dibujos en 450 ejemplos. Tres delataban y se corrigieron: ruedas, «engranajes» 6, 7 y 15 (los dientes de B se podían contar y el texto alternativo los decía; ahora los tapa una carcasa, `tapa` en `rm-ruedas`). Trece eran dudosos porque la respuesta caía donde terminan los números de los dos ejes, en transformaciones de figuras: «mover-sin-deformar» 1; «girar-alrededor» 1, 5, 6, 8, 11, 12 y 15; «reflejar-en-eje» 5, 8, 10, 11 y 13. Llevan un plano más grande. Los tres de «faja» que piden un radio (6, 7 y 13) se quedan a escala.
   - La búsqueda no ve respuestas de una sola cifra ni en palabras.
2. **Práctica y simulacro.** No se hizo: los datos siguen a la vista.
3. **Lápiz y papel.** Alternativas plegadas en «Ver alternativas», también en los papeles de lectura. La hoja impresa las muestra siempre, estén abiertas o no: la lista va después del `<details>` y solo se esconde en `@media screen`. La indicación de los nueve papeles de lectura ya no pide taparlas en pantalla, solo en la hoja.
4. **Ideas en computadora.** 1120 px de ancho y dibujo de hasta 420 px (en ventanas angostas, 42 % de la tarjeta).
5. **Ejercicios en computadora.** La práctica que trae ideas ocupa todo el ancho, con las ideas en fila, y el título es «Más ejercicios del tema». Sus enlaces miden 44 px de alto (medían 40). En la lista del laboratorio, «Más mesas del tema» se queda: ahí sí son mesas.
6. **Excepción aceptada: términos del glosario dentro del texto.** Miden 34 px de alto, menos que los 44 px del resto. Se quedan así porque subirlos separa los renglones y hay espacio entre un término y otro. Se revisa si en un celular real cuesta atinarles.
7. **Glosario.** 13 px como piso.
8. **Botón grande.** Dice solo adónde lleva: «Predice ›», «La regla ›». El «Siguiente:» queda para lectores de pantalla. Se aplicó a todos los momentos que lo llevaban (Juega, Mira por qué, En el mundo, Así se resuelve, Ahora tú), para que la serie no mezcle dos formas. «Siguiente tarjeta» y «Siguiente idea: …» no cambian.

Medidas con `auditar-pantallas.js`, en pantallas de alto (antes → después); tema claro y oscuro dan lo mismo en las pantallas que cambiaron:

| Pantalla | Estática | Gases | Ecuaciones polinomiales | Inferencias |
|---|---|---|---|---|
| Ejemplos, 360×780 | 21,4 → 15,2 | 13,1 → 8,6 | 14,2 → 9,7 | 21,7 → 17,7 |
| Ejemplos, 1366×768 | 12,4 → 9,0 | 10,5 → 7,7 | 10,9 → 8,2 | 12,1 → 9,7 |
| Lápiz y papel, 360×780 | 6,6 → 6,0 | 5,3 → 4,9 | 5,2 → 4,7 | 8,2 → 5,9 |
| Ideas, 1366×768 | 4,0 → 4,5 | 4,1 → 4,5 | 3,7 → 4,0 | 2,6 → 3,1 |
| Ancho usado en Ideas, 1366×768 | 76 % → 90 % | 76 % → 90 % | 76 % → 90 % | 76 % → 90 % |
| Textos de menos de 13 px en Glosario | 53 → 0 | 42 → 0 | 79 → 0 | 28 → 0 |

## Lo que está bien y no se tocó

- Portada de la unidad, simulacro (inicio y preguntas en computadora) y «Dejar una pregunta»: una pantalla o poco más, un solo botón principal, sin texto cortado ni desborde.
- Glosario con tarjetas: una carta, un botón.

## No comprobado

El 22 dic solo se auditó Estática (y Petróleo, Plano cartesiano y Analogías en la regresión de los momentos). El 24 dic se midieron las cuatro unidades de la tabla. No se probó con alumnos, en un teléfono físico ni en una impresora real. Las medidas de «zonas de toque» cuentan cajas, no aciertos del dedo.
