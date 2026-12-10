# Propuesta de ideas: «Mezclas y aleaciones» (`aritmetica.mezclas-y-aleaciones`)

Etapa 16 del plan de calidad, rama de proporcionalidad de Aritmética (después de «Tanto por ciento», Etapa 14) · fases 1
a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de `lecciones-e10-e11.md`, reglas comunes
de la etapa) · 10 dic 2026

Gerson delegó el criterio: esta propuesta es el guion de la unidad y él la revisa después. La última sección no
pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e, 4f, 4h, 4i, 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador, encargo delegado, lecciones, redactor,
cierre y lector), la propuesta de la Etapa 14 de este curso (modelo de formato), la unidad modelo `porcentajes` (mapa,
idea 1 en código, ejemplos, cierre, su pieza y su prueba), la teoría de antes de esta unidad (v0.1, cuatro ideas, por
tramos), su ficha en `catalogo/cursos/aritmetica.json`, sus plantillas (`mezclas`, escena; `porcentajes-planteo`,
compartida), la investigación previa (`docs/investigacion/etapa16/aritmetica.mezclas-y-aleaciones.md`, entera), el error
AR15 de `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, los ítems ari-21 y ari-22 y las 8 preguntas de
San Marcos de `docs/datos/admision-unmsm.csv`.

## Qué se pregunta en los exámenes

- **CEPRE-UNI** (sílabo 2026-2, semana 6): precio medio, mezcla con grados o porcentajes, aspa, aleación, ley y quilates.
- **San Marcos** (`docs/datos/admision-unmsm.csv`, 2019-I a 2027-I): **8 preguntas** de la unidad.

| Periodo (pregunta) | Qué piden | Trampa anotada | Idea |
| --- | --- | --- | --- |
| 2019-I (38) | Dos barras de distinta concentración para una intermedia (aspa) | mitad y mitad, o invertir la proporción | 3 |
| 2023-I (34) | Dos líquidos en razón dada más agua, para un volumen y una concentración | — | 3 (examen) |
| 2023-I (33) | Fundir dos aleaciones, una dada por su impureza, para tantos quilates | usar la impureza como ley | 6 |
| 2023-II (34) | Precio medio de tres ingredientes, con ganancia sobre la venta | — | 5 |
| 2024-II (31) | Líquido mezclado con agua sin costo y vendido con ganancia: litros de agua | aplicar la ganancia al precio sin mezclar | 5 |
| 2025-I (33) | Mezcla de dos productos con ganancia: cantidad de uno | precio medio como promedio simple | 5 |
| 2025-I (33, Medicina) | Agregar líquido puro para llegar a una concentración; su costo | cobrar el volumen total | 2 |
| 2026-II (31) | Ley media de dos minerales de distinta masa | promediar sin ponderar | 6 |

Tres de las ocho mezclan con ganancia y tres son de concentración con agua o con puro: de ahí salen las ideas 2 y 5.

## 0. Diagnóstico de la teoría de antes contra el contrato

Cuatro ideas (`precio-medio`, `aspa`, `alcohol`, `quilates`), tres mesas de laboratorio, sin `calidad`.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: todas son la recta o las tiras abstractas.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta` ni `datos`; 0 de 60 ejemplos; sin
   «Lee» ni «En el mundo»; glosario sin `simple`.
3. **Colores:** el resultado en verde junto a la cantidad naranja (el par que el molde prohíbe).
4. **Contenido:** la idea 3 era de bebidas y grados alcohólicos (fuera por las reglas de la etapa); faltaban retirar y
   reponer, y la mezcla que se vende con ganancia (tres de las ocho preguntas de San Marcos).

## 1. Las ideas, en orden

**Seis** (el tope). Hilo: **en una mezcla se suman las cantidades y lo que cada una trae (soles, litros puros, gramos de
oro); los precios, los porcentajes y las leyes no se suman.** Conservan su `id` `precio-medio`, `aspa` y `quilates` (con
otra Predice); entran `concentracion`, `retirar-reponer` y `venta`; sale `alcohol`.

| # | `id` | Título (≤ 6) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `precio-medio` | El precio medio | El precio medio es el costo total entre la cantidad total; se acerca al precio del ingrediente que más cantidad pone. |
| 2 | `concentracion` | Concentración de una mezcla | La concentración es la parte pura entre el total. Al agregar o quitar agua lo puro no cambia; cambia el total. |
| 3 | `aspa` | La regla del aspa | Las cantidades van en razón inversa a lo que cada valor dista de la meta, y la meta queda entre los dos valores. |
| 4 | `retirar-reponer` | Retirar y reponer | Al sacar mezcla sale lo puro en la misma proporción; al completar con agua, la concentración se multiplica por la fracción que quedó. |
| 5 | `venta` | Vender la mezcla | El costo de cada kilo es el costo total entre los kilos que se venden; sobre ese costo va la ganancia. |
| 6 | `quilates` | Aleaciones: ley y quilates | La ley es el metal fino entre el peso total; en el oro, 24 quilates es puro. Al fundir, la ley media se pondera por pesos. |

`pregunta`: 1 «¿A cuánto sale el kilo de una mezcla?» · 2 «¿Qué cambia cuando le echas agua a un refresco?» · 3 «¿Cuánto
de cada uno para llegar a una meta?» · 4 «¿Cuánto zumo queda si sacas y completas con agua?» · 5 «¿A cuánto vendes el
kilo para ganar?» · 6 «¿Cuánto oro tiene una joya de 18 quilates?».

`requiere` del catálogo: pasa de `razones-y-proporciones` a `aritmetica.porcentajes` (la idea 5 usa ganancia sobre el
costo y sobre la venta; la cadena sigue llegando a Razones).

## 2. Objeto de la primera pantalla (pieza nueva `arit-mezcla`, dibujos de prueba)

1. Dos sacos de café y el saco de la mezcla, cada uno con sus kilos y su precio.
2. La jarra de refresco de maracuyá: zumo y agua, y la tira que cuenta cuánto es zumo.
3. Dos sacos de quinua y la recta de precios con el precio de la mezcla entre los dos.
4. El bidón de refresco del quiosco, del que se sirve y se completa con agua.
5. El puesto de frutos secos: los sacos y la etiqueta de venta.
6. El lingote, el cobre y el anillo del taller de joyería.

Ninguno repite los de Tanto por ciento (aula, mochila, casaca, chompa, boleta) ni los de Magnitudes.

## 3. Misión de «Juega» (el motor la comprueba; una sola manera en la grilla)

1. «Arma 8 kilos de mezcla que salgan a S/ 30 el kilo.» (5 kg de S/ 24 y 3 kg de S/ 40.)
2. «Prepara 10 litros de refresco al 30 % de zumo.» (3 L de zumo y 7 L de agua.)
3. «Con 6 kilos en total, haz que la mezcla salga a S/ 10 el kilo.» (4 kg de S/ 8 y 2 kg de S/ 14.)
4. «Saca refresco y completa con agua hasta dejarlo justo al 30 %.» (5 L de los 20 L al 40 %.)
5. «Con 4 kilos de castañas, pon la ganancia para vender a S/ 30 el kilo.» (25 % sobre S/ 24.)
6. «Arma una pieza de 40 gramos que sea de 18 quilates.» (30 g de oro y 10 g de cobre.)

## 4. La predicción de cada idea (algo que el juego no mostró)

| # | Pregunta | Correcta | Distractores (error y valor) |
| --- | --- | --- | --- |
| 1 | A 10 kg de una mezcla que sale a S/ 30 el kilo se le agregan 5 kg de café de S/ 42: ¿a cuánto sale el kilo? | S/ 34 | S/ 36 (promedio simple, AR15), S/ 72 (suma los precios, MZ-SUMA), S/ 42 (toma el precio de lo último, MZ-UNO) |
| 2 | 10 kg de almíbar al 20 % de azúcar hierven hasta quedar 8 kg; solo se va agua: ¿qué concentración queda? | 25 % | 20 % (no cambia, MZ-IGUAL), 16 % (baja como el peso, MZ-PROP), 40 % (suma el 20 % que se perdió, MZ-SUMA) |
| 3 | 30 kg de mezcla a S/ 12 con quinua de S/ 8 y de S/ 14: ¿cuántos kilos de la de S/ 8? | 10 kg | 20 kg (aspa al revés, MZ-ASPA), 15 kg (mitad y mitad, AR15), 4 kg (la distancia como kilos, MZ-DIST) |
| 4 | De 20 L al 40 % se saca la mitad y se completa con agua, dos veces: ¿qué concentración queda? | 10 % | 0 % (resta 20 dos veces, MZ-RESTA), 20 % (una sola vez, AT-CUAL), 40 % (el total volvió, MZ-IGUAL) |
| 5 | 12 L de zumo a S/ 10 el litro más 3 L de agua que no cuesta: ¿a cuánto sale el litro? | S/ 8 | S/ 10 (el agua no cuesta, MZ-GRATIS), S/ 5 (promedia con 0, AR15), S/ 7,50 (baja 25 %, MZ-PROP) |
| 6 | Un anillo de 18 quilates pesa 8 g: ¿cuántos gramos de oro puro tiene? | 6 g | 1,44 g (18 % de 8, MZ-K100), 2 g (da el otro metal, AT-CUAL), 8 g (todo es oro, MZ-TODO) |

La 1 trata una mezcla ya hecha como un ingrediente (el juego, dos sacos); la 2 quita agua (el juego, la agrega); la 3
diseña con un total que no está en la grilla; la 4 repite la operación (el juego, una vez); la 5 mezcla con algo que no
cuesta (el juego, la ganancia); la 6 va de quilates a gramos (el juego, de gramos a quilates).

## 5. Lo que dice cada regla y adónde llega «Ahora tú»

1. Pm = (C₁ × P₁ + C₂ × P₂) ÷ (C₁ + C₂). «Ahora tú»: dos ingredientes; tres ingredientes en una razón dada; el precio de
   un ingrediente desde el precio medio (examen).
2. concentración = parte pura ÷ total × 100; con agua o al evaporar, lo puro no cambia. «Ahora tú»: agregar agua o
   evaporar; juntar dos mezclas; cuánta agua o cuánto puro agregar para una meta (San Marcos 2025-I).
3. C₁ ÷ C₂ = (P₂ − Pm) ÷ (Pm − P₁). «Ahora tú»: kilos de uno dados los del otro; total fijo con concentraciones; dos
   líquidos en razón dada más agua (San Marcos 2023-I).
4. Tras sacar la fracción f y completar con agua: concentración × (1 − f); dos veces, × (1 − f) × (1 − f). «Ahora tú»:
   una vez; dos veces; los litros puros que quedan tras dos retiros distintos (examen).
5. Costo por kilo = costo total ÷ kilos que se venden; Pv = costo × (1 + p/100); si la ganancia es de la venta, Pv = costo
   ÷ (1 − p/100). «Ahora tú»: precio medio con ganancia; con agua gratis o merma; ganancia sobre la venta, y los litros
   de agua para ganar tanto (San Marcos 2023-II y 2024-II).
6. L = metal fino ÷ peso total; K = 24 × L; al fundir, ley media ponderada; el cobre tiene ley 0. «Ahora tú»: quilates,
   ley y gramos; fundir dos aleaciones; cuánto cobre u oro agregar, con una ley dada por su impureza (San Marcos 2023-I).

## 6. Tabla de letras (`def.letras`)

C₁, C₂ la cantidad de cada ingrediente (kilos, litros o gramos) · P₁, P₂ el precio de cada ingrediente por kilo o por
litro · Pm el precio medio · Pv el precio de venta · G la ganancia · L la ley · K los quilates · x la cantidad que se busca.
La concentración va en palabras («concentración = parte pura ÷ total × 100») y con su «%»: no lleva letra. «×» y «÷»,
nunca «·».

La investigación previa usaba m, s, c, V, v, ρ, φ, γ, j, Σ, f, n, e, p_j, p_m, C, G, λ, g, μ, P_v, P_l, d, L y K: demasiadas
para 5.º, y con choques que ella misma anota (c y C, g y gramo). Aquí bastan las de los libros de academia (C, P, Pm, L,
K), y Pv y G son las mismas de Tanto por ciento.

## 7. Mapa de colores por magnitud (§5b)

Naranja: la cantidad de cada ingrediente (C₁, C₂: kilos, litros, gramos). Turquesa: lo que vale cada unidad (el precio,
la concentración, la ley, los quilates, la fracción que queda). Violeta: lo que se pide y su resultado, solo al resolver
en las figuras. Tinta: lo que aporta cada ingrediente (soles, litros puros, gramos de oro) y el agua. Sin verde ni
carmín. Es el mismo reparto de Tanto por ciento (la base naranja, el porcentaje turquesa).

## 8. Práctica

- Nueva `mezclas-y-aleaciones`: un generador con `TIPOS_POR_IDEA` (dos tipos por idea, 12), `casos.json` verificado aparte
  y `papel.json` con Datos.
- `mezclas` (escena, con grados alcohólicos) pasa a «Más mesas del tema» (`"rehacer": true`). Sigue sirviendo a ari-21 y
  ari-22 de la prueba del curso.
- `porcentajes-planteo` (compartida) pasa a «Más mesas del tema» también en esta unidad (se agrega a su `"rehacer"`).

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. La SBS publica cada día el «tipo de cambio promedio ponderado» del dólar (su portal de estadísticas): un promedio en
   que no todos los precios pesan igual. La metodología exacta no se pudo leer: se dice con cautela.
2. La leche evaporada es leche a la que se le quitó agua: la norma del Codex (CXS 281-1971) le pide al menos 25 % de
   sólidos de leche; la leche fresca tiene unos 12,5 %.
3. El «cuadrado de Pearson» con que se arman las raciones del ganado es el aspa: maíz con unos 8 % de proteína y torta de
   soya con unos 44 % (guías de extensión; SEA de la Universidad de Puerto Rico, 2022).
4. Las diluciones en serie de un laboratorio: cada paso deja la décima parte (OpenStax, Microbiology, 9.1). De memoria;
   no se abrió la página: va con cautela.
5. Cerca de un tercio de los alimentos que se producen se pierde o se desperdicia (FAO, 2011). De memoria; cifra muy
   citada.
6. La medalla de oro de Tokio 2020 pesa unos 556 g y lleva algo más de 6 g de oro sobre plata pura (olympics.com).

Ninguno está en otra unidad (buscado en `contenido/`): la apertura de Materia y energía usa el agua de mar que se seca,
por eso la idea 2 no usa la sal del mar.

## 10. Riesgos de orden con otras unidades

- Tanto por ciento, idea 5 («Porcentaje de grupos juntos»), ya enseñó a ponderar porcentajes con alumnos: aquí no se
  repite el aula; la idea 2 parte de lo puro que se conserva al agregar o quitar agua, que allá no está.
- Interés y descuento (la anterior en la rama, todavía sin rehacer) no se usa ni se adelanta.
- Química (soluciones, molaridad) no se adelanta: solo porcentajes en masa o en volumen, con volúmenes que se suman.
- Estadística (media ponderada) no se adelanta: no se usa la palabra «media ponderada» como tema, solo «pesa más».

## 11. Decisiones tomadas (Gerson revisa después)

1. **Sin alcohol.** La idea «Grados: litros de alcohol puro» sale; su matemática queda en `concentracion` con refrescos,
   néctar, almíbar y salmuera. El glosario dice que un examen puede escribir la concentración en grados («40° es 40 %»),
   sin nombrar bebidas. Descartado: alcohol de botiquín (las reglas de la etapa piden evitar el tema entero). El tema
   del catálogo «Mezclas alcohólicas» pasa a «Concentración de una mezcla». **Aviso:** los ítems ari-22 (formas A y B) de
   la prueba del curso siguen diciendo «alcohol de 60° de farmacia»; no los toqué (están publicados y usan el motor de la
   escena vieja).
2. **Seis ideas, tres nuevas.** Entran `concentracion`, `retirar-reponer` y `venta` por lo que pregunta San Marcos (seis
   de ocho preguntas). Descartado: las seis de la investigación tal cual (su idea 3 sumaba inventarios y sistemas con
   tres entradas; densidad, m/v y fracción en volumen quedan fuera: no hay pregunta de examen en los datos).
3. **El aspa va tercera, después del precio medio y de la concentración,** para usarla con las dos magnitudes, y se
   presenta como balance (lo que le falta a uno lo pone lo que le sobra al otro), no como diagonales de memoria.
4. **Volúmenes que se suman.** Los ejercicios en litros dicen «refresco», «néctar» o «zumo» y suman litros; no se entra
   a la contracción de volumen (química).
5. **Avance:** bloque propio en `nucleo/avance.js` (marcas `prediccionMZ` y `estudiadaMZ`): `precio-medio`, `aspa` y
   `quilates` cambian su Predice; quien terminó las cuatro de antes conserva «Ya la estudié».
6. **Códigos:** AR15 (parcial en mezclas, por transferencia), AT-CUAL y los nuevos `MZ-*` como hipótesis (`MZ-SUMA`: suma
   precios o porcentajes; `MZ-UNO`: toma el valor de un solo ingrediente; `MZ-IGUAL`: cree que no cambia; `MZ-PROP`: baja
   o sube el valor en la proporción de la cantidad; `MZ-ASPA`: aspa al revés; `MZ-DIST`: la distancia como cantidad;
   `MZ-RESTA`: resta siempre lo mismo en cada retiro; `MZ-GRATIS`: no cuenta lo que no cuesta; `MZ-BASE`: ganancia sobre
   la otra base; `MZ-K100`: quilates como porcentaje; `MZ-TODO`: toda la pieza es fino; `MZ-IMPUREZA`: la impureza como
   ley), anotados en el catálogo de errores. Los M01 a M22 de la investigación son casi todos hipótesis suyas; M01 a M05
   (documentados en Taiwán y México) inspiran `MZ-IGUAL` y `MZ-PROP`, pero no se citan como documentados aquí.
7. **Sin laboratorio propio:** cada idea aporta su juego; las tres mesas de antes usaban verde junto a naranja y grados
   alcohólicos.
8. **Prueba del curso:** dos ítems a la reserva (mz-01, concentración al evaporar; mz-02, kilos por el aspa), con su
   verificador en `catalogo/pruebas/verificar.js`. Las formas ya tienen 10 pares.
9. **Skills:** por presupuesto de contexto de un solo agente no cargué los skills de dibujo y redacción; apliqué sus
   reglas tal como están en el molde y en las lecciones. El redactor y el auditor del cierre sí deben cargarlos.

10. **(Constructor que retomó, decidido por la sesión.)** El «%» va pegado a su número con espacio duro en toda la unidad,
    como en Tanto por ciento (antes solo en lo generado por `pct`). La entrada «ganancia» sale del glosario de la unidad:
    ya la define Tanto por ciento y el lector la marca sola (`npm run catalogo` avisaba del doble). Idea 5 queda con dos
    términos nuevos (costo por unidad, merma).
11. **(Ídem.)** Ítems de la prueba: mz-01 A pasa a 40 kg al 18 % que quedan en 30 kg (24 %) y mz-02 A a 36 kg (12 kg),
    porque con los números de antes daban las mismas respuestas y distractores que las Predice de las ideas 2 y 3.
    Ejemplo «La ley media de dos platas»: 80 g y 20 g (ley 0,920), porque con 60 g y 40 g el promedio simple (0,875)
    quedaba a menos del 2 % de la correcta (0,890).

## Estado al parar (10 dic)

Se paró por créditos al final de la fase 5. La unidad carga y `npm run -s catalogo` arma sin error.

**Hecho**
- Fases 1 a 4: las seis ideas completas (Lee, Juega con misión, Predice, Mira, regla, «En el mundo», «Así se resuelve»,
  «Ahora tú» con tres tipos) y sus 15 ejemplos cada una (90), glosario (19 términos), `letras`, `estado: 'completa'`.
  El validador con `calidad: 2` simulada y 200 semillas salía limpio salvo una falta: `texto-crudo` «1 quilates» en la
  idea 6 («Ahora tú» y «Así se resuelve», tipo agregar, cuando la distancia es 1 quilate).
- Pieza `arit-mezcla` (sin su `.test.js`). Capturas miradas solo de la idea 1.
- Ficha del catálogo: tema «Mezclas alcohólicas» → «Concentración de una mezcla» y `requiere` → `aritmetica.porcentajes`.
- Práctica `plantillas/mezclas-y-aleaciones/`: generador (12 tipos, dos por idea), `casos.json` (12 de 12 verificados
  aparte con fracciones), `papel.json` y prueba. La prueba tiene 1 falla que es de la prueba: exige 4 alternativas y el
  generador da 4 o 5 (cambiar a «4 o 5» y comparar los textos únicos con `alternativas.length`).

**Falta** (un lote de ediciones falló entero en su primer paso y no se aplicó nada de él)
1. Idea 6: `qt` en singular con 1 y descartar en `casoAgr` los casos con distancia de 1 quilate.
2. Ficha: `"plantillas": ["mezclas-y-aleaciones", "mezclas", "porcentajes-planteo"]`; `"rehacer": true` en
   `plantillas/mezclas/plantilla.json`; sumar la unidad al `rehacer` de `plantillas/porcentajes-planteo/plantilla.json`.
3. Avance: bloque en `REHECHAS_E6` de `nucleo/avance.js` (`prediccionMZ`, `estudiadaMZ`; cambian `precio-medio`, `aspa`,
   `quilates`; antes `precio-medio`, `aspa`, `alcohol`, `quilates`) y su prueba en `nucleo/avance.test.js`.
4. Ítems mz-01 (concentración al evaporar) y mz-02 (kilos por el aspa) en la reserva de `catalogo/pruebas/aritmetica.json`,
   con sus errores y su verificador en `catalogo/pruebas/verificar.js`.
5. Pruebas propias: `contenido/teoria/aritmetica/mezclas-y-aleaciones.test.js` (rehacer cuentas de «Ahora tú» desde `_q`,
   distractores, fugas de forma, misión única) y `nucleo/kit/piezas/arit-mezcla.test.js` (encuadre y rótulos con
   `rm-pruebas.js`). No se corrieron `teoria.test.js`, `ecuaciones-ancho.js` ni `papel-reglas.js` con la unidad completa.
6. Sección «Mezclas y aleaciones (10 dic)» en `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (códigos MZ-*).
7. Capturas de las ideas 2 a 6 y de los ejemplos; redactor, lector en frío y auditor.

**Cómo retomar:** `node /tmp/.../scratchpad/aritmetica/validar.js 200 cat` simula `calidad: 2` (el script es corto: carga
la unidad, le pone `calidad: 2` y llama a `Teoria.problemas`). Los hechos de «En el mundo» 4 y 5 (OpenStax, FAO) van de
memoria; el 1 (SBS) solo afirma el nombre de la publicación.
