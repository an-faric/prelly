# Mapa de pantallas

## Recorrido del jugador

Los números enlazan conceptualmente las 23 pantallas del encargo. Las láminas W01 a W12 de [LAMINAS.pdf](LAMINAS.pdf) dibujan las vistas principales y sus transiciones. Una ruta solo se ofrece cuando su función existe.

| Pantalla | Jerarquía y acción principal | Alternativa o estado delicado |
|---|---|---|
| 01 · Inicio · W01 | 118, lema, jugar ahora, modos y ayuda | Reanudar una partida guardada sin reemplazarla. |
| 02 · Modos · W01 | Diario, libre, sala, aula | Describir si requiere cuenta o código. |
| 03 · Diario · W03 | Día, ronda, pregunta, tabla, elección | Al terminar ofrecer práctica y próximo reinicio. |
| 04 · Ajustes de juego · W02 | Longitud, nivel, categorías, dominio, ayudas y tiempo | Explicar combinaciones imposibles y permitir corregirlas. |
| 05 · Tabla · W03–04 | Enunciado, tablero, elección y confirmación | Lista equivalente, ampliación y cancelación. |
| 06 · Ronda · W05 | Resultado, puntos, explicación, alternativas, siguiente | Distinguir usadas, reportar, consultar fuente. |
| 07 · Final · W06 | Aciertos, puntos, revisión, volver a jugar | Compartir sin soluciones. |
| 08 · Estadísticas · W06 | Historial, récord por modo, precisión y XP | Mensaje inicial y controles de privacidad. |
| 09 · Colección · W07 | Total sobre 118, tabla de dominio, filtro | Sin descubrir con pista de desbloqueo. |
| 10 · Ficha · W07 | Símbolo, propiedades, usos, curiosidad, dominio y fuentes | Identificar predicción o dato desconocido. |
| 11 · Logros · W07 | Hitos obtenidos y próximos criterios | Sin premios aleatorios ni pérdida por inactividad. |
| 12 · Marcadores · W06 | Diario, semana, histórico o ámbito privado, puesto y empate | Indicar participación privada o ausencia de cuenta. |
| 19 · Ajustes | Idioma, ayudas, foco, movimiento, sonido, privacidad y sesión | Conservar progreso al cambiar idioma y confirmar borrados. |
| 20 · Cómo jugar | Ejemplo de acierto y error, bloqueo, rareza y comandos | Regreso a la misma ronda. |
| 21–22 · Fuentes e informe | Referencia por propiedad o pregunta, versión y motivo | No pedir datos personales. En local ofrecer texto para copiar, sin simular un envío. |

## Directo y aula

| Pantalla | Jerarquía y acción principal | Estado delicado |
|---|---|---|
| 13 · Sala de espera · W08 | Código, enlace y QR del anfitrión, lista de alias, iniciar | Código caducado o expulsión. Nueva plaza solo antes del inicio. |
| 14 · Anfitrión · W09 | Pregunta proyectada, reloj, entregas, mapa de cierre, siguiente | Ocultar puestos, anular incidencia y recuperar control. |
| 15 · Participante · W04 y W09 | Selección privada → recibo → espera → mapa → podio | Reconectar sin perder plaza. Solo avisar de recepción cuando conste. |
| 16 · Estudiante · W10 | Clase, actividades con plazo e intentos, devolución | Actividad cerrada o pendiente de admisión. |
| 17 · Docente · W10 y W12 | Clase, grupos, actividad, seguimiento y CSV | Distinguir filtros vacíos de falta de permisos. |
| 18 · Editor · W11 | Idiomas, enunciado, tabla multiselección, explicación, pesos y vista previa | Bloquear guardado publicable si faltan soluciones, revisión o evidencia. |
| 23 · Administración | Informes por estado → versión y fuentes → comparar cambios → aprobar, corregir o retirar | Justificar acción y exigir segunda revisión. Nunca listar alumnado. |

### Flujo de evaluación asíncrona

**Profesor.** Elegir clase → crear una actividad → seleccionar preguntas → validar duración, intentos y horarios → comprobar versión de estudiante → asignar → consultar precisión y errores → exportar el grupo autorizado.

**Estudiante.** Acceder → leer condiciones → iniciar o reanudar → responder → entregar → ver acuse → consultar soluciones cuando el profesor las habilite.

**Revisor.** Recibir incidencia → reproducir con versión y condiciones → comprobar cada alternativa → retirar si hay ambigüedad → proponer versión corregida → segunda revisión → nuevo corte.

### Qué comprobar en las láminas

Probar acceso al reto en dos acciones o menos, confirmación sin clic accidental, identificación del botón siguiente, paso de la tabla a la lista con selección preservada y separación entre acierto, puntos y XP. En proyección comprobar la ausencia de identidades y elecciones mientras quede tiempo. Los datos de personas y partidas de las láminas son ejemplos ficticios.
