# C · Inventario de exámenes oficiales de admisión desde 2018

**Encargo 3 · Mesa de Estudios · Corte de consulta: 30 de noviembre de 2026.**

**Resultado:** se verificaron **seis compendios PDF oficiales de la UNI**, correspondientes a 2018-1, 2018-2, 2019-1, 2019-2, 2020-1 y 2021-1. Sus índices o secciones incluyen los enunciados y soluciones de las tres pruebas ordinarias. Se identificaron modalidades adicionales en algunos compendios. Un simulacro oficial se registra por separado. Para **UNA Puno**, una ficha bibliográfica oficial confirma cuatro exámenes de 2024-I en un libro impreso. Para **UNSA, UNSAAC y UNMSM**, no quedó confirmada una URL oficial pública de descarga de un cuestionario histórico completo en las rutas consultadas.

**Estado del informe: inventario verificado con vacíos.** No es un archivo exhaustivo de todos los procesos celebrados desde 2018. La ausencia de un enlace localizado no demuestra que el examen o su publicación no existan. La clasificación binaria de todos los PDF como texto nativo o imagen escaneada queda parcialmente pendiente; se informa lo que efectivamente recuperó el lector.

## CORREGIR antes de incorporar preguntas

| ID | Gravedad | Riesgo de clasificación | Tratamiento correcto |
|---|---|---|---|
| C01 | Grave | Atribuir a la universidad un solucionario elaborado por una academia porque el título lleva sus siglas. | Separar procedencia de las preguntas, autor de las soluciones y servidor que aloja la copia. Las fuentes no oficiales están en una sección propia. |
| C02 | Grave | Contar listas de ingresantes, claves aisladas, temarios o simulacros como pruebas completas de admisión. | Registrar el tipo documental y comprobar que contiene enunciados. El simulacro IEN no cuenta como examen celebrado de admisión. |
| C03 | Media | Fechar el examen por el año de una carpeta web, del libro o de la cabecera actual del portal. | Usar el periodo impreso en el documento. Los PDF UNI alojados en `/2022/11/` corresponden a varios procesos anteriores. El libro UNA publicado en 2026 reúne pruebas de 2024-I. |
| C04 | Media | Interpretar texto extraído por un lector como certificación de que todo el PDF tiene texto nativo seleccionable. | Distinguir extracción observada, posible OCR y revisión de la capa interna. No se ha certificado esta última. |
| C05 | Media | Convertir «no localizado» en «no publicado» o completar periodos por analogía. | Conservar los vacíos, las rutas consultadas y las restricciones de acceso. No inventar URLs ni modalidades. |
| C06 | Leve | Duplicar un mismo compendio como si cada modalidad tuviera un archivo diferente. | Los registros U01–U06 identifican seis archivos únicos; los anexos remiten a ellos. |

## 1. Método y campos

Se consultaron portales de admisión, centros preuniversitarios, bibliotecas institucionales y búsquedas restringidas a dominios oficiales. Para los PDF accesibles se comprobó el periodo, el índice o encabezamiento de las pruebas y la recuperación de texto. No se copiaron preguntas ni PDF al repositorio.

**Tipos documentales:** `E+S` = compendio con enunciados y soluciones; `E+K` = enunciados y claves sin desarrollo completo comprobado; `S impreso` = libro de soluciones identificado por catálogo, sin inspección del contenido íntegro; `simulacro` = práctica, separada del examen de admisión. «Prueba completa» en la tabla significa que el documento presenta la sección íntegra de esa prueba según su estructura editorial; no se hizo un cotejo de cada pregunta contra el cuadernillo entregado el día del examen.

**Formato observado:**

- **T\***: el lector web recupera texto de enunciados o soluciones; hay fórmulas, figuras o caracteres que no se conservan íntegramente. No certifica texto nativo en todas las páginas ni ausencia de OCR.
- **M?**: extracción desigual: se recuperan índice y soluciones, pero numerosas páginas de enunciados solo producen encabezados. Compatible con documento mixto o problemas de extracción; **escaneo no confirmado**.
- **NA**: no se obtuvo un PDF. No corresponde etiquetar como texto o escaneo una ficha HTML o un libro impreso.

La descarga binaria desde el entorno local falló por resolución de red (`ENOTFOUND`). El acceso del lector web sí permitió comprobar los PDF señalados. Por eso no se promete extracción automática fiel ni se presenta como realizada una inspección visual o de fuentes internas. Las verificaciones técnicas pendientes se enumeran al final.

## 2. UNI: seis compendios oficiales descargables

**Procedencia:** [Dirección de Admisión de la UNI, descargas](https://admision.uni.edu.pe/descargas/). Los enlaces de los títulos conducen a los PDF institucionales. La cabecera actual del portal y la fecha de alojamiento no cambian el periodo del examen.

En la tabla, **ordinario, tres pruebas** comprende: (1) Aptitud Académica y Humanidades; (2) Matemática; (3) Física y Química. Se conserva esta estructura de la UNI; no se le asignan áreas A–E propias de otras universidades. La cantidad de páginas es la del archivo PDF, incluida portada.

| ID | Universidad y periodo | Modalidad / área | ¿Cuestionario o solo soluciones? | URL oficial de descarga | PDF / formato |
|---|---|---|---|---|---|
| U01 | UNI 2018-1 | Ordinario, tres pruebas | **E+S**: enunciados con desarrollo; incluye anexos adicionales registrados abajo. | [solucionario2018.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2018.pdf) | 86 páginas · **T\*** |
| U02 | UNI 2018-2 | Ordinario, tres pruebas | **E+S**: primera prueba, Matemática, Física y Química. No se cuenta como verificada una prueba adicional solo porque la presentación la anuncie. | [solucionario20182.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20182.pdf) | 82 páginas · **T\*** |
| U03 | UNI 2019-1 | Ordinario, tres pruebas | **E+S**: índice separa enunciados y soluciones; los enunciados comienzan en las páginas impresas 5, 21 y 29. | [solucionario2019.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2019.pdf) | 74 páginas · **M?** |
| U04 | UNI 2019-2 | Ordinario, tres pruebas | **E+S**: enunciados desde páginas impresas 3, 19 y 26; soluciones desde 34, 42 y 55. | [solucionario20192.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20192.pdf) | 72 páginas · **T\*** |
| U05 | UNI 2020-1 | Ordinario, tres pruebas | **E+S**: enunciados desde páginas impresas 3, 23 y 30; soluciones desde 38, 46 y 58. | [solucionario2020.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2020.pdf) | 67 páginas · **M?** |
| U06 | UNI 2021-1 | Tres pruebas comunes del concurso de admisión | **E+S**: Aptitud Académica y Humanidades, Matemática, Física y Química; el índice distingue enunciados y desarrollo. No se infieren modalidades especiales. | [solucionario2021.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2021.pdf) | 56 páginas · **T\*** |

### Modalidades adicionales dentro de esos mismos archivos

| Registro | Periodo / modalidad | Qué se comprobó | Descarga y formato |
|---|---|---|---|
| U01-A | UNI 2018-1 · Aptitud Vocacional para Arquitectura | Anexo identificado por el índice y enunciados recuperados en la sección. No se certifica que cada tarea disponga de solución desarrollada. | Mismo [PDF U01](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2018.pdf) · **T\***, contenido fuertemente gráfico. |
| U01-T | UNI 2018-1 · Titulados o graduados y traslado externo | Anexo de Matemática Básica I y II, Cálculo Diferencial e Integral, identificado en índice y sección final. | Mismo [PDF U01](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2018.pdf) · **T\***; no archivo independiente. |
| U03-T | UNI 2019-1 · Traslado externo, titulados y graduados | Parte II: enunciados desde página impresa 65 y soluciones desde 71; cuatro componentes de matemática y cálculo. | Mismo [PDF U03](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario2019.pdf) · **M?** a nivel del archivo. |
| U04-T | UNI 2019-2 · Traslado externo, titulados y graduados | Sección final, páginas impresas 65–71: claves y enunciados de matemática. **E+K** como mínimo comprobado; no se afirma desarrollo de cada solución. | Mismo [PDF U04](https://admision.uni.edu.pe/wp-content/uploads/2022/11/solucionario20192.pdf) · **T\***. |

**U02 y Arquitectura:** la presentación del compendio 2018-2 anuncia cobertura de modalidades y Aptitud Vocacional. No se pudo delimitar inequívocamente esa prueba adicional con el texto recuperado. Queda como comprobación pendiente, sin crear otro examen completo confirmado.

**Documentos más recientes:** las [preguntas frecuentes de Admisión UNI](https://admision.uni.edu.pe/preguntas-frecuentes/) señalan acceso al solucionario del último examen mediante la cuenta del postulante después del pago del prospecto. No identifican allí el periodo concreto ni ofrecen una URL pública directa que se haya comprobado. Es **acceso condicionado**, no prueba de que los documentos posteriores a 2021 no existan. No se inició compra ni registro.

## 3. Material oficial de práctica: separado del inventario de admisión

| Universidad / rótulo | Modalidad y naturaleza | Contenido | URL oficial | Formato |
|---|---|---|---|---|
| UNI · IEN 2023 | **Simulacro de Ingreso Escolar Nacional** | Preguntas, respuestas y retroalimentación de una exportación de plataforma; no todas las respuestas incluyen desarrollo. No es un examen real de admisión confirmado. El archivo muestra una exportación del 29/11/2022, que no basta para fechar su aplicación. | [solucionario-simulacro-ien-2023.pdf](https://admision.uni.edu.pe/wp-content/uploads/2022/12/solucionario-simulacro-ien-2023.pdf) | 61 páginas · **T\***; símbolos y expresiones incompletos en extracción. |

El enlace procede también del portal oficial de descargas. Se conserva como recurso separado para no inflar el número de exámenes de admisión disponibles.

## 4. UNA Puno: cuatro exámenes confirmados en un libro oficial, sin PDF localizado

La [Biblioteca Central de la UNA Puno](https://biblioteca.unap.edu.pe/opac_css/index.php?id=120410&lvl=notice_display) cataloga *Solucionario de exámenes de admisión: exámenes de admisión 2024-I, examen general y examen CEPREUNA*, publicado por la Universidad Nacional del Altiplano en **2026**, ISBN **978-612-50-3940-8**. Lo identifica como **texto impreso** y enumera estos cuatro componentes:

| Universidad / periodo | Modalidad | Área | Tipo comprobado | URL oficial de descarga | Formato |
|---|---|---|---|---|---|
| UNA Puno 2024-I | CEPREUNA · primera etapa | No desglosada en la ficha | **S impreso**, existencia documental; integridad de cada prueba no cotejada | **No localizada**; [ficha oficial del libro](https://biblioteca.unap.edu.pe/opac_css/index.php?id=120410&lvl=notice_display) | **NA** |
| UNA Puno 2024-I | CEPREUNA · segunda etapa | No desglosada en la ficha | **S impreso**, mismo volumen | No localizada; misma ficha | **NA** |
| UNA Puno 2024-I | General · primera etapa | No desglosada en la ficha | **S impreso**, mismo volumen | No localizada; misma ficha | **NA** |
| UNA Puno 2024-I | General · segunda etapa | No desglosada en la ficha | **S impreso**, mismo volumen | No localizada; misma ficha | **NA** |

Esta ficha prueba la existencia del volumen y su contenido declarado. No permite afirmar que se dispone de los cuestionarios digitales ni atribuir una misma versión a todas las áreas.

## 5. Cobertura anual y vacíos

**NL** = no quedó localizada y comprobada una descarga oficial pública de un cuestionario de ese año en la consulta realizada. **NL no significa «no hubo examen» ni «no existe PDF».** Los años corresponden al rótulo del proceso, no necesariamente al año calendario de aplicación. Las entradas oficiales impresas y los simulacros están separados de los PDF de admisión.

| Periodo rotulado | UNA Puno | UNSA | UNSAAC | UNMSM | UNI |
|---|---|---|---|---|---|
| 2018 | NL | NL | NL | NL | **2018-1 y 2018-2**, U01–U02 |
| 2019 | NL | NL | NL | NL | **2019-1 y 2019-2**, U03–U04 |
| 2020 | NL | NL | NL | NL | **2020-1**, U05; otros procesos NL |
| 2021 | NL | NL | NL | NL | **2021-1**, U06; otros procesos NL |
| 2022 | NL | NL | NL | NL | NL |
| 2023 | NL | NL | NL | NL | NL para admisión; simulacro IEN separado |
| 2024 | **Libro oficial 2024-I**, cuatro componentes; PDF NL | NL | NL | NL | NL |
| 2025 | NL | NL | NL | NL | NL |
| 2026 | NL | NL | NL | NL | NL; «último examen» anunciado con acceso condicionado, periodo no identificado |

No se desagregan todas las modalidades de las celdas NL porque no se reconstruyó un calendario histórico completo de convocatorias. Hacerlo a partir de los periodos I/II de otra universidad produciría registros inventados.

### Rutas oficiales consultadas y motivo de exclusión

| Institución | Rutas oficiales | Resultado de la consulta |
|---|---|---|
| UNA Puno | [Admisión](https://admision.unap.edu.pe/), [CEPREUNA](https://cepreuna.edu.pe/), [documentos CEPREUNA](https://cepreuna.edu.pe/documentos), [General 2026-II, resultados](https://inscripciones.admision.unap.edu.pe/general-2026-II/resultados) | Se encontraron anuncios, documentos administrativos y resultados. La sección de documentos advierte una migración y no ofrece un banco histórico verificable de cuestionarios. No se cuentan las listas de ingresantes como exámenes. |
| UNSA | [Admisión](https://admision.unsa.edu.pe/), [CEPRUNSA](https://ceprunsa.unsa.edu.pe/), [simulador enlazado por Admisión](https://virtual.unsa.edu.pe/simulacro/examen/) | Portal con procesos y documentos de admisión; no quedó confirmado un PDF histórico completo. CEPRUNSA y el simulador tuvieron errores de acceso en esta consulta. El enlace a un simulador no equivale a una descarga de un examen previo. |
| UNSAAC | [Admisión](https://admision.unsaac.edu.pe/), [CEPRU](https://cepru.unsaac.edu.pe/), [resultados CEPRU](https://cepru.unsaac.edu.pe/resultados/), [temario CEPRU](https://cepru.unsaac.edu.pe/temario/) | Se localizaron anuncios, resultados de evaluaciones y temarios por áreas. Los resultados identifican procesos, pero no aportan sus cuestionarios. No se confirmó descarga de prueba completa. |
| UNMSM | [Oficina Central de Admisión](https://admision.unmsm.edu.pe/portal/), [CEPREUNMSM](https://cepre.unmsm.edu.pe/), [ciclos 2026](https://cepre.unmsm.edu.pe/ciclos-2026/) | El centro anuncia solucionarios de exámenes pasados entre los materiales de sus ciclos; no se obtuvo un catálogo público de PDF con periodos, áreas e integridad comprobados. El material anunciado dentro de un ciclo no se presenta aquí como descarga abierta. |

**Procesos rotulados 2027:** no deben excluirse automáticamente por su rótulo. La [información institucional de admisión UNMSM](https://www.unmsm.edu.pe/formacion-academica/admision) sitúa jornadas del proceso 2027-I en octubre de 2026. Se revisó como extensión al corte temporal, sin localizar una descarga oficial de sus cuestionarios. Los anuncios de aplicaciones posteriores al 30/11/2026 tampoco prueban que exista ya un examen celebrado.

## 6. Fuentes no oficiales: pistas separadas, sin sustituir la procedencia universitaria

Estos enlaces no acreditan publicación oficial ni se han cotejado pregunta por pregunta con originales institucionales. «Área» y «periodo» recogen lo anunciado por el editor o índice, con las reservas indicadas. No se descargaron sus preguntas al repositorio.

| Universidad / periodo anunciado | Área o modalidad anunciada | Fuente y enlace | Tipo / limitación |
|---|---|---|---|
| UNA Puno · 2019-II | Examen general; etiquetas de Ingeniería y Biomédicas | [Zedna Editorial](https://www.zednaeditorial.com/examen-general-una-puno-2019-ii-fase/) | Entrada de editorial independiente con imágenes y anuncio de descarga. El acceso devolvió 403: contenido íntegro, archivo final y clasificación texto/escaneo no verificados. |
| UNSA · 2023-I, 2023-II, 2024-I, 2024-II y 2025-I | Según sección de cada convocatoria | [Lumbreras, índice UNSA](https://www.elumbreras.com.pe/admision-unsa/) | Índice editorial con enlaces de solucionarios. Son soluciones de terceros; no se cuentan como PDF publicados por la UNSA. El detalle de áreas y la integridad de cada archivo requieren cotejo. |
| UNSA · 2022–2024 | Biomédicas, Ingenierías y Sociales | [Lumbreras, libro 2022–2024](https://www.tiendaelumbreras.com.pe/product/solucionario-admision-unsa-2022-2024-biomedicas-ingenierias-y-sociales) | Libro comercial anunciado por la editorial; no una descarga oficial abierta. La ficha comercial no certifica por sí sola todos los periodos o versiones internas. |
| UNSAAC · colección anunciada con pruebas de 2020–2024 | A y B, según rótulo del archivo | [Copia en Scribd](https://es.scribd.com/document/787314691/Examen-de-Admision-2020-2024-a-y-b) | Recopilación de usuario. El alcance temporal del título no se considera inventario verificado de cada prueba. Procedencia e integridad pendientes. |
| UNMSM · 2018-I/II hasta 2023-I/II, según índice | Áreas no verificadas para cada enlace | [Índice unmsmsolucionarios.com](https://unmsmsolucionarios.com/examenes/) | **No es dominio de la UNMSM.** La etiqueta del índice no demuestra que cada enlace sea un cuestionario ordinario completo en vez de otro material preuniversitario. |
| UNMSM · 2023–2024 | Ciencias de la Salud y Ciencias Básicas | [Lumbreras, libro de estas áreas](https://www.tiendaelumbreras.com.pe/product/solucionario-admision-unmsm-2023-2024-ciencias-de-la-salud-y-ciencias-basicas) | Solucionario comercial de tercero; no PDF oficial público. |
| UNMSM · 2023–2024 | Ingeniería; Ciencias Económicas y de la Gestión; Humanidades | [Lumbreras, libro de estas áreas](https://www.tiendaelumbreras.com.pe/product/solucionario-admision-unmsm-2023-2024-ingenieria-ciencias-economicas-y-de-la-gestion-humanidades) | Solucionario comercial de tercero; no PDF oficial público. |
| UNI · 2025-1, 2025-2, 2026-1 y 2026-2 | Aptitud Académica y Humanidades; Matemática; Física y Química | [Academia Pitágoras, solucionarios UNI](https://academia.pitagoras.edu.pe/solucionarios-uni/) | Página de academia con enlaces por prueba. Incluye también un simulacro, que debe mantenerse separado. No se verificó la correspondencia de cada destino con su rótulo; algunos enlaces del índice se repiten. |

Los resultados de búsqueda que prometen «descargar examen» pero conducen únicamente a listas de aprobados se descartaron. Tampoco se convierte una fotografía con logotipo en una fuente oficial por su apariencia.

## 7. Qué queda confirmado y qué falta verificar

| Estado | Entrega utilizable |
|---|---|
| Confirmado | Seis enlaces oficiales UNI a compendios de los periodos U01–U06, su extensión en páginas y su estructura de enunciados/soluciones. |
| Confirmado con alcance delimitado | Modalidades adicionales indicadas; simulacro IEN separado; existencia bibliográfica oficial del libro UNA con cuatro componentes de 2024-I. |
| No confirmado | Descarga oficial pública de cuestionarios históricos UNSA, UNSAAC y UNMSM; PDF del libro UNA; cobertura exhaustiva de convocatorias y áreas entre 2018 y el corte. |
| Verificación técnica pendiente | Abrir los binarios para distinguir texto nativo, OCR o imagen por página; comprobar especialmente enunciados de U03 y U05, figuras y símbolos; no depender de la extracción web para transcribir preguntas. |
| Verificación documental pendiente | Cotejar integridad de cada prueba y sus claves cuando se seleccione una pregunta; delimitar Arquitectura en U02 y el desarrollo de soluciones de U04-T. Los anexos de traslado y titulados requieren además comprobar pertinencia al temario escolar antes de usarlos. |

La entrega contiene exclusivamente este inventario y enlaces: **ningún cuestionario ni PDF se incorpora al repositorio**. Los vacíos quedan expresos para que una revisión posterior pueda continuarlos sin confundirlos con resultados negativos definitivos.

*Fin del informe C-examenes.*
