# Propuesta: trigonometria.coordenadas-polares-y-complejos (tanda B3, 23 dic 2026)

Unidad rehecha en `contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js` (0.2.0). Sin `calidad: 2`: la marca
espera la auditoría. Se conservan los ids de la unidad, de las cinco ideas, de las cuatro mesas, de los controles y de las
opciones de «Predice». Un solo «Predice» cambia de pregunta y se trata, con su prueba, en `nucleo/avance.js`
(`REHECHAS_E6`, `prediccionCPC`).

## Las ideas

| id | título | La idea, en una frase |
|---|---|---|
| `polar-punto` | Ubicar con distancia y giro | Un punto se nombra con r y θ; con r negativo se avanza al revés, que es dar media vuelta. |
| `argumento` | El argumento de un complejo | θ sale del cuadrante del punto y de su ángulo de referencia, no solo de b/a. |
| `multiplicar` | Multiplicar en forma trigonométrica | Los módulos se multiplican y los giros se suman; dividir deshace las dos cosas. |
| `de-moivre` | Potencias de un complejo | Elevar a la n repite n veces el mismo estiramiento y el mismo giro. |
| `exponencial` | La forma exponencial | El mismo complejo se escribe con su módulo delante y su giro, en radianes, en el exponente. |

`algebra.numeros-complejos` enseña la forma binómica, el producto por i, el conjugado, la forma polar, las raíces y las
regiones. Aquí se trabaja la conversión, el giro y la potencia, con otros casos y la misma notación.

## Letras, colores y notación

- Naranja (c-o) los largos: r, |z|, |w|. Carmín (c-h) los giros: θ, α y β. Turquesa (c-i) las coordenadas y las partes:
  x, y, a, b. Violeta (c-f) lo que se halla. Las flechas dadas, los ejes y n van en tinta. No hay verde.
- En «La recta en el plano», y es naranja. Aquí x e y comparten turquesa porque el naranja ya nombra a r.
- z = a + bi, cis θ y argumentos entre 0° y 360°, como en Álgebra. β es el argumento de w y α, el ángulo de referencia.
- **Los ángulos van en grados en las ideas 1 a 4 y en las mesas.** En la idea 5 pasan a radianes, y lo avisan la tarjeta de
  «Lee», la consigna de «Juega» y la condición de la regla. Su control sigue en grados y la lectura hace la conversión.

## Misión y predicción

| idea | objeto | misión | «Predice» (la correcta) |
|---|---|---|---|
| 1 | Grúa vista desde arriba | Dejar el carro en x = 1, por encima del eje x | ¿Dónde está (−2; 30°)?: (−√3; −1) |
| 2 | Dron y plataforma | Llevarlo a θ = 315° con \|z\| mayor que 3 | Argumento de −2 − 2i: 225° |
| 3 | Foto que gira y crece | El lado mide 3 y apunta a 180° | 2 cis 300° por 3 cis 120°: 6 cis 60° |
| 4 | Paredes de un caracol | La última mide más que 1 y apunta a 180° | (−1 + i)⁴: −4 (nueva) |
| 5 | Rueda con reflector | A 2 del eje, con un giro de 2π/3 | e^(iπ): −1 |

## Práctica: plantilla nueva `coordenadas-polares-y-complejos-practica`

Son 15 tipos (tres por idea, niveles 1, 2 y 3), 15 casos calculados aparte y papel de 8 problemas: a cartesianas, otro
nombre del punto, paseo paralelo a un eje · a la forma binómica, a la trigonométrica, la parte que falta · producto,
cociente, dos cambios y uno que se deshace · potencia, menor número de giros, potencia de a + bi · de exponencial a
binómica, producto o cociente, producto que se pide como a + bi. Los casos se calcularon con los complejos de Python, y las
pruebas los rehacen con partes reales e imaginarias. Las plantillas `coordenadas-polares` y `trig-polares` se conservan, con
esta unidad en `"rehacer"`.

## «En el mundo»: fuentes abiertas el 23 dic 2026

1. **Robot con láser.** ROS, mensaje LaserScan: «Single scan from a planar laser range-finder», «start angle of the scan
   [rad]», «angular distance between measurements [rad]», «range data [m]».
   https://docs.ros.org/en/noetic/api/sensor_msgs/html/msg/LaserScan.html
2. **Tono de un color.** W3C, CSS Color 4: «C = sqrt(a^2 + b^2)», «H = atan2(b, a)», «H is the angle from the positive a
   axis, towards the positive b axis». https://www.w3.org/TR/css-color-4/
3. **Enderezar una foto.** OpenCV, código oficial de `getRotationMatrix2D`: «α = scale · cos angle, β = scale · sin angle»,
   «Isotropic scale factor».
   https://raw.githubusercontent.com/opencv/opencv/4.x/modules/imgproc/include/opencv2/imgproc.hpp
4. **Motor de pasos.** Pololu, ficha 1204: «1.8° step angle (200 steps/revolution)». https://www.pololu.com/product/1204
5. **Ingenuity.** NASA: «two rotors that spin in opposite directions at around 2,400 rpm».
   https://www.nasa.gov/missions/mars-2020-perseverance/ingenuity-helicopter/6-things-to-know-about-nasas-ingenuity-mars-helicopter/
   · «Approximately 4 feet (approximately 1.2 meters) tip to tip».
   https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/

No abrieron: docs.opencv.org (403), el dossier de prensa de JPL (404) y la página del IGP (llegó vacía). Ningún dato de esas
páginas quedó en la unidad. En OpenCV el origen está arriba a la izquierda y la matriz lleva otro signo; la tarjeta solo usa
los dos números, que son los mismos.

## Decisiones tomadas (Gerson revisa después)

1. **Una «Predice» nueva.** La anterior de `de-moivre` pedía (1 + i)⁸, que es un ejemplo resuelto de Álgebra. La nueva pide
   (−1 + i)⁴ y conserva los ids de sus opciones. Quien ya tenía la idea completa la conserva.
2. **Pendientes que no se enseñan aquí:** las cónicas en polares, la distancia y el área entre puntos polares, y las raíces
   n-ésimas, que están en Álgebra. Ninguna regla de la unidad las da y el encargo pedía no agregar ideas. Los ejemplos de
   nivel 3 pasan dos ecuaciones polares sencillas a cartesianas, porque para eso basta la regla 1.
3. **Objetos dibujados de prueba.** La grúa, el dron, la foto, el caracol y la rueda están en una pieza nueva,
   `nucleo/kit/piezas/trig-polares.js`, junto con los cinco dibujos de «En el mundo». Gerson decide cuáles se reemplazan.
4. **La mesa 3D cambió de colores** (`nucleo/kit/piezas/trig-polares-3d.js`): θ en carmín y r en naranja, como el resto.
5. **La práctica escribe e^(iπ/3)** con paréntesis, porque el texto de un problema no lleva superíndices con fracción. Lo
   explica su recuadro «Datos». En la teoría, la potencia se ve como potencia.
6. **`nucleo/avance.js` se tocó** (una entrada y su prueba); hay que avisarlo en el buzón. No hizo falta `JUEGOS_CAMBIADOS`:
   los controles conservan id, rango, paso e inicio.
7. **En el celular de 360 px el primer control de «Juega» queda bajo la primera pantalla**, igual que en la unidad modelo,
   porque la misión va antes. `docs/laboratorio.md` ya acepta ese efecto.
8. **Los códigos de error POL-…** son hipótesis sin medir; cada uno nombra un solo error.
