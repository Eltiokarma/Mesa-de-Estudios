# Auditoría de contenido: «Razonamiento con figuras» (geometria.razonamiento-con-figuras)

3 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 14, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` (con `texto-crudo` y `distractor-valor`) y las 21 lecciones de
`docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por idea. Propuesta: `docs/etapa14/propuesta-geometria.md`. Lo
que vio el lector en frío está en `rutinas/frio/geometria.razonamiento-con-figuras.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/razonamiento-con-figuras.js` (sin commit, en el árbol de trabajo): 6 ideas con sus
  momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve», «En el mundo», el glosario y las mesas.
- La pieza `nucleo/kit/piezas/geo-razona.js`, la práctica `plantillas/geo-razona-figuras/` (18 tipos, `casos.json`,
  `papel.json`), `rcf-01` y `rcf-02` con su verificador, y `prediccionRCF`/`estudiadaRCF` de `nucleo/avance.js`.
- La app a 390 px (`--entera --lector`, servidor propio en el puerto 4601), las seis ideas completas: 48 momentos y
  90 ejemplos. Antes de corregir: `…/scratchpad/e14/geometria-cierre/lector/`; después: `…/geometria-cierre/despues/`.

**Cuentas.** Rehechas con scripts propios en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e14/geometria-cierre/aud/`, que
leen solo el texto que ve el alumno (y los datos de la figura cuando el dato solo está en el dibujo):
- A mano, **los 90 ejemplos** (los 30 de nivel 3 con la explicación de cada alternativa) y **las 6 predicciones** con cada
  distractor, las 6 preguntas de «En el mundo», las misiones y el papel.
- `recuenta.js`: **2 400 problemas** (200 semillas de «Ahora tú» y 200 de «Así se resuelve» por idea), cada uno resuelto
  por enumeración: el borde de las baldosas lado por lado, la serie paso a paso, las reglas de distribución probadas en
  cada tarjeta del dibujo (exige que cumpla **una sola**), los triángulos por ternas de rectas, los rectángulos por sus
  cuatro bordes y el cubo cubito por cubito. 0 diferencias antes y después de las correcciones.
- `dist.js`: las 15 distribuciones de los ejemplos y la Predice: una sola regla de los Datos cumple en todas las tarjetas
  completas, salvo el ejemplo 14 («Dos reglas que cumplen»), que lo hace a propósito y cuya respuesta es «no se puede
  saber» (una sola alternativa defendible).
- Práctica: 3 semillas por tipo (54) a mano; la prueba del generador recuenta 300 por tipo.
- Validador con `calidad: 2` simulada (200 semillas, en la prueba propia) y `ecuaciones-ancho.js` a 390 px (55 pantallas,
  408 renglones): limpios después de las correcciones.

## Hallazgos

### Graves (un alumno no puede resolver o aprende algo falso)

| # | Lección / contrato | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | 14 (una sola respuesta) | Idea 2: ejemplo 4, ejemplo 13, «Ahora tú» `casoAnalogia2` | «A: flecha arriba, B: a la derecha; C: a la izquierda». Un giro horario da «arriba»; un reflejo en la diagonal da «abajo», y «abajo» está entre las opciones de «Ahora tú» («gira hacia el otro lado»). Con media vuelta, el reflejo horizontal deja C igual, que también es opción. En el ejemplo 13, 1 → 2 rayas vale para «+1» y para «×2» | El texto dice que la flecha gira; en el ejemplo 9, que gira la mayólica entera. El ejemplo 13 pasa a 2 → 3 rayas (+1 y ×1,5 dan lo mismo). Prueba: toda analogía dice «gira» |
| G2 | Regla 3 de CLAUDE.md, lección 8 | Idea 4: Juega frente a Predice | El juego llegaba a 9 paraderos y para la misión (21 tramos) se pasaba por 5 paraderos → 10 tramos. La Predice era el tijeral de 5 maderos → 10. El número de la Predice ya estaba en pantalla, con Neri diciendo «En el juego contaste tramos»: se acertaba sin ver que un triángulo es una pareja de maderos | **Decidido por la sesión:** el tijeral pasa a 6 maderos (15) y el juego va de 2 a 5 paraderos, con misión de 6 tramos (4 paraderos). El juego ya no puede mostrar 15. Prueba: ningún valor del control da la respuesta de la Predice |

### Medias (se traba o duda)

| # | Lección / contrato | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 14 | Idea 5: ejemplos 4, 5, 10 y 13, `casoTab5` | Cuadrículas de casillas cuadradas: no se dice si un cuadrado cuenta como rectángulo. El ejemplo 15 da a entender que sí | Dato «Un cuadrado también cuenta como rectángulo» y frase en Lee. Prueba |
| M2 | 14 | Idea 4: ejemplos 4, 6, 10 y 12, «Ahora tú», resuelto, regla | «Cortado por 3 transversales» sin decir que no se cruzan; si se cruzan dentro del abanico hay más triángulos. La condición no lo decía | «Paralelas» en todo enunciado con 2 o más, en el dato y en la condición. Prueba |
| M3 | 15 | Idea 5 ej. 12, idea 6 ej. 13 y 15, `casoUno2`, `casoInv4` | «12 suma en vez de multiplicar» (sumar da 8); «126 suma de más» (no es un error); «48 = 6 · 8 caras» (no es nada); «El ciclo es de 4…» y «busca un número que por sí mismo…» no dan el valor | 8 (2 + 2 + 2 + 2), 55 (sin el piso de abajo), 96 (6 · 16 cuadraditos pintados) y explicaciones con el error exacto. Prueba |
| M4 | 2, 6 | `casoClase6`, resuelto de cubos, `casoTab5`, ejemplo 10 de idea 3 | «¿Cuántos cubitos tienen sin pintura?»; «los casillas», «varios casillas»; «da -10» con guion | «quedan sin pintura», concordancia con regex y número con `formatear` (−10). Prueba |
| M5 | 3 | Idea 6: regla | Las clases de 1, 2 y 3 caras y sus fórmulas aparecían por primera vez en la regla; Mira solo contaba los de adentro | Quinto paso de Mira: 8 esquinas, 12 · 2 con dos caras, 6 · 4 con una, y 8 + 24 + 24 + 8 = 64. Prueba |
| M6 | 1, 3, 11 | Reglas de las ideas 1, 4 y 6 | Fórmulas en la prosa («2 · (filas + columnas)», «k · (k − 1) ÷ 2», «(n − 2)²»); en la idea 4 la k chocaba con la k del ciclo de la idea 2; la del rectángulo no se vio antes | Prosa en palabras; fuera la frase del rectángulo de la regla 1 (sigue en el dato y en el ejemplo 15) |
| M7 | Pedido de la sesión | `rcf-02` | 64 % de palabras en común con el p3 del papel, y la misma tarea (una clase del cubo pintado) | Ahora pide los dados con barniz o pintura en al menos una cara, de bloques de 5 y 7, con otras palabras; errores «cuenta caras» (6n²), «una capa» y «los de adentro». `parecidos.js` ya no avisa |

### Menores (estilo)

- Enunciados que empezaban con cifra («5 baldosas…», «12 baldosas…»), en la teoría, el generador, `casos.json` y el papel:
  ahora «Se pegan 5 baldosas…», «Con 12 baldosas… se forma…». Corregido.
- Regla de la idea 3: a y b con color y c sin él. Los tres en tinta (no hay un tercer color seguro). Corregido.
- «mcm» no está en el glosario de la unidad; se usa en los Datos con su nombre entero en los resueltos. Queda.

## Lo que está bien y hay que copiar al molde

- La distribución pone las reglas candidatas en los Datos y la generación exige que una sola cumpla en todas: así la
  respuesta es única y se puede comprobar con un script.
- «Así se resuelve» de cubos cierra con «las cuatro clases suman todo el cubo»: una comprobación que el alumno puede hacer.
- El juego de rectángulos llega solo a 2 filas para no mostrar la ventana de 3 × 4 de la Predice. Es la misma idea que
  faltaba en la idea 4.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| Ningún estado del Juega muestra el número que pide la Predice (barrer los controles y buscar la respuesta en la lectura) | Sí, con los controles y la lectura de cada estado |
| En analogías de una figura simétrica (flecha, punto), el enunciado dice qué transformación es (gira, se refleja) | Parcial: buscar «es a … como» sin «gira» o «refleja» |
| En conteo de figuras, el texto fija lo que cuenta: cuadrados como rectángulos, transversales paralelas | Parcial: palabras clave por tipo de figura |
| La explicación de cada distractor contiene la cuenta o el valor que da (no «suma de más») | Parcial: que la explicación nombre el número de la opción y una operación |

## Correcciones (3 dic)

Todo lo grave y lo medio está corregido, cada cosa con su prueba en
`contenido/teoria/geometria/razonamiento-con-figuras.test.js` (bloques «auditoría» y «lector en frío»). Las ocho pruebas
nuevas de la auditoría fallan con la versión anterior de la unidad y pasan con la nueva.
- G1: «gira» en las analogías y el ejemplo 13 con 2 → 3 rayas.
- G2: tijeral de 6 maderos (15) y juego de 2 a 5 paraderos con misión de 6 tramos. Cambian la Predice, su Mira (6 rayos,
  5 + 4 + 3 + 2 + 1) y la prueba. `prediccionRCF` ya tenía la idea en `cambian`: no hay que tocar `nucleo/avance.js`.
  **Decidido por la sesión, Gerson revisa después.**
- M1 a M7 y las menores, como dice la tabla. El papel se rehízo con `herramientas/papel-generador.js`.
- Pruebas: la unidad, `junto.test.js`, la pieza, la práctica y `catalogo/pruebas/*.test.js` en verde; `npm run catalogo`
  sin error; mi recuento de 2 400 problemas sin diferencias.
- Después del informe del lector: la «k-ésima» que quedaba en el dato y el resuelto de series pasa a «la del lugar k» (con
  «q es el cociente»); la tarjeta del mcm lista 1, 13, 25, 37 y 49 en vez del salto «1 + 12 · 4 = 49»; la condición de
  la idea 4 explica «ida y vuelta». Lo demás del lector, en `rutinas/frio/geometria.razonamiento-con-figuras.md`.
