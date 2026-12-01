# Encargo 4 · Bloque A · Trigonometría, parte 5: identidades y arcos compuestos

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-5.md`.
- **Cobertura:** 2 unidades, 8 ideas y **32 instancias generadas**: semillas 0–2 de los ocho `ahoraTu`, más semillas 3–9 de `simplificar-demostrar` y semilla 3 de `seno-suma`. Estas unidades no tienen `lee`, `resuelve` ni listas `ejemplos`; se comprobó en los módulos originales.
- **Resultado:** **7 fichas CORREGIR: 0 graves, 5 medias y 2 leves**. Las 32 claves recalculadas son correctas dentro de los dominios declarados. Se señalan ambigüedades, una condición de división y precisiones de explicación o redondeo.
- **Acumulado de trigonometría, partes 1–5:** 10 de 19 unidades, 49 ideas, 450 ejemplos fijos y 264 instancias generadas; **35 hallazgos: 4 graves, 23 medios y 8 leves**, más E-TRI-01.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-029 | media | identidades-fundamentales · auxiliares | Distinguir estar por encima de 1 de ser creciente |
| A-TRI-030 | media | identidades-fundamentales · auxiliares | Incluir la repetición del máximo a 225° y, en general, cada 180° |
| A-TRI-032 | media | arcos-compuestos · una-sola-onda | Excluir a=b=0 al dividir entre R y explicar ese caso aparte |
| A-TRI-033 | media | arcos-compuestos · seno-suma; tangente-suma | No presentar el eje de partida como condición suficiente para distribuir una razón sobre una suma |
| A-TRI-035 | media | arcos-compuestos · tangente-suma | Distinguir el rayo de su recta prolongada y excluir el corte de 90° con x=1 |
| A-TRI-031 | leve | arcos-compuestos · seno-suma | Evitar una igualdad falsa causada por redondear cada sumando antes de sumarlos |
| A-TRI-034 | leve | arcos-compuestos · seno-suma | Decir «resta» cuando el distractor resta las razones |

## Método y alcance

Se leyeron `predice`, `mira`, `regla`, ejercicios y explicaciones de distractores. Las cuentas de `predice` y `mira` se verificaron además de las 32 instancias tabuladas. Se excluyeron `mundo` y glosarios. No se modificó la app ni se verificó su apariencia en pantalla; las observaciones sobre figuras se refieren a sus datos y descripciones declarados.

Fuentes auditadas: [identidades-fundamentales.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/identidades-fundamentales.js) y [arcos-compuestos.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js).

Las condiciones de las identidades pitagóricas, recíprocas y por cociente están explícitas. También se conserva el dominio original al simplificar, y se enseña correctamente que √(sen²θ)=|sen θ|. No se propone eliminar esas precisiones.

## Fichas

### A-TRI-029 · trigonometria.identidades-fundamentales · idea auxiliares · mira

- **Ubicación:** [L377](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/identidades-fundamentales.js#L377), tercer paso.
- **Lo que dice el texto:** «Donde sen θ cos θ > 0 la curva sube; donde es negativo, baja.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si sen θ cos θ > 0, la curva de (sen θ + cos θ)² queda por encima de la recta y=1. Si el producto es negativo, queda por debajo. Eso describe su posición respecto de 1, no si está creciendo o decreciendo.»
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§9.1, identidades pitagóricas y simplificación algebraica](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-1-verifying-trigonometric-identities-and-using-trigonometric-identities-to-simplify-trigonometric-expressions). La distinción y los contraejemplos son deducción propia a partir de la fórmula que la app ya muestra correctamente.
- **Nota:** Para F(θ)=(sen θ+cos θ)², F(60°)=1+√3/2≈1,866 y F(75°)=1,5: el producto es positivo en ambos puntos, pero la función baja al pasar de 60° a 75°. De 135° a 150° sube de 0 a aproximadamente 0,134, aunque el producto sigue siendo negativo. Se clasifica como ambigüedad media porque «sube» podría querer decir «queda por encima de la línea 1»; conviene decir eso expresamente.

### A-TRI-030 · trigonometria.identidades-fundamentales · idea auxiliares · predice / siFuera

- **Ubicación:** [L354](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/identidades-fundamentales.js#L354), opción `dos`.
- **Lo que dice el texto:** «Vale 2 solo en 45°. En 0° vale 1: no es lo mismo para todo θ.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Sí vale 2 en algunos ángulos, por ejemplo 45° y 225°. Pero en 0° vale 1: por eso no es una igualdad válida para todo θ.» Si se quiere dar la condición completa: θ=45°+180°k, con k entero.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.1, desarrollo algebraico e identidades](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-1-verifying-trigonometric-identities-and-using-trigonometric-identities-to-simplify-trigonometric-expressions), y [§7.3, valores y signos en la circunferencia](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-3-unit-circle). La solución completa se obtuvo por cálculo propio.
- **Nota:** En 225°, seno y coseno son −√2/2: su suma es −√2 y su cuadrado vale 2. Este ángulo está incluso dentro del intervalo 0°–360° de la actividad, por lo que no basta justificar la omisión como una restricción a una vuelta. La opción constante 2 sigue siendo incorrecta; solo se corrige su explicación.

### A-TRI-031 · trigonometria.arcos-compuestos · idea seno-suma · mira

- **Ubicación:** [L173](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js#L173), quinto paso.
- **Lo que dice el texto:** «sen 75° = 0,61 + 0,35 = 0,97».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «sen 75° = √6/4 + √2/4 = (√6+√2)/4 ≈ 0,97.» Si se muestran las alturas decimales, marcarlas por separado como aproximaciones y mantener más cifras antes de sumar.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.2, identidad del seno de una suma](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-2-sum-and-difference-identities). Recálculo propio de los datos de la app.
- **Nota:** Los sumandos exactos son aproximadamente 0,612372436 y 0,353553391; su suma es 0,965925826, que redondea a 0,97. En cambio, 0,61+0,35=0,96. El resultado final de la actividad es correcto; falla la cadena de igualdades entre valores redondeados.

### A-TRI-032 · trigonometria.arcos-compuestos · idea una-sola-onda · regla

- **Ubicación:** [L417–419](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js#L417).
- **Lo que dice el texto:** «el mismo x en los dos términos; cos φ = a/R y sen φ = b/R».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «a y b son constantes reales. Si no son ambos cero, R=√(a²+b²)>0 y se puede elegir φ con cos φ=a/R y sen φ=b/R. Si a=b=0, la expresión vale 0 para todo x y no hace falta calcular φ.» Para los extremos ±R, indicar que x recorre todos los ángulos o un intervalo que permite alcanzarlos.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.2, fórmula de sen(x+φ)](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-2-sum-and-difference-identities), y [§1.6, restricciones del denominador](https://openstax.org/books/algebra-and-trigonometry-2e/pages/1-6-rational-expressions). La reducción auxiliar y el caso degenerado se comprueban algebraicamente.
- **Nota:** Con a=b=0 también R=0, de modo que a/R y b/R serían 0/0. La amplitud nula y el máximo/mínimo 0 sí son correctos. No se encontró este caso entre las semillas revisadas; la corrección corresponde al enunciado general. La fase de 3 sen x+4 cos x es φ≈53,13°, mientras que un máximo ocurre en x≈36,87°: ambas cifras de la actividad son compatibles.

### A-TRI-033 · trigonometria.arcos-compuestos · ideas seno-suma y tangente-suma · predice / ahoraTu / siFuera

- **Ubicación:** [L136](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js#L136), L202 y L273.
- **Lo que dice el texto:** «Sería cierto si β partiera del eje x; parte del rayo α.» En tangente: «Sumar tangentes sería cierto si β saliera del eje x.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** Para seno: «Sumaste las alturas correspondientes a α y β por separado. La altura correspondiente a α+β se obtiene con sen α cos β + cos α sen β.» Para tangente: «Sumaste las dos tangentes: ese es el numerador. Falta dividirlo entre 1−tan α tan β, cuando ese denominador no es cero.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.2, fórmulas de suma de seno, coseno y tangente](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-2-sum-and-difference-identities). La evaluación del supuesto «si partiera del eje x» es propia.
- **Nota:** La frase mezcla la interpretación del segundo giro en el dibujo con una supuesta condición algebraica. Medir ambos ángulos desde el eje x no convierte las razones trigonométricas en funciones aditivas. Contraejemplo propio: con α=β=30°, sen60°=√3/2≠1 y tan60°=√3≠2√3/3. Puede hablarse de sumar dos alturas separadas, pero debe aclararse que esa suma representa otra cantidad, no la razón del ángulo suma. La fórmula y la clave de la app son correctas.

### A-TRI-034 · trigonometria.arcos-compuestos · idea seno-suma · ahoraTu / siFuera

- **Ubicación:** [L202](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js#L202), distractor `reparte`, semillas 1 y 3.
- **Lo que dice el texto:** Semilla 1: «Eso suma sen α y sen β.» Semilla 3: «Eso suma cos α y cos β.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Eso resta sen α y sen β» en el primer caso y «Eso resta cos α y cos β» en el segundo. Completar con la identidad correcta de diferencia; aplicar también A-TRI-033 a la oración siguiente.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§9.2, identidades de diferencia](https://openstax.org/books/algebra-and-trigonometry-2e/pages/9-2-sum-and-difference-identities). Las operaciones de los distractores se recalcularon directamente.
- **Nota:** En la semilla 1, 12/13−8/17=100/221, que es exactamente el distractor; la suma sería 308/221. En la semilla 3, −8/17−12/13=−308/221. Las claves 140/221 y −21/221 son correctas. Esta ficha trata el nombre de la operación; A-TRI-033 trata la explicación conceptual y no es un segundo conteo del mismo defecto.

### A-TRI-035 · trigonometria.arcos-compuestos · idea tangente-suma · mira / descripciones geométricas

- **Ubicación:** descripción común en [L246](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/arcos-compuestos.js#L246); consigna en L256 y primer paso de `mira` en L294.
- **Lo que dice el texto:** «Cada tangente es la altura donde su rayo corta x = 1.» El texto alternativo de `predice` dice: «Rayos de 63,43°, 26,57° y 90° cortan la recta tangente x = 1 a la altura de su tangente».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Cuando cos θ≠0, la recta que contiene el lado final del ángulo corta x=1 en el punto (1;tan θ). A veces hay que prolongar el lado en sentido contrario. Si cos θ=0, las rectas son paralelas y no hay corte.» Para la descripción concreta: los dos primeros ángulos tienen corte; el de 90° no.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§7.4, tan θ=y/x y exclusión x=0](https://openstax.org/books/algebra-and-trigonometry-2e/pages/7-4-the-other-trigonometric-functions). Deducción propia: al prolongar la recta OP hasta x=1, su ordenada es y/x. W3C/WAI, [WCAG 2.2, explicación del criterio 1.1.1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), respalda la coherencia de la descripción textual.
- **Nota:** El rayo de 120° tiene x≤0 y nunca llega a x=1; su recta completa sí lo hace, en (1;−√3). Ese ángulo suma está dentro de los valores posibles del juego (60°+60°). En 90° ni siquiera la recta prolongada corta x=1. La clave «no existe» y la explicación posterior de `predice` ya son correctas: la descripción accesible debe conservar esa excepción.

## Registro de recálculo

T0, T1 y T2 son las semillas 0, 1 y 2 de `ahoraTu`. Se revisaron las explicaciones además de la clave. Las expresiones y contraejemplos de comprobación son propios o proceden del contenido auditado, no de ejercicios de libros externos.

| Unidad · idea | T0 | T1 | T2 |
|---|---|---|---|
| identidades-fundamentales · pitagoricas | senθ=7/25, II → cosθ=−24/25 | cosθ=−5/13, III → senθ=−12/13 | senθ=7/25, I → cosθ=24/25 |
| identidades-fundamentales · reciprocas-division | secθ=17/8 | tanθ=12/5 | cot indefinida en 0° y 180°, dentro de [0°,360°) |
| identidades-fundamentales · auxiliares | senθ+cosθ=2/3 → producto −5/18 | senθ−cosθ=4/3 → producto −7/18 | producto 1/4 → suma de cuartas potencias 7/8 |
| identidades-fundamentales · simplificar-demostrar | sen x, con sen x≠0 | cos x, con cos x≠0 | 1, con cos x≠0 |
| arcos-compuestos · seno-suma | (7·3+24·4)/125=117/125 | (12·15−5·8)/221=140/221 | ((−24)·3−7·4)/125=−4/5 |
| arcos-compuestos · tangente-suma | tanα=1/7, tanβ=7: no existe la tangente de la suma | (2/3)/(17/9)=6/17 | (16/3)/(−2/3)=−8 |
| arcos-compuestos · una-sola-onda | máximo 3+√(4²+3²)=8 | mínimo 4−√(6²+8²)=−6 | máximo −4+√((−4)²+(−3)²)=1 |
| arcos-compuestos · tres-angulos | (2/3+3)/(2−1)=11/3 | (1/3+3/2)/(1/2−1)=−11/3 | (3/4+1)/(3/4−1)=−7 |

Las hipótesis de `auxiliares` son realizables: |2/3| y |4/3| no exceden √2, y el producto 1/4 pertenece a [−1/2;1/2]. Los datos de `tres-angulos` corresponden a dos ángulos agudos cuya suma es menor que 180°; el tercero puede ser agudo u obtuso. No se interpreta una tangente negativa de C como una imposibilidad del triángulo.

**Ocho casos adicionales:** se completaron los diez tipos de simplificación y las cuatro combinaciones seno/coseno con suma/diferencia.

| Caso | Resultado y dominio original |
|---|---|
| simplificar-demostrar T3: csc²x−cot²x | 1; sen x≠0 |
| T4: tan x cos x | sen x; cos x≠0 |
| T5: cot x sen x | cos x; sen x≠0 |
| T6: sen x csc x+cos x sec x | 2; sen x≠0 y cos x≠0 |
| T7: (sen x+cos x)²−2sen x cos x | 1; todo x real |
| T8: sen²x sec²x | tan²x; cos x≠0 |
| T9: (sec²x−1)/tan x | tan x; sen x≠0 y cos x≠0 |
| seno-suma T3: cos(α−β) | ((−8)·12+15·5)/221=−21/221 |

En `predice` de identidades, las claves son, respectivamente: 1+tan²θ=sec²θ; el producto senθ·cscθ exige senθ≠0; (senθ+cosθ)²=1+2senθcosθ; senθ+cosθ=1 no es identidad. En `predice` de arcos compuestos: sen75°≈0,965926; la tangente de la suma de los dos ángulos dados no existe; el máximo de 3senx+4cosx es 5; tan C=3.

Los desarrollos de `mira` dan 1+tan²θ=sec²θ, 1+cot²θ=csc²θ y sen⁴θ+cos⁴θ=1−2sen²θcos²θ. En arcos compuestos, (1+1/3)/(1−1/3)=2; 3senx+4cosx=5sen(x+φ), con cosφ=3/5 y senφ=4/5; y para el triángulo de tangentes 1, 2 y 3 se verifica 1+2+3=1·2·3=6.

## Ideas sin observaciones y límites

- **Unidad identidades-fundamentales:** ideas 1 (`pitagoricas`), 2 (`reciprocas-division`) y 4 (`simplificar-demostrar`) sin observaciones.
- **Unidad arcos-compuestos:** idea 4 (`tres-angulos`) sin observaciones dentro del contexto explícito de ángulos interiores de un triángulo. En ese contexto, excluir 90° basta para que existan las tres tangentes.

No se cuestiona la transformación algebraica ni la fase de `una-sola-onda`: su representación estructurada sí contiene el paréntesis que encierra 3/5 senx+4/5 cosx. La ausencia de ese paréntesis en una extracción plana no es un hallazgo contra la app.

La frase α+β=90° de `tangente-suma` describe los representantes agudos usados en su figura. La regla general ya añade correctamente vueltas de 180°; no se cuenta esa distinción como otro error. No quedan dudas adicionales elevadas a CORREGIR. Quedan nueve unidades del curso, empezando por arcos múltiples y transformaciones trigonométricas.
