# Propuesta de ideas: «Ruedas, poleas y engranajes» (`razonamiento-matematico.ruedas-poleas-engranajes`)

23 dic 2026 · Etapa 20 del plan de calidad, rama «Figuras y espacio» de razonamiento matemático · encargo con criterio
delegado (`docs/metodo/unidad/etapa-delegada.md`, lecciones de `lecciones-e10-e11.md`, redacción de
`redaccion-delegada.md`). Gerson delegó el criterio: la propuesta ya está aplicada en la unidad y él la revisa después.
**No hay ningún conflicto crítico.**

Leído: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1-ideas,
2-ejemplos, 3-practica, reglas-validador, lecciones-e10-e11, redaccion-delegada), las decisiones de etapas anteriores, la
unidad modelo de la rama (Trazos de figuras y perímetros, `calidad: 2`) y su propuesta (por secciones), la teoría de antes
(v0.2.0, tres ideas y tres mesas), su ficha, sus escenas (`poleas-giros`, `regla-de-tres`), los ítems rm-05 y rm-06 de la
prueba, las 12 preguntas de San Marcos de la unidad (`docs/datos/admision-unmsm.csv`), los informes de ideas erróneas
(`docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md`, `razonamiento-espacial-ideas-erroneas.md`,
`codigos-rm-procesos.md`) y la investigación de ChatGPT
(`docs/investigacion/etapa22/razonamiento-matematico.ruedas-poleas-engranajes.md`, por verificar).

No cargué los skills escribidor-escribano, multimedia-learning ni diseno-y-animacion: trabajé con los briefs del método
y `redaccion-delegada.md`, y con el skill arte-vectorial para la pieza nueva.

## Qué se pregunta en San Marcos (2019-I a 2027-I, 12 preguntas)

| Qué piden | Cuántas | Idea |
| --- | --- | --- |
| Vueltas de ruedas o engranajes en contacto, de bicicleta o en tren (con ejes compartidos), y por minuto | 6 | 1, 3 y 4 |
| Marcas que vuelven a coincidir (primera vez o enésima vez) | 3 | 6 |
| Poleas solidarias con bloques: cuánto sube o baja otro bloque | 2 | 5 |
| Cuántas poleas giran en un sentido, con fajas abiertas y cruzadas | 1 | 4 |

Las trampas que anota el banco son las de la unidad: tomar las vueltas directamente proporcionales al radio o a los
dientes (RM5, 5 de 12), igualar vueltas en vez de largos de arco (RME28), tomar iguales los desplazamientos de poleas
solidarias (RME27), equivocar el sentido del bloque y olvidar que la faja cruzada invierte el giro (RME26). Rodamientos y
dados que ruedan quedan en Transformaciones de figuras y en Juegos recreativos, como hasta ahora.

## 0. Diagnóstico de la teoría de antes

Tres ideas (engranajes, faja, mismo eje) sobre `rm-plano`: sin objeto reconocible, sin misión ni leyenda, sin Datos,
glosario sin `simple`, C en verde y ejemplos escasos; faltaban los trenes con ejes compartidos, las cuerdas con bloques y
las coincidencias de marcas, que son la mitad del banco. La mesa 3D «El taller de ruedas» (Mesa 3.0) se conserva tal cual,
con su id, su orden (primera del laboratorio), su pieza y su motor; las mesas `tren-de-engranajes` y `faja-libre` siguen
con sus ids, sus controles y sus retos (C pasa de verde a tinta; la lectura del tren dice ahora cómo gira C).

## 1. Las ideas, en orden

1. **Engranajes: pasan los mismos dientes** · objeto: dos engranajes con manivela · misión: que B dé 4 vueltas · Predice:
   A de 30 dientes da 2 vueltas y mueve a B de 12 → 5 vueltas (distractores 0,8, 2 y 60).
2. **La faja lleva el mismo borde** · objeto: un motor con faja · misión: que B dé 3 vueltas al revés que A · Predice: A de
   10 cm, 3 vueltas en sentido horario, faja cruzada, B de 6 cm → 5 vueltas en sentido antihorario.
3. **En un mismo eje, mismas vueltas** · objeto: manivela, faja y rueda C en el eje de B (Lee y ejemplos con bicicleta) ·
   misión: que el borde de C avance 20π cm · Predice: plato de 48, piñón de 16, una pedalada → 3 vueltas.
4. **Seguir el giro unión por unión** · objeto: tren de cuatro ruedas con uniones que se cambian · misión: que D dé 10
   vueltas en el mismo sentido que A · Predice: A 24, B 8, C 12 en fila, A 2 vueltas horarias → C 4 vueltas horarias.
5. **La cuerda sigue al borde** · objeto: el torno de una obra (polea doble con dos baldes) · misión: que Y baje 12 cm ·
   Predice: X en la garganta de 3 cm, Y en la de 9 cm, los dos a la izquierda, X sube 6 → Y sube 18 cm.
6. **Marcas que vuelven a juntarse** · objeto: dos engranajes con un diente marcado · misión: la primera coincidencia ·
   Predice: A de 8 y B de 12 → 3 vueltas de A (distractores 12, 2 y 1,5).

Orden: primero lo que comparten dos ruedas (dientes, borde, vueltas), luego el tren que mezcla las tres uniones, luego la
cuerda (borde convertido en desplazamiento) y al final las marcas (MCM), que piden todo lo anterior. Karma pidió entrenar
la visión: cada figura muestra qué ruedas van en un eje (se dibujan concéntricas), cuáles se tocan o van por faja, y la
flecha de giro de cada una; los ejemplos de las ideas 3 y 4 piden decir qué se comparte antes de calcular.

## 2 a 6. Objeto, letras y colores

Pieza nueva `rm-ruedas` (`nucleo/kit/piezas/rm-ruedas.js`): engranajes con dientes que encajan, poleas, fajas abiertas,
cruzadas y cadenas, ejes compartidos, cuerdas con bloques, manivela, motor, bicicleta, torno y pozo, todo marcado como
dibujo de prueba (`data-objeto`, `data-prueba="si"`). Letras: n (vueltas), z (dientes), r (radio), L (largo), k (veces).
Colores: naranja la rueda A (y el bloque X), turquesa la rueda B, violeta solo lo pedido ya hallado; C, D, Y, fajas y
cuerdas en tinta. Sin verde ni carmín.

## 7. Práctica

Generador nuevo `rm-ruedas-ideas` con `TIPOS_POR_IDEA`: engranajes (vueltas, dientes), faja (faja con sentido, radio),
mismo-eje (bici, avance), cadena (fila con sentido, compuesto), cuerdas (doble, pozo) y marcas (primera, enésima). 12
casos verificados aparte en Python con fracciones; 8 problemas de papel con Datos. `poleas-giros` y `regla-de-tres`
quedan en «Más mesas del tema» (`regla-de-tres` con la unidad en `rehacer`; `poleas-giros` ya servía solo a esta unidad y
ahora trae Datos en sus 8 problemas de papel). Dos ítems nuevos para la prueba del curso, a la reserva (ru-01: faja, eje
y contacto; ru-02: marcas con MCM), con su verificador en `catalogo/pruebas/verificar.js`.

## 8. «En el mundo»

Sin «En el mundo» en esta etapa: no hay red para cotejar datos de máquinas reales y un dato sin fuente se quita. La
historia (el mecanismo de Anticitera, Freeth y otros, 2006, *Nature*) es la única referencia externa y se cita.

## 9. Cuentas rehechas aparte

`contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.test.js` rehace con fracciones exactas, paridad de
inversiones y MCM buscado de uno en uno: los 90 ejemplos, las seis predicciones, las seis misiones en toda su grilla,
«Ahora tú» en 300 semillas por idea y «Así se resuelve» en 150. `plantillas/rm-ruedas-ideas/generador.test.js` lee el
enunciado que ve el alumno y lo resuelve aparte en 200 problemas por idea.

## 10. Investigación de ChatGPT: qué se usó y qué no

Se usó como lista de comprobación de subtemas (trenes con ejes, poleas con bloques, coincidencias), que coincide con el
banco de San Marcos. No se usaron sus códigos ni sus citas, porque no se pudieron cotejar sin red. Los errores nuevos son
hipótesis propias de esta etapa (RMT-RUE-1 a 9):

| Código | Error |
| --- | --- |
| RMT-RUE-1 | Copia las vueltas (o los dientes) de A, como si las dos ruedas fueran iguales |
| RMT-RUE-2 | Se queda en una rueda intermedia o da las vueltas de otra rueda |
| RMT-RUE-3 | Usa πr, πr² o el diámetro donde va 2πr |
| RMT-RUE-4 | Se queda en lo que pasa (dientes o largo) sin dividir |
| RMT-RUE-5 | Se equivoca en el sentido: olvida una inversión o invierte de más |
| RMT-RUE-6 | Suma o resta dientes o radios (razonamiento aditivo), o salta un eje |
| RMT-RUE-7 | Da lo de una vuelta, un minuto o la primera vez, sin multiplicar por todas |
| RMT-RUE-8 | Cuenta el inicio como un encuentro |
| RMT-RUE-9 | Divide donde va multiplicar, o al revés |

## 11. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas, sin partir la unidad.** Las tres de antes conservan sus ids con otra Predice; se suman cadena, cuerdas y
   marcas. Motivo: la mitad del banco estaba fuera. Descartada: partir en dos unidades (el catálogo no tiene otra unidad
   de poleas y las seis comparten pieza y motor). En `nucleo/avance.js`, bloque propio (prediccionRPE, estudiadaRPE) y
   los casos guardados de los tres juegos viejos pasan a la grilla nueva (`JUEGOS_CAMBIADOS`).
2. **Los juegos suman «Vueltas de A»** (t), para ver girar la rueda mientras pasan los dientes. Motivo: el número de
   vueltas se ve, no se lee. Descartada: un solo estado fijo.
3. **Las marcas se cuentan en dientes que pasan**, no en vueltas, para que el MCM salga del mismo objeto que la idea 1.
   Con ruedas lisas se usa el largo de arco (tipo «radios»). Descartada: enseñar el MCM de las vueltas, que confunde.
4. **Cuerdas: la regla del lado.** «Polea en sentido horario: la cuerda izquierda se enrolla y la derecha se suelta»
   va en Datos y en la figura (flechas). Motivo: el banco marca el sentido del bloque como trampa. Descartada: dejarlo al
   dibujo solo.
5. **Sin «En el mundo».** No hay red para cotejar; se queda la historia de Anticitera con su fuente.
6. **Ítems de la prueba a la reserva** (las formas ya tienen 10 pares). rm-05 y rm-06 siguen en las formas con
   `regla-de-tres`.
