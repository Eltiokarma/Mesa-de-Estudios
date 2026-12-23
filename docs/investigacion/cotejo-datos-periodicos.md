# Cotejo de datos periódicos (22 dic 2026)

Afinidades electrónicas y radios de dos mesas 3D: «La tabla en columnas» (`nucleo/periodica3d.js`) y «La maqueta de las tendencias» (`nucleo/tendencias3d.js`). Se habían puesto sin acceso a la web.

## Resultado

- **Ningún valor cambió.** Las dos mesas tienen los mismos números para todo elemento que comparten (radio, ionización, electronegatividad y afinidad, del H al Kr).
- **Por decidir: el galio.** La app dice 41 kJ/mol (0,43 eV, el dato del CRC 2014). El dato nuevo es 0,301 eV, 29 kJ/mol. Las medidas originales que hay que abrir para confirmarlo parecen ser Gibson y otros (Phys. Rev. A 100, 052512, 2019) y Tang y otros (J. Chem. Phys. 152, 114303, 2020): arXiv:2102.12705 las cita para el grupo del galio, sin decir el valor. Como el indio ya usa su medida nueva, lo coherente sería actualizar también el galio. Si se cambia, en «La maqueta de las tendencias» aparece una excepción más (Ga → In sube de 29 a 37); en «La tabla en columnas», ninguna.
- Con el dato nuevo, el Sc (17), el Ti (7) y el Cr (65) cambian en 1 kJ/mol. No mueve ninguna tendencia.
- **Atribuciones corregidas.** La medida del indio es de 2010, no de 2014. Las afinidades de la unidad «Propiedades periódicas» se atribuían a la figura de OpenStax §6.5, y no son esas: OpenStax da F −322, Si −120, P −74, Cl −348 y H −72.

## Nivel de cotejo

| Grupo | Nivel | Con qué |
|---|---|---|
| Afinidad, H a Kr y Rb a Xe | 2: compilación | El artículo de Andersen, Haugen y Hotop (1999) **no se pudo abrir**. Que cada valor esté ahí queda sin verificar |
| Afinidad del Te | 1: medida original | Haeffler y otros, arXiv:physics/9703012: 1,970876(7) eV |
| Afinidad del In | 2: artículo que cita la medida | Chen y otros, arXiv:2102.12705, tabla III: 383,92(6) meV, de Walter y otros, Phys. Rev. A 82, 032507 (2010) |
| Afinidad de H, B, C, O, F, Al, Si, P, S, Cl | 2, por otra vía | Tabla I de arXiv:physics/9902026 (valores experimentales): coincide con la app |
| Radios del periodo 5 | 2: compilación y cálculo | El artículo de Clementi, Raimondi y Reinhardt (1967) **no se pudo abrir**. Los radios de las compilaciones no citan su origen; los exponentes de mendeleev sí citan ese artículo |

## Fuentes abiertas

- **CRC**: `mendeleev-1.4.0-py3-none-any.whl` (PyPI), `mendeleev/elements.db`, columna `electron_affinity`. Cita el CRC Handbook 2014 (Haynes); para He, Be, N, Ar y Xe, a Andersen (2004), con valores negativos de iones metaestables; para el Co, una medida de 2016.
- **Dato nuevo**: `pymatgen_core-2026.12.15.tar.gz` (PyPI), `periodic_table.json.gz`, «Electron affinity». No cita su origen.
- **Otras**: `elementy-0.0.18` coincide con pymatgen en el Ga y el In, y con el CRC en el Sc (no se sabe si es independiente). `molmass-2026.11.1` trae valores más viejos: Ga 0,41 e In 0,404 eV.
- **Radios**: pymatgen, «Atomic radius calculated»; elementy, `radius_calculated`; mendeleev, tabla `screeningconstants` (cita a Clementi 1963 y 1967).
- **OpenStax**: `openstax/osbooks-chemistry-bundle`, Chemistry 2e, texto alternativo de la figura de afinidades de §6.5.

## Afinidad electrónica

Energía liberada en kJ/mol; las fuentes, en eV → kJ/mol (× 96,485). «—»: el elemento no está en esa mesa. «Sin anión»: la app no dibuja columna; es coherente con las fuentes, que dan un valor negativo o ninguno.

| Elemento | Tabla en columnas | Maqueta | CRC (mendeleev) | Dato nuevo (pymatgen) | Veredicto |
|---|---|---|---|---|---|
| 1 H | 73 | 73 | 0,7542 → 72,8 | 0,7542 → 72,8 | coincide |
| 2 He | sin anión | sin anión | −19,7000 → −1900,8 | −0,5200 → −50,2 | coincide: ninguna da un anión estable |
| 3 Li | 60 | 60 | 0,6180 → 59,6 | 0,6180 → 59,6 | coincide |
| 4 Be | sin anión | sin anión | −2,4000 → −231,6 | −0,5200 → −50,2 | coincide: ninguna da un anión estable |
| 5 B | 27 | 27 | 0,2797 → 27,0 | 0,2797 → 27,0 | coincide |
| 6 C | 122 | 122 | 1,2621 → 121,8 | 1,2621 → 121,8 | coincide |
| 7 N | sin anión | sin anión | −1,4000 → −135,1 | −0,0700 → −6,8 | coincide: ninguna da un anión estable |
| 8 O | 141 | 141 | 1,4611 → 141,0 | 1,4611 → 141,0 | coincide |
| 9 F | 328 | 328 | 3,4012 → 328,2 | 3,4012 → 328,2 | coincide |
| 10 Ne | sin anión | sin anión | sin dato | −1,2200 → −117,7 | coincide: ninguna da un anión estable |
| 11 Na | 53 | 53 | 0,5479 → 52,9 | 0,5479 → 52,9 | coincide |
| 12 Mg | sin anión | sin anión | sin dato | −0,4200 → −40,5 | coincide: ninguna da un anión estable |
| 13 Al | 42 | 42 | 0,4328 → 41,8 | 0,4328 → 41,8 | coincide |
| 14 Si | 134 | 134 | 1,3895 → 134,1 | 1,3895 → 134,1 | coincide |
| 15 P | 72 | 72 | 0,7466 → 72,0 | 0,7466 → 72,0 | coincide |
| 16 S | 200 | 200 | 2,0771 → 200,4 | 2,0771 → 200,4 | coincide |
| 17 Cl | 349 | 349 | 3,6127 → 348,6 | 3,6127 → 348,6 | coincide |
| 18 Ar | sin anión | sin anión | −11,5000 → −1109,6 | −1,0200 → −98,4 | coincide: ninguna da un anión estable |
| 19 K | 48 | 48 | 0,5015 → 48,4 | 0,5015 → 48,4 | coincide |
| 20 Ca | 2 | 2 | 0,0245 → 2,4 | 0,0246 → 2,4 | coincide |
| 21 Sc | 18 | — | 0,1880 → 18,1 | 0,1794 → 17,3 | coincide con el CRC; el dato más nuevo difiere en −1 kJ/mol |
| 22 Ti | 8 | — | 0,0790 → 7,6 | 0,0755 → 7,3 | coincide con el CRC; el dato más nuevo difiere en −1 kJ/mol |
| 23 V | 51 | — | 0,5250 → 50,7 | 0,5277 → 50,9 | coincide |
| 24 Cr | 64 | — | 0,6660 → 64,3 | 0,6759 → 65,2 | coincide con el CRC; el dato más nuevo difiere en 1 kJ/mol |
| 25 Mn | sin anión | — | sin dato | −0,5200 → −50,2 | coincide: ninguna da un anión estable |
| 26 Fe | 15 | — | 0,1510 → 14,6 | 0,1532 → 14,8 | coincide |
| 27 Co | 64 | — | 0,6623 → 63,9 | 0,6623 → 63,9 | coincide |
| 28 Ni | 112 | — | 1,1560 → 111,5 | 1,1572 → 111,6 | coincide |
| 29 Cu | 119 | — | 1,2350 → 119,2 | 1,2358 → 119,2 | coincide |
| 30 Zn | sin anión | — | sin dato | −0,6200 → −59,8 | coincide: ninguna da un anión estable |
| 31 Ga | 41 | 41 | 0,4300 → 41,5 | 0,3012 → 29,1 | **las fuentes se contradicen**: sin cambio, marcado |
| 32 Ge | 119 | 119 | 1,2327 → 118,9 | 1,2327 → 118,9 | coincide |
| 33 As | 78 | 78 | 0,8040 → 77,6 | 0,8045 → 77,6 | coincide |
| 34 Se | 195 | 195 | 2,0207 → 195,0 | 2,0206 → 195,0 | coincide |
| 35 Br | 325 | 325 | 3,3636 → 324,5 | 3,3636 → 324,5 | coincide |
| 36 Kr | sin anión | sin anión | sin dato | −1,0200 → −98,4 | coincide: ninguna da un anión estable |
| 37 Rb | — | 47 | 0,4859 → 46,9 | 0,4859 → 46,9 | coincide |
| 38 Sr | — | 5 | 0,0480 → 4,6 | 0,0521 → 5,0 | coincide |
| 49 In | — | 37 | 0,3000 → 28,9 | 0,3839 → 37,0 | coincide con la medida de 2010 (fuente abierta en arXiv) |
| 50 Sn | — | 107 | 1,1121 → 107,3 | 1,1121 → 107,3 | coincide |
| 51 Sb | — | 101 | 1,0460 → 100,9 | 1,0474 → 101,1 | coincide |
| 52 Te | — | 190 | 1,9709 → 190,2 | 1,9709 → 190,2 | coincide |
| 53 I | — | 295 | 3,0590 → 295,2 | 3,0590 → 295,2 | coincide |
| 54 Xe | — | sin anión | −0,0560 → −5,4 | −0,8200 → −79,1 | coincide: ninguna da un anión estable |

## Radios del periodo 5 (pm)

El radio calculado es el del máximo del orbital externo, n²·a₀ / (Z − σ), con los exponentes de Clementi. La fórmula se probó del H al Kr: queda a 2 pm o menos de la tabla.

| Elemento | App | pymatgen y elementy | Calculado | Diferencia con la app | Veredicto |
|---|---|---|---|---|---|
| 37 Rb | 265 | 265 | 265,4 (5s) | 0,4 | coincide |
| 38 Sr | 219 | 219 | 217,9 (5s) | −1,1 | coincide |
| 49 In | 156 | 156 | 156,2 (5p) | 0,2 | coincide |
| 50 Sn | 145 | 145 | 145,3 (5p) | 0,3 | coincide |
| 51 Sb | 133 | 133 | 132,4 (5p) | −0,6 | coincide |
| 52 Te | 123 | 123 | 122,4 (5p) | −0,6 | coincide |
| 53 I | 115 | 115 | 113,9 (5p) | −1,1 | coincide |
| 54 Xe | 108 | 108 | 106,5 (5p) | −1,5 | coincide |
