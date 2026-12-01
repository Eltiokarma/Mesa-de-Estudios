# Encargo 5 · Bloque A · Convenciones peruanas

- **Fecha de consulta:** 1 de diciembre de 2026, America/Lima.
- **Main consultado:** [`3745e17a047d6e9ede6afee4024f2eddd58abc36`](https://github.com/Eltiokarma/Mesa-de-Estudios/commit/3745e17a047d6e9ede6afee4024f2eddd58abc36).
- **Entrega:** `investigacion/encargo-5`, `docs/investigacion/encargo-5/A-convenciones.md`.
- **Alcance:** A1, polinomio completo; A2, orden de orbitales y espín del último electrón. Investigación documental y revisión de los textos relacionados; no auditoría completa de ambas unidades.
- **Resultado:** 2 propuestas CORREGIR de gravedad **media** por ambigüedades comprobables. Las insuficiencias documentales están separadas en **Dudas**. No se modificó la app.

## Tabla de CORREGIR

| ID | Gravedad | Unidad · idea | Qué corregir |
|---|---|---|---|
| A-CONV-001 | **media** | `algebra.polinomios` · `completo-ordenado` | Distinguir términos no nulos de posiciones de coeficientes; declarar qué significa «completo» |
| A-CONV-002 | **media** | `quimica.estructura-atomica` · idea 6; tarjeta `ultimo-electron` | Precisar qué cambia al invertir cada convención; mₗ = 0 no cambia al invertir el orden |

## Decisiones que puede tomar Claude con esta entrega

| Cuestión | Recomendación | Fuerza y límite de la evidencia |
|---|---|---|
| «Polinomio completo» | Adoptar explícitamente, como criterio editorial, todos los coeficientes no nulos desde el grado hasta el término independiente; llamar «escritura con ceros» al otro procedimiento | Los materiales atribuidos a CEPREUNA y CEPREUNMSM apoyan esa lectura, pero la prueba institucional estricta pedida **no quedó completa**; además hay un manual argentino alojado por CEPRE-UNI que acepta ceros |
| Orden de cajas y espín | Mantener mₗ de −ℓ a +ℓ y primero ↑ = +½ | Confirmado directamente en una guía oficial de preparación del Minedu; el caso UNI localizado es compatible, pero no discrimina todos los órdenes |
| Atribución a todos los exámenes peruanos | Evitar presentarla como unanimidad comprobada de UNI, UNMSM, UNA, UNSA y UNSAAC | **No encontrado** un conjunto de claves oficiales que permita esa generalización |
| Relación con química general | Explicar que Hund exige ocupación individual y espines paralelos antes del apareamiento; el orden gráfico adicional se declara | Los cuatro libros consultados no justifican presentar el orden escolar como ley física |

**Advertencia sobre el estado del repositorio.** El encargo dice que el texto sobre «completo» quedó neutral. En el commit fijado arriba todavía aparece «contando los de coeficiente 0» en `aprendizaje`, además de ejemplos que agregan ceros para completar. Este informe describe ese commit, no presupone que la neutralización ya esté integrada. Si Claude trabaja sobre otro, debe comprobar qué observaciones siguen vigentes.

## Método y calidad de las fuentes

Se leyeron, en el orden pedido, las secciones iniciales del encargo 4, el encargo 5 completo y el informe anterior A-algebra. Se consultaron las reglas del proyecto y los textos pertinentes de `polinomios.js`, `estructura-atomica.js` y `nucleo/convencion.js`.

Se abrieron los documentos y sus secciones; no se usaron resúmenes del buscador como prueba. Se distingue:

- **Publicación oficial accesible:** archivo servido por Minedu o por la universidad.
- **Obra primaria en copia de tercero:** texto del autor o material con créditos institucionales, accesible en un alojamiento no oficial. Permite examinar su contenido, pero no autentica la copia.
- **Inferencia propia:** consecuencia que deduzco del texto, una clave o un cálculo; no se atribuye literalmente al autor.

Las páginas son las impresas, salvo que se indique «página del PDF». La extracción tiene pérdidas de signos y flechas; se advierten cuando afectan la interpretación. No se presenta esta revisión textual como inspección visual de los diagramas. Las citas son fragmentos breves; las explicaciones y ejemplos propuestos son propios.

## A1. Polinomio completo

### A1.1. Dos materiales peruanos atribuidos a centros preuniversitarios

**No encontrado:** dos ejemplares de estos materiales descargables directamente de sus instituciones que, además, resuelvan sin ambigüedad el caso de coeficiente cero. Sí se pudo leer el contenido de dos materiales con atribución institucional interna, en copias de terceros:

| Fuente primaria y acceso | Fragmento textual de la definición | Qué establece y qué no |
|---|---|---|
| **CEPREUNA, Compendio académico 2011–2012**, Matemática I; créditos: Luis Alberto Mamani Suaña y Lucas Ponce Quispe; pp. 39–40. [Copia consultada en Scribd](https://es.scribd.com/document/398323734/COMPENDIO-2011-2012). **Alojamiento no oficial.** | «si existen términos de todos los grados de dicha variable incluyendo el término independiente» | Incluye la constante y la sucesión de grados. En p. 40 exige coeficientes no nulos, pero el índice impreso/extractado va de 1 a n, omitiendo a₀. También plantea, sin respuesta allí, qué ocurre al agregar +0. No ocultar estas limitaciones |
| **CEPREUNMSM, Material de preparación, ciclo ordinario 2026-I, semana 6**, Álgebra, §9, pp. 49–50. [Copia consultada en Scribd](https://es.scribd.com/document/1041873447/MPE-SEMANA-N-06-CICLO-ORDINARIO-2026-I). **Alojamiento no oficial.** | «está afectada por todos los exponentes, desde cero hasta el grado relativo» | La definición exige las potencias en diferentes términos y luego establece número de términos = grado + 1. Sus ejemplos tienen coeficientes no nulos. El pasaje no dice expresamente qué hacer con un 0xᵏ |

**Lectura razonada, no cita:** considerar términos efectivos después de reducir hace coherentes la clasificación y el conteo. Pero la fórmula n + 1, aislada, también puede contar casilleros de una escritura con ceros: no prueba por sí sola que esos ceros estén prohibidos.

### A1.2. La fuente que impide afirmar una convención peruana uniforme

**Marilina Carena, Manual de matemática preuniversitaria, Ediciones UNL, Santa Fe, Argentina**, §3.1, p. 57, página 74 del PDF; año de esa copia no establecido en esta consulta. [Archivo alojado por CEPRE-UNI](https://www.cepre.uni.edu.pe/assets/archivos/biblioteca/Manual%20de%20Matem%C3%A1tica%20Preuniversitaria.pdf#page=74).

Fragmento: «incluidos todos los monomios con coeficientes nulos».

La autora define «completo» como una **forma escrita** y muestra cómo completarla agregando coeficientes cero. El archivo está en un dominio oficial peruano, pero el libro no fue escrito por CEPRE-UNI ni es de autoría peruana. Su alojamiento prueba disponibilidad en esa biblioteca, no que sea la definición exigida en las claves UNI.

Por tanto, no procede declarar falsa universalmente la expresión «completar con ceros». El problema de la app es usarla sin distinguirla de la clasificación por términos no nulos.

**Corroboración adicional no oficial:** Departamento de Creación Editorial de Lexus Editores, *Álgebra: manual de preparación pre-universitaria*, Lima, primera edición, febrero de 2008, p. 59, «Polinomios especiales». [Copia alojada por VA College](https://vacollege.edu.pe/uploads/libros/pdf/algebra-manual-de-preparacion-preuniversitaria.pdf#page=60). Fragmento: «todos los exponentes de la letra considerada existen, desde el mayor hasta el cero inclusive». Incluye la relación entre grado y número de términos. Es una editorial comercial peruana; **no sustituye** un texto del Minedu o un CEPRE y tampoco explicita en ese pasaje la exclusión de coeficientes cero.

### A1.3. Examen oficial localizado

**UNI, admisión ordinaria 2018-2, primera prueba, Razonamiento Matemático, pregunta 22; clave B.** Organismo: Oficina Central de Admisión, UNI. Enunciado: p. 12; solución: p. 29. [Compendio oficial](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20182.pdf#page=29).

Fragmento de la solución: «el primer término será de grado cero, el segundo de grado 1».

La solución considera suficiente la información de que el polinomio es completo para determinar el número de términos de la expresión planteada. **Confirma el uso operativo de grados consecutivos desde cero.** No presenta un contraste inequívoco entre un coeficiente cero y uno no nulo: no permite resolver, por sí sola, la pregunta específica de A1.

No se reproduce el enunciado ni sus alternativas. No se inventa una segunda pregunta oficial para completar el requisito.

### A1.4. Recomendación y frase para el alumno

**Recomendación en una línea:** usar «completo» para un polinomio reducido con coeficientes no nulos desde n hasta 0, y «escritura ordenada con ceros» para preparar operaciones; es una decisión editorial recomendada, pendiente de cerrar D1 con evidencia oficial discriminante.

**Una oración para 5.º:** «Aquí llamamos completo al polinomio que tiene todas las potencias, desde la mayor hasta el término independiente, con coeficientes distintos de cero; escribir ceros en las posiciones que faltan solo ayuda a ordenar las cuentas».

Con ese criterio expresamente elegido, la regla precisa es:

```text
P(x) = aₙxⁿ + … + a₁x + a₀, ya reducido, de grado n ≥ 0.
Completo ⇔ aᵢ ≠ 0 para todo i = 0, …, n.
Entonces tiene n + 1 términos no nulos.
```

Esto es una definición operativa propuesta; la consecuencia se verifica contando los exponentes 0, 1, …, n. El polinomio cero se excluye porque aquí no tiene grado definido. Una constante no nula es el caso n = 0. Para varias variables hay que decir «respecto de x» y agrupar primero por sus potencias; no trasladar sin condiciones el conteo de monomios de una variable.

Ejemplos propios que separan las dos tareas:

| Expresión reducida | Grado | Términos no nulos | ¿Completo según el criterio propuesto? | Escritura con todas las posiciones |
|---|---:|---:|---|---|
| x³ + 2x² − x + 4 | 3 | 4 | Sí | Ya están todas |
| x³ − x + 4 | 3 | 3 | No, falta la potencia 2 | x³ + 0x² − x + 4 |
| 2x² + x | 2 | 2 | No, falta la constante no nula | 2x² + x + 0 |
| 5 | 0 | 1 | Sí | 5 |

En el segundo caso la escritura tiene cuatro posiciones, pero sigue representando el mismo polinomio de tres términos no nulos.

### A-CONV-001 · algebra.polinomios · idea completo-ordenado · aprendizaje y ejemplos

- **Ubicación:** [aprendizaje, L1772](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/algebra/polinomios.js#L1772); [ejemplos, L1640](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/algebra/polinomios.js#L1640).
- **Lo que dice el texto:** «Un polinomio completo de grado n tiene n + 1 términos, contando los de coeficiente 0».
- **Veredicto:** CORREGIR (**media**): ambigüedad entre dos usos documentados; no se declara grave ni se da por demostrada una convención nacional única.
- **Lo correcto:** separar «términos no nulos» y «posiciones de coeficientes»; si se adopta la recomendación anterior, añadir que introducir 0xᵏ no convierte el polinomio en completo bajo esa definición.
- **Fuente:** contraste entre Carena, §3.1, p. 57, y los dos materiales preuniversitarios de A1.1, con sus reservas de autenticación y alcance.
- **Nota:** el ejemplo «Los ceros que faltan» (L1657) debe pedir una escritura ordenada mostrando posiciones ausentes. «Cuántos faltan» (L1669) debe contar posiciones, no términos nuevos del polinomio. «Los ceros dicen el grado» (L1754) necesita precisar que solo se rellenan posiciones desde el grado real hasta cero: si se admiten ceros por encima del grado, no se determina ese grado. Las respuestas numéricas pueden conservarse con esos enunciados precisos.
- **Propagación a revisar por Claude:** `DC.completo` (L1548), generador de completar (L1579), aprendizaje (L1772) y textos que equiparan casillas y términos. Es una lista de ubicaciones, no un parche. El conteo n + 1 de un polinomio completo con términos no nulos puede mantenerse.

## A2. Convención de mₗ y mₛ

### A2.1. Evidencia oficial peruana y alcance de las claves

**Fuente directa más clara:** Ministerio de Educación del Perú, *La Pre / Aprendo en casa, semana 10: Identificamos a los átomos según su número cuántico*, s. f. en el documento consultado, pp. 3–4 y 10. [PDF oficial](https://www.minedu.gob.pe/somospromo/pdf/preparacion/ciencia-tecnologia/cyt-numeros-cuanticos.pdf).

Fragmento, p. 4: «primero se los coloca de uno en uno en cada orbital desocupado con spin positivo».

La guía ordena las cajas de −ℓ a +ℓ. Su reto 1, sobre Sc, tiene **clave b**, y la solución de p. 10 consigna (3, 2, −2, +½), suma 3,5. Corrobora ambos componentes del procedimiento de la app. Es **preparación oficial**, no una pregunta de admisión universitaria; no se debe cambiar esa etiqueta al citarla.

**Caso oficial universitario localizado:** UNI, proceso **2016-2, modalidad ingreso directo, primer examen parcial, Química, pregunta 13; clave D**, enunciado p. 115, solución p. 156, según numeración impresa. OCAD-UNI, *Solucionario del examen de admisión 2016-2*, diciembre de 2016. [Compendio oficial, página 157 del PDF](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20162.pdf#page=157).

La solución obtiene el átomo con Z = 81 y terminación 6p¹, y acepta mₗ = −1. Fragmento: «es válido». No pregunta mₛ. **Es compatible con empezar por −ℓ, pero no lo demuestra como regla única:** la alternativa D es la única que tiene n = 6 y ℓ = 1, por lo que puede elegirse sin discriminar entre órdenes gráficos. Además, la extracción de una línea final pierde el signo; se cotejó con la alternativa y con el desarrollo, no se tomó esa línea aislada como prueba.

**Resultado estricto del requisito de examen:** **no encontrado** un ítem oficial cuya clave, entre alternativas que realmente compitan por estos signos, confirme conjuntamente orden −ℓ → +ℓ y primer mₛ = +½. No confundir esta ausencia en la búsqueda con inexistencia de tales preguntas.

### A2.2. Qué dicen los cuatro libros

Son las obras primarias solicitadas, consultadas en copias de terceros. No se investigó su adopción actual en cada universidad peruana. «No fija» se refiere al pasaje examinado, no a una afirmación sobre cada página de todas sus ediciones.

| Obra, edición y localización | Cita textual breve | Orden de mₗ y primer espín |
|---|---|---|
| **Raymond Chang, Química, 10.ª ed., McGraw-Hill, 2010**, §7.8, p. 302; contexto pp. 301–306. [Copia consultada](https://pdfcoffee.com/quimica-10ma-edicion-raymond-chang-pdf-free.html) | «El electrón también se podría representar con la flecha hacia abajo.» | Permite expresamente el primer espín contrario en el ejemplo de H. La exposición de Hund exige paralelismo; no prescribe en ese pasaje una regla universal de llenar desde mₗ = −ℓ. Los dibujos no bastan para atribuirle esa prescripción |
| **Kenneth W. Whitten, Raymond E. Davis, M. Larry Peck y George G. Stanley, Química, 10.ª ed. en español, Cengage**, §4.18, pp. 154–155. [Copia consultada](https://studylib.es/doc/9133048/quimica-whitten-10-edicion-pdf) | «Estos electrones desapareados tienen espines paralelos.» | Utiliza una representación de electrones solos y pares; la regla textual no ordena los mₗ ni exige como ley que el primero sea positivo. El texto extraído de las flechas está deteriorado: no se certifica su signo a partir de esos caracteres |
| **Theodore L. Brown, H. Eugene LeMay Jr., Bruce E. Bursten, Catherine J. Murphy y Patrick M. Woodward, Chemistry: The Central Science, 12th ed., Pearson, 2012**, §6.8, pp. 229–230. [Copia consultada](https://studylib.net/doc/28311646/1-sciencechemistrythecentralscience12th) | «The choice of a spin-up electron here is arbitrary»; «it does not matter which 2p orbital we place this fifth electron in.» | Explicita ambas libertades: ↑ inicial es una elección usual; para B, cualquiera de los tres orbitales 2p de igual energía puede alojar el electrón. No impone una sucesión física −ℓ → +ℓ |
| **Ralph H. Petrucci, F. Geoffrey Herring, Jeffry D. Madura y Carey Bissonnette, Química general: principios y aplicaciones modernas, 10.ª ed., Pearson, 2011**, §8.11, pp. 339–340. [Copia consultada](https://pdfcoffee.com/quimica-general-ed10-petrucci-hd-2-pdf-free.html) | «Los electrones en diferentes orbitales de la misma subcapa ocupados individualmente tienen espines iguales o paralelos» | Enseña ocupación individual y espines paralelos; el desarrollo de B y C no selecciona una secuencia obligatoria de mₗ. No se localizó allí una frase que imponga el primer signo como ley; algunos signos ± del texto extraído no se conservan |

**Conclusión del cotejo:** hay evidencia de que el orden escolar es una convención de representación, especialmente explícita en Brown y Chang. Eso no equivale a haber encontrado un libro que **obligue a usar el orden inverso**. La frase de la app «Otros libros usan los signos al revés» debe sustituirse por la descripción comprobable de que pueden emplearse otras elecciones coherentes.

Tampoco conviene decir que mₗ y mₛ carecen de significado físico: describen proyecciones respecto de un eje. Aquí se habla de cómo construir el diagrama escolar de orbitales degenerados, sin un campo externo que seleccione una orientación. Cambiar el orden de dibujo no es observar que un electrón físico identificado cambia espontáneamente de estado.

### A2.3. Recomendación para la app

**Mantener** el procedimiento actual y citar la guía del Minedu como su respaldo peruano directo. No adjudicar a UNI una comprobación conjunta que el caso hallado no proporciona. La tarjeta puede distinguir «convención que usamos en estos ejercicios» de «regla de Hund».

Texto propio propuesto:

> En estos ejercicios numeramos las cajas de −ℓ a +ℓ, las recorremos de izquierda a derecha y colocamos primero ↑ (+½), una en cada caja; después emparejamos con ↓ (−½). Hund exige ocupar primero las cajas vacías con espines paralelos; el orden de las etiquetas lo declaramos para que la respuesta sea única.

En la explicación universitaria: «Hay varias representaciones equivalentes de los orbitales de igual energía; por eso, para identificar el último electrón colocado en un diagrama, hay que conocer el orden y los signos elegidos».

No cambiar claves por una supuesta oposición entre «Perú» y «universidad»: **no se encontró una discrepancia que lo justifique**. La aceptación editorial o el llenado del campo `fuente` corresponde a Claude/Gerson; esta entrega proporciona la referencia, no modifica ese campo.

### A2.4. Qué respuestas cambiarían si se invirtiera la convención

**Derivación propia**, para el procedimiento por cajas, con un subnivel dado, k electrones y g = 2ℓ + 1 orbitales; 1 ≤ k ≤ 2g. Se mantiene la misma configuración electrónica, se ocupan todas las cajas una vez antes de emparejar y se recorre el mismo orden en ambas rondas.

En la convención actual:

```text
r = ((k − 1) módulo g) + 1
mₗ = −ℓ + (r − 1)
mₛ = +½ si k ≤ g; −½ si k > g
```

| Cambio de procedimiento | Respuesta que cambia | Respuesta que se conserva |
|---|---|---|
| Invertir solo el orden de las etiquetas, de +ℓ a −ℓ | mₗ pasa a −mₗ, salvo que valga 0 | n, ℓ y mₛ |
| Empezar solo con ↓ y luego ↑, manteniendo el orden de cajas | mₛ cambia de signo en todos los casos | n, ℓ y mₗ |
| Invertir ambas elecciones | mₛ cambia; mₗ cambia si no es cero | n, ℓ; mₗ = 0 permanece 0 |

Si solo se invierte el orden, en p cambian k = 1, 3, 4 y 6; no cambian k = 2 y 5. En d cambian k = 1, 2, 4, 5, 6, 7, 9 y 10; no cambian k = 3 y 8. En s, mₗ siempre es cero. **No se limita a subniveles a medio llenar**.

Comprobaciones propias:

- 2p⁴: actual (2, 1, −1, −½); orden invertido (2, 1, +1, −½).
- 3p²: actual (3, 1, 0, +½); invertir solo el orden deja exactamente la misma cuádrupla.
- 3d⁵: actual (3, 2, +2, +½); invertir solo el orden da (3, 2, −2, +½).

El número de desapareados se conserva: k si k ≤ g, y 2g − k si k > g. Los ejercicios que solo cuentan electrones desapareados, orbitales apareados o población por subnivel no cambian por estas inversiones. Sí pueden cambiar los que piden la cuádrupla, su suma o reconstruyen una ocupación a partir de mₗ y mₛ. Esto no revisa excepciones de configuración electrónica ni elección del subnivel «último», que son cuestiones distintas.

### A-CONV-002 · quimica.estructura-atomica · idea 6 · regla y tarjeta

- **Ubicación:** [condición de la regla, L2765](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/contenido/teoria/quimica/estructura-atomica.js#L2765); [tarjeta ultimo-electron](https://github.com/Eltiokarma/Mesa-de-Estudios/blob/3745e17a047d6e9ede6afee4024f2eddd58abc36/nucleo/convencion.js).
- **Lo que dice el texto:** «con la contraria, cambian los signos del último electrón».
- **Veredicto:** CORREGIR (**media**): no distingue invertir el orden de mₗ de invertir el espín inicial, y omite el caso mₗ = 0.
- **Lo correcto:** «Si cambiamos el orden de las cajas puede cambiar mₗ; si cambiamos el espín inicial cambia mₛ. El número de electrones desapareados se conserva».
- **Fuente:** convenciones de diagramas en Brown, §6.8, pp. 229–230, y procedimiento explícito del Minedu de A2.1; la tabla y contraejemplos de A2.4 son derivación propia.
- **Nota:** «el mismo electrón sale con otros signos» en la tarjeta puede inducir a confundir representación e identidad física. Preferir «la etiqueta del último electrón colocado depende del procedimiento declarado». No se propone alterar las claves actuales.

## Dudas y evidencia no encontrada

### D1 · Definición peruana de completo: cierre documental pendiente

**No encontrado** el conjunto de dos publicaciones autenticadas en origen más una clave oficial que discrimine inequívocamente la inclusión de coeficientes cero, especialmente a₀. Las copias CEPREUNA/CEPREUNMSM son evidencia útil, pero no se les atribuye una autenticación que no se hizo. El manual argentino alojado por CEPRE-UNI muestra que hay dos usos reales.

Búsquedas realizadas: «polinomio completo coeficientes», «polinomio completo término independiente», «polinomio completo número de términos», combinadas con CEPREUNI, CEPREUNMSM, CEPREUNA, CEPRUNSA, CEPRU, Minedu y filtros de dominios institucionales; se abrió y examinó el material localizado. También se buscaron «completo», «polinomio» y «términos» en compendios UNI.

**No cerrar la duda anterior D1 como consenso nacional demostrado.** La recomendación de A1.4 permite redactar con un criterio explícito mientras se completa esa comprobación.

### D2 · Clave oficial que discrimine ambos signos

**No encontrado** un ítem oficial de admisión que satisfaga simultáneamente ese contraste. Se buscó «números cuánticos último electrón», «electrón diferencial», «mₗ», «espín» y variantes por universidad. Se contrastaron secciones localizadas de los compendios oficiales UNI [2018-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2018.pdf), [2018-2](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20182.pdf), [2019-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2019.pdf), [2019-2](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20192.pdf), [2020-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2020.pdf) y [2021-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2021.pdf); se ampliaron búsquedas a [2017-2](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20172.pdf), [2017-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20171.pdf), [2016-2](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20162.pdf) y [2013-1](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2013.pdf).

Es búsqueda documental dirigida, no revisión visual exhaustiva de todos los ítems. Algunos PDF tienen contenido como imagen o extracción incompleta; que la búsqueda textual no halle una expresión no prueba su ausencia. Los resultados atribuidos a otras universidades en copias no oficiales no se elevaron a claves oficiales.

### D3 · «Otros libros usan los signos al revés»

**No encontrado** en los pasajes consultados de los cuatro libros un mandato de empezar con mₗ = +ℓ o con mₛ = −½. Sí se encontró permiso explícito para otra representación en Brown y Chang. Son afirmaciones distintas: la frase categórica sobre lo que «usan otros libros» queda sin respaldo específico.

### Accesos y límites registrados

- La copia de Whitten 8.ª ed. localizada en Scribd no pudo abrirse; se examinó en su lugar la 10.ª ed. en el enlace indicado.
- Un PDF de Petrucci alojado por IUTA excedió el tamaño de lectura permitido; se examinó otra copia textual de la 10.ª ed.
- El PDF de Whitten alojado por Surco Sistemas solo contiene preliminares e índice; no se tomó como prueba del capítulo.
- Las copias de terceros pueden cambiar o desaparecer. No se descargaron ni redistribuyeron libros completos; se consignan los pasajes utilizados.
- No se ejecutaron generadores con semillas ni se declara auditado el resto de cada unidad: el alcance de este archivo es resolver convenciones y delimitar las fuentes que faltan.

## Punto de continuación

Esta entrega corresponde únicamente al **encargo 5, bloque A**. La siguiente entrega, según la prioridad explícita de Gerson, es **encargo 4, A-aritmetica.md**, dividida en mitades si conviene. Después: trigonometría, geometría, razonamiento matemático y verbal; luego el resto del encargo 5 y los bloques B, C y D del encargo 4. El `00-resumen.md` general se deja para cerrar el encargo, no se presenta aquí como ya terminado.
