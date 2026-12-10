# Propuesta de ideas: «Tablas, gráficos y suficiencia de datos» (`razonamiento-matematico.tablas-graficos-y-suficiencia`)

Etapa 16, 10 dic 2026. Criterio delegado: Gerson revisa después. Esta propuesta quedó corta porque la etapa se paró por créditos; el detalle de cada idea está en el comentario de cabecera y en los comentarios de cada idea de `contenido/teoria/razonamiento-matematico/tablas-graficos-y-suficiencia.js`.

## Qué se pregunta en San Marcos (2019-I a 2027-I)

43 preguntas clasificadas en `docs/datos/admision-unmsm.csv`: 22 de situaciones deportivas (13 de tabla de goles de un triangular, 2 de torneo y puntos) y 21 de lectura de tablas y gráficos y de suficiencia (sectores con una razón dada, porcentaje sobre la base equivocada, sumar porcentajes de grupos, revertir una variación, «creer que se necesitan todos los datos»). Por eso las situaciones deportivas tienen dos ideas y la suficiencia, una.

## 1. Las ideas, en orden

| # | id | Título | Objeto | Misión de Juega | Predice |
| --- | --- | --- | --- | --- | --- |
| 1 | `doble-entrada` | Fila, columna y total | el cuaderno del quiosco | mover una casilla hasta que su fila sume su total (24) | una casilla sin su total: 35, por el total general |
| 2 | `barras-y-sectores` | Escala y ángulo | el afiche del mural | abrir el sector hasta 50 alumnos (150°) | barras con el eje cortado: 1,2 veces, no el doble |
| 3 | `porcentaje-y-base` | El porcentaje pide su base | el registro de dos aulas | 33 aprobados con 60 % en el aula 1 | 50 % de 40 y 100 % de 10: 60 %, no 75 % |
| 4 | `partidos-y-puntos` | Partidos y puntos del torneo | la pizarra del campeonato | un torneo de 15 partidos (6 equipos) | 4 equipos y 16 puntos: 2 empates |
| 5 | `tabla-de-goles` | Cada gol se anota dos veces | la pizarra del triangular | Pumas con 4 goles a favor y 2 en contra | reconstruir un marcador: empataron 1 a 1 |
| 6 | `suficiencia` | Alcanza si la respuesta es única | las tarjetas I y II de la librería | el caso que cumple las dos tarjetas | un dato que alcanza sin fijar cada precio (S/ 32) |

## 2. Letras y colores

Letras: `n` (equipos), GF y GC (símbolos del glosario), I y II (los datos). Colores: naranja la parte (y GF), turquesa el total o la base (y GC), violeta lo hallado, carmín el ángulo de un sector; sin verde.

## 3. Práctica

`plantillas/rm-datos-ideas` (nueva, formato «predicciones», 18 tipos, tres por idea, sin dibujo). `tablas-graficos` (escena vieja) pasa a «Más mesas del tema» con `rehacer`. `rm-planteo` sigue en la ficha.

## 4. «En el mundo»

1 censo 2017 de Puno, urbano y rural (INEI, redondeado a miles) · 2 husos horarios de 15° · 3 educación superior en Puno, alrededor de 19,9 % a 25,4 % (INEI, aproximados) · 4 los 3 puntos por victoria desde el Mundial de 1994 · 5 los 172 goles de Qatar 2022 · 6 el epicentro con tres estaciones. **Verificación (10 dic):** 4 y 5 comprobados (Museo FIFA, «USA 94: A World Cup of firsts»; FIFA, informe anual 2022: 172 goles en 64 partidos, récord sobre los 171 de 1998 y 2014). 6 es el método que describe el USGS en su página de preguntas («How do seismologists locate an earthquake?»), conocido y sin cifras. Los dos del INEI no se pudieron abrir en la fuente primaria (el sitio del INEI no carga desde la sesión; los buscadores no muestran las cifras de Puno): el 1 va redondeado a miles («cerca de 1 173 000» y «cerca de 631 000») y el 3 dice «alrededor de» y la fuente lo marca aproximado. No se redondeó a 20 % y 25 % porque el aumento saldría 25 %, igual al valor de 2017, y se acertaría copiando.

## 5. Investigación de ChatGPT: qué se usó y qué no

Se usaron los códigos de error T01 a T19, la idea de «dirección de la celda», la base del porcentaje, la suficiencia como respuesta única y los datos del INEI. No se usó su reparto en seis ideas (cuatro de interpretación y dos de suficiencia): casi no trae situaciones deportivas, que son la mitad de lo que pregunta San Marcos. Tampoco histogramas de anchos desiguales ni frecuencias acumuladas.

## 6. Decisiones tomadas (Gerson revisa después)

1. **Dos ideas de situaciones deportivas y una de suficiencia** (y no al revés), por el peso en el examen. Descartado: las dos ideas de suficiencia de la investigación.
2. **Pieza nueva `rm-datos`** (tabla, barras, sectores y tarjetas, con soporte de cuaderno, pizarra o afiche como dibujo de prueba). Descartado: reusar `rm-tablero` y `rm-plano`.
3. **Sale el laboratorio de la unidad de antes** (dos mesas sobre `rm-plano` y `rm-tablero`): no se rehízo.
4. **La historia cambia** de Nightingale (mortalidad) a Playfair y los primeros gráficos.
5. **En suficiencia, las cantidades son enteros positivos** y todo se decide por fuerza bruta de casos; el ejemplo 14 usa a propósito un dato que alcanza solo por ser enteros.
6. **Los ejemplos salen de los mismos tipos que «Ahora tú»** con parámetros fijos (regla 1), no escritos a mano.
7. **(Cierre del constructor, 10 dic) La respuesta de suficiencia se reparte por semilla.** En «Ahora tú» y «Así se resuelve», cada semilla fija la categoría que se busca (`meta6`): en «una», dos de cada tres alcanzan; en «dos», A, B y C; en «combinada», sobre todo D y E. Antes «Hacen falta los dos datos juntos» era la correcta en 6 de cada 10 casos de dos datos, «No alcanza» en 8 de cada 10 de un dato, y «Ni con los dos datos juntos alcanza» solo aparecía cuando era la correcta. Las incorrectas van en giro desde la siguiente a la correcta. Ahora ninguna opción es la correcta más de 34 de cada 100 veces que sale, y la prueba de la unidad lo exige (≤ 40 %). En la práctica (`rm-datos-ideas`), un filtro de aceptación por categoría deja la más frecuente en 27 % (azar 20 %). Descartado: cambiar las cinco alternativas fijas de examen.
8. **(Cierre) Largos de Predice y de «En el mundo» de suficiencia:** la correcta era la más larga («Sí: cuestan S/ 32, sea cual sea cada precio») y en «En el mundo», la más corta; se reescribieron para quedar en medio. En la Predice de goles, «No se puede saber» pasó a «No se sabe» (la correcta era la más corta).
9. **(Cierre) Fugas de valor en ejercicios numéricos:** en «empates», con E par entra la opción «la mitad» (T23), menor que la correcta (antes la correcta era casi siempre la menor); en «general» (idea 1), «cruzada» pasó delante de «general» (la correcta era la menor el 100 %; ahora 59 %). Quedan, para el auditor: en la casilla y el partido de la tabla de goles, la correcta sigue siendo la menor la mitad de las veces o más, porque los errores reales suman de más.
10. **(Cierre) tg-02 de la prueba del curso:** el verificador sí cuadraba; fallaba la regla de que cada dato del ítem esté en cifras en el enunciado («Cinco equipos…», «Seis colegios…»). Se reescribió «En un barrio de Juliaca, 5 equipos…» y «En Puno, 6 colegios…». Los dos pares quedan en la reserva.
11. **(Cierre) «¿Cuántas veces el valor de B es el valor de A?» pasó a «¿Cuántas veces cabe el valor de B en el de A?»** (Predice de la idea 2, sus ejercicios, sus Datos y la práctica): la frase de antes se lee en los dos sentidos.
12. **(Cierre) La figura de la regla de suficiencia ya no pone ✗ en las tarjetas:** en el juego la ✗ dice «el caso no cumple este dato» y en la regla decía «este dato no alcanza solo». Ahora la nota dice «Solos no alcanzan; juntos: S/ 4».

## Estado al cerrar el constructor (10 dic)

- **Fase alcanzada:** fases 1 a 5 cerradas. Listo para lector en frío y auditor.
- **Ideas:** seis, completas, 15 ejemplos cada una (nivel 3 con la letra repartida, 6 de cada una de A a E). Glosario de 20 términos.
- **Validador con `calidad: 2` simulada:** 0 hallazgos en 400 semillas (`node <SCRATCH>/probar.js 400`, scratchpad de esta sesión). La marca no está puesta.
- **Pruebas:** la propia de la unidad (`contenido/teoria/razonamiento-matematico/tablas-graficos-y-suficiencia.test.js`, 10 pruebas: ejemplos, «Ahora tú» en 300 semillas y «Así se resuelve» en 150 rehechos aparte por fuerza bruta, predicciones, «En el mundo», misiones, texto crudo, colores, letras y fugas de forma en suficiencia); `rm-datos-ideas` (7, con 18 casos verificados aparte; caso-15 y caso-17 rehechos en Python al cambiar el generador); `rm-datos` (pieza); `nucleo/avance.test.js` (bloque TG); `catalogo/pruebas/pruebas.test.js` en verde (la falla de tg-02A quedó arreglada).
- **Ancho de ecuaciones a 390 px:** «todo cabe» (54 pantallas, 298 renglones). **Regla del papel** con la marca simulada: sin fallas en `rm-datos-ideas`, `tablas-graficos` y `rm-planteo`.
- **Capturas:** las de las seis ideas (momentos y ejemplos) en el scratchpad de la sesión, carpeta `razonamiento-matematico/capt`.
- **Falta (no es del constructor):** lector en frío y auditor; comprobar en la publicación del INEI las cifras de Puno (ideas 1 y 3).
