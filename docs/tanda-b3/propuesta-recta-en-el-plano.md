# Propuesta: trigonometria.recta-en-el-plano (tanda B3, 23 dic 2026)

Unidad rehecha en `contenido/teoria/trigonometria/recta-en-el-plano.js` (0.2.0). Sin `calidad: 2`: la marca espera la
auditoría. Se conservan los ids de la unidad, de las seis ideas, de los controles de «Juega» y de las cuatro mesas.
Dos «Predice» cambian de pregunta y se mudan con su prueba en `nucleo/avance.js` (`REHECHAS_E6`, `prediccionRPL`).

## Las seis ideas

| id | La idea, en una frase |
|---|---|
| `distancia` | Los avances Δx y Δy son catetos, y la distancia es la hipotenusa. |
| `division` | El punto que divide AB en la razón p : q es un promedio con los pesos cruzados. |
| `baricentro-area` | G promedia los tres vértices; el área es la mitad del determinante de dos lados. |
| `pendiente` | m = Δy/Δx = tan θ: positiva si θ es aguda, negativa si es obtusa. |
| `ecuaciones` | Con una pendiente y un punto se escribe la recta; de la general se despeja y. |
| `paralelas-perpendiculares` | Misma pendiente, producto −1, o la diferencia de las inclinaciones. |

`geometria.geometria-analitica` enseña la división como fracción del camino y las formas de la recta sin
trigonometría. Aquí la división va con pesos, y la pendiente y el ángulo entre rectas salen de tan θ.

## Letras, colores y notación

- Turquesa (c-i) lo horizontal: x, Δx. Naranja (c-o) lo vertical: y, Δy, b. Carmín (c-h) los ángulos: θ y el ángulo
  entre rectas. Violeta (c-f) lo que se halla: d, P, G, área, m. Rectas y triángulos dados, en tinta.
- La razón se escribe p : q, porque m queda reservada para la pendiente. Coordenadas con punto y coma: (3; −2).
- Las mesas 3D usaban otros colores para Δy, m y θ. Ahora usan los mismos (`nucleo/recta3d.js` y su pieza).

## Misión y predicción

| idea | misión | «Predice» (la correcta) |
|---|---|---|
| 1 | Dejar B a distancia 5 exactos | De (−2; 3) a (4; −5): 10 |
| 2 | Llevar M al aro, en (−1; 0) | AP : PB = 1 : 3 con A(1; 2) y B(9; 6): (3; 3) |
| 3 | Área 18 y G sobre el eje y | Área de PQR: 9,5 |
| 4 | Recta que baja con inclinación de 135° | Pendiente −√3: 120° (nueva) |
| 5 | Pasar por el aro (2; 0) sin ser horizontal | Pendiente 3 por (2; 1): y = 3x − 5 |
| 6 | Cruzar las dos rectas en ángulo recto | Perpendicular a una de pendiente 2/3: −3/2 (nueva) |

## Práctica: plantilla nueva `recta-en-el-plano-practica`

Son 19 tipos, 19 casos calculados por otro camino y papel de 8 problemas: tramo, perímetro, equidistante · extremo, reparto,
prolongación · baricentro, área, cuadrilátero · del ángulo a m, entre dos puntos, coordenada que falta · leer la general,
por un punto, corte con x · perpendicular, ángulo, camino más corto, distancia a una recta. Las pruebas miden sobre el
plano (distancias, áreas y búsqueda del punto más cercano) sin usar las fórmulas del generador.
«Así se resuelve» y «Ahora tú» tienen también tres o cuatro tipos por idea dentro de la unidad.

## «En el mundo»: fuentes abiertas el 23 dic 2026

1. **Cuadrícula minera.** Ley 30428, ficha del SINIA (Ministerio del Ambiente): «sobre la base de una cuadrícula de un
   kilómetro de lado, equivalente a 100 hectáreas». https://sinia.minam.gob.pe/metadatos/310202 (texto de la ley, con
   los vértices en coordenadas UTM: https://faolex.fao.org/docs/pdf/per158673.pdf).
2. **Centro de población.** U.S. Census Bureau: «a point at where an imaginary, flat, weightless and rigid map of the
   United States would balance perfectly».
   https://www.census.gov/newsroom/press-releases/2021/center-of-population-hartville-missouri.html
3. **GeoJSON.** RFC 7946, § 3.1.6: «A linear ring MUST follow the right-hand rule with respect to the area it bounds,
   i.e., exterior rings are counterclockwise, and holes are clockwise». https://www.rfc-editor.org/rfc/rfc7946.txt
4. **Ángulo de reposo.** USGS, Great Sand Dunes: «This is called the angle of repose and is usually around 30-34o, but
   depends on factors such as grain size, wind speed, and roundedness of the individual grains».
   https://www.usgs.gov/geology-and-ecology-of-national-parks/geology-great-sand-dunes-national-park
5. **Estatura por el fémur.** Tabla 1, Trotter y Gleser (1952), hombres blancos de EE. UU., en cm: «2.38 × Fem + 61.41».
   https://pmc.ncbi.nlm.nih.gov/articles/PMC10265954/
6. **Espejos en la Luna.** JPL: «Corner cubes reflect a beam of light directly back toward its point of origin».
   https://www.jpl.nasa.gov/news/apollo-11-experiment-still-going-strong-after-35-years/ · ILRS: «100 fused silica
   corner cube reflectors». https://ilrs.gsfc.nasa.gov/missions/satellite_missions/current_missions/ap11_reflector.html

No abrieron: el pliego tarifario de Osinergmin (403), lpderecho.pe (403) y la página de retrorreflectores de
science.nasa.gov (404). Descartados: Kuélap (cifras que se contradicen) y las pistas del Jorge Chávez (sin una separación
confirmada). Ningún dato de esas páginas quedó en la unidad.

## Decisiones tomadas (Gerson revisa después)

1. **Dos «Predice» nuevas.** La anterior de `pendiente` preguntaba por la recta vertical, que ahora se explica en «Vale
   si»; la nueva obliga a usar tan θ. La de `paralelas-perpendiculares` se cambió por la pendiente perpendicular, que es
   lo que se juega. Quien ya tenía la idea completa la conserva.
2. **El ángulo entre rectas entra en la idea 6** como diferencia de inclinaciones, sin la fórmula de la tangente de la
   diferencia. La distancia de un punto a una recta también se queda ahí, como cuarto tipo.
3. **`nucleo/avance.js` se tocó** (una entrada y su prueba). Hay que avisarlo en el buzón. No hizo falta
   `JUEGOS_CAMBIADOS`: los controles conservan id y rango.
4. **`plantillas/geometria-analitica` no se tocó, y hay algo por resolver antes de marcar `calidad: 2`.** Con la marca,
   sus problemas de papel p4, p6 y p7 fallan la regla `papel-datos` (no traen «Datos:»). Ya dicen que son de esta unidad,
   así que `"unidades"` no lo arregla. Recomendado: sumar esta unidad en `"rehacer"` de su ficha, como ya está
   `geometria.geometria-analitica`; probado, con eso no falla nada. La otra salida es escribir los datos en los tres.
5. **«Ecuación general» es un término local** del glosario, porque `conicas` ya lo define con otro alcance.
6. **Los avances se dibujan por fuera del triángulo**, y si la recta baja, el triángulo va por debajo: así las medidas y θ no
   se tapan. En «Juega» de la idea 6 la recta que gira pasa por (0; 2); solo deja de cortar a la fija si es paralela.
7. **En el celular de 360 px el primer control de «Juega» queda bajo la primera pantalla** en las seis ideas (en la versión
   anterior, en cinco), porque ahora la misión va antes. `docs/laboratorio.md` ya acepta ese efecto.
8. **Bisectriz y simetría respecto de una recta** no entran: la investigación las encontró en modalidades especiales.
