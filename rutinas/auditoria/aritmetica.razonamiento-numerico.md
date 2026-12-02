# Auditoría de contenido: «Problemas de razonamiento numérico» (aritmetica.razonamiento-numerico)

1 dic 2026. Auditor externo de cierre (`docs/metodo/unidad/cierre-delegado.md`, con `5-auditor.md` y `6-correcciones.md`),
que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Decisiones:
`docs/etapa11/propuesta-aritmetica.md`. Lo que vio el lector en frío está en
`rutinas/frio/aritmetica.razonamiento-numerico.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/razonamiento-numerico.js` (sin `calidad: 2`): 6 ideas con sus momentos y «En el
  mundo», los 90 ejemplos, «Ahora tú» y «Así se resuelve».
- La pieza `nucleo/kit/piezas/arit-razona.js` y su prueba; la práctica `plantillas/razonamiento-numerico-ideas/` (18
  tipos, `casos.json`, `papel.json`); el papel de la escena vieja `plantillas/razonamiento-numerico/papel.json`; los pares
  ari-43 y ari-44; los códigos RN-* de `docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md` (sección del 1 dic).
- La app a 390 px con `--entera` (servidor propio en el puerto 4542): 48 momentos y 90 ejemplos, 138 capturas sin md5
  repetido ni pantalla de error, antes y después de corregir (`scratchpad/e11/aritmetica-cierre/lector/` y `final/`).

**Cuentas, rehechas aparte** (scripts del scratchpad `e11/aritmetica-cierre/`: `dump.js` vuelca el texto de los ejemplos;
`gen.js` vuelca «Ahora tú» y «Así se resuelve»; `recheck.py` los resuelve leyendo el enunciado, sin el código de la
unidad; `plgen.js` vuelca la práctica y un resolvedor propio la comprueba).
- **Las 6 predicciones** con sus distractores (8 · 12, 4, 14 · 12 · 15, 20, 18 · 13 · 7, 16, 52 · 25 · 15, 10, 20 ·
  12 · 2, 66, 6 · 1 o 3) y las 6 preguntas de «En el mundo» (4 g · 6; 2,2; 6,7 · 84,5 · 80; 75,5; 4,5 · 34 + 43 = 77 ·
  58, 67 → 143, 79 → 176).
- **Los 90 ejemplos, a mano**, uno por uno, con cada alternativa de nivel 3 contrastada con su explicación (forward en las
  canicas: 26, 33, 28, 42; fuerza bruta en las letras: 198 único, 150 único, 89 único).
- **«Ahora tú» y «Así se resuelve»**: 200 + 200 semillas por idea (2 400 casos) con el resolvedor propio: 0 fallas. Sin
  distractor repetido ni negativo.
- **Práctica**: 3 semillas por cada uno de los 18 tipos (54) desde el enunciado: 0 fallas. Los 8 problemas de
  `papel.json` y los 10 del papel de la escena vieja, a mano: todos bien.
- **Validador con `calidad: 2` simulada** (200 semillas): sin hallazgos, antes y después de corregir.

**Resultado: ninguna respuesta marcada como correcta está mal y toda pregunta tiene una sola respuesta.** Lo que falla es
un hecho de «En el mundo» que no se cumple tal como está escrito (San Marcos), otro desactualizado (196), el contexto del
ADN, dos alternativas cuya explicación no da su número, concordancia y lo que el lector en frío señaló.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| A1 | 10, 13 (dato del mundo) | idea 2, «En el mundo» | «cada incorrecta quita 1,125» y «respondieron las mismas 100 preguntas»: el reglamento 2026-I (art. 28) trae 10 actitudinales que no restan dentro de las 100, así que la cuenta con 100 no se cumple; «Es la misma regla en todos los procesos» no tiene fuente | Delimitar a «habilidades y conocimientos», decir que las actitudinales no restan, pregunta con 70 preguntas «sin dejar ninguna en blanco», fuente al reglamento |

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 10 | idea 5, «En el mundo» | «cientos de millones de veces» con 196: Dolbeau hizo mil millones en 2011 (Wikipedia, MathWorld) | «más de mil millones», fuente nueva |
| M2 | regla del proyecto | idea 6, «En el mundo» | «La base de datos del FBI» pone un banco de ADN policial en primer plano | Parentesco y «banco nacional de ADN de Estados Unidos»; la fuente sigue siendo la FAQ del FBI |
| M3 | 13 | idea 3, ejemplo 13 | la D (S/ 6) dice «resta los S/ 18 otra vez»: eso da (30 − 18) ÷ 3 = 4 | Alternativa S/ 4 |
| M4 | 13 | idea 3, ejemplos 12 y 15 | la E de la 12 (2) y la B y la D de la 15 (80, 10) solo deshacen un paso, pero la explicación habla de toda la cadena | Explicaciones «se detiene ahí», «deshace solo el último día» |
| M5 | 6 (código de error) | idea 4, «En el mundo» | «el debe y el haber casi nunca coinciden» lleva RN-CONS, que es el error contrario (creer que nada cambia) | Código nuevo RN-NOFIJO, hipótesis, en la tabla del 1 dic |
| M6 | 9 | idea 1, «Así se resuelve» y «Ahora tú» | «Piden cuántos de los 11 entradas», «Supongo que todos son entradas escolares», «Todos entradas de niño darían» (98 de 400 casos) | Concordancia por contexto (FEM) |
| M7 | 9 | idea 4, «Ahora tú» y práctica teórica | «1 canicas» (38 de 400 casos) | Singular |
| M8 | 7 (códigos) | práctica, tipo `exceso` | RN-TODO sin `parcial` en un distractor; en los demás sí | `parcial` con su fuente |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | cabecera de la unidad | «RN-CLAVE y RN-TODO documentados» | «parciales (Minedu-UMC, por transferencia)» |
| B2 | idea 4, «En el mundo» | «partida doble» junto a las partidas del juego | Aclarado en el texto (ver lector) |

### Revisiones pedidas por la sesión

1. **Hechos de «En el mundo»**, uno por uno:
   - **Atwater**: 4 kcal/g para carbohidratos y 9 kcal/g para grasa son los factores generales; FAO Food and Nutrition
     Paper 77 (2003) los atribuye a Atwater y su equipo a fines del siglo XIX. Bien.
   - **San Marcos +20 / −1,125**: confirmado para 2026-I (reglamento, art. 28, en `docs/investigacion/verificacion-mundo/
     02-datos-numericos.md`) y 2026-II (Andina cita el prospecto). **No pude abrir el prospecto 2027-I**: los sitios
     admision.unmsm.edu.pe y el reglamento alojado por una academia no resuelven desde esta sesión (red). Corregido el
     alcance (A1). Queda para Gerson confirmar el 2027-I.
   - **Ctrl + Z**: la ayuda de Microsoft («Undo, redo, or repeat an action») dice que se deshace la última acción y que
     repetir deshace más pasos. Bien.
   - **Partida doble**: la Summa de Pacioli (Venecia, 1494) es la primera descripción impresa. Bien.
   - **196**: corregido (M1).
   - **20 lugares del FBI**: 20 loci desde el 1 ene 2017, antes 13 (FBI, CODIS). Bien; contexto cambiado (M2).
2. **Códigos RN-***: la tabla del 1 dic los da como hipótesis y RN-CLAVE y RN-TODO como parciales con Minedu-UMC (guía ECE
   2008). La práctica los marca así (M8 corregido) y ari-44 cita la fuente. Agregado RN-NOFIJO.
3. **Unidades vecinas**: sin repetir Planteo de ecuaciones (edades y móviles salieron; las fracciones del resto no
   están en la teoría). Suficiencia: Tablas, gráficos y suficiencia enseña datos redundantes (2x + 2y = 20 repite x + y
   = 10) con el formato I/II; aquí, la idea de fondo con soluciones enteras (dos casos que cumplen). Se tocan, pero no se
   repiten. **Aviso**: el papel viejo `plantillas/razonamiento-numerico/papel.json` (p6, «la tercera parte de su dinero y
   S/ 6 más») es fracción del resto, de Planteo de ecuaciones; no es archivo mío, queda anotado.
4. **Tabla de canicas** (idea 4): en las capturas se lee como tabla: cabecera Ana (naranja), Beto (turquesa) y Total,
   una fila por momento. El lector la reconoció y la usó.
5. **`teoria.test.js`**: corrido antes (163 de 164; la falla era `app/datos/glosario/fisica.json` desactualizado, de otra
   unidad) y después de corregir (ver «Correcciones»).
6. **Capturas** nuevas: `scratchpad/e11/aritmetica-cierre/final/` (138, sin repetidas ni errores).
7. **Precios**: pasajes de combi S/ 1,50 y S/ 2,50, jornal S/ 60 con S/ 15 de descuento, entradas S/ 3 a S/ 10, cochera
   S/ 3 y S/ 5 la noche, rifa S/ 2 y S/ 5: creíbles. La prueba de la unidad limita los precios a S/ 400.

## Lo que está bien y hay que copiar al molde

- La prueba de la unidad resuelve leyendo el enunciado por fuerza bruta (no usa las cuentas de la unidad): por eso no hubo
  ni una respuesta mal en 2 400 casos.
- Los ejemplos de nivel 3 traen alternativas que salen de errores con nombre, y casi todas se pueden rehacer desde su
  explicación (las que no, M3 y M4, se corrigieron).
- «En el mundo» con pregunta y distractores que reusan los códigos de la idea.

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
| --- | --- | --- |
| `explica-valor` | Cada alternativa de nivel 3 se puede obtener siguiendo su explicación | No (necesita un resolvedor por idea); sí como prueba de unidad |
| `concordancia-generador` | Un generador no arma «los N entradas», «todos entradas» ni «1 canicas» | Sí: regex sobre 400 semillas (como la prueba nueva) |
| `mundo-alcance` | Un dato de examen de admisión dice a qué preguntas se aplica y lleva el reglamento como fuente | No |
| `color-con-objeto` | Una letra coloreada en la ecuación tiene un objeto de ese color en el dibujo | Parcial: comparar colores de la ecuación con los papeles de la pieza |

## Correcciones (1 dic)

Cada corrección lleva su prueba; todas fallan con la versión anterior (comprobado cambiando los archivos por la copia de
antes): `razonamiento-numerico.test.js` (7 pruebas nuevas), `arit-razona.test.js` (4) y `generador.test.js` (1).

- **A1** San Marcos: alcance, actitudinales, 70 preguntas «sin dejar ninguna en blanco» (respuesta 84,5 igual), fuente al
  reglamento 2026-I. **Pendiente para Gerson**: confirmar el prospecto 2027-I (no se pudo abrir desde la sesión).
- **M1** 196: «más de mil millones», fuente Wikipedia (Dolbeau, 2011).
- **M2** ADN: parentesco y banco nacional de ADN; sin FBI en el texto ni en la pregunta.
- **M3** S/ 6 → S/ 4 (la letra correcta sigue en E).
- **M4** Explicaciones de las ejemplos 12 y 15 de regresivo.
- **M5** RN-NOFIJO (tabla de la investigación, sección del 1 dic).
- **M6, M7** Concordancia en el generador de la teoría.
- **M8** RN-TODO parcial en `exceso`; `papel.json` regenerado con `herramientas/papel-generador.js`.
- **B1** Cabecera.
- Lo del lector en frío está en `rutinas/frio/aritmetica.razonamiento-numerico.md`, «Correcciones de la ronda 1».

Pruebas al cerrar: la unidad, la pieza y la práctica en verde (37 pruebas); validador con `calidad: 2` simulada sin
hallazgos; `contenido/teoria/teoria.test.js` según el mensaje final.
