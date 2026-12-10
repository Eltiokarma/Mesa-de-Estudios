# Auditoría de contenido: «Equilibrio químico» (quimica.equilibrio-quimico)

11 dic 2026 (Etapa 15, tercer tramo). Auditor externo que no escribió la unidad y que además terminó lo que el
constructor dejó en «Falta» (`docs/metodo/unidad/cierre-delegado.md`, encargo común de la sesión). Contrato:
`docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §10, `docs/metodo/unidad/lecciones-e10-e11.md` y
`reglas-validador.md`. Lo del lector en frío va en `rutinas/frio/quimica.equilibrio-quimico.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/quimica/equilibrio-quimico.js` (6 ideas, sin `calidad: 2`): momentos, 90 ejemplos,
  «En el mundo», «Así se resuelve» y «Ahora tú» (200 semillas por idea), glosario.
- La pieza `nucleo/kit/piezas/quim-equilibrio.js` (seis objetos de prueba, `data-prueba="si"`) y su prueba: está
  conectada a la primera pantalla (Lee) de las seis ideas y la arma `npm run catalogo`. Ahora también la usan los
  ejemplos (ver Correcciones).
- La práctica `plantillas/equilibrio-practica/` (19 tipos, motor, casos, papel) y la escena vieja `equilibrio-quimico`.
- Los ítems `eqq-01` y `eqq-02` de `catalogo/pruebas/quimica.json` y su verificador; el bloque `EQQ` del avance.
- La app a 390 px con servidor propio (puerto 4705): 138 capturas (23 por idea), sin pantallas de error ni repetidas.

**Cuentas, por otro camino** (scripts propios en el scratchpad de la sesión, `quimica/verif/`; no usan los motores):
- `volcar.js` saca el TEXTO que ve el alumno; `resolver.py` lo lee con expresiones regulares (ecuación con estados,
  valores, Kc, V, T) y lo resuelve con fracciones exactas: Kc, Kp y Q con exponentes y sin sólidos ni líquidos puros,
  despeje con raíz, potencia de la constante al invertir o multiplicar la ecuación, Δn de los gases, T + 273 y R = 0,082,
  fracciones molares por la presión total, tabla de cambio, α, sentido por Q contra Kc, por Δn o por el signo de ΔH, y
  cada cambio de «varios-cambios» por su regla. **5 997 problemas rehechos, 0 diferencias y ninguno con dos
  alternativas correctas**: práctica (200 semillas × 19 tipos), «Ahora tú» y «Así se resuelve» (200 semillas × 6 ideas),
  los 90 ejemplos, los 38 casos y el papel. Las 15 afirmaciones correctas de «afirmacion» se leyeron a mano.
- `casos.py` escribe la respuesta de cada caso con su propio formato (tres cifras, coma): `casos.json` sale de ahí, no
  del generador (coincide en los 38).
- `bancos.js`: cada entrada de cada banco, sola, 30 veces: si se arma y si su correcta es la más larga o la más corta.
- `fugas.py`: correcta más larga / más corta (letras y palabras) y posición, por tipo y por fuente.
- Predice, misiones y «En el mundo»: la prueba propia los rehace aparte (0,3²/0,25 = 0,36; 4x² = 0,36(0,4 − x) da
  0,25 y 0,30; 0,6²/0,25 = 1,44; 0,2 + 2 · 0,1 = 0,4; 4/12 · 6 = 2; van 't Hoff a 120 °C ≈ 0,92; 0,21 · 0,62 ≈ 0,13;
  10⁻⁷/55,5 ≈ 1,8 · 10⁻⁹). Velocidades de Mira con las constantes nuevas: 0,18 · 0,25 = 0,5 · 0,3² = 0,045.
- Ítems: eqq-01 A √(25 · 0,25 · 0,25) = 1,25 (1,56; 0,781; 0,05) y B √(0,09 · 0,25) = 0,15 (0,0225; 0,0113; 1,67);
  eqq-02 A 0,6²/0,5 = 0,72 (1,44; 1,2; 1,39) y B 0,3²/0,2 = 0,45 (1,5; 2,25; 2,22).
- Validador con `calidad: 2` simulada (200 semillas): 0 problemas. Regla del papel con la marca simulada: 0 fallas.
  `ecuaciones-ancho`: 16 avisos, todos «partida después de =» (resultado corto que baja de renglón); los de mal sitio,
  ninguno.

## Hallazgos

| Gravedad | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| Alta | 13, lección 16 | ejemplos (todas las ideas) | Salían del banco de «Ahora tú» (`desdeGenerador` con otra semilla): repetían casos de la práctica y de «Así se resuelve»; títulos genéricos («Leer la tabla, caso 2») y 8 de 7 palabras (fallaba `teoria.test.js`). | Banco propio «ejemplo» en el motor y `EJ_PLAN` con tipo, entrada y título de cada uno. |
| Alta | lección 13 | `despejar` (práctica y Ahora tú) | La correcta, redonda, era la más corta en el 69 % de los casos (0,8 frente a 0,64; 0,05; 0,32). | Banco nuevo con correctas de tantas cifras como los errores; `elegirSinFuga` evita también la fuga de largo. |
| Alta | lección 13 | `afirmacion` | La correcta era la más larga en el 65 % (práctica) y en los 5 ejemplos de nivel 3. | Afirmaciones reescritas a largo parejo (letras y palabras). |
| Alta | lección 16 | ejemplo 13 de la idea 1 | El título «Cada segundo, dentro del tubo» repetía la alternativa correcta «Cada segundo se parten…». | Títulos neutros (recipiente y tiempo) y prueba que lo impide. |
| Media | lección 8 | bancos de la práctica | 16 entradas nunca se armaban (menos de tres errores en escala o fuga): `heterogeneo` tenía 2 casos de 6, `kc-alfa` 6 de 9, `despejar` de «Así se resuelve» uno solo. | Cambiadas por casos que se arman (la cal y NH₄HS fuera de `heterogeneo`: su Kc coincide con casi todos los errores). |
| Media | lección 13 | eqq-01 | La correcta era la única con una cifra en las dos formas (0,8 y 0,2). | A: Kc = 25, 0,25 y 0,25 → 1,25; B: Kc = 0,09 → 0,15. |
| Media | 19 | «En el mundo» | Ninguna fuente leída; la cita de Oates era de memoria; «150 a 250 atm» de Haber no está en OpenStax. | Verificadas por búsqueda (openstax.org, usgs.gov y chemguide no cargan desde la sesión): cal (descomposición cerca de 900 °C, CO₂ en equilibrio a 1 atm), sarro (USGS: el agua dura deja carbonato de calcio al calentarse), Juliaca (atmósfera estándar a 3825 m ≈ 0,62 atm, cálculo), Haber (400–500 °C, unas 200 atm, hierro; LibreTexts 400–530 °C y 130–330 atm). Fuentes reescritas; «unas 200 atm». |
| Media | 7 | Mira de las ideas 4, 5 y 6 | Dibujo y pasos de casos distintos (lector en frío, ver su informe). | Corregido (ver Correcciones de la ronda 1). |
| Media | 13 | `casos.json` | Armado con el mismo recálculo que la prueba. | Rehecho desde el texto por `casos.py`, sin el generador. |
| Baja | 5 | Juega idea 1 | Rótulo «N₂O₄» encima de su curva; «mol/L» solo en otro renglón. | Rótulo más abajo; lectura más corta. |
| Baja | 1 | Juega idea 3 y 6 | «Q ≈ 1,44» con un valor exacto. | «=» si el valor es exacto. |
| Baja | 1 | Predice 3 y 5 | «mol/L» y «atm» solos en otro renglón de los Datos. | La unidad va al principio («Antes, en mol/L: …»). |
| Baja | 8 | Juega idea 4 | Moléculas encimadas en las cajas (celda de 22 px para una N₂O₄ de 25). | Celda de 30 px y cajas de 160 px. |
| Baja | 1 | `tabla-avance` | «(1 − 0,6) = 0,4 = 0,4 mol/L» cuando los coeficientes son iguales. | Sin la cuenta repetida. |

**Lo que no se tocó.** «Así se resuelve» de `afirmacion` muestra la correcta, no alternativas, y queda como estaba. Los
16 avisos de `ecuaciones-ancho` son todos «partida después de =» (el resultado corto baja de renglón): los de los
enunciados se arreglaron con espacio duro entre «[X] = valor»; los de los resueltos quedan para el arreglo de la app.

## Lo que está bien y hay que copiar al molde
- Un solo hilo (N₂O₄ ⇌ 2 NO₂ a 100 °C, Kc = 0,36) en las seis ideas, con los mismos números en juego, Predice y Mira.
- Misiones comprobadas por el motor y Predice que el juego no muestra (el sólido de la cal, el argón a volumen fijo).
- El motor de la práctica con tres bancos separados (ahoraTu, resuelve, ejemplo) y una prueba que exige que no se crucen.

## Reglas que faltan en el contrato o el validador
| Regla | ¿Automática? |
| --- | --- |
| Ninguna entrada de un banco queda muerta: cada una, sola, se arma (script como `bancos.js`). | Sí, en la prueba de cada práctica. |
| La correcta no es la única más larga ni la única más corta en letras en más del azar + 10 puntos, por tipo. | Sí (ya medido aquí con `fugas.py`). |
| Ningún título de ejemplo con alternativas comparte una palabra de 5 letras o más con la correcta. | Sí (ya en la prueba propia). |
| El dibujo de Mira es del mismo caso que sus pasos (mismos números en el `alt` y en las ecuaciones). | En parte: comparar números del `alt` con los de las ecuaciones. |
| La correcta de una predicción no es la única opción con un número. | Sí. |

## Correcciones (11 dic 2026)
- **Ejemplos**: banco «ejemplo» (19 tipos, 90 casos nuevos) en `plantillas/equilibrio-practica/motor.js`; `EJ_PLAN` en la
  unidad con un título propio por ejemplo (6 palabras o menos). Pruebas nuevas: en `generador.test.js`, ningún enunciado
  del banco «ejemplo» sale en los otros dos (300 semillas por tipo); en la prueba propia, ningún ejemplo repite un
  enunciado de «Ahora tú» ni de «Así se resuelve» (200 semillas), títulos sin repetir y sin adelantar la correcta.
- **Fugas de forma**: `elegirSinFuga` primero busca un grupo donde la correcta no sea, sola, la más larga ni la más corta;
  bancos de `despejar` y afirmaciones reescritos. Después: ningún tipo pasa del azar + 10 puntos.
- **Bancos muertos**: unas 20 entradas cambiadas en `EQS`, `HET`, `DESP`, `SENT`, `QMOL`, `KALFA` y `KPKC` (también las que filtraban por largo).
- **casos.json**: escrito por `casos.py` (segundo camino); `verificacion` lo dice. Papel regenerado con
  `herramientas/papel-generador.js`.
- **eqq-01**: valores nuevos (arriba); `pruebas.test.js` en verde.
- **«En el mundo»**: fuentes y el dato de Haber reescritos (arriba).
- **Pieza `quim-equilibrio`**: ya estaba conectada a Lee de las seis ideas y con su prueba; ahora también da la figura de
  los ejemplos donde hay un objeto que ayuda (tabla, tubo, recipiente con llave, tanque, jeringa), sin números.
- **Capturas**: idea 1 y siguientes, miradas; lo encontrado está en la tabla.
- Pruebas: la propia, la práctica, la escena, la pieza, `teoria.test.js`, `pruebas.test.js`, `avance.test.js`,
  `catalogo.test.js` y `papel-reglas.test.js` en verde (408).
