# Encargo 4 · Bloque A · Geometría, parte 3: circunferencia y semejanza

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-3.md`.
- **Cobertura:** unidades 5 y 6 de 18; 12 ideas, **180 ejemplos fijos** y **72 instancias generadas**: semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **8 fichas CORREGIR: 0 graves, 4 medias y 4 leves**. No se encontraron claves numéricas equivocadas bajo las configuraciones pretendidas. Hay una pregunta cuyo centro de referencia debe precisarse, una excepción necesaria en la bisectriz exterior y explicaciones que conviene corregir.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-009 | media | proporcionalidad-y-semejanza · bisectriz | La bisectriz exterior no corta la recta del lado opuesto si los lados adyacentes son iguales |
| A-GEO-010 | media | proporcionalidad-y-semejanza · area-y-escala | Definir k como longitud final/inicial, también para reducciones |
| A-GEO-011 | media | circunferencia · inscrito | El ángulo inscrito no mide la mitad porque su vértice esté más lejos |
| A-GEO-012 | media | circunferencia · posiciones | Nombrar el centro cuya distancia se pide en E14 |
| A-GEO-013 | leve | proporcionalidad-y-semejanza · bisectriz | En R2, DC es el tramo menor, no el largo |
| A-GEO-014 | leve | proporcionalidad-y-semejanza · ceva-menelao | Conservar 16/9 durante la resolución; 1,78 no es igual a esa fracción |
| A-GEO-015 | leve | circunferencia · poncelet-pitot | Hablar de segmentos tangentes desde un punto exterior |
| A-GEO-016 | leve | circunferencia · poncelet-pitot | Cada suma de lados opuestos contiene cuatro tramos; los ocho forman el perímetro |

## Método

Se revisaron `lee`, `predice`, `mira`, `regla`, los 15 ejemplos de cada idea y las seis instancias generadas por idea. Se recalcularon las respuestas y se revisaron condiciones, pasos, alternativas y devoluciones. Se consultaron los datos de las figuras cuando fijaban posiciones; esto no constituye una comprobación de su apariencia en pantalla. Se excluyeron `mundo` y glosarios. No se modificó la app.

Archivos: [circunferencia.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/circunferencia.js) y [proporcionalidad-y-semejanza.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/proporcionalidad-y-semejanza.js). R significa `resuelve`; T significa `ahoraTu`; E identifica el ejemplo fijo dentro de la idea. Todas las comprobaciones numéricas y los contraejemplos de este informe son propios.

## Fichas

### A-GEO-009 · geometria.proporcionalidad-y-semejanza · idea bisectriz · regla

- **Ubicación:** [L1125–1127](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/proporcionalidad-y-semejanza.js#L1125).
- **Lo que dice el texto:** «La exterior, que parte el ángulo de afuera, hace lo mismo en la prolongación».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si AB≠AC, la bisectriz exterior de A corta la recta BC en un punto E fuera del segmento BC y cumple BE/CE=AB/AC. Si AB=AC, esa bisectriz es paralela a BC y no existe ese punto de corte». Conservar las longitudes positivas en esta versión del teorema.
- **Fuente:** Anton Petrunin, *Euclidean Plane and its Relatives*, versión educativa de 2021, [§8.4, “Angle Bisectors”, teorema de la bisectriz exterior y ejercicio de perpendicularidad](https://math.libretexts.org/Bookshelves/Geometry/Euclidean_Plane_and_its_Relatives_(Petrunin)/08:_Triangle_Geometry/8.04:_Angle_Bisectors). Para la excepción: G. A. Wentworth, *Plane and Solid Geometry*, 1899, p. 69, [figura y explicación reproducidas por el Florida Center for Instructional Technology, University of South Florida](https://etc.usf.edu/clipart/38600/38656/bistri3_38656.htm). Se consultó esa reproducción, no el libro completo.
- **Nota:** Contraejemplo propio: A=(0;4), B=(−3;0), C=(3;0). AB=AC=5. La bisectriz interior de A es vertical y la exterior es la horizontal y=4, paralela a BC, que está en y=0. No puede dividir externamente BC en razón 1:1 mediante un punto finito. Los ejemplos exteriores de la app usan lados distintos y sus resultados se mantienen.

### A-GEO-010 · geometria.proporcionalidad-y-semejanza · idea area-y-escala · regla

- **Ubicación:** [L2209](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/proporcionalidad-y-semejanza.js#L2209), en relación con `predice`, E5 y los generadores de reducción.
- **Lo que dice el texto:** «k es la razón de dos lados homólogos, de la grande a la chica; S₂ es el área de la grande».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Llamamos figura 1 a la original y figura 2 a su copia semejante. Si k=L₂/L₁, donde L₁ y L₂ son lados homólogos, entonces P₂/P₁=k y S₂/S₁=k². Si 0<k<1, la copia es menor; si k>1, es mayor». Mantener el mismo orden de cociente en todas las fórmulas.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [libro VI, proposición 20](https://mathcs.clarku.edu/~djoyce/java/elements/bookVI/propVI20.html): áreas de polígonos semejantes y razón cuadrada de sus lados correspondientes.
- **Nota:** La regla rotula S₂ como área grande, pero esta misma idea trabaja reducciones con k=1/2, 2/3 y 2/5. En R0, por ejemplo, S₁=90 m² y k=2/3 dan S₂=90·4/9=40 m²; el resto vale 50 m². La cuenta es correcta, pero S₂ es aquí el área menor. Usar «original/copia» evita tener que invertir la definición cada vez que se reduce.

### A-GEO-011 · geometria.circunferencia · idea inscrito · resuelve

- **Ubicación:** [L2073](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/circunferencia.js#L2073); reproducido en las semillas pares 0 y 2.
- **Lo que dice el texto:** «desde el borde, P está más lejos que O, y ve A y B con un ángulo menor».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «P está en la circunferencia y el ángulo APB abarca el mismo arco AB que el ángulo central indicado. Por el teorema del ángulo inscrito, APB mide la mitad». En estos casos se conserva 59° en R0 y 75° en R2.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [libro III, proposición 20](https://mathcs.clarku.edu/~djoyce/java/elements/bookIII/propIII20.html).
- **Nota:** La distancia no justifica la mitad. Contraejemplo propio: en la circunferencia unidad, A corresponde a 0°, B a 118° y P a 359°. P pertenece al arco mayor AB y APB=59°. Sin embargo, PA≈0,01745 es menor que OA=1; además, P dista aproximadamente 0,01504 de la recta AB, mientras que O dista aproximadamente 0,51504. Se puede acercar P a A sin alterar el ángulo inscrito mientras permanezca en ese arco y no coincida con un extremo. Debe enseñarse la relación con el arco, no una causa basada en «más lejos».

### A-GEO-012 · geometria.circunferencia · idea posiciones · ejemplos / E14

- **Ubicación:** [L1558](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/circunferencia.js#L1558).
- **Lo que dice el texto:** «¿A qué distancia está del centro grande?».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «¿A qué distancia del centro de la circunferencia de radio 20 cm está el centro de la circunferencia de radio 4 cm?». Mantener **4 cm**. Nombrar los centros O₂₀, O₆ y O₄ facilita seguir la resta.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [III.11, tangencia interior](https://mathcs.clarku.edu/~djoyce/java/elements/bookIII/propIII11.html) y [III.12, tangencia exterior](https://mathcs.clarku.edu/~djoyce/java/elements/bookIII/propIII12.html), sobre la recta de los centros y el punto de contacto. El cálculo específico es propio.
- **Nota:** El sujeto del enunciado es la circunferencia de radio 6 cm; luego se introduce la de radio 4 cm y su centro entre los otros dos. La pregunta final omite qué centro se busca y el ejemplo no define una figura que lo identifique. O₂₀O₆=20−6=14 cm; O₆O₄=6+4=10 cm; O₂₀O₄=14−10=4 cm. Las alternativas incluyen 14 y 4. Una pregunta explícita elimina la ambigüedad sin alterar la geometría ni la clave pretendida.

### A-GEO-013 · geometria.proporcionalidad-y-semejanza · idea bisectriz · resuelve

- **Ubicación:** [L1042](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/proporcionalidad-y-semejanza.js#L1042), semilla 2.
- **Lo que dice el texto:** «DC es el tramo largo porque AC es el lado largo».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Los tramos guardan la proporción de los lados adyacentes: DC/BD=AC/AB». Para R2: «Como AC<AB, resulta DC<BD».
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [libro VI, proposición 3](https://mathcs.clarku.edu/~djoyce/java/elements/bookVI/propVI3.html).
- **Nota:** R2 da AB=18 cm, AC=12 cm y BC=10 cm. BD=6 cm y DC=4 cm. La clave y el procedimiento son correctos; solo el comentario fijo invierte la comparación. Una devolución basada en la razón funciona también en R0, donde sí corresponde el tramo mayor.

### A-GEO-014 · geometria.proporcionalidad-y-semejanza · idea ceva-menelao · resuelve

- **Ubicación:** [L2531](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/proporcionalidad-y-semejanza.js#L2531), semilla 1.
- **Lo que dice el texto:** «CE = 1,78 · (CE − 7)».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** Conservar la razón exacta obtenida: «CE=(16/9)(CE−7). Multiplicamos por 9: 9CE=16CE−112. Por tanto, CE=16 cm y EA=9 cm». No hace falta convertir la razón a decimal.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, recomendación de conservar valores exactos hasta el paso final](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines). La comprobación algebraica es propia.
- **Nota:** 16/9=1,777…; si se cambia por 1,78, corresponde escribir una aproximación. La ecuación publicada con 1,78 tiene solución 15,974358… y no exactamente 16. Sustituir CE=16 produce 1,78·9=16,02. La respuesta final de 16 cm sí es exacta para los datos originales.

### A-GEO-015 · geometria.circunferencia · idea poncelet-pitot · regla y aprendizaje

- **Ubicación:** [L1363](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/circunferencia.js#L1363) y L1300.
- **Lo que dice el texto:** «Las dos tangentes desde un punto miden igual».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Los dos segmentos tangentes trazados desde un mismo punto exterior hasta sus puntos de contacto tienen igual longitud».
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [libro III, proposición 18](https://mathcs.clarku.edu/~djoyce/java/elements/bookIII/propIII18.html), perpendicularidad del radio y la tangente. De ella y de Pitágoras se obtiene directamente la igualdad de los segmentos; deducción propia indicada abajo.
- **Nota:** La idea anterior define la tangente como recta, que no tiene longitud finita. Si T y S son puntos de contacto y P es exterior, PT²=PO²−r²=PS². Por ejemplo, con PO=13 cm y r=5 cm, PT=PS=12 cm. Esos 12 cm miden los segmentos, no las rectas tangentes completas. La condición de punto exterior asegura las dos tangentes distintas.

### A-GEO-016 · geometria.circunferencia · idea poncelet-pitot · mira

- **Ubicación:** [L1359](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/circunferencia.js#L1359).
- **Lo que dice el texto:** «AB + CD y BC + DA juntan los mismos ocho tramos».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Cada suma de lados opuestos reúne una longitud de cada pareja de segmentos tangentes; por eso ambas sumas son iguales». Los ocho segmentos forman el perímetro completo.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [III.18](https://mathcs.clarku.edu/~djoyce/java/elements/bookIII/propIII18.html) y [noción común 2 del libro I](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/cn.html). La descomposición que demuestra aquí Pitot es propia.
- **Nota:** Si los contactos consecutivos son E,F,G,H, escribimos AE=AH=x, BE=BF=y, CF=CG=z y DG=DH=w. Entonces AB+CD=(x+y)+(z+w), mientras que BC+DA=(y+z)+(w+x). Cada suma contiene cuatro segmentos y ambas tienen el mismo valor x+y+z+w. El perímetro tiene ocho segmentos y vale 2(x+y+z+w). Se mantiene la respuesta numérica de la escena.

## Registro de recálculo: 180 ejemplos fijos

Cada fila enumera **E1 a E15** en el orden de la app. Los ángulos se expresan en grados; las razones, sin unidad.

### Circunferencia: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| tangentes | 12 cm; 13 cm; 50°; 90°; 18 cm; 16 cm; 5 cm; 35°; 15 cm; 16 cm; 120 cm; 40 cm; aproximadamente 16 km; 60°; 31 cm |
| poncelet-pitot | PS=9 cm; DA=4 cm; r=2 cm; perímetro 52 cm; diámetro 4 cm; BD=6 cm; cateto 10 cm; perímetro 40 cm; perímetro 24 cm; BC=10 cm; r=6 cm; AD=18 cm; perímetro 40 cm; perímetro 24 cm; r=3 cm |
| posiciones | secantes; d=12 cm; interiores; d=15 cm; r=13 cm; r=9 cm; r=6 cm; r=6 cm; 5<r<25; 3<d<17; segmento tangente 12 cm; radio menor 4 cm; diámetro 10 cm; 4 cm con A-GEO-012; radio mayor 15 cm |
| inscrito | 35°; 140°; 60°; 56°; 90°; 65°; 150°; 34°; 40°; 25°; 120°; 70°; 60°; 60°; 60° |
| interior-exterior | 70°; 40°; 110°; 55°; 50°; 60°; 110°; 130°; 70°; 250°; 90°; 100°; 55°; 65°; 50° |
| cuadrilatero-inscrito | D=110°; C=95°; sí; B=85°; C=70°; A=120°; B=105°; no, suman 175°; exterior 70°; D=60°; ADC=75°; P+C=180°; A=70°; ABC=105°; C=135° |

Comprobaciones de los casos menos inmediatos:

- `tangentes`, E13: con el modelo geométrico dado, radio 6371 km y altura 0,02 km, la longitud al punto de tangencia es √((6371,02)²−6371²)=√254,8404≈15,9637 km. El redondeo a 16 km es correcto; esto verifica el ejercicio ideal, no un dato de `mundo`. E15: las semicuerdas de 24 y 7 cm en radio 25 dejan distancias al centro de 7 y 24 cm; al estar en lados opuestos, se suman y dan 31 cm.
- `poncelet-pitot`, E11: la altura del trapecio es 12 cm y el radio 6 cm. E12: la altura es 12 y el modelo notable declarado da CD=15 y proyección 9; suma de bases 27 y diferencia 9 dan AD=18. E15: el triángulo rectángulo 7–24–25 tiene r=(7+24−25)/2=3.
- `posiciones`, E9: |r−10|<15<r+10 equivale a 5<r<25. E11: la tangente exterior común mide √(13²−(9−4)²)=12. E12: los tres radios resultan 4,6,8. La condición de radios mayor y menor de la regla se conserva; no se extendió esa clasificación al caso de circunferencias coincidentes.
- `inscrito`, E7: el arco mayor de 300° da 150°. E12: los ángulos del triángulo son 50°,60°,70°. E13: los arcos correspondientes son 80°,80°,80°,120° y ACD=60°. E15: ACE abarca el arco EFA de 120°, de modo que vale 60°.
- `interior-exterior`, E14: x=15 y los arcos 75° y 55° producen el ángulo interior de 65°. E15: los arcos de 140° y 40° producen el exterior de 50°.
- `cuadrilatero-inscrito`, E12: P y C son rectos, así que suman 180°. E13: 2x+10=3x−20 da x=30 y A=70°. E14: el arco opuesto mide 120°+90°=210°, de donde ABC=105°. E15: A=45° y C=135°.

### Proporcionalidad y semejanza: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| thales | 12 cm; 9 cm; 80 m; 2:3; sí, razón 0,6; 16 cm; 7 cm; AB=9 cm; NC=6 cm; 9 cm; DE=12 km; AB=10 cm; RC=9 cm; EF=15 cm; AN=6 cm |
| bisectriz | DC=9 cm; BD=6 cm; AC=10 cm; BD=5 cm; 2:3; perímetro 35 cm; CE=10 cm; AB=6 cm; DE=24 cm; BD=30/7 cm; perímetro 105 cm; AE=4 cm; BD=8 cm; BC=8 cm; BC=15 cm |
| semejanza | 8 m; EF=15 cm; k=2; MN=4 cm; sí, k=1,5; 6 m; EF=10,5 cm; lado 15 cm; BC=15 cm; pared 6 m; perímetro 15 cm; estaca a 4 m; AB=10 cm; x=8; altura 2,4 m |
| encajados | AD=3,2 cm; AD=5 cm; CD=8 cm; homólogo CB; puntal 1,5 m; AB=6 cm; AC=15 cm; DE=5 cm; lado del cuadrado 4 cm; AE=2,4 cm; lado del cuadrado 4 cm; lado del cuadrado 6 cm; DC=5 cm; BD=21 cm; puntal 3 m |
| area-y-escala | 600 cm²; 45 cm²; factor 2; perímetro 36 cm; 150 cm²; 40 m²; 270 m²; lado 12 cm; 75 soles; 600 cm²; 250 m²; 100 cm²; 54 cm²; 6 cm; 27 horas |
| ceva-menelao | CE/EA=1/6; EA=2 cm; CE=5 cm; sí; razón 1/2; CE=6 cm; EA=6 cm; AB=8 cm; AF:FB=1:2; BD=10 cm; CE=6 cm; CE=6 cm; AB=10 cm; EA=2 cm; DC=21 cm |

Comprobaciones:

- `bisectriz`, E7: con AB=12, AC=8 y BC=5, BE=CE+5 y BE/CE=3/2; CE=10. E9: DC=4, CE=20 y DE=24. E14: (BC+12)/12=10/6, así que BC=8. En estos casos la bisectriz exterior sí tiene intersección finita.
- `semejanza`, E7: los lados 5 y 8 con ángulo comprendido de 60° dan el tercero √(25+64−40)=7; la razón 1,5 produce EF=10,5. E12: la reflexión del recorrido entre postes de 3 y 6 m, separados 12 m, fija el punto de menor longitud a 4 m del primero. E15: las escaleras cruzadas dan h=4·6/(4+6)=2,4.
- `encajados`, E6: AB²=4·9=36. E9: x/12=(6−x)/6 da x=4. E12: x/15=(10−x)/10 da x=6. Se verificaron las correspondencias de vértices antes de formar cada razón.
- `area-y-escala`, E12: el área total es (√4+√9+√25)²=100. Las longitudes homólogas se suman en la configuración dada; no se sumaron directamente las áreas de las tres piezas triangulares como si cubrieran toda la figura. E13: se quitan tres triángulos de área 81/9=9, quedando 81−27=54. E14: la razón de semejanza 5/3 transforma 10 en 10·3/5=6 al volver al tamaño menor.
- `ceva-menelao`, E13: los lados obtenidos 10,13,5 cumplen la desigualdad triangular. E14: los lados 5,7,6 también forman un triángulo. E15: D está en la prolongación más allá de B, de modo que DC=BD+7; BD/DC=2/3 lleva a DC=21. Las longitudes se usan positivas bajo el orden de puntos que declara el ejercicio.

## Registro de recálculo: generadores

Cada celda enumera las semillas **0; 1; 2**. Se conservaron las respuestas numéricas; las correcciones de explicación están en las fichas.

| Unidad · idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| circunferencia · tangentes | 96 cm; 48 cm; 112 cm | 16 cm; 12 cm; r=13 cm |
| circunferencia · poncelet-pitot | 42 cm; r=6 cm; 47 cm | DA=11 cm; BD=3 cm; r=4 cm |
| circunferencia · posiciones | exteriores; r=5 cm; secantes | tangentes interiores; d=10 cm; r=4 cm |
| circunferencia · inscrito | 59°; 73°; 75° | 70°; 148°; 62° |
| circunferencia · interior-exterior | 46°; 127°; 90° | 88°; 63°; 78° |
| circunferencia · cuadrilatero-inscrito | 138°; sí; 149° | 74°; 93°; sí |
| proporcionalidad-y-semejanza · thales | AN=2 cm; EF=4 cm; AN=12 cm | EF=18 cm; DE=9 cm; NC=7,5 cm |
| proporcionalidad-y-semejanza · bisectriz | DC=10 cm; perímetro 72 cm; DC=4 cm | BD=3 cm; AC=20 cm; perímetro 30 cm |
| proporcionalidad-y-semejanza · semejanza | altura 9,6 m; lado menor 10 cm; altura 4,8 m | altura 9 m; EF=20 cm; MN=3 cm |
| proporcionalidad-y-semejanza · encajados | AC=16 cm; OD=10 cm; AC=8 cm | AD=5 cm; AD=7,5 cm; AB=3 cm |
| proporcionalidad-y-semejanza · area-y-escala | resto 50 m²; factor 16; resto 63 m² | 162 cm²; lado 32 cm; resto 9 m² |
| proporcionalidad-y-semejanza · ceva-menelao | CE=3 cm; CE=16 cm; CE=5 cm | CE=2 cm; AF:FB=2:1; EA=24 cm |

Además de sustituir resultados, se comprobaron la existencia de los triángulos y el orden de puntos de las extensiones. En `bisectriz`, R0 usa AB:AC=15:25 y BC=16, con DC=10; R2 usa 18:12 y BC=10, con DC=4. Los lados de T0, 5,15,12, y los de T1, 25,20,27, satisfacen la desigualdad triangular. En `ceva-menelao`, R0 tiene lados 3,4,5; R1 es equilátero de lado 7; R2 tiene lados 8,2,8. T0 usa 5,7,5 y T2 usa 8,5,8. Todos son realizables.

## Predicciones y precisiones que se mantienen

Las doce predicciones conservan su clave bajo las configuraciones indicadas. En particular:

- La predicción del cuadrilátero mueve D dentro del círculo **manteniendo el cuadrilátero convexo y D al lado opuesto de B respecto de AC**, según los datos de su figura. En esa configuración el ángulo en D aumenta y la suma con el de B supera 180°. No se marcó como falsa por interpretar «dentro» sin las posiciones que la escena ya fija. Esa conclusión no debe generalizarse a cualquier punto interior del disco.
- El ángulo semiinscrito usa la semirrecta tangente seleccionada en la figura. Se conserva 50°; no se introduce el suplemento 130° como segunda respuesta a una región distinta de la pedida.
- La regla de cuadriláteros inscritos declara convexidad. La clasificación de posiciones distingue radios mayor y menor; las circunferencias coincidentes no forman parte de esa clasificación declarada. Si se amplía el alcance a radios iguales y centros iguales, habrá que nombrar ese caso expresamente; no se contó como error actual.
- La semejanza por LAL utiliza el ángulo comprendido, establecido por el contexto y por los ejercicios correspondientes. Tampoco se confundieron etiquetas de construcciones diferentes entre `mira` y `regla` de encajados.
- Las aplicaciones de Poncelet con una tercera tangente sitúan sus intersecciones en los segmentos previstos. Los perímetros de E9, E13 y E14 se mantienen. Las aproximaciones notables de 37° y 53° se interpretan bajo el modelo declarado en el curso.

## Ideas sin observaciones y límites

- **Unidad circunferencia:** tangentes, interior-exterior y cuadrilatero-inscrito sin observaciones nuevas.
- **Unidad proporcionalidad-y-semejanza:** thales, semejanza y encajados sin observaciones nuevas.

No quedan dudas conceptuales que bloqueen esta parte. La revisión de generadores cubre las semillas mínimas indicadas, no todo su espacio de valores, y no incluye verificación visual de la interfaz. Acumulado entregado de geometría: **6 de 18 unidades, 36 ideas, 540 ejemplos fijos, 216 instancias generadas y 16 fichas: 1 grave, 7 medias y 8 leves**. La siguiente parte corresponde a puntos notables y relaciones métricas.
