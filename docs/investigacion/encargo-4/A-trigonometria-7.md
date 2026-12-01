# Encargo 4 · Bloque A · Trigonometría, parte 7: funciones e inversas

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main auditado:** [3745e17a047d6e9ede6afee4024f2eddd58abc36](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-4`, `docs/investigacion/encargo-4/A-trigonometria-7.md`.
- **Cobertura:** 2 unidades, 10 ideas y **60 instancias generadas**, semillas 0, 1 y 2 de cada `resuelve` y `ahoraTu`. No hay listas `ejemplos` fijas en estas unidades.
- **Resultado:** **5 fichas CORREGIR: 0 graves, 3 medias y 2 leves**. Las 60 respuestas recalculadas son correctas. Los hallazgos completan condiciones de reglas y ajustan explicaciones de distractores.
- **Acumulado de trigonometría, partes 1–7:** 14 de 19 unidades, 67 ideas, 450 ejemplos fijos y 373 instancias generadas; **45 hallazgos: 6 graves, 29 medios y 10 leves**, más E-TRI-01.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Corrección |
|---|---|---|---|
| A-TRI-041 | media | funciones-trigonometricas · amplitud-periodo | No afirmar que amplitud y periodo describen por completo cualquier onda |
| A-TRI-042 | media | funciones-trigonometricas · periodo-general | Distinguir un periodo común del periodo fundamental de una suma |
| A-TRI-043 | media | funciones-trigonometricas-inversas · otras-tres | Explicitar los valores excluidos de los rangos de arcsec y arccsc |
| A-TRI-044 | leve | funciones-trigonometricas-inversas · rama-arcoseno | Explicar por qué −1,5 también queda fuera del rango del seno |
| A-TRI-045 | leve | funciones-trigonometricas-inversas · componer | En arccos, explicar el rechazo de un ángulo negativo por la rama, no por el signo del coseno |

## Método y alcance

Se revisaron `lee`, `predice`, `mira`, `regla`, ejemplos generados y ejercicios, incluidos sus distractores. Se excluyeron `mundo` y glosarios. No se modificó la app ni se comprobó su apariencia en pantalla.

Archivos auditados: [funciones-trigonometricas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas.js) y [funciones-trigonometricas-inversas.js](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js). Las cuentas se contrastaron con las expresiones estructuradas originales: la frecuencia del ejemplo de periodo 4π está escrita como una fracción con denominador completo **4π**, no como π/4.

Se conserva la convención que la propia unidad declara: arccot toma valores en (0°,180°), arcsec se obtiene mediante arccos(1/k) y arccsc mediante arcsen(1/k). No se cambia una rama declarada por otra convención de un libro. La observación A-TRI-043 trata exclusivamente las exclusiones que se deducen de esas mismas definiciones.

## Fichas

### A-TRI-041 · trigonometria.funciones-trigonometricas · idea amplitud-periodo · lee

- **Ubicación:** [L250](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas.js#L250), tarjeta «Ondas de todos los días».
- **Lo que dice el texto:** «Para describir cada una basta decir qué tan alta es y cada cuánto se repite.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «La amplitud dice cuánto se separa la onda de su línea media; el periodo dice cada cuánto se repite. Aquí estudiaremos cómo cambian esos dos datos en una onda seno o coseno.» Si se pretende describir completamente una sinusoide, incluir también su posición horizontal y vertical; una onda general requiere además especificar su forma.
- **Fuente:** Jay Abramson, *Algebra and Trigonometry 2e*, OpenStax, 2021, [§8.1, “Variations of Sine and Cosine Functions” y procedimiento para identificar amplitud, periodo, fase y línea media](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-1-graphs-of-the-sine-and-cosine-functions).
- **Nota:** Contraejemplo propio: senx y cosx tienen amplitud 1 y periodo 2π, pero en x=0 valen 0 y 1, respectivamente. Tampoco senx y 3+senx describen la misma gráfica aunque compartan amplitud y periodo. La actividad puede centrarse en dos parámetros sin afirmar que bastan para describir cualquier señal real. Las fórmulas de la regla para A sen(Bx) y A cos(Bx), con A y B no nulos, son correctas.

### A-TRI-042 · trigonometria.funciones-trigonometricas · idea periodo-general · regla

- **Ubicación:** [L750–753](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas.js#L750).
- **Lo que dice el texto:** «Una suma, el menor múltiplo común.»
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Si las partes tienen un periodo común T, la suma también se repite después de T. Antes de llamarlo periodo fundamental, simplifica la suma y comprueba que no haya un periodo positivo menor. En las sumas de senos de distintas frecuencias enteras que usamos aquí, sin cancelaciones, se obtiene buscando el menor periodo común.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.1, definición f(x+T)=f(x) y menor periodo positivo](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-1-graphs-of-the-sine-and-cosine-functions). La distinción para sumas y los contraejemplos son deducción propia de esa definición.
- **Nota:** senx+sen(x+π)=0: cada sumando tiene periodo fundamental 2π, pero la suma constante no tiene un menor periodo positivo; cualquier T>0 la deja igual. Otro caso propio con suma no constante: F=senx+sen2x y G=−senx+sen2x tienen periodo 2π, mientras F+G=2sen2x tiene periodo fundamental π. La afirmación general necesita contemplar la cancelación, aunque los ejercicios revisados sen2x+sen3x, sen3x+sen4x y sen4x+sen10x sí dan 2π, 2π y π. Mantener esos resultados.

### A-TRI-043 · trigonometria.funciones-trigonometricas-inversas · idea otras-tres · regla / resuelve

- **Ubicación:** [L728–730](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js#L728) y pasos de regla de `resuelve` en L767–768.
- **Lo que dice el texto:** «con la rama de arccos, de 0° a 180°»; para arccsc: «con la rama de arcsen, de −90° a 90°».
- **Veredicto:** **CORREGIR (media)**.
- **Lo correcto:** «Con la convención de esta unidad, arcsec k=arccos(1/k) toma valores en [0°,90°)∪(90°,180°]. Arccsc k=arcsen(1/k) toma valores en [−90°,0°)∪(0°,90°]. Ambas exigen |k|≥1.» Los extremos 0° y 180° de arcsec sí están permitidos; el valor excluido es 90°. En arccsc se excluye 0°, no ±90°.
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.3, dominios y rangos de arccos y arcsen](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions), junto con la definición explícita de arcsec y arccsc adoptada en la app. Las exclusiones se deducen de que 1/k nunca es cero para k real finito y |k|≥1.
- **Nota:** Para que arcsec k fuera 90° tendría que cumplirse 1/k=cos90°=0; no hay tal k real. Lo mismo sucede con arccsc k=0°. Los datos de las figuras ya marcan esos huecos en L84; el texto debe explicarlos. Las seis respuestas revisadas de `otras-tres` son correctas y no requieren cambiar las convenciones ni las claves.

### A-TRI-044 · trigonometria.funciones-trigonometricas-inversas · idea rama-arcoseno · ahoraTu / siFuera

- **Ubicación:** [L241](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js#L241), semilla 0.
- **Lo que dice el texto:** Para arcsen(−1,5), responde al distractor −90°: «Ningún ángulo tiene seno mayor que 1.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «Recordaste el extremo −90°, cuyo seno es −1. Pero aquí se pide seno −1,5, menor que −1: no existe un ángulo real con ese seno.» También puede usarse la formulación general «ningún seno queda fuera de [−1,1]».
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.3, dominio real de arcsen](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions).
- **Nota:** La afirmación sobre el límite superior es verdadera, pero no explica esta exclusión por el límite inferior. La clave «No existe» y la solución final ya son correctas. La frase completa de comprobación de `resuelve` también menciona correctamente ambos límites.

### A-TRI-045 · trigonometria.funciones-trigonometricas-inversas · idea componer · ahoraTu / siFuera

- **Ubicación:** [L523](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas-inversas.js#L523), semilla 1: arccos(cos315°).
- **Lo que dice el texto:** Al elegir −45°: «El ángulo de referencia está bien; revisa el signo de la razón.»
- **Veredicto:** **CORREGIR (leve)**.
- **Lo correcto:** «−45° sí tiene el mismo coseno que 315°. Se descarta porque no está en la rama [0°,180°] de arccos. El ángulo de esa rama es 45°.»
- **Fuente:** Abramson, *Algebra and Trigonometry 2e*, 2021, [§8.3, composición de funciones trigonométricas y sus inversas](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-3-inverse-trigonometric-functions).
- **Nota:** cos315°=cos(−45°)=cos45°=√2/2>0. El alumno no cometió aquí un error de signo del coseno, sino de elección de rama. La misma devolución genérica puede servir para seno o tangente, pero no explica este caso de coseno par.

## Ampliación sin nuevo conteo

**A-TRI-016:** `funciones-trigonometricas`, `tangente-ramas`, `mira`, [L472](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/trigonometria/funciones-trigonometricas.js#L472): «Cerca de esos x el cociente crece sin tope». Aclarar que los valores se hacen arbitrariamente grandes en valor absoluto y que el signo depende del lado de aproximación. La regla posterior ya distingue correctamente que tan crece en cada rama y cot decrece. Fuente: Abramson, [§8.2, gráficas y asíntotas](https://openstax.org/books/algebra-and-trigonometry-2e/pages/8-2-graphs-of-the-other-trigonometric-functions).

## Registro de recálculo

R y T significan `resuelve` y `ahoraTu`; cada celda contiene las semillas 0, 1 y 2, en ese orden.

### Funciones trigonométricas: 30 instancias

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| altura-desenrollada | cos(−5π/4)=−√2/2; sen(10π/3)=−√3/2; cos(15π/4)=√2/2 | cos(35π/6)=√3/2; sen(−7π/6)=1/2; cos(15π/4)=√2/2 |
| amplitud-periodo | 5sen(x/3): T=6π; sen(x/4): rango [−1,1]; cos6x: T=π/3 | 3sen(5x/2): T=4π/5; 4cos(x/3): rango [−4,4]; sen6x: T=π/3 |
| tangente-ramas | Excluidos entre los ofrecidos: π/2 para tan; 3π para cot; 9π/2 para tan | Excluidos entre los ofrecidos: 9π/2 para tan; π para cot; 9π/2 para tan |
| secante-copas | Rangos: (−∞,−4]∪[2,∞); (−∞,−4]∪[4,∞); (−∞,−5]∪[5,∞) | Rangos: (−∞,−4]∪[6,∞); (−∞,−4]∪[2,∞); (−∞,−5]∪[5,∞) |
| periodo-general | T=π/2; T=π/5; T=2π | T=π/3; T=π/4; T=π |

En dominios se comprobaron también los otros tres valores ofrecidos: sus denominadores no se anulan. En rangos, el desplazamiento de los extremos se calculó como D−A y D+A, con A>0 en los casos generados. Para las sumas, los multiplicadores (3,4) tienen máximo común divisor 1 y (4,10), 2; sus periodos fundamentales son 2π y π, respectivamente.

Los `predice` dan sen(13π/6)=1/2; periodo 4π para 2sen(x/2); sí existe tanx=1000; secx=1/2 es imposible; y sen2x+sen3x tiene periodo 2π. Para tanx=1000, x=arctan1000≈1,569796327 rad; el valor 1,5698 que se muestra está correctamente marcado como aproximación. En `mira`, la frecuencia de la onda de periodo 4π es 1/(4π), y no π/4.

### Funciones inversas: 30 instancias

| Idea | R0; R1; R2 | T0; T1; T2 |
|---|---|---|
| rama-arcoseno | arcsen(√3/2)=60°; arcsen(−1)=−90°; arcsen2 no existe en ℝ | arcsen(−1,5) no existe en ℝ; arcsen(−√3/2)=−60°; arcsen2 no existe en ℝ |
| tres-ramas | arccos(−√2/2)=135°; arctan(√3/3)=30°; arccos0=90° | arccos0=90°; arctan√3=60°; arccos(−1)=180° |
| componer | arcsen(sen210°)=−30°; arccos(cos(−60°))=60°; arctan(tan(−120°))=60° | arcsen(sen(−150°))=−30°; arccos(cos315°)=45°; arctan(tan(−120°))=60° |
| grafica-reflejo | Dom arcsen(3x+1)=[−2/3,0]; Dom arccos(4x−3)=[1/2,1]; Dom arcsen(5x−3)=[2/5,4/5] | Dom arcsen(5x−2)=[1/5,3/5]; Dom arccos(3x+1)=[−2/3,0]; Dom arcsen(5x−3)=[2/5,4/5] |
| otras-tres | arccot√3=30°; arcsec(−2√3/3)=150°; arccsc(−1)=−90° | arccot(−√3/3)=120°; arcsec(−√2)=135°; arccsc(−1)=−90° |

En los seis dominios se resolvió −1≤ax+b≤1; todos los a generados en esta muestra son positivos. Se verificaron los dos extremos de cada intervalo. En `otras-tres`, las reciprocidades relevantes son 1/(−2√3/3)=−√3/2 y 1/(−√2)=−√2/2. Para arccot(−√3/3), el ángulo 120° pertenece a la rama declarada y tiene cotangente −√3/3.

Los `predice` de inversas dan −30°, 120°, 120°, π/6 y 135°, respectivamente. El cuarto usa radianes, como la gráfica y su explicación: no se confunde π/6 con el número 30. La comprobación del distractor recíproco da 1/sen(0,5)≈2,08583, correctamente redondeado a 2,09. No se interpreta la notación sen⁻¹ como potencia recíproca.

## Ideas sin observaciones y límites

- **Unidad funciones-trigonometricas:** ideas 1 (`altura-desenrollada`) y 4 (`secante-copas`) sin observaciones nuevas. Idea 3 (`tangente-ramas`), sin observaciones de claves o dominios, con la ampliación de A-TRI-016 indicada arriba.
- **Unidad funciones-trigonometricas-inversas:** ideas 2 (`tres-ramas`) y 4 (`grafica-reflejo`) sin observaciones.

La regla de periodo simple excluye correctamente A=0 y B=0. Las ramas de arcsen y arccos incluyen sus extremos y la de arctan excluye ±90°; los ejemplos respetan esas condiciones. La palabra «complementario» en las devoluciones de arcsen/arccos se entiende en la relación algebraica arcsen k+arccos k=90°, incluso con un ángulo dirigido negativo; no se exige que ambos sean agudos.

No se afirma haber agotado todas las semillas. No se pudo abrir la URL de §1.6 de *Calculus Volume 1* durante una comprobación auxiliar; no se usó como respaldo. Las fuentes efectivamente utilizadas son las secciones enlazadas de *Algebra and Trigonometry 2e*. Quedan cinco unidades del curso: ecuaciones trigonométricas, triángulos oblicuángulos, áreas y líneas notables, cónicas, y coordenadas polares y complejos.
