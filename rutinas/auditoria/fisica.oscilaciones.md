# Auditoría de contenido: «Movimiento armónico simple» (fisica.oscilaciones)

1 dic 2026. Auditor externo (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`), que no escribió la unidad.
Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §5b y §10. Decisiones: `docs/etapa11/propuesta-fisica.md`.
Lo que vio el lector en frío está en `rutinas/frio/fisica.oscilaciones.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/fisica/oscilaciones.js`: las 6 ideas con sus momentos, los 90 ejemplos, el glosario, el
  laboratorio y la cabecera.
- La pieza `nucleo/kit/piezas/fis-mas.js` y su prueba.
- La práctica `plantillas/fis-oscilaciones/` (18 tipos en 6 ideas): 3 semillas o más por tipo con el texto que ve el
  alumno, su papel (8 problemas, rehechos a mano) y su prueba. `plantillas/mas` y `plantillas/mas-horaria` solo llevan
  `rehacer: true`.
- Lo compartido: `prediccionOS`/`estudiadaOS` de `nucleo/avance.js` (y su prueba), `mas-01` y `mas-02` en
  `catalogo/pruebas/fisica.json` y `verificar.js`, la línea de `catalogo/cursos/fisica.json` y la sección «Oscilaciones,
  etapa 11» de `docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md`.
- La app a 390 px con `--entera --lector` (servidor propio, puerto 4543): 48 momentos y 90 ejemplos, sin pantallas de
  error ni capturas repetidas (md5).
- Validador con `calidad: 2` simulada en 200 semillas: sin hallazgos, antes y después de las correcciones.
- La física, contra `docs/investigacion/encargo-3/A-fisica.md`: **F05** (ya corregida: el paso 4 de «Mira» de la idea 1
  dice «sin esa proporción, no hay MAS», y el ejemplo 1.14 pone F = −b · x³ como recuperadora que no da MAS) y **F06**
  (la condición de la regla 6 ya dice «el resorte es horizontal (en el equilibrio no está estirado)»; quedaban usos de
  ½ · k · x² fuera de ese caso: M2 abajo).
- «Vale si»: resorte ideal y sin rozamiento en las ideas 1, 2 y 6; en el vertical, x desde el equilibrio colgado; en el
  péndulo, ángulo pequeño (unos 10° o menos), hilo que no se estira y aire que casi no frena. Bien.
- Fase en x = A · sen(ω · t + φ): con x(0) = A · sen φ y v(0) = A · ω · cos φ, φ = π/2 sale quieto de +A, 3π/2 de −A,
  0 pasa por el centro hacia +x y π hacia −x, como dice la condición. Los ejemplos 4.5, 4.9 y 4.11 y los generadores de
  ecuación (200 semillas) dan la fase con ese criterio.
- Resorte vertical: T = 2π · √(m/k) = 2π · √(δ/g) con k · δ = m · g. Bien en la regla, los 15 ejemplos y los generadores.

**Cuentas rehechas aparte** (scratchpad `e11/fisica-cierre/`, sin el código de la unidad ni su prueba):
- `rehacer.js` lee el enunciado de «Así se resuelve» y «Ahora tú», calcula con fórmulas propias (−k · x / m, k · A / m,
  2π√(m/k), 2π · n / t, T · √(factores), m · g / k, 4π² · δ / T², 2√δ con π² = 10, 2π / ω, ω · A, ω² · A, la fase de la
  ecuación, 2√L, g · T² / 40, ½ · k · A², A · √(k/m), ω · √(A² − x²)) y compara con la respuesta: 200 semillas por idea y
  por momento, 2400 casos; 0 diferencias de valor. Además revisa que nadie use π² = 10 sin tenerlo en Datos ni lo tenga
  en Datos sin usarlo: 0. Encontró los «1π» (M3).
- Los 90 ejemplos, uno por uno: cada respuesta y cada distractor de nivel 3 con la equivocación que nombra su explicación
  (por ejemplo 2.12: 0,16 s = √0,025, 40 s = √(40 · 40), 31,6 s con 500 g; 3.14: 25 cm = 1,6/2π). Sin diferencias.
- Las seis Predice con sus distractores (0,63 s; 0,56 s; 20 · cos 45° ≈ 14 cm; 1,5 J de 2 J), las seis preguntas de «En
  el mundo», el papel (8) y `mas-01`/`mas-02` (1,2 s y 1,5 s; 3 m/s y 1,5 m/s).
- π² = 10 aparece solo en ejercicios cuyos Datos traen «Convención del examen: π² = 10» (12 ejemplos, los generadores de
  las ideas 3 y 5 y 3 problemas del papel); nunca en Lee, Predice, Mira, la regla ni «En el mundo».

**Hechos de «En el mundo»**, contra la fuente:
- Hospitales sobre aisladores: la Norma E.030 exige aislamiento sísmico en la base a los establecimientos de salud nuevos
  de categoría A1 (segundo y tercer nivel) en las zonas sísmicas 4 y 3; la E.031 (DS 030-2019-VIVIENDA) da el diseño. La
  exigencia ya estaba en la E.030 de 2016 (DS 003-2016-VIVIENDA); la de 2018 la conserva en el art. 15. El texto decía
  «Desde 2018» (M4). No hay terremotos ni víctimas en el texto.
- Skylab: el «Body Mass Measuring Device» (experimento M172) era una silla sobre resortes que medía el período; NASM
  guarda la unidad de entrenamiento («Measurement Device, Body Mass, Skylab», A19790409000). Bien.
- Suspensión: OptimumG, Tech Tip «Springs & Dampers» (Giaraffa), 0,5 a 1,5 Hz en autos de pasajeros. δ = g/(2πf)² da
  24,8 cm a 1 Hz y 6,2 cm a 2 Hz. Bien.
- Toyota 1NZ-FE: 75,0 mm × 84,7 mm. A 3000 rpm: ω = 100π, v ≈ 13,3 m/s, a ≈ 4150 m/s² (unos 420 g). Bien.
- Richer, Cayena, 1672: el reloj atrasaba unos 2 min 28 s al día; Newton lo usa en los Principia (libro III). Bien.
- Taipei 101: 660 t (Guinness), 100 cm el 8 de agosto de 2015 en el tifón Soudelor (récord de su movimiento), máximo de
  diseño 1,5 m. Bien. Es viento, no sismo.

**Respaldo de los errores.** O1 (= BF17, Ambrose 2006) y O3 (González, Mellado y Ruiz 2005) con respaldo real en la
tabla del documento de investigación (líneas 61, 63 y 275). Los OS-* y OS-CM figuran como hipótesis de diseño (OS-CM:
«trampa de San Marcos 2020-I; sin estudio»); todos los códigos que usan la unidad y la práctica están en la tabla. O-PER
venía de la breve de ChatGPT sin verificar y no decía que era hipótesis (B4).

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

Ninguna.

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | 5 (cada ecuación en su línea) | reglas de las ideas 2, 3 y 5; 28 ecuaciones de ejemplos, «Mira», «Así se resuelve» y «Ahora tú» | El separador iba pegado al texto («'   ·   ω = '», «' = m · g   ·   '», «' = 0,5 J;   '»), y `nucleo/ecuacion.js` solo parte la línea con un separador suelto: «T = 2π√(m/k) · ω = √(k/m)» en un renglón | Separador suelto `'   ·   '` o `'   ;   '` entre las dos relaciones |
| M2 | 9 y F06 (½ · k · x² solo en el resorte horizontal) | idea 6: «En el mundo» (Taipei 101, un péndulo), ejemplos 6.2 y 6.5 («un oscilador», «en el centro el resorte no está estirado»), el dato `D.epe`, papel 6 y tipo `energia` de la práctica | E = ½ · k · A² para la esfera colgada; un «oscilador» sin decir horizontal | Taipei: E = ½ · m · ω² · A² (vale en todo MAS); «carrito con un resorte horizontal» en 6.2 y 6.5; el dato dice «la energía del resorte horizontal»; papel y práctica, «resorte horizontal» |
| M3 | 13 (notación) | idea 4, «Ahora tú» (33 de 200 semillas) | «1π m/s», «T = 2π/1π», «1π² m/s²» | `pis()` escribe «π» con coeficiente 1; lo mismo en π² |
| M4 | 13 (dato del mundo) | idea 1, «En el mundo» | «Desde 2018…»: la obligación de aislar hospitales A1 en zonas 3 y 4 ya estaba en la E.030 de 2016 | Sin año: «En las zonas del Perú con más sismos…»; la fuente sigue citando la E.030 vigente (2018, art. 15) y la E.031 |
| M5 | 10 (vocabulario) | `mas-01` y `mas-02` (prueba del tema) | «muelle» (en el Perú es el embarcadero) y «un caballito… se mece», que es un balanceo, no un vaivén de masa y resorte | «resorte»; el caballito «sube y baja» |
| M6 | 3 (resuelto con el paso) | idea 3, «Ahora tú» | «δ = 0,1 · 10 / 20 = 5 cm»: la igualdad no se cumple sin pasar por metros | «= 0,05 m = 5 cm», como en «Así se resuelve» |

### Baja (estilo)

| # | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- |
| B1 | idea 6, «Así se resuelve» tipo 1 | «se suelta desde 15 cm del centro» sin «sin rozamiento» (solo en Datos) | «…del centro, sin rozamiento» |
| B2 | «Ahora tú» de las ideas 1, 3 y 5 | 3 alternativas en vez de 4 cuando dos errores daban el mismo valor (m = 1 kg; δ = 25 cm; T = 1 s) | Casos que separan los errores (también lo pidió el lector) |
| B3 | idea 5, ejemplo 5.15 | «25 kg invierte la fracción»: 25 = k/(g · L), no es L/g invertida | Sin cambio (la cuenta es una equivocación posible); queda anotado |
| B4 | `docs/investigacion/…-ideas-erroneas.md`, «Oscilaciones, etapa 11» | O-PER «no verificado aquí», sin decir que cuenta como hipótesis | «mientras no se verifique, cuenta como hipótesis (así lo marca el generador)» |
| B5 | idea 6, «Ahora tú» tipo 2 | El error «resta las distancias» lleva el código OS-MITAD, que en la Predice es «la mitad de la energía» | Sin cambio: el código nombra la misma idea (proporción lineal en vez de cuadrática); anotado |

## Lo que está bien y hay que copiar al molde
- La prueba de la unidad rehace los 90 ejemplos con fórmulas propias y exige las letras de nivel 3 repartidas (6 por
  letra) y el color por magnitud (F y v nunca en la misma idea).
- «Mira» de la idea 2 hace ver por qué la amplitud no cambia el período (doble fuerza, doble camino) antes de la regla.
- El ejemplo 1.14 ya pone una fuerza recuperadora que no da MAS: F05 queda enseñada, no solo dicha.
- Los «En el mundo» usan la regla de su idea con otro objeto peruano o histórico, sin víctimas.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
| --- | --- |
| Un separador de dos relaciones va suelto (`'   ·   '`), nunca pegado a texto, o la línea no se parte | Sí: la prueba nueva de esta unidad («cada ecuación en su línea») |
| Ningún «1π», «1π²» ni «1 ·» como factor en lo que ve el alumno | Sí |
| «Ahora tú» trae siempre 4 alternativas (si dos errores coinciden, el caso no sirve) | Sí |
| En física, ½ · k · x² solo junto a «horizontal» (o la regla de un resorte acostado); en un péndulo, ½ · m · ω² · A² | Parcial: buscar «½ · k» en ideas con péndulo |
| Un dibujo de resorte con regla en cm usa la misma escala que la amplitud del enunciado (A = la marca de la regla) | Sí, en los generadores |

## Correcciones (1 dic)

Cada una con su prueba en `contenido/teoria/fisica/oscilaciones.test.js` («Auditoría del cierre»); las pruebas de M1, M2,
M3, M4 y M6 fallaron con el texto de antes (la de M1 encontró además las tres reglas con el separador pegado).

- **M1**: 28 ecuaciones con el separador suelto (script en el scratchpad) y las reglas de las ideas 2, 3 y 5 a mano.
- **M2**: Taipei 101 con ½ · m · ω² · A²; 6.2 y 6.5 con «carrito con un resorte horizontal»; `D.epe` dice
  «la energía del resorte horizontal»; papel 6 y tipo `energia` de `plantillas/fis-oscilaciones` con «resorte
  horizontal». La cuenta no cambia (×2,25; 0,04 m).
- **M3**: `pis()` y los dos formatos de π². Rehecho: 400 semillas sin «1π».
- **M4**: sin «Desde 2018».
- **M5**: `mas-01` (A y B) y `mas-02` (A y B) con «resorte»; el caballito «sube y baja». Las cuentas no cambian.
- **M6**: el estiramiento de «Ahora tú» pasa por metros.
- **B1, B2, B4**: corregidos. B2 cambió listas de casos: idea 1 sin m = 1 kg en `maxima`; idea 3 sin δ = 6,25 y 25 cm
  (ahora 12,25 y 49 cm: T = 0,7 s y 1,4 s), sin el caso g de 1 s y sin m, k con k/(m · g) = δ; idea 5 sin L = 0,25 m ni
  T = 1 s; ideas 2 y 5 sin T₀ = 1 s («1 · 2 = 2 s»). `rehacer.js` vuelve a dar 0 diferencias en 2400 casos.
- **B3, B5**: sin cambio.

**Para Gerson (decidido por la sesión):** ninguna decisión pendiente de contenido. Los dibujos de la pieza siguen siendo
de prueba (`data-prueba`), incluida la linterna nueva.
