# Auditoría de contenido: «Áreas de regiones triangulares y cuadrangulares» (geometria.areas-poligonales)

3 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 12, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` y
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Decisiones: `docs/etapa12/propuesta-geometria.md`
(§6, §7b, §9, las decisiones chicas y la §10 nueva, del cierre). Lo que vio el lector en frío está en
`rutinas/frio/geometria.areas-poligonales.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/areas-poligonales.js` (sin `calidad: 2`): 5 ideas con sus 8 momentos, los 75
  ejemplos, «Ahora tú» y «Así se resuelve», el glosario y las mesas.
- El bloque `area` de `nucleo/kit/piezas/geo-objeto.js` y la práctica `plantillas/geo-areas-triangulares/` (20 tipos,
  `casos.json`, `papel.json`).
- La app a 390 px con `--entera --lector` en un servidor propio (puerto 4566): 40 momentos y 75 ejemplos, antes
  (`…/scratchpad/e12/geometria-cierre/lector/`, 116 capturas) y después (`…/cierre/`), sin pantallas de error ni
  repetidas por md5.

**Cuentas.** Rehechas por otro camino que el de la unidad (coordenadas y fórmula del cordón, sin las reglas de la unidad):
- **4 000 casos** de «Ahora tú» y «Así se resuelve» (400 semillas de cada uno por idea; prueba de la unidad, que lee solo
  el texto): todos bien, una sola correcta, ningún distractor a menos del 2 %.
- **Las 5 predicciones con sus distractores**, a mano: 192 · 240, 288; 300 · 600, 400, 150; 32 · 40, 16, 26; 2 700 ·
  5 400, 1 350; 400 · 200, 800. **Las 5 preguntas de «En el mundo»** (las nuevas incluidas): menos de 20; 30 m (40 m
  cuenta las cercas); la altura llega a cero (el borde sigue en 140 cm); 0,96 frente a 0,78; 200 cm².
- **Los 15 ejemplos de nivel 3**, sus alternativas y una sola que vale (prueba de la unidad); las 75 tarjetas las comprobó
  también el lector en frío: todas dan.
- **Las misiones**, en toda su grilla (prueba de la unidad), y **ap-01 y ap-02**, con su verificador propio.
- Validador con `calidad: 2` simulada (`Teoria.problemas`, 200 semillas): 0 problemas antes y después.
  `herramientas/ecuaciones-ancho.js` a 390 px: 1 partida después de «=» tras el cierre (los Datos del trapecio), corregida;
  0 al final.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 8, 13 | Idea 2, ejemplo 14 (lindero paralelo) | El dibujo pone D a dos tercios de A (en el enunciado AD es un tercio de AB) y E fuera de AC: la figura contradice el enunciado y deja chica la parte que es la respuesta. | D y E en el tercio de AB y de AC; prueba que lo mide. |
| A2 | 13 | Idea 5, ejemplo 8 | «Desde C, el triángulo AKC es la mitad de ABC»: AK sale de A. | «Desde A». |
| A3 | 10, lección 19 | «En el mundo» de la idea 1 | La fuente citada (MacTutor, «An overview of Egyptian mathematics») no trae el problema 51, y el texto decía que «las traducciones leen el 10 como la altura»: Peet y Chace lo traducen «lado»; Sethe lo lee altura. El dibujo ponía el «10» junto al lado izquierdo, que es justo lo discutido. | Texto con la palabra que se traduce de dos maneras; fuentes Peet (1923) y Hollings (2025); el 10 en una cota aparte. |
| A4 | 9, lección 10 | 67 figuras (Juega de las ideas 1 a 3, Mira de las ideas 1, 3 y 4, Predice de la idea 4, ejemplos y «Así se resuelve» de las ideas 1, 3 y 4) | `escenaCabe` daba falso: rótulos sobre un lado («90 cm» sobre la varilla, «4 dm» pegado a la escuadra en la Mira del marco, las diagonales de los rombos dentro de un cuadrante sin aire), letras pisadas (H con B). La búsqueda de lugar se rendía: probaba todo junto, con un tope de 4 000 pasos, y medía la manija mal (`aPantalla` da `{ x, y }`). | Búsqueda que poda rótulo por rótulo, con lugares en la prolongación del trazo; la prueba de la unidad exige `escenaCabe` en todas las figuras. |

### Media (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 9 | Tarjetas de ejemplos 02, 03, 07, 09 y Juega de las ideas 1 y 3 | La medida de la base iba bajo el tramo HC o HB y se leía como la de ese tramo. | Cota que abarca el lado entero cuando hay otro punto encima; prueba. |
| M2 | 11, lección 11 | Idea 4, Lee | El frente decía 20 m en turquesa; en el juego, 20 m es la altura en carmín y el frente abre en 16 m. | Lee con los números y colores del juego al abrir (16, 12, 20). |
| M3 | 11 | Reglas de las ideas 3 y 4 | d₁ en el naranja de b y d₂ en el turquesa de B, en la misma regla. | Diagonales en tinta, en fórmulas y dibujos. |
| M4 | 3, lección 3 | Regla de la idea 1 | a · hₐ = b · h_b: ni «a» ni h_b estaban en el dibujo. | Dibujo con el lado a y su altura hₐ; la igualdad dice a · hₐ = b · h. |
| M5 | 3 | Regla de la idea 3 | La fórmula del rombo sin ningún rombo dibujado (en Mira sale en el paso 4). | Rombo con d₁ y d₂ junto al paralelogramo de la regla. |
| M6 | 3 | Regla de la idea 5 | La frase del trapecio sin fórmula. | Tercera igualdad S(AOB) = S(DOC) y su condición (el trapecio de Lee). |
| M7 | 3 | Juega de la idea 4 | La mediana punteada sin rótulo; la lectura dice «mediana por altura». | La punteada lleva su medida. |
| M8 | 3, 8 | Mira de la idea 5, paso 1 | Nombra DM y MT, que no estaban trazadas. | Se trazan en los pasos 1 y 2. |
| M9 | 12, 18 | «Así se resuelve» de la idea 1 (tipo 1); «Ahora tú» de la idea 3 | La altura con «?» aunque el enunciado la da; Neri habla de diagonales en ejercicios sin diagonales. | La altura con su medida; voz «Busca la medida que cae a escuadra». |
| M10 | lección 19, 4k (9) | «En el mundo» de las ideas 2, 3 y 5 | Tangram (objeto que se mide, al borde del problema vestido), Cavalieri y Varignon (historia, no consecuencia); el constructor los dejó marcados. | Herencia con cercas rectas (Código Civil, art. 818), caja de cartón que viaja plana (FEFCO 0201, ASTM D5118) y esquinas dobladas al centro (origami). |
| M11 | lección 1 | Datos del trapecio y de P dentro | «· h» caía al renglón siguiente; «…, con lados opuestos» quedaba suelto tras la fórmula. | El trapecio en una sola fracción y con la fórmula delante; el de P dice la regla y termina en la fórmula. |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | 9 | Lee de la idea 1, Lee de la idea 5 | El canal es una franja gris y la pileta un circulito: no se reconocen sin el texto. | Olas en el canal y chorro en la pileta (dibujos de prueba). |
| B2 | 9 | Juega de la idea 2 | La manija de D tapaba «m = 15 m». | Rótulos de los tramos a 17 px; la búsqueda no acerca un rótulo a la manija. |
| B3 | lección 4 | Lee de la idea 4 | «Aquí no se ponen letras en las esquinas, porque B es el nombre de la base mayor» sonaba raro. | Fuera. |
| B4 | lección 1 | `porque` de «En el mundo» 2 y 5 (nuevos) | Cuentas con «=» en la prosa. | Dichas en palabras. |
| B5 | 9 | Mira de la idea 3 | Hueco bajo el marco en los pasos 1 a 3: es el lugar del rombo del paso 4. | Se deja (decidido por la sesión, Gerson revisa después). |
| B6 | FAO | «En el mundo» de la idea 4 | La fuente decía «cap. 3»; lo que se cita está en el capítulo del caudal y la sección de la forma del canal. | Fuente sin número de capítulo. |

## Lo que está bien y hay que copiar al molde

- Las respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo solo el texto, con coordenadas y cordón: atrapan
  cualquier enunciado que no cuadre con su respuesta.
- La Predice de la idea 1 con la altura fuera y la cota de 16 m aparte; la de la idea 4 con varillas que no cruzan por
  el medio (Mira muestra «crucen donde crucen»).
- Los niveles suben de verdad (3 → 8 → 14 con un paso previo y alternativas), y los Datos traen hechos, no el paso.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `escena-cabe` | Toda figura de una escena de `geo-objeto` cumple `escenaCabe`, paso por paso en Mira. | Sí: el bloque «Cierre» de la prueba de esta unidad sirve de molde para cualquier unidad de geometría. |
| `medida-bajo-tramo` | Ninguna medida de un lado queda escrita bajo un lado que tiene otro punto encima: va en cota. | Sí (prueba de esta unidad). |
| `mundo-fuente-trae-hecho` | La fuente de «En el mundo» trae el hecho que se cuenta (MacTutor no trae el problema 51). | No: revisión de quien audita. |
| `mismo-numero-mismo-papel` | Un número de la escena (20 m) no cambia de papel ni de color entre Lee y Juega. | En parte: comparar los rótulos de Lee con los del juego al abrir. |

## Correcciones (3 dic)

Todas con su prueba en `contenido/teoria/geometria/areas-poligonales.test.js` (bloque «Cierre», cinco pruebas nuevas),
que falla con la versión anterior: la de `escenaCabe` (67 figuras no cabían), la de la cota (las bases de las tarjetas
02, 03, 07 y 09), la del ejemplo 14 de la idea 2, «desde A», la «a» de la regla, el 10 del papiro, los colores de las
diagonales, Lee del trapecio y la mediana del juego, y la de «En el mundo».

| Hallazgo | Qué se hizo |
|---|---|
| A1 | D = (8/3; 6) y E = (20/3; 6): AD = AB/3 y E sobre AC. |
| A2 | «Desde A». |
| A3 | Párrafos nuevos («una base de 4 y otra medida de 10… La palabra egipcia del 10 se traduce unas veces como «lado» y otras como «altura»»), triángulo isósceles con la altura en una cota a la derecha y fuente Peet (1923), Hollings (2025). |
| A4 | `acomodarRotulos()`: primero los lugares donde cada rótulo cabe solo (más fracciones del lado, más aire, y la prolongación del trazo pasada una punta), después la combinación, podando rótulo por rótulo. Las diagonales del rombo van en la diagonal entera, no en la mitad OC (se leían como su medida). Vistas con aire para los rótulos de las puntas (rombo, cuadrilátero partido) y el rombo de la Mira del marco más abajo. Dos generadores que salían demasiado chatos: el paralelogramo con 30° (a entre b − 4 y 2b, la H sin letra y el 30° fuera del ángulo) y el cuadrilátero partido (alturas de al menos un séptimo de la diagonal). Prueba: `escenaCabe` en todas las figuras, Mira paso por paso y 60 semillas. |
| M1 | `fg()`: un lado con otro punto encima pasa a `cotas` (ya existían en el bloque `metrica`), a 26 px, y la vista crece hacia abajo si no entra. |
| M2–M9, M11 | Como dice la tabla. |
| M10 | Los tres hechos nuevos, con fuente y números propios; la propuesta (§10) lo anota. Decidido por la sesión, Gerson revisa después. |
| B1, B2, B3, B4, B6 | Hechas. El agua del canal y el chorro de la pileta, en el bloque `area` de `geo-objeto` (dibujos de prueba). |
| B5 | Queda. |

**Prueba del curso.** ap-01 (altura fuera; A: chacra 18/15/12; B: banderín 12/13/12) y ap-02 (dos medianas seguidas; 960 y
720) a la reserva de `catalogo/pruebas/geometria.json`, con su verificador en `catalogo/pruebas/verificar.js` (coordenadas y
cordón) y cuatro códigos nuevos en el diccionario. `npm run catalogo` y `catalogo/pruebas/pruebas.test.js` en verde.

**Queda para Gerson.** Los tres «En el mundo» nuevos (herencia, caja, origami) y el hueco de la Mira del marco.
