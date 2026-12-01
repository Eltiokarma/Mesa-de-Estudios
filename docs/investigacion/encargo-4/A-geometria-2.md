# Encargo 4 · Bloque A · Geometría, parte 2: congruencia y cuadriláteros

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-2.md`.
- **Cobertura:** unidades 3 y 4 de 18; 12 ideas, **180 ejemplos fijos** y **72 instancias generadas**: semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`.
- **Resultado:** **2 fichas CORREGIR: 0 graves, 1 media y 1 leve**. Las claves y cuentas son correctas con las configuraciones que pretende mostrar la app. A-GEO-007 precisa una restricción que debe quedar también en el enunciado.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-007 | media | congruencia · criterios | Restringir C a una semirrecta, no a la recta completa, en el conteo E13 |
| A-GEO-008 | leve | poligonos-y-cuadrilateros · angulos-exteriores | Dos giros valen 70°: las cinco esquinas no son todas distintas |

## Método

Se revisaron `lee`, `predice`, `mira`, `regla`, los 15 ejemplos de cada idea y las seis instancias generadas por idea. Se comprobaron pasos, alternativas y devoluciones, además de las respuestas. Se leyeron los datos de las figuras para resolver correspondencias y posiciones; no se verificó la apariencia en pantalla. Se excluyeron `mundo` y glosarios. No se modificó la app.

Archivos: [congruencia.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/congruencia.js) y [poligonos-y-cuadrilateros.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-y-cuadrilateros.js).

## Fichas

### A-GEO-007 · geometria.congruencia · idea criterios · ejemplos / E13

- **Ubicación:** [L464–472](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/congruencia.js#L464), «El lado que gira».
- **Lo que dice el texto:** «una recta que sale de A a 30° de AB; C va en esa recta»; después: «fuera del ángulo».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Se dibuja AB=12 cm y una semirrecta con origen A que forma 30° con AB. C pertenece a esa semirrecta y es distinto de A. ¿Para cuántos valores enteros de BC se obtienen dos triángulos distintos?» Con esa condición, mantener la respuesta **5**, correspondiente a BC=7,8,9,10,11 cm.
- **Fuente:** OpenStax, *Contemporary Mathematics*, 2023, [§10.1, “Points and Lines”, figura 10.3 y distinción entre recta y rayo](https://openstax.org/books/contemporary-mathematics/pages/10-1-points-lines-and-planes). Para el caso de dos lados y ángulo no comprendido: Jay Abramson, *Algebra and Trigonometry 2e*, 2021, [§10.1, caso ambiguo SSA](https://openstax.org/books/algebra-and-trigonometry-2e/pages/10-1-non-right-triangles-law-of-sines).
- **Nota:** La figura dibuja solo el tramo que sale hacia los 30°, por lo que permite reconocer la intención. Sin embargo, el enunciado y los datos dicen «recta», que continúa al otro lado de A; el paso que excluye ese lado añade una condición. Comprobación propia: A=(0;0), B=(12;0), C=t(cos30°;sen30°). Si BC=r, entonces t=6√3±√(r²−36). Para r=13, ambos valores existen, uno positivo y otro negativo, y ambos producen triángulos no degenerados sobre la recta completa. Sobre la semirrecta se exige t>0 y solo hay uno. Sobre ella, dos soluciones requieren 6<r<12. Es una ambigüedad de alcance, no un fallo de la cuenta de cinco valores bajo la intención del dibujo.

### A-GEO-008 · geometria.poligonos-y-cuadrilateros · idea angulos-exteriores · predice

- **Ubicación:** [L1262](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poligonos-y-cuadrilateros.js#L1262) y devolución de L1268.
- **Lo que dice el texto:** «5 esquinas, todas distintas»; da giros de 60°, 85°, 70° y 75° y marca 70° para el quinto.
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Otra plaza convexa de cinco esquinas que no tienen todas la misma medida». O simplemente eliminar «todas distintas». Mantener **70°** como respuesta y explicar que no se puede repartir la vuelta en cinco partes iguales porque el pentágono no es equiángulo.
- **Fuente:** OpenStax, *Contemporary Mathematics*, 2023, [§10.4, “Sum of Interior and Exterior Angles”](https://openstax.org/books/contemporary-mathematics/pages/10-4-polygons-perimeter-and-circumference). La comprobación concreta es propia: los exteriores de este pentágono convexo suman 5·180°−540°=360°.
- **Nota:** 60+85+70+75=290; el giro restante es 360−290=70°. Hay dos giros iguales y, por tanto, dos interiores iguales a 110°. «No son todos iguales» no significa «son todos distintos». Es una contradicción verbal menor; no se cambia la clave ni se necesita sustituir los números.

## Registro de recálculo: 180 ejemplos fijos

Cada fila enumera **E1 a E15** en el orden de la app. Las cuentas y demostraciones se rehicieron con sus condiciones. Los valores de 37° y 53° se entienden bajo la aproximación 3:4:5 que la unidad declara expresamente.

### Congruencia: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| criterios | LAL; ALA; LLL; AAA no fija tamaño; LLA no garantiza congruencia; ALA con B=E=70°; A=D; LLL; LAL; dos triángulos; AC=17 cm; A=D no basta; 5 valores con la restricción de A-GEO-007; BC=14 cm; BAM=55° |
| partes-correspondientes | EF=21 cm; ED; E=70°; DE=15 cm; F=60°; x=6; ABC≅FDE; ADC=80°; CD=5 m; 24 cm; AB=13 cm; ADE=65°; BAD=85°; 24 cm; APB=50° |
| mediatriz-bisectriz | PB=5 km; PK=3 km; 4 m; sí; 40°; x=6; PH=11 cm; APB=100°; OPH=55°; 15 cm; BD=5 cm; 7 cm; APB=70°; C=40°; HPK=116° |
| base-media | MN=4 m; BC=7 cm; AN=5 cm; AMN=62°; MP=6 cm; x=4; 15 cm; 24 cm; ANM=60°; QR=6 cm; MN=13 cm; 32 cm; HM=3 cm; NMP=70°; 12 cm |
| mediana-hipotenusa | CM=2 m; AB=13 cm; MA=MB=MC=6 cm; ACM=30°; BCM=50°; x=5; BMC=50°; 16 cm; 2,5 m; A=30°; MCH=38°; AC máximo entero=9 cm; A=39°; 12 cm; BAC=30° |
| notables | 6√2 cm≈8,5 cm; 7 cm; 15 cm; 4,5 cm; 37° y 53° aproximados; 10 cm; 4√2 cm≈5,7 cm; 8 m; 10 m; 5√3 cm≈8,7 cm; 9 m; AC=28 cm; BC=8√3 cm; AD=4 m; 24 cm |

Comprobaciones de los casos menos inmediatos:

- `criterios`, E5: 7·sen40°≈4,50<5<7; los datos efectivamente admiten dos triángulos. E10: 5<6<10; dos soluciones. E12: igual perímetro y dos lados iguales fuerzan igualdad del tercero; el distractor del perímetro sí garantiza LLL. No se descartó por no ser el nombre de un criterio.
- `partes-correspondientes`, E12: la igualdad BD=EC en el isósceles da AD=AE por LAL; ADE=(180−50)/2=65°. E14: al prolongar AM=4 hasta D con MD=4, AD=8 y CD=AB=9; perímetro ACD=7+8+9=24.
- `mediatriz-bisectriz`, E10: como P está en el segmento BC, PA=PC y BP+PA=BC; perímetro ABP=6+9=15. E14: B=2C y A=60°, por lo que C=40°. E15: las dos mitades en P miden 58° y suman 116°.
- `base-media`, E12: MB+BC+CN+NM=5+14+6+7=32. E13: la reflexión respecto de la bisectriz da AD=AB=10, BH=HD; DC=16−10=6 y HM=DC/2=3. E14: NMP=180−60−50=70°.
- `mediana-hipotenusa`, E11: ACH=64°, ACM=26° y MCH=38°. E12: la hipotenusa vale 10; AC=9 es admisible con el otro cateto √19. E13: 2x+5+3x=90, x=17 y A=39°. E15: CMB es equilátero de lado 3, por lo que el ángulo con la pared es 30°.
- `notables`, E12: AH=12, HC=16 y AC=28 bajo el modelo 3:4:5. E13: la altura divide el isósceles en dos triángulos 30°–60°–90°, con BH=4√3; BC=8√3. E14: BD=12 y AB=16; AD=4.

### Polígonos y cuadriláteros: 90 ejemplos

| Idea | Resultados E1–E15 |
|---|---|
| suma-de-angulos | 720°; 360°; 10 triángulos; 3240°; 9 lados; 9 lados; E=120°; D=144°; 125°; C=110°; 15 lados; 6 lados; CED=80°; 150°; 2160° |
| angulos-exteriores | 45°; 80°; 50°; 18 lados; 360°; 150°; 9 lados; 72°; 12 lados; 36°; perímetro 17 cm; 10 lados; 9 lados; 120°; 6 lados |
| diagonales | 9; 12 desde un vértice; 20; 5; 2; 9 lados; 44; 54; 35; 5 lados; 10 lados; 1260°; 12 lados; 77; 135 |
| paralelogramos | 200 cm; C=65°; B=115°; AO=9 cm; no, trapecio; C=80°; 58 cm; AC=26 cm; EC=5 cm; APB=90°; 24 cm; EF=3 cm; AEB=55°; AB=18 cm; 54 cm |
| rectangulo-rombo-cuadrado | BD=100 cm; AOB=90°; 28 cm; BAC=45°; sí; BD=26 cm; OAB=35°; ABD=58°; lado 10 cm; BD=9 cm; BAE=75°; AC=12 cm; AED=150°; 96 cm; PAD=22,5° |
| trapecios | 6 m; 3 cm; AD=13 cm; B=110°; 15 cm; 17 cm; base menor 7 cm; C=115°; MP=4 cm; base mayor 16 cm; suma 24 cm; ancho 4 m; A=68°; base mayor 20 cm; MP+QN=6 cm |

Comprobaciones:

- `suma-de-angulos`, E12: (n−2+n+1)180=1980, n=6. E13: C+D=200° y CED=180−100=80°. E15: (2n−2)−(n−2)=n=14; suma original 2160°.
- `angulos-exteriores`, E11: los lados del triángulo exterior cumplen FA+3+4=4+2+DE=DE+5+FA. Se obtiene DE=2, FA=1, perímetro 17. Los lados 3,4,2,2,5,1 también cierran al sumarlos como vectores con cambios de dirección de 60°. E15: n(n+4)=60, única solución positiva n=6.
- `diagonales`, E11: D(n+3)−D(n)=3n=30. E12: D(n)=3n implica n=9. E13: n(n−5)=84 implica n=12. Se descartan las raíces negativas y no se confunde el número de diagonales desde un vértice con el total.
- `paralelogramos`, E11: Varignon da lados de 5 y 7, perímetro 24. E12: BE=CF=6 y BC=15 fijan el orden B,E,F,C; EF=3. E15: BP=PC=9, de modo que BC=18 y perímetro 54.
- `rectangulo-rombo-cuadrado`, E13: en ABE los ángulos iguales son 72°; en DCE son 78°; alrededor de E quedan 360−72−60−78=150°. E14: 7k=14, k=2 y los perímetros suman 56+40=96. E15: BAP=67,5° y PAD=90−67,5=22,5°.
- `trapecios`, E6: bases 23 y 11, mediana 17. E11: los tres cortes miden 6,8,10; suman 24. E12: las proyecciones laterales valen (10−4)/2=3, y la altura es √(25−9)=4. E15: los segmentos exteriores de la mediana valen 3 y 3; también MN−PQ=10−4=6.

## Registro de recálculo: generadores

R=`resuelve`; T=`ahoraTu`. Cada celda enumera las semillas **0; 1; 2**.

| Unidad · idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| congruencia · criterios | ALA, tercer ángulo 60°; no asegura LAL; ALA, tercer ángulo 45° | LLL; B=E; ningún triángulo |
| congruencia · partes-correspondientes | F=66°; D=100°; E=87° | DF=6 cm; DE=8 cm; D=45° |
| congruencia · mediatriz-bisectriz | 31°; PAB=50°; 39° | PA=41 cm; PH=34 cm; perímetro 13 cm |
| congruencia · base-media | MNC=110°; perímetro 10,5 cm; MNC=115° | MN=7 cm; AN=5 cm; MN=13 cm |
| congruencia · mediana-hipotenusa | BMC=54°; perímetro 36 cm; BMC=76° | CM=7 cm; BCM=48°; CM=13 cm |
| congruencia · notables | 15+5√3 cm; 84 cm; 27+9√3 cm | CB=6√3 cm; 8 m; 37° y 53° aproximados |
| poligonos-y-cuadrilateros · suma-de-angulos | 95°; 25 lados; 85° | 900°; 12 lados; E=130° |
| poligonos-y-cuadrilateros · angulos-exteriores | 60 lados; 162°; 90 lados | 120°; 12 lados; x=35 |
| poligonos-y-cuadrilateros · diagonales | 15 lados; 65 apretones; 21 lados | 27 diagonales; 11 lados; 14 diagonales |
| poligonos-y-cuadrilateros · paralelogramos | 90°; perímetro 23 cm; 90° | B=128°; perímetro 72 cm; AC=26 cm |
| poligonos-y-cuadrilateros · rectangulo-rombo-cuadrado | 80 cm; BAC=54°; 120 cm | cuadrado; BD=42 cm; OAB=61° |
| poligonos-y-cuadrilateros · trapecios | bases 18 y 8 cm; C=118°; bases 17 y 13 cm | mediana 8 cm; AD=15 cm; PQ=4 cm |

Sustituciones comprobadas: los x de `partes-correspondientes`, R0–R2, son 18,15,21 y los ángulos correspondientes 49°,30°,48°. En `mediatriz-bisectriz`, T0 da x=6 y T1 x=5. En `base-media` y `mediana-hipotenusa`, T2 da x=9 y una longitud de 13, no 9. Los exteriores de `angulos-exteriores`, T2, quedan 60°,60°,135°,105°: todos entre 0° y 180° y con suma 360°. En el rombo de R0 las medias diagonales son 12 y 16, lado 20 y perímetro 80; en R2 son 18 y 24, lado 30 y perímetro 120. Las bases de los trapecios verifican las semisumas y semidiferencias originales.

## Predicciones, convenciones y precisiones que se mantienen

Las doce predicciones tienen la clave correcta con su configuración, salvada la frase de A-GEO-008. En congruencia: las dos longitudes posibles AC son 4√3−3≈3,9 y 4√3+3≈9,9; las marcas dan EF=24 cm; las distancias a las carreteras son ambas 2,5 km; la base media llega a AN=3,5 m; la mediana opuesta a un ángulo de 110° es menor que la mitad del lado opuesto; cada cateto del notable 45°–45° con hipotenusa 10 mide 5√2.

En la predicción de la escalera inclinada, **no** se marcó insuficiencia de datos: se pide comparar con 2 m, no determinar una longitud exacta. Si los lados adyacentes al ángulo C son a,b y el opuesto es c, entonces m²−c²/4=ab·cos C. Por ello m<c/2 para C obtuso, m=c/2 para C recto y m>c/2 para C agudo. El valor numérico de aproximadamente 1,4 m se atribuye expresamente al dibujo con el pie a 2 m; esa limitación ya está escrita.

En polígonos: la partición desde O resta una vuelta y da 540°; el quinto giro da 70°; el decágono tiene 35 diagonales; las diagonales del paralelogramo se bisecan; las del rombo son perpendiculares; y el tramo entre puntos medios de las diagonales del trapecio vale (10−4)/2=3 m.

Se conserva lo siguiente:

- **Trapecio con exactamente un par de lados paralelos.** La app explicita esta convención y distingue trapezoide y paralelogramo. La clasificación aparece también en material oficial del Minedu: Larisa Mansilla Fernández y Ministerio de Educación, *Texto de Matemática 2*, octubre de 2025, sección «Cuadriláteros y su clasificación», [PDF, página 90 del archivo según el índice de búsqueda](https://repositorio.minedu.gob.pe/bitstream/handle/20.500.12799/12632/Texto%20de%20Matem%C3%A1tica%202.pdf?sequence=1#page=90), con [ficha bibliográfica](https://repositorio.minedu.gob.pe/handle/20.500.12799/12632?show=full). Alcance de esa corroboración: se recuperaron la clasificación y los metadatos indexados; la apertura directa del repositorio respondió 403, por lo que no se verificó visualmente la página ni se confunde su posición PDF con la página impresa. El [cuaderno de Matemática 6 del Minedu, archivo 2020, página PDF 24](https://formacionenservicio.minedu.gob.pe/sifods/centro-recurso/2022/Material-educativo/Cuadernos-de-trabajo/matematica-2020-6.pdf#page=24) también muestra en su texto indexado «Solo tienen dos lados paralelos»; no pudo abrirse completo por su tamaño. No hay fundamento aquí para sustituir la convención declarada por «al menos un par».
- **Cuadrado como rectángulo y rombo.** La pregunta generada pide el nombre «más preciso»; por eso las opciones rombo y rectángulo, aun siendo propiedades verdaderas, no crean dos claves igualmente ajustadas a esa consigna.
- **LLA no garantiza congruencia en general.** La idea presenta un contraejemplo válido y no debe convertirse en «LLA nunca permite determinar un triángulo». El propio T2 distingue cero, una y dos construcciones. David E. Joyce explica las condiciones adicionales en su edición de Euclides, *Elementos*, [libro I, proposición 26, “On congruence theorems”, s.f.](https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI26.html). No se añade un hallazgo separado por la abreviación de una regla general que el contexto ejemplifica correctamente.
- **Semidiferencia de bases.** La regla sí declara que AD es la base mayor; no necesita barras de valor absoluto bajo esa condición. Tampoco se cambia el modelo 3:4:5 por una nueva observación sobre 37° y 53°: la aproximación está declarada en la unidad.

## Ideas sin observaciones y límites

- **Unidad congruencia:** ideas 2 a 6 sin observaciones nuevas.
- **Unidad poligonos-y-cuadrilateros:** ideas 1 y 3 a 6 sin observaciones nuevas.

No hay dudas conceptuales adicionales que bloqueen esta entrega. Se revisaron las semillas mínimas declaradas, no todas las posibles; no se auditó la interfaz visual. Acumulado entregado de geometría: **4 de 18 unidades, 24 ideas, 360 ejemplos fijos, 144 instancias generadas y 8 fichas: 1 grave, 3 medias y 4 leves**. La siguiente parte corresponde a circunferencia y proporcionalidad y semejanza.
