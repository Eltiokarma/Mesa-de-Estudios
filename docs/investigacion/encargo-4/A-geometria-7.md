# Encargo 4 · Bloque A · Geometría, parte 7: espacio y poliedros

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-geometria-7.md`.
- **Cobertura:** unidades 13 y 14 de 18; **9 ideas y 45 instancias generadas**. No hay ejemplos fijos en estos dos archivos.
- **Resultado:** **6 fichas CORREGIR: 0 graves, 5 medias y 1 leve**. Las cuentas coinciden con las claves bajo las condiciones geométricas que presuponen las soluciones y la aproximación escolar de 37°/53°. Hay que declarar esas condiciones y esa aproximación.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-GEO-035 | media | geometria-del-espacio · recta-perpendicular | Precisar que las rectas del plano pasan por el pie |
| A-GEO-036 | media | geometria-del-espacio · proyeccion-y-angulo | Decir A pertenece al plano cuando se calcula BB′ como AB sen θ |
| A-GEO-037 | media | geometria-del-espacio · proyeccion-y-angulo | Tratar aparte la proyección que se reduce a un punto a 90° |
| A-GEO-038 | media | poliedros · regulares | Acotar a poliedros regulares convexos la clasificación de cinco |
| A-GEO-039 | media | poliedros · euler | El conteo no determina que las caras sean pentagonales |
| A-GEO-040 | leve | geometria-del-espacio · proyeccion-y-angulo y diedro | Anunciar la aproximación del triángulo 3–4–5 para 37° y 53° |

## Método y alcance efectivo

En `geometria-del-espacio` se revisaron las seis ideas, sus tarjetas `lee`, predicciones, opciones y devoluciones, pasos de `mira`, reglas, condiciones y semillas 0,1,2 de `resuelve` y `ahoraTu`: **36 instancias**. En `poliedros` se revisaron las tres ideas y esas mismas secciones disponibles; no define `lee` ni `resuelve`, por lo que se comprobaron **9 instancias de ahoraTu**, semillas 0,1,2.

Se recalcularon longitudes, radicales, ángulos, desigualdades y conteos, incluyendo la consistencia de los enunciados. R y T designan `resuelve` y `ahoraTu`; el número es la semilla. Se leyeron los datos y textos alternativos de las figuras; no se comprobó la apariencia en pantalla. No se modificó la app. Se excluyeron `mundo` y glosarios. Los contraejemplos por coordenadas y las cuentas de este informe son propios; no se copiaron problemas comerciales.

Archivos: [geometria-del-espacio.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-del-espacio.js) y [poliedros.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poliedros.js).

## Fichas

### A-GEO-035 · geometria.geometria-del-espacio · idea recta-perpendicular · regla

- **Ubicación:** [L164](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-del-espacio.js#L164).
- **Lo que dice el texto:** «Entonces es perpendicular a todas las rectas del plano».
- **Veredicto:** **CORREGIR (media)**. Falta conservar el punto de intersección que sí aparece correctamente en `mira`. En el sentido escolar de rectas perpendiculares que se cortan, no todas las rectas del plano cortan a la recta perpendicular a él. Sus direcciones sí son ortogonales.
- **Lo correcto:** «Si L es perpendicular a dos rectas del plano que se cortan en su pie O, entonces L es perpendicular al plano. Forma 90° con toda recta de ese plano que pase por O». Así se conserva el criterio sin introducir una convención distinta sobre rectas cruzadas.
- **Fuente:** Euclides, *Elementos*, libro XI, [definición 3](https://mathcs.clarku.edu/~djoyce/java/elements/bookXI/defXI3.html) y [proposición 4](https://mathcs.clarku.edu/~djoyce/java/elements/bookXI/propXI4.html), edición digital y comentarios de David E. Joyce, s.f., Clark University. Ambas especifican la intersección.
- **Contraejemplo propio:** el eje z es perpendicular al plano z=0. La recta del plano dada por y=1,z=0 no corta al eje z; son rectas cruzadas con direcciones ortogonales. La recta y=0,z=0 sí pasa por el pie y lo corta a 90°.

### A-GEO-036 · geometria.geometria-del-espacio · idea proyeccion-y-angulo · lee, regla y problemas

- **Ubicación:** [L253](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-del-espacio.js#L253), regla L296–298 y enunciados generados, especialmente R1/T1.
- **Lo que dice el texto:** «El segmento AB′, dentro del plano, es la proyección de AB»; en R1 se da un segmento de 5 cm a 53° y se pide «la distancia BB′ de su extremo B al plano», sin declarar en el enunciado que A esté en él.
- **Veredicto:** **CORREGIR (media)**. La proyección general es A′B′. Puede llamarse AB′ si A=A′ porque A pertenece al plano. La longitud y la inclinación por sí solas no determinan la distancia de B al plano; sí determinan la magnitud del cambio de altura entre A y B.
- **Lo correcto:** añadir: «A está en el plano y B queda por encima de él». Entonces AB′=AB cos θ y BB′=AB sen θ. Para el caso general, proyectar los dos extremos y escribir A′B′. `mira` ya afirma que AB llega al plano en A: hacer explícita esa condición en la tarjeta, la regla y cada pregunta que la necesita.
- **Fuente:** Euclides/Joyce, s.f., [libro XI, definición 5](https://mathcs.clarku.edu/~djoyce/java/elements/bookXI/defXI3.html), que parte de un extremo en el plano; Gilbert Strang y Edwin Herman, *Calculus, Volume 3*, OpenStax, 2016, [§2.5, teorema 2.13, distancia entre un plano y un punto](https://openstax.org/books/calculus-volume-3/pages/2-5-equations-of-lines-and-planes-in-space).
- **Contraejemplo propio:** respecto de z=0, A=(0;0;4) y B=(5√3;0;9) determinan AB=10 y una inclinación de 30°. Sin embargo, B está a 9 del plano, no a 10 sen 30°=5. Al trasladar ambos extremos 4 unidades hacia abajo, la longitud y la inclinación no cambian y B queda a 5. La proyección mide 5√3 en ambos casos.

### A-GEO-037 · geometria.geometria-del-espacio · idea proyeccion-y-angulo · regla

- **Ubicación:** [L296–298](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-del-espacio.js#L296).
- **Lo que dice el texto:** «El ángulo entre una recta y un plano es el que forma con su proyección»; «θ va de 0° a 90°».
- **Veredicto:** **CORREGIR (media)**. A 90° la proyección de la recta es un punto; no hay otra recta con la cual medir un ángulo. La fórmula de longitud proyectada sigue siendo válida.
- **Lo correcto:** «Si la recta no es perpendicular al plano, su ángulo con el plano es el ángulo agudo o nulo con su recta proyectada. Si es perpendicular, el ángulo es 90° y su proyección se reduce a un punto». No excluir 90° del tema: explicar el caso separado.
- **Fuente:** Euclides/Joyce, s.f., [XI, definición 5 y comentario](https://mathcs.clarku.edu/~djoyce/java/elements/bookXI/defXI3.html), construcción mediante una recta proyectada; Strang y Herman, 2016, [OpenStax §2.5, normales al plano y proyección](https://openstax.org/books/calculus-volume-3/pages/2-5-equations-of-lines-and-planes-in-space). El caso degenerado se comprueba directamente por coordenadas.
- **Comprobación propia:** A=(0;0;0), B=(0;0;6), plano z=0. A′=B′=(0;0;0), longitud proyectada 0=6 cos 90°. El ángulo recta–plano es 90°, pero no se define un ángulo entre AB y el “segmento” de longitud cero.

### A-GEO-038 · geometria.poliedros · idea regulares · regla

- **Ubicación:** [L344](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poliedros.js#L344).
- **Lo que dice el texto:** «Un poliedro regular tiene caras polígonos regulares iguales y el mismo número de caras en cada vértice. Solo existen cinco».
- **Veredicto:** **CORREGIR (media)**. La clasificación presentada corresponde a los regulares convexos. La condición de convexidad está en la idea anterior, sobre Euler, pero debe acompañar también esta afirmación.
- **Lo correcto:** «En este curso estudiamos los poliedros regulares convexos: sus caras son polígonos regulares congruentes y en cada vértice concurre el mismo número de caras. Existen cinco». Añadir “convexo” a la condición de la regla. No es necesario ampliar el temario a poliedros estrellados.
- **Fuente:** Eric W. Weisstein, s.f., [*Platonic Solid*, definición inicial](https://mathworld.wolfram.com/PlatonicSolid.html) y [*Kepler-Poinsot Polyhedron*, definición y tabla de caras](https://mathworld.wolfram.com/Kepler-PoinsotPolyhedron.html), MathWorld.
- **Ejemplo que muestra el límite:** el gran icosaedro es regular y no convexo; tiene 20 caras triangulares, pero no es el icosaedro convexo de la lista escolar. La existencia de ese objeto no cambia la respuesta de la predicción: tres hexágonos regulares, sin superponerse, suman 360° y no forman una esquina convexa. Comprobación propia de los casos escolares: 3·60°, 4·60°, 5·60°, 3·90° y 3·108° son menores de 360°; 3·120° no lo es.

### A-GEO-039 · geometria.poliedros · idea euler · predice y mira

- **Ubicación:** [L225 y L234](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/poliedros.js#L225).
- **Lo que dice el texto:** después de obtener V=20 con C=12 y A=30, «Es el dodecaedro»; luego, «Comprobación con caras pentagonales: cada arista es lado de dos caras», con 5·12=2·30.
- **Veredicto:** **CORREGIR (media)**. “Dodecaedro” puede designar cualquier poliedro de doce caras; el problema está en presentar las caras pentagonales de la ilustración como una consecuencia de los conteos. No se ha dado regularidad ni el número de lados de cada cara.
- **Lo correcto:** «Tiene 20 vértices. El dodecaedro regular mostrado es un ejemplo con estos conteos». En el paso adicional: «En este ejemplo particular, las 12 caras son pentágonos y se comprueba 5·12=2·30». La solución por Euler se conserva para cualquier poliedro convexo con esos datos.
- **Fuente:** Weisstein, s.f., [*Platonic Solid*, tabla de vértices, aristas y caras del dodecaedro regular](https://mathworld.wolfram.com/PlatonicSolid.html). La no unicidad se demuestra con el prisma siguiente y las fórmulas de conteo, verificadas por agrupación.
- **Contraejemplo propio:** un prisma decagonal convexo tiene V=2·10=20, A=3·10=30 y C=10+2=12. Sus caras son diez cuadriláteros y dos decágonos, no doce pentágonos. La suma de lados de las caras es 10·4+2·10=60=2A. Tiene los mismos tres conteos y otra distribución de caras.

### A-GEO-040 · geometria.geometria-del-espacio · ideas proyeccion-y-angulo y diedro · resuelve/ahoraTu

- **Ubicación:** proyección R0, R1 y T1; diedro R1. Las tablas de razones usadas están en [L57–58](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/geometria/geometria-del-espacio.js#L57).
- **Lo que dice el texto:** «20 · cos 37° = 20 · 4/5 = 16 cm»; «5 · sen 53° = 5 · 4/5 = 4 cm»; «20 · sen 37° = 12 cm».
- **Veredicto:** **CORREGIR (leve)**. La aproximación escolar con el triángulo 3–4–5 es útil, pero no es igualdad exacta para 37° y 53°. No se encontró una advertencia de aproximación en estas tarjetas, reglas o enunciados.
- **Lo correcto:** anunciar «Usa sen 37°≈3/5 y cos 37°≈4/5; para 53° se intercambian estas razones». Escribir “≈” en los resultados que dependen de ellas. Como alternativa exacta, dar los lados del triángulo y no fijar los ángulos en grados enteros. Se respeta la convención preuniversitaria peruana sin convertirla en identidad.
- **Fuente:** Jay Abramson, *Precalculus 2e*, OpenStax, 2021, [§5.2, “Using a Calculator to Find Sine and Cosine”](https://openstax.org/books/precalculus-2e/pages/5-2-unit-circle-sine-and-cosine-functions). Valores numéricos recalculados en grados para este informe.
- **Comprobación propia:** cos 37°=sen 53°≈0,7986355100 y sen 37°≈0,6018150232. Así, 20 cos 37°≈15,9727102; 5 sen 53°≈3,99317755; 20 sen 37°≈12,03630046. Las respuestas 16, 4 y 12 corresponden a la aproximación anunciable, no a esos valores exactos.

## Verificación de las 45 instancias

### Geometría del espacio: resuelve

| Idea | R0 | R1 | R2 |
|---|---|---|---|
| recta-perpendicular | √(5²+12²)=13 m | √(20²−16²)=12 m | √(24²+7²)=25 m |
| proyeccion-y-angulo | 20 cos 37°≈16 cm, convención 3–4–5 | 5 sen 53°≈4 cm, A en el plano | 2 cos 60°=1 cm |
| tres-perpendiculares | √(5²+12²)=13 | √(15²−12²)=9 | √(16²+12²)=20 |
| diedro | 8 sen 45°=4√2 cm | 5 sen 53°≈4 cm, convención 3–4–5 | 2 sen 60°=√3 cm |
| rectas-cruzadas | arista 5, AB/CG: 5 | arista 8, AE/BD: 4√2 | arista 9, AC/FH: 9 |
| triedro | 70°,90°,70°: sí; 230°<360° y 90°<140° | 70°<x<150°; x=110° sirve | 160°,110°,150°: no; suma 420° |

### Geometría del espacio: ahoraTu

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| recta-perpendicular | √(7²+24²)=25 m | √(17²−15²)=8 m | √(24²+7²)=25 m |
| proyeccion-y-angulo | 4 cos 60°=2 cm | 20 sen 37°≈12 cm, A en el plano | 2 cos 60°=1 cm |
| tres-perpendiculares | √(12²+16²)=20 | √(13²−12²)=5 | √(16²+12²)=20 |
| diedro | 4 sen 60°=2√3 cm | 8 sen 45°=4√2 cm | 2 sen 60°=√3 cm |
| rectas-cruzadas | arista 10, AB/CG: 10 | arista 6, AE/BD: 3√2 | arista 9, AC/FH: 9 |
| triedro | 120°,60°,120°: sí; 300°<360° y 120°<180° | 20°<x<160°; opción 90° | 160°,110°,90°: no; suma 360° |

La perpendicular común de AB y CG en el cubo es BC; la de AE y BD une A con el centro de la base; la de AC y FH une los centros de las caras inferior y superior. Las longitudes s, s√2/2 y s se verifican con coordenadas A=(0;0;0), B=(s;0;0), C=(s;s;0), D=(0;s;0), y E,F,G,H a altura s. No se confundieron las distancias con las diagonales √2s o √3s.

En el diedro se conserva la condición α≤90°: para ángulos obtusos, el pie puede caer fuera del semiplano que constituye la otra cara. La distancia al plano que contiene la cara y la distancia a la cara como semiplano no son siempre la misma. La regla auditada ya limita su fórmula, por lo que esto no origina otra ficha.

En triedros, para dos caras a,b y una tercera x, la condición es |a−b|<x<min(a+b,360°−a−b), con ángulos faciales positivos. Se comprobaron las dos restricciones, no únicamente la suma. Fuente primaria: Euclides/Joyce, s.f., [XI.23, construcción a partir de tres ángulos](https://mathcs.clarku.edu/~djoyce/java/elements/bookXI/propXI23.html), junto con las condiciones de XI.20–21 allí enlazadas.

### Poliedros: ahoraTu

| Idea | T0 | T1 | T2 |
|---|---|---|---|
| elementos | prisma de base dodecagonal: V=24, A=36, C=14; pide V | pirámide heptagonal: V=8, A=14, C=8; pide A | prisma de base de 11 lados: V=22, A=33, C=13; pide V |
| euler | 30+2−20=12 vértices | 30+2−20=12 caras | 11+18−2=27 aristas |
| regulares | icosaedro: 3·20/2=30 aristas | octaedro: 2·12/4=6 vértices | icosaedro: 3·20/2=30 aristas |

Los datos de Euler son realizables: 20 caras y 30 aristas corresponden, por ejemplo, a un icosaedro; 20 vértices y 30 aristas, a un dodecaedro regular o un prisma decagonal; 11 caras y 18 vértices, a un prisma eneagonal. No se aceptaron únicamente por satisfacer una ecuación abstracta.

Los conteos de prismas se obtienen sumando las dos bases y las aristas laterales: V=2n, A=3n, C=n+2. Los de pirámides suman una base y el ápice: V=n+1, A=2n, C=n+1. La eliminación de opciones con el mismo texto deja una sola alternativa correcta en las nueve salidas examinadas.

## Predicciones y cierre de la parte

Las nueve predicciones conservan su respuesta: una sola recta del plano no basta para probar perpendicularidad; proyección de 10 a 30° igual a 5√3; distancia con catetos 4 y 3 igual a 5; distancia en diedro de 60° desde un punto a 6 de la arista igual a 3√3; distancia AE–BD en cubo de lado 4 igual a 2√2; triedro 150°+120°+100° imposible por sumar 370°; prisma hexagonal con 18 aristas; Euler con 12 caras y 30 aristas da 20 vértices; tres hexágonos regulares no producen una esquina convexa.

**Sin hallazgos propios en esta parte:** `tres-perpendiculares`, `rectas-cruzadas`, `triedro` y `poliedros.elementos`, dentro de las secciones y semillas auditadas. En las otras ideas se conservan los resultados con las precisiones de sus fichas.

**Límites y dudas:** la escena solar de `lee` sirve como analogía de proyección; no se certifica aquí que al mediodía de cualquier fecha el Sol esté casi vertical en Puno. Esa generalización requeriría fecha y altura solar y queda reservada para el bloque de datos peruanos, sin sumarla a las fichas matemáticas. La extensión de Euler a superficies con túneles exige precisar su superficie y subdivisión en caras; la regla básica para convexos es correcta. No se declara auditado todo el dominio de los generadores.

Acumulado entregado de geometría: **14 de 18 unidades, 74 ideas, 630 ejemplos fijos, 381 instancias generadas y 40 fichas: 4 graves, 22 medias y 14 leves**, más **E-GEO-01** editorial. La siguiente parte corresponde a prisma y pirámide, y sólidos de revolución.
