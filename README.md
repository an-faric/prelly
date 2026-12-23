# 211 · Once Metros

Piensa más allá de lo evidente desde los once metros.

Cada día hay cinco preguntas de fútbol y 211 federaciones disponibles. Cada elección bloquea un país hasta el final de la tanda, incluso si fallas. Un acierto vale entre 6 y 20 según su rareza y un fallo vale cero. El máximo es **100**. La jornada cambia a las 00:00 UTC.

El juego se puede usar en español o inglés. Pulsa `/` para buscar, las flechas para recorrer la lista, Intro para seleccionar y Escape para borrar. Confirma la elección con el botón de disparo. Al terminar puedes revisar las respuestas y copiar un resultado sin revelar países.

## Desarrollo local

Requiere Node 24, npm y Java 21 para el emulador de Firestore. Desde la raíz, en una terminal Bash con los puertos 8089 y 9099 disponibles, ejecuta lo siguiente.

```sh
npm ci
npx firebase-tools emulators:exec --project demo-once --only auth,firestore "npm run seed:firestore && npm run dev -- --hostname 127.0.0.1"
```

Abre http://127.0.0.1:3000 en la misma máquina. La CLI inyecta las variables de los emuladores en el proceso. Si ejecutas los servicios por separado, exporta las variables de `.env.example` en cada terminal con `set -a && source .env.example && set +a`. Los scripts de Node leen el entorno de la terminal. La primera edición se asigna a hoy por defecto.

## Validación

```sh
npm run validate:questions
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npx firebase-tools emulators:exec --project demo-once --only auth,firestore "npm run seed:firestore && npm run test:integration && npm run test:e2e"
```

Las pruebas de integración esperan una base de demostración con la edición 001 activa. Para probar un servidor ya iniciado configura `TEST_URL`. La ruta opcional `CHROMIUM_PATH` permite usar Chromium del sistema.

## Estructura

- `src/domain` contiene contratos, búsqueda y cálculo de rareza. La cuota estimada combina aciertos anteriores y 30 votos virtuales distribuidos según los pesos editoriales. La escala logarítmica se normaliza entre las respuestas aún disponibles. En caso de empate total cada acierto vale 20.
- `src/data` contiene las 211 federaciones, las cinco preguntas de referencia y seis tandas históricas. Las banderas se generan con `npx tsx scripts/generate-pixel-flags.ts` a partir de flag-icons. Véase [la licencia](public/flags-LICENSE.txt).
- `src/server` y `app/api` verifican identidad, turnos y bloqueos, calculan resultados y publican la jornada. Las soluciones permanecen en el servidor hasta completar la tanda. Cada tiro revela su propia justificación.
- `src/client` contiene la interfaz, el campo SVG, el selector y el acta. La autenticación anónima se puede vincular con Google.
- [Operaciones en Google Cloud](docs/GCP_ARCHITECTURE_AND_RUNBOOK.md) describe la infraestructura, la publicación y la reversión.

La versión anterior se conserva en [backup/118](https://github.com/an-faric/prelly/tree/backup/118), commit `07f787b`. El progreso de química permanece separado del juego de fútbol.
