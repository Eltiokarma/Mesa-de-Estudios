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

## Al 22 dic: «Ver el camino», 35 unidades con práctica de reconocimiento (sin integrar)

Rama `claude/quirky-goodall-768ko6`. Pedido de Gerson: practicar, a fuerza de repetir, qué recta trazar, qué figura está escondida y qué teorema o identidad usar. La guía es `docs/ver-el-camino.md`.

- **Hecho:** 233 familias en 35 unidades: las 14 de geometría plana (95), 14 de trigonometría (90) y 7 de polinomios en álgebra (48). Cada familia genera casos distintos, y el validador comprueba el resultado con otro cálculo.
- **Se entra** desde los Ejercicios de la unidad; en la página del curso hay una mezcla de las unidades que el alumno ya empezó.
- **Sin comprobar:** en un celular real y con alumnos.
- **En la mesa de revisión:** siete tarjetas, ronda 21, grupo «Ver el camino».
- **Por decidir (Gerson):** qué entra a `main`, y si se quedan las familias que son más de fórmula que de mirada (las dos primeras de transformaciones, arcsen más arccos, y qué método pide el divisor).
- **Fuera:** las cuatro unidades de sólidos, porque el pedido fue el plano, y las que no tienen nada que reconocer. Tampoco hay familia de Stewart ni de Ptolomeo.

## Al 22 dic: Mesa 8, 22 mesas 3D nuevas (ramas `mesa8/*`, sin integrar)

- **Hecho:** 22 unidades que no tenían 3D, cada una en `mesa8/<unidad>`. Las otras 34 sin 3D se quedan en 2D, con su motivo. Todo está en `docs/mesa-8.md`; el encargo para los agentes, en `docs/metodo/mesa-8.md`; las capturas se sacan con `herramientas/mesa-8/`.
- **Espera el visto bueno de Gerson:** las tarjetas `m8-*` de la Mesa de revisión (ronda 20). Nada va a `main` antes.
- **Siguiente:** leer sus respuestas, aplicar los cambios en cada rama e integrar como dice `docs/mesa-8.md`.

## Al 22 dic: publicada la pantalla nueva del laboratorio con 28 mesas de la Mesa 7

- **En `main` (visto bueno de Gerson, 22 dic):** la pantalla nueva del laboratorio, 28 de las 52 mesas de la Mesa 7 con las correcciones de la auditoría y la muestra 2D de MRU.
- **Fuera de `main`:** las otras 24 unidades siguen con su versión anterior mientras se corrigen (10 con algo por corregir y 14 con recomendaciones aprobadas; `docs/auditoria-laboratorio.md`, secciones 2 y 4). Su versión completa está en la rama `claude/admiring-pascal-iy5wnz`; los motores y las piezas ya están en `main`, sin uso.
- **Ojo al integrar:** la rama `claude/admiring-pascal-iy5wnz` ya tiene a `main` incorporado sin perder esas 24. Se integra desde ahí, no copiando archivos sueltos.

## Al 22 dic: auditoría del laboratorio (rama `claude/auditoria-contenido-lab`, sin integrar)

- **Hecho:** las 52 mesas 3D de la Mesa 7 auditadas en el navegador (16 piden 3D, 16 piden 2D y 20 tienen casos de las dos clases), 57 problemas corregidos con un commit por unidad, un barrido ligero de las otras 782 mesas y la muestra 2D de MRU, «La pista y su gráfica», junto a la 3D. Todo está en `docs/auditoria-laboratorio.md`.
- **Para Gerson:** las nueve preguntas abiertas, las mesas que dejan ver una Predice (Regla 3) y el orden propuesto para pasar mesas a 2D (secciones 2, 4 y 7 de ese documento).
- **Siguiente:** con el visto bueno de la muestra, convertir en ese orden; antes de integrar, la suite entera.

## Al 22 dic: pantalla del laboratorio rehecha (rama `claude/laboratorio-pantalla`, sin integrar)

Gerson pidió rehacer la pestaña «Laboratorio» de la teoría: en computadora el dibujo se iba de la pantalla al mover los controles. Ahora es un banco de trabajo (dibujo y lectura fijos, barra de mesa, un solo botón principal, controles que no actúan apagados). El molde, la auditoría con sus números, lo que falta y la lista de fallas de las otras pestañas están en `docs/laboratorio.md`. App v330 en esa rama. Espera el visto bueno de Gerson para integrarse. Siguiente, cuando lo dé: llevar el mismo molde a «Juega» y «Mira» de cada idea, que tienen la misma falla.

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
