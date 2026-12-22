# Registro de decisiones

## Validación de F3

Se autorizó implementar el backend y sincronizar el código con el repositorio privado `an-faric/prelly`. El repositorio remoto estaba vacío. Se guardó la fase 2 como primer commit de `main` y la fase 3 en cambios posteriores, sin publicación de la aplicación.

Se eligió una RPC PostgreSQL privada por defecto y expuesta solo a usuarios autenticados. Valida el correo y aplica los permisos en cada operación. La web y la copia descargable funcionan sin Supabase. Con las variables públicas configuradas se habilita **Cuenta y liga** en la web. El proveedor Google se activa por separado. El acceso educativo y el permiso revisor requieren asignación administrativa.

El historial local se sincroniza como respaldo personal sin efecto competitivo. Los intentos de liga tienen historial propio, orden y rareza fijados por el servidor. El banco local de 100 preguntas permanece público para jugar sin red. Se requiere otro banco revisado para competir. La anulación conserva registros para auditoría y excluye una edición entera para que los máximos sigan siendo comparables.

## Validación de F2

Autorizada la fase 2 con un máximo de 100 puntos por partida, independiente de su longitud. El reto diario y el progreso se guardan en el dispositivo.

Se eligió repartir los 100 puntos entre las rondas y ponderar cada acierto por su nivel frente al máximo disponible. Permite alcanzar el tope en cualquier partida generada, también con un subconjunto. Las distribuciones editoriales se mantienen fijas durante la partida. La experiencia se concede al completarla. La práctica diaria queda separada del progreso. Se adoptó medianoche UTC con aviso local del próximo reto.

Se guardan por separado las partidas libre, diaria y de práctica, con historial de las completadas que dan progreso. El nivel experto necesita más contextos de los disponibles para muchos elementos. La ficha muestra el máximo alcanzable con el banco actual. Priorizar su ampliación según las pruebas de uso.

Para facilitar pruebas reproducibles, la primera partida rápida tiene orden fijo. La alternativa HTML permite ensayar en un equipo sin Node ni servidor. Se eligió CSS directamente para la cuadrícula científica, un diccionario tipado para dos idiomas e IndexedDB para la transacción local. El alumnado de 14–16 años y el público general son la referencia provisional de dificultad.

## Validación de F1

Autorizada la fase 1 con A · Atlas de bolsillo. Para el prototipo se adoptan las recomendaciones de audiencia y disponibilidad. La segunda revisión humana sigue pendiente.

## Opciones consideradas

### Para empezar la fase 1

| Decisión | Recomendación | Qué cambia |
|---|---|---|
| ¿Qué dirección visual merece el primer ensayo, A, B o C? | A · Atlas de bolsillo | Define tipografía, disposición de controles y recorrido móvil. |
| ¿Qué público debe guiar las primeras 30 preguntas? | Alumnado de 14–16 años y público general curioso, con una mayoría de retos iniciales e intermedios. | Determina vocabulario, explicaciones, reparto por dificultad y ensayo de comprensión. |
| ¿Se acepta una única opción todavía utilizable al final o deben quedar dos? | Garantizar al menos una y favorecer dos cuando el banco lo permita. | Exigir dos reduce las combinaciones posibles y exige más preguntas con conjuntos amplios. |
| ¿Quién validará científicamente las primeras versiones en ES y EN? | Una segunda persona competente en química y una revisión lingüística antes de considerar las 30 aprobadas. | Determina el proceso de aceptación del contenido y la fecha del primer ensayo formal. |

El prototipo de F1 ejecutaba cinco rondas con tabla completa, 30 preguntas contrastadas mediante datos, idioma conmutable y rareza editorial inicial. No requiere elegir proveedor, crear usuarios ni contratar un plan.

### Antes de competir o usar datos educativos

- ¿En qué países y bajo qué responsabilidad se usará la plataforma con menores? Afecta región, consentimiento, acceso por Google, conservación y eliminación.
- ¿Qué política de intentos y devolución necesita el centro para actividades evaluables? La opción inicial considera el primero y aplaza las soluciones cuando pueda haber reintentos.
- ¿Cuántas clases juegan a la vez y qué presupuesto mensual máximo existe? El requisito base es 35 jugadores por sala. La cifra de cinco salas es un escenario de costes.
- ¿Mantener medianoche UTC como cierre de competición tras observar el uso del reto local?

### Decisiones de trabajo reversibles

Mantener prototipo local y separar el banco privado futuro. Tratar ES y EN como dos representaciones del mismo ítem. Congelar el baremo antes de jugar, con excepción de la rareza de sala. Usar cortes relativos y m = 100 como punto de ensayo. Mantener el marcador de rareza al margen del informe académico. No considerar ninguna de estas hipótesis un resultado medido.
