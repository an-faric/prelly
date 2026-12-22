# Puntuación y rareza

## Liga · Edición 3

Cada una de las cinco rondas oficiales vale hasta 20 puntos. PostgreSQL fija los niveles de las respuestas para toda la fecha UTC. Toma la distribución editorial y la suaviza con los aciertos elegibles de la misma pregunta y posición en los 90 días anteriores. Se excluyen fechas anuladas, respaldos personales y votos sin todas las soluciones disponibles. Una exposición previa a la misma pregunta y posición en la ventana bloquea una segunda contribución, incluso si la primera elección fue errónea. El cierre de una ronda anterior puede afectar al mejor nivel aún alcanzable.

Sin observaciones anteriores se indica rareza editorial. De 1 a 199 aciertos se identifica una estimación con datos limitados. Desde 200 se identifica una estimación con datos de juego. El juego no muestra frecuencias individuales. Las pruebas utilizan cuentas y distribuciones de ensayo. No hay observaciones de una población real en producción.

## Edición 2.0 · De 0 a 100 por partida

El máximo es **100** en todos los modos. El juego distingue la puntuación estratégica, los aciertos y los XP acumulados. Acertar todas las preguntas permite una precisión del 100 %, aunque la puntuación sea inferior.

| Rondas | Tope individual | Total máximo |
|---|---|---:|
| 3 | 33, 34, 33 | 100 |
| 5 | 20 cada una | 100 |
| 10 | 10 cada una | 100 |

Para la ronda i, numerada desde 1, con L rondas, el tope es la diferencia entre redondear 100 × i / L y redondear 100 × (i − 1) / L. Los límites consecutivos se cancelan al sumar. El primer límite es 0 y el último es 100.

Se determina el nivel de rareza de cada solución en el subconjunto elegido. Entre las soluciones que siguen disponibles al empezar la ronda, se identifica el nivel más alto B. El acierto recibe **redondear(tope × nivel / B)** puntos. Las mitades se redondean hacia arriba. El motor calcula B antes de gastar el elemento de esta ronda. Si todas las opciones tienen igual rareza, todas otorgan el máximo. El generador garantiza al menos una solución aún disponible en cada posición, por lo que siempre hay una ruta hasta 100. Una respuesta consumida, incorrecta o ausente aporta cero.

En el grupo 17, con 20 puntos en juego y todas las opciones disponibles, el astato da 16 y el teneso da 20. Si ya se usó el teneso, el astato sigue siendo épico y ahora vale los 20 puntos de la ronda. Esta regla evita exigir un acierto imposible y permite que distintas trayectorias tengan distinto valor por elección. Se tendrá que medir el efecto estratégico antes de un torneo.

## Cómo se determina la rareza

En F2 se emplean exclusivamente los pesos editoriales, equivalentes al caso N = 0. La liga de F3 incorpora recuentos históricos en PostgreSQL. La escala se implementa en `src/domain/scoring.ts` y la selección previa en `src/domain/game.ts`.

**Primero se decide si la respuesta es válida.** Un fallo u omisión vale 0 puntos. Un acierto cuenta siempre como uno en el informe académico. Los puntos de juego dependen de la versión de la pregunta y de la elección.

1. En el conjunto elegible de K soluciones, asignar un peso editorial positivo a cada Z. Normalizar dividiendo por la suma. El resultado es la probabilidad inicial p de esa solución, condicionada al acierto. En ausencia de diferenciación usar pesos iguales y etiquetar la estimación como uniforme.
2. Para esa configuración contar N aciertos elegibles históricos, de los que n eligieron ese Z. Usar un peso inicial m, propuesto en 100 aciertos equivalentes. Los recuentos se toman al corte, antes de esta partida.
3. Calcular la probabilidad suavizada **P = (n + m × p) / (N + m)**. Las probabilidades suman uno porque la suma de los n es N y la de los p es uno.
4. Dividir por la probabilidad uniforme 1/K. El índice **r = K × P** mide cuántas veces es más frecuente la elección que una solución equiprobable. Comparar sin redondear. Recomendación técnica, usar pesos enteros y comparar fracciones por productos cruzados.

| Intervalo de r | Rareza ES / EN | Nivel | Ejemplo con tope 20 y B = 5 |
|---|---|---:|---:|
| r ≥ 1,50 | Común / Common | 1 | 4 |
| 1,00 ≤ r < 1,50 | Poco común / Uncommon | 2 | 8 |
| 0,60 ≤ r < 1,00 | Rara / Rare | 3 | 12 |
| 0,30 ≤ r < 0,60 | Épica / Epic | 4 | 16 |
| r < 0,30 | Legendaria / Legendary | 5 | 20 |

Con dos soluciones equiprobables P = 0,5. Con diez equiprobables P = 0,1. Ambas dan r = 1, nivel 2. Si todas empatan, B = 2 y cada una permite obtener los 20 puntos. Antes de competir conviene medir cuántas partidas reciben cada nivel por dificultad, posición y K.

## Un ejemplo completo con el grupo 17

**Simulación didáctica.** En Q04 hay seis soluciones. Para la primera columna de puntos solo cuentan los pesos editoriales del juego. En el siguiente corte hipotético se suponen 200 aciertos y m = 100. Se usan cinco rondas y todas las opciones están disponibles. B = 5 en ambos cortes.

| Z | Elemento | p inicial | Puntos iniciales | n | P suavizada | r | Puntos nuevos |
|---|---|---:|---:|---:|---:|---:|---:|
| 9 | F | 25 % | 4 | 40 | 65/300 | 1,30 | 8 |
| 17 | Cl | 38 % | 4 | 74 | 112/300 | 2,24 | 4 |
| 35 | Br | 18 % | 8 | 40 | 58/300 | 1,16 | 8 |
| 53 | I | 11 % | 12 | 20 | 31/300 | 0,62 | 12 |
| 85 | At | 6 % | 16 | 8 | 14/300 | 0,28 | 20 |
| 117 | Ts | 2 % | 20 | 18 | 20/300 | 0,40 | 16 |

Al principio, para Ts, r = 6 × 0,02 = 0,12. Después P = (18 + 2) / 300. El nuevo índice 0,40 da 16 puntos. La frecuencia observada sería 18 de 200 aciertos, un 9 %. La probabilidad suavizada es 6,67 %.

En cinco rondas con una opción legendaria siempre disponible, Marta suma 40 puntos con cinco respuestas poco comunes. Pablo consigue 68 con tres legendarias, una poco común y un error. Sus precisiones son 100 % y 80 % respectivamente.

### Ejemplo de sala futura

Con 35 participantes, 30 aciertos, 3 fallos y 2 omisiones, los recuentos válidos por orden de la tabla son 12, 9, 5, 3, 1 y 0. En modo local se propone un voto uniforme previo por solución, m = K y p = 1/K. Así, At obtiene P = 2/36, r = 1/3 y 16 puntos en la misma ronda de 20 si todas las soluciones siguen disponibles. Si nadie acierta, todos suman cero y se omiten los porcentajes de aciertos por elemento.

## Quién cuenta y cuándo cambia el baremo

### Cohortes y recuentos

- Compartir estadísticas entre traducciones equivalentes. Separar versión científica, conjunto de soluciones, dominio, ayudas, reloj, modo y posición. El orden previo puede reducir la disponibilidad real. En el modelo inicial contar para el global solo observaciones donde todas las soluciones de esa pregunta seguían disponibles. Registrar la cobertura y vigilar el sesgo resultante.
- Incluir únicamente respuestas correctas de cuentas elegibles en retos verificados. Una contribución por cuenta, versión y condiciones equivalentes durante la ventana de estimación propuesta de 90 días. Registrar una sola vez la primera exposición admisible, incluso si falla. No permitir reintentar para entrar en la muestra.
- Excluir pruebas, prácticas, vistas previas, actividad privada, salas y progreso importado. Las preguntas con pocos datos seguirán usando principalmente el valor editorial. Si la segmentación resulta demasiado escasa, reunir más datos antes de cambiar el modelo.
- Con N = 0 mostrar «Estimación inicial». Con 1–199 aciertos mostrar «Estimación con datos limitados». Desde N = 200 indicar «Estimación con datos de juego» y el tamaño de muestra. Solo publicar frecuencias observadas cuando el recuento y su complemento sean al menos 5. Umbrales propuestos sujetos a revisión de privacidad y calibración.

### Congelación y transparencia

El reto oficial se prepara una vez por día UTC. Cada partida referencia las instantáneas inmutables de esa edición. El juego libre congela las suyas al inicio. K se calcula sobre el dominio acordado antes de consumos individuales. Consumir una respuesta conserva los niveles de las restantes. Su valor en puntos se ajusta al mejor nivel aún disponible en cada ronda. Una reserva tiene su propio baremo fijado al mismo corte.

En sala global se usa el baremo congelado. En sala local se fijan las reglas al abrir y se calcula una sola distribución al cerrar. La transacción de cierre bloquea entregas tardías, puntúa a todos y publica el resultado agregado. Los fallos aparecen en el mapa cuando proceda, pero no en N. El mapa debe indicar el denominador y las omisiones.

### Controles

Recibo idempotente por ronda y participante. Nada de aceptar puntos del navegador. La autoridad de servidor valida el dominio, bloqueos y reloj antes de buscar la solución. Guardar la instantánea usada para poder reproducir el cálculo y corregir incidentes. Las anulaciones dejan un registro y descuentan también la contribución estadística afectada antes del siguiente corte.
