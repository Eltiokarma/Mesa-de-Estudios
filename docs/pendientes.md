# Pendientes y traspaso

Actualizado el 10 de diciembre de 2026. La siguiente sesión empieza aquí, después de `CLAUDE.md`: el estado más reciente, cómo arrancar y lo siguiente. Lo anterior está en `docs/pendientes-archivo.md`, con el índice al final de este archivo; no se lee entero, solo la sección que haga falta (búscala por su título).

Al cerrar una etapa, escribe su «Estado al…» arriba y mueve el anterior al principio de `docs/pendientes-archivo.md`, para que este archivo siga corto.

## Estado al 3 dic: Etapa 14 cerrada y pausa para revisar las 14 etapas

Desde la Etapa 10, cada unidad sigue el método delegado (`docs/metodo/unidad/`):
1. el constructor (`etapa-delegada.md`);
2. el auditor (`cierre-delegado.md`);
3. un lector en frío que solo ve capturas (`lector-delegado.md`);
4. el auditor aplica lo que marcó el lector;
5. se integra con la suite entera en verde.

Las lecciones que se repetían están en `docs/metodo/unidad/lecciones-e10-e11.md`. Las propuestas de cada etapa están en `docs/etapaN/propuesta-*.md`; los informes de cada unidad, en `rutinas/auditoria/` y `rutinas/frio/`.

- **Hecho:** 98 de 158 unidades con `calidad: 2`. App v322.
  - **Etapa 13:** temperatura y calor, ecuaciones trigonométricas, magnitudes proporcionales, sistemas de ecuaciones, soluciones, elementos recreativos, longitud y áreas circulares, y resumen y síntesis.
  - **Etapa 14:** tanto por ciento, cinética química, termodinámica, identidades fundamentales, matrices y determinantes, cronometría y calendarios, razonamiento con figuras, e inferencias.
- **Pausa (Gerson, 3 dic):** antes de seguir con las etapas que faltan, revisión minuciosa de las animaciones, del contenido y de cómo salieron las 14 etapas, para sacar aprendizaje y avanzar después con menos revisión. El índice para esa revisión es `docs/revision-14-etapas.md`: unidades por etapa con sus informes, decisiones pendientes de Gerson, temas que se repiten y pendientes de la app.
- **Siguiente, después de la revisión:**
  1. Aplicar lo que salga de la revisión al método (`docs/metodo/unidad/`) y al validador. Los auditores propusieron reglas nuevas: fugas en palabras, «\*\*» crudo, numeración de tarjetas y otras, listadas en el índice.
  2. Los pendientes de la app que no son de una unidad (en el índice).
  3. Etapa 15 con las 60 unidades que faltan.

## Al 10 dic: etapas 15, 16 y 17 cerradas

Las tres etapas se terminaron en paralelo, una sesión por etapa, con el mismo método, y se integraron a `main` con la suite entera en verde (16 220 pruebas). App v328. **122 de 158 unidades con `calidad: 2`** (120 con la línea `calidad: 2,` más gravitación e impulso y choques).

- **Etapa 15:** programación lineal, interés y descuento, electrostática, simetría, equilibrio químico, frecuencia de sucesos, compatibilidad y arcos compuestos. Pendientes para Gerson: `docs/etapa15/decisiones.md` («Tercer tramo»).
- **Etapa 16:** números complejos, mezclas y aleaciones, corriente y circuitos, rectas y planos en el espacio, ácidos y bases, tablas gráficos y suficiencia, extrapolación, y ángulo doble, mitad y triple. Pendientes: `docs/etapa16/decisiones.md` («Segundo tramo»).
- **Etapa 17:** lógica y conjuntos, lógica proposicional, magnetismo, poliedros, electroquímica, diagramas de flujo, textos discontinuos y transformaciones trigonométricas. Pendientes: `docs/etapa17/decisiones.md`. Ojo: los «En el mundo» de las 8 no tienen fuente primaria (la red no abría esos sitios); notación «;»/P(x) frente a «,»/p(x) entre las dos de lógica; decidir si verbal tiene prueba del curso.
- **Regla nueva del validador** (`nucleo/teoria.js`, prueba `nucleo/teoria-regla-texto.test.js`): `regla.texto` y `regla.condicion` deben ser texto plano en toda unidad; las letras van en `regla.ecuacion`. Salió porque Corriente y circuitos mostraba «[object Object]».
- **Lección de integración en paralelo:** los JSON de `catalogo/pruebas/` chocan en git al juntar etapas; se resuelven por estructura y los bloques de avance y verificador se reinsertan con `herramientas/integracion/` sobre la versión de `main`.
- **Pendiente de la app:** «mol/L» se parte cuando «mol» es término del glosario.
- **Siguiente:** la revisión de Gerson (`docs/revision-14-etapas.md`, más las decisiones de las etapas 15 a 17) y la Etapa 18 (filas en `docs/investigacion/etapas-17-20/`).

## Al 22 dic, noche: «Juega» y «Mira» con el banco de trabajo, en `main` (app v333)

Gerson dio el visto bueno a integrar la segunda etapa de la pantalla. «Juega» y «Mira» de cada idea usan el banco del laboratorio (847 de 847 ideas pasan el barrido, salvo «Mira» de Tangente del ángulo doble en 360×780); Lápiz y papel va en bloques y se arreglaron la cabecera y la píldora en celular. Suite entera en verde sobre `13d7e93`, ya con la Mesa 8 de `main` (17 292 pruebas, en tres trozos); barrido de control en 1366×768 y 360×780: laboratorio 828 de 828, «Juega» 847 de 847, «Mira» 847 y 846. Molde y números: `docs/laboratorio.md`. Gerson eligió el 24 dic entre las ocho propuestas de las otras pestañas (`docs/pantallas.md`): todas menos la 2.

## Al 24 dic: las otras pantallas (v350), en `main`

- **Hecho:** siete de las ocho propuestas de `docs/pantallas.md` (Gerson: «Todas menos la 2»), con medidas de antes y después ahí mismo. Auditoría: `rutinas/auditoria/pantallas-24-dic.md`.
- **Para quien escribe ejemplos:** la solución va plegada, así que el dibujo no puede traer escrita la respuesta; lo que se pide lleva «?».
- **Pruebas:** suite completa 19 682 pasan, 0 fallan; barridos en 1366×768 y 360×780 sin diferencias con la v349.
- **Seis dibujos corregidos (v353, Gerson, 24 dic):** ángulo trigonométrico, «Minutos y decimales» 2 y 5; ondas, longitud de onda 3 y estacionarias 2; funciones trigonométricas, amplitud y período 12; caída libre 10. Daban o insinuaban la respuesta con la solución plegada. Opciones nuevas para casos así: `sinMinutos` (`trig-medida`) e `y.sinNumeros` (`trig-fn`). De 81 607 dibujos comparados con la v350 solo cambian esos seis.
- **Dieciséis dibujos de la etapa 20 corregidos (v356, Gerson, 24 dic):** tres de ruedas y trece de transformaciones de figuras. Lista y motivos en `docs/pantallas.md`. En «Ahora tú» y «Así se resuelve» de «engranajes», el dibujo todavía deja contar los dientes de B cuando se preguntan.
- **Detalles que ya estaban y siguen:** la lista de mesas del laboratorio no se cierra al salir con Tab; una unidad sin ejemplos se queda en «Abriendo la teoría…» si se entra a mano a `/teoria/ejemplos`.
- **Sin comprobar:** teléfono físico, impresora real y alumnos.

## Al 23 dic, noche: coordenadas polares y complejos con `calidad: 2` (v349), en `main`

- Auditada por Fable y leída en frío. Decisiones en `docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md`.
- **Sin cerrar:** el «Juega» de «Multiplicar» sigue apretado cerca del origen; tres dibujos de prueba no se reconocen (robot, motor de impresora y helicóptero).
- **Sin construir:** cónicas en polares, y distancia y área en polares.

## Al 23 dic, noche: recursos naturales, y traslados y puntos cardinales, con `calidad: 2` (v348), en `main`

- Auditadas por Fable y leídas en frío; informes en `rutinas/auditoria/` y `rutinas/frio/`, decisiones en `docs/tanda-b3/`.
- **Sin cerrar:** en celular de 360 px, el primer control del «Juega» queda bajo la primera pantalla en las tres ideas de traslados y en dos de las cuatro de recursos naturales. No depende del texto de la misión: es el reparto de `banco()` en `app/teoria.js`.
- **Traslados, sin construir:** trasvases, cruces de río y rumbos oblicuos.
- **Práctica de Funciones:** `funciones-dominio-rango` da a cada unidad solo sus tipos (`TIPOS_POR_UNIDAD`).

## Al 23 dic: tanda B3, tres unidades más con `calidad: 2` (v342), en `main`

- **Listas:** recta en el plano, ondas electromagnéticas, y ambiente y química aplicada. Auditadas y leídas en frío; informes en `rutinas/auditoria/` y `rutinas/frio/`, propuestas con sus decisiones en `docs/tanda-b3/`.
- **Biomoléculas y productos naturales:** en `main` desde la v347 con `calidad: 2`, tras auditoría y lector en frío de la cuenta A (23 dic). Ampliada en la v354 (24 dic) con dos ideas nuevas (estructura de proteínas y ácidos nucleicos), y aldosas, cetosas y saponificación dentro de las ideas 1 y 2. Queda para Gerson: los ácidos nucleicos no figuran en los temarios de Química del repo; el motor de su práctica escribe los miles pegados («1338 u»).
- **Gasto por unidad:** construirla cuesta cerca de 20 USD a precio de lista, y auditarla con Fable, entre 25 y 34; el contador de la sesión marca cerca del 60 % de eso.

## Al 23 dic: detalles de pantalla (v338) y ocho unidades más con `calidad: 2` (v340), en `main`

Las dos cosas las auditó alguien que no las construyó.

- **Detalles de pantalla (v338):** en celular, la letra de los dibujos del laboratorio, «Juega» y «Mira» se agranda y la pregunta ya no queda tapada. Informe: `rutinas/auditoria/pantalla-cuatro-detalles.md`. Precio aceptado por Gerson: en 12 mesas y 3 «Juega» el primer control queda más abajo.
- **Ocho unidades:** funciones, estadística, hidrocarburos, exponenciales y logaritmos, análisis combinatorio, geometría analítica, funciones orgánicas y física moderna. Decisiones: `docs/tanda-b1/decisiones.md` y `docs/tanda-b2/decisiones.md`.
- **Casos guardados:** si una unidad rehecha conserva el id de un «Juega» pero cambia sus controles, se agrega una fila a `JUEGOS_CAMBIADOS` (`nucleo/avance.js`) y su caso a `nucleo/juegos-cambiados.test.js`. Sin eso, lo guardado abre con otro valor o no se ve (`rutinas/auditoria/casos-guardados-juegos.md`).

## Al 23 dic: Mesas 1 a 6 revisadas, en `main` (app v337)

Publicadas el 23 dic por delegación de Gerson (se publica sin su visto bueno si lo auditó otro, la suite y los barridos no salen peor que en `main`, nadie pierde lo guardado y entra una integración a la vez). Sobre `main` v336: suite 17 915 en verde; barrido de laboratorio 832 de 832 mesas, «Juega» 847 de 847 ideas y «Mira» 847 de 847 salvo la excepción que ya tenía `main` (Tangente del ángulo doble a 360 px).

- **Qué es:** la revisión de las 34 mesas 3D de `integracion/mesas-1-a-6`, jugadas una por una en la app real (celular y computadora, claro y oscuro, giradas) con `herramientas/revision/jugar.js`. Informes por curso en `herramientas/revision/informes-mesas-1-a-6/`. La rama trae el `main` del 22 dic (Mesa 7, Mesa 8 y «Juega» y «Mira», v333) y sube la app a v337 (23 dic: trae también «Ver el camino», los casos guardados y Práctica y simulacro, v336).
- **Veredicto:** van las 34 (ninguna «no va»). Seis iban tal cual; el resto llevó mejoras, ya aplicadas y vueltas a jugar.
- **Regla 3 (criterio de la Mesa 7):** ya no abren con el caso de una Predice ni escriben su regla: el patio (37°), los osciladores, «Red o moléculas» (diamante), el taller de ruedas (9 y 6 cm), el torno (reto 4), la sierra (reto 5), «Corta las esquinas» (tetraedro) y «Pilas en el banco» (Zn–Ag pasó a Zn–Ni, 0,51 V).
- **Motores con el mismo nombre:** el de química pasó a `nucleo/disoluciones3d.js` (`Disoluciones3D`); `nucleo/soluciones3d.js` sigue siendo el de trigonometría (Mesa 8).
- **Casos guardados de la mesa que salió:** «La caja que se estira» (`caja-que-crece`) ya no está; sus casos pasan a «La caja que gira», que se amplió a 4 × 3 × 2 para no recortar ninguna caja (`mesaCajaRutasRM` en `nucleo/avance.js`, con su prueba). Los retos no se pasan.
- **Orden de entrada a `main` (acordado con la otra cuenta):** «Ver el camino», los casos guardados, Mesas 1 a 6 y al final la tabla periódica. Al juntar: suite completa y `herramientas/laboratorio/barrer.js` con `--que` laboratorio, juega y mira (22 dic, sobre v334: 832 de 832 mesas y 847 de 847 ideas pasan).
- **Sin resolver, marcado:** la afinidad electrónica del galio sigue en 41 kJ/mol (CRC 2014); el artículo de la medida nueva no se pudo abrir desde la sesión.
- **Por decidir (Gerson, en la Mesa de revisión):** mesas cuyo corazón coincide con una Predice (magnetismo, inducción, maqueta de tendencias, óptica idea 4, vectores idea 4, torno idea 4, sierra ideas 1 y 6): cambiar la Predice o aceptar. Candidatas a pasar a 2D: tablero de focos, mesa de aire, reloj de pared, noria y «La barrera» de choques.
- **Predice cambiadas (23 dic, app v345):** donde la mesa mostraba la respuesta se cambió la pregunta, no la mesa: magnetismo (ideas 2, 4 y 6), vectores (idea 4), propiedades periódicas (idea 1), cortes y pesadas (ideas 1 y 6) y el reto 5 del sector. Quedan fuera inducción, óptica y sólidos de revolución, que se rehacen en otra sesión. Las mesas siguen mostrando la regla general; la Predice pide aplicarla a un caso que ninguna muestra. `integracion/mesas-1-a-6` no se reescribe (de ella parte `historia/tabla-periodica`).

## Al 22 dic: las 34 mesas 3D de Mesa 1 a Mesa 6, juntas (rama `integracion/mesas-1-a-6`; la revisó la rama de arriba)

- **Hecho:** las 34 ramas aprobadas (`mesa1/`, `mesa2/`, `mesa3/`, `mesa5/` y `mesa6/`) mezcladas sobre el `main` del 22 dic, con la pantalla nueva del laboratorio. App v331. Entran 33 mesas nuevas (electroquímica trae dos) y crecen «El prisma que se corta» y la mesa del sector; sale `caja-que-crece` (visto bueno de Gerson en la mesa de revisión).
- **Un solo arrastre 3D:** `manijas` y el evento `kit3d:arrastra` (`docs/3d.md` §2; prueba `nucleo/kit/vivo3d-arrastre.test.js`). Las ramas traían cuatro variantes.
- **Cambios pedidos:** la sombra de «La varilla y el diedro» ya no va en verde; A×B va en violeta en «Flechas en el espacio»; electroquímica se partió en «Pilas en el banco» y «Cubas en el banco» (vuelve a revisión); las columnas de la tabla periódica ya no van en verde.
- **Datos periódicos:** `docs/investigacion/cotejo-datos-periodicos.md`. Los artículos originales no se pudieron abrir; se cotejó con compilaciones. Queda marcado lo que no se resolvió.
- **Moneda falsa (Gerson, 22 dic: «iguala a la teoría»):** en «La sierra y la balanza» ahora pesa más. La escena vieja `plantillas/cortes-pesadas/index.html` y su papel siguen con una más liviana, dicho en su enunciado.
- **Por decidir (Gerson):** la afinidad electrónica del galio, 41 kJ/mol (la que está, CRC 2014) o 29 (dato más nuevo, sin fuente original abierta).
- **Para integrar:** mezclar la rama en `main` después del visto bueno. `main` se publica solo en Vercel.

## Al 22 dic: «Ver el camino», 35 unidades con práctica de reconocimiento (revisado; espera el visto bueno de Gerson)

Pedido de Gerson: practicar, a fuerza de repetir, qué recta trazar, qué figura está escondida y qué teorema o identidad usar. La guía es `docs/ver-el-camino.md`. Se hizo en `claude/quirky-goodall-768ko6`; la versión revisada y unida con `main` está en `claude/dreamy-goodall-72527n`.

- **Hecho:** familias de casos en 35 unidades: 14 de geometría plana, 14 de trigonometría y 7 de polinomios en álgebra. Cada familia genera casos distintos, y el validador comprueba el resultado con otro cálculo.
- **Se entra** desde los Ejercicios de la unidad; en la página del curso hay una mezcla de las unidades que el alumno ya empezó.
- **Revisión (22 dic):** seis revisores independientes. Se corrigieron 14 familias donde una opción marcada como falsa valía lo mismo que la correcta, el botón de confirmar que quedaba tapado en el celular y lo demás que está en las tarjetas `vc-*` (ronda 21). El validador ahora rechaza esos casos.
- **No va a `main` sin el visto bueno de Gerson.** Regla del 22 dic: cada cuenta trabaja lo suyo; al publicar se usa la versión libre que siga a la v333 de «Juega» y «Mira».
- **Por decidir (Gerson):** si el «Mira» (un ejemplo resuelto que se pasa con un botón) cumple la Regla 3 o pide una excepción escrita en `CLAUDE.md`.
- **Sin comprobar:** en un celular real y con alumnos.
- **Fuera:** las cuatro unidades de sólidos, porque el pedido fue el plano, y las que no tienen nada que reconocer. Tampoco hay familia de Stewart ni de Ptolomeo.

## Al 22 dic: Mesa 8, 22 mesas 3D nuevas (en `main`, app v332)

- **Hecho:** 22 unidades que no tenían 3D. Las otras 34 sin 3D se quedan en 2D, con su motivo (`docs/mesa-8.md`; el encargo para los agentes, en `docs/metodo/mesa-8.md`; las capturas se sacan con `herramientas/mesa-8/`).
- **Revisadas y mejoradas** una por una antes de entrar; la decisión y las mejoras de cada una están en su tarjeta `m8-*` (ronda 20). Las ramas `mesa8/*` se conservan.
- **Pendiente de la cáscara:** en las unidades que estrenan laboratorio, los casos guardados antes quedan bajo un id viejo (`app/teoria.js`, «como lo dejaste»).

## Al 22 dic: publicadas las 52 mesas de la Mesa 7 y la pantalla nueva del laboratorio

- **En `main` (visto bueno de Gerson, 22 dic; app v331):** la pantalla nueva del laboratorio, las 52 mesas de la Mesa 7 con las correcciones de la auditoría (primero 28 y luego las otras 24) y la muestra 2D de MRU.
- **Fuera de `main`:** «Juega» y «Mira» con el mismo banco de trabajo y los arreglos chicos de otras pantallas. Están en la rama `claude/admiring-pascal-iy5wnz`, con la suite y el barrido en verde, y esperan el visto bueno de Gerson.
- **Decisiones abiertas:** `docs/auditoria-laboratorio.md`, sección 11.

## Al 22 dic: auditoría del laboratorio (ya en `main`)

- **Hecho:** las 52 mesas 3D de la Mesa 7 auditadas en el navegador (16 piden 3D, 16 piden 2D y 20 tienen casos de las dos clases), 57 problemas corregidos con un commit por unidad, un barrido ligero de las otras 782 mesas y la muestra 2D de MRU, «La pista y su gráfica», junto a la 3D. Todo está en `docs/auditoria-laboratorio.md`.
- **Para Gerson:** las nueve preguntas abiertas, las mesas que dejan ver una Predice (Regla 3) y el orden propuesto para pasar mesas a 2D (secciones 2, 4 y 7 de ese documento).
- **22 dic, tarde:** Gerson aprobó publicar las 28 listas y corregir las otras 24; ya están corregidas en la rama (sección 11 del documento: qué cambió, qué queda y siete decisiones para Gerson). Suite entera en verde (16 994 pruebas).
- **Siguiente:** las siete decisiones de la sección 11 y, con el visto bueno de la muestra de MRU, pasar mesas a 2D en el orden de la sección 7.

## Al 22 dic: pantalla del laboratorio rehecha (ya en `main`)

Gerson pidió rehacer la pestaña «Laboratorio» de la teoría: en computadora el dibujo se iba de la pantalla al mover los controles. Ahora es un banco de trabajo (dibujo y lectura fijos, barra de mesa, un solo botón principal, controles que no actúan apagados). El molde, la auditoría con sus números, lo que falta y la lista de fallas de las otras pestañas están en `docs/laboratorio.md`. App v330 en esa rama. Espera el visto bueno de Gerson para integrarse. Siguiente, cuando lo dé: llevar el mismo molde a «Juega» y «Mira» de cada idea, que tienen la misma falla.

## Al 22 dic: auditoría de las respuestas (Práctica y simulacro), sin tocar la app

- **Hecho:** `docs/auditoria-respuestas.md` (rama `claude/magical-meitner-qk1fki`): lo que ve el alumno al responder en Práctica y el resultado del simulacro, en cinco unidades, computadora y celular, con capturas en `docs/auditoria-respuestas/`. Herramienta: `herramientas/laboratorio/recorrer-respuestas.js`.
- **Lo más grave:** «Otro problema» abre el problema nuevo a media página; en las prácticas con figura y alternativas la explicación queda tapada; el simulacro dice «sin pistas» y muestra la fórmula en «Datos»; el simulacro de Estática pregunta dinámica y gravitación (`dinamica-fuerzas` no filtra por unidad).
- **Arreglado en la misma rama (visto bueno de Gerson; app v335, sin subir a `main` hasta que él avise):** esas cinco fallas. `nucleo/datos-problema.js` separa las fórmulas del recuadro «Datos»: en el simulacro no salen hasta la corrección (decisión de Gerson) y en la práctica van plegadas con las reglas del tema; los datos del caso y las convenciones quedan a la vista. `dinamica-fuerzas` reparte sus tipos por unidad. Detalle y medidas en el informe, «Arreglado después».
- **Siguiente:** revisar los otros 17 generadores inscritos en varias unidades; que cada generador marque sus renglones de «Datos» (dato, convención o ayuda), para ocultar también las reglas dichas con palabras en el simulacro; las fallas medias del informe; y las propuestas 1 y 3 de `docs/pantallas.md`, que sigue fuera de `main`.

## Cómo arrancar una sesión nueva

```bash
npm run test:corto
```

Deben pasar todas (unas 12 520 al 20 nov; tarda unos 8 minutos). Son las mismas de `npm test`, pero solo imprime las fallas y los totales. Las reglas de lectura medida (qué archivos y carpetas no se leen enteros) están en `CLAUDE.md`, «Cómo se trabaja». El servidor tiene las suyas: `cd servidor && pip install -r requirements.txt -r requirements-dev.txt && python -m pytest -q` (83).

```bash
npm run dev
```

Abre la app en <http://localhost:4173/app/> y el Gantt editable en <http://localhost:4173/gestion/>.

```bash
bash fuentes/descargar.sh
```

Baja los PDF de Google Drive (simulacros y temarios de San Marcos), que no se versionan. Solo hace falta para clasificar preguntas.

Si hay que hacer OCR, instala tesseract en español: `apt-get install -y tesseract-ocr tesseract-ocr-spa poppler-utils`. Luego usa `herramientas/ocr_pdf.sh`.

- **Si el servidor local muere:** se reinicia con `node herramientas/servidor.js`. También hay que reiniciarlo después de cambiar `herramientas/construir-catalogo.js`, porque guarda el módulo en memoria.
- **Para verificar a mano:** Playwright y Chromium ya vienen instalados en el entorno en la nube (`require('playwright')`). Las capturas *fullPage* pierden la emulación táctil, así que lo que depende de `hover` se revisa con capturas normales.

## Para Gerson

- El documento fundacional vivo en claude.ai no se actualizó con los cambios de alcance: los cursos de matemática y razonamiento, el lanzamiento en el colegio y la dirección acogedora. Conviene copiarlos desde `docs/fundacional.md` y `docs/diseno.md`.
- `fuentes/por-conseguir.md` tiene la lista de libros y artículos que faltan.

## Índice de `docs/pendientes-archivo.md`

- Estado al 26 nov: Etapa 9 cerrada (siete unidades y la física de Codex con calidad 2)
- Estado al 20 nov: Etapa 8 cerrada (ocho unidades con calidad 2)
- Estado al 19 nov, cierre: Etapa 7 cerrada (ocho unidades con calidad 2)
- Estado al 19 nov, noche: Etapa 6 cerrada (nueve unidades con calidad 2)
- Estado al 19 nov: Etapa 5 cerrada (diez unidades con calidad 2)
- Estado al 18 nov, cierre: Etapa 4 con el método completo (una ronda de lector)
- Estado al 18 nov, noche: Etapa 4 en fase 2 (las cuatro ideas 1 en la mesa)
- Estado al 18 nov, tarde: Álgebra con el método completo y Etapa 4 propuesta
- Estado al 18 nov, mañana: tres unidades con dos rondas de lector; Álgebra al día
- Estado al 18 nov, madrugada: tres unidades con el método casi completo
- Estado al 17 nov, cierre: Etapa 3 en marcha (fase 2 hecha en tres unidades)
- Estado al 17 nov, noche: Etapa 2 cerrada y la mesa de revisión
- Estado al 17 nov: Etapa 1 cerrada, el molde listo para replicar
- La molécula que gira: primera unidad 3D (15 nov, rama `claude/sweet-maxwell-0knzks`)
- Una base, dos entradas (15 nov): decisión de Gerson
- Recorrido satisfactorio (15 nov): que todos los alumnos se vayan contentos
- Teoría interactiva: molde hecho y ocho cursos en paralelo (14 nov, noche)
- Para la próxima sesión (Gerson, 14 nov): la teoría interactiva — resuelto arriba
- Prueba de estrés de Rive: cifra real (15 nov, Redmi 15C de Gerson)
- Prueba 3D con three.js (15 nov): para correr en el mismo celular
- Prueba de estrés de Rive (versión 0), 14 nov, en `main`
- Tabla viva (versión T), 14 nov, en `main`: para jugar (decisión 20)
- Cola de repaso (versión R), 13 y 14 nov, en `main` (sw v175)
- Estado al 13 nov, tarde: auditoría POGIL v2 y decisiones (léelo primero)
- Estado al 13 nov: rediseño «escena viva»
- Estado al 12 nov y lo que sigue
- Qué hay hecho
- Pendientes, en orden de prioridad
