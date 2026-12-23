# Operación de 211 · Once Metros

## Arquitectura

Cloud Run ejecuta Next.js en modo standalone con el usuario node del contenedor. Identity Platform emite tokens de invitado y Google. El cliente recibe la configuración pública en tiempo de ejecución. La clave web se inyecta desde Secret Manager en Cloud Run para mantener la imagen reutilizable. Restringe esa clave a las API de identidad y los dominios previstos. El secreto OAuth solo se usa para configurar el proveedor.

Firestore Native mantiene preguntas privadas, calendario UTC, usuarios, sesiones y contadores. Las reglas deniegan el acceso directo del navegador. La API usa las credenciales de la cuenta del servicio. Cada disparo lee los diez fragmentos de su ronda antes de votar. La transición de sesión, el incremento de los contadores y el cierre con racha se confirman juntos. Los reintentos de un mismo UID se ordenan dentro de cada instancia. Firestore valida los cambios concurrentes entre instancias. El límite de 30 solicitudes de tiro por minuto y UID se aplica por instancia.

- `GET /api/health` comprueba Firestore sin exponer preguntas.
- `GET /api/daily/today` abre o recupera la sesión. Los endpoints del jugador exigen un ID token en el encabezado Authorization.
- `POST /api/daily/shoot` recibe dateKey, roundIndex, countryCode e idempotencyKey. Reutiliza la misma clave para reintentar un lanzamiento.
- `GET /api/daily/summary` exige cinco tiros y admite dateKey.
- `POST /api/auth/merge-guest` recibe el token previo y la fecha con la identidad Google en la cabecera. Si la cuenta tiene tiros conserva su partida. La migración no repite votos.
- `POST /api/internal/cron/publish-daily` exige OIDC con la audiencia exacta y el correo verificado de la cuenta de Scheduler.

## Preparación

La validación local con `scripts/deploy-gcp.sh validate` requiere Terraform 1.6 o posterior. El script comprueba la configuración y pide confirmación del proyecto y la facturación antes de los modos que modifican recursos. Revisa los planes de Terraform. Usa un proyecto dedicado con facturación autorizada, credenciales de aplicación y un estado remoto protegido o un volumen cifrado. El estado puede contener el secreto OAuth. Nunca lo incluyas en Git.

1. Exporta `GCP_PROJECT_ID`, `TF_VAR_oauth_client_id` y `TF_VAR_authorized_domains` como lista JSON de dominios sin protocolo. Madrid es la región predeterminada. Define `TF_VAR_image` con la URL prevista, por ejemplo `europe-southwest1-docker.pkg.dev/PROYECTO/repo-211-once-metros/app:SHA`. Para el dominio de Cloud Run usa `once-metros-211-NUMERO.REGION.run.app`. Configura la redirección OAuth `https://PROYECTO.firebaseapp.com/__/auth/handler` y verifica el dominio de autenticación en Identity Platform.
2. En un proyecto nuevo, ejecuta `scripts/deploy-gcp.sh bootstrap` una vez para crear API, repositorio y contenedores de secretos. Si ya hay recursos administrados, impórtalos y revisa el plan antes de aplicar cambios.
3. Añade versiones de `idp-api-key` y `google-oauth-client-secret` desde Secret Manager. Concede a la cuenta de compilación permisos para escribir en el repositorio y desplegar en Cloud Run con la cuenta de ejecución. No uses claves privadas en el repositorio.
4. Desde un árbol limpio ejecuta `scripts/deploy-gcp.sh build`. Espera al éxito de Cloud Build y confirma que la imagen etiquetada con el SHA coincide con `TF_VAR_image`. Ejecuta `scripts/deploy-gcp.sh apply` para crear la infraestructura restante. Para actualizaciones posteriores usa `scripts/deploy-gcp.sh deploy` y actualiza la referencia de imagen en Terraform.
5. Con las variables de emulador desactivadas, una vez revisado el contenido, ejecuta `npm run seed:firestore -- --start-date=AAAA-MM-DD` sustituyendo la fecha por el primer día UTC. El script crea documentos ausentes y rechaza solapamientos distintos. Las preguntas existentes se preservan. Usa IDs nuevos para cambios editoriales.
6. Comprueba `/api/health`, la autenticación anónima, la vinculación real con Google, la partida completa, el rechazo sin OIDC y una ejecución manual autorizada del job. Scheduler publica a las 00:00 UTC con tres reintentos. La semilla incluye siete días. Añade nuevas ediciones antes del octavo día.

## Incidencias y reversión

Busca el valor de `X-Correlation-Id` en Cloud Logging. Para `CHALLENGE_NOT_PUBLISHED` comprueba el documento del día y la última ejecución del job. Para errores de identidad revisa dominios, API habilitadas, redirección OAuth y versiones de secretos. Una audiencia incorrecta invalida el token de Scheduler.

Para revertir una versión redirige el tráfico a la última revisión sana de Cloud Run. Conserva los documentos y evita recrear la base, que tiene protección contra eliminación. La rama `backup/118` guarda el código de química. Su despliegue usa la arquitectura anterior y debe tratarse por separado.
