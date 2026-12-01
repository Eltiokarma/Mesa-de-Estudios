# Encargo 4 · Bloque A · Geometría, parte 4: puntos notables y relaciones métricas

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-4.md`.
- **Cobertura:** unidades 7 y 8 de 18; **12 ideas, 90 ejemplos fijos y 54 instancias generadas**.
- **Resultado:** **5 fichas CORREGIR: 3 graves, 1 media y 1 leve**. Los hallazgos graves afectan la existencia de las figuras: no basta con que una sustitución en la fórmula dé un número positivo.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-017 | grave | puntos-notables · incentro | E8 y T2 dan radios inscritos incompatibles con sus perímetros |
| A-GEO-018 | grave | puntos-notables · incentro | E12 asigna a la bisectriz una longitud incompatible con los tres lados |
| A-GEO-019 | grave | relaciones-metricas · ptolomeo | T0 no es cíclico con la diagonal dada; T2 ni siquiera forma un cuadrilátero |
| A-GEO-020 | media | puntos-notables · ortocentro | En E12, A y H coinciden: no determinan la «recta AH» |
| A-GEO-021 | leve | relaciones-metricas · potencia y ptolomeo | Marcar como aproximaciones los decimales redondeados de T1 |

## Método y alcance efectivo

Se revisaron las explicaciones y predicciones disponibles, las reglas, las soluciones, alternativas y devoluciones, y la realizabilidad de sus datos. En `puntos-notables` se revisaron `lee`, `predice`, `mira`, `regla`, los 90 ejemplos fijos y las semillas 0, 1 y 2 de los seis `resuelve` y los seis `ahoraTu`: 36 instancias. En `relaciones-metricas`, las seis ideas del corte auditado **no definen `lee`, `resuelve` ni `ejemplos`**; sí tienen `predice`, `mira`, `regla` y `ahoraTu`. Se revisaron esas secciones y las 18 instancias de `ahoraTu`. No se contabilizaron como leídos ejemplos que no existen en este archivo.

Se consultaron datos de figuras para fijar posiciones, sin afirmar una verificación visual de la interfaz. Se excluyeron `mundo` y glosarios; no se modificó la app. E designa un ejemplo fijo; R, `resuelve`; T, `ahoraTu`; los números de R y T son las semillas. Los contraejemplos, recálculos y reemplazos numéricos propuestos son propios.

Archivos: [puntos-notables.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/puntos-notables.js) y [relaciones-metricas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/relaciones-metricas.js).

## Fichas

### A-GEO-017 · geometria.puntos-notables · idea incentro · ejemplos / E8 y ahoraTu / semilla 2

- **Ubicación:** [E8, L1412–1416](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/puntos-notables.js#L1412); [casoAreaIn, L1574–1583](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/puntos-notables.js#L1574).
- **Lo que dice el texto:** E8: «30 cm de perímetro» y «radio 3 cm». T2: «32 cm de perímetro» y «radio 6 cm».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Los datos deben proceder de un triángulo realizable. Reemplazo para E8: «Un triángulo tiene 36 cm de perímetro y su circunferencia inscrita tiene radio 3 cm. ¿Cuál es su área?». Respuesta: **54 cm²**. Reemplazo para T2: perímetro **72 cm** y radio **6 cm**; respuesta **216 cm²**. Los triángulos 9–12–15 y 18–24–30 comprueban, respectivamente, que estos reemplazos existen. En el conjunto de casos, obtener perímetro e inradio de una misma figura válida; no escogerlos como datos independientes sin comprobar compatibilidad.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.2, “Using Heron’s Formula to Find the Area of a Triangle”](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-2-non-right-triangles-law-of-cosines). La cota s≥3√3r aparece expresamente en la solución 2 de Yadamsuren Myagmarsuren al problema de Dan Sitaru, [“An Inequality of Degree 3 with Inradius”, Cut the Knot, s.f.](https://www.cut-the-knot.org/triangle/InequalityOfThirdDegreeWithInradius.shtml). A continuación se da una comprobación propia de la cota, sin depender del problema de esa página.
- **Nota:** Para perímetro P=2s, todo triángulo cumple r≤P/(6√3). Con P=30, r≤2,88675… cm: r=3 es imposible. Con P=32, r≤3,07920… cm: r=6 es imposible. Por tanto, **45 cm² y 96 cm² no son áreas de los triángulos descritos**, aunque las multiplicaciones r·s estén bien hechas. Prueba breve: sean u=s−a, v=s−b y w=s−c; son positivos y u+v+w=s. Herón da S²=suvw. Como uvw≤(s/3)³, S≤s²/(3√3). Al dividir entre s y usar S=rs, se obtiene la cota. La igualdad corresponde al equilátero. La elección independiente de P y r en el generador explica la reproducción del problema; no se afirma haber recorrido todas sus semillas.

### A-GEO-018 · geometria.puntos-notables · idea incentro · ejemplos / E12

- **Ubicación:** [L1442–1450](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/puntos-notables.js#L1442), «El incentro sobre una bisectriz».
- **Lo que dice el texto:** «AB = 6 cm, AC = 9 cm y BC = 10 cm. La bisectriz AD (D en BC) mide 10 cm».
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Manteniendo los tres lados, AD mide **√30 cm**, y la respuesta es **AI=3√30/5 cm≈3,2863 cm**. El enunciado puede dar AD=√30 cm para conservar el objetivo de repartir la bisectriz; debe actualizarse la respuesta, las alternativas y la explicación de sus errores. No basta con cambiar la clave a otra de las cinco alternativas actuales: ninguna representa este valor.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [VI.3, teorema de la bisectriz](https://mathcs.clarku.edu/~djoyce/java/elements/bookVI/propVI3.html); Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.2, ley de cosenos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-2-non-right-triangles-law-of-cosines). La comprobación de la longitud es propia.
- **Nota:** La razón BD:DC=6:9=2:3 sí está bien, y da BD=4, DC=6. Stewart produce 9²·4+6²·6=10(AD²+24), de donde AD²=30. También se comprueba sin invocar Stewart: con B=(0;0), C=(10;0), A=(11/4;√455/4) y D=(4;0), AB=6, AC=9 y AD²=(−5/4)²+455/16=30. BI biseca el ángulo ABD, por lo que AI/ID=AB/BD=3/2 y AI=(3/5)AD. El procedimiento de reparto original es correcto; el dato AD=10 no pertenece al triángulo de lados 6,9,10. La referencia a un examen como «modelo con otros números» no valida los números adaptados ni atribuye este error al examen oficial.

### A-GEO-019 · geometria.relaciones-metricas · idea ptolomeo · ahoraTu / semillas 0 y 2

- **Ubicación:** [L620–631](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/relaciones-metricas.js#L620). La selección independiente de cuatro lados también aparece en la otra variante, L634; no se ha demostrado que todas sus salidas sean inválidas.
- **Lo que dice el texto:** T0: «AB = 9, BC = 4, CD = 5, DA = 8 y la diagonal AC = 9»; T2: «AB = 8, BC = 2, CD = 2, DA = 2 y la diagonal AC = 5». Ambos afirman estar inscritos en una circunferencia.
- **Veredicto:** **CORREGIR (grave)**.
- **Lo correcto:** Obtener lados y diagonales de un mismo cuadrilátero cíclico convexo. Para comprobar un reemplazo sencillo: un rectángulo con lados consecutivos 6,8,6,8 y AC=10 es cíclico, y BD=(6·6+8·8)/10=10. Si se quiere mantener los cuatro lados de T0, su diagonal debe ser AC=√(1771/19)≈9,65456, y BD=77/AC≈7,97551; no AC=9. La versión con rectángulo puede servir de caso básico; para otros niveles, usar cuatro puntos distintos de una circunferencia en orden y derivar todas las medidas de ellos. Recalcular las alternativas y evitar duplicar la correcta cuando las diagonales sean iguales.
- **Fuente:** Alexander Bogomolny, [“Ptolemy’s Theorem”, Cut the Knot, s.f., enunciado y apartado final sobre diagonales de un cuadrilátero cíclico](https://www.cut-the-knot.org/proofs/ptolemy.shtml). Complemento: Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.2, ley de cosenos](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-2-non-right-triangles-law-of-cosines). Los dos contraejemplos se comprueban abajo con los datos publicados.
- **Nota:** En T0, la ley de cosenos da cos B=(9²+4²−9²)/(2·9·4)=2/9 y cos D=(8²+5²−9²)/(2·8·5)=1/10. Ambos ángulos son agudos y no pueden sumar 180°, como exige la condición cíclica. Para esos lados, la relación exacta es AC²=(9·5+4·8)(9·8+4·5)/(9·4+5·8)=1771/19. Los dos triángulos con diagonal 9 sí pueden existir por separado; eso no los convierte en un cuadrilátero cíclico. En T2, 8>2+2+2 impide cerrar cualquier cuadrilátero; además, el triángulo ACD tendría lados 2,2,5, que tampoco existe. No debe aceptarse **8,56** en T0 ni **4** en T2 como solución de esos enunciados imposibles. El teorema de Ptolomeo de la regla es correcto: el problema está en sus datos de aplicación.

### A-GEO-020 · geometria.puntos-notables · idea ortocentro · ejemplos / E12

- **Ubicación:** [L1845–1854](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/puntos-notables.js#L1845), «La canaleta por el ortocentro».
- **Lo que dice el texto:** «La recta AH corta BC en P, con BP = 9 cm y PC = 16 cm. AC = 20 cm».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «La altura trazada desde A corta el lado BC en P, con BP=9 cm y PC=16 cm. AC=20 cm. ¿Cuánto mide AB?». Mantener **AB=15 cm** y, si se conserva H en la explicación, decir que **H coincide con A**. Revisar el rótulo que presenta AH como una recta determinada por dos puntos distintos.
- **Fuente:** Euclides, *Elementos*, edición digital de David E. Joyce, s.f., [I.48, recíproco de Pitágoras](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI48.html). La identificación del ortocentro se deduce de las dos alturas que son los catetos.
- **Nota:** Los datos de la figura son A=(9;12), B=(0;0), C=(25;0), coherentes con P=(9;0). Dan AP=12, AB=15, AC=20 y BC=25. Como 15²+20²=25², A es el vértice recto y H=A. Dos nombres del mismo punto no determinan la recta AH; la altura AP sí queda determinada por su perpendicularidad a BC. Es una condición degenerada en la formulación, no una cuenta equivocada. Con el enunciado corregido se conserva íntegramente el objetivo de aplicar Pitágoras dos veces.

### A-GEO-021 · geometria.relaciones-metricas · ideas potencia y ptolomeo · ahoraTu / semilla 1

- **Ubicación:** [potencia, L523](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/relaciones-metricas.js#L523) y [ptolomeo, L643](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/relaciones-metricas.js#L643).
- **Lo que dice el texto:** «PT = √(5 · 11) = 7,42» y «AC/BD = (5 · 9 + 6 · 7) / (5 · 6 + 9 · 7) = 0,94».
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «PT=√55≈7,42» y «AC/BD=87/93=29/31≈0,94». Si las alternativas se presentan en decimales, pedir una aproximación a las centésimas. Mantener esas alternativas numéricas como aproximaciones.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, conservación de valores exactos hasta el resultado final](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines).
- **Nota:** 7,42²=55,0564, no 55; 0,94·93=87,42, no 87. La semilla impar de Ptolomeo aquí sí admite un cuadrilátero cíclico con lados 5,6,7,9; esta precisión no se confunde con los datos imposibles de A-GEO-019. El mismo criterio de indicar aproximación conviene conservar cuando se ofrecen 4,53 y 3,74 para las raíces √20,5 y √14 en Stewart.

## Registro de recálculo: puntos notables, 90 ejemplos fijos

Cada fila enumera **E1 a E15** en el orden de la app. Se señala expresamente lo que no puede aceptarse con los datos originales.

| Idea | Resultados E1–E15 |
|---|---|
| baricentro | AG=10 cm; AG=8 cm; GM=7 cm; 12 cm²; BN=15 cm; AM=15 cm; AM=18 cm; 30 cm²; BG=6 cm; AM=18 cm; BG=5 cm; 18 cm²; BG=5 cm; AG=8 cm; AB=10 cm |
| circuncentro | BOC=70°; R=13 cm; OC=9 m; dentro; A=55°; R=5 m; OBC=50°; A=65°; BOC menor=120°; fuera; R=8 cm; R=6,5 cm; R=10 cm; cateto 16 cm; OAC=26° |
| incentro | 3 cm; AK=4 cm; s=10 cm; S=30 cm²; r=2 cm; AF=2 cm; r=2 m; **datos imposibles, A-GEO-017**; perímetro 30 cm; BIC=105°; r=3 cm; **datos incompatibles, A-GEO-018**; AC=12 cm; r=3 cm; A=76° |
| ortocentro | BHC=150°; H=C; dentro; A=70°; HBC=55°; BHC=144°; C=62°; fuera; HAB=18°; A=45°; BIC=115°; AB=15 cm al corregir A-GEO-020; HBC=34°; AH=6 cm; BHC=130° |
| excentro | BEC=65°; AT=9 cm; IBE=90°; A=40°; tres; BT=5 cm; BEC=65°; BT=4 cm; BT=7 cm; EBC=55°; CD=6 cm; IE=10 cm; BEC=65°; BC=11 cm; BEC=70° |
| euler | GH=8 cm; OG=5 cm; OH=9 cm; radio 7 cm; coinciden; GH=12 cm; GH=10 cm; diámetro 24 cm; OH=21 cm; sí, en el eje; GH=5 cm; GH=16 cm; radio 5 cm; circuncentro fuera; NG=2 cm |

Comprobaciones específicas:

- `baricentro`, E12: el cuadrilátero señalado entre A y G contiene dos de las seis partes de igual área, 2·54/6=18. E13: GM=4 y BM=3, por lo que BG=5. E14: la altura del isósceles 13,13,10 es 12; AG=8. E15: AG=6, BG=8 y el ángulo AGB es recto, así que AB=10. Dos medianas perpendiculares son posibles: tomando G como origen, A=(6;0), B=(0;8), C=(−6;−8), se obtienen AM=9 y BN=12.
- `circuncentro`, E9: el ángulo central correspondiente al arco que no contiene A mide 240°, pero se pide el menor, 120°. E13: BOC es equilátero y R=BC=10. E14: hipotenusa 20 y cateto 12 dan el otro cateto 16. Las restricciones de triángulo acutángulo en los otros ejercicios evitan confundir el ángulo central menor con el reflejo.
- `incentro`, E4 y E5 sí admiten triángulos: s=15,r=2 y s=12,r=2 están dentro de la cota; el segundo puede ser 6–8–10. E9 reconstruye lados 9,10,11 y perímetro 30. E13 reconstruye lados 9,12,13. E14 tiene altura 8, área 48 y s=16, de donde r=3. Las dos excepciones se documentan en las fichas, sin aprobarlas por una mera sustitución.
- `ortocentro`, E11: A=50°, por tanto BIC=115°. E13: C=56° y HBC=34°. E14 sí tiene A y H distintos, pues H=B, y AH=AB=6; no comparte el problema de E12. E15: A=50° y BHC=130°.
- `excentro`, E11: s=21, BT=BD=8 y CD=14−8=6. E12 usa el punto medio M del arco BC que no contiene A: M es el punto medio de IE, por lo que MI=5 da IE=10. Comprobación propia de la propiedad: las bisectrices sitúan I y E sobre AM; en el arco, MB=MC=MI=ME, así que los dos tramos son iguales y M está entre I y E. E13: 90−A/2=A+15 lleva a A=50 y BEC=65. E14: 2s=28 y BC=28−9−8=11, compatible con lados 9 y 8.
- `euler`, E9: 3x−4=2(x+1), x=6, OG=7, GH=14 y OH=21. E10 excluye el equilátero; en el isósceles los centros están sobre el eje de simetría. E15: ON=6, OG=4 y NG=2. No se supone que G sea el punto medio de OH.

## Registro de recálculo: generadores

### Puntos notables: 36 instancias

Cada celda enumera las semillas **0; 1; 2**.

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| baricentro | AG=10 cm; BG=12 cm; área BGC=28 cm² | AG=6 cm; AM=21 cm; GN=3 cm |
| circuncentro | R=17 m; OBC=28°; fuera, ángulo mayor 105° | R=7,5 cm; BOC=92°; A=31° |
| incentro | AF=5 m; r=4 cm; AC=10 cm | AF=8 cm; r=3 cm; **imposible con P=32 y r=6, A-GEO-017** |
| ortocentro | BHC=144°; HBC=20°; AP=8 cm | BHC=147°; A=59°; HBC=60° |
| excentro | BT=6 m; BEC=43°; BEC=28° | BD=7 cm; BT=10 cm; BEC=74° |
| euler | OG=5 y GH=10 cm; GH=14 cm; diámetro 28 cm | OH=21 cm; OH=18 cm; OG=3 cm |

En circuncentro R0, los catetos 16 y 30 dan hipotenusa 34 y radio 17. En incentro R0 los lados 10,15,15 dan s=20 y AF=5; R2 reconstruye lados 16,10,12. T0 usa lados 13,9,6, válidos. En excentro R0, los lados 15,11,16 dan s=21 y BT=6; los ángulos de R1 y R2 son compatibles con A=94° y A=124°, respectivamente. T0 usa lados 10,11,13 y T1 usa 8,15,13; ambos satisfacen la desigualdad triangular. Los casos de Euler con distancias positivas excluyen por sí mismos el equilátero de centros coincidentes.

### Relaciones métricas: 18 instancias

No hay `resuelve` ni ejemplos fijos definidos en estas ideas del corte auditado.

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| triangulo-rectangulo | h=54 | cateto 60 | h=18 |
| euclides | b²=148 | b²=229 | b²=159 |
| stewart | mediana √20,5≈4,53 | bisectriz √14≈3,74 | AD²=52,5 |
| heron | S=126 | S=240 | S=60 |
| potencia | PD=7,2 | PT=√55≈7,42 | PD=40 |
| ptolomeo | **incompatible con ser cíclico, A-GEO-019** | AC/BD=29/31≈0,94 | **no existe el cuadrilátero, A-GEO-019** |

Comprobaciones:

- `triangulo-rectangulo`: 36·81=2916=54²; 100·36=3600=60²; 9·36=324=18². Las proyecciones son positivas y suman la hipotenusa.
- `euclides`: las proyecciones tienen módulo menor que el lado proyectado: 3<6, 4<7 y 1<4. Los valores de b² son, respectivamente, 196+36−84, 100+49+80 y 169+16−26. La condición agudo/obtuso decide correctamente el signo.
- `stewart`: los lados 12,8,7; 9,8,4; y 6,7,10 son realizables. En T0, (128+98−144)/4=20,5. En T1, BD=3, DC=6 y d²=32−18=14. En T2, (49·5+100·1)/6−5=52,5. Se conserva la correspondencia b² con BD y c² con DC.
- `heron`: para 13,20,21, s=27 y S²=27·14·7·6=15876. Para 20,26,26, s=36 y S²=36·16·10·10=57600. Para 6,25,29, s=30 y S²=30·24·5·1=3600. Todos cumplen la desigualdad triangular. En T2, el valor numérico del perímetro coincide con el área, 60, pero no se presenta como una segunda alternativa distinta: esa duplicación está eliminada en la salida observada.
- `potencia`: 9·4=5·7,2; 5·(5+6)=55; 8·(8+2)=2·40. En los casos exteriores se usa la secante completa, no solo la cuerda. El resultado de T2 es PD=40, mientras que CD=38 es correctamente un distractor.
- `ptolomeo`: T1 da 87/93=29/31. Los lados 5,6,7,9 permiten un cuadrilátero cíclico convexo; las diagonales satisfacen AC²=89·87/93 y BD²=89·93/87, con producto 89. Esto se diferencia de imponer arbitrariamente una quinta medida, como ocurre en T0.

## Predicciones y reglas que se mantienen

Las doce predicciones tienen la clave correcta bajo sus configuraciones. En puntos notables: AG=8 para AM=12; el circuncentro de la escena obtusa está en O=(40;−20) si B=(0;0), C=(80;0), A=(20;20), a distancia 20√5≈44,72 m de las tres casas; la tangente AF vale 3 m para lados 7,8,9; el ortocentro sale del triángulo obtuso; hay una inscrita y tres exinscritas; y O,G,H se alinean en la recta de Euler.

En relaciones métricas: la altura con proyecciones 4 y 9 vale 6; el caso de Euclides con ángulo B=120° da b²=129; la mediana de lados a=8,b=7,c=5 mide √21; Herón para 13,14,15 da 84; la tangente con secante de tramos desde P iguales a 4 y 9 mide 6; y al mover D fuera de la circunferencia manteniendo el cuadrilátero de la escena se pierde la igualdad de Ptolomeo y queda el producto de diagonales menor que la suma indicada.

Se conservan las condiciones ya escritas: ángulo A agudo para el central menor de 2A; ángulos B y C agudos para BHC=180°−A; exclusión del equilátero al definir una recta de Euler única; D sobre BC para las fórmulas de Stewart aquí usadas; lados realizables para Herón; y orden A,B,C,D sobre la circunferencia para Ptolomeo. No se califican como errores por ignorar esas condiciones.

## Ideas sin observaciones y límites

- **Unidad puntos-notables:** baricentro, circuncentro, excentro y euler sin observaciones nuevas.
- **Unidad relaciones-metricas:** triangulo-rectangulo, euclides y heron sin observaciones nuevas. Stewart no tiene errores de cálculo; la precisión de redondeo se incluye en A-GEO-021.

No quedan dudas conceptuales que bloqueen esta parte. Se revisaron las semillas mínimas indicadas y los 90 ejemplos disponibles, no todas las posibles salidas ni la apariencia de las figuras. Las atribuciones de ejercicios adaptados a exámenes no se certifican en este bloque: aquí se verifica su contenido matemático. Acumulado entregado de geometría: **8 de 18 unidades, 48 ideas, 630 ejemplos fijos, 270 instancias generadas y 21 fichas: 4 graves, 8 medias y 9 leves**. La siguiente parte corresponde a polígonos regulares y simetría.
