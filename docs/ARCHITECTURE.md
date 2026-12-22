# Arquitectura técnica propuesta

## Fase 3 · Web conectada

`app/page.tsx` decide al compilar entre la experiencia local y `src/cloud/Connected.tsx`. La interfaz utiliza Supabase Auth y PostgREST. El cliente solo recibe URL y clave publicable. Las operaciones competitivas pasan por `public.atlas`, implementada en la [migración](../supabase/migrations/20261222000100_atlas.sql). No hace falta un servidor de Next.js con credenciales privilegiadas.

Cada identidad abre una instancia distinta del juego y su propia clave de IndexedDB. El invitado conserva `session-v2`. La cuenta utiliza `profile-v3-<uuid>`. Al iniciar sesión, terminar partidas, recuperar conexión, volver a la ventana o pulsar Actualizar se envían lotes de hasta 50 partidas terminadas y se recorre el historial remoto en páginas de 100. Las partidas se deduplican por cuenta y milisegundo de finalización. Las diarias locales cuentan una vez por fecha al combinar el historial. Dos partidas que terminen en el mismo milisegundo para la misma cuenta pueden colisionar. Las partidas locales en curso siguen en el dispositivo.

La liga mantiene una fuente de verdad propia. Al abrir el reto el servidor elige cinco preguntas aprobadas, guarda el orden y las rarezas y reserva un intento por cuenta y día. Un bloqueo de fila serializa cada envío. Repetir el mismo turno y Z devuelve el estado actual. Una elección diferente en un turno ya respondido se rechaza. Solo se devuelven las soluciones de rondas confirmadas. La tabla de resultados se vuelve a consultar al cambiar de filtro o actualizar la cuenta. Las notas de diseño que siguen incluyen propuestas de fases futuras.

## Implementación local de fase 2

Next.js App Router exporta una página estática. La interfaz React y la edición HTML compilada con esbuild comparten `Atlas`. TypeScript estricto 5.9.3 ofrece una base conocida para Next y Vitest. Las versiones exactas figuran en el archivo de bloqueo. CSS controla la geometría, los temas y las transiciones sin dependencias de animación. Un diccionario tipado ES/EN evita rutas y proveedores de idioma para una única vista. Se distribuyen las dos familias tipográficas localmente.

El perfil local de `src/domain/player.ts` contiene idioma, modo activo, historial y tres partidas independientes (libre, diaria y práctica). Cada partida fija edición, día UTC, filtros, orden de preguntas, turno, respuestas, selección y fechas de vencimiento y finalización. El valor cero representa una omisión por tiempo. Los puntos se derivan de las respuestas con `src/domain/scoring.ts`. El resumen, los récords y el dominio se recalculan desde las partidas terminadas. La práctica queda fuera del historial.

El primer acceso al reto de una fecha UTC utiliza la edición 2.0 y un generador determinista de orden. Su semilla depende de la fecha numérica y del banco de esa edición. Se descartan cinco extracciones iniciales para evitar correlaciones entre fechas cercanas. El manifiesto de cada partida conserva el orden al reanudar. Las dos traducciones comparten preguntas y soluciones. El reloj y los datos del navegador son manipulables. No se otorga validez competitiva a esos resultados.

IndexedDB conserva la clave `session-v2` en la base `118-atlas`, almacén `games`. Si falta, se intenta migrar `session-v1` al modo libre. Se conserva el idioma, se reconstruye el total y se usa la fecha de importación si la sesión terminada carecía de marca de tiempo. Una transacción de idb-keyval compara la revisión antes de sustituir la instantánea. Si otra pestaña avanzó, se recupera su partida. Se escribe el resultado junto con la última respuesta, incluso si aún no se mostró el resumen. Una edición incompatible requiere migración explícita. Los datos inválidos se señalan y se puede empezar de nuevo.

Las secciones siguientes conservan la propuesta original y distinguen los servicios futuros.

## Un motor y dos formas de ejecutar la partida

El prototipo utiliza un navegador, un conjunto de datos públicos revisados y almacenamiento del dispositivo. La competición incorpora después una autoridad de servidor. Ambos se apoyan en reglas puras, deterministas y verificables sin React. No hace falta crear cuentas de proveedores para evaluar el primer ciclo.

| Capa | Responsabilidad | Límite |
|---|---|---|
| Web · Next.js App Router | Rutas localizadas, vistas públicas y carga de la sesión | Solo el tablero, controles y estado interactivo requieren componentes de cliente. |
| Interfaz · React | Tabla, selección, foco, ampliación, resultados y gráficos | Proyecta el estado. Ningún componente decide si se ha acertado. |
| Dominio · TypeScript estricto | Generación, restricciones, transición de estados, puntuación, progreso | Funciones sin acceso implícito al reloj, red, traducciones ni almacenamiento. Reciben los datos y la semilla. |
| Ciencia y contenido | Identificadores, evidencia, preguntas, versiones, condiciones y traducciones | El banco de práctica puede viajar al navegador. El competitivo se carga solo en servidor. |
| Aplicación | Iniciar, reanudar, enviar, cerrar, revelar, importar y exportar | Adaptadores independientes para reloj, persistencia, identidad y eventos. |
| Datos locales | IndexedDB para instantáneas e historial. Preferencias de idioma en almacenamiento local | Transacción única por confirmación. Si falla la escritura, anunciar modo temporal y permitir continuar. |
| Datos remotos · F3 | Rutas de servidor, PostgreSQL, Supabase Auth y políticas por fila | Identidad, permisos y verificación de entregas. Sin claves privadas en el cliente. |
| Eventos · F4 | Supabase Realtime en canales de sala privados | Distribuye avisos de cambio. La base transaccional conserva el estado autoritativo. |
| Analítica · F5 | Vistas con permisos del solicitante, agregados y CSV | Conjunto de datos educativo aislado, sin telemetría individual pública. |

### Recorrido de la misma acción

**Local.** Confirmar → comprobar estado y bloqueo → calcular → guardar respuesta, turno y progreso en una transacción → mostrar resultado. Si otra pestaña avanzó, leer la revisión vigente.

**Competición.** Confirmar → enviar ID de ronda, Z e identificador de operación → autenticar y verificar en servidor → transacción bloqueada → responder con recibo o resultado permitido. Los porcentajes y soluciones se entregan solo al revelarse la ronda.

## Compatibilidad y dependencias

Inspección de metadatos de [npm](https://registry.npmjs.org/) mediante la ruta `/<paquete>/latest` y campos `engines`, `peerDependencies` y `dependencies`. Versiones observadas en la sesión de planificación. Son candidatas de evaluación, sin instalación ni compilación del juego.

| Paquete observado | Lectura de compatibilidad y recomendación |
|---|---|
| Node 24.22.3 y npm 11.19.1 | Disponibles en el entorno. Proponer Node 24.x y fijar versión y archivo de bloqueo al validar la F1. |
| Next 16.5.3, React y React DOM 19.3.1 | Next declara Node ≥ 20.9 y admite React 19. React DOM pide React ^19.3.1. Mantener el par alineado. |
| TypeScript 7.1.2 y tipos de React 19.3.4 | El motor de Node satisface el mínimo del paquete. Falta validar compilador, generación de rutas y herramientas de Next. Probar una versión anterior soportada si aparece incompatibilidad. |
| next-intl 4.17.4 | Declara Next 16 y React 19 entre sus pares. Compartir claves ES/EN y formatos locales. |
| Tailwind CSS y adaptador PostCSS 4.3.5 | Misma versión. Comprobar la salida de PostCSS, colores forzados y navegadores de los centros. CSS para geometría del tablero. |
| Motion 15.0.3 | Admite React 19. Diferir mientras basten transiciones CSS y movimiento reducido. |
| Vitest 5.1.2 y Vite 8.4.5 | Vitest admite Node 24 y Vite 8. Vite permite Node ≥ 22.12. Mantener Vitest separado del empaquetado de Next. |
| Playwright Test 1.66.1 | Pide Node ≥ 20 y satisface el par opcional de Next ^1.51.1. Instalar navegadores solo cuando se autorice la fase ejecutable. |
| Supabase JS 2.121.0 y SSR 0.12.7 | Node ≥ 22 para el cliente. SSR requiere JS ^2.114.0. Aplazar hasta F3 y verificar cookies y sesión renovada. |

### Decisión de integración

Antes de fijar la matriz, volver a resolver metadatos, revisar avisos de seguridad y compatibilidad real en el alojamiento, validar instalación limpia, tipos, compilación y una partida en dos idiomas. No forzar pares incompatibles. PostgreSQL, Auth y Realtime pertenecen al mismo servicio propuesto para reducir operación. Comprobar versiones y límites del plan en F3. Vercel es candidato, sin contrato ni publicación decididos.

## Sincronización, errores y confianza

### Contratos mínimos

| Operación | Envía o recibe el jugador | Protección |
|---|---|---|
| Abrir o recuperar | Modo, preferencias, ID opaco, revisión, enunciado actual y ayudas permitidas | El servidor decide el manifiesto y el vencimiento. Nunca envía claves de solución ni semillas que permitan reconstruirlas. |
| Confirmar | Participación, ronda, Z y clave de operación | Validación de dominio y bloqueo bajo transacción. Si se pierde la respuesta se consulta el recibo antes de repetir. |
| Cerrar y revelar | Revisión nueva, acierto, puntos y alternativas autorizadas | Una transición por ronda, con reloj de base de datos. En sala el cierre es común. |
| Reconectar | Sesión autenticada o credencial temporal vinculada a la plaza y última revisión | Recuperar estado completo filtrado, descartar mensajes atrasados, renovar suscripción y deduplicar. |
| Sincronizar | Historial local consentido y eventos identificados | Importar una vez como progreso no competitivo. Sin sobrescribir datos verificados ni conceder puestos. |

### Controles operativos

Un anfitrión inicia mediante una acción autorizada. El servidor publica instante de inicio y fin, mientras cada dispositivo dibuja su reloj local. Cualquier envío con hora de recepción en base igual o posterior al cierre se rechaza. Una tarea de respaldo y la primera lectura tras vencer pueden solicitar el mismo cierre idempotente si falla el anfitrión. No depender de procesos residentes en una función efímera.

En directo agrupar avisos de recuento y evitar lecturas por segundo y participante. Tras una desconexión prolongada mostrar si la respuesta consta como recibida. Limitar intentos de códigos, usar códigos aleatorios caducables y tokens distintos para reanudar. Expulsar revoca también la suscripción. Los canales solo llevan información que todos sus destinatarios pueden ver.

Las respuestas privadas no aparecen en HTML, componentes serializados, nombres de rutas, cachés compartidas, trazas o respuestas de error. Deshabilitar almacenamiento compartido de vistas personales. Comprobar origen en mutaciones con cookies, limitar uso, renovar sesiones y registrar incidentes sin credenciales. Configurar CSP y conexiones cifradas.

**Límite real.** Un reto común puede sufrir intercambio de soluciones fuera del juego. El servidor evita manipular los puntos y leer por adelantado el banco reservado. No puede impedir que otra persona revele su propia partida. Usar actividades supervisadas si la evaluación requiere más garantías.

## Estructura futura del repositorio

Propuesta de fases posteriores. En F2 los módulos reales son `app/`, `src/content/`, `src/domain/`, `src/local/`, `src/ui/`, `src/i18n.ts`, `scripts/` y `tests/`. No se crean capas de servidor en esta etapa.

| Ruta propuesta | Contenido y regla de dependencia |
|---|---|
| `app/[locale]/` | Inicio, modos, partida, resultados, colección, ayuda y preferencias. Rutas de sala, aula y revisión diferidas. |
| `app/api/` | Transporte autenticado, mutaciones, validación de entradas y respuestas filtradas desde F3. |
| `src/domain/game/` | Estado, acciones, reloj inyectado y validación de turnos. |
| `src/domain/questions/` | Predicados, filtros, selección y sustitución. |
| `src/domain/scoring/` | Pesos, frecuencias, cortes e instantáneas. |
| `src/domain/progress/` | Experiencia, maestría y logros por evento. |
| `src/application/` | Casos de uso y contratos sin acoplarse al proveedor. |
| `src/ui/` | Tabla, lista accesible, controles, fichas, gráficos y sistema visual. |
| `src/i18n/` y `messages/` | Claves y mensajes de interfaz paralelos en es-ES y en. |
| `content/` | Datos científicos con procedencia y banco público revisado para práctica. Las preguntas cerradas residen en un almacén privado. |
| `src/adapters/local/` | Persistencia versionada, migración y recuperación. |
| `src/server/` | Autoridad de juego, identidad, persistencia remota, salas, aula e informes. Importación restringida al servidor. |
| `supabase/migrations/` | Cambios SQL numerados, restricciones, RLS y funciones auditadas desde F3. |
| `tests/` | Dominio, contratos, contenido, accesibilidad, permisos, E2E y carga. |
| `docs/` | Requisitos, reglas, fuentes, diseño, decisiones y operación. |
| `.github/workflows/` | Integración continua tras autorizar desarrollo. Sin secretos de producción en pruebas. |

Los módulos de dominio solo dependen de tipos y datos explícitos. Las traducciones se unen por ID estable. Los adaptadores pueden sustituirse sin cambiar el significado de una acción. Extraer servicios por separado solo cuando las mediciones lo justifiquen.
