# Propuesta de ideas: «Problemas de razonamiento numérico» (`aritmetica.razonamiento-numerico`)

Etapa 11 del plan de calidad, rama «Números y operaciones» de Aritmética, la novena y última unidad, después de
«Sucesiones y series numéricas» (calidad 2) · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`)
· 1 dic 2026

Gerson delegó el criterio: esta propuesta ya se ejecutó (es el guion de la unidad) y él la revisa después. La última
sección no pregunta: dice qué se decidió, por qué y qué se descartó. **No hay ningún conflicto crítico.**

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4, 4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, reglas-validador y el encargo delegado con sus 19
lecciones), las decisiones de las etapas 2 a 9, la propuesta de Aritmética de la Etapa 10 (sus títulos), la unidad
recién cerrada de razonamiento matemático `planteo-de-ecuaciones` (calidad 2: mapa, idea 1 en código, cierre, propuesta
y su pieza `rm-enunciado`) para no repetir sus tipos ni sus objetos, la teoría de antes (v0.2.0, seis ideas, entera), su
ficha en `catalogo/cursos/aritmetica.json`, su plantilla (`razonamiento-numerico`, escena con motor), la investigación de
ChatGPT (`docs/investigacion/etapa11/aritmetica.razonamiento-numerico.md` y su versión breve, por secciones), los errores
de `docs/investigacion/encargo-3/B-errores-aritmetica.md` (ficha 19) y de
`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (RM1 a RM6 y las actualizaciones del 1 dic),
`docs/temario-completo.md` §19 y `docs/datos/admision-unmsm.csv`.

## Qué se pregunta en los exámenes

- **CEPRE-UNI** pone la unidad en su sílabo (semana 20): falsa suposición, método regresivo y aplicaciones de
  razonamiento numérico (investigación, [F2]). El banco de academia del repo trae unas 34 fichas: criptoaritmética 16,
  método regresivo 10, móviles 4 y edades 4 (`docs/temario-completo.md` §19). Se usan para saber qué se pregunta; no se
  copia nada.
- **San Marcos** (2019-I a 2027-I, `docs/datos/admision-unmsm.csv`): la falsa suposición con puntaje y descuento
  (2027-I, p. 28; la propuesta de Planteo de ecuaciones la mandó aquí), una suma de precios escrita con letras (2021,
  p. 30) y varias preguntas de «qué datos bastan» (en `razonamiento-matematico.tablas-graficos-y-suficiencia`, con el
  formato I/II). Edades y móviles salen con la unidad, pero ya los enseña Planteo de ecuaciones.
- La muestra no permite decir qué tipo es el más frecuente; el orden de las ideas responde a dependencias.

## 0. Diagnóstico de la teoría de antes contra el contrato

Seis ideas (`falsa-suposicion`, `regresivo`, `edades`, `moviles`, `criptoaritmetica`, `suficiencia`), tres mesas,
trece términos.

1. **Punto 1:** ninguna primera pantalla tiene un objeto: tiras, tablas y una recta.
2. **Puntos 2, 3, 12 y 13:** sin `mision`, `leyenda`, `aprendizaje`, `actividad`, `pregunta`, `datos` ni ejemplos
   (0 de 90); glosario sin `simple` ni tres ejemplos.
3. **Choque con Planteo de ecuaciones** (Etapa 10): sus ideas `edades` y `moviles` son las mismas de allá.
4. **Lo previo delata:** el glosario traía «12 entradas de S/ 5 darían 60; faltan 21 y cada canje suma 3: 7 de S/ 8»,
   la cuenta del juego.
5. **Colores:** la incógnita en naranja y el total en verde, junto al naranja (el par que el molde prohíbe).

## 1. Las ideas, en orden

**Seis** (el tope). Hilo: **un método de razonamiento numérico es una relación que se puede comprobar, no un truco**.
Conservan su `id` con otra Predice `falsa-suposicion`, `regresivo`, `criptoaritmetica` y `suficiencia`; salen `edades` y
`moviles`; entran `puntaje` y `rondas`.

| # | `id` | Título (≤ 6) | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `falsa-suposicion` | Suponer todos iguales y corregir | Supongo todos del primer tipo; lo que falta para el total, dividido entre lo que suma cada canje, da cuántos son del segundo tipo. |
| 2 | `puntaje` | Cuando el error resta puntos | Si una incorrecta resta, pasar de correcta a incorrecta cuesta lo que daba más lo que quita; lo que se perdió entre eso da las incorrectas. |
| 3 | `regresivo` | Deshacer desde el final | Para volver al inicio se empieza por el final y se deshace cada paso con su operación contraria, del último al primero. |
| 4 | `rondas` | Rondas con el total fijo | Si en cada ronda nadie trae ni se lleva nada, el total no cambia; hacia atrás, el que duplicó vuelve a la mitad y el que pagó recupera lo pagado. |
| 5 | `criptoaritmetica` | Cada letra es una cifra | Cada letra es una cifra con su valor de posición (AB = 10 × A + B); se escribe así y se resuelve columna por columna con sus llevadas. |
| 6 | `suficiencia` | ¿Alcanza para una sola respuesta? | Para decir que faltan datos basta mostrar dos casos que cumplen todo y responden distinto; para decir que alcanzan, hay que ver que solo uno cumple. |

`pregunta` de cada idea: 1. «¿Cuántos hay de cada tipo si sé cuántos son y cuánto suman?» · 2. «¿Cuánto cambia el
puntaje si una correcta pasa a incorrecta?» · 3. «¿Cómo vuelvo al inicio si conozco el final?» · 4. «¿Qué tenía cada uno
antes de las rondas?» · 5. «¿Qué cifra esconde cada letra de una suma?» · 6. «¿Cómo sé si los datos alcanzan para una
sola respuesta?».

`requiere`: `aritmetica.cuatro-operaciones` (como antes). El valor posicional de la idea 5 viene de Numeración
(`aritmetica.numeracion`, que Las cuatro operaciones ya pide); va como dato en cada ejercicio.

## 2. Objeto de la primera pantalla (pieza nueva `arit-razona`, dibujos de prueba)

1. El corral de la abuela con gallinas y cuyes (escena `corral`; también monedas, boletos, motos y mototaxis).
2. La hoja de respuestas de un simulacro con ✓, ✗ y casillas en blanco (escena `cartilla`).
3. El monedero de Rosa, momento por momento, con lo que pasó entre uno y otro (escena `cadena`).
4. La tabla de las partidas de canicas de dos o tres amigos, con la columna del total (escena `rondas`).
5. La pizarra con una suma escrita con letras, en columnas (escena `pizarra`).
6. La alcancía (un chanchito) con sus monedas de S/ 2 y S/ 5 (escena `alcancia`).

Ninguno repite los de Planteo de ecuaciones (tanque, bancas, cuadro de edades, carretera, estante).

## 3. Misión de «Juega» (el motor la comprueba)

1. «Haz que los 12 animales tengan 34 patas en total.» (5 cuyes; una sola manera.)
2. «Haz que el puntaje llegue a 55.» (20 preguntas, +4 y −1: 5 incorrectas.)
3. «Haz que al final del día le queden S/ 20.» (× 2, − 7, × 2, − 10 desde S/ 11.)
4. «Haz que al final los dos tengan 12 canicas.» (Ana empieza con 15.)
5. «Haz que AB + BA dé 121.» (A + B = 11: varias maneras, a propósito; la Predice pregunta otra suma.)
6. «Junta S/ 31 con 11 monedas.» (3 de S/ 5 y 8 de S/ 2; una sola manera.)

## 4. La predicción de cada idea (algo que el juego no mostró)

| # | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | 20 animales, 56 patas: ¿cuántos cuyes? | 8 | 12 (RN-OTRO), 4 (RN-CANJE), 14 (RN-UNTIPO) |
| 2 | 30 preguntas, todas respondidas, +4 y −1, 60 puntos: ¿cuántas mal? | 12 | 15 (RN-CANJE), 20 (RN-RESTA), 18 (RN-OTRO) |
| 3 | Le dieron otro tanto, pagó S/ 6 y le quedaron S/ 20: ¿cuánto tenía? | S/ 13 | S/ 7 (RN-SIGN), S/ 16 (RN-ORD), S/ 52 (RN-INVOP) |
| 4 | Pierde Ana, luego Beto; al final 20 y 20: ¿con cuántas empezó Ana? | 25 | 15 (RN-OTRO), 10 (RN-UNPASO), 20 (RN-CONS) |
| 5 | AB + BA = 132: ¿cuánto vale A + B? | 12 | 2 (RN-LLEVADA), 66 (RN-IGUALES), 6 (RN-TODO) |
| 6 | S/ 23 en monedas de S/ 2 y S/ 5: ¿cuántas de S/ 5? | faltan datos: 1 o 3 | 1 y 3 (RN-UNICA), «no se puede juntar» (RN-PAR) |

## 5. Lo que dice cada regla y adónde llega «Ahora tú»

1. x = (T − N × a) ÷ (b − a); vale si cada objeto es de uno de dos tipos con valores distintos. «Ahora tú»: piden el
   tipo caro, el barato (suponer al revés) y, a nivel de examen, «las patas son E más que el doble de las cabezas».
2. x = (N × p − P) ÷ (p + q), con N las respondidas; las en blanco no suman ni restan. «Ahora tú»: incorrectas,
   correctas, con preguntas en blanco y el jornal con multa.
3. Del último paso al primero, cada uno con su contraria; «le dieron el doble de lo que tenía» multiplica por 3. «Ahora
   tú»: cadenas de 2 a 4 pasos, piensa un número y el «doble de lo que tenía».
4. El total es el mismo en cada fila; hacia atrás, el que ganó vuelve a la mitad y el que pagó recupera lo pagado.
   «Ahora tú»: dos y tres jugadores, se pide a uno o el total.
5. AB = 10 × A + B; columna por columna, con llevadas; letras distintas, cifras distintas. «Ahora tú»: AB + BA,
   A + AA + AAA, AAA + BBB.
6. Dos casos que cumplen todo y responden distinto prueban que faltan datos; uno solo, que alcanzan. «Ahora tú»: cuántas
   maneras de pagar, qué dato hace falta, cuántos números AB cumplen una suma.

## 6. Tabla de letras (`def.letras`)

x lo que se busca · N cuántos objetos hay · T cuánto suman · a, b lo que vale uno de cada tipo · p los puntos de una
correcta · q lo que descuenta una incorrecta · P el puntaje · F lo que se tiene al final. A, B, C de la
criptoaritmética son cifras (se dice en cada ejercicio). Notación de aritmética: «×» y «÷», nunca «·».

## 7. Mapa de colores por magnitud (§5b)

Naranja: el primer tipo y su valor a (gallina, moneda menor, correcta y p, letra A, Ana) y lo que se sabe al final (F).
Turquesa: el segundo tipo y su valor b (cuy, moneda mayor, incorrecta y q, letra B, Beto) y las operaciones del
monedero. Violeta: x y lo que se halla, solo al resolver. Carmín: el total que suman, T y P (solo en el texto y las
ecuaciones; no hay ángulos en la unidad). Tinta: N, los totales de la tabla de canicas, la tercera letra. Sin verde (no
va junto al naranja). Las figuras de la pieza no usan carmín ni verde.

## 8. Práctica

- Existía `razonamiento-numerico` (escena con motor de la teoría vieja): pasa a «Más mesas del tema» con `"rehacer"`.
- Nueva `razonamiento-numerico-ideas`, un generador con `TIPOS_POR_IDEA` (tres tipos por idea), `casos.json` verificado
  aparte y `papel.json` con datos.

## 9. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Factores de Atwater: unas 4 kcal por gramo de azúcar y 9 por gramo de grasa (FAO 2003): cada gramo cambiado suma 5.
2. San Marcos da 20 puntos por correcta y quita 1,125 por incorrecta (OCA-UNMSM, recogido por Andina y La República).
3. «Deshacer» (Ctrl + Z) deshace primero lo último que se hizo (ayuda de Microsoft Word).
4. La partida doble: cada movimiento sale de una cuenta y entra en otra, y el debe suma lo mismo que el haber.
5. Sumar un número de dos cifras con su reverso da un múltiplo de 11; el 196 no llega a capicúa (números de Lychrel).
6. La identificación por ADN usa 20 marcadores (núcleo CODIS del FBI desde 2017): con pocos, dos personas coinciden.

## 10. Riesgos de orden con otras unidades

- Planteo de ecuaciones (RM) tiene edades, móviles, fracción del resto, repartos, trabajo y compras: aquí no entran.
- Las cuatro operaciones tiene cifras ocultas con números y el reverso en la resta: aquí la criptoaritmética va con
  letras (decisión de la Etapa 4) y sin restas con reverso.
- Tablas, gráficos y suficiencia (RM) tiene el formato I/II del examen: aquí solo la idea de fondo (dos casos).

## 11. Decisiones tomadas (Gerson revisa después)

1. **Salen `edades` y `moviles`** (ya están en Planteo de ecuaciones, Etapa 10). Descartado: repetirlos con otro objeto.
2. **Entran `puntaje` (falsa suposición con descuento, el tipo de San Marcos 2027-I p. 28) y `rondas` (método regresivo
   con el total fijo, el tipo de «el que pierde duplica»)**. Descartado: las seis ideas de ChatGPT (entender antes de
   operar, fracción con un todo, comparar por unidad, resto, promedio, reconstruir): cuatro son de otras unidades
   (fracciones, proporcionalidad, división entera, mezclas) y las otras dos ya están aquí.
3. **Criptoaritmética solo con sumas de letras** (AB + BA, A + AA + AAA, AAA + BBB, columnas con llevadas). Descartado:
   restas con reverso (son de Las cuatro operaciones).
4. **Suficiencia sin el formato I/II del examen** (es de Tablas, gráficos y suficiencia): aquí la regla de los dos
   casos. Descartado: repetir el formato.
5. **Sin laboratorio propio**: cada idea aporta su juego. Las tres mesas de antes (canje, persecución, edades) se van
   con sus ideas. Descartado: mantener mesas de ideas que ya no están.
6. **Avance:** la unidad entra en `REHECHAS_E6` (marcas `prediccionRN` y `estudiadaRN`): las cuatro predicciones que
   cambiaron se vuelven a preguntar y quien terminó las seis de antes conserva «Ya la estudié».
7. **Códigos RN-*** nuevos, todos hipótesis salvo RN-CLAVE y RN-TODO (documentados por Minedu-UMC, transferencia),
   en `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, sección «Razonamiento numérico (1 dic)».
8. **Temas del catálogo:** «Falsa suposición», «Puntaje con respuestas que restan», «Método regresivo», «Juegos con el
   total fijo», «Criptoaritmética» y «Suficiencia de datos». Salen «Móviles», «Edades» (Planteo de ecuaciones) y
   «Distribuciones numéricas» (Arreglos numéricos).
9. **T y P en carmín** (nota de la sesión, 1 dic: «T y N aparecen en la fórmula pero el texto nunca dice qué son»). La
   regla dice cada letra en palabras y T y P llevan color, el mismo en el número que las reemplaza. **N queda en tinta**:
   la paleta no tiene un sexto color que no choque (el verde junto al naranja cae a 0,010 en protanopía; molde §5b).
   Descartado: verde para N.
10. **Prueba del curso:** ari-43 (puntaje con respuestas que restan) y ari-44 (AB + BA) a la reserva, con sus
    verificadores en `catalogo/pruebas/verificar.js`; ari-27 y ari-28 (de la escena vieja) siguen en la reserva.

## 12. Fases 2 a 5 (1 dic): lo que se hizo

- **Pieza nueva `arit-razona`** (dibujos de prueba): corral (gallina, cuy, moneda, boleto, moto y mototaxi), hoja de
  respuestas, monedero en cadena (con la vuelta), tabla de partidas de canicas, pizarra en columnas y alcancía. Prueba
  numérica de encuadre y rótulos en todas las figuras de la unidad (`nucleo/kit/piezas/arit-razona.test.js`). El cuy se
  rehízo con cuerpo compacto, cabeza grande y dos orejas redondas, sin cola (nota de la sesión).
- **Seis ideas** con sus ocho momentos, 15 ejemplos cada una (letra correcta del nivel 3 repartida A–E en cada idea) y
  dos a tres términos de glosario por idea («valor posicional» vuelve a este glosario: lo pide «reverso» de Las cuatro
  operaciones). Cuentas de los 90 ejemplos rehechas por fuerza bruta en `scratchpad e11/aritmetica/cuentas.py` y
  `rondas.py`, y también al cargar el archivo.
- **Prueba propia** (`contenido/teoria/aritmetica/razonamiento-numerico.test.js`): lee el texto de 400 semillas de
  «Ahora tú» y 200 de «Así se resuelve» y busca por fuerza bruta todo lo que cumple; una sola respuesta, la correcta, y
  ningún distractor con su valor. Además: predicciones, misiones, colores por letra, sin repetir casos, precios ≤ S/ 400
  y el validador con `calidad: 2` simulada en 200 semillas (0 hallazgos).
- **Práctica `razonamiento-numerico-ideas`**: tres tipos por idea, 18 casos verificados aparte (`casos.py`), papel de 8
  problemas con Datos. La escena vieja `razonamiento-numerico` pasa a «Más mesas del tema» (`rehacer`).
- **Avance:** `REHECHAS_E6` con `prediccionRN` y `estudiadaRN`, con su prueba en `nucleo/avance.test.js`.
- **Ecuaciones a 390 px:** `herramientas/ecuaciones-ancho.js` sin hallazgos (la cuenta de la falsa suposición va como
  fracción para que «x =» no quede sola).
- **Sin `calidad: 2`** (lo pone el cierre).

## Cierre (1 dic, auditor)

Auditoría en `rutinas/auditoria/aritmetica.razonamiento-numerico.md` y lector en frío en
`rutinas/frio/aritmetica.razonamiento-numerico.md`. Decidido por la sesión, Gerson revisa después: los Datos de falsa
suposición, puntaje y canicas ya no traen la fórmula del método (queda en La regla y en «Así se resuelve»), porque el
lector en frío mostró que así el ejercicio se reducía a reemplazar. El cuy y el monedero siguen como dibujos de prueba.
San Marcos (+20, −1,125) queda verificado con el reglamento 2026-I; falta abrir el prospecto 2027-I.
