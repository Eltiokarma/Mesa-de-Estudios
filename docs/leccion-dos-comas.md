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

## Cómo se mueve Iris

1 ene 2027. Karma pidió que los personajes floten por el ambiente y usen los dos brazos.

- **Va a lo que nombra.** Vuela sobre la faja cuando habla de las cajas, sobre el camión cuando suben, al costado de la puerta cuando la explica y entre las dos comas cuando dice para qué sirven. El vuelo es el suyo de `nucleo/paseo.js`. Más de la mitad de la explicación la pasa fuera de su disco.
- **Señala con las dos manos** donde la frase habla de dos cosas: las dos cajas con copa, los dos sacos mojados y, sobre todo, las dos comas. Un aro de luz se prende en la muñeca que trabaja. El libro cuelga de la cadera, como en la pizarra; su cuerpo no cambió.
- **Se queda quieta en su disco** cuando el alumno contesta, mueve las comas o practica. Con movimiento reducido no viaja: aparece en el sitio.
- **No tapa.** En PC se pone al costado o encima; en celular, debajo de la faja, donde solo hay piso. La luz más larga pasa por debajo del letrero para no cruzar las palabras.

No cambió ninguna frase, pregunta ni ejercicio.

## La voz de Iris

1 ene 2027. Es Marlene, una voz mexicana de biblioteca (`JYyJjNPfmNJdaby8LdZs`, Eleven v4 en Fal), que Karma eligió entre tres muestras: la quería dulce y de 25 a 35 años. La primera, Nelly, le sonó a señora. No se clonó la voz de nadie. Ajustes de la muestra: marcas `[softly]` y `[warmly]`, `stability` 0,35.

- **Las comas se oyen.** Al leer la nota con comas, Iris calla 0,61 s después de «cajas» y 0,50 s después de «vidrio». En las notas sin comas no hay ninguna pausa en ese lugar. La prueba lo cuida.
- **El tono no cambia en el camino.** Cada frase se midió contra la muestra (altura, melodía y paso). Diez que salieron más graves o planas se grabaron otra vez.
- **Dice lo mismo que el guion.** Un reconocedor escuchó las 53 frases: lo que no calza son nombres («Helena») o palabras que partió en dos.
- **La escena va al paso de la voz.** La puerta deja pasar la caja con vidrio cuando Iris dice «la deja pasar» y aparta la otra cuando dice «la aparta». Después de las ideas que piden mirar, calla hasta un segundo (`AIRE`, en `leccion.js`).
- **Con la voz apagada o sin el archivo**, corre el mismo reloj con los subtítulos.

El audio no está en el repositorio, que es público; aquí van los segundos de cada palabra y la boca (`guion-voz.js`). Sus frases se llaman «comas-a1» porque las de Tilo también se llaman «a1» y todas comparten `window.VOZ3`. Para llevarla al salón se pasa a `herramientas/sala3d/vista.py` la carpeta donde está `comas.js`; la versión de `sala/dos-lecciones` ya la busca.

Para grabarla otra vez: `voz-a-guion.py` (el de la montaña rusa, rama `sala/fuera-de-la-pizarra`) saca los tiempos y `voz.js` los pone en su sitio.

## Archivos (`herramientas/letras-dos-comas/`)

- `motor.js`: a quiénes alcanza una oración según sus dos comas. `casos.json` lo comprueba.
- `faja.js`: cómo viaja cada caja, en metros y segundos.
- `guion-voz.js`: los segundos de cada palabra de la grabación y la boca; no se edita a mano. `voz.js`: junta la grabación con la lección.
- `guion.js`, `leccion.js`: qué dice Iris y qué pasa en cada frase; preguntas, ejercicios y cuaderno.
- `mundo-deposito.js`, `escena.js`: el lugar, la cámara e Iris. `manos.js`: qué mano señala cada cosa. `app.js`, `index.html`, `estilos.css`: la página.
- Del molde de los mundos usa `viaje.js`, `acciones.js` y `taller3d.js` (docs/teoria-en-un-mundo.md).

## Cómo se comprueba

1. `node --test herramientas/letras-dos-comas/dos-comas.test.js`
2. `node herramientas/letras-dos-comas/armar.js <carpeta> [archivo de voz]` arma la página.
3. `node herramientas/letras-dos-comas/recorrer.js <carpeta>` la recorre apretando todos los botones, con voz si la carpeta la trae (pide jsdom).
4. `xvfb-run -a node herramientas/letras-dos-comas/grabar.js foto|video …` la dibuja sin navegador (pide gl y @napi-rs/canvas). Con `mide nada` dice cuándo Iris tapa una caja, la tabla o un letrero.
5. `node herramientas/teoria-mundos/a-la-app.js` la vuelve a armar para el salón.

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
- Que una persona escuche la voz. Hasta ahora la revisó un reconocedor, y las pausas se midieron.
