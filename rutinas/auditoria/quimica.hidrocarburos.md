# Auditoría de contenido: «Química orgánica: hidrocarburos» (quimica.hidrocarburos)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`; encargo de
`5-auditor.md` y de la tanda B1), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del
constructor: `docs/tanda-b1/propuesta-quimica.md`. Lector en frío: `rutinas/frio/quimica.hidrocarburos.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las tres medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 90 ejemplos, leídos uno por uno en el código y rehechos a mano: respuesta, letra y el valor de cada distractor
  de los 30 de nivel 3 (nombres IUPAC, σ y π, H, isómeros, quiralidad, cis/trans y balances). Sin errores.
- Las seis predicciones, misiones, «Mira», reglas con su condición y «En el mundo», leídos enteros.
- «Ahora tú» y «Así se resuelve»: 200 semillas por tipo y por banco, los 19 tipos (7 600 casos). 6 000 se rehicieron
  con un analizador propio de fórmulas semidesarrolladas (grafo de átomos, valencia, σ/π, hibridación, forma canónica
  para comparar uniones, grupos de cada carbono del doble, carbonos con cuatro grupos distintos) y un lector propio de
  nombres, sin usar el motor: 0 diferencias. En las preguntas de lista se comprobó además que hay una sola respuesta
  defendible (un solo isómero verdadero, un solo compuesto con cis/trans, uno solo con carbono quiral) y que ningún
  distractor lo es. Los otros 1 600 casos (4 tipos de banco fijo: `electrones-pi`, `conteo-aromatico`,
  `nombre-cadena`, `tipo-reaccion`; 35 casos distintos) se leyeron uno por uno en el banco del motor: correctos.
- Las 166 fórmulas semidesarrolladas escritas en la unidad, el motor, los casos y el papel: todas cumplen cuatro
  enlaces por carbono (las 18 que el analizador rechazó son trozos de grupo, como «CH₂–CH₃», o llevan OH entre paréntesis).
- Papel de la práctica (8 problemas): respuestas y alternativas correctas.
- Capturas del lector (claro, celular): hojas de la idea 3 y la tarjeta del xileno; las figuras corregidas se
  volvieron a dibujar aparte.
- Mesa 7: `plantillas/hidrocarburos/motor.js`, `casos.json`, `index.html` y `nucleo/hidrocarburos3d.js` no cambian
  frente a `origin/main` (solo `papel.json`, que gana líneas de Datos, y `plantilla.json`). Pruebas de la mesa, la
  práctica y la unidad: 92 en verde. Validador con `calidad: 2`: 0 faltas, 0 de papel.

## Graves
Ninguna.

## Medias (corregidas)
| # | Punto | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|---|
| M1 | 3, 13 | Idea 4, Predice | La pregunta decía «Esta figura es el pentano dibujado con la cadena doblada» y la respuesta correcta es «La misma molécula»: la respuesta estaba en el enunciado. | «La figura muestra cinco carbonos unidos en una cadena que dobla. Comparada con el pentano en fila, ¿qué es?» |
| M2 | 10 | Idea 4, ejemplo 8 «Una cadena que dobla» (también lo vio el lector) | El dibujo salía estirado, con los siete carbonos en fila: regalaba la cadena principal y no coincidía con «la fila escrita tiene 6» ni con «el CH₃ de la izquierda» del resuelto. | El dibujo va como está escrita la fórmula: seis en fila y el CH₂–CH₃ colgando del segundo carbono. |
| M3 | 10 | Idea 5, «Mira», pasos 4 y 5 (lector) | El espejo era una flecha vertical de dos puntas entre las dos moléculas: se leía como reacción o equilibrio. | Línea discontinua con el rótulo «espejo». |

## Menores
- Corregidas: «etilo» frente a «etil» de Datos (idea 5, ejemplo 14) y faltaban las raíces de los nombres en sus Datos;
  «=» en lugar de «→» en el rótulo de la adición (idea 6, «Mira») y en el «no coincide» de su predicción, justo donde
  «=» es también el enlace doble.
- Sin corregir (gusto o costo): el título de la idea 3, «El benceno y sus dobles repartidos», adelanta en parte su
  predicción. En la figura del xileno la química está bien (dos CH₃ en carbonos opuestos, tres dobles alternados,
  C₈H₁₀), pero los CH₃ salen verticales y no en la dirección del radio del anillo; lo mismo en el tolueno de «Juega».
  En `cual-aromatico` la única opción con C₆H₅– es la respuesta (nivel 1, lo dice Datos). Bancos chicos: en
  `conteo-aromatico` «Ahora tú» tiene 3 casos y `nombre-cadena`, 6: se repiten pronto. En `faltan-h`, la opción dice
  «3 dobles» y la respuesta del resuelto, «3 enlaces dobles». Los menores del lector sobre «Juega» (el «1» violeta
  suelto, «Fila de 1 carbono» con «Conteo 0», el círculo de la manija sobre el CH₃) quedan como están.

## Correcciones (23 dic)
Archivos: `contenido/teoria/quimica/hidrocarburos.js` y `contenido/teoria/quimica/hidrocarburos.test.js` (cuatro
pruebas nuevas, «auditoría: …», que fallan con la versión anterior: texto de la predicción, dibujo del ejemplo 8 con su
fórmula y valencias, espejo sin flecha doble, «etil» y flechas). Ningún archivo compartido.

## Qué no se comprobó
- Las fuentes de «En el mundo» no se abrieron (sin red en este encargo). Lo que afirman coincide con lo que se conoce
  de ellas: EPA, 0,62 % de benceno en volumen desde 2011; OMS, 2 g de grasas trans por 100 g de grasa; escala de
  octanaje con heptano 0 e isooctano 100; el eteno como hormona de maduración; GLP líquido a presión; CO con poco
  aire. Los puntos de ebullición del butano (−0,5 °C) y del isobutano (−11,7 °C) son correctos; el texto dice «cerca de
  0 °C» y «cerca de −12 °C», pero no cita fuente.
- Tema oscuro y pantalla ancha: no se miraron. Las otras cuatro mesas del laboratorio no se abrieron en el navegador:
  solo corrieron sus pruebas.
- La prueba de que cada distractor «sale» de su explicación se hizo a mano en los ejemplos y leyendo una muestra por
  tipo en los generadores, no las 7 600.

## Decisiones para Gerson
1. «Los 90 de la gasolina vienen de un isómero» (idea 4, «En el mundo»): desde 2023 los grifos del Perú venden
   gasolina «regular» y «prémium», ya no 84, 90, 95 y 97. Recomiendo cambiar el título y la primera frase para hablar
   del octanaje de la regular y la prémium. Queda como está hasta que lo veas.
2. Título de la idea 3: si se quiere que la predicción no tenga ninguna pista, «El benceno y sus seis enlaces».
3. Ampliar los bancos de `conteo-aromatico` y `nombre-cadena` (hoy 3 y 6 casos en «Ahora tú»).

## Reglas que propondría para el validador
| Regla | ¿Automática? |
|---|---|
| La pregunta de «Predice» no contiene el texto de la opción correcta ni el nombre de lo que se pide identificar | En parte (palabras de la opción correcta dentro de la pregunta) |
| Un tipo de «Ahora tú» tiene al menos 6 casos distintos en 200 semillas | Sí |
| En una pieza de moléculas, una flecha de dos puntas solo va entre fórmulas de resonancia o en un equilibrio | No |

## Cambio de la sesión después de la auditoría (22 dic)

Idea 4, «En el mundo»: el texto decía «En el grifo, los números 90 o 95 son el octanaje». Como el auditor avisó que esa numeración puede ya no usarse en los grifos del Perú, la frase y el título quedaron sin números de surtidor. La pregunta y la explicación de la escala no cambian.
