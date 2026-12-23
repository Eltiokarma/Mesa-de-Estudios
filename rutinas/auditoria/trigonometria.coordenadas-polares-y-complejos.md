# Auditoría de contenido: «Coordenadas polares y números complejos» (trigonometria.coordenadas-polares-y-complejos)

23 dic 2026. Auditor externo (Fable; cierre con criterio delegado, `docs/metodo/unidad/cierre-delegado.md`, encargo de `5-auditor.md`), que no escribió la unidad. Contrato: `docs/plan-calidad.md` §3. Decisiones del constructor: `docs/tanda-b3/propuesta-coordenadas-polares-y-complejos.md`.

**Veredicto: pasa a calidad 2: sí** (sin hallazgos graves; las medias quedaron corregidas y con prueba).

## Qué se revisó
- Los 75 ejemplos, leídos uno por uno en texto llano, con la cuenta rehecha a mano: respuesta, pasos y la explicación de cada distractor de nivel 3. Ninguna respuesta mal; una sola alternativa correcta en cada uno.
- «Ahora tú» y «Así se resuelve»: 200 semillas por idea de cada uno (2 000 preguntas, 11 tipos), con un script propio que lee el enunciado que ve el alumno, rehace la cuenta con pares (parte real, parte imaginaria) y `atan2`, y exige que solo la opción marcada cumpla, con el argumento en su rango. 0 fallas, antes y después de las correcciones.
- Las 5 Predice con sus distractores (cada valor sale del error que nombra), las 5 misiones (controles y unicidad), los pasos de Mira, las 5 reglas y las 5 preguntas de «En el mundo».
- Práctica `plantillas/coordenadas-polares-y-complejos-practica/`: 1 800 problemas de los 15 tipos con otro script (0 fallas; ningún par de alternativas vale lo mismo; letra correcta A 356, B 354, C 366, D 392, E 332), los 15 casos y los 8 problemas de papel, a mano. Sin errores.
- Rango del argumento: [0°; 360°) en toda la teoría, en las mesas (`argDe`) y en la práctica; [0; 2π) en la idea 5. El arco tangente de la mesa «cuatro cuadrantes» sale entre −90° y 90° a propósito: es lo que se compara.
- Lo guardado contra main (`b3a2e7e3`, v345, unidad 0.1.0): mismos ids de las 5 ideas, de sus controles (id, rango, paso, inicio) y arrastres, de las opciones de las 5 Predice, de las 4 mesas con sus controles y de `laboratorioIdeas`. Solo `de-moivre` cambia de pregunta: está en `nucleo/avance.js` (`REHECHAS_E6`, `prediccionCPC`, clave que nadie más usa) con su prueba: borra esa predicción una vez y la idea sigue hecha.
- Fuentes de «En el mundo», abiertas otra vez el 23 dic: LaserScan (el `.msg` del repositorio de ROS; docs.ros.org pide comprobar que no eres un robot), CSS Color 4 (W3C), `imgproc.hpp` de OpenCV, ficha 1204 de Pololu y las dos páginas de la NASA. Los datos están; ver M5.
- Figuras en celular: hojas de contacto de los 40 momentos en claro (capturas del lector) y de Lee a «En el mundo» en oscuro (30 pantallas propias). En oscuro no se pierde ningún color ni trazo.

## Graves
Ninguna.

## Medias (corregidas)
| # | Dónde | Qué pasaba | Cómo quedó |
|---|---|---|---|
| M1 | Idea 4, Predice | Los Datos decían «135° = 180° − 45°»: regalaban el argumento de −1 + i (contrato, punto 13) | Queda «tan 45° = 1» y el módulo. Con prueba |
| M2 | Regla de las ideas 2 y 5, mesa «cuatro cuadrantes», figuras de «Ahora tú» | El rótulo del giro va en la mitad del arco. Con giros de unos 120° a 240° caía sobre el eje vertical, pegado al «1»: se leía «1150°»; en la mesa, «206,57°» quedaba encima del «1» | `sinPisar` (en la unidad, sin tocar la pieza compartida): ese rótulo pasa a la derecha del eje, dentro del arco, con sus mismos cortes. Con prueba |
| M3 | Idea 2 | r puede ser negativo en un punto polar (idea 1) y en la idea 2 «r» es el módulo; ninguna frase los separaba | «Lee», tarjeta 2: el módulo, como toda distancia, nunca es negativo. Regla 2, «Vale si»: aquí r es el módulo y no lleva signo, a diferencia del r de un punto polar. El glosario ya lo decía. Con prueba |
| M4 | Idea 1, «En el mundo» | La pregunta no decía desde dónde se cuenta el giro («adelante» no se deducía; en ROS el cero es el frente) | «El robot… cuenta el giro desde su derecha». Con prueba |
| M5 | Idea 4, «En el mundo» | La fuente decía «motor NEMA 17»; la ficha 1204 es de un motor NEMA 8. El dato (1,8°, 200 pasos) sí está | Fuente sin el tamaño. Además, «cada paso gira 1,8° más que el anterior» (parecía que los pasos crecen) pasó a «suma otros 1,8° al giro». Con prueba |
| M6 | Ejemplos 8, 9 y 15 de la idea 4 y 15 de la idea 5 | Para pasar a + bi a su giro faltaba la tabla de tangentes (el lector se perdió en «= 2 cis 60°») | Datos con la tabla. Con prueba |
| M7 | Reglas 2 y 3 | En «a + bi» solo la a tenía color; s y β entraban sin decir qué son y s iba en tinta siendo un largo | La b lleva turquesa también junto a la i; s va en naranja y la regla dice «de módulo s y argumento β». Con prueba |

## Menores
| # | Dónde | Qué | Estado |
|---|---|---|---|
| m1 | Idea 1, regla | La línea punteada tachaba «r = 2» | Corregido: rótulo suelto junto al segmento. Con prueba |
| m2 | Idea 3, Juega y Lee | Sin números en los ejes no se veía cuánto mide el lado | Corregido: ejes con números. La figura sigue apretada (ver «Para Gerson») |
| m3 | Idea 2, ejemplo 5 | «¿Cuál es su argumento?» sin rango (−25° también valía) | Corregido: «entre 0° y 360°». Con prueba |
| m4 | Idea 3, ejemplo 11 | «El 4 cis 50° resta el de 80°»: da −10°; el 50° sale de restar 80° y sumar 30° | Corregido |
| m5 | Idea 2, ejemplos 10 y 14 | «Con los tamaños» y «otra terna» no se entendían | «Con los largos 4 y 3, sin sus signos»; título «Otro ángulo que no es notable» |
| m6 | Idea 3, ejemplo 14 | «(3 + 4i)(5 − 12i)» se partía en dos renglones sin signo | Con «·» |
| m7 | Idea 5, ejemplo 14 | «Módulo 1» se afirmaba sin razón | «…es un punto de la circunferencia de radio 1» |
| m8 | Idea 4, Juega | «n: cuántas paredes hay», y el caracol dibuja más rayas | Leyenda: «cuántas paredes llevan punto» |
| m9 | Idea 2, «En el mundo» | Mara hablaba de morado, que solo aparece en un distractor | «El cuadrante decide hacia qué color apunta» |
| m10 | Ideas 1 y 5, Predice, Mira y regla | La circunferencia punteada pasa por los «2» y «−2» de los ejes (por el «1» en la idea 5) | Sin cambio: los números los pone la pieza compartida `trig-plano` |
| m11 | Idea 5, ejemplos con potencias de e | La respuesta no lleva el violeta de las demás | Sin cambio (gusto; el superíndice no admite la ficha de color) |
| m12 | Mesa «cuatro cuadrantes» | «Solo en el primer cuadrante coinciden»: también sobre el eje real positivo | Sin cambio (texto de la mesa guardada) |

## Para Gerson (decidido por la sesión; revisa después)
1. **Idea 1, Predice:** los Datos dicen «con r negativo se avanza al revés del rayo». El lector lo sintió como soplo. Se deja: es una convención que el alumno no puede deducir, y la predicción sigue pidiendo ubicar el punto entre cuatro lugares. La alternativa es mostrar r negativo en Juega, y eso cambia un control guardado.
2. **Idea 3, Juega:** z, w, z · w, las dos fotos, el arco y la manija se encimaban cerca del origen cuando |w| es chico. Mejoró con los números; separar la flecha de w de la foto pide rediseñar la figura.
3. **Dibujos de prueba que el lector no reconoció:** el robot y los muebles (idea 1), el motor (idea 4) y el helicóptero, que parece un dron (idea 5). Están marcados `data-prueba`.
4. **Idea 2, Juega:** a va de 1 a 3 y b de −3 a 3, así que con a = b = 2 las perillas quedan en lugares distintos. Son los rangos guardados.

## Lo que está bien y hay que copiar al molde
- La prueba propia lee cada respuesta como texto y la compara con la cuenta en partes reales e imaginarias; no usa los ayudantes de la unidad.
- Un solo cambio de Predice, con los ids de las opciones conservados y su entrada en `avance.js` con prueba.
- La práctica no usa el código de la teoría y sus casos se calcularon con otro lenguaje.
- El reparto con Álgebra está escrito en la cabecera y una prueba impide repetir sus potencias.

## Reglas que propondría para el validador
| Regla | ¿Automática? |
|---|---|
| El rótulo de un arco no cae a menos de 30° del eje vertical cuando la figura lleva números | Sí (en la pieza `trig-plano`, para las 17 unidades que la usan) |
| Los Datos de una Predice no traen una igualdad cuyo resultado es un paso de «Mira» | Sí (comparar los números de Datos con las ecuaciones de Mira) |
| Toda letra de la ecuación de la regla aparece nombrada en su texto o en `letras` con color | Sí |
| El nombre de un producto en `fuente` coincide con el título de la página citada | No (se revisa al abrir la fuente) |

## Correcciones (23 dic)
Todas en `contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js` (0.2.0, ahora con `calidad: 2`); dos pruebas nuevas al final de su `.test.js` («auditoría: …»), que fallan con la versión anterior. No se tocó la práctica, ni `nucleo/avance.js`, ni ninguna pieza. Pruebas corridas: ver el mensaje de cierre de la sesión.
