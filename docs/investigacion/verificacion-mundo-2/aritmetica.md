# Verificación 2 — Aritmética: 46 «En el mundo»

Fecha de revisión: 30 de noviembre de 2026. Autor: ChatGPT/Codex.

Base fija: [e1d91a7fb825f769741ea63425a792c2d60f12c9](https://github.com/Eltiokarma/Mesa-de-Estudios/tree/e1d91a7fb825f769741ea63425a792c2d60f12c9). Solo se publica este informe.

Cobertura: 8 unidades, **46 bloques inventariados; 8 ya auditados se omiten y 38 fichas se entregan aquí**. Resultado: **23 CONFIRMADO; 13 CORREGIR (7 medios y 6 leves); 2 NO SE ENCONTRÓ**. En cada bloque se contrastaron el hecho, su consecuencia y las cuentas de pregunta y explicación. Las fuentes secundarias, reproducciones y límites de acceso se identifican; «s. f.» significa fecha no determinada. Todas las consultas corresponden al 30-11-2026.

Fichas excluidas por el encargo anterior: cuatro-operaciones 2, 5 y 6; divisibilidad 6; mcd-y-mcm 2; numeros-primos-y-divisores 5; numeros-racionales 1 y 4. La búsqueda adicional sobre Vancouver se entregará en pendientes-1.md. No se repiten sus veredictos aquí.

## Correcciones prioritarias

| Gravedad | Unidad, idea | Cambio principal |
|---|---|---|
| media | cuatro-operaciones, 7 | No todo entero o producto de 16 cifras pierde exactitud en Excel. |
| media | divisibilidad, 1 | Acotar a H.264 y no afirmar que cada macrobloque se comprime independientemente. |
| media | magnitudes-proporcionales, 2 | La ley no fija todas las jornadas en 8 horas ni obliga a resolver plazos solo contratando. |
| media | magnitudes-proporcionales, 4 | Falta el total remunerativo de los demás trabajadores en la pregunta de utilidades. |
| media | mcd-y-mcm, 5 | Los calendarios ideales de MCM no son una secuencia real comprobada de imágenes HLS. |
| media | numeracion, 2 | El informe belga concluye causa probable; una potencia de dos sola no la demuestra. |
| media | numeros-racionales, 5 | El código sin salto se retrasa respecto al tiempo real. |
| leve | cuatro-operaciones, 3 | La receta del complemento debe conservar los ceros finales. |
| leve | divisibilidad, 3 | Divisibilidad por 9 es una pista; no una probabilidad cuantificada. |
| leve | mcd-y-mcm, 4 | Distinguir año gregoriano y año chino; el artículo de Capón anuncia una actividad. |
| leve | mcd-y-mcm, 6 | Rotular la duración del año y el ciclo iraní como aproximaciones apropiadas. |
| leve | numeros-primos-y-divisores, 6 | Precisar el número de cifras de la raíz: 300 cifras dan una raíz de 150. |
| leve | potenciacion-y-radicacion, 5 | Acotar la edición de Pokémon y documentar o retirar «el más común». |

## Fichas

### aritmetica.cuatro-operaciones, idea 1: Una llevada sin columna devolvió los GPS a 1999

- Lo que dice el texto: «Una llevada sin columna devolvió los GPS a 1999».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El contador legado tiene 10 bits y vuelve a cero tras 1024 semanas. El aviso federal de 2019 contempla expresamente un salto aparente a agosto de 1999 en receptores afectados. La suma de la pregunta es 1011111111₂+1=1100000000₂.
- Fuente consultada: GPS.gov, [GPS Week Number Rollover](https://www.gps.gov/news/gps-week-number-rollover), s. f.. Cita: «maximum value of 1,023 weeks».
- Fuente consultada: Departamento de Seguridad Nacional de Estados Unidos, [GPS Week Number Rollover, Federal Register 84](https://www.govinfo.gov/content/pkg/FR-2019-01-25/pdf/2019-00112.pdf), 25 de enero de 2019. Cita: «jumped backward in time by 1024 weeks».

### aritmetica.cuatro-operaciones, idea 3: El procesador de tu celular resta sumando

- Lo que dice el texto: «cada cifra se resta de 1, y la última que no es 0, de 2».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: El método y las dos cuentas son correctos. Completar la receta: se conservan los ceros finales; se resta de 2 la última cifra no nula y de 1 las anteriores. Sin esa precisión, aplicarla literalmente a 0010 podría cambiar el cero final. El complemento decimal de 1250 en cuatro posiciones es 8750.
- Fuente consultada: Bradley Kjell, Central Connecticut State University, [Subtraction in Two’s Complement](https://www.cs.ccsu.edu/~kjell/cs254/ch03/ch3_126.html), s. f.. Cita: «negate the number to be subtracted and then add».

### aritmetica.cuatro-operaciones, idea 4: La marina japonesa cifraba sus mensajes sumando sin llevar

- Lo que dice el texto: «La marina japonesa cifraba sus mensajes sumando sin llevar».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La suma sin llevadas es 12839 y la suma ordinaria, 112939. La descripción del cifrado aditivo y la lectura parcial de JN-25 es compatible con las fuentes. En una suma de enteros naturales, las unidades no reciben llevada de otra columna.
- Fuente consultada: Liza Mundy, [Any Man-Made Code Can Be Broken by a Woman, extracto de investigación histórica](https://www.newamerica.org/insights/any-man-made-code-can-be-broken-woman/), s. f.. Cita: «There was no carrying of digits».
- Fuente consultada: NSA, Center for Cryptologic History, [Water Shortage](https://www.nsa.gov/Press-Room/News-Highlights/Article/Article/2644092/water-shortage/), 4 de junio de 2021. Cita: «had solved enough of the Japanese enciphered code system».
- Nota: El hecho es histórico, pero incumple el criterio editorial de no usar guerra. El cambio de contexto debe registrarse como decisión editorial, no como falsedad de la aritmética. JN-25 también codificaba sílabas, frases y signos, no solo palabras.

### aritmetica.cuatro-operaciones, idea 7: Excel no guarda más de 15 cifras de un número

- Lo que dice el texto: «Cuando el producto sale de 16 cifras».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: El límite documentado es de precisión, no de cantidad de posiciones decimales del entero. No todo producto de 16 cifras se vuelve inexacto: 20 000 000×50 000 000=1 000 000 000 000 000 es exacto. Escribir «puede perder precisión» y conservar el ejemplo 99 999 999²=9 999 999 800 000 001. La pregunta de 9 por 7 cifras sí tiene respuesta 15 o 16; retirar la conclusión universal de su explicación.
- Fuente consultada: Microsoft, [Change formula recalculation, iteration, or precision in Excel](https://support.microsoft.com/en-us/excel/change-formula-recalculation-iteration-or-precision-in-excel), s. f.. Cita: «Excel stores and calculates with 15 significant digits of precision.».
- Nota: No confundir el tratamiento de una entrada de texto numérica con cada paso interno de una operación en coma flotante. Los identificadores largos deben almacenarse como texto.

### aritmetica.divisibilidad, idea 1: Los videos de 1080 líneas se guardan con 1088

- Lo que dice el texto: «comprime cada bloque por separado».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: Conservar el caso H.264 y las cuentas 1088=68×16 y 720=45×16, pero decir «organiza la imagen codificada en macrobloques», no que los comprime independientemente. La predicción usa bloques vecinos o imágenes de referencia. Acotar título y pregunta al caso progresivo presentado: no todos los formatos ni modalidades de video comparten ese relleno. Los 8 renglones se recortan mediante la señalización correspondiente.
- Fuente consultada: UIT-T, [H.264, edición de agosto de 2024, definición de macrobloque](https://www.itu.int/rec/dologin_pub.asp?id=T-REC-H.264-202408-I%21%21PDF-E&lang=e&type=items), agosto de 2024. Cita: «one 16x16 luma array».
- Fuente consultada: Iain E. Richardson / Vcodex, [H.264/AVC Intra Prediction](https://www.vcodex.com/h264avc-intra-prediction), s. f.. Cita: «based on previously encoded and reconstructed».
- Nota: La tabla de tamaños H.264 abierta incluye 1920×1088 para 1080 HD. La edición 2026 excedía el tamaño de descarga del lector; se consultó la edición 2024. Se abrió además el reporte directo de FFmpeg sobre señalización de recorte incorrecta.

### aritmetica.divisibilidad, idea 2: Una esquina girada sola deja el cubo sin solución

- Lo que dice el texto: «Una esquina girada sola deja el cubo sin solución».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La suma de orientaciones de esquinas se conserva módulo 3. Una esquina retorcida rompe la condición; tres retorcidas en el mismo sentido la restablecen si el cubo era legal antes y no se alteraron piezas ni aristas. La pregunta mantiene esas condiciones implícitas.
- Fuente consultada: Jamie Mulholland, Simon Fraser University, [The Fundamental Theorem of Cubology](https://www.sfu.ca/~jtmulhol/permutationpuzzles/puzzles-rc-cubology.html), s. f.. Cita: «remaining corners twisted in the same direction occur in threes».
- Nota: Definir el sentido de giro mirando cada esquina desde fuera y la convención de orientación. «Giran cuatro esquinas» describe su movimiento con la cara; no exige que las cuatro cambien su número de orientación.

### aritmetica.divisibilidad, idea 3: Un descuadre múltiplo de 9 delata dos cifras cambiadas

- Lo que dice el texto: «es probable que se haya anotado un monto».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: Cambiar «es probable» por «es una pista compatible con una transposición». La fuente no cuantifica probabilidades ni permite asegurar que sea la primera causa que se deba buscar. El texto ya reconoce que no es prueba. Las cuentas 630=9×70 y 1253−1235=18 son correctas.
- Fuente consultada: Steven Bragg, [Transposition error definition](https://www.accountingtools.com/articles/transposition-error), 13 de febrero de 2026. Cita: «especially when the difference is divisible by 9».

### aritmetica.divisibilidad, idea 4: Ocho barajadas perfectas devuelven la baraja a su orden

- Lo que dice el texto: «Ocho barajadas perfectas devuelven la baraja a su orden».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: Se describe específicamente el faro exterior: conserva la primera y la última carta. Para posiciones interiores, p pasa a 2p módulo 51; la posición 51 queda fija. 2⁸≡1 mod 51 y el ciclo de 1 tiene orden 8; tras nueve barajadas llega a 2.
- Fuente consultada: Persi Diaconis, Ronald Graham y William Kantor, [The Mathematics of Perfect Shuffles, Advances in Applied Mathematics 4, 175–196](https://pages.uoregon.edu/kantor/PAPERS/PerfectShuffles.pdf), 1983. Cita: «The out shuffle 0 leaves the original top card on top.».
- Nota: La afirmación no se extiende al faro interior. No hace falta enumerar otros órdenes para la pregunta.

### aritmetica.divisibilidad, idea 5: El ISBN de diez cifras descubre dos cifras cambiadas

- Lo que dice el texto: «El ISBN de diez cifras descubre dos cifras cambiadas».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El ISBN de diez posiciones usa módulo 11 y pesos 10 a 1; X representa 10. Una transposición de cifras distintas vecinas altera la suma en un valor no nulo módulo 11. 132 es múltiplo de 11 y, si el subtotal es 100, la cifra de control es X. La transición a trece posiciones fue el 1 de enero de 2007.
- Fuente consultada: Bureau of Indian Standards / ISO, [IS 8310:2006, adopción de ISO 2108, anexo F](https://law.resource.org/pub/in/bis/S07/is.8310.2006.pdf), 2006. Cita: «When the check digit calculates to 10, it is represented as an “X”.».
- Fuente consultada: Agencia Internacional del ISBN, [¿Qué es un ISBN?](https://www.isbn-international.org/es/content/que-es-un-isbn/10), s. f.. Cita: «hasta diciembre de 2006».
- Nota: Se leyó una reproducción del estándar. «Cada libro» debe entenderse como publicaciones a las que se asignó ISBN, no todos los libros existentes.

### aritmetica.magnitudes-proporcionales, idea 1: El piñón grande hace girar menos la rueda

- Lo que dice el texto: «El piñón grande hace girar menos la rueda».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: Con la transmisión engranada y sin deslizamiento, las vueltas de la rueda por vuelta del plato son dientes del plato/dientes del piñón: 44/11=4, 44/32=1,375 y 44/22=2. El modelo distingue correctamente esta relación cinemática del esfuerzo.
- Fuente consultada: Lemmy, Shop Press, [Prime numbers are the secret to prolonged gear life](https://shoppress-prod.azurewebsites.net/hunting-tooth-gearsets/), s. f.. Cita: «A gear ratio is simply the number of teeth».
- Nota: Fuente de contraste para engranajes y derivación independiente para cadena y piñón. «Eslabón» significa aquí un paso entre rodillos; un par de placas interior-exterior abarca dos pasos. No se aplica durante rueda libre.

### aritmetica.magnitudes-proporcionales, idea 2: La jornada de 8 horas decide cuántos obreros contratar

- Lo que dice el texto: «Con las horas de cada día fijas por ley».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: La ley fija un máximo ordinario y admite jornadas compensatorias, acumulativas y sobretiempo voluntario; no obliga a que todo día tenga exactamente 8 horas. Tampoco demuestra que contratar sea la única forma de acelerar una obra. Reformular como modelo: «si se mantienen jornadas de 8 horas, igual productividad individual y un trabajo divisible sin interferencias…». Entonces 10×8×24/(8×16)=15 obreros.
- Fuente consultada: Perú, Poder Ejecutivo; copia de la Gerencia Regional de Trabajo de Arequipa, [D. S. 007-2002-TR, artículos 1, 2 y 9](https://trabajoarequipa.gob.pe/uploads/documentos/3/5d5ff965d8163.pdf), 4 de julio de 2002. Cita: «Establecer jornadas compensatorias de trabajo».
- Fuente consultada: Perú, Poder Ejecutivo, [D. S. 007-2002-TR, artículo 9](https://trabajoarequipa.gob.pe/uploads/documentos/3/5d5ff965d8163.pdf), 4 de julio de 2002. Cita: «El trabajo en sobretiempo es voluntario».

### aritmetica.magnitudes-proporcionales, idea 3: Una joya de 18 quilates no es oro puro

- Lo que dice el texto: «Una joya de 18 quilates no es oro puro».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: 18/24=75 % de oro en masa; 8 g contienen 6 g de oro y 2 g de otros metales. La marca 750 expresa esa ley nominal. El ejemplo de 14 quilates da 12×14/24=7 g.
- Fuente consultada: World Gold Council, [Gold Jewellery: Colour, Carat & Purity](https://www.gold.org/about-gold/about-gold-jewellery), s. f.. Cita: «18 carat gold contains 75 per cent gold».
- Nota: Se trata de ley nominal, sin entrar en tolerancias de contraste ni en el quilate como unidad de masa de gemas.

### aritmetica.magnitudes-proporcionales, idea 4: Las utilidades se reparten por sueldo y por meses

- Lo que dice el texto: «la mitad que va según lo cobrado suma S/».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: Las dos mitades legales están bien, pero la pregunta omite las remuneraciones de los demás trabajadores de la empresa. Para que Carmen reciba 1800 de 3300 debe aclararse que ese importe es la porción que corresponde repartir entre Carmen y Luis, o dar la suma anual total de todos los beneficiarios. No presentar una empresa de dos trabajadores como sujeta sin más a esta obligación. Acotar al régimen aplicable, con rentas de tercera categoría, utilidades y más de 20 trabajadores; existen exclusiones.
- Fuente consultada: Perú, Poder Ejecutivo / El Peruano, [D. Leg. 892, artículo 2, texto actualizado](https://diariooficial.elperuano.pe/Normas/obtenerDocumento?idNorma=39), 1996; texto consolidado consultado el 30-11-2026. Cita: «entre la suma total de las remuneraciones de todos los trabajadores».
- Nota: Para Rosa y Pedro, el ejemplo de igualdad de su segunda porción sí es correcto bajo los mismos conceptos remunerativos computables. El sueldo mensual por meses es un modelo simplificado de la remuneración anual.

### aritmetica.mcd-y-mcm, idea 1: El 20:9 de tu celular sale del MCD

- Lo que dice el texto: «Samsung Galaxy A03».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: Samsung Perú confirma 720×1600 píxeles. MCD(1600,720)=80 y la razón apaisada es 20:9. Un video 1280×720 centrado sin recorte deja 320 píxeles horizontales, 160 a cada lado. MCD(2560,1440)=160 y la razón es 16:9.
- Fuente consultada: Samsung Perú, [Galaxy A03, especificaciones](https://www.samsung.com/pe/smartphones/galaxy-a/galaxy-a03-black-32gb-sm-a035mzkaltp/), s. f.. Cita: «720 x 1600 (HD+)».
- Nota: No se comprobó una caja física del producto; cambiar «la caja anuncia» por «su ficha técnica indica». Las bandas dependen del modo de ajuste; el ejemplo presupone conservar toda la imagen.

### aritmetica.mcd-y-mcm, idea 3: La corona de 41 dientes se gasta pareja

- Lo que dice el texto: «no comparten divisores».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El artículo de origen identifica 41 y 11 dientes para la relación 3,73 y explica la distribución de contactos. MCM(11,41)=451; un diente del piñón visita 41 dientes. Para 8 y 30, MCD=2 y visita 30/2=15. La propiedad reduce la concentración repetida del contacto, sin garantizar idéntico desgaste bajo toda condición.
- Fuente consultada: Lemmy, Shop Press, [Prime numbers are the secret to prolonged gear life](https://shoppress-prod.azurewebsites.net/hunting-tooth-gearsets/), s. f.. Cita: «3.73 gears also have 41 teeth».
- Nota: Escribir «favorece un desgaste repartido» si se quiere evitar que el título parezca garantía de mantenimiento. La igualdad MCM=MCD×producto de los cocientes vale en general; en el ejemplo MCD=1.

### aritmetica.mcd-y-mcm, idea 4: El calendario chino vuelve a empezar cada 60 años

- Lo que dice el texto: «Quien nació en».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: El ciclo de diez troncos y doce ramas tiene 60 combinaciones; 1984−4 es múltiplo de ambos, y 1966+60=2026. Precisar «quien nació durante el año chino del caballo de fuego iniciado en 1966»: el año lunar no empieza el 1 de enero. La nota de Andina anuncia actos en Capón para el 17 de febrero de 2026; por sí sola no certifica que se realizaron.
- Fuente consultada: Hong Kong Observatory, [Heavenly Stems and Earthly Branches](https://www.weather.gov.hk/en/gts/time/stemsandbranches.htm), s. f.. Cita: «Gan-Zhi sexagenary cycle».
- Fuente consultada: Agencia Andina; anuncio de la Sociedad Chung Shan, [Año Nuevo Chino 2026: actividades en Lima](https://andina.pe/agencia/noticia-ano-nuevo-chino-2026-actividades-daran-bienvenida-al-caballo-fuego-lima-1063267.aspx), febrero de 2026. Cita: «este martes 17 de febrero en la Calle Capón».
- Nota: El uso japonés de kanreki requiere una referencia adicional específica; el cálculo de 60 no depende de ese detalle cultural.

### aritmetica.mcd-y-mcm, idea 5: Dos satélites juntos fotografían tu chacra más seguido

- Lo que dice el texto: «Los dos pasan el mismo día cada».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: Separar períodos nominales y modelo aritmético de las fechas reales de adquisición sobre una chacra. La revisita depende de la latitud, el solapamiento de órbitas, la programación y las nubes. Para mantener las cuentas, declarar dos calendarios ideales con una toma cada 16 y 5 días y contar un intervalo semiabierto de 80 días: 5+16−1=20 fechas. Para períodos ideales de 8 y 5 días, 10+16−2=24. No atribuir esos promedios exactos al producto HLS ni llamarlo «dos satélites» cuando una de las misiones es una pareja.
- Fuente consultada: NASA Goddard / HLS, [Harmonized Landsat Sentinel-2](https://hls.gsfc.nasa.gov/), consulta del 30-11-2026. Cita: «global median repeat frequency».
- Nota: La NASA documenta HLS con Landsat 8/9 y Sentinel-2 A/B/C en 2025–2026. Una frecuencia global de HLS no prueba la secuencia exacta local. La disponibilidad de imagen útil tampoco equivale a una oportunidad de paso.

### aritmetica.mcd-y-mcm, idea 6: El juliano ponía un bisiesto de más cada 128 años

- Lo que dice el texto: «El año de las estaciones dura».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: Presentar 365 d 5 h 48 min 45 s como aproximación del año trópico medio. Con esa aproximación, 86400/20925=[4;7,1,3]=128/31: el modelo juliano intercala 32 días donde el modelo requiere 31. El convergente [4;7,1]=33/8 explica ocho bisiestos en 33 años. No convertir ese ciclo aritmético en una regla perpetua exacta del calendario iraní, basado en equinoccios; tampoco identificar año trópico medio y año entre equinoccios de marzo.
- Fuente consultada: M. Heydari-Malayeri, Observatorio de París, [A concise review of the Iranian calendar](https://arxiv.org/pdf/astro-ph/0409620), 21 de octubre de 2004. Cita: «based on precise astronomical observations».
- Nota: Los valores 128, 31, 33 y 8 se recalcularon. El desplazamiento histórico de diez días es distinto de afirmar que todos los equinoccios tienen un período fijo de 365,24219 días.

### aritmetica.numeracion, idea 1: La memoria del celular guarda cifras con niveles de carga

- Lo que dice el texto: «La memoria del celular guarda cifras con niveles de carga».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El documento Samsung distingue 16 estados en QLC y ocho en TLC y explica el menor margen entre niveles. Un estado entre 16 puede representar cuatro bits; un estado entre ocho, tres. La pregunta admite etiquetas 0 a 7.
- Fuente consultada: Samsung Electronics, [Samsung SSD 860 QVO White Paper](https://download.semiconductor.samsung.com/resources/white-paper/Samsung_SSD_860_QVO_White_paper.pdf), s. f.; documento del modelo 860 QVO. Cita: «voltage level (16 level)».
- Nota: La fuente corresponde a un SSD, no prueba que todo celular monte QLC. Rotular «otras memorias flash, como las QLC» evita esa inferencia. Los números 0 a 15 son etiquetas didácticas, no una especificación del orden real de los códigos eléctricos. La resistencia final de un dispositivo depende también del controlador y de la corrección de errores.

### aritmetica.numeracion, idea 2: Una cifra cambiada sumó 4096 votos en Bélgica

- Lo que dice el texto: «Un salto que es justo una potencia de 2 delata una cifra cambiada».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: Los peritos reportaron 4096 votos extra y consideraron muy probable una inversión de bit después de examinar el programa; no probaron la causa solamente porque la diferencia fuera 2¹². Sustituir el cierre categórico por «esa diferencia era compatible con el cambio de un bit». La cuarta posición desde la derecha vale 2³=8.
- Fuente consultada: Bélgica, Collège d’experts chargé du contrôle des systèmes de vote automatisés, [Rapport 3-7/1 / DOC 51 0001/2, §5.3.7](https://www.senate.be/www/?LANG=fr&MIval=%2Fpublications%2FviewPubDoc&TID=50332887), 5 de junio de 2003. Cita: «très probablement».
- Nota: Se encontró y abrió el informe original que el comentario del archivo daba por inaccesible. No añadir rayos cósmicos como causa demostrada.

### aritmetica.numeracion, idea 3: Los colores de una pantalla se escriben en base 16

- Lo que dice el texto: «Los colores de una pantalla se escriben en base 16».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La notación CSS #RRGGBB usa componentes sRGB de ocho bits: 00 a FF. 200=12×16+8 se escribe C8; 90=5×16+10, 5A. La comparación de seis frente a nueve posiciones corresponde a campos de ancho fijo.
- Fuente consultada: W3C, CSS Working Group, [CSS Color Module Level 4, §5.2](https://www.w3.org/TR/2026/CRD-css-color-4-20261007/), 7 de octubre de 2026. Cita: «The RGB Hexadecimal Notations: #RRGGBB».
- Nota: Acotar a «el selector RGB de ocho bits de este ejemplo» si se amplía el texto: no todos los espacios de color ni pantallas se describen por ese único formato.

### aritmetica.numeracion, idea 4: Los nudos de los quipus dicen su propia base

- Lo que dice el texto: «Los nudos de los quipus dicen su propia base».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: Locke describe grupos de hasta nueve nudos simples, posiciones decimales y cuerdas de totalización; la tabla incluye sumas comprobables. La pregunta de una cifra 5 excluye bases enteras menores o iguales a 5. La ecuación en base n es una reconstrucción didáctica de la app, no una fórmula textual de Locke.
- Fuente consultada: L. Leland Locke, [The Ancient Quipu, a Peruvian Knot Record, American Anthropologist 14, 325–332](https://en.wikisource.org/wiki/The_Ancient_Quipu%2C_a_Peruvian_Knot_Record), 1912. Cita: «Not more than nine single knots are found in one group».
- Nota: Se leyó la transcripción del artículo original y su tabla en Wikisource. El hallazgo se refiere a los ejemplares numéricos estudiados; no prueba que todos los quipus tuvieran exclusivamente función numérica.

### aritmetica.numeracion, idea 5: Gangnam Style pasó el tope del contador de YouTube

- Lo que dice el texto: «Gangnam Style pasó el tope del contador de YouTube».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El registro Guinness sitúa el hito en diciembre de 2014 y documenta el cambio del contador de 32 a 64 bits. Para enteros positivos con signo, los máximos son 2³¹−1 y 2⁶³−1; para 16 bits sin signo, 65535. «Más de nueve trillones» usa correctamente la escala larga española.
- Fuente consultada: Guinness World Records, [First YouTube video to require a 64-bit counter](https://www.guinnessworldrecords.com/world-records/381953-first-youtube-video-to-require-a-64-bit-counter), s. f.. Cita: «December 2014».
- Nota: Es fuente directa del récord, no documentación interna del almacenamiento de YouTube. No se recuperó el anuncio original de Google+. No copiar los ejemplos de 2 y 3 bits de la página Guinness: tienen errores; los límites aquí fueron recalculados.

### aritmetica.numeros-primos-y-divisores, idea 1: El mensaje de Arecibo cabe en un solo rectángulo

- Lo que dice el texto: «El mensaje de Arecibo cabe en un solo rectángulo».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: SETI documenta 1679 bits en 73 filas de 23 y la transmisión de 1974 hacia M13. 1679=23×73 tiene cuatro divisores positivos; 1693 es primo, comprobado por división entre los primos hasta 41. La imposibilidad de formar el dibujo se refiere a una retícula rectangular completa con más de una fila y columna, no a cualquier codificación de imágenes.
- Fuente consultada: SETI Institute, [Arecibo: The Arecibo Message](https://www.seti.org/research/seti-101/project-phoenix/arecibo/?nr_email_referer=1), s. f.. Cita: «1679 bits, arranged into 73 lines of 23 characters».
- Nota: El original de Icarus de 1975 se localizó, pero no pudo abrirse. La ficha SETI sí se leyó. «Pulsos» es una simplificación: los bits se transmitieron por cambios de frecuencia, no por presencia/ausencia de 1679 pulsos aislados.

### aritmetica.numeros-primos-y-divisores, idea 2: Una criba comprobó a Goldbach hasta cuatro trillones

- Lo que dice el texto: «Una criba comprobó a Goldbach hasta cuatro trillones».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El artículo original y su tabla 1 documentan la comprobación hasta 4×10¹⁸ en 2012 mediante una criba segmentada. √(4×10¹⁸)=2×10⁹. Para cribar hasta un millón bastan los primos no mayores que 1000. La comprobación finita no es una demostración de la conjetura para todos los pares.
- Fuente consultada: Tomás Oliveira e Silva, Siegfried Herzog y Silvio Pardi, [Empirical verification of the even Goldbach conjecture and computation of prime gaps up to 4·10¹⁸, Mathematics of Computation 83, 2033–2060](https://www.ams.org/mcom/2014-83-288/S0025-5718-2013-02787-1/S0025-5718-2013-02787-1.pdf), 2014; publicación electrónica de 2013. Cita: «Oliveira e Silva, Herzog, and Pardi (this paper)».
- Nota: La formulación actual de dos primos resume la correspondencia histórica Goldbach–Euler; no presentarla como cita literal de la primera carta.

### aritmetica.numeros-primos-y-divisores, idea 3: Doce quintas perfectas no cierran con siete octavas

- Lo que dice el texto: «Doce quintas perfectas no cierran con siete octavas».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El contraste se recalculó: (3/2)¹²/2⁷=531441/524288=1,013643…, unos 23,46 cents. En temperamento igual, la quinta tiene razón 2^(7/12), menor que 3/2 en unos 1,96 cents. Ninguna cantidad positiva de quintas puras coincide exactamente con una cantidad de octavas, por unicidad de factorización.
- Fuente consultada: Joe Wolfe / UNSW Physics, [Note names, MIDI numbers and frequencies](https://www.phys.unsw.edu.au/jw/notes.html), s. f.. Cita: «an octave comprises 12 equal semitones».
- Nota: La referencia concreta de CCRMA no quedó identificada. Se usa la explicación institucional de temperamento igual y una derivación explícita. «El piano» alude al modelo de temperamento igual; una afinación real también puede tener estiramiento por inarmonicidad. La audibilidad exacta depende de la tarea y el oyente.

### aritmetica.numeros-primos-y-divisores, idea 4: Platón eligió 5040 familias por sus muchos divisores

- Lo que dice el texto: «Platón cuenta 59 divisiones porque deja fuera al propio 5040».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El pasaje original propone 5040 propietarios y parcelas y destaca 59 divisiones, entre ellas las de 1 a 10. La cuenta moderna de divisores positivos da 60: (4+1)(2+1)(1+1)(1+1). La explicación que excluye al propio 5040 es una interpretación matemática coherente con esos 59, aunque el pasaje no explicita esa convención. Para 10080 el resultado es 72.
- Fuente consultada: Platón; traducción de R. G. Bury reproducida por Ad Fontes, [Leyes, V, 737e–738b](https://adfonteslibrary.org/work-plato-laws), siglo IV a. C.; traducción del siglo XX. Cita: «into no more than 59 sections».
- Nota: Rotular la exclusión de 5040 como explicación matemática del recuento, no como cita literal de Platón. Es una propuesta filosófica, no una ciudad realmente fundada. El criterio editorial aconseja centrar el ejemplo en parcelas y contribuciones.

### aritmetica.numeros-primos-y-divisores, idea 6: Así se reconoce un primo de 300 cifras

- Lo que dice el texto: «su raíz cuadrada todavía tiene más de 150».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: Si un entero tiene exactamente 300 cifras decimales, la parte entera de su raíz tiene 150, no más de 150. Si se quiere el ejemplo RSA de aproximadamente 309 cifras, explicitarlo: entonces puede haber 155 cifras. Las congruencias están bien: 2³⁴⁰≡1 y 3³⁴⁰≡56 módulo 341. Miller–Rabin es una prueba reforzada con condiciones adicionales, no solo repetir Fermat en varias bases.
- Fuente consultada: NIST, [FIPS 186-5, Digital Signature Standard, apéndice B.3](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf), 3 de febrero de 2023. Cita: «Miller-Rabin».
- Nota: La conclusión de la pregunta es correcta: un resto 5 contradice la condición necesaria para un primo impar. Mantener «candidato» cuando se describe una prueba probabilística.

### aritmetica.numeros-racionales, idea 2: La cartilla del oculista mide la vista con fracciones

- Lo que dice el texto: «La cartilla del oculista mide la vista con fracciones».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La tabla OMS clasifica la deficiencia de visión lejana mediante agudeza en el mejor ojo: peor que 6/12 inicia la categoría leve. 20/50=0,4<0,5; 20/30>0,5 y 20/70<0,5. Es válido comparar razones en las que numerador y denominador usan la misma unidad.
- Fuente consultada: Organización Mundial de la Salud, [World report on vision, tabla de clasificación, pp. 10–11](https://cdn.who.int/media/docs/default-source/documents/publications/world-vision-report-accessible.pdf), 2019. Cita: «Visual acuity in the better eye».
- Nota: Decir «agudeza visual de referencia 6/6», no salud ocular completa. 20 pies y 6 metros son distancias nominales de cartillas equivalentes, no una conversión exacta de unidades. La categoría de la persona exige la condición del mejor ojo ya indicada.

### aritmetica.numeros-racionales, idea 3: La parte del canon que llega a la universidad

- Lo que dice el texto: «La parte del canon que llega a la universidad».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El MEF confirma canon minero del 50 % del impuesto a la renta, reparto 10/25/40/25 y transferencia del 20 % de la parte regional a universidades nacionales. En este esquema, 1/2×1/4×1/5=1/40 y 1/2×2/5=1/5. La pregunta distingue correctamente el impuesto del canon.
- Fuente consultada: Ministerio de Economía y Finanzas del Perú, [Canon – Metodología de Distribución](https://www.mef.gob.pe/es/?Itemid=100694&id=2399&lang=es-ES&language=es-ES&option=com_content&view=article), s. f.. Cita: «deben transferir el 20% a las Universidades Nacionales de su jurisdicción».
- Nota: Es reparto de recursos según la normativa e índices aplicables, no garantía de que cada universidad reciba exactamente esa fracción del pago de una empresa individual. No confundir gobierno regional con todos los beneficiarios de la región.

### aritmetica.numeros-racionales, idea 5: El video de 29,97 cuadros por segundo es una fracción

- Lo que dice el texto: «para no adelantarse a la hora real».
- Veredicto: **CORREGIR (media)**.
- Lo correcto / contraste: El decimal y las fracciones son correctos: 30000/1001 y 24000/1001. Corregir la dirección del desfase: a 30000/1001 cuadros/s, un contador sin salto que interpreta 30 cuadros como un segundo se retrasa respecto al reloj. El modo drop-frame omite 00 y 01 cada minuto salvo los múltiplos de diez: 54×2=108 etiquetas por hora, sin eliminar imágenes. La diferencia física en una hora es aproximadamente 107,892 cuadros.
- Fuente consultada: Equipo FFmpeg, [FFmpeg Utilities Documentation, §2.5](https://ffmpeg.org/ffmpeg-utils.html), s. f.. Cita: «30000/1001».
- Fuente consultada: SMPTE, [ST 12-1:2014, Time and Control Code](https://pub.smpte.org/pub/st12-1/st0012-1-2014.pdf), 2014. Cita: «except minutes 00, 10, 20, 30, 40, and 50».
- Fuente consultada: MTC / Sistema Peruano de Información Jurídica, [Normas publicadas el 22 de septiembre de 2009, especificaciones de televisión](https://spij.minjus.gob.pe/Normas/textos/220909T.pdf), 22 de septiembre de 2009. Cita: «NTSC-M».
- Nota: El código de tiempo no elimina exactamente todo desfase por cualquier duración; es una compensación convencional muy próxima al reloj.

### aritmetica.numeros-racionales, idea 6: Un tercio de hora son 20 minutos justos

- Lo que dice el texto: «Un tercio de hora son 20 minutos justos».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: 1/3 de hora son 20 min; 1/9, 6 min 40 s; 1/8, 7 min 30 s; 1/7 requiere fracción de segundo periódica. La hora decimal revolucionaria dividía el día en 10×100×100 partes. La investigación histórica consultada documenta su fracaso y la ley de abril de 1795.
- Fuente consultada: Michael Dudzik, [The decimalisation of Republican time. The French Revolution which failed (1793–1795), Acta Polytechnica 64(3), 182–193](https://www.researchgate.net/publication/382211180_The_decimalisation_of_Republican_time_The_French_Revolution_which_failed_1793-1795), 9 de julio de 2024. Cita: «decimal (time) system».
- Nota: Se leyó el texto completo reproducido en ResearchGate; el visor del editor no entregó el PDF. Para un número finito de posiciones (minutos y segundos), el denominador reducido debe dividir 3600. No basta que sus factores primos pertenezcan a {2,3,5} si se limita a esas dos posiciones.

### aritmetica.potenciacion-y-radicacion, idea 1: El sudoku de 12 por lado usa cajas rectangulares

- Lo que dice el texto: «El sudoku de 12 por lado que publica The Times».
- Veredicto: **NO SE ENCONTRÓ**.
- Lo correcto / contraste: No se recuperó una página o ejemplar original de The Times que documente el Dodeka citado. Las búsquedas devolvieron Wikipedia, copias, blogs y una patente que reproduce la descripción; no son confirmación independiente del editor. La matemática sí es correcta: una región cuadrada de 12 celdas no existe en la retícula; 3×4=12, y un tablero de 36 admite regiones de 6×6.
- Fuente original: no localizada; no se inventa una cita.
- Nota: Mantener la cuenta como ejemplo genérico de sudoku de regiones rectangulares y retirar el nombre del diario hasta adjuntar su publicación. Se buscaron «Dodeka Sudoku», «The Times», «12×12» y «3×4» en ambos buscadores.

### aritmetica.potenciacion-y-radicacion, idea 2: Las computadoras descartan cuadrados mirando cómo termina el número

- Lo que dice el texto: «Las computadoras descartan cuadrados mirando cómo termina el número».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: El manual GMP especifica la primera prueba módulo 256 y 44 residuos cuadrados posibles. Se reprodujo el conteo: 256−44=212, es decir, 82,8125 % de clases descartadas. Superar el filtro no demuestra ser cuadrado; GMP hace más filtros y una comprobación de raíz.
- Fuente consultada: Torbjörn Granlund y equipo GMP, [GNU MP 6.2.1 manual, §15.5.3](https://gmplib.org/gmp-man-6.2.1.pdf), 14 de noviembre de 2020. Cita: «Only 44 different values occur for squares mod 256».
- Nota: El porcentaje describe clases residuales o entradas aproximadamente uniformes, no una garantía para cualquier conjunto deliberadamente seleccionado. Para continuar no existe obligación matemática de usar exclusivamente una raíz; aquí se describe el algoritmo de GMP.

### aritmetica.potenciacion-y-radicacion, idea 3: Las 49 estrellas cabían en un cuadrado; las 50, no

- Lo que dice el texto: «siete filas de siete».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La orden de 1959 y el archivo presidencial confirman 49 estrellas en siete filas de siete, escalonadas, y la sustitución por 50 en 1960. 49=7² y 64−50=14 justifican la pregunta de una distribución cuadrada completa.
- Fuente consultada: Eisenhower Presidential Library, [Design of the 49- and 50-Star Flags](https://www.eisenhowerlibrary.gov/research/online-documents/design-49-and-50-star-flags), s. f.. Cita: «seven staggered rows of seven stars».
- Fuente consultada: Dwight D. Eisenhower, [Executive Order 10798](https://www.eisenhowerlibrary.gov/sites/default/files/research/online-documents/flag/1959-01-03-executive-order.pdf), 3 de enero de 1959. Cita: «January 3, 1959».
- Nota: No dibujar la bandera real de 1959 como una retícula cuadrada regular: las filas estaban escalonadas y el cantón era rectangular. «Cabían en un cuadrado» es una posibilidad matemática, no la geometría histórica exacta ni la causa única de la elección del diseño.

### aritmetica.potenciacion-y-radicacion, idea 4: Todo el oro de la historia cabe en un cubo

- Lo que dice el texto: «a fines de 2025».
- Veredicto: **NO SE ENCONTRÓ**.
- Lo correcto / contraste: No se confirmó en un original fechado la cifra exacta 219891 t para cierre de 2025. La página actual del WGC fue actualizada en noviembre de 2026 y presenta cifras de distintas partes del texto que no deben mezclarse (222600 t en la introducción y 224200 t en el gráfico de cierre del tercer trimestre). No declarar falsa la cifra antigua por esa diferencia: falta su versión fechada. Condicionalmente, 219891/19,3=11393,316 m³, entre 22³=10648 y 23³=12167. La pregunta de 13000 m³ da 23 m y sobrante 833 m³.
- Fuente de contraste: World Gold Council, [How Much Gold Has Been Mined? / Above-ground stock](https://www.gold.org/goldhub/data/how-much-gold), 3 de noviembre de 2026. Cita: «This data is updated quarterly».
- Nota: Para publicar, adjuntar la tabla anual 2025 o usar una estimación redondeada con año y fuente estables. No sustituir automáticamente por un dato 2026. El cubo de unos 22,6 m es ilustrativo; no se realizó una fundición.

### aritmetica.potenciacion-y-radicacion, idea 5: En Pokémon, los últimos niveles cuestan cada vez más

- Lo que dice el texto: «el grupo de crecimiento más común».
- Veredicto: **CORREGIR (leve)**.
- Lo correcto / contraste: La fórmula n³ está documentada en una reconstrucción técnica de Pokémon Emerald y en tablas de jugadores, pero «el más común» necesita versión del juego, conjunto de especies y recuento. Retirarlo o documentarlo. Acotar a Pokémon de crecimiento medio rápido en una edición concreta; no todos los juegos de la franquicia usan idéntico sistema. 90³=729000, 100³=1000000 y los niveles nuevos son 91 a 100: diez. Los 271000 puntos alcanzan el umbral 64³, no 65³.
- Fuente consultada: Proyecto pret/pokeemerald, ingeniería inversa comunitaria, [src/data/pokemon/experience_tables.h](https://github.com/pret/pokeemerald/blob/master/src/data/pokemon/experience_tables.h), consulta del 30-11-2026. Cita: «#define EXP_MEDIUM_FAST(n) (CUBE(n))».
- Fuente consultada: Serebii, [Experience Points](https://www.serebii.net/games/exp.shtml), s. f.. Cita: «Medium Fast - (Current Level)^3».
- Nota: La reconstrucción es evidencia técnica accesible, no documentación oficial publicada por Nintendo o Game Freak. Los niveles parten de 1; «llega al nivel 64» no significa que haya ganado 64 niveles desde el nivel 1.

### aritmetica.potenciacion-y-radicacion, idea 6: Los números del lente de una cámara son raíces

- Lo que dice el texto: «Los números del lente de una cámara son raíces».
- Veredicto: **CONFIRMADO**.
- Lo correcto / contraste: La escala de pasos completos cambia la exposición por un factor aproximado de dos a tiempo e iluminación fijos. Los rótulos son redondeos de potencias de √2: 5,6²=31,36<32<32,49=5,7² y 11,3²=127,69<128<129,96=11,4². La pregunta y su respuesta son correctas.
- Fuente consultada: Nikon, [A Basic Look at the Basics of Exposure](https://www.nikonusa.com/learn-and-explore/c/tips-and-techniques/a-basic-look-at-the-basics-of-exposure), s. f.. Cita: «half as much, or twice as much, light».
- Nota: El número f es distancia focal dividida por diámetro de pupila de entrada; los pasos nominales no son una calibración exacta de transmisión óptica (número T). Esa precisión avanzada no invalida el modelo escolar.

