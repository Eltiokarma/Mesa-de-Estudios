# Propuesta de ideas: «Interés y descuento» (`aritmetica.interes-y-descuento`)

Etapa 15 (10 dic 2026), criterio delegado (`docs/metodo/unidad/etapa-delegada.md`). Cuarta unidad de la rama de
proporcionalidad de aritmética, después de «Tanto por ciento y operaciones comerciales». El constructor escribió la
unidad entera (seis ideas, 15 ejemplos cada una, pieza `arit-interes`, avance `IDS`) y se cortó sin escribir esta
propuesta; el diseño estaba en la cabecera de la unidad. Esta propuesta la escribió el agente del tercer tramo, que
terminó la práctica y auditó (`rutinas/auditoria/aritmetica.interes-y-descuento.md`). Las decisiones van al final, en
«Decisiones tomadas (Gerson revisa después)». No hay ningún conflicto crítico.

Lo que se leyó: `CLAUDE.md`, el método (`docs/metodo/unidad/`), la sección de la unidad en `docs/etapa15/decisiones.md`,
la investigación previa (`docs/investigacion/etapa15/aritmetica.interes-y-descuento.md`, de ChatGPT, por verificar: se
tomaron el orden conceptual y los errores; todas las cuentas son propias), la unidad por tramos con su mapa, su ficha
del catálogo, la escena vieja `interes` y la práctica modelo de la unidad anterior (`plantillas/porcentajes/`).

## Qué se pregunta en los exámenes

San Marcos, 2024-I a 2027-I (`docs/datos/admision-unmsm.csv`): nueve preguntas de la unidad. Seis son de descuento
comercial (de una letra, de varias letras, hallar la tasa en otro periodo, hallar el tiempo, pago anticipado) y tres de
interés simple (tasas en distintos periodos, fracciones del capital, dos montos del mismo capital). La UNI (sílabo
CEPRE-UNI 2026-2, semanas 3 a 5) agrega el compuesto y el continuo, las tasas nominal y efectiva, el descuento racional,
la relación entre los dos descuentos (admisión 2020-1, segunda prueba, pregunta 3) y el vencimiento común. Por eso la
unidad pesa más en el descuento comercial y en el interés simple con unidades distintas, y pone el compuesto, las tasas,
el racional y el vencimiento común a nivel UNI.

## 1. Las ideas, en orden

| # | id | Título | Objeto (pieza `arit-interes`) | Misión de Juega | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `interes-simple` (nueva) | Interés simple | libreta de ahorros, una fila por año | S/ 1500 por 2 años con S/ 180 de interés (6 %) | S/ 1200 al 8 % anual por 6 meses: S/ 48 |
| 2 | `simple-compuesto` | Interés compuesto | libreta de un depósito a plazo fijo | S/ 1000 llegan a S/ 1210 (10 %, 2 años) | deuda al 20 % que sube a S/ 2880 en 2 años: S/ 2000 |
| 3 | `tasas` | Tasa nominal y tasa efectiva | aviso de ventanilla y libreta por periodos | 20 % nominal, el año termina en S/ 1210 | S/ 5000 al 40 % capitalizable cada semestre, 2 años: S/ 10 368 |
| 4 | `descuento` | Descuento comercial | letra de cambio y línea del tiempo | el banco entrega S/ 2280 (12 %, 5 meses) | letra firmada el 1 de marzo, descontada el 1 de julio: S/ 2940 |
| 5 | `descuento-racional` (nueva) | Descuento racional | la misma letra, dos barras | con el racional se reciben S/ 1000 (24 %, 10 meses) | S/ 1200 a 4 años al 25 %: el comercial no entrega nada, el racional S/ 600 |
| 6 | `vencimiento-comun` | Vencimiento común | dos letras en la línea del tiempo | letra única de S/ 3000 a los 6 meses | tres letras: a los 5,5 meses |

El hilo: antes de calcular, sobre qué dinero se toma la tasa y por cuánto tiempo. Sale `presente-futuro` (hallar el
capital desde el monto vive en las ideas 1 y 2, y traer una letra a hoy, en la 5) y el laboratorio viejo (cada idea
aporta su juego). Cada idea tiene «Lee», «Juega», «Predice», «Mira», «La regla», «En el mundo», 15 ejemplos (5 por
nivel), «Así se resuelve» y «Ahora tú» con tres tipos (semilla % 3).

## 2. Tabla de letras (`letras` de la unidad)

C capital · r el número de la tasa (r %) · t el tiempo en la unidad de la tasa · I interés · M monto · n periodos de
capitalización · m capitalizaciones al año · V_n valor nominal · V_a valor actual · D_c descuento comercial · D_r
descuento racional · V valor nominal de cada letra (V₁, V₂) · A y B capitales que no se conocen. «×» y «÷», nunca «·».
Es la notación de los libros y exámenes del Perú; la de antes (P, i, n, F) era la de los libros de finanzas.

## 3. Colores por magnitud (§5b)

Naranja (`o`): el capital C y el valor nominal V_n. Turquesa (`i`): la tasa r % y su factor (1 + r/100). Violeta (`f`):
lo que se pide, ya hallado. Tinta: tiempo, periodos, interés, monto, descuentos y valor actual cuando son datos. Sin
verde ni carmín (la prueba propia lo comprueba). La práctica usa los mismos papeles en `variables` (a: capital o
nominal, naranja; b: tasa y factor, turquesa; x: lo que se busca, violeta).

## 4. Práctica: qué había y qué se hizo

Antes: solo la escena vieja `interes` (alcancía, con motor y papel). Ahora: `plantillas/interes-descuento/`, un
generador del formato «predicciones» con `TIPOS_POR_IDEA` (tres tipos por idea, 18 en total), casos resueltos aparte,
papel de 10 problemas con Datos y su prueba. La escena `interes` pasa a «Más mesas del tema» (`"rehacer": true`).

| Idea | Tipos |
| --- | --- |
| interes-simple | interés con la tasa y el tiempo en unidades distintas · capital desde el monto · tiempo en meses |
| simple-compuesto | monto · capital desde el monto · capital desde la diferencia compuesto − simple |
| tasas | monto con capitalización por periodos · tasa efectiva anual · tasa nominal desde el monto de un año |
| descuento | valor actual (con fecha de firma que no cuenta) · tasa en otro periodo · dos letras iguales |
| descuento-racional | valor actual racional · descuento comercial desde el racional · nominal desde los dos descuentos |
| vencimiento-comun | dos letras · tres letras · cambiar una letra por otra equivalente |

Errores: AR16 (parcial), ID-LIN e ID-INV (documentados en Pournara 2013, según la investigación previa) y los ID-*
hipótesis, en `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, «Interés y descuento (10 dic)».
Prueba del curso: `ids-01` e `ids-02`, a la reserva (las formas ya tienen 10 pares).

## 5. Datos del mundo («En el mundo», uno por idea)

1. SUNAT: interés moratorio de 0,9 % mensual desde abril de 2021, interés simple por día (R. S. 044-2021/SUNAT;
   Código Tributario, art. 33). 2. El legado de Benjamin Franklin a Boston y Filadelfia (1790 → unos 6,5 millones de
   dólares en 1990; Britannica, The Franklin Institute). 3. La TEA para comparar, y la TCEA y la TREA que explica la
   SBS en su portal (reescrito con cautela en la auditoría). 4. Las Letras del Tesoro del MEF (valor facial de S/ 100,
   se compran con descuento). 5. Las letras del Tesoro de EE. UU. (TreasuryDirect: descuento y rendimiento sobre el
   precio). 6. La duración de Macaulay (1938) como promedio pesado de fechas de pago.

## 6. Riesgos de orden

Requiere «Tanto por ciento» (factor 1 + p/100, base del porcentaje). No adelanta logaritmos: el «¿cuándo se duplica?»
del compuesto se resuelve con una tabla de potencias. La capitalización continua aparece solo como ejemplo de nivel 3,
con el valor de e⁰·¹ en los Datos.

## 7. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, con interés simple y descuento racional nuevos; sale `presente-futuro` y el laboratorio.** Motivo: San
   Marcos pregunta interés simple con unidades distintas y la UNI pide el racional. Descartado: conservar las cinco ideas
   viejas con «Valor presente y futuro» aparte, que repetía el despeje de las ideas 1 y 2. (Del constructor.)
2. **Notación de academia (C, r %, t, I, M; V_n, V_a, D_c, D_r).** Motivo: es la de los exámenes y los libros del
   Perú. Descartado: P, i, n, F de los libros de finanzas. (Del constructor.)
3. **Capitalización continua solo como ejemplo de nivel 3.** Motivo: el sílabo UNI la nombra, San Marcos no. (Del
   constructor.)
4. **Tasas creíbles del Perú: un depósito o ahorro gana hasta 10 % al año (nominal); lo que pasa de eso es una deuda, un
   préstamo o un crédito, y el texto lo dice.** Decidido por la sesión (nota del 10 dic). Se cambiaron a préstamos los
   ejemplos de depósitos al 12–40 % (ideas 2 y 3), el ejemplo 14 de la idea 2 pasó a 10 % en 3 años, los casos de
   «Ahora tú» y «Así se resuelve» eligen la tasa según el contexto, y la Predice de la idea 5 pasó de 50 % anual a
   25 % en 4 años (mismo efecto: el comercial se queda con toda la letra). Descartado: bajar todas las tasas a 3–8 %,
   que acerca los errores típicos a menos del 2 % de la correcta y los vuelve indistinguibles.
5. **«Peso» en el vencimiento común es el valor de cada letra; el producto valor × plazo se llama «aporte».** Decidido
   por la sesión en la auditoría: el ejemplo 4 de la idea 6 decía que la letra de S/ 1000 a 8 meses «pesa más» que la
   de S/ 3000 a 2 meses, lo contrario de lo que enseña el juego. Descartado: llamar «peso» a los dos.
6. **«En el mundo» de la idea 3 reescrito con cautela.** La frase «las tasas se informan como efectivas» (Reglamento de
   la SBS, Resolución 3274-2017) no se pudo leer en la fuente desde esta sesión; ahora dice que los avisos «suelen» dar
   la TEA y cita el portal de la SBS para usuarios. Gerson puede devolver la frase firme si alguien lee el artículo.
7. **Práctica en una sola plantilla (`interes-descuento`) con tres tipos por idea**, como `porcentajes`. Los
   distractores se barajan y se eligen 3 o 4 con un reparto al azar de cuántos quedan debajo de la correcta, para que
   la correcta no quede siempre en medio. Lo mismo se hizo en «Ahora tú» de la teoría.
8. **Los factores (1,1; 1,06; 1 + r/100) siguen en turquesa, el color de la tasa.** El lector en frío lo marcó («no son
   r»). Se deja porque la unidad pinta «la tasa y su factor» como un solo papel desde la cabecera y la prueba de
   colores lo exige así; cambiarlo toca casi todas las ecuaciones. Descartado: factores en tinta. Gerson decide.
