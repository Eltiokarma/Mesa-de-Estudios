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

Ninguna está construida: son cambios grandes o de criterio y le toca elegir a Gerson. Cada una tiene su maqueta en la página de entrega.

1. **Ejemplos: 21 pantallas de alto en celular (12 en computadora).** Todos los ejemplos de la idea salen abiertos, con su solución, y arriba van seis fichas de idea apiladas que llenan la primera pantalla. Propuesta: la solución plegada bajo «Ver cómo se resuelve» (el alumno intenta primero) y el selector de idea en una barra como la del laboratorio («Idea 1 de 6 · … · Cambiar»). Con solo plegar la solución baja a 15 pantallas; con la barra, la primera pantalla ya muestra el primer ejemplo. Decisión de Gerson: ¿la solución plegada o a la vista?
2. **Práctica y simulacro en celular: las alternativas no entran en la primera pantalla.** Antes de la pregunta van el enunciado y una caja de datos de 4 o 5 renglones; la pregunta («¿Cuánto se estira el resorte?») llega después y las alternativas quedan abajo. Propuesta: los datos plegados en «Datos y convenciones (4)», que se abre con un toque; así la pregunta y tres alternativas entran en la primera pantalla. Decisión de Gerson: los datos son parte del contrato «se entiende sin profesor»; plegarlos los deja a un toque, no a la vista.
3. **Lápiz y papel: las alternativas están a la vista y la indicación dice «antes de mirar las alternativas».** Propuesta: plegarlas bajo «Ver alternativas», como la respuesta. No lo hice porque cambia cómo se usa la hoja (y cómo se imprime).
4. **Ideas en computadora: media pantalla sin usar.** La tarjeta se queda en 860 px y el dibujo sale de unos 190 px. Propuesta: 1120 px de ancho y el dibujo a 420 px. Sube de 4,1 a 4,6 pantallas de alto, pero cada idea se entiende de un vistazo.
5. **Ejercicios en computadora: la práctica del tema ocupa media pantalla** y las seis ideas van apiladas. Propuesta: esa tarjeta a todo el ancho, con las ideas en fila. Y decidir el nombre de «Más mesas del tema»: ahí «mesas» son escenas y prácticas, mientras que en el laboratorio «mesa» es otra cosa; propongo «Más ejercicios del tema».
6. **Términos del glosario dentro del texto: 34 px de alto.** Son 41 zonas de toque chicas en la lista de ideas. Subirlas a 44 px separa los renglones; propongo dejarlo así y aceptar la excepción (hay separación entre términos), salvo que en el celular real cueste atinarles.
7. **Glosario: 52 textos de menos de 13 px** (las etiquetas «PALABRA NUEVA» y el símbolo). Propuesta: 13 px como piso.
8. **«Siguiente: Predice ›» ocupa dos renglones a 360 px** (y «Siguiente: La regla ›»). Propuesta: «Predice ›», con el «Siguiente» dicho solo para lectores de pantalla.

## Lo que está bien y no se tocó

- Portada de la unidad, simulacro (inicio y preguntas en computadora) y «Dejar una pregunta»: una pantalla o poco más, un solo botón principal, sin texto cortado ni desborde.
- Glosario con tarjetas: una carta, un botón.

## No comprobado

Solo se auditó Estática (y Petróleo, Plano cartesiano y Analogías en la regresión de los momentos). No se probó con alumnos ni en un teléfono físico. Las medidas de «zonas de toque» cuentan cajas, no aciertos del dedo.
