# Encargo 4 · Bloque A · Trigonometría, parte 6: arcos múltiples y transformaciones

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-6.md`.
- **Cobertura:** 2 unidades, 8 ideas, **48 instancias de las semillas 0–2** de cada `resuelve` y `ahoraTu`, más **un caso dirigido: `cadena-flechas`, `ahoraTu`, semilla 161**. No hay listas `ejemplos` fijas en estas unidades.
- **Resultado:** **5 fichas CORREGIR: 2 graves y 3 medias**. Las 48 claves de la muestra mínima son correctas. El caso dirigido tiene cuatro alternativas matemáticamente correctas y solo una aceptada; otro hallazgo grave atribuye un valor negativo a un cuadrado real.
- **Acumulado de trigonometría, partes 1–6:** 12 de 19 unidades, 57 ideas, 450 ejemplos fijos y 313 instancias generadas; **40 hallazgos: 6 graves, 26 medios y 8 leves**, más E-TRI-01. Las ampliaciones de A-TRI-031 y A-TRI-033 no se cuentan de nuevo.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-036 | grave | arcos-multiples · angulo-mitad | No afirmar que −4/9 es el cuadrado del coseno de la mitad |
| A-TRI-040 | grave | transformaciones-trigonometricas · cadena-flechas | Evitar cuatro respuestas equivalentes a cero en una pregunta de respuesta única |
| A-TRI-037 | media | transformaciones-trigonometricas · flechas-rombo; cadena-flechas | Distinguir un factor con signo de una longitud no negativa |
| A-TRI-038 | media | transformaciones-trigonometricas · cadena-flechas | Llamar a las cinco flechas una parte del polígono, no un polígono regular cerrado |
| A-TRI-039 | media | transformaciones-trigonometricas · doblar-y-doblar | Distinguir valor exacto de valor notable o expresión sencilla |

## Método y alcance

Se revisaron `lee`, `predice`, `mira`, `regla`, ejemplos generados y ejercicios, incluidas las explicaciones de distractores. Archivos: [arcos-multiples.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-multiples.js) y [transformaciones-trigonometricas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/transformaciones-trigonometricas.js). No se modificó la app. Se excluyeron `mundo` y glosarios; no se certificó la visualización de las escenas.

El caso dirigido se buscó después de advertir que todos los distractores de una sumatoria de cosenos contienen el mismo factor cos(ángulo medio). Cuando ese factor es cero, las expresiones pueden ser distintas y equivalentes. Se localizó la semilla 161 y se recalculó completa. Las semillas intermedias empleadas para localizarla no se cuentan como instancias íntegramente auditadas.

## Fichas

### A-TRI-036 · trigonometria.arcos-multiples · idea angulo-mitad · ahoraTu / siFuera

- **Ubicación:** [L501](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-multiples.js#L501), semilla 1, opción `raiz`.
- **Lo que dice el texto:** La opción es «−4/9» y su devolución dice: «Ese es cos² de la mitad; falta sacar la raíz.»
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** «Reconociste que el coseno de la mitad debe ser negativo. Pero su cuadrado es 4/9, sin signo negativo. Primero calcula √(4/9)=2/3 y después elige el signo: cos(θ/2)=−2/3.»
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§9.3, “Using Half-Angle Formulas to Find Exact Values”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-3-double-angle-half-angle-and-reduction-formulas): el signo de la razón se elige después de obtener el radicando no negativo.
- **Nota:** Datos del ejercicio: cosθ=−1/9 y 360°<θ<540°. Entonces 180°<θ/2<270° y cos²(θ/2)=(1−1/9)/2=4/9. La clave −2/3 es correcta. El error está en llamar «cuadrado» al distractor negativo; debe revisarse la misma devolución cuando el seno de la mitad sea negativo.

### A-TRI-037 · trigonometria.transformaciones-trigonometricas · ideas flechas-rombo y cadena-flechas · regla / resuelve

- **Ubicación:** `flechas-rombo`, [L172](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/transformaciones-trigonometricas.js#L172); `cadena-flechas`, L464–467 y L484.
- **Lo que dice el texto:** «largo 2 cos de la semidiferencia». La fórmula de sumatoria llama «la cuerda» al cociente sen(nr/2)/sen(r/2).
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Para dos flechas: «El factor 2cos((A−B)/2) lleva signo. La longitud de la suma es 2|cos((A−B)/2)|; si el factor es negativo, la dirección se invierte respecto de la semisuma.» Para n flechas, llamar **factor con signo** a K=sen(nr/2)/sen(r/2); la longitud de la resultante es |K|. La fórmula de la suma de senos o cosenos debe conservar K con su signo.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.4, fórmulas de suma a producto](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-4-sum-to-product-and-product-to-sum-formulas); NIST, *Digital Library of Mathematical Functions*, edición web consultada el 1-12-2026, [§4.21(i), ecuaciones 4.21.6 y 4.21.8](https://dlmf.nist.gov/4.21). La distinción entre coeficiente y longitud, y el caso de n términos, se deducen algebraicamente; no se atribuye a esas fuentes la redacción de la app.
- **Nota:** En el propio `predice`, A=20° y B=280° dan 2cos(−130°)≈−1,286, pero la flecha mide aproximadamente 1,286 y apunta a 330°. La condición de esa idea ya explica bien la inversión: corregir la palabra «largo» en el texto general. Contraejemplo propio para sumatoria: P=60°, r=60°, n=7, U=420°. K=sen210°/sen30°=−1; el ángulo medio es 240° y K·sen240°=√3/2. Sustituir K por una longitud positiva dentro de la fórmula daría el signo equivocado. No se propone modificar la identidad numérica correcta.

### A-TRI-038 · trigonometria.transformaciones-trigonometricas · idea cadena-flechas · mira

- **Ubicación:** [L456–457](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/transformaciones-trigonometricas.js#L456).
- **Lo que dice el texto:** Después de «Cinco flechas, cada una girada 40° más», afirma: «Sus extremos están en una circunferencia: es un polígono regular.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Estas cinco flechas son cinco lados consecutivos de un polígono regular de nueve lados: aún faltan cuatro para cerrarlo. Sus extremos están sobre una misma circunferencia.» Para la regla general, hablar de una cadena de segmentos y su resultante, sin afirmar que toda cantidad de términos cierra un polígono regular.
- **Fuente:** OpenStax/Rice University, *Contemporary Mathematics*, 2023, [§10.4, “Identifying Polygons” y “Sum of Interior and Exterior Angles”](https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference): un polígono es cerrado; la regularidad exige lados y ángulos iguales. El número nueve se obtuvo de 360°/40°.
- **Nota:** Cinco pasos no cierran la cadena: la resultante mide sen100°/sen20°≈2,879, no cero. Si se la usa como lado para cerrar, ese lado es distinto de los otros cinco, que miden 1. Además, estar inscrito en una circunferencia no basta para ser regular: un rectángulo no cuadrado es un contraejemplo. La voz previa de L454 sí dice «parte de un polígono regular»; alinear el paso con esa formulación correcta. La interpretación de circuncentro y su cálculo opcional del encargo 5 se revisarán en su bloque correspondiente.

### A-TRI-039 · trigonometria.transformaciones-trigonometricas · idea doblar-y-doblar · predice / siFuera

- **Ubicación:** [L569](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/transformaciones-trigonometricas.js#L569), opción `exacto`.
- **Lo que dice el texto:** «Cada factor solo no es exacto, pero el producto sí».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «No necesitas conocer por separado una expresión sencilla para cos20°, cos40° y cos80°. Cada uno tiene un valor exacto; al multiplicarlos, la identidad del ángulo doble permite obtener el resultado sencillo 1/8.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.3, fórmulas de ángulo doble](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-3-double-angle-half-angle-and-reduction-formulas), junto con [§7.3, coseno como coordenada de un punto de la circunferencia](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle). El contraste entre valor y representación es análisis propio.
- **Nota:** «cos20°» ya designa un número exacto; 0,94 es una aproximación. No es necesario enseñar expresiones complejas: basta evitar que «no notable» signifique «sin valor exacto». Como comprobación matemática independiente, c=cos20° satisface 8c³−6c−1=0, obtenida de cos60°=4c³−3c. La clave 1/8 del producto es correcta.

### A-TRI-040 · trigonometria.transformaciones-trigonometricas · idea cadena-flechas · ahoraTu

- **Ubicación:** [L497–510](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/transformaciones-trigonometricas.js#L497), **semilla 161**, reproducida en el módulo auditado.
- **Lo que dice el texto:** «¿Cuánto vale cos 26° + cos 42° + … + cos 154°, con 9 términos?» Solo acepta «sen 72° · cos 90° / sen 8°».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** La suma vale 0, y **las cuatro opciones presentadas valen 0**. En una pregunta de respuesta única deben ofrecerse alternativas matemáticamente distintas; para este caso puede mantenerse la suma y preguntar por el valor numérico, usando 0 como clave y distractores no nulos. No marcar incorrecta una expresión equivalente solo porque se obtuvo mediante un procedimiento que no es una identidad general.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.3, valores de coseno sobre los ejes y signos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle); [§9.4, identidades de suma](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-4-sum-to-product-and-product-to-sum-formulas). La detección y la comprobación exacta de equivalencia son propias.
- **Nota:** Los términos son 26°, 42°, 58°, 74°, 90°, 106°, 122°, 138° y 154°. Cada pareja simétrica suma 180° y sus cosenos se cancelan; cos90°=0. No se trata de un pequeño error de coma flotante.

| Opción presentada, semilla 161 | Marca de la app | Valor exacto |
|---|---|---:|
| sen72° · cos90° / sen8° | correcta | 0 |
| sen144° · cos90° / sen16° | incorrecta, `SUM-MITAD` | 0 |
| sen72° · cos90° | incorrecta, `SUM-SIN-DIV` | 0 |
| 9cos90° | incorrecta, `SUM-MULT` | 0 |

Los denominadores sen8° y sen16° no son cero. Para reemplazar esta instancia, conservar únicamente distractores derivados de errores documentados que den valores distintos de la clave; si esos errores coinciden aquí con la respuesta, elegir otros datos. No basta comparar el texto de las opciones. Claude debe asegurar también la unicidad en otras instancias donde el factor central se anule.

## Ampliaciones de fichas anteriores, sin nuevo conteo

- **A-TRI-033:** `arcos-multiples`, `angulo-doble`, `predice` y `ahoraTu` T0 repiten «Doblarlo sería cierto si el segundo giro saliera del eje x». Aplicar la precisión de la parte 5: 2senθ es el doble de una altura, mientras sen2θ es la altura del ángulo doble. El eje de partida no convierte ambas operaciones en una misma identidad.
- **A-TRI-031:** `arcos-multiples`, `angulo-doble`, `mira` muestra «2 · sen 30° · cos 30° = 2 · 0,5 · 0,87 = 0,87». Mantener cos30°=√3/2 hasta el final y escribir ≈0,87. Aquí la suma aritmética no falla, pero el signo = atribuye exactitud al coseno redondeado. La identidad original es correcta.

## Registro de recálculo

R y T son `resuelve` y `ahoraTu`; los resultados se listan en orden de semillas 0, 1 y 2. Se comprobaron los signos, las fracciones, los pasos de sustitución y las verificaciones finales.

### Arcos múltiples: 24 instancias

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| angulo-doble | sen2θ=120/169; cos2θ=−161/289; tan2θ=336/527 | sen2θ=−336/625; cos2θ=−119/169; tan2θ=336/527 |
| degradacion | sen²x=9/25; cos²x=4/13; sen²x=5/14 | sen²x=5/8; cos²x=16/25; sen²x=5/14 |
| angulo-mitad | sen(θ/2)=−1/3; cos(θ/2)=12/13; sen(θ/2)=1/4 | sen(θ/2)=3/4; cos(θ/2)=−2/3; sen(θ/2)=1/4 |
| angulo-triple | sen3θ=−22/27; cos3θ=9/16; sen3θ=−117/125 | sen3θ=71/125; cos3θ=−11/16; sen3θ=−117/125 |

Comprobaciones destacadas: 120²+119²=169²; 240²+161²=289². Para tan2θ, 2(7/24)/(1−49/576)=336/527 y también (336/625)/(527/625)=336/527. En mitad, partir el intervalo completo conserva el signo correcto incluso después de 360°: por ejemplo, 360°<θ<540° implica III para θ/2. En triple, 3(−2/3)−4(−8/27)=−22/27 y 4(−27/64)−3(−3/4)=9/16.

Los `predice` dan sen60°=√3/2≈0,866025; A=B=1/2 para cos²x=A+Bcos2x; sen150°=1/2; y sen3θ=23/27 cuando senθ=1/3. Los tres candidatos de seno mostrados para sen3θ=1/2 son aproximadamente 0,173648, 0,766044 y −0,939693: todos satisfacen 3s−4s³=1/2.

### Transformaciones: 24 instancias mínimas y el caso 161

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| flechas-rombo | 2sen50°cos20°; 2cos70°cos10°; 2cos70°sen30° | 2sen50°cos30°; 2cos50°cos20°; 2cos30°sen10° |
| producto-suma | cos80°+cos40°; sen80°+sen60°; cos70°−cos90° | cos90°+cos70°; sen80°+sen40°; cos70°−cos90° |
| cadena-flechas | sen35°sen44°/sen5°≈4,571583; sen32°cos42°/sen8°≈2,829618; sen36°sen61°/sen9°≈3,286287 | sen50°sen60°/sen10°≈3,820449; sen42°cos66°/sen6°≈2,603692; sen36°sen31°/sen9°≈1,935199 |
| doblar-y-doblar | −1/8; −1/16; 1/16 | −1/16; −1/8; 1/16 |

En las seis sumatorias de la tabla se sumaron también los términos uno por uno. Los resultados coinciden con la fórmula. Las tres comprobaciones de `resuelve` de suma a producto redondean a 1,440; 0,674 y 0,342. En producto a suma redondean a 0,940; 1,851 y 0,342.

En las productorias: para x=2π/9 y tres factores, 8x=2π−x da −1/8; para x=π/15 y cuatro factores, 16x=π+x da −1/16; para x=π/17, 16x=π−x da 1/16. En T0, x=2π/17 cumple 16x=2π−x y el signo es negativo. Se mantienen los radianes en las comprobaciones.

Los `predice` de transformaciones dan dirección 330° para la suma de flechas de 20° y 280°; cos4x+cos2x para 2cos3xcosx; 0 para los seis senos en pasos de 60°; y 1/8 para cos20°cos40°cos80°. El ejemplo de cinco flechas de `mira` suma aproximadamente 2,493621; su resultante mide aproximadamente 2,879385 y su dirección es 120°.

**Caso adicional T161:** suma y cuatro opciones iguales a 0, documentado en A-TRI-040. Las 48 instancias mínimas no presentan ese conflicto.

## Ideas sin observaciones y límites

- **Unidad arcos-multiples:** ideas 2 (`degradacion`) y 4 (`angulo-triple`) sin observaciones nuevas. En idea 1 (`angulo-doble`) se amplían A-TRI-031 y A-TRI-033, sin duplicarlas. La regla de la tangente doble exige correctamente que exista tanθ y que tan²θ≠1.
- **Unidad transformaciones-trigonometricas:** idea 2 (`producto-suma`) sin observaciones en las fórmulas, cuentas y casos revisados. Los términos «ritmo rápido» y «ritmo lento» describen aquí α=3x, β=x, con multiplicadores positivos; no se extrapolan a cualesquiera ángulos independientes.

No se señala como contradicción que `cadena-flechas`, `predice`, muestre inicialmente una sola flecha: la voz pide imaginar la sexta y la revelación declara las seis. La descripción inicial coincide con ese estado. Tampoco se modifica el signo de la fórmula de sumatorias: A-TRI-037 pide explicar su interpretación, no reemplazar el factor por su valor absoluto en la suma.

La muestra no agota todas las semillas. Quedan siete unidades de trigonometría, empezando por funciones trigonométricas y funciones trigonométricas inversas.
