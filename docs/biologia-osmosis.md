# Ósmosis: de dónde sale cada cosa que se ve y se dice

31 dic 2026 · fuentes de «La cebolla y la sal» (`herramientas/biologia/`). Cómo se hace una lección de Biología: docs/biologia.md.

## Lo que está en pantalla

| Se ve o se dice | De verdad | Qué es ayuda para ver |
| --- | --- | --- |
| La célula, 300 × 60 µm | Una célula grande de la piel de la cebolla | El fondo (50 µm) sale de modelos, no de una medida. Está cortada por delante |
| Lo morado | El pigmento está en la vacuola y tiñe la piel de afuera de la cebolla morada | Se llama «agua con color»; el nombre «vacuola» queda para otra lección |
| Una sola membrana | Son dos, la de la célula y la de la vacuola, con una capa muy delgada de citoplasma en medio | Se juntan en una. Tampoco se dibuja el núcleo |
| Puntos amarillos y blancos | La sal lleva la misma cuenta que los de adentro: el doble de concentración, el doble de puntos | El número y el tamaño son símbolos |
| La célula se encoge | El volumen es el del motor: 52 % con 30 g/L | Ocurre en segundos; de verdad toma minutos |
| Los hilitos entre la membrana y la pared | Hebras de Hecht, vistas en cebolla | Se dibujan pocas y rectas |
| La membrana, 4,4 nm de cabeza a cabeza | 4 a 5 nm | Poquísima agua: de verdad no hay huecos. El agua cruza entre los lípidos, como predomina en la cebolla; los canales no se dibujan |
| «Salen ocho y solo entran tres» | Con esa sal entra cerca de 1 menos por cada 100 | Exagerado para contarlo. La pantalla lo dice |
| El glóbulo, 7,8 µm | Perfil medido; 94 µm³ y 134 µm², como los reales | Al hincharse la superficie casi no cambia: por eso se rompe cerca de 1,65 veces su volumen |
| «Al rebotar, aparta un poco del agua» | La membrana rechaza a las partículas, y eso baja la presión del agua junto a ella | Una sola partícula y cinco aguas. Hay debate sobre cómo contarlo mejor; la dirección no se discute |

«La cebolla es casi toda agua»: 89,1 g de cada 100 (tabla del USDA, alimento 170000, leída en https://rawpawiq.com/ingredient/onions-raw-170000).

**Suposiciones del motor:** una décima parte de la célula de cebolla no es agua, y la pared resiste 6 MPa. No hallamos medidas propias de cebolla para ninguna de las dos. Se eligieron para que la membrana se despegue entre 12 y 17 g/L y la presión en agua quede entre 0,3 y 1,0 MPa, que sí están medidos.

**Se evita decir** (y una prueba lo cuida): que la sal jala o chupa el agua, que el agua va a donde hay menos agua, que se detiene al igualarse, que la pared no deja pasar la sal.


Consulta: 31-12-2026. Firmeza: **alta** (varias fuentes o fuente de referencia), **media** (una buena fuente, o varias que dan rango), **baja** (deducción o dato indirecto).
«Cálculo» e «inferencia» marcan lo que NO dice la fuente y saqué yo.
Las páginas se leyeron con un lector automático que devuelve extractos, no el PDF completo: antes de citar una frase textual en pantalla, conviene cotejarla.

---

## 1. Tamaño de la célula de epidermis de cebolla

| Dato | Valor | Condición | Fuente | Firmeza |
|---|---|---|---|---|
| Área de la cara, catáfilas externas (S1–S3, zona media) | 26 750; 17 932; 17 547 µm² | bulbo adulto; S1 es la más vieja | https://www.mdpi.com/1422-0067/26/7/2946 | media-alta |
| Área, catáfilas internas S4, S5, S6 | 8 637; 6 512; 1 540 µm² | las de adentro son mucho más pequeñas | misma | media-alta |
| Célula de un modelo mecánico | 141 × 54 × 54 µm (largo × ancho × alto) | medidas de simulación, no promedio medido | https://pmc.ncbi.nlm.nih.gov/articles/PMC9343428 | media-baja |
| Ancho deducido | ≈ 54 µm | cálculo: pared de 1,62 µm = «3/100 del ancho» | https://pmc.ncbi.nlm.nih.gov/articles/PMC4457008 | media |
| Profundidad de las paredes laterales | 25 µm | valor de un modelo | https://www.mpipz.mpg.de/5104789/Natonik_cjb-2019-0027.pdf | baja |
| Pared externa gruesa | 5,6 ± 0,4 µm (otro trabajo: ≈ 7 µm) | la cara externa es mucho más gruesa que la interna o las laterales | la anterior y https://link.springer.com/article/10.1007/s10570-025-06528-5 | media |

**Usar:** «unos 0,3 mm de largo y 0,06 mm de ancho» (≈ 300 × 60 µm). Cálculo: 17 500–26 750 µm² entre 60 µm de ancho da 290–445 µm de largo. Rango honesto: 100–450 µm × 50–100 µm según la catáfila. Grosor: 25–55 µm, solo de modelos; no lo pongas como dato medido.

**OJO, no usar:** la tabla 4 de https://pmc.ncbi.nlm.nih.gov/articles/PMC5201266/ da 29 × 6 µm en cebolla roja. Contradice a todas las demás y a la imagen típica al microscopio. Inferencia: parece un error de escala de ×10 (290 × 62 µm sí encajaría).
Suslov et al. 2009 (https://academic.oup.com/jxb/article/60/14/4175/656306) midió largo y diámetro (n = 240), pero los números están solo en la figura 2, que no pude leer.

## 2. Antocianinas y vacuola

- **Correcto:** en cebolla roja el pigmento está en la vacuola y tiñe la **epidermis externa** (cara convexa) de casi todas las catáfilas, salvo las muy internas. La epidermis interna (la que se desprende fácil) suele ser **incolora**, con manchas ocasionales. https://pmc.ncbi.nlm.nih.gov/articles/PMC6963288 — firmeza **alta**. Coincide https://pmc.ncbi.nlm.nih.gov/articles/PMC5201266/ (antocianina en la epidermis inferior, no en la superior).
- **Fracción de vacuola:** «hasta 90 %» del volumen en células vegetales en general: https://pmc.ncbi.nlm.nih.gov/articles/PMC6783984 — firmeza **alta** como frase general. No hallé una medida propia de cebolla. Decir «puede ocupar hasta el 90 %», no «ocupa el 90 %».
- La vacuola de cebolla roja no es una bolsa lisa: la cruzan hilos de citoplasma y salen de ella túbulos de ≈ 1,5 µm: https://openresearch-repository.anu.edu.au/entities/publication/243007d0-5403-44b5-a45f-ae9b080e3c34
- Inferencia: al perder agua, el mismo pigmento queda en menos volumen y el color se ve más intenso.

## 3. Osmolaridad y plasmólisis

| Dato | Valor | Condición | Fuente | Firmeza |
|---|---|---|---|---|
| Osmolalidad del jugo, 5.ª catáfila | 455 mOsm/kg (sube a 528 con 2 días de calor) | tejido congelado y molido, osmómetro de vapor | https://www.biorxiv.org/content/10.1101/848572v1.full.pdf | media (preimpresión) |
| Osmolalidad, 1.ª catáfila | 409 mOsm/kg (baja a 276 tras 6 días de calor) | ídem | misma | media |
| Potencial osmótico equivalente | ≈ −1,0 a −1,3 MPa | cálculo con RT = 2,45 L·MPa/mol | — | media |
| Plasmólisis incipiente con NaCl | **0,2 mol/L (≈ 12 g/L)** | epidermis adaxial, células vivas | https://www.mpipz.mpg.de/5104789/Natonik_cjb-2019-0027.pdf | media |
| Todas plasmolizadas | 0,7 mol/L manitol ≈ **0,38 mol/L NaCl (≈ 22 g/L)** | ídem | misma | media |
| Presión casi nula | al llegar a 0,3 mol/L NaCl (≈ 17,5 g/L) | indentación, epidermis de cebolla | https://pmc.ncbi.nlm.nih.gov/articles/PMC4457008 | media |
| «Plasmólisis violenta» | 0,4 mol/L NaCl | Brooks, 1917 | https://archive.org/download/biostor-212224/biostor-212224.pdf | media (antigua) |

**Coherencia (cálculo):** 409–528 mOsm/kg equivalen a 0,22–0,29 mol/L de NaCl (÷ 2 × 0,92). Encaja con los experimentos. **Usar: empieza cerca de 0,2–0,3 mol/L de NaCl, 12–17 g/L; con 22 g/L ya se ve en todas.** Varía según bulbo, catáfila y almacenamiento.
- Sacarosa: NO hallé un umbral medido para cebolla. Por cálculo serían ≈ 0,4–0,5 mol/kg de agua; rotularlo como cálculo.

**Boyle–van 't Hoff.** Buena aproximación, no exacta.
- Ramahaleo et al. 1999 dicen haber verificado el comportamiento de «osmómetro» de sus protoplastos por su volumen en equilibrio: https://pmc.ncbi.nlm.nih.gov/articles/PMC32103
- Vreugdenhil 1957, con protoplastos **de cebolla**, concluye que no se comportan en toda condición como osmómetro ideal; tras la primera dilución el volumen queda por debajo del esperado: https://natuurtijdschriften.nl/pub/539094/ABN1957006004009.pdf
- Para un simulador: V/V₀ = b + (1 − b)·(π_interna inicial/π_externa), solo desde que el protoplasto se separa de la pared. No hallé b para cebolla; b ≈ 0,1 sería una suposición. Rotular «modelo ideal». Firmeza **media**.

**Hebras de Hecht.** Hilos finos de membrana que unen el protoplasto encogido con la pared; Hecht las estudió en epidermis de cebolla: https://pmc.ncbi.nlm.nih.gov/articles/PMC4844282 . Tubos de 50–100 nm si el anclaje es pequeño: https://pmc.ncbi.nlm.nih.gov/articles/PMC5853952 . En cebolla contienen actina y microtúbulos: https://link.springer.com/article/10.1007/BF01282918 — firmeza **alta**.

**Reversible.** Sí: «Plasmolysis is reversible (deplasmolysis)», con solución más diluida o agua; propio de células vivas (PMC4844282). Algunas células sobreviven más de 24 h plasmolizadas. No es garantía: depende de concentración, tiempo y célula. En ese trabajo se rehidrató **por pasos**. Firmeza **alta**.
**Qué llena el hueco** entre pared y protoplasto: la solución externa. Los autores lo llenaron con un colorante que atraviesa la pared (PMC5853952). No es vacío ni aire. Firmeza **alta**.

## 4. Pared celular

- Composición: celulosa, hemicelulosas, pectinas (y calosa): https://pmc.ncbi.nlm.nih.gov/articles/PMC8773992 — **alta**.
- Poro: 3,5–3,8 nm (pelo radical de rábano, fibra de algodón); 3,8–4,0 nm (arce en cultivo); 4,5–5,2 nm (hojas). Carpita et al. 1979, Science: https://cris.huji.ac.il/en/publications/determination-of-the-pore-size-of-cell-walls-of-living-plant-cell/ — **alta**, pero **no se midió en cebolla**.
- Agua (0,28 nm) y Na⁺/Cl⁻ hidratados (≈ 0,7 nm de diámetro) pasan. La pared **no** es la barrera de la ósmosis; lo es la membrana.
- **Excepción útil:** la cara externa de la epidermis, cubierta, casi no deja pasar sal. Brooks 1917 no detectó cloruro a través de ella; el resto del tejido es «freely permeable to sodium chloride» (biostor-212224). La sal actúa por las caras **cortadas** y la cara interna. Dibujarla entrando por los bordes del corte. Firmeza **media**.

## 5. Turgencia

- Promedio en células vegetales ≈ 0,44 MPa, hasta 2 MPa; neumático de auto ≈ 0,25 MPa: https://pmc.ncbi.nlm.nih.gov/articles/PMC8773992 — **alta**.
- **Cebolla, en agua:** 0,33 ± 0,10 MPa (rango 0,2–0,6); ≈ 0,6 MPa con sonda de presión: https://pmc.ncbi.nlm.nih.gov/articles/PMC4457008 . Otro grupo: ≈ 0,7 MPa al inicio, y recoge 0,3–1,0 MPa en la bibliografía: https://link.springer.com/article/10.1007/s00425-025-04683-4/fulltext.html — **media-alta**.
- Por qué no revienta: el protoplasto empuja la pared, la pared resiste y sube la presión interna. Esa presión compensa la diferencia osmótica y el flujo neto llega a cero **aunque adentro siga habiendo más soluto**. La pared puede romperse si es débil.

## 6. Membrana

| Dato | Valor | Fuente | Firmeza |
|---|---|---|---|
| Grosor de la bicapa | ≈ 5 nm (regla práctica); 3,4–4,4 nm entre cabezas por rayos X; 4,6 nm en DPPC con agua, de ellos 2,8 nm de zona aceitosa | https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101835 ; ...id=105298 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC1459514 | alta: **4–5 nm** |
| Área por lípido | 0,64 nm² (DPPC fluido, 50 °C); rango 0,25–0,75 nm² | PMC1459514 ; https://arxiv.org/pdf/1703.02066 | alta |
| Molécula de agua | ≈ 0,28 nm de diámetro | Lodish 8.ª ed. (poro de 0,28 nm, «apenas más ancho que una molécula»): https://digfir-published.macmillanusa.com/lodish8e/lodish8e_ch11_12.html ; separación de 2,8 Å en fila: https://pmc.ncbi.nlm.nih.gov/articles/PMC4496530 | alta |
| Radio hidratado Na⁺ / Cl⁻ | 0,358 / 0,332 nm | https://pmc.ncbi.nlm.nih.gov/articles/PMC10862150/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC9958727/ | media: depende del método. Otro cálculo da 0,326 / 0,250 nm: https://pmc.ncbi.nlm.nih.gov/articles/PMC2576370/table/tbl5 |

Son **radios**: el diámetro es ≈ 0,7 nm. No mezclar con la medida del agua, que se da en diámetro.

## 7. Acuaporina y bicapa

- Parte más angosta: **0,28 nm** (AQP1): https://pmc.ncbi.nlm.nih.gov/articles/PMC151002 y Lodish. Otras dan ≈ 0,3 nm: https://pmc.ncbi.nlm.nih.gov/articles/PMC2690706 . Firmeza **alta**.
- **Tetrámero, un poro por monómero** (4 canales): mismas fuentes. **Alta**. El hueco central del tetrámero no es el canal de agua.
- Velocidad: ≈ **3 × 10⁹ moléculas/s por monómero** (PMC151002); 1,8–2 × 10⁹ en https://pmc.ncbi.nlm.nih.gov/articles/PMC6262540 y https://pmc.ncbi.nlm.nih.gov/articles/PMC29268 . Decir «unos miles de millones por segundo por canal». **Alta** en orden de magnitud; es AQP1 humana, y el flujo neto real depende de la diferencia osmótica.
- Por qué no pasan iones: (1) el ion con su agua no cabe en la parte angosta; (2) el canal repele cargas positivas (filtro ar/R y motivos NPA). PMC151002, PMC6262540. Decir «casi ningún ion»: hay excepciones, como AQP6. **Alta**.
- **El agua también cruza la bicapa sin canal.** Agua ≈ 0,2 × 10⁻² cm/s y Na⁺ ≈ 10⁻¹² cm/s: https://pmc.ncbi.nlm.nih.gov/articles/PMC7182109 . Alberts: bicapa sintética **10⁹ veces** más permeable al agua que a Na⁺ o K⁺: https://ncbi.nlm.nih.gov/books/NBK26815 . Otra: diez órdenes: https://arxiv.org/pdf/1703.02066 . Usar «unas mil millones de veces». **Alta**.
- **¿Cebolla?** Sí tiene genes de acuaporinas, también en bulbo: PIP1, PIP2 y TIP2 (https://pmc.ncbi.nlm.nih.gov/articles/PMC9988491/); 48 isoformas, varias en bulbo (preimpresión: https://www.biorxiv.org/content/10.64898/2026.05.29.728701v1).
- **OJO, matiz importante:** en protoplastos de epidermis de bulbo la permeabilidad es baja (≈ 10 µm/s) y la energía de activación alta (65,5 kJ/mol); los autores lo leen como paso **sobre todo por los lípidos**, no por canales (PMC32103). En cambio la membrana de la **vacuola** de cebolla sí conduce mucho por acuaporinas: el mercurio la baja al 30 %: https://link.springer.com/article/10.1007/s004250050656?view=classic . Tonoplasto ≈ 100 veces más permeable que el protoplasto: https://link.springer.com/article/10.1007/BF01289512 . Firmeza **media** (pocos estudios).
  → No dibujar la acuaporina como *la* puerta de la célula de cebolla. Mostrar los dos caminos. En el glóbulo rojo sí es abundante (Lodish).

## 8. Agua en ambos sentidos y explicaciones falsas

- En reposo el agua sigue cruzando: en el glóbulo rojo el agua se intercambia en ≈ **10 ms**: https://pmc.ncbi.nlm.nih.gov/articles/PMC5426672 . Flujo neto cero en el equilibrio: https://pmc.ncbi.nlm.nih.gov/articles/PMC10457415 — **alta**.

**Qué pude leer de Kramer y Myers.** AJP 2012: solo el resumen (https://aipp.silverchair-cdn.com/article-minimal/1057545, enlazado desde pubs.aip.org). TiPS 2013: no el artículo, sí el comunicado (https://www.eurekalert.org/news-releases/518887 ; https://www.sciencedaily.com/releases/2013/03/130328152544.htm) y el ensayo del propio Kramer (https://www.scientificamerican.com/blog/guest-blog/osmosis-confusion-sixty-years-and-counting/). No encontré copia en arXiv; hay copias en sitios de terceros que **no usé**. Completé con Manning y Kay 2023, J. Gen. Physiol. (PMC10457415) y el taller ABLE (https://www.ableweb.org/biologylabs/wp-content/uploads/volumes/vol-30/006.pdf).

| Frase habitual | Por qué es falsa | Fuente |
|---|---|---|
| «El agua va de donde hay más agua a donde hay menos» / «la sal diluye el agua» | Disolver algo no siempre baja la concentración de agua; con fluoruro de sodio sube y el agua igual entra. Sacarosa y NaCl con parecida concentración de agua dan efectos opuestos | Kramer; ABLE |
| «La ósmosis es solo difusión del agua» | En membranas con poros el flujo osmótico es mucho mayor que el difusivo; hay un empuje de conjunto. (En bicapa pura sin poros ambos coinciden) | Kramer; PMC10457415 |
| «La sal jala, chupa o absorbe el agua» | No hay atracción del soluto; importa el **número** de partículas, no cuánto «les gusta» el agua | EurekAlert; ABLE |
| «Ocurre sin ninguna fuerza» | La membrana rechaza al soluto; ese empuje arrastra al líquido y baja la presión junto a la membrana, del lado con soluto | Kramer; PMC10457415 |
| «Solo ocurre en líquidos» / «solo en seres vivos» | También en gases y en membranas artificiales | EurekAlert; PMC5132375 |

Aviso: OpenStax Biology 2e (https://openstax.org/books/biology-2e/pages/5-2-passive-transport) **sí usa** «higher water concentration to lower». Un docente puede objetar: la dirección suele salir bien, la causa no.

**Formulación simple recomendada:**
> El agua cruza la membrana en los dos sentidos todo el tiempo. Si de un lado hay más partículas disueltas que no pueden cruzar, pasa más agua hacia ese lado que de regreso. El flujo neto se detiene cuando la concentración se iguala o cuando una presión lo compensa.

**Causa, para «saber más»:** la membrana rechaza a las partículas de soluto; al rebotar arrastran al agua vecina y la presión baja junto a la membrana. Por eso entra agua desde el otro lado. No conviene decir que esto cierra todo debate: ABLE (2008) todavía lo llama asunto sin explicación clara.

## 9. Glóbulo rojo humano

| Dato | Valor | Fuente | Firmeza |
|---|---|---|---|
| Diámetro / grosor | ≈ 8 µm / ≈ 2 µm en el borde, más delgado al centro | https://bionumbers.hms.harvard.edu/bionumber.aspx?id=100798 ; ...id=100799 | alta (7–8 µm es lo usual) |
| Volumen / superficie | 90–97 fL / 137–140 µm² | https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101711 | alta |
| Isotónica | NaCl 9 g/L | punto 10 | alta |
| Empieza la hemólisis | ≈ **5 g/L** (0,52 % en una muestra normal; a 0,50 % ya hay 3–53 % de hemólisis en sangre normal) | https://www.sciencedirect.com/science/article/pii/S0006497120676807 ; https://www.mayocliniclabs.com/test-catalog/overview/9064 | media-alta |
| Mitad | ≈ 3,9 g/L (0,39 ± 0,03 %) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3909971 | media-alta |
| Casi completa / completa | 88,9 % a 3,5 g/L; completa ≈ 3 g/L | S0006497120676807 ; https://nursing.unboundmedicine.com/nursingcentral/view/Davis-Lab-and-Diagnostic-Tests/425288/3/Osmotic_Fragility | media |
| Volumen crítico | 1,5–1,6 × (PMC3909971); 150,5 fL (https://pmc.ncbi.nlm.nih.gov/articles/PMC1302597/); 1,70–1,75 × (S0006497120676807) | — | media: **1,5–1,75 veces** |
| Hinchado sin romper | 164 ± 23 fL a 131 mOsm | https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101714 | media-alta |
| Fracción inactiva | sólidos ≈ 0,3; **aparente ≈ 0,5** en la recta de Boyle–van 't Hoff | https://researchconnect.buffalo.edu/en/publications/conclusions-about-osmotically-inactive-volume-and-osmotic-fragili/ | media |
| En agua destilada | hemólisis completa | https://www.medicine.mcgill.ca/physio/vlab/bloodlab/eryfrag3_n.htm | alta |

- Sin pared: OpenStax opone el glóbulo que se lisa a las células con pared, protegidas de la lisis. **Alta**.
- Comprobación del modelo (cálculo): b = 0,5 da V/V₀ = 1,5 a 4,5 g/L y 1,65 a 3,9 g/L; coincide con volumen crítico y curva.
- No usar el «empieza a 0,75 %» de Davis: contradice a Mayo sin incubar.
- «Revienta» es aceptable; más exacto: se hincha hasta volverse casi esfera, la membrana se abre y sale la hemoglobina.

## 10. Agua en la vena y suero

- Etiqueta oficial: el agua estéril es «a hemolytic agent due to its hypotonicity», osmolaridad 0, contraindicada por vena sin aditivos: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8bcf5572-49e1-4302-9522-56f57904cb4a — **alta**.
- Caso documentado de muerte tras 550 mL: https://patientsafety.pa.gov/ADVISORIES/Pages/200806_53.aspx (innecesario en la lección).
- Suero fisiológico: 9 mg/mL = **9 g/L**, 0,154 mEq/mL, 0,308 mOsm/mL calculado: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e5ee8caa-b6ca-45ba-98fb-8305e6282141 — **alta**.

## 11. Sal sobre verduras

- Museo Americano de Historia Natural, guía docente: sal de mesa sobre berenjena cortada; queda muy mojada, «It can take 15 minutes»: https://www.amnh.org/learn-teach/curriculum-collections/ecology-disrupted/winter-roads/lesson-plans/salt-and-living-things/salt-and-plant-cells — **media-alta**.
- Pepino, Open University: en agua salada una rodaja pasó de 26 a 24 g en 1 h y a 21 g en la noche; en agua destilada, de 22 a 30 g: https://www.open.edu/openlearn/mod/oucontent/view.php?id=136559&section=_unit1.6 — **media** (demostración).
- Cebolla: 33,5 % de pérdida de agua en 6 h en salmuera de 25 °Brix: https://agris.fao.org/search/en/records/64747388425ec3c088f340a0 — **media**.
- Revisión: la mayor pérdida ocurre al principio (en granada, los primeros 20 min, con sacarosa): https://pmc.ncbi.nlm.nih.gov/articles/PMC4152536/
- **No hallé** una medida de sal seca sobre cebolla cruda en minutos. Decir «en unos 10 a 20 minutos se ve agua en el plato», no una cantidad.
- **Jugo del corte** (inferencia, sin fuente que lo mida): el cuchillo rompe células y su jugo sale aunque no haya sal; además disuelve la primera sal. Arreglo: poner **un plato con rodajas sin sal** como comparación.

## 12. Ideas erróneas documentadas

Odom y Barrow 1995: no se pudo leer el original; se usan estudios que aplicaron su prueba.
A = secundaria, Ankara, 9.º / 11.º (n = 108): https://dergipark.org.tr/en/download/article-file/88069
B = universitarios turcos, biología / otros (n = 135): https://educationandscience.ted.org.tr/article/download/396/381/381
C = Fisher et al. 2011, EE. UU., no biología / inicial / avanzado (n = 408): https://lifescied.org/doi/10.1187/cbe.11-04-0038
D = Malińska et al. 2016, universidad, antes → después: https://pmc.ncbi.nlm.nih.gov/articles/PMC5132375

| Idea errónea (sirve de opción) | % |
|---|---|
| Las partículas se mueven hasta quedar parejas y **se detienen** | A 28,6 / 53,8 · B 41,8 / 41,1 · C 37 / 24 / 23 |
| Las partículas «quieren» más espacio | A 23,2 / 28,8 · B 20,2 / 33,9 · C 31 / 44 / 27 |
| El agua siempre **iguala los niveles** a ambos lados | C 29 / 27 / 26 · A 26,9 / 21,1 |
| El agua va hacia donde hay **menos** soluto | C 9–19 (según combinación con el ítem 7) · A 23,2 / 9,6 (baja el lado concentrado) |
| La **sal absorbe** el agua de la vacuola | A 5,4 / 15,4 · B 19,5 (otras carreras) |
| La vacuola **crece** porque le entra sal | A 17,8 / 5,8 |
| La sal o el azúcar **se hunden** por pesados | A 30,4 / 19,2 · B 22,8 / 41,1 · C 25 / 24 / 28 |
| Si la célula muere, cesan difusión y ósmosis | A 35,7 / 9,7 · B 6,3 / 5,4 |
| La membrana deja entrar pero no salir | A 14,2 / 26,9 · B 25,3 / 26,7 |
| La ósmosis solo ocurre en seres vivos | D 54 → 41 |
| Olvidan la membrana al definir ósmosis | D 66 → 50 |
| Una célula animal aguanta en cualquier medio; todo lo pequeño cruza; solo cruza lo beneficioso | C, sin % individual |

- Acierto con razón correcta en el ítem de dirección del agua (7/8): 16,8 / 19,9 / 28,2 % (C). Solo 16 % ligó plasmólisis con salida de agua, 32 % tras el curso (D).
- La opción «el agua va de menor a mayor concentración» es ambigua (¿de qué?). Escribir siempre «de sal» o «de partículas disueltas».

## 13. Equivalencias

- 9 g/L ÷ 58,44 g/mol = **0,154 mol/L** (cálculo; coincide con DailyMed).
- Coeficiente osmótico del NaCl a concentración fisiológica = **0,93**: https://www.zoology.ubc.ca/~biomania/tutorial/solut2014/pl01itbl.htm — **alta**.
- 2 × 0,154 × 0,93 = **0,286 osmol** (ideal: 0,308). Plasma: 270–310 mOsm (PMC3909971).
- Otras (cálculo): 0,2 mol/L = 11,7 g/L · 0,3 = 17,5 · 0,38 = 22,2 · 0,4 = 23,4.

---

## No abierto o no hallado

- Kramer y Myers: textos completos (solo resumen, comunicado y ensayo de Kramer).
- Odom y Barrow 1995 y Odom 1995: originales.
- Parpart et al. 1947 (PMC439273): el servicio de lectura llegó a su límite dos veces; dato de fragilidad tomado de otras fuentes.
- PubMed 8713172: límite del servicio de lectura, dos veces. PMID 20960016 en PMC (plasmólisis): límite y luego error.
- PubMed 19833611, NBK9928 y NBK9847: verificación contra robots; no se insistió.
- PNAS 2316396121 y la página de cdnsciencepub: no cargaron. OSTI 1767734: no cargó.
- Sinclair et al. 1995 (potencial osmótico en bulbos): solo la ficha, sin valores.
- Sin dato directo: sacarosa en plasmólisis incipiente de cebolla; b del protoplasto de cebolla; fracción de vacuola en cebolla; poro de la pared de cebolla.
