# Requisitos de producto

## Una segunda respuesta que merezca la pena

**118 · Think beyond the obvious.** Un juego web de química en el que acertar da pie a explorar. El jugador debe poder explicar tanto por qué su elemento cumple la condición como por qué otro habría dado más puntos. El primer indicador de éxito es que quiera repetir al terminar cinco rondas.

| Persona | Necesidad | Criterio observable |
|---|---|---|
| Visitante curioso | Entrar sin conocimientos técnicos ni cuenta | Llega a la primera pregunta en uno o dos gestos. |
| Estudiante | Experimentar sin perder por un error | Un fallo vale cero, explica el motivo y permite continuar. |
| Jugador habitual | Medirse y ampliar su colección | Puede consultar aciertos, puntos, experiencia y elementos por separado. |
| Docente | Detectar ideas equivocadas | Ve respuestas frecuentes, omisiones y acierto por concepto en su clase. |
| Revisor | Corregir contenido sin alterar el pasado | Recupera la versión jugada, su fuente y el informe que originó la revisión. |

### Límites de producto

La fase 0 termina en documentos para validar. La fase 1 prueba el ciclo completo en un solo dispositivo. El MVP añade variedad y progresión local. Las garantías de competición comienzan con la validación en servidor. No habrá anuncios, compras, clasificaciones públicas de menores por defecto ni llamadas a modelos de IA durante una partida.

### Señales para decidir si avanzar

Propuesta de prueba formativa con 8–12 participantes de distintos niveles, incluyendo personas que naveguen con teclado. Registrar mediante observación consentida, con recuentos anónimos. No instalar seguimiento de terceros.

- **Comprensión.** Al menos 8 de cada 10 distinguen puntos de aciertos y explican por qué se bloqueó un elemento.
- **Fluidez.** Al menos 8 de cada 10 terminan sin ayuda. Medir aparte abandonos por desplazamiento, idioma, dificultad o lectura.
- **Repetición.** Al menos la mitad de quienes acaban inician otra partida voluntariamente en la misma sesión.
- **Aprendizaje.** Preguntar por una alternativa aprendida y repetir el concepto con otro enunciado. Un ensayo pequeño orienta las mejoras y no demuestra eficacia educativa.

Son objetivos de diseño propuestos, pendientes de medición. Cualquier ronda imposible, fuga de una respuesta competitiva o exposición de datos escolares bloquea la salida de su fase.

## Qué debe hacer cada versión

| ID | Entrega | Requisito y prueba de aceptación |
|---|---|---|
| J01 | F1 | Los 118 elementos ocupan posiciones convencionales. Se pueden seleccionar, cambiar y confirmar mediante teclado, ratón o toque. |
| J02 | F1 | Cinco preguntas distintas de un banco de 30 revisadas en los dos idiomas. Tras cada prefijo de elecciones queda al menos una solución utilizable. |
| J03 | F1 | Confirmar una vez bloquea el elemento incluso al fallar. Un doble gesto o una recarga conserva puntos y ronda. |
| J04 | F1 | La revelación presenta resultado, explicación, rareza estimada, alternativas y acumulado. El final permite revisar y volver a jugar. |
| J05 | F1 | Cambiar ES/EN o recargar conserva el estado. Funciona sin cuenta ni base externa. Si no se puede guardar, se avisa y se puede seguir en memoria. |
| M01 | F2 | 100 preguntas revisadas en total. Reto diario común con manifiesto versionado y práctica local diferenciada. |
| M02 | F2 | Juego libre rápido o configurable con cuatro niveles, categorías, duración, subconjunto, ayudas, reloj opcional e idioma. Si no hay combinación posible, se indican opciones válidas. |
| M03 | F2 | Historial, récord por configuración, estadísticas, rachas, experiencia, medallas, colección y fichas locales recuperables. |
| B01 | F3 | Invitado o cuenta opcional por enlace de correo y Google. Sincronización, importación local limitada y controles de privacidad. |
| B02 | F3 | Respuesta, tiempo y puntos verificados por servidor. Reto competitivo único por cuenta y día. Rareza híbrida, clasificaciones y resultados compartibles. |
| B03 | F3 | Panel de revisión con versiones, fuentes, informes y retirada. Las preguntas no aprobadas nunca entran en la competición. |
| L01 | F4 | Un anfitrión y al menos 35 jugadores conectados. Entrada, reconexión, temporizador, expulsión y cierre común sin filtrar elecciones. |
| L02 | F4 | Recuento, mapa de calor accesible, rareza local o global, clasificación ocultable y podio de sala. |
| A01 | F5 | Clases, grupos, actividades privadas síncronas y asíncronas, editor, intentos, analítica y CSV aislados por permisos. |
| P01 | F6 | Auditoría de accesibilidad, privacidad, seguridad y rendimiento. Revisión científica, recuperación ensayada y despliegue documentado. |

El objetivo editorial posterior de 500 preguntas depende de la capacidad de revisión. La ampliación nunca rebaja el control de calidad.

## Modos y recorridos

### Daily 118

La portada abre el reto diario local en ambos modos de acceso. Su práctica no altera la racha. El cierre es a las 00:00 UTC y se muestra la hora equivalente local. Una partida local inconclusa puede terminarse en práctica al cambiar de día.

En una web conectada, **Cuenta y liga** ofrece un reto oficial separado de cinco rondas. Se reserva al iniciarlo y se reanuda al volver a entrar en la liga desde la misma cuenta. Se utiliza el día UTC del servidor. Al expirar el plazo se cierra el intento y queda fuera de las clasificaciones. La liga requiere conexión y conserva un historial separado del progreso personal. Solo el reto local admite repetición y práctica sin conexión.

### Juego libre

Inicio → partida rápida o configuración → validación → partida → repetir ajustes o cambiar. Por defecto cinco rondas sin reloj con los 118 elementos y ayuda adaptativa. Propuesta de 3, 5 o 10 rondas y reloj apagado, 30, 60 o 90 segundos. Elegir primeros 20, grupos, periodos o selección personalizada. Las categorías múltiple selección se unen y luego se cruzan con la dificultad y el dominio. Ver la longitud máxima factible antes de comenzar.

| Nivel | Conocimiento y apoyos iniciales |
|---|---|
| Inicial | Símbolos, aplicaciones y fórmulas sencillas. Nombres y ayudas que no delaten la respuesta. |
| Intermedio | Grupos, periodos, estado físico y número atómico. Retirar el campo evaluado. |
| Avanzado | Configuración electrónica, oxidación y tendencias. Combinar criterios con menos apoyos. |
| Experto | Excepciones, condiciones múltiples, etimología e historia. Condiciones de medida explícitas. |

### Live Arena

Crear → elegir ajustes, rareza y visibilidad del marcador → compartir código, QR o enlace → esperar alias → iniciar → cerrar por tiempo o por todos los envíos → debatir mapa → siguiente → podio. El anfitrión puede expulsar y ocultar posiciones. Tras empezar solo se permite reconexión de la misma plaza con credencial de reanudación. Los desconectados conservan su entrega aceptada. Tras una interrupción general el anfitrión puede anular la ronda para todos y repetirla con una reserva inédita.

### Aula

Docente → clase privada → grupos → asignación → previsualización → publicación restringida → informe o directo. Estudiante → código y admisión → actividad → entrega → devolución. Se explican plazos, intentos y visibilidad antes de jugar. Una actividad vencida conserva el historial sin aceptar nuevas respuestas.

## Progresión y competición justa

### Qué se conserva

- **Puntos de juego.** La escala de F2 va de 0 a 100 por partida en cualquier duración. Cada ronda aporta una parte del máximo en proporción a la mejor rareza aún disponible. Los récords llevan modo, nivel, longitud, filtros, ayudas, reloj y versión del baremo.
- **Aciertos.** Un elemento válido siempre vale un acierto. En una actividad de cinco rondas con cuatro aciertos, la precisión sobre lo asignado es 80 %, aunque quede una sin responder. Mostrar por separado cobertura, aciertos sobre intentadas y omisiones. Excluir rondas anuladas del denominador.
- **Experiencia local.** 10 XP por acierto más 2 por ronda al completar la partida. Un nivel cada 100 XP, barra hasta el siguiente nivel. Sin multiplicadores de racha ni ventaja competitiva. Aplicar una sola vez por evento. Práctica diaria repetida y previsualizaciones sin XP.
- **Colección personal.** Los aciertos descubren sus fichas al completar la partida. Para el dominio contar preguntas lógicas diferentes, no traducciones, versiones o repeticiones. La ficha muestra última aparición, aciertos y contextos además de ciencia.

| Estado | Requisito acumulado |
|---|---|
| Sin descubrir | Ningún acierto |
| Descubierto | Una pregunta |
| Familiar | Tres preguntas distintas |
| Dominado | Cinco preguntas distintas |
| Experto | Diez preguntas distintas en al menos tres categorías |

Auditar qué niveles son alcanzables para cada Z. Mientras falte contenido, señalar los hitos aún no disponibles. Logros ampliables por eventos únicos, por ejemplo primer descubrimiento, cinco de cinco, elección legendaria, siete días, 20, 59 o 118 elementos. Ninguno caduca por ausencia.

### Clasificaciones

Solo intentos diarios verificados y completados de cuentas con participación autorizada. Sumar puntos de los días oficiales para la semana ISO UTC o la temporada histórica de reglas comparables. Mostrar días jugados. A igualdad de puntos gana quien acumule más aciertos. Si persiste el empate comparten puesto, con alias ordenados solo para presentación. Nunca decide la velocidad. Aulas y salas mantienen tablas separadas. Un alias educativo queda fuera del marcador público por defecto.

### Compartir sin pistas

Ejemplo ficticio de texto copiable «118 · Reto diario · 2026-03-19 UTC · 44/100 puntos · 4/5 aciertos». Usar únicamente combinaciones coherentes con el baremo, sin posición, símbolo, orden de rondas, identificador personal ni enlace de reanudación.

## Aula, edición y límites de confianza

### Flujos docentes

1. Crear la clase con alias y código revocable, admitir o retirar participantes, organizar grupos y archivar. El código inicia una solicitud de ingreso. La autorización se comprueba en cada acceso.
2. Elegir preguntas o generar por filtros. Editar condiciones, dificultad, elementos, ayudas, tiempo, zona horaria, apertura, cierre e intentos. Previsualizar con las mismas restricciones del estudiante. Duplicar crea un borrador independiente.
3. Congelar la versión asignada. Por defecto, registrar el primer intento para evaluación y separar las repeticiones de práctica. Si se permite mejorar la nota, anunciar el criterio antes de abrir. Ocultar soluciones hasta el cierre cuando haya reintentos evaluables.
4. Filtrar por grupo, persona, categoría y fecha. Examinar evolución, pregunta más difícil, respuestas erróneas frecuentes, tiempo medio y mapa de distribución. Un elemento poco elegido puede haber tenido pocas oportunidades. Mostrar cuántas veces estuvo disponible y evitar inferir desconocimiento del silencio.
5. Exportar CSV UTF-8 compatible con Sheets. Incluir alias de clase, ID de actividad, intento, categoría, Z seleccionado, estado, duración, aciertos, total y puntos en columnas separadas. Escapar comillas, saltos y fórmulas de hoja de cálculo. No incluir correos ni enlaces de acceso.

### Dos circuitos editoriales

El profesor selecciona las soluciones en una tabla, añade explicaciones y pesos, importa o exporta CSV/JSON y puede duplicar, editar o archivar sus preguntas. Validar filas y mostrar errores antes de confirmar una importación. Los contenidos propios se identifican como docentes, permanecen en la clase y se excluyen de la estadística global.

El revisor científico trabaja en un espacio separado. Puede consultar fuentes, localizar versiones denunciadas, retirar un ítem y publicar una corrección tras revisión. Si se invalida una pregunta competitiva, aplicar la misma anulación a todo el reto afectado, recalcular y comunicar la causa. Mantener el histórico original restringido.

### Privacidad y seguridad

Minimizar datos y evitar nombres reales en alias. Separar identidad de acceso, perfil público y registros académicos. Los menores no necesitan perfil público. Definir territorio, base jurídica, responsable, encargados, retención y derechos de acceso, rectificación y supresión con el centro antes de tratar datos reales. Registro de accesos sensibles, exportaciones autorizadas, eliminación probada y ausencia de publicidad o rastreadores en el aula.

## Riesgos y criterios transversales

| Riesgo | Medida y comprobación |
|---|---|
| La tabla resuelve el reto | Ocultar por pregunta colores, números, nombre, masa, grupos o periodos. Verificar también búsqueda, lector de pantalla y ayudas. |
| Se agotan las opciones | Validación previa para cualquier secuencia, conjuntos de reserva y rechazo explicativo de filtros imposibles. |
| Gana siempre el símbolo más extraño | Revisar sesgos por dificultad, posición y tamaño del conjunto. Evaluar los pesos con partidas de ensayo antes de congelarlos. |
| Se confunde rareza con conocimiento | Aciertos y omisiones antes que puntos en informes. Pruebas de comprensión con docentes. |
| El móvil obliga a acertar un blanco pequeño | Vista general, ampliación, lista equivalente, foco visible y confirmación separada. |
| Se exponen datos al proyectar | Solo recuentos agregados al cierre. Alias restringidos y clasificación ocultable. Suprimir grupos pequeños en informes compartidos. |
| Acceso perdido o duplicado | Recuperación de estado, reloj del servidor, entrega idempotente y plan de interrupción. |
| Escala o costes inesperados | Medir ráfagas al cierre, limitar concurrencia por plan, revisar consumo y fijar alertas antes de abrir. |

### Calidad mínima

- **Accesibilidad.** Objetivo WCAG 2.2 AA. Navegación sin ratón, foco sin ocultar, contraste, texto ampliado, estado con icono y texto, movimiento reducido, silencio, instrucciones breves y sesión libre sin reloj.
- **Idiomas.** Español de España e inglés en todas las superficies, incluidas incidencias y textos educativos. Cambiar durante una ronda no reinicia reloj ni selección. No introducir textos visibles fijos en componentes.
- **Rendimiento.** Objetivos iniciales para el percentil 75 en móvil y escritorio, LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Medir antes de declarar cumplimiento. En 1366 × 768 se ve la pregunta con la tabla completa.
- **Integridad.** Las soluciones privadas no aparecen en paquetes, documentos públicos de partida, HTML, cachés o mensajes previos al cierre. Los ejemplos abiertos se reservan para práctica. Las preguntas de evaluación son distintas.
