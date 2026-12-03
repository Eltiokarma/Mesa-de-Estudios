# Auditoría de contenido: «Termodinámica» (fisica.termodinamica)

3 dic 2026. La hizo un auditor externo que no escribió la unidad (cierre delegado, `docs/metodo/unidad/cierre-delegado.md`).
Se revisó idea por idea contra `docs/metodo/unidad/lecciones-e10-e11.md`.
- Contrato: `docs/plan-calidad.md` §3.
- Vara: `docs/molde-unidad.md`.
- Decisiones: `docs/etapa14/propuesta-fisica.md`.
- Lo que vio el lector en frío: `rutinas/frio/fisica.termodinamica.md`.

**Qué se revisó.**
- **La teoría** (`contenido/teoria/fisica/termodinamica.js`): las 6 ideas con sus momentos, los 90 ejemplos, el glosario y la cabecera.
- **La pieza** `nucleo/kit/piezas/fis-termo.js` y su prueba.
- **La práctica:** `plantillas/fis-termo/` (generador, casos y los 10 problemas de papel) y `plantillas/termodinamica/plantilla.json` (la escena vieja, en «Más mesas del tema»).
- **Lo compartido:**
  - `prediccionTD` y `estudiadaTD` de `nucleo/avance.js`, con su prueba: se comparó con la versión de `main` que `primera-ley` y `cuatro-procesos` conservan la Predice (misma pregunta y mismos ids);
  - `td-01` y `td-02` de `catalogo/pruebas/fisica.json` y `verificar.js`, con las dos formas recalculadas a mano;
  - la línea de `catalogo/cursos/fisica.json`.
- **La app a 390 px** con `--entera --lector`, en un servidor propio en el puerto 4600: 48 momentos, 90 ejemplos y 18 tarjetas, sin pantallas de error ni repetidas (md5). Se sacaron de nuevo dos veces, después de cada tanda de correcciones.
- **Validador con `calidad: 2` simulada** en 200 semillas: al empezar, sin hallazgos. Las correcciones de texto hicieron saltar el tope de palabras (reglas 1, 2, 4 y 5, el párrafo del globo, un paso de Mira) y dos fuentes de más de 140 caracteres, y una vez un «_» crudo en un «Vale si». Todo se acortó. Al cerrar, sin hallazgos.
- **`ecuaciones-ancho`** a 390 px: una ecuación partida después del «=» (ejemplo 1 de la idea 4). Se partió en dos pasos. Al cerrar: 63 pantallas, 453 renglones, ninguna se corta.
- **`papel-reglas`**: sin avisos de `fis-termo`.

## Física, contra `docs/investigacion/encargo-3/A-fisica.md` y la propuesta

- **Convención de signos:** una sola, la de la UNI y los libros de física: W es el trabajo que hace el gas, ΔU = Q − W. Se dice en Lee de las ideas 2 y 3, en los Datos de cada ejercicio y en las leyendas. Ningún distractor es correcto con la otra convención sin que el enunciado la descarte: todos dicen quién hace el trabajo («hace … al expandirse», «un pistón lo comprime con …», «¿cuánto trabajo hace el gas?»). Se revisaron los 90 ejemplos y 2400 casos generados. Lo que quedaba mal lo marcó el lector en frío (sección del lector, abajo).
- **Idea 1, energía interna:** la Predice compara dos cilindros con la misma cantidad de helio y la misma temperatura, y presiones distintas. La correcta es «la misma»; la de la presión (T7) se explica con la frecuencia de los choques. Bien. **Pero el dibujo era falso:** el cilindro de 6 L tenía el triple de partículas (la pieza dibujaba con densidad fija). Grave G1.
- **Adiabático e isotérmico:** el isotérmico se resuelve con ΔU = 0 y Q = W, con un gas ideal (Mira 3, Predice 4). El adiabático se ve en el juego: el modelo usa T · V^(2/3) constante para el helio y W = −ΔU; el texto decía que se enfría al expandirse pero la regla no decía nada de la compresión, que sí sale en el diésel. Se completó la regla (M3).
- **Carnot en kelvin:** el dato de los ejemplos dice «con las temperaturas en kelvin». Los distractores en °C están nombrados (88,1 %, 11,9 %). Bien.
- **Segunda ley:** la regla dice que un motor entre dos focos no convierte todo el calor en trabajo y que el calor no pasa solo de lo frío a lo caliente. No afirma más (nada de «la entropía siempre crece» ni del universo). El «=» de Carnot queda solo para el motor ideal (F38).
- **F13** (leer T en ΔU pide gas ideal con cantidad fija): la regla 3 decía «el gas se enfría» sin decir «ideal». Ahora dice «un gas ideal se enfría».
- **F37** (redondear al final): `igualdad-falsa` del validador, sin hallazgos en 200 semillas.

## Hechos de «En el mundo» (fuente primaria)

El sitio de NOAA (weather.gov) no está en la red permitida de la sesión: los datos de NOAA se tomaron de las páginas de weather.gov citadas por el buscador (hoja informativa de radiosondas y oficinas locales).

| Idea | Hecho | Verificación |
| --- | --- | --- |
| gas-ideal | La radiosonda: el globo sale «con un par de metros de ancho» y revienta «a unos 30 km» | NWS: el globo sale con unos 1,5 m (5 pies) y revienta con 6 a 8 m (20 a 25 pies), por encima de los 30 km (100 000 pies). Helio o hidrógeno: bien. Se ajustó el ancho y la altura |
| trabajo-area | El vapor de 1 g de agua ocupa unos 1,7 L y hace unos 170 J de 2260 J | NIST/tablas de vapor: 1,673 m³/kg a 100 °C, y 2257 kJ/kg. 101,3 · 1,67 ≈ 169 J. Bien. Juliaca: a 63 kPa (87 °C), unos 2,6 L/g; 63 · 2,6 ≈ 164 J. Bien |
| primera-ley | El diésel no tiene bujía; el aire comprimido pasa de 500 °C | Britannica: «typically in excess of 526 °C»; compresión de 14:1 a 22:1. Bien |
| cuatro-procesos | El aire seco que sube se enfría unos 10 °C por km | NWS, glosario: «dry adiabatic lapse rate», 9,8 °C/km (5,5 °F por 1000 pies). Bien |
| ciclo | Un auto a gasolina usa menos de un tercio de la energía del combustible | fueleconomy.gov, «Where the Energy Goes»: entre el 12 % y el 30 %, según el recorrido. Bien |
| maquina-termica | La refrigeradora abierta calienta la cocina | OpenStax University Physics 2: §4.3 explica la refrigeradora; la puerta abierta va en las preguntas conceptuales del capítulo 4 (la cocina se calienta). Se ajustó la fuente |

## Cuentas rehechas aparte

Con scripts propios en Python, que leen el enunciado que ve el alumno y no usan el código de la unidad (en el scratchpad del auditor, `recalc.py` y `recalc-prac.py`):
- Los 90 ejemplos, con sus 30 juegos de alternativas de nivel 3 y la explicación de cada distractor. Todos bien.
- Las seis Predice con sus distractores, las seis misiones (V = 4 L; 200 kPa hasta 6 L o 300 kPa hasta 5 L; Q − W = 200; adiabático; (Pa − 100)(Vb − 2) = 400; 1 − 300/500) y las seis preguntas de «En el mundo» (12 m³, 164 J, +550 J, 5 °C, 25 %, 400 J). Todas bien.
- «Así se resuelve» y «Ahora tú»: 200 semillas por idea, 2400 casos de 33 plantillas. Ninguna respuesta mal, ninguna opción repetida, ningún distractor a menos del 2 % de la correcta. Se repitió después de cambiar la pregunta de la idea 3.
- `fis-termo`: 300 semillas por idea y los 10 de papel, 1810 casos de 18 tipos. Todos bien.
- `td-01` (300 J y 450 J; 1200, 750, 900 y 1050, 750, 600) y `td-02` (330 J y 120 J; −570, −330, −120 y −480, −120, −180). Bien.

## Hallazgos

### Graves (un alumno aprende algo falso o no puede leerlo)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| G1 | L8 | idea 1, Predice, Mira y regla (pieza `fis-termo`) | «Misma cantidad de helio» en 2 L y 6 L, pero el de 6 L tenía 24 partículas y el de 2 L, 8: el dibujo empujaba a «el B tiene más» | La pieza dibuja siempre 12 partículas repartidas en el gas, lejos del termómetro. Prueba en `fis-termo.test.js` |

### Medias (el alumno se traba o duda)

| # | Lección | Dónde | Evidencia | Corrección |
| --- | --- | --- | --- | --- |
| M1 | L1 | reglas 1, 2, 4 y 5; Lee 4 | «(3/2) · n · R · T» partido en dos renglones; la regla 4 traía ocho igualdades en la prosa; «c_v = 1,5 · R» en Lee; «ΔU = 0» en la regla 5 | Prosa en palabras; las igualdades de los procesos, una por renglón en `ecuacion`. Prueba propia |
| M2 | L10 | idea 5, juego | En el ciclo chico (2 a 4 L) las cuatro puntas de flecha se pisaban en las esquinas | Flechas solo en los tramos de 40 o más, o en el más largo. Prueba en la pieza |
| M3 | física | regla 4 | El adiabático no decía qué pasa al comprimir | La regla lo dice. Después la acortó el tope de palabras; la compresión queda en el ejemplo 4 y en el diésel |
| M4 | L19 | «En el mundo» 1 y 6 | Globo «de un par de metros» y «a unos 30 km»; fuente de la refrigeradora sin la pregunta | Ajustados (tabla de arriba) |
| M5 | L1 | ejemplo 1 de la idea 4 | La cadena «Q = n · c_v · ΔT = 2 · 1,5 · 8,31 · 50 = ⏎ 1246,5 J» | Dos pasos |
| M6 | F13 | regla 3 | «el gas se enfría» sin «ideal» | «un gas ideal se enfría» |

### Menores

- `fis-termo`, presionFija: «W = 500 · (1) = 500 J». El paréntesis va solo si el cambio es negativo; arreglado también en el papel (p2). Prueba.
- En la práctica, las eficiencias de más de 100 % (150 %, unos 166,7 %) se descartan sin pensar; salen de un error real (dividir entre la fría). Se dejaron.
- Idea 3, ejemplo 11: «−700 J resta el trabajo dos veces» y «+700 J suma y lo cuenta dos veces» no son errores reales. Se dejaron (nivel 3 pide cuatro distractores).
- Idea 5, ejemplo 10 y `fis-termo` potencia: el watt (W) junto a W del trabajo. Se dejó; el dato dice «1 W = 1 J/s».
- Idea 2, ejemplo 15: «presión media de 60 kPa» en una jeringa que se expande sola (con la isoterma sale unos 55 kPa). Aceptable como dato.
- En las tarjetas, «400 ⏎ kPa» y «2 ⏎ L» se separan del número. Es de toda la app (no hay espacio duro); no se tocó.
- Idea 6, ejemplo 15 repite la pregunta de la Predice con otros números. Los ejemplos se ven después de la idea; se dejó.

## Lo que está bien y hay que copiar al molde

- Una sola convención de signos, con el dato en cada ejercicio y cada enunciado diciendo quién hace el trabajo: así ningún distractor es correcto con la otra convención.
- kPa y litros con 1 kPa · L = 1 J: el área del diagrama sale en joules sin convertir.
- Cada juego guarda la Predice: en el 1 no se ve U; en el 3, ΔU nunca baja de cero; en el 4 no está el isotérmico; en el 6 el aire no cambia.
- El ciclo como idea propia, antes de Carnot.

## Reglas que faltan en el validador

| Regla | Qué mira | ¿Automática? |
| --- | --- | --- |
| `prosa-ecuacion` | Ninguna igualdad ni fórmula de letras («n · R · T», «(3/2)») en la prosa de Lee, la regla, Mira o «En el mundo» | Sí. Está como prueba propia aquí |
| `misma-cantidad-mismo-dibujo` | Cuando el texto dice «la misma cantidad», las dos figuras llevan el mismo número de partículas | Sí, en la prueba de la pieza |
| `flechas-se-pisan` | Las puntas de flecha de un camino no se tocan entre sí | Sí, en la prueba de la pieza |
| `signo-en-pregunta` | Una pregunta «¿cuánto … recibe?» cuya respuesta es negativa y cuyo valor absoluto está entre las opciones | Sí |

## Correcciones (3 dic)

Todo lo grave y lo medio quedó corregido, y lo del lector en frío también (ver `rutinas/frio/fisica.termodinamica.md`, «Correcciones de la ronda 1»). Cada cambio con prueba que falla con la versión anterior:
- `fis-termo.test.js` (pieza): la misma cantidad de gas con las mismas partículas, dentro del gas y lejos del termómetro; en un ciclo chico las flechas no se pisan.
- `termodinamica.test.js`: ni Lee ni la regla traen igualdades en la prosa; las barras de Q y W dicen si la energía entra o sale.
- `fis-termo/generador.test.js`: paréntesis solo con un cambio de volumen negativo.

Se corrieron: la prueba de la unidad y de la pieza (24), `fis-termo` y `termodinamica` (las plantillas), `nucleo/avance.test.js` (80), `catalogo/pruebas/pruebas.test.js` (63), `catalogo/catalogo.test.js` (7), `papel-reglas` sin avisos de `fis-termo`, el validador con `calidad: 2` sin hallazgos, `ecuaciones-ancho` sin cortes y `npm run catalogo`. No se corrió `npm test` entero (lo corre la sesión al integrar).

**Decidido por la sesión (Gerson revisa después):**
- La Predice 1 conserva dos datos (qué es la energía interna y qué mide la temperatura): sin ellos la pregunta no se puede razonar, porque Temperatura y calor no habló de átomos. Se cambió el segundo para que no diga «se mueven igual de rápido».
- Los calores del motor van sin signo en las ideas 5 y 6, dicho en Lee, en Mira y en la regla, y la regla dice que su diferencia es el trabajo por la primera ley con ΔU = 0. No se usó la notación |Q|, que la UNI no usa.
