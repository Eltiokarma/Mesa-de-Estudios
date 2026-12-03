# Lector en frío: «Fluidos» (fisica.fluidos)

3 dic 2026. Un lector en frío, que hizo de alumno de 5.º de Juliaca, miró las capturas: 6 ideas con sus momentos y 18 tarjetas de ejemplos. Las capturas se sacaron con `--entera --lector`. Las cuentas que hizo están todas bien.

Lo que más le trabó:
- **Los líquidos se ven iguales.** Agua, aceite y mercurio salen del mismo gris.
- **Notación.** El «Vale si» de empuje trae «V_s», «ρ_L» y «ρ_c» con guion bajo.
- **Fórmulas sin presentar.** ρ y γ, «con capas», el barómetro y el chorro por un agujero aparecen sin haberse visto antes.
- **Colores.** T va del mismo color que P. Q, A, v y m van sin color.
- **Letras que chocan.** d es el recorrido y D el diámetro.
- **Rótulos.** No dice qué rama tiene aceite.
- **Dibujos que contradicen los números.** El tubo angosto se ve cuatro veces más delgado, el «ancho» no se ve ancho y la cota de 1 cm parece ser lo que baja el émbolo chico.
- **Objetos que no se reconocen.** El buzo parece un pez; además, la manguera vacía, el chorro, la botella sin cuello, el tronco cúbico, el río en un balde, unos circulitos bajo el ladrillo y un rectángulo gris detrás de la piedra.
- **Flechas.** Quedan fuera de la piedra, y «E = 1 N» sale tachado.
- **Números.** «3.000 N» parece llevar punto, pero es el techo del auto que lo corta.
- **«= constante»** queda partido.
- **Tarjetas sueltas:**
  - 05: rótulo encimado y paso de kPa a Pa sin explicar;
  - 08: Datos que sobran;
  - 15: dos frases que no se entienden.

## Correcciones de la ronda 1

### Prioritarias

| Lo que señaló | Cómo quedó | Archivo |
| --- | --- | --- |
| Guion bajo a la vista | El «Vale si» de empuje quedó sin guion bajo: «el líquido está quieto y el cuerpo está quieto, entero bajo el líquido o flotando en él…». Una prueba nueva revisa todo el texto visible de la unidad (Lee, Juega, Predice, Mira, regla, mundo, ejemplos y glosario) | `fluidos.js`, `fluidos.test.js` |
| Líquidos del mismo gris | Cada líquido tiene su tono: agua clara, aceite más oscuro y rayado (patrón), mercurio oscuro. Su nombre va escrito en la figura: «agua», «aceite» o «mercurio» en el fondo de la U, en el canal de la prensa, en la cubeta del barómetro, en el balde y en el tubo | `fis-fluidos.js` |
| ρ y γ sin presentar | Mira 1 dice «ρ (la letra griega «ro»)». Un paso nuevo presenta γ con el ladrillo: «γ = ρ · g = 2000 · 10 = 20 000 N/m³», la letra griega «gamma» | `fluidos.js` |
| «Con capas» | Paso nuevo en Mira 2, con aceite sobre agua: 4000 + 3000 = 7000 Pa, con su figura | `fluidos.js` |
| El barómetro | Ya estaba en el paso 5 de Mira 3, con su figura (76 cm en Lima y 47 cm en Juliaca). El lector solo ve el primer paso. Se deja así | — |
| Chorro por un agujero (Torricelli) | Paso nuevo en Mira 6: un tanque con un agujero a 1,25 m da 5 m/s, sacado de Bernoulli entre la superficie y el agujero. La regla lo dice en palabras y en su ecuación | `fluidos.js` |
| T del mismo color que P | T va en tinta en el texto, la leyenda, las respuestas y la lectura del dinamómetro. Hay una prueba | `fluidos.js`, `fis-fluidos.js`, `fluidos.test.js` |
| Q, A, v y m sin color | No se cambió, y es una decisión de la sesión que Gerson revisa. m y v van en tinta en Dinámica. Con P en naranja (como en Gases), h en violeta y F en carmín, no queda un color seguro: el verde no va junto al naranja ni al carmín. Pintar solo el juego rompería «un color por variable» en el resto de la idea | cabecera de `fluidos.js` |
| d de recorrido y D de diámetro | El recorrido de un émbolo pasa a ser x (x₁, x₂). D sigue siendo el diámetro. Se cambió en la tabla de letras, en la propuesta y en el papel de la prensa | `fluidos.js`, `propuesta-fisica.md`, `plantillas/fluidos/papel.json` |
| Vasos comunicantes: ramas sin rótulo, y el 1 y el 2 sin dibujar | Cada rama lleva el nombre de su líquido. En la regla se lee «1: aceite» y «2: agua», con las cotas «h₁ = 10 cm» y «h₂ = 8 cm». En el ejemplo 3.14 el líquido desconocido dice «líquido» | `fluidos.js`, `fis-fluidos.js` |
| Tubo angosto cuatro veces más delgado | El dibujo es de perfil, así que el alto dibujado es el diámetro. Ahora sale de √(área): con la mitad del área, el tubo se ve con 0,71 del diámetro. Con 4 cm y 2 cm de diámetro sale la mitad | `fis-fluidos.js` |
| El «ancho» no se ve ancho | Ahora el ancho ocupa toda su ranura, la boca del embudo es más angosta y la botella tiene hombros y cuello | `fis-fluidos.js` |
| La cota de 1 cm parece ser lo que baja el émbolo chico | Ahora va a la derecha del émbolo grande. La flecha de F₂ va dentro del aceite, empujando el émbolo hacia arriba | `fis-fluidos.js` |
| Tarjeta 05: «300 kPa» encimado; salto de 200 kPa a 200 000 Pa | El buzo está más a la izquierda y los rótulos llevan halo. La solución pasa a pascales en su propia ecuación (200 kPa = 200 000 Pa), y «1 kPa = 1000 Pa» va en los Datos | `fluidos.js`, `fis-fluidos.js` |
| Tarjeta 08: los Datos sobran | Se quitó «P₀ ≈ 63 kPa»: el enunciado ya da 0,62 atm | `fluidos.js` |
| Tarjeta 15: «0,8 veces menos denso» y «11 N resta 9 N» | Ahora dice «el aceite tiene 0,8 veces la densidad del agua, y el empuje también es 0,8 veces», con las dos cuentas en su ecuación. Lo de 11 N quedó como «11 N resta los dos empujes, 5 N y 4 N» | `fluidos.js` |

### Después

| Lo que señaló | Cómo quedó |
| --- | --- |
| El buzo parece un pez | Se redibujó: nada de lado, con máscara, tanque en la espalda, brazo, dos piernas con aletas y burbujas que suben. Sigue marcado como dibujo de prueba |
| Manguera vacía en Lee | Ahora tiene agua en las dos ramas, con su nivel y el rótulo «manguera transparente con agua» |
| Chorro con el dedo | La manguera tiene rayas, el dedo tiene uña y rótulo («dedo»), y el chorro termina en gotas. El caudal del caño va debajo de la manguera |
| Botella sin cuello | Ahora tiene hombros y cuello, y el ejemplo 2.14 marca los 0,9 m |
| Tronco cúbico y río en un balde | Ahora el tronco es un cilindro con su corte (anillos) y el río va de orilla a orilla, con el rótulo «agua del río» |
| Medios circulitos bajo el ladrillo | Se quitaron (eran bordes de arena levantada) |
| Rectángulo gris detrás de la piedra | Se quitó. Ahora el agua tiñe solo la parte hundida de la piedra, con su forma |
| Flechas de peso y empuje fuera de la piedra; «E = 1 N» tachado | Las flechas salen del centro del cuerpo y los rótulos van fuera de él. Todos los rótulos de la pieza llevan halo del color de la tarjeta |
| «3.000 N» contra «3 000 N» | No era un punto: el techo del auto cruzaba el rótulo. Con el halo y F₂ dentro del aceite ya no pasa |
| «= constante» partido | El corte cae antes del «=» (nunca después). `ecuaciones-ancho` no encuentra cortes malos |
| Tarjeta 02: «el peso se llama F» | La solución dice «peso = m · g» |
| Tarjeta 09: «1200 copia los 12 cm» | Se cambió por un error real: «unos 429 kg/m³ divide entre las dos columnas sumadas» |

Ningún dibujo pierde su marca de prueba (`data-prueba`). Gerson decide después cuáles reemplaza.
