# Historial de 118

## 0.3.0 · Fase 3 · Backend y liga

- Supabase Auth con enlace de correo mediante PKCE, integración opcional de Google y cierre de sesión en el dispositivo.
- Perfiles privados, alias generado, importación voluntaria del historial de invitado y sincronización de partidas terminadas por cuenta. Aislamiento del progreso local entre sesiones.
- Liga de cinco rondas con soluciones reservadas al servidor, puntuación sobre 100, reserva por cuenta y fecha UTC, validación de turno e idempotencia por ronda y elección.
- Rareza calculada en PostgreSQL con resultados comparables y pesos editoriales. Clasificaciones diaria, semanal e histórica con participación voluntaria.
- Panel de revisión independiente, informes de incidencias y retirada de ediciones. Migración SQL con RLS y pruebas de aislamiento, cálculo y moderación.
- El HTML autónomo sigue disponible para uso local. El proyecto no está publicado.

## 0.2.0 · Fase 2 · MVP local

- Portada ilustrada de Atlas de bolsillo, navegación bilingüe y ajustes de juego libre con límites de duración, subconjuntos, temas, ayudas y tiempo.
- Reto diario con fecha UTC, una entrega local, reanudación, racha, copia del resultado sin soluciones y práctica sin recompensas.
- Puntuación de 0 a 100 por partida. La mejor rareza disponible alcanza el tope de cada ronda. Se conservan aciertos y XP independientes.
- 100 preguntas bilingües, 665 pares válidos, 118 fichas, cinco grados de dominio, nueve logros, historial y récords locales.
- Guardado de partidas por modo y migración de la sesión de F1. Recálculo del progreso a partir de las partidas completas.
- Verificación reproducible de fuentes, pruebas del motor, maquetación y flujos completos de las dos ediciones. Pendientes revisión independiente y pruebas con personas.

## 0.1.0 · Fase 1 · Atlas de bolsillo

- Tabla interactiva de 118 elementos, campos ocultos por pregunta, teclado, lista buscable, zoom y gestos de desplazamiento.
- Banco público de 30 preguntas bilingües con explicaciones, fuentes e informe de error copiable.
- Partida inicial, repetición aleatoria, bloqueo incluso tras fallar, puntuaciones estimadas, revelación y resumen revisable.
- Recuperación local versionada, protección entre pestañas y juego temporal si el almacenamiento está bloqueado.
- Aplicación Next.js exportable y edición HTML autónoma. Pruebas de contenido, motor y navegador.

Pendientes de validación con personas la revisión científica y lingüística independiente y el ensayo de comprensión.

## Fase 0 · Propuesta para revisión

- Documento de requisitos, alcance por fases, referencia conceptual, recorridos y riesgos.
- Reglas de disponibilidad, ejemplo de rareza híbrida y separación de aciertos, puntos y experiencia.
- Diez ejemplos bilingües con conjuntos completos de soluciones y registro de fuentes.
- Tres estudios visuales, doce wireframes estáticos y mapa de las 23 pantallas.
- Propuesta técnica, matriz de compatibilidad declarada, estructura futura, datos relacionales, políticas de acceso y pruebas.
- Estimaciones de esfuerzo y gasto, decisiones pendientes e instrucciones de continuidad.

Sin código de aplicación, infraestructura desplegada ni servicios contratados. El prototipo queda sujeto a validación.
