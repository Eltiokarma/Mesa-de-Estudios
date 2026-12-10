# Propuesta: «Extrapolación y lectura crítica» (`razonamiento-verbal.extrapolacion`)

10 dic 2026 · Etapa 16 · Encargo: `docs/metodo/unidad/etapa-delegada.md` (criterio delegado). Modelo: `inferencias` (Etapa 14).
Documento corto: la etapa se cortó por créditos antes de escribir la propuesta completa; el guion está en la cabecera de
`contenido/teoria/razonamiento-verbal/extrapolacion.js`.

## Ideas (cuatro, todas con pieza `rv-soporte`)
1. `caso-nuevo` «Llevar la relación a otro caso» (rehecha): folleto de la totora y tres casos · Predice: el chuño, con una condición sin dato («depende»).
2. `condicional` «Si pasa esto, pasa aquello» (rehecha): aviso de la feria del libro; motor de tabla de casos · Predice: el puente abierto (el río no creció).
3. `mundos-posibles` «Qué queda en otro mundo» (rehecha): la escuela de Huancho; motor de dependencias · Predice: efecto con dos causas.
4. `criterio-del-autor` «Lo que el autor aprobaría» (nueva): celulares en clase · Predice: las tareas llevadas a Robótica.

## Decisiones tomadas (Gerson revisa después)
1. Cuatro ideas; la cuarta es nueva (San Marcos pregunta «qué medida aprobaría el autor»). Descartado: voces, fuentes y argumentos de la investigación (son de otras unidades).
2. Tres códigos nuevos, hipótesis: RVX1, RVX2 y RVX3 (fila en el informe; `herramientas/codigos-verbal.js` acepta «RVX»).
3. «Supuesto» no se usa con otro sentido que el de Inferencias; se dice «caso», «cambio», «imagina».
4. Sin ítems `ex-01`/`ex-02`: razonamiento verbal no tiene prueba en `catalogo/pruebas/`.
5. Historia: David Lewis, 1973 (los canguros). «En el mundo»: papas del CIP en un «Marte» simulado, regla 12 del fútbol, simulacros del Indeci y la sentencia 1058-2004-AA/TC (verificados por búsqueda web el 10 dic; conviene releer las fuentes primarias).

## Estado al parar (10 dic)
- **Fase alcanzada:** fases 1 a 5 escritas; faltó el cierre de la fase 5 (capturas miradas y ancho de ecuaciones).
- **Ideas:** las cuatro completas, con 15 ejemplos, 4 hojas de «Así se resuelve», 6 «Ahora tú», Predice, Mira, regla y «En el mundo». Glosario (10 términos), historia y laboratorio (4 mesas).
- **Validador con `calidad: 2` simulada:** 0 problemas (60 semillas); `pendientes`: ninguno. Regla del papel simulada: sin fallas.
- **Práctica:** `plantillas/extrapolacion/` (12 textos, 3 por idea, casos, papel): 22 pruebas en verde, con una vara rebajada y anotada en la prueba: por idea se exige ≤ 50 % (no azar ± 10). Falta ampliar el banco a 6 textos por idea y volver a ± 10.
- **Avance:** `prediccionEX`/`estudiadaEX` en `REHECHAS_E6`, con su prueba (81 en verde en `nucleo/avance.test.js`).
- **Prueba propia** (`extrapolacion.test.js`): al parar, 42 de 43 en verde; la que fallaba era la de fugas (idea 3, «la que más repite», 15 %); se corrigió un texto después y no se alcanzó a ver la corrida entera. «La que menos repite» queda en 11–15 % (azar 25 %): la prueba la tolera hasta azar − 15 y lo dice. Medición propia (`SCRATCH/fugas.js`): fuera de ± 10 quedan idea 1 «la que duda» 36 %, idea 3 «la que niega» 36 % y «menos repite» en ideas 1, 2 y 4.
- **La clave del juez** se generó con un script (palabra que solo trae la correcta) y se leyó una vez; el auditor debe rehacerla leyendo.
- **Falta:** mirar capturas (no se miró ninguna), `herramientas/ecuaciones-ancho.js`, 400 semillas del validador, lector en frío y auditoría, y releer cada clave contra su texto (sobre todo idea 2 sin «otro camino» escrito e idea 3 con «Probablemente»).
- **Cómo retomar:** `npm run -s test:corto -- contenido/teoria/razonamiento-verbal/extrapolacion.test.js 'plantillas/extrapolacion/*.test.js' contenido/teoria/teoria.test.js`; `FUGAS=1` muestra cada regla. Capturas: `MESA_URL=http://localhost:4706 node herramientas/capturas-teoria.js razonamiento-verbal.extrapolacion <carpeta>`.
