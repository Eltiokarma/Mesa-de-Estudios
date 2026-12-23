# Auditoría de contenido: «Cilindro, cono y esfera» (geometria.solidos-de-revolucion)

23 dic 2026. Auditor externo del cierre delegado (`docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Árbol `/home/user/mesa-e19`, rama `a/etapa-19-parte-2`. Contrato: `docs/plan-calidad.md` §3; vara: `docs/molde-unidad.md`;
reglas: `docs/metodo/unidad/reglas-validador.md`. Propuesta del constructor:
`docs/etapa19/propuesta-geometria.solidos-de-revolucion.md`. Lector en frío: `rutinas/frio/geometria.solidos-de-revolucion.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/solidos-de-revolucion.js` (v1.0.0, sin `calidad: 2`): las 6 ideas con sus
  momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve», el glosario, las 5 mesas del laboratorio y la historia.
- La práctica `plantillas/geo-cilindro-cono-esfera/` (12 casos, 8 problemas de papel) y el papel nuevo de `geo-revolucion`.
- La app a 390 px con `--entera` (servidor propio, puerto 4524): 48 momentos y 90 tarjetas, antes y después.
- El bloque de avance de la unidad en `nucleo/avance.js` (`prediccionSR`, `estudiadaSR`), que ya estaba con su prueba.

**Cuentas, rehechas por otro camino** (scratchpad `/tmp/claude-0/s/002345161557/scratchpad/e19/cierre-solidos/`):
- `cuentas.js`: 200 semillas de «Ahora tú» por idea (1 200), leyendo solo el texto. Volúmenes por integración de discos
  y arandelas (20 000 franjas), áreas curvas por 2πx·ds sobre 200 000 tramos, el tronco de cilindro integrando la altura
  sobre una grilla del disco, el tronco de cono como cono grande menos punta, el ángulo del sector como fracción de arco,
  los radios y las distancias por bisección. Además, que ninguna otra opción valga lo mismo. **Resultado (versión de
  antes): 1 190 cuadran, 10 no** (todas del tipo «tronco de cono sin tapas»: ver A2). Después de corregir: 1 200 de 1 200.
- Los 90 ejemplos, a mano, con sus distractores explicados: 89 cuadran; uno explica mal un distractor (M3).
- «Así se resuelve»: 4 semillas por idea a mano (24), todas cuadran; la prueba de la unidad rehace 12 por idea.
- Las 6 predicciones con sus distractores, las 6 misiones y los 6 «En el mundo» con sus opciones: cuadran, salvo el dato
  del tambor (M4).
- Práctica: los 12 casos de `casos.json` y los 8 problemas de papel, cada uno a mano: todos cuadran.
- Validador con `calidad: 2` simulada (200 semillas): sin problemas, antes y después.

## Hallazgos

### Alta

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 3 y regla (c) del encargo | Predice de la idea 2 (cono) | Preguntaba cuántos cucuruchos llenan su vaso (tres). El torno lo muestra en su lectura («cono · V = …: 1/3 del cilindro», con el triángulo y la vuelta entera) y en su segundo reto («un tercio de vuelta llena un tercio del cilindro, como el cono»); «La región que gira» lo dice en su cuarto reto («El cono es un tercio»). El torno está agrupado con la idea 2. | Otra Predice: maceta de radios 6 y 2 y 3 cm de alto contra el vaso del radio promedio (52π contra 48π). Ninguna mesa arma un tronco de radio 6 (el torno llega a 3). Mira lo revela en su paso 5. |
| A2 | 13 | «Ahora tú» de la idea 3, `casoCorona3` | Salían troncos imposibles: «radios 8 cm y 3 cm y generatriz de 4 cm» (la generatriz debe pasar a la diferencia de radios, 5). En 200 semillas, 10 casos. | La generatriz se sortea desde R − r + 1. Prueba propia. |

### Media

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 13 (adivinar) | «Ahora tú» de cono | La correcta quedaba siempre en la misma posición por caso (casoIguala: siempre la mayor; tronco y silo: siempre la segunda). En la idea: 33 % mayor o menor, y la segunda menor el 61 %. | `ops` deja todas las alternativas válidas y `conCuatro` elige tres sorteando la posición de la correcta (pesos 15/35/35/15). Se agregaron errores reales a cuatro casos (radio tomado como diámetro, g² sin raíz, el otro cateto, promedio de las bases, solo la base chica, el tercio de todo el silo). Cono: extremos 21 %, ninguna posición pasa del 40 %. |
| M2 | 4 y regla (f) | Mira de la zona | La rodaja del medio (zona) y la tapa (casquete) iban las dos en carmín a la vez, y el dibujo no cambiaba entre pasos: el paso 5 («la esfera entera») no se veía. | `desde`/`hasta`: paso 1 la rodaja, pasos 2 a 4 la tapa en carmín y la rodaja en tinta, paso 5 la esfera entera con su tarro de 10 cm. Prueba: una sola región carmín por paso. |
| M3 | 13 | Ejemplo «Un cono en el bol» (idea 5) | «36π cm³ resta el cono dos veces»: 144π − 2 · 72π = 0, no 36π. | 36π = 144π − 108π: toma el cono como la mitad de su cilindro. |
| M4 | 10 y 13 | «En el mundo» de la idea 1 | Con 58 cm por 88 cm por fuera, base por altura da unos 232 L, no los 218 L que decía el texto. Wikipedia («Drum (container)») da 584 mm, 597 mm en los rebordes, 876 mm y 218,7 L como capacidad hasta el borde. | El texto dice que llenos hasta el borde les caben unos 218 L y que con las medidas de afuera la cuenta da algo más. |
| M5 | 3 | Predice de la idea 3, `revelar` | El dibujo de la respuesta era idéntico al de la pregunta. | El círculo partido en tres sectores de 120° y el rótulo 48π cm². |
| M6 | 10 | «En el mundo» de la idea 6 | 490 m³ por la regla contra 830 m³ del plasma, sin explicar la diferencia en el texto. | El párrafo dice que el corte es más alto que ancho, en forma de D (ITER Newsletter 9-10, OIEA; Wikipedia, «Plasma shaping»: elongación 1,7 a 1,85). |

### Baja

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | Ejemplo «Desde el círculo máximo» (idea 4) | La solución decía «…de la esfera: π» y la ecuación empezaba con π: se leía «π πR²». | Sin la π suelta. |
| B2 | Predice de la idea 1, `siFuera` de «Dos veces» | «es más ancha y más honda» (una base no es honda). | «de lado a lado y de adelante atrás». |
| B3 | Laboratorio, `conoFig` de «cono-libre» (regla (d)) | El constructor quitó el verde (`color: 'd'`) de la base y de las dos generatrices: quedan en tinta. Solo cambia la paleta de la figura; ids, controles, retos y lectura iguales (`SEP` → `SEP_LAB`, el mismo texto). | Queda. Anotado. |
| B4 | Otras ideas, «Ahora tú» | Las posiciones de la correcta siguen cargadas al medio (la más frecuente: 47 % a 56 %; cilindro 53 %, desarrollo 56 %), porque muchos casos tienen solo tres errores reales, uno de un lado. Ninguna pasa del 62 % (prueba). | Pendiente: agregar un error real por caso en el lado que falta. |
| B5 | «Franja de espesor libre», tercer reto | Su «bien» pregunta «¿Qué pasaría con espesor 10?», que lleva a la cáscara entera de la Predice 4 (100π), aunque no da la respuesta en círculos. | El laboratorio no se toca: queda anotado para Gerson. |
| B6 | Desarrollo en 3D (`sectorYCono`) | El sector se dibuja en el plano z = 0 con la misma inclinación de 20° que el cono: queda achatado un 6 % en vertical. | Sin cambio; el lector midió 152° para 150°. |

### Regla (c) en las otras Predices

- 1 (doble de radio, cuatro veces): ninguna mesa lo muestra; el reto 3 de «cono-libre» dice «el radio va al cuadrado» (pista, no el caso).
- 3 (sector de 12 cm y 120°, 48π): «cono-libre» llega a g ≈ 7,8 y el torno a radio 3: no lo arman.
- 4 (cuatro círculos): ver B5.
- 5 (corte de la media pelota y el anillo): ninguna mesa corta sólidos.
- 6 (círculo de 2 dm a 5 dm): «pappus-libre» llega a diámetro 2,5 y distancia 3,5; «La región que gira», a distancia 2.

### Regla (f), colores

Revisadas las fichas de todos los momentos, los 90 ejemplos, 4 «Así se resuelve» y 5 «Ahora tú» por idea, y los colores
de las figuras: volúmenes en violeta, áreas en carmín, y en cada momento una sola área en carmín (la ficha y su valor), salvo
M2. Queda una duda menor: en el Mira de la idea 1 las bases de las dos latas (áreas) se pintan en naranja, el color del radio.

### Fuentes de «En el mundo» (WebSearch, 23 dic)

1. Tambor de 200 L: Wikipedia «Drum (container)» (584 mm, 876 mm, 218,7 L); ISO 15750 fija capacidades mínimas (216,5 L), no las medidas: el texto se ajustó.
2. Arena seca a 34°: Wikipedia «Angle of repose» (34°), Engineering ToolBox (35°). Cuadra.
3. Mapas sobre conos: Snyder, USGS Professional Paper 1395 (1987), existe y trata las proyecciones cónicas; el hecho (cono y cilindro desarrollables, esfera no) es matemática. Queda.
4. Media Tierra entre 30° N y 30° S: sale de la regla de Arquímedes (sen 30° = 1/2); la fuente es la misma de 3. Queda.
5. Unas 50 lunas: Chandra (NASA), razón 49,3; volumen de la Luna 2,1968 · 10¹⁰ km³ (NASA). Cuadra.
6. ITER: «Facts & Figures» (830 m³; 6,2 m y 2,0 m en el póster de diseño de PPPL). Cuadra, con la forma en D agregada.

## Lo que está bien y hay que copiar al molde

- Prueba propia que rehace las respuestas leyendo el texto, con fórmulas propias, para 400 semillas por idea.
- Las figuras de juego y de Predice se prueban contra sus datos (zona, corte de la esfera, Pappus).
- Bloque de avance propio con su prueba, sin tocar los de otros.
- Los «siFuera» de las predicciones reconocen lo que el alumno pensó bien antes de corregir.

## Reglas que faltan en el contrato o el validador

| Regla | Qué comprueba | ¿Automática? |
| --- | --- | --- |
| `lab-predice` | Ninguna mesa del laboratorio de la idea muestra en su lectura (toda la grilla) ni en sus retos el valor o la frase que responde la Predice. | Sí, como `glosario-predice`, con la lectura recorrida en la grilla. |
| `mira-pasos` | Un Mira con más de un paso cambia su dibujo: algún elemento tiene `desde` o `hasta`. | Sí. |
| `revelar-distinto` | El `revelar` de una Predice no es igual al `dibujo`. | Sí (comparar los datos). |
| `rango-correcta` | Por idea, ninguna posición de la correcta (de menor a mayor) pasa del 45 % en 400 semillas. | Sí. |
| `geometria-posible` | Los datos de un generador forman una figura que existe (generatriz mayor que R − r, corte dentro de la esfera, eje fuera de la región). | En parte: con una función `posible(datos)` por tipo. |
| `vista-contiene` | Todos los puntos de una figura caen dentro de su `vista`. | Sí. |

## Correcciones (23 dic)

Todo lo de Alta y Media, y B1 y B2, con su prueba en `contenido/teoria/geometria/solidos-de-revolucion.test.js` (las 8
pruebas nuevas fallan con la versión anterior y pasan con esta; comprobado en un árbol aparte con el archivo de `HEAD`).

- **A1:** Predice 2 nueva (maceta contra el vaso del radio promedio), con `dibujo` y `revelar` a escala desde sus datos
  (`macetaYVaso`), sus `siFuera`, `coincide` y `noCoincide`; Mira 4 y 5 reescritos (el paso 5 muestra maceta y vaso con
  52π y 48π); la prueba del juego prohíbe 52π, 48π, «promedio» y «maceta»; prueba de que la Predice ya no habla de tercios
  ni de cucuruchos y de que el torno no llega al radio 6. El bloque de avance de la unidad ya cubre el cambio (la Predice
  vieja de 0.2.0 se vuelve a pedir). Decidido por la sesión, Gerson revisa después.
- **A2:** `casoCorona3` con la generatriz mayor que R − r.
- **M1:** `elegirTres` en `conCuatro` y seis errores reales nuevos en cono. Prueba: en cono, extremos ≤ 25 % y ninguna
  posición > 45 %; en todas las ideas, ninguna > 62 %.
- **M2 a M6, B1, B2:** como en la tabla.
- Cuentas después de corregir: `cuentas.js` 1 200 de 1 200; validador con calidad 2 simulada, sin problemas;
  `herramientas/ecuaciones-ancho.js`: todo cabe a 390 px.

Pendiente: B4 (otras ideas), B5 y B6 (Gerson).
