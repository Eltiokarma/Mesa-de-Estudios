# Propuesta de ideas: «Frecuencia de sucesos» (`razonamiento-matematico.frecuencia-de-sucesos`)

10 dic 2026 · Etapa 15 del plan de calidad, rama «Tiempo y datos» de razonamiento matemático (con `calidad: 2`
simulada en las pruebas, no escrita en el archivo) · encargo con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md` y reglas comunes de la
etapa). Gerson delegó el criterio: esta propuesta ya está aplicada en la unidad. Las dudas van al final, en «Decisiones
tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/teoria.md` (4e a 4k y §5),
`docs/metodo/unidad/` (LEEME, 1-ideas, 2-ejemplos, 3-practica, etapa-delegada, lecciones-e10-e11, reglas-validador), la
propuesta de la unidad anterior de la rama (`docs/etapa14/propuesta-razonamiento-matematico.md`, títulos y una idea por
sección), la unidad modelo (Relojes y calendarios: mapa, la idea 1 en código, sus ejemplos, su cierre, la pieza
`rm-cronos` y sus pruebas, y el generador `rm-cronos-ideas`), la teoría de antes de esta unidad (v0.2.0, tres ideas,
entera), su ficha en `catalogo/cursos/razonamiento-matematico.json`, sus dos plantillas (`traslados-sucesos`, escena
compartida; `rm-ciclos`, generador compartido), el par `rm-19` de la prueba del curso, las preguntas de San Marcos de la
unidad en `docs/datos/admision-unmsm.csv` y la investigación de ChatGPT
(`docs/investigacion/etapa15/razonamiento-matematico.frecuencia-de-sucesos.md`, por verificar). Revisadas para no
repetir: Relojes y calendarios (dejó fuera las campanadas, que viven aquí), MCD y MCM de Aritmética (idea
`mcm-coinciden`: aquí el MCM se arma con listas de múltiplos y se usa para contar coincidencias en un tramo) y Cortes,
pesadas y balanzas (cortes y estacas: intervalos en el espacio; aquí, en el tiempo).

## Qué se pregunta en San Marcos (2019-I a 2027-I)

La unidad tiene 16 filas en `docs/datos/admision-unmsm.csv`.

| Qué piden | Idea |
| --- | --- |
| Pastillas y frecuencias: duración de un tratamiento, fecha y hora en que termina, dos tipos de pastillas | 2 |
| Campanadas e intervalos entre toques | 1 |
| Sucesos periódicos: qué elemento de una lista que se repite está activo, ciclos con duraciones distintas | 4 |
| Coincidencias de dos o tres sucesos (MCM), y cuántas veces coinciden en un tramo | 3 |

## 0. Diagnóstico de la teoría de antes contra el contrato

Tres ideas (tomas cada T horas, turnos con el MCM, sumar las campanadas del día), sin Lee, sin misión, sin leyenda, sin
«Así se resuelve», sin ejemplos, sin Datos, sin «En el mundo» y con un glosario sin `simple`. La primera pantalla era
una recta numérica (diagrama, no objeto). La idea 3 (1 + 2 + … + 12) es una suma de sucesiones, no un conteo de
intervalos. Faltaban los dos tipos que más salen: el tiempo de una tanda de campanadas (intervalos, no toques) y los
ciclos con etapas de distinta duración.

## 1. Las ideas, en orden

**Cuatro.** Hilo: **se cuentan los sucesos, pero el tiempo corre en los intervalos**. Conservan su `id` con otra
Predice `tomas-cada-t` y `turnos-mcm`; entran `toques-e-intervalos` y `ciclos-y-residuo`; sale `campanadas-del-dia`.

1. `toques-e-intervalos` «Entre toque y toque» · la campana del colegio con sus toques sobre la tira del tiempo ·
   misión: que del primer toque al último pasen 15 s (6 toques, uno cada 3 s) · Predice: el reloj tarda 6 s en dar 4
   campanadas, ¿cuánto en dar 8? → 14 s (12 s, 16 s, 10,5 s).
2. `tomas-cada-t` «La primera toma también cuenta» · el blíster de pastillas y la tira de un día · misión: 5 tomas en
   24 h (cada 6 h) · Predice: 2 pastillas cada 8 h durante 3 días, de la primera toma a la última → 20 pastillas (18,
   10, 19).
3. `turnos-mcm` «Volver a coincidir» · dos altavoces de la feria (o dos rutas de combi) en dos tiras · misión: que
   vuelvan a sonar juntos a los 20 min (B cada 5 o cada 10) · Predice: uno cada 6 min y otro cada 8, juntos a las 9:00;
   ¿cuántas veces suenan juntos de 9:00 a 11:00, contando las dos puntas? → 6 (5, 3, 15).
4. `ciclos-y-residuo` «Vueltas completas y lo que sobra» · la radio del colegio: música 10 min, avisos 3 y noticias 5,
   en ciclo · misión: el minuto en que empiezan las noticias por tercera vez (49) · Predice: el ciclo arranca a las
   8:00, ¿qué suena a las 10:14? → música (avisos, noticias).

Ninguna idea usa algo de una posterior: 2 usa «intervalo» de 1; 3 usa el «uno más» de 2 para contar coincidencias; 4
usa la división con residuo, que el glosario del curso ya tiene (Relojes y calendarios).

## 2. Objeto de la primera pantalla

Una pieza nueva, `rm-sucesos` (dibujos de prueba, `data-prueba`): la tira del tiempo con el objeto dibujado en cada
suceso (campana, pastilla, altavoz, combi, foco, gota) y los intervalos marcados entre ellos; y la tira de un ciclo
con sus etapas (radio, semáforo dicho en palabras, lavadora). Lo que se pide va con «?», y cuando lo pedido es cuántos
sucesos hay, la tira se corta con «…» para que no se puedan contar.

## 3. Misión de «Juega»

Una por idea, con un solo caso que la cumple (salvo la 3, que tiene dos: B cada 5 y B cada 10) y que no es el de la
predicción ni el de ningún ejemplo.

## 4. La predicción de cada idea

Cada una pregunta algo que el juego no mostró: el juego 1 enseña que hay un intervalo menos que toques y Predice pide
pasar de una tanda a otra (la trampa de la regla de tres); el juego 2 cuenta tomas y Predice pide pastillas con dos por
toma y varios días; el juego 3 muestra cuándo vuelven a coincidir y Predice pide cuántas veces en un tramo; el juego 4
ubica un minuto dentro de la tira y Predice pide una hora que queda fuera de ella.

## 5. Letras

N: número de sucesos (toques, tomas) · t: lo que dura un intervalo · T: el tiempo total, del primer suceso al último (o
desde el inicio, en los ciclos) · k: unidades por suceso (pastillas por toma) · a, b: cada cuánto se repite cada suceso
· C: lo que dura un ciclo completo · r: el residuo de dividir T entre C. La investigación usa τ, q, U, P, M, δ y
N_A(t): se dejan fuera para no cargar la notación.

## 6. Colores

naranja `o`: los sucesos y su número N (y el suceso A, cada a) · turquesa `i`: el intervalo t, el suceso B (cada b) y
el residuo r (como en Relojes y calendarios) · violeta `f`: lo pedido, ya hallado (solo al resolver) · tinta: T, k, C.
Sin verde (no va junto al naranja) y sin carmín (en el curso es de los ángulos).

## 7. Práctica

Generador nuevo `rm-sucesos-ideas` con `TIPOS_POR_IDEA` (8 tipos, 2 por idea: `total` y `otra`; `pastillas` y
`duracion`; `proxima` y `cuantas`; `empieza` y `residuo`), `casos.json` verificados aparte (8 casos, uno por tipo) y
`papel.json` (8 problemas) con Datos. La escena `traslados-sucesos` pasa a «Más mesas del tema» (`rehacer`) y su papel
dice de qué unidad es cada problema (p1 a p7 de esta unidad, p8 a p10 de Traslados). `rm-ciclos` se queda en la ficha
(decisión 3).

## 8. «En el mundo»

1. Vacunas del esquema nacional: tres dosis a los 2, 4 y 6 meses son dos intervalos, 4 meses (MINSA).
2. París 2024 fue la Olimpiada XXXIII: (2024 − 1896) ÷ 4 + 1 (Comité Olímpico Internacional).
3. Las dos cuentas de días de Mesoamérica, de 260 y de 365, volvían a empezar juntas cada 18 980 días, 52 años
   (Smithsonian, NMAI).
4. Los Mundiales de fútbol caen en años que dejan residuo 2 al dividirlos entre 4; los femeninos, residuo 3 (FIFA).

## 9. Riesgos de orden (`requiere`)

`requiere` queda vacío: multiplicar, dividir con residuo y leer horas de 0:00 a 24:00. «Múltiplo» y «MCM» se presentan
en la idea 3 con listas; «residuo» ya está en el glosario del curso.

## 10. Investigación de ChatGPT: qué se usó y qué no

Se usó: el orden intervalos → ventana con extremos → cantidades por ocasión → ciclos → coincidencias, los errores (MAR,
PRO, INI, DOS, IGL, ORI, PRD, MCD) como distractores, y la advertencia de declarar siempre si los extremos entran. No se
usó: seis ideas (se juntaron ventana y cantidades en la idea 2, y la idea 6 de mínimos queda fuera), la notación con τ,
⌊ ⌋ y N_A(t), las predicciones sin números y los datos de la ATU (anuncios fechados, no horarios). Todas las cuentas se
rehicieron aparte.

## 11. Decisiones tomadas (Gerson revisa después)

1. **Cuatro ideas, no seis.** Motivo: son los cuatro tipos que San Marcos pregunta, y la búsqueda del «primer instante
   que cumple» de la investigación es de nivel más alto que la unidad. Descartado: seis ideas con ventanas abiertas y
   diferencias de acumulados.
2. **Sale «Sumar las campanadas del día».** Motivo: es una suma 1 + 2 + … + n, de Sucesiones, no un conteo de
   intervalos. Descartado: conservarla como quinta idea. El avance la trata como idea de antes (`estudiadaFS`).
3. **`rm-ciclos` se queda en la ficha de la unidad** (corregido al cerrar: la primera versión de esta propuesta decía
   que salía, pero la ficha y las pruebas lo conservan). Motivo: es un generador compartido con Razonamiento inductivo
   que no se edita en plena etapa; su tipo `canciones` y sus problemas de papel de esta unidad (p1, p2, p3 y p9) ya
   traen Datos y pasan la regla del papel, y el repaso (`nucleo/repaso-tipos.js`) no cambia. La práctica por idea
   vive en `rm-sucesos-ideas`. Descartado: sacarlo de la ficha, que dejaba sin unidad esos problemas de papel.
4. **Pastillas, pero como conteo.** Motivo: es el tema del catálogo y del examen. Los enunciados dicen «le recetaron» y
   nunca aconsejan; se alternan con rondas de vigilancia, riego y controles. Descartado: cambiar todo por sobres de una
   feria, como propone la investigación.
5. **«En el mundo» de la idea 3 con las dos cuentas de días de Mesoamérica.** Motivo: las cigarras y Júpiter con
   Saturno ya están en otras unidades. Planteo de ecuaciones tiene otro hecho de los mayas (Venus): es otro hecho, pero
   el pueblo se repite.
6. **La escena `traslados-sucesos` queda con `rehacer` para esta unidad** y cada problema de su papel dice de qué
   unidad es. Descartado: rehacer la escena en esta etapa.
7. **Las etapas de un ciclo van en tinta, de clara a oscura** (decidido por la sesión al cerrar, Gerson revisa
   después). Motivo: el lector en frío vio un semáforo con el verde en naranja y el rojo en gris, y los avisos en el
   mismo turquesa que el residuo r. Las etapas no son variables, así que no toman el color de una letra; su nombre va
   en la leyenda. Descartado: pintar cada luz de su color real (el verde no va junto al naranja y el rojo se confunde
   con el carmín de los ángulos).
8. **Las luces de la idea 3 ya no tienen color en el enunciado** («una luz parpadea cada 8 s y otra cada 12») y el
   icono de luz es un foco con rosca, no un sol (decidido por la sesión, Gerson revisa después). Descartado: luces
   «roja» y «azul» dibujadas en naranja y turquesa.
