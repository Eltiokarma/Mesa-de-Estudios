# Corrección de mesas del laboratorio · Aritmética (22 dic 2026, segunda parte)

Dos unidades: `aritmetica.mcd-y-mcm` (pregunta abierta 3) y `aritmetica.mezclas-y-aleaciones` (pregunta abierta 9).
Capturas en `/tmp/claude-0/s/505738692566/scratchpad/corr/<unidad>/`. Ninguna Predice cambió.

Dos cosas quedan para quien coordina, las dos en MCD y MCM:

1. **Los retos de la mesa retirada no pasaron a la mesa nueva.** El contrato admite de 1 a 6 retos por mesa
   (`nucleo/teoria.js:415`, `docs/teoria.md:187`) y la mesa nueva ya tiene 6. Los dos retos están escritos y probados
   más abajo, listos para pegar si se sube el tope.
2. **Hace falta una migración en `nucleo/avance.js`** para los casos guardados en la mesa retirada: sin ella, un caso
   viejo se abre mal desde Perfil. Está escrita y probada aparte, más abajo.

## aritmetica.mcd-y-mcm · «Ladrillos que arman un cubo» (id `ladrillos-cubo`), retirada; queda «¿MCD o MCM? Cinco escenas» (id `caja-que-se-llena`)

- Cambios:
  - El laboratorio tenía cinco mesas, con `ladrillos-cubo` en segundo lugar → tiene cuatro: `caja-que-se-llena`, `cintas-libres`, `tres-combis` y `euclides` (`contenido/teoria/aritmetica/mcd-y-mcm.js:2864`) — la escena «Ladrillos» de la mesa nueva hace lo mismo, con ladrillos dibujados y rótulos con unidad. «Tres combis» se queda.
  - Salieron `mesaLadrillos`, `datosLadrillos` y `cierra`, que solo usaba esa mesa → en su lugar queda un comentario que dice qué salió y por qué (`mcd-y-mcm.js:2643`).
  - `laboratorioIdeas` tenía `'ladrillos-cubo': ['mcm-coinciden']` → ya no (`mcd-y-mcm.js:2871`). La idea 2 conserva dos mesas: `caja-que-se-llena` y `tres-combis`.
  - `requiere` pedía `/nucleo/kit/piezas/ari-cubitos-3d.js` → ya no (`mcd-y-mcm.js:2810`) — ninguna mesa ni juego de la unidad usa esa pieza. El archivo no se borró: lo usan otras seis unidades de Aritmética. `/plantillas/fracciones/motor.js` se queda, porque lo necesita `nucleo/mcdmcm3d.js`.
  - `version` 0.4.0 → 0.4.1.
  - Prueba de la unidad: una prueba nueva fija las cuatro mesas, que `laboratorioIdeas` coincide con ellas y que nadie pide ya la pieza de cubitos; la prueba de la mesa nueva suma tres lecturas de la escena «Ladrillos» calculadas a mano (`mcd-y-mcm.test.js`).
- Retos de la mesa nueva frente a `main` (`git show origin/main:contenido/teoria/aritmetica/mcd-y-mcm.js`): **ninguno cambió de número.** Los retos 1 a 5 son los cinco de «La caja que se llena», en el mismo orden y con el mismo sentido; el 6 es el que agregó la Mesa 7, al final. El 1 dice ahora «Llena justo la caja…» (antes «Llena la caja…»), y el 3 comprueba «dos cubos» con el producto de las partes, que equivale a lo de antes. No hubo nada que devolver a su lugar.
- Cómo se guardan los logros y los casos (leído en `app/teoria.js`, sin editarlo):
  - Logros: `est.teoria[unidad].lab.logradas[idDeMesa]` es una lista de posiciones de reto (desde 0). «Visto con ayuda»: `lab.ayudas[idDeMesa][posición] >= 2`. La pantalla solo lee la lista de la mesa abierta (`app/teoria.js:1182` y `1186`). `nucleo/avance.js` no mira los logros del laboratorio.
  - Casos: `est.coleccion` es una lista de `{ id, unidad, mesa, valores, nombre, fecha, version }` (`app/teoria.js:1276`). El registro de una mesa filtra por `unidad` y `mesa` (`:1108`); Perfil lista todos los de la unidad (`app/app.js:926`) y al tocar uno abre el laboratorio con `mesas.find(m => m.id === caso.mesa) || mesas[0]` y le pone sus valores (`app/teoria.js:1106` y `1345`).
- Qué le pasa a quien tenía algo en `ladrillos-cubo` (probado en la app con un estado sembrado: mesa vieja abierta, retos 1 a 3 logrados, el 4 visto con ayuda, un caso guardado):
  - **Logros: quedan huérfanos y no se muestran mal.** `lab.logradas['ladrillos-cubo']` sigue en el estado y nadie lo lee. La mesa nueva dice «Reto · 1 de 6», que es lo que ese alumno logró en ella: no aparece marcado ningún reto que no hizo. Pierde de vista los que hizo en la mesa vieja, porque no tienen dónde mostrarse.
  - **Mesa abierta:** `lab.mesa === 'ladrillos-cubo'` cae en la primera mesa. Bien.
  - **Caso guardado: se muestra mal.** Sigue en «Tu colección» de Perfil. Al abrirlo, la app abre la mesa nueva en la escena «Caja» con A, B y C del ladrillo (2, 3 y 4) y «Tu medida» en 5, la lectura dice «Cubos de 5 cm: no cabe ninguno» y Luma dice «Tu caso «Mi cubo de 12» está como lo dejaste.», que es falso. Además el caso no sale en el registro de ninguna mesa, así que no se puede quitar, y cuenta para el tope de 40. Captura: `/tmp/claude-0/s/505738692566/scratchpad/corr/mcd-y-mcm/pc-1333-x-huerfano-caso.png`.
- Migración que hace falta (en `nucleo/avance.js`; no la escribí ahí). Va dentro de `migrar(est)`, después de las de `REHECHAS_E6`, con su marca para que corra una sola vez:

  ```js
  // 22 dic 2026 (auditoría del laboratorio): en MCD y MCM salió la mesa `ladrillos-cubo`; su escena vive en la mesa
  // `caja-que-se-llena` (caso «ladrillos»). Los casos guardados se mudan con sus valores traducidos (L pasa a ser «Tu
  // medida»). Los logros de la mesa vieja se quedan guardados sin mostrarse: sus retos no pasaron a la mesa nueva.
  if (mesaRetirada(est, { marca: 'mesaLadrillosMCD', unidad: 'aritmetica.mcd-y-mcm', de: 'ladrillos-cubo', a: 'caja-que-se-llena',
    valores: v => ({ caso: 'ladrillos', a: v.a, b: v.b, c: v.c, m: v.L, t: 0 }) })) cambio = true;
  ```

  y la función, junto a `sinHuella`:

  ```js
  // Una mesa del laboratorio que sale y cuya escena queda en otra mesa de la misma unidad. Muda los casos guardados
  // (est.coleccion) con `valores(viejos)`, y la mesa abierta. `retos` ({ posición vieja: posición nueva }) es opcional:
  // solo si los retos pasaron a la mesa nueva, lleva los logrados y los vistos con ayuda. Una sola vez (marca).
  function mesaRetirada(est, { marca, unidad, de, a, valores, retos }) {
    if (est[marca] >= 1) return false;
    est[marca] = 1;
    const lab = est.teoria && est.teoria[unidad] && est.teoria[unidad].lab;
    if (lab) {
      if (lab.mesa === de) lab.mesa = a;
      const viejas = lab.logradas && lab.logradas[de], ay = lab.ayudas && lab.ayudas[de];
      if (retos && Array.isArray(viejas)) {
        const n = lab.logradas[a] = Array.isArray(lab.logradas[a]) ? lab.logradas[a] : [];
        for (const k of viejas) if (retos[k] !== undefined && !n.includes(retos[k])) n.push(retos[k]);
      }
      if (retos && ay && typeof ay === 'object') {
        const n = lab.ayudas[a] = lab.ayudas[a] || {};
        for (const k of Object.keys(ay)) if (retos[k] !== undefined) n[retos[k]] = Math.max(n[retos[k]] || 0, ay[k]);
      }
    }
    for (const c of Array.isArray(est.coleccion) ? est.coleccion : []) {
      if (c && c.unidad === unidad && c.mesa === de) { c.mesa = a; c.valores = valores(c.valores || {}); }
    }
    return true;
  }
  ```

  - Por qué los valores caben: la mesa vieja tenía largo, ancho y alto de 2 a 6 y lado de 2 a 60; la nueva tiene A y B de 2 a 12, C de 2 a 8 y «Tu medida» de 1 a 60. `t: 0` es un valor del control y con 0 la escena se ve armada.
  - Probada aparte en `/tmp/claude-0/s/505738692566/scratchpad/corr/migra.js` (`node` ese archivo: «migración: bien, 7375 casos»): para toda la grilla de la mesa vieja, el caso mudado da en `nucleo/mcdmcm3d.js` lo mismo que daba `MotorFracciones.cuboDeLadrillos` (cierra o no, es el MCM o no, cuántos ladrillos y cuántos por lado); corre una sola vez; no toca casos de otra mesa ni de otra unidad; no falla con un estado vacío.
  - Vista en la app con el estado ya mudado: el caso abre la escena «Ladrillos» con el cubo de 12 cm, «6 × 4 × 3 = 72 ladrillos (MCM)», sale en el registro de la mesa y se puede quitar (`…/corr/mcd-y-mcm/pc-1333-x-migrado-caso.png` y `cel-360-x-migrado-caso.png`).
  - Efecto lateral: un alumno con 6 casos en cada mesa queda con 12 en la mesa nueva. Los ve todos; al guardar otro, la pantalla le pide reemplazar uno (el tope de 6 se mira al guardar).
  - Sugerencia de prueba para `nucleo/avance.test.js`: los cuatro `assert` del final de `migra.js` (caso mudado, caso de otra mesa intacto, segunda corrida sin efecto, estado vacío).
- Regla 3: la mesa abre igual que antes (escena «Caja», 12 × 8 × 6 con cubos de 5: «sobran 2, 3 y 1 cm»). No toqué consigna, lectura ni retos. Las Predice 1 y 2 usan 24 y 36 m, y 12 y 18: la mesa no las muestra.
- Sin corregir:
  - **Pasar uno o dos retos de la mesa vieja al final de la nueva.** Los escribí como retos 7 y 8, con su prueba, y el validador común los rechazó: «laboratorio 1 (caja-que-se-llena): invitaciones: lista de 1 a 6». La mesa ya tiene seis. Subir el tope es cambiar `nucleo/teoria.js:415` y `docs/teoria.md:187`, que no me tocan, así que los saqué. Si se sube a 8, van tal cual después del reto 6 (los comprueba el motor de la mesa nueva, `r3` es `McdMcm3D.cuenta`):

    ```js
    { texto: 'En la escena Ladrillos, cierra un cubo justo que no sea el más chico posible.',
      testigo: [{ caso: 'ladrillos', a: 12, b: 8, c: 6, m: 48, t: 12 }],
      logrado: v => v.caso === 'ladrillos' && r3(v).exacto && !r3(v).mejor,
      bien: 'Ese lado es múltiplo de las tres medidas, y hay un cubo más chico.',
      pista: 'Arma el cubo más chico y después duplica su lado.' },
    { texto: 'En la escena Ladrillos, arma un cubo de 60 cm que sea el más chico posible.',
      testigo: [{ caso: 'ladrillos', a: 12, b: 10, c: 5, m: 60, t: 12 }],
      logrado: v => v.caso === 'ladrillos' && r3(v).mejor && v.m === 60,
      bien: 'Con ese ladrillo, ningún cubo de menos de 60 cm cierra.',
      pista: 'Prueba un ladrillo de 12 × 10 × 5 cm.' },
    ```

    Son los retos 2 y 3 de la mesa vieja, con el mismo sentido. Con ellos puestos pasaron estas comprobaciones, hechas a mano: MCM(12, 8, 6) = 24, así que el cubo de 48 cumple el primero y los de 24 y 36 no; MCM(12, 10, 5) = MCM(3, 4, 5) = 60 cumplen el segundo, y 6 × 4 × 2 con cubo de 60 no (su MCM es 12). El testigo del segundo es 12 × 10 × 5 y no 3 × 4 × 5 porque con este salen 3600 ladrillos y la escena solo dibuja los de tres aristas; con aquel salen 360 y se ven todos. Los «bien» no escriben la regla de la idea 2 (ni «mayor exponente» ni «el menor múltiplo común»). Si entran, la migración lleva además `retos: { 1: 6, 2: 7 }`, y así quien los logró en la mesa vieja los ve logrados en la nueva; el caso está probado en `migra.js`.
  - Los tres problemas de gravedad baja del informe (la tira de los faros sin números, la escala de la tarima, «Tiempo» fuera de los faros): son de la escena, no de este encargo.
- Pruebas:
  - `node --test nucleo/mcdmcm3d.test.js nucleo/kit/piezas/arit-mcdmcm-3d.test.js contenido/teoria/aritmetica/mcd-y-mcm.test.js nucleo/kit/piezas/ari-cubitos-3d.test.js` → todas pasan (84 pruebas con las tres de mezclas, 0 fallas).
  - `timeout 170 node --test --test-name-pattern="mcd-y-mcm" contenido/teoria/teoria.test.js` → pass 1, fail 0.
  - `npm run catalogo` → `app/datos/catalogo.json` ya no lista `ari-cubitos-3d.js` en esta unidad. El mismo comando regeneró tres glosarios (`aritmetica`, `fisica`, `razonamiento-matematico`) con cambios que no son míos.
- Visto en la app: las cinco escenas en computadora y celular (`ver-mesa.js`, sin errores de JS); la lista de mesas, que ya no trae «Ladrillos que arman un cubo»; el estado sembrado con logros y caso huérfanos; el caso ya mudado. Abrí: `pc-1333-03-ladrillos-giro.png`, `pc-1333-x-lista-mesas.png`, `cel-360-x-lista-mesas.png`, `pc-1333-x-huerfano-caso.png`, `pc-1333-x-migrado-caso.png`, `cel-360-x-migrado-caso.png`. Mejor «después»: `/tmp/claude-0/s/505738692566/scratchpad/corr/mcd-y-mcm/pc-1333-x-lista-mesas.png` (computadora) y `/tmp/claude-0/s/505738692566/scratchpad/corr/mcd-y-mcm/cel-360-x-lista-mesas.png` (celular).
- No miré: las capturas de Caja, Poza, Bandejas y Faros (no las toqué; solo revisé su texto en `texto.txt`); el tema oscuro; la migración corriendo dentro de `nucleo/avance.js` (la probé como función suelta y sembrando en la app el estado ya mudado); qué hace el servidor de cuentas al unir un estado mudado con uno viejo de otro celular; las mesas «Rollos», «Tres combis» y «Euclides».

## aritmetica.mezclas-y-aleaciones · «La media en equilibrio» (id `balanza-3d`)

- Cambios:
  - «Pintura» juntaba pintura blanca (0 % de azul) con pintura azul (60 %) → junta **pintura celeste (20 % de azul) con pintura azul (50 %)** (`nucleo/mezclas3d.js:22`) — ya no repite la forma del refresco (0 % con 100 %): ahora la mesa tiene un caso con dos concentraciones intermedias, que es el que más cae. La regla va de 20 a 50 con una marca cada 5 puntos (`divisiones` 12 → 6).
  - Reto 4, mismo número y mismo sentido (va el doble de la más clara): «Prepara una pintura con 20 % de azul.» → «Prepara una pintura al 30 % de azul.»; bien «Va el doble de blanca: 20 está a 20 de 0 y a 40 de 60.» → «Va el doble de celeste: 30 está a 10 de 20 y a 20 de 50.»; pista «El 20 está más cerca de 0 que de 60: hace falta más pintura blanca.» → «El 30 está más cerca de 20 que de 50: hace falta más pintura celeste.» (`contenido/teoria/aritmetica/mezclas-y-aleaciones.js:2326`) — con 20 % y 50 % la meta vieja era uno de los ingredientes. Los retos 1, 2, 3 y 5 no cambiaron.
  - El tarro de la izquierda era blanco (`#f6f5f0`) → es celeste (`#a6bfde`, el tono que queda a 2/5 del camino entre el blanco y el azul del otro tarro) (`nucleo/kit/piezas/arit-mezclas-3d.js:21`) — el objeto tiene que decir lo mismo que el rótulo. La carta de tonos y la muestra de la pared salen de esos dos colores y cambian solas.
  - Al tocar una pila decía «3 L, a 20 %.» → dice «3 L, al 20 %.» en los casos de porcentaje (`arit-mezclas-3d.js:112`); el café sigue con «3 kg, a S/ 24.».
  - `version` 0.2.0 → 0.2.1.
- Lenguaje: la teoría de la unidad dice «al 30 % de azúcar», «al 40 % de zumo» y «concentración»; la mesa dice «al 30 % de azul» y «Azul en la mezcla: 30 %». **No usé «grados».** La teoría solo la nombra en un ejemplo, como la forma en que algunos exámenes escriben la concentración («una mezcla de 35° tiene 35 % de líquido puro»), sin decir de qué líquido; fuera de las mezclas alcohólicas esa escritura no existe, y en una pintura sería falsa. El porcentaje de azul sí es verdadero: la celeste es 1 parte de azul con 4 de blanca y la azul es mitad y mitad, y al juntarlas por litros el azul se promedia tal como dice la regla. La palabra «alcohol» no aparece, y la prueba nueva lo vigila en todo lo que la mesa muestra.
- Cálculo aparte (a mano, sin el motor): 2 L al 20 % traen 0,4 L de azul y 1 L al 50 %, 0,5 L; son 0,9 L en 3 L, 30 %. Con 6 L y 3 L: 1,2 + 1,5 = 2,7 L en 9 L, 30 %. Con 1 L y 1 L: 0,7 L en 2 L, 35 %. Con 3 L y 6 L, como abre la escena: 0,6 + 3 = 3,6 L en 9 L, 40 %. Con 1 L y 5 L: 0,2 + 2,5 = 2,7 L en 6 L, 45 %. Con 9 L y 1 L: 1,8 + 0,5 = 2,3 L en 10 L, 23 %. El reto 4 sale con 2 y 1, 4 y 2, 6 y 3, y 8 y 4.
- Regla 3: la mesa sigue abriendo en «Café». La pintura abre con 3 L y 6 L y la lectura dice «La regla todavía cae a la derecha» hasta que el apoyo llega; ahí dice «Azul en la mezcla: 40 %». Las Predice de la unidad usan S/ 30 y 42, almíbar al 30 % que hierve, quinua de S/ 9 y 15 y refresco al 40 % que se retira y se repone: ninguna es juntar 20 % con 50 %.
- Sin corregir:
  - El texto alternativo del lienzo no se actualiza cuando el apoyo llega: con la regla ya a nivel y la lectura en «30 %», el `aria-label` sigue diciendo «El apoyo todavía no está en su sitio». Ya pasaba antes y en los cuatro casos; el motor da el texto correcto y quien no lo refresca es la pieza al mover sin rearmar. No lo toqué: es de la pieza viva, no de la pintura.
  - El reto se da por logrado al poner las cantidades, antes de que el apoyo llegue. Ya pasaba en los cinco retos.
  - Lo del informe que es del veredicto 2D (girada, los objetos tapan el apoyo): espera a Gerson.
- Pruebas:
  - `nucleo/mezclas3d.test.js`: las medias de la pintura rehechas a mano (30, 45, 35, 23 y 40) y una prueba nueva que fija 20 y 50, la marca cada 5 puntos, los rótulos, el texto alternativo entero, que la media nunca sale del tramo y que el único caso con 0 % es el refresco.
  - `contenido/teoria/aritmetica/mezclas-y-aleaciones.test.js`: prueba nueva de la mesa (lecturas de la pintura, el reto 4 con siete parejas de cantidades, los otros cuatro retos en su lugar, ningún reto cumplido al abrir, y nada de bebidas, «grados», «°» ni «blanca» en lo que muestra la mesa).
  - `node --test nucleo/mezclas3d.test.js nucleo/kit/piezas/arit-mezclas-3d.test.js contenido/teoria/aritmetica/mezclas-y-aleaciones.test.js` → pass 40, fail 0.
  - `timeout 170 node --test --test-name-pattern="mezclas-y-aleaciones" contenido/teoria/teoria.test.js` → pass 1, fail 0.
- Visto en la app: los cuatro casos en computadora y celular (`ver-mesa.js`, sin errores de JS), y la pintura con clics y toques reales: escena «Pintura», tres veces «Otro reto» hasta el reto 4, «Pista», C₁ a 2 y C₂ a 1, hasta «✓ Lo lograste · 1 de 5» y Luma con el «bien». Abrí: `pc-1333-02-pintura.png`, `cel-360-02-pintura.png`, `pc-1333-x-pintura-reto4.png`, `cel-360-x-pintura-reto4.png` y `pc-1333-x-pintura-reto4-giro.png`. Mejor «después»: `/tmp/claude-0/s/505738692566/scratchpad/corr/mezclas-y-aleaciones/pc-1333-x-pintura-reto4.png` (computadora) y `/tmp/claude-0/s/505738692566/scratchpad/corr/mezclas-y-aleaciones/cel-360-x-pintura-reto4.png` (celular).
- No miré: el tema oscuro; las capturas de Café, Refresco y Oro (no cambiaron; revisé su texto en `texto.txt`); el celular girado; «Muéstrame» en el reto 4; el texto al tocar una pila en pantalla (lo cambié en el código y pasa la prueba de la pieza, pero no lo toqué con el dedo). Con la luz de la escena el celeste se ve azul grisáceo: se distingue del azul, pero es un objeto de prueba y Gerson puede querer otro tono.
