# Hoja de ruta

## Estado de la fase 3

Implementados los bloques 3.1–3.4 en el repositorio. La referencia de ejecución es [la guía de Supabase](supabase/README.md). La web local, el acceso por enlace, el envío por ronda, los resultados y la sincronización entre navegadores se probaron con servicios locales y datos de ensayo. No se ha configurado ningún proyecto remoto.

Antes de una puesta en servicio faltan decisiones de región, tratamiento de datos y presupuesto, configurar correo y credenciales Google, completar la revisión humana del banco privado, probar el proyecto remoto y verificar copias, carga y recuperación. El siguiente desarrollo previsto es F4, salas multijugador. No se han iniciado salas, clases ni publicación.

## Estado de la fase 2

MVP técnico local implementado. El banco de 100 preguntas con 665 soluciones cubre los 118 elementos. Los bloques 2.1–2.5 disponen de pruebas automáticas y revisión visual en Chromium. La nota máxima es de 100 puntos por partida, con aciertos y experiencia independientes. El [informe de pruebas](docs/TESTING.md) especifica los límites de la comprobación.

Siguen abiertas la segunda revisión científica y lingüística, las sesiones formativas con participantes autorizados y la comprobación en dispositivos físicos con tecnologías de apoyo. Antes de avanzar a F3, evaluar dificultad, comprensión del baremo y equidad de los retos. Acordar también privacidad, identidad, presupuesto y región. No se ha iniciado F3.

## Primer corte jugable y MVP

Estimaciones de planificación en jornadas-persona efectivas, incluidas revisión y pruebas de cada bloque. Las tareas son paquetes independientes que se dividen en cambios revisables de una a tres jornadas. Las cifras no son compromisos de fecha.

**F0 · Validada para iniciar el prototipo.** Analizar mecánicas, escribir requisitos, resolver reglas, contrastar diez ejemplos, proponer arquitectura y costes y dibujar alternativas. Se aprobó la dirección visual A.

| Tarea | Entrega y comprobación | Jornadas |
|---|---|---:|
| 1.1 | Resolver matriz de herramientas, fijar versiones y preparar comprobación de tipos. | 1–2 |
| 1.2 | Registrar 118 elementos con nombres ES/EN, posiciones y fuentes. Comparar uno a uno. | 2–3 |
| 1.3 | Validar plantilla editorial y completar 30 preguntas en tres lotes de diez, con segunda revisión. | 5–9 |
| 1.4 | Implementar transición de ronda, bloqueo, generador y rareza inicial. Probar límites y ejemplos. | 3–5 |
| 1.5 | Construir tabla y lista accesible con la dirección elegida. Probar teclado y táctil. | 3–5 |
| 1.6 | Conectar selección, revelación, resumen, cambio de idioma y recuperación local. | 3–5 |
| 1.7 | Completar flujos de navegador, revisión visual y pequeña prueba formativa. | 2–4 |

**F1 · 19–33 jornadas.** Una partida local de cinco rondas completa y repetible sin base externa. Si la mecánica no se entiende, ajustar antes de ampliar contenido.

| Tarea | Entrega y comprobación | Jornadas |
|---|---|---:|
| 2.1 | Añadir 70 preguntas por lotes revisados y auditar cobertura. | 10–18 |
| 2.2 | Construir juego libre rápido, filtros, cuatro niveles, reloj opcional y límites factibles. | 4–6 |
| 2.3 | Preparar reto diario local, práctica y resumen sin pistas. Verificar cambio de día. | 3–5 |
| 2.4 | Añadir fichas, historial, rachas, experiencia, dominio y logros sin duplicados. | 5–8 |
| 2.5 | Ensayar todos los tamaños e idiomas, migración y accesibilidad. | 3–5 |

**F2 · 25–42 jornadas.** MVP local con 100 preguntas aprobadas. Aún no ofrece una clasificación de confianza.

## De la competición a producción

| Tarea | Entrega y comprobación | Jornadas |
|---|---|---:|
| 3.1 | Definir región y políticas, aplicar migraciones privadas y probar RLS con dos cuentas. | 4–7 |
| 3.2 | Incorporar correo y Google, perfiles, consentimiento, importación local y sincronización. | 4–7 |
| 3.3 | Reservar intento diario, sellar baremos y validar entregas y estadísticas en servidor. | 6–10 |
| 3.4 | Clasificaciones, privacidad, panel de revisión, incidencias y anulaciones. | 6–10 |
| 4.1 | Crear sala y acceso con código, QR, alias, admisión y expulsión. | 3–5 |
| 4.2 | Sincronizar reloj, recepción, cierre, reconexión y dos modos de rareza. | 5–9 |
| 4.3 | Mapa, lista equivalente, marcador y podio. Ensayar 35 participantes y fallos de red. | 5–9 |
| 5.1 | Crear clases, códigos, roles, grupos y archivo. Probar aislamiento. | 4–7 |
| 5.2 | Configurar actividades, plazos, intentos, devolución y acceso al directo. | 5–8 |
| 5.3 | Editor bilingüe, tabla de soluciones, pesos, importación, duplicado y vista previa. | 6–10 |
| 5.4 | Implementar métricas, filtros, mapa e informe exportable. Validar CSV con docentes. | 5–9 |
| 6.1 | Auditar accesibilidad, ciencia, privacidad y seguridad. Corregir hallazgos. | 5–10 |
| 6.2 | Medir carga, presupuestos y recuperación. Documentar despliegue y reversión. | 4–7 |
| 6.3 | Piloto controlado con autorización, evaluación y decisión de publicación. | 3–5 |

**Dependencias.** F3 requiere estabilidad de las reglas locales. F4 exige validación remota y recuperación. F5 reutiliza identidades y salas, con autorización específica del centro. F6 exige una auditoría sobre la versión concreta que se quiera publicar. Ninguna fase autoriza por sí misma la puesta en línea.

**Esfuerzo acumulado tras F0.** F3 supone 20–34 jornadas, F4 unas 13–23, F5 unas 20–34 y F6 unas 12–22. En total, 109–188 jornadas, de las cuales 44–75 corresponden al MVP local. Quedan fuera las esperas legales, traducción profesional externa, contratación y crecimiento posterior hasta 500 preguntas.
