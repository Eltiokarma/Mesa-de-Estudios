# Una lección en un mundo, abierta desde el salón

1 ene 2027. Gerson pidió: «Pon las dos lecciones». Son las de muestra de los cursos que todavía se preparan: «La cebolla y la sal», de Biología con Kaira (`docs/biologia.md`), y «Dos comas», de Lenguaje con Iris (`docs/leccion-dos-comas.md`). En la misma entrega se abren también en su mundo las cuatro que ya tenían una versión sin pizarra: el huevo, los globos, el farol y el reloj (`docs/teoria-en-un-mundo.md`).

## Qué ve el alumno

- Biología y Lenguaje ya no dicen solo «En preparación». El cartel colgado dice «Una lección de muestra», y su panel: «Lección de muestra, con Kaira. El resto del curso está en preparación.»
- La lección se abre desde el curso, desde la lista «Cursos» o con el compañero. Al salir, el alumno vuelve al curso de donde vino.
- «La cebolla y la sal» va con subtítulos. «Dos comas» ya tiene la voz de Iris, que se pasa aparte (`docs/leccion-dos-comas.md`); sin ella va con subtítulos. El huevo, los globos, el farol y el reloj llevan la voz que ya tenían.
- **No cuentan en el avance.** Su curso no está en `catalogo.json`, así que no aparecen en la pizarra como un curso con porcentaje ni en Avance. Apenas el curso entre al catálogo, la lección pide un tema de verdad: lo cuida `app/pizarra/indice.test.js`.
- En modo plano o sin 3D, las dos de muestra se leen en texto, con sus láminas y su práctica, y las otras cuatro vuelven a su versión de pizarra.

## Cómo está hecho

| Pieza | Qué hace |
| --- | --- |
| `herramientas/teoria-mundos/a-la-app.js` | Toma cada lección tal como está en su muestra y la deja en `app/mundos/<id>.js`. Lo que comparten va en `app/mundos/comun.js` |
| `app/mundos/abrir.js` | Le da a la lección su propia ventana y su propio documento dentro de una caja, y al salir apaga su reloj, sus teclas y su 3D |
| `app/pizarra/indice.js` | La lista: `muestra: true` si el curso todavía se prepara; `mundo: true` si la lección pasa en un lugar |

**Si cambias una lección, el lector o sus estilos, corre `node herramientas/teoria-mundos/a-la-app.js`.** `a-la-app.test.js` falla mientras lo armado no esté al día.

Para sumar otra: una línea en `LECCIONES` (`a-la-app.js`), su entrada en `indice.js` y volver a armar.

**Peso.** Nada baja al entrar al salón. Al abrir la primera llegan 81 KB comunes, comprimidos, y unos 30 KB por lección; «Dos comas» no usa lo común y pesa 59 KB. Los cuerpos de los personajes son los mismos del salón y no se vuelven a pedir.

**El salón no se apaga del todo, se queda quieto.** Mientras la lección está abierta, el aula no dibuja. Hay un solo 3D trabajando, como con las demás lecciones.

## Qué se probó

Un recorrido automático abre cada lección desde su curso, la pasa entera con su práctica, sale y comprueba que se volvió al mismo sitio y que el 3D quedó libre: en PC, en 390 × 780, con teclado, en modo plano y con movimiento reducido. Las imágenes se sacaron sin navegador, con el mismo código y una tarjeta de video simulada. **Falta verlas en un navegador de verdad.**
