# Auditoría de contenido: «Estequiometría» (quimica.estequiometria)

1 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa10/propuesta-quimica.md`. Ficha conceptual que había
que cuidar: Q05 de `docs/investigacion/encargo-3/A-quimica.md` (la pureza se aplica una sola vez). Lo que vio el lector
en frío está en `rutinas/frio/quimica.estequiometria.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/estequiometria.js` (v0.2.0): las 6 ideas con sus momentos (Lee, Juega, Predice,
  Mira, la regla, En el mundo, Así se resuelve, Ahora tú), los 90 ejemplos, «Ahora tú» y «Así se resuelve» en 200
  semillas por idea, el glosario (14 términos), el laboratorio (3 mesas) y la historia.
- La pieza nueva `nucleo/kit/piezas/quim-estequio.js` (objetos de prueba y balanza de masas) y su prueba.
- La práctica `plantillas/estequiometria-practica/` (19 tipos en 6 ideas): 120 semillas por idea mirando el texto que
  ve el alumno, sus `casos.json` y su papel.
- Lo compartido: el bloque de Estequiometría en `nucleo/avance.js` (y su prueba) y la pregunta qui-25 en
  `catalogo/pruebas/quimica.json` con su verificador en `catalogo/pruebas/verificar.js`.
- La app a 390 px con `--entera --lector` (servidor propio, puerto 4513): 48 momentos y 90 ejemplos; ancho de las
  ecuaciones con `herramientas/ecuaciones-ancho.js` (57 pantallas, 430 renglones: todo cabe).
- Validador con `calidad: 2` simulada en 60 y 200 semillas: sin hallazgos, antes y después de las correcciones.

**Las herramientas, propias** (en
`/tmp/claude-0/-home-user-Mesa-de-Estudios/c6e6072f-61c1-5ae4-9fde-081abfdefa41/scratchpad/e10/quimica-cierre/`),
escritas sin abrir los motores ni la prueba del autor:
- `jsonl.js` y `gen-prac.js` vuelcan solo el texto que ve el alumno (enunciado, datos, opciones, solución).
- `rehacer.py`: lee las fórmulas del texto con un analizador propio (paréntesis, subíndices), comprueba que cada
  ecuación cuadre en átomos y que use los enteros más pequeños, y rehace la respuesta de cada plantilla con fracciones
  exactas y una tabla propia de masas atómicas (H 1, C 12, N 14, O 16, Na 23, Mg 24, Al 27, P 31, S 32, Cl 35,5, K 39,
  Ca 40, Mn 55, Fe 56, Cu 63,5, Zn 65, Ba 137, Cr 52). La pureza entra una sola vez, a la muestra (Q05).
- `ejemplos.js`: los 90 ejemplos en texto, que rehíce a mano uno por uno (con sus alternativas y su explicación).

**Cuentas.**
- **2400 casos de la teoría** («Ahora tú» y «Así se resuelve», 200 semillas por idea): todas las ecuaciones cuadran y
  son mínimas; todas las respuestas coinciden con mi cálculo. Una sola diferencia, en la segunda cifra decimal: la
  muestra que hace falta cuando el producto es Cu (la masa pedida se escribía redondeada y la muestra salía de la
  exacta; 106 g contra 106,01 g). Ver B5.
- **720 problemas de la práctica** (120 por idea): los mismos resultados, con la misma diferencia en la muestra con
  CuO (340,71 g contra 340,73 g).
- **90 ejemplos**: todas las respuestas bien; todas las alternativas de nivel 3 dan el valor del error que dicen,
  salvo tres explicaciones (M5, M6).
- **6 Predice, 6 «En el mundo», 6 misiones**: rehechas (entre ellas, la tripalmitina 2 C₅₁H₉₈O₆ + 145 O₂ → 102 CO₂ + 98
  H₂O, que cuadra en O: 302 y 302; el transbordador, 0,25 kg de H₂; Redfield, limita el N; Cerro Verde, 0,3 kg por 100
  kg; el antiácido, 10 mEq). Las misiones tienen solución con los pasos de sus controles.
- **qui-25** (A y B): 8 g y 16 g, con sus tres errores; la prueba del catálogo queda en verde.
- **Q05**: la regla, su ecuación y su condición, Mira, Predice, los 15 ejemplos de la idea 5, el generador de la teoría
  y el de la práctica calculan la masa teórica con la parte pura y la multiplican solo por el rendimiento. La pureza
  dos veces aparece solo como distractor, con su valor. Bien en todas partes.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

Ninguna. La química es correcta en todo lo revisado y Q05 quedó bien.

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 5, 3 | Práctica, Datos (`D.raz`) y papel | «n_B = n_A · ν_B / ν_A»: la app pone subíndice tras una letra latina, θ o ρ, pero no tras ν (`conSub` de `app/app.js`, `app/practica.js`, `app/repaso.js`), así que el alumno ve «ν_B» crudo. El lector, además, confundió ν con V y con «v» en la teoría. | Una sola notación para el coeficiente, «coef» (coef_B / coef_A), en teoría, práctica y papel. |
| M2 | 13 | Idea 2, «En el mundo» | La pregunta pide pasar 22 g de CO₂ a moles y no da su masa molar (el texto da la del LiOH y la del NaOH). | Dar «Un mol de CO₂ pesa 44 g». |
| M3 | 13 | Idea 2, ejemplos 1, 2 y 4 (moles a gramos) | El resuelto hace «3 · 44 = 132 g» y los Datos no traen n = m/M. | Agregar la línea D_NM. |
| M4 | 3 | Idea 4, ejemplos 6 a 15 (nivel 2 y 3) | El resuelto escribe «(1,25)/1» y «del Fe reaccionan 56 g» sin la cuenta de gramos a moles ni la de los gramos que reaccionan (también lo vio el lector: tarjetas 11 y 12). | Un paso «cada masa a moles» con m/M, y «reaccionan v · coef = n mol, que pesan n · M = m g». |
| M5 | 7 | Idea 6, Predice, opción «196 g» | El `siFuera` dice «usaste bien la cantidad que se intercambia, pero multiplicaste»: con θ = 1, multiplicar da 98, no 196. 196 es multiplicar por los dos H. | Decir que multiplicó por los dos H del ácido. |
| M6 | 7 | Idea 6, ejemplo «Según la reacción» | «La C multiplica por θ» (294 g), con θ = 1. | «multiplica por los tres H del ácido». |
| M7 | 7 | Idea 4, «Ahora tú», tipo balanza | El distractor «sinSobra» vale total − 2·sobra (se eligió para que no coincidiera con el producto) y su `siFuera` habla de olvidar el sobrante, que da otro número. | Quitarlo: quedan la correcta y dos errores con su valor. |
| M8 | 7 | Práctica, tipo `muestra` | El distractor «QM-IMPURO: el rendimiento está bien usado, pero falta la pureza» vale pura/rendimiento, que aplica el rendimiento dos veces y sí usa la pureza. | Cambiarlo por «sin los dos porcentajes» (pura · rendimiento/100), que es lo que da ese camino. |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | 5 | Idea 1, ejemplos 1 a 6 | «¿cuánto moles», «¿cuánto litros», «¿cuántos moléculas»: el ternario de la plantilla estaba al revés. | «¿cuántos moles», «¿cuántas moléculas». |
| B2 | 13 | Idea 1, Predice | El número de Avogadro en los Datos no se usa (el lector dice que distrae). | Quitarlo. |
| B3 | 1 | Idea 1, Lee | «Siempre se llena más el tubo del hidrógeno», pero en el dibujo lo gris es agua y el tubo del O₂ se ve más lleno. | Decir que el gas empuja el agua y que en el tubo del H₂ queda el doble de gas. |
| B4 | 3 | Idea 1, ejemplo 14 | «6 + 3 = 9 antes» suelto en la ecuación (el lector, tarjeta 03). | Paso propio: «Antes había 6 + 3 = 9 mol de gas; después quedan 6». |
| B5 | 10 | Idea 5, «Ahora tú» y práctica, muestra con Cu | La masa pedida se escribe redondeada (41,28 g) y la muestra sale de la exacta (41,275 g): difiere en la segunda cifra. | Todo desde la masa que se lee. |
| B6 | 7 | Idea 6, ejemplo «Una pastilla de magnesia» | La alternativa D, «multiplica por 4», no es un error con nombre. | SO15: multiplica la masa molar de la base por θ (0,18 g). |
| B7 | 5b | Idea 6, ejemplos de nivel 3 con masa equivalente | La respuesta sale en naranja (color de la masa) y el resuelto en turquesa (masa molar y M_eq): el lector lo vio en la tarjeta 18. | Respuesta en turquesa. |
| B8 | 5 | Ideas 1, 3 y «En el mundo» 3 | «1 : 1 : 2», «16 N : 1 P» se parten entre renglones (tarjeta 08). | Espacios duros. |

Lo que no es falla: los ejemplos de nivel 3 de la idea 1 son de un paso con trampas (no de varios pasos); está bien
para la razón molar, que es una sola cuenta, y los de examen de verdad llegan en las ideas 4 y 5. Las capturas
«lector» de los ejemplos no traen dibujo porque los ejemplos de esta unidad no lo llevan (como en «Reacciones y
balance» y «Mol y composición»: el lector de esas unidades dijo lo mismo y no se tomó como falla).

## Lo que está bien y hay que copiar al molde

- Q05 cuidado en tres capas: la regla lo dice, la condición explica por qué, y la prueba de la unidad y la de la
  práctica rehacen la masa real y fallan si la pureza entra dos veces; el error «pureza dos veces» está entre los
  distractores con su valor.
- Las Predice que se conservan mantienen pregunta e ids de opción, con los datos sacados del enunciado al recuadro, y
  `nucleo/avance.js` dice cuál cambió.
- La cadena gramos → moles → moles → gramos dibujada (`quim-cadena`) en juego, Predice y regla de la idea 2.
- Los «En el mundo» con cuentas rehechas en la prueba de la unidad y fuente verificable (Frayn 1983, Redfield 1958,
  21 CFR 331.10, NASA).

## Reglas que faltan en el contrato o el validador

| Regla | Por qué | ¿Automática? |
|---|---|---|
| Ninguna letra griega seguida de «_» en un texto de generador, salvo θ y ρ (las que `conSub` sabe subindicar). | M1. O ampliar `conSub` a todas las griegas (cambio de `app/`, decisión de la sesión). | Sí: regex en los datos y enunciados de 400 semillas. |
| «¿cuánto» seguido de un plural («moles», «litros») y «¿cuántos moléculas». | B1. | Sí: regex. |
| Una proporción «a : b» con espacios normales en un texto (se parte). | B8. | Sí: regex `\d : \d`. |
| Si una pregunta da una masa redondeada, la respuesta sale de la redondeada. | B5. | Parcial: la prueba propia de cada unidad, rehaciendo desde el texto. |
| Un `siFuera` que nombra «θ» o «la cantidad que se intercambia» con un valor que no sale de θ. | M5, M6. | No en general; sí en la prueba de la unidad. |

## Correcciones (1 dic)

Todas con su prueba: test nuevo «cierre: lo que el auditor y el lector encontraron no vuelve» en
`estequiometria.test.js` (falla con la versión anterior en cada punto: había ν, «¿cuánto moles», «9 antes», la
respuesta en naranja, el distractor «sinSobra», la muestra desde la masa exacta, etc.); test nuevo «cierre: sin ν en
los textos; la muestra se rehace con la masa que se lee» en la práctica; test nuevo de la pila y la balanza en la
pieza.

- **M1** «coef» en todas partes: `NU = 'coef'` (reglas de las ideas 1, 2 y 3, «Así se resuelve»), la línea de Datos de
  la razón molar («coef: su coeficiente»), «n / coeficiente» en la de las veces, el aprendizaje de la idea 3, dos
  `siFuera`, la tabla de letras (sin ν; «coef» queda dicho en la misma línea de Datos) y la práctica (`D.raz`,
  `D.veces` y una solución). El papel se regeneró. La regla de cada idea dice «sus coeficientes, coef».
- **M2–M8, B1–B8** como dice la tabla. En M4, los cinco ejemplos de nivel 2 y los cinco de nivel 3 de la idea 4 tienen
  ahora el paso de gramos a moles; «alcanza para 1 vez» en singular.
- **Pendiente (fuera de alcance, para la sesión)**: `conSub` de `app/` no subindica tras ν ni otras griegas (ya no
  afecta a esta unidad). Si se amplía, sube `VERSION` en `app/sw.js`.
- Cuentas rehechas otra vez después de corregir: 2400 casos de la teoría y 720 de la práctica, sin diferencias.
