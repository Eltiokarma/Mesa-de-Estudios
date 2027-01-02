# Una lección en un mundo, abierta desde el salón

1 ene 2027. Gerson pidió: «Pon las dos lecciones». Son las de muestra de los cursos que todavía se preparan: «La cebolla y la sal», de Biología con Kaira (`docs/biologia.md`), y «Dos comas», de Lenguaje con Iris (`docs/leccion-dos-comas.md`). En la misma entrega se abren también en su mundo las cuatro que ya tenían una versión sin pizarra: el huevo, los globos, el farol y el reloj (`docs/teoria-en-un-mundo.md`).

El mismo día se sumaron las cinco de Tilo que ya salían de la pizarra: la rampa, Rosa, Rosa con el doble, las monedas de Nico y una nueva, «El carrito sin motor» (la montaña rusa). Y Kaira e Iris recibieron su versión con movimiento.

2 ene 2027. Gerson pidió: «Creo que faltan varios cursos que no tienen movimiento. Por favor, avancemos con todos ellos». Salieron de la pizarra las siete que quedaban, y el mismo día se les puso voz: el agua (Bruna), el orden (Nox), el cuadrado (Luma), los ángulos (Neri), la altura (Mara), los letreros (Faro) y los conectores (Iris). Para sumar otra: su entrada en `armar.js`, su nombre en `LECCIONES` (`a-la-app.js`) y en `MUNDOS` (`indice.js`), y correr `a-la-app.js`. Sin 3D y en modo plano siguen viéndose en la pizarra.

## Qué ve el alumno

- Biología y Lenguaje ya no dicen solo «En preparación». El cartel colgado dice «Una lección de muestra», y su panel: «Lección de muestra, con Kaira. El resto del curso está en preparación.»
- La lección se abre desde el curso, desde la lista «Cursos» o con el compañero. Al salir, el alumno vuelve al curso de donde vino.
- Las dieciocho que pasan en un lugar tienen voz grabada. Las siete últimas se grabaron el 2 de enero; Karma eligió «Nox 3, Luma 1, Mara 1». Kaira e Iris hablan con las que eligió Karma el 1 de enero («Kaira 3 e Iris 3»), después de rechazar las primeras; `vista.py` las toma de las carpetas con `voz-osmosis.js` y `comas.js`. El audio no está en el repositorio, que es público: se pasa aparte, y sin él la lección va con subtítulos.
- **No cuentan en el avance.** Su curso no está en `catalogo.json`, así que no aparecen en la pizarra como un curso con porcentaje ni en Avance. Apenas el curso entre al catálogo, la lección pide un tema de verdad: lo cuida `app/pizarra/indice.test.js`.
- En modo plano o sin 3D, las dos de muestra se leen en texto, con sus láminas y su práctica, y las demás vuelven a su versión de pizarra. «El carrito sin motor» no tiene versión de pizarra, así que también se lee en texto (`sinPizarra` en `indice.js`).

## Cómo está hecho

| Pieza | Qué hace |
| --- | --- |
| `herramientas/teoria-mundos/a-la-app.js` | Toma cada lección tal como está en su muestra y la deja en `app/mundos/<id>.js`. Lo que comparten va en `app/mundos/comun.js` |
| `app/mundos/abrir.js` | Le da a la lección su propia ventana y su propio documento dentro de una caja, y al salir apaga su reloj, sus teclas y su 3D |
| `app/pizarra/indice.js` | La lista: `muestra: true` si el curso todavía se prepara; `mundo: true` si la lección pasa en un lugar |

**Si cambias una lección, el lector o sus estilos, corre `node herramientas/teoria-mundos/a-la-app.js`.** `a-la-app.test.js` falla mientras lo armado no esté al día.

Para sumar otra: una línea en `LECCIONES` (`a-la-app.js`), su entrada en `indice.js` y volver a armar.

**La voz de cada lección es solo suya.** Todas las grabaciones dejan sus frases en la misma lista (`VOZ3`), y dos lecciones pueden llamar igual a una: la «a1» de Rosa y la de la montaña rusa son distintas. El salón las trae de a una y a cada lección le entrega las suyas (`suVoz` en `cascara.js`). Sin eso, al volver a Rosa después de la montaña rusa, Tilo hablaría de otra cosa. Si el alumno sale a media frase, la voz se calla (`abrir.js`), y en modo plano no baja.

**Peso.** Nada baja al entrar al salón. Al abrir la primera llegan 82 KB comunes, comprimidos, y entre 19 y 43 KB por lección; las cuatro de Tilo que tienen pizarra piden además su guion grabado (`guion-tilo.js`), una sola vez. «Dos comas» no usa lo común y pesa 59 KB. Los cuerpos de los personajes son los mismos del salón y no se vuelven a pedir.

**El salón no se apaga del todo, se queda quieto.** Mientras la lección está abierta, el aula no dibuja. Hay un solo 3D trabajando, como con las demás lecciones.

## Qué se probó

Un recorrido automático abre cada lección desde su curso, la pasa entera con su práctica, sale y comprueba que se volvió al mismo sitio y que el 3D quedó libre: en PC, en 390 × 780, con teclado, en modo plano y con movimiento reducido. Las imágenes se sacaron sin navegador, con el mismo código y una tarjeta de video simulada. **Falta verlas en un navegador de verdad.**
