# Estrategia de verificación

## Fase 3 · Backend y regresión

**Pruebas reproducibles.** TypeScript estricto, compilación web con y sin configuración y edición autónoma. La suite de Vitest suma 130 pruebas superadas. Se volvieron a ejecutar los 21 recorridos Playwright en la web sin variables y los mismos 21 en el HTML local, todos superados. En `tests/unit/cloud.test.ts` se ejecuta la migración en PostgreSQL integrado con PGlite. Un esquema de Auth de prueba permite simular distintas identidades y permisos. Los casos comprueban denegación de acceso, respaldo privado, importación idempotente, revisión independiente, cambios de turno, reenvíos, límite de 100 puntos, consentimiento y empates, recuentos históricos, congelación de rareza y anulación.

**Ensayo de integración local.** La imagen completa de Supabase excedió el espacio disponible con el controlador VFS de Docker. En el ensayo alternativo se usaron PostgreSQL 17, Supabase Auth v2.199.0, PostgREST v16.8, Mailpit v1.31.3 y un enrutador HTTP de prueba en la interfaz local. Las cuentas fueron ficticias. En Chromium se completó el inicio de sesión por enlace y PKCE, la partida libre, el envío de cinco preguntas de ensayo y su aprobación desde una identidad diferente. Se recibió un informe, se comprobó una partida oficial de 100 puntos, se ocultó y volvió a mostrar el alias y se recuperaron en otro navegador el historial, la colección y el resultado oficial. Se comprobó que al cerrar sesión el invitado no tenía acceso a ese progreso.

Los registros de prueba se descartaron. No se han utilizado participantes reales ni se ha certificado el contenido de competición. No se probaron el flujo de Google con credenciales reales, la entrega de correo externo, la infraestructura alojada ni el rendimiento de producción. Para repetir el ensayo manual consultar [la guía de Supabase](../supabase/README.md).

## Fase 2 · Pruebas ejecutadas

Desde la raíz, con Node 24, npm y Python 3 para el servidor HTTP de pruebas, instalar con `npm ci`. Playwright utiliza Chromium. Se puede instalar con `npx playwright install chromium` o indicar la ruta de un Chromium compatible mediante `CHROMIUM_PATH`. En el entorno de desarrollo se usó `/usr/bin/chromium`.

```sh
npm run typecheck
npm test
npm run build
npm run portable
npm run test:e2e
PORTABLE=1 npm run test:e2e
```

- TypeScript estricto, compilación web estática y edición HTML correctos con Node 24.
- **123 pruebas de Vitest superadas.** Comprueban las posiciones y símbolos, las 100 listas de soluciones, las 11 800 combinaciones de pregunta y elección, los límites del baremo, estados inválidos, bloqueo, confirmación y 1 500 partidas generadas. Otras 240 partidas verifican que el máximo de 100 se puede alcanzar en las tres duraciones. La matriz de filtros incluye primeros 20, grupos, periodos, niveles y temas. Se ensayan migración, reloj, cierre UTC, rachas, experiencia, dominio y exclusión de la práctica.
- **21 pruebas de Playwright superadas en la exportación de Next y las mismas 21 en la edición HTML.** Se usó Chromium. Incluyen partidas completas de 3, 5 y 10 rondas, reto diario con 100 puntos y repetición, copia sin respuestas, revisión de historial y colección, selección, filtros, omisión por reloj, recuperación, cambio de idioma, teclado, símbolos ocultos, pestaña obsoleta y almacenamiento denegado. Siete tamaños de ventana para la partida y cuatro para las páginas del MVP en ambos idiomas.
- Se corrigió una clave duplicada de React que dejaba el enunciado anterior al avanzar. Se volvió a ejecutar la batería completa en ambas ediciones. La prueba de variedad del reto diario cubre 31 fechas y evita que se repita sistemáticamente la pregunta de una posición.
- En un contexto de navegador sin red se completaron cinco rondas sin solicitudes externas. En una pasada adicional de maquetación se comprobó la altura de los 100 enunciados y sus resultados en los dos idiomas a 1366 × 768. Se inspeccionaron capturas de escritorio y móvil.

### Repetir el contraste del banco

Con Python 3.11 o posterior con SQLite y los tres archivos universales de distribución de [las fuentes documentadas](SCIENTIFIC_SOURCES.md), ejecutar desde la raíz del proyecto el comando siguiente. En este ensayo se reprodujeron las 118 posiciones, las 100 listas y los 665 pares. Los archivos externos solo se necesitan para repetir esta verificación.

```sh
python3 scripts/verify_bank.py /ruta/a/las/distribuciones
```

Las pruebas de tamaño usan ventanas de navegador y no acreditan el comportamiento en dispositivos físicos concretos. Faltan pruebas con personas, la segunda revisión científica y lingüística, Firefox, WebKit y auditoría formal con tecnologías de apoyo.

## Plan de verificación por fases

**F0 ejecutada.** Comparación de los 118 pares Z–símbolo, verificación de diez listas con 68 pares pregunta–elemento y comprobación de los seis cálculos del ejemplo global en ambos cortes. Se contrastó el peor consumo posible del orden de cinco preguntas ilustrativo. Las láminas son documentos estáticos. La tabla siguiente conserva el plan de las distintas fases.

| Área | Prueba propuesta | Resultado exigido |
|---|---|---|
| Catálogo · F1 | Comparar los 118 símbolos y posiciones con la referencia elegida, incluidos He, La–Lu, Ac–Lr y Og. | Un Z por símbolo y casilla. Ningún hueco seleccionable. |
| Preguntas · F1 | Validar ambos idiomas, referencias, predicados, pesos, conjuntos esperados y exclusiones frontera. | Igual solución en ambos idiomas, sin duplicados. |
| Generador · F1–2 | Vitest con órdenes pequeños exhaustivos y semillas repetibles en el banco completo. Incluir consumos por fallos y D diminuto. | Siempre existe una solución o se impide comenzar con una razón útil. |
| Rareza · F1–3 | N cero, distribución uniforme, cortes exactos 0,30, 0,60, 1 y 1,50 y K variable. Probar simulación Q04. | Niveles 4, 3, 2 y 1 en las respectivas fronteras. Con tope 20 y nivel máximo disponible 5 dan 16, 12, 8 y 4 puntos. Ningún valor negativo. Sumatorio correcto y baremo congelado. |
| Ronda · F1 | Cambiar elección, fallar, repetir Z, doble clic, retroceder y refrescar tras confirmar. | Una sola entrega y bloqueo incluso en error. |
| Flujo · F1 | Playwright con cinco rondas, ES→EN→ES a mitad, teclado y recarga. Comprobar final, repetición y pérdida de almacenamiento. | Conserva elección, orden, puntuación y estado. Se advierte si no se puede persistir. |
| Progreso · F2 | Repetir preguntas y traducciones, migrar esquema local, abrir dos pestañas y practicar el diario. | Sin XP duplicada ni reinicio artificial de racha o récord oficial. |
| Diario · F2–3 | Misma fecha en dos zonas, cambio a 00:00 UTC, reanudación, intento simultáneo y muestra nueva. | Mismo orden y baremo, una participación oficial por cuenta, práctica aislada. |

## Validación de uso y de servicio

### Ensayo visual y accesible

| Entorno | Situación que hay que verificar |
|---|---|
| 1366 × 768 | Enunciado a dos líneas, tabla íntegra, series y confirmar visibles sin desplazamiento vertical al 100 %. |
| 1920 × 1080 | Longitud legible, foco y resultado sin recorridos innecesarios. |
| Tableta 768 × 1024 | Toque, giro, ampliación y regreso sin perder la elección. |
| Teléfono 390 × 844 y 320 × 568 | Lista, controles de zoom y última fila accesibles. Sin selección por arrastre. |
| Teléfono 844 × 390 | Cabecera y pie adaptados. El foco puede desplazarse hasta cualquier casilla. |

Ejecutar en Chromium, Firefox y WebKit. Complementar pruebas automatizadas con teclado, VoiceOver o NVDA, alto contraste, texto al 200 %, reflujo, movimiento reducido y atención sin reloj. Revisar enunciados largos en ambos idiomas y verificar que ayudas ocultas no reaparezcan mediante búsqueda o lector.

### Pruebas negativas y de carga

- **F3.** Inspeccionar tráfico y HTML previo a la respuesta, denegar puntuaciones del cliente, probar dos envíos concurrentes y el mismo reintento tras perder red. La cuenta A no ve el historial de B. Consultar un ID de versión sin permiso no devuelve soluciones.
- **F4.** Ejecutar anfitrión + 35 jugadores durante cinco rondas, tres veces. Introducir latencia y desconectar cinco participantes antes y después de confirmar. Reunir ráfaga final, entrega exactamente al límite y expulsión. Exigir cero duplicados, cero selecciones visibles antes de cierre y mismo mapa y orden al reconectar. Medir percentil 95 de recepción y revelación con objetivos iniciales de 1 y 2 segundos.
- **F5.** Dos docentes y dos aulas con alias repetidos. Verificar acceso cruzado denegado incluso por exportación, canal y consulta directa. Probar cambios de rol, cierre, plazos en cambio horario, CSV con tildes, saltos, comillas y fórmulas. Comparar aciertos, puntos y denominador con los originales.
- **F6.** Simular restauración de copia, reversión, retirada de pregunta, supresión de cuenta y agotamiento de cuota. Registrar versión, dispositivo, datos sintéticos, esperado, observado y responsable en cada ensayo.

**Salida de fase.** Informar de pruebas ejecutadas, fallidas, omitidas y pendientes. No considerar un plan de pruebas, una captura o una ejecución con cero casos como evidencia de funcionamiento del juego.
