# Modelo relacional inicial

## Esquema efectivo en F3

La [migración versionada](../supabase/migrations/20261222000100_atlas.sql) es la referencia ejecutable. El esquema `atlas_private` contiene ocho tablas con RLS y permisos directos revocados. `profiles` enlaza con Auth. `backups` guarda partidas personales. `questions` contiene entradas bilingües con autor y revisor distintos. `challenges` e `items` fijan día, orden y niveles. `attempts` y `answers` registran los intentos y puntuaciones verificadas. `reports` referencia entregas existentes.

La función `public.atlas` usa un entorno de resolución de nombres fijo, valida la identidad por `auth.uid()` y limita las operaciones de revisor. Las tablas privadas no se exponen al navegador. No se acepta un identificador de propietario para cambiar de cuenta. La clasificación solo devuelve alias, totales y puesto. La administración de permisos y la revisión de la política de conservación quedan fuera del cliente.

Las tablas normalizadas de las secciones siguientes son una propuesta de evolución.

## Catálogo, identidades y evidencia

Diseño para PostgreSQL a partir de F3. En las fases locales se conservan los mismos identificadores de ciencia, pregunta, versión y evento. Las claves simples `id` son UUID salvo Z, códigos y fechas. PK identifica la clave primaria, FK la referencia y U una restricción de unicidad. Las fechas operativas llevan zona y se comparan en UTC.

| Relación | Claves, campos y restricciones principales |
|---|---|
| profiles | PK id → auth.users. Alias público opcional, idioma, privacidad privada inicial, zona y fecha. No duplicar correo. |
| role_grants | PK usuario + rol de plataforma. FK a profiles. Solo servicio autorizado otorga profesor, revisor o administrador. El rol de clase se determina por membresía. |
| elements | PK z entero 1…118, símbolo U, periodo 1…7, grupo 1…18 nullable, bloque, familia, fila y columna de presentación únicas. No inventar grupo para las series separadas. |
| element_translations | PK z + idioma, FK elements. Nombre, aplicaciones y curiosidades con procedencia. |
| scientific_references | PK id, institución, título, localizador, edición, licencia y fecha de consulta. U localizador + edición. |
| element_facts | PK id, FK z y referencia. Propiedad, valor o intervalo, unidad, condiciones, incertidumbre y estado medido, estimado, predicho o desconocido. U z + propiedad + condiciones + referencia. |
| questions | PK id estable, categoría, tipo, propietario y clase opcional. Alcance editorial o docente. Archivo lógico. |
| question_versions | PK id, FK pregunta, U pregunta + versión. Nivel, predicado, condiciones, máscara, revisión, autor, revisor y marcas de tiempo. Inmutable al aprobar. |
| question_translations | PK versión + idioma. FK question_versions. Enunciado y explicación obligatorios. |
| question_answers | PK versión + z. Ambas FK. Cada fila es una solución con peso positivo. Explicaciones por idioma en answer_translations con FK compuesta. |
| question_domain y question_sources | Tablas de unión versión + z permitido y versión + referencia respectivamente. Claves compuestas y FK a ambos extremos. |
| question_reports | PK id, FK versión, autor opcional, motivo, estado y resolución. Índice por estado y creación. |

Validar al aprobar en una transacción las dos traducciones, referencias, coherencia del dominio, dos o más respuestas, pesos normalizables y revisor distinto del autor. Vincular cada explicación a su solución. No publicar versiones retiradas.

## Partidas, instantáneas y progreso

| Relación | Claves y restricciones principales |
|---|---|
| rule_sets y cohorts | PK id en ambas. Versión de puntos, cortes y m inmutables. Cohorte U por huella de condiciones normalizadas, dominio, posición y modo. |
| eligible_exposures | PK id, FK cuenta, versión, cohorte y respuesta. U respuesta. Registro de primera exposición y elegibilidad. Bloquear por cuenta y contexto al comprobar la ventana móvil. |
| question_statistics | PK versión + cohorte + fecha de corte + z, FK a solución. Contar aciertos elegibles por Z, derivar N por suma. |
| rarity_snapshots | PK id, FK versión, cohorte y reglas, corte y origen. Detalle snapshot_items con PK instantánea + z, conteos, pesos, K, nivel y puntos. FK cruzadas impiden incluir otra versión. |
| daily_challenges | PK día UTC, reglas, vigencia y estado. daily_items une día + posición 1…5 + orden de reserva con versión e instantánea compatible. Cinco titulares distintos al publicar. |
| game_sessions | PK id, modo, configuración congelada, FK opcionales a día o actividad, estado, revisión, apertura y cierre. Una sesión por sala. |
| game_players | PK id, FK sesión y perfil opcional, alias de sesión, estado, intento y día oficial si procede. U parcial cuenta + día para participación oficial. |
| game_rounds | PK id, FK sesión, versión, instantánea y posición. U sesión + posición. Plazo, estado y revisión. Una ronda local de sala obtiene instantánea al cerrar. |
| player_answers | PK participación + ronda. FK compuestas con sesión común, FK z nullable solo en omisión. U participación + operación y U parcial participación + z si confirmado. Estado, recepción, acierto, nivel y puntos ≥ 0. |
| progress_events | PK id, FK cuenta y origen, U cuenta + origen + tipo. Distinguir importado y verificado. |
| player_progress y player_elements | PK cuenta y PK cuenta + z respectivamente. Agregados derivados. element_contexts con U cuenta + z + pregunta lógica para dominio. |
| achievements y player_achievements | PK código de logro y PK cuenta + código. Criterio versionado, fecha y evento. |

Índices para historial por cuenta y fecha, turnos por sesión y estado, ventanas de exposición por cuenta, versión, cohorte y tiempo, estadísticas por corte y clasificación por día y puntos. Los resúmenes de clasificación se derivan de intentos oficiales completos, nunca de campos escritos por el jugador. Fechas de cierre posteriores a apertura. Cada instantánea pertenece exclusivamente a su versión.

## Salas, clases y aislamiento

| Relación | Claves y restricciones principales |
|---|---|
| live_rooms | PK id, FK única sesión, anfitrión, clase opcional, código activo U, caducidad, visibilidad y modo de rareza. |
| live_participants | PK sala + participación de la misma sesión, alias U por sala, huella de credencial de retorno, última presencia y revocación. Nunca almacenar el token en claro. |
| classrooms | PK id, FK propietario, nombre, vigencia, código rotatorio y archivo. |
| classroom_members | PK clase + perfil, rol, alias U por clase, estado y fecha de admisión. |
| class_groups y group_members | Grupo con PK id y U clase + id. Miembro con PK grupo + perfil y FK compuestas que fuerzan pertenencia a la misma clase. |
| assignments | PK id, FK clase y autor miembro docente, U clase + id. Versión, ajustes congelados, inicio, fin, límite positivo de intentos y política de devolución. |
| assignment_items y assignment_targets | PK actividad + orden y actividad + grupo respectivamente. FK versión autorizada y grupos de la misma clase. Sin grupos se asigna a toda la clase. |
| assignment_attempts | PK actividad + miembro + número. FK compuestas a actividad y miembro de la misma clase, FK única a participación. Reservar bajo bloqueo transaccional. |
| audit_events | PK id, actor, acción, recurso, fecha, motivo y resultado. Retención limitada, sin contenido de respuesta ni identificadores personales superfluos. |

Índices sobre cada FK de búsqueda, membresías por perfil y estado, actividades por clase y ventana y plazas activas por sala. Revalidar membresía en lectura, escritura, exportación y suscripción. Un cambio de clase no reasigna el historial.

### Relaciones principales

- Un elemento tiene muchas traducciones y propiedades. Preguntas y elementos se relacionan muchos a muchos a través de respuestas por versión.
- Un reto contiene posiciones y referencias a versiones. Una sesión reúne participantes y rondas. Cada pareja participante–ronda admite una entrega.
- Una sala controla una sesión compartida. Una actividad privada reúne muchos intentos individuales o una sesión síncrona. Cada resultado conserva su contexto.
- El progreso y los informes son proyecciones reconstruibles a partir de eventos autorizados. No reutilizar como identificador público un ID académico.

## Permisos, transacciones y migraciones

**RLS por defecto denegatoria** en toda tabla expuesta. Comprobar tanto lectura y modificación de filas existentes como valores nuevos mediante políticas de entrada. Mantener soluciones, recuentos sensibles, roles y calificación en esquema privado sin permisos directos del cliente.

| Actor | Acceso permitido | Acceso denegado |
|---|---|---|
| Invitado | Catálogo público, práctica local y plaza temporal autorizada | Perfiles ajenos, banco cerrado e intentos oficiales |
| Jugador | Preferencias propias y sus resultados revelados. Vistas públicas autorizadas | Editar puntuación, roles, versiones u otros perfiles |
| Estudiante | Sus actividades vigentes, entregas propias y devolución habilitada | Soluciones anticipadas, compañeros, informes individuales ajenos |
| Profesor | Clases con membresía docente activa, preguntas propias, asignaciones e informes de ese ámbito | Datos de otra clase, concederse roles o publicar en banco global |
| Anfitrión | Controles de su sala, conteos y resultados al cierre | Elecciones individuales abiertas, credenciales de retorno |
| Revisor | Banco editorial, fuentes e incidencias limitadas | Datos de aula por el mero hecho de revisar |
| Administrador | Operaciones justificadas y auditadas por privilegio específico | Acceso universal implícito desde un navegador |

Usar vistas que respeten permisos del solicitante. Las funciones privilegiadas tienen ruta de búsqueda fija, permisos mínimos de ejecución, identidad derivada de la sesión y alcance comprobado. Una clave con capacidad de omitir RLS solo puede residir en servidor y exige autorización explícita en cada operación.

### Orden de migraciones propuesto

1. Identidad, roles, esquema privado, ciencia, versiones y revisiones. Activar políticas y revocar permisos amplios en la misma migración.
2. Reglas, cohortes, instantáneas, retos, sesiones y respuestas. Añadir unicidad parcial, funciones de confirmación, cierre y recuperación.
3. Progreso, importaciones, logros y vistas de clasificación. Conciliar agregados con eventos.
4. Salas y políticas de canales. En F5 añadir clases, FK pendientes, asignaciones y exportación. Antes de F5 ningún recurso admite un ámbito de clase activo.
5. Ensayar migración sobre copia sin datos personales, ejecutar pruebas negativas con dos clases y dos cuentas, comprobar restauración y aplicar cambios compatibles antes de retirar campos.

Al borrar un perfil, revocar sesiones, suprimir credenciales y datos identificativos según política acordada. Conservar agregados solo si son realmente anónimos. La retirada de una pregunta referencia el histórico sin borrarlo en cascada.
