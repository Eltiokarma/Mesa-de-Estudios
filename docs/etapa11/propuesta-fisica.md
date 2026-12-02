# Propuesta de ideas: Movimiento armónico simple

Unidad: `fisica.oscilaciones`. Curso: Física. Etapa 11. Fecha: 1 de diciembre de 2026. Método delegado
(`docs/metodo/unidad/etapa-delegada.md`): Gerson delegó el criterio y revisa después.

No hay CONFLICTO CRÍTICO con lo publicado ni con una decisión escrita de Gerson.

## 0. Diagnóstico y alcance

La unidad publicada (versión 0.2.0, sin `calidad: 2`) tiene cinco ideas: `aceleracion-al-centro`, `graficas-mas`,
`periodo-resorte`, `pendulo` y `energia-mas`. Le faltan misiones, leyendas, `aprendizaje`, `actividad`, ejemplos (0 de
75), «En el mundo», tabla de letras y Datos en los ejercicios. Además:

- **Afirmaciones a corregir** (auditoría conceptual `docs/investigacion/encargo-3/A-fisica.md`): F05, «una fuerza
  recuperadora produce un MAS» sin exigir que sea proporcional a −x; F06, «en el centro el resorte no está estirado»
  dicho también para el resorte vertical. Las dos se corrigen en la regla y su condición.
- **El juego de la idea 1 mostraba la respuesta de su Predice**: el bloque oscilaba con la flecha de a, y la Predice
  preguntaba la aceleración en el extremo. Ahora el juego es estático (se arrastra el carrito y se ve el empujón del
  resorte) y la Predice pregunta qué pasa al cruzar el centro después de soltarlo.
- **Colores**: a iba en verde junto a v en naranja (par que se confunde en protanopía, molde §5b). Se rehace el mapa.
- **El resorte vertical** era un tema del catálogo sin idea propia; el período y la frecuencia ya los enseña
  `fisica.movimiento-circular` (T, f y ω están en su glosario), así que no hacen falta como idea aparte.
- **No se usa** la notación K, U de la versión anterior: se sigue la de Trabajo y energía (E_C, E_PE, E_M), que la
  unidad pide como requisito.

Preguntas de San Marcos 2019-I a 2027-I sobre la unidad (`docs/datos/admision-unmsm.csv`, 23 ítems): período del
resorte (2024-I, 2027-I), resorte vertical y g (2023-I), péndulo en otro astro (2019-I), péndulo que atrasa o cambia de
frecuencia (2023-II), tiempos del péndulo (2027-I), ecuación horaria y fase (2022, 2024-II, 2025-II), v y a máximas
(2025-I), rapidez a media amplitud (2023-II), gráfica x–t (2020-I, 2023-II), energía (2020-I, 2023-I, 2024-II, 2025-I),
bloques apilados (2024-I) y cuerpo que flota (2026-I). No hay resortes en serie ni en paralelo: quedan fuera (la breve
de ChatGPT los proponía; decisión 3).

## 1. Ideas en orden

| # | Id | Título | Aprendizaje |
| --- | --- | --- | --- |
| 1 | `aceleracion-al-centro` (se queda) | Fuerza recuperadora | El resorte empuja siempre hacia el equilibrio con F = −k·x; por eso a = −(k/m)·x: nula en el centro, donde va más rápido, y máxima en los extremos. |
| 2 | `periodo-resorte` (se queda) | Período del resorte | T = 2π·√(m/k): depende de la masa y del resorte, no de la amplitud; cuadruplicar la masa duplica el período. |
| 3 | `resorte-vertical` (nueva) | Resorte vertical | Colgado, el peso corre el equilibrio (k·δ = m·g) pero no cambia el período: T = 2π·√(m/k) = 2π·√(δ/g). |
| 4 | `graficas-mas` (se queda) | Ecuación del MAS | La posición es la sombra de un giro: x = A·sen(ω·t + φ); v_máx = ω·A en el centro y a_máx = ω²·A en los extremos. |
| 5 | `pendulo` (se queda) | Péndulo simple | Con ángulos pequeños, T = 2π·√(L/g): no depende de la masa ni de la amplitud; L llega al centro de la bolita. |
| 6 | `energia-mas` (se queda) | Energía en el MAS | E_C + E_PE = ½·k·A², que no cambia sin rozamiento; a media amplitud ¾ de la energía ya es cinética, y v = ω·√(A² − x²). |

Requiere: `fisica.trabajo-y-energia` (E_C, E_PE, conservación), `fisica.movimiento-circular` (T, f, ω, v = ω·r,
a_c = ω²·r) y `trigonometria.funciones-trigonometricas` (seno de un ángulo cualquiera), como ya dice el catálogo. Lo
que la unidad usa de ellas vuelve a ir en Datos.

## 2. Primera pantalla y objeto

Pieza nueva `fis-mas` (dibujos de prueba, `data-prueba`), con cuatro escenas y su prueba numérica de encuadre y rótulos:

| Idea | Objeto | Qué se ve junto |
| --- | --- | --- |
| 1 | Un carrito de juguete sobre un riel, unido a la pared por un resorte. | La regla con el equilibrio, la flecha del empujón del resorte. |
| 2 | El mismo carrito con un cronómetro. | Dos carritos lado a lado en «Mira» (A y 2A) que llegan juntos. |
| 3 | Una pesa colgada de un resorte del techo. | El resorte sin pesa (punteado) y el estiramiento δ en verde. |
| 4 | Una rueda con una clavija, una linterna de costado y la sombra en la pared. | La pesa que sube y baja junto a la sombra (Lee presenta la sombra antes del juego: contrato, punto 6). |
| 5 | Un péndulo: bolita colgada de un hilo. | Dos péndulos lado a lado (bolita liviana y pesada). |
| 6 | El carrito con dos barras de energía. | E_PE y E_C apiladas con la línea de E_M. |

Las gráficas x–t van con la pieza `ejes`.

## 3. Misiones

| Idea | Misión | Testigo |
| --- | --- | --- |
| 1 | Lleva el carrito a donde el resorte lo empuje con 3 N hacia la izquierda. | k = 50 N/m: x = +6 cm. |
| 2 | Elige masa y resorte para que cada vaivén dure el doble que al empezar. | Inicio 0,5 kg y 50 N/m (0,63 s); 2 kg con 50 N/m o 1 kg con 25 N/m. |
| 3 | Cuelga la pesa que estire el resorte 8 cm. | k = 50 N/m: 0,4 kg. |
| 4 | Detén la rueda cuando la sombra esté en lo más alto. | T = 4 s, φ = 0: t = 1 s. |
| 5 | Consigue un péndulo que tarde el doble que el de 0,25 m. | L = 1 m. |
| 6 | Estira el resorte hasta guardar 2 J. | k = 100 N/m: A = 20 cm. |

## 4. Predicciones y errores

| Idea | Predice | Correcta | Distractores (código) |
| --- | --- | --- | --- |
| 1 | Sueltas el carrito desde +10 cm. Al cruzar el centro… | pasa con su mayor rapidez | se detiene: ahí no empuja (OS-CENTRO-QUIETO; O-CEN de la breve); tiene su mayor aceleración (OS-CENTRO-ACEL); da la vuelta ahí (OS-CENTRO-VUELTA) |
| 2 | Desde 10 cm tarda 0,63 s; desde 20 cm… | lo mismo | el doble: recorre el doble (O1/BF17, Ambrose 2006, documentado); un poco más (OS-RAIZ-AMPLITUD); la mitad: tira más (OS-TIRA-MAS) |
| 3 | Acostado tarda 0,56 s; colgado… | lo mismo | más: el peso lo jala (OS-VERTICAL-MAS); menos: el peso lo ayuda a volver (OS-VERTICAL-MENOS); no es MAS (OS-VERTICAL-NO) |
| 4 | Sale de +20 cm y llega al centro en 1 s; a los 0,5 s está… | entre +20 y +10 cm | en +10 cm (OS-LINEAL); entre +10 y 0 (OS-RAPIDO-AL-SALIR) |
| 5 | Bolita de 50 g → 200 g con el mismo hilo | igual | 4 s, como el resorte (OS-MASA-RESORTE); más lento (O3); más rápido (O3, D5) |
| 6 | En x = A/2, qué parte de la energía es cinética | tres cuartos | la mitad (OS-MITAD); un cuarto (OS-CUARTO); nada (OS-TODO-POT) |

Los códigos O1 y O3 tienen respaldo (`docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md`;
`encargo-3/B-errores-fisica.md`, BF17); los OS-* son hipótesis de diseño, como en la versión anterior. Los errores de
cálculo del examen (frecuencia en Hz usada como ω, medio período, amplitud pico a pico, T ∝ L, olvidar ½, cm sin pasar
a m) salen del CSV de San Marcos (columna «trampa») y van como **hipótesis** en la teoría y en la práctica. En
particular OS-CM (no pasar cm a m) no está en el catálogo de errores de física (`encargo-3/B-errores-fisica.md` ni
`momento-gravitacion-ondas-ideas-erroneas.md`): su único apoyo es la trampa anotada en el solucionario de San Marcos
2020-I; respaldo `hipotesis`.

## 5. Letras y colores

| Letra | Significado | Color |
| --- | --- | --- |
| x | elongación: posición medida desde el equilibrio, con signo | turquesa `c-i` |
| A | amplitud | turquesa `c-i` |
| v, v_máx | velocidad (con signo) y rapidez máxima | naranja `c-o` |
| a, a_máx | aceleración y su valor máximo | carmín `c-h` |
| T | período (aviso: en esta unidad T no es temperatura) | violeta `c-f` |
| δ | estiramiento del resorte colgado, en el equilibrio | verde `c-d` |
| L | largo del péndulo, hasta el centro de la bolita | verde `c-d` |
| F, k, m, f, ω, t, φ, θ, g, n, E_C, E_PE, E_M | fuerza del resorte, constante, masa, frecuencia, frecuencia angular, tiempo, fase inicial, ángulo del péndulo, gravedad, número de vaivenes y energías | tinta |

δ y L comparten el verde: nunca van en el mismo problema y cumplen el mismo papel (la longitud que fija el período).
El verde no va junto al naranja ni al carmín en ninguna figura (θ y g quedan en tinta). v naranja junto a a carmín es
el par más débil (0,062): siempre van con su letra.

## 6. Ejemplos y práctica

Quince ejemplos por idea (5, 5 y 5), con las preguntas de San Marcos como modelo de los de nivel 3 (rehechas, nunca
copiadas). «Así se resuelve» y «Ahora tú» con tres tipos por idea, desfasados para que la misma semilla no dé el mismo
tipo. Práctica nueva `fis-oscilaciones` con `TIPOS_POR_IDEA` (tres por idea), casos verificados aparte y papel con
Datos. Las plantillas viejas `mas` (escena) y `mas-horaria` (generador) pasan a «Más mesas del tema» con `rehacer`.
Dos ítems a la reserva de la prueba del curso.

## 7. Datos del mundo («En el mundo», teoría 4k)

| Idea | Hecho | Fuente |
| --- | --- | --- |
| 1 | Los hospitales nuevos de nivel II y III en las zonas de más sismos del Perú se apoyan sobre aisladores sísmicos que los devuelven al centro. | RM 355-2018-VIVIENDA (Norma E.030, art. 15) y DS 030-2019-VIVIENDA (Norma E.031). |
| 2 | En Skylab (1973–1974), sin peso, los astronautas medían su masa con una silla montada sobre resortes que oscilaba. | Smithsonian NASM, «Measurement Device, Body Mass, Skylab» (M172). |
| 3 | La suspensión de un auto de pasajeros oscila a unos 0,5–1,5 Hz; con 1 Hz el modelo pide que los resortes se hundan unos 25 cm por el peso. | OptimumG, Tech Tip «Springs & Dampers» (Giaraffa). |
| 4 | El pistón del motor 1NZ-FE de Toyota (carrera de 84,7 mm) sube y baja casi en MAS: a 3000 rpm acelera unas 400 veces g. | Ficha del motor Toyota NZ (carrera 75 × 84,7 mm). |
| 5 | En 1672, en Cayena, el reloj de péndulo de Jean Richer atrasaba unos 2,5 minutos por día: g es menor cerca del ecuador. | Newton, *Principia*, libro III; MacTutor, «Jean Richer». |
| 6 | El péndulo amortiguador de 660 t del Taipei 101 se balanceó 1 m en el tifón Soudelor (2015); puede llegar a 1,5 m. | Guinness World Records, «Largest tuned mass damper». |

No se usó el acelerómetro del celular (ya está en Vectores). Ninguno trae la respuesta de una Predice.

## 8. Orden con otras unidades

Trabajo y energía ya dio E_PE = ½·k·x² y la conservación; Movimiento circular, T, f, ω, v = ω·r y a_c = ω²·r; Estática,
la fuerza del resorte. Ondas mecánicas (la siguiente) toma el período y la frecuencia de un vaivén; esta unidad no habla
de ondas.

## 9. Decisiones tomadas (Gerson revisa después)

1. **Seis ideas con el resorte vertical propio** (opción elegida): es un tema del catálogo y San Marcos lo pregunta
   (2023-I). Descartado: una idea de «período y frecuencia», que ya está en Movimiento circular.
2. **x = A·sen(ω·t + φ)**, la forma de la academia y de los exámenes de San Marcos (2024-II, 2025-II), con φ en
   radianes. Descartado: A·cos(ω·t), la de la breve y de la versión anterior.
3. **Sin resortes en serie ni en paralelo**: San Marcos no los preguntó en 2019-2027. Descartado: la idea 3 de la breve.
4. **Colores**: x y A turquesa, v naranja, a carmín (como en MRUV), T violeta, δ y L verde; F (empujón del resorte)
   naranja, como en Trabajo y energía, sin compartir ejercicio con v (la idea 1 dice la rapidez con texto); el peso
   carmín, sin compartir figura con a. **k y m van en tinta**, como GM en Gravitación (acordado con la sesión, 1 dic):
   con cinco tokens y el verde vetado junto al naranja y al carmín, colorearlas obligaría a repetir un color en el
   mismo ejercicio. Descartado: el mapa anterior (a en verde junto a v en naranja).
5. **π**: valor de verdad (π ≈ 3,14) en la teoría; «toma π² = 10» solo en ejemplos de nivel 3 con la convención del
   examen, dicha en sus Datos.
6. **Energías con la notación de Trabajo y energía** (E_C, E_PE, E_M), y ½·k·x² solo para el resorte acostado (F06).
