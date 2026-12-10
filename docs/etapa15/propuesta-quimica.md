# Propuesta de ideas: «Equilibrio químico»

`quimica.equilibrio-quimico` · Etapa 15 del plan de calidad, segunda unidad de la rama «Reacciones y equilibrio» (viene
después de «Cinética química» y antes de «Ácidos y bases») · fases 1 a 5 con criterio delegado
(`docs/metodo/unidad/etapa-delegada.md`, lecciones de `docs/metodo/unidad/lecciones-e10-e11.md`) · 10 dic 2026

Gerson delegó el criterio: esta propuesta se ejecuta sin esperar su visto bueno. Lo que decidí está al final, en
«Decisiones tomadas (Gerson revisa después)». **No hay ningún conflicto crítico.** Las decisiones más grandes son **seis
ideas** (el cociente Q y las presiones parciales pasan a ser ideas propias), **una sola reacción de hilo conductor**
(N₂O₄ ⇌ 2 NO₂, el gas incoloro que se parte en gas pardo; la versión anterior la escribía al revés) y **K en violeta
con Q en tinta**.

Lo que leí: `CLAUDE.md`, `docs/plan-calidad.md` §3, `docs/molde-unidad.md`, `docs/metodo/unidad/` (LEEME, 1 a 3,
`reglas-validador.md`, `etapa-delegada.md`, `lecciones-e10-e11.md`), las decisiones de las etapas 2 a 5, `docs/teoria.md`
(4e, 4f, 4k y §5), la propuesta de química de la etapa 14 y la unidad vecina `cinetica-quimica.js` (mapa, cabecera, idea 1
en código, glosario y laboratorio, su motor de práctica y su pieza), la investigación de ChatGPT
(`docs/investigacion/etapa15/quimica.equilibrio-quimico.md`, por verificar: se recalculó todo),
`docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md` (EQ1 a EQ14), la teoría de hoy
(`equilibrio-quimico.js`, v0.2.0: cuatro ideas sin ejemplos, misiones, leyenda, Datos ni «En el mundo»), su ficha en
`catalogo/cursos/quimica.json`, su escena (`plantillas/equilibrio-quimico`: motor con Q, Kc, Kp, equilibrio desde el
inicio, perturbaciones, gas inerte y van 't Hoff), las 5 preguntas de San Marcos de la unidad en
`docs/datos/admision-unmsm.csv` y el par qui-06 de `catalogo/pruebas/quimica.json`.

---

## 0. Qué pregunta la admisión

San Marcos, 2023-I a 2026-II: 5 preguntas. Tres son de Le Chatelier (temperatura y concentraciones en un equilibrio
gaseoso con cambio de color; retirar un gas en el sistema del bicarbonato; temperatura, agua líquida y concentración en
uno endotérmico), una de Kc (despejar una concentración de equilibrio; la trampa es olvidar el cuadrado) y una de
verdadero o falso (equilibrio heterogéneo). La UNI (sílabo CEPRE 2026-2, semanas 13 y 14) pide además Kp, la relación
entre Kc y Kp, el grado de reacción y la K de una ecuación invertida o multiplicada (UNI 2019-1) y Kc desde presiones
(UNI 2017-1). La unidad cubre los cinco tipos de San Marcos y los de la UNI.

## 1. Diagnóstico de la teoría actual

Cuatro ideas con buen fondo (Q contra K en vez de «el sistema se opone»), pero sin el contrato: ninguna tiene misión,
leyenda, ejemplos, Datos ni «En el mundo»; el primer dibujo es siempre un diagrama; la idea «Kc y Kp» junta la expresión,
los sólidos y la relación con Kp en una sola regla; Le Chatelier carga concentración, volumen, temperatura, gas inerte y
catalizador. La reacción del hilo va escrita 2 NO₂ ⇌ N₂O₄ con K = 10 inventada. La práctica es una escena sin generador
por idea.

## 2. Qué se queda, qué cambia y qué sale

- **Se queda:** comparar Q con K como criterio; el NO₂ pardo; la tabla de inicio, cambio y equilibrio; el gas inerte y
  el catalizador como contrastes; la historia (Guldberg y Waage, 1864); la mesa «Desde cualquier lado».
- **Cambia:** seis ideas; la reacción del hilo pasa a N₂O₄ ⇌ 2 NO₂ con Kc = 0,36 a 100 °C (valor de libro) y
  ΔH = +57 kJ/mol; la rapidez se escribe v, como en Cinética; las seis Predice son nuevas.
- **Sale:** la hemoglobina del Lee (queda fuera: «En el mundo» de la idea 5 usa la presión parcial del O₂ en Juliaca);
  pH, Kps y energía libre (unidades posteriores); la ecuación de van 't Hoff con logaritmos (solo el sentido).

## 3. Las ideas, en orden

| # | id | Título | Pregunta | Aprendizaje |
| --- | --- | --- | --- | --- |
| 1 | `equilibrio-dinamico` | Equilibrio dinámico | ¿Se detiene la reacción cuando el color ya no cambia? | En el equilibrio las dos reacciones siguen con la misma velocidad: las concentraciones quedan constantes, no iguales. |
| 2 | `kc-kp` | La constante Kc | ¿Qué cuenta da lo mismo en toda mezcla en equilibrio? | Kc es productos entre reactivos, cada concentración elevada a su coeficiente; sólidos y líquidos puros no entran. |
| 3 | `cociente-q` (nueva) | El cociente Q | ¿Hacia dónde avanza una mezcla que no está en equilibrio? | Q es la cuenta de Kc con lo que hay ahora: si Q < Kc avanza a productos; si Q > Kc, a reactivos. Kc no cambia. |
| 4 | `grado-reaccion` | La tabla de equilibrio y α | ¿Cuánto queda de cada sustancia al llegar al equilibrio? | Inicio, cambio y equilibrio: los cambios van como los coeficientes; α es la fracción del reactivo que reaccionó. |
| 5 | `presiones-kp` (nueva) | Kp y presiones parciales | ¿Qué presión cuenta en un equilibrio de gases? | Kp se arma con presiones parciales; Kp = Kc · (RT) elevado a Δn. Un gas inerte a volumen fijo no las cambia. |
| 6 | `le-chatelier` | Le Chatelier | ¿Qué cambios mueven un equilibrio, y cuál cambia K? | Comprimir lleva al lado con menos moles de gas; calentar favorece el sentido endotérmico y cambia K; el catalizador no desplaza. |

Ninguna usa algo que llega después: Q (idea 3) usa la expresión de la idea 2; la tabla (4) usa Kc; Kp (5) usa la tabla
solo en el nivel de examen; Le Chatelier (6) usa Q y Δn. Se da por sabido (`requiere`): Cinética (velocidad, catalizador,
energía de activación) y Soluciones (mol/L). De Gases se usan presión parcial y R = 0,082, que van como dato.

## 4. Objeto de la primera pantalla (pieza nueva `quim-equilibrio`, dibujos de prueba)

1. Un tubo sellado con gas pardo dentro de un vaso con agua caliente y su termómetro.
2. Una bandeja con tres tubos sellados, numerados, de distinto tono.
3. Un balón de vidrio con llave y una jeringa de gas conectada (para añadir o retirar).
4. El tubo sellado junto a un cuaderno con una tabla de tres filas.
5. Un tanque de gas con su manómetro.
6. Una jeringa sellada con gas pardo y su émbolo.

Todo es de laboratorio: nada invita a preparar estos gases en casa (el NO₂ es tóxico; se dice en Lee de la idea 1).

## 5. Misión de «Juega»

| Idea | Juego | Misión (la comprueba el motor) |
| --- | --- | --- |
| 1 | Curvas de [N₂O₄] y [NO₂] contra el tiempo; se elige con qué empieza el tubo y el minuto | Empieza solo con NO₂ y llega al primer minuto en que ya no cambia nada |
| 2 | Tres tubos en equilibrio a la misma temperatura; se elige la cuenta que se hace con sus concentraciones | Encuentra la cuenta que da lo mismo en los tres tubos |
| 3 | Recta con Q y Kc; se elige qué se añade o se retira y corre el tiempo | Elige un cambio que deje Q mayor que Kc y espera a que vuelva |
| 4 | Dos cajas de partículas, inicio y equilibrio, con α | Deja 4 N₂O₄ enteras en el equilibrio |
| 5 | Tanque con barras de presión parcial; se cambia la presión del NO₂ en equilibrio | Encuentra la mezcla en equilibrio con 4 atm de presión total |
| 6 | Jeringa: volumen y momento (antes, justo después, nuevo equilibrio) | Comprime a 0,5 L y espera el nuevo equilibrio |

## 6. La predicción de cada idea (algo que el juego no mostró)

1. Si pudieras seguir a una sola molécula de N₂O₄ en el tubo que ya no cambia de color, ¿qué le pasa? (DET, ALT, SEP.)
2. A un horno cerrado en equilibrio, CaCO₃(s) ⇌ CaO(s) + CO₂(g), se le añade más CaCO₃ sólido: ¿qué pasa con [CO₂]?
   (SOL, COK, IGU.)
3. Se duplican a la vez [NO₂] y [N₂O₄]: ¿hacia dónde avanza? (EQ14: «se añadió de los dos por igual».)
4. Empiezas con N₂O₄ y ya había NO₂; reaccionan 0,10 mol/L: ¿cuánto NO₂ hay al final? (INI, sin coeficiente.)
5. Se añade argón a volumen fijo y la presión total sube: ¿qué pasa con el equilibrio? (INR, PAR, COK.)
6. El tubo pasa de agua a 100 °C a agua a 120 °C (la reacción absorbe calor): ¿qué pasa con Kc y con el color?
   (EQ8, EQ9.)

## 7. Tabla de letras y símbolos (también en `letras`)

[A]: concentración de A en mol/L (como en Cinética; nunca «0,5 M») · Kc: constante de equilibrio con concentraciones ·
Kp: con presiones parciales · Q: cociente de reacción (la letra Q no es calor en esta unidad; se avisa) · v: velocidad;
v con subíndice d, directa, y con subíndice i, inversa · t: tiempo · α: grado de reacción (fracción, de 0 a 1) · c:
concentración inicial del reactivo · x: lo que reacciona, en mol/L · p: presión parcial, en atm · P: presión total ·
T: temperatura en kelvin (en °C cuando se dice) · R = 0,082 atm·L/(mol·K) · Δn: moles de gas de productos menos los de
reactivos · V: volumen en L · n: moles · ΔH: calor de reacción, en kJ/mol (como en Cinética) · A, B, C, D: sustancias de
una reacción genérica; a, b, c, d no se usan como coeficientes (c ya es la concentración inicial): las reglas se
escriben con una reacción concreta.

## 8. Mapa de colores (un color fijo por magnitud)

Concentración naranja (c-o), como en Soluciones y Cinética; presión parcial y total naranja también (como P en Gases:
es «cuánto hay de cada gas» y nunca se junta con una concentración en la misma cuenta, salvo en Kp = Kc·(RT)^Δn, donde
solo van las constantes) · tiempo turquesa (c-i, solo en la idea 1) · volumen turquesa (c-i, ideas 4 a 6; nunca con el
tiempo) · temperatura carmín (c-h) · **K, Kc y Kp violeta** (c-f: lo que casi siempre se pide) · velocidad violeta
(como en Cinética; solo en la idea 1, donde K todavía no existe) · Q, α, n, x, Δn y ΔH en tinta. Sin verde. Las
partículas van en tinta (N lleno, O hueco), nunca junto a un color de variable.

## 9. Práctica: qué existe y qué se hace

Existe la escena `equilibrio-quimico` (queda en «Más mesas del tema», con `"rehacer": true`; su papel ya dice de qué
unidad es) y `quimica-conceptos` (compartida). Se hace la práctica nueva `equilibrio-practica` (formato predicciones),
con su motor (`motor.js`, el mismo que usan «Así se resuelve» y «Ahora tú»; las cuentas de química salen del motor de la
escena, `plantillas/equilibrio-quimico/motor.js`):

| Idea | Tipos (nivel) |
| --- | --- |
| 1 | meseta (1) · velocidad-inversa (2) · vf-equilibrio (3) |
| 2 | kc-directa (1) · heterogeneo (2) · despejar (2) · ecuacion-derivada (3) |
| 3 | sentido (1) · tras-agregar (2) · q-moles (3) |
| 4 | tabla-avance (1) · alfa-tabla (2) · kc-alfa (3) |
| 5 | kp-directa (1) · kp-de-kc (2) · parcial-total (3) |
| 6 | volumen (1) · temperatura (2) · varios-cambios (3) |

Casos verificados aparte, papel con Datos, y dos ítems de reserva para la prueba del curso (`eqq-01`, despejar una
concentración con Kc; `eqq-02`, Q contra Kc con moles y volumen).

## 10. Datos del mundo («En el mundo», `docs/teoria.md` §4k)

1. Una gaseosa cerrada: el CO₂ entra y sale del líquido al mismo ritmo; al abrirla deja de ser un sistema cerrado.
2. La cal viva se hace calentando piedra caliza a unos 900 °C en hornos por los que el CO₂ se va.
3. El sarro de la tetera: al calentar agua dura el CO₂ se escapa y se deposita CaCO₃.
4. En el agua pura, menos de 2 de cada mil millones de moléculas están separadas en iones (Kw a 25 °C).
5. En Juliaca (unas 0,62 atm) el aire tiene el mismo 21 % de O₂: su presión parcial es unas 0,13 atm.
6. El amoníaco de los abonos se fabrica a 400–500 °C con catalizador de hierro, aunque en frío K sería mayor.

Cada uno se verifica en su fuente antes de entregar; lo que no se pueda verificar se dice con cautela o se cambia.

## 11. Riesgos de orden con otras unidades (`requiere`)

- Ácidos y bases (la siguiente) usa Kc, Q y la tabla: aquí no se nombra el pH ni Ka.
- Gases define presión parcial; aquí se recuerda en Lee de la idea 5 y va como dato.
- Cinética presentó catalizador, Eₐ y ΔH: aquí se usan sin volver a definirlos (glosario del curso).

## 12. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas sin partir.** Q sale de Le Chatelier y Kp sale de «Kc y Kp». Motivo: cada regla quedaba con tres
   reglas dentro. Descartado: cuatro ideas como antes; siete con el catalizador aparte.
2. **N₂O₄ ⇌ 2 NO₂ como hilo, con Kc = 0,36 a 100 °C** (valor de libro, se dice «a 100 °C»). Motivo: es la forma de los
   libros, la disociación da α de manera natural y calentar oscurece. Descartado: 2 NO₂ ⇌ N₂O₄ con K = 10 inventada.
3. **La idea 2 conserva el id `kc-kp`** aunque Kp pasa a la idea 5 (`presiones-kp`): quien la hizo aprendió sobre todo
   la expresión de Kc. Descartado: renombrar el id y perder ese avance.
4. **K violeta y Q en tinta**; velocidad violeta solo en la idea 1; presión naranja como en Gases; ΔH, α y n en tinta.
   Descartado: K y Q en verde (iban junto al naranja de la concentración).
5. **Avance:** cuatro ids con otra Predice y dos ideas nuevas → `REHECHAS_E6` con `prediccionEQQ` y `estudiadaEQQ`.
6. **Las reglas se escriben con una reacción concreta** y su forma general en palabras, sin aA + bB ⇌ cC + dD.
   Motivo: c y a quedarían con dos sentidos (c inicial, α). Descartado: la fórmula general de los libros.
7. **Sin ecuación cuadrática:** donde hace falta hallar x con Kc, los números dan raíz exacta o se da α. Descartado:
   la fórmula general (la investigación lo dejaba a decisión del dueño).
8. **Objetos de prueba** en la pieza nueva `quim-equilibrio`; Gerson decide cuáles reemplaza.
9. **La hemoglobina sale del Lee** y la altura entra en «En el mundo» de la idea 5 con la presión parcial del O₂.
10. **Ejemplos con banco propio** (decidido en el cierre, 11 dic; Gerson revisa después): los 90 ejemplos salen del
    motor de la práctica, pero de un banco «ejemplo» que no comparte casos con «Ahora tú» ni con «Así se resuelve», con un
    título escrito para cada uno. Descartado: escribirlos a mano fuera del motor (la regla 1 pide que las cuentas salgan
    del motor).
11. **Los objetos de la pieza `quim-equilibrio` van en tinta** (decidido en el cierre): el gas pardo se dibuja en gris y
    Lee lo dice. Descartado: un pardo de verdad, que se confunde con el naranja de la concentración. Si Gerson reemplaza
    los dibujos de prueba, puede pedir el color real del NO₂.
12. **Constantes de velocidad del juego de la idea 1: 0,18 y 0,5** (decidido en el cierre, por el lector en frío): su
    cociente sigue siendo Kc = 0,36, y la velocidad directa ya no repite el número de la constante. Descartado: dejar
    0,36 y 1.
