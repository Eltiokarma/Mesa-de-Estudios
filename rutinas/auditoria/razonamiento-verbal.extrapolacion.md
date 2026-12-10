# Auditoría de contenido: «Extrapolación y lectura crítica» (razonamiento-verbal.extrapolacion)

10 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 16, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3 y §5. Vara: `docs/molde-unidad.md` §10, las reglas de
`docs/metodo/unidad/reglas-validador.md` y las lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`, revisadas idea por
idea. Propuesta: `docs/etapa16/propuesta-razonamiento-verbal.md`. Lo que vea el lector en frío va en
`rutinas/frio/razonamiento-verbal.extrapolacion.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/razonamiento-verbal/extrapolacion.js`: 4 ideas (caso-nuevo, condicional, mundos-posibles,
  criterio-del-autor) con 60 ejemplos, 16 hojas de «Así se resuelve», 23 textos distintos de «Ahora tú», 4 predicciones,
  4 «En el mundo», la historia (David Lewis), el glosario (10 términos) y el laboratorio. También su prueba propia.
- La práctica `plantillas/extrapolacion/`: el generador (24 textos, 6 por idea), `casos.json` y `papel.json` (8).
- `prediccionEX`/`estudiadaEX` en `nucleo/avance.js` y su prueba; RVX1–RVX3 en `contenido/razonamiento-verbal/codigos.json`,
  `herramientas/codigos-verbal.js` y el informe de ideas erróneas.
- La app a 390 px con servidor propio (puerto 4714), `--entera --lector`: 93 capturas por ronda, md5 sin repetir, sin
  pantallas de error (la primera ronda se cayó por tiempo con la máquina cargada; se rehízo con una copia de la
  herramienta con más espera).

**Cuentas rehechas (aquí, claves).** Scripts propios en `…/scratchpad/razonamiento-verbal/aud/js/` (`dump.js`, `fugas.js`,
`fugas-prac.js`), que leen solo el texto armado.
- Leí cada texto contra cada alternativa: los 60 ejemplos (las 20 frases de nivel 1 con su Sí/No), las 16 hojas, los
  «Ahora tú» distintos, las 4 predicciones, los 4 «En el mundo», los 24 textos de la práctica y los 8 del papel.
- Fugas de forma medidas aparte, en palabras y en letras (sin espacios), con «En el mundo» incluido, por idea, solo
  Predice, solo hojas de 5 y solo de 3: la más larga, la más corta, la que más/menos repite el texto, la que niega, la que
  duda (con y sin «puede» de permiso), coma, dos puntos, «si», «igual» y la que trae palabra absoluta.
- Validador con `calidad: 2` simulada, 200 semillas (la prueba propia): 0 problemas, 0 pendientes, antes y después.

## Hallazgos

### Graves (la correcta se adivina sin leer, o se aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | 9, 14 (la regla contradice las claves) | Idea 3: regla, Mira paso 4, voz de la regla, contra los ejemplos 6, 9, 13, 14 y 15, la hoja 16 y los «Ahora tú» del pozo y del semáforo | La regla decía «la que dependía solo de lo que cambió se queda sin apoyo: ya no se puede afirmar, pero tampoco lo contrario», y Mira remataba «tampoco se podría asegurar lo contrario». Las claves sí afirman lo contrario: «Las chacras de abajo habrían tenido riego», «El pueblo seguiría sin señal», «Seguiría cosiendo tres al día», «El auxiliar no habría tocado la campana», «Seguirían llevando la quinua a Juliaca». Un alumno que aplica la regla descarta la clave o duda entre dos. | La regla suma lo que las claves ya hacen: «vuelve lo de antes, si el texto lo cuenta; si no, no se afirma ni lo contrario». Mira paso 4 y la voz, igual. |
| G2 | 10 (credibilidad), 19 | Idea 1, «En el mundo» | «Algunas de esas papas brotaron y llegaron a formar tubérculos dentro de la caja» y «En 2016 … sembró papas … Las puso dentro de una caja». Las fuentes (nota del CIP del 8 mar 2017, su informe anual 2016, prensa de la época) dicen que la caja (CubeSat) funcionó del 16 feb al 5 mar 2017 y que dentro la planta brotó y creció; los tubérculos chicos salieron en la prueba de 2016 con tierra de La Joya, fuera de la caja. | 2016: trajo la tierra; febrero de 2017: sembró en la caja; «La planta brotó y siguió creciendo dentro de la caja cerrada»; «habló de indicios …, no de una prueba». |

### Medias (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 13, 14 | Idea 1, ejemplo 13 (cuyes) | El folleto pide «un galpón seco, sin corrientes de aire»; la clave decía «si el galpón también es seco»: deja fuera media condición, justo lo que la idea enseña a no hacer. | «… si el galpón también es seco y sin corrientes.» |
| M2 | 14 | Idea 2, ejemplo 8 (paseo al mirador) | La clave «Todavía falta el permiso» afirma algo que el caso no dice (no se sabe si el permiso llegó). | «Saldrá si también hay permiso de la dirección.» |
| M3 | 13 (fuga de forma) | Las 4 Predice | La correcta era la más corta en letras en las cuatro (Predice es la pregunta más vista de cada idea). | Idea 1: la trampa absoluta se acorta; idea 2: «No se sabe si creció»; idea 3: «Igual podrían haber llegado menos compradores a la feria»; idea 4: «Que en Robótica también se dejen tareas cortas». Prueba: a lo más una vez la más corta. |
| M4 | 13 (fuga de forma) | Idea 3 (y 2): «la que duda» | La prueba propia (teoría y práctica) buscaba «pudo» pero no «pudieron»: «Igual pudieron llegar menos» y «las tardanzas igual pudieron subir» no contaban. Medido con «pudieron», idea 3: 41 % contra 25 % de azar; idea 2, 35 %. | Regex con «pudieron» en las dos pruebas; «Quizá …» en seis trampas de la familia «posible» (RV7, «Es cierto que podría pasar…»), y dos más en idea 2. Ahora todo dentro de azar ± 10. |
| M5 | 13 (fuga de forma) | Hojas de simulacro (36 de 5 alternativas) | La más larga en palabras acertaba 36 % (azar 20 %); la prueba lo mezclaba con las de 3 y 4 por idea y no se veía. | Seis claves acortadas (papas nativas, habas, sirena, represa, grupos pequeños, costura) y una trampa alargada (amago): 21 %. |
| M6 | 13 (fuga de forma) | Idea 1: «puede» de permiso | «Mateo puede entrar», «Flor puede llevarse», «le pueden prestar», «la pintura puede proteger»: cuatro claves con «puede», que a ojo parece la que duda (idea 1, 40 % contra 25 %). | Sin «puede»: «A Mateo lo reciben en el taller», «Flor se lleva los dos cuentos», «le prestan», «protegerá». |
| M7 | 19 | Idea 4, «En el mundo» | La cita entre comillas no era literal: «las comunicaciones y documentos privados». El artículo 2, inciso 10, dice «Al secreto y a la inviolabilidad de sus comunicaciones y documentos privados». | «dice que toda persona tiene derecho «al secreto y a la inviolabilidad de sus comunicaciones y documentos privados»». |
| M8 | 13 (fuga inversa) | Toda la unidad y la práctica | La que trae palabra absoluta («todo», «nunca», «seguro», «exactamente») casi nunca es la correcta: 9,5 % en la teoría (azar 25 %); en la práctica, caso-nuevo 3 % y condicional 6 % (azar 22 %). El código prohíbe en la correcta una palabra absoluta que el texto no tenga. | No se corrige: mismo caso que Inferencias (hallazgo 17, «decidido por la sesión, Gerson revisa después»). Gerson decide si la regla de fugas mide también esta marca. |

### Menores

1. Idea 4, «Lee»: tres tarjetas (soporte + 2) donde las otras ideas traen cuatro. Se entiende; no se tocó.
2. Idea 2, «Ahora tú» del congelador: «La puerta siguió cerrada en la tarde» dice un poco más que el contrarrecíproco («no
   quedó abierta»). Se deja: la trampa «No se sabe» no es defendible y cambiarla movía la fuga «la que niega».
3. Nivel 2: el resuelto repite la letra de la trampa dos veces («La trampa: B …» y luego «B: …»). Es el molde de
   Inferencias; se deja.
4. Idea 1, ejemplo 11: el texto es de la «Entrada de las salineras» y el resuelto lo llama «folleto». Se deja.
5. «Igual pudieron llegar menos» (Predice idea 3) mezclaba pasado y condicional; quedó «Igual podrían haber llegado …».

### Lo que se verificó y está bien

- «En el mundo» 2 (IFAB, regla 12: segunda amonestación = expulsión, y otras causas de roja directa), 3 (simulacros
  nacionales multipeligro del Indeci con sismo de 8,8 frente a Lima y Callao y tsunami: II simulacro, 14 ago 2026, y
  otros; Andina y El Peruano) y 4 (STC 1058-2004-AA/TC, 18 ago 2004, Serpost: el correo del trabajador está protegido y
  abrirlo pide orden judicial). La historia (Lewis, *Counterfactuals*, 1973, los canguros) es correcta.
- Las claves de los 60 ejemplos, las hojas, los «Ahora tú», el papel y los 24 textos de la práctica: fuera de M1 y M2,
  ninguna con dos respuestas defendibles. Las trampas salen de familias con código y su `siFuera` las explica.
- El juego de la idea 2 no muestra el contrarrecíproco que pide la Predice; el de la idea 3 no muestra un efecto con dos
  causas. Colores de lectura sin verde ni carmín; rótulos sin encimar en las capturas.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `fuga-por-formato` | Medir las fugas también por número de alternativas (las hojas de 5 aparte), no solo por idea: mezcladas, se esconden. | Sí, en la prueba propia de cada unidad de verbal. |
| `predice-forma` | La correcta de Predice no es la más corta ni la más larga en la mayoría de las ideas de la unidad. | Sí. |
| `marca-duda` | Una sola lista común de marcas de duda para todo verbal («pudo», «pudieron», «podría», «quizá», «tal vez», «probable», «no se sabe», «depende», «puede ser»), en vez de una regex por unidad. | Sí: un módulo común en `nucleo/`. |
| `regla-contra-claves` | Lo que la regla dice que «no se puede afirmar» no lo afirma ninguna clave de la idea. | No: a mano (auditor). |

## Correcciones (10 dic)

- G1: regla, Mira paso 4, voz y `reglaCorta` de la idea 3 dicen qué pasa con lo de antes (regla en 60 palabras, el tope).
  Prueba: «la regla de la idea 3 dice qué pasa con lo de antes…».
- G2 y M7: párrafos de «En el mundo» 1 y 4 reescritos; comentario de la fuente con lo verificado. Prueba: «"En el mundo"
  dice lo que dicen sus fuentes».
- M1, M2, M6: claves reescritas; el juez aparte (`CLAVE` de la prueba) actualizado (cuyes, paseo, Mateo, Flor, pintura,
  Camila, truchas).
- M3: prueba «en las cuatro Predice, la correcta es la más corta a lo más una vez».
- M4: «pudieron» en la regex de la duda de `extrapolacion.test.js` y `plantillas/extrapolacion/generador.test.js`.
- M5: medido con `fugas.js` (hojas de 5: la más larga 21 %, azar 20 %).
- M8: queda para Gerson (precedente de Inferencias).
- Las tres pruebas nuevas y la regex de la duda fallan con la versión de antes de la auditoría (`6b0939d`): 41 de 46.
  Con la de ahora, 46 de 46. Validador con `calidad: 2` simulada, 200 semillas: sin problemas.
- Ninguna prueba exige que la unidad no tenga calidad 2.
