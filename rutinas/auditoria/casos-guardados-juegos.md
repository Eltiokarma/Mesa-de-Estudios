# Casos guardados en los «Juega» que cambiaron (23 dic 2026)

Auditor que no escribió el código. Se comparó `6596bfb` con main v336 (`756352d`) en las ocho unidades.

**Veredicto: no entra sin el parche de abajo.** Ningún caso desaparece y `valoresAntes` conserva lo guardado, pero un caso cambia al abrirlo y varios muestran otra cosa que lo que el alumno guardó.

## Qué se probó
- Controles de cada «Juega» y de cada mesa, ids de ideas, mesas, opciones de Predice y retos, por programa, contra v336. Ninguna idea, mesa ni reto falta, y los controles de las mesas son los mismos. Los retos conservan su posición y su condición; solo cambió texto.
- 23 328 casos inventados en Node (todas las combinaciones chicas, muestra en las grandes), guardados con los controles de v336 y pasados por `migrar`: ninguno se pierde, ninguno da NaN ni lanza error, la segunda pasada no cambia nada.
- Predice: Estadística y Análisis combinatorio cambiaron las preguntas y ya tienen su bloque (`prediccionED`, `prediccionCB`; quien terminó las cinco ideas conserva «Ya la estudié»). En las otras seis, la opción correcta es la misma; solo cambió redacción.
- Navegador (celular): siete casos viejos en `localStorage`, abiertos en el laboratorio desde la colección y con «Abrir», antes y después del parche.

## Fallas
1. **Grave. Exponenciales, `inecuaciones`: el caso con base 3 se abre con base 2.** En v336 las bases eran los números 2 y 3; ahora son los textos '2' y '3'. El caso no está en `JUEGOS_CAMBIADOS`. La tarjeta dice «3ˣ > 3 cuando x > 1»; al tocar «Abrir», `T.ajustar` no encuentra la opción y pone la inicial: «2ˣ > 2 cuando x > 1». La prueba del autor no lo ve porque esa idea no está en su lista.
2. **Media-grave. Geometría analítica, `distancia-punto-recta`: los 99 casos posibles quedan iguales.** Lo guardado era el punto P (x; y), no la perpendicular, y todos pasan a `q: 0`. P(5; 4), con d = 3,8, sale como «PQ ≈ 4,47». La mesa `recta-y-punto` muestra el caso exacto, con los mismos rangos.
3. **Media. Otros casos que el juego nuevo no puede mostrar y una mesa libre sí:**

| Juego | Caso viejo | Hoy se ve | Mesa que lo muestra igual |
|---|---|---|---|
| distancia-y-division | 1 : 2, P(−1,33; 0) | 3 : 5, P(−1; −0,75) | reparto-libre |
| pendiente-y-recta | recta vertical (bx = −2) | recta con pendiente | recta-y-punto |
| elipse | c = 4 | c = 3 | elipse-libre |
| graficos | combi 12 de 24, 180° | 12 de 25, 173° | cuatro-barras |
| centrales | dato de 21 a 30 | dato 20 | cinco-datos |
| variaciones | n = 2, 3 o r = 5, 6 | otro n o r | casilleros-libres |
| combinaciones | n = 3 | n = 4 | grupos-ordenes |

**Se quedan aproximados, sin mesa que los muestre:** la ronda de 3 o 5 personas (circular), la parábola con p = 2, las palabras de tres letras y la base 1/2 (que conserva el punto). `valoresAntes` los guarda.

## Parche
Probado en una copia: `juegos-cambiados.test.js` y `avance.test.js`, 112 de 112; las lecturas de los casos mudados se compararon con las de v336 (las 99 distancias, iguales); en el navegador los casos aparecen y se abren con su valor. Conserva `mesaAntes`. `git apply` desde la raíz:

```diff
--- a/nucleo/avance.js	2026-12-23 14:36:32.009728929 +0000
+++ b/nucleo/avance.js	2026-12-23 14:45:35.224304199 +0000
@@ -149,32 +149,39 @@
   }
   // 23 dic 2026: juegos de una idea que siguen con su id pero con otros controles (la unidad se rehízo). Un caso guardado
   // con los controles viejos dejaba de verse, o abría con un valor que ya no existe. Aquí cada idea dice cómo se lee un
-  // caso viejo en el juego nuevo (el más parecido que existe); devuelve null si el caso ya es del juego nuevo. Los
+  // caso viejo en el juego nuevo, o { mesa, valores } si solo una mesa libre lo muestra tal cual; devuelve null si el caso ya es del juego nuevo. Los
   // valores de antes quedan en `valoresAntes`: nada se borra. No lleva marca: aplicarla otra vez no cambia nada.
   const entre = (v, a, b, si) => { const n = v === undefined || v === null || v === '' ? NaN : +v; return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : si; };
   const JUEGOS_CAMBIADOS = {
     'aritmetica.estadistica': {
-      graficos: v => (v.p !== undefined ? null : { c: entre(v.c, 2, 14, 8), p: 5 }),   // «a pie» era 5, fijo
-      centrales: v => (v.orden !== undefined ? null : { u: entre(v.u, 1, 20, 5), orden: 'no' }),
+      graficos: v => (v.p !== undefined ? null : { mesa: 'cuatro-barras', valores: { f0: entre(v.c, 2, 14, 8), f1: 5, f2: 3, f3: 4 } }),   // las cuatro barras de antes
+      centrales: v => (v.orden !== undefined ? null : v.u > 20 ? { mesa: 'cinco-datos', valores: { x1: 2, x2: 4, x3: 4, x4: 9, x5: entre(v.u, 1, 30, 5) } }
+        : { u: entre(v.u, 1, 20, 5), orden: 'no' }),
       dispersion: v => (v.b !== undefined ? null : { a: entre(v.a, 0, 8, 6), b: entre(v.a, 0, 8, 6) / 2 }),   // los de adentro estaban a la mitad
     },
     'algebra.exponenciales-y-logaritmos': {
       // El punto rotulado era (b; 1). La base 1/2 salió: (1/2; 1) en ella es (1/2; −1) en base 2.
       logaritmica: v => (v.y !== undefined ? null : v.b === '1/2' ? { b: '2', y: -1 } : { b: v.b === '3' ? '3' : '2', y: 1 }),
+      // Las bases eran los números 2 y 3; ahora son textos. Sin esto, «Abrir» devolvía la base 3 a la 2.
+      inecuaciones: v => (typeof v.b !== 'number' ? null : { b: String(v.b), c: entre(v.c, -1, 2, 1) }),
     },
     'aritmetica.analisis-combinatorio': {
-      variaciones: v => { const w = { n: entre(v.n, 4, 7, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null : w; },
+      variaciones: v => { const w = { n: entre(v.n, 4, 7, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null
+        : { mesa: 'casilleros-libres', valores: { n: entre(v.n, 2, 10, 5), r: entre(v.r, 1, 6, 2), rep: 'no' } }; },
       circular: v => (v.orden !== undefined ? null : { orden: 'BCD', g: 1 }),   // la misma ronda, girada
       repeticion: v => (v.a !== undefined ? null
         : Object.assign({ num: 'no' }, { ANA: { a: 2, l: 1 }, OSO: { a: 2, l: 1 }, CASA: { a: 2, l: 1 }, PAPA: { a: 2, l: 2 }, LOLA: { a: 1, l: 2 } }[v.p] || { a: 1, l: 1 })),
-      combinaciones: v => { const w = { n: entre(v.n, 4, 6, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null : w; },
+      combinaciones: v => { const w = { n: entre(v.n, 4, 6, 4), r: entre(v.r, 1, 4, 2) }; return w.n === v.n && w.r === v.r ? null
+        : { mesa: 'grupos-ordenes', valores: { n: entre(v.n, 1, 8, 4), r: entre(v.r, 0, 8, 2) } }; },
     },
     'geometria.geometria-analitica': {
-      'distancia-y-division': v => (v.t !== undefined ? null : { t: { '1:1': 4, '1:2': 3, '2:1': 5, '1:3': 2, '3:1': 6 }[v.raz] || 4 }),   // de 8 tramos
-      'pendiente-y-recta': v => (v.bx === undefined || v.bx >= -1 ? null : { bx: -1, by: entre(v.by, -4, 4, 3) }),
-      'distancia-punto-recta': v => (v.q !== undefined ? null : { q: 0 }),   // la perpendicular, que era lo que se guardaba
+      'distancia-y-division': v => (v.t !== undefined ? null : { mesa: 'reparto-libre', valores: { ax: -4, ay: -2, bx: 4, by: 4, m: +String(v.raz || '1:1').split(':')[0], k: +String(v.raz || '1:1').split(':')[1] } }),
+      // Con bx = −2 la recta era vertical, por A(−2; −1); el juego nuevo ya no la permite.
+      'pendiente-y-recta': v => (v.bx === undefined || v.bx >= -1 ? null : { mesa: 'recta-y-punto', valores: { ax: -2, ay: -1, bx: -2, by: +v.by === -1 ? 0 : entre(v.by, -4, 4, 3), px: -1, py: 3 } }),
+      // La recta era 3x + 4y − 12 = 0, por (0; 3) y (4; 0), y lo que se guardaba era el punto P.
+      'distancia-punto-recta': v => (v.q !== undefined ? null : { mesa: 'recta-y-punto', valores: { ax: 0, ay: 3, bx: 4, by: 0, px: entre(v.x, -5, 5, -2), py: entre(v.y, -4, 4, -2) } }),
       parabola: v => (v.p === undefined || v.p <= 1.5 ? null : { p: 1.5, t: entre(v.t, -4, 4, 2) }),
-      elipse: v => (v.c !== undefined ? null : { c: 3, t: entre(v.t, 0, 330, 30) }),
+      elipse: v => (v.c !== undefined ? null : { mesa: 'elipse-libre', valores: { a: 5, b: 3, t: entre(v.t, 0, 345, 60) } }),   // c era 4
     },
   };
   function juegosCambiados(est) {
@@ -185,7 +192,9 @@
       const w = de[idea](c.valores);
       if (!w) continue;
       if (c.valoresAntes === undefined) c.valoresAntes = c.valores;
-      c.valores = w; cambio = true;
+      // Si el juego nuevo no puede mostrar el caso y una mesa libre sí, el caso se muda a esa mesa.
+      if (w.mesa) { c.mesaAntes = c.mesa; c.mesa = w.mesa; c.valores = w.valores; } else c.valores = w;
+      cambio = true;
     }
     return cambio;
   }
--- a/nucleo/juegos-cambiados.test.js	2026-12-23 14:36:32.009784596 +0000
+++ b/nucleo/juegos-cambiados.test.js	2026-12-23 14:45:35.232321657 +0000
@@ -8,7 +8,7 @@
 const rango = (a, b, p = 1) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, k) => a + k * p);
 const VIEJOS = {
   'aritmetica.estadistica': { graficos: { c: rango(2, 12, 2) }, centrales: { u: rango(1, 30) }, dispersion: { a: rango(2, 8, 2) } },
-  'algebra.exponenciales-y-logaritmos': { logaritmica: { b: ['2', '3', '1/2'] } },
+  'algebra.exponenciales-y-logaritmos': { logaritmica: { b: ['2', '3', '1/2'] }, inecuaciones: { b: [2, 3], c: rango(-1, 2) } },
   'aritmetica.analisis-combinatorio': { variaciones: { n: rango(2, 7), r: rango(1, 6) }, circular: { n: rango(3, 5) },
     repeticion: { p: ['SOL', 'ANA', 'OSO', 'PAPA', 'CASA', 'LOLA'] }, combinaciones: { n: rango(3, 5), r: rango(1, 3) } },
   'geometria.geometria-analitica': { 'distancia-y-division': { raz: ['1:1', '1:2', '2:1', '1:3', '3:1'] }, 'pendiente-y-recta': { bx: rango(-2, 5), by: rango(-4, 4) },
@@ -28,13 +28,15 @@
         const est = { coleccion: [{ id: 'x', unidad: u, mesa, nombre: 'mío', valores: Object.assign({}, v) }] };
         A.migrar(est);
         const c = est.coleccion[0];
-        assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`);
-        for (const k of idea.juega.controles) {
+        // Mudado a una mesa libre, el caso se juzga con los controles de esa mesa.
+        const libre = c.mesaAntes && def.laboratorio.find(m => m.id === c.mesa), destino = libre || idea.juega;
+        if (c.mesaAntes) { assert.ok(libre, `${u}/${id} → ${c.mesa}`); assert.equal(c.mesaAntes, mesa); } else assert.ok(A.esCasoDeJuego(c, idea), `${u}/${id} ${JSON.stringify(v)}`);
+        for (const k of destino.controles) {
           const w = c.valores[k.id];
           if (k.opciones) assert.ok(k.opciones.some(o => o.valor === w), `${u}/${id}.${k.id} = ${w}`);
           else assert.ok(w >= k.min && w <= k.max && Math.abs((w - k.min) / k.paso - Math.round((w - k.min) / k.paso)) < 1e-9, `${u}/${id}.${k.id} = ${w}`);
         }
-        idea.juega.dibujo(c.valores); idea.juega.lectura(c.valores);
+        destino.dibujo(c.valores); destino.lectura(c.valores);
         if (c.valoresAntes) assert.deepEqual(c.valoresAntes, v); else assert.deepEqual(c.valores, v);
         assert.equal(c.nombre, 'mío');
         const una = JSON.stringify(est.coleccion); A.migrar(est);
@@ -54,3 +56,21 @@
     assert.deepEqual(est.coleccion[0].valores, valores, `${u}/${id}`); assert.equal(est.coleccion[0].valoresAntes, undefined);
   }
 });
+
+test('lo que el juego nuevo no puede mostrar se muda a una mesa libre que sí: mismo punto, misma razón, misma elipse', () => {
+  const plano = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : Object.values(x)) : '');
+  const lee = (unidad, mesa, valores) => {
+    const est = { coleccion: [{ id: 'x', unidad, mesa, valores }] }; A.migrar(est);
+    const c = est.coleccion[0], m = require(`../contenido/teoria/${unidad.replace('.', '/')}.js`).laboratorio.find(z => z.id === c.mesa);
+    return `${c.mesa}: ${plano(m.lectura(c.valores))}`;
+  };
+  const G = 'geometria.geometria-analitica';
+  assert.match(lee(G, 'distancia-punto-recta', { x: 5, y: 4 }), /^recta-y-punto: .*3,8/);
+  assert.match(lee(G, 'juego-pendiente-y-recta', { bx: -2, by: 3 }), /^recta-y-punto: vertical/);
+  assert.match(lee(G, 'distancia-y-division', { raz: '1:2' }), /^reparto-libre: AP : PB = 1 : 2/);
+  assert.match(lee(G, 'elipse', { t: 60 }), /^elipse-libre: .*4/);
+  assert.match(lee('aritmetica.analisis-combinatorio', 'variaciones', { n: 7, r: 6 }), /^casilleros-libres: .*040/);
+  assert.match(lee('aritmetica.analisis-combinatorio', 'combinaciones', { n: 3, r: 2 }), /^grupos-ordenes: .*3 grupos/);
+  assert.match(lee('aritmetica.estadistica', 'graficos', { c: 12 }), /^cuatro-barras: n = 24/);
+  assert.match(lee('aritmetica.estadistica', 'centrales', { u: 30 }), /^cinco-datos: .*9,8/);
+});
```
