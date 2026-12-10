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

1 censo 2017 de Puno, urbano y rural (INEI) · 2 husos horarios de 15° · 3 educación superior en Puno, 19,9 % a 25,4 % (INEI) · 4 los 3 puntos por victoria desde el Mundial de 1994 · 5 los 172 goles de Qatar 2022 · 6 el epicentro con tres estaciones. **Por verificar en fuente primaria antes de publicar:** los dos datos del INEI (vienen de la investigación de la etapa) y los de la FIFA y el USGS (de memoria).

## 5. Investigación de ChatGPT: qué se usó y qué no

Se usaron los códigos de error T01 a T19, la idea de «dirección de la celda», la base del porcentaje, la suficiencia como respuesta única y los datos del INEI. No se usó su reparto en seis ideas (cuatro de interpretación y dos de suficiencia): casi no trae situaciones deportivas, que son la mitad de lo que pregunta San Marcos. Tampoco histogramas de anchos desiguales ni frecuencias acumuladas.

## 6. Decisiones tomadas (Gerson revisa después)

1. **Dos ideas de situaciones deportivas y una de suficiencia** (y no al revés), por el peso en el examen. Descartado: las dos ideas de suficiencia de la investigación.
2. **Pieza nueva `rm-datos`** (tabla, barras, sectores y tarjetas, con soporte de cuaderno, pizarra o afiche como dibujo de prueba). Descartado: reusar `rm-tablero` y `rm-plano`.
3. **Sale el laboratorio de la unidad de antes** (dos mesas sobre `rm-plano` y `rm-tablero`): no se rehízo.
4. **La historia cambia** de Nightingale (mortalidad) a Playfair y los primeros gráficos.
5. **En suficiencia, las cantidades son enteros positivos** y todo se decide por fuerza bruta de casos; el ejemplo 14 usa a propósito un dato que alcanza solo por ser enteros.
6. **Los ejemplos salen de los mismos tipos que «Ahora tú»** con parámetros fijos (regla 1), no escritos a mano.

## Estado al parar (10 dic)

- **Fase alcanzada:** fases 1 a 5 escritas; faltó el cierre propio (mirar todas las capturas, prueba propia de la unidad, ancho de ecuaciones).
- **Ideas:** las seis completas, con Lee, Juega con misión, Predice, Mira, regla, «En el mundo», «Así se resuelve», «Ahora tú» y 15 ejemplos cada una (letras del nivel 3: 6 de cada una, de A a E). Glosario de 20 términos.
- **Validador con `calidad: 2` simulada:** 0 hallazgos en 300 semillas (`node <SCRATCH>/probar.js <SCRATCH>/unidad.js 300`). La marca no está puesta.
- **Pruebas que pasan:** `nucleo/kit/piezas/rm-datos.test.js` (9), `plantillas/rm-datos-ideas/generador.test.js` (7, con recálculo por fuerza bruta y 18 casos verificados aparte en Python), `nucleo/avance.test.js` (82), papel al día y `papel-reglas` simulado sin hallazgos.
- **Pruebas que fallan:** `catalogo/pruebas/*.test.js` dio 60 pasan y 3 fallan después de agregar `tg-01` y `tg-02`; no se llegó a ver cuáles (en la salida aparece el código `T23-empate-quita-dos`, así que al menos una es de mis ítems). Si no se arregla rápido, quitar los dos pares de la reserva, sus seis códigos de `errores` y el bloque `tg-01`/`tg-02` de `verificar.js`.
- **No se corrió:** `contenido/teoria/teoria.test.js`, `herramientas/ecuaciones-ancho.js`, la prueba de íconos.
- **Falta:** prueba propia de la unidad (`tablas-graficos-y-suficiencia.test.js`: respuestas de ejemplos y predicciones rehechas aparte, colores por letra, texto crudo); mirar las capturas de las ideas 2 a 6 y de los ejemplos (solo se miraron Juega, Predice, Mira y La regla de la idea 1, a 390 px, antes del último ajuste de la pieza); medir fugas de forma en suficiencia; verificar las fuentes de «En el mundo»; lector en frío y auditor.
- **Cómo retomar:** la unidad se arma con `cat p0.js … p7.js > unidad.js` en el SCRATCH (`/tmp/claude-0/s/189929587865/scratchpad/razonamiento-matematico`) y se copia al repo; el archivo del repo es la copia vigente. Servidor: `PORT=4705 node herramientas/servidor.js`; capturas: `MESA_URL=http://localhost:4705 node herramientas/capturas-teoria.js razonamiento-matematico.tablas-graficos-y-suficiencia <carpeta> momentos,ejemplos --lector`.
