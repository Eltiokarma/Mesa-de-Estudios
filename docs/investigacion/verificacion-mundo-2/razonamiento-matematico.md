# Verificación 2 — Razonamiento matemático: 35 «En el mundo»

Fecha: 30 de noviembre de 2026. Autor: ChatGPT/Codex.

Base: [e1d91a7fb825f769741ea63425a792c2d60f12c9](https://github.com/Eltiokarma/Mesa-de-Estudios/tree/e1d91a7fb825f769741ea63425a792c2d60f12c9). Solo informe; no se modifica la app.

Cobertura: **35 bloques en 6 unidades; 8 excluidos por el encargo 1 y 27 fichas nuevas**. Resultado: **10 CONFIRMADO; 17 CORREGIR (1 grave, 11 medias y 5 leves)**. Se revisaron hechos, consecuencias, preguntas, respuestas y representaciones. Los recálculos son propios a partir del modelo declarado.

Excluidos: arreglos-numericos 1; razonamiento-deductivo 5; ordenamiento-de-informacion 5 y 6; verdades-y-mentiras 1, 2, 3 y 4. Cuando no pudo abrirse una fuente, se declara expresamente; un extracto de buscador no se presenta como lectura completa.

## Correcciones prioritarias

| Gravedad | Unidad, idea | Cambio principal |
|---|---|---|
| grave | certezas, 4 | El rango vigente es 1–53; la garantía «menor que 44» es falsa. |
| media | arreglos-numericos, 3 | Declarar el intercambio J/E o corregir la respuesta de 7 a 14. |
| media | arreglos-numericos, 6 | Distinguir el paso de una dimensión del filtro completo y nombrar pyrDown. |
| media | certezas, 6 | No convertir un peor caso de enumeración en garantía de años de protección. |
| media | ordenamiento-de-informacion, 1 | Declarar estratos intactos y distinguir la clasificación histórica Tiahuanaco de Wari. |
| media | ordenamiento-de-informacion, 3 | Presentar la transitividad como supuesto del ejercicio, no como certeza clínica. |
| media | razonamiento-deductivo, 2 | Eliminar la prohibición universal atribuida al caso y declarar el universo de la encuesta. |
| media | razonamiento-deductivo, 3 | Precisar glóbulos rojos, RhD y compatibilidad; retirar «para cualquiera». |
| media | razonamiento-deductivo, 4 | Acotar el condicional al contexto sedimentario, no a cualquier concha en una roca. |
| media | razonamiento-inductivo, 2 | Distinguir evidencia y explicación física de demostración matemática. |
| media | razonamiento-inductivo, 3 | No confundir plazas del árbol con individuos ni un censo puntual con toda una generación. |
| media | verdades-y-mentiras, 5 | Dar ubicación y fecha; distinguir mediodía solar de hora civil. |
| leve | certezas, 2 | Precisar ámbito censal y distinguir rango típico de cota asumida. |
| leve | certezas, 5 | Acotar la cronología europea y hablar de dados estándar y caras distintas. |
| leve | razonamiento-deductivo, 1 | Separar el cuadro didáctico de la interfaz real no documentada. |
| leve | razonamiento-inductivo, 5 | Indicar año de 365 días y objetivo temporal, sin generalizar todos los contratos. |
| leve | verdades-y-mentiras, 6 | Atribuir el 70 % a la empresa y no certificar el plazo de tres semanas. |

## Fichas

### razonamiento-matematico.arreglos-numericos, idea 2: Un viaje de Lima a Juliaca se cuenta dos veces

- Lo que dice el texto: «Un viaje de Lima a Juliaca se cuenta dos veces».
- Veredicto: **CONFIRMADO**.
- Comprobación: La OACI confirma que los aeropuertos contabilizan embarques y desembarques. Para los trayectos directos descritos, el agregado peruano es 2·3000+1000=7000 movimientos de pasajeros. La comparación debe entenderse por tramos de vuelo; no como censo de personas únicas ni de itinerarios completos con conexiones.
- Fuente original: OACI, [ICAO Data+: FAQ](https://dataplus.icao.int/Home/FAQ), s. f.. Cita: «airports count passengers when they embark AND disembark».

### razonamiento-matematico.arreglos-numericos, idea 3: En el Scrabble, la ficha del cruce cuenta dos veces

- Lo que dice el texto: «En el Scrabble, la ficha del cruce cuenta dos veces».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: El reglamento sí cuenta la letra común en cada palabra y su premio cuando se coloca por primera vez. Pero la pregunta no declara que ambas jugadas conservan exactamente las mismas fichas y solo intercambian la J y la E entre cruce y posición simple. Con ese supuesto la ganancia extra es 8−1=7. Si solo se reemplaza E por J en el cruce, sin premios y dejando lo demás igual, es 2·8−2·1=14, opción ausente. Añadir el intercambio explícito o cambiar la respuesta y retroalimentación a 14. La Z nueva sobre doble letra aporta 20+20=40; el premio no se reactiva al reutilizar una ficha antigua. Indicar cuáles fichas del dibujo ya estaban colocadas para no sugerir colocar en dos direcciones en un turno.
- Fuente original: FISE, [Reglamento de juego, arts. 17–18](https://fisescrabble.org/wp-content/uploads/2010/08/Reglamento-Juego-2009.pdf), 13-04-2009. Cita: «cuenta(n) en cada palabra, incluido el premio».

### razonamiento-matematico.arreglos-numericos, idea 4: El cuadrado de la Sagrada Familia suma 33, no 34

- Lo que dice el texto: «El cuadrado de la Sagrada Familia suma 33, no 34».
- Veredicto: **CONFIRMADO**.
- Comprobación: La explicación institucional confirma la repetición de 10 y 14 en lugar de 12 y 16. Cálculos propios: 1+…+16=136; 136−12−16+10+14=132 y 132/4=33. Para 2…17 el total es 152 y cada fila suma 38. La edad se atribuye correctamente a la tradición, no a una datación demostrada.
- Fuente original: Basílica de la Sagrada Família, [El cuadrado mágico de la fachada de la Pasión](https://blog.sagradafamilia.org/es/el-cuadrado-magico-de-la-fachada-de-la-pasion/), 07-03-2025. Cita: «repitiendo las cifras 14 y 10 y eliminando el 12 y el 16».
- Nota: La página oficial devolvió 406 al intentar abrirla en español e inglés. Se dispone de su extracto indexado, no de una lectura completa; los cálculos se comprobaron independientemente. Se audita el ejemplo existente; no se propone otro hecho religioso.

### razonamiento-matematico.arreglos-numericos, idea 5: El brillo de las estrellas se ordena multiplicando

- Lo que dice el texto: «El brillo de las estrellas se ordena multiplicando».
- Veredicto: **CONFIRMADO**.
- Comprobación: Pogson normalizó en 1856 la razón de brillo 100 para cinco magnitudes. Para magnitudes aparentes medidas en la misma banda, una separación media de 2,5 magnitudes da factor 10. Si A/B=81 y la magnitud de C es el promedio, A/C=C/B=√81=9. La comparación es de flujo recibido, no necesariamente de luminosidad intrínseca.
- Fuente original: Las Cumbres Observatory, [Comparing Magnitudes of Different Objects](https://lco.global/spacebook/distance/comparing-magnitudes-different-objects/), s. f.. Cita: «Pogson».

### razonamiento-matematico.arreglos-numericos, idea 6: Al achicar una foto, el píxel del centro pesa más

- Lo que dice el texto: «Al achicar una foto, el píxel del centro pesa más».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Nombrar el procedimiento concreto pyrDown; no todos los programas ni todos los métodos de reducción usan cinco vecinos. Su núcleo bidimensional es el producto exterior de (1,4,6,4,1), dividido entre 256. Los 60 de la pregunta son correctos como resultado del paso horizontal: 160·6/16. Si el valor 160 es un único píxel luminoso aislado en una imagen negra, el filtrado completo centrado da 160·36/256=22,5 antes de redondear. Si se quiere conservar 60 como salida final, especificar una raya vertical uniforme o preguntar solo por la primera dirección.
- Fuente original: OpenCV / Ana Huamán, [Image Pyramids](https://docs.opencv.org/4.x/d4/d1f/tutorial_pyramids.html), documentación 4.x; consulta 30-11-2026. Cita: «pyrDown».

### razonamiento-matematico.certezas, idea 1: Una tanda de penales puede terminar antes del quinto tiro

- Lo que dice el texto: «Una tanda de penales puede terminar antes del quinto tiro».
- Veredicto: **CONFIRMADO**.
- Comprobación: La regla 10 corta la tanda cuando un equipo ya supera el máximo alcanzable por el otro. Con 3–0 tras tres tiros cada uno, el máximo rival es 2; con 4–2 tras cuatro, es 3. Las dos conclusiones y la respuesta están bien. La regla no exige agotar cinco tiros de cada equipo.
- Fuente original: IFAB, [Laws of the Game, Law 10](https://www.theifab.com/laws/latest/determining-the-outcome-of-a-match/), edición vigente; consulta 30-11-2026. Cita: «no more kicks are taken».

### razonamiento-matematico.certezas, idea 2: Al menos diez limeños tienen el mismo número de pelos

- Lo que dice el texto: «Lima Metropolitana tiene cerca de 10 millones de habitantes».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: Conservar el razonamiento, pero presentar «menos de un millón de cabellos por persona» como cota conservadora asumida en el modelo, no como una cota universal demostrada a partir del intervalo típico de una cabeza sana. El extracto oficial del INEI sobre los Censos 2025 da más de 9 millones de habitantes para la provincia de Lima; conviene usar esa delimitación y fecha. Con un millón de casilleros 0…999999, 9·1000000+1=9000001 obliga a diez coincidencias; para 3000001 habitantes, ceil(3000001/1000000)=4. La calvicie ya está incluida en el casillero cero.
- Fuente original: INEI, [Censos Nacionales 2025: Lima Metropolitana continúa siendo la provincia más poblada](https://www.gob.pe/institucion/inei/noticias/1417313-censos-nacionales-2025-lima-metropolitana-continua-siendo-la-provincia-mas-poblada), 10-07-2026. Cita: «9,6 millones de habitantes».
- Fuente original: StatPearls / NCBI Bookshelf, [Anatomy, Hair](https://www.ncbi.nlm.nih.gov/books/NBK513312/), 14-08-2023. Cita: «80,000 to 120,000».
- Nota: INEI devolvió bloqueo 418 y NCBI una pantalla de acceso automático: se citan extractos indexados y se declara la limitación. No se confirmó allí el extremo 150000 del texto.

### razonamiento-matematico.certezas, idea 3: En Huancayo robaron 220 zapatillas, todas del pie derecho

- Lo que dice el texto: «En Huancayo robaron 220 zapatillas, todas del pie derecho».
- Veredicto: **CONFIRMADO**.
- Comprobación: Canal N informó el 03-05-2023 del robo de 220 zapatillas derechas en tres cajas en Huancayo, con testimonio de la propietaria. La conclusión se limita a no formar un par derecho–izquierdo del mismo modelo y talla. En el almacén hipotético de 20 derechas y 20 izquierdas, 20 todavía pueden ser del mismo pie y la número 21 garantiza par.
- Fuente original: Canal N, reporte con testimonio de la propietaria, [Huancayo: ladrones robaron 220 zapatillas solo del pie derecho](https://canaln.pe/peru/huancayo-ladrones-robaron-220-zapatillas-solo-pie-derecho-n461491), 03-05-2023. Cita: «220».
- Nota: Fuente periodística de primera mano; no se encontró un acta o comunicado original de la PNP que permitiera certificar administrativamente el inventario. No convertir «sin pares» en «sin ningún posible valor comercial».

### razonamiento-matematico.certezas, idea 4: En La Tinka siempre sale un número menor que 44

- Lo que dice el texto: «En La Tinka siempre sale un número menor que 44».
- Veredicto: **CORREGIR (grave)**.
- Lo correcto, si cambia: El reglamento oficial consultado establece seis bolillas de 1 a 53 sin reposición. Por tanto 44,45,46,47,48,49 es un resultado posible y refuta el título. Actualizar todo el bloque a 53 y cambiar la afirmación a «siempre sale un número menor que 49»: solo cinco bolillas, 49…53, incumplen. En la pregunta sigue siendo segura la presencia de un número que no acaba en cero, pero ahora hay cinco terminados en cero (10,20,30,40,50), así que lo garantiza la sexta bolilla. También cambian los distractores: 27 impares, 26 pares y 44 números de dos cifras. No basta editar el título.
- Fuente original: La Tinka / Intralot Perú, [Reglamento del juego La Tinka, art. 3](https://www.intralot.com.pe/intralot/docs/reglamento/reglamento-tinka.pdf), versión publicada consultada 30-11-2026. Cita: «53».
- Nota: La revisión usa el reglamento del operador, no las notas de prensa citadas por la app. Se comprueba una propiedad combinatoria; no se recomienda participar.

### razonamiento-matematico.certezas, idea 5: Ninguna esquina del dado junta dos caras que sumen 7

- Lo que dice el texto: «Ninguna esquina del dado junta dos caras que sumen 7».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: La propiedad es correcta para un dado cúbico estándar con opuestos que suman siete: un vértice reúne una cara de cada pareja, y cuatro caras distintas fuerzan una pareja completa. En el ejemplo de ocho caras con opuestos que suman nueve, cinco caras distintas bastan. Aclarar que se pueden observar sucesivamente girando el dado. La fecha de 1450 procede de una investigación arqueológica de dados de los Países Bajos: no presentarla como una adopción simultánea demostrada para toda Europa ni como regla de cualquier dado contemporáneo.
- Fuente original: UC Davis / Karen Nikos-Rose, investigación de Eerkens y de Voogt, [It’s Not How You Play the Game, But How the Dice Were Made](https://www.ucdavis.edu/news/its-not-how-you-play-game-how-dice), 30-01-2018. Cita: «1450».

### razonamiento-matematico.certezas, idea 6: Una clave de cuatro cifras aguanta años de intentos

- Lo que dice el texto: «Una clave de cuatro cifras aguanta años de intentos».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La página del BCP confirma PIN de cuatro dígitos para tarjeta de crédito y bloqueo tras más de tres errores en compras hasta las 00:00 siguientes. El cálculo 9999/(4·365)≈6,85 años describe un peor caso idealizado de búsqueda exhaustiva con esa política constante; no es el tiempo mínimo que una clave resiste: puede acertarse mucho antes. Titular «El bloqueo limita los intentos de probar una clave» y acotar el producto bancario. En el candado, 999 fallos permiten deducir la única combinación restante; abrirlo físicamente puede requerir probar esa número 1000.
- Fuente original: Banco de Crédito del Perú, [Clave PIN](https://www.viabcp.com/clave-pin), s. f.; consulta 30-11-2026. Cita: «más de 3».

### razonamiento-matematico.ordenamiento-de-informacion, idea 1: Las capas de Pachacamac ordenaron culturas antes de tener fechas

- Lo que dice el texto: «Las capas de Pachacamac ordenaron culturas antes de tener fechas».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La estratigrafía permite inferir un orden relativo de deposición cuando las capas conservan su posición y no fueron removidas. No basta que una pieza esté abajo para fechar toda una cultura: puede ser residual o haber sido redepositada. El museo distingue ocupación Lima anterior y presencia Wari (600–1100), con un cementerio investigado por Uhle en 1896. Explicar que «Tiahuanaco» reproduce una clasificación histórica de Uhle y no sustituye sin matiz la terminología actual Wari. La pregunta de ordenar capas funciona si declara estratos no alterados.
- Fuente original: Ministerio de Cultura, Museo de Sitio Pachacamac, [Historia del santuario](https://mnaahp.cultura.pe/santuario-arqueologico/historia-del-santuario), s. f.. Cita: «Desde el 600 al 1100 d.C.».

### razonamiento-matematico.ordenamiento-de-informacion, idea 2: La octava sube siete escalones y se llama octava

- Lo que dice el texto: «La octava sube siete escalones y se llama octava».
- Veredicto: **CONFIRMADO**.
- Comprobación: Los intervalos diatónicos cuentan inclusivamente las posiciones de la escala. Do–do contiene ocho nombres contando extremos y siete pasos; dos terceras consecutivas abarcan cinco posiciones porque comparten una. No son siete semitonos: la octava temperada tiene doce. En el enunciado diatónico, sumar los avances y volver a incluir el inicio conserva las respuestas de la app.
- Fuente original: Stefanie Acevedo y Toby Rush, [Music Theory for the 21st-Century Classroom: Intervals](https://tobyrush.com/book/text/ftt/ftt04.html), s. f.. Cita: «total number of scale degrees».

### razonamiento-matematico.ordenamiento-de-informacion, idea 3: El optómetra encuentra tu medida sin que digas números

- Lo que dice el texto: «El optómetra encuentra tu medida sin que digas números».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La comparación «uno o dos» es real en refracción subjetiva, pero no autoriza a afirmar que nadie puede medir numéricamente la visión ni que las respuestas del paciente forman siempre un orden estricto estable. La agudeza visual se mide y la prueba clínica ajusta y repite comparaciones. Mantener la transitividad como modelo explícito: «si en estas pruebas las preferencias son consistentes y A se ve mejor que B, y B mejor que C…». Una igualdad percibida no demuestra por sí sola que todo el examen haya terminado.
- Fuente original: American Academy of Ophthalmology, EyeWiki, [Cross-Cylinder Technique for Subjective Refraction](https://eyewiki.aao.org/Cross-cylinder_technique_for_subjective_refraction), s. f.. Cita: «cross-cylinder».

### razonamiento-matematico.ordenamiento-de-informacion, idea 4: Desde 2022, la Libertadores define por penales las llaves empatadas

- Lo que dice el texto: «Desde 2022, la Libertadores define por penales las llaves empatadas».
- Veredicto: **CONFIRMADO**.
- Comprobación: La eliminación del desempate por goles de visita se anunció el 25-11-2021 para las competiciones posteriores; el manual 2026 mantiene los penales cuando una eliminatoria de ida y vuelta queda igualada en puntos y diferencia de goles. Si A gana la ida 3–1, B necesita ganar la vuelta por dos goles de diferencia para igualar el global; no necesariamente por 3–1. No extender este formato a una final a partido único.
- Fuente original: CONMEBOL, comunicado reproducido por AFA, [Conmebol informa que se eliminará el gol de visitante](https://www.afa.com.ar/6391/posts/conmebol-informa-que-se-eliminara-el-gol-de-visitante-), 25-11-2021. Cita: «todos los goles de los torneos de la CONMEBOL tendrán el mismo valor».
- Fuente original: CONMEBOL, [Manual de Clubes Libertadores 2026, §2.4.3](https://cdn.conmebol.com/wp-content/uploads/2025/12/CL-2026-Manual-de-Clubes-ESP-Feb26.pdf), febrero de 2026. Cita: «penales».

### razonamiento-matematico.razonamiento-deductivo, idea 1: Un cuadro mal tachado obligó a repetir un sorteo

- Lo que dice el texto: «Un cuadro mal tachado obligó a repetir un sorteo».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: La repetición del sorteo el 13-12-2021 está confirmada por UEFA y por su comunicado reproducido por Manchester City: hubo un problema técnico del proveedor externo que indicaba los adversarios elegibles. El cuadro con filas, columnas, ✓ y ✗ es una representación didáctica válida, pero no se documentó que fuera la interfaz real del programa. Escribir «podemos representarlo con un cuadro» en lugar de atribuirle esa implementación. UEFA confirma Inter–Liverpool en el sorteo repetido; marcar ese cruce elimina las demás casillas de su fila y columna.
- Fuente original: UEFA, comunicado reproducido por Manchester City, [Champions League draw to be redone](https://www.mancity.com/news/mens/uefa-champions-league-draw-redone-63774997), 13-12-2021. Cita: «technical problem».
- Fuente original: UEFA, [Champions League round of 16 draw: Paris vs Real Madrid, Inter vs Liverpool](https://www.uefa.com/uefachampionsleague/news/0270-13f28c1dbcb0-7304513d6589-1000--champions-league-last-16-draw/), 13-12-2021. Cita: «Inter (ITA) vs Liverpool (ENG)».

### razonamiento-matematico.razonamiento-deductivo, idea 2: Tres datos delataron el diagnóstico de un gobernador

- Lo que dice el texto: «Tres datos delataron el diagnóstico de un gobernador».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Sweeney relata el padrón de 20 dólares y la reducción de seis personas con igual fecha de nacimiento a tres hombres y un único residente en ese código postal. Corregir la consecuencia «desde entonces»: HIPAA no prohíbe universalmente publicar toda fecha o código. Su método Safe Harbor elimina esos identificadores con excepciones específicas; existe además Expert Determination. No atribuir toda la regulación a un solo episodio. La deducción sobre Lucía funciona si la encuesta pertenece a esa población y sus respuestas son verdaderas: sin esos supuestos es una reidentificación plausible, no certeza lógica.
- Fuente original: Latanya Sweeney, [k-anonymity: a model for protecting privacy](https://dl.icdst.org/pdfs/files/00dafa5aea179210b9abc07c2b6fb088.pdf), 2002. Cita: «only three of them were men».
- Fuente original: U.S. Department of Health and Human Services, [Guidance Regarding Methods for De-identification of Protected Health Information](https://www.hhs.gov/hipaa/for-professionals/special-topics/de-identification/index.html), 2012. Cita: «Expert Determination».

### razonamiento-matematico.razonamiento-deductivo, idea 3: La sangre O negativo sirve en una emergencia para cualquiera

- Lo que dice el texto: «La sangre O negativo sirve en una emergencia para cualquiera».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Cambiar el título por «Los glóbulos rojos O negativo se usan en emergencias antes de conocer el grupo». El modelo ABO de la pregunta es adecuado: AB tiene A, por lo que la premisa anti-A se aplica. Pero O− no significa sangre completa universal ni ausencia de todos los antígenos Rh: falta el antígeno D. Existen otros antígenos y anticuerpos relevantes; la compatibilidad y las pruebas siguen correspondiendo al servicio de transfusión. La guía clínica contempla liberar glóbulos sin pruebas completas cuando la urgencia lo exige, no una garantía de inocuidad para cualquier persona.
- Fuente original: Canadian Blood Services, [Clinical Guide to Transfusion: Pre-transfusion testing](https://profedu.blood.ca/en/transfusion/clinical-guide/pre-transfusion-testing), s. f.; consulta 30-11-2026. Cita: «Antibodies to non-ABO antigens».
- Fuente original: Canadian Blood Services, [Serological best practices](https://professionaleducation.blood.ca/en/transfusion/best-practices/serological-best-practices), actualizado 07-11-2025. Cita: «clinically significant antibodies».
- Nota: Seguridad: conservar como ejemplo lógico, sin convertirlo en criterio para decidir una transfusión.

### razonamiento-matematico.razonamiento-deductivo, idea 4: Conchas de mar en lo alto de los Andes

- Lo que dice el texto: «Conchas de mar en lo alto de los Andes».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Darwin sí describió en 1835 conchas fósiles recogidas a 12000 pies (3657,6 m), consistente con «más de 3500 m». La inferencia requiere fósiles marinos en su contexto sedimentario original y evidencia del depósito, no cualquier roca que contenga una concha transportada o retrabajada. Proponer «si un estrato conserva una asociación de fósiles y sedimentos que indica un depósito marino…». La pregunta lógica está bien: ausencia de conchas no implica origen terrestre; no se puede negar el consecuente a partir de negar el antecedente.
- Fuente original: Charles Darwin; edición Francis Darwin, [Carta desde Santiago de 1835, Life and Letters of Charles Darwin, vol. I](https://darwin-online.org.uk/content/contentblock?basepage=1&hitpage=58&itemID=F1452.1&viewtype=side), 1887; carta de 1835. Cita: «from an elevation of 12,000 feet».

### razonamiento-matematico.razonamiento-inductivo, idea 1: Las abejas ahorran cera porque sus celdas comparten paredes

- Lo que dice el texto: «Las abejas ahorran cera porque sus celdas comparten paredes».
- Veredicto: **CONFIRMADO**.
- Comprobación: El museo agrícola canadiense documenta como aproximación ocho kilogramos de miel por kilogramo de cera. En el modelo de una fila de hexágonos, la primera celda aporta seis paredes y cada siguiente cinco: para diez, 51; para quince, 76. Compartir paredes reduce material. No interpretar el conteo bidimensional como cálculo exacto de toda la masa del panal, que también tiene fondos y espesores.
- Fuente original: Canada Agriculture and Food Museum / Ingenium, [Wax: building material](https://bees.ingenium.ca/english/bees/life-in-a-hive/wax-building.php), s. f.. Cita: «8».

### razonamiento-matematico.razonamiento-inductivo, idea 2: Una regla acertó con ocho astros y falló con Neptuno

- Lo que dice el texto: «Una regla acertó con ocho astros y falló con Neptuno».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Los valores de la regla de Titius–Bode son aproximados: Urano 19,2 frente a 19,6 UA; Neptuno 30,1 frente a 38,8. Es correcto que un caso adicional favorable no demuestre una regla universal. Corregir la retroalimentación que identifica «probar» una ley empírica con explicar por qué: una explicación física tampoco la transforma en un teorema necesario sobre toda órbita. Sustituir por «sumaría evidencia; habría que contrastar nuevas predicciones y sus límites». Aclarar que las coincidencias previas eran aproximadas, no ocho igualdades exactas.
- Fuente original: James Imamura, University of Oregon, [Titius–Bode relation, Astronomy 121](https://pages.uoregon.edu/imamura/121/lecture-3/titius.html), s. f.. Cita: «38.8».

### razonamiento-matematico.razonamiento-inductivo, idea 3: Tus antepasados tienen que repetirse

- Lo que dice el texto: «Tus antepasados tienen que repetirse».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: Distinguir lugares genealógicos de personas distintas desde la primera frase. Bajo el modelo de dos progenitores biológicos, 2^30=1073741824 lugares y 2^5=32, como responde la pregunta. La repetición de ancestros es real y se estudia con modelos demográficos, pero no queda probada para cada individuo comparando una generación nominal con un censo instantáneo de hace 800 años: las ramas tienen duraciones generacionales diferentes. Retirar la cifra histórica sin fuente primaria o presentarla como ilustración aproximada, no como cota rigurosa. El artículo de Rohde, Olson y Chang respalda el solapamiento genealógico con supuestos explícitos, no una fecha universal comprobada para cada árbol.
- Fuente original: Douglas L. T. Rohde, Steve Olson y Joseph T. Chang, [Modelling the recent common ancestry of all living humans, Nature 431, 562–566](https://steveolson.com/uploads/2009/04/nature-common-ancestors2.pdf), 30-09-2004. Cita: «genealogies of all living humans overlap».

### razonamiento-matematico.razonamiento-inductivo, idea 4: Los teléfonos necesitaron una central para no llenarse de cables

- Lo que dice el texto: «Los teléfonos necesitaron una central para no llenarse de cables».
- Veredicto: **CONFIRMADO**.
- Comprobación: El National Park Service registra la central comercial de New Haven del 28-01-1878 con 21 abonados. En la comparación ideal de enlaces directos entre cada par se necesitan C(21,2)=210 frente a 21 conexiones a una central; para 30 oficinas, C(30,2)=435. Aquí «cable» representa una conexión, no un recuento de conductores físicos. La central permite compartir conmutación sin exigir una línea dedicada para cada par.
- Fuente original: National Park Service, [Site of the First Telephone Exchange](https://home.nps.gov/subjects/nationalhistoriclandmarks/site-of-the-first-telephone-exchange.htm), s. f.. Cita: «only twenty-one subscribers».

### razonamiento-matematico.razonamiento-inductivo, idea 5: Cada nueve de más divide entre 10 el tiempo caído

- Lo que dice el texto: «Cada nueve de más divide entre 10 el tiempo caído».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: Todas las conversiones son correctas si el objetivo se define sobre un año de 365 días y sobre tiempo disponible: 525600 min; cinco nueves dejan 5,256 min y seis dejan 31,536 s. Precisar ese período y decir «objetivo de disponibilidad», pues un acuerdo concreto puede medir por mes, solicitudes o exclusiones y no garantiza ausencia de incidentes. Google SRE publica justamente una tabla anual, trimestral y mensual. La regla de dividir entre diez el complemento es correcta.
- Fuente original: Google, Site Reliability Engineering, [Appendix A: Availability Table](https://sre.google/sre-book/availability-table/), 2016. Cita: «36.5 days».

### razonamiento-matematico.razonamiento-inductivo, idea 6: El orden de la semana sale de siete astros

- Lo que dice el texto: «El orden de la semana sale de siete astros».
- Veredicto: **CONFIRMADO**.
- Comprobación: Dion Casio, Historia romana 37.18–19, ofrece esta explicación histórica de las horas planetarias. Con Saturno en posición 1, 25≡4 (Sol), 49≡0 (posición 7, Luna) y 73≡3 (Marte), correctos. El orden corresponde a una cosmología antigua: no se presenta como distancia astronómica actual ni como influencia de los astros demostrada.
- Fuente original: Dion Casio; traducción Loeb reproducida por University of Chicago, [Roman History, libro 37, §§18–19](https://penelope.uchicago.edu/Thayer/e/roman/texts/cassius_dio/37%2A.html), s. III; edición y traducción s. XX. Cita: «the first hour of the following day comes to the Sun».

### razonamiento-matematico.verdades-y-mentiras, idea 5: La sombra delata si una foto es de la mañana

- Lo que dice el texto: «La sombra delata si una foto es de la mañana».
- Veredicto: **CORREGIR (media)**.
- Lo correcto, si cambia: La comprobación por sombras requiere lugar, fecha, orientación verdadera de la imagen y geometría del objeto/suelo. La oposición este–oeste distingue antes/después del mediodía solar, no universalmente antes/después de las 12:00 civiles. El Sol tampoco alcanza dos veces su altura máxima. Reescribir con una ubicación peruana conocida, un poste vertical en suelo horizontal, sombra solar y comparación con la posición calculada del Sol a las 16:00 de esa fecha. No basta el dato «apunta al oeste» para declarar una hora civil imposible en cualquier lugar del mundo. La exclusión lógica funciona una vez fijadas esas condiciones.
- Fuente original: Youri van der Weide / Bellingcat, [Using the Sun and the Shadows for Geolocation](https://www.bellingcat.com/resources/2020/12/03/using-the-sun-and-the-shadows-for-geolocation/), 03-12-2020. Cita: «at any given time and date».

### razonamiento-matematico.verdades-y-mentiras, idea 6: WhatsApp marca con dos flechas lo reenviado muchas veces

- Lo que dice el texto: «WhatsApp marca con dos flechas lo reenviado muchas veces».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto, si cambia: La ayuda actual confirma una cadena de cinco o más chats para la marca de reenvío frecuente. La política de abril de 2020 limitó esos reenvíos a un chat por vez. Facebook informó una disminución del 70 % en su respuesta pública de mayo de 2020; atribuirla a la empresa y no a una medición independiente ni a una reducción del 70 % de falsedades. No quedó corroborado en la fuente primaria abierta el plazo exacto de tres semanas. La etiqueta informa circulación, no identifica inequívocamente al autor original. La pregunta es correcta para el mismo simulacro y momento: p y no-p son contradictorias aunque p se repita cinco veces.
- Fuente original: WhatsApp, [About forwarding limits](https://faq.whatsapp.com/1053543185312573), consulta 30-11-2026. Cita: «a chain of five or more chats».
- Fuente original: Facebook, [Cambodia Human Rights Impact Assessment: Facebook Response](https://about.fb.com/wp-content/uploads/2021/03/FB-Response-Cambodia-HRIA.pdf), 12-05-2020. Cita: «cutting the virality of highly forwarded messages by 70%».
