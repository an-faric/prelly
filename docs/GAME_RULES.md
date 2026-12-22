# Reglas y selección de preguntas

## Una elección irreversible por ronda

| Estado | Acciones y transición |
|---|---|
| Preparación | Validar filtros, bloquear versiones, orden, reservas y tabla de puntos. En competición la autoridad es el servidor. |
| Exploración | Presentar enunciado, ronda, puntos y ayudas autorizadas. Sin selección el botón de confirmar está inactivo. |
| Selección | Mostrar nombre o identificador permitido. Mover el foco no cambia la elección. Permitir cambiarla o cancelarla. |
| Envío | Sellar una petición identificable. En caso de duda consultar su estado antes de reintentar. |
| Registro | Comprobar pertenencia, plazo, turno, autorización y disponibilidad. Una elección admisible se consume incluso cuando su contenido es erróneo. |
| Espera en sala | Mostrar «Recibida» y el progreso conjunto. No revelar acierto, puntos ni distribuciones hasta el cierre. |
| Revelación | Mostrar acierto, nivel, puntos, acumulado y base de la rareza, explicación, curiosidad, otras válidas y las más insólitas. Permitir consultar fuentes y reportar. |
| Continuar | Pasar al siguiente enunciado sin exponer los posteriores. Tras el último mostrar resumen, revisión y repetición. |

**Regla de bloqueo.** Una respuesta ya usada o fuera de dominio se rechaza sin gastar turno. Una respuesta disponible pero químicamente incorrecta consume turno y elemento y aporta cero. Un agotamiento de tiempo sin confirmar cuenta como omisión y deja intacta la tabla. El mismo reintento técnico devuelve el recibo original.

**Ayudas.** Los campos visibles son la intersección de las preferencias del usuario y las ayudas de la actividad, menos los vetos de la pregunta. Mantener al menos un identificador accesible. Al ocultar símbolos, ofrecer nombres y lista, incluso si las celdas no caben. La posición espacial sigue aportando información. Evitar preguntas cuyo objetivo exija ocultarla por completo.

**Después de confirmar.** La tabla diferencia la elección, otras soluciones disponibles y soluciones previamente gastadas. No se asigna retroactivamente una puntuación a estas últimas. En tareas con devolución aplazada solo se confirma recepción hasta que sea seguro revelar.

## Demostración de que queda una solución

Sea **D** el conjunto de elementos jugables, constante durante la partida. Para cada pregunta **q**, definir **A(q)** como la intersección de sus soluciones científicas, sus elementos permitidos y D. Una máscara de ayudas no modifica este conjunto.

**Condición para la ronda i, contando desde 1.** Exigir que el tamaño de A(q) sea al menos el mayor de 2 e i. Quien juega solo puede haber consumido i − 1 elementos distintos, incluidos errores. Incluso si todos pertenecen a A(q), queda al menos uno. En una sala se aplica individualmente con el mismo orden para todos. Si se desea garantizar dos opciones todavía utilizables, elevar el umbral a i + 1.

### Cómo elegir sin atascar la partida

1. Filtrar por versión aprobada, idioma completo, modo, nivel, categoría y ayudas compatibles. Excluir duplicados de una misma pregunta lógica y conjuntos con menos de dos válidas.
2. Asignar posiciones de la última a la primera. Para cada posición elegir entre las preguntas aún libres que satisfacen su umbral. Usar una prioridad reproducible para mezclar categorías y resolver empates. Las posiciones posteriores son las más restrictivas. Cualquier candidata para ellas también valdría para una anterior.
3. Reservar alternativas distintas para contingencias. En juego competitivo validar antes de publicar un manifiesto con orden, reservas, versiones y baremos. En el reto diario nunca elegir preguntas según el rendimiento de cada jugador.
4. Si faltan candidatas, calcular duraciones factibles y ofrecer ampliar D o categorías. No relajar los filtros acordados en silencio. Para orden docente fijo, indicar la ronda problemática y proponer un intercambio.
5. Revalidar antes de revelar. Ante una retirada usar una reserva compatible y congelada para todos antes de que alguien vea el enunciado. Si ya fue visto en competición, anularlo para toda la cohorte. En práctica sustituir y conservar el resto del progreso.

### Caso de control

Con los 118 elementos, el orden Q09, Q07, Q10, Q02 y Q04 ofrece 4, 3, 4, 5 y 6 soluciones. Aunque alguien gaste F, Cl, Br e I en las primeras cuatro rondas, al final quedan At y Ts. Si se restringe la tabla a Z ≤ 20, Q04 admite F y Cl y puede ocupar la primera o segunda posición. En tercera se rechaza aunque exista una ruta ganadora.

## Una partida de cinco rondas sobre papel

Ensayo narrativo de las láminas W03–W06, recalculado con la escala de F2. Las láminas de F0 conservan las cifras históricas. Las probabilidades son ejemplos editoriales inventados para comprobar la regla, sin datos personales ni frecuencias reales. Se parte de los 118 elementos y no hay reloj. K cuenta las soluciones al comienzo de la partida.

| Ronda | Pregunta y elección | Cálculo de prueba | Acumulado |
|---|---|---|---:|
| 1 · Q02 | En NaHCO₃ o CaCO₃, elegir O. | K = 5, p = 20 %. Índice 1. Poco común, +8. | 8 |
| 2 · Q04 | En el grupo 17, marcar Cl y cambiar a I antes de confirmar. | K = 6, p = 11 %. Índice 0,66. Rara, +12. | 20 |
| 3 · Q03 | En el periodo 3, elegir Zn por error. | El zinc está en el periodo 4. Se bloquea y suma cero. | 20 |
| 4 · Q06 | Para 20 < Z ≤ 30, intentar Zn y luego elegir Fe. | Zn ya se usó. Fe tiene Z = 26. K = 10, p = 18 %. Índice 1,80. Común, +4. | 24 |
| 5 · Q01 | Entre los símbolos de una letra, elegir W. | K = 14, p = 2 %. Índice 0,28. Legendaria, +20. | 44 |

**Qué aprende quien juega.** Cl sigue disponible tras cambiar la selección de la segunda ronda. En la cuarta, Zn sería químicamente correcto pero el error previo impide reutilizarlo. Al final se muestran O e I entre las soluciones científicas de una letra aunque ya se habían consumido. W es el símbolo del wolframio.

**Comprobación de experiencia.** La partida termina con 4 aciertos de 5, 80 % de acierto y 44 de 100 puntos. Al completar la partida se añaden 4 × 10 + 10 = 50 XP. Si era la primera partida, se descubrirían O, I, Fe y W. Zn seguiría sin descubrir.

**Variación para debate.** Si en la segunda ronda se confirma Cl, se obtiene el mismo acierto con 4 puntos y el yodo sigue disponible para el final. Si se mantiene W como última elección, el resultado baja a 36 puntos y conserva el 80 % de aciertos.
