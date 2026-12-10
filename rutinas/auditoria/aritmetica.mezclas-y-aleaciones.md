# Auditoría de contenido: «Mezclas y aleaciones» (aritmetica.mezclas-y-aleaciones)

10 dic 2026. Auditor del cierre delegado (Etapa 16), sin haber escrito la unidad. Contrato: `docs/plan-calidad.md` §3.
Vara: `docs/molde-unidad.md` §3–§10, `docs/metodo/unidad/reglas-validador.md` y `lecciones-e10-e11.md`. Propuesta:
`docs/etapa16/propuesta-aritmetica.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/aritmetica/mezclas-y-aleaciones.js` (v0.2.0, sin `calidad`): las 6 ideas con sus 8
  momentos, los 90 ejemplos, «Ahora tú» y «Así se resuelve» (200 semillas por idea), glosario, letras e historia.
- La pieza `nucleo/kit/piezas/arit-mezcla.js` y su prueba.
- La práctica `plantillas/mezclas-y-aleaciones/` (12 tipos, `casos.json`, `papel.json`) y los ítems mz-01 y mz-02 de
  `catalogo/pruebas/aritmetica.json` con su verificador.
- La app a 390 px con `--entera` (servidor propio en el puerto 4710): 48 momentos y 90 ejemplos, en
  `scratchpad/aritmetica/aud/lector/` (md5 sin repetidas, sin pantallas de error).

**Cuentas, rehechas aparte** (scripts en `scratchpad/aritmetica/aud/sc/`, que solo leen el texto que ve el alumno):
- `verif.js`: lee con expresiones regulares el enunciado de cada «Ahora tú» y cada «Así se resuelve» (19 formas, entre
  ellas agua o azúcar para la meta, hervir, merma, ganancia sobre la venta) y calcula la respuesta con sus propias
  fórmulas. **2400 casos (200 semillas × 6 ideas × 2), 0 fallas.** Los 3600 distractores de «Ahora tú» quedan a más del
  2 % de la correcta, con código y explicación.
- A mano, desde el enunciado: **los 90 ejemplos** (los 30 de nivel 3 con cada distractor y su error), las 6 Predice
  con sus distractores, las 6 misiones (únicas en la grilla), las 6 preguntas de «En el mundo», los 12 casos de
  `casos.json`, los 8 problemas del papel y las 4 formas de mz-01 y mz-02. **Todo cuadra.** Lo único viejo: la
  comprobación interna del ejemplo 13 de la idea 6 seguía con 60 g y 40 g (B5).
- Validador con `calidad: 2` simulada y 200 semillas: limpio antes y después de las correcciones.

**Hechos de «En el mundo», comprobados.**
1. SBS: la página oficial se llama «Cotización de oferta y demanda, tipo de cambio promedio ponderado» y el BCRP la
   describe como el promedio ponderado de las operaciones del día. Pero publica compra **y** venta, no «un solo precio» (M5).
2. Codex CXS 281-1971: leche evaporada con al menos 25 % de sólidos lácteos. Bien.
3. Cuadrado de Pearson: comprobado en guías de extensión (Colorado State, Ohio State, Oklahoma State). La fuente citada
   (Universidad de Puerto Rico, 2022) no se pudo ver: se cambió (M7). Maíz con unos 8 % y torta de soya con unos 44 %,
   valores de libro con «unos».
4. Diluciones en serie: OpenStax Microbiology 9.1 trata el conteo en placa con diluciones en serie (resumen del
   capítulo). La página no se pudo abrir (red); el texto ya va con cautela («de diez en diez» es lo habitual). Se deja.
5. FAO 2011, «Global food losses and food waste»: cerca de un tercio de los alimentos producidos **para consumo
   humano**. Comprobado; se ajustó el alcance.
6. Medalla de oro de Tokio 2020: 556 g, plata con al menos 6 g de oro. Bien.
- Historia: MacTutor (Yang Hui) sí trae el problema del cubo de jade y piedra de los Nueve capítulos; el texto era vago
  y se hizo concreto.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

Ninguna.

### Media (el alumno se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 4f, lección 8 (el juego adelanta la Predice) | Idea 3: juego (quinua de S/ 8 y S/ 14) y Predice (30 kg a S/ 12 con las mismas quinuas) | En la grilla del juego, 1 kg + 2 kg (o 2 + 4, 3 + 6) da la lectura «S/ 12: S/ 4 sobre S/ 8, S/ 2 bajo S/ 14». La Predice pide justo esa razón con 30 kg: basta escalar lo que el juego ya mostró. | Predice con otra tienda: quinua de S/ 9 y S/ 15, meta S/ 13 (mismas opciones 10, 20, 15 y 4 kg, mismos errores). |
| M2 | Lección 8 (dibujo que afirma algo falso), punto 4 | Pieza `arit-mezcla`, jarra; juego de la idea 2 (`jarraFig`) | Las tres jarras tienen el líquido siempre a media altura: «Agua 0 L» se dibuja con agua, y la jarra de 16 L es igual a la de 3 L. Solo la tira cuenta. | `nivel` en la jarra (0 a 1): el líquido sube con los litros y con 0 va vacía; las tres del mismo tamaño (caben 16 L). |
| M3 | Notación: una letra con dos sentidos | Idea 6, regla y `letras` | L es la ley y, en las ideas 2 a 5, «L» es litros («20 L»). | Avisar en la regla: «Su ley, L (esta L no es la de litros)…» (la notación de academia se conserva, molde §3 punto 13). |
| M4 | Lección 6 (concordancia en lo generado) | «Así se resuelve» de la idea 1 (`elLa`); `opcionesRR` de la idea 4; `inicioRR`; `ahoraTu` de la idea 5 | «la pasas» (semillas 1, 4…); «se fue parte del pulpa, y el agua no lo repone»; «Restar del pulpa»; «se sacan 1 L»; «se reparte entre las 72 unidades». | `elLa` con plural; `fem` en néctar y salmuera con `delP` y `loP`; «se saca» con 1; «los 72 L / kg». |
| M5 | 10 (credibilidad), «En el mundo» | Idea 1, párrafo 1 | «La SBS publica un solo precio para ese día»: publica uno de compra y uno de venta. | «publica para ese día un solo precio de compra y uno de venta». |
| M6 | Lección 1 (nada solo en otro renglón) | Todo «S/ » de la unidad (458) | Captura `ej-precio-medio-04`: «costó S/» al final del renglón y «150» en el siguiente. Tanto por ciento, el modelo, usa espacio duro (252 veces). | «S/» + espacio duro en toda la unidad. |
| M7 | «En el mundo» con fuente comprobable | Idea 3, `fuente` | La guía de la Universidad de Puerto Rico (2022) no se pudo ver; el método sí está en guías que se pueden abrir. | Citar Colorado State University Extension (ficha 1.618) y Ohio State University. |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección |
|---|---|---|---|---|
| B1 | Lección 15 | «En el mundo» de las ideas 1 y 2 | Los `siFuera` de 3,71 (dólares cruzados), 75 kg y 87,5 kg no dicen la cuenta de su error. | Decirla: «Cruzar los dólares con los precios da 3,71…», «Restar 25 de los 100 kg da 75…». |
| B2 | Notación | Idea 6: Mira, regla, ejemplos 7, 10 y 12 | La ley va con tres decimales («0,750») en unos sitios y con dos («0,75») en otros. | Tres decimales en toda la unidad. |
| B3 | Códigos de error | Idea 5, «Ahora tú» tipo ax (`pct`); idea 6 (`gramos`, `razon`) | MZ-K100 («quilates como porcentaje») marcaba el 20 % de los litros; MZ-BASE y MZ-K100 se usaban más allá de su definición. | ax → MZ-BASE; definiciones de MZ-BASE y MZ-K100 ampliadas en el catálogo de errores. |
| B4 | Glosario | «parte pura» | «Lo que se sigue dentro de una mezcla» se lee como «lo que viene después». | «Lo que se cuenta aparte dentro de una mezcla». |
| B5 | Cuentas | `comprobar('ejemplos de la idea 6')` y su comentario | Comprobaba 60 g + 40 g (0,890) cuando el ejemplo ya es 80 g + 20 g (0,920). | Actualizado. |
| B6 | Prueba del curso | mz-02, forma B | Trigo de S/ 5 y S/ 9 con meta S/ 8: los mismos precios y la misma meta que el ejemplo 6 de la idea 3. | Cebada de S/ 4 y S/ 9, meta S/ 7, 50 kg (20 kg; 30, 25 y 3 los errores). |
| B7 | Historia | `historia.texto` | «un objeto junta materiales de masas distintas» es vago. | El cubo de jade y piedra (MacTutor). |
| B8 | Práctica | `papel.json` | 8 problemas: 3 de retirar y reponer, ninguno de la idea 5 (venta); la A es la correcta 3 de 8. Lo arma `papel-generador.js` con semillas fijas. | Resuelto en la ronda del lector: semillas elegidas por idea, con `origen` propio. |
| B9 | Datos | Ejemplo 1.10 «Diez veces más de cada uno» | La respuesta (S/ 12) está en el enunciado. Es a propósito: la idea es que el tamaño no cambia el precio. | Queda; se anota. |
| B10 | Dibujo | Ejemplos 3.6 y 3.8 | La figura trae las restas del aspa hechas («9 − 8 = 1»), un paso del resuelto. No trae la respuesta. | Queda (es el planteamiento del aspa). |

## Lo que está bien y hay que copiar al molde

- Un hilo único y explícito (se suman cantidades y lo que cada una trae; los precios, porcentajes y leyes no) que la
  regla de cada idea repite con su magnitud.
- Datos sin el paso hecho: fórmulas generales (precio medio, parte pura, aspa como razón inversa) y ningún consejo.
- Cada distractor de los generadores guarda su valor (`_v`) y la prueba de la unidad lo rehace desde el error.
- Mapa de colores por magnitud igual al de Tanto por ciento (cantidad naranja, valor por unidad turquesa), con prueba.
- «Ahora tú» llega al nivel de San Marcos (2019-I a 2026-II) en las seis ideas.

## Reglas que faltan en el contrato o el validador

| Regla | ¿Automática? |
|---|---|
| **El juego no puede mostrar la Predice con los mismos valores** (M1): si la Predice usa los valores fijos del juego, ninguna celda de la grilla debe dar su meta. | Sí: recorrer la grilla y buscar en la lectura la meta de la Predice cuando sus datos repiten los del juego. |
| **Unidad monetaria pegada al número** (M6): «S/», «US$», «°C» con espacio duro. | Sí: `texto-crudo` puede buscar «S/ » con espacio común seguido de cifra. |
| **Un recipiente vacío no se dibuja con líquido** (M2). | Parcial: en piezas con cantidades, prueba de que 0 no dibuja relleno. |
| **Una letra de fórmula que coincide con una unidad de la misma unidad** (L de ley y L de litros) lleva aviso. | Sí: cruzar `letras` con las unidades que aparecen en la unidad. |

## Correcciones (10 dic)

Todas con prueba que falla con la versión del constructor (comprobado con una copia en `scratchpad/aritmetica/aud/m2/`:
6 pruebas nuevas en rojo, más la de «S/»).

- **M1:** Predice de la idea 3 con quinua de S/ 9 y S/ 15 y meta S/ 13: pregunta, datos, `siFuera`, dibujo, revelar
  (90 + 300 = 390), coincide, Mira (aspa y pasos) y la clave reservada `t|30|9|15|13`. Cuentas: 30 × 2/6 = 10 kg;
  20 (al revés), 15 (mitad, sale S/ 12), 4 (13 − 9). Prueba: «auditor M1».
- **M2:** `nivel` en la jarra de la pieza y en `jarraFig`. Prueba en `arit-mezcla.test.js`; figura revisada en
  `scratchpad/aritmetica/aud/figs.png`.
- **M3:** aviso en la regla de la idea 6 (regla en 60 palabras). Prueba «auditor M3 y B».
- **M4:** `elLa`, `delP`/`loP`, «se saca 1 L», «los N L/kg». Prueba con 200 semillas.
- **M5, M7, FAO:** textos y fuente cambiados; la `fuente` en ≤ 140 caracteres. Prueba «auditor M5».
- **M6:** 458 «S/ » con espacio duro; dos pruebas de la unidad ajustadas. Prueba «auditor M6».
- **B1–B7:** hechos como dice la tabla. B6 en `catalogo/pruebas/aritmetica.json` (solo el bloque mz-02);
  `pruebas.test.js` en verde (la primera versión de B daba 3 kg, que copiaba un número del enunciado y la prueba lo marcó).
- **Quedan:** B9 y B10 (a propósito). B8 se resolvió en la ronda del lector.
- Después: validador con `calidad: 2` y 200 semillas, limpio; `verif.js`, 2400 de 2400; pruebas de la unidad, la
  pieza, el generador y la prueba del curso en verde.
- Lector en frío, ronda 1: corregido todo lo que marcó (ver `rutinas/frio/aritmetica.mezclas-y-aleaciones.md`,
  «Correcciones de la ronda 1»), y el papel ya trae un problema por idea con las letras repartidas (B8 resuelto).
