# Mesa en 3D: qué falta para la app de los alumnos

31 dic 2026 · rama `integracion/mesa-3d`, al día con `main`. **No está publicada**: publicar es subirla a `main`, y eso lo decide Gerson.

El 31 de diciembre Gerson aprobó los ocho compañeros y aprobó por completo la Mesa en 3D en la computadora. En el celular todavía no: la computadora va primero y el celular, después.

## Qué trae la rama

- El salón en 3D para toda la app, detrás del interruptor `sala` (docs/sala.md), con los objetos de las 158 unidades.
- Los ocho compañeros, cada uno en su curso, y su lección de pizarra desde ahí: 15 lecciones (docs/pizarra-viva.md).
- El interruptor nace **apagado**. Si la rama sube a `main` tal cual, los alumnos siguen viendo la app de siempre.

## Qué falta

| Paso | Quién |
| --- | --- |
| Verla en Chrome, Edge y Firefox, en una computadora común de colegio. Hasta ahora se revisó con su propio código y un WebGL por software, sin navegador | Gerson prueba la página privada; se corrige lo que salga |
| Decidir cómo se enciende: apagada y elegida en Perfil, encendida solo en computadora, o encendida para todos | Gerson |
| Voces de las siete lecciones que van con subtítulos. El sitio ya está: `app/pizarra/voz/voces.json`. Sin voz, la lección va con subtítulos | La tarea de los guiones |
| Dónde vive el audio. Las 8 lecciones con voz pesan 19,2 MB (de 1,2 a 3,1 cada una) y no están en el repositorio, que es público. En la página privada cada una baja al abrir su lección | Gerson decide |
| Los cambios del celular (abajo) | Después de la computadora |

**Recomendación:** subirla apagada, encenderla con `?sala=1` en dos o tres computadoras de verdad y recién después decidir el encendido para todos.

## Riesgos

**Peso.** Comprimido, con lo que baja una computadora que entra por primera vez al salón:

| Qué | Peso |
| --- | --- |
| Código de la sala y del 3D | 0,32 MB |
| Tu mesa y el salón vacío, que es lo primero que se ve | 0,69 MB |
| Los ocho cursos de lejos | 0,73 MB |
| Un curso de cerca | de 0,15 a 0,24 MB cada uno |
| Una lección de pizarra | unos 0,17 MB, más la voz si la tiene |

El service worker suma 42 archivos (0,40 MB) a la instalación de **todos**, también de quien no enciende la sala. Si molesta, se sacan de `CASCARA` los de `app/sala`, `app/personajes` y `app/pizarra`: se guardarían recién al usarlos.

**Sin conexión.** El salón y las lecciones de pizarra quedan guardados después de abrirlos una vez, no antes. Sin ellos, los cursos salen en listas.

**Equipos sin WebGL 2 o lentos.** El salón pasa solo a listas (docs/sala.md, «Modo plano») y la lección de pizarra se hace igual, sin el compañero. En pantallas de 2,5K o 4K se dibuja con menos puntos desde el principio (tope de 5,6 millones); si aun así va lento, baja más y al final ofrece las listas.

**Movimiento reducido.** Si lo pide el equipo o se elige en Perfil → Movimiento, nada viaja: la cámara, el compañero y la pizarra cambian con un fundido corto. Una lección (la del agua) se recorrió completa así, en simulación.

**Varios archivos de la app de siempre cambian**, no solo los nuevos: `app/app.js`, `app/teoria.js`, `app/practica.js` y piezas de `nucleo/`. Por eso hay que correr toda la batería antes de subir, y mirar también la app con la sala apagada.

## Lo que chocará con las ramas de seguridad

`claude/seguridad-dominio` y `claude/seguridad-huecos` (que sale de la primera) también esperan subir. Probé la unión con las dos sin guardarla, el 31 de diciembre:

- **El único choque es `app/sw.js`**, por el número de `VERSION`. Se resuelve con uno más alto que todos.
- `app/app.js` y `app/estilos.css` se unen solos. `vercel.json` y `nucleo/sesion.js` no los toca esta rama.
- **La política de contenidos** de `vercel.json` ya permite lo que usa el salón: el descompresor de las mallas (`wasm-unsafe-eval`) y las texturas y voces que se arman en memoria (`blob:`). Ese renglón está en modo aviso. Antes de volverlo obligatorio hay que abrir el salón y una lección con voz y mirar que la consola no avise nada. Si el audio termina en otro dominio, falta agregarlo a `media-src` y a `connect-src`.

**Orden:** primero sube la seguridad a `main`; después esta rama se pone al día, sube `VERSION` y corre toda la batería. Ninguna de las dos se ha unido aquí.

## Cómo volver atrás

1. **Un alumno:** Perfil → Interfaz, o abrir la app con `?sala=0`.
2. **Todos, sin deshacer nada:** dejar el interruptor apagado de fábrica (hoy lo está) y subir `VERSION` en `app/sw.js`.
3. **Deshacer la subida:** revertir la unión en `main` y subir `VERSION` a un número que no se haya usado, para que cada equipo arme su copia de nuevo. En Vercel también se puede volver al despliegue anterior mientras tanto.

El avance del alumno no cambia de formato: solo se agrega `pizarras` (qué lecciones terminó), que la versión anterior ignora.

## Cambios del celular (anotados, sin hacer)

Lo que hay funciona en la simulación de 390 × 844, pero no está aprobado. Por orden:

1. **Medirlo en un celular de gama baja**: cuadros por segundo, calor y memoria. Todo lo demás depende de eso.
2. **Bajar el peso de entrada:** en celular no traer los ocho cursos de lejos de una vez, solo el que se mira y sus vecinos.
3. **Caminar con el pulgar.** Hoy se toca a dónde ir y se arrastra para mirar; falta decidir si hace falta una palanca en pantalla.
4. **El cartel del compañero y los nombres de las ramas** compiten por el ancho de 390 px. Conviene mostrar el cartel solo cuando estás frente a él.
5. **La lección de pizarra:** la pizarra va arriba y la pregunta abajo. Revisar que se vean juntas con el teclado abierto y con el celular echado.
6. **Datos móviles:** avisar el peso antes de bajar una voz y respetar el ahorro de datos (hoy solo se respeta al adelantar la lección en computadora).
7. **iPhone:** comprobar WebGL 2, el sonido (pide un toque) y la barra de Safari.
