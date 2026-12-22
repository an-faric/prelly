# 118 · Think beyond the obvious.

*Piensa más allá de lo evidente.*

Juego web de química en español e inglés. En cada ronda hay varias respuestas correctas. El reto consiste en encontrar una que pocos elegirían y guardar opciones para las preguntas siguientes.

**Fase 3 · Cuenta y liga.** La web permite acceder con un enlace de correo o Google, sincronizar partidas terminadas y competir en una liga diaria validada en PostgreSQL. [Configurar Supabase y la revisión de preguntas](supabase/README.md). Al compilar sin variables se conserva la experiencia local. La edición HTML autónoma siempre funciona como invitado.

**Atlas de bolsillo.** Juega al reto diario o configura una partida de 3, 5 o 10 rondas. Cada partida vale hasta **100 puntos**. Acertar con la opción más rara aún disponible aporta el máximo de la ronda. Un error suma cero y bloquea el elemento elegido. La partida local usa estimaciones editoriales. En la liga se incorporan los aciertos elegibles de días anteriores. Se muestran por separado los aciertos y la experiencia.

## Probar el juego

Para una partida sin instalaciones, abre el archivo descargable `118.html` en un navegador moderno con JavaScript. El archivo incluye fuentes y código. En el repositorio puedes generarlo con `npm run portable` tras instalar las dependencias.

Para desarrollar, usa Node 24 (versión comprobada en `.nvmrc`) y npm desde la raíz.

```sh
npm ci
npm run dev
```

Abre la dirección local que indique Next.js. El modo invitado funciona sin credenciales ni variables de entorno. La compilación `npm run build` crea una exportación estática en `out/` que requiere un servidor HTTP. Para la edición de un solo archivo, `npm run portable` crea `dist/118.html`.

## Modos y progreso

- **Reto diario.** Cinco preguntas comunes a la misma edición en ambos idiomas. Cambia a medianoche UTC. Se guarda un resultado por día en este navegador. Repite en práctica sin XP ni cambios en la racha. Puedes copiar tu resultado sin revelar respuestas.
- **Juego libre.** La primera partida rápida usa Q11, Q04, Q06, Q02 y Q17. Las siguientes alternan el orden y las preguntas. Ajustes de dificultad, temas, elementos, ayudas y reloj opcional. Se indican las duraciones compatibles. El temporizador sigue corriendo al salir de una ronda.
- **Controles.** Usa flechas e Intro o abre la lista para buscar. Puedes cambiar la selección antes de confirmar. En móvil se puede desplazar o ampliar la tabla. Cambiar de idioma conserva la partida.
- **Colección y progreso.** Al terminar se registran el historial, los récords por configuración y los descubrimientos. Ganas 10 XP por acierto y 2 por ronda. Cada 100 XP subes de nivel. Los 118 elementos se pueden descubrir con el banco actual.
- **Almacenamiento.** IndexedDB guarda por origen de navegador. Se recupera la partida de F1 si se usa el mismo almacén. Las respuestas antiguas se recalculan sobre 100. Abrir otro archivo local, borrar los datos o cambiar de dispositivo puede separar los historiales. Si se deniega el acceso, se avisa y se juega en memoria hasta cerrar o recargar.
- **Límites.** Se contrastaron las 100 listas bilingües de soluciones con las fuentes y cálculos documentados. Siguen pendientes la revisión humana independiente y la prueba formativa. No se ha publicado la aplicación ni activado un proyecto remoto o el aula. La liga necesita preguntas aprobadas en la base privada.

## Verificación

Ejecuta `npm run typecheck` y `npm test`. Para las pruebas de navegador consulta [la guía de pruebas](docs/TESTING.md).

## Guía de lectura

| Para decidir sobre… | Documentos |
|---|---|
| La experiencia y el alcance | [Mecánicas de referencia](docs/REFERENCE.md) · [Requisitos de producto](docs/PRD.md) |
| Cómo se juega y se puntúa | [Reglas](docs/GAME_RULES.md) · [Rareza con ejemplos](docs/SCORING.md) |
| La calidad del contenido | [10 preguntas ES/EN](docs/QUESTIONS.md) · [Fuentes](docs/SCIENTIFIC_SOURCES.md) · [Guía editorial](docs/QUESTION_GUIDELINES.md) |
| La identidad y las pantallas | [Tres propuestas y doce wireframes en PDF](docs/LAMINAS.pdf) · [Diseño](docs/DESIGN_SYSTEM.md) · [Mapa de 23 pantallas](docs/WIREFRAMES.md) |
| El sistema y sus permisos | [Arquitectura y estructura futura](docs/ARCHITECTURE.md) · [Modelo de datos](docs/DATABASE.md) |
| El trabajo y su coste | [Hoja de ruta](ROADMAP.md) · [Pruebas](docs/TESTING.md) · [Presupuesto y operación](docs/DEPLOYMENT.md) |
| La continuidad | [Decisiones pendientes](docs/DECISIONS.md) · [Cambios](CHANGELOG.md) · [Continuidad](CLAUDE.md) |

## Una primera partida sobre papel

Seguir el ejemplo de cinco rondas al final de las [reglas de juego](docs/GAME_RULES.md). Comparar la segunda ronda en las tres láminas, comprobar qué ocurre al gastar el zinc por error y comprobar el resultado sobre 100. Las láminas de F0 conservan la escala anterior.

Se contrastaron datos de dos distribuciones científicas versionadas. El acceso directo a Farflung y varias fuentes institucionales quedó bloqueado por la red. Consultar el alcance de la comprobación en los documentos de referencia y fuentes. Las cifras de ejemplo y presupuestos son ilustrativos.
