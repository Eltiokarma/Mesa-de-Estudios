# Auditoría de contenido: «Polígonos regulares» (geometria.poligonos-regulares)

2 dic 2026. Auditor externo con criterio delegado (cierre de la Etapa 11, `docs/metodo/unidad/cierre-delegado.md`), que no
escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Vara: `docs/molde-unidad.md` §5, §5b y §10. Reglas automáticas:
`docs/metodo/unidad/reglas-validador.md`. Decisiones: `docs/etapa11/propuesta-geometria.md` (§6, §7b, §9 y «Decisiones
chicas»). Lo que vio el lector en frío está en `rutinas/frio/geometria.poligonos-regulares.md`.

**Qué se revisó.**
- La teoría `contenido/teoria/geometria/poligonos-regulares.js` (sin `calidad: 2`): 5 ideas con sus momentos y «En el
  mundo», los 75 ejemplos, «Ahora tú» y «Así se resuelve», el glosario y las mesas.
- El bloque `regular` de `nucleo/kit/piezas/geo-objeto.js` (sin cambios en el cierre).
- La práctica `plantillas/geo-poligonos/` (20 tipos, `casos.json`, `papel.json` de 8) y la reserva pr-01 y pr-02.
- La app a 390 px con `--entera --lector` en un servidor propio (puerto 4546): 40 momentos y 75 ejemplos, antes y después
  de las correcciones. Capturas: `…/scratchpad/e11/geometria-cierre/lector/` (antes, 115) y `…/final/` (después), sin
  pantallas de error ni repetidas por md5.

**Cuentas.** Rehechas con scripts propios en `…/scratchpad/e11/geometria-cierre/aud/` (`cuentas.js`, `cuentas2.js`,
`gen.js`, `volcar.js`), que de la unidad solo leen el texto. Camino distinto del de la unidad: trigonometría
(2R·sen(180°/n), R·cos(180°/n), área n·R²·sen(360°/n)/2) donde la unidad usa Pitágoras y los notables; la sección áurea
con 1/φ y la diagonal con 2ℓ·sen 54°.
- **2 000 casos** de «Ahora tú» y «Así se resuelve» (200 semillas de cada uno por idea): todos bien, una sola correcta;
  ningún distractor a menos del 2 % (la unidad ya lo prueba en 400 semillas).
- **70 problemas** del generador (3 semillas por cada uno de los 20 tipos, más los 8 del papel y pr-01 y pr-02): todos
  bien.
- A mano: **los 25 ejemplos de nivel 3** con cada alternativa y su explicación, los 50 de nivel 1 y 2, **las 5
  predicciones con sus distractores** (72° · 36°, 144°, 18°; 77,28 · 83,68, 154,56, 32; 3 · 5,2, 6, 9; 7,65 · 7,07, 2,93,
  7,85; 7,28 · 9, 6,36, 2,78) y las **5 preguntas de «En el mundo»** (90°; el de 6 caras; 1,73 m; 5,18; 12,36 cm).
- Validador con `calidad: 2` simulada (`Teoria.problemas`, 200 semillas): 0 problemas antes y después.
  `herramientas/ecuaciones-ancho.js`: 0 ecuaciones partidas antes y después.

## Hallazgos

### Alta (el alumno no puede resolver o aprende algo falso)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| A1 | 10, 13 | Idea 4, ejemplos 11 y 13 | Dos distractores no valen lo que dice su explicación: «16,08 cm suma doce flechas» con R = 6 (doce flechas dan 9,65: 16,08 es la del radio 10); «1,61 cm suma doce flechas» con R = 4 (dan 6,43); «12,43 cm es el perímetro de cuatro lados» (da 12,42). | Rehacer los valores; prueba que los compara con la geometría. |
| A2 | 1, 8 | Mira de la idea 1, «Así se resuelve» de las ideas 1 y 5, «En el mundo» de la idea 5, Mira y revelar de la idea 4 | Las figuras de cerca (`zoom`) dibujaban el polígono entero: el svg no recorta (kit.css le deja `overflow: visible`), y el decágono tapaba el título y la barra de avance, y se salía de la tarjeta. La prueba de la unidad solo miraba los rótulos. | Recortar a la vista todo trazo, región, objeto y circunferencia; prueba que mide cada coordenada del svg contra su lienzo. |
| A3 | 13 | «En el mundo» de la idea 4 | «Con 192 lados, el perímetro entre el diámetro le dio π ≈ 3,14»: Liu Hui acotó π con **áreas** de los polígonos inscritos (MacTutor; Wikipedia, «Liu Hui's π algorithm»), no con perímetros. | Decir que calculó el área de cada polígono. |

### Media (se traba o duda)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| M1 | 13 | Idea 1, ejemplos 11 y 13 | El resuelto empieza con «cada ficha tiene ángulo interior de 108°», pero los Datos no traen θ = 360°/n: el 108° sale de la nada. | Agregar el ángulo central a los Datos y un primer paso con la cuenta. |
| M2 | 5, 10 | Idea 2: ejemplos 2, 4, 5, 13 y 14; «Así se resuelve» (7 de 200) y «Ahora tú» (1 de 200) | «S = 173,76 cm²» con «=» en un octógono de lado 6 y apotema «7,24» (redondeada): el octógono tiene 173,82. Lo mismo en el hexágono (166,32 frente a 166,28), el dodecágono (44,76 frente a 44,78), el pentágono («P = 58,8», 58,78). Encargo, punto 2. | «≈» en el resultado cuando no coincide con el polígono de verdad hasta el centésimo; prueba en 200 semillas. |
| M3 | 5 | Idea 3 ejemplo 13; idea 5 ejemplo 12 | «3R√3 ÷ 6R» se lee como 3R√3 ÷ 6 · R; «(1 + √5) ÷ (1 + √5)/2» se lee como ½ (lección de Relaciones métricas, A3). | Fracciones; la parte mayor como fracción en toda ecuación de la idea 5. |
| M4 | 13 | «En el mundo» de la idea 2 | La fuente (Petroski, *The Pencil*) no se pudo verificar, como ya decía la propuesta. | Fuente primaria verificable: Faber-Castell, «Company history» (el lápiz pasó de redondo a hexagonal porque los redondos rodaban de la mesa). |
| M5 | 13 | «En el mundo» de la idea 5 | «De ahí sacó la cuerda de 72° y desde esas dos armó todas las demás»: en *Almagesto* I.10 Ptolomeo usa también las cuerdas del hexágono, el cuadrado y el triángulo, y los teoremas de la diferencia y la mitad del arco. | «Con unas pocas cuerdas más y teoremas sobre cuerdas armó las demás». |
| M6 | 13 | Fuente de «En el mundo» de la idea 1 | «§2.1»: los tres mosaicos regulares están en §1.3 («Edge-to-edge tilings by regular polygons»), y §2.1 trata los uniformes (comprobado en fuentes secundarias; el libro no se pudo abrir). | «§1.3 y §2.1». |
| M7 | 13 | Predice de las ideas 3 y 5 (señalado por el lector) | Con los Datos no se puede razonar la respuesta: en la 3 nada dice que el centro es el baricentro; en la 5, solo el lado y 108°. | Ver «Correcciones de la ronda 1» en `rutinas/frio/`. |

### Baja (estilo)

| # | Punto | Dónde | Evidencia | Corrección propuesta |
|---|---|---|---|---|
| B1 | 1, 8 | «En el mundo» de la idea 1; Predice de la idea 5 | Las losetas y la pelota salían chicas (un tercio del ancho), y el hueco entre losetas no se marcaba (encargo, punto 4). | Losetas a 300 de alto con el hueco en carmín; pelota a 320. |
| B2 | 5 | Datos de la idea 5 | «ℓ₁₀ = R(√5 − 1) ÷ 2» en Datos y la regla con fracción. | Fracción en todas. |
| B3 | 5 | Idea 4, «Ahora tú» | «≈ 7 cm» y «≈ 14 cm» en distractores exactos (medio lado del hexágono). | Sin corregir: el «≈» de más no engaña. |
| B4 | 13 | Idea 4, ejemplo 14 | «√50 + 1 cm» como distractor, y una cuerda de 14 cm en radio 25 que apiñaba A, M, P y B en el dibujo. | Cuerda de 48 cm: OM = 7, AP = 30; distractores 24 (media cuerda), 18 (flecha), 7 (distancia), 42 (suma de catetos). |

**Lo que se revisó y está bien.** Las cinco misiones (por fuerza bruta en su grilla las prueba la unidad), «En el mundo»
del Webb (NASA: 18 segmentos de 1,32 m entre caras; un informe técnico de la NASA da 1,52 m de punta a punta, que es lo que
da la regla), Ptolomeo con 37p 4′ 55″ (Toomer; la Britannica de 1911 da lo mismo), «unos 77 m²» (el octógono de lado 4
tiene 77,25) y «unos 7,65 cm» (7,654): los dos «unos» son de verdad. No hay números de miles sin espacio ni triángulos
rectángulos sin querer (el rombo de «Ahora tú» nunca tiene 90°). Ninguna ecuación se parte después de «=».

## Lo que está bien y hay que copiar al molde

- La decisión de la propuesta de dar polígonos no notables solo con medidas que, redondeadas, cumplen Pitágoras (la unidad
  las filtra con `sirve`): ningún enunciado describe un polígono imposible.
- Las figuras de polígonos regulares sin números en los largos que se piden: la forma fija todas las razones, y un número
  falso sería peor que ninguno.
- Las pruebas propias que rehacen «Ahora tú» con coordenadas y bisección desde el texto (sin las fórmulas de la unidad).

## Reglas que faltan en el contrato o el validador

| Regla | Qué pide | ¿Automática? |
|---|---|---|
| `figura-dentro` | Ningún trazo, círculo, polígono ni texto de una figura cae fuera de su lienzo (el svg no recorta). | Sí: `fueraDelLienzo()` de la prueba de esta unidad sirve para todas las piezas; corre en milisegundos por figura. |
| `area-redondeada` | Un resultado que sale de datos redondeados se escribe con «≈» si no coincide con el valor de verdad a los decimales que muestra. | Solo por unidad (hace falta saber el valor de verdad). |
| `distractor-explicado` | La explicación de cada distractor da su valor (ya en «Lo que sigue a mano»); en geometría, rehecha con la figura. | Por unidad: aquí, prueba propia para los ejemplos 11 y 13 de la idea 4. |
| `division-ambigua` | Ningún «÷» delante de una fracción ni de un producto con letra («÷ 6R»). | Sí, en las ecuaciones: dos expresiones regulares (prueba «cierre M3»). |

## Correcciones (2 dic)

Todas con su prueba en `contenido/teoria/geometria/poligonos-regulares.test.js` (bloque «Cierre con criterio delegado»),
que falla con la versión anterior: A1, M1, M2, M3, M4–M6 y las de Predice leen el texto que tenía el defecto; la de
figuras se comprobó desactivando el recorte (24 figuras se salían).

| Hallazgo | Qué se hizo |
|---|---|
| A1 | Ejemplo 11: 16,08 → 9,65 («es ℓ₁₂², sin sacar la raíz»: con 2R = 12 coincide con las doce flechas) y 12,43 → 12,42. Ejemplo 13: 1,61 → 6,43. |
| A2 | `recortaVista()` en `fg()`: cada trazo se corta en el borde de la vista (Liang–Barsky), las regiones con Sutherland–Hodgman, se callan las letras de fuera y se quitan el objeto o la circunferencia que no caben. El decágono inscrito de la idea 5 (resuelve y mundo) va entero, sin `zoom`, a 300 de alto. Prueba nueva en «todas las figuras caben». |
| A3 | «Con esos lados calculó el área de cada polígono, y con 192 lados propuso: π ≈ 3,14». |
| M1 | `D_CEN` en los Datos y un primer paso «360° ÷ 5 = 72° → 180° − 72° = 108°» en los dos. |
| M2 | Ejemplos con «≈»; en el código, `igS()` compara con el área de verdad (`areaReal`) para la respuesta de «Así se resuelve» y la correcta de «Ahora tú». |
| M3 | `frac('3R√3', '6R')`; «ℓ = d ÷ φ = (1 + √5) · 2/(1 + √5)»; la parte mayor como fracción en los ejemplos 1, 3, 6 y 11, en las dos soluciones generadas y en `D_DEC`. |
| M4 | Párrafo y fuente con Faber-Castell. En la propuesta queda anotado. |
| M5, M6 | Texto de Ptolomeo y fuente de Grünbaum corregidos. |
| M7 | Ver `rutinas/frio/geometria.poligonos-regulares.md`. |
| B1, B2, B4 | Hechos. B3 queda. |

Quedan para Gerson: los dibujos de prueba que el lector no reconoció (el lápiz y la pileta: ya llevan `data-prueba`), y si
el «Ahora tú» de la idea 3 debe seguir dando los seis valores de los notables para que el alumno elija (así lo pide el
contrato cuando se practica elegir; el lector sintió que regalaba la respuesta). Decidido por la sesión: se quedan.
