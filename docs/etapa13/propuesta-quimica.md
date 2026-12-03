# Propuesta de ideas: «Soluciones y coloides»

`quimica.soluciones` · Etapa 13 del plan de calidad, sexta y última unidad de la rama «Cálculos químicos» (viene después
de «Líquidos, sólidos y cambios de estado») · fases 1 a 5 con criterio delegado (`docs/metodo/unidad/etapa-delegada.md`,
lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`) · 3 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** Las dos decisiones más grandes son
**seis ideas** (los porcentajes se separan de la molaridad) y **la notación**: M sigue siendo la masa molar, como en todo
el curso, y la molaridad se escribe C; la «M» de los exámenes («0,5 M») se presenta como unidad, «0,5 molar».

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), `docs/teoria.md` (4e a 4k y §5), las decisiones de
las etapas 2 a 5, la propuesta de química de la etapa 12 y la auditoría y el informe de frío de «Líquidos, sólidos y
cambios de estado» (la unidad anterior), `liquidos-y-solidos.js` (mapa, cabecera, idea 1 en código, su prueba), la
investigación de ChatGPT (`docs/investigacion/etapa13/quimica.soluciones.md`, por verificar), `gases-soluciones-ideas-erroneas.md`
(SO1 a SO16 y la actualización del 1 dic), `encargo-3/A-quimica.md` (Q14) y `B-errores-quimica.md` (BQ11, BQ21, BQ22), la
teoría de hoy (`soluciones.js`, v0.2.0: cinco ideas sin ejemplos, misiones, leyenda, Datos ni «En el mundo»), su ficha
en `catalogo/cursos/quimica.json`, sus plantillas (`soluciones`, escena con motor; `soluciones-meq-ppm`, generador
compartido con Estequiometría; `quimica-conceptos`, compartida), las 14 preguntas de San Marcos de la unidad en
`docs/datos/admision-unmsm.csv` y los pares qui-04 y qui-05 de `catalogo/pruebas/quimica.json`.

---

## 0. Qué pregunta la admisión

- **San Marcos** (14 filas, 2019-I a 2027-I): miliequivalentes y normalidad (6: mEq de un ion, volumen con tantos mEq,
  mezclas de sales, sueros; trampa: olvidar la carga o confundir mEq con Eq), dilución (2; trampa: tomar el agua añadida
  como volumen final), partes por millón (2; trampa: litros a metros cúbicos, gramos a kilogramos), porcentaje masa-volumen
  desde la molaridad (trampa: potencia de diez), molaridad desde porcentaje en masa y densidad, porcentaje en volumen.
- **UNI** (solucionarios 2015 y 2017, sílabo CEPRE-UNI): coloides (Tyndall, fases, separación), porcentaje y densidad a
  molaridad para diluir, masa de un hidrato para una molaridad, pureza y volumen de una solución que reacciona; curvas
  de solubilidad, molalidad y fracción molar.
- Orden del examen: sistemas dispersos → solubilidad → porcentajes y ppm → molaridad y molalidad → dilución y mezcla →
  reacción en solución con equivalentes. Es el orden de las ideas.

## 1. Diagnóstico de la teoría actual

1. Cinco ideas **sin ejemplos, misiones, leyenda, Datos ni «En el mundo»**; la unidad no tiene `letras`, `pregunta`,
   `aprendizaje` ni `actividad`.
2. **Las bolitas de soluto van con colores de variable** (naranja y verde), contra la decisión de la etapa 2 (un dibujo
   es de partículas o de variables). La masa iba en verde junto al carmín de c.
3. **c carmín y T sin color propio**: en química T es carmín desde Estado gaseoso; aquí chocaban.
4. **Juegos que delatan su Predice**: la lectura del juego 1 decía «no se asientan ni se filtran» y la Predice preguntaba
   por el filtro; el juego 2 dibujaba la raya de lo que sobra al enfriar, lo mismo que pedía su Predice; el juego 3
   comparaba bolitas por volumen y la Predice comparaba dos vasos.
5. Una sola idea juntaba porcentajes, molaridad, molalidad y normalidad: la regla no cabía y «Ahora tú» no llegaba a los
   pasos de examen (densidad, ppm, mEq).
6. «Ahora tú» con 2 o 3 opciones, `siFuera` sin el valor del error, sin Datos.

## 2. Qué se queda, qué cambia y qué sale

- **Se quedan**: el reposo de una hora (juego 1), la curva del KNO₃ y del NaCl con el motor de la escena
  (`plantillas/soluciones/motor.js`, tabla de solubilidad), el vaso que se diluye (juego 5), la titulación (juego 6) y las
  dos mesas del laboratorio (mezcla de dos soluciones y las dos sales en la curva).
- **Cambia** la Predice de las cinco ideas que conservan su id (ver §6) y la notación (C molaridad; M sigue siendo la masa molar).
- **Entra** `porcentajes` (idea 3): % m/m, % m/v, % v/v y ppm, con la densidad que los une.
- **Sale** la normalidad como fórmula suelta de la idea de concentración: pasa a la idea 6, donde un equivalente
  reacciona con otro (lo que Estequiometría ya presentó con θ y #eq).
- **Plantillas**: la escena `soluciones` va a «Más mesas del tema» con `"rehacer": true` (su motor sigue siendo el de la
  teoría y de la práctica nueva); `soluciones-meq-ppm` también (`"rehacer": true`: ya lo era en Estequiometría); sus mEq,
  ppm y porcentajes pasan a la práctica nueva, escritos otra vez sobre la teoría de esta unidad. Práctica nueva
  `soluciones-practica` con `TIPOS_POR_IDEA`. `quimica-conceptos` sigue en la ficha (compartida; su papel ya pasa).

## 3. Las ideas, en orden

| # | `id` | Título | `aprendizaje` |
| --- | --- | --- | --- |
| 1 | `sistemas-dispersos` | Solución, coloide o suspensión | Lo disperso se nombra por su tamaño: en la solución son moléculas o iones sueltos; el coloide no se asienta; la suspensión sí. Lo disuelto sigue ahí y pesa. |
| 2 | `curva-solubilidad` | Cuánto cabe en el agua | La solubilidad es lo máximo que se disuelve en 100 g de agua a cada temperatura; lo que pasa de ahí queda sólido, por más que se agite. |
| 3 | `porcentajes` (nueva) | Porcentajes y partes por millón | Un porcentaje compara soluto con solución: en masa, en masa por volumen o en volumen. Las ppm son mg por kg; la densidad une masa y volumen. |
| 4 | `concentracion` | Molaridad: moles por litro | La molaridad cuenta moles de soluto por litro de solución; la molalidad, por kilogramo de solvente. Más soluto no es más concentrado si hay más volumen. |
| 5 | `diluir-y-retirar` | Diluir, retirar y mezclar | Al añadir agua, los moles se conservan y la molaridad baja; al retirar una parte, la molaridad no cambia; al mezclar se suman los moles. |
| 6 | `estequiometria-solucion` | Reaccionar en solución | En solución, los moles de cada reactivo son C · V y reaccionan según los coeficientes; con equivalentes, N · V de uno iguala N · V del otro. |

**Qué da por sabido cada una**: el mol y la masa molar (Mol y composición), los coeficientes, θ y el equivalente
(Estequiometría: se agrega a `requiere`), el porcentaje (Aritmética) y la densidad como masa entre volumen (Materia y
energía). La idea 1 estrena soluto, solvente y m_sol = m_sto + m_ste; la 2 usa «solución»; la 3 usa m_sol de la idea 1;
la 4 usa la densidad de la idea 3 para pasar de % a C; la 5 usa C = n/V de la idea 4; la 6 usa n = C · V de la 4 y la 5.

## 4. Objeto de la primera pantalla

Pieza nueva `quim-soluciones` (dibujo de prueba, `data-prueba`), vista `objeto`, en tinta: tres vasos en la mesa (agua
con azúcar, leche, agua turbia del río) (1), un vaso con sal en el fondo y una cuchara (2), una bolsa de suero de hospital
con su etiqueta «NaCl 0,9 %» (3), un matraz aforado con su marca y un sobre de glucosa (4), una botella de jarabe
concentrado y una jarra de agua (5) y una bureta sobre un matraz (6). Otras vistas: `balanza` (frasco tapado y sobre, para
la Predice 1), `barra` (la masa de la solución como columna: el soluto abajo, el agua arriba, con su escala de %),
`botellas` (dos frascos opacos con su etiqueta, para la Predice 4: el volumen no se ve) y `matraz` (el juego 4).

## 5. Misión de «Juega»

| Idea | Juego | Misión |
| --- | --- | --- |
| 1 | Vaso en reposo (una hora en 6 s, se anima); tres sistemas | Elige el sistema en que lo disperso termina en el fondo después de una hora. |
| 2 | Curva del KNO₃ con el punto (temperatura, masa echada) | Con 80 g de KNO₃, busca la temperatura más baja a la que se disuelve todo. |
| 3 | Barra de la solución: gramos de sal y gramos de agua | Prepara una solución con 20 % de sal en masa. |
| 4 | Matraz de 250 mL: gramos de glucosa; las bolitas son de 0,05 mol | Prepara una solución de glucosa 1 mol/L. |
| 5 | Dos vasos: el inicio y el que recibe agua | Diluye hasta que la molaridad quede en la cuarta parte. |
| 6 | Titulación: NaOH 0,10 mol/L en 20 mL de HCl 0,10 mol/L | Agrega la base justa: que no quede ácido ni sobre base. |

## 6. La predicción de cada idea

| Idea | Pregunta | Correcta | Distractores (error) |
| --- | --- | --- | --- |
| 1 | Frasco tapado con agua (300 g en la balanza) más 20 g de azúcar que se disuelve | 320 g | 300 g, el disuelto no pesa (SO3) · menos de 320 g, se derrite (SO1) · no se puede saber, es otra sustancia (NUEV, Landau 2014) |
| 2 | 100 g de agua con 50 g de sal a 20 °C (caben 36 g), ya no cambia; se agita 10 minutos más | Siguen unos 14 g en el fondo | se disuelve toda si agitas bastante (QM-AGITAR) · se disuelve un poco más, agitar sube el máximo (QM-AGITAR) |
| 3 | Salmuera: 10 g de sal en 100 mL que pesan 107 g; ¿su % en masa? | Menos de 10 %: unos 9,3 % | justo 10 % (SO14, m/v = m/m) · más de 10 %: 10,3 %, entre el agua (SO16) |
| 4 | Dos frascos con 0,2 mol de glucosa: 0,8 mol/L y 0,4 mol/L; ¿cuál tiene más volumen? | El de 0,4 mol/L | el de 0,8 mol/L (SO9, 39,5 % en Raviolo y Farré 2018) · iguales (SO7) · falta la masa (SO14) |
| 5 | De 250 mL de azúcar 0,30 mol/L sirves 50 mL; ¿qué molaridad queda en la botella? | 0,30 mol/L | 0,24 mol/L, salió soluto (SO10) · 0,375 mol/L, menos volumen (SO10, 32 %) |
| 6 | Volumen de NaOH 0,20 mol/L para 25 mL de H₂SO₄ 0,10 mol/L (ecuación dada) | 25 mL | 12,5 mL, 1 a 1 (QM-COEF) · 50 mL, dilución al revés (QM-C1V1) · 6,25 mL, coeficientes al revés (QM-COEF) |

Datos de cada Predice: solo valores (las masas, la solubilidad a 20 °C, lo que pesan 100 mL, los moles y molaridades, la
ecuación), nunca la regla. Ningún juego responde su Predice: el 1 no pesa nada, el 2 no agita, el 3 no tiene volumen ni
densidad, el 4 tiene un solo matraz de volumen fijo, el 5 solo añade agua y el 6 es 1 a 1.

## 7. Tabla de letras y símbolos

| Símbolo | Un solo significado | Aviso |
| --- | --- | --- |
| m | masa, en g; m_sto (soluto), m_ste (solvente), m_sol (solución) | sto, ste y sol como en los libros de academia |
| V | volumen, en mL o L; V_sol (solución), V_sto (soluto líquido, en % v/v); V₁, V₂ (antes y después, o solución 1 y 2) | |
| n | cantidad de sustancia, en mol; n_sto | |
| M | masa molar, en g/mol | como en Mol y composición, Estequiometría y Gases |
| C | molaridad (concentración molar), en mol/L; C₁, C₂ | el examen escribe «0,5 M»: es la unidad, «0,5 molar», y Lee de la idea 4 lo dice |
| b | molalidad, en mol/kg | muchos libros escriben m; aquí b, porque m es la masa |
| ρ | densidad de la solución, en g/mL | |
| S | solubilidad, en g por 100 g de agua | |
| T | temperatura, en °C | |
| N | normalidad, en eq/L | en Mol y composición, N era el número de entidades |
| θ, #eq | lo que intercambia una unidad; número de equivalentes | de Estequiometría |
| %m/m, %m/v, %v/v, ppm, mEq | porcentajes, partes por millón, miliequivalente | |
| coef | coeficiente de la ecuación | como en Estequiometría y Gases |

## 8. Mapa de colores (un color fijo por magnitud)

| Magnitud | Token | Por qué |
| --- | --- | --- |
| n | `f` violeta | como en todo el curso |
| V | `i` turquesa | como en Gases y Líquidos |
| T | `h` carmín | como en Gases y Líquidos (solo en la idea 2) |
| concentración: C, b, N, %m/m, %m/v, %v/v, ppm | `o` naranja | en esta unidad no hay presión; la concentración es lo que se busca casi siempre |
| m, M, S, ρ, θ, coef | tinta | m y M en tinta en todo el curso desde Gases; el verde no puede ir junto al naranja ni al carmín |

Las partículas de las lupas van con la paleta de elementos (Na⁺, Cl⁻, H⁺, OH⁻, agua; la glucosa como una bolita de
carbono), nunca con un color de variable.

## 9. Práctica: qué existe y qué se hace

- `soluciones` (escena) y `soluciones-meq-ppm` (generador): a «Más mesas del tema» con `"rehacer": true`.
- **Nuevo `soluciones-practica`** (18 tipos), con un motor propio que usan el generador y el «Ahora tú» de la teoría:
  - `sistemas-dispersos`: clasificar (1) · masa-solucion (2) · propiedades (3)
  - `curva-solubilidad`: sobra (1) · otra-agua (2) · enfriar (3)
  - `porcentajes`: pct-masa (1) · pct-mv (2) · ppm (3)
  - `concentracion`: molaridad (1) · molalidad (2) · pct-densidad (3)
  - `diluir-y-retirar`: diluir (1) · mezclar (2) · agua-para (3)
  - `estequiometria-solucion`: normalidad (1) · neutralizar (2) · masa-solido (3)
- Casos recalculados en un script aparte; papel de 8 problemas con `herramientas/papel-generador.js`.
- Prueba del curso: los pares qui-04 y qui-05 siguen; a la reserva, qui-28 (mEq de un ion en un suero) y qui-29 (agua que
  se agrega para diluir).

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | La sangre en reposo: los glóbulos rojos bajan unos milímetros por hora (VSG) | MedlinePlus, «Erythrocyte sedimentation rate» (método de Westergren) |
| 2 | La miel se azucara y se vuelve líquida en agua tibia | National Honey Board; composición media de la miel (White, USDA): 31 % glucosa, 17 % agua |
| 3 | El oro de 18 quilates es una solución sólida al 75 % | definición del quilate (World Gold Council) |
| 4 | El ácido de la batería del auto dice su carga | US Army TM 5-3820-256-24-4: 1,265 g/mL y unos 36 % de H₂SO₄ en masa con la carga llena |
| 5 | El Titicaca es algo salado porque pierde su agua al aire | Delgado y otros (2019), HESS 23: la evaporación se lleva unos 90 % del agua; SDSU: unos 1000 mg/L de sales |
| 6 | La acidez de la leche se mide con NaOH N/9 | método Dornic: 0,1 mL de NaOH N/9 por grado en 10 mL de leche; leche fresca de 14 a 18 °D |

Ninguno está en `hechos-usados.txt` ni en otra unidad (grep en `contenido/`). Descartados: el suero oral (ya contado en
moles en Mol y composición), la sal de Maras que se evapora (apertura de Materia y energía), la lejía del Minsa para
desinfectar agua (texto t132 de verbal), la sal yodada (texto t012 de verbal y Tabla periódica) y la coagulación del agua
potable (Lee de Ambiente).

## 11. Riesgos de orden con otras unidades (`requiere`)

- `requiere`: `quimica.mol-y-composicion`, `aritmetica.porcentajes` y, nuevo, `quimica.estequiometria` (la idea 6 usa
  coeficientes, θ y #eq).
- No repito la composición centesimal (Mol y composición, «porcentaje en masa» de un elemento): mi término es «porcentaje
  en masa de una solución», local. No adelanto pH, equilibrio ni propiedades coligativas.

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir**: los porcentajes y ppm salen de la idea de concentración. Motivo: San Marcos pregunta ppm,
   % m/v y % v/v por su lado, y la regla de la molaridad no cabía con ellos. Descartado: cinco ideas como antes (la regla
   pasaba de 60 palabras y «Ahora tú» no llegaba a la densidad).
2. **M sigue siendo la masa molar y la molaridad se escribe C** (indicación de la sesión, 3 dic). Motivo: en Mol y
   composición, Estequiometría y Gases, M es la masa molar; cambiarla aquí daría dos significados a la misma letra en el
   curso. La «M» de los exámenes («0,5 M») se presenta como unidad: «0,5 molar», 0,5 mol/L (Lee de la idea 4, glosario).
   Descartado: M para la molaridad y M̄ para la masa molar (como algunos libros de academia; fue la primera versión) y c
   minúscula (se confunde con «c» de otras unidades). `soluciones-meq-ppm` usa «mol/L» en todo lo que ve el alumno: no choca.
3. **Molalidad b**, no m. Motivo: m es la masa en toda la unidad. Se avisa en la regla.
4. **Concentración en naranja** (todas sus formas). Motivo: no hay presión en la unidad y es lo que se busca casi siempre;
   el violeta es n en todo el curso. Descartado: carmín como antes (choca con T).
5. **La normalidad va en la idea 6**, junto a la reacción. Motivo: N solo tiene sentido con lo que intercambia la unidad
   en una reacción (SO15). Los mEq de iones de San Marcos van en ejemplos de la idea 6.
6. **Avance**: cinco ids se conservan, los cinco con otra Predice (o la misma con otros datos), y entra `porcentajes`: va a
   `REHECHAS_E6` con las marcas `prediccionSL` y `estudiadaSL`.
7. **Plantillas viejas a «Más mesas»**: la escena `soluciones` y `soluciones-meq-ppm` (`"rehacer": true`). Su contenido de
   examen (mEq, ppm, % v/v) se rehizo en `soluciones-practica` sobre esta teoría.
8. **Objetos de prueba** en la pieza nueva `quim-soluciones`; Gerson decide cuáles reemplaza.
