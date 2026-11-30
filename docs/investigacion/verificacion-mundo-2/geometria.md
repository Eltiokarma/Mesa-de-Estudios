# Verificación 2 — Geometría: 41 «En el mundo»

Fecha de revisión: 30 de noviembre de 2026. Autor: ChatGPT/Codex.

Base fija: [e1d91a7fb825f769741ea63425a792c2d60f12c9](https://github.com/Eltiokarma/Mesa-de-Estudios/tree/e1d91a7fb825f769741ea63425a792c2d60f12c9). Solo se publica este informe.

Cobertura: **7 unidades, 41 bloques inventariados; 5 ya auditados se omiten y 36 fichas se entregan aquí**. Resultado: **19 CONFIRMADO y 17 CORREGIR (14 de gravedad media y 3 leves)**. Se verificaron el hecho, la consecuencia, el modelo y las cuentas de las preguntas; se aceptan aproximaciones escolares. Las cuentas indicadas son comprobaciones propias a partir de las constantes de la app. «s. f.» significa fecha no determinada; consultas del 30-11-2026.

Excluidos por el encargo 1: circunferencia, idea 5; congruencia, idea 3; poligonos-y-cuadrilateros, idea 6; segmentos-y-angulos, idea 6; triangulos, idea 6. No se repiten sus fichas.

## Correcciones prioritarias

| Gravedad | Unidad, idea | Cambio principal |
|---|---|---|
| media | circunferencia, 6 | El cuarto hito debe romper la configuración circular; la cercanía también importa. |
| media | congruencia, 1 | Corregir el instrumento atribuido a la medición de Yaruquí. |
| media | congruencia, 6 | Distinguir el triángulo ideal del recorrido y espacio de una escalera real. |
| media | poligonos-y-cuadrilateros, 1 | La respuesta seis exige especificar la construcción; no es la única posible. |
| media | poligonos-y-cuadrilateros, 2 | La acumulación en una sola junta depende de mantener cerradas las demás. |
| media | poligonos-y-cuadrilateros, 4 | Precisar la orientación del corte y evitar identificar la especie por un ángulo aislado. |
| media | puntos-notables, 1 | Identificar el baricentro como aproximación geométrica, no como centro aerodinámico exacto. |
| media | puntos-notables, 2 | Separar la distancia geodésica real del circuncentro plano y del área de reentrada. |
| media | puntos-notables, 3 | Acotar a un algoritmo y a su criterio de círculo libre, no a cualquier etiqueta. |
| media | puntos-notables, 4 | Distinguir punto principal de centro óptico y evidencia de recorte de prueba automática. |
| media | puntos-notables, 5 | Explicitar que incentro/excentro describen el modelo con solo error común. |
| media | segmentos-y-angulos, 5 | Distinguir rumbo verdadero constante de lectura constante de brújula. |
| media | triangulos, 3 | Distinguir completar la corona angular de llenar la sección sin intersticios. |
| media | triangulos, 5 | La vertical es altura del triángulo solo cuando la base está horizontal. |
| leve | circunferencia, 2 | Acotar la igualdad de tangentes a una curva circular simple. |
| leve | proporcionalidad-y-semejanza, 5 | Citar el equipo que muestra 71 %; el Canon consultado muestra 70 %. |
| leve | puntos-notables, 6 | Precisar 1767 como publicación y distinguir el año del volumen. |

## Fichas

### geometria.circunferencia, idea 1: La forcípula mide el grosor de un árbol sin rodearlo

- Lo que dice el texto: «La forcípula mide el grosor de un árbol sin rodearlo».
- Veredicto: **CONFIRMADO**.
- Comprobación: La separación de dos tangentes paralelas a una sección circular es su diámetro. Girar la forcípula conserva esa medida; el texto distingue correctamente los troncos no circulares. La FAO establece 1,3 m como altura normal y prescribe dos diámetros perpendiculares en secciones irregulares. El diámetro se usa junto con altura y un modelo de forma para estimar volumen; no debe leerse como dato suficiente por sí solo.
- Fuente original: FAO, [National forest inventory field manual, §6.2.1](https://www.fao.org/4/ae578e/ae578e06.htm), s. f.. Cita: «Tree diameter is measured over bark, at 1.3m breast height above the ground».

### geometria.circunferencia, idea 2: Una curva de carretera arranca y termina a igual distancia

- Lo que dice el texto: «La curva no pasa por el PI: es un arco de circunferencia».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: Precisar «una curva circular simple». En ese caso las dos tangentes desde PI tienen igual longitud T y T=R·tan(Δ/2); PC a 85 m de PI implica PT a 85 m. El manual del MTC distingue este caso de curvas compuestas y transiciones; el argumento no describe todas las curvas de carretera.
- Fuente original: MTC, [Manual de Carreteras: Diseño Geométrico DG-2018, §302.04.01](https://portal.mtc.gob.pe/transportes/caminos/normas_carreteras/MTC%20NORMAS/ARCH_PDF/MAN_1%20DG-2018.pdf), 2018. Cita: «Curvas circulares».

### geometria.circunferencia, idea 3: Cada aspersor debe mojar hasta el aspersor vecino

- Lo que dice el texto: «Cada aspersor debe mojar hasta el aspersor vecino».
- Veredicto: **CONFIRMADO**.
- Comprobación: Rain Bird recomienda el solapamiento cabeza a cabeza en los diseños indicados. Dos radios de 14 m con centros separados 14 m producen circunferencias secantes. En la pregunta, 14+9=23 m<25 m: queda un tramo de 2 m sin alcanzar sobre la línea de centros. Es el modelo de alcance circular del ejemplo; la presión, el viento y el patrón del aspersor se comprueban al diseñar el riego.
- Fuente original: Rain Bird, [Sprinkler Spacing and Design](https://www-app.rainbird.com/sites/default/files/media/documents/2018-07/SprinklerSpacingAndDesign.pdf), 2001. Cita: «Head-to-head spacing».

### geometria.circunferencia, idea 4: Una escuadra encuentra el centro de una rueda de madera

- Lo que dice el texto: «Una escuadra encuentra el centro de una rueda de madera».
- Veredicto: **CONFIRMADO**.
- Comprobación: El ángulo inscrito recto abarca un semicírculo y sus extremos determinan un diámetro. Dos diámetros distintos se cortan en el centro. Con la esquina de 45°, el arco interceptado mide 90°, y la cuerda ya no es un diámetro. La demostración y el procedimiento de taller son correctos.
- Fuente original: Robin Whitty, [Theorem of the Day: Thales’ Theorem](https://www.theoremoftheday.org/GeometryAndTrigonometry/Thales/TotDThales.pdf), s. f.. Cita: «place the corner of a book on the circumference».

### geometria.circunferencia, idea 6: Sobre la circunferencia peligrosa, el topógrafo no sabe dónde está

- Lo que dice el texto: «si se cumple, el topógrafo mide hacia un cuarto hito».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La indeterminación de la resección angular con cuatro puntos concíclicos es real. Con ABC=125°, el ángulo APC del arco indicado es 55°. Añadir que el cuarto hito debe quedar fuera de esa misma circunferencia y proporcionar una geometría adecuada: otro punto del mismo círculo no elimina la indeterminación. También un punto cercano al círculo puede dar una solución muy inestable, aunque la suma no sea exactamente 180°.
- Fuente original: Leica Geosystems, [TPS800 Resection Quick Guide](https://engineeringsurveyor.com/software/leica/tps800_resection_quickguide.pdf), s. f.. Cita: «Danger Circle when measuring with angles only.».

### geometria.congruencia, idea 1: Con una base y muchos ángulos se midió la Tierra

- Lo que dice el texto: «Con cadenas sobre el suelo midieron solo dos bases».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Sustituir «cadenas» por «varas de madera». La reconstrucción histórica de Smith documenta tres varas de 20 pies, rematadas en cobre, en cada equipo de la base de Yaruquí. Los 6273 toesas≈12,226 km y el procedimiento por triangulación se mantienen. La comparación de grados de meridiano necesitó además observaciones astronómicas de latitud y reducciones de las medidas; presentarla como resultado de la campaña completa. AAA fija forma, no escala; la respuesta de la pregunta es correcta.
- Fuente original: Jim R. Smith, [The Meridian Arc Measurement in Peru 1735–1745, FIG XXII Congress](https://www.fig.net/resources/proceedings/fig_proceedings/fig_2002/Hs4/HS4_smith.pdf), 2002. Cita: «3 wooden measuring rods of 20 ft length, tipped with copper».
- Nota: Fuente: investigación histórica especializada de FIG; no se leyó aquí el cuaderno original de campo. La corrección afecta el relato, no el criterio ALA.

### geometria.congruencia, idea 2: El molde de una manga se voltea para la otra

- Lo que dice el texto: «El molde de una manga se voltea para la otra».
- Veredicto: **CONFIRMADO**.
- Comprobación: Al cortar una sola capa con el derecho de la tela en la misma orientación se obtienen las dos piezas especulares volteando el patrón. Una reflexión conserva medidas y correspondencias. El documento de The Sewing Workshop confirma una muesca delante y dos detrás: al voltear cambia izquierda/derecha, no la parte de la prenda a la que corresponde. La anécdota sobre «muchas costureras» puede omitirse sin perder contenido verificable.
- Fuente original: The Sewing Workshop, [Setting in a Sleeve](https://sewingworkshop.com/files/Setting_in_a_Sleeve-August.pdf), s. f.. Cita: «One snip for a single notch (front). Two snips for double notches (back).».

### geometria.congruencia, idea 4: Una antena de triángulos capta cinco bandas a la vez

- Lo que dice el texto: «cada una con casi el doble de frecuencia que la anterior».
- Veredicto: **CONFIRMADO**.
- Comprobación: El artículo original estudia un monopolo de Sierpinski de 89 mm y cinco bandas aproximadamente espaciadas por un factor 2. La expresión «casi» permite la desviación documentada en las bandas inferiores, debida al truncamiento de la estructura. No convertirla en una igualdad exacta de resonancias. Las cuatro piezas del primer paso son congruentes por LLL y tienen lados de la mitad del triángulo inicial.
- Fuente original: C. Puente-Baliarda, J. Romeu, R. Pous y A. Cardama, [On the Behavior of the Sierpinski Multiband Fractal Antenna, IEEE TAP 46(4), 517–524](https://www.researchgate.net/publication/33421583_On_the_behavior_of_the_Sierpinski_multiband_antenna), 1998. Cita: «similarity and periodicity are lost in the lower bands».

### geometria.congruencia, idea 5: El ángulo entre dos faros aleja al bote de rocas

- Lo que dice el texto: «El ángulo entre dos faros aleja al bote de rocas».
- Veredicto: **CONFIRMADO**.
- Comprobación: El ángulo horizontal de peligro es un procedimiento documentado en Bowditch. En el caso particular de 90°, la circunferencia tiene diámetro AB y CM=AB/2=300 m. Un ángulo menor que 90° sitúa al bote fuera de ese círculo. El círculo elegido en la carta debe limitar el peligro real; «más lejos del punto medio» no reemplaza la lectura de todos los bajos ni de la carta.
- Fuente original: National Geospatial-Intelligence Agency, [The American Practical Navigator, cap. 11, §1108](https://thenauticalalmanac.com/2017_Bowditch-_American_Practical_Navigator/Volume-_1/04-%20Part%202-%20Piloting/Chapter%2011-%20Use%20Of%20A%20Sextant%20In%20Piloting.pdf), 2017. Cita: «A circle is drawn through M and N and tangent to the outer edge of the danger.».

### geometria.congruencia, idea 6: La escalera eléctrica recorre el doble de lo que sube

- Lo que dice el texto: «recorrido inclinado, de abajo hasta arriba».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Conservar el triángulo ideal de 30°: para una subida de 4 m, la hipotenusa recta es 8 m y la proyección horizontal 4√3≈6,93 m; para 7 m, 14 m. Identificar esas longitudes como las de un modelo rectilíneo. Una escalera instalada incluye transiciones curvas y tramos horizontales; el recorrido total y el espacio constructivo no salen solo de esas dos cuentas. La excepción de 35° exige subida≤6 m y velocidad≤0,5 m/s, no meramente «más despacio».
- Fuente original: KONE, [Planning Guide for Escalators & Autowalks, §§5.5 y 5.9](https://www.kone.sa/en/Images/planning-guide-kone-escalators-and-autowalks_tcm262-19920.pdf), s. f.. Cita: «The step band speed must not exceed 0.5 m/s».

### geometria.poligonos-y-cuadrilateros, idea 1: Cualquier loseta de cuatro lados cubre el piso sin huecos

- Lo que dice el texto: «Para llenar los 360° alrededor del punto hacen falta dos esquinas de cada tipo: seis triángulos.».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La teselación mediante medias vueltas es válida para un cuadrilátero simple; Rao respalda las quince familias de pentágonos convexos. Corregir la pregunta para pedir el número de piezas «en la construcción que reúne dos ángulos A, dos B y dos C». En esa construcción son seis. No son necesariamente seis en todo vértice de toda teselación triangular: cuatro copias de un triángulo rectángulo pueden encontrarse por sus ángulos rectos. La suma angular por sí sola tampoco asegura todos los empalmes de una teselación arbitraria.
- Fuente original: Michaël Rao, [Exhaustive search of convex pentagons which tile the plane](https://perso.ens-lyon.fr/michael.rao/publi/penta.pdf), 2017. Cita: «every triangle and quadrilateral tiles the plane».

### geometria.poligonos-y-cuadrilateros, idea 2: Medio grado de error en cada inglete abre el marco

- Lo que dice el texto: «el error no queda repartido entre las esquinas: aparece entero en la última unión que se pega».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Añadir «si se ajustan y mantienen cerradas las uniones anteriores». Ocho cortes con desviaciones de igual signo de 0,5° acumulan 4° de defecto angular; doce cortes acumulan 6°. Sin esa condición de montaje, el defecto puede repartirse entre las juntas. El cálculo da una discrepancia angular, no el ancho de la abertura, que además depende del ancho de las varillas y de cómo se colocan.
- Fuente original: Popular Woodworking, [Measuring, Marking and Layout Essentials](https://www.popularwoodworking.com/techniques/woodworking-essentials-measure-mark-lay-out/), 2022. Cita: «the angles cut at 45.1° instead of 45°».

### geometria.poligonos-y-cuadrilateros, idea 3: Las centrales de fibra óptica se unen en anillo

- Lo que dice el texto: «Las centrales de fibra óptica se unen en anillo».
- Veredicto: **CONFIRMADO**.
- Comprobación: Una red en anillo con protección admite una ruta alternativa ante el corte de un enlace; Cisco documenta el mecanismo G.8032. Para n nodos, el anillo tiene n enlaces y la malla completa n(n−1)/2; los adicionales son n(n−3)/2. Con siete nodos: 7, 21 y 14, respectivamente. Es la comparación topológica del texto; la recuperación de tráfico presupone equipos y protocolo de protección configurados.
- Fuente original: Cisco, [G.8032 Ethernet Ring Protection](https://www.cisco.com/c/en/us/td/docs/IIOT/switches/ie3100/config-guide/g8032-erp/g8032_erp/g8032-erps.html), 2026. Cita: «implements protection switching mechanisms for Ethernet layer ring topologies».

### geometria.poligonos-y-cuadrilateros, idea 4: Un solo ángulo distingue dos minerales negros de las rocas

- Lo que dice el texto: «Una esquina de ${CLIV.hor}° o de ${180 - CLIV.hor}° delata a la hornblenda».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Los ángulos de exfoliación característicos sí son aproximadamente 56°/124° en hornblenda y 87°/93° en augita. Precisar que se observan en una sección transversal adecuada a los prismas; un corte oblicuo cambia los ángulos aparentes. Es un rasgo para distinguir anfíboles y piroxenos junto con otros, no una identificación universal de especie por una sola esquina. La pregunta de un paralelogramo con 124° da, en orden, 56°,124°,56°.
- Fuente original: Mineral Data Publishing, [Handbook of Mineralogy: Augite](https://handbookofmineralogy.org/wp-content/uploads/2022/07/augite.pdf), 2001. Cita: «Cleavage: Good on {110}».
- Fuente original: Smith College, Department of Geosciences, [Petrography: Hornblende](https://www.science.smith.edu/departments/geosciences/petrology/Petrography/hornblende/hornblende.html), s. f.. Cita: «intersect at 56 and 124 degrees».

### geometria.poligonos-y-cuadrilateros, idea 5: Una hoja doblada en una esquina da un cuadrado

- Lo que dice el texto: «Una hoja doblada en una esquina da un cuadrado».
- Veredicto: **CONFIRMADO**.
- Comprobación: El procedimiento está documentado: alinear los bordes indicados, cortar la tira sobrante siguiendo el borde y desdoblar. El pliegue es mediatriz del segmento que une un punto con su imagen; en el rectángulo resultante, las diagonales perpendiculares garantizan que también es rombo y por tanto cuadrado. La explicación de la respuesta es correcta.
- Fuente original: Origami Resource Center, [How to Cut a Square from a Rectangle](https://origami-resource-center.com/cut-a-square/), s. f.. Cita: «Unfold the triangle and you will get a square with a diagonal crease in it.».

### geometria.proporcionalidad-y-semejanza, idea 1: Una wincha cruzada parte una tabla en tiras iguales

- Lo que dice el texto: «Una wincha cruzada parte una tabla en tiras iguales».
- Veredicto: **CONFIRMADO**.
- Comprobación: La técnica de trazado aparece en la demostración original de DeKorne y Healey. Las paralelas transportan fracciones iguales de la cinta al ancho de la tabla. 24/4=6 cm en la cinta y 22/4=5,5 cm de separación; en la pregunta, 18/3=6 cm en la cinta y 17/3≈5,67 cm en el ancho. Son divisiones para marcar: si luego se asierra, se considera por separado el material que retira la hoja.
- Fuente original: Clayton DeKorne y Tim Healey, [Geometry for Carpenters](https://www.jlconline.com/training-the-trades/geometry-for-carpenters_o/), 08-06-2023. Cita: «This same concept can be used to divide an uneven distance into a number of equal segments».

### geometria.proporcionalidad-y-semejanza, idea 2: El arquero no se para frente al centro del arco

- Lo que dice el texto: «El arquero no se para frente al centro del arco».
- Veredicto: **CONFIRMADO**.
- Comprobación: El modelo de la bisectriz es una aplicación documentada en la investigación de Barańska y Eckes. Iguala las distancias perpendiculares a las dos direcciones límite de tiro. Con arco de 7,32 m y distancias 10 y 14 m, los segmentos son 3,05 y 4,27 m, con desplazamiento de 61 cm respecto del centro. Con 12 y 15 m: 7,32·12/27≈3,253 m desde el poste cercano. No fija por sí solo cuánto adelantar al arquero ni sustituye la decisión táctica.
- Fuente original: A. M. Barańska y K. Eckes, [Theoretical arc of goalkeeper position in team sports. Case study: football](https://bibliotekanauki.pl/articles/56493799.pdf), 2020. Cita: «this position can be placed on the bisector of the angle».

### geometria.proporcionalidad-y-semejanza, idea 3: Al alejar el proyector, la imagen crece en la pared

- Lo que dice el texto: «Si alejas el proyector sin tocar el zoom».
- Veredicto: **CONFIRMADO**.
- Comprobación: La relación de proyección es distancia/ancho. Con relación 1,5: 3,6/1,5=2,4 m de ancho y 4,8/1,5=3,2 m; ambos crecen por 4/3. La condición explícita de zoom fijo hace válida la semejanza. En equipos con zoom, la ficha puede indicar un intervalo de relaciones; «un solo número» debe entenderse para el ajuste del ejemplo.
- Fuente original: BenQ, [Create Big Screen Cinema in Your Small Apartment](https://www.benq.com/en-ap/knowledge-center/knowledge/projector-installation-calculator.html), s. f.. Cita: «Throw Ratio = Throw Distance / Image Width».

### geometria.proporcionalidad-y-semejanza, idea 4: En una cámara oscura, la imagen sale de cabeza

- Lo que dice el texto: «En una cámara oscura, la imagen sale de cabeza».
- Veredicto: **CONFIRMADO**.
- Comprobación: La inversión y la semejanza se derivan de la propagación rectilínea por el orificio. El árbol de 4 m a 10 m produce 4·0,30/10=0,12 m=12 cm. En la pregunta, 1,6·0,25/4=0,10 m=10 cm, invertidos. El esquema ideal indica correctamente la correspondencia entre puntos opuestos.
- Fuente original: Australian National University, [Make a pinhole camera](https://science.anu.edu.au/engagement/science-lab-experiments-home-school/make-pinhole-camera), s. f.. Cita: «the image appears upside down and reversed».

### geometria.proporcionalidad-y-semejanza, idea 5: La fotocopiadora amplía de A4 a A3 con 141 %

- Lo que dice el texto: «y la máquina lo marca como ${fd(100 / kA, 0)} %».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: Las dimensiones 210×297 mm y 297×420 mm y los factores geométricos aproximados √2≈1,4142 y 1/√2≈0,7071 son correctos. Para la reducción, decir «aproximadamente 71 % de escala», sin asegurar que todas las máquinas lo rotulan 71 %. El manual Canon consultado muestra 141 % para A4→A3 y 70 % para A3→A4. El menú real depende del equipo; no cambiar la explicación de que el área varía con k². El ejemplo de 71 % sí existe: Xerox Document Centre lo muestra. Se puede conservar la pregunta citando ese modelo en vez de atribuirla de forma general a Canon.
- Fuente original: Canon, [Enlarging / Reducing Images — Preset Zoom](https://oip.manual.canon/USRMA-0621-zz-CS-enGB/contents/CS2545_copy_0209_enlargingreducingimages.html), s. f.. Cita: «141% A4 → A3».
- Fuente original: Canon, [Enlarging / Reducing Images — Preset Zoom](https://oip.manual.canon/USRMA-0621-zz-CS-enGB/contents/CS2545_copy_0209_enlargingreducingimages.html), s. f.. Cita: «70% A3 → A4».
- Fuente original: Xerox, [Document Centre — Manual de referencia, pp.4-8 y 4-9](https://download.support.xerox.com/pub/docs/CC_65/userdocs/any-os/es/user_doc_wcp-cc_65-75-90_rg-es.pdf), s. f.. Cita: «A3→A4 (71%)».

### geometria.puntos-notables, idea 1: El viento empuja la vela en su baricentro

- Lo que dice el texto: «el centro de esfuerzo es el baricentro de la vela».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Presentar el baricentro como centro geométrico empleado en un cálculo preliminar, o como centro de la fuerza en el modelo de presión uniforme. El centro aerodinámico de esfuerzo depende de la distribución de presión, que no es uniforme ni fija. 7,2/3=2,4 m y la invariancia de altura al aumentar solo la base son correctos para el centro geométrico. Una mayor altura aumenta el momento escorante si se mantiene la fuerza; «el mismo viento» no garantiza una fuerza idéntica al cambiar la vela.
- Fuente original: R. Lindstrand, J. Peter y C. Finnsgård, [CFD Prediction of the Effect of Appendages and Leeway on the Force Trend of an Olympic Class Laser Dinghy Hull, §1.2](https://www.scitepress.org/PublishedPapers/2014/51911/51911.pdf), 2014. Cita: «the center of effort is dependent on the pressure distribution».
- Nota: Amplía la observación incidental del primer informe; esta idea no estaba entre las 37 fichas excluidas.

### geometria.puntos-notables, idea 2: El punto Nemo, el mar más lejos de tierra

- Lo que dice el texto: «Por eso es el circuncentro del triángulo que forman las tres islas.».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Los aproximadamente 2688 km y la equidistancia a tres puntos costeros proceden del cálculo de Lukatela. Explicar que se maximiza la distancia mínima a toda la costa sobre un modelo de la Tierra; no se obtiene con mediatrices de un triángulo dibujado en un mapa plano. El propio autor emplea un elipsoide y advierte sobre las aproximaciones esféricas. El triángulo escolar puede conservarse como analogía: con A=50° en el acutángulo del ejercicio, BOC=100°. Sustituir «hacen caer ahí» por «usan una amplia región remota del océano»: el plan NASA contempla una huella de reentrada, no acertar en el punto matemático.
- Fuente original: Hrvoje Lukatela, [Point Nemo, revisited](https://www.lukatela.com/pointNemoRevisited/index.html), 2022. Cita: «the Earth must be considered an ellipsoid of rotation».
- Fuente original: Hrvoje Lukatela / GeoFaber, [Point Nemo computation suite](https://geofaber.github.io/pointNemo/index.html), 02-04-2025. Cita: «The original 1992 calculation».
- Fuente original: NASA, [FAQs: The International Space Station Transition Plan](https://www.nasa.gov/faqs-the-international-space-station-transition-plan/), 18-07-2024. Cita: «controlled targeted re-entry to a remote ocean area».
- Nota: La referencia de 1992 se conserva con la declaración del autor de 2025; su página retrospectiva de 2022 usa 2002 al describir otra computación. No se presenta una coordenada con precisión superior a la de los datos costeros.

### geometria.puntos-notables, idea 3: Dónde escribe un mapa el nombre de una región

- Lo que dice el texto: «Ningún otro punto de la región deja tanto espacio libre para escribir su nombre.».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Acotar a polylabel y al criterio de maximizar la distancia al borde más cercano. No todas las aplicaciones rotulan igual, y maximizar el radio de un círculo libre no equivale necesariamente a maximizar el tamaño de un rótulo rectangular alargado. En un triángulo plano, ese círculo es la inscrita. Con lados 10,17,21, s=24 y Herón da S=84 km², r=3,5 km. En la pregunta: s=15 km y r=30/15=2 km.
- Fuente original: Vladimir Agafonkin / Mapbox, [polylabel, README](https://github.com/mapbox/polylabel/blob/master/README.md), consulta 30-11-2026. Cita: «the most distant internal point from the polygon outline».

### geometria.puntos-notables, idea 4: El centro de una foto delata si la recortaron

- Lo que dice el texto: «las tres alturas del triángulo de esos puntos se cruzan en el centro óptico de la cámara».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Cambiar «centro óptico» por «punto principal en el plano de la imagen». La identificación con el ortocentro utiliza el modelo de cámara ideal, ejes de imagen ortogonales y la misma escala en ambos ejes. El centro óptico está fuera de ese plano. El punto principal tampoco coincide siempre exactamente con el centro del archivo: AMARCORD evalúa evidencia estadística de recorte y descarta imágenes no aptas. Reemplazar la certeza «alguien cortó» por «puede aportar evidencia de recorte asimétrico bajo esas condiciones». En el triángulo acutángulo ideal, 180°−70°=110° es correcto.
- Fuente original: M. Fanfani, M. Iuliani, F. Bellavia, C. Colombo y A. Piva, [A vision-based fully automated approach to robust image cropping detection](https://flore.unifi.it/bitstream/2158/1170425/5/1-s2.0-S0923596519302449-main_SPIC2020.pdf), 2020. Cita: «the camera principal point».
- Fuente original: M. Fanfani y colaboradores, [A vision-based fully automated approach to robust image cropping detection, §3](https://flore.unifi.it/bitstream/2158/1170425/5/1-s2.0-S0923596519302449-main_SPIC2020.pdf), 2020. Cita: «Evidence of cropping is then established with a statistical analysis».

### geometria.puntos-notables, idea 5: Un barco puede estar fuera del triangulito de su mapa

- Lo que dice el texto: «Si el sextante tiene un error fijo, las tres rectas se corren la misma distancia».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Precisar «en el modelo local y si el único error es un sesgo común en las alturas». Así las tres rectas se desplazan igual en sus normales y la posición verdadera es un incentro o excentro según las direcciones de observación. Con errores aleatorios adicionales no tiene por qué coincidir exactamente con ninguno de esos centros. Bowditch sí recomienda una buena distribución de acimutes y analiza el caso de 120°. La construcción del excentro frente a BC —bisectriz interior de A y exteriores de B y C— es correcta.
- Fuente original: National Geospatial-Intelligence Agency, [The American Practical Navigator, cap. 18, §1802](https://thenauticalalmanac.com/2017_Bowditch-_American_Practical_Navigator/Volume-_1/05-%20Part%203-%20Celestial%20Navigation/Chapter%2018-%20Sight%20Planning.pdf), 2017. Cita: «A systematic error will move all of the LOPs the same amount».

### geometria.puntos-notables, idea 6: Euler mostró cómo rehacer un triángulo desde sus centros

- Lo que dice el texto: «En un trabajo de 1765, Leonhard Euler resolvió cómo reconstruir un triángulo borrado».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: Conservar el hecho matemático y distinguir las fechas bibliográficas: el volumen se identifica con 1765, pero el archivo Euler registra publicación en 1767 y redacción en 1763. Citar E325, Novi Commentarii 11, pp.103–123, publicado en 1767. La relación vectorial G=(2O+H)/3 da, para OH=7,5 cm, OG=2,5 cm y GH=5 cm. En el equilátero los tres puntos coinciden; la relación sigue valiendo, aunque no define una recta única. No añadir una aplicación de ingeniería que las fuentes no documenten.
- Fuente original: Leonhard Euler / Euler Archive, University of the Pacific, [Solutio facilis problematum quorundam geometricorum difficillimorum, E325](https://scholarlycommons.pacific.edu/euler-works/325), 1767. Cita: «given the location of the intersection of the altitudes, center of gravity, and center of inscribed circle».
- Fuente original: Euler Archive, University of the Pacific, [E325, ficha bibliográfica](https://scholarlycommons.pacific.edu/euler-works/325), consulta 30-11-2026. Cita: «1767».
- Nota: Se leyó la ficha del archivo; la descarga del facsímil no se recuperó. El primer encargo ya localizó a Stern (2007); no se atribuye aquí una lectura nueva de ese artículo.

### geometria.segmentos-y-angulos, idea 1: Un jalón fuera de la línea alarga la medida

- Lo que dice el texto: «Un jalón fuera de la línea alarga la medida».
- Veredicto: **CONFIRMADO**.
- Comprobación: Con extremos a 30 m y el jalón intermedio desplazado 0,6 m en la perpendicular del punto medio, cada tramo mide √(15²+0,6²)≈15,011995 m. La suma es 30,02399 m, unos 2,4 cm de exceso. La desigualdad triangular explica por qué los desplazamientos a lados opuestos no compensan este error. La afirmación se refiere solo al defecto de alineación, no a cualquier error de cinta.
- Fuente original: Colorado Department of Transportation, [Basic Surveying — Student Workbook, p.12](https://www.codot.gov/programs/tetp/construction-inspector-qualification/basicsurveying.pdf), 15-03-2007. Cita: «the intermediate points must be placed on line by eye or by instrument».

### geometria.segmentos-y-angulos, idea 2: Dos sensores ubican una fuga escondida bajo la pista

- Lo que dice el texto: «Dos sensores ubican una fuga escondida bajo la pista».
- Veredicto: **CONFIRMADO**.
- Comprobación: Sedapal documenta el uso de geófonos y correladores. Con una fuga entre sensores y velocidad de propagación conocida en el tramo, la diferencia de recorrido es vΔt y la distancia al punto medio es |vΔt|/2. El ejemplo da AB=(100+26)/2=63 m y BC=37 m; la pregunta da 14 m desde el punto medio hacia quien recibe primero y 26 m desde ese sensor. Son datos didácticos, no una medición real anunciada por Sedapal.
- Fuente original: Sedapal, [Sedapal despega con tecnología espacial…](https://www.gob.pe/institucion/sedapal/noticias/1207418-sedapal-despega-con-tecnologia-espacial-detecta-miles-de-fugas-no-visibles-y-garantizamos-la-calidad-del-agua-para-lima-y-callao), 2025. Cita: «utilizando equipos acústicos convencionales como geófonos y correladores».
- Fuente original: United States Department of Energy, [US4289019A: Method and means of passive detection of leaks in buried pipes](https://patents.google.com/patent/US4289019), 15-09-1981. Cita: «the cross-correlogram of the two signals provides a measure of the distance of the leak».
- Nota: Se abrió la URL de gob.pe, pero no se recuperó su cuerpo: se pudo leer el extracto indexado de la nota oficial. La patente sí se abrió. La precisión práctica depende del material, la geometría y la velocidad acústica.

### geometria.segmentos-y-angulos, idea 3: La abeja señala las flores con un ángulo

- Lo que dice el texto: «La abeja señala las flores con un ángulo».
- Veredicto: **CONFIRMADO**.
- Comprobación: La conferencia Nobel de von Frisch documenta el traslado del ángulo respecto del Sol a la vertical del panal. El ejemplo de 40° es correcto. A la misma hora, alimento en la misma dirección y más distante conserva el ángulo y cambia la duración del meneo; el texto no afirma que esa duración se triplique exactamente. El hecho se refiere a la danza de meneo de abejas melíferas en un panal vertical.
- Fuente original: Karl von Frisch, [Decoding the Language of the Bee, Nobel Lecture](https://www.nobelprize.org/uploads/2018/06/frisch-lecture.pdf), 12-12-1973. Cita: «as an angular deflection from the vertical».

### geometria.segmentos-y-angulos, idea 4: Un cruce sesgado obliga a mirar por encima del hombro

- Lo que dice el texto: «Un cruce sesgado obliga a mirar por encima del hombro».
- Veredicto: **CONFIRMADO**.
- Comprobación: FHWA documenta la dificultad adicional de los cruces oblicuos y la reducción de movilidad de cuello asociada a la edad. En el dibujo, los ángulos suplementarios son 70° y 110°; en la pregunta, 50° y 130°. La cuenta describe la dirección ideal de la mirada desde el cruce. No debe interpretarse como una medida clínica exacta del giro cervical: influyen la posición del auto, los ojos y el torso.
- Fuente original: Federal Highway Administration, [Handbook for Designing Roadways for the Aging Population, cap.7: Intersecting Angle](https://highways.dot.gov/safety/other/older-road-user/handbook-designing-roadways-aging-population/chapter-7-intersections), 2014. Cita: «right-angle intersections are the preferred design».

### geometria.segmentos-y-angulos, idea 5: Con la carta de Mercator, el rumbo no cambia

- Lo que dice el texto: «el timonel lo sigue con la brújula desde la salida y no lo cambia en todo el viaje».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Una recta de Mercator representa una loxodroma: ángulo constante con los meridianos geográficos. No garantiza mantener una misma lectura de brújula durante un viaje real: hay que convertir entre norte verdadero y magnético, corregir desvío del instrumento y considerar corriente y abatimiento. Conservar la igualdad de correspondientes y decir «en el modelo, la ruta mantiene un rumbo verdadero constante». La pregunta es correcta: desde el sur, del mismo lado, 180°−35°=145°.
- Fuente original: Aileen Buckley / Esri, [Mercator’s 500th birthday](https://www.esri.com/arcgis-blog/products/product/mapping/mercators-500th-birthday), 2012. Cita: «lines of constant compass bearing (rhumb lines)».
- Fuente original: National Geospatial-Intelligence Agency, [The American Practical Navigator, cap.8, §802](https://thenauticalalmanac.com/2017_Bowditch-_American_Practical_Navigator/Volume-_1/04-%20Part%202-%20Piloting/Chapter%208-%20Compasses.pdf), 2017. Cita: «This variation has different values at different locations on the Earth.».

### geometria.triangulos, idea 1: La media luna dice qué tan lejos está el Sol

- Lo que dice el texto: «La media luna dice qué tan lejos está el Sol».
- Veredicto: **CONFIRMADO**.
- Comprobación: La geometría de la dicotomía lunar forma el triángulo rectángulo. El valor histórico adoptado de 87° deja 3° en el Sol y da razón 1/cos87°≈19,11; Aristarchus acotó la distancia entre 18 y 20 veces. La razón media moderna≈389,18 implica 89,8528°; redondear a 89,85° y responder 0,15° es adecuado. No exigir que el dato angular redondeado reproduzca 390 exactamente: la sensibilidad que se explica es precisamente grande.
- Fuente original: Siebren van der Werf y Tjeerd van Albada, [An explanation for Aristarchus’ measurement of the sun’s distance](https://comptes-rendus.academie-sciences.fr/physique/item/10.5802/crphys.246.pdf), 2025. Cita: «less than a quadrant by one thirtieth of a quadrant».

### geometria.triangulos, idea 2: Para cerrar un triángulo, el robot gira el ángulo exterior

- Lo que dice el texto: «Para cerrar un triángulo, el robot gira el ángulo exterior».
- Veredicto: **CONFIRMADO**.
- Comprobación: El giro se mide desde la dirección de avance previa, por tanto es el exterior. Tres avances iguales con giros de 120° cierran el equilátero; con 60° describen tres lados de un hexágono. Para interiores A=35° y B=80°, el exterior en C vale 115°, mientras el interior es 65°. El programa demostrativo de McManus usa 360/n y 120° para el triángulo.
- Fuente original: Sean McManus, [How to draw any regular shape in Scratch with the pen](https://www.sean.co.uk/books/scratch-programming-in-easy-steps/draw-any-shape.shtm), s. f.. Cita: «When drawing a triangle, it's 360/3 = 120.».

### geometria.triangulos, idea 3: Seis hilos iguales caben justo alrededor de uno

- Lo que dice el texto: «sin dejar un hueco y sin montarse uno sobre otro».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Precisar «sin dejar separación angular entre los seis hilos de la primera corona». Los círculos tangentes sí dejan pequeños intersticios entre ellos; no llenan toda la sección sin vacíos. Fisk confirma el patrón concéntrico 7,19,37,61: coronas de 6,12,18,24. No hay respaldo aquí para «los más comunes tienen 7 hilos» entre todos los tipos de cable; sustituir por «una construcción concéntrica sencilla tiene 7». El modelo de centros equiláteros y la respuesta sobre un hilo central más grueso son correctos: el ángulo entre vecinos tangentes baja de 60°.
- Fuente original: Fisk Alloy, [Conductor Facts: Strand Configurations](https://fiskalloy.com/conductor-facts/strand-configurations/), s. f.. Cita: «the most common being concentric, bunched and ropes».

### geometria.triangulos, idea 4: Venus se ve casi siete veces más ancho de cerca

- Lo que dice el texto: «Venus se ve casi siete veces más ancho de cerca».
- Veredicto: **CONFIRMADO**.
- Comprobación: NASA da 38,2–261 millones de km y diámetros aparentes 66,1–9,7 segundos de arco. 66,1/9,7≈6,81: «casi siete» es correcto. En el modelo circular, Tierra–Venus queda entre 150−108=42 y 150+108=258 millones de km; el texto distingue ese modelo de los datos reales. Para Marte, 228−150=78 y 228+150=378 millones. La cara nocturna orientada hacia la Tierra en conjunción inferior no significa que sea observable entonces como un disco brillante.
- Fuente original: NASA/NSSDC, David R. Williams, [Venus Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html), s. f.. Cita: «Maximum (seconds of arc)    66.1».

### geometria.triangulos, idea 5: Un nivel en A traza zanjas que guardan la lluvia

- Lo que dice el texto: «La plomada cuelga vertical y marca la altura del triángulo.».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Añadir «cuando la base está horizontal» y precisar que el travesaño se fija en puntos correspondientes de las dos patas, paralelo a la base. Una plomada siempre indica la vertical, pero no siempre una altura geométrica del triángulo inclinado. Con construcción simétrica y ambos apoyos al mismo nivel pasa por el centro del travesaño; si una pata se acorta, esa marca pierde su significado y hay que recalibrar. El procedimiento habitual invierte los apoyos y marca el punto medio de las dos lecturas. SERFOR documenta el uso del nivel A en zanjas de infiltración altoandinas.
- Fuente original: Water Research Commission, [Manual de captación de agua, TT 493/11: How to calibrate an A-frame](https://www.wrc.org.za/wp-content/uploads/mdocs/TT%20493-11.pdf), 2011. Cita: «Exactly halfway between the two temporary marks is the level position of the A-frame.».
- Fuente original: SERFOR, [Guía metodológica para la construcción de reservorios artesanales, zanjas y abrevaderos, §8](https://repositorio.serfor.gob.pe/bitstream/SERFOR/578/3/SERFOR%202018%20Guia-construccion-de-reservorios.pdf), 2018. Cita: «Nivel A, cordel, tiza o estacas».

## Alcance de la revisión

La lectura abarcó los párrafos, preguntas, respuestas, retroalimentaciones y parámetros de las figuras de los bloques incluidos. No se ejecutó ni se modificó la app. Las observaciones de navegación, riego y construcción delimitan el modelo didáctico; estos bloques no sustituyen el diseño o la práctica profesional. No se detectó una invitación directa a realizar una práctica peligrosa entre los bloques nuevos de este curso. Los límites concretos de acceso a documentos se indican en sus fichas.
