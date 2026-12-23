# Auditoría · fisica.fisica-moderna (23 dic 2026, agente que no la escribió)

**Veredicto: pasa a calidad 2 si se corrigen M1–M8.** No hallé errores de física ni de cuentas (graves: ninguna).

## Qué se revisó
- `texto.txt` y `ejemplos.txt` enteros: las 6 Predice, 6 «En el mundo», 90 ejemplos y 36 «Ahora tú» rehechos a mano (respuesta y cada distractor).
- Hojas de contacto: seis de celular en claro, oscuro (fotoeléctrico y relatividad), ancha en oscuro y laboratorio (cuatro vistas). No abrí `ancha-claro.jpg`.
- Práctica: 65 semillas rehechas a mano (todas bien), script propio sobre 3000 semillas (resultado al final) y `generador.test.js` en verde (6 pruebas).
- Las siete páginas de fuentes abiertas con curl y comparadas dato por dato.
- Ids contra b18a2c3: las seis ideas y la mesa `foto-3d` se conservan.

## Medias
- **M1 · fotoeléctrico, «Ahora tú» de potencial de frenado.** Las explicaciones dan energías en voltios («4,96 V es toda la energía del fotón», «2,1 V es la función trabajo») y la solución termina en «K_máx ≈ 2,86 eV» sin llegar a V₀. Propuesto: «4,96 V frenaría a un electrón con toda la energía del fotón (4,96 eV); falta pagar φ.» · «2,1 V corresponde a la función trabajo (2,1 eV): lo que se paga, no lo que sobra.» · «7,06 V sale de sumar φ; el electrón la gasta para salir.» · paso final: «Cada eV se frena con un voltio: V₀ ≈ 2,86 V».
- **M2 · fotoeléctrico, Predice (`dibujo`, L179–191).** `dibujo` y `revelar` son idénticos (12 fotones, 0 electrones): el dibujo ya muestra la lámpara brillante sin electrones, o sea la respuesta, y el revelado no cambia nada. Propuesto: `dibujo` con `fotones: 3` (la lámpara débil del enunciado) y `revelar` con `fotones: 12` y la nota «no salen electrones».
- **M3 · fotoeléctrico, Juega.** La consigna dice «mira cuándo salen electrones», pero entre 6 y 12 × 10¹⁴ Hz siempre salen (f₀ ≈ 5,55). Propuesto: «Una lámpara ilumina una placa de sodio. La frecuencia de la luz sube y baja sola: mira cómo cambian las flechas de los electrones. Cambia el brillo.»
- **M4 · fotoeléctrico, Mira paso 3 y rótulo de la regla.** «f₀ ≈ 5,55 × 10¹⁴ Hz» sale de h = 6,63/1,6; con el h = 4,14 × 10⁻¹⁵ eV·s que da el paso 2 (y el ejemplo 8) el alumno obtiene 5,56. Propuesto: «≈ 5,6 × 10¹⁴ Hz» y rótulo `f(PHI / eV(1), 1)`. Además, los rótulos «f₀ = …» y «−φ = −2,3 eV» quedan cruzados por la recta (hojas 4-mira y 5-regla): separarlos.
- **M5 · relatividad, «En el mundo».** «unos 64 millonésimas» → «unas 64 millonésimas». La fuente cita como título una frase del artículo de los 2,2 µs y no nombra el que da los 64 µs, que además es valor de diseño («was to be only 64 μs»). Propuesto, párrafo: «…en un anillo magnético. Allí su vida media era de unas 64 millonésimas de segundo, unas 29 veces más, tal como predice la relatividad.» Fuente: «CERN Courier, «Frank Krienen: a talent for ingenious invention» (64 µs en el anillo) y «Muon ring could act as a neutrino factory» (2,2 µs en reposo).»
- **M6 · relatividad, regla.** «marcos inerciales» aparece por primera vez en el «Vale si» y no está en el glosario; «Un intervalo que no se mide en reposo» es confuso. Propuesto, texto: «Para quien ve moverse el reloj, el intervalo se alarga en el factor γ; una longitud en la dirección del viaje se acorta en γ. La energía cinética es la energía total menos la de reposo.» Condición: «los dos observadores se mueven uno respecto del otro en línea recta y con rapidez constante. Δt₀ separa dos sucesos que pasan en el mismo sitio para el reloj, y L₀ es el largo medido donde la regla está quieta.»
- **M7 · incertidumbre, «estado».** Se usa sin presentar en la regla, el «Vale si» y un distractor de la Predice. Propuesto, regla: «Principio de incertidumbre: no se puede preparar una partícula con posición y cantidad de movimiento tan definidas como uno quiera: el producto de sus dispersiones tiene un mínimo.» Condición: «Δx y Δp son las dispersiones de muchas partículas preparadas igual, no errores del instrumento.» Distractor: «Un mejor instrumento quita errores de medida. Este límite viene de la propia partícula.»
- **M8 · cuerpo negro, «Ahora tú» (semilla 3).** «El pico de la radiación de el Sol» → «del Sol» (contraer «de el» en la plantilla del enunciado).

## Menores
- m1 · rayos X, Juega: el arrastre `borde` va en `c-i` y λmín es `c-f` en leyenda y Mira → `color: 'c-f'`. Cuerpo negro: el arrastre `pico` va en `c-h` y λmáx en `c-i`.
- m2 · cuerpo negro: los rótulos «visible» y «λmáx = …» se tocan en Lee, Juega y regla; la lectura de Juega se corta después de «/».
- m3 · cuerpo negro, Predice, distractor UV: «mucho más caliente que el Sol» exagera (basta 7250 K) → «El ultravioleta sería el pico de algo más caliente que el Sol, a más de 7250 K.»
- m4 · ecuaciones dentro del párrafo de Lee (lección 1): fotoeléctrico tarjetas 1 y 2 («E = hf», «1 eV = 1,6 × 10⁻¹⁹ J»); incertidumbre tarjeta 2.
- m5 · «Vale si» con nota pegada: fotones («Con E en eV, se pasa a joules antes de dividir») e incertidumbre («Vale aunque el instrumento sea perfecto»).
- m6 · cifras: «315,87 m/s» (cinco cifras con datos de tres o cuatro) → «316 m/s»; «0,03 por segundo» → «0,031». Incertidumbre, ejemplo 14: título «Con 1 % de error» → «Con 1 % de dispersión».
- m7 · etiquetas de error que no corresponden (afectan la medición): cuerpo negro, mundo (`mitad` → CN-POR, `igual` → CN-UV); relatividad (`lento` y `suma` → RE-OPINION).
- m8 · incertidumbre, Predice `revelar`: el punto de la pelota va en color `i` (el de Δx) → tinta.
- m9 · práctica: «0 kV» como distractor del voltaje del tubo es increíble.
- m10 · laboratorio: «hf = 3,11 eV» lleva «=» y es redondeo (≈); «Kmáx 0,81» sin «=» ni unidad. En `claro-cel-laboratorio` la lámpara sale como disco plano sin cono (las otras tres vistas, bien): probablemente captura antes de cargar; confirmar.

## Fuentes de «En el mundo» (todas abren, 23 dic)
| Idea | Dato de la lección | Fuente | ¿Lo dice? |
|---|---|---|---|
| fotoeléctrico | UV carga el polvo lunar; granos de Apollo 17 y Luna 24 en balanza electrodinámica | ntrs.nasa.gov/citations/20070014798 | sí («dominant process») |
| fotones | el ojo nota un fotón, sobre el azar; Viena y Nueva York, 2016; dos momentos | pmc.ncbi.nlm.nih.gov/articles/PMC4960318 | sí (2AFC, «above chance») |
| cuerpo negro | COBE/FIRAS: 2,725 K, cuerpo negro | asd.gsfc.nasa.gov/archive/arcade/cmb_intensity.html | sí |
| rayos X y láser | Psyche, casi 31 millones de km (19 millones de millas), 15 s, Taters, 101 s | jpl.nasa.gov/nasa-streams-historic-video-from-deep-space | sí |
| relatividad | 64 µs en el anillo; 2,2 µs en reposo | cerncourier.com (Krienen; neutrino factory) | sí, pero 64 µs es valor de diseño y la cita está mal armada (M5) |
| incertidumbre | LIGO, brazos de 4 km, ~60 % más detecciones | ligo.caltech.edu/news/ligo20231023 | sí |

## No se revisó
`ancha-claro.jpg`; las mesas 2 a 8 del laboratorio (solo se vio la 1); los casos guardados contra b18a2c3 (solo ids de ideas y mesa); la animación de Juega en vivo; `papel.json`.

## Para Gerson
- Las Predice de fotoeléctrico y relatividad cambiaron de redacción (hf pasó a Datos; nave/Tierra → Nadia/Beto) con las mismas opciones y la misma respuesta: no puse bloque en `nucleo/avance.js` como necesario; decidir si cuenta como «otra Predice».
- El turquesa (`c-i`) va junto al naranja (`c-o`) en fotoeléctrico, relatividad e incertidumbre; no es el verde `c-d`, pero conviene confirmar que la regla «verde nunca junto a naranja» no lo alcanza.
- No hay dato peruano en «En el mundo» (la propuesta lo declara).

## Salida del script de práctica (3000 semillas, agrupadas por pregunta)
```
tipos ["¿Qué longitud le mide un observador en tierra?"]:148 ["¿Cuántos fotones emite cada segundo?"]:188 ["¿A qué rapidez se mueve?"]:145 ["¿Qué potencial de frenado detiene a los electrones más ráp:149 ["¿Cuál es la menor dispersión de su velocidad?"]:164 ["¿Cuántos joules trae cada fotón?"]:153 ["¿A qué temperatura está?"]:186 ["¿Cuál es la energía cinética máxima de los electrones?"]:152 ["¿Qué energía tiene un fotón de la longitud de onda de su p:149 ["¿Cuánto pasa para un observador en la Tierra?"]:176 ["¿Cuál es la mayor longitud de onda que le arranca el
fallas 0
```

## Correcciones (23 dic, las aplicó la sesión)
- M1 a M8 aplicadas. En la Predice de la lección 1, el dibujo muestra la lámpara débil (3 fotones) y la respuesta, la brillante con «no salen electrones». Los rótulos de f₀ y −φ quedaron separados de la recta.
- Menores hechas: m1, m3, m9 y el título de m6.
- Quedan: m2, m4, m5, m7 (etiquetas de error, afectan la medición), m8, m10 y las cifras de m6.
- No hubo lector en frío, por el tope de gasto. Los dibujos cambiados se miraron en tema claro; el resto en oscuro lo miró el auditor.

## Auditoría de las correcciones (23 dic)

Auditor que no escribió ni la unidad ni las correcciones. Se revisó lo que cambió hasta `6596bfb`.

**Veredicto: entra, con F1 corregida.** No hay errores de física ni de cuentas.

**Rehecho aparte, todo bien**
- Lectura con el valor mostrado: 33 kV → 37,6 pm; 0,56c → 1,207; 8,4 × 10¹⁴ Hz → 3,48 y 1,18 eV; 2 mW a 532 nm → 5,36 × 10¹⁵ por segundo, en 0,06 s 3,22 × 10¹⁴. En pantalla: 5256 K → 552 nm, 32 kV → 38,8 pm.
- Ejemplos cambiados: 2,07 eV y 1,5 × 10¹⁵ Hz; 320 s; 10¹⁵ fotones; 483 nm y 2,57 eV, con sus cuatro distractores; 20 kV; 1,25 h.
- «Ahora tú»: 200 semillas por idea, una sola correcta y sin opciones repetidas; nueve por idea leídas con su explicación.
- 64 µs: la página del CERN Courier dice que la vida del muón en el anillo «was to be only 64 μs». Es valor de diseño. 64 / 2,2 = 29,1.
- Etiquetas de error: las nuevas corresponden a su texto, salvo F2.
- Celular, claro y oscuro: Juega, Predice, Mira, La regla y En el mundo de las seis ideas, y las siete tarjetas cambiadas en claro. Sin rótulos encimados ni textos cortados. El láser se lee como láser.

**Fallas**
- **F1 (media), relatividad, «En el mundo».** El título «Un anillo pensado para alargar la vida del muón» y «Se diseñó para que… su vida media fuera de 64» dan al anillo un propósito que la fuente no dice: era para medir muones, y la vida larga es consecuencia de su rapidez. Parche abajo.
- **F2 (menor), etiquetas que faltaron.** Incertidumbre, «Ahora tú», «falta dividir entre la masa»: IN-DIRECTA → IN-SIN-MASA, como en la práctica. Fotones, «usas mW como si fueran W»: FT-EV → ES-UNIDAD.
- **F3 (menor), «≈» en valores exactos.** «γ ≈ 1» con v = 0, «λmáx ≈ 500 nm» a 5800 K (Mira escribe «= 500 nm»), «λmín ≈ 62 pm» a 20 kV.
- Aviso: `catalogo/pruebas/fisica.json` y `verificar.js` usan RE-OPINION para «marca lo mismo»; en la unidad eso ahora es RE-SIN-GAMMA. No afecta al alumno; conviene unificarlo cuando se rehaga la prueba.

**Parche** (probado en una copia: la prueba de la unidad pasa, 11 de 11):

```diff
--- a/contenido/teoria/fisica/fisica-moderna.js	2026-12-23 14:41:25.338932387 +0000
+++ b/contenido/teoria/fisica/fisica-moderna.js	2026-12-23 14:41:25.385491520 +0000
@@ -107,7 +107,7 @@
     solucion: lineas.map(([texto, ecuacion]) => (ecuacion ? { texto, ecuacion } : { texto })), respuesta: [].concat(respuesta) }, extra);
   const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
 
-  const igR = x => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? '=' : '≈');   // «=» solo si las dos cifras son exactas
+  const igR = (x, d = 2) => { const p = 10 ** d; return Math.abs(x * p - Math.round(x * p)) < 1e-6 ? '=' : '≈'; };   // «=» solo si las cifras que se ven son exactas
 
   // ---------- Idea 1: el efecto fotoeléctrico ----------
   const PHI = 2.3;
@@ -434,7 +434,7 @@
           opciones: opciones(n, [
             { id: 'ev', valor: P * 1e-3 / (HC / lam), error: 'FT-EV', siFuera: t => `Salen ${t} si divides entre la energía en eV sin pasarla a joules.` },
             { id: 'por', valor: P * 1e-3 * En, error: 'FT-SIN-F', siFuera: t => `Salen ${t} si multiplicas la potencia por la energía; se divide.` },
-            { id: 'w', valor: P / En, error: 'FT-EV', siFuera: t => `Salen ${t} si usas mW como si fueran W: mil veces de más.` },
+            { id: 'w', valor: P / En, error: 'ES-UNIDAD', siFuera: t => `Salen ${t} si usas mW como si fueran W: mil veces de más.` },
           ], x => `${cient(x)} por segundo`),
           solucion: { texto: 'Potencia entre la energía de un fotón, en joules.', ecuacion: [N, ' ≈ ', frac(cientP(P * 1e-3), cientP(En)), ' ≈ ', ...cientP(n)] },
         };
@@ -451,7 +451,7 @@
   const curvaT = (Tk, desde) => {
     const lm = WIEN / Tk, pico = planck(lm, Tk), pts = [];
     for (let k = 1; k <= 90; k++) { const l = k * 3000 / 90; pts.push([l, planck(l, Tk) / pico]); }
-    return { curva: { puntos: pts, color: 'h', desde }, punto: { x: lm, y: 1, color: 'i', rotulo: `λmáx ≈ ${f(lm, 0)} nm`, guias: true, desde } };
+    return { curva: { puntos: pts, color: 'h', desde }, punto: { x: lm, y: 1, color: 'i', rotulo: `λmáx ${igR(lm, 0)} ${f(lm, 0)} nm`, guias: true, desde } };
   };
   const negro = (Tks, extra = {}) => {
     const cs = Tks.map(t => curvaT(t));
@@ -526,7 +526,7 @@
       leyenda: [{ s: T, t: 'temperatura del cuerpo, en kelvin' }, { s: lmax, t: 'longitud de onda del pico' }, { s: 'λ', t: 'longitud de onda de la luz' }],
       controles: [{ id: 'T', etiqueta: 'T', color: 'c-h', min: 3000, max: 7000, paso: 1000, inicio: 5000, unidad: 'K', decimales: 0, auto: { velocidad: 1000, modo: 'rebota' } }],
       dibujo: val => ({ datos: negro([val.T]), estado: {} }),
-      lectura: val => ['Con ', T, `\u00a0=\u00a0${f(val.T, 0)}\u00a0K, `, lmax, `\u00a0≈\u00a0${f(WIEN / val.T, 0)}\u00a0nm`],
+      lectura: val => ['Con ', T, `\u00a0=\u00a0${f(val.T, 0)}\u00a0K, `, lmax, `\u00a0${igR(WIEN / val.T, 0)}\u00a0${f(WIEN / val.T, 0)}\u00a0nm`],
       minimo: 3,
       arrastres: [{ id: 'pico', etiqueta: 'pico de la curva', color: 'c-i',
         donde: val => { const g = EJ().geometria(negro([val.T])); return { x: g.X(WIEN / val.T), y: g.Y(1) }; },
@@ -644,7 +644,7 @@
       x: { min: 0, max: 120, paso: 20, nombre: 'λ', unidad: 'pm', decimales: 0 },
       y: { min: 0, max: 1.2, paso: 0.4, nombre: 'Luz, relativa al pico', decimales: 1 },
       curvas: [{ puntos: pts, color: 'i' }],
-      puntos: [{ x: lm, y: 0, color: 'f', rotulo: `λmín ≈ ${f(lm, 1)} pm`, desde: extra.desdeMin || 0 }],
+      puntos: [{ x: lm, y: 0, color: 'f', rotulo: `λmín ${igR(lm, 1)} ${f(lm, 1)} pm`, desde: extra.desdeMin || 0 }],
     }, extra.datos || {});
   };
   // Los niveles sobre un eje de energía. El fotón va como un tramo del largo de su energía (sin flecha: no es el salto);
@@ -720,7 +720,7 @@
       leyenda: [{ s: V, t: 'voltaje que acelera los electrones' }, { s: lmin, t: 'longitud de onda más corta' }, { s: 'λ', t: 'longitud de onda de los rayos X' }],
       controles: [{ id: 'V', etiqueta: 'V', color: 'c-i', min: 20, max: 60, paso: 10, inicio: 30, unidad: 'kV', decimales: 0, auto: { velocidad: 10, modo: 'rebota' } }],
       dibujo: val => ({ datos: espectroX(val.V), estado: {} }),
-      lectura: val => ['Con ', V, `\u00a0=\u00a0${f(val.V, 0)}\u00a0kV, `, lmin, `\u00a0≈\u00a0${f(HC / val.V, 1)}\u00a0pm`],
+      lectura: val => ['Con ', V, `\u00a0=\u00a0${f(val.V, 0)}\u00a0kV, `, lmin, `\u00a0${igR(HC / val.V, 1)}\u00a0${f(HC / val.V, 1)}\u00a0pm`],
       minimo: 3,
       arrastres: [{ id: 'borde', etiqueta: 'borde λ mínima del espectro', color: 'c-f',
         donde: val => { const g = EJ().geometria(espectroX(val.V)); return { x: g.X(HC / val.V), y: g.Y(0) }; },
@@ -914,7 +914,7 @@
       controles: [{ id: 'b', etiqueta: 'v', color: 'c-h', min: 0, max: 0.9, paso: 0.1, inicio: 0.5, unidad: 'c', decimales: 2, auto: { velocidad: 0.2, modo: 'rebota' } }],
       dibujo: val => ({ datos: curvaG([{ x: val.b, y: gam(val.b), color: 'o', guias: true }],
         // El valor va fijo arriba a la izquierda: junto al punto cruzaría la curva.
-        { curvas: curvaG([]).curvas.concat([{ puntos: [[val.b, gam(val.b)], [val.b, gam(val.b)]], color: 'o', rotulo: `γ ≈ ${f(gam(val.b), 3)}`, en: [0.04, 2.9] }]) }), estado: {} }),
+        { curvas: curvaG([]).curvas.concat([{ puntos: [[val.b, gam(val.b)], [val.b, gam(val.b)]], color: 'o', rotulo: `γ ${igR(gam(val.b), 3)} ${f(gam(val.b), 3)}`, en: [0.04, 2.9] }]) }), estado: {} }),
       lectura: val => ['1\u00a0s de Nadia dura ', f(gam(val.b), 3), ' s para Beto'],
       minimo: 3,
       arrastres: [{ id: 'punto', etiqueta: 'punto sobre la curva de γ', color: 'c-h',
@@ -950,10 +950,10 @@
       condicion: 'los dos observadores se mueven uno respecto del otro en línea recta y con rapidez constante. Δt₀ separa dos sucesos que pasan en el mismo sitio para el reloj, y L₀ es el largo medido donde la regla está quieta.',
     },
     mundo: {
-      hecho: 'Un anillo pensado para alargar la vida del muón',
+      hecho: 'El anillo donde el muón vive más',
       parrafos: [
         'El muón es una partícula parecida al electrón, pero inestable: en reposo vive en promedio 2,2 millonésimas de segundo.',
-        'En el laboratorio CERN, en Suiza, se construyó un anillo magnético para hacerlos girar muy rápido. Se diseñó para que, medida desde el laboratorio, su vida media fuera de 64 millonésimas de segundo. Es unas 29 veces más: lo que predice la relatividad a esa rapidez.',
+        'En el laboratorio CERN, en Suiza, se construyó un anillo magnético donde los muones giraban muy rápido. Según el diseño, su vida media sería allí de 64 millonésimas de segundo, medida desde el laboratorio. Es unas 29 veces más: lo que predice la relatividad a esa rapidez.',
       ],
       pregunta: {
         texto: 'Una partícula vive 3 µs en reposo y pasa con γ = 10. ¿Cuánto vive para el laboratorio?',
@@ -1187,7 +1187,7 @@
           opciones: opciones(v, [
             { id: 'sin2', valor: v * 2, error: 'IN-SIN-2', siFuera: t => `Así sale ${t}: olvidaste el 2 de ħ/2.` },
             { id: 'h', valor: v * 2 * Math.PI, error: 'IN-H', siFuera: t => `Así sale ${t}: usaste h en vez de ħ = h/2π.` },
-            { id: 'p', valor: v * m, error: 'IN-DIRECTA', siFuera: t => `${t} es la menor Δp; falta dividir entre la masa.` },
+            { id: 'p', valor: v * m, error: 'IN-SIN-MASA', siFuera: t => `${t} es la menor Δp; falta dividir entre la masa.` },
           ], x => `${cient(x)} m/s`),
           solucion: { texto: 'Δp mínima entre la masa.', ecuacion: [dv, ' = 1,055 × ', diez(-34), ' / (2 · ', ...cientP(m), ' · ', ...cientP(xs * 1e-9), ') ≈ ', ...cientP(v), ' m/s'] },
         };
@@ -1395,7 +1395,7 @@
         consigna: 'Corre el pico de la curva desde 1000 K hasta 10 000 K. La curva gris es el Sol, para comparar.',
         controles: [{ id: 'T', etiqueta: 'T', color: 'c-h', min: 1000, max: 10000, paso: 500, inicio: 3000, unidad: 'K', decimales: 0 }],
         dibujo: val => ({ datos: hornoSol(val.T), estado: {} }),
-        lectura: val => [T, ` = ${f(val.T, 0)}\u00a0K → `, lmax, ` ≈ ${f(WIEN / val.T, 0)}\u00a0nm`],
+        lectura: val => [T, ` = ${f(val.T, 0)}\u00a0K → `, lmax, ` ${igR(WIEN / val.T, 0)} ${f(WIEN / val.T, 0)}\u00a0nm`],
         arrastres: [{ id: 'pico', etiqueta: 'pico de la curva', color: 'c-h',
           donde: val => { const g = EJ().geometria(hornoSol(val.T)); return { x: g.X(WIEN / val.T), y: g.Y(1) }; },
           mover: (pt, val) => ({ T: WIEN / Math.max(1, EJ().geometria(hornoSol(val.T)).Xi(pt.x)) }) }],
```
