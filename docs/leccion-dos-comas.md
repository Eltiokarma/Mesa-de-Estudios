# «Dos comas»: la primera lección de letras

31 dic 2026 · rama `claude/letras-y-sociales`. Es una muestra: no está en la app de los alumnos. Desde el 1 ene 2027 se abre en el salón, solo en la rama (`docs/leccion-en-el-salon.md`). Cuenta Iris, con el cuerpo que ya tiene.

**La idea:** con dos comas la nota habla de todas las cajas, porque «que tienen vidrio» solo añade un dato; sin comas habla de algunas, porque esa parte dice cuáles.

**Tema de examen:** oración adjetiva explicativa y especificativa. **Norma:** Diccionario panhispánico de dudas, «coma», § 2.1.2 y § 3.1.

## Con qué se explica cada tramo

| Tramo | Forma | Por qué esa |
| --- | --- | --- |
| La nota de Elena | Mundo 3D y pregunta antes de ver | El alumno apuesta y la faja lo contradice: quería dos, suben seis |
| Prueba tú | Manos del alumno | Las comas se tocan. Con una sola, la faja se detiene |
| Qué hacen las comas | Mundo 3D | Las palabras son una puerta; las comas la levantan y queda como letrero |
| Otro caso: los sacos | Pregunta y manos | Aquí la respuesta es al revés, para que no quede «las comas sobran» |
| La respuesta y Practica | Oración escrita | Siete oraciones nuevas; cada opción explica su error |

No hay pizarra. Lo único escrito es la nota, que es lo que se estudia.

## Archivos (`herramientas/letras-dos-comas/`)

- `motor.js`: a quiénes alcanza una oración según sus dos comas. `casos.json` lo comprueba.
- `faja.js`: cómo viaja cada caja, en metros y segundos.
- `guion.js`, `leccion.js`: qué dice Iris y qué pasa en cada frase; preguntas, ejercicios y cuaderno.
- `mundo-deposito.js`, `escena.js`: el lugar, la cámara e Iris. `app.js`, `index.html`, `estilos.css`: la página.
- Del molde de los mundos usa `viaje.js` y `taller3d.js` (docs/teoria-en-un-mundo.md).

## Cómo se comprueba

1. `node --test herramientas/letras-dos-comas/dos-comas.test.js`
2. `node herramientas/letras-dos-comas/armar.js <carpeta>` arma la página.
3. `node herramientas/letras-dos-comas/recorrer.js <carpeta>` la recorre apretando todos los botones (pide jsdom).
4. `xvfb-run -a node herramientas/letras-dos-comas/grabar.js foto|video …` la dibuja sin navegador (pide gl y @napi-rs/canvas).

## Lo que cambió el oyente en frío

Un lector que no sabía el tema oyó solo el texto. Entendió la idea y resolvió el caso gemelo. Por él se cambió:

- El segundo caso, que repetía el error del primero, ahora se responde al revés y después pide poner las comas.
- «Escoge» pasó a «dice cuáles», y «habla de más», que de oído es hablar demasiado, a «hablas de más cosas».
- Puerta, ganchos y letrero eran tres imágenes; quedó una sola que cambia: la puerta que sube y se vuelve letrero.
- «Van las dos comas o no va ninguna» se dice para todos, no solo para quien se equivoca.
- «Mi hermano que vive en Arequipa» entró como ejercicio, porque quitar la parte con «que» no basta cuando se habla de uno solo.

## Pendiente

- Verla en un navegador y en un celular reales. Hasta ahora se dibujó con un WebGL por software y se recorrió sin pantalla.
- Probarla con alumnos. El oyente fue una simulación.
- La voz de Iris. Hoy va con subtítulos.
